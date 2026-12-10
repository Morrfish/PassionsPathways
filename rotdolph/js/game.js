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
 Y the door back to Peppermint House (locked)  X the big barn doors (chained shut)
 East of the barn (cols 32+) is the Reindeer Run: a pen for each reindeer, then the long runway to E, the way out. */
const MAP = [
  '################################################################',
  '#...#...#...#...#..............#.......#.......#.......#.......#',
  '#.H.#...#...#.H.#..b.....H...b.#..H....D.....H.#..H....D.....H.#',
  '#...#...#...#...#..............#.......#..b....#.......#.......#',
  '##1###2###3###4###...#####...###....b..#.......#.......#..b....#',
  '#..............................#.......#.......D....b..#.......#',
  'Y.S............................X.......#.......#.......#.......#',
  '#..............................#############################D###',
  '##5###6###7###8####9#####D######.......#.......#.......#.......#',
  '#...#...#...#...#.....#........#...H...#.H.....D..b....#.......#',
  '#.H.#...#...#.H.#.....#.k..t.k.#.......#.......#.......#..b....#',
  '#...#...#...#...#.....#........#.b.....#...b...#.......D.......#',
  '######D#######D############D####.......D.......#....H..#.....H.#',
  '#..............................#.......#.......#.......#.......#',
  '#..b.....H......ZZ.....b....H..###D#############################',
  '#..............................#..........................b....#',
  '################################........b......b...............#',
  '################################.......................H.......E',
  '################################...............................#',
  '################################...........H.......b.......b...#',
  '################################...............................#',
  '################################################################'
,
];
const COLS = MAP[0].length, ROWS = MAP.length;
let grid = MAP.map(r => r.split(''));
const cellAt = (c, r) => (r < 0 || r >= ROWS || c < 0 || c >= COLS) ? '#' : grid[r][c];
const isDoor = ch => ch === 'D' || (ch >= '1' && ch <= '9');
const WALK = ch => ch === '.' || ch === 'S' || ch === 'E' || isDoor(ch);
const BARN_COLS = 32; // the barn is cols 0-31; the Reindeer Run is east of it
const wc = i => i * C + C / 2;
const tc = v => Math.floor(v / C);
const OPAQUE = ch => ch === '#' || ch === 'X' || ch === 'Y' || ch === 'H' || ch === 'b';
const SOLID = ch => ch === '#' || ch === 'X' || ch === 'Y' || ch === 'Z';
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const STALL_NAMES = ['DASHER', 'DANCER', 'PRANCER', 'VIXEN', 'COMET', 'CUPID', 'DONNER', 'BLITZEN', 'ROTDOLPH'];

/* ================================================================ the levels (one per reindeer) */
const LEVELS = [
  { deer: 'Dasher', name: 'Dasher the Slasher', spawn: [['dasher', 1]],
    tip: 'Dasher is the fastest thing in the stables. When he spots you down a straight line, he stops, paws the ground and lowers his antlers. Then he CHARGES, and he can\'t turn. Wait for it... and sidestep at the last second. If he hits a wall, he\'s stuck for a moment: get away. The long aisles are where he is deadliest. Stalls and corners are where you are safe.' },
  { deer: 'Dancer', name: 'Dancer the Danse Macabre', spawn: [['dancer', 1]],
    tip: 'Dancer is a rattling skeleton that moves only on the STOMP of its hooves. Watch the beat meter at the bottom of the screen. Move between the stomps and stand still when the hoof lands. If you are moving on the beat, Dancer hears you and leaps at you for the next three beats. The beat gets faster as the night goes on.' },
  { deer: 'Prancer', name: 'Prancer the Pouncer', spawn: [['prancer', 1]],
    tip: 'Prancer crawls upside down along the rafters, following the sound of your footsteps. Listen for creaking above you. When it is right over you, dust falls and a shadow spreads on the floor: step out of it before Prancer drops! Shine your flashlight up at the ceiling and it scuttles away. Sneaking is quiet... but your flashlight shows from above.' },
  { deer: 'Vixen', name: 'Vixen the Vile', spawn: [['vixen', 1]],
    tip: 'Vixen is a trickster. Her hooves make no sound, and she throws fake sounds all over the barn: sleigh bells, hoofbeats, snorts, even your own footsteps behind you. Even the mini map lies. Trust your EYES. When you spot her, hold your flashlight on her and she vanishes (for a while). She is faster than your walk, so run when she chases you.' },
  { deer: 'Comet', name: 'Comet the Scorched', spawn: [['comet', 1]],
    tip: 'Comet burns as it runs. It lights up the stables, so you can see it coming, but it leaves a trail of fire you can\'t walk through until the flames die down. Don\'t get trapped in a stall behind a wall of fire! Comet chases faster than you walk, so run when it spots you.' },
  { deer: 'Cupid', name: 'Cupid the Heart-Eater', spawn: [['cupid', 1]],
    tip: 'Cupid drifts toward you, slow and silent. Do NOT look at her. When she is on your screen, her glowing heart eyes pull your view and your feet toward her and your heartbeat climbs. Turn away, step behind a wall or dive into the hay before your heart gives out. Keep her behind you and keep moving.' },
  { deer: 'Donner', name: 'Donner the Devourer', spawn: [['donner', 1]], goal: 'feed',
    tip: 'Donner is always hungry. Feed buckets glow around the barn: carry them, one at a time, to the trough in the tack room (E to pour). But while you carry a bucket, Donner can smell you from ANYWHERE, and it\'s too heavy to run with. If he gets close, drop the bucket (E) and he will stop to gobble it up. Fill the trough to end the night.' },
  { deer: 'Blitzen', name: 'Blitzen the Storm', spawn: [['blitzen', 1]], dark: true,
    tip: 'A storm hits the North Pole and every lantern goes out. Your flashlight barely reaches. Lightning shows the whole barn for a split second, and that is when Blitzen sees you too. He only moves in the dark between the flashes, and he freezes while your flashlight is on him. Watch your battery.' },
  { deer: 'Rotdolph', name: 'Rotdolph the Dread-Nosed Reindeer', spawn: [['rotdolph', 1]], goal: 'trap', rgExtra: 0,
    tip: 'His red nose lights the dark, so you see him coming. But anything in that red glow, he sees too, even you in the hay. NEVER shine your flashlight on him: it makes him charge. Collect the eight sleigh bells from the empty stalls (every bell you carry jingles), hang them on the ninth stall\'s gate (E), lure him into his stall and SLAM the gate (E). Then run for the barn doors... they lead into the Reindeer Run: a pen for every reindeer, and each one wakes up as you pass. Watch out: he has learned all of the other reindeer\'s tricks.' },
];

const DEFS = {
  dasher: { kind: 'charger', wander: 1.8, stalk: 2.4, charge: 9, windup: 1.0, sight: 16, reach: 1.0, stun: 2.4, who: 'Dasher the Slasher', short: 'Dasher',
    deaths: ['Dasher was always the fastest. Nobody ever beats Dasher in a straight line.', 'You sidestepped a moment too late. Dasher\'s antlers don\'t miss twice.', 'Dasher lowered his antlers, and the whole barn shook.'] },
  dancer: { kind: 'dancer', hop: 1.1, huntHop: 2.2, reach: 1.0, who: 'Dancer the Danse Macabre',
    deaths: ['You moved on the beat. Dancer rattled in close and danced you right off your feet.', 'Clack, clack, CLACK. Dancer never misses a step.', 'Dancer took your hand. Now you dance in the stables every night, forever.'] },
  prancer: { kind: 'pouncer', crawl: 2.2, ground: 2.0, drop: 1.15, reach: 1.0, who: 'Prancer the Pouncer',
    deaths: ['You forgot to look up.', 'The dust fell. You didn\'t move. Prancer did.', 'Prancer dropped from the rafters and pinned you to the straw.'] },
  vixen: { kind: 'trickster', wander: 1.9, chase: 3.3, sight: 13, lose: 3.5, reach: 1.0, who: 'Vixen the Vile',
    deaths: ['Those footsteps behind you? They weren\'t yours.', 'You ran toward the sleigh bells. Vixen was waiting there, grinning.', 'Vixen laughed in your own voice. Then she pounced.'] },
  comet: { kind: 'burner', wander: 2.6, chase: 3.5, sight: 14, lose: 3, reach: 1.05, fireLife: 9, who: 'Comet the Scorched',
    deaths: ['Fire on one side. Comet on the other.', 'Comet blazed out of the dark like a falling star.', 'You were trapped behind the flames, and Comet came round the long way.'] },
  cupid: { kind: 'gazer', speed: 1.5, gaze: 17, reach: 1.0, who: 'Cupid the Heart-Eater',
    deaths: ['You looked into her eyes for too long. Cupid stole your heart, and now you follow her around the stables forever.', 'Your heart gave out. Cupid keeps it in a little box in her stall now, still glowing.', 'Cupid fluttered her bony wings and pulled you close. So close.'] },
  donner: { kind: 'devourer', wander: 1.6, chase: 3.2, smell: 2.6, sight: 12, lose: 3, reach: 1.1, who: 'Donner the Devourer',
    deaths: ['Donner smelled the feed. Then he smelled YOU.', 'Donner was still hungry after the bucket. Much, much hungrier.', 'Chomp. Donner always cleans his plate.'] },
  blitzen: { kind: 'storm', speed: 3.6, reach: 1.0, who: 'Blitzen the Storm',
    deaths: ['The lightning flashed. Blitzen was right in front of you. Then it went dark.', 'Your flashlight ran out, and Blitzen didn\'t have to wait for the dark anymore.', 'KRAKOOM. Blitzen struck like lightning.'] },
  rotdolph: { kind: 'rotdolph', wander: 2.0, chase: 3.3, charge: 9, windup: 1.0, stun: 2.2, sight: 12, glow: 8, reach: 1.05, who: 'Rotdolph', short: 'Rotdolph',
    deaths: ['The red glow filled your eyes. The other reindeer never let him play. Now he plays with YOU.', 'His nose lit you up like a Christmas tree.', 'You shone your light on him. He did not like that.', 'Sleigh bells jingled in your pocket. Rotdolph followed the music.'] },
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
function floorTexture(cols = COLS) {
  const { c, x } = cv(256, 256); x.drawImage(strawTex(), 0, 0);
  // bare plank showing through the straw
  for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(40,24,12,.55)'; x.beginPath(); x.ellipse(rnd(0, 256), rnd(0, 256), rnd(20, 50), rnd(8, 20), rnd(0, 3), 0, 7); x.fill(); }
  return texOf(c, cols * C / 5, ROWS * C / 5);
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
const floorCells = [], hayPiles = [], roomLights = [], barnCells = [], courseCells = [];
// the reindeer only ever wander the part of the map you are in (the barn, or the run)
function useCells(list) { floorCells.length = 0; list.forEach(x => floorCells.push(x)); }
let ninthDoor = null;
function buildStables() {
  const wallMat = new T.MeshLambertMaterial({ map: boardWall() });
  const walls = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const ch = grid[r][c];
    if (WALK(ch) && ch !== 'E') (c < BARN_COLS ? barnCells : courseCells).push([c, r]);
    if (ch === '#') { if (DIRS.some(([dc, dr]) => !SOLID(cellAt(c + dc, r + dr)) || cellAt(c + dc, r + dr) === 'Z')) walls.push([c, r]); }
  }
  const inst = new T.InstancedMesh(BOX(C, WH, C), wallMat, walls.length);
  const m4 = new T.Matrix4();
  walls.forEach(([c, r], i) => { m4.makeTranslation(wc(c), WH / 2, wc(r)); inst.setMatrixAt(i, m4); });
  barn.add(inst);
  useCells(barnCells);
  const BW = BARN_COLS * C, RW = (COLS - BARN_COLS) * C;
  const floor = M(new T.PlaneGeometry(BW, ROWS * C), L(0xffffff, { map: floorTexture(BARN_COLS) }), BW / 2, 0, ROWS * C / 2, barn); floor.rotation.x = -Math.PI / 2;
  // the run's floor: straw with snow blown in under the boards
  const snowFloor = M(new T.PlaneGeometry(RW, ROWS * C), L(0xc8d2e6, { map: floorTexture(COLS - BARN_COLS) }), BW + RW / 2, 0, ROWS * C / 2, barn); snowFloor.rotation.x = -Math.PI / 2;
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
  // a nameplate over the way into each pen of the Reindeer Run
  RUNZ.forEach((z, i) => {
    if (i === 0 || i === 8) return; // Dasher's pen is right behind the barn doors
    const [c, r] = z.entry, alongX = cellAt(c - 1, r) === '#' && cellAt(c + 1, r) === '#';
    const np = nameplate(STALL_NAMES[i], false);
    // on the side you come from, facing you
    if (alongX) { const side = Math.sign(z.r[0] - r); np.position.set(wc(c), WH - 0.95, wc(r) - side * (C / 2 + 0.02)); np.rotation.y = side > 0 ? Math.PI : 0; }
    else { const side = Math.sign(z.c[0] - c); np.position.set(wc(c) - side * (C / 2 + 0.02), WH - 0.95, wc(r)); np.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; }
    barn.add(np);
  });
  exitGate();
}
// the way out at the end of the runway: daylight, snow, and the Workshop far off across the ice
let exitFx = null;
function exitGate() {
  const c = COLS - 1, r = MAP.findIndex(row => row.includes('E')), x = wc(c), z = wc(r);
  const out = M(new T.PlaneGeometry(C, WH), BM(0xdfe8ff, { fog: false }), x, WH / 2, z, barn); out.rotation.y = -Math.PI / 2; // shines through the fog: run toward it
  const halo = glowSprite('rgba(220,232,255,0.8)', 7); halo.material.fog = false; halo.position.set(x - 0.6, WH / 2, z); barn.add(halo);
  const l = new T.PointLight(0xcfe0ff, 0, 20, 1.2); l.position.set(x - 3, 2.5, z); barn.add(l);
  const snow = []; for (let i = 0; i < 24; i++) { const s = glowSprite('rgba(255,255,255,0.9)', 0.12); s.position.set(x - rnd(0, 4), rnd(0, 4), z + rnd(-1.4, 1.4)); s.visible = false; barn.add(s); snow.push(s); }
  exitFx = { c, r, x, z, l, snow };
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
  const g = new T.Group(); g.position.set(x - C / 2 + 0.05, 0, z); g.rotation.y = -Math.PI / 2; barn.add(g); barnDoorG = g;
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
  roomLights.push({ l, base: 1.25, bulb, glow, flick: 0, g, home: [x, z] });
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
  if (!blocked(e.x + dx, e.z, r, pl) && !(pl && fireBlocks(e.x + dx, e.z))) e.x += dx;
  if (!blocked(e.x, e.z + dz, r, pl) && !(pl && fireBlocks(e.x, e.z + dz))) e.z += dz;
}
// Comet's flames: you can't walk into a burning cell (but you can always walk out of one)
function fireBlocks(x, z) { if (!fires.size) return false; const c = tc(x), r = tc(z); return (c !== tc(P.x) || r !== tc(P.z)) && fireAt(c, r); }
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
  const g = new T.Group(), p = {}, fur = L(o.fur || 0x3a2418, o.furEm ? { emissive: o.furEm } : {}), dark = L(o.dark || 0x1c120c), bone = L(0xd8ccb0), ant = L(o.antler || 0x2a1a10);
  const body = M(SPH(0.55, 16, 12), fur, 0, 1.4, 0, g); body.scale.set(0.8, 0.85, 1.9);
  if (o.skeleton) { body.scale.set(0.5, 0.6, 1.9); body.material = new T.MeshLambertMaterial({ color: 0x2a2420, transparent: true, opacity: 0.35 }); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const rb = M(new T.TorusGeometry(0.42, 0.025, 4, 10, Math.PI * 0.9), bone, 0, 1.35, -0.75 + i * 0.2, g); rb.rotation.set(0, Math.PI / 2, s > 0 ? -1.4 : 1.4 + Math.PI); } }
  else for (let i = 0; i < 24; i++) { const a = rnd(-1.2, 1.2), z = rnd(-0.9, 0.9); const f = M(CONE(0.05, rnd(0.16, 0.32), 4), dark, Math.sin(a) * 0.42, 1.4 + Math.cos(a) * 0.45, z, g); f.rotation.set(rnd(-0.6, 0.6), 0, -a); }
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
  if (o.wings) { // Cupid: little bony wings with pink skin stretched between
    for (const s of [-1, 1]) { const w = new T.Group(); w.position.set(s * 0.35, 1.85, 0.2); w.rotation.set(0.3, s * 0.4, s * 0.9); g.add(w); p['wing' + s] = w;
      for (let k = 0; k < 3; k++) { const b = M(CYL(0.02, 0.012, 0.9 - k * 0.15, 4), bone, s * (0.25 + k * 0.12), 0.35, -0.1 - k * 0.15, w); b.rotation.z = -s * (0.5 + k * 0.35); }
      const mem = M(new T.CircleGeometry(0.55, 10, 0, Math.PI / 1.5), new T.MeshLambertMaterial({ color: 0xd87a9a, side: T.DoubleSide, transparent: true, opacity: 0.7 }), s * 0.2, 0.25, -0.2, w); mem.rotation.set(0, Math.PI / 2, s > 0 ? 0.2 : Math.PI - 0.2); }
  }
  if (o.hearts) { // heart-shaped glowing eyes
    const { c, x } = cv(64, 64); x.fillStyle = '#ff4a8a'; x.shadowColor = '#ff2a6a'; x.shadowBlur = 10; x.beginPath(); x.moveTo(32, 54); x.bezierCurveTo(4, 34, 6, 8, 32, 22); x.bezierCurveTo(58, 8, 60, 34, 32, 54); x.fill();
    const tex = new T.CanvasTexture(c); p.hearts = [-1, 1].map(s => { const h = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); h.position.set(s * 0.16, 0.1, 0.28); h.scale.setScalar(0.4); head.add(h); return h; });
  }
  if (o.flames) { // Comet: fire along the spine and the antlers
    p.flames = [];
    const add = (par, x, y, z, s) => { const f = glowSprite(pick(['rgba(255,140,30,0.95)', 'rgba(255,90,20,0.9)', 'rgba(255,210,90,0.9)']), s); f.position.set(x, y, z); par.add(f); p.flames.push({ s: f, b: y }); };
    for (let i = 0; i < 7; i++) add(g, rnd(-0.15, 0.15), 1.95 + rnd(0, 0.2), -0.9 + i * 0.3, rnd(0.6, 1.0));
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) add(p.head, s * (0.25 + i * 0.18), 0.4 + i * 0.22, -0.1 - i * 0.1, 0.5);
    for (let i = 0; i < 14; i++) M(SPH(0.04, 5, 4), BM(0xff6a10), rnd(-0.4, 0.4), 1.4 + rnd(-0.4, 0.4), rnd(-0.9, 0.9), g); // glowing cracks
  }
  if (o.sparks) { // Blitzen: crackling electric antler tips
    p.sparks = [];
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const sp = glowSprite('rgba(140,220,255,1)', rnd(0.25, 0.45)); sp.position.set(s * (0.3 + i * 0.12), 0.5 + i * 0.18, -0.15 - i * 0.08); p.head.add(sp); p.sparks.push(sp); }
  }
  if (o.bells) { // a harness of sleigh bells around the neck: you can hear him coming
    const strap = M(new T.TorusGeometry(0.3, 0.04, 6, 16), L(0x4a1a10), 0, 1.95, 1.0, g); strap.rotation.x = 0.85;
    for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4; M(SPH(0.065, 8, 6), L(0xc9a24c, { emissive: 0x3a2400 }), Math.sin(a) * 0.32, 1.72 + Math.cos(a) * 0.08, 1.12 - Math.cos(a) * 0.05, g); }
  }
  // eye shine so you can spot one in the dark
  p.shine = glowSprite(o.shine || 'rgba(255,60,60,0.55)', 0.5); p.shine.position.set(0, 0.1, 0.3); head.add(p.shine);
  if (o.bulk) { body.scale.set(1.15, 1.1, 2.05); neck.scale.set(1.4, 1, 1.4); p.jaw.scale.set(1.5, 1.6, 1.3); head.scale.setScalar(1.15); }
  if (o.flip) { const w = new T.Group(); w.add(g); p.flip = g; return { g: w, p }; } // Prancer hangs upside down from the rafters
  return { g, p };
}
const MODELS = {
  dasher: () => deerModel({ fur: 0x4a4038, dark: 0x221c18, antlers: 'blades', bells: true, eye: 0xfff6e0, pupil: 0xff1020 }),
  dancer: () => deerModel({ skeleton: true, fur: 0xd8ccb0, dark: 0xb8ac90, antler: 0xd8ccb0, eye: 0x000000, pupil: 0x60c0ff, shine: 'rgba(120,200,255,0.8)' }),
  prancer: () => deerModel({ fur: 0x2e2a24, dark: 0x121010, antler: 0x1a1410, eye: 0xffffa0, pupil: 0x101010, shine: 'rgba(255,255,140,0.7)', flip: true }),
  vixen: () => deerModel({ fur: 0x8a3a1a, dark: 0x4a1a0a, antler: 0x3a1a0a, eye: 0xa0ff60, pupil: 0x103000, shine: 'rgba(140,255,80,0.75)' }),
  comet: () => deerModel({ fur: 0x1a1210, dark: 0x0a0605, antler: 0x100806, furEm: 0x1a0600, eye: 0xffd040, pupil: 0xff3000, shine: 'rgba(255,160,40,0.8)', flames: true }),
  cupid: () => deerModel({ fur: 0xd8b8b8, dark: 0x9a6a7a, antler: 0xc890a0, eye: 0x000000, pupil: 0x000000, shine: 'rgba(255,80,150,0.6)', wings: true, hearts: true }),
  donner: () => deerModel({ fur: 0x4a3a28, dark: 0x2a1e12, antler: 0x2a1a10, eye: 0xfff0a0, pupil: 0xff6000, shine: 'rgba(255,170,60,0.6)', bulk: true }),
  blitzen: () => deerModel({ fur: 0x2a3040, dark: 0x10141c, antler: 0x3a4a60, eye: 0xe0f4ff, pupil: 0x40c0ff, shine: 'rgba(150,220,255,0.8)', sparks: true }),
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
function mapOn() { const m = save.map || 'notrg'; return m === 'on' || (m === 'notrg' && !G.rg); }
function mapReset() { mm.seen = new Set(); mm.pings = []; }
function mapPing(x, z) { if (G.state === 'play') mm.pings.push({ x, z, t: 1.6 }); }
function mapCycle() { mm.size = mm.size === 'small' ? 'big' : mm.size === 'big' ? 'hidden' : 'small'; mm.t = 0; }
function mapLabel() { return { on: 'On', notrg: 'On (off in Reindeer Games)', off: 'Off' }[save.map || 'notrg']; }
function drawMap(dt) {
  const el = $('minimap');
  if (!mapOn() || mm.size === 'hidden' || P.hidden || G.run) { el.classList.add('hide'); return; }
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
  const W = BARN_COLS * k, H = 17 * k;
  if (el.width !== W || el.height !== H) { el.width = W; el.height = H; }
  const x = el.getContext('2d'); x.clearRect(0, 0, W, H);
  const col = { '#': '#9a8270', X: '#e0b040', Y: '#e05060', H: '#c9a24c', b: '#a8843a', t: '#6a4a2a', k: '#6a4a2a', Z: '#a01020' };
  for (let r = 0; r < 17; r++) for (let c = 0; c < BARN_COLS; c++) {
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
const lvlGroup = new T.Group(); scene.add(lvlGroup); // things that only exist for one level (buckets, bells, fire...)
const kindLight = new T.PointLight(0xff7a20, 0, 12, 1.4); scene.add(kindLight); // Comet's fire
const noseLight = new T.PointLight(0xff1a2a, 0, 13, 1.4); scene.add(noseLight); // Rotdolph's nose
// put the barn back the way it was: lights, gates, doors, weather
function resetEnv() {
  grid = MAP.map(r => r.split(''));
  while (lvlGroup.children.length) lvlGroup.remove(lvlGroup.children[0]);
  fires.clear(); fireLights.forEach(l => { l.intensity = 0; }); puffs.length = 0; kindLight.intensity = 0; noseLight.intensity = 0;
  if (G.feed && G.feed.carryG) camera.remove(G.feed.carryG);
  G.beat = null; G.storm = null; G.dark = false; G.feed = null; G.trap = null; G.heart = 0; G.feedWin = false; G.run = null;
  useCells(barnCells); lanternsHome(); if (exitFx) { exitFx.l.intensity = 0; exitFx.snow.forEach(s => { s.visible = false; }); }
  hemi.intensity = 0.5; hemi.color.setHex(0x4a3a40); scene.fog.far = 26; flash.distance = 26;
  dropFx.g.visible = false; if (barnDoorG) barnDoorG.visible = true;
  ['beat', 'obj', 'heartWrap'].forEach(id => $(id).classList.add('hide'));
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
  G.peekT = rnd(25, 40); peek.t = 0; peek.g.visible = false;
  // what makes this level different
  const kind = DEFS[def.spawn[0][0]].kind;
  if (kind === 'dancer') G.beat = { t: 0, period: 1.1, n: 0, onBeat: false, slip: false };
  if (def.dark) { G.storm = { t: 2.5, flash: 0, n: 0, lit: false }; G.dark = true; flash.distance = 15; }
  if (def.goal === 'feed') feedStart();
  if (def.goal === 'trap') trapStart();
  if (kind === 'gazer') $('heartWrap').classList.remove('hide');
  if (def.goal) $('obj').classList.remove('hide');
  mapReset();
  setHud();
  showScreen(null);
  $('hud').classList.remove('hide');
  if (isTouch) $('touch').classList.remove('hide');
  G.state = 'play';
  if (AU.drone) AU.drone.gain.setTargetAtTime(0.07, AU.ctx.currentTime, 1);
  SFX.stinger();
  msg(def.goal === 'feed' ? 'Stall 7: Donner is starving. Fill the trough in the tack room.' : def.goal === 'trap' ? 'Rotdolph is loose. Find the eight sleigh bells.' : `Stall ${n + 1}: ${def.deer} is back. Survive until 6 AM.`, 4);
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
  if (def.kind === 'pouncer') m.state = 'rafter';
  if (def.kind === 'dancer') m.hunting = 0;
  if (type === 'comet') { if (!G.monsters.some(o => o.type === 'comet')) { m.light = kindLight; kindLight.color.setHex(0xff7a20); kindLight.distance = 12; } else m.light = { position: new T.Vector3(), intensity: 0 }; }
  if (type === 'rotdolph') m.nose = noseLight;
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
const HABITS = ['light', 'hide', 'sprint', 'sneak', 'dodge', 'freeze', 'stare'];
const HABIT_NOTES = {
  light: ['Your flashlight is easy to spot in the dark...', 'They can see your flashlight from across the barn now.'],
  hide: ['Something is sniffing at the hay piles...', 'They know you hide in the hay. Don\'t let them see you dive in!'],
  sprint: ['The barn boards echo when you run...', 'Every running step rings through the whole stables now.'],
  sneak: ['They are listening harder...', 'Even sneaking in the dark won\'t hide you for long now.'],
  dodge: ['They are learning how you dodge...', 'They aim where you are GOING now. Change direction late!'],
  freeze: ['Dancer is listening harder for your footsteps...', 'The beat is speeding up. Dancer wants to catch you out!'],
  stare: ['Her eyes are getting stronger...', 'One look at Cupid and your heart races now!'],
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
  if ((m.state === 'windup' || m.state === 'charge') && !m.pile && !G.rg) G.warn = m.state === 'windup' ? 'He\'s aiming...' : 'SIDESTEP!';
}
function startWindup(m, tx, tz, pile, time) {
  m.state = 'windup'; m.t = time; m.paw = 0; m.pile = pile || null; m.path = null;
  m.aim = Math.atan2(tx - m.x, tz - m.z);
  sfxFor(m, 'snort');
  if (!pile) hint('windup1', `${m.def.short} is pawing the ground... get ready to sidestep!`, 2.5);
}
function crash(m, nx, nz) {
  const h = hayPiles.find(p => Math.hypot(p.x - nx, p.z - nz) < 2.3);
  m.state = 'crash'; m.t = m.def.stun * (h ? 1.3 : 1);
  const s = spatial(m.x, m.z, 30);
  if (h) {
    SFX.hayHit(s || { vol: 0.5, pan: 0 });
    h.shakeT = 0.6;
    if (P.hidden && P.hidden.pile === h) { caught(m); return; }
    hint('hay1', `${m.def.short} plowed into the hay and got stuck!`, 2.5);
  } else {
    SFX.crash(s || { vol: 0.4, pan: 0 });
    hint('crash1', `CRASH! ${m.def.short} hit the wall. Get away while he's dazed!`, 2.8);
  }
  if (s) G.shake = Math.max(G.shake, s.vol * 1.2);
  mapPing(m.x, m.z);
}

const BRAIN = { charger: updateCharger, dancer: updateDancer, pouncer: updatePouncer, trickster: updateTrickster, burner: updateBurner, gazer: updateGazer, devourer: updateDevourer, storm: updateStorm, rotdolph: updateRotdolph };
function updateMonster(m, dt) {
  m.anim += dt;
  // watchdog: a wandering reindeer that hasn't moved for 3 s picks a fresh route
  if (m.state === 'wander') {
    if (Math.hypot(m.x - m.lastX, m.z - m.lastZ) < 0.002) { m.still += dt; if (m.still > 3) { m.still = 0; m.path = null; newWander(m, pick(floorCells)); } }
    else m.still = 0;
  }
  m.lastX = m.x; m.lastZ = m.z;
  BRAIN[m.def.kind](m, dt);
  if (m.def.kind === 'rotdolph') m.y = (m.lift || 0) * 1.5;
  m.g.position.set(m.x, m.y || 0, m.z);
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
  m.g.position.y = (m.y || 0) + bodyBob;
}

/* ================================================================ shared helpers for the reindeer */
function inBeam(x, y, z, range) {
  if (!P.light || P.bat <= 0 || P.hidden || G.blackout > 0) return false;
  const dx = x - P.x, dz = z - P.z, dy = y - camera.position.y, d = Math.hypot(dx, dz);
  if (d > (range || flash.distance * 0.7)) return false;
  const fx = -Math.sin(P.yaw) * Math.cos(P.pitch), fy = Math.sin(P.pitch), fz = -Math.cos(P.yaw) * Math.cos(P.pitch);
  const dd = Math.hypot(dx, dy, dz) || 1;
  if ((dx * fx + dy * fy + dz * fz) / dd < Math.cos(0.42)) return false;
  return los(P.x, P.z, x, z);
}
// a reindeer that saw you dive into the hay walks over and drags you out
function digOut(m, dt, speed) {
  const h = P.hidden.pile, d = Math.hypot(h.x - m.x, h.z - m.z);
  if (d > 2.4) {
    if (!m.path || m.digFor !== h) { const [c0, r0] = navCell(m); const t = DIRS.map(([dc, dr]) => [h.c + dc, h.r + dr]).find(([c, r]) => WALK(cellAt(c, r))) || [h.c, h.r]; m.path = pathTo(c0, r0, t[0], t[1]); m.pi = 0; m.digFor = h; }
    if (!m.path || followPath(m, speed, dt)) stepToward(m, h.x, h.z, speed, dt);
    m.dig = 0;
  } else {
    face(m, h.x - m.x, h.z - m.z, dt, 6);
    m.dig = (m.dig || 0) + dt; h.shakeT = 0.2;
    if (m.dig > 1.3) { msg(`${m.def.who} dragged you out of the hay!`, 2); caught(m); }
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
// something every level uses: falling dust + a shadow on the floor where something is about to land
const dropFx = (() => {
  const g = new T.Group(); g.visible = false; scene.add(g);
  const sh = M(new T.CircleGeometry(1.4, 24), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.6, depthWrite: false }), 0, 0.03, 0, g); sh.rotation.x = -Math.PI / 2;
  const motes = []; for (let i = 0; i < 26; i++) { const s = glowSprite('rgba(220,190,120,0.9)', rnd(0.06, 0.14)); g.add(s); motes.push({ s, y: rnd(0, WH), x: rnd(-1, 1), z: rnd(-1, 1), v: rnd(1.5, 3) }); }
  return { g, sh, motes };
})();
function showDrop(x, z, k, dt) {
  dropFx.g.visible = true; dropFx.g.position.set(x, 0, z);
  dropFx.sh.scale.setScalar(0.4 + k * 0.7); dropFx.sh.material.opacity = 0.25 + k * 0.5;
  dropFx.motes.forEach(m => { m.y -= m.v * dt; if (m.y < 0) m.y = WH - 0.2; m.s.position.set(m.x, m.y, m.z); });
}

/* ================================================================ Stall 2: Dancer the Danse Macabre
 A skeleton reindeer that only moves on the stomp of its hooves. Move on the off-beat. If you are moving when
 a stomp lands, it hears you and hops straight at you for the next three beats. */
function updateBeat(dt) {
  const B = G.beat; if (!B) return;
  const prog = G.run ? 0.5 : Math.min(1, G.time / (HOUR * 6));
  B.period = (G.rg ? 1.0 : 1.1) - prog * (G.rg ? 0.28 : 0.25) - 0.12 * lvl('freeze');
  B.t += dt;
  const win = 0.17, toNext = B.period - B.t;
  B.onBeat = toNext < win || B.t < win;
  if (B.onBeat && P.moving && !P.hidden) B.slip = true;
  if (B.t >= B.period) {
    B.t -= B.period; B.n++;
    stompSound();
    G.monsters.forEach(m => { if (m.def.kind === 'dancer') dancerStomp(m); });
  }
  if (B.t > win && B.slip) B.slip = false;
  const el = $('beat'); el.classList.remove('hide');
  el.classList.toggle('on', B.onBeat); el.style.setProperty('--k', (B.t / B.period).toFixed(3));
}
function stompSound() {
  const m = G.monsters.find(o => o.def.kind === 'dancer'); if (!m) return;
  const s = spatial(m.x, m.z, 40) || { vol: 0.12, pan: 0, lp: 900 };
  SFX.hoof({ vol: Math.max(0.35, s.vol), pan: s.pan }, true); SFX.rattle({ vol: Math.max(0.15, s.vol), pan: s.pan });
}
function dancerStomp(m) {
  const B = G.beat, dist = Math.hypot(P.x - m.x, P.z - m.z);
  const heard = B.slip && !P.hidden && dist < 30;
  if (heard) { if (!m.hunting) { mapPing(m.x, m.z); hint('slip1', 'You moved on the beat! Dancer heard you. Freeze on the stomp!', 2.8); adaptAdd('freeze', 0.12); } m.hunting = 3; m.seenX = P.x; m.seenZ = P.z; }
  else if (m.hunting) { m.hunting--; if (!m.hunting) hint('lost1', 'The rattling drifts away. Dancer lost your rhythm.', 2.5); }
  if (!P.hidden && dist < 5 && los(m.x, m.z, P.x, P.z)) m.hunting = Math.max(m.hunting, 1); // too close: it smells you
  m.hop = { t: 0, dur: 0.3, dist: m.hunting ? m.def.huntHop * (G.diff || 1) : m.def.hop };
  if (P.hidden && m.knowsHide && m.hunting) m.hop.dist = m.def.huntHop;
}
function updateDancer(m, dt) {
  m.gait = 0; if (!m.hop) m.y = 0;
  if (m.hop) {
    const h = m.hop; h.t += dt; const sp = h.dist / h.dur;
    if (P.hidden && m.knowsHide) digOut(m, dt, sp);
    else if (m.hunting) { if (Math.hypot(P.x - m.x, P.z - m.z) < 4 && los(m.x, m.z, P.x, P.z)) stepToward(m, P.x, P.z, sp, dt); else { const [c0, r0] = navCell(m); if (!m.path || m.pathFor !== tc(m.seenX) + ',' + tc(m.seenZ)) { m.path = pathTo(c0, r0, tc(m.seenX), tc(m.seenZ)); m.pi = 0; m.pathFor = tc(m.seenX) + ',' + tc(m.seenZ); } if (followPath(m, sp, dt)) stepToward(m, m.seenX, m.seenZ, sp, dt); } }
    else { if (followPath(m, sp, dt)) newWander(m); }
    m.gait = 3; m.y = Math.sin(Math.min(1, h.t / h.dur) * Math.PI) * 0.45;
    if (h.t >= h.dur) m.hop = null;
  }
  if (!P.hidden && Math.hypot(P.x - m.x, P.z - m.z) < m.def.reach) caught(m);
  if (m.hunting) G.danger = Math.max(G.danger, clamp(1 - Math.hypot(P.x - m.x, P.z - m.z) / 16, 0.3, 1));
  else dangerFrom(m, 9, 9);
}

/* ================================================================ Stall 3: Prancer the Pouncer
 Crawls upside down along the rafters toward any noise you make. When it is right above you, dust falls and a
 shadow spreads on the floor: step away before it drops. Your flashlight on it makes it scuttle off. */
function updatePouncer(m, dt) {
  const def = m.def, diff = G.diff || 1, dist = Math.hypot(P.x - m.x, P.z - m.z);
  m.cool = Math.max(0, (m.cool || 0) - dt);
  const hearR = !P.moving ? 0 : P.noise >= 15 ? 22 + 8 * lvl('sprint') : P.noise >= 7 ? 11 : 3 + 4 * lvl('sneak');
  if (!P.hidden && dist < hearR) { m.tx = P.x; m.tz = P.z; m.track = 4; }
  if (!P.hidden && P.light && P.bat > 0 && dist < 7) { m.tx = P.x; m.tz = P.z; m.track = Math.max(m.track || 0, 1); } // your light shows from below
  m.track = Math.max(0, (m.track || 0) - dt);
  const up = m.state === 'rafter' || m.state === 'flee' || m.state === 'aim';
  if (up && inBeam(m.x, WH - 0.6, m.z, 14) && m.state !== 'flee') {
    m.beam = (m.beam || 0) + dt;
    if (m.beam > 0.35 + 0.6 * lvl('light')) { m.state = 'flee'; m.t = 1.6; m.beam = 0; dropFx.g.visible = false; const s = spatial(m.x, m.z); if (s) SFX.screech(s); adaptAdd('light', 0.12); hint('beam3', 'The light! Prancer scuttled away across the rafters.', 2.5); }
  } else m.beam = 0;
  switch (m.state) {
    case 'rafter': {
      m.gait = 0;
      let tx = m.tx, tz = m.tz, sp = def.crawl * diff;
      if (!m.track || tx == null) { if (!m.wt || Math.hypot(m.wt[0] - m.x, m.wt[1] - m.z) < 0.5) { const c = pick(floorCells); m.wt = [wc(c[0]), wc(c[1])]; } tx = m.wt[0]; tz = m.wt[1]; sp = 1.3; }
      const dx = tx - m.x, dz = tz - m.z, d = Math.hypot(dx, dz);
      if (d > 0.05) { const s = Math.min(d, sp * dt); m.x += dx / d * s; m.z += dz / d * s; face(m, dx, dz, dt, 4); m.gait = 2; }
      if (m.track && !P.hidden && dist < 1.3 && m.cool <= 0) { m.state = 'aim'; m.t = def.drop - 0.25 * lvl('hide'); m.dx = m.x; m.dz = m.z; SFX.creak({ vol: 0.9, pan: 0 }); hint('drop1', 'Dust is falling from the rafters... MOVE!', 2.2); }
      m.creakT = (m.creakT || 2) - dt; if (m.creakT <= 0) { m.creakT = rnd(2.5, 5); const s = spatial(m.x, m.z, 20); if (s) { SFX.creak({ vol: s.vol * 0.8, pan: s.pan }); mapPing(m.x, m.z); } }
      break;
    }
    case 'aim': {
      m.t -= dt; showDrop(m.dx, m.dz, 1 - m.t / def.drop, dt);
      if (m.t <= 0) { m.state = 'fall'; m.t = 0.25; }
      break;
    }
    case 'fall': {
      m.t -= dt; showDrop(m.dx, m.dz, 1, dt);
      if (m.t <= 0) {
        m.state = 'ground'; m.t = 3.2; dropFx.g.visible = false;
        if (!WALK(cellAt(tc(m.x), tc(m.z)))) { const [c, r] = navCell(m); m.x = wc(c); m.z = wc(r); }
        SFX.crash({ vol: 0.7, pan: 0 }); G.shake = 1;
        if (!P.hidden && Math.hypot(P.x - m.x, P.z - m.z) < 1.6) { caught(m); return; }
        hint('miss3', 'It missed! Get away before it climbs back up.', 2.2); adaptAdd('dodge', 0.1);
      }
      break;
    }
    case 'ground': {
      m.t -= dt; m.gait = m.t < 2.2 ? def.ground : 0;
      if (m.t < 2.2 && !P.hidden && canSee(m)) stepFlow(m, def.ground * diff, dt);
      if (!P.hidden && dist < def.reach) caught(m);
      if (m.t <= 0) { m.state = 'climb'; m.t = 0.8; }
      break;
    }
    case 'climb': { m.t -= dt; m.gait = 0; if (m.t <= 0) { m.state = 'rafter'; m.cool = 2.5; } break; }
    case 'flee': {
      m.t -= dt; const dx = m.x - P.x, dz = m.z - P.z, d = Math.hypot(dx, dz) || 1;
      m.x += dx / d * 4.5 * dt; m.z += dz / d * 4.5 * dt; m.x = clamp(m.x, 4, COLS * C - 4); m.z = clamp(m.z, 4, ROWS * C - 4); face(m, dx, dz, dt, 6); m.gait = 4;
      if (m.t <= 0) { m.state = 'rafter'; m.cool = 3; m.track = 0; }
      break;
    }
  }
  // upside down in the roof, or on the floor
  const ceil = m.state === 'rafter' || m.state === 'aim' || m.state === 'flee';
  const k = m.state === 'fall' ? m.t / 0.25 : m.state === 'climb' ? 1 - m.t / 0.8 : ceil ? 1 : 0;
  m.p.flip.rotation.z = Math.PI * k; m.p.flip.position.y = WH * k;
  if (ceil) G.danger = Math.max(G.danger, clamp(1 - dist / 9, 0, 0.8) * (m.track ? 1 : 0.5));
  else G.danger = Math.max(G.danger, clamp(1 - dist / 8, 0, 1));
}

/* ================================================================ Stall 4: Vixen the Vile
 A trickster. Her own hooves make no sound, and she throws sounds around the barn: sleigh bells, hooves,
 snorts, footsteps right behind you. Trust your eyes. Hold your flashlight on her and she vanishes. */
const FAKES = ['jingle', 'hoofs', 'snort', 'steps', 'creak', 'bellow', 'giggle'];
function fakeSound() {
  const a = rnd(0, 6.28), d = rnd(6, 20), x = P.x + Math.sin(a) * d, z = P.z + Math.cos(a) * d;
  const s = spatial(x, z, 30) || { vol: 0.25, pan: Math.sin(a), lp: 0 };
  const kind = pick(FAKES);
  if (kind === 'hoofs') for (let i = 0; i < 4; i++) setTimeout(() => SFX.hoof(s), i * 180);
  else if (kind === 'steps') { for (let i = 0; i < 3; i++) setTimeout(() => SFX.step(0.09), i * 450); } // your own footsteps, right behind you
  else if (kind === 'giggle') SFX.yip(s);
  else SFX[kind](s);
  if (Math.random() < 0.7) mapPing(x, z); // even the map lies
}
function updateTrickster(m, dt) {
  const def = m.def, see = canSee(m), dist = Math.hypot(P.x - m.x, P.z - m.z);
  if (m.state === 'gone') {
    m.t -= dt; m.g.visible = false;
    if (m.t <= 0) { const far = floorCells.filter(([c, r]) => flowAt(c, r) >= 8); const [c, r] = pick(far.length ? far : floorCells); m.x = wc(c); m.z = wc(r); m.state = 'wander'; m.path = null; m.g.visible = true; }
    return;
  }
  // the flashlight drives her off
  if (inBeam(m.x, 1.6, m.z)) {
    m.beam = (m.beam || 0) + dt;
    if (m.beam > 0.9 + 1.0 * lvl('light')) { m.state = 'gone'; m.t = rnd(5, 8); m.beam = 0; const s = spatial(m.x, m.z); if (s) SFX.yip(s); puff(m.x, m.z); adaptAdd('light', 0.15); hint('gone4', 'Vixen yelped and vanished into the dark... she\'ll be back.', 2.5); return; }
  } else m.beam = Math.max(0, (m.beam || 0) - dt);
  hunt(m, dt, see, { onSpot: () => { const s = spatial(m.x, m.z); if (s) SFX.yip(s); } });
  // tricks
  m.fakeT = (m.fakeT || rnd(3, 6)) - dt;
  if (m.fakeT <= 0) { m.fakeT = rnd(3.5, 7) * (G.rg ? 0.7 : 1); fakeSound(); }
  // she copies your footsteps, a beat late, when she is right behind you
  if (m.state === 'chase' && P.moving && dist < 11) { m.copyT = (m.copyT || 0) - dt; if (m.copyT <= 0) { m.copyT = 0.45; const s = spatial(m.x, m.z, 14); if (s) setTimeout(() => SFX.step(0.07 * s.vol + 0.03), 200); } }
  dangerFrom(m, 8, 14);
}
const puffs = [];
function puff(x, z) { for (let i = 0; i < 10; i++) { const s = glowSprite('rgba(200,90,40,0.8)', rnd(0.5, 1.1)); s.position.set(x + rnd(-0.5, 0.5), rnd(0.5, 2), z + rnd(-0.5, 0.5)); lvlGroup.add(s); puffs.push({ s, t: 0.8, vy: rnd(0.5, 1.5) }); } }
function updatePuffs(dt) { for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]; p.t -= dt; p.s.position.y += p.vy * dt; p.s.material.opacity = Math.max(0, p.t / 0.8); if (p.t <= 0) { lvlGroup.remove(p.s); puffs.splice(i, 1); } } }

/* ================================================================ Stall 5: Comet the Scorched
 Runs laps of the barn on fire and leaves a burning trail: it lights the stables, but you can't walk through it
 until it burns out. Comet chases faster than you walk, slower than you run. */
const fires = new Map();
const fireLights = [0, 1, 2].map(() => { const l = new T.PointLight(0xff7a20, 0, 12, 1.4); scene.add(l); return l; });
const fireKey = (c, r) => c + ',' + r;
function fireAt(c, r) { return fires.has(fireKey(c, r)); }
function addFire(c, r, life) {
  const k = fireKey(c, r);
  if (!WALK(cellAt(c, r)) || (tc(P.x) === c && tc(P.z) === r)) return;
  if (fires.has(k)) { fires.get(k).t = life; return; }
  const g = new T.Group(); g.position.set(wc(c), 0, wc(r)); lvlGroup.add(g);
  const fl = []; for (let i = 0; i < 7; i++) { const s = glowSprite(pick(['rgba(255,140,30,0.95)', 'rgba(255,90,20,0.9)', 'rgba(255,200,80,0.9)']), rnd(0.8, 1.6)); s.position.set(rnd(-1.1, 1.1), rnd(0.3, 1.2), rnd(-1.1, 1.1)); g.add(s); fl.push({ s, b: s.position.y, ph: rnd(0, 6) }); }
  const ash = M(new T.CircleGeometry(1.3, 12), BM(0x0a0503), 0, 0.02, 0, g); ash.rotation.x = -Math.PI / 2;
  fires.set(k, { c, r, t: life, g, fl, born: G.time });
}
function updateFires(dt) {
  const list = [];
  fires.forEach((f, k) => {
    f.t -= dt;
    const a = clamp(f.t / 2, 0, 1);
    f.fl.forEach(o => { o.s.position.y = o.b + Math.sin(G.time * 9 + o.ph) * 0.15; o.s.material.opacity = a * (0.7 + Math.random() * 0.3); });
    if (f.t <= 0) { lvlGroup.remove(f.g); fires.delete(k); } else list.push(f);
  });
  // three firelights follow the newest flames
  list.sort((a, b) => b.born - a.born);
  fireLights.forEach((l, i) => { const f = list[i * 3]; if (f) { l.position.set(wc(f.c), 1.2, wc(f.r)); l.intensity = 1.6 * clamp(f.t / 2, 0, 1) * (0.85 + Math.random() * 0.3); } else l.intensity = 0; });
  if (list.length) { G.fireSnd = (G.fireSnd || 0) - dt; if (G.fireSnd <= 0) { G.fireSnd = 0.5; const f = list.reduce((a, b) => Math.hypot(wc(a.c) - P.x, wc(a.r) - P.z) < Math.hypot(wc(b.c) - P.x, wc(b.r) - P.z) ? a : b); const s = spatial(wc(f.c), wc(f.r), 14); if (s) SFX.crackle(s); } }
}
function updateBurner(m, dt) {
  const see = canSee(m);
  hunt(m, dt, see, { onSpot: () => { const s = spatial(m.x, m.z); if (s) SFX.whoosh(s); } });
  const c = tc(m.x), r = tc(m.z);
  if (m.fc !== c || m.fr !== r) { if (m.fc != null && Math.random() < (G.rg ? 0.95 : 0.8)) addFire(m.fc, m.fr, m.def.fireLife * (G.rg ? 1.3 : 1)); m.fc = c; m.fr = r; }
  m.p.flames.forEach((o, i) => { o.s.position.y = o.b + Math.sin(m.anim * 10 + i) * 0.08; o.s.material.opacity = 0.7 + Math.random() * 0.3; });
  m.light.position.set(m.x, 1.8, m.z); m.light.intensity = 1.3 + Math.random() * 0.4;
  m.sndT = (m.sndT || 0) - dt; if (m.sndT <= 0) { m.sndT = 0.8; const s = spatial(m.x, m.z, 20); if (s) { SFX.crackle(s); if (m.state === 'chase') SFX.hoof(s); } }
  dangerFrom(m, 8, 14);
}

/* ================================================================ Stall 6: Cupid the Heart-Eater
 When Cupid is on your screen, her glowing eyes pull your view and your feet toward her and your heartbeat
 races. Look away, step behind a wall or dive into the hay before your heart gives out. */
function updateGazer(m, dt) {
  const def = m.def, diff = G.diff || 1, dist = Math.hypot(P.x - m.x, P.z - m.z);
  m.gait = def.speed;
  // she always drifts toward you, slowly
  if (P.hidden && m.knowsHide) digOut(m, dt, def.speed * diff);
  else if (!P.hidden && dist < 34) { stepFlow(m, def.speed * diff, dt); m.path = null; }
  else if (followPath(m, def.speed * diff, dt)) newWander(m);
  const hy = 2.3;
  const gazing = !P.hidden && dist < 22 && G.blackout <= 0 && onScreen(m.x, hy, m.z);
  if (gazing) {
    m.gazeT = (m.gazeT || 0) + dt; G.gazing = true;
    G.heart = Math.min(100, G.heart + dt * (def.gaze + 10 * lvl('stare')) * (G.rg ? 1.2 : 1) * (dist < 8 ? 1.4 : 1));
    adaptAdd('stare', dt / 45);
    // the pull: your view slides toward her eyes, your feet slide toward her
    const want = Math.atan2(-(m.x - P.x), -(m.z - P.z));
    let d = want - P.yaw; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
    P.yaw += clamp(d, -1, 1) * dt * 1.6;
    const wantP = Math.atan2(hy - EYE, dist); P.pitch += (wantP - P.pitch) * dt * 1.2;
    moveBody(P, (m.x - P.x) / dist * 0.75 * dt, (m.z - P.z) / dist * 0.75 * dt, PR);
    hint('gaze6', 'Her eyes! Look AWAY before your heart gives out!', 2.8);
    if (m.gazeT > 0.3 && !m.sang) { m.sang = true; const s = spatial(m.x, m.z); if (s) SFX.coo(s); }
  } else { m.gazeT = 0; m.sang = false; }
  if (G.heart >= 100) { msg('Your heart gave out...', 2); caught(m); return; }
  if (!P.hidden && dist < def.reach) caught(m);
  m.p.hearts.forEach(h => { h.material.opacity = gazing ? 1 : 0.6 + Math.sin(m.anim * 3) * 0.2; h.scale.setScalar(gazing ? 0.5 + Math.sin(m.anim * 12) * 0.08 : 0.4); });
  m.sndT = (m.sndT || rnd(2, 4)) - dt; if (m.sndT <= 0) { m.sndT = rnd(3, 5); const s = spatial(m.x, m.z, 22); if (s) { SFX.coo(s); mapPing(m.x, m.z); } }
  G.danger = Math.max(G.danger, clamp(1 - dist / 14, 0, 0.8), G.heart / 100);
}

/* ================================================================ Stall 7: Donner the Devourer
 Carry four feed buckets to the trough in the tack room. While you carry one, Donner can smell you from anywhere,
 and you are too loaded down to run. Drop a bucket (E) and he will stop to gobble it up. */
function bucketModel() {
  const g = new T.Group();
  M(CYL(0.22, 0.17, 0.4, 12, 1, true), L(0x6a6a6e, { side: T.DoubleSide }), 0, 0.2, 0, g);
  M(CYL(0.2, 0.2, 0.05, 12), L(0xb89040), 0, 0.36, 0, g); // feed
  const h = M(new T.TorusGeometry(0.2, 0.012, 4, 12, Math.PI), iron, 0, 0.4, 0, g); void h;
  g.add(glowSprite('rgba(255,210,120,0.55)', 1.0));
  return g;
}
function spawnBucket() {
  const D = G.feed; const taken = new Set(D.buckets.map(b => b.c + ',' + b.r));
  const far = floorCells.filter(([c, r]) => !isDoor(grid[r][c]) && !taken.has(c + ',' + r) && Math.hypot(wc(c) - D.tx, wc(r) - D.tz) > 24);
  const [c, r] = pick(far);
  const g = bucketModel(); g.position.set(wc(c), 0, wc(r)); lvlGroup.add(g);
  D.buckets.push({ c, r, x: wc(c), z: wc(r), g });
}
function feedStart() {
  const t = floorCells.length && (() => { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (MAP[r][c] === 't') return [c, r]; })();
  G.feed = { need: G.rg ? 5 : 4, done: 0, carry: null, buckets: [], tx: wc(t[0]), tz: wc(t[1]), dropped: null };
  for (let i = 0; i < 3; i++) spawnBucket();
  const carryG = bucketModel(); carryG.scale.setScalar(0.8); carryG.position.set(0.35, -0.55, -0.6); carryG.visible = false; camera.add(carryG); G.feed.carryG = carryG;
}
function updateFeed(dt) {
  const D = G.feed; if (!D) return;
  if (!D.carry && !P.hidden) for (let i = D.buckets.length - 1; i >= 0; i--) {
    const b = D.buckets[i];
    if (b !== D.dropped && Math.hypot(b.x - P.x, b.z - P.z) < 1.2) { D.carry = b; lvlGroup.remove(b.g); D.buckets.splice(i, 1); D.carryG.visible = true; SFX.pour(); msg('You picked up a feed bucket. Donner can SMELL it...', 2.5); break; }
  }
  if (D.dropped && D.dropped.eaten) { D.dropped = null; }
  D.buckets.forEach(b => { b.g.rotation.y += dt; });
  $('obj').innerHTML = `🪣 Feed the trough: <b>${D.done} / ${D.need}</b>${D.carry ? ' · carrying a bucket' : ''}`;
}
function nearTrough() { const D = G.feed; return D && Math.hypot(P.x - D.tx, P.z - D.tz) < 3.2; }
function feedUse() {
  const D = G.feed; if (!D || !D.carry) return false;
  if (nearTrough()) {
    D.carry = null; D.carryG.visible = false; D.done++; SFX.pour(); SFX.chime();
    if (D.done >= D.need) { msg('The trough is full! Donner stops chasing and starts eating...', 3); setTimeout(() => dawn(), 1800); G.feedWin = true; return true; }
    msg(`${D.need - D.done} more to go!`, 2); if (D.buckets.length < 2) spawnBucket();
    return true;
  }
  // drop it as bait
  const b = D.carry; D.carry = null; D.carryG.visible = false;
  b.x = P.x; b.z = P.z; b.c = tc(P.x); b.r = tc(P.z); b.g.position.set(b.x, 0, b.z); lvlGroup.add(b.g); D.buckets.push(b); D.dropped = b; b.bait = true;
  msg('You dropped the bucket. Donner will go for it!', 2.2); SFX.pour();
  return true;
}
function updateDevourer(m, dt) {
  const def = m.def, D = G.feed, diff = G.diff || 1, dist = Math.hypot(P.x - m.x, P.z - m.z);
  if (G.feedWin) { m.gait = 0; return; }
  if (!D) { // the Reindeer Run: no buckets, just hunger
    hunt(m, dt, canSee(m), { onSpot: () => { const s = spatial(m.x, m.z); if (s) SFX.growl(s); } });
    m.sndT = (m.sndT || 0) - dt; if (m.sndT <= 0) { m.sndT = rnd(3, 5); const s = spatial(m.x, m.z, 20); if (s) SFX.growl(s); }
    dangerFrom(m, 8, 14); return;
  }
  // dinner first: a dropped bucket
  const bait = D.buckets.find(b => b.bait);
  if (bait) {
    const d = Math.hypot(bait.x - m.x, bait.z - m.z);
    if (m.state !== 'eat') {
      if (!m.path || m.baitFor !== bait) { const [c0, r0] = navCell(m); m.path = pathTo(c0, r0, bait.c, bait.r); m.pi = 0; m.baitFor = bait; }
      m.gait = def.chase; if ((!m.path || followPath(m, def.chase * diff, dt)) && d > 1.2) stepToward(m, bait.x, bait.z, def.chase * diff, dt);
      if (d < 1.6) { m.state = 'eat'; m.t = 5; hint('eat7', 'Donner is gobbling the bucket. Get away!', 2.2); }
    } else {
      m.gait = 0; m.t -= dt; face(m, bait.x - m.x, bait.z - m.z, dt, 5);
      m.munchT = (m.munchT || 0) - dt; if (m.munchT <= 0) { m.munchT = 0.4; const s = spatial(m.x, m.z); if (s) SFX.munch(s); }
      if (m.t <= 0) { lvlGroup.remove(bait.g); D.buckets.splice(D.buckets.indexOf(bait), 1); bait.eaten = true; m.state = 'wander'; m.path = null; setTimeout(() => { if (G.feed === D) spawnBucket(); }, 4000); }
    }
    if (!P.hidden && dist < def.reach) caught(m);
    dangerFrom(m, 7, 12); return;
  }
  if (m.state === 'eat') m.state = 'wander';
  if (D.carry) {
    // he smells the feed: he always knows where you are
    m.state = 'chase'; m.seenX = P.x; m.seenZ = P.z; m.lost = 0; m.gait = def.smell;
    if (P.hidden) { digOut(m, dt, def.smell * diff); }
    else { stepFlow(m, def.smell * diff, dt); hint('smell7', 'Donner smells the feed on you. You can\'t outrun him while you carry it: walk fast, and drop it if he gets close!', 4); if (dist < def.reach) caught(m); }
    m.sniffT = (m.sniffT || 0) - dt; if (m.sniffT <= 0) { m.sniffT = 1.6; const s = spatial(m.x, m.z, 30); if (s) { SFX.sniff(s); mapPing(m.x, m.z); } }
  } else hunt(m, dt, canSee(m), { onSpot: () => { const s = spatial(m.x, m.z); if (s) SFX.growl(s); } });
  m.sndT = (m.sndT || 0) - dt; if (m.sndT <= 0) { m.sndT = rnd(3, 5); const s = spatial(m.x, m.z, 20); if (s) SFX.growl(s); }
  dangerFrom(m, 8, 14);
}

/* ================================================================ Stall 8: Blitzen the Storm
 A storm over the North Pole: the lanterns are out and your flashlight barely reaches. Lightning shows everything
 for a split second. Blitzen only moves in the dark between flashes, and freezes while your flashlight is on him. */
function updateStormFx(dt) {
  const S = G.storm; if (!S) return;
  S.t -= dt;
  if (S.t <= 0) { S.t = rnd(3.2, 6.5) * (G.rg ? 1.2 : 1); S.flash = 0.32; S.n++; setTimeout(() => SFX.thunder(), rnd(250, 1100)); }
  let lit = 0;
  if (S.flash > 0) { S.flash -= dt; lit = S.flash > 0.22 || (S.flash > 0.05 && S.flash < 0.14) ? 1 : 0; }
  S.lit = lit > 0;
  hemi.intensity = S.lit ? 3.2 : 0.18; hemi.color.setHex(S.lit ? 0xc8d8ff : 0x4a3a40);
  scene.fog.far = S.lit ? 60 : 18;
  if (S.lit) G.monsters.forEach(m => { if (m.def.kind === 'storm' && !P.hidden && Math.hypot(P.x - m.x, P.z - m.z) < 34 && los(m.x, m.z, P.x, P.z)) { m.seenX = P.x; m.seenZ = P.z; m.know = 4; } });
}
function updateStorm(m, dt) {
  const def = m.def, diff = G.diff || 1, dist = Math.hypot(P.x - m.x, P.z - m.z);
  const frozen = (G.storm && G.storm.lit) || inBeam(m.x, 1.5, m.z, 12);
  if (frozen && inBeam(m.x, 1.5, m.z, 12)) adaptAdd('light', dt / 40);
  m.know = Math.max(0, (m.know || 0) - dt);
  if (frozen) { m.gait = 0; m.frozen = true; }
  else {
    m.frozen = false; m.gait = def.speed;
    const sp = def.speed * diff * (1 + 0.15 * lvl('light'));
    if (P.hidden && m.knowsHide) digOut(m, dt, sp);
    else if (dist < 3 && !P.hidden) stepToward(m, P.x, P.z, sp, dt);
    else if (m.know > 0) { if (!m.path || m.kf !== tc(m.seenX) + ',' + tc(m.seenZ)) { const [c0, r0] = navCell(m); m.path = pathTo(c0, r0, tc(m.seenX), tc(m.seenZ)); m.pi = 0; m.kf = tc(m.seenX) + ',' + tc(m.seenZ); } if (followPath(m, sp, dt)) m.know = 0; }
    else { if (followPath(m, def.speed * 0.55, dt)) newWander(m); m.gait = def.speed * 0.55; }
    if (!P.hidden && dist < def.reach) caught(m);
  }
  m.p.sparks.forEach(s => { s.material.opacity = Math.random() < 0.5 ? 1 : 0.2; });
  m.zapT = (m.zapT || 0) - dt; if (m.zapT <= 0) { m.zapT = rnd(0.6, 1.4); const s = spatial(m.x, m.z, 12); if (s) SFX.zap(s); }
  G.danger = Math.max(G.danger, clamp(1 - dist / 12, 0, 1) * (m.know ? 1 : 0.6));
}

/* ================================================================ Stall 9: Rotdolph the Dread-Nosed Reindeer (the finale)
 1. His red nose lights the dark: inside its glow he sees you, even in the hay.
 2. Shine your flashlight on him and he charges.
 3. He borrows the other reindeer's tricks, one at a time, with a warning: Dasher's charge, Vixen's fake sounds,
    Prancer's drop from the rafters, Blitzen's storm.
 4. Collect the eight sleigh bells from the empty stalls (every bell you carry jingles), hang them on the ninth
    stall's gate, lure him inside, slam it shut, and escape through the barn doors. */
const BELL_STALLS = [];
function bellModel() {
  const g = new T.Group();
  const b = M(SPH(0.16, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.75), L(0xd8b040, { emissive: 0x3a2800, side: T.DoubleSide }), 0, 0, 0, g); void b;
  M(SPH(0.04, 6, 4), L(0x3a2800), 0, -0.1, 0, g);
  M(new T.TorusGeometry(0.05, 0.015, 4, 8), L(0xd8b040), 0, 0.17, 0, g);
  g.add(glowSprite('rgba(255,220,120,0.6)', 0.9));
  return g;
}
function trapStart() {
  const R = G.trap = { bells: [], carried: 0, hung: false, slammed: false, open: false };
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const ch = MAP[r][c]; if (!(ch >= '1' && ch <= '8')) continue;
    const dir = r < 6 ? -1 : 1; let cell = null;
    for (const dc of [0, -1, 1]) { const cc = c + dc, rr = r + dir * 3; if (WALK(cellAt(cc, rr))) { cell = [cc, rr]; break; } }
    if (!cell) cell = [c, r + dir];
    const g = bellModel(); g.position.set(wc(cell[0]), 1.0, wc(cell[1])); lvlGroup.add(g);
    R.bells.push({ x: wc(cell[0]), z: wc(cell[1]), g, name: STALL_NAMES[+ch - 1], t: rnd(0, 6) });
  }
  // a new gate waits beside the ninth stall: the bells go on it
  const gate = new T.Group(); gate.visible = false; lvlGroup.add(gate);
  const leaf = new T.Group(); gate.add(leaf);
  for (let k = 0; k < 5; k++) M(BOX(2.6, 0.12, 0.1), wood, 1.3, 0.3 + k * 0.42, 0, leaf);
  M(BOX(0.12, 2.0, 0.12), wood, 0.05, 1.0, 0, leaf); M(BOX(0.12, 2.0, 0.12), wood, 2.55, 1.0, 0, leaf);
  R.bellsOnGate = []; for (let i = 0; i < 8; i++) { const b = bellModel(); b.scale.setScalar(0.7); b.position.set(0.3 + i * 0.3, 1.95, 0.1); b.visible = false; leaf.add(b); R.bellsOnGate.push(b); }
  gate.position.set(ninthDoor.x - 1.3, 0, ninthDoor.z - 1.5); R.gate = gate; R.leaf = leaf; leaf.rotation.y = -1.5;
  R.tricks = ['dasher', 'vixen', 'prancer', 'blitzen']; R.trickT = G.rg ? 22 : 30; R.trick = null; R.trickLeft = 0;
}
function updateTrap(dt) {
  const R = G.trap; if (!R) return;
  for (let i = R.bells.length - 1; i >= 0; i--) {
    const b = R.bells[i]; b.t += dt; b.g.position.y = 1.0 + Math.sin(b.t * 2) * 0.08; b.g.rotation.y = b.t;
    if (!P.hidden && Math.hypot(b.x - P.x, b.z - P.z) < 1.1) {
      lvlGroup.remove(b.g); R.bells.splice(i, 1); R.carried++; SFX.jingle({ vol: 0.9, pan: 0 });
      msg(R.carried === 8 ? 'All eight bells! Hang them on the ninth stall\'s gate (E).' : `${b.name}'s sleigh bell (${R.carried} / 8). Every bell you carry jingles...`, 3);
    }
  }
  // the bells you carry jingle as you walk: he hears you
  if (R.carried && !R.hung && P.moving) { R.jT = (R.jT || 0) - dt; if (R.jT <= 0) { R.jT = P.noise >= 15 ? 0.3 : P.crouch > 0.5 ? 0.9 : 0.5; SFX.jingle({ vol: 0.12 + R.carried * 0.03, pan: 0 }); } }
  // hung bells ring by themselves and call him home
  if (R.hung && !R.slammed) { R.hT = (R.hT || 0) - dt; if (R.hT <= 0) { R.hT = rnd(2.5, 4); const s = spatial(ninthDoor.x, ninthDoor.z + 2, 40); if (s) SFX.jingle(s); R.bellsOnGate.forEach(b => { b.rotation.z = rnd(-0.4, 0.4); }); } }
  if (R.slammed) R.leaf.rotation.y += (0 - R.leaf.rotation.y) * Math.min(1, dt * 14);
  $('obj').innerHTML = R.slammed ? '🚪 The barn doors are open: <b>ESCAPE!</b>' : R.hung ? '🔔 Lure Rotdolph into the ninth stall, then <b>slam the gate (E)</b>' : `🔔 Sleigh bells: <b>${R.carried} / 8</b>`;
  if (R.open && !G.run && P.x > wc(BARN_COLS) - 0.6) enterRun();
}
function rotInStall(m) { const c = tc(m.x), r = tc(m.z); return c >= 17 && c <= 21 && r >= 9 && r <= 11; }
function canSlam() {
  const R = G.trap; if (!R || !R.hung || R.slammed) return false;
  const m = G.monsters.find(o => o.def.kind === 'rotdolph');
  return m && rotInStall(m) && tc(P.z) <= 8 && Math.hypot(P.x - ninthDoor.x, P.z - ninthDoor.z) < 4.6;
}
function trapUse() {
  const R = G.trap; if (!R) return false;
  if (!R.hung && R.carried >= 8 && Math.hypot(P.x - ninthDoor.x, P.z - ninthDoor.z) < 3.5) {
    R.hung = true; R.gate.visible = true; R.bellsOnGate.forEach(b => { b.visible = true; });
    SFX.jingle({ vol: 1, pan: 0 }); SFX.stinger();
    say([{ text: 'The bells are ringing on his gate. Now get him INSIDE his stall... and slam it shut.', dur: 4, who: 'You', italic: true }]);
    return true;
  }
  if (canSlam()) {
    R.slammed = true; grid[ninthDoor.r][ninthDoor.c] = '#';
    const m = G.monsters.find(o => o.def.kind === 'rotdolph'); m.state = 'trapped';
    SFX.slam(); G.shake = 1.5; flashRed(0.3);
    setTimeout(() => { if (G.state !== 'play') return; SFX.growl({ vol: 1, pan: 0 }); say([{ text: 'He\'s TRAPPED! The chains on the barn doors just fell away... and every lantern in the barn blew out. RUN for the doors!', dur: 4, who: 'You', italic: true }]); openBarnDoors(); }, 900);
    return true;
  }
  return false;
}
let barnDoorG = null;
function openBarnDoors() {
  const R = G.trap; R.open = true;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (MAP[r][c] === 'X') grid[r][c] = '.';
  if (barnDoorG) barnDoorG.visible = false;
  // every lantern in the barn blows out... and lights up beyond the doors, in the Reindeer Run
  lanternsToRun();
  G.storm = null; G.dark = false; hemi.intensity = 0.5; hemi.color.setHex(0x4a3a40); scene.fog.far = 26;
  computeFlow(P.x, P.z);
}
function updateRotdolph(m, dt) {
  if (m.runner) { updateRotRunner(m, dt); return; }
  const def = m.def, R = G.trap, diff = G.diff || 1, dist = Math.hypot(P.x - m.x, P.z - m.z);
  m.nose.position.set(m.x + Math.sin(m.heading) * 1.9, 2.2, m.z + Math.cos(m.heading) * 1.9);
  m.nose.intensity = (R && R.trick === 'vixen' ? 0.6 : 2.2) * (0.9 + Math.sin(m.anim * 6) * 0.1);
  if (m.state === 'trapped') {
    // locked in: he paces and slams the gate
    m.gait = 1; stepToward(m, wc(19) + Math.sin(m.anim) * 3, wc(10), 1.5, dt);
    m.bangT = (m.bangT || 1) - dt; if (m.bangT <= 0) { m.bangT = rnd(1.5, 3); const s = spatial(ninthDoor.x, ninthDoor.z, 30); if (s) { SFX.crash(s); R.leaf.rotation.y = 0.08; } }
    return;
  }
  // in his glow he sees everything, even you in the hay
  const inGlow = dist < def.glow * (R && R.trick === 'vixen' ? 0.5 : 1) && los(m.x, m.z, P.x, P.z);
  const see = canSee(m) || inGlow;
  if (inGlow && P.hidden) { m.knowsHide = true; hint('glow9', 'His red glow is on your hay pile... he can see you in there!', 2.5); }
  if (see) { m.seenX = P.x; m.seenZ = P.z; m.lost = 0; }
  // hears the bells you carry
  if (R && R.carried && !R.hung && P.moving && !P.hidden) { const hr = (5 + 2.2 * R.carried) * (P.noise >= 15 ? 1.8 : P.crouch > 0.5 ? 0.5 : 1); if (dist < hr && m.state === 'wander') { m.state = 'chase'; m.lost = 1; m.seenX = P.x; m.seenZ = P.z; m.path = null; } }
  // tricks
  if (R && !R.hung) {
    R.trickT -= dt;
    if (R.trickT <= 0 && !R.trick && m.state !== 'charge' && m.state !== 'windup') {
      R.trick = R.tricks.length ? R.tricks.shift() : pick(['dasher', 'vixen', 'prancer', 'blitzen']); R.trickLeft = R.trick === 'prancer' ? 12 : R.trick === 'dasher' ? 18 : 14;
      const T0 = { dasher: ['Rotdolph paws the ground... he took DASHER\'s charge!', 'In a straight line, he CHARGES. Sidestep!'], vixen: ['His nose dims... he took VIXEN\'s tricks!', 'Don\'t trust your ears. Bells, hooves, footsteps... fakes.'], prancer: ['He leaps up into the rafters... PRANCER\'s pounce!', 'Watch the ceiling. Dust falls before he drops.'], blitzen: ['Thunder shakes the barn... BLITZEN\'s storm!', 'The lanterns are out. He moves between the flashes.'] }[R.trick];
      SFX.stinger(); flashRed(0.2); say([{ text: T0[0], dur: 3, who: '🦌', italic: true }, { text: T0[1], dur: 3, who: '🦌', italic: true }]);
      if (R.trick === 'prancer') { m.state = 'leap'; m.t = 0.6; }
      if (R.trick === 'blitzen') { G.storm = { t: 1, flash: 0, n: 0, lit: false }; G.dark = true; }
    }
    if (R.trick) {
      R.trickLeft -= dt;
      if (R.trick === 'vixen') { m.fakeT = (m.fakeT || 1) - dt; if (m.fakeT <= 0) { m.fakeT = rnd(1.5, 3); fakeSound(); } }
      if (R.trickLeft <= 0 && m.state !== 'roof' && m.state !== 'aim' && m.state !== 'leap') {
        if (R.trick === 'blitzen') { G.storm = null; G.dark = false; hemi.intensity = 0.5; hemi.color.setHex(0x4a3a40); scene.fog.far = 26; }
        R.trick = null; R.trickT = rnd(20, 30) * (G.rg ? 0.7 : 1);
      }
    }
  }
  const trick = R && R.trick;
  // Blitzen's storm: he only moves between flashes
  if (trick === 'blitzen' && G.storm && G.storm.lit && m.state !== 'charge') { m.gait = 0; return; }
  switch (m.state) {
    case 'windup': case 'charge': case 'skid': case 'crash':
      updateCharger(m, dt);
      if (m.state === 'stalk') m.state = 'chase';
      return;
    case 'leap': { // up into the rafters
      m.t -= dt; m.gait = 0; m.lift = 1 - m.t / 0.6; if (m.t <= 0) { m.state = 'roof'; m.t = 6; } break;
    }
    case 'roof': {
      m.t -= dt; m.lift = 1;
      const dx = P.x - m.x, dz = P.z - m.z, d = Math.hypot(dx, dz);
      if (d > 0.1) { const s = Math.min(d, 3.2 * dt); m.x += dx / d * s; m.z += dz / d * s; face(m, dx, dz, dt, 4); }
      m.creakT = (m.creakT || 0) - dt; if (m.creakT <= 0) { m.creakT = 1.2; const s = spatial(m.x, m.z); if (s) SFX.creak(s); }
      if ((d < 1.2 && !P.hidden) || m.t <= 0) { m.state = 'aim'; m.t = 1.2; m.dx = m.x; m.dz = m.z; SFX.creak({ vol: 1, pan: 0 }); }
      break;
    }
    case 'aim': {
      m.t -= dt; m.lift = 1; showDrop(m.dx, m.dz, 1 - m.t / 1.2, dt);
      if (m.t <= 0) {
        m.lift = 0; dropFx.g.visible = false; SFX.crash({ vol: 0.8, pan: 0 }); G.shake = 1.2;
        if (!WALK(cellAt(tc(m.x), tc(m.z)))) { const [c, r] = navCell(m); m.x = wc(c); m.z = wc(r); }
        if (!P.hidden && Math.hypot(P.x - m.x, P.z - m.z) < 1.7) { caught(m); return; }
        m.state = 'crash'; m.t = 2; if (R) R.trickLeft = 0;
      }
      break;
    }
    case 'wander': {
      m.gait = def.wander; m.lift = 0;
      // when the bells hang on his gate, he keeps going home to them
      if (R && R.hung && !m.homeT) { m.homeT = 1; const [c0, r0] = navCell(m); m.path = pathTo(c0, r0, 19, 10); m.pi = 0; }
      if (followPath(m, def.wander * diff, dt)) { if (R && R.hung && rotInStall(m)) { m.state = 'sniff'; m.t = rnd(5, 8); } else { m.homeT = 0; newWander(m); } }
      if (see) { m.state = 'chase'; m.path = null; const s = spatial(m.x, m.z); if (s) SFX.growl(s); }
      break;
    }
    case 'sniff': { // sniffing the bells in his own stall: your chance
      m.gait = 0; m.t -= dt; face(m, ninthDoor.x - m.x, ninthDoor.z - m.z, dt, 2);
      if (see && !inGlow && dist > 6) { /* hasn't noticed you yet */ } else if (see) { m.state = 'chase'; }
      if (m.t <= 0) { m.state = 'wander'; m.homeT = 0; m.path = null; newWander(m); }
      break;
    }
    case 'chase': {
      m.lift = 0;
      if (!see) m.lost += dt;
      const sp = def.chase * diff; m.gait = sp;
      if (P.hidden && m.knowsHide) digOut(m, dt, sp);
      else if (see || m.lost < 0.5) { m.path = null; stepFlow(m, sp, dt); }
      else { if (!m.path) { const [c0, r0] = navCell(m); m.path = pathTo(c0, r0, tc(m.seenX), tc(m.seenZ)); m.pi = 0; } if (followPath(m, sp * 0.85, dt) || m.lost > 4) { m.state = 'wander'; m.path = null; m.homeT = 0; } }
      if (!P.hidden && dist < def.reach) caught(m);
      break;
    }
    default: m.state = 'wander';
  }
  // the flashlight makes him angry: he charges. During Dasher's trick he charges on sight.
  const lit = inBeam(m.x, 2.0, m.z);
  if (lit) hint('beam9', 'NO! Don\'t shine your light on him!', 2);
  if ((lit || (trick === 'dasher' && see)) && !P.hidden && (m.state === 'chase' || m.state === 'wander' || m.state === 'sniff') && (m.cool || 0) <= 0 && dist >= 6.5 && dist <= 22 && clearLane(m.x, m.z, P.x, P.z)) {
    startWindup(m, P.x, P.z, null, def.windup); if (lit) adaptAdd('light', 0.15);
  } else if (lit && m.state !== 'chase' && m.state !== 'windup') { m.state = 'chase'; m.lost = 0; }
  m.cool = Math.max(0, (m.cool || 0) - dt);
  m.sndT -= dt; if (m.sndT <= 0) { m.sndT = rnd(2.5, 4.5); const s = spatial(m.x, m.z, 26); if (s) { SFX.growl(s); mapPing(m.x, m.z); } }
  dangerFrom(m, 10, 16);
}
/* ================================================================ the Reindeer Run (after Rotdolph is trapped)
 Like the escape run in Peppermint House: the barn doors don't lead outside. They lead into the Reindeer Run,
 a pen for every reindeer, in order. Each one wakes up when you walk into its pen and keeps chasing you into
 the next. On the runway, lightning splits the ninth gate: Rotdolph breaks out. Reach the daylight (E). */
const RUNZ = [
  { name: 'Dasher\'s Lane', type: 'dasher', c: [32, 38], r: [1, 6], entry: [31, 6], say: 'The barn doors don\'t lead outside. They lead into the Reindeer Run: a pen for every reindeer, and Dasher\'s is first. Sidestep!' },
  { name: 'Dancer\'s Ballroom', type: 'dancer', c: [40, 46], r: [1, 6], entry: [39, 2], say: 'Clack. Clack. The beat starts again. Freeze on the STOMP.' },
  { name: 'Prancer\'s Rafters', type: 'prancer', c: [48, 54], r: [1, 6], entry: [47, 5], say: 'Something creaks in the roof beams. Watch for falling dust.' },
  { name: 'Vixen\'s Den', type: 'vixen', c: [56, 62], r: [1, 6], entry: [55, 2], say: 'Sleigh bells... hooves... footsteps behind you. Trust your eyes, not your ears.' },
  { name: 'Comet\'s Hearth', type: 'comet', c: [56, 62], r: [8, 13], entry: [60, 7], say: 'The straw in here is already smoking. Don\'t get trapped behind the fire.' },
  { name: 'Cupid\'s Parlor', type: 'cupid', c: [48, 54], r: [8, 13], entry: [55, 11], say: 'Soft cooing in the dark. Whatever you do, don\'t look at her.' },
  { name: 'Donner\'s Larder', type: 'donner', c: [40, 46], r: [8, 13], entry: [47, 9], say: 'Chomping in the dark. Donner is still hungry.' },
  { name: 'Blitzen\'s Storm Shed', type: 'blitzen', c: [32, 38], r: [8, 13], entry: [39, 12], say: 'Thunder. The lanterns go out. He moves between the flashes.' },
  { name: 'The Long Runway', type: 'rotdolph', c: [32, 62], r: [15, 20], entry: [34, 14], say: null },
];
function zoneOf(c, r) { return RUNZ.findIndex(z => c >= z.c[0] && c <= z.c[1] && r >= z.r[0] && r <= z.r[1]) + 1; }
function zoneCells(z) { return courseCells.filter(([c, r]) => zoneOf(c, r) === z); }
// the barn's lanterns move into the run: one per pen, two on the runway
const RUN_LANTERNS = [[35, 3], [43, 4], [51, 3], [59, 4], [59, 11], [51, 11], [43, 11], [35, 11], [40, 18], [53, 18]];
function lanternsToRun() { roomLights.forEach((o, i) => { const [c, r] = RUN_LANTERNS[i % RUN_LANTERNS.length]; o.g.position.set(wc(c), WH - 1.1, wc(r)); }); }
function lanternsHome() { roomLights.forEach(o => { if (o.home) o.g.position.set(o.home[0], WH - 1.1, o.home[1]); }); }
function enterRun() {
  // the barn doors slam behind you: Rotdolph is locked in his stall... for now
  grid[6][BARN_COLS - 1] = 'X'; if (barnDoorG) barnDoorG.visible = true;
  G.monsters.forEach(m => mon.remove(m.g)); G.monsters = []; noseLight.intensity = 0;
  G.batteries.forEach(b => scene.remove(b.g)); G.batteries = [];
  if (P.hidden) unhide();
  useCells(courseCells);
  G.run = { zone: 0, best: 0 };
  G.diff = G.rg ? 1.15 : 1; // in Reindeer Games, everything is a little faster on the run
  const used = new Set();
  RUNZ.forEach((z, i) => {
    if (z.type === 'rotdolph') return; // he comes later
    const [ec, er] = z.entry;
    // asleep in a corner, away from both gates (you never have to squeeze right past one)
    const out = (RUNZ[i + 1] || {}).entry || [COLS - 1, 17];
    const away = ([c, r]) => Math.min(Math.hypot(c - ec, r - er), Math.hypot(c - out[0], r - out[1]));
    const cells = zoneCells(i + 1), best = Math.max(...cells.map(away));
    const m = spawnMonster(z.type, used, cells.filter(x => away(x) >= best - 1));
    m.zone = i + 1; m.dormant = true; m.heading = rnd(0, 6.28); m.g.rotation.y = m.heading;
  });
  computeFlow(P.x, P.z);
  for (let i = 0; i < (G.rg ? 3 : 5); i++) spawnBattery();
  P.bat = Math.max(P.bat, 60);
  G.campX = P.x; G.campZ = P.z; G.campT = 0; G.campPulse = 0;
  SFX.slam(); SFX.stinger(); flashRed(0.25); G.shake = 1;
  if (!save.run9) { save.run9 = true; writeSave(); }
  setHud();
}
// start straight at the run (after being caught in it, or from the Stall 9 intro)
function startRun(rg) {
  startLevel(8, rg);
  const R = G.trap;
  R.bells.forEach(b => lvlGroup.remove(b.g)); R.bells = []; R.carried = 8; R.hung = true; R.slammed = true;
  R.gate.visible = true; R.bellsOnGate.forEach(b => { b.visible = true; }); R.leaf.rotation.y = 0;
  grid[ninthDoor.r][ninthDoor.c] = '#';
  openBarnDoors();
  P.x = wc(BARN_COLS) + 0.2; P.z = wc(6); P.yaw = -Math.PI / 2; P.pitch = 0;
  enterRun();
}
function enterZone(k) {
  const U = G.run, z = RUNZ[k - 1]; U.zone = k; U.best = k;
  if (k > 1) P.stam = Math.min(100, P.stam + 40); // a second wind every time you make it through a gate
  // it takes a moment to wake up: it lifts its head, turns... and comes for you
  G.monsters.forEach(m => { if (m.zone === k && m.dormant) { m.dormant = false; m.wakeT = G.rg ? 1.2 : 1.8; m.lastX = m.x; m.lastZ = m.z; sfxFor(m, 'snort'); } });
  const kind = DEFS[z.type].kind;
  if (kind === 'storm') { G.storm = { t: 1.5, flash: 0, n: 0, lit: false }; G.dark = true; flash.distance = 15; }
  if (k === 9) rotdolphBreaksOut();
  else { msg(`${k}. ${z.name}`, 3); SAY.q = []; SAY.t = 0; say([{ text: z.say, dur: 4, who: '' }]); }
  setHud();
}
function rotdolphBreaksOut() {
  // the storm ends with one last bolt... right on the ninth stall
  G.storm = null; G.dark = false; hemi.intensity = 0.5; hemi.color.setHex(0x4a3a40); scene.fog.far = 26; flash.distance = 26;
  SFX.thunder(); G.blackout = 0.4; flashRed(0.35); G.shake = 1.6;
  exitFx.l.intensity = 2.2; exitFx.snow.forEach(s => { s.visible = true; });
  const m = spawnMonster('rotdolph', new Set(), [[32, 19]]);
  m.runner = true; m.zone = 9; m.state = 'roar'; m.t = G.rg ? 2.0 : 2.6; m.heading = Math.PI / 2; m.cool = 2;
  setTimeout(() => { if (G.state !== 'play' || !G.run) return; SFX.crash({ vol: 1, pan: -0.6 }); SFX.growl({ vol: 1, pan: -0.5 }); puff(m.x, m.z); G.shake = 1.5; }, 500);
  msg('9. The Long Runway', 3);
  SAY.q = []; SAY.t = 0;
  say([{ text: 'KRAKOOM! Lightning hits the barn... and splits the ninth stall\'s gate in two.', dur: 3, who: '', italic: true },
    { text: 'Sleigh bells. A red glow behind you. He\'s OUT.', dur: 3, who: 'You', italic: true },
    { text: 'That\'s daylight at the end of the runway. RUN!', dur: 3, who: 'You', italic: true }]);
}
// Rotdolph on the runway: he always knows where you are, he can smell you in the hay, and he charges down the long lane
function updateRotRunner(m, dt) {
  const def = m.def, diff = G.diff || 1, dist = Math.hypot(P.x - m.x, P.z - m.z);
  m.nose.position.set(m.x + Math.sin(m.heading) * 1.9, 2.2, m.z + Math.cos(m.heading) * 1.9);
  m.nose.intensity = 2.4 * (0.9 + Math.sin(m.anim * 6) * 0.1);
  m.lift = 0; m.seenX = P.x; m.seenZ = P.z; m.lost = 0; m.knowsHide = true;
  if (m.state === 'roar') {
    m.t -= dt; m.gait = 0; face(m, P.x - m.x, P.z - m.z, dt, 5);
    if (m.t <= 0) { m.state = 'chase'; SFX.bellow({ vol: 1, pan: 0 }); }
    G.danger = Math.max(G.danger, 0.6); return;
  }
  if (m.state === 'windup' || m.state === 'charge' || m.state === 'skid' || m.state === 'crash') {
    updateCharger(m, dt);
    if (m.state === 'stalk' || m.state === 'wander') m.state = 'chase';
    return;
  }
  m.state = 'chase';
  const sp = def.chase * diff; m.gait = sp;
  if (P.hidden) digOut(m, dt, sp); else stepFlow(m, sp, dt);
  if (G.state !== 'play') return;
  if (!P.hidden && dist < def.reach) { caught(m); return; }
  m.cool = Math.max(0, (m.cool || 0) - dt);
  const lit = inBeam(m.x, 2.0, m.z);
  if (lit) hint('beam9', 'NO! Don\'t shine your light on him!', 2);
  if (!P.hidden && m.cool <= 0 && dist >= 6.5 && dist <= 22 && clearLane(m.x, m.z, P.x, P.z) && (lit || Math.random() < dt * 0.6)) { startWindup(m, P.x, P.z, null, def.windup); m.cool = 3.5; }
  m.sndT -= dt; if (m.sndT <= 0) { m.sndT = rnd(1.5, 3); const s = spatial(m.x, m.z, 30); if (s) { SFX.growl(s); SFX.jingle(s); } }
  dangerFrom(m, 16, 16);
}
function updateRun(dt) {
  const U = G.run; if (!U) return;
  const z = zoneOf(tc(P.x), tc(P.z));
  if (z) { if (z > U.best) for (let k = U.best + 1; k <= z; k++) enterZone(k); U.zone = z; }
  // like Peppermint House: the pen you're in and the one you just left are awake; the rest freeze where they stand
  G.monsters.forEach(m => {
    if (m.runner || m.zone > U.best) return;
    const awake = U.zone >= m.zone && U.zone <= m.zone + 1;
    if (awake && m.dormant) { m.dormant = false; m.path = null; m.wakeT = 0.5; }
    else if (!awake && !m.dormant) { m.dormant = true; m.gait = 0; }
  });
  const on = k => G.monsters.some(m => m.def.kind === k && !m.dormant);
  if (on('dancer') && !G.beat) G.beat = { t: 0, period: 1.1, n: 0, onBeat: false, slip: false };
  if (!on('dancer') && G.beat) { G.beat = null; $('beat').classList.add('hide'); }
  $('heartWrap').classList.toggle('hide', !on('gazer') && !(G.heart > 1));
  if (U.zone === 9) exitFx.snow.forEach(s => { s.position.y -= dt * 0.8; if (s.position.y < 0) s.position.y = 4; });
  $('obj').innerHTML = U.best === 9 ? '☀️ Daylight at the end of the runway: <b>RUN!</b>' : `🦌 The Reindeer Run: <b>pen ${Math.max(1, U.zone)} of 9</b> · find the next gate`;
  if (tc(P.x) >= COLS - 1) finale();
}

/* ================================================================ the ending: Sanity Claws' Workshop
 Like the end of 12 Frights: the daylight at the end of the runway isn't outside. You step into Sanity Claws'
 Workshop: look left (workbenches, half-built toys, tools still warm), look right (rows of tiny empty elf
 beds), and at the far end, by the fire, two eyes open. Sanity Claws (never "Santa": a scary spoof name, like Rotdolph). He is the final boss of the next game.
 Then a teaser, and the win screen. Space, Esc, Enter or a click skips it. */
const WS = { x: 400, z: 400 };
const cine = { t: 0, g: null, santa: null, fired: new Set(), shake: 0 };
function santaModel() {
  // Sanity Claws: the jolly old elf, gone completely round the bend
  const g = new T.Group(), p = {}, red = L(0x8a0a14), fur = L(0xe6e0d2), black = L(0x111111), gold = L(0xc9a24c), skin = L(0xd8b49a), claw = L(0xe8dcc0);
  for (const s of [-1, 1]) { M(CYL(0.2, 0.22, 1.0, 10), black, s * 0.32, 0.5, 0, g); M(BOX(0.36, 0.22, 0.6), black, s * 0.32, 0.11, 0.1, g); }
  const coat = M(CONE(0.95, 1.6, 16), red, 0, 1.6, 0, g); coat.scale.set(1, 1, 0.85);
  const belly = M(SPH(0.82, 16, 12), red, 0, 1.75, 0.08, g); belly.scale.set(1, 1.05, 0.9);
  M(CYL(0.98, 0.98, 0.14, 16), fur, 0, 0.82, 0, g).scale.z = 0.85; // fur hem
  M(CYL(0.84, 0.84, 0.16, 16), black, 0, 1.62, 0.06, g).scale.z = 0.92; // belt
  const buckle = M(BOX(0.34, 0.26, 0.08), gold, 0.1, 1.6, 0.84, g); buckle.rotation.z = 0.35; // hanging crooked
  M(BOX(0.16, 1.4, 0.05), fur, 0, 1.6, 0.82, g); // the white strip down the coat
  // patches sewn on with big black stitches
  [[-0.45, 2.0, 0.66, 0x34402c], [0.5, 1.25, 0.72, 0x36304a], [-0.35, 1.15, 0.76, 0x584630]].forEach(([x, y, z, c]) => {
    const pt = M(BOX(0.3, 0.26, 0.04), L(c), x, y, z, g); pt.rotation.set(0, x * 0.6, rnd(-0.4, 0.4));
    for (let i = 0; i < 4; i++) { const st = M(BOX(0.02, 0.09, 0.02), black, x - 0.12 + i * 0.08, y + 0.13, z + 0.03, g); st.rotation.z = 0.5; }
  });
  const head = p.head = new T.Group(); head.position.set(0, 2.75, 0.1); head.rotation.z = 0.3; g.add(head); // tilted, like he's listening to something nobody else can hear
  M(SPH(0.36, 16, 12), skin, 0, 0, 0, head);
  const beard = M(CONE(0.46, 1.1, 14), fur, 0, -0.62, 0.12, head); beard.rotation.x = Math.PI + 0.12;
  // a wild, tangled mess of hair and beard sticking out in every direction
  for (let i = 0; i < 34; i++) {
    const a = rnd(0, Math.PI * 2), up = i < 14, len = rnd(0.25, 0.6);
    const tuft = M(CONE(rnd(0.04, 0.08), len, 4), fur, Math.cos(a) * (up ? 0.36 : rnd(0.2, 0.45)), up ? rnd(0.0, 0.25) : rnd(-0.9, -0.2), Math.sin(a) * 0.3 + (up ? -0.05 : 0.15), head);
    tuft.rotation.set(rnd(-1, 1), 0, (up ? -Math.cos(a) * 1.4 : -Math.cos(a) * 0.9) + rnd(-0.4, 0.4)); if (!up) tuft.rotation.x += Math.PI;
  }
  for (const s of [-1, 1]) {
    const mo = M(SPH(0.16, 10, 8), fur, s * 0.14, -0.12, 0.32, head); mo.scale.set(1.3, 0.55, 0.7); mo.rotation.z = s * 0.6; // mustache curled up wild
    const brow = M(BOX(0.24, 0.07, 0.06), fur, s * 0.15, s < 0 ? 0.24 : 0.17, 0.32, head); brow.rotation.z = s < 0 ? -0.5 : 0.55; // one brow way up, one way down
  }
  // huge staring eyes that don't match: wide open, with tiny glowing pupils
  p.balls = [[-1, 0.13], [1, 0.095]].map(([s, r]) => M(SPH(r, 14, 10), BM(0xf4efe2), s * 0.14, 0.06, 0.29, head));
  p.eyes = [[-1, 0.13], [1, 0.095]].map(([s, r]) => { const e = glowSprite('rgba(255,40,30,1)', 0.2); e.position.set(s * 0.14 + s * 0.02, 0.06 + (s < 0 ? 0.02 : -0.02), 0.29 + r + 0.01); e.material.opacity = 0; head.add(e); M(SPH(0.022, 6, 4), BM(0x1a0000), e.position.x, e.position.y, e.position.z - 0.005, head); return e; });
  M(SPH(0.09, 10, 8), L(0xc07060), 0, -0.04, 0.36, head); // nose
  // a grin far too wide, full of little pointed teeth
  const mouth = M(BOX(0.46, 0.13, 0.05), BM(0x0a0202), 0, -0.27, 0.55, head); mouth.rotation.set(-0.15, 0, 0.12);
  for (let i = 0; i < 11; i++) { const tth = M(CONE(0.022, 0.08, 4), L(0xf0e8d0), -0.19 + i * 0.038, -0.235 + i * 0.0045, 0.58, head); tth.rotation.x = Math.PI; }
  for (let i = 0; i < 10; i++) M(CONE(0.02, 0.07, 4), L(0xf0e8d0), -0.17 + i * 0.038, -0.305 + i * 0.0045, 0.58, head);
  // his hat, bent in half and patched
  const hat = new T.Group(); hat.position.set(0.05, 0.25, -0.03); hat.rotation.z = -0.5; head.add(hat);
  M(CYL(0.12, 0.33, 0.55, 14), red, 0, 0.27, 0, hat);
  const tip = new T.Group(); tip.position.set(0, 0.55, 0); tip.rotation.z = -1.9; hat.add(tip);
  M(CONE(0.12, 0.6, 10), red, 0, 0.3, 0, tip); M(SPH(0.11, 10, 8), fur, 0, 0.62, 0, tip);
  M(BOX(0.16, 0.14, 0.02), L(0x34402c), 0.12, 0.25, 0.27, hat).rotation.z = 0.4;
  const brim = M(new T.TorusGeometry(0.34, 0.09, 8, 16), fur, 0, 0.22, 0, head); brim.rotation.set(Math.PI / 2, 0.2, 0);
  p.arms = [-1, 1].map(s => {
    const arm = new T.Group(); arm.position.set(s * 0.85, 2.3, 0.05); g.add(arm);
    M(CYL(0.2, 0.17, 1.2, 10), red, 0, -0.6, 0, arm); M(CYL(0.2, 0.2, 0.14, 10), fur, 0, -1.18, 0, arm);
    M(SPH(0.17, 10, 8), black, 0, -1.32, 0, arm);
    // CLAWS: long, curved and yellowed
    for (let f = 0; f < 4; f++) { const c = M(CONE(0.04, 0.5, 5), claw, (f - 1.5) * 0.08, -1.65, 0.08, arm); c.rotation.set(Math.PI + 0.35, 0, (f - 1.5) * 0.12); }
    arm.rotation.z = s * 0.12; return arm;
  });
  return { g, p };
}
function wallpaperTex() {
  const { c, x } = cv(128, 128); x.fillStyle = '#16301e'; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#5a1018' : '#1e3a26'; x.fillRect(i * 16, 0, 6, 128); }
  x.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 30; i++) x.fillRect(rnd(0, 128), rnd(0, 128), rnd(2, 10), rnd(10, 40));
  return texOf(c, 6, 1.5);
}
function buildWorkshop() {
  const g = new T.Group(); g.position.set(WS.x, 0, WS.z);
  const fl = M(new T.PlaneGeometry(14, 20), L(0x6a4428), 0, 0, -7, g); fl.rotation.x = -Math.PI / 2;
  const ce = M(new T.PlaneGeometry(14, 20), L(0x1a0e08), 0, 4.6, -7, g); ce.rotation.x = Math.PI / 2;
  const wallM = new T.MeshLambertMaterial({ map: wallpaperTex() });
  for (const [x, z, ry, w] of [[-6.5, -7, Math.PI / 2, 20], [6.5, -7, -Math.PI / 2, 20], [0, -16, 0, 14], [0, 2.5, Math.PI, 14]]) M(new T.PlaneGeometry(w, 4.6), wallM, x, 2.3, z, g).rotation.y = ry;
  for (let z = 1; z > -16; z -= 3) M(BOX(13, 0.25, 0.3), L(0x2a170c), 0, 4.35, z, g);
  // left: workbenches covered in half-built toys
  const toyCol = [0xc4142b, 0x2a7a3a, 0x2a4a9a, 0xd8b030, 0xe8e0d0];
  for (let i = 0; i < 4; i++) {
    const z = -1.5 - i * 3.2;
    M(BOX(1.4, 0.1, 2.4), L(0x5a3620), -5.2, 0.95, z, g);
    for (const dz of [-1, 1]) for (const dx of [-0.55, 0.55]) M(BOX(0.1, 0.95, 0.1), L(0x3a2010), -5.2 + dx, 0.47, z + dz, g);
    for (let k = 0; k < 4; k++) {
      const tx = -5.2 + rnd(-0.45, 0.45), tz = z + rnd(-0.9, 0.9), col = L(pick(toyCol)), kind = k % 4;
      if (kind === 0) { M(CYL(0.08, 0.08, 0.3, 8), col, tx, 1.15, tz, g); M(SPH(0.07, 8, 6), L(0xe8c8a8), tx, 1.36, tz, g); } // a little soldier... with no face yet
      else if (kind === 1) { const b = M(BOX(0.25, 0.25, 0.25), col, tx, 1.13, tz, g); b.rotation.y = rnd(0, 3); M(BOX(0.27, 0.04, 0.27), L(0xd8b030), tx, 1.26, tz, g); } // a present
      else if (kind === 2) { M(SPH(0.12, 10, 8), L(0x8a5a30), tx, 1.12, tz, g); M(SPH(0.08, 8, 6), L(0x8a5a30), tx, 1.3, tz, g); } // a teddy bear with no eyes
      else { const h = M(CYL(0.015, 0.015, 0.3, 4), L(0x5a3a20), tx, 1.02, tz, g); h.rotation.z = Math.PI / 2; M(BOX(0.06, 0.06, 0.12), L(0x555555), tx + 0.15, 1.02, tz, g); } // a hammer, still warm
    }
  }
  // right: rows of tiny, empty elf beds
  for (let i = 0; i < 6; i++) {
    const z = -0.5 - i * 2.1;
    M(BOX(1.1, 0.25, 0.6), L(0x5a3620), 5.4, 0.2, z, g); M(BOX(1.0, 0.08, 0.55), L(0x2a7a3a), 5.4, 0.36, z, g); M(BOX(0.25, 0.1, 0.4), L(0xe8e0d0), 5.85, 0.42, z, g);
    const hat = M(CONE(0.1, 0.3, 8), L(0xc4142b), 5.2, 0.5, z, g); hat.rotation.z = 1.3; // a little hat, left behind
  }
  // the far wall: a big fireplace, stockings, and his chair
  M(BOX(3.6, 3.0, 0.8), L(0x3a1a12), 0, 1.5, -15.6, g); M(BOX(2.2, 1.6, 0.3), BM(0x0a0302), 0, 0.8, -15.25, g);
  const fire = glowSprite('rgba(255,120,30,0.95)', 2.6); fire.position.set(0, 0.7, -15.0); g.add(fire); cine.fire = fire;
  for (let i = 0; i < 5; i++) { M(BOX(0.25, 0.5, 0.12), L(pick([0xc4142b, 0x2a7a3a])), -1.4 + i * 0.7, 2.6, -15.15, g); M(BOX(0.27, 0.12, 0.14), L(0xe8e0d0), -1.4 + i * 0.7, 2.86, -15.15, g); }
  const chair = new T.Group(); chair.position.set(0, 0, -12.2); g.add(chair);
  M(BOX(2.0, 0.5, 1.4), L(0x6a0810), 0, 0.5, 0, chair); M(BOX(2.0, 2.8, 0.3), L(0x6a0810), 0, 1.9, -0.6, chair);
  for (const s of [-1, 1]) M(BOX(0.3, 0.9, 1.4), L(0x6a0810), s * 1.0, 0.9, 0, chair);
  // strings of Christmas lights along the walls
  cine.bulbs = [];
  for (const s of [-1, 1]) for (let z = 2; z > -16; z -= 0.8) { const b = M(SPH(0.05, 6, 4), BM(pick([0xff3030, 0x30ff60, 0x3070ff, 0xffd040])), s * 6.4, 3.9 + Math.sin(z * 2) * 0.12, z, g); cine.bulbs.push(b); }
  const santa = santaModel(); santa.g.scale.setScalar(1.25); santa.g.position.set(0, 0, -11.6); g.add(santa.g); // big. Bigger than you remember.
  scene.add(g);
  return { g, santa };
}
const ease = k => k * k * (3 - 2 * k);
const CINE_YAW = [[0, 0], [2.2, 0], [3.5, 1.15], [5.2, 1.15], [6.9, -1.2], [8.6, -1.2], [9.7, 0]];
function cineYaw(t) {
  for (let i = 1; i < CINE_YAW.length; i++) { const [t0, a] = CINE_YAW[i - 1], [t1, b] = CINE_YAW[i]; if (t <= t1) return a + (b - a) * ease(clamp((t - t0) / (t1 - t0), 0, 1)); }
  return 0;
}
function cineSay(text, who = 'You') { const el = $('cineSay'); el.innerHTML = text ? (who ? `<b>${who}:</b> ` : '') + text : ''; el.classList.toggle('hide', !text); }
function startCine() {
  G.state = 'cine'; releasePointer();
  if (AU.drone) AU.drone.gain.setTargetAtTime(0, AU.ctx.currentTime, 0.5);
  if (!cine.g) { const b = buildWorkshop(); cine.g = b.g; cine.santa = b.santa; }
  const S = cine.santa; S.g.visible = false; S.g.position.set(0, 0, -11.6); S.p.head.rotation.x = 0.5; S.p.eyes.forEach(e => { e.material.opacity = 0; }); S.p.arms.forEach((a, i) => { a.rotation.x = 0; });
  cine.t = 0; cine.fired = new Set(); cine.shake = 0;
  G.monsters.forEach(m => { m.g.visible = false; }); noseLight.intensity = 0; kindLight.intensity = 0; fireLights.forEach(l => { l.intensity = 0; });
  // three of the lanterns light the workshop; Rotdolph's nose light becomes the fire
  // two lanterns near you; the far end is dark except for the fire
  roomLights.forEach((o, i) => { if (i < 2) o.g.position.set(WS.x + [-3, 3][i], WH - 0.4, WS.z + [-2, -5][i]); });
  G.lightMul = 0.7; hemi.intensity = 0.22; scene.fog.far = 26; G.dark = false; G.storm = null; G.blackout = 0;
  ['hud', 'touch'].forEach(id => $(id).classList.add('hide'));
  $('cine').classList.remove('hide'); $('cineBlack').style.transition = ''; $('cineBlack').style.opacity = 1; cineSay('');
  showScreen(null);
}
function updateCine(dt) {
  const t = cine.t += dt, once = (k, at, fn) => { if (t >= at && !cine.fired.has(k)) { cine.fired.add(k); fn(); } };
  $('cineBlack').style.opacity = t < 1 ? 1 - t : t >= 11.4 ? 1 : 0;
  const yaw = cineYaw(t), bob = Math.sin(t * 1.6) * 0.02;
  camera.position.set(WS.x + rnd(-1, 1) * cine.shake, 1.6 + bob + rnd(-1, 1) * cine.shake, WS.z + 1.2);
  camera.rotation.set(-0.02 + rnd(-1, 1) * cine.shake * 0.5, yaw, rnd(-1, 1) * cine.shake * 0.4);
  flash.intensity = 1.6;
  noseLight.color.setHex(0xff7a30); noseLight.distance = 14; noseLight.position.set(WS.x, 1.2, WS.z - 14.4); noseLight.intensity = 1.6 + Math.random() * 0.4;
  if (cine.fire) cine.fire.material.opacity = 0.75 + Math.random() * 0.25;
  if (Math.random() < dt * 3) { const b = pick(cine.bulbs); b.visible = !b.visible; }
  const S = cine.santa;
  once('a', 0.4, () => cineSay('Daylight! I made it. I\'m finally out of-'));
  once('b', 2.0, () => cineSay('...wait. It\'s warm in here. This isn\'t outside.'));
  once('c', 3.6, () => { cineSay('Workbenches. Half-built toys. The tools are still warm...'); SFX.creak({ vol: 0.3, pan: 0.6 }); });
  once('d', 7.0, () => { cineSay('Rows of tiny beds. All empty. Where did all the elves go?'); SFX.jingle({ vol: 0.4, pan: 0.7 }); });
  once('e', 8.6, () => { cineSay('This is the Workshop at the North Pole. So where is...'); S.g.visible = true; });
  // as you turn back to the fire, the big shape in the chair opens its eyes
  const ek = clamp((t - 9.0) / 0.8, 0, 1); S.p.eyes.forEach(e => { e.material.opacity = ek * (0.8 + Math.sin(t * 11) * 0.2); });
  S.p.head.rotation.x = 0.5 - ek * 0.5;
  // he twitches: sudden little jerks of the head, then that crooked tilt again
  cine.tw = (cine.tw || 0) - dt; if (cine.tw <= 0) { cine.tw = rnd(0.15, 0.7); cine.twz = 0.3 + rnd(-0.35, 0.35); }
  S.p.head.rotation.z += ((cine.twz || 0.3) - S.p.head.rotation.z) * Math.min(1, dt * 25);
  once('f', 9.4, () => { cineSay('HO.', ''); hoho(0); });
  once('f2', 9.85, () => { cineSay('HO. HO.', ''); hoho(1); });
  once('f3', 10.3, () => { cineSay('HO. HO. HO.', ''); hoho(2); });
  if (t > 9.6 && t < 10.75) S.p.arms.forEach(a => { a.rotation.x = -ease(clamp((t - 9.6) / 1.1, 0, 1)) * 1.9; }); // he spreads his arms wide
  once('g', 10.75, () => { cineSay(''); SFX.scream(); flashRed(0.7); });
  if (t > 10.75 && t < 11.4) { // he lunges
    const k = (t - 10.75) / 0.65; S.g.position.z = -11.6 + ease(k) * 10.6; S.g.position.y = -1.3 * ease(k); cine.shake = 0.04 + 0.08 * k;
  }
  once('h', 11.4, () => { $('cineBlack').style.transition = 'none'; $('cineBlack').style.opacity = 1; cine.shake = 0; noseLight.intensity = 0; });
  if (t > 11.4) $('cineBlack').style.opacity = 1;
  once('i', 12.6, endCine);
}
// a deep, slow laugh, all made in code
function hoho(i) {
  tone(78 - i * 6, 0.45, { to: 60 - i * 6, type: 'sawtooth', vol: 0.4, lp: 500 });
  tone(39 - i * 3, 0.5, { type: 'sine', vol: 0.45 });
  noise(0.3, { ft: 'lowpass', f: 300, vol: 0.12 });
}
function endCine() {
  if (G.state !== 'cine') return;
  G.state = 'won'; $('cine').classList.add('hide'); $('cineBlack').style.opacity = 1; cineSay(''); releasePointer();
  noseLight.intensity = 0; noseLight.color.setHex(0xff1a2a); noseLight.distance = 13; lanternsHome(); hemi.intensity = 0.5; G.lightMul = G.rg ? 0.5 : 1;
  showScreen('teaser');
}
function skipCine() { if (G.state === 'cine') endCine(); }
// the ending: out the far end of the Reindeer Run... into Sanity Claws' Workshop
function finale() {
  if (G.state !== 'play') return;
  commitHabits();
  if (!save.done.includes(8)) save.done.push(8);
  if (G.rg && !save.rg.includes(8)) save.rg.push(8);
  save.won = true; writeSave();
  if (P.hidden) unhide();
  $('winStats').textContent = `Caught ${G.stats.deaths} time${G.stats.deaths === 1 ? '' : 's'} along the way.${G.rg ? ' Reindeer Games version beaten!' : ''}`;
  $('bWinRG').classList.toggle('hide', G.rg);
  startCine();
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
  if (!ninthDoor || G.level === 8) return;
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
  const heavy = G.feed && G.feed.carry;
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
  G.monsters.forEach(m => { if (!m.dormant) alertTo(m); });
}
function alertTo(m) {
  m.seenX = P.x; m.seenZ = P.z; m.lost = 1; if (P.hidden) m.knowsHide = true;
  const k = m.def.kind;
  if (k === 'charger') { if (m.state === 'wander') { m.state = 'stalk'; m.path = null; } }
  else if (k === 'dancer') m.hunting = 3;
  else if (k === 'pouncer') { m.tx = P.x; m.tz = P.z; m.track = 5; }
  else if (k === 'storm') m.know = 4;
  else if (k !== 'gazer' && m.state === 'wander') { m.state = 'chase'; m.path = null; }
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
  'The beat stops. Dancer clatters back into its stall and folds up into a heap of bones, perfectly still. Something in the ninth stall stomps once, twice... in time with your heartbeat.',
  'Grey light leaks through the roof boards. Prancer creeps back along the rafters and hangs over its stall like a bat, watching you with its yellow eyes until you look away.',
  'At dawn you hear Vixen laughing in her stall. Then you hear yourself laughing too, in a voice that isn\'t yours. When you look, her stall is empty and her chain is still swinging.',
  'Comet\'s fire burns down to embers. It lies down in its stall in a ring of ash, smoking. Every board it touched is black now, and the scorch marks all point toward the ninth stall.',
  'Cupid flutters back into her stall and turns around three times, like a dog. She keeps looking back at you over her shoulder. Your heart is still racing. You make sure not to look back.',
  'Donner buries his face in the full trough and doesn\'t come up for air. The crunching goes on and on. Behind you, something with a red glow is watching him eat, and it is not happy.',
  'The storm rolls away over the North Pole. Blitzen stands frozen in the last flash of lightning, crackling, and stays that way. Seven reindeer sleep. Only the ninth stall is awake.',
];

function dawn() {
  if (G.state !== 'play') return;
  G.state = 'dawn'; commitHabits(); releasePointer();
  if (P.hidden) unhide();
  const n = G.level;
  if (!save.done.includes(n)) save.done.push(n);
  if (G.rg && !save.rg.includes(n)) save.rg.push(n);
  save.unlocked = Math.max(save.unlocked, Math.min(9, n + 2)); writeSave();
  SFX.chime(); setTimeout(() => SFX.jingle({ vol: 0.7, pan: 0 }), 600);
  if (AU.drone) AU.drone.gain.setTargetAtTime(0, AU.ctx.currentTime, 0.5);
  $('dawnTitle').textContent = G.rg ? `Reindeer Games beaten!` : n === 6 ? 'Donner is fed' : '6 AM: You survived';
  $('dawnText').textContent = DAWN_TEXT[n] || 'The sleigh bells ring at dawn.';
  $('bRG').classList.toggle('hide', G.rg);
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
    const where = G.run ? `The Reindeer Run: pen ${Math.max(1, G.run.best)} of 9, ${RUNZ[Math.max(1, G.run.best) - 1].name}` : `Stall ${G.level + 1}: ${LEVELS[G.level].name}, ${h === 0 ? 12 : h} AM`;
    $('gotYou').innerHTML = `${pick(j.m.def.deaths || [j.m.def.death])}<br><br><span style="opacity:.75">${where}</span>`;
    $('bRetry').textContent = G.run ? 'Try the Reindeer Run Again' : 'Try Again';
    G.diedInRun = !!G.run;
    showScreen('dead');
  }
}

/* ================================================================ HUD + screens */
let msgTimer = 0;
function msg(text, dur = 2) { $('msg').textContent = text; $('msg').classList.add('show'); msgTimer = dur; }
function flashRed(a) { const f = $('flash'); f.style.transition = 'none'; f.style.opacity = a; requestAnimationFrame(() => { f.style.transition = 'opacity .8s'; f.style.opacity = 0; }); }
function setHud() {
  const rgTag = G.rg ? ' · <span style="color:#ff5a6e">REINDEER GAMES</span>' : '';
  if (G.run) { $('levelName').innerHTML = `<b>${G.rg ? '🦌 ' : ''}The Reindeer Run</b>${G.run.zone ? `Pen ${G.run.zone} of 9: ${RUNZ[G.run.zone - 1].name}` : 'RUN!'}${rgTag}`; return; }
  $('levelName').innerHTML = `<b>${G.rg ? '🦌 ' : ''}${LEVELS[G.level].name}</b>Stall ${G.level + 1} of 9${rgTag}`;
}
function updateHud(dt) {
  drawMap(dt);
  const goal = LEVELS[G.level].goal;
  $('clock').classList.toggle('hide', !!goal);
  $('heartBar').firstElementChild.style.width = (G.heart || 0) + '%';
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
  const lp = levelPrompt();
  if (lp) { pr.textContent = (isTouch ? 'Tap Hide: ' : 'E: ') + lp; pr.classList.remove('hide'); }
  else if (P.hidden) { pr.textContent = isTouch ? 'Tap Hide to climb out' : 'E: climb out'; pr.classList.remove('hide'); }
  else if (nearHay()) { pr.textContent = isTouch ? 'Tap Hide to dive into the hay' : 'E: dive into the hay'; pr.classList.remove('hide'); }
  else pr.classList.add('hide');
}
function levelPrompt() {
  if (P.hidden) return null;
  const D = G.feed, R = G.trap;
  if (D && D.carry) return nearTrough() ? 'pour the feed into the trough' : 'drop the bucket (bait for Donner)';
  if (R && !R.hung && R.carried >= 8 && Math.hypot(P.x - ninthDoor.x, P.z - ninthDoor.z) < 3.5) return 'hang the sleigh bells on his gate';
  if (canSlam()) return 'SLAM THE GATE!';
  return null;
}
function showScreen(id) {
  ['title', 'intro', 'pause', 'settings', 'dead', 'dawn', 'win', 'teaser'].forEach(s => $(s).classList.toggle('hide', s !== id));
  if (id && id !== 'pause') { $('hud').classList.add('hide'); $('touch').classList.add('hide'); }
}
// the reindeer roll call from "A Visit from St. Nicholas" (1823, public domain): beaten names scratched out
function rollCall(n) {
  const nm = i => { const d = LEVELS[i].deer; return i === n ? `<span class="now">${d}</span>` : save.done.includes(i) ? `<s>${d}</s>` : d; };
  return `Now, ${nm(0)}! now, ${nm(1)}! now, ${nm(2)} and ${nm(3)}!<br>On, ${nm(4)}! on, ${nm(5)}! on, ${nm(6)} and ${nm(7)}!` +
    `<span class="ninth">${n === 8 ? '<span class="now">...and the ninth name, the one nobody ever called.</span>' : '...and the ninth name, the one nobody ever called.'}</span><span class="src">from "A Visit from St. Nicholas" (1823)</span>`;
}
function showIntro(n, rg) {
  G.level = n; G.state = 'intro'; G.rg = !!rg;
  const L0 = LEVELS[n];
  $('intro').classList.toggle('rgmode', G.rg);
  $('introNum').textContent = G.rg ? `🦌 STALL ${n + 1} OF 9 · THE REINDEER GAMES VERSION 🦌` : `STALL ${n + 1} OF 9`;
  $('introName').textContent = L0.name;
  $('introVerse').innerHTML = rollCall(n);
  let tip = (G.rg ? '<b style="color:#ff5a6e">Reindeer Games version:</b> more of them, faster, a darker barn and fewer batteries.<br><br>' : '') + `<b>How to survive:</b> ${L0.tip}`;
  if (n === 0 && !G.rg) tip = 'You stepped through the last door of Peppermint House, and it slammed and locked behind you. This isn\'t home. It\'s the North Pole\'s reindeer stables, and the red glow that charged at you has gone back into the dark.<br><br>' + tip;
  tip += '<br><br><i>The stables learn how you play. Lean on one trick too much and the reindeer will learn to beat it.</i>';
  $('introTip').innerHTML = tip;
  $('bStart').textContent = n === 8 ? 'Face Rotdolph' : 'Enter the Stables';
  $('bStartRG').classList.toggle('hide', G.rg || !save.done.includes(n));
  $('bStartNormal').classList.toggle('hide', !G.rg);
  $('bSkipRun').classList.toggle('hide', !(n === 8 && save.run9));
  showScreen('intro');
  initAudio(); playTune(0.06, 0.62);
}
function buildTitle() {
  const gEl = $('stallGrid'); gEl.innerHTML = '';
  LEVELS.forEach((L0, i) => {
    const b = document.createElement('button');
    const note = save.done.includes(i) ? `<span class="note">${save.rg.includes(i) ? 'Reindeer Games beaten!' : '🦌 Reindeer Games unlocked'}</span>` : '';
    b.innerHTML = `<b>Stall ${i + 1}${save.rg.includes(i) ? ' 🦌' : ''}</b>${L0.name}${note}`;
    b.disabled = i + 1 > save.unlocked;
    if (save.done.includes(i)) b.classList.add('done');
    if (i === 8) b.classList.add('last');
    b.onclick = () => showIntro(i);
    gEl.appendChild(b);
  });
  $('bCont').disabled = save.unlocked <= 1;
  $('bCont').textContent = save.unlocked > 1 ? `Continue: Stall ${Math.min(9, save.unlocked)}` : 'Continue';
}
function toTitle() { resetEnv(); G.state = 'title'; releasePointer(); if (AU.drone && AU.ctx) AU.drone.gain.setTargetAtTime(0, AU.ctx.currentTime, 0.3); buildTitle(); showScreen('title'); }
function pause() {
  if (G.state !== 'play') return;
  G.state = 'pause'; releasePointer(); for (const k in keys) keys[k] = false; $('pauseInfo').textContent = `Stall ${G.level + 1}: ${LEVELS[G.level].name}`;
  showScreen('pause'); $('hud').classList.remove('hide');
  if (AU.ctx) AU.ctx.suspend();
}
function resume() { if (G.state !== 'pause') return; showScreen(null); G.state = 'play'; if (isTouch) $('touch').classList.remove('hide'); if (AU.ctx) AU.ctx.resume(); lockPointer(); }

$('bNew').onclick = () => showIntro(0);
$('bCont').onclick = () => showIntro(Math.min(8, save.unlocked - 1));
$('bStart').onclick = () => startLevel(G.level, G.rg);
$('bStartRG').onclick = () => showIntro(G.level, true);
$('bStartNormal').onclick = () => showIntro(G.level, false);
$('bIntroBack').onclick = toTitle;
$('bRG').onclick = () => showIntro(G.level, true);
$('bResume').onclick = resume;
$('bQuit').onclick = () => { if (AU.ctx) AU.ctx.resume(); toTitle(); };
$('bRetry').onclick = () => { if (G.diedInRun) startRun(G.rg); else showIntro(G.level, G.rg); };
$('bSkipRun').onclick = () => startRun(G.rg);
$('bDeadQuit').onclick = toTitle;
$('bNext').onclick = () => { if (G.level >= 8) toTitle(); else showIntro(G.level + 1); };
$('bDawnQuit').onclick = toTitle;
$('bWinTitle').onclick = toTitle;
$('cine').addEventListener('click', skipCine);
$('bTeaserGo').onclick = () => showScreen('win');
$('bWinRG').onclick = () => showIntro(8, true);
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
function useHide() { if (P.hidden) unhide(); else { const h = nearHay(); if (h) hide(h); } }
function useE() { if (G.state !== 'play') return; if (!P.hidden && (feedUse() || trapUse())) return; useHide(); }
window.addEventListener('keydown', e => {
  if (e.target && e.target.tagName === 'INPUT') { if (e.code === 'Enter') enterCode(); return; }
  if (G.state === 'cine') { if (['Space', 'Escape', 'Enter'].includes(e.code)) { e.preventDefault(); skipCine(); } return; }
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
  flowT -= dt; if (flowT <= 0) { flowT = 0.25; computeFlow(P.x, P.z); }
  updateStormFx(dt); updateBeat(dt);
  for (const m of G.monsters) {
    if (m.dormant) continue;
    if (m.wakeT > 0) { m.wakeT -= dt; face(m, P.x - m.x, P.z - m.z, dt, 2.5); m.g.rotation.y = m.heading; m.anim += dt; continue; }
    updateMonster(m, dt); if (G.state !== 'play') return;
  }
  // your heart calms down when you look away from Cupid
  if (!G.gazing) G.heart = Math.max(0, (G.heart || 0) - dt * 8); G.gazing = false;
  updateFires(dt); updatePuffs(dt); updateFeed(dt); updateTrap(dt); updateRun(dt);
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
    if ((G.blackout > 0 || G.dark) && G.state === 'play') o.l.intensity = 0;
    else if (o.flick > 0) { o.flick -= dt; o.l.intensity = Math.random() < 0.5 ? 0.05 : lb; }
    else { o.l.intensity = lb * (0.9 + Math.random() * 0.1); if (Math.random() < dt * 0.06) o.flick = rnd(0.2, 1.0); }
    const on = o.l.intensity > 0.2; o.bulb.material.color.setHex(on ? 0xffb060 : 0x201008); o.glow.visible = on;
  });
  if (G.state === 'play') { tick(dt); if (G.state === 'play') updateHud(dt); }
  else if (G.state === 'jump') updateJump(dt);
  else if (G.state === 'cine') updateCine(dt);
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
window.FX = { G, P, LEVELS, save: () => save, startLevel, showIntro, dawn, lvl, adaptAdd, useHide, hayPiles, useE, ninth: () => ninthDoor, startRun, finale, cine, RUNZ, zoneOf, keys, cell: cellAt, monsters: () => G.monsters, setTime: t => { G.time = t; },
  sim: (steps, dt = 0.05) => { for (let i = 0; i < steps && G.state === 'play'; i++) tick(dt); }, nav: { pathTo, moveBody, los, clearLane, WALK, tc, wc, blocked }, cam: camera, cheat };
})();

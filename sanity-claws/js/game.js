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
 # wall  . floor  S start  D doorway  E the back door (out into the snow)
 H toy chest (hide in it)  b stack of presents  w workbench  k elf bunk beds  p wrapping paper rack
 F the big fireplace  c the big red chair  m mail sacks (the List)  o coal heap
 Kitchen: O the big oven  K counter  R counter with hanging pots  T the big table  L pantry shelves
 Y the door back to the Reindeer Run (locked)  X the big doors at the end of the Workshop (chained until 6 AM on level 13)
 Cols 0-31 rows 0-17: the Workshop. North wing: Toy Closet, Elf Bunkhouse, Wrapping Room, Mail Room. Middle: the
 Workshop Floor. South wing: Paint Shop, Toy Storage, Sanity Claws' Study, the Coal Room.
 East of the big doors (cols 32+): the final run. Twelve rooms, one per monster, snaking down (RUNZ), then the Long
 Runway north, then Mrs. Claws' kitchen and pantry, and the back door (E). */
const MAP = [
'###################################################E####################',
  '#......#.......#......#........#L.L.L..#..KK..OO.......KK.R....#.......#',
  '#.H..b.#..k.k..#..pp..#..m..H..#.......#....................H..#.......#',
  '#......D.......D......D........#.......D....H....TT............D.......#',
  '#..b...#..k.k..#..H...#..m..m..#.......#.......................#.......#',
  '#......#.......#......#........#L.L.L..#..R..........R......KK.#.......#',
  '###D######D#######D#######D#####################################....b..#',
  '#..............................#.......#.......#.......#.......#.......#',
  'Y.S...w..w..w..w..w..w...H.....X..b....#.....b.D..H....#..w....#.......#',
  '#..............................#.......#.......#.......#.......#.......#',
  '#.H...w..w..w..w..w..w.........#.....H.D...w...#....b..D.....H.#.b.....#',
  '#..............................#.......#.......#.......#.......#.......#',
  '####D#####D######D#######D#################################D####.......#',
  '#.......#.......#......#.......#....w..#..b....#...w...#.......#.......#',
  '#..b....D...H...#......D...o...#.......#.......D.......#.H.....#.....b.#',
  '#.......#.......#..c...#.......#.......D.......#.......D....b..#.......#',
  '#....H..#..b....#..F...#...H...#.H.....#....H..#.b.....#.......#.......#',
  '###################################D############################.......#',
  '################################.......#.....b.#.....b.#..b....#..b....#',
  '################################.b.....#.......D.......#.......#.......#',
  '################################.......D.......#.......#.......D.......#',
  '################################.....H.#.......#.......D.......#.......#',
  '################################.......#.w.....#..H....#.....H.#.......#',
  '########################################################################',
];
const COLS = MAP[0].length, ROWS = MAP.length;
let grid = MAP.map(r => r.split(''));
const cellAt = (c, r) => (r < 0 || r >= ROWS || c < 0 || c >= COLS) ? '#' : grid[r][c];
const isDoor = ch => ch === 'D';
const WALK = ch => ch === '.' || ch === 'S' || ch === 'E' || isDoor(ch);
const MAP_COLS = 32, MAP_ROWS = 18; // the part of the map the mini map draws (the Workshop)
const SHOP_COLS = 32; // the Workshop is cols 0-31; the run is east of it
const wc = i => i * C + C / 2;
const tc = v => Math.floor(v / C);
const OPAQUE = ch => ch === '#' || ch === 'X' || ch === 'Y' || ch === 'b' || ch === 'F' || ch === 'm' || ch === 'O' || ch === 'L';
const SOLID = ch => ch === '#' || ch === 'X' || ch === 'Y';
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// the rooms, for the sign over each doorway
const ROOMS = [
  { name: 'TOY CLOSET', c: [1, 6], r: [1, 5] }, { name: 'ELF BUNKHOUSE', c: [8, 14], r: [1, 5] },
  { name: 'WRAPPING ROOM', c: [16, 21], r: [1, 5] }, { name: 'MAIL ROOM', c: [23, 30], r: [1, 5] },
  { name: 'PAINT SHOP', c: [1, 7], r: [13, 16] }, { name: 'TOY STORAGE', c: [9, 15], r: [13, 16] },
  { name: 'THE STUDY', c: [17, 22], r: [13, 16] }, { name: 'COAL ROOM', c: [24, 30], r: [13, 16] },
];
const HALL = { c: [1, 30], r: [7, 11] }; // the Workshop Floor
const inHall = (c, r) => c >= HALL.c[0] && c <= HALL.c[1] && r >= HALL.r[0] && r <= HALL.r[1];

/* ================================================================ the levels (one per monster; Sanity Claws is 13)
 goal: a job to do instead of (or as well as) surviving until 6 AM. */
const LEVELS = [
  { who: 'Jingles', name: 'Jingles the Mangled', spawn: [['jingles', 1]], ready: true,
    tip: 'Jingles is blind: his eyes are sewn shut. He hunts by SOUND. Walking makes noise, running makes a LOT of noise, and sneaking (C) is almost silent. Standing still is silent. The bells on his curly shoes jingle with every step, so you can always hear where he is... until the bells STOP. That means he is standing still, listening. Freeze, or sneak away. Squeaky toys are scattered on the floor: sneak over them or go around. Your flashlight can\'t give you away, because he can\'t see it.' },
  { who: 'Tangles', name: 'Tangles the Marionette', spawn: [['tangles', 1]], ready: true,
    tip: 'Tangles is a puppet whose strings were cut, and it only moves when nobody is watching. While it is on your screen and you can see it (in your flashlight, or close up), it can\'t move at all. The moment you look away, it comes clattering after you, faster than you can walk. Listen for the clacking of its wooden feet. Back away while you watch it, and keep your batteries topped up: in the dark, you can\'t really see it.' },
  { who: 'Snips', name: 'Snips the Wrapper', spawn: [['snips', 1]], goal: 'wrap', ready: true,
    tip: 'Five presents have been left unwrapped. Find them (they glow), carry them one at a time to the table in the WRAPPING ROOM and press E to wrap them. Snips is an elf with scissors for hands. He chases anything he sees, and everywhere he goes he leaves a trail of sticky ribbon that slows you right down. You can\'t run while you carry a present. If he gets close, drop it (E) and run.' },
  { who: 'Teddy', name: 'Teddy No-Eyes', spawn: [['teddy', 1]], dark: true, ready: true,
    tip: 'Teddy has no eyes, just two empty holes, but he can feel LIGHT. Every time your flashlight is on, he knows where it is and comes stomping toward it. Most of the lamps are out tonight, so you will want your flashlight. Use it in short bursts, then switch it off (F) and move away in the dark. If you get too close, he can smell you.' },
  { who: 'Jack', name: 'Jack the Box-Ripper', spawn: [['jack', 1]], ready: true,
    tip: 'Jack doesn\'t walk. He lives in the WALLS. Listen for the music box: "Pop Goes the Weasel" starts playing from a wall right next to you, and a box with a crank appears. When the song gets to "POP!", Jack springs out of the box and grabs anything in front of it. As soon as you hear the music, get away from that box! He loves toy chests too: if you are hiding when the music starts, the music comes from YOUR chest.' },
  { who: 'Tinsel', name: 'Tinsel the Twisted', spawn: [['tinsel', 1]], ready: true,
    tip: 'Tinsel crawls upside down across the ceiling, wrapped in tinsel, following the sound of your footsteps. When it is right above you, sparkles fall and a shadow spreads on the floor: step out of the shadow before it drops! Shine your flashlight up at it and it scuttles away. Sneaking is quiet... but your flashlight is easy to see from above.' },
  { who: 'the Night-Mare', name: 'The Night-Mare', spawn: [['nightmare', 1]], ready: true,
    tip: 'The Night-Mare is a rocking horse as big as a real one. When it spots you down a long straight line, it rocks faster and faster... and then it CHARGES, and it can\'t turn. Wait for it, and sidestep at the last second. If it smashes into a wall, it is stuck for a moment: get away. The long Workshop floor is where it is deadliest. The side rooms are safer.' },
  { who: 'Pinch', name: 'Pinch the Pickpocket', spawn: [['pinch', 1]], goal: 'stash', ready: true,
    tip: 'Pinch stole your batteries, and he has hidden them in four sacks all over the Workshop. Find all four sacks to get your things back. Pinch is a trickster: he makes fake sounds everywhere (footsteps, bells, giggles, even your own footsteps behind you), and even the map lies. Trust your EYES. Hold your flashlight on him and he vanishes for a while. He is faster than your walk, so run when he chases you.' },
  { who: 'the Express', name: 'The Midnight Express', spawn: [['express', 1]], rgExtra: 0, goal: 'tickets', ready: true,
    tip: 'A toy train has grown big enough to ride, and it roars up and down the Workshop floor. Six golden tickets are scattered across the floor: collect them all. The train can only drive on the big Workshop floor, never into the side rooms, so the rooms are safe places to catch your breath. When it spots you on the floor it whistles and comes for you. It is fast in a straight line but slow to turn, so dodge around the corners.' },
  { who: 'Sooty', name: 'Sooty the Chimney Elf', spawn: [['sooty', 1]], ready: true,
    tip: 'Sooty walks straight through walls, leaving a puff of ash wherever he comes through. He is slower than you, so keep moving. Every so often he climbs up a chimney and drops down right next to you: when ash starts falling and a shadow spreads on the floor, get out from under it! Shine your flashlight on him and he backs away, coughing.' },
  { who: 'Clang', name: 'Clang the Cymbal Monkey', spawn: [['clang', 1]], rgExtra: 0, goal: 'parts', ready: true,
    tip: 'Collect the five toy parts hidden around the Workshop. Clang is a wind-up monkey with a pair of brass cymbals. Every CLANG is so loud it rattles your head: if you are close, you stagger for a second and can\'t run. When he spots you, he clangs and comes after you. Each clang tells you where he is, so listen.' },
  { who: 'Grimble', name: 'Grimble, the Last Elf', spawn: [['grimble', 1]], rgExtra: 0, goal: 'line', ready: true,
    tip: 'Grimble is the foreman, the last elf left, and he wants the toy line running. Workbenches keep jamming: when one flashes red, run over and press E to fix it. Fix eight jams. Do NOT look at Grimble: while he is on your screen, his stare makes your heartbeat climb. Halfway through, Grimble grows HUGE. Then his stare fills the whole room, but he is slower, and you can crouch (C) behind a workbench to hide from it.' },
  { who: 'Sanity Claws', name: 'Sanity Claws', spawn: [['claws', 1]], rgExtra: 0, ready: true,
    tip: 'He has been saving you for last. Every so often Sanity Claws stops to CHECK HIS LIST. When he does, freeze: if you are moving when he finishes reading, he knows exactly where you are. You will hear him laughing, louder and louder the closer he gets, and his claws scraping along the walls. He gets crazier as the night goes on: faster, and later on he vanishes and pops out of the doorways. Survive until 6 AM... and then RUN.' },
];
const NLEV = LEVELS.length;

const DEFS = {
  // blind: hears you. wander < walk; rush (to a sound) faster than your walk, slower than your sprint
  jingles: { kind: 'hearer', wander: 1.6, search: 1.5, rush: 3.5, reach: 1.0, who: 'Jingles the Mangled', short: 'Jingles', jy: -1.2, jz: -1.0,
    deaths: ['Jingle, jingle... then silence. He was right beside you, listening.', 'You ran. Jingles heard every single step.', 'A squeaky toy squeaked under your foot. Jingles knew exactly where you were.', 'His bells stopped. You didn\'t.'] },
  // moves only when you can't see it (3.4 when unseen: faster than your walk)
  tangles: { kind: 'statue', speed: 3.4, reach: 1.0, who: 'Tangles the Marionette', short: 'Tangles', jy: -1.25, jz: -1.0,
    deaths: ['You blinked. Tangles didn\'t.', 'Clack, clack, clack... and then the clacking stopped, right behind you.', 'Now YOU have strings. Tangles is pulling them.'] },
  snips: { kind: 'wrapper', wander: 1.8, chase: 3.3, sight: 13, lose: 3, reach: 1.0, ribbon: 10, who: 'Snips the Wrapper', short: 'Snips', jy: -1.2, jz: -1.0,
    deaths: ['Snip, snip. Snips wrapped you up with a big red bow.', 'Stuck in the ribbon. Snips was right behind you.', 'You will make a lovely present for someone.'] },
  teddy: { kind: 'feeler', wander: 1.5, chase: 3.6, smell: 3.0, reach: 1.1, who: 'Teddy No-Eyes', short: 'Teddy', jy: -1.75, jz: -1.25,
    deaths: ['Teddy felt your light. Then Teddy gave you a big, big hug.', 'You left your flashlight on. Teddy followed it all the way to you.', 'Teddy sniffed you out in the dark.'] },
  jack: { kind: 'popper', reach: 2.6, who: 'Jack the Box-Ripper', short: 'Jack', jy: -1.45, jz: -1.0,
    deaths: ['POP goes the weasel... and POP goes YOU.', 'The music stopped. You were standing right in front of the box.', 'Round and round the mulberry bush. Jack caught you on the last note.'] },
  tinsel: { kind: 'pouncer', crawl: 2.2, ground: 2.0, drop: 1.15, reach: 1.0, who: 'Tinsel the Twisted', short: 'Tinsel', jy: -1.2, jz: -1.0,
    deaths: ['You forgot to look up.', 'The sparkles fell. You didn\'t move. Tinsel did.', 'Tinsel dropped from the ceiling and wrapped you up tight.'] },
  nightmare: { kind: 'charger', wander: 1.6, stalk: 2.3, charge: 8.5, windup: 1.2, sight: 15, reach: 1.1, stun: 2.6, who: 'The Night-Mare', short: 'The Night-Mare', jy: -2.0, jz: -1.6,
    deaths: ['Creak, creak, CREAK... and then it charged.', 'You sidestepped a moment too late.', 'The Night-Mare rocked you to sleep. Forever.'] },
  pinch: { kind: 'trickster', wander: 1.9, chase: 3.3, sight: 13, lose: 3.5, reach: 1.0, who: 'Pinch the Pickpocket', short: 'Pinch', jy: -1.2, jz: -1.0,
    deaths: ['Those footsteps behind you? They weren\'t yours.', 'You ran toward the giggling. Pinch was waiting there.', 'Pinch picked your pocket... and then he picked YOU.'] },
  express: { kind: 'train', speed: 4.6, turn: 2.0, reach: 1.25, who: 'The Midnight Express', short: 'The Express', jy: -1.6, jz: -1.8,
    deaths: ['WHOOOO-WHOOOO! The Midnight Express never stops for passengers.', 'You were standing on the tracks.', 'All aboard... forever.'] },
  sooty: { kind: 'chimney', speed: 2.3, drop: 1.3, reach: 1.0, who: 'Sooty the Chimney Elf', short: 'Sooty', jy: -1.2, jz: -1.0,
    deaths: ['Ash fell on your shoulders. You should have moved.', 'Sooty came right through the wall.', 'Down the chimney he came, with a bound.'] },
  clang: { kind: 'clanger', wander: 1.7, chase: 3.3, sight: 13, lose: 3, reach: 1.0, who: 'Clang the Cymbal Monkey', short: 'Clang', jy: -1.1, jz: -1.0,
    deaths: ['CLANG! CLANG! CLANG! Your ears are still ringing.', 'You staggered, and Clang was right there.', 'The wind-up key on his back turned... and turned... and turned.'] },
  grimble: { kind: 'gazer', speed: 1.4, gaze: 15, reach: 1.1, who: 'Grimble, the Last Elf', short: 'Grimble', jy: -1.3, jz: -1.0,
    deaths: ['You looked at Grimble for too long. Now you work on the toy line. Forever.', 'Your heart gave out under his stare.', 'Back to work, little elf.'] },
  claws: { kind: 'claws', wander: 2.0, chase: 3.1, rush: 4.3, sight: 14, lose: 4, reach: 1.15, who: 'Sanity Claws', short: 'Sanity Claws', jy: -3.25, jz: -1.6,
    deaths: ['He checked his list. You were on it.', 'HO. HO. HO.', 'He knows when you are sleeping. He knows when you\'re awake.', 'You moved while he was reading. NAUGHTY.'] },
  mrsclaws: { kind: 'baker', wander: 1.8, chase: 3.2, sight: 14, lose: 4, reach: 1.1, who: 'Mrs. Claws', short: 'Mrs. Claws', jy: -2.35, jz: -1.3,
    deaths: ['Mrs. Claws rolled you flat with her rolling pin.', 'The pots rattled. She heard you.', 'You are going in the oven, dearie.'] },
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
const floorCells = [], hideSpots = [], roomLights = [], shopCells = [], runCells = [], benches = [];
// the monsters only ever wander the part of the map you are in
let cellBounds = { x0: 0, x1: 1, z0: 0, z1: 1 };
function useCells(list) { floorCells.length = 0; list.forEach(x => floorCells.push(x)); if (list.length) cellBounds = boundsOf(list); }
function buildWorkshop() {
  const wallMat = new T.MeshLambertMaterial({ map: wallTex() });
  const walls = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const ch = grid[r][c];
    if (WALK(ch) && ch !== 'E') (c < SHOP_COLS ? shopCells : runCells).push([c, r]);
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
    else if (ch === 'w') { g = workbench(); g.rotation.y = pick([0, Math.PI]); benches.push({ c, r, x, z, g }); }
    else if (ch === 'k') g = bunks();
    else if (ch === 'p') { g = paperRack(); g.rotation.y = facing(c, r); }
    else if (ch === 'm') { g = mailSacks(); g.rotation.y = rnd(0, 6); }
    else if (ch === 'o') g = coalHeap();
    else if (ch === 'F') { g = fireplace(); g.rotation.y = facing(c, r); }
    else if (ch === 'c') { g = bigChair(); g.rotation.y = facing(c, r + 1) || 0; }
    else if (ch === 'Y') runDoor(x, z);
    else if (ch === 'X') bigDoors(x, z);
    else if (ch === 'O' && cellAt(c - 1, r) !== 'O') { g = oven(); g.position.set(x + C / 2, 0, z); g.rotation.y = facing(c, r); shop.add(g); kitchenOven = { x: x + C / 2, z: z + C * 0.9, g }; g = null; }
    else if (ch === 'K') { g = counter(false); g.rotation.y = facing(c, r); }
    else if (ch === 'R') { g = counter(true); g.rotation.y = facing(c, r); potRacks.push({ c, r, x, z }); }
    else if (ch === 'T' && cellAt(c - 1, r) !== 'T') { g = bigTable(); g.position.set(x + C / 2, 0, z); shop.add(g); g = null; }
    else if (ch === 'L') { g = shelves(); g.rotation.y = facing(c, r); }
    else if (ch === 'E') backDoor(x, z);
    if (g) { g.position.set(x, 0, z); shop.add(g); }
  }
  [[5, 8], [13, 8], [21, 8], [28, 8], [4, 3], [11, 3], [19, 3], [27, 3], [4, 15], [12, 15], [19, 14], [27, 15]].forEach(([c, r]) => lamp(wc(c), wc(r)));
  runSigns();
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
let bigDoorG = null;
function bigDoors(x, z) {
  const g = new T.Group(); g.position.set(x - C / 2 + 0.05, 0, z); g.rotation.y = -Math.PI / 2; shop.add(g); bigDoorG = g;
  for (const s of [-1, 1]) { M(BOX(1.4, 3.6, 0.15), L(0x6a0a14), s * 0.72, 1.8, 0, g); M(BOX(1.2, 0.12, 0.05), gold, s * 0.72, 2.6, 0.1, g); M(BOX(1.2, 0.12, 0.05), gold, s * 0.72, 1.0, 0.1, g); }
  for (let i = 0; i < 9; i++) M(new T.TorusGeometry(0.08, 0.022, 4, 8), iron, -0.65 + i * 0.16, 1.7 + Math.sin(i / 8 * Math.PI) * -0.15, 0.16, g).rotation.y = i % 2 ? Math.PI / 2 : 0;
  M(BOX(0.25, 0.3, 0.12), L(0x8a7a3a), 0, 1.45, 0.2, g);
}
let kitchenOven = null, backDoorFx = null;
const potRacks = [];
function oven() {
  // Mrs. Claws' big iron oven: two cells wide, a glowing window, a dial for the timer
  const g = new T.Group(), black = L(0x1c1a1a);
  M(BOX(5.2, 2.4, 2.0), black, 0, 1.2, -0.4, g); M(BOX(5.4, 0.2, 2.2), L(0x3a3434), 0, 2.45, -0.4, g);
  M(CYL(0.35, 0.35, 1.6, 10), black, 1.6, 3.2, -0.8, g); // the chimney pipe
  const win = M(BOX(2.2, 1.0, 0.05), BM(0x3a1004), 0, 1.0, 0.62, g);
  M(BOX(2.6, 0.12, 0.1), L(0x8a7a5a), 0, 1.7, 0.64, g);
  const dial = M(CYL(0.22, 0.22, 0.08, 16), L(0xe8e0d0), 1.8, 1.9, 0.64, g); dial.rotation.x = Math.PI / 2;
  const hand = M(BOX(0.04, 0.18, 0.02), BM(0xd11a2a), 1.8, 1.98, 0.7, g);
  const glow = glowSprite('rgba(255,120,30,0.6)', 2.4); glow.position.set(0, 1.0, 0.9); g.add(glow);
  g.userData = { win, glow, hand };
  return g;
}
function counter(pots) {
  const g = new T.Group();
  M(BOX(2.6, 0.9, 1.2), L(0x5a3620), 0, 0.45, -0.8, g); M(BOX(2.7, 0.08, 1.3), L(0xd8d0c0), 0, 0.94, -0.8, g);
  for (let i = 0; i < 3; i++) M(BOX(0.7, 0.6, 0.02), L(0x6a4428), -0.85 + i * 0.85, 0.45, -0.19, g);
  if (pots) {
    M(BOX(2.6, 0.06, 0.06), iron, 0, 2.5, -0.8, g);
    for (let i = 0; i < 4; i++) { const p = M(CYL(0.2 + i * 0.03, 0.17, 0.25, 12), L(0x8a5a3a), -0.9 + i * 0.6, 2.1 - i * 0.05, -0.8, g); M(CYL(0.012, 0.012, 0.3, 4), iron, -0.9 + i * 0.6, 2.35, -0.8, g); void p; }
  } else { M(CYL(0.25, 0.25, 0.3, 12), L(0xc8c0b0), 0.6, 1.12, -0.8, g); M(BOX(0.4, 0.06, 0.3), L(0xa07040), -0.5, 1.0, -0.8, g); }
  return g;
}
function bigTable() {
  const g = new T.Group();
  M(BOX(5.0, 0.12, 2.0), L(0x6a4428), 0, 1.0, 0, g);
  for (const dx of [-2.3, 2.3]) for (const dz of [-0.85, 0.85]) M(BOX(0.12, 1.0, 0.12), L(0x3a2010), dx, 0.5, dz, g);
  M(BOX(4.6, 0.02, 1.6), L(0xd8c0c0), 0, 1.07, 0, g); // a tablecloth
  // cookie trays and a rolling pin
  for (let i = 0; i < 3; i++) { M(BOX(0.8, 0.03, 0.5), iron, -1.5 + i * 1.5, 1.1, 0, g); for (let k = 0; k < 6; k++) M(CYL(0.07, 0.07, 0.03, 8), L(0xa0602a), -1.75 + i * 1.5 + (k % 3) * 0.24, 1.13, -0.12 + Math.floor(k / 3) * 0.24, g); }
  return g;
}
function shelves() {
  const g = new T.Group();
  for (let k = 0; k < 4; k++) M(BOX(2.6, 0.08, 0.8), darkWood, 0, 0.4 + k * 0.8, -1.0, g);
  for (const s of [-1, 1]) M(BOX(0.08, 3.4, 0.8), darkWood, s * 1.3, 1.7, -1.0, g);
  for (let k = 0; k < 4; k++) for (let i = 0; i < 5; i++) { const j = M(CYL(0.13, 0.13, 0.3, 8), L(pick([0x8a3a1a, 0xc8a040, 0xe8e0d0, 0x5a7a3a])), -1.0 + i * 0.5, 0.6 + k * 0.8, -1.0, g); void j; }
  return g;
}
function backDoor(x, z) {
  // the kitchen's back door: bolted shut until the oven blows it open. Snow outside.
  const g = new T.Group(); g.position.set(x, 0, z + C / 2 - 0.05); shop.add(g);
  const door = M(BOX(2.2, 3.0, 0.15), L(0x4a2a16), 0, 1.5, 0, g);
  for (let i = 0; i < 3; i++) M(BOX(2.22, 0.12, 0.18), darkWood, 0, 0.5 + i * 1.0, 0, g);
  const out = M(new T.PlaneGeometry(C, WH), BM(0xdfe8ff, { fog: false }), 0, WH / 2, -0.4, g); out.visible = false;
  const l = new T.PointLight(0xcfe0ff, 0, 18, 1.2); l.position.set(0, 2.5, 3); g.add(l);
  const snow = []; for (let i = 0; i < 14; i++) { const s = glowSprite('rgba(255,255,255,0.9)', rnd(0.08, 0.16)); s.position.set(rnd(-1.2, 1.2), rnd(0, 3.6), rnd(-1, 1)); s.visible = false; g.add(s); snow.push(s); }
  backDoorFx = { g, door, out, l, snow };
}
// the sign over the doorway into each room of the final run
function runSigns() {
  RUNZ.forEach((z, i) => {
    const [c, r] = z.entry; if (!isDoor(cellAt(c, r)) && cellAt(c, r) !== 'X') return;
    const alongX = cellAt(c - 1, r) === '#' && cellAt(c + 1, r) === '#';
    const sg = roomSign(z.sign);
    if (alongX) { const side = Math.sign(z.r[0] - r); sg.position.set(wc(c), WH - 0.95, wc(r) - side * (C / 2 + 0.02)); sg.rotation.y = side > 0 ? Math.PI : 0; }
    else { const side = Math.sign(z.c[0] - c); sg.position.set(wc(c) - side * (C / 2 + 0.02), WH - 0.95, wc(r)); sg.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; }
    shop.add(sg);
  });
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
      if (!WALK(cellAt(c + dc, r + dr)) && !'HbwkpmocOKRTL'.includes(cellAt(c + dc, r + dr))) return;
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
/* ---------- the rest of the cast. Every model faces +Z with its feet at y=0, and has p.jaw (the jump scare uses it).
 p.anim (optional) replaces the elves' walk animation. */
function faceTex(draw, w = 128, h = 128) { const { c, x } = cv(w, h); draw(x, w, h); return new T.CanvasTexture(c); }
// Tangles: a wooden marionette with cut strings, a painted smile and a hinged jaw
function marionetteModel() {
  const g = new T.Group(), p = {}, wood = L(0xb08050), paint = L(0x8a0a14), joint = L(0x5a3a20);
  p.legs = []; p.arms = [];
  for (const s of [-1, 1]) {
    const leg = new T.Group(); leg.position.set(s * 0.12, 0.75, 0); g.add(leg);
    M(CYL(0.05, 0.045, 0.36, 8), wood, 0, -0.18, 0, leg); M(SPH(0.06, 8, 6), joint, 0, -0.38, 0, leg);
    M(CYL(0.045, 0.04, 0.32, 8), wood, 0, -0.55, 0, leg); M(BOX(0.11, 0.07, 0.2), L(0x2a1a10), 0, -0.73, 0.04, leg);
    p.legs.push(leg);
  }
  M(CYL(0.17, 0.14, 0.5, 10), paint, 0, 1.0, 0, g); M(SPH(0.15, 10, 8), wood, 0, 0.76, 0, g).scale.y = 0.6;
  for (let i = 0; i < 3; i++) M(SPH(0.025, 6, 4), L(0xc9a24c), 0, 1.15 - i * 0.12, 0.16, g); // buttons
  for (const s of [-1, 1]) {
    const arm = new T.Group(); arm.position.set(s * 0.22, 1.2, 0); g.add(arm);
    M(SPH(0.05, 8, 6), joint, 0, 0, 0, arm); M(CYL(0.04, 0.035, 0.3, 8), wood, 0, -0.17, 0, arm); M(SPH(0.045, 8, 6), joint, 0, -0.34, 0, arm);
    M(CYL(0.035, 0.03, 0.28, 8), wood, 0, -0.5, 0, arm); M(SPH(0.05, 8, 6), wood, 0, -0.67, 0, arm);
    arm.rotation.z = s * 0.25; p.arms.push(arm);
  }
  const head = p.head = new T.Group(); head.position.set(0, 1.45, 0); g.add(head);
  const face = faceTex((x, w, h) => {
    x.fillStyle = '#c89a68'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#d04050'; [[40, 70], [88, 70]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 10, 0, 7); x.fill(); }); // painted cheeks
    x.fillStyle = '#fff'; [[42, 46], [86, 46]].forEach(([a, b]) => { x.beginPath(); x.ellipse(a, b, 13, 16, 0, 0, 7); x.fill(); });
    x.fillStyle = '#000'; [[44, 48], [84, 44]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 5, 0, 7); x.fill(); });
    x.strokeStyle = '#2a1a10'; x.lineWidth = 3; x.beginPath(); x.moveTo(20, 30); x.lineTo(62, 38); x.moveTo(108, 26); x.lineTo(70, 36); x.stroke(); // angry brows
    x.strokeStyle = 'rgba(40,20,10,.7)'; x.lineWidth = 2; x.beginPath(); x.moveTo(60, 10); x.lineTo(66, 40); x.lineTo(58, 58); x.stroke(); // a crack
  });
  M(SPH(0.2, 14, 10), new T.MeshLambertMaterial({ map: face }), 0, 0.02, 0, head).rotation.y = -Math.PI / 2;
  const jaw = p.jaw = new T.Group(); jaw.position.set(0, -0.12, 0.04); head.add(jaw);
  M(BOX(0.22, 0.1, 0.2), L(0xc89a68), 0, -0.05, 0.02, jaw);
  for (let i = 0; i < 5; i++) M(BOX(0.025, 0.04, 0.02), cream, -0.06 + i * 0.03, 0.0, 0.12, jaw);
  for (const s of [-1, 1]) M(BOX(0.01, 0.14, 0.01), BM(0x1a0a05), s * 0.1, -0.06, 0.13, head); // the hinge lines down its chin
  M(CYL(0.21, 0.21, 0.05, 12), paint, 0, 0.16, 0, head); M(CYL(0.13, 0.16, 0.22, 12), paint, 0, 0.28, 0, head); // a little red cap
  // the cut strings, still hanging from its head and hands (and its control bar, dangling)
  const strMat = new T.LineBasicMaterial({ color: 0xd8d0c0 });
  const str = (x0, y0, z0, len) => { const geo = new T.BufferGeometry().setFromPoints([new T.Vector3(x0, y0, z0), new T.Vector3(x0 + rnd(-0.1, 0.1), y0 + len, z0)]); g.add(new T.Line(geo, strMat)); };
  str(0, 1.75, 0, 0.9); str(-0.3, 0.6, 0, 1.6); str(0.3, 0.6, 0, 1.6); str(-0.12, 0.05, 0, 1.0); str(0.12, 0.05, 0, 1.0);
  const bar = M(BOX(0.5, 0.04, 0.04), wood, 0, 2.65, 0, g); bar.rotation.z = 0.4; M(BOX(0.04, 0.04, 0.4), wood, 0, 2.65, 0, g);
  p.anim = (m, dt) => {
    const sp = m.gait || 0; m.cyc = (m.cyc || 0) + dt * (4 + sp * 3);
    const amp = sp > 0.3 ? 0.7 : 0;
    p.legs.forEach((l, i) => { l.rotation.x = Math.sin(m.cyc + i * Math.PI) * amp; });
    p.arms.forEach((a, i) => { a.rotation.x = Math.sin(m.cyc + i * Math.PI + 1) * amp * 0.8; });
    // floppy and jerky, like something with no strings left
    if (sp > 0.3) { head.rotation.z = Math.sin(m.cyc * 1.7) * 0.35; g.rotation.z = Math.sin(m.cyc * 0.5) * 0.08; } else g.rotation.z = 0;
    jaw.rotation.x = sp > 0.3 ? Math.abs(Math.sin(m.cyc * 2)) * 0.4 : 0;
  };
  g.scale.setScalar(1.1);
  return { g, p };
}
// Teddy No-Eyes: a big stitched teddy bear with two empty holes for eyes and a torn, toothy mouth
function teddyModel() {
  const g = new T.Group(), p = {}, fur = L(0x7a4a28), pad = L(0xc8a070), stuff = L(0xe8e0d0);
  p.legs = [];
  for (const s of [-1, 1]) { const leg = new T.Group(); leg.position.set(s * 0.3, 0.55, 0); g.add(leg); M(CYL(0.2, 0.22, 0.55, 10), fur, 0, -0.27, 0, leg); M(SPH(0.22, 10, 8), pad, 0, -0.5, 0.08, leg).scale.y = 0.5; p.legs.push(leg); }
  const body = M(SPH(0.55, 14, 12), fur, 0, 1.05, 0, g); body.scale.set(1, 1.15, 0.9);
  M(SPH(0.35, 12, 10), pad, 0, 1.0, 0.3, g).scale.set(1, 1.2, 0.5);
  // stitches and stuffing coming out of a rip in its side
  for (let i = 0; i < 6; i++) M(BOX(0.12, 0.02, 0.02), BM(0x1a0a05), -0.05, 0.75 + i * 0.1, 0.48, g).rotation.z = (i % 2 ? 0.6 : -0.6);
  for (let i = 0; i < 5; i++) M(SPH(rnd(0.06, 0.1), 6, 5), stuff, 0.5 + rnd(-0.05, 0.05), 1.2 + rnd(-0.15, 0.15), 0.1 + rnd(-0.1, 0.1), g);
  p.arms = [-1, 1].map(s => { const a = new T.Group(); a.position.set(s * 0.55, 1.4, 0); g.add(a); M(CYL(0.15, 0.17, 0.65, 10), fur, 0, -0.3, 0, a); M(SPH(0.17, 10, 8), pad, 0, -0.65, 0.04, a); a.rotation.z = s * 0.3; return a; });
  const head = p.head = new T.Group(); head.position.set(0, 1.95, 0.05); g.add(head);
  M(SPH(0.42, 14, 12), fur, 0, 0, 0, head);
  for (const s of [-1, 1]) { M(SPH(0.16, 10, 8), fur, s * 0.33, 0.33, 0, head); M(SPH(0.1, 8, 6), pad, s * 0.33, 0.33, 0.07, head); }
  // empty eye holes, with loose threads hanging where the buttons used to be
  for (const s of [-1, 1]) { M(SPH(0.08, 10, 8), BM(0x000000), s * 0.15, 0.1, 0.36, head); for (let i = 0; i < 2; i++) M(BOX(0.01, 0.12, 0.01), L(0x1a1a1a), s * 0.15 + rnd(-0.04, 0.04), 0.0, 0.42, head); }
  M(SPH(0.15, 10, 8), pad, 0, -0.12, 0.33, head).scale.set(1.2, 0.8, 0.8);
  M(SPH(0.05, 8, 6), L(0x1a0a05), 0, -0.06, 0.46, head);
  const jaw = p.jaw = new T.Group(); jaw.position.set(0, -0.2, 0.3); head.add(jaw);
  M(BOX(0.3, 0.08, 0.12), BM(0x1a0202), 0, -0.02, 0.06, jaw);
  for (let i = 0; i < 8; i++) { const t = M(CONE(0.018, 0.06, 4), cream, -0.12 + i * 0.034, 0.02, 0.12, jaw); t.rotation.x = Math.PI; }
  p.shine = null;
  return { g, p };
}
// Jack the Box-Ripper: a jack-in-the-box with a crank; the jester pops out on a spring
function jackModel() {
  const g = new T.Group(), p = {};
  const box = new T.Group(); g.add(box);
  const side = faceTex((x, w, h) => { x.fillStyle = '#d8c090'; x.fillRect(0, 0, w, h); x.fillStyle = '#8a0a14'; x.fillRect(6, 6, w - 12, h - 12); x.fillStyle = '#d8c090'; x.fillRect(14, 14, w - 28, h - 28); x.fillStyle = '#c4142b'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 16 : 36; x.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } x.fill(); });
  M(BOX(0.8, 0.8, 0.8), new T.MeshLambertMaterial({ map: side }), 0, 0.4, 0, box);
  const lid = p.lid = new T.Group(); lid.position.set(0, 0.8, -0.4); box.add(lid);
  M(BOX(0.82, 0.06, 0.82), L(0x8a0a14), 0, 0.03, 0.4, lid);
  const crank = p.crank = new T.Group(); crank.position.set(0.42, 0.45, 0); box.add(crank);
  M(CYL(0.02, 0.02, 0.12, 6), L(0xc9a24c), 0.06, 0, 0, crank).rotation.z = Math.PI / 2;
  M(BOX(0.03, 0.22, 0.03), L(0xc9a24c), 0.12, 0.09, 0, crank); M(CYL(0.03, 0.03, 0.1, 6), L(0x8a0a14), 0.17, 0.18, 0, crank).rotation.z = Math.PI / 2;
  // the jester on his spring
  const jack = p.jack = new T.Group(); jack.position.set(0, 0.5, 0); g.add(jack);
  for (let i = 0; i < 8; i++) { const ring = M(new T.TorusGeometry(0.16, 0.025, 5, 12), L(0x9a9aa0), 0, i * 0.1, 0, jack); ring.rotation.x = Math.PI / 2; }
  const head = p.head = new T.Group(); head.position.set(0, 1.0, 0); jack.add(head);
  M(SPH(0.26, 14, 10), L(0xf0e6d6), 0, 0, 0, head);
  for (const s of [-1, 1]) { M(SPH(0.07, 8, 6), BM(0x000000), s * 0.1, 0.07, 0.21, head); M(SPH(0.025, 6, 4), BM(0xff2a1a), s * 0.1, 0.07, 0.27, head); M(SPH(0.06, 8, 6), L(0xd03040), s * 0.16, -0.06, 0.2, head); }
  M(SPH(0.055, 8, 6), L(0xd01020), 0, 0.0, 0.27, head);
  const jaw = p.jaw = new T.Group(); jaw.position.set(0, -0.1, 0.16); head.add(jaw);
  M(BOX(0.3, 0.08, 0.1), BM(0x200202), 0, -0.02, 0.04, jaw);
  for (let i = 0; i < 9; i++) { const t = M(CONE(0.014, 0.05, 4), cream, -0.12 + i * 0.03, 0.02, 0.09, jaw); t.rotation.x = Math.PI; }
  // a jester's hat with two floppy points and bells
  for (const s of [-1, 1]) { const pt = M(CONE(0.11, 0.45, 8), L(s < 0 ? 0x8a0a14 : 0xd8b030), s * 0.2, 0.3, 0, head); pt.rotation.z = -s * 1.0; M(SPH(0.05, 8, 6), L(0xc9a24c), s * 0.42, 0.42, 0, head); }
  M(new T.TorusGeometry(0.24, 0.05, 6, 14), L(0xd8b030), 0, 0.14, 0, head).rotation.x = Math.PI / 2;
  // a frilly collar and grabbing arms
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, f = M(CONE(0.06, 0.16, 4), L(i % 2 ? 0xe8e0d0 : 0xc4142b), Math.sin(a) * 0.2, 0.78, Math.cos(a) * 0.2, jack); f.rotation.set(Math.cos(a) * 1.2, 0, -Math.sin(a) * 1.2); }
  p.arms = [-1, 1].map(s => { const a = new T.Group(); a.position.set(s * 0.18, 0.75, 0); jack.add(a); M(CYL(0.04, 0.03, 0.5, 6), L(0xc4142b), 0, -0.25, 0, a); for (let f = 0; f < 4; f++) M(CYL(0.01, 0.005, 0.14, 4), L(0xf0e6d6), (f - 1.5) * 0.02, -0.55, 0, a); a.rotation.z = s * 2.2; return a; });
  p.pop = 1; // 0 = in the box, 1 = all the way out
  p.setPop = k => { p.pop = k; jack.scale.set(1, Math.max(0.05, k), 1); jack.position.y = 0.3 + 0.2 * k; head.scale.set(1, 1 / Math.max(0.05, k), 1); jack.visible = k > 0.02; lid.rotation.x = -k * 2.2; };
  p.anim = () => {};
  return { g, p };
}
// The Night-Mare: a rocking horse as big as a real horse, chipped paint, red glass eyes
function horseModel() {
  const g = new T.Group(), p = {}, white = L(0xe8e0d0), red = L(0x8a0a14), mane = L(0x2a1a10), wood = L(0x6a4428);
  const rock = p.rock = new T.Group(); g.add(rock);
  for (const s of [-1, 1]) { const r = M(new T.TorusGeometry(2.4, 0.08, 6, 24, Math.PI * 0.42), wood, s * 0.45, 2.45, 0, rock); r.rotation.set(0, Math.PI / 2, -Math.PI / 2 - Math.PI * 0.21); }
  for (const z of [-0.9, 0.9]) M(BOX(1.0, 0.08, 0.08), wood, 0, 0.12, z, rock);
  const body = M(SPH(0.6, 14, 10), white, 0, 1.55, 0, rock); body.scale.set(0.8, 0.8, 1.8);
  // painted dapples (some chipped off) and a red saddle
  for (let i = 0; i < 12; i++) M(SPH(0.09, 6, 4), L(pick([0x2a2a2a, 0x8a8a8a])), rnd(-0.45, 0.45), 1.55 + rnd(-0.3, 0.3), rnd(-0.9, 0.9), rock);
  M(BOX(0.95, 0.12, 0.7), red, 0, 2.05, -0.1, rock); for (const s of [-1, 1]) M(BOX(0.04, 0.6, 0.06), L(0xc9a24c), s * 0.5, 1.75, -0.1, rock);
  p.legs = [];
  for (const [lx, lz] of [[-0.3, 0.75], [0.3, 0.75], [-0.3, -0.75], [0.3, -0.75]]) { const l = M(CYL(0.09, 0.07, 1.1, 8), white, lx, 0.75, lz, rock); l.rotation.x = lz > 0 ? 0.35 : -0.35; p.legs.push(l); M(BOX(0.16, 0.12, 0.18), L(0x1a1a1a), lx, 0.22, lz + (lz > 0 ? 0.3 : -0.3), rock); }
  const neck = M(CYL(0.22, 0.3, 1.0, 10), white, 0, 2.2, 0.95, rock); neck.rotation.x = 0.6;
  const head = p.head = new T.Group(); head.position.set(0, 2.75, 1.35); rock.add(head);
  const sk = M(BOX(0.38, 0.4, 0.85), white, 0, 0, 0.2, head); sk.rotation.x = 0.45;
  for (const s of [-1, 1]) { M(SPH(0.07, 8, 6), BM(0xff1a1a), s * 0.19, 0.08, 0.15, head); M(CONE(0.07, 0.25, 5), white, s * 0.12, 0.3, -0.05, head); }
  p.shine = glowSprite('rgba(255,40,40,0.7)', 0.6); p.shine.position.set(0, 0.08, 0.3); head.add(p.shine);
  const jaw = p.jaw = new T.Group(); jaw.position.set(0, -0.2, 0.45); head.add(jaw);
  M(BOX(0.3, 0.1, 0.4), white, 0, -0.04, 0.1, jaw);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) M(BOX(0.04, 0.07, 0.04), cream, s * 0.1, 0.03, i * 0.06, jaw);
  M(BOX(0.4, 0.06, 0.06), L(0xc9a24c), 0, -0.05, 0.35, head); // bridle
  for (let i = 0; i < 10; i++) { const mn = M(CONE(0.07, 0.4, 4), mane, 0, 2.6 - i * 0.07, 0.9 - i * 0.12, rock); mn.rotation.x = -1.2; } // a wild black mane
  const tail = M(CONE(0.12, 0.8, 5), mane, 0, 1.6, -1.2, rock); tail.rotation.x = -2.4;
  p.anim = (m, dt) => {
    const sp = m.gait || 0;
    let k = 0;
    if (m.state === 'windup') k = 0.35 * Math.sin(m.anim * (6 + (1 - Math.max(0, m.t)) * 10)); // rocking faster and faster
    else if (m.state === 'charge') k = -0.25 + Math.sin(m.anim * 18) * 0.05;
    else if (m.state === 'crash') k = Math.sin(m.anim * 9) * 0.2;
    else if (sp > 0.3) k = Math.sin(m.anim * 4) * 0.18;
    rock.rotation.x += (k - rock.rotation.x) * Math.min(1, dt * 12);
    jaw.rotation.x = m.state === 'charge' || m.state === 'windup' ? 0.35 : Math.max(0, Math.sin(m.anim * 1.3)) * 0.1;
  };
  return { g, p };
}
// The Midnight Express: a toy steam engine, big enough to ride. A glowing lamp, a cowcatcher of teeth.
function engineModel() {
  const g = new T.Group(), p = {}, black = L(0x1a1a1e), red = L(0x8a0a14), gold = L(0xc9a24c);
  M(BOX(1.6, 0.4, 3.6), red, 0, 0.55, 0, g);
  const boiler = M(CYL(0.65, 0.65, 2.2, 14), black, 0, 1.4, 0.55, g); boiler.rotation.x = Math.PI / 2;
  for (let i = 0; i < 3; i++) { const b = M(CYL(0.67, 0.67, 0.08, 14), gold, 0, 1.4, -0.3 + i * 0.8, g); b.rotation.x = Math.PI / 2; }
  M(CYL(0.22, 0.32, 0.9, 10), black, 0, 2.3, 1.2, g); M(CYL(0.36, 0.22, 0.25, 10), black, 0, 2.85, 1.2, g); // smokestack
  M(SPH(0.28, 10, 8), gold, 0, 2.15, 0.1, g); // steam dome
  M(BOX(1.6, 1.6, 1.2), red, 0, 1.6, -1.1, g); M(BOX(1.8, 0.12, 1.4), black, 0, 2.45, -1.1, g); // the cab
  for (const s of [-1, 1]) M(BOX(0.02, 0.5, 0.6), BM(0xffc060), s * 0.81, 1.75, -1.1, g); // lit windows
  // the face of the boiler: a big headlamp, and a cowcatcher like a row of teeth
  const lamp = M(CYL(0.22, 0.22, 0.2, 12), BM(0xfff0b0), 0, 1.45, 1.72, g); lamp.rotation.x = Math.PI / 2;
  p.shine = glowSprite('rgba(255,240,170,0.9)', 2.2); p.shine.position.set(0, 1.45, 1.95); g.add(p.shine);
  const jaw = p.jaw = new T.Group(); jaw.position.set(0, 0.4, 1.8); g.add(jaw);
  for (let i = 0; i < 9; i++) { const t = M(CONE(0.07, 0.55, 4), L(0xd8d0c0), -0.6 + i * 0.15, 0, 0.1, jaw); t.rotation.x = 1.2; }
  p.wheels = [];
  for (const s of [-1, 1]) for (const z of [-1.1, 0, 1.1]) { const w = M(CYL(0.38, 0.38, 0.12, 12), gold, s * 0.82, 0.4, z, g); w.rotation.z = Math.PI / 2; p.wheels.push(w); M(BOX(0.04, 0.6, 0.06), black, s * 0.89, 0.4, z, g); }
  p.anim = (m, dt) => { p.wheels.forEach(w => { w.rotation.x += dt * (m.gait || 0) * 2.6; }); };
  return { g, p };
}
function carModel() {
  const g = new T.Group(), red = L(0x2a4a9a), gold = L(0xc9a24c);
  M(BOX(1.6, 0.8, 2.6), red, 0, 0.9, 0, g); M(BOX(1.7, 0.08, 2.7), gold, 0, 1.32, 0, g);
  // full of broken toys
  for (let i = 0; i < 6; i++) { const t = M(i % 2 ? SPH(0.2, 8, 6) : BOX(0.3, 0.3, 0.3), L(pick(TOYC)), rnd(-0.5, 0.5), 1.4, rnd(-0.9, 0.9), g); t.rotation.set(rnd(0, 3), rnd(0, 3), 0); }
  const wheels = [];
  for (const s of [-1, 1]) for (const z of [-0.8, 0.8]) { const w = M(CYL(0.32, 0.32, 0.1, 10), L(0x1a1a1e), s * 0.82, 0.35, z, g); w.rotation.z = Math.PI / 2; wheels.push(w); }
  g.userData.wheels = wheels;
  return g;
}
// The cymbal monkey: a wind-up toy with a red fez, glass eyes, a huge grin and two brass cymbals
function monkeyModel() {
  const g = new T.Group(), p = {}, fur = L(0x5a3a20), face = L(0xd8b48a), gold = L(0xd8b030);
  p.legs = [];
  for (const s of [-1, 1]) { const l = new T.Group(); l.position.set(s * 0.15, 0.45, 0); g.add(l); M(CYL(0.08, 0.07, 0.45, 8), fur, 0, -0.22, 0, l); M(SPH(0.09, 8, 6), face, 0, -0.45, 0.05, l); p.legs.push(l); }
  M(SPH(0.32, 12, 10), fur, 0, 0.75, 0, g).scale.y = 1.2;
  M(BOX(0.5, 0.35, 0.3), L(0x8a0a14), 0, 0.8, 0.12, g); // a little red vest
  const key = p.key = new T.Group(); key.position.set(0, 0.85, -0.35); g.add(key); // the wind-up key on its back
  M(CYL(0.03, 0.03, 0.2, 6), gold, 0, 0, -0.05, key).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) M(new T.TorusGeometry(0.1, 0.03, 5, 10), gold, s * 0.12, 0, -0.15, key);
  const head = p.head = new T.Group(); head.position.set(0, 1.28, 0.02); g.add(head);
  M(SPH(0.27, 12, 10), fur, 0, 0, 0, head);
  M(SPH(0.2, 12, 10), face, 0, -0.04, 0.12, head).scale.set(1, 0.9, 0.8);
  for (const s of [-1, 1]) { M(SPH(0.09, 8, 6), face, s * 0.28, 0.02, 0, head); M(SPH(0.075, 10, 8), BM(0xf0f0e0), s * 0.09, 0.06, 0.24, head); M(SPH(0.04, 8, 6), BM(0x101010), s * 0.09, 0.06, 0.3, head); }
  M(CYL(0.12, 0.15, 0.18, 10), L(0xc4142b), 0, 0.27, 0, head); M(CYL(0.01, 0.01, 0.15, 4), L(0x1a1a1a), 0.08, 0.38, 0, head);
  const jaw = p.jaw = new T.Group(); jaw.position.set(0, -0.12, 0.2); head.add(jaw);
  M(BOX(0.24, 0.07, 0.06), BM(0x200202), 0, -0.02, 0.03, jaw);
  for (let i = 0; i < 8; i++) M(BOX(0.025, 0.04, 0.02), cream, -0.09 + i * 0.026, 0.02, 0.06, jaw);
  p.arms = [-1, 1].map(s => {
    const a = new T.Group(); a.position.set(s * 0.3, 1.0, 0.05); g.add(a);
    M(CYL(0.06, 0.05, 0.4, 8), fur, 0, -0.1, 0.15, a).rotation.x = Math.PI / 2;
    const cy = M(CYL(0.26, 0.26, 0.03, 18), gold, 0, -0.1, 0.38, a); cy.rotation.z = Math.PI / 2; M(SPH(0.05, 6, 4), gold, -s * 0.02, -0.1, 0.38, a);
    return a;
  });
  p.clap = 0;
  p.anim = (m, dt) => {
    const sp = m.gait || 0; m.cyc = (m.cyc || 0) + dt * (4 + sp * 3);
    p.legs.forEach((l, i) => { l.rotation.x = Math.sin(m.cyc + i * Math.PI) * (sp > 0.3 ? 0.6 : 0); });
    p.clap = Math.max(0, p.clap - dt * 3);
    const c = p.clap > 0 ? Math.abs(Math.sin(p.clap * 18)) : 0.6;
    p.arms.forEach((a, i) => { a.rotation.y = (i ? 1 : -1) * c * 0.9; });
    key.rotation.z += dt * (2 + sp * 2);
    jaw.rotation.x = p.clap > 0 ? 0.4 : 0.05;
    head.rotation.z = Math.sin(m.anim * 2) * 0.1;
  };
  return { g, p };
}
// Sanity Claws (copied from Rotdolph's ending, then dressed like the owner's logo: round glasses, glowing eyes,
// a leather workshop apron full of tools, brass jointed claw gloves, a jack-in-the-box and a wind-up key)
function santaModel() {
  const g = new T.Group(), p = {}, red = L(0x8a0a14), fur = L(0xe6e0d2), black = L(0x111111), gold = L(0xc9a24c), skin = L(0xd8b49a), brass = L(0xa8783a, { emissive: 0x1a0c00 });
  for (const s of [-1, 1]) { M(CYL(0.2, 0.22, 1.0, 10), black, s * 0.32, 0.5, 0, g); M(BOX(0.36, 0.22, 0.6), black, s * 0.32, 0.11, 0.1, g); }
  const coat = M(CONE(0.95, 1.6, 16), red, 0, 1.6, 0, g); coat.scale.set(1, 1, 0.85);
  const belly = M(SPH(0.82, 16, 12), red, 0, 1.75, 0.08, g); belly.scale.set(1, 1.05, 0.9);
  M(CYL(0.98, 0.98, 0.14, 16), fur, 0, 0.82, 0, g).scale.z = 0.85;
  M(CYL(0.84, 0.84, 0.16, 16), black, 0, 1.62, 0.06, g).scale.z = 0.92;
  const buckle = M(BOX(0.34, 0.26, 0.08), gold, 0.1, 1.6, 0.84, g); buckle.rotation.z = 0.35;
  // the leather apron, with tools sticking out of its pocket
  const apron = M(BOX(1.0, 1.3, 0.06), L(0x5a3418), 0, 1.65, 0.86, g); apron.rotation.x = -0.12;
  for (const s of [-1, 1]) { const st = M(BOX(0.1, 0.8, 0.04), L(0x4a2a12), s * 0.38, 2.45, 0.55, g); st.rotation.x = -0.4; M(BOX(0.12, 0.1, 0.05), gold, s * 0.38, 2.15, 0.7, g); }
  M(BOX(0.6, 0.3, 0.05), L(0x4a2a12), 0, 1.45, 0.93, g);
  [[-0.18, 0x6a3a1a], [0, 0x8a8a8a], [0.16, 0x5a3a20]].forEach(([x, c]) => M(CYL(0.025, 0.025, 0.35, 6), L(c), x, 1.62, 0.95, g));
  // patches sewn on with big black stitches
  [[-0.65, 2.0, 0.5, 0x34402c], [0.62, 1.25, 0.6, 0x36304a]].forEach(([x, y, z, c]) => {
    const pt = M(BOX(0.3, 0.26, 0.04), L(c), x, y, z, g); pt.rotation.set(0, x * 0.6, rnd(-0.4, 0.4));
    for (let i = 0; i < 4; i++) { const st = M(BOX(0.02, 0.09, 0.02), black, x - 0.12 + i * 0.08, y + 0.13, z + 0.03, g); st.rotation.z = 0.5; }
  });
  const head = p.head = new T.Group(); head.position.set(0, 2.75, 0.1); head.rotation.z = 0.3; g.add(head);
  M(SPH(0.36, 16, 12), skin, 0, 0, 0, head);
  const beard = M(CONE(0.46, 1.1, 14), fur, 0, -0.62, 0.12, head); beard.rotation.x = Math.PI + 0.12;
  for (let i = 0; i < 34; i++) {
    const a = rnd(0, Math.PI * 2), up = i < 14, len = rnd(0.25, 0.6);
    const tuft = M(CONE(rnd(0.04, 0.08), len, 4), fur, Math.cos(a) * (up ? 0.36 : rnd(0.2, 0.45)), up ? rnd(0.0, 0.25) : rnd(-0.9, -0.2), Math.sin(a) * 0.3 + (up ? -0.05 : 0.15), head);
    tuft.rotation.set(rnd(-1, 1), 0, (up ? -Math.cos(a) * 1.4 : -Math.cos(a) * 0.9) + rnd(-0.4, 0.4)); if (!up) tuft.rotation.x += Math.PI;
  }
  for (const s of [-1, 1]) {
    const mo = M(SPH(0.16, 10, 8), fur, s * 0.14, -0.12, 0.32, head); mo.scale.set(1.3, 0.55, 0.7); mo.rotation.z = s * 0.6;
    const brow = M(BOX(0.24, 0.07, 0.06), fur, s * 0.15, s < 0 ? 0.24 : 0.17, 0.32, head); brow.rotation.z = s < 0 ? -0.5 : 0.55;
  }
  p.balls = [[-1, 0.13], [1, 0.095]].map(([s, r]) => M(SPH(r, 14, 10), BM(0xf4efe2), s * 0.14, 0.06, 0.29, head));
  p.eyes = [[-1, 0.13], [1, 0.095]].map(([s, r]) => { const e = glowSprite('rgba(255,130,20,1)', 0.22); e.position.set(s * 0.14 + s * 0.02, 0.06 + (s < 0 ? 0.02 : -0.02), 0.29 + r + 0.01); head.add(e); M(SPH(0.022, 6, 4), BM(0x2a0800), e.position.x, e.position.y, e.position.z - 0.005, head); return e; });
  // little round glasses, perched low on his nose
  for (const s of [-1, 1]) { const rim = M(new T.TorusGeometry(0.075, 0.01, 5, 14), gold, s * 0.12, 0.0, 0.42, head); void rim; }
  M(BOX(0.1, 0.01, 0.01), gold, 0, 0.01, 0.42, head);
  M(SPH(0.09, 10, 8), L(0xc07060), 0, -0.04, 0.36, head);
  const jaw = p.jaw = new T.Group(); jaw.position.set(0, -0.27, 0.5); head.add(jaw);
  const mouth = M(BOX(0.46, 0.13, 0.05), BM(0x0a0202), 0, 0, 0.05, jaw); mouth.rotation.set(-0.15, 0, 0.12);
  for (let i = 0; i < 11; i++) { const tth = M(CONE(0.022, 0.08, 4), L(0xf0e8d0), -0.19 + i * 0.038, 0.035 + i * 0.0045, 0.08, jaw); tth.rotation.x = Math.PI; }
  for (let i = 0; i < 10; i++) M(CONE(0.02, 0.07, 4), L(0xf0e8d0), -0.17 + i * 0.038, -0.035 + i * 0.0045, 0.08, jaw);
  const hat = new T.Group(); hat.position.set(0.05, 0.25, -0.03); hat.rotation.z = -0.5; head.add(hat);
  M(CYL(0.12, 0.33, 0.55, 14), red, 0, 0.27, 0, hat);
  const tip = new T.Group(); tip.position.set(0, 0.55, 0); tip.rotation.z = -1.9; hat.add(tip);
  M(CONE(0.12, 0.6, 10), red, 0, 0.3, 0, tip); M(SPH(0.11, 10, 8), L(0xc9a24c, { emissive: 0x2a1a00 }), 0, 0.62, 0, tip); // a bell on the tip
  M(BOX(0.16, 0.14, 0.02), L(0x34402c), 0.12, 0.25, 0.27, hat).rotation.z = 0.4;
  const brim = M(new T.TorusGeometry(0.34, 0.09, 8, 16), fur, 0, 0.22, 0, head); brim.rotation.set(Math.PI / 2, 0.2, 0);
  p.arms = [-1, 1].map(s => {
    const arm = new T.Group(); arm.position.set(s * 0.85, 2.3, 0.05); g.add(arm);
    M(CYL(0.2, 0.17, 1.2, 10), red, 0, -0.6, 0, arm); M(CYL(0.2, 0.2, 0.14, 10), fur, 0, -1.18, 0, arm);
    // brass gloves, jointed like a machine, with long curved claws
    M(SPH(0.19, 10, 8), brass, 0, -1.34, 0, arm);
    for (let f = 0; f < 4; f++) {
      M(CYL(0.035, 0.03, 0.22, 6), brass, (f - 1.5) * 0.08, -1.55, 0.05, arm); M(SPH(0.035, 6, 4), L(0x6a4a2a), (f - 1.5) * 0.08, -1.66, 0.06, arm);
      const c = M(CONE(0.035, 0.42, 5), L(0xe8dcc0), (f - 1.5) * 0.08, -1.85, 0.12, arm); c.rotation.set(Math.PI + 0.35, 0, (f - 1.5) * 0.12);
    }
    arm.rotation.z = s * 0.12; return arm;
  });
  // in one claw, the brass wind-up key
  const key = M(CYL(0.03, 0.03, 0.3, 6), L(0xc9a24c), 0, -1.45, 0.35, p.arms[1]); key.rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) M(new T.TorusGeometry(0.11, 0.03, 5, 12), L(0xc9a24c), s * 0.12, -1.45, 0.52, p.arms[1]);
  p.anim = (m, dt) => {
    const sp = m.gait || 0; m.cyc = (m.cyc || 0) + dt * (1.5 + sp * 1.2);
    g.rotation.z = sp > 0.3 ? Math.sin(m.cyc) * 0.06 : 0;
    // he twitches: sudden little jerks of the head, then that crooked tilt again
    m.twT = (m.twT || 0) - dt; if (m.twT <= 0) { m.twT = rnd(0.15, 0.8); m.twz = 0.3 + rnd(-0.35, 0.35); }
    const want = m.state === 'list' ? 0.6 : (m.twz || 0.3);
    head.rotation.z += (want - head.rotation.z) * Math.min(1, dt * 25);
    head.rotation.x += ((m.state === 'list' ? 0.5 : 0) - head.rotation.x) * Math.min(1, dt * 8);
    const reach = m.state === 'chase' || m.state === 'rush' ? 1 : 0;
    p.arms.forEach((a, i) => { const w = m.state === 'list' ? (i ? -1.2 : -0.9) : -reach * 1.2 + Math.sin(m.cyc + i * Math.PI) * 0.2 * (sp > 0.3 ? 1 : 0); a.rotation.x += (w - a.rotation.x) * Math.min(1, dt * 8); });
    jaw.rotation.x = m.state === 'rush' ? 0.3 : Math.max(0, Math.sin(m.anim * 1.1)) * 0.08;
  };
  if (m_listModel) { const lst = m_listModel(); lst.position.set(0, -1.5, 0.45); p.arms[0].add(lst); p.list = lst; lst.visible = false; }
  return { g, p };
}
// his list: a long scroll of paper
function m_listModel() {
  const g = new T.Group();
  const tex = faceTex((x, w, h) => { x.fillStyle = '#efe6d2'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a1a10'; for (let i = 0; i < 14; i++) x.fillRect(10, 10 + i * 8, rnd(40, 100), 3); x.fillStyle = '#c4142b'; x.font = 'bold 18px Georgia'; x.fillText('NAUGHTY', 14, 124); }, 128, 160);
  const sheet = M(new T.PlaneGeometry(0.45, 0.9), new T.MeshLambertMaterial({ map: tex, side: T.DoubleSide }), 0, -0.3, 0.05, g); sheet.rotation.x = -0.4;
  M(CYL(0.04, 0.04, 0.5, 8), L(0xd8c8a4), 0, 0.15, 0, g).rotation.z = Math.PI / 2;
  return g;
}
// Mrs. Claws: a long red dress, an apron dusted with flour, a tight white bun, half-moon glasses and a rolling pin
function mrsModel() {
  const g = new T.Group(), p = {}, red = L(0x7a0a14), white = L(0xe8e0d0), skin = L(0xd8b49a);
  const dress = M(CONE(0.85, 2.0, 16), red, 0, 1.0, 0, g); dress.scale.z = 0.85;
  M(CYL(0.88, 0.88, 0.12, 16), white, 0, 0.06, 0, g).scale.z = 0.85;
  const apron = M(BOX(0.75, 1.5, 0.05), white, 0, 1.0, 0.55, g); apron.rotation.x = -0.28;
  for (let i = 0; i < 8; i++) M(SPH(rnd(0.03, 0.07), 5, 4), L(0xf6f0e6), rnd(-0.3, 0.3), 0.8 + rnd(-0.4, 0.4), 0.64, g); // flour
  M(SPH(0.45, 14, 10), red, 0, 2.1, 0, g).scale.set(1, 0.9, 0.8);
  const head = p.head = new T.Group(); head.position.set(0, 2.75, 0.05); g.add(head);
  M(SPH(0.3, 14, 10), skin, 0, 0, 0, head);
  M(SPH(0.32, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), white, 0, 0.04, -0.02, head); M(SPH(0.16, 10, 8), white, 0, 0.28, -0.2, head); // a tight white bun
  for (const s of [-1, 1]) { M(SPH(0.05, 8, 6), BM(0xfff6e0), s * 0.11, 0.05, 0.26, head); M(SPH(0.02, 6, 4), BM(0x6a00ff), s * 0.11, 0.05, 0.3, head); M(new T.TorusGeometry(0.07, 0.008, 4, 12, Math.PI), L(0xc9a24c), s * 0.11, 0.0, 0.3, head).rotation.z = Math.PI; }
  p.shine = glowSprite('rgba(180,80,255,0.55)', 0.4); p.shine.position.set(0, 0.05, 0.3); head.add(p.shine);
  M(SPH(0.05, 8, 6), L(0xd08070), 0, -0.04, 0.3, head);
  const jaw = p.jaw = new T.Group(); jaw.position.set(0, -0.15, 0.24); head.add(jaw);
  M(BOX(0.3, 0.07, 0.05), BM(0x200202), 0, -0.02, 0.03, jaw);
  for (let i = 0; i < 10; i++) M(BOX(0.024, 0.04, 0.02), cream, -0.12 + i * 0.027, 0.01, 0.05, jaw);
  for (const s of [-1, 1]) M(SPH(0.06, 8, 6), L(0xe07080), s * 0.17, -0.08, 0.21, head);
  p.arms = [-1, 1].map(s => { const a = new T.Group(); a.position.set(s * 0.5, 2.25, 0); g.add(a); M(CYL(0.13, 0.11, 0.95, 10), red, 0, -0.45, 0, a); M(SPH(0.1, 8, 6), skin, 0, -0.95, 0, a); a.rotation.z = s * 0.15; return a; });
  const pin = M(CYL(0.08, 0.08, 1.0, 10), L(0xc8a070), 0, -1.0, 0.1, p.arms[1]); pin.rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) M(CYL(0.035, 0.035, 0.2, 6), L(0x8a5a3a), 0, -1.0, 0.1 + s * 0.58, p.arms[1]).rotation.x = Math.PI / 2;
  p.anim = (m, dt) => {
    const sp = m.gait || 0; m.cyc = (m.cyc || 0) + dt * (2 + sp * 1.5);
    g.rotation.z = sp > 0.3 ? Math.sin(m.cyc) * 0.05 : 0;
    p.arms[1].rotation.x = m.state === 'chase' ? -1.6 + Math.sin(m.cyc * 2) * 0.6 : -0.3;
    p.arms[0].rotation.x = m.state === 'chase' ? -1.0 : 0;
    head.rotation.z = Math.sin(m.anim * 1.7) * 0.12;
    jaw.rotation.x = m.state === 'chase' ? 0.3 : 0.05;
  };
  return { g, p };
}
// extra bits for the elves built from elfModel
function addScissors(md) {
  md.p.arms.forEach(a => { for (const s of [-1, 1]) { const bl = M(BOX(0.02, 0.32, 0.06), L(0xb8bec8, { emissive: 0x1a1d22 }), s * 0.03, -0.62, 0.02, a); bl.rotation.z = s * 0.25; } M(new T.TorusGeometry(0.04, 0.012, 4, 10), L(0xd11a2a), 0, -0.45, 0, a); });
  return md;
}
function addTinsel(md) {
  for (let i = 0; i < 9; i++) { const s = glowSprite(pick(['rgba(220,230,255,0.85)', 'rgba(255,210,120,0.8)', 'rgba(255,120,160,0.7)']), rnd(0.12, 0.22)); s.position.set(Math.sin(i) * 0.25, 0.5 + i * 0.09, Math.cos(i) * 0.25); md.g.add(s); }
  for (let i = 0; i < 6; i++) M(new T.TorusGeometry(0.22 + i * 0.01, 0.015, 4, 16), L(0xd8dcf0, { emissive: 0x30344a }), 0, 0.55 + i * 0.1, 0, md.g).rotation.x = Math.PI / 2 + rnd(-0.4, 0.4);
  return md;
}
function addSack(md) {
  const sack = M(SPH(0.28, 10, 8), L(0x6a5a3a), 0.15, 1.0, -0.25, md.g); sack.scale.set(1, 1.2, 0.9);
  M(BOX(0.36, 0.06, 0.02), BM(0x0a0a0a), 0, 0.05, 0.19, md.p.head); // a bandit mask
  return md;
}
function addSoot(md) {
  for (let i = 0; i < 6; i++) { const s = glowSprite('rgba(40,40,40,0.7)', rnd(0.3, 0.5)); s.material.blending = T.NormalBlending; s.position.set(rnd(-0.3, 0.3), rnd(0.2, 1.3), rnd(-0.3, 0.3)); md.g.add(s); }
  return md;
}
function addForeman(md) {
  M(CYL(0.22, 0.22, 0.06, 12), L(0xd8b030), 0, 0.16, 0, md.p.head); M(BOX(0.28, 0.03, 0.18), L(0xd8b030), 0, 0.15, 0.2, md.p.head); // a foreman's visor
  const board = M(BOX(0.22, 0.3, 0.02), L(0x8a6a3a), 0, -0.45, 0.1, md.p.arms[0]); board.rotation.x = -0.6;
  return md;
}
Object.assign(MODELS, {
  tangles: () => marionetteModel(),
  snips: () => addScissors(elfModel({ skin: 0x9aa088, tunic: 0x7a0a14, hat: 0x1e5a2e, legA: 0x1e5a2e, eye: 0xffffff, shine: 'rgba(255,255,255,0.6)', patches: true })),
  teddy: () => teddyModel(),
  jack: () => jackModel(),
  tinsel: () => { const md = addTinsel(elfModel({ skin: 0xa8a8b8, tunic: 0x3a3a5a, hat: 0x5a5a8a, eye: 0xd8e0ff, shine: 'rgba(200,220,255,0.8)' })); const w = new T.Group(); w.add(md.g); md.p.flip = md.g; return { g: w, p: md.p }; },
  nightmare: () => horseModel(),
  pinch: () => addSack(elfModel({ skin: 0x9a9878, tunic: 0x3a2a1a, hat: 0x2a2a2a, eye: 0x9aff60, shine: 'rgba(140,255,80,0.75)', patches: true })),
  express: () => engineModel(),
  sooty: () => addSoot(elfModel({ skin: 0x3a3836, tunic: 0x1a1a1a, hat: 0x2a2626, legA: 0x2a2a2a, shoe: 0x111111, eye: 0xff8a20, shine: 'rgba(255,120,30,0.9)' })),
  clang: () => monkeyModel(),
  grimble: () => addForeman(elfModel({ skin: 0xb0a080, tunic: 0x1e3a6a, hat: 0x1e3a6a, eye: 0xfff060, shine: 'rgba(255,240,80,0.9)', scale: 1.15 })),
  claws: () => { const md = santaModel(); md.g.scale.setScalar(1.25); return md; },
  mrsclaws: () => { const md = mrsModel(); md.g.scale.setScalar(1.15); return md; },
});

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
  const W = MAP_COLS * k, H = MAP_ROWS * k;
  if (el.width !== W || el.height !== H) { el.width = W; el.height = H; }
  const x = el.getContext('2d'); x.clearRect(0, 0, W, H);
  const col = { '#': '#9a8270', X: '#e0b040', Y: '#e05060', H: '#c9a24c', b: '#a8843a', w: '#6a4a2a', k: '#6a4a2a', p: '#6a4a2a', m: '#6a4a2a', o: '#3a3a3a', F: '#c04020', c: '#a01020' };
  for (let r = 0; r < MAP_ROWS; r++) for (let c = 0; c < MAP_COLS; c++) {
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
  grid[0][51] = '#'; // the kitchen's back door is bolted until the oven blows it open
  G.run = null; G.kitchen = null; G.goal = null; G.goalDone = false; G.doorsOpen = false; G.checkpoint = null;
  ribbons.clear(); puffs.length = 0; scratches.length = 0; dropFx.g.visible = false;
  P.daze = 0; if (carryView) showCarry(false);
  roomLights.forEach(o => { o.off = false; }); lanternsHome();
  if (bigDoorG) bigDoorG.visible = true;
  if (backDoorFx) { backDoorFx.door.visible = true; backDoorFx.out.visible = false; backDoorFx.l.intensity = 0; backDoorFx.snow.forEach(s => { s.visible = false; }); }
  if (kitchenOven) { const u = kitchenOven.g.userData; u.hand.rotation.z = 0; u.glow.scale.setScalar(2.4); u.glow.material.opacity = 0.6; u.win.material.color.setHex(0x3a1004); }
  benches.forEach(b => { if (b.dead) { b.dead = false; b.g.scale.y = 1; b.g.rotation.z = 0; } });
  restoreScene(); $('cine').classList.add('hide');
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
  clearMonsters();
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
  if (def.dark) { // most of the lamps are out tonight
    const keep = new Set(); while (keep.size < 3) keep.add(Math.floor(Math.random() * 12));
    roomLights.filter(o => o.home).forEach((o, i) => { o.off = !keep.has(i); }); hemi.intensity = 0.25; scene.fog.far = 20;
  }
  if (def.goal) startGoal(def.goal);
  mapReset();
  setHud();
  showScreen(null);
  $('hud').classList.remove('hide');
  if (isTouch) $('touch').classList.remove('hide');
  G.state = 'play';
  if (AU.drone) AU.drone.gain.setTargetAtTime(0.07, AU.ctx.currentTime, 1);
  SFX.stinger();
  msg(`Level ${n + 1}: ${def.who} is loose in the Workshop. ${def.goal ? 'Do the job!' : 'Survive until 6 AM.'}`, 4);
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
  const cells = m.cells || floorCells;
  if (!tgt && Math.random() < 0.3 && !P.hidden) { const pc = tc(P.x), pr = tc(P.z); const near = cells.filter(([c, r]) => Math.abs(c - pc) <= 4 && Math.abs(r - pr) <= 4); if (near.length) tgt = pick(near); }
  if (!tgt) tgt = pick(cells);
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
/* ================================================================ more Workshop sounds */
Object.assign(SFX, {
  clack(s) { if (!s) return; tone(rnd(500, 700), 0.05, { type: 'square', vol: 0.12 * s.vol, pan: s.pan, lp: 1800 }); noise(0.04, { ft: 'bandpass', f: 1800, q: 4, vol: 0.22 * s.vol, pan: s.pan }); },
  snip(s) { if (!s) return; [0, 0.13].forEach(d => { noise(0.05, { ft: 'highpass', f: 5000, vol: 0.25 * s.vol, pan: s.pan, delay: d }); tone(3200, 0.04, { type: 'square', vol: 0.05 * s.vol, pan: s.pan, delay: d, lp: 6000 }); }); },
  chuff(s) { if (!s) return; noise(0.18, { ft: 'bandpass', f: 500, q: 1, vol: 0.35 * s.vol, pan: s.pan, fto: 200 }); },
  toot(s) { const v = s ? s.vol : 0.6, p = s ? s.pan : 0; [392, 494, 587].forEach(f => tone(f, 1.4, { type: 'sawtooth', vol: 0.1 * v + 0.03, pan: p, lp: 1600, attack: 0.08 })); noise(1.4, { ft: 'bandpass', f: 1300, q: 2, vol: 0.08 * v, pan: p, attack: 0.1 }); },
  cymbal(s) { if (!s) return; noise(1.3, { ft: 'highpass', f: 4000, vol: 0.55 * s.vol, pan: s.pan, fto: 7000 }); noise(0.9, { ft: 'bandpass', f: 2400, q: 1, vol: 0.3 * s.vol, pan: s.pan }); [523, 740, 1046, 1480].forEach(f => tone(f * rnd(0.98, 1.02), 1.0, { type: 'square', vol: 0.03 * s.vol, pan: s.pan, lp: 5000 })); },
  cough(s) { if (!s) return; [0, 0.25].forEach(d => noise(0.18, { ft: 'bandpass', f: 700, q: 1.2, vol: 0.3 * s.vol, pan: s.pan, delay: d, attack: 0.02 })); },
  beep(s) { if (!s) return; tone(1320, 0.12, { type: 'square', vol: 0.07 * s.vol + 0.01, pan: s.pan, lp: 3000 }); },
  tick() { tone(2400, 0.03, { type: 'square', vol: 0.05, lp: 5000 }); },
  neigh(s) { if (!s) return; tone(620, 0.9, { to: 1100, type: 'sawtooth', vol: 0.18 * s.vol, pan: s.pan, lp: 2500, attack: 0.05 }); tone(900, 0.5, { to: 500, type: 'sawtooth', vol: 0.12 * s.vol, pan: s.pan, lp: 2000, delay: 0.5 }); },
  hum(s) { if (!s) return; [392, 440, 392, 330].forEach((f, i) => tone(f, 0.45, { type: 'triangle', vol: 0.07 * s.vol, pan: s.pan, delay: i * 0.42, attack: 0.1 })); },
  bang(s) { const v = s ? s.vol : 0.5, p = s ? s.pan : 0; tone(70, 0.4, { to: 40, vol: 0.5 * v, pan: p }); noise(0.3, { ft: 'lowpass', f: 900, vol: 0.4 * v, pan: p }); },
  boxNote(s, f, t) { tone(f, 0.6, { vol: 0.12 * s.vol + 0.02, type: 'sine', delay: t, pan: s.pan }); tone(f * 2, 0.3, { vol: 0.04 * s.vol + 0.01, type: 'triangle', delay: t, pan: s.pan }); },
  pop(s) { tone(300, 0.15, { to: 1200, type: 'square', vol: 0.3, pan: s.pan, lp: 3000 }); noise(0.2, { ft: 'bandpass', f: 1500, vol: 0.4, pan: s.pan }); },
  pickup() { tone(660, 0.1, { type: 'triangle', vol: 0.1 }); tone(990, 0.16, { type: 'triangle', vol: 0.1, delay: 0.08 }); },
});

/* ================================================================ shared: falling sparkles / ash, puffs, the monsters' update */
const dropFx = (() => {
  const g = new T.Group(); g.visible = false; scene.add(g);
  const sh = M(new T.CircleGeometry(1.4, 24), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.6, depthWrite: false }), 0, 0.03, 0, g); sh.rotation.x = -Math.PI / 2;
  const motes = []; for (let i = 0; i < 26; i++) { const s = glowSprite('rgba(255,255,255,0.95)', rnd(0.06, 0.14)); g.add(s); motes.push({ s, y: rnd(0, WH), x: rnd(-1, 1), z: rnd(-1, 1), v: rnd(1.5, 3) }); }
  return { g, sh, motes, ash: null };
})();
// silver sparkles (Tinsel) or grey ash (Sooty) falling, and a shadow on the floor where something is about to land
function showDrop(x, z, k, dt, ash) {
  dropFx.g.visible = true; dropFx.g.position.set(x, 0, z);
  if (dropFx.ash !== !!ash) { dropFx.ash = !!ash; dropFx.motes.forEach(m => { m.s.material.color.setHex(ash ? 0x4a4440 : 0xd8e0ff); m.s.material.blending = ash ? T.NormalBlending : T.AdditiveBlending; m.s.material.needsUpdate = true; }); }
  dropFx.sh.scale.setScalar(0.4 + k * 0.7); dropFx.sh.material.opacity = 0.25 + k * 0.5;
  dropFx.motes.forEach(m => { m.y -= m.v * dt; if (m.y < 0) m.y = WH - 0.2; m.s.position.set(m.x, m.y, m.z); });
}
const puffs = [];
function puff(x, z, col = 'rgba(120,110,100,0.8)') { for (let i = 0; i < 10; i++) { const s = glowSprite(col, rnd(0.5, 1.1)); s.material.blending = T.NormalBlending; s.position.set(x + rnd(-0.5, 0.5), rnd(0.5, 2), z + rnd(-0.5, 0.5)); lvlGroup.add(s); puffs.push({ s, t: 0.8, vy: rnd(0.5, 1.5) }); } }
function updatePuffs(dt) { for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]; p.t -= dt; p.s.position.y += p.vy * dt; p.s.material.opacity = Math.max(0, p.t / 0.8); if (p.t <= 0) { lvlGroup.remove(p.s); puffs.splice(i, 1); } } }
function clearMonsters() { G.monsters.forEach(m => { mon.remove(m.g); (m.extra || []).forEach(e => mon.remove(e)); }); G.monsters = []; }
const dist2P = m => Math.hypot(P.x - m.x, P.z - m.z);
const nightProg = () => clamp(G.time / (HOUR * 6), 0, 1);

const BRAIN = { hearer: updateHearer, statue: updateStatue, wrapper: updateWrapper, feeler: updateFeeler, popper: updatePopper, pouncer: updatePouncer,
  charger: updateCharger, trickster: updateTrickster, train: updateTrain, chimney: updateChimney, clanger: updateClanger, gazer: updateGazer, claws: updateClaws, baker: updateBaker };
function updateMonster(m, dt) {
  m.anim += dt;
  // watchdog: a wandering monster that hasn't moved for 3 s picks a fresh route
  if (m.state === 'wander') {
    if (Math.hypot(m.x - m.lastX, m.z - m.lastZ) < 0.002) { m.still += dt; if (m.still > 3) { m.still = 0; m.path = null; newWander(m, pick(m.cells || floorCells)); } }
    else m.still = 0;
  }
  m.lastX = m.x; m.lastZ = m.z;
  BRAIN[m.def.kind](m, dt);
  m.g.position.set(m.x, m.y || 0, m.z);
  m.g.rotation.y = m.heading;
  if (m.p.anim) m.p.anim(m, dt); else animate(m, dt);
}
// what a monster notices when you climb into a toy chest
function noticeHide(m, h) {
  const k = m.def.kind, d = Math.hypot(h.x - m.x, h.z - m.z);
  if (m.dormant) return false;
  if (k === 'hearer') return hears(m, h.x, h.z, 6);
  if (k === 'feeler') return d < m.def.smell + 1 || (P.light && P.bat > 0 && d < feelRange());
  if (k === 'popper' || k === 'train') return false;
  if (k === 'pouncer') return m.track > 0 && d < 6;
  return canSee(m, true);
}

/* ================================================================ Level 2: Tangles the Marionette
 Moves only when you can't see it: on your screen AND (in your flashlight beam, or close enough to make out). It always
 knows where you are (its strings are cut, but something is still pulling them). Unseen, it is faster than your walk. */
function tanglesSeen(m) {
  if (P.hidden || G.blackout > 0) return false;
  const d = dist2P(m), lit = P.light && P.bat > 0;
  if (!onScreen(m.x, 1.2, m.z) && !onScreen(m.x, 0.4, m.z)) return false;
  if (d < (lit ? 8 : 4) || inBeam(m.x, 1.2, m.z, 24)) return true;
  // standing under a lit lamp, you can make it out from further away
  return d < 15 && roomLights.some(o => o.home && o.l.intensity > 0.3 && Math.hypot(o.g.position.x - m.x, o.g.position.z - m.z) < 4.5);
}
function updateStatue(m, dt) {
  const def = m.def, diff = G.diff || 1, dist = dist2P(m);
  const seen = tanglesSeen(m);
  if (seen) {
    m.gait = 0; m.wait = 0.35; m.seenT = (m.seenT || 0) + dt; adaptAdd('stare', dt / 90);
    if (m.seenT > 0.5) hint('stare2', 'It only moves when you look away. Keep it in your light and back off.', 3);
  } else {
    m.seenT = 0;
    m.wait = Math.max(0, (m.wait || 0) - dt);
    if (m.wait <= 0) {
      const sp = (def.speed + 0.5 * lvl('stare')) * diff;
      m.gait = sp;
      if (P.hidden) { if (m.knowsHide) digOut(m, dt, sp); else { if (followPath(m, sp * 0.6, dt)) newWander(m); m.state = 'wander'; } }
      else { m.state = 'chase'; m.path = null; stepFlow(m, sp, dt); }
    } else m.gait = 0;
  }
  if (G.state !== 'play') return;
  if (!seen && !P.hidden && dist < def.reach) { caught(m); return; }
  // its wooden feet clack on the floorboards
  if (m.gait > 0.3) { m.stepT = (m.stepT || 0) - dt * m.gait; if (m.stepT <= 0) { m.stepT = 0.9; const s = spatial(m.x, m.z, 26); if (s) { SFX.clack(s); if (Math.random() < 0.25) mapPing(m.x, m.z); } } }
  G.danger = Math.max(G.danger, clamp(1 - dist / 16, 0, 1) * (seen ? 0.6 : 1));
  if (!seen && dist < 9 && !P.hidden && !G.rg) G.warn = 'Clack... clack...';
}

/* ================================================================ Level 3: Snips the Wrapper
 Chases what he sees; everywhere he walks he leaves sticky ribbon on the floor that slows you down for a while. */
const ribbons = new Map();
const ribKey = (c, r) => c + ',' + r;
const ribbonAt = (x, z) => ribbons.has(ribKey(tc(x), tc(z)));
const RIBC = [L(0xd11a2a), L(0x2a8a3a), L(0xd8b030), L(0xe8e0d0)];
function addRibbon(c, r, life) {
  const k = ribKey(c, r);
  if (!WALK(cellAt(c, r)) || isDoor(cellAt(c, r))) return;
  if (ribbons.has(k)) { ribbons.get(k).t = life; return; }
  const g = new T.Group(); g.position.set(wc(c), 0, wc(r)); lvlGroup.add(g);
  for (let i = 0; i < 6; i++) { const s = M(BOX(0.12, 0.015, rnd(1.6, 2.8)), pick(RIBC), rnd(-1, 1), 0.02 + i * 0.004, rnd(-1, 1), g); s.rotation.y = rnd(0, 3.14); }
  const bow = new T.Group(); bow.position.set(rnd(-0.5, 0.5), 0.06, rnd(-0.5, 0.5)); g.add(bow);
  for (const s of [-1, 1]) M(SPH(0.12, 6, 4), RIBC[0], s * 0.12, 0, 0, bow).scale.set(1.2, 0.4, 0.7);
  ribbons.set(k, { c, r, t: life, g });
}
function updateRibbons(dt) { ribbons.forEach((f, k) => { f.t -= dt; if (f.t <= 0) { lvlGroup.remove(f.g); ribbons.delete(k); } }); }
function updateWrapper(m, dt) {
  hunt(m, dt, canSee(m), { onSpot: () => sfxFor(m, 'snip') });
  if (G.state !== 'play') return;
  const c = tc(m.x), r = tc(m.z);
  if (m.fc !== c || m.fr !== r) { if (m.fc != null) addRibbon(m.fc, m.fr, m.def.ribbon * (G.rg ? 1.3 : 1)); m.fc = c; m.fr = r; }
  m.reach = m.state === 'chase' ? 1 : 0;
  m.sndT -= dt; if (m.sndT <= 0) { m.sndT = m.state === 'chase' ? rnd(0.8, 1.4) : rnd(2, 3.5); const s = spatial(m.x, m.z, 22); if (s) { SFX.snip(s); if (Math.random() < 0.3) mapPing(m.x, m.z); } }
  dangerFrom(m, 8, 14);
}

/* ================================================================ Level 4: Teddy No-Eyes
 No eyes: he feels LIGHT. Whenever your flashlight is on (and he is close enough to feel it) he knows where you are.
 Very close, he smells you. Otherwise he wanders, or stomps to the last place he felt you. */
const feelRange = () => 22 + 8 * lvl('light');
function updateFeeler(m, dt) {
  const def = m.def, dist = dist2P(m);
  const lit = P.light && P.bat > 0 && !P.hidden && G.blackout <= 0;
  const feel = !P.hidden && ((lit && dist < feelRange()) || dist < def.smell);
  if (feel && m.state === 'wander') { sfxFor(m, 'growl'); if (lit) hint('feel4', 'He felt your light! Switch it OFF (F) and move away in the dark.', 3); else hint('smell4', 'He SMELLED you. Too close!', 2.2); }
  if (dist < def.smell + 2 && m.state === 'chase') { m.sniffT = (m.sniffT || 0) - dt; if (m.sniffT <= 0) { m.sniffT = 1.2; sfxFor(m, 'sniff'); } }
  hunt(m, dt, feel, {});
  if (G.state !== 'play') return;
  m.reach = m.state === 'chase' ? 1 : 0.3;
  // big heavy footsteps
  if (m.gait > 0.3) { m.stepT = (m.stepT || 0) - dt * m.gait; if (m.stepT <= 0) { m.stepT = 1.3; const s = spatial(m.x, m.z, 26); if (s) { SFX.hoof(s, true); if (Math.random() < 0.3) mapPing(m.x, m.z); } } }
  dangerFrom(m, 8, 16);
}

/* ================================================================ Level 5: Jack the Box-Ripper
 No body to walk with: a jack-in-the-box appears against a wall right beside you (or on your own toy chest) and plays
 "Pop Goes the Weasel" (traditional, public domain). On the POP he springs out and grabs whatever is in front of it. */
// the first line of the tune ("All around the mulberry bush, the monkey chased the weasel"), then POP
const WEASEL = [[523, 1], [523, 0.5], [587, 1], [587, 0.5], [659, 0.5], [784, 0.5], [659, 0.5], [523, 1], [392, 1], [523, 0.5], [523, 1], [587, 0.5], [659, 1.5]];
const WEASEL_LEN = WEASEL.reduce((a, n) => a + n[1], 0);
function jackSpots(m) {
  const out = [], pc = tc(P.x), pr = tc(P.z);
  for (let r = pr - 2; r <= pr + 2; r++) for (let c = pc - 2; c <= pc + 2; c++) {
    const ch = cellAt(c, r); if (!WALK(ch) || isDoor(ch)) continue;
    if (m.cellSet && !m.cellSet.has(c + ',' + r)) continue;
    DIRS.forEach(([dc, dr]) => {
      if (cellAt(c + dc, r + dr) !== '#') return;
      const x = wc(c) + dc * (C / 2 - 0.45), z = wc(r) + dr * (C / 2 - 0.45), d = Math.hypot(x - P.x, z - P.z);
      if (d > 1.3 && d < 3.4 && los(P.x, P.z, x, z)) out.push({ x, z, h: Math.atan2(-dc, -dr) });
    });
  }
  return out;
}
function updatePopper(m, dt) {
  const def = m.def, p = m.p;
  m.gait = 0;
  if (!m.state || m.state === 'wander' || m.state === 'chase') { m.state = 'wait'; m.t = rnd(3, 6); m.g.visible = false; }
  switch (m.state) {
    case 'wait': {
      m.g.visible = false; m.t -= dt;
      if (m.t <= 0) {
        let spot = null;
        if (P.hidden) { const h = P.hidden.pile; spot = { x: h.x, z: h.z, h: h.face, chest: h }; }
        else {
          const sp = jackSpots(m);
          // he likes to pop up right where you're heading
          const vx = P.vx, vz = P.vz, v = Math.hypot(vx, vz);
          if (sp.length && v > 0.5 && Math.random() < 0.65) { sp.sort((a, b) => ((b.x - P.x) * vx + (b.z - P.z) * vz) / Math.hypot(b.x - P.x, b.z - P.z) - ((a.x - P.x) * vx + (a.z - P.z) * vz) / Math.hypot(a.x - P.x, a.z - P.z)); spot = sp[0]; }
          else if (sp.length) spot = pick(sp);
        }
        if (!spot) { m.t = 1; break; }
        m.x = spot.x; m.z = spot.z; m.heading = spot.h; m.chest = spot.chest || null;
        m.state = 'song'; m.t = 0; m.g.visible = true; m.g.scale.setScalar(0.01); p.setPop(0);
        m.dur = clamp((3.7 - 0.9 * nightProg() - 0.6 * lvl('dodge')) * (G.rg ? 0.85 : 1), 2.2, 4);
        const s = spatial(m.x, m.z, 30) || { vol: 0.5, pan: 0 }, tempo = m.dur / WEASEL_LEN; let t = 0;
        WEASEL.forEach(([f, d]) => { SFX.boxNote(s, f, t); t += d * tempo; });
        mapPing(m.x, m.z);
        if (m.chest) msg('The music is coming from YOUR toy chest! Get out!', 2.2);
        else hint('song5', 'That music! A box against the wall... get AWAY from it before the POP!', 3);
      }
      break;
    }
    case 'song': {
      m.t += dt;
      m.g.scale.setScalar(Math.min(1, m.t / 0.25));
      p.crank.rotation.x = m.t * 9;
      p.setPop(0.04 + Math.max(0, Math.sin(m.t * 30)) * 0.03 * (m.t / m.dur));
      if (m.chest && m.chest.g) m.chest.shakeT = 0.1;
      if (m.t >= m.dur) {
        m.state = 'pop'; m.t = 0; const s = spatial(m.x, m.z, 30) || { vol: 0.6, pan: 0 }; SFX.pop(s); SFX.giggle(s);
        if (!m.chest) m.g.visible = true;
      }
      G.danger = Math.max(G.danger, clamp(1 - dist2P(m) / 6, 0.2, 0.9));
      if (dist2P(m) < 3.4 && !G.rg) G.warn = '♪ Pop goes the... ♪';
      break;
    }
    case 'pop': {
      m.t += dt; const k = Math.min(1, m.t / 0.12);
      p.setPop(k); p.jack.position.z = k * 1.1; p.jack.rotation.x = k * 0.7;
      // the grab: a circle in front of the box
      const gx = m.x + Math.sin(m.heading) * 1.5, gz = m.z + Math.cos(m.heading) * 1.5;
      if (m.t < 0.3) {
        if (P.hidden && m.chest && P.hidden.pile === m.chest) { caught(m); return; }
        if (!P.hidden && (Math.hypot(P.x - gx, P.z - gz) < 1.6 || dist2P(m) < 1.3)) { caught(m); return; }
      }
      if (m.t > 0.3 && !m.missed) { m.missed = true; adaptAdd('dodge', 0.12); hint('miss5', 'He missed! The next box comes faster...', 2.2); }
      if (m.t > 1.4) { m.state = 'sink'; m.t = 0.5; }
      break;
    }
    case 'sink': {
      m.t -= dt; p.setPop(Math.max(0, m.t / 0.5)); p.jack.position.z = 0; m.g.scale.setScalar(Math.max(0.01, m.t / 0.5));
      if (m.t <= 0) { m.state = 'wait'; m.missed = false; m.t = rnd(3.5, 6) * (G.rg ? 0.75 : 1) - 1.2 * nightProg(); m.g.visible = false; }
      break;
    }
  }
}

/* ================================================================ Level 6: Tinsel the Twisted (ceiling crawler)
 Crawls upside down along the ceiling toward any noise you make. When it is right above you, sparkles fall and a
 shadow spreads on the floor: step away before it drops. Your flashlight on it makes it scuttle off. */
function updatePouncer(m, dt) {
  const def = m.def, diff = G.diff || 1, dist = dist2P(m), b = m.bounds || cellBounds;
  m.cool = Math.max(0, (m.cool || 0) - dt);
  if (!m.state || m.state === 'wander' || m.state === 'chase') m.state = 'rafter';
  const hearR = !P.moving ? 0 : P.noise >= 15 ? 22 + 8 * lvl('sprint') : P.noise >= 7 ? 11 : 3 + 4 * lvl('sneak');
  if (!P.hidden && dist < hearR) { m.tx = P.x; m.tz = P.z; m.track = 4; }
  if (!P.hidden && P.light && P.bat > 0 && dist < 7) { m.tx = P.x; m.tz = P.z; m.track = Math.max(m.track || 0, 1); } // your light shows from above
  m.track = Math.max(0, (m.track || 0) - dt);
  const up = m.state === 'rafter' || m.state === 'flee' || m.state === 'aim';
  if (up && inBeam(m.x, WH - 0.6, m.z, 14) && m.state !== 'flee') {
    m.beam = (m.beam || 0) + dt;
    if (m.beam > 0.35 + 0.6 * lvl('light')) { m.state = 'flee'; m.t = 1.6; m.beam = 0; dropFx.g.visible = false; const s = spatial(m.x, m.z); if (s) SFX.screech(s); adaptAdd('light', 0.12); hint('beam6', 'The light! Tinsel scuttled away across the ceiling.', 2.5); }
  } else m.beam = 0;
  switch (m.state) {
    case 'rafter': {
      m.gait = 0;
      let tx = m.tx, tz = m.tz, sp = def.crawl * diff;
      if (!m.track || tx == null) { if (!m.wt || Math.hypot(m.wt[0] - m.x, m.wt[1] - m.z) < 0.5) { const c = pick(m.cells || floorCells); m.wt = [wc(c[0]), wc(c[1])]; } tx = m.wt[0]; tz = m.wt[1]; sp = 1.3; }
      const dx = tx - m.x, dz = tz - m.z, d = Math.hypot(dx, dz);
      if (d > 0.05) { const s = Math.min(d, sp * dt); m.x += dx / d * s; m.z += dz / d * s; face(m, dx, dz, dt, 4); m.gait = 2; }
      if (m.track && !P.hidden && dist < 1.3 && m.cool <= 0) { m.state = 'aim'; m.t = def.drop - 0.25 * lvl('hide'); m.dx = m.x; m.dz = m.z; SFX.creak({ vol: 0.9, pan: 0 }); hint('drop6', 'Sparkles are falling from the ceiling... MOVE!', 2.2); }
      m.creakT = (m.creakT || 2) - dt; if (m.creakT <= 0) { m.creakT = rnd(2.5, 5); const s = spatial(m.x, m.z, 20); if (s) { SFX.bells({ vol: s.vol * 0.8, pan: s.pan }); SFX.creak({ vol: s.vol * 0.5, pan: s.pan }); mapPing(m.x, m.z); } }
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
        if (!P.hidden && dist2P(m) < 1.6) { caught(m); return; }
        hint('miss6', 'It missed! Get away before it climbs back up.', 2.2); adaptAdd('dodge', 0.1);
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
      m.x += dx / d * 4.5 * dt; m.z += dz / d * 4.5 * dt; m.x = clamp(m.x, b.x0, b.x1); m.z = clamp(m.z, b.z0, b.z1); face(m, dx, dz, dt, 6); m.gait = 4;
      if (m.t <= 0) { m.state = 'rafter'; m.cool = 3; m.track = 0; }
      break;
    }
  }
  // upside down on the ceiling, or on the floor
  const ceil = m.state === 'rafter' || m.state === 'aim' || m.state === 'flee';
  const k = m.state === 'fall' ? m.t / 0.25 : m.state === 'climb' ? 1 - m.t / 0.8 : ceil ? 1 : 0;
  m.p.flip.rotation.z = Math.PI * k; m.p.flip.position.y = WH * k;
  if (ceil) G.danger = Math.max(G.danger, clamp(1 - dist / 9, 0, 0.8) * (m.track ? 1 : 0.5));
  else G.danger = Math.max(G.danger, clamp(1 - dist / 8, 0, 1));
}

/* ================================================================ Level 7: the Night-Mare (charger)
 wander -> (sees you) stalk -> (straight clear line, 6.5 to 20 m) windup: rocks faster and faster, aims, the aim LOCKS
 -> charge in a straight line, can't turn -> hits a wall: crash (stunned). Fair: stalking is slower than your walk. */
function updateCharger(m, dt) {
  const def = m.def, diff = G.diff || 1, see = canSee(m);
  const dist = dist2P(m);
  if (see) { m.seenX = P.x; m.seenZ = P.z; m.lost = 0; } else m.lost += dt;
  m.cool = Math.max(0, m.cool - dt);
  let tx = null, tz = null, pile = null;
  if (P.hidden && m.knowsHide) { pile = P.hidden.pile; tx = pile.x; tz = pile.z; }
  else if (see) { tx = P.x; tz = P.z; }
  if (m.state === 'chase') m.state = 'stalk';
  switch (m.state) {
    case 'wander': {
      if (followPath(m, def.wander * diff, dt)) newWander(m);
      m.gait = def.wander;
      if (tx !== null) { m.state = 'stalk'; m.path = null; sfxFor(m, 'neigh'); break; }
      if (P.noise >= 15 && dist < 12 + 10 * lvl('sprint')) { m.state = 'stalk'; m.lost = 1; m.seenX = P.x; m.seenZ = P.z; m.path = null; sfxFor(m, 'neigh'); break; }
      // it has learned to check the toy chests
      m.hayT = (m.hayT || rnd(8, 14)) - dt;
      if (m.hayT <= 0) {
        m.hayT = rnd(9, 15);
        if (Math.random() < lvl('hide')) {
          const hp = hideSpots.filter(h => { const d = Math.hypot(h.x - m.x, h.z - m.z); return d > 5 && d < 15 && clearLane(m.x, m.z, h.x, h.z, 0.45, 1.8); });
          if (hp.length) { const h = pick(hp); startWindup(m, h.x, h.z, h, 1.3); if (P.hidden && P.hidden.pile === h) msg('The Night-Mare is rocking at YOUR toy chest... get out!', 2.5); }
        }
      }
      break;
    }
    case 'stalk': {
      m.gait = def.stalk;
      if (tx === null) {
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
      if (m.t > 0.35 && (tx !== null || m.pile)) {
        let ax = m.pile ? m.pile.x : tx, az = m.pile ? m.pile.z : tz;
        if (!m.pile && !P.hidden) { const lead = 0.2 * lvl('dodge'); ax += P.vx * lead; az += P.vz * lead; }
        m.aim = Math.atan2(ax - m.x, az - m.z);
      }
      face(m, Math.sin(m.aim), Math.cos(m.aim), dt, 10);
      m.paw -= dt; if (m.paw <= 0) { m.paw = 0.22; const s = spatial(m.x, m.z); if (s) SFX.creak({ vol: s.vol * 0.6, pan: s.pan }); }
      if (!P.hidden && dist < def.reach + 0.3) { caught(m); break; }
      if (m.t <= 0) {
        m.state = 'charge'; m.run = 0; m.heading = m.aim; m.side = null;
        sfxFor(m, 'neigh');
        if (!m.pile) hint('charge7', 'HERE IT COMES! Sidestep!', 1.8);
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
        if (!P.hidden && dist2P(m) < def.reach - 0.1) { caught(m); return; }
        const along = (P.x - m.x) * dx + (P.z - m.z) * dz, side = (P.x - m.x) * dz - (P.z - m.z) * dx;
        if (m.side === null) m.side = along;
        if (m.side > 0 && along <= 0 && Math.abs(side) < 4 && !P.hidden) { m.side = -1; adaptAdd('dodge', 0.18); hint('dodge7', 'It thundered right past you! It can\'t turn while it charges.', 2.6); }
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
  m.sndT -= dt;
  if (m.sndT <= 0) { m.sndT = m.state === 'wander' ? rnd(2.5, 4.5) : rnd(1.2, 2); const s = spatial(m.x, m.z, 24); if (s) { SFX.creak({ vol: s.vol, pan: s.pan }); mapPing(m.x, m.z); } }
  if (m.gait > 0.5 && m.state !== 'charge') { m.stepT = (m.stepT || 0) - dt * m.gait; if (m.stepT <= 0) { m.stepT = 1.1; const s = spatial(m.x, m.z, 18); if (s) SFX.hoof(s); } }
  if (m.state === 'windup' || m.state === 'charge') G.danger = Math.max(G.danger, clamp(1 - dist / 22, 0.35, 1));
  else if (m.state === 'stalk') G.danger = Math.max(G.danger, clamp(1 - dist / 18, 0, 0.7));
  else G.danger = Math.max(G.danger, clamp(1 - dist / 10, 0, 0.5));
  if ((m.state === 'windup' || m.state === 'charge') && !m.pile && !G.rg) G.warn = m.state === 'windup' ? 'It\'s aiming...' : 'SIDESTEP!';
}
function startWindup(m, tx, tz, pile, time) {
  m.state = 'windup'; m.t = time; m.paw = 0; m.pile = pile || null; m.path = null;
  m.aim = Math.atan2(tx - m.x, tz - m.z);
  sfxFor(m, 'neigh');
  if (!pile) hint('windup7', `${m.def.short} is rocking faster and faster... get ready to sidestep!`, 2.5);
}
function crash(m, nx, nz) {
  const h = hideSpots.find(p => Math.hypot(p.x - nx, p.z - nz) < 2.3);
  m.state = 'crash'; m.t = m.def.stun * (h ? 1.3 : 1);
  const s = spatial(m.x, m.z, 30);
  SFX.crash(s || { vol: 0.4, pan: 0 });
  if (h) {
    h.shakeT = 0.6;
    if (P.hidden && P.hidden.pile === h) { caught(m); return; }
    hint('chest7', `${m.def.short} smashed into a toy chest and got stuck!`, 2.5);
  } else hint('crash7', `CRASH! ${m.def.short} hit the wall. Get away while it's dazed!`, 2.8);
  if (s) G.shake = Math.max(G.shake, s.vol * 1.2);
  mapPing(m.x, m.z);
}

/* ================================================================ Level 8: Pinch the Pickpocket (trickster)
 Throws sounds around the Workshop (bells, footsteps behind you, giggles, hammering). Even the map lies. Trust your
 eyes. Hold your flashlight on him and he vanishes for a while. */
const FAKES = ['bells', 'steps', 'giggle', 'creak', 'hammer', 'clack', 'snip'];
function fakeSound() {
  const a = rnd(0, 6.28), d = rnd(6, 20), x = P.x + Math.sin(a) * d, z = P.z + Math.cos(a) * d;
  const s = spatial(x, z, 30) || { vol: 0.25, pan: Math.sin(a), lp: 0 };
  const kind = pick(FAKES);
  if (kind === 'steps') { for (let i = 0; i < 3; i++) setTimeout(() => SFX.step(0.09), i * 450); } // your own footsteps, right behind you
  else if (kind === 'clack') { for (let i = 0; i < 4; i++) setTimeout(() => SFX.clack(s), i * 220); }
  else SFX[kind](s);
  if (Math.random() < 0.7) mapPing(x, z); // even the map lies
}
function updateTrickster(m, dt) {
  const see = canSee(m), dist = dist2P(m);
  if (m.state === 'gone') {
    m.t -= dt; m.g.visible = false;
    if (m.t <= 0) { const cells = m.cells || floorCells, far = cells.filter(([c, r]) => flowAt(c, r) >= 8); const [c, r] = pick(far.length ? far : cells); m.x = wc(c); m.z = wc(r); m.state = 'wander'; m.path = null; m.g.visible = true; }
    return;
  }
  if (inBeam(m.x, 1.2, m.z)) {
    m.beam = (m.beam || 0) + dt;
    if (m.beam > 0.9 + 1.0 * lvl('light')) { m.state = 'gone'; m.t = rnd(5, 8); m.beam = 0; sfxFor(m, 'giggle'); puff(m.x, m.z); adaptAdd('light', 0.15); hint('gone8', 'Pinch giggled and vanished in a puff of soot... he\'ll be back.', 2.5); return; }
  } else m.beam = Math.max(0, (m.beam || 0) - dt);
  hunt(m, dt, see, { onSpot: () => sfxFor(m, 'giggle') });
  if (G.state !== 'play') return;
  m.fakeT = (m.fakeT || rnd(3, 6)) - dt;
  if (m.fakeT <= 0) { m.fakeT = rnd(3.5, 7) * (G.rg ? 0.7 : 1); fakeSound(); }
  // he copies your footsteps, a beat late, when he is right behind you
  if (m.state === 'chase' && P.moving && dist < 11) { m.copyT = (m.copyT || 0) - dt; if (m.copyT <= 0) { m.copyT = 0.45; const s = spatial(m.x, m.z, 14); if (s) setTimeout(() => SFX.step(0.07 * s.vol + 0.03), 200); } }
  dangerFrom(m, 8, 14);
}

/* ================================================================ Level 9: the Midnight Express
 A toy train that can only drive on its track: the big Workshop floor (never into the rooms). It chases you when you
 are on (or right beside) the floor and it can see you; otherwise it does laps. Fast on the straights, slow on turns. */
function onTrack(m, c, r) {
  const ch = cellAt(c, r); if (!WALK(ch) || isDoor(ch)) return false;
  return m.cellSet ? m.cellSet.has(c + ',' + r) : inHall(c, r);
}
function pathOn(m, c0, r0, c1, r1) {
  const prev = new Int32Array(ROWS * COLS).fill(-2), q = [[c0, r0]]; prev[r0 * COLS + c0] = -1;
  for (let h = 0; h < q.length; h++) {
    const [c, r] = q[h]; if (c === c1 && r === r1) break;
    DIRS.forEach(([dc, dr]) => { const nc = c + dc, nr = r + dr; if (onTrack(m, nc, nr) && prev[nr * COLS + nc] === -2) { prev[nr * COLS + nc] = r * COLS + c; q.push([nc, nr]); } });
  }
  if (prev[r1 * COLS + c1] === -2) return null;
  const res = []; let k = r1 * COLS + c1;
  while (k >= 0) { res.push([k % COLS, Math.floor(k / COLS)]); k = prev[k]; }
  return res.reverse();
}
function trackCells(m) { return (m.cells || shopCells).filter(([c, r]) => onTrack(m, c, r)); }
function initTrain(m) {
  const cells = trackCells(m);
  let start = cells.filter(([c, r]) => !m.cells ? r === 9 && Math.abs(wc(c) - P.x) > 30 : true);
  if (!start.length) start = cells;
  const [c, r] = pick(start); m.x = wc(c); m.z = wc(r); m.heading = m.cells ? rnd(0, 6.28) : (wc(c) > P.x ? -Math.PI / 2 : Math.PI / 2);
  m.cars = []; m.extra = [];
  const n = m.cells ? 2 : 3;
  for (let i = 0; i < n; i++) { const g = carModel(); mon.add(g); m.cars.push({ g, x: m.x, z: m.z, h: m.heading }); m.extra.push(g); }
  m.trail = []; for (let i = 0; i < 60; i++) m.trail.push([m.x - Math.sin(m.heading) * i * 0.25, m.z - Math.cos(m.heading) * i * 0.25, m.heading]);
  m.state = 'wander'; m.path = null; m.slow = 0; m.repath = 0;
}
function updateTrain(m, dt) {
  const def = m.def, diff = G.diff || 1, dist = dist2P(m);
  if (!m.cars) initTrain(m);
  const pc = tc(P.x), pr = tc(P.z);
  let near = null;
  if (!P.hidden) { if (onTrack(m, pc, pr)) near = [pc, pr]; else { const n = DIRS.map(([dc, dr]) => [pc + dc, pr + dr]).find(([c, r]) => onTrack(m, c, r) && Math.hypot(wc(c) - P.x, wc(r) - P.z) < 2.4); if (n) near = n; } }
  const see = near && dist < 34 && los(m.x, m.z, P.x, P.z);
  m.repath -= dt;
  if (see) { if (m.state !== 'chase') { m.state = 'chase'; m.path = null; const s = spatial(m.x, m.z, 40); SFX.toot(s); mapPing(m.x, m.z); hint('toot9', 'WHOOO-WHOOO! It sees you on the floor. Dodge into a side room!', 3); } m.lost = 0; m.goal = near; }
  else m.lost += dt;
  if (m.state === 'chase' && m.lost > 2.5) { m.state = 'wander'; m.path = null; hint('lost9', 'It lost you. It goes back to its laps...', 2.2); }
  const [hc, hr] = [tc(m.x), tc(m.z)];
  if (m.state === 'chase' && m.goal && (m.repath <= 0 || !m.path)) { const p = onTrack(m, hc, hr) ? pathOn(m, hc, hr, m.goal[0], m.goal[1]) : null; if (p) { m.path = p; m.pi = p.length > 1 ? 1 : 0; } m.repath = 0.4; }
  if (!m.path || m.pi >= m.path.length) {
    if (m.state === 'chase' && m.goal) { /* reached where you were */ }
    const cells = trackCells(m).filter(([c, r]) => Math.abs(c - hc) + Math.abs(r - hr) > 6);
    const t = cells.length ? pick(cells) : null;
    m.path = t && onTrack(m, hc, hr) ? pathOn(m, hc, hr, t[0], t[1]) : null; m.pi = m.path && m.path.length > 1 ? 1 : 0;
    if (!m.path) { const [c, r] = navCell(m); m.x += (wc(c) - m.x) * Math.min(1, dt * 4); m.z += (wc(r) - m.z) * Math.min(1, dt * 4); }
  }
  m.slow = Math.max(0, m.slow - dt);
  const sp = (m.slow > 0 ? def.turn : def.speed) * diff * (m.state === 'chase' ? 1 : 0.65);
  m.gait = 0;
  if (m.path && m.pi < m.path.length) {
    const [c, r] = m.path[m.pi], tx = wc(c), tz = wc(r), dx = tx - m.x, dz = tz - m.z, d = Math.hypot(dx, dz);
    if (d > 0.01) {
      let da = Math.atan2(dx, dz) - m.heading; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
      if (Math.abs(da) > 0.6 && d > 0.4) m.slow = 0.5;
      m.heading += da * Math.min(1, dt * 7);
      const s = Math.min(d, sp * dt); m.x += dx / d * s; m.z += dz / d * s; m.gait = sp;
    }
    if (d < 0.15) m.pi++;
  }
  // the cars follow the engine's trail
  const l0 = m.trail[0];
  if (Math.hypot(m.x - l0[0], m.z - l0[1]) > 0.25) { m.trail.unshift([m.x, m.z, m.heading]); if (m.trail.length > 80) m.trail.pop(); }
  m.cars.forEach((car, i) => {
    const want = (i + 1) * 3.3; let acc = Math.hypot(m.x - m.trail[0][0], m.z - m.trail[0][1]), k = 0;
    while (k < m.trail.length - 1 && acc < want) { acc += Math.hypot(m.trail[k][0] - m.trail[k + 1][0], m.trail[k][1] - m.trail[k + 1][1]); k++; }
    const p = m.trail[k], q = m.trail[Math.max(0, k - 3)];
    car.x = p[0]; car.z = p[1]; car.h = Math.atan2(q[0] - p[0], q[1] - p[1]) || p[2];
    car.g.position.set(car.x, 0, car.z); car.g.rotation.y = car.h;
    car.g.userData.wheels.forEach(w => { w.rotation.x += dt * m.gait * 3; });
  });
  // the engine and every car can hit you
  if (!P.hidden) {
    const hit = [{ x: m.x, z: m.z, h: m.heading, len: 2.0 }].concat(m.cars.map(c => ({ x: c.x, z: c.z, h: c.h, len: 1.45 }))).some(o => {
      const dx = P.x - o.x, dz = P.z - o.z, along = dx * Math.sin(o.h) + dz * Math.cos(o.h), side = dx * Math.cos(o.h) - dz * Math.sin(o.h);
      return Math.abs(along) < o.len && Math.abs(side) < 0.85 + PR;
    });
    if (hit && m.gait > 0.5) { caught(m); return; }
  }
  // chuff-chuff, faster the faster it goes
  if (m.gait > 0.3) { m.stepT = (m.stepT || 0) - dt * m.gait; if (m.stepT <= 0) { m.stepT = 1.6; const s = spatial(m.x, m.z, 32); if (s) { SFX.chuff(s); if (Math.random() < 0.2) mapPing(m.x, m.z); } } }
  G.danger = Math.max(G.danger, clamp(1 - dist / (m.state === 'chase' ? 24 : 12), 0, 1) * (m.state === 'chase' ? 1 : 0.5));
}

/* ================================================================ Level 10: Sooty the Chimney Elf
 Walks straight through walls (puffs of ash where he comes through), always toward you, slower than your walk. Every
 so often he goes up a chimney and drops down right where you are: ash falls and a shadow spreads first. Your
 flashlight makes him back off, coughing. */
function updateChimney(m, dt) {
  const def = m.def, diff = G.diff || 1, dist = dist2P(m), b = m.bounds || cellBounds;
  if (m.upT == null) m.upT = rnd(10, 15);
  if (m.state === 'chase') m.state = 'wander';
  m.ashT = (m.ashT || 0) - dt;
  switch (m.state) {
    case 'wander': {
      if (inBeam(m.x, 1.2, m.z, 16)) { m.beam = (m.beam || 0) + dt; if (m.beam > 0.6 + 0.6 * lvl('light')) { m.state = 'retreat'; m.t = 2.5; m.beam = 0; sfxFor(m, 'cough'); adaptAdd('light', 0.12); hint('beam10', 'Your light made him back off, coughing!', 2.4); break; } } else m.beam = 0;
      let tx, tz;
      if (!P.hidden) { tx = P.x; tz = P.z; }
      else { if (!m.wt || Math.hypot(m.wt[0] - m.x, m.wt[1] - m.z) < 0.6) { const c = pick(m.cells || floorCells); m.wt = [wc(c[0]), wc(c[1])]; } tx = m.wt[0]; tz = m.wt[1]; }
      const dx = tx - m.x, dz = tz - m.z, d = Math.hypot(dx, dz), sp = def.speed * diff * (1 + 0.15 * nightProg());
      if (d > 0.05) { const s = Math.min(d, sp * dt); m.x = clamp(m.x + dx / d * s, b.x0, b.x1); m.z = clamp(m.z + dz / d * s, b.z0, b.z1); face(m, dx, dz, dt, 5); }
      m.gait = sp;
      if (!WALK(cellAt(tc(m.x), tc(m.z))) && m.ashT <= 0) { m.ashT = 0.35; puff(m.x, m.z, 'rgba(60,55,50,0.85)'); if (dist < 16) { const s = spatial(m.x, m.z, 16); if (s) SFX.crackle(s); } }
      if (!P.hidden && dist < def.reach) { caught(m); return; }
      m.upT -= dt;
      if (m.upT <= 0 && !P.hidden && dist > 4) { m.state = 'up'; m.t = 0.7; sfxFor(m, 'whoosh'); }
      break;
    }
    case 'retreat': {
      m.t -= dt; const dx = m.x - P.x, dz = m.z - P.z, d = Math.hypot(dx, dz) || 1;
      m.x = clamp(m.x + dx / d * 3 * dt, b.x0, b.x1); m.z = clamp(m.z + dz / d * 3 * dt, b.z0, b.z1); face(m, -dx, -dz, dt, 6); m.gait = 3;
      m.sndT -= dt; if (m.sndT <= 0) { m.sndT = 0.9; sfxFor(m, 'cough'); }
      if (m.t <= 0) m.state = 'wander';
      break;
    }
    case 'up': {
      m.t -= dt; m.gait = 0; m.y = (1 - Math.max(0, m.t) / 0.7) * WH;
      if (m.t <= 0) { m.g.visible = false; m.state = 'hang'; m.t = rnd(1.0, 2.2); }
      break;
    }
    case 'hang': {
      m.t -= dt;
      if (m.t <= 0) {
        if (P.hidden) { const c = pick(m.cells || floorCells); m.dx = wc(c[0]); m.dz = wc(c[1]); }
        else { const lead = 0.25 * lvl('dodge'); m.dx = P.x + P.vx * lead; m.dz = P.z + P.vz * lead; if (blocked(m.dx, m.dz, 0.3)) { m.dx = P.x; m.dz = P.z; } }
        m.state = 'aim'; m.t = def.drop * (G.rg ? 0.85 : 1); m.td = m.t;
        if (!P.hidden) { SFX.whoosh({ vol: 0.6, pan: 0 }); hint('drop10', 'Ash is falling... he\'s coming down the chimney! MOVE!', 2.4); }
      }
      break;
    }
    case 'aim': {
      m.t -= dt; showDrop(m.dx, m.dz, 1 - m.t / m.td, dt, true);
      if (m.t <= 0) { m.x = m.dx; m.z = m.dz; m.g.visible = true; m.state = 'fall'; m.t = 0.25; }
      break;
    }
    case 'fall': {
      m.t -= dt; m.y = WH * Math.max(0, m.t) / 0.25; showDrop(m.dx, m.dz, 1, dt, true);
      if (m.t <= 0) {
        m.y = 0; dropFx.g.visible = false; puff(m.x, m.z, 'rgba(60,55,50,0.85)');
        SFX.crash({ vol: 0.6, pan: 0 }); G.shake = Math.max(G.shake, 0.8);
        if (!P.hidden && dist2P(m) < 1.5) { caught(m); return; }
        if (!P.hidden) { hint('miss10', 'He missed you! Keep moving.', 2); adaptAdd('dodge', 0.1); }
        m.state = 'stun'; m.t = 1.2; m.upT = rnd(14, 20) / (1 + 0.4 * nightProg());
      }
      break;
    }
    case 'stun': { m.gait = 0; m.t -= dt; if (m.t <= 0) m.state = 'wander'; break; }
  }
  if (m.state !== 'up' && m.state !== 'hang' && m.state !== 'aim' && m.state !== 'fall') m.y = 0;
  if (m.gait > 0.3 && m.state === 'wander') { m.stepT = (m.stepT || 0) - dt * m.gait; if (m.stepT <= 0) { m.stepT = 1.0; const s = spatial(m.x, m.z, 20); if (s) { SFX.step(0.06 * s.vol + 0.01); if (Math.random() < 0.2) { SFX.cough(s); mapPing(m.x, m.z); } } } }
  G.danger = Math.max(G.danger, m.state === 'aim' ? 0.9 : clamp(1 - dist / 12, 0, 0.9));
  if (m.state === 'aim' && !P.hidden && !G.rg) G.warn = 'Look out above!';
}

/* ================================================================ Level 11: Clang the Cymbal Monkey
 Chases what it sees. Every CLANG rattles your head if you are close: half speed and no running for a moment. */
function clangNow(m) {
  m.p.clap = 1; const s = spatial(m.x, m.z, 45); if (s) { SFX.cymbal(s); mapPing(m.x, m.z); }
  const d = dist2P(m);
  if (!P.hidden && d < 10 && (d < 5 || los(m.x, m.z, P.x, P.z))) {
    P.daze = (1.2 + (G.rg ? 0.3 : 0)) * (1 - d / 20); G.shake = Math.max(G.shake, 0.4 + (1 - d / 10));
    hint('daze11', 'CLANG! Your head is ringing. You can\'t run for a moment!', 2.6);
  }
}
function updateClanger(m, dt) {
  hunt(m, dt, canSee(m), { onSpot: () => { clangNow(m); m.clangT = rnd(5, 9); } });
  if (G.state !== 'play') return;
  m.clangT = (m.clangT == null ? rnd(6, 10) : m.clangT) - dt;
  if (m.clangT <= 0) { clangNow(m); m.clangT = (m.state === 'chase' ? rnd(5, 9) : rnd(9, 14)) * (G.rg ? 0.8 : 1); }
  // the whirr of its wind-up key
  if (m.gait > 0.3) { m.stepT = (m.stepT || 0) - dt * m.gait; if (m.stepT <= 0) { m.stepT = 0.8; const s = spatial(m.x, m.z, 16); if (s) tone(rnd(1800, 2200), 0.05, { type: 'square', vol: 0.04 * s.vol, pan: s.pan, lp: 4000 }); } }
  dangerFrom(m, 8, 14);
}

/* ================================================================ Level 12: Grimble, the Last Elf (gazer)
 While Grimble is on your screen, his stare makes your heartbeat climb. Halfway through the job he grows HUGE:
 slower, but his stare reaches across the whole Workshop, and he smashes workbenches. Crouch behind a workbench
 to hide from his stare. */
function behindBench(m, hy) {
  if (P.crouch < 0.5) return false;
  const d = Math.hypot(m.x - P.x, m.z - P.z), n = Math.ceil(d / 0.3);
  for (let i = 1; i < n; i++) { const t = i / n; if (cellAt(tc(P.x + (m.x - P.x) * t), tc(P.z + (m.z - P.z) * t)) === 'w' && t * d < 4) return true; }
  void hy; return false;
}
function updateGazer(m, dt) {
  const def = m.def, diff = G.diff || 1, dist = dist2P(m);
  const base = m.base || (m.base = m.g.scale.x);
  if (m.growT > 0) { m.growT -= dt; const k = 1 - Math.max(0, m.growT) / 3; m.g.scale.setScalar(base + (2.6 - base) * k); G.shake = Math.max(G.shake, 0.5); }
  const sc = m.g.scale.x / base, big = sc > 1.6;
  const speed = (big ? 1.0 : def.speed) * diff;
  m.gait = speed;
  if (P.hidden && m.knowsHide) digOut(m, dt, speed);
  else if (!P.hidden && dist < 34) { stepFlow(m, speed, dt); m.path = null; }
  else if (followPath(m, speed, dt)) newWander(m);
  if (G.state !== 'play') return;
  const hy = 1.36 * sc;
  const gazing = !P.hidden && dist < (big ? 40 : 22) && G.blackout <= 0 && onScreen(m.x, Math.min(hy, WH - 0.3), m.z) && !behindBench(m, hy);
  if (gazing) {
    m.gazeT = (m.gazeT || 0) + dt; G.gazing = true;
    G.heart = Math.min(100, G.heart + dt * (def.gaze + 10 * lvl('stare')) * (G.rg ? 1.2 : 1) * (dist < 8 ? 1.4 : 1));
    adaptAdd('stare', dt / 45);
    const want = Math.atan2(-(m.x - P.x), -(m.z - P.z));
    let d = want - P.yaw; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
    P.yaw += clamp(d, -1, 1) * dt * 1.2;
    hint('gaze12', 'Don\'t look at him! Turn AWAY before your heart gives out!', 2.8);
    if (m.gazeT > 0.3 && !m.sang) { m.sang = true; sfxFor(m, 'hammer'); }
  } else { m.gazeT = 0; m.sang = false; }
  if (G.heart >= 100) { msg('Your heart gave out...', 2); caught(m); return; }
  if (!P.hidden && dist < def.reach * sc * 0.8) { caught(m); return; }
  // huge: he flattens any workbench in his way (never the jammed ones, and never all of them)
  if (big) {
    const alive = benches.filter(b => !b.dead && b.c < SHOP_COLS);
    const b = alive.length > 6 && alive.find(b => Math.hypot(b.x - m.x, b.z - m.z) < 2.2 && !(G.goal && G.goal.jams && G.goal.jams.some(j => j.b === b)));
    if (b) { b.dead = true; b.g.scale.y = 0.25; b.g.rotation.z = 0.3; grid[b.r][b.c] = '.'; const s = spatial(b.x, b.z, 30); SFX.crash(s || { vol: 0.4, pan: 0 }); if (s) G.shake = Math.max(G.shake, s.vol); mapPing(b.x, b.z); }
    m.stepT = (m.stepT || 0) - dt; if (m.stepT <= 0) { m.stepT = 0.9; const s = spatial(m.x, m.z, 34); if (s) { SFX.hoof(s, true); G.shake = Math.max(G.shake, s.vol * 0.5); } }
  }
  m.sndT = (m.sndT || rnd(2, 4)) - dt; if (m.sndT <= 0) { m.sndT = rnd(3, 5); const s = spatial(m.x, m.z, 30); if (s) { SFX.hammer(s); mapPing(m.x, m.z); } }
  G.danger = Math.max(G.danger, clamp(1 - dist / 14, 0, 0.8), G.heart / 100);
}

/* ================================================================ Level 13: Sanity Claws
 He checks his list: freeze! If you're moving when he finishes reading, he knows exactly where you are and rushes you.
 His laugh gets louder the closer he is, his claws scrape along the walls (and leave marks), and he gets crazier as
 the night goes on: faster, reads more often, and from 2 AM he vanishes and comes out of the doorways. */
const crazy = () => 1 + 0.25 * nightProg() + (G.rg ? 0.15 : 0);
const scratches = [];
let scratchMat = null;
function addScratch(x, z, ry) {
  if (!scratchMat) { const { c, x: g } = cv(128, 128); g.strokeStyle = 'rgba(15,5,2,.9)'; g.lineWidth = 5; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(24 + k * 24, 10); g.quadraticCurveTo(40 + k * 24, 64, 30 + k * 24, 118); g.stroke(); } scratchMat = new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }); }
  const s = M(new T.PlaneGeometry(1.0, 1.0), scratchMat, x, rnd(1.4, 2.4), z, lvlGroup); s.rotation.y = ry; s.rotation.z = rnd(-0.3, 0.3);
  scratches.push(s); if (scratches.length > 40) lvlGroup.remove(scratches.shift());
}
function wallBeside(m) {
  const c = tc(m.x), r = tc(m.z);
  for (const [dc, dr] of DIRS) {
    if (cellAt(c + dc, r + dr) !== '#') continue;
    const fx = dc ? wc(c) + dc * C / 2 : m.x, fz = dr ? wc(r) + dr * C / 2 : m.z;
    if (Math.hypot(fx - m.x, fz - m.z) < 1.2) return { x: fx - dc * 0.02, z: fz - dr * 0.02, ry: Math.atan2(-dc, -dr) };
  }
  return null;
}
function clawsSounds(m, dt) {
  const dist = dist2P(m);
  m.laughT = (m.laughT == null ? rnd(2, 4) : m.laughT) - dt;
  if (m.laughT <= 0) {
    m.laughT = rnd(4, 6) / Math.sqrt(crazy());
    const v = Math.pow(clamp(1 - dist / 45, 0, 1), 1.4);
    if (v > 0.02) { SFX.hoho(Math.max(0.05, v)); mapPing(m.x, m.z); }
  }
  m.scrT = (m.scrT || 0) - dt;
  if (m.gait > 0.5 && m.scrT <= 0) {
    m.scrT = rnd(1.0, 2.0);
    const w = wallBeside(m); if (w) { const s = spatial(m.x, m.z, 26); if (s) { SFX.scrape(s); SFX.screech({ vol: s.vol * 0.35, pan: s.pan }); } addScratch(w.x, w.z, w.ry); }
  }
}
function updateClaws(m, dt) {
  if (m.runner) { updateClawsRunner(m, dt); return; }
  const def = m.def, k = crazy(), dist = dist2P(m);
  if (m.listT == null) { m.listT = rnd(7, 10); m.tpT = rnd(10, 16); }
  if (m.p.list) m.p.list.visible = m.state === 'list';
  m.blindT = Math.max(0, (m.blindT || 0) - dt);
  if (m.state === 'freeze') { // 6 AM: the big doors burst open and he just... grins at you
    m.gait = 0; m.t -= dt; face(m, P.x - m.x, P.z - m.z, dt, 4);
    if (m.t <= 0) { m.state = 'chase'; m.lost = 0; m.seenX = P.x; m.seenZ = P.z; SFX.hoho(1); }
    G.danger = Math.max(G.danger, 0.5); return;
  }
  if (m.state === 'vanish') {
    m.t -= dt; m.g.visible = false; m.gait = 0;
    if (m.t <= 0) { m.x = m.door[0]; m.z = m.door[1]; m.g.visible = true; m.state = 'chase'; m.seenX = P.x; m.seenZ = P.z; m.lost = 0.3; m.path = null; const s = spatial(m.x, m.z, 40); SFX.hoho(s ? Math.max(0.3, s.vol) : 0.3); puff(m.x, m.z, 'rgba(120,20,20,0.8)'); }
    return;
  }
  if (m.state === 'list') {
    m.gait = 0; m.t -= dt;
    if (m.t < 0.45 && P.moving && !P.hidden) m.moved = true;
    if (!G.rg || dist < 20) G.warn = 'He\'s checking his list... FREEZE!';
    G.danger = Math.max(G.danger, clamp(1 - dist / 20, 0.3, 0.8));
    if (m.t <= 0) {
      if (m.moved) { m.state = 'rush'; m.t = 4; m.path = null; adaptAdd('freeze', 0.15); msg('"NAUGHTY!"', 1.8); SFX.hoho(1); flashRed(0.35); G.shake = Math.max(G.shake, 0.6); mapPing(m.x, m.z); hint('naughty13', 'You moved while he was reading. Now he knows EXACTLY where you are. RUN!', 3); }
      else { m.state = 'wander'; m.path = null; m.blindT = 2.2; hint('nice13', '"...nice." He tucks the list away. Freeze every time he reads it!', 3); const s = spatial(m.x, m.z, 30); if (s) SFX.growl(s); }
      m.moved = false;
    }
    return;
  }
  if (m.state === 'rush') {
    m.t -= dt; const sp = Math.min(5.2, def.rush * k * (G.diff || 1));
    m.gait = sp; m.seenX = P.x; m.seenZ = P.z; m.lost = 0;
    if (P.hidden) { m.knowsHide = true; digOut(m, dt, sp); } else stepFlow(m, sp, dt);
    if (G.state !== 'play') return;
    if (!P.hidden && dist < def.reach) { caught(m); return; }
    if (m.t <= 0) m.state = 'chase';
  } else {
    hunt(m, dt, m.blindT > 0 ? false : canSee(m), { chase: def.chase * Math.sqrt(k), wander: def.wander * k, onSpot: () => { const s = spatial(m.x, m.z, 40); SFX.hoho(s ? Math.max(0.4, s.vol) : 0.4); } });
    if (G.state !== 'play') return;
    m.listT -= dt;
    if (m.listT <= 0 && !G.doorsOpen) {
      m.listT = rnd(9, 13) / k; m.state = 'list'; m.t = 1.6 / Math.sqrt(k) + 0.2; m.moved = false; m.path = null;
      const s = spatial(m.x, m.z, 45); SFX.rustle(); if (s) SFX.growl(s);
      hint('list13', 'He stopped. He\'s CHECKING HIS LIST... don\'t move!', 2.6);
    }
    if (G.time >= HOUR * 2 && m.state === 'wander' && !G.doorsOpen) {
      m.tpT -= dt;
      if (m.tpT <= 0) { m.tpT = rnd(22, 32) / k; if (dist > 12) clawsTeleport(m); }
    }
  }
  clawsSounds(m, dt);
  dangerFrom(m, 10, 18);
}
function clawsTeleport(m) {
  const spots = PEEK_SPOTS.filter(([c, r]) => { const d = Math.hypot(wc(c) - P.x, wc(r) - P.z); return c < SHOP_COLS && d > 7 && d < 18; });
  if (!spots.length) return;
  const [c, r] = pick(spots); m.door = [wc(c), wc(r)]; m.state = 'vanish'; m.t = 2.0; puff(m.x, m.z, 'rgba(120,20,20,0.8)');
  peek.g.position.set(wc(c), 3.2, wc(r)); peek.t = 2.3;
  hint('tp13', 'He vanished... two red eyes in a doorway. He comes out of the doors now!', 3);
}
// on the Long Runway: he always knows where you are
function updateClawsRunner(m, dt) {
  const def = m.def, diff = G.diff || 1, dist = dist2P(m);
  m.seenX = P.x; m.seenZ = P.z; m.lost = 0; m.knowsHide = true;
  if (m.state === 'roar') {
    m.t -= dt; m.gait = 0; face(m, P.x - m.x, P.z - m.z, dt, 5);
    if (m.t <= 0) { m.state = 'chase'; SFX.hoho(1); }
    G.danger = Math.max(G.danger, 0.6); return;
  }
  m.state = 'chase';
  const sp = def.chase * diff; m.gait = sp;
  if (P.hidden) digOut(m, dt, sp); else stepFlow(m, sp, dt);
  if (G.state !== 'play') return;
  if (!P.hidden && dist < def.reach) { caught(m); return; }
  clawsSounds(m, dt);
  dangerFrom(m, 16, 16);
}

/* ================================================================ Mrs. Claws (the kitchen)
 Hunts what she sees. Walking (not sneaking) past a pot rack rattles the pots and tells her where you are. Once the
 oven timer is set she always knows where you are. */
function updateBaker(m, dt) {
  if (m.out) { m.gait = 0; m.state = 'out'; m.g.rotation.x += (-1.45 - m.g.rotation.x) * Math.min(1, dt * 6); return; }
  const K = G.kitchen, timer = K && K.phase === 'timer';
  if (timer && P.hidden) m.knowsHide = true;
  hunt(m, dt, timer || canSee(m), { chase: timer ? 3.25 : m.def.chase, onSpot: () => { const s = spatial(m.x, m.z, 30); if (s) SFX.giggle(s); say([{ text: pick(['There you are, dearie!', 'Come here, my little gingerbread!', 'You look good enough to EAT.']), dur: 2.2, who: 'Mrs. Claws' }]); } });
  if (G.state !== 'play') return;
  m.potCool = Math.max(0, (m.potCool || 0) - dt);
  if (!P.hidden && P.noise >= 7 && m.potCool <= 0) {
    const rk = potRacks.find(r => Math.hypot(r.x - P.x, r.z - P.z) < 2.6);
    if (rk) { m.potCool = 2.5; SFX.rattle({ vol: 1, pan: 0 }); SFX.clack({ vol: 1, pan: 0 }); alertTo(m); hint('pots14', 'CLATTER! The pots rattled and she heard it. Sneak (C) past the pot racks!', 3); }
  }
  m.sndT -= dt; if (m.sndT <= 0) { m.sndT = rnd(4, 7); const s = spatial(m.x, m.z, 26); if (s) { SFX.hum(s); mapPing(m.x, m.z); } }
  dangerFrom(m, 8, 14);
}

/* ================================================================ jobs: the task levels (and Mrs. Claws' oven)
 wrap: carry 5 presents to the Wrapping Room · stash: find Pinch's 4 sacks · tickets: 6 golden tickets on the floor
 parts: 5 toy parts · line: fix 8 jammed workbenches · oven: 5 ingredients, into the oven, set the timer, survive. */
const WRAP_ROOM = { c: [16, 21], r: [1, 5] };
const inWrapRoom = () => { const c = tc(P.x), r = tc(P.z); return c >= WRAP_ROOM.c[0] && c <= WRAP_ROOM.c[1] && r >= WRAP_ROOM.r[0] && r <= WRAP_ROOM.r[1]; };
const GOALS = {
  wrap: { need: 5, item: 'present', icon: '🎁' }, stash: { need: 4, item: 'sack', icon: '💰' }, tickets: { need: 6, item: 'ticket', icon: '🎫' },
  parts: { need: 5, item: 'part', icon: '⚙️' }, line: { need: 8, rgNeed: 10, icon: '🔧' }, oven: { need: 5, item: 'ingredient', icon: '🍪' },
};
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
function itemModel(kind, i) {
  const g = new T.Group();
  if (kind === 'present') { const col = pick(TOYC); M(BOX(0.5, 0.4, 0.5), L(col), 0, 0.2, 0, g); M(BOX(0.52, 0.42, 0.08), L(0xd8b030), 0, 0.2, 0, g); M(BOX(0.08, 0.42, 0.52), L(0xd8b030), 0, 0.2, 0, g); g.add(at(glowSprite('rgba(255,220,120,0.6)', 1.4), 0, 0.3, 0)); }
  else if (kind === 'sack') { const s = M(SPH(0.32, 10, 8), L(0x6a5a3a), 0, 0.32, 0, g); s.scale.set(1, 1.2, 0.9); M(CYL(0.08, 0.14, 0.15, 8), L(0x5a4a2a), 0, 0.72, 0, g); g.add(at(glowSprite('rgba(120,255,170,0.6)', 1.3), 0, 0.5, 0)); }
  else if (kind === 'ticket') { const t = M(BOX(0.4, 0.02, 0.22), BM(0xf0c040), 0, 0.5, 0, g); t.rotation.x = 1.2; g.add(at(glowSprite('rgba(255,210,80,0.8)', 1.1), 0, 0.5, 0)); }
  else if (kind === 'part') { const k = i % 3; if (k === 0) { const w = M(CYL(0.2, 0.2, 0.08, 10), L(0xc9a24c), 0, 0.45, 0, g); w.rotation.x = Math.PI / 2; } else if (k === 1) M(new T.TorusGeometry(0.16, 0.05, 6, 12), L(0xa0a0a8), 0, 0.45, 0, g); else { M(CYL(0.03, 0.03, 0.4, 6), L(0xc9a24c), 0, 0.45, 0, g); for (const s of [-1, 1]) M(new T.TorusGeometry(0.08, 0.025, 4, 10), L(0xc9a24c), s * 0.1, 0.62, 0, g); } g.add(at(glowSprite('rgba(200,220,255,0.7)', 1.1), 0, 0.45, 0)); }
  else { // ingredients: flour, eggs, sugar, butter, a jar of ginger
    const k = i % 5;
    if (k === 0) { const s = M(BOX(0.4, 0.5, 0.25), L(0xefe8da), 0, 0.25, 0, g); s.rotation.y = 0.3; }
    else if (k === 1) for (let e = 0; e < 3; e++) M(SPH(0.09, 8, 6), L(0xf0e0c0), (e - 1) * 0.18, 0.1, 0, g).scale.y = 1.25;
    else if (k === 2) M(BOX(0.3, 0.35, 0.3), L(0xe8e8f0), 0, 0.18, 0, g);
    else if (k === 3) M(BOX(0.35, 0.15, 0.2), L(0xf0d060), 0, 0.08, 0, g);
    else { M(CYL(0.13, 0.13, 0.3, 10), L(0x8a5a2a), 0, 0.15, 0, g); M(CYL(0.14, 0.14, 0.06, 10), L(0xd11a2a), 0, 0.32, 0, g); }
    g.add(at(glowSprite('rgba(255,200,120,0.6)', 1.2), 0, 0.3, 0));
  }
  return g;
}
function goalCells(type) {
  const ok = ([c, r]) => !isDoor(grid[r][c]) && Math.hypot(wc(c) - P.x, wc(r) - P.z) > 8 && flowAt(c, r) >= 3;
  if (type === 'tickets') return floorCells.filter(([c, r]) => inHall(c, r) && ok([c, r]));
  if (type === 'wrap') return floorCells.filter(([c, r]) => !(c >= WRAP_ROOM.c[0] && c <= WRAP_ROOM.c[1] && r >= WRAP_ROOM.r[0] && r <= WRAP_ROOM.r[1]) && ok([c, r]));
  return floorCells.filter(ok);
}
function placeItems(kind, n, cells) {
  const items = [], spread = cells.slice();
  for (let i = 0; i < n && spread.length; i++) {
    // spread them out: pick the free cell furthest from the ones already placed (with some luck)
    let best = null, bd = -1;
    for (let k = 0; k < 14; k++) { const c = pick(spread); const d = items.length ? Math.min(...items.map(it => Math.hypot(it.c - c[0], it.r - c[1]))) : 99; if (d > bd) { bd = d; best = c; } }
    spread.splice(spread.indexOf(best), 1);
    const g = itemModel(kind, i), x = wc(best[0]) + rnd(-0.6, 0.6), z = wc(best[1]) + rnd(-0.6, 0.6);
    g.position.set(x, 0, z); lvlGroup.add(g);
    items.push({ kind, g, x, z, c: best[0], r: best[1], t: rnd(0, 6) });
  }
  return items;
}
// the present you are carrying, held low in front of you
let carryView = null;
function showCarry(on) {
  if (!carryView) { carryView = itemModel('present', 0); carryView.children.forEach(ch => { if (ch.isSprite) ch.visible = false; }); carryView.position.set(0, -0.55, -0.75); carryView.rotation.y = 0.4; carryView.scale.setScalar(0.9); camera.add(carryView); }
  carryView.visible = on;
}
function startGoal(type) {
  const def = GOALS[type];
  const Gl = G.goal = { type, got: 0, need: G.rg && def.rgNeed ? def.rgNeed : def.need, items: [], carry: null, jams: [], jamT: 3 };
  if (def.item && type !== 'oven') Gl.items = placeItems(def.item, Gl.need, goalCells(type));
  if (type === 'stash') { P.bat = 35; G.batteries.slice(2).forEach(b => scene.remove(b.g)); G.batteries.length = Math.min(2, G.batteries.length); }
  $('obj').classList.remove('hide');
}
function goalText() {
  const Gl = G.goal; if (!Gl) return '';
  const d = GOALS[Gl.type], n = `<b>${Gl.got} / ${Gl.need}</b>`;
  switch (Gl.type) {
    case 'wrap': return Gl.carry ? `${d.icon} Carry it to the <b>WRAPPING ROOM</b> and press E · wrapped ${n}` : `${d.icon} Find the glowing presents · wrapped ${n}`;
    case 'stash': return `${d.icon} Pinch's sacks found: ${n}`;
    case 'tickets': return `${d.icon} Golden tickets: ${n}`;
    case 'parts': return `${d.icon} Toy parts: ${n}`;
    case 'line': return `${d.icon} Jams fixed: ${n}${Gl.jams.length ? ' · a workbench is flashing RED' : ''}`;
    default: return '';
  }
}
function updateGoal(dt) {
  const Gl = G.goal; if (!Gl || G.kitchen) return;
  Gl.items.forEach(it => { it.t += dt; it.g.position.y = Math.sin(it.t * 2) * 0.05; it.g.rotation.y = it.t * 0.6; });
  // walk over sacks, tickets and parts to pick them up
  if (!P.hidden && Gl.type !== 'wrap') {
    for (let i = Gl.items.length - 1; i >= 0; i--) {
      const it = Gl.items[i];
      if (Math.hypot(it.x - P.x, it.z - P.z) < 1.1) {
        lvlGroup.remove(it.g); Gl.items.splice(i, 1); Gl.got++; SFX.pickup();
        if (Gl.type === 'stash') { P.bat = Math.min(100, P.bat + 25); msg(`💰 Your things! Battery +25% (${Gl.got}/${Gl.need})`, 2); }
        else msg(`${GOALS[Gl.type].icon} ${Gl.got} / ${Gl.need}`, 1.5);
      }
    }
  }
  if (Gl.type === 'line') updateJams(dt);
  $('obj').innerHTML = goalText();
  if (Gl.got >= Gl.need && G.state === 'play') { G.goalDone = true; dawn(); }
}
// Grimble's toy line: a workbench jams (flashing red, beeping); fix it with E
function updateJams(dt) {
  const Gl = G.goal;
  Gl.jamT -= dt;
  const pool = benches.filter(b => !b.dead && b.c < SHOP_COLS && !Gl.jams.some(j => j.b === b));
  if (Gl.jamT <= 0 && Gl.jams.length < 2 && pool.length) {
    Gl.jamT = rnd(5, 8);
    const far = pool.filter(b => Math.hypot(b.x - P.x, b.z - P.z) > 8), b = pick(far.length ? far : pool);
    const g = glowSprite('rgba(255,40,30,0.95)', 2.2); g.position.set(b.x, 1.4, b.z); lvlGroup.add(g);
    Gl.jams.push({ b, g, t: 0 });
    const s = spatial(b.x, b.z, 40); if (s) SFX.beep(s); mapPing(b.x, b.z);
  }
  Gl.jams.forEach(j => {
    j.t += dt; j.g.material.opacity = 0.5 + 0.5 * Math.abs(Math.sin(j.t * 6));
    j.bt = (j.bt || 0) - dt; if (j.bt <= 0) { j.bt = 1.2; const s = spatial(j.b.x, j.b.z, 34); if (s) SFX.beep(s); if (Math.random() < 0.3) mapPing(j.b.x, j.b.z); }
  });
  // halfway: Grimble grows
  if (!Gl.grew && Gl.got >= Math.ceil(Gl.need / 2)) {
    Gl.grew = true;
    G.monsters.forEach(m => { if (m.def.kind === 'gazer') { m.growT = 3; } });
    SFX.growl({ vol: 1, pan: 0 }); SFX.stinger(); G.shake = 1.2; flashRed(0.3);
    say([{ text: 'Something is creaking... stretching... GROWING.', dur: 3, who: '', italic: true }, { text: 'Grimble is HUGE now. Crouch (C) behind a workbench to hide from his stare!', dur: 3.5, who: '' }]);
  }
}
function nearItem(kind, r = 1.6) { const Gl = G.goal; if (!Gl) return null; let best = null, bd = r; Gl.items.forEach(it => { if (it.kind !== kind) return; const d = Math.hypot(it.x - P.x, it.z - P.z); if (d < bd) { bd = d; best = it; } }); return best; }
function nearJam() { const Gl = G.goal; if (!Gl || !Gl.jams) return null; return Gl.jams.find(j => Math.hypot(j.b.x - P.x, j.b.z - P.z) < 2.6) || null; }
const nearOven = () => kitchenOven && Math.hypot(kitchenOven.x - P.x, kitchenOven.z - P.z) < 2.6;
// E does the job (if there is one right here); otherwise E is the toy chest
function goalUse() {
  const Gl = G.goal; if (!Gl) return false;
  if (Gl.type === 'wrap') {
    if (Gl.carry) {
      if (inWrapRoom()) { Gl.carry = null; showCarry(false); Gl.got++; SFX.rustle(); SFX.pickup(); msg(`🎁 Wrapped! ${Gl.got} / ${Gl.need}`, 1.8); }
      else { const g = itemModel('present', 0), x = P.x - Math.sin(P.yaw) * 0.8, z = P.z - Math.cos(P.yaw) * 0.8; g.position.set(x, 0, z); lvlGroup.add(g); Gl.items.push({ kind: 'present', g, x, z, c: tc(x), r: tc(z), t: 0 }); Gl.carry = null; showCarry(false); SFX.click(); msg('You dropped the present.', 1.2); }
      return true;
    }
    const it = nearItem('present'); if (!it) return false;
    lvlGroup.remove(it.g); Gl.items.splice(Gl.items.indexOf(it), 1); Gl.carry = it; showCarry(true); SFX.pickup();
    hint('carry3', 'Got one! Carry it to the WRAPPING ROOM (you can\'t run while you carry it). E drops it.', 3.2);
    return true;
  }
  if (Gl.type === 'line') {
    const j = nearJam(); if (!j) return false;
    lvlGroup.remove(j.g); Gl.jams.splice(Gl.jams.indexOf(j), 1); Gl.got++; SFX.hammer({ vol: 0.7, pan: 0 }); SFX.pickup(); msg(`🔧 Fixed! ${Gl.got} / ${Gl.need}`, 1.6); makeNoise(P.x, P.z, 7);
    return true;
  }
  if (Gl.type === 'oven') return ovenUse();
  return false;
}
function goalPrompt() {
  const Gl = G.goal; if (!Gl) return null;
  const tch = isTouch ? 'Tap Hide' : 'E';
  if (Gl.type === 'wrap') { if (Gl.carry) return inWrapRoom() ? `${tch}: wrap the present` : null; return nearItem('present') ? `${tch}: pick up the present` : null; }
  if (Gl.type === 'line') return nearJam() ? `${tch}: fix the jammed workbench` : null;
  if (Gl.type === 'oven' && nearOven()) { const K = G.kitchen; if (K.phase === 'gather') return Gl.got >= Gl.need ? `${tch}: put the ingredients in the oven` : `You need ${Gl.need - Gl.got} more ingredient${Gl.need - Gl.got === 1 ? '' : 's'}`; if (K.phase === 'loaded') return `${tch}: SET THE TIMER`; }
  return null;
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
  if (G.level === NLEV - 1) { showPeek(dt); return; } // he's in the level now (his eyes only show when he jumps between doorways)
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
  const heavy = !!(G.goal && G.goal.carry);
  P.daze = Math.max(0, (P.daze || 0) - dt);
  const sprint = (keys.ShiftLeft || keys.ShiftRight || touch.run) && len > 0.1 && !wantCrouch && P.stam > 0 && !heavy && P.daze <= 0;
  if (sprint && !cheat.stam) { P.stam -= dt * 22; P.stamWait = 0.9; if (P.stam <= 0) { P.stam = 0; P.stamWait = 2.2; } }
  else { P.stamWait -= dt; if (P.stamWait <= 0) P.stam = Math.min(100, P.stam + dt * 15); }
  let speed = wantCrouch ? 1.5 : sprint ? 5.4 : 3.0;
  if (P.daze > 0) speed *= 0.5;
  if (ribbons.size && ribbonAt(P.x, P.z)) { speed *= 0.55; if (len > 0.1) hint('ribbon3', 'Sticky ribbon! It slows you right down.', 2.2); }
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
  camera.rotation.set(P.pitch + rnd(-shake, shake), P.yaw + rnd(-shake, shake), (P.moving ? Math.sin(P.bob * 0.5) * 0.008 : 0) + (P.daze > 0 ? Math.sin(G.time * 9) * 0.06 * P.daze : 0));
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
  else if (k === 'popper') { if (m.state === 'wait') m.t = Math.min(m.t, 0.5); }
  else if (k === 'pouncer') { m.tx = P.x; m.tz = P.z; m.track = 4; }
  else if (k === 'charger') { if (m.state === 'wander') { m.state = 'stalk'; m.path = null; } }
  else if (k === 'statue' || k === 'chimney' || k === 'gazer') { /* they always know anyway */ }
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
    m.knowsHide = noticeHide(m, h);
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
  if (G.time < HOUR * 6) return;
  if (G.level === NLEV - 1) { G.time = HOUR * 6; if (!G.doorsOpen) openBigDoors(); } // no whistle tonight
  else dawn();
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
  'The whistle blows. Tangles drops to the floor in a heap of wooden arms and legs, as if somebody let go of its strings. Its painted eyes are still pointed right at you.',
  'Every present is wrapped, with a big red bow. Snips snips the last ribbon, bows to you, and walks backwards into the dark. Your shoes are still sticky.',
  'The whistle blows and the lamps flicker back on. Teddy No-Eyes is sitting in the corner of the Toy Storage room like any other teddy bear. You are almost sure he moved when you looked away.',
  'The whistle blows. Somewhere in the walls, a music box winds down... "Pop goes the..." and stops one note early. You let out your breath.',
  'The whistle blows. Tinsel drops off the ceiling into a glittering heap and lies still. A little silver star is stuck in your hair.',
  'The whistle blows. The Night-Mare rocks slower... and slower... and stops. Creak. It is just a rocking horse again. A very, very big one.',
  'You got all your batteries back! Pinch giggles from somewhere above you, then the giggling fades away into the chimney. Something tells you he kept one for himself.',
  'Six golden tickets. The Midnight Express pulls into a dark corner of the Workshop floor, lets out one last sad little toot, and goes quiet. Nobody gets off.',
  'The whistle blows. Sooty sits down in the ashes of the big fireplace, coughs once, and fades into the soot. There are small black handprints on every wall.',
  'All five toy parts. Clang winds down in the middle of the floor: clang... clang...... clang. Your ears are still ringing.',
  'The toy line is running again. Grimble, still enormous, gives you a slow nod... then shrinks back down, clocks out, and climbs into the very last bunk. Now there is nobody left. Nobody but HIM.',
]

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
  $('dawnTitle').textContent = G.rg ? 'Naughty List beaten!' : G.goalDone ? 'Job done!' : '6 AM: You survived';
  if (G.goal && G.goal.carry) showCarry(false);
  $('dawnText').textContent = DAWN_TEXT[n] || 'The factory whistle blows at 6 AM.';
  $('bRG').classList.toggle('hide', G.rg);
  const next = n + 1 < NLEV && LEVELS[n + 1].ready;
  $('bNext').textContent = `Next: Level ${n + 2}`; $('bNext').classList.toggle('hide', !next);
  $('dawnSoon').classList.toggle('hide', next || n + 1 >= NLEV);
  showScreen('dawn');
}

/* ================================================================ Level 13 after 6 AM: the big doors, the run, the kitchen
 At 6 AM there is no whistle. The big doors at the end of the Workshop burst open (X), Sanity Claws freezes and
 grins... and you RUN. East of the doors: twelve rooms, one for every monster you survived, snaking down (RUNZ).
 Each one wakes up when you walk into its room and keeps chasing you into the next (like the Reindeer Run). On the Long
 Runway, Sanity Claws breaks loose behind you. At the top of the runway: Mrs. Claws' kitchen. */
const RUNZ = [
  { name: 'Jingles\' Bunkroom', sign: 'JINGLES', type: 'jingles', c: [32, 38], r: [7, 11], entry: [31, 8], say: 'The doors don\'t lead outside. They lead into a long row of rooms: one for every monster on the List. Jingles is first. Walk softly.' },
  { name: 'Tangles\' Puppet Theater', sign: 'TANGLES', type: 'tangles', c: [40, 46], r: [7, 11], entry: [39, 10], say: 'Clack, clack. Keep your eyes on it.' },
  { name: 'Snips\' Ribbon Room', sign: 'SNIPS', type: 'snips', c: [48, 54], r: [7, 11], entry: [47, 8], say: 'Snip, snip. Watch out for the sticky ribbon.' },
  { name: 'Teddy\'s Nursery', sign: 'TEDDY', type: 'teddy', c: [56, 62], r: [7, 11], entry: [55, 10], say: 'Something big and soft is breathing in here. Mind your light.' },
  { name: 'Jack\'s Box Room', sign: 'JACK', type: 'jack', c: [56, 62], r: [13, 16], entry: [59, 12], say: 'A music box starts to play...' },
  { name: 'Tinsel\'s Tree Room', sign: 'TINSEL', type: 'tinsel', c: [48, 54], r: [13, 16], entry: [55, 15], say: 'Sparkles on the ceiling. Don\'t stand still.' },
  { name: 'The Night-Mare\'s Stable', sign: 'NIGHT-MARE', type: 'nightmare', c: [40, 46], r: [13, 16], entry: [47, 14], say: 'Creak... creak... CREAK. Get ready to sidestep.' },
  { name: 'Pinch\'s Hideout', sign: 'PINCH', type: 'pinch', c: [32, 38], r: [13, 16], entry: [39, 15], say: 'Giggling everywhere. Trust your eyes, not your ears.' },
  { name: 'The Express Depot', sign: 'EXPRESS', type: 'express', c: [32, 38], r: [18, 22], entry: [35, 17], say: 'WHOOO-WHOOO! Stay off the tracks.' },
  { name: 'Sooty\'s Chimney Room', sign: 'SOOTY', type: 'sooty', c: [40, 46], r: [18, 22], entry: [39, 20], say: 'Ash is falling. The walls won\'t stop him.' },
  { name: 'Clang\'s Toy Shelf', sign: 'CLANG', type: 'clang', c: [48, 54], r: [18, 22], entry: [47, 19], say: 'Whirr, whirr... then CLANG.' },
  { name: 'Grimble\'s Office', sign: 'GRIMBLE', type: 'grimble', c: [56, 62], r: [18, 22], entry: [55, 21], say: 'Don\'t look at him. Just keep going.' },
  { name: 'The Long Runway', sign: 'RUNWAY', type: null, c: [64, 70], r: [1, 22], entry: [63, 20], say: null },
  { name: 'Mrs. Claws\' Kitchen', sign: 'KITCHEN', type: null, c: [40, 62], r: [1, 5], entry: [63, 3], say: null },
  { name: 'The Pantry', sign: 'PANTRY', type: null, c: [32, 38], r: [1, 5], entry: [39, 3], say: 'Shelves of jars. Some of the ingredients are in here.' },
];
const RUNWAY = 13, KITCHEN = 14;
function zoneOf(c, r) { return RUNZ.findIndex(z => c >= z.c[0] && c <= z.c[1] && r >= z.r[0] && r <= z.r[1]) + 1; }
function zoneCells(z) { return runCells.filter(([c, r]) => zoneOf(c, r) === z); }
function boundsOf(cells) {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  cells.forEach(([c, r]) => { x0 = Math.min(x0, wc(c)); x1 = Math.max(x1, wc(c)); z0 = Math.min(z0, wc(r)); z1 = Math.max(z1, wc(r)); });
  return { x0: x0 - 1, x1: x1 + 1, z0: z0 - 1, z1: z1 + 1 };
}
// the Workshop's lamps move into the run: one per room, the rest up the runway
function lanternsToRun() {
  roomLights.forEach((o, i) => {
    if (!o.home) return;
    const z = RUNZ[i % 12]; o.g.position.set(wc((z.c[0] + z.c[1]) / 2), WH - 1.1, wc((z.r[0] + z.r[1]) / 2));
  });
}
function lanternsHome() { roomLights.forEach(o => { if (o.home) o.g.position.set(o.home[0], WH - 1.1, o.home[1]); }); }
// the big doors at the end of the Workshop
function openBigDoors() {
  G.doorsOpen = true; grid[8][31] = '.'; if (bigDoorG) bigDoorG.visible = false;
  SFX.slam(); SFX.crash({ vol: 1, pan: 0.6 }); G.shake = 1.4; flashRed(0.3); puff(wc(31), wc(8), 'rgba(200,180,160,0.8)');
  G.monsters.forEach(m => { if (m.def.kind === 'claws') { m.state = 'freeze'; m.t = G.rg ? 2.2 : 3.0; m.g.visible = true; if (m.p.list) m.p.list.visible = false; } });
  msg('6 AM. No whistle. The BIG DOORS burst open!', 3.5);
  SAY.q = []; SAY.t = 0;
  say([{ text: 'Sanity Claws stops dead... and grins at you.', dur: 2.6, who: '', italic: true }, { text: 'The big doors at the end of the Workshop! RUN!', dur: 3, who: 'You', italic: true }]);
}
function enterRun() {
  // the big doors slam shut behind you
  grid[8][31] = 'X'; if (bigDoorG) bigDoorG.visible = true;
  clearMonsters();
  G.batteries.forEach(b => scene.remove(b.g)); G.batteries = [];
  if (P.hidden) unhide();
  peek.t = 0;
  useCells(runCells.filter(([c, r]) => { const z = zoneOf(c, r); return z >= 1 && z <= RUNWAY; }));
  G.run = { zone: 0, best: 0 }; G.checkpoint = 'run';
  G.diff = G.rg ? 1.15 : 1;
  const used = new Set();
  RUNZ.forEach((z, i) => {
    if (!z.type) return;
    const [ec, er] = z.entry, out = RUNZ[i + 1].entry;
    const away = ([c, r]) => Math.min(Math.hypot(c - ec, r - er), Math.hypot(c - out[0], r - out[1]));
    const cells = zoneCells(i + 1), best = Math.max(...cells.map(away));
    const m = spawnMonster(z.type, used, cells.filter(x => away(x) >= best - 1.5 && !isDoor(grid[x[1]][x[0]])));
    m.zone = i + 1; m.dormant = true; m.cells = cells; m.cellSet = new Set(cells.map(([c, r]) => c + ',' + r)); m.bounds = boundsOf(cells);
    m.heading = rnd(0, 6.28); m.g.rotation.y = m.heading;
    if (z.type === 'jack') m.g.visible = false;
  });
  lanternsToRun();
  computeFlow(P.x, P.z);
  for (let i = 0; i < (G.rg ? 4 : 6); i++) spawnBattery();
  P.bat = Math.max(P.bat, 60);
  G.campX = P.x; G.campZ = P.z; G.campT = 0; G.campPulse = 0;
  SFX.slam(); SFX.stinger(); flashRed(0.25); G.shake = 1;
  if (!save.run13) { save.run13 = true; writeSave(); }
  $('obj').classList.remove('hide'); $('clock').classList.add('hide');
  setHud();
}
// start right at the run (Try Again after being caught on it, or "Skip to the Run")
function startRun(rg) {
  startLevel(NLEV - 1, rg);
  G.time = HOUR * 6; G.doorsOpen = true;
  P.x = wc(SHOP_COLS) + 0.2; P.z = wc(8); P.yaw = -Math.PI / 2; P.pitch = 0;
  enterRun();
  msg('The Run: get through all twelve rooms!', 3);
}
function startKitchen(rg) {
  startRun(rg);
  P.x = wc(62); P.z = wc(3); P.yaw = Math.PI / 2;
  G.run.best = RUNWAY; G.run.zone = KITCHEN;
  enterZone(KITCHEN);
}
function enterZone(k) {
  const U = G.run, z = RUNZ[k - 1]; U.zone = k; U.best = Math.max(U.best, k);
  if (k > 1) P.stam = Math.min(100, P.stam + 40); // a second wind every time you make it through a door
  G.monsters.forEach(m => { if (m.zone === k && m.dormant) { m.dormant = false; m.wakeT = G.rg ? 1.2 : 1.8; m.lastX = m.x; m.lastZ = m.z; sfxFor(m, 'growl'); } });
  if (k === RUNWAY) { clawsBreaksOut(); return; }
  if (k === KITCHEN) { enterKitchen(); return; }
  msg(k <= 12 ? `${k}. ${z.name}` : z.name, 3);
  if (z.say) { SAY.q = []; SAY.t = 0; say([{ text: z.say, dur: 4, who: '' }]); }
  setHud();
}
function clawsBreaksOut() {
  SFX.crash({ vol: 1, pan: -0.6 }); G.shake = 1.6; flashRed(0.35);
  const m = spawnMonster('claws', new Set(), [[66, 22], [67, 22], [68, 22]]);
  m.runner = true; m.zone = RUNWAY; m.state = 'roar'; m.t = G.rg ? 2.0 : 2.6; m.heading = Math.PI;
  setTimeout(() => { if (G.state !== 'play' || !G.run) return; SFX.hoho(1); puff(m.x, m.z, 'rgba(120,20,20,0.8)'); G.shake = 1.5; }, 400);
  msg('13. The Long Runway', 3);
  SAY.q = []; SAY.t = 0;
  say([{ text: 'CRASH! The wall at the end of the runway bursts open...', dur: 2.6, who: '', italic: true },
    { text: 'HO. HO. HO. He\'s right behind you!', dur: 2.6, who: '', italic: true },
    { text: 'There\'s a door at the far end of the runway. RUN!', dur: 3, who: 'You', italic: true }]);
}
function updateRun(dt) {
  const U = G.run; if (!U) return;
  const z = zoneOf(tc(P.x), tc(P.z));
  if (z) { if (z > U.best) for (let k = U.best + 1; k <= z; k++) enterZone(k); U.zone = z; }
  if (G.state !== 'play' || G.kitchen) return;
  // the room you're in and the one you just left are awake; the rest freeze where they stand
  G.monsters.forEach(m => {
    if (m.runner || m.zone > U.best) return;
    const awake = U.zone >= m.zone && U.zone <= m.zone + 1;
    if (awake && m.dormant) { m.dormant = false; m.path = null; m.wakeT = 0.5; }
    else if (!awake && !m.dormant) { m.dormant = true; m.gait = 0; if (m.def.kind === 'popper') { m.state = 'wait'; m.t = 2; m.g.visible = false; } }
  });
  $('obj').innerHTML = U.best >= RUNWAY ? '🚪 The door at the top of the runway: <b>RUN!</b>' : `🏃 The Run: <b>room ${Math.max(1, U.zone)} of 12</b> · find the next door`;
}

/* ---------- Mrs. Claws' kitchen: get 5 ingredients, put them in the oven, set the timer, survive until it goes off */
function enterKitchen() {
  // the door slams behind you, and something big starts banging on it
  grid[3][63] = '#';
  const slab = M(BOX(0.25, 3.4, C), L(0x4a2a16), wc(63), 1.7, wc(3), lvlGroup); void slab;
  clearMonsters(); dropFx.g.visible = false;
  G.batteries.forEach(b => scene.remove(b.g)); G.batteries = [];
  useCells(runCells.filter(([c, r]) => r <= 5 && c < 63));
  // four lamps light the kitchen and the pantry
  [[44, 3], [52, 3], [58, 3], [35, 3]].forEach(([c, r], i) => { const o = roomLights.filter(o => o.home)[i]; if (o) o.g.position.set(wc(c), WH - 1.1, wc(r)); });
  computeFlow(P.x, P.z);
  const m = spawnMonster('mrsclaws', new Set(), [[42, 2], [42, 4], [43, 3]]); m.heading = Math.PI / 2;
  G.kitchen = { phase: 'gather', timer: 0, bangT: 2.5 }; G.checkpoint = 'kitchen';
  G.goal = { type: 'oven', got: 0, need: 5, items: [], carry: null, jams: [] };
  const pantry = runCells.filter(([c, r]) => r <= 5 && c <= 38 && !isDoor(grid[r][c]));
  const kit = runCells.filter(([c, r]) => r <= 5 && c >= 40 && c <= 61 && Math.abs(c - 43) > 3 && !isDoor(grid[r][c]) && !(r === 2 && c >= 45 && c <= 48));
  G.goal.items = placeItems('ingredient', 2, pantry).concat(placeItems('ingredient', 3, kit));
  G.goal.items.forEach((it, i) => { lvlGroup.remove(it.g); it.g = itemModel('ingredient', i); it.g.position.set(it.x, 0, it.z); lvlGroup.add(it.g); });
  for (let i = 0; i < (G.rg ? 2 : 3); i++) spawnBattery();
  P.bat = Math.max(P.bat, 70); P.stam = 100;
  if (!save.kitchen13) { save.kitchen13 = true; writeSave(); }
  SFX.slam(); G.shake = 1;
  msg('14. Mrs. Claws\' Kitchen', 3);
  SAY.q = []; SAY.t = 0;
  say([{ text: 'The door SLAMS behind you. Something huge is banging on the other side.', dur: 3, who: '', italic: true },
    { text: 'Oh! A visitor! Come in, dearie. You look positively scrumptious...', dur: 3.2, who: 'Mrs. Claws' },
    { text: 'A huge iron oven... and a back door, bolted shut. Maybe if that oven got hot enough...', dur: 3.6, who: 'You', italic: true },
    { text: 'Find 5 ingredients, put them in the OVEN, and set the timer.', dur: 3.5, who: '' }]);
  setHud();
}
function ovenUse() {
  const K = G.kitchen, Gl = G.goal; if (!K || !nearOven()) return false;
  if (K.phase === 'gather') {
    if (Gl.got < Gl.need) { msg(`You need ${Gl.need - Gl.got} more ingredient${Gl.need - Gl.got === 1 ? '' : 's'}.`, 1.6); return true; }
    K.phase = 'loaded'; SFX.lid(); msg('In they go! Now SET THE TIMER (E).', 2); kitchenOven.g.userData.glow.material.opacity = 0.9;
    return true;
  }
  if (K.phase === 'loaded') {
    K.phase = 'timer'; K.timer = K.total = G.rg ? 55 : 45; SFX.click(); SFX.beep({ vol: 1, pan: 0 });
    G.monsters.forEach(m => alertTo(m));
    say([{ text: 'You\'re messing with MY OVEN?!', dur: 2.4, who: 'Mrs. Claws' }, { text: 'She knows where you are now. Stay away from her until the timer goes off!', dur: 3.4, who: '' }]);
    SFX.stinger();
    return true;
  }
  return false;
}
function updateKitchen(dt) {
  const K = G.kitchen; if (!K) return;
  const Gl = G.goal, ov = kitchenOven.g.userData;
  // ingredients: walk over them
  Gl.items.forEach(it => { it.t += dt; it.g.position.y = Math.sin(it.t * 2) * 0.05; it.g.rotation.y = it.t * 0.6; });
  if (!P.hidden) for (let i = Gl.items.length - 1; i >= 0; i--) { const it = Gl.items[i]; if (Math.hypot(it.x - P.x, it.z - P.z) < 1.1) { lvlGroup.remove(it.g); Gl.items.splice(i, 1); Gl.got++; SFX.pickup(); msg(`🍪 Ingredients: ${Gl.got} / ${Gl.need}${Gl.got >= Gl.need ? ' · to the OVEN!' : ''}`, 1.8); } }
  // he's still banging on the door
  if (K.phase !== 'open') { K.bangT -= dt; if (K.bangT <= 0) { K.bangT = rnd(3, 6); const s = spatial(wc(63), wc(3), 40); SFX.bang(s || { vol: 0.25, pan: 0.5 }); if (Math.random() < 0.4) setTimeout(() => SFX.hoho(0.2), 400); } }
  if (K.phase === 'timer') {
    K.timer -= dt;
    ov.hand.rotation.z = -(1 - K.timer / K.total) * Math.PI * 2;
    ov.glow.material.opacity = 0.6 + 0.4 * (1 - K.timer / K.total) + Math.random() * 0.1; ov.glow.scale.setScalar(2.4 + (1 - K.timer / K.total) * 1.6);
    ov.win.material.color.setHex(K.timer < 10 ? 0xff6a10 : 0xa03008);
    K.tickT = (K.tickT || 0) - dt; if (K.tickT <= 0) { K.tickT = K.timer < 10 ? 0.5 : 1; SFX.tick(); }
    if (K.timer <= 0) boom();
  }
  if (K.phase === 'open') {
    backDoorFx.snow.forEach(s => { s.position.y -= dt * 1.2; s.position.z += dt * 1.4; if (s.position.y < 0) { s.position.y = 3.6; s.position.z = rnd(-1, 1); } });
    if (tc(P.z) <= 0) { finale(); return; }
  }
  const tl = K.phase === 'timer' ? Math.ceil(K.timer) : 0;
  $('obj').innerHTML = K.phase === 'gather' ? (Gl.got >= Gl.need ? '🍪 All 5 ingredients! Take them to the <b>OVEN</b> (E)' : `🍪 Ingredients: <b>${Gl.got} / ${Gl.need}</b> · then the OVEN`)
    : K.phase === 'loaded' ? '⏲️ <b>SET THE TIMER</b> on the oven (E)' : K.phase === 'timer' ? `⏲️ Survive until the oven goes off: <b>${tl}</b>` : '❄️ The back door blew open: <b>GET OUT!</b>';
}
function boom() {
  const K = G.kitchen; K.phase = 'open';
  SFX.crash({ vol: 1, pan: 0 }); SFX.thunder(); SFX.slam();
  const f = $('flash'); f.style.background = '#fff6e0'; flashRed(0.95); setTimeout(() => { f.style.background = ''; }, 1200);
  G.shake = 2.2;
  G.monsters.forEach(m => { if (m.def.kind === 'baker') { m.out = true; m.state = 'out'; } });
  if (P.hidden) unhide();
  grid[0][51] = 'E'; backDoorFx.door.visible = false; backDoorFx.out.visible = true; backDoorFx.l.intensity = 2.2;
  const ov = kitchenOven.g.userData; ov.glow.scale.setScalar(5); puff(kitchenOven.x, kitchenOven.z - 1, 'rgba(255,170,90,0.85)');
  msg('BOOM!!! The oven blew the back door right off its hinges!', 3.5);
  SAY.q = []; SAY.t = 0;
  say([{ text: 'My... my cookies...', dur: 2.4, who: 'Mrs. Claws' }, { text: 'Daylight. Snow. The back door is OPEN. GET OUT!', dur: 3, who: 'You', italic: true }]);
}

/* ================================================================ the ending
 Out of the back door, into the snow. Then: no way home, a little crazy now... and a painted egg in the snow. "I wonder
 what Easter is like." Then a teaser for the next game, and the win screen. Space, Esc, Enter or a click skips it. */
const WS = { x: 400, z: 400 };
const cine = { t: 0, built: null, fired: new Set() };
function auroraTex() {
  const { c, x } = cv(256, 64);
  for (let i = 0; i < 256; i++) { const a = 0.35 + 0.35 * Math.sin(i / 256 * Math.PI * 6) ** 2; const gr = x.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(120,80,220,0)'); gr.addColorStop(0.4, `rgba(140,90,230,${a * 0.6})`); gr.addColorStop(0.75, `rgba(80,255,170,${a})`); gr.addColorStop(1, 'rgba(80,255,170,0)'); x.fillStyle = gr; x.fillRect(i, 0, 1, 64); }
  return new T.CanvasTexture(c);
}
function eggTex() {
  const { c, x } = cv(128, 64);
  const bands = ['#f2b8d6', '#9ad8c0', '#f4e48a', '#b8a8f0', '#f2b8d6', '#9ad8c0'];
  bands.forEach((col, i) => { x.fillStyle = col; x.fillRect(0, i * 11, 128, 11); });
  x.strokeStyle = '#ffffff'; x.lineWidth = 3; x.beginPath(); for (let i = 0; i <= 16; i++) x.lineTo(i * 8, 30 + (i % 2 ? -6 : 6)); x.stroke();
  x.fillStyle = '#e05a8a'; for (let i = 0; i < 10; i++) { x.beginPath(); x.arc(6 + i * 13, 50, 3, 0, 7); x.fill(); }
  return new T.CanvasTexture(c);
}
function buildOutside() {
  const g = new T.Group(); g.position.set(WS.x, 0, WS.z);
  const snowM = L(0xdfe8f6);
  const gr = M(new T.PlaneGeometry(240, 240), snowM, 0, 0, 0, g); gr.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 26; i++) { const a = rnd(0, 6.28), d = rnd(8, 60), s = M(SPH(rnd(1, 3), 10, 6), snowM, Math.sin(a) * d, -0.4, Math.cos(a) * d - 10, g); s.scale.y = 0.35; }
  // dark pine trees in the distance, dusted with snow
  for (let i = 0; i < 40; i++) {
    const a = rnd(-1.4, 1.4) + (i % 3 === 0 ? Math.PI : 0), d = rnd(25, 70), x = Math.sin(a) * d, z = -Math.cos(a) * d, h = rnd(4, 9);
    if (z > 0 && Math.abs(x) < 26) continue; // not where the Workshop is
    M(CYL(0.25, 0.3, 1.4, 6), L(0x2a1a10), x, 0.7, z, g);
    for (let k = 0; k < 3; k++) { M(CONE(h * 0.32 * (1 - k * 0.25), h * 0.45, 8), L(0x10281a), x, 1.4 + k * h * 0.22 + h * 0.2, z, g); M(CONE(h * 0.18 * (1 - k * 0.25), h * 0.15, 8), snowM, x, 1.4 + k * h * 0.22 + h * 0.38, z, g); }
  }
  // the Workshop behind you: dark red walls, a snowy roof, warm windows, smoke from the chimneys
  const shopG = new T.Group(); shopG.position.set(0, 0, 30); g.add(shopG);
  M(BOX(44, 9, 14), L(0x4a1414), 0, 4.5, 0, shopG);
  for (const s of [-1, 1]) { const rf = M(BOX(46, 0.5, 9.4), L(0xe8eef8), 0, 11.6, s * 3.6, shopG); rf.rotation.x = s * 0.62; }
  for (let i = 0; i < 8; i++) for (const y of [2.2, 6]) { if (Math.abs(-17.5 + i * 5) < 3 && y < 4) continue; M(BOX(1.6, 1.8, 0.1), BM(pick([0xffb060, 0xffa040, 0x3a1a10])), -17.5 + i * 5, y, -7.05, shopG); }
  M(BOX(3.2, 3.6, 0.1), BM(0xffa050), 0, 1.8, -7.05, shopG); // the back door, blown open, the oven still glowing inside
  cine.smoke = [];
  for (const cx of [-12, 9]) { M(BOX(1.6, 5, 1.6), L(0x3a1414), cx, 12, 2, shopG); for (let k = 0; k < 8; k++) { const s = glowSprite('rgba(90,90,100,0.55)', rnd(2, 3.5)); s.material.blending = T.NormalBlending; s.position.set(cx, 14 + k * 1.6, 2); shopG.add(s); cine.smoke.push({ s, cx, y: k * 1.6 }); } }
  const lamp = new T.PointLight(0xffa050, 1.6, 22, 1.4); lamp.position.set(0, 2.5, -9); shopG.add(lamp);
  // footprints from the back door to where you stand
  for (let i = 0; i < 16; i++) M(new T.CircleGeometry(0.13, 8), BM(0x9aa6bc), (i % 2 ? 0.2 : -0.2), 0.01, 22 - i * 1.3, g).rotation.x = -Math.PI / 2;
  // the northern lights, and a sky full of stars
  cine.aurora = [];
  for (let i = 0; i < 3; i++) { const a = M(new T.PlaneGeometry(140, 26), new T.MeshBasicMaterial({ map: auroraTex(), transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }), -20 + i * 25, 34 + i * 6, -90 - i * 12, g); a.rotation.x = 0.25; cine.aurora.push(a); }
  const starG = new T.BufferGeometry(), sp = [];
  for (let i = 0; i < 500; i++) { const a = rnd(0, 6.28), e = rnd(0.15, 1.4), r = 150; sp.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r); }
  starG.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
  g.add(new T.Points(starG, new T.PointsMaterial({ color: 0xffffff, size: 0.8, fog: false })));
  // falling snow
  const snowG = new T.BufferGeometry(), fp = [];
  for (let i = 0; i < 700; i++) fp.push(rnd(-20, 20), rnd(0, 14), rnd(-20, 14));
  snowG.setAttribute('position', new T.Float32BufferAttribute(fp, 3));
  cine.snow = new T.Points(snowG, new T.PointsMaterial({ color: 0xffffff, size: 0.09 })); g.add(cine.snow);
  // the painted egg, half in the snow at your feet
  const egg = new T.Group(); egg.position.set(0.15, 0.05, -2.3); g.add(egg);
  const shell = M(SPH(0.15, 18, 14), new T.MeshBasicMaterial({ map: eggTex() }), 0, 0.08, 0, egg); shell.scale.set(1, 1.35, 1); shell.rotation.set(0.15, 0.3, 1.2);
  const eg = glowSprite('rgba(255,230,170,0.35)', 0.8); eg.material.depthTest = false; eg.position.y = 0.1; egg.add(eg);
  cine.egg = egg;
  scene.add(g);
  return g;
}
const ease = k => k * k * (3 - 2 * k);
function keyAt(keys, t) {
  for (let i = 1; i < keys.length; i++) { const [t0, a] = keys[i - 1], [t1, b] = keys[i]; if (t <= t1) return a + (b - a) * ease(clamp((t - t0) / (t1 - t0), 0, 1)); }
  return keys[keys.length - 1][1];
}
const CINE_YAW = [[0, 0], [4.6, 0], [6.6, Math.PI], [8.8, Math.PI], [10.6, Math.PI * 2]];
const CINE_PITCH = [[0, 0.08], [14.6, 0.12], [16.4, -0.55]];
function cineSay(text, who = 'You') { const el = $('cineSay'); el.innerHTML = text ? (who ? `<b>${who}:</b> ` : '') + text : ''; el.classList.toggle('hide', !text); }
function startCine() {
  G.state = 'cine'; releasePointer();
  if (AU.drone) AU.drone.gain.setTargetAtTime(0.04, AU.ctx.currentTime, 0.5);
  if (!cine.built) cine.built = buildOutside();
  cine.built.visible = true;
  cine.t = 0; cine.fired = new Set();
  mon.visible = false; lvlGroup.visible = false; dropFx.g.visible = false; peek.t = 0; peek.g.visible = false;
  showCarry(false);
  scene.background.setHex(0x0a1430); scene.fog.color.setHex(0x0a1430); scene.fog.near = 20; scene.fog.far = 130;
  hemi.color.setHex(0x9ab0e0); hemi.groundColor.setHex(0x6a7a9a); hemi.intensity = 0.85; flash.intensity = 0;
  ['hud', 'touch'].forEach(id => $(id).classList.add('hide'));
  $('cine').classList.remove('hide'); $('cineBlack').style.transition = ''; $('cineBlack').style.opacity = 1; cineSay('');
  showScreen(null);
}
function updateCine(dt) {
  const t = cine.t += dt, once = (k, at, fn) => { if (t >= at && !cine.fired.has(k)) { cine.fired.add(k); fn(); } };
  $('cineBlack').style.opacity = t < 1.2 ? 1 - t / 1.2 : t >= 21.6 ? 1 : 0;
  const crazyTilt = t > 12.2 && t < 14.6 ? Math.sin((t - 12.2) * 5) * 0.05 : 0;
  const push = clamp((t - 16) / 4, 0, 1) * 0.5;
  camera.position.set(WS.x, 1.6 + Math.sin(t * 1.3) * 0.02 - push * 0.4, WS.z + 0.4 - push);
  camera.rotation.set(keyAt(CINE_PITCH, t), keyAt(CINE_YAW, t), crazyTilt);
  flash.intensity = 0;
  cine.aurora.forEach((a, i) => { a.material.opacity = 0.55 + 0.35 * Math.sin(t * 0.6 + i * 1.7); a.position.x = -20 + i * 25 + Math.sin(t * 0.15 + i) * 6; });
  cine.smoke.forEach(o => { o.y += dt * 1.1; if (o.y > 13) o.y = 0; o.s.position.y = 14 + o.y; o.s.position.x = o.cx + o.y * 0.4; o.s.material.opacity = 0.55 * (1 - o.y / 13); });
  const pos = cine.snow.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) { let y = pos.getY(i) - dt * 1.1; if (y < 0) y = 14; pos.setY(i, y); pos.setX(i, pos.getX(i) + Math.sin(t + i) * dt * 0.2); }
  pos.needsUpdate = true;
  cine.egg.rotation.z = t > 17 ? Math.sin(t * 9) * 0.12 * (Math.sin(t * 1.3) > 0.6 ? 1 : 0) : 0; // did it just... wobble?
  once('a', 0.8, () => cineSay('Snow. Real snow. Cold, fresh, OUTSIDE air.'));
  once('b', 3.0, () => cineSay('I made it. I actually made it out!'));
  once('c', 5.2, () => { cineSay('Behind me, the Workshop is still glowing. And somewhere inside...'); });
  once('c2', 6.8, () => { cineSay('HO... HO... HO...', ''); SFX.hoho(0.25); });
  once('d', 9.6, () => cineSay('No sleigh. No road. No way home. Just snow, as far as I can see.'));
  once('e', 12.2, () => cineSay('Ha... ha ha. Ha! I think... I think I\'m a little bit crazy now.'));
  once('f', 14.8, () => cineSay('...what\'s that?'));
  once('g', 16.6, () => cineSay('A painted egg? Way out here, in the snow?'));
  once('h', 19.0, () => { cineSay('...I wonder what Easter is like.'); playTune(0.03, 0.9); });
  once('i', 21.6, () => cineSay(''));
  once('j', 22.8, endCine);
}
function endCine() {
  if (G.state !== 'cine') return;
  G.state = 'won'; $('cine').classList.add('hide'); $('cineBlack').style.opacity = 1; cineSay(''); releasePointer();
  restoreScene();
  showScreen('teaser');
}
function restoreScene() {
  if (cine.built) cine.built.visible = false;
  mon.visible = true; lvlGroup.visible = true;
  scene.background.setHex(0x020102); scene.fog.color.setHex(0x020102); scene.fog.near = 3; scene.fog.far = 26;
  hemi.color.setHex(0x4a3a40); hemi.groundColor.setHex(0x140a06); hemi.intensity = 0.5;
}
function skipCine() { if (G.state === 'cine') endCine(); }
function finale() {
  if (G.state !== 'play') return;
  commitHabits();
  const n = NLEV - 1;
  if (!save.done.includes(n)) save.done.push(n);
  if (G.rg && !save.rg.includes(n)) save.rg.push(n);
  save.won = true; writeSave();
  if (P.hidden) unhide();
  $('winStats').textContent = `Caught ${G.stats.deaths} time${G.stats.deaths === 1 ? '' : 's'} along the way.${G.rg ? ' Naughty List version beaten!' : ''}`;
  $('bWinRG').classList.toggle('hide', G.rg);
  startCine();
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
  const goal = LEVELS[G.level].goal || G.run || G.doorsOpen;
  $('clock').classList.toggle('hide', !!goal);
  if (G.doorsOpen && !G.run) { $('obj').classList.remove('hide'); $('obj').innerHTML = '🚪 The big doors are OPEN: <b>RUN!</b>'; }
  $('heartWrap').classList.toggle('hide', !(G.monsters.some(m => m.def.kind === 'gazer' && !m.dormant) || G.heart > 1));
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
  const gp = P.hidden ? null : goalPrompt();
  if (P.hidden) { pr.textContent = isTouch ? 'Tap Hide to climb out' : 'E: climb out'; pr.classList.remove('hide'); }
  else if (gp) { pr.textContent = gp; pr.classList.remove('hide'); }
  else if (nearChest()) { pr.textContent = isTouch ? 'Tap Hide to climb into the toy chest' : 'E: climb into the toy chest'; pr.classList.remove('hide'); }
  else pr.classList.add('hide');
}
function showScreen(id) {
  ['title', 'intro', 'pause', 'settings', 'dead', 'dawn', 'win', 'teaser'].forEach(s => $(s).classList.toggle('hide', s !== id));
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
  $('bSkipRun').classList.toggle('hide', !(n === NLEV - 1 && save.run13));
  $('bSkipKitchen').classList.toggle('hide', !(n === NLEV - 1 && save.kitchen13));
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
$('bRetry').onclick = () => { if (G.checkpoint === 'kitchen') startKitchen(G.rg); else if (G.checkpoint === 'run') startRun(G.rg); else showIntro(G.level, G.rg); };
$('bSkipRun').onclick = () => startRun(G.rg);
$('bSkipKitchen').onclick = () => startKitchen(G.rg);
$('bWinTitle').onclick = toTitle;
$('bTeaserGo').onclick = () => showScreen('win');
$('bWinRG').onclick = () => showIntro(NLEV - 1, true);
$('cine').addEventListener('click', skipCine);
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
function useE() { if (G.state !== 'play') return; if (!P.hidden && goalUse()) return; useHide(); }
window.addEventListener('keydown', e => {
  if (e.target && e.target.tagName === 'INPUT') { if (e.code === 'Enter') enterCode(); return; }
  keys[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
  if (e.code === 'KeyM') setSound(!AU.on);
  if (G.state === 'cine' && ['Space', 'Enter', 'Escape'].includes(e.code)) { skipCine(); return; }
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
  for (const m of G.monsters) {
    if (m.dormant) continue;
    if (m.wakeT > 0) { m.wakeT -= dt; face(m, P.x - m.x, P.z - m.z, dt, 2.5); m.g.rotation.y = m.heading; m.anim += dt; continue; }
    updateMonster(m, dt); if (G.state !== 'play') return;
  }
  G.noises.length = 0;
  if (!G.gazing) G.heart = Math.max(0, (G.heart || 0) - dt * 10);
  G.gazing = false;
  updateRibbons(dt); updatePuffs(dt); updateGoal(dt); updateRun(dt); updateKitchen(dt);
  if (G.state !== 'play') return;
  if (G.doorsOpen && !G.run && tc(P.x) >= SHOP_COLS) enterRun();
  G.batteries.forEach(b => { b.t += dt; b.g.position.y = 0.3 + Math.sin(b.t * 2) * 0.06; b.g.rotation.y = b.t; });
  updatePeek(dt); updateAmbient(dt); updateSay(dt);
  if (G.run) { /* no clock on the run */ } else if (LEVELS[G.level].goal) G.time += dt; else updateClock(dt);
  G.blackout = Math.max(0, G.blackout - dt);
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  roomLights.forEach(o => {
    const lb = o.base * (G.lightMul || 1);
    if (o.fire) { o.l.intensity = lb * (0.75 + Math.random() * 0.35); o.glow.material.opacity = 0.7 + Math.random() * 0.3; return; }
    if ((G.blackout > 0 || G.dark || o.off) && G.state === 'play') o.l.intensity = 0;
    else if (o.flick > 0) { o.flick -= dt; o.l.intensity = Math.random() < 0.5 ? 0.05 : lb; }
    else { o.l.intensity = lb * (0.9 + Math.random() * 0.1); if (Math.random() < dt * 0.06) o.flick = rnd(0.2, 1.0); }
    const on = o.l.intensity > 0.2; o.bulb.material.color.setHex(on ? 0xffb060 : 0x201008); o.glow.visible = on;
  });
  updateBulbs(dt);
  if (G.state === 'play') { tick(dt); if (G.state === 'play') updateHud(dt); }
  else if (G.state === 'jump') updateJump(dt);
  else if (G.state === 'cine') updateCine(dt);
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
  sim: (steps, dt = 0.05) => { for (let i = 0; i < steps && G.state === 'play'; i++) tick(dt); }, nav: { pathTo, moveBody, los, clearLane, WALK, tc, wc, blocked }, cam: camera, cheat,
  startRun, startKitchen, finale, enterRun, openBigDoors, goalUse, boom, RUNZ, zoneOf, benches, kitchenOven: () => kitchenOven, skipCine, ribbons, cineAt: t => { cine.t = t; } };
})();

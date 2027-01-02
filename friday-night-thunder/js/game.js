/* Friday Night Thunder: the match. Rules, the players' brains, tackling, passing, kicking and the clock.
   Field: x = across (-26.67 .. 26.67 yards), z = along (-60 .. 60, goal lines at -50 and 50).
   Team 0 (home) attacks toward +z, team 1 (away) toward -z. The drawing lives in view.js. */
(function () {
'use strict';
const FNT = window.FNT = window.FNT || {};
const clamp = FNT.clamp, H = Math.hypot;
/* Every number that shapes how the game FEELS lives here, so it can be tuned in one place.
   These are our own design choices. Rates are [base, per rating point]. */
const TUNE = FNT.TUNE = {
  accel: [4, .28],             // yards/sec^2 when speeding up. Uses "burst" = the average of speed and agility
  brake: [20, .30],            // yards/sec^2 when stopping or cutting. Uses agility alone
  arcadeQuick: 1.15,           // Thunder Ball players start and cut a little quicker
  backpedal: .78, strafe: .90, // top speed when a defender moves backward or sideways while watching the passer
  tackle: { base: .76, perPoint: 1 / 105, headOn: .08, behind: 0, reach: -.16, closing: .012, closingMax: .08, help: .22, helpT: .6, missCool: 1.0, shrug: .7 },
  react: [.16, .0045],         // seconds a coverage defender needs to read a run or a catch: base + per point of awareness under 100
  pursuit: { look: 1.3, containOut: 2.2, deepCushion: 6, direct: 2.6 },
  qb: { lane: 1.5, lanePenalty: 2.6, lobFrom: 12 },
  pass: { lobSpeed: .8, lobHeight: [1.6, .25], height: [1.2, .16], reach: 2.7, tipRange: 1.0, tip: [.22, .003], tipPick: .12 },   // a lob is slower and higher; a defender can only tip a ball he can reach
  zone: { deepFrom: 9, cushion: 1.5, hold: .6, swap: 2 },   // a zone defender sticks with the receiver he picked up for `hold` seconds, unless another is `swap` yards nearer his spot
  spy: { out: 5, near: 5 },                                 // a spy waits until the passer leaves the pocket sideways by `out` yards or comes within `near`
  ball: { react: [.16, .0045] },                            // seconds before a defender breaks on a thrown ball: base + per point of awareness under 100
  // light fatigue (Classic only): running drains energy, every play gives some back, the bench gives more. A tired player comes
  // out below `out` and returns above `back`; below `tired` he loses up to `cost` rating points of speed, agility, strength and tackling
  fatigue: { on: [false, true], run: .034, turbo: .03, rest: .035, bench: .11, out: .42, back: .8, tired: .6, cost: 8 },
  option: { read: 3.3, reach: 9, shown: .35 },    // the computer pitches when a free defender is within `read` yards; a pitch needs the back within `reach`
  powers: { tank: .45 },      // a Hard to Tackle player: every tackle try on him is this much as likely to work
  yard: { speed: 1.14, charge: 1.6, bigHit: .5, leap: .9, reach: 2.6 },      // leap: seconds in the air after jumping off a wall, car or fence; reach: how close to the wall you must be      // Backyard: everyone is faster, the Thunder meter fills faster, and half of all hard tackles are big hits
  truck: { secs: .6, base: .6, perStr: 90, cool: 1.1 },      /* truck: how long the lowered shoulder lasts; the chance to run a tackler over is base, plus the strength difference / perStr */
  intro: { secs: 8 },        /* the run-out before kickoff: the home team comes out of the tunnel (A skips it) */
  celeb: { secs: 5.5 },      /* the touchdown cutscene: the camera stays on the scorer's celebration this long, then the replay plays */
  flip: { secs: .9, slow: .45 },      /* a turnover: the game runs at this speed for this long while the camera swings around the new runner */
  juke: { secs: .35, slide: 6 },      // a juke lasts this long and slides the runner sideways at this many yards a second (about two yards in all)
  moment: { len: 2.3, gap: 16 },      // a big-play moment freezes the game this long while the camera circles; at least `gap` seconds of play between two
  fair: { near: 10, late: 1.0 },   // the computer waves for a fair catch when a tackler will be within `near` yards as the ball comes down (Classic only)
  kick: { converge: 16, contain: 6, fg: [14, 36], cpuPower: .85 },   // kick coverage holds its lane until `converge` yards from the ball, outside men stay `contain` yards wide; field goal range = fg[0] + power * fg[1] * leg
  replay: { secs: 3.2, speed: .5, wait: 1.0, gap: 75, scrub: 1.5 },      // instant replay: how much of the play, how slow, how long after the whistle, and the least game seconds between two replays that are not touchdowns
  loose: { chasers: 3 },                                    // how many players per team dive at a loose ball; the rest hold back
  cpu: { repeat: .3 },
  clock: [20, 20]                 // seconds that run off between plays when the clock was not stopped: [Thunder Ball, Classic]
};
// dice with a seed, so a strange play can be replayed: add ?seed=123 to the page address
let rs = 1; const R = () => { rs = (rs + 0x6D2B79F5) | 0; let t = Math.imul(rs ^ (rs >>> 15), 1 | rs); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const QS = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams('');
const PHYSICAL = { spd: 1, str: 1, agi: 1 }, FADES = { spd: 1, str: 1, agi: 1, tck: 1 };
const HALF_W = 26.667, GOAL = 50, POST = 3.89;
const BTN_ORDER = ['x', 'a', 'b', 'y', 'rb'];
const FALLBACK = { QB: ['RB', 'WR'], RB: ['WR', 'TE', 'DB'], WR: ['RB', 'DB', 'TE'], TE: ['WR', 'OL', 'LB'], OL: ['DL', 'TE', 'LB'], DL: ['OL', 'LB'], LB: ['DL', 'DB', 'TE'], DB: ['WR', 'LB', 'RB'], K: ['QB', 'WR'] };
let G = null;
FNT.G = () => G;
const dirOf = t => t === 0 ? 1 : -1;

/* =================== starting a match =================== */
FNT.startMatch = function (o) {
  const arcade = o.mode !== 'classic', yard = o.mode === 'backyard'; if (yard) { const ks = Object.keys(FNT.YARDS); o.stadium = FNT.backyard(FNT.YARDS[o.yardKind] ? o.yardKind : ks[[...String(o.home.id)].reduce((a, c) => a + c.charCodeAt(0), 0) % ks.length]); }      // Backyard: arcade rules on a yard field
  G = FNT.match = {
    o, arcade, yard, size: arcade ? 7 : 11, firstDown: yard ? 30 : arcade ? 20 : 10, qLen: (o.quarter || 5) * 60,
    teams: [o.home, o.away].map((team, i) => ({ team, i, score: 0, thunder: 0, thunderPlays: 0, humans: [], stats: { plays: 0, pass: 0, rush: 0, att: 0, comp: 0, td: 0, to: 0, sacks: 0, hits: 0, first: 0, pen: 0 }, byQ: [0, 0, 0, 0] })),
    humans: [], pstats: {}, stars: [], wall: yard && o.stadium.walls && (o.stadium.walls[0] || o.stadium.walls[1]) ? o.stadium.walls : null, quarter: 1, clock: 0, poss: 0, los: 0, ballX: 0, down: 1, ftd: 0, phase: 'none', phaseT: 0, t: 0, playT: 0,
    players: [], ball: { state: 'dead', x: 0, y: 1, z: 0, vx: 0, vy: 0, vz: 0, carrier: null, spin: 0 }, sel: null, plays: [null, null], meter: null, msg: null, flag: null, ot: null, paused: false, over: false, shake: 0, slow: 0, log: []
  };
  G.clock = G.qLen; G.seed = rs = (o.seed != null ? o.seed : QS.get('seed') != null ? +QS.get('seed') : (Date.now() ^ (Math.random() * 1e9))) | 0; G.dbg = { made: 0, miss: 0, last: '', call: ['', ''] };
  const COL = ['#38bdf8', '#f87171', '#4ade80', '#facc15'];
  (o.humans || []).forEach((h, i) => { const hu = { dev: h.dev, team: h.team, idx: i, color: COL[i % 4], pl: null, turbo: 1 }; G.humans.push(hu); G.teams[h.team].humans.push(hu); });
  G.diffAdj = [0, 0];
  if (G.teams[0].humans.length && !G.teams[1].humans.length) G.diffAdj[1] = [-12, 0, 10][o.difficulty == null ? 1 : o.difficulty];
  if (G.teams[1].humans.length && !G.teams[0].humans.length) G.diffAdj[0] = [-12, 0, 10][o.difficulty == null ? 1 : o.difficulty];
  FNT.view.begin(G);
  G.firstKick = 1;                       // the away team kicks off to start; the home team kicks off the second half
  if (o.practice) {                      // practice: no kickoff, no clock, no score. One play from one spot, over and over
    G.practice = { side: o.practice.side === 'def' ? 'def' : 'off', spot: o.practice.spot || 30, cur: { off: 0, def: 0 } };
    practiceNext(); say('PRACTICE', 'Pick a play. It comes back to this spot every time.', 2.4);
  } else if (!yard && !o.noIntro && FNT.save.settings.intro !== false) {      // the run-out: the home team comes out of the tunnel, then the kickoff
    G.phase = 'intro'; G.phaseT = 0; FNT.view.intro(true); say('', G.teams[0].team.name + ' ' + G.teams[0].team.mascot + ' take the field!  ·  A: skip', 4); FNT.sfx('cheer'); FNT.sfx('crowd');
  } else {
    say('KICKOFF', G.teams[0].team.name + ' vs ' + G.teams[1].team.name, 2.2);
    setupKickoff(1);
  }
  FNT.inGame = true;
};
FNT.endMatch = function () { if (G) G.cine = null; if (FNT.reel) FNT.reel.end(); if (FNT.view.hint) FNT.view.hint(''); FNT.inGame = false; if (G) { G.over = true; G.rp = null; } FNT.view.replayTag(null); FNT.view.end(); };

function say(big, small, secs) { G.msg = { big: big || '', small: small || '', t: secs || 2 }; FNT.view.banner(G.msg); }
function ps(pl) { const id = pl.d.id; return G.pstats[id] || (G.pstats[id] = { id, name: pl.d.name, team: pl.team, pos: pl.d.pos, pYd: 0, pAtt: 0, pCmp: 0, pTD: 0, int: 0, rYd: 0, rAtt: 0, cYd: 0, rec: 0, td: 0, tk: 0, sk: 0, pick: 0, bigHit: 0, ff: 0 }); }
function thunder(t, n) {
  if (!G.arcade) return; const T = G.teams[t]; if (T.thunderPlays > 0) return;
  T.thunder = clamp(T.thunder + n * (G.yard ? TUNE.yard.charge : 1), 0, 100);
  if (T.thunder >= 100) { T.thunderPlays = 4; T.thunder = 100; say('THUNDER!', T.team.name + ' are charged up', 2.2); FNT.sfx('thunder'); G.players.forEach(p => { if (p.team === t) effStats(p); }); }
}

/* =================== lining up =================== */
function pick(team, posList, taken) {
  // the best players for a list of spots, each player used once. A player who is resting is passed over while anyone else can play the spot
  const roster = G.teams[team].team.roster, out = [], rest = G.resting || {};
  for (const pos of posList) {
    let best = null, bv = -1;
    for (const tired of [false, true]) {
      for (const grp of [[pos], FALLBACK[pos] || []]) {
        for (const p of roster) { if (taken.has(p.id) || !grp.includes(p.pos) || (!tired && rest[p.id] && pos !== 'K')) continue; const v = FNT.ovr(p) + (pos === 'K' ? p.stats.kic : 0); if (v > bv) { bv = v; best = p; } }
        if (best) break;
      }
      if (best) break;
    }
    if (!best) for (const p of roster) { if (taken.has(p.id)) continue; const v = FNT.ovr(p); if (v > bv) { bv = v; best = p; } }
    if (!best) best = roster[0];
    taken.add(best.id); out.push(best);
  }
  return out;
}
/* light fatigue and substitutions. Energy belongs to the roster player (0 to 1), so it follows him through control switches,
   replays and line-ups. Only time spent running in a live play drains it, and only snaps give it back. */
const fatOn = () => TUNE.fatigue.on[G.arcade ? 0 : 1] && !G.practice && FNT.save.settings.fatigue !== false;      // Settings can turn fatigue and automatic substitutions off
const energy = d => { const e = G.nrg && G.nrg[d.id]; return e == null ? 1 : e; };
function tire(dt) {
  const F = TUNE.fatigue, N = G.nrg || (G.nrg = {}), on = G.onF || (G.onF = {});
  for (const p of G.players) { const v = H(p.vx, p.vz) / Math.max(1, p.maxV), id = p.d.id; on[id] = 1; N[id] = clamp(energy(p.d) - dt * (F.run * v * v + (p.turboOn ? F.turbo : 0)), 0, 1); }
}
function catchBreath() {                                    // once per snap: everyone gets some back, the bench gets more; then decide who sits
  const F = TUNE.fatigue, N = G.nrg || (G.nrg = {}), on = G.onF || {}, R = G.resting || (G.resting = {});
  for (const T of G.teams) for (const p of T.team.roster) {
    if (N[p.id] == null) continue; N[p.id] = clamp(N[p.id] + (on[p.id] ? F.rest : F.bench), 0, 1);
    const was = !!R[p.id]; if (!was && N[p.id] < F.out) R[p.id] = 1; else if (was && N[p.id] > F.back) delete R[p.id];
    if (was !== !!R[p.id]) { G.subs = (G.subs || 0) + (was ? 0 : 1); if (T.humans.length && on[p.id] !== undefined) FNT.toast(p.pos + ' ' + p.name + (was ? ' is back in' : ' is tired and comes out for a breather')); }
  }
  G.onF = {};
}
const NOPOW = {};
function effStats(pl) {
  const T = G.teams[pl.team], boost = T.thunderPlays > 0 ? 9 : 0, diff = G.diffAdj[pl.team], s = pl.d.stats, o = pl.st = {};
  const e = energy(pl.d), F = TUNE.fatigue, tired = fatOn() && e < F.tired ? (F.tired - e) / F.tired * F.cost : 0;
  for (const k in s) o[k] = clamp(s[k] + boost + (PHYSICAL[k] ? 0 : diff) - (FADES[k] ? tired : 0), 10, 110);
  const pw = pl.pow = pl.d.pow || NOPOW; if (pw.rocket) o.spd = Math.min(118, o.spd + 14);      // a created star's special powers      // computer skill level never changes speed, strength or agility
  pl.maxV = (4.3 + o.spd * 0.047) * (G.yard ? TUNE.yard.speed : G.arcade ? 1.08 : 1);
  const q = G.arcade ? TUNE.arcadeQuick : 1; pl.accel = (TUNE.accel[0] + (o.spd + o.agi) / 2 * TUNE.accel[1]) * q; pl.brake = (TUNE.brake[0] + o.agi * TUNE.brake[1]) * q;
}
function mkPl(team, d, x, z, job) {
  const pl = { team, d, x: clamp(x, -HALF_W + 1, HALF_W - 1), z, vx: 0, vz: 0, face: dirOf(team) > 0 ? 0 : Math.PI, state: 'norm', stT: 0, job: job || 'none', path: null, pi: 0, zone: null, man: null, ctrl: null, btn: null,
    elig: false, cool: 0, immune: 0, blockCool: 0, eng: null, engT: 0, jukeT: 0, anim: 'idle', animT: 0, stance: 'ready', sx: 0, sz: 0, spinA: 0, lunge: null, hitDone: false, wantX: 0, wantZ: 0 };
  pl.sx = pl.x; pl.sz = z; effStats(pl); G.players.push(pl); return pl;
}
function clearField() { G.returner = null; G.players.length = 0; G.humans.forEach(h => h.pl = null); G.ball.carrier = null; }
const W = (x, y, d) => [G.ballX - x * d, G.los + y * d];      // play spot -> field spot for the team attacking in direction d

function lineUp(offPlay, defPlay) {
  if (fatOn()) catchBreath();
  clearField(); const off = G.poss, def = 1 - off, d = dirOf(off), special = offPlay.kind === 'punt' || offPlay.kind === 'fg';
  const taken = new Set(), offP = pick(off, offPlay.slots.map(s => s.pos), taken);
  offPlay.slots.forEach((s, i) => {
    const [x, z] = W(s.x, s.y, d), pl = mkPl(off, offP[i], x, z, s.job);
    pl.slot = s; pl.path = s.path ? s.path.map(p => W(p[0], p[1], d)) : null; pl.elig = s.pos !== 'OL' && s.job !== 'qb' && s.job !== 'kick' && !special;
    pl.stance = s.pos === 'OL' ? (s.x === 0 ? 'hike' : 'stance') : s.job === 'qb' ? (s.y > -2 ? 'under' : 'ready') : s.pos === 'TE' && s.y === 0 ? 'stance' : 'ready';
    if (s.job === 'qb' || s.job === 'kick') G.qb = pl;
  });
  const elig = G.players.filter(p => p.elig); elig.forEach((p, i) => p.btn = BTN_ORDER[i] || null);
  const t2 = new Set(), slots = defPlay.slots.slice(0, G.size), defP = pick(def, slots.map(s => s.pos), t2), mans = [];
  slots.forEach((s, i) => {
    let sx = s.x, sy = s.y;
    if (offPlay.kind === 'punt' && i === slots.length - 1) { sx = 0; sy = 42; }      // the last man drops back to field the punt
    const [x, z] = W(sx, Math.min(sy, (GOAL + 9 - d * G.los) ), d), pl = mkPl(def, defP[i], x, z, s.job);
    pl.slot = s; pl.zone = W(s.zone[0], s.zone[1], d); pl.stance = s.pos === 'DL' ? 'stance' : 'ready';
    if (offPlay.kind === 'punt' && i === slots.length - 1) { pl.job = 'returner'; G.returner = pl; }
    if (s.job === 'man') mans.push(pl);
  });
  // man coverage: pair each man defender with the closest free receiver, and line him up across from that man
  const free = elig.slice();
  for (const m of mans) { let b = -1, bd = 1e9; free.forEach((r, i) => { const dd = Math.abs(r.x - m.x) + Math.abs(r.z - m.z) * .3; if (dd < bd) { bd = dd; b = i; } }); if (b >= 0) { m.man = free.splice(b, 1)[0]; m.x = m.sx = m.man.x; } else { m.job = 'zone'; } }
  G.ball.state = 'spot'; G.ball.x = G.ballX; G.ball.z = G.los; G.ball.y = .25; G.ball.carrier = null;
  G.playKind = offPlay.kind; G.offAtSnap = off; G.passed = false; G.handed = false; G.caught = false; G.thrower = null; G.changed = false; G.sack = false; G.crossed = false; G.opt = offPlay.opt || 0;
  assignHumans();
}
function assignHumans() {
  for (const T of G.teams) {
    const mine = G.players.filter(p => p.team === T.i), used = new Set();
    T.humans.forEach((h, k) => {
      let pl = null;
      if (k === 0 && G.returner && G.returner.team === T.i) pl = G.returner;
      else if (k === 0 && G.phase === 'kick' && T.i === G.poss) pl = G.qb;
      else if (T.i === G.poss && G.phase !== 'kick') { pl = k === 0 ? G.qb : mine.filter(p => p.elig && !used.has(p))[0]; }
      if (!pl) { const opts = mine.filter(p => !used.has(p)); const bx = G.ball.x, bz = G.ball.z; opts.sort((a, b) => (H(a.x - bx, a.z - bz) + (a.d.pos === 'DL' ? 9 : a.d.pos === 'OL' ? 30 : 0)) - (H(b.x - bx, b.z - bz) + (b.d.pos === 'DL' ? 9 : b.d.pos === 'OL' ? 30 : 0))); pl = opts[k === 0 ? Math.min(2, opts.length - 1) : 0] || opts[0]; }
      if (pl) { used.add(pl); take(h, pl); }
    });
  }
}
function take(h, pl) { if (h.pl) h.pl.ctrl = null; if (pl && pl.ctrl) pl.ctrl.pl = null; h.pl = pl; if (pl) pl.ctrl = h; }
function cycle(h, step) {
  const opts = G.players.filter(p => p.team === h.team && (!p.ctrl || p.ctrl === h) && (h.team !== G.poss || G.phase !== 'presnap' || p.elig));
  if (!opts.length) return; opts.sort((a, b) => a.x - b.x || a.z - b.z); const i = opts.indexOf(h.pl); take(h, opts[(i + step + opts.length) % opts.length]);
}
function switchNearBall(h) {
  const b = G.ball, pre = G.phase === 'presnap' && h.team === G.poss, opts = G.players.filter(p => p.team === h.team && !p.ctrl && p.state !== 'down' && (!pre || p.elig));
  if (!opts.length) return; const tx = b.state === 'air' ? b.tx : b.x, tz = b.state === 'air' ? b.tz : b.z;
  opts.sort((a, c) => H(a.x - tx, a.z - tz) - H(c.x - tx, c.z - tz)); take(h, opts[0]);
}

/* =================== kickoffs =================== */
function setupKickoff(kickTeam) {
  clearField(); const d = dirOf(kickTeam), rec = 1 - kickTeam, n = G.size;
  G.poss = kickTeam; G.kicking = kickTeam; G.los = -10 * d; G.ballX = 0; G.playKind = 'kickoff'; G.opt = 0; G.offAtSnap = kickTeam; G.changed = false; G.passed = G.handed = G.caught = false; G.pat = false; G.flag = null; G.plays = [null, null];
  const tk = new Set(), kp = pick(kickTeam, ['K'].concat(Array(n - 1).fill(0).map((_, i) => ['DB', 'LB', 'DB', 'LB', 'DL'][i % 5])), tk);
  kp.forEach((p, i) => { const pl = mkPl(kickTeam, p, i === 0 ? 0 : -24 + (i - 1) * 48 / (n - 2), G.los - (i === 0 ? 6 : 1.5) * d, i === 0 ? 'kick' : 'cover'); if (i === 0) G.qb = pl; pl.stance = 'ready'; });
  const tr = new Set(), rp = pick(rec, ['WR', 'RB'].concat(Array(n - 2).fill(0).map((_, i) => ['TE', 'OL', 'LB', 'OL', 'RB'][i % 5])), tr);
  rp.forEach((p, i) => {
    let x, z; if (i === 0) { x = 0; z = 44 * d; } else if (i === 1) { x = 11; z = 36 * d; } else { const k = i - 2, m = n - 2; x = -22 + k * 44 / (m - 1); z = (k % 2 ? 14 : 4) * d; }
    const pl = mkPl(rec, p, x, z, i === 0 ? 'returner' : 'block'); pl.face = d > 0 ? Math.PI : 0; if (i === 0) G.returner = pl;
  });
  G.ball.state = 'spot'; G.ball.x = 0; G.ball.z = G.los; G.ball.y = .3; G.ball.carrier = null;
  G.phase = 'kick'; G.phaseT = 0; assignHumans(); startMeter('kickoff', kickTeam);
  FNT.view.cut();
}
function startMeter(kind, team) {
  const hu = G.teams[team].humans[0] || null, k = G.qb ? G.qb.st.kic : 60;
  G.meter = { kind, team, hu, stage: 0, t: 0, power: 0, aim: 0, kic: k, cpuAt: .8 + R() * .5 };
  G.phase = 'meter'; G.phaseT = 0; FNT.view.meter(G.meter);
}
function updMeter(dt) {
  const m = G.meter; m.t += dt;
  const v = m.stage === 0 ? 1 - Math.abs(1 - (m.t * 1.25) % 2) : Math.sin(m.t * (5.2 - m.kic * .022));
  m.cur = v; let press = false;
  if (m.hu) { const dv = FNT.device(m.hu.dev); press = !!(dv && dv.hit.a) && m.t > .25; }
  else if (m.t > m.cpuAt) { press = true; m.cur = m.stage === 0 ? clamp(.78 + R() * .22, 0, 1) : (R() - .5) * 2 * clamp(1.05 - m.kic / 100, .05, .9); }
  if (press) {
    if (m.stage === 0) { m.power = m.cur; m.stage = 1; m.t = 0; m.cpuAt = .35 + R() * .3; }
    else { m.aim = m.cur; G.meter = null; FNT.view.meter(null); doKick(m); return; }
  }
  FNT.view.meter(m);
}
function doKick(m) {
  const b = G.ball, d = dirOf(m.team), k = G.qb; if (k) { k.state = 'kick'; k.stT = .5; k.animT = 0; }
  FNT.sfx('kick'); G.phase = 'live'; G.playT = 0; b.state = 'kick'; b.t = 0; b.fx = b.x; b.fz = b.z; b.kind = m.kind; b.carrier = null; b.kickTeam = m.team; G.fair = false;
  const leg = .58 + m.kic / 240;
  if (m.kind === 'fg') {
    const need = (GOAL - d * G.los) + 7, range = TUNE.kick.fg[0] + m.power * TUNE.kick.fg[1] * leg, lat = m.aim * need * .16 + (R() - .5) * 1.5;
    b.fz = G.los - 7 * d; b.fx = G.ballX; b.z = b.fz; b.tz = GOAL * d + 6 * d; b.tx = b.fx + (0 - b.fx) * 1 + lat * 1.15; b.dur = 1.5 + need * .012;
    b.good = range >= need && Math.abs(lat) < POST - .25; b.h = b.good ? 9 + need * .08 : (range < need ? 3.2 : 9); if (range < need) { b.tz = GOAL * d - (need - range) * d * .8; }
    b.need = need; G.players.forEach(p => { p.job = 'none'; });
  } else {
    const dist = m.kind === 'punt' ? 24 + m.power * 30 * leg : 36 + m.power * 30 * leg;
    b.tz = b.z + dist * d; b.tx = clamp(b.x + m.aim * 14, -HALF_W - 3, HALF_W + 3); b.dur = m.kind === 'punt' ? 2.5 + m.power * 1.1 : 2.8 + m.power * .9; b.h = m.kind === 'punt' ? 16 + m.power * 8 : 14 + m.power * 6;
    if (m.kind === 'punt') { b.fz = G.qb.z; b.fx = G.qb.x; G.players.forEach(p => { if (p.team === m.team) p.job = 'cover'; else if (p.job !== 'returner') p.job = 'block'; }); }
  }
}

/* =================== the snap, passes and handoffs =================== */
function snap() {
  G.phase = 'live'; G.playT = 0; G.shownAt = null; G.purs = null; G.pull = false; G.stars = []; FNT.sfx('hike'); const b = G.ball; G.teams[G.poss].stats.plays++;
  if (G.playKind === 'fg' || G.playKind === 'punt') { b.x = G.qb.x; b.z = G.qb.z; startMeter(G.playKind, G.poss); return; }
  b.state = 'held'; b.carrier = G.qb; G.qb.hasBall = true;
  G.players.forEach(p => { p.aiT = R() * .2; });
  const q = G.qb; q.decideAt = 1.2 + R() * 1.1 - q.st.awr / 300; q.dropZ = q.z - dirOf(q.team) * (q.slot.y > -2 ? 5 : 2);
}
function throwTo(q, r, lob) {
  if (!r || G.passed || G.ball.carrier !== q) return; const b = G.ball, dq = dirOf(q.team), PS = TUNE.pass;
  G.passed = true; G.thrower = q; q.hasBall = false; q.state = 'throw'; q.stT = .45; q.animT = 0;
  const pressure = G.players.some(p => p.team !== q.team && p.state !== 'down' && H(p.x - q.x, p.z - q.z) < 2.2), moving = H(q.vx, q.vz) > 3;
  let tx = r.x, tz = r.z, dur = 0, sp = (17 + q.st.thp * .15) * (lob ? PS.lobSpeed : 1);
  for (let i = 0; i < 3; i++) { const dist = H(tx - q.x, tz - q.z); dur = clamp(dist / sp, .28, 2.6) + (dist > 22 ? (dist - 22) * .012 : 0); tx = r.x + r.vx * dur * .92; tz = r.z + r.vz * dur * .92; }
  const dist = H(tx - q.x, tz - q.z), max = 28 + q.st.thp * .42; let err = (100 - q.st.tha) / 100 * (1.2 + dist * .11 + Math.max(0, dist - 18) * .16) * (pressure ? 1.8 : 1) * (moving ? 1.35 : 1);
  if (dist > max) { const k = max / dist; tx = q.x + (tx - q.x) * k; tz = q.z + (tz - q.z) * k; err += 1.5; }
  const a = R() * 6.283, rr = R() * err; b.tx = tx + Math.cos(a) * rr; b.tz = tz + Math.sin(a) * rr;
  b.state = 'air'; b.t = 0; b.dur = dur; b.fx = q.x; b.fz = q.z; b.h = lob ? PS.lobHeight[0] + dist * PS.lobHeight[1] : PS.height[0] + dist * PS.height[1]; b.lob = !!lob; b.passId = (G.passId = (G.passId || 0) + 1); b.target = r; b.carrier = null; b.kind = 'pass';
  G.teams[q.team].stats.att++; ps(q).pAtt++; FNT.sfx('throw');
  // the thrower's player now follows the ball: he takes over the receiver unless a teammate already has him
  if (q.ctrl && !r.ctrl) { const h = q.ctrl; take(h, r); }
}
function handoff() {
  const q = G.qb, r = G.players.find(p => p.team === G.poss && p.job === 'run'); G.handed = true;
  if (!r || G.ball.carrier !== q || q.state === 'down') return;
  q.hasBall = false; r.hasBall = true; G.ball.carrier = r; r.pi = 0; ps(r).rAtt++; G.shownAt = G.playT;
  if (q.ctrl && !r.ctrl) take(q.ctrl, r);
  q.job = 'block';
}
/* the option: the quarterback runs at the edge with a back trailing him. He keeps it, or pitches before he crosses the line.
   A pitch here is a clean hand-to-hand toss: it cannot be dropped, and it cannot go forward. */
function pitchMan(q) { const d = dirOf(q.team), r = G.players.find(p => p.team === q.team && p.job === 'run' && p.state === 'norm' && p !== q); return r && H(r.x - q.x, r.z - q.z) < TUNE.option.reach && d * (r.z - q.z) <= .5 ? r : null; }
function pitch(q) {
  const r = pitchMan(q); if (!r || G.handed || G.ball.carrier !== q || q.state === 'down') return false;
  G.handed = true; giveBall(r, 'pitch'); r.pi = 99; ps(r).rAtt++; q.job = 'block'; G.pitches = (G.pitches || 0) + 1; FNT.view.pop(r.x, r.z, 'PITCH'); FNT.sfx('whoosh'); return true;
}
function keepIt(q) { if (G.handed) return; G.handed = true; ps(q).rAtt++; G.keeps = (G.keeps || 0) + 1; }
function optionAI(q) {
  const d = dirOf(q.team), O = TUNE.option;
  if (d * (q.z - G.los) > 0) { keepIt(q); carrierAI(q); return; }
  const [df, dd] = near(q, 1 - q.team, x => !x.eng);
  if (df && dd < O.read) { const r = pitchMan(q); if (r && H(df.x - r.x, df.z - r.z) > dd + 3 && pitch(q)) return; }
  const wide = Math.abs(q.x - G.ballX) > 4.5; go(q, q.x + G.opt * (wide ? 3 : 6), q.z + d * (wide ? 6 : 2.5));      // a few steps toward the edge, then downhill at the line
}
/* big-play moments: the game freezes, the camera swings all the way around the player, and big words fill the screen */
const SHOUTS = { truck: ['TRUCKED!', 'PANCAKE!', 'FREIGHT TRAIN!', 'RUN HIM OVER!'], leap: ['AIR MAIL!', 'SKY WALKER!', 'UP AND OVER!'], hit: ['BOOM!', 'LIGHTS OUT!', 'DE-CLEATED!', 'WHAT A HIT!'], sack: ['SACKED!', 'GET DOWN!'], pick: ['PICKED OFF!', 'THIEF!'], bomb: ['BOMB!', 'DEEP STRIKE!'], house: ['TO THE HOUSE!', 'SEE YA!', 'GONE!'], juke: ['ANKLE BREAKER!', 'SHAKE AND BAKE!'], spin: ['SPIN CYCLE!'], stiff: ['STIFF ARM!', 'GET OFF ME!'] };
function showcase(pl, kind, small) {
  if (FNT.save.settings.moments === false || G.show || G.rp || !pl || G.t < (G.nextShow || 0)) return false;
  const l = SHOUTS[kind]; G.moments = (G.moments || 0) + 1; G.nextShow = G.t + TUNE.moment.gap;
  G.show = { x: pl.x, z: pl.z, t: 0, len: TUNE.moment.len, kind, big: l[G.moments % l.length] }; FNT.view.moment(G.show.big, small || pl.d.name); FNT.sfx('thunder'); return true;
}
function showStep(dt) {
  const s = G.show; s.t += dt; for (const h of G.humans) { const dv = FNT.device(h.dev); if (dv && dv.hit.a && s.t > .5) s.t = s.len; }
  if (s.t >= s.len) { G.show = null; FNT.view.moment(null); } FNT.view.draw(G, 0);
}
/* Backyard fields with a wall or fence: nobody goes out of bounds there, and a runner next to it can jump off it (or off a parked car) over the tacklers */
const nearWall = pl => G.wall && ((G.wall[0] && pl.x < -HALF_W + TUNE.yard.reach) || (G.wall[1] && pl.x > HALF_W - TUNE.yard.reach));
function leap(pl) { const side = pl.x < 0 ? -1 : 1; pl.state = 'hurdle'; pl.stT = TUNE.yard.leap; pl.animT = 0; pl.leap = TUNE.yard.leap; pl.moveCool = 1.6; pl.vx = -side * 6; pl.vz += dirOf(pl.team) * 4; G.leaps = (G.leaps || 0) + 1; FNT.sfx('whoosh'); FNT.view.pop(pl.x, pl.z, 'OFF THE ' + FNT.yardSpot(G.o.stadium, pl.x, pl.z) + '!'); }
/* truck: lower the shoulder and run through the tackler in front of you. Strength against strength; the loser of the collision ends up on his back */
function truck(pl) { pl.state = 'truck'; pl.stT = TUNE.truck.secs; pl.animT = 0; pl.moveCool = TUNE.truck.cool; FNT.sfx('whoosh'); if (pl.ctrl) FNT.view.pop(pl.x, pl.z, 'TRUCK'); }
function truckOver(df, car) {
  const a = Math.atan2(df.x - car.x, df.z - car.z); df.state = 'down'; df.stT = 1.6; df.downAnim = 'flatten'; df.animT = 0; df.vx = Math.sin(a) * 7; df.vz = Math.cos(a) * 7; df.slide = .3; df.cool = TUNE.tackle.missCool;
  car.vx *= .88; car.vz *= .88; car.helpT = TUNE.tackle.helpT; G.shake = .35; G.trucks = (G.trucks || 0) + 1; G.dbg.miss++; FNT.sfx('bighit'); FNT.view.spark(df.x, df.z); FNT.view.pop(car.x, car.z, 'TRUCKED!'); thunder(car.team, 6);
  if (car.ctrl) FNT.rumble(FNT.device(car.ctrl.dev), 1, 250); showcase(car, 'truck', car.d.name + ' runs over ' + df.d.name);
}
function juke(pl, jx, jz) { const side = (jx * Math.cos(pl.face) - jz * Math.sin(pl.face)) >= 0 ? 1 : -1; jukeGo(pl, Math.cos(pl.face) * side, -Math.sin(pl.face) * side); FNT.view.pop(pl.x, pl.z, 'JUKE'); }
// the juke itself: a hard sideways jump of about two yards (TUNE.juke) while tacklers reaching for him mostly miss
function jukeGo(pl, ux, uz) { pl.jukeT = TUNE.juke.secs; pl.jukeX = ux; pl.jukeZ = uz; pl.vx += ux * 4; pl.vz += uz * 4; pl.moveCool = .8; G.jukes = (G.jukes || 0) + 1; FNT.sfx('whoosh'); }
function giveBall(pl, how) {
  const b = G.ball; G.players.forEach(p => p.hasBall = false); pl.hasBall = true; b.carrier = pl; b.state = 'held';
  if (how === 'int' || how === 'fumble') { const prev = how === 'int' ? G.offAtSnap : b.last; if (pl.team !== prev) { G.teams[prev].stats.to++; G.flip = { t: 0, len: TUNE.flip.secs, pl, dir: dirOf(pl.team) }; G.flips = (G.flips || 0) + 1; } G.changed = pl.team !== G.offAtSnap; }
  if (!pl.ctrl) { const T = G.teams[pl.team]; if (T.humans.length) { const h = (G.thrower && G.thrower.team === pl.team && T.humans.find(x => x.pl === pl)) || T.humans[0]; take(h, pl); } }
}

/* =================== tackling: the hit stick lives here =================== */
function tryTackle(df, car, kind) {
  if (car.state === 'down' || df.cool > 0 || G.phase !== 'live') return;
  df.cool = .45;
  if (car.leap > 0 && car.animT > .05) { miss(df, kind, car); showcase(car, 'leap'); return; }      // in the air off the wall: nobody can reach him
  if (car.state === 'hurdle' && kind !== 'hit' && car.animT > .08 && car.animT < .5) { miss(df, kind, car); return; }
  // One roll per attempt. What matters: the two players' ratings, where the tackler is (head-on, side, behind),
  // how fast he is closing, whether a teammate just hit the runner, and what move the runner is making.
  const K = TUNE.tackle, cs = H(car.vx, car.vz), rx = df.x - car.x, rz = df.z - car.z, rd = H(rx, rz) || 1;
  const ahead = cs > 1 ? (rx * car.vx + rz * car.vz) / (rd * cs) : 0, closing = -((df.vx - car.vx) * rx + (df.vz - car.vz) * rz) / rd;
  let p = K.base + (df.st.tck - (car.st.str + car.st.agi) / 2) * K.perPoint, why = ahead > .5 ? 'head-on' : ahead < -.5 ? 'from behind' : 'side';
  p += ahead > .5 ? K.headOn : ahead < -.5 ? K.behind : 0;
  if (kind === 'stand' && closing < .5 && ahead < .3 && cs > 3) { p += K.reach; why = 'reaching'; }          // the runner is pulling away: an arm tackle
  p += clamp((closing - 4) * K.closing, 0, K.closingMax);
  if ((car.helpT || 0) > 0) { p += K.help; why += ' with help'; }
  if (kind === 'dive') p += .04; if (kind === 'hit') p += .26;
  if (df.pow.hammer) p += .2;
  if (car.state === 'spin') p -= .5; if (car.jukeT > 0) p -= .32;
  if (car.state === 'truck') { const fx = Math.sin(car.face), fz = Math.cos(car.face); if (fx * (df.x - car.x) + fz * (df.z - car.z) > -.2 && R() < clamp(TUNE.truck.base + (car.st.str - df.st.str) / TUNE.truck.perStr - (kind === 'hit' ? .2 : 0) + (car.pow.tank ? .2 : 0), .2, .92)) { truckOver(df, car); return; } }
  if (car.state === 'stiff') { const fx = Math.sin(car.face), fz = Math.cos(car.face), dx = df.x - car.x, dz = df.z - car.z; if (fx * dx + fz * dz > -.2) p -= .34; }
  if (car === G.qb && !G.passed && car.z * dirOf(car.team) < G.los * dirOf(car.team)) p += .15;
  p = clamp(p, .08, .97); if (car.pow.tank) p *= TUNE.powers.tank; G.dbg.last = df.d.name + ' on ' + car.d.name + ': ' + kind + ', ' + why + ', ' + Math.round(p * 100) + '%';
  if (R() > p) { G.dbg.miss++; G.dbg.last += ' MISSED'; const mv = car.jukeT > 0 ? 'juke' : car.state === 'spin' ? 'spin' : car.state === 'stiff' ? 'stiff' : null; miss(df, kind, car); if (mv) showcase(car, mv); return; }
  G.dbg.made++;
  const big = kind === 'hit' || df.pow.hammer || (ahead > -.3 && H(df.vx - car.vx, df.vz - car.vz) > 11 && R() < (G.yard ? TUNE.yard.bigHit : .25)), dd = dirOf(car.team);
  let pf = big ? (G.arcade ? .17 : .075) + (df.st.str - car.st.str) / 350 : (G.arcade ? .028 : .012);
  if (car.state === 'spin' || car.state === 'hurdle') pf += .04;
  const ang = Math.atan2(car.x - df.x, car.z - df.z);
  car.state = 'down'; car.stT = 9; car.downAnim = big ? 'flatten' : (R() < .5 ? 'down' : 'facedown'); car.animT = 0;
  if (big) { car.vx = Math.sin(ang) * 9; car.vz = Math.cos(ang) * 9; car.slide = .3; G.shake = .4; G.slow = .14; G.hl = 'BIG HIT'; FNT.sfx('bighit'); FNT.view.spark(car.x, car.z); G.teams[df.team].stats.hits++; ps(df).bigHit++; thunder(df.team, 10); if (df.ctrl) FNT.rumble(FNT.device(df.ctrl.dev), 1, 300); if (car.ctrl) FNT.rumble(FNT.device(car.ctrl.dev), .8, 250); }
  else { car.vx *= .2; car.vz *= .2; FNT.sfx('hit'); }
  if (kind !== 'stand') { df.state = 'down'; df.stT = .75; df.downAnim = 'facedown'; df.animT = 0; }
  ps(df).tk++;
  if (R() < clamp(pf, 0, .4)) {                               // fumble: the ball pops out and the play stays alive
    const b = G.ball; car.hasBall = false; b.carrier = null; b.state = 'loose'; b.t = 0; b.x = car.x; b.z = car.z; b.y = 1.2; const a = R() * 6.283, s = 4 + R() * 5;
    b.vx = Math.sin(a) * s; b.vz = Math.cos(a) * s - dd * 1; b.vy = 5 + R() * 3; b.last = car.team; ps(df).ff++; say('FUMBLE!', '', 1.2); FNT.sfx('crowd'); return;
  }
  const sack = car === G.qb && !G.passed && !G.handed && car.team === G.offAtSnap && dd * car.z < dd * G.los && !G.opt;
  if (sack) { G.sack = true; G.teams[df.team].stats.sacks++; ps(df).sk++; thunder(df.team, 12); }
  if (big || sack) G.stars.push({ d: df.d, team: df.team, what: sack ? 'Sack' : 'Big hit' });
  if (big || sack) showcase(car, sack ? 'sack' : 'hit', df.d.name + (sack ? ' gets the quarterback' : ' lays the wood'));
  endPlay('tackle', car, big ? (sack ? 'SACKED!' : 'BIG HIT!') : sack ? 'SACK!' : '', df);
}
function miss(df, kind, car) {
  if (kind === 'stand') { df.state = 'stumble'; df.stT = .45; df.animT = 0; } else { df.state = 'down'; df.stT = 1.05; df.downAnim = 'facedown'; df.animT = 0; }
  // the same defender cannot roll again right away; the runner is knocked off stride, and the next tackler gets help
  const K = TUNE.tackle; df.cool = K.missCool; car.helpT = K.helpT; car.vx *= K.shrug; car.vz *= K.shrug;
  if (R() < .5 && car.ctrl) FNT.view.pop(car.x, car.z, 'BROKEN TACKLE');
}
function startHit(pl, fx, fz) {
  // hit stick: a hard lunge the way the stick was pushed. Land it and it is a big hit; miss and you are on the turf.
  if (pl.state !== 'norm' || pl.hitCool > 0) return; const m = H(fx, fz);
  if (m < .1) { fx = Math.sin(pl.face); fz = Math.cos(pl.face); } else { fx /= m; fz /= m; }
  pl.state = 'hitstick'; pl.stT = .3; pl.animT = 0; pl.lunge = [fx, fz]; pl.hitDone = false; pl.face = Math.atan2(fx, fz); pl.hitCool = 1.1; FNT.sfx('whoosh');
}
function hitContact(pl) {
  // while lunging: flatten whoever is in the way
  for (const o of G.players) {
    if (o.team === pl.team || o.state === 'down') continue; if (H(o.x - pl.x, o.z - pl.z) > 1.45) continue;
    pl.hitDone = true;
    if (o === G.ball.carrier && G.phase === 'live') { tryTackle(pl, o, 'hit'); return; }
    // not the ball carrier: a block-shedding blast, a cheap shot, or a flag
    const late = G.phase === 'dead' && G.phaseT > .45, recv = G.phase === 'live' && o.elig && !o.hasBall && (G.ball.state === 'air' || !G.passed) && o.team === G.offAtSnap && G.ball.carrier === G.qb;
    o.state = 'down'; o.stT = 1.5; o.downAnim = 'flatten'; o.animT = 0; const a = Math.atan2(o.x - pl.x, o.z - pl.z); o.vx = Math.sin(a) * 7; o.vz = Math.cos(a) * 7; o.slide = .25; if (o.eng) { o.eng.eng = null; o.eng = null; }
    pl.state = 'norm'; pl.stT = 0; G.shake = .3; FNT.sfx('bighit'); FNT.view.spark(o.x, o.z);
    if (!G.arcade && !G.flag) {
      if (late) G.flag = { on: pl.team, name: 'Late Hit', yards: 15, auto: true, dead: true };
      else if (recv && G.ball.state !== 'air' && Math.abs(o.z - G.los) > 5) G.flag = { on: pl.team, name: 'Illegal Contact', yards: 5, auto: true };
      else if (recv && G.ball.state === 'air' && o === G.ball.target) G.flag = { on: pl.team, name: 'Pass Interference', yards: 15, auto: true };
      if (G.flag) { FNT.view.pop(pl.x, pl.z, 'FLAG'); FNT.sfx('whistle'); }
    } else if (late || G.phase === 'dead') FNT.view.pop(o.x, o.z, 'LATE HIT!');
    return;
  }
}

/* =================== what each player does =================== */
function near(pl, team, pred) { let b = null, bd = 1e9; for (const o of G.players) { if (o.team !== team || o === pl || o.state === 'down' || (pred && !pred(o))) continue; const d = H(o.x - pl.x, o.z - pl.z); if (d < bd) { bd = d; b = o; } } return b ? [b, bd] : [null, 1e9]; }
function go(pl, x, z, k) { pl.wantX = x - pl.x; pl.wantZ = z - pl.z; const m = H(pl.wantX, pl.wantZ); if (m > .35) { pl.wantX *= (k || 1) / m; pl.wantZ *= (k || 1) / m; } else { pl.wantX *= .6; pl.wantZ *= .6; } }
// Where can this defender meet the runner if the runner keeps going the way he is? Looks ahead a limited time only.
function meet(pl, t, maxT) {
  const dx = t.x - pl.x, dz = t.z - pl.z, s = pl.maxV, a = t.vx * t.vx + t.vz * t.vz - s * s, b = 2 * (dx * t.vx + dz * t.vz), c = dx * dx + dz * dz; let tm = maxT;
  if (Math.abs(a) < .01) { if (b < 0) tm = -c / b; } else { const q = b * b - 4 * a * c; if (q >= 0) { const r = Math.sqrt(q), t1 = (-b - r) / (2 * a), t2 = (-b + r) / (2 * a); tm = t1 > 0 && t2 > 0 ? Math.min(t1, t2) : Math.max(t1, t2); } }
  if (!(tm > 0) || tm > maxT) tm = maxT; return [t.x + t.vx * tm, t.z + t.vz * tm];
}
// Who does what when chasing the ball: the nearest attack, the widest man on each side keeps the runner inside, the deepest stays over the top.
function pursuitRoles(car) {
  const P = G.purs || (G.purs = { t: -1, car: null }); if (P.car === car && G.t - P.t < .15) return; P.car = car; P.t = G.t;
  const d = dirOf(car.team), D = G.players.filter(o => o.team !== car.team && o.state !== 'down' && o.state !== 'engaged'); D.forEach(o => { o.role = 'attack'; });
  if (D.length < 3) return; D.sort((a, b) => H(a.x - car.x, a.z - car.z) - H(b.x - car.x, b.z - car.z));
  const rest = D.slice(2).filter(o => d * (o.z - car.z) > -1); if (!rest.length) return;
  const deep = rest.reduce((m, o) => d * o.z > d * m.z ? o : m); if (d * (deep.z - car.z) > 5) deep.role = 'deep';
  for (const side of [-1, 1]) { let w = null; for (const o of rest) if (o.role === 'attack' && side * (o.x - car.x) > 1 && (!w || side * o.x > side * w.x)) w = o; if (w) w.role = 'contain'; }
}
function pursue(pl, car) {
  pursuitRoles(car); const U = TUNE.pursuit, d = dirOf(car.team), dist = H(car.x - pl.x, car.z - pl.z);
  if (dist < U.direct) { go(pl, car.x + car.vx * .12, car.z + car.vz * .12); return; }      // close: go straight at him, which also fixes an overrun
  let [tx, tz] = meet(pl, car, U.look);
  if (pl.role === 'contain' && dist > 4) { tx += (pl.x >= car.x ? 1 : -1) * U.containOut; tz += d * 1; }
  else if (pl.role === 'deep' && dist > 8) { tx = car.x * .75 + tx * .25; tz = d > 0 ? Math.max(tz, car.z + U.deepCushion) : Math.min(tz, car.z - U.deepCushion); }
  go(pl, clamp(tx, -HALF_W, HALF_W), tz);
}
function chase(pl, t) { const d = H(t.x - pl.x, t.z - pl.z), lead = Math.min(1.1, d / (pl.maxV + 1)) * .75; go(pl, t.x + t.vx * lead, t.z + t.vz * lead); }

function carrierAI(pl) {
  const d = dirOf(pl.team); let best = 0, bs = -1e9;
  for (let a = -75; a <= 75; a += 15) {
    const r = a * Math.PI / 180, dx = Math.sin(r), dz = Math.cos(r) * d; let s = Math.cos(r) * 5;
    for (const o of G.players) { if (o.team === pl.team || o.state === 'down' || o.eng) continue; const ox = o.x - pl.x, oz = o.z - pl.z, dist = H(ox, oz); if (dist > 11) continue; const along = (ox * dx + oz * dz) / (dist || 1); if (along > .1) s -= along * (11 - dist) * .95; }
    const nx = pl.x + dx * 5; if (Math.abs(nx) > HALF_W - 2) s -= (Math.abs(nx) - HALF_W + 2) * 3;
    if (pl.lane != null && Math.abs(r - pl.lane) < .01) s += .9;                       // stick with the lane already chosen unless another is clearly better
    if (s > bs) { bs = s; best = r; }
  }
  pl.lane = best; pl.wantX = Math.sin(best); pl.wantZ = Math.cos(best) * d;
  const [o, od] = near(pl, 1 - pl.team, x => !x.eng);
  if (G.wall && o && od < 3.6 && pl.state === 'norm' && (pl.moveCool || 0) <= 0 && nearWall(pl) && R() < 5 * (G.dt || .03)) leap(pl);      // by the wall with a tackler closing: up and over
  if (o && od < 2.3 && pl.state === 'norm' && (pl.moveCool || 0) <= 0 && R() < (1.5 + pl.st.agi / 30) * (G.dt || .03)) { const m = R(); pl.moveCool = 1.6; if (nearWall(pl) && m < .6) leap(pl); else if (m < .4) jukeGo(pl, o.x > pl.x ? -.5 : .5, 0); /* the computer's juke is a shorter step, so scoring stays where it was */ else if (m < .7) { pl.state = 'spin'; pl.stT = .45; pl.animT = 0; } else if (m < .92 || pl.st.str < 70) { pl.state = 'stiff'; pl.stT = .6; pl.animT = 0; } else truck(pl); }
}
function blockAI(pl, protect, downfield) {
  if (pl.blockCool > 0) { go(pl, protect.x, protect.z + dirOf(pl.team) * 2, .5); return; }
  const d = dirOf(pl.team); let b = null, bs = 1e9;
  for (const o of G.players) {
    if (o.team === pl.team || o.state === 'down' || (o.eng && o.eng !== pl) || o.immune > 0) continue;
    const dm = H(o.x - pl.x, o.z - pl.z), dp = H(o.x - protect.x, o.z - protect.z); if (dm > (downfield ? 11 : 6)) continue;
    if (o.claim && o.claim !== pl && o.claimT > G.t && o.claim.state !== 'down' && dp > 2.5) continue;      // a teammate already has him, unless he is about to get home
    const s = dm + dp * .6 + (downfield && (o.z - protect.z) * d < -2 ? 12 : 0) - (pl.tgt === o ? 2 : 0); if (s < bs) { bs = s; b = o; }
  }
  if (!b) { if (downfield) go(pl, protect.x + (pl.x > protect.x ? 3 : -3), protect.z + d * 5, .9); else go(pl, pl.sx, pl.sz - d * 1.2, .7); return; }
  pl.tgt = b; b.claim = pl; b.claimT = G.t + .6;
  // stand between the rusher and the man being protected
  const k = downfield ? .25 : .32, tx = b.x + (protect.x - b.x) * k, tz = b.z + (protect.z - b.z) * k;
  if (!downfield && H(tx - pl.sx, tz - pl.sz) > 5.5) { go(pl, pl.sx, pl.sz - d * 1.2, .7); return; }
  go(pl, tx, tz);
  if (H(b.x - pl.x, b.z - pl.z) < 1.25 && !b.eng && b.state === 'norm' && pl.state === 'norm') {
    b.eng = pl; pl.eng = b; b.state = 'engaged'; pl.state = 'blocking';
    b.engT = clamp(1.05 + (pl.st.blk + pl.st.str * .5 - b.st.str - b.st.tck * .5) / 34 + R() * .7, .3, 3.4) * (b.ctrl ? .7 : 1) + (G.playKind === 'run' ? .45 : 0);
  }
}
function think(pl) {
  const b = G.ball, car = b.carrier, d = dirOf(pl.team), offD = dirOf(G.offAtSnap); pl.wantX = pl.wantZ = 0; pl.watch = null;
  if (b.state === 'loose') { const me = H(b.x - pl.x, b.z - pl.z); let closer = 0; for (const o of G.players) if (o.team === pl.team && o !== pl && o.state !== 'down' && H(b.x - o.x, b.z - o.z) < me) closer++;
    if (closer < TUNE.loose.chasers || me < 3) go(pl, b.x, b.z); else go(pl, b.x + (pl.x - b.x) * .5, b.z - d * 4, .8); return; }
  if (b.state === 'kick') {
    if (b.kind === 'fg') return;
    if (pl.job === 'returner') {
      if (!G.fair && !G.arcade && b.dur - b.t < TUNE.fair.late) { const kd = dirOf(b.kickTeam); if (kd * b.tz < GOAL && near({ x: b.tx, z: b.tz }, b.kickTeam)[1] < TUNE.fair.near) fairCatch(pl); }
      go(pl, clamp(b.tx, -HALF_W + 1, HALF_W - 1), clamp(b.tz, -GOAL - 8, GOAL + 8)); return;
    }
    if (pl.team === b.kickTeam) { const K = TUNE.kick, k = clamp(1 - (Math.abs(b.tz - pl.z) - 4) / K.converge, 0, 1), wide = Math.abs(pl.sx) > 14 ? Math.sign(pl.sx) * K.contain : 0;    // stay in the lane, squeeze late; outside men keep the returner inside
      go(pl, pl.sx + (b.tx + wide - pl.sx) * k, b.tz, .95); return; }
    go(pl, pl.sx * .7, pl.sz + (G.returner ? (G.returner.z - pl.sz) * .35 : 0), .7); return;
  }
  if (car === pl) {
    if (pl === G.qb && !G.passed && !G.handed && pl.team === G.offAtSnap && G.playKind !== 'kickoff') { qbAI(pl); return; }
    if (pl.job === 'run' && pl.path && pl.pi < pl.path.length - 1) { const p = pl.path[pl.pi]; go(pl, p[0], p[1]); if (H(p[0] - pl.x, p[1] - pl.z) < 1.2) pl.pi++; const [o, od] = near(pl, 1 - pl.team, x => !x.eng); if (od < 3.5) pl.pi = 99; return; }
    carrierAI(pl); return;
  }
  if (b.state === 'air') {
    const rem = b.dur - b.t, dl = H(b.tx - pl.x, b.tz - pl.z);
    if (pl === b.target) { go(pl, b.tx, b.tz); return; }
    else if (pl.team !== G.offAtSnap && pl.state === 'norm' && b.t < TUNE.ball.react[0] + (100 - pl.st.awr) * TUNE.ball.react[1]) { const m = pl.man || pl.zt; if (m) go(pl, m.x + m.vx * .25, m.z + m.vz * .25); return; }    // has not seen the throw yet: stays on his man
    else if (pl.team !== G.offAtSnap && dl < 5 + pl.st.awr * .08 && pl.state === 'norm') { go(pl, b.tx, b.tz); if (!pl.ctrl && rem < .28 && dl < 2.4 && R() < .5) { pl.state = 'jump'; pl.stT = .5; pl.animT = 0; } return; }
  }
  if (car && car.team === pl.team) {
    // a teammate has the ball
    const qbHolding = car === G.qb && !G.passed && !G.handed && G.playKind !== 'kickoff' && car.team === G.offAtSnap && !G.crossed && !G.opt;
    if (pl.job === 'route' && (qbHolding || b.state === 'air')) { runRoute(pl); return; }
    if (pl.job === 'run' && !G.handed && G.opt) { go(pl, G.qb.x + G.opt * 7, G.qb.z - d * 2.5); return; }
    if (pl.job === 'run' && !G.handed) { const p = pl.path[0]; go(pl, (p[0] + G.qb.x) / 2, (p[1] + G.qb.z) / 2, .8); return; }
    blockAI(pl, car, !qbHolding); return;
  }
  if (b.state === 'air' && pl.team === G.offAtSnap) { if (pl.job === 'route') runRoute(pl); else blockAI(pl, G.qb, false); return; }
  if (!car) return;
  // defense
  const behind = car === G.qb && !G.passed && !G.handed && car.team === G.offAtSnap && !G.crossed && !G.opt;
  const cover = pl.job === 'man' || pl.job === 'zone', reading = !behind && cover && G.shownAt != null && car.team === G.offAtSnap && G.playT < G.shownAt + (TUNE.react[0] + (100 - pl.st.awr) * TUNE.react[1]) * (G.caught ? .5 : 1);
  if (pl.team !== G.offAtSnap && (behind || reading) && G.playKind !== 'kickoff') {
    if (cover && behind) pl.watch = car;                       // eyes on the passer: he backpedals and shuffles, a little slower than a sprint
    if (pl.job === 'man' && pl.man) { const m = pl.man; if (offD * (m.z - pl.z) > .5) pl.watch = null; /* beaten deep: turn and run */ go(pl, m.x + m.vx * .25, m.z + m.vz * .25 + offD * (m.z * offD > G.los * offD + 3 ? .9 : 2.5)); return; }
    if (pl.job === 'zone') { let tx = pl.zone[0], tz = pl.zone[1]; const [n, nd] = near({ x: tx, z: tz }, G.offAtSnap, x => x.elig); let r = pl.zt, rd = r ? H(r.x - tx, r.z - tz) : 99;
      if (!r || rd > 9 || (n !== r && G.playT > (pl.ztT || 0) && nd < rd - TUNE.zone.swap)) { r = n; rd = nd; if (pl.zt !== n) { pl.zt = n; pl.ztT = G.playT + TUNE.zone.hold; } }
      if (r && rd < 9) { tx += (r.x - tx) * .6; tz += (r.z - tz) * .6 + offD * 1.2; }
      if (offD * (pl.zone[1] - G.los) > TUNE.zone.deepFrom) { let dz = offD * pl.zone[1]; for (const o of G.players) if (o.team === G.offAtSnap && o.elig && Math.abs(o.x - pl.zone[0]) < 12) dz = Math.max(dz, offD * o.z + TUNE.zone.cushion); tz = offD * dz; }    // a deep zone never lets a receiver in its area get behind it
      go(pl, tx, tz, .85); return; }
    if (pl.job === 'spy') { if (Math.abs(car.x - G.ballX) > TUNE.spy.out || H(car.x - pl.x, car.z - pl.z) < TUNE.spy.near) chase(pl, car); else { pl.watch = car; go(pl, car.x, G.los + offD * 3.5, .8); } return; }
  }
  pursue(pl, car);
  if (!pl.ctrl && pl.state === 'norm') {
    const dist = H(car.x - pl.x, car.z - pl.z);
    if (dist < 2.6 && dist > 1.2 && (pl.hitCool || 0) <= 0 && R() < (G.arcade ? .03 : .012)) startHit(pl, car.x + car.vx * .15 - pl.x, car.z + car.vz * .15 - pl.z);
    else if (dist < 2.3 && dist > 1.3 && R() < .05 && (pl.vx * car.vx + pl.vz * car.vz) > 0) { pl.state = 'dive'; pl.stT = .4; pl.animT = 0; pl.lunge = [(car.x - pl.x) / dist, (car.z - pl.z) / dist]; }
  }
}
function runRoute(pl) {
  const p = pl.path; if (!p || !p.length) return;
  if (pl.pi < p.length) { const t = p[pl.pi]; go(pl, t[0], t[1]); if (H(t[0] - pl.x, t[1] - pl.z) < 1.1) pl.pi++; return; }
  // route finished: deep routes keep going, short ones settle into open grass
  const last = p[p.length - 1], prev = p.length > 1 ? p[p.length - 2] : [pl.sx, pl.sz], dx = last[0] - prev[0], dz = last[1] - prev[1], d = dirOf(pl.team);
  if (dz * d > Math.abs(dx) * .6 && Math.abs(pl.z) < GOAL + 7) { pl.wantX = 0; pl.wantZ = d; return; }
  const [o, od] = near(pl, 1 - pl.team); if (o && od < 5) { pl.wantX = (pl.x - o.x) / od * .55; pl.wantZ = (pl.z - o.z) / od * .3; if (Math.abs(pl.x) > HALF_W - 3) pl.wantX = -Math.sign(pl.x) * .5; }
}
function openness(q, r) { let m = 9; for (const o of G.players) { if (o.team === q.team || o.state === 'down') continue; const t = .35, dd = H(o.x - (r.x + r.vx * t), o.z - (r.z + r.vz * t)); if (dd < m) m = dd; } return m; }
function qbAI(q) {
  const d = dirOf(q.team), t = G.playT;
  if (G.playKind === 'run') { if (G.opt) optionAI(q); else go(q, q.x, q.z, 0); return; }
  if (d * (q.z - q.dropZ) > .5) go(q, q.x, q.dropZ, .7);
  const [rs, rd] = near(q, 1 - q.team, x => !x.eng);
  if (rs && rd < 3.5 && rd > 1) { q.wantX += (q.x - rs.x) / rd * .8; q.wantZ += (q.z - rs.z) / rd * .4; }
  if (rd < 2.1 && t > .5) q.decideAt = Math.min(q.decideAt, t + .1 + (100 - q.st.awr) / 260);
  if (t < q.decideAt) return;
  if ((q.aiT -= 1) > 0 && rd > 2) return; q.aiT = 12;
  const need = d * (G.ftd - G.los); let best = null, bs = -1e9;
  for (const r of G.players) { if (r.team !== q.team || !r.elig || r.state === 'down') continue; const op = openness(q, r), down = d * (r.z - G.los); let lane = 0; { const lx = r.x - q.x, lz = r.z - q.z, ll = lx * lx + lz * lz || 1; for (const o of G.players) { if (o.team === q.team || o.state === 'down') continue; const k = ((o.x - q.x) * lx + (o.z - q.z) * lz) / ll; if (k > .12 && k < .9 && H(q.x + lx * k - o.x, q.z + lz * k - o.z) < TUNE.qb.lane) lane = TUNE.qb.lanePenalty; } }
    r.laneBlocked = lane > 0;
    const s = -(lane && H(r.x - q.x, r.z - q.z) > TUNE.qb.lobFrom ? lane * .4 : lane) + Math.min(op, 6) * 1.5 + clamp(down, -3, 16) * .14 + (down >= need ? 1.5 : 0) + R() * 1.5 - (H(r.x - q.x, r.z - q.z) > 26 + q.st.thp * .4 ? 6 : 0); if (s > bs) { bs = s; best = r; } }
  if (best && (bs > 4.6 || t > 3.3 + R() || rd < 2.1)) throwTo(q, best, best.laneBlocked && H(best.x - q.x, best.z - q.z) > TUNE.qb.lobFrom);
}

/* =================== people with controllers =================== */
function human(h, dt) {
  const dv = FNT.device(h.dev), pl = h.pl; if (!dv || !pl) return;
  const [fx, fz] = FNT.view.forward(), rx = -fz, rz = fx, b = G.ball;
  let mx = rx * dv.mx + fx * -dv.my, mz = rz * dv.mx + fz * -dv.my; const mm = H(mx, mz); if (mm > 1) { mx /= mm; mz /= mm; }
  if (G.phase === 'presnap') {
    if (dv.hit.lb) cycle(h, -1); if (dv.hit.rb) cycle(h, 1);
    if (dv.hit.y) G.pull = !G.pull;      // pull the camera back so everyone can see who they are and which button is theirs
    if (h.team === G.poss && pl === G.qb) { if (dv.hit.a && G.phaseT > .5) snap(); }
    else if (dv.hit.a) switchNearBall(h);
    return;
  }
  const turbo = (dv.rt || dv.lt) && h.turbo > .02 && mm > .2 && pl.state === 'norm'; pl.turboOn = turbo;
  h.turbo = clamp(h.turbo + (turbo ? -(G.teams[h.team].thunderPlays > 0 ? 0 : .3) : .16) * dt, 0, 1);
  if (pl.state !== 'norm') return;
  pl.wantX = mx; pl.wantZ = mz;
  const car = b.carrier, d = dirOf(pl.team);
  if (G.phase === 'dead') { if (dv.flick && pl !== car) startHit(pl, rx * dv.flick[0] + fx * -dv.flick[1], rz * dv.flick[0] + fz * -dv.flick[1]); return; }
  if (car === pl) {
    if (G.opt && pl === G.qb && !G.handed && pl.team === G.offAtSnap) { if (dv.hit.b && pitch(pl)) return; if (d * (pl.z - G.los) > 0) keepIt(pl); }
    const canPass = pl === G.qb && !G.passed && !G.handed && G.playKind === 'pass' && !G.crossed && pl.team === G.offAtSnap;
    if (canPass && G.playT > .22) { for (const r of G.players) if (r.btn && r.team === pl.team && dv.hit[r.btn] && r.state !== 'down') { throwTo(pl, r, dv.lt || dv.rt); return; } return; }
    if ((pl.moveCool || 0) > 0) return;
    if (dv.hit.a) { pl.state = 'spin'; pl.stT = .45; pl.animT = 0; pl.moveCool = .9; FNT.sfx('whoosh'); }
    else if (dv.hit.b) { pl.state = 'stiff'; pl.stT = .7; pl.animT = 0; pl.moveCool = 1.1; }
    else if (dv.hit.y) { if (nearWall(pl)) leap(pl); else { pl.state = 'hurdle'; pl.stT = .55; pl.animT = 0; pl.moveCool = 1.1; } }
    else if (dv.hit.x) { pl.state = 'dive'; pl.stT = .45; pl.animT = 0; pl.lunge = [Math.sin(pl.face), Math.cos(pl.face)]; pl.ballDive = true; FNT.sfx('whoosh'); }
    else if (dv.hit.lb) juke(pl, -rx, -rz); else if (dv.hit.rb) juke(pl, rx, rz);      // juke: LB cuts left on the screen, RB cuts right
    else if (dv.flick) { if ((!dv.flick[0] && !dv.flick[1]) || -dv.flick[1] > Math.abs(dv.flick[0])) truck(pl); else juke(pl, rx * dv.flick[0] + fx * -dv.flick[1], rz * dv.flick[0] + fz * -dv.flick[1]); }      // right stick: up = truck, sideways = juke
    return;
  }
  // without the ball
  if (b.state === 'kick' && pl === G.returner && dv.hit.b) { fairCatch(pl); return; }
  if (dv.flick) { startHit(pl, rx * dv.flick[0] + fx * -dv.flick[1], rz * dv.flick[0] + fz * -dv.flick[1]); return; }
  if (dv.hit.y) { pl.state = 'jump'; pl.stT = .5; pl.animT = 0; return; }
  if (dv.hit.x) { pl.state = 'dive'; pl.stT = .4; pl.animT = 0; const m = H(mx, mz); pl.lunge = m > .2 ? [mx / m, mz / m] : [Math.sin(pl.face), Math.cos(pl.face)]; return; }
  if (dv.hit.a) switchNearBall(h);      // offense or defense: jump to the teammate nearest the ball
  if (dv.hit.lb) cycle(h, -1); if (dv.hit.rb) cycle(h, 1);
}

/* =================== moving everybody =================== */
function movePlayers(dt) {
  const live = G.phase === 'live', b = G.ball; G.dt = dt;
  for (const pl of G.players) {
    pl.helpT = (pl.helpT || 0) - dt;
    pl.cool -= dt; pl.immune -= dt; pl.blockCool -= dt; pl.jukeT -= dt; pl.animT += dt; pl.hitCool = (pl.hitCool || 0) - dt; pl.moveCool = (pl.moveCool || 0) - dt; if (pl.leap > 0) pl.leap -= dt;
    if (pl.state !== 'norm' && pl.state !== 'engaged' && pl.state !== 'blocking') { pl.stT -= dt; if (pl.stT <= 0) { if (pl.state === 'down') { pl.state = 'getup'; pl.stT = .55; pl.animT = 0; } else { if (pl.state === 'dive' || (pl.state === 'hitstick' && !pl.hitDone)) { pl.state = 'down'; pl.stT = .8; pl.downAnim = 'facedown'; pl.animT = 0; if (pl.ballDive && pl === b.carrier && live) { pl.ballDive = false; endPlay('tackle', pl, ''); } } else pl.state = 'norm'; } } }
    let ax = 0, az = 0, top = pl.maxV;
    if (pl.state === 'norm' || pl.state === 'truck' || pl.state === 'spin' || pl.state === 'stiff' || pl.state === 'hurdle' || pl.state === 'jump' || pl.state === 'throw') {
      if (!pl.ctrl && (live || G.phase === 'dead')) { if (live) { if ((pl.thinkT = (pl.thinkT || 0) - dt) <= 0 || pl === b.carrier) { think(pl); pl.thinkT = .05; } } else { pl.wantX = pl.wantZ = 0; } }
      else if (!pl.ctrl) pl.wantX = pl.wantZ = 0;
      if (pl.turboOn && pl.ctrl) top *= 1.2; if (pl === b.carrier) top *= (pl.catchSlow = (pl.catchSlow || 0) - dt) > 0 ? .55 : .94;  if (pl.state === 'throw') top *= .3; if (pl.state === 'stiff') top *= .92; if (pl.state === 'jump') top *= .5;
      if (!pl.ctrl) { const e = 1 - Math.exp(-dt * 14); pl.easeX = (pl.easeX || 0) + (pl.wantX - (pl.easeX || 0)) * e; pl.easeZ = (pl.easeZ || 0) + (pl.wantZ - (pl.easeZ || 0)) * e; ax = pl.easeX * top; az = pl.easeZ * top; } else { ax = pl.wantX * top; az = pl.wantZ * top; }
      if (pl.watch && !pl.ctrl) { const am = H(ax, az); if (am > .5) { const c = (Math.sin(pl.face) * ax + Math.cos(pl.face) * az) / am, k = c > .5 ? 1 : c > -.3 ? TUNE.strafe : TUNE.backpedal; ax *= k; az *= k; } }
      { // change speed at a limited rate: quicker to stop or cut (agility) than to build speed (burst)
        const dx = ax - pl.vx, dz = az - pl.vz, dm = H(dx, dz);
        if (dm > 1e-4) { const sp0 = H(pl.vx, pl.vz), slowing = sp0 > .5 && dx * pl.vx + dz * pl.vz < 0, k = Math.min(1, (slowing ? pl.brake : pl.accel) * dt / dm); pl.vx += dx * k; pl.vz += dz * k; }
      }
    } else if (pl.state === 'dive' || pl.state === 'hitstick') {
      const s = pl.state === 'hitstick' ? pl.maxV * 2.15 : pl.maxV * 1.5; pl.vx = pl.lunge[0] * s; pl.vz = pl.lunge[1] * s;
      if (pl.state === 'hitstick' && !pl.hitDone) hitContact(pl);
      if (pl.state === 'dive' && b.carrier && b.carrier.team !== pl.team && live && H(b.carrier.x - pl.x, b.carrier.z - pl.z) < 1.5) tryTackle(pl, b.carrier, 'dive');
    } else if (pl.state === 'engaged') {
      const e = pl.eng; pl.engT -= dt;
      if (!e || e.state !== 'blocking' || pl.engT <= 0) { if (e) { e.eng = null; e.state = e.state === 'blocking' ? 'norm' : e.state; e.blockCool = .9; } pl.eng = null; pl.state = 'norm'; pl.immune = .9; }
      else { const t = b.carrier || G.qb || pl, dx = t.x - pl.x, dz = t.z - pl.z, m = H(dx, dz) || 1, push = (pl.st.str - e.st.str) / 60 + .25 + (pl.ctrl ? .35 : 0); pl.vx = dx / m * push * 2; pl.vz = dz / m * push * 2; e.vx = pl.vx; e.vz = pl.vz; e.face = Math.atan2(pl.x - e.x, pl.z - e.z); pl.face = Math.atan2(e.x - pl.x, e.z - pl.z); }
    } else if (pl.state === 'blocking') { if (!pl.eng || pl.eng.eng !== pl) { pl.eng = null; pl.state = 'norm'; } }
    else { const f = pl.slide > 0 ? 1 - dt * 2 : 1 - Math.min(1, dt * 9); pl.slide -= dt; pl.vx *= f; pl.vz *= f; }
    pl.x += pl.vx * dt; pl.z += pl.vz * dt; if (pl.jukeT > 0 && pl.jukeX != null && pl.state === 'norm') { pl.x += pl.jukeX * TUNE.juke.slide * dt; pl.z += pl.jukeZ * TUNE.juke.slide * dt; }
    const sp = H(pl.vx, pl.vz);
    if (pl.watch && !pl.ctrl && pl.state === 'norm') { let df = Math.atan2(pl.watch.x - pl.x, pl.watch.z - pl.z) - pl.face; while (df > Math.PI) df -= 6.283; while (df < -Math.PI) df += 6.283; pl.face += df * (1 - Math.exp(-dt * 8)); }
    else if (sp > 1.1 && pl.state !== 'engaged' && pl.state !== 'blocking' && pl.state !== 'down') { let df = Math.atan2(pl.vx, pl.vz) - pl.face; while (df > Math.PI) df -= 6.283; while (df < -Math.PI) df += 6.283; pl.face += df * (1 - Math.exp(-dt * 10)); }
    if (pl.state === 'spin') pl.spinA += dt * 14; else pl.spinA = 0;
    if (pl !== b.carrier) { pl.x = clamp(pl.x, -HALF_W - 4, HALF_W + 4); pl.z = clamp(pl.z, -62, 62); }
    if (G.wall) { const lim = HALF_W - .25; if (G.wall[0] && pl.x < -lim) { pl.x = -lim; if (pl.vx < 0) pl.vx = 0; } if (G.wall[1] && pl.x > lim) { pl.x = lim; if (pl.vx > 0) pl.vx = 0; } }
  }
  // keep bodies from standing inside each other
  const P = G.players;
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
    const a = P[i], c = P[j]; if (a.state === 'down' || c.state === 'down') continue; const dx = c.x - a.x, dz = c.z - a.z, d2 = dx * dx + dz * dz;
    if (d2 < .81 && d2 > .0001) { const d = Math.sqrt(d2), k = (.9 - d) * .5 / d * Math.min(1, dt * 18); a.x -= dx * k; a.z -= dz * k; c.x += dx * k; c.z += dz * k; }
  }
}

/* =================== the ball =================== */
function moveBall(dt) {
  const b = G.ball;
  if (b.state === 'held' && b.carrier) { const c = b.carrier; b.x = c.x; b.z = c.z; b.y = 1.15; }
  else if (b.state === 'air' || b.state === 'kick') {
    b.t += dt; const k = Math.min(1, b.t / b.dur); b.x = b.fx + (b.tx - b.fx) * k; b.z = b.fz + (b.tz - b.fz) * k; b.y = 1.6 + Math.sin(k * Math.PI) * b.h - (b.state === 'kick' ? 1.3 * k : 0); b.spin += dt * 20;
    if (b.state === 'air' && k < .93 && b.t > .1 && b.y < TUNE.pass.reach) {           // a low ball can be batted by a defender it passes within reach of: one try each
      for (const o of G.players) { if (o.team === G.offAtSnap || o.tipId === b.passId || (o.state !== 'norm' && o.state !== 'jump')) continue; if (H(o.x - b.x, o.z - b.z) > TUNE.pass.tipRange) continue;
        o.tipId = b.passId; const x = R(), pt = TUNE.pass.tip[0] + o.st.awr * TUNE.pass.tip[1] + (o.state === 'jump' ? .2 : 0);
        if (x < pt * TUNE.pass.tipPick) { giveBall(o, 'int'); G.stars.push({ d: o.d, team: o.team, what: 'Interception' }); showcase(o, 'pick'); G.hl = 'INTERCEPTION'; ps(o).pick++; if (G.thrower) ps(G.thrower).int++; G.teams[o.team].stats.int = (G.teams[o.team].stats.int || 0) + 1; thunder(o.team, 25); say('INTERCEPTED!', o.d.name, 1.5); FNT.sfx('crowd'); o.state = 'norm'; return; }
        if (x < pt) { FNT.view.pop(o.x, o.z, 'TIPPED'); incomplete('TIPPED'); return; } }
    }
    if (k >= 1) { if (b.state === 'air') passArrives(); else kickLands(); }
    else if (b.state === 'kick' && b.kind !== 'fg' && b.dur - b.t < .25) { const r = G.returner; if (r && r.state !== 'down' && H(r.x - b.tx, r.z - b.tz) < 2.2) r.catching = true; }
  } else if (b.state === 'loose') {
    b.t += dt; b.vy -= 22 * dt; b.x += b.vx * dt; b.z += b.vz * dt; b.y += b.vy * dt; b.spin += dt * 15;
    if (b.y < .25) { b.y = .25; b.vy = Math.abs(b.vy) * .45; b.vx *= .7; b.vz *= .7; if (b.vy < 1) b.vy = 0; }
    if (Math.abs(b.x) > HALF_W || Math.abs(b.z) > 60) { looseOut(); return; }
    if (b.t > .3) for (const p of G.players) { if (p.state === 'down' || p.state === 'getup' || p.state === 'engaged') continue; if (H(p.x - b.x, p.z - b.z) < 1.25 && b.y < 2) { const lost = b.last; giveBall(p, 'fumble'); if (p.team !== lost) { thunder(p.team, 25); say('TURNOVER!', p.d.name + ' has it', 1.3); G.teams[lost].stats.to += G.changed ? 0 : 0; } FNT.sfx('catch'); return; } }
  }
}
function looseOut() { const b = G.ball; b.state = 'dead'; const fake = { team: b.last, x: clamp(b.x, -HALF_W, HALF_W), z: clamp(b.z, -60, 60), d: { name: '' } }; endPlay('oob', fake, 'OUT OF BOUNDS'); }
function passArrives() {
  const b = G.ball, r = b.target, q = G.thrower, off = G.offAtSnap, d = dirOf(off);
  if (Math.abs(b.tx) > HALF_W + .3 || Math.abs(b.tz) > 60) return incomplete('OUT OF BOUNDS');
  let df = null, dd = 1e9; for (const o of G.players) { if (o.team === off || o.state === 'down' || o.state === 'engaged') continue; const x = H(o.x - b.tx, o.z - b.tz); if (x < dd) { dd = x; df = o; } }
  const rd = r && r.state !== 'down' ? H(r.x - b.tx, r.z - b.tz) : 99, jump = df && df.state === 'jump';
  if (df && dd < (jump ? 2.4 : 1.5) && !(r && r.pow.hands && rd < 2.3)) {
    let pi = .025 + df.st.cat / 1600 + (jump ? (df.ctrl ? .14 : .05) : 0) + (rd > 2.5 ? .12 : 0), pd = .12 + (jump ? (df.ctrl ? .3 : .14) : 0) + df.st.awr / 700;
    const x = R();
    if (x < pi) { giveBall(df, 'int'); G.stars.push({ d: df.d, team: df.team, what: 'Interception' }); showcase(df, 'pick'); G.hl = 'INTERCEPTION'; ps(df).pick++; if (q) ps(q).int++; G.teams[df.team].stats.int = (G.teams[df.team].stats.int || 0) + 1; thunder(df.team, 25); say('INTERCEPTED!', df.d.name, 1.5); FNT.sfx('crowd'); df.state = 'norm'; return; }
    if (x < pi + pd && rd < 3) { FNT.view.pop(df.x, df.z, 'SWATTED'); return incomplete('BROKEN UP'); }
  }
  if (rd < 2.3) {
    let pc = (G.arcade ? .5 : .4) + r.st.cat * .0066 - (dd < 1.5 ? .2 : dd < 3 ? .08 : 0) - rd * .07 + (r.ctrl ? .06 : 0) - Math.max(0, H(b.tx - b.fx, b.tz - b.fz) - 16) * .009;
    if (r.pow.hands || R() < clamp(pc, .1, .98)) {
      giveBall(r, 'catch'); if (H(b.tx - b.fx, b.tz - b.fz) >= 30) showcase(r, 'bomb'); r.catchSlow = .35; G.caught = true; G.shownAt = G.playT; G.catchZ = r.z; r.x += (b.tx - r.x) * .5; r.z += (b.tz - r.z) * .5; FNT.sfx('catch');
      G.teams[off].stats.comp++; if (q) ps(q).pCmp++; ps(r).rec++; thunder(off, 4); r.anim = 'catch'; return;
    }
    return incomplete('DROPPED');
  }
  incomplete('INCOMPLETE');
}
function incomplete(why) {
  if (G.pat) { G.pat = false; G.ball.state = 'dead'; G.phase = 'dead'; G.phaseT = 0; G.deadLen = 1.8; G.result = { type: 'score', team: G.patTeam }; say('NO GOOD', 'The conversion fails', 1.8); FNT.sfx('whistle'); return; }
  const b = G.ball; b.state = 'loose'; b.vx = (b.tx - b.fx) / b.dur * .3; b.vz = (b.tz - b.fz) / b.dur * .3; b.vy = 2; b.t = -9; b.last = G.offAtSnap; b.y = 1;
  // classic: now and then the back judge sees a defender all over the receiver
  if (!G.arcade && !G.flag && b.target) { const [o, od] = near(b.target, 1 - G.offAtSnap); if (o && od < 1.3 && R() < .07) G.flag = { on: o.team, name: 'Pass Interference', yards: Math.min(15, Math.max(5, Math.abs(b.tz - G.los))), auto: true }; }
  if (why === 'DROPPED') (G.dbg.drops = G.dbg.drops || [0, 0])[G.offAtSnap]++;
  endPlay('incomplete', null, why);
}
// a fair catch: the returner waves before the ball comes down, gives up the return, and the ball is dead where he catches it
function fairCatch(pl) { if (G.fair || G.ball.state !== 'kick' || G.ball.kind === 'fg') return; G.fair = true; FNT.view.pop(pl.x, pl.z, 'FAIR CATCH'); FNT.sfx('tick'); }
function kickLands() {
  const b = G.ball, kt = b.kickTeam, rt = 1 - kt, d = dirOf(kt);
  if (b.kind === 'fg') {
    b.state = 'dead'; const pat = G.pat, kd = G.teams[kt].team.roster.filter(p => p.pos === 'K').sort((x, y) => y.stats.kic - x.stats.kic)[0];
    if (kd) { const e = ps({ d: kd, team: kt }), a = pat ? 'xpA' : 'fgA', m = pat ? 'xpM' : 'fgM'; e[a] = (e[a] || 0) + 1; if (b.good) e[m] = (e[m] || 0) + 1; }
    if (b.good) { G.teams[kt].score += pat ? 1 : 3; G.teams[kt].byQ[Math.min(3, G.quarter - 1)] += pat ? 1 : 3; FNT.sfx('cheer'); say(pat ? 'EXTRA POINT IS GOOD' : "IT'S GOOD!", pat ? '' : Math.round(b.need + 10) + ' yard field goal', 2); G.result = { type: 'score', team: kt }; }
    else { say('NO GOOD', '', 1.8); FNT.sfx('whistle'); G.result = pat ? { type: 'score', team: kt } : { type: 'missfg', team: kt }; }
    G.pat = false; G.phase = 'dead'; G.phaseT = 0; G.deadLen = 2.2; FNT.view.score(); return;
  }
  const inEnd = d * b.tz > GOAL, out = Math.abs(b.tx) > HALF_W || d * b.tz > GOAL + 10, r = G.returner;
  if (out || (inEnd && (!r || r.state === 'down' || H(r.x - b.tx, r.z - b.tz) > 2.2))) { b.state = 'dead'; const spot = out && !inEnd ? clamp(b.tz, -GOAL + 1, GOAL - 1) : (GOAL - (b.kind === 'kickoff' ? (out && !inEnd ? 35 : 20) : 20)) * d; G.result = { type: 'change', team: rt, z: inEnd || b.kind === 'kickoff' ? (GOAL - (inEnd ? 20 : 35)) * d : spot, x: 0, note: inEnd ? 'TOUCHBACK' : 'OUT OF BOUNDS' }; say(G.result.note, '', 1.4); FNT.sfx('whistle'); G.phase = 'dead'; G.phaseT = 0; G.deadLen = 1.6; return; }
  if (G.fair && r && r.state !== 'down' && H(r.x - b.tx, r.z - b.tz) < 2.4) {
    b.state = 'dead'; b.x = b.tx; b.z = b.tz; b.y = 1.2; r.vx = r.vz = 0; G.changed = true; G.fairs = (G.fairs || 0) + 1;
    G.result = { type: 'change', team: rt, z: inEnd ? (GOAL - 20) * d : b.tz, x: 0, note: inEnd ? 'TOUCHBACK' : 'FAIR CATCH' };
    say(G.result.note, '', 1.4); FNT.sfx('catch'); FNT.sfx('whistle'); G.phase = 'dead'; G.phaseT = 0; G.deadLen = 1.6; return;
  }
  if (r && r.state !== 'down' && H(r.x - b.tx, r.z - b.tz) < 2.4) { r.x = b.tx; r.z = b.tz; giveBall(r, 'kick'); G.changed = true; G.offAtSnap = rt; G.playKind = 'return'; G.players.forEach(p => { p.job = p.team === rt ? 'block' : 'cover'; }); FNT.sfx('catch'); return; }
  b.state = 'loose'; b.t = 0; b.vx = (b.tx - b.fx) / b.dur * .35; b.vz = (b.tz - b.fz) / b.dur * .35; b.vy = 5; b.last = rt; G.offAtSnap = rt; G.changed = true; G.playKind = 'return';
}

/* =================== whistles =================== */
function endPlay(why, car, text, tackler) {
  if (G.phase !== 'live') return;
  const b = G.ball, off = G.offAtSnap, T = G.teams; G.phase = 'dead'; G.phaseT = 0; G.deadLen = 2.3; FNT.sfx('whistle');
  if (why === 'incomplete') { G.result = { type: 'incomplete' }; say(text, '', 1.4); return; }
  const team = car.team, d = dirOf(team), z = car.z, x = clamp(car.x, -HALF_W, HALF_W);
  if (b.state !== 'dead') { b.state = 'dead'; b.x = x; b.z = z; b.y = .25; }
  if (why === 'td') {
    if (G.pat) { G.pat = false; G.result = { type: 'score', team: G.patTeam }; if (team === G.patTeam) { T[team].score += 2; T[team].byQ[Math.min(3, G.quarter - 1)] += 2; say('TWO POINT CONVERSION!', '', 2.4); FNT.sfx('cheer'); } else say('NO GOOD', '', 1.8); FNT.view.score(); return; }
    T[team].score += 6; T[team].byQ[Math.min(3, G.quarter - 1)] += 6; T[team].stats.td++; G.hl = 'TOUCHDOWN'; G.result = { type: 'td', team }; G.msg = null; FNT.view.banner(null); G.deadLen = TUNE.celeb.secs + .4; FNT.sfx('cheer'); thunder(team, 15);
    { const yd = Math.round(d * (GOAL * d - G.los)), ret = G.changed || G.playKind === 'kickoff' || G.playKind === 'return';
      G.stars.unshift({ d: car.d, team: car.team, what: ret ? 'Touchdown return' : yd + '-yard touchdown' + (G.caught ? ' catch' : ' run') }); if (G.caught && G.thrower && !ret) G.stars.push({ d: G.thrower.d, team: G.thrower.team, what: yd + '-yard touchdown pass' }); }
    creditYards(car, GOAL * d, true);
    // the touchdown cutscene: movie bars, the scorer's number and name, and the camera on him for the whole celebration
    { const long = G.changed || G.playKind === 'kickoff' || G.playKind === 'return' || d * (GOAL * d - G.los) >= 25, l = SHOUTS.house; G.cine = { big: long ? l[(G.tds || 0) % l.length] : 'TOUCHDOWN!', who: '#' + car.d.num + ' ' + car.d.name + ' · ' + T[team].team.name }; FNT.view.moment(G.cine.big, G.cine.who, true); }
    G.players.forEach(p => { if (p.team === team && p.state !== 'down') { p.state = 'celeb'; p.stT = TUNE.celeb.secs; p.animT = R(); p.celebA = null; } });
    // the scorer does his own celebration (set in the player editor, or a different one each time); a person playing him can pick with the buttons
    { const L = FNT.CELEBS, own = L.find(c => c[0] === car.d.celeb); G.tds = (G.tds || 0) + 1; car.celebA = own ? own[0] : L[(G.tds * 5 + car.d.num) % L.length][0]; car.animT = 0; car.stT = TUNE.celeb.secs + .4; G.scorer = car; }
    FNT.view.score(); return;
  }
  if (G.pat) { G.pat = false; G.result = { type: 'score', team: G.patTeam }; say('NO GOOD', 'The conversion fails', 1.8); return; }
  if (d * z <= -GOAL) {
    // down in his own end zone
    if (team === off && !G.changed) { T[1 - team].score += 2; T[1 - team].byQ[Math.min(3, G.quarter - 1)] += 2; G.result = { type: 'safety', team: 1 - team }; say('SAFETY!', '', 2.4); FNT.sfx('cheer'); FNT.view.score(); }
    else { G.result = { type: 'change', team, z: -(GOAL - 20) * d, x: 0 }; say('TOUCHBACK', '', 1.5); }
    return;
  }
  creditYards(car, z, false);
  G.result = { type: 'spot', team, z: clamp(z, -GOAL + .5, GOAL - .5), x, oob: why === 'oob' };
  // season highlight reel: a long catch, throw or run by one of your stars gets a replay (and a clip) too
  if (G.o.seasonId && !G.hl && car && car.d && car.d.id && car.team === G.offAtSnap && !G.changed && !G.sack && G.playKind !== 'kickoff' && G.playKind !== 'return' && FNT.reel) { const yd = Math.round((z - G.los) * dirOf(car.team));
    if (yd >= 20) { G.stars.push({ d: car.d, team: car.team, what: yd + '-yard ' + (G.caught ? 'catch' : 'run') }); if (G.caught && G.thrower) G.stars.push({ d: G.thrower.d, team: G.thrower.team, what: yd + '-yard pass' }); if (G.stars.some(x => FNT.reel.star(x.d)) || (yd >= 35 && G.o.seasonId)) G.hl = 'BIG PLAY'; } }
  const gain = Math.round((z - G.los) * dirOf(off));
  let t2 = text; if (!t2 && team === off && !G.changed && G.playKind !== 'kickoff' && G.playKind !== 'return') t2 = gain > 0 ? '+' + gain + ' YARDS' : gain < 0 ? 'LOSS OF ' + (-gain) : 'NO GAIN';
  say(t2 || (why === 'oob' ? 'OUT OF BOUNDS' : 'DOWN'), tackler ? 'Tackle by ' + tackler.d.name : '', 1.6);
  if (!G.arcade && !G.flag && team === off && !G.changed && gain >= 6 && R() < .045) G.flag = { on: off, name: 'Holding', yards: 10 };
}
function creditYards(car, z, td) {
  if (G.playKind === 'kickoff' || G.playKind === 'return' || G.changed || car.team !== G.offAtSnap || !car.d.id) { if (td && car.d.id) ps(car).td++; return; }
  const yd = Math.round((z - G.los) * dirOf(car.team)), T = G.teams[car.team].stats;
  if (G.caught) { T.pass += yd; ps(car).cYd += yd; if (G.thrower) { ps(G.thrower).pYd += yd; if (td) ps(G.thrower).pTD++; } if (td) ps(car).td++; if (yd >= 20) thunder(car.team, 6); }
  else if (!G.sack) { T.rush += yd; ps(car).rYd += yd; if (car === G.qb && !G.handed) ps(car).rAtt++; if (td) ps(car).td++; if (yd >= 12) thunder(car.team, 6); }
  else T.pass += yd;
}
function ruleChecks() {
  const b = G.ball, c = b.carrier; if (G.phase !== 'live' || !c || c.state === 'down') return;
  const d = dirOf(c.team);
  if (d * c.z >= GOAL) return endPlay('td', c);
  if (Math.abs(c.x) > HALF_W || Math.abs(c.z) > 60) return endPlay('oob', c, 'OUT OF BOUNDS');
  if (c === G.qb && !G.crossed && d * c.z > d * G.los + .3 && c.team === G.offAtSnap) { G.crossed = true; if (G.shownAt == null) G.shownAt = G.playT; }
  // contact tackles
  for (const o of G.players) {
    if (o.team === c.team || o.cool > 0 || (o.state !== 'norm' && o.state !== 'jump')) continue;
    if (H(o.x - c.x, o.z - c.z) < 1.05) { tryTackle(o, c, 'stand'); if (G.phase !== 'live' || b.carrier !== c) return; }
  }
}

/* =================== between plays =================== */
function setDowns(first) {
  const d = dirOf(G.poss);
  if (first) { G.down = 1; G.ftd = G.los + G.firstDown * d; if (d * G.ftd >= GOAL) G.ftd = GOAL * d; }
}
function applyFlag() {
  const f = G.flag; G.flag = null; if (!f) return false;
  const off = G.poss, d = dirOf(off), onOff = f.on === off; G.teams[f.on].stats.pen++;
  // live-ball foul: replay the down from the old spot, moved by the penalty
  const toGoal = onOff ? GOAL + d * G.los : GOAL - d * G.los, yd = Math.min(f.yards, toGoal / 2);
  G.los += (onOff ? -1 : 1) * yd * d;
  if (!onOff && (f.auto || d * G.los >= d * G.ftd)) setDowns(true);
  say('FLAG: ' + f.name.toUpperCase(), G.teams[f.on].team.name + ' · ' + Math.round(yd) + ' yards' + (!onOff && f.auto ? ' · automatic first down' : ' · replay the down'), 2.6);
  return true;
}
function afterPlay() {
  const r = G.result || { type: 'incomplete' }; G.result = null; const off = G.poss, d = dirOf(off);
  if (G.practice) return practiceNext();
  for (const T of G.teams) if (T.thunderPlays > 0 && G.playKind !== 'kickoff') { T.thunderPlays--; if (T.thunderPlays === 0) { T.thunder = 0; G.players.forEach(p => effStats(p)); } }
  const wasKick = G.playKind === 'kickoff' || G.playKind === 'return';
  // a flag on the play: the other team takes it only when that is better for them than the play
  if (G.flag && !G.flag.dead && r.type !== 'score' && !wasKick) {
    const f = G.flag, gain = r.type === 'td' && r.team === off ? 99 : r.type === 'spot' && r.team === off ? d * (r.z - G.los) : r.type === 'incomplete' ? 0 : -99;
    const take = f.on === off ? gain > 0 : !(gain === 99 || gain > f.yards && d * (G.los + gain * d) >= d * G.ftd);
    if (take) { if (r.type === 'td') { G.teams[r.team].score -= 6; G.teams[r.team].byQ[Math.min(3, G.quarter - 1)] -= 6; G.teams[r.team].stats.td--; FNT.view.score(); } applyFlag(); return clockAndNext(false); }
    G.flag = null;
  }
  let dead = G.flag && G.flag.dead ? G.flag : null; G.flag = null;
  const clockRuns = r.type === 'spot' && !r.oob && r.team === off && !G.changed;
  if (r.type === 'td') { G.patTeam = r.team; G.phase = 'pat'; G.phaseT = 0; G.poss = r.team; FNT.view.patChoice(true); return; }
  if (r.type === 'score') { if (G.ot) return otNext(); return kickoffNext(r.team); }
  if (r.type === 'safety') { if (G.ot) return otNext(); return kickoffNext(1 - r.team); }
  if (r.type === 'missfg') { if (G.ot) return otNext(); G.poss = 1 - r.team; G.los = d * G.los > GOAL - 20 ? (GOAL - 20) * d : G.los; setDowns(true); }
  else if (r.type === 'incomplete') { G.down++; }
  else if (r.type === 'change') { if (G.ot) return otNext(); G.poss = r.team; G.los = r.z; G.ballX = 0; setDowns(true); }
  else if (r.type === 'spot') {
    G.ballX = clamp(r.x, -8, 8);
    if (r.team !== off || wasKick || G.changed) { if (G.ot) return otNext(); G.poss = r.team; G.los = r.z; setDowns(true); }
    else { G.los = r.z; if (d * G.los >= d * G.ftd) { setDowns(true); G.teams[off].stats.first++; thunder(off, 6); if (!dead) say('FIRST DOWN!', '', 1.2); } else G.down++; }
  }
  if (G.down > 4 && G.poss === off) { if (G.ot) return otNext(); G.poss = 1 - off; setDowns(true); say('TURNOVER ON DOWNS', '', 1.6); }
  if (dead) {                                               // late hit: 15 more yards
    const pd = dirOf(G.poss), onOff = dead.on === G.poss, room = onOff ? GOAL + pd * G.los : GOAL - pd * G.los, yd = Math.min(dead.yards, room / 2);
    G.los += (onOff ? -1 : 1) * yd * pd; if (!onOff) setDowns(true); G.teams[dead.on].stats.pen++;
    say('FLAG: ' + dead.name.toUpperCase(), G.teams[dead.on].team.name + ' · ' + Math.round(yd) + ' yards', 2.4);
  }
  clockAndNext(clockRuns, false);
}
function clockAndNext(runs, replay) {
  if (runs && !G.ot) G.clock -= TUNE.clock[G.arcade ? 0 : 1];      // the clock keeps running between plays unless the play stopped it
  if (G.clock <= 0 && !G.ot) return endQuarter();
  huddle();
}
function kickoffNext(team) { if (G.clock <= 0 && !G.ot) return endQuarter(team); setupKickoff(team); }
function endQuarter(kickTeam) {
  G.clock = 0;
  if (G.quarter === 2) { G.quarter = 3; G.clock = G.qLen; G.nrg = {}; G.resting = {}; say('HALFTIME', G.teams[0].team.abbr + ' ' + G.teams[0].score + '   ' + G.teams[1].team.abbr + ' ' + G.teams[1].score, 3); FNT.view.score(); return setupKickoff(1 - G.firstKick); }
  if (G.quarter >= 4) { if (G.teams[0].score !== G.teams[1].score) return finish(); return startOT(); }
  G.quarter++; G.clock = G.qLen; say('END OF QUARTER ' + (G.quarter - 1), '', 2); FNT.view.score();
  if (kickTeam != null) setupKickoff(kickTeam); else huddle();
}
function startOT() { G.ot = { n: 1, order: [0, 1], i: 0, s: [G.teams[0].score, G.teams[1].score] }; G.quarter = 5; say('OVERTIME', 'Each team gets the ball at the 20', 3); otPoss(); }
function otPoss() { const t = G.ot.order[G.ot.i], d = dirOf(t); G.poss = t; G.los = (GOAL - 20) * d; G.ballX = 0; setDowns(true); G.changed = false; huddle(); }
function otNext() {
  const o = G.ot; o.i++;
  if (o.i >= 2) { if (G.teams[0].score !== G.teams[1].score) return finish(); o.n++; o.i = 0; o.order.reverse(); say('OVERTIME ' + o.n, '', 2); }
  otPoss();
}
function finish() {
  G.phase = 'final'; G.over = true; const a = G.teams[0], b = G.teams[1]; FNT.sfx('cheer');
  say('FINAL', (a.score > b.score ? a : b).team.name + ' win ' + Math.max(a.score, b.score) + '-' + Math.min(a.score, b.score), 5);
  const res = { score: [a.score, b.score], byQ: [a.byQ, b.byQ], stats: [a.stats, b.stats], players: Object.values(G.pstats), ot: !!G.ot };
  setTimeout(() => { FNT.endMatch(); G.o.onEnd && G.o.onEnd(res); }, 3500);
}
FNT.quitMatch = function () { if (!G) return; const o = G.o; FNT.endMatch(); o.onQuit && o.onQuit(); };

/* =================== practice ===================
   Practice puts the ball back on the same spot after every play, with the same play already highlighted, so one press
   runs it again. Nothing counts: the score and the clock are wiped each time. */
function practiceNext() {
  const P = G.practice, me = G.humans.length ? G.humans[0].team : 0;
  G.poss = P.side === 'off' ? me : 1 - me; const d = dirOf(G.poss);
  G.los = (P.spot - GOAL) * d; G.ballX = 0; G.pat = false; G.flag = null; G.preFlag = false; G.ot = null; G.quarter = 1; G.clock = G.qLen;
  for (const T of G.teams) { T.score = 0; T.byQ = [0, 0, 0, 0]; }
  setDowns(true); huddle();
}
FNT.practiceSet = function (k, v) {
  if (!G || !G.practice) return; G.practice[k] = k === 'spot' ? +v : v; G.paused = false; FNT.view.pause(false);
  G.rp = null; FNT.view.replayTag(null); G.hl = null; G.result = null; FNT.view.banner(null); FNT.view.meter(null); FNT.view.patChoice(false); practiceNext();
};

/* =================== choosing plays =================== */
function huddle() {
  clearField(); G.phase = 'huddle'; G.phaseT = 0; G.poss0 = G.poss; G.changed = false; const off = G.poss, def = 1 - off, d = dirOf(off);
  G.ball.state = 'spot'; G.ball.x = G.ballX; G.ball.z = G.los; G.ball.y = .25;
  const toGoal = GOAL - d * G.los, offList = FNT.teamPlays(G.teams[off].team, 'off', G.size).slice(), defList = FNT.teamPlays(G.teams[def].team, 'def', G.size);
  if (!G.pat) { offList.push(FNT.SPECIAL['punt' + G.size]); offList.push(FNT.SPECIAL['fg' + G.size]); }
  G.sel = [null, null];
  G.sel[off] = { team: off, side: 'off', list: offList, cur: 0, page: 0, done: null, hu: G.teams[off].humans[0] || null };
  G.sel[def] = { team: def, side: 'def', list: defList, cur: 0, page: 0, done: null, hu: G.teams[def].humans[0] || null };
  if (G.practice) for (const s of G.sel) s.cur = Math.min(s.list.length - 1, G.practice.cur[s.side] || 0);
  if (!G.sel[off].hu) G.sel[off].done = cpuOffense(offList, toGoal);
  if (!G.sel[def].hu) G.sel[def].done = cpuDefense(defList, toGoal);
  for (const s of G.sel) if (!s.hu && s.done && s.done.kind !== 'punt' && s.done.kind !== 'fg' && R() < .5) s.done = FNT.flipPlay(s.done);      // the computer runs its plays to either side
  FNT.view.cut(); FNT.view.huddle(G.sel); FNT.view.score();
}
// pick from the plays that fit, but lean away from what was just called so the computer is not predictable
function weighted(list, T, side, why) {
  const seen = T['called' + side] || (T['called' + side] = []), w = list.map(p => seen.indexOf(p.name) >= 0 ? TUNE.cpu.repeat : 1); let x = R() * w.reduce((a, b) => a + b, 0), i = 0;
  while (i < list.length - 1 && (x -= w[i]) > 0) i++;
  const p = list[i]; seen.push(p.name); if (seen.length > 2) seen.shift(); G.dbg.call[side === 'off' ? 0 : 1] = T.team.abbr + ' ' + side + ': ' + p.name + ' (' + why + ')'; return p;
}
function cpuOffense(list, toGoal) {
  const T = G.teams[G.poss], oc = FNT.coach(T.team, 'Offensive Coordinator'), hc = FNT.coach(T.team, 'Head Coach'), d = dirOf(G.poss), togo = d * (G.ftd - G.los);
  const diff = T.score - G.teams[1 - G.poss].score, late = G.quarter >= 4 && G.clock < 90;
  if (G.down === 4 && !G.pat) {
    const kk = Math.max.apply(null, T.team.roster.map(p => p.pos === 'K' ? p.stats.kic : 40)), fgOK = toGoal + 7 <= TUNE.kick.fg[0] + TUNE.kick.cpuPower * TUNE.kick.fg[1] * (.58 + kk / 240),   // inside this kicker's practical range
      go = togo <= 1.5 && hc.aggr > 45 || togo <= 4 && hc.aggr > 75 || (late && diff < 0 && (diff < -3 || !fgOK)) || (G.arcade && (togo <= 6 || toGoal < 55)) || G.ot && !fgOK;
    if (fgOK && !(late && diff < -3) && !(go && togo <= 1.5 && toGoal < 4)) return list.find(p => p.kind === 'fg');
    if (!go) return list.find(p => p.kind === 'punt');
  }
  let pPass = oc.pass / 100 * .7 + .15; if (togo > 12) pPass += .25; if (togo < 3) pPass -= .25; if (late && diff < 0) pPass += .3; if (G.arcade) pPass += .1;
  if (G.quarter >= 4 && G.clock < 150 && diff > 0 && !G.ot) pPass -= .4;                // ahead late: keep it on the ground and run the clock
  if (toGoal < 4) pPass -= .1; if (G.quarter === 2 && G.clock < 40 && toGoal > 35) pPass += .25;      // out of time before the half: throw
  const kind = R() < clamp(pPass, .05, .95) ? 'pass' : 'run', opts = list.filter(p => p.kind === kind); const o = opts.length ? opts : list.filter(p => p.kind === 'pass' || p.kind === 'run');
  return weighted(o, T, 'off', kind + ' on down ' + G.down + ', ' + Math.round(togo) + ' to go');
}
function cpuDefense(list, toGoal) {
  const T = G.teams[1 - G.poss], dc = FNT.coach(T.team, 'Defensive Coordinator'), togo = dirOf(G.poss) * (G.ftd - G.los);
  let want = R() < dc.aggr / 100 * .55 ? 'blitz' : R() < .5 ? 'man' : 'zone'; if (togo > 14 && R() < .6) want = 'zone';
  if (toGoal < 5) { const g = list.find(p => /goal/i.test(p.name)); if (g && R() < .7) return g; }
  if (G.quarter >= 4 && G.clock < 40 && togo > 12 && T.score > G.teams[G.poss].score) { const pv = list.find(p => /prevent/i.test(p.name)); if (pv) return pv; }
  const o = list.filter(p => p.kind === want && !/prevent|goal/i.test(p.name)); const l = o.length ? o : list;
  return weighted(l, T, 'def', want);
}
const called = s => { const p = s.list[s.cur]; s.picked = s.cur; return s.flip && p.kind !== 'punt' && p.kind !== 'fg' ? FNT.flipPlay(p) : p; };
FNT.choosePlay = function (team, i) { const s = G && G.sel && G.sel[team]; if (s && !s.done && s.list[i]) { s.cur = i; s.done = called(s); FNT.sfx('tick'); FNT.view.huddle(G.sel); } };
FNT.flipHuddle = function (team) { const s = G && G.sel && G.sel[team]; if (s && !s.done) { s.flip = !s.flip; FNT.sfx('tick'); FNT.view.huddle(G.sel); } };
function updHuddle(dt) {
  const PER = 6; let all = true;
  for (const s of G.sel) {
    if (!s.done && s.hu) {
      const dv = FNT.device(s.hu.dev), n = s.list.length, pages = Math.ceil(n / PER); let ch = false;
      if (dv) {
        if (dv.hit.right) { s.cur = Math.min(n - 1, s.cur + 1); ch = true; } if (dv.hit.left) { s.cur = Math.max(0, s.cur - 1); ch = true; }
        if (dv.hit.down) { s.cur = Math.min(n - 1, s.cur + 3); ch = true; } if (dv.hit.up) { s.cur = Math.max(0, s.cur - 3); ch = true; }
        if (dv.hit.rb) { s.cur = Math.min(n - 1, (Math.floor(s.cur / PER) + 1) % pages * PER); ch = true; } if (dv.hit.lb) { s.cur = (Math.floor(s.cur / PER) - 1 + pages) % pages * PER; ch = true; }
        if (dv.hit.x) { s.flip = !s.flip; ch = true; FNT.sfx('tick'); }
        if (dv.hit.a && G.phaseT > .4) { s.done = called(s); ch = true; FNT.sfx('tick'); }
      }
      if (G.phaseT > 30) { s.done = called(s); ch = true; }
      if (ch) FNT.view.huddle(G.sel);
    }
    if (!s.done) all = false;
  }
  if (all && G.phaseT > .6) {
    const off = G.poss; if (G.practice) for (const s of G.sel) if (s.hu) G.practice.cur[s.side] = s.picked || 0;
    G.plays[off] = G.sel[off].done; G.plays[1 - off] = G.sel[1 - off].done; G.sel = null; FNT.view.huddle(null);
    lineUp(G.plays[off], G.plays[1 - off]); G.phase = 'presnap'; G.phaseT = 0; G.snapAt = 1.3 + R() * .8; FNT.view.cut();
    // classic: a jumpy lineman now and then
    if (!G.arcade && !G.pat && !G.practice && R() < .03) { const on = R() < .55 ? off : 1 - off; G.flag = { on, name: on === off ? 'False Start' : 'Offside', yards: 5 }; G.phase = 'dead'; G.phaseT = 0; G.deadLen = 1.2; G.result = { type: 'none' }; FNT.sfx('whistle'); applyFlag(); G.deadLen = 2.4; G.preFlag = true; }
  }
}
function patPick(two) {
  FNT.view.patChoice(false); const t = G.patTeam, d = dirOf(t); G.poss = t; G.los = (GOAL - 3) * d; G.ballX = 0; G.pat = true; G.down = 1; G.ftd = GOAL * d;
  if (two) { huddle(); return; }
  G.sel = null; lineUp(FNT.SPECIAL['fg' + G.size], FNT.teamPlays(G.teams[1 - t].team, 'def', G.size)[0]); G.phase = 'presnap'; G.phaseT = 0; G.snapAt = .9; FNT.view.cut();
}

/* =================== the frame =================== */
FNT.tick = function (dt) {
  if (!G || G.over && G.phase !== 'final') return;
  FNT.pollInput();
  for (const h of G.humans) { const dv = FNT.device(h.dev); if (dv && dv.hit.start) { G.paused = !G.paused; FNT.view.pause(G.paused); } }
  if (G.paused) { FNT.view.draw(G, 0); return; }
  if (G.rp) { replayStep(dt); return; }
  if (G.show) { showStep(dt); return; }
  if (G.slow > 0) { G.slow -= dt; dt *= .3; }
  if (G.flip) { G.flip.t += dt; if (G.flip.t >= G.flip.len) G.flip = null; else dt *= TUNE.flip.slow; }      // turnover: a beat of slow motion while the camera swings around
  G.t += dt; G.phaseT += dt; if (G.msg && (G.msg.t -= dt) <= 0) { G.msg = null; FNT.view.banner(null); }
  G.shake = Math.max(0, G.shake - dt);
  switch (G.phase) {
    case 'intro': if (G.phaseT > TUNE.intro.secs || (G.phaseT > .8 && G.humans.some(h => { const dv = FNT.device(h.dev); return dv && dv.hit.a; }))) { FNT.view.intro(false); say('KICKOFF', G.teams[0].team.name + ' vs ' + G.teams[1].team.name, 2.2); setupKickoff(1); } break;
    case 'meter': updMeter(dt); movePlayers(dt); break;
    case 'huddle': updHuddle(dt); break;
    case 'presnap': {
      for (const h of G.humans) human(h, dt);
      if (G.phase !== 'presnap') break;
      const qh = G.qb && G.qb.ctrl;
      if (!qh && G.phaseT > G.snapAt) snap();
      else if (qh && G.phaseT > (G.arcade ? 14 : 25)) { if (G.arcade) snap(); else { G.flag = { on: G.poss, name: 'Delay of Game', yards: 5 }; applyFlag(); G.phase = 'dead'; G.phaseT = 0; G.deadLen = 2.2; G.result = { type: 'none' }; G.preFlag = true; } }
      break;
    }
    case 'live': {
      G.playT += dt; if (G.clock > 0 && !G.ot && !G.pat) G.clock = Math.max(0, G.clock - dt);
      if (G.playKind === 'run' && !G.handed && !G.opt && G.playT > .55) handoff();
      if (G.opt && G.shownAt == null && G.playT > TUNE.option.shown) G.shownAt = G.playT;
      for (const h of G.humans) human(h, dt);
      movePlayers(dt); moveBall(dt); ruleChecks(); if (fatOn()) tire(dt);
      if (G.playT > 25 && G.phase === 'live') { const c = G.ball.carrier; if (c) endPlay('tackle', c, ''); else incomplete(''); }
      break;
    }
    case 'dead': {
      for (const h of G.humans) human(h, dt);
      if (G.result && G.result.type === 'td' && G.scorer && G.scorer.state === 'celeb') for (const h of G.humans) { if (h.team !== G.scorer.team) continue; const dv = FNT.device(h.dev); if (!dv) continue;      // the scoring side picks the dance
        const k = dv.hit.a ? 1 : dv.hit.b ? 2 : dv.hit.x ? 3 : dv.hit.y ? 4 : dv.hit.lb ? 5 : dv.hit.rb ? 6 : 0; if (k) { h.celebN = ((h.celebN || 0) + k) % FNT.CELEBS.length; G.scorer.celebA = FNT.CELEBS[h.celebN][0]; G.scorer.animT = 0; if (G.cine) FNT.view.moment(G.cine.big, G.cine.who + ' · ' + FNT.CELEBS[h.celebN][1], true, true); } }
      movePlayers(dt); if (G.ball.state === 'loose' || G.ball.state === 'kick') moveBall(dt);
      if (G.cine && G.phaseT > TUNE.celeb.secs) { G.cine = null; FNT.view.moment(null); }
      if (G.hl && !G.rpDone && !G.cine && G.phaseT > TUNE.replay.wait && G.phase === 'dead') { startReplay(); break; }
      if (G.phaseT > (G.deadLen || 2.2)) { if (G.preFlag) { G.preFlag = false; G.result = null; huddle(); } else afterPlay(); }
      break;
    }
    case 'pat': {
      const hu = G.teams[G.patTeam].humans[0];
      if (hu) { const dv = FNT.device(hu.dev); if (dv && G.phaseT > .4) { if (dv.hit.a) patPick(false); else if (dv.hit.x) patPick(true); } if (G.phaseT > 12 && G.phase === 'pat') patPick(false); }
      else if (G.phaseT > 1) { const sc = G.teams[G.patTeam].score - G.teams[1 - G.patTeam].score; patPick(G.quarter >= 4 && (sc === -2 || sc === -5 || sc === -10) || (G.ot && G.ot.n >= 3)); }
      break;
    }
  }
  record();
  FNT.view.draw(G, dt);
  if (DEBUG && (G.dbgT = (G.dbgT || 0) - dt) <= 0) { G.dbgT = .15; debugPanel(); }
};
/* =================== instant replay ===================
   While a play runs we keep a short list of snapshots: where every player and the ball were. After a touchdown, an
   interception or a big hit, the game shows those snapshots again slowly from a low side camera. A replay only moves
   what is drawn: nothing is simulated, no dice are rolled, and the real end-of-play state is put back afterwards. */
const RF = ['x', 'z', 'vx', 'vz', 'face', 'state', 'animT', 'spinA', 'hasBall', 'downAnim', 'stT', 'leap', 'jukeT', 'jukeX', 'jukeZ', 'celebA'];
function shot() { return { t: G.t, n: G.players.length, P: G.players.map(p => RF.map(f => p[f])), ball: Object.assign({}, G.ball) }; }
function show(f, g, k) {
  if (f.n !== G.players.length) return;
  G.players.forEach((p, i) => { const a = f.P[i], c = g && g.n === f.n ? g.P[i] : a; RF.forEach((n, j) => p[n] = a[j]); p.x += (c[0] - a[0]) * k; p.z += (c[1] - a[1]) * k; let df = c[4] - a[4]; while (df > Math.PI) df -= 6.2832; while (df < -Math.PI) df += 6.2832; p.face += df * k; });
  Object.assign(G.ball, f.ball); if (g) { G.ball.x += (g.ball.x - f.ball.x) * k; G.ball.y += (g.ball.y - f.ball.y) * k; G.ball.z += (g.ball.z - f.ball.z) * k; }
}
function record() {
  if (G.cine && G.phaseT > .6) { /* the celebration is not part of the replay */ }
  else if (G.phase === 'live' || G.phase === 'dead') { const r = G.rec || (G.rec = []); r.push(shot()); if (r.length > 900) r.shift(); if (G.phase === 'live') G.rpDone = false; }
  else { if (G.rec) G.rec.length = 0; G.hl = null; G.rpDone = false; }
}
function startReplay() {
  G.rpDone = true; const r = G.rec, st = FNT.save.settings;
  // a season game: a big play by a player you created is always replayed, and the replay is recorded for the highlight reel
  const star = G.o.seasonId && FNT.reel && FNT.reel.ok() && !G.o.noReel ? G.stars.find(x => FNT.reel.star(x.d)) || G.stars[0] : null;   /* any player's big play is kept; a created star gets the name plate first */
  if (!r || r.length < 30 || (st.replays === false && !star)) return;
  if (G.hl !== 'TOUCHDOWN' && !star) { if (G.t < (G.nextRp || 0)) return; G.nextRp = G.t + TUNE.replay.gap; }      // touchdowns always; interceptions and big hits only now and then
  if (star) { const T = G.teams[star.team].team, opp = G.teams[1 - star.team].team; FNT.reel.begin({ season: G.o.seasonId, pid: star.d.id, name: star.d.name, num: star.d.num, pos: star.d.pos, team: T.name, tid: T.id, color: T.colors[0], ink: FNT.lum(T.colors[0]) > .6 ? '#111' : '#fff', what: star.what + ' vs ' + opp.name + (G.o.weekLabel ? ' · ' + G.o.weekLabel : '') }); }
  const end = r[r.length - 1].t, from = Math.max(r[0].t, end - TUNE.replay.secs);
  G.rp = { t: from, from, end, keep: shot(), msg: G.msg, k: 0, hold: false }; FNT.view.banner(null); replayTag(); FNT.view.snap();
}
function replayTag() { const p = G.rp; FNT.view.replayTag('REPLAY · ' + G.hl + (p.hold ? ' · PAUSED' : '') + (G.humans.length ? ' · A skip · X ' + (p.hold ? 'play' : 'pause') + ' · stick left / right to rewind' : '')); }
// A skips, X pauses, and pushing the stick left or right winds the replay back or forward. Only the replay's own clock moves.
function replayStep(dt) {
  const p = G.rp, r = G.rec; let skip = false, scrub = 0;
  for (const h of G.humans) { const dv = FNT.device(h.dev); if (!dv) continue; if (dv.hit.a) skip = true; if (dv.hit.x) { p.hold = !p.hold; replayTag(); } if (Math.abs(dv.mx) > .3) scrub += dv.mx; }
  if (scrub) p.t = clamp(p.t + clamp(scrub, -1, 1) * dt * TUNE.replay.scrub, p.from, p.end - .001); else if (!p.hold) p.t += dt * TUNE.replay.speed;
  p.k = (p.t - p.from) / Math.max(.01, p.end - p.from);
  if (skip || p.t >= p.end) { if (FNT.reel) FNT.reel.end(); show(p.keep, null, 0); G.rp = null; FNT.view.replayTag(null); FNT.view.banner(p.msg && p.msg.t > 0 ? p.msg : null); FNT.view.snap(); FNT.view.draw(G, 0); return; }
  let i = 0; while (i < r.length - 2 && r[i + 1].t <= p.t) i++;
  const a = r[i], b = r[i + 1], k = clamp((p.t - a.t) / Math.max(1e-4, b.t - a.t), 0, 1); show(a, b, k); FNT.view.draw(G, scrub || p.hold ? 0 : dt * TUNE.replay.speed);
}
const REPLAY_DEV = { at: () => G.rp && G.rp.t, start: () => { G.hl = G.hl || 'TEST'; G.rpDone = false; startReplay(); return !!G.rp; }, shot, on: () => !!G.rp };
const DEBUG = QS.get('debug') === '1'; let dbgEl = null;
function debugPanel() {
  if (!dbgEl) { dbgEl = document.createElement('pre'); dbgEl.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99;margin:0;padding:8px 10px;background:rgba(0,0,0,.72);color:#9f9;font:12px/1.35 monospace;pointer-events:none;max-width:60vw;white-space:pre-wrap'; document.body.appendChild(dbgEl); }
  const c = G.ball.carrier, me = (G.humans[0] && G.humans[0].pl) || c, row = p => p ? p.d.name + ' #' + p.d.num + ' ' + p.d.pos + '  state ' + p.state + '  job ' + p.job + (p.role ? '/' + p.role : '') + '  speed ' + H(p.vx, p.vz).toFixed(1) + ' of ' + p.maxV.toFixed(1) + '  wants ' + p.wantX.toFixed(2) + ',' + p.wantZ.toFixed(2) : '-';
  dbgEl.textContent = 'seed ' + G.seed + '   phase ' + G.phase + '   play ' + (G.playKind || '') + '\nyou:     ' + row(me) + '\ncarrier: ' + row(c) + '\ncontact: ' + G.dbg.last + '   (made ' + G.dbg.made + ', missed ' + G.dbg.miss + ')\n' + G.dbg.call.join('\n');
}
FNT.dev = { movePlayers, effStats, tryTackle, meet, weighted, replay: REPLAY_DEV };      // hooks for the checks in tests/, not used by the game
FNT.patPick = two => { if (G && G.phase === 'pat') patPick(two); };
})();

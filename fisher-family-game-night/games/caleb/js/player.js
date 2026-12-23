// Caleb's Power Quest - the hero: running, jumping, the six powers, his shots, and drawing him.
'use strict';

let P = null, mods = {}, lastPower = -1;
// how tall each picture is drawn and where the body's middle is across the picture
const SP = {
  idle: [84, 0.5], 'run-0': [74, 0.57], 'run-1': [74, 0.57], 'run-2': [74, 0.57], 'run-3': [74, 0.57], jump: [70, 0.5], fall: [74, 0.5], slide: [54, 0.45], wall: [72, 0.42], hurt: [66, 0.5],
  ball: [80, 0.6], charge: [96, 0.5], blast: [80, 0.26], glide: [78, 0.5], dive: [84, 0.55], hover: [94, 0.3], fire: [76, 0.3], ice: [76, 0.3], grapple: [76, 0.3], swing: [84, 0.5],
  'mega-stomp': [150, 0.48], 'mega-punch': [146, 0.36], 'win-0': [92, 0.5], 'win-1': [96, 0.5], 'win-2': [84, 0.5], 'win-3': [92, 0.55]
};
function calcMods() {
  mods = { speed: 0, jump: 0, jumps: 0, slide: 0, grip: 0, dmg: 0, magnet: 0, stomp: 0, burn: 0, cling: 0, charge: 0, iframes: 0, homing: 0, rich: 0, shield: 0, lucky: 0, hearts: 0, loot: 0, cool: 0, feather: 0, hp: 0, dashdmg: 0, dashcool: 0, scale: 0, megatime: 0, floaty: 0, pdmg: 0 };
  for (const s of SLOTS) { const gi = save.equip[s]; if (gi >= 0 && GEAR[gi] && save.gear.indexOf(gi) >= 0) for (const k in GEAR[gi].m) mods[k] += GEAR[gi].m[k]; }
}
function maxHearts() { return 3 + save.up.health + mods.hp; }
function upLv(i) { return save.powers[i] ? save.up.p[i] : 0; }
function modeList() { const a = []; for (let i = 0; i < 6; i++) if (save.powers[i]) { a.push(i); if (i === 3) a.push(6); } return a; }
function newPlayer(x, y) {
  calcMods();
  P = { x, y, w: 26, h: 58, vx: 0, vy: 0, face: 1, onGround: false, coyote: 0, jbuf: 0, air: 0, wall: 0, wallLock: 0, state: 'normal', st: 0, hp: maxHearts(), maxHp: maxHearts(), inv: 0, hurtT: 0,
    mode: -1, cd: [0, 0, 0, 0, 0, 0, 0], charge: 0, megaT: 0, punchT: 0, hoverT: 0, glide: false, sw: null, ride: null, gdir: 1, drop: 0, slip: 0, boostT: 0, boostDir: 1, t: 0, runD: 0,
    blastT: 0, blastSpr: 'blast', shieldT: 0, scaleCD: 0, lineT: 0, dashHit: null, airDash: false, spawn: { x, y }, safe: false, winT: 0, deadT: 0, loop: null, pull: null };
  const m = modeList(); if (m.length) P.mode = save.mode !== undefined && m.indexOf(save.mode) >= 0 ? save.mode : m[0];
}
function setBox(w, h) {
  const cx = P.x + P.w / 2;
  if (P.gdir > 0) P.y = P.y + P.h - h;
  P.x = cx - w / 2; P.w = w; P.h = h;
}
function hurtPlayer(dmg, fromX) {
  const p = P;
  if (p.safe || p.inv > 0 || p.state === 'dead' || p.state === 'win' || DEBUG && window.GOD) return false;
  if (mods.shield && p.shieldT <= 0) { p.shieldT = 18; p.inv = 1; sfx('clang'); floatText('Shield!', p.x + p.w / 2, p.y - 10, '#7fd4ff'); puff(p.x + p.w / 2, p.y + p.h / 2, 14, '#7fd4ff', 220, 5); return true; }
  p.hp -= dmg; p.inv = 1.4 * (1 + mods.iframes); p.hurtT = 0.4; sfx('hurt'); addShake(8);
  if (p.state === 'swing' || p.state === 'slide' || p.state === 'dive') { if (p.state === 'slide') setBox(26, 58); p.state = 'normal'; }
  p.charge = 0; p.glide = false;
  p.vx = (sign(p.x + p.w / 2 - fromX) || -p.face) * 240; p.vy = -300 * p.gdir; p.wallLock = 0.25;
  if (p.hp <= 0) killPlayer();
  return true;
}
function killPlayer() {
  const p = P; if (p.state === 'dead' || p.state === 'win') return;
  if (p.megaT > 0) { p.megaT = 0; setBox(26, 58); }
  if (p.state === 'slide') setBox(26, 58);
  p.state = 'dead'; p.deadT = 1.1; p.vy = -420 * p.gdir; p.vx = 0; p.hp = 0; sfx('lose'); addShake(10);
}
function respawn() {
  const p = P; p.gdir = 1; p.x = p.spawn.x; p.y = p.spawn.y; p.vx = p.vy = 0; p.state = 'normal'; p.hp = p.maxHp = maxHearts(); p.inv = 1.5; p.megaT = 0; p.charge = 0; p.sw = null; p.ride = null; p.boostT = 0;
  p.w = 26; p.h = 58; hshots = []; hzones = []; pshots = []; bossPlats = [];
  if (L.bossOn && !L.bossDone) bossRetry();
  cam.x = clamp(p.x - VW * 0.4, 0, L.w * T - VW);
}

/* ---------------- every step ---------------- */
function updPlayer(dt) {
  const p = P, gd = p.gdir; p.t += dt;
  if (p.inv > 0) p.inv -= dt; if (p.hurtT > 0) p.hurtT -= dt; if (p.blastT > 0) p.blastT -= dt; if (p.punchT > 0) p.punchT -= dt;
  if (p.shieldT > 0) p.shieldT -= dt; if (p.scaleCD > 0) p.scaleCD -= dt; if (p.lineT > 0) p.lineT -= dt; if (p.slip > 0) p.slip -= dt;
  if (p.drop > 0) p.drop -= dt; if (p.wallLock > 0) p.wallLock -= dt; if (p.boostT > 0) p.boostT -= dt;
  const cool = dt * (1 + mods.cool); for (let i = 0; i < 7; i++) if (p.cd[i] > 0) p.cd[i] -= cool;
  if (p.state === 'dead') { p.deadT -= dt; p.vy += 1500 * dt * gd; p.y += p.vy * dt; if (p.deadT <= 0) respawn(); return; }
  if (p.state === 'win') { p.winT += dt; p.vy += 1900 * dt; p.vx = 0; moveBody(p, dt); if (p.hitD) p.vy = 0; return; }
  p.safe = p.state === 'dash' || p.megaT > 0 || p.state === 'loop';
  if (p.megaT > 0) { p.megaT -= dt; if (p.megaT <= 0) { setBox(26, 58); p.cd[5] = upLv(5) >= 2 ? 12 : 18; puff(p.x + 13, p.y + 30, 16, '#c79bff', 200, 6); p.inv = Math.max(p.inv, 0.8); } }
  // switching powers
  const ml = modeList();
  if (ml.length && (inp.swapP || inp.pick >= 0) && p.state !== 'swing') {
    let i = ml.indexOf(p.mode);
    if (inp.pick >= 0) { if (ml.indexOf(inp.pick) >= 0) p.mode = inp.pick; } else p.mode = ml[(i + 1) % ml.length];
    save.mode = p.mode; p.charge = 0; sfx('swap'); floatText(p.mode === 6 ? 'Frost' : POWERS[p.mode].name, p.x + p.w / 2, p.y - 14, p.mode === 6 ? '#9fe8ff' : POWERS[p.mode].color);
  }
  inp.pick = -1;
  if (p.state === 'loop') return updLoop(dt);
  if (p.state === 'swing') return updSwing(dt);

  if (p.ride) { p.x += p.ride.dx; p.y += p.ride.dy; if (!boxFree(p.x, p.y, p.w, p.h)) { p.x -= p.ride.dx; } }
  const grav = 1900 * L.grav * (1 - mods.floaty);
  let dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
  if (p.wallLock > 0) dir = 0;
  let max = 250 * (1 + mods.speed) * (p.megaT > 0 ? 0.92 : 1);
  if (p.boostT > 0) { max = 640; if (!dir) dir = p.boostDir; }
  const charging = p.mode === 1 && p.charge > 0;
  if (charging && p.onGround) max *= 0.45;

  /* --- states --- */
  if (p.state === 'dash') {
    p.st -= dt; p.vx = p.dvx; p.vy = p.dvy;
    if (Math.random() < 0.8) parts.push({ x: p.x + p.w / 2 - p.face * 14, y: p.y + rnd(8, p.h - 8), vx: -p.vx * 0.2, vy: rnd(-30, 30), life: 0.3, max: 0.3, col: save.colors.trail, size: 7, g: 0 });
    if (p.st <= 0) { p.state = 'normal'; p.vx = p.face * Math.min(Math.abs(p.dvx), max * 1.3); p.vy = Math.min(p.vy, 0); }
  } else if (p.state === 'dive') {
    p.vy = 980 * gd; p.vx = lerp(p.vx, dir * 140, 0.1);
  } else if (p.state === 'slide') {
    p.st -= dt;
    const low = !boxFree(p.x, p.y - 30, p.w, 30);
    const sp = (300 + 60 * mods.slide) * (p.st > 0 ? 1 : 0.75);
    p.vx = p.face * sp;
    if ((p.st <= 0 && !low && !inp.down) || (p.st < -0.15 && !low) || !p.onGround && !low) { setBox(26, 58); p.state = 'normal'; }
    if (low && dir && dir !== p.face) p.face = dir;
  } else {
    // normal running
    const acc = p.onGround ? (p.slip > 0 && !mods.grip ? 500 : 2400) : 1500;
    if (dir) { p.vx += dir * acc * dt; if (Math.abs(p.vx) > max) p.vx = lerp(p.vx, sign(p.vx) * max, p.onGround ? 0.25 : 0.06); if (!charging || !p.onGround) p.face = dir; }
    else { const f = (p.onGround ? (p.slip > 0 && !mods.grip ? 200 : 2600) : 500) * dt; if (Math.abs(p.vx) <= f) p.vx = 0; else p.vx -= sign(p.vx) * f; }
    // start a slide
    if (p.onGround && inp.down && Math.abs(p.vx) > 120 && p.megaT <= 0 && gd > 0 && !charging) { p.state = 'slide'; p.st = 0.45 * (1 + mods.slide); p.face = sign(p.vx); setBox(26, 28); sfx('dash'); }
  }
  /* --- gravity, gliding --- */
  p.glide = false;
  if (p.state !== 'dash' && p.state !== 'dive') {
    p.vy += grav * gd * dt;
    const vrel = p.vy * gd;
    if (!p.onGround && p.mode === 2 && inp.power && p.megaT <= 0 && vrel > -80) {
      const lv = upLv(2); p.glide = true; lastPower = 2;
      if (lv >= 2 && p.hoverT < (lv >= 4 ? 1.7 : 0.9)) { p.hoverT += dt; p.vy = 0; }
      else p.vy = gd * Math.min(vrel, lv >= 1 ? 55 : 85);
    } else if (mods.feather && inp.jump && vrel > 120) p.vy = gd * 120;
    if (vrel > 900) p.vy = 900 * gd;
  }
  /* --- jumping --- */
  if (inp.jumpP) p.jbuf = 0.13; else if (p.jbuf > 0) p.jbuf -= dt;
  if (p.onGround) { p.coyote = 0.1; p.air = 0; p.hoverT = 0; p.airDash = false; } else if (p.coyote > 0) p.coyote -= dt;
  const jv = 660 * (1 + mods.jump + 0.06 * save.up.jump) * (p.megaT > 0 ? 1.1 : 1);
  if (p.jbuf > 0 && p.state !== 'dash' && p.state !== 'dive') {
    const low = p.state === 'slide' && !boxFree(p.x, p.y - 30, p.w, 30);
    if (inp.down && p.onGround && onOneWay()) { p.drop = 0.22; p.jbuf = 0; p.onGround = false; p.coyote = 0; p.ride = null; }
    else if (p.coyote > 0 && !low) { if (p.state === 'slide') { setBox(26, 58); p.state = 'normal'; } p.vy = -jv * gd; p.jbuf = 0; p.coyote = 0; p.onGround = false; p.ride = null; sfx('jump'); puff(p.x + p.w / 2, gd > 0 ? p.y + p.h : p.y, 4, '#fff', 80, 4); }
    else if (p.wall && !p.onGround && gd > 0) { p.vy = -jv * (mods.cling ? 1.08 : 0.96); p.vx = -p.wall * 300; p.face = -p.wall; p.wallLock = 0.16; p.jbuf = 0; p.air = 0; sfx('jump'); puff(p.x + (p.wall > 0 ? p.w : 0), p.y + p.h / 2, 5, '#fff', 90, 4); }
    else if (!p.onGround && p.air < 1 + mods.jumps && !low) { p.air++; p.vy = -jv * 0.9 * gd; p.jbuf = 0; sfx('jump2'); puff(p.x + p.w / 2, p.y + p.h, 6, save.colors.trail, 100, 5); }
  }
  if (!inp.jump && p.vy * gd < -260 && !p.sprung) p.vy *= 0.6;       // let go early = short hop
  if (p.vy * gd >= 0) p.sprung = false;
  /* --- powers --- */
  if (p.state === 'normal' || (p.megaT > 0 && p.state === 'normal')) usePower(dt, dir);
  /* --- move and collide --- */
  const prevB = p.y + p.h, wasGround = p.onGround, fallV = p.vy;
  moveBody(p, dt);
  let grounded = gd > 0 ? p.hitD : p.hitU;
  if ((gd > 0 && p.hitU) || (gd < 0 && p.hitD)) { p.vy = 0; if (gd > 0) hitTile(p.bumpX, p.bumpY, p.megaT > 0); }
  p.ride = null;
  if (!grounded && gd > 0 && p.vy >= 0 && p.drop <= 0) {
    const plats = dynPlats();
    for (const pl of plats) {
      if (p.x + p.w > pl.x + 2 && p.x < pl.x + pl.w - 2 && prevB <= pl.y + 8 + Math.max(0, pl.dy || 0) && p.y + p.h >= pl.y) { p.y = pl.y - p.h; grounded = true; if (pl.mover) p.ride = pl; break; }
    }
  }
  if (grounded) {
    if (p.state === 'dive') diveLand();
    else if (!wasGround && Math.abs(fallV) > 500) { puff(p.x + p.w / 2, p.y + p.h, 5, '#fff', 90, 4); if (p.megaT > 0) { addShake(6); sfx('crash'); if (upLv(5) >= 3) shockwave(p.x + p.w / 2, p.y + p.h, 130, 2); } }
    p.vy = 0;
  }
  p.onGround = grounded;
  // walls
  p.wall = 0;
  if (!grounded && gd > 0 && p.state === 'normal' && p.megaT <= 0) {
    if (p.hitR && dir > 0) p.wall = 1; else if (p.hitL && dir < 0) p.wall = -1;
    if (p.wall && p.vy > (mods.cling ? 0 : 90)) p.vy = mods.cling ? 0 : 90;
  }
  if (p.state === 'dash' && (p.hitL || p.hitR)) { if (!hitTile(p.wallTX, p.wallTY, upLv(0) >= 3)) { p.st = 0; } else hitTilesIn(p.x - 6, p.y, p.w + 12, p.h - 4, upLv(0) >= 3); }
  if (p.megaT > 0 && (p.hitL || p.hitR)) hitTilesIn(p.x - 8, p.y + 4, p.w + 16, p.h - 10, true);
  if (p.state === 'slide' && (p.hitL || p.hitR)) { if (boxFree(p.x, p.y - 30, p.w, 30)) { setBox(26, 58); p.state = 'normal'; } else p.face = -p.face; }
  if (p.onGround && Math.abs(p.vx) > 40) p.runD += Math.abs(p.vx) * dt;
  if (Math.abs(p.vx) > 330 && p.onGround && Math.random() < 0.5) parts.push({ x: p.x + p.w / 2 - sign(p.vx) * 12, y: p.y + p.h - rnd(2, 20), vx: -p.vx * 0.1, vy: rnd(-30, 0), life: 0.25, max: 0.25, col: save.colors.trail, size: 5, g: 0 });
  if (p.y > LEVEL_H + 120 || p.y < -900) { killPlayer(); p.deadT = 0.6; return; }
  touchWorld(dt, dir);
}
function onOneWay() {
  const ty = Math.floor((P.y + P.h + 2) / T);
  for (let tx = Math.floor((P.x + 1) / T); tx <= Math.floor((P.x + P.w - 1) / T); tx++) { if (solid(tx, ty)) return false; }
  return true;
}
function dynPlats() {
  const a = [];
  for (const m of L.movers) if (Math.abs(m.x - P.x) < 300) a.push({ x: m.x, y: m.y, w: m.w, dx: m.dx, dy: m.dy, mover: true });
  for (const e of L.enemies) if (e.frozen > 0 && !e.dead && Math.abs(e.x - P.x) < 200) a.push({ x: e.x - 6, y: e.y - 8, w: e.w + 12, dx: 0, dy: 0 });
  for (const b of bossPlats) a.push({ x: b.x, y: b.y, w: b.w, dx: 0, dy: 0 });
  return a;
}
function touchWorld(dt, dir) {
  const p = P, gd = p.gdir;
  // spikes, lava, sparks
  let hz = false;
  for (let ty = Math.floor((p.y - 2) / T); ty <= Math.floor((p.y + p.h + 2) / T) && !hz; ty++) for (let tx = Math.floor((p.x - 2) / T); tx <= Math.floor((p.x + p.w + 2) / T); tx++) if (tileAt(tx, ty) === '^') { hz = true; break; }
  if (hz && p.state !== 'dash') {
    if (p.megaT > 0) { /* too big to care */ }
    else {
      if (p.inv <= 0) { if (mods.scale && p.scaleCD <= 0) { p.scaleCD = 6; p.inv = 0.8; floatText('Dragon Scale!', p.x + 13, p.y - 10, '#ff8a3c'); } else hurtPlayer(1, p.x + p.w / 2 + p.face); }
      if (p.state !== 'dead') { p.vy = -470 * gd; p.onGround = false; if (p.state === 'slide') { setBox(26, 58); p.state = 'normal'; } if (p.state === 'dive') p.state = 'normal'; p.air = 0; }
    }
  }
  // enemies
  for (const e of L.enemies) {
    if (e.dead || e.frozen > 0 || !overlap(p, e)) continue;
    const ecx = e.x + e.w / 2;
    if (p.megaT > 0 || p.state === 'dash' || p.state === 'dive') { hurtEnemy(e, 2 + mods.dmg + (p.state === 'dash' ? mods.dashdmg : 0), p.x); if (p.state === 'dive') p.vy = -300; continue; }
    if (p.vy * gd > 0 && p.y + p.h - e.y < 26 + p.vy * dt) {
      hurtEnemy(e, 1 + mods.stomp + mods.dmg, p.x); p.vy = (inp.jump ? -640 : -430); p.sprung = true; p.air = 0; p.airDash = false;
      if (mods.burn) pshots.push({ x: ecx, y: e.y, vx: p.face * 300, vy: -200, g: 900, r: 10, kind: 'fire', dmg: 1, life: 2, bounce: 2 });
    } else hurtPlayer(1, ecx);
  }
  // springs, boosters, loops, flags
  for (const s of L.springs) if (p.x + p.w > s.x + 6 && p.x < s.x + 42 && p.y + p.h > s.y + 22 && p.y + p.h < s.y + T + 6 && p.vy >= 0) { p.vy = -1060; p.sprung = true; p.onGround = false; p.air = 0; p.airDash = false; s.t = 0.3; sfx('spring'); if (p.state === 'slide') { setBox(26, 58); p.state = 'normal'; } if (p.state === 'dive') p.state = 'normal'; }
  for (const b of L.boosts) if (p.onGround && p.x + p.w > b.x && p.x < b.x + T && Math.abs(p.y + p.h - (b.y + T)) < 6 && p.boostT < 1) { p.boostT = 1.6; p.boostDir = 1; p.face = 1; p.vx = 640; sfx('dash'); }
  for (const lp of L.loops) if (p.onGround && Math.abs(p.vx) > 330 && Math.abs(p.x + p.w / 2 - lp.cx) < 14 && Math.abs(p.y + p.h - lp.gy) < 6 && p.megaT <= 0) { if (p.state === 'slide') setBox(26, 58); p.state = 'loop'; p.loop = { lp, t: 0, dir: sign(p.vx), v: Math.abs(p.vx) }; sfx('dash'); }
  for (const f of L.flags) if (!f.on && Math.abs(p.x + p.w / 2 - f.x) < 30 && p.y + p.h > f.y - 100 && p.y < f.y) {
    f.on = true; p.spawn = { x: f.x - 13, y: f.y - 58 }; if (p.hp < p.maxHp) p.hp++; sfx('flag'); puff(f.x, f.y - 60, 14, ['#ba0c2f', '#a7b1b7', '#fff'], 180, 5);
    const hs = HINTS[L.idx]; L.hint = { text: hs[f.n % hs.length], t: 6, x: f.x, y: f.y };
  }
  if (!L.bossOn && !L.bossDone && p.x > L.arenaX + 3 * T) startBoss();
  if (L.bossOn && p.x < L.arenaX + 4) { p.x = L.arenaX + 4; if (p.vx < 0) p.vx = 0; }
}
function updLoop(dt) {
  const p = P, o = p.loop, lp = o.lp; o.t += dt / 0.72;
  const a = o.dir * 6.2832 * Math.min(o.t, 1), r = lp.R - 30, cy = lp.gy - lp.R;
  p.x = lp.cx + Math.sin(a) * r - p.w / 2; p.y = cy + Math.cos(a) * r - p.h / 2 + 1;
  if (Math.random() < 0.7) parts.push({ x: p.x + p.w / 2, y: p.y + p.h / 2, vx: 0, vy: 0, life: 0.3, max: 0.3, col: save.colors.trail, size: 8, g: 0 });
  if (o.t >= 1) { p.state = 'normal'; p.x = lp.cx + o.dir * 16 - p.w / 2; p.y = lp.gy - p.h; p.vx = o.dir * Math.max(o.v, 480); p.vy = 0; p.boostT = 0.9; p.boostDir = o.dir; p.onGround = true; }
}
function updSwing(dt) {
  const p = P, s = p.sw, g = 1900 * L.grav, dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
  s.av += (-(g / s.len) * Math.sin(s.ang) + dir * 2.4) * dt; s.av *= 1 - 0.25 * dt; s.ang += s.av * dt; s.t += dt;
  if (Math.abs(s.ang) > 1.5) { s.ang = sign(s.ang) * 1.5; s.av *= -0.4; }
  const nx = s.a.x + Math.sin(s.ang) * s.len - p.w / 2, ny = s.a.y + Math.cos(s.ang) * s.len - p.h / 2;
  const blocked = !boxFree(nx, ny, p.w, p.h);
  if (!blocked) { p.x = nx; p.y = ny; } else s.av *= -0.5;
  p.face = sign(s.av) || p.face; p.onGround = false;
  if (inp.jumpP || inp.powerP || s.t > 6) {
    const b = upLv(4) >= 3 ? 1.35 : 1.15;
    p.vx = s.av * s.len * Math.cos(s.ang) * b; p.vy = -s.av * s.len * Math.sin(s.ang) * b - 260; p.state = 'normal'; p.sw = null; p.air = 0; p.airDash = false; p.cd[4] = 0.3; p.sprung = true; sfx('jump2');
  }
}
function shockwave(x, y, r, dmg) {
  puff(x, y, 18, ['#fff', '#ffe082'], r * 2.2, 6); addShake(8); sfx('crash');
  for (const e of L.enemies) if (!e.dead && Math.abs(e.x + e.w / 2 - x) < r && Math.abs(e.y + e.h / 2 - y) < r) hurtEnemy(e, dmg + mods.dmg, x);
  hitTilesIn(x - r * 0.7, y - r * 0.6, r * 1.4, r * 0.6 + 30, true);
  if (boss) bossHit(dmg + mods.dmg + mods.pdmg, x, y - 20, r, 'shock');
}
function diveLand() {
  const p = P, lv = upLv(2); p.state = 'normal'; p.inv = Math.max(p.inv, 0.35);
  shockwave(p.x + p.w / 2, p.y + p.h, lv >= 5 ? 150 : lv >= 3 ? 110 : 70, lv >= 5 ? 3 : 2);
  p.vy = -260; p.blastT = 0;
}
function fireShot(o) { pshots.push(Object.assign({ g: 0, r: 10, dmg: 1, life: 2, vy: 0 }, o)); }
function usePower(dt, dir) {
  const p = P, m = p.mode, cx = p.x + p.w / 2, cy = p.y + p.h / 2;
  if (m < 0) return;
  if (p.megaT > 0) {                                           // while giant the power button punches
    if (inp.powerP && p.punchT <= 0) {
      p.punchT = 0.35; sfx('crash'); addShake(5); lastPower = 5;
      const bx = p.face > 0 ? p.x + p.w : p.x - 90;
      for (const e of L.enemies) if (!e.dead && overlap({ x: bx, y: p.y, w: 90, h: p.h }, e)) hurtEnemy(e, 3 + mods.dmg, cx);
      hitTilesIn(bx, p.y + 4, 90, p.h - 10, true);
      if (boss) bossHit(3 + mods.dmg + mods.pdmg, bx + 45, cy, 60, 'punch');
      if (upLv(5) >= 5) fireShot({ x: cx + p.face * 50, y: cy, vx: p.face * 520, r: 26, kind: 'wave', dmg: 2 + mods.pdmg, life: 0.8, pierce: true });
    }
    return;
  }
  if (m === 0) {
    if (inp.powerP && p.cd[0] <= 0 && !p.airDash) {
      const lv = upLv(0), sp = 660 + (lv >= 4 ? 110 : 0);
      p.state = 'dash'; p.st = 0.3 + (lv >= 1 ? 0.07 : 0) + (lv >= 4 ? 0.06 : 0); p.face = dir || p.face; p.dvx = p.face * sp; p.dvy = 0; p.dashHit = null;
      if (lv >= 5 && !p.onGround) { let best = null, bd = 300; for (const e of L.enemies) { if (e.dead) continue; const d = Math.hypot(e.x + e.w / 2 - cx, e.y + e.h / 2 - cy); if (d < bd) { bd = d; best = e; } } if (boss && !boss.hidden) { const d = Math.hypot(boss.x - cx, boss.y - boss.h / 2 - cy); if (d < 340) { best = { x: boss.x, y: boss.y - boss.h / 2, w: 0, h: 0 }; bd = d; } } if (best) { const dx = best.x + best.w / 2 - cx, dy = best.y + best.h / 2 - cy, d = Math.hypot(dx, dy) || 1; p.dvx = dx / d * sp; p.dvy = dy / d * sp; p.face = sign(dx) || p.face; } }
      if (!p.onGround) p.airDash = true;
      p.cd[0] = (lv >= 2 ? 0.6 : 0.9) * (1 - mods.dashcool); sfx('dash'); lastPower = 0;
    }
  } else if (m === 1) {
    const lv = upLv(1);
    if (inp.power && p.cd[1] <= 0) { if (p.charge === 0) sfx('charge'); p.charge = Math.min(1, p.charge + dt * (lv >= 2 ? 1.5 : 1.05) * (1 + mods.charge) + (p.charge === 0 ? 0.02 : 0)); if (Math.random() < 0.4) parts.push({ x: cx + rnd(-30, 30), y: cy + rnd(-20, 34), vx: 0, vy: -90, life: 0.3, max: 0.3, col: save.colors.aura, size: 4, g: 0 }); }
    else if (p.charge > 0) {
      const c = p.charge, r = 9 + c * 15 + (lv >= 1 ? 5 : 0), dmg = 1 + Math.floor(c * 2.01) + (lv >= 4 ? 1 : 0) + mods.pdmg;
      const mk = a => fireShot({ x: cx + p.face * 24, y: cy - 6, vx: Math.cos(a) * 540 * p.face, vy: Math.sin(a) * 540, r, kind: 'aura', dmg, life: 1.4, pierce: lv >= 3 });
      mk(0); if (lv >= 5) { mk(0.22); mk(-0.22); }
      p.charge = 0; p.cd[1] = 0.25; p.blastT = 0.25; p.blastSpr = 'blast'; sfx('blast'); lastPower = 1; p.vx -= p.face * 60 * c;
    }
  } else if (m === 2) {
    if (inp.powerP) {
      if (p.onGround) { p.vy = -560 * p.gdir; p.onGround = false; p.coyote = 0; sfx('jump2'); lastPower = 2; }
      else if (inp.down && p.gdir > 0) { p.state = 'dive'; sfx('dash'); lastPower = 2; }
    }
  } else if (m === 3 || m === 6) {
    if (inp.powerP && p.cd[3] <= 0) {
      const lv = upLv(3);
      if (m === 3) {
        const have = pshots.filter(s => s.kind === 'fire').length, cap = (lv >= 1 ? 3 : 2) * (lv >= 5 ? 3 : 1);
        if (have < cap) { const mk = vy => fireShot({ x: cx + p.face * 20, y: cy - 4, vx: p.face * (lv >= 1 ? 440 : 370), vy, g: 1000, r: 10, kind: 'fire', dmg: 1 + (lv >= 3 ? 1 : 0) + mods.pdmg, life: 2.4, bounce: 4 }); mk(-90); if (lv >= 5) { mk(-260); mk(60); } sfx('fire'); p.blastSpr = 'fire'; p.blastT = 0.22; p.cd[3] = 0.28; lastPower = 3; }
      } else {
        const mk = vy => fireShot({ x: cx + p.face * 20, y: cy - 4, vx: p.face * 500, vy, r: 10, kind: 'ice', dmg: 1 + mods.pdmg, life: 1.2, pierce: lv >= 4, freeze: lv >= 2 ? 8 : 5 });
        mk(0); if (lv >= 5) { mk(-110); mk(110); } sfx('ice'); p.blastSpr = 'ice'; p.blastT = 0.22; p.cd[3] = 0.35; lastPower = 6;
      }
    }
  } else if (m === 4) {
    if (inp.powerP && p.cd[4] <= 0) {
      const lv = upLv(4), R = 240 + (lv >= 1 ? 50 : 0) + (lv >= 4 ? 60 : 0);
      let best = null, bd = R;
      for (const a of L.anchors) { if (a.y > cy - 20) continue; const d = Math.hypot(a.x - cx, a.y - cy); if (d < bd) { bd = d; best = a; } }
      lastPower = 4; sfx('grapple'); p.blastSpr = 'grapple'; p.blastT = 0.25;
      if (best) {
        const ang = Math.atan2(cx - best.x, cy - best.y), len = clamp(bd, 90, R);
        let av = (p.vx * Math.cos(ang) - p.vy * Math.sin(ang)) / len; if (Math.abs(av) < 1.6) av = (p.face) * 1.6;
        if (p.state === 'slide') setBox(26, 58);
        p.state = 'swing'; p.sw = { a: best, len, ang, av, t: 0 }; p.ride = null;
      } else {
        const x0 = p.face > 0 ? cx : cx - R, strip = { x: x0, y: cy - 34, w: R, h: 68 }; let reach = R;
        for (const e of L.enemies) if (!e.dead && overlap(strip, e)) { hurtEnemy(e, 1 + (lv >= 2 ? 1 : 0) + mods.dmg, cx); e.x += clamp(cx - (e.x + e.w / 2), -70, 70); e.stun = 0.8; if (lv >= 5) e.stun = 2; }
        for (const it of L.items) if (!it.got && it.type === 'star' && it.x > strip.x - 30 && it.x < strip.x + strip.w + 30 && Math.abs(it.y - cy) < 110) it.pull = true;
        for (const s of hshots) if (s.hp && s.x > strip.x && s.x < strip.x + strip.w && Math.abs(s.y - cy) < 40) { s.life = 0; puff(s.x, s.y, 8, '#ffb347', 160, 5); }
        hitTilesIn(strip.x, strip.y + 20, strip.w, 30, false);
        if (boss && bossHit(1 + (lv >= 2 ? 1 : 0) + mods.dmg + mods.pdmg, cx + p.face * R / 2, cy, R / 2, 'line')) reach = Math.abs(boss.x - cx);
        p.lineT = 0.2; p.lineX = cx + p.face * reach; p.lineY = cy - 8; p.cd[4] = 0.5;
      }
    }
  } else if (m === 5) {
    if (inp.powerP) {
      if (p.cd[5] > 0) { floatText('Mega Mode in ' + Math.ceil(p.cd[5]), cx, p.y - 12, '#c79bff'); sfx('no'); }
      else if (!boxFree(cx - 24, p.y + p.h - 108, 48, 108) || p.gdir < 0) { floatText('No room to grow here!', cx, p.y - 12, '#c79bff'); sfx('no'); }
      else { const lv = upLv(5); if (p.state === 'slide') { setBox(26, 58); p.state = 'normal'; } p.megaT = 6 + (lv >= 1 ? 2 : 0) + (lv >= 4 ? 2 : 0) + mods.megatime; setBox(48, 108); sfx('mega'); addShake(8); addFlash(0.4); puff(cx, cy, 24, ['#c79bff', '#fff'], 260, 7); lastPower = 5; p.charge = 0; }
    }
  }
}

/* ---------------- the hero's own shots ---------------- */
function updShots(dt) {
  for (const s of pshots) {
    s.life -= dt; s.vy += s.g * dt;
    if (mods.homing && s.kind !== 'wave') { let best = null, bd = 260; for (const e of L.enemies) { if (e.dead || e.frozen > 0) continue; const d = Math.hypot(e.x + e.w / 2 - s.x, e.y + e.h / 2 - s.y); if (d < bd && sign(e.x - s.x) === sign(s.vx)) { bd = d; best = e; } } if (boss && !boss.hidden && sign(boss.x - s.x) === sign(s.vx)) best = { x: boss.x, y: boss.y - boss.h * 0.5, w: 0, h: 0 }; if (best) s.vy = lerp(s.vy, clamp((best.y + best.h / 2 - s.y) * 4, -300, 300), s.g ? 0.03 : 0.12); }
    s.x += s.vx * dt; s.y += s.vy * dt;
    const tx = Math.floor(s.x / T), ty = Math.floor(s.y / T), c = tileAt(tx, ty);
    if (c === 'B' || c === '?') { hitTile(tx, ty, false); if (!s.pierce) s.life = 0; }
    else if (c === 'W') { hitTile(tx, ty, s.kind === 'wave' || (s.kind === 'aura' && s.dmg >= 3)); s.life = 0; }
    else if (solid(tx, ty)) {
      if (s.bounce > 0 && s.vy > 0 && !solidPx(s.x, s.y - 14)) { s.bounce--; s.y = ty * T - 2; s.vy = -330; } else s.life = 0;
    }
    if (s.life <= 0) { puff(s.x, s.y, 5, s.kind === 'ice' ? '#bfe9ff' : s.kind === 'fire' ? '#ff9a3c' : save.colors.aura, 130, 4); continue; }
    for (const e of L.enemies) {
      if (e.dead || (s.hit && s.hit.indexOf(e) >= 0)) continue;
      if (s.x + s.r > e.x && s.x - s.r < e.x + e.w && s.y + s.r > e.y && s.y - s.r < e.y + e.h) {
        if (s.kind === 'ice') { if (e.frozen <= 0) { e.frozen = s.freeze; sfx('freeze'); puff(s.x, s.y, 10, '#bfe9ff', 150, 5); e.vy = 0; } }
        else if (e.frozen > 0) { e.frozen = 0; hurtEnemy(e, s.dmg + mods.dmg + 1, s.x); }
        else hurtEnemy(e, s.dmg + mods.dmg, s.x);
        if (s.pierce) (s.hit || (s.hit = [])).push(e); else { s.life = 0; break; }
      }
    }
    if (s.life > 0) for (const h of hshots) if (h.hp && Math.hypot(h.x - s.x, h.y - s.y) < h.r + s.r) { h.life = 0; puff(h.x, h.y, 10, ['#ffb347', '#fff'], 180, 5); sfx('stomp'); if (!s.pierce) s.life = 0; }
    if (s.life > 0 && boss && !s.bossHit && bossHit(s.dmg + mods.dmg, s.x, s.y, s.r, s.kind)) { if (s.pierce) s.bossHit = true; else s.life = 0; }
  }
  pshots = pshots.filter(s => s.life > 0 && s.x > cam.x - 100 && s.x < cam.x + VW + 100);
}
function drawShots() {
  for (const s of pshots) {
    ctx.save(); ctx.translate(s.x, s.y);
    if (s.kind === 'ice') { ctx.rotate(Math.atan2(s.vy, s.vx)); ctx.fillStyle = '#c9f3ff'; ctx.strokeStyle = '#1976d2'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(0, -7); ctx.lineTo(-12, 0); ctx.lineTo(0, 7); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    else if (s.kind === 'wave') { ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(-sign(s.vx) * 20, 0, s.r + 10, sign(s.vx) > 0 ? -1 : 2.14, sign(s.vx) > 0 ? 1 : 4.14); ctx.stroke(); ctx.strokeStyle = '#c79bff'; ctx.lineWidth = 3; ctx.stroke(); }
    else { const c = s.kind === 'fire' ? '#ff7a1a' : save.colors.aura, g = ctx.createRadialGradient(0, 0, 1, 0, 0, s.r * 1.5); g.addColorStop(0, '#fff'); g.addColorStop(0.45, c); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, s.r * 1.5, 0, 6.3); ctx.fill(); }
    ctx.restore();
  }
}

/* ---------------- drawing the hero ---------------- */
function drawPlayer() {
  const p = P, cx = p.x + p.w / 2, gd = p.gdir, feet = gd > 0 ? p.y + p.h : p.y;
  let n = 'idle', rot = 0, flip = p.face < 0, y = feet, ay = 1, scale = 1;
  if (p.state === 'dead') { n = 'hurt'; rot = p.t * 9; y = p.y + p.h / 2; ay = 0.5; }
  else if (p.state === 'win') { n = 'win-' + (p.winT < 0.4 ? 0 : p.winT < 0.9 ? 1 : p.winT < 1.4 ? 2 : 3); flip = false; }
  else if (p.state === 'loop') { n = 'ball'; rot = p.loop.dir * 6.2832 * p.loop.t; y = p.y + p.h / 2; ay = 0.5; flip = p.loop.dir < 0; }
  else if (p.state === 'dash') { n = 'ball'; y = p.y + p.h / 2 + 2; ay = 0.5; }
  else if (p.state === 'swing') { n = 'swing'; y = p.y + p.h / 2 + 6; ay = 0.5; flip = p.sw.av < 0; }
  else if (p.megaT > 0) { n = p.punchT > 0 ? 'mega-punch' : 'mega-stomp'; scale = 1 + 0.03 * Math.sin(p.t * 14); if (p.megaT < 1.5 && Math.floor(p.megaT * 8) % 2) scale = 0.8; }
  else if (p.state === 'dive') { n = 'dive'; y = p.y + p.h / 2 + 10; ay = 0.5; }
  else if (p.hurtT > 0) n = 'hurt';
  else if (p.state === 'slide') n = 'slide';
  else if (p.blastT > 0) n = p.blastSpr;
  else if (p.mode === 1 && p.charge > 0) n = 'charge';
  else if (p.glide) { n = p.vy === 0 ? 'hover' : 'glide'; y = p.y + p.h / 2 + (n === 'glide' ? 10 : 40); ay = n === 'glide' ? 0.5 : 1; }
  else if (!p.onGround) { if (p.wall) { n = 'wall'; flip = p.wall > 0; } else n = p.vy * gd < 60 ? 'jump' : 'fall'; }
  else if (Math.abs(p.vx) > 30) n = 'run-' + (Math.floor(p.runD / 26) % 4);
  const sp = SP[n], im = PIMG[n];
  if (p.state === 'swing') { ctx.strokeStyle = '#14101e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(p.sw.a.x, p.sw.a.y); ctx.lineTo(cx, p.y + 8); ctx.stroke(); ctx.strokeStyle = '#b0bec5'; ctx.lineWidth = 2.5; ctx.stroke(); }
  if (p.lineT > 0) { ctx.strokeStyle = '#14101e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx, p.lineY); ctx.lineTo(p.lineX, p.lineY); ctx.stroke(); ctx.strokeStyle = '#b0bec5'; ctx.lineWidth = 2.5; ctx.stroke(); }
  if (p.mode === 1 && p.charge > 0) { ctx.globalAlpha = 0.35 + 0.3 * Math.sin(p.t * 30); ctx.fillStyle = save.colors.aura; ctx.beginPath(); ctx.arc(cx, p.y + p.h / 2, 26 + p.charge * 26, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1; }
  let alpha = 1; if (p.inv > 0 && p.state !== 'dead' && Math.floor(p.t * 16) % 2 && !REDUCED) alpha = 0.45; else if (p.inv > 0 && REDUCED) alpha = 0.7;
  drawHero(n, cx, y, sp[0] * scale, { ax: sp[1], ay, flip, flipY: gd < 0 && ay === 1, rot, alpha }, p.state === 'dead' || p.state === 'win' ? 0 : clamp(Math.hypot(p.vx, p.vy) / 420, 0, 1));
  if (mods.shield && p.shieldT <= 0 && p.state !== 'dead') { ctx.strokeStyle = 'rgba(127,212,255,.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, p.y + p.h / 2, p.h * 0.75, 0, 6.3); ctx.stroke(); }
  if (DEBUG && window.BOXES) { ctx.strokeStyle = '#0f0'; ctx.lineWidth = 1; ctx.strokeRect(p.x, p.y, p.w, p.h); }
}

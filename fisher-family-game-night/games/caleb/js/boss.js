// Caleb's Power Quest - the fifteen bosses. Each boss is a little script (a generator) that runs one
// step per frame: "wait", "move there", "throw this". Shared helpers keep every boss's moves readable.
'use strict';

let boss = null, BDT = 0, AR = null;
const BOSS_IH = [300, 300, 300, 300, 300, 300, 300, 340, 420, 300, 300, 300, 300, 360, 360];   // tallest pose in the picture files
const BOSS_BOX = [[70, 130], [170, 118], [110, 90], [50, 112], [150, 105], [60, 118], [70, 100], [190, 165], [300, 360], [90, 122], [130, 100], [46, 88], [80, 128], [190, 236], [90, 160]];
const BOSS_GUARD = [0, 0, 0, 5, 4, 4, 3.5, 3, 2.8, 3, 1.2, 2.5, 2.2, 1.8, 1];   // seconds of guard after a shot lands
const px = () => P.x + P.w / 2, py = () => P.y + P.h / 2, F = () => AR.floor;
function face(b) { b.face = sign(px() - b.x) || b.face; }
function* wait(s) { let t = 0; while (t < s) { t += BDT; yield; } }
function* moveTo(b, x, y, spd) { for (;;) { const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx, dy), st = spd * BDT; if (d <= st) { b.x = x; b.y = y; return; } b.x += dx / d * st; b.y += dy / d * st; yield; } }
function* hop(b, tx, hgt, dur) { const x0 = b.x, y0 = b.y; let t = 0; while (t < dur) { t += BDT; const u = Math.min(1, t / dur); b.x = lerp(x0, tx, u); b.y = y0 - hgt * 4 * u * (1 - u); yield; } b.y = y0; }
function inX(x, m) { return clamp(x, AR.x0 + (m || 90), AR.x1 - (m || 90)); }
function farSide(b, m) { return b.x > AR.cx ? AR.x0 + (m || 100) : AR.x1 - (m || 100); }
function wave(x, dir, spd, col) { hshot({ x, y: F() - 15, vx: dir * spd, r: 16, kind: 'shock', ghost: true, life: (AR.x1 - AR.x0) / spd, col }); }
function boomAt(s) { hzone({ x: s.x - 42, y: s.y - 50, w: 84, h: 70, life: 0.3, kind: 'boom' }); sfx('crash'); }
function aimShot(b, o, spd) { const sx = b.x + b.face * 46, sy = b.y - b.h * 0.6, dx = px() - sx, dy = py() - sy, d = Math.hypot(dx, dy) || 1; return hshot(Object.assign({ x: sx, y: sy, vx: dx / d * spd, vy: dy / d * spd, ghost: true, life: 4 }, o)); }
function setGrav(d) { if (P.gdir === d) return; if (P.megaT > 0) { P.megaT = 0.01; } if (P.state === 'slide') { setBox(26, 58); P.state = 'normal'; } if (P.state === 'dive' || P.state === 'swing') P.state = 'normal'; P.gdir = d; P.vy = 0; P.onGround = false; addShake(8); sfx('mega'); }
function say(s, col) { boss.msg = s; boss.msgT = 2.2; boss.msgCol = col || '#fff'; }
function lowHp(b) { return b.hp <= b.max / 2; }

/* ---------------- moves shared by the two copycats ---------------- */
function* mvDash(b, spd) { face(b); b.pose = 1; sfx('warn'); hzone({ x: AR.x0, y: F() - 60, w: AR.x1 - AR.x0, h: 60, warn: 0.5 / b.k, life: 0.02, dmg: 0, kind: 'warn' }); yield* wait(0.5 / b.k); const tx = farSide(b, 90); b.face = sign(tx - b.x); sfx('dash'); yield* moveTo(b, tx, b.y, spd * b.k); b.pose = 0; }
function* mvBlast(b, kind, n) { for (let i = 0; i < n; i++) { face(b); b.pose = 2; yield* wait(0.45 / b.k); aimShot(b, { r: 20, kind }, 400 * b.k); sfx('blast'); yield* wait(0.45 / b.k); } b.pose = 0; }
function* mvDive(b) { b.pose = 0; yield* moveTo(b, b.x, F() - 270, 760); const tx = inX(px(), 70); b.face = sign(tx - b.x) || b.face; b.pose = 3; hzone({ x: tx - 55, y: F() - 34, w: 110, h: 34, warn: 0.5 / b.k, life: 0.2, kind: 'boom' }); sfx('warn'); yield* wait(0.5 / b.k); yield* moveTo(b, tx, F(), 1100); wave(b.x, -1, 300); wave(b.x, 1, 300); addShake(7); sfx('crash'); b.pose = 0; }
function* mvFire(b, kind, n) { face(b); b.pose = 2; yield* wait(0.35 / b.k); for (let i = 0; i < n; i++) { hshot({ x: b.x + b.face * 40, y: b.y - 70, vx: b.face * (230 + i * 60), vy: -160, g: 1000, r: 13, kind, bounce: 4, life: 4 }); sfx('fire'); yield* wait(0.3 / b.k); } b.pose = 0; }
function* mvIce(b) { face(b); b.pose = 2; yield* wait(0.4 / b.k); for (let i = 0; i < 3; i++) { hshot({ x: b.x + b.face * 40, y: F() - (i === 1 ? 96 : 26), vx: b.face * 400 * b.k, r: 13, kind: 'ice', ghost: true, life: 3.5 }); sfx('ice'); yield* wait(0.45 / b.k); } b.pose = 0; }
function* mvYank(b) { face(b); b.pose = 2; b.line = true; sfx('grapple'); yield* wait(0.6 / b.k); if (P.state !== 'dead' && !P.safe && Math.abs(py() - (b.y - 50)) < 150) { P.vx = sign(b.x - px()) * 620; P.vy = -220 * P.gdir; P.wallLock = 0.45; P.onGround = false; sfx('zap'); } b.line = false; yield* wait(0.5); b.pose = 0; }
function* mvMega(b) { b.pose = 0; sfx('mega'); let t = 0; while (t < 0.4) { t += BDT; b.scale = lerp(1, 1.7, t / 0.4); yield; } t = 0; let st = 0.5; while (t < 4) { t += BDT; st += BDT; face(b); b.x = inX(b.x + b.face * 115 * BDT, 80); if (st > 0.95) { st = 0; wave(b.x, -1, 280); wave(b.x, 1, 280); addShake(5); sfx('crash'); } yield; } t = 0; while (t < 0.3) { t += BDT; b.scale = lerp(1.7, 1, t / 0.3); yield; } b.scale = 1; }
function* copyMove(b, m, blastKind, fireKind) {
  if (m === 0) yield* mvDash(b, 740); else if (m === 1) yield* mvBlast(b, blastKind, 2); else if (m === 2) yield* mvDive(b);
  else if (m === 3) yield* mvFire(b, fireKind, 3); else if (m === 6) yield* mvIce(b); else if (m === 4) yield* mvYank(b); else yield* mvMega(b);
}

/* ---------------- the fifteen scripts ---------------- */
const SCRIPTS = [
  /* 1. Scarecrow Sam: pumpkins in an arc, then spins across the field */
  function* (b) {
    b.x = AR.x1 - 140;
    for (;;) {
      for (let i = 0; i < 3; i++) { face(b); b.pose = 1; yield* wait(0.4 / b.k); lob('pumpkin', b.x + b.face * 30, b.y - 120, px() + rnd(-30, 30), F() - 10, 0.95); sfx('fire'); yield* wait(0.45 / b.k); }
      b.pose = 0; yield* wait(0.7 / b.k);
      b.pose = 2; sfx('warn'); hzone({ x: AR.x0, y: F() - 60, w: AR.x1 - AR.x0, h: 60, warn: 0.6, life: 0.02, dmg: 0, kind: 'warn' }); yield* wait(0.6);
      yield* moveTo(b, farSide(b, 110), b.y, 430 * b.k);
      b.pose = 0; b.dizzy = 1.9; face(b); yield* wait(1.9); b.dizzy = 0;
      if (lowHp(b)) { b.pose = 3; yield* hop(b, inX(px(), 80), 240, 0.9); wave(b.x, -1, 300); wave(b.x, 1, 300); addShake(6); sfx('crash'); b.pose = 0; yield* wait(0.9 / b.k); }
    }
  },
  /* 2. Big Bertha: charges, leaves oil slicks, fires hay bales */
  function* (b) {
    b.x = AR.x1 - 150;
    for (;;) {
      face(b); b.pose = 1; sfx('warn'); hzone({ x: AR.x0, y: F() - 60, w: AR.x1 - AR.x0, h: 60, warn: 0.75 / b.k, life: 0.02, dmg: 0, kind: 'warn' }); yield* wait(0.75 / b.k);
      const dir = b.face;
      do { b.x += dir * 500 * b.k * BDT; if (Math.random() < 0.4) puff(b.x - dir * 80, b.y - 10, 1, '#cbbfa8', 60, 9); yield; } while (b.x > AR.x0 + 105 && b.x < AR.x1 - 105);
      b.x = inX(b.x, 105); addShake(10); sfx('crash'); b.pose = 0; b.dizzy = 1.5; yield* wait(1.5); b.dizzy = 0;
      b.pose = 2; let acc = 0; const tx = AR.cx + dir * 60;
      while (Math.abs(b.x - tx) > 6) { b.x -= dir * 170 * BDT; acc += 170 * BDT; if (acc > 150) { acc = 0; hzone({ x: b.x + dir * 70 - 50, y: F() - 12, w: 100, h: 12, life: 7, kind: 'oil', dmg: 0, effect: 'slip' }); } yield; }
      for (let i = 0; i < (lowHp(b) ? 4 : 3); i++) { face(b); b.pose = 3; yield* wait(0.45 / b.k); hshot({ x: b.x + b.face * 80, y: b.y - 110, vx: b.face * 250 * b.k, vy: -220, g: 1200, r: 18, kind: 'hay', roll: true, life: 4.5, spin: 8 * b.face }); sfx('blast'); yield* wait(0.5 / b.k); }
      b.pose = 0; yield* wait(0.8 / b.k);
    }
  },
  /* 3. King Crow: swoops, drops eggs, calls in a flock */
  function* (b) {
    b.x = AR.x1 - 120; const top = F() - 290;
    for (;;) {
      b.pose = 2; yield* moveTo(b, b.x, top, 420);
      const dir = b.x > AR.cx ? -1 : 1; b.face = dir; let acc = 0.2;
      while (dir < 0 ? b.x > AR.x0 + 90 : b.x < AR.x1 - 90) { b.x += dir * 250 * b.k * BDT; acc += BDT; if (acc > 0.5 / b.k) { acc = 0; hshot({ x: b.x, y: b.y - 10, vy: 60, g: 1100, r: 13, kind: 'egg', onLand: boomAt }); } yield; }
      b.pose = 1; face(b); sfx('warn'); yield* wait(0.55 / b.k);
      { const x0 = b.x, y0 = b.y, tx = inX(px(), 60), x2 = farSide(b, 110), dur = 1.5 / b.k; let t = 0; b.face = sign(x2 - x0);
        while (t < dur) { t += BDT; const u = Math.min(1, t / dur); b.x = (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * tx + u * u * x2; b.y = y0 + (F() - 6 - y0) * Math.sin(Math.PI * u); yield; } }
      b.pose = 0; yield* moveTo(b, b.x, F(), 500); face(b); yield* wait(1.5 / b.k);
      b.pose = 3; sfx('warn'); yield* wait(0.5);
      { const d = b.x > AR.cx ? -1 : 1, hs = [26, 105, 26, 170, 105, 26];
        for (let i = 0; i < (lowHp(b) ? 6 : 4); i++) { hshot({ x: d > 0 ? AR.x0 - 30 : AR.x1 + 30, y: F() - hs[i], vx: -d * 300 * b.k * -1, r: 15, kind: 'crow', ghost: true, life: 5 }); yield* wait(0.5 / b.k); } }
      b.pose = 0; yield* wait(1 / b.k);
    }
  },
  /* 4. Volt the Speedster: lightning dashes, a ball of electricity, an electric tornado */
  function* (b) {
    b.x = AR.x1 - 120;
    for (;;) {
      for (let i = 0; i < (lowHp(b) ? 3 : 2); i++) {
        face(b); b.pose = 0; const high = i % 2 === 1, y = high ? F() - 190 : F() - 64;
        hzone({ x: AR.x0, y, w: AR.x1 - AR.x0, h: 64, warn: 0.7 / b.k, life: 0.22, kind: 'dash' }); sfx('warn'); yield* wait(0.7 / b.k);
        b.pose = 1; const tx = farSide(b, 90); b.face = sign(tx - b.x); b.y = high ? F() - 126 : F(); sfx('zap');
        yield* moveTo(b, tx, b.y, 2600); b.y = F(); b.pose = 0; yield* wait(0.5 / b.k);
      }
      face(b); b.pose = 2; yield* wait(0.4);
      for (let i = 0; i < 2; i++) { hshot({ x: b.x + b.face * 50, y: b.y - 90, vx: b.face * 175, vy: 0, r: 15, kind: 'bolt', home: 1.6, life: 3.6, ghost: true }); sfx('zap'); yield* wait(0.6); }
      b.pose = 0; yield* wait(0.9 / b.k);
      b.pose = 3; { let t = 0; const z = hzone({ x: b.x - 50, y: F() - 150, w: 100, h: 150, life: 3.2, kind: 'tornado' });
        while (t < 3) { t += BDT; b.x = inX(b.x + sign(px() - b.x) * 185 * b.k * BDT, 60); z.x = b.x - 50; if (P.state === 'normal' && boxFree(P.x + sign(b.x - px()) * 60 * BDT, P.y, P.w, P.h)) P.x += sign(b.x - px()) * 60 * BDT; yield; } z.life = 0; }
      b.pose = 0; b.dizzy = 1.7; yield* wait(1.7); b.dizzy = 0;
    }
  },
  /* 5. Dr. Gadget's Claw Crane: grabbing claw slam, falling crates, a laser sweep */
  function* (b) {
    const hov = F() - 200; b.x = AR.cx; b.y = hov;
    for (;;) {
      b.pose = 0; { let t = 0; while (t < 1.2 / b.k) { t += BDT; b.x = inX(b.x + clamp(px() - b.x, -210 * BDT, 210 * BDT), 90); yield; } }
      b.pose = 1; hzone({ x: b.x - 60, y: hov, w: 120, h: 200, warn: 0.75 / b.k, life: 0.2, kind: 'boom' }); sfx('warn'); yield* wait(0.75 / b.k);
      yield* moveTo(b, b.x, F() - 36, 1400); addShake(8); sfx('crash'); b.dizzy = 1.8; yield* wait(1.8); b.dizzy = 0;
      b.pose = 0; yield* moveTo(b, b.x, hov, 320);
      b.pose = 2; const dir = b.x > AR.cx ? -1 : 1; { let acc = 0.3; while (dir < 0 ? b.x > AR.x0 + 100 : b.x < AR.x1 - 100) { b.x += dir * 240 * b.k * BDT; acc += BDT; if (acc > 0.55 / b.k) { acc = 0; hshot({ x: b.x, y: b.y + 10, vy: 80, g: 1200, r: 20, kind: 'crate', spin: 3, onLand: s => { puff(s.x, s.y, 10, ['#c98a3c', '#8a5a22'], 200, 7); sfx('crash'); } }); } yield; } }
      b.pose = 3; sfx('warn'); yield* wait(0.6 / b.k);
      { const z = hzone({ x: b.x - 20, y: F() - 46, w: 40, h: 46, life: 5, kind: 'spot', vx: -dir * 330 * b.k, from: b }); sfx('zap'); while (z.life > 0 && z.x > AR.x0 - 30 && z.x < AR.x1 - 10) yield; z.life = 0; }
      b.pose = 0; yield* wait(0.5);
    }
  },
  /* 6. Captain Copycat: copies whichever power Caleb used last */
  function* (b) {
    b.x = AR.x1 - 130; const order = [0, 1, 2]; let n = 0;
    for (;;) {
      const m = lastPower >= 0 ? lastPower : order[n++ % 3]; b.icon = m === 6 ? 3 : m; face(b); yield* wait(0.9 / b.k);
      yield* copyMove(b, m, 'aurab', 'fire'); b.pose = 0; b.dizzy = 1.3; yield* wait(1.3 / b.k); b.dizzy = 0;
    }
  },
  /* 7. Master Whirl: teleports, spin kicks, throws energy rings */
  function* (b) {
    const A = L.arenaX, spots = [[A + 2.5 * T, F()], [A + 23.5 * T, F()], [A + 7 * T, F() - 144], [A + 19 * T, F() - 144], [A + 13 * T, F() - 288]]; let last = 1; b.x = spots[1][0];
    for (;;) {
      b.pose = 1; b.vuln = false; b.contact = false; sfx('swap'); yield* wait(0.35); b.hidden = true; yield* wait(0.4 / b.k);
      let i; do { i = Math.floor(Math.random() * 5); } while (i === last); last = i; b.x = spots[i][0]; b.y = spots[i][1];
      b.hidden = false; puff(b.x, b.y - 50, 14, '#fff', 180, 8); yield* wait(0.3); b.pose = 0; b.vuln = true; b.contact = true; face(b); yield* wait(0.55 / b.k);
      if (Math.random() < 0.5) {
        b.pose = 2; sfx('warn'); const tx = inX(px(), 60); hzone({ x: tx - 45, y: F() - 30, w: 90, h: 30, warn: 0.45 / b.k, life: 0.02, dmg: 0, kind: 'warn' }); yield* wait(0.45 / b.k);
        b.face = sign(tx - b.x) || b.face; yield* moveTo(b, tx, F(), 640 * b.k); b.pose = 0; b.dizzy = 1.3; yield* wait(1.3); b.dizzy = 0;
      } else {
        b.pose = 3;
        for (let k = 0; k < (lowHp(b) ? 4 : 3); k++) { face(b); hshot({ x: b.x + b.face * 40, y: F() - (k % 2 ? 94 : 24), vx: b.face * 300 * b.k, r: 22, kind: 'ring', ghost: true, life: 4 }); sfx('ice'); yield* wait(0.55 / b.k); }
        b.pose = 0; yield* wait(0.8 / b.k);
      }
    }
  },
  /* 8. Twin Storm Dragons: one breathes fire (low), one ice (high), and they trade places */
  function* (b) {
    let side = 1; const hov = F() - 70; b.x = AR.x1 - 150; b.y = hov;
    for (;;) {
      b.face = -side; const x0 = side > 0 ? AR.x0 : b.x + 95, w = side > 0 ? b.x - 95 - AR.x0 : AR.x1 - b.x - 95;
      b.pose = 1; hzone({ x: x0, y: F() - 74, w, h: 74, warn: 1.0 / b.k, life: 1.5, kind: 'fire' }); sfx('warn'); say('Fire comes LOW: get up high!', '#ffb74d'); yield* wait(1.0 / b.k); sfx('fire'); yield* wait(1.6);
      b.pose = 0; yield* wait(0.6 / b.k);
      b.pose = 2; hzone({ x: x0, y: F() - 360, w, h: 250, warn: 1.0 / b.k, life: 1.5, kind: 'ice' }); sfx('warn'); say('Ice comes HIGH: stay low!', '#81d4fa'); yield* wait(1.0 / b.k); sfx('freeze'); yield* wait(1.6);
      b.pose = 0; yield* wait(0.5 / b.k);
      b.pose = 3; const tx = inX(px(), 120); hzone({ x: tx - 110, y: F() - 40, w: 220, h: 40, warn: 0.85 / b.k, life: 0.25, kind: 'boom' }); sfx('warn');
      yield* moveTo(b, b.x, F() - 300, 520); yield* wait(0.25); yield* moveTo(b, tx, F(), 1000); addShake(8); sfx('crash'); b.pose = 0; b.dizzy = 1.9; yield* wait(1.9); b.dizzy = 0;
      side = -side; yield* moveTo(b, b.x, F() - 300, 500); yield* moveTo(b, side > 0 ? AR.x1 - 150 : AR.x0 + 150, F() - 300, 600 * b.k); yield* moveTo(b, b.x, hov, 400);
    }
  },
  /* 9. Titan Golem: so big Caleb climbs to hit the glowing weak spots */
  function* (b) {
    b.x = L.arenaX + 19.6 * T; b.contact = false;
    if (!b.spots) { b.spots = [{ dx: 46, dy: -196, hp: 8, n: 'chest' }, { dx: 94, dy: -308, hp: 8, n: 'shoulder' }, { dx: 17, dy: -257, hp: 8, n: 'head' }]; b.spot = 0; }
    for (;;) {
      b.pose = 1; { const tx = clamp(px(), AR.x0 + 60, b.x - 150); hzone({ x: tx - 50, y: F() - 300, w: 100, h: 300, warn: 0.9 / b.k, life: 0.02, dmg: 0, kind: 'warn' }); sfx('warn'); yield* wait(0.5 / b.k);
        hshot({ x: tx, y: F() - 470, vy: 900, r: 42, kind: 'fist', life: 3, onLand: s => { addShake(10); sfx('boom'); puff(s.x, F(), 14, ['#8d8d86', '#555'], 220, 8); bossPlats.push({ x: s.x - 50, y: F() - 84, w: 100, h: 84, life: 4 }); } }); }
      yield* wait(1.9 / b.k);
      b.pose = 2; hzone({ x: AR.x0, y: F() - 90, w: b.x - 150 - AR.x0, h: 90, warn: 0.85 / b.k, life: 0.02, dmg: 0, kind: 'warn' }); sfx('warn'); yield* wait(0.85 / b.k);
      hzone({ x: b.x - 300, y: F() - 90, w: 150, h: 90, life: 2.4, vx: -430 * b.k, kind: 'sweep' }); sfx('dash'); yield* wait(1.9 / b.k);
      b.pose = 3; addShake(8); sfx('crash'); yield* wait(0.3);
      for (let i = 0; i < (b.spot >= 1 ? 6 : 4); i++) { const x = i === 0 ? px() : rnd(AR.x0 + 40, b.x - 160); hzone({ x: x - 24, y: F() - 380, w: 48, h: 380, warn: 1.0, life: 0.02, dmg: 0, kind: 'warn' }); hshot({ x, y: F() - 700 - i * 60, vy: 420, g: 500, r: 20, kind: 'rock', spin: 4, life: 4 }); yield* wait(0.3); }
      yield* wait(1.7 / b.k); b.pose = 0; yield* wait(0.8 / b.k);
    }
  },
  /* 10. Sir Clank: shield must be broken before he can be hurt */
  function* (b) {
    b.x = AR.x1 - 140; if (b.shield === undefined) b.shield = 6;
    for (;;) {
      face(b); b.pose = 0; yield* wait(0.8 / b.k);
      b.pose = 1; sfx('warn'); hzone({ x: AR.x0, y: F() - 60, w: AR.x1 - AR.x0, h: 60, warn: 0.6 / b.k, life: 0.02, dmg: 0, kind: 'warn' }); yield* wait(0.6 / b.k);
      { const dir = b.face; do { b.x += dir * 480 * b.k * BDT; yield; } while (b.x > AR.x0 + 100 && b.x < AR.x1 - 100); b.x = inX(b.x, 100); }
      b.pose = 0; yield* wait(1.0 / b.k);
      face(b); b.pose = 2; yield* wait(0.4 / b.k); yield* moveTo(b, inX(b.x + b.face * 150, 80), b.y, 620); wave(b.x + b.face * 40, b.face, 320); sfx('clang'); yield* wait(1.0 / b.k);
      b.pose = 3; yield* hop(b, inX(px(), 80), 230, 0.85 / b.k); wave(b.x, -1, 300); wave(b.x, 1, 300); addShake(7); sfx('crash'); b.pose = 0; yield* wait(1.3 / b.k);
    }
  },
  /* 11. Magma Mole: bursts from the floor and walls and floods the room with rising lava */
  function* (b) {
    b.hidden = true; b.vuln = false; b.lava = 0; b.y = F(); let n = 0;
    function* tide(to, dur) { const from = b.lava; let t = 0; while (t < dur) { t += BDT; b.lava = lerp(from, to, Math.min(1, t / dur)); yield; } b.lava = to; }
    for (;;) {
      const tx = inX(px() + rnd(-110, 110), 90); hzone({ x: tx - 65, y: F() - 26, w: 130, h: 26, warn: 0.9 / b.k, life: 0.2, kind: 'boom' }); sfx('warn'); addShake(3); yield* wait(0.9 / b.k);
      b.x = tx; b.y = F() + 8; b.hidden = false; b.vuln = true; b.contact = true; b.pose = 0; puff(tx, F(), 16, ['#8a5a2b', '#5a3a1a'], 240, 8); sfx('crash'); yield* wait(0.6 / b.k);
      face(b); b.pose = 2;
      for (let i = 0; i < (lowHp(b) ? 5 : 3); i++) { lob('lava', b.x + b.face * 50, b.y - 80, px() + rnd(-60, 60), F() - 10, 0.9, { r: 13 }); sfx('fire'); yield* wait(0.42 / b.k); }
      b.pose = 0; yield* wait(1.3);
      b.pose = 1; yield* wait(0.4); b.hidden = true; b.vuln = false; n++;
      if (n % 2 === 0) {
        say('The lava is rising! Climb!', '#ffb74d'); sfx('warn'); yield* tide(175, 2.8);
        for (let k = 0; k < 2; k++) {
          const sd = px() < AR.cx ? -1 : 1, yy = F() - 268;
          hzone({ x: sd < 0 ? AR.x0 : AR.x1 - 330, y: yy - 110, w: 330, h: 110, warn: 0.9 / b.k, life: 0.02, dmg: 0, kind: 'warn' }); sfx('warn'); yield* wait(0.9 / b.k);
          b.hidden = false; b.vuln = true; b.pose = 3; b.face = -sd; b.x = sd < 0 ? AR.x0 + 50 : AR.x1 - 50; b.y = yy; sfx('crash'); addShake(6);
          yield* moveTo(b, b.x + b.face * 230, yy, 720); yield* wait(1.0); yield* moveTo(b, b.x - b.face * 230, yy, 500); b.hidden = true; b.vuln = false; yield* wait(0.5);
        }
        yield* tide(0, 2); b.y = F();
      }
      yield* wait(0.5 / b.k);
    }
  },
  /* 12. The Shadow Caleb: a dark double with all six powers */
  function* (b) {
    b.x = AR.x1 - 130;
    for (;;) {
      const order = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5);
      for (const m of order) {
        b.icon = m; face(b); yield* wait(0.7 / b.k);
        yield* copyMove(b, m, 'dark', 'dark');
        if (lowHp(b) && m !== 0) { b.icon = 0; yield* wait(0.3); yield* mvDash(b, 760); }
        b.pose = 0; yield* wait(0.5 / b.k); yield* hop(b, inX(b.x + (Math.random() < 0.5 ? -1 : 1) * rnd(120, 260), 90), 140, 0.55); face(b); yield* wait(0.5 / b.k);
      }
    }
  },
  /* 13. Gravity Queen: flips the room upside down and throws asteroids */
  function* (b) {
    const hov = F() - 150; b.x = AR.x1 - 160; b.y = hov;
    function* rocks(n) { for (let i = 0; i < n; i++) { face(b); b.pose = 2; yield* wait(0.4 / b.k); aimShot(b, { r: 20, kind: 'asteroid', spin: 4 }, 330 * b.k); sfx('fire'); yield* wait(0.45 / b.k); } b.pose = 0; }
    for (;;) {
      yield* rocks(3); yield* wait(0.6);
      b.pose = 1; say('The room is flipping!', '#ce93d8'); sfx('warn'); yield* wait(1.0 / b.k); setGrav(-1); b.pose = 0; yield* wait(0.9);
      yield* rocks(3); yield* moveTo(b, farSide(b, 160), hov, 260 * b.k); yield* rocks(2);
      b.pose = 1; sfx('warn'); yield* wait(0.9 / b.k); setGrav(1); b.pose = 0; yield* wait(0.7);
      b.pose = 3; { const hx = AR.cx, hy = F() - 200;
        hzone({ x: hx - 34, y: hy - 34, w: 68, h: 68, warn: 0.9, life: 4.5, kind: 'hole', tick: (z, dt) => { const dx = hx - px(), d = Math.max(40, Math.abs(dx)); const mv = sign(dx) * Math.min(95, 9000 / d) * dt; if (P.state !== 'dead' && boxFree(P.x + mv, P.y, P.w, P.h)) P.x += mv; if (!P.onGround) P.vy += sign(hy - py()) * 500 * dt; } });
        sfx('warn'); yield* wait(0.9); let t = 0, acc = 0;
        while (t < 4.5) { t += BDT; acc += BDT; if (acc > 0.9 / b.k) { acc = 0; const a = rnd(0, 6.283); hshot({ x: hx + Math.cos(a) * 44, y: hy + Math.sin(a) * 44, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, r: 14, kind: 'asteroid', spin: 5, ghost: true, life: 3 }); } yield; } }
      b.pose = 0; yield* moveTo(b, b.x, F() - 20, 300); b.dizzy = 2.1; yield* wait(2.1); b.dizzy = 0; yield* moveTo(b, b.x, hov, 300);
    }
  },
  /* 14. Mecha Mega-Bot: three stages: fists, missiles, then a giant laser */
  function* (b) {
    b.x = AR.x1 - 150; let stage = 1;
    function* fists(n) { for (let i = 0; i < n; i++) { b.pose = 1; const y = i % 2 ? F() - 180 : F() - 40; hzone({ x: AR.x0, y: y - 28, w: b.x - 100 - AR.x0, h: 56, warn: 0.7 / b.k, life: 0.02, dmg: 0, kind: 'warn' }); sfx('warn'); yield* wait(0.7 / b.k); hshot({ x: b.x - 90, y, vx: -540 * b.k, r: 26, kind: 'fist', col: '#d32f2f', ghost: true, life: 2.4 }); sfx('blast'); yield* wait(0.7 / b.k); } b.pose = 0; }
    function* missiles(n) { b.pose = 2; yield* wait(0.5 / b.k); for (let i = 0; i < n; i++) { hshot({ x: b.x + (i % 2 ? 50 : -50), y: b.y - 235, vx: rnd(-170, -60), vy: -250, r: 11, kind: 'missile', home: 1.5, hp: 1, ghost: true, life: 4.5 }); sfx('fire'); yield* wait(0.25); } b.pose = 0; }
    function* laser(high) { b.pose = 3; hzone({ x: AR.x0, y: high ? F() - 340 : F() - 80, w: b.x - 90 - AR.x0, h: high ? 210 : 80, warn: 1.3 / b.k, life: 1.2, kind: 'laser' }); say(high ? 'Laser HIGH: get down!' : 'Laser LOW: get up high!', '#ff8a80'); sfx('warn'); yield* wait(1.3 / b.k); sfx('zap'); addShake(6); yield* wait(1.3); b.pose = 0; }
    for (;;) {
      const st = b.hp > b.max * 0.66 ? 1 : b.hp > b.max * 0.33 ? 2 : 3;
      if (st !== stage) { stage = st; say(st === 2 ? 'STAGE 2: MISSILES!' : 'STAGE 3: GIANT LASER!', '#ffeb3b'); b.hurtT = 1; addFlash(0.4); yield* wait(1.1); }
      yield* fists(st === 1 ? 3 : 2); yield* wait(0.5 / b.k);
      if (st === 1) { yield* hop(b, b.x, 60, 0.5); wave(b.x - 90, -1, 300, '#ff8a80'); addShake(6); sfx('crash'); yield* wait(1.3 / b.k); }
      if (st >= 2) { yield* missiles(st === 2 ? 5 : 4); yield* wait(1.5 / b.k); }
      if (st >= 3) { yield* laser(false); yield* wait(0.4); yield* laser(true); yield* wait(0.8 / b.k); }
    }
  },
  /* 15. Lord Glitch: four phases, breaks the level apart, uses moves from every boss before him */
  function* (b) {
    const hov = F() - 120, home = AR.x1 - 170; b.x = home; b.y = hov; let phase = 1;
    function* blink(tx, ty) { b.vuln = false; b.alpha = 0.3; puff(b.x, b.y - 80, 14, ['#ff3df0', '#3dff5a'], 240, 7); sfx('swap'); yield* wait(0.25); b.x = tx; b.y = ty; puff(b.x, b.y - 80, 14, ['#ff3df0', '#3dff5a'], 240, 7); b.alpha = 1; b.vuln = true; }
    function* dashLane() { hzone({ x: AR.x0, y: F() - 64, w: AR.x1 - AR.x0, h: 64, warn: 0.7 / b.k, life: 0.22, kind: 'dash', col: '#3dff5a' }); sfx('warn'); yield* wait(0.7 / b.k); const tx = farSide(b, 150); b.face = sign(tx - b.x); b.y = F(); sfx('zap'); yield* moveTo(b, tx, F(), 2600); yield* blink(b.x, hov); }
    function* p1() {
      b.pose = 1; const ox = b.x + b.face * 90, oy = b.y - 150; yield* wait(0.5 / b.k); const pick = Math.floor(Math.random() * 3);
      if (pick === 0) for (let i = 0; i < 3; i++) { lob('pumpkin', ox, oy, px() + rnd(-40, 40), F() - 10, 0.95); sfx('fire'); yield* wait(0.4 / b.k); }
      else if (pick === 1) for (let i = 0; i < 2; i++) { hshot({ x: ox, y: oy, vx: b.face * 250, vy: -100, g: 1200, r: 18, kind: 'hay', roll: true, life: 4.5, spin: 8 * b.face }); sfx('blast'); yield* wait(0.7 / b.k); }
      else for (let i = 0; i < 4; i++) { hshot({ x: px() + rnd(-90, 90), y: F() - 430, vy: 40, g: 900, r: 13, kind: 'egg', onLand: boomAt }); yield* wait(0.35 / b.k); }
      b.pose = 0; yield* wait(0.9 / b.k); yield* blink(farSide(b, 170), hov);
    }
    function* p2() {
      b.pose = 2;
      for (let i = 0; i < 7; i++) { const x = i % 3 === 0 ? px() : rnd(AR.x0 + 40, AR.x1 - 40); hzone({ x: x - 24, y: F() - 400, w: 48, h: 400, warn: 0.8, life: 0.02, dmg: 0, kind: 'warn' }); hshot({ x, y: F() - 560, vy: 420, g: 500, r: 20, kind: 'pixel', spin: 3, life: 3 }); yield* wait(0.28 / b.k); }
      hzone({ x: inX(px() - 100, 30), y: F() - 16, w: 200, h: 16, warn: 1, life: 5, kind: 'void' }); say('The floor is breaking apart!', '#ff8af8');
      b.pose = 0; yield* wait(0.9 / b.k); yield* dashLane();
      b.pose = 1; for (let k = 0; k < 3; k++) { face(b); hshot({ x: b.x + b.face * 40, y: F() - (k % 2 ? 94 : 24), vx: b.face * 300 * b.k, r: 22, kind: 'ring', ghost: true, life: 4 }); sfx('ice'); yield* wait(0.55 / b.k); }
      b.pose = 0; yield* wait(0.9 / b.k);
    }
    function* p3() {
      b.pose = 3; b.face = -1;
      for (let i = 0; i < 2; i++) { const tx = clamp(px(), AR.x0 + 60, b.x - 160); hzone({ x: tx - 50, y: F() - 300, w: 100, h: 300, warn: 0.9 / b.k, life: 0.02, dmg: 0, kind: 'warn' }); sfx('warn'); yield* wait(0.5 / b.k); hshot({ x: tx, y: F() - 470, vy: 900, r: 40, kind: 'fist', col: '#2a1038', life: 3, onLand: s => { addShake(9); sfx('boom'); puff(s.x, F(), 14, ['#ff3df0', '#3dff5a'], 220, 8); } }); yield* wait(0.9 / b.k); }
      wave(b.x - 110, -1, 320, '#ff8af8'); sfx('clang'); yield* wait(0.8 / b.k); wave(b.x - 110, -1, 320, '#ff8af8'); sfx('clang'); yield* wait(0.9 / b.k);
      for (let i = 0; i < 4; i++) { lob('lava', b.x - 60, b.y - 200, px() + rnd(-70, 70), F() - 10, 1, { r: 13 }); sfx('fire'); yield* wait(0.36 / b.k); }
      hzone({ x: AR.x0, y: F() - 74, w: b.x - 130 - AR.x0, h: 74, warn: 1.0 / b.k, life: 1.4, kind: 'fire' }); say('Fire comes LOW: get up high!', '#ffb74d'); sfx('warn'); yield* wait(2.7);
    }
    function* p4() {
      b.pose = 1; say('Upside down!', '#ce93d8'); sfx('warn'); yield* wait(0.9 / b.k); setGrav(-1);
      for (let i = 0; i < 3; i++) { face(b); aimShot(b, { r: 18, kind: 'asteroid', spin: 4 }, 320 * b.k); sfx('fire'); yield* wait(0.5 / b.k); }
      b.pose = 2; for (let i = 0; i < 3; i++) { hshot({ x: b.x, y: b.y - 150, vx: rnd(-120, 120), vy: -220, r: 11, kind: 'missile', home: 1.4, hp: 1, ghost: true, life: 4 }); sfx('fire'); yield* wait(0.3); }
      yield* wait(1.4); b.pose = 1; sfx('warn'); yield* wait(0.6); setGrav(1); yield* wait(0.6);
      b.pose = 0; face(b);
      for (const high of [false, true]) { const w = AR.x1 - AR.x0; hzone({ x: AR.x0, y: high ? F() - 340 : F() - 80, w, h: high ? 210 : 80, warn: 1.1 / b.k, life: 0.9, kind: 'laser' }); say(high ? 'Laser HIGH: get down!' : 'Laser LOW: get up high!', '#ff8a80'); sfx('warn'); if (!high) yield* blink(b.x, F() - 330); else yield* blink(b.x, hov); yield* wait(1.1 / b.k); sfx('zap'); yield* wait(1.0); }
      yield* dashLane(); b.pose = 0; b.dizzy = 1.5; yield* wait(1.5); b.dizzy = 0;
    }
    for (;;) {
      const f = b.hp / b.max, ph = f > 0.75 ? 1 : f > 0.5 ? 2 : f > 0.25 ? 3 : 4;
      if (ph !== phase) {
        phase = ph; setGrav(1); hshots = []; hzones = []; b.hurtT = 1.2; addFlash(0.5); sfx('boom'); say('PHASE ' + ph + (ph === 3 ? ': HE IS HUGE!' : ph === 4 ? ': EVERYTHING AT ONCE!' : ''), '#3dff5a'); yield* wait(1.2);
        if (ph === 3) { yield* blink(home, F()); let t = 0; while (t < 0.5) { t += BDT; b.scale = lerp(1, 1.45, t / 0.5); yield; } } else { b.scale = 1; yield* blink(home, hov); }
      }
      face(b);
      if (ph === 1) yield* p1(); else if (ph === 2) yield* p2(); else if (ph === 3) yield* p3(); else yield* p4();
    }
  }
];

/* ---------------- running the fight ---------------- */
function startBoss() {
  const i = L.idx, def = BOSSES[i];
  L.bossOn = true;
  AR = { x0: L.arenaX + 16, x1: L.arenaX + ARENA_W * T - 16, floor: L.floorY, cx: L.arenaX + ARENA_W * T / 2 };
  const hp = Math.round(def.hp * (L.hard ? 1.5 : 1));
  boss = { idx: i, def, w: BOSS_BOX[i][0], h: BOSS_BOX[i][1], hp, max: hp, k: (1 + i * 0.012) * (L.hard ? 1.25 : 1), megaCD: 0, t: 0 };
  resetBoss(); boss.intro = 2.6; music('boss'); sfx('warn');
  hshots = []; hzones = [];
  P.spawn = { x: L.arenaX + 1.5 * T, y: L.floorY - 58 };
}
function resetBoss() {
  const b = boss;
  Object.assign(b, { x: AR.x1 - 140, y: AR.floor, face: -1, pose: 0, inv: 0, guard: 0, blockT: 0, vuln: true, contact: true, scale: 1, alpha: 1, hidden: false, dizzy: 0, icon: -1, line: false, hurtT: 0, lava: 0, dead: false, deadT: 0, msg: '', msgT: 0 });
  b.script = SCRIPTS[b.idx](b); BDT = 0; b.script.next();
}
// After a retry (normal mode): the first three bosses keep every hit you landed. Later ones get a little health
// back on the first two retries only (round 2: was 15% every time, which could stall a young player for good).
// From the third retry on the Game Master helps: one more heart each try (up to three) and the boss slows a little.
function bossRetry() {
  const b = boss; if (!b || b.dead) return;
  b.tries = (b.tries || 0) + 1;
  if (L.hard) { b.hp = b.max; b.spots = undefined; b.shield = undefined; }
  else {
    b.hp = Math.min(b.max, b.hp + (b.idx < 3 || b.tries > 2 ? 0 : Math.round(b.max * 0.08)));
    if (b.spots) { let left = b.hp; for (let i = 2; i >= 0; i--) { b.spots[i].hp = Math.min(8, left); left -= b.spots[i].hp; } b.spot = b.spots.findIndex(s => s.hp > 0); }
    if (b.tries > 2 && b.tries <= 6) b.k *= 0.95;
  }
  resetBoss(); b.intro = 1.6; P.x = P.spawn.x; P.y = P.spawn.y;
  if (!L.hard && b.tries > 2) { const extra = Math.min(3, b.tries - 2); P.hp = P.maxHp = maxHearts() + extra; b.msg = 'Uncle Courtnee sent ' + (extra > 1 ? extra + ' extra hearts' : 'an extra heart') + '. You can do it!'; b.msgT = 4.5; b.msgCol = '#ffd84a'; }
}
function bossRect() {
  const b = boss, w = b.w * b.scale, h = b.h * b.scale;
  if (b.spots) { const s = b.spots[b.spot]; return { x: b.x + s.dx - 44, y: b.y + s.dy - 44, w: 88, h: 88 }; }
  return { x: b.x - w / 2, y: b.y - h, w, h };
}
// something of Caleb's touched the boss. Returns true if it connected (so a shot is used up).
function bossHit(dmg, x, y, r, kind) {
  const b = boss; if (!b || b.dead || b.hidden || b.intro > 0) return false;
  const bx = bossRect();
  if (!(x + r > bx.x && x - r < bx.x + bx.w && y + r > bx.y && y - r < bx.y + bx.h)) return false;
  if (b.inv > 0) return true;
  if (!b.vuln) { sfx('clang'); b.inv = 0.2; puff(x, y, 5, '#fff', 120, 4); return true; }
  // polish round: far-away shots were too strong. From boss 4 on, a shot that lands makes the boss put up a
  // glowing guard for a few seconds: shots bounce off it, jumping on him, dashing and punching still work.
  const ranged = kind === 'aura' || kind === 'fire' || kind === 'ice' || kind === 'wave' || kind === 'line', gt = BOSS_GUARD[b.idx];
  if (ranged && b.guard > 0) { sfx('clang'); b.inv = 0.15; puff(x, y, 6, ['#fff', '#9fe8ff'], 150, 4); if (!(b.blockT > 0)) { floatText('Blocked!', b.x, bx.y - 10, '#9fe8ff'); b.blockT = 0.6; } return true; }
  if (ranged && gt && dmg >= 3) dmg -= 1;
  if (b.shield > 0 && (kind === 'stomp' || (x - b.x) * b.face > -12)) {
    b.shield -= dmg >= 3 ? 2 : 1; b.inv = 0.3; sfx('clang'); puff(x, y, 8, ['#fff', '#ffd84a'], 180, 5);
    if (b.shield <= 0) { b.shield = 0; b.hurtT = 1.2; b.k *= 1.2; say('His shield is broken! Now hit him!', '#ffeb3b'); sfx('boom'); addShake(8); puff(b.x, b.y - 60, 24, ['#b71c1c', '#9e9e9e'], 260, 8); }
    else floatText('Shield ' + b.shield, b.x, b.y - b.h - 16, '#ffd84a');
    return true;
  }
  if (b.spots) { const s = b.spots[b.spot]; dmg = Math.min(dmg, s.hp); s.hp -= dmg; if (s.hp <= 0 && b.spot < 2) { b.spot++; b.k *= 1.1; say('Crystal smashed! Now the ' + b.spots[b.spot].n + '!', '#80deea'); addShake(8); sfx('boom'); puff(x, y, 24, ['#80deea', '#fff'], 280, 7); } }
  if (ranged && gt && !(b.shield > 0)) { b.guard = gt; if (!b.guardSaid) { b.guardSaid = true; say('Guard up! Shots bounce off. Jump on him, or wait for the glow to fade.', '#9fe8ff'); b.msgT = 3.5; } }
  b.hp -= dmg; b.inv = 0.55; b.hurtT = Math.max(b.hurtT, 0.3); sfx('bosshit'); addShake(4);
  puff(x, y, 10, ['#fff', '#ffd84a'], 200, 6); floatText('-' + dmg, b.x + rnd(-20, 20), bx.y - 8, '#ffeb3b');
  if (b.hp <= 0) bossDie();
  return true;
}
function bossDie() {
  const b = boss; b.hp = 0; b.dead = true; b.deadT = 0; b.hidden = false; b.scale = 1; b.alpha = 1; b.lava = 0; b.icon = -1; b.line = false; b.dizzy = 0;
  if (b.y < AR.floor - 4) b.fall = true;
  hshots = []; hzones = []; bossPlats = []; setGravQuiet(); music(null); sfx('boom'); addShake(12); addFlash(0.7);
  L.bossDone = true;
}
function setGravQuiet() { if (P.gdir !== 1) { P.gdir = 1; P.vy = 0; P.onGround = false; } }
function updBoss(dt) {
  const b = boss; if (!b) return;
  b.t += dt; if (b.msgT > 0) b.msgT -= dt;
  if (b.dead) {
    b.deadT += dt; if (b.y < AR.floor) b.y = Math.min(AR.floor, b.y + 500 * dt);
    if (b.deadT < 1.6 && Math.random() < 0.4) { puff(b.x + rnd(-60, 60), b.y - rnd(10, b.h), 6, ['#fff', '#ffd84a', '#ff8a3c'], 220, 7); if (Math.random() < 0.25) dropStars(b.x + rnd(-40, 40), b.y - 60, 1); }
    if (b.deadT > 0.8 && !b.paid) { b.paid = true; const n = Math.round((30 + b.idx * 8) * (1 + mods.rich)); gainStars(n); floatText('+' + n + ' stars!', b.x, b.y - b.h - 30, '#ffe66b'); P.state = 'win'; P.winT = 0; sfx('win'); }
    if (b.deadT > 3.4 && !b.sent) { b.sent = true; levelComplete(); }
    return;
  }
  if (b.intro > 0) { b.intro -= dt; return; }
  if (P.state === 'dead') return;
  BDT = dt; b.script.next();
  if (b.guard > 0) b.guard -= dt; if (b.blockT > 0) b.blockT -= dt;
  if (b.inv > 0) b.inv -= dt; if (b.hurtT > 0) b.hurtT -= dt; if (b.megaCD > 0) b.megaCD -= dt;
  if (b.lava > 0 && P.y + P.h > AR.floor - b.lava + 8 && P.megaT <= 0) { hurtPlayer(1, px()); if (P.state !== 'dead') { P.vy = -640; P.onGround = false; P.air = 0; } }
  if (b.hidden) return;
  const r = bossRect();
  if (overlap(P, r)) {
    const cx = px(), cy = py(), gd = P.gdir;
    if (P.state === 'dash') { if (P.dashHit !== b) { P.dashHit = b; bossHit(1 + mods.dmg + mods.dashdmg + mods.pdmg, cx, cy, 30, 'dash'); } }
    else if (P.megaT > 0) { if (b.megaCD <= 0) { b.megaCD = 0.6; bossHit(2 + mods.dmg + mods.pdmg, cx, cy, 60, 'mega'); } }
    else if (P.state === 'dive') { bossHit(2 + (upLv(2) >= 5 ? 1 : 0) + mods.dmg + mods.pdmg, cx, cy, 40, 'stomp'); P.state = 'normal'; P.vy = -480; P.sprung = true; P.air = 0; P.inv = Math.max(P.inv, 0.4); }
    else if (P.vy * gd > 60 && (gd > 0 ? P.y + P.h - r.y < 34 + P.vy * dt : r.y + r.h - P.y < 34 - P.vy * dt)) { bossHit(1 + mods.stomp + mods.dmg, cx, gd > 0 ? r.y + 4 : r.y + r.h - 4, 30, 'stomp'); P.vy = -(inp.jump ? 640 : 500) * gd; P.sprung = true; P.air = 0; P.airDash = false; P.inv = Math.max(P.inv, 0.25); }
    else if (b.spots && P.vy * gd < -40 && b.megaCD <= 0) { b.megaCD = 0.5; bossHit(1 + mods.dmg, cx, P.y, 30, 'bump'); P.vy = 120 * gd; }   // head-butt a crystal from below
    else if (b.contact && b.inv <= 0.3) hurtPlayer(1, b.x);
  }
}
function drawBoss() {
  const b = boss; if (!b) return;
  if (b.lava > 0) { const y = AR.floor - b.lava; drawZone({ x: L.arenaX, y, w: ARENA_W * T, h: b.lava + 100, kind: 'lavaflood', warn: 0, life: 1, t: b.t }); }
  if (b.hidden) return;
  const n = String(b.idx + 1).padStart(2, '0'), pose = b.dead ? 5 : b.hurtT > 0 ? 4 : b.pose, im = IMG['boss/' + n + '-' + pose] || IMG['boss/' + n + '-0'];
  const k = b.def.h / BOSS_IH[b.idx] * b.scale, h = im ? im.naturalHeight * k : b.def.h * b.scale;
  let a = b.alpha; if (!b.dead && b.inv > 0.25 && Math.floor(b.t * 20) % 2 && !REDUCED) a *= 0.55;
  if (b.intro > 0) a *= clamp(1.2 - b.intro / 2.6 + 0.4, 0.4, 1);
  const wob = b.dead ? 0 : (b.pose === 0 ? Math.sin(b.t * 3) * 2 : 0);
  spr(im, b.x + (b.dead ? 0 : (b.hurtT > 0 && !REDUCED ? rnd(-3, 3) : 0)), b.y + 6 + wob, h, { flip: b.face > 0, alpha: a, color: '#5e2a84', aspect: b.w / b.h });
  if (b.spots && !b.dead) {
    b.spots.forEach((s, i) => { const x = b.x + s.dx, y = b.y + s.dy; if (i < b.spot) { ctx.fillStyle = 'rgba(30,30,30,.75)'; ctx.beginPath(); ctx.arc(x, y, 22, 0, 6.3); ctx.fill(); } else if (i === b.spot) { ctx.strokeStyle = 'rgba(128,222,234,' + (0.6 + 0.4 * Math.sin(b.t * 8)) + ')'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 34 + 4 * Math.sin(b.t * 8), 0, 6.3); ctx.stroke(); txt('HIT', x, y - 52, 16, '#80deea', 'center'); } });
  }
  if (b.guard > 0 && !b.dead) { const r = bossRect(), gx = r.x + r.w / 2, gy = r.y + r.h / 2, R = Math.max(r.w, r.h) * 0.62 + 10, f = Math.min(1, b.guard / 0.6); ctx.save(); ctx.globalAlpha = 0.36 * f; ctx.fillStyle = '#9fe8ff'; ctx.beginPath(); ctx.arc(gx, gy, R, 0, 6.3); ctx.fill(); ctx.globalAlpha = (0.6 + (REDUCED ? 0 : 0.3 * Math.sin(b.t * 10))) * f; ctx.strokeStyle = '#e8fbff'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(gx, gy, R, 0, 6.3); ctx.stroke(); ctx.restore(); }
  if (b.dizzy > 0) for (let i = 0; i < 3; i++) { const an = b.t * 6 + i * 2.1; spr('item/star', b.x + Math.cos(an) * 34, b.y - b.h * b.scale - 6 + Math.sin(an) * 8, 18, { color: '#ffd84a', aspect: 1 }); }
  if (b.icon >= 0 && !b.dead) { const y = b.y - b.h * b.scale - 22; ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.arc(b.x, y - 18, 24, 0, 6.3); ctx.fill(); spr('orb/' + b.icon, b.x, y, 36, { color: POWERS[b.icon].color, aspect: 1 }); }
  if (b.line) { ctx.strokeStyle = '#14101e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(b.x + b.face * 40, b.y - b.h * 0.6); ctx.lineTo(px(), py()); ctx.stroke(); ctx.strokeStyle = '#ce93d8'; ctx.lineWidth = 2.5; ctx.setLineDash([10, 8]); ctx.stroke(); ctx.setLineDash([]); }
  if (DEBUG && window.BOXES) { const r = bossRect(); ctx.strokeStyle = '#f0f'; ctx.lineWidth = 1; ctx.strokeRect(r.x, r.y, r.w, r.h); }
}

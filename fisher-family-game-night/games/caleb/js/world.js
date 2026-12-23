// Caleb's Power Quest - the level: building it from chunks, tiles, pickups, enemies, hostile shots, drawing.
'use strict';

let L = null;                       // the level being played
const cam = { x: 0, y: 0 };
let hshots = [], hzones = [], pshots = [], bossPlats = [];
const ARENA_W = 26;

const ETYPES = {
  corn:    { spr: 'corn',   beh: 'walk',   w: 32, h: 44, hp: 1, spd: 48,  dh: 58 },
  crow:    { spr: 'crow',   beh: 'hop',    w: 36, h: 32, hp: 1, spd: 80,  dh: 50 },
  hay:     { spr: 'hay',    beh: 'roll',   w: 44, h: 40, hp: 2, spd: 95,  dh: 50 },
  robot:   { spr: 'robot',  beh: 'walk',   w: 32, h: 46, hp: 1, spd: 62,  dh: 60 },
  drone:   { spr: 'drone',  beh: 'fly',    w: 44, h: 30, hp: 1, spd: 55,  dh: 46 },
  can:     { spr: 'can',    beh: 'shoot',  w: 30, h: 46, hp: 1, spd: 40,  dh: 58, shot: 'paint' },
  golem:   { spr: 'golem',  beh: 'walk',   w: 40, h: 46, hp: 2, spd: 36,  dh: 58 },
  ninja:   { spr: 'ninja',  beh: 'fly',    w: 38, h: 38, hp: 1, spd: 75,  dh: 52 },
  ninja2:  { spr: 'ninja',  beh: 'hover',  w: 38, h: 38, hp: 1, spd: 0,   dh: 52, shot: 'star4' },
  armor:   { spr: 'armor',  beh: 'walk',   w: 34, h: 46, hp: 2, spd: 55,  dh: 58 },
  blob:    { spr: 'blob',   beh: 'leap',   w: 36, h: 28, hp: 1, spd: 0,   dh: 40 },
  armor2:  { spr: 'armor',  beh: 'charge', w: 34, h: 46, hp: 2, spd: 50,  dh: 58 },
  glitch:  { spr: 'glitch', beh: 'blink',  w: 38, h: 40, hp: 1, spd: 60,  dh: 52 },
  jelly:   { spr: 'jelly',  beh: 'fly',    w: 38, h: 40, hp: 1, spd: 45,  dh: 54 },
  glitch2: { spr: 'glitch', beh: 'shoot',  w: 38, h: 40, hp: 2, spd: 35,  dh: 52, shot: 'pixel' }
};

function chunkRows(name) { const r = CHUNKS[name], w = Math.max.apply(null, r.map(s => s.length)); return r.map(s => s.padEnd(w)); }

function buildLevel(idx, opts) {
  opts = opts || {};
  const def = LEVELS[idx], world = Math.floor(idx / 3), W = WORLDS[world], sv = lvSave(idx);
  const g = []; for (let y = 0; y < ROWS; y++) g.push([]);
  const lv = { idx, world, W, def, g, items: [], enemies: [], movers: [], anchors: [], flags: [], springs: [], boosts: [], loops: [], w: 0, hint: null,
    bossOn: false, bossDone: false, time: 0, starsGot: 0, hard: !!save.hard, rush: !!opts.rush, grav: W.grav };
  let x0 = 0, badgeN = 0;
  function add(entry) {
    const name = entry.replace(/[*+]/g, ''), live = entry.indexOf('*') >= 0, chest = entry.indexOf('+') >= 0;
    const rows = chunkRows(name), top = ROWS - rows.length, w = rows[0].length;
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < w; x++) g[y][x0 + x] = ' ';
    for (let r = 0; r < rows.length; r++) for (let x = 0; x < w; x++) {
      let c = rows[r][x]; const tx = x0 + x, ty = top + r, px = tx * T + T / 2, py = ty * T + T / 2;
      if (c === ' ') continue;
      if (c >= '1' && c <= '3') {
        if (rows[r][x - 1] === '^' || rows[r][x + 1] === '^') g[ty][tx] = '^';
        if (!opts.rush) spawnEnemy(lv, W.enemies[+c - 1], px, (ty + 1) * T, g[ty][tx] === '^');
        continue;
      }
      switch (c) {
        case '#': case '=': case 'B': case 'W': case '^': case '?': g[ty][tx] = c; break;
        case 'o': lv.items.push({ type: 'star', x: px, y: py }); break;
        case '*': if (live) { const k = badgeN++; if (!sv.badges[k]) lv.items.push({ type: 'badge', x: px, y: py, k }); } else lv.items.push({ type: 'star', x: px, y: py }); break;
        case 'C': if (chest) lv.items.push({ type: 'chest', x: px, y: (ty + 1) * T - 22 }); else lv.items.push({ type: 'star', x: px, y: py }); break;
        case 'P': if (def.orb !== undefined && !save.powers[def.orb]) lv.items.push({ type: 'orb', x: px, y: py - 10, k: def.orb }); else lv.items.push({ type: 'star', x: px, y: py }); break;
        case 'H': lv.items.push({ type: 'heart', x: px, y: py }); break;
        case 'F': lv.flags.push({ x: px, y: (ty + 1) * T, on: false, n: lv.flags.length }); break;
        case 'S': lv.springs.push({ x: tx * T, y: ty * T, t: 0 }); break;
        case '>': lv.boosts.push({ x: tx * T, y: ty * T }); break;
        case 'G': lv.anchors.push({ x: px, y: py }); break;
        case 'M': lv.movers.push({ bx: px - 72, by: ty * T + 8, ax: 3.5 * T, ay: 0, ph: lv.movers.length * Math.PI, x: px - 72, y: ty * T + 8, w: 144, h: 16, dx: 0, dy: 0 }); break;
        case 'V': lv.movers.push({ bx: px - 72, by: ty * T - 30, ax: 0, ay: 2.2 * T, ph: lv.movers.length * 1.7, x: px - 72, y: ty * T - 30, w: 144, h: 16, dx: 0, dy: 0 }); break;
        case 'O': {
          const lp = { cx: px, gy: (ty + 1) * T, R: 112 }; lv.loops.push(lp);
          for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; lv.items.push({ type: 'star', x: lp.cx + Math.sin(a) * (lp.R - 34), y: lp.gy - lp.R + Math.cos(a) * (lp.R - 34) }); }
          break;
        }
      }
    }
    x0 += w;
  }
  if (!opts.rush) def.chunks.forEach(add); else add('F');
  lv.arenaX = x0 * T; add(def.arena);
  for (let k = 0; k < 2; k++) { for (let y = 0; y < ROWS; y++) g[y][x0] = '#'; x0++; }
  lv.w = x0; lv.badgeN = badgeN;
  lv.floorY = (ROWS - 2) * T;
  lv.enemies = lv.enemies.filter(e => e.x > 9 * T);   // round 2: no enemy on top of the starting spot (worlds 2-5 began with one a step away)
  return lv;
}
function spawnEnemy(lv, kind, px, bottom, inLava) {
  const t = ETYPES[kind]; if (!t) return;
  const fly = t.beh === 'fly' || t.beh === 'hover';
  const e = { kind, t, x: px - t.w / 2, y: bottom - t.h - (fly ? 60 : 0), w: t.w, h: t.h, vx: 0, vy: 0, hp: t.hp + (save.hard ? 1 : 0), face: -1, tm: Math.random() * 3, frozen: 0, dead: false, hx: px, hy: bottom - t.h - (fly ? 60 : 0), cool: 1 + Math.random() * 2, inLava: !!inLava };
  if (t.beh === 'leap') { e.hy = bottom - 10; e.y = e.hy; }
  lv.enemies.push(e);
}

/* ---------------- tiles ---------------- */
function tileAt(tx, ty) { if (ty < 0 || ty >= ROWS || tx < 0 || tx >= L.w) return ' '; return L.g[ty][tx] || ' '; }
function isSolidCh(c) { return c === '#' || c === 'B' || c === 'W' || c === '?' || c === 'q' || c === '^'; }
function solid(tx, ty) {
  if (tx < 0 || tx >= L.w) return true;
  if (ty < 0 || ty >= ROWS) return false;
  return isSolidCh(L.g[ty][tx]);
}
function solidPx(x, y) { return solid(Math.floor(x / T), Math.floor(y / T)); }
function moveBody(e, dt) {
  e.hitL = e.hitR = e.hitD = e.hitU = false;
  let nx = e.x + e.vx * dt;
  const y0 = Math.floor((e.y + 1) / T), y1 = Math.floor((e.y + e.h - 1) / T);
  if (e.vx > 0) { const tx = Math.floor((nx + e.w) / T); for (let ty = y0; ty <= y1; ty++) if (solid(tx, ty)) { nx = tx * T - e.w - 0.01; e.hitR = true; e.wallTX = tx; e.wallTY = ty; break; } }
  else if (e.vx < 0) { const tx = Math.floor(nx / T); for (let ty = y0; ty <= y1; ty++) if (solid(tx, ty)) { nx = (tx + 1) * T + 0.01; e.hitL = true; e.wallTX = tx; e.wallTY = ty; break; } }
  e.x = nx;
  let ny = e.y + e.vy * dt;
  const x0 = Math.floor((e.x + 1) / T), x1 = Math.floor((e.x + e.w - 1) / T);
  if (e.vy > 0) {
    const ty = Math.floor((ny + e.h) / T), pb = e.y + e.h;
    for (let tx = x0; tx <= x1; tx++) if (solid(tx, ty) || (tileAt(tx, ty) === '=' && !e.drop && pb <= ty * T + 0.5)) { ny = ty * T - e.h; e.hitD = true; break; }
  } else if (e.vy < 0) {
    const ty = Math.floor(ny / T);
    for (let tx = x0; tx <= x1; tx++) if (solid(tx, ty)) { ny = (ty + 1) * T + 0.01; e.hitU = true; e.bumpX = tx; e.bumpY = ty; break; }
  }
  e.y = ny;
}
function boxFree(x, y, w, h) {
  for (let ty = Math.floor(y / T); ty <= Math.floor((y + h - 1) / T); ty++) for (let tx = Math.floor(x / T); tx <= Math.floor((x + w - 1) / T); tx++) if (solid(tx, ty)) return false;
  return true;
}
// break a crate / cracked wall / open a surprise crate. strong = Mega, dive punch, strong dash.
function hitTile(tx, ty, strong) {
  const c = tileAt(tx, ty), px = tx * T + 24, py = ty * T + 24;
  if (c === 'B' || (c === 'W' && strong)) {
    L.g[ty][tx] = ' '; puff(px, py, 10, c === 'B' ? ['#c98a3c', '#8a5a22'] : ['#999', '#666'], 200, 7); sfx('crash');
    if (c === 'B' && Math.random() < 0.3) dropStars(px, py, 1);
    return true;
  }
  if (c === 'W' && !strong) { if (!L.wTip || L.wTip < L.time - 3) { floatText('Needs a stronger hit!', px, py - 30, '#ffd84a'); L.wTip = L.time; sfx('clang'); } return false; }
  if (c === '?') {
    L.g[ty][tx] = 'q'; sfx('power'); puff(px, py, 12, ['#ffd84a', '#fff'], 180, 5);
    if (Math.random() < 0.25 + mods.hearts && P.hp < P.maxHp) L.items.push({ type: 'heart', x: px, y: py - T, vy: -200 }); else dropStars(px, py - 30, 5);
    return true;
  }
  return false;
}
function hitTilesIn(x, y, w, h, strong) {
  let n = 0;
  for (let ty = Math.floor(y / T); ty <= Math.floor((y + h) / T); ty++) for (let tx = Math.floor(x / T); tx <= Math.floor((x + w) / T); tx++) if (hitTile(tx, ty, strong)) n++;
  return n;
}
function dropStars(x, y, n) { for (let i = 0; i < n; i++) L.items.push({ type: 'star', x: x + rnd(-14, 14), y: y, vx: rnd(-90, 90), vy: rnd(-320, -160), loose: 0.35 }); }
function overlap(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }

/* ---------------- enemies ---------------- */
function updEnemies(dt) {
  const pcx = P.x + P.w / 2, pcy = P.y + P.h / 2;
  for (const e of L.enemies) {
    if (e.dead) continue;
    if (Math.abs(e.x - pcx) > VW * 0.9 + 200) continue;        // asleep far off screen
    if (e.frozen > 0) { e.frozen -= dt; if (e.frozen <= 0) puff(e.x + e.w / 2, e.y + e.h / 2, 8, '#bfe9ff', 120, 5); continue; }
    if (e.stun > 0) { e.stun -= dt; continue; }
    const t = e.t, spd = t.spd * (L.hard ? 1.3 : 1); e.tm += dt; e.cool -= dt;
    const dx = pcx - (e.x + e.w / 2), dy = pcy - (e.y + e.h / 2), near = Math.abs(dx) < 340 && Math.abs(dy) < 130;
    switch (t.beh) {
      case 'walk': case 'roll': case 'charge': case 'blink': case 'shoot': {
        let v = spd;
        if (t.beh === 'roll' && near) { e.face = sign(dx) || e.face; v = spd * 1.9; }
        if (t.beh === 'charge' && near && Math.abs(dy) < 50) { e.face = sign(dx) || e.face; v = spd * 3; }
        if (t.beh === 'shoot' && near) { v = 0; e.face = sign(dx) || e.face; if (e.cool <= 0) { e.cool = 2.4; hshot({ x: e.x + e.w / 2 + e.face * 18, y: e.y + 16, vx: e.face * 190, vy: 0, r: 9, kind: t.shot, life: 3 }); sfx('fire'); } }
        if (t.beh === 'blink' && e.cool <= 0 && near) { e.cool = 3.2; const nx = e.x + sign(dx) * 96; if (boxFree(nx, e.y, e.w, e.h) && solidPx(nx + e.w / 2, e.y + e.h + 6)) { puff(e.x + e.w / 2, e.y + e.h / 2, 8, ['#ff3df0', '#3dffe0'], 140, 5); e.x = nx; puff(e.x + e.w / 2, e.y + e.h / 2, 8, ['#ff3df0', '#3dffe0'], 140, 5); } }
        e.vx = e.face * v; e.vy += 1700 * dt;
        moveBody(e, dt);
        if (e.hitD) e.vy = 0;
        if (e.hitL) e.face = 1; else if (e.hitR) e.face = -1;
        else if (e.hitD && t.beh !== 'roll') {              // turn round at ledges
          const fx = e.face > 0 ? e.x + e.w + 4 : e.x - 4, c = tileAt(Math.floor(fx / T), Math.floor((e.y + e.h + 6) / T));
          if (!(isSolidCh(c) || c === '=') || c === '^') e.face = -e.face;
        }
        break;
      }
      case 'hop':
        e.vy += 1500 * dt;
        if (e.grounded && e.cool <= 0) { e.cool = rnd(0.9, 1.6); if (near) e.face = sign(dx) || e.face; e.vy = -430; e.vx = e.face * spd * 1.6; }
        if (e.grounded) e.vx = 0;
        moveBody(e, dt); e.grounded = e.hitD; if (e.hitD) e.vy = 0; if (e.hitL) e.face = 1; if (e.hitR) e.face = -1;
        break;
      case 'fly': {
        const tx = near ? clamp(pcx, e.hx - 190, e.hx + 190) : e.hx + Math.sin(e.tm * 0.8) * 90;
        const nx = e.x + clamp(tx - (e.x + e.w / 2), -spd * dt, spd * dt);
        if (boxFree(nx, e.y, e.w, e.h)) e.x = nx;
        e.y = e.hy + Math.sin(e.tm * 2.2) * 22; e.face = sign(dx) || e.face;
        break;
      }
      case 'hover':
        e.y = e.hy + Math.sin(e.tm * 1.8) * 16; e.face = sign(dx) || e.face;
        if (near && e.cool <= 0) { e.cool = 2.6; const d = Math.hypot(dx, dy) || 1; hshot({ x: e.x + e.w / 2, y: e.y + e.h / 2, vx: dx / d * 200, vy: dy / d * 200, r: 9, kind: t.shot, life: 3, ghost: true }); sfx('ice'); }
        break;
      case 'leap':
        if (e.air) { e.vy += 1300 * dt; e.y += e.vy * dt; if (e.y >= e.hy) { e.y = e.hy; e.air = false; e.cool = rnd(1.4, 2.4); puff(e.x + e.w / 2, e.hy, 6, ['#ff9a1a', '#ffd84a'], 150, 6); } }
        else if (e.cool <= 0) { e.air = true; e.vy = -720; }
        break;
    }
    if (e.y > LEVEL_H + 200) e.dead = true;
  }
}
function hurtEnemy(e, dmg, fx) {
  if (e.dead) return false;
  e.hp -= dmg; e.frozen = 0;
  const cx = e.x + e.w / 2, cy = e.y + e.h / 2;
  if (e.hp <= 0) {
    e.dead = true; puff(cx, cy, 14, ['#fff', '#ffd84a', '#ff8a3c'], 220, 6); sfx('stomp');
    dropStars(cx, cy, 1 + mods.loot);
    if (Math.random() < 0.07 + mods.hearts) L.items.push({ type: 'heart', x: cx, y: cy, vy: -220 });
  } else { e.stun = 0.25; e.vx = 0; puff(cx, cy, 6, '#fff', 150, 5); sfx('stomp'); if (fx) e.face = sign(cx - fx) || e.face; }
  return true;
}

/* ---------------- hostile shots and danger zones (enemies and bosses share these) ---------------- */
function hshot(o) { const s = Object.assign({ vx: 0, vy: 0, g: 0, r: 10, life: 4, dmg: 1, rot: 0, spin: 0, bounce: 0 }, o); hshots.push(s); return s; }
function hzone(o) { const z = Object.assign({ warn: 0, life: 1, dmg: 1, vx: 0, vy: 0, t: 0 }, o); hzones.push(z); return z; }
function lob(kind, x, y, tx, ty, time, o) { const g = 1400; return hshot(Object.assign({ x, y, vx: (tx - x) / time, vy: (ty - y) / time - 0.5 * g * time, g, kind, r: 14, life: time + 1.5, spin: 6 }, o)); }
function updHostile(dt) {
  const pcx = P.x + P.w / 2, pcy = P.y + P.h / 2;
  for (const s of hshots) {
    s.life -= dt; s.vy += s.g * dt; s.rot += s.spin * dt;
    if (s.home) { const d = Math.hypot(pcx - s.x, pcy - s.y) || 1, sp = Math.hypot(s.vx, s.vy) || 1, k = Math.min(1, s.home * dt); s.vx = lerp(s.vx / sp, (pcx - s.x) / d, k) * sp; s.vy = lerp(s.vy / sp, (pcy - s.y) / d, k) * sp; s.rot = Math.atan2(s.vy, s.vx); }
    s.x += s.vx * dt; s.y += s.vy * dt;
    if (!s.ghost && solidPx(s.x, s.y + (s.vy > 0 ? s.r * 0.7 : 0))) {
      if (s.bounce > 0 && s.vy > 0) { s.bounce--; s.y -= 4; s.vy = -Math.abs(s.vy) * 0.7; if (s.roll) s.vy = -160; }
      else if (s.roll && s.vy > 0) { s.y = Math.floor((s.y + s.r * 0.7) / T) * T - s.r * 0.7 - 0.5; s.vy = 0; }
      else { s.life = 0; if (s.onLand) s.onLand(s); else puff(s.x, s.y, 6, s.col || '#ffb347', 150, 5); }
    }
    if (s.life > 0 && !P.safe && Math.abs(s.x - pcx) < s.r + P.w / 2 - 3 && Math.abs(s.y - pcy) < s.r + P.h / 2 - 3) {
      if (hurtPlayer(s.dmg, s.x) !== false && !s.keep) s.life = 0;
    }
  }
  hshots = hshots.filter(s => s.life > 0 && s.x > cam.x - 300 && s.x < cam.x + VW + 300 && s.y < LEVEL_H + 300 && s.y > -700);
  for (const z of hzones) {
    z.t += dt;
    if (z.warn > 0) { z.warn -= dt; if (z.warn <= 0 && z.onStart) z.onStart(z); continue; }
    z.life -= dt; z.x += z.vx * dt; z.y += z.vy * dt;
    if (z.tick) z.tick(z, dt);
    if (z.dmg && pcx + P.w / 2 - 4 > z.x && pcx - P.w / 2 + 4 < z.x + z.w && P.y + P.h - 2 > z.y && P.y + 2 < z.y + z.h) hurtPlayer(z.dmg, z.x + z.w / 2);
    if (z.effect === 'slip' && pcx > z.x && pcx < z.x + z.w && P.onGround && Math.abs(P.y + P.h - (z.y + z.h)) < 8) P.slip = 0.3;
  }
  hzones = hzones.filter(z => z.life > 0);
}
function drawShot(s) {
  const r = s.r;
  ctx.save(); ctx.translate(s.x, s.y);
  switch (s.kind) {
    case 'pumpkin': ctx.rotate(s.rot); ctx.fillStyle = '#f5821f'; ctx.strokeStyle = '#3a1b05'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.85, 0, 0, 6.3); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, 0, r * 0.45, r * 0.85, 0, 0, 6.3); ctx.stroke(); ctx.fillStyle = '#3d7a22'; ctx.fillRect(-2, -r - 4, 4, 6); break;
    case 'hay': ctx.rotate(s.rot); ctx.fillStyle = '#e8b53a'; ctx.strokeStyle = '#5a3d0a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.3); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, 4.5); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, r * 0.25, 1, 5); ctx.stroke(); break;
    case 'egg': ctx.fillStyle = '#fff8e6'; ctx.strokeStyle = '#222'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.8, r, 0, 0, 6.3); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#8a5ad0'; ctx.beginPath(); ctx.moveTo(-r * 0.7, 0); ctx.lineTo(-r * 0.3, -4); ctx.lineTo(0, 2); ctx.lineTo(r * 0.3, -4); ctx.lineTo(r * 0.7, 0); ctx.stroke(); break;
    case 'crow': { const im = IMG['enemy/crow']; if (im) { ctx.restore(); spr(im, s.x, s.y + r, r * 2.6, { flip: s.vx > 0 }); return; } ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.3); ctx.fill(); break; }
    case 'crate': ctx.rotate(s.rot); ctx.fillStyle = '#c98a3c'; ctx.strokeStyle = '#3a2408'; ctx.lineWidth = 3; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.strokeRect(-r, -r, r * 2, r * 2); ctx.beginPath(); ctx.moveTo(-r, -r); ctx.lineTo(r, r); ctx.stroke(); break;
    case 'ring': ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 6; ctx.shadowColor = '#ffb300'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.55, r, 0, 0, 6.3); ctx.stroke(); break;
    case 'rock': case 'asteroid': ctx.rotate(s.rot); ctx.fillStyle = s.kind === 'rock' ? '#8d8d86' : '#7b6a9a'; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, rr2 = r * (0.8 + 0.25 * Math.sin(i * 2.3)); ctx.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.arc(-r * 0.2, r * 0.1, r * 0.22, 0, 6.3); ctx.fill(); break;
    case 'missile': ctx.rotate(s.rot); ctx.fillStyle = '#d9d9d9'; ctx.strokeStyle = '#222'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(r * 1.3, 0); ctx.lineTo(r * 0.3, -r * 0.5); ctx.lineTo(-r, -r * 0.5); ctx.lineTo(-r, r * 0.5); ctx.lineTo(r * 0.3, r * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e53935'; ctx.fillRect(r * 0.2, -r * 0.5, r * 0.4, r); ctx.fillStyle = '#ffb300'; ctx.beginPath(); ctx.moveTo(-r, -3); ctx.lineTo(-r - 8 - Math.random() * 6, 0); ctx.lineTo(-r, 3); ctx.fill(); break;
    case 'fist': ctx.scale(s.vx < 0 ? -1 : 1, 1); if (s.vy > 200) ctx.rotate(1.57); ctx.fillStyle = s.col || '#8d8d86'; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 3; rr(-r, -r * 0.8, r * 2, r * 1.6, 8); ctx.fill(); ctx.stroke(); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(r * 0.2, -r * 0.4 + i * r * 0.4); ctx.lineTo(r, -r * 0.4 + i * r * 0.4); ctx.stroke(); } break;
    case 'pixel': ctx.fillStyle = (Math.floor(s.rot * 3) % 2) ? '#ff3df0' : '#3dff5a'; ctx.strokeStyle = '#120818'; ctx.lineWidth = 2.5; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.strokeRect(-r, -r, r * 2, r * 2); break;
    case 'paint': ctx.fillStyle = '#9be21a'; ctx.strokeStyle = '#2a4a05'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.3); ctx.fill(); ctx.stroke(); break;
    case 'star4': ctx.rotate(s.rot); ctx.fillStyle = '#cfd8dc'; ctx.strokeStyle = '#222'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, q = i % 2 ? r * 0.35 : r * 1.2; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); ctx.fill(); ctx.stroke(); break;
    case 'ice': ctx.rotate(Math.atan2(s.vy, s.vx)); ctx.fillStyle = '#9fe8ff'; ctx.strokeStyle = '#1565a0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(r * 1.4, 0); ctx.lineTo(0, -r * 0.6); ctx.lineTo(-r, 0); ctx.lineTo(0, r * 0.6); ctx.closePath(); ctx.fill(); ctx.stroke(); break;
    case 'shock': ctx.fillStyle = s.col || '#ffe082'; ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-r, r); ctx.lineTo(-r * 0.4, -r * 0.4); ctx.lineTo(0, r * 0.3); ctx.lineTo(r * 0.4, -r); ctx.lineTo(r, r); ctx.closePath(); ctx.fill(); ctx.stroke(); break;
    default: {  // glowing balls: fire, lava, bolt, dark, aura
      const cols = { fire: ['#fff3b0', '#ff7a1a'], lava: ['#ffe082', '#e53900'], bolt: ['#fff', '#ffe500'], dark: ['#e6c8ff', '#6a1bb0'], aurab: ['#fff', '#ffc928'] }[s.kind] || ['#fff', '#ff5252'];
      const gr = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 1.3); gr.addColorStop(0, cols[0]); gr.addColorStop(0.6, cols[1]); gr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, r * 1.3, 0, 6.3); ctx.fill();
      if (s.kind === 'bolt') { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = Math.random() * 6.3; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5); } ctx.stroke(); }
    }
  }
  ctx.restore();
}
function drawZone(z) {
  const warn = z.warn > 0, blink = Math.floor(z.t * 10) % 2 === 0;
  if (warn) {
    if (z.kind === 'none') return;
    ctx.fillStyle = blink || REDUCED ? 'rgba(255,60,60,.22)' : 'rgba(255,220,60,.16)'; ctx.fillRect(z.x, z.y, z.w, z.h);
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.setLineDash([8, 6]); ctx.lineWidth = 2; ctx.strokeRect(z.x, z.y, z.w, z.h); ctx.setLineDash([]);
    txt('!', z.x + z.w / 2, z.y + Math.min(z.h / 2, 40), 26, '#ffeb3b', 'center');
    return;
  }
  const a = clamp(z.life * 4, 0, 1); ctx.globalAlpha = a;
  switch (z.kind) {
    case 'oil': ctx.fillStyle = '#1a1026'; ctx.beginPath(); ctx.ellipse(z.x + z.w / 2, z.y + z.h, z.w / 2, 7, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = 'rgba(160,110,255,.5)'; ctx.beginPath(); ctx.ellipse(z.x + z.w / 2 - 10, z.y + z.h - 2, z.w / 5, 2.5, 0, 0, 6.3); ctx.fill(); break;
    case 'fire': case 'lavaflood': { const g = ctx.createLinearGradient(0, z.y, 0, z.y + z.h); g.addColorStop(0, 'rgba(255,230,120,.95)'); g.addColorStop(0.4, 'rgba(255,120,20,.9)'); g.addColorStop(1, 'rgba(200,30,0,.95)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(z.x, z.y + z.h); for (let x = 0; x <= z.w; x += 16) ctx.lineTo(z.x + x, z.y + 8 * Math.sin(x * 0.2 + z.t * 12) + (z.kind === 'fire' ? 6 * Math.sin(x * 0.07 - z.t * 20) : 0)); ctx.lineTo(z.x + z.w, z.y + z.h); ctx.closePath(); ctx.fill(); break; }
    case 'ice': { const g = ctx.createLinearGradient(0, z.y, 0, z.y + z.h); g.addColorStop(0, 'rgba(210,245,255,.9)'); g.addColorStop(1, 'rgba(80,170,255,.75)'); ctx.fillStyle = g; ctx.fillRect(z.x, z.y, z.w, z.h); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; for (let i = 0; i < z.w / 40; i++) { const x = z.x + ((i * 40 + z.t * 400) % z.w), y = z.y + (i * 37 % z.h); ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x + 8, y); ctx.moveTo(x, y - 8); ctx.lineTo(x, y + 8); ctx.stroke(); } break; }
    case 'laser': case 'dash': { const c = z.kind === 'laser' ? ['#fff', '#ff3b3b'] : ['#fff', z.col || '#ffe500']; ctx.fillStyle = c[1]; ctx.fillRect(z.x, z.y, z.w, z.h); ctx.fillStyle = c[0]; ctx.fillRect(z.x, z.y + z.h * 0.3, z.w, z.h * 0.4); break; }
    case 'spot': ctx.fillStyle = '#ff3b3b'; ctx.beginPath(); ctx.moveTo(z.x, z.y + z.h); ctx.lineTo(z.x + z.w / 2, z.y - 10 * Math.random()); ctx.lineTo(z.x + z.w, z.y + z.h); ctx.fill(); if (z.from) { ctx.strokeStyle = 'rgba(255,60,60,.85)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(z.from.x, z.from.y - z.from.h * 0.35); ctx.lineTo(z.x + z.w / 2, z.y + z.h); ctx.stroke(); } break;
    case 'boom': ctx.fillStyle = 'rgba(255,200,80,.85)'; ctx.beginPath(); ctx.arc(z.x + z.w / 2, z.y + z.h / 2, z.w / 2 * (1.2 - z.life), 0, 6.3); ctx.fill(); break;
    case 'sweep': ctx.fillStyle = 'rgba(120,220,255,.8)'; rr(z.x, z.y, z.w, z.h, 20); ctx.fill(); ctx.fillStyle = '#8d8d86'; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 3; rr(z.x + (z.vx < 0 ? 0 : z.w - 70), z.y + 8, 70, z.h - 16, 14); ctx.fill(); ctx.stroke(); break;
    case 'hole': { const cx = z.x + z.w / 2, cy = z.y + z.h / 2; const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, z.w * 1.4); g.addColorStop(0, '#000'); g.addColorStop(0.3, '#000'); g.addColorStop(0.5, 'rgba(190,120,255,.8)'); g.addColorStop(1, 'rgba(190,120,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, z.w * 1.4, 0, 6.3); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(cx, cy, z.w * (0.6 + i * 0.3), z.t * 3 + i * 2, z.t * 3 + i * 2 + 2); ctx.stroke(); } break; }
    case 'void': for (let i = 0; i < z.w / 12; i++) { ctx.fillStyle = ['#ff3df0', '#120818', '#3dff5a', '#120818'][(i + Math.floor(z.t * 8)) % 4]; ctx.fillRect(z.x + i * 12, z.y + ((i * 7 + Math.floor(z.t * 10) * 5) % 14), 12, z.h); } break;
    case 'tornado': ctx.strokeStyle = 'rgba(255,235,90,.8)'; ctx.lineWidth = 4; for (let i = 0; i < 6; i++) { const y = z.y + z.h * i / 6, w = z.w * (0.3 + 0.7 * (1 - i / 6)); ctx.beginPath(); ctx.ellipse(z.x + z.w / 2 + Math.sin(z.t * 10 + i) * 6, y + 10, w / 2, 7, 0, 0, 6.3); ctx.stroke(); } break;
    case 'none': break;
    default: ctx.fillStyle = 'rgba(255,80,80,.5)'; ctx.fillRect(z.x, z.y, z.w, z.h);
  }
  ctx.globalAlpha = 1;
}

/* ---------------- level things that move ---------------- */
function updWorld(dt) {
  L.time += dt;
  for (const m of L.movers) { const t = L.time * 0.9 + m.ph, nx = m.bx + Math.sin(t) * m.ax, ny = m.by + Math.sin(t) * m.ay; m.dx = nx - m.x; m.dy = ny - m.y; m.x = nx; m.y = ny; }
  for (const s of L.springs) if (s.t > 0) s.t -= dt;
  for (const p of bossPlats) { p.life -= dt; p.dx = 0; p.dy = 0; }
  bossPlats = bossPlats.filter(p => p.life > 0);
  const pc = { x: P.x + P.w / 2, y: P.y + P.h / 2 };
  for (const it of L.items) {
    if (it.got) continue;
    if (it.loose !== undefined) { it.loose -= dt; it.vy += 900 * dt; it.x += it.vx * dt; it.y += it.vy * dt; if (it.vy > 0 && solidPx(it.x, it.y + 12)) { it.vy = -it.vy * 0.4; it.vx *= 0.6; if (Math.abs(it.vy) < 40) { it.vy = 0; it.vx = 0; } } if (it.loose > 0) continue; }
    else if (it.vy) { it.vy += 900 * dt; it.y += it.vy * dt; if (it.vy > 0 && solidPx(it.x, it.y + 14)) it.vy = 0; }
    const dx = pc.x - it.x, dy = pc.y - it.y, d = Math.hypot(dx, dy);
    if (it.type === 'star' && (mods.magnet || it.pull) && d < (it.pull ? 9999 : mods.magnet) && d > 1) { it.x += dx / d * 520 * dt; it.y += dy / d * 520 * dt; it.loose = undefined; it.vy = 0; }
    const reach = it.type === 'chest' ? 34 : it.type === 'orb' ? 80 : 26;   // a Power Orb is hard to miss
    if (Math.abs(dx) < reach + P.w / 2 - 6 && Math.abs(dy) < reach + P.h / 2 - 6) collect(it);
  }
  if (L.items.length > 80 && L.time % 2 < dt) L.items = L.items.filter(i => !i.got);
  if (L.hint) { L.hint.t -= dt; if (L.hint.t <= 0) L.hint = null; }
}
function gainStars(n) { save.stars += n; L.starsGot += n; }
function collect(it) {
  if (it.got) return;
  if (it.type === 'star') { it.got = true; let n = 1; if (mods.lucky && Math.random() < mods.lucky) n = 2; gainStars(n); sfx('star'); puff(it.x, it.y, 3, '#ffe66b', 90, 4, 0); }
  else if (it.type === 'heart') { if (P.hp >= P.maxHp) { it.got = true; gainStars(3); sfx('star'); floatText('+3', it.x, it.y - 10, '#ffe66b'); } else { it.got = true; P.hp++; sfx('heart'); floatText('+1 heart', it.x, it.y - 10, '#ff8a8a'); } }
  else if (it.type === 'badge') { it.got = true; lvSave(L.idx).badges[it.k] = true; store(); sfx('badge'); puff(it.x, it.y, 20, ['#fff', '#cfd8dc', '#ba0c2f'], 200, 5); floatText('Hero Badge!', it.x, it.y - 20, '#fff'); }
  else if (it.type === 'chest') {
    if (it.open) return; it.open = true; sfx('power'); puff(it.x, it.y, 20, ['#ffe66b', '#fff'], 220, 5);
    const gi = CHEST_GEAR[L.idx];
    if (save.gear.indexOf(gi) < 0) { save.gear.push(gi); lvSave(L.idx).chest = true; store(); showGet('gear', gi); }
    else { const n = Math.round(30 * (1 + mods.rich)); dropStars(it.x, it.y - 20, 10); gainStars(n - 10); floatText('+' + n + ' stars', it.x, it.y - 30, '#ffe66b'); }
  }
  else if (it.type === 'orb') { it.got = true; save.powers[it.k] = true; if (save.up.p[it.k] < 1) save.up.p[it.k] = 0; store(); P.mode = it.k; sfx('power'); addFlash(0.6); showGet('power', it.k); }
}

/* ---------------- drawing ---------------- */
function drawBackground() {
  const W = L.W, g = ctx.createLinearGradient(0, 0, 0, VIEW_H); g.addColorStop(0, W.sky[0]); g.addColorStop(1, W.sky[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VIEW_H);
  const im = IMG['bg/' + W.bg];
  if (im) {
    const h = VIEW_H + 40, w = h * im.naturalWidth / im.naturalHeight, off = -((cam.x * 0.3) % w), oy = -cam.y * 0.15 - 10;
    for (let x = off; x < VW; x += w - 1) ctx.drawImage(im, x, oy, w, h);
    ctx.fillStyle = 'rgba(10,10,30,.16)'; ctx.fillRect(0, 0, VW, VIEW_H);       // push the scenery back a little
  }
}
function drawTiles() {
  const w = L.world, x0 = Math.max(0, Math.floor(cam.x / T)), x1 = Math.min(L.w - 1, Math.floor((cam.x + VW) / T)), y0 = Math.max(0, Math.floor(cam.y / T)), y1 = Math.min(ROWS - 1, Math.floor((cam.y + VIEW_H) / T));
  const top = IMG['tile/' + w + '-0'], fill = IMG['tile/' + w + '-1'], plat = IMG['tile/' + w + '-2'], crate = IMG['tile/' + w + '-3'], haz = IMG['tile/' + w + '-4'], qc = IMG['item/qcrate'];
  const tint = L.W.tint;
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    const c = L.g[ty][tx]; if (!c || c === ' ') continue;
    const x = tx * T, y = ty * T;
    if (c === '#' || c === 'W' || c === 'q') {
      const up = ty > 0 ? L.g[ty - 1][tx] : ' ', isTop = c === '#' && !(up === '#' || up === 'W' || up === '^');
      const im = isTop ? top : fill;
      if (im) ctx.drawImage(im, x, y, T + 0.5, T + 0.5); else { ctx.fillStyle = isTop ? tint : '#6b5540'; ctx.fillRect(x, y, T + 0.5, T + 0.5); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x, y + (isTop ? 12 : 0), T + 0.5, T); }
      if (c === 'W') { ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(x, y, T, T); ctx.strokeStyle = '#1a1208'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 8, y + 4); ctx.lineTo(x + 22, y + 18); ctx.lineTo(x + 14, y + 28); ctx.lineTo(x + 30, y + 44); ctx.moveTo(x + 22, y + 18); ctx.lineTo(x + 40, y + 12); ctx.stroke(); }
      if (c === 'q') { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x, y, T, T); ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 2; ctx.strokeRect(x + 4, y + 4, T - 8, T - 8); }
    } else if (c === '=') {
      if (plat) { const h = T * plat.naturalHeight / plat.naturalWidth; ctx.drawImage(plat, x - 1, y - 3, T + 2, Math.min(h, 40)); } else { ctx.fillStyle = tint; rr(x, y, T, 16, 5); ctx.fill(); ctx.strokeStyle = '#111'; ctx.lineWidth = 2; ctx.stroke(); }
    } else if (c === 'B') {
      if (crate) ctx.drawImage(crate, x, y, T, T); else { ctx.fillStyle = '#c98a3c'; ctx.fillRect(x, y, T, T); ctx.strokeStyle = '#3a2408'; ctx.lineWidth = 3; ctx.strokeRect(x + 2, y + 2, T - 4, T - 4); }
    } else if (c === '?') {
      const b = Math.sin(L.time * 4 + tx) * 2;
      if (qc) ctx.drawImage(qc, x - 5, y - 5 + b, T + 10, T + 10); else { ctx.fillStyle = '#e53935'; ctx.fillRect(x, y, T, T); txt('?', x + 24, y + 24, 30, '#ffe66b', 'center'); }
    } else if (c === '^') {
      if (haz) { const hw = T * 1.02, hh = hw * haz.naturalHeight / haz.naturalWidth; ctx.drawImage(haz, x - 0.5, y + T - hh + (L.W.hazard === 'lava' ? Math.sin(L.time * 3 + tx) * 1.5 : 0), hw, hh); }
      else { ctx.fillStyle = L.W.hazard === 'lava' ? '#ff5a1a' : '#888'; ctx.fillRect(x, y + 14, T, T - 14); ctx.fillStyle = '#ddd'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x + i * 16, y + 16); ctx.lineTo(x + i * 16 + 8, y); ctx.lineTo(x + i * 16 + 16, y + 16); ctx.fill(); } }
    }
  }
}
function drawThings() {
  const vis = (x, m) => x > cam.x - (m || 80) && x < cam.x + VW + (m || 80);
  for (const lp of L.loops) if (vis(lp.cx, 200)) {
    const cy = lp.gy - lp.R; ctx.lineWidth = 26; ctx.strokeStyle = L.world === 0 ? '#8a5a2b' : '#4a4f6a'; ctx.beginPath(); ctx.arc(lp.cx, cy, lp.R + 13, 0, 6.3); ctx.stroke();
    ctx.lineWidth = 8; ctx.strokeStyle = L.world === 0 ? '#58c322' : '#35e0ff'; ctx.beginPath(); ctx.arc(lp.cx, cy, lp.R + 2, 0, 6.3); ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = '#14101e'; ctx.beginPath(); ctx.arc(lp.cx, cy, lp.R + 26, 0, 6.3); ctx.stroke(); ctx.beginPath(); ctx.arc(lp.cx, cy, lp.R - 2, 0, 6.3); ctx.stroke();
  }
  for (const b of L.boosts) if (vis(b.x)) { for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.45 + 0.55 * ((Math.floor(L.time * 8) + 3 - i) % 3 === 0); ctx.fillStyle = '#ffe500'; ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 2; ctx.beginPath(); const x = b.x + 4 + i * 14, y = b.y + T - 4; ctx.moveTo(x, y); ctx.lineTo(x + 10, y - 13); ctx.lineTo(x, y - 26); ctx.lineTo(x + 8, y - 26); ctx.lineTo(x + 18, y - 13); ctx.lineTo(x + 8, y); ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.globalAlpha = 1; }
  for (const s of L.springs) if (vis(s.x)) spr('item/spring', s.x + 24, s.y + T, s.t > 0 ? 52 : 36, { color: '#e53935', aspect: 1 });
  for (const a of L.anchors) if (vis(a.x)) { ctx.strokeStyle = '#14101e'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(a.x, a.y, 13, 0, 6.3); ctx.stroke(); ctx.strokeStyle = save.powers[4] ? '#7dff6b' : '#b0bec5'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(a.x, a.y, 13, 0, 6.3); ctx.stroke(); }
  for (const m of L.movers) if (vis(m.x + 72, 160)) {
    const im = IMG['tile/' + L.world + '-2'];
    if (im) ctx.drawImage(im, m.x, m.y - 4, m.w, Math.min(m.w * im.naturalHeight / im.naturalWidth, 60)); else { ctx.fillStyle = L.W.tint; rr(m.x, m.y, m.w, 18, 6); ctx.fill(); ctx.strokeStyle = '#111'; ctx.lineWidth = 2; ctx.stroke(); }
  }
  for (const p of bossPlats) { ctx.fillStyle = p.col || '#8d8d86'; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 3; rr(p.x, p.y, p.w, p.h || 70, 12); ctx.fill(); ctx.stroke(); }
  for (const f of L.flags) if (vis(f.x, 160)) {
    spr('item/flag', f.x, f.y, 86, { color: '#ba0c2f', aspect: 0.6, alpha: f.on ? 1 : 0.75 });
    if (f.on) spr('family/claire', f.x - 54, f.y, 92, { color: '#0f8a8a' });
  }
  if (L.idx % 3 === 0 && !L.rush && IMG['gm/point'] && vis(52, 140)) {         // Uncle Courtnee points the way at the start of every world
    spr('gm/point', 52, L.floorY + 3, 104);
    if (P && P.x < 520) { const s = 'This way, ' + (save.name || 'Caleb') + '!'; ctx.font = '900 14px "Trebuchet MS", system-ui, sans-serif'; const w = ctx.measureText(s).width + 20, bx = Math.max(cam.x + 6, 52 - w / 2 + 14), by = L.floorY - 144; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#14101e'; ctx.lineWidth = 3; rr(bx, by, w, 28, 10); ctx.fill(); ctx.stroke(); txt(s, bx + w / 2, by + 15, 14, '#ba0c2f', 'center', false); }
  }
  for (const it of L.items) {
    if (it.got || !vis(it.x)) continue;
    const bob = Math.sin(L.time * 3 + it.x * 0.05) * 3;
    if (it.type === 'star') spr('item/star', it.x, it.y + 13 + bob, 26, { color: '#ffd84a', aspect: 1 });
    else if (it.type === 'heart') spr('item/heart', it.x, it.y + 15 + bob, 30, { color: '#e53935', aspect: 1 });
    else if (it.type === 'badge') { ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.arc(it.x, it.y, 26 + bob, 0, 6.3); ctx.fill(); spr('item/badge', it.x, it.y + 24 + bob, 48, { color: '#cfd8dc', aspect: 0.8 }); }
    else if (it.type === 'chest') spr(it.open ? 'item/chest-open' : 'item/chest', it.x, it.y + 22, it.open ? 52 : 44, { color: '#c98a3c', aspect: 1.2 });
    else if (it.type === 'orb') { ctx.fillStyle = 'rgba(255,255,255,' + (0.25 + 0.15 * Math.sin(L.time * 5)) + ')'; ctx.beginPath(); ctx.arc(it.x, it.y, 38, 0, 6.3); ctx.fill(); spr('orb/' + it.k, it.x, it.y + 28 + bob, 56, { color: POWERS[it.k].color, aspect: 1 }); }
  }
  for (const e of L.enemies) {
    if (e.dead || !vis(e.x, 120)) continue;
    const cx = e.x + e.w / 2, by = e.y + e.h + 4, wob = e.frozen > 0 ? 0 : Math.sin(e.tm * 9) * 2;
    spr('enemy/' + e.t.spr, cx, by + (e.t.beh === 'fly' || e.t.beh === 'hover' ? 0 : Math.abs(wob) - 2), e.t.dh, { flip: e.face > 0, color: '#7b3fa0', aspect: 0.9, rot: e.t.beh === 'roll' && e.frozen <= 0 ? e.tm * 6 * e.face * 0 : 0 });
    if (e.frozen > 0) { ctx.fillStyle = 'rgba(150,225,255,.6)'; ctx.strokeStyle = '#e8fbff'; ctx.lineWidth = 3; rr(e.x - 6, e.y - 8, e.w + 12, e.h + 12, 8); ctx.fill(); ctx.stroke(); if (e.frozen < 1.2 && Math.floor(e.frozen * 10) % 2) { ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fill(); } }
  }
}
function drawHint() {
  const h = L.hint; if (!h) return;
  ctx.font = '700 15px "Trebuchet MS", system-ui, sans-serif';
  const words = h.text.split(' '), lines = []; let cur = '';
  for (const w of words) { if (ctx.measureText(cur + ' ' + w).width > 250 && cur) { lines.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; }
  lines.push(cur);
  const bw = 276, bh = lines.length * 19 + 34, x = clamp(h.x - bw / 2, cam.x + 8, cam.x + VW - bw - 8), y = h.y - 110 - bh;
  ctx.globalAlpha = clamp(h.t, 0, 1); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#14101e'; ctx.lineWidth = 3; rr(x, y, bw, bh, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#0f8a8a'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.font = '900 13px "Trebuchet MS", system-ui, sans-serif'; ctx.fillText('CLAIRE SAYS:', x + 13, y + 9);
  ctx.fillStyle = '#14101e'; ctx.font = '700 15px "Trebuchet MS", system-ui, sans-serif'; lines.forEach((l, i) => ctx.fillText(l, x + 13, y + 27 + i * 19));
  ctx.globalAlpha = 1;
}

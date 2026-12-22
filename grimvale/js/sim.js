/* Grimvale: the match engine. Movement, weapons, powers and the rules of each game mode.
   The host's browser runs all of this. A guest only runs control() for their own hero and shows what the host sends.
   GC.S is the whole match: players, flying shots, things heroes put down, zones on the ground, and S.obj (the objective). */
(function () {
  'use strict';
  const GC = window.GC, H = GC.HEROES;
  const S = GC.S = { players: [], projs: [], deps: [], zones: [], strikes: [], ev: [], imp: [], time: 0, modeId: null, map: null, obj: {}, over: null, phase: 'none', solids: [], nextId: 1, botDmg: .8 };
  /* A mode can be a twist on another one: `base` says whose arenas, drawing and computer-player goals it shares, `rules` are small changes. */
  S.base = 'none'; S.rules = {};
  S.setMode = function (id) { const m = (GC.MODES || {})[id] || {}; S.modeId = id; S.base = m.base || id; S.rules = m.rules || {}; };
  const G = 22, JUMP = 7.6, STEP = .62, INF = Infinity;
  const ev = function () { S.ev.push(Array.prototype.slice.call(arguments)); };
  const r1 = v => Math.round(v * 10) / 10;
  const rand = (a, b) => a + Math.random() * (b - a);

  /* ---------------- geometry ---------------- */
  const aimDir = S.aimDir = (yaw, pitch) => { const c = Math.cos(pitch); return [-Math.sin(yaw) * c, Math.sin(pitch), -Math.cos(yaw) * c]; };
  const eye = S.eye = p => [p.x, p.y + p.eye, p.z];
  const chest = p => [p.x, p.y + p.h * .6, p.z];
  function rayBox(o, d, b, max) {
    let t0 = 0, t1 = max;
    for (let a = 0; a < 3; a++) {
      const lo = a === 0 ? b.x0 : a === 1 ? b.y0 : b.z0, hi = a === 0 ? b.x1 : a === 1 ? b.y1 : b.z1;
      if (Math.abs(d[a]) < 1e-9) { if (o[a] < lo || o[a] > hi) return INF; }
      else { let u = (lo - o[a]) / d[a], v = (hi - o[a]) / d[a]; if (u > v) { const s = u; u = v; v = s; } if (u > t0) t0 = u; if (v < t1) t1 = v; if (t0 > t1) return INF; }
    }
    return t0;
  }
  const rayWorld = S.rayWorld = function (o, d, max) {
    let t = max, box = null;
    if (d[1] < 0) { const g = -o[1] / d[1]; if (g >= 0 && g < t) t = g; }
    for (const b of S.solids) { const u = rayBox(o, d, b, t); if (u < t) { t = u; box = b; } }
    return { t, box };
  };
  function los(a, b) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]); if (l < .01) return true; d[0] /= l; d[1] /= l; d[2] /= l; return rayWorld(a, d, l).t >= l - .02; }
  S.los = los;
  function rayCyl(o, d, cx, cz, rad, y0, y1, max) {
    const a = d[0] * d[0] + d[2] * d[2]; if (a < 1e-8) return INF;
    const fx = o[0] - cx, fz = o[2] - cz, b = fx * d[0] + fz * d[2], c = fx * fx + fz * fz - rad * rad, disc = b * b - a * c; if (disc < 0) return INF;
    const sq = Math.sqrt(disc); let ta = (-b - sq) / a; const tb = (-b + sq) / a; if (tb < 0) return INF; if (ta < 0) ta = 0;
    const ya = o[1] + d[1] * ta, yb = o[1] + d[1] * tb;
    if ((ya < y0 && yb < y0) || (ya > y1 && yb > y1)) return INF;
    let t = ta; if (ya < y0) t = (y0 - o[1]) / d[1]; else if (ya > y1) t = (y1 - o[1]) / d[1];
    return t <= max ? t : INF;
  }
  function raySphere(o, d, c, R, max) { /* the first place the ray crosses the ball's skin, going in or out */
    const f = [o[0] - c[0], o[1] - c[1], o[2] - c[2]], b = f[0] * d[0] + f[1] * d[1] + f[2] * d[2], cc = f[0] * f[0] + f[1] * f[1] + f[2] * f[2] - R * R, disc = b * b - cc; if (disc < 0) return INF;
    const sq = Math.sqrt(disc), ta = -b - sq, tb = -b + sq; const t = ta > .001 ? ta : tb > .001 ? tb : INF; return t <= max ? t : INF;
  }
  function rayBarrier(o, d, dep, max) {
    const nx = -Math.sin(dep.yaw), nz = -Math.cos(dep.yaw), den = d[0] * nx + d[2] * nz; if (Math.abs(den) < 1e-6) return INF;
    const t = ((dep.x - o[0]) * nx + (dep.z - o[2]) * nz) / den; if (t < 0 || t > max) return INF;
    const px = o[0] + d[0] * t - dep.x, py = o[1] + d[1] * t, pz = o[2] + d[2] * t - dep.z, side = px * Math.cos(dep.yaw) - pz * Math.sin(dep.yaw);
    return Math.abs(side) <= dep.w / 2 && py >= dep.y && py <= dep.y + dep.h ? t : INF;
  }
  const rebuildSolids = S.rebuildSolids = function () {
    S.solids = S.map.boxes.slice();
    for (const d of S.deps) if (d.kind === 'wall') S.solids.push({ x0: d.x - d.wx / 2, x1: d.x + d.wx / 2, z0: d.z - d.wz / 2, z1: d.z + d.wz / 2, y0: d.y, y1: d.y + d.h, dep: d });
  };
  function floorAt(x, y, z) { const r = rayWorld([x, y + .5, z], [0, -1, 0], 40); return y + .5 - r.t; }

  /* ---------------- moving a hero ---------------- */
  function hitBox(x, y, z, r, h) { for (const b of S.solids) if (x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1 && y < b.y1 && y + h > b.y0) return b; return null; }
  function moveBody(p, dt) {
    const r = p.r, h = p.h;
    for (let ax = 0; ax < 2; ax++) {
      const nx = p.x + (ax === 0 ? p.vx * dt : 0), nz = p.z + (ax === 1 ? p.vz * dt : 0), b = hitBox(nx, p.y, nz, r, h);
      if (b) {
        if (p.onGround && b.y1 - p.y <= STEP && !hitBox(nx, b.y1 + .002, nz, r, h)) { p.y = b.y1 + .002; p.x = nx; p.z = nz; }
        else if (ax === 0) p.vx = 0; else p.vz = 0;
      } else { p.x = nx; p.z = nz; }
    }
    p.vy -= G * (S.rules.grav || 1) * dt; if (p.vy < -40) p.vy = -40;
    let ny = p.y + p.vy * dt; p.onGround = false;
    if (ny <= 0) { ny = 0; p.vy = 0; p.onGround = true; }
    else { const b = hitBox(p.x, ny, p.z, r, h); if (b) { if (p.vy <= 0) { ny = b.y1 + .002; p.onGround = true; } else ny = p.y; p.vy = 0; } }
    p.y = ny;
  }
  /* turns what the player is pressing (p.inp) into movement. p.sm is the speed multiplier (0 when stunned). */
  const control = S.control = function (p, dt) {
    const h = H[p.hero], inp = p.inp;
    if (p.dash) {
      const d = p.dash; d.t -= dt; p.vx = d.dx * d.sp; p.vz = d.dz * d.sp; if (d.dy != null) p.vy = d.dy * d.sp + G * dt;
      if (d.t <= 0) { p.dash = null; p.vx *= .35; p.vz *= .35; if (d.dy != null) p.vy = Math.min(p.vy * .35, 4); }
    } else {
      const sp = h.speed * p.sm * (S.rules.speed || 1), s = Math.sin(p.yaw), c = Math.cos(p.yaw);
      let mx = inp.mx, mz = inp.mz; const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; }
      const wx = (-s * mz + c * mx) * sp, wz = (-c * mz - s * mx) * sp;
      if (p.onGround || l > .01) {
        const acc = (p.onGround ? 60 : 12) * dt, dx = wx - p.vx, dz = wz - p.vz, dl = Math.hypot(dx, dz);
        if (dl <= acc) { p.vx = wx; p.vz = wz; } else { p.vx += dx / dl * acc; p.vz += dz / dl * acc; }
      }
      if (inp.jump && p.sm > 0) {
        if (p.onGround) { p.vy = h.jump || JUMP; p.airJumps = 0; p.jumpHeld = true; }
        else if (!p.jumpHeld && (h.jumps || 1) - 1 > p.airJumps) { p.vy = JUMP; p.airJumps++; p.jumpHeld = true; }
      } else if (!inp.jump) p.jumpHeld = false;
    }
    moveBody(p, dt);
  };
  /* a push, a dash or a teleport. A guest's own browser moves their hero, so the host sends these to them. */
  const applyImp = S.applyImp = function (p, m) {
    if (m.tp) { p.x = m.tp[0]; p.y = m.tp[1]; p.z = m.tp[2]; if (m.tp[3] != null) { p.yaw = m.tp[3]; p.pitch = 0; } p.vx = p.vy = p.vz = 0; p.dash = null; if (m.q) p.tpAck = m.q; }
    if (m.d) p.dash = { dx: m.d[0], dy: m.d[1], dz: m.d[2], sp: m.d[3], t: m.d[4] };
    if (m.v) { p.vx = m.v[0]; p.vy = m.v[1]; p.vz = m.v[2]; p.onGround = false; p.dash = null; }
    if (m.k) { p.vx += m.k[0]; p.vz += m.k[2]; p.vy = Math.max(p.vy, m.k[1]); if (m.k[1] > 0) p.onGround = false; }
  };
  function imp(p, m) { if (m.tp && p.remote) { p.tpSeq++; m.q = p.tpSeq; } applyImp(p, m); if (p.remote) S.imp.push([p.id, m]); }

  /* ---------------- players ---------------- */
  function mkPlayer(id, name, team, hero, bot) {
    return { id, name, team, hero, bot: !!bot, remote: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0, hp: 1, maxHp: 1, shield: 0, shieldT: 0, alive: false, respawn: 0,
      ammo: 0, reload: 0, fireT: 0, cd: [0, 0], ult: 0, fx: {}, kills: 0, deaths: 0, dmg: 0, heal: 0, onGround: true, inp: { mx: 0, mz: 0, jump: false, fire: false, alt: false, press: [] },
      beam: -1, r: .42, h: 1.8, eye: 1.58, nextHero: -1, airJumps: 0, dash: null, ai: null, tpSeq: 0, tpAck: 0, sm: 1, hurtT: -99, picked: false };
  }
  S.mkPlayer = mkPlayer;
  const setHero = S.setHero = function (p, hi) { const h = H[hi]; p.hero = hi; p.maxHp = h.hp; p.r = h.r; p.h = h.h; p.eye = h.eye; };
  const addFx = (p, k, t, v) => { const f = p.fx[k]; if (!f || f.t < t || f.v !== v) p.fx[k] = { t, v }; };
  const fxv = (p, k, d) => p.fx[k] ? p.fx[k].v : d;
  function spawnSpot(p) {
    const sp = S.map.spawns[p.team], n = S.players.filter(q => q.team === p.team && q.id < p.id).length;
    if (S.modeId === 'range' && p.bot) { const a = p.team === 0 ? [[-9, 7], [-9, -7], [-13, 0], [-15, 9], [-15, -9]] : [[4, 0], [10, 8], [10, -9], [16, 3], [17, -4]], k = S.map.grow || 1; return [a[n % 5][0] * k, a[n % 5][1] * k]; }
    return [sp[0], sp[1] + (n - 2) * 2.4];
  }
  function spawn(p) {
    if (p.nextHero >= 0) { setHero(p, p.nextHero); p.nextHero = -1; }
    if (S.rules.mystery && S.phase === 'play') { setHero(p, Math.random() * H.length | 0); if (p.bot) p.name = H[p.hero].name; S.rosterDirty = true; }   /* a surprise hero every time */
    const h = H[p.hero], s = spawnSpot(p);
    p.hp = p.maxHp; p.shield = 0; p.alive = true; p.fx = {}; p.ammo = h.weapon.ammo || 0; p.reload = 0; p.cd = [0, 0]; p.slam = null; p.volley = null; p.dashHit = null; p.fireT = 0;
    imp(p, { tp: [s[0], 0, s[1], p.team === 0 ? -Math.PI / 2 : Math.PI / 2] });
    if (S.modeId === 'range' && p.bot) { if (p.team === S.players[0].team) p.hp = p.maxHp * .4; }
    else addFx(p, 'invuln', 2.5, 1);
    ev('sp', p.id);
  }
  /* pick a new hero: right away near your start, otherwise the next time you come back */
  S.pickHero = function (p, hi) {
    if (!H[hi]) return; p.picked = true;
    const sp = S.map.spawns[p.team], near = Math.hypot(p.x - sp[0], p.z - sp[1]) < 10;
    if (hi === p.hero && p.nextHero < 0) return;
    if (S.phase === 'setup' || (p.alive && near) || S.modeId === 'range') { const u = p.ult; setHero(p, hi); p.nextHero = -1; spawn(p); p.ult = S.phase === 'setup' ? 0 : u * .5; } else p.nextHero = hi;
    S.rosterDirty = true;
  };

  /* ---------------- hurting and healing ---------------- */
  function hurt(t, amt, src, o) {
    if (!t.alive || t.fx.invuln || amt <= 0) return 0;
    if (src && src !== t && src.team === t.team) return 0;
    if (src) { amt *= fxv(src, 'dmg', 1) * fxv(src, 'dmgz', 1) * (S.rules.dmg || 1); if (src.bot) amt *= S.botDmg; }
    amt *= 1 - fxv(t, 'dr', 0);
    let a = amt; if (t.shield > 0) { const s = Math.min(t.shield, a); t.shield -= s; a -= s; }
    t.hp -= a; t.hurtT = S.time;
    if (src && src !== t) { src.ult = Math.min(100, src.ult + amt * .11 * (S.rules.ult || 1)); src.dmg += amt; ev('h', src.id, t.id, Math.round(amt), o && o.crit ? 1 : 0); }
    if (t.hp <= 0) kill(t, src);
    return amt;
  }
  function heal(t, amt, src) {
    if (!t.alive) return 0; const a = Math.min(amt, t.maxHp - t.hp); if (a <= 0) return 0; t.hp += a;
    if (src && src !== t) { src.ult = Math.min(100, src.ult + a * .13 * (S.rules.ult || 1)); src.heal += a; }
    return a;
  }
  function kill(t, src) {
    t.alive = false; t.hp = 0; t.deaths++; t.fx = {}; t.dash = null; t.beam = -1;
    t.respawn = S.rules.respawn || (S.base === 'range' ? 2.5 : S.base === 'tdm' ? 4 : S.base === 'ctf' ? 6 : S.modeId === 'escort' && t.team === 0 ? 3.5 : 6);
    if (src && src !== t) src.kills++;
    ev('k', src ? src.id : -1, t.id);
    for (let i = S.deps.length - 1; i >= 0; i--) if (S.deps[i].o === t && S.deps[i].follow) removeDep(i);
    const M = MODE[S.modeId]; if (M.onKill) M.onKill(t, src);
  }
  function hurtDep(d, amt, src) { if (src && src.bot) amt *= S.botDmg; d.hp -= amt; if (src) { src.ult = Math.min(100, src.ult + amt * .03); ev('h', src.id, -1, Math.round(amt), 0); } }
  function removeDep(i) { const d = S.deps[i]; S.deps.splice(i, 1); ev('dx', d.id, r1(d.x), r1(d.y), r1(d.z)); if (d.kind === 'wall') rebuildSolids(); }
  const enemies = p => S.players.filter(q => q.alive && q.team !== p.team);
  const allies = p => S.players.filter(q => q.alive && q.team === p.team);
  const dist2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

  /* what does a shot from p hit first? the world, an enemy shield, an enemy, or (for healing shots) a hurt friend */
  function trace(p, o, d, max, opt) {
    const w = rayWorld(o, d, max), best = { t: w.t, box: w.box, pl: null, dep: null, head: false }; opt = opt || {};
    if (w.box && w.box.dep) { if (w.box.dep.team !== p.team) best.dep = w.box.dep; }
    for (const dep of S.deps) {
      if (dep.team === p.team || dep.kind === 'wall') continue;
      const t = dep.kind === 'barrier' ? rayBarrier(o, d, dep, best.t) : dep.kind === 'dome' ? raySphere(o, d, [dep.x, dep.y, dep.z], dep.r, best.t) : rayCyl(o, d, dep.x, dep.z, .55, dep.y, dep.y + 1.5, best.t);
      if (t < best.t) { best.t = t; best.dep = dep; best.pl = null; best.box = null; }
    }
    const pad = opt.pad || 0;
    for (const q of S.players) {
      if (!q.alive || q === p) continue;
      if (q.team === p.team && !(opt.heal && q.hp < q.maxHp)) continue;
      const t = rayCyl(o, d, q.x, q.z, q.r + .08 + pad, q.y, q.y + q.h, best.t);
      if (t < best.t) { best.t = t; best.pl = q; best.dep = null; best.box = null; best.head = o[1] + d[1] * t > q.y + q.h - .5 * (q.h / 1.8); }
    }
    best.x = o[0] + d[0] * best.t; best.y = o[1] + d[1] * best.t; best.z = o[2] + d[2] * best.t;
    return best;
  }
  function spreadDir(d, s) {
    if (!s) return d; const x = d[0] + rand(-s, s), y = d[1] + rand(-s, s), z = d[2] + rand(-s, s), l = Math.hypot(x, y, z); return [x / l, y / l, z / l];
  }
  function spawnProj(p, o, d, w) {
    const pr = { id: S.nextId++, o: p, team: p.team, x: o[0] + d[0] * .6, y: o[1] + d[1] * .6 - .1, z: o[2] + d[2] * .6, vx: d[0] * w.speed, vy: d[1] * w.speed, vz: d[2] * w.speed, g: w.grav || 0, w, life: w.life || 4 };
    S.projs.push(pr); ev('p', pr.id, r1(pr.x), r1(pr.y), r1(pr.z), r1(pr.vx), r1(pr.vy), r1(pr.vz), pr.g, w.color, w.size || .15, w.box ? 1 : 0);
  }
  function explode(x, y, z, r, dmg, src, o) {
    o = o || {};
    for (const t of enemies(src)) {
      if (t === o.skip) continue; const c = chest(t), d = Math.max(0, Math.hypot(c[0] - x, c[1] - y, c[2] - z) - t.r); if (d > r) continue;
      if (!los([x, y + .15, z], c)) continue;
      const k = 1 - .6 * d / r; hurt(t, dmg * k, src);
      if (o.stun) addFx(t, 'stun', o.stun, 1); if (o.slow) addFx(t, 'slow', o.slowT || 2, o.slow);
      if (o.knock && t.alive) { const l = Math.hypot(t.x - x, t.z - z) || 1; imp(t, { k: [(t.x - x) / l * o.knock, o.up || 4, (t.z - z) / l * o.knock] }); }
    }
    for (const dep of S.deps) if (dep.team !== src.team && Math.hypot(dep.x - x, dep.y - y, dep.z - z) < r + (dep.r || 1.5)) hurtDep(dep, dmg * .7, src);
    if (!o.quiet) ev('e', r1(x), r1(y), r1(z), r, o.color || 0xffb347);
  }
  function addZone(p, x, y, z, sp, color) { const zn = { id: S.nextId++, team: p.team, o: p, x, y, z, r: sp.r, t: sp.dur, sp, acc: 0, color: color || sp.color || 0xffffff }; S.zones.push(zn); return zn; }

  /* ---------------- weapons ---------------- */
  const curWeapon = S.curWeapon = function (p, alt) { const h = H[p.hero]; if (p.fx.ultw && h.ult.weapon) return h.ult.weapon; return alt && h.alt ? h.alt : h.weapon; };
  function shoot(p, w) {
    const o = eye(p); let d = aimDir(p.yaw, p.pitch);
    if (p.fx.lock && w.kind === 'hit') {
      let best = null, bd = .5;
      for (const t of enemies(p)) { const c = [t.x, t.y + t.h * .85, t.z], v = [c[0] - o[0], c[1] - o[1], c[2] - o[2]], l = Math.hypot(v[0], v[1], v[2]), a = Math.acos(Math.min(1, (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / l)); if (a < bd && !t.fx.invis && los(o, c)) { bd = a; best = [v[0] / l, v[1] / l, v[2] / l]; } }
      if (best) d = best;
    }
    if (w.kind === 'hit') {
      const n = w.pellets || 1;
      for (let i = 0; i < n; i++) {
        const dir = spreadDir(d, w.spread), r = trace(p, o, dir, w.range || 60);
        let dmg = w.dmg; if (w.fall && r.t > w.fall[0]) dmg *= 1 - .5 * Math.min(1, (r.t - w.fall[0]) / (w.fall[1] - w.fall[0]));
        if (r.pl) { const crit = r.head && w.crit; hurt(r.pl, dmg * (crit ? w.crit : 1), p, { crit }); } else if (r.dep) hurtDep(r.dep, dmg, p);
        ev('t', p.id, r1(r.x), r1(r.y), r1(r.z), w.color);
      }
    } else if (w.kind === 'proj') {
      const n = w.pellets || 1; for (let i = 0; i < n; i++) spawnProj(p, o, n > 1 ? spreadDir(d, w.spread) : spreadDir(d, w.spread || 0), w); ev('f', p.id);
    } else if (w.kind === 'melee') {
      ev('m', p.id);
      const hl = Math.hypot(d[0], d[2]) || 1;
      for (const t of enemies(p)) {
        const vx = t.x - p.x, vz = t.z - p.z, l = Math.hypot(vx, vz); if (l > w.range + t.r || Math.abs(t.y - p.y) > 2.6) continue;
        if (l > .5 && Math.acos(Math.max(-1, Math.min(1, (vx * d[0] + vz * d[2]) / (l * hl)))) > w.arc) continue;
        if (los(o, chest(t))) hurt(t, w.dmg, p);
      }
      for (const dep of S.deps) if (dep.team !== p.team && Math.hypot(dep.x - p.x, dep.z - p.z) < w.range + (dep.kind === 'dome' ? dep.r : 1.2)) hurtDep(dep, w.dmg, p);
    }
  }
  function tickWeapon(p, dt) {
    const h = H[p.hero], base = h.weapon, free = p.fx.noammo || p.fx.ultw; p.fireT -= dt; p.beam = -1;
    if (p.reload > 0) { p.reload -= dt; if (p.reload <= 0) p.ammo = base.ammo; }
    if (p.fx.stun) return;
    const alt = p.inp.alt && h.alt && !p.fx.ultw, want = p.inp.fire || alt; if (!want) return;
    const w = curWeapon(p, alt && (!p.inp.fire || base.kind === 'beam' ? true : false));
    if (w.kind === 'beam') {
      const o = eye(p), d = aimDir(p.yaw, p.pitch); let best = null, ba = .42;
      for (const t of allies(p)) { if (t === p) continue; const c = chest(t), v = [c[0] - o[0], c[1] - o[1], c[2] - o[2]], l = Math.hypot(v[0], v[1], v[2]); if (l > w.range) continue; const a = Math.acos(Math.min(1, (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / l)) - (t.hp < t.maxHp ? .12 : 0); if (a < ba && los(o, c)) { ba = a; best = t; } }
      if (best) { heal(best, w.heal * dt, p); p.beam = best.id; }
      return;
    }
    if (p.fireT > 0 || p.reload > 0) return;
    if (base.ammo && !free && w.kind !== 'melee') { if (p.ammo <= 0) { p.reload = base.reload; ev('rl', p.id); return; } p.ammo--; }
    p.fireT = w.rate / fxv(p, 'rate', 1); delete p.fx.invis;
    shoot(p, w);
    if (base.ammo && !free && p.ammo <= 0) { p.reload = base.reload; ev('rl', p.id); }
  }

  /* ---------------- powers ---------------- */
  const flat = p => [-Math.sin(p.yaw), 0, -Math.cos(p.yaw)];
  const ABIL = {
    dash(p, sp) {
      let d = flat(p);
      if (sp.fly) d = aimDir(p.yaw, p.pitch);
      else if (sp.move && Math.hypot(p.inp.mx, p.inp.mz) > .2) { const s = Math.sin(p.yaw), c = Math.cos(p.yaw), l = Math.hypot(p.inp.mx, p.inp.mz); d = [(-s * p.inp.mz + c * p.inp.mx) / l, 0, (-c * p.inp.mz - s * p.inp.mx) / l]; }
      imp(p, { d: [d[0], sp.fly ? d[1] : null, d[2], sp.speed, sp.dur] });
      if (sp.dmg || sp.stun) p.dashHit = { t: sp.dur + .12, sp, hit: {} };
      if (sp.reload) { p.ammo = H[p.hero].weapon.ammo; p.reload = 0; }
    },
    buff(p, sp) {
      let list = [p];
      if (sp.target === 'allies') list = allies(p).filter(q => q === p || Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) < sp.r);
      else if (sp.target === 'ally1') {
        const o = eye(p), d = aimDir(p.yaw, p.pitch); let ba = .5;
        for (const t of allies(p)) { if (t === p) continue; const c = chest(t), v = [c[0] - o[0], c[1] - o[1], c[2] - o[2]], l = Math.hypot(v[0], v[1], v[2]); if (l > sp.r) continue; const a = Math.acos(Math.min(1, (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / l)); if (a < ba) { ba = a; list = [t]; } }
      }
      for (const t of list) {
        if (sp.heal) heal(t, sp.heal, p);
        if (sp.shield) { t.shield = Math.max(t.shield, sp.shield); t.shieldT = sp.dur; }
        for (const k in sp.fx) addFx(t, k, sp.dur, sp.fx[k]);
        ev('b', t.id, sp.color || 0xffffff);
      }
    },
    leap(p, sp) { const d = flat(p); imp(p, { v: [d[0] * sp.fwd, sp.up, d[2] * sp.fwd] }); p.onGround = false; if (sp.slam) p.slam = { arm: .3, sp }; },
    blink(p, sp) {
      const d = flat(p), r = rayWorld([p.x, p.y + .9, p.z], d, sp.dist); let t = Math.max(0, r.t - p.r - .15);
      while (t > 0 && hitBox(p.x + d[0] * t, p.y + .02, p.z + d[2] * t, p.r, p.h)) t -= .4;
      if (t < 0) t = 0;
      ev('e', r1(p.x), r1(p.y + 1), r1(p.z), 1.5, 0xb48cff); imp(p, { tp: [p.x + d[0] * t, p.y, p.z + d[2] * t, null] }); ev('e', r1(p.x), r1(p.y + 1), r1(p.z), 1.5, 0xb48cff);
    },
    wave(p, sp) {
      const o = chest(p), d = flat(p);
      for (const t of enemies(p)) {
        const vx = t.x - p.x, vz = t.z - p.z, l = Math.hypot(vx, vz) || .01; if (l > sp.r + t.r || Math.abs(t.y - p.y) > 4) continue;
        if (sp.cone && l > 1 && Math.acos(Math.max(-1, Math.min(1, (vx * d[0] + vz * d[2]) / l))) > sp.cone) continue;
        if (!los(o, chest(t))) continue;
        hurt(t, sp.dmg, p); if (sp.stun) addFx(t, 'stun', sp.stun, 1); if (sp.slow) addFx(t, 'slow', sp.slowT, sp.slow);
        if ((sp.knock || sp.up) && t.alive) imp(t, { k: [vx / l * (sp.knock || 0), sp.up || 3, vz / l * (sp.knock || 0)] });
      }
      for (const dep of S.deps) if (dep.team !== p.team && Math.hypot(dep.x - p.x, dep.z - p.z) < sp.r) hurtDep(dep, sp.dmg, p);
      ev('w', p.id, sp.r, sp.color || 0xffffff, sp.cone ? 1 : 0);
    },
    hook(p, sp) {
      const o = eye(p), r = trace(p, o, aimDir(p.yaw, p.pitch), sp.range, { pad: .35 });
      ev('t', p.id, r1(r.x), r1(r.y), r1(r.z), sp.color);
      if (r.pl) {
        const t = r.pl; hurt(t, sp.dmg, p);
        if (t.alive) { const l = dist2(t, p) || 1; addFx(t, 'stun', .6, 1); imp(t, { d: [(p.x - t.x) / l, null, (p.z - t.z) / l, Math.max(0, l - 1.8) / .3, .3] }); }
      } else if (r.dep) hurtDep(r.dep, sp.dmg, p);
    },
    volley(p, sp) { p.volley = { n: sp.n, gap: sp.gap, t: 0, proj: sp.proj }; },
    throw(p, sp) { const g = sp.proj.grav ? .1 : 0; spawnProj(p, eye(p), aimDir(p.yaw, Math.min(1.5, p.pitch + g)), sp.proj); ev('f', p.id); },
    zone(p, sp) {
      let x = p.x, y = p.y, z = p.z;
      if (sp.at === 'aim') { const o = eye(p), d = aimDir(p.yaw, p.pitch), r = rayWorld(o, d, sp.range); x = o[0] + d[0] * (r.t - .3); z = o[2] + d[2] * (r.t - .3); y = floorAt(x, o[1] + d[1] * (r.t - .3), z); }
      else y = floorAt(x, y, z);
      addZone(p, x, y, z, sp);
    },
    strike(p, sp) {
      const o = eye(p), d = aimDir(p.yaw, p.pitch), r = rayWorld(o, d, sp.range), x = o[0] + d[0] * (r.t - .3), z = o[2] + d[2] * (r.t - .3), y = floorAt(x, o[1] + d[1] * (r.t - .3), z);
      S.strikes.push({ x, y, z, r: sp.r, t: sp.delay, dmg: sp.dmg, o: p, color: sp.color }); ev('s', r1(x), r1(y), r1(z), sp.r, sp.delay, sp.color);
    },
    line(p, sp) {
      const o = eye(p), d = aimDir(p.yaw, p.pitch), max = rayWorld(o, d, sp.range).t;
      for (const t of S.players) {
        if (!t.alive || t === p) continue; const c = chest(t), v = [c[0] - o[0], c[1] - o[1], c[2] - o[2]], along = v[0] * d[0] + v[1] * d[1] + v[2] * d[2]; if (along < 0 || along > max) continue;
        const off = Math.hypot(v[0] - d[0] * along, v[1] - d[1] * along, v[2] - d[2] * along); if (off > sp.w / 2 + t.r) continue;
        if (t.team === p.team) { heal(t, sp.heal, p); ev('b', t.id, sp.color); } else hurt(t, sp.dmg, p);
      }
      heal(p, sp.heal * .5, null);
      ev('l', p.id, r1(o[0] + d[0] * max), r1(o[1] + d[1] * max), r1(o[2] + d[2] * max), sp.color);
    },
    barrier(p, sp) { S.deps.push({ id: S.nextId++, kind: 'barrier', team: p.team, o: p, follow: true, x: p.x, y: p.y, z: p.z, yaw: p.yaw, w: sp.w, h: sp.h, hp: sp.hp, maxHp: sp.hp, t: sp.dur, color: sp.color }); },
    dome(p, sp) { S.deps.push({ id: S.nextId++, kind: 'dome', team: p.team, o: p, x: p.x, y: p.y, z: p.z, yaw: 0, r: sp.r, hp: sp.hp, maxHp: sp.hp, t: sp.dur, color: sp.color }); },
    wall(p, sp) {
      const d = flat(p), alongZ = Math.abs(d[0]) > Math.abs(d[2]), x = p.x + d[0] * sp.dist, z = p.z + d[2] * sp.dist, y = floorAt(x, p.y + 1, z);
      const dep = { id: S.nextId++, kind: 'wall', team: p.team, o: p, x, y, z, yaw: 0, wx: alongZ ? 1 : sp.w, wz: alongZ ? sp.w : 1, h: sp.h, hp: sp.hp, maxHp: sp.hp, t: sp.dur };
      for (const q of S.players) if (q.alive && q.x + q.r > x - dep.wx / 2 && q.x - q.r < x + dep.wx / 2 && q.z + q.r > z - dep.wz / 2 && q.z - q.r < z + dep.wz / 2 && q.y < y + sp.h && q.y + q.h > y) return false;
      S.deps.push(dep); rebuildSolids();
    },
    deploy(p, sp) {
      const d = flat(p), n = sp.n || 1;
      for (let i = 0; i < n; i++) {
        const side = n > 1 ? (i - (n - 1) / 2) * 5 : 0; let x = p.x + d[0] * 2 - d[2] * side, z = p.z + d[2] * 2 + d[0] * side;
        if (hitBox(x, p.y + .7, z, .5, 1.2)) { x = p.x - d[2] * side * .4; z = p.z + d[0] * side * .4; }
        S.deps.push({ id: S.nextId++, kind: sp.kind, team: p.team, o: p, x, y: floorAt(x, p.y + 1, z), z, yaw: p.yaw, hp: sp.hp, maxHp: sp.hp, t: sp.dur, sp, acc: 0 });
      }
    }
  };
  const useAbility = S.useAbility = function (p, slot) {
    const h = H[p.hero], sp = slot === 2 ? h.ult : slot === 0 ? h.a1 : h.a2;
    if (!p.alive || p.fx.stun || S.phase !== 'play') return false;
    if (slot === 2) { if (p.ult < 100) return false; } else if (p.cd[slot] > 0) return false;
    if (ABIL[sp.do](p, sp) === false) return false;
    if (!(sp.fx && sp.fx.invis)) delete p.fx.invis;
    if (slot === 2) { p.ult = 0; ev('u', p.id); } else p.cd[slot] = sp.cd * (S.modeId === 'range' ? .35 : S.rules.cd || 1);
    ev('a', p.id, slot);
    return true;
  };

  /* ---------------- game modes ---------------- */
  const count = (x, z, r) => { const n = [0, 0]; for (const p of S.players) if (p.alive && Math.hypot(p.x - x, p.z - z) < r && p.y < 4) n[p.team]++; return n; };
  function win(team) { if (S.over) return; S.over = { winner: team, t: S.time }; ev('over', team); }
  function pathPos(prog) {
    const P = S.map.path; let left = prog;
    for (let i = 0; i < P.length - 1; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (left <= l) { const k = left / l; return [P[i][0] + (P[i + 1][0] - P[i][0]) * k, P[i][1] + (P[i + 1][1] - P[i][1]) * k, Math.atan2(-(P[i + 1][0] - P[i][0]), -(P[i + 1][1] - P[i][1]))]; } left -= l; }
    const e = P[P.length - 1]; return [e[0], e[1], 0];
  }
  S.pathPos = pathPos;
  const MODE = S.MODE = {
    control: {
      init() { S.obj = { owner: -1, cap: 0, capTeam: -1, score: [0, 0], on: [0, 0] }; },
      tick(dt) {
        const o = S.obj, pt = o.pt || S.map.point, n = count(pt.x, pt.z, pt.r); o.on = n;
        const solo = n[0] > 0 && n[1] === 0 ? 0 : n[1] > 0 && n[0] === 0 ? 1 : -1;
        if (solo >= 0 && solo !== o.owner) {
          if (o.capTeam !== solo) { o.capTeam = solo; o.cap = 0; }
          o.cap += dt / 5 * (1 + .3 * (Math.min(n[solo], 3) - 1));
          if (o.cap >= 1) { o.owner = solo; o.cap = 0; o.capTeam = -1; ev('cap', solo); }
        } else if (n[0] === 0 && n[1] === 0) { o.cap = Math.max(0, o.cap - dt / 4); if (!o.cap) o.capTeam = -1; }
        if (o.owner >= 0) { o.score[o.owner] += dt * 100 / 90; if (o.score[o.owner] >= 100) { if (n[1 - o.owner] > 0) o.score[o.owner] = 99.9; else { o.score[o.owner] = 100; win(o.owner); } } }
      },
      goal(p) { const pt = S.obj.pt || S.map.point; return [pt.x, pt.z, pt.r - 1.5]; }
    },
    escort: {
      init() {
        const P = S.map.path; let total = 0, cp = 0; for (let i = 0; i < P.length - 1; i++) { if (i === S.map.checkpoint) cp = total; total += Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); }
        S.obj = { prog: 0, total, cpAt: cp, cp: 0, time: 240, x: P[0][0], z: P[0][1], yaw: 0, on: [0, 0], idle: 0 };
      },
      tick(dt) {
        const o = S.obj, n = count(o.x, o.z, 6.5); o.on = n;
        if (n[0] > 0 && n[1] === 0) { o.prog += (1.5 + .3 * Math.min(n[0] - 1, 2)) * (S.map.grow || 1) * dt; o.idle = 0; }
        else if (n[0] === 0) { o.idle += dt; if (o.idle > 7) o.prog = Math.max(o.cp ? o.cpAt : 0, o.prog - .7 * (S.map.grow || 1) * dt); }
        if (!o.cp && o.prog >= o.cpAt) { o.cp = 1; o.time += 90; ev('cp'); }
        const pp = pathPos(o.prog); o.x = pp[0]; o.z = pp[1]; o.yaw = pp[2];
        for (const p of S.players) if (p.alive && p.team === 0 && Math.hypot(p.x - o.x, p.z - o.z) < 6.5) heal(p, 10 * dt, null);
        if (o.prog >= o.total) { o.prog = o.total; win(0); return; }
        o.time -= dt; if (o.time <= 0) { o.time = 0; if (n[0] === 0) win(1); }
      },
      goal(p) { const o = S.obj; if (p.team === 0) return [o.x, o.z, 3.5]; const a = pathPos(Math.min(o.total, o.prog + (p.id % 2 ? 2 : 9))); return [a[0], a[1], 3.5]; }
    },
    ctf: {
      init() { const F = S.map.flags; S.obj = { score: [0, 0], time: 600, f: F.map(f => ({ x: f[0], y: 0, z: f[1], st: 0, c: -1, t: 0 })) }; },
      tick(dt) {
        const o = S.obj, F = S.map.flags;
        o.f.forEach((f, fi) => {
          if (f.st === 1) {
            const c = S.players[f.c];
            if (!c || !c.alive) { f.st = 2; f.c = -1; f.t = 12; f.y = c ? floorAt(f.x, f.y + .5, f.z) : 0; ev('drop', fi); }
            else {
              f.x = c.x; f.y = c.y; f.z = c.z; delete c.fx.invis;
              const home = F[c.team]; if ((S.rules.anyScore || o.f[c.team].st === 0) && Math.hypot(c.x - home[0], c.z - home[1]) < 2.6) { o.score[c.team]++; f.st = 0; f.c = -1; f.x = F[fi][0]; f.y = 0; f.z = F[fi][1]; ev('score', c.team, c.id); if (o.score[c.team] >= (S.rules.flagTo || 3)) win(c.team); }
            }
          } else {
            for (const p of S.players) {
              if (!p.alive || Math.hypot(p.x - f.x, p.z - f.z) > 1.9 || Math.abs(p.y - f.y) > 2.5) continue;
              if (p.team !== fi) { f.st = 1; f.c = p.id; ev('take', fi, p.id); break; }
              else if (f.st === 2) { f.st = 0; f.x = F[fi][0]; f.y = 0; f.z = F[fi][1]; ev('ret', fi); break; }
            }
            if (f.st === 2) { f.t -= dt; if (f.t <= 0) { f.st = 0; f.x = F[fi][0]; f.y = 0; f.z = F[fi][1]; ev('ret', fi); } }
          }
        });
        o.time -= dt; if (o.time <= 0 && !S.over) win(o.score[0] > o.score[1] ? 0 : o.score[1] > o.score[0] ? 1 : 2);
      },
      goal(p) {
        const o = S.obj, F = S.map.flags, mine = o.f[p.team], theirs = o.f[1 - p.team];
        if (theirs.st === 1 && theirs.c === p.id) return [F[p.team][0], F[p.team][1], .5];
        if (mine.st !== 0 && (p.id % 3 !== 1 || mine.st === 2)) return [mine.x, mine.z, .5];
        if (p.ai && p.ai.slot === 0) return [F[p.team][0] + (p.team ? -5 : 5), F[p.team][1], 4];
        if (theirs.st === 1) { const c = S.players[theirs.c]; return [c.x, c.z, 4]; }
        return [theirs.x, theirs.z, .5];
      }
    },
    tdm: {
      init() { S.obj = { score: [0, 0], time: 360 }; },
      onKill(t, src) { if (src && src.team !== t.team) { S.obj.score[src.team]++; if (S.obj.score[src.team] >= (S.rules.koTo || 25)) win(src.team); } },
      tick(dt) { const o = S.obj; o.time -= dt; if (o.time <= 0 && !S.over) win(o.score[0] > o.score[1] ? 0 : o.score[1] > o.score[0] ? 1 : 2); },
      goal(p) { let b = null, bd = 1e9; for (const e of enemies(p)) { const d = dist2(e, p); if (d < bd) { bd = d; b = e; } } return b ? [b.x, b.z, 6] : [0, 0, 8]; }
    },
    range: { init() { S.obj = {}; }, tick() { }, goal(p) { return [p.x, p.z, 1]; } }
  };

  /* ---- more ways to play, each built on one of the modes above ---- */
  for (const id of ['mystery', 'moon', 'turbo', 'glass', 'swift']) MODE[id] = MODE.tdm;   /* Team Battle with one rule changed (see GC.MODES) */
  MODE.quickflag = MODE.ctf;
  /* Last Team Standing: nobody comes back until the round is over. First to 3 rounds. */
  MODE.elim = {
    init() { S.obj = { score: [0, 0], time: 100, round: 1, pause: 0, alive: [5, 5] }; },
    tick(dt) {
      const o = S.obj;
      if (o.pause > 0) { o.pause -= dt; if (o.pause <= 0) { o.round++; o.time = 100; for (const p of S.players) spawn(p); } return; }
      const al = [0, 0], hp = [0, 0]; for (const p of S.players) if (p.alive) { al[p.team]++; hp[p.team] += p.hp; }
      o.alive = al; o.time -= dt;
      let w = -1;
      if (!al[0] && !al[1]) w = 2; else if (!al[0]) w = 1; else if (!al[1]) w = 0; else if (o.time <= 0) w = al[0] !== al[1] ? (al[0] > al[1] ? 0 : 1) : hp[0] >= hp[1] ? 0 : 1;
      if (w >= 0) { if (w < 2) o.score[w]++; ev('round', w); if (w < 2 && o.score[w] >= 3) win(w); else o.pause = 4; }
    },
    goal: MODE.tdm.goal
  };
  /* Coin Rush: a knocked-out hero drops coins. Walk over coins to bank them for your team. */
  MODE.coins = {
    init() { S.obj = { score: [0, 0], time: 420, coins: [], n: 1 }; },
    onKill(t) { const o = S.obj; for (let i = 0; i < 3; i++) { const a = Math.random() * 6.28; o.coins.push([o.n++, Math.round((t.x + Math.cos(a) * 1.3) * 10) / 10, Math.round(t.y * 10) / 10, Math.round((t.z + Math.sin(a) * 1.3) * 10) / 10]); } if (o.coins.length > 60) o.coins.splice(0, o.coins.length - 60); },
    tick(dt) {
      const o = S.obj;
      for (let i = o.coins.length - 1; i >= 0; i--) { const c = o.coins[i]; for (const p of S.players) if (p.alive && Math.hypot(p.x - c[1], p.z - c[3]) < 1.9 && Math.abs(p.y - c[2]) < 3) { o.coins.splice(i, 1); o.score[p.team]++; ev('coin', p.id); if (o.score[p.team] >= 60) win(p.team); break; } }
      o.time -= dt; if (o.time <= 0 && !S.over) win(o.score[0] > o.score[1] ? 0 : o.score[1] > o.score[0] ? 1 : 2);
    },
    goal(p) { let b = null, bd = 35; for (const c of S.obj.coins) { const d = Math.hypot(c[1] - p.x, c[3] - p.z); if (d < bd) { bd = d; b = c; } } return b ? [b[1], b[3], .5] : MODE.tdm.goal(p); }
  };
  /* Health kits: a few fixed spots in every arena. A hurt hero who walks over a ready kit gets 80 health back; the kit returns after 20 seconds. */
  S.kitSpots = function () {
    const M = S.map; if (M.kits) return M.kits; const hx = M.half[0], hz = M.half[1], nav = M.nav, out = [];
    const free = (x, z) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const a = Math.floor(x - nav.ox) + i, b = Math.floor(z - nav.oz) + j; if (a < 0 || b < 0 || a >= nav.nx || b >= nav.nz || nav.grid[a + b * nav.nx]) return false; } return true; };
    const far = (x, z) => M.spawns.every(s => Math.hypot(s[0] - x, s[1] - z) > 14);
    for (const [fx, fz] of [[.42, .72], [.42, -.72], [.16, .5], [.16, -.5], [.3, 0], [.6, .3], [.6, -.3], [.5, .5], [.5, -.5]]) { const x = Math.round(fx * hx), z = Math.round(fz * hz); if (out.length < 6 && free(x, z) && free(-x, -z) && far(x, z) && far(-x, -z)) out.push([x, z], [-x, -z]); }
    return M.kits = out;
  };
  function tickKits(dt) {
    const ks = S.obj.kits, sp = S.kitSpots(); if (!ks) return;
    for (let i = 0; i < ks.length; i++) {
      if (ks[i] > 0) { ks[i] = Math.max(0, Math.round((ks[i] - dt) * 100) / 100); continue; }
      for (const p of S.players) if (p.alive && p.hp < p.maxHp && Math.hypot(p.x - sp[i][0], p.z - sp[i][1]) < 1.8 && p.y < 3) { heal(p, 80, null); ks[i] = 20; ev('kit', p.id); break; }
    }
  }
  /* Roaming Point: Hold the Point, but the point moves to a new place every 45 seconds. */
  function roamSpots() {
    if (S.map.roamSpots) return S.map.roamSpots;
    const M = S.map, hx = M.half[0], hz = M.half[1], nav = M.nav, out = [];
    const free = (x, z) => { for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const a = Math.floor(x - nav.ox) + i, b = Math.floor(z - nav.oz) + j; if (a < 0 || b < 0 || a >= nav.nx || b >= nav.nz || nav.grid[a + b * nav.nx]) return false; } return true; };
    for (const [fx, fz] of [[0, 0], [-.3, -.55], [.3, .55], [-.3, .55], [.3, -.55], [0, -.6], [0, .6], [-.18, 0], [.18, 0]]) { const x = fx * hx, z = fz * hz; if (free(x, z)) out.push([x, z]); }
    return out.length ? out : [[M.point.x, M.point.z]];
  }
  MODE.roam = {
    init() { MODE.control.init(); const sp = roamSpots(), o = S.obj; o.spots = sp; o.pi = 0; o.move = 45; o.pt = { x: sp[0][0], z: sp[0][1], r: S.map.point.r * .85 }; },
    tick(dt) {
      const o = S.obj; o.move -= dt;
      if (o.move <= 0 && o.spots.length > 1) { o.pi = (o.pi + 1 + (Math.random() * (o.spots.length - 1) | 0)) % o.spots.length; o.pt = { x: o.spots[o.pi][0], z: o.spots[o.pi][1], r: o.pt.r }; o.move = 45; o.owner = -1; o.cap = 0; o.capTeam = -1; ev('move'); }
      MODE.control.tick(dt);
    },
    goal: MODE.control.goal
  };
  /* Tug of War: the cart starts in the middle. Blue pushes it one way, Red pushes it back. */
  MODE.tug = {
    init() { MODE.escort.init(); const o = S.obj; o.prog = o.total / 2; o.cpAt = o.total / 2; o.cp = 1; o.time = 300; const pp = pathPos(o.prog); o.x = pp[0]; o.z = pp[1]; o.yaw = pp[2]; },
    tick(dt) {
      const o = S.obj, n = count(o.x, o.z, 6.5); o.on = n;
      const dir = n[0] > 0 && n[1] === 0 ? 1 : n[1] > 0 && n[0] === 0 ? -1 : 0;
      if (dir) o.prog += dir * (1.5 + .3 * Math.min(n[dir > 0 ? 0 : 1] - 1, 2)) * (S.map.grow || 1) * dt;
      o.dir = dir; o.prog = Math.max(0, Math.min(o.total, o.prog));
      const pp = pathPos(o.prog); o.x = pp[0]; o.z = pp[1]; o.yaw = pp[2];
      if (o.prog >= o.total) { win(0); return; } if (o.prog <= 0) { win(1); return; }
      o.time -= dt; if (o.time <= 0) { o.time = 0; if (!dir && !(n[0] && n[1])) { const h = o.total / 2; win(Math.abs(o.prog - h) < 1 ? 2 : o.prog > h ? 0 : 1); } }
    },
    goal(p) { const o = S.obj; return [o.x, o.z, 3.5]; }
  };

  /* ---------------- starting a match ---------------- */
  /* cfg: { mode, humans: [{ name, remote, hero }], bots: true, diff: 0..2 } */
  S.start = function (cfg) {
    S.setMode(cfg.mode); S.mapId = GC.pickMap(cfg.mode, cfg.map); S.map = GC.MAPS[S.mapId]; S.players = []; S.projs = []; S.deps = []; S.zones = []; S.strikes = []; S.ev = []; S.imp = []; S.time = 0; S.over = null; S.nextId = 1;
    S.diff = cfg.diff == null ? 1 : cfg.diff; S.botDmg = [.55, .8, 1][S.diff]; rebuildSolids();
    const size = cfg.mode === 'range' ? 5 : 5, tn = [0, 0];
    cfg.humans.forEach((hm, i) => { const team = cfg.mode === 'range' ? 0 : hm.team != null ? hm.team : tn[0] <= tn[1] ? 0 : 1; tn[team]++; const p = mkPlayer(S.players.length, hm.name, team, hm.hero || 5, false); p.remote = !!hm.remote; p.key = hm.key; S.players.push(p); });
    if (cfg.bots || cfg.mode === 'range') for (let t = 0; t < 2; t++) { const want = cfg.mode === 'range' ? (t === 0 ? 2 + tn[0] : 5) : size; while (tn[t] < want) { tn[t]++; const p = mkPlayer(S.players.length, '', t, 0, true); S.players.push(p); } }
    assignBots(true);
    MODE[S.modeId].init(); S.obj.kits = S.kitSpots().map(() => 0);
    S.phase = 'setup'; S.setupT = cfg.mode === 'range' ? 0 : cfg.setup == null ? 30 : cfg.setup;
    for (const p of S.players) { setHero(p, p.hero); spawn(p); }
    S.rosterDirty = true;
  };
  /* give the computer players heroes that fill out each team: 1 tank, 2 damage, 2 support */
  function assignBots(first) {
    for (let t = 0; t < 2; t++) {
      const team = S.players.filter(p => p.team === t), used = {}, need = { tank: 1, damage: 2, support: 2 };
      team.filter(p => !p.bot).forEach(p => { used[p.hero] = 1; need[H[p.hero].role]--; });
      let slot = 0;
      for (const p of team.filter(p => p.bot)) {
        let role = S.modeId === 'range' ? ['tank', 'damage', 'support'][slot % 3] : need.tank > 0 ? 'tank' : need.support > 0 && need.support >= need.damage ? 'support' : need.damage > 0 ? 'damage' : 'support';
        need[role]--; const pool = H.filter(h => h.role === role && !used[h.i]), h = pool[Math.random() * pool.length | 0] || H[0];
        used[h.i] = 1; setHero(p, h.i); p.name = h.name; GC.botInit(p, S.diff, slot++); if (S.modeId === 'range') p.ai.dummy = true;
      }
    }
  }
  /* someone joins while a match is running: they take over a computer player (the smaller team first) */
  S.takeBot = function (name, key) {
    const n = [0, 1].map(t => S.players.filter(p => p.team === t && !p.bot).length), order = n[0] <= n[1] ? [0, 1] : [1, 0];
    /* seats whose player dropped are kept for them while any other computer player is free */
    for (const held of [false, true]) for (const t of order) { const b = S.players.find(p => p.bot && p.team === t && !!p.tok === held); if (b) return S.seat(b, name, key); }
    return null;
  };
  S.seat = function (b, name, key) { b.bot = false; b.ai = null; b.remote = true; b.name = name; b.key = key; b.inp = { mx: 0, mz: 0, jump: false, fire: false, alt: false, press: [] }; b.tpSeq++; S.imp.push([b.id, { tp: [b.x, b.y, b.z, b.yaw], q: b.tpSeq }]); S.rosterDirty = true; return b; };
  /* someone leaves: a computer player takes their place */
  S.toBot = function (p) { p.bot = true; p.remote = false; p.name = H[p.hero].name; GC.botInit(p, S.diff, p.id); p.inp = { mx: 0, mz: 0, jump: false, fire: false, alt: false, press: [] }; S.rosterDirty = true; };

  /* ---------------- one step of the match (host) ---------------- */
  S.tick = function (dt) {
    if (S.over) return;
    S.time += dt;
    if (S.phase === 'setup') { S.setupT -= dt; if (S.setupT > 3 && S.players.some(p => !p.bot) && S.players.every(p => p.bot || p.picked)) S.setupT = 3; if (S.setupT <= 0) { S.phase = 'play'; assignBots(); for (const p of S.players) if (p.bot) spawn(p); S.rosterDirty = true; ev('go'); } }
    const live = S.phase === 'play', fast = S.modeId === 'range';
    for (const p of S.players) {
      for (const k in p.fx) { p.fx[k].t -= dt; if (p.fx[k].t <= 0) delete p.fx[k]; }
      if (!p.alive) { p.respawn -= dt; if (p.respawn <= 0) spawn(p); p.inp.press.length = 0; continue; }
      p.sm = !live || p.fx.stun || p.fx.root ? 0 : fxv(p, 'speed', 1) * fxv(p, 'slow', 1);
      if (p.bot && live) GC.botThink(p, dt);
      if (!p.remote) control(p, dt);
      if (!live) { p.inp.press.length = 0; continue; }
      p.cd[0] = Math.max(0, p.cd[0] - dt); p.cd[1] = Math.max(0, p.cd[1] - dt);
      if (!(p.bot && p.ai.dummy)) p.ult = Math.min(100, p.ult + dt * (fast ? 6 : .55));
      for (const s of p.inp.press) { if (s === 3) { const w = H[p.hero].weapon; if (w.ammo && p.ammo < w.ammo && p.reload <= 0) { p.reload = w.reload; ev('rl', p.id); } } else useAbility(p, s); }
      p.inp.press.length = 0;
      tickWeapon(p, dt);
      if (p.volley) { const v = p.volley; v.t -= dt; if (v.t <= 0) { v.t = v.gap; v.n--; spawnProj(p, eye(p), spreadDir(aimDir(p.yaw, p.pitch), .03), v.proj); if (v.n <= 0) p.volley = null; } }
      if (p.dashHit) {
        const dh = p.dashHit; dh.t -= dt;
        for (const t of enemies(p)) if (!dh.hit[t.id] && dist2(t, p) < p.r + t.r + .7 && Math.abs(t.y - p.y) < 2.2) {
          dh.hit[t.id] = 1; hurt(t, dh.sp.dmg || 0, p); if (dh.sp.stun) addFx(t, 'stun', dh.sp.stun, 1);
          if (dh.sp.knock && t.alive) { const l = dist2(t, p) || 1; imp(t, { k: [(t.x - p.x) / l * dh.sp.knock, 4, (t.z - p.z) / l * dh.sp.knock] }); }
        }
        if (dh.t <= 0) p.dashHit = null;
      }
      if (p.slam) { p.slam.arm -= dt; if (p.slam.arm <= 0 && p.onGround) { const sp = p.slam.sp; p.slam = null; explode(p.x, p.y + .3, p.z, sp.slamR, sp.slam, p, { knock: sp.knock, color: 0xd9d9d9 }); } }
      const h = H[p.hero];
      if (h.aura) for (const t of allies(p)) if (Math.hypot(t.x - p.x, t.y - p.y, t.z - p.z) < h.aura.r) heal(t, h.aura.heal * dt, t === p ? null : p);
      if (p.fx.trail) { p.trailT = (p.trailT || 0) - dt; if (p.trailT <= 0) { p.trailT = .22; addZone(p, p.x, floorAt(p.x, p.y, p.z), p.z, { r: 2.3, dur: 3, dmgs: 45 }, 0xff5a2a); } }
      if (S.time - p.hurtT > 6 && !(p.bot && p.ai.dummy)) heal(p, 20 * dt, null);
      if (p.shield > 0) { p.shieldT -= dt; if (p.shieldT <= 0) p.shield = Math.max(0, p.shield - 100 * dt); }
    }
    /* flying shots */
    for (let i = S.projs.length - 1; i >= 0; i--) {
      const pr = S.projs[i], w = pr.w; pr.life -= dt; pr.vy -= pr.g * dt;
      const d = [pr.vx * dt, pr.vy * dt, pr.vz * dt], len = Math.hypot(d[0], d[1], d[2]) || 1e-6; d[0] /= len; d[1] /= len; d[2] /= len;
      const r = trace(pr.o, [pr.x, pr.y, pr.z], d, len, { heal: w.heal, pad: w.size || .15 });
      if (r.t < len || pr.life <= 0 || r.y <= .02) {
        const x = r.x, y = Math.max(.05, r.y), z = r.z;
        if (r.pl) { if (r.pl.team === pr.team) { heal(r.pl, w.heal, pr.o); ev('b', r.pl.id, w.color); } else { const crit = r.head && w.crit; hurt(r.pl, w.dmg * (crit ? w.crit : 1), pr.o, { crit }); if (w.stun && !w.splash) addFx(r.pl, 'stun', w.stun, 1); } }
        else if (r.dep) hurtDep(r.dep, w.dmg || w.splashDmg || 0, pr.o);
        if (w.splash) explode(x, y, z, w.splash, w.splashDmg, pr.o, { skip: r.pl && r.pl.team !== pr.team ? r.pl : null, stun: w.stun, color: w.color });
        if (w.zone) addZone(pr.o, x, floorAt(x, y, z), z, w.zone);
        ev('x', pr.id, r1(x), r1(y), r1(z)); S.projs.splice(i, 1);
      } else { pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.z += pr.vz * dt; }
    }
    /* zones on the ground work four times a second */
    for (let i = S.zones.length - 1; i >= 0; i--) {
      const z = S.zones[i], sp = z.sp; z.t -= dt; z.acc += dt;
      if (z.acc >= .25) {
        z.acc -= .25;
        for (const p of S.players) {
          if (!p.alive || Math.hypot(p.x - z.x, p.z - z.z) > z.r + p.r || Math.abs(p.y - z.y) > 3.5) continue;
          if (p.team === z.team) { if (sp.heal) heal(p, sp.heal * .25, z.o); if (sp.boost) addFx(p, 'dmgz', .4, sp.boost); }
          else { if (sp.dmgs) hurt(p, sp.dmgs * .25, z.o); if (sp.slow) addFx(p, 'slow', .4, sp.slow); if (sp.root) addFx(p, 'root', .4, 1); }
        }
      }
      if (z.t <= 0) S.zones.splice(i, 1);
    }
    /* shields, walls, flowers and turrets */
    for (let i = S.deps.length - 1; i >= 0; i--) {
      const d = S.deps[i]; d.t -= dt;
      if (d.follow) { const o = d.o, f = flat(o); d.x = o.x + f[0] * 1.9; d.y = o.y; d.z = o.z + f[2] * 1.9; d.yaw = o.yaw; }
      if (d.kind === 'sprout') { d.acc += dt; if (d.acc >= .25) { d.acc -= .25; for (const p of S.players) if (p.alive && p.team === d.team && Math.hypot(p.x - d.x, p.y - d.y, p.z - d.z) < d.sp.r) heal(p, d.sp.heal * .25, d.o); } }
      if (d.kind === 'turret') {
        d.acc -= dt;
        if (d.acc <= 0) {
          d.acc = d.sp.rate; const o = [d.x, d.y + 1.2, d.z]; let best = null, bd = d.sp.range;
          for (const t of S.players) if (t.alive && t.team !== d.team && !t.fx.invis) { const l = Math.hypot(t.x - d.x, t.z - d.z); if (l < bd && los(o, chest(t))) { bd = l; best = t; } }
          if (best) { const c = chest(best); d.yaw = Math.atan2(-(c[0] - o[0]), -(c[2] - o[2])); hurt(best, d.sp.dmg, d.o); ev('tt', d.id, r1(c[0]), r1(c[1]), r1(c[2])); }
        }
      }
      if (d.t <= 0 || d.hp <= 0) removeDep(i);
    }
    for (let i = S.strikes.length - 1; i >= 0; i--) { const s = S.strikes[i]; s.t -= dt; if (s.t <= 0) { explode(s.x, s.y + .3, s.z, s.r, s.dmg, s.o, { color: s.color, knock: 6 }); S.strikes.splice(i, 1); } }
    if (live) { MODE[S.modeId].tick(dt); tickKits(dt); }
  };
})();

/* Genre Clash: computer players. They fill the empty places on both teams so a match can be practiced alone.
   Each one finds a path to the objective, picks the nearest enemy it can see, aims (not perfectly), and uses its powers.
   diff: 0 easy, 1 normal, 2 hard. */
(function () {
  'use strict';
  const GC = window.GC, H = GC.HEROES, S = GC.S;
  const blank = () => ({ mx: 0, mz: 0, jump: false, fire: false, alt: false, press: [] });
  GC.botInit = function (p, diff, slot) {
    p.ai = { diff, slot: slot || 0, path: null, pi: 0, repath: Math.random() * .5, think: Math.random() * .3, tgt: null, heal: null, seen: 0, strafe: Math.random() < .5 ? 1 : -1, strafeT: 1, stuck: 0, lx: 0, lz: 0, err: [0, 0], errT: 0, off: [0, 0], offT: 0, abT: 1 + Math.random() * 2, dummy: false, gx: 0, gz: 0, gr: 1 };
    p.inp = blank();
  };

  /* ---- finding a way: A* on the map's grid ---- */
  function freeCell(nav, i, j) {
    const ok = (a, b) => a >= 0 && b >= 0 && a < nav.nx && b < nav.nz && !nav.grid[a + b * nav.nx];
    if (ok(i, j)) return [i, j];
    for (let r = 1; r < 7; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if ((Math.abs(a) === r || Math.abs(b) === r) && ok(i + a, j + b)) return [i + a, j + b];
    return null;
  }
  function findPath(sx, sz, gx, gz) {
    const nav = S.map.nav, nx = nav.nx, nz = nav.nz, cell = (x, z) => [Math.max(0, Math.min(nx - 1, Math.floor(x - nav.ox))), Math.max(0, Math.min(nz - 1, Math.floor(z - nav.oz)))];
    const a = cell(sx, sz), b = cell(gx, gz), s = freeCell(nav, a[0], a[1]), g = freeCell(nav, b[0], b[1]); if (!s || !g) return null;
    const N = nx * nz, cost = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), done = new Uint8Array(N), heap = [], gi = g[0] + g[1] * nx, si = s[0] + s[1] * nx;
    const hh = i => { const dx = Math.abs(i % nx - g[0]), dz = Math.abs((i / nx | 0) - g[1]); return Math.max(dx, dz) + .41 * Math.min(dx, dz); };
    const push = (i, f) => { heap.push([f, i]); let c = heap.length - 1; while (c > 0) { const q = (c - 1) >> 1; if (heap[q][0] <= heap[c][0]) break; const t = heap[q]; heap[q] = heap[c]; heap[c] = t; c = q; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let c = 0; for (;;) { let l = c * 2 + 1, r = l + 1, m = c; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === c) break; const t = heap[m]; heap[m] = heap[c]; heap[c] = t; c = m; } } return top; };
    cost[si] = 0; push(si, hh(si));
    while (heap.length) {
      const cur = pop()[1]; if (done[cur]) continue; done[cur] = 1; if (cur === gi) break;
      const ci = cur % nx, cj = cur / nx | 0;
      for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
        if (!di && !dj) continue; const ni = ci + di, nj = cj + dj; if (ni < 0 || nj < 0 || ni >= nx || nj >= nz) continue;
        const n = ni + nj * nx; if (nav.grid[n] || done[n]) continue;
        if (di && dj && (nav.grid[ci + di + cj * nx] || nav.grid[ci + nj * nx])) continue;
        const c = cost[cur] + (di && dj ? 1.41 : 1); if (c < cost[n]) { cost[n] = c; from[n] = cur; push(n, c + hh(n)); }
      }
    }
    if (from[gi] < 0 && gi !== si) return null;
    const out = []; for (let c = gi; c >= 0 && c !== si; c = from[c]) out.push([nav.ox + c % nx + .5, nav.oz + (c / nx | 0) + .5]);
    out.reverse(); return out;
  }
  GC.findPath = findPath;

  const wrap = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  const chest = t => [t.x, t.y + t.h * .6, t.z];

  GC.botThink = function (p, dt) {
    const a = p.ai, h = H[p.hero], inp = p.inp; inp.fire = false; inp.alt = false; inp.jump = false; inp.mx = 0; inp.mz = 0;
    if (a.dummy) return;
    const w = S.curWeapon(p, false), o = S.eye(p), melee = w.kind === 'melee', healer = !!(h.weapon.heal);
    /* look around: who can I see? who needs healing? */
    a.think -= dt;
    if (a.think <= 0) {
      a.think = .2 + Math.random() * .1; let best = null, bs = 1e9;
      for (const t of S.players) {
        if (!t.alive || t.team === p.team) continue; const d = Math.hypot(t.x - p.x, t.z - p.z); if (d > 48 || (t.fx.invis && d > 5)) continue;
        if (!S.los(o, chest(t))) continue; const sc = d * (.5 + .5 * t.hp / t.maxHp); if (sc < bs) { bs = sc; best = t; }
      }
      a.tgt = best; a.heal = null;
      if (healer || h.a1.ai === 'heal' || h.a2.ai === 'heal') {
        let bh = .8;
        for (const t of S.players) { if (!t.alive || t.team !== p.team || t === p) continue; const f = t.hp / t.maxHp, d = Math.hypot(t.x - p.x, t.z - p.z); if (f < bh && d < 30 && S.los(o, chest(t))) { bh = f; a.heal = t; } }
      }
    }
    if (a.tgt && !a.tgt.alive) a.tgt = null; if (a.heal && !a.heal.alive) a.heal = null;
    a.seen = a.tgt ? a.seen + dt : 0;
    const tgt = a.tgt, td = tgt ? Math.hypot(tgt.x - p.x, tgt.z - p.z) : 99;
    /* where am I going? */
    a.repath -= dt; a.offT -= dt;
    if (a.offT <= 0) { a.offT = 4 + Math.random() * 4; const an = Math.random() * 6.28, r = Math.random(); a.off = [Math.cos(an) * r, Math.sin(an) * r]; }
    if (a.repath <= 0 || !a.path) {
      a.repath = .7 + Math.random() * .5;
      let g = S.MODE[S.modeId].goal(p);
      if (tgt && (melee || (h.weapon.fall && h.weapon.fall[0] < 8)) && td < 16) g = [tgt.x, tgt.z, 0];
      else if (healer && h.weapon.kind === 'beam' && a.heal && Math.hypot(a.heal.x - p.x, a.heal.z - p.z) > 10) g = [a.heal.x, a.heal.z, 3];
      a.gx = g[0] + a.off[0] * g[2]; a.gz = g[1] + a.off[1] * g[2]; a.gr = Math.max(1.2, g[2]);
      a.path = findPath(p.x, p.z, a.gx, a.gz) || []; a.pi = 0;
    }
    let wx = 0, wz = 0; const gd = Math.hypot(a.gx - p.x, a.gz - p.z);
    while (a.pi < a.path.length && Math.hypot(a.path[a.pi][0] - p.x, a.path[a.pi][1] - p.z) < .9) a.pi++;
    if (a.pi < a.path.length) { const n = a.path[a.pi]; wx = n[0] - p.x; wz = n[1] - p.z; }
    else if (gd > .8) { wx = a.gx - p.x; wz = a.gz - p.z; }
    let l = Math.hypot(wx, wz); if (l > .01) { wx /= l; wz /= l; }
    const there = gd < a.gr + 1.5;
    if (there && !(melee && tgt)) { wx *= .2; wz *= .2; }
    if (tgt && !melee) {
      a.strafeT -= dt; if (a.strafeT <= 0) { a.strafeT = .6 + Math.random() * 1.2; a.strafe = -a.strafe; }
      const tx = (tgt.x - p.x) / (td || 1), tz = (tgt.z - p.z) / (td || 1), k = there ? .9 : .45;
      wx += -tz * a.strafe * k; wz += tx * a.strafe * k;
      if (td < 4 && !there) { wx -= tx * .6; wz -= tz * .6; }
    }
    l = Math.hypot(wx, wz); if (l > 1) { wx /= l; wz /= l; }
    /* aiming */
    let aim = null, aimAlly = false;
    if (a.heal && healer && (h.weapon.kind === 'beam' || a.heal.hp / a.heal.maxHp < .75 || !tgt)) { aim = a.heal; aimAlly = true; }
    else if (tgt) aim = tgt;
    let wantYaw, wantPitch = 0, aimDist = 0;
    if (aim) {
      const c = chest(aim); let ax = c[0], ay = c[1], az = c[2]; aimDist = Math.hypot(ax - o[0], ay - o[1], az - o[2]);
      const pw = aimAlly ? h.weapon : (h.weapon.kind === 'beam' ? h.alt : w);
      if (pw.kind === 'proj') { const tt = aimDist / pw.speed, lead = a.diff * .5; ax += aim.vx * tt * lead; az += aim.vz * tt * lead; if (pw.grav) ay += .5 * pw.grav * tt * tt; }
      wantYaw = Math.atan2(-(ax - o[0]), -(az - o[2])); wantPitch = Math.atan2(ay - o[1], Math.hypot(ax - o[0], az - o[2]));
      a.errT -= dt; if (a.errT <= 0) { a.errT = .35 + Math.random() * .3; const e = [.11, .07, .035][a.diff] * (aimAlly ? .4 : 1); a.err = [(Math.random() * 2 - 1) * e, (Math.random() * 2 - 1) * e * .6]; }
      wantYaw += a.err[0]; wantPitch += a.err[1];
    } else wantYaw = l > .1 ? Math.atan2(-wx, -wz) : p.yaw;
    const turn = [4.5, 7, 10][a.diff] * dt, dy = wrap(wantYaw - p.yaw), dp = wantPitch - p.pitch;
    p.yaw += Math.max(-turn, Math.min(turn, dy)); p.pitch += Math.max(-turn, Math.min(turn, dp));
    const off = Math.abs(wrap(wantYaw - p.yaw)) + Math.abs(wantPitch - p.pitch);
    /* move (turn world direction into "forward" and "sideways" for this hero) */
    const s = Math.sin(p.yaw), c = Math.cos(p.yaw); inp.mz = -wx * s - wz * c; inp.mx = wx * c - wz * s;
    /* shooting */
    const react = [.55, .35, .18][a.diff];
    if (aim && off < (melee ? .5 : .16) && (aimAlly || a.seen > react)) {
      if (aimAlly) { if (aimDist < (h.weapon.range || 40)) inp.fire = true; }
      else if (melee) { if (td < w.range + .5) inp.fire = true; }
      else if (h.weapon.kind === 'beam') inp.alt = true;
      else if (aimDist < (w.range || 60)) inp.fire = true;
    }
    if (!aim && h.weapon.ammo && p.ammo < h.weapon.ammo * .4 && p.reload <= 0) inp.press.push(3);
    /* powers */
    a.abT -= dt;
    if (a.abT <= 0) {
      a.abT = .4 + Math.random() * .5; const low = p.hp / p.maxHp < .45, hurtAlly = a.heal && a.heal.hp / a.heal.maxHp < .6 && Math.hypot(a.heal.x - p.x, a.heal.z - p.z) < 8;
      [h.a1, h.a2].forEach((sp, i) => {
        if (p.cd[i] > 0) return; let go = false;
        if (sp.ai === 'engage') go = tgt && td < (sp.aiR || 10) && off < .4;
        else if (sp.ai === 'escape') go = low && tgt;
        else if (sp.ai === 'heal') go = (p.hp / p.maxHp < .6 && S.time - p.hurtT < 4) || hurtAlly;
        else if (sp.ai === 'combat') go = tgt && td < 24 && off < .3 && a.seen > react;
        else if (sp.ai === 'travel') go = !tgt && gd > 16;
        if (go && Math.random() < .7) inp.press.push(i);
      });
      if (p.ult >= 100 && tgt && a.seen > .4) {
        const u = h.ult; let go;
        if (u.target === 'allies') go = S.players.filter(q => q.alive && q.team === p.team && Math.hypot(q.x - p.x, q.z - p.z) < u.r).length >= 2 || low;
        else if (u.aiR) go = td < u.aiR;
        else if (u.fx && u.fx.ultw) go = td < 12;
        else go = td < 30 && off < .3;
        if (go) inp.press.push(2);
      }
    }
    /* stuck? hop and look for a new way */
    a.stuck += dt;
    if (a.stuck > .8) {
      if (l > .5 && Math.hypot(p.x - a.lx, p.z - a.lz) < .35) { inp.jump = true; a.repath = 0; a.strafe = -a.strafe; a.offT = 0; }
      a.stuck = 0; a.lx = p.x; a.lz = p.z;
    }
  };
})();

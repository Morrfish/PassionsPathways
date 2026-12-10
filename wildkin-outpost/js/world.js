// Wildkin Outpost: isometric camp world (map, buildings, player, wild critters)
'use strict';

const TW = 76, TH = 38;      // iso tile size
const MAP = 24;              // map is MAP x MAP tiles
function iso(x, y, z) { return [(x - y) * TW / 2, (x + y) * TH / 2 - (z || 0)]; }
function unIso(sx, sy) {
  const a = sx / (TW / 2), b = sy / (TH / 2);
  return [(a + b) / 2, (b - a) / 2];
}
function rnd(seed) { // deterministic hash 0..1
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

// ---- layout ----
const GROVE = { x0: 3, y0: 2, x1: 20, y1: 6 }; // wild area (tall grass) along the top
const BUILDINGS = [
  { id: 'lab',   x: 4,  y: 8,  w: 2, d: 3, name: 'Charge Lab' },
  { id: 'tent',  x: 4,  y: 13, w: 2, d: 2, name: 'Rest Tent' },
  { id: 'tower', x: 15, y: 8,  w: 2, d: 2, name: 'Lookout Tower' },
  { id: 'arena', x: 18, y: 12, w: 1, d: 3, name: 'Arena Gate' },
  { id: 'shop',  x: 9,  y: 8,  w: 3, d: 1, name: 'Supply Stall' },
  { id: 'fire',  x: 11, y: 11, w: 1, d: 1, name: 'Campfire' },
];
const PLOT_SLOTS = [[8, 14], [12, 14], [8, 17], [12, 17], [4, 17], [16, 17]];
const PLOT_W = 3, PLOT_D = 2;

function isClearing(x, y) {
  const dx = x - 12, dy = y - 13;
  return dx * dx / 90 + dy * dy / 70 < 1;
}
function isGrove(x, y) { return x >= GROVE.x0 && x < GROVE.x1 && y >= GROVE.y0 && y < GROVE.y1; }

const World = {
  trees: [], tufts: [], groundCanvas: null, groundOff: [0, 0],
  wild: [], player: { x: 11.5, y: 12.8, tx: 11.5, ty: 12.8, dir: 1, walk: 0, onArrive: null },
  pet: { x: 10.8, y: 13.2 },
  cam: { x: 0, y: 0 }, hit: [], t: 0, particles: [],

  init() {
    this.trees = [];
    for (let y = 0; y < MAP; y++) for (let x = 0; x < MAP; x++) {
      const r = rnd(x * 31 + y * 17);
      if (this.reserved(x + 0.5, y + 0.5)) continue;
      const front = x + y > MAP + 10 || x > MAP - 4 || y > MAP - 4; // trees here would hide the camp
      if (front) { if (r < 0.35 && (x > MAP - 3 || y > MAP - 3)) this.trees.push({ x: x + 0.5, y: y + 0.5, s: 0.8 + rnd(x * 3 + y) * 0.4, kind: 2 }); continue; }
      const edge = x < 2 || y < 1;
      const nearEdge = x < 3;
      if (isGrove(x, y)) { if (r < 0.06) this.trees.push({ x: x + 0.5, y: y + 0.5, s: 0.8 + rnd(x + y * 9) * 0.4, kind: 1 }); continue; }
      if (edge && r < 0.85) this.trees.push({ x: x + 0.5, y: y + 0.5, s: 0.9 + rnd(x * 7 + y) * 0.5, kind: rnd(x + y * 3) < 0.3 ? 1 : 0 });
      else if (nearEdge && !isClearing(x, y) && r < 0.4) this.trees.push({ x: x + 0.5, y: y + 0.5, s: 0.8 + rnd(x * 5 + y) * 0.4, kind: 0 });
      else if (!isClearing(x, y) && !this.blocked(x + 0.5, y + 0.5) && r < 0.06) this.trees.push({ x: x + 0.5, y: y + 0.5, s: 0.7 + rnd(x * 3 + y) * 0.3, kind: 2 }); // bush
    }
    this.tufts = [];
    for (let i = 0; i < 90; i++) {
      this.tufts.push({ x: GROVE.x0 + rnd(i * 3.1) * (GROVE.x1 - GROVE.x0), y: GROVE.y0 + rnd(i * 7.7) * (GROVE.y1 - GROVE.y0) });
    }
    this.buildGround();
  },

  reserved(x, y) {
    for (const [px, py] of PLOT_SLOTS) if (x > px - 1 && x < px + PLOT_W + 1.5 && y > py - 1 && y < py + PLOT_D + 1.5) return true;
    for (const b of BUILDINGS) if (x > b.x - 1 && x < b.x + b.w + 2 && y > b.y - 1 && y < b.y + b.d + 2) return true;
    return false;
  },
  blocked(x, y) {
    for (const b of BUILDINGS) if (x > b.x - 0.2 && x < b.x + b.w + 0.2 && y > b.y - 0.2 && y < b.y + b.d + 0.2) return b;
    return null;
  },

  buildGround() {
    const [minx] = iso(0, MAP), [maxx] = iso(MAP, 0);
    const [, maxy] = iso(MAP, MAP);
    const w = maxx - minx, h = maxy + 40;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.translate(-minx, 0);
    this.groundOff = [minx, 0];
    for (let y = 0; y < MAP; y++) for (let x = 0; x < MAP; x++) {
      const r = rnd(x * 13 + y * 29);
      let col;
      if (isClearing(x + 0.5, y + 0.5)) {
        const dx = x + 0.5 - 12, dy = y + 0.5 - 13;
        const d = Math.sqrt(dx * dx / 90 + dy * dy / 70);
        col = d < 0.55 ? (r < 0.5 ? '#c9a46a' : '#c29c62') : (d < 0.8 ? (r < 0.4 ? '#b9a668' : '#8fbf5a') : (r < 0.5 ? '#86c255' : '#7fba4f'));
      } else if (isGrove(x, y)) col = r < 0.5 ? '#5fae4a' : '#58a645';
      else col = r < 0.5 ? '#6db84f' : '#66b14a';
      const [a0, a1] = iso(x, y), [b0, b1] = iso(x + 1, y), [c0, c1] = iso(x + 1, y + 1), [d0, d1] = iso(x, y + 1);
      g.fillStyle = col;
      g.beginPath(); g.moveTo(a0, a1); g.lineTo(b0, b1); g.lineTo(c0, c1); g.lineTo(d0, d1); g.closePath(); g.fill();
      g.strokeStyle = col; g.lineWidth = 1; g.stroke();
      // little flowers / pebbles
      if (!isClearing(x + 0.5, y + 0.5) && r > 0.86) {
        const [fx, fy] = iso(x + 0.5, y + 0.5);
        const fc = ['#fff', '#ffe46a', '#ff9ad0', '#b8a0ff'][Math.floor(r * 40) % 4];
        for (let k = 0; k < 3; k++) { g.fillStyle = fc; g.beginPath(); g.arc(fx + (k - 1) * 7, fy + (k % 2) * 4, 2.4, 0, 7); g.fill(); }
      }
    }
    // soft light patches (sun through trees)
    for (let i = 0; i < 14; i++) {
      const [lx, ly] = iso(3 + rnd(i * 4.3) * 18, 3 + rnd(i * 9.1) * 18);
      const rg = g.createRadialGradient(lx, ly, 4, lx, ly, 120);
      rg.addColorStop(0, 'rgba(255,250,200,0.16)'); rg.addColorStop(1, 'rgba(255,250,200,0)');
      g.fillStyle = rg; g.beginPath(); g.ellipse(lx, ly, 160, 80, 0, 0, 7); g.fill();
    }
    // path stones from clearing to grove gap
    for (let i = 0; i < 6; i++) {
      const [sx, sy] = iso(12 + (i % 2) * 0.3, 6.6 + i * 0.75);
      g.fillStyle = '#d8ccb0'; g.beginPath(); g.ellipse(sx, sy, 11, 5.5, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.ellipse(sx, sy + 2, 11, 4, 0, 0, Math.PI); g.fill();
    }
    this.groundCanvas = c;
  },

  // ---- wild critters ----
  spawnWild(zone) {
    this.wild = [];
    const n = 4;
    for (let i = 0; i < n; i++) this.wild.push(this.makeWild(zone));
  },
  makeWild(zone) {
    const sp = zone.pool[Math.floor(Math.random() * zone.pool.length)];
    const lv = zone.lv[0] + Math.floor(Math.random() * (zone.lv[1] - zone.lv[0] + 1));
    const stage = (zone.evoChance && Math.random() < zone.evoChance && SPECIES[sp].evo) ? 2 : 1;
    const x = GROVE.x0 + 1 + Math.random() * (GROVE.x1 - GROVE.x0 - 2);
    const y = GROVE.y0 + 0.6 + Math.random() * (GROVE.y1 - GROVE.y0 - 1.2);
    return { sp, lv, stage, x, y, tx: x, ty: y, dir: 1, t: Math.random() * 10, wait: Math.random() * 3 };
  },

  update(dt) {
    this.t += dt;
    const p = this.player;
    const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy);
    const spd = 5.2;
    if (d > 0.05) {
      const st = Math.min(d, spd * dt);
      p.x += dx / d * st; p.y += dy / d * st;
      p.walk += dt * 10;
      const [sx] = iso(dx, dy);
      if (Math.abs(sx) > 0.01) p.dir = sx > 0 ? 1 : -1;
    } else if (p.onArrive) {
      const f = p.onArrive; p.onArrive = null; f();
    } else p.walk = 0;
    // pet follows
    const pe = this.pet, fx = p.x - 0.7 * p.dir, fy = p.y + 0.4;
    const pdx = fx - pe.x, pdy = fy - pe.y, pd = Math.hypot(pdx, pdy);
    if (pd > 0.6) { pe.x += pdx / pd * Math.min(pd - 0.55, spd * 1.05 * dt); pe.y += pdy / pd * Math.min(pd - 0.55, spd * 1.05 * dt); pe.moving = true; }
    else pe.moving = false;
    const [psx] = iso(pdx, pdy); if (Math.abs(psx) > 0.02 && pd > 0.6) pe.dir = psx > 0 ? 1 : -1;
    // wild wander
    for (const w of this.wild) {
      w.t += dt;
      const wd = Math.hypot(w.tx - w.x, w.ty - w.y);
      if (wd > 0.05) {
        const st = Math.min(wd, 1.1 * dt);
        const [sx] = iso(w.tx - w.x, w.ty - w.y); if (Math.abs(sx) > 0.01) w.dir = sx > 0 ? 1 : -1;
        w.x += (w.tx - w.x) / wd * st; w.y += (w.ty - w.y) / wd * st;
      } else {
        w.wait -= dt;
        if (w.wait < 0) {
          w.wait = 1.5 + Math.random() * 3;
          w.tx = Math.max(GROVE.x0 + 0.8, Math.min(GROVE.x1 - 0.8, w.x + (Math.random() - 0.5) * 4));
          w.ty = Math.max(GROVE.y0 + 0.5, Math.min(GROVE.y1 - 0.5, w.y + (Math.random() - 0.5) * 2.5));
        }
      }
    }
    // particles
    for (const q of this.particles) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.g || 0) * dt; }
    this.particles = this.particles.filter(q => q.t < q.life);
  },

  walkTo(x, y, cb) {
    const p = this.player;
    x = Math.max(1.5, Math.min(MAP - 2, x)); y = Math.max(1.5, Math.min(MAP - 2, y));
    p.tx = x; p.ty = y; p.onArrive = cb || null;
  },

  burst(x, y, z, col, n, up) {
    const [px, py] = iso(x, y, z || 0);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = 30 + Math.random() * 90;
      this.particles.push({ x: px, y: py, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.5 - (up || 80), g: 220, t: 0, life: 0.7 + Math.random() * 0.4, col, r: 2 + Math.random() * 3 });
    }
  },

  // ---- drawing ----
  draw(ctx, W, H, S) {
    const p = this.player;
    const [px, py] = iso(p.x, p.y);
    // camera eases toward player, offset to keep player a bit low on screen
    const tx = px - W / 2, ty = py - H * (H > W * 1.3 ? 0.62 : 0.52);
    if (this.camLock) { this.cam.x += (tx - this.cam.x) * 0.12; this.cam.y += (ty - this.cam.y) * 0.12; }
    const [minx0, maxy0] = iso(0, MAP), [maxx0] = iso(MAP, 0);
    this.cam.x = Math.max(minx0 - 40, Math.min(maxx0 - W + 40, this.cam.x));
    this.cam.y = Math.max(-80, Math.min(iso(MAP, MAP)[1] - H + 40, this.cam.y));
    const cx = Math.round(this.cam.x), cy = Math.round(this.cam.y);

    // sky/forest backdrop
    ctx.fillStyle = '#2f6a35';
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.translate(-cx, -cy);
    ctx.drawImage(this.groundCanvas, this.groundOff[0], this.groundOff[1]);

    // grove fence line with gap at x 11..13
    const items = [];
    for (let x = GROVE.x0; x < GROVE.x1; x++) {
      if (x >= 11 && x <= 12) continue;
      items.push({ d: x + GROVE.y1, f: () => drawFenceSeg(ctx, x, GROVE.y1, x + 1, GROVE.y1) });
    }
    for (const tf of this.tufts) items.push({ d: tf.x + tf.y, f: () => drawTuft(ctx, tf.x, tf.y, this.t) });
    for (const tr of this.trees) items.push({ d: tr.x + tr.y, f: () => drawTree(ctx, tr, this.t) });
    this.hit = [];
    for (const b of BUILDINGS) {
      items.push({ d: b.x + b.w + b.y + b.d - 0.5, f: () => { const r = drawBuilding(ctx, b, this.t, S); this.hit.push({ kind: 'bld', id: b.id, r, d: b.x + b.y + b.w + b.d }); } });
    }
    const nPlots = S.upg.farm;
    for (let i = 0; i < nPlots; i++) {
      const [x, y] = PLOT_SLOTS[i];
      items.push({ d: x + y + 1, f: () => { const r = drawPlot(ctx, x, y, S.plots[i], this.t); this.hit.push({ kind: 'plot', id: i, r, d: x + y }); } });
    }
    if (nPlots < PLOT_SLOTS.length && UPGRADES.farm.cost[nPlots] != null) {
      const [x, y] = PLOT_SLOTS[nPlots];
      items.push({ d: x + y, f: () => { const r = drawPlotSign(ctx, x, y, UPGRADES.farm.cost[nPlots]); this.hit.push({ kind: 'buyplot', id: nPlots, r, d: x + y - 5 }); } });
    }
    for (const w of this.wild) {
      items.push({ d: w.x + w.y, f: () => {
        const [sx, sy] = iso(w.x, w.y);
        const s = 0.42;
        drawCritter(ctx, w.sp, sx, sy, { s, flip: w.dir < 0, t: w.t, stage: w.stage });
        // level tag + bob marker
        const bob = Math.sin(this.t * 4 + w.t) * 3;
        ctx.fillStyle = 'rgba(20,40,30,.75)';
        roundRect(ctx, sx - 18, sy - 74 * s * (w.stage === 2 ? 1.25 : 1) - 34 + bob, 36, 16, 8); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 11px Fredoka, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Lv ' + w.lv, sx, sy - 74 * s * (w.stage === 2 ? 1.25 : 1) - 22 + bob);
        this.hit.push({ kind: 'wild', ref: w, r: [sx - 30, sy - 60, 60, 66], d: w.x + w.y + 100 });
      } });
    }
    // pet + player
    const lead = S.team[0];
    if (lead) items.push({ d: this.pet.x + this.pet.y, f: () => { const [sx, sy] = iso(this.pet.x, this.pet.y); drawCritter(ctx, lead.sp, sx, sy, { s: 0.36, flip: this.pet.dir < 0, t: this.t * (this.pet.moving ? 1.8 : 1), stage: lead.stage }); } });
    items.push({ d: p.x + p.y, f: () => { const [sx, sy] = iso(p.x, p.y); drawRanger(ctx, sx, sy, p.dir, p.walk, this.t); } });

    items.sort((a, b) => a.d - b.d);
    for (const it of items) it.f();

    // tap marker
    if (this.marker && this.marker.t > 0) {
      const [mx, my] = iso(this.marker.x, this.marker.y);
      ctx.strokeStyle = `rgba(255,255,255,${this.marker.t})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(mx, my, 20 * (1.4 - this.marker.t * 0.4), 10 * (1.4 - this.marker.t * 0.4), 0, 0, 7); ctx.stroke();
      this.marker.t -= 0.03;
    }
    for (const q of this.particles) {
      ctx.globalAlpha = Math.max(0, 1 - q.t / q.life);
      ctx.fillStyle = q.col;
      ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // light shafts overlay (ad-style sunbeams)
    const lg = ctx.createLinearGradient(W, 0, W * 0.4, H * 0.7);
    lg.addColorStop(0, 'rgba(255,250,210,0.22)'); lg.addColorStop(1, 'rgba(255,250,210,0)');
    ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
    // vignette
    const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
    vg.addColorStop(0, 'rgba(0,30,10,0)'); vg.addColorStop(1, 'rgba(0,30,10,0.35)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    this.camOff = [cx, cy];
  },

  pick(sx, sy) { // screen -> hit
    const wx = sx + this.camOff[0], wy = sy + this.camOff[1];
    const hits = this.hit.filter(h => wx >= h.r[0] && wx <= h.r[0] + h.r[2] && wy >= h.r[1] && wy <= h.r[1] + h.r[3]);
    hits.sort((a, b) => b.d - a.d);
    if (hits.length) return hits[0];
    const [tx, ty] = unIso(wx, wy);
    return { kind: 'ground', x: tx, y: ty };
  },
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

// ---- iso primitives ----
function quad(ctx, pts, col) {
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fill();
}
// box from (x,y) size (w,d), z from z0 to z0+h
function box(ctx, x, y, w, d, h, top, left, right, z0) {
  z0 = z0 || 0;
  const P = (a, b, c) => iso(a, b, c);
  quad(ctx, [P(x, y + d, z0), P(x + w, y + d, z0), P(x + w, y + d, z0 + h), P(x, y + d, z0 + h)], left);   // front-left face (y = y+d)
  quad(ctx, [P(x + w, y, z0), P(x + w, y + d, z0), P(x + w, y + d, z0 + h), P(x + w, y, z0 + h)], right);  // front-right face (x = x+w)
  quad(ctx, [P(x, y, z0 + h), P(x + w, y, z0 + h), P(x + w, y + d, z0 + h), P(x, y + d, z0 + h)], top);
}
// rectangle on the face y = const (left face), u along x, v along z
function faceL(ctx, x0, x1, y, z0, z1, col) { quad(ctx, [iso(x0, y, z0), iso(x1, y, z0), iso(x1, y, z1), iso(x0, y, z1)], col); }
function faceR(ctx, x, y0, y1, z0, z1, col) { quad(ctx, [iso(x, y0, z0), iso(x, y1, z0), iso(x, y1, z1), iso(x, y0, z1)], col); }
function shadowEll(ctx, x, y, rx, ry, a) {
  const [sx, sy] = iso(x, y);
  ctx.fillStyle = `rgba(0,30,0,${a || 0.22})`;
  ctx.beginPath(); ctx.ellipse(sx, sy, rx, ry, 0, 0, 7); ctx.fill();
}

function drawTree(ctx, tr, t) {
  const [sx, sy] = iso(tr.x, tr.y);
  const s = tr.s;
  ctx.fillStyle = 'rgba(0,30,0,.25)';
  ctx.beginPath(); ctx.ellipse(sx + 8, sy + 2, 40 * s, 18 * s, 0, 0, 7); ctx.fill();
  if (tr.kind === 2) { // bush
    ball(ctx, sx - 10 * s, sy - 12 * s, 18 * s, 14 * s, '#4a9a3a');
    ball(ctx, sx + 10 * s, sy - 14 * s, 18 * s, 15 * s, '#56a844');
    ball(ctx, sx, sy - 24 * s, 16 * s, 13 * s, '#62b44e');
    return;
  }
  // trunk
  const tg = ctx.createLinearGradient(sx - 8 * s, 0, sx + 8 * s, 0);
  tg.addColorStop(0, '#8a5a3a'); tg.addColorStop(1, '#4a2e1e');
  ctx.fillStyle = tg;
  ctx.fillRect(sx - 7 * s, sy - 70 * s, 14 * s, 70 * s);
  const sway = Math.sin(t * 0.8 + tr.x) * 2;
  if (tr.kind === 1) { // pine
    for (let i = 0; i < 3; i++) {
      const yy = sy - 60 * s - i * 34 * s, ww = (46 - i * 10) * s;
      ctx.fillStyle = i % 2 ? '#2e7a3e' : '#2a6e38';
      ctx.beginPath(); ctx.moveTo(sx - ww + sway, yy + 10 * s); ctx.lineTo(sx + sway * 1.5, yy - 46 * s); ctx.lineTo(sx + ww + sway, yy + 10 * s); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,200,.12)';
      ctx.beginPath(); ctx.moveTo(sx - ww * 0.8 + sway, yy + 6 * s); ctx.lineTo(sx + sway * 1.5, yy - 44 * s); ctx.lineTo(sx - ww * 0.1 + sway, yy + 6 * s); ctx.closePath(); ctx.fill();
    }
    return;
  }
  const blobs = [[-26, -86, 30], [24, -90, 30], [0, -112, 34], [-10, -78, 26], [16, -74, 24], [2, -96, 30]];
  for (const [bx, by, r] of blobs) ball(ctx, sx + (bx + sway) * s, sy + by * s, r * s, r * 0.9 * s, ['#3f8f3a', '#4a9c40', '#57aa48'][Math.abs(bx) % 3]);
}

function drawTuft(ctx, x, y, t) {
  const [sx, sy] = iso(x, y);
  ctx.strokeStyle = '#3f9a3a'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  const sw = Math.sin(t * 2 + x * 3) * 3;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(sx + i * 3, sy); ctx.quadraticCurveTo(sx + i * 5, sy - 10, sx + i * 6 + sw, sy - 18 - Math.abs(i) * -2); ctx.stroke();
  }
}

function drawFenceSeg(ctx, x0, y0, x1, y1) {
  const post = (x, y) => box(ctx, x - 0.06, y - 0.06, 0.12, 0.12, 22, '#a0704a', '#7a4e30', '#6a4228');
  post(x0, y0);
  const a = iso(x0, y0, 16), b = iso(x1, y1, 16), c = iso(x0, y0, 8), d = iso(x1, y1, 8);
  ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.moveTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.stroke();
}

function bbox(x, y, w, d, h) {
  const pts = [iso(x, y, h), iso(x + w, y, h), iso(x, y + d, 0), iso(x + w, y + d, 0), iso(x + w, y, 0), iso(x, y + d, h)];
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys);
  return [x0, y0, Math.max(...xs) - x0, Math.max(...ys) - y0];
}

function drawBuilding(ctx, b, t, S) {
  const { x, y, w, d } = b;
  if (b.id === 'lab') return drawLab(ctx, x, y, w, d, t, S);
  if (b.id === 'tent') return drawTent(ctx, x, y, w, d, t);
  if (b.id === 'tower') return drawTower(ctx, x, y, w, d, t);
  if (b.id === 'arena') return drawGate(ctx, x, y, w, d, t);
  if (b.id === 'shop') return drawStall(ctx, x, y, w, d, t);
  if (b.id === 'fire') return drawFire(ctx, x, y, t);
}

function drawLab(ctx, x, y, w, d, t, S) {
  shadowEll(ctx, x + w / 2 + 0.3, y + d / 2 + 0.3, 110, 50, 0.25);
  // concrete pad
  box(ctx, x - 0.3, y - 0.2, w + 0.9, d + 0.4, 4, '#cfcac0', '#a8a398', '#b8b3a8');
  // wheels
  for (const yy of [y + 0.5, y + d - 0.6]) {
    const [wx, wy] = iso(x + w, yy, 12);
    ctx.fillStyle = '#2a2a30'; ctx.beginPath(); ctx.ellipse(wx + 2, wy, 9, 14, 0.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#8a8a94'; ctx.beginPath(); ctx.ellipse(wx + 2, wy, 4, 6, 0.5, 0, 7); ctx.fill();
  }
  // lower body
  box(ctx, x, y, w, d, 56, '#ffd84a', '#e8b42a', '#f6c63a', 10);
  // stripe + windows on right face
  faceR(ctx, x + w, y + 0.15, y + d - 0.15, 30, 48, '#5a4a7a');
  const glow = 0.6 + 0.4 * Math.sin(t * 3);
  faceR(ctx, x + w, y + 0.25, y + d - 0.25, 33, 45, `rgba(255,${120 + glow * 60},${200},1)`);
  for (let i = 0; i < 4; i++) { const [lx, ly] = iso(x + w, y + 0.6 + i * 0.6, 39); ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.arc(lx, ly, 2.5, 0, 7); ctx.fill(); }
  faceL(ctx, x + 0.3, x + w - 0.3, y + d, 34, 52, '#3a4a5a'); // windshield
  faceL(ctx, x + 0.4, x + w - 0.4, y + d, 36, 50, '#8ad0f0');
  faceL(ctx, x + 0.2, x + w - 0.2, y + d, 14, 22, '#5a5a62'); // grille
  // headlights
  for (const xx of [x + 0.3, x + w - 0.3]) { const [hx, hy] = iso(xx, y + d, 18); ctx.fillStyle = '#fff8c8'; ctx.beginPath(); ctx.arc(hx, hy, 4, 0, 7); ctx.fill(); }
  // awning
  quad(ctx, [iso(x + w, y + 0.3, 62), iso(x + w, y + d - 0.4, 62), iso(x + w + 0.7, y + d - 0.4, 50), iso(x + w + 0.7, y + 0.3, 50)], '#6a5a8a');
  // upper deck
  box(ctx, x + 0.15, y + 0.2, w - 0.3, d - 0.9, 30, '#ffe066', '#e8b42a', '#f6c63a', 66);
  faceR(ctx, x + w - 0.15, y + 0.5, y + d - 1, 76, 88, '#ff8ad8');
  // satellite dish with star
  const [dx, dy] = iso(x + w / 2, y + d / 2 - 0.4, 104);
  ctx.fillStyle = '#6a6a74'; ctx.fillRect(dx - 3, dy - 4, 6, 14);
  ctx.save(); ctx.translate(dx, dy - 22); ctx.rotate(-0.25 + Math.sin(t * 0.6) * 0.1);
  const dg = ctx.createRadialGradient(-6, -6, 3, 0, 0, 26);
  dg.addColorStop(0, '#f0f8ff'); dg.addColorStop(1, '#8ab8e8');
  ctx.fillStyle = dg; ctx.beginPath(); ctx.ellipse(0, 0, 24, 22, 0, 0, 7); ctx.fill();
  star(ctx, 0, 0, 13, '#2ab8a8');
  ctx.restore();
  // little laptop on roof
  box(ctx, x + 0.4, y + d - 1.1, 0.45, 0.35, 6, '#d8e0f0', '#8a94a8', '#a0aac0', 96);
  // sign
  return bbox(x - 0.3, y - 0.2, w + 0.9, d + 0.4, 130);
}

function drawTent(ctx, x, y, w, d, t) {
  shadowEll(ctx, x + w / 2 + 0.2, y + d / 2 + 0.2, 90, 40, 0.25);
  const h = 64;
  const ym = y + d / 2;
  const P = iso;
  // back slope
  quad(ctx, [P(x, y, 0), P(x + w, y, 0), P(x + w, ym, h), P(x, ym, h)], '#c8b088');
  // front slope (y+d side)
  quad(ctx, [P(x, ym, h), P(x + w, ym, h), P(x + w, y + d, 0), P(x, y + d, 0)], '#d8c098');
  // end triangle (x+w)
  quad(ctx, [P(x + w, y, 0), P(x + w, y + d, 0), P(x + w, ym, h)], '#e8d2a8');
  // door
  quad(ctx, [P(x + w, ym - 0.35, 0), P(x + w, ym + 0.35, 0), P(x + w, ym, h * 0.72)], '#5a4630');
  // guy ropes + pegs
  ctx.strokeStyle = 'rgba(80,60,40,.6)'; ctx.lineWidth = 1.2;
  const r1 = P(x + w + 0.6, ym, 0), r2 = P(x + w, ym, h);
  ctx.beginPath(); ctx.moveTo(r1[0], r1[1]); ctx.lineTo(r2[0], r2[1]); ctx.stroke();
  // barrel + table
  box(ctx, x + w + 0.3, y + d + 0.1, 0.3, 0.3, 18, '#a8704a', '#7a4e30', '#8a5a3a');
  box(ctx, x + w + 0.5, y + 0.1, 0.8, 0.4, 12, '#b88a5a', '#7a4e30', '#8a5a3a');
  // pot on table
  const [px, py] = iso(x + w + 0.9, y + 0.3, 16);
  ball(ctx, px, py - 4, 7, 6, '#4a6a9a');
  // zzz when healing
  return bbox(x, y, w + 0.8, d + 0.6, 80);
}

function drawTower(ctx, x, y, w, d, t) {
  shadowEll(ctx, x + w / 2 + 0.3, y + d / 2 + 0.3, 80, 36, 0.22);
  const H = 80;
  const post = (px, py) => box(ctx, px - 0.08, py - 0.08, 0.16, 0.16, H, '#a0704a', '#7a4e30', '#8a5a3a');
  post(x + 0.1, y + 0.1); post(x + w - 0.1, y + 0.1); post(x + 0.1, y + d - 0.1);
  // cross braces
  ctx.strokeStyle = '#7a4e30'; ctx.lineWidth = 3;
  let a = iso(x + 0.1, y + d - 0.1, 0), b = iso(x + w - 0.1, y + d - 0.1, H * 0.8);
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  a = iso(x + w - 0.1, y + 0.1, 0); b = iso(x + w - 0.1, y + d - 0.1, H * 0.8);
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  post(x + w - 0.1, y + d - 0.1);
  // platform
  box(ctx, x - 0.1, y - 0.1, w + 0.2, d + 0.2, 8, '#c8945a', '#8a5a3a', '#a06a42', H);
  // railings
  const rail = (x0, y0, x1, y1) => {
    const n = 5;
    for (let i = 0; i <= n; i++) { const px = x0 + (x1 - x0) * i / n, py = y0 + (y1 - y0) * i / n; const p0 = iso(px, py, H + 8), p1 = iso(px, py, H + 28); ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); }
    const p0 = iso(x0, y0, H + 28), p1 = iso(x1, y1, H + 28); ctx.lineWidth = 4; ctx.strokeStyle = '#a0704a'; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
  };
  rail(x - 0.1, y - 0.1, x + w + 0.1, y - 0.1); rail(x - 0.1, y - 0.1, x - 0.1, y + d + 0.1);
  rail(x - 0.1, y + d + 0.1, x + w + 0.1, y + d + 0.1); rail(x + w + 0.1, y - 0.1, x + w + 0.1, y + d - 0.6);
  // stairs down along +y from right side
  for (let i = 0; i < 8; i++) {
    const sz = H - i * 10;
    box(ctx, x + w + 0.05, y + d - 0.9 + i * 0.32, 0.55, 0.3, 4, '#c8945a', '#8a5a3a', '#a06a42', sz - 4);
  }
  // flag
  const [fx, fy] = iso(x + 0.1, y + 0.1, H + 60);
  ctx.strokeStyle = '#555'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy + 32); ctx.stroke();
  const wv = Math.sin(t * 5) * 3;
  ctx.fillStyle = '#ff6a4a'; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.quadraticCurveTo(fx + 12, fy + wv, fx + 24, fy + 6); ctx.lineTo(fx, fy + 13); ctx.fill();
  return bbox(x - 0.1, y - 0.1, w + 0.8, d + 2, H + 60);
}

function drawGate(ctx, x, y, w, d, t) {
  shadowEll(ctx, x + 0.5, y + d / 2, 50, 40, 0.2);
  const H = 92;
  box(ctx, x, y, 0.5, 0.5, H, '#e8e0d0', '#b8a890', '#c8b8a0');
  box(ctx, x, y + d - 0.5, 0.5, 0.5, H, '#e8e0d0', '#b8a890', '#c8b8a0');
  box(ctx, x - 0.1, y - 0.1, 0.7, d + 0.2, 14, '#c84a3a', '#8a2a20', '#a8382a', H);
  // banner hanging
  const wv = Math.sin(t * 3) * 2;
  quad(ctx, [iso(x + 0.5, y + 0.7, H), iso(x + 0.5, y + d - 0.7, H), iso(x + 0.5, y + d - 0.7 + 0.05 * wv, H - 40), iso(x + 0.5, y + d / 2, H - 52), iso(x + 0.5, y + 0.7 - 0.05 * wv, H - 40)], '#ffcf3a');
  const [tx, ty] = iso(x + 0.5, y + d / 2, H - 22);
  ctx.save(); ctx.translate(tx, ty); ctx.transform(1, 0.5, 0, 1, 0, 0);
  ctx.fillStyle = '#8a2a20'; ctx.font = 'bold 22px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🏆', 0, 8);
  ctx.restore();
  // torches
  for (const yy of [y - 0.3, y + d + 0.3]) {
    const [fx, fy] = iso(x + 0.8, yy, 40);
    ctx.fillStyle = '#5a3a20'; ctx.fillRect(fx - 2, fy, 4, 40);
    ctx.save(); ctx.shadowColor = '#ffa030'; ctx.shadowBlur = 16;
    ctx.fillStyle = '#ffb030'; ctx.beginPath(); ctx.ellipse(fx, fy - 4, 6, 10 + Math.sin(t * 10 + yy) * 2, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  return bbox(x - 0.3, y - 0.3, 1.4, d + 0.6, H + 20);
}

function drawStall(ctx, x, y, w, d, t) {
  shadowEll(ctx, x + w / 2, y + d / 2 + 0.2, 80, 30, 0.2);
  box(ctx, x, y, w, d, 26, '#c8945a', '#8a5a3a', '#a06a42');
  faceL(ctx, x + 0.1, x + w - 0.1, y + d, 8, 22, '#b07a4a');
  // crates of goods
  const goods = ['#ff4a6a', '#4ac0ff', '#ffe44a', '#8a4aff'];
  for (let i = 0; i < 4; i++) {
    const [gx, gy] = iso(x + 0.4 + i * 0.7, y + 0.5, 32);
    for (let k = 0; k < 3; k++) ball(ctx, gx + (k - 1) * 6, gy - (k === 1 ? 4 : 0), 5, 5, goods[i]);
  }
  // posts and striped awning
  for (const px of [x, x + w]) box(ctx, px - 0.05, y + d - 0.05, 0.1, 0.1, 62, '#8a5a3a', '#6a4228', '#7a4e30');
  const n = 6;
  for (let i = 0; i < n; i++) {
    const x0 = x - 0.1 + (w + 0.2) * i / n, x1 = x - 0.1 + (w + 0.2) * (i + 1) / n;
    quad(ctx, [iso(x0, y - 0.1, 74), iso(x1, y - 0.1, 74), iso(x1, y + d + 0.3, 58), iso(x0, y + d + 0.3, 58)], i % 2 ? '#fff4e0' : '#2a9a8a');
  }
  const [sx, sy] = iso(x + w / 2, y + d + 0.3, 50);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 13px Fredoka, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('SUPPLIES', sx, sy + 4);
  return bbox(x - 0.1, y - 0.1, w + 0.2, d + 0.4, 74);
}

function drawFire(ctx, x, y, t) {
  const [cx, cy] = iso(x + 0.5, y + 0.5);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; ball(ctx, cx + Math.cos(a) * 18, cy + Math.sin(a) * 9, 6, 4.5, '#9a948a'); }
  ctx.strokeStyle = '#6a4228'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - 12, cy + 2); ctx.lineTo(cx + 12, cy - 4); ctx.moveTo(cx - 10, cy - 4); ctx.lineTo(cx + 10, cy + 3); ctx.stroke();
  ctx.save(); ctx.shadowColor = '#ff9a2a'; ctx.shadowBlur = 24;
  for (let i = 0; i < 3; i++) {
    const fh = 22 + Math.sin(t * 9 + i * 2) * 6;
    ctx.fillStyle = ['#ff6a1a', '#ffa82a', '#ffe46a'][i];
    const k = 1 - i * 0.28;
    ctx.beginPath(); ctx.moveTo(cx - 10 * k, cy - 2); ctx.quadraticCurveTo(cx - 8 * k, cy - fh * k, cx + Math.sin(t * 7) * 2, cy - fh * 1.3 * k); ctx.quadraticCurveTo(cx + 8 * k, cy - fh * k * 0.7, cx + 10 * k, cy - 2); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // glow on ground
  const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 70);
  g.addColorStop(0, 'rgba(255,170,60,.25)'); g.addColorStop(1, 'rgba(255,170,60,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, 80, 40, 0, 0, 7); ctx.fill();
  // logs to sit on
  box(ctx, x - 0.9, y + 0.1, 0.35, 0.8, 9, '#a0704a', '#7a4e30', '#8a5a3a');
  box(ctx, x + 0.2, y + 1.3, 0.8, 0.35, 9, '#a0704a', '#7a4e30', '#8a5a3a');
  return bbox(x - 0.2, y - 0.2, 1.4, 1.4, 50);
}

function drawPlot(ctx, x, y, plot, t) {
  const w = PLOT_W, d = PLOT_D;
  box(ctx, x, y, w, d, 5, '#7a4a2a', '#5a3420', '#6a3e26');
  // furrows
  ctx.strokeStyle = 'rgba(60,30,15,.55)'; ctx.lineWidth = 3;
  for (let i = 1; i < 6; i++) {
    const a = iso(x + 0.15, y + i * d / 6, 5), b = iso(x + w - 0.15, y + i * d / 6, 5);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  }
  // fence
  const fence = (x0, y0, x1, y1) => {
    const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 0.5);
    ctx.strokeStyle = '#9a6a42'; ctx.lineWidth = 3;
    for (let i = 0; i <= n; i++) { const px = x0 + (x1 - x0) * i / n, py = y0 + (y1 - y0) * i / n; const p0 = iso(px, py, 0), p1 = iso(px, py, 16); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); }
    ctx.strokeStyle = '#b07a4a';
    let a = iso(x0, y0, 13), b = iso(x1, y1, 13); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    a = iso(x0, y0, 7); b = iso(x1, y1, 7); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  };
  fence(x - 0.1, y - 0.1, x + w + 0.1, y - 0.1); fence(x - 0.1, y - 0.1, x - 0.1, y + d + 0.1);
  // crops
  if (plot && plot.crop) {
    const cr = CROPS[plot.crop];
    const prog = Math.min(1, (Date.now() - plot.at) / 1000 / cr.grow);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
      const [px, py] = iso(x + 0.3 + c * (w - 0.6) / 5, y + 0.35 + r * (d - 0.7) / 2, 5);
      drawSprout(ctx, px, py, prog, cr, t + r + c);
    }
    if (prog >= 1) {
      const [bx, by] = iso(x + w / 2, y + d / 2, 60);
      const bob = Math.sin(t * 4) * 4;
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx, by + bob, 16, 0, 7); ctx.fill();
      ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(cr.icon, bx, by + bob + 6);
    } else {
      // progress bar
      const [bx, by] = iso(x + w / 2, y + d / 2, 44);
      ctx.fillStyle = 'rgba(0,0,0,.45)'; roundRect(ctx, bx - 26, by - 5, 52, 10, 5); ctx.fill();
      ctx.fillStyle = '#7ef06a'; roundRect(ctx, bx - 25, by - 4, 50 * prog + 0.1, 8, 4); ctx.fill();
    }
  } else {
    fence(x - 0.1, y + d + 0.1, x + w + 0.1, y + d + 0.1); fence(x + w + 0.1, y - 0.1, x + w + 0.1, y + d + 0.1);
    const [bx, by] = iso(x + w / 2, y + d / 2, 30);
    const bob = Math.sin(t * 3) * 3;
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(bx, by + bob, 14, 0, 7); ctx.fill();
    ctx.fillStyle = '#3a8a3a'; ctx.font = 'bold 20px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('+', bx, by + bob + 7);
    return bbox(x - 0.1, y - 0.1, w + 0.2, d + 0.2, 20);
  }
  fence(x - 0.1, y + d + 0.1, x + w + 0.1, y + d + 0.1); fence(x + w + 0.1, y - 0.1, x + w + 0.1, y + d + 0.1);
  return bbox(x - 0.1, y - 0.1, w + 0.2, d + 0.2, 30);
}
function drawSprout(ctx, x, y, p, cr, t) {
  const sw = Math.sin(t * 2) * 1.5;
  const s = 0.4 + p * 0.8;
  ctx.fillStyle = '#4ab84a';
  ell(ctx, x - 5 * s + sw, y - 6 * s, 6 * s, 3 * s, '#4ab84a', -0.5);
  ell(ctx, x + 5 * s + sw, y - 7 * s, 6 * s, 3 * s, '#5ac85a', 0.5);
  if (p > 0.45) { ell(ctx, x + sw, y - 12 * s, 5 * s, 3 * s, '#3aa83a', 0); ell(ctx, x - 3 * s + sw, y - 14 * s, 5 * s, 2.5 * s, '#4ab84a', -0.9); }
  if (p >= 1) { ball(ctx, x + sw + 2, y - 15 * s, 4.5, 4.5, cr.col); ball(ctx, x + sw - 5, y - 11 * s, 3.8, 3.8, cr.col); }
}
function drawPlotSign(ctx, x, y, cost) {
  const w = PLOT_W, d = PLOT_D;
  ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2;
  const pts = [iso(x, y), iso(x + w, y), iso(x + w, y + d), iso(x, y + d)];
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) ctx.lineTo(q[0], q[1]); ctx.closePath(); ctx.stroke();
  ctx.setLineDash([]);
  const [sx, sy] = iso(x + w / 2, y + d / 2, 26);
  ctx.fillStyle = '#6a4228'; ctx.fillRect(sx - 2, sy, 4, 24);
  ctx.fillStyle = '#c8945a'; roundRect(ctx, sx - 34, sy - 18, 68, 26, 6); ctx.fill();
  ctx.fillStyle = '#3a2210'; ctx.font = 'bold 12px Fredoka, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('New plot', sx, sy - 7); ctx.fillText('🪙 ' + cost, sx, sy + 5);
  return bbox(x, y, w, d, 40);
}

function drawRanger(ctx, x, y, dir, walk, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(0, 0, 14, 6, 0, 0, 7); ctx.fill();
  ctx.scale(dir, 1);
  const sw = Math.sin(walk) * 4;
  // legs
  ctx.fillStyle = '#f0c8a0';
  ctx.fillRect(-6, -22, 5, 18 + (sw > 0 ? 0 : 0)); ctx.fillRect(1, -22, 5, 18);
  ctx.fillStyle = '#4a3020';
  ctx.fillRect(-7 + sw * 0.5, -6, 7, 6); ctx.fillRect(1 - sw * 0.5, -6, 7, 6);
  // shorts
  ctx.fillStyle = '#4a7aaa'; roundRect(ctx, -8, -30, 16, 11, 3); ctx.fill();
  // top
  ctx.fillStyle = '#f4f4f0'; roundRect(ctx, -8, -46, 16, 18, 5); ctx.fill();
  // arms
  ctx.fillStyle = '#f0c8a0';
  ctx.save(); ctx.translate(-8, -43); ctx.rotate(0.15 + sw * 0.04); ctx.fillRect(-3, 0, 4, 15); ctx.restore();
  ctx.save(); ctx.translate(8, -43); ctx.rotate(-0.15 - sw * 0.04); ctx.fillRect(-1, 0, 4, 15); ctx.restore();
  // gloves
  ctx.fillStyle = '#3a3a3a'; ctx.beginPath(); ctx.arc(-9, -28, 3, 0, 7); ctx.arc(10, -28, 3, 0, 7); ctx.fill();
  // head
  ball(ctx, 0, -55, 9, 9.5, '#f4cca8');
  // hair + ponytail
  ctx.fillStyle = '#8a3a1a';
  ctx.beginPath(); ctx.ellipse(-3, -58, 9, 7, 0, Math.PI * 0.9, Math.PI * 2.1); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-11, -52 + Math.sin(t * 6 + walk) * 1, 4, 9, 0.4, 0, 7); ctx.fill();
  // cap
  ctx.fillStyle = '#e83a3a'; ctx.beginPath(); ctx.ellipse(0, -62, 10, 6, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillRect(-9, -63, 18, 3);
  ctx.fillStyle = '#c82a2a'; ctx.beginPath(); ctx.ellipse(9, -61, 7, 2.5, 0, 0, 7); ctx.fill();
  // eye
  ctx.fillStyle = '#2a1a1a'; ctx.beginPath(); ctx.arc(5, -55, 1.6, 0, 7); ctx.fill();
  ctx.restore();
}

// Taleborn: NPCs that move around (owner 2026-12-03: "the NPCs should be moving around, even some of the ones you battle").
// Every NPC gets a movement style when its map loads. Nothing in the map data has to change:
//   wander  strolls a few tiles around its home spot
//   pace    walks back and forth along a short line
//   loop    walks a small square route
//   look    stays on its spot and looks around (classic route trainer)
//   still   never moves
// Safety rules (so the game stays playable):
//   - NPCs return to their home spot every time the map is entered, so quest and shop NPCs are always where the story puts them.
//   - Shopkeepers and nurses (next to a counter), story NPCs near a cutscene trigger, NPCs drawn as objects (gates, doors, creatures),
//     NPCs with scripted positions, NPCs standing in a chokepoint and NPCs standing next to another NPC never move.
//   - A moving NPC never steps onto a door, warp, the tile in front of a door or warp, a sign or object, tall grass, a map edge,
//     a dead end or any tile that would cut a path in two, and never steps next to another NPC.
//   - NPCs stop walking while the player is close, so they are easy to talk to.
//   - Unbeaten Challenger Echoweavers only move on outdoor maps; indoor gauntlets keep their designed sight lines.
//     A trainer who turns or paces so that it sees the player starts the battle, just like walking into its line of sight.
// Per-NPC override: set n.walk = "still" | "wander" | "pace" | "loop" | "look" | { route: [[x, y], ...] } in the map data,
// or add the NPC's id to TB.NPC_WALK below. TB.DBG.npcsStill freezes everyone (handy for tests).
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const STEP_TIME = 0.42; // seconds per tile (the player takes about 0.24)
  TB.NPC_WALK = TB.NPC_WALK || {}; // id -> mode, for hand tuning

  const W = () => TB.world;
  const num = (v) => (typeof v === "function" ? v() : v);
  function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  const rnd = (a, b) => a + Math.random() * (b - a);

  // ---------- per-map facts, worked out once each time the map is entered ----------
  function staticInfo(m) {
    const w = m.tiles[0].length, h = m.tiles.length;
    const key = (x, y) => y * w + x;
    const warp = new Set(), door = new Set(), foot = new Set(), keep = new Set(), trig = [];
    for (const wp of m.warps || []) warp.add(key(wp.x, wp.y));
    for (const b of m.buildings || []) {
      for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) foot.add(key(x, y));
      if (b.door) door.add(key(b.door.x, b.door.y));
    }
    const walk = (x, y) => {
      if (x < 0 || y < 0 || x >= w || y >= h) return false;
      const k = key(x, y);
      if (door.has(k) || warp.has(k)) return true;
      if (foot.has(k)) return false;
      return !TB.isSolidTile(m.tiles[y][x]);
    };
    const near = (x, y, r) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (Math.abs(dx) + Math.abs(dy) <= r) keep.add(key(x + dx, y + dy)); };
    for (const k of warp) near(k % w, Math.floor(k / w), 1);
    for (const k of door) near(k % w, Math.floor(k / w), 1);
    for (const s of m.signs || []) near(s.x, s.y, 1);
    for (const o of m.objects || []) if (o.use || o.draw) near(o.x, o.y, o.use ? 1 : 0);
    for (const t of m.triggers || []) trig.push(t);
    // chokepoints: tiles whose removal splits the walkable area (articulation points), plus dead ends
    const cut = new Set(), deg = new Map();
    const disc = new Int32Array(w * h).fill(-1), low = new Int32Array(w * h);
    let timer = 0;
    const nbrs = (k) => { const x = k % w, y = Math.floor(k / w), out = []; for (const d of Object.values(DIRS)) if (walk(x + d[0], y + d[1])) out.push(key(x + d[0], y + d[1])); return out; };
    for (let s = 0; s < w * h; s++) {
      if (disc[s] !== -1 || !walk(s % w, Math.floor(s / w))) continue;
      const stack = [[s, -1, nbrs(s), 0]]; disc[s] = low[s] = timer++; let rootKids = 0;
      while (stack.length) {
        const top = stack[stack.length - 1]; const [u, parent, ns] = top;
        if (top[3] < ns.length) {
          const v = ns[top[3]++];
          if (disc[v] === -1) { disc[v] = low[v] = timer++; if (u === s) rootKids++; stack.push([v, u, nbrs(v), 0]); }
          else if (v !== parent) low[u] = Math.min(low[u], disc[v]);
        } else {
          stack.pop(); deg.set(u, ns.length);
          if (stack.length) { const p = stack[stack.length - 1][0]; low[p] = Math.min(low[p], low[u]); if (p !== s && low[u] >= disc[p]) cut.add(p); }
        }
      }
      if (rootKids > 1) cut.add(s);
    }
    return { w, h, key, walk, warp, door, keep, trig, cut, deg };
  }

  function inTrigger(info, x, y, pad) {
    return info.trig.some((t) => x >= t.x - pad && x < t.x + (t.w || 1) + pad && y >= t.y - pad && y < t.y + (t.h || 1) + pad);
  }

  // ---------- choosing a style ----------
  function chooseMode(n, m, info, all) {
    const o = n.walk || TB.NPC_WALK[n.id];
    if (o) return o;
    const echo = n.drawFn && TB.isEchoDraw && TB.isEchoDraw(n.drawFn); // Echoes on the map hop around like townsfolk
    if ((n.drawFn && !echo) || !n.look || typeof n.x === "function" || typeof n.y === "function") return "still";
    const x = n.x, y = n.y;
    if (x <= 0 || y <= 0 || x >= info.w - 1 || y >= info.h - 1) return "still";
    if (inTrigger(info, x, y, 2)) return "still"; // story NPCs waiting for a cutscene
    for (const d of Object.values(DIRS)) if (m.tiles[y + d[1]] && m.tiles[y + d[1]][x + d[0]] === "T") return "still"; // behind a counter
    if (info.cut.has(info.key(x, y))) return "still"; // stands in a chokepoint on purpose
    if (info.keep.has(info.key(x, y))) return "still"; // guards a door, warp or sign
    if (all.some((q) => q !== n && typeof q.x !== "function" && Math.max(Math.abs(q.x - x), Math.abs(q.y - y)) <= 1)) return "still"; // chatting in a pair, or a pair of guards
    const h = hashStr(String(n.id || x + "," + y));
    if (n.trainer && !TB.trainerBeaten(n)) {
      if (m.indoor || n.trainer.sight === 0) return "still";
      return ["look", "pace", "still"][h % 3];
    }
    if (echo) return "wander";
    if (m.indoor) return ["wander", "look", "wander", "still"][h % 4];
    return ["wander", "pace", "wander", "loop", "look"][h % 5];
  }

  // ---------- movement ----------
  const NW = {
    map: null, info: null, grace: 0,
    enter(m) {
      this.map = m; this.info = staticInfo(m); this.grace = 1.0;
      const all = m.npcs || [];
      for (const n of all) {
        if (n._home) { if (typeof n.x !== "function") { n.x = n._home.x; n.y = n._home.y; } n.dir = n._home.dir; }
        n._mv = null; n._mode = undefined; n._wait = rnd(0.6, 3);
      }
    },
    setup(n) {
      const m = this.map;
      if (!n._home) n._home = { x: n.x, y: n.y, dir: n.dir || "down" };
      n._mode = chooseMode(n, m, this.info, (m.npcs || []).filter((q) => !q.cond || q.cond()));
      n._r = m.indoor ? 1 : 2;
      if (n._mode === "pace") {
        const along = (n._home.dir === "left" || n._home.dir === "right") ? DIRS.down : DIRS.right; // across their gaze, so trainers sweep a new line
        const a = n.trainer ? along : (hashStr(String(n.id)) & 1 ? DIRS.right : DIRS.down);
        n._line = a;
      }
      if (n._mode === "loop") {
        const s = hashStr(String(n.id)) & 1 ? 1 : -1, hx = n._home.x, hy = n._home.y;
        n._route = [[hx, hy], [hx + s, hy], [hx + s, hy + 1], [hx, hy + 1]];
        n._ri = 0;
      }
      if (n._mode && n._mode.route) { n._route = n._mode.route; n._ri = 0; }
    },
    // tiles a mover may stand on
    ok(n, x, y, others) {
      const info = this.info, m = this.map, k = info.key(x, y);
      if (x <= 0 || y <= 0 || x >= info.w - 1 || y >= info.h - 1) return false;
      if (!info.walk(x, y) || info.warp.has(k) || info.door.has(k) || info.keep.has(k) || info.cut.has(k)) return false;
      if ((info.deg.get(k) || 0) <= 1) return false;
      const ch = m.tiles[y][x];
      if (ch === '"' || ch === "q") return false;
      if (inTrigger(info, x, y, 0)) return false;
      const S = TB.S, wd = W();
      if (Math.abs(S.x - x) + Math.abs(S.y - y) <= 1) return false;
      for (const t of wd.trail.slice(0, 2)) if (t.x === x && t.y === y) return false;
      for (const q of others) {
        if (q === n) continue;
        const qx = num(q.x), qy = num(q.y);
        if (Math.max(Math.abs(qx - x), Math.abs(qy - y)) <= 1) return false;
        if (q._mv && Math.max(Math.abs(q._mv.fx - x), Math.abs(q._mv.fy - y)) <= 1) return false;
      }
      return true;
    },
    start(n, d, others) {
      const v = DIRS[d]; n.dir = d;
      const tx = n.x + v[0], ty = n.y + v[1];
      if (!this.ok(n, tx, ty, others)) return false;
      n._mv = { fx: n.x, fy: n.y, t: 0 };
      n.x = tx; n.y = ty;
      return true;
    },
    dirTo(n, x, y) {
      if (x > n.x) return "right"; if (x < n.x) return "left"; if (y > n.y) return "down"; if (y < n.y) return "up"; return null;
    },
    think(n, others) {
      const H = n._home, mode = n._mode;
      const away = Math.abs(n.x - H.x) + Math.abs(n.y - H.y);
      if (mode === "look") {
        const opts = Object.keys(DIRS).filter((d) => d !== n.dir);
        n.dir = Math.random() < 0.4 ? H.dir : opts[Math.floor(Math.random() * opts.length)];
        n._wait = rnd(1.4, 3.2);
        return "turn";
      }
      if (mode === "wander") {
        if (away && Math.random() < 0.35) { const d = this.dirTo(n, H.x, H.y); if (this.start(n, d, others)) { n._wait = rnd(1.2, 3.5); return "step"; } }
        const ds = Object.keys(DIRS).sort(() => Math.random() - 0.5);
        for (const d of ds) {
          const v = DIRS[d], nx = n.x + v[0], ny = n.y + v[1];
          if (Math.abs(nx - H.x) + Math.abs(ny - H.y) > n._r) continue;
          if (this.start(n, d, others)) { n._wait = rnd(1.2, 3.5); return "step"; }
        }
        n.dir = ds[0]; n._wait = rnd(1, 2.5); return "turn";
      }
      if (mode === "pace") {
        const a = n._line;
        n._pdir = n._pdir || 1;
        const off = (n.x - H.x) * a[0] + (n.y - H.y) * a[1];
        if (Math.abs(off + n._pdir) > n._r) n._pdir = -n._pdir;
        const d = Object.keys(DIRS).find((k) => DIRS[k][0] === a[0] * n._pdir && DIRS[k][1] === a[1] * n._pdir);
        if (this.start(n, d, others)) { n._wait = rnd(0.5, 1.6); return "step"; }
        n._pdir = -n._pdir; n._wait = rnd(1, 2); return "turn";
      }
      if (n._route) {
        let [rx, ry] = n._route[n._ri];
        if (n.x === rx && n.y === ry) { n._ri = (n._ri + 1) % n._route.length; [rx, ry] = n._route[n._ri]; }
        const d = this.dirTo(n, rx, ry);
        if (d && this.start(n, d, others)) { n._wait = n._ri === 0 ? rnd(1.5, 3) : rnd(0.3, 1); return "step"; }
        if (d) n.dir = d;
        if (away === 0 || Math.random() < 0.3) n._ri = (n._ri + 1) % n._route.length; // something is in the way: try the next corner
        n._wait = rnd(1, 2); return "turn";
      }
      n._wait = 99; return null;
    },
    update(dt) {
      const wd = W(), m = wd.map;
      if (!m || m !== this.map) return;
      const still = TB.DBG && TB.DBG.npcsStill;
      const npcs = wd.npcs();
      // finish steps already under way, even during a talk
      for (const n of npcs) if (n._mv) {
        n._mv.t += dt / STEP_TIME;
        if (n._mv.t >= 1) { n._mv = null; if (n._mode === "pace" && n.trainer) n.dir = n._home.dir; this.after(n); } // pacing trainers keep watching their lane
      }
      if (still || wd.busy || TB.top() !== wd) return;
      if (this.grace > 0) { this.grace -= dt; return; }
      for (const n of npcs) {
        if (n._mode === undefined) this.setup(n);
        if (n._mode === "still" || n._mv || n.alert) continue;
        if ((n._wait -= dt) > 0) continue;
        const nx = num(n.x), ny = num(n.y);
        const close = Math.abs(TB.S.x - nx) + Math.abs(TB.S.y - ny) <= 2;
        if (close && n._mode !== "look") { n._wait = rnd(0.8, 1.6); continue; }
        const r = this.think(n, npcs);
        if (r === "turn") this.after(n);
      }
    },
    // a trainer who turned or stepped so that it now sees the player challenges right away
    after(n) {
      const wd = W();
      if (!n.trainer || TB.trainerBeaten(n) || wd.busy || wd.moving || TB.top() !== wd || this.grace > 0) return;
      if (TB.DBG && TB.DBG.noEncounters) return;
      if (wd.sees(n, TB.S.x, TB.S.y)) wd.run(() => TB.trainerChallenge(n, true));
    },
    // where to draw an NPC (in tiles) and its walk-cycle step
    pos(n) {
      const x = num(n.x), y = num(n.y);
      if (!n._mv) return { x, y, step: 0 };
      const p = Math.min(1, n._mv.t);
      return { x: n._mv.fx + (x - n._mv.fx) * p, y: n._mv.fy + (y - n._mv.fy) * p, step: Math.max(0.01, p) };
    },
    // the tile an NPC is stepping off still counts as taken until it has left
    leaving(x, y) { return W().npcs().some((n) => n._mv && n._mv.fx === x && n._mv.fy === y); },
    paused(n) { n._wait = Math.max(n._wait || 0, rnd(2.5, 4)); },
  };
  TB.npcWalk = NW;
})(window.TB);

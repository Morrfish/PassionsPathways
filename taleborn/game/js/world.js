// Taleborn overworld: tile maps, movement, follower, NPCs, doors, encounters.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const T = 64;
  TB.TILE = T;
  const ctx = TB.ctx;
  TB.MAPS = TB.MAPS || {};

  // tile legend: walkable or not, and how to draw it
  const SOLID = new Set(["#", "s", "~", "f", "b", "T", "K", "G", "P", "O", "B", "x", "L", "q", "Y", "R", "n", "h", "W", "|", "d", "Q"]);
  TB.isSolidTile = (ch) => SOLID.has(ch);

  function hash(x, y) { return ((x * 73856093) ^ (y * 19349663)) >>> 0; }

  function drawTile(ch, px, py, tx, ty, m, time) {
    if (m.decorCover && (ch === "d" || m.decorCover.has(tx + "," + ty))) ch = "F"; // a prop from the art sheets stands here (art.js)
    if (TB.artTile && TB.artTile(ch, px, py, tx, ty, m, time)) return;
    const h = hash(tx, ty);
    const g1 = m.grass || "#8fd16a", g2 = m.grass2 || "#7cc35b";
    const grass = () => {
      if (m.indoor) { ctx.fillStyle = m.floor || "#d9a86a"; ctx.fillRect(px, py, T, T); return; }
      if (m.paved && !".,\"#".includes(ch)) { ctx.fillStyle = m.path || "#e8d2a0"; ctx.fillRect(px, py, T, T); return; }
      ctx.fillStyle = (h % 7 === 0) ? g2 : g1; ctx.fillRect(px, py, T, T);
      if (h % 5 === 0) { ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(px + (h % 40) + 6, py + ((h >> 3) % 40) + 6, 6, 4); }
    };
    const floor = (c1, c2) => {
      ctx.fillStyle = c1; ctx.fillRect(px, py, T, T);
      ctx.fillStyle = c2; ctx.fillRect(px, py + T - 4, T, 4);
      if ((tx + ty) % 2 === 0) ctx.fillRect(px + T / 2, py, 3, T);
    };
    switch (ch) {
      case ".": grass(); break;
      case ",": grass();
        ["#ff9ec0", "#fff27a", "#ffffff", "#c9a7ff"].forEach((c, i) => {
          if ((h >> i) % 3 === 0) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(px + 12 + ((h >> (i * 4)) % 40), py + 12 + ((h >> (i * 3 + 2)) % 40), 6, 0, 7); ctx.fill(); }
        }); break;
      case '"': grass();
        ctx.fillStyle = m.tall || "#4f9e3e";
        for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
          const bx = px + 4 + i * 15, by = py + 10 + j * 26;
          ctx.beginPath(); ctx.moveTo(bx, by + 24); ctx.lineTo(bx + 7, by - 2 + Math.sin(time * 2 + tx + i) * 2); ctx.lineTo(bx + 14, by + 24); ctx.fill();
        } break;
      case "=": ctx.fillStyle = m.path || "#e8d2a0"; ctx.fillRect(px, py, T, T);
        if (h % 4 === 0) { ctx.fillStyle = "rgba(120,90,50,0.18)"; ctx.fillRect(px + (h % 44) + 4, py + ((h >> 4) % 44) + 4, 10, 6); } break;
      case "~": {
        ctx.fillStyle = m.water || "#5ab0f0"; ctx.fillRect(px, py, T, T);
        ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.lineWidth = 3;
        const o = Math.sin(time * 1.5 + tx * 0.7 + ty) * 6;
        ctx.beginPath(); ctx.moveTo(px + 8 + o, py + 22); ctx.quadraticCurveTo(px + 20 + o, py + 14, px + 32 + o, py + 22); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(px + 30 - o, py + 46); ctx.quadraticCurveTo(px + 42 - o, py + 38, px + 54 - o, py + 46); ctx.stroke();
        break;
      }
      case "#": case "s": case "b": {
        grass();
        const col = ch === "s" ? ["#ffb3cf", "#ff8fb8"] : ch === "b" ? ["#ffffff", "#e6e6e6"] : ["#3f9a4a", "#2f7f3c"];
        ctx.fillStyle = ch === "b" ? "#d8d8d8" : "#7a5236"; ctx.fillRect(px + 26, py + 34, 12, 28);
        ctx.fillStyle = col[1]; ctx.beginPath(); ctx.arc(px + 32, py + 28, 28, 0, 7); ctx.fill();
        ctx.fillStyle = col[0]; ctx.beginPath(); ctx.arc(px + 26, py + 22, 20, 0, 7); ctx.fill();
        if (ch === "b") { ctx.strokeStyle = "#9a9a9a"; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.arc(px + 32, py + 28, 28, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
        if (ch === "s" && h % 3 === 0) { ctx.fillStyle = "#fff0f6"; ctx.beginPath(); ctx.arc(px + 40, py + 18, 4, 0, 7); ctx.fill(); }
        break;
      }
      case "f": grass(); ctx.fillStyle = "#c8a070"; ctx.fillRect(px, py + 24, T, 8); ctx.fillRect(px, py + 42, T, 8);
        ctx.fillStyle = "#a87e50"; ctx.fillRect(px + 6, py + 16, 10, 40); ctx.fillRect(px + 46, py + 16, 10, 40); break;
      case "x": ctx.fillStyle = "#fbfaf6"; ctx.fillRect(px, py, T, T);
        ctx.strokeStyle = "rgba(170,190,230,0.35)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, py + 40); ctx.lineTo(px + T, py + 40); ctx.stroke(); break;
      case "F": floor(m.floor || "#d9a86a", m.floor2 || "#c08e52"); break;
      case "c": ctx.fillStyle = m.carpet || "#c8506a"; ctx.fillRect(px, py, T, T);
        ctx.fillStyle = "rgba(255,255,255,0.15)"; ctx.fillRect(px + 4, py + 4, T - 8, 4); break;
      case "m": ctx.fillStyle = "#e6d79a"; ctx.fillRect(px, py, T, T); ctx.strokeStyle = "#b8a860"; ctx.lineWidth = 3; ctx.strokeRect(px + 2, py + 2, T - 4, T - 4); break;
      case "W": ctx.fillStyle = m.wall || "#f4e2c8"; ctx.fillRect(px, py, T, T); ctx.fillStyle = "rgba(0,0,0,0.08)"; ctx.fillRect(px, py + T - 10, T, 10); break;
      case "T": floor(m.floor || "#d9a86a", m.floor2 || "#c08e52"); ctx.fillStyle = "#9a6a3a"; ctx.fillRect(px, py + 10, T, 44); ctx.fillStyle = "#b8844c"; ctx.fillRect(px, py + 10, T, 12); break;
      case "K": case "G": {
        ctx.fillStyle = m.wall || "#f4e2c8"; ctx.fillRect(px, py, T, T);
        const sketch = ch === "G" && TB.flag("INDEX_STOLEN") && !TB.flag("GERTRUDE_RESTORED");
        ctx.fillStyle = sketch ? "#ffffff" : "#8a5a34"; ctx.fillRect(px + 2, py + 2, T - 4, T - 2);
        for (let r = 0; r < 3; r++) for (let b = 0; b < 5; b++) {
          ctx.fillStyle = sketch ? "#ffffff" : ["#e0507a", "#3c8ef0", "#f2c232", "#4cb85a", "#a056c8"][(h + r * 3 + b) % 5];
          ctx.fillRect(px + 7 + b * 10, py + 6 + r * 20, 8, 16);
        }
        if (sketch) { ctx.strokeStyle = "#9a9a9a"; ctx.lineWidth = 2; ctx.strokeRect(px + 3, py + 3, T - 6, T - 6); }
        break;
      }
      case "P": floor(m.floor || "#d9a86a", m.floor2 || "#c08e52");
        ctx.fillStyle = "#c9b8e8"; ctx.beginPath(); ctx.ellipse(px + 32, py + 44, 26, 12, 0, 0, 7); ctx.fill();
        ctx.fillStyle = "#e8e0ff"; ctx.fillRect(px + 14, py + 20, 36, 24); ctx.fillStyle = "#fff"; ctx.fillRect(px + 18, py + 22, 28, 8); break;
      case "O": ctx.fillStyle = m.wall || "#f4e2c8"; ctx.fillRect(px, py, T, T); ctx.fillStyle = "#b06040"; ctx.fillRect(px + 4, py + 6, T - 8, T - 6);
        ctx.fillStyle = "#ffb050"; ctx.fillRect(px + 16, py + 30, 32, 18); ctx.fillStyle = "#ffe080"; ctx.fillRect(px + 20, py + 34, 24, 10); break;
      case "B": floor(m.floor || "#d9a86a", m.floor2 || "#c08e52"); ctx.fillStyle = "#fff"; ctx.fillRect(px + 6, py + 6, T - 12, T - 12); ctx.fillStyle = "#e0507a"; ctx.fillRect(px + 6, py + 28, T - 12, T - 34); break;
      case "Q": ctx.fillStyle = m.path || "#e8d2a0"; ctx.fillRect(px, py, T, T); break; // under the big fountain (maps.js)
      case "q": { // fountain
        ctx.fillStyle = m.path || "#e8d2a0"; ctx.fillRect(px, py, T, T);
        ctx.fillStyle = "#b8b8c8"; ctx.beginPath(); ctx.arc(px + 32, py + 32, 30, 0, 7); ctx.fill();
        ctx.fillStyle = "#7cc8f8"; ctx.beginPath(); ctx.arc(px + 32, py + 32, 22, 0, 7); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.beginPath(); ctx.arc(px + 32, py + 30 + Math.sin(time * 4) * 3, 6, 0, 7); ctx.fill(); break;
      }
      case "L": grass(); ctx.fillStyle = "#9a9aa8"; ctx.fillRect(px + 22, py + 26, 20, 34); ctx.fillStyle = "#c8c8d4"; ctx.fillRect(px + 14, py + 10, 36, 18);
        ctx.fillStyle = "rgba(255,210,120," + (0.6 + Math.sin(time * 3 + tx) * 0.2) + ")"; ctx.fillRect(px + 22, py + 14, 20, 10); break;
      case "n": ctx.fillStyle = m.path || "#e8d2a0"; ctx.fillRect(px, py, T, T); if (m.signOnGrass) grass();
        ctx.fillStyle = "#7a5236"; ctx.fillRect(px + 28, py + 30, 8, 30); ctx.fillStyle = "#c8a070"; ctx.fillRect(px + 8, py + 10, 48, 26);
        ctx.strokeStyle = "#7a5236"; ctx.lineWidth = 3; ctx.strokeRect(px + 8, py + 10, 48, 26); break;
      case "h": grass(); // bamboo thicket (needs Cut)
        ctx.fillStyle = "#6fae3c"; for (let i = 0; i < 5; i++) ctx.fillRect(px + 4 + i * 12, py + 2, 7, T - 4);
        ctx.fillStyle = "#4f8a2a"; for (let i = 0; i < 5; i++) ctx.fillRect(px + 4 + i * 12, py + 20 + (i % 2) * 14, 7, 3); break;
      case "|": ctx.fillStyle = m.wall || "#f4e2c8"; ctx.fillRect(px, py, T, T); break;
      default: grass();
    }
  }

  // ---------- characters (drawn, until character art arrives) ----------
  TB.drawPerson = function (look, px, py, dir, step, scale) {
    if (TB.artPerson && TB.artPerson(look, px, py, dir, step, scale)) return;
    scale = scale || 1;
    const s = (v) => v * scale;
    const L = Object.assign({ skin: "#f3c9a0", hair: "#5a3a2a", shirt: "#e04848", pants: "#3a3a5a", hat: null }, look);
    const bob = step ? Math.abs(Math.sin(step * Math.PI)) * s(4) : 0;
    const cx = px + s(32), base = py + s(60);
    ctx.fillStyle = "rgba(0,0,0,0.2)"; ctx.beginPath(); ctx.ellipse(cx, base + s(2), s(20), s(7), 0, 0, 7); ctx.fill();
    // legs
    const leg = step ? Math.sin(step * Math.PI * 2) * s(5) : 0;
    ctx.fillStyle = L.pants;
    ctx.fillRect(cx - s(12), base - s(22) + (dir === "left" || dir === "right" ? 0 : leg > 0 ? -s(2) : 0), s(10), s(20));
    ctx.fillRect(cx + s(2), base - s(22) + (dir === "left" || dir === "right" ? 0 : leg < 0 ? -s(2) : 0), s(10), s(20));
    // body
    TB.rr(cx - s(18), base - s(50) - bob, s(36), s(32), s(10), L.shirt, "#2a2030", s(3));
    if (L.apron) TB.rr(cx - s(12), base - s(44) - bob, s(24), s(26), s(4), L.apron);
    // head
    const hy = base - s(66) - bob;
    ctx.fillStyle = L.skin; ctx.beginPath(); ctx.arc(cx, hy, s(20), 0, 7); ctx.fill();
    ctx.lineWidth = s(3); ctx.strokeStyle = "#2a2030"; ctx.stroke();
    ctx.fillStyle = L.hair;
    if (dir === "up") { ctx.beginPath(); ctx.arc(cx, hy, s(20), 0, 7); ctx.fill(); }
    else { ctx.beginPath(); ctx.arc(cx, hy - s(6), s(20), Math.PI, 0); ctx.fill(); }
    if (L.beard && dir !== "up") { ctx.fillStyle = L.beard; ctx.fillRect(cx - s(12), hy + s(4), s(24), s(5)); }
    if (dir !== "up") {
      ctx.fillStyle = "#2a2030";
      const ex = dir === "left" ? -s(7) : dir === "right" ? s(7) : 0;
      if (dir !== "right") ctx.fillRect(cx - s(9) + ex, hy - s(2), s(4), s(6));
      if (dir !== "left") ctx.fillRect(cx + s(5) + ex, hy - s(2), s(4), s(6));
    }
    if (L.hat) { ctx.fillStyle = L.hat; ctx.fillRect(cx - s(22), hy - s(20), s(44), s(10)); ctx.fillRect(cx - s(14), hy - s(30), s(28), s(12)); }
    if (L.glasses && dir !== "up") { ctx.strokeStyle = "#2a2030"; ctx.lineWidth = s(2); ctx.strokeRect(cx - s(13), hy - s(4), s(10), s(8)); ctx.strokeRect(cx + s(3), hy - s(4), s(10), s(8)); }
    if (L.hood) { ctx.fillStyle = L.hood; ctx.beginPath(); ctx.arc(cx, hy - s(2), s(23), Math.PI * 1.05, -0.05 * Math.PI); ctx.fill(); }
  };
  TB.LOOKS = {
    player: { shirt: "#e04848", hair: "#4a2a1a", hat: "#c83a3a", pants: "#34405a" },
    grandpa: { shirt: "#f4f4f4", apron: "#f0d8b0", hair: "#e8e8e8", beard: "#ffffff", skin: "#f0c09a" },
    professor: { shirt: "#f2f2fa", hair: "#7a3a7a", glasses: true, pants: "#5a4a6a" },
    sage: { shirt: "#8a4ad0", hood: "#7a3ac0", hair: "#3a2a5a", pants: "#2a2a3a" },
    grunt: { shirt: "#8a8a92", hood: "#6a6a72", pants: "#3a3a42", skin: "#e0c0a0" },
    // the opening's two grunts and village folk each have their own look (owner 2026-12-01: every NPC is unique; art in tools/npc_designs.py)
    gruntStrike: { shirt: "#8a8a92", hair: "#f2e6a0", pants: "#3a3a42", skin: "#f0d0b0" },
    gruntTally: { shirt: "#7a7a84", hood: "#5a5a64", pants: "#4a4a52", skin: "#c89a70", apron: "#b89a6a" },
    bramble: { shirt: "#f08cb0", hair: "#e0782a", skin: "#f4c8b0" },
    pip: { shirt: "#e8c060", hair: "#a8502a", hat: "#f4e6a0", skin: "#f4c8b0" },
    comfort: { shirt: "#ffc6da", hair: "#9a9a9a", hat: "#ff9cbf", skin: "#8a5a3a", apron: "#fff4e0" },
    dot: { shirt: "#ffffff", hair: "#141418", apron: "#2a3a6a", pants: "#1a1a22", skin: "#f4d8c0" },
    kage: { shirt: "#5a5a66", hood: "#2a2a36", pants: "#2a2a30" },
    hayate: { shirt: "#ffffff", hair: "#e8e8e8", beard: "#ffffff", pants: "#2a2a2a" },
    taro: { shirt: "#ffffff", hair: "#2a1a1a", pants: "#2a2a2a", hat: null },
    nurse: { shirt: "#ffb3cf", hair: "#c86a3a" },
    shop: { shirt: "#3c8ef0", hair: "#2a2a2a", apron: "#ffffff" },
    kid: { shirt: "#f2c232", hair: "#7a4a2a" },
    elder: { shirt: "#8a6a4a", hair: "#d8d8d8" },
    chef: { shirt: "#ffffff", hat: "#ffffff", hair: "#2a2a2a", apron: "#e04848" },
    challenger: { shirt: "#3c7ae0", hair: "#2a1a1a", hat: "#f2c232", pants: "#2a2a3a" },
    challenger2: { shirt: "#e0803a", hair: "#7a3a2a", pants: "#3a3a5a" },
    challenger3: { shirt: "#4cb85a", hair: "#1a1a2a", hat: "#2a6a3a", pants: "#2a2a2a" },
    student: { shirt: "#f4f0ea", hair: "#2a1a1a", pants: "#f4f0ea" },
    student2: { shirt: "#f4f0ea", hair: "#8a4a2a", pants: "#2a2a2a" },
    schoolkid: { shirt: "#2a3a6a", hair: "#1a1a2a", pants: "#3a3a5a" },
    fisher: { shirt: "#5ab0f0", hair: "#3a2a1a", hat: "#e8d2a0", pants: "#3a4a2a" },
    ronin: { shirt: "#3a3a4a", hair: "#1a1a1a", pants: "#2a2a30" },
    farmer: { shirt: "#8ab04a", hair: "#4a3a2a", hat: "#e8c870", pants: "#5a4a3a" },
    tailor: { shirt: "#c84a8a", hair: "#2a1a2a", apron: "#f4e0ec" },
    monk: { shirt: "#e8a040", hair: "#3a2a2a", pants: "#7a4a2a" },
    swords: { shirt: "#7a3ac0", hair: "#1a1a2a", pants: "#2a2a3a" },
    gatekeep: { shirt: "#d8343a", hair: "#2a2a2a", hat: "#2a2030", pants: "#2a2a2a" },
    cardkid: { shirt: "#ff8fb8", hair: "#5a3a8a", pants: "#3a3a5a" },
    granny: { shirt: "#6a8a4a", hair: "#e8e8e8", hat: "#e8c870" },
    rory: { shirt: "#3a9a5a", hair: "#2a1a10", hat: "#2ab0b0", pants: "#3a4a6a", sheet: "../assets/npcs/PRO/RORY-01_rory.png", battle: "../assets/trainers/RORY-02_rory.png", portrait: "../assets/npcs/PRO/RORY-03-P_rory.png" },
  };

  // ---------- the world scene ----------
  TB.ZOOM = 1.5;
  const world = {
    full: true, map: null, px: 0, py: 0, moving: null, step: 0, trail: [], busy: false, time: 0, steps: 0,
    load(id, x, y, dir) {
      const m = TB.MAPS[id];
      if (!m) throw new Error("no map " + id);
      this.map = m; TB.S.map = id; TB.S.x = x; TB.S.y = y; if (dir) TB.S.dir = dir;
      this.px = x * T; this.py = y * T; this.moving = null;
      this.trail = [{ x, y }];
      m.h = m.tiles.length; m.w = m.tiles[0].length;
      // hold the map until its art (and the player's and follower's) has loaded, so no stand-ins flash first
      const lead = TB.S.party && TB.S.party[0];
      const urls = (TB.mapArtUrls ? TB.mapArtUrls(m) : [])
        .concat(TB.playerArtUrls ? TB.playerArtUrls(TB.playerLook ? TB.playerLook() : TB.S.look) : [])
        .concat(lead ? [TB.spriteUrl(lead.species, "follow"), TB.spriteUrl(lead.species, "icon")] : []);
      const tok = this.loadTok = (this.loadTok || 0) + 1;
      this.artReady = TB.artLoaded(urls);
      this.artWait = this.artReady ? Promise.resolve() : TB.waitArt(urls, 10000).then(() => { if (this.loadTok === tok) this.artReady = true; });
      if (TB.npcWalk) TB.npcWalk.enter(m);
      if (m.onEnter) this.run(() => m.onEnter());
    },
    tileAt(x, y) { const m = this.map; if (y < 0 || x < 0 || y >= m.h || x >= m.w) return m.outside || "x"; return m.tiles[y][x]; },
    npcs() { return (this.map.npcs || []).filter((n) => !n.cond || n.cond()); },
    npcAt(x, y) { return this.npcs().find((n) => (typeof n.x === "function" ? n.x() : n.x) === x && (typeof n.y === "function" ? n.y() : n.y) === y); },
    blocked(x, y) {
      if (TB.DBG && TB.DBG.walkThroughWalls && x >= 0 && y >= 0 && x < this.map.w && y < this.map.h) return false;
      if (TB.isSolidTile(this.tileAt(x, y))) {
        const w = (this.map.warps || []).find((w) => w.x === x && w.y === y);
        return !w;
      }
      for (const b of this.map.buildings || []) {
        if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) {
          if (b.door && b.door.x === x && b.door.y === y) return false;
          return true;
        }
      }
      return !!this.npcAt(x, y) || !!(TB.npcWalk && TB.npcWalk.leaving(x, y));
    },
    async run(fn) {
      this.busy = true;
      try { await fn(); } catch (e) { console.error(e); await TB.say("(Oops: " + e.message + ")"); }
      this.busy = false; TB.clearKeys();
    },
    facing() {
      const d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[TB.S.dir];
      return [TB.S.x + d[0], TB.S.y + d[1]];
    },
    key(k) {
      if (this.busy || this.moving || !this.artReady) return;
      if (k === "ok") this.interact();
      if (k === "menu" || k === "back") this.run(() => TB.openMenu());
    },
    interact() {
      const [fx, fy] = this.facing();
      const npc = this.npcAt(fx, fy);
      if (npc && npc.talk) {
        npc.dir = { up: "down", down: "up", left: "right", right: "left" }[TB.S.dir];
        if (TB.npcWalk) TB.npcWalk.paused(npc);
        this.run(() => npc.talk(npc));
        return;
      }
      const sign = (this.map.signs || []).find((s) => s.x === fx && s.y === fy);
      if (sign) { this.run(async () => { for (const l of [].concat(sign.text)) await TB.say(l); }); return; }
      const obj = (this.map.objects || []).find((o) => o.x === fx && o.y === fy && o.use && (!o.cond || o.cond()));
      if (obj) this.run(() => obj.use());
    },
    update(dt) {
      this.time += dt;
      if (TB.npcWalk && this.map && this.artReady) TB.npcWalk.update(dt);
      if (!this.map || TB.top() !== this || !this.artReady) return;
      if (this.moving) {
        const mv = this.moving;
        mv.t += dt * (TB.held.run ? 7.5 : 4.2) * TB.gearFx("run");
        const p = Math.min(1, mv.t);
        this.px = (mv.fx + (mv.tx - mv.fx) * p) * T; this.py = (mv.fy + (mv.ty - mv.fy) * p) * T;
        this.step = mv.t;
        if (p >= 1) { this.moving = null; this.arrive(); }
        return;
      }
      if (this.busy) return;
      for (const d of ["up", "down", "left", "right"]) {
        if (TB.held[d]) { this.tryMove(d); break; }
      }
    },
    tryMove(d) {
      TB.S.dir = d;
      const v = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[d];
      const nx = TB.S.x + v[0], ny = TB.S.y + v[1];
      if (this.blocked(nx, ny)) {
        const w = this.edgeWarp(nx, ny); if (w) this.doWarp(w);
        return;
      }
      this.moving = { fx: TB.S.x, fy: TB.S.y, tx: nx, ty: ny, t: 0 };
      this.trail.unshift({ x: TB.S.x, y: TB.S.y, dir: d });
      this.trail.length = Math.min(this.trail.length, 4);
      TB.S.x = nx; TB.S.y = ny;
    },
    // a Challenger Echoweaver who can see the player (straight line, nothing solid between)
    spotter(x, y) {
      if (TB.DBG && TB.DBG.noEncounters) return null;
      if (!TB.S.party.some((m) => m.hp > 0)) return null;
      for (const n of this.npcs()) if (this.sees(n, x, y)) return n;
      return null;
    },
    // does this unbeaten trainer see tile x,y? (straight line in the way it faces, nothing solid or standing between)
    sees(n, x, y) {
      if (!n.trainer || TB.trainerBeaten(n)) return false;
      if (!TB.S.party.some((m) => m.hp > 0)) return false;
      const v = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[n.dir || "down"];
      const nx = typeof n.x === "function" ? n.x() : n.x, ny = typeof n.y === "function" ? n.y() : n.y;
      for (let i = 1; i <= (n.trainer.sight === undefined ? 4 : n.trainer.sight); i++) {
        const tx = nx + v[0] * i, ty = ny + v[1] * i;
        if (tx === x && ty === y) return true;
        if (TB.isSolidTile(this.tileAt(tx, ty)) || this.npcAt(tx, ty)) return false;
      }
      return false;
    },
    edgeWarp(x, y) { return (this.map.warps || []).find((w) => w.x === x && w.y === y && w.bump); },
    async doWarp(w) {
      await this.run(async () => {
        if (w.cond && !w.cond()) { if (w.blockedText) for (const l of [].concat(w.blockedText)) await TB.say(l); return; }
        await TB.fade(220, true);
        TB.pop(TB.scenes.find((s) => s.overlay));
        this.load(w.to, w.tx, w.ty, w.dir || TB.S.dir);
        await this.artWait; // stay dark until the new place's art is in
        await TB.fade(220, false);
      });
    },
    arrive() {
      this.steps++;
      const x = TB.S.x, y = TB.S.y;
      const w = (this.map.warps || []).find((w) => w.x === x && w.y === y && !w.bump);
      if (w) return this.doWarp(w);
      for (const b of this.map.buildings || []) if (b.door && b.door.x === x && b.door.y === y && b.door.to) return this.doWarp(b.door);
      const trig = (this.map.triggers || []).find((t) => x >= t.x && x < t.x + (t.w || 1) && y >= t.y && y < t.y + (t.h || 1) && (!t.cond || t.cond()));
      if (trig) return this.run(() => trig.run());
      const spotter = this.spotter(x, y);
      if (spotter) return this.run(() => TB.trainerChallenge(spotter, true));
      if (this.tileAt(x, y) === '"' && !(TB.DBG && TB.DBG.noEncounters) && this.map.encounters && TB.S.party.length && Math.random() < (this.map.encounters.rate || 0.1)) {
        return this.run(() => TB.wildBattle(this.map.encounters.table));
      }
    },
    draw() {
      const m = this.map; const Z = TB.ZOOM, W = TB.W / Z, H = TB.H / Z;
      if (!m) { ctx.fillStyle = "#1e1626"; ctx.fillRect(0, 0, TB.W, TB.H); return; }
      if (!this.artReady) { TB.drawLoading(this.time); return; }
      ctx.fillStyle = m.indoor ? "#1e1626" : "#fbfaf6"; ctx.fillRect(0, 0, TB.W, TB.H);
      ctx.save(); ctx.scale(Z, Z);
      // camera
      let cx = this.px + T / 2 - W / 2, cy = this.py + T / 2 - H / 2;
      const mw = m.w * T, mh = m.h * T;
      cx = mw <= W ? (mw - W) / 2 : Math.max(0, Math.min(mw - W, cx));
      cy = mh <= H ? (mh - H) / 2 : Math.max(0, Math.min(mh - H, cy));
      this.cam = { x: cx, y: cy };
      const x0 = Math.floor(cx / T) - 1, y0 = Math.floor(cy / T) - 1;
      for (let ty = y0; ty < y0 + H / T + 3; ty++) for (let tx = x0; tx < x0 + W / T + 3; tx++) {
        const ch = (ty < 0 || tx < 0 || ty >= m.h || tx >= m.w) ? (m.indoor ? null : (m.outside || "x")) : m.tiles[ty][tx];
        if (ch) drawTile(ch, Math.round(tx * T - cx), Math.round(ty * T - cy), tx, ty, m, this.time);
      }
      // buildings
      for (const b of m.buildings || []) drawBuilding(b, b.x * T - cx, b.y * T - cy);
      // furniture and plaza pieces from the art sheets (art.js TB.artDecor)
      if (m.decor && TB.artDecor) TB.artDecor(m, cx, cy);
      // objects with custom draw
      for (const o of m.objects || []) if (o.draw && (!o.cond || o.cond())) {
        if (isEcho(o.draw)) drawEcho(o.draw, o.x * T - cx, o.y * T - cy, echoHop(this.time, o.x + "," + o.y, 0)); else o.draw(o.x * T - cx, o.y * T - cy, this.time);
      }
      // sprites sorted by y
      const list = [];
      for (const n of this.npcs()) {
        let nx = typeof n.x === "function" ? n.x() : n.x, ny = typeof n.y === "function" ? n.y() : n.y, nstep = 0;
        if (TB.npcWalk) { const p = TB.npcWalk.pos(n); nx = p.x; ny = p.y; nstep = p.step; }
        list.push({ y: ny * T, draw: () => {
          if (n.drawFn && isEcho(n.drawFn)) drawEcho(n.drawFn, nx * T - cx, ny * T - cy, echoHop(this.time, n.id, nstep)); else if (n.drawFn) n.drawFn(nx * T - cx, ny * T - cy, this.time); else TB.drawPerson(n.look, nx * T - cx, ny * T - cy - 20, n.dir || "down", nstep);
          if (n.alert) { TB.rr(nx * T - cx + 18, ny * T - cy - 112, 28, 40, 8, "#fffaf2", "#3a2a48", 4); TB.text("!", nx * T - cx + 32, ny * T - cy - 110, 32, "#e0303a", "center", 800); }
          else if (n.trainer && !TB.trainerBeaten(n) && n.badge !== false) { ctx.fillStyle = "#e0303a"; ctx.beginPath(); ctx.arc(nx * T - cx + 52, ny * T - cy - 62, 7, 0, 7); ctx.fill(); }
        } });
      }
      // follower: the lead Echo walks one tile behind
      const lead = TB.S.party[0];
      if (lead && !m.noFollower) {
        const f = this.trail[1] || this.trail[0];
        const prog = this.moving ? Math.min(1, this.moving.t) : 1;
        const a = this.trail[1] || f, b = this.trail[0];
        const fx = (a.x + (b.x - a.x) * prog) * T, fy = (a.y + (b.y - a.y) * prog) * T;
        const fdir = b.dir || TB.S.dir;
        list.push({ y: fy - 1, draw: () => drawFollower(lead.species, fx - cx, fy - cy, fdir, this.moving ? this.step : 0) });
      }
      list.push({ y: this.py, draw: () => TB.drawPlayer(TB.playerLook(), this.px - cx, this.py - cy - 20, TB.S.dir, this.moving ? this.step : 0) });
      list.sort((p, q) => p.y - q.y).forEach((s) => s.draw());
      if (m.overlay) m.overlay(cx, cy, this.time);
      ctx.restore();
      // area name banner
      if (this.banner && this.banner.t < 2.6) {
        this.banner.t += 1 / 60;
        const a = Math.min(1, this.banner.t * 3, (2.6 - this.banner.t) * 3);
        ctx.globalAlpha = a; TB.rr(40, 40, 620, 90, 24, "#fffaf2", "#3a2a48", 6);
        TB.text(this.banner.text, 350, 62, 40, "#3a2a48", "center", 800); ctx.globalAlpha = 1;
      }
    },
  };
  TB.world = world;

  // ---------- Challenger Echoweavers and other NPCs with Echoes ----------
  // npc.trainer = { id, name, team: () => [mons], intro, winLines, loseLines, prize, after: [lines], sight, onWin }
  TB.trainerBeaten = (n) => !!TB.S.flags["TR_" + n.trainer.id];
  TB.trainerChallenge = async function (n, spotted) {
    const tr = n.trainer;
    if (TB.trainerBeaten(n)) { for (const l of [].concat(tr.after || ["Good battle earlier!"])) await TB.say(tr.name, l); if (tr.afterFn) await tr.afterFn(); return "done"; }
    if (spotted) { n.alert = true; await TB.wait(650); n.alert = false; }
    if (!TB.S.party.some((m) => m.hp > 0)) { await TB.say(tr.name, "Your Echoes look worn out. Heal up, then come battle me!"); return "none"; }
    const r = await TB.battle({ bg: tr.bg || (world.map && world.map.battleBg) || "grass", trainer: { name: tr.name, look: n.look, team: tr.team(), intro: tr.intro, winLines: tr.winLines, loseLines: tr.loseLines, prize: tr.prize } });
    if (r === "win") { TB.setFlag("TR_" + tr.id); if (tr.onWin) await tr.onWin(); }
    else if (r === "lose") await TB.whiteout();
    return r;
  };
  TB.trainerNpc = function (o) {
    return Object.assign({ look: TB.LOOKS.kid, dir: "down" }, o, { talk: (n) => TB.trainerChallenge(n, false) });
  };
  TB.banner = (t) => { world.banner = { text: t, t: 0 }; };

  // ---------- Echoes standing in the world ----------
  // Owner 2026-12-03: Echoes on the map don't float up and down. They stand on the ground, give a little hop now and then,
  // and hop with every step when they walk (they wander like NPCs, see npcwalk.js).
  // A draw function that paints a creature gets a frozen clock (so its old sine bob stops) and is lifted by the hop instead.
  const echoFns = new WeakMap();
  function isEcho(fn) {
    if (!echoFns.has(fn)) echoFns.set(fn, /drawCreature/.test(String(fn)));
    return echoFns.get(fn);
  }
  TB.isEchoDraw = isEcho;
  function echoHop(time, seed, step) {
    if (step) return -Math.abs(Math.sin(step * Math.PI)) * 12; // one hop per tile
    let h = 0; const s = String(seed); for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    const period = 2.4 + (h % 13) / 10, u = (time + (h % 97) / 10) % period; // seconds into this cycle
    if (u < 0.32) return -Math.sin(u / 0.32 * Math.PI) * 9;
    if (u > 0.4 && u < 0.62 && h % 3 === 0) return -Math.sin((u - 0.4) / 0.22 * Math.PI) * 5; // some do a double hop
    return 0;
  }
  function drawEcho(fn, px, py, hop) {
    ctx.save(); ctx.translate(0, hop); fn(px, py, 0); ctx.restore();
  }

  function drawFollower(species, x, y, dir, step) {
    const im = TB.img(TB.spriteUrl(species, "follow"));
    const size = 112, ox = x + T / 2 - size / 2, oy = y + T - size + 6;
    const frame = Math.floor(step * 2) % 2;
    ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.beginPath(); ctx.ellipse(x + 32, y + 60, 22, 7, 0, 0, 7); ctx.fill();
    if (im) {
      const fw = im.naturalWidth / 6;
      const col = { down: 0, up: 2, left: 4, right: 4 }[dir] + frame;
      ctx.save();
      if (dir === "right") { ctx.translate(ox + size, oy); ctx.scale(-1, 1); ctx.drawImage(im, col * fw, 0, fw, im.naturalHeight, 0, 0, size, size); }
      else ctx.drawImage(im, col * fw, 0, fw, im.naturalHeight, ox, oy, size, size);
      ctx.restore();
    } else {
      TB.drawIcon(species, x + 2, y - 8 - (step ? Math.abs(Math.sin(step * Math.PI)) * 6 : 0), 60, frame);
    }
  }

  function drawBuilding(b, x, y) {
    const w = b.w * T, h = b.h * T;
    const roofH = Math.min(h * 0.5, T * 1.6);
    if (TB.artBuilding && TB.artBuilding(b, x, y)) {
      if (b.label) { // name plate under the eaves
        const label = TB.fill(b.label);
        ctx.font = "800 22px " + TB.FONT; const tw = ctx.measureText(label).width + 26;
        TB.rr(x + w / 2 - tw / 2, y + roofH - 4, tw, 34, 9, "rgba(58,42,72,0.85)");
        TB.text(label, x + w / 2, y + roofH + 1, 22, "#fff", "center", 800);
      }
      return;
    }
    ctx.fillStyle = "rgba(0,0,0,0.15)"; ctx.fillRect(x + 8, y + 12, w, h);
    TB.rr(x, y + roofH - 10, w, h - roofH + 10, 6, b.wall || "#fff2dc", "#3a2a48", 4);
    // roof
    ctx.fillStyle = b.roof || "#d0506a"; ctx.strokeStyle = "#3a2a48"; ctx.lineWidth = 4;
    ctx.beginPath();
    if (b.style === "pagoda") {
      ctx.moveTo(x - 24, y + roofH); ctx.quadraticCurveTo(x + w / 2, y + roofH - 30, x + w + 24, y + roofH);
      ctx.lineTo(x + w - 20, y + 6); ctx.lineTo(x + 20, y + 6); ctx.closePath();
    } else if (b.style === "dome") {
      ctx.moveTo(x - 10, y + roofH); ctx.lineTo(x + w + 10, y + roofH); ctx.arc(x + w / 2, y + roofH, w / 2 + 10, 0, Math.PI, true);
    } else { ctx.moveTo(x - 14, y + roofH); ctx.lineTo(x + w / 2, y - 6); ctx.lineTo(x + w + 14, y + roofH); ctx.closePath(); }
    ctx.fill(); ctx.stroke();
    if (b.style === "dome") { ctx.fillStyle = "rgba(200,230,255,0.6)"; ctx.beginPath(); ctx.arc(x + w / 2, y + roofH, w / 2 - 10, Math.PI, 0); ctx.fill(); }
    // windows
    const wy = y + roofH + 20;
    for (let i = 0; i < b.w; i++) {
      if (b.door && b.x + i === b.door.x) continue;
      if (wy + 40 < y + h - 10) TB.rr(x + i * T + 14, wy, 36, 34, 6, "#bfe4ff", "#3a2a48", 3);
    }
    // door
    if (b.door) {
      const dx = (b.door.x - b.x) * T, dy = (b.door.y - b.y) * T;
      TB.rr(x + dx + 10, y + dy - 6, T - 20, T + 4, 8, b.doorColor || "#8a5a34", "#3a2a48", 4);
      ctx.fillStyle = "#f2c232"; ctx.beginPath(); ctx.arc(x + dx + T - 22, y + dy + 26, 4, 0, 7); ctx.fill();
    }
    if (b.label) {
      const label = TB.fill(b.label);
      ctx.font = "800 26px " + TB.FONT; const tw = ctx.measureText(label).width + 30;
      TB.rr(x + w / 2 - tw / 2, y + roofH - 4, tw, 40, 10, "#3a2a48");
      TB.text(label, x + w / 2, y + roofH + 2, 26, "#fff", "center", 800);
    }
  }
})(window.TB);

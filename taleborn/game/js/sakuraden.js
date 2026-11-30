// Taleborn: the rebuilt Sakuraden opening (owner feedback 2026-11-29).
// Rift Gate arrival on the Torii Path (wild Echoes + Challenger Echoweavers), a busy Petalfall
// with ten buildings you can enter, errands and NPC battles, the Petalfall Rice Paddies,
// more trainers on Blossom Road, Hayate's Training Scroll and a Seal gauntlet before the Fist Seal.
// Story source: story/02_SAKURADEN.md (SAK-M01, SAK-C1, section 9 and "Realm layout").
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const T = 64;
  const ctx = TB.ctx;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const sp = (n) => TB.findSpecies(n);
  const mon = (n, l) => TB.makeMon(sp(n), l);
  const L = TB.LOOKS;
  const STORY = () => TB.STORY;

  // ---------- grid helpers ----------
  function G(w, h, fill) { return Array.from({ length: h }, () => Array(w).fill(fill)); }
  function rect(g, x0, y0, x1, y1, ch) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y] && g[y][x] !== undefined) g[y][x] = ch; }
  function put(g, x, y, ch) { if (g[y] && g[y][x] !== undefined) g[y][x] = ch; }
  const strs = (g) => g.map((r) => r.join(""));
  function scatter(g, ch, on, n, seed) { const h = g.length, w = g[0].length; let s = seed; for (let i = 0; i < n; i++) { s = (s * 9301 + 49297) % 233280; const x = s % w; s = (s * 9301 + 49297) % 233280; const y = s % h; if (g[y][x] === on) g[y][x] = ch; } }

  // ---------- small drawings ----------
  function drawTorii(px, py, t) {
    if (TB.artObject && TB.artObject("torii", px, py, 2, 3)) return;
    TB.rr(px - 4, py - 80, 26, 150, 4, "#d8343a", "#3a2a48", 5); TB.rr(px + 2 * T - 22, py - 80, 26, 150, 4, "#d8343a", "#3a2a48", 5);
    TB.rr(px - 40, py - 108, 2 * T + 80, 26, 8, "#2a2030"); TB.rr(px - 30, py - 86, 2 * T + 60, 18, 4, "#d8343a", "#3a2a48", 4);
    TB.rr(px - 14, py - 50, 2 * T + 28, 14, 4, "#d8343a", "#3a2a48", 4);
    const g = ctx.createRadialGradient(px + T, py, 10, px + T, py, 80);
    g.addColorStop(0, "rgba(255,190,220,0.75)"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px + T, py - 10, 70 + Math.sin(t * 3) * 6, 0, 7); ctx.fill();
    for (let i = 0; i < 10; i++) {
      const x = px + T + Math.sin(t * 1.3 + i * 2.1) * 70, y = py - 30 + ((t * 40 + i * 37) % 100);
      ctx.fillStyle = "rgba(255,170,200,0.9)"; ctx.beginPath(); ctx.ellipse(x, y, 7, 4, i + t, 0, 7); ctx.fill();
    }
  }
  function drawWell(px, py) {
    if (TB.artObject && TB.artObject("well", px, py, 1, 1)) return;
    ctx.fillStyle = "#9a9aa8"; ctx.beginPath(); ctx.ellipse(px + 32, py + 40, 28, 16, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "#3a2a48"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = "#3c6ea0"; ctx.beginPath(); ctx.ellipse(px + 32, py + 38, 18, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#d8343a"; ctx.fillRect(px + 4, py - 6, 56, 10); ctx.fillStyle = "#7a5236"; ctx.fillRect(px + 6, py, 6, 36); ctx.fillRect(px + 52, py, 6, 36);
  }
  function drawStatue(px, py, i) {
    if (TB.artSheetCell && TB.artSheetCell(i, px, py)) {
      if ((S().flags.stonesTouched || {})[i]) { ctx.fillStyle = "rgba(255,210,120,0.45)"; ctx.beginPath(); ctx.arc(px + 32, py + 28, 26, 0, 7); ctx.fill(); }
      return;
    }
    TB.rr(px + 14, py + 30, 36, 26, 6, "#a8a8b4", "#3a2a48", 3);
    ctx.fillStyle = "#c8c8d4"; ctx.beginPath(); ctx.arc(px + 32, py + 22, 16, 0, 7); ctx.fill(); ctx.strokeStyle = "#3a2a48"; ctx.lineWidth = 3; ctx.stroke();
    TB.text(["鼠", "牛", "虎", "兎", "竜", "蛇", "馬", "羊", "猿", "鶏", "犬", "猪"][i], px + 32, py + 8, 20, "#3a2a48", "center", 800);
    const touched = (S().flags.stonesTouched || {})[i];
    if (touched) { ctx.fillStyle = "rgba(255,210,120,0.55)"; ctx.beginPath(); ctx.arc(px + 32, py + 22, 22, 0, 7); ctx.fill(); }
  }
  function drawSparkle(px, py, t) {
    if (TB.artSheetCell && TB.artSheetCell(12 + (Math.floor(t * 4) % 2), px, py)) return;
    const a = 0.6 + Math.sin(t * 5) * 0.4;
    ctx.fillStyle = "rgba(255,255,255," + a + ")";
    ctx.beginPath(); ctx.moveTo(px + 32, py + 16); ctx.lineTo(px + 37, py + 30); ctx.lineTo(px + 50, py + 34); ctx.lineTo(px + 37, py + 38); ctx.lineTo(px + 32, py + 52); ctx.lineTo(px + 27, py + 38); ctx.lineTo(px + 14, py + 34); ctx.lineTo(px + 27, py + 30); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(180,180,220," + a + ")"; ctx.lineWidth = 2; ctx.stroke();
  }
  function drawScarecrow(px, py) {
    if (TB.artObject && TB.artObject("scarecrow", px, py, 1, 2)) return;
    ctx.fillStyle = "#7a5236"; ctx.fillRect(px + 29, py - 10, 6, 70); ctx.fillRect(px + 6, py + 10, 52, 6);
    TB.rr(px + 16, py + 12, 32, 30, 6, "#c84a3a", "#3a2a48", 3);
    ctx.fillStyle = "#e8c870"; ctx.beginPath(); ctx.arc(px + 32, py - 4, 14, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#c8a040"; ctx.fillRect(px + 12, py - 20, 40, 8);
  }
  function drawCreatureNpc(name, bob) {
    return (px, py, t) => TB.drawCreature(sp(name), "front", px - 8, py - 26 + Math.sin(t * 3 + bob) * 3, 80);
  }

  // ---------- an interior room with a door at the bottom middle ----------
  function room(id, o) {
    const w = o.w || 11, h = o.h || 8;
    const g = G(w, h, "F");
    rect(g, 0, 0, w - 1, 0, "W"); rect(g, 0, 0, 0, h - 1, "W"); rect(g, w - 1, 0, w - 1, h - 1, "W"); rect(g, 0, h - 1, w - 1, h - 1, "W");
    const door = Math.floor(w / 2);
    put(g, door, h - 1, "c"); put(g, door, h - 2, "c");
    if (o.build) o.build(g, put, rect);
    TB.MAPS[id] = Object.assign({
      name: o.name, indoor: true, tiles: strs(g), floor: o.floor || "#e4c49a", floor2: o.floor2 || "#cfa878", wall: o.wall || "#fff4e6", carpet: o.carpet || "#d0506a",
      warps: [{ x: door, y: h - 1, to: o.exit.map, tx: o.exit.x, ty: o.exit.y, dir: "down" }],
      battleBg: o.battleBg || "sakura",
    }, o.extra || {});
    return TB.MAPS[id];
  }

  // ======================================================================
  //  Sakuraden errands and the Training Scroll
  // ======================================================================
  const ROAD_TRAINERS = ["tp_yuna", "tp_kota", "tp_hina", "tp_renji", "br_ken", "br_aoi", "br_jiro", "br_sho", "br_ayame", "br_momo"];
  const ERRANDS = [
    { flag: "SAK_ERR_PESTS", name: "Granny Ine's paddy pests" },
    { flag: "SAK_ERR_DELIVERY", name: "Daisuke's ramen delivery" },
    { flag: "SAK_ERR_PINS", name: "Nuiko's lost pins" },
    { flag: "SAK_ERR_STONES", name: "The Twelve Stones" },
  ];
  const treesDone = () => Object.keys(S().flags.restoredTrees || {}).length;
  const roadDone = () => ROAD_TRAINERS.filter((id) => TB.flag("TR_" + id)).length;
  const errandsDone = () => ERRANDS.filter((e) => TB.flag(e.flag)).length;
  TB.SAK = {
    stamps() {
      return [
        { name: "Road Stamp", how: "Beat every Challenger on the Torii Path and Blossom Road", now: roadDone(), need: ROAD_TRAINERS.length },
        { name: "Kindness Stamp", how: "Help Petalfall neighbors (any 3 errands)", now: errandsDone(), need: 3 },
        { name: "Promise Stamp", how: "Drive the Redactors off Blossom Road, then restore 4 blank trees", now: (TB.flag("SAK_KAGE_MET") ? 1 : 0) + Math.min(4, treesDone()), need: 5 },
        { name: "Spirit Stamp", how: "Spar with Taro at the Ippo Dojo", now: TB.flag("TARO_SPAR") ? 1 : 0, need: 1 },
      ];
    },
    scrollDone() { return this.stamps().every((s) => s.now >= s.need); },
    async journal() {
      const rows = TB.HELP ? TB.HELP.journalRows() : [];
      if (TB.flag("SAK_SCROLL") && !TB.flag("SAK_SEAL_1")) {
        rows.push({ label: "Hayate's Training Scroll", sub: "Fill all four stamps, then beat the Seal gauntlet" });
        for (const s of this.stamps()) rows.push({ label: (s.now >= s.need ? "✓ " : "○ ") + s.name, sub: s.how, right: Math.min(s.now, s.need) + " / " + s.need, dim: s.now >= s.need });
        if (this.scrollDone()) rows.push({ label: "○ Seal gauntlet", sub: "Beat Keiko, Daigo, Yumi and Taro on the mats, then Hayate", right: gauntletDone() + " / 4" });
      }
      if (TB.flag("SAK_SEAL_1")) rows.push({ label: "✓ Fist Seal", sub: "Earned from Sensei Hayate at the Ippo Dojo", dim: true });
      rows.push({ label: "Petalfall errands", sub: "Help the neighbors: " + errandsDone() + " of " + ERRANDS.length + " done" });
      for (const e of ERRANDS) rows.push({ label: (TB.flag(e.flag) ? "✓ " : "○ ") + e.name, dim: TB.flag(e.flag) });
      rows.push({ label: "Blank trees restored", right: treesDone() + " / 8" });
      if (!TB.flag("SAK_ARRIVED") && !(TB.HELP && TB.HELP.journalRows().length)) rows.length = 0;
      if (!rows.length) { await say("Your journal is empty. Adventures go here!"); return; }
      await TB.listScene("Journal", rows, { per: 7, rh: 110, footer: "X: back" });
    },
  };

  // ======================================================================
  //  TORII PATH (Rift Gate arrival route)
  // ======================================================================
  (function () {
    const W = 26, H = 42;
    const g = G(W, H, ".");
    scatter(g, ",", ".", 90, 17);
    rect(g, 0, 0, 1, H - 1, "x"); rect(g, W - 2, 0, W - 1, H - 1, "x"); rect(g, 2, 0, 2, H - 1, "s"); rect(g, W - 3, 0, W - 3, H - 1, "s");
    rect(g, 2, 0, W - 3, 1, "s");
    // the winding stone path
    rect(g, 11, 2, 14, 2, "="); rect(g, 12, 3, 13, 10, "=");
    rect(g, 8, 10, 13, 11, "="); rect(g, 8, 11, 9, 19, "=");
    rect(g, 8, 19, 17, 20, "="); rect(g, 16, 20, 17, 28, "=");
    rect(g, 12, 28, 17, 29, "="); rect(g, 12, 29, 13, H - 1, "=");
    put(g, 12, 3, "R"); put(g, 13, 3, "R");
    // tall grass (some of it right across the path, so you can't always avoid it)
    rect(g, 4, 4, 9, 8, '"'); rect(g, 15, 5, 21, 9, '"');
    rect(g, 10, 13, 15, 17, '"'); rect(g, 3, 14, 6, 18, '"');
    rect(g, 18, 14, 22, 18, '"'); rect(g, 8, 22, 14, 26, '"');
    rect(g, 18, 23, 22, 27, '"'); rect(g, 12, 31, 13, 33, '"'); rect(g, 4, 31, 10, 37, '"'); rect(g, 15, 32, 21, 37, '"');
    // pond, lanterns, trees
    rect(g, 19, 11, 22, 12, "~");
    [[11, 4], [14, 4], [11, 8], [14, 8], [7, 12], [10, 18], [15, 21], [18, 27], [11, 30], [14, 30], [11, 39], [14, 39]].forEach(([x, y]) => put(g, x, y, "L"));
    [[5, 11], [6, 21], [4, 27], [21, 20], [20, 30], [6, 39], [19, 39], [15, 12], [10, 27]].forEach(([x, y]) => put(g, x, y, "s"));
    put(g, 14, 38, "n"); put(g, 10, 4, "n");
    rect(g, 3, 40, W - 4, 40, "s"); put(g, 12, 40, "="); put(g, 13, 40, "=");
    TB.MAPS.torii_path = {
      name: "Torii Path", tiles: strs(g), grass: "#9ee07a", grass2: "#8bd36a", path: "#f3dcc0", tall: "#5aa848", signOnGrass: true, battleBg: "sakura",
      encounters: { rate: 0.13, table: [["Fledgedge", 3, 5, 4, "respect"], ["Mewlet", 3, 5, 4], ["Tobikko", 3, 5, 3], ["Tsugibun", 4, 5, 2], ["Kunikit", 4, 6, 1, "respect"]] },
      warps: [{ x: 12, y: 41, to: "petalfall", tx: 21, ty: 1, dir: "down" }, { x: 13, y: 41, to: "petalfall", tx: 22, ty: 1, dir: "down" }],
      objects: [
        { x: 12, y: 3, draw: (px, py, t) => drawTorii(px, py, t), use: () => STORY().riftGate() },
        { x: 13, y: 3, use: () => STORY().riftGate() },
      ],
      signs: [
        { x: 10, y: 4, text: ["RIFT GATE TORII. Welcome to Sakuraden!", "Petalfall Village is at the bottom of the Torii Path. Challengers wait along the way."] },
        { x: 14, y: 38, text: ["PETALFALL VILLAGE just ahead.", "Ippo Dojo, Ramen Daisuke, Healing Inn, Ink Shop, Hanagasa Tailors and more!"] },
      ],
      npcs: [
        { id: "ryo", x: 15, y: 3, look: L.gatekeep, dir: "left", talk: () => TB.SAK.ryo() },
        { id: "mio", x: 15, y: 10, look: L.kid, dir: "left", talk: async () => {
          await say("TRADE KID MIO", "Where are you from? Another Realm? Do they have melon buns there? ...They DON'T?!");
          await say("TRADE KID MIO", "Tip! See the red dot over a person's head? That's a Challenger. If they spot you, you battle. No take-backs!");
        } },
        TB.trainerNpc({ id: "tp_yuna", x: 6, y: 13, look: L.challenger, dir: "right", trainer: { id: "tp_yuna", name: "CHALLENGER YUNA", sight: 3, team: () => [mon("Tobikko", 4), mon("Mewlet", 5)],
          intro: ["You just came through the Gate? Then you're a new Echoweaver! First battle of your episode!"], winLines: ["Episode one, and I'm already the side character..."], prize: 150,
          after: ["Petalfall has an inn. Rest there. Trust me, I live there now."] } }),
        TB.trainerNpc({ id: "tp_kota", x: 18, y: 22, look: L.challenger2, dir: "left", trainer: { id: "tp_kota", name: "CHALLENGER KOTA", sight: 3, team: () => [mon("Tsugibun", 5), mon("Kunikit", 5)],
          intro: ["Our eyes met! In Sakuraden, that means a battle! It's basically the law!"], winLines: ["Okay! You're legit! I'm telling everyone."], prize: 180,
          after: ["Sensei Hayate won't give a Seal to someone who skips the road. He checks. He ALWAYS checks."] } }),
        TB.trainerNpc({ id: "tp_hina", x: 10, y: 31, look: L.challenger3, dir: "right", trainer: { id: "tp_hina", name: "CHALLENGER HINA", sight: 3, team: () => [mon("Tobikko", 5), mon("Ottskip", 6)],
          intro: ["I've been waiting all day for someone to battle! You'll do!"], winLines: ["Waiting all day... for THAT?! Okay, it was worth it."], prize: 200,
          after: ["The Ippo Dojo is huge and SO empty. Hayate's students all left. Sad, right?"] } }),
        TB.trainerNpc({ id: "tp_renji", x: 5, y: 37, look: L.schoolkid, dir: "up", trainer: { id: "tp_renji", name: "CHALLENGER RENJI", sight: 5, team: () => [mon("Kibamaru", 7), mon("Mewlet", 6)],
          intro: ["Shh! I'm hiding in the grass for a surprise attack! ...Surprise!"], winLines: ["The surprise was mostly on me."], prize: 220,
          after: ["Tall grass is the best hiding spot. Also the itchiest."] } }),
      ],
      onEnter: async () => { TB.banner("Torii Path"); if (!TB.flag("SAK_ARRIVED")) await TB.SAK.arrival(); },
    };
  })();

  // ======================================================================
  //  PETALFALL VILLAGE (busy town, ten buildings to enter)
  // ======================================================================
  (function () {
    const W = 44, H = 34;
    const g = G(W, H, ".");
    scatter(g, ",", ".", 160, 31);
    rect(g, 0, 0, W - 1, 0, "x"); rect(g, 0, H - 1, W - 1, H - 1, "x"); rect(g, 0, 0, 0, H - 1, "x"); rect(g, W - 1, 0, W - 1, H - 1, "x");
    rect(g, 1, 1, W - 2, 1, "s"); rect(g, 1, H - 2, W - 2, H - 2, "s"); rect(g, 1, 1, 1, H - 2, "s"); rect(g, W - 2, 1, W - 2, H - 2, "s");
    // roads
    rect(g, 21, 0, 22, H - 1, "=");
    rect(g, 3, 8, 40, 8, "="); rect(g, 2, 16, W - 1, 17, "="); rect(g, 3, 25, 40, 25, "=");
    rect(g, 3, 8, 3, 25, "="); rect(g, 40, 8, 40, 25, "=");
    rect(g, 27, 13, 27, 15, "="); rect(g, 35, 13, 35, 15, "=");
    rect(g, 8, 8, 8, 8, "="); rect(g, 16, 8, 16, 8, "=");
    rect(g, 17, 11, 20, 14, "="); // the plaza
    // water garden by the shrine, fences by the farm
    rect(g, 11, 27, 16, 29, "~"); rect(g, 30, 27, 38, 27, "f"); rect(g, 30, 30, 38, 30, "f");
    put(g, 18, 12, "Y"); put(g, 20, 10, "n"); put(g, 41, 15, "n");
    [[20, 3], [23, 3], [20, 6], [23, 6], [20, 19], [23, 19], [20, 22], [23, 22], [20, 28], [23, 28], [10, 15], [33, 15]].forEach(([x, y]) => put(g, x, y, "L"));
    [[14, 11], [12, 13], [5, 12], [8, 13], [30, 19], [39, 11], [38, 19], [6, 29], [26, 30], [19, 30], [5, 19], [17, 20]].forEach(([x, y]) => put(g, x, y, "s"));
    put(g, W - 1, 16, "="); put(g, W - 1, 17, "=");
    TB.MAPS.petalfall = {
      name: "Petalfall Village", tiles: strs(g), grass: "#9ee07a", grass2: "#8bd36a", path: "#f3dcc0", signOnGrass: true, battleBg: "sakura",
      buildings: [
        { x: 4, y: 3, w: 9, h: 5, style: "pagoda", roof: "#3a3a5a", wall: "#fff4e6", label: "Ippo Dojo", door: { x: 8, y: 7, to: "dojo", tx: 7, ty: 12, dir: "up" } },
        { x: 14, y: 4, w: 5, h: 4, style: "pagoda", roof: "#a85a3a", wall: "#fff4e6", label: "Fumiko", door: { x: 16, y: 7, to: "sak_fumiko", tx: 5, ty: 6, dir: "up" } },
        { x: 25, y: 3, w: 6, h: 4, style: "pagoda", roof: "#d0506a", wall: "#fff4e6", label: "Healing Inn", door: { x: 27, y: 6, to: "sak_inn", tx: 5, ty: 6, dir: "up" } },
        { x: 33, y: 3, w: 5, h: 4, style: "pagoda", roof: "#3c8ef0", wall: "#fff4e6", label: "Ink Shop", door: { x: 35, y: 6, to: "sak_shop", tx: 5, ty: 6, dir: "up" } },
        { x: 25, y: 9, w: 6, h: 4, style: "pagoda", roof: "#e04848", wall: "#fff4e6", label: "Ramen Daisuke", door: { x: 27, y: 12, to: "sak_ramen", tx: 5, ty: 6, dir: "up" } },
        { x: 33, y: 9, w: 5, h: 4, style: "pagoda", roof: "#c84a8a", wall: "#fff4e6", label: "Tailors", door: { x: 35, y: 12, to: "sak_tailor", tx: 5, ty: 6, dir: "up" } },
        { x: 4, y: 20, w: 6, h: 5, style: "pagoda", roof: "#5a4a8a", wall: "#f6efe0", label: "Twelve Stones", door: { x: 7, y: 24, to: "sak_shrine", tx: 6, ty: 9, dir: "up" } },
        { x: 12, y: 21, w: 5, h: 4, roof: "#8a6a4a", wall: "#fff4e6", label: "Genji", door: { x: 14, y: 24, to: "sak_genji", tx: 5, ty: 6, dir: "up" } },
        { x: 26, y: 21, w: 5, h: 4, roof: "#f2a23a", wall: "#fff4e6", label: "Haru & Natsu", door: { x: 28, y: 24, to: "sak_twins", tx: 5, ty: 6, dir: "up" } },
        { x: 33, y: 21, w: 5, h: 4, roof: "#6a8a3a", wall: "#fff4e6", label: "Farmhouse", door: { x: 35, y: 24, to: "sak_farm", tx: 5, ty: 6, dir: "up" } },
      ],
      objects: [
        { x: 18, y: 12, draw: (px, py) => drawWell(px, py), use: () => TB.SAK.well() },
        { x: 19, y: 13, cond: () => !(S().flags.pins || {}).well && TB.flag("SAK_PINS_ON"), draw: (px, py, t) => drawSparkle(px, py, t), use: () => TB.SAK.pin("well") },
      ],
      signs: [
        { x: 20, y: 10, text: ["PETALFALL VILLAGE. Torii Path to the north. Blossom Road to the south. The Rice Paddies to the east.", "Rule of the village: never, EVER skip lunch."] },
        { x: 41, y: 15, text: ["EAST: Petalfall Rice Paddies. Mind your boots!"] },
      ],
      npcs: [
        { id: "kotone", x: 36, y: 7, look: L.cardkid, dir: "down", trainer: { id: "pf_kotone", name: "CARD-KEEPER KOTONE", sight: 0, team: () => [mon("Fudalet", 10), mon("Futapen", 10)],
          intro: ["Card-keeper Kotone, on duty! ...I made up that title. It's still official.", "A magical card battle! Ready? Transform! ...You don't have to transform. I just like saying it."],
          winLines: ["My cards are scattered! Like in the storm! ...Okay, not that bad."], prize: 260,
          after: ["My grandma's cards flew away in a storm. Seven of them. When I'm braver, I'm going to find them all."] }, talk: (n) => TB.trainerChallenge(n, false), badge: true },
        { id: "emi", x: 24, y: 14, look: L.kid, dir: "down", talk: async () => {
          await say("TIP-GIVER EMI", "Tip! Echoes with a red headband want a 1-on-1 duel. Don't switch! They hate that!");
          await say("TIP-GIVER EMI", "Tip number two! Sensei Hayate has a Training Scroll. Fill all four stamps and his students will test you. THEN him!");
        } },
        { id: "genji_out", x: 19, y: 15, look: L.elder, dir: "down", talk: async () => {
          await say("OLD MAN GENJI", "Did you hear? Hayate ate nine bowls yesterday. NINE. The man is a legend. Of stomachs.");
          await say("OLD MAN GENJI", "I'm out here for the gossip. My house is on the south road if you want to battle an old man. I warn you, I'm VERY old. Strong, though.");
        } },
        { id: "isamu_out", x: 38, y: 16, look: L.farmer, dir: "left", talk: async () => {
          await say("FARMER ISAMU", "Rice paddies are fine. Turnips are fine. My back is NOT fine. Ha ha!");
          await say("FARMER ISAMU", "Granny Ine needs help in the paddies, east of here. Wild Echoes keep trampling the rice.");
        } },
        { id: "fumiko_out", x: 15, y: 9, look: L.elder, dir: "down", cond: () => !TB.flag("SAK_TREES_DONE"), talk: async () => {
          await say("GRANDMA FUMIKO", "My cherry trees on Blossom Road went white. Blank. Like nobody ever drew them.");
          await say("GRANDMA FUMIKO", "If you have Ink, child... would you bring them back? There are eight. I counted every one.");
        } },
        { id: "villager1", x: 10, y: 18, look: L.challenger2, dir: "up", talk: async () => { await say("VILLAGER SORA", "Everyone shouts their attack names here. My grandma shouts 'TEA TIME!' and it's super effective."); } },
        { id: "villager2", x: 31, y: 26, look: L.student2, dir: "left", talk: async () => { await say("VILLAGER TOMO", "The dojo used to be so loud. Kiai! Kiai! Now it's just Taro. And the sandbag. Mostly the sandbag."); } },
      ],
      warps: [
        { x: 21, y: 0, to: "torii_path", tx: 12, ty: 40, dir: "up" }, { x: 22, y: 0, to: "torii_path", tx: 13, ty: 40, dir: "up" },
        { x: 21, y: 33, to: "blossom", tx: 11, ty: 1, dir: "down" }, { x: 22, y: 33, to: "blossom", tx: 12, ty: 1, dir: "down" },
        { x: 43, y: 16, to: "paddies", tx: 1, ty: 9, dir: "right" }, { x: 43, y: 17, to: "paddies", tx: 1, ty: 10, dir: "right" },
      ],
      onEnter: async () => { TB.banner("Petalfall Village"); if (!TB.flag("SAK_RAMEN") && TB.flag("SAK_ARRIVED")) await TB.SAK.ramenWelcome(); },
    };
  })();

  // ---------- Petalfall interiors ----------
  room("sak_ramen", { name: "Ramen Daisuke", exit: { map: "petalfall", x: 27, y: 13 }, floor: "#e8c49a", carpet: "#e04848",
    build: (g) => { rect(g, 1, 1, 9, 1, "K"); rect(g, 2, 3, 8, 3, "T"); put(g, 5, 3, "F"); put(g, 1, 5, "T"); put(g, 9, 5, "T"); },
    extra: { npcs: [
      { id: "daisuke", x: 5, y: 2, look: L.chef, dir: "down", talk: () => TB.SAK.daisuke() },
      { id: "ramen_kid", x: 2, y: 4, look: L.schoolkid, dir: "up", talk: async () => { await say("NOODLE FAN", "Slurping loudly is polite here! SLUUUURP! ...I've been told to slurp less loudly."); } },
    ] } });
  room("sak_fumiko", { name: "Grandma Fumiko's House", exit: { map: "petalfall", x: 16, y: 8 }, floor: "#e2c8a0", carpet: "#ff9ec0",
    build: (g) => { rect(g, 1, 1, 3, 1, "K"); rect(g, 4, 3, 6, 3, "T"); put(g, 9, 1, "B"); },
    extra: { npcs: [
      { id: "fumiko_in", x: 7, y: 2, look: L.elder, dir: "down", talk: () => TB.SAK.fumiko() },
    ], objects: [
      { x: 2, y: 5, cond: () => !(S().flags.pins || {}).fumiko && TB.flag("SAK_PINS_ON"), draw: (px, py, t) => drawSparkle(px, py, t), use: () => TB.SAK.pin("fumiko") },
      { x: 2, y: 1, use: async () => { await say("A shelf of photo albums. Every page is a cherry tree in a different year."); } },
    ] } });
  room("sak_tailor", { name: "Hanagasa Tailors", exit: { map: "petalfall", x: 35, y: 13 }, floor: "#efd8e4", floor2: "#ddbccd", carpet: "#c84a8a",
    build: (g) => { rect(g, 1, 1, 4, 1, "K"); rect(g, 6, 1, 9, 1, "K"); rect(g, 3, 3, 7, 3, "T"); put(g, 5, 3, "F"); },
    extra: { npcs: [{ id: "nuiko", x: 5, y: 2, look: L.tailor, dir: "down", talk: () => TB.SAK.nuiko() }] } });
  room("sak_genji", { name: "Old Man Genji's House", exit: { map: "petalfall", x: 14, y: 25 }, floor: "#d8c09a",
    build: (g) => { rect(g, 1, 1, 2, 1, "K"); rect(g, 3, 3, 4, 3, "T"); rect(g, 6, 3, 7, 3, "T"); put(g, 9, 1, "B"); },
    extra: { npcs: [
      TB.trainerNpc({ id: "genji", x: 5, y: 2, look: L.elder, dir: "down", trainer: { id: "pf_genji", name: "OLD MAN GENJI", sight: 0, team: () => [mon("Ippanmo", 9), mon("Spinoose", 10)],
        intro: ["Did you hear? A new Echoweaver is in town. ...Oh, it's you! Then let's make some gossip of our own!"],
        winLines: ["Ha! Did you hear? An old man just lost to a beginner! I'll tell everyone. It's a good story."], prize: 320,
        after: ["Did you hear? Hayate's old students might come back. If someone challenged for the Fist Seal, I bet they would."] } }),
    ] } });
  room("sak_twins", { name: "Haru and Natsu's House", exit: { map: "petalfall", x: 28, y: 25 }, floor: "#f0d8a8", carpet: "#f2a23a",
    build: (g) => { put(g, 1, 1, "B"); put(g, 9, 1, "B"); rect(g, 4, 3, 6, 3, "T"); },
    extra: { npcs: [
      TB.trainerNpc({ id: "haru", x: 3, y: 4, look: L.kid, dir: "right", trainer: { id: "pf_haru", name: "KID HARU", sight: 0, team: () => [mon("Tsugibun", 8), mon("Kabebit", 8)],
        intro: ["I'm practicing my attack name. HYPER... MEGA... ULTRA... um... PUNCH! Let's test it on you!"], winLines: ["It needs work. The name AND the punch."], prize: 160,
        after: ["New idea: SUPER... DUPER... um... I'll think of it."] } }),
      TB.trainerNpc({ id: "natsu", x: 7, y: 4, look: L.cardkid, dir: "left", trainer: { id: "pf_natsu", name: "KID NATSU", sight: 0, team: () => [mon("Tobikko", 8), mon("Mewlet", 9)],
        intro: ["Every time Haru shouts, birds fly away. I'm keeping the last one. Battle!"], winLines: ["My bird stayed. That's a win for me, kind of."], prize: 160,
        after: ["Haru scared all the birds out of the village. Except mine. Mine is brave."] } }),
    ] } });
  room("sak_farm", { name: "Isamu's Farmhouse", exit: { map: "petalfall", x: 35, y: 25 }, floor: "#d8c08a",
    build: (g) => { rect(g, 1, 1, 3, 1, "K"); rect(g, 6, 3, 8, 3, "T"); },
    extra: { npcs: [
      { id: "isamu_wife", x: 5, y: 2, look: L.granny, dir: "down", talk: async () => {
        await say("MRS. ISAMU", "My husband says his back hurts. Then he goes and carries forty sacks of rice. Men.");
        await say("MRS. ISAMU", "Granny Ine's out in the paddies to the east. She could use a strong young Echoweaver.");
        if (!TB.flag("SAK_FARM_GIFT")) { TB.setFlag("SAK_FARM_GIFT"); TB.give("riceball", 2); await notice("Got 2 Rice Balls!"); }
      } },
    ] } });
  // the Twelve Stones shrine: touch all twelve statues
  (function () {
    const stones = [[2, 2], [4, 1], [6, 1], [8, 1], [10, 2], [11, 4], [10, 6], [8, 7], [4, 7], [2, 6], [1, 4], [6, 4]];
    room("sak_shrine", { name: "Twelve Stones Shrine", w: 13, h: 11, exit: { map: "petalfall", x: 7, y: 25 }, floor: "#d8d0c0", floor2: "#c0b8a8", carpet: "#5a4a8a",
      build: (g) => { stones.forEach(([x, y]) => put(g, x, y, "T")); },
      extra: {
        npcs: [{ id: "mochizuki", x: 9, y: 8, look: L.monk, dir: "left", talk: () => TB.SAK.mochizuki() }],
        objects: [
          ...stones.map(([x, y], i) => ({ x, y, draw: (px, py) => drawStatue(px, py, i), use: () => TB.SAK.stone(i) })),
          { x: 8, y: 4, cond: () => !(S().flags.pins || {}).shrine && TB.flag("SAK_PINS_ON"), draw: (px, py, t) => drawSparkle(px, py, t), use: () => TB.SAK.pin("shrine") },
        ],
      } });
  })();

  // ======================================================================
  //  PETALFALL RICE PADDIES
  // ======================================================================
  (function () {
    const W = 28, H = 20;
    const g = G(W, H, ".");
    rect(g, 0, 0, W - 1, 0, "s"); rect(g, 0, H - 1, W - 1, H - 1, "s"); rect(g, W - 1, 0, W - 1, H - 1, "s"); rect(g, 0, 0, 0, H - 1, "s");
    rect(g, 0, 9, 0, 10, "="); rect(g, 1, 9, 24, 10, "="); rect(g, 12, 2, 13, 17, "=");
    rect(g, 2, 2, 10, 7, '"'); rect(g, 15, 2, 25, 7, '"'); rect(g, 2, 12, 10, 17, '"'); rect(g, 15, 12, 25, 17, '"');
    put(g, 18, 9, "Y"); rect(g, 2, 8, 10, 8, "f"); rect(g, 15, 8, 25, 8, "f"); rect(g, 2, 11, 10, 11, "f"); rect(g, 15, 11, 25, 11, "f");
    put(g, 25, 9, "s"); put(g, 25, 10, "s"); put(g, 3, 9, "n");
    TB.MAPS.paddies = {
      name: "Petalfall Rice Paddies", tiles: strs(g), grass: "#9ee07a", grass2: "#8bd36a", path: "#d8c08a", tall: "#7ac05a", signOnGrass: true, battleBg: "sakura",
      encounters: { rate: 0.14, table: [["Ottskip", 4, 7, 4], ["Tsugibun", 4, 7, 3], ["Kabebit", 5, 7, 2], ["Mewlet", 4, 6, 2]] },
      warps: [{ x: 0, y: 9, to: "petalfall", tx: 42, ty: 16, dir: "left" }, { x: 0, y: 10, to: "petalfall", tx: 42, ty: 17, dir: "left" }],
      signs: [{ x: 3, y: 9, text: ["PETALFALL RICE PADDIES. Granny Ine's fields.", "Please do not let your Echoes eat the rice. They will try."] }],
      objects: [{ x: 18, y: 9, draw: (px, py) => drawScarecrow(px, py), use: async () => { await say("A scarecrow in a tiny red gi. Someone has given it a headband. It looks determined."); } }],
      npcs: [
        { id: "ine", x: 8, y: 10, look: L.granny, dir: "down", talk: () => TB.SAK.ine() },
        TB.trainerNpc({ id: "isamu", x: 20, y: 10, look: L.farmer, dir: "left", trainer: { id: "pf_isamu", name: "FARMER ISAMU", sight: 3, team: () => [mon("Kabebit", 11), mon("Ottskip", 12)],
          intro: ["My back is NOT fine. But my Echoes are! Ha ha! Let's go!"], winLines: ["Ow. My back. Also my pride. Mostly my back."], prize: 300,
          after: ["Rice paddies are fine. Turnips are fine. I'm going to lie down in the turnips."] } }),
        { id: "pest1", x: 6, y: 4, look: {}, dir: "down", drawFn: drawCreatureNpc("Ottskip", 0), cond: () => TB.flag("SAK_PESTS_ON") && !TB.flag("SAK_PEST_1"), talk: () => TB.SAK.pest(1, "Ottskip", 8) },
        { id: "pest2", x: 21, y: 14, look: {}, dir: "down", drawFn: drawCreatureNpc("Kabebit", 1), cond: () => TB.flag("SAK_PESTS_ON") && !TB.flag("SAK_PEST_2"), talk: () => TB.SAK.pest(2, "Kabebit", 8) },
        { id: "pest3", x: 22, y: 4, look: {}, dir: "down", drawFn: drawCreatureNpc("Tsugibun", 2), cond: () => TB.flag("SAK_PESTS_ON") && !TB.flag("SAK_PEST_3"), talk: () => TB.SAK.pest(3, "Tsugibun", 9) },
      ],
      onEnter: async () => { TB.banner("Petalfall Rice Paddies"); },
    };
  })();

  // ======================================================================
  //  BLOSSOM ROAD: more Challengers
  // ======================================================================
  (function () {
    const m = TB.MAPS.blossom;
    m.npcs = m.npcs.filter((n) => n.id !== "momo");
    m.npcs.push(
      TB.trainerNpc({ id: "br_ken", x: 10, y: 6, look: L.student, dir: "right", trainer: { id: "br_ken", name: "DOJO STUDENT KEN", sight: 2, team: () => [mon("Kunikit", 10), mon("Kibamaru", 11)],
        intro: ["Battle me! For honor! And because I'm bored!"], winLines: ["My honor! ...Is fine, actually. That was fun."], prize: 240,
        after: ["I used to train at the Ippo Dojo. If someone challenges Sensei for real... I'd want to see that."] } }),
      TB.trainerNpc({ id: "br_aoi", x: 13, y: 13, look: L.schoolkid, dir: "left", trainer: { id: "br_aoi", name: "SCHOOL KID AOI", sight: 2, team: () => [mon("Mewlet", 10), mon("Futapen", 11)],
        intro: ["I'm skipping cram school for this! Make it worth it!"], winLines: ["Worth it! Totally worth it! Don't tell my mom!"], prize: 240 } }),
      TB.trainerNpc({ id: "br_jiro", x: 10, y: 21, look: L.fisher, dir: "right", trainer: { id: "br_jiro", name: "FISHER BOY JIRO", sight: 2, team: () => [mon("Ottskip", 11), mon("Shizupuff", 11)],
        intro: ["I caught an Ottskip! It caught me first, technically."], winLines: ["It's hugging its shell. That's how it says 'good game.'"], prize: 260 } }),
      TB.trainerNpc({ id: "br_momo", x: 13, y: 24, look: L.kid, dir: "left", trainer: { id: "br_momo", name: "PETAL KID MOMO", sight: 2, team: () => [mon("Fledgedge", 10), mon("Mewlet", 11)],
        intro: ["You walked into my petal patch! That means we battle! It's the rules!"], winLines: ["Awww! My petals got scattered!"], prize: 200,
        after: ["My Mewlet says you're cool. I'm going to train until it says I'M cool."],
        onWin: async () => { await say("MOMO", "Okay, okay, you win! Here. My lucky petal hairpin. It helps you find shy Echoes. I'll get another one!"); await TB.giveGear("petal_pin"); } } }),
      TB.trainerNpc({ id: "br_sho", x: 13, y: 29, look: L.ronin, dir: "left", trainer: { id: "br_sho", name: "RONIN-IN-TRAINING SHO", sight: 2, team: () => [mon("Fledgedge", 11), mon("Kizutachi", 12)],
        intro: ["...I am a lone wolf. A lone crow. A lone... wolf-crow."], winLines: ["...Lone wolf-crows can make friends, right?"], prize: 280 } }),
      TB.trainerNpc({ id: "br_ayame", x: 10, y: 34, look: L.swords, dir: "right", trainer: { id: "br_ayame", name: "SWORDSWOMAN AYAME", sight: 2, team: () => [mon("Spinoose", 12), mon("Kizutachi", 12), mon("Tobikko", 11)],
        intro: ["My blade spins! My feet spin! Everything spins!"], winLines: ["...I'm dizzy. That's on me."], prize: 320,
        after: ["The bamboo ahead needs Cut. Only a Fist Seal from the Ippo Dojo teaches it."] } }),
    );
    // old saves: Momo was beaten under the old flag
    const enter = m.onEnter;
    m.onEnter = async () => { if (TB.flag("MOMO_BEATEN")) TB.setFlag("TR_br_momo"); await enter(); };
    m.encounters = { rate: 0.13, table: [["Fledgedge", 5, 8, 4, "respect"], ["Mewlet", 5, 8, 3], ["Ottskip", 5, 8, 3], ["Spinoose", 6, 8, 2], ["Kizutachi", 6, 8, 1], ["Kunikit", 6, 8, 1, "respect"]] };
  })();

  // ======================================================================
  //  IPPO DOJO (rebuilt: the gauntlet lane)
  // ======================================================================
  (function () {
    const W = 15, H = 14;
    const g = G(W, H, "m");
    rect(g, 0, 0, W - 1, 1, "W"); rect(g, 0, 0, 0, H - 1, "W"); rect(g, W - 1, 0, W - 1, H - 1, "W"); rect(g, 0, H - 1, W - 1, H - 1, "W"); put(g, 7, H - 1, "m");
    put(g, 2, 4, "Y"); put(g, 12, 4, "Y");
    // rows of sandbags make a lane down the middle of the mats
    [3, 5, 9, 11].forEach((x) => [4, 6, 8, 10].forEach((y) => put(g, x, y, "Y")));
    const sandbags = [];
    for (const x of [2, 12, 3, 5, 9, 11]) for (const y of [4, 6, 8, 10]) if (g[y][x] === "Y") sandbags.push([x, y]);
    const gauntlet = () => TB.flag("SAK_SCROLL") && TB.SAK.scrollDone() && !TB.flag("SAK_SEAL_1");
    const students = () => gauntlet() || TB.flag("SAK_SEAL_1");
    const stepAside = (id, x, side) => () => TB.flag("TR_" + id) ? x + side : x;
    TB.MAPS.dojo = {
      name: "Ippo Dojo", indoor: true, tiles: strs(g), wall: "#f6e6c8", battleBg: "dojo",
      warps: [{ x: 7, y: H - 1, to: "petalfall", tx: 8, ty: 8, dir: "down" }],
      objects: sandbags.map(([x, y]) => ({ x, y, draw: (px, py) => { if (TB.artSheetCell && TB.artSheetCell(14, px, py, 1, 1)) return; TB.rr(px + 18, py - 10, 28, 66, 12, "#c8a070", "#3a2a48", 4); ctx.fillStyle = "#7a5236"; ctx.fillRect(px + 30, py - 30, 4, 22); },
        use: async () => { await say(x === 2 && y === 4 ? "A battered sandbag. Someone has written 'NEVER GIVE UP' on it. Forty times." : "A sandbag. It has seen things."); } })),
      overlay: (cx, cy) => { TB.text("一歩", 7.5 * T - cx, 0.3 * T - cy, 64, "#3a2a48", "center", 800); },
      npcs: [
        { id: "hayate", x: 7, y: 2, look: L.hayate, dir: "down", talk: () => STORY().hayateTalk() },
        { id: "taro", x: 4, y: 3, look: L.taro, dir: "down", cond: () => !gauntlet() || TB.flag("TR_dj_taro"), talk: () => STORY().taroTalk() },
        { id: "keiko", x: stepAside("dj_keiko", 7, -1), y: 10, look: L.student, dir: "down", cond: students, trainer: { id: "dj_keiko", name: "STUDENT KEIKO", sight: 2,
          team: () => [mon("Kizutachi", 15), mon("Tsugibun", 15), mon("Fledgedge", 16)],
          intro: ["Someone's challenging for the Fist Seal? On DAY ONE? I came back from the city just to see this!", "First step of the gauntlet. Show me your footwork!"],
          winLines: ["Your footwork is great! Mine was... a step behind."], prize: 400, after: ["Keep going! Sensei is waiting at the end of the mats."] }, talk: (n) => TB.trainerChallenge(n, false) },
        { id: "daigo", x: stepAside("dj_daigo", 7, 1), y: 8, look: L.student2, dir: "down", cond: students, trainer: { id: "dj_daigo", name: "STUDENT DAIGO", sight: 2,
          team: () => [mon("Spinoose", 16), mon("Kabebit", 16), mon("Ippanmo", 17)],
          intro: ["I left for a big dojo with a hundred students. They never once made me lunch. Hayate made lunch every day.", "So yeah. I came back. Now, battle!"],
          winLines: ["That hit harder than Hayate's cooking. And his cooking is a full-body workout."], prize: 420, after: ["Two more. Don't give up now!"] }, talk: (n) => TB.trainerChallenge(n, false) },
        { id: "yumi", x: stepAside("dj_yumi", 7, -1), y: 6, look: L.ronin, dir: "down", cond: students, trainer: { id: "dj_yumi", name: "STUDENT YUMI", sight: 2,
          team: () => [mon("Shinobix", 16), mon("Kibanyou", 16), mon("Tobikko", 17)],
          intro: ["...I was Sensei's best student. I left without saying goodbye.", "If you can beat me, maybe I can face him again."],
          winLines: ["...Thank you. I think I'm ready to say hello."], prize: 450, after: ["Taro's last. He's been waiting all day. Be ready."] }, talk: (n) => TB.trainerChallenge(n, false) },
        { id: "taro_g", x: 7, y: 4, look: L.taro, dir: "down", cond: () => gauntlet() && !TB.flag("TR_dj_taro"), trainer: { id: "dj_taro", name: "TARO", sight: 2,
          team: () => [mon("Tsugibun", 16), mon("Buccotter", 16), mon("Kiyaru", 17)],
          intro: ["{PLAYER}! You did it! The old students came BACK! Because of YOU!", "But you still have to get past me. Rivals push each other, right? Here I go! Full power!"],
          winLines: ["Thirty-three losses! ...And it was the BEST one! Go! Sensei's waiting!"], prize: 500,
          after: ["Go on! I'll be cheering so loud the sandbags fall over!"] }, talk: (n) => TB.trainerChallenge(n, false) },
      ],
    };
  })();
  const gauntletDone = () => ["dj_keiko", "dj_daigo", "dj_yumi", "dj_taro"].filter((id) => TB.flag("TR_" + id)).length;

  // ======================================================================
  //  scenes and errands
  // ======================================================================
  Object.assign(TB.SAK, {
    // SAK-M01 part 1: arriving on the Torii Path
    async arrival() {
      await TB.wait(300);
      await TB.moment("SP-SAK-01", "flash");
      await say("(Pink light. Petals swirl. You tumble out under a giant red torii gate. Somewhere, a gong rings by itself.)");
      await say("★ SAKURADEN — EPISODE 1: THE JOURNEY BEGINS! ★");
      const c = await choose(["Did... a title card just appear?", "Cool!"]);
      await say(c === 0 ? "(A second card appears: 'YES.')" : "(The title card sparkles, pleased.)");
      if (S().flags.FIRST_REALM === "Sakuraden") await say("({STARTER} jumps out of the Lorebook and sniffs the air. Its eyes go wide. It knows this place. It's home.)");
      TB.moment(null);
      await say("???", "Ohhh? A new face, arriving with the petals?");
      await say("(An old man in a white gi lands from a tree. He does not use the stairs. He never uses the stairs.)");
      await say("HAYATE", "I am Hayate, sensei of the Ippo Dojo. Hm! You have the eyes of a beginner. Good. Beginners grow the fastest!");
      await say("HAYATE", "Welcome to Sakuraden, where every day is a new episode. Here, we have three rules.");
      await say("HAYATE", "One: never give up. Two: a rival is just a friend who pushes you. Three... never, EVER skip lunch.");
      await say("(His stomach growls like a thunderstorm.)");
      await say("HAYATE", "...Which is now. Petalfall Village is at the bottom of the Torii Path. Ramen Daisuke's broth waits for no one!");
      await say("HAYATE", "But be warned! Challenger Echoweavers train on this path. In Sakuraden, when two Echoweavers lock eyes, they battle!");
      await say("HAYATE", "Walk the road. Fight well. I'll save you a seat. Maybe. I'm very hungry.");
      await say("(Hayate leaps into the treetops and is gone. He still did not use the stairs.)");
      TB.give("sakuraink", 5); TB.give("riceball", 3);
      await notice("Got 5 Sakura Inks and 3 Rice Balls!");
      TB.setFlag("SAK_ARRIVED"); S().lastHeal = { map: "torii_path", x: 14, y: 4 };
      await say("GATE KEEPER RYO", "Welcome to Sakuraden! Mind the petals. They're slippery. If your Echoes get tired, come talk to me.");
    },
    async ryo() {
      if (!TB.flag("SAK_ERR_DELIVERY") && TB.flag("SAK_DELIVERY_ON")) {
        await say("GATE KEEPER RYO", "Is that... RAMEN? From Daisuke? For ME?");
        await say("(Ryo slurps the whole bowl in one breath. It is still hot. You made it in time.)");
        await say("GATE KEEPER RYO", "I've been guarding this gate since dawn! I forgot to eat! Thank you, Echoweaver!");
        TB.setFlag("SAK_ERR_DELIVERY"); S().coins += 500; TB.give("sakuraink", 3);
        await notice("Errand done! Ryo gave you 500 coins and 3 Sakura Inks.");
        return;
      }
      await say("GATE KEEPER RYO", TB.flag("SAK_SEAL_1") ? "A Fist Seal already? The petals are falling for you! I've fallen eleven times today." : "Mind the petals. They're slippery. I've fallen eleven times today.");
      const p = await choose(["Rest my Echoes", "Never mind"], "The gate shrine is peaceful. Rest here?");
      if (p === 0) { TB.healParty(); S().lastHeal = { map: "torii_path", x: 14, y: 4 }; await say("GATE KEEPER RYO", "All rested! The Rift Gate's glow is good for Echoes."); }
    },
    // SAK-M01 part 2: the first bowl of ramen
    async ramenWelcome() {
      await TB.wait(200);
      await say("(Ramen steam rises from every chimney. Hayate is already sitting outside Ramen Daisuke. Of course he is.)");
      await say("DAISUKE", "Sensei! The usual? Extra egg, extra noodles, extra EXTRA? And one for the newcomer? A first bowl in Sakuraden!");
      await say("HAYATE", "On me, {PLAYER}. You walked the whole Torii Path. You earned it.");
      await say("(A bowl the size of a bathtub lands in front of you.)");
      const c2 = await choose(["I'll finish it!", "This is... a lot of noodles."]);
      await say("DAISUKE", c2 === 0 ? "THAT'S THE SPIRIT!" : "Share with your partner! Food tastes better with friends!");
      TB.healParty();
      await say("HAYATE", "Now. Sakuraden has a problem. Yesterday, on Blossom Road, the cherry trees... went white. Blank. Like unfinished drawings.");
      await say("HAYATE", "Grey-hooded people were seen there, with a ninja leading them.");
      await say("HAYATE", "Rest at the inn. Visit my dojo when you're ready. But know this: a Fist Seal is not handed out with the noodles!");
      await say("HAYATE", "Petalfall is full of people who need a hand, and full of people who want a battle. Meet them all!");
      TB.setFlag("SAK_RAMEN"); S().lastHeal = { map: "petalfall", x: 27, y: 7 };
      await say("(The Ippo Dojo is to the north-west. Blossom Road is south. The Rice Paddies are east.)");
    },
    async daisuke() {
      if (!TB.flag("SAK_DELIVERY_ON") && TB.flag("SAK_RAMEN")) {
        await say("DAISUKE", "Welcome back! Hey, you have strong legs. Echoweaver legs!");
        await say("DAISUKE", "Gate Keeper Ryo hasn't eaten all day. He won't leave the Rift Gate. Would you carry this bowl up the Torii Path for me?");
        const p = await choose(["Sure!", "Not right now"]);
        if (p === 0) { TB.setFlag("SAK_DELIVERY_ON"); await say("DAISUKE", "Ramen must arrive HOT! Up the Torii Path, to the Rift Gate! GO GO GO!"); return; }
      }
      if (TB.flag("SAK_DELIVERY_ON") && !TB.flag("SAK_ERR_DELIVERY")) await say("DAISUKE", "Still here?! The noodles are getting sleepy! Ryo is at the Rift Gate, up the Torii Path!");
      else await say("DAISUKE", "Ramen is a hug in a bowl! Sit! Slurp! Slurping loudly is polite here!");
      if (S().party.length) { TB.healParty(); await say("(Your Echoes slurp noodles happily. They're fully rested!)"); }
    },
    async ine() {
      if (TB.flag("SAK_ERR_PESTS")) { await say("GRANNY INE", "You can't hurry rice. You plant it, you wait, you plant some more. Thanks to you, sprout, it's growing in peace."); return; }
      const left = [1, 2, 3].filter((i) => !TB.flag("SAK_PEST_" + i)).length;
      if (!TB.flag("SAK_PESTS_ON")) {
        await say("GRANNY INE", "Mind your boots, sprout! The paddies eat boots. I've lost six.");
        await say("GRANNY INE", "Three rowdy Echoes keep stomping my rice. An Ottskip, a Kabebit and a Tsugibun. They think it's a playground!");
        await say("GRANNY INE", "Battle them out of my paddies, would you? Keep them if you like. They just need somewhere better to play.");
        TB.setFlag("SAK_PESTS_ON"); return;
      }
      if (left > 0) { await say("GRANNY INE", left + " more stompers in the paddies, sprout! Hum while you work. It helps."); return; }
      await say("GRANNY INE", "All three, gone! Look at my rice stand up straight! You've got a farmer's heart, sprout.");
      TB.setFlag("SAK_ERR_PESTS"); TB.give("riceball", 5); TB.give("chaptercandy", 1);
      await notice("Errand done! Granny Ine gave you 5 Rice Balls and a Chapter Candy.");
    },
    async pest(i, name, lvl) {
      await say("(The " + name + " is splashing through the rice, very pleased with itself. It sees you and puffs up.)");
      const r = await TB.battle({ bg: "sakura", wild: mon(name, lvl) });
      if (r === "win" || r === "caught") { TB.setFlag("SAK_PEST_" + i); await say(r === "caught" ? "(It's happy to have somewhere better to play!)" : "(The " + name + " runs off toward Blossom Road. The rice is safe.)"); }
      else if (r === "lose") await TB.whiteout();
      else await say("(It's still stomping the rice...)");
    },
    async nuiko() {
      if (TB.flag("SAK_ERR_PINS")) { await say("NUIKO", "Mmf! Clothes tell people who you are before you say a word. Fits like a story!"); return; }
      if (!TB.flag("SAK_PINS_ON")) {
        await say("NUIKO", "Mmf! Hold still. You're a medium. A medium hero.");
        await say("NUIKO", "...Oh no. My three silver pins! I always keep them in my mouth, and I sneezed! They flew out the window!");
        await say("NUIKO", "One went toward Grandma Fumiko's house. One went toward the Wishing Well. One went all the way to the Twelve Stones shrine. How?!");
        await say("NUIKO", "Look for a sparkle. Please! I can't sew a single story without them.");
        TB.setFlag("SAK_PINS_ON"); return;
      }
      const n = Object.keys(S().flags.pins || {}).length;
      if (n < 3) { await say("NUIKO", "Mmf! " + n + " of 3. Fumiko's house, the Wishing Well, and the Twelve Stones shrine. Look for a sparkle!"); return; }
      await say("NUIKO", "All three! Mmf! (She puts them straight back in her mouth.) Fits like a story!");
      await say("NUIKO", "Here. A hat I made for a hero. I didn't know who yet. Now I do.");
      TB.setFlag("SAK_ERR_PINS"); await TB.giveGear("hanagasa_hat");
      await notice("Errand done!");
    },
    async pin(where) {
      const p = S().flags.pins = S().flags.pins || {};
      p[where] = true;
      await notice("Found one of Nuiko's silver pins! (" + Object.keys(p).length + " / 3)");
    },
    async fumiko() {
      await say("GRANDMA FUMIKO", "Come, sit. I have tea, cookies, and at least four legends.");
      if (TB.flag("SAK_TREES_DONE")) { await say("GRANDMA FUMIKO", "My trees are pink again, child. I watch them from the porch every morning."); return; }
      await say("GRANDMA FUMIKO", "Eight of my cherry trees on Blossom Road are blank. Ink brings the color back. You've restored " + treesDone() + " so far.");
      if (!TB.flag("SAK_FUMIKO_TEA")) { TB.setFlag("SAK_FUMIKO_TEA"); TB.give("honeybun", 2); await notice("Grandma Fumiko gave you 2 Honey Buns 'for the road.'"); }
    },
    async mochizuki() {
      if (TB.flag("SAK_ERR_STONES")) { await say("STONEKEEPER MOCHIZUKI", "Thirteen cups, every morning. Nobody should be left out of tea."); return; }
      const n = Object.keys(S().flags.stonesTouched || {}).length;
      if (!TB.flag("SAK_STONES_ON")) {
        await say("STONEKEEPER MOCHIZUKI", "Twelve stones, twelve animals. The old story says a thirteenth was late to the party.");
        await say("STONEKEEPER MOCHIZUKI", "The stones have gone cold since the Redactors came. Lay a hand on each one, and tell it it isn't forgotten.");
        await say("STONEKEEPER MOCHIZUKI", "Start with the Rat, and go round in the old order. If you lose your place, they lose their place too.");
        TB.setFlag("SAK_STONES_ON"); return;
      }
      if (n < 12) { await say("STONEKEEPER MOCHIZUKI", n + " of 12 are warm again. Rat, Ox, Tiger, Rabbit, Dragon, Snake, Horse, Sheep, Monkey, Rooster, Dog, Boar."); return; }
      await say("STONEKEEPER MOCHIZUKI", "All twelve are warm. And look: a thirteenth cup has filled itself with tea. I think that one's for you.");
      TB.setFlag("SAK_ERR_STONES"); TB.give("chaptercandy", 1); TB.give("sakuraink", 3);
      await notice("Errand done! Mochizuki gave you a Chapter Candy and 3 Sakura Inks.");
    },
    async stone(i) {
      const names = ["Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Sheep", "Monkey", "Rooster", "Dog", "Boar"];
      if (!TB.flag("SAK_STONES_ON")) { await say("A stone " + names[i] + ". It feels cold."); return; }
      const t = S().flags.stonesTouched = S().flags.stonesTouched || {};
      if (t[i]) { await say("The stone " + names[i] + " is warm."); return; }
      const next = Object.keys(t).length;
      if (i !== next) {
        S().flags.stonesTouched = {};
        await say("You touch the stone " + names[i] + "... and every stone goes cold again. That's not the old order. (Start again with the Rat.)");
        return;
      }
      t[i] = true;
      await say("You lay a hand on the stone " + names[i] + ". It slowly turns warm. (" + (next + 1) + " / 12)");
    },
    async well() {
      await say("The Wishing Well. A sign says: 'Wish loudly. The well is a little deaf.'");
    },
  });
  TB.GEAR.hanagasa_hat = { name: "Hanagasa Hat", slot: "Head", desc: "A flower hat from Tailor Nuiko. Healing items restore 15 more HP.", fx: { heal: 15 }, look: { hat: { type: "cap", color: "#ff8fb8" } } };

  // ======================================================================
  //  story overrides: Rift Gate, Taro, Hayate and the Fist Seal
  // ======================================================================
  Object.assign(TB.STORY, {
    async riftGate() {
      if (!TB.flag("PROLOGUE_DONE")) { await say("The Rift Gate hums quietly. Quillion's carved feathers glow, one by one. Seven of them."); return; }
      const inVillage = TB.world.map === TB.MAPS.village;
      const p = await choose([inVillage ? "Go to Sakuraden" : "Go to Prologue Village", "Stay here"], "The Rift Gate hums. Where to?");
      if (p !== 0) return;
      await TB.fade(400, true);
      if (inVillage) TB.world.load("torii_path", 12, 5, "down"); else TB.world.load("village", 17, 5, "down");
      await TB.fade(400, false);
    },
    async taroTalk() {
      if (TB.flag("SAK_SEAL_1")) { await say("TARO", "Thirty-three losses! ...And one win! YESTERDAY! I'm UNSTOPPABLE!"); return; }
      if (TB.flag("TARO_SPAR")) { await say("TARO", "I'm not quitting! I'm gonna lose THIRTY-THREE TIMES IF I HAVE TO! ...Have you filled Sensei's scroll yet?"); return; }
      await say("TARO", "Hi, {PLAYER}. I'm... training. Totally fine. Talk to Sensei.");
    },
    async hayateTalk() {
      if (TB.flag("SAK_SEAL_1")) {
        await say("HAYATE", "Taro has been training non-stop. And look! Keiko, Daigo and Yumi came home. The mats are loud again. It's wonderful.");
        return;
      }
      if (!TB.flag("TARO_SPAR")) {
        await say("HAYATE", "Ah, {PLAYER}. You've come for the Fist Seal. Before that, a favor. Taro has... lost his fire.");
        await say("TARO", "I haven't lost anything! I'm fine! I'm TRAINING!");
        await say("(Taro punches the sandbag. It doesn't move. Taro sniffs.)");
        await say("HAYATE", "Every other student left for the big city dojos. Taro stayed. But yesterday he lost to a kid from Kizuna City. Badly.");
        await say("TARO", "He said our dojo was a 'loser dojo.' Maybe he's right. I've lost thirty-one battles in a row.");
        await say("HAYATE", "Thirty-TWO. I was counting. I'm proud of every one.");
        await say("TARO", "Sensei! That doesn't HELP!");
        await say("HAYATE", "{PLAYER}. Spar with him. Not to win. To remind him why he started.");
        await TB.battle({ bg: "dojo", noWhiteout: true, endure: async () => {
          await say("(Taro's Kipkip should have fainted... but it refuses. It stands up.)");
          await say("TARO", "It's... still standing. Why is it still standing?");
          await choose(["Because it believes in you.", "Because you never gave up on IT."]);
          await say("TARO", "...!");
        }, trainer: { name: "TARO", look: L.taro, team: [mon("Kipkip", 8)], intro: ["Okay. Okay! Let's do this! Don't hold back!"] } });
        TB.healParty();
        await say("TARO", "Thirty-two losses. And it stayed with me every time. ...Okay. OKAY! I'm not quitting!");
        await say("TARO", "I'm gonna lose THIRTY-THREE TIMES IF I HAVE TO!");
        await say("HAYATE", "...That's not exactly the lesson, but I'll take it!");
        await say("TARO", "Thanks, {PLAYER}. When I'm the greatest, I'll say you were my first real rival!");
        TB.setFlag("TARO_SPAR");
      }
      if (!TB.flag("SAK_SCROLL")) {
        await say("HAYATE", "Now. You want the Fist Seal on your first day in Sakuraden? HA! I like you. But a Seal is earned on the road, not in a doorway.");
        await say("HAYATE", "Take this. My Training Scroll. It has four stamps.");
        await say("HAYATE", "The Road Stamp: beat every Challenger on the Torii Path and Blossom Road. The Kindness Stamp: help three neighbors in Petalfall.");
        await say("HAYATE", "The Promise Stamp: chase the Redactors off Blossom Road, and give color back to four of Fumiko's trees. And the Spirit Stamp... you just earned it. Taro is smiling again.");
        await say("HAYATE", "Fill the scroll, and my challenge will be waiting. It will not be only me. Hm! You'll see.");
        TB.setFlag("SAK_SCROLL");
        await notice("Got Hayate's Training Scroll! (Check it any time: Menu > Journal)");
        return;
      }
      if (!TB.SAK.scrollDone()) {
        await say("HAYATE", "Show me your scroll. Hm. Hm-hm.");
        for (const s of TB.SAK.stamps()) await say((s.now >= s.need ? "✓ " : "○ ") + s.name + ": " + s.how + " (" + Math.min(s.now, s.need) + "/" + s.need + ")");
        await say("HAYATE", "Not yet! Go! Eat something on the way!");
        return;
      }
      if (gauntletDone() < 4) {
        if (!TB.flag("SAK_GAUNTLET_SEEN")) {
          TB.setFlag("SAK_GAUNTLET_SEEN");
          await say("HAYATE", "Four stamps. Every one. And look who heard about it.");
          await say("(The dojo doors slide open. Three old students walk in, bags on their shoulders, and kneel on the mats. Taro's jaw drops.)");
          await say("HAYATE", "Keiko. Daigo. Yumi. My students came home to see who would challenge for the Fist Seal. And Taro wants his turn, too.");
          await say("HAYATE", "Walk the mats, {PLAYER}. Beat all four. Then come to me.");
          return;
        }
        await say("HAYATE", "The mats first! " + gauntletDone() + " of my 4 students have bowed to you.");
        return;
      }
      await say("HAYATE", "Now. The Fist Seal. My challenge is simple. Show me your spirit! Hold nothing back! And if you fall... get up!");
      const c = await choose(["I'm ready!", "Not yet."]);
      if (c !== 0) { await say("HAYATE", "A wise warrior knows when to wait. Eat something first."); return; }
      await TB.moment("SP-SAK-06", "shake");
      await say("HAYATE", "Then show me your spirit!");
      TB.moment(null);
      const hayTeam = [mon("Shinobix", 18), mon("Kizutachi", 18), mon("Spinoose", 18), mon("Kiyaru", 20)];
      const r = await TB.battle({ bg: "dojo", trainer: { name: "SENSEI HAYATE", look: L.hayate, team: hayTeam.map((m) => Object.assign({}, m, { moves: m.moves.map((x) => Object.assign({}, x)) })),
        lastLine: "This is where the music changes! GO, KIYARU!",
        winLines: ["...!", "HA HA HA! Magnificent! My bones are rattling and my heart is singing!", "You fought like someone who knows why they fight. That's the real Ki."],
        loseLines: ["Down, but not out! Get up, eat a rice ball, and come again!"], prize: 1200 } });
      if (r !== "win") { if (!(S().bag.riceball > 0)) TB.give("riceball", 1); await TB.whiteout(); if (TB.HELP) await TB.HELP.onLoss("hayate", hayTeam, "Sensei Hayate"); return; }
      TB.setFlag("SAK_SEAL_1"); S().seals = (S().seals || 0) + 1;
      await TB.moment("SP-SAK-07", "flash");
      await notice("Got the Fist Seal!");
      TB.moment(null);
      await say("HAYATE", "And this gi! Every student of my dojo wears one. Train hard in it, and your Echoes will grow fast!");
      await TB.giveGear("dojo_gi");
      TB.give("chaptercandy", 2); await notice("Got 2 Chapter Candy!");
      await say("HAYATE", "Take the Fist Seal. With it, your Echoes can Cut the bamboo thickets. Kagemori Forest is past the bamboo. Hm! I hear the ninjas there are in trouble.");
      TB.save();
      await say("★ You've finished the Phase 1 demo of TALEBORN! ★");
      await say("Thanks for playing! Kagemori Forest, Kizuna City and the other Realms are coming in the next updates. Your game has been saved, and you can keep exploring and training.");
    },
  });

  // tag Sakuraden's maps so Realm-only gear knows where you are
  for (const id in TB.MAPS) if (id.startsWith("sak_") || ["torii_path", "petalfall", "paddies", "dojo", "blossom"].includes(id) || (TB.MAPS[id].battleBg === "sakura" && !TB.MAPS[id].realm)) TB.MAPS[id].realm = "Sakuraden";
})(window.TB);

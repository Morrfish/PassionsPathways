// Taleborn Phase 1 maps: Prologue Village (hub) and the start of Sakuraden.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const T = 64;
  const ctx = TB.ctx;
  const STORY = () => TB.STORY;

  // ---------- grid helpers ----------
  function G(w, h, fill) { return Array.from({ length: h }, () => Array(w).fill(fill)); }
  function rect(g, x0, y0, x1, y1, ch) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y] && g[y][x] !== undefined) g[y][x] = ch; }
  function put(g, x, y, ch) { if (g[y] && g[y][x] !== undefined) g[y][x] = ch; }
  function frame(g, ch, inset) { const h = g.length, w = g[0].length; rect(g, inset, inset, w - 1 - inset, inset, ch); rect(g, inset, h - 1 - inset, w - 1 - inset, h - 1 - inset, ch); rect(g, inset, inset, inset, h - 1 - inset, ch); rect(g, w - 1 - inset, inset, w - 1 - inset, h - 1 - inset, ch); }
  const strs = (g) => g.map((r) => r.join(""));
  function scatter(g, ch, on, n, seed) { const h = g.length, w = g[0].length; let s = seed; for (let i = 0; i < n; i++) { s = (s * 9301 + 49297) % 233280; const x = s % w; s = (s * 9301 + 49297) % 233280; const y = s % h; if (g[y][x] === on) g[y][x] = ch; } }

  // ---------- special object drawings ----------
  function drawRiftGate(px, py, t) {
    ctx.fillStyle = "#b8b0c8"; ctx.strokeStyle = "#3a2a48"; ctx.lineWidth = 5;
    TB.rr(px - 10, py - 70, 30, 140, 6, "#c8c0d8", "#3a2a48", 5);
    TB.rr(px + 2 * T - 20, py - 70, 30, 140, 6, "#c8c0d8", "#3a2a48", 5);
    ctx.beginPath(); ctx.arc(px + T, py - 60, T + 10, Math.PI, 0); ctx.lineWidth = 26; ctx.strokeStyle = "#c8c0d8"; ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = "#3a2a48"; ctx.beginPath(); ctx.arc(px + T, py - 60, T + 23, Math.PI, 0); ctx.stroke(); ctx.beginPath(); ctx.arc(px + T, py - 60, T - 3, Math.PI, 0); ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + (i + 0.5) / 7 * Math.PI;
      const glow = TB.flag("PROLOGUE_DONE") || (Math.sin(t * 2 + i) > 0.6);
      ctx.fillStyle = i === 6 ? "rgba(200,60,80,0.5)" : glow ? "#ffd36a" : "#9a90a8";
      ctx.beginPath(); ctx.arc(px + T + Math.cos(a) * (T + 10), py - 60 + Math.sin(a) * (T + 10), 8, 0, 7); ctx.fill();
    }
    const g = ctx.createRadialGradient(px + T, py, 10, px + T, py, 90);
    g.addColorStop(0, TB.flag("PROLOGUE_DONE") ? "rgba(255,190,220,0.85)" : "rgba(255,255,255,0.5)"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px + T, py - 10, 80 + Math.sin(t * 3) * 6, 0, 7); ctx.fill();
  }
  function drawTorii(px, py, t) {
    ctx.fillStyle = "#d8343a"; ctx.strokeStyle = "#3a2a48"; ctx.lineWidth = 5;
    TB.rr(px - 4, py - 80, 26, 150, 4, "#d8343a", "#3a2a48", 5); TB.rr(px + 2 * T - 22, py - 80, 26, 150, 4, "#d8343a", "#3a2a48", 5);
    TB.rr(px - 40, py - 108, 2 * T + 80, 26, 8, "#2a2030"); TB.rr(px - 30, py - 86, 2 * T + 60, 18, 4, "#d8343a", "#3a2a48", 4);
    TB.rr(px - 14, py - 50, 2 * T + 28, 14, 4, "#d8343a", "#3a2a48", 4);
    for (let i = 0; i < 10; i++) {
      const x = px + T + Math.sin(t * 1.3 + i * 2.1) * 70, y = py - 30 + ((t * 40 + i * 37) % 100);
      ctx.fillStyle = "rgba(255,170,200,0.9)"; ctx.beginPath(); ctx.ellipse(x, y, 7, 4, i + t, 0, 7); ctx.fill();
    }
  }
  function drawStall(px, py) {
    TB.rr(px, py + 10, 2 * T, T - 4, 6, "#b8844c", "#3a2a48", 4);
    ctx.fillStyle = "#e04848"; ctx.fillRect(px - 8, py - 40, 2 * T + 16, 30);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? "#fff" : "#e04848"; ctx.fillRect(px - 8 + i * 29, py - 10, 29, 14); }
    ctx.fillStyle = "#7a5236"; ctx.fillRect(px - 2, py - 40, 8, 60); ctx.fillRect(px + 2 * T - 6, py - 40, 8, 60);
    TB.text("RAMEN", px + T, py - 36, 22, "#fff", "center", 800);
    ctx.fillStyle = "rgba(255,255,255,0.5)"; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(px + 30 + i * 30, py + 4 - ((performance.now() / 30 + i * 20) % 30), 6, 0, 7); ctx.fill(); }
  }
  function drawWell(px, py) {
    ctx.fillStyle = "#9a9aa8"; ctx.beginPath(); ctx.ellipse(px + 32, py + 40, 28, 16, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "#3a2a48"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = "#3c6ea0"; ctx.beginPath(); ctx.ellipse(px + 32, py + 38, 18, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#d8343a"; ctx.fillRect(px + 4, py - 6, 56, 10); ctx.fillStyle = "#7a5236"; ctx.fillRect(px + 6, py, 6, 36); ctx.fillRect(px + 52, py, 6, 36);
  }
  function drawCase(px, py) {
    TB.rr(px + 8, py + 6, T - 16, T - 8, 8, "rgba(200,230,255,0.6)", "#3a2a48", 4);
    if (!TB.flag("INDEX_STOLEN")) { ctx.fillStyle = "#ffd36a"; ctx.fillRect(px + 20, py + 14 + Math.sin(performance.now() / 300) * 3, 24, 30); }
  }
  function drawSandbag(px, py) { TB.rr(px + 18, py - 10, 28, 66, 12, "#c8a070", "#3a2a48", 4); ctx.fillStyle = "#7a5236"; ctx.fillRect(px + 30, py - 30, 4, 22); }

  // ---------- Prologue Village ----------
  (function () {
    const g = G(36, 30, ".");
    scatter(g, ",", ".", 90, 7);
    frame(g, "x", 0); frame(g, "x", 1);
    rect(g, 2, 2, 33, 2, "#"); rect(g, 2, 27, 33, 27, "#"); rect(g, 2, 2, 2, 27, "#"); rect(g, 33, 2, 33, 27, "#");
    rect(g, 16, 2, 19, 2, "="); put(g, 17, 3, "R"); put(g, 18, 3, "R"); put(g, 16, 3, "="); put(g, 19, 3, "=");
    rect(g, 17, 4, 18, 17, "="); rect(g, 5, 12, 30, 12, "="); rect(g, 15, 10, 20, 14, "="); put(g, 17, 12, "q");
    rect(g, 4, 17, 30, 17, "="); rect(g, 8, 11, 8, 12, "="); rect(g, 13, 17, 13, 22, "="); rect(g, 13, 22, 27, 22, "=");
    rect(g, 26, 22, 26, 22, "="); put(g, 22, 9, "n");
    rect(g, 3, 20, 8, 25, "~"); rect(g, 4, 19, 7, 19, "~");
    [[10, 25], [11, 25], [21, 25], [24, 25], [29, 7], [29, 9], [12, 7], [13, 9]].forEach(([x, y]) => put(g, x, y, "#"));
    [[16, 9], [19, 9], [16, 15], [19, 15]].forEach(([x, y]) => put(g, x, y, "L"));
    TB.MAPS.village = {
      name: "Prologue Village", tiles: strs(g), signOnGrass: true, battleBg: "grass",
      buildings: [
        { x: 5, y: 5, w: 7, h: 6, style: "dome", roof: "#8a7ad8", wall: "#f4ecff", label: "Library-Lab", door: { x: 8, y: 10, to: "lab", tx: 8, ty: 10, dir: "up" } },
        { x: 24, y: 4, w: 3, h: 6, roof: "#6a6a8a", wall: "#e8e0d0", label: "Clocktower" },
        { x: 4, y: 14, w: 4, h: 3, roof: "#3c8ef0", label: "Ink Shop", door: { x: 6, y: 16, to: "pv_shop", tx: 5, ty: 6, dir: "up" } },
        { x: 9, y: 14, w: 4, h: 3, roof: "#a87e50", label: "Bindery", door: { x: 11, y: 16 } },
        { x: 23, y: 14, w: 5, h: 3, roof: "#ff8fb8", label: "Healing Inn", door: { x: 25, y: 16, to: "pv_inn", tx: 5, ty: 6, dir: "up" } },
        { x: 14, y: 18, w: 6, h: 4, roof: "#e0803a", wall: "#fff2dc", label: "Rise & Shine", door: { x: 17, y: 21, to: "bakery", tx: 8, ty: 7, dir: "up" } },
        { x: 24, y: 19, w: 5, h: 3, roof: "#8a4ad0", label: "Sage's House", door: { x: 26, y: 21 } },
      ],
      objects: [
        { x: 17, y: 3, draw: (px, py, t) => drawRiftGate(px, py, t), use: () => STORY().riftGate() },
        { x: 18, y: 3, use: () => STORY().riftGate() },
        { x: 11, y: 16, use: async () => { await TB.say("OLD SPINE'S BINDERY. Closed for a nap. (The move tutor opens in a later update!)"); } },
        { x: 26, y: 21, use: async () => { await TB.say("Sage's house. Through the window you can see a hallway full of Lexa's trophies."); } },
        { x: 17, y: 12, use: async () => { await TB.say("The Fountain of First Words. The water sparkles like ink."); } },
      ],
      signs: [{ x: 22, y: 9, text: ["VILLAGE NOTICEBOARD: Today is Echoweaver Day! Fair weather. The moon is waxing.", "A crayon note at the bottom: 'Six lands below and one above...' Someone has scribbled it out."] }],
      npcs: [
        { id: "sage_square", x: 18, y: 11, look: TB.LOOKS.sage, dir: "left", cond: () => TB.flag("PRO_M01_DONE") && !TB.flag("PRO_SAGE_SQUARE"), talk: () => STORY().sageSquare() },
        { id: "kid1", x: 21, y: 24, look: TB.LOOKS.kid, dir: "left", talk: async () => { await TB.say("PIP", "Six lands below and one above, where the stories go that no one loves!"); await TB.say("PIP", "Grown-ups say it's just a rhyme. But I've SEEN the red light. Twice!"); } },
        { id: "elder", x: 10, y: 19, look: TB.LOOKS.elder, dir: "right", talk: async () => { await TB.say("MRS. BRAMBLE", "Echoweaver Day! In my day we walked to the Rift Gate uphill. Both ways."); await TB.say("MRS. BRAMBLE", "Your grandpa was the best Echoweaver this village ever saw. Don't tell him I said so."); } },
        { id: "grandpa_gate", x: 16, y: 6, look: TB.LOOKS.grandpa, dir: "up", cond: () => TB.flag("LAB_DONE") && !TB.flag("PROLOGUE_DONE"), talk: () => STORY().gateScene() },
        { id: "prof_gate", x: 19, y: 5, look: TB.LOOKS.professor, dir: "up", cond: () => TB.flag("LAB_DONE") && !TB.flag("PROLOGUE_DONE"), talk: () => STORY().gateScene() },
        { id: "sage_gate", x: 18, y: 5, look: TB.LOOKS.sage, dir: "up", cond: () => TB.flag("LAB_DONE") && !TB.flag("PROLOGUE_DONE"), talk: () => STORY().gateScene() },
      ],
      triggers: [
        { x: 15, y: 10, w: 6, h: 5, cond: () => TB.flag("PRO_M01_DONE") && !TB.flag("PRO_SAGE_SQUARE"), run: () => STORY().sageSquare() },
        { x: 16, y: 4, w: 4, h: 3, cond: () => TB.flag("LAB_DONE") && !TB.flag("PROLOGUE_DONE"), run: () => STORY().gateScene() },
      ],
      onEnter: async () => { TB.banner("Prologue Village"); if (TB.flag("LAB_DONE") && !TB.flag("GRANDPA_RAN")) await STORY().grandpaRuns(); },
    };
  })();

  // ---------- Rise & Shine Bakery ----------
  (function () {
    const g = G(12, 9, "F");
    rect(g, 0, 0, 11, 0, "W"); rect(g, 0, 0, 0, 8, "W"); rect(g, 11, 0, 11, 8, "W"); rect(g, 0, 8, 11, 8, "W");
    rect(g, 1, 1, 3, 1, "O"); rect(g, 8, 1, 9, 1, "K"); rect(g, 1, 3, 4, 3, "T"); put(g, 10, 1, "W");
    rect(g, 7, 5, 9, 6, "c"); put(g, 8, 7, "c"); put(g, 8, 8, "c");
    TB.MAPS.bakery = {
      name: "Rise & Shine Bakery", indoor: true, tiles: strs(g), floor: "#e4b37a", floor2: "#cc9858", wall: "#fbe6c6", carpet: "#e0803a",
      warps: [{ x: 8, y: 8, to: "village", tx: 17, ty: 22, dir: "down" }],
      objects: [
        { x: 1, y: 3, use: async () => { await TB.say("Trays of cinnamon swirls. Still warm. A sign says 'Echoweavers eat free.'"); } },
        { x: 8, y: 1, use: async () => { await TB.say("An old photo above the shelf: two young Echoweavers by the Rift Gate. One has an owl chick on his shoulder."); await TB.say("On the back, in faded pencil: 'W. and E. Forever partners.'"); } },
      ],
      npcs: [{ id: "grandpa", x: 6, y: 4, look: TB.LOOKS.grandpa, dir: "down", cond: () => !TB.flag("LAB_DONE") || TB.flag("PROLOGUE_DONE"), talk: () => STORY().grandpaTalk() }],
      onEnter: async () => { if (!TB.flag("PRO_M01_DONE")) await STORY().riseAndShine(); },
    };
  })();

  // ---------- Library-Lab ----------
  (function () {
    const g = G(17, 12, "F");
    rect(g, 0, 0, 16, 0, "W"); rect(g, 0, 1, 16, 1, "K"); put(g, 3, 1, "G"); rect(g, 0, 0, 0, 11, "|"); rect(g, 16, 0, 16, 11, "|"); rect(g, 0, 11, 16, 11, "W");
    [3, 5, 7, 9, 11, 13].forEach((x) => put(g, x, 6, "P")); put(g, 14, 3, "Y");
    rect(g, 8, 7, 8, 10, "c"); put(g, 8, 11, "c");
    const starters = ["Kipkip", "Capup", "Squeakit", "Bleatbolt", "Shroomy", "Footling"];
    TB.MAPS.lab = {
      name: "Library-Lab", indoor: true, tiles: strs(g), floor: "#d8c09a", floor2: "#c0a47c", wall: "#efe6ff", carpet: "#8a7ad8",
      warps: [{ x: 8, y: 11, to: "village", tx: 8, ty: 11, dir: "down" }],
      objects: [
        ...starters.map((n, i) => ({
          x: 3 + i * 2, y: 6, cond: () => !TB.flag("STARTER_CHOSEN"),
          draw: (px, py, t) => { if (!TB.flag("STARTER_CHOSEN") && TB.flag("LAB_INTRO")) TB.drawCreature(TB.findSpecies(n), "front", px - 18, py - 74 + Math.sin(t * 3 + i) * 4, 100); },
          use: () => STORY().pedestal(n),
        })),
        { x: 14, y: 3, draw: (px, py) => drawCase(px, py), use: async () => { await TB.say(TB.flag("INDEX_STOLEN") ? "The glass case is empty. Only a ring of golden dust is left." : "The Index Page floats inside, covered in a glowing map of the six Realms."); } },
        { x: 3, y: 1, use: async () => { await TB.say(TB.flag("INDEX_STOLEN") ? "Gertrude is a white pencil sketch. A note says: 'Get well soon, Gertrude!'" : "A book on Gertrude the bookshelf: 'The Genre Cycle Made Simple.' It has a circle drawn on the cover."); } },
      ],
      npcs: [
        { id: "prof", x: 8, y: 3, look: TB.LOOKS.professor, dir: "down", talk: () => STORY().professorTalk() },
        { id: "sage_lab", x: 10, y: 8, look: TB.LOOKS.sage, dir: "up", cond: () => TB.flag("LAB_INTRO") && !TB.flag("LAB_DONE"), talk: async () => { await TB.say("SAGE", "Go on, pick! Plot twist: I already know which one I'll take."); } },
        { id: "hoots", x: 12, y: 3, look: {}, dir: "down", drawFn: (px, py, t) => TB.drawCreature(TB.findSpecies("Hootlet"), "front", px + 2, py - 10 + Math.sin(t * 2) * 3, 60), talk: async () => { await TB.say("PROFESSOR HOOTS", "Hoo. Hoo-hoo. (He blinks at you very wisely.)"); } },
      ],
      onEnter: async () => { if (TB.flag("PRO_SAGE_SQUARE") && !TB.flag("LAB_INTRO")) await STORY().labIntro(); },
    };
  })();

  // ---------- inns and shops (one layout, several places) ----------
  function innMap(id, name, keeper, keeperName, lines, exit, kind, stock) {
    const g = G(11, 8, "F");
    rect(g, 0, 0, 10, 0, "W"); rect(g, 0, 0, 0, 7, "W"); rect(g, 10, 0, 10, 7, "W"); rect(g, 0, 7, 10, 7, "W"); put(g, 5, 7, "c");
    if (kind === "inn") { put(g, 1, 1, "B"); put(g, 2, 1, "B"); put(g, 8, 1, "B"); put(g, 9, 1, "B"); }
    else { rect(g, 1, 1, 3, 1, "K"); rect(g, 7, 1, 9, 1, "K"); }
    rect(g, 3, 3, 7, 3, "T"); put(g, 5, 3, "F");
    rect(g, 4, 5, 6, 6, "c");
    TB.MAPS[id] = {
      name, indoor: true, tiles: strs(g), floor: kind === "inn" ? "#f2d6e0" : "#d6e6f2", floor2: kind === "inn" ? "#e2bccb" : "#bcd0e2", carpet: kind === "inn" ? "#ff8fb8" : "#3c8ef0",
      warps: [{ x: 5, y: 7, to: exit.map, tx: exit.x, ty: exit.y, dir: "down" }],
      npcs: [{ id: id + "_k", x: 5, y: 2, look: keeper, dir: "down", talk: async () => {
        for (const l of lines) await TB.say(keeperName, l);
        if (kind === "inn") {
          const p = await TB.choose(["Yes, please", "No thanks"], "Rest your Echoes?");
          if (p === 0) { TB.healParty(); TB.S.lastHeal = { map: exit.map, x: exit.x, y: exit.y }; await TB.say(keeperName, kind === "inn" && keeperName === "NURSE COMFORT" ? "All better! Every page smoothed flat." : "All rested! Come back anytime!"); }
        } else await TB.shop(stock);
      } }],
    };
  }
  innMap("pv_inn", "Healing Inn", TB.LOOKS.nurse, "NURSE COMFORT", ["Rough day? There, there. The chapter's not over."], { map: "village", x: 25, y: 17 }, "inn");
  innMap("pv_shop", "Ink Shop", TB.LOOKS.shop, "DOT", ["Welcome to the Ink Shop. Plain Ink, best price in town. Full stop."], { map: "village", x: 6, y: 17 }, "shop", ["plainink", "honeybun", "tonic", "cargo_shorts"]);
  innMap("sak_inn", "Petalfall Healing Inn", TB.LOOKS.nurse, "INNKEEPER HANA", ["Welcome, traveler! A warm futon and a cup of tea fix everything."], { map: "petalfall", x: 25, y: 9 }, "inn");
  innMap("sak_shop", "Petalfall Ink Shop", TB.LOOKS.shop, "CLERK KENJI", ["Irasshai! Sakura Ink is stronger here in Sakuraden. Very good value!"], { map: "petalfall", x: 24, y: 17 }, "shop", ["plainink", "sakuraink", "riceball", "tonic", "sakura_sandals", "ink_satchel", "merchant_badge"]);

  // ---------- Sakuraden: Petalfall Village ----------
  (function () {
    const g = G(36, 30, ".");
    scatter(g, ",", ".", 120, 31);
    frame(g, "x", 0); frame(g, "x", 1);
    rect(g, 2, 2, 33, 2, "s"); rect(g, 2, 27, 33, 27, "s"); rect(g, 2, 2, 2, 27, "s"); rect(g, 33, 2, 33, 27, "s");
    rect(g, 16, 2, 19, 2, "="); put(g, 17, 3, "R"); put(g, 18, 3, "R"); put(g, 16, 3, "="); put(g, 19, 3, "=");
    rect(g, 17, 4, 18, 28, "="); rect(g, 5, 12, 30, 12, "="); rect(g, 9, 10, 9, 11, "="); rect(g, 25, 9, 25, 11, "=");
    rect(g, 17, 18, 24, 18, "="); put(g, 24, 17, "=");
    put(g, 13, 14, "Y"); put(g, 14, 14, "Y"); put(g, 21, 14, "Y");
    [[16, 6], [19, 6], [16, 10], [19, 10], [16, 20], [19, 20], [16, 24], [19, 24]].forEach(([x, y]) => put(g, x, y, "L"));
    [[6, 16], [8, 18], [10, 21], [27, 22], [29, 19], [6, 23], [12, 25], [24, 25], [29, 25], [11, 7], [29, 6], [5, 4], [30, 4]].forEach(([x, y]) => put(g, x, y, "s"));
    put(g, 14, 11, "n");
    TB.MAPS.petalfall = {
      name: "Petalfall Village", tiles: strs(g), grass: "#9ee07a", grass2: "#8bd36a", path: "#f3dcc0", signOnGrass: true, battleBg: "sakura",
      buildings: [
        { x: 5, y: 5, w: 8, h: 5, style: "pagoda", roof: "#3a3a5a", wall: "#fff4e6", label: "Ippo Dojo", door: { x: 9, y: 9, to: "dojo", tx: 7, ty: 8, dir: "up" } },
        { x: 23, y: 5, w: 5, h: 4, style: "pagoda", roof: "#d0506a", wall: "#fff4e6", label: "Healing Inn", door: { x: 25, y: 8, to: "sak_inn", tx: 5, ty: 6, dir: "up" } },
        { x: 23, y: 14, w: 4, h: 3, style: "pagoda", roof: "#3c8ef0", wall: "#fff4e6", label: "Ink Shop", door: { x: 24, y: 16, to: "sak_shop", tx: 5, ty: 6, dir: "up" } },
      ],
      objects: [
        { x: 17, y: 3, draw: (px, py, t) => drawTorii(px, py, t), use: () => STORY().riftGate() },
        { x: 18, y: 3, use: () => STORY().riftGate() },
        { x: 13, y: 14, draw: (px, py) => drawStall(px, py), use: () => STORY().ramenTalk() },
        { x: 14, y: 14, use: () => STORY().ramenTalk() },
        { x: 21, y: 14, draw: (px, py) => drawWell(px, py), use: async () => { await TB.say("The Wishing Well. A sign says: 'Wish loudly. The well is a little deaf.'"); } },
      ],
      signs: [{ x: 14, y: 11, text: ["PETALFALL VILLAGE. Ippo Dojo to the west. Blossom Road to the south.", "Rule of the village: never, EVER skip lunch."] }],
      npcs: [
        { id: "hayate_torii", x: 19, y: 5, look: TB.LOOKS.hayate, dir: "left", cond: () => false },
        { id: "daisuke", x: 15, y: 14, look: TB.LOOKS.chef, dir: "left", talk: () => STORY().ramenTalk() },
        { id: "emi", x: 21, y: 21, look: TB.LOOKS.kid, dir: "down", talk: async () => { await TB.say("EMI", "In anime... I mean, in SAKURADEN, the hero always gets back up!"); await TB.say("EMI", "Sensei Hayate says the Kipkip line gets stronger when it's almost out of HP. Comeback power!"); } },
        { id: "grannyf", x: 27, y: 20, look: TB.LOOKS.elder, dir: "left", talk: async () => { await TB.say("GRANDMA FUMIKO", "My cherry trees on Blossom Road went white. Blank. Like nobody ever drew them."); await TB.say("GRANDMA FUMIKO", "If you have Ink, child... would you bring them back?"); } },
      ],
      warps: [{ x: 17, y: 28, to: "blossom", tx: 11, ty: 1, dir: "down" }, { x: 18, y: 28, to: "blossom", tx: 12, ty: 1, dir: "down" }],
      onEnter: async () => { TB.banner("Petalfall Village"); if (!TB.flag("SAK_ARRIVED")) await STORY().sakArrival(); },
    };
  })();

  // ---------- Ippo Dojo ----------
  (function () {
    const g = G(15, 10, "m");
    rect(g, 0, 0, 14, 0, "W"); rect(g, 0, 1, 14, 1, "W"); rect(g, 0, 0, 0, 9, "W"); rect(g, 14, 0, 14, 9, "W"); rect(g, 0, 9, 14, 9, "W"); put(g, 7, 9, "m");
    put(g, 2, 4, "Y");
    TB.MAPS.dojo = {
      name: "Ippo Dojo", indoor: true, tiles: strs(g), wall: "#f6e6c8", battleBg: "dojo",
      warps: [{ x: 7, y: 9, to: "petalfall", tx: 9, ty: 10, dir: "down" }],
      objects: [{ x: 2, y: 4, draw: (px, py) => drawSandbag(px, py), use: async () => { await TB.say("A battered sandbag. Someone has written 'NEVER GIVE UP' on it. Forty times."); } }],
      overlay: (cx, cy) => { TB.text("一歩", 7.5 * T - cx, 0.3 * T - cy, 64, "#3a2a48", "center", 800); },
      npcs: [
        { id: "hayate", x: 7, y: 3, look: TB.LOOKS.hayate, dir: "down", talk: () => STORY().hayateTalk() },
        { id: "taro", x: 3, y: 4, look: TB.LOOKS.taro, dir: "left", talk: () => STORY().taroTalk() },
      ],
    };
  })();

  // ---------- Blossom Road ----------
  (function () {
    const g = G(24, 40, ".");
    scatter(g, ",", ".", 70, 5);
    rect(g, 0, 0, 1, 39, "x"); rect(g, 22, 0, 23, 39, "x"); rect(g, 2, 0, 2, 39, "s"); rect(g, 21, 0, 21, 39, "s");
    rect(g, 11, 0, 12, 39, "=");
    rect(g, 4, 4, 9, 9, '"'); rect(g, 14, 8, 19, 12, '"'); rect(g, 4, 22, 9, 27, '"'); rect(g, 14, 26, 19, 31, '"'); rect(g, 5, 30, 9, 33, '"');
    rect(g, 15, 15, 19, 18, "~"); rect(g, 4, 13, 7, 15, "~");
    [6, 7, 8, 9].forEach((x) => put(g, x, 18, "b")); [14, 15, 16, 17].forEach((x) => put(g, x, 20, "b"));
    rect(g, 3, 36, 20, 39, "s"); put(g, 11, 36, "h"); put(g, 12, 36, "h"); put(g, 13, 35, "n");
    [[4, 2], [8, 2], [16, 3], [19, 6], [5, 18], [18, 22], [3, 29], [19, 34]].forEach(([x, y]) => put(g, x, y, "s"));
    const tiles = strs(g);
    TB.MAPS.blossom = {
      name: "Blossom Road", tiles, grass: "#9ee07a", grass2: "#8bd36a", path: "#f3dcc0", tall: "#5aa848", signOnGrass: true, battleBg: "sakura",
      encounters: { rate: 0.12, table: [["Fledgedge", 4, 7, 4, "respect"], ["Mewlet", 4, 7, 3], ["Ottskip", 4, 7, 3], ["Kunikit", 5, 7, 1, "respect"]] },
      warps: [{ x: 11, y: 0, to: "petalfall", tx: 17, ty: 27, dir: "up" }, { x: 12, y: 0, to: "petalfall", tx: 18, ty: 27, dir: "up" }],
      signs: [{ x: 13, y: 35, text: ["KAGEMORI FOREST ahead.", "A thick wall of bamboo blocks the way. An Echo could Cut through it, with a Fist Seal from the Ippo Dojo."] }],
      objects: [
        { x: 11, y: 36, use: () => STORY().bamboo() }, { x: 12, y: 36, use: () => STORY().bamboo() },
        ...[6, 7, 8, 9].map((x) => ({ x, y: 18, use: () => STORY().blankTree(x, 18) })),
        ...[14, 15, 16, 17].map((x) => ({ x, y: 20, use: () => STORY().blankTree(x, 20) })),
      ],
      npcs: [
        { id: "taro_road", x: 10, y: 17, look: TB.LOOKS.taro, dir: "right", cond: () => TB.flag("SAK_M02_STARTED") && !TB.flag("SAK_KAGE_MET"), talk: async () => {} },
        { id: "momo", x: 13, y: 24, look: TB.LOOKS.kid, dir: "left", talk: () => STORY().momo() },
      ],
      triggers: [{ x: 11, y: 15, w: 2, h: 1, cond: () => !TB.flag("SAK_KAGE_MET"), run: () => STORY().blankBlossoms() }],
      onEnter: async () => { TB.MAPS.blossom.refreshTrees(); TB.banner("Blossom Road"); },
    };
    // trees restored with Ink become pink again
    const restore = TB.MAPS.blossom;
    restore.refreshTrees = function () {
      const rows = restore.tiles.map((r) => r.split(""));
      for (const k in (TB.S.flags.restoredTrees || {})) { const [x, y] = k.split(",").map(Number); rows[y][x] = "s"; }
      restore.tiles = rows.map((r) => r.join(""));
    };
  })();
})(window.TB);

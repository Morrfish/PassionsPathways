// Taleborn: Sakuraden part 2 (owner 2026-11-30: "we need to get building with all of those pieces").
// After the Fist Seal: Cut the bamboo on Blossom Road, Kagemori Forest (SAK-M03, the ninja kids, Foreman
// Dull, Master Oboro), the Ninja Academy camp and its monorail stop, Kizuna City (busy town), the
// monorail platforms and the arcade (Challengers), Lights Out in the Neon Hangar (SAK-M04, the valve
// puzzle) and Captain Rin's Gear Seal: the Hangar Checklist, the Launch Bay gauntlet, the flight and Rin.
// Story source: story/02_SAKURADEN.md (SAK-M03, SAK-M04, SAK-C2, SAK-N, Section 14.6).
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const T = 64;
  const ctx = TB.ctx;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const sp = (n) => TB.findSpecies(n);
  // a trainer's Echo: grown into the stage its level calls for (Tinkerbeetle 22 is already a Rivetle)
  function mon(n, l) {
    let id = sp(n);
    for (let i = 0; i < 4; i++) { const c = TB.CREATURES[id]; if (c && c.evoLevel && l >= c.evoLevel && c.next && !/at night|in daytime|at the|with|holding/.test(c.evoText)) id = c.next; else break; }
    return TB.makeMon(id, l);
  }
  const L = TB.LOOKS;
  Object.assign(L, {
    ninjakid: { shirt: "#3a3a5a", hair: "#1a1a2a", pants: "#2a2a3a", hat: "#d8343a" },
    ninjakid2: { shirt: "#4a2a5a", hair: "#5a2a1a", pants: "#2a2a3a", hat: "#3c8ef0" },
    ninjakid3: { shirt: "#2a4a3a", hair: "#2a1a1a", pants: "#2a2a3a", hat: "#f2c232" },
    oboro: { shirt: "#5a3a6a", hair: "#d8d8e0", pants: "#3a2a48" },
    sketch: { shirt: "#ffffff", hair: "#e8e8e8", pants: "#f4f4f4", skin: "#ffffff" },
    foreman: { shirt: "#8a8a92", hood: "#5a5a62", pants: "#3a3a42", hat: "#f2c232" },
    rin: { shirt: "#f4f4f8", hair: "#e05a3a", pants: "#3c8ef0", hat: null },
    mechanic: { shirt: "#3a6ab0", hair: "#2a2a2a", pants: "#3a6ab0", apron: "#7a7a84" },
    pilot: { shirt: "#f0a030", hair: "#1a1a2a", pants: "#3a3a48", hat: "#f4f4f8" },
    salary: { shirt: "#f4f4f8", hair: "#1a1a1a", pants: "#2a2a3a" },
    gamer: { shirt: "#a040e0", hair: "#1a1a2a", pants: "#2a2a3a", hat: "#2ae0c0" },
    baller: { shirt: "#f05a3a", hair: "#2a1a10", pants: "#f4f4f8" },
    hiker: { shirt: "#c8803a", hair: "#5a3a1a", hat: "#4a7a3a", pants: "#4a4a3a" },
    examiner: { shirt: "#2a3a5a", hair: "#d8d8d8", pants: "#2a3a5a", glasses: true },
    pipi: { shirt: "#f2c232", hair: "#ff7aa8", pants: "#3a3a48", apron: "#5a5a62" },
  });

  function G(w, h, fill) { return Array.from({ length: h }, () => Array(w).fill(fill)); }
  function rect(g, x0, y0, x1, y1, ch) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y] && g[y][x] !== undefined) g[y][x] = ch; }
  function put(g, x, y, ch) { if (g[y] && g[y][x] !== undefined) g[y][x] = ch; }
  const strs = (g) => g.map((r) => r.join(""));
  function scatter(g, ch, on, n, seed) { const h = g.length, w = g[0].length; let s = seed; for (let i = 0; i < n; i++) { s = (s * 9301 + 49297) % 233280; const x = s % w; s = (s * 9301 + 49297) % 233280; const y = s % h; if (g[y][x] === on) g[y][x] = ch; } }
  function room(id, o) {
    const w = o.w || 11, h = o.h || 8;
    const g = G(w, h, "F");
    rect(g, 0, 0, w - 1, 0, "W"); rect(g, 0, 0, 0, h - 1, "W"); rect(g, w - 1, 0, w - 1, h - 1, "W"); rect(g, 0, h - 1, w - 1, h - 1, "W");
    const door = Math.floor(w / 2);
    put(g, door, h - 1, "c"); put(g, door, h - 2, "c");
    if (o.build) o.build(g);
    TB.MAPS[id] = Object.assign({
      name: o.name, indoor: true, tiles: strs(g), floor: o.floor || "#d8d8e0", floor2: o.floor2 || "#c0c0cc", wall: o.wall || "#eef0f6", carpet: o.carpet || "#3c8ef0",
      warps: [{ x: door, y: h - 1, to: o.exit.map, tx: o.exit.x, ty: o.exit.y, dir: "down" }],
      battleBg: o.battleBg || "city", realm: "Sakuraden",
    }, o.extra || {});
    return TB.MAPS[id];
  }
  const tr = (o) => TB.trainerNpc(o);
  const beat = (id) => TB.flag("TR_" + id);
  function sketchPerson(px, py, t) {
    TB.drawPerson(L.sketch, px, py - 20, "down", 0);
    ctx.strokeStyle = "rgba(150,150,170,0.8)"; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.ellipse(px + 32, py + 10, 30, 46, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    if (Math.sin(t * 2) > 0.6) { ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.beginPath(); ctx.arc(px + 50, py - 30, 4, 0, 7); ctx.fill(); }
  }
  function drawBarrels(px, py) {
    for (let i = 0; i < 3; i++) { TB.rr(px + 4 + i * 20, py + 14 + (i % 2) * 8, 22, 40, 6, "#2a2030", "#5a5a66", 3); ctx.fillStyle = "#5a5a66"; ctx.fillRect(px + 4 + i * 20, py + 26 + (i % 2) * 8, 22, 4); }
  }
  function drawValve(px, py, on) {
    ctx.fillStyle = "#5a5a66"; ctx.fillRect(px + 26, py + 20, 12, 40);
    ctx.strokeStyle = on ? "#4cc86a" : "#e04848"; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(px + 32, py + 20, 18, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px + 14, py + 20); ctx.lineTo(px + 50, py + 20); ctx.moveTo(px + 32, py + 2); ctx.lineTo(px + 32, py + 38); ctx.stroke();
  }
  function drawMonorail(px, py, t) {
    TB.rr(px - 10, py + 10, 3 * T + 20, 44, 18, "#f4f4f8", "#3a2a48", 4);
    ctx.fillStyle = "#3c8ef0"; ctx.fillRect(px, py + 22, 3 * T, 12);
    for (let i = 0; i < 4; i++) { ctx.fillStyle = "#bfe8ff"; ctx.fillRect(px + 10 + i * 44, py + 18, 30, 14); }
    ctx.fillStyle = "rgba(255,240,120," + (0.5 + Math.sin(t * 4) * 0.3) + ")"; ctx.beginPath(); ctx.arc(px + 3 * T - 6, py + 32, 6, 0, 7); ctx.fill();
  }
  function drawMech(px, py, t, color) {
    TB.rr(px + 4, py - 60, 56, 70, 14, color || "#c8ccd8", "#3a2a48", 4);
    TB.rr(px + 16, py - 90, 32, 32, 10, color || "#c8ccd8", "#3a2a48", 4);
    ctx.fillStyle = "rgba(120,220,255," + (0.5 + Math.sin(t * 2) * 0.3) + ")"; ctx.fillRect(px + 22, py - 80, 20, 8);
    TB.rr(px + 8, py + 6, 18, 40, 6, "#8a8a98", "#3a2a48", 3); TB.rr(px + 38, py + 6, 18, 40, 6, "#8a8a98", "#3a2a48", 3);
  }

  // ======================================================================
  //  Blossom Road: the bamboo can be Cut after the Fist Seal
  // ======================================================================
  (function () {
    const m = TB.MAPS.blossom;
    const refresh = m.refreshTrees;
    m.refreshTrees = function () {
      refresh();
      if (TB.flag("SAK_BAMBOO_CUT")) {
        const rows = m.tiles.map((r) => r.split(""));
        for (let y = 36; y <= 39; y++) { rows[y][11] = "="; rows[y][12] = "="; }
        m.tiles = rows.map((r) => r.join(""));
      }
    };
    m.warps.push({ x: 11, y: 39, to: "kagemori", tx: 13, ty: 1, dir: "down" }, { x: 12, y: 39, to: "kagemori", tx: 14, ty: 1, dir: "down" });
    m.signs[0].text = ["KAGEMORI FOREST ahead. (A second sign, in crayon: SECRET NINJA FOREST. VERY SECRET.)", "A thick wall of bamboo. An Echo could Cut through it with a Fist Seal from the Ippo Dojo."];
  })();
  TB.STORY.bamboo = async function () {
    if (TB.flag("SAK_BAMBOO_CUT")) return;
    if (!TB.flag("SAK_SEAL_1")) { await say("A thick wall of bamboo. An Echo could Cut through it with a Fist Seal from the Ippo Dojo."); return; }
    const lead = S().party.find((x) => x.hp > 0) || S().party[0];
    const p = await choose(["Cut it!", "Leave it"], "Your Fist Seal glows. Cut through the bamboo?");
    if (p !== 0) return;
    await say("(" + (lead ? TB.monName(lead) : "Your Echo") + " winds up... HI-YAH! The bamboo falls like dominoes. A misty path leads south.)");
    TB.setFlag("SAK_BAMBOO_CUT"); TB.MAPS.blossom.refreshTrees();
  };

  // ======================================================================
  //  KAGEMORI FOREST (SAK-M03: sneak past the grunts, beat Foreman Dull, save Master Oboro)
  // ======================================================================
  (function () {
    const W = 28, H = 40;
    const g = G(W, H, ".");
    scatter(g, ",", ".", 40, 7);
    rect(g, 0, 0, 1, H - 1, "#"); rect(g, W - 2, 0, W - 1, H - 1, "#"); rect(g, 0, H - 1, W - 1, H - 1, "#");
    rect(g, 2, 0, 12, 0, "#"); rect(g, 15, 0, W - 3, 0, "#");
    // the bamboo maze: walls of thicket ('h' is solid), with gaps
    rect(g, 2, 5, 10, 5, "h"); rect(g, 14, 5, 25, 5, "h");
    rect(g, 2, 11, 18, 11, "h"); rect(g, 22, 11, 25, 11, "h");
    rect(g, 6, 17, 25, 17, "h"); rect(g, 2, 17, 3, 17, "h");
    rect(g, 2, 23, 16, 23, "h"); rect(g, 20, 23, 25, 23, "h");
    rect(g, 8, 7, 8, 10, "h"); rect(g, 19, 13, 19, 16, "h"); rect(g, 12, 19, 12, 22, "h");
    // tall grass
    rect(g, 3, 1, 8, 4, '"'); rect(g, 17, 1, 24, 4, '"'); rect(g, 10, 7, 17, 10, '"'); rect(g, 3, 13, 10, 16, '"');
    rect(g, 20, 19, 25, 22, '"'); rect(g, 3, 19, 9, 22, '"');
    // the clearing (blank bamboo around it) and the camp below
    rect(g, 8, 25, 19, 31, "="); [[8, 25], [19, 25], [8, 31], [19, 31], [10, 24], [17, 24]].forEach(([x, y]) => put(g, x, y, "b"));
    rect(g, 2, 33, 25, 33, "f"); rect(g, 12, 33, 15, 33, "="); rect(g, 3, 35, 24, 37, "="); put(g, 4, 34, "L"); put(g, 23, 34, "L");
    put(g, 13, 2, "n"); put(g, 16, 34, "n");
    put(g, 13, 0, "="); put(g, 14, 0, "=");
    TB.MAPS.kagemori = {
      name: "Kagemori Forest", tiles: strs(g), grass: "#6fae5a", grass2: "#5f9e4c", path: "#c8b890", tall: "#3f7a36", signOnGrass: true, battleBg: "forest", realm: "Sakuraden",
      encounters: { rate: 0.13, table: [["Kunikit", 10, 13, 4, "respect"], ["Fledgedge", 10, 13, 4, "respect"], ["Kibamaru", 10, 12, 3], ["Nightpip", 11, 13, 2], ["Tobikko", 10, 13, 3], ["Shinobix", 13, 14, 1]] },
      warps: [{ x: 13, y: 0, to: "blossom", tx: 11, ty: 38, dir: "up" }, { x: 14, y: 0, to: "blossom", tx: 12, ty: 38, dir: "up" }],
      signs: [
        { x: 13, y: 2, text: ["SECRET NINJA FOREST. VERY SECRET.", "(Written by Kenta. He is in charge of signs. He is good at signs.)"] },
        { x: 16, y: 34, text: ["KAGEMORI NINJA ACADEMY CAMP. Monorail stop to Kizuna City.", "Ninja rule one: sneak. Ninja rule two: wipe your feet."] },
      ],
      objects: [
        { x: 13, y: 27, cond: () => !TB.flag("SAK_FOREST_DONE"), draw: (px, py, t) => sketchPerson(px, py, t), use: () => TB.SAK2.oboro() },
        { x: 16, y: 26, cond: () => !TB.flag("TR_kf_dull"), draw: (px, py) => drawBarrels(px, py), use: async () => { await say("Barrels of Blackout Ink. They smell like a power cut."); } },
        { x: 9, y: 36, draw: (px, py, t) => drawMonorail(px, py, t), use: () => TB.SAK2.monorail("kagemori") },
        { x: 10, y: 36, use: () => TB.SAK2.monorail("kagemori") }, { x: 11, y: 36, use: () => TB.SAK2.monorail("kagemori") },
      ],
      npcs: [
        // the Kagemori Shadows (block the way until you pass their test)
        { id: "suzu", x: 13, y: 3, look: L.ninjakid, dir: "up", cond: () => !TB.flag("SAK_M03_KIDS"), talk: () => TB.SAK2.kids() },
        { id: "momo_n", x: 14, y: 3, look: L.ninjakid2, dir: "up", cond: () => !TB.flag("SAK_M03_KIDS"), talk: () => TB.SAK2.kids() },
        { id: "kenta", x: 12, y: 3, look: L.ninjakid3, dir: "up", cond: () => !TB.flag("SAK_M03_KIDS"), talk: () => TB.SAK2.kids() },
        // three grunts patrol: stay out of their sight lines
        tr({ id: "kf_grunt1", x: 4, y: 8, look: L.grunt, dir: "right", trainer: { id: "kf_grunt1", name: "REDACTOR GRUNT", sight: 4, team: () => [mon("Kunikit", 10), mon("Mechakko", 10)],
          intro: ["Hey! Someone's in the bamboo! ...Or it's the wind. Is it the wind?", "It's not the wind. BATTLE!"], winLines: ["I'm gonna go stand in a different, less windy part of the forest."], prize: 300,
          after: ["Shh. I'm on a break. Forever, maybe."] } }),
        tr({ id: "kf_grunt2", x: 23, y: 14, look: L.grunt, dir: "left", trainer: { id: "kf_grunt2", name: "REDACTOR GRUNT", sight: 4, team: () => [mon("Nightpip", 11), mon("Kibamaru", 11)],
          intro: ["Halt! Who goes— oh, a kid. A kid with a Lorebook. That's bad, isn't it."], winLines: ["Yep. That was bad."], prize: 320 } }),
        tr({ id: "kf_grunt3", x: 4, y: 20, look: L.grunt, dir: "right", trainer: { id: "kf_grunt3", name: "REDACTOR GRUNT", sight: 5, team: () => [mon("Mechakko", 11), mon("Kunikit", 12)],
          intro: ["I've been erasing bamboo all day. My arm hurts. Let's make this quick."], winLines: ["Quick. Yes. Quick for YOU."], prize: 340 } }),
        tr({ id: "kf_hayato", x: 22, y: 8, look: L.ninjakid, dir: "down", trainer: { id: "kf_hayato", name: "NINJA HAYATO", sight: 3, team: () => [mon("Kunikit", 12), mon("Nightpip", 12)],
          intro: ["You can't see me! ...Wait, why are you walking toward me?"], winLines: ["I was standing in a sunbeam. Rookie mistake."], prize: 300,
          after: ["Ninja tip: tall grass hides you from grunts. It does NOT hide you from wild Echoes."] } }),
        { id: "hiker", x: 24, y: 20, look: L.hiker, dir: "left", talk: async () => { await say("LOST HIKER", "I've been lost for two days. It's beautiful here. I'm not even mad."); if (!TB.flag("SAK_HIKER_GIFT")) { TB.setFlag("SAK_HIKER_GIFT"); TB.give("riceball", 2); await notice("The hiker shared 2 Rice Balls. 'I packed for a week. I planned to be lost.'"); } } },
        // Foreman Dull guards the clearing
        { id: "dull", x: 15, y: 27, look: L.foreman, dir: "left", cond: () => !TB.flag("TR_kf_dull"), talk: () => TB.SAK2.dull() },
        // the camp (after Oboro is saved)
        { id: "oboro", x: 13, y: 35, look: L.oboro, dir: "down", cond: () => TB.flag("SAK_FOREST_DONE"), talk: () => TB.SAK2.oboroCamp() },
        { id: "suzu_c", x: 17, y: 36, look: L.ninjakid, dir: "left", cond: () => TB.flag("SAK_FOREST_DONE"), talk: async () => { await say("SUZU", "We're the Kagemori Shadows! The sneakiest kids in Sakuraden! ...Why are you looking at us? We're hiding!"); } },
        { id: "momo_c", x: 19, y: 35, look: L.ninjakid2, dir: "down", cond: () => TB.flag("SAK_FOREST_DONE"), talk: async () => { await say("MOMO", "I'm invisible right now. You can't see me. ...Can you see me? I'm behind the bamboo. The thin one."); } },
        { id: "kenta_c", x: 6, y: 35, look: L.ninjakid3, dir: "down", cond: () => TB.flag("SAK_FOREST_DONE"), talk: async () => { await say("KENTA", "I wrote 'Secret Forest' on the entrance sign. I'm in charge of signs. I'm good at signs."); } },
        { id: "tobi", x: 21, y: 36, look: L.elder, dir: "left", talk: async () => {
          await say("NINJA GRANDPA TOBI", "When I was young, we threw stars made of rice crackers. Then we ate them. Efficient!");
          const p = await choose(["Rest my Echoes", "Never mind"], "Rest by the camp fire?");
          if (p === 0) { TB.healParty(); S().lastHeal = { map: "kagemori", x: 21, y: 37 }; await say("NINJA GRANDPA TOBI", "Rested! Ninja secret: a nap is just meditation with snoring."); }
        } },
        { id: "riko", x: 4, y: 36, look: L.ninjakid2, dir: "right", cond: () => TB.flag("SAK_FOREST_DONE"), talk: async () => { await say("NINJA RIKO", "The forest has a hundred traps. Ninety-nine are fake. The last one is a whoopee cushion."); } },
      ],
      onEnter: async () => { TB.MAPS.blossom.refreshTrees(); TB.banner("Kagemori Forest"); if (!TB.flag("SAK_M03_KIDS")) await TB.SAK2.kids(); },
    };
  })();

  // ======================================================================
  //  KIZUNA CITY (busy town)
  // ======================================================================
  (function () {
    const W = 46, H = 34;
    const g = G(W, H, ".");
    rect(g, 0, 0, W - 1, 0, "x"); rect(g, 0, H - 1, W - 1, H - 1, "x"); rect(g, 0, 0, 0, H - 1, "x"); rect(g, W - 1, 0, W - 1, H - 1, "x");
    // streets: everything is paved
    rect(g, 1, 1, W - 2, H - 2, "=");
    // a little park with tall grass (the outskirts) in the south-west
    rect(g, 2, 24, 14, 31, "."); rect(g, 3, 25, 9, 30, '"'); rect(g, 11, 26, 13, 30, '"'); rect(g, 2, 23, 14, 23, "f"); put(g, 8, 23, "=");
    [[2, 24], [14, 24], [2, 31], [10, 31]].forEach(([x, y]) => put(g, x, y, "#"));
    // street lamps (neon) and signs
    [[6, 10], [16, 10], [26, 10], [36, 10], [6, 20], [16, 20], [26, 20], [36, 20], [42, 15]].forEach(([x, y]) => put(g, x, y, "L"));
    put(g, 22, 12, "q"); put(g, 23, 14, "n"); put(g, 40, 30, "n");
    TB.MAPS.kizuna = {
      name: "Kizuna City", paved: true, tiles: strs(g), grass: "#7ab06a", grass2: "#6aa05a", path: "#a8a8b8", tall: "#4f8a3e", battleBg: "city", realm: "Sakuraden",
      encounters: { rate: 0.13, table: [["Mechakko", 13, 16, 4], ["Tinkerbeetle", 13, 16, 4], ["Dougukoa", 14, 16, 2], ["Rengolin", 14, 16, 2], ["Tsubajet", 15, 16, 1]] },
      buildings: [
        { x: 2, y: 2, w: 10, h: 7, roof: "#5a6a7a", wall: "#d8dce8", label: "Neon Hangar", door: { x: 7, y: 8, to: "kz_hangar", tx: 9, ty: 15, dir: "up" } },
        { x: 14, y: 3, w: 5, h: 5, roof: "#d0506a", wall: "#fff4f8", label: "Healing Inn", door: { x: 16, y: 7, to: "kz_inn", tx: 5, ty: 6, dir: "up" } },
        { x: 20, y: 3, w: 5, h: 5, roof: "#3c8ef0", wall: "#f0f6ff", label: "Ink Shop", door: { x: 22, y: 7, to: "kz_shop", tx: 5, ty: 6, dir: "up" } },
        { x: 27, y: 2, w: 7, h: 6, roof: "#2a3a5a", wall: "#e8ecf4", label: "Hero Office", door: { x: 30, y: 7, to: "kz_hero", tx: 5, ty: 6, dir: "up" } },
        { x: 36, y: 2, w: 8, h: 6, roof: "#4a4a58", wall: "#cfd4e0", label: "Monorail Station", door: { x: 40, y: 7, to: "kz_station", tx: 7, ty: 10, dir: "up" } },
        { x: 2, y: 12, w: 6, h: 5, roof: "#f2c232", wall: "#f4ecd8", label: "Pipi's Garage", door: { x: 5, y: 16, to: "kz_garage", tx: 5, ty: 6, dir: "up" } },
        { x: 9, y: 12, w: 5, h: 4, roof: "#e04848", wall: "#fff4e6", label: "Noodles", door: { x: 11, y: 15, to: "kz_noodle", tx: 5, ty: 6, dir: "up" } },
        { x: 27, y: 12, w: 7, h: 5, roof: "#a040e0", wall: "#e8dcff", label: "Arcade", door: { x: 30, y: 16, to: "kz_arcade", tx: 6, ty: 8, dir: "up" } },
        { x: 36, y: 12, w: 5, h: 4, roof: "#8a5a3a", wall: "#f6ecdc", label: "Café Kumo", door: { x: 38, y: 15, to: "kz_cafe", tx: 5, ty: 6, dir: "up" } },
        { x: 17, y: 22, w: 7, h: 5, roof: "#f05a3a", wall: "#f4ecdc", label: "Court Gym", door: { x: 20, y: 26, to: "kz_gym", tx: 6, ty: 8, dir: "up" } },
        { x: 26, y: 21, w: 5, h: 6, roof: "#3a3a5a", wall: "#dfe4f0", label: "Broadcast Tower", door: { x: 28, y: 26, to: "kz_tower", tx: 5, ty: 6, dir: "up" } },
        { x: 33, y: 22, w: 7, h: 5, roof: "#6a8a9a", wall: "#eef2f6", label: "Apartments", door: { x: 36, y: 26, to: "kz_apts", tx: 7, ty: 8, dir: "up" } },
        { x: 41, y: 22, w: 4, h: 5, roof: "#d8343a", wall: "#fff4e6", label: "Starfall Academy", door: { x: 43, y: 26, to: "kz_starfall", tx: 5, ty: 6, dir: "up" } },
      ],
      signs: [
        { x: 23, y: 14, text: ["KIZUNA CITY. Where every friendship is a power-up.", "North: the Neon Hangar, Hero Office and Monorail Station. South: the Court Gym, Broadcast Tower and Starfall Academy."] },
        { x: 40, y: 30, text: ["STARFALL ACADEMY, east gate. The rooftop is closed until further notice."] },
      ],
      npcs: [
        { id: "hiroshi", x: 12, y: 17, look: L.chef, dir: "down", talk: async () => { await say("NOODLE STALL HIROSHI", TB.flag("SAK_CITY_SAVED") ? "My sign is back! People can find my noodles again! By SIGHT this time!" : "My noodle stall's sign went out! How will people find my noodles?!"); } },
        { id: "takashi", x: 25, y: 9, look: L.salary, dir: "down", talk: async () => { await say("SALARYMAN TAKASHI", TB.flag("SAK_SEAL_2") ? "Work, sleep, work, sleep. Then I saw a giant robot fly over the city. Now I have DREAMS again." : "Work, sleep, work, sleep. Nothing exciting ever happens in— is that a NINJA kid on the monorail?"); } },
        { id: "rie", x: 33, y: 18, look: L.granny, dir: "left", talk: async () => { await say("GOSSIP AUNTIE RIE", TB.flag("SAK_SEAL_2") ? "Did you hear? Captain Rin flew again! I cried. My neighbor cried. Her cat cried." : "Did you hear? Captain Rin hasn't flown her mech in a whole year. Everyone's worried. Her mech is worried."); } },
        { id: "daiki", x: 14, y: 19, look: L.kid, dir: "right", talk: async () => {
          await say("TIP-GIVER DAIKI", "Tip! A Mechakko grows at Lv 17. But its next stage needs a Core Drive! Ask the old guy in the scrap yard!");
          await say("TIP-GIVER DAIKI", "Tip two! Captain Rin only battles people who finish her Hangar Checklist. Check your Journal!");
        } },
        { id: "nori", x: 9, y: 19, look: L.pilot, dir: "down", talk: async () => { await say("MECHA CADET NORI", "I'm going to be a pilot like Captain Rin! I've already crashed a shopping cart. Twice."); } },
        tr({ id: "kz_noriko", x: 8, y: 22, look: L.pilot, dir: "down", trainer: { id: "kz_noriko", name: "MECHA CADET NORIKO", sight: 3, team: () => [mon("Mechakko", 14), mon("Tinkerbeetle", 14), mon("Tsubajet", 15)],
          intro: ["Cadet Noriko, reporting for battle!"], winLines: ["Cadet Noriko, reporting... for repairs."], prize: 420,
          after: ["The park grass is full of little Metal Echoes. They love the city hum."] } }),
        { id: "kage_city", x: 6, y: 9, look: L.kage, dir: "down", cond: () => TB.flag("SAK_CITY_SAVED") && !TB.flag("SAK_SEAL_2"), talk: async () => {
          await say("KAGE", "...You again. Don't worry. I'm not here to pour anything. I'm here to watch.");
          await say("KAGE", "Everyone in this city is waiting for Rin to fly. Funny. Nobody ever waited for me.");
        } },
      ],
      warps: [],
      overlay: (cx, cy, t) => {
        if (TB.flag("SAK_CITY_SAVED")) return;
        ctx.fillStyle = "rgba(10,8,30,0.5)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM);
      },
      onEnter: async () => { TB.banner("Kizuna City"); if (TB.flag("SAK_FOREST_DONE") && !TB.flag("SAK_M04_ON")) await TB.SAK2.lightsOut(); },
    };
  })();

  // ---------- Kizuna City interiors ----------
  TB.innMap("kz_inn", "Kizuna Healing Inn", L.nurse, "INN NURSE MAYU", ["Healed and shiny! Your Echoes are ready for the next arc!"], { map: "kizuna", x: 16, y: 8 }, "inn");
  TB.innMap("kz_shop", "Kizuna Ink Shop", L.shop, "INK SHOP OWNER JUN", ["Fine Ink, Sakura Ink, Rice Balls! Ten percent off for anyone who saved the city lights!"], { map: "kizuna", x: 22, y: 8 }, "shop", ["plainink", "sakuraink", "riceball", "tonic", "growshroom"]);
  TB.MAPS.kz_inn.realm = TB.MAPS.kz_shop.realm = "Sakuraden";

  room("kz_noodle", { name: "Hiroshi's Noodle Stall", exit: { map: "kizuna", x: 11, y: 16 }, floor: "#e8c49a", carpet: "#e04848",
    build: (g) => { rect(g, 2, 3, 8, 3, "T"); put(g, 5, 3, "F"); rect(g, 1, 1, 9, 1, "K"); },
    extra: { npcs: [{ id: "kz_noodle_cook", x: 5, y: 2, look: L.chef, dir: "down", talk: async () => {
      await say("NOODLE COOK HANAE", "Hiroshi's out front shouting at his sign. Sit, sit! Noodles fix batteries. And Echoes.");
      TB.healParty(); await say("(Your Echoes slurp happily. They're fully rested!)");
    } }] } });

  room("kz_cafe", { name: "Café Kumo", exit: { map: "kizuna", x: 38, y: 16 }, floor: "#d8c0a0", carpet: "#8a5a3a",
    build: (g) => { rect(g, 3, 3, 4, 3, "T"); rect(g, 6, 3, 7, 3, "T"); rect(g, 1, 1, 3, 1, "K"); },
    extra: { npcs: [
      { id: "kumo_owner", x: 5, y: 2, look: L.shop, dir: "down", talk: async () => { await say("CAFÉ OWNER KUMO", "Cloud cake? It's mostly air. That's the point. Air is free. Cake is not."); } },
      { id: "kumo_poet", x: 8, y: 5, look: L.swords, dir: "left", talk: async () => { await say("NIGHT-OWL POET", "The city went dark, and for one minute I could see the stars. Then the lights came back. I'm conflicted."); } },
    ] } });

  room("kz_tower", { name: "Kizuna Broadcast Tower Lobby", exit: { map: "kizuna", x: 28, y: 27 },
    build: (g) => { rect(g, 3, 2, 7, 2, "T"); rect(g, 1, 1, 2, 1, "K"); rect(g, 8, 1, 9, 1, "K"); },
    extra: { npcs: [
      { id: "kz_announcer", x: 5, y: 3, look: L.salary, dir: "down", talk: async () => { await say("ANNOUNCER SUMI", "Kizuna Broadcast, always on air! ...Except during the blackout. That was a very quiet show."); } },
      tr({ id: "kz_tower_cam", x: 2, y: 4, look: L.challenger2, dir: "right", trainer: { id: "kz_tower_cam", name: "CAMERA OPERATOR KEN", sight: 0, team: () => [mon("Tobikko", 15), mon("Rengolin", 15)],
        intro: ["Lights, camera, BATTLE! Smile for the evening news!"], winLines: ["Cut! ...That's a wrap. For me."], prize: 380 }, talk: (n) => TB.trainerChallenge(n, false) }),
    ] } });

  room("kz_apts", { name: "Kizuna Apartments", w: 15, h: 10, exit: { map: "kizuna", x: 36, y: 27 },
    build: (g) => { rect(g, 4, 1, 4, 6, "|"); rect(g, 10, 1, 10, 6, "|"); put(g, 1, 1, "B"); put(g, 6, 1, "B"); put(g, 13, 1, "B"); rect(g, 2, 3, 3, 3, "T"); rect(g, 7, 3, 8, 3, "T"); rect(g, 12, 3, 13, 3, "T"); },
    extra: { npcs: [
      { id: "apt_mom", x: 2, y: 5, look: L.granny, dir: "up", talk: async () => { await say("MRS. AOKI", "My son wants to be a mech pilot. I told him he has to clean his room first. He built a robot to clean it. Hm."); } },
      tr({ id: "kz_apt_kid", x: 7, y: 5, look: L.schoolkid, dir: "up", trainer: { id: "kz_apt_kid", name: "KID REN", sight: 0, team: () => [mon("Mechakko", 15), mon("Kibamaru", 14)],
        intro: ["My robot cleaned my room! Now it wants to battle! Go, robot friends!"], winLines: ["Robot friends, we need a firmware update."], prize: 300 }, talk: (n) => TB.trainerChallenge(n, false) }),
      { id: "apt_grandpa", x: 12, y: 5, look: L.elder, dir: "up", talk: async () => { await say("OLD TETSU", "Hrmph. You again. ...Want some tea? Don't tell anyone I offered."); if (!TB.flag("SAK_TETSU_TEA")) { TB.setFlag("SAK_TETSU_TEA"); TB.give("tonic", 2); await notice("Old Tetsu gave you 2 Tonics. 'For your machines. And you.'"); } } },
    ] } });

  room("kz_starfall", { name: "Starfall Academy Entrance", exit: { map: "kizuna", x: 43, y: 27 }, floor: "#e8dcc8", carpet: "#d8343a",
    build: (g) => { rect(g, 1, 1, 3, 1, "K"); rect(g, 7, 1, 9, 1, "K"); rect(g, 4, 2, 6, 2, "T"); },
    extra: { npcs: [{ id: "principal", x: 5, y: 3, look: L.examiner, dir: "down", talk: async () => {
      await say("PRINCIPAL HOSHI", "Welcome to Starfall Academy! The rooftop? Closed. For safety. And also for a test.");
      await say("PRINCIPAL HOSHI", TB.flag("SAK_SEAL_2") ? "A Gear Seal! Impressive. The rooftop, the clubs and Mira's stage open in the next chapter of your story. (Coming in the next update!)" : "Earn Captain Rin's Gear Seal first. Then we'll talk about rooftops.");
    } }] } });

  // the Hero Office: Examiner Gantetsu and the lost-and-found Spare Bolt
  room("kz_hero", { name: "Hero Office", exit: { map: "kizuna", x: 30, y: 8 }, floor: "#dfe4f0", carpet: "#2a3a5a",
    build: (g) => { rect(g, 2, 3, 8, 3, "T"); put(g, 5, 3, "F"); rect(g, 1, 1, 4, 1, "K"); rect(g, 6, 1, 9, 1, "K"); },
    extra: { npcs: [{ id: "gantetsu", x: 5, y: 2, look: L.examiner, dir: "down", talk: () => TB.SAK2.gantetsu() }] } });

  // Pipi Kurogane's garage: the Hangar Checklist
  room("kz_garage", { name: "Pipi's Garage", exit: { map: "kizuna", x: 5, y: 17 }, floor: "#b8b8c0", floor2: "#a0a0aa", carpet: "#f2c232",
    build: (g) => { rect(g, 1, 1, 3, 1, "K"); rect(g, 7, 1, 9, 1, "K"); rect(g, 3, 4, 7, 4, "T"); },
    extra: { npcs: [{ id: "pipi", x: 5, y: 3, look: L.pipi, dir: "down", talk: () => TB.SAK2.pipi() }] } });

  // the arcade: two Challengers and the prize counter
  room("kz_arcade", { name: "Kizuna Arcade", w: 13, h: 10, exit: { map: "kizuna", x: 30, y: 17 }, floor: "#3a2a5a", floor2: "#2a1a4a", wall: "#1e1630", carpet: "#2ae0c0", battleBg: "city",
    build: (g) => { [2, 4, 8, 10].forEach((x) => [2, 3].forEach((y) => put(g, x, y, "K"))); rect(g, 4, 6, 8, 6, "T"); },
    extra: { npcs: [
      tr({ id: "kz_yuto", x: 3, y: 5, look: L.kid, dir: "right", trainer: { id: "kz_yuto", name: "ARCADE KID YUTO", sight: 3, team: () => [mon("Tinkerbeetle", 16), mon("Mechakko", 16)],
        intro: ["I'm the arcade champion! In my age group! Of one!"], winLines: ["...I'm still the champion. Of one."], prize: 400 } }),
      tr({ id: "kz_shiro", x: 9, y: 4, look: L.gamer, dir: "down", trainer: { id: "kz_shiro", name: "GAMER SHIRO-KUN", sight: 3, team: () => [mon("Rengolin", 16), mon("Tsubajet", 16), mon("Dougukoa", 17)],
        intro: ["New challenger approaching! Insert coin! ...You don't need a coin. I just like saying it."], winLines: ["GAME OVER. ...Continue? No? Okay."], prize: 450,
        after: ["Beat both of us and the prize counter gives you enough tickets for the big prize. It's a bolt. Nobody ever wants the bolt."] } }),
      { id: "kz_prize", x: 6, y: 5, look: L.shop, dir: "down", talk: () => TB.SAK2.prizeCounter() },
    ] } });

  // the Court Gym: Baller Junpei has a Spare Bolt
  room("kz_gym", { name: "Court Gym", w: 13, h: 10, exit: { map: "kizuna", x: 20, y: 27 }, floor: "#e0b880", floor2: "#c89c60", carpet: "#f05a3a", battleBg: "city",
    build: (g) => { put(g, 1, 4, "Y"); put(g, 11, 4, "Y"); },
    extra: { npcs: [
      tr({ id: "kz_junpei", x: 6, y: 4, look: L.baller, dir: "down", trainer: { id: "kz_junpei", name: "BALLER JUNPEI", sight: 0, team: () => [mon("Spinoose", 16), mon("Kabebit", 16), mon("Tsubajet", 17)],
        intro: ["Pick-up game! First to faint the other's team wins! ...That's not basketball. That's better."], winLines: ["Swish. ...That was you. Swish for you."], prize: 450,
        onWin: async () => { if (!TB.flag("SAK_BOLT_GYM")) { await say("BALLER JUNPEI", "Here. Found this under the bleachers. A bolt? Pipi down at the garage collects 'em."); TB.setFlag("SAK_BOLT_GYM"); await notice("Got a Spare Bolt! (Bring it to Pipi's Garage.)"); } },
        after: ["Practice every day. Even when nobody's watching. ESPECIALLY then."] }, talk: (n) => TB.trainerChallenge(n, false) }),
      { id: "kz_gym_kid", x: 3, y: 7, look: L.kid, dir: "up", talk: async () => { await say("BENCH KID", "I'm on the bench. I'm always on the bench. The bench and I are close."); } },
    ] } });

  // the monorail station: three platform Challengers and the ride to Kagemori or Petalfall
  room("kz_station", { name: "Kizuna Monorail Station", w: 15, h: 12, exit: { map: "kizuna", x: 40, y: 8 }, floor: "#cfd4e0", floor2: "#b8c0d0", carpet: "#3c8ef0",
    build: (g) => { rect(g, 1, 2, 13, 2, "~"); rect(g, 4, 6, 4, 8, "|"); rect(g, 10, 6, 10, 8, "|"); },
    extra: { water: "#3a3a4a", objects: [
        { x: 6, y: 2, draw: (px, py, t) => drawMonorail(px, py - 40, t), use: () => TB.SAK2.monorail("kizuna") },
        { x: 7, y: 2, use: () => TB.SAK2.monorail("kizuna") }, { x: 8, y: 2, use: () => TB.SAK2.monorail("kizuna") },
      ], npcs: [
        { id: "ayako", x: 7, y: 4, look: L.gatekeep, dir: "down", talk: async () => { await say("MONORAIL CONDUCTOR AYAKO", "Next stop, Kagemori Forest or Petalfall! Please hold the straps. And your Echoes."); } },
        tr({ id: "kz_plat1", x: 2, y: 5, look: L.salary, dir: "right", trainer: { id: "kz_plat1", name: "COMMUTER HIDEO", sight: 3, team: () => [mon("Mechakko", 15), mon("Tobikko", 15)],
          intro: ["The 8:15 is late. That gives me exactly one battle."], winLines: ["And now I'm late too. Worth it."], prize: 380 } }),
        tr({ id: "kz_plat2", x: 12, y: 5, look: L.schoolkid, dir: "left", trainer: { id: "kz_plat2", name: "STUDENT MEGU", sight: 3, team: () => [mon("Mewlet", 15), mon("Futapen", 16)],
          intro: ["I take the monorail to Starfall Academy every day! I battle on the platform every day too!"], winLines: ["I'll be late for homeroom. Again."], prize: 380 } }),
        tr({ id: "kz_plat3", x: 7, y: 8, look: L.pilot, dir: "up", trainer: { id: "kz_plat3", name: "OFF-DUTY PILOT KAI", sight: 3, team: () => [mon("Tsubajet", 16), mon("Kuwabot", 16)],
          intro: ["I fly for the Neon Hangar Squad. Well. I used to. Nobody flies since Captain Rin stopped."], winLines: ["You fight like a pilot. Maybe you can get the Captain back in the sky."], prize: 420 } }),
      ] } });

  // ======================================================================
  //  THE NEON HANGAR, the reactor room and the Launch Bays
  // ======================================================================
  (function () {
    const W = 19, H = 17;
    const g = G(W, H, "F");
    rect(g, 0, 0, W - 1, 1, "W"); rect(g, 0, 0, 0, H - 1, "W"); rect(g, W - 1, 0, W - 1, H - 1, "W"); rect(g, 0, H - 1, W - 1, H - 1, "W");
    put(g, 9, H - 1, "c"); put(g, 9, 1, "c");
    rect(g, 8, 2, 10, H - 2, "c"); // the launch lane
    [2, 5, 13, 16].forEach((x) => [4, 9].forEach((y) => put(g, x, y, "Y")));
    rect(g, 2, 13, 4, 13, "T"); rect(g, 14, 13, 16, 13, "T");
    const mechs = []; [2, 5, 13, 16].forEach((x) => [4, 9].forEach((y) => mechs.push([x, y])));
    const gaunt = () => TB.SAK2.checklistDone() && !TB.flag("SAK_SEAL_2");
    const crew = () => gaunt() || TB.flag("SAK_SEAL_2");
    const step = (id, x, side) => () => beat(id) ? x + side : x;
    TB.MAPS.kz_hangar = {
      name: "Neon Hangar", indoor: true, tiles: strs(g), floor: "#a8b0bc", floor2: "#8e98a6", wall: "#5a6a7a", carpet: "#f2c232", battleBg: "hangar", realm: "Sakuraden",
      warps: [{ x: 9, y: H - 1, to: "kizuna", tx: 7, ty: 9, dir: "down" }, { x: 9, y: 1, to: "kz_reactor", tx: 6, ty: 8, dir: "up", cond: () => TB.flag("SAK_M04_ON") && !TB.flag("SAK_CITY_SAVED"), blockedText: ["The reactor room. A sign says: AUTHORIZED PILOTS ONLY. (And snacks. Snacks are authorized.)"] }],
      objects: mechs.map(([x, y], i) => ({ x, y, draw: (px, py, t) => drawMech(px, py, t, ["#c8ccd8", "#f0a030", "#3c8ef0", "#e04848"][i % 4]),
        use: async () => { await say(i === 0 ? "A big mech with a heart-shaped reactor. Its name plate says BOLT. It's asleep... or sulking." : "A sleeping mech. Its eyes flicker when you walk by."); } })),
      npcs: [
        { id: "mika", x: 3, y: 14, look: L.mechanic, dir: "up", talk: async () => { await say("MECHANIC MIKA", "Neon Hangar's open! Bring your Metal Echoes. Mind the floor. Mind the hot parts. Mind... everything."); } },
        tr({ id: "kz_hgrunt1", x: 6, y: 11, look: L.grunt, dir: "right", cond: () => TB.flag("SAK_M04_ON") && !TB.flag("SAK_CITY_SAVED"), trainer: { id: "kz_hgrunt1", name: "REDACTOR GRUNT", sight: 3, team: () => [mon("Mechakko", 13), mon("Tinkerbeetle", 13)],
          intro: ["Lights out, lights out, everybody's lights out~", "Oh! An audience! Let's battle to the beat!"], winLines: ["The song's over. So am I."], prize: 360 } }),
        tr({ id: "kz_hgrunt2", x: 12, y: 6, look: L.grunt, dir: "left", cond: () => TB.flag("SAK_M04_ON") && !TB.flag("SAK_CITY_SAVED"), trainer: { id: "kz_hgrunt2", name: "REDACTOR GRUNT", sight: 3, team: () => [mon("Nightpip", 14), mon("Fledgedge", 14)],
          intro: ["Stop singing. It's creepy. ...Oh, you're not singing. You're a kid with a Lorebook. Worse!"], winLines: ["Okay. You can sing now. I need cheering up."], prize: 380 } }),
        // the Launch Bay gauntlet (challenge on sight, step aside when beaten)
        { id: "gonta", x: step("kz_gonta", 9, -1), y: 12, look: L.mechanic, dir: "down", cond: crew, trainer: { id: "kz_gonta", name: "MECHANIC GONTA", sight: 2,
          team: () => [mon("Mechakko", 20), mon("Tinkerbeetle", 20), mon("Dougukoa", 21)],
          intro: ["Launch Bay 1! You finished the Captain's checklist? Then let's see if your team's bolted on tight!"], winLines: ["Loose bolt. On my side. Go on!"], prize: 500, after: ["Bay 2's next. Saya builds things that bite."] }, talk: (n) => TB.trainerChallenge(n, false) },
        { id: "saya", x: step("kz_saya", 9, 1), y: 8, look: L.mechanic, dir: "down", cond: crew, trainer: { id: "kz_saya", name: "ENGINEER SAYA", sight: 2,
          team: () => [mon("Rengolin", 21), mon("Kuwabot", 21), mon("Syncotl", 21)],
          intro: ["Launch Bay 2. I designed half the mechs in this hangar. The other half I fixed. Battle!"], winLines: ["Back to the drawing board. I love the drawing board."], prize: 520, after: ["Shiden's last. He flies like his hair's on fire. It sometimes is."] }, talk: (n) => TB.trainerChallenge(n, false) },
        { id: "shiden", x: step("kz_shiden", 9, -1), y: 5, look: L.pilot, dir: "down", cond: crew, trainer: { id: "kz_shiden", name: "ACE PILOT SHIDEN", sight: 2,
          team: () => [mon("Tsubajet", 21), mon("Mechakko", 22), mon("Kuwabot", 22)],
          intro: ["Launch Bay 3! The Captain's waiting at the top. But I'm the fastest pilot in the squad. Catch me first!"], winLines: ["Outflown! ...Go. She's ready. I think she's ready."], prize: 550, after: ["Go on! Bolt's warming up!"] }, talk: (n) => TB.trainerChallenge(n, false) },
        { id: "rin", x: 9, y: 3, look: L.rin, dir: "down", cond: () => TB.flag("SAK_CITY_SAVED"), talk: () => TB.SAK2.rin() },
      ],
      onEnter: async () => { TB.banner("Neon Hangar"); },
    };
    // the reactor room: turn 3 valves before the ink meter fills
    const rg = G(13, 10, "F");
    rect(rg, 0, 0, 12, 0, "W"); rect(rg, 0, 0, 0, 9, "W"); rect(rg, 12, 0, 12, 9, "W"); rect(rg, 0, 9, 12, 9, "W"); put(rg, 6, 9, "c");
    put(rg, 6, 2, "Y");
    const valves = [[2, 3], [10, 3], [6, 6]];
    TB.MAPS.kz_reactor = {
      name: "Reactor Room", indoor: true, tiles: strs(rg), floor: "#7a8494", floor2: "#646e7e", wall: "#3a4250", carpet: "#2a2030", battleBg: "hangar", realm: "Sakuraden",
      warps: [{ x: 6, y: 9, to: "kz_hangar", tx: 9, ty: 2, dir: "down" }],
      objects: [
        { x: 6, y: 2, draw: (px, py, t) => { const on = TB.flag("SAK_CITY_SAVED"); TB.rr(px - 10, py - 30, 84, 90, 20, "#5a6a7a", "#3a2a48", 4); ctx.fillStyle = on ? "rgba(120,220,255,0.9)" : "rgba(40,20,60," + (0.7 + Math.sin(t * 6) * 0.2) + ")"; ctx.beginPath(); ctx.arc(px + 32, py + 14, 24, 0, 7); ctx.fill(); },
          use: async () => { await say(TB.flag("SAK_CITY_SAVED") ? "The reactor hums happily. It sounds like a cat purring, if the cat were a power plant." : "The reactor is choking on black ink. Turn all three valves, fast!"); } },
        ...valves.map(([x, y], i) => ({ x, y, draw: (px, py) => drawValve(px, py, TB.SAK2.valveOn(i)), use: () => TB.SAK2.valve(i) })),
      ],
      npcs: [
        { id: "rin_reactor", x: 4, y: 7, look: L.rin, dir: "up", cond: () => !TB.flag("SAK_CITY_SAVED"), talk: async () => { await say("RIN", "Three valves, timed! Run, turn, run, turn! The meter's on the wall. GO!"); } },
      ],
      overlay: (cx, cy, t) => {
        const p = TB.SAK2.inkMeter();
        if (p < 0) return;
        const w = 420, x = 30, y = 30;
        TB.rr(x, y, w, 46, 14, "rgba(255,250,242,0.92)", "#3a2a48", 4);
        TB.rr(x + 10, y + 10, (w - 20) * Math.min(1, p), 26, 10, p > 0.75 ? "#e04848" : "#2a2030");
        TB.text("INK METER", x + w / 2, y + 12, 20, p > 0.5 ? "#fff" : "#3a2a48", "center", 800);
      },
      onEnter: async () => { TB.banner("Reactor Room"); },
    };
  })();

  // ======================================================================
  //  scenes, errands and the Gear Seal
  // ======================================================================
  const BOLTS = [
    { flag: "SAK_BOLT_ARCADE", name: "the arcade prize counter" },
    { flag: "SAK_BOLT_GYM", name: "Baller Junpei at the Court Gym" },
    { flag: "SAK_BOLT_HERO", name: "the Hero Office lost-and-found" },
  ];
  const CHALLENGERS = ["kz_plat1", "kz_plat2", "kz_plat3", "kz_yuto", "kz_shiro"];
  const GAUNT = ["kz_gonta", "kz_saya", "kz_shiden"];
  let valveStart = 0, valvesOn = [false, false, false];
  const VALVE_TIME = 30;

  TB.SAK2 = {
    checklist() {
      return [
        { name: "Lights Out", how: "Save Kizuna City's lights at the Neon Hangar", now: TB.flag("SAK_CITY_SAVED") ? 1 : 0, need: 1 },
        { name: "Platform and arcade Challengers", how: "Beat the 3 monorail Challengers and the 2 in the arcade", now: CHALLENGERS.filter(beat).length, need: CHALLENGERS.length },
        { name: "Spare Bolts for Bolt", how: "Bring Pipi 3 Spare Bolts (arcade prizes, Baller Junpei, Hero Office)", now: TB.flag("SAK_BOLTS_GIVEN") ? 3 : BOLTS.filter((b) => TB.flag(b.flag)).length, need: 3, done: TB.flag("SAK_BOLTS_GIVEN") },
      ];
    },
    checklistDone() { return this.checklist().every((c) => c.now >= c.need && (c.done === undefined || c.done)); },
    journalRows() {
      const rows = [];
      if (TB.flag("SAK_SEAL_1") && !TB.flag("SAK_FOREST_DONE")) rows.push({ label: "Kagemori Forest", sub: TB.flag("SAK_BAMBOO_CUT") ? "Help the ninja kids save Master Oboro" : "Cut the bamboo at the end of Blossom Road" });
      if (TB.flag("SAK_FOREST_DONE") && !TB.flag("SAK_SEAL_2")) {
        rows.push({ label: "Captain Rin's Hangar Checklist", sub: "Finish all three, then the Launch Bay crew, then Rin" });
        for (const c of this.checklist()) { const ok = c.now >= c.need && (c.done === undefined || c.done); rows.push({ label: (ok ? "✓ " : "○ ") + c.name, sub: c.how, right: Math.min(c.now, c.need) + " / " + c.need, dim: ok }); }
        if (this.checklistDone()) rows.push({ label: "○ Launch Bay gauntlet", sub: "Beat Gonta, Saya and Shiden in the Neon Hangar, then Rin", right: GAUNT.filter(beat).length + " / 3" });
      }
      if (TB.flag("SAK_SEAL_2")) rows.push({ label: "✓ Gear Seal", sub: "Earned from Captain Rin at the Neon Hangar", dim: true });
      return rows;
    },
    async kids() {
      if (TB.flag("SAK_M03_KIDS")) return;
      await TB.wait(200);
      await say("(Tall bamboo. Mist. A bell somewhere. Then silence.)");
      await say("(Three tiny ninjas drop down in front of you. They are about seven years old.)");
      await say("SUZU", "HALT! You are trespassing in the Kagemori Ninja Academy's secret forest!");
      await say("MOMO", "Super secret!");
      await say("KENTA", "There's a sign at the entrance that says 'Secret Ninja Forest.' It's very secret.");
      await say("SUZU", "Shh! ...Wait. Are you a Redactor?");
      const c = await choose(["Nope! I'm an Echoweaver.", "Do I look like one?"]);
      if (c === 0) await say("SUZU", "Prove it! Say something a Redactor would NEVER say!");
      else await say("MOMO", "You don't have a grey hoodie. Okay, you pass. ...Suzu says you still have to do the test.");
      await say("SUZU", "Say 'friendship is the best.'");
      await say("({PLAYER} says it. The kids cheer.)");
      await say("SUZU", "A Redactor would've choked on that! You're in! Okay, we need help. Big help. Ninja-level help.");
      await say("SUZU", "The Redactors took over our training grounds. They're erasing the bamboo. And they took our teacher, Master Oboro!");
      await say("MOMO", "Well. They didn't TAKE her. They erased her into a sketch. She's sitting on a log, all white.");
      await say("KENTA", "She's still doing a cool pose, though. Even as a sketch.");
      await say("SUZU", "Ninja rule one: sneak! Three grunts patrol the bamboo. Stay out of their sight lines, or they'll battle you!");
      await say("SUZU", "The clearing is at the bottom of the forest. We'll meet you there! ...We'll be hiding. You won't see us. Ninja!");
      await say("(The kids vanish into the bamboo. Momo's feet stick out of a bush for a while.)");
      TB.setFlag("SAK_M03_KIDS");
    },
    async dull() {
      if (!TB.flag("SAK_DULL_TALK")) {
        await say("FOREMAN DULL", "Ugh. Kids. In MY clearing. Where I'm working. On my break.");
        await say("FOREMAN DULL", "Admin Kage says this is the last batch. Then the Blackout Ink goes to the city.");
        await say("SUZU", "(from a bush) The city? Kizuna City? What are you gonna do there?!");
        await say("FOREMAN DULL", "Hmph. Turn off the lights. All of 'em. Forever. That's all I know. I'm just the forklift guy.");
        TB.setFlag("SAK_DULL_TALK");
      }
      if (!S().party.some((m) => m.hp > 0)) { await say("FOREMAN DULL", "Your Echoes look as tired as me. Go rest. I'm not going anywhere. I'm on break."); return; }
      const team = [mon("Tinkerbeetle", 12), mon("Nightpip", 12), mon("Kunikit", 13)];
      const r = await TB.battle({ bg: "forest", trainer: { name: "FOREMAN DULL", look: L.foreman, team, intro: ["Fine. One battle. Then my nap."],
        winLines: ["Fine. FINE. I'm taking the rest of the day off."], loseLines: ["Nap time. For you."], prize: 700 } });
      if (r !== "win") { if (r === "lose") { await TB.whiteout(); if (TB.HELP) await TB.HELP.onLoss("kf_dull", team, "Foreman Dull"); } return; }
      TB.setFlag("TR_kf_dull");
      await say("FOREMAN DULL", "...Don't tell Kage. Kage doesn't take days off. Kage doesn't take anything off. Even the hood.");
      await say("(Foreman Dull rolls his barrels away into the mist, grumbling. The sketched old woman on the log is still mid-pose.)");
    },
    async oboro() {
      if (!TB.flag("TR_kf_dull")) { await say("(A sketched old woman sits on a log, mid-pose, holding a teacup. Foreman Dull is guarding her. You'll have to deal with him first.)"); return; }
      const inks = Object.keys(S().bag).filter((k) => S().bag[k] > 0 && TB.ITEMS[k] && TB.ITEMS[k].ink);
      if (!inks.length) { await say("(She's a pencil sketch. A drop of Ink would bring her back... but you're out. The Kizuna or Petalfall Ink Shops sell more.)"); return; }
      const p = await choose(["Use Ink", "Not yet"], "Use a drop of Ink on the sketch?");
      if (p !== 0) return;
      S().bag[inks[0]]--;
      await TB.moment("SP-SAK-08", "flash");
      await say("(You touch the sketch with Ink. Color returns from her feet up.)");
      TB.moment(null);
      await say("MASTER OBORO", "...and THAT is why you never turn your back on a teapot. Hm?");
      await say("MASTER OBORO", "Oh. I've been a sketch. How embarrassing. My hair was not done.");
      await say("SUZU, MOMO AND KENTA", "MASTER OBORO!! (group hug)");
      await say("MASTER OBORO", "My little shadows. And who is this? An Echoweaver with good timing. A ninja never forgets a debt. Neither does a grandma.");
      await say("MASTER OBORO", "That hooded Admin. Kage. I know those footsteps. Kage trained here once. The quietest student I ever had.");
      await say("MASTER OBORO", "Always practicing alone. First to arrive, last to leave. Nobody ever partnered with Kage for drills. I should have noticed. I didn't.");
      await say("MASTER OBORO", "If you meet Kage again... remember. Shadows are lonely because people forget to look at them.");
      await say("MASTER OBORO", "Now. The Blackout Ink is headed to Kizuna City. Our camp has a monorail stop. Take it. Hurry!");
      TB.give("sakuraink", 3); TB.give("riceball", 3);
      await notice("Got 3 Sakura Inks, 3 Rice Balls and a Kizuna City monorail pass!");
      TB.setFlag("SAK_FOREST_DONE"); S().lastHeal = { map: "kagemori", x: 21, y: 37 };
      TB.save();
    },
    async oboroCamp() {
      await say("MASTER OBORO", "Tea? Tea. Sit. A ninja's first lesson is patience. The second is snacks.");
      if (TB.flag("SAK_SEAL_2")) await say("MASTER OBORO", "A Gear Seal already! Even Kage would be impressed. Kage would never say so. But Kage would be.");
      else await say("MASTER OBORO", "The monorail to Kizuna City is right there, child. The city needs its lights.");
    },
    async monorail(from) {
      if (!TB.flag("SAK_FOREST_DONE")) { await say("A sleek white monorail. The doors are shut. A sign says: PASSES ONLY. (Master Oboro has the camp's passes.)"); return; }
      const dests = [["Kizuna City", "kz_station", 7, 9], ["Kagemori Forest", "kagemori", 10, 35], ["Petalfall Village", "petalfall", 21, 31]].filter((d) => d[1] !== (from === "kizuna" ? "kz_station" : "kagemori"));
      const p = await choose(dests.map((d) => d[0]).concat(["Stay here"]), "Where to? (Hold the straps. And your Echoes.)", { cancel: dests.length });
      if (p < 0 || p >= dests.length) return;
      const d = dests[p];
      await TB.fade(400, true);
      await say("(Whoosh. The city lights blur past like a long neon brushstroke.)");
      TB.world.load(d[1], d[2], d[3], "down");
      await TB.fade(400, false);
    },
    // SAK-M04: the lights go out
    async lightsOut() {
      await TB.wait(200);
      await TB.moment("SP-SAK-09");
      await say("(Kizuna City at night. Neon signs flicker... then die, one by one. Blackness spreads across the skyline.)");
      await say("CITIZEN", "My noodle stall's sign went out! How will people find my noodles?!");
      await say("CITIZEN 2", "By SMELL, Hiroshi! Like always!");
      await say("(A searchlight. A girl in a mecha plugsuit runs up with a helmet under one arm.)");
      await say("RIN", "You! With the Lorebook! Are you an Echoweaver? Captain Rin, Neon Hangar Squad. I need a hand. Possibly two hands.");
      await say("RIN", "Someone poured Blackout Ink into the city's power lines. If the Neon Hangar's reactor goes dark too, every mech in the city shuts down. Including mine.");
      await say("RIN", "And then the city's just... a black page. No lights. No story.");
      const c = await choose(["Let's go!", "What's the plan?"]);
      await say("RIN", c === 0 ? "Good answer! Pilots don't wait for the briefing to end!" : "Get to the reactor. Stop the ink. Try not to explode. In that order.");
      TB.moment(null);
      await say("RIN", "The Neon Hangar is the big garage in the north-west. Meet me inside, at the reactor door!");
      TB.setFlag("SAK_M04_ON"); S().lastHeal = { map: "kizuna", x: 16, y: 8 };
    },
    valveOn(i) { return TB.flag("SAK_CITY_SAVED") || valvesOn[i]; },
    inkMeter() { if (TB.flag("SAK_CITY_SAVED") || !valveStart) return -1; return (performance.now() - valveStart) / 1000 / VALVE_TIME; },
    async valve(i) {
      if (TB.flag("SAK_CITY_SAVED")) { await say("The valve is shut tight. The reactor hums."); return; }
      if (!beat("kz_hgrunt1") || !beat("kz_hgrunt2")) { await say("RIN", "Grunts are still pouring ink in the hangar! Clear them out first, or the meter will just fill up again!"); return; }
      if (valveStart && this.inkMeter() >= 1) {
        valveStart = 0; valvesOn = [false, false, false];
        await say("(The ink meter fills up! The valves spin back open with a gurgle.)");
        await say("RIN", "Too slow! No harm done. Again! Run, turn, run, turn!");
        return;
      }
      if (valvesOn[i]) { await say("That valve is already shut. Find the others!"); return; }
      if (!valveStart) valveStart = performance.now();
      valvesOn[i] = true;
      const n = valvesOn.filter(Boolean).length;
      await say("(You throw your weight on the valve. CLUNK! " + n + " of 3!)");
      if (n < 3) return;
      valveStart = 0;
      await say("(The last valve slams shut. The reactor coughs out a cloud of black ink... then hums. Light floods back across the city.)");
      await say("RIN", "YES! Bolt! You okay? ...He says thanks. He also says you have cool shoes.");
      await say("(Slow clapping from the doorway. Kage, leaning on the frame.)");
      await say("KAGE", "Turning valves. Saving the lights. Getting thanked by a robot. You people really can't stop being main characters, can you.");
      await say("RIN", "You're the one who poured ink in my city?!");
      await say("KAGE", "Not me. My grunts. I just had the idea. I'm management. Doesn't matter. The city was a distraction. Nobody was watching the academy rooftop.");
      await say("(Smoke bomb. POOF!)");
      await say("RIN", "The rooftop? At Starfall Academy? ...And Mira's concert stage. And the old bell. The one that rings when a Sovereign wakes. Okay, that might be a big deal.");
      await say("RIN", "Come find me in the hangar when you want a real battle, Echoweaver. I owe you one. Then I owe you a fight.");
      TB.setFlag("SAK_CITY_SAVED"); TB.give("sakuraink", 2); S().coins += 800;
      await notice("Kizuna City's lights are back! Got 2 Sakura Inks and 800 coins.");
      TB.save();
    },
    async gantetsu() {
      await say("EXAMINER GANTETSU", "Hero Office. We license heroes. Paperwork is the real villain. Hmph.");
      if (TB.flag("SAK_CITY_SAVED") && !TB.flag("SAK_BOLT_HERO")) {
        await say("EXAMINER GANTETSU", "You saved the city lights. Most heroes fill out a form first. ...I'll allow it.");
        await say("EXAMINER GANTETSU", "Pipi's lost-and-found tag is on this. A Spare Bolt. Somebody left it in the waiting room. Take it to her.");
        TB.setFlag("SAK_BOLT_HERO"); await notice("Got a Spare Bolt! (Bring it to Pipi's Garage.)");
      } else if (!TB.flag("SAK_CITY_SAVED")) await say("EXAMINER GANTETSU", "The city's dark. Forms can't be filled out in the dark. Go help Captain Rin.");
    },
    async prizeCounter() {
      if (TB.flag("SAK_BOLT_ARCADE")) { await say("PRIZE CLERK", "Thanks for taking the bolt. It's been on the top shelf for six years. It was lonely."); return; }
      if (!beat("kz_yuto") || !beat("kz_shiro")) { await say("PRIZE CLERK", "Prize counter! Beat both of the arcade's champions and you'll have enough tickets for the big prize. (It's a bolt.)"); return; }
      await say("PRIZE CLERK", "Two thousand tickets! You can have... a plush Mechakko, a bouncy ball, or... the bolt.");
      await choose(["The bolt, please.", "The bolt. Definitely the bolt."]);
      await say("PRIZE CLERK", "Nobody has EVER picked the bolt. I'm so proud of it.");
      TB.setFlag("SAK_BOLT_ARCADE"); await notice("Got a Spare Bolt! (Bring it to Pipi's Garage.)");
    },
    async pipi() {
      if (TB.flag("SAK_BOLTS_GIVEN")) { await say("PIPI KUROGANE", "Bolt's all tightened up! Now we just need the Captain to believe it. Go see her in the hangar!"); return; }
      await say("PIPI KUROGANE", "Pipi Kurogane, best grease-monkey in Kizuna! Bolt's been in my garage a whole year. He's fine. He just needs three Spare Bolts. And a pilot who believes in him.");
      const have = BOLTS.filter((b) => TB.flag(b.flag));
      if (have.length < 3) {
        await say("PIPI KUROGANE", "You've got " + have.length + " of 3. Try: " + BOLTS.filter((b) => !TB.flag(b.flag)).map((b) => b.name).join("; ") + ".");
        if (!TB.flag("SAK_CITY_SAVED")) await say("PIPI KUROGANE", "...But first, the city's lights! Go help Rin at the hangar!");
        return;
      }
      await say("PIPI KUROGANE", "All three! (She spins a wrench. The bolts go in. Something in the hangar goes BEEP-BEEP-WHIRR across the whole city.)");
      await say("PIPI KUROGANE", "That's Bolt saying thanks. He's ready to fly. Is the Captain?");
      TB.setFlag("SAK_BOLTS_GIVEN"); TB.give("chaptercandy", 1); await notice("Got a Chapter Candy!");
    },
    async rin() {
      if (TB.flag("SAK_SEAL_2")) {
        await say("RIN", "Hey. That Neon Hangar floor? It's full of old mech energy. If you've got a Frameheart, let it level up in here. Something big might happen.");
        await say("RIN", "And if you've got a Pilodyne, it needs a Core Drive. Old Tetsu in the apartments might know where to find one.");
        return;
      }
      if (!this.checklistDone()) {
        await say("RIN", "Echoweaver! Welcome to the Neon Hangar. Mind the rocket boots, they're live.");
        await say("RIN", "Before we battle, my squad has a checklist. Everybody does it. Even me. Especially me.");
        for (const c of this.checklist()) { const ok = c.now >= c.need && (c.done === undefined || c.done); await say((ok ? "✓ " : "○ ") + c.name + ": " + c.how + " (" + Math.min(c.now, c.need) + "/" + c.need + ")"); }
        await say("(Check it any time: Menu > Journal.)");
        return;
      }
      if (GAUNT.filter(beat).length < 3) { await say("RIN", "Checklist done! But my Launch Bay crew wants a turn first. " + GAUNT.filter(beat).length + " of 3 down. They're on the runway behind you."); return; }
      if (!TB.flag("SAK_RIN_FLEW")) {
        await say("RIN", "I said I owe you a fight. But... first I need to tell you something embarrassing. I haven't flown Bolt in a year.");
        await say("RIN", "Last year, at the Kizuna Sky Race, we crashed. Nobody got hurt. But every time I sit in the cockpit now, my hands shake. A captain who can't fly. Some captain, right?");
        const c = await choose(["Want me to ride along?", "Bolt misses you."]);
        if (c === 0) await say("RIN", "...A co-pilot? Huh. Nobody's ever offered that.");
        else { await say("(Bolt beeps very loudly in agreement.)"); await say("RIN", "...Yeah. He keeps leaving my helmet on my chair."); }
        await say("RIN", "Okay. One lap of the city. You in the back seat. If I freeze up... talk to me. About anything.");
        await TB.fade(400, true);
        await TB.moment("SP-SAK-10", "flash");
        await TB.fade(300, false);
        await say("(You ride with Rin above neon Kizuna City. Billboards and blimps whip past.)");
        await say("(Halfway around, Rin's controls shake. The music drops.)");
        await say("RIN", "I— I can't— the crash, it was right here—");
        const d = await choose(["What's your favorite food?", "Bolt's doing great. So are you.", "Tell me about the first time you flew."]);
        if (d === 0) await say("RIN", "...Gyoza. Pan-fried. Extra crispy. ...Why are you asking me this NOW?! (She laughs. The shaking stops.)");
        else if (d === 1) { await say("BOLT", "(happy beeping)"); await say("RIN", "...Yeah. Yeah, we are."); }
        else await say("RIN", "I was eight. I screamed the whole time. Happy screaming. (She smiles. The shaking stops.)");
        await say("(Bolt soars through a hoop of fireworks. The whole city cheers from below.)");
        await say("RIN", "WE'RE FLYING! BOLT, WE'RE FLYING!");
        TB.moment(null);
        TB.setFlag("SAK_RIN_FLEW");
        await say("RIN", "...Okay. I'm ready. Let's have that battle. Captain to Echoweaver!");
      }
      const p = await choose(["Engage!", "Not yet."], "Battle Captain Rin for the Gear Seal?");
      if (p !== 0) { await say("RIN", "Hangar's always open. Bolt's not going anywhere. ...Well. He might go somewhere. He flies now."); return; }
      await say("RIN", "My squad doesn't fight alone. Every bolt holds a plate. Every plate holds a frame! Show me how your team fits together!");
      const team = [mon("Tinkerbeetle", 22), mon("Rengolin", 22), mon("Mechakko", 23), mon("Kuwabot", 23), mon("Frameheart", 24)];
      const r = await TB.battle({ bg: "hangar", trainer: { name: "CAPTAIN RIN", look: L.rin, team, lastLine: "Bolt's not here, but his little cousins are! Full thrusters!",
        winLines: ["...! System overload! In a good way!"], loseLines: ["Reboot and retry, Echoweaver! The hangar's always open!"], prize: 1600 } });
      if (r !== "win") { if (r === "lose") { await TB.whiteout(); if (TB.HELP) await TB.HELP.onLoss("rin", team, "Captain Rin"); } return; }
      TB.setFlag("SAK_SEAL_2"); S().seals = (S().seals || 0) + 1;
      await TB.moment("SP-SAK-11", "flash");
      await notice("Got the Gear Seal!");
      TB.moment(null);
      await say("RIN", "That's the Gear Seal. Your Echoes can Surf the rivers and the bay now. And the Margin roads to the neighboring Realms just opened up. I heard the ping.");
      TB.give("chaptercandy", 2); await notice("Got 2 Chapter Candy!");
      TB.save();
      await say("★ Sakuraden Chapter 2 complete! ★");
      await say("Starfall Academy, Mira's Star Seal and the roads to the other Realms are being built next. Your game is saved, and you can keep exploring and training.");
    },
  };

  // the Journal shows Kagemori and Rin's checklist
  const baseJournal = TB.SAK.journal;
  TB.SAK.journal = async function () {
    const extra = TB.SAK2.journalRows();
    if (!extra.length) return baseJournal.call(TB.SAK);
    const rows = TB.HELP ? TB.HELP.journalRows() : [];
    rows.push(...extra);
    if (TB.flag("SAK_SEAL_1")) rows.push({ label: "✓ Fist Seal", sub: "Earned from Sensei Hayate at the Ippo Dojo", dim: true });
    await TB.listScene("Journal", rows, { per: 7, rh: 110, footer: "X: back" });
  };

  // Hayate's ending line now points to the forest
  const hay = TB.STORY.hayateTalk;
  TB.STORY.hayateTalk = async function () {
    if (TB.flag("SAK_SEAL_1") && !TB.flag("SAK_BAMBOO_CUT")) { await say("HAYATE", "The bamboo at the end of Blossom Road! Your Fist Seal can Cut it now. Kagemori Forest is past it. Go! Eat something on the way!"); return; }
    return hay.call(TB.STORY);
  };
})(window.TB);

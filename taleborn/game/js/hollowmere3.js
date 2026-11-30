// Taleborn: Hollowmere part 3 (owner 2026-11-30: "Can we go ahead and just build the remainder of the game?").
// Gloaming Gorge and the Silver Bridge (HOL-M04 part 1: Sage's bridge battle; HOL-S08 Mabel's scarf), the Pine
// Barrens at night (Thirteen Pines and HOL-S05, the "Weather Station" bunker and Admin Shush, HOL-M04 part 2),
// Gravenhollow on the north crag (six buildings), Castle Nocturne (HOL-C3 Countess Vesper: forty chairs, three
// invitations, three soup ingredients, the castle gauntlet, the Fang Seal), HOL-M05 "Lights On at Castle
// Nocturne" (floodlights, the crypts, the Lantern Vault, the Mystery Taleshard stolen), the Stormtower (three
// floors to power up) and HOL-C4 Dr. Ada Galvani and the Spark Seal.
// Story source: story/07_HOLLOWMERE.md (HOL-M04, HOL-M05, HOL-C3, HOL-C4, HOL-S05, HOL-S08, "Realm layout").
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, T = 64;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const HK = TB.HOL_KIT;
  const K = HK.K, PINE = HK.PINE, FOG = HK.FOG, gauntlet = HK.gauntlet, stolen = HK.stolen, snap = HK.snap;
  const { mon, raw, G, rect, put, strs, beat, tr, room, door, out, inn, fadeTo } = K;
  const L = TB.LOOKS;
  Object.assign(L, {
    vesper: { shirt: "#2a1a3a", hair: "#1a1a2a", pants: "#4a1a4a", skin: "#f4ece8" },
    greaves: { shirt: "#1a1a1a", hair: "#8a8a8a", pants: "#1a1a1a" },
    galvani: { shirt: "#f4f4f4", hair: "#e8e8f0", pants: "#3a3a4a", glasses: true },
    larkin: { shirt: "#c8803a", hair: "#8a3a1a", pants: "#4a3a2a" },
    hilde: { shirt: "#e8c8a0", apron: "#f4f4f4", hair: "#e8c870", pants: "#6a4a3a" },
    odile: { shirt: "#2a1a2a", hair: "#2a1a1a", hat: "#4a1a3a", pants: "#2a2a3a" },
  });
  Object.assign(TB.ITEMS, {
    blueprint: { name: "Operation Daylight Blueprint", desc: "A map of Castle Nocturne with a big X under it. 'Lantern Vault: the Mystery Taleshard.'", key: true, price: 0 },
    invitation: { name: "Castle Invitation", desc: "Thick black card, silver ink. 'The Countess requests the pleasure of your company. Tonight. Soup.'", key: true, price: 0 },
    cragtomato: { name: "Crag Tomatoes", desc: "Fat red tomatoes from Baker Hilde's garden on the crag. For the Countess's soup.", key: true, price: 0 },
    wildgarlic: { name: "Barrens Garlic", desc: "Wild garlic from Thirteen Pines. Ma Larkin says it keeps away nothing at all. For the Countess's soup.", key: true, price: 0 },
    rivercress: { name: "River Cress", desc: "Peppery cress from under the Silver Bridge. Mabel picks it every morning. For the Countess's soup.", key: true, price: 0 },
    tomatosoup: { name: "Tomato Soup", desc: "The Countess's own recipe. Restores 60 HP. Drrreadfully good.", heal: 60, price: 0 },
    streakbell: { name: "Streak Bell", desc: "Ma Larkin's bell. It rings when you've won thirteen battles in a row.", key: true, price: 0 },
    knitscarf: { name: "Knitted Scarf", desc: "A long red scarf Mabel knit for the tall fellow on the bridge. Fifty years of knitting.", key: true, price: 0 },
  });
  const sage = (t) => say("SAGE", t);
  const shush = (t) => say("SHUSH", t);
  const vesper = (t) => say("VESPER", t);
  const galvani = (t) => say("GALVANI", t);
  function rivalName() { return S().rivalStarter && TB.CREATURES[S().rivalStarter] ? TB.CREATURES[S().rivalStarter].name : "Capup"; }
  const NIGHT = Object.assign({}, PINE, { night: true });

  function drawFlood(px, py, t) {
    TB.rr(px + 18, py - 10, 28, 70, 4, "#5a5a62", "#2a2a2a", 3); TB.rr(px + 4, py - 40, 56, 36, 8, "#e8e8f0", "#2a2a2a", 4);
    const g = ctx.createRadialGradient(px + 32, py - 22, 6, px + 32, py - 22, 160); g.addColorStop(0, "rgba(255,255,255,0.6)"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px + 32, py - 22, 160, 0, 7); ctx.fill();
  }
  function drawCastle(px, py, t) {
    TB.rr(px, py - 120, 10 * T, 7 * T + 40, 6, "#4a4a5a", "#1a1a2a", 5);
    for (const tx of [0, 8.5]) { TB.rr(px + tx * T, py - 220, 1.5 * T, 3 * T, 4, "#3a3a4a", "#1a1a2a", 5); ctx.fillStyle = "#2a1a3a"; ctx.beginPath(); ctx.moveTo(px + tx * T - 10, py - 220); ctx.lineTo(px + tx * T + 0.75 * T, py - 300); ctx.lineTo(px + tx * T + 1.5 * T + 10, py - 220); ctx.fill(); }
    for (let i = 0; i < 4; i++) TB.rr(px + 90 + i * 120, py - 40, 40, 60, 18, TB.flag("HOL_M05_START") && !TB.flag("HOL_M05_DONE") ? "#ffffff" : "#ffd36a", "#1a1a2a", 3);
    TB.rr(px + 4.4 * T, py + 5 * T, 1.2 * T, 1.6 * T, 20, "#2a1a10", "#1a1a2a", 4);
  }
  function drawTower(px, py, t) {
    TB.rr(px, py - 260, 3 * T, 5 * T + 260, 6, "#3a3a4a", "#1a1a2a", 5);
    ctx.strokeStyle = "#c8a040"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(px + 1.5 * T, py - 260); ctx.lineTo(px + 1.5 * T, py - 330); ctx.stroke();
    const on = TB.flag("HOL_SEAL_4") || Object.keys(S().holTower || {}).length >= 3;
    if (on && Math.floor(t * 3) % 4 === 0) { ctx.strokeStyle = "#a8e8ff"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px + 1.5 * T, py - 330); ctx.lineTo(px + T, py - 380); ctx.lineTo(px + 2 * T, py - 420); ctx.stroke(); }
    for (let i = 0; i < 3; i++) TB.rr(px + 60, py - 220 + i * 90, 70, 44, 8, (S().holTower || {})[i] ? "#a8e8ff" : "#1a1a2a", "#0a0a1a", 3);
  }
  function drawCoil(px, py, t, on) {
    TB.rr(px + 16, py - 30, 32, 90, 6, "#c87a3a", "#3a2a10", 4);
    for (let i = 0; i < 5; i++) { ctx.strokeStyle = "#e8a85a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px + 14, py - 20 + i * 16); ctx.lineTo(px + 50, py - 14 + i * 16); ctx.stroke(); }
    if (on && Math.floor(t * 6) % 2) { ctx.strokeStyle = "#a8e8ff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px + 32, py - 32); ctx.lineTo(px + 20, py - 56); ctx.lineTo(px + 40, py - 70); ctx.stroke(); }
  }
  function drawLantern(px, py, t, lit) { TB.rr(px + 26, py - 40, 12, 100, 3, "#2a2a2a", "#111", 2); TB.rr(px + 14, py - 64, 36, 30, 6, lit ? "#ffcf6a" : "#2a2a2a", "#111", 3); }
  function drawVaultLantern(px, py, t) {
    TB.rr(px + 12, py - 30, 40, 64, 8, "#3a3a42", "#111", 4);
    if (!TB.flag("HOL_M05_DONE") || TB.flag("HOL_SHARD")) {
      ctx.fillStyle = "#2a3a8a"; ctx.beginPath(); ctx.moveTo(px + 32, py - 20); ctx.lineTo(px + 44, py); ctx.lineTo(px + 32, py + 22); ctx.lineTo(px + 20, py); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(200,210,230," + (0.3 + 0.2 * Math.sin(t * 2)) + ")"; ctx.beginPath(); ctx.arc(px + 32, py, 10, 0, 7); ctx.fill();
    }
  }
  function drawBoltneck(px, py, t) { TB.drawCreature(TB.findSpecies("Boltneck"), "front", px - 4, py - 24 + Math.sin(t * 3) * 2, 72); }

  // ======================================================================
  //  GLOAMING GORGE and THE SILVER BRIDGE
  // ======================================================================
  const GORGE = ["gg_cass", "gg_millie", "gg_bart"];
  (function () {
    const W = 20, H = 30;
    const g = G(W, H, "#");
    rect(g, 2, 1, 17, 28, ".");
    rect(g, 9, 0, 10, H - 1, "=");
    rect(g, 1, 12, 18, 17, "~"); rect(g, 9, 12, 10, 17, "=");
    rect(g, 3, 3, 7, 8, '"'); rect(g, 12, 4, 16, 9, '"'); rect(g, 3, 20, 7, 25, '"'); rect(g, 12, 21, 16, 26, '"');
    put(g, 10, 11, "L"); put(g, 8, 18, "L"); put(g, 11, 18, "L");
    for (const [x, y] of [[2, 10], [17, 10], [2, 19], [17, 19]]) put(g, x, y, "#");
    TB.MAPS.hol_gorge = Object.assign({}, NIGHT, {
      name: "Gloaming Gorge", tiles: strs(g), overlay: FOG(1.1), battleBg: "night",
      encounters: { rate: 0.12, table: [["Mothlet", 87, 89, 4], ["Glowmoth", 87, 89, 3], ["Pleasantwing", 88, 89, 1], ["Spoutling", 87, 88, 2], ["Mossnose", 87, 89, 2]] },
      buildings: [], signs: [],
      warps: [
        { x: 9, y: 0, to: "hol_morrowby", tx: 12, ty: 24, dir: "up" }, { x: 10, y: 0, to: "hol_morrowby", tx: 13, ty: 24, dir: "up" },
        { x: 9, y: H - 1, to: "hol_barrens", tx: 16, ty: 1, dir: "down" }, { x: 10, y: H - 1, to: "hol_barrens", tx: 17, ty: 1, dir: "down" },
      ],
      objects: [
        { x: 10, y: 11, draw: (px, py, t) => HK.drawLamp(px, py, t, true), use: async () => { await say("(An old lamp on the Silver Bridge. Red moth-eyes blink in the girders below it.)"); } },
        { x: 8, y: 18, draw: (px, py, t) => HK.drawLamp(px, py, t, true) }, { x: 11, y: 18, draw: (px, py, t) => HK.drawLamp(px, py, t, true) },
        { x: 9, y: 14, cond: () => !!S().bag.knitscarf && !TB.flag("HOL_SCARF_GIVEN"), draw: (px, py, t) => HK.drawShadow(px, py, t), use: () => TB.HOL3.scarf() },
        { x: 10, y: 14, cond: () => !!S().bag.knitscarf && !TB.flag("HOL_SCARF_GIVEN"), use: () => TB.HOL3.scarf() },
      ],
      npcs: [
        { id: "gg_sage", x: 9, y: 11, look: L.sage, dir: "down", cond: () => !TB.flag("HOL_SAGE_BRIDGE"), talk: () => TB.HOL3.sageBridge() },
        { id: "gg_mabel", x: 12, y: 18, look: L.granny, dir: "left", talk: () => TB.HOL3.mabel() },
        tr({ id: "gg_cass", x: 8, y: 6, look: L.hiker, dir: "right", trainer: { id: "gg_cass", name: "CLIFF CLIMBER CASS", sight: 3, team: () => [raw("Spoutling", 88), raw("Gutterwing", 88), raw("Lopsidram", 89)],
          intro: ["I climbed the whole gorge wall today! Twice! Now I'm climbing YOU. Battle-wise."], winLines: ["Fell off. Battle-wise. I'm fine. Rope's fine."], prize: 2000 } }),
        tr({ id: "gg_millie", x: 11, y: 8, look: L.challenger3, dir: "left", trainer: { id: "gg_millie", name: "MOTH-WATCHER MILLIE", sight: 3, team: () => [raw("Glowmoth", 88), raw("Pleasantwing", 89), raw("Lampwing", 89)],
          intro: ["Red eyes in the girders! Every night! I write down every blink. Battle me before they blink again!"], winLines: ["Three hundred and twelve blinks. And one loss."], prize: 2000 } }),
        tr({ id: "gg_bart", x: 11, y: 23, look: L.logger, dir: "left", trainer: { id: "gg_bart", name: "BRIDGE PAINTER BART", sight: 3, team: () => [raw("Mossnose", 88), raw("Tollhulk", 89), raw("Cornicegard", 89)],
          intro: ["I paint the Silver Bridge silver. Takes a whole year. Then I start again at the other end."], winLines: ["You painted me into a corner. Silver corner."], prize: 2050 } }),
      ],
      onEnter: async () => { TB.banner(TB.world.py < 18 * T && TB.world.py > 11 * T ? "The Silver Bridge" : "Gloaming Gorge"); },
    });
  })();

  // ======================================================================
  //  THE PINE BARRENS (night): Thirteen Pines, the "Weather Station", Ember Crater
  // ======================================================================
  const BB = {
    larkin: { x: 3, y: 4, w: 6, h: 4, roof: "#6a4a2a", wall: "#c8a878", label: "Thirteen Pines" },
    station: { x: 24, y: 14, w: 5, h: 4, roof: "#e8e8e8", wall: "#f4f4f4", label: "Totally a Weather Station" },
  };
  (function () {
    const W = 34, H = 24;
    const g = G(W, H, ".");
    rect(g, 0, 0, W - 1, 0, "#"); rect(g, 0, 0, 0, H - 1, "#"); rect(g, W - 1, 0, W - 1, H - 1, "#"); rect(g, 0, H - 1, W - 1, H - 1, "#");
    rect(g, 16, 0, 17, 12, "="); rect(g, 6, 12, 30, 13, "="); rect(g, 26, 13, 26, 18, "=");
    rect(g, 2, 15, 12, 20, '"'); rect(g, 19, 3, 30, 9, '"'); rect(g, 13, 17, 20, 21, '"');
    rect(g, 3, 1, 9, 2, "#"); for (const [x, y] of [[12, 6], [14, 9], [22, 11], [31, 4], [30, 20], [10, 10]]) put(g, x, y, "#");
    rect(g, 26, 20, 29, 21, "|");
    const B = BB;
    TB.MAPS.hol_barrens = Object.assign({}, NIGHT, {
      name: "The Pine Barrens", tiles: strs(g), overlay: FOG(0.7), grass: "#9a9a6a", grass2: "#8e8e60", path: "#d8c898", tall: "#6a7a4a",
      encounters: { rate: 0.12, table: [["Hoofkit", 87, 89, 4], ["Pinewing", 87, 89, 3], ["Chupip", 87, 89, 3], ["Chupacabrix", 88, 89, 1], ["Grubzap", 87, 89, 2], ["Spadelet", 87, 88, 2]] },
      buildings: [door(B.larkin, "hol_larkin"), Object.assign(door(B.station, "hol_station", { x: 7, y: 10 }), {})],
      signs: [],
      warps: [{ x: 16, y: 0, to: "hol_gorge", tx: 9, ty: 28, dir: "up" }, { x: 17, y: 0, to: "hol_gorge", tx: 10, ty: 28, dir: "up" }],
      objects: [
        { x: 27, y: 20, use: async () => { await say("(Ember Crater: a round dip where an old star fell. The rocks glow faintly blue, and they're warm to touch.)"); await say("(In the middle sits a ring of warm stones, like a nest. It's empty now.)"); } },
        { x: 8, y: 17, cond: () => TB.flag("HOL_LARKIN_ON") && !TB.flag("HOL_S05_DONE"), draw: (px, py, t) => HK.drawShadow(px, py, t), use: () => TB.HOL3.thirteen() },
      ],
      npcs: [
        tr({ id: "pb_gruntg", x: 26, y: 18, look: L.grunt, dir: "up", cond: () => !TB.flag("HOL_M04_DONE"), trainer: { id: "pb_gruntg", name: "REDACTOR GRUNT G", sight: 1, team: () => [raw("Pinewing", 88), raw("Leedsfiend", 89)],
          intro: ["Welcome to the weather station! Today's weather is: go away."], winLines: ["Forecast: I'm in so much trouble."], prize: 2100 } }),
        tr({ id: "pb_hiker", x: 18, y: 14, look: L.hiker, dir: "left", trainer: { id: "pb_hiker", name: "PINE BARRENS HIKER", sight: 2, team: () => [raw("Grubzap", 88), raw("Hoodhiss", 88), raw("Barrenshade", 89)],
          intro: ["Something trampled my sandcastle. I'm forty-two. It was a very good sandcastle. I'm taking it out on you."], winLines: ["Fair. You didn't trample it. Probably."], prize: 2000 } }),
        tr({ id: "pb_birder", x: 12, y: 11, look: L.challenger, dir: "down", trainer: { id: "pb_birder", name: "NIGHT BIRDER NOREEN", sight: 2, team: () => [raw("Pinewing", 88), raw("Snallet", 88), raw("Hexbeak", 89)],
          intro: ["Shh! Did you hear that screech? That's a Pinewing. Or a door. Battle!"], winLines: ["That screech was me. Losing."], prize: 2000 } }),
      ],
      onEnter: async () => { TB.banner("The Pine Barrens"); },
    });
    TB.MAPS.hol_barrens.buildings[1].door.cond = () => beat("pb_gruntg") || TB.flag("HOL_M04_DONE");
    TB.MAPS.hol_barrens.buildings[1].door.blockedText = ["REDACTOR GRUNT G: No entry! It's a weather station! The weather is private!"];
  })();
  room("hol_larkin", { name: "Thirteen Pines", w: 13, h: 8, exit: out(BB.larkin, "hol_barrens"), carpet: "#c8803a", build: (g) => { rect(g, 1, 1, 4, 1, "B"); rect(g, 8, 1, 11, 1, "B"); rect(g, 4, 3, 8, 3, "T"); },
    extra: { npcs: [
      { id: "pb_larkin", x: 6, y: 2, look: L.larkin, dir: "down", talk: () => TB.HOL3.larkin() },
      { id: "pb_kid7", x: 2, y: 4, look: L.kid, dir: "right", talk: async () => { await say("LARKIN KID 7", TB.flag("HOL_S05_DONE") ? "Thirteen's home! She ate the curtains again! We're SO happy!" : "She's not a devil, she's our sister! Mostly! She eats the curtains!"); } },
    ] } });
  room("hol_station", { name: "Totally a Weather Station", w: 15, h: 12, exit: out(BB.station, "hol_barrens"), floor: "#c8c8c8", floor2: "#b8b8b8", wall: "#e8e8e8", carpet: "#5a5a62",
    build: (g) => { rect(g, 1, 1, 3, 4, "K"); rect(g, 11, 1, 13, 4, "K"); rect(g, 1, 6, 5, 6, "K"); rect(g, 9, 6, 13, 6, "K"); rect(g, 5, 2, 9, 2, "T"); },
    extra: {
      objects: [{ x: 1, y: 6, use: async () => { await say("(Filing cabinets labeled BEAR, LOG, BALLOON, SWAMP GAS, and 'PROBABLY A GUY.')"); } },
        { x: 11, y: 1, use: async () => { await say("(Posters: 'THE DARK IS JUST A ROOM WITH THE LIGHTS OFF.' 'IF YOU CAN EXPLAIN IT, IT CAN'T SCARE YOU.')"); } }],
      npcs: [
        tr({ id: "ws_grunth", x: 7, y: 8, look: L.grunt, dir: "down", trainer: { id: "ws_grunth", name: "REDACTOR GRUNT H", sight: 2, team: () => [raw("Glowmoth", 88), raw("Boltneck", 89)],
          intro: ["Intruder! Quick, file them under 'never happened'!"], winLines: ["I'll file myself under 'embarrassed.'"], prize: 2100 } }),
        tr({ id: "ws_grunti", x: 7, y: 5, look: L.grunt, dir: "down", trainer: { id: "ws_grunti", name: "REDACTOR GRUNT I", sight: 2, team: () => [raw("Spinechupa", 89), raw("Chupacabrix", 89)],
          intro: ["You'll never get past me! I'm, uh, a mirage. Caused by swamp gas."], winLines: ["The swamp gas has been defeated."], prize: 2100 } }),
        { id: "ws_shush", x: 7, y: 1, look: L.shush, dir: "up", cond: () => !TB.flag("HOL_M04_DONE"), talk: () => TB.HOL3.station() },
      ],
    } });

  // ======================================================================
  //  GRAVENHOLLOW (night, on the north crag)
  // ======================================================================
  const GB = {
    castle: { x: 10, y: 1, w: 10, h: 6, roof: "#2a1a3a", wall: "#4a4a5a", label: "Castle Nocturne" },
    tower: { x: 22, y: 2, w: 3, h: 5, roof: "#2a2a3a", wall: "#3a3a4a", label: "The Stormtower" },
    bakery: { x: 2, y: 9, w: 5, h: 4, roof: "#a85a2a", wall: "#e8d0a8", label: "Hilde's Bakery" },
    tom: { x: 2, y: 14, w: 4, h: 3, roof: "#4a4a5a", wall: "#a8a098", label: "Old Tom's House" },
    odile: { x: 23, y: 10, w: 4, h: 3, roof: "#4a2a3a", wall: "#b8a8a8", label: "Odile's House" },
    inn: { x: 23, y: 15, w: 5, h: 4, roof: "#5a2a3a", wall: "#c8b8b0", label: "Crag Inn" },
    shop: { x: 17, y: 15, w: 5, h: 4, roof: "#3a3a5a", wall: "#c8c0b8", label: "Gravenhollow Ink" },
  };
  const LANT = [[8, 9], [13, 12], [20, 12], [9, 19]];
  const FLOODS = [[8, 8], [21, 8], [14, 14], [27, 9]];
  (function () {
    const W = 30, H = 24;
    const g = G(W, H, ".");
    rect(g, 0, 0, W - 1, 0, "#"); rect(g, 0, 0, 0, H - 1, "#"); rect(g, W - 1, 0, W - 1, H - 1, "#"); rect(g, 0, H - 1, W - 1, H - 1, "#");
    rect(g, 1, 21, 6, 22, "~"); rect(g, 3, 20, 3, 22, "=");
    rect(g, 14, 7, 15, 20, "="); rect(g, 3, 20, 27, 20, "="); rect(g, 7, 11, 22, 11, "=");
    for (const [x, y] of LANT) put(g, x, y, "L");
    for (const [x, y] of [[1, 5], [28, 5], [8, 2], [27, 1], [12, 22], [26, 22], [1, 18]]) put(g, x, y, "#");
    const B = GB;
    TB.MAPS.hol_graven = Object.assign({}, NIGHT, {
      name: "Gravenhollow", tiles: strs(g), overlay: (cx, cy, t) => { FOG(0.9)(cx, cy, t); if (TB.flag("HOL_M05_START") && !TB.flag("HOL_M05_DONE")) { ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); } },
      grass: "#5a6a5a", grass2: "#4e5e50", path: "#8a8478",
      buildings: [Object.assign(door(B.castle, "hol_castle", { x: 8, y: 10 }), { noDraw: false }), door(B.tower, "hol_tower1", { x: 5, y: 7 }), door(B.bakery, "hol_bakery"), door(B.tom, "hol_tom", { x: 4, y: 5 }), door(B.odile, "hol_odile", { x: 4, y: 5 }), door(B.inn, "hol_ginn"), door(B.shop, "hol_gshop")],
      signs: [],
      warps: [],
      objects: [
        ...LANT.map(([x, y], i) => ({ x, y, draw: (px, py, t) => drawLantern(px, py, t, (S().holLant || {})[i] || !TB.flag("HOL_M05_START")), use: () => TB.HOL3.lantern(i) })),
        ...FLOODS.map(([x, y]) => ({ x, y, cond: () => TB.flag("HOL_M05_START") && !TB.flag("HOL_M05_DONE"), draw: (px, py, t) => drawFlood(px, py, t) })),
        { x: 7, y: 13, cond: () => TB.flag("HOL_VESPER_MET") && !S().bag.cragtomato && !TB.flag("HOL_SOUP_DONE"), use: async () => {
          await say("(Baker Hilde's little garden. Fat red tomatoes hang on the vines. A sign: 'TAKE SOME FOR THE COUNTESS. SHE NEVER ASKS. - H.')");
          TB.give("cragtomato", 1); await notice("Got Crag Tomatoes!");
        } },
      ],
      npcs: [
        { id: "gh_angus", x: 4, y: 21, look: L.sailor, dir: "up", talk: async () => {
          await say("FERRYMAN ANGUS", "Back to Morrowby? Hop in.");
          const p = await choose(["To Morrowby!", "Not yet."]);
          if (p === 0) await fadeTo("hol_morrowby", 23, 21, "up");
        } },
        { id: "gh_greaves", x: 14, y: 7, look: L.greaves, dir: "down", cond: () => !TB.flag("HOL_M04_DONE"), talk: async () => {
          await say("GREAVES", "The Countess receives visitors at night. It is night. However, she is not receiving visitors. She is receiving no one. It has been thirty years.");
          await say("GREAVES", "Mind the bats. There are no bats. That is simply what we say. It sets the mood.");
        } },
        { id: "gh_galvsign", x: 23, y: 7, look: L.galvani, dir: "down", cond: () => !TB.flag("HOL_M05_DONE"), talk: async () => {
          await say("(A note on the Stormtower door: 'LAB CLOSED. NO POWER. SOMEONE KEEPS DRAINING MY COILS WITH FLOODLIGHTS. - DR. A. GALVANI. P.S. DON'T TOUCH BERTHA.')");
        } },
        { id: "gh_hugo", x: 16, y: 12, look: L.elder, dir: "down", talk: () => TB.HOL3.hugo() },
        { id: "gh_gossip", x: 10, y: 17, look: L.townie, dir: "down", talk: async () => {
          await say("CRAG GOSSIP", stolen() ? "The castle? Just an old building. Nothing in it. Never was. ...Why does that make my stomach hurt?" : TB.flag("HOL_SEAL_3") ? "There are people in the castle at night now! Laughing! The Countess waved at me. I waved back. I'm still shaking. Happily." : "Every night the Countess sets a table for forty. Every night she eats alone. It's drrreadful. That's how she'd say it.");
        } },
      ],
      onEnter: async () => {
        TB.banner("Gravenhollow");
        if (TB.flag("HOL_SEAL_3") && TB.flag("HOL_M04_DONE") && !TB.flag("HOL_M05_START")) await TB.HOL3.m05start();
      },
    });
    const tw = TB.MAPS.hol_graven.buildings[1];
    tw.door.cond = () => TB.flag("HOL_M05_DONE"); tw.door.blockedText = ["(The Stormtower door is locked. A note: LAB CLOSED. NO POWER.)"];
    const cs = TB.MAPS.hol_graven.buildings[0];
    cs.door.cond = () => TB.flag("HOL_M04_DONE"); cs.door.blockedText = ["GREAVES: The Countess is not receiving visitors. She hasn't for thirty years. Good night."];
  })();
  const gx = (b) => out(b, "hol_graven");
  inn("hol_ginn", "Crag Inn", L.nurse, "INNKEEPER MORWENNA", ["Rest well. The thunder's loud up here, but the beds are deep."], gx(GB.inn), "inn");
  inn("hol_gshop", "Gravenhollow Ink", L.shop, "INK SELLER IGNATZ", ["Moonblood Ink, fresh from Pinecrook. Fresh-ish. It came by ferry."], gx(GB.shop), "shop",
    ["moonbloodink", "fineink", "gildedink", "hotcocoa", "tonic"]);
  room("hol_bakery", { name: "Hilde's Bakery", exit: gx(GB.bakery), floor: "#e8d0a8", carpet: "#a85a2a", build: (g) => { rect(g, 1, 1, 9, 1, "K"); rect(g, 3, 3, 7, 3, "T"); },
    extra: { npcs: [{ id: "gh_hilde", x: 5, y: 2, look: L.hilde, dir: "down", talk: () => TB.HOL3.invite(0) }] } });
  room("hol_tom", { name: "Old Tom's House", w: 9, h: 7, exit: gx(GB.tom), carpet: "#4a4a5a", build: (g) => { put(g, 1, 1, "B"); rect(g, 5, 1, 7, 1, "K"); },
    extra: { npcs: [{ id: "gh_tom", x: 4, y: 2, look: L.elder, dir: "down", talk: () => TB.HOL3.invite(1) }] } });
  room("hol_odile", { name: "Odile's House", w: 9, h: 7, exit: gx(GB.odile), carpet: "#4a2a3a", build: (g) => { put(g, 7, 1, "B"); rect(g, 1, 1, 3, 1, "K"); },
    extra: { npcs: [{ id: "gh_odile", x: 4, y: 3, look: L.odile, dir: "down", talk: () => TB.HOL3.invite(2) }] } });

  // ---------- Castle Nocturne: the great hall (a table for forty, the gauntlet up the middle) ----------
  room("hol_castle", { name: "Castle Nocturne", w: 17, h: 12, exit: gx(GB.castle), floor: "#3a3a48", floor2: "#32323e", wall: "#5a5a6a", carpet: "#6a1a2a",
    build: (g) => { rect(g, 1, 2, 7, 9, "T"); rect(g, 9, 2, 15, 9, "T"); for (const y of [3, 5, 7]) put(g, 9, y, "F"); },
    extra: {
      battleBg: "night",
      overlay: (cx, cy, t) => { if (TB.flag("HOL_M05_START") && !TB.flag("HOL_M05_DONE")) { ctx.fillStyle = "rgba(255,255,255,0.15)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); } },
      warps: [],
      objects: [{ x: 3, y: 2, use: async () => { await say(TB.flag("HOL_SEAL_3") ? "(The table for forty. Crumbs, candle wax and someone's knitting. It's a drrreadful mess. The Countess adores it.)" : "(A table set for forty. Forty chairs. Forty spoons. Dust on all but one.)"); } }],
      npcs: [
        { id: "cn_vesper", x: 8, y: 1, look: L.vesper, dir: "down", cond: () => !(TB.flag("HOL_M05_START") && !TB.flag("HOL_M05_DONE")), talk: () => TB.HOL3.vesper() },
        { id: "cn_greaves", x: 6, y: 10, look: L.greaves, dir: "right", talk: () => TB.HOL3.greaves() },
        ...[["cn_ashby", "GHOSTLY GUEST LORD ASHBY", 3], ["cn_marguerite", "COOK MARGUERITE", 5], ["cn_hobbes", "UNDER-BUTLER HOBBES", 7]].map(([id, name, y], i) => gauntlet({ id, x: 8, y, look: [L.elder, L.chef, L.greaves][i], dir: "down",
          trainer: { id, name, sight: 0, team: () => [[raw("Keenwisp", 88), raw("Wailette", 88), raw("Dirgeveil", 89)], [raw("Spoutling", 87), raw("Gutterwing", 87), raw("Glowmoth", 88)], [raw("Wampkit", 87), raw("Pinewing", 87), raw("Lupling", 88)]][i],
            intro: [["Lord Ashby. I came to dinner in 1841. Lovely soup. I simply never left.", "Dance with me first, then. Battle-dance."], ["Cook Marguerite. Thirty years of soup for one. Tonight, soup for forty!", "But first, a battle. Ze kitchen demands it."], ["Hobbes, under-butler. Mr. Greaves is the butler. I am under him. Literally, on the stairs.", "The Countess is expecting you. Through me, if you please."]][i],
            winLines: [["Magnificent. I shall tell everyone. Everyone is dead. I shall tell them anyway."], ["Bravo! You have earned extra croutons."], ["Very good, sir or madam. I shall announce you."]][i], prize: 2800 } }, () => TB.HOL3.fangReady())),
      ],
    } });
  const hall = TB.MAPS.hol_castle;
  hall.warps.push(
    { x: 1, y: 10, to: "hol_crypt", tx: 1, ty: 2, dir: "down", cond: () => TB.flag("HOL_M05_START"), blockedText: ["(A heavy iron door, locked. 'CRYPTS.' Greaves keeps the key.)"] },
    { x: 15, y: 10, to: "hol_tower1", tx: 5, ty: 7, dir: "up", cond: () => TB.flag("HOL_M05_DONE"), blockedText: ["(A spiral stair up to the Stormtower. A chain across it: 'LAB CLOSED. NO POWER.')"] },
  );
  hall.warps[0].x = 8; hall.warps[0].y = 11;

  // ---------- the crypts and the Lantern Vault (dark) ----------
  (function () {
    const W = 22, H = 14;
    const g = G(W, H, "|");
    rect(g, 1, 1, 20, 12, "F");
    rect(g, 1, 4, 16, 4, "|"); rect(g, 5, 8, 20, 8, "|"); rect(g, 4, 1, 4, 3, "|"); rect(g, 12, 9, 12, 11, "|");
    put(g, 20, 1, "c");
    TB.MAPS.hol_crypt = {
      name: "The Crypts of Castle Nocturne", indoor: true, tiles: strs(g), realm: "Hollowmere", battleBg: "night", floor: "#3a3a42", floor2: "#32323a", wall: "#5a5a62", carpet: "#2a2a3a",
      overlay: FOG(1, true),
      warps: [{ x: 1, y: 1, to: "hol_castle", tx: 2, ty: 10, dir: "up" }, { x: 20, y: 12, to: "hol_vault", tx: 6, ty: 8, dir: "down" }],
      objects: [{ x: 20, y: 1, use: async () => { await say("(A floodlight bolted to the old stone, still in its box. 'HALL C. DO NOT LET THESE GO OUT.' underlined eight times.)"); } }],
      npcs: [
        tr({ id: "cr_gruntj", x: 10, y: 2, look: L.grunt, dir: "left", cond: () => !TB.flag("HOL_M05_DONE"), trainer: { id: "cr_gruntj", name: "REDACTOR GRUNT J", sight: 3, team: () => [raw("Pinewing", 89), raw("Glowmoth", 89), raw("Leedsfiend", 89)],
          intro: ["Spooky castle? More like... well-lit castle. Ha! I've been saving that one."], winLines: ["I have more jokes. They're all about lighting. Never mind."], prize: 2200 } }),
        tr({ id: "cr_gruntk", x: 15, y: 10, look: L.grunt, dir: "left", cond: () => !TB.flag("HOL_M05_DONE"), trainer: { id: "cr_gruntk", name: "REDACTOR GRUNT K", sight: 3, team: () => [raw("Boltneck", 89), raw("Spinechupa", 89), raw("Patchlem", 90)],
          intro: ["The Admin said this'd be easy. He also said 'do NOT let the lights go out.' Like, eight times."], winLines: ["Please don't tell him the lights in Hall C flickered. He'd lose it."], prize: 2200 } }),
      ],
      onEnter: async () => { TB.banner("The Crypts"); },
    };
  })();
  (function () {
    const W = 13, H = 10;
    const g = G(W, H, "|");
    rect(g, 1, 1, 11, 8, "F"); put(g, 6, 9, "c"); put(g, 6, 3, "Y");
    TB.MAPS.hol_vault = {
      name: "The Lantern Vault", indoor: true, tiles: strs(g), realm: "Hollowmere", battleBg: "night", floor: "#2a2a38", floor2: "#24243a", wall: "#4a4a5a", carpet: "#2a2a5a",
      overlay: (cx, cy, t) => { ctx.fillStyle = TB.flag("HOL_M05_DONE") && !TB.flag("HOL_SHARD") ? "rgba(120,120,128,0.18)" : "rgba(6,8,20,0.45)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); },
      warps: [{ x: 6, y: 9, to: "hol_crypt", tx: 20, ty: 11, dir: "down" }],
      objects: [{ x: 6, y: 3, draw: (px, py, t) => drawVaultLantern(px, py, t), use: () => TB.HOL3.lanternVault() }],
      npcs: [{ id: "lv_shush", x: 6, y: 4, look: L.shush, dir: "down", cond: () => !TB.flag("HOL_M05_DONE"), talk: () => TB.HOL3.vault() }],
      onEnter: async () => { TB.banner("The Lantern Vault"); },
    };
  })();

  // ---------- the Stormtower: three floors to power up, then the Castle Lab ----------
  function towerFloor(id, f) {
    const W = 11, H = 9;
    const g = G(W, H, "F");
    rect(g, 0, 0, W - 1, 0, "W"); rect(g, 0, 0, 0, H - 1, "W"); rect(g, W - 1, 0, W - 1, H - 1, "W"); rect(g, 0, H - 1, W - 1, H - 1, "W");
    rect(g, 1, 3, 7, 3, "K"); put(g, 2, 1, "Y"); put(g, 5, 8, "c");
    const gid = ["st_fritz", "st_voltaire", "st_igor"][f];
    const down = f === 0 ? { to: "hol_graven", tx: 23, ty: 7 } : { to: "hol_tower" + f, tx: 8, ty: 2 };
    TB.MAPS[id] = {
      name: "The Stormtower, Floor " + (f + 1), indoor: true, tiles: strs(g), realm: "Hollowmere", battleBg: "night", floor: "#4a4a5a", floor2: "#42424e", wall: "#6a6a7a", carpet: "#3a3a5a",
      overlay: (cx, cy, t) => { if (!(S().holTower || {})[f]) { ctx.fillStyle = "rgba(6,8,20,0.5)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); } },
      warps: [Object.assign({ x: 5, y: 8, dir: "down" }, down),
        { x: 9, y: 1, to: f < 2 ? "hol_tower" + (f + 2) : "hol_lab", tx: f < 2 ? 5 : 6, ty: f < 2 ? 7 : 8, dir: "up", cond: () => (S().holTower || {})[f] && beat(gid), blockedText: [(S().holTower || {})[f] ? "(Galvani's assistant is standing on the stairs.)" : "(The stairs up are dark and the lift is dead. Get this floor's power back on first.)"] }],
      objects: [{ x: 2, y: 1, draw: (px, py, t) => drawCoil(px, py, t, (S().holTower || {})[f]), use: () => TB.HOL3.coil(f) }],
      npcs: [
        { id: "st_bolt" + f, x: 3, y: 1, look: {}, drawFn: (px, py, t) => drawBoltneck(px, py, t), dir: "down", cond: () => !TB.flag("HOL_BOLT_" + f), talk: () => TB.HOL3.boltneck(f) },
        Object.assign(tr({ id: gid, x: 9, y: 2, look: [L.student, L.challenger2, L.greaves][f], dir: "left",
          trainer: { id: gid, name: ["LAB ASSISTANT FRITZ", "ELECTRICIAN VOLTAIRE", "ASSISTANT IGOR (YES, THAT ONE)"][f], sight: 0,
            team: () => [[raw("Stitchit", 88), raw("Rumblet", 88), raw("Rivetle", 89)], [raw("Sparkcroak", 88), raw("Fizzgrem", 88), raw("Thundram", 89)], [raw("Patchlem", 89), raw("Wrenchgrem", 89), raw("Reanimator", 89)]][f],
            intro: [["Fritz! Lab assistant! I hold the clipboard. Sometimes the clipboard holds me. Battle!"], ["Voltaire. Electrician. I rewired this whole floor with a fork. Don't tell Galvani."], ["Igor. Yes, that one. Yes, I've heard it. 'Yes, master.' I'm her assistant, not her minion.", "I've got a union now. Battle."]][f],
            winLines: [["Sparks! She'd say sparks. I'm saying ow."], ["Short circuit. That's me. I shorted."], ["Very good. 'It's alive,' et cetera. Go on up."]][f], prize: 2900 } }),
        { x: () => (beat(gid) ? 8 : 9) }),
      ],
      onEnter: async () => { TB.banner("The Stormtower, Floor " + (f + 1)); },
    };
  }
  towerFloor("hol_tower1", 0); towerFloor("hol_tower2", 1); towerFloor("hol_tower3", 2);
  for (const f of [0, 1, 2]) { const n = TB.MAPS["hol_tower" + (f + 1)].npcs[1]; const talk = n.talk; n.talk = async (me) => { if (!beat(n.trainer.id) && !(S().holTower || {})[f]) { await say(n.trainer.name, "Power first! Nobody battles in the dark. Doctor's orders. She's a doctor of sparks."); return; } return talk(me); }; }
  (function () {
    const W = 13, H = 10;
    const g = G(W, H, "F");
    rect(g, 0, 0, W - 1, 0, "W"); rect(g, 0, 0, 0, H - 1, "W"); rect(g, W - 1, 0, W - 1, H - 1, "W"); rect(g, 0, H - 1, W - 1, H - 1, "W");
    rect(g, 1, 1, 3, 2, "K"); rect(g, 9, 1, 11, 2, "K"); put(g, 6, 9, "c"); put(g, 9, 5, "T");
    TB.MAPS.hol_lab = {
      name: "The Castle Lab", indoor: true, tiles: strs(g), realm: "Hollowmere", battleBg: "night", floor: "#5a5a6a", floor2: "#52525e", wall: "#7a7a8a", carpet: "#3a3a5a",
      warps: [{ x: 6, y: 9, to: "hol_tower3", tx: 8, ty: 2, dir: "down" }],
      objects: [
        { x: 6, y: 1, draw: (px, py, t) => drawCoil(px, py, t, true), use: async () => { await say("(BERTHA, the big coil, hums like a happy cat. A sign: DON'T TOUCH BERTHA. Under it: 'SHE BITES. LOVINGLY.')"); } },
        { x: 9, y: 5, use: async () => { await say("(Under a sheet, a little stitched-together Stitchit is fast asleep. A tag on its foot: BUTTON. It's warm.)"); } },
      ],
      npcs: [{ id: "lb_galvani", x: 6, y: 3, look: L.galvani, dir: "down", talk: () => TB.HOL3.galvani() }],
      onEnter: async () => { TB.banner("The Castle Lab"); },
    };
  })();

  // ======================================================================
  //  THE STORY
  // ======================================================================
  TB.HOL3 = {
    // ---------- HOL-M04 part 1: Sage on the Silver Bridge ----------
    async sageBridge() {
      await TB.moment("SP-HOL-11");
      await say("(Dusk. The Silver Bridge, tall and old, with lamps along its rails. Red moth-eyes blink in the girders.)");
      await say("(Someone in a purple hoodie is leaning over the rail, holding a camera upside down.)");
      TB.moment(null);
      await sage("{PLAYER}! Plot twist! Fancy meeting you on the creepiest bridge in six Realms.");
      await sage("I've been trying to photograph the moth guy for an HOUR. Look. I got... sky. I got my own ear.");
      await sage("Whatever. Cameras are for people with patience. I've got " + rivalName() + ".");
      if (TB.flag("INTERLUDE_2_DONE")) await sage("Partners, right? Partners still battle. It's, like, in the contract.");
      else await sage("Bet you can't beat me on a bridge. Bridges are my thing now. I decided just now.");
      const team = [raw("Glowmoth", 88), raw("Fledgedge", 88), raw("Spinechupa", 88), mon(rivalName(), 89)];
      const r = await TB.battle({ bg: "night", trainer: { name: "SAGE", look: L.sage, team, lastLine: rivalName() + "! Bridge power!",
        winLines: ["Ugh! Fine! You're good. You're annoyingly good. Write that in your Lorebook."], loseLines: ["Ha! The bridge has spoken! ...Heal up. I'm not a monster. Those live in the woods."], prize: 6000 } });
      TB.healParty();
      if (r !== "win") return;
      await sage("Hey. Real talk. I saw grey hoodies hauling floodlights into the Pine Barrens. South of here.");
      await sage("There's a 'weather station' out there. In quotes. Big quotes. Suspicious quotes.");
      await sage("I'd check it out with you, but I promised a Gravenhollow kid I'd find her lost cape. Long story. Go!");
      await say("(Sage jogs off. A Mothlet flutters after them, and they shriek. Then laugh.)");
      TB.setFlag("HOL_SAGE_BRIDGE");
      TB.save();
    },
    // ---------- HOL-M04 part 2: the "Weather Station" ----------
    async station() {
      if (!beat("ws_grunth") || !beat("ws_grunti")) { await say("(A tall figure in a trench coat, at the far end, back to the door. Two grunts stand between you.)"); return; }
      await TB.moment("SP-HOL-12");
      await say("(The last room. A big table with a map of Castle Nocturne. A blueprint pinned to it.)");
      await say("(Shush stands with his back to the door. Every flashlight on his coat is already on.)");
      TB.moment(null);
      await shush("You found the weather station. That's classified.");
      await shush("The forecast is this: by the next new moon, Hollowmere gets its first sunrise that never ends.");
      await shush("Floodlights on every hill. Under every bridge. In every closet.");
      await shush("And under Castle Nocturne, in a lantern that never quite lights the room... the Mystery Taleshard.");
      await shush("Once I take it, there are no more mysteries. Only answers. Only light.");
      const p = await choose(["Hollowmere would fade without it!", "Are you scared of something?"]);
      if (p === 0) await shush("Fade? It would be CLEAR. You can't fear what you understand.");
      else { await say("(He pauses. A flashlight flickers. He taps it, fast, until it's steady.)"); await shush("...That's classified."); }
      await shush("The Editor gave me this job. Every time I talked, he said 'Hush.' So, Shush. It stuck.");
      await shush("He gets a funny look when he says 'hush.' Like it's someone else's name.");
      if (TB.flag("EDMUND_KNOWN")) {
        const q = await choose(["Edmund had an Echo named Hush.", "(Say nothing.)"]);
        if (q === 0) await shush("...He never told me that. Nobody tells me anything. That's the job.");
      }
      await shush("Never mind. Nothing to see here.");
      const team = [raw("Glowmoth", 88), raw("Spinechupa", 88), raw("Pinewing", 89), raw("Boltneck", 89)];
      const r = await TB.battle({ bg: "night", trainer: { name: "ADMIN SHUSH", look: L.shush, team, winLines: ["Fine. Fine! Keep the blueprint. It's not like you can stop the sun."], loseLines: ["Lights out for you. I mean, lights ON. Always on."], prize: 6000 } });
      if (r !== "win") { if (r === "lose") await K.lose("hol_shush2", team, "Admin Shush"); return; }
      await say("(He backs out the emergency door, still facing the room's one dark corner as he goes.)");
      TB.give("blueprint", 1); S().coins += 1500;
      await notice("Got the Operation Daylight Blueprint and 1,500 coins!");
      await say("(The blueprint shows Castle Nocturne, in Gravenhollow on the north crag. The ferry at Morrowby should take you now.)");
      TB.setFlag("HOL_M04_DONE");
      TB.save();
    },
    // ---------- HOL-S05: the Thirteenth Kid ----------
    async larkin() {
      if (TB.flag("HOL_S05_DONE")) { await say("MA LARKIN", "One, two... twelve, THIRTEEN! Still all here. I count twice a night now. Just to hear it."); return; }
      if (!TB.flag("HOL_LARKIN_ON")) {
        TB.setFlag("HOL_LARKIN_ON");
        await say("MA LARKIN", "One, two, three... eleven, twelve. And... no Thirteen. Where's Thirteen?");
        await say("MA LARKIN", "Our Hoofkit. Little hooves, little wings. Ran off when the floodlights scared her.");
        await say("MA LARKIN", "She's out in the scrub somewhere, west of the house. Too scared to battle. A good photo might calm her down. She likes being looked at properly.");
        return;
      }
      await say("MA LARKIN", "Still no Thirteen. West, in the scrub. Follow the little scorch marks.");
    },
    async thirteen() {
      await say("(A small, trembling shadow with little wings, hiding in the scrub. Thirteen.)");
      const ok = await TB.HOL_LENS({ name: "Thirteen, very scared", need: 3 });
      if (!ok) { await say("(She skitters further into the scrub. Still close. Try again, slow and steady.)"); return; }
      await say("(Click! On the third photo, she blinks, bleats, and bolts... straight home to Thirteen Pines.)");
      TB.setFlag("HOL_S05_DONE");
      await say("MA LARKIN", "(from the house) One, two... twelve, THIRTEEN! All here! Thank you, Echoweaver!");
      await say("MA LARKIN", "Here's a tip from a mother of thirteen. A Pinewing out here after dark grows into a real screecher.");
      await say("MA LARKIN", "And a Leedsfiend that wins thirteen battles in a row? Lucky thirteen. Take this bell. It rings at thirteen straight.");
      TB.give("streakbell", 1); TB.give("gildedink", 3); await notice("Got the Streak Bell and 3 Gilded Inks!");
      if (TB.flag("HOL_VESPER_MET")) { await say("MA LARKIN", "Soup for the Countess? Take some of my garlic. Keeps away nothing at all. Tastes wonderful."); TB.give("wildgarlic", 1); await notice("Got Barrens Garlic!"); }
      TB.save();
    },
    // ---------- HOL-S08: Mabel's scarf ----------
    async mabel() {
      if (TB.flag("HOL_SCARF_GIVEN")) {
        await say("MABEL", "He wore it! Mark my words, that's the best thing that's happened on this bridge in fifty years.");
        if (TB.flag("HOL_VESPER_MET") && !S().bag.rivercress && !TB.flag("HOL_SOUP_DONE")) { await say("MABEL", "Soup for the Countess? Take my river cress. Picked fresh under the bridge. Mark my words, she'll love it."); TB.give("rivercress", 1); await notice("Got River Cress!"); }
        return;
      }
      if (!TB.flag("HOL_M04_DONE")) { await say("MABEL", "Fifty years in this toll booth. There's no toll. I just like the booth. Mark my words, it's a good booth."); return; }
      if (!S().bag.knitscarf) {
        await say("MABEL", "Every night, mark my words, a tall fellow with red eyes stands on the middle span.");
        await say("MABEL", "Never says a thing. Just watches the river. Fifty years. I've knit him a scarf.");
        await say("MABEL", "I'm too shy to give it to him. Would you?");
        TB.give("knitscarf", 1); await notice("Got the Knitted Scarf!"); return;
      }
      await say("MABEL", "The middle span, dear. He's shy. Take his picture, slow and kind. Then the scarf.");
    },
    async scarf() {
      await say("(The middle of the Silver Bridge. Fog. A tall shadow with red eyes.)");
      const ok = await TB.HOL_LENS({ name: "A tall shadow with red eyes", need: 3 });
      if (!ok) { await say("(The shadow ducks into the girders. It peeks back out. It's waiting.)"); return; }
      await say("(Click! It's a Pleasantwing, too shy to fight. You hold out the scarf. It takes it, very gently, and wraps it around its neck.)");
      S().bag.knitscarf = 0; TB.setFlag("HOL_SCARF_GIVEN"); TB.setFlag("HOL_S08_DONE");
      TB.give("gildedink", 3); TB.give("mothdust", 3);
      await notice("Got 3 Gilded Inks and 3 Moth Dusts! (Mabel will want to know.)");
    },

    // ---------- HOL-C3: Countess Vesper ----------
    fangList() {
      const soup = (S().bag.cragtomato ? 1 : 0) + (S().bag.wildgarlic ? 1 : 0) + (S().bag.rivercress ? 1 : 0);
      return [
        { name: "Find the 'weather station' (HOL-M04)", how: "The Pine Barrens, south of the Silver Bridge", now: TB.flag("HOL_M04_DONE") ? 1 : 0, need: 1 },
        { name: "Beat the Gloaming Gorge trainers", how: "Cass, Millie and Bart, on the gorge road", now: GORGE.filter(beat).length, need: GORGE.length },
        { name: "Deliver three Castle Invitations", how: "Baker Hilde, Old Tom and little Odile, in Gravenhollow", now: Object.keys(S().holInvite || {}).length, need: 3 },
        { name: "Three soup ingredients", how: "Hilde's garden (Gravenhollow), Ma Larkin (Pine Barrens), Mabel (Silver Bridge)", now: TB.flag("HOL_SOUP_DONE") ? 3 : soup, need: 3 },
      ];
    },
    fangReady() { return TB.flag("HOL_VESPER_MET") && this.fangList().every(K.done); },
    async greaves() {
      if (TB.flag("HOL_M05_START") && !TB.flag("HOL_M05_DONE")) {
        await say("GREAVES", "(wearing three pairs of sunglasses) The Countess is... indisposed. The light. She has retired to the cellar with a cold flannel.");
        await say("GREAVES", "Men in grey went down to the crypts an hour ago. The stairs by the west wall. Please. The Lantern Vault.");
        return;
      }
      await say("GREAVES", TB.flag("HOL_SEAL_3") ? "The Countess has guests most nights now. I have had to learn forty names. It is the happiest I have ever been. You may not tell anyone." : "The Countess receives visitors at night. It is night. You may enter. Mind the bats. There are no bats. It sets the mood.");
    },
    async vesper() {
      if (TB.flag("HOL_SEAL_3")) {
        if (TB.HOL4 && TB.HOL4.vesperAfter) return TB.HOL4.vesperAfter();
        await vesper("Come back for my Masquerade one day, darling. Once the fog is safe. Every guest is welcome. Even the ones with wings.");
        return;
      }
      if (!TB.flag("HOL_VESPER_MET")) {
        TB.setFlag("HOL_VESPER_MET");
        await TB.moment("SP-HOL-13");
        await say("(A huge, dusty hall. A table set for forty. One bowl of soup at the far end.)");
        TB.moment(null);
        await vesper("A visitor! At last! Do come in, darling. Mind the cobwebs. They are decorative.");
        await vesper("I am Countess Vesper. And no, before you ask, I am not. Probably.");
        await vesper("You've come for my Seal. Of course you have. Nobody comes for the soup.");
        await vesper("The villagers think this castle is drrreadful. They whisper. They hurry past.");
        await vesper("I've set this table every night for thirty years. Forty chairs. Forty spoons.");
        await vesper("Oh, it's nothing. A Countess doesn't mind. A Countess simply... sips. Alone.");
        await say("(She sips. Loudly. Sadly.)");
        const p = await choose(["I'll bring your neighbors to dinner.", "Maybe just send invitations?"]);
        await vesper(p === 0 ? "You would? Darling. DARLING. Here, take these invitations." : "Invitations! Of course! You'll deliver them? You angel. Here.");
        TB.give("invitation", 3); await notice("Got 3 Castle Invitations!");
        await vesper("And if you're passing a garden, darling... Cook Marguerite needs three things for soup worthy of guests. Tomatoes, garlic, cress.");
        await vesper("My people will want to test you too, of course. They're terribly protective. It's sweet.");
        await say("(The Countess's list is in Menu > Journal.)");
        return;
      }
      const list = this.fangList();
      if (!list.every(K.done)) {
        await vesper("Not yet, darling. A table isn't full until it's full:");
        for (const c of list) await say((K.done(c) ? "✓ " : "○ ") + c.name + ": " + c.how + " (" + Math.min(c.now, c.need) + "/" + c.need + ")");
        return;
      }
      if (!TB.flag("HOL_SOUP_DONE")) { S().bag.cragtomato = 0; S().bag.wildgarlic = 0; S().bag.rivercress = 0; TB.setFlag("HOL_SOUP_DONE"); }
      if (!["cn_hobbes", "cn_marguerite", "cn_ashby"].every(beat)) { await vesper("My household would like a word first, darling. Hobbes, Marguerite and dear Lord Ashby. They're between us. Literally."); return; }
      if (!TB.flag("HOL_DINNER")) {
        TB.setFlag("HOL_DINNER");
        await TB.moment("SP-HOL-14");
        await say("(That night, the castle hall is full of chatter. Hilde passes bread. Odile wears her cape. Old Tom counts the stairs out loud.)");
        TB.moment(null);
        await vesper("Look at them, darling. Crumbs on my tablecloth. Laughter in my hall.");
        await vesper("It is the most drrreadful mess. I adore it.");
        await vesper("Now. You've given me a full table. Let me give you a full battle.");
      }
      const p = await choose(["Battle!", "Not yet."], "Battle Countess Vesper for the Fang Seal?");
      if (p !== 0) { await vesper("Don't sulk, darling. Have some soup. Come back when you're ready."); return; }
      await vesper("My Echoes are creatures of the night. Bring a candle, darling. You'll want one.");
      const team = [raw("Plesiosovran", 89), raw("Mothmaw", 89), raw("Barrenshade", 90), raw("Nightchupa", 90), raw("Infernohorn", 91)];
      const r = await TB.battle({ bg: "night", trainer: { name: "COUNTESS VESPER", look: L.vesper, team, lastLine: "Infernohorn, darling. Light them up. Drrreadfully.",
        winLines: ["Magnificent! You shine like a lantern in a crypt, darling."], loseLines: ["Don't sulk, darling. Have some soup. Then try again."], prize: 8100 } });
      if (r !== "win") { if (r === "lose") await K.lose("hol_vesper", team, "Countess Vesper"); return; }
      TB.setFlag("HOL_SEAL_3"); S().seals = (S().seals || 0) + 1;
      await TB.moment("SP-HOL-15", "flash");
      await notice("Got the Fang Seal!");
      TB.moment(null);
      await vesper("The Fang Seal. Your Echoes can light the darkest rooms now. Ironic, from me, I know. Even night-lovers like a nightlight.");
      await say("(Your Echoes already know Light from another Realm. The Seal still counts!)");
      TB.give("tomatosoup", 3); S().coins += 2000; await notice("Got 2,000 coins and 3 Tomato Soups!");
      await vesper("Come back for my Masquerade one day, darling. Once the fog is safe. Every guest is welcome. Even the ones with wings.");
      TB.save();
    },
    async invite(i) {
      const who = ["BAKER HILDE", "OLD TOM GRUBB", "LITTLE ODILE"][i];
      const d = S().holInvite = S().holInvite || {};
      if (d[i] || !S().bag.invitation) {
        const idle = [TB.flag("HOL_SEAL_3") ? "I'm at the castle every Tuesday now. I bring bread. She brings soup. We gossip about Greaves." : "Bread! Fresh bread! Nobody buys bread at night. I bake it anyway.",
          TB.flag("HOL_SEAL_3") ? "Two hundred and twelve stairs. Every one of them twisty. Best night of my life." : "Fifty years I've walked past that castle. Never been inside.",
          TB.flag("HOL_SEAL_3") ? "She IS a vampire. I'm almost sure. She let me wear her cape. I'm a vampire now too." : "Is the Countess a vampire? I hope she's a vampire. I'm wearing my cape."][i];
        await say(who, d[i] && !TB.flag("HOL_SEAL_3") ? ["Tonight? At the castle? I'm bringing bread. Lots of bread.", "Count me in. I'll count the stairs.", "I'm wearing my cape. I'm ALWAYS wearing my cape."][i] : idle);
        return;
      }
      d[i] = true; S().bag.invitation = Math.max(0, S().bag.invitation - 1);
      await say("(You hand over a Castle Invitation.)");
      await say(who, ["Dinner at the castle? At NIGHT? ...Will there be bread? I'll bring bread.", "I've walked past that castle every day for fifty years. Never been inside. Always wondered if the stairs are as twisty as they look. Count me in.", "Is she a vampire? I hope she's a vampire. I'm wearing my cape."][i]);
      await notice("Invitations delivered: " + Object.keys(d).length + " / 3");
    },

    // ---------- HOL-M05: Lights On at Castle Nocturne ----------
    async m05start() {
      TB.setFlag("HOL_M05_START");
      await TB.moment("SP-HOL-16");
      await say("(Night. But Gravenhollow is blazing white. Floodlights on every rooftop, aimed at the castle.)");
      await say("(Villagers squint. A Glowmoth bumps into a floodlight, confused.)");
      TB.moment(null);
      await say("BAKER HILDE", "It's midnight and I can see every crumb on my floor. It's horrible.");
      await say("LITTLE ODILE", "The Countess's castle looks like a supermarket. A SCARY supermarket.");
      await say("VESPER", "(faintly, from somewhere in the castle) Darling! Stop them! And bring me another flannel!");
      TB.save();
    },
    async vault() {
      await TB.moment("SP-HOL-17");
      await say("(A round stone room. In the middle, an old iron lantern. Inside it floats a dark blue crystal, with fog moving slowly inside.)");
      await say("(The lantern glows, but somehow the room stays shadowy. That's the point.)");
      await say("(Shush is reaching for it, flashlights blazing, hands shaking.)");
      TB.moment(null);
      await shush("Don't come closer. I'm in the middle of a very important explanation.");
      await shush("You feel it, right? This room. It WANTS to be dark. Even with nine flashlights.");
      await shush("That's the Taleshard. It keeps a little dark in every corner. On purpose. Well, not anymore.");
      const team = [raw("Glowmoth", 89), raw("Pinewing", 89), raw("Spinechupa", 90), raw("Boltneck", 90)];
      const r = await TB.battle({ bg: "night", trainer: { name: "ADMIN SHUSH", look: L.shush, team, winLines: ["You beat me. Doesn't matter. The battle was a distraction. Classified distraction."], loseLines: ["Lights on. Forever. Go home."], prize: 6500 } });
      if (r !== "win") { if (r === "lose") await K.lose("hol_shush3", team, "Admin Shush"); return; }
      await say("(A grunt, already behind the lantern, yanks the Taleshard free.)");
      await say("(The lantern goes out. And for once, the room isn't dark. It's just... plain. Grey. Ordinary.)");
      await shush("Yes! YES! Lights on! Forever!");
      await say("(He grabs the Taleshard and runs for a trapdoor in the floor. Below it, the sound of water.)");
      await shush("The deepest, most explainable place in Hollowmere! Nobody will find it there!");
      await say("(He jumps through. Splash. The grunts look at each other.)");
      await say("REDACTOR GRUNT J", "...Did he just jump into the loch? He's scared of the BATHTUB at night.");
      await say("REDACTOR GRUNT K", "He's gonna hate it down there. It's so dark.");
      TB.setFlag("HOL_M05_DONE"); TB.setFlag("HOL_SHARD_STOLEN");
      await TB.moment("SP-HOL-18");
      await say("(Outside, all over Hollowmere, the fog is thinning. Your Lorebook glows: a warning.)");
      await say("(On the loch shore, a wild Lochling flickers and turns into a blank white sketch labeled JUST A LOG.)");
      TB.moment(null);
      await say("VESPER", "(climbing out of the cellar, still in her flannel) The Mystery Taleshard. Gone.");
      await say("VESPER", "Without it, every story here gets an explanation. A boring one. Then the stories stop.");
      await say("VESPER", "And when the stories stop, darling, so do we.");
      await say("VESPER", "That trapdoor drops into the loch, all the way down. To Old Morrow. The town before the town.");
      await say("VESPER", "Get Professor Fogg's Dive Bell, in Morrowby. And take a light. Take every light you've got.");
      await say("VESPER", "Oh, and darling... the floodlights drained poor Dr. Galvani's tower. She'll want help. She always wants help.");
      TB.save();
    },
    async lanternVault() {
      if (TB.flag("HOL_SHARD") && TB.HOL4 && TB.HOL4.vaultLantern) return TB.HOL4.vaultLantern();
      if (TB.flag("HOL_M05_DONE") && !TB.flag("HOL_SHARD")) { await say("(The old iron lantern, cold and empty. The room is plain and grey and ordinary. It feels wrong.)"); return; }
      await say("(An old iron lantern. A dark blue crystal floats inside, fog swirling slowly.)");
    },
    async lantern(i) {
      const d = S().holLant = S().holLant || {};
      if (!TB.flag("HOL_M05_START")) { await say("(A crooked iron street lantern. It burns low and orange.)"); return; }
      if (!TB.flag("HOL_M05_DONE")) { await say("(The grunts smashed this lantern to bolt a floodlight above it.)"); return; }
      if (d[i]) { await say("(Burning low and orange again. Much better.)"); return; }
      if (!TB.flag("HOL_HUGO_ON")) { await say("(A smashed street lantern. Old Hugo, the lampwright, might have spare glass.)"); return; }
      d[i] = true;
      await say("(You fit Hugo's new glass and light the wick" + (S().bag.nightlantern ? " from the Night Lantern" : "") + ". The lantern glows low and orange. " + Object.keys(d).length + " of 4.)");
    },
    async hugo() {
      const n = Object.keys(S().holLant || {}).length;
      if (!TB.flag("HOL_M05_DONE")) { await say("LAMPWRIGHT HUGO", TB.flag("HOL_M05_START") ? "Floodlights! On MY lanterns! I'll have words. Quiet, crooked words." : "Four lanterns in Gravenhollow, all crooked, all mine. Crooked's the style up here."); return; }
      if (!TB.flag("HOL_HUGO_ON")) { TB.setFlag("HOL_HUGO_ON"); await say("LAMPWRIGHT HUGO", "They smashed all four of my lanterns to bolt those floodlights up. Here's new glass. Light 'em for me? My hands shake."); return; }
      if (n < 4) { await say("LAMPWRIGHT HUGO", n + " of 4 lit. The crooked ones by the road, and one down by the ferry."); return; }
      if (!TB.flag("HOL_LANT_DONE")) { TB.setFlag("HOL_LANT_DONE"); S().coins += 1500; TB.give("hotcocoa", 3); await say("LAMPWRIGHT HUGO", "All four, low and orange. Proper Gravenhollow. Here. For your trouble."); await notice("Got 1,500 coins and 3 Hot Cocoas!"); return; }
      await say("LAMPWRIGHT HUGO", "Low and orange. That's how a lantern should be. Bright ones are rude.");
    },

    // ---------- the Stormtower and HOL-C4: Dr. Ada Galvani ----------
    async boltneck(f) {
      await say("(A wild Boltneck has wrapped itself around the coil, gulping up the last of the power. It crackles at you.)");
      const r = await TB.battle({ wild: raw("Boltneck", 88 + f), bg: "night" });
      if (r === "win" || r === "caught") { TB.setFlag("HOL_BOLT_" + f); await say("(The coil is free. The switch is right there.)"); }
      else if (r === "lose") await TB.whiteout();
    },
    async coil(f) {
      const d = S().holTower = S().holTower || {};
      if (d[f]) { await say("(The coil hums. This floor has power.)"); return; }
      if (!TB.flag("HOL_BOLT_" + f)) { await say("(The switch is under a crackling Boltneck. It won't let go.)"); return; }
      await say("(A big copper switch. It's stiff.)");
      const ok = await TB.HOL_LENS({ name: "THROW THE SWITCH at the top of the swing!", need: 2, zone: 0.24 });
      if (!ok) { await say("(The switch slips back. Give it another go.)"); return; }
      d[f] = true;
      await say("(CLUNK. The coil hums, the lights flicker on, and the lift creaks awake. Floor " + (f + 1) + " has power!)");
    },
    sparkList() {
      return [
        { name: "Chase the Taleshard thieves (HOL-M05)", how: "Castle Nocturne's crypts and the Lantern Vault", now: TB.flag("HOL_M05_DONE") ? 1 : 0, need: 1 },
        { name: "Power up the Stormtower", how: "Each floor: free the coil from its Boltneck, then throw the switch", now: Object.keys(S().holTower || {}).length, need: 3 },
        { name: "Gravenhollow's lanterns", how: "Lampwright Hugo, by the castle road", now: Object.keys(S().holLant || {}).length, need: 4 },
        { name: "Galvani's assistants", how: "Fritz, Voltaire and Igor, one on each floor's stairs", now: ["st_fritz", "st_voltaire", "st_igor"].filter(beat).length, need: 3 },
      ];
    },
    async galvani() {
      if (TB.flag("HOL_SEAL_4")) {
        await galvani("Quick lab notes, since you're here. Stitchit Ascends in a thunderstorm. Patchlem needs a Lightning Rod.");
        await galvani("And a Reanimator that levels up right here, in my Castle Lab? Big things. Big, sparky things.");
        return;
      }
      const list = this.sparkList();
      if (!list.every(K.done)) {
        await galvani("Don't touch that. Or that. That one you can touch. No! Not that one!");
        await galvani("Hypothesis: we're not done yet. Data:");
        for (const c of list) await say((K.done(c) ? "✓ " : "○ ") + c.name + ": " + c.how + " (" + Math.min(c.now, c.need) + "/" + c.need + ")");
        return;
      }
      if (!TB.flag("HOL_GALV_MET")) {
        TB.setFlag("HOL_GALV_MET");
        await TB.moment("SP-HOL-21");
        await galvani("Dr. Ada Galvani. I fix Echoes. Patch 'em, stitch 'em, give 'em a jump-start.");
        await galvani("And you got my whole tower humming! She lives! The lab lives! I'm sorry I ever doubted you, Bertha.");
        await galvani("Bertha's the big coil. We've been through a lot.");
        TB.moment(null);
        await galvani("And look. Little Button's warm again. Found her in a ditch after a storm.");
        await galvani("People think stitched-up Echoes are scary. They're not. They're just held together with love.");
        await galvani("Same as the rest of us, really. Okay! Enough feelings! Science battle!");
      }
      const p = await choose(["Battle!", "Not yet."], "Battle Dr. Galvani for the Spark Seal?");
      if (p !== 0) { await galvani("Failure to start is just data with a bad haircut. Come back!"); return; }
      const team = [raw("Armorantle", 90), raw("Spindash", 90), raw("Stormhorn", 91), raw("Patchlem", 91), raw("Prometheon", 92)];
      const r = await TB.battle({ bg: "night", trainer: { name: "DR. ADA GALVANI", look: L.galvani, team, lastLine: "Prometheon! Sparks, people! SPARKS!",
        winLines: ["Hypothesis: you are a lightning rod for talent. Result: CONFIRMED."], loseLines: ["Don't worry! Failure is just data with a bad haircut. Try again!"], prize: 8400 } });
      if (r !== "win") { if (r === "lose") await K.lose("hol_galvani", team, "Dr. Ada Galvani"); return; }
      TB.setFlag("HOL_SEAL_4"); S().seals = (S().seals || 0) + 1;
      await notice("Got the Spark Seal!");
      await galvani("The Spark Seal. Your Echoes can scale cliffs now. Like a lab assistant up a tower.");
      await say("(Your Echoes already know Climb from another Realm. The Seal still counts! The north trail past Lamplight Lane is open now.)");
      S().coins += 2000; await notice("Got 2,000 coins!");
      await galvani("Stitchit Ascends in a thunderstorm. Check my barometer. And a Reanimator that levels up here, in my lab? Big, sparky things.");
      TB.save();
    },

    journalRows() {
      const rows = [];
      if (TB.flag("HOL_SEAL_2") && !TB.flag("HOL_M04_DONE")) rows.push({ label: "○ The 'Weather Station'", sub: !TB.flag("HOL_SAGE_BRIDGE") ? "Gloaming Gorge, south of Morrowby: cross the Silver Bridge" : "The Pine Barrens, south of the bridge" });
      if (TB.flag("HOL_M04_DONE") && !TB.flag("HOL_SEAL_3")) {
        rows.push({ label: "Countess Vesper (Fang Seal)", sub: TB.flag("HOL_VESPER_MET") ? "Castle Nocturne, Gravenhollow (ferry from Morrowby)" : "Castle Nocturne, Gravenhollow: take the ferry from Morrowby", dim: true });
        if (TB.flag("HOL_VESPER_MET")) rows.push(...K.rows(this.fangList()));
        rows.push({ label: (["cn_hobbes", "cn_marguerite", "cn_ashby"].every(beat) ? "✓ " : "○ ") + "The Countess's household", sub: "Hobbes, Marguerite and Lord Ashby, in the great hall", right: ["cn_hobbes", "cn_marguerite", "cn_ashby"].filter(beat).length + " / 3" });
      }
      if (TB.flag("HOL_SEAL_3") && !TB.flag("HOL_M05_DONE")) rows.push({ label: "○ Lights on at Castle Nocturne", sub: "Gravenhollow: the crypts, then the Lantern Vault" });
      if (TB.flag("HOL_M05_DONE") && !TB.flag("HOL_SEAL_4")) { rows.push({ label: "Dr. Ada Galvani (Spark Seal)", sub: "The Castle Lab, top of the Stormtower", dim: true }); rows.push(...K.rows(this.sparkList())); }
      if (TB.flag("HOL_LARKIN_ON") && !TB.flag("HOL_S05_DONE")) rows.push({ label: "○ The Thirteenth Kid", sub: "Ma Larkin's Hoofkit, hiding in the scrub west of Thirteen Pines" });
      if (S().bag.knitscarf && !TB.flag("HOL_SCARF_GIVEN")) rows.push({ label: "○ Ghost on the Silver Bridge", sub: "Mabel's scarf, for the tall fellow on the middle span" });
      return rows;
    },
  };
  TB.HOL_JOURNAL.push(() => TB.HOL3.journalRows());
})(window.TB);

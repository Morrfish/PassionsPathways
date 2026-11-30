// Taleborn: Respawn Reach part 2 (owner 2026-11-30: "Can we go ahead and just build the remainder of the game?").
// Turbo Loop (RES-M04 "The Rigged Grand Prix", the first Admin Undo battle, RES-C1 Speedrunner Zip and the
// Split Seal), Blockton and the Deep Mine (RES-C2 Builder Bex and the Block Seal).
// Story source: story/06_RESPAWN_REACH.md (RES-M04, RES-C1, RES-C2, RES-N lines, and "Realm layout" at the end).
// Seal work follows the layout rule: required tasks, then a gauntlet of the Master's people, then the Master.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, T = 64;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const RK = TB.RES_KIT;
  const K = RK.K, PIX = RK.PIX, ring = RK.ring;
  const { mon, raw, G, rect, put, strs, beat, tr, room, door, out, inn } = K;
  const L = TB.LOOKS;
  Object.assign(L, {
    vox: { shirt: "#e04848", hair: "#f2c232", pants: "#2a2a3a", hat: "#ffffff" },
    zip: { shirt: "#3ad0d0", hair: "#ff8f3a", hat: "#2a2a3a", pants: "#2a2a3a" },
    teddy: { shirt: "#f2c232", hair: "#6a3a1a", hat: "#e04848", pants: "#3a5ad0" },
    racer: { shirt: "#ffffff", hair: "#2a1a10", hat: "#e04848", pants: "#e04848" },
    mechanic: { shirt: "#3a5ad0", hair: "#2a2a2a", pants: "#3a5ad0", apron: "#5a5a66" },
    bex: { shirt: "#e0b03a", hair: "#8a3a1a", hat: "#f2c232", pants: "#5a4a3a" },
    builder: { shirt: "#ff8f3a", hair: "#4a3a2a", hat: "#f2c232", pants: "#3a3a5a" },
    miner: { shirt: "#6a5a48", hair: "#2a2a2a", hat: "#f2c232", pants: "#3a3a3a" },
  });
  Object.assign(TB.ITEMS, {
    stoneore: { name: "Stone Ore", desc: "Grey and square. From the Deep Mine's first floor. Builder Bex wants one of each kind.", key: true, price: 0 },
    ironore: { name: "Iron Ore", desc: "Heavy, square and speckled. From the Deep Mine's second floor.", key: true, price: 0 },
    glowore: { name: "Glow Ore", desc: "Square and softly shining. From the Deep Mine's third floor, by the decorative lava.", key: true, price: 0 },
    oreblock: { name: "Ore Block", desc: "A perfect cube of ore. Builder Bex counts them. A Cubolem with 64 of them gets ideas.", key: true, price: 0 },
  });
  function rivalMon(lv) { const st = S().rivalStarter && TB.CREATURES[S().rivalStarter] ? TB.CREATURES[S().rivalStarter].name : "Capup"; return mon(st, lv); }
  const tips = (t) => say("TIPS", t);
  const vox = (t) => say("ANNOUNCER VOX", t);
  const zip = (t) => say("SPEEDRUNNER ZIP", t);
  const bex = (t) => say("BUILDER BEX", t);
  const sealCount = () => [1, 2, 3, 4].filter((i) => TB.flag("RES_SEAL_" + i)).length;

  // ---------- drawing ----------
  function drawPad(px, py, t) {
    const a = 0.5 + 0.5 * Math.sin(t * 6);
    ctx.fillStyle = "rgba(255,210,60," + (0.5 + a * 0.4) + ")";
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(px + 10 + i * 16, py + 14); ctx.lineTo(px + 22 + i * 16, py + 32); ctx.lineTo(px + 10 + i * 16, py + 50); ctx.lineTo(px + 16 + i * 16, py + 32); ctx.closePath(); ctx.fill(); }
  }
  function drawFlag(px, py) {
    for (let r = 0; r < 2; r++) for (let c = 0; c < 8; c++) { ctx.fillStyle = (r + c) % 2 ? "#1a1a1a" : "#ffffff"; ctx.fillRect(px + c * 8, py + 24 + r * 8, 8, 8); }
  }
  function drawTire(px, py, t) {
    const y = py - 14 + Math.sin(t * 2) * 4;
    ctx.fillStyle = "#2a2a2a"; ctx.beginPath(); ctx.arc(px + 32, y + 30, 26, 0, 7); ctx.fill();
    ctx.fillStyle = "#f2c232"; ctx.beginPath(); ctx.arc(px + 32, y + 30, 14, 0, 7); ctx.fill();
  }
  function drawOre(px, py, t, kind, taken) {
    if (taken) { ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.fillRect(px + 14, py + 14, 36, 36); return; }
    const c = { 1: ["#b8b8c0", "#7a7a86"], 2: ["#d8a07a", "#8a5a3a"], 3: ["#9affe0", "#2ac0a0"] }[kind];
    TB.rr(px + 10, py + 10, 44, 44, 4, c[0], c[1], 4);
    ctx.fillStyle = c[1]; ctx.fillRect(px + 18, py + 18, 8, 8); ctx.fillRect(px + 36, py + 32, 8, 8);
    if (kind === 3) { ctx.fillStyle = "rgba(154,255,224," + (0.2 + 0.2 * Math.sin(t * 4)) + ")"; ctx.beginPath(); ctx.arc(px + 32, py + 32, 34, 0, 7); ctx.fill(); }
  }
  function drawMineDoor(px, py) {
    ctx.fillStyle = "#3a2a20"; ctx.fillRect(px - 8, py - 20, T + 16, T + 20);
    ctx.fillStyle = "#0e0a08"; ctx.beginPath(); ctx.moveTo(px + 4, py + T); ctx.lineTo(px + 4, py + 10); ctx.quadraticCurveTo(px + 32, py - 14, px + 60, py + 10); ctx.lineTo(px + 60, py + T); ctx.fill();
    TB.text("DEEP MINE", px + 32, py - 18, 18, "#f2c232", "center", 900);
  }
  // Bex's castle: half sketch until the Block Seal, then a tower for every Seal you hold anywhere
  function drawCastle(px, py) {
    const towers = Math.min(6, Math.floor((S().seals || 0) / 4)), fixed = TB.flag("RES_SEAL_2");
    const W = 5 * T, H = 4 * T;
    for (let c = 0; c < 10; c++) for (let r = 0; r < 8; r++) {
      const sketch = !fixed && c >= 5 && !(TB.flag("RES_BEX_ORE") && c === 5 && r > 4);
      ctx.fillStyle = sketch ? "#ffffff" : ["#b8b0a0", "#a8a090", "#c8c0b0"][(c + r * 3) % 3];
      ctx.fillRect(px + c * 32, py + r * 32, 31, 31);
      if (sketch) { ctx.strokeStyle = "#b0b0b8"; ctx.lineWidth = 1; ctx.setLineDash([4, 3]); ctx.strokeRect(px + c * 32 + 1, py + r * 32 + 1, 29, 29); ctx.setLineDash([]); }
    }
    ctx.fillStyle = "#3a2a20"; ctx.fillRect(px + W / 2 - 24, py + H - 60, 48, 60);
    for (let i = 0; i < (fixed ? towers : 0); i++) { ctx.fillStyle = "#c8c0b0"; ctx.fillRect(px + 10 + i * 52, py - 40, 36, 40); ctx.fillStyle = "#e04848"; ctx.fillRect(px + 26 + i * 52, py - 64, 4, 24); ctx.fillRect(px + 30 + i * 52, py - 64, 14, 10); }
  }
  // the builders' house: fills in as the three builders finish their part
  function drawHouse(px, py) {
    const h = S().resHouse || {}, n = Object.keys(h).length;
    const parts = [h.morta, h.plank, h.slate];
    TB.rr(px, py + 64, 3 * T, 2 * T, 4, parts[0] ? "#d8c0a0" : "#ffffff", "#8a7a6a", 4);
    ctx.fillStyle = parts[1] ? "#8a5a3a" : "rgba(160,160,170,0.6)"; for (let i = 0; i < 4; i++) ctx.fillRect(px + 8 + i * 58, py + 64, 8, 2 * T);
    ctx.fillStyle = parts[2] ? "#c84a3a" : "rgba(255,255,255,0.9)"; ctx.beginPath(); ctx.moveTo(px - 10, py + 70); ctx.lineTo(px + 1.5 * T, py); ctx.lineTo(px + 3 * T + 10, py + 70); ctx.fill();
    ctx.strokeStyle = "#8a7a6a"; ctx.lineWidth = 3; ctx.stroke();
    if (n < 3) { ctx.strokeStyle = "#f2c232"; ctx.lineWidth = 4; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(px - 16, py + 40 + i * 40); ctx.lineTo(px + 3 * T + 16, py + 40 + i * 40); ctx.stroke(); } }
  }

  // ======================================================================
  //  TURBO LOOP
  // ======================================================================
  const TL = {
    inn: { x: 2, y: 16, w: 5, h: 4, roof: "#e04848", wall: "#f4ecd8", label: "Pit Stop Inn" },
    shop: { x: 8, y: 16, w: 5, h: 4, roof: "#3a7ae0", wall: "#f4ecd8", label: "Ink Shop" },
    grand: { x: 15, y: 15, w: 8, h: 5, roof: "#f2c232", wall: "#ffffff", label: "Grandstand" },
    pit: { x: 25, y: 16, w: 6, h: 4, roof: "#2a2a3a", wall: "#d8d8e0", label: "Pit Garage" },
    tune: { x: 2, y: 21, w: 5, h: 3, roof: "#5a5a66", wall: "#e8e8ee", label: "Gears' Tune-Ups" },
    home: { x: 26, y: 21, w: 4, h: 3, roof: "#ff8f3a", wall: "#f4ecd8", label: "Racer Flat" },
  };
  const ROUTE = ["rs_frames", "rs_bea", "rs_carl", "rs_npc", "pl_cora", "pl_brandt", "pl_skip"];
  const PIT = ["tl_piston", "tl_drift", "tl_laps"];
  (function () {
    const W = 36, H = 26;
    const g = G(W, H, ".");
    rect(g, 0, 0, W - 1, 0, "#"); rect(g, 0, H - 1, W - 1, H - 1, "#"); rect(g, 0, 0, 0, H - 1, "#"); rect(g, W - 1, 0, W - 1, H - 1, "#");
    rect(g, 1, 12, W - 1, 13, "=");
    rect(g, 5, 2, 30, 9, "="); rect(g, 7, 4, 28, 7, '"');
    rect(g, 17, 10, 18, 11, "=");
    rect(g, 18, 20, 19, 24, "=");
    for (const [x, y] of [[1, 2], [33, 2], [33, 6], [1, 7], [12, 21], [22, 22], [33, 22]]) put(g, x, y, "#");
    put(g, 15, 11, "n");
    TB.MAPS.res_turbo = Object.assign({}, PIX, {
      name: "Turbo Loop", tiles: strs(g), path: "#5a5a66", grass: "#7ad04a",
      encounters: { rate: 0.12, table: [["Rollpip", 79, 81, 4], ["Spinnip", 79, 81, 3], ["Dashadillo", 79, 81, 3], ["Hopduck", 79, 80, 1]] },
      buildings: [door(TL.inn, "res_tl_inn"), door(TL.shop, "res_tl_shop"), door(TL.grand, "res_grand"), door(TL.pit, "res_pit"), door(TL.tune, "res_tune"), door(TL.home, "res_flat")],
      signs: [{ x: 15, y: 11, text: ["TURBO LOOP. Home of the Grand Prix. Speed limit: yes.", "WEST: Sporeburg. EAST: Blockton (racers with a Split Seal only, please)."] }],
      warps: [
        { x: 0, y: 12, to: "res_sporeburg", tx: 28, ty: 10, dir: "left" }, { x: 0, y: 13, to: "res_sporeburg", tx: 28, ty: 11, dir: "left" },
        { x: W - 1, y: 12, to: "res_blockton", tx: 1, ty: 12, dir: "right", cond: () => TB.flag("RES_SEAL_1"), blockedText: ["(A checkered barrier. A sign on it: 'BLOCKTON ROAD. Split Seal holders only. Zip says hurry up.')"] },
        { x: W - 1, y: 13, to: "res_blockton", tx: 1, ty: 13, dir: "right", cond: () => TB.flag("RES_SEAL_1"), blockedText: ["(A checkered barrier. A sign on it: 'BLOCKTON ROAD. Split Seal holders only. Zip says hurry up.')"] },
      ],
      objects: [
        ...[[10, 2], [24, 2], [5, 6], [30, 5], [14, 9]].map(([x, y]) => ({ x, y, draw: (px, py, t) => drawPad(px, py, t), use: async () => { await say("(A boost pad. You step on it. Nothing happens. You're not an Echo on wheels. It still feels fast.)"); } })),
        { x: 18, y: 9, draw: (px, py) => drawFlag(px, py), use: async () => { await say("(The start and finish line. Somebody wrote 'GO FAST' on it in chalk. Then 'NO, FASTER.')"); } },
      ],
      npcs: [
        { id: "tl_tick", x: 19, y: 9, look: L.racer, dir: "down", talk: () => TB.RES2.lap() },
        { id: "tl_vox", x: 21, y: 13, look: L.vox, dir: "down", talk: async () => { await vox(TB.flag("RES_UNDO_1") ? "WELCOME TO TURBO LOOP! I'M VOX! I'M ALWAYS LIKE THIS! EVEN AT HOME!" : "THE GRAND PRIX STARTS IN THE GRANDSTAND! GET IN THERE! I'M YELLING BECAUSE I'M EXCITED!"); } },
        { id: "tl_gus", x: 10, y: 12, look: L.gamer2, dir: "down", talk: async () => { await say("GOSSIP GUS", "Zip's got a brother? I never saw him. Then again, I never saw Zip. Too fast."); } },
        tr({ id: "tl_rhea", x: 8, y: 9, look: L.racer, dir: "right", trainer: { id: "tl_rhea", name: "RACER RHEA", sight: 3, team: () => [mon("Dashadillo", 80), mon("Spinnip", 80), mon("Rollpip", 81)],
          intro: ["I've come second forty times! Forty! Second is my best place! Race you! Well. Battle you."], winLines: ["Second again! Wooo! Consistency!"], prize: 1700 } }),
        tr({ id: "tl_loopy", x: 28, y: 3, look: L.gamer3, dir: "left", trainer: { id: "tl_loopy", name: "STUNT RIDER LOOPY", sight: 3, team: () => [mon("Spinnip", 81), mon("Hopduck", 81), mon("Dashadillo", 81)],
          intro: ["I go through the loop upside down! Every time! I'm a bit dizzy! Battle!"], winLines: ["Whoa. Is the sky down there now? It's down there now."], prize: 1700 } }),
        tr({ id: "tl_fan", x: 31, y: 12, look: L.kid, dir: "left", trainer: { id: "tl_fan", name: "RACE FAN FERN", sight: 2, team: () => [mon("Rollpip", 80), mon("Quadlet", 81)],
          intro: ["I have a foam finger! It's pointing at YOU! That means battle!"], winLines: ["My foam finger is pointing at the ground now. In shame."], prize: 1500 } }),
      ],
      onEnter: async () => { TB.banner("Turbo Loop"); },
    });
  })();
  const tx = (b) => out(b, "res_turbo");
  inn("res_tl_inn", "Pit Stop Inn", L.nurse, "NURSE PITSTOP", ["Four tires changed in two seconds! Well, four Echoes healed. Same energy!"], tx(TL.inn), "inn");
  inn("res_tl_shop", "Turbo Loop Ink Shop", L.shop, "INK SHOP CLERK REVV", ["Ink's on aisle... gone, I zoomed. Here, take a look."], tx(TL.shop), "shop",
    ["pixelink", "fineink", "rocketpop", "pixelberry", "tonic"]);
  room("res_grand", { name: "Grandstand", w: 15, h: 9, exit: tx(TL.grand), floor: "#d8d8e0", floor2: "#c8c8d0", carpet: "#e04848",
    build: (g) => { for (let r = 1; r <= 3; r++) { rect(g, 1, r, 5, r, "T"); rect(g, 9, r, 13, r, "T"); } },
    extra: {
      objects: [{ x: 7, y: 1, cond: () => TB.flag("RES_UNDO_1"), draw: (px, py, t) => drawTire(px, py, t), use: async () => { await say("(The Golden Tire, on a little stand. A plaque: 'WON BY WHOEVER IT BOUNCED OFF.')"); } }],
      npcs: [
        { id: "tg_teddy", x: 11, y: 4, look: L.teddy, dir: "down", cond: () => TB.flag("RES_UNDO_1") && !TB.flag("RES_TEDDY_FOLLOW"), talk: () => TB.RES2.teddy() },
        { id: "tg_vox", x: 3, y: 4, look: L.vox, dir: "down", talk: async () => { await vox(TB.flag("RES_UNDO_1") ? "NEXT GRAND PRIX: NO WALLS ALLOWED! I MEAN, WALLS ALLOWED! NO DRIVING THROUGH THEM!" : "THE RACE IS ABOUT TO START! I'M SO EXCITED I COULD WHISPER! I CAN'T WHISPER!"); } },
      ],
    } });
  TB.MAPS.res_grand.onEnter = async () => { if (TB.flag("RES_M03") && !TB.flag("RES_UNDO_1")) await TB.RES2.m04(); };
  room("res_pit", { name: "Pit Garage", w: 15, h: 9, exit: tx(TL.pit), floor: "#b8b8c0", floor2: "#a8a8b0", carpet: "#2a2a3a",
    build: (g) => { rect(g, 1, 1, 3, 1, "K"); rect(g, 11, 1, 13, 1, "K"); put(g, 1, 4, "T"); put(g, 13, 4, "T"); },
    extra: {
      objects: [{ x: 1, y: 4, use: async () => { await say("(A workbench. Wrenches, a tire, a sandwich, and a note: 'ZIP: EAT SOMETHING. LOVE, GEARS.')"); } }],
      npcs: [
        { id: "tp_zip", x: 7, y: 1, look: L.zip, dir: "down", cond: () => TB.flag("RES_UNDO_1"), talk: () => TB.RES2.zip() },
        { id: "tp_teddy", x: 9, y: 2, look: L.teddy, dir: "left", cond: () => TB.flag("RES_TEDDY_FOLLOW"), talk: async () => { await say("TEDDY", TB.flag("RES_SEAL_1") ? "I have a sign for EVERYONE now. Want one? It says 'YOU'RE #1.' Glitter's extra." : "GO ZIP GO! ...I'm warming up. For the big one."); } },
        tr({ id: "tl_piston", x: 4, y: 6, look: L.mechanic, dir: "right", trainer: { id: "tl_piston", name: "PIT CREW PISTON", sight: 2, team: () => [mon("Dashadillo", 79), mon("Rollpip", 80), mon("Spinnip", 80)],
          intro: ["Nobody sees Zip without a pit check! Tires, Echoes, attitude. Battle!"], winLines: ["Tires: good. Echoes: great. Attitude: humbling. Pass!"], prize: 2000 } }),
        tr({ id: "tl_drift", x: 10, y: 5, look: L.racer, dir: "left", trainer: { id: "tl_drift", name: "RIVAL RACER DRIFT", sight: 2, team: () => [mon("Spinnip", 80), mon("Hopduck", 80), mon("Dashadillo", 81)],
          intro: ["I've been Zip's rival for six years. She's never noticed. Battle me, so somebody does!"], winLines: ["You noticed me! That's... honestly that's enough. Go on."], prize: 2100 } }),
        tr({ id: "tl_laps", x: 7, y: 3, look: L.professor, dir: "down", trainer: { id: "tl_laps", name: "TEAM MANAGER LAPS", sight: 1, team: () => [mon("Rollpip", 80), mon("Quadlet", 80), mon("Spinnip", 81), mon("Dashadillo", 81)],
          intro: ["I'm Zip's manager. I manage her schedule. It's mostly the word 'NOW.' Prove you're worth her time."], winLines: ["Approved. I'll pencil you in for... right now. She doesn't do later."], prize: 2200 } }),
      ],
    } });
  room("res_tune", { name: "Gears' Tune-Ups", w: 9, h: 7, exit: tx(TL.tune), carpet: "#5a5a66", build: (g) => { rect(g, 1, 1, 3, 1, "K"); put(g, 7, 1, "T"); },
    extra: { npcs: [{ id: "tt_gears", x: 4, y: 2, look: L.mechanic, dir: "down", talk: async () => {
      await say("PIT MECHANIC GEARS", "Tires, tune-ups, tissues. Racing makes people cry. Happy tears, mostly.");
      if (!TB.flag("RES_GEARS_GIFT")) { TB.setFlag("RES_GEARS_GIFT"); TB.give("rocketpop", 2); await notice("Got 2 Rocket Pops!"); await say("PIT MECHANIC GEARS", "Rocket Pops. Zip never eats. You look like you'd at least share."); }
    } }] } });
  room("res_flat", { name: "Racer Flat", w: 9, h: 7, exit: tx(TL.home), carpet: "#ff8f3a", build: (g) => { put(g, 1, 1, "B"); put(g, 7, 1, "K"); },
    extra: { npcs: [{ id: "tf_nan", x: 4, y: 3, look: L.granny, dir: "down", talk: async () => {
      await say("NANA NITRO", "I raced in the very first Grand Prix. On foot. There were no Echoes yet. Just me and a very determined goose.");
      if (TB.flag("RES_UNDO_1")) await say("NANA NITRO", "That Undo boy drove through a wall. In my day, we went AROUND walls. Like ladies.");
    } }] } });

  // ======================================================================
  //  BLOCKTON
  // ======================================================================
  const BT = {
    inn: { x: 2, y: 3, w: 5, h: 4, roof: "#e04848", wall: "#e8e0d0", label: "Block Inn" },
    shop: { x: 8, y: 3, w: 5, h: 4, roof: "#3a7ae0", wall: "#e8e0d0", label: "Ink Shop" },
    arlo: { x: 2, y: 16, w: 5, h: 4, roof: "#6a6a7a", wall: "#e8e0d0", label: "Architect's Office" },
    stevie: { x: 8, y: 17, w: 4, h: 3, roof: "#8a6a3a", wall: "#c8a878", label: "Dirt House" },
    hall: { x: 26, y: 16, w: 6, h: 4, roof: "#e0b03a", wall: "#e8e0d0", label: "Builders' Hall" },
  };
  const SCAF = ["bt_bricks", "bt_stack", "bt_cube"];
  (function () {
    const W = 34, H = 24;
    const g = G(W, H, ".");
    rect(g, 0, 0, W - 1, 0, "#"); rect(g, 0, H - 1, W - 1, H - 1, "#"); rect(g, 0, 0, 0, H - 1, "#"); rect(g, W - 1, 0, W - 1, H - 1, "#");
    rect(g, 1, 12, W - 1, 13, "="); rect(g, 17, 9, 18, 22, "=");
    rect(g, 15, 2, 19, 5, "Y");               // Bex's castle (drawn over)
    rect(g, 22, 4, 24, 5, "Y");               // the builders' house (drawn over)
    rect(g, 28, 2, 31, 3, "|"); put(g, 29, 4, "=");  // the mine mouth
    rect(g, 29, 5, 29, 11, "=");
    for (const [x, y] of [[13, 2], [21, 9], [1, 20], [32, 20], [13, 21]]) put(g, x, y, "#");
    rect(g, 2, 21, 6, 22, '"');
    put(g, 16, 11, "n");
    TB.MAPS.res_blockton = Object.assign({}, PIX, {
      name: "Blockton", tiles: strs(g), grass: "#8ac04a", grass2: "#7ab03a", wall: "#4a3a30", path: "#c8b898",
      encounters: { rate: 0.1, table: [["Pixcube", 80, 81, 4], ["Pebblox", 80, 81, 3], ["Rollpip", 80, 81, 2]] },
      buildings: [door(BT.inn, "res_bt_inn"), door(BT.shop, "res_bt_shop"), door(BT.arlo, "res_arlo"), door(BT.stevie, "res_stevie"), door(BT.hall, "res_bhall")],
      signs: [{ x: 16, y: 11, text: ["BLOCKTON. Everything here is a cube. Including the rules.", "NORTH-EAST: the Deep Mine. WEST: Turbo Loop. EAST: Coin-Op City."] }],
      warps: [
        { x: 0, y: 12, to: "res_turbo", tx: 34, ty: 12, dir: "left" }, { x: 0, y: 13, to: "res_turbo", tx: 34, ty: 13, dir: "left" },
        { x: 29, y: 4, to: "res_mine1", tx: 10, ty: 14, dir: "up" },
        { x: W - 1, y: 12, to: "res_coinop", tx: 1, ty: 12, dir: "right", cond: () => TB.flag("RES_SEAL_2") && !!TB.MAPS.res_coinop, blockedText: ["(A cube-shaped gate. A sign: 'COIN-OP CITY. Block Seal holders only. Also: no round things.')"] },
        { x: W - 1, y: 13, to: "res_coinop", tx: 1, ty: 13, dir: "right", cond: () => TB.flag("RES_SEAL_2") && !!TB.MAPS.res_coinop, blockedText: ["(A cube-shaped gate. A sign: 'COIN-OP CITY. Block Seal holders only. Also: no round things.')"] },
      ],
      objects: [
        { x: 15, y: 4, draw: (px, py) => drawCastle(px, py - 2 * T) },
        ...[15, 16, 17, 18, 19].map((x) => ({ x, y: 5, use: async () => { await say(TB.flag("RES_SEAL_2") ? "(Bex's castle. Solid all the way through now. A new tower appears for every Seal you earn.)" : "(Half of the castle is a white sketch. It squeaks if you lean on it. Better not.)"); } })),
        { x: 22, y: 3, draw: (px, py) => drawHouse(px, py) },
        ...[22, 23, 24].map((x) => ({ x, y: 5, use: async () => { await say(Object.keys(S().resHouse || {}).length >= 3 ? "(A finished cube house. A family of Pixcubes peeks out of the window.)" : "(A half-built house in scaffolding. Three builders are arguing about it.)"); } })),
        { x: 29, y: 3, draw: (px, py) => drawMineDoor(px, py) },
      ],
      npcs: [
        { id: "bt_bex", x: 17, y: 9, look: L.bex, dir: "down", talk: () => TB.RES2.bex() },
        { id: "bt_morta", x: 21, y: 6, look: L.builder, dir: "right", talk: () => TB.RES2.morta() },
        tr({ id: "bt_plank", x: 25, y: 6, look: L.builder, dir: "left", trainer: { id: "bt_plank", name: "CARPENTER PLANK", sight: 1, team: () => [raw("Gemfist", 81), mon("Quadlet", 81), mon("Pixcube", 82)],
          intro: ["The beams are only as strong as the Echoes that carried them. Test them! Battle!"], winLines: ["The beams hold! Into the walls they go!"], prize: 1800,
          onWin: async () => { S().resHouse = S().resHouse || {}; if (!S().resHouse.plank) { S().resHouse.plank = true; await say("(Carpenter Plank's Echoes heave the beams into place. Thunk. Thunk. THUNK.)"); await TB.RES2.houseCheck(); } } } }),
        { id: "bt_slate", x: 23, y: 6, look: L.builder, dir: "up", talk: () => TB.RES2.slate() },
        { id: "bt_stevie_o", x: 11, y: 14, look: L.kid, dir: "down", talk: async () => { await say("BLOCK KID STEVIE", "I built a house out of dirt. Mom says it's 'rustic.'"); } },
        tr({ id: "bt_bricks", x: 14, y: 10, look: L.builder, dir: "right", trainer: { id: "bt_bricks", name: "FOREWOMAN BRICKS", sight: 2, team: () => [raw("Gemfist", 80), mon("Chompip", 81), mon("Pixcube", 81)],
          intro: ["Hard hats on! Nobody climbs the scaffolding to Bex without signing in. With a battle."], winLines: ["Signed in! Hard hat optional. For you. Just this once."], prize: 2100 } }),
        tr({ id: "bt_stack", x: 21, y: 10, look: L.builder, dir: "left", trainer: { id: "bt_stack", name: "CRANE OPERATOR STACK", sight: 2, team: () => [mon("Quadlet", 81), raw("Cubolem", 81), mon("Bitling", 81)],
          intro: ["From up in my crane I can see everything. I saw you coming. Battle!"], winLines: ["Lowering the hook. You can go up."], prize: 2200 } }),
        tr({ id: "bt_cube", x: 20, y: 7, look: L.kid, dir: "down", trainer: { id: "bt_cube", name: "APPRENTICE CUBE", sight: 2, team: () => [mon("Pixcube", 81), raw("Gemfist", 81), mon("Rollpip", 82)],
          intro: ["I'm Bex's apprentice! I've placed eleven blocks. Ever. Watch me place a battle!"], winLines: ["Twelve blocks. That loss counts as a block. I'm counting it."], prize: 2200 } }),
      ],
      onEnter: async () => { TB.banner("Blockton"); },
    });
  })();
  const bb = (b) => out(b, "res_blockton");
  inn("res_bt_inn", "Block Inn", L.nurse, "NURSE MORTAR", ["Square beds! Very supportive. For your back AND your feelings."], bb(BT.inn), "inn");
  inn("res_bt_shop", "Blockton Ink Shop", L.shop, "INK SHOP CLERK GRAVEL", ["One cube of Ink, please! Ha, I'm joking. Ink comes in bottles."], bb(BT.shop), "shop",
    ["pixelink", "fineink", "pixelberry", "rocketpop", "tonic"]);
  room("res_arlo", { name: "Architect's Office", exit: bb(BT.arlo), carpet: "#6a6a7a", build: (g) => { rect(g, 1, 1, 4, 1, "K"); rect(g, 4, 3, 6, 3, "T"); },
    extra: { npcs: [{ id: "ba_arlo", x: 5, y: 2, look: L.scholar, dir: "down", talk: async () => {
      await say("ARCHITECT ARLO", "In Blockton, round things are illegal. Not really. But I glare at them.");
      if (TB.flag("RES_SEAL_2")) await say("ARCHITECT ARLO", "Bex is building again. I drew her a tower. It's square. She said 'obviously.'");
    } }] } });
  room("res_stevie", { name: "Dirt House", w: 9, h: 7, exit: bb(BT.stevie), floor: "#a8845a", floor2: "#98744a", carpet: "#6a4a2a", build: (g) => { put(g, 1, 1, "B"); },
    extra: { npcs: [{ id: "bs_mom", x: 4, y: 2, look: L.granny, dir: "down", talk: async () => { await say("STEVIE'S MOM", "It's rustic. It's very rustic. Wipe your feet. Actually, don't. It won't help."); } }] } });
  room("res_bhall", { name: "Builders' Hall", w: 13, h: 8, exit: bb(BT.hall), carpet: "#e0b03a", build: (g) => { rect(g, 1, 1, 4, 1, "K"); rect(g, 5, 3, 7, 3, "T"); },
    extra: { npcs: [
      { id: "bh_dawdle", x: 9, y: 3, look: L.elder, dir: "left", talk: async () => { await say("GRANDPA DAWDLE", "I'm not in a hurry. I've never been in a hurry. That's how I got to be a hundred and two."); } },
      { id: "bh_foreman", x: 6, y: 2, look: L.builder, dir: "down", talk: async () => {
        await say("HALL FOREMAN", "Bex's rules for the Block Seal are on the wall. Let me read them out:");
        for (const c of TB.RES2.bexList()) await say((K.done(c) ? "✓ " : "○ ") + c.name + ": " + c.how + " (" + Math.min(c.now, c.need) + "/" + c.need + ")");
      } },
    ] } });

  // ======================================================================
  //  THE DEEP MINE (three floors)
  // ======================================================================
  const ORE = {
    1: [[3, 3], [15, 2], [18, 9], [2, 11]],
    2: [[2, 2], [17, 3], [9, 8], [17, 12]],
    3: [[3, 4], [16, 2], [12, 9], [2, 12]],
  };
  const MINER = { 1: "mn_digby", 2: "mn_clay", 3: "mn_opal" };
  const ORE_ITEM = { 1: "stoneore", 2: "ironore", 3: "glowore" };
  function mine(n) {
    const W = 20, H = 16, id = "res_mine" + n;
    const g = G(W, H, ".");
    rect(g, 0, 0, W - 1, 0, "|"); rect(g, 0, H - 1, W - 1, H - 1, "|"); rect(g, 0, 0, 0, H - 1, "|"); rect(g, W - 1, 0, W - 1, H - 1, "|");
    for (const [x, y] of ORE[n]) put(g, x, y, "|");
    const walls = { 1: [[6, 5, 13, 5], [6, 6, 6, 9]], 2: [[4, 6, 7, 6], [12, 6, 15, 6], [10, 10, 10, 13]], 3: [[5, 7, 14, 7], [5, 3, 5, 6]] }[n];
    for (const [a, b, c, d] of walls) rect(g, a, b, c, d, "|");
    const lava = { 1: [], 2: [[13, 9, 15, 10]], 3: [[7, 10, 10, 12], [14, 4, 17, 5]] }[n];
    for (const [a, b, c, d] of lava) rect(g, a, b, c, d, "~");
    const grass = { 1: [[2, 6, 4, 9], [14, 10, 17, 13]], 2: [[2, 9, 6, 13], [11, 1, 15, 4]], 3: [[1, 1, 3, 2], [14, 9, 18, 13]] }[n];
    for (const [a, b, c, d] of grass) rect(g, a, b, c, d, '"');
    put(g, 10, H - 1, "=");
    if (n < 3) put(g, 10, 1, "=");
    const warps = [n === 1 ? { x: 10, y: H - 1, to: "res_blockton", tx: 29, ty: 5, dir: "down" } : { x: 10, y: H - 1, to: "res_mine" + (n - 1), tx: 10, ty: 2, dir: "down" }];
    if (n < 3) warps.push({ x: 10, y: 1, to: "res_mine" + (n + 1), tx: 10, ty: 14, dir: "up" });
    TB.MAPS[id] = Object.assign({}, PIX, {
      name: "The Deep Mine, Floor " + n, tiles: strs(g), grass: "#7a6450", grass2: "#6e5a46", tall: "#5a4838", wall: "#3a2c22", path: "#a08060", water: "#ff7a2a",
      encounters: { rate: 0.12, table: n === 1 ? [["Pixcube", 80, 82, 4], ["Pebblox", 80, 82, 4]] : n === 2 ? [["Pixcube", 81, 82, 3], ["Pebblox", 81, 82, 3], ["Blockbuddy", 81, 82, 2]] : [["Blockbuddy", 82, 83, 4], ["Pebblox", 82, 83, 2], ["Gemfist", 82, 83, 1]] },
      battleBg: "pixel", warps, buildings: [], signs: [],
      objects: [
        ...ORE[n].map(([x, y], i) => ({ x, y, draw: (px, py, t) => drawOre(px, py, t, n, (S().resOreSpot || {})[n + "_" + i]), use: () => TB.RES2.ore(n, i) })),
        ...(lava.length ? [{ x: lava[0][0], y: lava[0][1] - 1, use: async () => { await say("(A sign by the lava: 'DECORATIVE. PLEASE DO NOT FALL IN. NOBODY HAS. LET'S KEEP IT THAT WAY.')"); } }] : []),
        ...(n === 1 ? [{ x: 17, y: 4, cond: () => !(S().resHouse || {}).lunch && TB.flag("RES_MORTA_ASKED"), draw: (px, py) => { TB.rr(px + 14, py + 22, 36, 28, 4, "#e04848", "#7a1a1a", 3); ctx.fillStyle = "#7a1a1a"; ctx.fillRect(px + 26, py + 16, 12, 8); },
          use: async () => { S().resHouse = S().resHouse || {}; S().resHouse.lunch = true; await say("(A red lunchbox with 'MORTA' on the lid in big square letters. It smells like a cheese sandwich.)"); await notice("Found Mason Morta's lunchbox!"); } }] : []),
      ],
      npcs: [],
      onEnter: async () => { TB.banner("The Deep Mine, Floor " + n); },
    });
    return TB.MAPS[id];
  }
  const M1 = mine(1), M2 = mine(2), M3 = mine(3);
  M1.npcs.push(
    tr({ id: "mn_digby", x: 12, y: 8, look: L.miner, dir: "left", trainer: { id: "mn_digby", name: "MINER DIGBY", sight: 3, team: () => [mon("Pixcube", 81), raw("Gemfist", 81), mon("Chompip", 82)],
      intro: ["This floor's Stone Ore is MINE! Get it? Mine? Because it's a... battle!"], winLines: ["Fine! Dig away. Mind the corners. Everything's corners."], prize: 1900 } }),
    tr({ id: "mn_cobble", x: 3, y: 13, look: L.hiker, dir: "right", trainer: { id: "mn_cobble", name: "HIKER COBBLE", sight: 3, team: () => [raw("Cubolem", 81), mon("Pebblox", 82)],
      intro: ["I came down for ore. I stayed for the vibe. Battle!"], winLines: ["Rocked. Literally."], prize: 1900 } }),
    { id: "mn_moxie", x: 8, y: 12, look: L.miner, dir: "down", talk: async () => { await say("MINER MOXIE", "Decorative lava! Decorative! Stop asking! ...You didn't ask. Sorry. Everyone asks."); } });
  M2.npcs.push(
    tr({ id: "mn_clay", x: 9, y: 4, look: L.miner, dir: "down", trainer: { id: "mn_clay", name: "MINER CLAY", sight: 3, team: () => [mon("Pixcube", 81), mon("Tinkerbeetle", 82), raw("Gemfist", 82)],
      intro: ["Iron Ore down here! Heavy stuff! You'll need strong Echoes! Show me!"], winLines: ["Strong enough. Lift with your legs."], prize: 2000 } }),
    tr({ id: "mn_shaft", x: 3, y: 7, look: L.hiker, dir: "right", trainer: { id: "mn_shaft", name: "SPELUNKER SHAFT", sight: 3, team: () => [mon("Psypossum", 82), raw("Gemfist", 82)],
      intro: ["I've been down here so long, the dark is my friend. My friend says: battle."], winLines: ["The dark says 'good game.' It's a good sport."], prize: 2000 } }));
  M3.npcs.push(
    tr({ id: "mn_opal", x: 11, y: 4, look: L.miner, dir: "down", trainer: { id: "mn_opal", name: "MINER OPAL", sight: 3, team: () => [raw("Gemfist", 82), raw("Cubolem", 82), mon("Pebblox", 83)],
      intro: ["Glow Ore! The best ore! It glows! I glow too, a little, from standing near it! Battle!"], winLines: ["You glow brighter. Take the ore. Wear sunglasses."], prize: 2100 } }),
    { id: "mn_bud", x: 17, y: 8, look: L.miner, dir: "left", talk: async () => {
      await say("OLD MINER BUD", "Level a Blockbuddy deep down here, past 83 floors' worth of grit, and it'll know what to do. Trust it.");
      await say("OLD MINER BUD", "That's what Bex says, anyway. I just like the warm lava. Decorative lava. Warm, though.");
    } });

  // ======================================================================
  //  THE STORY (RES-M04, RES-C1, RES-C2)
  // ======================================================================
  TB.RES2 = {
    async m04() {
      if (!TB.flag("RES_RACE_DONE")) {
        await TB.moment("SP-RES-03");
        await say("(Turbo Loop. A huge track with loops, boost pads and a grandstand. Engines go vroom in text.)");
        await say("(VROOM. VROOOOM. A Rollpip rolls past at top speed and through a loop.)");
        TB.moment(null);
        await vox("WELCOME TO THE TURBO LOOP GRAND PRIX! I'M VOX! I SAY EVERYTHING LIKE THIS!");
        await vox("TODAY'S RACERS RIDE THEIR ECHOES! FIRST ACROSS THE LINE WINS THE GOLDEN TIRE!");
        await say("(A familiar purple hoodie is stretching by the starting line.)");
        const sage = (t) => say("SAGE", t);
        await sage("{PLAYER}! Plot twist! You're here too? Of course you're here.");
        if (!TB.flag("INTERLUDE_2_DONE")) {
          await sage("Hey. I'm... racing. Getting my confidence back. You know.");
          await sage("{RIVAL_STARTER}'s all colored in again. Look! It can do loops now.");
          await sage("Don't go easy on me. If you go easy on me, I'll know.");
        } else {
          await sage("Partner! Okay, today we're rivals again, but nice rivals. Fun rivals.");
          await sage("If Edmund's goons show up, we drop the race and team up. Deal?");
        }
        if (!TB.flag("RES_SAGE_1")) {
          await sage("But first, a warm-up! Battle me. Loser buys the winner a rocket pop.");
          const r = await TB.battle({ bg: "pixel", noWhiteout: true, trainer: { name: "SAGE", look: L.sage, team: [rivalMon(82), mon("Spindash", 80), mon("Lineclear", 80), mon("Mazemaw", 80)],
            lastLine: "{RIVAL_STARTER}! Full speed! Loop-de-loop!", winLines: ["Okay. Wow. Okay! That was a respectable loss. I'm respecting it right now."], loseLines: ["Plot twist! I win! Don't worry, there's a Healing Inn. Probably."], prize: 5000 } });
          TB.setFlag("RES_SAGE_1"); TB.healParty();
          await sage(r === "win" ? "I owe you a Rocket Pop. I'll owe it to you forever. That's how owing works." : "You owe me a Rocket Pop! I'll collect. Probably. I forget things.");
        }
        await vox("RACERS! TO YOUR MARKS! ...WAIT. WHAT IS THAT?");
        await TB.moment("SP-RES-04");
        await say("(A racer in a grey hoodie rolls onto the grid on a Dashadillo. His headset reads Ctrl+Z.)");
        TB.moment(null);
        await say("ADMIN UNDO", "Name's Undo. I'll be winning today. Hope that's cool. Doesn't matter if it's not.");
        await vox("GO!");
        await say("(You ride " + TB.monName(S().party[0]) + ". Hit the boost pads! Press OK in the green!)");
        await TB.RES_ARCADE({ title: "GRAND PRIX!", need: 3, zone: 0.24, speed: 0.95, lives: 2, color: "#f2c232" });
        await say("(Halfway around, Undo drives straight through a wall. The wall flickers. He comes out in first place.)");
        await tips("TIP: You cannot drive through walls. TIP: That's a glitch!");
        await vox("UNDO TAKES THE LEAD THROUGH... A WALL? IS THAT ALLOWED? I'M CHECKING!");
        await say("(Every time someone passes Undo, he taps his headset. The race rewinds three seconds. He's in front again.)");
        await sage("He's rewinding the race! That's not even a shortcut! That's just lying!");
        await say("(Undo crosses the line. The Golden Tire floats up. He grabs it and the scoreboard goes blank.)");
        await say("ADMIN UNDO", "GG. Good game. For me. Not for you.");
        const p = await choose(["You cheated!", "Give back the Golden Tire."]);
        await say("ADMIN UNDO", p === 0 ? "Cheating's just winning before the other guy does." : "Make me. No, really. Try. You'll lose.");
        await say("ADMIN UNDO", "Listen. Respawn Reach is too soft. Lose? Try again. Fall? Respawn.");
        await say("ADMIN UNDO", "You know what that means? It means the people who win are just the people who never stop.");
        await say("ADMIN UNDO", "I stopped. A lot. So I'm taking the Continue away. One life each. Fair.");
        await say("ADMIN UNDO", "And I'll be the only one with an Undo button.");
        await say("ADMIN UNDO", (TB.flag("EDMUND_KNOWN") ? "Mr. Blank" : "The Editor") + " says a story with no second tries is a \"~~cruel~~ clean\" story.");
        await say("ADMIN UNDO", "Whatever. I just like winning.");
        TB.setFlag("RES_RACE_DONE");
      } else {
        await say("(Undo is still on the grid, spinning the Golden Tire on one finger.)");
        await say("ADMIN UNDO", "Back for more? Cool. One life each. You already used yours. Kidding. Mostly.");
      }
      let undone = false;
      const team = [mon("Pelletron", 81), mon("Spindash", 82), mon("Lineclear", 82)];
      const r = await TB.battle({ bg: "glitch", trainer: { name: "ADMIN UNDO", look: L.undo, team, lastLine: "Lineclear! Clear the board! All of it!",
        winLines: ["No. No no no. That's lag. That was LAG! My controller's broken!"], loseLines: ["See? One life. You lose, you're done. Go home. ...Fine, the inn heals you. Ugh."], prize: 6000 },
        hud: () => (undone ? "UNDO: REPORTED" : "UNDO: READY"),
        revive: async (B) => {
          if (undone) return false;
          undone = true; B.foe().hp = Math.ceil(B.foe().maxhp / 2);
          await say("ADMIN UNDO", "(He taps his headset.) UNDO!");
          await say("(" + TB.monName(B.foe()) + " un-faints! It's back at half HP!)");
          await tips("TIP: He un-did a faint. TIP: That is reportable. TIP: I'm reporting it.");
          await say("(A little REPORTED stamp hits the screen. Undo's headset sparks. He can't do that again this battle.)");
          return true;
        } });
      if (r !== "win") { if (r === "lose") await K.lose("res_undo1", team, "Admin Undo"); return; }
      await say("ADMIN UNDO", "I'm not playing anymore. I QUIT!");
      await say("(He throws the Golden Tire. It bounces off Sage's head. BOINK. He vanishes in a glitchy flicker.)");
      const sage = (t) => say("SAGE", t);
      await sage("Ow. My head. He rage-quit! Who rage-quits a whole villain plan?");
      await vox("THE GOLDEN TIRE GOES TO... WHOEVER IT BOUNCED OFF!");
      await sage("That's me! I won! ...By getting hit with it. I'll take it. That counts.");
      await sage("Actually... no. You beat the cheater. Here. It's half yours.");
      await say("(Sage rolls the Golden Tire over. It's very heavy. Vox gives you the prize money instead. The Tire goes on a stand in the grandstand.)");
      S().coins += 1000; TB.give("pixelink", 2); ring(10);
      await notice("Got 1,000 coins, 2 Pixel Ink and 10 Gold Rings!");
      TB.setFlag("RES_UNDO_1");
      await sage("I'm heading to Coin-Op City. My sister's scores are all over that place.");
      await sage("I'm gonna beat every one. Then she'll HAVE to notice. See ya!");
      await tips("TIP: Sage seems nice. TIP: Sage seems sad. TIP: Those can both be true.");
      await zip("(zooming past) Nice-driving-newbie! Come-find-me-at-the-pit-garage!");
      await tips("TIP: The Pit Garage is the dark building by the track. TIP: Zip's pit crew will want to battle first. TIP: Pit crews always do.");
      TB.save();
    },

    // the qualifying lap (Split Seal requirement)
    async lap() {
      const tick = (t) => say("TIMEKEEPER TICK", t);
      if (!TB.flag("RES_UNDO_1")) { await tick("Track's closed for the Grand Prix. Go to the grandstand! Everyone's in there! I'm out here! Alone! With my stopwatch!"); return; }
      if (TB.flag("RES_LAP_DONE")) { await tick("Your qualifying time is on the board. Under Zip's. Way under. Way, way under. Still counts!"); return; }
      await tick("Want to set a qualifying lap? Zip won't race anyone without one. Hit every boost pad!");
      const p = await choose(["Let's go!", "Not now."]);
      if (p !== 0) { await tick("Tick tock. I'll be here. I'm always here."); return; }
      const ok = await TB.RES_ARCADE({ title: "QUALIFYING LAP", need: 4, zone: 0.2, speed: 1.0, lives: 2, color: "#f2c232" });
      if (!ok) { await tick("Spun out! Happens to everyone. Except Zip. Try again!"); return; }
      TB.setFlag("RES_LAP_DONE");
      await tick("QUALIFIED! I'm writing it on the board. In chalk. It's very official chalk.");
      TB.give("rocketpop", 1); await notice("Got a Rocket Pop!");
    },
    async teddy() {
      const t = (x) => say("TEDDY", x);
      if (!TB.flag("RES_ZIP_MET")) { await t("I made a cheer for my sister Zip. With a sign. It has glitter."); await t("But every time I try to show her, she's already gone. Zoom."); return; }
      await t("I made a cheer for Zip. With a sign. It has glitter.");
      await t("But every time I try to show her, she's already gone. Zoom.");
      await t("Rollpip likes my cheers. It used to roll extra fast when I cheered.");
      const p = await choose(["Come with me to the garage.", "Maybe later."]);
      if (p !== 0) { await t("Okay. I'll practice. GO ZIP GO. ...Quieter. go zip go."); return; }
      TB.setFlag("RES_TEDDY_FOLLOW");
      await t("Really? Okay! I'm bringing the sign! And the backup sign!");
      await say("(Teddy runs ahead to the Pit Garage. He's surprisingly fast. It runs in the family.)");
    },
    zipList() {
      return [
        { name: "Beat the Tutorial Meadow and Level 1-1 trainers", how: "Seven Challengers between the Start Screen and Sporewood", now: ROUTE.filter(beat).length, need: ROUTE.length },
        { name: "Set a qualifying lap", how: "Timekeeper Tick, at the Turbo Loop start line", now: TB.flag("RES_LAP_DONE") ? 1 : 0, need: 1 },
        { name: "Get Zip's Rollpip rolling", how: "Somebody in the grandstand knows why it's sulking", now: TB.flag("RES_ZIP_CHEER") ? 1 : 0, need: 1 },
        { name: "Zip's pit crew", how: "Piston, Drift and Laps, in the Pit Garage", now: PIT.filter(beat).length, need: 3 },
      ];
    },
    async zip() {
      if (TB.flag("RES_SEAL_1")) { await zip("Hey-you! Personal worst still stands! I'm framing it. Teddy's adding glitter."); return; }
      if (!TB.flag("RES_ZIP_MET")) {
        TB.setFlag("RES_ZIP_MET");
        await TB.moment("SP-RES-05");
        await say("(A girl in goggles and a scarf is a blur. She's in four places at once.)");
        TB.moment(null);
        await zip("Hey-newbie-nice-race-I'm-Zip-wanna-battle-great-let's-go!");
        await tips("TIP: She talks fast. TIP: I'll slow it down for you.");
        await zip("I'm Zip. I've finished every course here in record time. Skipped every cutscene too.");
        await zip("Cutscenes are slow. Talking is slow. This conversation is slow. No offense.");
        await zip("One problem. My Rollpip won't roll. It just sits there. Sulking.");
        await zip("Can you figure out why? Fast? I'm timing you. Starting... now.");
        await tips("TIP: There was a small boy in the grandstand waving at her. TIP: She didn't see him. TIP: I see everything. I'm a pop-up.");
        return;
      }
      if (!TB.flag("RES_ZIP_CHEER")) {
        if (!TB.flag("RES_TEDDY_FOLLOW")) { await zip("Rollpip-still-won't-roll! Tick-tock! Find out why!"); return; }
        await say("(Zip is about to zoom out of the garage.)");
        const p = await choose(["Zip, wait. Watch this.", "(Stand in her way.)"]);
        await say(p === 0 ? "(Zip skids to a stop. Her shoes smoke a little.)" : "(Zip bonks into you. BONK. She stops.)");
        await TB.moment("SP-RES-06");
        await say("TEDDY", "GO ZIP GO! FASTEST SISTER IN THE WHOLE REACH! WOOOO!");
        await say("(His sign says 'ZIP IS #1' with a lot of glitter. Rollpip uncurls, squeaks and starts rolling in happy circles.)");
        TB.moment(null);
        await zip("...Oh. It wasn't tired. It missed the cheering.");
        await zip("I skipped the best part. I skip the best part a lot, huh?");
        await zip("Okay. New rule. Some cutscenes are worth watching. That one was.");
        TB.setFlag("RES_ZIP_CHEER");
      }
      const list = this.zipList();
      if (!list.every(K.done)) {
        await zip("Battle? Not-yet! Rules-are-rules! Here's-what-I-need:");
        for (const c of list) await say((K.done(c) ? "✓ " : "○ ") + c.name + ": " + c.how + " (" + Math.min(c.now, c.need) + "/" + c.need + ")");
        await say("(Check it any time: Menu > Journal.)");
        return;
      }
      const p = await choose(["Battle!", "Not yet."], "Battle Speedrunner Zip for the Split Seal?");
      if (p !== 0) { await zip("Not-yet? NOT YET? ...Okay. I'll wait. Waiting. Still waiting. That was a second. Okay go."); return; }
      await zip("Now! Battle! Fast! Teddy, you're doing the cheering!");
      const roll = raw("Rollpip", 80); roll.nick = "Rollpip";
      const team = [roll, mon("Twisterdevil", 81), mon("Whirlspin", 81), mon("Spindash", 82), mon("Boostgolin", 83)];
      const r = await TB.battle({ bg: "pixel", trainer: { name: "SPEEDRUNNER ZIP", look: L.zip, team, lastLine: "Boostgolin! Any percent! GO!",
        winLines: ["New personal worst! Ha! I mean it as a compliment."], loseLines: ["Too slow! Heal up and run it back. Runners always run it back."], prize: 7000 } });
      if (r !== "win") { if (r === "lose") await K.lose("res_zip", team, "Speedrunner Zip"); return; }
      TB.setFlag("RES_SEAL_1"); S().seals = (S().seals || 0) + 1;
      await TB.moment("SP-RES-07", "flash");
      await notice("Got the Split Seal!");
      TB.moment(null);
      await zip("Take the Split Seal. It lets your Echoes Cut through bushes. Shortcuts!");
      await tips("TIP: You already know this one! Have 500 coins instead.");
      S().coins += 2000; await notice("Got 2,000 coins!");
      await zip("Tip from a pro: win fast. If your Dashadillo's a Spindash now, it LOVES fast wins.");
      await zip("Ten wins in three turns or less, and it'll level up into something special.");
      await say("TEDDY", "Bye! Can I put you on my sign next? You'll need glitter.");
      await zip("East-road's-open-now! Blockton! Tell-Bex-I-said-hurry-up! She-won't!");
      TB.save();
    },

    // ---------- Blockton ----------
    oreCount() { return S().resOre || 0; },
    async ore(n, i) {
      const d = S().resOreSpot = S().resOreSpot || {};
      if (d[n + "_" + i]) { await say("(A dent in the wall where a perfect cube used to be.)"); return; }
      if (!beat(MINER[n])) { await say("(A glinting square of ore. A sign is stuck in it: 'CLAIMED. ASK THE MINER. NICELY. WITH A BATTLE.')"); return; }
      if (!TB.flag("RES_BEX_MET")) { await say("(A glinting square of ore. You'd need a reason to dig it out. Someone in Blockton probably has one.)"); return; }
      d[n + "_" + i] = true;
      S().resOre = (S().resOre || 0) + 1; TB.give("oreblock", 1);
      await say("(You press your hand on the ore. It pops out of the wall as a perfect cube. POP.)");
      if (!S().bag[ORE_ITEM[n]]) { TB.give(ORE_ITEM[n], 1); await notice("Got " + TB.ITEMS[ORE_ITEM[n]].name + "! (and an Ore Block)"); }
      else await notice("Got an Ore Block! (" + S().resOre + " held)");
    },
    bexList() {
      const types = ["stoneore", "ironore", "glowore"].filter((k) => S().bag[k]).length;
      return [
        { name: "Bring Bex 8 Ore Blocks", how: "Mine them in the Deep Mine (each floor's Miner wants a battle first)", now: Math.min(8, S().resOre || 0), need: 8 },
        { name: "Deliver 3 kinds of ore", how: "Stone, Iron and Glow Ore, from Floors 1, 2 and 3", now: types, need: 3 },
        { name: "Help finish the builders' house", how: "Mason Morta, Carpenter Plank and Roofer Slate, by the castle", now: ["morta", "plank", "slate"].filter((k) => (S().resHouse || {})[k]).length, need: 3 },
        { name: "The scaffolding crew", how: "Forewoman Bricks, Crane Operator Stack and Apprentice Cube", now: SCAF.filter(beat).length, need: 3 },
      ];
    },
    async bex() {
      if (TB.flag("RES_SEAL_2")) { await bex("Next block. Then the next. (Her castle has a tower for every Seal you hold. There are " + Math.floor((S().seals || 0) / 4) + ".)"); return; }
      if (!TB.flag("RES_BEX_MET")) {
        TB.setFlag("RES_BEX_MET");
        await TB.moment("SP-RES-08");
        await say("(Blockton. Everything is cubes. In the town square stands a giant castle... half of it is a white sketch.)");
        TB.moment(null);
        await bex("Don't touch the sketchy half. It's fragile. Like my feelings right now.");
        await bex("I'm Bex. I built that castle. Ten thousand blocks. Took me a year.");
        await bex("Then some grey hoodies came with an Eraser and went 'squeak squeak' on it.");
        await bex("I could rebuild it. I just... don't want to start over. Starting over is the worst.");
        await tips("TIP: That's like Undo. TIP: Everyone here hates starting over today.");
        await bex("Who's Undo? Never mind. Can you bring me 8 Ore Blocks from the Deep Mine? One of each kind, too. Stone, Iron, Glow.");
        await bex("Not to rebuild. Just... to see if I feel like it.");
        await bex("And the builders by my castle are stuck on a house. Help them, would you? A town needs houses more than it needs castles.");
        await tips("TIP: The Deep Mine is up the path, north-east. TIP: The lava is decorative. TIP: Please don't test that.");
        return;
      }
      const list = this.bexList();
      if (!TB.flag("RES_BEX_ORE") && K.done(list[0]) && K.done(list[1])) {
        TB.setFlag("RES_BEX_ORE");
        await bex("Eight blocks. All three kinds. Huh. You actually went all the way down.");
        await say("(You place one Ore Block in the sketched half of the castle. It fills with color, from the bottom up.)");
        await bex("Huh. It's not starting over. It's just... putting the next block down.");
        await bex("Then the next one. That's all building ever was.");
      }
      if (!list.every(K.done)) {
        await bex(TB.flag("RES_BEX_ORE") ? "I'm in. Almost. A builder doesn't test foundations till the site's ready. Here's the list:" : "No rush. Well. Some rush. Here's what I need:");
        for (const c of list) await say((K.done(c) ? "✓ " : "○ ") + c.name + ": " + c.how + " (" + Math.min(c.now, c.need) + "/" + c.need + ")");
        await say("(Check it any time: Menu > Journal.)");
        return;
      }
      const p = await choose(["Battle!", "Not yet."], "Battle Builder Bex for the Block Seal?");
      if (p !== 0) { await bex("Take your time. Measure twice. Battle once."); return; }
      await bex("Okay! I'm in. But first: you're going to fight me. Builders test their foundations.");
      const team = [mon("Pixcube", 81), raw("Gemfist", 82), mon("Pebblox", 82), raw("Cubolem", 83), raw("Craftitan", 84)];
      const r = await TB.battle({ bg: "pixel", trainer: { name: "BUILDER BEX", look: L.bex, team, lastLine: "Craftitan! Bedrock stance!",
        winLines: ["Solid. Like bedrock. You've got good foundations, kid."], loseLines: ["Cracked! Rebuild your team and come back. Block by block."], prize: 7500 } });
      if (r !== "win") { if (r === "lose") await K.lose("res_bex", team, "Builder Bex"); return; }
      TB.setFlag("RES_SEAL_2"); S().seals = (S().seals || 0) + 1;
      await TB.moment("SP-RES-09", "flash");
      await notice("Got the Block Seal!");
      TB.moment(null);
      await bex("The Block Seal. Climb block walls and ladders now. Go up!");
      await tips("TIP: You already know this one! Have 500 coins instead.");
      S().coins += 2000; await notice("Got 2,000 coins!");
      await bex("Keep those Ore Blocks. Got a Cubolem? Get it a full stack of 64.");
      await bex("And level a Blockbuddy deep in the mine. It'll know what to do. Trust it.");
      await say("(Across the square, the sketched half of the castle fills in, block by block, while Bex hums.)");
      await bex("East gate's open. Coin-Op City. Loud place. Bring earplugs. Square ones.");
      TB.save();
    },
    async morta() {
      const h = S().resHouse = S().resHouse || {}, m = (t) => say("MASON MORTA", t);
      if (h.morta) { await m("Walls are up! I laid every block. With my lunch in my belly, where it belongs."); return; }
      if (!h.lunch) {
        TB.setFlag("RES_MORTA_ASKED");
        await m("I can't lay a single block. I left my lunchbox in the Deep Mine. Floor 1. By the far wall. Red. Says MORTA.");
        await m("A mason on an empty stomach builds wonky walls. Wonky walls are illegal in Blockton.");
        return;
      }
      h.morta = true;
      await m("My lunchbox! Cheese sandwich, square cut! Now THAT'S a foundation.");
      await say("(Mason Morta eats in four bites, then lays the walls in about four seconds. Thunk-thunk-thunk-thunk.)");
      await this.houseCheck();
    },
    async slate() {
      const h = S().resHouse = S().resHouse || {}, s = (t) => say("ROOFER SLATE", t);
      if (h.slate) { await s("Roof's on. I didn't look down once. Okay, once. It was fine. I was fine."); return; }
      await s("I'm the roofer. I'm scared of heights. It's a whole thing. Can you set the last roof blocks? Just... stack them. Neatly.");
      const p = await choose(["I'll stack them.", "Maybe later."]);
      if (p !== 0) { await s("Okay. I'll stand here. On the ground. Where it's nice."); return; }
      const ok = await TB.RES_ARCADE({ title: "STACK THE ROOF", need: 3, zone: 0.22, speed: 0.9, lives: 2, color: "#e04848" });
      if (!ok) { await s("A tile slid off! It's okay! It landed on Plank. He's fine. Again?"); return; }
      h.slate = true;
      await s("Perfectly level! You're a natural! I'm going to go stand somewhere very low to celebrate.");
      await this.houseCheck();
    },
    async houseCheck() {
      const h = S().resHouse || {};
      const n = ["morta", "plank", "slate"].filter((k) => h[k]).length;
      if (n < 3) { await notice("House: " + n + " of 3 builders done"); return; }
      if (TB.flag("RES_HOUSE_DONE")) return;
      TB.setFlag("RES_HOUSE_DONE");
      await say("(The scaffolding comes down. A finished cube house! A family of Pixcubes hops in and immediately rearranges the furniture.)");
      await say("MASON MORTA", "Not starting over. Just one block at a time. Tell Bex. She needs to hear it from someone who isn't us.");
      TB.give("pixelink", 3); S().coins += 1500; await notice("Got 3 Pixel Ink and 1,500 coins!");
    },

    journalRows() {
      const rows = [];
      if (TB.flag("RES_M03") && !TB.flag("RES_UNDO_1")) rows.push({ label: "○ The Turbo Loop Grand Prix", sub: "Go east from Sporeburg. The race starts in the grandstand." });
      if (TB.flag("RES_UNDO_1") && !TB.flag("RES_SEAL_1")) { rows.push({ label: "Split Seal (Speedrunner Zip)", sub: "Turbo Loop Pit Garage", dim: true }); rows.push(...K.rows(this.zipList())); }
      if (TB.flag("RES_SEAL_1") && !TB.flag("RES_SEAL_2")) {
        rows.push({ label: "Block Seal (Builder Bex)", sub: TB.flag("RES_BEX_MET") ? "Blockton town square" : "Go east from Turbo Loop to Blockton", dim: true });
        if (TB.flag("RES_BEX_MET")) rows.push(...K.rows(this.bexList()));
      }
      return rows;
    },
  };
  TB.RES_JOURNAL.push(() => TB.RES2.journalRows());
})(window.TB);

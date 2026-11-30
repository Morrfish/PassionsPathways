// Taleborn: Respawn Reach part 1 (owner 2026-11-30: "Can we go ahead and just build the remainder of the game?").
// The Realm of every game anyone ever played past bedtime: the Rift Gate's new stop, the Start Screen and
// Level 0-1, the Tutorial Meadow (arrival route), RES-M01 "Press Start" with TIPS, Spawn Point (ten buildings,
// four errands), Level 1-1 Plains and RES-M02 "High Score" (the catching twist), Sporewood, and Sporeburg with
// RES-M03 "Lost Save Data".
// Story source: story/06_RESPAWN_REACH.md (main missions, NPC lines, and "Realm layout" at the end).
// Levels: Respawn Reach is built as the fifth Realm, so its teams continue Pantheos's ladder (Pacts were Lv 80):
// wild Echoes 77 to 82, Seal aces 81, 83, 85 and 86, Admin Undo's ace 87, the Sovereigns 86 (Pacts 88).
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, T = 64;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const K = TB.KIT("Respawn Reach", { battleBg: "pixel", floor: "#e8e0c8", floor2: "#d8ceb0", wall: "#f4f0e0", carpet: "#3a7ae0" });
  const { mon, raw, G, rect, put, strs, beat, tr, room, door, out, inn, fadeTo } = K;
  const L = TB.LOOKS;
  Object.assign(L, {
    tips: { shirt: "#3a7ae0", hair: "#ffffff", pants: "#3a7ae0", skin: "#ffffff" },
    undo: { shirt: "#8a8a92", hood: "#5a5a66", pants: "#2a2a36", skin: "#e8c8a8" },
    gamer: { shirt: "#3ad06a", hair: "#2a1a10", hat: "#e04848", pants: "#2a3a6a" },
    gamer2: { shirt: "#f2c232", hair: "#6a3a1a", pants: "#4a2a6a" },
    gamer3: { shirt: "#e04898", hair: "#1a1a2a", hat: "#3ad0d0", pants: "#2a2a3a" },
    pixfarmer: { shirt: "#8ab04a", hair: "#4a3a2a", hat: "#e8c870", pants: "#3a5ad0" },
    shroomfolk: { shirt: "#f4ecd8", hair: "#ffffff", hat: "#e04848", pants: "#8a5a3a" },
    hana: { shirt: "#ff8fb8", hair: "#3a2a1a", hat: "#3a7ae0", pants: "#2a2a3a" },
    truffle: { shirt: "#8a5a3a", hair: "#e8e8e8", beard: "#ffffff", hat: "#c8a060" },
  });

  // ---------- items ----------
  Object.assign(TB.ITEMS, {
    pixelink: { name: "Pixel Ink", desc: "Chunky 8-bit Ink. Much stronger in Respawn Reach, and High Score rounds give you a bonus life.", ink: 1.0, realmInk: "Respawn Reach", price: 450 },
    goldring: { name: "Gold Ring", desc: "A spinning gold ring. Somebody in Spawn Point counts them. A Boostgolin holding 50 Ascends.", key: true, price: 0 },
    rocketpop: { name: "Rocket Pop", desc: "A three-color ice pop from the Turbo Loop grandstand. Restores 120 HP.", heal: 120, price: 500 },
    pixelberry: { name: "Pixel Berry", desc: "A square berry. Very crunchy. Restores 60 HP.", heal: 60, price: 250 },
    invincistar: { name: "Invinci-Star", desc: "A star that hums a happy tune. A Flarecap Ascends with it at Lv 42+.", evo: "Invinci-Star", price: 0 },
    heroleaf: { name: "Hero Leaf", desc: "A leaf with a tiny cape. A Starcap Ascends with it at Lv 55+.", evo: "Hero Leaf", price: 0 },
    powerpellet: { name: "Power Pellet", desc: "A big glowing dot from the Pellet Maze. A Pelletron Ascends with it.", evo: "Power Pellet", price: 0 },
    ancientblade: { name: "Ancient Blade", desc: "A sword from the Lag Temple. A Keeperko Ascends with it at Lv 51+.", evo: "Ancient Blade", price: 0 },
  });
  const ring = (n) => { TB.give("goldring", n); S().resRings = (S().resRings || 0) + n; };

  // ---------- High Score (RES-M02): Pixel Echoes treat the Rune Ring as an arcade round ----------
  const GAME = { Chompip: "Dodge", Quadlet: "Stack", Pixcube: "Stack", Bitling: "Rhythm", Shroomy: "Rhythm", Invadink: "Dodge", Snoutle: "Stack", Paddlay: "Rhythm", Vectink: "Dodge" };
  const prevHook = TB.wildHook;
  TB.wildHook = async function (m) {
    const map = TB.world.map;
    if (!map || map.realm !== "Respawn Reach") return prevHook ? prevHook.apply(this, arguments) : null;
    const c = TB.CREATURES[m.species];
    if (!TB.flag("RES_TWIST") || !c || c.types.indexOf("Pixel") < 0) return null;
    return { highScore: GAME[c.line] || ["Dodge", "Stack", "Rhythm"][m.species.length % 3] };
  };

  // ---------- a little arcade cabinet, outside battle: Stack Attack, Pellet Maze, laps, Rhythm rounds ----------
  // TB.RES_ARCADE({ title, need, zone, speed, lives }) resolves true on a clear.
  TB.RES_ARCADE = function (o) {
    o = Object.assign({ title: "STACK ATTACK", need: 3, zone: 0.22, speed: 0.9, lives: 1, color: "#5aff8a" }, o || {});
    if (TB.DBG && TB.DBG.alwaysCatch) return Promise.resolve(true);
    return new Promise((resolve) => {
      let x = 0, dir = 1, hits = 0, lives = o.lives, zs = 0.2 + Math.random() * 0.55, done = false, msg = "", msgT = 0, sp = o.speed;
      const W = 1920, H = 1080, bx = 360, bw = 1200, by = 520;
      const scene = {
        full: true, modal: true,
        update(dt) { if (!done) { x += dir * sp * dt; if (x > 1) { x = 1; dir = -1; } if (x < 0) { x = 0; dir = 1; } } if (msgT > 0) msgT -= dt; },
        draw() {
          ctx.fillStyle = "#101028"; ctx.fillRect(0, 0, W, H);
          for (let i = 0; i < 40; i++) { ctx.fillStyle = i % 2 ? "#1a1a40" : "#14143a"; ctx.fillRect(0, i * 27, W, 27); }
          TB.text(o.title, W / 2, 150, 72, o.color, "center", 900);
          TB.text("SCORE " + String(hits * 1000).padStart(6, "0") + "    LIVES " + "♥".repeat(lives + 1), W / 2, 260, 40, "#fff", "center", 800);
          TB.rr(bx, by, bw, 90, 12, "#2a2a5a", "#ffffff", 6);
          ctx.fillStyle = o.color; ctx.fillRect(bx + zs * bw, by + 6, o.zone * bw, 78);
          ctx.fillStyle = "#ffffff"; ctx.fillRect(bx + x * bw - 8, by - 30, 16, 150);
          for (let i = 0; i < o.need; i++) TB.rr(W / 2 - o.need * 50 + i * 100 + 10, 700, 70, 70, 10, i < hits ? o.color : "#3a3a6a", "#fff", 4);
          TB.text("Press OK when the bar is in the green!", W / 2, 840, 40, "#c8c8ff", "center", 700);
          if (msgT > 0) TB.text(msg, W / 2, 400, 80, "#ffd36a", "center", 900);
          TB.hits = [{ x: 0, y: 0, w: W, h: H, fn: () => scene.key("ok") }];
        },
        key(k) {
          if (k !== "ok" || done) return;
          if (x >= zs && x <= zs + o.zone) {
            hits++; msg = hits >= o.need ? "CLEAR!" : "NICE!"; msgT = 0.7; sp *= 1.18; zs = 0.1 + Math.random() * (0.8 - o.zone);
            if (hits >= o.need) { done = true; setTimeout(() => { TB.pop(scene); TB.hits = []; resolve(true); }, 800); }
          } else if (lives > 0) { lives--; msg = "AGAIN?"; msgT = 0.8; zs = 0.1 + Math.random() * (0.8 - o.zone); }
          else { done = true; msg = "GAME OVER"; msgT = 1; setTimeout(() => { TB.pop(scene); TB.hits = []; resolve(false); }, 1000); }
        },
      };
      TB.push(scene);
    });
  };

  // ---------- the Rift Gate gets a new stop ----------
  TB.RIFT_DEST.push({ name: "Respawn Reach", map: "res_start", x: 12, y: 30, ok: () => TB.flag("PAN_SHARD") || TB.flag("RES_ARRIVED") });

  // ---------- drawing ----------
  function drawQ(px, py, t, hit) {
    const y = py + (hit ? 0 : Math.sin(t * 3) * 3);
    TB.rr(px + 6, y + 4, 52, 52, 6, hit ? "#a8785a" : "#f2b632", "#5a3a1a", 4);
    if (!hit) TB.text("?", px + 32, y + 8, 40, "#fff", "center", 900);
  }
  function drawCrystal(px, py, t, on) {
    const y = py - 30 + Math.sin(t * 2) * 4;
    ctx.fillStyle = on ? "#5aff8a" : "#ffffff"; ctx.strokeStyle = on ? "#1a8a4a" : "#a0a0a8"; ctx.lineWidth = 4;
    if (!on) ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(px + 32, y); ctx.lineTo(px + 54, y + 34); ctx.lineTo(px + 32, y + 72); ctx.lineTo(px + 10, y + 34); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
    if (on) { ctx.fillStyle = "rgba(90,255,138," + (0.2 + 0.15 * Math.sin(t * 4)) + ")"; ctx.beginPath(); ctx.arc(px + 32, y + 36, 46, 0, 7); ctx.fill(); }
  }
  function drawCow(px, py, t) {
    TB.rr(px + 8, py + 18, 48, 34, 4, "#ffffff", "#2a2a2a", 3);
    ctx.fillStyle = "#2a2a2a"; ctx.fillRect(px + 16, py + 24, 12, 10); ctx.fillRect(px + 36, py + 34, 10, 10);
    TB.rr(px + 46, py + 12 + (Math.floor(t * 2) % 2) * 2, 18, 18, 3, "#ffffff", "#2a2a2a", 3);
    ctx.fillStyle = "#2a2a2a"; ctx.fillRect(px + 12, py + 52, 6, 8); ctx.fillRect(px + 44, py + 52, 6, 8);
  }
  function drawGlitch(px, py, t) {
    if (Math.floor(t * 8) % 3 === 0) return;
    const cols = ["#ff00ff", "#00ffaa", "#000000", "#ffffff"];
    for (let i = 0; i < 6; i++) { ctx.fillStyle = cols[(i + Math.floor(t * 10)) % 4]; ctx.fillRect(px + (i * 13) % 52, py + 8 + (i * 23) % 44, 14, 12); }
  }
  function drawTips(px, py, t) {
    const y = py - 10 + Math.sin(t * 3) * 4;
    TB.rr(px + 4, y, 56, 40, 6, "#ffffff", "#3a7ae0", 5);
    ctx.fillStyle = "#2a2030"; ctx.fillRect(px + 20, y + 14, 6, 10); ctx.fillRect(px + 38, y + 14, 6, 10);
  }
  function drawGate(px, py, t) {
    TB.rr(px - 10, py - 70, 2 * T + 20, 120, 8, "#101028", "#5aff8a", 5);
    if (Math.floor(t * 2) % 2 === 0 || TB.flag("RES_ARRIVED")) TB.text("PRESS START", px + T, py - 36, 30, "#5aff8a", "center", 900);
  }
  function drawPipe(px, py) { TB.rr(px + 4, py + 6, 56, 58, 4, "#3ac04a", "#1a6a2a", 4); TB.rr(px, py, 64, 20, 4, "#4ad05a", "#1a6a2a", 4); }
  const PIX = { grass: "#7ad04a", grass2: "#6ac03a", path: "#e0c080", tall: "#4aa83a", wall: "#c8a878", water: "#4ab0f0", battleBg: "pixel", realm: "Respawn Reach", signOnGrass: true };

  // ======================================================================
  //  THE START SCREEN and LEVEL 0-1, THE TUTORIAL MEADOW (arrival route)
  // ======================================================================
  const QB = [[5, 17], [18, 14], [7, 5], [20, 2]]; // the Tutorial Meadow's coin blocks (Item Shop errand)
  (function () {
    const W = 24, H = 34;
    const g = G(W, H, ".");
    rect(g, 0, 0, 0, 27, "#"); rect(g, W - 1, 0, W - 1, 27, "#");
    rect(g, 0, 28, W - 1, H - 1, "x"); rect(g, 9, 28, 14, 31, ".");
    rect(g, 11, 0, 12, 31, "=");
    rect(g, 2, 20, 8, 25, '"'); rect(g, 15, 18, 21, 24, '"'); rect(g, 3, 9, 9, 14, '"'); rect(g, 15, 4, 20, 10, '"');
    for (const [x, y] of [[3, 2], [4, 2], [9, 1], [16, 13], [17, 13], [2, 17], [20, 26], [3, 27], [9, 18], [14, 8]]) put(g, x, y, "#");
    put(g, 11, 32, "|"); put(g, 12, 32, "|"); rect(g, 10, 32, 13, 32, "|");
    put(g, 13, 2, "n");
    TB.MAPS.res_start = Object.assign({}, PIX, {
      name: "Level 0-1: the Tutorial Meadow", tiles: strs(g),
      encounters: { rate: 0.12, table: [["Rollpip", 77, 79, 4], ["Quadlet", 77, 79, 4], ["Chompip", 77, 79, 4], ["Bitling", 78, 79, 2], ["Shroomy", 78, 80, 1]] },
      buildings: [],
      signs: [{ x: 13, y: 2, text: ["SPAWN POINT: just ahead! TIP: Signs are tutorials too. You're reading one right now. Good job."] }],
      warps: [{ x: 11, y: 0, to: "res_spawn", tx: 17, ty: 26, dir: "up" }, { x: 12, y: 0, to: "res_spawn", tx: 18, ty: 26, dir: "up" }],
      objects: [
        { x: 11, y: 32, draw: (px, py, t) => drawGate(px, py, t), use: () => TB.STORY.riftGate() }, { x: 12, y: 32, use: () => TB.STORY.riftGate() },
        { x: 14, y: 27, draw: (px, py, t) => drawCrystal(px, py, t, TB.flag("RES_SHARD")), use: async () => {
          await say(TB.flag("RES_SHARD") ? "(The Save Point glows green. A chime: 'PROGRESS SAVED!')" : "(A Save Point crystal, grey and blank. It doesn't chime.)");
        } },
        ...QB.map(([x, y], i) => ({ x, y, draw: (px, py, t) => drawQ(px, py, t, (S().resQ || {})[i]), use: () => TB.RES.qblock(i) })),
      ],
      npcs: [
        { id: "rs_tips", x: 9, y: 29, look: L.tips, drawFn: (px, py, t) => drawTips(px, py, t), dir: "down", cond: () => TB.flag("RES_ARRIVED"), talk: async () => {
          await say("TIPS", "TIP: Resting is free! TIP: Resting is ALWAYS free. That's the best tip I have.");
          TB.healParty(); S().lastHeal = { map: "res_start", x: 12, y: 30 };
          await say("(Your Echoes are fully rested!)");
        } },
        tr({ id: "rs_frames", x: 10, y: 22, look: L.gamer, dir: "right", trainer: { id: "rs_frames", name: "SPEEDRUN KID FRAMES", sight: 3, team: () => [mon("Rollpip", 79), mon("Chompip", 79)],
          intro: ["Our sprites touched! That's a battle! It's in the manual!"], winLines: ["Okay, that was a frame-perfect loss. Respect."], prize: 1500, after: ["I'm going to reset and try again. That's what resetting is FOR."] } }),
        tr({ id: "rs_bea", x: 14, y: 16, look: L.gamer3, dir: "left", trainer: { id: "rs_bea", name: "BUTTON-MASHER BEA", sight: 3, team: () => [mon("Quadlet", 79), mon("Chompip", 79), mon("Rollpip", 80)],
          intro: ["I don't read the moves! I just press ALL the buttons!"], winLines: ["Maybe I should... read the moves. Ew. Reading."], prize: 1550 } }),
        tr({ id: "rs_carl", x: 10, y: 10, look: L.gamer2, dir: "right", trainer: { id: "rs_carl", name: "COMPLETIONIST CARL", sight: 3, team: () => [mon("Bitling", 79), mon("Quadlet", 79), mon("Rollpip", 79), mon("Chompip", 79)],
          intro: ["I have one of every Echo in this meadow. 100%. Wanna see?"], winLines: ["Now I have 100% of the losses too. Still counts!"], prize: 1600 } }),
        tr({ id: "rs_npc", x: 13, y: 5, look: L.kid, dir: "down", trainer: { id: "rs_npc", name: "NPC NPC", sight: 2, team: () => [mon("Shroomy", 80), mon("Bitling", 80)],
          intro: ["Hello. I am NPC. My name is NPC. My parents were very literal."], winLines: ["I will now say the same line forever. Hello. I am NPC."], prize: 1600, after: ["Hello. I am NPC. ...I'm kidding. I can say other things. I just don't."] } }),
      ],
      onEnter: async () => {
        TB.banner(TB.world.py > 27 * T ? "The Start Screen" : "Level 0-1: the Tutorial Meadow");
        if (!TB.flag("RES_ARRIVED")) await TB.RES.m01();
      },
    });
  })();

  // ======================================================================
  //  SPAWN POINT (ten buildings)
  // ======================================================================
  const SB = {
    inn: { x: 3, y: 2, w: 5, h: 4, roof: "#e04848", wall: "#fff4e8", label: "Save Point Inn" },
    shop: { x: 10, y: 2, w: 5, h: 4, roof: "#3a7ae0", wall: "#eef2ff", label: "Ink Shop" },
    item: { x: 21, y: 2, w: 5, h: 4, roof: "#f2b632", wall: "#fff8e0", label: "Item Shop" },
    mayor: { x: 28, y: 2, w: 6, h: 5, roof: "#8a4ad0", wall: "#f4eefc", label: "Mayor's House" },
    homeA: { x: 3, y: 8, w: 4, h: 3, roof: "#3ac04a", wall: "#f4f0e0", label: "House" },
    homeB: { x: 28, y: 9, w: 4, h: 3, roof: "#e0803a", wall: "#f4f0e0", label: "House" },
    barn: { x: 2, y: 17, w: 7, h: 5, roof: "#c83a3a", wall: "#f4e0c8", label: "Square Cow Barn" },
    bug: { x: 10, y: 17, w: 5, h: 4, roof: "#2a2a3a", wall: "#e0e0e8", label: "Bug Report Office" },
    options: { x: 21, y: 17, w: 6, h: 4, roof: "#5a6a7a", wall: "#eef0f4", label: "Options Menu Hall" },
    school: { x: 28, y: 17, w: 6, h: 5, roof: "#3a9ad0", wall: "#f0f8ff", label: "Tutorial School" },
  };
  const COWS = [[31, 25], [13, 25], [24, 11]];
  const BUGS = [[19, 1], [7, 24], [33, 12]];
  (function () {
    const W = 36, H = 28;
    const g = G(W, H, ".");
    rect(g, 0, 0, W - 1, 0, "#"); rect(g, 0, 0, 0, H - 1, "#"); rect(g, W - 1, 0, W - 1, H - 1, "#"); rect(g, 0, H - 1, W - 1, H - 1, "#");
    rect(g, 1, 13, W - 1, 14, "="); rect(g, 17, 1, 18, H - 1, "=");
    put(g, 14, 9, "q");
    for (const [x, y] of [[9, 9], [24, 8], [33, 24], [1, 25], [21, 24], [26, 24], [8, 25]]) put(g, x, y, "#");
    rect(g, 22, 25, 25, 26, '"');
    put(g, 16, 12, "n");
    const B = SB;
    TB.MAPS.res_spawn = Object.assign({}, PIX, {
      name: "Spawn Point", tiles: strs(g),
      buildings: [door(B.inn, "res_inn"), door(B.shop, "res_shop"), door(B.item, "res_item"), door(B.mayor, "res_mayor"), door(B.homeA, "res_homea"), door(B.homeB, "res_homeb"),
        door(B.barn, "res_barn"), door(B.bug, "res_bug"), door(B.options, "res_options"), door(B.school, "res_school")],
      signs: [{ x: 16, y: 12, text: ["SPAWN POINT. Population: everyone who ever pressed New Game.", "EAST: Level 1-1 Plains. SOUTH: the Tutorial Meadow and the Start Screen."] }],
      warps: [
        { x: 17, y: H - 1, to: "res_start", tx: 11, ty: 1, dir: "down" }, { x: 18, y: H - 1, to: "res_start", tx: 12, ty: 1, dir: "down" },
        { x: W - 1, y: 13, to: "res_plains", tx: 1, ty: 5, dir: "right" }, { x: W - 1, y: 14, to: "res_plains", tx: 1, ty: 6, dir: "right" },
      ],
      objects: [
        { x: 14, y: 9, use: async () => { await say("(A stone well. A sign on it says: WELL.)"); await say("(You look down. A sign at the bottom says: STILL WELL.)"); } },
        { x: 8, y: 11, draw: (px, py, t) => drawCrystal(px, py, t, TB.flag("RES_SHARD")), use: async () => {
          await say(TB.flag("RES_SHARD") ? "(Spawn Point's save crystal. It glows green and chimes: 'PROGRESS SAVED!')" : "(Spawn Point's save crystal. It's a flat white sketch. Innkeeper Hartley keeps patting it.)");
        } },
        ...COWS.map(([x, y], i) => ({ x, y, cond: () => !(S().resCows || {})[i], draw: (px, py, t) => drawCow(px, py, t), use: () => TB.RES.cow(i) })),
        ...BUGS.map(([x, y], i) => ({ x, y, cond: () => TB.flag("RES_BUGS_ON") && !(S().resBugs || {})[i], draw: (px, py, t) => drawGlitch(px, py, t), use: () => TB.RES.bug(i) })),
      ],
      npcs: [
        { id: "sp_bales", x: 6, y: 15, look: L.pixfarmer, dir: "down", talk: async () => {
          await say("FARMER BALES", TB.flag("RES_SHARD") ? "Saved before I fed the pigs. Fed the pigs. Tripped. Respawned. Beautiful day." : "I was gonna save before I fed the pigs. Now if I trip, that's it? I'm walking VERY carefully.");
        } },
        { id: "sp_dev", x: 20, y: 15, look: L.kid, dir: "left", talk: async () => {
          await say("KID (DEV)", TB.flag("RES_SHARD") ? "I took my big risk today! I jumped off the barn! I respawned! It was the BEST." : "Mom says if you can't save, you can't take risks. I wanted to take a risk today. It was gonna be a big one.");
        } },
        { id: "sp_ringman", x: 13, y: 15, look: L.gamer2, dir: "down", talk: async () => {
          const n = S().resRings || 0;
          await say("RING COUNTER RICK", "Rings! How many rings do you have? Let me count. " + n + "! " + (n >= 50 ? "FIFTY! A Boostgolin would Ascend holding that many!" : "Get to fifty. A Boostgolin holding fifty Ascends. I've seen it. I cried."));
        } },
        tr({ id: "sp_grandson", x: 25, y: 15, look: L.gamer, dir: "left", trainer: { id: "sp_grandson", name: "SPEEDY SAMMY", sight: 2, team: () => [mon("Rollpip", 80), mon("Dashadillo", 80), mon("Spinnip", 80)],
          intro: ["I'm the Mayor's grandson! I'm gonna speedrun Turbo Loop one day! Warm-up battle!"], winLines: ["Okay, that's a personal worst. Grandpa's gonna laugh."], prize: 1600 } }),
      ],
      onEnter: async () => {
        TB.banner("Spawn Point");
        if (TB.flag("RES_ARRIVED") && !TB.flag("RES_M01_TOWN")) await TB.RES.m01town();
      },
    });
  })();
  const sx = (b) => out(b, "res_spawn");
  inn("res_inn", "Save Point Inn", L.nurse, "INNKEEPER HARTLEY", ["Your progress has been sav... no. Not until the crystal works. But the beds still heal! Rest up."], sx(SB.inn), "inn");
  inn("res_shop", "Spawn Point Ink Shop", L.shop, "CLERK BYTE", ["Pixel Ink! Eight bits of pure catching power. Also regular Ink, for people who like regular."], sx(SB.shop), "shop",
    ["pixelink", "fineink", "plainink", "pixelberry", "rocketpop", "tonic"]);
  room("res_item", { name: "Item Shop", exit: sx(SB.item), floor: "#fff4d0", carpet: "#f2b632",
    build: (g) => { rect(g, 1, 1, 9, 1, "K"); rect(g, 3, 3, 7, 3, "T"); },
    extra: { npcs: [{ id: "sp_itemk", x: 5, y: 2, look: L.shop, dir: "down", talk: () => TB.RES.itemShop() }] } });
  room("res_mayor", { name: "Mayor's House", exit: sx(SB.mayor), floor: "#f4eefc", carpet: "#8a4ad0",
    build: (g) => { rect(g, 1, 1, 2, 1, "K"); rect(g, 4, 2, 6, 2, "T"); put(g, 9, 1, "B"); },
    extra: { npcs: [{ id: "sp_mayor", x: 5, y: 3, look: L.elder, dir: "down", talk: async () => {
      await say("MAYOR SQUARE", "Welcome to Spawn Point, the first town of every adventure! Everyone starts here. Even me. I never left.");
      await say("MAYOR SQUARE", TB.flag("RES_SEAL_1") ? "My grandson Sammy says you beat Zip! He made you a fan sign. It says 'FAST.' That's all. It's very nice." : "My grandson Sammy wants to be a speedrunner like Zip at Turbo Loop. He runs everywhere. Even to bed.");
    } }] } });
  room("res_homea", { name: "House", w: 9, h: 7, exit: sx(SB.homeA), carpet: "#3ac04a", build: (g) => { put(g, 1, 1, "B"); rect(g, 5, 1, 7, 1, "K"); },
    extra: { npcs: [{ id: "sp_mom", x: 4, y: 2, look: L.granny, dir: "down", talk: async () => {
      await say("MOM (OF DEV)", "Have you seen my kid? Says he wants to take a big risk today. I said 'not without a save.' He said 'Mom.' Like that. 'MOM.'");
    } }] } });
  room("res_homeb", { name: "House", w: 9, h: 7, exit: sx(SB.homeB), carpet: "#e0803a", build: (g) => { put(g, 7, 1, "B"); rect(g, 1, 1, 3, 1, "K"); },
    extra: { npcs: [{ id: "sp_gamerdad", x: 4, y: 3, look: L.gamer2, dir: "down", talk: async () => {
      await say("RETIRED PRO PEDRO", "I used to play twelve hours a day. Now I play twelve minutes and take a nap. Both are valid.");
    } }] } });
  room("res_barn", { name: "Square Cow Barn", w: 13, h: 8, exit: sx(SB.barn), floor: "#e8d0a8", carpet: "#c83a3a",
    build: (g) => { rect(g, 1, 1, 4, 2, "m"); rect(g, 8, 1, 11, 2, "m"); },
    extra: {
      objects: [0, 1, 2].map((i) => ({ x: 2 + i * 4, y: 1, cond: () => !!(S().resCows || {})[i], draw: (px, py, t) => drawCow(px, py, t), use: async () => { await say("(A square cow, home in its square stall. 'Moo.' It's a square moo.)"); } })),
      npcs: [tr({ id: "sp_pat", x: 6, y: 4, look: L.pixfarmer, dir: "down", trainer: { id: "sp_pat", name: "BARN KID PIXEL PAT", sight: 1, team: () => [mon("Pixcube", 80), mon("Chompip", 80), mon("Quadlet", 81)],
        intro: ["Three of our square cows wandered off! Square cows can't turn corners. Battle first, then help? Pleeeease?"], winLines: ["You're strong! Strong enough to push a square cow!"], prize: 1600,
        after: ["Push the cows back! Walk up and talk to them. They follow you home. They're very polite."], afterFn: () => TB.RES.cowsCheck() } })],
    } });
  room("res_bug", { name: "Bug Report Office", exit: sx(SB.bug), floor: "#e0e0e8", carpet: "#2a2a3a",
    build: (g) => { rect(g, 1, 1, 3, 1, "K"); rect(g, 7, 1, 9, 1, "K"); rect(g, 4, 3, 6, 3, "T"); },
    extra: { npcs: [{ id: "sp_bugsby", x: 5, y: 2, look: L.scholar, dir: "down", talk: () => TB.RES.bugsby() }] } });
  room("res_options", { name: "Options Menu Hall", w: 13, h: 8, exit: sx(SB.options), floor: "#eef0f4", carpet: "#5a6a7a",
    build: (g) => { rect(g, 2, 2, 4, 2, "T"); rect(g, 8, 2, 10, 2, "T"); },
    extra: { npcs: [
      { id: "sp_opt1", x: 3, y: 3, look: L.student, dir: "down", talk: async () => { await say("TEXT SPEED TESS", "I'm in charge of text speed. Slow, Medium, Fast. Everyone picks Fast. I'm FINE about it."); } },
      { id: "sp_opt2", x: 9, y: 3, look: L.student2, dir: "down", talk: async () => {
        await say("VOLUME VERNON", "Music volume, sound volume, voice volume! I keep them all at seven. Seven is the friendliest number.");
        const p = await choose(["Turn it up to 11.", "Seven is good."]);
        await say("VOLUME VERNON", p === 0 ? "ELEVEN?! ...The dial doesn't go that high. But I respect the energy." : "SEVEN. A person of taste.");
      } },
    ] } });
  room("res_school", { name: "Tutorial School", w: 13, h: 9, exit: sx(SB.school), floor: "#f0f8ff", carpet: "#3a9ad0",
    build: (g) => { rect(g, 3, 1, 9, 1, "K"); for (const x of [2, 4, 8, 10]) put(g, x, 4, "T"); },
    extra: { npcs: [
      { id: "sp_teacher", x: 6, y: 2, look: L.professor, dir: "down", talk: () => TB.RES.teacher() },
      { id: "sp_pupil", x: 3, y: 5, look: L.kid, dir: "up", talk: async () => { await say("PUPIL PIXEL", "Today we learned that pressing B cancels things. I pressed B on my homework. It's gone."); } },
    ] } });

  // ======================================================================
  //  LEVEL 1-1 PLAINS
  // ======================================================================
  const PB = [[5, 2], [9, 2], [17, 9], [24, 2], [31, 9], [35, 3]]; // floating ? blocks with Gold Rings
  (function () {
    const W = 40, H = 12;
    const g = G(W, H, ".");
    rect(g, 0, 0, W - 1, 0, "#"); rect(g, 0, H - 1, W - 1, H - 1, "#");
    rect(g, 0, 5, W - 1, 6, "=");
    rect(g, 3, 7, 8, 10, '"'); rect(g, 12, 1, 16, 4, '"'); rect(g, 20, 7, 26, 10, '"'); rect(g, 28, 1, 33, 4, '"');
    for (const [x, y] of [[11, 8], [19, 3], [27, 8], [37, 8], [2, 2]]) put(g, x, y, "P");
    TB.MAPS.res_plains = Object.assign({}, PIX, {
      name: "Level 1-1 Plains", tiles: strs(g),
      encounters: { rate: 0.12, table: [["Rollpip", 78, 80, 4], ["Quadlet", 78, 80, 4], ["Chompip", 78, 80, 4], ["Hopduck", 78, 80, 2], ["Shroomy", 79, 80, 1]] },
      buildings: [],
      warps: [
        { x: 0, y: 5, to: "res_spawn", tx: 34, ty: 13, dir: "left" }, { x: 0, y: 6, to: "res_spawn", tx: 34, ty: 14, dir: "left" },
        { x: W - 1, y: 5, to: "res_sporewood", tx: 1, ty: 11, dir: "right" }, { x: W - 1, y: 6, to: "res_sporewood", tx: 1, ty: 12, dir: "right" },
      ],
      objects: [
        ...[[11, 8], [19, 3], [27, 8], [37, 8], [2, 2]].map(([x, y]) => ({ x, y, draw: (px, py) => drawPipe(px, py), use: async () => { await say("(A green pipe. You lean over and shout into it. Far, far below, something shouts back: 'HELLO?')"); } })),
        ...PB.map(([x, y], i) => ({ x, y, draw: (px, py, t) => drawQ(px, py, t, (S().resPB || {})[i]), use: async () => {
          const d = S().resPB = S().resPB || {};
          if (d[i]) { await say("(An empty block. It went 'clunk.')"); return; }
          d[i] = true; ring(3); await say("(You bonk the block from below. Three Gold Rings pop out! Ding ding ding!)");
        } })),
      ],
      npcs: [
        { id: "pl_hana", x: 6, y: 4, look: L.hana, dir: "down", talk: async () => {
          if (!TB.flag("RES_TWIST")) return TB.RES.m02();
          await say("HI-SCORE HANA", "Remember: beat its score and it joins you! And if you miss, it usually says 'Again?' Usually.");
        } },
        tr({ id: "pl_cora", x: 14, y: 7, look: L.gamer3, dir: "down", trainer: { id: "pl_cora", name: "COIN COLLECTOR CORA", sight: 2, team: () => [mon("Chompip", 80), mon("Quadlet", 80), mon("Hopduck", 81)],
          intro: ["Every coin in this level is MINE. Every battle too!"], winLines: ["You can have this one. I'll get the next hundred."], prize: 1600 } }),
        tr({ id: "pl_brandt", x: 23, y: 4, look: L.gamer, dir: "down", trainer: { id: "pl_brandt", name: "BLOCK-BOPPER BRANDT", sight: 2, team: () => [mon("Pixcube", 80), mon("Quadlet", 81)],
          intro: ["I bop blocks with my head! I'm fine! I think I'm fine!"], winLines: ["...Okay, I'm seeing stars. Little pixel stars."], prize: 1600 } }),
        tr({ id: "pl_skip", x: 33, y: 7, look: L.challenger, dir: "left", trainer: { id: "pl_skip", name: "SPEEDRUNNER-IN-TRAINING SKIP", sight: 3, team: () => [mon("Rollpip", 81), mon("Hopduck", 81), mon("Dashadillo", 81)],
          intro: ["I'm training to race Zip at Turbo Loop! You're my practice lap!"], winLines: ["Lap time: way too long. Back to training!"], prize: 1650 } }),
      ],
      onEnter: async () => {
        TB.banner("Level 1-1 Plains");
        if (TB.flag("RES_ARRIVED") && !TB.flag("RES_TWIST")) await TB.RES.m02();
      },
    });
  })();

  // ======================================================================
  //  SPOREWOOD and SPOREBURG
  // ======================================================================
  function drawShroom(px, py, t, big) {
    const s = big ? 1.6 : 1;
    ctx.fillStyle = "#f4ecd8"; ctx.fillRect(px + 24, py + 20, 16, 40);
    ctx.fillStyle = "#e04848"; ctx.beginPath(); ctx.ellipse(px + 32, py + 22, 30 * s, 22 * s, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(px + 22, py + 10, 5 * s, 0, 7); ctx.arc(px + 42, py + 6, 6 * s, 0, 7); ctx.fill();
  }
  (function () {
    const W = 30, H = 24;
    const g = G(W, H, ".");
    rect(g, 0, 0, W - 1, 0, "#"); rect(g, 0, H - 1, W - 1, H - 1, "#"); rect(g, 0, 0, 0, H - 1, "#"); rect(g, W - 1, 0, W - 1, H - 1, "#");
    put(g, 0, 11, "="); put(g, 0, 12, "=");
    rect(g, 0, 11, 14, 12, "="); rect(g, 13, 1, 14, 12, "="); rect(g, 13, 1, 23, 2, "="); rect(g, 22, 0, 23, 2, "=");
    rect(g, 2, 14, 10, 20, '"'); rect(g, 16, 5, 26, 10, '"'); rect(g, 3, 2, 9, 7, '"'); rect(g, 17, 14, 27, 21, '"');
    for (const [x, y] of [[11, 4], [11, 8], [16, 13], [6, 9], [25, 3], [27, 12], [12, 16], [20, 12]]) put(g, x, y, "#");
    TB.MAPS.res_sporewood = Object.assign({}, PIX, {
      name: "Sporewood", tiles: strs(g), grass: "#6ab84a", grass2: "#5aa83a", tall: "#3a8a2a",
      encounters: { rate: 0.13, table: [["Shroomy", 78, 80, 3], ["Questlet", 78, 80, 4], ["Chompip", 78, 80, 3], ["Psypossum", 78, 80, 2]] },
      buildings: [],
      warps: [
        { x: 0, y: 11, to: "res_plains", tx: 38, ty: 5, dir: "left" }, { x: 0, y: 12, to: "res_plains", tx: 38, ty: 6, dir: "left" },
        { x: 22, y: 0, to: "res_sporeburg", tx: 14, ty: 22, dir: "up" }, { x: 23, y: 0, to: "res_sporeburg", tx: 15, ty: 22, dir: "up" },
      ],
      objects: [
        ...[[11, 4], [11, 8], [16, 13], [6, 9], [25, 3], [27, 12], [12, 16], [20, 12]].map(([x, y], i) => ({ x, y, draw: (px, py, t) => drawShroom(px, py, t, i === 5) })),
        { x: 27, y: 12, use: async () => { await say("(The tallest mushroom in Sporewood. Its cap is way up there. Something small and red twinkles on top.)"); if (TB.RES.heart) await TB.RES.heart(0); } },
      ],
      npcs: [
        tr({ id: "sw_morella", x: 8, y: 12, look: L.shroomfolk, dir: "right", trainer: { id: "sw_morella", name: "MUSHROOM PICKER MORELLA", sight: 3, team: () => [mon("Shroomy", 80), mon("Questlet", 81)],
          intro: ["Don't step on the bounce caps! Unless you want to go WAY up. Battle?"], winLines: ["You bounced right over me."], prize: 1650 } }),
        tr({ id: "sw_vern", x: 15, y: 7, look: L.gamer2, dir: "left", trainer: { id: "sw_vern", name: "VINE SWINGER VERN", sight: 3, team: () => [mon("Questlet", 81), mon("Chompip", 81), mon("Psypossum", 81)],
          intro: ["AAAAH-ah-AAAAAH! ...Sorry. I yell when I swing. And when I battle."], winLines: ["aaah. (That's a small sad yell.)"], prize: 1700 } }),
        tr({ id: "sw_spencer", x: 20, y: 3, look: L.challenger3, dir: "down", trainer: { id: "sw_spencer", name: "SPORE SCOUT SPENCER", sight: 2, team: () => [mon("Shroomy", 81), mon("Shroomy", 81), mon("Jumpcap", 82)],
          intro: ["Scout's honor: I'll battle fair! Scout's other honor: I'll battle HARD!"], winLines: ["Earned my Losing Gracefully badge. It's my first badge."], prize: 1700 } }),
      ],
      onEnter: async () => { TB.banner("Sporewood"); },
    });
  })();

  const MB = {
    inn: { x: 3, y: 3, w: 5, h: 4, roof: "#e04848", wall: "#f4ecd8", label: "Healing Inn" },
    shop: { x: 10, y: 3, w: 5, h: 4, roof: "#3a7ae0", wall: "#f4ecd8", label: "Ink Shop" },
    truffle: { x: 20, y: 2, w: 6, h: 5, roof: "#8a5a3a", wall: "#f4ecd8", label: "Elder Truffle's" },
    homeA: { x: 3, y: 14, w: 4, h: 3, roof: "#e0b03a", wall: "#f4ecd8", label: "Cap House" },
    homeB: { x: 22, y: 14, w: 4, h: 3, roof: "#c84a9a", wall: "#f4ecd8", label: "Cap House" },
  };
  (function () {
    const W = 30, H = 24;
    const g = G(W, H, ".");
    rect(g, 0, 0, W - 1, 0, "#"); rect(g, 0, H - 1, W - 1, H - 1, "#"); rect(g, 0, 0, 0, H - 1, "#"); rect(g, W - 1, 0, W - 1, H - 1, "#");
    rect(g, 14, 9, 15, H - 1, "="); rect(g, 1, 10, W - 1, 11, "=");
    rect(g, 9, 17, 12, 20, '"');
    for (const [x, y] of [[1, 20], [27, 20], [18, 4], [27, 3]]) put(g, x, y, "#");
    put(g, 13, 13, "n");
    TB.MAPS.res_sporeburg = Object.assign({}, PIX, {
      name: "Sporeburg", tiles: strs(g), grass: "#6ab84a", grass2: "#5aa83a",
      buildings: [door(MB.inn, "res_sb_inn"), door(MB.shop, "res_sb_shop"), door(MB.truffle, "res_truffle"), door(MB.homeA, "res_sb_homea"), door(MB.homeB, "res_sb_homeb")],
      signs: [{ x: 13, y: 13, text: ["SPOREBURG. Mind the spores. They're friendly, but they get in your hair.", "EAST: Turbo Loop. SOUTH: Sporewood."] }],
      warps: [
        { x: 14, y: H - 1, to: "res_sporewood", tx: 22, ty: 1, dir: "down" }, { x: 15, y: H - 1, to: "res_sporewood", tx: 23, ty: 1, dir: "down" },
        { x: W - 1, y: 10, to: "res_turbo", tx: 1, ty: 12, dir: "right", cond: () => TB.flag("RES_M03") && !!TB.MAPS.res_turbo, blockedText: ["ELDER TRUFFLE: Not yet, sprout. Our crystal comes first. Then Turbo Loop."] },
        { x: W - 1, y: 11, to: "res_turbo", tx: 1, ty: 13, dir: "right", cond: () => TB.flag("RES_M03") && !!TB.MAPS.res_turbo, blockedText: ["ELDER TRUFFLE: Not yet, sprout. Our crystal comes first. Then Turbo Loop."] },
      ],
      objects: [
        ...[[18, 4], [27, 3], [1, 20], [27, 20]].map(([x, y]) => ({ x, y, draw: (px, py, t) => drawShroom(px, py, t, false) })),
        { x: 17, y: 13, draw: (px, py, t) => drawCrystal(px, py, t, TB.flag("RES_M03")), use: async () => {
          if (TB.flag("RES_M03")) { TB.healParty(); S().lastHeal = { map: "res_sporeburg", x: 17, y: 14 }; await say("(The Sporeburg Save Crystal spins and chimes: 'PROGRESS SAVED!' Your Echoes feel rested.)"); }
          else await say("(The Save Crystal is a blank white sketch. It squeaks when you touch it, like a rubbed-out pencil line.)");
        } },
      ],
      npcs: [
        { id: "sb_moss", x: 9, y: 12, look: L.shroomfolk, dir: "down", talk: async () => {
          await say("VILLAGER (MOSS)", TB.flag("RES_M03") ? "Potato! Ha! I still love saying new things. Turnip! Parsnip! Okay, I'm done. Spinach!" : "Welcome to Sporeburg! Welcome to Sporeburg! Welcome to Sporeburg!");
        } },
        { id: "sb_chanty", x: 20, y: 12, look: L.shroomfolk, dir: "left", talk: async () => {
          await say("VILLAGER (CHANTERELLE)", TB.flag("RES_M03") ? "I saved! Then I tried juggling! I dropped everything! I reloaded! I'm getting good!" : "Nice weather we're having. Nice weather we're having. Nice weath...");
        } },
        { id: "sb_kid", x: 11, y: 8, look: L.kid, dir: "right", talk: async () => {
          await say("SPORE KID", TB.flag("RES_M03") ? "A Shroomy ate a Grow Shroom and got HUGE! Well. Medium. Bigger than before!" : "Is it my turn? Is it my turn? Is it my turn?");
        } },
        tr({ id: "sb_porcini", x: 24, y: 18, look: L.shroomfolk, dir: "left", trainer: { id: "sb_porcini", name: "CAP COLLECTOR PORCINI", sight: 2, team: () => [mon("Jumpcap", 81), mon("Questlet", 81), mon("Shroomy", 82)],
          intro: ["I collect hats! Mushroom caps count! Battle me for my best cap!"], winLines: ["I tip my cap to you. I have eleven, so it's a lot of tipping."], prize: 1700 } }),
      ],
      onEnter: async () => {
        TB.banner("Sporeburg");
        if (TB.flag("RES_TWIST") && !TB.flag("RES_M03")) await TB.RES.m03();
      },
    });
  })();
  const bx = (b) => out(b, "res_sporeburg");
  inn("res_sb_inn", "Sporeburg Healing Inn", L.nurse, "NURSE PORTOBELLA", ["Lie down on a nice soft cap. Spores are good for you! Mostly!"], bx(MB.inn), "inn");
  inn("res_sb_shop", "Sporeburg Ink Shop", L.shop, "CLERK BUTTON", ["Pixel Ink, Grow Shrooms, and berries! Shrooms are for Shroomy only. Please don't eat them yourself. Again."], bx(MB.shop), "shop",
    ["pixelink", "fineink", "growshroom", "pixelberry", "rocketpop", "tonic"]);
  room("res_truffle", { name: "Elder Truffle's House", exit: bx(MB.truffle), floor: "#f0e4c8", carpet: "#8a5a3a",
    build: (g) => { rect(g, 1, 1, 3, 1, "K"); put(g, 9, 1, "B"); rect(g, 4, 3, 6, 3, "T"); },
    extra: { npcs: [{ id: "sb_truffle", x: 5, y: 2, look: L.truffle, dir: "down", talk: async () => {
      if (!TB.flag("RES_M03")) { await say("ELDER TRUFFLE", "Sprout! Our crystal! It's out in the square. Come, come!"); return; }
      await say("ELDER TRUFFLE", "I save every five minutes. Habit, sprout. You never know when you'll trip on a root.");
      if (!TB.flag("RES_TRUFFLE_GIFT")) { TB.setFlag("RES_TRUFFLE_GIFT"); TB.give("flamebloom", 1); await notice("Got a Flame Bloom!"); await say("ELDER TRUFFLE", "A Flame Bloom. A Jumpcap at Lv 30 or more will Ascend with it. I'm too old for fire. Take it."); }
    } }] } });
  room("res_sb_homea", { name: "Cap House", w: 9, h: 7, exit: bx(MB.homeA), carpet: "#e0b03a", build: (g) => { put(g, 1, 1, "B"); },
    extra: { npcs: [{ id: "sb_granny", x: 5, y: 2, look: L.granny, dir: "down", talk: async () => { await say("GRANNY CHANTERELLE", "My grandson's out there saying the same thing over and over. ...Well, he always did that. But today it's the SAME same thing."); } }] } });
  room("res_sb_homeb", { name: "Cap House", w: 9, h: 7, exit: bx(MB.homeB), carpet: "#c84a9a", build: (g) => { put(g, 7, 1, "B"); },
    extra: { npcs: [{ id: "sb_sleepy", x: 3, y: 3, look: L.shroomfolk, dir: "right", talk: async () => { await say("SLEEPY SHIITAKE", "Zzz... huh? Oh. I was saving. In my sleep. You can't save in your sleep. ...Zzz."); } }] } });

  // ======================================================================
  //  THE STORY (RES-M01 to RES-M03) and the Spawn Point errands
  // ======================================================================
  const tips = (t) => say("TIPS", t);
  TB.RES = {
    async m01() {
      TB.setFlag("RES_ARRIVED");
      S().lastHeal = { map: "res_start", x: 12, y: 30 };
      await TB.moment("SP-RES-01");
      await say("(The blank Margin path turns into pixel stepping stones. A huge sign floats in the dark. It blinks: PRESS START. PRESS START. PRESS START.)");
      TB.moment(null);
      const p = await choose(["Press Start", "Wait"]);
      if (p === 1) { await say("(The sign blinks faster. Then a small box pops up.)"); await say("???", "Pressing Start is the whole thing. Just so you know."); }
      await say("(A chime. The world fills in, one row of pixels at a time.)");
      await say("(A rectangle with a blue border pops into the air next to you. It has two eyes.)");
      await tips("TIP: This is a tutorial pop-up. Hi! I'm TIPS.");
      await tips("TIP: Press A to acknowledge this tip.");
      await say("(A pause.)");
      await tips("...You don't have an A button, huh. Nobody does anymore. Fine. Just nod. TIP: Nodding counts.");
      await tips("TIP: You've done this before! You have " + (S().seals || 0) + " Seals. Which means you'll skip all my tips. Everyone skips my tips.");
      await tips("I'm going to give them anyway. It's my whole personality.");
      await tips("TIP: Respawn Reach runs on three rules. One: you can always try again. Two: save often.");
      await tips("Three: if a stranger in a hoodie offers you a 'free cheat code,' walk away.");
      await say("(The ground shakes. Somewhere ahead, a sound like a game console being unplugged: BWOOOMP.)");
      await tips("...That was not a normal sound. TIP: Let's go look! TIP: Carefully!");
      await tips("TIP: Spawn Point is straight up the meadow. TIP: The tall grass has wild Echoes. TIP: I'll rest your team by the Start Screen any time.");
    },
    async m01town() {
      TB.setFlag("RES_M01_TOWN");
      await say("(Spawn Point. Square houses, square trees, a square cow. A crowd stands around the save crystal by the Save Point Inn.)");
      await say("(The glowing crystal has gone grey. It's a blank white sketch.)");
      const hart = (t) => say("INNKEEPER HARTLEY", t);
      await hart("My save crystal! It's... it's blank!");
      await hart("Your progress has been saved! ...No it hasn't. Nothing has.");
      await say("FARMER BALES", "I was gonna save before I fed the pigs. Now if I trip, that's it?");
      await say("KID (DEV)", "Mom says if you can't save, you can't take risks. I wanted to take a risk today. It was gonna be a big one.");
      await tips("TIP: This is bad. Save points are what make this place brave. No saves, no second tries. Everybody gets scared to jump.");
      await TB.moment("SP-RES-02");
      await say("(On the inn roof, a figure in a grey hoodie with a gamer headset. The headset has a logo: Ctrl+Z.)");
      TB.moment(null);
      await say("???", "Heh. Gotcha. One save point down. A whole Realm to go.");
      await say("???", "Nobody gets a do-over anymore. Not you. Not me. Fair's fair.");
      await say("(He taps his headset. He flickers like a lagging video and vanishes.)");
      await tips("TIP: That was a Redactor. TIP: I don't like him. TIP: I've never said that about anyone. I like the spike pits!");
      if (TB.flag("EDMUND_KNOWN")) await tips("You know who's behind this, don't you? You've got the face. TIP: That's your 'it's Edmund again' face. I'm learning it.");
      await hart("Echoweaver! You've got a Lorebook. Can you fix it? Ink brought the crystal to life once. Maybe it can again.");
      await say("(You touch the crystal with your Lorebook. A dribble of color comes back, then fades.)");
      await tips("TIP: Not enough. Whoever did this took the source. The Continue Taleshard, up on Continue Spire. It keeps all saves alive.");
      await tips("If its light is dimming, someone is draining it.");
      await hart("Here. Pixel Ink. Strong stuff in this Realm. And the inn still heals. The beds work. Just not the saving.");
      TB.give("pixelink", 5); await notice("Got 5 Pixel Ink!");
      await tips("TIP: I'm coming with you. TIP: You don't get a choice. I'm a pop-up.");
      await say("(TIPS shrinks and tucks itself into the corner of your view.)");
      TB.setFlag("RES_BUGS_ON");
      await tips("TIP: Level 1-1 Plains is east. TIP: People in town need help too. Errands are side quests. Side quests are life.");
    },
    async m02() {
      if (TB.flag("RES_TWIST")) return;
      await say("(Floating ? blocks. Green pipes. A girl in a backwards cap stands by the path, shouting at a wild Quadlet.)");
      const hana = (t) => say("HI-SCORE HANA", t);
      await hana("C'mon, little guy! Best two out of three! Three out of five!");
      await say("(The wild Quadlet shuffles away. It looks very smug for a T-shaped thing.)");
      await hana("Aw, crumbs. It beat my score again. Oh! An Echoweaver! Do you know about High Score?");
      const p = await choose(["What's High Score?", "I know how to catch Echoes."]);
      await hana(p === 0 ? "Oh, you're gonna LOVE this." : "Not HERE you don't. Here, they play back!");
      await hana("Out there, you use Ink and the Rune Ring, right? Three hits, it's yours.");
      await hana("Here, Pixel Echoes think the Rune Ring is a game. Because it is. Beat its score and it joins you.");
      await tips("TIP: There are three kinds of round: Dodge, Rhythm and Stack. The Echo picks the game. They all play the same way: hit the green zone.");
      await hana("Whoa, a talking pop-up! Can I keep it?");
      await tips("TIP: No.");
      await hana("And if you miss? It says 'Again?' and you get another go. Pixel Ink gives you a bonus life on top!");
      await hana("This is Respawn Reach. There's almost always an 'Again?'");
      await say("(She looks at the grey save crystal back in town and frowns.)");
      await hana("...Almost always. For now. Okay, practice time! Here's a Pixel Ink, just for this.");
      TB.give("pixelink", 1);
      TB.setFlag("RES_TWIST");
      const r = await TB.battle({ wild: raw("Quadlet", 78), bg: "pixel", highScore: "Stack" });
      if (r === "lose") { await TB.whiteout(); return; }
      await hana(r === "caught" ? "NEW HIGH SCORE! Write your initials! ...Oh, it's a Lorebook. Close enough." : "It wants a rematch! It always wants a rematch. That's a good sign!");
      await hana("You're a natural! Here, take these. Rings for the road. Somebody in Spawn Point counts rings. You'll see. He's a lot.");
      TB.give("pixelink", 3); ring(10); await notice("Got 3 Pixel Ink and 10 Gold Rings!");
      await hana("And hey, if you see a guy in a Ctrl+Z headset... he beat me at Stack Attack yesterday. Then he un-did MY turn.");
      await hana("You can't un-do someone else's turn! That's not a rule! That's cheating!");
      await tips("TIP: She's right. TIP: I checked the rules. I am the rules.");
    },
    async m03() {
      const truffle = (t) => say("ELDER TRUFFLE", t);
      await say("(Sporeburg. Mushroom houses with round doors. Every villager is walking in a tiny circle.)");
      await say("VILLAGER (MOSS)", "Welcome to Sporeburg! Welcome to Sporeburg! Welcome to Sporeburg!");
      await tips("TIP: That's normal. TIP: Mostly.");
      await truffle("It is not normal, little box. They're stuck in a loop. Our Save Crystal went blank this morning.");
      await truffle("Without it, they keep their last line. Over and over. I'm the only one who was saved. Because I'm old. I save every five minutes.");
      await say("(Your lead Echo tugs at your sleeve and points behind the big mushroom.)");
      await say("(Two Redactor grunts are scrubbing the Save Crystal with a giant Eraser. It squeaks.)");
      await say("GRUNT 1", "Scrub, scrub. Boss says every crystal in the Realm. Every. One.");
      await say("GRUNT 2", "My arms hurt. Can we save first and finish later?");
      await say("GRUNT 1", "We're erasing the saves, genius. There's nowhere to save!");
      await say("GRUNT 2", "...Oh. Oh no. That's a design flaw.");
      await say("GRUNT 1", "Hey! An Echoweaver! Uh. Ignore us. We're a cutscene.");
      await tips("TIP: They are not a cutscene. TIP: Cutscenes don't sweat that much.");
      const g1 = await TB.battle({ bg: "pixel", trainer: { name: "REDACTOR GRUNT", look: L.grunt, team: [mon("Chompip", 80), mon("Stackit", 81)],
        winLines: ["Game over! Totally game over!"], loseLines: ["Ha! And you can't even reload! ...Wait, can we? I forget the plan."], prize: 1500 } });
      if (g1 !== "win") { if (g1 === "lose") await TB.whiteout(); return; }
      const g2 = await TB.battle({ bg: "pixel", trainer: { name: "REDACTOR GRUNT", look: L.grunt, team: [mon("Rollpip", 80), mon("Blockbuddy", 81)],
        winLines: ["Okay, okay! I quit! Ragequit! That's what the boss does!"], prize: 1500 } });
      if (g2 !== "win") { if (g2 === "lose") await TB.whiteout(); return; }
      await say("GRUNT 2", "Don't tell Admin Undo we lost. He'll un-do our lunch break.");
      await say("GRUNT 1", "Shh! Don't say his name! ...Whatever. The boss is draining the Continue Taleshard one save at a time.");
      await say("GRUNT 1", "When it's empty, nobody gets a second try. Ever. Then he wins.");
      await say("GRUNT 2", "He said 'then I can't lose, because nobody can play.' I didn't get it.");
      await say("(They drop the Eraser and run. One trips on a mushroom, gets up and keeps running.)");
      await truffle("Quick! Before the blank sets in! Ink on the crystal!");
      TB.setFlag("RES_M03");
      await say("(You touch your Lorebook to the crystal. It spins and glows green. A chime: 'Progress saved!')");
      await say("VILLAGER (MOSS)", "Welcome to Spor... oh! I can say other things! I'm going to say 'potato.' Potato! Ha! That felt amazing.");
      await truffle("Bless you, sprout. You've given us our second tries back. But this is only one crystal. If the Taleshard goes dark, they all go.");
      await truffle("Go to Turbo Loop, east of here. The Grand Prix is today. Everyone will be there. If I were a cheater, that's where I'd cheat.");
      S().coins += 500; TB.give("fineink", 1); await notice("Got 500 coins and a Fine Ink!");
      S().lastHeal = { map: "res_sporeburg", x: 17, y: 14 };
      await tips("TIP: The Save Crystal works now! TIP: Touch it to rest. TIP: Please touch it. It's been a hard day for everyone.");
    },

    // ---------- Spawn Point errands ----------
    async qblock(i) {
      const d = S().resQ = S().resQ || {};
      if (d[i]) { await say("(An empty block. 'Clunk.')"); return; }
      d[i] = true; ring(1);
      await say("(You bonk the ? block. A coin and a Gold Ring pop out! You pocket the coin for the Item Shop.)");
      const n = Object.keys(d).length;
      if (n >= 4) await say("(That's all four Tutorial Meadow coins. The Item Shop clerk wanted those.)");
    },
    async itemShop() {
      const n = Object.keys(S().resQ || {}).length;
      const k = (t) => say("CLERK INFINITY", t);
      if (!TB.flag("RES_COINS_DONE")) {
        await k("Welcome to the Item Shop! Infinite stock! I never run out! ...I did run out of coins for the till, though. Weird, right?");
        if (n >= 4) {
          await k("Four coins from the meadow blocks! Perfect! The till is happy. Here, a thank-you. From my infinite stock.");
          TB.setFlag("RES_COINS_DONE"); TB.give("rocketpop", 3); TB.give("pixelink", 3); await notice("Got 3 Rocket Pops and 3 Pixel Ink!");
        } else { await k("The ? blocks in the Tutorial Meadow each have a coin in them. Bonk all four from below and bring them here? (" + n + " / 4)"); return; }
      }
      await TB.shop(["pixelink", "pixelberry", "rocketpop", "tonic", "fineink"]);
    },
    async cow(i) {
      if (!beat("sp_pat")) { await say("(A square cow. 'Moo.' It's a square moo. Barn Kid Pixel Pat in the barn might want to know about this.)"); return; }
      const d = S().resCows = S().resCows || {};
      d[i] = true;
      await say("(You walk up to the square cow. It turns, very slowly, in exactly four steps, and plods back to the barn. 'Moo.')");
      await this.cowsCheck();
    },
    async cowsCheck() {
      const n = Object.keys(S().resCows || {}).length;
      if (n >= 3 && !TB.flag("RES_COWS_DONE")) {
        TB.setFlag("RES_COWS_DONE");
        await say("BARN KID PIXEL PAT", "All three cows home! You're a square-cow whisperer! Here, a whole basket of Pixel Berries!");
        TB.give("pixelberry", 6); await notice("Got 6 Pixel Berries!");
      } else if (n < 3) await say("BARN KID PIXEL PAT", "That's " + n + " of 3! Square cows wander in straight lines. Check the town!");
    },
    async bug(i) {
      const d = S().resBugs = S().resBugs || {};
      d[i] = true;
      await say("(A patch of the world flickers: purple, black, green. You can see right through it to... more grass. You note it down for a bug report.)");
      await say("(Bugs found: " + Object.keys(d).length + " / 3.)");
    },
    async bugsby() {
      const n = Object.keys(S().resBugs || {}).length, b = (t) => say("BUG REPORTER BUGSBY", t);
      if (!beat("sp_bugsby_tr")) {
        await b("Bug Report Office! I find glitches! Then I write them down! Then nobody fixes them! It's very fulfilling.");
        await b("Before you file reports, I need to know you're a serious tester. Battle!");
        const r = await TB.battle({ bg: "pixel", trainer: { name: "BUG REPORTER BUGSBY", look: L.scholar, team: [mon("Chompip", 81), mon("Pixcube", 81), mon("Quadlet", 81)],
          winLines: ["Report filed: 'I lost.' Severity: high."], prize: 1600 } });
        if (r !== "win") { if (r === "lose") await TB.whiteout(); return; }
        TB.setFlag("TR_sp_bugsby_tr");
      }
      if (TB.flag("RES_BUGSBY_DONE")) { await b("Your three reports are on my wall. Framed. Nobody will fix them. Beautiful."); return; }
      if (n < 3) { await b("There are three glitches in Spawn Point since the crystal went blank. Find them, look at them hard, and come back. (" + n + " / 3)"); return; }
      TB.setFlag("RES_BUGSBY_DONE");
      await b("THREE bug reports! 'Grass is see-through.' 'House corner flickers.' 'Path tile is a cat.' Wait, what? Never mind. Thank you!");
      S().coins += 2000; TB.give("pixelink", 2); await notice("Got 2,000 coins and 2 Pixel Ink!");
    },
    async teacher() {
      const t = (x) => say("TEACHER TUTORIA", x);
      if (TB.flag("RES_CLASS_DONE")) { await t("My class still talks about your lesson. Mostly the part where you won."); return; }
      await t("Welcome to the Tutorial School! Today's lesson is taught by... you! Let's see what you know.");
      const qs = [["What does a Save Point do?", ["Saves your progress.", "Makes cake.", "Nothing, it's decoration."], 0],
        ["A Pixel Echo misses your High Score round. What does it usually say?", ["Again?", "Game over forever.", "Moo."], 0],
        ["Which Ink is strongest in Respawn Reach?", ["Pixel Ink.", "Sakura Ink.", "Invisible Ink."], 0]];
      let right = 0;
      for (const [q, o, a] of qs) { const p = await choose(o, q); if (p === a) { right++; await t("Correct! Gold star!"); } else await t("Hmm, not quite! It's '" + o[a] + "'."); }
      await t(right + " out of 3! Now the practical exam. A battle! Class, take notes!");
      const r = await TB.battle({ bg: "pixel", trainer: { name: "TEACHER TUTORIA", look: L.professor, team: [mon("Questlet", 81), mon("Bitling", 81), mon("Psypossum", 82)],
        winLines: ["A+! Class, that's how it's done!"], prize: 1800 } });
      if (r !== "win") { if (r === "lose") await TB.whiteout(); return; }
      TB.setFlag("RES_CLASS_DONE");
      await t("Here's your report card. It's a Fine Ink. We're a very generous school.");
      TB.give("fineink", 2); await notice("Got 2 Fine Ink!");
    },

    journalRows() {
      const rows = [];
      if (!TB.flag("RES_M03")) {
        rows.push({ label: "Find the Continue Taleshard", sub: !TB.flag("RES_TWIST") ? "Head east from Spawn Point to Level 1-1 Plains" : !TB.flag("RES_M03") ? "Go through Sporewood to Sporeburg" : "Go east from Sporeburg to Turbo Loop" });
      }
      const errands = [
        ["Square cows home", Object.keys(S().resCows || {}).length, 3, "Barn Kid Pixel Pat, Spawn Point"],
        ["Bug reports", Object.keys(S().resBugs || {}).length, 3, "Bug Reporter Bugsby, Spawn Point"],
        ["Meadow coins", Object.keys(S().resQ || {}).length, 4, "The Item Shop, Spawn Point"],
      ];
      for (const [n, now, need, who] of errands) if (TB.flag("RES_ARRIVED")) rows.push({ label: (now >= need ? "✓ " : "○ ") + n, sub: who, right: Math.min(now, need) + " / " + need, dim: now >= need });
      if (TB.flag("RES_ARRIVED")) rows.push({ label: (TB.flag("RES_CLASS_DONE") ? "✓ " : "○ ") + "Teach the Tutorial School's class", sub: "Teacher Tutoria, Spawn Point", dim: TB.flag("RES_CLASS_DONE") });
      return rows;
    },
  };

  // the Journal: Respawn Reach's page while you're in Respawn Reach
  const prevJournal = TB.SAK.journal;
  TB.SAK.journal = async function () {
    if (!TB.world.map || TB.world.map.realm !== "Respawn Reach") return prevJournal.call(TB.SAK);
    const rows = TB.HELP ? TB.HELP.journalRows() : [];
    rows.push({ label: "High Score", sub: "Ink a Pixel Echo and its Rune Ring becomes an arcade round. Miss once and it says 'Again?' Pixel Ink gives a bonus life.", dim: true });
    rows.push({ label: "Gold Rings: " + (S().resRings || 0), sub: "From ? blocks and wins. A Boostgolin holding 50 Ascends.", dim: true });
    for (const f of TB.RES_JOURNAL) rows.push(...f());
    await TB.listScene("Journal: Respawn Reach", rows, { per: 7, rh: 110, footer: "X: back" });
  };
  TB.RES_JOURNAL = [() => TB.RES.journalRows()];
  // shared with respawn2.js and later parts
  TB.RES_KIT = { K, PIX, ring, GAME, drawQ, drawCrystal, drawCow, drawGlitch, drawTips, drawGate, drawPipe, drawShroom };
})(window.TB);

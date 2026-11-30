// Taleborn: Respawn Reach part 3 (owner 2026-11-30: "Can we go ahead and just build the remainder of the game?").
// Coin-Op City (RES-M05 "Insert Coin to Continue" with Granny Joy, the Lexa cameo and the Pellet Maze; RES-C3
// Arcade King Pix and the Token Seal in the Joystick Palace) and Checkpoint Keep (three side dungeons, Retro Rhoda's
// fair-play errand, RES-C4 Dungeon Master Lyle and the Key Seal in the Den).
// Story source: story/06_RESPAWN_REACH.md (RES-M05, RES-C3, RES-C4, RES-N lines, "Realm layout" at the end).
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
    joy: { shirt: "#ff6ab8", hair: "#e8e8f0", pants: "#6a3a8a", glasses: true },
    lexa: { shirt: "#3a3a4a", hair: "#2a1a3a", pants: "#2a2a36" },
    pix: { shirt: "#7a3ae0", hair: "#2a1a10", hat: "#f2c232", pants: "#2a2a3a", glasses: true },
    neon: { shirt: "#3affd0", hair: "#ff3a9a", pants: "#2a2a4a" },
    knight: { shirt: "#a8a8b8", hair: "#5a3a2a", hat: "#8a8a9a", pants: "#5a5a6a" },
    rogue: { shirt: "#2a4a2a", hair: "#1a1a1a", hood: "#1a3a1a", pants: "#2a2a2a" },
    cleric: { shirt: "#ffffff", hair: "#f2d27a", hood: "#e8e0ff", pants: "#c8c0e8" },
    lyle: { shirt: "#5a4a8a", hair: "#8a4a1a", hat: "#a8a8b8", pants: "#3a3a5a", beard: "#8a4a1a" },
    rhoda: { shirt: "#e0703a", hair: "#c8c8d0", pants: "#3a5a7a", glasses: true },
  });
  Object.assign(TB.ITEMS, {
    contoken: { name: "Continue Token", desc: "A gold token stamped CONTINUE? YES. Three of them open the gate to the Glitch Fields.", key: true, price: 0 },
    prizeticket: { name: "Prize Ticket", desc: "A paper ticket from a Coin-Op City battle. Trader Trixie at the Prize Counter loves these.", key: true, price: 0 },
    bouncyball: { name: "Bouncy Ball", desc: "A prize from the Prize Counter. It bounces. That's the whole thing. It's great.", key: true, price: 0 },
    bosskey: { name: "Boss Key", desc: "A big gold key with a skull on it. It opens the bottom of the Lag Temple.", key: true, price: 0 },
  });
  const tips = (t) => say("TIPS", t);
  const joy = (t) => say("GRANNY JOY", t);
  const pix = (t) => say("ARCADE KING PIX", t);
  const lyle = (t) => say("DUNGEON MASTER LYLE", t);
  const ticket = async () => { S().resTickets = (S().resTickets || 0) + 1; TB.give("prizeticket", 1); await notice("Got a Prize Ticket! (" + S().resTickets + ")"); };
  const list = async (who, l) => { for (const c of l) await say((K.done(c) ? "✓ " : "○ ") + c.name + ": " + c.how + " (" + Math.min(c.now, c.need) + "/" + c.need + ")"); await say("(Check it any time: Menu > Journal.)"); };

  // ---------- drawing ----------
  function drawCab(px, py, t, col, on) {
    TB.rr(px + 8, py - 30, 48, 90, 6, "#1a1a2a", col, 4);
    ctx.fillStyle = on ? ["#3affd0", "#ff3a9a", "#f2c232"][Math.floor(t * 3) % 3] : "#2a2a3a"; ctx.fillRect(px + 14, py - 22, 36, 28);
    ctx.fillStyle = "#e04848"; ctx.beginPath(); ctx.arc(px + 22, py + 20, 5, 0, 7); ctx.fill(); ctx.fillStyle = "#3a7ae0"; ctx.beginPath(); ctx.arc(px + 40, py + 22, 5, 0, 7); ctx.fill();
  }
  function drawNeon(px, py, t, txt, col) {
    const a = 0.6 + 0.4 * Math.sin(t * 5 + px);
    TB.rr(px - 30, py + 4, 124, 40, 8, "rgba(10,10,30,0.85)", col, 3);
    ctx.globalAlpha = a; TB.text(txt, px + 32, py + 12, 22, col, "center", 900); ctx.globalAlpha = 1;
  }
  function drawPellet(px, py, t, big) { ctx.fillStyle = "#ffe08a"; ctx.beginPath(); ctx.arc(px + 32, py + 32, big ? 12 + Math.sin(t * 6) * 2 : 6, 0, 7); ctx.fill(); }
  function drawFlag(px, py, t, on) {
    ctx.fillStyle = "#6a6a7a"; ctx.fillRect(px + 28, py - 20, 6, 80);
    ctx.fillStyle = on ? "#3ad06a" : "#e04848"; ctx.beginPath(); ctx.moveTo(px + 34, py - 20); ctx.lineTo(px + 62, py - 10 + Math.sin(t * 4) * 3); ctx.lineTo(px + 34, py); ctx.fill();
  }
  function drawLever(px, py, on) { TB.rr(px + 16, py + 34, 32, 22, 4, "#6a6a7a", "#2a2a3a", 3); ctx.strokeStyle = "#2a2a3a"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(px + 32, py + 40); ctx.lineTo(px + (on ? 50 : 14), py + 10); ctx.stroke(); ctx.fillStyle = "#e04848"; ctx.beginPath(); ctx.arc(px + (on ? 50 : 14), py + 10, 8, 0, 7); ctx.fill(); }
  function drawTorch(px, py, t, on) { ctx.fillStyle = "#6a4a2a"; ctx.fillRect(px + 26, py + 24, 12, 36); if (on) { ctx.fillStyle = "rgba(255," + (150 + Math.floor(Math.sin(t * 9) * 40)) + ",40,0.95)"; ctx.beginPath(); ctx.arc(px + 32, py + 18, 12, 0, 7); ctx.fill(); } else { ctx.fillStyle = "#3a3a3a"; ctx.fillRect(px + 24, py + 16, 16, 10); } }
  function drawChest(px, py, open) { TB.rr(px + 8, py + 18, 48, 38, 4, open ? "#6a4a2a" : "#c88a3a", "#5a3a1a", 4); if (!open) { ctx.fillStyle = "#f2c232"; ctx.fillRect(px + 28, py + 30, 8, 10); } }

  // ======================================================================
  //  COIN-OP CITY
  // ======================================================================
  const CB = {
    inn: { x: 2, y: 3, w: 5, h: 4, roof: "#ff3a9a", wall: "#2a2a4a", label: "Continue Inn" },
    shop: { x: 8, y: 3, w: 5, h: 4, roof: "#3affd0", wall: "#2a2a4a", label: "Ink Shop" },
    palace: { x: 14, y: 1, w: 8, h: 6, roof: "#f2c232", wall: "#3a2a5a", label: "Joystick Palace" },
    claw: { x: 24, y: 3, w: 5, h: 4, roof: "#e04848", wall: "#2a2a4a", label: "Claw Parlor" },
    prize: { x: 2, y: 16, w: 5, h: 4, roof: "#f2c232", wall: "#2a2a4a", label: "Prize Counter" },
    stack: { x: 9, y: 16, w: 6, h: 4, roof: "#3a7ae0", wall: "#2a2a4a", label: "High Score Hall" },
    gigi: { x: 26, y: 17, w: 4, h: 3, roof: "#7a3ae0", wall: "#2a2a4a", label: "Gamer Pad" },
  };
  const CITY = ["co_kai", "co_gigi", "co_jade", "co_cole", "co_noah", "co_bit"];
  const PALACE = ["pa_coinslot", "pa_grabby", "pa_ace"];
  (function () {
    const W = 34, H = 24;
    const g = G(W, H, ".");
    rect(g, 0, 0, W - 1, 0, "#"); rect(g, 0, H - 1, W - 1, H - 1, "#"); rect(g, 0, 0, 0, H - 1, "#"); rect(g, W - 1, 0, W - 1, H - 1, "#");
    rect(g, 1, 12, W - 1, 13, "="); rect(g, 17, 7, 18, 22, "=");
    rect(g, 30, 14, 32, 22, '"'); rect(g, 20, 19, 24, 22, '"');
    for (const [x, y] of [[13, 9], [22, 9], [7, 21], [1, 9]]) put(g, x, y, "#");
    put(g, 15, 11, "n");
    rect(g, 31, 0, 32, 1, "=");
    TB.MAPS.res_coinop = Object.assign({}, PIX, {
      name: "Coin-Op City", tiles: strs(g), grass: "#2a2a4a", grass2: "#262644", tall: "#4a3a7a", path: "#3a3a5a", battleBg: "pixel",
      encounters: { rate: 0.12, table: [["Quadlet", 81, 83, 4], ["Chompip", 81, 83, 4], ["Mazemaw", 82, 83, 2], ["Bitling", 81, 82, 2]] },
      buildings: [door(CB.inn, "res_co_inn"), door(CB.shop, "res_co_shop"), door(CB.palace, "res_palace1"), door(CB.claw, "res_claw"), door(CB.prize, "res_prize"), door(CB.stack, "res_hsh"), door(CB.gigi, "res_gigi")],
      signs: [{ x: 15, y: 11, text: ["COIN-OP CITY. Insert coin. Insert another coin. Insert... okay, you get it.", "WEST: Blockton. NORTH-EAST: Checkpoint Keep (Token Seal holders only)."] }],
      warps: [
        { x: 0, y: 12, to: "res_blockton", tx: 32, ty: 12, dir: "left" }, { x: 0, y: 13, to: "res_blockton", tx: 32, ty: 13, dir: "left" },
        { x: 31, y: 0, to: "res_keep", tx: 16, ty: 24, dir: "up", cond: () => TB.flag("RES_SEAL_3"), blockedText: ["(A drawbridge, pulled up. A herald shouts down: 'Token Seal holders only! Fair is fair!')"] },
        { x: 32, y: 0, to: "res_keep", tx: 17, ty: 24, dir: "up", cond: () => TB.flag("RES_SEAL_3"), blockedText: ["(A drawbridge, pulled up. A herald shouts down: 'Token Seal holders only! Fair is fair!')"] },
      ],
      objects: [
        { x: 15, y: 8, draw: (px, py, t) => drawNeon(px, py, t, "INSERT COIN", "#ff3a9a") },
        { x: 20, y: 8, draw: (px, py, t) => drawNeon(px, py, t, TB.flag("RES_M05") ? "CONTINUE? YES" : "CONTINUE? 9..", "#3affd0") },
        ...[[6, 9], [10, 9], [26, 9], [29, 9]].map(([x, y], i) => ({ x, y, draw: (px, py, t) => drawCab(px, py, t, ["#ff3a9a", "#3affd0", "#f2c232", "#7a3ae0"][i], TB.flag("RES_M05")),
          use: async () => { await say(TB.flag("RES_M05") ? "(A street cabinet. CONTINUE? YES! A kid is on level 40. Their mom is texting them to come home. They will not.)" : "(A street cabinet. GAME OVER. GAME OVER. GAME OVER. No tokens, no continues.)"); } })),
      ],
      npcs: [
        { id: "co_glitter", x: 12, y: 13, look: L.gamer3, dir: "down", talk: async () => { await say("GOSSIP GLITTER", "There's a girl who plays here at dawn. Never smiles. Initials L-X-A. Spooky!"); } },
        { id: "co_joy_o", x: 18, y: 8, look: L.joy, dir: "down", cond: () => !TB.flag("RES_M05"), talk: async () => { await joy("The Pellet Maze, dear. The hatch is behind the claw machines. Mind the cables!"); } },
        tr({ id: "co_kai", x: 23, y: 11, look: L.gamer, dir: "down", trainer: { id: "co_kai", name: "GAMER KAI", sight: 2, team: () => [mon("Quadlet", 82), mon("Pelletron", 82)],
          intro: ["One more round! Battle me between my games!"], winLines: ["GG. I'm putting this in my highlights."], prize: 2000, onWin: ticket } }),
        tr({ id: "co_jade", x: 6, y: 14, look: L.neon, dir: "right", trainer: { id: "co_jade", name: "JOYPAD JADE", sight: 3, team: () => [mon("Chompip", 82), mon("Bitling", 82), mon("Quadlet", 82)],
          intro: ["Up, up, down, down... no, that's not a cheat code, that's my battle plan! Battle!"], winLines: ["Left, right, lose, lose. Yep."], prize: 2000, onWin: ticket } }),
        tr({ id: "co_cole", x: 28, y: 14, look: L.gamer2, dir: "left", trainer: { id: "co_cole", name: "COIN-SLOT COLE", sight: 3, team: () => [mon("Mazemaw", 82), mon("Stackit", 82)],
          intro: ["I've got pockets full of quarters and a heart full of battle!"], winLines: ["My pockets are lighter. So is my heart. In a sad way."], prize: 2100, onWin: ticket } }),
        tr({ id: "co_noah", x: 31, y: 18, look: L.kid, dir: "up", trainer: { id: "co_noah", name: "NIGHT OWL NOAH", sight: 3, team: () => [mon("Mazemaw", 82), mon("Mazemaw", 83)],
          intro: ["Mazemaws come out after dark. They're shy. Like me. Hi. ...Battle?"], winLines: ["That was nice. Bye. Hi. Bye."], prize: 2100, onWin: ticket } }),
        tr({ id: "co_bit", x: 22, y: 20, look: L.gamer3, dir: "left", trainer: { id: "co_bit", name: "CHIPTUNE BITSY", sight: 2, team: () => [mon("Bitling", 82), mon("Bitling", 82), mon("Shroomy", 83)],
          intro: ["Beep boop! That's battle in my language! BEEP BOOP!"], winLines: ["Boop... beep. (That's sad in my language.)"], prize: 2000, onWin: ticket } }),
      ],
      onEnter: async () => { TB.banner("Coin-Op City"); if (!TB.flag("RES_M05_START")) await TB.RES3.m05(); },
    });
  })();
  const cx = (b) => out(b, "res_coinop");
  inn("res_co_inn", "Continue Inn", L.nurse, "NURSE PLAYER-TWO", ["Insert coin to continue! Kidding. It's free. Your Echoes are all fresh!"], cx(CB.inn), "inn");
  inn("res_co_shop", "Coin-Op Ink Shop", L.neon, "INK SHOP CLERK NEON", ["Ink! Bright Ink! Ink you can see from SPACE!"], cx(CB.shop), "shop", ["pixelink", "fineink", "rocketpop", "pixelberry", "tonic"]);
  room("res_gigi", { name: "Gamer Pad", w: 9, h: 7, exit: cx(CB.gigi), floor: "#3a3a5a", floor2: "#34344e", carpet: "#7a3ae0", build: (g) => { put(g, 1, 1, "B"); put(g, 7, 1, "K"); },
    extra: { npcs: [tr({ id: "co_gigi", x: 4, y: 2, look: L.gamer3, dir: "down", trainer: { id: "co_gigi", name: "GAMER GIRL GIGI", sight: 1, team: () => [mon("Stackit", 82), mon("Chompip", 82), mon("Jumpcap", 83)],
      intro: ["I'm on a 40-hour streak. Of being here. I should go home. I live here. Battle!"], winLines: ["Okay, I'm logging off. For like, ten minutes."], prize: 2100, onWin: ticket } })] } });
  room("res_claw", { name: "Claw Parlor", w: 13, h: 8, exit: cx(CB.claw), floor: "#3a3a5a", floor2: "#34344e", carpet: "#e04848",
    build: (g) => { rect(g, 1, 1, 4, 1, "K"); rect(g, 8, 1, 11, 1, "K"); put(g, 6, 1, "="); },
    extra: {
      objects: [{ x: 3, y: 2, use: async () => { await say("CLAW MACHINE", "I could give you the prize. I won't. But I could."); } }],
      npcs: [{ id: "cl_kid", x: 9, y: 4, look: L.kid, dir: "left", talk: async () => { await say("CLAW KID", "I've almost won the plushie eleven times. Almost is a kind of winning. That's what I tell myself."); } }],
    } });
  TB.MAPS.res_claw.warps.push({ x: 6, y: 1, to: "res_maze", tx: 1, ty: 13, dir: "right", cond: () => TB.flag("RES_M05_START"), blockedText: ["(A hatch in the floor, padlocked. The sign says STAFF ONLY. You're not staff. Yet.)"] });
  room("res_prize", { name: "Prize Counter", exit: cx(CB.prize), floor: "#3a3a5a", floor2: "#34344e", carpet: "#f2c232", build: (g) => { rect(g, 2, 2, 8, 2, "T"); rect(g, 1, 1, 9, 1, "K"); },
    extra: { npcs: [{ id: "pr_trixie", x: 5, y: 1, look: L.neon, dir: "down", talk: () => TB.RES3.trixie() }] } });
  room("res_hsh", { name: "High Score Hall", w: 13, h: 8, exit: cx(CB.stack), floor: "#3a3a5a", floor2: "#34344e", carpet: "#3a7ae0", build: (g) => { put(g, 3, 1, "Y"); put(g, 9, 1, "Y"); },
    extra: {
      objects: [
        { x: 3, y: 1, draw: (px, py, t) => drawCab(px, py + 30, t, "#3a7ae0", TB.flag("RES_M05")), use: () => TB.RES3.cabinet("stack") },
        { x: 9, y: 1, draw: (px, py, t) => drawCab(px, py + 30, t, "#f2c232", TB.flag("RES_M05")), use: () => TB.RES3.cabinet("pellet") },
      ],
      npcs: [{ id: "hs_board", x: 6, y: 2, look: L.gamer2, dir: "down", talk: async () => {
        await say("SCOREKEEPER", "Top scores, today: Stack Attack: LXA. Pellet Maze: LXA. Everything else: LXA. " + (TB.flag("RES_SEAL_3") ? "...and PIX! Second place! He's so happy about it." : "It used to say PIX. A lot."));
      } }],
    } });

  // the Joystick Palace: four floors, one champion on each, the Arcade King on top
  const palace = (n, name, carpet, exit) => room("res_palace" + n, { name: "Joystick Palace, " + name, w: 13, h: 9, exit, floor: "#3a2a5a", floor2: "#342650", carpet,
    build: (g) => { if (n < 4) put(g, 11, 1, "m"); rect(g, 1, 1, 2, 1, "K"); } });
  palace(1, "Floor 1", "#ff3a9a", cx(CB.palace));
  palace(2, "Floor 2", "#3affd0", { map: "res_palace1", x: 11, y: 2 });
  palace(3, "Floor 3", "#f2c232", { map: "res_palace2", x: 11, y: 2 });
  palace(4, "the Throne Room", "#7a3ae0", { map: "res_palace3", x: 11, y: 2 });
  for (let n = 1; n < 4; n++) TB.MAPS["res_palace" + n].warps.push({ x: 11, y: 1, to: "res_palace" + (n + 1), tx: 6, ty: 7, dir: "up",
    cond: () => TB.flag("RES_M05") && TB.flag("RES_SEAL_2") && beat(PALACE[n - 1]), blockedText: [TB.flag("RES_M05") ? "(The stairs up are roped off. The floor champion has to wave you through.)" : "(The stairs up are roped off. The cabinets are all dark. Something's wrong in the city.)"] });
  TB.MAPS.res_palace1.npcs.push(
    { id: "pa_joy", x: 6, y: 2, look: L.joy, dir: "down", cond: () => TB.flag("RES_M05"), talk: () => TB.RES3.joy() },
    tr({ id: "pa_coinslot", x: 9, y: 3, look: L.gamer, dir: "left", cond: () => TB.flag("RES_M05"), trainer: { id: "pa_coinslot", name: "CHAMP OF FLOOR 1 COINSLOT", sight: 2, team: () => [mon("Chompip", 82), mon("Quadlet", 82), mon("Pelletron", 83)],
      intro: ["Floor 1 champ! Undefeated since breakfast! Battle!"], winLines: ["Lunch-defeated. That's new. Go on up."], prize: 2400 } }));
  TB.MAPS.res_palace2.npcs.push(
    tr({ id: "pa_grabby", x: 9, y: 3, look: L.neon, dir: "left", trainer: { id: "pa_grabby", name: "CLAW MACHINE QUEEN GRABBY", sight: 2, team: () => [mon("Jumpcap", 82), mon("Stackit", 83), mon("Mazemaw", 83)],
      intro: ["I've won every plushie in the city. Now I want YOU. To battle. Not as a plushie."], winLines: ["The claw slipped. It always slips at the end. Up you go."], prize: 2500 } }),
    { id: "pa_fan2", x: 3, y: 5, look: L.kid, dir: "right", talk: async () => { await say("PLUSHIE KID", "Queen Grabby gave me a plushie! It's a plushie of Queen Grabby!"); } });
  TB.MAPS.res_palace3.npcs.push(
    tr({ id: "pa_ace", x: 9, y: 3, look: L.gamer2, dir: "left", trainer: { id: "pa_ace", name: "HIGH-SCORE HOLDER ACE", sight: 2, team: () => [mon("Bitling", 83), mon("Pelletron", 83), mon("Stackit", 83)],
      intro: ["I held the number two score for a whole year. Number one says LXA. Battle me, and I'll hold YOU."], winLines: ["Number three. I'll take it. The King's upstairs."], prize: 2600 } }));
  TB.MAPS.res_palace4.npcs.push({ id: "pa_pix", x: 6, y: 2, look: L.pix, dir: "down", talk: () => TB.RES3.pix() });
  TB.MAPS.res_palace4.objects.push({ x: 4, y: 1, draw: (px, py, t) => drawCab(px, py + 30, t, "#7a3ae0", true) }, { x: 8, y: 1, draw: (px, py, t) => drawCab(px, py + 30, t, "#ff3a9a", true) });

  // ---------- the Pellet Maze ----------
  (function () {
    const W = 22, H = 15;
    const rows = [
      "||||||||||||||||||||||",
      "|....|.......|.......|",
      "|.||.|.|||||.|.|||||.|",
      "|.||...|...|...|...|.|",
      "|.||||||.|.|||||.|.|.|",
      "|........|.......|...|",
      "|.||||.|||||.|||||.|||",
      "|.|....|...|.....|...|",
      "|.|.||||.|.|||||.|||.|",
      "|...|....|.....|.....|",
      "|||.|.|||||.||.|||||.|",
      "|...|.|...|..|.......|",
      "|.|||.|.|.||.||||||..|",
      "......|.|....|.......|",
      "||||||||||||||||||||||",
    ];
    const g = rows.map((r) => r.split(""));
    for (const [x, y] of [[2, 9], [3, 11], [7, 3], [15, 7]]) g[y][x] = '"';
    const pel = [];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (g[y][x] === "." && (x + y) % 3 === 0) pel.push([x, y]);
    TB.MAPS.res_maze = Object.assign({}, PIX, {
      name: "The Pellet Maze", tiles: strs(g), grass: "#0a0a2a", grass2: "#0e0e30", wall: "#2a3aff", tall: "#1a1a5a", battleBg: "pixel",
      encounters: { rate: 0.08, table: [["Mazemaw", 82, 83, 3], ["Chompip", 82, 83, 3], ["Pelletron", 83, 83, 1]] },
      buildings: [], signs: [],
      warps: [{ x: 0, y: 13, to: "res_claw", tx: 6, ty: 2, dir: "down" }],
      objects: [
        ...pel.map(([x, y]) => ({ x, y, draw: (px, py, t) => drawPellet(px, py, t, false) })),
        { x: 20, y: 1, draw: (px, py, t) => drawPellet(px, py, t, true), use: () => TB.RES3.tokenDoor() },
      ],
      npcs: [
        tr({ id: "mz_a", x: 12, y: 5, look: L.grunt, dir: "left", trainer: { id: "mz_a", name: "REDACTOR GRUNT (MAZE A)", sight: 4, team: () => [mon("Chompip", 82), mon("Mazemaw", 83)],
          intro: ["Waka waka waka... sorry, it's a habit down here."], winLines: ["I ate too many pellets. I need a lie-down."], prize: 1800 } }),
        tr({ id: "mz_b", x: 20, y: 3, look: L.grunt, dir: "up", trainer: { id: "mz_b", name: "REDACTOR GRUNT (MAZE B)", sight: 2, team: () => [mon("Stackit", 83), mon("Blockbuddy", 82)],
          intro: ["You can't get the tokens! They're behind a really hard puzzle!", "Okay, it's a door. It's a regular door. Please don't open it."], winLines: ["I told you it was a regular door. Nobody listens to me."], prize: 1800 } }),
      ],
      onEnter: async () => { TB.banner("The Pellet Maze"); if (!TB.flag("RES_MAZE_IN")) { TB.setFlag("RES_MAZE_IN"); await say("(A life-size maze of glowing dots under the city. Grunts patrol the corridors.)"); await tips("TIP: Each grunt walks a fixed path. TIP: Sneak behind them, or battle them. TIP: The tokens are in the far corner. TIP: Big glowing dot. Can't miss it."); } },
    });
  })();

  // ======================================================================
  //  CHECKPOINT KEEP
  // ======================================================================
  const KB = {
    inn: { x: 2, y: 15, w: 5, h: 4, roof: "#e04848", wall: "#d8d0c0", label: "Checkpoint Inn" },
    shop: { x: 8, y: 15, w: 5, h: 4, roof: "#3a7ae0", wall: "#d8d0c0", label: "Ink Shop" },
    rhoda: { x: 22, y: 15, w: 5, h: 4, roof: "#e0703a", wall: "#d8d0c0", label: "Rhoda's Workshop" },
    lockett: { x: 28, y: 15, w: 4, h: 4, roof: "#8a6a3a", wall: "#d8d0c0", label: "Lockett's Chests" },
    den: { x: 13, y: 2, w: 8, h: 6, roof: "#5a4a8a", wall: "#a8a0b0", label: "The Den" },
    d1: { x: 2, y: 3, w: 5, h: 4, roof: "#6a6a7a", wall: "#a8a0b0", label: "Lever Hall" },
    d2: { x: 25, y: 3, w: 5, h: 4, roof: "#6a6a7a", wall: "#a8a0b0", label: "Riddle Rooms" },
    d3: { x: 2, y: 9, w: 5, h: 4, roof: "#3a3a4a", wall: "#a8a0b0", label: "Dark Cellar" },
  };
  const FLAGS = [[11, 12], [22, 12], [16, 21], [28, 10]];
  const DEN = ["dn_stealtha", "dn_healia", "dn_checksum"];
  const CHEATS = ["ck_kid1", "ck_kid2", "ck_kid3"];
  (function () {
    const W = 34, H = 26;
    const g = G(W, H, ".");
    rect(g, 0, 0, W - 1, 0, "#"); rect(g, 0, H - 1, W - 1, H - 1, "#"); rect(g, 0, 0, 0, H - 1, "#"); rect(g, W - 1, 0, W - 1, H - 1, "#");
    rect(g, 1, 13, W - 1, 14, "="); rect(g, 16, 8, 17, H - 1, "=");
    rect(g, 1, 1, W - 2, 1, "|"); rect(g, 12, 1, 12, 8, "|"); rect(g, 21, 1, 21, 8, "|");
    rect(g, 27, 20, 32, 23, '"'); rect(g, 2, 21, 7, 23, '"');
    put(g, 15, 11, "n");
    TB.MAPS.res_keep = Object.assign({}, PIX, {
      name: "Checkpoint Keep", tiles: strs(g), grass: "#7ab84a", grass2: "#6aa83a", wall: "#a8a0b0", path: "#c8c0b0",
      encounters: { rate: 0.11, table: [["Questlet", 82, 84, 4], ["Tinkerbeetle", 82, 84, 3], ["Rivetle", 83, 84, 2]] },
      buildings: [door(KB.inn, "res_ck_inn"), door(KB.shop, "res_ck_shop"), door(KB.rhoda, "res_rhoda"), door(KB.lockett, "res_lockett"), door(KB.den, "res_den"),
        door(KB.d1, "res_dun1"), door(KB.d2, "res_dun2"), door(KB.d3, "res_dun3")],
      signs: [{ x: 15, y: 11, text: ["CHECKPOINT KEEP. Walk past a flag to hear it go 'ding.'", "NORTH: the Den. SOUTH: Coin-Op City. EAST: the Glitch Fields, past the broken wall."] }],
      warps: [
        { x: 16, y: H - 1, to: "res_coinop", tx: 31, ty: 1, dir: "down" }, { x: 17, y: H - 1, to: "res_coinop", tx: 32, ty: 1, dir: "down" },
        { x: W - 1, y: 13, to: "res_glitch", tx: 1, ty: 10, dir: "right", cond: () => TB.flag("RES_SEAL_4") && !!TB.MAPS.res_glitch, blockedText: ["(A wall with a hole in it. Past it, the map flickers. A knight blocks the gap: 'Not without all four Seals, friend. It's broken out there.')"] },
        { x: W - 1, y: 14, to: "res_glitch", tx: 1, ty: 11, dir: "right", cond: () => TB.flag("RES_SEAL_4") && !!TB.MAPS.res_glitch, blockedText: ["(A wall with a hole in it. Past it, the map flickers. A knight blocks the gap: 'Not without all four Seals, friend. It's broken out there.')"] },
      ],
      objects: FLAGS.map(([x, y], i) => ({ x, y, draw: (px, py, t) => drawFlag(px, py, t, (S().resDing || {})[i]), use: async () => {
        const d = S().resDing = S().resDing || {}; d[i] = true; TB.healParty();
        await say("(DING! The flag turns green. Checkpoint! Your Echoes feel a little braver. And a lot healthier.)");
        S().lastHeal = { map: "res_keep", x, y: y + 1 };
      } })),
      npcs: [
        { id: "ck_fern", x: 13, y: 12, look: L.knight, dir: "down", talk: async () => { await say("FLAG KEEPER FERN", "Walk past a flag. Hear it go 'ding'? That's a checkpoint. You're welcome."); } },
        { id: "ck_ned", x: 20, y: 12, look: L.knight, dir: "down", talk: async () => { await say("KNIGHT SQUIRE NED", "I'm training to be a knight. Mostly I polish things. It's important polishing."); } },
        tr({ id: "ck_gwen", x: 18, y: 10, look: L.knight, dir: "left", trainer: { id: "ck_gwen", name: "KNIGHT GWEN", sight: 2, team: () => [mon("Wanderko", 83), mon("Rivetle", 83), mon("Questlet", 84)],
          intro: ["Halt! I challenge you! Then I'll give directions. Both!"], winLines: ["Well fought! The Den is north. The dungeons are on either side. Slowly."], prize: 2400 } }),
        { id: "ck_kid1", x: 6, y: 13, look: L.kid, dir: "right", cond: () => TB.flag("RES_RHODA_ASKED"), talk: () => TB.RES3.cheat(0) },
        { id: "ck_kid2", x: 29, y: 12, look: L.gamer3, dir: "left", cond: () => TB.flag("RES_RHODA_ASKED"), talk: () => TB.RES3.cheat(1) },
        { id: "ck_kid3", x: 29, y: 21, look: L.gamer, dir: "up", cond: () => TB.flag("RES_RHODA_ASKED"), talk: () => TB.RES3.cheat(2) },
        tr({ id: "ck_bard", x: 9, y: 21, look: L.challenger2, dir: "right", trainer: { id: "ck_bard", name: "BARD BALLAD", sight: 3, team: () => [mon("Questlet", 83), mon("Bitling", 83), mon("Wanderko", 84)],
          intro: ["Every quest needs a song! This one's called 'You Should Battle Me.' It's short."], winLines: ["New verse: 'And then I lost.' Rhymes with nothing. Like my career."], prize: 2300 } }),
      ],
      onEnter: async () => {
        TB.banner("Checkpoint Keep");
        if (!TB.flag("RES_KEEP_IN")) { TB.setFlag("RES_KEEP_IN"); await say("(A castle town full of flags. Every one goes 'ding' when you walk past. A herald waves.)"); await tips("TIP: Flags are checkpoints here. TIP: Touch one and your team rests. TIP: Checkpoints are my favorite kind of flag."); }
      },
    });
  })();
  const kx = (b) => out(b, "res_keep");
  inn("res_ck_inn", "Checkpoint Inn", L.nurse, "NURSE RESPAWNA", ["Lie down! Respawn! I mean... rest. That's what I meant."], kx(KB.inn), "inn");
  inn("res_ck_shop", "Keep Ink Shop", L.shop, "INK SHOP CLERK MOAT", ["Ink! Drawbridge is down, shop is open!"], kx(KB.shop), "shop", ["pixelink", "fineink", "rocketpop", "pixelberry", "tonic"]);
  room("res_lockett", { name: "Lockett's Chests", w: 9, h: 7, exit: kx(KB.lockett), carpet: "#8a6a3a", build: (g) => { rect(g, 1, 1, 7, 1, "K"); },
    extra: {
      objects: [{ x: 6, y: 2, draw: (px, py) => drawChest(px, py, TB.flag("RES_LOCKETT_CHEST")), use: async () => {
        if (TB.flag("RES_LOCKETT_CHEST")) { await say("(An open chest. A note inside: 'There were coins.')"); return; }
        TB.setFlag("RES_LOCKETT_CHEST"); S().coins += 1000; await notice("Found 1,000 coins!");
      } }],
      npcs: [{ id: "lk_lockett", x: 3, y: 3, look: L.elder, dir: "right", talk: async () => { await say("LOCKETT", "Every chest has a story. Most stories are 'there were coins.' Go on, open that one. It's a short story."); } }],
    } });
  room("res_rhoda", { name: "Rhoda's Workshop", exit: kx(KB.rhoda), carpet: "#e0703a", build: (g) => { rect(g, 1, 1, 9, 1, "K"); rect(g, 3, 3, 6, 3, "T"); },
    extra: { npcs: [
      { id: "rh_rhoda", x: 5, y: 2, look: L.rhoda, dir: "down", talk: () => TB.RES3.rhoda() },
      { id: "rh_tam", x: 8, y: 4, look: L.elder, dir: "left", talk: async () => { await say("TAM", "Tail's creaky, heart's soaring. Ah, the old days. Rhoda made the best games. Then she stopped. Ask her why sometime. Gently."); } },
    ] } });

  // the three side dungeons (puzzle rooms with a mini-boss)
  const dunDone = (i) => !!(S().resDun || {})[i];
  async function miniBoss(i, species, lv, name) {
    await say("(The far door grinds open. Something big steps out.)");
    const r = await TB.battle({ wild: raw(species, lv), sovereign: true, bg: "pixel", sovereignIntro: "MINI-BOSS! " + name + " blocks the way!" });
    if (r !== "win") { if (r === "lose") await TB.whiteout(); return false; }
    const d = S().resDun = S().resDun || {}; d[i] = true;
    await say("(The mini-boss bows, very politely, and shuffles off to reset for the next adventurer.)");
    await notice("Dungeon cleared! (" + Object.keys(d).length + " of 3)");
    S().coins += 1200; TB.give("pixelink", 2); await notice("Got 1,200 coins and 2 Pixel Ink!");
    return true;
  }
  room("res_dun1", { name: "Lever Hall", w: 13, h: 9, exit: kx(KB.d1), floor: "#8a8a96", floor2: "#7a7a86", wall: "#5a5a66", carpet: "#3a3a4a", build: (g) => { rect(g, 1, 3, 11, 3, "|"); put(g, 6, 3, "F"); },
    extra: {
      npcs: [{ id: "d1_gate", x: 6, y: 3, cond: () => !TB.flag("RES_LEVERS_OK"), drawFn: (px, py) => { TB.rr(px + 2, py, 60, 64, 4, "#6a6a7a", "#2a2a3a", 4); ctx.fillStyle = "#2a2a3a"; for (let i = 0; i < 4; i++) ctx.fillRect(px + 10 + i * 14, py + 4, 5, 56); },
        talk: async () => { await say("(A heavy iron gate. Three levers, somewhere, must open it.)"); } }],
      objects: [
        { x: 2, y: 6, draw: (px, py) => { TB.rr(px + 10, py + 10, 44, 30, 4, "#c8a070", "#7a5236", 3); }, use: async () => { await say("(A carved sign: 'The middle goes first. The left goes last. The right is never in a hurry, but never late.')"); } },
        ...[3, 6, 9].map((x, i) => ({ x, y: 5, draw: (px, py) => drawLever(px, py, (S().resLever || []).indexOf(i) >= 0 || dunDone(0)), use: () => TB.RES3.lever(i) })),
        { x: 6, y: 1, draw: (px, py) => drawChest(px, py, dunDone(0)), use: async () => { if (dunDone(0)) { await say("(An empty chest. The mini-boss left a thank-you note.)"); return; } await miniBoss(0, "Armorantle", 84, "Armorantle, the Lever Hall Keeper"); } },
      ],
    } });
  room("res_dun2", { name: "Riddle Rooms", w: 13, h: 9, exit: kx(KB.d2), floor: "#8a8a96", floor2: "#7a7a86", wall: "#5a5a66", carpet: "#3a3a4a", build: (g) => { rect(g, 1, 3, 11, 3, "|"); put(g, 6, 3, "F"); },
    extra: {
      npcs: [{ id: "d2_bars", x: 6, y: 3, cond: () => !TB.flag("RES_RIDDLE_OK"), drawFn: (px, py) => { ctx.fillStyle = "#2a2a3a"; for (let i = 0; i < 4; i++) ctx.fillRect(px + 8 + i * 14, py, 6, 64); },
        talk: async () => { await say("(Iron bars. Three riddle doors stand in front of them.)"); } }],
      objects: [
        ...[0, 1, 2].map((i) => ({ x: 3 + i * 4, y: 5, draw: (px, py) => { TB.rr(px + 10, py + 6, 44, 54, 6, "#6a4a2a", "#2a1a10", 4); TB.text(String(i + 1), px + 32, py + 16, 24, "#f2c232", "center", 900); }, use: () => TB.RES3.riddle(i) })),
        { x: 6, y: 1, draw: (px, py) => drawChest(px, py, dunDone(1)), use: async () => { if (!TB.flag("RES_RIDDLE_OK")) { await say("(A chest, behind bars. Answer the riddle doors first.)"); return; } if (dunDone(1)) { await say("(An empty chest.)"); return; } await miniBoss(1, "Bladesong", 84, "Bladesong, the Riddle Guard"); } },
      ],
    } });
  room("res_dun3", { name: "Dark Cellar", w: 13, h: 9, exit: kx(KB.d3), floor: "#3a3a46", floor2: "#32323e", wall: "#2a2a36", carpet: "#1a1a2a", build: (g) => { rect(g, 4, 3, 8, 3, "|"); },
    extra: {
      objects: [
        ...[[1, 1], [11, 1], [1, 6], [11, 6]].map(([x, y], i) => ({ x, y, draw: (px, py, t) => drawTorch(px, py, t, (S().resTorch || {})[i]), use: () => TB.RES3.torch(i) })),
        { x: 6, y: 1, draw: (px, py) => drawChest(px, py, dunDone(2)), use: async () => { if (Object.keys(S().resTorch || {}).length < 4) { await say("(Too dark to see the chest properly. Light the four torches first.)"); return; } if (dunDone(2)) { await say("(An empty chest.)"); return; } await miniBoss(2, "Frameheart", 85, "Frameheart, the Cellar Lurker"); } },
      ],
    } });
  room("res_den", { name: "The Den", w: 15, h: 11, exit: kx(KB.den), floor: "#8a8a96", floor2: "#7a7a86", wall: "#5a5a66", carpet: "#5a4a8a",
    build: (g) => { rect(g, 1, 1, 3, 1, "K"); rect(g, 11, 1, 13, 1, "K"); },
    extra: {
      objects: [{ x: 7, y: 9, use: async () => { await say("(A sign: 'ABANDON ALL HOPE (AND SNACKS).'" + (TB.flag("RES_SEAL_4") ? " Under it, a new sign: 'HINT: hope is allowed. Snacks too.')" : ")")); } }],
      npcs: [
        { id: "dn_lyle", x: 7, y: 1, look: L.lyle, dir: "down", talk: () => TB.RES3.lyle() },
        tr({ id: "dn_stealtha", x: 3, y: 7, look: L.rogue, dir: "right", trainer: { id: "dn_stealtha", name: "ROGUE STEALTHA", sight: 3, team: () => [mon("Mazemaw", 83), mon("Psypossum", 83), mon("Wanderko", 84)],
          intro: ["You didn't see me. You still don't. Battle anyway!"], winLines: ["You saw me. Nobody sees me. I'm a little flattered."], prize: 2600 } }),
        tr({ id: "dn_healia", x: 11, y: 5, look: L.cleric, dir: "left", trainer: { id: "dn_healia", name: "CLERIC HEALIA", sight: 3, team: () => [mon("Shroomy", 83), mon("Questlet", 84), mon("Tinkerbeetle", 84)],
          intro: ["I heal the party. The party is me. Let's battle!"], winLines: ["I'll heal my feelings. And your Echoes, if you ask nicely. ...Not during the gauntlet."], prize: 2600 } }),
        tr({ id: "dn_checksum", x: 7, y: 3, look: L.knight, dir: "down", trainer: { id: "dn_checksum", name: "PALADIN SIR CHECKSUM", sight: 2, team: () => [mon("Rivetle", 84), mon("Wanderko", 84), mon("Bladesong", 84)],
          intro: ["Halt! I verify every challenger. One, two, three... checked. Now, battle!"], winLines: ["Checksum: valid. You may see the Master."], prize: 2800 } }),
      ],
    } });

  // ======================================================================
  //  THE STORY
  // ======================================================================
  TB.RES3 = {
    async m05() {
      TB.setFlag("RES_M05_START");
      await TB.moment("SP-RES-10");
      await say("(Coin-Op City. Neon signs flash. Arcade cabinets line every street. It's very loud.)");
      TB.moment(null);
      await tips("TIP: This is Coin-Op City. TIP: Every cabinet here is a little bit alive.");
      await joy("Well, look at you! A new player! Come in, come in, mind the cables.");
      await joy("I'm Granny Joy. I've run the Joystick Palace for sixty years.");
      await joy("And today, for the first time in sixty years... nobody can Continue.");
      await say("(A whole row of cabinets reads: CONTINUE? 10... 9... 8... then goes blank.)");
      await joy("Someone stole the Continue Tokens out of my prize vault. All of them.");
      await joy("Every game in the city uses them. Lose a life, drop a token, play on.");
      await joy("Without them, one mistake and it's GAME OVER. Kids are crying. I'm crying. Look.");
      await say("(She is not crying. She's eating popcorn. But she looks sad about it.)");
      await TB.moment("SP-RES-11");
      await say("(A cabinet across the street plays a Stack Attack round on its own. The score is huge. The initials read LXA.)");
      await say("(A young woman in a long coat stands in front of it. She doesn't look away from the screen.)");
      TB.moment(null);
      await say("LEXA", "...");
      const p = await choose(["Are you Lexa?", "Have you seen a guy with a Ctrl+Z headset?"]);
      await say("LEXA", p === 0 ? "You're in my light." : "He went north. Toward the broken part of the map.");
      await say("LEXA", "The tokens are in the Pellet Maze, under the city. He left them there on purpose.");
      await say("LEXA", "Bait. He wants someone to chase him into the Glitch Fields.");
      await say("LEXA", "Go if you want. I won't stop you.");
      await say("(She clears four lines at once. The cabinet plays a fanfare. She walks off without looking back.)");
      if (TB.flag("RES_SAGE_1")) {
        await say("LEXA", "(not turning around) Is Sage eating?");
        const q = await choose(["Yeah, they're fine.", "Why don't you ask them?"]);
        await say("LEXA", q === 0 ? "Good." : "...Good question.");
        await say("(She's gone.)");
      }
      TB.setFlag("RES_LEXA");
      await joy("That was Lexa. She holds every high score in my palace.");
      await joy("Never smiles. Played here every day when she was little. Smiled all the time then.");
      await tips("TIP: The Pellet Maze! TIP: There's a hatch behind the claw machines. TIP: The Claw Parlor is the red one, north-east.");
    },
    async tokenDoor() {
      if (TB.flag("RES_M05")) { await say("(The token room is empty now. A single pellet sits in the corner, glowing smugly.)"); return; }
      if (!beat("mz_a") || !beat("mz_b")) { await say("(A regular door. It's locked from the grunts' side. Both maze grunts have keys on their belts.)"); return; }
      await say("(Behind the door: a pile of gold Continue Tokens and a note in red pen.)");
      await say("NOTE", "\"Nice job, hero. Want the Taleshard? Come and get it. ~~Good luck~~ No luck. -U\"");
      await say("NOTE", "\"P.S. I'm in the Glitch Fields. Bring snacks. It's boring when nobody's losing.\"");
      await tips("TIP: It's a trap. TIP: All traps are traps. TIP: We're still going, aren't we?");
      await TB.fade(300, true); TB.world.load("res_palace1", 6, 4, "up"); await TB.fade(300, false);
      await say("(Back upstairs. Granny Joy pours the tokens into the vault. Every cabinet in the city lights up: CONTINUE? YES!)");
      await joy("Oh, listen to that! That's the sound of a second chance, dear.");
      await joy("Keep three tokens. They'll open the gate to the Glitch Fields.");
      await joy("And come back and see me. I've got old stories about that Spire.");
      TB.give("contoken", 3); TB.give("gildedink", 1); TB.setFlag("RES_M05");
      await notice("Got 3 Continue Tokens and a Gilded Ink!");
      if (!TB.flag("RES_SEAL_2")) await tips("TIP: The Joystick Palace champions want the Block Seal first. TIP: Builder Bex, back in Blockton.");
      else await tips("TIP: The Palace champions will see you now! TIP: Arcade King Pix is on the top floor. TIP: He also wants high scores and prize tickets. TIP: Kings are needy.");
      TB.save();
    },
    async joy() {
      if (!TB.flag("RES_JOY_LEGEND")) {
        await joy("Mind the cables, dear. Popcorn? Story? Both? Both.");
        const p = await choose(["Tell me a story.", "Just popcorn, thanks."]);
        if (p !== 0) { await joy("Smart. The popcorn's better than my stories. Don't tell my stories."); return; }
        TB.setFlag("RES_JOY_LEGEND");
        await joy("Sit down, dear. This is the story of the first game ever played here.");
        await joy("In the beginning, the Reach had one rule: one life. Fall once and you were done.");
        await joy("Folks got scared. Nobody jumped, nobody explored. The world stood still.");
        await joy("So a bird made of green light flew down. Respawnix, the Extra Life.");
        await joy("Wherever it dropped a heart, people could try again. And they got brave.");
        await joy("But then nothing mattered. Fall? Who cares. Lose? Who cares. People got bored.");
        await joy("So up from the broken places came Nullcrash, the Fatal Error.");
        await joy("Wherever it touched, a mistake cost something. And winning felt good again.");
        await joy("They fought for ages. Then they made a deal and put it in a crystal.");
        await joy("The Continue Taleshard. 'Try again, but try for real.' That's our heart, dear.");
        await joy("If you want to meet them properly, you'll need their Crests.");
        await joy("The Extra Life Crest is made of three hidden 1-Up Hearts. The Error Crest... is in the broken part.");
        return;
      }
      await joy("Mind the cables, dear. " + (TB.flag("RES_SEAL_3") ? "Pix lost nine games today. He's never been happier." : "The King's upstairs. He hasn't played a game in months. Go cheer him up?"));
    },
    async cabinet(k) {
      if (!TB.flag("RES_M05")) { await say("(The cabinet reads: CONTINUE? 9... 8... GAME OVER. It's out of tokens.)"); return; }
      const flag = k === "stack" ? "RES_SCORE_STACK" : "RES_SCORE_PELLET";
      const title = k === "stack" ? "STACK ATTACK" : "PELLET MAZE";
      if (TB.flag(flag)) { await say("(" + title + ". Your initials are on the board. Under LXA. Way under. Still there!)"); }
      const p = await choose(["Play!", "Not now."], title + ": beat the house score?");
      if (p !== 0) return;
      const ok = await TB.RES_ARCADE({ title, need: 5, zone: 0.18, speed: 1.0, lives: 2, color: k === "stack" ? "#3a7ae0" : "#f2c232" });
      if (!ok) { await say("(GAME OVER. CONTINUE? YES! ...You try again whenever you like. That's the whole point.)"); return; }
      if (!TB.flag(flag)) { TB.setFlag(flag); await notice("NEW HIGH SCORE! " + title); ring(5); await notice("Got 5 Gold Rings!"); }
      else await notice("NEW HIGH SCORE! (Again!)");
    },
    async trixie() {
      const t = (x) => say("TRADER TRIXIE", x), n = S().resTickets || 0;
      await t("Tickets for prizes! A hundred tickets for a bouncy ball! A thousand for a slightly bigger bouncy ball!");
      if (n >= 5 && !TB.flag("RES_TICKETS_DONE")) {
        TB.setFlag("RES_TICKETS_DONE"); TB.give("bouncyball", 1);
        await t("Five battle tickets! That's... not a hundred. But I like your face. Bouncy ball! The King checks for these, you know.");
        await notice("Got a Bouncy Ball!");
      } else if (!TB.flag("RES_TICKETS_DONE")) await t("You get a ticket for every battle you win against Coin-Op City's players. Bring me five! (" + n + " / 5)");
      else await t("It bounces! Isn't it great? I've got " + (n * 7) + " more. Don't ask why.");
    },
    pixList() {
      return [
        { name: "Bring back the Continue Tokens", how: "The Pellet Maze, under the Claw Parlor", now: TB.flag("RES_M05") ? 1 : 0, need: 1 },
        { name: "High score on Stack Attack", how: "High Score Hall, Coin-Op City", now: TB.flag("RES_SCORE_STACK") ? 1 : 0, need: 1 },
        { name: "High score on Pellet Maze", how: "High Score Hall, Coin-Op City", now: TB.flag("RES_SCORE_PELLET") ? 1 : 0, need: 1 },
        { name: "Win 5 prize tickets in battles", how: "Coin-Op City's players, then Trader Trixie", now: TB.flag("RES_TICKETS_DONE") ? 5 : Math.min(5, S().resTickets || 0), need: 5 },
        { name: "The Palace champions", how: "Coinslot, Grabby and Ace, one per floor", now: PALACE.filter(beat).length, need: 3 },
      ];
    },
    async pix() {
      if (TB.flag("RES_SEAL_3")) { await pix("I lost nine games today! Personal record! Of losing! For fun!"); return; }
      if (!TB.flag("RES_PIX_MET")) {
        TB.setFlag("RES_PIX_MET");
        await TB.moment("SP-RES-12");
        await say("(A throne built from old cabinets. A teen in a paper crown and sunglasses. He doesn't look up.)");
        TB.moment(null);
        await pix("Halt. The King is busy. The King is... not playing anything.");
        await pix("I am the Arcade King. Was. Am. Kinda.");
        await pix("Every top score in this palace used to say PIX. Now they say LXA.");
        await pix("Some lady came in, beat them all in one afternoon, and left. Didn't even say hi.");
        await pix("So I stopped playing. Can't lose your crown if you never play. Big brain.");
        await tips("TIP: That's not big brain. TIP: That's small brain in a crown.");
        await pix("Who said that? Was that the pop-up? Rude. Accurate. But rude.");
      }
      const l = this.pixList();
      if (!l.every(K.done)) { await pix("A King only battles a worthy player. The royal decree says:"); await list("pix", l); return; }
      if (!TB.flag("RES_PIX_PLAYED")) {
        const p = await choose(["Play one game with me. Just for fun.", "Lexa beats everyone. You're in good company."]);
        await pix(p === 0 ? "...For fun? Nobody's said that to me in years." : "...Huh. I never thought of it like that.");
        await say("(You and Pix play one round of Stack Attack side by side. Your score doesn't matter.)");
        await say("(Pix laughs halfway through. He drops a block in the wrong spot and laughs louder.)");
        await pix("I forgot! I forgot it's FUN even when you mess up! Oh man.");
        await pix("The crown was never the score. It was the playing.");
        TB.setFlag("RES_PIX_PLAYED");
      }
      const q = await choose(["Battle!", "Not yet."], "Battle Arcade King Pix for the Token Seal?");
      if (q !== 0) { await pix("Take your time. I'm going to play something. For fun. Weird feeling. Good weird."); return; }
      await pix("Okay. Okay okay okay. Now let's battle. For real. With crowns on.");
      await say("(He hands you a paper crown. It says PLAYER 2.)");
      const team = [raw("Stackit", 83), mon("Lineclear", 84), mon("Ghostgobbler", 84), raw("Flarecap", 84), mon("Combotron", 85)];
      const r = await TB.battle({ bg: "pixel", trainer: { name: "ARCADE KING PIX", look: L.pix, team, lastLine: "Combotron! Final round! Insert everything!",
        winLines: ["GG! GG for real! Put your initials on my heart. Figuratively."], loseLines: ["Victory for the King! Wanna go again? Again? AGAIN?"], prize: 8000 } });
      if (r !== "win") { if (r === "lose") await K.lose("res_pix", team, "Arcade King Pix"); return; }
      TB.setFlag("RES_SEAL_3"); S().seals = (S().seals || 0) + 1;
      await TB.moment("SP-RES-13", "flash");
      await notice("Got the Token Seal!");
      TB.moment(null);
      await pix("The Token Seal! Jump pads launch you into a Glide now. Wheee!");
      S().coins += 2000; TB.give("pixelink", 3); await notice("Got 2,000 coins and 3 Pixel Ink!");
      await pix("Stack Attack is downstairs. Score 10,000 and Stackits go nuts for it.");
      await pix("I'm going to go lose at everything. On purpose. For fun. Bye!");
      await tips("TIP: Checkpoint Keep is north-east of the city. TIP: The drawbridge is down for you now.");
      TB.save();
    },

    // ---------- Checkpoint Keep ----------
    async lever(i) {
      if (dunDone(0) || TB.flag("RES_LEVERS_OK")) { await say("(The lever is locked in place. The gate is open.)"); return; }
      const want = [1, 2, 0], s = S().resLever = S().resLever || [];
      s.push(i);
      await say("(CLUNK. You pull lever " + (i + 1) + ".)");
      if (want[s.length - 1] !== i) {
        S().resLever = [];
        await say("(A foam axe swings out of the wall. BONK. All the levers snap back up.)");
        await tips("TIP: Read the sign again. TIP: It's a riddle. TIP: Riddles are tips that are bad at their job.");
        return;
      }
      if (s.length === 3) { TB.setFlag("RES_LEVERS_OK"); await say("(Three clunks in a row. The iron gate rumbles up. A chest waits beyond it.)"); }
    },
    async riddle(i) {
      if (TB.flag("RES_RIDDLE_OK")) { await say("(The door stands open. The riddle is solved.)"); return; }
      const R = [
        ["DOOR 1", "What has keys but can't open locks?", ["A piano.", "A lockpicker.", "A ghost."], 0],
        ["DOOR 2", "The more you take, the more you leave behind. What are they?", ["Footsteps.", "Coins.", "Cookies."], 0],
        ["DOOR 3", "What can you catch but not throw?", ["A cold.", "A ball.", "A Chompip."], 0],
      ];
      const d = S().resRiddle = S().resRiddle || {};
      if (d[i]) { await say("(" + R[i][0] + " is already open.)"); return; }
      const [nm, q, opts, a] = R[i];
      const p = await choose(opts, nm + ": " + q);
      if (p !== a) { await say("(The door says 'Nope!' in a deep, friendly voice. A tiny hint sign pops out: 'Think simpler.')"); return; }
      d[i] = true; await say("(" + nm + " swings open with a happy ding.)");
      if (Object.keys(d).length >= 3) { TB.setFlag("RES_RIDDLE_OK"); await say("(All three doors are open. The bars in front of the chest slide away.)"); }
    },
    async torch(i) {
      const d = S().resTorch = S().resTorch || {};
      if (d[i]) { await say("(The torch crackles happily.)"); return; }
      d[i] = true; await say("(You light the torch. The cellar gets a little less scary. " + Object.keys(d).length + " of 4.)");
      if (Object.keys(d).length >= 4) await say("(All four torches are lit. In the middle of the room, a chest. And something big, behind it, blinking at the light.)");
    },
    async rhoda() {
      const r = (t) => say("RETRO RHODA", t);
      if (TB.flag("RES_RHODA_DONE")) { await r("Floppy disks: bite-free, mostly. Come in! ...Oh, it's you. My favorite fair player."); return; }
      if (!TB.flag("RES_RHODA_ASKED")) {
        TB.setFlag("RES_RHODA_ASKED");
        await r("Floppy disks: bite-free, mostly. Come in!");
        await r("I'm Rhoda. I made games once. Long story. Short version: I care a lot about fair play.");
        await r("And today, three kids in this town got 'free cheat codes' from a stranger in a grey hoodie.");
        await tips("TIP: Rule three! TIP: I SAID rule three!");
        await r("Cheat codes from a stranger are never free. They cost you the fun. Can you talk to them? Gently. They're good kids.");
        await r("One by the west road, one by the east flags, and one down in the south meadow.");
        return;
      }
      const n = Object.keys(S().resCheats || {}).length;
      if (n < 3) { await r("Talked to them all? (" + n + " / 3) Gently, remember. Nobody likes being told off by a stranger. Even a nice one."); return; }
      TB.setFlag("RES_RHODA_DONE");
      await r("All three of them came by to show me their real scores. Smaller numbers. Bigger smiles.");
      await r("That's the thing about fair play. You get to keep the win. Here, for Lyle's Den. He'll want to know you're a fair one.");
      TB.give("fineink", 3); S().coins += 1500; await notice("Got 3 Fine Ink and 1,500 coins!");
    },
    async cheat(i) {
      const d = S().resCheats = S().resCheats || {};
      const who = ["KID (PIP)", "GAMER (DOT)", "GAMER (MAX)"][i];
      if (d[i]) { await say(who, ["I beat level 3 for real! It took nine tries! Nine!", "I'm terrible at this game now. It's AMAZING.", "My score's real. It's small. It's mine."][i]); return; }
      const lines = [
        ["A man in a hoodie gave me a code! Now I never lose! ...It's kind of boring, actually."],
        ["Infinite lives! Infinite coins! Infinite... why does it feel like nothing?"],
        ["I typed in the code and now my Echo is level 9,999. It won't listen to me. It just stares."],
      ][i];
      for (const l of lines) await say(who, l);
      const p = await choose(["Want to try it for real?", "Cheaters never win!"]);
      if (p !== 0) { await say(who, "Hey! You don't even know me! (They turn away. Maybe try that more gently.)"); return; }
      d[i] = true;
      await say(who, ["...Yeah. Okay. I'll delete it. If I lose, I can just try again, right?", "Real coins. Real lives. Real fun. Okay. Deleting.", "Okay. Bye, code. Hi, actual game."][i]);
      await say("(They throw the code away. It was written on a napkin. TIPS stamps it: REPORTED.)");
      await notice("Cheat codes tossed: " + Object.keys(d).length + " of 3");
    },
    lyleList() {
      return [
        { name: "Clear the three side dungeons", how: "Lever Hall, the Riddle Rooms and the Dark Cellar", now: [0, 1, 2].filter(dunDone).length, need: 3 },
        { name: "Retro Rhoda's fair-play errand", how: "Rhoda's Workshop, Checkpoint Keep", now: TB.flag("RES_RHODA_DONE") ? 1 : 0, need: 1 },
        { name: "The Keep's party", how: "Rogue Stealtha, Cleric Healia and Paladin Sir Checksum, in the Den", now: DEN.filter(beat).length, need: 3 },
      ];
    },
    async lyle() {
      if (TB.flag("RES_SEAL_4")) { await lyle("I added a hint sign to everything. Even my lunchbox. 'Hint: sandwich.'"); return; }
      if (!TB.flag("RES_LYLE_MET")) {
        TB.setFlag("RES_LYLE_MET");
        await TB.moment("SP-RES-14");
        await say("(A stone hall. Spike traps, swinging axes made of foam, a sign: 'ABANDON ALL HOPE (AND SNACKS).')");
        TB.moment(null);
        await lyle("Welcome, adventurer, to the HARDEST DUNGEON IN THE REALM!");
        await lyle("I'm Lyle. I build dungeons. Nobody has ever finished mine.");
        await lyle("Not one. Ever. I'm so proud. And... a little lonely, actually.");
        await tips("TIP: There's a door with no handle. TIP: And a floor that's entirely traps.");
        await tips("TIP: And the key is inside a locked box. Inside the room the key opens.");
        await lyle("Clever, right?!");
        await tips("TIP: No.");
        await lyle("People come in, try once, and leave. They say 'unfair.' Ha! Weaklings.");
        await lyle("...They don't come back, though. Nobody comes back.");
        const p = await choose(["A good dungeon is hard but fair.", "Undo gave up on everything because games felt unfair."]);
        await lyle(p === 0 ? "Fair? Fair is... a thing I could try." : "...Oh no. I did that to people too, didn't I?");
        await lyle("Prove you're a real adventurer first. Clear the Keep's three side dungeons. Help Rhoda. Beat my party. Then we'll talk fair.");
      }
      const l = this.lyleList();
      if (!l.every(K.done)) { await lyle("The quest log says:"); await list("lyle", l); return; }
      if (!TB.flag("RES_LYLE_FAIR")) {
        await lyle("You did it all. Okay. Help me fix the Den. Tell me what's unfair. I'll take notes.");
        const traps = [["A door with no handle.", 1], ["A spike pit you can see coming, with a jump pad.", 0], ["The key, locked in a box, in the room the key opens.", 1], ["A boss who tells you his weakness if you ask nicely.", 0]];
        for (const [t, unfair] of traps) {
          const p = await choose(["Fair.", "Unfair."], "TRAP: " + t);
          if (p === unfair) await lyle(unfair ? "Unfair. Noted. I'll fix it!" : "Fair! Hard, but fair. It stays!");
          else await lyle(unfair ? "Fair?! Really? ...You're being nice. It's unfair. I'll fix it anyway." : "Unfair? Hmm. It's hard, but you CAN learn it. I'll add a hint sign, just in case.");
        }
        await say("(The key-in-a-box gets a little hint sign. The no-handle door gets a handle. Lyle beams.)");
        await lyle("A hint sign! People can still lose, but now they can learn!");
        TB.setFlag("RES_LYLE_FAIR");
      }
      const q = await choose(["Battle!", "Not yet."], "Battle Dungeon Master Lyle for the Key Seal?");
      if (q !== 0) { await lyle("The boss waits! Patiently! That's new for me too."); return; }
      await lyle("Every dungeon ends with a boss. I'm the boss. EN GARDE!");
      const team = [mon("Wanderko", 84), raw("Armorantle", 85), mon("Bladesong", 85), raw("Craftitan", 85), mon("Keeperko", 86)];
      const r = await TB.battle({ bg: "pixel", trainer: { name: "DUNGEON MASTER LYLE", look: L.lyle, team, lastLine: "Keeperko! Final boss phase! ...Phase two? I only made one phase.",
        winLines: ["The first person to finish my dungeon! I'm going to cry into my helmet!"], loseLines: ["The boss wins! But look, there's a checkpoint right outside. Fair!"], prize: 8500 } });
      if (r !== "win") { if (r === "lose") await K.lose("res_lyle", team, "Dungeon Master Lyle"); return; }
      TB.setFlag("RES_SEAL_4"); S().seals = (S().seals || 0) + 1;
      await TB.moment("SP-RES-15", "flash");
      await notice("Got the Key Seal!");
      TB.moment(null);
      await lyle("The Key Seal. Light up dark places now.");
      await lyle("And the Boss Key. It opens the bottom of the Lag Temple. Ancient place. Not mine.");
      await lyle("Whoever built it was MEAN. Even meaner than me. Before today.");
      S().coins += 2500; TB.give("bosskey", 1); await notice("Got 2,500 coins and the Boss Key!");
      await tips("TIP: Four Seals! TIP: The broken wall east of the Keep leads to the Glitch Fields. TIP: Undo is out there. TIP: So is the Taleshard.");
      if (TB.MAPS.res_glitch) await tips("TIP: Bring the Continue Tokens. TIP: And snacks. He said snacks.");
      TB.save();
    },

    journalRows() {
      const rows = [];
      if (TB.flag("RES_SEAL_2") && !TB.flag("RES_SEAL_3")) {
        rows.push({ label: "Token Seal (Arcade King Pix)", sub: TB.flag("RES_M05_START") ? "Joystick Palace, Coin-Op City" : "Go east from Blockton to Coin-Op City", dim: true });
        if (TB.flag("RES_M05_START")) rows.push(...K.rows(this.pixList()));
      }
      if (TB.flag("RES_SEAL_3") && !TB.flag("RES_SEAL_4")) {
        rows.push({ label: "Key Seal (Dungeon Master Lyle)", sub: "The Den, Checkpoint Keep (north-east of Coin-Op City)", dim: true });
        rows.push(...K.rows(this.lyleList()));
      }
      if (TB.flag("RES_M05_START") && !TB.flag("RES_M05") && !TB.flag("RES_SEAL_2")) rows.push({ label: "○ Find the Continue Tokens", sub: "The Pellet Maze, under the Claw Parlor in Coin-Op City" });
      return rows;
    },
  };
  TB.RES_JOURNAL.push(() => TB.RES3.journalRows());
})(window.TB);

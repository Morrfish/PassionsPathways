// Taleborn: Capeworth part 2. Speech Bubble Bridge (CAP-M07, Sage), Gutter Alley (a rainy town: the Roost, Gadget Pawn,
// Fumble's store, Chef Kwan's noodle stand, Inspector Grey's Clue Board, the Mischief Board), CAP-M02 "The Case of the
// Missing Capes", Rooftop Run (night route, CAP-M08 Lexa), the storm drains (Pip), and the Nightjar's Roost Seal (CAP-C2).
// Story source: story/03_CAPEWORTH.md (Sections 6, 7, 8, 9, 12 S10, 15 and "Realm layout").
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, T = 64;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const K = TB.KIT("Capeworth", { battleBg: "comic", floor: "#d8d0e0", floor2: "#c8c0d4", wall: "#4a4258", carpet: "#3a3448" });
  const { mon, raw, G, rect, put, strs, beat, tr, blocker, room, door, out, inn, fadeTo } = K;
  const L = TB.LOOKS;
  const cap = (t) => say("CAPTION", t);
  Object.assign(L, {
    dash: { shirt: "#f2e8c8", hair: "#8a4a2a", pants: "#5a4a3a", hat: "#7a6a4a" },
    nightjar: { shirt: "#2a2a3a", hair: "#1a1a24", pants: "#1a1a24", hood: "#2a2a3a" },
    robbie: { shirt: "#3a7a4a", hair: "#1a1a1a", pants: "#2a2a30", hat: "#1a1a1a" },
    sax: { shirt: "#6a3a8a", hair: "#2a1a10", pants: "#2a2a30", hat: "#2a2a30" },
    newsie: { shirt: "#c8b8a0", hair: "#c87a3a", pants: "#5a4a3a", hat: "#8a7a5a" },
    grey: { shirt: "#8a8a8a", hair: "#6a6a6a", pants: "#4a4a4a", hat: "#6a6a6a" },
    chef: L.chef || { shirt: "#ffffff", hair: "#2a2a2a", pants: "#3a3a3a", apron: "#ffffff" },
    runner: { shirt: "#3cb4ff", hair: "#2a1a10", pants: "#2a2a30" },
    villainkid: { shirt: "#5a2a7a", hair: "#2a2a2a", pants: "#2a2a30", hood: "#5a2a7a" },
    washer: { shirt: "#3a8ad8", hair: "#e0a050", pants: "#2a4a9a", hat: "#f2c232" },
  });
  TB.ITEMS.utilitybelt = { name: "Utility Belt", desc: "Robbie Rook's own design. A Gadgebat that wears one Ascends.", evo: "Utility Belt", price: 3000 };
  TB.ITEMS.whoopee = { name: "Whoopee Cushion", desc: "A joke from the Mischief Board. It does nothing. Loudly.", key: true, price: 0 };

  // ---------- Night: Rooftop Run (and the drains) are always night, so night Ascensions happen there ----------
  TB.isNight = () => !!(TB.world && TB.world.map && TB.world.map.night);

  // ======================================================================
  //  SPEECH BUBBLE BRIDGE (route C1)
  // ======================================================================
  (function () {
    const W = 36, H = 17;
    const g = G(W, H, "~");
    rect(g, 0, 5, W - 1, 11, "=");
    rect(g, 8, 5, 13, 6, '"'); rect(g, 18, 10, 24, 11, '"'); rect(g, 27, 5, 31, 6, '"'); rect(g, 3, 10, 6, 11, '"');
    [[6, 5], [16, 5], [26, 5], [10, 11], [16, 11], [30, 11]].forEach(([x, y]) => put(g, x, y, "L"));
    put(g, 2, 5, "n");
    TB.MAPS.cap_bridge = {
      name: "Speech Bubble Bridge", tiles: strs(g), paved: true, grass: "#c8d8f0", grass2: "#b8c8e4", path: "#fbf8ee", tall: "#bfe8ff", wall: "#8a8a9a", battleBg: "comic", realm: "Capeworth",
      encounters: { rate: 0.13, table: [["Capup", 35, 37, 4], ["Webbit", 35, 37, 4], ["Pebblox", 35, 37, 3], ["Wrenlet", 35, 37, 2]] },
      signs: [{ x: 2, y: 5, text: ["SPEECH BUBBLE BRIDGE. Please do not pop the bridge.", "EAST: Gutter Alley. WEST: Splash Page Plaza."] }],
      warps: [
        { x: 0, y: 8, to: "cap_plaza", tx: 38, ty: 15, dir: "left" }, { x: 0, y: 9, to: "cap_plaza", tx: 38, ty: 16, dir: "left" },
        { x: W - 1, y: 8, to: "cap_alley", tx: 1, ty: 14, dir: "right" }, { x: W - 1, y: 9, to: "cap_alley", tx: 1, ty: 15, dir: "right" },
      ],
      triggers: [{ x: 4, y: 5, h: 7, cond: () => TB.flag("CAP_SEAL_1") && !TB.flag("CAP_SAGE_1"), run: () => TB.CAP2.m07() }],
      objects: [], buildings: [],
      npcs: [
        tr({ id: "cb_kevin", x: 10, y: 10, look: L.kid, dir: "up", trainer: { id: "cb_kevin", name: "YOUNGSTER KEVIN", sight: 3, team: () => [mon("Capup", 36), mon("Valorpup", 37)],
          intro: ["I've got a cape! It's a towel, but it's a heroic towel!"], winLines: ["My towel... it's wet with tears. Heroic tears."], prize: 700 } }),
        tr({ id: "cb_june", x: 20, y: 6, look: L.villainkid, dir: "down", trainer: { id: "cb_june", name: "COSPLAYER JUNE", sight: 3, team: () => [mon("Swingling", 37), mon("Swingling", 37)],
          intro: ["Guess who I'm dressed as! ...No. No. It's a spider. I'm a SPIDER."], winLines: ["At least my costume survived. Mostly. One leg fell off."], prize: 720 } }),
        tr({ id: "cb_ty", x: 28, y: 10, look: L.fisher || L.kid, dir: "up", trainer: { id: "cb_ty", name: "RIVER FISHER TY", sight: 3, team: () => [mon("Puffbrella", 37), mon("Puffbrella", 38)],
          intro: ["I fish off the bridge. Mostly I catch words. Yesterday I caught a SPLASH."], winLines: ["That one got away. Like all of them."], prize: 720 } }),
        tr({ id: "cb_mo", x: 33, y: 6, look: L.cop, dir: "down", trainer: { id: "cb_mo", name: "MAIL CARRIER MO", sight: 2, team: () => [mon("Wrenlet", 37), mon("Valorpup", 38)],
          intro: ["Neither rain nor sleet nor supervillains! Battle!"], winLines: ["Return to sender. That's me. I'm the sender."], prize: 740 } }),
        { id: "cb_sage", x: 7, y: 8, look: L.sage, dir: "left", cond: () => false, talk: () => TB.CAP2.m07() },
      ],
      overlay: () => { ctx.fillStyle = "rgba(60,180,255,0.05)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); },
      onEnter: async () => { TB.banner("Speech Bubble Bridge"); },
    };
  })();

  // ======================================================================
  //  GUTTER ALLEY (town)
  // ======================================================================
  const GA = {
    roost: { x: 15, y: 1, w: 6, h: 7, roof: "#4a3a5a", wall: "#8a7a6a", label: "The Roost" },
    inn: { x: 3, y: 3, w: 5, h: 4, roof: "#d0506a", wall: "#f0e0e8", label: "Healing Inn" },
    shop: { x: 9, y: 3, w: 5, h: 4, roof: "#3c8ef0", wall: "#e0e8f4", label: "Ink Shop" },
    pawn: { x: 24, y: 2, w: 5, h: 4, roof: "#3a7a4a", wall: "#d8d0c0", label: "Gadget Pawn" },
    fumble: { x: 30, y: 2, w: 5, h: 4, roof: "#c87a3a", wall: "#e8dcc8", label: "Fumble's Store" },
    homes: { x: 3, y: 21, w: 7, h: 5, roof: "#6a4a5a", wall: "#d8c8c0", label: "Pruitt Walk-Ups" },
  };
  const gex = (b) => out(b, "cap_alley");
  function rain(dark) {
    const t = TB.world.time || 0, w = TB.W / TB.ZOOM, h = TB.H / TB.ZOOM;
    ctx.fillStyle = dark; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(200,220,255,0.35)"; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i < 70; i++) { const x = ((i * 137 + t * 300) % (w + 60)) - 30, y = ((i * 89 + t * 900) % (h + 40)) - 20; ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 22); }
    ctx.stroke();
  }
  function drawStall(px, py, t) {
    TB.rr(px - 4, py + 10, 128, 50, 6, "#8a4a2a", "#3a2a48", 3);
    ctx.fillStyle = "#d8343a"; for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? "#ffffff" : "#d8343a"; ctx.fillRect(px - 8 + i * 17, py - 22, 17, 22); }
    TB.text("NOODLES", px + 60, py + 20, 20, "#ffe08a", "center", 900);
    ctx.fillStyle = "rgba(255,255,255,0.4)"; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(px + 30 + i * 30, py + 2 - ((t * 20 + i * 9) % 30), 5, 0, 7); ctx.fill(); }
  }
  function drawBoard(px, py, label, col) {
    TB.rr(px + 2, py - 30, 60, 76, 6, "#b8844c", "#3a2a48", 3);
    TB.rr(px + 8, py - 24, 48, 52, 4, col, null, 0);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(px + 12, py - 18, 18, 14); ctx.fillStyle = "#ffe08a"; ctx.fillRect(px + 34, py - 12, 16, 16); ctx.fillStyle = "#bfe8ff"; ctx.fillRect(px + 16, py + 4, 20, 14);
    TB.text(label, px + 32, py + 30, 16, "#ffffff", "center", 900);
  }
  function drawPuddle(px, py, t) { ctx.fillStyle = "rgba(80,120,180,0.55)"; ctx.beginPath(); ctx.ellipse(px + 32, py + 40, 30, 12 + Math.sin(t * 3), 0, 0, 7); ctx.fill(); }
  function drawSpot(px, py, t, col) { const a = 0.5 + Math.sin(t * 5) * 0.3; ctx.fillStyle = col; ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(px + 32, py + 40, 10, 0, 7); ctx.fill(); ctx.globalAlpha = 1; TB.text("?", px + 32, py + 2, 26, "#ffe08a", "center", 900); }
  function drawMural(px, py) {
    TB.rr(px - 32, py - 40, 128, 96, 6, "#e8d8c0", "#3a2a48", 3);
    ctx.fillStyle = "#d8343a"; ctx.fillRect(px + 14, py - 26, 36, 44);
    ctx.fillStyle = TB.flag("CAP_M02_DONE") ? "#2a4a9a" : "#ffffff"; ctx.beginPath(); ctx.moveTo(px + 14, py - 20); ctx.lineTo(px - 14, py + 40); ctx.lineTo(px + 50, py + 40); ctx.lineTo(px + 50, py - 20); ctx.fill();
  }
  function drawGrate(px, py) { ctx.fillStyle = "#2a2a30"; ctx.fillRect(px + 8, py + 18, 48, 34); ctx.fillStyle = "#5a5a68"; for (let i = 0; i < 5; i++) ctx.fillRect(px + 12 + i * 9, py + 20, 4, 30); }
  (function () {
    const W = 36, H = 30;
    const g = G(W, H, "|");
    rect(g, 1, 1, W - 2, H - 2, "=");
    put(g, 0, 14, "="); put(g, 0, 15, "=");
    put(g, W - 1, 8, "="); put(g, W - 1, 9, "=");
    rect(g, 1, 17, 5, 19, '"'); rect(g, 29, 14, 33, 16, '"'); rect(g, 12, 26, 20, 27, '"');
    [[8, 9], [28, 9], [15, 20], [30, 24], [22, 9]].forEach(([x, y]) => put(g, x, y, "L"));
    [[1, 10], [34, 12], [20, 18], [2, 27], [11, 21]].forEach(([x, y]) => put(g, x, y, "|"));
    put(g, 14, 12, "|"); put(g, 15, 12, "|");
    put(g, 21, 12, "|"); put(g, 28, 20, "|"); put(g, 33, 26, "|"); put(g, 34, 26, "|");
    put(g, 2, 13, "n");
    const m02on = () => TB.flag("CAP_M02_ON") && !TB.flag("CAP_M02_DONE");
    TB.MAPS.cap_alley = {
      name: "Gutter Alley", tiles: strs(g), paved: true, grass: "#4a4a5a", grass2: "#42424e", path: "#5a5a6a", tall: "#6a7a9a", wall: "#2a2438", battleBg: "comicnight", realm: "Capeworth",
      encounters: { rate: 0.12, table: [["Gigglet", 36, 38, 4], ["Pebblox", 36, 38, 3], ["Minkspy", 36, 38, 3], ["Nightpip", 37, 38, 2]] },
      buildings: [door(GA.roost, "ga_r1", { x: 5, y: 6 }), door(GA.inn, "ga_inn"), door(GA.shop, "ga_shop"), door(GA.pawn, "ga_pawn"), door(GA.fumble, "ga_fumble"), door(GA.homes, "ga_homes", { x: 6, y: 8 })],
      signs: [{ x: 2, y: 13, text: ["GUTTER ALLEY. Mind the puddles. Some of them are deeper than they look.", "(A sticker underneath: 'THIS SIGN BELONGS TO CATS. — THE CATS.')"] }],
      warps: [
        { x: 0, y: 14, to: "cap_bridge", tx: 34, ty: 8, dir: "left" }, { x: 0, y: 15, to: "cap_bridge", tx: 34, ty: 9, dir: "left" },
        { x: W - 1, y: 8, to: "cap_rooftops", tx: 1, ty: 26, dir: "right", cond: () => TB.flag("CAP_M02_DONE"), blockedText: ["A rusty fire escape up to the rooftops.", "DASH: Case first! Rooftops later! Front page or bust!"] },
        { x: W - 1, y: 9, to: "cap_rooftops", tx: 1, ty: 27, dir: "right", cond: () => TB.flag("CAP_M02_DONE"), blockedText: ["A rusty fire escape up to the rooftops.", "DASH: Case first! Rooftops later! Front page or bust!"] },
      ],
      triggers: [{ x: 1, y: 14, h: 2, cond: () => m02on() && !TB.flag("CAP_M02_ALLEY"), run: () => TB.CAP2.m02alley() }],
      objects: [
        { x: 14, y: 12, draw: (px, py, t) => drawStall(px, py, t), use: () => TB.CAP2.kwan() }, { x: 15, y: 12, use: () => TB.CAP2.kwan() },
        { x: 21, y: 12, draw: (px, py) => drawBoard(px, py, "CLUES", "#3a3448"), use: () => TB.CAP2.clueBoard() },
        { x: 28, y: 20, draw: (px, py) => drawBoard(px, py, "MISCHIEF", "#5a2a7a"), use: () => TB.CAP2.mischief() },
        { x: 33, y: 26, draw: (px, py) => drawMural(px, py), use: () => TB.CAP2.mural() }, { x: 34, y: 26, use: () => TB.CAP2.mural() },
        { x: 8, y: 16, draw: (px, py, t) => drawPuddle(px, py, t), use: () => TB.CAP2.puddle() },
        { x: 24, y: 27, draw: (px, py) => drawGrate(px, py), use: () => TB.CAP2.grate() },
        { x: 12, y: 18, cond: () => m02on() && TB.flag("CAP_M02_ALLEY") && !TB.flag("CAP_M02_C1"), draw: (px, py, t) => drawSpot(px, py, t, "#ff9ac8"), use: () => TB.CAP2.m02clue(1) },
        { x: 19, y: 23, cond: () => m02on() && TB.flag("CAP_M02_ALLEY") && !TB.flag("CAP_M02_C2"), draw: (px, py, t) => drawSpot(px, py, t, "#1a1a1a"), use: () => TB.CAP2.m02clue(2) },
        { x: 27, y: 12, cond: () => m02on() && TB.flag("CAP_M02_ALLEY") && !TB.flag("CAP_M02_C3"), draw: (px, py, t) => drawSpot(px, py, t, "#ffffff"), use: () => TB.CAP2.m02clue(3) },
      ],
      npcs: [
        { id: "ga_kwan", x: 13, y: 12, look: L.chef, dir: "right", talk: () => TB.CAP2.kwan() },
        { id: "ga_grey", x: 22, y: 13, look: L.grey, dir: "down", talk: () => TB.CAP2.clueBoard() },
        { id: "ga_sax", x: 10, y: 10, look: L.sax, dir: "down", cond: () => !(TB.CAP2.roostReady() && !beat("gr_sax")), talk: () => TB.CAP2.sax() },
        { id: "ga_pete", x: 18, y: 9, look: L.newsie, dir: "down", cond: () => !(TB.CAP2.roostReady() && !beat("gr_pete")), talk: async () => {
          await say("NEWSIE LIL' PETE", TB.flag("CAP_SEAL_2") ? "Extra, extra! ECHOWEAVER EARNS ROOST SEAL! Okay, I wrote that one myself. It's still news!" : "Extra, extra! Read all about it! Okay, it's mostly the weather. It's raining. Again."); } },
        { id: "ga_rosa", x: 25, y: 18, look: L.kid, dir: "left", talk: async () => { await say("ROSA", "I saw the Nightjar once! They said 'Hm.' It was the best day of my life."); } },
        { id: "ga_gubbins", x: 12, y: 24, look: L.granny2, dir: "up", talk: async () => { await say("MRS. GUBBINS", "Have you seen my son Gary? Grey hoodie? He says he has a 'job.' He won't say what. He always comes home smelling like eraser."); } },
        { id: "ga_citizen", x: 30, y: 11, look: L.villager || L.kid, dir: "left", talk: async () => {
          const a = S().align || 0;
          await say("CITIZEN", a >= 30 ? "You walked through Gutter Alley and the muggers said 'good evening.' That's new." : a <= -30 ? "Ooh, you're one of us! Want to join my gang? It's me and a pigeon." : "Hero? Villain? Can't tell with you. That's the most Gutter Alley thing about you."); } },
        { id: "ga_dash", x: 3, y: 15, look: L.dash, dir: "right", cond: () => m02on() && TB.flag("CAP_M02_ALLEY"), talk: () => TB.CAP2.dashHint() },
        { id: "ga_grunt1", x: 31, y: 25, look: L.grunt, dir: "right", cond: () => m02on(), talk: () => TB.CAP2.mural() },
        { id: "ga_grunt2", x: 32, y: 24, look: L.grunt, dir: "down", cond: () => m02on(), talk: () => TB.CAP2.mural() },
        tr({ id: "ga_kat", x: 5, y: 11, look: L.villainkid, dir: "down", trainer: { id: "ga_kat", name: "PICKPOCKET KAT", sight: 3, team: () => [mon("Minkspy", 38), mon("Gigglet", 38)],
          intro: ["Nice wallet. Mine now. Unless you battle for it. Which I'd prefer. It's more dramatic."], winLines: ["Fine. Keep the wallet. It was empty anyway. ...Wait, that was MY wallet."], prize: 900 } }),
        tr({ id: "ga_bruno", x: 29, y: 22, look: L.guard || L.cop, dir: "left", trainer: { id: "ga_bruno", name: "BOUNCER BRUNO", sight: 3, team: () => [mon("Gemfist", 38), mon("Pebblox", 38)],
          intro: ["Name's not on the list. There is no list. There's just me."], winLines: ["You're on the list now. It's a good list."], prize: 800 } }),
      ],
      overlay: () => rain("rgba(20,24,60,0.18)"),
      onEnter: async () => {
        TB.banner("Gutter Alley");
        S().capVisit = (S().capVisit || 0) + 1;
      },
    };
  })();
  inn("ga_inn", "Gutter Alley Healing Inn", L.nurse, "NURSE MONA", ["Rainy night, warm bed. Your Echoes are all patched up, hon."], gex(GA.inn), "inn");
  inn("ga_shop", "Gutter Alley Ink Shop", L.shop, "MR. INKWELL", ["Comic Ink and umbrellas. Mostly umbrellas. Nobody buys the umbrellas. It's very strange."], gex(GA.shop), "shop", ["comicink", "plainink", "herosnack", "sandwich", "tonic"]);
  room("ga_pawn", { name: "Gadget Pawn", exit: gex(GA.pawn), floor: "#c8c0b0", floor2: "#b8b0a0", wall: "#5a6a5a", carpet: "#3a7a4a",
    build: (g) => { put(g, 2, 1, "K"); put(g, 3, 1, "K"); put(g, 7, 1, "K"); put(g, 8, 1, "K"); K.rect(g, 3, 3, 7, 3, "T"); },
    extra: { npcs: [{ id: "ga_robbie", x: 5, y: 2, look: L.robbie, dir: "down", cond: () => !(TB.CAP2.roostReady() && !beat("gr_robbie")), talk: () => TB.CAP2.robbie() }] } });
  room("ga_fumble", { name: "Fumble's Corner Store", exit: gex(GA.fumble), floor: "#e8dcc8", carpet: "#c87a3a",
    build: (g) => { K.rect(g, 2, 1, 4, 1, "K"); K.rect(g, 6, 1, 8, 1, "K"); K.rect(g, 3, 3, 7, 3, "T"); },
    extra: { npcs: [{ id: "ga_fumbler", x: 5, y: 2, look: L.shop, dir: "down", talk: () => TB.CAP2.fumble() }] } });
  room("ga_homes", { name: "Pruitt Walk-Ups", w: 13, h: 10, exit: gex(GA.homes), floor: "#d8c8c0", carpet: "#6a4a5a",
    build: (g) => { put(g, 2, 1, "B"); put(g, 10, 1, "B"); K.rect(g, 5, 3, 7, 3, "T"); },
    extra: { npcs: [
      { id: "ga_pruitt", x: 4, y: 2, look: L.granny2, dir: "down", talk: async () => { await say("MRS. PRUITT", "The Nightjar is my neighbor's nephew. Or niece. Or a very tall bird. Somebody tall. Tall and quiet. Like a coat rack with opinions."); } },
      { id: "ga_tenant", x: 9, y: 5, look: L.nerd, dir: "left", talk: async () => { await say("TENANT", "The clocktower bongs every hour. I used to hate it. Now I can't sleep without it. That's Gutter Alley for you."); } },
    ] } });

  // ======================================================================
  //  THE ROOST (Old Clocktower): four floors, the gauntlet on the stairs
  // ======================================================================
  const GAUNT = [
    { n: 1, id: "gr_robbie", name: "ROBBIE ROOK", look: "robbie", team: () => [mon("Gadgebat", 38), mon("Rivetle", 38), mon("Minkspy", 38)],
      intro: ["Grappling hooks, half price! Battles, full price! The Nightjar's upstairs. You go through me. That's the sidekick rule."], win: ["Not bad! Don't tell the Nightjar I said 'sidekick.' I hate it. I said it. I hate it."] },
    { n: 2, id: "gr_sax", name: "STREET MUSICIAN SAX SANCHEZ", look: "sax", team: () => [mon("Puffbrella", 38), mon("Minkspy", 39), mon("Gigglet", 39)],
      intro: ["(sad saxophone) This is the battle music. It's also the sad music. It's all the same song, kid."], win: ["(sadder saxophone) ...That one's in a major key. For you."] },
    { n: 3, id: "gr_pete", name: "NEWSIE LIL' PETE", look: "newsie", team: () => [mon("Wrenlet", 38), mon("Valorpup", 39), mon("Nightpip", 39)],
      intro: ["Extra, extra! Local kid gets stopped on the stairs by Lil' Pete! Film at eleven!"], win: ["Extra, extra... Lil' Pete loses. Bury it on page nine."] },
  ];
  const roostFloor = { floor: "#5a4a3a", floor2: "#4a3a2a", wall: "#8a7a6a", carpet: "#2a2a3a" };
  function drawGear(px, py, t, r, s) {
    ctx.save(); ctx.translate(px + 32, py + 32); ctx.rotate(t * s);
    ctx.fillStyle = "#b8944c"; for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); ctx.fillRect(-6, -r - 6, 12, 12); }
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.fillStyle = "#4a3a2a"; ctx.beginPath(); ctx.arc(0, 0, r * 0.35, 0, 7); ctx.fill(); ctx.restore();
  }
  for (let n = 1; n <= 4; n++) {
    const id = "ga_r" + n;
    const exit = n === 1 ? gex(GA.roost) : { map: "ga_r" + (n - 1), x: 8, y: 1 };
    const m = room(id, Object.assign({ name: n === 4 ? "The Roost: Clock Room" : "The Roost " + n + "F", exit,
      build: (g) => { if (n < 4) { rect(g, 1, 3, 9, 3, "W"); put(g, 5, 3, "F"); put(g, 8, 0, "c"); put(g, 8, 1, "c"); } else { put(g, 1, 1, "O"); put(g, 9, 1, "O"); } },
      extra: { npcs: [], objects: [], signs: [] } }, roostFloor));
    if (n < 4) m.warps.push({ x: 8, y: 0, to: "ga_r" + (n + 1), tx: 5, ty: 6, dir: "up", cond: () => TB.flag("CAP_SEAL_2") || (TB.CAP2.roostReady() && beat(GAUNT[n - 1].id)),
      blockedText: ["(A chain hangs across the stairs. A card is tied to it.)", "'Not yet. Check your Journal. —N.'"] });
    m.objects.push({ x: n < 4 ? 2 : 3, y: n < 4 ? 5 : 4, draw: (px, py, t) => drawGear(px, py, t, 20, n % 2 ? 0.6 : -0.6) });
    m.onEnter = async () => { TB.banner(m.name); if (n === 1 && TB.flag("CAP_M02_DONE") && !TB.flag("CAP_NJ_MET")) await TB.CAP2.nightjarMeet(); };
    if (n < 4) {
      const gt = GAUNT[n - 1];
      m.npcs.push({ id: gt.id, x: () => (beat(gt.id) ? 4 : 5), y: () => (beat(gt.id) ? 2 : 3), look: L[gt.look], dir: "down", cond: () => TB.CAP2.roostReady() && !TB.flag("CAP_SEAL_2"),
        trainer: { id: gt.id, name: gt.name, sight: 3, team: gt.team, intro: gt.intro, winLines: gt.win, prize: 1000, after: gt.win },
        talk: (nn) => TB.trainerChallenge(nn, false) });
    } else {
      m.npcs.push({ id: "nightjar", x: 5, y: 1, look: L.nightjar, dir: "up", cond: () => TB.flag("CAP_NJ_MET"), talk: () => TB.CAP2.nightjar() });
      m.npcs.push({ id: "ga_pipnpc", x: 6, y: 1, look: L.nightjar, dir: "down", cond: () => TB.flag("CAP_PIP_HOME"), drawFn: (px, py, t) => TB.drawCreature(TB.findSpecies("Vigilbat"), "front", px - 4, py - 20 + Math.sin(t * 3) * 3, 72),
        talk: async () => { await say("PIP", "(Pip hoots once. Grumpily. Then it nudges a baby Nightpip toward you.)"); await TB.CAP2.pipBaby(); } });
    }
  }

  // ======================================================================
  //  ROOFTOP RUN (route C2, always night)
  // ======================================================================
  function drawTower(px, py) {
    ctx.fillStyle = "#6a4a3a"; ctx.fillRect(px + 8, py - 10, 6, 70); ctx.fillRect(px + 50, py - 10, 6, 70);
    TB.rr(px - 4, py - 70, 72, 64, 10, "#8a6a4a", "#2a1a10", 3); ctx.fillStyle = "#6a4a3a"; ctx.fillRect(px - 4, py - 50, 72, 6); ctx.fillRect(px - 4, py - 30, 72, 6);
  }
  function drawBillboard(px, py) {
    TB.rr(px - 40, py - 90, 144, 80, 4, "#f2c232", "#2a2a30", 4);
    TB.text("BIFF! BRAND", px + 32, py - 70, 22, "#d8343a", "center", 900); TB.text("SODA", px + 32, py - 44, 26, "#2a2a30", "center", 900);
    if (TB.flag("CAP_PIP_ON")) { ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px + 90, py - 80); ctx.lineTo(px + 90, py - 24); ctx.lineTo(px + 80, py - 34); ctx.moveTo(px + 90, py - 24); ctx.lineTo(px + 100, py - 34); ctx.stroke(); }
    ctx.fillStyle = "#4a4a58"; ctx.fillRect(px + 4, py - 10, 6, 70); ctx.fillRect(px + 54, py - 10, 6, 70);
  }
  function drawGargoyle(px, py, t) {
    ctx.fillStyle = "#6a6a78"; ctx.fillRect(px + 6, py + 20, 52, 40);
    ctx.beginPath(); ctx.moveTo(px + 10, py + 22); ctx.lineTo(px + 2, py - 6); ctx.lineTo(px + 22, py + 14); ctx.lineTo(px + 42, py + 14); ctx.lineTo(px + 62, py - 6); ctx.lineTo(px + 54, py + 22); ctx.fill();
    ctx.fillStyle = "#ff5a5a"; ctx.fillRect(px + 22, py + 30, 6, 5); ctx.fillRect(px + 38, py + 30, 6, 5);
  }
  function drawHook(px, py, t) { ctx.strokeStyle = "#c8c8d4"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(px + 32, py + 30, 10, 0, Math.PI * 1.4); ctx.stroke(); ctx.fillStyle = "#f2c232"; ctx.globalAlpha = 0.5 + Math.sin(t * 5) * 0.3; ctx.beginPath(); ctx.arc(px + 32, py + 30, 18, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  (function () {
    const W = 30, H = 32;
    const g = G(W, H, "|");
    rect(g, 0, 24, 10, 29, "=");
    rect(g, 10, 26, 14, 27, "=");
    rect(g, 14, 20, 23, 30, "=");
    rect(g, 17, 12, 19, 20, "=");
    rect(g, 6, 6, 26, 12, "=");
    rect(g, 24, 3, 29, 6, "=");
    rect(g, 2, 25, 6, 27, '"'); rect(g, 15, 22, 21, 24, '"'); rect(g, 8, 8, 14, 10, '"'); rect(g, 20, 7, 24, 9, '"');
    put(g, 21, 27, "|"); put(g, 12, 6, "|"); put(g, 25, 6, "|");
    put(g, 1, 24, "n");
    const lexaOn = () => TB.flag("CAP_SEAL_2") && !TB.flag("CAP_LEXA_SEEN");
    TB.MAPS.cap_rooftops = {
      name: "Rooftop Run", tiles: strs(g), paved: true, night: true, grass: "#4a4a5a", grass2: "#42424e", path: "#6a6a7a", tall: "#7a8aaa", wall: "#101020", battleBg: "comicnight", realm: "Capeworth",
      encounters: { rate: 0.13, table: [["Nightpip", 37, 39, 4], ["Swingling", 37, 39, 3], ["Gadgebat", 38, 39, 2], ["Valorpup", 38, 39, 1], ["Minkspy", 37, 39, 2]] },
      signs: [{ x: 1, y: 24, text: ["ROOFTOP RUN. Jump, roll, swing. (Please do not jump.)", "EAST: Sparkton, the science district."] }],
      warps: [
        { x: 0, y: 26, to: "cap_alley", tx: 34, ty: 8, dir: "left" }, { x: 0, y: 27, to: "cap_alley", tx: 34, ty: 9, dir: "left" },
        { x: W - 1, y: 4, to: "cap_sparkton", tx: 1, ty: 12, dir: "right", cond: () => TB.flag("CAP_SEAL_2") && !!TB.MAPS.cap_sparkton, blockedText: ["A long cape-glide gap toward Sparkton's towers.", "(Without the Roost Seal, you'd never make the jump. Earn it from the Nightjar.)"] },
        { x: W - 1, y: 5, to: "cap_sparkton", tx: 1, ty: 13, dir: "right", cond: () => TB.flag("CAP_SEAL_2") && !!TB.MAPS.cap_sparkton, blockedText: ["A long cape-glide gap toward Sparkton's towers.", "(Without the Roost Seal, you'd never make the jump. Earn it from the Nightjar.)"] },
      ],
      triggers: [{ x: 20, y: 10, w: 4, h: 2, cond: lexaOn, run: () => TB.CAP2.m08() }],
      objects: [
        { x: 21, y: 27, draw: (px, py) => drawTower(px, py) },
        { x: 12, y: 6, draw: (px, py) => drawBillboard(px, py), use: () => TB.CAP2.billboard() },
        { x: 25, y: 6, draw: (px, py, t) => drawGargoyle(px, py, t), use: async () => { await say(TB.flag("CAP_LEXA_SEEN") ? "A stone gargoyle. A single wet footprint is still on its head." : "A stone gargoyle, grinning at the city."); } },
        { x: 3, y: 28, cond: () => TB.flag("CAP_HOOK_ON") && !TB.flag("CAP_HOOK_FOUND"), draw: (px, py, t) => drawHook(px, py, t), use: () => TB.CAP2.hook() },
      ],
      npcs: [
        tr({ id: "rr_dex", x: 8, y: 25, look: L.runner, dir: "down", trainer: { id: "rr_dex", name: "ROOFTOP RUNNER DEX", sight: 3, team: () => [mon("Swingling", 38), mon("Nightpip", 38)],
          intro: ["Jump, roll, swing! Rooftops are the best road in the city!"], winLines: ["I need to stretch first next time. Stretching is a hero thing."], prize: 800 } }),
        tr({ id: "rr_mort", x: 22, y: 22, look: L.villainkid, dir: "left", trainer: { id: "rr_mort", name: "WANNABE VILLAIN MORT", sight: 3, team: () => [mon("Gigglet", 38), mon("Gemfist", 38)],
          intro: ["Mwahaha! I'm a villain! I'm mostly practicing the laugh. Mwa-HA. Mwa-HAAA."], winLines: ["That's okay. My laugh is still evil. Mwa-ha... (cough)"], prize: 800 } }),
        tr({ id: "rr_paige", x: 19, y: 15, look: L.hero2, dir: "left", trainer: { id: "rr_paige", name: "PARKOUR PAIGE", sight: 2, team: () => [mon("Swingling", 38), mon("Wrenlet", 39)],
          intro: ["Fire escape! Best gym in the city! Free membership! One rule: battle me!"], winLines: ["That was a wall run. A sad, sad wall run."], prize: 820 } }),
        tr({ id: "rr_walt", x: 16, y: 8, look: L.washer, dir: "down", trainer: { id: "rr_walt", name: "WINDOW WASHER WALT", sight: 3, team: () => [mon("Rivetle", 38), mon("Oathfly", 39)],
          intro: ["I've seen every window in Capeworth. Every one. You'd be amazed what heroes leave on their desks."], winLines: ["Squeaky clean. That's how you beat me."], prize: 840 } }),
        { id: "rr_lexa", x: 25, y: 7, look: L.lexa, dir: "up", cond: () => lexaOn(), talk: () => TB.CAP2.m08() },
      ],
      overlay: () => {
        const w = TB.W / TB.ZOOM, h = TB.H / TB.ZOOM, t = TB.world.time || 0;
        ctx.fillStyle = "rgba(10,10,50,0.32)"; ctx.fillRect(0, 0, w, h);
        if (Math.floor(t * 0.5) % 9 === 0 && (t * 10) % 10 < 1.2) { ctx.fillStyle = "rgba(255,255,255,0.25)"; ctx.fillRect(0, 0, w, h); }
        rain("rgba(0,0,0,0)");
      },
      onEnter: async () => { TB.banner("Rooftop Run (night)"); },
    };
  })();

  // ======================================================================
  //  THE STORM DRAINS (Pip's hiding place)
  // ======================================================================
  (function () {
    const W = 24, H = 14;
    const g = G(W, H, "|");
    rect(g, 1, 2, 20, 3, "="); rect(g, 19, 2, 20, 11, "="); rect(g, 3, 10, 20, 11, "="); rect(g, 3, 5, 6, 11, "=");
    rect(g, 8, 2, 12, 3, '"'); rect(g, 19, 5, 20, 8, '"'); rect(g, 9, 10, 14, 11, '"');
    put(g, 2, 1, "=");
    TB.MAPS.cap_drain = {
      name: "Storm Drains", tiles: strs(g), paved: true, night: true, grass: "#2a3a3a", grass2: "#243434", path: "#3a4a4a", tall: "#3a6a7a", wall: "#0e1616", battleBg: "comicnight", realm: "Capeworth",
      encounters: { rate: 0.14, table: [["Minkspy", 37, 39, 3], ["Puffbrella", 37, 39, 3], ["Nightpip", 37, 38, 3]] },
      warps: [{ x: 2, y: 1, to: "cap_alley", tx: 24, ty: 28, dir: "up" }],
      objects: [],
      npcs: [{ id: "dr_pip", x: 4, y: 5, look: L.nightjar, dir: "down", cond: () => !TB.flag("CAP_PIP_FOUND"), drawFn: (px, py, t) => {
        TB.drawCreature(TB.findSpecies("Vigilbat"), "front", px - 4, py - 20, 72);
        for (let i = 0; i < 3; i++) TB.drawIcon(TB.findSpecies("Nightpip"), px + 40 + i * 26, py + 10 + Math.sin(t * 6 + i) * 2, 34, 0);
      }, talk: () => TB.CAP2.pipFound() }],
      overlay: () => { const w = TB.W / TB.ZOOM, h = TB.H / TB.ZOOM; ctx.fillStyle = "rgba(0,10,20,0.35)"; ctx.fillRect(0, 0, w, h); },
      onEnter: async () => { TB.banner("Storm Drains"); },
    };
  })();

  // the plaza: Dash's scoop (CAP-M02 start) the first time back in the plaza after the Valor Seal
  const plazaEnter = TB.MAPS.cap_plaza.onEnter;
  TB.MAPS.cap_plaza.onEnter = async function () {
    await plazaEnter();
    if (TB.flag("CAP_SEAL_1") && !TB.flag("CAP_M02_ON")) await TB.CAP2.m02start();
  };
  // Benedetta's sign when the fund was kept
  TB.MAPS.cap_plaza.npcs.push({ id: "cp_dash", x: 36, y: 14, look: L.dash, dir: "left", cond: () => TB.flag("CAP_M02_ON") && !TB.flag("CAP_M02_DONE"), talk: async () => { await say("DASH DAWSON", "Gutter Alley's over the bridge! Front page or bust, partner!"); } });

  // ======================================================================
  //  the story
  // ======================================================================
  const CLUES = [
    { flag: "CAP_CLUE_PUDDLE", name: "The puddle", how: "Look into the big puddle in Gutter Alley" },
    { flag: "CAP_CLUE_MASK", name: "The Gigglet's mask", how: "Mr. Fumble keeps getting robbed by the same Gigglet" },
    { flag: "CAP_CLUE_RECEIPT", name: "Robbie Rook's receipt", how: "Robbie lost a grappling hook on Rooftop Run" },
    { flag: "CAP_CLUE_MUSIC", name: "The sad sheet music", how: "Sax Sanchez's music blew away. Chef Kwan saw where" },
  ];
  const RUNNERS = ["rr_dex", "rr_mort", "rr_paige", "rr_walt"];
  const PRANKS = [
    ["Swap the Plaza's 'WET PAINT' sign with one that says 'DRY PAINT.'", "(Nobody touches it anyway. Somebody touches it. 'IT WAS WET.')"],
    ["Put googly eyes on the Captain Valor statue.", "CITIZEN: ...Honestly? It's an improvement."],
    ["Ring Dr. Volta's doorbell and run. She has a VERY fun doorbell.", "(Far away: KA-ZZZAP-DING-DONG!)"],
    ["Hide the Nightjar's coffee mug.", "NIGHTJAR (somewhere): Someone moved my mug. I will find them. ...I found it. Fine."],
    ["Teach a Gigglet to honk like a goose near the ferry.", "FERRY CAPTAIN (distant): Is that a goose? Why is it purple?"],
    ["Replace the Daily Caption's crossword answers with puns.", "DASH (later): Seven down, 'A hero's favorite drink.' Answer: 'Justi-tea.' ...I love it."],
  ];
  TB.CAP2 = {
    // ---------- CAP-M02: The Case of the Missing Capes ----------
    async m02start() {
      TB.setFlag("CAP_M02_ON");
      await TB.moment("SP-CAP-04");
      await cap("ALL OVER CAPEWORTH, CAPES ARE VANISHING!");
      await cap("NOT STOLEN. NOT LOST. JUST... BLANK.");
      TB.moment(null);
      await say("(The hero statues in the plaza have blank white capes. Citizens point and whisper.)");
      await say("DASH DAWSON", "Scoop alert! Scoop alert! Hey, you! You're the new Echoweaver, right?");
      await say("(A kid in a flat cap with a press badge and a too-big camera runs up.)");
      await say("DASH DAWSON", "Dash Dawson, cub reporter for The Daily Caption! Front page or bust!");
      await say("DASH DAWSON", "Somebody's erasing capes all over town. Statues, posters, even laundry! My tip says the trail goes into Gutter Alley. Over the bridge. Wanna crack the case together?");
      const c = await choose(["Let's go, partner!", "I work alone."]);
      await say("DASH DAWSON", c === 0 ? "Partner! I've never had a partner! Front page, here we come!" : "Cool, cool. I'll just... follow you. Alone. Together.");
      TB.save();
    },
    async m02alley() {
      TB.setFlag("CAP_M02_ALLEY");
      await cap("GUTTER ALLEY. WHERE THE SPACES BETWEEN THE PANELS GET A LITTLE... SHADY.");
      await say("DASH DAWSON", "Ooh, it's even rainier than my tip said. Okay! Detectives look for clues. Three of them. Always three. That's a rule.");
      await say("DASH DAWSON", "Look for anything weird and glowy. I'll hang back here and, um, guard the exit. Heroically.");
    },
    async dashHint() {
      const n = [1, 2, 3].filter((i) => TB.flag("CAP_M02_C" + i)).length;
      await say("DASH DAWSON", n < 3 ? "Clues found: " + n + " of 3! Keep looking! Weird and glowy! (Pink, black and white, if I had to guess.)" : "That's all three! The trail ends at the mural at the far end of the alley. Southeast corner. Go go go!");
    },
    async m02clue(i) {
      TB.setFlag("CAP_M02_C" + i);
      if (i === 1) { await say("(Pink crumbs in a trail. They smell like a pencil case.)"); await say("DASH DAWSON", "(running up) Clue one! Footprints made of eraser crumbs. Pink ones!"); }
      if (i === 2) { await say("(A dropped bottle of thick black Ink. The label says BLACKOUT.)"); await say("DASH DAWSON", "Blackout Ink! That's Redactor stuff. Mom says never touch it without gloves."); }
      if (i === 3) { await say("(A poster on the wall. Its words have been scrubbed into blank lines.)"); await say("DASH DAWSON", "Look! This poster used to say 'Hero Day Parade.' Now it says '____ ___ ______.'"); }
      const n = [1, 2, 3].filter((k) => TB.flag("CAP_M02_C" + k)).length;
      await notice("Clues found: " + n + " of 3");
      if (n === 3) await say("DASH DAWSON", "That's three! The trail leads to the big mural at the far end of the alley. Southeast corner!");
    },
    async mural() {
      if (TB.flag("CAP_M02_DONE") || !TB.flag("CAP_M02_ON")) { await say(TB.flag("CAP_M02_DONE") ? "A mural of a hero in a bright blue cape. Somebody added a tiny drawing of you in the corner." : "A mural of a hero. The cape is just... white. Like someone erased it."); return; }
      if ([1, 2, 3].some((i) => !TB.flag("CAP_M02_C" + i))) { await say("(Two people in grey hoodies are scrubbing the mural. They haven't seen you. Find all three clues first, so the case sticks.)"); return; }
      await say("REDACTOR GRUNT A", "Erase, erase, erase. My arm hurts.");
      await say("REDACTOR GRUNT B", "Admin Null says once the capes are gone, nobody will remember what a hero is.");
      await say("REDACTOR GRUNT A", "Then we take the big red rock! The Taleshard! Oops, was that a secret?");
      await say("REDACTOR GRUNT B", "It WAS. It's not anymore. Thanks, Gary.");
      await say("DASH DAWSON", "(whispering) Did you get that? The TALESHARD! This is front page, page two AND the comics!");
      await say("REDACTOR GRUNT B", "Who's whispering? Hey! An Echoweaver!");
      const team = [mon("Gigglet", 38), mon("Pebblox", 38), mon("Cackleyena", 39)];
      const r = await TB.battle({ bg: "comicnight", trainer: { name: "REDACTOR GRUNTS", look: L.grunt, team, winLines: ["We're redacting ourselves out of here!"], prize: 900 } });
      if (r !== "win") { if (r === "lose") await K.lose("cap_m02", team, "the Redactor grunts"); return; }
      await say("(They flee. A sack of coins stays behind. A tag reads 'Holy Rolls Bakery: Hero Day Fund.')");
      await say("DASH DAWSON", "That's the bakery's fundraiser money! For the parade! That's like... 1,000 coins. Nobody would ever know if it went missing...");
      const c = await choose(["We're taking it back to the bakery.", "Finders keepers."]);
      if (c === 0) { TB.setFlag("CAP_FUND_RETURNED"); await say("DASH DAWSON", "Yes! Headline: 'ECHOWEAVER RETURNS DOUGH.' Get it? Dough? Benedetta's at Holy Rolls in the plaza."); await TB.alignAdd(10); }
      else { TB.setFlag("CAP_FUND_KEPT"); S().coins += 1500; await notice("Got 1,500 coins."); await say("DASH DAWSON", "Oh. Okay. I... won't put that in the paper. Probably. Maybe. I'll put it in the gossip column."); await TB.alignAdd(-10); }
      await TB.moment("SP-CAP-05");
      await say("(A small cry from a gutter pipe. A Nightpip is stuck inside, its cape half-erased.)");
      await say("DASH DAWSON", "A Nightpip! Its cape's going blank!");
      TB.moment(null);
      await say("(You dab Ink over the blank cape, line by line. The cape fills back in with grey.)");
      await say("(The Nightpip flutters out and lands on your shoulder, frowning seriously.)");
      await say("DASH DAWSON", "Aww. It's frowning at you. That means it likes you. I think. Bats are hard.");
      const c2 = await choose(["Inscribe it (the Rune Ring is huge!)", "Let it go home"]);
      if (c2 === 0) { const w = raw("Nightpip", 37); S().caught[w.species] = S().seen[w.species] = true; if (S().party.length < 6) S().party.push(w); else S().box.push(w); await notice("The Nightpip was written into your Lorebook!"); }
      else await say("(It salutes with one wing and flaps off into the rain.)");
      await say("DASH DAWSON", "The Nightjar's gym is up in the Old Clocktower. The Roost. If anyone knows these alleys, it's the Nightjar. They don't talk much, though.");
      await say("DASH DAWSON", "And the fire escape's open now. Rooftop Run! I'm gonna go write this up. Partner.");
      await cap("MEANWHILE, IN A DARK ROOM FULL OF DRAMATIC LIGHTING...");
      await say("ADMIN NULL", "The capes fall one by one. Soon, Capeworth will forget heroes entirely.");
      await say("ADMIN NULL", "And then, at last, I will reveal my true purpose. You see, as a boy, I—");
      await say("REDACTOR GRUNT GARY", "Boss? The pizza's here.");
      await say("ADMIN NULL", "GARY.");
      S().coins += 1000; await notice("Dash split the case reward with you: 1,000 coins!");
      TB.setFlag("CAP_M02_DONE");
      TB.save();
    },
    // ---------- CAP-M07: Sage on the bridge ----------
    async m07() {
      if (TB.flag("CAP_SAGE_1")) return;
      await TB.moment("SP-CAP-06");
      await cap("SUDDENLY! A WILD RIVAL APPEARS!");
      TB.moment(null);
      await say("SAGE", "Plot twist! Bet you didn't expect to see me here, huh, Sprinkles? That's your new nickname. Because you're sweet but small. Don't fight it.");
      await say("SAGE", "This place is SO cool. Everything goes KA-BOOM when you bump into it. I bumped into a mailbox and it said KLANG! in giant letters. Best day ever.");
      await say("SAGE", "Heroes here give speeches before fights. So here's mine! 'I, Sage, the coolest Echoweaver in six Realms, will now beat my best friend!'");
      await say("SAGE", "...It sounded better in my head. BATTLE!");
      const st = S().rivalStarter && TB.CREATURES[S().rivalStarter] ? TB.CREATURES[S().rivalStarter].name : "Capup";
      const team = [mon("Rivetle", 39), mon("Swingling", 39), mon("Gemfist", 40), mon(st, 42)];
      const r = await TB.battle({ bg: "comic", trainer: { name: "SAGE", look: L.sage, team, winLines: ["Okay. OKAY. You win this issue. But I've got a big sequel coming."], loseLines: ["Ha! See? That's what a main character looks like!"], prize: 2400 } });
      if (r === "lose") { await K.lose("cap_sage", team, "Sage"); return; }
      if (r !== "win") return;
      TB.setFlag("CAP_SAGE_1");
      await say("SAGE", "Heard some Redactor creep is stealing capes. I'm gonna find him first. Then everybody will know my name. Not 'Lexa's little sibling.' MY name.");
      await say("(Sage runs off across the bridge.)");
      await cap("OUR RIVAL RUNS OFF INTO THE SUNSET. IT'S 2 P.M. THE SUNSET IS METAPHORICAL.");
      TB.save();
    },
    // ---------- CAP-M08: Lexa on the gargoyle ----------
    async m08() {
      if (TB.flag("CAP_LEXA_SEEN")) return;
      TB.setFlag("CAP_LEXA_SEEN");
      await TB.moment("SP-CAP-07");
      await cap("MIDNIGHT. RAIN. THE KIND OF NIGHT THAT HAS A SOUNDTRACK.");
      await say("(A tall figure stands on the stone gargoyle, coat moving in the wind. She doesn't turn around.)");
      TB.moment(null);
      await say("LEXA", "You climbed all this way to look at me. Or to look at the city?");
      await say("LEXA", "Capes are just cloth. People here forget that. The cape doesn't make anyone brave. It just makes them easier to spot.");
      const c = await choose(["Who are you?", "Are you a hero or a villain?"]);
      await say("LEXA", c === 0 ? "Someone who's walked these roofs before you." : "...I'm the Champion. Some days that's both.");
      await say("LEXA", "Keep an eye on Sage. They think they have something to prove. They don't. Don't tell them I said that.");
      await TB.fade(200, true); await TB.wait(150); await TB.fade(200, false);
      await say("(Lightning flashes. The gargoyle is empty. Only a single wet footprint is left.)");
      await cap("WHO WAS THAT MYSTERIOUS STRANGER?");
      await cap("(IT WAS LEXA. THE CAPTION KNOWS. THE CAPTION IS NOT ALLOWED TO SAY.)");
      TB.save();
    },
    // ---------- Gutter Alley folks and the Clue Board ----------
    async kwan() {
      if (TB.flag("CAP_PIP_ON") && !TB.flag("CAP_PIP_CLUE1")) {
        TB.setFlag("CAP_PIP_CLUE1");
        await say("CHEF KWAN", "The grumpy bat? Pip? Comes every night for one noodle. ONE. Leaves a tip, very polite.");
        await say("CHEF KWAN", "Two nights ago, he flew off toward the old billboard on Rooftop Run. In a hurry. Didn't even finish his noodle.");
        await notice("Pip clue 1 of 3: the billboard on Rooftop Run.");
        return;
      }
      if (TB.flag("CAP_SAX_ON") && !TB.flag("CAP_SAX_MUSIC")) {
        TB.setFlag("CAP_SAX_MUSIC");
        await say("CHEF KWAN", "Sheet music? Ha! It blew right into my broth. I fished it out. It's a little... spicy now.");
        await notice("Got Sax Sanchez's sheet music (slightly spicy).");
        return;
      }
      const p = await choose(["One bowl (200 coins)", "Just looking"], "CHEF KWAN: One bowl, extra spicy? Heroes eat spicy. Villains eat spicy. Everyone eats spicy.");
      if (p !== 0) return;
      if (S().coins < 200) { await say("CHEF KWAN", "No coins, no noodles. That's the only rule in Gutter Alley I actually follow."); return; }
      S().coins -= 200; TB.healParty();
      await say("(You slurp a bowl of fiery noodles. Your Echoes share. Everyone feels fully restored, and a little sweaty.)");
    },
    async sax() {
      if (!TB.flag("CAP_M02_DONE")) { await say("STREET MUSICIAN SAX SANCHEZ", "(sad saxophone) Every alley needs a sad saxophone. It's the law."); return; }
      if (TB.flag("CAP_CLUE_MUSIC")) { await say("SAX SANCHEZ", "(a slightly less sad saxophone) Still sad. But now it's sad with hope."); return; }
      if (!TB.flag("CAP_SAX_ON")) { TB.setFlag("CAP_SAX_ON"); await say("SAX SANCHEZ", "My sheet music blew away in the rain. The sad song! I can't play it without the paper. I only know the paper."); await say("SAX SANCHEZ", "It flew toward the noodle stand. Chef Kwan sees everything. Ask Kwan."); return; }
      if (!TB.flag("CAP_SAX_MUSIC")) { await say("SAX SANCHEZ", "Chef Kwan! Noodle stand! My music! Please! (sad saxophone, but without the music, so it's just sad breathing)"); return; }
      TB.setFlag("CAP_CLUE_MUSIC");
      await say("SAX SANCHEZ", "My music! It smells like chili oil. That's fine. That's jazz.");
      await say("(He plays. Halfway through, he stops and turns the page over. On the back, in someone else's writing: 'PRINTING PLANT. UNDER THE HARBOR. BRING ERASERS.')");
      await say("SAX SANCHEZ", "That's not my handwriting. I write in sad. Take it to Inspector Grey.");
      await notice("Clue found: the sad sheet music!");
    },
    async robbie() {
      if (TB.flag("CAP_SEAL_2")) {
        const p = await choose(["Buy a Utility Belt (3,000)", "Just looking"], "ROBBIE ROOK: Grappling hooks, half price! Smoke pellets, full price! And belts. For Gadgebats. The Nightjar told you, huh?");
        if (p === 0) { if (S().coins < 3000) { await say("ROBBIE ROOK", "3,000 coins. Smoke is expensive. Belts are MORE expensive."); return; } S().coins -= 3000; TB.give("utilitybelt", 1); await notice("Got a Utility Belt! Use it on a Gadgebat from your Bag."); }
        return;
      }
      if (!TB.flag("CAP_M02_DONE")) { await say("ROBBIE ROOK", "Grappling hooks, half price! Smoke pellets, full price! Smoke is expensive."); return; }
      if (TB.flag("CAP_CLUE_RECEIPT")) { await say("ROBBIE ROOK", "Grey's got my receipt? Good. Tell him I'm innocent. Mostly. Of that, anyway."); return; }
      if (!TB.flag("CAP_HOOK_ON")) {
        TB.setFlag("CAP_HOOK_ON");
        await say("ROBBIE ROOK", "Inspector Grey wants my receipts? Ha! I'll trade. I lost my best grappling hook up on Rooftop Run. West end, by the first roof.");
        await say("ROBBIE ROOK", "Bring it back and you can have the receipt for that weird order. A hundred Erasers. Paid in pizza coupons. Shady.");
        return;
      }
      if (!TB.flag("CAP_HOOK_FOUND")) { await say("ROBBIE ROOK", "The hook! Rooftop Run, west end, the first roof. It glints. Hooks glint. That's how you know they're good."); return; }
      TB.setFlag("CAP_CLUE_RECEIPT");
      await say("ROBBIE ROOK", "My baby! Okay, a deal's a deal. Here. 'ONE HUNDRED ERASERS. DELIVER TO: THE CANCELLED ISSUE.' Signed 'G.' Paid in pizza coupons.");
      await notice("Clue found: Robbie Rook's receipt!");
    },
    async hook() {
      TB.setFlag("CAP_HOOK_FOUND");
      await say("(A grappling hook, wedged in a vent. It glints. Hooks glint.)");
      await notice("Found Robbie Rook's grappling hook!");
    },
    async fumble() {
      if (!TB.flag("CAP_M02_DONE") || TB.flag("CAP_CLUE_MASK")) { await say("MR. FUMBLE", TB.flag("CAP_CLUE_MASK") ? "Not robbed ONCE since you came by! It's almost lonely." : "I've been robbed four times! Each time by the same Gigglet. It's practically family."); return; }
      await say("MR. FUMBLE", "Oh no. Oh no, oh no. Here it comes again. FIVE times!");
      await say("(A Gigglet in a tiny eye mask bursts through the door, grabs a candy bar, and giggles at you.)");
      const r = await TB.battle({ wild: raw("Gigglet", 37), bg: "comicnight", redeem: true });
      if (r === "lose") { await TB.whiteout(); return; }
      TB.setFlag("CAP_CLUE_MASK");
      await say("(The Gigglet's mask is left behind on the floor. Stitched inside: 'PROPERTY OF THE REDACTORS. RETURN TO GARY.')");
      await say("MR. FUMBLE", "Gary! Who's Gary?! ...I bet Gary's mom would like to know about this.");
      await notice("Clue found: the Gigglet's mask!");
    },
    async puddle() {
      if (!TB.flag("CAP_M02_DONE")) { await say("A huge puddle. The panels of the sky are reflected in it. It's deeper than it looks."); return; }
      if (TB.flag("CAP_CLUE_PUDDLE")) { await say("Just a puddle now. A very ordinary, very wet puddle."); return; }
      await say("(You lean over the puddle. Something blinks back. Something with an umbrella.)");
      const r = await TB.battle({ wild: raw("Puffbrella", 38), bg: "comicnight", redeem: true });
      if (r === "lose") { await TB.whiteout(); return; }
      TB.setFlag("CAP_CLUE_PUDDLE");
      await say("(With the Puffbrella gone, the puddle is still. In the reflection: grey hoodies on the rooftops, carrying crates toward the harbor.)");
      await notice("Clue found: the puddle!");
    },
    async clueBoard() {
      if (!TB.flag("CAP_M02_DONE")) { await say("INSPECTOR GREY", "Clues are everywhere, kid. That puddle? Clue. That cat? Clue. That other cat? Lunch break."); return; }
      if (TB.flag("CAP_CLUES_DONE")) { await say("INSPECTOR GREY", "The case is pinned. The Cancelled Issue. Under the harbor. When the time comes, I'll be there. With a big hat."); return; }
      if (!TB.flag("CAP_CLUES_ON")) { TB.setFlag("CAP_CLUES_ON"); await say("INSPECTOR GREY", "You cracked the cape case? Not bad. But it's bigger than two grunts and a mural, kid. My Clue Board's got four holes in it."); }
      for (const c of CLUES) await say((TB.flag(c.flag) ? "✓ " : "○ ") + c.name + ": " + c.how);
      if (CLUES.every((c) => TB.flag(c.flag))) {
        TB.setFlag("CAP_CLUES_DONE");
        await say("(Grey pins the last clue and runs red string between all four. The string makes a big arrow. It points at the harbor.)");
        await say("INSPECTOR GREY", "Grey hoodies. Erasers paid in pizza coupons. A man named Gary. And a printing plant nobody uses anymore. The Cancelled Issue.");
        await say("INSPECTOR GREY", "That's where they're hiding. Not today, kid. You're not ready and neither am I. But the Nightjar will want to hear this.");
        S().coins += 800; TB.give("comicink", 3);
        await notice("Got 800 coins and 3 Comic Inks!");
      }
    },
    async mischief() {
      if (!TB.flag("CAP_M02_DONE")) { await say("A corkboard covered in notes, doodles and a rubber chicken. 'HARMLESS MISCHIEF ONLY. — MGMT.'"); return; }
      const count = S().capMischief || 0;
      if (S().capMischiefVisit === S().capVisit) { await say("(The board says: 'One prank per visit. Pace yourself. — G.')"); return; }
      const pr = PRANKS[count % PRANKS.length];
      const p = await choose(["Do it!", "Not today"], "MISCHIEF BOARD: " + pr[0]);
      if (p !== 0) { await say("'Nobody gets hurt. Nobody gets sad for long. Everybody gets a story. — Q.M.'"); return; }
      S().capMischief = count + 1; S().capMischiefVisit = S().capVisit;
      await say(pr[1]);
      await say("ANONYMOUS NOTE", "Nice one. The board approves. — G. (It's Gary.)");
      TB.give(["herosnack", "sandwich", "comicink"][count % 3], 1);
      await notice("Got a little something from the board.");
      await TB.alignAdd(-5);
      if (count + 1 === 5) { TB.give("whoopee", 1); await notice("Got a Whoopee Cushion! (It does nothing. Loudly.)"); }
    },
    // ---------- the Nightjar ----------
    roostChecklist() {
      return [
        { name: "The Case of the Missing Capes", how: "Crack the case with Dash in Gutter Alley", now: TB.flag("CAP_M02_DONE") ? 1 : 0, need: 1 },
        { name: "Inspector Grey's Clue Board", how: "Puddle, Gigglet mask, Robbie's receipt, sheet music", now: CLUES.filter((c) => TB.flag(c.flag)).length, need: 4 },
        { name: "Rooftop Run Challengers", how: "Dex, Mort, Paige and Walt on Rooftop Run", now: RUNNERS.filter(beat).length, need: 4 },
        { name: "Find Pip", how: "Chef Kwan, the billboard, the storm drains", now: TB.flag("CAP_PIP_HOME") ? 1 : 0, need: 1 },
      ];
    },
    roostReady() { return TB.flag("CAP_NJ_MET") && this.roostChecklist().every(K.done); },
    async nightjarMeet() {
      TB.setFlag("CAP_NJ_MET"); TB.setFlag("CAP_PIP_ON");
      await say("(Gears tick overhead. A figure in a dark hooded cowl drops from the rafters and lands without a sound.)");
      await say("THE NIGHTJAR", "You're late.");
      const c = await choose(["We never set a time.", "Sorry!"]);
      await say("THE NIGHTJAR", c === 0 ? "...Hm. Then you're early. Worse." : "Don't be sorry. Be useful.");
      await say("THE NIGHTJAR", "My partner is missing. Pip. Vigilbat. Old. Grumpy. Best partner in the city. Gone two nights. I can't leave the Roost. The alley needs watching.");
      await say("THE NIGHTJAR", "So. You find Pip. Finish Grey's board. Beat the runners on the roofs. Then climb. Then we battle.");
      await say("THE NIGHTJAR", "Three clues for Pip. The night remembers. Start with the noodles.");
      await say("(The Nightjar is gone. You didn't see them leave. The gears keep ticking.)");
      await notice("Check the Roost Seal tasks any time: Menu > Journal.");
      TB.save();
    },
    async billboard() {
      if (!TB.flag("CAP_PIP_CLUE1") || TB.flag("CAP_PIP_CLUE2")) { await say("A huge billboard: BIFF! BRAND SODA. 'It hits you in the mouth!'"); return; }
      TB.setFlag("CAP_PIP_CLUE2");
      await say("(Scratched into the billboard's edge: a small arrow, pointing down. Below it, a storm drain grate, far below in Gutter Alley.)");
      await say("(Tiny claw marks. Bat-sized.)");
      await notice("Pip clue 2 of 3: the storm drain in Gutter Alley (south side).");
    },
    async grate() {
      if (!TB.flag("CAP_PIP_CLUE2")) { await say("A storm drain grate. Rainwater gurgles into the dark below."); return; }
      if (TB.flag("CAP_PIP_HOME")) { const p = await choose(["Climb down", "Stay up here"], "The storm drains. Pip's old hiding place."); if (p === 0) await fadeTo("cap_drain", 2, 2, "down"); return; }
      await say("(The grate is loose. Someone small has been squeezing through.)");
      const p = await choose(["Climb down", "Not yet"]);
      if (p === 0) await fadeTo("cap_drain", 2, 2, "down");
    },
    async pipFound() {
      if (TB.flag("CAP_PIP_FOUND")) return;
      await TB.moment("SP-CAP-08");
      await cap("DEEP IN THE STORM DRAINS, A FAMILIAR SHAPE HUDDLES IN THE DARK...");
      await say("(Pip the Vigilbat sits on a pipe, wings wrapped around three tiny, shivering Nightpips.)");
      await cap("IT TURNS OUT GRUMPY OLD PIP WAS BABYSITTING.");
      TB.moment(null);
      await say("(The water is rising. You have to lead the little ones out.)");
      const route = [["Left pipe", "Right pipe"], ["Up the ladder", "Along the ledge"], ["Through the grate", "Under the waterfall"]];
      const ok = [1, 0, 0];
      for (let i = 0; i < route.length; i++) {
        const c = await choose(route[i], "Which way? The water's rising!");
        if (c === ok[i]) await say(["(Dry and safe. The Nightpips hop after you.)", "(Up you go. Pip carries the slowest one.)", "(Fresh air! The rain has never smelled so good.)"][i]);
        else {
          await say("(Wrong way! Something in the dark doesn't like visitors.)");
          const r = await TB.battle({ wild: mon(["Minkspy", "Puffbrella", "Minkspy"][i], 38), bg: "comicnight" });
          if (r === "lose") { await TB.whiteout(); return; }
          await say("(You double back. The water is at your knees. This way!)");
        }
      }
      TB.setFlag("CAP_PIP_FOUND"); TB.setFlag("CAP_PIP_CLUE3");
      await fadeTo("cap_alley", 24, 28, "up");
      await say("(Pip shakes off the rain and flies straight for the clocktower. The three Nightpips follow in a wobbly line.)");
      await notice("Pip clue 3 of 3. Pip is going home to the Roost!");
      TB.setFlag("CAP_PIP_HOME");
      TB.save();
    },
    async nightjar() {
      if (TB.flag("CAP_SEAL_2")) {
        await say("THE NIGHTJAR", "Hm.");
        await say("THE NIGHTJAR", "Nightpips grow at night. Level 14, after dark. Rooftop Run is always dark. Use it.");
        return;
      }
      if (!this.roostReady() || GAUNT.some((g) => !beat(g.id))) { await say("THE NIGHTJAR", "Not yet. Check your Journal."); return; }
      if (!TB.flag("CAP_NJ_REUNION")) {
        TB.setFlag("CAP_NJ_REUNION");
        await say("THE NIGHTJAR", "Pip.");
        await say("(Pip lands on the Nightjar's shoulder. The cowl hides it, but their voice shakes a little.)");
        await say("THE NIGHTJAR", "You found orphans. In the drains. And you didn't tell me. ...Of course you didn't. You're me. Too proud to ask for help.");
        await say("THE NIGHTJAR", "Echoweaver. You did a thing I couldn't. Thank you. Short version: I'm grateful. Long version: let's battle.");
      }
      const p = await choose(["Battle!", "Not yet."], "Battle the Nightjar for the Roost Seal?");
      if (p !== 0) { await say("THE NIGHTJAR", "Shadows are patient."); return; }
      const team = [mon("Gadgebat", 40), mon("Shinobix", 40), mon("Chainfang", 41), mon("Vigilbat", 42)];
      const r = await TB.battle({ bg: "comicnight", trainer: { name: "THE NIGHTJAR", look: L.nightjar, team, lastLine: "Vigilbat. Finish it.",
        winLines: ["...Good. Very good."], loseLines: ["Shadows are patient. Be patient too. Come back."], prize: 4000 } });
      if (r !== "win") { if (r === "lose") await K.lose("nightjar", team, "the Nightjar"); return; }
      TB.setFlag("CAP_SEAL_2"); S().seals = (S().seals || 0) + 1;
      await TB.moment("SP-CAP-09", "flash");
      await notice("Got the Roost Seal!");
      TB.moment(null);
      await say("THE NIGHTJAR", "The Roost Seal. You've earned it. It teaches Light. You've got your own. So, coins. 500. Don't spend them on noodles. Spend them on noodles.");
      S().coins += 500;
      await say("THE NIGHTJAR", "A tip. Nightpips grow at night. Level 14, after dark. Rooftop Run never sees the sun.");
      await say("THE NIGHTJAR", "And Robbie Rook downstairs. My old sidekick. He makes belts for Gadgebats. Tell him I sent you. Don't tell him I said 'sidekick.' He hates it.");
      await say("(Pip hoots. The three Nightpips have moved into the Roost.)");
      await say("THE NIGHTJAR", "The jump to Sparkton is east, off Rooftop Run. You can make it now.");
      TB.save();
    },
    async pipBaby() {
      if (TB.flag("CAP_PIP_BABY") || !TB.flag("CAP_SEAL_2")) return;
      const c = await choose(["Inscribe the little Nightpip", "Let it stay with Pip"]);
      if (c !== 0) { await say("(It snuggles back under Pip's wing.)"); return; }
      TB.setFlag("CAP_PIP_BABY");
      const w = raw("Nightpip", 20); S().caught[w.species] = S().seen[w.species] = true;
      if (S().party.length < 6) S().party.push(w); else S().box.push(w);
      await notice("The little Nightpip was written into your Lorebook!");
    },
    journalRows() {
      const rows = [];
      if (!TB.flag("CAP_SEAL_1")) return rows;
      if (!TB.flag("CAP_SAGE_1")) rows.push({ label: "○ Sage is somewhere on the bridge", sub: "Speech Bubble Bridge, east of the plaza" });
      if (!TB.flag("CAP_SEAL_2")) {
        rows.push({ label: "The Nightjar's Roost Seal", sub: TB.flag("CAP_NJ_MET") ? "Finish these, then climb the Roost: Robbie, Sax, Pete, then the Nightjar" : "Crack the cape case, then visit the Roost (the Old Clocktower in Gutter Alley)" });
        rows.push(...K.rows(this.roostChecklist()));
        if (this.roostReady()) rows.push({ label: "○ The Roost gauntlet", sub: "Robbie Rook, Sax Sanchez and Lil' Pete on the clocktower stairs", right: GAUNT.filter((g) => beat(g.id)).length + " / 3" });
      } else rows.push({ label: "✓ Roost Seal", sub: "Earned from the Nightjar at the top of the Roost", dim: true });
      if (TB.flag("CAP_FUND_RETURNED") && !TB.flag("CAP_FUND_THANKED")) rows.push({ label: "○ Return the Hero Day Fund", sub: "Baker Benedetta at Holy Rolls, Splash Page Plaza" });
      if (TB.flag("CAP_SEAL_2") && !TB.flag("CAP_LEXA_SEEN")) rows.push({ label: "○ A figure on Rooftop Run", sub: "Someone is standing on the gargoyle" });
      if (TB.flag("CAP_M02_DONE")) rows.push({ label: "Mischief Board pranks", sub: "Gutter Alley, one per visit (-5 Hero)", right: String(S().capMischief || 0), dim: true });
      return rows;
    },
  };
  TB.CAP_JOURNAL.push(() => TB.CAP2.journalRows());
})(window.TB);

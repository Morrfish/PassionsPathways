// Taleborn: Sakuraden part 4 (owner 2026-11-30: "we need to get building with all of those pieces").
// After the Star Seal: the harbor road out of Kizuna City, Shiokaze Harbor (busy town, Sora's Sun-Dango),
// the Moonless Tunnel (dark, lit by the Star Seal's Light; three side caves with Moon Ore and their
// Tunnel Challengers; Mogu's kitchen), Yuugure Shrine Town (busy town at dusk) and Kuro the Ronin's
// Blade Seal: Sakon's Three Duels, A Blade Worth Drawing, the shrine-steps gauntlet, finding Sora and Kuro.
// Story source: story/02_SAKURADEN.md (SAK-C4, SAK-N Shiokaze / Moonless Tunnel / Yuugure, Section 14.6).
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const T = 64;
  const ctx = TB.ctx;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const sp = (n) => TB.findSpecies(n);
  function mon(n, l) {
    let id = sp(n);
    for (let i = 0; i < 4; i++) { const c = TB.CREATURES[id]; if (c && c.evoLevel && l >= c.evoLevel && c.next && !/at night|in daytime|at the|with|holding/.test(c.evoText)) id = c.next; else break; }
    return TB.makeMon(id, l);
  }
  const L = TB.LOOKS;
  Object.assign(L, {
    kuro: { shirt: "#2a2a34", hair: "#1a1a22", pants: "#3a3040", hat: "#c8a860" },
    sora: { shirt: "#f2a030", hair: "#5a3a1a", pants: "#3a3a48", apron: "#ffffff" },
    pirate: { shirt: "#e04848", hair: "#2a1a10", pants: "#2a2a3a", hat: "#2a2a30" },
    swimmer: { shirt: "#3cc8f0", hair: "#2a1a10", pants: "#3cc8f0" },
    sailor: { shirt: "#f4f4f8", hair: "#5a4a3a", pants: "#2a3a6a", hat: "#f4f4f8" },
    miner: { shirt: "#8a6a3a", hair: "#3a2a1a", pants: "#4a4a3a", hat: "#f2c232" },
    potchef: { shirt: "#f4ecdc", hair: "#e0703a", pants: "#5a4a3a", hat: "#8a8a98" },
    acolyte: { shirt: "#ffffff", hair: "#1a1a22", pants: "#d8343a" },
    spirit: { shirt: "#c8d8f0", hair: "#e8f0ff", pants: "#c8d8f0", skin: "#e8f0ff" },
    smith: { shirt: "#5a3a2a", hair: "#2a2a2a", pants: "#3a2a1a", apron: "#3a2a20" },
  });

  function G(w, h, fill) { return Array.from({ length: h }, () => Array(w).fill(fill)); }
  function rect(g, x0, y0, x1, y1, ch) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y] && g[y][x] !== undefined) g[y][x] = ch; }
  function put(g, x, y, ch) { if (g[y] && g[y][x] !== undefined) g[y][x] = ch; }
  const strs = (g) => g.map((r) => r.join(""));
  const tr = (o) => TB.trainerNpc(o);
  const beat = (id) => TB.flag("TR_" + id);
  function room(id, o) {
    const w = o.w || 11, h = o.h || 8;
    const g = G(w, h, "F");
    rect(g, 0, 0, w - 1, 0, "W"); rect(g, 0, 0, 0, h - 1, "W"); rect(g, w - 1, 0, w - 1, h - 1, "W"); rect(g, 0, h - 1, w - 1, h - 1, "W");
    const door = Math.floor(w / 2);
    put(g, door, h - 1, "c"); put(g, door, h - 2, "c");
    if (o.build) o.build(g);
    TB.MAPS[id] = Object.assign({
      name: o.name, indoor: true, tiles: strs(g), floor: o.floor || "#e8d8b8", floor2: o.floor2 || "#d8c8a0", wall: o.wall || "#f4ecdc", carpet: o.carpet || "#d8343a",
      warps: [{ x: door, y: h - 1, to: o.exit.map, tx: o.exit.x, ty: o.exit.y, dir: "down" }],
      battleBg: o.battleBg || "sakura", realm: "Sakuraden",
    }, o.extra || {});
    return TB.MAPS[id];
  }
  const door = (b, to, ex) => Object.assign(b, { door: { x: b.x + Math.floor(b.w / 2), y: b.y + b.h - 1, to, tx: ex ? ex.x : 5, ty: ex ? ex.y : 6, dir: "up" } });
  const out = (b) => ({ x: b.x + Math.floor(b.w / 2), y: b.y + b.h });

  // ======================================================================
  //  Kizuna City: the harbor road east
  // ======================================================================
  (function () {
    const m = TB.MAPS.kizuna;
    const rows = m.tiles.map((r) => r.split(""));
    const W = rows[0].length;
    for (const y of [17, 18]) { rows[y][W - 1] = "="; rows[y][W - 2] = "="; }
    m.tiles = rows.map((r) => r.join(""));
    const open = () => TB.flag("SAK_SEAL_2");
    const no = ["The harbor road. A guard yawns: 'Shiokaze Harbor's that way. The bay's rough. Come back with a Gear Seal so your Echoes can handle the water.'"];
    m.warps.push({ x: W - 1, y: 17, to: "shiokaze", tx: 1, ty: 8, dir: "right", cond: open, blockedText: no }, { x: W - 1, y: 18, to: "shiokaze", tx: 1, ty: 9, dir: "right", cond: open, blockedText: no });
    m.signs.push({ x: W - 3, y: 16, text: ["EAST: SHIOKAZE HARBOR. Fresh fish, fresh air, fresh dango."] });
    const rr = m.tiles.map((r) => r.split("")); rr[16][W - 3] = "n"; m.tiles = rr.map((r) => r.join(""));
  })();

  // ======================================================================
  //  SHIOKAZE HARBOR (busy town)
  // ======================================================================
  const SH = {
    inn: { x: 3, y: 2, w: 5, h: 4, roof: "#d0506a", wall: "#fff4f8", label: "Healing Inn" },
    shop: { x: 9, y: 2, w: 5, h: 4, roof: "#3c8ef0", wall: "#f0f6ff", label: "Ink Shop" },
    dango: { x: 15, y: 2, w: 5, h: 4, roof: "#f2a030", wall: "#fff8e8", label: "Sun-Dango" },
    post: { x: 21, y: 2, w: 5, h: 4, roof: "#d8343a", wall: "#f4ecdc", label: "Post Office" },
    favor: { x: 4, y: 11, w: 5, h: 4, roof: "#7a5236", wall: "#e8d8b8", label: "Favor Board" },
    harbor: { x: 11, y: 11, w: 6, h: 4, roof: "#2a3a6a", wall: "#eef2f6", label: "Harbor Master" },
    boat: { x: 20, y: 11, w: 6, h: 4, roof: "#e04848", wall: "#f6ecdc", label: "Nanami's Boathouse" },
  };
  (function () {
    const W = 36, H = 28;
    const g = G(W, H, "=");
    rect(g, 0, 0, W - 1, 0, "#"); rect(g, 0, 0, 0, 19, "#"); rect(g, W - 1, 0, W - 1, 19, "#");
    put(g, 0, 8, "="); put(g, 0, 9, "=");
    // the tunnel mouth in the north-east cliff
    rect(g, 28, 0, 34, 4, "|"); put(g, 31, 0, "="); rect(g, 31, 1, 31, 4, "=");
    // beach grass and the bay
    rect(g, 1, 17, 9, 19, '"'); rect(g, 26, 16, 33, 19, '"');
    rect(g, 0, 20, W - 1, H - 1, "~"); rect(g, 16, 20, 18, 25, "="); put(g, 16, 25, "~"); put(g, 18, 25, "~");
    [[2, 7], [14, 7], [20, 7], [27, 7], [10, 16], [24, 16]].forEach(([x, y]) => put(g, x, y, "L"));
    put(g, 29, 9, "n");
    TB.MAPS.shiokaze = {
      name: "Shiokaze Harbor", tiles: strs(g), paved: true, grass: "#e8d8a8", grass2: "#dcc898", path: "#e8d8b0", tall: "#7ab86a", water: "#3a9ad8", battleBg: "sakura", realm: "Sakuraden",
      encounters: { rate: 0.13, table: [["Ottskip", 22, 25, 4], ["Spongelet", 22, 25, 4], ["Buccotter", 24, 26, 2], ["Kakkingo", 23, 25, 2], ["Shizupuff", 22, 24, 2]] },
      buildings: [door(SH.inn, "sh_inn"), door(SH.shop, "sh_shop"), door(SH.dango, "sh_dango"), door(SH.post, "sh_post"), door(SH.favor, "sh_favor"), door(SH.harbor, "sh_harbor"), door(SH.boat, "sh_boat")],
      signs: [{ x: 29, y: 9, text: ["MOONLESS TUNNEL (north-east). Pitch black. Bring a Light. Bring a snack. Bring a friend."] }],
      warps: [
        { x: 0, y: 8, to: "kizuna", tx: 44, ty: 17, dir: "left" }, { x: 0, y: 9, to: "kizuna", tx: 44, ty: 18, dir: "left" },
        { x: 31, y: 0, to: "moonless", tx: 2, ty: 24, dir: "up", cond: () => TB.flag("SAK_SEAL_3"), blockedText: ["The Moonless Tunnel. It's so dark you can't see your own feet. You'd need Light from Mira Starlight's Star Seal."] },
      ],
      npcs: [
        { id: "nanami", x: 17, y: 22, look: L.pirate, dir: "down", talk: async () => {
          await say("CAPTAIN NANAMI", "AHOY! Queen of the Bay, coming through! Mind my bathtub!");
          await say("CAPTAIN NANAMI", "That's my boat. It's a bathtub. With a sail. It's the fastest bathtub in Sakuraden. Possibly the only one.");
        } },
        { id: "kimi", x: 12, y: 19, look: L.fisher, dir: "down", talk: async () => { await say("FISHERWOMAN KIMI", "The Ottskips steal my fish. I let them. They hug the fish. They don't even eat them."); } },
        { id: "shiro_old", x: 25, y: 9, look: L.elder, dir: "left", talk: async () => { await say("OLD CAPTAIN SHIRO", "I ate a strange fruit when I was young. Now I bounce when I fall down. Worth it."); } },
        { id: "ben", x: 6, y: 9, look: L.sailor, dir: "up", talk: async () => { await say("SEAGULL-WATCHER BEN", "I'm counting seagulls. Four hundred and twelve. Four hundred and— they moved. Starting over."); } },
        tr({ id: "sh_mina", x: 5, y: 16, look: L.swimmer, dir: "right", trainer: { id: "sh_mina", name: "SWIMMER MINA", sight: 4, team: () => [mon("Ottskip", 25), mon("Spongelet", 25)],
          intro: ["Race you! In battle form!"], winLines: ["You won the race AND the battle. Rude. Fun, though."], prize: 500 } }),
        tr({ id: "sh_hajime", x: 17, y: 20, look: L.chef, dir: "up", trainer: { id: "sh_hajime", name: "SURF COOK HAJIME", sight: 3, team: () => [mon("Hochoret", 25), mon("Shizupuff", 25), mon("Buccotter", 26)],
          intro: ["I cook on my surfboard! The sea adds the salt!"], winLines: ["The soup fell in the sea. Again."], prize: 540 } }),
        tr({ id: "sh_meg", x: 30, y: 6, look: L.miner, dir: "down", trainer: { id: "sh_meg", name: "SPELUNKER MEG", sight: 3, team: () => [mon("Fledgedge", 25), mon("Kunikit", 26)],
          intro: ["Who turned off the lights?! Oh. It's a tunnel. Battle anyway!"], winLines: ["Lights out for me."], prize: 520, after: ["The tunnel has three side caves. Moon Ore in every one. And a grump guarding every one."] } }),
      ],
      onEnter: async () => { TB.banner("Shiokaze Harbor"); },
    };
  })();
  TB.innMap("sh_inn", "Shiokaze Healing Inn", L.nurse, "INN NURSE KAI", ["Healed! And here's a seashell. Every guest gets a seashell. We have too many seashells."], Object.assign(out(SH.inn), { map: "shiokaze" }), "inn");
  TB.innMap("sh_shop", "Shiokaze Ink Shop", L.shop, "INK SHOP OWNER TAMA", ["Salty air makes Ink stickier. Better Inscriptions! ...Probably. I made that up."], Object.assign(out(SH.shop), { map: "shiokaze" }), "shop", ["plainink", "sakuraink", "riceball", "tonic", "growshroom"]);
  TB.MAPS.sh_inn.realm = TB.MAPS.sh_shop.realm = "Sakuraden";
  room("sh_dango", { name: "Sora's Sun-Dango", exit: Object.assign(out(SH.dango), { map: "shiokaze" }), floor: "#f4e0b8", carpet: "#f2a030",
    build: (g) => { rect(g, 2, 3, 8, 3, "T"); put(g, 5, 3, "F"); rect(g, 1, 1, 3, 1, "K"); rect(g, 7, 1, 9, 1, "K"); },
    extra: { npcs: [{ id: "sora", x: 5, y: 2, look: L.sora, dir: "down", cond: () => !TB.flag("SAK_SORA_FOUND"), talk: () => TB.SAK4.soraShop() }] } });
  room("sh_post", { name: "Shiokaze Post Office", exit: Object.assign(out(SH.post), { map: "shiokaze" }), floor: "#e8dcc8", carpet: "#d8343a",
    build: (g) => { rect(g, 2, 3, 8, 3, "T"); put(g, 5, 3, "F"); rect(g, 1, 1, 9, 1, "K"); },
    extra: { npcs: [{ id: "kaede", x: 5, y: 2, look: L.granny, dir: "down", talk: async () => {
      await say("POSTMISTRESS KAEDE", "Every letter is a little story going somewhere. *ding!* Our couriers fly brooms. Small brooms. Very small hedgehogs.");
      if (TB.flag("SAK_SORA_SEARCH") && !TB.flag("SAK_SORA_FOUND")) await say("POSTMISTRESS KAEDE", "A letter to Yuugure that never got sent? Hmm. A dango maker on this street writes one every year. Then she never posts it.");
    } }] } });
  room("sh_favor", { name: "Ginko's Favor Board", exit: Object.assign(out(SH.favor), { map: "shiokaze" }), floor: "#d8c0a0", carpet: "#7a5236",
    build: (g) => { rect(g, 1, 1, 9, 1, "K"); rect(g, 4, 3, 6, 3, "T"); },
    extra: { npcs: [{ id: "ginko", x: 5, y: 2, look: L.challenger2, dir: "down", talk: async () => {
      await say("BOUNTY BROKER GINKO", "Name's Ginko. Got a problem? I've got a poster for it. Bounties here aren't for bad guys. They're for lost cats, stolen pies and noisy neighbors.");
      if (!TB.flag("SAK_GINKO_TIP")) { TB.setFlag("SAK_GINKO_TIP"); TB.give("tonic", 2); await notice("Ginko gave you 2 Tonics. 'Welcome bonus. Don't tell the other brokers. There are no other brokers.'"); }
    } }] } });
  room("sh_harbor", { name: "Harbor Master's Office", exit: Object.assign(out(SH.harbor), { map: "shiokaze" }), floor: "#dfe4f0", carpet: "#2a3a6a",
    build: (g) => { rect(g, 3, 3, 7, 3, "T"); rect(g, 1, 1, 3, 1, "K"); },
    extra: { npcs: [{ id: "jo", x: 5, y: 2, look: L.sailor, dir: "down", talk: async () => { await say("HARBOR MASTER JO", "Surfers need the Gear Seal. Otherwise you're just swimming. Very slowly. ...You've got one? Then the bay's yours. Mind the bathtub."); } }] } });
  room("sh_boat", { name: "Nanami's Boathouse", exit: Object.assign(out(SH.boat), { map: "shiokaze" }), floor: "#c8a878", floor2: "#b89868", carpet: "#e04848",
    build: (g) => { rect(g, 2, 2, 8, 3, "~"); },
    extra: { water: "#3a7ab8", npcs: [tr({ id: "sh_deckhand", x: 2, y: 5, look: L.pirate, dir: "right", trainer: { id: "sh_deckhand", name: "DECKHAND TORA", sight: 0, team: () => [mon("Buccotter", 25), mon("Kakkingo", 25)],
      intro: ["Cap'n Nanami says nobody touches the bathtub! Battle for it!"], winLines: ["Fine. Touch it. Gently. It's very old."], prize: 500 }, talk: (n) => TB.trainerChallenge(n, false) })] } });

  // ======================================================================
  //  THE MOONLESS TUNNEL (dark; the Star Seal's Light shows a circle around you)
  // ======================================================================
  const ORES = [
    { flag: "SAK_ORE_1", guard: "mt_riku", x: 8, y: 23 },
    { flag: "SAK_ORE_2", guard: "mt_kaito", x: 4, y: 9 },
    { flag: "SAK_ORE_3", guard: "mt_shizuka", x: 21, y: 15 },
  ];
  (function () {
    const W = 30, H = 26;
    const g = G(W, H, "|");
    rect(g, 2, 15, 3, 24, "="); put(g, 2, 25, "=");
    rect(g, 2, 14, 16, 15, "=");
    rect(g, 14, 5, 15, 15, "=");
    rect(g, 14, 5, 27, 6, "=");
    rect(g, 26, 0, 27, 6, "=");
    // side cave 1 (south), 2 (west), 3 (east)
    rect(g, 8, 16, 8, 19, "="); rect(g, 6, 20, 11, 23, "=");
    rect(g, 7, 9, 13, 9, "="); rect(g, 3, 7, 7, 11, "=");
    rect(g, 21, 7, 21, 11, "="); rect(g, 18, 12, 24, 15, "=");
    // Mogu's kitchen above the long corridor
    rect(g, 9, 10, 12, 13, "=");
    // cave moss (wild Echoes)
    rect(g, 2, 18, 3, 22, '"'); rect(g, 14, 9, 15, 12, '"'); rect(g, 21, 5, 25, 6, '"'); rect(g, 6, 21, 7, 23, '"');
    TB.MAPS.moonless = {
      name: "Moonless Tunnel", tiles: strs(g), grass: "#3e3a4c", grass2: "#36324a", path: "#4a4658", tall: "#3a6a5a", wall: "#1e1a28", battleBg: "forest", realm: "Sakuraden", noFollower: false,
      encounters: { rate: 0.14, table: [["Fledgedge", 24, 27, 3], ["Kunikit", 24, 27, 3], ["Nabezumi", 24, 26, 3], ["Purumu", 24, 26, 3], ["Nightpip", 25, 27, 2], ["Ringobat", 25, 27, 2]] },
      warps: [{ x: 2, y: 25, to: "shiokaze", tx: 31, ty: 1, dir: "down" }, { x: 26, y: 0, to: "yuugure", tx: 3, ty: 27, dir: "up" }, { x: 27, y: 0, to: "yuugure", tx: 4, ty: 27, dir: "up" }],
      objects: ORES.map((o) => ({ x: o.x, y: o.y, cond: () => !TB.flag(o.flag), draw: (px, py, t) => drawOre(px, py, t), use: () => TB.SAK4.ore(o) })),
      npcs: [
        { id: "mogu", x: 10, y: 11, look: L.potchef, dir: "down", talk: () => TB.SAK4.mogu() },
        { id: "oki", x: 19, y: 5, look: L.hiker || L.elder, dir: "down", talk: async () => { await say("HIKER OKI", "There's a little frost-wolf pup in here somewhere. It came from another Realm somehow. It's shivering but it won't leave. I keep leaving it my scarf."); } },
        tr({ id: "mt_riku", x: 8, y: 21, look: L.miner, dir: "up", trainer: { id: "mt_riku", name: "TUNNEL DELVER RIKU", sight: 4, team: () => [mon("Nabezumi", 26), mon("Purumu", 26), mon("Fledgedge", 27)],
          intro: ["I've mapped every inch of this tunnel. Twice. In the dark. That Moon Ore behind me is MINE."], winLines: ["I'll draw you on my map. As a big scary X. ...Take the ore."], prize: 560 } }),
        tr({ id: "mt_kaito", x: 6, y: 9, look: L.swimmer, dir: "right", trainer: { id: "mt_kaito", name: "CAVE DIVER KAITO", sight: 4, team: () => [mon("Spongelet", 26), mon("Ringobat", 26), mon("Nightpip", 27)],
          intro: ["Underground pools, underground battles! The ore's the prize!"], winLines: ["Splash. ...That was me sinking. Take it."], prize: 560 } }),
        tr({ id: "mt_shizuka", x: 21, y: 13, look: L.miner, dir: "up", trainer: { id: "mt_shizuka", name: "MINER SHIZUKA", sight: 4, team: () => [mon("Kunikit", 26), mon("Nabezumi", 27), mon("Kizutachi", 27)],
          intro: ["Moon Ore glows when somebody brave is near. It's glowing. Prove it!"], winLines: ["It's glowing brighter. For you. Fine. It's yours."], prize: 580 } }),
      ],
      overlay: (cx, cy, t) => {
        const w = TB.world, Z = TB.ZOOM, Wd = TB.W / Z, Hd = TB.H / Z;
        const px = w.px - cx + 32, py = w.py - cy + 10;
        const r = TB.flag("SAK_SEAL_3") ? 300 : 90;
        const gr = ctx.createRadialGradient(px, py, r * 0.45, px, py, r);
        gr.addColorStop(0, "rgba(6,4,14,0)"); gr.addColorStop(1, "rgba(6,4,14,0.93)");
        ctx.fillStyle = gr; ctx.fillRect(0, 0, Wd, Hd);
      },
      onEnter: async () => {
        TB.banner("Moonless Tunnel");
        if (!TB.flag("SAK_TUNNEL_LIT")) { TB.setFlag("SAK_TUNNEL_LIT"); await say("(Pitch black. Then your Star Seal glows, and a circle of soft starlight opens around you. Light!)"); }
      },
    };
  })();
  function drawOre(px, py, t) {
    TB.rr(px + 10, py + 18, 44, 36, 12, "#5a5468", "#2a2030", 4);
    ctx.fillStyle = "rgba(200,220,255," + (0.6 + Math.sin(t * 3) * 0.3) + ")";
    ctx.beginPath(); ctx.moveTo(px + 32, py + 6); ctx.lineTo(px + 44, py + 30); ctx.lineTo(px + 32, py + 44); ctx.lineTo(px + 20, py + 30); ctx.closePath(); ctx.fill();
  }

  // ======================================================================
  //  YUUGURE SHRINE TOWN (busy town, always at dusk)
  // ======================================================================
  const YU = {
    tea: { x: 3, y: 14, w: 6, h: 4, roof: "#5a3a2a", wall: "#f4e4c8", label: "Tea House" },
    forge: { x: 11, y: 14, w: 5, h: 4, roof: "#3a3a42", wall: "#c8b8a0", label: "Forge" },
    baths: { x: 24, y: 13, w: 7, h: 5, roof: "#3a4a7a", wall: "#f0e8d8", label: "Spirit Baths" },
    office: { x: 32, y: 14, w: 5, h: 4, roof: "#d8343a", wall: "#fff4e6", label: "Shrine Office" },
    inn: { x: 3, y: 21, w: 5, h: 4, roof: "#d0506a", wall: "#fff4f8", label: "Healing Inn" },
    shop: { x: 9, y: 21, w: 5, h: 4, roof: "#3c8ef0", wall: "#f0f6ff", label: "Ink Shop" },
    homes: { x: 24, y: 21, w: 7, h: 4, roof: "#6a4a3a", wall: "#f4ecdc", label: "Homes" },
    shed: { x: 32, y: 21, w: 4, h: 3, roof: "#f2c232", wall: "#e8d8b0", label: "Sunflower Shed" },
  };
  (function () {
    const W = 38, H = 30;
    const g = G(W, H, ".");
    rect(g, 0, 0, W - 1, 0, "#"); rect(g, 0, 0, 0, H - 1, "#"); rect(g, W - 1, 0, W - 1, H - 1, "#"); rect(g, 0, H - 1, W - 1, H - 1, "#");
    put(g, 3, H - 1, "="); put(g, 4, H - 1, "=");
    // the shrine hill: trees, one stairway up with two landings, the plaza at the top
    rect(g, 1, 1, W - 2, 11, "#");
    rect(g, 15, 1, 22, 3, "=");
    rect(g, 18, 4, 18, 11, "="); [9, 6, 4].forEach((y) => { put(g, 17, y, "="); put(g, 19, y, "="); });
    // streets
    rect(g, 1, 12, W - 2, 12, "="); rect(g, 1, 19, W - 2, 20, "="); rect(g, 3, 25, 4, H - 2, "="); rect(g, 3, 25, 12, 25, "="); rect(g, 18, 12, 19, 20, "=");
    // the willow pond and the sunflowers
    rect(g, 14, 24, 20, 27, "~"); rect(g, 33, 25, 36, 27, '"'); rect(g, 1, 25, 2, 27, '"');
    [[2, 13], [10, 13], [17, 13], [20, 13], [23, 13], [31, 13], [8, 25], [22, 23]].forEach(([x, y]) => put(g, x, y, "L"));
    put(g, 21, 18, "n");
    TB.MAPS.yuugure = {
      name: "Yuugure Shrine Town", tiles: strs(g), grass: "#b8a860", grass2: "#a89850", path: "#d8b880", tall: "#d8a832", battleBg: "sakura", realm: "Sakuraden", signOnGrass: true,
      encounters: { rate: 0.12, table: [["Yuujinuki", 25, 27, 3], ["Yankatoo", 25, 27, 3], ["Duatpup", 25, 27, 3], ["Kibanyou", 26, 28, 2], ["Ravenin", 26, 27, 1]] },
      buildings: [door(YU.tea, "yu_tea"), door(YU.forge, "yu_forge"), door(YU.baths, "yu_baths", { x: 6, y: 8 }), door(YU.office, "yu_office"), door(YU.inn, "yu_inn"), door(YU.shop, "yu_shop"), door(YU.homes, "yu_homes", { x: 7, y: 8 }), door(YU.shed, "yu_shed")],
      signs: [{ x: 21, y: 18, text: ["YUUGURE SHRINE TOWN. The town where the sun always takes its time setting.", "NORTH: the Spirit Gate. (A smaller sign: THE RONIN IS IN.)"] }],
      warps: [{ x: 3, y: H - 1, to: "moonless", tx: 26, ty: 1, dir: "down" }, { x: 4, y: H - 1, to: "moonless", tx: 27, ty: 1, dir: "down" }],
      objects: [
        { x: 18, y: 1, draw: (px, py, t) => drawGate(px, py, t) },
        { x: 21, y: 22, draw: (px, py, t) => drawWillow(px, py, t) },
        { x: 13, y: 19, draw: (px, py) => drawPostbox(px, py), use: () => TB.SAK4.postbox() },
      ],
      npcs: [],
      overlay: (cx, cy, t) => { ctx.fillStyle = "rgba(255,110,40,0.13)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); },
      onEnter: async () => {
        TB.banner("Yuugure Shrine Town");
        if (!TB.flag("SAK_YUUGURE")) { TB.setFlag("SAK_YUUGURE"); S().lastHeal = { map: "yuugure", x: 5, y: 25 }; await say("(You step out of the dark into an orange sky. Lanterns, a river, and far up the hill, a huge black torii.)"); }
      },
    };
  })();
  function drawGate(px, py, t) {
    ctx.fillStyle = "#1e1a22";
    ctx.fillRect(px - 70, py - 40, 14, 130); ctx.fillRect(px + 120, py - 40, 14, 130);
    ctx.fillRect(px - 96, py - 60, 256, 18); ctx.fillRect(px - 80, py - 26, 224, 10);
    ctx.fillStyle = "rgba(255,150,60," + (0.25 + Math.sin(t) * 0.1) + ")"; ctx.beginPath(); ctx.arc(px + 32, py - 20, 40, 0, 7); ctx.fill();
  }
  function drawWillow(px, py, t) {
    ctx.fillStyle = "#6a4a2a"; ctx.fillRect(px + 26, py - 10, 14, 66);
    ctx.fillStyle = "#7ab05a"; ctx.beginPath(); ctx.arc(px + 32, py - 20, 46, 0, 7); ctx.fill();
    ctx.strokeStyle = "#5a9040"; ctx.lineWidth = 4;
    for (let i = 0; i < 9; i++) { const x = px - 8 + i * 10, sw = Math.sin(t * 1.5 + i) * 4; ctx.beginPath(); ctx.moveTo(x, py - 20); ctx.quadraticCurveTo(x + sw, py + 10, x + sw * 2, py + 34); ctx.stroke(); }
  }
  function drawPostbox(px, py) { TB.rr(px + 18, py + 6, 28, 50, 8, "#d8343a", "#3a2a48", 3); ctx.fillStyle = "#2a2030"; ctx.fillRect(px + 24, py + 18, 16, 4); }

  // interiors
  const yex = (b) => Object.assign(out(b), { map: "yuugure" });
  TB.innMap("yu_inn", "Yuugure Healing Inn", L.nurse, "INN NURSE AYA", ["Your Echoes are rested! Even the spooky ones look happy."], yex(YU.inn), "inn");
  TB.innMap("yu_shop", "Yuugure Ink Shop", L.shop, "INK SHOP OWNER BUNTA", ["We sell Ink and incense. Don't mix them up. The Ink smells bad when burned."], yex(YU.shop), "shop", ["plainink", "sakuraink", "riceball", "tonic", "growshroom", "flamebloom"]);
  TB.MAPS.yu_inn.realm = TB.MAPS.yu_shop.realm = "Sakuraden";
  room("yu_tea", { name: "Yuugure Tea House", exit: yex(YU.tea), floor: "#d8c098", carpet: "#5a3a2a",
    build: (g) => { rect(g, 2, 3, 3, 3, "T"); rect(g, 7, 3, 8, 3, "T"); rect(g, 1, 1, 3, 1, "K"); },
    extra: { npcs: [
      { id: "chiyo", x: 5, y: 2, look: L.shop, dir: "down", talk: async () => {
        await say("TEA HOUSE OWNER CHIYO", "Green tea for the tired. Hot cocoa for the brave. Both for the very tired and very brave.");
        if (TB.flag("SAK_SORA_SEARCH") && !TB.flag("SAK_CLUE_TEA")) { TB.setFlag("SAK_CLUE_TEA"); await say("TEA HOUSE OWNER CHIYO", "Sora? Ten years ago a swordsperson with a sun charm sat right there. Ordered three dango. Ate four. Laughed a lot. Haven't seen them since."); }
        TB.healParty(); await say("(Your Echoes sip warm tea. They're fully rested!)");
      } },
      { id: "kiku", x: 8, y: 5, look: L.granny, dir: "left", talk: async () => { await say("GRANDMA KIKU", "This corner table is mine. I've sat here fifty years. The chair has my shape now. Sit somewhere else, dear. ...Have a cracker."); } },
    ] } });
  room("yu_forge", { name: "Kanetsugu's Forge", exit: yex(YU.forge), floor: "#a89880", floor2: "#988870", carpet: "#c8503a", battleBg: "sakura",
    build: (g) => { rect(g, 1, 1, 3, 2, "K"); rect(g, 6, 3, 8, 3, "T"); },
    extra: { npcs: [{ id: "kanetsugu", x: 5, y: 2, look: L.smith, dir: "down", talk: () => TB.SAK4.kanetsugu() }] } });
  room("yu_baths", { name: "Tsukiyu Spirit Baths", w: 13, h: 10, exit: yex(YU.baths), floor: "#e8dcc8", carpet: "#3a4a7a", wall: "#d8d0e0",
    build: (g) => { rect(g, 2, 2, 10, 4, "~"); },
    extra: { water: "#8ac8e0", npcs: [
      { id: "oyu", x: 6, y: 6, look: L.granny, dir: "down", talk: async () => {
        await say("BATH KEEPER OYU", "Welcome, welcome. Shoes off. Worries off. Tails in the basket. Every guest is a guest. Even the ones who don't have a face. Especially them.");
        TB.healParty(); await say("(Your Echoes soak in the warm water. They're fully rested!)");
      } },
      { id: "yu_spirit", x: 10, y: 6, look: L.spirit, dir: "left", talk: async () => { await say("FACELESS GUEST", "...... (It bows politely. It offers you a tiny bar of soap.)"); } },
    ] } });
  room("yu_office", { name: "Shrine Office", exit: yex(YU.office), floor: "#e8dcc8", carpet: "#d8343a",
    build: (g) => { rect(g, 3, 3, 7, 3, "T"); rect(g, 1, 1, 2, 1, "K"); rect(g, 8, 1, 9, 1, "K"); },
    extra: { npcs: [{ id: "yuko", x: 5, y: 2, look: L.monk, dir: "down", talk: async () => {
      await say("SHRINE KEEPER YUKO", "Welcome to Yuugure. The town where the sun always takes its time setting.");
      await say("SHRINE KEEPER YUKO", TB.flag("SAK_SEAL_4") ? "Kuro smiled yesterday. I wrote it in the shrine records. Twice." : "The Ronin waits at the Spirit Gate. He says dusk is when the light is most honest. Ronin Elder Sakon under the willow decides who's ready to meet him.");
    } }] } });
  room("yu_homes", { name: "Yuugure Homes", w: 15, h: 10, exit: yex(YU.homes),
    build: (g) => { rect(g, 4, 1, 4, 6, "|"); rect(g, 10, 1, 10, 6, "|"); put(g, 1, 1, "B"); put(g, 6, 1, "B"); put(g, 13, 1, "B"); rect(g, 2, 3, 3, 3, "T"); rect(g, 7, 3, 8, 3, "T"); rect(g, 12, 3, 13, 3, "T"); },
    extra: { npcs: [
      { id: "tsuki", x: 2, y: 5, look: L.granny, dir: "up", talk: async () => { await say("GRANDMA TSUKI", "The moon is pretty tonight. It's pretty every night. I check. ...I lost a locket by the moon pond once. Ah well."); } },
      { id: "jun_story", x: 7, y: 5, look: L.kid, dir: "up", talk: async () => {
        await say("STORYTELLER BOY JUN", "Want to hear a scary story? 'Six lands below and one above... don't look up when the red light gleams.'");
        await say("STORYTELLER BOY JUN", "My grandma told me that. I always look up anyway. Never seen it.");
      } },
      { id: "itto", x: 12, y: 5, look: L.swords, dir: "up", talk: async () => { await say("SWORDMASTER ITTO", "HAI! Critical hits! Vital points! Pumpkins! Ask me about any of them! ...Nobody ever asks about the pumpkins."); } },
    ] } });
  room("yu_shed", { name: "Sunflower Shed", exit: yex(YU.shed), floor: "#d8c890", carpet: "#f2c232",
    build: (g) => { rect(g, 1, 1, 3, 1, "K"); rect(g, 7, 1, 9, 1, "K"); },
    extra: { npcs: [{ id: "himari", x: 5, y: 3, look: L.farmer, dir: "down", talk: async () => {
      await say("GARDENER HIMARI", "Sunflowers face the sun. When there's no sun, they face each other. I think that's nice.");
      if (!TB.flag("SAK_HIMARI_GIFT")) { TB.setFlag("SAK_HIMARI_GIFT"); TB.give("riceball", 2); await notice("Himari gave you 2 Rice Balls wrapped in sunflower leaves."); }
    } }] } });

  // Yuugure townsfolk, Sakon, the steps gauntlet and Kuro
  (function () {
    const m = TB.MAPS.yuugure;
    const gaunt = () => TB.SAK4.checklistDone() || TB.flag("SAK_SEAL_4");
    const step = (id, side) => () => beat(id) ? 18 + side : 18;
    m.npcs = [
      { id: "hide", x: 9, y: 13, look: L.monk, dir: "down", talk: () => TB.SAK4.hide() },
      { id: "sakon", x: 21, y: 24, look: L.elder, dir: "left", talk: () => TB.SAK4.sakon() },
      tr({ id: "yu_daigo", x: 30, y: 19, look: L.ronin, dir: "left", trainer: { id: "yu_daigo", name: "RONIN DAIGO", sight: 4, team: () => [mon("Ravenin", 26), mon("Duatpup", 26), mon("Kizutachi", 27)],
        intro: ["...Draw."], winLines: ["...Well drawn."], prize: 560 } }),
      { id: "yu_lantern_kid", x: 14, y: 20, look: L.kid, dir: "up", talk: async () => { await say("LANTERN KID", "Every lantern holds a wish. Mine says 'more dango.' I wrote it big so the spirits can read it."); } },
      // the shrine-steps gauntlet
      { id: "hotaru", x: step("yu_hotaru", -1), y: 9, look: L.acolyte, dir: "down", cond: gaunt, trainer: { id: "yu_hotaru", name: "SHRINE ACOLYTE HOTARU", sight: 2,
        team: () => [mon("Yuujinuki", 28), mon("Yankatoo", 28), mon("Fledgedge", 28)],
        intro: ["The spirits are watching. Let's give them a good show."], winLines: ["They're clapping. Ghostly clapping. It's very quiet."], prize: 600, after: ["Jubei's next. He's wandered for years. He wandered here."] }, talk: (n) => TB.trainerChallenge(n, false) },
      { id: "jubei", x: step("yu_jubei", 1), y: 6, look: L.ronin, dir: "down", cond: gaunt, trainer: { id: "yu_jubei", name: "WANDERING RONIN JUBEI", sight: 2,
        team: () => [mon("Kizutachi", 28), mon("Ravenin", 29), mon("Kibanyou", 29)],
        intro: ["I've crossed every Realm's road. None as steep as these steps. Show me your edge."], winLines: ["Sharp. I'll wander somewhere else to think about it."], prize: 620, after: ["The little spirit at the top... be kind. Nanashi is lonely."] }, talk: (n) => TB.trainerChallenge(n, false) },
      { id: "nanashi", x: step("yu_nanashi", -1), y: 4, look: L.spirit, dir: "down", cond: gaunt, trainer: { id: "yu_nanashi", name: "SPIRIT KID NANASHI", sight: 2,
        team: () => [mon("Yankatoo", 29), mon("Duatpup", 29), mon("Ringobat", 30)],
        intro: ["Hi! I'm Nanashi! That's not my name. It's my nickname for not having a name! Battle?"], winLines: ["I'll remember my name someday. I'll definitely remember YOU."], prize: 640, after: ["Kuro's up there. He's nice! He gave me half a rice cracker once."] }, talk: (n) => TB.trainerChallenge(n, false) },
      { id: "kuro", x: 18, y: 2, look: L.kuro, dir: "down", talk: () => TB.SAK4.kuro() },
      { id: "sora_gate", x: 20, y: 2, look: L.sora, dir: "left", cond: () => TB.flag("SAK_SORA_FOUND"), talk: async () => { await say("SORA", TB.flag("SAK_SEAL_4") ? "Kuro comes by every dusk now. He says it's for the dango. It's not." : "GO {PLAYER}!! ...and also Kuro!! Both!!"); } },
    ];
  })();

  // ======================================================================
  //  Kuro's checklist, the search for Sora and the Blade Seal
  // ======================================================================
  const GAUNT = ["yu_hotaru", "yu_jubei", "yu_nanashi"];
  const DUELS = [
    { flag: "SAK_DUEL_1", name: "First duel: patience", mon: () => mon("Kizutachi", 27), intro: "The first duel is patience. One Echo each. No items. No switching. Breathe." },
    { flag: "SAK_DUEL_2", name: "Second duel: honesty", mon: () => mon("Ravenin", 28), intro: "The second duel is honesty. My Ravenin hides nothing. Neither should you." },
    { flag: "SAK_DUEL_3", name: "Third duel: respect", mon: () => mon("Sandjackal", 29), intro: "The third duel is respect. Bow first. Then give it everything." },
  ];
  TB.SAK4 = {
    checklist() {
      return [
        { name: "Through the Moonless Tunnel", how: "Light your way from Shiokaze Harbor to Yuugure", now: TB.flag("SAK_YUUGURE") ? 1 : 0, need: 1 },
        { name: "The Three Duels", how: "Ronin Elder Sakon, under the willow: three 1-on-1 duels, no items", now: DUELS.filter((d) => TB.flag(d.flag)).length, need: 3 },
        { name: "A Blade Worth Drawing", how: "Bring Swordsmith Kanetsugu 3 Moon Ore from the tunnel's side caves", now: TB.flag("SAK_ORE_GIVEN") ? 3 : ORES.filter((o) => TB.flag(o.flag)).length, need: 3, done: TB.flag("SAK_ORE_GIVEN") },
      ];
    },
    checklistDone() { return this.checklist().every((c) => c.now >= c.need && (c.done === undefined || c.done)); },
    journalRows() {
      const rows = [];
      if (TB.flag("SAK_SEAL_3") && !TB.flag("SAK_SEAL_4")) {
        if (!TB.flag("SAK_YUUGURE")) { rows.push({ label: "To Yuugure", sub: "East of Kizuna City to Shiokaze Harbor, then the Moonless Tunnel (north-east)" }); return rows; }
        rows.push({ label: "Kuro the Ronin's Trials", sub: "Finish all three, then the shrine steps, then Kuro at the Spirit Gate" });
        for (const c of this.checklist()) { const ok = c.now >= c.need && (c.done === undefined || c.done); rows.push({ label: (ok ? "✓ " : "○ ") + c.name, sub: c.how, right: Math.min(c.now, c.need) + " / " + c.need, dim: ok }); }
        if (this.checklistDone()) rows.push({ label: "○ Shrine-steps gauntlet", sub: "Beat Hotaru, Jubei and Nanashi on the steps, then Kuro", right: GAUNT.filter(beat).length + " / 3" });
        if (TB.flag("SAK_SORA_SEARCH") && !TB.flag("SAK_SORA_FOUND")) rows.push({ label: "○ Where is Sora?", sub: TB.flag("SAK_SORA_HINT") ? "Sora opened a sweets shop in Shiokaze Harbor!" : "Ask around Yuugure: the tea house, the postbox, the lantern maker" });
      }
      if (TB.flag("SAK_SEAL_4")) rows.push({ label: "✓ Blade Seal", sub: "Earned from Kuro the Ronin at the Spirit Gate", dim: true });
      return rows;
    },
    async mogu() {
      await say("DUNGEON CHEF MOGU", "Welcome to Mogu's Tunnel Kitchen! Today's special: glowing mushroom stew! Tunnels are scary. Tunnels with soup are cozy. That's science.");
      TB.healParty(); await say("(Your Echoes slurp glowing stew. They're fully rested! Their tongues glow a little.)");
      S().lastHeal = { map: "moonless", x: 10, y: 13 };
    },
    async ore(o) {
      if (TB.flag(o.flag)) return;
      if (!beat(o.guard)) { await say("A lump of Moon Ore, glowing softly. Someone is guarding it. Better ask them first. (With a battle.)"); return; }
      TB.setFlag(o.flag);
      await notice("Got a Moon Ore! (" + ORES.filter((x) => TB.flag(x.flag)).length + " of 3. Bring them to Swordsmith Kanetsugu in Yuugure.)");
    },
    async kanetsugu() {
      await say("SWORDSMITH KANETSUGU", "(CLANG. CLANG.) Hm. A visitor. I make blades. I make one good blade a year. The rest I throw in the river.");
      if (TB.flag("SAK_ORE_GIVEN")) { await say("SWORDSMITH KANETSUGU", "The moonsteel charm suits your bag. Kuro will see it. He'll know you did the work."); return; }
      const have = ORES.filter((o) => TB.flag(o.flag)).length;
      if (have < 3) { await say("SWORDSMITH KANETSUGU", "Kuro won't draw against anyone without a blade worth drawing. Your Echoes are your blade. But a charm helps. Bring me 3 Moon Ore from the Moonless Tunnel's side caves. You have " + have + "."); return; }
      await say("(You hand over 3 glowing Moon Ores. Kanetsugu heats, folds and hammers them into a tiny crescent charm.)");
      await say("SWORDSMITH KANETSUGU", "Done. A moonsteel charm. Not a sword. A promise. Hang it on your bag. ...This one doesn't go in the river.");
      TB.setFlag("SAK_ORE_GIVEN"); TB.give("sakuraink", 3); await notice("Got the Moonsteel Charm and 3 Sakura Inks!");
    },
    async sakon() {
      await say("RONIN ELDER SAKON", "Sit under the willow with me. The wind talks. Sometimes it says something useful.");
      if (!TB.flag("SAK_YUUGURE")) return;
      const next = DUELS.find((d) => !TB.flag(d.flag));
      if (!next) { await say("RONIN ELDER SAKON", "Three duels. Patience, honesty, respect. You have all three. Kuro will see it in your walk."); return; }
      const lead = S().party.find((m) => m.hp > 0);
      if (!lead) { await say("RONIN ELDER SAKON", "Your Echoes are tired. Rest at the inn or the baths. The willow isn't going anywhere."); return; }
      await say("RONIN ELDER SAKON", next.intro);
      const p = await choose(["Duel!", "Not yet."], next.name + ": send out " + TB.monName(lead) + "?");
      if (p !== 0) return;
      const team = [next.mon()];
      const r = await TB.battle({ bg: "sakura", duel: true, noWhiteout: true, trainer: { name: "RONIN ELDER SAKON", look: L.elder, team, intro: ["...Begin."], winLines: ["...Good."], loseLines: ["Sit. Breathe. Again when you're ready."], prize: 300 } });
      if (r !== "win") { TB.healParty(); await say("(Sakon pours you a cup of tea. Your Echoes rest under the willow and feel better.)"); return; }
      TB.setFlag(next.flag);
      await notice(next.name + " passed! (" + DUELS.filter((d) => TB.flag(d.flag)).length + " of 3)");
    },
    async postbox() {
      await say("A little red postbox. Someone has taped a note to it: 'Collection: whenever.'");
      if (TB.flag("SAK_SORA_SEARCH") && !TB.flag("SAK_CLUE_POST")) { TB.setFlag("SAK_CLUE_POST"); await say("(Wedged in the slot is an old letter that was never sent. 'Dear Kuro. I'm sorry. I—' The rest is smudged. The return address says SHIOKAZE.)"); }
    },
    async hide() {
      await say("LANTERN MAKER HIDE", "Every lantern here holds a wish. That one's mine: 'Fewer moths.' Not working.");
      if (TB.flag("SAK_SORA_SEARCH") && !TB.flag("SAK_SORA_HINT")) {
        await say("LANTERN MAKER HIDE", "Sora? Sora! Bright kid, sun charm, terrible at hiding. Sora opened a sweets shop! In Shiokaze Harbor! Sun-Dango! I order a box every month.");
        TB.setFlag("SAK_SORA_HINT"); await notice("Sora is in Shiokaze Harbor! (Back through the Moonless Tunnel.)");
      }
    },
    async soraShop() {
      if (!TB.flag("SAK_SORA_HINT")) { await say("SORA", "Welcome to Sora's Sun-Dango! Three for one hundred! Fresh from the sun! ...Well, the oven. The oven is very sunny."); return; }
      await say("SORA", "Welcome! Sun-dango, three for— wait. That's a Spirit Gate charm on your bag. Did... did Kuro send you?");
      await say("SORA", "Is today... oh no. Oh NO. It's today, isn't it. Ten years.");
      await say("SORA", "I didn't forget! I just... I stopped swordfighting years ago. I bake now. I was scared Kuro would think I'd given up on our promise.");
      const c = await choose(["He just wants to know you're okay.", "Bring him dango."]);
      if (c === 0) await say("SORA", "...That's so Kuro. Grumpy outside, marshmallow inside.");
      else await say("SORA", "...A dango duel. HA! Okay. Okay, yes!");
      await say("SORA", "I'll close the shop and run. I know a shortcut through the tunnel. (I don't. I'll get lost. I'll get there.) Meet me at the Spirit Gate!");
      TB.setFlag("SAK_SORA_FOUND"); TB.give("riceball", 3); await notice("Sora gave you 3 Sun-Dango (they work like Rice Balls)!");
    },
    async kuro() {
      if (TB.flag("SAK_SEAL_4")) {
        await say("KURO", "If you have a Kurozan, bring it to this gate at dusk. Let it grow here. It will understand.");
        await say("KURO", "And now, with four Seals... the Sovereigns will meet you, if you find their Crests. Ask Grandma Fumiko in Petalfall about the old legend.");
        return;
      }
      if (!TB.flag("SAK_KURO_MET")) {
        await TB.moment("SP-SAK-16");
        await say("(A huge black torii framed by a burning orange sky. A masked swordsman in a straw hat sits under it.)");
        await say("KURO", "...You walk like someone who has somewhere to be. I am Kuro. A ronin. A swordsman without a lord.");
        await say("KURO", "I don't give my Seal to people who want it. Only to people who need it. Sit. Tell me why you came.");
        const c = await choose(["To protect Sakuraden.", "For my Echoes.", "For the snacks."]);
        if (c === 0) await say("KURO", "Hm. A good reason. Heavy, though.");
        else if (c === 1) await say("KURO", "Hm. A better reason. Lighter to carry.");
        else { await say("KURO", "...Hm. Honest. I respect that."); await say("(He takes out a rice cracker and snaps it in half for you.)"); }
        TB.moment(null);
        TB.setFlag("SAK_KURO_MET");
      }
      if (!this.checklistDone()) {
        await say("KURO", "Before I draw, three things. Elder Sakon's duels under the willow. A blade worth drawing, from Kanetsugu's forge. Then the shrine steps.");
        for (const c of this.checklist()) { const ok = c.now >= c.need && (c.done === undefined || c.done); await say((ok ? "✓ " : "○ ") + c.name + ": " + c.how + " (" + Math.min(c.now, c.need) + "/" + c.need + ")"); }
        await say("(Check it any time: Menu > Journal.)");
        return;
      }
      if (GAUNT.filter(beat).length < 3) { await say("KURO", "...How did you get past the steps? You didn't. Go back down. Hotaru, Jubei and Nanashi are waiting. " + GAUNT.filter(beat).length + " of 3."); return; }
      if (!TB.flag("SAK_SORA_SEARCH")) {
        await say("KURO", "...You came all the way up. Good. Then hear this first.");
        await say("KURO", "Ten years ago, I made a promise here. With my rival, Sora. 'In ten years, at the Spirit Gate, at dusk, we duel. Whoever wins becomes a Master.'");
        await say("KURO", "That was ten years ago today. ...Sora hasn't come. I've been here since dawn. My tea is cold. My legs are asleep.");
        await say("KURO", "Will you help me look? Not for a duel. Just... to know Sora is okay.");
        TB.setFlag("SAK_SORA_SEARCH");
        await notice("Find Sora! Ask around Yuugure: the tea house, the postbox, the lantern maker.");
        return;
      }
      if (!TB.flag("SAK_SORA_FOUND")) { await say("KURO", TB.flag("SAK_SORA_HINT") ? "...Shiokaze Harbor? A sweets shop? ...Sora always did eat four dango when ordering three." : "...Any news? The tea house. The postbox. Hide the lantern maker knows everyone."); return; }
      if (!TB.flag("SAK_KURO_REUNION")) {
        await TB.moment("SP-SAK-17", "flash");
        await say("(Dusk again. Sora walks up the steps with a box of dango. Kuro stands. Long silence.)");
        await say("KURO", "...You're late.");
        await say("SORA", "By ten years and one day. A new record. I don't swing a sword anymore, Kuro. I make dango. I'm sorry.");
        await say("(Kuro takes off his mask. He's smiling. He's crying a tiny bit. He'd deny both.)");
        await say("KURO", "I didn't wait ten years for a duel, Sora. I waited for my friend.");
        await say("SORA", "...Then I win. I brought snacks.");
        await say("KURO", "Hm. You win.");
        await say("(They sit on the steps and eat dango. Kuro hands one to you.)");
        TB.moment(null);
        TB.setFlag("SAK_KURO_REUNION");
        await say("KURO", "Now. You, Echoweaver. I still owe someone a duel tonight.");
      }
      const p = await choose(["Draw!", "Not yet."], "Battle Kuro the Ronin for the Blade Seal?");
      if (p !== 0) { await say("KURO", "Hm. Sit. Breathe. Eat dango. Return at dusk. ...It's always dusk here."); return; }
      await say("KURO", "Draw your blade. Your Echoes are your blade. ...Sora, cheer for whoever you want. Just not too loudly.");
      await say("SORA", "GO {PLAYER}!! ...and also Kuro!! Both!!");
      const team = [mon("Sandjackal", 29), mon("Ravenin", 29), mon("Ravenin", 30), mon("Kurozan", 32)];
      const r = await TB.battle({ bg: "sakura", trainer: { name: "KURO THE RONIN", look: L.kuro, team, lastLine: "...The sun sets. The blade rises.",
        winLines: ["...!", "Clean. Honest. Like the dusk."], loseLines: ["Hm. Sit. Breathe. Eat dango. Return at dusk."], prize: 2000 },
        cheer: { who: "SORA", line: "YOU CAN DO IT, {LEAD}!! ...Sorry, Kuro!!", after: "...Hm. Loudly, then." } });
      if (r !== "win") { if (r === "lose") { await TB.whiteout(); if (TB.HELP) await TB.HELP.onLoss("kuro", team, "Kuro the Ronin"); } return; }
      TB.setFlag("SAK_SEAL_4"); S().seals = (S().seals || 0) + 1;
      await TB.moment("SP-SAK-18", "flash");
      await notice("Got the Blade Seal!");
      TB.moment(null);
      await say("KURO", "The Blade Seal. With it, your Echoes can Climb cliffs. Final Arc Peak's ledges are yours.");
      await say("KURO", "And now, with four Seals... the Sovereigns will meet you, if you find their Crests. Ask Grandma Fumiko in Petalfall about the old legend. She tells it best. With hand gestures.");
      TB.give("chaptercandy", 2); await notice("Got 2 Chapter Candy!");
      TB.save();
      await say("★ Sakuraden Chapter 4 complete! ★");
      await say("Hinode Castle, the Sovereign Trials and Final Arc Peak are being built next. Your game is saved, and you can keep exploring and training.");
    },
  };

  // the Journal adds Kuro's trials after the Star Seal
  const prevJournal = TB.SAK.journal;
  TB.SAK.journal = async function () {
    if (!TB.flag("SAK_SEAL_3")) return prevJournal.call(TB.SAK);
    const rows = TB.HELP ? TB.HELP.journalRows() : [];
    rows.push(...TB.SAK4.journalRows());
    rows.push({ label: "✓ Star Seal", sub: "Earned from Mira Starlight on the Starfall rooftop", dim: true });
    rows.push({ label: "✓ Gear Seal", sub: "Earned from Captain Rin at the Neon Hangar", dim: true });
    rows.push({ label: "✓ Fist Seal", sub: "Earned from Sensei Hayate at the Ippo Dojo", dim: true });
    await TB.listScene("Journal", rows, { per: 7, rh: 110, footer: "X: back" });
  };
})(window.TB);

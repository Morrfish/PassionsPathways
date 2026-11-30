// Taleborn: Pantheos part 3. The Span of Runes and Skaldhall (the Saga Wall, the Rune Forge, Skald Bjorn's Rune Seal:
// PAN-C3), the Span of Oaks and Glenmorrow (the Sacred Oak, the Standing Stones), and the Span of Plumes and Featherstep
// (the wind chimes, the Ballcourt, the Feather Market, Priestess Itzel's Plume Seal: PAN-C4; Lexa on the Span: PAN-M09).
// Story source: story/05_PANTHEOS.md (Sections 5, 7, 12, 14 and "Realm layout").
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, T = 64;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const K = TB.KIT("Pantheos", { battleBg: "sky", floor: "#f4ecdc", floor2: "#e6dcc4", wall: "#fbf6ea", carpet: "#c8a040" });
  const { mon, raw, G, rect, put, strs, beat, tr, blocker, room, door, out, inn } = K;
  const L = TB.LOOKS;
  Object.assign(L, {
    bjorn: { shirt: "#6a4a3a", hair: "#c8602a", beard: "#c8602a", pants: "#3a3a4a" },
    itzel: { shirt: "#2ab0a0", hair: "#1a1a1a", pants: "#f4f0e0", hat: "#3aa848" },
    smith: { shirt: "#5a4a4a", hair: "#e8c070", apron: "#3a2a2a", pants: "#3a3a3a" },
    harper: { shirt: "#3a8a4a", hair: "#e8c070", pants: "#5a4a3a" },
  });
  TB.ITEMS.stormhammer = { name: "Storm Hammer", desc: "Smith Ingrid's hammer, forged with star-iron. It hums. A Thundram that holds it becomes a Stormhorn.", evo: "Storm Hammer", price: 0 };
  TB.ITEMS.hotcacao = { name: "Hot Cacao", desc: "With a little chili and a lot of love. Careful, it's hot. Restores 110 HP.", heal: 110, price: 500 };
  TB.ITEMS.flatbread = { name: "Skald's Flatbread", desc: "Bjorn insists you have two. Restores 70 HP.", heal: 70, price: 300 };
  const SKY = { grass: "#f6efe0", grass2: "#ece2cc", path: "#e8d4a0", tall: "#ffffff", wall: "#fbf6ea", water: "#ffe3a8", battleBg: "sky", realm: "Pantheos", signOnGrass: true };
  TB.PAN_SHRINES.skald = { name: "Skaldhall Gate Shrine", offer: "brightfeather", echo: () => raw(Math.random() < 0.3 ? "Chainfang" : "Gleipup", 67),
    riddle: ["Two of us fly out each morning: one is Thought and one is Memory.", "What are we?"], opts: ["Ravens.", "Snowflakes.", "Two very tired skalds."], ans: 0 };
  TB.PAN_SHRINES.glen = { name: "Glenmorrow Stones", offer: "honeycomb", echo: () => raw(Math.random() < 0.3 ? "Antlerkin" : "Fawnling", 67),
    riddle: ["I start as a nut no bigger than your thumb,", "and end as a home for a thousand birds."], opts: ["An oak tree.", "A birdhouse.", "A very ambitious squirrel."], ans: 0 };
  TB.PAN_SHRINES.feather = { name: "Featherstep Market Shrine", offer: "honeycomb", echo: () => raw(Math.random() < 0.3 ? "Strateowl" : "Hootlet", 68),
    riddle: ["I have no hands, but I carry seeds. No legs, but I cross the sea.", "You feel me but never see me."], opts: ["The wind.", "A boat.", "A rumor."], ans: 0 };
  TB.PAN_LOVES.Spinnip = "honeycomb";
  function drawShrine(px, py, t) {
    TB.rr(px + 8, py + 10, 48, 50, 6, "#f4ecdc", "#8a7a5a", 3);
    ctx.fillStyle = "#c8a040"; ctx.beginPath(); ctx.ellipse(px + 32, py + 14, 22, 8, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,220,120," + (0.35 + 0.25 * Math.sin(t * 3)) + ")"; ctx.beginPath(); ctx.arc(px + 32, py + 4, 14, 0, 7); ctx.fill();
  }
  const shrineObj = (x, y, key) => ({ x, y, draw: (px, py, t) => drawShrine(px, py, t), use: () => TB.PAN_SHRINE(key) });
  const gauntRoom = (id, o) => room(id, Object.assign({ w: 15, h: 12 }, o, {
    build: (g) => { for (const y of [8, 6, 4]) { rect(g, 1, y, 13, y, "|"); put(g, 7, y, "c"); } if (o.build) o.build(g); },
  }));

  // ======================================================================
  //  THE SPAN OF RUNES and SKALDHALL (Norse district)
  // ======================================================================
  function drawCairn(px, py) { ctx.fillStyle = "#8a8a92"; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(px + 32, py + 52 - k * 12, 22 - k * 4, 8, 0, 0, 7); ctx.fill(); } ctx.fillStyle = "#e8e0c8"; ctx.fillRect(px + 26, py + 10, 12, 8); }
  TB.PAN_SPAN("span_runes", {
    name: "Span of Runes", west: { map: "pan_skald", x: 32, y: 11 }, east: { map: "pan_concordia", x: 1, y: 17 },
    grass: [[5, 12, true], [17, 24, false], [29, 35, true]], trees: [[14, 3], [27, 8], [3, 3]],
    encounters: { rate: 0.12, table: [["Gleipup", 66, 67, 4], ["Chainfang", 66, 68, 3], ["Gjallamb", 66, 67, 2], ["Hushcyg", 66, 67, 2], ["Eightrot", 67, 68, 1]] },
    extra: { grass: "#eef2f6", grass2: "#e2e8ee", tall: "#c8d8e8" },
    objects: [
      { x: 8, y: 8, cond: () => TB.flag("PAN_SAGA_ON") && !(S().panRubs || {})[0], draw: (px, py) => drawCairn(px, py), use: () => TB.PAN3.cairn(0) },
      { x: 22, y: 3, cond: () => TB.flag("PAN_SAGA_ON") && !(S().panRubs || {})[1], draw: (px, py) => drawCairn(px, py), use: () => TB.PAN3.cairn(1) },
      { x: 33, y: 8, cond: () => TB.flag("PAN_SAGA_ON") && !(S().panRubs || {})[2], draw: (px, py, t) => { drawCairn(px, py); ctx.fillStyle = "#6a7a9a"; ctx.beginPath(); ctx.ellipse(px + 32, py + 50, 26, 12 + Math.sin(t * 2) * 2, 0, 0, 7); ctx.fill(); }, use: () => TB.PAN3.cairn(2) },
    ],
    npcs: [
      tr({ id: "su_leif", x: 13, y: 7, look: L.kid, dir: "up", trainer: { id: "su_leif", name: "SNOWBALL KID LEIF", sight: 2, team: () => [raw("Chainfang", 67), raw("Fenrisk", 68)],
        intro: ["Snowball fight! Wait, wrong game. Battle!"], winLines: ["Okay, NOW snowball fight."], prize: 1400 } }),
      tr({ id: "su_halvard", x: 22, y: 4, look: L.norse, dir: "down", trainer: { id: "su_halvard", name: "SKI-RUNNER HALVARD", sight: 2, team: () => [raw("Watchram", 67), raw("Chainfang", 67), raw("Ragnarow", 68)],
        intro: ["This cairn is MINE to guard! My grandmother's grandmother piled it! Battle for it!"], winLines: ["Fine. Take the rubbing. Put the stones back how you found them."], prize: 1450 } }),
    ],
  });
  const KB = {
    long: { x: 12, y: 1, w: 10, h: 7, roof: "#6a4a3a", wall: "#c8a878", label: "The Longhall" },
    inn: { x: 3, y: 14, w: 5, h: 4, roof: "#8a5a3a", wall: "#f0e8dc", label: "Healing Inn" },
    shop: { x: 9, y: 14, w: 5, h: 4, roof: "#3a6a9a", wall: "#eef2f6", label: "Ink Shop" },
    forge: { x: 24, y: 2, w: 6, h: 5, roof: "#3a3a3a", wall: "#a89a8a", label: "Rune Forge" },
    winter: { x: 26, y: 15, w: 5, h: 4, roof: "#c8d8e8", wall: "#f4f8fc", label: "Winter Shrine" },
  };
  function drawRune(px, py, t, i) {
    TB.rr(px + 8, py - 10, 48, 70, 8, "#9a9aa4", "#4a4a54", 3);
    const done = TB.flag("PAN_SAGA_DONE");
    ctx.strokeStyle = done ? "rgba(110,170,255," + (0.7 + 0.3 * Math.sin(t * 3 + i)) + ")" : "#ffffff"; ctx.lineWidth = 4;
    if (done) { ctx.beginPath(); ctx.moveTo(px + 24, py); ctx.lineTo(px + 24, py + 44); ctx.moveTo(px + 24, py + 10); ctx.lineTo(px + 40, py + (i % 2 ? 0 : 22)); ctx.stroke(); }
    else { ctx.fillStyle = "#ffffff"; ctx.fillRect(px + 14, py - 4, 36, 58); }
  }
  const IRON = [[5, 21], [17, 22], [31, 21]];
  (function () {
    const W = 34, H = 24;
    const g = G(W, H, "x");
    rect(g, 1, 1, W - 2, H - 2, ".");
    rect(g, 1, 11, W - 1, 12, "="); rect(g, 16, 8, 17, 10, "=");
    rect(g, 2, 3, 10, 3, "|"); // the Saga Wall
    rect(g, 1, 19, 32, 22, '"'); // the snowfields
    for (const [x, y] of [[2, 6], [9, 7], [23, 9], [31, 6], [20, 16], [13, 20], [25, 21], [2, 17]]) put(g, x, y, "#");
    put(g, 31, 9, "|"); // the gate shrine
    [[11, 9], [22, 13], [3, 12 - 3]].forEach(([x, y]) => put(g, x, y, "L"));
    put(g, 30, 13, "n");
    TB.MAPS.pan_skald = Object.assign({}, SKY, {
      name: "Skaldhall", tiles: strs(g), grass: "#eef2f6", grass2: "#e2e8ee", path: "#c8b89a", tall: "#c8d8e8",
      encounters: { rate: 0.11, table: [["Gleipup", 66, 68, 4], ["Chainfang", 67, 68, 3], ["Gjallamb", 66, 67, 2], ["Ambkit", 66, 67, 2], ["Hushcyg", 66, 68, 2], ["Fenrisk", 68, 68, 1]] },
      buildings: [door(KB.long, "sk_long", { x: 7, y: 10 }), door(KB.inn, "sk_inn"), door(KB.shop, "sk_shop"), door(KB.forge, "sk_forge"), door(KB.winter, "sk_winter")],
      signs: [{ x: 30, y: 13, text: ["SKALDHALL. The Longhall, the Saga Wall, the Rune Forge and the Winter Shrine.", "EAST: the Span of Runes, back to Concordia. Mind the ice. Mind Bjorn. He's loud."] }],
      warps: [{ x: W - 1, y: 11, to: "span_runes", tx: 1, ty: 5, dir: "right" }, { x: W - 1, y: 12, to: "span_runes", tx: 1, ty: 6, dir: "right" }],
      objects: [
        shrineObj(31, 9, "skald"),
        ...[4, 6, 8].map((x, i) => ({ x, y: 3, draw: (px, py, t) => drawRune(px, py, t, i), use: () => TB.PAN3.sagaWall() })),
        ...IRON.map(([x, y], i) => ({ x, y, cond: () => TB.flag("PAN_FORGE_ON") && !(S().panIron || {})[i], draw: (px, py, t) => { ctx.fillStyle = "#4a4a6a"; ctx.beginPath(); ctx.arc(px + 32, py + 38, 12, 0, 7); ctx.fill(); ctx.fillStyle = "rgba(160,200,255," + (0.5 + 0.4 * Math.sin(t * 5 + i)) + ")"; ctx.beginPath(); ctx.arc(px + 28, py + 34, 4, 0, 7); ctx.fill(); }, use: () => TB.PAN3.iron(i) })),
      ],
      npcs: [
        { id: "sk_ulf", x: 7, y: 5, look: L.norse, dir: "up", talk: async () => { await say("RUNE-CARVER ULF", "I carve names on the Saga Wall. Carved one for my cat. She was not impressed."); if (!TB.flag("PAN_SAGA_DONE")) await say("RUNE-CARVER ULF", "The last three stones went white. Three nights ago. I didn't even hear it happen. Snow is quiet. Erasers are quieter."); } },
        { id: "sk_freya", x: 19, y: 10, look: L.kid, dir: "down", talk: async () => { await say("KID FREYA", "I'm going to be a skald like Bjorn! I'm practicing being loud. HELLO!"); } },
        { id: "sk_erik", x: 14, y: 13, look: L.kid, dir: "up", talk: async () => { await say("KID ERIK", "My Gleipup chewed through its ribbon again. It's a tradition. A very chewy tradition."); } },
        { id: "sk_halla", x: 24, y: 10, look: L.norse, dir: "left", talk: async () => { await say("GOSSIP HALLA", TB.flag("PAN_HAMMER") ? "Ingrid's hammer HUMS now. She hums back at it. They're very happy together." : "Ingrid's forge goes TONK, TONK, TONK all day. Not a nice tonk. A sad tonk."); } },
        { id: "sk_torvald", x: 10, y: 21, look: L.fisher, dir: "up", talk: async () => { await say("FISHERMAN TORVALD", "I fish through the ice. I've caught three fish and one boot. The boot fit!"); } },
        tr({ id: "sk_gudrun", x: 27, y: 13, look: L.norse, dir: "left", trainer: { id: "sk_gudrun", name: "SHIELD-BEARER GUDRUN", sight: 3, team: () => [raw("Fenrisk", 68), raw("Amberlynx", 68)],
          intro: ["Raise your shield! You don't have a shield? Raise your Echo!"], winLines: ["Good fight! Let's have soup."], prize: 1450 } }),
        tr({ id: "sk_bragi", x: 15, y: 16, look: L.norse, dir: "left", trainer: { id: "sk_bragi", name: "WANDERING SKALD BRAGI", sight: 3, team: () => [raw("Songswan", 68), raw("Watchram", 68), raw("Chainfang", 68)],
          intro: ["A verse for our battle! 'There once was a traveler from far...' I'll finish it after."], winLines: ["'...who lost, and went back to the bar.' No. Wait. Soup. 'Back to the soup.' Hm."], prize: 1450 } }),
      ],
      onEnter: async () => {
        TB.banner("Skaldhall");
        if (!TB.flag("PAN_SKALD_SEEN")) { TB.setFlag("PAN_SKALD_SEEN"); await say("(Snow on the roofs, smoke from every chimney, and a long wooden hall with dragon-heads carved on its beams. Somewhere inside, someone is crying very loudly into a beard.)"); }
      },
    });
  })();
  const kx = (b) => out(b, "pan_skald");
  inn("sk_inn", "Skaldhall Healing Inn", L.nurse, "INNKEEPER GUNNHILD", ["Warm milk, fur blankets, and a fire. Your Echoes will snore like bears."], kx(KB.inn), "inn");
  inn("sk_shop", "Skaldhall Ink Shop", L.shop, "CLERK ROLF", ["Ichor Ink and Bright Feathers! The wolves like the shiny ones. Everybody likes the shiny ones."], kx(KB.shop), "shop",
    ["ichorink", "fineink", "brightfeather", "honeycomb", "flatbread", "tonic"]);
  room("sk_forge", { name: "Rune Forge", w: 11, h: 8, exit: kx(KB.forge), floor: "#9a8a7a", floor2: "#8a7a6a", carpet: "#3a3a3a",
    build: (g) => { rect(g, 1, 1, 3, 1, "K"); put(g, 7, 1, "O"); put(g, 8, 1, "O"); rect(g, 4, 3, 6, 3, "T"); },
    extra: { npcs: [{ id: "sk_ingrid", x: 5, y: 2, look: L.smith, dir: "down", talk: () => TB.PAN3.ingrid() }] } });
  room("sk_winter", { name: "Winter Shrine", exit: kx(KB.winter), floor: "#eef4fa", carpet: "#9ab8d8",
    build: (g) => { put(g, 5, 1, "|"); rect(g, 1, 1, 2, 1, "K"); rect(g, 8, 1, 9, 1, "K"); },
    extra: { npcs: [{ id: "sk_sigrun_w", x: 4, y: 3, look: L.elder, dir: "down", talk: async () => { await say("WEATHERWIFE SIGRUN", "Wind from the north, cocoa from the kitchen. That's the forecast."); await say("WEATHERWIFE SIGRUN", "A Chainfang grows here only in a blizzard. A Gleipup's ribbon is a chain from the old wolf tale. The softest chain that ever held anything."); } }] } });
  const RUNES = ["su_leif", "su_halvard"], LONG = ["lh_astrid", "lh_olaf", "lh_sigrun"];
  gauntRoom("sk_long", { name: "The Longhall", exit: kx(KB.long), floor: "#c8a878", floor2: "#b8986a", wall: "#6a4a3a", carpet: "#8a3a2a",
    build: (g) => { put(g, 6, 7, "F"); put(g, 6, 5, "F"); put(g, 6, 3, "F"); rect(g, 1, 1, 2, 1, "K"); rect(g, 12, 1, 13, 1, "K"); },
    extra: {
      npcs: [
        { id: "lh_herald", x: 7, y: 8, look: L.norse, dir: "down", cond: () => !TB.PAN3.bjornReady() && !TB.flag("PAN_SEAL_3"), talk: () => TB.PAN3.herald("THANE'S HERALD", TB.PAN3.runeList()) },
        blocker({ id: "lh_astrid", x: 7, y: 8, look: L.norse, dir: "down", cond: () => TB.PAN3.bjornReady() || TB.flag("PAN_SEAL_3"), trainer: { id: "lh_astrid", name: "SHIELD-MAIDEN ASTRID", sight: 2, team: () => [raw("Chainfang", 70), raw("Fenrisk", 70)],
          intro: ["The benches of the Longhall! Every challenger walks them. Every challenger meets my shield first!"], winLines: ["Good fight! Soup after. Everyone gets soup."], prize: 1500, after: ["Runesmith Olaf is next. He carves runes into everything. Even his Echoes' collars."] } }, -1, -1),
        blocker({ id: "lh_olaf", x: 7, y: 6, look: L.smith, dir: "down", cond: () => TB.PAN3.bjornReady() || TB.flag("PAN_SEAL_3"), trainer: { id: "lh_olaf", name: "RUNESMITH OLAF", sight: 2, team: () => [raw("Gjallamb", 70), raw("Watchram", 70), raw("Thundram", 71)],
          intro: ["Rune for 'strength'! Rune for 'speed'! Rune for 'please don't beat me'! Let's go!"], winLines: ["The last rune didn't work. It never does."], prize: 1550, after: ["Saga-Keeper Sigrun keeps the last bench. She knows every saga. Don't ask her for one unless you have all night."] } }, -1, -1),
        blocker({ id: "lh_sigrun", x: 7, y: 4, look: L.elder, dir: "down", cond: () => TB.PAN3.bjornReady() || TB.flag("PAN_SEAL_3"), trainer: { id: "lh_sigrun", name: "SAGA-KEEPER SIGRUN", sight: 2, team: () => [raw("Amberlynx", 70), raw("Songswan", 71), raw("Ragnarow", 71)],
          intro: ["Every saga has a battle in the middle. This is the middle of yours."], winLines: ["And a good middle it was. Go on. The ending is Bjorn's to sing."], prize: 1600, after: ["Go on. Bring earmuffs."] } }, -1, -1),
        { id: "lh_bjorn", x: 7, y: 2, look: L.bjorn, dir: "down", talk: () => TB.PAN3.bjorn() },
      ],
      objects: [{ x: 10, y: 2, draw: (px, py, t) => { ctx.fillStyle = "#3a2a1a"; ctx.fillRect(px + 8, py + 30, 48, 24); for (let k = 0; k < 3; k++) { ctx.fillStyle = ["#f2c232", "#e8602a", "#d8343a"][k]; ctx.beginPath(); ctx.ellipse(px + 32, py + 26 - k * 8, 18 - k * 5, 14 - k * 3 + Math.sin(t * 8 + k) * 2, 0, 0, 7); ctx.fill(); } }, use: async () => { await say("(The fire pit. Warm. Smells like pine and flatbread.)"); } }],
      onEnter: async () => {
        TB.banner("The Longhall");
        if (TB.flag("PAN_SEAL_1") && !TB.flag("PAN_SAGA_ON")) await TB.PAN3.bjornIntro();
      },
    } });

  // ======================================================================
  //  THE SPAN OF OAKS and GLENMORROW (Celtic district)
  // ======================================================================
  TB.PAN_SPAN("span_oaks", {
    name: "Span of Oaks", west: { map: "pan_concordia", x: 38, y: 17 }, east: { map: "pan_glen", x: 1, y: 10 },
    grass: [[5, 11, false], [16, 22, true], [28, 34, false]], trees: [[13, 3], [25, 8], [36, 3]],
    encounters: { rate: 0.12, table: [["Fawnling", 66, 67, 4], ["Antlerkin", 66, 68, 3], ["Dormkin", 66, 67, 2], ["Imbolamb", 66, 67, 2], ["Woolsprout", 67, 68, 1]] },
    extra: { grass: "#e6f0d8", grass2: "#d8e6c8", tall: "#7ab85a" },
    npcs: [
      tr({ id: "so_fergus", x: 14, y: 7, look: L.harper, dir: "up", trainer: { id: "so_fergus", name: "BARD FERGUS", sight: 2, team: () => [raw("Grovestag", 68), raw("Songswan", 68)],
        intro: ["A song for our battle! (strum) That's all I've got so far."], winLines: ["A sad song, then. A short one."], prize: 1450 } }),
      tr({ id: "so_niamh", x: 27, y: 4, look: L.farmer, dir: "down", trainer: { id: "so_niamh", name: "BEEKEEPER NIAMH", sight: 2, team: () => [raw("Wildking", 68), raw("Jadehare", 68)],
        intro: ["Mind the bees. Mind the battle. Mind your manners!"], winLines: ["The bees are disappointed. Not in you. In me."], prize: 1450, after: ["Honey for the shrines! The bees work hard, so be grateful when you use it."],
        onWin: async () => { if (!TB.flag("PAN_NIAMH_HONEY")) { TB.setFlag("PAN_NIAMH_HONEY"); TB.give("honeycomb", 4); await notice("Beekeeper Niamh gives you 4 Honeycombs!"); } } } }),
    ],
  });
  (function () {
    const W = 30, H = 22;
    const g = G(W, H, "x");
    rect(g, 1, 1, W - 2, H - 2, ".");
    rect(g, 0, 10, 20, 11, "="); rect(g, 14, 4, 15, 9, "=");
    rect(g, 13, 2, 16, 3, "|"); // the Sacred Oak's trunk
    [[4, 14], [8, 14], [3, 17], [9, 17], [6, 19]].forEach(([x, y]) => put(g, x, y, "L")); // the Standing Stones
    put(g, 6, 16, "|"); // the stone shrine
    rect(g, 20, 13, 28, 19, '"'); rect(g, 22, 2, 28, 7, '"'); rect(g, 1, 1, 8, 5, '"');
    for (const [x, y] of [[21, 14], [26, 17], [24, 3], [28, 6], [3, 2], [18, 17], [12, 19]]) put(g, x, y, "#");
    put(g, 3, 9, "n");
    TB.MAPS.pan_glen = Object.assign({}, SKY, {
      name: "Glenmorrow", tiles: strs(g), grass: "#e2eed2", grass2: "#d4e4c2", path: "#d8c8a0", tall: "#6aa848",
      encounters: { rate: 0.11, table: [["Fawnling", 66, 68, 4], ["Antlerkin", 67, 68, 3], ["Imbolamb", 66, 67, 2], ["Fatecaw", 66, 67, 2], ["Cauldcub", 66, 67, 2], ["Dormkin", 66, 67, 1]] },
      buildings: [door({ x: 3, y: 6, w: 5, h: 4, roof: "#3a7a4a", wall: "#f4f0e0", label: "Healing Inn" }, "gl_inn"), door({ x: 21, y: 8, w: 5, h: 4, roof: "#8a6a3a", wall: "#f4ecd8", label: "Harper's Cottage" }, "gl_harp"),
        door({ x: 9, y: 13, w: 5, h: 4, roof: "#5a7a3a", wall: "#f0ece0", label: "General Store" }, "gl_shop")],
      signs: [{ x: 3, y: 9, text: ["GLENMORROW. The Sacred Oak, the Standing Stones, the Harper's Cottage.", "WEST: the Span of Oaks, back to Concordia. Mind the mist. It's thick as porridge."] }],
      warps: [{ x: 0, y: 10, to: "span_oaks", tx: 38, ty: 5, dir: "left" }, { x: 0, y: 11, to: "span_oaks", tx: 38, ty: 6, dir: "left" }],
      objects: [
        { x: 14, y: 2, draw: (px, py, t) => { ctx.fillStyle = "#6a4a2a"; ctx.fillRect(px - 10, py - 10, 2 * T + 20, 2 * T); ctx.fillStyle = "#3a7a3a"; ctx.beginPath(); ctx.arc(px + T, py - 60, 150 + Math.sin(t) * 3, 0, 7); ctx.fill(); ctx.fillStyle = "#5a9a4a"; ctx.beginPath(); ctx.arc(px + T - 40, py - 90, 80, 0, 7); ctx.fill(); },
          use: async () => { await say("(The Sacred Oak. Its trunk is wider than a house. Rowan says it is a thousand years old. Its leaves whisper even when there is no wind.)"); if (!TB.flag("PAN_SHARD")) await say("(Somebody has rubbed a blank white patch into its bark, where a name was carved.)"); } },
        shrineObj(6, 16, "glen"),
      ],
      npcs: [
        { id: "gl_rowan", x: 16, y: 5, look: L.elder, dir: "down", talk: async () => { await say("OAK-KEEPER ROWAN", "The Oak's had a good century. Ask it how it's doing. It won't answer. Still polite to ask."); await say("OAK-KEEPER ROWAN", "An Antlerkin that levels up right here under the Oak, at dawn, grows into a Grovestag. The Oak likes stags. They tidy the acorns."); } },
        { id: "gl_dougal", x: 11, y: 8, look: L.farmer, dir: "down", talk: async () => { await say("SHEPHERD DOUGAL", "Mist's thick today. Thick as porridge. Glenmorrow loves porridge."); } },
        { id: "gl_ciara", x: 18, y: 12, look: L.kid, dir: "left", talk: async () => { await say("KID CIARA", "I found a four-leaf clover! Then a five-leaf one. I think I need to sit down."); } },
        { id: "gl_rory", x: 8, y: 8, look: L.kid, dir: "right", talk: async () => { await say("KID RORY", "Rowan says the oak is a thousand years old. I'm eight. I'm catching up!"); } },
        { id: "gl_maeve", x: 24, y: 12, look: L.celt, dir: "up", talk: async () => { await say("GOSSIP MAEVE", "The harper's lost her dawn song, did you hear? She sits at her window every morning and just... hums the first bar."); } },
        tr({ id: "gl_cormac", x: 23, y: 15, look: L.celt, dir: "left", trainer: { id: "gl_cormac", name: "STONE-WALKER CORMAC", sight: 3, team: () => [raw("Antlerkin", 68), raw("Cauldrursa", 68), raw("Fordcrow", 69)],
          intro: ["I walk the stones every morning, sunwise. Today I walk into a battle!"], winLines: ["Widdershins. I walked it widdershins. That's why."], prize: 1450 } }),
      ],
      onEnter: async () => {
        TB.banner("Glenmorrow");
        if (!TB.flag("PAN_GLEN_SEEN")) { TB.setFlag("PAN_GLEN_SEEN"); await say("(Green hills, low stone walls, and a mist that sits on everything like a soft grey cat. Above it all, a single enormous oak.)"); }
      },
    });
  })();
  const gx = (x, y) => ({ x, y, map: "pan_glen" });
  inn("gl_inn", "Glenmorrow Healing Inn", L.nurse, "INNKEEPER BRIGID", ["Hearth's lit, kettle's on, and the beds are soft. Off you go to sleep."], gx(5, 10), "inn");
  inn("gl_shop", "Glenmorrow General Store", L.shop, "SHOPKEEPER FIONN", ["Honeycomb from Niamh's bees, Ichor Ink, and porridge oats. Mostly porridge oats."], gx(11, 17), "shop", ["ichorink", "fineink", "honeycomb", "olive", "tonic"]);
  room("gl_harp", { name: "Harper's Cottage", exit: gx(23, 12), floor: "#f0e6d0", carpet: "#3a8a4a",
    build: (g) => { rect(g, 1, 1, 3, 1, "K"); put(g, 8, 1, "B"); rect(g, 4, 3, 6, 3, "T"); },
    extra: { npcs: [{ id: "gl_aoife", x: 5, y: 2, look: L.harper, dir: "down", talk: async () => {
      await say("HARPER AOIFE", "Every dawn I play the Waking Song from my window. The stags come down from the hill to listen. The kettle boils right on the last note.");
      await say("HARPER AOIFE", TB.flag("PAN_SHARD") ? "And now I have it back. Every note. Come by at dawn some day. The tea's ready." : "Only... I've lost it. The whole song. I get to the first bar and then it's just... white. Like snow on a page.");
    } }] } });

  // ======================================================================
  //  THE SPAN OF PLUMES and FEATHERSTEP (Mesoamerican district)
  // ======================================================================
  function drawChime(px, py, t) {
    const y = py + 20 + Math.sin(t * 6) * 6;
    ctx.fillStyle = "#c8a040"; for (let k = 0; k < 3; k++) ctx.fillRect(px + 20 + k * 10, y, 5, 22 + k * 4);
    ctx.fillStyle = "#e8d0f0"; ctx.beginPath(); ctx.arc(px + 32, y + 40, 14, 0, 7); ctx.fill(); ctx.fillStyle = "#6a3a8a"; ctx.fillRect(px + 25, y + 36, 4, 4); ctx.fillRect(px + 35, y + 36, 4, 4);
  }
  TB.PAN_SPAN("span_plumes", {
    name: "Span of Plumes", west: { map: "pan_concordia", x: 33, y: 28 }, east: { map: "pan_feather", x: 1, y: 11 },
    grass: [[6, 12, false], [18, 24, true], [29, 35, false]], trees: [[15, 8], [27, 3]],
    encounters: { rate: 0.12, table: [["Spinnip", 66, 67, 4], ["Twisterdevil", 67, 68, 3], ["Hootlet", 66, 67, 2], ["Vahakit", 66, 67, 2], ["Hookpip", 66, 67, 2]] },
    objects: [[10, 7], [21, 3], [33, 8]].map(([x, y], i) => ({ x, y, cond: () => TB.flag("PAN_CHIMES_ON") && !(S().panChimes || {})[i], draw: (px, py, t) => drawChime(px, py, t), use: () => TB.PAN3.chime(i) })),
    npcs: [
      tr({ id: "sp_tlaloc", x: 15, y: 4, look: L.meso, dir: "down", trainer: { id: "sp_tlaloc", name: "FEATHER-MERCHANT TLALOC", sight: 2, team: () => [raw("Cyclonemaw", 68), raw("Aegowl", 68)],
        intro: ["Fine feathers! Finer battles! Pay with a win!"], winLines: ["Here, a feather. For free. Don't tell my mother."], prize: 1450 } }),
      tr({ id: "sp_yaotl", x: 28, y: 7, look: L.meso, dir: "up", trainer: { id: "sp_yaotl", name: "NIGHT-RUNNER YAOTL", sight: 2, team: () => [raw("Smokejag", 68), raw("Vesperpup", 68), raw("Sunpinion", 69)],
        intro: ["I run messages between the districts. Tonight's message: battle!"], winLines: ["Message received. Loud and clear."], prize: 1500 } }),
    ],
    extra: { triggers: [{ x: 20, y: 5, w: 1, h: 2, cond: () => TB.flag("PAN_SEAL_2") && !TB.flag("PAN_LEXA_SEEN"), run: () => TB.PAN3.lexa() }] },
  });
  { const m = TB.MAPS.span_plumes; for (const w of m.warps) if (w.to === "pan_concordia") { w.tx = w.y === 5 ? 33 : 34; w.ty = 28; w.dir = "up"; } }
  const FB = {
    inn: { x: 2, y: 7, w: 5, h: 4, roof: "#2ab0a0", wall: "#f4f0e0", label: "Healing Inn" },
    shop: { x: 8, y: 7, w: 5, h: 4, roof: "#e8402a", wall: "#fff4e8", label: "Ink Shop" },
    temple: { x: 13, y: 1, w: 8, h: 7, roof: "#c8b080", wall: "#e8d8b0", label: "The Wind Temple" },
    market: { x: 3, y: 14, w: 6, h: 4, roof: "#3aa848", wall: "#fff8e0", label: "Feather Market" },
    ball: { x: 11, y: 14, w: 7, h: 5, roof: "#a88a5a", wall: "#e8d8b0", label: "The Ballcourt" },
    sun: { x: 25, y: 2, w: 7, h: 7, roof: "#e8b040", wall: "#d8b878", label: "The Sun Pyramid" },
  };
  const FEATHERS = [[22, 13], [30, 16], [2, 20], [20, 21], [31, 21]];
  (function () {
    const W = 34, H = 24;
    const g = G(W, H, "x");
    rect(g, 1, 1, W - 2, H - 2, ".");
    rect(g, 0, 11, 32, 12, "="); rect(g, 16, 8, 17, 10, "="); rect(g, 28, 9, 29, 10, "=");
    rect(g, 1, 20, 32, 22, '"'); rect(g, 22, 14, 32, 18, '"'); // the maize terraces
    put(g, 21, 10, "|"); // the market shrine
    [[7, 13], [19, 13], [24, 10], [1, 6]].forEach(([x, y]) => put(g, x, y, "L"));
    for (const [x, y] of [[23, 15], [29, 18], [10, 21], [27, 21]]) put(g, x, y, "#");
    put(g, 3, 13, "n");
    TB.MAPS.pan_feather = Object.assign({}, SKY, {
      name: "Featherstep", tiles: strs(g), grass: "#f2ead2", grass2: "#e6dcc0", path: "#d8b880", tall: "#9ab84a",
      encounters: { rate: 0.11, table: [["Spinnip", 67, 68, 3], ["Hootlet", 67, 68, 3], ["Twindillo", 67, 68, 2], ["Obsicub", 67, 68, 2], ["Glowpheas", 67, 68, 2], ["Machetail", 67, 68, 1]] },
      buildings: [door(FB.inn, "fs_inn"), door(FB.shop, "fs_shop"), door(FB.temple, "fs_temple", { x: 7, y: 10 }), door(FB.market, "fs_market"), door(FB.ball, "fs_ball", { x: 6, y: 8 }), door(FB.sun, "fs_sun", { x: 6, y: 8 })],
      signs: [{ x: 3, y: 13, text: ["FEATHERSTEP. The Wind Temple, the Ballcourt, the Feather Market and the Sun Pyramid.", "WEST: the Span of Plumes, back to Concordia."] }],
      warps: [{ x: 0, y: 11, to: "span_plumes", tx: 38, ty: 5, dir: "left" }, { x: 0, y: 12, to: "span_plumes", tx: 38, ty: 6, dir: "left" }],
      objects: [
        shrineObj(21, 10, "feather"),
        ...FEATHERS.map(([x, y], i) => ({ x, y, cond: () => TB.flag("PAN_FEATHERS_ON") && !(S().panFeathers || {})[i], draw: (px, py, t) => { ctx.save(); ctx.translate(px + 32, py + 34); ctx.rotate(Math.sin(t * 2 + i) * 0.4); ctx.fillStyle = ["#2ab0a0", "#3aa848", "#e8402a", "#f2c232", "#3c6ef0"][i]; ctx.beginPath(); ctx.ellipse(0, 0, 6, 18, 0, 0, 7); ctx.fill(); ctx.restore(); }, use: () => TB.PAN3.feather(i) })),
        ...[[12, 13], [9, 19]].map(([x, y]) => ({ x, y, draw: (px, py, t) => { const up = TB.flag("PAN_WIND_BACK"); ctx.save(); ctx.translate(px + 32, py + (up ? -40 + Math.sin(t * 2) * 10 : 40)); ctx.rotate(up ? Math.sin(t) * 0.3 : 1.3); ctx.fillStyle = "#e8402a"; ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(16, 0); ctx.lineTo(0, 22); ctx.lineTo(-16, 0); ctx.fill(); ctx.restore(); } })),
      ],
      npcs: [
        { id: "fs_mateo", x: 25, y: 13, look: L.chef, dir: "left", talk: async () => { await say("CACAO SELLER DON MATEO", "Hot cacao, with a little chili and a lot of love! Careful, it's hot. And spicy. And amazing."); if (!TB.flag("PAN_CACAO")) { TB.setFlag("PAN_CACAO"); TB.give("hotcacao", 2); await notice("Got 2 Hot Cacaos!"); } } },
        { id: "fs_tonatiuh", x: 27, y: 13, look: L.kid, dir: "up", talk: async () => { await say("KID TONATIUH", "I climbed all the Sun Pyramid's steps! Then I had to climb down. Nobody told me about the down part."); } },
        { id: "fs_nayeli", x: 14, y: 13, look: L.kid, dir: "up", talk: async () => { await say("KID NAYELI", TB.flag("PAN_WIND_BACK") ? "My kite is a feathered serpent! It's very long! And it's FLYING!" : "My kite is a feathered serpent. It's very long. It's lying on the ground. It's still beautiful."); } },
        { id: "fs_paloma", x: 10, y: 13, look: L.meso, dir: "down", talk: async () => { await say("GOSSIP PALOMA", TB.flag("PAN_WIND_BACK") ? "An Echoweaver brought the wind back! Then Bjorn from Skaldhall sent a letter saying he did it. He didn't." : "No wind for a week! The kites just lie there. Kite Day is tomorrow. The children are being very brave about it."); } },
        { id: "fs_cuauh", x: 26, y: 19, look: L.farmer, dir: "left", talk: async () => { await say("TERRACE FARMER CUAUH", TB.flag("PAN_WIND_BACK") ? "The rain's coming back now the wind's here. My maize says thank you. It told me. In corn language." : "No wind, no clouds. No clouds, no rain. My maize is very thirsty and very dramatic about it."); } },
        tr({ id: "fs_itza", x: 1, y: 18, look: L.meso, dir: "right", trainer: { id: "fs_itza", name: "MOSAIC APPRENTICE IXCHEL", sight: 3, team: () => [raw("Glowpheas", 68), raw("Plumeblaze", 69)],
          intro: ["I'm learning the feather mosaic! One feather a day! It's going to take sixty years! Battle break?"], winLines: ["Back to feather number forty-one."], prize: 1450 } }),
      ],
      onEnter: async () => {
        TB.banner("Featherstep");
        if (!TB.flag("PAN_FEATHER_SEEN")) { TB.setFlag("PAN_FEATHER_SEEN"); await say("(A town of steps and terraces at the edge of a cliff. Bright feather banners hang perfectly still. Kites lie flat on the stones. There is no wind at all.)"); }
      },
    });
  })();
  const fx = (b) => out(b, "pan_feather");
  inn("fs_inn", "Featherstep Healing Inn", L.nurse, "INNKEEPER CITLA", ["Rest, traveler. The wind will sing you to sleep. When it comes back."], fx(FB.inn), "inn");
  inn("fs_shop", "Featherstep Ink Shop", L.shop, "CLERK ITZCOATL", ["Ichor Ink, Honeycomb for the owls, and kite string! Kite string is very popular today. Hopefully."], fx(FB.shop), "shop",
    ["ichorink", "fineink", "honeycomb", "brightfeather", "hotcacao", "tonic"]);
  room("fs_market", { name: "Feather Market", w: 13, h: 8, exit: fx(FB.market), floor: "#fff4dc", carpet: "#3aa848",
    build: (g) => { rect(g, 1, 3, 3, 3, "T"); rect(g, 9, 3, 11, 3, "T"); rect(g, 1, 1, 11, 1, "K"); },
    extra: { npcs: [{ id: "fs_tecuani", x: 6, y: 3, look: L.meso, dir: "down", talk: () => TB.PAN3.market() }] } });
  room("fs_ball", { name: "The Ballcourt", w: 13, h: 10, exit: fx(FB.ball), floor: "#e8d8b0", floor2: "#d8c8a0", wall: "#a88a5a", carpet: "#c8a040",
    build: (g) => { rect(g, 1, 1, 1, 7, "|"); rect(g, 11, 1, 11, 7, "|"); put(g, 1, 4, "O"); put(g, 11, 4, "O"); },
    extra: { npcs: [{ id: "fs_yaretzi", x: 6, y: 3, look: L.meso, dir: "down", talk: () => TB.PAN3.ballcourt() }] } });
  room("fs_sun", { name: "The Sun Pyramid", w: 13, h: 10, exit: fx(FB.sun), floor: "#f2e0b0", floor2: "#e2d0a0", wall: "#c89a50", carpet: "#e8b040",
    build: (g) => { rect(g, 3, 1, 9, 1, "|"); rect(g, 4, 2, 8, 2, "T"); },
    extra: { npcs: [{ id: "fs_xochitl", x: 6, y: 3, look: L.granny2 || L.elder, dir: "down", talk: () => (TB.PAN.xochitl ? TB.PAN.xochitl() : say("ABUELA XOCHITL", "Sit, mijo. These old steps have a story. The great feathered serpent brought wind, and learning, and maize. Come back when your heart has room for a long story.")) }] } });
  const PLUMES = ["sp_tlaloc", "sp_yaotl"], TEMPLE = ["wt_tochtli", "wt_xochi", "wt_ehecatl"];
  gauntRoom("fs_temple", { name: "The Wind Temple", exit: fx(FB.temple), floor: "#f2e6c8", floor2: "#e2d4b0", wall: "#b8a070", carpet: "#2ab0a0",
    build: (g) => { put(g, 6, 7, "F"); put(g, 6, 5, "F"); put(g, 6, 3, "F"); },
    extra: {
      npcs: [
        { id: "wt_herald", x: 7, y: 8, look: L.meso, dir: "down", cond: () => !TB.PAN3.itzelReady() && !TB.flag("PAN_SEAL_4"), talk: () => TB.PAN3.herald("TEMPLE GREETER", TB.PAN3.plumeList()) },
        blocker({ id: "wt_tochtli", x: 7, y: 8, look: L.meso, dir: "down", cond: () => TB.PAN3.itzelReady() || TB.flag("PAN_SEAL_4"), trainer: { id: "wt_tochtli", name: "BALLPLAYER TOCHTLI", sight: 2, team: () => [raw("Twindillo", 71), raw("Courtroll", 72)],
          intro: ["Hips only! No hands! That's the ballgame. Battles are easier. Let's go!"], winLines: ["Point to you. Game to you. Hips to nobody."], prize: 1550, after: ["Feather-Weaver Xochi is next. Her capes are beautiful. Her battles are not gentle."] } }, -1, -1),
        blocker({ id: "wt_xochi", x: 7, y: 6, look: L.meso, dir: "down", cond: () => TB.PAN3.itzelReady() || TB.flag("PAN_SEAL_4"), trainer: { id: "wt_xochi", name: "FEATHER-WEAVER XOCHI", sight: 2, team: () => [raw("Plumeblaze", 71), raw("Sunpinion", 72), raw("Vahakit", 72)],
          intro: ["Every feather in my cape is from a friend. Let's see if you're a friend."], winLines: ["A friend. A strong one. Go on up."], prize: 1600, after: ["Wind-Keeper Ehecatl holds the last step. He talks to the breeze. The breeze is shy."] } }, -1, -1),
        blocker({ id: "wt_ehecatl", x: 7, y: 4, look: L.meso, dir: "down", cond: () => TB.PAN3.itzelReady() || TB.flag("PAN_SEAL_4"), trainer: { id: "wt_ehecatl", name: "WIND-KEEPER EHECATL", sight: 2, team: () => [raw("Twisterdevil", 72), raw("Smokejag", 72), raw("Whirlspin", 73)],
          intro: ["The wind came back. Let's see if it likes you."], winLines: ["It likes you. Go on. Itzel is listening."], prize: 1650, after: ["Bend without breaking. That's the whole lesson."] } }, -1, -1),
        { id: "wt_itzel", x: 7, y: 2, look: L.itzel, dir: "down", talk: () => TB.PAN3.itzel() },
      ],
      onEnter: async () => {
        TB.banner("The Wind Temple");
        if (TB.flag("PAN_SEAL_2") && !TB.flag("PAN_CHIMES_ON")) await TB.PAN3.itzelIntro();
      },
    } });

  // ======================================================================
  //  the story: Bjorn, Itzel, Lexa
  // ======================================================================
  const bjorn = (t) => say("SKALD BJORN", t), itzel = (t) => say("PRIESTESS ITZEL", t);
  TB.PAN3 = {
    async herald(who, list) {
      await say(who, "The Master battles only those who have done these:");
      for (const c of list) await say((K.done(c) ? "✓ " : "○ ") + c.name + ": " + c.how + " (" + Math.min(c.now, c.need) + "/" + c.need + ")");
      await say("(Check it any time: Menu > Journal.)");
    },
    // ---------- Skald Bjorn ----------
    async bjornIntro() {
      TB.setFlag("PAN_SAGA_ON");
      await TB.moment("SP-PAN-11");
      await say("(A long wooden hall with a fire pit. Shields on the walls. A huge bearded man sits with a harp, not playing it. A Gleipup sleeps on his boot.)");
      TB.moment(null);
      await bjorn("HAIL, TRAVELER! Sit! Warm yourself! Have some flatbread! Have two!");
      TB.give("flatbread", 2);
      await bjorn("I am Bjorn, Skald of Skaldhall! A skald is a teller of sagas. The biggest voice in the north!");
      await bjorn("Tonight I would sing you a saga. The Saga of the Wolf Who Got Back Up.");
      await bjorn("But I cannot. For I have forgotten how it ENDS!");
      await say("(He sobs into his beard. Dramatically. The Gleipup pats his boot.)");
      await bjorn("The ending was carved on the Saga Wall. Every skald reads it before the winter song.");
      await bjorn("Then three nights ago... pfft. The last three rune stones went blank. White as new snow.");
      await bjorn("A saga without an ending is like a cup of cocoa with no bottom! It just goes on, and you get wet!");
      const c = await choose(["Can the runes be found?", "Make up a new ending?"]);
      await bjorn(c === 0 ? "Every carving leaves a rubbing! The old skalds kept copies on the Span." : "HA! Bold! Maybe, one day. But first, let me remember the old one.");
      await bjorn("My apprentices hid rune rubbings in three cairns along the Span of Runes. Bring them back! Press them to the Saga Wall!");
      await bjorn("And Ingrid at the Rune Forge has a problem too. Her hammer goes TONK. A hammer should go HUMMMM. Help her, and the Longhall will sing your name.");
      TB.save();
    },
    async cairn(i) {
      const f = (S().panRubs = S().panRubs || {});
      if (f[i]) return;
      if (i === 1 && !beat("su_halvard")) { const n = TB.MAPS.span_runes.npcs.find((x) => x.id === "su_halvard"); const r = await TB.trainerChallenge(n, false); if (r !== "win") return; }
      if (i === 2) {
        await say("(A big wild Chainfang is curled up asleep on top of this cairn, snoring little clouds of frost.)");
        const opts = (S().bag.brightfeather > 0 ? ["Offer a Bright Feather"] : []).concat(["Wake it up (battle)", "Leave it be"]);
        const p = await choose(opts, "The sleeping Chainfang...");
        const pick = opts[p];
        if (pick === "Offer a Bright Feather") { S().bag.brightfeather--; await say("(You lay a Bright Feather by its nose. It sniffs, opens one eye, takes the feather, and rolls politely off the cairn.)"); }
        else if (pick === "Wake it up (battle)") { const r = await TB.battle({ wild: raw("Chainfang", 68), bg: "sky" }); if (r === "lose") { await TB.whiteout(); return; } if (r === "run") return; }
        else return;
      }
      f[i] = true;
      await say(["(Under the top stone of the cairn: a rune rubbing, charcoal on birch paper!)", "(Inside the cairn, wrapped in oilcloth: the second rune rubbing!)", "(Where the Chainfang slept: the third rune rubbing, a little frosty.)"][i]);
      await notice("Rune rubbings: " + Object.keys(f).length + " of 3");
    },
    async sagaWall() {
      if (TB.flag("PAN_SAGA_DONE")) { await say("(The Saga Wall. The last three stones glow a soft blue: the end of the Wolf Who Got Back Up.)"); return; }
      const n = Object.keys(S().panRubs || {}).length;
      if (!TB.flag("PAN_SAGA_ON") || n < 3) { await say("(The Saga Wall. Hundreds of carved runes, and at the end, three stones rubbed blank and white." + (TB.flag("PAN_SAGA_ON") ? " Rubbings found: " + n + " of 3." : "") + ")"); return; }
      TB.setFlag("PAN_SAGA_DONE");
      await say("(You press the rubbings to the blank stones. One by one, the runes glow blue. Bjorn comes running out of the Longhall in his socks.)");
      await bjorn("Yes. YES! Here it is. Listen!");
      await bjorn("'The wolf was bound, and bound again. Three times the chain held fast.'");
      await bjorn("'But each time he rose, his heart grew strong. And the fourth time, the chain broke.'");
      await bjorn("That is how the old saga ends. Not with anger. With getting back up.");
      await say("(He wipes his eyes.)");
      await bjorn("Now I can sing again! But a skald must test the listener. You want my Seal? Come to the Longhall, and earn it in song!");
      await bjorn("By which I mean battle. Skalds call everything a song. Breakfast is a song.");
    },
    async ingrid() {
      if (TB.flag("PAN_HAMMER")) { await say("SMITH INGRID", "Hammers humming all day now. Tonk is banned in this forge."); return; }
      if (!TB.flag("PAN_FORGE_ON")) {
        TB.setFlag("PAN_FORGE_ON");
        await say("SMITH INGRID", "(TONK.) Hear that? (TONK.) A good hammer HUMS. Mine tonks. Somebody rubbed the rune off its handle. Now it's just a hammer.");
        await say("SMITH INGRID", "I can forge a new head, but I need star-iron. It falls in the snowfields south of town. Little black stones that glitter blue.");
        await say("SMITH INGRID", "Bring me three. And watch out for the wolves. They like the shiny ones too.");
        return;
      }
      const n = Object.keys(S().panIron || {}).length;
      if (n < 3) { await say("SMITH INGRID", "Star-iron: " + n + " of 3. The snowfields, south of town. (TONK.)"); return; }
      TB.setFlag("PAN_HAMMER"); TB.give("stormhammer", 1); TB.give("brightfeather", 3);
      await say("(Ingrid forges all night. In the morning she holds up a new hammer, and it hums. A low, happy, thundery hum.)");
      await say("SMITH INGRID", "Listen to that. HUMMMMM. I made two, of course. One for me, and one for the Echoweaver who brought the iron.");
      await notice("Got the Storm Hammer and 3 Bright Feathers!");
      await say("SMITH INGRID", "Give it to a Thundram and it'll grow into a Stormhorn. The thunder-goats love a humming hammer.");
    },
    async iron(i) {
      const f = (S().panIron = S().panIron || {});
      if (f[i]) return;
      f[i] = true;
      await say("(A little black stone in the snow, glittering blue. Star-iron!)");
      await notice("Star-iron: " + Object.keys(f).length + " of 3");
    },
    runeList() {
      return [
        { name: "Restore the Saga Wall", how: "Find 3 rune rubbings in the cairns on the Span of Runes, then press them to the Wall", now: TB.flag("PAN_SAGA_DONE") ? 3 : Math.min(2, Object.keys(S().panRubs || {}).length), need: 3 },
        { name: "The Rune Forge", how: "Bring Smith Ingrid 3 star-iron from the snowfields", now: TB.flag("PAN_HAMMER") ? 1 : 0, need: 1 },
        { name: "Span of Runes trainers", how: "Snowball Kid Leif and Ski-Runner Halvard", now: RUNES.filter(beat).length, need: 2 },
      ];
    },
    bjornReady() { return TB.flag("PAN_SAGA_ON") && TB.PAN3.runeList().every(K.done); },
    async bjorn() {
      if (TB.flag("PAN_SEAL_3")) { await bjorn("Every night now, I sing the ending! HA! Sometimes twice. The neighbors are thrilled. I think."); return; }
      if (!TB.flag("PAN_SAGA_ON")) return this.bjornIntro();
      if (!this.bjornReady() || LONG.some((id) => !beat(id))) { await bjorn(TB.flag("PAN_SAGA_DONE") ? "My benches first! Every challenger walks the benches. It's tradition. I made it up last year." : "The rubbings, friend! Three cairns on the Span of Runes! And help Ingrid with her TONKING."); return; }
      const p = await choose(["Sing it, Bjorn!", "After breakfast."], "Battle Skald Bjorn for the Rune Seal?");
      if (p !== 0) { await bjorn("Wise! The song of breakfast cannot be rushed."); return; }
      await bjorn("HAAAAAIL! (He strums one very loud chord.)");
      const snorri = raw("Ragnarow", 74); snorri.nick = "Snorri";
      const team = [raw("Stormhorn", 72), raw("Fenrisk", 72), raw("Raikram", 73), raw("Ragnarow", 73), snorri];
      const r = await TB.battle({ bg: "sky", trainer: { name: "SKALD BJORN", look: L.bjorn, team, lastLine: "Snorri! Get back up! It's in the saga!",
        winLines: ["A GLORIOUS DEFEAT! The skalds will sing of it! Mostly me. Loudly."], loseLines: ["Get back up, little wolf! It's in the saga! Come again!"], prize: 7000 } });
      if (r !== "win") { if (r === "lose") await K.lose("pan_bjorn", team, "Skald Bjorn"); return; }
      TB.setFlag("PAN_SEAL_3"); S().seals = (S().seals || 0) + 1;
      await TB.moment("SP-PAN-12", "flash");
      await notice("Got the Rune Seal!");
      TB.moment(null);
      await bjorn("The Rune Seal. Carved by my own hand. The rune for 'journey.' Or 'pancake.' Same rune.");
      await bjorn("It lets your Echoes Climb the ice ledges. Already climbing? Then 500 coins! Buy flatbread. Buy two!");
      await bjorn("And bright feathers. The wolves will love you.");
      S().coins += 500; TB.give("brightfeather", 5);
      await notice("Got 5 Bright Feathers!");
      await bjorn("Those Redactor fools blanked my wall, and they blanked the Saga Wall's oldest names too.");
      await bjorn("Someone wants the north to forget its songs. Well. The north is very, very loud.");
      TB.save();
    },
    // ---------- Priestess Itzel ----------
    async itzelIntro() {
      TB.setFlag("PAN_CHIMES_ON");
      await TB.moment("SP-PAN-13");
      await say("(A stepped temple at the cliff edge, wide open to the sky. Kites lie limp on the stones. A young woman in a feather cape sits very still, listening.)");
      TB.moment(null);
      await itzel("Shh. Listen with me, please.");
      await say("(Silence. No wind at all.)");
      await itzel("Do you hear it? Neither do I. That is the problem.");
      await itzel("I am Itzel, keeper of the Wind Temple. In Featherstep, we say the wind sweeps the road for the rain.");
      await itzel("Without wind, no clouds come. Without clouds, no rain for the maize terraces.");
      await itzel("And tomorrow is the Kite Day. The children have been building kites for a month.");
      await itzel("I used to think the wind was something I kept. Now I wonder if it was something I borrowed.");
      const c = await choose(["Where did it go?", "Can I help?"]);
      await itzel(c === 0 ? "Three wind chimes hang on the Span of Plumes. All three have gone silent." : "You already are. You came up all those steps. Sit. Breathe. Then go.");
      await itzel("The chimes call the wind to the temple. Without them it wanders off and naps somewhere.");
      await itzel("I think the Spinnip took them. The little wind Echoes that blow in from other Realms.");
      await itzel("They are not bad. They just love shiny, jingly things. Like my nephew. Offer one honey and it will let go.");
      TB.setFlag("PAN_FEATHERS_ON");
      await say("TEMPLE GREETER", "(at the door) And the Feather Market lost five feathers when the wind died! They just dropped, all over town. And the Ballcourt wants a match. Busy week.");
      TB.save();
    },
    async chime(i) {
      const f = (S().panChimes = S().panChimes || {});
      if (f[i]) return;
      await say("(A wild Spinnip spins in place, hugging a silver wind chime. It sees you and zips back and forth. Fwip-fwip-fwip!)");
      const opts = (S().bag.honeycomb > 0 ? ["Offer a Honeycomb"] : []).concat(["Battle it", "Leave it"]);
      const p = await choose(opts, "The Spinnip with the chime...");
      const pick = opts[p];
      if (pick === "Offer a Honeycomb") { S().bag.honeycomb--; await say("SPINNIP", "Fwip-fwip-fwip!"); await say("(It spins in a circle, grabs the honeycomb, drops the chime and spins away.)"); }
      else if (pick === "Battle it") { const r = await TB.battle({ wild: raw("Spinnip", 68), bg: "sky" }); if (r === "lose") { await TB.whiteout(); return; } if (r === "run") return; await say("(The chime drops with a little silver jingle.)"); }
      else return;
      f[i] = true;
      await notice("Wind chimes: " + Object.keys(f).length + " of 3");
    },
    async feather(i) {
      const f = (S().panFeathers = S().panFeathers || {});
      if (f[i]) return;
      f[i] = true;
      await say("(A long bright feather, lying flat where the wind dropped it.)");
      await notice("Lost feathers: " + Object.keys(f).length + " of 5");
    },
    async market() {
      const n = Object.keys(S().panFeathers || {}).length;
      if (!TB.flag("PAN_FEATHERS_ON")) { await say("FEATHER-SELLER TECUANI", "Feathers! Green from the quetzal, red from the macaw, blue from the jay! All shed naturally. Nobody plucks a friend."); return; }
      if (n < 5) { await say("FEATHER-SELLER TECUANI", "When the wind stopped, five of my best feathers just... fell out of the air. All over town. Lost feathers found: " + n + " of 5."); return; }
      if (!TB.flag("PAN_FEATHERS_DONE")) {
        TB.setFlag("PAN_FEATHERS_DONE"); TB.give("brightfeather", 3); S().coins += 2000;
        await say("FEATHER-SELLER TECUANI", "All five! Green, red, blue, yellow and the teal one I was saving for Abuela's mosaic. Thank you! Here, payment. In feathers, and in coins. Mostly feathers.");
        await notice("Got 3 Bright Feathers and 2,000 coins!");
        return;
      }
      await say("FEATHER-SELLER TECUANI", "Business is booming! Well, breezing. The wind's back, and everybody wants a feather for their kite.");
    },
    async ballcourt() {
      if (TB.flag("PAN_BALL_WON")) { await say("COACH YARETZI", "Kite Day's coming up! Hip-ball practice in the morning, kites in the afternoon."); return; }
      await say("COACH YARETZI", "The Ballcourt! In the old game, you keep a heavy rubber ball in the air with your hips. Only hips! It's very hard. Very loud.");
      await say("COACH YARETZI", "For visitors, we play it with Echoes. A match! Two Echoes a side. Keep it up, keep it fair!");
      const p = await choose(["Play a match!", "Not now."]);
      if (p !== 0) { await say("COACH YARETZI", "The court's always open. Hips ready when you are."); return; }
      const team = [raw("Courtroll", 69), raw("Twindillo", 69), raw("Sunarmadil", 70)];
      const r = await TB.battle({ bg: "sky", trainer: { name: "COACH YARETZI", look: L.meso, team, winLines: ["POINT! GAME! MATCH! You're a natural! Did you use your hips? You used your hips."], loseLines: ["Out of bounds! Rest up and come back. The ball's not going anywhere. Well. It's going everywhere."], prize: 1800 } });
      if (r === "win") { TB.setFlag("PAN_BALL_WON"); await notice("Ballcourt match won!"); }
      else if (r === "lose") await TB.whiteout();
    },
    plumeList() {
      return [
        { name: "Bring the wind back", how: "Get 3 wind chimes back from the Spinnip on the Span of Plumes (Honeycomb helps), then see Itzel", now: TB.flag("PAN_WIND_BACK") ? 3 : Math.min(2, Object.keys(S().panChimes || {}).length), need: 3 },
        { name: "Win a Ballcourt match", how: "Coach Yaretzi, at the Ballcourt", now: TB.flag("PAN_BALL_WON") ? 1 : 0, need: 1 },
        { name: "Return the lost feathers", how: "Find 5 feathers around Featherstep for the Feather Market", now: Object.keys(S().panFeathers || {}).length, need: 5 },
        { name: "Span of Plumes trainers", how: "Feather-Merchant Tlaloc and Night-Runner Yaotl", now: PLUMES.filter(beat).length, need: 2 },
      ];
    },
    itzelReady() { return TB.flag("PAN_CHIMES_ON") && TB.PAN3.plumeList().every(K.done); },
    async itzel() {
      if (TB.flag("PAN_SEAL_4")) { await itzel("The wind is quiet today, but not gone. Quiet is different from gone. Remember that."); return; }
      if (!TB.flag("PAN_CHIMES_ON")) return this.itzelIntro();
      if (!TB.flag("PAN_WIND_BACK") && Object.keys(S().panChimes || {}).length >= 3) {
        TB.setFlag("PAN_WIND_BACK");
        await TB.moment("SP-PAN-14");
        await say("(Itzel hangs the chimes in the temple arches. A breath of air. Then a gust. All over town, the kites lift.)");
        TB.moment(null);
        await itzel("There. Hear it now? Like a flute in the stones.");
        await say("(Children run past with kites, cheering.)");
        await itzel("The wind came back because someone went to look for it. That is how it is with most things.");
        await itzel("Now. The Wind Temple tests every Echoweaver. Not to see how strong you are. To see if you can bend without breaking. Like a reed. Like a kite string.");
        if (!this.itzelReady()) await itzel("Finish what the town asks, and walk my steps. Then we'll see.");
        return;
      }
      if (!this.itzelReady() || TEMPLE.some((id) => !beat(id))) { await itzel(TB.flag("PAN_WIND_BACK") ? "My steps first. My keepers are very patient. Mostly." : "The chimes, on the Span of Plumes. The Spinnip have them."); return; }
      const p = await choose(["I'm ready.", "Not yet."], "Battle Priestess Itzel for the Plume Seal?");
      if (p !== 0) { await itzel("Then sit with the wind a while. It's good company."); return; }
      await itzel("Then let the wind decide who flies!");
      const team = [raw("Whirlspin", 74), raw("Aegowl", 74), raw("Spindash", 75), raw("Cyclonemaw", 75), raw("Raikram", 76)];
      const r = await TB.battle({ bg: "sky", trainer: { name: "PRIESTESS ITZEL", look: L.itzel, team, lastLine: "Raikram! Ride the storm!",
        winLines: ["You flew. Even when I pushed. Beautiful."], loseLines: ["Even the eagle lands sometimes. Rest your wings and come back."], prize: 7500 } });
      if (r !== "win") { if (r === "lose") await K.lose("pan_itzel", team, "Priestess Itzel"); return; }
      TB.setFlag("PAN_SEAL_4"); S().seals = (S().seals || 0) + 1;
      await TB.moment("SP-PAN-15", "flash");
      await notice("Got the Plume Seal!");
      TB.moment(null);
      await itzel("The Plume Seal. With it, your Echo can catch the wind and Glide from high ledges. Here in Pantheos, you can glide between the floating districts. Mind the clouds. They're soft but rude.");
      await itzel("Already gliding? Then take 500 coins for kite string. And honey for the owls.");
      S().coins += 500; TB.give("honeycomb", 5);
      await notice("Got 5 Honeycombs!");
      await itzel("In our oldest tales, the great feathered serpent brings wind and learning. Abuela Xochitl at the Sun Pyramid can tell you more. She knows the serpent's story best.");
      TB.save();
    },
    // ---------- PAN-M09: the watcher on the Span of Plumes ----------
    async lexa() {
      TB.setFlag("PAN_LEXA_SEEN");
      await TB.moment("SP-PAN-16");
      await say("(The sun sets. The sky goes gold, then rose. A tall figure in a long dark coat leans on the railing, watching it. A large Echo shape rests beside her, hidden in shadow.)");
      TB.moment(null);
      await say("LEXA", "...");
      await say("LEXA", "The sun always comes back. People forget that, at dusk.");
      const c = await choose(["Who are you?", "Do you know Sage?"]);
      await say("LEXA", c === 0 ? "Someone who has stood on this bridge before." : "(A long pause.) Tell them to eat breakfast.");
      await say("LEXA", "The Admin here isn't the dangerous one. The one she works for is.");
      await say("LEXA", "Keep your Echoes close. The quiet stories are the ones that bite.");
      await say("(Wind gusts. When you look back, she is gone. One black feather spins down.)");
    },
    journalRows() {
      const rows = [];
      if (TB.flag("PAN_SEAL_1")) {
        if (!TB.flag("PAN_SEAL_3")) {
          rows.push({ label: "Skald Bjorn's Rune Seal", sub: TB.flag("PAN_SAGA_ON") ? "Finish these, then the Longhall benches, then Bjorn" : "Skaldhall, west across the Span of Runes: the Longhall" });
          if (TB.flag("PAN_SAGA_ON")) rows.push(...K.rows(this.runeList()));
          if (this.bjornReady()) rows.push({ label: "○ The Longhall benches", sub: "Shield-Maiden Astrid, Runesmith Olaf and Saga-Keeper Sigrun, then Bjorn", right: LONG.filter(beat).length + " / 3" });
        } else rows.push({ label: "✓ Rune Seal", sub: "Earned from Skald Bjorn in the Longhall", dim: true });
      }
      if (TB.flag("PAN_SEAL_2")) {
        if (!TB.flag("PAN_SEAL_4")) {
          rows.push({ label: "Priestess Itzel's Plume Seal", sub: TB.flag("PAN_CHIMES_ON") ? "Finish these, then the temple steps, then Itzel" : "Featherstep, south across the Span of Plumes: the Wind Temple" });
          if (TB.flag("PAN_CHIMES_ON")) rows.push(...K.rows(this.plumeList()));
          if (this.itzelReady()) rows.push({ label: "○ The temple steps", sub: "Ballplayer Tochtli, Feather-Weaver Xochi and Wind-Keeper Ehecatl, then Itzel", right: TEMPLE.filter(beat).length + " / 3" });
        } else rows.push({ label: "✓ Plume Seal", sub: "Earned from Priestess Itzel at the Wind Temple", dim: true });
      }
      return rows;
    },
  };
  TB.PAN_JOURNAL.push(() => TB.PAN3.journalRows());
})(window.TB);

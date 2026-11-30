// Taleborn: Pantheos part 2. The Span of Reeds and Sunreed (PAN-M03, the River of Stars ferry, the Great Pyramid's nine
// lamps, Pharaoh Sefu's Scarab Seal: PAN-C2), the Span of Lanterns and the Jade Moon Terraces (Mei Lin's Moon-Calendar
// PAN-E03, Granny Chen's peach PAN-S04), and the Keystone Arch (Admin Oblivia and Sage: PAN-M04).
// Story source: story/05_PANTHEOS.md (Sections 5, 6, 7, 11, 12, 14 and "Realm layout").
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, T = 64;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const K = TB.KIT("Pantheos", { battleBg: "sky", floor: "#f4ecdc", floor2: "#e6dcc4", wall: "#fbf6ea", carpet: "#c8a040" });
  const { mon, raw, G, rect, put, strs, beat, tr, blocker, room, door, out, inn, fadeTo } = K;
  const L = TB.LOOKS;
  Object.assign(L, {
    sefu: { shirt: "#f4ecd0", hair: "#1a1a1a", pants: "#c8a040", hat: "#2a6ab0" },
    oblivia: { shirt: "#7a7a82", hood: "#5a5a62", hair: "#2a2a2a", pants: "#3a3a42" },
    meilin: { shirt: "#3a8a7a", hair: "#1a1a1a", pants: "#2a2a3a", glasses: true },
    granny2: { shirt: "#c8343a", hair: "#e8e8e8", pants: "#2a2a2a" },
    boatman: { shirt: "#f4ecd0", hair: "#3a2a1a", pants: "#c8b080", hat: "#e8d8a0" },
  });
  TB.ITEMS.mooncalendar = { name: "Moon-Calendar", desc: "Mei Lin's jade disc with a sliding moon. Mortarabbits grow at night, and Lunarchs only under a full moon.", key: true, price: 0 };
  TB.ITEMS.elixirpeach = { name: "Elixir Peach", desc: "The one peach of the tree called Patience. A Jadehare that eats it remembers the moon.", evo: "Elixir Peach", price: 0 };
  TB.ITEMS.honeycake = { name: "Honey Cake", desc: "Baker Henu's best. Flour on your boots, free of charge. Restores 90 HP.", heal: 90, price: 400 };
  TB.ITEMS.mooncake = { name: "Mooncake", desc: "For the autumn moon festival, and also for Tuesdays. Restores 120 HP.", heal: 120, price: 600 };
  const SKY = { grass: "#f6efe0", grass2: "#ece2cc", path: "#e8d4a0", tall: "#ffffff", wall: "#fbf6ea", water: "#ffe3a8", battleBg: "sky", realm: "Pantheos", signOnGrass: true };

  TB.PAN_SHRINES.sunreed = { name: "Sunreed Riverbank Shrine", offer: "goldleaf", echo: () => raw(Math.random() < 0.3 ? "Sandjackal" : "Duatpup", 65),
    riddle: ["I go down every evening and come back every morning.", "Every night, I make the journey. What am I?"], opts: ["The sun.", "A fisherman.", "The tide."], ans: 0 };
  TB.PAN_SHRINES.jade = { name: "Jade Moon Shrine", offer: "osmanthus", echo: () => raw(Math.random() < 0.3 ? "Mortarabbit" : "Mochibun", 65),
    riddle: ["I am round once a month, thin the rest.", "A rabbit works on me forever. What am I?"], opts: ["The moon.", "A mooncake.", "A drum."], ans: 0 };
  TB.PAN_SHRINES.keystone = { name: "Keystone Shrine", offer: "goldleaf", echo: () => raw(["Strateowl", "Chainfang", "Antlerkin"][Math.floor(Math.random() * 3)], 67),
    riddle: ["The more of me you take, the more you leave behind."], opts: ["Footsteps.", "Cookies.", "Time."], ans: 0 };
  function drawShrine(px, py, t) {
    TB.rr(px + 8, py + 10, 48, 50, 6, "#f4ecdc", "#8a7a5a", 3);
    ctx.fillStyle = "#c8a040"; ctx.beginPath(); ctx.ellipse(px + 32, py + 14, 22, 8, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,220,120," + (0.35 + 0.25 * Math.sin(t * 3)) + ")"; ctx.beginPath(); ctx.arc(px + 32, py + 4, 14, 0, 7); ctx.fill();
  }
  const shrineObj = (x, y, key) => ({ x, y, draw: (px, py, t) => drawShrine(px, py, t), use: () => TB.PAN_SHRINE(key) });

  // ======================================================================
  //  THE SPAN OF REEDS and SUNREED (Egyptian district)
  // ======================================================================
  TB.PAN_SPAN("span_reeds", {
    name: "Span of Reeds", west: { map: "pan_concordia", x: 38, y: 7 }, east: { map: "pan_sunreed", x: 1, y: 11 },
    grass: [[5, 11, false], [17, 23, true], [29, 35, false]], trees: [[14, 8], [26, 3]],
    encounters: { rate: 0.12, table: [["Duatpup", 64, 65, 4], ["Sandjackal", 64, 66, 3], ["Inkibis", 64, 65, 2], ["Wedjling", 64, 65, 2], ["Reedsnap", 65, 66, 1]] },
    npcs: [
      tr({ id: "sr_khafre", x: 13, y: 4, look: L.boatman, dir: "down", trainer: { id: "sr_khafre", name: "BOATMAN KHAFRE", sight: 2, team: () => [raw("Sandjackal", 66), raw("Reedsnap", 67)],
        intro: ["My boat's parked. My battle isn't!"], winLines: ["Sunk. Gently. Like a nice nap."], prize: 1350 } }),
      tr({ id: "sr_nebet", x: 27, y: 7, look: L.egypt, dir: "up", trainer: { id: "sr_nebet", name: "SCRIBE APPRENTICE NEBET", sight: 2, team: () => [raw("Embalmor", 66), raw("Strateowl", 66), raw("Inkibis", 67)],
        intro: ["I'll write down every move you make. In hieroglyph-doodles."], winLines: ["I drew you as a lion. You earned it."], prize: 1400 } }),
    ],
  });
  const SB = {
    inn: { x: 2, y: 7, w: 5, h: 4, roof: "#2a6ab0", wall: "#f4ecd0", label: "Healing Inn" },
    shop: { x: 8, y: 7, w: 5, h: 4, roof: "#c8a040", wall: "#f8f0dc", label: "Ink Shop" },
    hall: { x: 13, y: 2, w: 6, h: 9, roof: "#c8a040", wall: "#f4e6c4", label: "Hall of Scales" },
    senet: { x: 2, y: 15, w: 5, h: 4, roof: "#8a6a3a", wall: "#f4ecd0", label: "Senet House" },
    bakery: { x: 9, y: 15, w: 5, h: 4, roof: "#e0903a", wall: "#fff2dc", label: "Henu's Bakery" },
    pyramid: { x: 26, y: 2, w: 7, h: 7, roof: "#d8b870", wall: "#c8a060", label: "The Great Pyramid" },
  };
  function drawBoat(px, py, t) {
    const y = py + 34 + Math.sin(t * 2) * 3;
    ctx.fillStyle = "#c8b060"; ctx.beginPath(); ctx.moveTo(px + 6, y); ctx.quadraticCurveTo(px + 32, y + 22, px + 58, y); ctx.lineTo(px + 52, y - 4); ctx.lineTo(px + 12, y - 4); ctx.fill();
    ctx.strokeStyle = "#6a5a2a"; ctx.lineWidth = 2; ctx.stroke();
  }
  function drawStone(px, py, blank) { TB.rr(px + 14, py + 6, 36, 54, 6, "#d8c8a0", "#6a5a3a", 3); ctx.fillStyle = blank ? "#ffffff" : "#6a5a3a"; for (let k = 0; k < 4; k++) ctx.fillRect(px + 20, py + 14 + k * 10, 24, 4); }
  const BOATS = [[18, 22], [24, 23], [19, 4]];
  (function () {
    const W = 36, H = 26;
    const g = G(W, H, "x");
    rect(g, 1, 1, W - 2, H - 2, ".");
    rect(g, 20, 0, 23, H - 1, "~"); // the River of Stars
    rect(g, 0, 11, 19, 12, "="); rect(g, 24, 11, 34, 12, "="); rect(g, 29, 9, 30, 10, "=");
    rect(g, 1, 22, 17, 24, '"'); rect(g, 25, 15, 33, 22, '"'); rect(g, 1, 1, 11, 4, '"');
    for (let x = 4; x <= 14; x += 2) put(g, x, 20, "|"); // the marker stones
    put(g, 17, 16, "|"); // the riverbank shrine
    [[18, 9], [18, 14], [25, 10], [33, 13]].forEach(([x, y]) => put(g, x, y, "L"));
    [[15, 23], [2, 13], [34, 23], [26, 23]].forEach(([x, y]) => put(g, x, y, "#"));
    put(g, 3, 13, "n");
    TB.MAPS.pan_sunreed = Object.assign({}, SKY, {
      name: "Sunreed", tiles: strs(g), grass: "#f0e2bc", grass2: "#e6d4a8", path: "#d8c08a", tall: "#7a9a4a", water: "#24306a",
      encounters: { rate: 0.11, table: [["Duatpup", 64, 66, 4], ["Sandjackal", 65, 66, 3], ["Reedsnap", 64, 66, 2], ["Mellotter", 65, 66, 1], ["Kittari", 64, 65, 2], ["Inkibis", 64, 65, 2]] },
      buildings: [door(SB.inn, "su_inn"), door(SB.shop, "su_shop"), door(SB.hall, "su_hall", { x: 7, y: 10 }), door(SB.senet, "su_senet"), door(SB.bakery, "su_bakery"),
        Object.assign(door(SB.pyramid, "pp_f1", { x: 9, y: 12 }), {})],
      signs: [{ x: 3, y: 13, text: ["SUNREED, on the River of Stars. The Hall of Scales, Henu's Bakery, and the Great Pyramid across the water.", "WEST: the Span of Reeds, back to Concordia. Ferry at the dock."] }],
      warps: [{ x: 0, y: 11, to: "span_reeds", tx: 38, ty: 5, dir: "left" }, { x: 0, y: 12, to: "span_reeds", tx: 38, ty: 6, dir: "left" }],
      objects: [
        shrineObj(17, 16, "sunreed"),
        ...[4, 6, 8, 10, 12, 14].map((x, i) => ({ x, y: 20, draw: (px, py) => drawStone(px, py, TB.flag("PAN_M03_ON") && !TB.flag("PAN_SHARD") && i < 4), use: async () => { await say(TB.flag("PAN_SHARD") ? "(The carvings are back: a boat, a family of names, a sun with long arms reaching down.)" : i < 4 && TB.flag("PAN_M03_ON") ? "(A marker stone, rubbed blank and white. A name used to be here.)" : "(A marker stone carved with names, a boat and a sun with long arms reaching down.)"); } })),
        ...BOATS.map(([x, y], i) => ({ x, y, cond: () => TB.flag("PAN_FERRY_ON") && !(S().panBoats || {})[i], draw: (px, py, t) => drawBoat(px, py, t), use: () => TB.PAN2.boat(i) })),
      ],
      npcs: [
        { id: "su_djedi", x: 19, y: 13, look: L.boatman, dir: "right", talk: () => TB.PAN2.ferry(true) },
        { id: "su_djedi2", x: 24, y: 13, look: L.boatman, dir: "left", talk: () => TB.PAN2.ferry(false) },
        { id: "su_tiye", x: 29, y: 10, look: L.egypt, dir: "down", cond: () => !TB.PAN2.sefuReady() && !TB.flag("PAN_SEAL_2"), talk: () => TB.PAN2.tiye() },
        { id: "su_amun", x: 16, y: 21, look: L.boatman, dir: "left", cond: () => TB.flag("PAN_M03_DONE"), talk: async () => { await say("OLD FISHERMAN AMUN", TB.flag("PAN_SHARD") ? "My father's name is back on the stone. I read it out loud every morning now. The fish don't mind." : "You don't know you love a thing until it goes white. Go on. The Keystone, the grey hoods went."); } },
        { id: "su_tawy", x: 6, y: 13, look: L.farmer, dir: "down", talk: async () => { await say("GOATHERD TAWY", "My goat is on the roof again. If anyone asks, she's 'an Echo of the sky.' She is not. She is a goat."); } },
        { id: "su_wab", x: 12, y: 13, look: L.egypt, dir: "down", talk: async () => { await say("GOSSIP WAB", TB.flag("PAN_LAMPS_DONE") ? "The young pharaoh lit the last lamp ALONE. In the dark! My grandmother fainted. Happily." : "The Festival of Lamps is in three days, and our young pharaoh hasn't set one foot in the Pyramid. Not one foot!"); } },
        { id: "su_meri", x: 15, y: 14, look: L.scholar, dir: "up", talk: async () => { await say("SCRIBE MERI", "I keep the Hall's records. The Redactors want me to keep fewer. I told them no, very politely, in three scripts."); } },
        tr({ id: "su_ahmose", x: 8, y: 19, look: L.egypt, dir: "left", trainer: { id: "su_ahmose", name: "SENET PLAYER AHMOSE", sight: 2, team: () => [raw("Kittari", 66), raw("Wedjling", 66), raw("Sandjackal", 67)],
          intro: ["Senet! The oldest board game on the river! Fair warning: Pharaoh Sefu cheats. Adorably. I do not. Battle!"], winLines: ["You moved your pieces off the board first. That's a win in senet, too."], prize: 1350 } }),
        tr({ id: "su_hapi", x: 30, y: 18, look: L.boatman, dir: "left", trainer: { id: "su_hapi", name: "REED-CUTTER HAPI", sight: 3, team: () => [raw("Reedsnap", 66), raw("Mellotter", 66), raw("Riverjaw", 67)],
          intro: ["I cut reeds for paper and battles for fun!"], winLines: ["I'll write this on reed paper. Small letters."], prize: 1350 } }),
      ],
      onEnter: async () => {
        TB.banner("Sunreed");
        if (!TB.flag("PAN_M03_DONE")) await TB.PAN2.m03();
      },
    });
    // the pyramid's door is guarded until Sefu asks for your help
    const pyr = TB.MAPS.pan_sunreed.buildings[5];
    pyr.door.cond = () => TB.flag("PAN_SEFU_MET"); pyr.door.blockedText = ["GUARD TIYE: Stand straight, stranger. The Pyramid is dark, and closed, until the keeper opens it. Our young pharaoh is in the Hall of Scales."];
  })();
  const sx = (b) => out(b, "pan_sunreed");
  inn("su_inn", "Sunreed Healing Inn", L.nurse, "INNKEEPER NOFRET", ["Rest by the river. The water hums at night. The stars in it hum louder."], sx(SB.inn), "inn");
  inn("su_shop", "Sunreed Ink Shop", L.shop, "CLERK REN", ["Gold Leaf for the shrines, five a bundle. The jackal Echoes have very expensive taste."], sx(SB.shop), "shop",
    ["ichorink", "fineink", "goldleaf", "olive", "honeycomb", "honeycake", "tonic"]);
  room("su_senet", { name: "Senet House", exit: sx(SB.senet), floor: "#f0e2bc", carpet: "#8a6a3a",
    build: (g) => { rect(g, 3, 3, 7, 3, "T"); rect(g, 1, 1, 2, 1, "K"); },
    extra: { npcs: [{ id: "su_paneb", x: 5, y: 2, look: L.kid, dir: "down", talk: async () => { await say("LITTLE PANEB", "Senet's easy! You throw the sticks, you move the pieces, you yell 'HA!' The yelling is the important part."); } }] } });
  room("su_bakery", { name: "Henu's Bakery", exit: sx(SB.bakery), floor: "#f4e8d4", carpet: "#e0903a",
    build: (g) => { rect(g, 1, 1, 9, 1, "K"); rect(g, 3, 3, 7, 3, "T"); },
    extra: { npcs: [{ id: "su_henu", x: 5, y: 2, look: L.chef, dir: "down", talk: async () => {
      await say("BAKER HENU", "Fresh bread! Honey cakes! Flour on your boots, free of charge!");
      if (!TB.flag("PAN_HENU_GIFT")) { TB.setFlag("PAN_HENU_GIFT"); TB.give("honeycake", 2); await notice("Got 2 Honey Cakes!"); }
    } }] } });

  // ---------- the Hall of Scales: Sefu, the gauntlet, the Scarab Seal ----------
  const REEDS = ["sr_khafre", "sr_nebet"], HALL = ["hs_khay", "hs_neb", "hs_tiye"];
  room("su_hall", { name: "Hall of Scales", w: 15, h: 12, exit: sx(SB.hall), floor: "#f4e6c4", floor2: "#e6d4a8", wall: "#b8945a", carpet: "#2a6ab0",
    build: (g) => { for (const y of [8, 6, 4]) { rect(g, 1, y, 13, y, "|"); put(g, 7, y, "c"); } put(g, 6, 7, "F"); put(g, 6, 5, "F"); put(g, 6, 3, "F"); rect(g, 1, 1, 2, 1, "K"); rect(g, 12, 1, 13, 1, "K"); },
    extra: {
      npcs: [
        { id: "hs_herald", x: 7, y: 8, look: L.egypt, dir: "down", cond: () => !TB.PAN2.sefuReady() && !TB.flag("PAN_SEAL_2"), talk: () => TB.PAN2.herald() },
        blocker({ id: "hs_khay", x: 7, y: 8, look: L.scholar, dir: "down", cond: () => TB.PAN2.sefuReady() || TB.flag("PAN_SEAL_2"), trainer: { id: "hs_khay", name: "SCRIBE KHAY", sight: 2, team: () => [raw("Inkibis", 67), raw("Scribis", 67)],
          intro: ["Every challenger is recorded. Name, Echoes, and how loudly they lost."], winLines: ["I'll record that I lost. Quietly. In very small writing."], prize: 1400, after: ["Tomb Guard Neb is next. He guards tombs. And steps. Mostly steps."] } }, -1, -1),
        blocker({ id: "hs_neb", x: 7, y: 6, look: L.egypt, dir: "down", cond: () => TB.PAN2.sefuReady() || TB.flag("PAN_SEAL_2"), trainer: { id: "hs_neb", name: "TOMB GUARD NEB", sight: 2, team: () => [raw("Sandjackal", 67), raw("Kittari", 67), raw("Embalmor", 68)],
          intro: ["Halt! This step is guarded! By me! And by these!"], winLines: ["The step is... unguarded. Go on."], prize: 1450, after: ["Vizier Tiye keeps the last step. She sees everything. Stand up straight."] } }, -1, -1),
        blocker({ id: "hs_tiye", x: 7, y: 4, look: L.egypt, dir: "down", cond: () => TB.PAN2.sefuReady() || TB.flag("PAN_SEAL_2"), trainer: { id: "hs_tiye", name: "VIZIER TIYE", sight: 2, team: () => [raw("Embalmor", 67), raw("Wedjafal", 68), raw("Riverjaw", 68)],
          intro: ["I guarded the Pyramid door for twelve years. Today I guard the pharaoh. Stand straight, and battle."], winLines: ["Good posture. Good battle. Go on up. He's been practicing his royal voice."], prize: 1500, after: ["Go on. Don't laugh at the voice."] } }, -1, -1),
        { id: "hs_sefu", x: 7, y: 2, look: L.sefu, dir: "down", talk: () => TB.PAN2.sefu() },
      ],
      onEnter: async () => {
        TB.banner("The Hall of Scales");
        if (TB.flag("PAN_MET_SELENE") && !TB.flag("PAN_SEFU_MET")) await TB.PAN2.sefuIntro();
      },
    } });

  // ---------- the Great Pyramid: three floors, nine lamps ----------
  function drawLamp(px, py, t, lit) {
    TB.rr(px + 24, py + 20, 16, 40, 4, "#8a6a3a", "#3a2a1a", 3); TB.rr(px + 14, py + 10, 36, 14, 6, "#c8a040", "#3a2a1a", 3);
    if (lit) { const g = ctx.createRadialGradient(px + 32, py + 4, 2, px + 32, py + 4, 60); g.addColorStop(0, "rgba(255,220,120,0.95)"); g.addColorStop(1, "rgba(255,200,80,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px + 32, py + 4, 60 + Math.sin(t * 6) * 3, 0, 7); ctx.fill(); }
  }
  const lit = (i) => !!(S().panLamps || {})[i];
  const floorLit = (f) => [0, 1, 2].every((k) => lit(f * 3 + k));
  function pyramidFloor(id, f, o) {
    const W = 20, H = 14;
    const g = G(W, H, "|");
    rect(g, 1, 1, W - 2, H - 2, ".");
    o.build(g);
    put(g, 9, H - 1, "="); put(g, 10, H - 1, "=");
    if (f < 2) { put(g, 9, 0, "="); put(g, 10, 0, "="); }
    const down = f === 0 ? { to: "pan_sunreed", tx: 29, ty: 9, dir: "down" } : { to: "pp_f" + f, tx: 9, ty: 1, dir: "down" };
    const warps = [Object.assign({ x: 9, y: H - 1 }, down), Object.assign({ x: 10, y: H - 1 }, down, { tx: down.tx + (f === 0 ? 1 : 1) })];
    if (f < 2) for (const x of [9, 10]) warps.push({ x, y: 0, to: "pp_f" + (f + 2), tx: x, ty: H - 2, dir: "up", cond: () => floorLit(f), blockedText: ["(The stairs up are pitch black. Light every lamp on this floor first.)"] });
    TB.MAPS[id] = {
      name: "The Great Pyramid, Floor " + (f + 1), tiles: strs(g), realm: "Pantheos", battleBg: "night", grass: "#b8985a", grass2: "#a8884a", path: "#c8a868", tall: "#8a6a3a", wall: "#6a4a2a",
      encounters: { rate: 0.1, table: [["Duatpup", 65 + f, 66 + f, 4], ["Sandjackal", 65 + f, 67 + f, 3], ["Inkibis", 65, 66, 2], ["Embalmor", 66 + f, 67 + f, f]].filter((r) => r[3] > 0) },
      buildings: [], signs: [], warps,
      objects: o.lamps.map(([x, y], k) => ({ x, y, draw: (px, py, t) => drawLamp(px, py, t, lit(f * 3 + k)), use: () => TB.PAN2.lamp(f * 3 + k) })),
      npcs: o.npcs || [],
      overlay() {
        const n = [0, 1, 2].filter((k) => lit(f * 3 + k)).length;
        ctx.fillStyle = "rgba(10,5,0," + (0.62 - n * 0.19) + ")"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM);
      },
      onEnter: async () => { TB.banner("The Great Pyramid, Floor " + (f + 1)); if (f === 0 && !TB.flag("PAN_PYRAMID_IN")) await TB.PAN2.pyramidIn(); },
    };
  }
  pyramidFloor("pp_f1", 0, { lamps: [[2, 2], [17, 2], [9, 6]], build: (g) => { rect(g, 4, 3, 7, 9, "|"); rect(g, 12, 3, 15, 9, "|"); rect(g, 1, 10, 5, 12, '"'); rect(g, 14, 10, 18, 12, '"'); } });
  pyramidFloor("pp_f2", 1, { lamps: [[2, 11], [17, 6], [2, 2]], build: (g) => { rect(g, 1, 4, 15, 5, "|"); rect(g, 4, 8, 18, 9, "|"); rect(g, 6, 10, 12, 12, '"'); rect(g, 6, 1, 14, 2, '"'); },
    npcs: [tr({ id: "pp_grunt", x: 15, y: 6, look: L.grunt, dir: "right", trainer: { id: "pp_grunt", name: "REDACTOR GRUNT", sight: 0, team: () => [raw("Sandjackal", 67), raw("Embalmor", 68)],
      intro: ["Hey! Lights off! Admin Oblivia says old paintings are just 'rules in pictures.'"], winLines: ["Okay, okay. Honestly they're nice paintings. I like the boat one."], prize: 1300 } })] });
  pyramidFloor("pp_f3", 2, { lamps: [[17, 10], [2, 6], [9, 1]], build: (g) => { rect(g, 1, 3, 16, 4, "|"); rect(g, 3, 7, 18, 8, "|"); rect(g, 5, 10, 13, 12, '"'); },
    npcs: [{ id: "pp_sefu", x: 11, y: 1, look: L.sefu, dir: "left", cond: () => TB.flag("PAN_SEFU_MET") && !TB.flag("PAN_LAMPS_DONE"), talk: async () => { await say("PHARAOH SEFU", "The last lamp. The one the keeper always lights alone. ...Light the other two first? I need a minute. And some light."); } }] });

  // ======================================================================
  //  THE SPAN OF LANTERNS and THE JADE MOON TERRACES (Chinese folklore district)
  // ======================================================================
  TB.PAN_SPAN("span_lanterns", {
    name: "Span of Lanterns", west: { map: "pan_jade", x: 32, y: 11 }, east: { map: "pan_concordia", x: 5, y: 28 },
    grass: [[6, 12, true], [19, 25, false], [30, 35, true]], trees: [[16, 3], [28, 8]],
    encounters: { rate: 0.12, table: [["Mochibun", 64, 65, 4], ["Mortarabbit", 65, 66, 3], ["Spinnip", 64, 65, 2], ["Lotalotl", 64, 65, 2], ["Ricekit", 64, 65, 2]] },
    npcs: [
      tr({ id: "sn_wei", x: 15, y: 7, look: L.china, dir: "up", trainer: { id: "sn_wei", name: "LANTERN-MAKER WEI", sight: 2, team: () => [raw("Mortarabbit", 66), raw("Jadehare", 67)],
        intro: ["Every lantern I make holds a wish. This one says 'win.'"], winLines: ["My wish was wrong. My lanterns are still pretty, though."], prize: 1350 } }),
      tr({ id: "sn_lan", x: 27, y: 4, look: L.china, dir: "down", trainer: { id: "sn_lan", name: "KITE-FLYER LAN", sight: 2, team: () => [raw("Twisterdevil", 66), raw("Whirlspin", 67)],
        intro: ["The wind's back, and so am I!"], winLines: ["My kite's tangled. So is my strategy."], prize: 1350 } }),
    ],
    objects: [...Array.from({ length: 6 }, (_, i) => ({ x: 4 + i * 6, y: 9, draw: (px, py, t) => { ctx.fillStyle = "#d8343a"; ctx.beginPath(); ctx.ellipse(px + 32, py - 20 + Math.sin(t * 2 + i) * 3, 12, 15, 0, 0, 7); ctx.fill(); ctx.fillStyle = "rgba(255,220,120,0.6)"; ctx.beginPath(); ctx.arc(px + 32, py - 20, 7, 0, 7); ctx.fill(); } }))],
  });
  // the Span of Lanterns runs south-west from Concordia's south gate: its east end lands on that gate
  { const m = TB.MAPS.span_lanterns; for (const w of m.warps) if (w.to === "pan_concordia") { w.tx = w.y === 5 ? 5 : 6; w.ty = 28; w.dir = "up"; } }
  const JB = {
    inn: { x: 3, y: 7, w: 5, h: 4, roof: "#d8343a", wall: "#fff4ea", label: "Healing Inn" },
    shop: { x: 9, y: 7, w: 5, h: 4, roof: "#2a8a6a", wall: "#f0f8f2", label: "Ink Shop" },
    tea: { x: 15, y: 7, w: 5, h: 4, roof: "#c8a040", wall: "#fff8e8", label: "Osmanthus Tea House" },
    obs: { x: 22, y: 1, w: 8, h: 7, roof: "#2a3a6a", wall: "#eef0f8", label: "Moon Pavilion Observatory" },
    bakery: { x: 3, y: 14, w: 5, h: 4, roof: "#e0903a", wall: "#fff2dc", label: "Auntie Fang's Mooncakes" },
    brush: { x: 10, y: 14, w: 5, h: 4, roof: "#3a3a3a", wall: "#f4f0e6", label: "Calligraphy Hall" },
  };
  function drawTree(px, py, t) {
    ctx.fillStyle = "#7a5236"; ctx.fillRect(px + 26, py + 10, 12, 50);
    ctx.fillStyle = "#4a8a3a"; ctx.beginPath(); ctx.arc(px + 32, py - 4, 40, 0, 7); ctx.fill();
    ctx.fillStyle = "#f2c232"; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.arc(px + 8 + ((k * 37) % 50), py - 30 + ((k * 23) % 50), 4, 0, 7); ctx.fill(); }
  }
  const WATER = [[2, 21], [8, 22], [14, 21]];
  (function () {
    const W = 34, H = 24;
    const g = G(W, H, "x");
    rect(g, 1, 1, W - 2, H - 2, ".");
    rect(g, 1, 11, W - 1, 12, "="); rect(g, 25, 8, 26, 10, "=");
    rect(g, 18, 15, 31, 21, '"'); for (const [x, y] of [[19, 16], [22, 19], [26, 16], [29, 19], [30, 15], [20, 21]]) put(g, x, y, "s"); // the Peach Orchard
    rect(g, 1, 19, 16, 22, '"'); // the rice terraces
    rect(g, 2, 2, 4, 4, "~"); // the moon pool
    put(g, 24, 18, "|"); put(g, 16, 16, "|"); // the Osmanthus Tree; the shrine
    [[8, 13], [14, 13], [21, 13], [31, 9]].forEach(([x, y]) => put(g, x, y, "L"));
    put(g, 31, 13, "n");
    TB.MAPS.pan_jade = Object.assign({}, SKY, {
      name: "Jade Moon Terraces", tiles: strs(g), grass: "#e6f0dc", grass2: "#d8e6cc", tall: "#6aa84a", water: "#cfe8f4",
      encounters: { rate: 0.11, table: [["Mochibun", 65, 66, 4], ["Mortarabbit", 65, 67, 3], ["Ricekit", 65, 66, 2], ["Pebblape", 65, 66, 2], ["Gatecarp", 65, 66, 1], ["Lotalotl", 65, 66, 2]] },
      buildings: [door(JB.inn, "jm_inn"), door(JB.shop, "jm_shop"), door(JB.tea, "jm_tea"), door(JB.obs, "jm_obs", { x: 6, y: 7 }), door(JB.bakery, "jm_bakery"), door(JB.brush, "jm_brush")],
      signs: [{ x: 31, y: 13, text: ["JADE MOON TERRACES. The Moon Pavilion, the Peach Orchard, the Osmanthus Tree.", "EAST: the Span of Lanterns, back to Concordia."] }],
      warps: [{ x: W - 1, y: 11, to: "span_lanterns", tx: 1, ty: 5, dir: "right" }, { x: W - 1, y: 12, to: "span_lanterns", tx: 1, ty: 6, dir: "right" }],
      objects: [
        shrineObj(16, 16, "jade"),
        { x: 24, y: 18, draw: (px, py, t) => drawTree(px, py, t), use: async () => { await say("(The Osmanthus Tree. Tiny gold flowers, and a smell like autumn and good news. In the old tale, the moon has one just like it.)"); } },
        { x: 3, y: 4, use: () => TB.PAN2.moonPool() },
        ...WATER.map(([x, y], i) => ({ x, y, cond: () => TB.flag("PAN_PEACH_ON") && (S().panWater || 0) === i, draw: (px, py, t) => { ctx.fillStyle = "#9ac8e8"; ctx.beginPath(); ctx.arc(px + 32, py + 34, 10 + Math.sin(t * 4) * 2, 0, 7); ctx.fill(); }, use: () => TB.PAN2.water(i) })),
        { x: 27, y: 17, cond: () => TB.flag("PAN_PEACH_ON") && !TB.flag("PAN_PEACH_DONE"), draw: (px, py, t) => { ctx.fillStyle = TB.flag("PAN_PEACH_TAG") ? "#f8a060" : "#d8c8a8"; ctx.beginPath(); ctx.arc(px + 32, py + 6, 10, 0, 7); ctx.fill(); TB.rr(px + 20, py + 30, 24, 14, 3, TB.flag("PAN_PEACH_TAG") ? "#f4ecd0" : "#ffffff", "#8a7a5a", 2); },
          use: async () => { await say(TB.flag("PAN_PEACH_TAG") ? "(The tree called Patience. Its one peach is rosy gold.)" : "(A peach tree with one green peach. Its name-tag is a blank white rectangle.)"); } },
      ],
      npcs: [
        { id: "jm_chen", x: 25, y: 14, look: L.granny2, dir: "down", talk: () => TB.PAN2.chen() },
        ...[[21, 17], [28, 20], [19, 20]].map(([x, y], i) => tr({ id: "jm_crow" + i, x, y, look: L.china, dir: "down", cond: () => TB.flag("PAN_PEACH_ON") && !beat("jm_crow" + i),
          trainer: { id: "jm_crow" + i, name: "PECKING FLEDGEDGE", sight: 0, team: () => [raw("Fledgedge", 64 + i)], intro: ["(A Fledgedge is pecking at the peach tree! It turns and flaps at you.)"], winLines: ["(The Fledgedge flaps off to bother somebody else's tree.)"], prize: 0 } })),
        { id: "jm_xiu", x: 21, y: 10, look: L.kid, dir: "down", talk: async () => { await say("KID XIU", "If you squint at the moon, you can see the rabbit. I've been squinting for an hour. I see a lot of things."); } },
        { id: "jm_meimei", x: 20, y: 13, look: L.china, dir: "left", talk: async () => { await say("GOSSIP MEI-MEI", "Mei Lin called the WHOLE village about the full moon. At 3 AM. Very nice moon, though."); } },
        tr({ id: "jm_jun", x: 6, y: 13, look: L.kid, dir: "right", trainer: { id: "jm_jun", name: "KID JUN", sight: 3, team: () => [raw("Mochibun", 66), raw("Ricekit", 66), raw("Mortarabbit", 67)],
          intro: ["My Mochibun stole my dumpling. I'm not mad. I'm impressed. Now it wants to battle!"], winLines: ["It stole the battle too. Wait, no. You did."], prize: 1350 } }),
        tr({ id: "jm_ying", x: 30, y: 10, look: L.china, dir: "left", trainer: { id: "jm_ying", name: "TERRACE FARMER YING", sight: 3, team: () => [raw("Ricegard", 67), raw("Pebblape", 66), raw("Gatecarp", 66)],
          intro: ["Rice on the terraces, battles on the road! Both need patience."], winLines: ["Patience. I'll try again next harvest."], prize: 1400 } }),
      ],
      onEnter: async () => {
        TB.banner("Jade Moon Terraces");
        if (!TB.flag("PAN_JADE_SEEN")) { TB.setFlag("PAN_JADE_SEEN"); await say("(Terraced hills, stepped like a staircase for giants. Round red lanterns sway on strings. The moon is out in the middle of the day, pale and polite.)"); }
      },
    });
  })();
  const jx = (b) => out(b, "pan_jade");
  inn("jm_inn", "Jade Moon Healing Inn", L.nurse, "INNKEEPER HUA", ["Rest under our lanterns. Each one is a wish for good dreams."], jx(JB.inn), "inn");
  inn("jm_shop", "Jade Moon Ink Shop", L.shop, "CLERK SHEN", ["Ichor Ink, and Osmanthus for the moon rabbits! The rabbits have opinions about freshness."], jx(JB.shop), "shop",
    ["ichorink", "fineink", "osmanthus", "honeycomb", "mooncake", "tonic"]);
  room("jm_tea", { name: "Osmanthus Tea House", exit: jx(JB.tea), floor: "#f4ecd8", carpet: "#c8a040",
    build: (g) => { rect(g, 1, 1, 9, 1, "K"); rect(g, 2, 4, 3, 4, "T"); rect(g, 7, 4, 8, 4, "T"); },
    extra: { npcs: [{ id: "jm_liang", x: 5, y: 2, look: L.elder, dir: "down", talk: async () => {
      await say("TEA SELLER GRANDPA LIANG", "Osmanthus tea. It smells like autumn and good news.");
      if (!TB.flag("PAN_LIANG_GIFT")) { TB.setFlag("PAN_LIANG_GIFT"); TB.give("osmanthus", 3); await say("TEA SELLER GRANDPA LIANG", "Here, a few blossoms. Not for tea. For the rabbits. They come down the terraces for these."); await notice("Got 3 Osmanthus Blossoms!"); }
    } }] } });
  room("jm_obs", { name: "Moon Pavilion Observatory", w: 13, h: 9, exit: jx(JB.obs), floor: "#eef0f8", carpet: "#2a3a6a",
    build: (g) => { rect(g, 1, 1, 3, 1, "K"); rect(g, 9, 1, 11, 1, "K"); put(g, 6, 1, "O"); rect(g, 2, 5, 3, 5, "T"); },
    extra: { npcs: [{ id: "jm_meilin", x: 6, y: 3, look: L.meilin, dir: "down", talk: () => TB.PAN2.meilin() }] } });
  room("jm_bakery", { name: "Auntie Fang's Mooncakes", exit: jx(JB.bakery), floor: "#f4e8d4", carpet: "#d8343a",
    build: (g) => { rect(g, 1, 1, 9, 1, "K"); rect(g, 3, 3, 7, 3, "T"); },
    extra: { npcs: [{ id: "jm_fang", x: 5, y: 2, look: L.chef, dir: "down", talk: async () => {
      await say("AUNTIE FANG", "Mooncakes! For the autumn moon festival, and also for Tuesdays.");
      if (!TB.flag("PAN_FANG_GIFT")) { TB.setFlag("PAN_FANG_GIFT"); TB.give("mooncake", 1); await say("AUNTIE FANG", "Is it Tuesday? It's Tuesday somewhere. Here."); await notice("Got a Mooncake!"); }
    } }] } });
  room("jm_brush", { name: "Calligraphy Hall", exit: jx(JB.brush), floor: "#f4f0e6", carpet: "#3a3a3a",
    build: (g) => { rect(g, 2, 3, 8, 3, "T"); rect(g, 1, 1, 2, 1, "K"); },
    extra: { npcs: [
      { id: "jm_bo", x: 5, y: 2, look: L.china, dir: "down", talk: async () => { await say("CALLIGRAPHER BO", "One brushstroke, done right, is worth a thousand done fast. That's why I'm always late."); } },
      tr({ id: "jm_inkstone", x: 2, y: 5, look: L.scholar, dir: "right", trainer: { id: "jm_inkstone", name: "STUDENT LIHUA", sight: 2, team: () => [raw("Inkibis", 66), raw("Webtale", 66), raw("Riddlespin", 67)],
        intro: ["Master Bo says a battle is a brushstroke. Mine is a very fast one!"], winLines: ["Too fast. Master Bo was right. He's always right. It's annoying."], prize: 1350 } }),
    ] } });

  // ======================================================================
  //  THE KEYSTONE ARCH (top of the Sky Bridge)
  // ======================================================================
  function drawAltar(px, py, t) {
    TB.rr(px - 10, py + 6, 2 * T + 20, 50, 8, "#fbf6ea", "#8a7a5a", 4);
    if (!TB.flag("PAN_SHARD_TAKEN") || TB.flag("PAN_SHARD")) {
      const y = py - 20 + Math.sin(t * 2) * 5;
      const g = ctx.createRadialGradient(px + T, y, 4, px + T, y, 50); g.addColorStop(0, "rgba(255,230,140,0.95)"); g.addColorStop(1, "rgba(255,210,90,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px + T, y, 50, 0, 7); ctx.fill();
      ctx.fillStyle = "#f2c232"; ctx.beginPath(); ctx.moveTo(px + T, y - 18); ctx.lineTo(px + T + 10, y); ctx.lineTo(px + T, y + 18); ctx.lineTo(px + T - 10, y); ctx.fill();
    }
  }
  function drawStarwell(px, py, t) {
    ctx.fillStyle = "#1a1a3a"; ctx.beginPath(); ctx.ellipse(px + 32, py + 32, 30, 22, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; for (let k = 0; k < 6; k++) ctx.fillRect(px + 14 + ((k * 13 + Math.floor(t * 2)) % 36), py + 20 + ((k * 7) % 22), 2, 2);
  }
  function drawDais(px, py, t) { TB.rr(px + 4, py + 20, 56, 34, 10, "#f2c232", "#8a6a2a", 3); ctx.fillStyle = "rgba(255,240,180," + (0.4 + 0.2 * Math.sin(t * 2)) + ")"; ctx.beginPath(); ctx.arc(px + 32, py + 36, 12, 0, 7); ctx.fill(); }
  (function () {
    const W = 40, H = 22;
    const g = G(W, H, "x");
    rect(g, 8, 4, 31, 17, "."); rect(g, 18, 1, 21, H - 1, "=");
    rect(g, 8, 3, 31, 3, "|"); rect(g, 18, 3, 21, 3, "="); rect(g, 17, 1, 17, 3, "|"); rect(g, 22, 1, 22, 3, "|");
    rect(g, 9, 13, 15, 16, '"'); rect(g, 24, 5, 30, 8, '"'); rect(g, 9, 5, 13, 7, '"');
    put(g, 19, 1, "|"); put(g, 20, 1, "|"); // the Horizon Altar
    put(g, 24, 11, "|"); put(g, 12, 10, "|"); put(g, 27, 14, "|"); // the shrine, the Noon Dais, the Starwell
    TB.MAPS.pan_keystone = Object.assign({}, SKY, {
      name: "The Keystone Arch", tiles: strs(g),
      encounters: { rate: 0.11, table: [["Strateowl", 66, 67, 3], ["Chainfang", 66, 67, 3], ["Antlerkin", 66, 68, 3], ["Gjallamb", 66, 67, 2], ["Lyrtle", 66, 67, 2]] },
      buildings: [], signs: [],
      warps: [{ x: 19, y: H - 1, to: "pan_concordia", tx: 31, ty: 1, dir: "down" }, { x: 20, y: H - 1, to: "pan_concordia", tx: 32, ty: 1, dir: "down" }],
      objects: [
        { x: 19, y: 1, draw: (px, py, t) => drawAltar(px, py, t), use: () => TB.PAN2.altar() }, { x: 20, y: 1, use: () => TB.PAN2.altar() },
        { x: 24, y: 11, draw: (px, py, t) => drawShrine(px, py, t), use: () => TB.PAN_SHRINE("keystone") },
        { x: 12, y: 10, draw: (px, py, t) => drawDais(px, py, t), use: () => (TB.PAN.noonDais ? TB.PAN.noonDais() : say("(The Noon Dais. A round gold platform. At noon, it's said, the sun stands right on top of it.)")) },
        { x: 27, y: 14, draw: (px, py, t) => drawStarwell(px, py, t), use: () => (TB.PAN.starwell ? TB.PAN.starwell() : say("(The Starwell. A round hole in the bridge, full of night sky. In the middle of the day.)")) },
      ],
      npcs: [
        tr({ id: "ks_calla", x: 17, y: 12, look: L.acolyte, dir: "right", trainer: { id: "ks_calla", name: "BRIDGEWARDEN CALLA", sight: 2, team: () => [raw("Wisdomhelm", 68), raw("Ragnarow", 69)],
          intro: ["No running on the Keystone. Battling is fine."], winLines: ["Good walking. Better battling."], prize: 1500 } }),
        { id: "ks_oblivia", x: 20, y: 4, look: L.oblivia, dir: "down", cond: () => TB.flag("PAN_M04_ON") && !TB.flag("PAN_M04_DONE") && !TB.flag("PAN_OBLIVIA_JUMPED"), talk: async () => {} },
        { id: "ks_sage", x: 19, y: 7, look: L.sage, dir: "up", cond: () => TB.flag("PAN_OBLIVIA_JUMPED") && !TB.flag("PAN_M04_DONE"), talk: async () => {} },
      ],
      triggers: [{ x: 18, y: 6, w: 4, h: 1, cond: () => TB.flag("PAN_M03_DONE") && (TB.flag("PAN_SEAL_1") || TB.flag("PAN_SEAL_2")) && !TB.flag("PAN_M04_DONE"), run: () => TB.PAN2.m04() }],
      onEnter: async () => { TB.banner("The Keystone Arch"); },
    });
  })();

  // ======================================================================
  //  the story: M03, the ferry, Sefu and the Pyramid, Jade Moon, M04
  // ======================================================================
  const sefu = (t) => say("PHARAOH SEFU", t);
  function rivalMon(lv) { const st = S().rivalStarter && TB.CREATURES[S().rivalStarter] ? TB.CREATURES[S().rivalStarter].name : "Capup"; return mon(st, lv); }
  TB.PAN2 = {
    async m03() {
      TB.setFlag("PAN_M03_ON");
      await TB.moment("SP-PAN-06");
      await say("(A row of carved stone markers by the river. Two Redactor grunts dab at them with big rubber-tipped Erasers. The carvings go white.)");
      TB.moment(null);
      await say("GRUNT A", "Rub, rub, rub. Gone. Next!");
      await say("GRUNT B", "This one's a picture of a boat. Do we erase boats?");
      await say("GRUNT A", "We erase EVERYTHING old. Admin's orders. Boats included.");
      await say("GRUNT B", "Aw. I liked the boat.");
      await say("OLD FISHERMAN AMUN", "(from the reeds) Stop that! My father's name was on that stone! And his mother's!");
      await say("GRUNT A", "Uh oh. A witness. And... an Echoweaver? Redact them!");
      for (const [n, team] of [["REDACTOR GRUNT A", [raw("Strateowl", 65), raw("Aegowl", 66)]], ["REDACTOR GRUNT B", [raw("Duatpup", 65), raw("Sandjackal", 66)]]]) {
        TB.healParty();
        const r = await TB.battle({ bg: "sky", trainer: { name: n, look: L.grunt, team, winLines: [n.endsWith("B") ? "I told you we should've skipped the boat one." : "Ow. Rubbed out."], prize: 1000 } });
        if (r !== "win") { if (r === "lose") await TB.whiteout(); return; }
      }
      await say("GRUNT A", "Retreat! To the Bridge! Admin Oblivia will know what to do!");
      await say("(They run. Old Amun touches a blank stone.)");
      await say("OLD FISHERMAN AMUN", "Forty years I've walked past this stone. I never read it closely. Now I can't.");
      await say("OLD FISHERMAN AMUN", "Funny, isn't it. You don't know you love a thing until it goes white.");
      await say("OLD FISHERMAN AMUN", "Here. My grandson left these Inks in my boat. He'd want an Echoweaver to have them.");
      TB.give("fineink", 5); TB.setFlag("PAN_M03_DONE");
      await notice("Got 5 Fine Inks!");
      await say("OLD FISHERMAN AMUN", "And Echoweaver? The grey hoods went toward the Keystone Arch. Something bad is up there. North of Concordia.");
      TB.save();
    },
    // ---------- the River of Stars ferry ----------
    async ferry(west) {
      if (!TB.flag("PAN_FERRY_ON")) {
        TB.setFlag("PAN_FERRY_ON");
        await say("FERRYMAN DJEDI", "The River of Stars! Wide, slow and full of sky. My ferry crosses to the Pyramid side.");
        await say("FERRYMAN DJEDI", "Only... my three little reed boats came untied last night. They carry the festival lamps' oil. Now they're bobbing up and down the banks.");
        await say("FERRYMAN DJEDI", "Two went south along the reeds. One went north, past the inn. Bring them back to me? I'll ferry you anywhere, any time, free.");
      } else if (Object.keys(S().panBoats || {}).length >= 3 && !TB.flag("PAN_FERRY_DONE")) {
        TB.setFlag("PAN_FERRY_DONE"); TB.give("goldleaf", 3); S().coins += 1500;
        await say("FERRYMAN DJEDI", "All three! And the lamp oil's still dry! The festival can go on. Here, gold leaf and my tips jar. Don't count the tips. Please.");
        await notice("Got 3 Gold Leaves and 1,500 coins!");
      }
      const c = await choose([west ? "Cross to the Pyramid side" : "Cross back to town", "Not now"], "Ride the ferry?");
      if (c !== 0) return;
      await say("(The ferry glides across the River of Stars. Little lights drift past under the water, like the sky is down there too.)");
      await fadeTo("pan_sunreed", west ? 25 : 18, 13, west ? "right" : "left");
    },
    async boat(i) {
      const f = (S().panBoats = S().panBoats || {});
      if (f[i]) return;
      f[i] = true;
      await say(["(A little reed boat, stuck in the reeds! You pull it in by its rope.)", "(A reed boat spinning slowly in an eddy. You fish it out with a long stick.)", "(A reed boat bumping against the bank by the inn. Got it!)"][i]);
      await notice("Reed boats found: " + Object.keys(f).length + " of 3");
    },
    async tiye() {
      await say("GUARD TIYE", "Stand straight, stranger. This is the Great Pyramid. Very old. Very big. Very echo-y.");
      await say("GUARD TIYE", "(whispering) The jackal Echoes come here to grow. A Sandjackal that levels up inside becomes a jackal priest. Any floor counts.");
      await say("GUARD TIYE", TB.flag("PAN_LAMPS_DONE") ? "You lit the lamps with Pharaoh Sefu! The whole town is talking about it." : "The floors are dark right now. Our young pharaoh is working on that.");
    },
    // ---------- Sefu ----------
    async sefuIntro() {
      TB.setFlag("PAN_SEFU_MET");
      await TB.moment("SP-PAN-07");
      await say("(A hall of painted pillars beside a glittering river. On a high chair sits a boy of about twelve in a striped headcloth. A Duatpup hides behind the chair.)");
      TB.moment(null);
      await sefu("Halt! Who approaches the Hall of Scales of Sunreed, district of the River of Stars?");
      await sefu("Speak your name, so that it may be recorded, remembered and... um...");
      await say("(He checks a scroll.)");
      await sefu("...and 'honored for all the days of the sun.' Yes.");
      const c = await choose(["I'm {PLAYER}.", "Are you okay?"]);
      await sefu(c === 0 ? "Welcome, {PLAYER}! Sorry. I mean: Welcome, {PLAYER}. (deeper voice)" : "I am FINE. A pharaoh is always fine. I just... practiced that a lot.");
      await sefu("I am Sefu, Pharaoh of Sunreed. It is a title the town gives to the keeper of the Hall.");
      await sefu("My grandmother held it for forty years. She is resting now. So it is mine. Since spring.");
      await sefu("And in three days is the Festival of Lamps. The keeper must light the lamps in the Great Pyramid.");
      await sefu("All of them. Down the long, dark corridor. In front of the whole town.");
      await say("DUATPUP", "(whimper)");
      await sefu("Nefer doesn't like the dark. And, um. Neither... does... Nefer. Only Nefer.");
      await sefu("Is it strange, that a jackal of the night is afraid of the dark? The old stories say jackals guide travelers through the night.");
      await sefu("If my guide is afraid, how can I lead the festival? How can I accept a challenge?");
      const d = await choose(["We'll light them together.", "Being scared is okay."]);
      await sefu(d === 0 ? "...Together? Pharaohs are allowed to have help?" : "Grandmother said that. I thought she was just being nice.");
      await sefu("Then let us go. The Great Pyramid is across the river. Ferryman Djedi will take you. I'll meet you at the last lamp.");
      await sefu("Nine lamps, three floors. Light them all. I'll... be there for the ninth. Probably. Definitely. Probably.");
      TB.save();
    },
    async pyramidIn() {
      TB.setFlag("PAN_PYRAMID_IN");
      await say("(Cool, dark air. The walls are painted from floor to ceiling: boats on a starry river, people fishing, a sun with long arms. Nine unlit lamps wait somewhere in the dark.)");
      await say("(Each lamp you light makes the halls brighter, and the wild Echoes calmer.)");
    },
    async lamp(i) {
      const f = (S().panLamps = S().panLamps || {});
      if (f[i]) { await say("(The lamp burns warm and gold. The paintings around it glow.)"); return; }
      if (i === 4 && !beat("pp_grunt")) {
        const n = TB.MAPS.pp_f2.npcs.find((x) => x.id === "pp_grunt");
        await say("(Somebody is crouched by this lamp, rubbing at a wall painting with an Eraser.)");
        await say("PHARAOH SEFU", "(his voice echoes down from somewhere above) These paintings are my grandmother's grandmother's stories! They are not rules. They're family!");
        const r = await TB.trainerChallenge(n, false);
        if (r !== "win") return;
      }
      if (i === 8) {
        if (![0, 1, 2, 3, 4, 5, 6, 7].every((k) => f[k])) { await say("(The last lamp, at the very end of the corridor. Pharaoh Sefu is waiting by it. Light the others first.)"); return; }
        return this.lastLamp();
      }
      f[i] = true;
      await say("(You strike a match. The lamp catches with a soft WHUMP, and gold light pours over the painted walls.)");
      await notice("Lamps lit: " + Object.keys(f).length + " of 9");
      const fl = Math.floor(i / 3);
      if (fl < 2 && floorLit(fl)) await say("(Every lamp on this floor is lit. The stairs up glow faintly.)");
    },
    async lastLamp() {
      await TB.moment("SP-PAN-08");
      await sefu("This is the last one. The one the keeper always lights alone. Nefer, stay with {PLAYER}.");
      await say("(Sefu takes a breath. Everything goes black. A tiny match-flare.)");
      TB.moment(null);
      await sefu("...I'm doing it. I'm doing it!");
      S().panLamps[8] = true; TB.setFlag("PAN_LAMPS_DONE");
      await say("(The lamp blazes. The whole corridor fills with gold light. Nefer barks and runs to Sefu.)");
      await sefu("Nefer! You came through the dark! For me!");
      await sefu("Grandmother always said the guide is brave because someone is waiting at the end of the road.");
      await sefu("I understand now. Thank you, {PLAYER}. I am ready to be challenged. Properly.");
      await sefu("Come back to the Hall of Scales. We'll do this in front of everyone. Like a real pharaoh.");
      await notice("Lamps lit: 9 of 9");
      TB.save();
    },
    checklist() {
      return [
        { name: "Light the Great Pyramid", how: "Three chambers, nine lamps (Ferryman Djedi crosses the river)", now: [0, 1, 2].filter(floorLit).length, need: 3 },
        { name: "The River of Stars ferry", how: "Find Ferryman Djedi's 3 reed boats along the river", now: Object.keys(S().panBoats || {}).length, need: 3 },
        { name: "Span of Reeds trainers", how: "Boatman Khafre and Scribe Apprentice Nebet", now: REEDS.filter(beat).length, need: 2 },
      ];
    },
    sefuReady() { return TB.flag("PAN_SEFU_MET") && TB.PAN2.checklist().every(K.done); },
    async herald() {
      await say("HALL HERALD", "The Hall of Scales weighs every challenger. Here is what the scales want to see first:");
      for (const c of this.checklist()) await say((K.done(c) ? "✓ " : "○ ") + c.name + ": " + c.how + " (" + Math.min(c.now, c.need) + "/" + c.need + ")");
      await say("(Check it any time: Menu > Journal.)");
    },
    async sefu() {
      if (TB.flag("PAN_SEAL_2")) { await sefu("I've been practicing my royal voice. (Ahem.) WELCOME. ...Too loud? Nefer says too loud."); return; }
      if (!TB.flag("PAN_SEFU_MET")) return this.sefuIntro();
      if (!this.sefuReady() || HALL.some((id) => !beat(id))) { await sefu(TB.flag("PAN_LAMPS_DONE") ? "The scales want the whole list first. And my court is very strict. I made them strict. I regret it a little." : "The Pyramid, {PLAYER}. Nine lamps. I'll meet you at the last one."); return; }
      const p = await choose(["Battle!", "Not yet."], "Battle Pharaoh Sefu for the Scarab Seal?");
      if (p !== 0) { await sefu("Of course. A pharaoh waits with dignity. (He swings his legs.)"); return; }
      await say("(Townsfolk crowd into the Hall. Somebody is selling honey cakes at the door.)");
      await sefu("People of Sunreed! The Echoweaver {PLAYER} challenges the Hall! Let the scales decide!");
      const nefer = raw("Anubix", 71); nefer.nick = "Nefer";
      const team = [raw("Kurozan", 69), raw("Embalmor", 69), raw("Sandjackal", 70), raw("Anubix", 70), nefer];
      const r = await TB.battle({ bg: "sky", trainer: { name: "PHARAOH SEFU", look: L.sefu, team, lastLine: "Nefer! Through the dark, like we practiced!",
        winLines: ["The scales have spoken! And... and I'm not even sad. That was amazing!"], loseLines: ["The scales tip my way today. Do not be sad. Grandmother lost to me once too. On purpose, I think."], prize: 6500 } });
      if (r !== "win") { if (r === "lose") await K.lose("pan_sefu", team, "Pharaoh Sefu"); return; }
      TB.setFlag("PAN_SEAL_2"); S().seals = (S().seals || 0) + 1;
      await TB.moment("SP-PAN-09", "flash");
      await notice("Got the Scarab Seal!");
      TB.moment(null);
      await sefu("By the authority of the Hall, I give you the Scarab Seal.");
      await sefu("The scarab rolls the sun across the sky every morning, in the old tales. It never gives up.");
      await sefu("It lets your Echoes Surf the River of Stars. Already know Surf? Then 500 coins, from the Hall's treasury. It's mostly honey-cake money.");
      await sefu("And gold leaf, for the shrines. Our jackals adore it. Nefer would eat it if I let him.");
      S().coins += 500; TB.give("goldleaf", 5);
      await notice("Got 5 Gold Leaves!");
      if (TB.flag("PAN_SEAL_1")) await sefu("You beat Oracle Delphine too? She sent me a message. It was just the letter 'Q.'");
      await say("(Word flies across the Sky Bridge: the Span of Plumes is open to the Scarab Seal's bearer.)");
      TB.save();
    },
    // ---------- Jade Moon: the Moon-Calendar and the peach called Patience ----------
    async meilin() {
      if (!TB.flag("PAN_MOONCAL")) {
        await say("(A round tower with a brass telescope. Star charts everywhere. A young woman with ink on her glasses peers at the sky.)");
        await say("ASTRONOMER MEI LIN", "Shh! Oh, sorry. Hello. I'm Mei Lin. I chart the moon. All of it. Every night.");
        await say("ASTRONOMER MEI LIN", "The moon has phases, you know. New, crescent, half, gibbous, full. Then back again. It takes about a month.");
        await say("ASTRONOMER MEI LIN", "Here. A Moon-Calendar. It shows tonight's moon, and when the next full moon will rise.");
        TB.give("mooncalendar", 1); TB.setFlag("PAN_MOONCAL");
        await notice("Got the Moon-Calendar!");
        await say("ASTRONOMER MEI LIN", "Why does that matter? The rabbit Echoes! A Mortarabbit grows at night. A Lunarch, the moon-palace hare, grows only under a full moon.");
        await say("ASTRONOMER MEI LIN", "In the old tale, the rabbit lives in the moon's palace by a great cassia tree. So, of course, the full moon calls it.");
        await say("ASTRONOMER MEI LIN", "I'll call you when a full moon is near. I call everyone. I'm very excited about the moon.");
        return;
      }
      if (TB.flag("PAN_PEACH_ON") && !TB.flag("PAN_PEACH_TAG") && (S().panWater || 0) >= 3) {
        TB.setFlag("PAN_PEACH_TAG");
        await say("ASTRONOMER MEI LIN", "Granny Chen's tree? The name-tag went blank? Oh, those grey hoods. Give me my best brush.");
        await say("ASTRONOMER MEI LIN", "The tree's name? 'Patience.' Her great-grandmother named it that. Of course she did.");
        await say("(Mei Lin paints the name in one slow, perfect stroke. Far down the hill, something in the orchard glows.)");
        return;
      }
      await say("ASTRONOMER MEI LIN", "Tonight's moon is a good moon. They're all good moons.");
    },
    async chen() {
      if (TB.flag("PAN_PEACH_DONE")) { await say("GRANNY CHEN", "The tree says 'Patience' again. So do I. To my grandchildren. Constantly."); return; }
      if (!TB.flag("PAN_PEACH_ON")) {
        TB.setFlag("PAN_PEACH_ON");
        await say("GRANNY CHEN", "Young one! You are just in time to be useful. Hah!");
        await say("GRANNY CHEN", "My great-grandmother planted this tree. It gives one peach. Only one. Once in a long while.");
        await say("GRANNY CHEN", "In the old tales, the peaches of long life grew in a garden in the sky. And the moon rabbit used them in its medicine. That's what we say here. Is it true? It's a nice story.");
        await say("GRANNY CHEN", "This year the peach is nearly ripe. But there are three problems.");
        await say("GRANNY CHEN", "One: the birds. Two: my knees. Three: the Redactors put a blank spot on the tree's name-tag, so it is forgetting to ripen.");
        await say("GRANNY CHEN", "Shoo the birds. Carry water up from the moon pool, three terraces. And ask Mei Lin, up in the Pavilion, to paint the name back. She has the best brush hand on the hill.");
        return;
      }
      const crows = [0, 1, 2].filter((i) => beat("jm_crow" + i)).length, water = S().panWater || 0;
      if (crows < 3 || water < 3 || !TB.flag("PAN_PEACH_TAG")) {
        await say("GRANNY CHEN", "Birds shooed: " + crows + " of 3. Water carried: " + Math.min(3, water) + " of 3. Name-tag: " + (TB.flag("PAN_PEACH_TAG") ? "painted!" : "still blank. Mei Lin, in the Pavilion.") + " Hah! My knees thank you.");
        return;
      }
      TB.setFlag("PAN_PEACH_DONE"); TB.give("elixirpeach", 1); TB.give("osmanthus", 5); S().coins += 1000;
      await say("(The single peach turns rosy gold.)");
      await say("GRANNY CHEN", "Look at it! Like a little sunrise.");
      await say("GRANNY CHEN", "I'm too old to need it. And my Mochibun is too small for it. You take it.");
      await notice("Got the Elixir Peach, 5 Osmanthus Blossoms and 1,000 coins!");
      await say("GRANNY CHEN", "When your jade hare is grown, give it this. It will remember the moon.");
      await say("GRANNY CHEN", "And bring your grandparents peaches sometimes. Not magic ones. Normal ones. They'll like it.");
    },
    async moonPool() {
      if (!TB.flag("PAN_PEACH_ON") || (S().panWater || 0) >= 3) { await say("(The moon pool. In the middle of the day, the moon floats in it anyway.)"); return; }
      if (S().panCarry) { await say("(Your bucket is already full. Carry it up the terraces.)"); return; }
      S().panCarry = true;
      await say("(You fill a bucket from the moon pool. The moon wobbles in it. Carry it up the next terrace!)");
    },
    async water(i) {
      if (!S().panCarry) { await say("(A dry patch on the terrace path. Granny Chen wants water carried up here, from the moon pool.)"); return; }
      S().panCarry = false; S().panWater = i + 1;
      await say(["(You pour the water into the first terrace's channel. It trickles down toward the orchard.)", "(Second terrace. The water runs faster now, chuckling between the rice.)", "(Third terrace! The water reaches the orchard. The tree called Patience drinks.)"][i]);
      await notice("Water carried: " + (i + 1) + " of 3");
    },
    // ---------- PAN-M04: the Keystone ----------
    async m04() {
      TB.setFlag("PAN_M04_ON");
      await TB.moment("SP-PAN-10");
      await say("(The tallest arch. Wind howls. Half the railing is white and blank. A figure in long robes stands at the top, with black bars sewn across her sleeves. She's holding a lantern without a flame.)");
      TB.moment(null);
      const ob = (t) => say("ADMIN OBLIVIA", t);
      await ob("Another visitor to the Keystone. You should bow on the third step. And again on the ninth.");
      await ob("That is what they would tell you. That is what they told me. Every day. For twelve years.");
      await ob("I am Admin Oblivia. And I am done bowing.");
      const c = await choose(["You're erasing people's stories!", "Why do you hate them?"]);
      await ob(c === 0 ? "I am erasing their chains. You will thank me one day." : "Hate? No. I knew them too well. That is worse.");
      await ob("In the Hall of Many Voices, every story came with a rule. Light this lamp first.");
      await ob("Sing this song on that day. Never run on the steps. Never ask why.");
      await ob("When the old stories are forgotten, there will be no more rules. Only blank sky. Freedom.");
      await ob(TB.flag("EDMUND_KNOWN") ? "Edmund understands. He has lost something too. We will not stop." : "The Editor understands. He has promised me an empty sky. We will not stop.");
      await ob("But I will not battle a child on the Keystone. That is beneath the dignity of a... former acolyte.");
      TB.setFlag("PAN_OBLIVIA_JUMPED");
      await say("(She steps backward off the edge. Your heart jumps. She drifts down on a wide grey cloak like a falling leaf, into the clouds.)");
      await ob("(fading) Go home, Echoweaver. This is not your story.");
      await say("(Footsteps on the stairs. A purple hoodie. A pen behind one ear.)");
      const sg = (t) => say("SAGE", t);
      await sg("PLOT TWIST! Was that a Redactor Admin doing a cool cloak-jump? I missed it! Ugh!");
      await sg("Hey, {PLAYER}. Fancy meeting you in the sky. Literally the sky. This place is wild.");
      const rival = TB.monName({ species: S().rivalStarter }) || "my partner";
      if (TB.flag("INTERLUDE_1_DONE")) { await sg("...I'm doing better. " + rival + " is all colored in again. See? Every line."); await sg("I'm not gonna lose to a Redactor again. Starting with beating you. Warm-up."); }
      else await sg("I caught an owl! Look! I named it Professor Hoots. It judges me. I love it.");
      await sg("So. Highest bridge in six Realms, wind blowing, dramatic sky. You know what this needs.");
      const d = await choose(["A battle.", "A snack."]);
      await sg(d === 0 ? "A BATTLE! Yes! Great minds, Snoozles!" : "Snack AFTER. Battle FIRST. Rules of rivalry, Snoozles.");
      const hoots = raw("Wisdomhelm", 71); hoots.nick = "Professor Hoots";
      const team = [hoots, raw("Fenrisk", 70), raw("Grovestag", 70), raw("Sandjackal", 70), rivalMon(72)];
      const r = await TB.battle({ bg: "sky", noWhiteout: true, trainer: { name: "SAGE", look: L.sage, team, lastLine: "Partner! Sky-high finish!",
        winLines: ["WHAT. Professor Hoots, did you see that? ...He's judging me. Of course he is."], loseLines: ["HA! Sky-high victory! Okay, I'll stop. No, I won't. SKY-HIGH VICTORY!"], prize: 3000 } });
      TB.healParty();
      await sg("Okay, real talk. That Admin lady. She looked... sad? Like, mad-sad. Not mean-sad.");
      await sg("My sister gets that look sometimes. Right before she says something she doesn't mean.");
      await sg("Anyway! Here. I bought too much Ichor Ink. Don't tell anyone I'm nice.");
      TB.give("ichorink", 3); await notice("Got 3 Ichor Inks!");
      await sg("Race you to the next Seal! Plot twist: I'm already winning!");
      await say("(Sage runs off down the stairs, toward the Span of Lanterns.)");
      TB.setFlag("PAN_M04_DONE");
      if (r === "win") TB.setFlag("PAN_SAGE_WON");
      await say("(Your Pageturner buzzes. A very careful voice.)");
      await say("HIGH ARCHON SELENE (Pageturner)", "Is this... on? {PLAYER}? It is Selene. I found the drawer. Thea showed me which button.");
      await say("HIGH ARCHON SELENE (Pageturner)", "The Bridgewardens saw a grey cloak fall from the Keystone. Oblivia. I... knew a girl by that name, once. She lit the lamps in my Hall.");
      await say("HIGH ARCHON SELENE (Pageturner)", "Be careful, {PLAYER}. And be kind, if you can. Let it be written. ...How do I make it stop recording?");
      TB.save();
    },
    async altar() {
      if (TB.PAN.altar) return TB.PAN.altar();
      await say("(The Horizon Altar. The Legend Taleshard floats above it, gold and warm, turning slowly between the sun and the night.)");
    },
    journalRows() {
      const rows = [];
      if (TB.flag("PAN_MET_SELENE")) {
        if (!TB.flag("PAN_SEAL_2")) {
          rows.push({ label: "Pharaoh Sefu's Scarab Seal", sub: TB.flag("PAN_SEFU_MET") ? "Finish these, then the Hall of Scales court, then Sefu" : "Sunreed, east across the Span of Reeds: the Hall of Scales" });
          if (TB.flag("PAN_SEFU_MET")) rows.push(...K.rows(this.checklist()));
          if (this.sefuReady()) rows.push({ label: "○ The Hall of Scales court", sub: "Scribe Khay, Tomb Guard Neb and Vizier Tiye, then Sefu", right: HALL.filter(beat).length + " / 3" });
        } else rows.push({ label: "✓ Scarab Seal", sub: "Earned from Pharaoh Sefu at the Hall of Scales", dim: true });
      }
      if (TB.flag("PAN_M03_DONE") && !TB.flag("PAN_M04_DONE")) rows.push({ label: "○ The grey hoods on the Keystone", sub: (TB.flag("PAN_SEAL_1") || TB.flag("PAN_SEAL_2")) ? "Climb the Keystone Arch, north of Concordia" : "Earn any Pantheos Seal, then climb the Keystone Arch north of Concordia" });
      if (TB.flag("PAN_PEACH_ON") && !TB.flag("PAN_PEACH_DONE")) rows.push({ label: "○ The peach called Patience", sub: "Shoo 3 birds, carry water 3 terraces, ask Mei Lin to paint the name-tag; then Granny Chen" });
      return rows;
    },
  };
  TB.PAN_JOURNAL.push(() => TB.PAN2.journalRows());
})(window.TB);

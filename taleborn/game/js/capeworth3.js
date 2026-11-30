// Taleborn: Capeworth part 3. Sparkton (CAP-M03, three generators, Swap-Shop Sally, Max Thrust's Test Range, the lab
// gauntlet and Dr. Volta's relay puzzle, CAP-C3), the Hero Day Parade (CAP-M04), Halftone Harbor (three dockworkers,
// the Ferry Pass, Curator Opal's night patrol) and Mayhem Isle (the forged calling card, the Reform Academy gauntlet,
// Queen Mayhem, CAP-C4).
// Story source: story/03_CAPEWORTH.md (Sections 6, 9, 15 and "Realm layout").
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const K = TB.KIT("Capeworth", { battleBg: "comic", floor: "#e8ecf4", floor2: "#d8dce8", wall: "#f4f6fa", carpet: "#3cb4ff" });
  const { mon, raw, G, rect, put, strs, beat, tr, blocker, room, door, out, inn, fadeTo } = K;
  const L = TB.LOOKS;
  const cap = (t) => say("CAPTION", t);
  Object.assign(L, {
    volta: { shirt: "#ffffff", hair: "#f2c232", pants: "#3cb4ff", glasses: true },
    labcoat: { shirt: "#ffffff", hair: "#3a2a1a", pants: "#4a4a58", glasses: true },
    thrust: { shirt: "#d8343a", hair: "#2a1a10", pants: "#c8c8d4", hat: "#c8c8d4" },
    sally: { shirt: "#f2a030", hair: "#d8343a", pants: "#3cb4ff" },
    robot: { shirt: "#a8b0c0", hair: "#a8b0c0", pants: "#7a8090", hat: "#c8d0e0" },
    sailor: { shirt: "#ffffff", hair: "#e0a050", pants: "#2a4a9a", hat: "#2a4a9a" },
    docker: { shirt: "#f2a030", hair: "#3a2a1a", pants: "#3a3a48", hat: "#f2c232" },
    opal: { shirt: "#7a5ad8", hair: "#e8e8e8", pants: "#4a3a6a", glasses: true },
    mayhem: { shirt: "#2a2a30", hair: "#d8343a", pants: "#d8343a", hat: "#f2c232" },
    student: { shirt: "#5a2a7a", hair: "#3a2a1a", pants: "#2a2a30" },
    prefect: { shirt: "#5a2a7a", hair: "#f2c232", pants: "#2a2a30", hat: "#5a2a7a" },
    jester: { shirt: "#d8343a", hair: "#2a2a30", pants: "#2a2a30", hat: "#5a2a7a" },
  });
  TB.ITEMS.fineink = { name: "Fine Ink", desc: "Smooth, careful Ink. A little stronger everywhere.", ink: 1.0, boost: 1.2, price: 600 };
  TB.ITEMS.gildedink = { name: "Gilded Ink", desc: "Gold-flecked villain Ink. Much stronger everywhere.", ink: 1.0, boost: 1.5, price: 0 };
  TB.ITEMS.ferrypass = { name: "Ferry Pass", desc: "Captain Ruth's ferry to Mayhem Isle. Punched three times by grateful dockworkers.", key: true, price: 0 };

  // ======================================================================
  //  SPARKTON (science district)
  // ======================================================================
  const SP = {
    lab: { x: 13, y: 2, w: 10, h: 6, roof: "#3cb4ff", wall: "#e8f4ff", label: "Volta Labs" },
    inn: { x: 3, y: 3, w: 5, h: 4, roof: "#d0506a", wall: "#fff4f8", label: "Healing Inn" },
    shop: { x: 26, y: 3, w: 5, h: 4, roof: "#3c8ef0", wall: "#f0f6ff", label: "Ink Shop" },
    swap: { x: 3, y: 16, w: 5, h: 4, roof: "#f2a030", wall: "#fff8e8", label: "Swap-Shop" },
    range: { x: 26, y: 15, w: 7, h: 5, roof: "#d8343a", wall: "#e8e8e8", label: "Test Range" },
  };
  const spex = (b) => out(b, "cap_sparkton");
  const GENS = [{ id: "sp_gen1", x: 10, y: 11, flag: "CAP_GEN_1" }, { id: "sp_gen2", x: 25, y: 11, flag: "CAP_GEN_2" }, { id: "sp_gen3", x: 18, y: 22, flag: "CAP_GEN_3" }];
  const powered = () => GENS.every((g) => TB.flag(g.flag));
  function drawGen(px, py, t, on) {
    TB.rr(px + 4, py - 20, 56, 76, 6, "#7a8090", "#2a2a30", 3);
    ctx.fillStyle = on ? "#ffe08a" : "#3a3a48"; ctx.fillRect(px + 14, py - 10, 36, 20);
    if (on) { ctx.strokeStyle = "#ffe08a"; ctx.lineWidth = 3; ctx.beginPath(); const z = Math.sin(t * 20) * 4; ctx.moveTo(px + 20, py + 24); ctx.lineTo(px + 30, py + 34 + z); ctx.lineTo(px + 36, py + 26); ctx.lineTo(px + 46, py + 38 - z); ctx.stroke(); }
    TB.text(on ? "ON" : "OFF", px + 32, py + 44, 18, on ? "#ffe08a" : "#ff7a7a", "center", 900);
  }
  (function () {
    const W = 36, H = 26;
    const g = G(W, H, "x");
    rect(g, 1, 1, W - 2, H - 2, "=");
    put(g, 0, 12, "="); put(g, 0, 13, "=");
    put(g, 17, H - 1, "="); put(g, 18, H - 1, "=");
    rect(g, 2, 9, 6, 12, '"'); rect(g, 29, 9, 33, 12, '"'); rect(g, 8, 21, 13, 23, '"');
    [[12, 9], [24, 9], [12, 15], [24, 15], [9, 19], [27, 22]].forEach(([x, y]) => put(g, x, y, "L"));
    for (const gn of GENS) put(g, gn.x, gn.y, "|");
    put(g, 2, 14, "n");
    const m = TB.MAPS.cap_sparkton = {
      name: "Sparkton", tiles: strs(g), paved: true, grass: "#a8d8a0", grass2: "#98c890", path: "#d8dce8", tall: "#78b870", wall: "#c8d0e0", battleBg: "comic", realm: "Capeworth",
      encounters: { rate: 0.12, table: [["Tinkerbeetle", 39, 41, 5], ["Rivetle", 40, 41, 1], ["Stitchit", 39, 41, 3], ["Glimmet", 39, 41, 2]] },
      buildings: [door(SP.lab, "sp_lab", { x: 7, y: 10 }), door(SP.inn, "sp_inn"), door(SP.shop, "sp_shop"), door(SP.swap, "sp_swap"), door(SP.range, "sp_range", { x: 6, y: 8 })],
      signs: [{ x: 2, y: 14, text: ["SPARKTON. The smartest ten blocks in the city.", "SOUTH: Halftone Harbor. WEST: the long jump back to Rooftop Run."] }],
      warps: [
        { x: 0, y: 12, to: "cap_rooftops", tx: 28, ty: 4, dir: "left" }, { x: 0, y: 13, to: "cap_rooftops", tx: 28, ty: 5, dir: "left" },
        { x: 17, y: H - 1, to: "cap_harbor", tx: 16, ty: 1, dir: "down", cond: () => TB.flag("CAP_SEAL_3"), blockedText: ["DR. QUARK: The harbor road's closed while the city's dark! Dr. Volta's orders. (Earn the Spark Seal.)"] },
        { x: 18, y: H - 1, to: "cap_harbor", tx: 17, ty: 1, dir: "down", cond: () => TB.flag("CAP_SEAL_3"), blockedText: ["DR. QUARK: The harbor road's closed while the city's dark! Dr. Volta's orders. (Earn the Spark Seal.)"] },
      ],
      objects: GENS.map((gn) => ({ x: gn.x, y: gn.y, draw: (px, py, t) => drawGen(px, py, t, TB.flag(gn.flag)), use: () => TB.CAP3.generator(gn) })),
      npcs: [
        tr({ id: "sp_gen1", x: 10, y: 12, look: L.labcoat, dir: "down", trainer: { id: "sp_gen1", name: "LAB ASSISTANT NEWT", sight: 2, team: () => [mon("Tinkerbeetle", 40), mon("Stitchit", 40)],
          intro: ["Nobody touches Generator One without a battle! That's the safety rule! I made it up!"], winLines: ["Okay. Flip the big switch. Gently. GENTLY."], prize: 900 } }),
        tr({ id: "sp_gen2", x: 25, y: 12, look: L.labcoat, dir: "down", trainer: { id: "sp_gen2", name: "LAB ASSISTANT VOLTAIRE", sight: 2, team: () => [mon("Stitchit", 40), mon("Rivetle", 41)],
          intro: ["Generator Two is my baby. My loud, sparky baby. Battle me for it!"], winLines: ["Be good to her. She bites. Electrically."], prize: 900 } }),
        tr({ id: "sp_gen3", x: 19, y: 22, look: L.labcoat, dir: "left", trainer: { id: "sp_gen3", name: "LAB ASSISTANT HERTZ", sight: 2, team: () => [mon("Glimmet", 40), mon("Tinkerbeetle", 40), mon("Stitchit", 41)],
          intro: ["Generator Three! The last one! The dramatic one!"], winLines: ["Dramatic AND defeated. That's science."], prize: 950 } }),
        { id: "sp_ohmar", x: 16, y: 9, look: L.labcoat, dir: "down", talk: async () => { await say("INTERN OHMAR", "Intern! Just 'intern'! I'm telling everyone. I told a lamppost. It was very proud."); } },
        { id: "sp_quark", x: 20, y: 9, look: L.labcoat, dir: "down", talk: async () => { await say("DR. QUARK", "I'm studying why Pebblox always look grumpy. Conclusion so far: they're rocks."); } },
        { id: "sp_bolte", x: 31, y: 13, look: L.robot, dir: "left", talk: async () => { await say("BOLT-E", "BEEP. GREETINGS, ORGANIC. I AM FRIENDLY. BEEP. THE OTHER ROBOT IS NOT. BEEP."); } },
        { id: "sp_ada", x: 7, y: 14, look: L.kid, dir: "right", talk: async () => { await say("ADA-MAE", "I built a volcano for the science fair. Dr. Volta made it a REAL volcano. I got a B."); } },
        { id: "sp_fizz", x: 22, y: 17, look: L.labcoat, dir: "up", talk: async () => { await say("PROFESSOR FIZZ", "Thunderstorms in Sparkton? Lightning loves our roofs. Stitchits grow in storms. Bring a jar. And a helmet."); } },
        { id: "sp_cit", x: 14, y: 18, look: L.villager || L.kid, dir: "down", talk: async () => { const a = S().align || 0; await say("CITIZEN", a >= 30 ? "Dr. Volta says you're a 'hero nerd.' That's the highest honor in Sparkton!" : a <= -30 ? "You're the one who tricked that grunt? Respect. Please don't trick me." : "Sparkton runs on two things. Electricity and coffee. Mostly coffee."); } },
      ],
      overlay: () => { if (!powered() && TB.flag("CAP_M03_DONE")) { ctx.fillStyle = "rgba(10,10,40,0.28)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); } },
      onEnter: async () => { TB.banner("Sparkton"); if (TB.flag("CAP_SEAL_2") && !TB.flag("CAP_M03_DONE")) await TB.CAP3.m03(); },
    };
  })();
  inn("sp_inn", "Sparkton Healing Inn", L.nurse, "NURSE AMPERE", ["All charged up! Like a phone. But an Echo. And happier."], spex(SP.inn), "inn");
  inn("sp_shop", "Sparkton Ink Shop", L.shop, "CLERK NILS", ["Comic Ink, Fine Ink, Volt-proof caps. That last one isn't Ink. It's a hat. It's very good."], spex(SP.shop), "shop", ["comicink", "fineink", "plainink", "herosnack", "sandwich", "tonic"]);
  room("sp_swap", { name: "Swap-Shop Sally's", exit: spex(SP.swap), floor: "#fff0d8", carpet: "#f2a030",
    build: (g) => { put(g, 2, 1, "K"); put(g, 8, 1, "K"); rect(g, 3, 3, 7, 3, "T"); },
    extra: { npcs: [{ id: "sp_sally", x: 5, y: 2, look: L.sally, dir: "down", talk: () => TB.CAP3.sally() }] } });
  room("sp_range", { name: "Max Thrust's Test Range", w: 13, h: 10, exit: spex(SP.range), floor: "#d8d8e0", floor2: "#c8c8d4", carpet: "#d8343a",
    build: (g) => { rect(g, 2, 2, 10, 2, "|"); },
    extra: { npcs: [{ id: "sp_thrust", x: 6, y: 4, look: L.thrust, dir: "down", cond: () => !(TB.CAP3.voltaReady() && !beat("sl_max")), talk: () => TB.CAP3.thrust() }],
      objects: [2, 4, 6, 8, 10].map((x) => ({ x, y: 2, draw: (px, py, t) => { ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(px + 32, py + 30, 22, 0, 7); ctx.fill(); ctx.fillStyle = "#d8343a"; ctx.beginPath(); ctx.arc(px + 32, py + 30, 14, 0, 7); ctx.fill(); ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(px + 32, py + 30, 6, 0, 7); ctx.fill(); } })) } });
  // Volta Labs: three corridors (the gauntlet), then the generator room with the three relays
  const RELAYS = [{ x: 3, name: "BANG", col: "#d8343a" }, { x: 7, name: "KRAKOW", col: "#f2c232" }, { x: 11, name: "KA-BOOM", col: "#3c6ef0" }];
  const RELAY_ORDER = ["BANG", "KRAKOW", "KA-BOOM"];
  function drawRelay(px, py, t, r, lit) {
    TB.rr(px + 8, py - 10, 48, 66, 6, lit ? r.col : "#5a5a68", "#2a2a30", 3);
    TB.text(r.name, px + 32, py - 30, 18, lit ? r.col : "#c8c8d4", "center", 900);
    if (lit) { ctx.fillStyle = "rgba(255,255,255," + (0.4 + Math.sin(t * 8) * 0.3) + ")"; ctx.fillRect(px + 18, py, 28, 20); }
  }
  room("sp_lab", { name: "Volta Labs", w: 15, h: 12, exit: spex(SP.lab), floor: "#e8ecf4", floor2: "#d8dce8", wall: "#c8d0e0", carpet: "#3cb4ff",
    build: (g) => { rect(g, 1, 8, 13, 8, "W"); rect(g, 1, 6, 13, 6, "W"); rect(g, 1, 4, 13, 4, "W"); put(g, 7, 8, "c"); put(g, 7, 6, "c"); put(g, 7, 4, "c"); for (const r of RELAYS) put(g, r.x, 1, "|"); put(g, 1, 10, "K"); put(g, 13, 10, "K"); },
    extra: {
      npcs: [
        { id: "sp_labguard", x: 7, y: 8, look: L.labcoat, dir: "down", cond: () => !TB.CAP3.voltaReady() && !TB.flag("CAP_SEAL_3"), talk: () => TB.CAP3.labGuard() },
        blocker({ id: "sl_igor", x: 7, y: 8, look: L.labcoat, dir: "down", cond: () => TB.CAP3.voltaReady() || TB.flag("CAP_SEAL_3"), trainer: { id: "sl_igor", name: "LAB ASSISTANT IGOR-NOT-THAT-IGOR", sight: 2, team: () => [mon("Rivetle", 41), mon("Stitchit", 41), mon("Tinkerbeetle", 42)],
          intro: ["Yes, my name is Igor. No, I don't say 'yes, master.' I say 'yes, Doctor.' It's different. It's in my contract."], winLines: ["Yes, Doctor. I mean, yes, you. You may pass."], prize: 1100 } }, -1, -1),
        blocker({ id: "sl_priya", x: 7, y: 6, look: L.labcoat, dir: "down", cond: () => TB.CAP3.voltaReady() || TB.flag("CAP_SEAL_3"), trainer: { id: "sl_priya", name: "INTERN PRIYA", sight: 2, team: () => [mon("Dashadillo", 41), mon("Boltneck", 42)],
          intro: ["Intern Priya! Unpaid! Undefeated! Well, undefeated today. It's 9 a.m."], winLines: ["Defeated at 9:04. Writing it in my lab notes. Sadly."], prize: 1100 } }, -1, -1),
        blocker({ id: "sl_max", x: 7, y: 4, look: L.thrust, dir: "down", cond: () => TB.CAP3.voltaReady() || TB.flag("CAP_SEAL_3"), trainer: { id: "sl_max", name: "TEST PILOT MAX THRUST", sight: 2, team: () => [mon("Armorantle", 42), mon("Valorpup", 42), mon("Rivetle", 42)],
          intro: ["Palm out! Power up! BLAM! ...Sorry. Habit. Last test before the Doctor!"], winLines: ["You passed the test! The test was me. I failed it."], prize: 1200 } }, -1, -1),
        { id: "volta", x: 7, y: 2, look: L.volta, dir: "down", cond: () => TB.flag("CAP_M03_DONE"), talk: () => TB.CAP3.volta() },
      ],
      objects: RELAYS.map((r) => ({ x: r.x, y: 1, draw: (px, py, t) => drawRelay(px, py, t, r, TB.flag("CAP_LAB_ON") || (S().capRelay || []).includes(r.name)), use: () => TB.CAP3.relay(r) })),
      signs: [{ x: 1, y: 10, text: ["A note taped to the shelf, in Dr. Volta's handwriting:", "'RELAYS: Start small. Get louder. End with the biggest boom.'"] }],
      overlay: () => { if (!TB.flag("CAP_LAB_ON")) { ctx.fillStyle = "rgba(10,10,40,0.35)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); } },
    } });

  // ======================================================================
  //  HALFTONE HARBOR (route C3)
  // ======================================================================
  const HB = {
    museum: { x: 3, y: 3, w: 7, h: 5, roof: "#7a5ad8", wall: "#f4f0fa", label: "Glint Museum" },
    office: { x: 12, y: 4, w: 5, h: 4, roof: "#2a4a9a", wall: "#e8eef8", label: "Harbor Master" },
    inn: { x: 19, y: 4, w: 5, h: 4, roof: "#d0506a", wall: "#fff4f8", label: "Dockside Inn" },
    plant: { x: 25, y: 2, w: 8, h: 6, roof: "#2a2a30", wall: "#6a6a78", label: "The Cancelled Issue" },
  };
  const hbex = (b) => out(b, "cap_harbor");
  function drawCrane(px, py, t) {
    ctx.fillStyle = "#f2a030"; ctx.fillRect(px + 26, py - 150, 12, 206); ctx.fillRect(px - 70, py - 150, 160, 10);
    ctx.strokeStyle = "#3a3a48"; ctx.lineWidth = 2; ctx.beginPath(); const sw = Math.sin(t * 1.5) * 10; ctx.moveTo(px - 50, py - 140); ctx.lineTo(px - 50 + sw, py - 70); ctx.stroke();
    TB.rr(px - 70 + sw, py - 72, 40, 30, 3, "#8a5a34", "#3a2a48", 2);
  }
  function drawFerry(px, py, t) {
    const b = Math.sin(t * 2) * 3;
    TB.rr(px - 40, py + 10 + b, 150, 46, 14, "#ffffff", "#2a2a30", 3); TB.rr(px - 10, py - 20 + b, 80, 34, 6, "#d8343a", "#2a2a30", 3);
    TB.text("FERRY", px + 30, py + 24 + b, 20, "#2a4a9a", "center", 900);
  }
  (function () {
    const W = 34, H = 24;
    const g = G(W, H, "~");
    rect(g, 0, 0, W - 1, 15, "=");
    rect(g, 0, 0, W - 1, 1, "x"); put(g, 16, 0, "="); put(g, 17, 0, "="); rect(g, 15, 1, 18, 1, "=");
    rect(g, 4, 16, 7, 20, "="); rect(g, 14, 16, 17, 21, "="); rect(g, 25, 16, 28, 19, "=");
    rect(g, 1, 9, 6, 11, '"'); rect(g, 28, 10, 32, 13, '"');
    [[2, 13], [11, 13], [21, 13], [31, 15]].forEach(([x, y]) => put(g, x, y, "L"));
    put(g, 9, 12, "|"); put(g, 15, 21, "|");
    put(g, 13, 2, "n");
    const m = TB.MAPS.cap_harbor = {
      name: "Halftone Harbor", tiles: strs(g), paved: true, grass: "#c8c0b0", grass2: "#b8b0a0", path: "#b8b0a8", tall: "#8a8a78", wall: "#8a8a9a", battleBg: "comic", realm: "Capeworth",
      encounters: { rate: 0.12, table: [["Pebblox", 41, 43, 4], ["Gigglet", 41, 43, 3], ["Puffbrella", 41, 43, 3], ["Gemfist", 42, 43, 1], ["Cackleyena", 42, 43, 1]] },
      buildings: [door(HB.museum, "hb_museum", { x: 6, y: 8 }), door(HB.office, "hb_office"), door(HB.inn, "hb_inn"), door(HB.plant, "ci_1", { x: 7, y: 10 })],
      signs: [{ x: 13, y: 2, text: ["HALFTONE HARBOR. Docks, cranes, and a museum full of rocks that cost more than houses.", "NORTH: Sparkton. FERRY: Mayhem Isle (Ferry Pass only)."] }],
      warps: [{ x: 16, y: 0, to: "cap_sparkton", tx: 17, ty: 24, dir: "up" }, { x: 17, y: 0, to: "cap_sparkton", tx: 18, ty: 24, dir: "up" }],
      objects: [
        { x: 9, y: 12, draw: (px, py, t) => drawCrane(px, py, t), use: () => TB.CAP3.dock("lou") },
        { x: 15, y: 21, draw: (px, py, t) => drawFerry(px, py, t), use: () => TB.CAP3.ferry() },
      ],
      npcs: [
        { id: "hb_lou", x: 10, y: 13, look: L.docker, dir: "left", talk: () => TB.CAP3.dock("lou") },
        { id: "hb_benny", x: 26, y: 17, look: L.docker, dir: "down", talk: () => TB.CAP3.dock("benny") },
        { id: "hb_sal", x: 5, y: 19, look: L.fisher || L.sailor, dir: "down", talk: () => TB.CAP3.dock("sal") },
        { id: "hb_ruth", x: 16, y: 20, look: L.sailor, dir: "down", talk: () => TB.CAP3.ferry() },
        { id: "hb_milo", x: 22, y: 11, look: L.kid, dir: "left", talk: async () => { await say("MILO", "I found a shiny rock! It's a Gemfist. It's not happy I found it."); } },
        { id: "hb_gull", x: 30, y: 15, look: L.kid, dir: "down", drawFn: (px, py, t) => { ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(px + 32, py + 40, 16, 10, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#f2a030"; ctx.fillRect(px + 44, py + 36, 10, 4); }, talk: async () => { await say("SQUAWK. (It's stealing a fry. It's always stealing a fry.)"); } },
        tr({ id: "hb_greta", x: 8, y: 7, look: L.sailor, dir: "down", trainer: { id: "hb_greta", name: "SAILOR GRETA", sight: 3, team: () => [mon("Gemfist", 42), mon("Titanox", 43)],
          intro: ["Heave-ho! My Echoes are tough as anchors! Heavier, too."], winLines: ["Sunk! Like an anchor! Which is what anchors are for, actually."], prize: 1000 } }),
        tr({ id: "hb_hank", x: 24, y: 10, look: L.labcoat, dir: "left", trainer: { id: "hb_hank", name: "SCIENTIST HANK", sight: 3, team: () => [mon("Armorantle", 42), mon("Rivetle", 43)],
          intro: ["For science! And also for prize money!"], winLines: ["Hypothesis: I lose. Result: confirmed. Science works!"], prize: 1000 } }),
      ],
      overlay: () => { ctx.fillStyle = "rgba(255,180,120,0.06)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); },
      onEnter: async () => { TB.banner("Halftone Harbor"); if (TB.CAP4 && TB.flag("CAP_SEAL_4") && !TB.flag("CAP_M05_ON")) await TB.CAP4.m05start(); },
    };
    const plantDoor = m.buildings[3].door;
    plantDoor.cond = () => TB.flag("CAP_M05_ON") || (TB.flag("CAP_M05_DONE") && TB.flag("CAP_S12_ON"));
    plantDoor.blockedText = ["The old printing plant. Chains on the door. A sign: 'CANCELLED.'", "DOCK WORKER BENNY (calling over): Weird lights in there at night! Ghosts? Nah. Probably Redactors. Or ghosts."];
  })();
  inn("hb_inn", "Dockside Healing Inn", L.nurse, "NURSE MARINA", ["Salt air, warm towels. Your Echoes are good as new, sailor."], hbex(HB.inn), "inn");
  room("hb_office", { name: "Harbor Master's Office", exit: hbex(HB.office), floor: "#e8eef8", carpet: "#2a4a9a",
    build: (g) => { put(g, 2, 1, "K"); put(g, 8, 1, "K"); rect(g, 3, 3, 7, 3, "T"); },
    extra: { npcs: [{ id: "hb_ines", x: 5, y: 2, look: L.sailor, dir: "down", talk: async () => { await say("HARBOR MASTER INES", "Villain Echoes hide in the crates. Bring Cape moves. Lots of Cape moves. And Hero Snacks. They LOVE Hero Snacks."); } }] } });
  room("hb_museum", { name: "Glint Museum", w: 13, h: 10, exit: hbex(HB.museum), floor: "#f0e8f8", floor2: "#e0d8ec", wall: "#f8f4fc", carpet: "#7a5ad8",
    build: (g) => { [[2, 2], [5, 2], [7, 2], [10, 2], [2, 5], [10, 5]].forEach(([x, y]) => put(g, x, y, "|")); },
    extra: {
      npcs: [{ id: "hb_opal", x: 6, y: 5, look: L.opal, dir: "down", talk: () => TB.CAP3.opal() }],
      objects: [[2, 2, "#ff5a7a"], [5, 2, "#3cb4ff"], [7, 2, "#7ae07a"], [10, 2, "#f2c232"], [2, 5, "#c87aff"], [10, 5, "#ff9a3a"]].map(([x, y, c]) => ({ x, y, draw: (px, py, t) => {
        TB.rr(px + 8, py + 4, 48, 52, 6, "#e8e0f0", "#3a2a48", 2); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(px + 32, py + 12); ctx.lineTo(px + 46, py + 30); ctx.lineTo(px + 32, py + 48); ctx.lineTo(px + 18, py + 30); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.fillRect(px + 26, py + 22 + Math.sin(t * 3) * 2, 6, 6); }, use: async () => { await say("A gem behind glass. The little card says: 'DO NOT LICK.'"); } })),
    } });

  // ======================================================================
  //  MAYHEM ISLE (town) and MAYHEM MANOR (the Reform Academy)
  // ======================================================================
  const MI = {
    manor: { x: 12, y: 1, w: 10, h: 7, roof: "#5a2a7a", wall: "#d8c8e8", label: "Mayhem Manor" },
    inn: { x: 3, y: 4, w: 5, h: 4, roof: "#d0506a", wall: "#f4e8f0", label: "Healing Inn" },
    shop: { x: 26, y: 4, w: 5, h: 4, roof: "#5a2a7a", wall: "#f0e8f4", label: "Ink Shop" },
  };
  const miex = (b) => out(b, "cap_isle");
  function drawLighthouse(px, py, t) {
    ctx.fillStyle = "#ffffff"; ctx.fillRect(px + 16, py - 120, 32, 176); ctx.fillStyle = "#d8343a"; for (let i = 0; i < 4; i++) ctx.fillRect(px + 16, py - 110 + i * 44, 32, 18);
    ctx.fillStyle = "#ffe08a"; ctx.fillRect(px + 12, py - 140, 40, 22);
    ctx.fillStyle = "rgba(255,240,160,0.25)"; ctx.beginPath(); const a = t; ctx.moveTo(px + 32, py - 130); ctx.lineTo(px + 32 + Math.cos(a) * 300, py - 130 + Math.sin(a) * 60 - 40); ctx.lineTo(px + 32 + Math.cos(a) * 300, py - 130 + Math.sin(a) * 60 + 40); ctx.fill();
  }
  (function () {
    const W = 34, H = 26;
    const g = G(W, H, "~");
    rect(g, 1, 1, W - 2, 19, "=");
    rect(g, 14, 20, 19, 23, "=");
    rect(g, 2, 13, 31, 14, "=");
    rect(g, 3, 16, 9, 18, '"'); rect(g, 24, 16, 30, 18, '"');
    [[10, 10], [23, 10], [6, 13], [27, 13]].forEach(([x, y]) => put(g, x, y, "L"));
    put(g, 31, 3, "|"); put(g, 16, 23, "|");
    put(g, 11, 12, "n");
    TB.MAPS.cap_isle = {
      name: "Mayhem Isle", tiles: strs(g), paved: true, grass: "#a8d0a0", grass2: "#98c090", path: "#e0d0e8", tall: "#7a5aa8", wall: "#8a7a9a", battleBg: "comic", realm: "Capeworth",
      encounters: { rate: 0.12, table: [["Cackleyena", 42, 44, 4], ["Gemfist", 42, 44, 3], ["Gigglet", 42, 44, 3], ["Jestrix", 43, 44, 1]] },
      buildings: [door(MI.manor, "mi_manor", { x: 7, y: 14 }), door(MI.inn, "mi_inn"), door(MI.shop, "mi_shop")],
      signs: [{ x: 11, y: 12, text: ["MAYHEM ISLE. Home of the Reform Academy.", "THE BOARDWALK OF BAD IDEAS runs along the shore. Please keep your bad ideas to yourself."] }],
      warps: [],
      objects: [
        { x: 16, y: 23, draw: (px, py, t) => drawFerry(px, py, t), use: async () => { const p = await choose(["Back to Halftone Harbor", "Stay"], "CAPTAIN RUTH: All aboard for the harbor!"); if (p === 0) await fadeTo("cap_harbor", 16, 19, "up"); } },
        { x: 31, y: 3, draw: (px, py, t) => drawLighthouse(px, py, t), use: async () => { await say("Phoenix Point lighthouse. Its light sweeps over the sea. Something warm and orange nests near the top."); } },
      ],
      npcs: [
        { id: "mi_ponder", x: 9, y: 9, look: L.elder || L.labcoat, dir: "down", talk: async () => { await say("PROFESSOR PONDER", "Hmm-hmm. Think twice, speak once. Unless you're the Queen. She speaks five times."); } },
        { id: "mi_fanfare", x: 25, y: 9, look: L.jester, dir: "down", talk: async () => { await say("THE GREAT FANFARE", "Ta-da! Pick a card! ...Not that one. That's my grocery list."); } },
        { id: "mi_whisper", x: 20, y: 15, look: L.granny2, dir: "up", talk: async () => { await say("MADAME WHISPER", "I heard the Queen still has a doomsday device. She uses it to make toast."); } },
        { id: "mi_lulu", x: 13, y: 15, look: L.student, dir: "right", talk: async () => { await say("ACADEMY STUDENT LULU", "Detention again. I put a whoopee cushion on the Queen's throne. She laughed for an hour."); } },
        { id: "mi_cit", x: 29, y: 12, look: L.villager || L.kid, dir: "left", talk: async () => { const a = S().align || 0; await say("ISLANDER", a >= 30 ? "A hero on Mayhem Isle! Quick, everyone act reformed! ...Oh wait, we are." : a <= -30 ? "You've got the look, darling. Ever thought of enrolling? We do a lovely uniform." : "The skull on the island is decorative. The Queen had it put in. She says every island needs a 'look.'"); } },
        tr({ id: "mi_clarice", x: 6, y: 14, look: L.student, dir: "right", trainer: { id: "mi_clarice", name: "ACADEMY STUDENT CLARICE", sight: 3, team: () => [mon("Cackleyena", 43), mon("Jestrix", 44)],
          intro: ["I'm practicing my villain speech! Want to hear it? Too bad, we're battling!"], winLines: ["That was very educational. I'm going to write an essay about it."], prize: 1100 } }),
        tr({ id: "mi_brick", x: 27, y: 14, look: L.student, dir: "left", trainer: { id: "mi_brick", name: "ACADEMY STUDENT BRICK", sight: 3, team: () => [mon("Gemfist", 43), mon("Titanox", 44)],
          intro: ["I'm learning to say 'please.' It's harder than punching. Please battle me."], winLines: ["Thank you. I said it. That's two words this week."], prize: 1100 } }),
      ],
      onEnter: async () => { TB.banner("Mayhem Isle"); },
    };
  })();
  inn("mi_inn", "Reformed Healing Inn", L.nurse, "NURSE VILLAINELLE", ["Welcome to the Reformed Healing Inn! No traps. We removed all the traps. Mostly."], miex(MI.inn), "inn");
  inn("mi_shop", "Mayhem Isle Ink Shop", L.shop, "SNIDELY JR.", ["Inks for sale! Fair prices! I used to overcharge. I'm better now. Ten percent better."], miex(MI.shop), "shop", ["comicink", "fineink", "herosnack", "sandwich", "tonic"]);
  room("mi_manor", { name: "Mayhem Manor", w: 15, h: 16, exit: miex(MI.manor), floor: "#3a2448", floor2: "#2e1c3a", wall: "#8a2a3a", carpet: "#d8343a",
    build: (g) => { rect(g, 1, 10, 13, 10, "W"); rect(g, 1, 7, 13, 7, "W"); rect(g, 1, 4, 13, 4, "W"); put(g, 7, 10, "c"); put(g, 7, 7, "c"); put(g, 7, 4, "c"); put(g, 1, 12, "K"); put(g, 13, 12, "K"); rect(g, 10, 12, 12, 12, "T"); },
    extra: {
      npcs: [
        { id: "mi_mayhem1", x: 11, y: 11, look: L.mayhem, dir: "left", cond: () => !TB.flag("CAP_MAYHEM_CLEARED"), talk: () => TB.CAP3.mayhemTea() },
        { id: "mi_vex", x: 3, y: 12, look: L.student, dir: "right", talk: () => TB.CAP3.student("vex") },
        { id: "mi_pemberton", x: 4, y: 8, look: L.student, dir: "down", talk: () => TB.CAP3.student("pemberton") },
        { id: "mi_brick2", x: 11, y: 8, look: L.student, dir: "down", talk: () => TB.CAP3.student("lulu") },
        blocker({ id: "mm_jax", x: 7, y: 10, look: L.jester, dir: "down", cond: () => TB.CAP3.mayhemReady() || TB.flag("CAP_SEAL_4"), trainer: { id: "mm_jax", name: "REFORMED JESTER JAX", sight: 2, team: () => [mon("Gigglet", 44), mon("Cackleyena", 44), mon("Jestrix", 45)],
          intro: ["Knock knock! Who's there? A battle! A battle who? A battle YOU'RE IN!"], winLines: ["That joke bombed. So did I. Go on up."], prize: 1300 } }, -1, -1),
        blocker({ id: "mm_lola", x: 7, y: 7, look: L.student, dir: "down", cond: () => TB.CAP3.mayhemReady() || TB.flag("CAP_SEAL_4"), trainer: { id: "mm_lola", name: "REFORMED SAFECRACKER LOLA", sight: 2, team: () => [mon("Minkspy", 44), mon("Gemfist", 45)],
          intro: ["I used to crack safes. Now I crack books. Studying! It's a pun. The Queen grades puns."], winLines: ["Cracked. Me. Not a safe. Me."], prize: 1300 } }, -1, -1),
        blocker({ id: "mm_gemma", x: 7, y: 4, look: L.prefect, dir: "down", cond: () => TB.CAP3.mayhemReady() || TB.flag("CAP_SEAL_4"), trainer: { id: "mm_gemma", name: "HEAD PREFECT GEMMA", sight: 2, team: () => [mon("Strateowl", 45), mon("Cackleyena", 45), mon("Stackit", 45)],
          intro: ["Head Prefect Gemma. Badge polished. Hall pass, please. ...You don't have one. Battle."], winLines: ["Hall pass granted. Retroactively. The Queen is upstairs."], prize: 1400 } }, -1, -1),
        { id: "mayhem", x: 7, y: 2, look: L.mayhem, dir: "down", cond: () => TB.flag("CAP_MAYHEM_CLEARED"), talk: () => TB.CAP3.mayhem() },
      ],
      objects: [],
    } });

  // Lil' Pete hands over the paper for Sally
  (function () {
    const pete = TB.MAPS.cap_alley.npcs.find((n) => n.id === "ga_pete"), base = pete.talk;
    pete.talk = async (n) => {
      if (TB.flag("CAP_SALLY_ON") && !TB.flag("CAP_SALLY_PETE")) {
        TB.setFlag("CAP_SALLY_PETE");
        await say("NEWSIE LIL' PETE", "A paper for Swap-Shop Sally? She does the crossword in pen! Respect. Here, on the house. Tell her seven down is a pun.");
        await notice("Got this morning's Daily Caption!");
        return;
      }
      return base(n);
    };
  })();
  // the parade (CAP-M04) runs from the plaza's onEnter in capeworth.js
  TB.CAP.m04 = () => TB.CAP3.m04();
  // Steele's lobby teleporter and Steele himself are filled in by part 4 (the Sentinel)

  // ======================================================================
  //  the story
  // ======================================================================
  const DOCKS = ["lou", "benny", "sal"];
  TB.CAP3 = {
    // ---------- CAP-M03: Lights Out at Volta Labs ----------
    async m03() {
      await TB.moment("SP-CAP-10");
      await cap("SPARKTON. THE SMARTEST TEN BLOCKS IN THE CITY.");
      await cap("THE STREETLIGHTS HERE HAVE PH.D.S.");
      TB.moment(null);
      await say("(Every light in Sparkton flickers, then goes dark. A siren whoops from Volta Labs.)");
      await say("DR. VOLTA (loudspeaker)", "Attention, Sparkton! This is not a drill! It's a power outage! Which is worse than a drill! Drills are useful! Help!");
      await say("(At the lab doors, two grunts are carrying off a big humming machine part.)");
      await say("REDACTOR GRUNT", "Grab the Amplifier Coil! Admin Null needs it for the Blackout Beam!");
      await say("REDACTOR GRUNT 2", "What does the Blackout Beam do?");
      await say("REDACTOR GRUNT", "Blacks things out. With a beam. Keep up.");
      const t1 = [mon("Rivetle", 40), mon("Gemfist", 40)];
      let r = await TB.battle({ bg: "comic", trainer: { name: "REDACTOR GRUNT", look: L.grunt, team: t1, winLines: ["My Coil! I mean, the Coil! I mean, run!"], prize: 900 } });
      if (r !== "win") { if (r === "lose") await K.lose("cap_m03", t1, "the Volta Labs grunts"); return; }
      const t2 = [mon("Gigglet", 40), mon("Cackleyena", 41)];
      r = await TB.battle({ bg: "comic", trainer: { name: "REDACTOR GRUNT 2", look: L.grunt, team: t2, winLines: ["Okay okay okay! Deal time!"], prize: 900 } });
      if (r !== "win") { if (r === "lose") await K.lose("cap_m03", t2, "the Volta Labs grunts"); return; }
      await say("REDACTOR GRUNT 2", "Wait! Wait! Let's make a deal, kid. Let me take the Coil. I'll give you these secret lab blueprints. Worth a fortune!");
      const c = await choose(["No deals. Hand it over.", "Deal... (then take the Coil anyway)"]);
      if (c === 0) { await say("REDACTOR GRUNT 2", "Rats. Honest people are SO annoying."); await say("(He hands over the Coil and runs.)"); await TB.alignAdd(5); }
      else { await say("REDACTOR GRUNT 2", "You tricked a trickster! That's... honestly impressive. I hate it."); TB.give("fineink", 2); await notice("Got 2 Fine Inks from his pockets."); await TB.alignAdd(-5); }
      await say("(Dr. Volta skids in on rocket roller skates, hair standing straight up with static.)");
      await say("DR. VOLTA", "My Coil! You saved my Coil! It's a 9,000-volt Amplifier Coil! Hand-wound! I named it Gerald.");
      await say("DR. VOLTA", "If they'd taken it, they could have powered a beam big enough to blank the whole sky!");
      await say("DR. VOLTA", "But Sparkton's still dark. The grunts jammed all three street generators. My lab assistants are guarding them. Very seriously. Too seriously.");
      await say("DR. VOLTA", "Get the generators running, help out around town, then come find me in the generator room. Then we'll battle! Eureka-ish!");
      TB.give("fineink", 5); await notice("Got 5 Fine Inks!");
      await cap("MEANWHILE, IN THE DARK ROOM...");
      await say("ADMIN NULL", "They lost the Coil? No matter. Our backup plan is—");
      await cap("MEANWHILE, IN AN EVEN DARKER ROOM...");
      await say("ADMIN NULL", "You can't 'meanwhile' me in my OWN scene!");
      TB.setFlag("CAP_M03_DONE");
      TB.save();
    },
    async generator(gn) {
      if (!TB.flag("CAP_M03_DONE")) { await say("A street generator. It hums happily."); return; }
      if (TB.flag(gn.flag)) { await say("The generator hums. VRRMMM. Science!"); return; }
      if (!beat(gn.id)) { await say("A lab assistant is guarding it. Very seriously. Too seriously. (Battle them first.)"); return; }
      TB.setFlag(gn.flag);
      await say("(You pull the big lever. VRRRMMM-KLUNK! The generator roars to life.)");
      const n = GENS.filter((g) => TB.flag(g.flag)).length;
      await notice("Generators running: " + n + " of 3");
      if (n === 3) await say("(All over Sparkton, the streetlights blink back on. Somewhere, a toaster pops.)");
    },
    async sally() {
      if (TB.flag("CAP_SALLY_DONE")) { await say("SWAP-SHOP SALLY", "Trades both ways, here every day! Except when I skate. Then I'm here, but blurry."); return; }
      if (!TB.flag("CAP_M03_DONE")) { await say("SWAP-SHOP SALLY", "Lights are out, kid! No trades in the dark. You might trade me a sock."); return; }
      if (!TB.flag("CAP_SALLY_ON")) {
        TB.setFlag("CAP_SALLY_ON");
        await say("SWAP-SHOP SALLY", "Swap-Shop Sally! I trade anything for anything. Today I want ONE thing: this morning's Daily Caption, from Lil' Pete in Gutter Alley.");
        await say("SWAP-SHOP SALLY", "Not for the news. For the crossword. Somebody keeps putting puns in it. I NEED to know.");
        return;
      }
      if (!TB.flag("CAP_SALLY_PAPER")) {
        if (TB.flag("CAP_SALLY_PETE")) { TB.setFlag("CAP_SALLY_PAPER"); }
        else { await say("SWAP-SHOP SALLY", "Lil' Pete! Gutter Alley! The newsie with the loud voice and the louder hat!"); return; }
      }
      TB.setFlag("CAP_SALLY_DONE");
      await say("SWAP-SHOP SALLY", "The paper! Seven down... 'Justi-tea.' OH, that's GOOD. Here, a swap's a swap.");
      TB.give("fineink", 3); TB.give("herosnack", 3);
      await notice("Got 3 Fine Inks and 3 Hero Snacks!");
    },
    async thrust() {
      if (TB.flag("CAP_RANGE_DONE")) {
        await say("MAX THRUST", "Palm out! Power up! BLAM! ...Sorry. Habit. Armorantles learn Repulse Beam from me, once you've got the Spark Seal. Just ask.");
        return;
      }
      if (!TB.flag("CAP_M03_DONE")) { await say("MAX THRUST", "Range is closed! No power, no targets! I'm just standing here going 'blam' quietly."); return; }
      await say("MAX THRUST", "Test Range! Five targets, five shots. I call the target, you hit it. Four out of five and you pass!");
      const p = await choose(["Let's go!", "Not yet"]);
      if (p !== 0) return;
      const names = ["LEFT", "MIDDLE", "RIGHT"];
      const seq = [0, 2, 1, 1, 0];
      let hits = 0;
      for (const s of seq) {
        await say("MAX THRUST", "Target: " + names[s] + "! BLAM IT!");
        const c = await choose(["Left", "Middle", "Right"]);
        if (c === s) { hits++; await say("(BLAM! Bullseye!)"); } else await say("(FWOOSH. You hit the wall. The wall says OUCH in big letters.)");
      }
      if (hits >= 4) { TB.setFlag("CAP_RANGE_DONE"); await say("MAX THRUST", hits + " out of 5! You pass! Here's your Range Badge. It's a sticker. It's a GREAT sticker."); S().coins += 600; await notice("Got 600 coins!"); }
      else await say("MAX THRUST", hits + " out of 5. Close! Listen for the call, then BLAM. Try again!");
    },
    voltaChecklist() {
      return [
        { name: "Lights Out at Volta Labs", how: "Stop the grunts at the lab doors", now: TB.flag("CAP_M03_DONE") ? 1 : 0, need: 1 },
        { name: "Restart the generators", how: "Three street generators, each guarded by a lab assistant", now: GENS.filter((g) => TB.flag(g.flag)).length, need: 3 },
        { name: "Swap-Shop Sally's trade", how: "Bring her today's Daily Caption from Lil' Pete in Gutter Alley", now: TB.flag("CAP_SALLY_DONE") ? 1 : 0, need: 1 },
        { name: "Max Thrust's Test Range", how: "Hit 4 of 5 targets", now: TB.flag("CAP_RANGE_DONE") ? 1 : 0, need: 1 },
      ];
    },
    voltaReady() { return this.voltaChecklist().every(K.done); },
    async labGuard() {
      await say("LAB ASSISTANT", "The generator room's sealed until Sparkton has power and the Doctor's errands are done. Her rules. She wrote them on her arm.");
      for (const c of this.voltaChecklist()) await say((K.done(c) ? "✓ " : "○ ") + c.name + ": " + c.how + " (" + Math.min(c.now, c.need) + "/" + c.need + ")");
    },
    async relay(r) {
      if (TB.flag("CAP_LAB_ON")) { await say("The " + r.name + " relay hums. Lovely."); return; }
      if (!["sl_igor", "sl_priya", "sl_max"].every(beat)) { await say("A relay labeled " + r.name + ". Dr. Volta says: 'Not yet! Testing first!'"); return; }
      const got = S().capRelay = S().capRelay || [];
      got.push(r.name);
      if (got[got.length - 1] !== RELAY_ORDER[got.length - 1]) { S().capRelay = []; await say("FZZT! (Every relay sputters out. Your hair stands up a little.)"); await say("DR. VOLTA", "Wrong order! The note says: start small, get louder, end with the biggest boom!"); return; }
      await say("(" + r.name + "! The relay lights up.)");
      if (got.length === 3) {
        TB.setFlag("CAP_LAB_ON");
        await say("(The lab floods with light. Every machine hums at once.)");
        await say("DR. VOLTA", "YES! YES! Do you hear that hum? That's the hum of SCIENCE!");
      }
    },
    async volta() {
      if (TB.flag("CAP_SEAL_3")) { await say("DR. VOLTA", "Hello again! Don't touch the red button! Don't touch the blue one either! Touch nothing!"); return; }
      if (!this.voltaReady() || !["sl_igor", "sl_priya", "sl_max"].every(beat)) { await say("DR. VOLTA", "Not yet, not yet! Check your Journal. I made you a list. I love lists."); return; }
      if (!TB.flag("CAP_LAB_ON")) { await say("DR. VOLTA", "Generator room! Three relays: BANG, KRAKOW, KA-BOOM. Power them in the right order and ZAP, the lab comes back! Wrong order and... also ZAP. A different, worse zap."); return; }
      if (!TB.flag("CAP_VOLTA_TALK")) {
        TB.setFlag("CAP_VOLTA_TALK");
        await say("DR. VOLTA", "You know, I always wanted to be a hero. Cape. Mask. Dramatic landings. But every time trouble came, I was in here building something.");
        await say("DR. VOLTA", "Is that... a hero? Or just a nerd with a wrench?");
        const c = await choose(["Your inventions save people. That's heroic.", "Can't you be both?"]);
        await say("DR. VOLTA", c === 0 ? "...Huh. Huh! I'm going to write that on the whiteboard." : "Both! A nerd hero! A hero nerd! Oh, I need a logo.");
      }
      const p = await choose(["Battle!", "Not yet."], "Battle Dr. Volta for the Spark Seal?");
      if (p !== 0) return;
      await say("DR. VOLTA", "Now! Let's test your circuits! Charging up to... I'll say a big number. Lots of volts!");
      const team = [mon("Rivetle", 42), mon("Boltneck", 43), mon("Dashadillo", 43), mon("Armorantle", 45)];
      const r = await TB.battle({ bg: "comic", trainer: { name: "DR. VOLTA", look: L.volta, team, lastLine: "Armorantle! Full power! Eureka!",
        winLines: ["Overloaded! Fried! Gloriously defeated! Write that down. No, I'll write it down."], loseLines: ["Ha! Science wins! Science always wins eventually. Try again!"], prize: 4400 } });
      if (r !== "win") { if (r === "lose") await K.lose("volta", team, "Dr. Volta"); return; }
      TB.setFlag("CAP_SEAL_3"); S().seals = (S().seals || 0) + 1;
      await TB.moment("SP-CAP-11", "flash");
      await notice("Got the Spark Seal!");
      TB.moment(null);
      await say("DR. VOLTA", "The Spark Seal! It's conductive. Don't lick it. It teaches Glide, but you glide already, so here: 500 coins.");
      S().coins += 500;
      await say("DR. VOLTA", "Oh! Max Thrust teaches Repulse Beam to Armorantles now. And the harbor road south is open. Go see the sea! It's very wet.");
      TB.save();
    },
    // ---------- CAP-M04: the Hero Day Heist ----------
    async m04() {
      TB.setFlag("CAP_M04_DONE");
      await TB.moment("SP-CAP-12");
      await cap("HERO DAY! THE BIGGEST PARADE IN CAPEWORTH!");
      await cap("BALLOONS! BANDS! A FLOAT SHAPED LIKE A GIANT SANDWICH!");
      TB.moment(null);
      await say("CAPTAIN VALOR", "Citizens of Capeworth! Stand tall! Today we celebrate every hero! Big ones, small ones, and the ones who just hold the door open!");
      await say("(Every giant screen in the plaza crackles. A monocle fills them.)");
      await say("ADMIN NULL", "Greetings, Capeworth. Do not adjust your screens. I have adjusted them for you. I am Admin Null. And for once, you will all listen to me. From beginning to end.");
      await say("ADMIN NULL", "Chapter One. I was born on a gloomy Tuesday, the youngest of eleven—");
      await say("MARCHING BAND", "(BWAAAAMP! BA-DUM BA-DUM!)");
      await say("ADMIN NULL", "STOP THE TUBAS. STOP THE TUBAS AT ONCE. ...Fine. The short version. While you were watching balloons, my Redactors visited the Sentinel. The Valor Taleshard is MINE.");
      await say("(Gasps. High above, the Sentinel's lights flicker. The Valor Signal fades to blank.)");
      await say("ADMIN NULL", "Without it, Capeworth will fade. No heroes. No villains. Only quiet. Blessed, wonderful quiet, where no one interrupts anyone ever ag—");
      await cap("AND THEN THE SCREENS CUT OUT!");
      await say("(Commissioner Steele marches up: grey mustache, trench coat, a badge polished like a mirror.)");
      await say("COMMISSIONER STEELE", "Nobody panic. Panic is not in the procedure. Officer Brightly. Report.");
      await say("OFFICER BREE BRIGHTLY", "The thieves left this in the Vault, sir. A calling card.");
      await say("(A playing card with a crown and a cackling grin: Queen Mayhem's old symbol.)");
      await say("CITIZEN", "It's Queen Mayhem! I KNEW she never really reformed! Once a villain, always a villain!");
      await say("DASH DAWSON", "Wait, wait. She's been running a school for years! It doesn't add up!");
      await say("CROWD", "BOOOO! MAYHEM! BOOOO!");
      const c = await choose(["Stop! Nobody's proven anything!", "BOOOO!"]);
      if (c === 0) { await say("COMMISSIONER STEELE", "...The kid's right. By the book: evidence first, opinions second."); await say("CITIZEN", "Hmph. Well. I suppose. (quietly) Sorry, everyone."); await TB.alignAdd(10); }
      else { TB.setFlag("CAP_BOOED"); await say("DASH DAWSON", "Hey! Not cool! You don't even know her!"); await say("COMMISSIONER STEELE", "Settle down, everyone. Booing isn't evidence either."); await TB.alignAdd(-10); }
      await say("COMMISSIONER STEELE", "Echoweaver. You've met three of our Chapter Masters. They speak well of you. I need someone to go to Mayhem Isle and find out what really happened.");
      await say("COMMISSIONER STEELE", "The ferry leaves from Halftone Harbor, south of Sparkton. Captain Ruth only takes passengers with a Ferry Pass. The dockworkers hand those out. Help them. Then ask Queen Mayhem yourself. And be polite. She bites. Verbally.");
      await cap("MEANWHILE, ON AN ISLAND SHAPED SUSPICIOUSLY LIKE A SKULL...");
      await cap("(IT'S ACTUALLY A VERY NICE ISLAND. THE SKULL IS JUST DECORATIVE.)");
      TB.save();
    },
    // ---------- Halftone Harbor: dockworkers, the ferry, Opal ----------
    async dock(who) {
      const flag = "CAP_DOCK_" + who.toUpperCase();
      const nm = { lou: "BIG LOU", benny: "DOCK WORKER BENNY", sal: "OLD SALT SAL" }[who];
      if (TB.flag(flag)) { await say(nm, { lou: "Lift, swing, drop. The crane and me, we got a rhythm again. Thanks to you.", benny: "Weird lights at the old printing plant, nights. Ghosts? Nah. Probably Redactors. Or ghosts.", sal: "Caught a Pebblox once. Thought it was a fish. It was very confusing for both of us." }[who]); return; }
      if (!TB.flag("CAP_M04_DONE")) { await say(nm, { lou: "Lift, swing, drop. Lift, swing, drop.", benny: "Busy, kid. Crates don't stack themselves. Well. Some do. Those are Pebblox.", sal: "Fishing. Shh." }[who]); return; }
      if (who === "lou") {
        await say("BIG LOU", "Kid! A crate's swinging off my crane, and there's a Pebblox napping right under it! I can't stop the swing!");
        const c = await choose(["Grab the rope!", "Wake the Pebblox!"]);
        await say(c === 0 ? "(You grab the rope and dig in your heels. The crate stops an inch above the Pebblox's head. It doesn't wake up.)" : "(You shake the Pebblox. It wakes up grumpy and takes a swing at you, but it rolls out of the way just in time.)");
        if (c === 1) { const r = await TB.battle({ wild: raw("Pebblox", 42), bg: "comic", redeem: true }); if (r === "lose") { await TB.whiteout(); return; } }
      } else if (who === "benny") {
        await say("DOCK WORKER BENNY", "Something's living in my crates. It giggles. It eats the packing peanuts. Please make it stop giggling.");
        await say("(You pry open the noisiest crate.)");
        const r = await TB.battle({ wild: raw("Cackleyena", 42), bg: "comic", redeem: true });
        if (r === "lose") { await TB.whiteout(); return; }
        await say("DOCK WORKER BENNY", "Quiet! Beautiful, beautiful quiet. I mean... not too quiet. Not Admin Null quiet. Just normal quiet.");
      } else {
        await say("OLD SALT SAL", "Something big's on my line! Too big! Help me reel!");
        await say("(You both pull. Up comes... an umbrella. With an Echo under it.)");
        const r = await TB.battle({ wild: raw("Puffbrella", 42), bg: "comic", redeem: true });
        if (r === "lose") { await TB.whiteout(); return; }
        await say("OLD SALT SAL", "Not a fish. Never a fish. Thanks, kid.");
      }
      TB.setFlag(flag);
      const n = DOCKS.filter((d) => TB.flag("CAP_DOCK_" + d.toUpperCase())).length;
      await say(nm, "Here, I'll punch your Ferry Pass card. Captain Ruth counts the holes.");
      await notice("Ferry Pass punches: " + n + " of 3");
    },
    async ferry() {
      if (TB.flag("CAP_FERRY")) {
        const p = await choose(["To Mayhem Isle", "Stay"], "CAPTAIN RUTH: All aboard for Mayhem Isle! The island's nice. The skull's just for show.");
        if (p === 0) await fadeTo("cap_isle", 16, 21, "up");
        return;
      }
      if (!TB.flag("CAP_M04_DONE")) { await say("CAPTAIN RUTH", "Ferry's for passengers with a pass, kid. Mayhem Isle isn't a field trip. Well. Sometimes it is. The Academy does tours."); return; }
      const n = DOCKS.filter((d) => TB.flag("CAP_DOCK_" + d.toUpperCase())).length;
      if (n < 3) { await say("CAPTAIN RUTH", "Steele sent you? Good. Rules are rules, though. Three punches on your Ferry Pass card: Big Lou by the crane, Benny by the crates, Old Salt Sal on the west pier. You've got " + n + "."); return; }
      TB.setFlag("CAP_FERRY"); TB.give("ferrypass", 1);
      await say("CAPTAIN RUTH", "Three punches! Welcome aboard, Echoweaver.");
      await notice("Got the Ferry Pass!");
      await fadeTo("cap_isle", 16, 21, "up");
      await say("(The ferry bumps the dock. A purple mansion on the hill has a skull-shaped door knocker. It says 'Please wipe your feet.')");
    },
    async opal() {
      if (TB.flag("CAP_OPAL_DONE")) { await say("CURATOR OPAL GLINT", "Gems! Glorious gems! Look but don't lick. People lick. I don't know why."); return; }
      if (!TB.flag("CAP_M04_DONE")) { await say("CURATOR OPAL GLINT", "Gems! Glorious gems! Look but don't lick."); return; }
      await say("CURATOR OPAL GLINT", "Darling, the city's in a panic and my night guard went home to watch the news. Would you do the night patrol? Something keeps 'borrowing' my gems.");
      const p = await choose(["Start the patrol", "Later"]);
      if (p !== 0) return;
      await TB.fade(300, true); await TB.fade(300, false);
      await say("(Night. The museum is dark. Somewhere, something giggles.)");
      const rooms = [["The Ruby Room", "The Sapphire Hall"], ["Under the dinosaur", "Behind the gift shop"], ["The skylight", "The gem vault"]];
      const right = [1, 0, 1];
      for (let i = 0; i < 3; i++) {
        const c = await choose(rooms[i], "Where's the giggling coming from?");
        if (c === right[i]) await say(["(Footprints! Tiny, sticky ones. They lead on.)", "(A dropped emerald, and more footprints!)", "(There it is! A Gemfist with its cheeks stuffed full of sapphires!)"][i]);
        else { await say("(Nothing here but a very fancy rock. You double back.)"); i--; if (Math.random() < 0.5) { const r = await TB.battle({ wild: raw("Gigglet", 42), bg: "comicnight", redeem: true }); if (r === "lose") { await TB.whiteout(); return; } } }
      }
      const r = await TB.battle({ wild: raw("Gemfist", 43), bg: "comicnight", redeem: true });
      if (r === "lose") { await TB.whiteout(); return; }
      TB.setFlag("CAP_OPAL_DONE");
      await say("CURATOR OPAL GLINT", "My sapphires! Slightly damp. That's fine. Darling, you're a treasure. Here's a little one for you. A very little one. Fine, a medium one.");
      S().coins += 1200; TB.give("fineink", 2);
      await notice("Got 1,200 coins and 2 Fine Inks!");
    },
    // ---------- Mayhem Manor: tea, the forged card, the gauntlet, the Queen ----------
    async mayhemTea() {
      if (!TB.flag("CAP_MAYHEM_TEA")) {
        TB.setFlag("CAP_MAYHEM_TEA");
        await TB.moment("SP-CAP-13");
        await say("(A tall woman in a crown and a black-and-red diamond gown pours tea.)");
        TB.moment(null);
        await say("QUEEN MAYHEM", "Well, well. Steele sent a child. How very... efficient of him. Sit, darling. Tea? It isn't poisoned. I gave that up along with world domination.");
        await say("QUEEN MAYHEM", "Chaos is just creativity without a permission slip. These days I fill out the slip.");
        const c = await choose(["Did you steal the Taleshard?", "I don't think you did it."]);
        await say("QUEEN MAYHEM", c === 0 ? "Straight to the point! I adore it. No, darling." : "...Oh. Well. That's new. Thank you.");
        if (TB.flag("CAP_BOOED")) await say("QUEEN MAYHEM", "I saw the news, you know. A certain someone booing in the crowd. Don't worry. I booed people for twenty years. I'm only a little offended.");
        await say("QUEEN MAYHEM", "Show me this calling card. ...Ha! A forgery. And a bad one. My grin has three teeth on each side. This one has four. Amateurs.");
        await say("QUEEN MAYHEM", "But the city won't take my word. You need proof. Find the forger. My students hear everything. Ask around the halls.");
        return;
      }
      if (TB.flag("CAP_PEMBERTON")) return this.clear();
      await say("QUEEN MAYHEM", "Find the forger, darling. Three teeth. Not four. My students hear everything.");
    },
    async student(who) {
      if (!TB.flag("CAP_MAYHEM_TEA")) { await say("ACADEMY STUDENT", "Have you met the Queen? She's by the fireplace. She likes visitors. She LOVES visitors who wipe their feet."); return; }
      if (who === "vex") { TB.setFlag("CAP_ASKED_VEX"); await say("ACADEMY STUDENT VEX", "I used to be the Purple Puddle. Now I'm studying to be a florist. Forger? Ask Pemberton. He's the best drawer in class. He's been weird all week."); return; }
      if (who === "lulu") { TB.setFlag("CAP_ASKED_LULU"); await say("ACADEMY STUDENT", "A grey-hoodie guy came by last week. Asked who draws best. Paid in pizza coupons. We all pointed at Pemberton. Sorry, Pemberton."); return; }
      if (TB.flag("CAP_PEMBERTON")) { await say("PEMBERTON", "I'm drawing a comic about you! You have nine fingers in it. I'm still learning hands."); return; }
      if (!TB.flag("CAP_ASKED_VEX") && !TB.flag("CAP_ASKED_LULU")) { await say("PEMBERTON", "Oh! Hi! I'm drawing. Just drawing. Normal drawing. Of normal things. Not cards."); return; }
      await say("PEMBERTON", "...You know. Don't you. Okay. OKAY.");
      await say("PEMBERTON", "I'm sorry! A grunt paid me to draw 'Queen Mayhem's card.' He said it was for a costume party! I like drawing! I didn't know!");
      await say("(He holds out a crumpled receipt: 'ONE (1) CARD, VILLAINOUS. — Gary, Redactor (Admin Null's team).')");
      const c = await choose(["It's okay. You told the truth.", "You should tell the Queen yourself."]);
      await say("PEMBERTON", c === 0 ? "I did, didn't I? Is this... what reforming feels like?" : "Gulp. Okay. Okay. Brave face.");
      TB.setFlag("CAP_PEMBERTON");
      await notice("Got Gary's receipt! Show the Queen.");
    },
    async clear() {
      if (TB.flag("CAP_MAYHEM_CLEARED")) return;
      await say("QUEEN MAYHEM", "Pemberton! You drew my card... with FOUR teeth? ...And then you confessed. Darling, that's the best thing you've done all term.");
      await say("QUEEN MAYHEM", "Gold star. Also, detention. Both. Balance is everything.");
      await say("(You call Commissioner Steele on the Pageturner and read him the receipt.)");
      await say("COMMISSIONER STEELE (Pageturner)", "Receipt's real. Queen Mayhem is cleared. By the book. Tell her... I'm sorry.");
      await say("QUEEN MAYHEM", "Steele said SORRY? Somebody write that down. Somebody frame it!");
      await say("QUEEN MAYHEM", "Now. You cleared my name, so let me clear your schedule. My prefects will test you on the stairs first. Academy rules. Then come up and battle me. I fight with my mind these days, darling. It's so much tidier.");
      TB.setFlag("CAP_MAYHEM_CLEARED");
      TB.save();
    },
    mayhemChecklist() {
      return [
        { name: "The Hero Day Heist", how: "Be at the parade in Splash Page Plaza", now: TB.flag("CAP_M04_DONE") ? 1 : 0, need: 1 },
        { name: "The Ferry Pass", how: "Help Big Lou, Benny and Old Salt Sal at Halftone Harbor", now: DOCKS.filter((d) => TB.flag("CAP_DOCK_" + d.toUpperCase())).length, need: 3 },
        { name: "Curator Opal's night patrol", how: "The Glint Museum, Halftone Harbor", now: TB.flag("CAP_OPAL_DONE") ? 1 : 0, need: 1 },
        { name: "Clear the Queen's name", how: "Find the forger in Mayhem Manor", now: TB.flag("CAP_MAYHEM_CLEARED") ? 1 : 0, need: 1 },
      ];
    },
    mayhemReady() { return this.mayhemChecklist().every(K.done); },
    async mayhem() {
      if (TB.flag("CAP_SEAL_4")) {
        if (TB.CAP4 && TB.CAP4.mayhemAfter) return TB.CAP4.mayhemAfter();
        await say("QUEEN MAYHEM", "Darling! Come for tea? Come for riddles? Come for both. It's a two-for-one."); return;
      }
      if (!this.mayhemReady() || ["mm_jax", "mm_lola", "mm_gemma"].some((id) => !beat(id))) { await say("QUEEN MAYHEM", "My prefects first, darling. And Opal's patrol, and those dockworkers. Check your little Journal."); return; }
      const p = await choose(["Battle!", "Not yet."], "Battle Queen Mayhem for the Mayhem Seal?");
      if (p !== 0) { await say("QUEEN MAYHEM", "Take your time. Villains are patient. Reformed ones even more so."); return; }
      const team = [mon("Cackleyena", 45), mon("Strateowl", 46), mon("Stackit", 46), mon("Jestrix", 48)];
      const r = await TB.battle({ bg: "comic", trainer: { name: "QUEEN MAYHEM", look: L.mayhem, team, lastLine: "Jestrix, darling. Curtain call.",
        winLines: ["Checkmate. Mine, I mean. Delicious."], loseLines: ["Darling, losing is just winning that took a nap. Wake it up and come back."], prize: 4800 } });
      if (r !== "win") { if (r === "lose") await K.lose("mayhem", team, "Queen Mayhem"); return; }
      TB.setFlag("CAP_SEAL_4"); S().seals = (S().seals || 0) + 1;
      await TB.moment("SP-CAP-14", "flash");
      await notice("Got the Mayhem Seal!");
      TB.moment(null);
      await say("QUEEN MAYHEM", "The Mayhem Seal. I designed it myself. Note the three teeth. It teaches Surf, which you hardly need. 500 coins instead. Don't spend it all on tea.");
      S().coins += 500;
      await say("QUEEN MAYHEM", "A tip for your hyenas: Cackleyenas grow up by causing a fuss. And a Jestrix needs a Wild Card. The Great Fanfare has one. Ask nicely.");
      await say("QUEEN MAYHEM", "Now, go find Null. Halftone Harbor, the old printing plant. The Cancelled Issue. I'll meet you there.");
      TB.save();
    },
    journalRows() {
      const rows = [];
      if (!TB.flag("CAP_SEAL_2")) return rows;
      if (!TB.flag("CAP_SEAL_3")) {
        rows.push({ label: "Dr. Volta's Spark Seal", sub: "Sparkton is east of Rooftop Run. Finish these, then the lab gauntlet and the relays" });
        rows.push(...K.rows(this.voltaChecklist()));
        if (this.voltaReady()) rows.push({ label: "○ Volta Labs gauntlet", sub: "Igor, Intern Priya and Max Thrust, then the relays and Dr. Volta", right: ["sl_igor", "sl_priya", "sl_max"].filter(beat).length + " / 3" });
        return rows;
      }
      rows.push({ label: "✓ Spark Seal", sub: "Earned from Dr. Volta in Volta Labs", dim: true });
      if (!TB.flag("CAP_SEAL_4")) {
        rows.push({ label: "Queen Mayhem's Mayhem Seal", sub: TB.flag("CAP_M04_DONE") ? "Halftone Harbor is south of Sparkton; the ferry goes to Mayhem Isle" : "Something big is happening in Splash Page Plaza. Go see!" });
        rows.push(...K.rows(this.mayhemChecklist()));
        if (this.mayhemReady()) rows.push({ label: "○ Reform Academy gauntlet", sub: "Jax, Lola and Head Prefect Gemma in Mayhem Manor", right: ["mm_jax", "mm_lola", "mm_gemma"].filter(beat).length + " / 3" });
      } else rows.push({ label: "✓ Mayhem Seal", sub: "Earned from Queen Mayhem in Mayhem Manor", dim: true });
      return rows;
    },
  };
  TB.CAP_JOURNAL.push(() => TB.CAP3.journalRows());
})(window.TB);

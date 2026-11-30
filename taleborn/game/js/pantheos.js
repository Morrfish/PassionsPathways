// Taleborn: Pantheos part 1 (owner 2026-11-30: "Can we go ahead and just build the remainder of the game?").
// The Sky Realm of the old stories: the Rift Gate's new stop, the Threshold and the Pilgrim's Stair (arrival route),
// PAN-M01, the Offerings twist (PAN-M02: shrines, riddles, and Offerings to wild Echoes), Concordia (ten buildings,
// High Archon Selene, PAN-M01b), the Span of Laurels, Delphos Rise, and Oracle Delphine's Laurel Seal (checklist,
// the Spring's blots, acolyte gauntlet, PAN-C1).
// Story source: story/05_PANTHEOS.md (Sections 1-5, 12, 14 and "Realm layout" at the end).
// Respect rule (Section 17.1): these are the old stories people told about the sky. No deity appears as a character,
// and no faith is made fun of; the Echoes are inspired by the tales, and the people here are their keepers.
// Levels: Pantheos is built as the fourth Realm, so its teams continue Toonvale's ladder (Seal aces 68, 71, 74, 76).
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
    thea: { shirt: "#f4f0e6", hair: "#5a3a2a", pants: "#c8a040", apron: "#e8d8b0" },
    selene: { shirt: "#fbf6ea", hair: "#2a2a3a", pants: "#c8a040", hat: "#e8c060" },
    ianus: { shirt: "#d8d0c0", hair: "#9a9a9a", beard: "#c8c8c8", pants: "#8a7a6a" },
    kallias: { shirt: "#c8b898", hair: "#e8e8e8", beard: "#ffffff", pants: "#8a6a4a" },
    delphine: { shirt: "#e8f0f4", hair: "#3a2a1a", pants: "#8ab0c8", hat: "#5a9a4a" },
    acolyte: { shirt: "#f4f4f4", hair: "#3a2a1a", pants: "#c8c8c8" },
    pilgrim: { shirt: "#c8a878", hair: "#4a3a2a", hat: "#e8d8b0", pants: "#6a5a4a" },
    greek: { shirt: "#f4f4f4", hair: "#2a1a10", pants: "#3c6ef0", hat: "#5a9a4a" },
    egypt: { shirt: "#f4ecd0", hair: "#1a1a1a", pants: "#c8a040", hat: "#2a6ab0" },
    norse: { shirt: "#6a4a3a", hair: "#e8c070", pants: "#4a4a5a", beard: "#e8c070" },
    china: { shirt: "#d8343a", hair: "#1a1a1a", pants: "#2a2a2a", apron: "#f2c232" },
    celt: { shirt: "#3a8a4a", hair: "#c8602a", pants: "#5a4a3a" },
    meso: { shirt: "#2ab0a0", hair: "#1a1a1a", pants: "#f4f0e0", hat: "#e8402a" },
    potter: { shirt: "#c8703a", hair: "#3a2a1a", apron: "#e8d8b8", pants: "#5a4a3a" },
    scholar: { shirt: "#e8e0d0", hair: "#5a3a2a", pants: "#6a5a8a", glasses: true },
  });

  // ---------- items ----------
  TB.ITEMS.ichorink = { name: "Ichor Ink", desc: "Shimmering gold Ink from the sky. Much stronger in Pantheos.", ink: 1.0, realmInk: "Pantheos", price: 450 };
  TB.ITEMS.olive = { name: "Olive Sprig", desc: "An Offering. The owls of Delphos love it: wisdom and peace in the old Greek tales.", offering: true, price: 150 };
  TB.ITEMS.goldleaf = { name: "Gold Leaf", desc: "An Offering. The jackals of Sunreed love its shine, like the sun on the river.", offering: true, price: 250 };
  TB.ITEMS.brightfeather = { name: "Bright Feather", desc: "An Offering. The wolves of the north love it, like the ravens in their tales.", offering: true, price: 200 };
  TB.ITEMS.osmanthus = { name: "Osmanthus Blossom", desc: "An Offering. The moon rabbits love it. It blooms by the moon's own tree.", offering: true, price: 300 };
  TB.ITEMS.honeycomb = { name: "Honeycomb", desc: "An Offering. Goats, stags, and anything that sits by a warm hearth love honey.", offering: true, price: 150 };
  TB.ITEMS.offeringpouch = { name: "Offering Pouch", desc: "Thea's gift. Every Echoweaver in Pantheos carries one. It smells faintly of honey.", key: true, price: 0 };
  TB.ITEMS.skypass = { name: "Sky Bridge Pass", desc: "A carved stone pass from High Archon Selene. The Bridgewardens let you cross any open Span.", key: true, price: 0 };
  TB.ITEMS.nectarcake = { name: "Nectar Cake", desc: "From the Bakery of Many Breads. Sticky, golden, and very filling. Restores 100 HP.", heal: 100, price: 450 };
  const OFFERINGS = ["olive", "goldleaf", "brightfeather", "osmanthus", "honeycomb"];
  // which Offering each Echo family loves (PAN-M02)
  TB.PAN_LOVES = { Hootlet: "olive", Duatpup: "goldleaf", Gleipup: "brightfeather", Mochibun: "osmanthus", Fawnling: "honeycomb", Hearthling: "honeycomb", Bleatbolt: "honeycomb", Cloudcolt: "olive" };

  // ---------- the Offerings twist: give a wild Echo the gift it loves and the Rune Ring zone doubles ----------
  const prevHook = TB.wildHook;
  TB.wildHook = async function (m) {
    const map = TB.world.map;
    if (!map || map.realm !== "Pantheos") return prevHook ? prevHook.apply(this, arguments) : null;
    const c = TB.CREATURES[m.species];
    if (!TB.flag("PAN_OFFERINGS_LEARNED") || !c || !TB.PAN_LOVES[c.line]) return null;
    const have = OFFERINGS.filter((k) => S().bag[k] > 0);
    if (!have.length) return null;
    const p = await choose(have.map((k) => "Offer a " + TB.ITEMS[k].name + " (" + S().bag[k] + ")").concat(["No Offering"]), "A wild " + c.name + "! Say hello properly?");
    if (p < 0 || p >= have.length) return null;
    const k = have[p];
    S().bag[k]--;
    if (k !== TB.PAN_LOVES[c.line]) { await say("(The " + c.name + " sniffs the " + TB.ITEMS[k].name + " politely. It isn't what it loves. Kallias on the Storyteller's Steps knows every Echo's favorite gift.)"); return null; }
    await say("(The " + c.name + " takes the " + TB.ITEMS[k].name + " and bows its head. It trusts you! The Rune Ring's zone will be much bigger.)");
    return { trust: true, after: async (res) => { if (res === "caught") { S().panTrusted = (S().panTrusted || 0) + 1; } } };
  };

  // ---------- shrines: an Offering, a riddle, then the shrine's Echo comes down ----------
  TB.PAN_SHRINES = {
    first: { name: "Shrine of First Offerings", offer: "olive", echo: () => raw("Hootlet", 62),
      riddle: ["I have eyes that shine at night, a head that turns almost all the way round,", "and wisdom in my feathers. What am I?"], opts: ["An owl.", "A cat.", "A lighthouse."], ans: 0 },
    stair: { name: "Stair Shrine", offer: "honeycomb", echo: () => raw("Hearthling", 63),
      riddle: ["I sleep in every home and wake when you feed me.", "I cook your bread and warm your toes. What am I?"], opts: ["A hearth fire.", "A cat.", "A blanket."], ans: 0 },
    agora: { name: "Laurel Agora Shrine", offer: "olive", echo: () => raw(Math.random() < 0.3 ? "Strateowl" : "Hootlet", 64),
      riddle: ["I am given to winners and to peacemakers.", "I am a leaf, but I am also a crown."], opts: ["A laurel wreath.", "A golden helmet.", "A sun hat."], ans: 0 },
  };
  async function shrine(key) {
    const s = TB.PAN_SHRINES[key];
    if (!TB.flag("PAN_OFFERINGS_LEARNED")) { await say("(A bronze offering bowl on a little stone shrine. It's quiet. Shrine Keeper Thea in Concordia can teach you the Offerings.)"); return; }
    const have = OFFERINGS.filter((k) => S().bag[k] > 0);
    if (!have.length) { await say("(The bowl is empty, and so is your Offering Pouch. Ink Shops in Pantheos sell Offerings.)"); return; }
    const p = await choose(have.map((k) => TB.ITEMS[k].name + " (" + S().bag[k] + ")").concat(["Leave"]), s.name + ": place an Offering?");
    if (p < 0 || p >= have.length) return;
    if (have[p] !== s.offer) { await say("(You hold the " + TB.ITEMS[have[p]].name + " over the bowl. Nothing glows. This shrine's Echo loves something else.)"); return; }
    S().bag[s.offer]--;
    await say("(The bowl glows gold. Words appear on the stone.)");
    for (const l of s.riddle) await say("SHRINE", l);
    const a = await choose(s.opts, "The shrine asks...");
    const ok = a === s.ans;
    await say("SHRINE", ok ? "Well answered." : "A fine guess. But no.");
    const foe = s.echo();
    await say(ok ? "(A wild " + TB.CREATURES[foe.species].name + " comes down to the shrine. It trusts you!)" : "(A wild " + TB.CREATURES[foe.species].name + " comes down anyway, curious, but it keeps its distance.)");
    const r = await TB.battle({ wild: foe, bg: "sky", trust: ok });
    if (r === "lose") await TB.whiteout();
    return r;
  }
  TB.PAN_SHRINE = shrine;
  function drawShrine(px, py, t) {
    TB.rr(px + 8, py + 10, 48, 50, 6, "#f4ecdc", "#8a7a5a", 3);
    ctx.fillStyle = "#c8a040"; ctx.beginPath(); ctx.ellipse(px + 32, py + 14, 22, 8, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,220,120," + (0.35 + 0.25 * Math.sin(t * 3)) + ")"; ctx.beginPath(); ctx.arc(px + 32, py + 4, 14, 0, 7); ctx.fill();
  }
  const shrineObj = (x, y, key) => ({ x, y, draw: (px, py, t) => drawShrine(px, py, t), use: () => shrine(key) });

  // ---------- the Rift Gate gets a new stop ----------
  TB.RIFT_DEST.push({ name: "Pantheos", map: "pan_threshold", x: 12, y: 31, ok: () => TB.flag("TOO_SHARD") || TB.flag("PAN_ARRIVED") });

  // the names on the Sky Bridge railings: some carved, some fading to blank (until the shard is home)
  function drawNames(px, py, t, i) {
    const blank = !TB.flag("PAN_SHARD") && i % 3 !== 0;
    ctx.fillStyle = blank ? "rgba(255,255,255,0.9)" : "#8a7a5a";
    for (let k = 0; k < 3; k++) ctx.fillRect(px + 8 + k * 17, py + 26, 12, 4);
    if (blank && Math.sin(t * 2 + i) > 0.6) { ctx.strokeStyle = "#c8c0b0"; ctx.setLineDash([3, 3]); ctx.strokeRect(px + 6, py + 22, 52, 12); ctx.setLineDash([]); }
  }
  function drawGate(px, py, t) {
    TB.rr(px - 8, py - 90, 24, 150, 6, "#fbf6ea", "#8a7a5a", 5); TB.rr(px + 2 * T - 16, py - 90, 24, 150, 6, "#fbf6ea", "#8a7a5a", 5);
    TB.rr(px - 20, py - 112, 2 * T + 40, 28, 10, "#e8c060", "#8a6a2a", 5);
    const g = ctx.createRadialGradient(px + T, py - 20, 10, px + T, py - 20, 80);
    g.addColorStop(0, "rgba(255,240,200,0.85)"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px + T, py - 20, 64 + Math.sin(t * 3) * 6, 0, 7); ctx.fill();
  }
  function drawScroll(px, py, t) {
    const y = py + 30 + Math.sin(t * 3) * 3;
    TB.rr(px + 14, y - 8, 36, 18, 6, "#f4ecd0", "#8a6a3a", 3); ctx.fillStyle = "#c8343a"; ctx.fillRect(px + 30, y - 8, 4, 18);
  }
  const SKY = { grass: "#f6efe0", grass2: "#ece2cc", path: "#e8d4a0", tall: "#ffffff", wall: "#fbf6ea", water: "#ffe3a8", battleBg: "sky", realm: "Pantheos", signOnGrass: true };

  // ======================================================================
  //  THE THRESHOLD and THE PILGRIM'S STAIR (arrival route)
  // ======================================================================
  (function () {
    const W = 24, H = 36;
    const g = G(W, H, "x");
    rect(g, 3, 28, 20, 34, "."); put(g, 11, 27, "="); put(g, 12, 27, "=");        // the Threshold landing, and the first stair
    rect(g, 2, 20, 20, 26, "."); put(g, 4, 19, "="); put(g, 5, 19, "=");          // terrace one; stair two at the west end
    rect(g, 2, 11, 20, 18, "."); put(g, 17, 10, "="); put(g, 18, 10, "=");        // terrace two; stair three at the east end
    rect(g, 6, 1, 20, 9, ".");
    rect(g, 11, 27, 12, 32, "="); rect(g, 4, 25, 12, 26, "="); rect(g, 4, 17, 5, 26, "="); rect(g, 4, 17, 18, 18, "=");
    rect(g, 17, 9, 18, 18, "="); rect(g, 11, 8, 18, 9, "="); rect(g, 11, 0, 12, 9, "=");
    rect(g, 4, 29, 8, 33, '"'); rect(g, 15, 21, 19, 24, '"'); rect(g, 7, 20, 11, 23, '"'); rect(g, 7, 12, 14, 15, '"'); rect(g, 14, 2, 19, 6, '"'); rect(g, 6, 3, 9, 6, '"');
    for (const [x, y] of [[3, 20], [20, 20], [2, 15], [20, 12], [6, 1], [20, 1], [3, 33], [20, 33], [16, 29], [13, 13]]) put(g, x, y, "#");
    put(g, 11, 33, "|"); put(g, 12, 33, "|"); // the Rift Gate
    put(g, 19, 22, "|"); // the stair shrine
    put(g, 13, 1, "n");
    TB.MAPS.pan_threshold = Object.assign({}, SKY, {
      name: "The Pilgrim's Stair", tiles: strs(g),
      encounters: { rate: 0.12, table: [["Hootlet", 62, 63, 4], ["Fawnling", 62, 63, 4], ["Duatpup", 62, 64, 3], ["Lyraven", 62, 63, 2], ["Mochibun", 63, 64, 1], ["Hearthling", 63, 64, 1]] },
      buildings: [],
      signs: [{ x: 13, y: 1, text: ["CONCORDIA, just ahead. Pilgrims, please keep to the stair. The clouds are softer than they look, but not THAT soft."] }],
      warps: [{ x: 11, y: 0, to: "pan_concordia", tx: 19, ty: 28, dir: "up" }, { x: 12, y: 0, to: "pan_concordia", tx: 20, ty: 28, dir: "up" }],
      objects: [
        { x: 11, y: 33, draw: (px, py, t) => drawGate(px, py, t), use: () => TB.STORY.riftGate() }, { x: 12, y: 33, use: () => TB.STORY.riftGate() },
        shrineObj(19, 22, "stair"),
        { x: 3, y: 13, cond: () => TB.flag("PAN_SCROLLS_ON") && !(S().panScrolls || {})[0], draw: (px, py, t) => drawScroll(px, py, t), use: () => TB.PAN.scroll(0) },
      ],
      npcs: [
        { id: "pt_ianus", x: 15, y: 32, look: L.ianus, dir: "down", talk: async () => {
          await say("GATEKEEPER IANUS", "Welcome, traveler. (He turns his head. A second face on the back of it smiles too.) And welcome back, traveler.");
          await say("GATEKEEPER IANUS", "One face sees who arrives. The other sees who leaves. Both of them think your Echoes need a rest.");
          TB.healParty(); await say("(Your Echoes are fully rested!)");
          S().lastHeal = { map: "pan_threshold", x: 15, y: 31 };
        } },
        tr({ id: "ps_theo", x: 14, y: 25, look: L.pilgrim, dir: "left", trainer: { id: "ps_theo", name: "PILGRIM THEO", sight: 3, team: () => [raw("Hootlet", 64), raw("Fawnling", 64)],
          intro: ["Our eyes met under the sky! The old stories say that means a good show!"], winLines: ["What a show. I'll tell it at every inn from here to the Keystone."], prize: 1200 } }),
        tr({ id: "ps_daphne", x: 8, y: 16, look: L.greek, dir: "down", trainer: { id: "ps_daphne", name: "OLIVE-PICKER DAPHNE", sight: 2, team: () => [raw("Hootlet", 64), raw("Mochibun", 64), raw("Strateowl", 65)],
          intro: ["I pick olives on the Terraces. I pick battles on the Stair!"], winLines: ["Pitted. Like an olive."], prize: 1250, after: ["The owls in Delphos love olives. Bring a sprig and they'll come right down to you."] } }),
        tr({ id: "ps_arne", x: 15, y: 14, look: L.norse, dir: "right", trainer: { id: "ps_arne", name: "YOUNG SKALD ARNE", sight: 3, team: () => [raw("Gleipup", 64), raw("Chainfang", 65)],
          intro: ["Every skald needs a saga! Mine starts... NOW!"], winLines: ["A short saga. With a sad ending. I'll fix it in the next verse."], prize: 1250 } }),
        tr({ id: "ps_wen", x: 14, y: 7, look: L.china, dir: "down", trainer: { id: "ps_wen", name: "LANTERN-SELLER WEN", sight: 3, team: () => [raw("Mochibun", 64), raw("Hearthling", 64), raw("Mortarabbit", 65)],
          intro: ["Lanterns! One for every wish! My wish today is a battle!"], winLines: ["Wish granted. Just not the way I hoped."], prize: 1300 } }),
      ],
      onEnter: async () => {
        TB.banner(TB.world.py > 27 * T ? "The Threshold" : "The Pilgrim's Stair");
        if (!TB.flag("PAN_ARRIVED")) await TB.PAN.m01();
      },
    });
  })();

  // ======================================================================
  //  CONCORDIA (ten buildings)
  // ======================================================================
  const CB = {
    shrine: { x: 2, y: 3, w: 5, h: 4, roof: "#c8a040", wall: "#fbf6ea", label: "Shrine of First Offerings" },
    shop: { x: 8, y: 3, w: 5, h: 4, roof: "#3c6ef0", wall: "#f4f0ff", label: "Ink Shop" },
    hall: { x: 15, y: 1, w: 10, h: 6, roof: "#e8c060", wall: "#fbf6ea", label: "Hall of Many Voices" },
    inn: { x: 26, y: 3, w: 5, h: 4, roof: "#d86a6a", wall: "#fff4ee", label: "Healing Inn" },
    hostel: { x: 34, y: 3, w: 5, h: 4, roof: "#8a6a4a", wall: "#f4ecdc", label: "Pilgrims' Hostel" },
    bakery: { x: 9, y: 20, w: 5, h: 4, roof: "#e0903a", wall: "#fff2dc", label: "Bakery of Many Breads" },
    library: { x: 24, y: 20, w: 6, h: 4, roof: "#5a6a9a", wall: "#eef0f8", label: "Scribes' Library" },
    lamp: { x: 35, y: 20, w: 4, h: 4, roof: "#3a3a5a", wall: "#f4ecdc", label: "Lamp-Lighters' Tower" },
  };
  (function () {
    const W = 40, H = 30;
    const g = G(W, H, "x");
    rect(g, 1, 1, W - 2, H - 2, ".");
    rect(g, 0, 7, W - 1, 8, "="); rect(g, 0, 17, W - 1, 18, "="); rect(g, 4, 24, 38, 25, "=");
    rect(g, 19, 7, 20, H - 1, "="); rect(g, 5, 25, 6, H - 1, "="); rect(g, 33, 25, 34, H - 1, "="); rect(g, 31, 0, 32, 7, "=");
    rect(g, 7, 10, 13, 11, "m"); rect(g, 8, 12, 12, 12, "m"); // the Storyteller's Steps
    put(g, 25, 12, "q");
    [[17, 10], [22, 10], [17, 15], [22, 15], [3, 21], [16, 21], [32, 21], [2, 12], [37, 12]].forEach(([x, y]) => put(g, x, y, "L"));
    [[3, 26], [10, 27], [28, 27], [37, 27], [36, 10], [29, 14]].forEach(([x, y]) => put(g, x, y, "#"));
    put(g, 18, 9, "n");
    const span = (mapId, tx, ty, opened, why) => ({ to: mapId, tx, ty, cond: () => !!TB.MAPS[mapId] && opened(), blockedText: why });
    const notYet = ["(The Span stretches off into the clouds. It isn't open yet.)"];
    const pass = ["BRIDGEWARDEN: The Spans need a Sky Bridge Pass, friend. The High Archon gives those, up in the Hall of Many Voices."];
    TB.MAPS.pan_concordia = Object.assign({}, SKY, {
      name: "Concordia", tiles: strs(g), paved: true, grass: "#f4ecdc", grass2: "#ece0c8",
      buildings: [door(CB.shrine, "pc_shrine"), door(CB.shop, "pc_shop"), door(CB.hall, "pc_hall", { x: 7, y: 8 }), door(CB.inn, "pc_inn"), door(CB.hostel, "pc_hostel"),
        door(CB.bakery, "pc_bakery"), door(CB.library, "pc_library"), door(CB.lamp, "pc_lamp")],
      signs: [{ x: 18, y: 9, text: ["CONCORDIA. Six districts, one sky.", "WEST: the Span of Laurels (Delphos Rise) and the Span of Runes. EAST: the Span of Reeds and the Span of Oaks. SOUTH: the Pilgrim's Stair, and the Spans of Lanterns and Plumes. NORTH: the Keystone Arch."] }],
      warps: [
        { x: 19, y: H - 1, to: "pan_threshold", tx: 11, ty: 1, dir: "down" }, { x: 20, y: H - 1, to: "pan_threshold", tx: 12, ty: 1, dir: "down" },
        ...[7, 8].map((y) => Object.assign({ x: 0, y, dir: "left", to: "span_laurels", tx: 38, ty: y - 2, cond: () => TB.flag("PAN_MET_SELENE") }, { blockedText: pass })),
        ...[17, 18].map((y) => Object.assign({ x: 0, y, dir: "left" }, span("span_runes", 38, y - 12, () => TB.flag("PAN_SEAL_1")), { blockedText: notYet })),
        ...[7, 8].map((y) => Object.assign({ x: W - 1, y, dir: "right" }, span("span_reeds", 1, y - 2, () => TB.flag("PAN_MET_SELENE")), { blockedText: notYet })),
        ...[17, 18].map((y) => Object.assign({ x: W - 1, y, dir: "right" }, span("span_oaks", 1, y - 12, () => TB.flag("PAN_SEAL_1")), { blockedText: notYet })),
        ...[5, 6].map((x) => Object.assign({ x, y: H - 1, dir: "down" }, span("span_lanterns", x + 14, 1, () => TB.flag("PAN_MET_SELENE")), { blockedText: notYet })),
        ...[33, 34].map((x) => Object.assign({ x, y: H - 1, dir: "down" }, span("span_plumes", x - 14, 1, () => TB.flag("PAN_SEAL_2")), { blockedText: notYet })),
        ...[31, 32].map((x) => Object.assign({ x, y: 0, dir: "up" }, span("pan_keystone", x - 12, 20, () => TB.flag("PAN_M03_DONE")), { blockedText: ["BRIDGEWARDEN CALLA: The Keystone Arch is closed while the names keep fading. High Archon's orders."] })),
      ],
      objects: [
        ...[[1, 7], [1, 8]].map(([x, y], i) => ({ x, y, draw: (px, py, t) => drawNames(px, py - 40, t, i) })),
        { x: 25, y: 12, use: async () => { await say("(The Fountain of Six Springs. Six spouts, one from each district. Someone has tied a ribbon of every district's color around the rim.)"); } },
      ],
      npcs: [
        { id: "pc_kallias", x: 10, y: 11, look: L.kallias, dir: "down", talk: () => TB.PAN.kallias() },
        { id: "pc_phoebe", x: 23, y: 9, look: L.greek, dir: "down", talk: async () => { await say("GOSSIP PHOEBE", "Did you hear? The Archon owns a Pageturner! She keeps it in a DRAWER. Like a sock!"); } },
        { id: "pc_kidtheo", x: 27, y: 15, look: L.kid, dir: "left", talk: async () => { await say("KID THEO", "My dad says gods used to live in the sky. I said, 'We live in the sky.' He said, 'Eat your peas.'"); } },
        { id: "pc_ama", x: 28, y: 15, look: L.egypt, dir: "right", talk: async () => { await say("KID AMA", "I'm from Sunreed and my best friend is from Skaldhall. We trade lunches. Flatbread for dates!"); } },
        { id: "pc_hermia", x: 14, y: 12, look: L.scholar, dir: "left", talk: async () => { await say("TIP-GIVER HERMIA", "Shrine riddles are easier if you know the old stories. Kallias on the Steps knows them all."); await say("TIP-GIVER HERMIA", "And wild Echoes here? Offer the gift they love before you Ink them. They'll trust you. It's only polite."); } },
        { id: "pc_ptolemy", x: 3, y: 10, look: L.elder, dir: "right", talk: async () => { await say("ELDER PTOLEMY", "In my day, we didn't have Pageturners. We had shouting. Very efficient."); } },
        { id: "pc_toon", x: 36, y: 15, look: L.challenger2, dir: "down", talk: async () => { await say("TRAVELER FROM TOONVALE", "BOING! Sorry. Habit. Everyone here talks so fancy. I said 'howdy' and a statue sighed."); } },
        { id: "pc_selim", x: 21, y: 26, look: L.pilgrim, dir: "up", cond: () => !TB.flag("PAN_SHARD"), talk: async () => { await say("REDACTOR-WATCHER SELIM", "I saw grey hoods near the old Cistern grate. I didn't follow. I'm brave, but in a sitting-down way."); } },
        // one visiting Echoweaver from each district
        tr({ id: "pc_kleon", x: 12, y: 15, look: L.greek, dir: "right", trainer: { id: "pc_kleon", name: "VISITOR KLEON OF DELPHOS", sight: 2, team: () => [raw("Strateowl", 65), raw("Cloudcolt", 65)],
          intro: ["Delphos sends its greetings. And its owls!"], winLines: ["My owls will be talking about this for weeks. Owls gossip."], prize: 1300 } }),
        tr({ id: "pc_meret", x: 30, y: 10, look: L.egypt, dir: "left", trainer: { id: "pc_meret", name: "VISITOR MERET OF SUNREED", sight: 2, team: () => [raw("Sandjackal", 65), raw("Inkibis", 65)],
          intro: ["The river brought me here. The river says: battle!"], winLines: ["The river also says: good game."], prize: 1300 } }),
        tr({ id: "pc_ulf", x: 6, y: 14, look: L.norse, dir: "up", trainer: { id: "pc_ulf", name: "VISITOR ULF OF SKALDHALL", sight: 2, team: () => [raw("Chainfang", 65), raw("Gjallamb", 65)],
          intro: ["It is very warm here. Too warm! A battle will cool me down!"], winLines: ["Now I am warm AND defeated."], prize: 1300 } }),
        tr({ id: "pc_mei", x: 33, y: 14, look: L.china, dir: "left", trainer: { id: "pc_mei", name: "VISITOR XIAO MEI OF JADE MOON", sight: 2, team: () => [raw("Mortarabbit", 65), raw("Lotalotl", 65)],
          intro: ["The moon is up in the daytime! A lucky sign for a battle."], winLines: ["The moon was lucky for you, then."], prize: 1300 } }),
        tr({ id: "pc_aoife", x: 15, y: 21, look: L.celt, dir: "down", trainer: { id: "pc_aoife", name: "VISITOR AOIFE OF GLENMORROW", sight: 2, team: () => [raw("Antlerkin", 65), raw("Imbolamb", 65)],
          intro: ["From the Oak to the Hall! I walked it in one morning. Battle?"], winLines: ["I'll walk home slower."], prize: 1300 } }),
        tr({ id: "pc_citlali", x: 31, y: 21, look: L.meso, dir: "down", trainer: { id: "pc_citlali", name: "VISITOR CITLALI OF FEATHERSTEP", sight: 2, team: () => [raw("Twindillo", 65), raw("Vahakit", 65)],
          intro: ["Featherstep's wind is still. So I came to stir things up!"], winLines: ["Ha! That's the first breeze I've felt in a week."], prize: 1300 } }),
      ],
      onEnter: async () => {
        TB.banner("Concordia");
        if (TB.flag("PAN_ARRIVED") && !TB.flag("PAN_M01_TOWN")) await TB.PAN.m01town();
      },
    });
  })();
  const cx = (b) => out(b, "pan_concordia");
  inn("pc_inn", "Concordia Healing Inn", L.nurse, "INNKEEPER BASIL", ["Rest your Echoes. The beds here are stuffed with cloud. Real cloud. Very soft. A bit damp."], cx(CB.inn), "inn");
  inn("pc_shop", "Concordia Ink Shop", L.shop, "CLERK DORA", ["Plain, Fine, Gilded and Ichor Ink! Offerings too. Honey's on sale. The owls are furious."], cx(CB.shop), "shop",
    ["ichorink", "fineink", "plainink", "olive", "goldleaf", "brightfeather", "osmanthus", "honeycomb", "nectarcake", "tonic"]);
  room("pc_shrine", { name: "Shrine of First Offerings", exit: cx(CB.shrine), floor: "#f4ecdc", carpet: "#c8a040",
    build: (g) => { put(g, 5, 1, "|"); rect(g, 1, 1, 2, 1, "K"); rect(g, 8, 1, 9, 1, "K"); },
    extra: {
      objects: [shrineObj(5, 1, "first"), { x: 8, y: 3, cond: () => !TB.flag("PAN_OFFERINGS_LEARNED"),
        draw: (px, py, t) => { ctx.fillStyle = "#b8a080"; ctx.beginPath(); ctx.ellipse(px + 32, py + 30 + Math.sin(t * 4) * 2, 16, 20, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(px + 26, py + 24, 5, 0, 7); ctx.arc(px + 38, py + 24, 5, 0, 7); ctx.fill(); } }],
      npcs: [{ id: "pc_thea", x: 4, y: 3, look: L.thea, dir: "down", talk: () => TB.PAN.thea() }],
    } });
  room("pc_hall", { name: "Hall of Many Voices", w: 15, h: 10, exit: cx(CB.hall), floor: "#fbf6ea", floor2: "#ece2cc", carpet: "#c8a040",
    build: (g) => { rect(g, 1, 1, 2, 1, "K"); rect(g, 12, 1, 13, 1, "K"); [[2, 4], [12, 4], [2, 7], [12, 7]].forEach(([x, y]) => put(g, x, y, "O")); rect(g, 5, 2, 9, 2, "T"); },
    extra: {
      npcs: [
        { id: "pc_selene", x: 7, y: 3, look: L.selene, dir: "down", talk: () => TB.PAN.selene() },
        { id: "pc_lysander", x: 10, y: 6, look: L.acolyte, dir: "left", talk: async () => { await say("ACOLYTE LYSANDER", "We light the Hall lamps every evening. One for each district, and one for the Hall. Somebody always lights one crooked."); } },
      ],
      objects: [{ x: 7, y: 1, draw: (px, py, t) => { const cols = ["#3c6ef0", "#c8a040", "#6a4a3a", "#d8343a", "#3a8a4a", "#2ab0a0"]; cols.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(px - 150 + i * 56, py - 20 + Math.sin(t * 1.5 + i) * 3, 36, 70); }); },
        use: async () => { await say("(Six banners, one for each district: the owl of Delphos, the sun-disc of Sunreed, the runes of Skaldhall, the moon of Jade Moon, the oak of Glenmorrow, the feathered wind of Featherstep.)"); } }],
    } });
  room("pc_hostel", { name: "Pilgrims' Hostel", w: 13, h: 8, exit: cx(CB.hostel), floor: "#f0e6d0", carpet: "#8a6a4a",
    build: (g) => { rect(g, 1, 1, 2, 2, "B"); rect(g, 10, 1, 11, 2, "B"); rect(g, 5, 3, 7, 3, "T"); },
    extra: { npcs: [
      { id: "pc_hostkeep", x: 6, y: 2, look: L.pilgrim, dir: "down", talk: async () => { await say("HOSTEL-KEEPER MYRON", "Every pilgrim sleeps here once. Every pilgrim snores here once. We have a rule: earplugs are free."); TB.healParty(); await say("(Your Echoes curl up on a spare cot. They're fully rested!)"); } },
      tr({ id: "pc_pilgrim", x: 3, y: 5, look: L.pilgrim, dir: "right", trainer: { id: "pc_pilgrim", name: "PILGRIM PELAGIA", sight: 2, team: () => [raw("Fawnling", 64), raw("Duatpup", 64), raw("Hootlet", 65)],
        intro: ["I walked all six Spans to get here! My legs are tired. My Echoes are not."], winLines: ["My Echoes are tired now too. Good. Nap time for everyone."], prize: 1200 } }),
    ] } });
  room("pc_bakery", { name: "Bakery of Many Breads", exit: cx(CB.bakery), floor: "#f4e8d4", carpet: "#e0903a",
    build: (g) => { rect(g, 1, 1, 9, 1, "K"); rect(g, 3, 3, 7, 3, "T"); },
    extra: { npcs: [{ id: "pc_baker", x: 5, y: 2, look: L.chef, dir: "down", talk: async () => {
      await say("BAKER ANTHOUSA", "Flatbread from Sunreed! Rye from Skaldhall! Mooncakes from Jade Moon! Soda bread, honey loaves, and corn cakes! Six districts, six breads, one oven.");
      await say("BAKER ANTHOUSA", "Our oven's the only thing in Concordia nobody argues about. Here, a Nectar Cake. You look like you climbed the whole Stair.");
      if (!TB.flag("PAN_BAKERY_GIFT")) { TB.setFlag("PAN_BAKERY_GIFT"); TB.give("nectarcake", 1); await notice("Got a Nectar Cake!"); }
    } }] } });
  room("pc_library", { name: "Scribes' Library", w: 13, h: 9, exit: cx(CB.library), floor: "#eef0f8", carpet: "#5a6a9a",
    build: (g) => { rect(g, 1, 1, 4, 1, "K"); rect(g, 8, 1, 11, 1, "K"); rect(g, 1, 4, 1, 6, "K"); rect(g, 11, 4, 11, 6, "K"); rect(g, 5, 4, 7, 4, "T"); },
    extra: { npcs: [{ id: "pc_menna", x: 6, y: 3, look: L.scholar, dir: "down", talk: () => TB.PAN.menna() }] } });
  room("pc_lamp", { name: "Lamp-Lighters' Tower", w: 9, h: 8, exit: cx(CB.lamp), floor: "#f4ecdc", carpet: "#3a3a5a",
    build: (g) => { rect(g, 1, 1, 2, 1, "K"); put(g, 6, 1, "B"); },
    extra: { npcs: [{ id: "pc_lamplighter", x: 4, y: 2, look: L.acolyte, dir: "down", talk: async () => {
      await say("LAMP-LIGHTER ORESTES", "Six district lamps on the Sky Bridge, one at the end of each Span. We light them so pilgrims can find their way home at night.");
      await say("LAMP-LIGHTER ORESTES", TB.flag("PAN_SHARD") ? "All six burn bright now. Even the crooked one." : "Lately the wicks keep going out. Grey dust in every lamp. I don't like it.");
    } }] } });

  // ======================================================================
  //  THE SKY BRIDGE: a Span builder (each Span is a long white bridge over the clouds)
  // ======================================================================
  TB.PAN_SPAN = function (id, o) {
    const W = o.w || 40, H = 12;
    const g = G(W, H, "x");
    rect(g, 0, 3, W - 1, 8, "."); rect(g, 0, 5, W - 1, 6, "=");
    rect(g, 0, 2, W - 1, 2, "|"); rect(g, 0, 9, W - 1, 9, "|");
    for (const [x0, x1, top] of o.grass || []) rect(g, x0, top ? 3 : 7, x1, top ? 4 : 8, '"');
    for (const [x, y] of o.trees || []) put(g, x, y, "#");
    if (o.build) o.build(g);
    TB.MAPS[id] = Object.assign({}, SKY, {
      name: o.name, tiles: strs(g), encounters: o.encounters, buildings: [],
      warps: [
        { x: 0, y: 5, to: o.west.map, tx: o.west.x, ty: o.west.y, dir: "left" }, { x: 0, y: 6, to: o.west.map, tx: o.west.x, ty: o.west.y + 1, dir: "left" },
        { x: W - 1, y: 5, to: o.east.map, tx: o.east.x, ty: o.east.y, dir: "right" }, { x: W - 1, y: 6, to: o.east.map, tx: o.east.x, ty: o.east.y + 1, dir: "right" },
      ],
      objects: [...Array.from({ length: Math.floor(W / 6) }, (_, i) => ({ x: 3 + i * 6, y: 2, draw: (px, py, t) => drawNames(px, py, t, i) })), ...(o.objects || [])],
      npcs: o.npcs || [], signs: o.signs || [],
      onEnter: async () => { TB.banner(o.name); if (o.onEnter) await o.onEnter(); },
    }, o.extra || {});
    return TB.MAPS[id];
  };
  TB.PAN_SPAN("span_laurels", {
    name: "Span of Laurels", west: { map: "pan_delphos", x: 32, y: 11 }, east: { map: "pan_concordia", x: 1, y: 7 },
    grass: [[6, 12, true], [18, 24, false], [28, 34, true]], trees: [[15, 3], [26, 8], [3, 8]],
    encounters: { rate: 0.12, table: [["Hootlet", 63, 64, 4], ["Strateowl", 63, 65, 3], ["Cloudcolt", 63, 64, 2], ["Lyrtle", 63, 64, 2], ["Mochibun", 64, 65, 1]] },
    objects: [{ x: 36, y: 8, cond: () => TB.flag("PAN_SCROLLS_ON") && !(S().panScrolls || {})[1], draw: (px, py, t) => drawScroll(px, py, t), use: () => TB.PAN.scroll(1) }],
    npcs: [
      tr({ id: "sl_petra", x: 16, y: 4, look: L.scholar, dir: "down", trainer: { id: "sl_petra", name: "SCHOLAR PETRA", sight: 2, team: () => [raw("Strateowl", 65), raw("Aegowl", 66)],
        intro: ["I've read about you! No, I haven't. I just like saying that."], winLines: ["I'll read about this loss later. Thoroughly."], prize: 1300 } }),
      tr({ id: "sl_nikos", x: 30, y: 7, look: L.greek, dir: "up", trainer: { id: "sl_nikos", name: "RUNNER NIKOS", sight: 2, team: () => [raw("Aegowl", 65), raw("Jadehare", 66)],
        intro: ["I run the whole Span every morning! Want to race? Battle first!"], winLines: ["I'm going to run this off. Literally."], prize: 1300 } }),
      { id: "sl_warden", x: 37, y: 4, look: L.acolyte, dir: "left", talk: async () => {
        await say("BRIDGEWARDEN HECTOR", "Span of Laurels, Concordia to Delphos Rise. Show me your... ah, the High Archon's own Pass. Go well.");
        await say("BRIDGEWARDEN HECTOR", "Mind the railings. The carved names keep fading. I polish them every morning and they keep going white.");
      } },
    ],
  });

  // ======================================================================
  //  DELPHOS RISE (Greek district)
  // ======================================================================
  const DB = {
    inn: { x: 3, y: 7, w: 5, h: 4, roof: "#3c6ef0", wall: "#fbf6ea", label: "Healing Inn" },
    shop: { x: 9, y: 7, w: 5, h: 4, roof: "#5a9a4a", wall: "#f4f8ee", label: "Agora Ink Shop" },
    potters: { x: 15, y: 7, w: 6, h: 4, roof: "#c8703a", wall: "#f4e8d8", label: "Potters' Row" },
    theater: { x: 3, y: 1, w: 6, h: 5, roof: "#d8d0c0", wall: "#fbf6ea", label: "Open-Air Theater" },
    spring: { x: 24, y: 2, w: 8, h: 9, roof: "#f4f4f4", wall: "#e8f0f4", label: "Oracle's Spring" },
  };
  function drawAmphora(px, py, t, fixed) {
    ctx.fillStyle = "#c8703a"; ctx.strokeStyle = "#5a3a1a"; ctx.lineWidth = 3;
    if (fixed) { ctx.beginPath(); ctx.ellipse(px + 32, py + 34, 16, 24, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#1a1a1a"; ctx.fillRect(px + 20, py + 30, 24, 4); return; }
    for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(px + 14 + i * 12, py + 46 - (i % 2) * 6); ctx.rotate(i * 0.8); ctx.fillRect(-6, -5, 12, 10); ctx.restore(); }
  }
  const AMPH = [[20, 15], [27, 19], [5, 20]];
  (function () {
    const W = 34, H = 24;
    const g = G(W, H, "x");
    rect(g, 1, 1, W - 2, H - 2, ".");
    rect(g, 1, 11, W - 1, 12, "="); rect(g, 13, 12, 14, 20, "="); rect(g, 27, 12, 28, 13, "=");
    rect(g, 2, 15, 11, 21, '"'); for (const [x, y] of [[3, 16], [6, 18], [9, 16], [4, 21], [10, 20], [7, 15]]) put(g, x, y, "#"); // the Olive Terraces
    rect(g, 17, 18, 24, 21, '"');
    put(g, 16, 16, "|"); // the Laurel Agora shrine
    [[22, 14], [31, 14], [12, 14]].forEach(([x, y]) => put(g, x, y, "L"));
    put(g, 30, 13, "n");
    TB.MAPS.pan_delphos = Object.assign({}, SKY, {
      name: "Delphos Rise", tiles: strs(g), grass: "#eef0dc", grass2: "#e2e6c8", tall: "#9ab878",
      encounters: { rate: 0.11, table: [["Hootlet", 63, 65, 4], ["Strateowl", 64, 65, 3], ["Cloudcolt", 63, 65, 2], ["Gorgling", 63, 64, 2], ["Mochibun", 64, 65, 1]] },
      buildings: [door(DB.inn, "pd_inn"), door(DB.shop, "pd_shop"), door(DB.potters, "pd_potters"), door(DB.theater, "pd_theater"), door(DB.spring, "pd_spring", { x: 6, y: 11 })],
      signs: [{ x: 30, y: 13, text: ["DELPHOS RISE. The Oracle's Spring, the Laurel Agora, the Olive Terraces and Potters' Row.", "EAST: the Span of Laurels, back to Concordia."] }],
      warps: [{ x: W - 1, y: 11, to: "span_laurels", tx: 1, ty: 5, dir: "right" }, { x: W - 1, y: 12, to: "span_laurels", tx: 1, ty: 6, dir: "right" }],
      objects: [
        shrineObj(16, 16, "agora"),
        ...AMPH.map(([x, y], i) => ({ x, y, cond: () => TB.flag("PAN_AMPH_ON"), draw: (px, py, t) => drawAmphora(px, py, t, (S().panAmph || {})[i]), use: () => TB.PAN.amphora(i) })),
        { x: 31, y: 20, cond: () => TB.flag("PAN_SCROLLS_ON") && !(S().panScrolls || {})[2], draw: (px, py, t) => drawScroll(px, py, t), use: () => TB.PAN.scroll(2) },
      ],
      npcs: [
        { id: "pd_damon", x: 18, y: 14, look: L.greek, dir: "down", talk: async () => { await say("OWL-KEEPER DAMON", "Owls are wise, mostly. That one ate a pencil."); await say("OWL-KEEPER DAMON", "A Hootlet that wins twenty battles grows into a Strateowl. Give a Strateowl an Olive Branch and it puts on a helmet. Don't ask me where it gets the helmet."); } },
        { id: "pd_chloe", x: 12, y: 17, look: L.farmer, dir: "left", talk: async () => {
          await say("OLIVE FARMER CHLOE", "Olive Sprigs for shrines? Take a few. The trees make more than we can eat.");
          if (!TB.flag("PAN_CHLOE_OLIVES")) { TB.setFlag("PAN_CHLOE_OLIVES"); TB.give("olive", 3); await notice("Got 3 Olive Sprigs!"); }
        } },
        { id: "pd_zeno", x: 22, y: 20, look: L.elder, dir: "up", talk: async () => { await say("PHILOSOPHER ZENO", "Is an Echoweaver still an Echoweaver if no one sees the path? ...Please say yes. I've been out here all day."); } },
        { id: "pd_iris", x: 8, y: 13, look: L.kid, dir: "down", talk: async () => { await say("KID IRIS", "I asked the Oracle if I'd grow tall. She said 'Eat vegetables.' Is that a prophecy?"); } },
        { id: "pd_thalia", x: 23, y: 13, look: L.greek, dir: "left", talk: async () => { await say("GOSSIP THALIA", TB.flag("PAN_SEAL_1") ? "The Oracle can see again! She foresaw rain. It rained. Everybody clapped." : "The Oracle couldn't see for SIX DAYS. She walked into a column. Twice. Same column."); } },
        tr({ id: "pd_kyros", x: 29, y: 16, look: L.challenger, dir: "left", trainer: { id: "pd_kyros", name: "DISCUS THROWER KYROS", sight: 3, team: () => [raw("Nemeling", 65), raw("Laborlion", 66)],
          intro: ["I threw my discus so far it landed in Sunreed! Now I throw battles!"], winLines: ["Somebody fetch my discus. And my pride."], prize: 1300 } }),
      ],
      onEnter: async () => {
        TB.banner("Delphos Rise");
        if (!TB.flag("PAN_DELPHOS_SEEN")) {
          TB.setFlag("PAN_DELPHOS_SEEN");
          await say("(White columns on a green hill. Olive trees in neat rows. Owls on every rooftop, watching you like you're the most interesting book in the library.)");
          await say("(A silver mist should rise from the Oracle's Spring at the top of the hill. Today, there's only a thin grey wisp.)");
        }
      },
    });
  })();
  const dx = (b) => out(b, "pan_delphos");
  inn("pd_inn", "Delphos Healing Inn", L.nurse, "INNKEEPER MELINA", ["Rest well. Our pillows are filled with laurel leaves. They smell like winning."], dx(DB.inn), "inn");
  inn("pd_shop", "Agora Ink Shop", L.shop, "CLERK ARISTO", ["Ichor Ink and Olive Sprigs, fresh from the Terraces! Owls not included. Owls never included. Please stop asking."], dx(DB.shop), "shop",
    ["ichorink", "fineink", "olive", "honeycomb", "goldleaf", "nectarcake", "tonic"]);
  room("pd_potters", { name: "Potters' Row", w: 13, h: 8, exit: dx(DB.potters), floor: "#f0e0cc", carpet: "#c8703a",
    build: (g) => { rect(g, 1, 1, 3, 1, "K"); rect(g, 9, 1, 11, 1, "K"); put(g, 6, 1, "O"); rect(g, 2, 4, 3, 4, "T"); rect(g, 9, 4, 10, 4, "T"); },
    extra: { npcs: [
      { id: "pd_ione", x: 3, y: 3, look: L.potter, dir: "down", talk: () => TB.PAN.ione() },
      { id: "pd_kostas", x: 9, y: 3, look: L.potter, dir: "down", talk: async () => { await say("POTTER KOSTAS", "Art doesn't count horses!"); await say("POTTER KOSTAS", "(He glares across the room at Ione. Ione glares back. The kiln between them glows, unbothered.)"); } },
    ] } });
  room("pd_theater", { name: "Open-Air Theater", w: 13, h: 9, exit: dx(DB.theater), floor: "#f4ecdc", carpet: "#8a7a6a",
    build: (g) => { rect(g, 1, 4, 11, 4, "m"); rect(g, 2, 5, 10, 5, "m"); rect(g, 4, 1, 8, 2, "T"); },
    extra: { npcs: [
      { id: "pd_xanthe", x: 6, y: 3, look: L.greek, dir: "down", talk: async () => { await say("THEATER-GIRL XANTHE", "Tonight's play: a comedy AND a tragedy. You laugh, then you cry, then you laugh about crying."); } },
      tr({ id: "pd_chorus", x: 2, y: 6, look: L.acolyte, dir: "right", trainer: { id: "pd_chorus", name: "CHORUS LEADER MELPO", sight: 2, team: () => [raw("Lyraven", 65), raw("Sunquill", 66)],
        intro: ["(The chorus, all together:) WE SING OF A BATTLE!"], winLines: ["(The chorus, all together, quietly:) we sing of a loss."], prize: 1300 } }),
    ] } });

  // ---------- the Oracle's Spring: blots, the column grunt, the acolyte gauntlet and Oracle Delphine ----------
  const STAIR = ["ps_theo", "ps_daphne", "ps_arne", "ps_wen"], LAURELS = ["sl_petra", "sl_nikos"], ACOLYTES = ["os_irene", "os_niko", "os_aphra"];
  function drawBlot(px, py, t) { ctx.fillStyle = "#111"; ctx.beginPath(); ctx.ellipse(px + 32, py + 36, 22 + Math.sin(t * 3) * 2, 12, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(px + 46, py + 30, 6, 0, 7); ctx.fill(); }
  room("pd_spring", { name: "Oracle's Spring", w: 13, h: 13, exit: dx(DB.spring), floor: "#eef4f4", floor2: "#dce8ea", wall: "#fbfbf6", carpet: "#8ab0c8",
    build: (g) => {
      for (const y of [8, 6, 4]) { rect(g, 1, y, 11, y, "|"); put(g, 6, y, "c"); }
      put(g, 5, 7, "F"); put(g, 5, 5, "F"); put(g, 5, 3, "F");
      rect(g, 1, 1, 3, 3, "~"); rect(g, 9, 1, 11, 3, "~"); rect(g, 1, 9, 2, 10, "~"); rect(g, 10, 9, 11, 10, "~"); put(g, 9, 9, "|");
    },
    extra: {
      water: "#bfe4ec",
      objects: [
        { x: 2, y: 11, cond: () => !(S().panBlots || {})[0], draw: (px, py, t) => drawBlot(px, py, t), use: () => TB.PAN.blot(0, "(A black blot clings to a reed at the water's edge. You scoop it into an empty Ink bottle. It squirms.)") },
        { x: 10, y: 11, cond: () => !(S().panBlots || {})[1], draw: (px, py, t) => drawBlot(px, py, t), use: () => TB.PAN.blot(1, "(A blot hides under a lily pad. You lift the pad and fish it out. The lily pad looks relieved.)") },
      ],
      npcs: [
        Object.assign(tr({ id: "os_grunt", x: 8, y: 9, look: L.grunt, dir: "left", trainer: { id: "os_grunt", name: "REDACTOR GRUNT", sight: 0, team: () => [raw("Chainfang", 64), raw("Fenrisk", 65)],
          intro: ["Fine! I'm not a column! Battle!"], winLines: ["Fine! Take the Blackout Ink! Admin Oblivia said nobody comes here anyway!"], prize: 1200,
          onWin: async () => { await say("REDACTOR GRUNT", "She said oracles are 'rules about the future.' Whatever that means. Bye!"); await TB.PAN.blot(2, "(He drops his jar of Blackout Ink and runs. The last blot is yours.)"); } } }), { talk: (n) => TB.PAN.grunt(n) }),
        { id: "os_usher", x: 6, y: 8, look: L.acolyte, dir: "down", cond: () => !TB.PAN.delphineReady() && !TB.flag("PAN_SEAL_1"), talk: () => TB.PAN.usher() },
        blocker({ id: "os_irene", x: 6, y: 8, look: L.acolyte, dir: "down", cond: () => TB.PAN.delphineReady() || TB.flag("PAN_SEAL_1"), trainer: { id: "os_irene", name: "ACOLYTE IRENE", sight: 2, team: () => [raw("Hootlet", 65), raw("Strateowl", 65)],
          intro: ["The Oracle sees the future. I see the stairs. Up them is the Oracle. You must get past me first!"], winLines: ["I did not see that coming. Nobody here does, lately."], prize: 1200, after: ["Acolyte Niko is next. He talks to the owls. The owls talk back. It's unsettling."] } }, -1, -1),
        blocker({ id: "os_niko", x: 6, y: 6, look: L.acolyte, dir: "down", cond: () => TB.PAN.delphineReady() || TB.flag("PAN_SEAL_1"), trainer: { id: "os_niko", name: "ACOLYTE NIKO", sight: 2, team: () => [raw("Mortarabbit", 65), raw("Cloudcolt", 65), raw("Strateowl", 66)],
          intro: ["The owls told me you'd come. The owls also told me I'd win. Let's find out which owl is right!"], winLines: ["Wrong owl."], prize: 1250, after: ["Sibyl Aphra keeps the last step. She's very old and very fast."] } }, -1, -1),
        blocker({ id: "os_aphra", x: 6, y: 4, look: L.scholar, dir: "down", cond: () => TB.PAN.delphineReady() || TB.flag("PAN_SEAL_1"), trainer: { id: "os_aphra", name: "SIBYL APHRA", sight: 2, team: () => [raw("Aegowl", 65), raw("Jadehare", 66), raw("Cloudcolt", 66)],
          intro: ["I have kept this step for sixty years. My knees say rest. My Echoes say battle."], winLines: ["My knees win. Go on up, child. She's been waiting. Clearly."], prize: 1300, after: ["Go on. And don't let her tell you she foresaw it."] } }, -1, -1),
        { id: "os_delphine", x: 6, y: 2, look: L.delphine, dir: "down", talk: () => TB.PAN.delphine() },
      ],
      onEnter: async () => {
        TB.banner("The Oracle's Spring");
        if (TB.flag("PAN_MET_SELENE") && !TB.flag("PAN_SPRING_MET")) await TB.PAN.springIntro();
      },
    } });

  // ======================================================================
  //  the story: PAN-M01, M02, M01b, errands, the Oracle
  // ======================================================================
  const thea = (t) => say("SHRINE KEEPER THEA", t);
  const delphine = (t) => say("ORACLE DELPHINE", t);
  TB.PAN = {
    async m01() {
      TB.setFlag("PAN_ARRIVED");
      S().lastHeal = { map: "pan_threshold", x: 15, y: 31 };
      await TB.moment("SP-PAN-01");
      await say("(The Rift Gate opens with a sound like a page turning. You step onto warm white stone. Clouds below. Temples float in the sky like lanterns.)");
      TB.moment(null);
      await say("NARRATOR", "Long before clocks, before maps, before the first word was written down...");
      await say("NARRATOR", "...people looked up and told stories about the sky. Pantheos is where those stories live.");
      if (S().flags.FIRST_REALM === "Pantheos") {
        await say("({STARTER} sniffs the air. Its tiny storm cloud rumbles happily.)");
        await say("{STARTER}", "Baa-zzzt!");
        await say("NARRATOR", "{STARTER} has come home. Somewhere above, thunder answers like an old friend.");
      }
      await say("GATEKEEPER IANUS", "Ah, a traveler! (He turns. The face on the back of his head nods too.) Welcome to the Threshold. The Pilgrim's Stair takes you up to Concordia.");
      await say("GATEKEEPER IANUS", "Pilgrims battle on the Stair. It's tradition. Come back to me whenever your Echoes need a rest.");
      TB.give("ichorink", 5);
      await notice("Got 5 Ichor Inks!");
      TB.save();
    },
    async m01town() {
      TB.setFlag("PAN_M01_TOWN");
      await say("(Concordia: a plaza of white stone, six roads, six colors of banners. Pilgrims from every district argue cheerfully about whose festival goes first.)");
      await say("(A woman in a gold-trimmed shawl hurries down from the shrine steps.)");
      if (S().flags.FIRST_REALM === "Pantheos") {
        await thea("Ah! A young thunder-goat, and a new Echoweaver walking with it.");
        await thea("Welcome home, little storm. And welcome, {PLAYER}. Pantheos has waited a long time for you.");
      } else {
        await thea("A traveler through the Margin! And you carry a Lorebook already.");
        await thea("How many Realms have you walked? Never mind. Your boots tell me: 'enough to be brave.'");
        if ((S().shards || 0) >= 1) await thea("And you have saved a Taleshard before. The whole sky heard about it.");
      }
      await thea("I am Thea, keeper of the Shrine of First Offerings. This is Concordia, the heart of Pantheos.");
      await thea("Six districts, six old traditions, one Sky Bridge. We are a very big family.");
      await thea("...With a very big family's arguments about whose festival goes first.");
      await TB.moment("SP-PAN-02");
      await say("(At the edge of the plaza, where the Sky Bridge begins, the carved names on the railing flicker. Three of them fade to blank white stone.)");
      TB.moment(null);
      await thea("Oh no. Not again.");
      await thea("Do you see? The names carved on the Bridge are vanishing. Every day, a few more.");
      await thea("Without the old names, the Spans weaken. Without the Spans, the districts drift apart.");
      const c = await choose(["Redactors.", "Who's doing this?"]);
      await thea(c === 0 ? "You know them. Grey hoods, black bars. They have been seen at our temples." : "People in grey hoods with black bars on their chests. 'Redactors,' they say.");
      await thea("The High Archon will want to meet you. Her hall is just up the road.");
      await thea("But first, the shrine. No one meets the Echoes of Pantheos without learning the Offerings.");
      await fadeTo("pc_shrine", 5, 5, "up");
      await this.m02();
    },
    async m02() {
      await say("(A small stone shrine with a bronze bowl. A Hootlet peeks out from behind the pillar.)");
      await thea("The Echoes of Pantheos are proud and old. Ink alone can feel... a bit rude to them.");
      await thea("Imagine a stranger walking up and writing your name in their notebook. Without saying hello!");
      await thea("So we say hello properly. We bring an Offering. A small gift that fits their story.");
      await thea("The owl loves the olive. The jackal loves gold. The goat and the stag love honey.");
      await thea("The wolf of the north loves a bright feather, like the ravens that fly with it in the tales.");
      await thea("And the moon rabbit loves the osmanthus flower, which blooms by the moon's own tree.");
      TB.give("offeringpouch", 1); TB.give("honeycomb", 3); TB.give("olive", 3); TB.give("brightfeather", 3); TB.give("goldleaf", 3); TB.give("osmanthus", 1);
      await notice("Got the Offering Pouch! It holds 3 Honeycombs, 3 Olive Sprigs, 3 Bright Feathers, 3 Gold Leaves and an Osmanthus Blossom.");
      await thea("Every Echoweaver in Pantheos carries one. Place the right Offering in a shrine bowl.");
      await thea("Then the shrine asks a riddle. Answer it well and the Echo trusts you.");
      await thea("When it trusts you, your Rune Ring's glowing zone grows much, much bigger.");
      await say("TUTORIAL", "At a shrine, pick an Offering. The right one calls the shrine's Echo. Answer the riddle right and the Rune Ring zone is doubled for that battle.");
      await say("TUTORIAL", "Wild Echoes in the tall clouds like Offerings too. Give one the gift it loves and its zone is doubled.");
      await thea("Try it. That Hootlet has been watching you since you arrived. Owls are nosy.");
      for (let tries = 0; tries < 6; tries++) {
        const p = await choose(OFFERINGS.map((k) => TB.ITEMS[k].name), "Which Offering for the owl?");
        if (p === 0) { await thea("Yes! The olive tree was a gift of wisdom in the old Greek tales."); break; }
        await thea("Hm. The owl looks politely confused. Think: who loves the olive?");
      }
      S().bag.olive--;
      await say("(The shrine's bowl glows. Words appear on the stone.)");
      for (const l of TB.PAN_SHRINES.first.riddle) await say("SHRINE", l);
      const a = await choose(TB.PAN_SHRINES.first.opts);
      if (a === 0) await say("SHRINE", "Well answered. (The Hootlet hoots and hops down.)");
      else if (a === 1) { await say("SHRINE", "A fine guess. But no."); await thea("Close! Cats are clever too. Look again at who's listening."); }
      else await thea("...I like you. Wrong, but I like you.");
      TB.setFlag("PAN_OFFERINGS_LEARNED");
      await say("TUTORIAL", a === 0 ? "The zone is doubled. Hit it 3 times in a row to Inscribe!" : "The zone stays normal this time. Hit it 3 times in a row to Inscribe!");
      const r = await TB.battle({ wild: raw("Hootlet", 60), bg: "sky", trust: a === 0 });
      if (r === "lose") TB.healParty();
      await thea(r === "caught" ? "Beautifully done. The owl chose you as much as you chose it." : "The owl flew off, but it hooted kindly. You'll meet again. Owls remember.");
      await thea("Shrines are in every district. Each one has its own riddle and its own favorite gift. There's one on the Pilgrim's Stair, too.");
      await thea("The Ink Shop sells more Offerings. Or you can find them: olives in Delphos, gold in Sunreed...");
      await thea("And you know what? Saying hello properly is a good habit everywhere. Not only here.");
      await thea("Now. The High Archon. The big golden hall at the top of the plaza. She doesn't bite. She sighs a lot, but she doesn't bite.");
      TB.save();
    },
    async thea() {
      if (!TB.flag("PAN_OFFERINGS_LEARNED")) return this.m02();
      await thea(TB.flag("PAN_SHARD") ? "The names are back. I cried into the offering bowl. Don't tell the owls." : "Every shrine has a favorite gift. Like people! I like scones.");
      if (!TB.flag("PAN_MET_SELENE")) await thea("The High Archon is waiting. The golden hall, up the road.");
    },
    async selene() {
      if (!TB.flag("PAN_OFFERINGS_LEARNED")) { await say("HIGH ARCHON SELENE", "Thea has not taught you the Offerings yet? Then go to her first. Manners before missions."); return; }
      if (TB.flag("PAN_MET_SELENE")) {
        await say("HIGH ARCHON SELENE", TB.flag("PAN_SEAL_1") ? "The Laurel Seal. Delphine sent word: 'I did not foresee it.' From her, that is the highest praise." : "Oracle Delphine in Delphos Rise is closest. West, across the Span of Laurels.");
        await say("HIGH ARCHON SELENE", "The drawer is still beeping. I am aware. Thank you.");
        return;
      }
      await TB.moment("SP-PAN-03");
      await say("(A round hall. Six banners hang from the ceiling, one for each district. A tall woman in white and gold turns from a window.)");
      TB.moment(null);
      const sel = (t) => say("HIGH ARCHON SELENE", t);
      await sel("Thea sent word. An Echoweaver at the Threshold. Let it be written.");
      await sel("I am Selene, High Archon of Pantheos. My work is to keep the six districts talking to each other.");
      await sel("Some days, that is like keeping six storms in one teacup.");
      await sel("I will be plain. Someone is erasing the names on the Sky Bridge.");
      await sel("Each name is a story. A hero, a festival, a star. When it fades, people forget it.");
      await sel("And above us, on the Horizon Altar, rests our Legend Taleshard. The heart of every story here.");
      await sel((S().shards || 0) >= 1 ? "You know what a Taleshard is. You've seen what happens when one is taken." : "If it were taken, Pantheos would fade, district by district, into blank paper.");
      await sel("The two Sovereigns, Solarchon and Nyxarion, guard it. The Sun Above and the Night Below.");
      await sel("But even Sovereigns cannot guard what people have forgotten to love.");
      const c = await choose(["I'll help.", "Why me?"]);
      await sel(c === 0 ? "Good. Then let it be written: {PLAYER} of the Lorebook, friend of Pantheos." : "Because you came. Most help begins exactly that way.");
      await sel("Our four Chapter Masters each keep a district. Earn their Seals and the Spans will open to you.");
      await sel("Oracle Delphine in Delphos Rise is closest. Begin with her. West, across the Span of Laurels.");
      TB.give("skypass", 1); TB.setFlag("PAN_MET_SELENE");
      await notice("Got the Sky Bridge Pass!");
      await sel("The Bridgewardens will let you cross any open Span.");
      await sel("I am also told I should 'add you to my Pageturner.' I have... a Pageturner.");
      await sel("It is in a drawer. It has been beeping since the spring festival.");
      await sel("Perhaps you could look at it some day. Go well, {PLAYER}.");
      TB.save();
    },
    async kallias() {
      await say("OLD KALLIAS", "Sit, sit. The Storyteller's Steps are for everyone. Even people in a hurry. ESPECIALLY people in a hurry.");
      const p = await choose(["Which gift does each Echo love?", "Tell me about this place.", "Another story?"]);
      if (p === 0) {
        await say("OLD KALLIAS", "The owl of Delphos, an olive sprig. The jackal of Sunreed, gold leaf. The wolf of the north, a bright feather.");
        await say("OLD KALLIAS", "The moon rabbit, an osmanthus blossom. The fawn of the Oak, and the little hearth-flame, honeycomb. Simple! Gifts are simple. Remembering them is the hard part.");
      } else if (p === 1) {
        await say("OLD KALLIAS", "Six peoples told stories about the sky. Not the same stories. Never the same stories! That's the beauty of it.");
        await say("OLD KALLIAS", "So the sky kept them all. Six districts, each one a different way of looking up. The Sky Bridge ties them together.");
        await say("OLD KALLIAS", "Every name on that bridge is a story somebody loved. That's why it hurts, when they fade.");
      } else await say("OLD KALLIAS", "Another story? I have nine hundred. Pick a number. ...Come back when the Sun and the Night are both in the sky. I have a good one for that.");
    },
    // ---------- the Scribes' Library: three lost scrolls ----------
    async menna() {
      if (!TB.flag("PAN_SCROLLS_ON")) {
        TB.setFlag("PAN_SCROLLS_ON");
        await say("SCRIBE MENNA", "Oh! A visitor. Careful, the floor's covered in notes. I'm copying the names off the Sky Bridge before they fade. All of them. By hand.");
        await say("SCRIBE MENNA", "And three of our scrolls blew away in the last big wind. One on the Pilgrim's Stair, one on the Span of Laurels, one up in Delphos.");
        await say("SCRIBE MENNA", "If you see a scroll with a red ribbon, it's ours. Please bring it home. Scrolls get lonely.");
        return;
      }
      const n = Object.keys(S().panScrolls || {}).length;
      if (n < 3) { await say("SCRIBE MENNA", "Lost scrolls found: " + n + " of 3. The Stair, the Span of Laurels, and Delphos Rise."); return; }
      if (!TB.flag("PAN_SCROLLS_DONE")) {
        TB.setFlag("PAN_SCROLLS_DONE"); S().coins += 3000; TB.give("fineink", 3); TB.give("goldleaf", 2);
        await say("SCRIBE MENNA", "All three! The Festival of Lamps, the Song of the River, and a very long list of everybody's grandmother's favorite bread. Thank you!");
        await notice("Got 3,000 coins, 3 Fine Inks and 2 Gold Leaves!");
        return;
      }
      await say("SCRIBE MENNA", "Four hundred and twelve names copied today. My hand is a claw now. A happy claw.");
    },
    async scroll(i) {
      const f = (S().panScrolls = S().panScrolls || {});
      if (f[i]) return;
      f[i] = true;
      await say(["(A scroll with a red ribbon, caught on a laurel bush!)", "(A scroll with a red ribbon, wedged against the Span's railing!)", "(A scroll with a red ribbon, tucked under an olive root!)"][i]);
      await notice("Lost scrolls: " + Object.keys(f).length + " of 3");
    },
    // ---------- Potters' Row: mend three amphorae ----------
    async ione() {
      if (!TB.flag("PAN_AMPH_ON")) {
        TB.setFlag("PAN_AMPH_ON");
        await say("POTTER IONE", "Four horses. FOUR. On a jar. That's how many horses go on a jar. Kostas paints eleven. ELEVEN.");
        await say("POTTER IONE", "...Sorry. You're not here about horses. Are you here about the amphorae?");
        await say("POTTER IONE", "Somebody in a grey hood knocked over three of our big jars on the hill. Smashed. Just to be mean, I think. One was the Oracle's water jar!");
        await say("POTTER IONE", "Here, take some potter's clay. Find the pieces and press them back together. Clay remembers its shape, if you're patient.");
        await say("(The Oracle's acolytes won't let anyone up to the Spring until the hill is tidy again.)");
        return;
      }
      const n = Object.keys(S().panAmph || {}).length;
      if (n < 3) { await say("POTTER IONE", "Amphorae mended: " + n + " of 3. By the agora, down in the tall grass, and out on the Olive Terraces."); return; }
      if (!TB.flag("PAN_AMPH_DONE")) {
        TB.setFlag("PAN_AMPH_DONE"); TB.give("olive", 3); TB.give("fineink", 2);
        await say("POTTER IONE", "All three, good as new! You've got potter's hands. Here, olives and Ink. And a jar? No, you can't carry a jar. Olives and Ink.");
        await notice("Got 3 Olive Sprigs and 2 Fine Inks!");
        return;
      }
      await say("POTTER IONE", "Four horses. I'm right about this. ...Kostas's eleven horses ARE very lively, though. Don't tell him I said that.");
    },
    async amphora(i) {
      const f = (S().panAmph = S().panAmph || {});
      if (f[i]) { await say("(A big amphora, mended. You can barely see the cracks.)"); return; }
      f[i] = true;
      await say(["(A smashed amphora by the agora. You press the pieces together with Ione's clay. Click, click, click. It holds!)", "(Pieces of a jar in the tall grass. One shard has four little horses painted on it. You fit it back in place.)", "(The Oracle's water jar, under an olive tree. Its handle is painted with a tiny owl. You mend it gently.)"][i]);
      await notice("Amphorae mended: " + Object.keys(f).length + " of 3");
    },
    // ---------- the Oracle's Spring ----------
    async springIntro() {
      TB.setFlag("PAN_SPRING_MET");
      await TB.moment("SP-PAN-04");
      await say("(A misty spring among white columns. At the top of the steps, a woman in a laurel crown stares into the steam. She is holding a Pageturner upside down.)");
      TB.moment(null);
      await delphine("I foresaw your coming, traveler. Truly. Clearly. Without any doubt.");
      await delphine("...That is a lie. I foresaw nothing. Nothing at all! For six days!");
      await delphine("I am Delphine, Oracle of the Spring. I see what may come in the mist. Usually. Now the mist shows only... blank. Like an unwritten page.");
      await delphine("Also, this talking-stone keeps saying 'Low battery.' I do not know who Battery is.");
      const c = await choose(["Want me to look at it?", "Maybe it's the spring."]);
      if (c === 0) { await say("(You turn it right side up and plug it in.)"); await delphine("Sorcery. Thank you."); }
      else await delphine("Hm! A good thought. Oracles forget to look at the obvious.");
      await delphine("Look into the water. Do you see those black blots? Floating, like spilled ink? They were not there a week ago. Someone poured something into my spring.");
      await say("TUTORIAL", "Clear the 3 Blackout Ink blots in the Oracle's Spring. Two are by the water. One is... somewhere. Behind a column, maybe.");
      await say("ACOLYTE IRENE", "(from the steps) And the Oracle only battles those who have walked the whole Stair and the Span. It's in the rules. We wrote the rules. Check your Journal.");
    },
    async blot(i, text) {
      const f = (S().panBlots = S().panBlots || {});
      if (f[i]) return;
      f[i] = true;
      await say(text);
      const n = Object.keys(f).length;
      await notice("Blackout Ink blots cleared: " + n + " of 3");
      if (n >= 3 && !TB.flag("PAN_SPRING_CLEAN")) {
        TB.setFlag("PAN_SPRING_CLEAN");
        await say("(The last blot dissolves. Steam rises bright and silver from the spring.)");
        await delphine("(from the top of the steps) Ohhh. Oh, there it is. The mist. Hello, old friend.");
        await delphine("I see... an Echoweaver. A battle. Owls. Many owls. And... someone very hungry.");
        await say("(Your stomach growls.)");
        await delphine("The mist is never wrong about lunch.");
      }
    },
    async grunt(n) {
      if (!beat("os_grunt")) {
        await say("REDACTOR GRUNT", "Uh. I'm not here. I'm a column. (He holds very still.)");
        await say("REDACTOR GRUNT", "...Columns don't sneeze, right? (ACHOO!)");
      }
      return TB.trainerChallenge(n, false);
    },
    checklist() {
      return [
        { name: "Meet the High Archon", how: "Selene, in the Hall of Many Voices in Concordia", now: TB.flag("PAN_MET_SELENE") ? 1 : 0, need: 1 },
        { name: "Pilgrim's Stair Challengers", how: "Theo, Daphne, Arne and Wen on the Pilgrim's Stair", now: STAIR.filter(beat).length, need: 4 },
        { name: "Span of Laurels trainers", how: "Scholar Petra and Runner Nikos", now: LAURELS.filter(beat).length, need: 2 },
        { name: "Mend the amphorae", how: "Talk to Potter Ione, then find 3 smashed jars in Delphos Rise", now: Object.keys(S().panAmph || {}).length, need: 3 },
        { name: "Clear the Spring", how: "3 Blackout Ink blots in the Oracle's Spring (one has a grunt attached)", now: Object.keys(S().panBlots || {}).length, need: 3 },
      ];
    },
    delphineReady() { return TB.PAN.checklist().every(K.done); },
    async usher() {
      await say("ACOLYTE IRENE", "The Oracle battles only those the Spring is ready for. Here is what the Spring wants to see:");
      for (const c of this.checklist()) await say((K.done(c) ? "✓ " : "○ ") + c.name + ": " + c.how + " (" + Math.min(c.now, c.need) + "/" + c.need + ")");
      await say("(Check it any time: Menu > Journal.)");
    },
    async delphine() {
      if (TB.flag("PAN_SEAL_1")) {
        await delphine("I foresee... that you will walk east next. Or south. Or north. I'm practicing being vague again. It's harder than it looks.");
        return;
      }
      if (!TB.flag("PAN_SPRING_MET")) return this.springIntro();
      if (!this.delphineReady() || ACOLYTES.some((id) => !beat(id))) { await delphine("Not yet. The mist is still thin, and my acolytes are very strict. They wrote rules. About me. I signed them."); return; }
      if (!TB.flag("PAN_DELPHINE_TALK")) {
        await delphine("Seeing nothing for six days taught me something strange.");
        await delphine("Not knowing the future was frightening. It was also... a little exciting.");
        await delphine("So! Let us battle without my peeking. I want to be surprised.");
        TB.setFlag("PAN_DELPHINE_TALK");
      }
      const p = await choose(["Let's go!", "One moment."], "Battle Oracle Delphine for the Laurel Seal?");
      if (p !== 0) { await delphine("Take all the moments you need. I'll be here. Clearly."); return; }
      await delphine("Then, as the old poets said: sing, and let the song decide!");
      const team = [raw("Lunarch", 66), raw("Jadehare", 66), raw("Aegowl", 67), raw("Wisdomhelm", 67), raw("Wisdomhelm", 68)];
      const r = await TB.battle({ bg: "sky", trainer: { name: "ORACLE DELPHINE", look: L.delphine, team, lastLine: "Wisdomhelm! Show them what the mist cannot!",
        winLines: ["I did not see that coming. Wonderful! Truly wonderful!"], loseLines: ["Hm. I also did not see THAT coming. Rest, and return. The spring will wait."], prize: 6000 } });
      if (r !== "win") { if (r === "lose") await K.lose("pan_delphine", team, "Oracle Delphine"); return; }
      TB.setFlag("PAN_SEAL_1"); S().seals = (S().seals || 0) + 1;
      await TB.moment("SP-PAN-05", "flash");
      await notice("Got the Laurel Seal!");
      TB.moment(null);
      await delphine("Take the Laurel Seal. In the old games, the laurel crowned the winners.");
      await delphine("It lets your Echoes Cut through the olive-terrace hedges. Your Echoes already know Cut from another Realm? Then 500 coins instead. For lunch. The mist insists.");
      S().coins += 500;
      await delphine("One more thing. That grunt spoke of 'Oblivia.' I saw her name in the mist once, long ago.");
      await delphine("She was a child then. Lighting lamps in the Hall of Many Voices. She looked very tired.");
      await delphine("Oh! And may I call you on the talking-stone? I'd like to practice. I'll press gently.");
      await say("(Oracle Delphine was added to your Pageturner.)");
      await say("(Word flies across the Sky Bridge: the Span of Runes and the Span of Oaks will open for the Laurel Seal's bearer.)");
      TB.save();
    },
    journalRows() {
      const rows = [];
      if (!TB.flag("PAN_SEAL_1")) {
        rows.push({ label: "Oracle Delphine's Laurel Seal", sub: TB.flag("PAN_MET_SELENE") ? "Finish these, then the acolytes in the Oracle's Spring, then Delphine" : "First: the Shrine of First Offerings, then High Archon Selene in Concordia" });
        rows.push(...K.rows(this.checklist()));
        if (this.delphineReady()) rows.push({ label: "○ The Spring's acolytes", sub: "Acolyte Irene, Acolyte Niko and Sibyl Aphra, then Delphine", right: ACOLYTES.filter(beat).length + " / 3" });
      } else rows.push({ label: "✓ Laurel Seal", sub: "Earned from Oracle Delphine at the Oracle's Spring", dim: true });
      if (TB.flag("PAN_SCROLLS_ON") && !TB.flag("PAN_SCROLLS_DONE")) rows.push({ label: "○ The Scribes' lost scrolls", sub: "The Stair, the Span of Laurels, Delphos Rise; then Scribe Menna", right: Object.keys(S().panScrolls || {}).length + " / 3" });
      return rows;
    },
  };

  // the Journal: Pantheos's page while you're in Pantheos
  const prevJournal = TB.SAK.journal;
  TB.SAK.journal = async function () {
    if (!TB.world.map || TB.world.map.realm !== "Pantheos") return prevJournal.call(TB.SAK);
    const rows = TB.HELP ? TB.HELP.journalRows() : [];
    rows.push({ label: "Offerings", sub: "Owl: Olive. Jackal: Gold Leaf. Wolf: Bright Feather. Moon rabbit: Osmanthus. Fawn and hearth-flame: Honeycomb.", dim: true });
    for (const f of TB.PAN_JOURNAL) rows.push(...f());
    await TB.listScene("Journal: Pantheos", rows, { per: 7, rh: 110, footer: "X: back" });
  };
  TB.PAN_JOURNAL = [() => TB.PAN.journalRows()];
})(window.TB);

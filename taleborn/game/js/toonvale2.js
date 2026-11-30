// Taleborn: Toonvale part 2. Technicolor Crossing (color comes back, the Bijou Cinema, the Foley Shed), Dustdevil
// Canyon (TOO-M03 part 1 with Sage, Grit McGuffin, Painter Pam, the crates), Cliffhanger Gulch (post office, the
// Testing Range, the Diving Bell dock), the WACKO Factory (TOO-M03 part 2 and the three test floors) and
// Professor Wackoff's Backfire Seal (checklist, Testing Range gauntlet, TOO-C2 with the gadget gimmick).
// Side quests: TOO-S01 Return to Sender, S04 Remastered (paint and sound here; the frame is in Lightbox Studios),
// S06 the Sound Effects Shortage, S08 the Gag Belt, E04 Grit's Never-Quit Counter.
// Story source: story/04_TOONVALE.md (Sections 4, 7, 8 and "Realm layout").
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, T = 64;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const K = TB.KIT("Toonvale", { battleBg: "grass", floor: "#f4e8d0", floor2: "#e8d8b8", wall: "#fff4e0", carpet: "#e0803a" });
  const { sp, mon, raw, G, rect, put, strs, beat, tr, blocker, room, door, out, inn, fadeTo } = K;
  const L = TB.LOOKS;
  Object.assign(L, {
    wackoff: { shirt: "#ffffff", hair: "#e8e8e8", pants: "#5a5a6a", glasses: true },
    parcel: { shirt: "#3c6ef0", hair: "#5a3a1a", pants: "#2a3a6a", hat: "#3c6ef0" },
    cowpoke: { shirt: "#c8603a", hair: "#5a3a1a", pants: "#3a4a6a", hat: "#8a5a2a" },
    painter2: { shirt: "#ffffff", hair: "#d86a3a", pants: "#f2c232", hat: "#d8343a" },
    grit: { shirt: "#a8885a", hair: "#7a6a5a", pants: "#6a5a4a", hat: "#8a6a3a" },
    usher: { shirt: "#d8343a", hair: "#2a1a10", pants: "#2a2a2a", hat: "#d8343a" },
    labcoat: { shirt: "#f4f4f4", hair: "#3a2a1a", pants: "#3a3a48" },
    dummy: { shirt: "#d8b880", hair: "#d8b880", pants: "#d8b880", skin: "#d8b880" },
  });
  TB.ITEMS.remasterreel = { name: "Remaster Reel", desc: "Flicker's leftover reel. A Toonmouse that holds it gets the full modern-movie makeover.", evo: "Remaster Reel", price: 0 };
  TB.ITEMS.mailcrate = { name: "Mail-Order Crate", desc: "Marked 'Return to Sender.' It keeps trying to launch. A Rocketyote builds a crate-mech out of it.", evo: "Mail-Order Crate", price: 0 };
  TB.ITEMS.quitcounter = { name: "Never-Quit Counter", desc: "Clicks every time you lose with a Schemeote in your party. Ten clicks and... WHOOSH.", key: true, price: 0 };
  TB.ITEMS.gagbelt = { name: "Gag Belt", desc: "Gertie's third most precious thing. Half the time, a gag you use comes right back.", key: true, price: 0 };
  TB.ITEMS.bellpass = { name: "Diving Bell Pass", desc: "A pass for the WACKO Diving Bell. Its only gadget that never blew up.", key: true, price: 0 };
  TB.ITEMS.bijouticket = { name: "Bijou Ticket", desc: "A free movie at the Bijou. Show it to the usher for a rest.", key: true, price: 0 };

  // the Gag Belt: half the time, a gag comes back after you use it
  const prevChase = TB.TOO_CHASE;
  TB.TOO_CHASE = async function (m, quiet) {
    const before = {}; for (const g of ["bananapeel", "painttunnel", "giantmagnet", "anvil"]) before[g] = S().bag[g] || 0;
    const r = await prevChase(m, quiet);
    if (S().bag.gagbelt) for (const g in before) if ((S().bag[g] || 0) < before[g] && Math.random() < 0.5) { S().bag[g]++; await notice("The Gag Belt snaps the " + TB.ITEMS[g].name + " right back into its loop!"); }
    return r;
  };

  // Grit's Never-Quit Counter: losses with a Schemeote in the party; ten and it becomes a Rocketyote
  async function ascend(m) {
    const c = TB.CREATURES[m.species]; if (!c || !c.next) return false;
    const nc = TB.CREATURES[c.next];
    if (!(await TB.ascendScene(m.species, c.next, TB.monName(m)))) return false;
    const wasNamed = m.nick === c.name, ratio = m.hp / m.maxhp;
    m.species = c.next; if (wasNamed) m.nick = nc.name;
    TB.calcStats(m); m.hp = Math.max(1, Math.round(m.maxhp * ratio));
    S().seen[m.species] = true; S().caught[m.species] = true;
    const nm = TB.catchUpMoves(m); if (nm.length) await say(TB.monName(m) + " learned " + nm.join(" and ") + "!");
    return true;
  }
  const prevWhite = TB.whiteout;
  TB.whiteout = async function () {
    await prevWhite.apply(this, arguments);
    if (!S().bag.quitcounter) return;
    const sch = S().party.filter((m) => TB.CREATURES[m.species] && TB.CREATURES[m.species].name === "Schemeote");
    if (!sch.length) return;
    S().tooLosses = (S().tooLosses || 0) + 1;
    await notice("The Never-Quit Counter clicks. (" + Math.min(10, S().tooLosses) + " / 10)");
    if (S().tooLosses >= 10) for (const m of sch) if (await ascend(m)) await say("GRIT McGUFFIN (Pageturner)", "Heard the boom from here! Ten losses and still swingin'. That's grit, kid. Come get your prize.");
  };

  // ======================================================================
  //  TECHNICOLOR CROSSING (color comes back)
  // ======================================================================
  const TC = {
    inn: { x: 3, y: 3, w: 5, h: 4, roof: "#ff8fb8", wall: "#fff4f8", label: "Healing Inn" },
    shop: { x: 9, y: 3, w: 5, h: 4, roof: "#3c8ef0", wall: "#f0f6ff", label: "Ink Shop" },
    bijou: { x: 16, y: 2, w: 8, h: 6, roof: "#d8343a", wall: "#f2c232", label: "The Bijou" },
    foley: { x: 3, y: 15, w: 5, h: 4, roof: "#7a5ad8", wall: "#f4f0fa", label: "Foley Shed" },
    paint: { x: 10, y: 15, w: 5, h: 4, roof: "#3cb44a", wall: "#f0fff0", label: "Pigment & Paint" },
    apts: { x: 19, y: 15, w: 6, h: 4, roof: "#ff7a3a", wall: "#fff0e0", label: "Crossing Flats" },
  };
  function splats() {
    const t = TB.world.time || 0, w = TB.W / TB.ZOOM, h = TB.H / TB.ZOOM;
    const cols = ["rgba(216,52,58,0.10)", "rgba(60,142,240,0.10)", "rgba(242,194,50,0.12)", "rgba(76,184,90,0.10)"];
    for (let i = 0; i < 4; i++) { ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.arc((i * 337 + 80) % w, (i * 211 + 60) % h, 120 + Math.sin(t + i) * 10, 0, 7); ctx.fill(); }
  }
  (function () {
    const W = 30, H = 24;
    const g = G(W, H, "#");
    rect(g, 1, 1, 28, 22, ".");
    rect(g, 0, 10, 29, 11, "=");
    rect(g, 2, 8, 27, 9, "="); rect(g, 2, 12, 27, 13, "=");
    rect(g, 2, 20, 27, 21, ",");
    for (const [x, y] of [[8, 9], [15, 12], [26, 8], [26, 13], [14, 6], [25, 3]]) put(g, x, y, "L");
    put(g, 6, 13, "n");
    TB.MAPS.too_tech = {
      name: "Technicolor Crossing", tiles: strs(g), grass: "#7ad86a", grass2: "#5ac0f0", path: "#f2c232", tall: "#d8343a", wall: "#a05a3a", battleBg: "grass", realm: "Toonvale",
      buildings: [door(TC.inn, "tc_inn"), door(TC.shop, "tc_shop"), door(TC.bijou, "tc_bijou", { x: 7, y: 8 }), door(TC.foley, "tc_foley"), door(TC.paint, "tc_paint"), door(TC.apts, "tc_apts")],
      signs: [{ x: 6, y: 13, text: ["TECHNICOLOR CROSSING. Watch for wet paint. Everything here is wet paint.", "WEST: Whistle Lane and Gigglesburg. EAST: Dustdevil Canyon to Cliffhanger Gulch."] }],
      warps: [
        { x: 0, y: 10, to: "too_whistle", tx: 38, ty: 8, dir: "left" }, { x: 0, y: 11, to: "too_whistle", tx: 38, ty: 9, dir: "left" },
        { x: W - 1, y: 10, to: "too_canyon", tx: 1, ty: 10, dir: "right" }, { x: W - 1, y: 11, to: "too_canyon", tx: 1, ty: 11, dir: "right" },
      ],
      objects: [],
      npcs: [
        tr({ id: "tc_felix", x: 12, y: 7, look: L.nerd || L.kid, dir: "down", trainer: { id: "tc_felix", name: "FILM BUFF FELIX", sight: 2, team: () => [mon("Radigope", 51), mon("Lumpnewt", 52)],
          intro: ["Did you see it? The color! It came back like a reel change! Let's battle in COLOR!"], winLines: ["Two thumbs up. One for you, one for color."], prize: 1000 } }),
        tr({ id: "tc_pia", x: 22, y: 13, look: L.painter2, dir: "up", trainer: { id: "tc_pia", name: "PAINTER'S APPRENTICE PIA", sight: 3, team: () => [mon("Morphlet", 51), mon("Stringecko", 52), mon("Hoopeck", 52)],
          intro: ["I'm painting the town red! And blue! And battle!"], winLines: ["I'm painting myself a little white flag."], prize: 1000 } }),
        { id: "tc_kid", x: 17, y: 12, look: L.toonkid, dir: "down", talk: async () => { await say("KID", "I saw my shoes go from grey to RED! I didn't know they were red! I've had them for a year!"); } },
      ],
      overlay: splats,
      onEnter: async () => {
        TB.banner("Technicolor Crossing");
        if (!TB.flag("TOO_COLOR")) await TB.TOO2.colorIn();
      },
    };
  })();
  const tx = (b) => out(b, "too_tech");
  inn("tc_inn", "Technicolor Healing Inn", L.nurse, "NURSE PRISM", ["Welcome to the Crossing! Rest up. You'll wake up in full color. Everybody does now."], tx(TC.inn), "inn");
  inn("tc_shop", "Technicolor Ink Shop", L.shop, "KELLY", ["Toon Ink, Moo Juice and gags! The gags are freshly painted. Don't lick them."], tx(TC.shop), "shop", ["toonink", "plainink", "moojuice", "creampie", "bananapeel", "painttunnel", "giantmagnet", "anvil", "tonic"]);
  room("tc_bijou", { name: "The Bijou Cinema", w: 15, h: 10, exit: tx(TC.bijou), floor: "#7a2a3a", floor2: "#6a2030", wall: "#d8343a", carpet: "#f2c232",
    build: (g) => { rect(g, 2, 1, 12, 1, "|"); for (const y of [4, 6]) { rect(g, 2, y, 5, y, "T"); rect(g, 9, y, 12, y, "T"); } },
    extra: {
      npcs: [
        { id: "flicker", x: 7, y: 2, look: L.usher, dir: "down", talk: () => TB.TOO2.flicker() },
        { id: "tc_moviegoer", x: 3, y: 5, look: L.toonlady, dir: "up", talk: async () => { await say("MOVIEGOER", "I've been waiting for the show for three days. I brought snacks. I ate the snacks. I'm still waiting."); } },
      ],
      objects: [{ x: 7, y: 1, draw: (px, py, t) => { ctx.fillStyle = TB.flag("TOO_S04_DONE") ? "rgba(255,240,180,0.9)" : "#e8e8e8"; ctx.fillRect(px - 250, py - 40, 564, 96); if (TB.flag("TOO_S04_DONE")) TB.drawCreature(sp("Squeakit"), "front", px - 10, py - 40, 90); } }],
    } });
  room("tc_foley", { name: "The Foley Shed", exit: tx(TC.foley), floor: "#e8e0f0", carpet: "#7a5ad8",
    build: (g) => { rect(g, 1, 1, 9, 1, "K"); rect(g, 3, 3, 7, 3, "T"); },
    extra: { npcs: [{ id: "fran", x: 5, y: 2, look: L.toonlady, dir: "down", talk: () => TB.TOO2.fran() }] } });
  room("tc_paint", { name: "Pigment & Paint", exit: tx(TC.paint), floor: "#f0fff0", carpet: "#3cb44a",
    build: (g) => { rect(g, 1, 1, 9, 1, "K"); rect(g, 2, 3, 4, 3, "T"); rect(g, 6, 3, 8, 3, "T"); },
    extra: { npcs: [{ id: "tc_hue", x: 5, y: 2, look: L.painter2, dir: "down", talk: async () => {
      await say("MR. HUE", "Pigment and Paint! Every color, mixed fresh. When the Crossing went grey, I sold nothing but 'Slightly Darker Grey.' Terrible month.");
      if (TB.flag("TOO_SEAL_1") && !TB.flag("TOO_HUE_GIFT")) { TB.setFlag("TOO_HUE_GIFT"); TB.give("painttunnel", 2); await notice("Mr. Hue gave you 2 Painted Tunnels! 'Fresh coat. Very convincing.'"); }
    } }] } });
  room("tc_apts", { name: "Crossing Flats", w: 13, h: 9, exit: tx(TC.apts), floor: "#fff0e0", carpet: "#ff7a3a",
    build: (g) => { rect(g, 1, 1, 3, 1, "K"); rect(g, 9, 1, 11, 1, "B"); rect(g, 5, 4, 7, 4, "T"); },
    extra: { npcs: [{ id: "tc_tenant", x: 6, y: 2, look: L.granny || L.elder, dir: "down", talk: async () => {
      await say("GRANNY TINT", "Forty years I lived in black and white. This morning I found out my wallpaper has ducks on it. Yellow ducks! Who chose that? ...I chose that.");
      if (!TB.flag("TOO_TINT_GIFT")) { TB.setFlag("TOO_TINT_GIFT"); TB.give("creampie", 1); await notice("Got a Cream Pie! 'For the road, dearie. Don't throw it.'"); }
    } }] } });

  // ======================================================================
  //  DUSTDEVIL CANYON (route)
  // ======================================================================
  function drawCrate(px, py, t, label) { TB.rr(px + 8, py + 10, 48, 44, 4, "#c8904a", "#4a2a10", 3); TB.text("WACKO", px + 32, py + 22, 12, "#d8343a", "center", 900); if (label) TB.text(label, px + 32, py - 8, 14, "#fff", "center", 900); }
  function drawCactus(px, py) { ctx.fillStyle = "#3a9a4a"; ctx.fillRect(px + 26, py - 10, 14, 66); ctx.fillRect(px + 12, py + 10, 14, 8); ctx.fillRect(px + 12, py - 4, 8, 20); ctx.fillRect(px + 40, py + 4, 12, 8); ctx.fillRect(px + 46, py - 10, 8, 20); }
  function drawFakeRoad(px, py, t) { ctx.fillStyle = "#c86a3a"; ctx.fillRect(px, py, T, T); ctx.fillStyle = "#e8c08a"; ctx.fillRect(px + 8, py, 48, T); ctx.fillStyle = "#fff"; ctx.fillRect(px + 30, py + 8, 4, 20); ctx.fillRect(px + 30, py + 40, 4, 20); }
  (function () {
    const W = 40, H = 24;
    const g = G(W, H, "x");
    rect(g, 1, 1, 38, 22, ".");
    rect(g, 0, 10, 12, 11, "=");
    rect(g, 12, 4, 13, 11, "="); rect(g, 12, 4, 27, 5, "="); rect(g, 26, 4, 27, 11, "="); rect(g, 26, 10, 39, 11, "=");
    rect(g, 12, 16, 13, 17, "="); rect(g, 12, 12, 13, 15, "=");
    rect(g, 14, 16, 22, 17, "=");
    rect(g, 3, 2, 9, 7, '"'); rect(g, 16, 7, 23, 13, '"'); rect(g, 29, 14, 36, 20, '"'); rect(g, 2, 15, 9, 20, '"');
    for (const [x, y] of [[11, 2], [25, 15], [35, 3], [19, 20], [1, 13], [30, 7]]) put(g, x, y, "|");
    put(g, 11, 9, "n"); put(g, 14, 9, "n");
    TB.MAPS.too_canyon = {
      name: "Dustdevil Canyon", tiles: strs(g), grass: "#e8a868", grass2: "#d89858", path: "#f4d8a0", tall: "#a85a2a", wall: "#b85a3a", battleBg: "grass", realm: "Toonvale", outside: "x",
      encounters: { rate: 0.13, table: [["Cavedillo", 51, 53, 4], ["Spinnip", 51, 53, 3], ["Pupyote", 51, 53, 3], ["Bobkit", 51, 53, 3], ["Scaryak", 52, 53, 2], ["Sourpine", 52, 53, 1]] },
      buildings: [],
      signs: [
        { x: 11, y: 9, text: ["THIS WAY!"] }, { x: 14, y: 9, text: ["THIS WAY!", "(Both signs point at each other.)"] },
      ],
      warps: [
        { x: 0, y: 10, to: "too_tech", tx: 28, ty: 10, dir: "left" }, { x: 0, y: 11, to: "too_tech", tx: 28, ty: 11, dir: "left" },
        { x: W - 1, y: 10, to: "too_gulch", tx: 1, ty: 12, dir: "right" }, { x: W - 1, y: 11, to: "too_gulch", tx: 1, ty: 13, dir: "right" },
      ],
      objects: [
        // the crates for Parcel Pete (TOO-S01)
        { x: 25, y: 15, draw: (px, py) => drawCactus(px, py), use: () => TB.TOO2.crate(2) },
        { x: 25, y: 16, cond: () => TB.flag("TOO_S01_ON") && !TB.TOO2.hasCrate(2), draw: (px, py, t) => drawCrate(px, py, t, "?") },
        { x: 35, y: 3, draw: (px, py, t) => { TB.rr(px + 4, py - 20, 56, 76, 6, "#b85a3a", "#4a2a10", 3); if (TB.flag("TOO_S01_ON") && !TB.TOO2.hasCrate(1)) TB.text("PAINTED TUNNEL HERE", px + 32, py - 34, 12, "#fff", "center", 900); }, use: () => TB.TOO2.crate(1) },
        { x: 30, y: 7, cond: () => TB.flag("TOO_S01_ON") && !TB.TOO2.hasCrate(3), draw: (px, py, t) => { TB.rr(px + 10, py + 6, 44, 30, 6, "#4a4a58", "#101018", 3); ctx.fillRect(px + 22, py + 34, 20, 22); }, use: () => TB.TOO2.crate(3) },
        { x: 19, y: 20, cond: () => TB.flag("TOO_S01_ON") && !TB.TOO2.hasCrate(4), draw: (px, py, t) => { drawCrate(px, py, t); TB.drawIcon(sp("Pupyote"), px + 8, py - 30, 48, 0); }, use: () => TB.TOO2.crate(4) },
        { x: 11, y: 2, cond: () => TB.flag("TOO_S01_ON") && !TB.TOO2.hasCrate(0), draw: (px, py, t) => drawCrate(px, py - 30, t), use: () => TB.TOO2.crate(0) },
      ],
      npcs: [
        { id: "dc_fake", x: 13, y: 12, look: {}, dir: "down", drawFn: (px, py, t) => drawFakeRoad(px, py, t), talk: async () => { await say("(You walk straight into it. BONK! The road is painted on a rock wall. A very convincing painting. Sage was right: the left sign is the real road.)"); } },
        { id: "grit", x: 22, y: 16, look: L.grit, dir: "left", talk: () => TB.TOO2.grit() },
        tr({ id: "dc_cody", x: 8, y: 9, look: L.cowpoke, dir: "down", trainer: { id: "dc_cody", name: "COWPOKE CODY", sight: 3, team: () => [mon("Cavedillo", 53), mon("Bobkit", 53)],
          intro: ["Yee-haw! This canyon ain't big enough for the both of us! It's actually huge. But still!"], winLines: ["Well, shoot. I'll mosey."], prize: 1050 } }),
        tr({ id: "dc_rosa", x: 20, y: 6, look: L.cowpoke, dir: "down", trainer: { id: "dc_rosa", name: "STUNT RIDER ROSA", sight: 3, team: () => [mon("Spinnip", 53), mon("Wingpop", 53), mon("Hutchling", 54)],
          intro: ["I jump canyons on rocket skates! Mostly I jump INTO canyons. Battle!"], winLines: ["And that's the stunt where I fall off the cliff. Classic."], prize: 1080 } }),
        tr({ id: "dc_hattie", x: 32, y: 12, look: L.grit, dir: "up", trainer: { id: "dc_hattie", name: "PROSPECTOR HATTIE", sight: 3, team: () => [mon("Cavedillo", 53), mon("Duckat", 53), mon("Sourpine", 54)],
          intro: ["Gold in them thar hills! ...It's painted gold. Still counts! Battle!"], winLines: ["Fool's gold. Fool's battle. Fool's me."], prize: 1100 } }),
        Object.assign(tr({ id: "dc_pam", x: 15, y: 17, look: L.painter2, dir: "right", trainer: { id: "dc_pam", name: "PAINTER PAM", sight: 3, team: () => [mon("Pupyote", 54), mon("Spinnip", 54), mon("Morphlet", 54)],
          intro: ["I paint fake roads! It's art! It's also a trap! Battle!"], winLines: ["Okay, okay! No more fake roads. Today."], prize: 1100 } }), { talk: (n) => TB.TOO2.pam(n) }),
      ],
      triggers: [{ x: 2, y: 10, w: 1, h: 2, cond: () => TB.flag("TOO_SEAL_1") && !TB.flag("TOO_SAGE_1"), run: () => TB.TOO2.sage() }],
      onEnter: async () => { TB.banner("Dustdevil Canyon"); },
    };
  })();

  // ======================================================================
  //  CLIFFHANGER GULCH (town) and the WACKO Factory
  // ======================================================================
  const CG = {
    inn: { x: 3, y: 2, w: 5, h: 4, roof: "#ff8fb8", wall: "#fff4f8", label: "Healing Inn" },
    shop: { x: 9, y: 2, w: 5, h: 4, roof: "#3c8ef0", wall: "#f0f6ff", label: "Ink Shop" },
    post: { x: 3, y: 17, w: 6, h: 4, roof: "#3c6ef0", wall: "#e8f0ff", label: "Post Office" },
    gale: { x: 11, y: 17, w: 5, h: 4, roof: "#9ad8ff", wall: "#f4fbff", label: "Gale's House" },
    nail: { x: 18, y: 18, w: 4, h: 3, roof: "#8a5a2a", wall: "#d8b880", label: "One-Nail House" },
    wacko: { x: 17, y: 1, w: 11, h: 7, roof: "#d8343a", wall: "#d8d8e0", label: "WACKO Factory" },
    range: { x: 28, y: 15, w: 5, h: 5, roof: "#f2c232", wall: "#e8c08a", label: "Testing Range" },
  };
  function drawBell(px, py, t) { TB.rr(px + 4, py - 30, 56, 70, 26, "#c8a040", "#4a3a10", 4); ctx.fillStyle = "#9ad8ff"; ctx.beginPath(); ctx.arc(px + 32, py, 14, 0, 7); ctx.fill(); TB.text("DIVING BELL", px + 32, py - 50, 13, "#fff", "center", 900); }
  (function () {
    const W = 34, H = 26;
    const g = G(W, H, "x");
    rect(g, 1, 1, 32, 24, "=");
    rect(g, 1, 22, 32, 24, "x"); rect(g, 26, 21, 32, 24, "=");
    rect(g, 29, 21, 31, 23, "~");
    for (const [x, y] of [[8, 9], [24, 9], [16, 14], [8, 14]]) put(g, x, y, "L");
    put(g, 14, 10, "n");
    TB.MAPS.too_gulch = {
      name: "Cliffhanger Gulch", tiles: strs(g), paved: true, grass: "#e8a868", grass2: "#d89858", path: "#e8c08a", wall: "#8a5a2a", battleBg: "grass", realm: "Toonvale", outside: "x",
      buildings: [door(CG.inn, "cg_inn"), door(CG.shop, "cg_shop"), door(CG.post, "cg_post"), door(CG.gale, "cg_gale"), door(CG.nail, "cg_nail"),
        Object.assign(door(CG.wacko, "wf_1", { x: 7, y: 10 }), {}), Object.assign(door(CG.range, "wf_range", { x: 7, y: 10 }), {})],
      signs: [{ x: 14, y: 10, text: ["CLIFFHANGER GULCH. Hold on to your hat. And the railing. And your lunch.", "WACKO FACTORY: 'If It Backfires, It's Ours!'"] }],
      warps: [
        { x: 0, y: 12, to: "too_canyon", tx: 38, ty: 10, dir: "left" }, { x: 0, y: 13, to: "too_canyon", tx: 38, ty: 11, dir: "left" },
      ],
      objects: [{ x: 30, y: 21, draw: (px, py, t) => drawBell(px, py, t), use: () => TB.TOO2.bell() }],
      npcs: [
        { id: "cg_pete_out", x: 6, y: 12, look: L.parcel, dir: "down", cond: () => !TB.flag("TOO_M03_INTRO"), talk: () => TB.TOO2.m03intro() },
        { id: "cg_miner", x: 20, y: 12, look: L.grit, dir: "left", talk: async () => { await say("MINER", "This whole town's bolted to the cliff. When the wind blows, the houses wave. I wave back. It's polite."); } },
        tr({ id: "cg_dot", x: 26, y: 13, look: L.labcoat, dir: "left", trainer: { id: "cg_dot", name: "WACKO INTERN DOT", sight: 3, team: () => [mon("Goggalago", 53), mon("Sproutshell", 54)],
          intro: ["Intern Dot! I test the gadgets nobody else will test! Including you!"], winLines: ["Backfire! ...In a good way? In a good way."], prize: 1050 } }),
      ],
      overlay: () => { const t = TB.world.time || 0; ctx.fillStyle = "rgba(255,220,160," + (0.05 + Math.sin(t) * 0.02) + ")"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); },
      triggers: [{ x: 1, y: 12, w: 1, h: 2, cond: () => !TB.flag("TOO_M03_INTRO"), run: () => TB.TOO2.m03intro() }],
      onEnter: async () => { TB.banner("Cliffhanger Gulch"); },
    };
    // the factory door and the Testing Range open with the story
    const m = TB.MAPS.too_gulch;
    m.buildings[5].door.cond = () => TB.flag("TOO_M03_INTRO"); m.buildings[5].door.blockedText = ["POSTMASTER PARCEL PETE: Hey, pal! Over here first! Somethin's wrong with the crates!"];
    m.buildings[6].door.cond = () => TB.flag("TOO_FACTORY_SAVED"); m.buildings[6].door.blockedText = ["(A sign on the gate: 'TESTING RANGE. CLOSED UNTIL FURTHER BOOM.')"];
  })();
  const gq = (b) => out(b, "too_gulch");
  inn("cg_inn", "Gulch Healing Inn", L.nurse, "NURSE CLIFFORD", ["The beds are bolted down. The pillows aren't. Sleep tight and hold on!"], gq(CG.inn), "inn");
  inn("cg_shop", "Gulch Ink Shop", L.shop, "SLIM", ["Ink, gags and Moo Juice! Everything's on sale 'cause nothing's falling off the shelves today. Knock on wood."], gq(CG.shop), "shop", ["toonink", "plainink", "moojuice", "creampie", "bananapeel", "painttunnel", "giantmagnet", "anvil", "tonic"]);
  room("cg_post", { name: "Cliffhanger Post Office", exit: gq(CG.post), floor: "#e8f0ff", carpet: "#3c6ef0",
    build: (g) => { rect(g, 1, 1, 9, 1, "K"); rect(g, 2, 3, 8, 3, "T"); put(g, 5, 3, "F"); },
    extra: { npcs: [{ id: "parcelpete", x: 5, y: 2, look: L.parcel, dir: "down", talk: () => TB.TOO2.postmaster() }] } });
  room("cg_gale", { name: "Old Lady Gale's House", exit: gq(CG.gale), floor: "#f4fbff", carpet: "#9ad8ff",
    build: (g) => { rect(g, 1, 1, 3, 1, "K"); put(g, 9, 1, "B"); rect(g, 5, 4, 6, 4, "T"); },
    extra: { npcs: [{ id: "gale", x: 5, y: 2, look: L.granny || L.elder, dir: "down", talk: async () => {
      if (TB.flag("TOO_S01_DONE")) { await say("OLD LADY GALE", "My do-it-yourself tornado came! I opened it and FWOOSH! The whole house spun around twice! Best purchase I ever made. I'm ordering two more."); return; }
      await say("OLD LADY GALE", "I ordered a do-it-yourself tornado from WACKO six weeks ago. Six weeks! My hair's been flat the whole time. A lady needs wind in her hair, dearie.");
    } }] } });
  room("cg_nail", { name: "The One-Nail House", w: 9, h: 7, exit: gq(CG.nail), floor: "#d8b880", carpet: "#8a5a2a",
    build: (g) => { rect(g, 1, 1, 2, 1, "K"); put(g, 7, 1, "B"); },
    extra: { npcs: [{ id: "cg_nailman", x: 4, y: 2, look: L.cowpoke, dir: "down", talk: async () => { await say("HANK HANGWELL", "This house hangs off the cliff by one nail. One! I check it every morning. It's a really good nail. I named it Steve."); } }] } });

  // ---------- the WACKO Factory ----------
  const fac = { floor: "#c8c8d0", floor2: "#b8b8c4", wall: "#5a5a6a", carpet: "#d8343a" };
  function drawBench(px, py, t, label) { TB.rr(px + 2, py + 10, 60, 44, 6, "#8a8a9a", "#2a2a30", 3); ctx.fillStyle = "#f2c232"; ctx.fillRect(px + 12, py + 18, 16, 10); ctx.fillStyle = "#d8343a"; ctx.fillRect(px + 34, py + 18, 16, 10); if (label) TB.text(label, px + 32, py - 8, 13, "#fff", "center", 900); }
  function drawVat(px, py, t) { TB.rr(px - 20, py - 30, 104, 86, 20, TB.flag("TOO_FACTORY_SAVED") ? "#ff8fb8" : "#6a6a6a", "#2a2a30", 4); TB.text("GAG GOO", px + 32, py - 10, 16, "#fff", "center", 900); }
  const wf1 = room("wf_1", Object.assign({ name: "WACKO Factory: Spring Room", w: 15, h: 12, exit: { map: "too_gulch", x: 22, y: 8 },
    build: (g) => { rect(g, 1, 6, 13, 6, "W"); put(g, 7, 6, "c"); put(g, 7, 0, "c"); put(g, 7, 1, "c"); put(g, 2, 3, "|"); put(g, 12, 3, "|"); put(g, 11, 9, "|"); put(g, 3, 9, "|"); },
    extra: {
      npcs: [
        blocker({ id: "wf_g1", x: 7, y: 6, look: L.grunt, dir: "down", cond: () => !TB.flag("TOO_FACTORY_SAVED"), trainer: { id: "wf_g1", name: "REDACTOR GRUNT", sight: 3, team: () => [mon("Tinkerbeetle", 53), mon("Duckat", 53)],
          intro: ["Intruder! Quick, look busy! I mean, look scary!"], winLines: ["Okay, but you didn't see Brenda's spring. She's got one."], prize: 1100 } }, -1, -1),
        blocker({ id: "wf_brenda", x: 7, y: 2, look: L.grunt, dir: "down", cond: () => !TB.flag("TOO_FACTORY_SAVED"), trainer: { id: "wf_brenda", name: "REDACTOR GRUNT BRENDA", sight: 3, team: () => [mon("Pupyote", 54), mon("Spinnip", 53)],
          intro: ["The boss says no more springs. Only Erasers. I'm... fine with that. Totally fine."], winLines: ["Fine! FINE! (She drops a single spring. BOING.) ...I'll miss you, little guy."], prize: 1150 } }, 1, -1),
        { id: "wf_springman", x: 11, y: 4, look: L.labcoat, dir: "left", cond: () => TB.flag("TOO_FACTORY_SAVED"), talk: () => TB.TOO2.floor(0) },
      ],
      objects: [
        { x: 2, y: 3, draw: (px, py, t) => drawBench(px, py, t, "ROCKET SKATES"), use: () => TB.TOO2.floor(0) },
        { x: 12, y: 3, draw: (px, py, t) => { for (let i = 0; i < 3; i++) { ctx.strokeStyle = "#8a8a9a"; ctx.lineWidth = 4; ctx.beginPath(); for (let k = 0; k < 6; k++) ctx.lineTo(px + 10 + i * 18, py + 50 - k * 8 - Math.abs(Math.sin(t * 6 + i)) * 6); ctx.stroke(); } }, use: async () => { await say("(A shelf of springs going BOING BOING BOING. One of them goes boing. Lowercase. It's tired.)"); } },
        { x: 3, y: 9, draw: (px, py, t) => drawBench(px, py, t), use: async () => { await say("A blueprint is pinned to the bench: 'ROCKET SKATES MK. 999. Ignition order: LEFT, UP, RIGHT. (Do NOT go UP first. Ask me how I know.) — W.'"); } },
      ],
    } }, fac));
  wf1.warps.push({ x: 7, y: 0, to: "wf_2", tx: 7, ty: 10, dir: "up" });
  wf1.onEnter = async () => { TB.banner("WACKO Factory"); };

  const wf2 = room("wf_2", Object.assign({ name: "WACKO Factory: Assembly Line", w: 15, h: 12, exit: { map: "wf_1", x: 7, y: 1 },
    build: (g) => { rect(g, 1, 5, 12, 5, "|"); put(g, 7, 0, "c"); put(g, 7, 1, "c"); put(g, 12, 0, "c"); put(g, 12, 1, "c"); rect(g, 7, 2, 7, 4, "c"); put(g, 2, 8, "|"); put(g, 9, 8, "|"); },
    extra: {
      npcs: [{ id: "wf_tester2", x: 4, y: 9, look: L.labcoat, dir: "up", cond: () => TB.flag("TOO_FACTORY_SAVED"), talk: () => TB.TOO2.floor(1) }],
      objects: [
        { x: 2, y: 8, draw: (px, py, t) => drawBench(px, py, t, "EARTHQUAKE PILLS"), use: () => TB.TOO2.floor(1) },
        { x: 9, y: 8, draw: (px, py, t) => drawVat(px, py, t), use: async () => { await say(TB.flag("TOO_FACTORY_SAVED") ? "The GAG GOO vat, pink and bubbling. It smells like bubblegum and fireworks." : "A giant vat labeled GAG GOO. Grunts are pouring black ink into it. It's going grey."); } },
        ...[2, 4, 6, 8, 10].map((x) => ({ x, y: 5, draw: (px, py, t) => { TB.rr(px + 6, py + 14, 52, 36, 4, TB.flag("TOO_FACTORY_SAVED") ? "#c8904a" : "#8a8a8a", "#2a2a30", 3); TB.text(TB.flag("TOO_FACTORY_SAVED") ? "ROCKET" : "ERASER", px + 32, py + 26, 12, "#fff", "center", 900); } })),
      ],
    } }, fac));
  wf2.warps.push({ x: 7, y: 0, to: "wf_3", tx: 7, ty: 10, dir: "up", cond: () => TB.flag("TOO_WACKOFF_FREED"), blockedText: ["(The stairs to the top catwalk are chained. A tag says: 'KEY: BACK OFFICE.' Muffled shouting comes from the office door on the right.)"] },
    { x: 12, y: 0, to: "wf_office", tx: 5, ty: 6, dir: "up" });

  room("wf_office", Object.assign({ name: "Professor Wackoff's Office", exit: { map: "wf_2", x: 12, y: 1 },
    build: (g) => { rect(g, 1, 1, 3, 1, "K"); rect(g, 7, 1, 9, 1, "K"); rect(g, 3, 3, 7, 3, "T"); },
    extra: {
      npcs: [{ id: "wf_wackoff_tied", x: 5, y: 2, look: L.wackoff, dir: "down", cond: () => !TB.flag("TOO_FACTORY_SAVED"), talk: () => TB.TOO2.office() }],
      objects: [],
    } }, fac));

  const wf3 = room("wf_3", Object.assign({ name: "WACKO Factory: Top Catwalk", w: 15, h: 12, exit: { map: "wf_2", x: 7, y: 1 },
    build: (g) => { rect(g, 1, 4, 13, 4, "W"); put(g, 7, 4, "c"); rect(g, 5, 1, 9, 1, "|"); put(g, 2, 8, "|"); put(g, 12, 8, "|"); },
    extra: {
      npcs: [
        blocker({ id: "wf_chuck", x: 7, y: 4, look: L.grunt, dir: "down", cond: () => !TB.flag("TOO_FACTORY_SAVED"), trainer: { id: "wf_chuck", name: "REDACTOR GRUNT CHUCK", sight: 3, team: () => [mon("Goggalago", 54), mon("Pupyote", 54), mon("Duckat", 55)],
          intro: ["Halt! The middle button's off-limits! I mean... all buttons! Equally!"], winLines: ["Okay, fine. It's the middle one. Don't push the other ones. Seriously. Don't."], prize: 1300 } }, -1, -1),
        { id: "wf_tester3", x: 4, y: 9, look: L.labcoat, dir: "up", cond: () => TB.flag("TOO_FACTORY_SAVED"), talk: () => TB.TOO2.floor(2) },
      ],
      objects: [
        ...[6, 7, 8].map((x, i) => ({ x, y: 1, draw: (px, py, t) => { TB.rr(px + 14, py + 18, 36, 30, 6, "#4a4a58", "#101018", 3); ctx.fillStyle = "#e8343a"; ctx.beginPath(); ctx.arc(px + 32, py + 26, 12, 0, 7); ctx.fill(); }, use: () => TB.TOO2.button(i) })),
        { x: 2, y: 8, draw: (px, py, t) => drawBench(px, py, t, "GIANT SLINGSHOT"), use: () => TB.TOO2.floor(2) },
        { x: 12, y: 8, draw: (px, py, t) => drawBench(px, py, t, "SOUND ROOM"), use: () => TB.TOO2.soundRoom() },
      ],
    } }, fac));
  wf3.triggers = [{ x: 5, y: 3, w: 5, h: 1, cond: () => !TB.flag("TOO_FACTORY_SAVED") && beat("wf_chuck") && !TB.flag("TOO_BUTTON_HINT"), run: async () => { TB.setFlag("TOO_BUTTON_HINT"); await say("(Three big red buttons. Professor Wackoff said it's the middle one. He said 'probably.')"); } }];

  // ---------- the Testing Range: the gauntlet and Professor Wackoff ----------
  const RANGE = ["tr_springs", "tr_rita", "tr_dud"];
  room("wf_range", { name: "The Testing Range", w: 15, h: 12, exit: { map: "too_gulch", x: 30, y: 20 }, floor: "#e8c08a", floor2: "#d8b07a", wall: "#b85a3a", carpet: "#4a4a58",
    build: (g) => { for (const y of [7, 5, 3]) { rect(g, 1, y, 13, y, "W"); put(g, 7, y, "c"); } rect(g, 7, 8, 7, 10, "c"); put(g, 7, 2, "c"); put(g, 7, 4, "c"); put(g, 7, 6, "c"); put(g, 2, 1, "|"); put(g, 12, 1, "|"); },
    extra: {
      npcs: [
        { id: "tr_usher", x: 7, y: 7, look: L.labcoat, dir: "down", cond: () => !TB.TOO2.wackoffReady() && !TB.flag("TOO_SEAL_2"), talk: () => TB.TOO2.rangeGuard() },
        blocker({ id: "tr_springs", x: 7, y: 7, look: L.labcoat, dir: "down", cond: () => TB.TOO2.wackoffReady() || TB.flag("TOO_SEAL_2"), trainer: { id: "tr_springs", name: "SAFETY INSPECTOR SPRINGS", sight: 2, team: () => [mon("Sproutshell", 53), mon("Wingpop", 54)],
          intro: ["Safety first! Safety second! Battle third!"], winLines: ["That battle was NOT up to code. In your favor."], prize: 1150, after: ["Rita's next. She rides rockets. Indoors."] } }, -1, -1),
        blocker({ id: "tr_rita", x: 7, y: 5, look: L.cowpoke, dir: "down", cond: () => TB.TOO2.wackoffReady() || TB.flag("TOO_SEAL_2"), trainer: { id: "tr_rita", name: "ROCKET RIDER RITA", sight: 2, team: () => [mon("Spinnip", 54), mon("Zapcocoon", 54), mon("Goggalago", 54)],
          intro: ["Three! Two! One! BATTLE-OFF!"], winLines: ["Mission... scrubbed. Good flying, kid."], prize: 1200, after: ["Head Tester Dud is last. He's been blown up more than anybody alive."] } }, -1, -1),
        blocker({ id: "tr_dud", x: 7, y: 3, look: L.labcoat, dir: "down", cond: () => TB.TOO2.wackoffReady() || TB.flag("TOO_SEAL_2"), trainer: { id: "tr_dud", name: "HEAD TESTER DUD", sight: 2, team: () => [mon("Duckat", 54), mon("Sproutshell", 55), mon("Pupyote", 55)],
          intro: ["Head Tester Dud. Six hundred explosions and counting. Don't worry. I'm used to it."], winLines: ["...Six hundred and one."], prize: 1250, after: ["The Professor's up top. If he says 'stand back,' stand back. Further than that."] } }, -1, -1),
        { id: "wackoff", x: 7, y: 1, look: L.wackoff, dir: "down", talk: () => TB.TOO2.wackoff() },
      ],
      objects: [{ x: 2, y: 1, draw: (px, py) => { ctx.fillStyle = "#3a9a4a"; ctx.fillRect(px + 26, py - 10, 14, 66); TB.rr(px + 20, py - 30, 26, 40, 10, "#d8343a", "#2a2a30", 3); } }],
      onEnter: async () => { TB.banner("The Testing Range"); },
    } });

  // ======================================================================
  //  the story
  // ======================================================================
  const CRATES = ["on the mesa ledge", "behind a painted rock", "stuck in a cactus", "under an anvil", "under a Pupyote"];
  const FLOORS = [
    { name: "Rocket Skates", floor: "the Spring Room" },
    { name: "Earthquake Pills", floor: "the Assembly Line" },
    { name: "Giant Slingshot", floor: "the Top Catwalk" },
  ];
  const DUMMY = [() => [mon("Goggalago", 53), mon("Wingpop", 53)], () => [mon("Sproutshell", 54), mon("Zapcocoon", 54)], () => [mon("Tinkerbeetle", 54), mon("Goggalago", 55)]];
  function rivalMon(lv) { const st = S().rivalStarter && TB.CREATURES[S().rivalStarter] ? TB.CREATURES[S().rivalStarter].name : "Capup"; return mon(st, lv); }
  TB.TOO2 = {
    async colorIn() {
      TB.setFlag("TOO_COLOR"); TB.tooFilter();
      await TB.moment("SP-TOO-06", "flash");
      await say("(You step onto the Crossing and the film crackles... then COLOR pours in! Red roofs, blue sky, yellow road, green grass, all at once, like paint spilled from a bucket.)");
      TB.moment(null);
      await say("({STARTER} looks at its own paws and gasps. So do you. You're both in full color.)");
      await say("KID", "Mister! Miss! Look! The road's YELLOW! Was it always yellow?!");
      await say("(Back west, Gigglesburg and Whistle Lane stay in their old black and white. That's how they like it. But the color has reached you, and it sticks.)");
      TB.save();
    },
    // ---------- TOO-M03 part 1: Sage in the canyon ----------
    async sage() {
      TB.setFlag("TOO_SAGE_1");
      await say("(A cloud of zoom lines rushes past. Then a purple hoodie rushes past after it, yelling.)");
      await say("SAGE", "Get BACK here, you speedy little... AUGH!");
      await say("(Sage chases a dust cloud straight off a cliff edge. They hang in midair. They look down.)");
      await say("SAGE", "Oh no. I know this gag.");
      await say("(Sage holds up a tiny sign that says 'help.' Then falls. WHEEEEE... poof. A puff of dust far below. A moment later, Sage climbs back up, covered in dust, hair sticking straight up.)");
      await say("SAGE", "{PLAYER}! Don't. Say. ANYTHING.");
      const c = await choose(["Are you okay?!", "(Hold up a sign that says '10/10')"]);
      await say("SAGE", c === 0 ? "Totally fine! This place has rules! Fall off a cliff, just get dusty!" : "Wow. Wow! You're hilarious. A real comedian.");
      if (TB.flag("INTERLUDE_2_DONE")) { await say("SAGE", "Plot twist! Partners in crime-fighting meet again! Well, partners in cliff-falling."); await say("SAGE", "I've been training like crazy since the Blank Village. Show me what you've got, partner. Don't go easy."); }
      else if (TB.flag("INTERLUDE_1_DONE")) { await say("SAGE", "...Yeah. I'm doing okay. My partner's all colored in again. Mostly."); await say("SAGE", "I figured a goofy Realm would cheer us up. Turns out you can't fall off a cliff sadly. You just look sadly dusty. Which is worse."); await say("SAGE", "Battle me? I need to know we're still... us. You know?"); }
      else { await say("SAGE", "Plot twist: I came to Toonvale too! These things don't hold still! One of 'em painted a fake road. I walked into a WALL."); await say("SAGE", "You and me, right here. Winner gets bragging rights!"); }
      const team = [mon("Spinnip", 54), mon("Kunikit", 54), mon("Hootlet", 54), rivalMon(56)];
      const r = await TB.battle({ bg: "grass", trainer: { name: "SAGE", look: L.sage, team, lastLine: "Partner! Finish strong!",
        winLines: ["Okay, okay, I'll admit it. That was a pretty good gag. Your WHOLE team is a gag.", "That's a compliment! In Toonvale that's a compliment!"], loseLines: ["HA! Plot twist! The dusty one wins! Go heal up, champ."], prize: 2400 } });
      if (r === "lose") await TB.whiteout();
      await say("SAGE", "Hey, did you hear? Some grumpy Redactor's taking over the WACKO Factory. In Cliffhanger Gulch. I'd check it out, but I've got a coyote to catch. It owes me a sandwich.");
      await say("(Sage dashes off. Zoom lines. Then runs back.)");
      await say("SAGE", "Also, the sign on the left is the real road. The one on the right is painted. Trust me.");
      TB.save();
    },
    // ---------- TOO-M03 part 2: Crate Expectations ----------
    async m03intro() {
      if (TB.flag("TOO_M03_INTRO")) return;
      TB.setFlag("TOO_M03_INTRO");
      await say("(Wooden shacks bolted to a cliff face. One house hangs by a single nail. A huge factory sits on top, its chimneys shaped like rockets. But the chimneys puff grey smoke, and grey crates roll out on the belts.)");
      await say("POSTMASTER PARCEL PETE", "Mail call! Mail call! Uh... where are my crates? These are all GREY! Normally the WACKO crates are full of rockets, springs, giant slingshots...");
      await say("POSTMASTER PARCEL PETE", "Now they're all full of ERASERS. Big rubber ones. Who orders ten thousand erasers?");
      const c = await choose(["Redactors.", "A very nervous artist?"]);
      await say("POSTMASTER PARCEL PETE", c === 0 ? "Oh, those grey hoodie kids? They tipped me a gum wrapper." : "Ha! That'd be a LOT of mistakes, pal.");
      await say("POSTMASTER PARCEL PETE", "Professor Wackoff runs the place. Haven't seen him in days. Go check on him? The factory's up top.");
      TB.save();
    },
    async office() {
      if (TB.flag("TOO_WACKOFF_FREED")) { await say("PROFESSOR WACKOFF", "Middle button! Top catwalk! I THINK! Go, go!"); return; }
      await say("(A scrawny man in goggles and a singed lab coat is tied to a chair with rubber bands.)");
      await say("PROFESSOR WACKOFF", "Mmmf! Mmmf mmf! (The gag falls off.) Ahh! Thank you! Eureka-ka-BOOM!");
      await say("PROFESSOR WACKOFF", "Professor Wackoff! Inventor, genius, and owner of WACKO! I make gadgets! They mostly blow up. But in a GOOD way!");
      await say("PROFESSOR WACKOFF", "Those grey goons tied me up and turned my gag factory into an eraser factory! And the vat! They're mixing Blackout Ink into the GAG GOO!");
      await say("PROFESSOR WACKOFF", "If that goo goes into the pipes, every gadget in Toonvale turns grey and dull. No more rockets. No more springs. No more laughs!");
      await say("PROFESSOR WACKOFF", "We have to shut the vat down. Big red button, top catwalk. Actually, there are three big red buttons. Two of them launch me into the sky. It's the middle one. I think. Probably.");
      await say("PROFESSOR WACKOFF", "Here, the key to the catwalk chain. Go, go!");
      TB.setFlag("TOO_WACKOFF_FREED");
    },
    async button(i) {
      if (TB.flag("TOO_FACTORY_SAVED")) { await say("Three big red buttons. The middle one has a smiley face sticker on it now."); return; }
      if (!beat("wf_chuck")) return;
      if (i === 0) { await say("(Far below, Professor Wackoff rockets through the roof. 'WHEEEEE!' (twinkle))"); await say("(He lands back a minute later, smoking.) PROFESSOR WACKOFF: Middle one!"); return; }
      if (i === 2) { await say("(A boxing glove on a spring pops out and bonks Chuck. BOINK.)"); await say("REDACTOR GRUNT CHUCK", "I said DON'T."); return; }
      await say("(The vat shudders. KA-CHUNK. The grey goo drains away. The pipes cough up rainbow sparks. The factory roars back to life: rockets, springs, color.)");
      await TB.moment("SP-TOO-07", "flash");
      await say("PROFESSOR WACKOFF", "IT WORKS! It actually WORKS! I never say that! Eureka-ka-BOOM!");
      await say("(A distant explosion. Wackoff smiles.) PROFESSOR WACKOFF: ...and THAT was the normal amount of boom.");
      TB.moment(null);
      await say("(A grey crate on the belt opens by itself. A flat, ruler-straight face looks out. Admin Smudge.)");
      await say("ADMIN SMUDGE", "You turned the springs back on. Do you know what a spring does? It makes things bounce. Bouncing is undignified.");
      const c = await choose(["Why do you hate fun?", "Bouncing is great!"]);
      await say("ADMIN SMUDGE", c === 0 ? "I don't hate it. I just don't see it. Everyone laughs. I never get the joke." : "That is what everyone says. Right before they laugh at someone.");
      await say("ADMIN SMUDGE", "It doesn't matter. The factory was only Step Two. When all the laughs are gone, the Pen goes quiet. And the Pen guards something I need.");
      await say("(He closes the lid. The crate slides down a chute marked 'BUBBLETON — FRAGILE.')");
      await say("PROFESSOR WACKOFF", "Bubbleton? That's at the bottom of the sea! He's going to the reef! Here. A pass for my WACKO Diving Bell. Only gadget I ever made that never blew up. Mostly because I forgot to put in the explosive part. Ha!");
      TB.give("bellpass", 1); TB.give("giantmagnet", 2);
      await notice("Got the Diving Bell Pass and 2 Giant Magnets!");
      await say("PROFESSOR WACKOFF", "But first, Echoweaver... you saved my factory. Let me test my latest inventions on you! As a battle! I'm the Chapter Master here.");
      await say("PROFESSOR WACKOFF", "My testers will set you up on each floor: three gadgets, three Test Dummies. Then the Testing Range, by the cliff. My team will meet you there!");
      TB.setFlag("TOO_FACTORY_SAVED");
      TB.save();
    },
    // three test floors: a short puzzle, then a Test Dummy battle
    async floor(i) {
      if (!TB.flag("TOO_FACTORY_SAVED")) { await say("A gadget bench, buried under grey erasers. Not now."); return; }
      const f = (S().tooFloors = S().tooFloors || {});
      if (f[i]) { await say(["(The rocket skates sit on the bench, smoking happily.)", "(The pill bottles rattle. One of them is giggling.)", "(The slingshot creaks. There's a you-shaped dent in the far wall. It's not yours. It's Dud's.)"][i]); return; }
      if (!S().tooPuzzle || !S().tooPuzzle[i]) {
        let ok = false;
        if (i === 0) {
          await say("WACKO TESTER", "Rocket Skates Mark 999! Fire the three boosters in the right order or... well. You'll see. The blueprint's on the bench by the door.");
          const seq = [];
          for (let k = 0; k < 3; k++) seq.push(await choose(["LEFT", "UP", "RIGHT"], "Booster " + (k + 1) + " of 3"));
          ok = seq.join() === "0,1,2";
        } else if (i === 1) {
          await say("WACKO TESTER", "Earthquake Pills! Three jars. One shakes the floor, one shakes YOU, and one is just mints. We need the mints for the test. Labels fell off, of course.");
          await say("(Jar A rattles. Jar B is perfectly still. Jar C is vibrating so hard it's walking across the bench.)");
          const c = await choose(["Jar A (rattles)", "Jar B (perfectly still)", "Jar C (walking away)"]);
          ok = c === 1;
        } else {
          await say("WACKO TESTER", "The Giant Slingshot! The target's three crates away. One notch of pull is one crate. Not two. Definitely not seven. Dud tried seven.");
          const c = await choose(["Pull 1 notch", "Pull 3 notches", "Pull 7 notches"]);
          ok = c === 1;
        }
        if (!ok) { await say(["(FWOOSH! The skates fire straight up. You hit the ceiling, bounce off a spring and land in a box of erasers. BOING.)", "(You open the jar. The FLOOR shakes. Then you shake. Then the tester shakes. Everyone is shaking. Wrong jar.)", "(TWANG! You fly past the target, through a window and back in through a different window. Wrong pull.)"][i]); await say("WACKO TESTER", "Backfire! Wonderful! Again!"); return; }
        S().tooPuzzle = S().tooPuzzle || {}; S().tooPuzzle[i] = true;
        await say(["(VROOM! The skates zip in a perfect loop and park themselves.)", "(Minty fresh. The tester writes 'MINTS: CONFIRMED' on a clipboard.)", "(THWACK! Bullseye! The crate pops open. It's full of confetti.)"][i]);
      }
      await say("WACKO TESTER", "Gadget passed! Now the field test: TEST DUMMY, activate!");
      const team = DUMMY[i]();
      const r = await TB.battle({ bg: "grass", trainer: { name: "TEST DUMMY MK-" + (i + 1), look: L.dummy, team, winLines: ["(The Test Dummy's head spins around three times and falls off. It gives a thumbs-up.)"], prize: 900 } });
      if (r !== "win") { if (r === "lose") await K.lose("wf_dummy" + i, team, "the Test Dummy"); return; }
      f[i] = true;
      await notice("Gadget tests: " + Object.keys(f).length + " of 3");
    },
    async soundRoom() {
      if (!TB.flag("TOO_FACTORY_SAVED")) { await say("A soundproof booth. Something inside goes 'mmf.'"); return; }
      if (!TB.flag("TOO_S04_ON") || TB.flag("TOO_S04_SOUND")) { await say("The WACKO sound room. Racks of BONKs, BOINGs and KABOOMs in glass jars."); return; }
      const c = await choose(["BONK", "BOING", "KABOOM"], "Flicker needs one clean sound for the Bijou. Which jar?");
      await say("PROFESSOR WACKOFF (over the speaker)", "All three! Take all three! A cartoon needs a BONK, a BOING and a KABOOM! Eureka-ka-BOOM!");
      TB.setFlag("TOO_S04_SOUND");
      await notice("Got a clean " + ["BONK", "BOING", "KABOOM"][c] + " (and the other two) for Flicker!");
    },
    // ---------- TOO-S01: Return to Sender ----------
    hasCrate(i) { return !!(S().tooCrates && S().tooCrates[i]); },
    async crate(i) {
      if (!TB.flag("TOO_S01_ON") || this.hasCrate(i)) { if (i === 2) await say("A cactus. Very pointy. It looks smug."); else if (i === 1) await say("A rock wall with a painted picture of a road on it."); return; }
      const need = { 1: "painttunnel", 2: "giantmagnet" }[i];
      if (need && !(S().bag[need] > 0)) { await say(i === 1 ? "(A crate is stuck INSIDE the painting on the rock. You need a Painted Tunnel to get in.)" : "(A crate is wedged deep inside the cactus. You'd need a Giant Magnet to pull it out.)"); return; }
      if (need) S().bag[need]--;
      if (i === 4) {
        await say("(A Pupyote is sitting on a crate. It refuses to get off the box. It growls a very small growl.)");
        const r = await TB.battle({ wild: raw("Pupyote", 52), bg: "grass" });
        if (r === "lose") { await TB.whiteout(); return; }
        if (r === "run") return;
        await say("(The Pupyote hops off. It looks offended. It leaves.)");
      } else await say(["(You climb the mesa ladder. A crate sits on the edge, wobbling. You grab it.)", "(You paint a tunnel on the rock, crawl into the picture and pull the crate out. It's labeled 'GIANT SLINGSHOT.')", "(KLANNNG! The magnet yanks the crate out of the cactus. And forty spines. The crate says 'ROCKET SKATES.')", "(It's an anvil. With a shipping label on it. The anvil IS the crate. You roll it along.)"][i]);
      (S().tooCrates = S().tooCrates || {})[i] = true;
      await notice("WACKO crates found: " + Object.keys(S().tooCrates).length + " of 5");
    },
    async postmaster() {
      if (!TB.flag("TOO_FACTORY_SAVED")) { await say("POSTMASTER PARCEL PETE", "Grey crates! Grey crates everywhere! The factory, pal! Somethin's wrong up there!"); return; }
      if (!TB.flag("TOO_S01_ON")) {
        TB.setFlag("TOO_S01_ON");
        await say("POSTMASTER PARCEL PETE", "Pal! The grey goons scattered five WACKO crates all over Dustdevil Canyon! Folks ordered those! Rocket skates! Giant slingshots! A do-it-yourself tornado!");
        await say("POSTMASTER PARCEL PETE", "Find all five and bring 'em here. One's on a mesa, one's in a painted rock, one's in a cactus, one IS an anvil, and one's got a Pupyote sittin' on it. Bring a Painted Tunnel and a Giant Magnet!");
        return;
      }
      const n = Object.keys(S().tooCrates || {}).length;
      if (n < 5) { await say("POSTMASTER PARCEL PETE", "Crates: " + n + " of 5. Dustdevil Canyon! Mesa, painted rock, cactus, anvil, Pupyote."); return; }
      if (!TB.flag("TOO_S01_DONE")) {
        TB.setFlag("TOO_S01_DONE"); TB.give("mailcrate", 1); S().coins += 1500;
        await say("POSTMASTER PARCEL PETE", "All five! (He stamps them so fast the stamp catches fire.) Delivered! Old Lady Gale's tornado opened by itself. Her house spun twice. She loves it.");
        await say("POSTMASTER PARCEL PETE", "Here's one that came back marked 'Return to Sender.' It's a Mail-Order Crate. Nobody'll take it. It keeps tryin' to launch. Use it on a Rocketyote and it'll build itself a whole crate-mech. Clank, clank!");
        await notice("Got the Mail-Order Crate and 1,500 coins!");
        return;
      }
      await say("POSTMASTER PARCEL PETE", "Mail's movin', pal! Thanks to you, nobody's waitin' on a tornado.");
    },
    // ---------- Grit, Painter Pam, Flicker, Fran ----------
    async grit() {
      if (!S().bag.quitcounter) {
        await say("(A dusty, bandaged old prospector sits under a crater shaped exactly like himself.)");
        await say("GRIT McGUFFIN", "Howdy. Name's Grit. I've been chasin' the same speedy bird for forty years. Fell off nine hundred cliffs. Got anviled six hundred times. Rocket skates? Don't ask.");
        await say("GRIT McGUFFIN", "Caught the bird? Nope! Ever gonna quit? NOPE! See a Pupyote? Same as me. Losin' doesn't stop 'em. It makes 'em SMARTER.");
        await say("GRIT McGUFFIN", "Once it grows into a Schemeote, it keeps count of every loss. Hits ten... WHOOSH! Rocket time!");
        TB.give("quitcounter", 1); await notice("Got the Never-Quit Counter!");
        await say("GRIT McGUFFIN", "It clicks every time you lose with a Schemeote in your party. But listen, kid: losin' ten times ain't the point. Gettin' up eleven is.");
        return;
      }
      const n = S().tooLosses || 0;
      if (n >= 10 && !TB.flag("TOO_GRIT_PRIZE")) { TB.setFlag("TOO_GRIT_PRIZE"); S().coins += 3000; TB.give("gildedink", 1); await say("GRIT McGUFFIN", "Ten clicks! That's grit, kid. Here. Three thousand coins and the shiniest Ink I own."); await notice("Got 3,000 coins and a Gilded Ink!"); return; }
      await say("GRIT McGUFFIN", "Counter says " + n + ". Keep gettin' up, kid. The bird's out there. I can feel it.");
    },
    async pam(n) {
      if (!beat("dc_pam")) return TB.trainerChallenge(n, false);
      if (TB.flag("TOO_S04_ON") && !TB.flag("TOO_S04_PAINT")) { TB.setFlag("TOO_S04_PAINT"); await say("PAINTER PAM", "Flicker needs color for the Bijou? Take my best can. Canyon Orange. It's what the sunset's painted with."); await notice("Got a can of Canyon Paint for Flicker!"); return; }
      await say("PAINTER PAM", "I paint REAL roads now. ...They're painted on real ground. That counts.");
    },
    async flicker() {
      if (TB.flag("TOO_S04_DONE")) {
        await say("FLICKER", "Welcome back to the Bijou! Show's on the house for you. Sit, rest, enjoy the mouse!");
        TB.healParty(); await say("(You watch a cartoon. Your Echoes laugh themselves silly. They're fully rested!)"); return;
      }
      if (!TB.flag("TOO_S04_ON")) {
        if (!TB.flag("TOO_SEAL_1")) { await say("FLICKER", "Welcome to the Bijou! Our big show tonight is... nothing. Sorry."); return; }
        TB.setFlag("TOO_S04_ON");
        await say("(A small usher with a flashlight for a nose waits at the door.)");
        await say("FLICKER", "Welcome to the Bijou! Our big show tonight is... nothing. Our film got scratched up! It's the oldest cartoon in Toonvale. I want to remaster it. Clean it up, add color, keep its heart.");
        await say("FLICKER", "But I need three things. Fresh color from the canyon (Painter Pam has the good stuff), a clean sound from the WACKO Factory's sound room, and a new frame from Lightbox Studios.");
        return;
      }
      const have = ["TOO_S04_PAINT", "TOO_S04_SOUND", "TOO_S04_FRAME"].filter((f) => TB.flag(f)).length;
      if (have < 3) { await say("FLICKER", "Got " + have + " of 3! Canyon paint (Painter Pam, Dustdevil Canyon), a clean sound (WACKO sound room, top catwalk), and a new frame (Lightbox Studios)."); return; }
      TB.setFlag("TOO_S04_DONE"); TB.give("remasterreel", 1); TB.give("bijouticket", 1);
      await say("FLICKER", "That's everything! Roll film!");
      await say("(The old cartoon plays. It's a black-and-white mouse dancing. Then the colors pour in. The crowd cheers.)");
      await say("FLICKER", "It's the same story, just... brighter. Here, take the leftover reel. The Remaster Reel. Give it to a Toonmouse and it'll get the full modern-movie makeover. Same mouse. Same heart. Just... remastered.");
      await notice("Got the Remaster Reel and a free Bijou Ticket!");
    },
    async fran() {
      if (!TB.flag("TOO_SEAL_1")) { await say("FOLEY FRAN", "(She waves silently. A sign on her desk says 'BACK SOON. SOUNDS PENDING.')"); return; }
      if (!TB.flag("TOO_S06_ON")) {
        TB.setFlag("TOO_S06_ON");
        await say("FOLEY FRAN", "(She waves her arms silently and hands you a note.)");
        await say("(The note: 'THE REDACTORS STOLE MY SOUND EFFECTS. I CAN'T EVEN TALK. HELP. They got loose on Whistle Lane: a BONK, a ZIP and a BOING. They RUN.')");
        return;
      }
      const n = Object.keys(S().tooSfx || {}).length;
      if (n < 3) { await say("(Fran holds up " + n + " finger" + (n === 1 ? "" : "s") + ", then points west toward Whistle Lane. Three sounds to catch.)"); return; }
      if (!TB.flag("TOO_S06_DONE")) {
        TB.setFlag("TOO_S06_DONE"); TB.give("toonink", 5); S().coins += 2000;
        await say("FOLEY FRAN", "BOING! Oh! I can talk again! ZIP! Thank you! BONK! Sorry, still sorting them.");
        await say("FOLEY FRAN", "Here, take these. And this KA-BOOM money. Use it wisely. Or loudly. Loudly's fine.");
        await notice("Got 5 Toon Inks and 2,000 coins!");
        return;
      }
      await say("FOLEY FRAN", "(clip-clop clip-clop) That's me walking! I do my own footsteps now!");
    },
    async sfx(i) {
      const f = (S().tooSfx = S().tooSfx || {});
      if (f[i]) return;
      const name = ["BONK", "ZIP", "BOING"][i], need = ["bananapeel", "painttunnel", "anvil"][i];
      await say("(A big floating '" + name + "!' word bounces down the lane. It's a runner!)");
      const have = ["bananapeel", "painttunnel", "giantmagnet", "anvil"].filter((g) => S().bag[g] > 0);
      if (!have.length) { await say("(You have no gags! The " + name + " zips off. Get gags at a shop.)"); return; }
      const p = await choose(have.map((g) => "Use a " + TB.ITEMS[g].name).concat(["Grab it"]), "Catch the " + name + "!");
      if (p < 0 || p >= have.length) { await say("(It slips through your fingers with a tiny '" + name.toLowerCase() + ".')"); return; }
      S().bag[have[p]]--;
      if (have[p] !== need) { await say("(The " + name + " dodges the " + TB.ITEMS[have[p]].name + ". " + ["A BONK needs something to bonk ITSELF on. A Banana Peel?", "A ZIP is too fast to hit. It needs somewhere to zip INTO. A Painted Tunnel?", "A BOING bounces off the ground. Stop it from above. A Falling Anvil?"][i] + ")"); return; }
      f[i] = true;
      await say(["(The BONK slips on the peel and bonks itself. BONK! Caught!)", "(The ZIP zips into the painted tunnel. zip. Caught!)", "(The anvil lands on the BOING. boing... Caught!)"][i]);
      await notice("Fran's sound effects: " + Object.keys(f).length + " of 3");
    },
    // ---------- the Diving Bell ----------
    async bell() {
      if (!S().bag.bellpass) { await say("The WACKO Diving Bell. A brass bell on a big chain over the water. A sign: 'PASSHOLDERS ONLY. NO EXPLOSIVES. (WE MEAN IT THIS TIME.)'"); return; }
      if (!TB.flag("TOO_SEAL_2")) { await say("PROFESSOR WACKOFF (from the factory window)", "Not yet! The Bell's cleared for launch once you've passed my test! Testing Range, Echoweaver!"); return; }
      if (!TB.MAPS.too_kelp) { await say("(The Diving Bell creaks on its chain. It isn't ready to go down yet.)"); return; }
      const p = await choose(["Dive to Kelp Highway", "Not yet"], "Take the WACKO Diving Bell down?");
      if (p !== 0) return;
      await say("(GLUB GLUB GLUB. The bell sinks. Bright fish swim past wearing tiny hats.)");
      await fadeTo("too_kelp", 2, 4, "down");
    },
    // ---------- the Backfire Seal ----------
    checklist() {
      return [
        { name: "Crate Expectations", how: "Save the WACKO Factory (Cliffhanger Gulch)", now: TB.flag("TOO_FACTORY_SAVED") ? 1 : 0, need: 1 },
        { name: "Test the gadgets", how: "A puzzle and a Test Dummy on each WACKO floor", now: Object.keys(S().tooFloors || {}).length, need: 3 },
        { name: "Return to Sender", how: "Bring Parcel Pete the 5 WACKO crates from Dustdevil Canyon", now: TB.flag("TOO_S01_DONE") ? 5 : Object.keys(S().tooCrates || {}).length, need: 5 },
        { name: "Dustdevil Canyon trainers", how: "Cowpoke Cody, Stunt Rider Rosa, Prospector Hattie and Painter Pam", now: ["dc_cody", "dc_rosa", "dc_hattie", "dc_pam"].filter(beat).length, need: 4 },
      ];
    },
    wackoffReady() { return this.checklist().every(K.done) && TB.flag("TOO_S01_DONE"); },
    async rangeGuard() {
      await say("WACKO TESTER", "The Professor only tests Echoweavers who've helped the whole Gulch. Here's his checklist:");
      for (const c of this.checklist()) await say((K.done(c) ? "✓ " : "○ ") + c.name + ": " + c.how + " (" + Math.min(c.now, c.need) + "/" + c.need + ")");
      await say("(Check it any time: Menu > Journal.)");
    },
    async wackoff() {
      if (TB.flag("TOO_SEAL_2")) { await say("PROFESSOR WACKOFF", "Invention one thousand: a toaster that makes waffles! It backfired. It makes pancakes. DELICIOUS backfire!"); return; }
      if (!this.wackoffReady() || RANGE.some((id) => !beat(id))) { await say("PROFESSOR WACKOFF", "Not yet, not yet! My team gets first crack! Safety first! Then boom!"); return; }
      if (!TB.flag("TOO_WACKOFF_TALK")) {
        await say("(A desert yard full of scorch marks, dents and a rocket stuck in a cactus.)");
        await say("PROFESSOR WACKOFF", "Welcome to the Testing Range! Mind the craters. I made them all. Proudly! ...Proudly-ish.");
        await say("PROFESSOR WACKOFF", "Can I tell you a secret, Echoweaver? Nine hundred and ninety-nine inventions. Every single one backfired. A real inventor makes things that WORK. Maybe I'm just... a walking boom.");
        const c = await choose(["Everyone in Toonvale buys your stuff.", "The backfire is the best part!"]);
        await say("PROFESSOR WACKOFF", c === 0 ? "They... do. They do! Why do they do that?" : "The best... part? Hmm. HMMMM!");
        await say("PROFESSOR WACKOFF", "Wait. A rocket that works just flies. A rocket that backfires makes everyone LAUGH. Toonvale doesn't need gadgets that work. It needs gadgets that go BOOM!");
        await say("PROFESSOR WACKOFF", "I haven't failed nine hundred and ninety-nine times... I've SUCCEEDED! At comedy! Eureka-ka-BOOM!");
        TB.setFlag("TOO_WACKOFF_TALK");
      }
      const p = await choose(["Battle!", "Not yet."], "Battle Professor Wackoff for the Backfire Seal?");
      if (p !== 0) { await say("PROFESSOR WACKOFF", "I'll be right here. Inventing. Stand back."); return; }
      await say("PROFESSOR WACKOFF", "Now, let's see how YOUR team handles a backfire!");
      const team = [mon("Tinkerbeetle", 55), mon("Duckat", 55), mon("Goggalago", 56), mon("Pupyote", 57)];
      let used = false;
      const r = await TB.battle({ bg: "grass", trainer: { name: "PROFESSOR WACKOFF", look: L.wackoff, team, lastLine: "My finest test subject! Go!",
        winLines: ["KA-BOOM! I mean, ka-BOOM for YOU! You won! That's a success too!"], loseLines: ["It worked! Something worked! ...Oh, that's bad for you. Sorry! Try again!"], prize: 5000 },
        hud: () => used ? "" : "WACKOFF has a gadget ready...",
        onTurn: async (B) => {
          if (used || B.turn < 2) return;
          used = true;
          const f = B.foe();
          await say("PROFESSOR WACKOFF", "Time for the Gadget-o-Matic! Stand back!");
          if (Math.random() < 0.5) { f.hp = Math.min(f.maxhp, f.hp + Math.round(f.maxhp * 0.3)); await say("(The gadget patches up " + TB.monName(f) + "! It actually worked!) PROFESSOR WACKOFF: EUREKA!"); }
          else { f.hp = Math.max(1, f.hp - Math.round(f.maxhp * 0.25)); B.flash.foe = 0.5; await say("(KA-BOOM! The gadget backfires right on " + TB.monName(f) + "!) PROFESSOR WACKOFF: EUREKA-KA-BOOM! Wasn't that GREAT?"); }
        } });
      if (r !== "win") { if (r === "lose") await K.lose("too_wackoff", team, "Professor Wackoff"); return; }
      TB.setFlag("TOO_SEAL_2"); S().seals = (S().seals || 0) + 1;
      await TB.moment("SP-TOO-08", "flash");
      await notice("Got the Backfire Seal!");
      TB.moment(null);
      await say("PROFESSOR WACKOFF", "For you, the Backfire Seal! Shaped like a little rocket. Do not light it.");
      await say("PROFESSOR WACKOFF", "It lets your Echoes Climb, but you climb fine already, so here's 500 coins. And the Diving Bell is cleared for launch! Next stop, the bottom of the sea! The dock's at the bottom of the Gulch.");
      S().coins += 500;
      await say("PROFESSOR WACKOFF", "I'll call your Pageturner if I invent anything new! Which is hourly!");
      TB.save();
    },
    journalRows() {
      const rows = [];
      if (!TB.flag("TOO_SEAL_1")) return rows;
      if (!TB.flag("TOO_SAGE_1")) rows.push({ label: "○ Someone is chasing a dust cloud", sub: "Dustdevil Canyon, east of Technicolor Crossing" });
      if (!TB.flag("TOO_SEAL_2")) {
        rows.push({ label: "Professor Wackoff's Seal", sub: TB.flag("TOO_FACTORY_SAVED") ? "Finish these, then the Testing Range team, then Wackoff" : "Cliffhanger Gulch, past Dustdevil Canyon. The WACKO Factory has gone grey" });
        rows.push(...K.rows(this.checklist()));
        if (this.wackoffReady()) rows.push({ label: "○ The Testing Range gauntlet", sub: "Inspector Springs, Rocket Rider Rita and Head Tester Dud, then Wackoff", right: RANGE.filter(beat).length + " / 3" });
      } else rows.push({ label: "✓ Backfire Seal", sub: "Earned from Professor Wackoff at the Testing Range", dim: true });
      if (TB.flag("TOO_S04_ON") && !TB.flag("TOO_S04_DONE")) rows.push({ label: "○ Remastered (the Bijou)", sub: "Canyon paint (Painter Pam), a clean sound (WACKO top catwalk), a new frame (Lightbox Studios)", right: ["TOO_S04_PAINT", "TOO_S04_SOUND", "TOO_S04_FRAME"].filter((f) => TB.flag(f)).length + " / 3" });
      if (TB.flag("TOO_S06_ON") && !TB.flag("TOO_S06_DONE")) rows.push({ label: "○ The Sound Effects Shortage", sub: "Catch the BONK, ZIP and BOING on Whistle Lane; then Foley Fran", right: Object.keys(S().tooSfx || {}).length + " / 3" });
      if (S().bag.quitcounter) rows.push({ label: "Never-Quit Counter", sub: "Losses with a Schemeote in the party (Grit, Dustdevil Canyon)", right: Math.min(10, S().tooLosses || 0) + " / 10", dim: true });
      return rows;
    },
  };

  // Foley Fran's runaway sounds on Whistle Lane
  TB.MAPS.too_whistle.objects.push(...[[11, 12], [22, 4], [33, 13]].map(([x, y], i) => ({ x, y, cond: () => TB.flag("TOO_S06_ON") && !(S().tooSfx || {})[i],
    draw: (px, py, t) => TB.text(["BONK!", "ZIP!", "BOING!"][i], px + 32, py + 10 + Math.sin(t * 6 + i) * 8, 22, "#2a2a2a", "center", 900), use: () => TB.TOO2.sfx(i) })));

  // Gertie's Gag Gauntlet (TOO-S08) after the Backfire Seal
  const prevGertie = TB.TOO.gertie;
  TB.TOO.gertie = async function () {
    if (TB.flag("TOO_SEAL_2") && !S().bag.gagbelt) {
      const p = await choose(["Take the Gag Gauntlet", "Just shopping"], "GAGSMITH GERTIE: Sugar, I've got a challenge. My famous Gag Gauntlet. Five runners, one minute!");
      if (p === 0) return TB.TOO2.gauntlet();
    }
    return prevGertie.apply(this, arguments);
  };
  TB.TOO2.gauntlet = async function () {
    await say("GAGSMITH GERTIE", "Stop 'em all with the right gag and I'll give ya my Gag Belt. My most precious possession! After my hat. And my rubber chicken. Third most precious.");
    await say("GAGSMITH GERTIE", "Gags are on the house for this one. Ready? GO!");
    const RUN = [
      { who: "a Squeakit zipping along the ground", ok: 0 },
      { who: "a Duckat clutching a shiny coin", ok: 2 },
      { who: "a Spinnip going so fast it's a blur", ok: 1 },
      { who: "a Fledgedge flying overhead", ok: 3 },
      { who: "...PIP NEWSREEL? He isn't an Echo. He ran in anyway", ok: -1 },
    ];
    const G4 = ["Banana Peel", "Painted Tunnel", "Giant Magnet", "Falling Anvil"];
    for (const r of RUN) {
      const c = await choose(G4, "Runner: " + r.who + "!");
      if (r.ok === -1) { await say("PIP NEWSREEL", "EXTRA! Reporter gets bonked! (BOING) Great headline!"); continue; }
      if (c !== r.ok) { await say("(It gets away! The clock runs out.)"); await say("GAGSMITH GERTIE", "Close, sugar! Peel for the ground, magnet for the shiny, tunnel for the speedy, anvil for the flyers. Try again!"); return; }
      await say("(" + ["WHOOP! SPLAT!", "KLANNNG!", "THUD! Stuck in the picture!", "BONK!"][c] + ")");
    }
    TB.give("gagbelt", 1); TB.give("bananapeel", 10);
    await say("GAGSMITH GERTIE", "Ya did it! Here's the Gag Belt. Half the time, a gag ya use snaps right back into the loop. And ten Banana Peels. Now get out there and make Toonvale laugh!");
    await notice("Got the Gag Belt and 10 Banana Peels!");
  };
  TB.TOO_JOURNAL.push(() => TB.TOO2.journalRows());
})(window.TB);

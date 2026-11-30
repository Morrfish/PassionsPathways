// Taleborn: Capeworth part 1 (owner 2026-11-30: "Can we go ahead and just build the remainder of the game?").
// The Heroes & Villains Realm: the Rift Gate's new stop, the Rift Rooftop and the Splash Page Overpass (arrival route),
// CAP-M01 with the Rescue and Reform tutorials, the Hero/Villain meter (ALIGN), Splash Page Plaza (ten buildings),
// the Hero Hotline, Sir Whiskerton, and Captain Valor's Valor Seal (checklist, Dome gauntlet, CAP-C1).
// Story source: story/03_CAPEWORTH.md (Sections 1-5, 9, 15, and "Realm layout" at the end).
// Levels: Capeworth is built as the second Realm, so its teams continue Sakuraden's ladder (Seal aces 39, 42, 45, 48).
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, T = 64;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const K = TB.KIT("Capeworth", { battleBg: "comic", floor: "#e8e0f0", floor2: "#d8d0e4", wall: "#f4f0fa", carpet: "#3c6ef0" });
  const { mon, raw, G, rect, put, strs, beat, tr, blocker, room, door, out, inn, sign } = K;
  const L = TB.LOOKS;
  Object.assign(L, {
    bree: { shirt: "#2a4a9a", hair: "#e0a050", pants: "#2a3a6a", hat: "#2a4a9a" },
    cop: { shirt: "#2a4a9a", hair: "#3a2a1a", pants: "#2a3a6a", hat: "#2a4a9a" },
    hero: { shirt: "#d8343a", hair: "#f2c232", pants: "#2a4a9a" },
    hero2: { shirt: "#3cb4ff", hair: "#3a2a1a", pants: "#f2c232" },
    valor: { shirt: "#d8343a", hair: "#c8c8d0", pants: "#d8343a", apron: "#f2c232" },
    cadet: { shirt: "#f2c232", hair: "#3a2a1a", pants: "#2a4a9a" },
    painter: { shirt: "#ffffff", hair: "#8a5a2a", pants: "#3cb4ff", hat: "#f2c232" },
    rich: { shirt: "#2a7a4a", hair: "#c8c8d0", pants: "#2a2a30", hat: "#2a2a30" },
    jogger: { shirt: "#ff7a3a", hair: "#2a1a10", pants: "#3a3a48" },
    nerd: { shirt: "#7a5ad8", hair: "#3a2a1a", pants: "#4a4a58" },
    baker: { shirt: "#ffffff", hair: "#5a3a1a", pants: "#8a5a3a", apron: "#ffffff" },
    news: { shirt: "#c8b8a0", hair: "#2a2a2a", pants: "#5a4a3a", hat: "#5a4a3a" },
    steele: { shirt: "#8a7a5a", hair: "#a8a8a8", pants: "#4a4a4a" },
    null: { shirt: "#5a5a6a", hair: "#2a2a30", pants: "#3a3a44", hood: "#2a2a30" },
    granny2: { shirt: "#c8a0d8", hair: "#e8e8e8", pants: "#6a5a7a" },
  });
  TB.ITEMS.comicink = { name: "Comic Ink", desc: "Bold, dotted Ink. Much stronger in Capeworth.", ink: 1.0, realmInk: "Capeworth", price: 400 };
  TB.ITEMS.herosnack = { name: "Hero Snack", desc: "Fills a third of a Villain Echo's Redemption bar in battle.", redeem: 1, price: 300 };
  TB.ITEMS.sandwich = { name: "Hero Sandwich", desc: "A very good sandwich. Restores 60 HP.", heal: 60, price: 300 };

  // ---------- the Hero/Villain meter ----------
  TB.alignAdd = async function (d) {
    S().align = Math.max(-100, Math.min(100, (S().align || 0) + d));
    await notice((d > 0 ? "Hero +" + d : "Villain " + d) + "  (Hero/Villain meter: " + TB.alignName() + ", " + S().align + ")");
  };
  TB.alignName = () => { const a = S().align || 0; return a >= 30 ? "Hero" : a <= -30 ? "Villain" : "Neutral"; };
  // Capeworth's catching twist: Hero Echoes are Rescued (huge Rune Ring), Villain Echoes are Reformed (Redemption bar)
  const HERO_LINES = ["Capup", "Nightpip", "Webbit", "Tinkerbeetle", "Wrenlet", "Glimmet", "Foalwarden"];
  const VILLAIN_LINES = ["Gigglet", "Pebblox", "Ringburgle", "Puffbrella", "Minkspy"];
  TB.capeKind = (m) => { const c = TB.CREATURES[m.species]; if (!c) return null; return HERO_LINES.includes(c.line) ? "hero" : VILLAIN_LINES.includes(c.line) ? "villain" : null; };
  const cap = (t) => say("CAPTION", t);

  // ---------- the Rift Gate gets a new stop ----------
  const DEST = [
    { name: "Prologue Village", map: "village", x: 17, y: 5, ok: () => true },
    { name: "Sakuraden", map: "torii_path", x: 12, y: 5, ok: () => true },
    { name: "Capeworth", map: "cap_overpass", x: 12, y: 4, ok: () => TB.flag("SAK_SHARD") || TB.flag("CAP_ARRIVED") },
  ];
  TB.RIFT_DEST = DEST;
  TB.STORY.riftGate = async function () {
    if (!TB.flag("PROLOGUE_DONE")) { await say("The Rift Gate hums quietly. Quillion's carved feathers glow, one by one. Seven of them."); return; }
    const here = TB.world.map.realm || (TB.world.map === TB.MAPS.village ? "Prologue Village" : "");
    const list = DEST.filter((d) => d.ok() && d.name !== (here === "Sakuraden" || here === "Capeworth" ? here : TB.world.map === TB.MAPS.village ? "Prologue Village" : ""));
    const p = await choose(list.map((d) => "Go to " + d.name).concat(["Stay here"]), "The Rift Gate hums. Where to?");
    if (p < 0 || p >= list.length) return;
    const d = list[p];
    await TB.fade(400, true); TB.world.load(d.map, d.x, d.y, "down"); await TB.fade(400, false);
  };

  // ======================================================================
  //  RIFT ROOFTOP and the SPLASH PAGE OVERPASS (arrival route)
  // ======================================================================
  function drawGate(px, py, t) {
    TB.rr(px - 8, py - 90, 24, 150, 6, "#9a8ab8", "#3a2a48", 5); TB.rr(px + 2 * T - 16, py - 90, 24, 150, 6, "#9a8ab8", "#3a2a48", 5);
    TB.rr(px - 20, py - 112, 2 * T + 40, 28, 10, "#b8a8d8", "#3a2a48", 5);
    const g = ctx.createRadialGradient(px + T, py - 20, 10, px + T, py - 20, 80);
    g.addColorStop(0, "rgba(255,230,140,0.8)"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px + T, py - 20, 64 + Math.sin(t * 3) * 6, 0, 7); ctx.fill();
  }
  function drawSignal(px, py, t) {
    TB.rr(px + 8, py + 20, 48, 40, 8, "#5a5a6a", "#2a2a30", 4);
    TB.rr(px - 4, py - 20, 72, 48, 24, "#c8c8d8", "#2a2a30", 4);
    const lit = TB.flag("CAP_M01_DONE");
    ctx.fillStyle = lit ? "rgba(255,240,180,0.9)" : "rgba(255,255,255,0.7)"; ctx.beginPath(); ctx.arc(px + 32, py + 4, 18, 0, 7); ctx.fill();
    if (lit) { ctx.fillStyle = "#d8343a"; ctx.beginPath(); ctx.moveTo(px + 22, py - 6); ctx.lineTo(px + 42, py - 6); ctx.lineTo(px + 42, py + 6); ctx.lineTo(px + 32, py + 16); ctx.lineTo(px + 22, py + 6); ctx.fill(); }
  }
  (function () {
    const W = 26, H = 40;
    const g = G(W, H, "x");
    rect(g, 2, 1, 23, 9, "=");
    put(g, 12, 2, "|"); put(g, 13, 2, "|"); put(g, 5, 3, "|");
    rect(g, 20, 10, 22, 20, "=");
    rect(g, 3, 18, 22, 37, "."); rect(g, 4, 18, 22, 20, "="); rect(g, 4, 18, 6, 39, "=");
    rect(g, 8, 22, 14, 26, '"'); rect(g, 16, 24, 21, 30, '"'); rect(g, 8, 30, 12, 36, '"'); rect(g, 15, 33, 21, 36, '"');
    [[3, 22], [3, 28], [3, 34], [22, 22], [22, 32], [14, 28]].forEach(([x, y]) => put(g, x, y, "L"));
    put(g, 7, 37, "n");
    const m = TB.MAPS.cap_overpass = {
      name: "Splash Page Overpass", tiles: strs(g), paved: true, grass: "#c8d0e0", grass2: "#b8c0d4", path: "#a8a8b8", tall: "#ffffff", wall: "#8a8a9a", battleBg: "comic", realm: "Capeworth",
      encounters: { rate: 0.13, table: [["Capup", 33, 35, 4], ["Pebblox", 33, 35, 4], ["Gigglet", 33, 35, 3], ["Wrenlet", 33, 35, 3], ["Nightpip", 34, 35, 2]] },
      buildings: [],
      signs: [{ x: 7, y: 37, text: ["SPLASH PAGE PLAZA, straight ahead! (Speech balloons grow in the cracks. Wild Echoes hide in them.)"] }],
      warps: [{ x: 4, y: H - 1, to: "cap_plaza", tx: 3, ty: 1, dir: "down" }, { x: 5, y: H - 1, to: "cap_plaza", tx: 4, ty: 1, dir: "down" }, { x: 6, y: H - 1, to: "cap_plaza", tx: 4, ty: 1, dir: "down" }],
      objects: [
        { x: 12, y: 2, draw: (px, py, t) => drawGate(px, py, t), use: () => TB.STORY.riftGate() }, { x: 13, y: 2, use: () => TB.STORY.riftGate() },
        { x: 5, y: 3, draw: (px, py, t) => drawSignal(px, py, t), use: async () => { await say(TB.flag("CAP_M01_DONE") ? "The Valor Signal. Its red shield glows. Faint, but glowing." : "A huge searchlight. Its symbol has been scrubbed blank."); } },
      ],
      npcs: [
        { id: "cap_dot", x: 19, y: 4, look: L.shop, dir: "down", talk: async () => {
          await say("PARKING ATTENDANT DOT", "Level R, the roof! Nobody parks up here since the portal showed up. Sit in my booth a minute. Your Echoes look beat.");
          TB.healParty(); await say("(Your Echoes are fully rested!)");
          S().lastHeal = { map: "cap_overpass", x: 19, y: 5 };
        } },
        tr({ id: "co_max", x: 21, y: 12, look: L.hero, dir: "down", trainer: { id: "co_max", name: "ROOKIE HERO MAX", sight: 3, team: () => [mon("Capup", 36), mon("Wrenlet", 36)],
          intro: ["Our eyes met! In Capeworth that's a team-up... or a showdown!"], winLines: ["Showdown it was. I'll practice my landing."], prize: 700 } }),
        tr({ id: "co_sue", x: 12, y: 19, look: L.hero2, dir: "down", trainer: { id: "co_sue", name: "SIDEKICK SUE", sight: 2, team: () => [mon("Glimmet", 36), mon("Wrenlet", 37)],
          intro: ["Every sidekick needs a training montage! You're my montage!"], winLines: ["Sidekicks never quit. They just regroup."], prize: 700 } }),
        tr({ id: "co_lou", x: 15, y: 27, look: L.painter, dir: "down", trainer: { id: "co_lou", name: "BILLBOARD PAINTER LOU", sight: 3, team: () => [mon("Pebblox", 36), mon("Gigglet", 36), mon("Ringburgle", 37)],
          intro: ["I paint the billboards! Villain ads pay double! Don't tell anyone!"], winLines: ["Okay, okay, I'll paint a hero ad. For free. Once."], prize: 720 } }),
        tr({ id: "co_rita", x: 7, y: 29, look: L.cop, dir: "left", trainer: { id: "co_rita", name: "NIGHT-SHIFT COP RITA", sight: 3, team: () => [mon("Nightpip", 37), mon("Gadgebat", 37)],
          intro: ["Night shift! Somebody has to watch the overpass. Somebody also has to battle you."], winLines: ["By the book: you win. Go get some sleep."], prize: 740 } }),
      ],
      overlay: () => { ctx.fillStyle = "rgba(60,180,255,0.06)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); },
      onEnter: async () => {
        TB.banner("Splash Page Overpass");
        if (!TB.flag("CAP_ARRIVED")) { TB.setFlag("CAP_ARRIVED"); S().lastHeal = { map: "cap_overpass", x: 19, y: 5 }; }
        if (!TB.flag("CAP_M01_DONE")) await TB.CAP.m01();
      },
    };
  })();

  // ======================================================================
  //  SPLASH PAGE PLAZA (ten buildings)
  // ======================================================================
  const PZ = {
    inn: { x: 7, y: 3, w: 5, h: 4, roof: "#d0506a", wall: "#fff4f8", label: "Healing Inn" },
    dome: { x: 15, y: 2, w: 10, h: 6, roof: "#d8343a", wall: "#f2c232", label: "Valor Dome" },
    shop: { x: 28, y: 3, w: 5, h: 4, roof: "#3c8ef0", wall: "#f0f6ff", label: "Ink Shop" },
    steele: { x: 34, y: 1, w: 5, h: 7, roof: "#5a6a8a", wall: "#c8d0e0", label: "Steele Tower" },
    bakery: { x: 2, y: 18, w: 5, h: 4, roof: "#f2a030", wall: "#fff8e8", label: "Holy Rolls" },
    comics: { x: 9, y: 18, w: 5, h: 4, roof: "#7a5ad8", wall: "#f4f0fa", label: "Back Issues" },
    gazette: { x: 16, y: 18, w: 6, h: 4, roof: "#2a2a30", wall: "#e8e8e8", label: "Capeworth Gazette" },
    news: { x: 24, y: 19, w: 4, h: 3, roof: "#3cb44a", wall: "#f4f4e8", label: "Newsstand" },
    apts: { x: 30, y: 17, w: 7, h: 5, roof: "#a05a3a", wall: "#f0e0d0", label: "Fitzgerald Apartments" },
  };
  function drawBooth(px, py, t) {
    TB.rr(px + 8, py - 30, 48, 86, 8, "#d8343a", "#3a2a48", 4); TB.rr(px + 16, py - 18, 32, 30, 6, "#bfe8ff", "#3a2a48", 3);
    if (TB.flag("CAP_M01_DONE") && Math.floor(t * 3) % 2) TB.text("RING!", px + 32, py - 62, 26, "#f2c232", "center", 900);
  }
  function drawFlag(px, py, t) {
    ctx.fillStyle = "#9a9aa8"; ctx.fillRect(px + 30, py - 120, 6, 176);
    ctx.fillStyle = "#d8343a"; ctx.fillRect(px + 36, py - 118, 40 + Math.sin(t * 3) * 4, 26);
    if (!TB.CAP_WHISKER(0)) { ctx.fillStyle = "#f2a030"; ctx.beginPath(); ctx.arc(px + 33, py - 124, 10, 0, 7); ctx.fill(); }
  }
  (function () {
    const W = 40, H = 32;
    const g = G(W, H, "x");
    rect(g, 1, 1, W - 2, H - 2, "=");
    put(g, 3, 0, "="); put(g, 4, 0, "=");
    put(g, W - 1, 15, "="); put(g, W - 1, 16, "=");
    put(g, 20, 12, "q");
    [[13, 10], [27, 10], [13, 15], [27, 15], [8, 25], [32, 25]].forEach(([x, y]) => put(g, x, y, "L"));
    rect(g, 2, 26, 4, 29, "#"); rect(g, 35, 26, 37, 29, "#"); rect(g, 14, 27, 26, 29, '"');
    put(g, 24, 11, "|"); put(g, 6, 26, "|");
    put(g, 18, 9, "n");
    const m = TB.MAPS.cap_plaza = {
      name: "Splash Page Plaza", tiles: strs(g), paved: true, grass: "#9ccf7a", grass2: "#8cc06a", path: "#d8d0c8", tall: "#ffffff", wall: "#d8d0c8", battleBg: "comic", realm: "Capeworth",
      encounters: { rate: 0.1, table: [["Capup", 34, 36, 3], ["Gigglet", 34, 36, 3], ["Wrenlet", 34, 36, 3], ["Glimmet", 35, 36, 2]] },
      buildings: [door(PZ.inn, "cp_inn"), door(PZ.dome, "cp_dome", { x: 7, y: 10 }), door(PZ.shop, "cp_shop"), door(PZ.steele, "cp_steele", { x: 7, y: 8 }), door(PZ.bakery, "cp_bakery"),
        door(PZ.comics, "cp_comics"), door(PZ.gazette, "cp_gazette"), door(PZ.news, "cp_news"), door(PZ.apts, "cp_apts", { x: 6, y: 8 })],
      signs: [{ x: 18, y: 9, text: ["SPLASH PAGE PLAZA. The heart of Capeworth.", "EAST: Speech Bubble Bridge to Gutter Alley. NORTH: the Overpass to the Rift Rooftop."] }],
      warps: [
        { x: 3, y: 0, to: "cap_overpass", tx: 4, ty: 38, dir: "up" }, { x: 4, y: 0, to: "cap_overpass", tx: 5, ty: 38, dir: "up" },
        { x: W - 1, y: 15, to: "cap_bridge", tx: 1, ty: 8, dir: "right", cond: () => TB.flag("CAP_SEAL_1"), blockedText: ["OFFICER BREE: The bridge is closed while the Signal's weak! Captain Valor has to be back on his feet first. (Earn the Valor Seal.)"] },
        { x: W - 1, y: 16, to: "cap_bridge", tx: 1, ty: 9, dir: "right", cond: () => TB.flag("CAP_SEAL_1"), blockedText: ["OFFICER BREE: The bridge is closed while the Signal's weak! Captain Valor has to be back on his feet first. (Earn the Valor Seal.)"] },
      ],
      objects: [
        { x: 24, y: 11, draw: (px, py, t) => drawBooth(px, py, t), use: () => TB.CAP.hotline() },
        { x: 6, y: 26, draw: (px, py, t) => drawFlag(px, py, t), use: () => TB.CAP.whisker(0) },
      ],
      npcs: [
        { id: "cp_bree", x: 21, y: 9, look: L.bree, dir: "down", cond: () => TB.flag("CAP_M01_DONE"), talk: () => TB.CAP.bree() },
        tr({ id: "cp_tommy", x: 11, y: 13, look: L.kid, dir: "right", trainer: { id: "cp_tommy", name: "KID FAN TOMMY", sight: 2, team: () => [mon("Capup", 37), mon("Kidbolt", 37)],
          intro: ["I'm Captain Valor's number one fan! Number two is my mom! Battle!"], winLines: ["You're good! Are you a hero? You battle like a hero!"], prize: 600 } }),
        tr({ id: "cp_jo", x: 29, y: 14, look: L.jogger, dir: "left", trainer: { id: "cp_jo", name: "JOGGER JO", sight: 3, team: () => [mon("Dashkit", 37), mon("Squallet", 37), mon("Blurrcat", 38)],
          intro: ["Lap forty! Battle break!"], winLines: ["Lap forty-one. With a limp."], prize: 640 } }),
        tr({ id: "cp_money", x: 33, y: 24, look: L.rich, dir: "up", trainer: { id: "cp_money", name: "MR. MONEYBAGS", sight: 3, team: () => [mon("Puffbrella", 37), mon("Molegrand", 37), mon("Ringburgle", 38)],
          intro: ["Villains have better budgets, kid. Let me show you what money buys."], winLines: ["Money can't buy... that. Whatever that was."], prize: 1400 } }),
        { id: "cp_walker", x: 17, y: 24, look: L.granny2, dir: "up", talk: async () => { await say("CITIZEN", "Every morning I wave at the Valor Signal. It never waves back. It's a searchlight. I still wave."); } },
        { id: "cp_kid2", x: 30, y: 9, look: L.kid, dir: "down", talk: async () => { await say("KID", "When something crashes here, the word floats in the air. I dropped my ice cream and it said SPLAT. In big letters. Everybody looked."); } },
      ],
      onEnter: async () => {
        TB.banner("Splash Page Plaza");
        if (TB.flag("CAP_SEAL_3") && TB.flag("CAP_M03_DONE") && !TB.flag("CAP_M04_DONE") && TB.CAP.m04) await TB.CAP.m04();
      },
    };
  })();
  const pex = (b) => out(b, "cap_plaza");
  inn("cp_inn", "Splash Page Healing Inn", L.nurse, "NURSE PATCH", ["All patched up! Heroes heal fast here. It's in the rules. Villains too. Same rules."], pex(PZ.inn), "inn");
  inn("cp_shop", "Splash Page Ink Shop", L.shop, "PENNY", ["Comic Ink! Bold lines, big dots. And Hero Snacks for the Villain Echoes. Everybody deserves a snack."], pex(PZ.shop), "shop", ["comicink", "plainink", "herosnack", "sandwich", "tonic"]);
  room("cp_bakery", { name: "Holy Rolls Bakery", exit: pex(PZ.bakery), floor: "#f4e0b8", carpet: "#f2a030",
    build: (g) => { rect(g, 2, 3, 8, 3, "T"); put(g, 5, 3, "F"); rect(g, 1, 1, 3, 1, "K"); rect(g, 7, 1, 9, 1, "K"); },
    extra: { npcs: [{ id: "benedetta", x: 5, y: 2, look: L.baker, dir: "down", talk: async () => {
      await say("BAKER BENEDETTA", "Welcome to Holy Rolls! Hero Day buns, crime-stopper croissants, and a villain danish. It's just a danish. It's very rude about it.");
      if (TB.flag("CAP_FUND_RETURNED") && !TB.flag("CAP_FUND_THANKED")) { TB.setFlag("CAP_FUND_THANKED"); S().coins += 1000; await say("BAKER BENEDETTA", "The Hero Day Fund! Oh, bless your buttered heart! Here, a reward. No, I insist. Heroes need lunch money too."); await notice("Got 1,000 coins!"); return; }
      if (!TB.flag("CAP_BENE_BUNS")) { TB.setFlag("CAP_BENE_BUNS"); TB.give("honeybun", 3); await notice("Benedetta gave you 3 Hero Day buns (they work like Honey Buns)!"); }
    } }] } });
  room("cp_comics", { name: "Back Issues Comics", exit: pex(PZ.comics), floor: "#e8e0f0", carpet: "#7a5ad8",
    build: (g) => { rect(g, 1, 1, 9, 1, "K"); rect(g, 1, 3, 3, 3, "K"); rect(g, 7, 3, 9, 3, "K"); },
    extra: { npcs: [Object.assign(tr({ id: "cp_gus", x: 5, y: 2, look: L.elder, dir: "down", trainer: { id: "cp_gus", name: "GUS PANELLI", sight: 0, team: () => [mon("Gabblotl", 37), mon("Puzzlerot", 37), mon("Enigmaw", 38)],
      intro: ["You want a battle? In MY shop? Mind the long boxes."], winLines: ["Ha! Mint condition battling, kid."], prize: 800 } }), { talk: () => TB.CAP.gus() })] } });
  room("cp_gazette", { name: "Capeworth Gazette", w: 13, exit: pex(PZ.gazette), floor: "#e8e8e8", carpet: "#2a2a30",
    build: (g) => { rect(g, 2, 3, 4, 3, "T"); rect(g, 8, 3, 10, 3, "T"); rect(g, 1, 1, 4, 1, "K"); put(g, 10, 1, "O"); },
    extra: {
      npcs: [{ id: "cp_editor", x: 6, y: 2, look: L.news, dir: "down", talk: async () => {
        await say("EDITOR INKWORTH", "The Gazette! Forty pages a day, sixty on Hero Day. Our cub reporter Dash says he's working for the 'Daily Caption' now. He's eleven. He made it up.");
      } }],
      objects: [{ x: 10, y: 1, use: () => TB.CAP.whisker(2) }],
    } });
  room("cp_news", { name: "Chatterly's Newsstand", w: 9, h: 7, exit: pex(PZ.news), floor: "#f4f4e8", carpet: "#3cb44a",
    build: (g) => { rect(g, 1, 1, 7, 1, "K"); rect(g, 2, 3, 6, 3, "T"); put(g, 4, 3, "F"); },
    extra: { npcs: [{ id: "chatterly", x: 4, y: 2, look: L.news, dir: "down", talk: async () => {
      await say("MR. CHATTERLY", "Extra! Extra! Read all about— oh, you're right here. Hi. The headline's about you, probably. It's always about the new kid.");
      if (TB.flag("CAP_SEAL_1")) await say("MR. CHATTERLY", "'VALOR STANDS TALL AGAIN!' Sold out by noon. I sold one to Valor. He bought forty.");
    } }] } });
  room("cp_apts", { name: "Fitzgerald Apartments", w: 13, h: 10, exit: pex(PZ.apts), floor: "#f0e0d0", carpet: "#a05a3a",
    build: (g) => { rect(g, 1, 1, 3, 1, "K"); rect(g, 9, 1, 11, 1, "B"); rect(g, 5, 4, 7, 4, "T"); },
    extra: { npcs: [
      { id: "fitzgerald", x: 6, y: 2, look: L.granny2, dir: "down", talk: () => TB.CAP.fitzgerald() },
      { id: "cp_tenant", x: 10, y: 6, look: L.nerd, dir: "left", talk: async () => { await say("TENANT", "I live next door to a superhero. I think. He's never home, and his laundry is all capes."); } },
    ] } });
  room("cp_steele", { name: "Steele Tower Lobby", w: 15, h: 10, exit: pex(PZ.steele), floor: "#d8dce8", floor2: "#c8ccd8", wall: "#e8ecf4", carpet: "#5a6a8a",
    build: (g) => { rect(g, 4, 3, 10, 3, "T"); put(g, 7, 3, "F"); rect(g, 1, 1, 2, 1, "K"); put(g, 12, 1, "O"); put(g, 7, 1, "|"); },
    extra: {
      npcs: [
        { id: "cp_reception", x: 5, y: 2, look: L.salary || L.shop, dir: "down", talk: async () => { await say("RECEPTIONIST", "Steele Tower, police headquarters, how may I direct your... oh, you're the Echoweaver. The Commissioner is 'in a meeting.' The meeting is a sandwich."); } },
        { id: "steele", x: 9, y: 2, look: L.steele, dir: "down", talk: () => (TB.CAP.steele ? TB.CAP.steele() : say("COMMISSIONER STEELE", "By the book, Echoweaver. Always by the book.")) },
      ],
      objects: [
        { x: 12, y: 1, use: () => TB.CAP.whisker(1) },
        { x: 7, y: 1, draw: (px, py, t) => { ctx.fillStyle = "rgba(120,200,255," + (0.3 + Math.sin(t * 4) * 0.15) + ")"; ctx.beginPath(); ctx.ellipse(px + 32, py + 40, 34, 14, 0, 0, 7); ctx.fill(); },
          use: () => (TB.CAP.teleporter ? TB.CAP.teleporter() : say("A teleporter pad. It's switched off. A sticky note says 'SENTINEL. KEYCARD ONLY.'")) },
      ],
    } });

  // ---------- the Valor Dome: the checklist, the gauntlet and Captain Valor ----------
  const OVERPASS = ["co_max", "co_sue", "co_lou", "co_rita"], PLAZA = ["cp_tommy", "cp_jo", "cp_money", "cp_gus"];
  room("cp_dome", { name: "Valor Dome", w: 15, h: 12, exit: pex(PZ.dome), floor: "#f8e8b0", floor2: "#ecd898", wall: "#d8343a", carpet: "#3c6ef0",
    build: (g) => { for (const y of [7, 5, 3]) { rect(g, 1, y, 13, y, "W"); put(g, 7, y, "c"); } rect(g, 7, 8, 7, 10, "c"); put(g, 7, 2, "c"); put(g, 7, 4, "c"); put(g, 7, 6, "c"); },
    extra: {
      npcs: [
        { id: "cp_domeguard", x: 7, y: 7, look: L.cadet, dir: "down", cond: () => !TB.CAP.valorReady() && !TB.flag("CAP_SEAL_1"), talk: () => TB.CAP.domeGuard() },
        blocker({ id: "cd_june", x: 7, y: 7, look: L.cadet, dir: "down", cond: () => TB.CAP.valorReady() || TB.flag("CAP_SEAL_1"), trainer: { id: "cd_june", name: "CADET JUNE", sight: 2, team: () => [mon("Foalwarden", 35), mon("Bracemare", 36)],
          intro: ["Valor cadets, line one! Show me your form!"], winLines: ["Form: excellent. Mine: crumpled."], prize: 700, after: ["Marcus is next. He does push-ups during battles."] } }, -1, -1),
        blocker({ id: "cd_marcus", x: 7, y: 5, look: L.cadet, dir: "down", cond: () => TB.CAP.valorReady() || TB.flag("CAP_SEAL_1"), trainer: { id: "cd_marcus", name: "CADET MARCUS", sight: 2, team: () => [mon("Shellsoldier", 36), mon("Serumshell", 36), mon("Clawgrit", 37)],
          intro: ["Twenty push-ups! Then a battle! Then twenty more push-ups!"], winLines: ["...Twenty push-ups. For losing. That's fair."], prize: 720, after: ["Officer Bree trains here on her day off. Her REAL team is no joke."] } }, -1, -1),
        blocker({ id: "cd_bree", x: 7, y: 3, look: L.bree, dir: "down", cond: () => TB.CAP.valorReady() || TB.flag("CAP_SEAL_1"), trainer: { id: "cd_bree", name: "DOME TRAINER OFFICER BREE", sight: 2, team: () => [mon("Visorsier", 36), mon("Pupsoldier", 37), mon("Beamsier", 37)],
          intro: ["Day off! Real team! No holding back, rookie!"], winLines: ["By the book, that's a win. Go on. He's waiting."], prize: 760, after: ["Captain Valor's in there. Be gentle. He's having a cape day."] } }, -1, -1),
        { id: "valor", x: 7, y: 1, look: L.valor, dir: "down", talk: () => TB.CAP.valor() },
        { id: "cp_fan", x: 9, y: 1, look: L.kid, dir: "left", cond: () => !TB.flag("CAP_SEAL_1"), talk: async () => { await say("FAN", "The Captain won't come out. He's been in there three days. I brought him a get-well card. It's got glitter. Glitter fixes everything."); } },
      ],
      onEnter: async () => { TB.banner("Valor Dome"); },
    } });

  // ======================================================================
  //  the story: CAP-M01, the Hotline, Whiskerton, Bree, Gus and Captain Valor
  // ======================================================================
  const HOTLINE = [
    { intro: "RING RING! 'HELP! A Gigglet stole my purse! It's giggling at me! By the fountain!'", run: async () => {
      await say("(A Gigglet in a stolen hat scampers past the fountain, hugging a purse.)");
      const r = await TB.battle({ wild: raw("Gigglet", 35), bg: "comic", redeem: true });
      if (r === "lose") { await TB.whiteout(); return false; }
      await say("(The purse is back with its owner. She hugs it. Then she hugs you. Then she hugs the purse again.)");
      return true;
    } },
    { intro: "RING RING! 'A little Capup is stuck on the Gazette awning! It's trying to fly! It can't fly!'", run: async () => {
      await say("(A Capup dangles from the striped awning, cape flapping bravely, legs flailing.)");
      const c = await choose(["Climb up and catch it", "Hold out your arms and yell 'JUMP!'"]);
      await say(c === 0 ? "(You climb the drainpipe and scoop it up. It licks your face. Heroically.)" : "(It jumps. You catch it. It looks very proud of itself.)");
      return true;
    } },
    { intro: "RING RING! 'A kid lost their mom by the newsstand! He says she has a purple hat! Everyone has a purple hat today!'", run: async () => {
      await say("(You walk the kid around the plaza. Purple hat. Purple hat. PURPLE HAT. That one waves.)");
      await say("KID", "MOM! ...I wasn't scared. I was having an adventure.");
      return true;
    } },
    { intro: "RING RING! 'Somebody's Pebblox sat down in the middle of the road and won't move!'", run: async () => {
      await say("(A Pebblox sits in the road like a grumpy boulder. Cars honk. It does not care.)");
      await say("(You offer it a sandwich. It considers. It moves. It takes the sandwich.)");
      return true;
    } },
  ];
  TB.CAP = {
    async m01() {
      await TB.moment("SP-CAP-01");
      await cap("CAPEWORTH. A CITY OF HEROES. A CITY OF VILLAINS.");
      await cap("A CITY OF VERY GOOD SANDWICHES, BUT THAT'S ANOTHER ISSUE.");
      await cap("AND TONIGHT... A CITY WITH A NEW ARRIVAL!");
      await cap("OUR HERO HAS SEEN OTHER REALMS. BUT HAVE THEY SEEN... A CAPTION BOX? HELLO. IT'S ME. I NARRATE THINGS. YOU'LL GET USED TO IT.");
      TB.moment(null);
      await say("(A huge searchlight beside you flickers. Its symbol, a red shield, fades to blank white.)");
      await say("OFFICER BREE BRIGHTLY", "Oh no, no, no! Not the Valor Signal! Hi! Sorry! Officer Bree Brightly. Somebody's blanking our signal!");
      await say("OFFICER BREE BRIGHTLY", "If the Signal goes dark, nobody can call the heroes. Can you help?");
      const c1 = await choose(["On it!", "What's in it for me?"]);
      await say("OFFICER BREE BRIGHTLY", c1 === 0 ? "Ha! Now THAT'S a hero's answer!" : "...A thank-you? And my respect? Also snacks.");
      await say("(Behind the Signal, a Redactor grunt is scrubbing it with a big Eraser.)");
      await say("REDACTOR GRUNT", "Uh. You didn't see me. I'm redacted. Admin Null says no signal means no heroes. No heroes means no story!");
      const team = [mon("Pebblox", 34), mon("Gigglet", 34)];
      const r = await TB.battle({ bg: "comic", trainer: { name: "REDACTOR GRUNT", look: L.grunt, team, winLines: ["Okay, okay! I'm leaving! Dramatically!"], prize: 600 } });
      if (r !== "win") { await TB.whiteout(); return; }
      await say("(The grunt runs, trips on the roof edge, and ends up dangling from the gutter.)");
      await say("REDACTOR GRUNT", "Heeelp! I didn't think about the 'leaving' part!");
      const c2 = await choose(["Grab my hand!", "Hang in there. Literally."]);
      if (c2 === 0) { await say("REDACTOR GRUNT", "You... saved me? But I'm the bad guy! This is so confusing!"); await say("OFFICER BREE BRIGHTLY", "That's how it works here, pal. Heroes save everybody."); await TB.alignAdd(10); }
      else { await say("REDACTOR GRUNT", "That's cold! That's really, really cold!"); await say("OFFICER BREE BRIGHTLY", "Um. I'll... get him down. You're a tough one, huh?"); await TB.alignAdd(-10); }
      await say("(Bree taps the Signal. The red shield comes back, faint but glowing.)");
      await say("OFFICER BREE BRIGHTLY", "It's weak, but it's back. Hey, you're an Echoweaver, right? Here, it's all about Rescue... or Reform!");
      // Rescue
      await say("(A tiny cry from the roof edge. A Wrenlet is tangled in a torn banner, swinging over the street.)");
      await say("OFFICER BREE BRIGHTLY", "See that Wrenlet? Hero Echoes don't want to be battled. They want to be helped. Get it loose!");
      for (const t of ["You tug the first knot loose...", "...and the second...", "...and the last one! The banner flutters free."]) await say("(" + t + ")");
      await say("(The Wrenlet hops onto your shoe and chirps.)");
      const c3 = await choose(["Inscribe it (the Rune Ring is huge!)", "Let it fly free"]);
      if (c3 === 0) { const w = raw("Wrenlet", 34); S().caught[w.species] = S().seen[w.species] = true; if (S().party.length < 6) S().party.push(w); else S().box.push(w); await notice("The Wrenlet was written into your Lorebook!"); }
      else await say("(It waves a wing and flutters off over the city.)");
      // Reform
      await say("(A Gigglet scampers past, giggling, wearing a stolen police hat.)");
      await say("OFFICER BREE BRIGHTLY", "HEY! That's my backup hat! ...And that's a Villain Echo. Different rules. See the bar under its HP? That's its Redemption bar. Ink won't stick yet.");
      await say("OFFICER BREE BRIGHTLY", "Hit it with Cape or Radiant moves. Good-guy energy! Fill the bar, THEN Ink it. No Cape or Radiant moves? Here, borrow these.");
      TB.give("herosnack", 3); TB.give("comicink", 5);
      await notice("Got 3 Hero Snacks and 5 Comic Inks!");
      const r2 = await TB.battle({ wild: raw("Gigglet", 33), bg: "comic", redeem: true });
      if (r2 === "lose") await TB.whiteout();
      await say("OFFICER BREE BRIGHTLY", "And THAT is how Capeworth does it. Nobody's too far gone. Even that grunt. Even me, on a Monday. Even my hat.");
      await say("OFFICER BREE BRIGHTLY", "The plaza's down the Overpass. See the red booth? That's the Hero Hotline. It rings when someone needs help. Answer it, and folks will remember.");
      await say("OFFICER BREE BRIGHTLY", "Captain Valor's in the Valor Dome. He's the city's first Chapter Master. He's been... a little down lately. Maybe go say hi?");
      await cap("AND SO OUR HERO TAKES THEIR FIRST STEP INTO CAPEWORTH. BUT HIGH ABOVE THE CITY... SOMEONE IS WATCHING.");
      await say("(A dark room. A monocle glints. A cape swishes.)");
      await say("ADMIN NULL", "So. An Echoweaver. How delightful. Allow me to explain my plan in full. It began many years ago, on a cold and rainy—");
      await cap("MEANWHILE, BACK AT THE PLAZA!");
      await say("ADMIN NULL", "I WAS TALKING!");
      TB.setFlag("CAP_M01_DONE");
      TB.save();
    },
    async bree() {
      if (!TB.flag("CAP_SEAL_1")) { await say("OFFICER BREE BRIGHTLY", "Captain Valor needs to see what this city's made of. The Dome cadets will tell you what he's waiting for. Or check your Journal!"); return; }
      await say("OFFICER BREE BRIGHTLY", TB.flag("CAP_SHARD") ? "The Signal's never been brighter. Thanks, hero. Or villain. Or whatever you are today." : "The bridge east is open now. Gutter Alley's past it. Stay out of puddles. Some of them are deeper than they look.");
    },
    // the Hero Hotline (CAP-S09): three calls count toward the Valor Seal, every call after is +5 Hero
    async hotline() {
      if (!TB.flag("CAP_M01_DONE")) { await say("A red phone booth. The phone is silent."); return; }
      const n = S().capHotline || 0;
      const call = HOTLINE[n % HOTLINE.length];
      const p = await choose(["Answer it!", "Let it ring"], "The Hero Hotline is ringing.");
      if (p !== 0) { await say("(It keeps ringing. Somebody else will get it. Probably.)"); return; }
      await say(call.intro);
      if (!(await call.run())) return;
      S().capHotline = n + 1;
      await say("HOTLINE VOICE", "Thank you, hero! Capeworth remembers!");
      await TB.alignAdd(5);
      if (n + 1 <= 3) await notice("Hero Hotline calls answered: " + Math.min(3, n + 1) + " of 3.");
    },
    // Sir Whiskerton: the flagpole, the Steele Tower ledge, the Gazette roof
    async whisker(i) {
      if (!TB.flag("CAP_WHISKER_ON")) { if (i === 0) await say("A flagpole. Something orange and fluffy is at the top. It's staring at you."); else await say("A window. Nothing unusual. Probably."); return; }
      const f = S().capWhisker = S().capWhisker || {};
      if (f[i]) { await say("Nothing here now but a few orange hairs."); return; }
      const where = ["at the top of the flagpole", "on the ledge outside Steele Tower's window", "on the Gazette's roof, napping on the printing press vent"];
      f[i] = true;
      await say("Sir Whiskerton is " + where[i] + "! You coax him down with a sandwich crust. He walks home like nothing happened.");
      await notice("Found Sir Whiskerton! (" + Object.keys(f).length + " of 3)");
    },
    async fitzgerald() {
      const f = (S().capWhisker = S().capWhisker || {});
      const n = Object.keys(f).length;
      if (TB.flag("CAP_WHISKER_DONE")) { await say("MRS. FITZGERALD", "Sir Whiskerton is asleep on the radiator. He'll escape again by teatime. He's a free spirit. A free, orange spirit."); return; }
      if (!TB.flag("CAP_WHISKER_ON")) {
        await say("MRS. FITZGERALD", "Oh, dear, oh, dear. Sir Whiskerton has escaped again! He climbs things. Tall things. Then he can't get down. Then he does it again.");
        await say("MRS. FITZGERALD", "He likes three places: the plaza flagpole, the ledge by the Commissioner's window, and the Gazette's roof vent. Would you fetch him? Three times, knowing him.");
        TB.setFlag("CAP_WHISKER_ON"); return;
      }
      if (n < 3) { await say("MRS. FITZGERALD", "You've found him " + n + " time" + (n === 1 ? "" : "s") + ". He's out again, I'm afraid. The flagpole, the Steele Tower ledge, the Gazette roof."); return; }
      TB.setFlag("CAP_WHISKER_DONE"); TB.give("comicink", 3); TB.give("sandwich", 2);
      await say("MRS. FITZGERALD", "All three times! You're a true hero. Sir Whiskerton says thank you. He's saying it with his eyes. Very slowly.");
      await notice("Got 3 Comic Inks and 2 Hero Sandwiches!");
      await TB.alignAdd(5);
    },
    async gus() {
      if (!beat("cp_gus")) {
        await say("GUS PANELLI", "Back Issues! Every comic ever printed in Capeworth. Some of them twice. Fancy a battle? A real collector tests his stock.");
        const p = await choose(["Battle Gus", "Tell me a legend", "Just browsing"]);
        if (p === 0) { const n = TB.MAPS.cp_comics.npcs[0]; await TB.trainerChallenge(n, false); return; }
        if (p === 1) await this.legend(); return;
      }
      const p = await choose(["Tell me a legend", "Just browsing"], "GUS PANELLI: What'll it be, kid?");
      if (p === 0) await this.legend();
    },
    async legend() {
      await say("GUS PANELLI", "Pull up a stool, kid. Mind the long boxes. Long before Capeworth had buildings, it had two stories. Just two.");
      await say("GUS PANELLI", "One was about a golden lion who stood in front of everybody and said, 'Not today.' That was Aegisor. The Ultimate Hero.");
      await say("GUS PANELLI", "The other was about a masked overlord who wanted the whole world to kneel. That was Malefax. The Ultimate Villain. Green cloak. Iron mask. Big, big ego.");
      await say("GUS PANELLI", "They fought for a thousand issues. Neither one ever won for good. And here's the twist: neither one WANTED to.");
      await say("GUS PANELLI", "So they guard the Valor Taleshard together, up in the sky. As long as they keep fighting, Capeworth keeps its stories. Weird way to be friends, huh?");
      await say("GUS PANELLI", "They say Aegisor tests if you can protect a city. Malefax tests if you can say no to power.");
      if (TB.flag("CAP_SEAL_4")) { await say("GUS PANELLI", "Want to try? Ask Steele about one Crest. And the other... villains hide their stuff in villain places. Ask a villain."); TB.setFlag("CAP_LEGEND"); }
    },
    checklist() {
      return [
        { name: "A new hero arrives", how: "Help Officer Bree on the Rift Rooftop", now: TB.flag("CAP_M01_DONE") ? 1 : 0, need: 1 },
        { name: "Overpass Challengers", how: "Max, Sue, Lou and Rita on the Splash Page Overpass", now: OVERPASS.filter(beat).length, need: 4 },
        { name: "Plaza battles", how: "Any 3 of Kid Fan Tommy, Jogger Jo, Mr. Moneybags and Gus (in Back Issues)", now: PLAZA.filter(beat).length, need: 3 },
        { name: "Hero Hotline", how: "Answer 3 calls at the red booth in the plaza", now: S().capHotline || 0, need: 3 },
      ];
    },
    valorReady() { return this.checklist().every(K.done); },
    async domeGuard() {
      await say("DOME CADET", "The Captain's not seeing anyone. He says he'll come out when the city reminds him it still needs heroes. So... remind him?");
      for (const c of this.checklist()) await say((K.done(c) ? "✓ " : "○ ") + c.name + ": " + c.how + " (" + Math.min(c.now, c.need) + "/" + c.need + ")");
      await say("(Check it any time: Menu > Journal.)");
    },
    async valor() {
      if (TB.flag("CAP_SEAL_1")) {
        await say("CAPTAIN VALOR", "Some heroes wear capes. Some wear socks. Both count, citizen!");
        if (TB.flag("CAP_SHARD")) await say("CAPTAIN VALOR", "And the Signal blazes again! I saluted it for an hour. My arm is tired. Heroically tired.");
        return;
      }
      if (!this.valorReady() || ["cd_june", "cd_marcus", "cd_bree"].some((id) => !beat(id))) { await say("CAPTAIN VALOR (behind the door)", "Go away, citizen! The Captain is... resting! Heroically!"); return; }
      if (!TB.flag("CAP_VALOR_CAPE")) {
        await say("CAPTAIN VALOR", "Oh, who am I kidding. Look at it. LOOK AT IT.");
        await say("(The door opens. A big, broad, grey-haired man in a red suit holds up a blank white cape.)");
        await say("CAPTAIN VALOR", "Forty years I wore this cape. Saved the city two hundred and four times. And now it's blank. Without the cape, who am I? Just a guy in tights!");
        const c = await choose(["You're still Captain Valor!", "Can we fix it?"]);
        await say("CAPTAIN VALOR", c === 0 ? "Easy for you to say! You have... a regular shirt!" : "Fix it? ...Can we?");
        await say("FAN", "Captain! I made you a card! It says 'My hero' on it.");
        await say("(On the card is a crayon drawing of Captain Valor helping an old lady carry groceries. He is not wearing a cape in the drawing.)");
        await say("CAPTAIN VALOR", "...I'm not wearing the cape in this.");
        await say("FAN", "That's the day you helped my grandma! You'd taken the cape off so it wouldn't get in the eggs.");
        await say("CAPTAIN VALOR", "I... remember that. Twelve eggs. Not one cracked.");
        await TB.moment("SP-CAP-02", "flash");
        await say("CAPTAIN VALOR", "Stand tall, citizen! The cape never made the hero. The hero made the cape!");
        await say("(The blank cape glows. Color rushes back into it from the hem up.)");
        await cap("AND THAT, FOLKS, IS HOW YOU UN-ERASE A HERO.");
        TB.moment(null);
        TB.setFlag("CAP_VALOR_CAPE");
      }
      const p = await choose(["Battle!", "Not yet."], "Battle Captain Valor for the Valor Seal?");
      if (p !== 0) { await say("CAPTAIN VALOR", "Whenever you're ready, citizen! I'll be here. Standing tall. Very tall."); return; }
      await say("CAPTAIN VALOR", "Into the Dome! Stand tall! Stand proud! Stand... a little to the left, the light's better.");
      const team = [mon("Valorpup", 37), mon("Oathfly", 37), mon("Gadgebat", 38), mon("Steelhound", 39)];
      const r = await TB.battle({ bg: "comic", trainer: { name: "CAPTAIN VALOR", look: L.valor, team, lastLine: "Steelhound! Stand tall!",
        winLines: ["Magnificent! A battle worthy of a double-page spread!"], loseLines: ["Chin up, citizen! Every hero gets knocked down. The getting up is the good part."], prize: 3600 } });
      if (r !== "win") { if (r === "lose") await K.lose("valor", team, "Captain Valor"); return; }
      TB.setFlag("CAP_SEAL_1"); S().seals = (S().seals || 0) + 1;
      await TB.moment("SP-CAP-03", "flash");
      await notice("Got the Valor Seal!");
      TB.moment(null);
      await say("CAPTAIN VALOR", "The Valor Seal is yours. Wear it with pride. Or pin it on a backpack. Both count.");
      await say("CAPTAIN VALOR", "It teaches Climb, but you already climb like a champion. So here's 500 coins for snacks. Heroes need snacks.");
      S().coins += 500;
      await say("CAPTAIN VALOR", "Oh, and the bridge east is open again! Gutter Alley's on the other side. Some heroes wear capes. Some wear socks. Both count, citizen!");
      TB.save();
    },
    journalRows() {
      const rows = [];
      rows.push({ label: "Hero/Villain meter: " + TB.alignName(), sub: "Hero Hotline +5, Mischief Board -5, and your choices", right: String(S().align || 0) });
      if (!TB.flag("CAP_SEAL_1")) {
        rows.push({ label: "Captain Valor's Seal", sub: "Finish these, then the Dome cadets, then Captain Valor" });
        rows.push(...K.rows(this.checklist()));
        if (this.valorReady()) rows.push({ label: "○ Valor Dome gauntlet", sub: "Cadet June, Cadet Marcus and Officer Bree, then the Captain", right: ["cd_june", "cd_marcus", "cd_bree"].filter(beat).length + " / 3" });
      } else rows.push({ label: "✓ Valor Seal", sub: "Earned from Captain Valor in the Valor Dome", dim: true });
      if (TB.flag("CAP_WHISKER_ON") && !TB.flag("CAP_WHISKER_DONE")) rows.push({ label: "○ Sir Whiskerton", sub: "Flagpole, Steele Tower ledge, Gazette roof; then Mrs. Fitzgerald", right: Object.keys(S().capWhisker || {}).length + " / 3" });
      return rows;
    },
  };
  TB.CAP_WHISKER = (i) => !!(S().capWhisker && S().capWhisker[i]) || !TB.flag("CAP_WHISKER_ON");

  // the Journal: Capeworth's page while you're in Capeworth
  const prevJournal = TB.SAK.journal;
  TB.SAK.journal = async function () {
    if (!TB.world.map || TB.world.map.realm !== "Capeworth") return prevJournal.call(TB.SAK);
    const rows = TB.HELP ? TB.HELP.journalRows() : [];
    for (const f of TB.CAP_JOURNAL) rows.push(...f());
    await TB.listScene("Journal: Capeworth", rows, { per: 7, rh: 110, footer: "X: back" });
  };
  TB.CAP_JOURNAL = [() => TB.CAP.journalRows()];
})(window.TB);

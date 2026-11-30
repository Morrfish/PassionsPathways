// Taleborn: Sakuraden part 5, the finale (owner 2026-11-30: "Can we go ahead and just build the remainder of the game?").
// After the Blade Seal: the road east of Yuugure to Hinode Castle town (Shogun Akari, SAK-M07), the Ichiban Steps
// (the Training Montage and Shoukai's Crest, SAK-T1), Final Arc Peak (SAK-M06: Sage at the trailhead, the Blank
// Pagoda's five floors, the Sakura Spire and Kage's last battle, the Blossom Taleshard, Lexa on the ledge), the
// restored pagoda's riddles and Maouryn's Crest (SAK-T2), and Grandma Fumiko's legend of the two Sovereigns.
// Story source: story/02_SAKURADEN.md (SAK-M06, SAK-M07, Section 5 Sovereign lore and Trials, SAK-N Hinode / Final Arc Peak).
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
    akari: { shirt: "#d8343a", hair: "#2a1a1a", pants: "#c8a040", hat: "#f2c232" },
    lexa: { shirt: "#34344e", hair: "#5a3a8a", pants: "#23232e" },
    guard: { shirt: "#8a2a2a", hair: "#1a1a1a", pants: "#4a3a2a", hat: "#3a3a3a" },
    poet: { shirt: "#c8b8e8", hair: "#2a2a2a", pants: "#6a5a8a" },
    dojo: { shirt: "#ffffff", hair: "#2a1a10", pants: "#2a2a3a" },
    dojo2: { shirt: "#ffffff", hair: "#7a3a1a", pants: "#d8343a" },
    oldsensei: { shirt: "#e8e0d0", hair: "#e8e8e8", pants: "#5a4a3a" },
    climber: { shirt: "#f28a2a", hair: "#3a2a1a", pants: "#3a4a6a", hat: "#e04848" },
    mountmonk: { shirt: "#c8803a", hair: "#2a2a2a", pants: "#a8602a" },
    polisher: { shirt: "#5a5a6a", hair: "#3a2a1a", pants: "#3a3a48", apron: "#c8c8d4" },
    mochi: { shirt: "#ffb3cf", hair: "#3a2a1a", pants: "#5a4a3a", apron: "#ffffff" },
  });
  TB.ITEMS.masterink = { name: "Master Ink", desc: "Ink that never smudges. Inscribes any wild Echo on the first try.", ink: 1.0, master: true, price: 0 };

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
  async function fadeTo(map, x, y, dir) { await TB.fade(300, true); TB.world.load(map, x, y, dir || "down"); await TB.fade(300, false); }
  async function lose(id, team, name) { await TB.whiteout(); if (TB.HELP && team) await TB.HELP.onLoss(id, team, name); }

  // ======================================================================
  //  Yuugure: the road east to Hinode Castle (needs the Blade Seal)
  // ======================================================================
  (function () {
    const m = TB.MAPS.yuugure;
    const rows = m.tiles.map((r) => r.split(""));
    const W = rows[0].length;
    for (const y of [19, 20]) rows[y][W - 1] = "=";
    m.tiles = rows.map((r) => r.join(""));
    const open = () => TB.flag("SAK_SEAL_4");
    const no = ["The castle road climbs a sheer cliff. You'd need Echoes that can Climb. (Kuro the Ronin's Blade Seal.)"];
    m.warps.push({ x: W - 1, y: 19, to: "hinode", tx: 1, ty: 12, dir: "right", cond: open, blockedText: no }, { x: W - 1, y: 20, to: "hinode", tx: 1, ty: 13, dir: "right", cond: open, blockedText: no });
  })();

  // ======================================================================
  //  HINODE CASTLE town
  // ======================================================================
  const HN = {
    castle: { x: 12, y: 1, w: 10, h: 6, style: "pagoda", roof: "#d8343a", wall: "#f4ecdc", label: "Hinode Castle" },
    inn: { x: 2, y: 7, w: 5, h: 4, roof: "#d0506a", wall: "#fff4f8", label: "Healing Inn" },
    shop: { x: 27, y: 7, w: 5, h: 4, roof: "#3c8ef0", wall: "#f0f6ff", label: "Ink Shop" },
    mochi: { x: 5, y: 16, w: 5, h: 4, roof: "#ff8fb8", wall: "#fff4f8", label: "Mochi Shop" },
  };
  (function () {
    const W = 34, H = 24;
    const g = G(W, H, ".");
    rect(g, 0, 0, W - 1, 0, "#"); rect(g, 0, H - 1, W - 1, H - 1, "#"); rect(g, 0, 0, 0, H - 1, "#"); rect(g, W - 1, 0, W - 1, H - 1, "#");
    rect(g, 0, 12, W - 1, 13, "=");
    // the castle's outer wall and courtyard
    rect(g, 8, 1, 8, 8, "|"); rect(g, 25, 1, 25, 8, "|"); rect(g, 8, 8, 25, 8, "|");
    rect(g, 16, 7, 18, 11, "=");
    [[10, 2], [23, 2], [10, 5], [23, 5]].forEach(([x, y]) => put(g, x, y, "s"));
    rect(g, 4, 11, 4, 11, "="); rect(g, 29, 11, 29, 11, "=");
    rect(g, 1, 20, W - 2, 20, "="); rect(g, 12, 14, 12, 20, "="); rect(g, 21, 14, 21, 20, "="); rect(g, 7, 20, 7, 20, "=");
    rect(g, 14, 16, 19, 18, "~");
    [[11, 11], [22, 11], [3, 14], [30, 14]].forEach(([x, y]) => put(g, x, y, "L"));
    [[2, 2], [5, 4], [28, 2], [31, 4], [3, 22], [30, 22], [26, 17], [29, 18]].forEach(([x, y]) => put(g, x, y, "s"));
    put(g, 14, 11, "n");
    TB.MAPS.hinode = {
      name: "Hinode Castle", tiles: strs(g), grass: "#9ccf7a", grass2: "#8cc06a", path: "#e8d8b0", water: "#6ab8e8", battleBg: "sakura", realm: "Sakuraden", wall: "#f4ecdc", signOnGrass: true,
      buildings: [door(HN.castle, "hn_castle", { x: 8, y: 10 }), door(HN.inn, "hn_inn"), door(HN.shop, "hn_shop"), door(HN.mochi, "hn_mochi")],
      signs: [{ x: 14, y: 11, text: ["HINODE CASTLE. Seat of the Shogun, Champion of Sakuraden.", "EAST: the Ichiban Steps and Final Arc Peak."] }],
      warps: [
        { x: 0, y: 12, to: "yuugure", tx: 36, ty: 19, dir: "left" }, { x: 0, y: 13, to: "yuugure", tx: 36, ty: 20, dir: "left" },
        { x: W - 1, y: 12, to: "ichiban", tx: 1, ty: 31, dir: "right" }, { x: W - 1, y: 13, to: "ichiban", tx: 1, ty: 32, dir: "right" },
      ],
      npcs: [
        { id: "boku", x: 15, y: 9, look: L.guard, dir: "down", talk: async () => {
          if (!TB.flag("SAK_SEAL_4")) { await say("CASTLE GUARD BOKU", "The Shogun receives only those with all four Sakuraden Seals. She's very busy. Mostly with mochi."); return; }
          await say("CASTLE GUARD BOKU", "Halt! State your business! ...Visiting? Snacks are in the second hall.");
        } },
        { id: "pochi", x: 20, y: 10, look: L.kid, dir: "up", talk: async () => {
          await say("FAN CLUB KID POCHI", "I'm the president of the Shogun Akari Fan Club! Member number one! There's no member number two yet. Want to be member number two?");
          const c = await choose(["Sure!", "Maybe later."]);
          if (c === 0) { if (!TB.flag("SAK_POCHI_CLUB")) { TB.setFlag("SAK_POCHI_CLUB"); TB.give("riceball", 2); await notice("You joined the Fan Club! Pochi gave you 2 Rice Balls (the club snack)."); } else await say("FAN CLUB KID POCHI", "You're already member number two! Best member! Only member!"); }
          else await say("FAN CLUB KID POCHI", "The offer stands forever. The club is very patient.");
        } },
        { id: "hn_walker", x: 9, y: 14, look: L.villager || L.kid, dir: "right", talk: async () => { await say("TOWNSPERSON", "The Shogun walks the town every morning. She buys one mochi from every stall. That's eleven mochi. Every morning."); } },
        { id: "hn_fisher", x: 17, y: 19, look: L.fisher, dir: "up", talk: async () => { await say("POND KEEPER", "The castle koi are older than me. They've seen four Shoguns. They only care about bread crumbs."); } },
      ],
      onEnter: async () => { TB.banner("Hinode Castle"); },
    };
  })();
  const hex = (b) => Object.assign(out(b), { map: "hinode" });
  TB.innMap("hn_inn", "Hinode Healing Inn", L.nurse, "INN NURSE CHIHARU", ["All better! The Shogun pays for every guest's tea. She says a rested warrior is a polite warrior."], hex(HN.inn), "inn");
  TB.innMap("hn_shop", "Hinode Ink Shop", L.shop, "QUARTERMASTER BUNZO", ["Sakura Ink, by order of the Shogun. Fresh pink, strongest in Sakuraden."], hex(HN.shop), "shop", ["sakuraink", "plainink", "tonic", "riceball", "growshroom", "flamebloom"]);
  TB.MAPS.hn_inn.realm = TB.MAPS.hn_shop.realm = "Sakuraden";
  room("hn_mochi", { name: "Mochi Shop", exit: hex(HN.mochi), floor: "#f8e0e8", carpet: "#ff8fb8",
    build: (g) => { rect(g, 2, 3, 8, 3, "T"); put(g, 5, 3, "F"); rect(g, 1, 1, 3, 1, "K"); rect(g, 7, 1, 9, 1, "K"); },
    extra: { npcs: [{ id: "hn_mochik", x: 5, y: 2, look: L.mochi, dir: "down", talk: async () => {
      await say("MOCHI MAKER FUKU", "Strawberry mochi! The Shogun's favorite. She buys the whole first tray. Says it's 'for guests.' I've never seen a guest eat one.");
      if (!TB.flag("SAK_FUKU_MOCHI")) { TB.setFlag("SAK_FUKU_MOCHI"); TB.give("honeybun", 3); await notice("Fuku gave you 3 strawberry mochi (they work like Honey Buns)!"); }
    } }] } });
  room("hn_castle", { name: "Hinode Castle Throne Room", w: 17, h: 12, exit: hex(HN.castle), floor: "#e8d0a0", floor2: "#d8bc88", wall: "#f4ecdc", carpet: "#d8343a",
    build: (g) => {
      rect(g, 8, 2, 8, 9, "c"); rect(g, 1, 1, 4, 1, "K"); rect(g, 12, 1, 15, 1, "K"); put(g, 10, 2, "T");
      rect(g, 1, 5, 2, 5, "Y"); rect(g, 14, 5, 15, 5, "Y");
    },
    extra: {
      npcs: [
        { id: "akari", x: 8, y: 2, look: L.akari, dir: "down", talk: () => TB.SAK5.akari() },
        { id: "haruki", x: 4, y: 4, look: L.poet, dir: "right", talk: async () => {
          await say("COURT POET HARUKI", "Petals fall, I write a poem. Petals fall, I write another. I have four thousand poems.");
          if (TB.flag("SAK_KAGE_DONE")) await say("COURT POET HARUKI", "Four thousand and one: 'The ninja smiled once. / The mountain lanterns all lit. / Rivals make the light.'");
        } },
        { id: "nobu", x: 12, y: 4, look: L.chef, dir: "left", talk: async () => { await say("HEAD CHEF NOBU", "The Shogun's favorite? Strawberry mochi. She says it's 'for guests.' The guests never see it."); } },
        { id: "kenzo", x: 4, y: 8, look: L.polisher, dir: "right", talk: async () => { await say("ARMOR POLISHER KENZO", "I polish the Shogun's armor every morning. It's so shiny she can see her opponents' moves in it."); } },
        { id: "hn_guard2", x: 12, y: 8, look: L.guard, dir: "left", talk: async () => { await say("CASTLE GUARD", "The throne room is open to every Echoweaver with four Seals. Please don't sit on the throne. The cat does that."); } },
      ],
      objects: [{ x: 6, y: 2, draw: (px, py, t) => TB.drawCreature(sp("Mewlet"), "follow", px - 24, py - 44 + Math.sin(t * 2) * 2, 112),
        use: async () => { await say("CASTLE CAT TAMA", "Mrrow."); await say("(It's a Mewlet. It sits on the throne when Akari isn't looking.)"); } }],
      onEnter: async () => { TB.banner("Hinode Castle"); if (TB.flag("SAK_SEAL_4") && !TB.flag("SAK_FAN")) await TB.SAK5.akari(); },
    } });

  // ======================================================================
  //  THE ICHIBAN STEPS (the Training Montage and Shoukai's Crest)
  // ======================================================================
  const MONTAGE = [
    { id: "ic_ken", name: "DOJO STUDENT KEN", look: "dojo", y: 25, side: -1, team: () => [mon("Kiyaru", 32), mon("Kaizenka", 33)],
      intro: ["Step 100! You're sweating already? Montage rules: no stopping!"], win: ["Montage rule two: losers do push-ups. ...One. Two."] },
    { id: "ic_aya", name: "DOJO STUDENT AYA", look: "dojo2", y: 21, side: 1, team: () => [mon("Buccotter", 33), mon("Stretchcap", 33)],
      intro: ["Step 300! Here's where the music gets faster!"], win: ["The music's still going! Go go go!"] },
    { id: "ic_goro", name: "OLD SENSEI GORO", look: "oldsensei", y: 17, side: -1, team: () => [mon("Shinobix", 33), mon("Kagetsune", 34)],
      intro: ["Step 500! I've been climbing these since I was your age! I'm on step 500! It's been sixty years!"], win: ["Sixty years and one day. Tomorrow I'll reach 501."] },
    { id: "ic_riko", name: "NINJA RIKO", look: "ninjakid", y: 13, side: 1, team: () => [mon("Ravenin", 34), mon("Kurozan", 34)],
      intro: ["Step 700! (I'm actually just here for the view.)"], win: ["Nice view. Nice battle. Nice day."] },
    { id: "ic_taro", name: "TARO", look: "taro", y: 9, side: -1, team: () => [mon("Kiyaru", 34), mon("Kaizenka", 35)],
      intro: ["Step 900! I KNEW you'd come! One more battle! For the montage!"], win: ["GAAAH! That was the BEST montage! Go! The top! GO!"] },
  ];
  (function () {
    const W = 25, H = 36;
    const g = G(W, H, "#");
    rect(g, 1, 27, W - 2, 34, ".");
    rect(g, 0, 31, W - 1, 32, "=");
    rect(g, 15, 27, 22, 29, '"'); rect(g, 14, 34, 22, 34, '"'); rect(g, 1, 33, 4, 34, '"');
    rect(g, 12, 5, 12, 30, "=");
    for (const t of MONTAGE) put(g, 12 + t.side, t.y, "=");
    // the summit garden
    rect(g, 8, 1, 16, 4, "."); rect(g, 12, 1, 12, 4, "=");
    put(g, 12, 1, "L"); put(g, 9, 1, "L"); put(g, 15, 1, "L"); put(g, 8, 1, "s"); put(g, 16, 1, "s"); put(g, 8, 4, "s"); put(g, 16, 4, "s");
    put(g, 13, 28, "n");
    const montageOn = () => TB.flag("SAK_SEAL_4");
    TB.MAPS.ichiban = {
      name: "Ichiban Steps", tiles: strs(g), grass: "#a8d088", grass2: "#98c078", path: "#d8c8a8", tall: "#5a9a4a", battleBg: "sakura", realm: "Sakuraden", signOnGrass: true,
      encounters: { rate: 0.12, table: [["Togeko", 30, 32, 3], ["Kizutachi", 30, 32, 3], ["Buccotter", 31, 33, 2], ["Shinobix", 31, 33, 2], ["Tsubajet", 30, 32, 2]] },
      buildings: [door({ x: 3, y: 26, w: 5, h: 4, roof: "#f4ecdc", wall: "#e8dcc8", label: "Tofu Shop" }, "ic_tofu")],
      signs: [{ x: 13, y: 28, text: ["THE ICHIBAN STEPS. One thousand stone steps.", "(Someone has scratched underneath: 'At the top, a red scarf. Heroes only.')"] }],
      warps: [
        { x: 0, y: 31, to: "hinode", tx: 32, ty: 12, dir: "left" }, { x: 0, y: 32, to: "hinode", tx: 32, ty: 13, dir: "left" },
        { x: W - 1, y: 31, to: "finalarc", tx: 1, ty: 32, dir: "right" }, { x: W - 1, y: 32, to: "finalarc", tx: 1, ty: 33, dir: "right" },
      ],
      triggers: [{ x: 12, y: 27, cond: () => montageOn() && !TB.flag("SAK_MONTAGE"), run: async () => {
        TB.setFlag("SAK_MONTAGE");
        await say("(A thousand stone steps. Upbeat training music starts playing from nowhere.)");
        await say("A TRAINING MONTAGE HAS BEGUN.");
        await say("(Every 200 steps, a trainer blocks the way. Montage rules: no stopping!)");
      } }],
      objects: [{ x: 12, y: 1, draw: (px, py, t) => { ctx.fillStyle = "#d8343a"; ctx.fillRect(px + 14, py + 22, 36, 8); ctx.beginPath(); ctx.moveTo(px + 44, py + 26); ctx.lineTo(px + 54 + Math.sin(t * 3) * 4, py + 50); ctx.lineTo(px + 40, py + 30); ctx.fill();
        if (!TB.flag("SAK_CREST_SHOUKAI")) { ctx.fillStyle = "rgba(255,210,90," + (0.5 + Math.sin(t * 4) * 0.3) + ")"; ctx.beginPath(); ctx.arc(px + 32, py + 26, 10, 0, 7); ctx.fill(); } },
        use: () => TB.SAK5.summit() }],
      npcs: [
        ...MONTAGE.map((t) => ({ id: t.id, x: () => (beat(t.id) ? 12 + t.side : 12), y: t.y, look: L[t.look], dir: "down", cond: montageOn,
          trainer: { id: t.id, name: t.name, sight: 3, team: t.team, intro: t.intro, winLines: t.win, prize: 700, after: t.win }, talk: (n) => TB.trainerChallenge(n, false) })),
        tr({ id: "ic_kaze", x: 20, y: 32, look: L.kid, dir: "left", trainer: { id: "ic_kaze", name: "DRIFT KID KAZE", sight: 3, team: () => [mon("Togeko", 32), mon("Swiftroid", 33)],
          intro: ["First one down the Steps wins! ...We're at the bottom. Battle instead!"], winLines: ["You took the inside line. Respect."], prize: 660 } }),
        { id: "ic_climber", x: 6, y: 33, look: L.hiker, dir: "right", talk: async () => { await say("WEARY CLIMBER", "I climbed all thousand steps once. Then I realised I'd left my lunch at the bottom. So I climbed down. That's two thousand steps. For a rice ball."); } },
      ],
      overlay: (cx, cy, t) => { ctx.fillStyle = "rgba(255,170,120,0.1)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); },
      onEnter: async () => { TB.banner("Ichiban Steps"); },
    };
  })();
  room("ic_tofu", { name: "Bunji's Tofu Shop", exit: { map: "ichiban", x: 5, y: 30 }, floor: "#f4f0e8", carpet: "#8a8a98",
    build: (g) => { rect(g, 2, 3, 8, 3, "T"); put(g, 5, 3, "F"); rect(g, 1, 1, 9, 1, "K"); },
    extra: { npcs: [{ id: "bunji", x: 5, y: 2, look: L.chef, dir: "down", talk: async () => {
      await say("TOFU MAKER BUNJI", "Mm. Sleepy geckos deliver my tofu at dawn. They grow if they level up at dawn. The morning delivery.");
      await say("TOFU MAKER BUNJI", "And at night, on the Steps... they drift. Mm.");
      if (!TB.flag("SAK_BUNJI_TOFU")) { TB.setFlag("SAK_BUNJI_TOFU"); TB.healParty(); TB.give("riceball", 2); await notice("Bunji fed your Echoes fresh tofu (fully rested!) and gave you 2 Rice Balls for the climb."); }
      else { TB.healParty(); await say("(Your Echoes eat warm tofu. They're fully rested!)"); }
      S().lastHeal = { map: "ic_tofu", x: 5, y: 5 };
    } }] } });

  // ======================================================================
  //  FINAL ARC PEAK
  // ======================================================================
  (function () {
    const W = 30, H = 36;
    const g = G(W, H, "b");
    rect(g, 1, 30, 27, 34, "."); rect(g, 0, 32, 27, 33, "=");
    rect(g, 24, 19, 27, 31, "."); rect(g, 25, 19, 25, 31, "=");
    rect(g, 4, 18, 27, 21, "."); rect(g, 5, 19, 25, 19, "=");
    rect(g, 3, 10, 7, 20, "."); rect(g, 5, 11, 5, 19, "=");
    rect(g, 3, 10, 22, 14, "."); rect(g, 5, 12, 22, 12, "="); rect(g, 15, 11, 15, 12, "=");
    // the ledge below the Sakura Spire (reached through the Spire; the snow chute takes you back down)
    rect(g, 3, 1, 27, 3, "."); rect(g, 15, 3, 27, 3, "=");
    rect(g, 10, 30, 20, 31, '"'); rect(g, 26, 24, 27, 29, '"'); rect(g, 8, 20, 14, 21, '"'); rect(g, 17, 13, 21, 14, '"');
    [[4, 31], [23, 31], [26, 22], [3, 17], [8, 13], [20, 11], [5, 2], [24, 2]].forEach(([x, y]) => put(g, x, y, "L"));
    put(g, 3, 31, "n");
    const pre = () => !TB.flag("SAK_SHARD");
    TB.MAPS.finalarc = {
      name: "Final Arc Peak", tiles: strs(g), grass: "#eef2f8", grass2: "#dfe6f0", path: "#d4dae6", tall: "#b8c8dc", battleBg: "sakura", realm: "Sakuraden", signOnGrass: true,
      encounters: { rate: 0.13, table: [["Shinobix", 32, 34, 3], ["Ravenin", 32, 34, 3], ["Pilodyne", 32, 34, 3], ["Buccotter", 32, 34, 2], ["Kurozan", 33, 34, 1]] },
      buildings: [
        door({ x: 11, y: 5, w: 8, h: 6, style: "pagoda", roof: "#ffffff", wall: "#f4f4f4", label: "Blank Pagoda" }, "pg_1"),
        door({ x: 12, y: 0, w: 6, h: 3, style: "pagoda", roof: "#ff9ec0", wall: "#fff0f6", label: "Sakura Spire" }, "sp_spire", { x: 6, y: 9 }),
      ],
      signs: [{ x: 3, y: 31, text: ["FINAL ARC PEAK. The tallest mountain in Sakuraden.", "(The lanterns on this trail have all been blanked white.)"] }],
      warps: [
        { x: 0, y: 32, to: "ichiban", tx: 23, ty: 31, dir: "left" }, { x: 0, y: 33, to: "ichiban", tx: 23, ty: 32, dir: "left" },
        { x: 27, y: 3, to: "finalarc", tx: 21, ty: 13, dir: "down", cond: () => TB.flag("SAK_KAGE_DONE"), blockedText: ["A steep snow chute down the cliff. You'll slide down once the mountain is safe."] },
      ],
      triggers: [{ x: 7, y: 32, h: 2, cond: () => !TB.flag("SAK_M06_SAGE") && TB.flag("SAK_SEAL_3"), run: () => TB.SAK5.sageTrail() }],
      objects: [{ x: 27, y: 3, draw: (px, py) => { ctx.fillStyle = "#c8d8ec"; ctx.fillRect(px + 8, py + 8, 48, 48); ctx.fillStyle = "#ffffff"; ctx.fillRect(px + 16, py + 14, 32, 6); ctx.fillRect(px + 16, py + 30, 32, 6); ctx.fillRect(px + 16, py + 46, 32, 6); } }],
      npcs: [
        { id: "maru", x: 2, y: 31, look: L.guard, dir: "down", talk: async () => {
          if (TB.flag("SAK_SHARD")) { await say("CLIMBING GUARD MARU", "The lanterns are lit again. I'm on lantern duty now. Best job ever."); return; }
          await say("CLIMBING GUARD MARU", "The path is steep. Three Seals, minimum. Mountain rule. ...You have four. Go right ahead.");
        } },
        { id: "fa_sage", x: 8, y: 31, look: L.sage, dir: "left", cond: () => !TB.flag("SAK_M06_SAGE"), talk: () => TB.SAK5.sageTrail() },
        { id: "fa_sage2", x: 17, y: 11, look: L.sage, dir: "down", cond: () => TB.flag("SAK_M06_SAGE") && !TB.flag("SAK_KAGE_DONE"), talk: async () => { await say("SAGE", "I've got the bottom floor. Nobody follows you up. Go, {PLAYER}! The top!"); } },
        tr({ id: "fa_seiji", x: 24, y: 26, look: L.mountmonk, dir: "right", trainer: { id: "fa_seiji", name: "MOUNTAIN MONK SEIJI", sight: 3, team: () => [mon("Stretchcap", 32), mon("Kagetsune", 33)],
          intro: ["At the top of the mountain, there's a lesson. Also a battle."], winLines: ["The lesson was humility. Mine. Thanks."], prize: 680 } }),
        tr({ id: "fa_nao", x: 12, y: 11, look: L.climber, dir: "down", trainer: { id: "fa_nao", name: "CLIMBER NAO", sight: 2, team: () => [mon("Frameheart", 32), mon("Kurozan", 33)],
          intro: ["Rocks, rope, robots! Let's go!"], winLines: ["I'm gonna sit on this rock for a while."], prize: 680 } }),
      ],
      overlay: (cx, cy, t) => {
        const w = TB.W / TB.ZOOM, h = TB.H / TB.ZOOM;
        ctx.fillStyle = pre() ? "rgba(20,30,80,0.32)" : "rgba(255,180,210,0.08)"; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = pre() ? "rgba(255,255,255,0.85)" : "rgba(255,170,200,0.85)";
        for (let i = 0; i < 40; i++) { const x = (i * 137 + t * (20 + i % 5 * 6)) % w, y = (i * 89 + t * (40 + i % 7 * 9)) % h; ctx.fillRect(x, y, 5, 5); }
      },
      onEnter: async () => { TB.banner("Final Arc Peak"); },
    };
  })();

  // ---------- the Blank Pagoda: five floors ----------
  const FLOORS = [
    { n: 1, note: "EDITOR'S NOTE. Rule 1: No training montages.", grunt: { id: "pg_pip", name: "GRUNT PIP", look: "grunt", team: () => [mon("Pilodyne", 31), mon("Rivetle", 31)],
      intro: ["Rule one! No training montages! ...Which is why I'm so out of shape."], win: ["I need a montage. Is that allowed? It's not allowed."] } },
    { n: 2, note: "EDITOR'S NOTE. Rule 2: No last-second comebacks.", grunt: { id: "pg_mott", name: "GRUNT MOTT", look: "grunt", team: () => [mon("Shinobix", 32), mon("Gadgebat", 32)],
      intro: ["Rule two! No last-second comebacks! So lose early, please."], win: ["That was a comeback! That's against RULE TWO!"] } },
    { n: 3, note: "EDITOR'S NOTE. Rule 3: No friends showing up to help.", grunt: { id: "pg_twins", name: "GRUNT TWINS ANA & BO", look: "grunt", team: () => [mon("Ravenin", 32), mon("Buccotter", 32), mon("Kagetsune", 33)],
      intro: ["ANA: We're twins, so it's not 'friends helping.' It's family.", "BO: Loophole!"], win: ["ANA: ...Our loophole had a loophole.", "BO: Loophole-hole!"] } },
    { n: 4, note: "EDITOR'S NOTE. Rule 4: No talking it out.", grunt: { id: "pg_dull", name: "FOREMAN DULL", look: "foreman", team: () => [mon("Rivetle", 33), mon("Gadgebat", 33), mon("Shinobix", 34)],
      intro: ["Rule four. No talking it out."], win: ["...Okay, fine, let's talk it out. I'm tired. Kage's upstairs. Kage's been weird all week.", "Kage keeps looking at an old photo. Ninja academy kids. Everyone's in pairs. Except one."] } },
    { n: 5, note: "EDITOR'S NOTE. Rule 5: No r̶i̶v̶a̶l̶s̶ p̶a̶r̶t̶n̶e̶r̶s̶ a̶n̶y̶o̶n̶e̶. (Crossed out and rewritten many times.)" },
  ];
  const RIDDLES = [
    { q: "WHAT DOES EVERY DEMON LORD SAY BEFORE THEY LOSE?", a: ["'Impossible!'", "'Not bad.'", "'Lunch?'"], ok: [0] },
    { q: "HOW MANY FORMS DOES A TRUE FINAL BOSS HAVE?", a: ["One.", "Three.", "Eleven."], ok: [1] },
    { q: "WHAT MAKES A VILLAIN WORTH FIGHTING?", a: ["Big horns.", "A hero who won't quit.", "Cool music."], ok: [1, 2] },
  ];
  const restored = () => TB.flag("SAK_KAGE_DONE");
  for (const f of FLOORS) {
    const id = "pg_" + f.n;
    const exit = f.n === 1 ? { map: "finalarc", x: 15, y: 11 } : { map: "pg_" + (f.n - 1), x: 8, y: 1 };
    const m = room(id, { name: "Blank Pagoda " + f.n + "F", exit, floor: "#f6f6f6", floor2: "#e6e6e6", wall: "#ffffff", carpet: "#1e1e24",
      build: (g) => { rect(g, 1, 3, 9, 3, "W"); put(g, 5, 3, "F"); put(g, 8, 0, "c"); put(g, 8, 1, "c"); put(g, 2, 0, "O"); },
      extra: { signs: [{ x: 2, y: 0, text: [f.note] }], npcs: [], objects: [] } });
    m.warps.push({ x: 8, y: 0, to: f.n < 5 ? "pg_" + (f.n + 1) : "sp_spire", tx: f.n < 5 ? 5 : 6, ty: f.n < 5 ? 6 : 9, dir: "up" });
    m.onEnter = async () => {
      TB.banner("Blank Pagoda " + f.n + "F");
      const r = restored();
      m.floor = r ? "#3a2448" : "#f6f6f6"; m.floor2 = r ? "#2e1c3a" : "#e6e6e6"; m.wall = r ? "#8a2a3a" : "#ffffff"; m.carpet = r ? "#d8343a" : "#1e1e24";
    };
    if (f.grunt) {
      const gr = f.grunt;
      m.npcs.push({ id: gr.id, x: () => (beat(gr.id) ? 4 : 5), y: () => (beat(gr.id) ? 2 : 3), look: L[gr.look], dir: "down", cond: () => !restored(),
        trainer: { id: gr.id, name: gr.name, sight: 3, team: gr.team, intro: gr.intro, winLines: gr.win, prize: 900, after: gr.win,
          onWin: f.n === 3 ? async () => { await say("(A crash downstairs. Sage's voice, faintly.)"); await say("SAGE", "I'M FINE! I'M WINNING! KEEP GOING!"); } : null },
        talk: (n) => TB.trainerChallenge(n, false) });
    }
    if (f.n <= 3) {
      const rd = RIDDLES[f.n - 1], flag = "SAK_RIDDLE_" + f.n;
      m.objects.push({ x: 2, y: 5, cond: () => restored() && TB.flag("SAK_SEAL_4"), draw: (px, py, t) => drawStatue(px, py, t, TB.flag(flag)), use: () => TB.SAK5.riddle(f.n, rd, flag) });
    }
    if (f.n === 5) {
      m.objects.push({ x: 5, y: 5, cond: () => restored() && TB.flag("SAK_SEAL_4") && !TB.flag("SAK_PACT_MAOURYN"), draw: (px, py, t) => drawCrown(px, py, t), use: () => TB.SAK5.crown() });
    }
  }
  function drawStatue(px, py, t, solved) {
    ctx.fillStyle = "#4a3a5a"; ctx.fillRect(px + 12, py + 40, 40, 20);
    ctx.fillStyle = solved ? "#9a7ab8" : "#6a5a7a"; ctx.fillRect(px + 18, py + 4, 28, 38);
    ctx.fillStyle = "#2a1a3a"; ctx.beginPath(); ctx.moveTo(px + 18, py + 6); ctx.lineTo(px + 12, py - 8); ctx.lineTo(px + 26, py + 4); ctx.fill();
    ctx.beginPath(); ctx.moveTo(px + 46, py + 6); ctx.lineTo(px + 52, py - 8); ctx.lineTo(px + 38, py + 4); ctx.fill();
    ctx.fillStyle = solved ? "#ffd36a" : "#e0303a"; ctx.fillRect(px + 24, py + 16, 5, 4); ctx.fillRect(px + 35, py + 16, 5, 4);
  }
  function drawCrown(px, py, t) {
    const y = py + Math.sin(t * 2) * 6;
    ctx.fillStyle = "rgba(160,80,220,0.35)"; ctx.beginPath(); ctx.arc(px + 32, y + 30, 30, 0, 7); ctx.fill();
    ctx.fillStyle = "#6a2a9a"; ctx.beginPath(); ctx.moveTo(px + 12, y + 40); ctx.lineTo(px + 12, y + 16); ctx.lineTo(px + 22, y + 28); ctx.lineTo(px + 32, y + 10); ctx.lineTo(px + 42, y + 28); ctx.lineTo(px + 52, y + 16); ctx.lineTo(px + 52, y + 40); ctx.fill();
    ctx.fillStyle = "#e0303a"; ctx.beginPath(); ctx.arc(px + 32, y + 32, 5, 0, 7); ctx.fill();
  }

  // ---------- the Sakura Spire ----------
  room("sp_spire", { name: "Sakura Spire", w: 13, h: 11, exit: { map: "finalarc", x: 15, y: 3 }, floor: "#ffe6f0", floor2: "#ffd0e2", wall: "#fff4f8", carpet: "#ff9ec0",
    build: (g) => { rect(g, 6, 2, 6, 8, "c"); put(g, 6, 3, "Y"); },
    extra: {
      npcs: [{ id: "sp_kage", x: 6, y: 5, look: L.kage, dir: "up", cond: () => !TB.flag("SAK_KAGE_DONE"), talk: () => TB.SAK5.spire() }],
      objects: [
        { x: 6, y: 3, draw: (px, py, t) => drawShard(px, py, t), use: async () => { await say(TB.flag("SAK_SHARD") ? "The Blossom Taleshard, home again. It's warm, like a cup of tea on a cold morning." : "The Blossom Taleshard. Pink and warm. Black ink is creeping toward it."); } },
        { x: 3, y: 2, cond: () => !TB.flag("SAK_KAGE_DONE"), draw: (px, py, t) => TB.drawCreature(sp("Shoukai"), "front", px - 48, py - 64, 160, false, 0.55) },
        { x: 9, y: 2, cond: () => !TB.flag("SAK_KAGE_DONE"), draw: (px, py, t) => TB.drawCreature(sp("Maouryn"), "front", px - 48, py - 64, 160, false, 0.55) },
      ],
      battleBg: "sakura",
      onEnter: async () => { TB.banner("Sakura Spire"); if (!TB.flag("SAK_KAGE_DONE") && !TB.flag("SAK_SPIRE_INTRO")) await TB.SAK5.spire(); },
    } });
  function drawShard(px, py, t) {
    const y = py + Math.sin(t * 1.6) * 6;
    ctx.fillStyle = "rgba(255,150,190," + (0.3 + Math.sin(t * 2) * 0.1) + ")"; ctx.beginPath(); ctx.arc(px + 32, y + 24, 34, 0, 7); ctx.fill();
    ctx.fillStyle = "#ff8fb8"; ctx.beginPath(); ctx.moveTo(px + 32, y - 6); ctx.lineTo(px + 48, y + 24); ctx.lineTo(px + 32, y + 54); ctx.lineTo(px + 16, y + 24); ctx.fill();
    ctx.fillStyle = "#fff0f6"; ctx.beginPath(); ctx.moveTo(px + 32, y + 4); ctx.lineTo(px + 40, y + 24); ctx.lineTo(px + 32, y + 30); ctx.fill();
  }

  // ======================================================================
  //  Kage in Kagemori Forest after the Final Arc
  // ======================================================================
  if (TB.MAPS.kagemori) TB.MAPS.kagemori.npcs.push({ id: "kage_post", x: 12, y: 30, look: L.kage, dir: "down", cond: () => TB.flag("SAK_KAGE_DONE"), talk: async () => {
    await say("KAGE", "...Oh. It's you. I'm not hiding. I'm... training. In a normal, out-in-the-open way. Like a person with a rival.");
    if (TB.flag("SAK_CREST_MAOURYN")) await say("KAGE", "You went back to MY tower? ...Did you like the riddles? I wrote those. Before. Never mind.");
    await say("KAGE", "Rematch. Someday. Don't forget.");
  } });

  // ======================================================================
  //  The story: SAK-M06, SAK-M07, the legend, the Crests and the Sovereign Trials
  // ======================================================================
  async function pact(name, lvl) {
    const m = TB.makeMon(sp(name), lvl);
    S().caught[m.species] = true; S().seen[m.species] = true;
    if (S().party.length < 6) { S().party.push(m); await notice(name + " joined your team!"); }
    else { S().box.push(m); await notice(name + " was written into your Lorebook's storage pages."); }
    S().pacts = (S().pacts || 0) + 1;
  }
  async function finishCheck() {
    if (TB.flag("SAK_COMPLETE") || !TB.flag("SAK_KAGE_DONE") || !TB.flag("SAK_FAN")) return;
    TB.setFlag("SAK_COMPLETE");
    TB.save();
    await say("★ Sakuraden's story is complete! ★");
    await say("The Blossom Taleshard is home, and the Shogun is waiting for you at the Grand Anthology. The Rift Gate can carry you on to the next Realm.");
    await say("Still to do here: the Sovereign Trials. Ask Grandma Fumiko in Petalfall about the old legend.");
  }
  TB.SAK5 = {
    async sageTrail() {
      if (TB.flag("SAK_M06_SAGE")) return;
      if (!TB.flag("SAK_KAGE_1_BEATEN")) return;
      await TB.moment("SP-SAK-19");
      await say("(Night. Snow mixed with cherry petals. Every lantern along the trail has been blanked white.)");
      await say("(Sage is sitting on a rock at the trailhead, holding two rice balls.)");
      await say("SAGE", "Brought you one. Climbing on an empty stomach is a rookie mistake.");
      await say("SAGE", "I scouted ahead. There's a pagoda built into the cliff. Totally blank. Like a giant sketch.");
      await say("SAGE", "Kage's in there. And a LOT of grunts. I'll hold the bottom floor. You go up.");
      const c = await choose(["Are you sure?", "Don't do anything dumb."]);
      if (c === 0) await say("SAGE", "Someone has to keep them from following you. And I'm the cool rival. It's my job.");
      else await say("SAGE", "Plot twist: I ALWAYS do something dumb. It always works out.");
      TB.moment(null);
      TB.setFlag("SAK_M06_SAGE"); TB.give("riceball", 1);
      TB.healParty();
      await notice("Sage gave you a rice ball. Your Echoes share it and feel fully rested!");
      S().lastHeal = { map: "finalarc", x: 6, y: 32 };
    },
    async spire() {
      if (TB.flag("SAK_KAGE_DONE")) return;
      if (!TB.flag("SAK_SPIRE_INTRO")) {
        await TB.moment("SP-SAK-20", "shake");
        await say("(The top. A shrine of glass and blossoms. The Blossom Taleshard floats in the center, pink and warm.)");
        await say("(Kage stands before it, one hand reaching out. Far below, the bell rings again.)");
        await say("(Two giant shapes appear in the sky: a white winged lion with a red scarf, and a horned shadow beast in a royal cape.)");
        await say("SHOUKAI", "(A roar like a hero shouting the name of their final attack.)");
        await say("MAOURYN", "(A deep laugh that shakes the snow off the roof.)");
        await say("KAGE", "Shoukai, the Protagonist. Maouryn, the Demon Lord.");
        await say("KAGE", "Hero and villain. Enemies for a thousand stories. And you guard the Taleshard together. That makes no sense.");
        await say("(Kage lifts an Eraser staff. Blackout Ink drips from the tip.)");
        await say("KAGE", "Doesn't matter. Blackout Ink. Hold them.");
        await say("(A wave of black ink wraps both Sovereigns. They freeze, half-sketched, in midair.)");
        TB.moment(null);
        TB.setFlag("SAK_SPIRE_INTRO");
        await say("KAGE", "...You. Again. Alone this time? Where's your rival? Downstairs, losing for you? That's what friends are for, right?");
        const c = await choose(["Sage is fighting so I can be here.", "Why do you hate friendship so much?"]);
        if (c === 0) await say("KAGE", "...That's not fair. That's not FAIR.");
        else await say("KAGE", "I don't HATE it. I just never GOT any.");
        await say("KAGE", "...Ugh. Fine. You want the truth? At the academy, everyone had a partner. A rival. Someone to train with.");
        await say("KAGE", "I waited every day. Nobody picked me. So I trained alone. Got stronger alone.");
        await say("KAGE", "And then the Editor came. He said, 'If there's no friendship in stories, no one is ever left out.' That sounded... fair. To me.");
        await say("KAGE", "If I win, the Taleshard is erased. If you win... I don't know. Nobody ever told me what happens if I lose.");
      }
      const p = await choose(["Battle Kage!", "Not yet."], "This is the last battle on Final Arc Peak.");
      if (p !== 0) { await say("KAGE", "Go heal, then. I'll wait. I'm good at waiting."); return; }
      const team = [mon("Gadgebat", 33), mon("Ravenin", 34), mon("Pilodyne", 34), mon("Shinobix", 35), mon("Hakuretsu", 36)];
      const r = await TB.battle({ bg: "sakura", trainer: { name: "ADMIN KAGE", look: L.kage, team, intro: ["Now let's finish this."], lastLine: "No... not yet. Not like this. Hakuretsu... don't leave me too.",
        winLines: ["...!"], loseLines: ["...I won. So why does it feel like this?"], prize: 3000 } });
      if (r !== "win") { if (r === "lose") await lose("sp_kage", team, "Admin Kage"); return; }
      await say("(Kage drops to one knee. The Eraser staff clatters to the floor. The black ink around the Sovereigns cracks.)");
      await say("KAGE", "I lost. Again. Even at the very top. Even alone.");
      await say("(Footsteps on the stairs. Sage bursts in, hoodie torn, grinning, {RIVAL_STARTER} beside them.)");
      await say("SAGE", "Did I miss it?! Aw, I missed it. Plot twist: I beat EVERY grunt downstairs. Ask them.");
      await say("FOREMAN DULL", "(from downstairs) It's true! That kid was very annoying! In a good way!");
      await say("SAGE", "...Wait. You're Kage? You're like... my age? You were really strong on the rooftop. Like, scary strong.");
      await say("KAGE", "...You think so?");
      await say("SAGE", "Duh! You almost beat {PLAYER}! Nobody almost beats {PLAYER} except me!");
      const c = await choose(["Want a rematch someday? A real one.", "Be my rival too."]);
      if (c === 0) await say("KAGE", "...A rematch. You'd... want to fight me again?");
      else await say("SAGE", "Hey! I'm the rival! ...Okay, two rivals. It's a sequel. Sequels have more rivals.");
      await say("KAGE", "...A rival. Someone who comes back. Someone who expects me to show up.");
      await TB.moment("SP-SAK-21");
      await say("(Kage pulls the ninja hood down. Underneath: a normal kid's face, eyes red, a scrappy ponytail.)");
      await say("KAGE", "I always wanted one of those.");
      await TB.moment("SP-SAK-22", "flash");
      await say("(The Blackout Ink shatters. Shoukai and Maouryn land on either side of the Taleshard. Color pours back down the mountain.)");
      await say("(Every blank lantern on Final Arc Peak lights at once.)");
      TB.setFlag("SAK_KAGE_DONE"); TB.setFlag("SAK_SHARD"); S().shards = (S().shards || 0) + 1;
      await say("SHOUKAI", "(It lowers its head to you, its red scarf flowing.)");
      await say("MAOURYN", "(It snorts at Kage. Then, oddly, it nods.)");
      await say("SAGE", "Did the Demon Lord just... approve of the ninja?");
      await say("KAGE", "...Hero and villain. Rivals for a thousand stories. Guarding the same thing. Oh. I get it now. Rivals aren't enemies. They're the same story from two sides.");
      await say("(Shoukai touches the Taleshard with its nose. A small glowing copy splits off and floats to you.)");
      TB.moment(null);
      await notice("The Sovereigns trust you. You received a Blossom Taleshard Echo!");
      await say("It is a glowing copy of the Taleshard's story. An Echo can hold it, and the real Taleshard stays home.");
      await say("(Shoukai and Maouryn rise into the clouds. Two Crest-shaped lights flicker on the mountain, then fade: 'Their Trials await... when you hold all four Seals.')");
      await say("KAGE", "I'm leaving the Redactors. Probably. Maybe. The Editor's going to be... disappointed. He'll write me out of something. He always does that when he's upset.");
      await say("KAGE", "Here. Take this. Kage's Hood Scrap. If you ever see a Redactor with this mark... tell them Kage quit.");
      TB.give("masterink", 1);
      await notice("Got Kage's Hood Scrap and a Master Ink!");
      await say("KAGE", "And {PLAYER}? Sage? ...Rematch. Someday. Don't forget.");
      await say("SAGE", "Forget? I don't forget ANYTHING. Except homework. And my socks.");
      await say("(Kage smiles for the first time. Smoke bomb. POOF! ...Then Kage's head pokes back through the smoke.)");
      await say("KAGE", "...Which way is down? I've never left a building normally.");
      await say("SAGE", "STAIRS, Kage. They're called STAIRS.");
      TB.healParty();
      await fadeTo("finalarc", 15, 3, "down");
      await this.lexa();
    },
    async lexa() {
      if (TB.flag("SAK_LEXA_SEEN")) return;
      TB.setFlag("SAK_LEXA_SEEN");
      await TB.moment("SP-SAK-23");
      await say("(On the snowy ledge outside, a tall figure stands looking up at the clouds. Calm. Cold. A long coat.)");
      await say("LEXA", "...");
      await say("LEXA", "You're the one Sage won't stop talking about. Hm. The bell woke the Sovereigns. Good.");
      await say("LEXA", "But listen. When the bell rang, something else rang back. From above the clouds.");
      await say("(She looks up. For one moment, a red light flickers high in the storm. Then it's gone.)");
      await say("LEXA", "Don't tell Sage I was here. They'll think I'm checking on them.");
      await say("(You look away for a second. When you look back, Lexa is gone. Only footprints in the snow.)");
      TB.moment(null);
      await say("SAGE", "Who were you talking to? ...Was that my sister?! Was she WATCHING?! ...Did she say anything about me?");
      const c = await choose(["She said you did great.", "She told me not to tell you."]);
      if (c === 0) { await say("SAGE", "...She did NOT. ...Did she? No. ...Really?"); await say("(Sage hides a smile in their hoodie.)"); }
      else await say("SAGE", "That's SO her. Ugh. Classic Lexa.");
      await say("SAGE", "Hey. Go see the Shogun at Hinode Castle if you haven't. I'll take the snow chute. WHEEEE—");
      S().lastHeal = { map: "hinode", x: 4, y: 11 };
      TB.save();
      await notice("The Blossom Taleshard is safe! Final Arc Peak is restored.");
      await finishCheck();
    },
    async akari() {
      if (!TB.flag("SAK_SEAL_4")) { await say("SHOGUN AKARI", "Come back with all four Sakuraden Seals, Echoweaver."); return; }
      if (TB.flag("SAK_FAN")) {
        await say("SHOGUN AKARI", TB.flag("CREDITS_DONE") ? "You beat me fair. I'll be telling that story for years. With hand gestures." : "Train hard, Echoweaver. Eat well. I'll see you at the Anthology.");
        if (!TB.flag("SAK_KAGE_DONE")) await say("SHOGUN AKARI", "Kage is still on Final Arc Peak. Up the Ichiban Steps road, then east. A Champion doesn't leave her Realm in danger. Go.");
        return;
      }
      await TB.moment("SP-SAK-24");
      await say("(A red-and-gold throne room. Paper screens with painted cranes. A warrior in red-and-gold armor sits with a folding fan.)");
      await say("SHOGUN AKARI", "So. The Echoweaver who rang the Sovereign Bell. I am Akari, Shogun of Hinode Castle, and the Champion of Sakuraden.");
      await say("SHOGUN AKARI", "Hayate's fists. Rin's gears. Mira's stars. Kuro's blade. You've earned all four.");
      await say("SHOGUN AKARI", "Most travelers bow when they see me. You're staring at my snacks.");
      await say("(A tray of strawberry mochi sits by the throne.)");
      await say("SHOGUN AKARI", "...Have one. A warrior should never battle hungry.");
      await say("SHOGUN AKARI", "You want to fight me now. I can tell. Your {LEAD} is practically vibrating.");
      await say("SHOGUN AKARI", "Not yet. I don't battle in my castle. I battle at the Grand Anthology. Collect every Seal in every Realm. Then come find me there.");
      await say("SHOGUN AKARI", "I'll be waiting at the second gate. Champions keep their promises.");
      await say("(Akari snaps the fan shut. It clacks like a judge's gavel.)");
      await say("SHOGUN AKARI", "Take this fan. Show it at the Anthology. They'll know I invited you.");
      TB.moment(null);
      TB.setFlag("SAK_FAN"); TB.give("sakuraink", 10); TB.give("honeybun", 1);
      await notice("Got the Shogun's Fan and 10 Sakura Inks!");
      if (TB.flag("SAK_KAGE_DONE")) await say("SHOGUN AKARI", "And thank you for Kage. That child needed a rival more than a punishment.");
      else await say("SHOGUN AKARI", "Kage is still on Final Arc Peak. East of here, past the Ichiban Steps. A Champion doesn't leave her Realm in danger. Go.");
      S().lastHeal = { map: "hinode", x: 4, y: 11 };
      TB.save();
      await finishCheck();
    },
    async legend() {
      await say("GRANDMA FUMIKO", "Sit, sit! You want a legend? I have legends. I also have tea. Both are hot.");
      await say("GRANDMA FUMIKO", "Long ago, when Sakuraden was brand new, its very first story was being written. A story needs a hero. So the first story made Shoukai: the Protagonist.");
      await say("(Fumiko does a heroic pose. Her back cracks.)");
      await say("GRANDMA FUMIKO", "Ow. Worth it. But a hero with no one to fight is just a person standing around in a scarf.");
      await say("GRANDMA FUMIKO", "So the first story made Maouryn: the Demon Lord. Big horns. Bigger cape. Very dramatic laugh.");
      await say("GRANDMA FUMIKO", "For a thousand episodes, they fought. Every time Shoukai fell, it got back up. Every time Maouryn lost, it came back with a scarier form. Three forms, they say!");
      await say("GRANDMA FUMIKO", "Then one day the Blossom Taleshard was born. Sakuraden's heart story. And both of them knew: without the heart story, there's no hero. And no Demon Lord either.");
      await say("GRANDMA FUMIKO", "So they guard it together. Still rivals. Still fighting. But on the same side of the shard.");
      await say("GRANDMA FUMIKO", "That's the secret of Sakuraden, child. A great rival makes a great hero.");
      if (!TB.flag("SAK_SEAL_4")) return;
      await say("GRANDMA FUMIKO", "Want to meet them? Each one leaves a Crest for those who are worthy.");
      await say("GRANDMA FUMIKO", "The Protagonist's Crest is found where heroes train. Climb the Ichiban Steps, all the way to the top.");
      await say("GRANDMA FUMIKO", "The Demon Lord's Crest is found where the final battle always happens. The top floor of a dark tower. ...Kage's old pagoda would do. Villains love a tower.");
      if (!TB.flag("SAK_LEGEND")) { TB.setFlag("SAK_LEGEND"); await notice("The Sovereign Crests are on your Journal."); }
    },
    async summit() {
      if (TB.flag("SAK_PACT_SHOUKAI")) { await say("A red scarf is tied to the last stone lantern. It flutters, even when there's no wind."); return; }
      if (!TB.flag("SAK_CREST_SHOUKAI")) {
        const left = MONTAGE.filter((t) => !beat(t.id)).length;
        if (left) { await say("A red scarf is tied to the last stone lantern. Something gold glints in it, but it won't come loose. (The montage isn't finished: " + left + " trainer" + (left > 1 ? "s" : "") + " left on the Steps.)"); return; }
        await TB.moment("SP-SAK-25", "flash");
        await say("(Step 1,000. The sun rises. A red scarf is tied to the last stone lantern. It holds a glowing gold Crest.)");
        TB.setFlag("SAK_CREST_SHOUKAI");
        await notice("You found Shoukai's Crest! The music hits its final note.");
        await say("...THE MONTAGE IS OVER.");
        TB.moment(null);
      }
      const p = await choose(["Hold up the Crest", "Not yet."], "Hold up Shoukai's Crest and call the Protagonist?");
      if (p !== 0) return;
      await this.shoukaiTrial();
    },
    async shoukaiTrial() {
      if (!S().party.some((m) => m.hp > 0)) { await say("Your Echoes are too tired. Bunji's tofu shop at the bottom of the Steps will rest them."); return; }
      await TB.moment("SP-SAK-26", "flash");
      await say("(Wind. Petals. Shoukai lands on the summit, red scarf rippling, the sun behind it like a halo.)");
      await say("SHOUKAI", "(It roars. The roar sounds like a hundred heroes shouting 'I won't give up!')");
      await say("The Protagonist's story is never about winning first. It's about standing back up.");
      await say("Survive 10 turns. Then win with your last strength.");
      const c = await choose(["I won't give up!", "...Can I give up a little?"]);
      await say(c === 0 ? "(Shoukai's chest emblem flashes.)" : "(Shoukai tilts its head. Then roars louder. That's a no.)");
      TB.moment(null);
      // tuned for a team around Lv 34 to 38 after the Final Arc (the story's Lv 60 is far above the game's level curve)
      const foe = TB.makeMon(sp("Shoukai"), 36);
      const spared = new Set(); let revives = 0;
      const r = await TB.battle({ wild: foe, sovereign: true, bg: "sakura", noWhiteout: true, sovereignIntro: "Shoukai, the Protagonist, takes its stance!",
        dmgMod: (B, me, d) => (me ? d : d * ((B.turn || 0) < 10 ? 0.45 : 0.75)),
        hud: (B) => ((B.turn || 0) < 10 ? "SURVIVE: turn " + Math.min(10, (B.turn || 0) + 1) + " of 10" : "EPISODE FINAL: finish with an Echo under 10% HP!"),
        onTurn: async (B) => {
          if (B.turn < 10 && B.turn % 3 === 0) { B.meStages.def = Math.max(-6, B.meStages.def - 1); await say("Shoukai's heroic roar! " + TB.monName(B.me) + "'s Defense fell!"); }
          if (B.turn === 10) {
            await say("(The music stops. Everything goes grey. Big letters fill the sky:)"); await say("EPISODE FINAL: GET UP!");
            await say("(From now on, each of your Echoes hangs on with 1 HP the first time Shoukai would knock it out. Finish Shoukai with an Echo under 10% HP!)");
          }
        },
        spare: (B, m) => { if ((B.turn || 0) < 10 || spared.has(m.uid)) return false; spared.add(m.uid); return true; },
        revive: async (B) => {
          const h = B.lastHitter, comeback = (B.turn || 0) >= 10 && h && h.hp <= Math.max(1, Math.floor(h.maxhp * 0.1));
          if (comeback || revives >= 6) return false;
          revives++; B.foe().hp = Math.ceil(B.foe().maxhp * 0.25);
          await say("SHOUKAI", (B.turn || 0) < 10 ? "(Shoukai staggers... and gets back up!) NOT LIKE THIS!" : "(Shoukai gets back up!) NOT LIKE THIS! (Finish it with an Echo under 10% HP!)");
          return true;
        } });
      if (r !== "win") {
        await say("SHOUKAI", "(It nudges you upright with its nose. The scarf points to the stairs. 'Again. Tomorrow. At sunrise.')");
        await TB.whiteout(); return;
      }
      await say("SHOUKAI", "(It bows its huge head. Its scarf wraps around your shoulders for a second.)");
      TB.setFlag("SAK_PACT_SHOUKAI");
      await say("Shoukai sees itself in you. You signed a Pact with Shoukai, the Protagonist!");
      await pact("Shoukai", 40);
      if (TB.flag("SAK_PACT_MAOURYN")) await say("Far away, Maouryn laughs. The two rivals are together in your Lorebook.");
      TB.save();
    },
    async riddle(n, rd, flag) {
      if (TB.flag(flag)) { await say("DEMON LORD'S LIEUTENANT", "...YOU MAY PASS. YOU ALREADY PASSED. STOP TALKING TO ME. (It's a statue. It sounds pleased.)"); return; }
      await say("(A horned statue. Its eyes glow red.)");
      const i = await choose(rd.a, "STATUE " + n + ": " + rd.q);
      if (rd.ok.includes(i)) {
        TB.setFlag(flag);
        await say("DEMON LORD'S LIEUTENANT", n === 3 && i === 2 ? "...C IS ALSO ACCEPTED." : "CORRECT. THE DEMON LORD APPROVES.");
        const left = [1, 2, 3].filter((k) => !TB.flag("SAK_RIDDLE_" + k)).length;
        await notice(left ? "Riddle solved! (" + (3 - left) + " of 3)" : "All three riddles solved! The crown on the top floor is waiting.");
        return;
      }
      await say("DEMON LORD'S LIEUTENANT", "WRONG! MINIONS, ATTACK!");
      const res = await TB.battle({ wild: mon(n === 2 ? "Kagetsune" : "Shinobix", 34), bg: "sakura" });
      if (res === "lose") await TB.whiteout();
    },
    async crown() {
      if (!TB.flag("SAK_CREST_MAOURYN")) {
        const left = [1, 2, 3].filter((k) => !TB.flag("SAK_RIDDLE_" + k)).length;
        if (left) { await say("A violet crown hovers above the floor. It won't let you near. (Answer the three Lieutenants' riddles on floors 1 to 3: " + left + " left.)"); return; }
        await say("(The crown drops into your hands and becomes a black-and-violet Crest. A deep laugh echoes from the sky.)");
        TB.setFlag("SAK_CREST_MAOURYN");
        await notice("You found Maouryn's Crest!");
        await say("(A dramatic laugh plays. You didn't do it. You don't know who did.)");
      }
      const p = await choose(["Hold up the Crest", "Not yet."], "Hold up Maouryn's Crest and call the Demon Lord?");
      if (p !== 0) return;
      await this.maouryn();
    },
    async maouryn() {
      if (!S().party.some((m) => m.hp > 0)) { await say("Your Echoes are too tired. Rest first. The Demon Lord can wait. He has a very nice tower."); return; }
      await TB.moment("SP-SAK-27", "shake");
      await say("(The pagoda roof opens to the night sky. A floating dark crown. Then crimson eyes.)");
      await say("MAOURYN", "(It laughs. Lightning flashes in time.)");
      await say("MAOURYN", "SO. A HERO CLIMBS MY TOWER. MANY HAVE COME. ALL HAVE FALLEN. ...SOME HAVE CRIED. IT WAS VERY AWKWARD.");
      await say("MAOURYN", "SHOW ME IF YOU ARE WORTHY TO STAND BESIDE THE PROTAGONIST'S RIVAL.");
      TB.moment(null);
      const phases = [
        { lvl: 34, intro: "Phase 1, The Throne: Maouryn raises a Shadow wall! (Your hits are halved.)", dmgMod: (B, me, d) => (me ? d / 2 : d * 0.7), end: "IMPRESSIVE. BUT THIS WAS NOT EVEN MY FINAL FORM." },
        { lvl: 36, intro: "Phase 2, The Crown Unbound: the crown floats free! (It heals Maouryn every turn.)", crown: true, end: "IMPOSSIBLE! ...IS WHAT I WOULD SAY IF I WERE FINISHED. I AM NOT." },
        { lvl: 38, intro: "Phase 3, The Last Form! (No items.)", noBag: true, boost: true },
      ];
      for (let i = 0; i < phases.length; i++) {
        const ph = phases[i];
        if (i === 2) {
          await say("(The screen cracks. Voices from all over Sakuraden fill the sky:)");
          await say("TARO", "GET UP, {PLAYER}!"); await say("RIN", "Full thrusters!"); await say("MIRA", "Shine on!"); await say("KURO", "...Breathe. Then strike."); await say("SAGE", "Plot twist: you WIN!");
          if (TB.flag("SAK_KAGE_DONE")) await say("KAGE", "...Don't you dare lose before our rematch.");
          TB.healParty(); await say("(Your team is fully healed!)");
        }
        const foe = TB.makeMon(sp("Maouryn"), ph.lvl);
        if (ph.boost) { foe.atk = Math.floor(foe.atk * 1.15); foe.def = Math.floor(foe.def * 1.15); foe.foc = Math.floor(foe.foc * 1.15); foe.wil = Math.floor(foe.wil * 1.15); }
        const r = await TB.battle({ wild: foe, sovereign: true, bg: "sakura", noWhiteout: true, noBag: !!ph.noBag, sovereignIntro: ph.intro, dmgMod: ph.dmgMod || ((B, me, d) => (me ? d : d * 0.7)),
          hud: () => "MAOURYN, THE DEMON LORD: phase " + (i + 1) + " of 3",
          onTurn: ph.crown ? async (B) => { const f = B.foe(); if (f.hp < f.maxhp) { f.hp = Math.min(f.maxhp, f.hp + Math.ceil(f.maxhp * 0.08)); await say("The floating crown pours shadow into Maouryn! It recovered HP!"); } } : null });
        if (r !== "win") { await say("MAOURYN", "RETURN WHEN YOU HAVE GROWN. I WILL BE HERE. I HAVE A VERY NICE TOWER."); await TB.whiteout(); return; }
        if (ph.end) await say("MAOURYN", ph.end);
      }
      await say("MAOURYN", "...HA. HA HA HA! AT LAST. A HERO WORTH LOSING TO.");
      TB.setFlag("SAK_PACT_MAOURYN");
      await say("You signed a Pact with Maouryn, the Demon Lord!");
      await pact("Maouryn", 42);
      if (TB.flag("SAK_PACT_SHOUKAI")) await say("Far away, Shoukai roars. The two rivals are together in your Lorebook.");
      TB.save();
    },
    journalRows() {
      const rows = [];
      if (!TB.flag("SAK_SEAL_4")) return rows;
      if (!TB.flag("SAK_FAN")) rows.push({ label: "○ The Shogun's Invitation", sub: "East of Yuugure: Shogun Akari at Hinode Castle" });
      if (!TB.flag("SAK_KAGE_DONE")) {
        const pg = ["pg_pip", "pg_mott", "pg_twins", "pg_dull"].filter(beat).length;
        rows.push({ label: "○ The Final Arc", sub: TB.flag("SAK_M06_SAGE") ? "The Blank Pagoda on Final Arc Peak: climb to the Sakura Spire and stop Kage" : "Hinode Castle, east to the Ichiban Steps, then east again to Final Arc Peak", right: pg + " / 4 floors" });
      }
      if (TB.flag("SAK_COMPLETE")) rows.push({ label: "✓ Sakuraden's story", sub: "The Blossom Taleshard is home. The Shogun waits at the Grand Anthology.", dim: true });
      if (TB.flag("SAK_LEGEND") || TB.flag("SAK_KAGE_DONE")) {
        if (!TB.flag("SAK_PACT_SHOUKAI")) rows.push({ label: "○ Shoukai's Trial", sub: TB.flag("SAK_CREST_SHOUKAI") ? "Hold up Shoukai's Crest at the top of the Ichiban Steps" : "The Training Montage: beat all 5 trainers on the Ichiban Steps, then the red scarf at the top", right: MONTAGE.filter((t) => beat(t.id)).length + " / 5" });
        else rows.push({ label: "✓ Pact: Shoukai, the Protagonist", sub: "Won the Trial on the Ichiban Steps", dim: true });
        if (TB.flag("SAK_KAGE_DONE")) {
          if (!TB.flag("SAK_PACT_MAOURYN")) rows.push({ label: "○ Maouryn's Trial", sub: TB.flag("SAK_CREST_MAOURYN") ? "Hold up Maouryn's Crest on the pagoda's top floor" : "The restored Blank Pagoda: answer the three statues' riddles, then take the crown on 5F", right: [1, 2, 3].filter((k) => TB.flag("SAK_RIDDLE_" + k)).length + " / 3" });
          else rows.push({ label: "✓ Pact: Maouryn, the Demon Lord", sub: "Won the three-phase Trial atop the Blank Pagoda", dim: true });
        }
      }
      const keys = [];
      if (TB.flag("SAK_SHARD")) keys.push("Blossom Taleshard Echo"); if (TB.flag("SAK_KAGE_DONE")) keys.push("Kage's Hood Scrap"); if (TB.flag("SAK_FAN")) keys.push("Shogun's Fan");
      if (TB.flag("SAK_ORE_GIVEN")) keys.push("Moonsteel Charm");
      if (keys.length) rows.push({ label: "Key items", sub: keys.join(" · "), dim: true });
      return rows;
    },
  };

  // Grandma Fumiko tells the legend
  const prevFumiko = TB.SAK.fumiko;
  TB.SAK.fumiko = async function () {
    await prevFumiko.call(TB.SAK);
    const c = await choose(["Tell me a legend!", "Maybe later."]);
    if (c === 0) await TB.SAK5.legend();
  };

  // the Journal adds the finale after the Blade Seal
  const prevJournal = TB.SAK.journal;
  TB.SAK.journal = async function () {
    if (!TB.flag("SAK_SEAL_4")) return prevJournal.call(TB.SAK);
    const rows = TB.HELP ? TB.HELP.journalRows() : [];
    rows.push(...TB.SAK5.journalRows());
    rows.push({ label: "✓ Blade Seal", sub: "Earned from Kuro the Ronin at the Spirit Gate", dim: true });
    rows.push({ label: "✓ Star Seal", sub: "Earned from Mira Starlight on the Starfall rooftop", dim: true });
    rows.push({ label: "✓ Gear Seal", sub: "Earned from Captain Rin at the Neon Hangar", dim: true });
    rows.push({ label: "✓ Fist Seal", sub: "Earned from Sensei Hayate at the Ippo Dojo", dim: true });
    await TB.listScene("Journal", rows, { per: 7, rh: 110, footer: "X: back" });
  };
})(window.TB);

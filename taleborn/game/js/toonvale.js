// Taleborn: Toonvale part 1 (owner 2026-11-30: "Can we go ahead and just build the remainder of the game?").
// The Cartoon Realm: the Rift Gate's new stop, Inkspill Landing and the Inkdrip Trail (arrival route), TOO-M01,
// The Chase (TOO-M02 and the runner rule for every wild Echo here), black-and-white film until Technicolor Crossing,
// Gigglesburg (ten buildings, four errands), Whistle Lane, and Mayor Gigglesworth's Giggle Seal (checklist,
// Bandstand gauntlet, TOO-C1).
// Story source: story/04_TOONVALE.md (Sections 1-4, 7, 9 and "Realm layout" at the end).
// Levels: Toonvale is built as the third Realm, so its teams continue Capeworth's ladder (Seal aces 54, 57, 60, 63).
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, T = 64;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const K = TB.KIT("Toonvale", { battleBg: "grass", floor: "#e8e4dc", floor2: "#d8d2c6", wall: "#f4f0e8", carpet: "#3a3a3a" });
  const { sp, mon, raw, G, rect, put, strs, beat, tr, blocker, room, door, out, inn, fadeTo } = K;
  const L = TB.LOOKS;
  Object.assign(L, {
    pip: { shirt: "#f4f4f4", hair: "#2a2a2a", pants: "#3a3a3a", hat: "#3a3a3a" },
    mayor: { shirt: "#2a2a2a", hair: "#c8c8c8", pants: "#2a2a2a", hat: "#1a1a1a", apron: "#d8343a" },
    gertie: { shirt: "#f4f4f4", hair: "#d86a3a", pants: "#3c6ef0", apron: "#3c6ef0" },
    nana: { shirt: "#f4f4f4", hair: "#e8e8e8", pants: "#9a9a9a" },
    milkman: { shirt: "#ffffff", hair: "#3a2a1a", pants: "#ffffff", hat: "#ffffff" },
    fireman: { shirt: "#d8343a", hair: "#2a2a2a", pants: "#2a2a2a", hat: "#d8343a" },
    band: { shirt: "#d8343a", hair: "#2a2a2a", pants: "#2a2a2a", hat: "#f4f4f4" },
    vaude: { shirt: "#f2c232", hair: "#2a1a10", pants: "#2a2a2a", hat: "#2a2a2a" },
    hobo: { shirt: "#8a6a4a", hair: "#5a4a3a", pants: "#5a5a5a", hat: "#4a4a4a" },
    mime: { shirt: "#f4f4f4", hair: "#1a1a1a", pants: "#1a1a1a" },
    toonkid: { shirt: "#ff8fb8", hair: "#2a1a10", pants: "#3a3a5a", hat: "#3c8ef0" },
    toonlady: { shirt: "#a056c8", hair: "#2a2a2a", pants: "#5a4a6a", hat: "#a056c8" },
    crank: { shirt: "#7a7a7a", hair: "#d8d8d8", pants: "#4a4a4a" },
    projector: { shirt: "#3a3a48", hair: "#c8c8c8", pants: "#2a2a30", hat: "#3a3a48" },
    lumber: { shirt: "#d8343a", hair: "#8a5a2a", pants: "#3a4a6a" },
  });
  TB.ITEMS.toonink = { name: "Toon Ink", desc: "Wobbly, bouncy Ink. Much stronger in Toonvale.", ink: 1.0, realmInk: "Toonvale", price: 400 };
  TB.ITEMS.bananapeel = { name: "Banana Peel", desc: "The Chase: drop it in a runner's path. Stops anything on the ground (not flyers or swimmers).", gag: true, price: 100 };
  TB.ITEMS.painttunnel = { name: "Painted Tunnel", desc: "The Chase: paint a tunnel on a wall. The runner dives in and gets stuck in the picture.", gag: true, price: 300 };
  TB.ITEMS.giantmagnet = { name: "Giant Magnet", desc: "The Chase: KLANNNG! Pulls in Metal Echoes, and sometimes Echoes holding something shiny.", gag: true, price: 400 };
  TB.ITEMS.anvil = { name: "Falling Anvil", desc: "The Chase: stops anything, flyers and swimmers too. Drop it when the shadow is just right.", gag: true, price: 600 };
  TB.ITEMS.moojuice = { name: "Moo Juice", desc: "Fresh from the Milk Depot. It whistles. Restores 80 HP.", heal: 80, price: 350 };
  TB.ITEMS.creampie = { name: "Cream Pie", desc: "Too good to throw. Restores 120 HP.", heal: 120, price: 600 };

  // ---------- black and white film until Technicolor Crossing ----------
  TB.tooFilter = function () {
    const m = TB.world.map;
    TB.canvas.style.filter = m && m.bw && !TB.flag("TOO_COLOR") ? "grayscale(1) contrast(1.12)" : "";
  };
  const prevLoad = TB.world.load;
  TB.world.load = function () { const r = prevLoad.apply(this, arguments); TB.tooFilter(); return r; };
  function film() {
    if (TB.flag("TOO_COLOR")) return;
    const w = TB.W / TB.ZOOM, h = TB.H / TB.ZOOM, t = TB.world.time || 0;
    ctx.fillStyle = "rgba(0,0,0," + (0.03 + 0.03 * Math.abs(Math.sin(t * 23))) + ")"; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    const k = Math.floor(t * 12);
    for (let i = 0; i < 2; i++) { const x = ((k * 7919 + i * 3571) % 1000) / 1000 * w; ctx.fillRect(x, 0, 1.5, h); }
  }
  async function colorFlash() { TB.canvas.style.filter = ""; await new Promise((r) => setTimeout(r, 350)); TB.tooFilter(); }

  // ---------- The Chase: runners must be stopped with a gag before you can battle them ----------
  const GAGS = ["bananapeel", "painttunnel", "giantmagnet", "anvil"];
  TB.tooRunner = (m) => { const c = TB.CREATURES[m.species]; if (!c) return false; return c.types.includes("Toon") || (parseInt(c.dex, 10) || 0) % 2 === 0; };
  TB.TOO_CHASE = async function (m, quiet) {
    const c = TB.CREATURES[m.species], name = c.name;
    if (!quiet) await say("(A dust cloud with zoom lines! A wild " + name + " is running!)");
    const have = GAGS.filter((g) => S().bag[g] > 0);
    const opts = have.map((g) => "Use a " + TB.ITEMS[g].name + " (" + S().bag[g] + ")").concat(["Chase it on foot"]);
    const p = await choose(opts, "The Chase! Out-gag it!");
    if (p < 0 || p >= have.length) { await say("(ZIP! It's gone. You can't outrun a cartoon. Out-GAG it! Gertie's Gag Shop sells gags.)"); return false; }
    const g = have[p];
    S().bag[g]--;
    const fly = c.types.includes("Gale"), swim = c.types.includes("Tide");
    let ok = true;
    if (g === "bananapeel") {
      if (fly || swim) { ok = false; await say("(The " + name + " " + (fly ? "flies right over" : "swims right past") + " the peel. Banana Peels only work on the ground.)"); }
      else await say("(It steps on the peel. WHOOP! Legs spin. SPLAT!)");
    } else if (g === "painttunnel") {
      ok = Math.random() < 0.85;
      await say(ok ? "(You paint a tunnel on a rock. The " + name + " dives in. THUD. Its tail sticks out of the painting.)" : "(You paint a tunnel. The " + name + " paints a tunnel of its own and goes around. Rude.)");
    } else if (g === "giantmagnet") {
      ok = c.types.includes("Metal") || Math.random() < 0.35;
      await say(ok ? "(KLANNNG! The magnet yanks it in by its " + (c.types.includes("Metal") ? "shiny metal bits" : "pocket change") + "!)" : "(KLANNNG! The magnet pulls in a bucket, two forks and a mailbox. Not the " + name + ".)");
    } else {
      await say("(A shadow appears on the ground and grows. The " + name + " looks up and holds up a tiny sign: 'uh-oh.')");
      const t = await choose(["Now! The shadow is tiny", "Now! It's as big as the runner", "Now! It's huge"], "Drop the anvil when...");
      ok = t === 1;
      await say(ok ? "(BONK! Flat as a pancake for two seconds... then BOING! Back to shape.)" : t === 0 ? "(Too soon! The anvil lands with a CLANG right behind it.)" : "(Too late! The " + name + " is already over the next hill.)");
    }
    if (!ok) { await say("(The gag backfires! You go flat as a pancake for a second... BOING! The runner gets away.)"); return false; }
    await say("(It's dizzy, seeing stars! A dizzy Echo is much easier to Inscribe.)");
    return true;
  };
  TB.wildHook = async function (m) {
    const map = TB.world.map;
    if (!map || map.realm !== "Toonvale" || !TB.flag("TOO_CHASE_TAUGHT") || !TB.tooRunner(m)) return null;
    if (!(await TB.TOO_CHASE(m))) return false;
    return { dizzy: true, after: async (res) => { if (res === "win" || res === "caught") { S().tooChases = (S().tooChases || 0) + 1; await notice("Chases won: " + S().tooChases); } } };
  };

  // ---------- the Rift Gate gets a new stop ----------
  TB.RIFT_DEST.push({ name: "Toonvale", map: "too_landing", x: 12, y: 4, ok: () => TB.flag("CAP_SHARD") || TB.flag("TOO_ARRIVED") });

  // ======================================================================
  //  INKSPILL LANDING and the INKDRIP TRAIL (arrival route)
  // ======================================================================
  function drawInkwell(px, py, t) {
    ctx.save(); ctx.translate(px + 32, py + 20); ctx.rotate(-0.5);
    TB.rr(-60, -50, 120, 100, 24, "#2a2a2a", "#0a0a0a", 5); TB.rr(-26, -78, 52, 34, 8, "#3a3a3a", "#0a0a0a", 4);
    ctx.restore();
    ctx.fillStyle = "#111"; ctx.beginPath(); ctx.ellipse(px + 90, py + 52, 70 + Math.sin(t * 2) * 3, 18, 0, 0, 7); ctx.fill();
  }
  function drawGate(px, py, t) {
    TB.rr(px - 8, py - 90, 24, 150, 6, "#9a9a9a", "#2a2a2a", 5); TB.rr(px + 2 * T - 16, py - 90, 24, 150, 6, "#9a9a9a", "#2a2a2a", 5);
    TB.rr(px - 20, py - 112, 2 * T + 40, 28, 10, "#c8c8c8", "#2a2a2a", 5);
    const g = ctx.createRadialGradient(px + T, py - 20, 10, px + T, py - 20, 80);
    g.addColorStop(0, "rgba(255,240,200,0.8)"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px + T, py - 20, 64 + Math.sin(t * 3) * 6, 0, 7); ctx.fill();
  }
  function drawStand(px, py, t) { TB.rr(px + 4, py - 30, 56, 86, 6, "#f4f4f4", "#2a2a2a", 4); TB.text("TICKETS", px + 32, py - 20, 14, "#2a2a2a", "center", 900); TB.rr(px + 12, py, 40, 20, 4, "#c8c8c8", "#2a2a2a", 3); }
  function drawGag(px, py, t, i) {
    const y = py + 24 + Math.sin(t * 4 + i) * 4;
    if (i === 0) { ctx.fillStyle = "#f2e030"; ctx.beginPath(); ctx.ellipse(px + 32, y, 10, 20, 0.5, 0, 7); ctx.fill(); ctx.fillStyle = "#d8343a"; ctx.fillRect(px + 26, y - 26, 10, 8); }
    else if (i === 1) { ctx.fillStyle = "#ff8fb8"; ctx.beginPath(); ctx.ellipse(px + 32, y + 6, 22, 14, 0, 0, 7); ctx.fill(); }
    else { ctx.fillStyle = "#4cb85a"; ctx.fillRect(px + 30, y - 4, 4, 24); ctx.fillStyle = "#ff8fb8"; ctx.beginPath(); ctx.arc(px + 32, y - 8, 12, 0, 7); ctx.fill(); }
  }
  (function () {
    const W = 26, H = 40;
    const g = G(W, H, "#");
    rect(g, 1, 1, 24, 38, ".");
    rect(g, 2, 1, 23, 8, "=");
    put(g, 12, 2, "|"); put(g, 13, 2, "|"); put(g, 4, 3, "|"); put(g, 5, 3, "|");
    rect(g, 11, 9, 13, 15, "="); rect(g, 4, 15, 13, 17, "="); rect(g, 4, 17, 6, 25, "="); rect(g, 4, 25, 20, 27, "="); rect(g, 18, 27, 20, 39, "=");
    rect(g, 15, 10, 22, 14, '"'); rect(g, 8, 19, 14, 23, '"'); rect(g, 2, 29, 10, 35, '"'); rect(g, 12, 30, 16, 36, '"');
    for (const [x, y] of [[2, 11], [3, 12], [8, 12], [16, 19], [20, 21], [22, 30], [3, 37], [9, 38], [23, 36], [15, 24]]) put(g, x, y, ",");
    for (const [x, y] of [[2, 14], [8, 10], [21, 18], [22, 24], [10, 28], [23, 33], [2, 20], [16, 28]]) put(g, x, y, "#");
    put(g, 17, 37, "n");
    TB.MAPS.too_landing = {
      name: "Inkdrip Trail", tiles: strs(g), bw: true, grass: "#d8d8d8", grass2: "#c8c8c8", path: "#a8a8a8", tall: "#4a4a4a", wall: "#3a3a3a", battleBg: "grass", realm: "Toonvale",
      encounters: { rate: 0.13, table: [["Pupyote", 46, 48, 4], ["Spinnip", 46, 48, 4], ["Snackpup", 46, 48, 3], ["Squeakit", 47, 48, 1], ["Doodlet", 47, 48, 1]] },
      buildings: [],
      signs: [{ x: 17, y: 37, text: ["GIGGLESBURG, this way! (The arrow on the sign bounces. So does the sign.)"] }],
      warps: [{ x: 18, y: H - 1, to: "too_giggles", tx: 20, ty: 1, dir: "down" }, { x: 19, y: H - 1, to: "too_giggles", tx: 20, ty: 1, dir: "down" }, { x: 20, y: H - 1, to: "too_giggles", tx: 21, ty: 1, dir: "down" }],
      objects: [
        { x: 12, y: 2, draw: (px, py, t) => drawGate(px, py, t), use: () => TB.STORY.riftGate() }, { x: 13, y: 2, use: () => TB.STORY.riftGate() },
        { x: 4, y: 3, draw: (px, py, t) => drawInkwell(px, py, t), use: () => TB.TOO.inkwell() }, { x: 5, y: 3, use: () => TB.TOO.inkwell() },
        { x: 19, y: 4, draw: (px, py, t) => drawStand(px, py, t) },
        ...[[21, 12], [9, 21], [5, 33]].map(([x, y], i) => ({ x, y, cond: () => TB.flag("TOO_GAGS_ON") && !(S().tooGags || {})[i], draw: (px, py, t) => drawGag(px, py, t, i), use: () => TB.TOO.gag(i) })),
      ],
      npcs: [
        { id: "too_pete", x: 19, y: 5, look: L.projector, dir: "down", talk: async () => {
          await say("PROJECTIONIST PETE", "Intermission! Sit a spell. The reel's rewinding and so are your Echoes.");
          TB.healParty(); await say("(Your Echoes are fully rested!)");
          S().lastHeal = { map: "too_landing", x: 19, y: 6 };
        } },
        tr({ id: "id_vera", x: 12, y: 12, look: L.vaude, dir: "down", trainer: { id: "id_vera", name: "VAUDEVILLE KID VERA", sight: 3, team: () => [mon("Squeakit", 48), mon("Crooneal", 49)],
          intro: ["Hey, toots! Our peepers met! That means a song-and-dance... and a BATTLE!"], winLines: ["And scene! Take a bow, toots. You earned it."], prize: 900 } }),
        tr({ id: "id_hops", x: 9, y: 16, look: L.hobo, dir: "right", trainer: { id: "id_hops", name: "HOBO HOPS", sight: 3, team: () => [mon("Huffcub", 48), mon("Bobkit", 48), mon("Hoopeck", 49)],
          intro: ["Ridin' the rails since the talkies came in! Got a bindle, got a battle!"], winLines: ["Back to the boxcar. It's comfier than it looks."], prize: 900 } }),
        tr({ id: "id_percy", x: 6, y: 21, look: L.band, dir: "right", trainer: { id: "id_percy", name: "PIE-THROWER PERCY", sight: 3, team: () => [mon("Gobblurt", 48), mon("Snackbadge", 49), mon("Spinnip", 49)],
          intro: ["Banana cream, coconut or lemon? Doesn't matter. You're getting PIED!"], winLines: ["I'm out of pies. A pie-thrower with no pies is just a thrower."], prize: 920 } }),
        tr({ id: "id_sam", x: 15, y: 26, look: L.mime, dir: "left", trainer: { id: "id_sam", name: "SILENT SAM", sight: 3, team: () => [mon("Radigope", 49), mon("Tiptoenet", 49), mon("Shysaur", 50)],
          intro: ["(A title card pops up: 'SAM WOULD LIKE A BATTLE.')", "(Another card: 'PLEASE.')"], winLines: ["(Title card: 'WELL PLAYED.' Then, smaller: 'ouch.')"], prize: 960 } }),
      ],
      overlay: film,
      onEnter: async () => {
        TB.banner(TB.world.py < 9 * T ? "Inkspill Landing" : "Inkdrip Trail");
        if (!TB.flag("TOO_ARRIVED")) await TB.TOO.m01();
      },
    };
  })();

  // ======================================================================
  //  GIGGLESBURG (ten buildings)
  // ======================================================================
  const GB = {
    inn: { x: 3, y: 3, w: 5, h: 4, roof: "#4a4a4a", wall: "#f4f4f4", label: "Healing Inn" },
    shop: { x: 9, y: 3, w: 5, h: 4, roof: "#3c8ef0", wall: "#f0f6ff", label: "Ink Shop" },
    gag: { x: 15, y: 3, w: 4, h: 4, roof: "#d8343a", wall: "#fff4e8", label: "Gag Shop" },
    hall: { x: 23, y: 1, w: 7, h: 7, roof: "#6a5a4a", wall: "#e8e0d0", label: "Town Hall" },
    band: { x: 32, y: 2, w: 6, h: 6, roof: "#f4f4f4", wall: "#d8343a", label: "The Bandstand" },
    nana: { x: 3, y: 18, w: 5, h: 4, roof: "#8a7a6a", wall: "#f4ecdc", label: "Nana Nib's" },
    milk: { x: 9, y: 18, w: 5, h: 4, roof: "#ffffff", wall: "#3c8ef0", label: "Milk Depot" },
    news: { x: 16, y: 19, w: 4, h: 3, roof: "#2a2a2a", wall: "#e8e8e8", label: "Newsreel" },
    crank: { x: 22, y: 18, w: 5, h: 4, roof: "#5a5a5a", wall: "#d8d0c0", label: "Crank's Porch" },
    fire: { x: 29, y: 17, w: 7, h: 5, roof: "#d8343a", wall: "#f4e8e8", label: "Firehouse" },
  };
  function drawBalloon(px, py, t) {
    const y = py - 40 + Math.sin(t * 2) * 8;
    ctx.strokeStyle = "#2a2a2a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px + 32, y + 26); ctx.lineTo(px + 34, py + 30); ctx.stroke();
    ctx.fillStyle = "#d8343a"; ctx.beginPath(); ctx.ellipse(px + 32, y, 18, 24, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#ff8f8f"; ctx.beginPath(); ctx.ellipse(px + 32, y + 2, 9, 12, 0, 0, 7); ctx.fill(); // the balloon-of-a-balloon
  }
  function drawDesk(px, py) { TB.rr(px + 4, py + 18, 56, 36, 6, "#c8b898", "#2a2a2a", 3); ctx.fillStyle = "#f4f4f4"; ctx.fillRect(px + 14, py + 22, 34, 20); }
  (function () {
    const W = 40, H = 32;
    const g = G(W, H, "x");
    rect(g, 1, 1, W - 2, H - 2, "=");
    put(g, 20, 0, "="); put(g, 21, 0, "=");
    put(g, W - 1, 15, "="); put(g, W - 1, 16, "=");
    put(g, 24, 13, "q"); put(g, 25, 13, "|");
    [[13, 10], [29, 10], [13, 16], [29, 16], [8, 25], [32, 25]].forEach(([x, y]) => put(g, x, y, "L"));
    rect(g, 2, 26, 4, 29, "#"); rect(g, 35, 26, 37, 29, "#"); rect(g, 14, 26, 26, 29, ",");
    put(g, 18, 9, "n");
    TB.MAPS.too_giggles = {
      name: "Gigglesburg", tiles: strs(g), paved: true, bw: true, grass: "#d0d0d0", grass2: "#c0c0c0", path: "#e0dcd4", tall: "#4a4a4a", wall: "#6a5a4a", battleBg: "grass", realm: "Toonvale",
      buildings: [door(GB.inn, "tg_inn"), door(GB.shop, "tg_shop"), door(GB.gag, "tg_gag"), door(GB.hall, "tg_hall", { x: 7, y: 8 }), door(GB.band, "tg_band", { x: 7, y: 10 }),
        door(GB.nana, "tg_nana"), door(GB.milk, "tg_milk"), door(GB.news, "tg_news"), door(GB.crank, "tg_crank"), door(GB.fire, "tg_fire", { x: 6, y: 8 })],
      signs: [{ x: 18, y: 9, text: ["GIGGLESBURG. Population: everybody who laughs. (Somebody has crossed out 'laughs' and written 'used to'.)", "EAST: Whistle Lane. NORTH: the Inkdrip Trail to Inkspill Landing."] }],
      warps: [
        { x: 20, y: 0, to: "too_landing", tx: 19, ty: 38, dir: "up" }, { x: 21, y: 0, to: "too_landing", tx: 20, ty: 38, dir: "up" },
        { x: W - 1, y: 15, to: "too_whistle", tx: 1, ty: 8, dir: "right", cond: () => TB.flag("TOO_M01_TOWN"), blockedText: ["PIP NEWSREEL: Hold yer horses! The Mayor's got a situation!"] },
        { x: W - 1, y: 16, to: "too_whistle", tx: 1, ty: 9, dir: "right", cond: () => TB.flag("TOO_M01_TOWN"), blockedText: ["PIP NEWSREEL: Hold yer horses! The Mayor's got a situation!"] },
      ],
      objects: [
        { x: 25, y: 13, draw: (px, py) => drawDesk(px, py), use: async () => { await say("An old animation desk by the fountain, covered in pencil shavings. A note: 'Back at my cottage, sweetie. — Nana Nib'"); } },
        ...[[2, 26], [24, 13], [36, 26]].map(([x, y], i) => ({ x, y, cond: () => TB.flag("TOO_BALLOON_ON") && (S().tooBalloon || 0) === i, draw: (px, py, t) => drawBalloon(px, py, t), use: () => TB.TOO.balloon(i) })),
      ],
      npcs: [
        { id: "tg_pip", x: 19, y: 11, look: L.pip, dir: "down", cond: () => TB.flag("TOO_M01_TOWN"), talk: () => TB.TOO.pip() },
        { id: "tg_mayor_out", x: 26, y: 9, look: L.mayor, dir: "down", cond: () => TB.flag("TOO_M01_TOWN") && !TB.flag("TOO_LAUGHTRACK"), talk: async () => { await say("MAYOR GIGGLESWORTH", TB.flag("TOO_M02_ON") ? "Whistle Lane, pal! East of town! Get that reel back!" : "Go see Gertie at the Gag Shop! She'll fix ya up with some tricks!"); } },
        tr({ id: "tg_timmy", x: 12, y: 13, look: L.toonkid, dir: "right", trainer: { id: "tg_timmy", name: "TINY TIMMY TOOT", sight: 2, team: () => [mon("Luckleveret", 49), mon("Quokkit", 50)],
          intro: ["I'm Tiny Timmy Toot! I toot my horn! TOOT! Now we battle!"], winLines: ["Aw, toot. Hey... have ya seen my balloon?"], prize: 800 } }),
        tr({ id: "tg_greta", x: 30, y: 13, look: L.toonlady, dir: "left", trainer: { id: "tg_greta", name: "GOSSIP GRETA", sight: 3, team: () => [mon("Satchkit", 49), mon("Draftgolin", 50), mon("Tiptoenet", 50)],
          intro: ["Ooh, did ya hear? A stranger in town! That's you! Now everybody'll hear I battled ya!"], winLines: ["Don't tell anybody I lost. ...I'll tell everybody myself."], prize: 900 } }),
        tr({ id: "tg_tess", x: 15, y: 24, look: L.vaude, dir: "up", trainer: { id: "tg_tess", name: "TIP-GIVER TESS", sight: 3, team: () => [mon("Hutchling", 50), mon("Browkit", 50)],
          intro: ["Tip: never battle Tess! ...Too late! Tip number two: you're about to lose!"], winLines: ["Tip number three: Tess gives bad tips."], prize: 900, after: ["Real tip: Flyers and swimmers dodge a Banana Peel. An anvil gets everybody."] } }),
        { id: "tg_folk1", x: 8, y: 12, look: L.hobo, dir: "down", talk: async () => { await say("TOWNSFOLK", TB.flag("TOO_LAUGHTRACK") ? "HA HA HA! Sorry! The Laugh Track's back and I can't stop! HA!" : "...Hm. I used to know a joke. Something about a duck. It's gone."); } },
        { id: "tg_folk2", x: 34, y: 24, look: L.toonlady, dir: "up", talk: async () => { await say("TOWNSFOLK", TB.flag("TOO_LAUGHTRACK") ? "My pie flew out the window all by itself! Best day of my life!" : "See that pie on the sill? Nobody's thrown it in a week. It's just sitting there. Being a pie."); } },
      ],
      overlay: film,
      onEnter: async () => {
        TB.banner("Gigglesburg");
        if (TB.flag("TOO_ARRIVED") && !TB.flag("TOO_M01_TOWN")) await TB.TOO.m01town();
      },
    };
  })();
  const gx = (b) => out(b, "too_giggles");
  const bwRoom = (id, o) => { const m = room(id, o); m.bw = true; m.overlay = m.overlay || film; return m; };
  inn("tg_inn", "Gigglesburg Healing Inn", L.nurse, "NURSE BELLE", ["Ding-ding! Nurse Belle's on the job! A bump, a bonk and a BOING, and you're good as new."], gx(GB.inn), "inn");
  TB.MAPS.tg_inn.bw = true; TB.MAPS.tg_inn.overlay = film;
  inn("tg_shop", "Gigglesburg Ink Shop", L.shop, "HANK", ["Toon Ink! Wobbly, bouncy, sticks to cartoons like glue. Well, like rubber cement."], gx(GB.shop), "shop", ["toonink", "plainink", "moojuice", "creampie", "tonic"]);
  TB.MAPS.tg_shop.bw = true; TB.MAPS.tg_shop.overlay = film;
  bwRoom("tg_gag", { name: "Gertie's Gag Shop", exit: gx(GB.gag), floor: "#f4e8d8", carpet: "#d8343a",
    build: (g) => { rect(g, 1, 1, 3, 1, "K"); rect(g, 7, 1, 9, 1, "K"); rect(g, 2, 3, 8, 3, "T"); put(g, 5, 3, "F"); },
    extra: { npcs: [{ id: "gertie", x: 5, y: 2, look: L.gertie, dir: "down", talk: () => TB.TOO.gertie() }],
      onEnter: async () => { if (TB.flag("TOO_M01_TOWN") && !TB.flag("TOO_M02_ON")) await TB.TOO.m02shop(); } } });
  bwRoom("tg_hall", { name: "Gigglesburg Town Hall", w: 15, h: 10, exit: gx(GB.hall), floor: "#e8e0d0", carpet: "#5a4a3a",
    build: (g) => { rect(g, 5, 1, 9, 1, "|"); rect(g, 1, 1, 2, 1, "K"); rect(g, 12, 1, 13, 1, "K"); rect(g, 3, 4, 5, 4, "T"); rect(g, 9, 4, 11, 4, "T"); },
    extra: {
      npcs: [{ id: "tg_spindle", x: 7, y: 3, look: L.projector, dir: "down", talk: () => TB.TOO.spindle() }],
      objects: [{ x: 7, y: 1, draw: (px, py, t) => {
        ctx.fillStyle = "#c8a040"; ctx.beginPath(); ctx.moveTo(px - 30, py - 30); ctx.lineTo(px + 94, py - 30); ctx.lineTo(px + 40, py + 30); ctx.lineTo(px + 24, py + 30); ctx.fill();
        TB.rr(px + 4, py + 24, 56, 34, 6, "#6a4a2a", "#2a2a2a", 3);
        if (TB.flag("TOO_LAUGHTRACK") && Math.floor(t * 2) % 2) TB.text("HA HA HA!", px + 32, py - 60, 22, "#2a2a2a", "center", 900);
      }, use: async () => { await say(TB.flag("TOO_LAUGHTRACK") ? "The Laugh Track gramophone. Every hour it plays the whole town's laughter. HA HA HA!" : "A huge gramophone. The reel spindle is empty."); } }],
    } });
  bwRoom("tg_nana", { name: "Nana Nib's Cottage", exit: gx(GB.nana), floor: "#f4ecdc", carpet: "#8a7a6a",
    build: (g) => { rect(g, 1, 1, 3, 1, "K"); put(g, 8, 1, "B"); put(g, 9, 1, "B"); rect(g, 4, 3, 6, 3, "T"); },
    extra: { npcs: [{ id: "nana", x: 5, y: 2, look: L.nana, dir: "down", talk: () => TB.TOO.nana() }] } });
  bwRoom("tg_milk", { name: "Milk Depot", exit: gx(GB.milk), floor: "#f0f4f8", carpet: "#3c8ef0",
    build: (g) => { rect(g, 1, 1, 9, 1, "K"); rect(g, 2, 3, 3, 3, "T"); rect(g, 7, 3, 8, 3, "T"); },
    extra: {
      npcs: [{ id: "milkman", x: 5, y: 2, look: L.milkman, dir: "down", talk: () => TB.TOO.milkman() }],
      objects: [{ x: 9, y: 3, cond: () => TB.flag("TOO_CRANK_ON") && !(S().tooCrank || {})[1], draw: (px, py, t) => { ctx.fillStyle = "#8a8a8a"; ctx.fillRect(px + 24, py + 20, 16, 30); ctx.fillRect(px + 16, py + 18, 32, 6); }, use: () => TB.TOO.crankPart(1) }],
    } });
  bwRoom("tg_news", { name: "Newsreel Office", w: 9, h: 7, exit: gx(GB.news), floor: "#e8e8e8", carpet: "#2a2a2a",
    build: (g) => { rect(g, 1, 1, 7, 1, "K"); rect(g, 2, 3, 6, 3, "T"); put(g, 4, 3, "F"); },
    extra: { npcs: [{ id: "tg_editor", x: 4, y: 2, look: L.projector, dir: "down", talk: async () => {
      await say("EDITOR FLICKER", "The Newsreel! We show the news before every picture. Pip's our star reporter. He's our only reporter. He's also eleven.");
      await say("EDITOR FLICKER", TB.flag("TOO_SEAL_1") ? "Tonight's reel: 'NEW ECHOWEAVER WINS GIGGLE SEAL!' I filmed it from a tree." : "Somebody's been blacking out our headlines with a big black bar. Bad for business. Bad for jokes.");
    } }] } });
  bwRoom("tg_crank", { name: "Old Man Crank's Porch House", exit: gx(GB.crank), floor: "#d8d0c0", carpet: "#5a5a5a",
    build: (g) => { rect(g, 1, 1, 2, 1, "K"); put(g, 9, 1, "B"); rect(g, 4, 4, 6, 4, "T"); },
    extra: { npcs: [Object.assign(tr({ id: "tg_crank", x: 5, y: 2, look: L.crank, dir: "down", trainer: { id: "tg_crank", name: "OLD MAN CRANK", sight: 0, team: () => [mon("Glumrus", 49), mon("Cavedillo", 50), mon("Shysaur", 50)],
      intro: ["Get offa my porch! ...Fine. One battle. Then get offa my porch!"], winLines: ["Hmph. Not bad. For a whippersnapper. Now get offa my porch."], prize: 1000 } }), { talk: () => TB.TOO.crank() })] } });
  bwRoom("tg_fire", { name: "Gigglesburg Firehouse", w: 13, h: 10, exit: gx(GB.fire), floor: "#e8d8d8", carpet: "#d8343a",
    build: (g) => { rect(g, 2, 2, 5, 3, "T"); rect(g, 8, 2, 11, 3, "T"); rect(g, 1, 6, 2, 6, "K"); },
    extra: {
      npcs: [{ id: "tg_smokey", x: 6, y: 5, look: L.fireman, dir: "down", talk: () => TB.TOO.smokey() }],
      objects: [{ x: 11, y: 6, cond: () => TB.flag("TOO_CRANK_ON") && !(S().tooCrank || {})[0], draw: (px, py, t) => { ctx.fillStyle = "#8a8a8a"; ctx.beginPath(); ctx.arc(px + 32, py + 36, 16, 0, 7); ctx.fill(); ctx.fillStyle = "#4a4a4a"; ctx.beginPath(); ctx.arc(px + 32, py + 36, 6, 0, 7); ctx.fill(); }, use: () => TB.TOO.crankPart(0) }],
    } });

  // ---------- the Bandstand: the gauntlet and Mayor Gigglesworth ----------
  const TRAIL = ["id_vera", "id_hops", "id_percy", "id_sam"], WHISTLE = ["wl_trudy", "wl_benny", "wl_uma", "wl_lefty"], TOWN = ["tg_timmy", "tg_greta", "tg_tess", "tg_crank"];
  const BAND = ["bs_toots", "bs_bellows", "bs_bob"];
  bwRoom("tg_band", { name: "The Bandstand", w: 15, h: 12, exit: gx(GB.band), floor: "#f4f4f4", floor2: "#e0e0e0", wall: "#d8343a", carpet: "#2a2a2a",
    build: (g) => { for (const y of [7, 5, 3]) { rect(g, 1, y, 13, y, "W"); put(g, 7, y, "c"); } rect(g, 7, 8, 7, 10, "c"); put(g, 7, 2, "c"); put(g, 7, 4, "c"); put(g, 7, 6, "c"); },
    extra: {
      npcs: [
        { id: "bs_usher", x: 7, y: 7, look: L.band, dir: "down", cond: () => !TB.TOO.mayorReady() && !TB.flag("TOO_SEAL_1"), talk: () => TB.TOO.usher() },
        blocker({ id: "bs_toots", x: 7, y: 7, look: L.band, dir: "down", cond: () => TB.TOO.mayorReady() || TB.flag("TOO_SEAL_1"), trainer: { id: "bs_toots", name: "TUBA PLAYER TOOTS", sight: 2, team: () => [mon("Gobblurt", 50), mon("Crooneal", 51)],
          intro: ["OOM-PAH! OOM-PAH! That's tuba for 'battle me'!"], winLines: ["oom... pah. (That's tuba for 'ouch'.)"], prize: 900, after: ["Chief Bellows is next. He's LOUD. Bring earmuffs."] } }, -1, -1),
        blocker({ id: "bs_bellows", x: 7, y: 5, look: L.fireman, dir: "down", cond: () => TB.TOO.mayorReady() || TB.flag("TOO_SEAL_1"), trainer: { id: "bs_bellows", name: "FIRE CHIEF BELLOWS", sight: 2, team: () => [mon("Huffcub", 51), mon("Glumrus", 51), mon("Bravotter", 51)],
          intro: ["FIRE DRILL! I MEAN BATTLE DRILL! I ONLY HAVE ONE VOLUME!"], winLines: ["THAT WAS A GOOD BATTLE! I'M SAYING IT NICELY! THIS IS NICELY!"], prize: 950, after: ["BANDLEADER BOB IS LAST! HE CONDUCTS WITH A CARROT!"] } }, -1, -1),
        blocker({ id: "bs_bob", x: 7, y: 3, look: L.band, dir: "down", cond: () => TB.TOO.mayorReady() || TB.flag("TOO_SEAL_1"), trainer: { id: "bs_bob", name: "BANDLEADER BOB", sight: 2, team: () => [mon("Crooneal", 51), mon("Earpotto", 51), mon("Squeakit", 52)],
          intro: ["A one, and a two, and a one-two-three-BATTLE!"], winLines: ["The band plays on! For you! Go on up. The Mayor's warming up his jokes."], prize: 1000, after: ["The Mayor's up top. Laugh at his jokes. Even the old ones. ESPECIALLY the old ones."] } }, -1, -1),
        { id: "mayor", x: 7, y: 1, look: L.mayor, dir: "down", cond: () => TB.flag("TOO_LAUGHTRACK"), talk: () => TB.TOO.mayor() },
      ],
      onEnter: async () => { TB.banner("The Bandstand"); },
    } });

  // ======================================================================
  //  WHISTLE LANE (route east of Gigglesburg)
  // ======================================================================
  function drawHedge(px, py, t) {
    ctx.fillStyle = "#3a3a3a"; ctx.beginPath(); ctx.arc(px + 32, py + 30 + Math.sin(t * 3) * 2, 30, 0, 7); ctx.fill();
    ctx.fillStyle = "#6a6a6a"; ctx.beginPath(); ctx.arc(px + 24, py + 22, 14, 0, 7); ctx.fill();
    ctx.fillStyle = "#f4f4f4"; ctx.fillRect(px + 22, py + 26, 6, 6); ctx.fillRect(px + 38, py + 26, 6, 6); // it has eyes. It's a cartoon.
  }
  (function () {
    const W = 40, H = 20;
    const g = G(W, H, "#");
    rect(g, 1, 1, 38, 18, ".");
    rect(g, 0, 8, 39, 9, "=");
    rect(g, 4, 2, 9, 6, '"'); rect(g, 14, 11, 22, 16, '"'); rect(g, 25, 2, 31, 6, '"'); rect(g, 28, 12, 34, 16, '"');
    for (const [x, y] of [[2, 3], [12, 4], [20, 3], [23, 15], [11, 15], [36, 3], [37, 15], [3, 15]]) put(g, x, y, "#");
    for (const [x, y] of [[12, 2], [17, 5], [33, 8 - 7], [6, 13], [26, 10]]) put(g, x, y, ",");
    for (let y = 1; y <= 18; y++) if (y !== 8 && y !== 9) put(g, 36, y, "#");
    put(g, 3, 7, "n");
    TB.MAPS.too_whistle = {
      name: "Whistle Lane", tiles: strs(g), bw: true, grass: "#d0d0d0", grass2: "#c0c0c0", path: "#a8a8a8", tall: "#4a4a4a", wall: "#3a3a3a", battleBg: "grass", realm: "Toonvale",
      encounters: { rate: 0.13, table: [["Pupyote", 47, 49, 4], ["Spinnip", 47, 49, 3], ["Antlerret", 47, 49, 3], ["Hoopeck", 47, 49, 3], ["Capshrew", 47, 49, 2], ["Bobkit", 48, 49, 2]] },
      buildings: [],
      signs: [{ x: 3, y: 7, text: ["WHISTLE LANE. The trees here dance. Please don't step on their roots. They're ticklish."] }],
      warps: [
        { x: 0, y: 8, to: "too_giggles", tx: 38, ty: 15, dir: "left" }, { x: 0, y: 9, to: "too_giggles", tx: 38, ty: 16, dir: "left" },
        { x: W - 1, y: 8, to: "too_tech", tx: 1, ty: 10, dir: "right", cond: () => !!TB.MAPS.too_tech, blockedText: ["(The road goes on toward a splash of color on the horizon. It isn't open yet.)"] },
        { x: W - 1, y: 9, to: "too_tech", tx: 1, ty: 11, dir: "right", cond: () => !!TB.MAPS.too_tech, blockedText: ["(The road goes on toward a splash of color on the horizon. It isn't open yet.)"] },
      ],
      objects: [{ x: 30, y: 4, cond: () => TB.flag("TOO_CRANK_ON") && !(S().tooCrank || {})[2], draw: (px, py, t) => { ctx.fillStyle = "#8a8a8a"; ctx.fillRect(px + 14, py + 30, 36, 8); ctx.fillRect(px + 44, py + 18, 8, 20); }, use: () => TB.TOO.crankPart(2) }],
      npcs: [
        ...[8, 9].map((y) => ({ id: "wl_hedge" + y, x: 36, y, look: {}, dir: "down", cond: () => !TB.flag("TOO_SEAL_1"), drawFn: (px, py, t) => drawHedge(px, py, t),
          talk: async () => { await say("(A cartoon hedge, round and bouncy. It blinks at you. It needs a good snip: the Giggle Seal lets your Echoes use Cut here.)"); } })),
        tr({ id: "wl_trudy", x: 7, y: 7, look: L.toonlady, dir: "down", trainer: { id: "wl_trudy", name: "TREE HUGGER TRUDY", sight: 3, team: () => [mon("Antlerret", 50), mon("Stringecko", 51)],
          intro: ["These trees dance, ya know! Every one has a name! That one's Gerald!"], winLines: ["Gerald saw that. Gerald is disappointed in me."], prize: 900 } }),
        tr({ id: "wl_benny", x: 16, y: 10, look: L.band, dir: "up", trainer: { id: "wl_benny", name: "BUGLE BOY BENNY", sight: 3, team: () => [mon("Gobblurt", 50), mon("Crooneal", 51)],
          intro: ["TA-TA-TAAA! That's the charge! Here I come!"], winLines: ["ta... ta... taa. (That's the retreat.)"], prize: 900 } }),
        tr({ id: "wl_uma", x: 24, y: 7, look: L.vaude, dir: "down", trainer: { id: "wl_uma", name: "UNICYCLIST UMA", sight: 3, team: () => [mon("Spinnip", 50), mon("Hutchling", 50), mon("Quokkit", 51)],
          intro: ["One wheel, no brakes, all battle!"], winLines: ["And THAT'S why unicycles don't have seatbelts."], prize: 940 } }),
        tr({ id: "wl_lefty", x: 32, y: 10, look: L.lumber, dir: "up", trainer: { id: "wl_lefty", name: "LUMBERJACK LEFTY", sight: 3, team: () => [mon("Hoopeck", 51), mon("Cavedillo", 51), mon("Bogling", 52)],
          intro: ["TIMBERRR! ...Oh, these trees dance away when ya swing. So I battle instead."], winLines: ["Timber. That's me. I'm the timber."], prize: 960 } }),
      ],
      triggers: [{ x: 18, y: 8, w: 1, h: 2, cond: () => TB.flag("TOO_M02_ON") && !TB.flag("TOO_LAUGHTRACK"), run: () => TB.TOO.m02lane() }],
      overlay: film,
      onEnter: async () => { TB.banner("Whistle Lane"); },
    };
  })();

  // ======================================================================
  //  the story: TOO-M01, M02, errands, the Mayor
  // ======================================================================
  const pip = (t) => say("PIP NEWSREEL", t);
  TB.TOO = {
    async m01() {
      TB.setFlag("TOO_ARRIVED");
      S().lastHeal = { map: "too_landing", x: 19, y: 6 };
      await TB.moment("SP-TOO-01");
      await say("(The screen fades in like an old film: a crackle, a flickering countdown. 3... 2... 1...)");
      TB.moment(null);
      await say("(Everything is black and white. A huge inkwell lies on its side. The path is a puddle of spilled ink. A tinny piano plays, and the trees sway to it. One tree waves.)");
      await say("TREE", "Howdy-do!");
      await say("{PLAYER}", "...!");
      await say("TREE", "Don't mind me, pal. I'm just background!");
      await say("(A round, bouncy kid in a cap and suspenders skids in on the ink. ZWEEEP!)");
      await pip("Extra! Extra! Read all about it! A stranger's come to Toonvale!");
      await pip("Name's Pip Newsreel, ace reporter. Mostly I just yell 'Extra!'");
      if (S().flags.FIRST_REALM === "Toonvale") {
        await pip("Hey, is that a Gigglesburg Echo? Welcome home, little fella!");
        await say("({STARTER} does a happy hop. The film crackles. For one frame, {STARTER} goes in color.)");
        await colorFlash();
        await pip("Whoa! Did ya see that? Pal, I think you two are gonna be a real picture!");
      } else {
        await pip("And who's this? {STARTER}? Ooh, you're from out of town! Ya look so... SOLID!");
        await say("(The film crackles. For one frame, {STARTER} flashes into full color.)");
        await colorFlash();
        await pip("Tip from a pro: here, you can't get hurt by gags. You just go BOING and bounce back.");
        await pip("Lately, though, the gags've been fallin' flat. And I don't mean pancake-flat.");
      }
      await say("(Pip pulls out a newspaper. The headline has a thick black bar across it.)");
      await pip("See? Somebody's been redactin' my headlines! That's my best stuff!");
      await pip("C'mon, Gigglesburg's down the Inkdrip Trail. The Mayor'll wanna shake your hand! Careful, though. His hand buzzer packs a wallop.");
      await pip("Oh, and Projectionist Pete runs the ticket stand. Sit with him and your Echoes get a rest. Intermission!");
      TB.save();
    },
    async m01town() {
      TB.setFlag("TOO_M01_TOWN");
      await say("(Round houses, a bandstand, a giant gramophone horn on top of Town Hall. Townsfolk stand around with blank faces. Nobody is laughing. A pie sits on a sill, un-thrown.)");
      await pip("Something's wrong. The Laugh Track's stopped playin'! That big horn plays the town's laughs every hour. It's our heartbeat!");
      await say("(A tall, round man in a top hat and sash runs out of Town Hall, waving his arms.)");
      await say("MAYOR GIGGLESWORTH", "Disaster! Calamity! Catastrophe! And other big words!");
      await say("MAYOR GIGGLESWORTH", "The Laugh Track reel has been STOLEN! Har-har-HOO... oh. I can't even laugh.");
      await say("MAYOR GIGGLESWORTH", "Say, who's this? An Echoweaver? Oh boy, oh boy, oh boy!");
      await say("(The Mayor grabs your hand. BZZZT! A hand buzzer. Nobody laughs. The Mayor sighs.)");
      await say("MAYOR GIGGLESWORTH", "See? Not even a chuckle. This town's in a real pickle. And not the funny kind of pickle. The sad, soggy kind.");
      await TB.moment("SP-TOO-02");
      await say("(Up on the Town Hall roof, two figures in grey hoodies wrestle a film reel.)");
      TB.moment(null);
      await say("REDACTOR GRUNT", "Uh... you didn't see us. We're redacted.");
      await say("REDACTOR GRUNT 2", "Dude. They can totally see us. We're on a roof.");
      await say("(A third figure steps out of the horn's shadow. Grey uniform, black ink smeared all over it. No smile. Not a frown either. Just a flat line, like someone drew it with a ruler.)");
      await say("ADMIN SMUDGE", "Gigglesburg. Population: annoying.");
      await say("ADMIN SMUDGE", "I am Admin Smudge of the Redactors. This Realm is far too loud. Every joke, every gag, every 'har-har-hoo.' I'm collecting them all.");
      await say("ADMIN SMUDGE", "And then I'll file them under 'Never Again.'");
      await say("MAYOR GIGGLESWORTH", "You can't take a town's laughter! That's... that's just not funny!");
      await say("ADMIN SMUDGE", "Correct. Nothing is.");
      await say("(Smudge snaps his fingers. The grunts hop into a painted hole on the wall and vanish. FWOOMP! Smudge looks right at the 'camera.' A flat stare. Then he's gone too.)");
      await pip("Did that guy just look at the audience? Only WE do that!");
      await say("MAYOR GIGGLESWORTH", "Echoweaver! Would ya, could ya, PLEASE get our Laugh Track back?");
      const c = await choose(["Leave it to me!", "What's in it for me?"]);
      await say("MAYOR GIGGLESWORTH", c === 0 ? "Hot diggity! Now THAT'S a hero's line!" : "A key to the city! It's a rubber key. It squeaks. (squeak)");
      await say("MAYOR GIGGLESWORTH", "They ran off toward Whistle Lane. But those grunts are quick on their feet... You'll need a few tricks up your sleeve. Go see Gertie at the Gag Shop!");
      TB.give("toonink", 5);
      await notice("The Mayor hands you a bundle of ink bottles shaped like smiling faces. Got 5 Toon Inks!");
      TB.save();
    },
    async m02shop() {
      TB.setFlag("TOO_M02_ON");
      await say("(Shelves of rubber chickens, whoopee cushions, springs and boxing gloves on sticks. A short, round lady in overalls pops up from behind the counter on a spring. BOI-OI-OING!)");
      await say("GAGSMITH GERTIE", "Welcome to the Gag Shop! Gertie's the name, gags are the game! Whaddaya need, sugar? Squirting flower? Joy buzzer? Can of snakes?");
      await say("GAGSMITH GERTIE", "...Oh. The Mayor sent ya. About the Laugh Track. Yeah. Bad business.");
      await say("GAGSMITH GERTIE", "Here's the thing about Toonvale, kid. Our Echoes RUN. You can't just walk up to a cartoon. Cartoons are FAST. ZIP! Gone!");
      await say("GAGSMITH GERTIE", "And those grunts? They grabbed a Pupyote to carry the reel. It's halfway to Tuesday. So you need to catch 'em the Toonvale way. It's called... THE CHASE!");
      await say("(A drumroll from nowhere. Gertie glares off-screen.)");
      await say("GAGSMITH GERTIE", "Thanks, Eddie. (Off-screen: 'You're welcome!')");
      await say("GAGSMITH GERTIE", "Rule one: some Toon Echoes take off runnin' when they see ya. A dust cloud with zoom lines? That's a runner.");
      await say("GAGSMITH GERTIE", "Rule two: ya can't outrun 'em. Ya gotta OUT-GAG 'em! Rule three: once they're stopped, they're dizzy. Seein' stars! A dizzy Echo is way easier to Inscribe.");
      await say("GAGSMITH GERTIE", "The Banana Peel! Works on anything runnin' on the ground. Not on flyers or swimmers, though.");
      await say("GAGSMITH GERTIE", "The Painted Tunnel! The runner dives in and gets stuck in the picture. The Giant Magnet! Pulls in Metal Echoes, and anybody with coins in their pockets.");
      await say("GAGSMITH GERTIE", "And the big one. The Falling Anvil. Stops anything. But ya gotta time it: when the shadow's about as big as the runner, BONK!");
      const c = await choose(["Are you SURE nobody gets hurt?", "Can I drop one on you?"]);
      await say("GAGSMITH GERTIE", c === 0 ? "Sugar, I've been anviled forty times. Look at me! I'm gorgeous!" : "Ha! Everybody asks. Nope. Professional courtesy.");
      TB.give("bananapeel", 3); TB.give("painttunnel", 1); TB.give("giantmagnet", 1); TB.give("anvil", 1);
      await notice("Got 3 Banana Peels, a Painted Tunnel, a Giant Magnet and a Falling Anvil!");
      await say("GAGSMITH GERTIE", "Starter kit, on the house. More's on the shelf when ya need it. And hey. Get our laughs back. A town without laughs is just... a town.");
      TB.save();
    },
    async m02lane() {
      if (TB.flag("TOO_LAUGHTRACK")) return;
      await TB.moment("SP-TOO-03");
      await say("(The black-and-white trees bounce in rhythm. Far ahead, a dust cloud: zoom lines! A scrawny coyote pup with a bandaged nose is running, a film reel tied to its back.)");
      TB.moment(null);
      await say("REDACTOR GRUNT", "Run, little dog! Run like the wind! The boss wants that reel!");
      if (!TB.flag("TOO_M02_RUNNER")) {
        await say("(A runner! Pick a gag from your bag and use it in its path.)");
        const pup = raw("Pupyote", 47);
        if (!GAGS.some((gg) => S().bag[gg] > 0)) TB.give("bananapeel", 1);
        let stopped = await TB.TOO_CHASE(pup, true);
        while (!stopped) {
          await say("(The Pupyote skids to a stop down the lane and sticks out its tongue. It wants to be chased. Try again!)");
          if (!GAGS.some((gg) => S().bag[gg] > 0)) { TB.give("bananapeel", 1); await notice("Gertie tosses you a spare Banana Peel from down the lane. 'Catch, sugar!'"); }
          stopped = await TB.TOO_CHASE(pup, true);
        }
        S().tooChases = (S().tooChases || 0) + 1;
        TB.setFlag("TOO_CHASE_TAUGHT");
        await say("(It's dizzy! Weaken it and use Ink. Or just win to get the reel back.)");
        const r = await TB.battle({ wild: pup, bg: "grass", dizzy: true });
        if (r === "lose") { await TB.whiteout(); return; }
        await say("(The Pupyote shakes itself and drops the reel.)");
        if (r === "caught") await pip("Extra! Extra! New Echoweaver nabs speedy pup!");
        else await say("(The Pupyote holds up a sign: 'THANKS.' Then it zooms off, waving.)");
        TB.setFlag("TOO_M02_RUNNER");
      }
      await say("(The two grunts come running back for the reel.)");
      await say("REDACTOR GRUNT", "Hey! That's our stolen property! We stole it fair and square!");
      await say("REDACTOR GRUNT 2", "That's not how stealing works, Doug.");
      if (!TB.flag("TOO_M02_G1")) {
        const team = [mon("Duckat", 48), mon("Spinnip", 49)];
        const r = await TB.battle({ bg: "grass", trainer: { name: "REDACTOR GRUNT DOUG", look: L.grunt, team, winLines: ["Aw, nuts. The boss is gonna give me his flat look. It's the worst look."], prize: 900 } });
        if (r !== "win") { if (r === "lose") await K.lose("too_doug", team, "Doug"); return; }
        TB.setFlag("TOO_M02_G1");
      }
      const team2 = [mon("Pupyote", 49), mon("Squeakit", 49)];
      const r2 = await TB.battle({ bg: "grass", trainer: { name: "REDACTOR GRUNT 2", look: L.grunt, team: team2, winLines: ["Okay, okay. Here's a secret: Smudge isn't mean. He's just... never laughed.", "Not once. Not even at a whoopee cushion. Gives me the creeps."], prize: 900 } });
      if (r2 !== "win") { if (r2 === "lose") await K.lose("too_g2", team2, "the grunt"); return; }
      await say("(The grunts run off. They try to dive into a painted hole. It's a real wall. CLONK.)");
      await say("REDACTOR GRUNT DOUG", "...Ow. Okay, that one was kinda funny.");
      await fadeTo("too_giggles", 26, 9, "up");
      await TB.moment("SP-TOO-04", "flash");
      await say("(The Mayor threads the reel into the giant gramophone. A crackle. Then the horn plays a huge, warm wave of laughter. HA HA HA HA!)");
      await say("(The townsfolk crack up. Pies fly. Hats spin. The trees laugh. Even the ground giggles.)");
      TB.moment(null);
      TB.setFlag("TOO_LAUGHTRACK");
      await say("MAYOR GIGGLESWORTH", "HAR-HAR-HOO! There it is! The old har-har-hoo! I'm back, baby!");
      await say("MAYOR GIGGLESWORTH", "You saved Gigglesburg's funny bone, pal! And mine! Now. As Mayor, I've also got a teensy other job...");
      await say("MAYOR GIGGLESWORTH", "I'm the Chapter Master! Come see me at the Bandstand when you're ready! Oh, but don't come empty-handed. Show me this town's got its spark back. My band will tell ya what I mean.");
      await pip("Extra! Extra! Laughs return to Gigglesburg! Hey, this one's a real headline!");
      await say("(Gertie's Gag Shop now sells gags: Banana Peel 100, Painted Tunnel 300, Giant Magnet 400, Falling Anvil 600.)");
      TB.save();
    },
    async gertie() {
      if (!TB.flag("TOO_M02_ON")) { await this.m02shop(); return; }
      if (!TB.flag("TOO_LAUGHTRACK")) { await say("GAGSMITH GERTIE", "Whistle Lane, sugar! East of town! Peel, tunnel, magnet, anvil. Out-GAG 'em!"); return; }
      if (!TB.flag("TOO_GAGS_ON")) {
        TB.setFlag("TOO_GAGS_ON");
        await say("GAGSMITH GERTIE", "Say, sugar, a favor? When those grunts ran through, three of my best gags bounced right out the window!");
        await say("GAGSMITH GERTIE", "A rubber chicken, a whoopee cushion and a squirting flower. They're out on the Inkdrip Trail somewhere. Bring 'em back and I'll make it worth your while.");
        return;
      }
      const n = Object.keys(S().tooGags || {}).length;
      if (n >= 3 && !TB.flag("TOO_GAGS_DONE")) {
        TB.setFlag("TOO_GAGS_DONE"); TB.give("anvil", 2); TB.give("painttunnel", 2);
        await say("GAGSMITH GERTIE", "My babies! The chicken! The cushion! The flower! (It squirts her. She laughs so hard she bounces off the ceiling.)");
        await notice("Got 2 Falling Anvils and 2 Painted Tunnels!");
        return;
      }
      if (!TB.flag("TOO_GAGS_DONE")) await say("GAGSMITH GERTIE", "Found " + n + " of my 3 gags so far. They're out on the Inkdrip Trail. Look near the tall grass!");
      await TB.shop(["bananapeel", "painttunnel", "giantmagnet", "anvil", "toonink"]);
    },
    async gag(i) {
      const f = (S().tooGags = S().tooGags || {});
      if (f[i]) return;
      f[i] = true;
      await say(["(A rubber chicken! It squawks when you pick it up. You squawk too.)", "(A whoopee cushion! You pick it up. PFFFBBT. A tree laughs at you.)", "(A squirting flower! It squirts you right in the eye. Of course it does.)"][i]);
      await notice("Gertie's gags: " + Object.keys(f).length + " of 3");
    },
    async inkwell() {
      if (TB.TOO.crestWell) return TB.TOO.crestWell();
      await say("A giant inkwell, tipped on its side. Ink still drips from the lip. Behind it you can just see a painted picture of a door.");
    },
    async pip() {
      if (!TB.flag("TOO_LAUGHTRACK")) { await pip("Extra! Extra! Laugh Track stolen! Grunts on Whistle Lane! Gertie's got gags! That's three headlines! I'm on fire!"); return; }
      if (!TB.flag("TOO_SEAL_1")) { await pip("Extra! Extra! The Mayor's lookin' for a challenger! Check your Journal, pal. The Bandstand band's real picky."); return; }
      await pip("Extra! Extra! Giggle Seal goes to the new kid! The hedges past Whistle Lane are snippable now! Technicolor Crossing's out that way. I heard it's got... COLOR.");
    },
    async nana() {
      if (TB.TOO.nanaLater && (await TB.TOO.nanaLater())) return;
      if (!TB.flag("TOO_LAUGHTRACK")) { await say("NANA NIB", "Oh, sweetie, I can't even draw a smile today. My pencil just makes straight lines. Get that Laugh Track back, would you?"); return; }
      if (TB.TOO.milkDrop && (await TB.TOO.milkDrop(0))) return;
      await this.legend();
    },
    async legend() {
      await say("NANA NIB", "Pull up a stool, sweetie. Nana Nib's been sketchin' here since Toonvale was a doodle.");
      await say("NANA NIB", "Long ago, the First Storyteller dropped a pen and an eraser on a blank page. The Pen, Inkara, drew everything. Hills, houses, a mouse in white gloves.");
      await say("NANA NIB", "The Eraser, Erazor, fixed the mistakes. A drawing needs both, see? Draw, fix. Draw, fix. They bickered like old roommates. 'Too many lines!' 'Too few!'");
      await say("NANA NIB", "But together they made Toonvale. And they guarded our heart: the Laughter Taleshard.");
      await say("NANA NIB", "Then, years back, a man came in a white suit. Polite fella. Carried a big red pen. He sat with Erazor every night by the Spire. Talked and talked. Sad voice, he had.");
      await say("NANA NIB", "One morning, they were both gone. Just a blank circle where Erazor slept. Since then, Inkara's oopsies stay forever. The crooked sun. The upside-down tree.");
      await say("NANA NIB", "Folks love 'em now. But I think the Pen misses her old roommate somethin' fierce.");
      if (TB.flag("EDMUND_KNOWN")) await say("NANA NIB", "Edmund, you say his name was? Hmph. I hope somebody's lookin' out for that sad fella.");
      TB.setFlag("TOO_LEGEND");
    },
    // ---------- errands ----------
    async milkman() {
      const st = S().tooMilk;
      if (TB.flag("TOO_MILK_DONE")) { await say("THE WHISTLING MILKMAN", "(whistles a happy tune) Fresh milk, fresh tunes! Want a bottle for the road?"); await TB.shop(["moojuice"]); return; }
      if (!TB.flag("TOO_LAUGHTRACK")) { await say("THE WHISTLING MILKMAN", "(He tries to whistle. A sad little 'fweee.') The milk won't sing without the Laugh Track, pal."); return; }
      if (!st || this.milkSour()) {
        if (st) await say("THE WHISTLING MILKMAN", "Uh oh. Hear that? The milk's singing off-key! Sour note! Here, fresh bottles.");
        else {
          await say("THE WHISTLING MILKMAN", "(whistle) The Laugh Track's back and my milk's singing again! Problem is, my legs aren't what they were.");
          await say("THE WHISTLING MILKMAN", "Three deliveries: Nana Nib's cottage, Old Man Crank's porch and the Firehouse. Milk only stays in tune for a little while, so hustle! Fast feet, fresh notes!");
        }
        S().tooMilk = { at: TB.world.steps, done: {} };
        return;
      }
      const n = Object.keys(st.done).length;
      if (n < 3) { await say("THE WHISTLING MILKMAN", "Delivered " + n + " of 3! Nana Nib, Old Man Crank, the Firehouse. Hurry, before it goes flat!"); return; }
      TB.setFlag("TOO_MILK_DONE"); TB.give("moojuice", 3); TB.give("toonink", 3);
      await say("THE WHISTLING MILKMAN", "All three, still in tune! (He whistles so well a bird lands on his hat to listen.) Here, for you!");
      await notice("Got 3 Moo Juices and 3 Toon Inks!");
    },
    milkSour() { const st = S().tooMilk; return st && Object.keys(st.done).length < 3 && TB.world.steps - st.at > 180; },
    async milkDrop(i) {
      const st = S().tooMilk;
      if (!st || TB.flag("TOO_MILK_DONE") || st.done[i]) return false;
      if (this.milkSour()) { await say("(You hand over the milk. It sings a very sour note. BLEEEH. Better get fresh bottles from the Milk Depot.)"); return true; }
      st.done[i] = true;
      await say(["NANA NIB: Milk! And it's humming! Thank you, sweetie.", "OLD MAN CRANK: Hmph. Milk. It's whistling. ...It's whistling my favorite song. Get offa my porch. Kindly.", "FIRE CHIEF'S CREW: MILK! FOR THE MILKSHAKE MACHINE! FOR EMERGENCIES!"][i]);
      await notice("Milk delivered: " + Object.keys(st.done).length + " of 3");
      return true;
    },
    async crank() {
      if (await this.milkDrop(1)) return;
      if (!beat("tg_crank")) { const n = TB.MAPS.tg_crank.npcs[0]; await TB.trainerChallenge(n, false); return; }
      await say("OLD MAN CRANK", "Back in my day, cartoons were black and white, and we LIKED it. Now everything's got COLOR. Hmph. ...The color's pretty. Don't tell anybody.");
    },
    async smokey() {
      if (await this.milkDrop(2)) return;
      await say("FIREFIGHTER SMOKEY", "Gigglesburg Fire Brigade! We put out fires, rescue cats and inflate the parade balloons. Mostly the balloons.");
      if (TB.flag("TOO_CRANK_ON") && !(S().tooCrank || {})[0]) await say("FIREFIGHTER SMOKEY", "A gear flew in through the window last week. It's by the hose rack. That yours?");
    },
    async balloon(i) {
      const n = (S().tooBalloon || 0);
      if (n !== i) return;
      S().tooBalloon = n + 1;
      await say(["(Timmy's balloon is stuck in a tree! You climb up and grab the string.)", "(The balloon is bobbing over the fountain! You hop onto the rim and grab it.)", "(The balloon is tangled in the trees by the east wall! You untangle it.)"][i]);
      if (n + 1 < 3) await say("(You tie it back to Timmy's wrist from across the square. It pops free again and floats off. Of course it does. It's a cartoon balloon.)");
      await notice("Timmy's balloon caught: " + (n + 1) + " of 3");
    },
    async timmyAfter() {
      if (!TB.flag("TOO_BALLOON_ON")) {
        TB.setFlag("TOO_BALLOON_ON");
        await say("TINY TIMMY TOOT", "My balloon floated away! It's a balloon... OF a balloon! It's got a little balloon inside! Please get it back!");
        return;
      }
      if ((S().tooBalloon || 0) >= 3 && !TB.flag("TOO_BALLOON_DONE")) {
        TB.setFlag("TOO_BALLOON_DONE"); TB.give("creampie", 2); TB.give("toonink", 2);
        await say("TINY TIMMY TOOT", "You got it! Three times! TOOT TOOT! Here, my mom made pies. I'm not allowed to throw them. You can't throw them either. Eat them.");
        await notice("Got 2 Cream Pies and 2 Toon Inks!");
        return;
      }
      await say("TINY TIMMY TOOT", TB.flag("TOO_BALLOON_DONE") ? "TOOT! My balloon's tied to my shoe now. Mom's idea." : "It went that way! And that way! And THAT way! (He points in three directions.)");
    },
    async spindle() {
      if (!TB.flag("TOO_LAUGHTRACK")) { await say("CLERK SPINDLE", "The reel's gone and the horn's quiet. Town Hall is very, very quiet. I don't like it. I'm a clerk. I like quiet. But not THIS quiet."); return; }
      if (!TB.flag("TOO_CRANK_ON")) {
        TB.setFlag("TOO_CRANK_ON");
        await say("CLERK SPINDLE", "The reel's back! But when those grunts yanked it, three parts flew off the crank. It plays, but it skips. HA HA-HA HA- HA.");
        await say("CLERK SPINDLE", "A gear, a spring and a crank handle. One sailed into the Firehouse, one into the Milk Depot, and one all the way out to Whistle Lane.");
        return;
      }
      const n = Object.keys(S().tooCrank || {}).length;
      if (n < 3) { await say("CLERK SPINDLE", "Crank parts: " + n + " of 3. The Firehouse, the Milk Depot, and out on Whistle Lane in the tall grass."); return; }
      if (!TB.flag("TOO_CRANK_DONE")) {
        TB.setFlag("TOO_CRANK_DONE"); S().coins += 2000; TB.give("toonink", 3);
        await say("(You wind the Laugh Track gramophone. Crank, crank, crank. It plays the whole town's laughter in one smooth, warm wave. No skips.)");
        await say("CLERK SPINDLE", "Perfect! Every hour on the hour, no skips! Here, the town's thank-you fund. It's mostly pennies. Very funny pennies.");
        await notice("Got 2,000 coins and 3 Toon Inks!");
        return;
      }
      await say("CLERK SPINDLE", "Every hour, on the hour. HA HA HA. I set my watch by it. My watch laughs too now.");
    },
    async crankPart(i) {
      const f = (S().tooCrank = S().tooCrank || {});
      if (f[i]) return;
      f[i] = true;
      await say(["(A crank gear, by the hose rack!)", "(A crank spring, hiding behind the milk bottles!)", "(The crank handle, sticking out of the tall grass!)"][i]);
      await notice("Gramophone crank parts: " + Object.keys(f).length + " of 3");
    },
    // ---------- the Giggle Seal ----------
    checklist() {
      return [
        { name: "Catch that laugh", how: "Get the Laugh Track reel back on Whistle Lane", now: TB.flag("TOO_LAUGHTRACK") ? 1 : 0, need: 1 },
        { name: "Inkdrip Trail Challengers", how: "Vera, Hops, Percy and Silent Sam on the Inkdrip Trail", now: TRAIL.filter(beat).length, need: 4 },
        { name: "Whistle Lane trainers", how: "Trudy, Benny, Uma and Lefty on Whistle Lane", now: WHISTLE.filter(beat).length, need: 4 },
        { name: "Gigglesburg battles", how: "Any 3 of Tiny Timmy, Gossip Greta, Tip-Giver Tess and Old Man Crank", now: TOWN.filter(beat).length, need: 3 },
        { name: "Win the Chase", how: "Stop 3 runners with gags and win (or Inscribe them)", now: S().tooChases || 0, need: 3 },
      ];
    },
    mayorReady() { return this.checklist().every(K.done); },
    async usher() {
      await say("BAND USHER", "The Mayor's warmin' up! No challengers till the whole town's laughin' again. Here's what the band wants to see:");
      for (const c of this.checklist()) await say((K.done(c) ? "✓ " : "○ ") + c.name + ": " + c.how + " (" + Math.min(c.now, c.need) + "/" + c.need + ")");
      await say("(Check it any time: Menu > Journal.)");
    },
    async mayor() {
      if (TB.flag("TOO_SEAL_1")) {
        await say("MAYOR GIGGLESWORTH", "Why did the Echoweaver cross the road? To get to the next Seal! HAR-HAR-HOO!");
        if (!TB.flag("TOO_JAR") && TB.flag("TOO_PARAGON_ON")) { TB.setFlag("TOO_JAR"); await say("MAYOR GIGGLESWORTH", "A laugh in a jar? For Miss Pencilworth? Sure! HAR-HAR-HOO! (He screws the lid on quick.)"); await notice("Got the Laugh in a jar!"); }
        return;
      }
      if (!this.mayorReady() || BAND.some((id) => !beat(id))) { await say("MAYOR GIGGLESWORTH", "Not yet, pal! My band's gotta give ya the okay first. They're very picky. They once turned down a kazoo."); return; }
      if (!TB.flag("TOO_MAYOR_TALK")) {
        await say("(Black-and-white streamers. The Mayor is practicing jokes on a duck. The duck isn't laughing.)");
        await say("MAYOR GIGGLESWORTH", "Why did the chicken cross the road? To get to the other... aw, he's heard it.");
        await say("MAYOR GIGGLESWORTH", "Pal, can I tell ya somethin'? Off the record? Don't print this, Pip!");
        await pip("(from a bush) I'm not here!");
        await say("MAYOR GIGGLESWORTH", "Down in Bubbleton and the Studios, they've got COLOR. Fancy jokes. Smart jokes. Me? I've got a hand buzzer and a rubber chicken. Am I... old hat?");
        const c = await choose(["The classics never get old.", "Your rubber chicken is the best.", "Maybe a little old hat."]);
        await say("MAYOR GIGGLESWORTH", ["...Ya mean it? Gee whillikers. That's swell of ya.", "He's named Clucksworth. He'll be thrilled.", "HA! Honest! I like that! An old hat is still a HAT!"][c]);
        await say("MAYOR GIGGLESWORTH", "You know what? Everybody started somewhere. We started HERE! Every fancy cartoon down the road has a little black-and-white in its heart.");
        TB.setFlag("TOO_MAYOR_TALK");
      }
      const p = await choose(["Battle!", "Not yet."], "Battle Mayor Gigglesworth for the Giggle Seal?");
      if (p !== 0) { await say("MAYOR GIGGLESWORTH", "Whenever you're ready, pal! I'll be here, workshoppin' material for the duck."); return; }
      await say("(A bandleader cartoon pops out of a tuba. A battle tune starts on a honky-tonk piano.)");
      await say("MAYOR GIGGLESWORTH", "Battle rules in my town: no frowning! First one to frown loses! Just kidding!");
      const team = [mon("Snackpup", 52), mon("Pupyote", 52), mon("Luckleveret", 53), mon("Squeakit", 54)];
      const r = await TB.battle({ bg: "grass", trainer: { name: "MAYOR GIGGLESWORTH", look: L.mayor, team, lastLine: "Toonmouse! Take it from the top!",
        winLines: ["HAR-HAR-HOO! Ya got me! Right in the funny bone!"], loseLines: ["Aw, don't make that face! Even I slip on a peel now and then. Try again!"], prize: 4000 } });
      if (r !== "win") { if (r === "lose") await K.lose("too_mayor", team, "Mayor Gigglesworth"); return; }
      TB.setFlag("TOO_SEAL_1"); S().seals = (S().seals || 0) + 1;
      await TB.moment("SP-TOO-05", "flash");
      await notice("Got the Giggle Seal!");
      TB.moment(null);
      await say("MAYOR GIGGLESWORTH", "Here ya go, pal. The Giggle Seal! Don't worry, it doesn't squirt water.");
      await say("(It squirts water. The Mayor laughs so hard he falls off the bandstand. CRASH. BOING.)");
      await say("MAYOR GIGGLESWORTH", "Okay, it squirts a LITTLE. It also lets your Echoes snip those cartoon hedges past Whistle Lane. Off to Technicolor Crossing!");
      await say("MAYOR GIGGLESWORTH", "Your Echoes already know Cut from another Realm? Then here's 500 coins instead. Buy somethin' that squeaks.");
      S().coins += 500;
      await say("MAYOR GIGGLESWORTH", "Oh, and pal? That Smudge fella. Did you see his face? Flat as a ruler. I've met a lotta grumps. But a fella who's NEVER laughed? That's sad, not scary.");
      TB.save();
    },
    journalRows() {
      const rows = [];
      if (!TB.flag("TOO_SEAL_1")) {
        rows.push({ label: "Mayor Gigglesworth's Seal", sub: TB.flag("TOO_LAUGHTRACK") ? "Finish these, then the Bandstand band, then the Mayor" : "First: get the Laugh Track back (Gertie's Gag Shop, then Whistle Lane)" });
        rows.push(...K.rows(this.checklist()));
        if (this.mayorReady()) rows.push({ label: "○ The Bandstand gauntlet", sub: "Tuba Player Toots, Fire Chief Bellows and Bandleader Bob, then the Mayor", right: BAND.filter(beat).length + " / 3" });
      } else rows.push({ label: "✓ Giggle Seal", sub: "Earned from Mayor Gigglesworth at the Bandstand", dim: true });
      const err = (on, done, n, need, label, sub) => { if (TB.flag(on) && !TB.flag(done)) rows.push({ label: "○ " + label, sub, right: n + " / " + need }); };
      err("TOO_GAGS_ON", "TOO_GAGS_DONE", Object.keys(S().tooGags || {}).length, 3, "Gertie's lost gags", "On the Inkdrip Trail; then the Gag Shop");
      err("TOO_BALLOON_ON", "TOO_BALLOON_DONE", Math.min(3, S().tooBalloon || 0), 3, "Timmy's balloon", "It keeps floating off around Gigglesburg");
      err("TOO_CRANK_ON", "TOO_CRANK_DONE", Object.keys(S().tooCrank || {}).length, 3, "The gramophone crank", "Firehouse, Milk Depot, Whistle Lane; then Clerk Spindle");
      if (S().tooMilk && !TB.flag("TOO_MILK_DONE")) rows.push({ label: "○ The Whistling Milkman", sub: this.milkSour() ? "The milk went sour! Get fresh bottles at the Milk Depot" : "Nana Nib, Old Man Crank, the Firehouse. Hurry!", right: Object.keys(S().tooMilk.done).length + " / 3" });
      return rows;
    },
  };
  // Timmy asks for his balloon after you battle him
  { const n = TB.MAPS.too_giggles.npcs.find((x) => x.id === "tg_timmy"); n.talk = async (nn) => { if (!beat("tg_timmy")) return TB.trainerChallenge(nn, false); return TB.TOO.timmyAfter(); }; }

  // the Journal: Toonvale's page while you're in Toonvale
  const prevJournal = TB.SAK.journal;
  TB.SAK.journal = async function () {
    if (!TB.world.map || TB.world.map.realm !== "Toonvale") return prevJournal.call(TB.SAK);
    const rows = TB.HELP ? TB.HELP.journalRows() : [];
    rows.push({ label: "Chases won: " + (S().tooChases || 0), sub: "Runners need a gag first: Banana Peel, Painted Tunnel, Giant Magnet or Falling Anvil", dim: true });
    for (const f of TB.TOO_JOURNAL) rows.push(...f());
    await TB.listScene("Journal: Toonvale", rows, { per: 7, rh: 110, footer: "X: back" });
  };
  TB.TOO_JOURNAL = [() => TB.TOO.journalRows()];
})(window.TB);

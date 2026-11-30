// Taleborn: the Grand Anthology, the credits and the post-credits scene (story/01_PROLOGUE_HUB_AND_FINALE.md PRO-M11 to PRO-M21).
// With 24 Seals and Interlude III done, the Rift Gate opens a white road to the Grand Anthology: Sage's last rival battle at the
// bookend gate, the Lobby, six Champion halls in a row (no way back out until the book is finished), Grand Champion Lexa on the
// Top Page, the credits, and the Editor's escape to the Midnight Marquee. Levels finish the ladder: Sage 95 to 97,
// the Champions 95 to 99, Lexa 98 to 100, the Editor's last stand 96 to 98.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, T = TB.T || 64;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const K = TB.KIT("The Grand Anthology", { battleBg: "night", floor: "#f4efe2", floor2: "#e8e0cc", wall: "#3a2a48", carpet: "#c8a040" });
  const { mon, raw, G, rect, put, strs, room, fadeTo } = K;
  const L = TB.LOOKS;
  L.zero = L.zero || { shirt: "#2a2a3a", hair: "#3ae07a", pants: "#1a1a24", hat: "#e83a8a" };
  L.reel = L.reel || L.director || { shirt: "#1a1a1a", hair: "#3a2a1a", pants: "#2a2a3a", hat: "#c8343a" };
  L.marginalia = L.marginalia || { shirt: "#5a3a6a", hair: "#e8e8e8", pants: "#2a1a2a", hat: "#2a1a2a" };
  L.clerk = L.clerk || { shirt: "#3a6a5a", hair: "#7a4a2a", pants: "#2a3a3a" };
  L.editor = L.editor || { shirt: "#f8f8f8", pants: "#ececec", hair: "#fdfdfd", skin: "#fdfdfd" };
  const sage = (t) => say("SAGE", t);
  const lexa = (t) => say("LEXA", t);
  const ed = (t) => say("THE EDITOR", t);
  const mm = (t) => say("MR. MARGINALIA", t);
  const night = () => S().antNight === 1; // the Top Page after the credits: storm, red light
  const rivalMon = (lv) => mon(S().rivalStarter && TB.CREATURES[S().rivalStarter] ? TB.CREATURES[S().rivalStarter].name : "Capup", lv);
  const nick = (m, n) => { m.nick = n; return m; };

  TB.RIFT_DEST.push({ name: "The Grand Anthology", map: "ant_gate", x: 8, y: 13, ok: () => TB.flag("INTERLUDE_3_DONE") });

  // ---------- the Anthology Gate: a white road up through the Margin to two giant stone bookends ----------
  function drawBookends(px, py, t) {
    const open = TB.flag("RIVAL_FINAL");
    const sh = open ? 40 : 0;
    TB.rr(px - 96 - sh, py - 170, 84, 230, 10, "#b8aa94", "#3a2a48", 5); TB.rr(px + T + 12 + sh, py - 170, 84, 230, 10, "#b8aa94", "#3a2a48", 5);
    ctx.fillStyle = "#8a7a64"; ctx.fillRect(px - 80 - sh, py - 150, 52, 10); ctx.fillRect(px + T + 28 + sh, py - 150, 52, 10);
    // the tower beyond: a giant standing book, its spine lit with seven bands
    TB.rr(px - 30, py - 420, T + 60, 240, 8, "#f4ecd8", "#3a2a48", 5);
    const cols = ["#ff8ab8", "#e83a3a", "#2a2a2a", "#f2c232", "#3ae07a", "#2a3a9a", "#c8a040"];
    cols.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(px - 18, py - 400 + i * 30, T + 36, 10); });
    if (open) { const g = ctx.createRadialGradient(px + T / 2, py - 10, 4, px + T / 2, py - 10, 70); g.addColorStop(0, "rgba(255,240,190," + (0.6 + Math.sin(t * 3) * 0.2) + ")"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px + T / 2, py - 10, 70, 0, 7); ctx.fill(); }
  }
  {
    const W = 17, H = 16, g = G(W, H, "x");
    rect(g, 2, 2, 14, 14, ".");
    rect(g, 7, 1, 9, 15, "="); rect(g, 3, 9, 13, 10, "=");
    put(g, 8, 0, "="); put(g, 8, 1, "=");
    for (const [x, y] of [[4, 4], [12, 4], [4, 13], [12, 13]]) put(g, x, y, "L");
    put(g, 6, 12, "n");
    TB.MAPS.ant_gate = {
      name: "The White Road", tiles: strs(g), realm: "The Grand Anthology", battleBg: "night", paved: true,
      grass: "#f8f6ee", grass2: "#eeeadc", path: "#ffffff", wall: "#d8d0c0",
      overlay: (cx, cy, t) => { // the Margin: drifting page scraps
        ctx.fillStyle = "rgba(200,190,170,0.35)";
        for (let i = 0; i < 14; i++) { const x = ((i * 157 + t * 18 - cx * 0.4) % (TB.W / TB.ZOOM + 60)) - 30, y = ((i * 89 + t * 10) % (TB.H / TB.ZOOM)); ctx.fillRect(x, y, 14, 18); }
      },
      warps: [{ x: 8, y: 0, to: "ant_lobby", tx: 7, ty: 9, dir: "up", cond: () => TB.flag("RIVAL_FINAL"), blockedText: ["(Two giant stone bookends stand shut. Sage is sitting on the steps.)"] }],
      objects: [
        { x: 8, y: 1, draw: (px, py, t) => drawBookends(px, py, t) },
        { x: 8, y: 15, use: () => TB.STORY.riftGate() },
      ],
      signs: [{ x: 6, y: 12, text: ["THE GRAND ANTHOLOGY", "Six chapters. One Grand Champion. The book does not close until it is finished."] }],
      npcs: [
        { id: "ag_sage", x: () => (TB.flag("RIVAL_FINAL") ? 10 : 8), y: () => (TB.flag("RIVAL_FINAL") ? 3 : 2), look: L.sage, dir: "down", cond: () => !TB.flag("CHAMPION"), talk: () => TB.ANT.sage() },
      ],
      onEnter: async () => { TB.banner("The Grand Anthology"); S().lastHeal = { map: "ant_lobby", x: 7, y: 7 }; },
    };
  }

  // ---------- the Anthology Lobby: healing, an Ink Shop and Mr. Marginalia at the stairs ----------
  room("ant_lobby", { name: "Anthology Lobby", w: 15, h: 11, exit: { map: "ant_gate", x: 8, y: 1 }, floor: "#f4efe2", floor2: "#e8e0cc", wall: "#3a2a48", carpet: "#c8a040",
    build: (g) => { rect(g, 7, 1, 7, 8, "c"); put(g, 7, 0, "c"); rect(g, 1, 1, 3, 2, "K"); rect(g, 11, 1, 13, 2, "K"); put(g, 2, 6, "T"); put(g, 3, 6, "T"); put(g, 11, 6, "T"); put(g, 12, 6, "T"); },
    extra: {
      realm: "The Grand Anthology", battleBg: "night",
      warps: [
        { x: 7, y: 10, to: "ant_gate", tx: 8, ty: 1, dir: "down" },
        { x: 7, y: 0, to: "ant_cherry", tx: 5, ty: 7, dir: "up", cond: () => TB.flag("ANT_BEGUN") && !TB.flag("CHAMPION"), blockedText: ["MR. MARGINALIA", "The stairs are for Echoweavers who have begun the book. Speak to me when you're ready."] },
      ],
      npcs: [
        { id: "al_marginalia", x: 8, y: 2, look: L.marginalia, dir: "down", talk: () => TB.ANT.usher() },
        { id: "al_clerk", x: 12, y: 5, look: L.clerk, dir: "down", talk: () => TB.ANT.clerk() },
        { id: "al_nurse", x: 2, y: 5, look: L.nurse, dir: "down", talk: () => TB.ANT.nurse() },
      ],
      onEnter: async () => { TB.banner("Anthology Lobby"); S().lastHeal = { map: "ant_lobby", x: 7, y: 7 }; if (TB.flag("RIVAL_FINAL") && !TB.flag("ANT_LOBBY_SEEN")) await TB.ANT.lobby(); },
    } });
  // the warp target above is a function so the stairs always lead to the next unbeaten chapter
  const lobbyStairs = TB.MAPS.ant_lobby.warps[1];
  Object.defineProperty(lobbyStairs, "to", { get: () => HALLS[nextHall()].map });

  // ---------- the six Champion halls ----------
  const HALLS = [
    { key: "akari", map: "ant_cherry", name: "The Cherry Hall", look: "akari", speaker: "SHOGUN AKARI", floor: "#f8e4ea", floor2: "#f0d4dc", wall: "#8a2a3a", carpet: "#e86a8a", fx: "petals",
      team: () => [raw("Tsukikage", 95), raw("Seraphine", 95), raw("Solbuccan", 96), raw("Gattaigon", 96), raw("Soulrend", 97), raw("Zenkaiyo", 97)],
      intro: ["...! So. You are the one who walked every Realm.", "In Sakuraden, we say a battle is a conversation between hearts.", "Then let us speak loudly. Show me your spirit, Echoweaver!", "...!"],
      win: ["...Magnificent. My heart heard yours. It was loud.", "Go on. Five more chapters. I will be cheering. Dramatically."], lose: ["Your spirit flickered. Rekindle it, and return."] },
    { key: "steele", map: "ant_skyline", name: "The Skyline Hall", look: "steele", speaker: "COMMISSIONER STEELE", floor: "#c8d0e0", floor2: "#b8c0d4", wall: "#2a2a3a", carpet: "#d8343a", fx: "signal",
      team: () => [raw("Vigilbat", 95), raw("Chaosjest", 96), raw("Cowlord", 96), raw("Markomega", 97), raw("Spectacurach", 97), raw("Omnihound", 97)],
      pre: "(Caption box: \"MEANWHILE, AT THE TOP OF THE TOWER...\")",
      intro: ["At ease, Echoweaver. I've read your file. All of it.", "In Capeworth, being a hero isn't a cape. It's showing up. Every time.", "You've shown up for six Realms. Now show up for this."],
      win: ["(Caption: \"AND SO, THE COMMISSIONER STOOD DOWN.\")", "Fine work. Chaosjest's in my reform program, by the way. Doing great."], lose: ["Regroup. Every hero loses one. What matters is the next one."] },
    { key: "reel", map: "ant_studio", name: "The Studio Hall", look: "reel", speaker: "DIRECTOR REEL", floor: "#f4f4f4", floor2: "#2a2a2a", wall: "#1a1a1a", carpet: "#c8343a", fx: "film",
      team: () => [raw("Contraptor", 96), raw("Mythdane", 96), raw("Oceanspong", 97), raw("Fortunquack", 97), raw("Supergeniote", 97), raw("Animagnus", 98)],
      intro: ["QUIET ON SET! Lights! Camera! (BONK!) Ow. Who put a boom mic there?", "Kid, I've directed every cartoon since the first frame flickered.", "You know the secret to a great ending? You never see it coming. Ha-cha!", "AND... ACTION!"],
      win: ["CUT! Print it! That's a wrap! (A tiny anvil lands on his foot. ZONK!)", "Worth it. Go on, star. Your next scene's waiting."], lose: ["Take two! Everybody gets a take two!"] },
    { key: "selene", map: "ant_columns", name: "The Hall of Columns", look: "selene", speaker: "HIGH ARCHON SELENE", floor: "#fbf6ea", floor2: "#efe6d2", wall: "#8ab0d8", carpet: "#c8a040", fx: "clouds",
      team: () => [raw("Ragnarow", 96), raw("Cernunnox", 97), raw("Moonelixa", 97), raw("Palladion", 98), raw("Scalesoul", 98), raw("Allthunder", 98)],
      intro: ["Welcome, traveler. The old stories speak of heroes who climb.", "They do not speak of heroes who stop halfway. Let us see which you are.", "Also: someone gave me a Pageturner. It keeps calling my aunt. Please win quickly."],
      win: ["The scales have weighed your heart. It is light, and it is strong.", "Climb on. And... if you see my aunt, tell her I didn't mean to call nine times."], lose: ["Even heroes of legend fell before they rose. Rest. Return."] },
    { key: "zero", map: "ant_arcade", name: "The Arcade Hall", look: "zero", speaker: "PLAYER ZERO", floor: "#1a1a2a", floor2: "#22224a", wall: "#0a0a14", carpet: "#3ae07a", fx: "pixels",
      team: () => [raw("Boostgolin", 97), raw("Arcadivore", 97), raw("Bedrockon", 98), raw("Tetramax", 98), raw("Courageko", 98), raw("Legendcap", 99)],
      pre: "(Pop-up: \"BOSS INCOMING. Did you save? You can't save. Good luck!\")",
      intro: ["Sup. I'm Player Zero. First player. Ever. Every high score is mine.", "Speedrun, no-hit, blindfolded. Done all of it. So this is kinda a tutorial for me.", "Just kidding. You're the final boss of MY run. GLHF."],
      win: ["...GG. Actual GG. New high score. It's not mine. Weird feeling.", "One more boss after the next one. Don't forget to... oh right. You can't save. Ha."], lose: ["Respawn and retry, noob. ...Respectfully."] },
    { key: "barrow", map: "ant_fog", name: "The Fog Hall", look: "barrow", speaker: "OLD MAN BARROW", floor: "#5a6a5a", floor2: "#4a5a4a", wall: "#1a2a22", carpet: "#8a6a3a", fx: "fog",
      team: () => [raw("Plesiosovran", 97), raw("Infernohorn", 98), raw("Nightchupa", 98), raw("Omenmoth", 98), raw("Prometheon", 99), raw("Gigantopith", 99)],
      pre: "(Fog rolls over the floor. An old man sits by a campfire in a plaid coat.)",
      intro: ["Pull up a log, young'un. Let me tell you a story.", "Fella once walked into the fog lookin' for monsters. Swore he'd find 'em all.", "He found 'em. Turns out the monsters were lookin' for him too. To make friends.", "I swear I saw it! ...That fella was me. Now let's see what YOU found."],
      win: ["Well, I'll be. That's a story I'll tell 'til I'm a legend myself.", "Up those stairs is the Champion. She's... got a heavy heart, that one. Be kind."], lose: ["Fog gets everybody once. Come back when it clears."] },
  ];
  const champ = (i) => TB.flag("CHAMP_" + (i + 1));
  const nextHall = () => { const i = HALLS.findIndex((h, k) => !champ(k)); return i < 0 ? HALLS.length - 1 : i; };

  function hallFx(kind) {
    return (cx, cy, t) => {
      const w = TB.W / TB.ZOOM, h = TB.H / TB.ZOOM;
      if (kind === "petals") { ctx.fillStyle = "rgba(255,150,190,0.7)"; for (let i = 0; i < 24; i++) { const x = ((i * 131 + t * 40) % (w + 40)) - 20, y = ((i * 71 + t * 60) % h); ctx.beginPath(); ctx.ellipse(x, y, 7, 4, i + t, 0, 7); ctx.fill(); } }
      if (kind === "signal") { const g = ctx.createRadialGradient(w * 0.75, 60, 6, w * 0.75, 60, 120); g.addColorStop(0, "rgba(255,240,180,0.55)"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); }
      if (kind === "film") { ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.fillRect(0, 0, 18, h); ctx.fillRect(w - 18, 0, 18, h); ctx.fillStyle = "rgba(255,255,255,0.5)"; for (let y = (t * 120) % 40; y < h; y += 40) { ctx.fillRect(5, y, 8, 14); ctx.fillRect(w - 13, y, 8, 14); } if (Math.random() < 0.05) { ctx.fillStyle = "rgba(255,255,255,0.15)"; ctx.fillRect(Math.random() * w, 0, 2, h); } }
      if (kind === "clouds") { ctx.fillStyle = "rgba(255,255,255,0.35)"; for (let i = 0; i < 6; i++) { const x = ((i * 220 + t * 14) % (w + 200)) - 100; ctx.beginPath(); ctx.ellipse(x, h - 40 - (i % 3) * 30, 90, 26, 0, 0, 7); ctx.fill(); } }
      if (kind === "pixels") { for (let i = 0; i < 30; i++) { ctx.fillStyle = ["#3ae07a", "#e83a8a", "#3a8ae8", "#f2c232"][i % 4]; const x = (i * 97) % w, y = ((i * 53 + t * 30 * (1 + (i % 3))) % h); ctx.globalAlpha = 0.35; ctx.fillRect(x, y, 8, 8); } ctx.globalAlpha = 1; }
      if (kind === "fog") { for (let i = 0; i < 5; i++) { ctx.fillStyle = "rgba(220,230,225,0.18)"; const x = ((i * 260 + t * 20) % (w + 300)) - 150; ctx.beginPath(); ctx.ellipse(x, h * 0.4 + i * 50, 220, 60, 0, 0, 7); ctx.fill(); } }
    };
  }
  HALLS.forEach((hl, i) => {
    const up = i < HALLS.length - 1 ? { to: HALLS[i + 1].map, tx: 5, ty: 7 } : { to: "ant_top", tx: 6, ty: 9 };
    room(hl.map, { name: hl.name, w: 11, h: 9, exit: { map: "ant_lobby", x: 7, y: 1 }, floor: hl.floor, floor2: hl.floor2, wall: hl.wall, carpet: hl.carpet,
      build: (g) => { rect(g, 5, 0, 5, 7, "c"); put(g, 1, 1, "K"); put(g, 9, 1, "K"); if (hl.key === "barrow") put(g, 3, 3, "P"); },
      extra: {
        realm: "The Grand Anthology", battleBg: "night", overlay: hallFx(hl.fx),
        warps: [
          { x: 5, y: 8, to: "ant_lobby", tx: 7, ty: 1, dir: "down", cond: () => TB.flag("CHAMPION"), blockedText: ["(The doors behind you have closed like the cover of a book. The only way is forward.)"] },
          { x: 5, y: 0, to: up.to, tx: up.tx, ty: up.ty, dir: "up", cond: () => champ(i), blockedText: [hl.speaker, "The next chapter waits. You'll have to get through me first."] },
        ],
        npcs: [{ id: "ah_" + hl.key, x: () => (champ(i) ? 7 : 5), y: () => (champ(i) ? 2 : 2), look: L[hl.look] || L.sage, dir: "down", talk: () => TB.ANT.champion(i) }],
        onEnter: async () => { TB.banner("Chapter " + ["One", "Two", "Three", "Four", "Five", "Six"][i] + ": " + hl.name); },
      } });
    TB.MAPS[hl.map].tiles = TB.MAPS[hl.map].tiles.map((r, y) => (y === 0 ? r.slice(0, 5) + "c" + r.slice(6) : r));
  });

  // ---------- the Top Page: a round room at the top of the tower, the walls open pages, the sky above ----------
  room("ant_top", { name: "The Top Page", w: 13, h: 11, exit: { map: "ant_lobby", x: 7, y: 1 }, floor: "#fbf8ee", floor2: "#f0ead8", wall: "#e8e0cc", carpet: "#c8a040",
    build: (g) => { rect(g, 6, 3, 6, 9, "c"); rect(g, 1, 1, 2, 1, "K"); rect(g, 10, 1, 11, 1, "K"); },
    extra: {
      realm: "The Grand Anthology", battleBg: "night",
      warps: [{ x: 6, y: 10, to: "ant_lobby", tx: 7, ty: 1, dir: "down", cond: () => TB.flag("CHAMPION") && !night(), blockedText: ["(The doors are shut. Lexa is waiting.)"] }],
      overlay: (cx, cy, t) => {
        const w = TB.W / TB.ZOOM, h = TB.H / TB.ZOOM;
        if (night()) { ctx.fillStyle = "rgba(20,10,30,0.45)"; ctx.fillRect(0, 0, w, h); ctx.fillStyle = "rgba(200,30,40," + (0.12 + Math.sin(t * 2) * 0.06) + ")"; ctx.fillRect(0, 0, w, h); return; }
        // six coloured islands far below, through the open pages
        ["#ff8ab8", "#e83a3a", "#2a2a2a", "#f2c232", "#3ae07a", "#2a3a9a"].forEach((c, i) => { ctx.fillStyle = c; ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.ellipse(60 + i * (w - 120) / 5, h - 24 + Math.sin(t + i) * 3, 30, 10, 0, 0, 7); ctx.fill(); });
        ctx.globalAlpha = 1;
      },
      objects: [{ x: 6, y: 1, draw: (px, py, t) => { if (TB.flag("CREDITS_DONE")) drawFerry(px, py, t); }, use: () => TB.ANT.ferry() }],
      npcs: [
        { id: "at_lexa", x: () => (TB.flag("CHAMPION") ? 8 : 6), y: () => (TB.flag("CHAMPION") ? 4 : 3), look: L.lexa || L.sage, dir: () => (TB.flag("CHAMPION") ? "left" : "up"), talk: () => TB.ANT.lexa() },
        { id: "at_sage", x: 4, y: 4, look: L.sage, dir: "right", cond: () => TB.flag("CHAMPION"), talk: async () => { await sage(TB.flag("CREDITS_DONE") ? "The Ferry's right there. Plot twist: I'm already packed." : "Grand Champion {PLAYER}. Say it again. No, I'll say it. GRAND CHAMPION."); } },
      ],
      onEnter: async () => { TB.banner("The Top Page"); },
    } });
  function drawFerry(px, py, t) {
    const bob = Math.sin(t * 1.5) * 4;
    TB.rr(px - 120, py - 70 + bob, T + 240, 60, 26, "#4a5a4a", "#1a2a22", 5);
    ctx.fillStyle = "rgba(220,230,210,0.75)"; ctx.fillRect(px - 50, py - 190 + bob, 70, 110); ctx.fillRect(px + 50, py - 170 + bob, 60, 90);
    ctx.fillStyle = "rgba(120,255,160," + (0.6 + Math.sin(t * 4) * 0.3) + ")"; for (const x of [-90, -20, 50, 120]) { ctx.beginPath(); ctx.arc(px + x, py - 50 + bob, 7, 0, 7); ctx.fill(); }
  }

  // ---------- the credits: the player's Lorebook turning its pages ----------
  async function credits() {
    const st = S().starter && TB.CREATURES[S().starter] ? S().starter : null;
    const pages = [
      { lines: ["Every story people love leaves an echo."], echo: null },
      { lines: ["This one started in a bakery."] },
      { lines: ["It walked through cherry blossoms and comic-book skies,", "through cartoons, temples, pixel hills and foggy pines."] },
      { lines: ["It lost sometimes. It got back up."] },
      { lines: ["It made a rival into a partner,", "and a villain into a friend."] },
      { lines: [TB.fill("It belongs to {PLAYER}. And to {STARTER}."), "And to everyone who helped write it."], echo: st },
      { title: "TALEBORN", lines: ["A Morrfish game", "", "Story, world and design: Morrfish", "Echo, people and world art: drawn with ChatGPT", "Built with Claude"] },
      { cameo: "(Grandpa Wren pins a newspaper to the bakery wall: \"LOCAL SPROUT IS GRAND CHAMPION.\" He pins it next to the old photo.)" },
      { cameo: "(Professor Inkwell slides the Index Page back into its case and pats Gertrude.)" },
      { cameo: "(The Story Stones kids act out the final battle. Pip insists on being Lexa. Tansy plays your partner.)" },
      { cameo: "(Kage, in Sakuraden, challenges a stranger to a friendly duel. Both bow.)" },
      { cameo: "(Smudge, in Toonvale, slips on a banana peel and laughs out loud.)" },
      { cameo: "(Shush, at his Night Guide booth in Pinecrook, leaves a night-light on.)" },
      { title: "THE END", lines: [] },
    ];
    let page = 0, a = 0, skip = false, smudge = 0;
    const sc = {
      full: true, t: 0,
      update(dt) { this.t += dt; a = Math.min(1, a + dt * 1.5); if (page === pages.length - 1) smudge += dt; },
      draw() {
        const W = TB.W, H = TB.H, p = pages[page];
        ctx.fillStyle = "#2a1a2a"; ctx.fillRect(0, 0, W, H);
        TB.rr(W * 0.12, H * 0.08, W * 0.76, H * 0.84, 24, "#fbf4e2", "#5a3a2a", 8);
        ctx.fillStyle = "rgba(90,58,42,0.25)"; ctx.fillRect(W / 2 - 3, H * 0.1, 6, H * 0.8);
        ctx.globalAlpha = a;
        let y = H * 0.3;
        if (p.title) { TB.text(p.title, W / 2, y - 60, p.title === "THE END" ? 140 : 110, "#3a2a48", "center", 900); y += 120; }
        if (p.echo) TB.drawCreature(p.echo, "front", W / 2, H * 0.62, 260);
        for (const l of p.lines || []) { TB.text(l, W / 2, y, 52, "#3a2a48", "center", 700); y += 76; }
        if (p.cameo) TB.text(p.cameo.length > 70 ? p.cameo.slice(0, p.cameo.lastIndexOf(" ", 70)) : p.cameo, W / 2, H * 0.45, 42, "#5a3a2a", "center", 600);
        if (p.cameo && p.cameo.length > 70) TB.text(p.cameo.slice(p.cameo.lastIndexOf(" ", 70) + 1), W / 2, H * 0.45 + 60, 42, "#5a3a2a", "center", 600);
        if (p.title === "THE END" && smudge > 3) { // the E smudges and a drop of red ink runs down the page
          const d = Math.min(1, (smudge - 3) / 2);
          ctx.fillStyle = "rgba(200,20,30,0.85)"; ctx.beginPath(); ctx.ellipse(W / 2 + 70, H * 0.3 - 20, 50 * d, 40 * d, 0, 0, 7); ctx.fill();
          ctx.fillRect(W / 2 + 64, H * 0.3, 12, 260 * d);
        }
        ctx.globalAlpha = 1;
        TB.text("A: next page", W - 60, H - 50, 26, "#c8b8a8", "right", 700);
      },
      key(k) { if (k === "ok" || k === "back") skip = true; },
    };
    TB.push(sc);
    for (page = 0; page < pages.length; page++) {
      a = 0; skip = false;
      const hold = page === pages.length - 1 ? 6000 : 3600;
      for (let t = 0; t < hold && !skip; t += 100) await TB.wait(100);
    }
    page = pages.length - 1;
    TB.pop(sc);
  }

  TB.ANT = {
    // ---------- PRO-M11: "My Story" ----------
    async sage() {
      if (TB.flag("RIVAL_FINAL")) { await sage("Go in there and win. Then come out and tell me everything."); return; }
      const first = !TB.flag("ANT_SAGE_TALKED");
      if (first) {
        await say("(The gate: two giant stone bookends. Sage sits on the steps, pen behind one ear, scribbling in a small notebook. {RIVAL_STARTER} sits next to them.)");
        await sage("Hey, {PLAYER}. Took you long enough. Plot twist: I got here first. For once.");
        await sage("Twenty-four Seals. Both of us. Can you believe that?");
        await sage("You know what I've been writing? My story. The whole thing. Since the Lab.");
        await sage("I kept waiting for the part where it stops being boring. Where I become Lexa.");
        await sage("And then in the Cutting Room, guarding that door, I figured it out.");
        await sage("It was never boring. I lost. I got back up. I said sorry. I made a friend out of a villain.");
        await sage("That's not Lexa's story. It's not yours either.");
        await sage("My story's not boring. It's MINE.");
        const p = await choose(["It's a great story.", "I always knew it."]);
        await sage(p === 0 ? "It IS, right? And it needs a big final battle. You know what's coming." : "You did. You really did. ...Ugh, don't make me cry before the battle.");
        await sage("One more. Our last rival battle. Before you go in there and win the whole thing.");
        await sage("No holding back. I'll know if you do. And I'll be SO mad.");
        TB.setFlag("ANT_SAGE_TALKED");
      } else await sage("Healed up? Good. Round two. Or three. I'm not counting. I'm totally counting.");
      await sage("Ready? Plot twist: I'm gonna win.");
      const team = [nick(raw("Spindash", 95), "Zoomies"), nick(raw("Mythdane", 95), "Sir Snacks"), nick(raw("Wisdomhelm", 96), "Professor Hoot Jr."),
        nick(raw("Kaizotter", 96), "Cap'n Splash"), nick(raw("Cowlord", 96), "Mr. Brooding"), rivalMon(97)];
      const r = await TB.battle({ bg: "night", noWhiteout: true,
        trainer: { name: "SAGE", look: L.sage, team, prize: 5000, lastLine: "Okay, buddy. Since the circle in the air. Let's finish it right.",
          winLines: ["...Yeah. Yeah, okay. That's fair. That was AMAZING.", "I'm not even mad. Okay, I'm a little mad. But mostly proud."],
          loseLines: ["I... won? I won! I WON! Okay. Okay. Go heal up and come back.", "You're still going in there. I'll be right here. I'm not going anywhere."] } });
      if (r !== "win") { if (r === "lose") { TB.healParty(); await fadeTo("ant_gate", 8, 5, "up"); await sage("Lobby nurse is through the doors after you beat me. ...Which you haven't. So, here. I patched you up myself."); } return; }
      TB.setFlag("RIVAL_FINAL");
      await sage("Go in there and win. Then come out and tell me everything.");
      await sage("And {PLAYER}? When you get to the top... Lexa's going to be there.");
      await sage("Beat her for me. No. Wait. Beat her for YOU. That's the whole point.");
      await TB.moment("SP-PRO-27");
      await say("(Sage stands aside. The giant bookends slide open.)");
      TB.moment(null);
      TB.save();
    },
    // ---------- PRO-M12: "The Grand Anthology" ----------
    async lobby() {
      TB.setFlag("ANT_LOBBY_SEEN");
      await mm("Welcome, Echoweaver, to the Grand Anthology.");
      await mm("Six Realm Champions. Six chapters. Then the Grand Champion. No breaks.");
      await mm("Once you begin, the book does not close until you finish it. Or it finishes you.");
      await mm("...That sounded scarier than I meant. You'll just be sent back to the Lobby.");
      await say("ANTHOLOGY INK CLERK", "Last chance for supplies! Tonics! Ink! Buns? No buns. Sorry.");
      await say("LOBBY NURSE", "Rest here first. Every chapter's harder than the last.");
    },
    async usher() {
      if (TB.flag("CHAMPION")) { await mm("Grand Champion. The Hall of Stories will always have your page."); return; }
      if (TB.flag("ANT_BEGUN")) { await mm("Chapter " + (nextHall() + 1) + " awaits at the top of the stairs. Your place in the book is kept."); return; }
      const p = await choose(["Begin the book", "Not yet"], "MR. MARGINALIA: Shall we begin?");
      if (p !== 0) { await mm("Take your time. Books are patient. Mostly."); return; }
      TB.setFlag("ANT_BEGUN");
      await mm("Then turn the first page. Up the stairs, Echoweaver. Chapter One.");
    },
    async clerk() {
      await say("ANTHOLOGY INK CLERK", "Last chance for supplies!");
      await TB.shop(["tonic", "grandtonic", "hotcocoa", "fineink", "gildedink"]);
    },
    async nurse() {
      TB.healParty(); S().lastHeal = { map: "ant_lobby", x: 7, y: 7 };
      await say("LOBBY NURSE", "All rested. Every chapter's harder than the last, so don't forget to stock up.");
    },
    // ---------- PRO-M13 to PRO-M18: the six Realm Champions ----------
    async champion(i) {
      const hl = HALLS[i];
      if (champ(i)) { await say(hl.speaker, hl.win[hl.win.length - 1]); return; }
      if (hl.pre) await say(hl.pre);
      for (const l of hl.intro) await say(hl.speaker, l);
      const r = await TB.battle({ bg: "night", noWhiteout: true,
        trainer: { name: hl.speaker, look: L[hl.look] || L.sage, team: hl.team(), prize: 8000, winLines: [hl.win[0]], loseLines: hl.lose } });
      if (r !== "win") { if (r === "lose") { await TB.whiteout(); await mm("The book has closed on you for now. Your place is kept. Rest, and return to Chapter " + (i + 1) + "."); } return; }
      TB.setFlag("CHAMP_" + (i + 1));
      for (const l of hl.win.slice(1)) await say(hl.speaker, l);
      await say("(The doors at the top of the hall swing open.)");
      TB.save();
    },
    // ---------- PRO-M19: The Last Chapter, Grand Champion Lexa ----------
    async lexa() {
      if (TB.flag("CHAMPION")) {
        if (!TB.flag("CREDITS_DONE")) return;
        await lexa("The Ferry won't wait forever. Neither will Edmund. Go home first. Then go.");
        return;
      }
      if (!TB.flag("ANT_LEXA_TALKED")) {
        await say("(Lexa stands with her back to you, looking out at the six Realms below, each a coloured island in the Margin. She still wears the grey coat.)");
        await lexa("Sage beat you once. In the Library. On the first day.");
        await lexa("They told me. In a letter. Three pages about that battle.");
        await lexa("They never write to me. They wrote to me about you.");
        await say("(She turns around.)");
        await lexa("I was hard on Sage. I know. When I was fifteen, I walked the Realms alone.");
        await lexa("I got lost in Hollowmere. Nearly erased in Respawn Reach. Nobody came.");
        await lexa("I didn't want Sage to be alone like that. So I tried to make them stop.");
        await lexa("But they weren't alone. They had you. I didn't see it.");
        const p = await choose(["Sage is amazing.", "Tell Sage that."]);
        await lexa(p === 0 ? "I know. I've always known. I just never said it." : "...I will. After this. Promise.");
        TB.setFlag("ANT_LEXA_TALKED");
      }
      await lexa("Now. You walked every Realm. So did I. One Echo from each, on my team.");
      await lexa("Six Realms. One story each. Let's see whose story is stronger.");
      await lexa("Don't hold back. Sage would never forgive either of us.");
      let lastIdx = 0;
      const team = [raw("Lochleviath", 98), raw("Vortexx", 98), raw("Duskwarden", 99), raw("Worldmaw", 99), raw("Hyperolin", 99), raw("Kyubirai", 100)];
      await TB.moment("SP-PRO-28");
      TB.moment(null);
      const r = await TB.battle({ bg: "night", noWhiteout: true,
        trainer: { name: "GRAND CHAMPION LEXA", look: L.lexa || L.sage, team, prize: 20000, lastLine: "Kyubirai. My first partner. We walked every Realm. Show them.",
          winLines: ["..."], loseLines: ["Not yet. But close. Closer than anyone. Come back."] },
        onTurn: async (B) => {
          if (B.foeIdx === lastIdx) return;
          lastIdx = B.foeIdx;
          if (B.foeIdx === 1) await say("LEXA", "Good. Again.");
          if (B.foeIdx === 4) await say("(A small smile. The first one.) ...You're enjoying this.");
        } });
      if (r !== "win") { if (r === "lose") { await TB.whiteout(); await mm("So close to the last page. Your place is kept. Rest, and return to the Top Page."); } return; }
      await lexa("I lost. It's been a long time. I forgot it doesn't feel bad. Not like this.");
      await lexa("You're the Grand Champion, {PLAYER}. Your story is the one they'll tell.");
      TB.setFlag("CHAMPION");
      await say("(Sage bursts through the doors at a run, way too fast, and has to grab a column to stop.)");
      await sage("Did you WIN? You won! You WON! I heard it from the stairs!");
      await say("(Sage hugs you so hard {RIVAL_STARTER} falls off their head. Then Sage sees Lexa.)");
      await sage("...Hey, Lex.");
      await lexa("Sage. Your letter was three pages.");
      await sage("...You read it?");
      await TB.moment("SP-PRO-29");
      await lexa("Eleven times.");
      await say("(She finally takes the grey coat off and drapes it over Sage's shoulders.)");
      await lexa("I'm proud of you. I should have said it a long time ago.");
      TB.moment(null);
      await sage("...Plot twist. I'm not crying. It's dusty in here.");
      await lexa("It is very dusty.");
      await say("(It is not dusty.)");
      await mm("Grand Champion {PLAYER}. Please step to the Hall of Stories.");
      await TB.moment("SP-PRO-30");
      await say("(A glowing book opens. You and your whole party are drawn onto its page in ink, then in colour. The page turns, and the credits begin.)");
      TB.moment(null);
      TB.save();
      await this.theEnd();
    },
    // ---------- PRO-M20: "The End?" and PRO-M21: "The Seven Realms" ----------
    async theEnd() {
      await credits();
      TB.healParty();
      TB.save();
      await notice("Your story has been saved.");
      S().antNight = 1;
      await fadeTo("ant_top", 6, 6, "up");
      await say("(The Top Page, at night. Storm clouds have rolled in over the Margin. Sage and Lexa are talking by the open wall. Thunder. Every light in the tower goes red, then white.)");
      await sage("Uh. Is that part of the ceremony? Lex? Is that part of the...");
      await lexa("No.");
      await TB.moment("SP-PRO-31", "shake");
      await say("(White paper strips swirl in through the open pages. The Editor steps out of them. His suit is torn. His mask is cracked down the middle. The red pen glows brighter than ever.)");
      TB.moment(null);
      await ed("Congratulations, Grand ~~Champion~~ ...Champion.");
      await ed("The whole world is watching the Anthology tonight. Every story, looking here.");
      await ed("All that attention. All that ~~love~~ power. In one place.");
      await ed("It is enough. Enough to cut one last line. Straight up.");
      await lexa("{PLAYER}. He's going to use the Anthology itself. Stop him.");
      await sage("We're with you. Both of us. Go!");
      await ed("I don't need to win, {PLAYER}. I just need you to ~~stop me~~ ...try.");
      // this battle can't be lost: if your team faints, Lexa steps in and everyone revives at half HP
      let lastIdx = 0, r = "lose";
      const full = [raw("Cowlord", 96), raw("Tsukikage", 96), raw("Nightchupa", 97), raw("Symbiax", 97), raw("Ragnarow", 98)];
      for (let tries = 0; tries < 4 && r !== "win"; tries++) {
        const team = full.filter((m) => m.hp > 0); // a second try picks up where the first left off
        lastIdx = 0;
        r = await TB.battle({ bg: "night", noWhiteout: true,
          trainer: { name: "THE EDITOR", look: L.editor, team, prize: 0, lastLine: "Do you hear it? It's been talking to me for years. It says Hush is waiting.",
            winLines: ["Yes. Yes, that's ~~enough~~ ...that's enough."], loseLines: ["..."] },
          onTurn: async (B) => { if (B.foeIdx !== lastIdx) { lastIdx = B.foeIdx; await say("(Under the music, a whisper that isn't his voice: a soft, deep giggle.)"); } } });
        if (r !== "win") {
          await lexa("Get up. I've got you.");
          S().party.forEach((m) => { m.hp = Math.max(1, Math.floor(m.maxhp / 2)); m.status = null; });
          await say("(Lexa's Kyubirai cries out. Your Echoes get back up with half their HP.)");
          if (tries === 3) r = "win";
        }
      }
      await say("(The Editor stumbles back to the edge of the open wall. He's smiling under the cracked mask.)");
      await ed("You did exactly what I needed. Again. Every eye in the Realms. On this tower.");
      await ed("One beam of story. Pointed ~~down~~ up.");
      await TB.moment("SP-PRO-32", "flash");
      await say("(He stabs the red pen into the floor. A pillar of red light bursts up through the Top Page, into the storm, straight through the clouds.)");
      TB.moment(null);
      await sage("{PLAYER}! The clouds! They're... OPENING!");
      await ed("Six lands below... and ONE ABOVE.");
      await ed("I'm coming, Hush. I'm ~~sorry~~ coming.");
      await say("(He steps into the beam. It lifts him up and up, a white shape shrinking into the red, until he's gone.)");
      await lexa("EDMUND!");
      await say("(Too late.)");
      await TB.moment("SP-PRO-33");
      await say("(The storm clouds tear open like paper. Behind them, under a huge red moon, something rises: a cluster of floating islands, rope bridges swaying, and on the highest one a tall, old movie palace. Its marquee sign flickers on, bulb by bulb.)");
      await say("NARRATOR", "IN A WORLD... where six Realms were all there was...");
      await say("NARRATOR", "...one story waited above the storms. Sealed. Forgotten. Unfinished.");
      await say("NARRATOR", "Until tonight.");
      await say("(The marquee sign finishes lighting: NOW SHOWING.)");
      TB.moment(null);
      await say("(Every Lorebook in the tower flips open on its own. The seventh tab, blank for the whole game, fills in with blood-moon red: THE MIDNIGHT MARQUEE.)");
      await notice("A new Realm has appeared in your Lorebook.");
      await sage("The rhyme. The RHYME. It was REAL. Pip is going to be unbearable.");
      await lexa("...The red light over the village. All those stormy nights. It was always there.");
      await say("(TALEBORN: THE ~~SIX~~ SEVEN REALMS)");
      await TB.moment("SP-PRO-34");
      await say("(A deep horn sounds from the sky. Out of the clouds sails a ghostly airship with tattered sails, lanterns glowing green. It docks at the open wall of the Top Page with a creak. The name on its side: THE NIGHT FERRY.)");
      TB.moment(null);
      await lexa("{PLAYER}. Wait.");
      await say("(Lexa takes something from her coat pocket. A worn paper ticket, edged in red.)");
      await lexa("Years ago, when I won the Anthology, an old man in the Lobby gave me this.");
      await lexa("He said, \"For when the Champion after you needs it.\" I thought he was confused.");
      await lexa("I've kept it for six years. I never knew why. Now I do.");
      await lexa("It's yours. You're the Champion. And you're the one who finishes stories.");
      TB.give("ferryticket", 1);
      TB.setFlag("CREDITS_DONE");
      await notice("Got the Night Ferry Ticket!");
      await sage("Edmund's up there. With whatever was whispering to him.");
      await sage("You're going. I can see it on your face. Plot twist: so is everyone you love.");
      await lexa("Go home first. Tell your grandfather. He deserves to be there.");
      await lexa("And {PLAYER}... thank you. For being there for Sage. When I wasn't.");
      S().antNight = 0;
      S().coins = (S().coins || 0) + 10000;
      try { localStorage.setItem("taleborn_seven_realms", "1"); } catch (e) { /* private window */ }
      await fadeTo("bakery", 7, 5, "down");
      await say("(You wake up in your bed above the bakery. Downstairs, Grandpa is already up.)");
      await this.grandpa();
      TB.save();
    },
    async grandpa() {
      if (TB.flag("ANT_GRANDPA")) return;
      TB.setFlag("ANT_GRANDPA");
      await say("GRANDPA", "Sprout. I saw it. The whole village saw it. That red light.");
      await say("GRANDPA", "He went up there, didn't he. After Hush.");
      const p = await choose(["I'm going after him.", "Will you come?"]);
      await say("GRANDPA", p === 0 ? "Not without me, you're not. Forty years I waited. I'm done waiting." : "Try and stop me. I'll pack rye. He'll complain it's dry.");
      await say("GRANDPA", "When you find him, call me on the Pageturner. I'll come running. Slowly. But running.");
      await say("(The Night Ferry is docked at the Top Page of the Grand Anthology. Take the Rift Gate there when you're ready.)");
    },
    // the Night Ferry (the Midnight Marquee replaces this when it's built)
    async ferry() {
      if (!TB.flag("CREDITS_DONE")) return;
      await say("(The Night Ferry creaks at the dock, lanterns glowing green. The gangplank is down.)");
      if (TB.MAR && TB.MAR.board) return TB.MAR.board();
      await say("(Its crew isn't aboard yet. Come back soon.)");
    },
    journalRows() {
      const rows = [];
      if (!TB.flag("RIVAL_FINAL")) rows.push({ label: "○ My Story", sub: "Sage is waiting at the Anthology gate" });
      else if (!TB.flag("CHAMPION")) {
        HALLS.forEach((h, i) => rows.push({ label: (champ(i) ? "✓ " : "○ ") + "Chapter " + (i + 1) + ": " + h.speaker, sub: h.name, dim: champ(i) }));
        rows.push({ label: "○ The Last Chapter: Grand Champion Lexa", sub: "The Top Page" });
      } else if (!TB.flag("CREDITS_DONE")) rows.push({ label: "○ The End?", sub: "The Top Page" });
      else rows.push({ label: "○ The Night Ferry", sub: "Docked at the Top Page of the Grand Anthology" });
      return rows;
    },
  };
  TB.ITEMS.ferryticket = TB.ITEMS.ferryticket || { name: "Night Ferry Ticket", desc: "A worn paper ticket edged in red. ADMIT ONE: THE MIDNIGHT MARQUEE.", key: true, price: 0 };
  TB.ITEMS.grandtonic = TB.ITEMS.grandtonic || TB.ITEMS.tonic;

  // Journal: inside the Grand Anthology
  const prevJournal = TB.SAK.journal;
  TB.SAK.journal = async function () {
    if (!TB.world.map || TB.world.map.realm !== "The Grand Anthology") return prevJournal.call(TB.SAK);
    await TB.listScene("Journal: The Grand Anthology", TB.ANT.journalRows(), { per: 8, rh: 100, footer: "X: back" });
  };
})(window.TB);

// Taleborn: Interlude III (story/01_PROLOGUE_HUB_AND_FINALE.md PRO-M08 to PRO-M10).
// "Six Lights in the Margin": at 6 Taleshards the Rift Gate runs the Editor's theft, then the Cutting Room
// (six cut rooms, each with a vanishing ink path and an Admin rematch) and the Final Cut with Erazor.
// Levels follow the Realm ladder (Hollowmere's Pacts are Lv 94): Admins Lv 92 to 95, the Editor 94 to 96, Erazor 97.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const K = TB.KIT("The Cutting Room", { battleBg: "night", floor: "#fbfbf8", floor2: "#efefea", wall: "#2a2a34", carpet: "#c8343a" });
  const { raw, G, rect, put, strs, room, fadeTo } = K;
  const L = TB.LOOKS;
  L.editor = L.editor || { shirt: "#f8f8f8", pants: "#ececec", hair: "#fdfdfd", skin: "#fdfdfd" };
  L.redacted = L.redacted || { shirt: "#fdfdfd", pants: "#f0f0f0", hair: "#e8e8e8", skin: "#f4f4f4" };
  const il3 = () => S().il3 || 0; // 1 the Rift Gate at night, 3 dawn at home
  const ed = (t) => say("THE EDITOR", t);
  const sage = (t) => say("SAGE", t);

  // ---------- home: night at the Rift Gate, dawn afterwards ----------
  const vOverlay = TB.MAPS.village.overlay;
  TB.MAPS.village.overlay = function () {
    if (vOverlay) vOverlay.apply(this, arguments);
    if (il3() === 1) { ctx.fillStyle = "rgba(14,18,52,0.42)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); }
    if (il3() === 3) { ctx.fillStyle = "rgba(255,170,90,0.14)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); }
  };
  TB.MAPS.village.npcs.push(
    { id: "il3_grandpa", x: 16, y: 6, look: L.grandpa, dir: "up", cond: () => il3() === 1 || il3() === 3, talk: async () => { await say("GRANDPA", il3() === 3 ? "He's still in there, sprout. Still in there." : "Doors that open by themselves usually have someone waiting."); } },
    { id: "il3_prof", x: 19, y: 5, look: L.professor, dir: "up", cond: () => il3() === 1 || il3() === 3, talk: async () => { await say("PROFESSOR", il3() === 3 ? "Gertrude has her map back! Footnote: I may cry again." : "Six lights at once! Footnote: I'm not sure that's good!"); } },
    { id: "il3_sage", x: 17, y: 6, look: L.sage, dir: "up", cond: () => il3() === 1 || il3() === 3, talk: async () => { await sage(il3() === 3 ? "We did it. Together. Like I said in the bakery." : "Plot twist... is that a DOOR?"); } },
    { id: "il3_shush", x: 18, y: 7, look: L.shush, dir: "up", cond: () => il3() === 3, talk: async () => { await say("ADMIN SHUSH", "...Thank you. Nothing to see here. Just... grateful."); } });

  // ---------- the Cutting Room ----------
  // The central reel: six cut rooms along the top wall and the Final Cut door in the middle.
  const ROOMS = [
    { key: "kage", map: "cut_kage", name: "The Torn Dojo", door: 2, look: "kage", redacted: true, floor: "#f2ead8", carpet: "#3a3a5a" },
    { key: "null", map: "cut_null", name: "The Cardboard City", door: 5, look: "null", floor: "#e8d8b8", carpet: "#c84a3a" },
    { key: "smudge", map: "cut_smudge", name: "The Smeared Set", door: 8, look: "smudge", redacted: true, floor: "#e4e4e4", carpet: "#6a6a6a" },
    { key: "oblivia", map: "cut_oblivia", name: "The Cracked Temple", door: 12, look: "oblivia", floor: "#f0ece0", carpet: "#7a6a4a" },
    { key: "undo", map: "cut_undo", name: "The Corrupted Level", door: 15, look: "undo", floor: "#d8e8f8", carpet: "#c83ac8" },
    { key: "shush", map: "cut_shush", name: "The Fake Forest", door: 18, look: "shush", redacted: true, floor: "#c8d8c0", carpet: "#3a5a3a" },
  ];
  const won = (k) => TB.flag("ADMIN_" + k.toUpperCase() + "_REMATCH");
  const allWon = () => ROOMS.every((r) => won(r.key));
  {
    const W = 21, H = 13, g = G(W, H, "F");
    rect(g, 0, 0, W - 1, 0, "W"); rect(g, 0, 0, 0, H - 1, "W"); rect(g, W - 1, 0, W - 1, H - 1, "W"); rect(g, 0, H - 1, W - 1, H - 1, "W");
    rect(g, 9, 1, 11, 11, "c"); rect(g, 1, 3, 19, 3, "c");
    for (const r of ROOMS) { put(g, r.door, 0, "c"); put(g, r.door, 1, "c"); put(g, r.door, 2, "c"); }
    put(g, 10, 0, "c");
    for (const [x, y] of [[4, 7], [16, 7], [4, 10], [16, 10]]) put(g, x, y, "K");
    TB.MAPS.cut_reel = {
      name: "The Cutting Room", indoor: true, realm: "The Cutting Room", tiles: strs(g), battleBg: "night",
      floor: "#fbfbf8", floor2: "#efefea", wall: "#2a2a34", carpet: "#c8343a",
      overlay: (cx, cy, t) => { // film strips and paper ribbons hanging from the dark
        ctx.fillStyle = "rgba(20,20,30,0.10)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM);
        ctx.strokeStyle = "rgba(40,40,50,0.35)"; ctx.lineWidth = 3;
        for (let i = 0; i < 7; i++) { const x = ((i * 173 - cx * 0.3) % (TB.W / TB.ZOOM + 80)) - 40; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + Math.sin(t + i) * 8, 60 + (i % 3) * 20); ctx.stroke(); }
      },
      warps: [
        ...ROOMS.map((r) => ({ x: r.door, y: 0, to: r.map, tx: 5, ty: 7, dir: "up",
          cond: () => TB.flag("CUT_GRUNT_PASS") && !won(r.key), blockedText: won(r.key) ? ["(The room has folded shut like a closed book.)"] : ["REDACTOR GRUNT", "Halt! You need a pass for that hall. ...Talk to me first."] })),
        { x: 10, y: 0, to: "cut_final", tx: 7, ty: 9, dir: "up", cond: () => allWon(), blockedText: ["(A seventh door, sealed with red ink. It won't open until all six cut rooms are closed.)"] },
      ],
      objects: [{ x: 10, y: 1, draw: (px, py, t) => { ctx.fillStyle = allWon() ? "rgba(220,40,50," + (0.5 + Math.sin(t * 4) * 0.3) + ")" : "rgba(120,30,40,0.5)"; ctx.fillRect(px + 8, py - 40, 48, 40); } }],
      npcs: [
        { id: "cr_sage", x: 10, y: 7, look: L.sage, dir: "down", talk: () => TB.IL3.restStop() },
        { id: "cr_grunt", x: () => (TB.flag("CUT_GRUNT_PASS") ? 8 : 10), y: 3, look: L.grunt, dir: "down", talk: () => TB.IL3.grunt() },
        { id: "cr_kage", x: 12, y: 8, look: L.kage, dir: "left", cond: () => won("kage"), talk: async () => { await say("KAGE", "I'm guarding Sage. That's what rivals do. ...We still have a rematch in Sakuraden."); } },
        { id: "cr_smudge", x: 8, y: 8, look: L.smudge, dir: "right", cond: () => won("smudge"), talk: async () => { await say("SMUDGE", "Why did the eraser cross the road? ...I don't know yet. I'm workshopping it. Hee."); } },
        { id: "cr_shush", x: 11, y: 9, look: L.shush, dir: "up", cond: () => won("shush"), talk: async () => { await say("SHUSH", "Sage gave me a snack. It's dark in here. But it's less dark next to Sage."); } },
      ],
      onEnter: async () => { TB.banner("The Cutting Room"); },
    };
  }

  // each cut room: a white "cut" gap across the middle that an ink pot draws back in
  const fills = () => (S().cutFill = S().cutFill || {});
  function applyFill(i) {
    const m = TB.MAPS[ROOMS[i].map], f = !!fills()[i];
    m.tiles = m.tiles.map((row, y) => (y === 4 ? row.split("").map((c, x) => (x > 0 && x < row.length - 1 ? (f ? "c" : "x") : c)).join("") : row));
  }
  ROOMS.forEach((r, i) => {
    room(r.map, { name: r.name, w: 11, h: 9, exit: { map: "cut_reel", x: r.door, y: 2 }, floor: r.floor, floor2: r.floor, wall: "#2a2a34", carpet: r.carpet,
      build: (g) => { rect(g, 1, 4, 9, 4, "x"); put(g, 1, 1, "K"); put(g, 9, 1, "K"); },
      extra: {
        realm: "The Cutting Room", battleBg: "night",
        objects: [
          { x: 2, y: 6, draw: (px, py, t) => { if (!fills()[i]) { TB.rr(px + 18, py + 18, 28, 34, 8, "#2a2030", "#14101a", 3); ctx.fillStyle = "#3a6aff"; ctx.fillRect(px + 24, py + 12, 16, 8); } }, use: () => TB.IL3.inkPot(i) },
          ...(r.key === "smudge" ? [{ x: 9, y: 2, draw: (px, py, t) => { if (!TB.flag("CUT_MASTERINK")) { ctx.fillStyle = "rgba(255,230,120," + (0.5 + Math.sin(t * 5) * 0.4) + ")"; ctx.fillRect(px + 26, py + 26, 12, 12); } }, use: () => TB.IL3.masterInk() }] : []),
        ],
        npcs: [{ id: "cut_" + r.key, x: 5, y: 1, look: r.redacted ? L.redacted : L[r.look], dir: "down", cond: () => !won(r.key), talk: () => TB.IL3.admin(i) }],
        onEnter: async () => { applyFill(i); TB.banner(r.name); },
      } });
  });

  // the Final Cut: a round white room under a giant projector
  room("cut_final", { name: "The Final Cut", w: 15, h: 11, exit: { map: "cut_reel", x: 10, y: 2 }, floor: "#ffffff", floor2: "#f4f4f4", wall: "#1a1a22", carpet: "#c8343a",
    build: (g) => { rect(g, 1, 1, 3, 2, "K"); rect(g, 11, 1, 13, 2, "K"); },
    extra: {
      realm: "The Cutting Room", battleBg: "night",
      overlay: (cx, cy, t) => {
        if (TB.flag("INTERLUDE_3_DONE")) return;
        const cols = ["#ff8ab8", "#e83a3a", "#f4f4f4", "#f2c232", "#3ae07a", "#2a3a9a"];
        const ox = 7 * 64 + 32 - cx, oy = 2 * 64 - cy;
        cols.forEach((c, i) => { const a = t * 0.6 + (i * Math.PI) / 3; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(ox + Math.cos(a) * 70, oy + Math.sin(a) * 24, 9, 0, Math.PI * 2); ctx.fill(); });
      },
      npcs: [{ id: "fc_editor", x: 7, y: 3, look: L.editor, dir: "down", cond: () => !TB.flag("INTERLUDE_3_DONE"), talk: () => TB.IL3.finalCut() }],
      onEnter: async () => { TB.banner("The Final Cut"); },
    } });

  // ---------- Admin rematch teams ----------
  const TEAMS = {
    kage: { name: "REDACTED KAGE", team: () => [raw("Kagetsune", 93)], win: ["..."] },
    null: { name: "ADMIN NULL", team: () => [raw("Cowlord", 92), raw("Symbiax", 93), raw("Cackleyena", 93), raw("Markomega", 94)], win: ["Defeated mid-monologue. The story of my LIFE."] },
    smudge: { name: "REDACTED SMUDGE", team: () => [raw("Contraptor", 92), raw("Whirlspin", 93), raw("Vaultduck", 93), raw("Absorbo", 94)], win: ["..."] },
    oblivia: { name: "ADMIN OBLIVIA", team: () => [raw("Chainfang", 93), raw("Anubix", 93), raw("Wisdomhelm", 94), raw("Lunarch", 94)], win: ["You fight with honor. I'll give you that. Grudgingly."] },
    undo: { name: "ADMIN UNDO", team: () => [raw("Mazemaw", 93), raw("Stackit", 93), raw("Craftitan", 94), raw("Pelletron", 94)], win: ["RAGE QUIT! I'm... I'm rage quitting!"] },
    shush: { name: "REDACTED SHUSH", team: () => [raw("Spinechupa", 93), raw("Mothmaw", 94), raw("Plesiosovran", 94), raw("Reanimator", 95)], win: ["..."] },
  };

  async function restAtSage() {
    TB.healParty();
    await fadeTo("cut_reel", 10, 8, "up");
    await sage("Hey. Hey! You're back. Try again. I believe in you. Loudly.");
  }

  // ---------- the Editor's battle: Erazor's Outline Timer ----------
  async function editorBattle() {
    const team = [raw("Cowlord", 94), raw("Tsukikage", 94), raw("Barbfiend", 95), raw("Ragnarow", 95), raw("Symbiax", 96), raw("Erazor", 97)];
    const erased = new Map(); // Echo -> HP it had when its outline was rubbed out
    let lastIdx = 0, cracked = false, warned = false;
    const isErazor = (B) => B.foeIdx === team.length - 1;
    const r = await TB.battle({ bg: "night", noWhiteout: true,
      trainer: { name: "THE EDITOR", look: L.editor, team, lastLine: "Erazor. Everything. ~~Now~~ Now!", prize: 0,
        winLines: ["No. No, no, no. I was so ~~close~~ ..."], loseLines: ["..."] },
      hud: (B) => "OUTLINE TIMER  " + (3 - ((B.turn || 0) % 3)) + "   Erased: " + erased.size,
      onTurn: async (B) => {
        if (!warned) { warned = true; await say("(OUTLINE TIMER: every 3 turns Erazor rubs out the outline of one of your benched Echoes. A Toon or Radiant move draws one back in.)"); }
        if (B.foeIdx !== lastIdx) {
          lastIdx = B.foeIdx;
          if (B.foeIdx === 1) await ed("You fight like Wren. Stubborn. ~~Kind~~ Stubborn.");
          if (B.foeIdx === 3) await ed("Why won't you just ~~stop~~ let me finish?");
          if (isErazor(B)) await say("SAGE", TB.fill("{PLAYER}! Its chains! The red ink! Hit the CHAINS!"));
        }
        // a Toon or Radiant move re-draws one erased Echo
        if (erased.size && (B.lastMyType === "Toon" || B.lastMyType === "Radiant")) {
          const [m, hp] = erased.entries().next().value; erased.delete(m); m.hp = hp; B.lastMyType = null;
          await say("(" + TB.monName(m) + "'s outline is drawn back in! It can battle again.)");
        }
        if (isErazor(B) && !cracked && B.foe().hp < B.foe().maxhp / 2) {
          cracked = true;
          await say("(The red ink chains crack. Erazor's eyes clear. It turns its huge head and looks at the Editor.)");
          if (erased.size) { for (const [m, hp] of erased) m.hp = hp; erased.clear(); await say("(Every outline Erazor rubbed out draws itself back in.)"); }
        }
        if ((B.turn || 0) % 3 === 0) {
          if (!isErazor(B)) {
            const d = Math.max(1, Math.floor(B.me.maxhp * 0.14));
            B.me.hp = Math.max(0, B.me.hp - d); B.flash.me = 0.5;
            await say("(Erazor lunges in from the shadows, chains rattling, and scrubs at " + TB.monName(B.me) + "!)");
          }
          const bench = S().party.filter((m) => m !== B.me && m.hp > 0 && !erased.has(m));
          // never rub out the last Echo you could switch to, and never more than two at once
          if (bench.length > 1 && erased.size < 2 && !cracked) {
            const m = bench[Math.floor(Math.random() * bench.length)];
            erased.set(m, m.hp); m.hp = 0;
            await say("(Erazor rubs out " + TB.monName(m) + "'s outline! It can't be switched in until it's drawn back in.)");
          }
        }
      } });
    for (const [m, hp] of erased) m.hp = hp;
    return r;
  }

  TB.IL3 = {
    // ---------- PRO-M08: Six Lights in the Margin ----------
    async start() {
      await say("(Your Pageturner buzzes. PROFESSOR INKWELL is calling.)");
      await say("PROFESSOR", "{PLAYER}! The Lorebook! Is yours glowing? Mine's glowing! Everything's glowing!");
      await say("PROFESSOR", "All six Taleshards are safe. All six at once. That's never happened. Ever!");
      await say("PROFESSOR", "Come to the Rift Gate. Footnote: bring Sage. Bring snacks. Bring everyone!");
      S().il3 = 1;
      await fadeTo("village", 17, 5, "up");
      await TB.moment("SP-PRO-21");
      await say("(The Rift Gate at night. Grandpa, the Professor and Sage are there.)");
      await say("(The six Taleshard Echoes in your bag rise into the air on their own: pink, red, black-and-white, gold, green, dark blue.)");
      TB.moment(null);
      await say("PROFESSOR", "The Taleshard Echoes! They're resonating with the real ones, in all six Realms!");
      await say("(Six beams of colored light shoot out into the Margin. Where they cross, the white blankness folds open like a page being turned. A huge door of light floats in the Margin.)");
      await sage("Plot twist... is that a DOOR?");
      await say("PROFESSOR", "A door in the Margin! I've read about this! I think! Footnote: I'm not sure!");
      await say("GRANDPA", "...I don't like this. Doors that open by themselves usually have someone waiting.");
      await say("(The music cuts. A slow clap echoes from the Margin.)");
      await ed("Bravo. Bra~~vo~~.");
      await say("(He floats down on a strip of white paper, mask on, red pen glowing.)");
      await ed("Six Taleshards, all recovered. All glowing at once. All in one ~~place~~ beam.");
      await ed("Do you know how long I tried to find them myself? Years.");
      await ed("The Index Page showed me where they were. It did not show me how to ~~take~~ wake them.");
      await ed("Only an Echoweaver the Realms trust can do that. So I let you.");
      await sage("You... LET us?");
      await ed("Every Admin who fought you. Every Taleshard you ~~saved~~ carried. I needed you to win.");
      await ed("Thank you, {PLAYER}. You have been an excellent ~~hero~~ courier.");
      await TB.moment("SP-PRO-22", "flash");
      await say("(He raises the red pen. The six beams bend toward it. In all six Realms, far away, the real Taleshards tear free and fly through the Margin into his hand.)");
      TB.moment(null);
      await say("PROFESSOR", "NO! He's pulling the real ones! Out of the Realms!");
      await say("GRANDPA", "Ed! EDMUND! Stop this!");
      await ed("~~Wren~~ ...I'm sorry. Truly. I am.");
      await say("(He steps through the door of light. It begins to close.)");
      const p = await choose(["After him!", "Sage, wait for me!"]);
      await sage(p === 0 ? "Right behind you! We're doing this TOGETHER, remember?" : "Waiting! Waiting! ...Okay, we've waited. GO!");
      await say("GRANDPA", "Sprout! The Realms will start to fade without their Taleshards. You don't have long!");
      await say("GRANDPA", "Bring them back. And bring HIM back, if you can.");
      await say("(You and Sage jump through just before the door seals.)");
      TB.setFlag("EDITOR_HAS_SHARDS");
      S().il3 = 0;
      S().lastHeal = { map: "cut_reel", x: 10, y: 8 };
      await fadeTo("cut_reel", 10, 10, "up");
      await TB.moment("SP-PRO-23");
      await say("(The Cutting Room. Floors of giant white pages. Film strips and paper ribbons hang from a dark ceiling. Six cut rooms branch off a central reel.)");
      TB.moment(null);
      await sage("This place is creepy. And I'm saying that as a person who loves creepy.");
      await sage("Six doors. Six Admins. I can feel them. Can you?");
      await sage("I'll stay at the center and guard the way out. Patch you up between rounds.");
      await sage("Don't argue! You're the one the Realms trust. I'm the one with snacks.");
      await say("(Sage's Rest Stop is open: talk to Sage to heal or buy snacks. The Journal lists the six rooms.)");
      TB.save();
    },
    async restStop() {
      if (TB.flag("INTERLUDE_3_DONE")) return;
      const p = await choose(["Rest up", "Snacks", "Bye"], "Sage's Rest Stop. Patent pending.");
      if (p === 0) { TB.healParty(); S().lastHeal = { map: "cut_reel", x: 10, y: 8 }; await sage("Patched up! Go get 'em."); }
      if (p === 1) { await sage("Snacks! Ink! Things I found in my hoodie!"); await TB.shop(["tonic", "hotcocoa", "fineink", "gildedink"]); }
      if (p === 2 && allWon()) await sage("That's it. The seventh door. That's where he is. The Final Cut.");
    },
    async grunt() {
      if (TB.flag("CUT_GRUNT_PASS")) { await say("REDACTOR GRUNT", "I didn't see you. I'm not even here. I'm on break. Forever."); return; }
      await say("REDACTOR GRUNT", "Halt! No one passes without... uh... a pass.");
      await say("REDACTOR GRUNT", "You don't have a pass? ...Honestly I don't either. Go ahead.");
      TB.setFlag("CUT_GRUNT_PASS");
    },
    async inkPot(i) {
      if (fills()[i]) { await say("(An empty ink pot. The path it drew is holding.)"); return; }
      await say("(A heavy pot of blue ink. The floor ahead has been cut away into blank white.)");
      const p = await choose(["Tip it over the gap", "Leave it"]);
      if (p !== 0) return;
      fills()[i] = true; applyFill(i);
      await say("(Ink floods across the blank strip and draws the floor back in. The way is open!)");
    },
    async masterInk() {
      if (TB.flag("CUT_MASTERINK")) return;
      TB.setFlag("CUT_MASTERINK"); TB.give("masterink", 1);
      await say("(Behind a smeared backdrop: a hidden shelf of ink pots, and one that glows gold.)");
      await notice("Got a Master Ink! It can't miss. Save it for something special.");
    },
    async admin(i) {
      const r = ROOMS[i], T = TEAMS[r.key];
      if (!fills()[i]) { await say("(Across the blank gap, someone waits. You can't reach them yet.)"); return; }
      if (r.key === "kage") {
        await say("REDACTED KAGE", "You again. The friendship kid.");
        await say("REDACTED KAGE", "You know what friendship got me? Nothing. A blank. Like everything here.");
        await say("REDACTED KAGE", "One more duel. One-on-one. No helping.");
      } else if (r.key === "null") {
        await say("ADMIN NULL", "AH. The meddler arrives. Let me tell you of my GRAND design. It all began when I was");
        const p = await choose(["Let's just battle.", "Go on, I'll listen."]);
        await say("ADMIN NULL", p === 0 ? "INTERRUPTED. AGAIN. You are the WORST audience!" : "...Really? No one has ever... ahem. It began on a dark and stormy... oh, let's just battle, I'm too emotional.");
      } else if (r.key === "smudge") {
        await say("REDACTED SMUDGE", "Don't make a joke. Don't you dare make a joke.");
        const p = await choose(["Why did the eraser cross the road?", "(Stay silent.)"]);
        if (p === 0) { await say("REDACTED SMUDGE", "...STOP IT."); await say("(Behind the set, someone snorts.)"); } else await say("REDACTED SMUDGE", "Good. Silence. Finally.");
      } else if (r.key === "oblivia") {
        await say("ADMIN OBLIVIA", "Old stories. Old rules. Old gods telling everyone what to do.");
        await say("ADMIN OBLIVIA", "The Editor promised a world with no old stories. No rules. Freedom.");
        await say("ADMIN OBLIVIA", "But he stole the Taleshards. Even I can see that's just a new rule. His.");
      } else if (r.key === "undo") {
        await say("ADMIN UNDO", "Okay okay okay, this time I've got a cheat code. Infinite health. Ha!");
        await say("(A pop-up box appears: CHEAT DETECTED. Cheat removed. Have a nice day.)");
        await say("ADMIN UNDO", "WHAT? Even the GAME is against me?");
      } else {
        await say("REDACTED SHUSH", "Nothing to see here. Nothing at ALL. Especially not in the dark.");
        await say("REDACTED SHUSH", "No more mysteries. No more shadows. Only answers.");
      }
      const res = await TB.battle({ bg: "night", noWhiteout: true, duel: r.key === "kage",
        trainer: { name: T.name, look: r.redacted ? L.redacted : L[r.look], team: T.team(), winLines: T.win, loseLines: ["..."], prize: 6000 } });
      if (res !== "win") { if (res === "lose") await restAtSage(); return; }
      TB.setFlag("ADMIN_" + r.key.toUpperCase() + "_REMATCH");
      if (r.key === "kage") {
        await say("(The copy flutters apart into blank paper. A puff of smoke. The real Kage drops from the ceiling beams: navy scarf, no uniform.)");
        await say("KAGE", "...That was me. The old me. The one nobody picked.");
        await say("KAGE", "You beat it. Good. I never want to see it again.");
        await say("KAGE", "Go. I'll guard Sage at the center. That's what rivals do. ...We still have a rematch in Sakuraden.");
      } else if (r.key === "null") {
        await say("ADMIN NULL", "...The boss never listens to my speeches either. Maybe I'm on the wrong side.");
        if (TB.flag("CAP_NULL_REFORMING")) await say("ADMIN NULL", "You listened, back in Capeworth. Nobody else ever did. ...I think I'm already on the other side.");
      } else if (r.key === "smudge") {
        await say("(The copy crumples like a bad drawing. A small, rusty laugh comes from behind the set. The real Smudge peeks out, grinning.)");
        await say("SMUDGE", "...Hee. Was I really that grumpy? Don't answer that.");
        await say("SMUDGE", "Go get him. I'll be at the center telling Sage jokes. Badly. On purpose.");
      } else if (r.key === "oblivia") {
        await say("ADMIN OBLIVIA", "Perhaps the old stories are not chains. Perhaps they're... roots.");
      } else if (r.key === "undo") {
        await say("(Undo does not leave.)");
        await say("ADMIN UNDO", "...There's no quit button in here. Fine. GG. Good game. Ugh.");
      } else {
        await say("(The copy blanks out. A single flashlight clicks on in the fog. Okay, two. The real Shush, in his trench coat.)");
        await say("SHUSH", "Nothing to see here. Just me. The real one. I came to help.");
        await say("SHUSH", "Why is it so DARK in this room? Can I... can I walk out with you? It's really dark.");
        await say("(Shush follows you back to the central reel and sits next to Sage, who offers him a snack.)");
      }
      await notice("Cut rooms closed: " + ROOMS.filter((x) => won(x.key)).length + " / 6");
      await fadeTo("cut_reel", r.door, 2, "down");
      if (allWon()) await this.allSix();
      TB.save();
    },
    async allSix() {
      TB.setFlag("CUTTING_ROOM_CLEARED");
      await say("(The six cut rooms fold shut like closing books. At the end of the central reel, a seventh door opens. A red light flickers inside.)");
      await sage("That's it. That's where he is. The Final Cut.");
      await sage("I'm coming. Don't say no. I'll carry your bag. I'll cheer. I'll... I'm coming.");
      const p = await choose(["Together.", "Somebody has to guard the exit."]);
      if (p === 0) { S().il3Sage = 1; await sage("Together. Like I said in the bakery. I meant it."); }
      else await sage("Ugh. You're right. FINE. But I'm cheering so loud you'll hear it through the door.");
    },
    // ---------- PRO-M10: Final Cut ----------
    async finalCut() {
      await TB.moment("SP-PRO-24");
      await say("(A round room of white paper under a giant film projector. The six Taleshards float in a ring above the Editor.)");
      await say("(Below them, chained in ribbons of red ink, crouches a huge pink-and-grey eraser beast. Everything behind it is erased to blank white. Crumbs swirl around it like snow. Erazor.)");
      TB.moment(null);
      await ed("You beat all six of them. Of course you did. You always ~~win~~ ...you always do.");
      await ed("Do you know what this is? Erazor. The Eraser of Toonvale.");
      await ed("Its rival draws. It erases. A perfect balance. I ~~borrowed~~ took it from Toonvale long ago.");
      await ed("With six Taleshards and the Eraser, I can blank every Realm at once.");
      await ed("And the seal will break. And Hush will ~~come home~~ ...come home.");
      const p = await choose(["Hush wouldn't want this.", "Grandpa misses you."]);
      if (p === 0) await ed("You never ~~met~~ knew Hush. You don't get to say what it wants.");
      else { await say("(A long silence.)"); await ed("...Wren bakes rye on Thursdays. Did you know that? He did, once."); await say("(His voice breaks.)"); await ed("Enough."); }
      await ed("Erazor. ~~Please~~ Erase them.");
      await say("(Erazor roars. It sounds less angry than hurt.)");
      const r = await editorBattle();
      TB.healParty();
      if (r !== "win") {
        if (r === "lose") { TB.healParty(); await fadeTo("cut_reel", 10, 8, "up"); await sage("He's still in there. Go again. You've got this."); }
        return;
      }
      await TB.moment("SP-PRO-25", "flash");
      await say("(Erazor's chains snap. It rises to its full height and lets out a long, deep, rumbling sound, like a giant sigh of relief. It erases the chains themselves.)");
      await say("(Then it gently rubs out the red ink circle that holds the six Taleshards.)");
      await say("(The Taleshards spin free. One by one they shoot away into the Margin, each trailing its color: pink, red, black-and-white, gold, green, dark blue. Back to their Realms.)");
      TB.moment(null);
      await ed("No... wait... COME BACK!");
      await say("(Erazor turns toward him. For a moment it looks like it will erase him. It doesn't. It just turns its back on him.)");
      await ed("...Even you.");
      await say("(A golden page flutters out of his coat and drifts down to your feet. The Index Page.)");
      await ed("Keep it. I don't need a map anymore. I know where I'm going.");
      await say("(He looks up. Far, far above, past the projector, past the ceiling, there is a tiny red light.)");
      await ed("Tell Wren... ~~nothing~~ ...tell him the rye was always too dry.");
      await say("(He raises the red pen, cuts a slit in the air and steps through it into the Margin. The slit seals. He's gone.)");
      await say("(Erazor lowers its huge head to you. Crumbs drift down like snow. It nudges you gently with one rubbery corner.)");
      await say("(It looks toward the Margin, toward Toonvale. Then back at you. Then it fades out of sight in a swirl of crumbs, back home.)");
      await notice("Erazor has returned to Toonvale. It may now be met there.");
      TB.give("indexpage", 1);
      const F = S().flags;
      F.EDITOR_HAS_SHARDS = false; F.INDEX_STOLEN = false;
      TB.setFlag("ERAZOR_FREE"); TB.setFlag("INTERLUDE_3_DONE"); TB.setFlag("GERTRUDE_RESTORED");
      S().il3 = 3;
      S().lastHeal = { map: "village", x: 17, y: 8 };
      await fadeTo("village", 17, 8, "up");
      await TB.moment("SP-PRO-26");
      await say("(Prologue Village, at dawn. The six Realms' colors are back. You and Sage walk out of the Rift Gate. Sage is holding Shush's hand; Shush is wearing Sage's hoodie and hiding in it.)");
      TB.moment(null);
      await say("PROFESSOR", "The Taleshards are home! All six! The Realms are already coloring back in!");
      await say("PROFESSOR", "And the INDEX PAGE! Oh, my sweet golden map! Gertrude, look who's back!");
      await say("GRANDPA", "Sprout. Did you see him?");
      const q = await choose(["He got away.", "He said the rye was too dry."]);
      if (q === 0) await say("GRANDPA", "He always was quick. ...Did he say anything?");
      else { await say("(Grandpa laughs, then wipes his eyes.)"); await say("GRANDPA", "That old so-and-so. He's still in there."); }
      await say("GRANDPA", "Thank you. Both of you. You did what I couldn't. You kept looking.");
      await sage("Uh. So. This is Shush. He helped. He's scared of the dark and also of everything. Can he stay the night?");
      await say("PROFESSOR", "A former Redactor Admin? In MY village? ...Of course he can. Footnote: there's a spare room.");
      await say("ADMIN SHUSH", "...Thank you. Nothing to see here. Just... grateful.");
      TB.give("gildedink", 5); S().coins += 10000;
      await notice("Got 5 Gilded Inks and 10,000 coins!");
      await say("★ Interlude III: Six Lights in the Margin ★");
      await say("(The Rift Gate hums. Somewhere past the Margin, a curtain is waiting to rise: the Midnight Marquee.)");
      TB.save();
    },
    journalRows() {
      const rows = [{ label: "The Cutting Room", sub: "Close all six cut rooms. Tip each room's ink pot over the blank gap to reach its Admin. Sage heals you at the central reel.", dim: true }];
      for (const r of ROOMS) rows.push({ label: (won(r.key) ? "✓ " : "○ ") + r.name, sub: TEAMS[r.key].name, dim: won(r.key) });
      rows.push({ label: "○ The Final Cut", sub: allWon() ? "The seventh door, at the top of the central reel" : "Opens when all six rooms are closed" });
      return rows;
    },
  };
  TB.ITEMS.indexpage = TB.ITEMS.indexpage || { name: "Index Page", desc: "A golden page that maps every Realm. The Professor will want to see it.", key: true, price: 0 };

  // the Rift Gate runs Interlude III at six Taleshards
  const prevDue = TB.INTERLUDE.due.bind(TB.INTERLUDE), prevCall = TB.INTERLUDE.call.bind(TB.INTERLUDE);
  const due3 = () => (S().shards || 0) >= 6 && TB.flag("INTERLUDE_2_DONE") && !TB.flag("INTERLUDE_3_DONE") && !TB.flag("EDITOR_HAS_SHARDS");
  TB.INTERLUDE.due = function () { return prevDue() || due3(); };
  TB.INTERLUDE.call = async function () { if (!prevDue() && due3()) return TB.IL3.start(); return prevCall(); };

  // Journal: inside the Cutting Room
  const prevJournal = TB.SAK.journal;
  TB.SAK.journal = async function () {
    if (!TB.world.map || TB.world.map.realm !== "The Cutting Room") return prevJournal.call(TB.SAK);
    await TB.listScene("Journal: The Cutting Room", TB.IL3.journalRows(), { per: 7, rh: 110, footer: "X: back" });
  };
})(window.TB);

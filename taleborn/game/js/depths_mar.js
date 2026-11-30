// Taleborn Depths: the Midnight Marquee. Three long side quests and three multi-floor places (story/11_DEPTHS_AND_MYTHS.md, Section 8).
//   MAR-D1 "Puzzle Time!" (MAR-S07): the Puzzle Works, a clockwork factory under the Carnival of Grins. Five trap puzzles over three
//          floors, all perfectly safe (that's the twist). A Tickit that sees all five Ascends. The Gamewright gives the Rusty Key.
//   MAR-D2 "Be Mine, Miner" (MAR-S32): the Old Mesa Mine past the cornfield. Hap Hollister's crew has been sorting candy hearts
//          for forty years. Ring the bell, and the Valentine Dance comes back. Candy Hearts Ascend a Shaftmask.
//   MAR-D3 "The Cutting Room Floor" (MAR-X01 to X04, condensed): Edmund follows the snips. Six Trailer Frames from six sets open the
//          trapdoor under the Splicing Room: the Scrap Stacks, the Montage Hall and Snip's Nest. Snip learns to join, not cut.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const D = TB.DEEP, L = TB.LOOKS, f = TB.flag, set = TB.setFlag, ctx = () => TB.ctx;
  const lines = D.lines;

  Object.assign(L, {
    hap: { shirt: "#c84a4a", hair: "#7a5a3a", pants: "#3a4a6a", hat: "#f2c84a" },
    clown: { shirt: "#f2f2f2", hair: "#e83a3a", pants: "#3a6ae8", hat: "#f2d24a" },
    usher: { shirt: "#8a1a2a", hair: "#2a1a1a", pants: "#1a1a1a", hat: "#8a1a2a" },
  });
  const edLook = L.edmund || L.grunt;

  D.evoItem("rustykey", "Rusty Key", "A key so rusty it squeaks. A Trapwheel that holds it builds itself a cage-body: Puzzlecage. (Use from the Bag.)", { keep: true, hint: "The Gamewright said it's for a Trapwheel." });
  const valentine = () => { const d = new Date(); return d.getMonth() === 1 && d.getDate() === 14; };
  D.evoItem("candyheart", "Candy Heart", "A sugar heart from the Old Mesa Mine. It says BE MINE. A Shaftmask holding it on Valentine's Day (or at the dance down in the Sorting Room) Ascends. (Use from the Bag.)", { hint: "Hap says Shaftmasks love them.",
    where: () => valentine() || (f("MAR_S32") && TB.world.map && TB.world.map.id === "mar_mm3"), whereText: "It only works on February 14th. Or down in the Sorting Room, where the crew dances every night now." });
  D.item("trailerframe", "Trailer Frame", "A single frame of film, still warm. Six of them open the trapdoor under the Splicing Room.");

  // ======================================================================
  //  THE PUZZLE WORKS (down, from the Carnival of Grins)
  // ======================================================================
  const PW = { floor: "#8a7a5a", floor2: "#7e6e50", wall: "#3a2e22", carpet: "#a82a2a", tall: "#5a4a3a", water: "#3aa83a", battleBg: "night" };
  const pwEnc = { rate: 0.08, table: [["Tickit", 93, 95, 3], ["Gearsqueak", 94, 96, 2], ["Trapwheel", 95, 97, 1]] };
  const PZ = ["DEEP_mar_pw1", "MAR_PUZZLE_2", "MAR_PUZZLE_3", "MAR_PUZZLE_4", "MAR_PUZZLE_5"];
  const puzzles = () => PZ.filter((k) => f(k)).length;
  const solved = async (n) => { if (f(PZ[n - 1])) return; set("MAR_PUZZLE_" + n); S().marPuzzles = puzzles(); await notice("Puzzle " + n + " solved! (" + puzzles() + " of 5)"); TB.save(); };
  D.dungeon({
    id: "mar_puzzleworks", name: "The Puzzle Works", realm: "The Midnight Marquee", kit: "TILE-DEEP-MAR-01", theme: PW, enc: pwEnc, exitStairs: true,
    entrance: { map: "mar_carnival", x: 27, y: 9, exact: true, look: "door", label: "Puzzle Works", cond: () => f("MAR_ARRIVED"),
      blockedText: ["(A red door in a gear-covered wall: THE PUZZLE WORKS. It's locked.)"] },
    floors: [
      { id: "mar_pw1", name: "The Puzzle Works: The Clock Room", banner: "The Clock Room",
        map: [
          "WWWWWWWWWWWWWWWWWWWW",
          "WEFFFSFFFFSFFFFSFFFW",
          "WFF1FFFFFFFFFFFFF2FW",
          "WFFFFFFFFFFFFFFFFFFW",
          "WSFFFFFFFFFFFFFFFFFW",
          "WWWWWWWWWWWWWWWWGWWW",
          "WFFFF3FFFFFFFFFFR>FW",
          "WWWWWWWWWWWWWWWWWWWW",
        ],
        order: [0, 1, 2, 3], numbered: true,
        pullText: (n) => "(You wind clock " + (n + 1) + " to midnight. TICK. " + ["One down.", "Two clocks agree.", "Three. The alarm clock on the wall starts to shake.", "Four! All four clocks say midnight. The alarm goes quiet."][n] + ")",
        wrongText: "(BRRRRING! The alarm goes off. An air horn. A shower of confetti. The clocks spin back to random times.)",
        gateText: "(A gear gate. A sign: SET ALL FOUR CLOCKS TO THE SAME TIME. IN ORDER. BEFORE THE ALARM.)",
        openText: "(All four clocks strike midnight together. BONG. The gear gate rolls aside.)",
        riddles: [
          { who: "THE MIRROR LOCK", q: ["(A tall mirror on a door. In it, a clock. The clock in the mirror says 3:00.)", "(A sign: WHAT TIME IS IT REALLY? A mirror flips left and right.)"], options: ["3:00", "9:00", "6:00"], answer: 1,
            right: "(9:00. The mirror swings open like a door. The real clock behind it says 9:00. Of course it does.)", wrong: "(A trapdoor opens. You drop onto a giant mattress. It's a very nice mattress. You climb back up.)", after: () => solved(2) },
        ],
        onEnter: async () => {
          if (f("MAR_PW_IN")) return;
          set("MAR_PW_IN");
          await say("(A clockwork factory. Gears turn on every wall. A tiny tricycle squeaks up. On it: a wind-up toy hamster with red spiral cheeks. A Tickit. A tape recorder is strapped to the trike.)");
          await lines("THE GAMEWRIGHT (recording)", ["Greetings, Echoweaver. Let us play a little game. Mwa. Ha. Ha.", "Five rooms. Five puzzles. Every trap is perfectly safe. That's the twist.", "Win, and my little helper will grow. Lose, and... you get confetti. So much confetti."]);
          if (!S().party.concat(S().box || []).some((m) => TB.CREATURES[m.species].line === "Tickit")) {
            await say("(The Tickit rings its bell, hops off the trike and climbs into your bag. It wants to come.)");
            D.gift("Tickit", 90); await notice("A Tickit joined you!" + (S().party.length >= 6 ? " (It went to Storage. Bring it along to see the puzzles.)" : ""));
          }
          await notice("New side quest: Puzzle Time!");
          TB.save();
        },
        spots: {
          1: { sign: ["(Clock 1 is on the far left. A plaque: 'PUZZLE ONE: THE CLOCK ROOM. Numbers matter. So does not being covered in confetti.')"] },
          2: { trainer: { id: "dp_pw_clown", name: "CONFETTI CLOWN PIP", sight: 2, team: () => D.team([["Gearsqueak", 95], ["Popagloom", 95], ["Puzzlecage", 96]]), intro: ["Honk! I sweep up the confetti. ALL the confetti. Battle me, I need a break."], winLines: ["Honk... I'll sweep this up too."], prize: 6000 }, look: L.clown, dir: "left" },
          3: { sign: ["(A cardboard sign in neat handwriting: 'THE GAMEWRIGHT IS NOT RESPONSIBLE FOR CONFETTI IN YOUR SOCKS.')"] },
        } },
      { id: "mar_pw2", name: "The Puzzle Works: The Slime Line", banner: "The Slime Line",
        map: [
          "WWWWWWWWWWWWWWWWWWWW",
          "W<FFFF~~~~~~FFFFF$FW",
          "WFF1FFFFFFFFFFFFFFFW",
          "WFFFFF~~~~~~FFF2FFFW",
          "WWWWWWWWWWWWWWRWWWWW",
          "WFFF3FFFFFFFFFFFFFFW",
          "WFFFFFFFFFFFFFFFFR>W",
          "WWWWWWWWWWWWWWWWWWWW",
        ],
        chests: [{ item: "masterink", n: 1 }],
        riddles: [
          { who: "THE SLIME SCALE", q: ["(A big brass scale over a vat of lime-green slime. Jars everywhere.)", "(A sign: TWO BIG JARS WEIGH THE SAME AS FOUR SMALL JARS. HOW MANY SMALL JARS BALANCE ONE BIG JAR?)"], options: ["One", "Two", "Four"], answer: 1,
            right: "(Two small jars. The scale settles level. Not one drop spills. A door clanks open.)", wrong: "(The scale tips. A jar of slime tips over. On you. It smells like lime. It washes out. Probably.)", after: () => solved(3) },
          { who: "THE RIDDLE DOOR", q: ["(A door with a speaker in it.)", "THE GAMEWRIGHT (recording): I have keys but open no locks. I have space but no room. What am I?"], options: ["A janitor", "A keyboard", "A piano"], answer: 1,
            right: "THE GAMEWRIGHT (recording): A keyboard. You'd be surprised how many people say 'a janitor.'", wrong: "(Foam darts fly out of every wall. Thup thup thup. They don't hurt. They're just very, very embarrassing.)", after: () => solved(4) },
        ],
        spots: {
          1: { sign: ["(Puzzle Three: the Slime Scale is past the slime vats. Puzzle Four: the Riddle Door is by the stairs.)"] },
          2: { trainer: { id: "dp_pw_testpilot", name: "TRAP TESTER MIMS", sight: 2, team: () => D.team([["Trapwheel", 96], ["Gearsqueak", 95], ["Tickit", 96]]), intro: ["I test every trap. Every one. Twice. I have been confettied four thousand times. Battle?"], winLines: ["Four thousand and one."], prize: 6000 }, look: L.clown, dir: "down" },
          3: { sign: ["(A mop and a bucket of lime slime. A note on the mop: 'Gary, please. — G.')"] },
        } },
      { id: "mar_pw3", name: "The Puzzle Works: The Gamewright's Stage", banner: "The Gamewright's Stage", enc: null,
        map: [
          "WWWWWWWWWWWWWWWW",
          "WKKKKKF1FKKKKKKW",
          "WFFFFFFFFFFFFFFW",
          "WFF2FFFFFFFF3FFW",
          "WFFFFFFFFFFFFFFW",
          "WFFFFFF<FFFFFFFW",
          "WWWWWWWWWWWWWWWW",
        ],
        spots: {
          1: { npc: true, id: "dp_gamewright", look: {}, dir: "down", drawFn: (px, py, t) => { if (!f("MAR_PUZZLE_5")) return; TB.drawCreature(TB.findSpecies("Gamewright"), "front", px - 20, py - 48 + Math.sin(t * 1.5) * 2, 104); }, talk: () => MAR.gamewright() },
          2: { obj: true, draw: (px, py) => { TB.rr(px + 6, py + 12, 52, 34, 6, "#3a3a3a", "#1a1a1a", 2); TB.rr(px + 12, py + 18, 16, 16, 8, "#e83a3a"); TB.rr(px + 36, py + 18, 16, 16, 8, "#3ae86a"); }, use: () => MAR.choice() },
          3: { sign: ["(A tiny conveyor belt. At the end: a vat of whipped cream. A sign: PUZZLE FIVE. THE CHOICE.)"] },
        } },
    ],
  });

  // ======================================================================
  //  THE OLD MESA MINE (down, past the cornfield)
  // ======================================================================
  const MM = { floor: "#a86a4a", floor2: "#9a5e40", wall: "#4a2a1a", carpet: "#e86a8a", tall: "#7a4a3a", water: "#f2a8c8", battleBg: "cave" };
  const mmEnc = { rate: 0.12, table: [["Minemole", 93, 95, 4], ["Shaftmask", 94, 96, 2], ["Valentunnel", 96, 97, 1]] };
  D.dungeon({
    id: "mar_mesamine", name: "The Old Mesa Mine", realm: "The Midnight Marquee", kit: "TILE-DEEP-MAR-02", theme: MM, enc: mmEnc, exitStairs: true,
    smash: ["Metal", "Brawl", "Stone", "Blaze"], smashText: "A cave-in of pink sugar rock. It smells like strawberries.",
    entrance: { map: "mar_farm", x: 24, y: 8, exact: true, look: "cave", label: "Old Mesa Mine", cond: () => f("MAR_MM_ON"),
      blockedText: ["(A wooden mine mouth in a red rock wall. A sign: OLD MESA MINE. A smaller sign: ASK HAP.)"] },
    floors: [
      { id: "mar_mm1", name: "The Old Mesa Mine: The Sugar Shaft", banner: "The Sugar Shaft", dark: true, light: 150,
        map: [
          "WWWWWWWWWWWWWWWWWWWWWW",
          "WEFFFFWFFFFFFFFWFFFk$W",
          "WFF1FFXFFFF2FFFXFFFFFW",
          "WFFFFFWFFFFFFFFWFFFFFW",
          "WWWDWWWWWWWWWWWWWWWWWW",
          "WFFFFFFFFFFFF3FFFFFFFW",
          "WFFFFFFFFFFFFFFFFFF>FW",
          "WWWWWWWWWWWWWWWWWWWWWW",
        ],
        keyName: "Shaft Key",
        chests: [{ item: "candyheart", n: 1 }],
        onEnter: async () => {
          if (f("MAR_MM_IN")) return;
          set("MAR_MM_IN");
          await say("(Dark. Rails. Pink sugar crystals drip from the ceiling. Far off, little lights bob like fireflies: headlamps.)");
          await say("HAP HOLLISTER", "(from the top of the shaft) Masks are for the sugar dust! You breathe that stuff, you sneeze glitter for a week!");
        },
        spots: {
          1: { sign: ["(A crew board. Forty names in chalk. Every one has a little heart drawn next to it. Under it: 'DANCE BELL RINGS AT SUNDOWN, FEB 14. DON'T BE LATE.')"] },
          2: { npc: true, id: "dp_mm_mole", look: {}, dir: "down", drawFn: (px, py, t) => TB.drawCreature(TB.findSpecies("Minemole"), "front", px + 4, py - 2 + Math.sin(t * 3) * 2, 56),
            talk: async () => { await say("(A Minemole in a little filter mask looks up from a pile of candy hearts. It's sorting them by message. It holds one up: 'PAL.' It nods seriously and goes back to work.)"); } },
          3: { trainer: { id: "dp_mm_prospector", name: "PROSPECTOR DOLLY", sight: 2, team: () => D.team([["Shaftmask", 96], ["Minemole", 95], ["Cavetusk", 96]]), intro: ["Sugar rush! I mean, gold rush! I mean, I came for gold and found candy. I'm not mad. Battle?"], winLines: ["Sweet. Very sweet. Too sweet."], prize: 6000 }, look: L.hap, dir: "left" },
        } },
      { id: "mar_mm2", name: "The Old Mesa Mine: The Glitter Seam", banner: "The Glitter Seam", dark: true, light: 140,
        map: [
          "WWWWWWWWWWWWWWWWWWWW",
          "W<FFF~~~~FFFFFFFFFFW",
          "WFFFF~~~~FF1FFFFF2FW",
          "WFF3FFFFFFFFFFFFFFFW",
          "WFFFF~~~~FFFFFFFFF>W",
          "WWWWWWWWWWWWWWWWWWWW",
        ],
        downCond: () => f("MAR_MM_MASK"), downText: ["(A big masked mole sits right in the deep tunnel, arms folded. A Shaftmask. It isn't moving for anybody.)"],
        spots: {
          1: { trainer: { id: "dp_mm_hardhat", name: "FOREMAN GUS", sight: 2, team: () => D.team([["Shaftmask", 96], ["Shaftmask", 96], ["Valentunnel", 97]]), intro: ["Nobody goes down the deep tunnel! The sorting's not done! It's never done!"], winLines: ["...Is it done? Is the dance on? Nobody told us anything for forty years."], prize: 6000 }, look: L.hap, dir: "down" },
          2: { npc: true, id: "dp_mm_shaftmask", look: {}, dir: "left", cond: () => !f("MAR_MM_MASK"), drawFn: (px, py, t) => TB.drawCreature(TB.findSpecies("Shaftmask"), "front", px - 6, py - 22, 76), talk: () => MAR.shaftmask() },
          3: { sign: ["(Glitter seams in the rock, pink and gold. Somebody has carved a heart in the wall: 'H.H. + THE CREW.')"] },
        } },
      { id: "mar_mm3", name: "The Old Mesa Mine: The Sorting Room", banner: "The Sorting Room", dark: true, light: () => (f("MAR_S32") ? 320 : 170), enc: null,
        map: [
          "WWWWWWWWWWWWWWWW",
          "WKKFFFFFFFFFFKKW",
          "WFFFFF1FF2FFFFFW",
          "WFFFFFFFFFFFFFFW",
          "WFF3FFFFFFFFFFFW",
          "WFFFFFF<FFFFFFFW",
          "WWWWWWWWWWWWWWWW",
        ],
        spots: {
          1: { npc: true, id: "dp_mm_crew", look: {}, dir: "down", drawFn: (px, py, t) => { for (let i = 0; i < 3; i++) TB.drawCreature(TB.findSpecies(i === 1 ? "Shaftmask" : "Minemole"), "front", px - 30 + i * 30, py - 6 + Math.sin(t * 3 + i) * 2, 52); }, talk: () => MAR.crew() },
          2: { obj: true, draw: (px, py) => { TB.rr(px + 16, py - 14, 32, 40, 14, "#c8a040", "#5a4010", 3); TB.rr(px + 28, py + 24, 8, 10, 3, "#5a4010"); }, use: () => MAR.crew() },
          3: { sign: ["(A mountain of candy hearts, sorted into forty piles. BE MINE. PAL. NICE SHOES. YOU DIG. COOL CAT. Forty years of sorting.)"] },
        } },
    ],
  });

  // ======================================================================
  //  THE CUTTING ROOM FLOOR (down, under the Splicing Room)
  // ======================================================================
  const CR = { floor: "#3a2a2a", floor2: "#342424", wall: "#140c0c", carpet: "#8a1a2a", tall: "#2a1a1a", water: "#1a0a0a", battleBg: "night" };
  const crEnc = { rate: 0.09, table: [["Nocturat", 95, 97, 2], ["Footagaunt", 95, 97, 2], ["Typewrath", 95, 97, 2], ["Undertaller", 96, 97, 1]] };
  const frames = () => (S().bag.trailerframe || 0) + (f("MAR_CR_OPEN") ? 6 : 0);
  D.dungeon({
    id: "mar_cuttingroom", name: "The Cutting Room Floor", realm: "The Midnight Marquee", kit: "TILE-DEEP-MAR-03", theme: CR, enc: crEnc, exitStairs: true,
    smash: ["Metal", "Brawl", "Blaze", "Shadow"], smashText: "A tangle of old film, thick as a hedge.",
    entrance: { map: "mar_splice", x: 7, y: 7, exact: true, look: "stairs", label: "Trapdoor", cond: () => f("MAR_CR_OPEN") || (f("MAR_CR_ON") && frames() >= 6),
      blockedText: ["(A trapdoor in the floor, sealed with dried red ink. Six little slots around it, each the size of a film frame.)"] },
    floors: [
      { id: "mar_cr1", name: "The Cutting Room Floor: The Scrap Stacks", banner: "The Scrap Stacks", dark: true, light: 170,
        map: [
          "WWWWWWWWWWWWWWWWWWWWWW",
          "WEFFFFWFFFFFFFWFFFFF$W",
          "WFF1FFXFFF2FFFXFFFFFFW",
          "WFFFFFWFFFFFFFWFFFFFFW",
          "WWWWWWWWWWWCCWWWWWWWWW",
          "WFFFF3FFFFFFFFFFFFF>FW",
          "WWWWWWWWWWWWWWWWWWWWWW",
        ],
        chests: [{ item: "masterink", n: 1 }],
        choices: [
          { labels: ["The ending", "The scene before it"], q: ["(Two strips of film hang across a gap like curtains. One shows an ending: a campfire going out. The other shows the scene just before it.)", "(Snip's scissors marks are on both. Which one do you step through?)"],
            after: (c) => c === 0 ? "(You step through the ending. It flickers... and the scene before it plays behind you. They want to be together.)" : "(You step through the scene before. The ending flickers after you, like it wants to catch up.)" },
        ],
        onEnter: async () => {
          if (f("MAR_CR_IN")) return;
          set("MAR_CR_IN");
          await say("(A long, low room. The floor is carpeted with forty years of cut film. Strips hang from the ceiling like vines. Some frames still flicker: a campfire, a teacup, a phone booth.)");
          await say("EDMUND", "Oh. Oh, look at it all. I thought I kept every frame on the Final Reel. These are the scraps. The bits between.");
        },
        spots: {
          1: { sign: ["(A film can, labeled in Edmund's handwriting: 'CUTS, 1986. DO NOT KEEP.' Somebody kept it anyway. Somebody small, with scissors.)"] },
          2: { trainer: { id: "dp_cr_usher", name: "LOST USHER NED JR.", sight: 2, team: () => D.team([["Nocturat", 96], ["Footagaunt", 96], ["Typewrath", 97]]), intro: ["I came down to find my dad's flashlight. That was a while ago. Battle? It's been a while since anything happened."], winLines: ["Okay. Something happened. Thanks."], prize: 6000 }, look: L.usher, dir: "down" },
          3: { sign: ["(Snip's footprints in the film dust. Tiny. Scissor-shaped. They go everywhere.)"] },
        } },
      { id: "mar_cr2", name: "The Cutting Room Floor: The Montage Hall", banner: "The Montage Hall", dark: true, light: 190,
        map: [
          "WWWWWWWWWWWWWWWWWWWW",
          "W<FFSFFFFSFFFFSFFFFW",
          "WFFFFFFF1FFFFFFFFFFW",
          "WFF2FFFFFFFFFFFFF3FW",
          "WFFFSFFFFSFFFFSFFFFW",
          "WWWWWWWWWWWWWWWWGWWW",
          "WFFFFFFFFFFFFFFFF>FW",
          "WWWWWWWWWWWWWWWWWWWW",
        ],
        order: [0, 1, 2, 3, 4, 5], numbered: true,
        pullText: (n) => "(" + ["BACKLOT. A silent film flickers: a crooked town, no sound at all.", "DRIVE-IN. Sand blows across a big screen under the stars.", "LIGHTHOUSE. Fog, and a light that sweeps the water.", "HOTEL. Snow piles against a window. A typewriter clacks.", "VIDEO STORE. Static, and a tape that rewinds itself.", "PINES. Dark trees. A lantern swings, and somebody whistles."][n] + ")",
        wrongText: "(The frames flicker out of order. A camp scene ends before it starts. Snip giggles somewhere: 'Snip!' The frames reset.)",
        gateText: "(A curtain of film, stitched shut. Six frames in a row hang beside it, waiting to be played in order.)",
        openText: "(All six sets play in order, one after the other. A montage. The curtain splits down the middle, very neatly, like scissors... no. Like a seam opening.)",
        spots: {
          1: { npc: true, id: "dp_cr_edmund", look: edLook, dir: "down", talk: async () => { await say("EDMUND", "Play them in the order the tram goes. Backlot, Drive-In, Lighthouse, Hotel, Video Store, Pines. I rode it every night. I know it by heart."); } },
          2: { sign: ["(A scrap of a script, in red: 'CUT. CUT. FINISH THE REEL.' Over and over. It's the only thing written on it.)"] },
          3: { trainer: { id: "dp_cr_projector", name: "SCRAP PROJECTOR", sight: 2, team: () => D.team([["Myththicket", 97], ["Undertaller", 97], ["Bloodmoorn", 97]]), intro: ["(An old projector clatters to life. It throws three half-sketched Echoes on the wall. They step out.)"], winLines: ["(The projector clicks off. The bulb glows warm and goes dark, peacefully.)"], prize: 6000 }, look: L.usher, dir: "left" },
        } },
      { id: "mar_cr3", name: "The Cutting Room Floor: Snip's Nest", banner: "Snip's Nest", dark: true, light: () => (f("MAR_X04") ? 300 : 180), enc: null,
        map: [
          "WWWWWWWWWWWWWWWW",
          "WKKFFFFFFFFFFKKW",
          "WFFFFF1FF2FFFFFW",
          "WFFFFFFFFFFFFFFW",
          "WFF3FFFFFFFFFFFW",
          "WFFFFFF<FFFFFFFW",
          "WWWWWWWWWWWWWWWW",
        ],
        spots: {
          1: { npc: true, id: "dp_snip", look: {}, dir: "down", cond: () => !f("MAR_X04"), drawFn: (px, py, t) => MAR.drawSnip(px, py, t), talk: () => MAR.snip() },
          2: { npc: true, id: "dp_cr_edmund3", look: edLook, dir: "down", talk: () => MAR.snip() },
          3: { sign: ["(A nest, made of film. Woven tight. Every strip in it is an ending: campfires going out, doors closing, credits.)"] },
        } },
    ],
  });

  // ======================================================================
  //  STORY
  // ======================================================================
  const MAR = {
    // ---------- MAR-D1: Puzzle Time! ----------
    async choice() {
      if (f("MAR_PUZZLE_5")) { await say("(Two buttons. The SAVE THE TICKIT button has a little heart drawn on it now.)"); return; }
      if (puzzles() < 4) { await say("(Two buttons, behind glass. A sign: SOLVE THE FIRST FOUR PUZZLES. THEN CHOOSE.)"); return; }
      await say("(The glass lifts. A Tickit sits on the tiny conveyor belt, rolling slowly toward a vat of whipped cream. It rings its bell, worried.)");
      for (;;) {
        const c = await choose(["SAVE YOURSELF", "SAVE THE TICKIT"], "(Two buttons. One says SAVE YOURSELF. One says SAVE THE TICKIT.)");
        if (c === 1) break;
        await say("(Nothing happens. A second recording plays.)");
        await say("THE GAMEWRIGHT (recording)", "That button doesn't do anything. Try again, but with a bigger heart.");
      }
      await say("(The belt stops. The Tickit is fine. Then a bucket of whipped cream drops on you instead. SPLORP.)");
      await say("THE GAMEWRIGHT (recording)", "Correct. The real game was always: would you help someone smaller than you?");
      await solved(5);
      await say("(A curtain opens at the top of the stage.)");
    },
    async gamewright() {
      if (!f("MAR_PUZZLE_5")) { await say("(A red curtain, shut. A sign: THE GAMEWRIGHT. FIVE PUZZLES, PLEASE.)"); return; }
      if (!f("MAR_S07")) {
        await say("(On a throne of traps and timers sits a giant puppet in a red cloak: a Gamewright. It claps. Slowly. Clack. Clack. Clack.)");
        await say("THE GAMEWRIGHT (recording)", "A Rusty Key. Give it to a Trapwheel, and it will build itself a cage-body to keep it in. It likes that.");
        TB.give("rustykey", 1); await notice("Got the RUSTY KEY!");
        await D.pay(10000);
        set("MAR_S07"); TB.save();
      }
      const tk = S().party.find((m) => TB.CREATURES[m.species].name === "Tickit");
      if (tk) {
        const fresh = !f("MAR_PW_TICKIT");
        if (!fresh) { const c = await choose(["Play all five again", "Not now"], "THE GAMEWRIGHT (recording): Another little helper? Five puzzles, once more. For " + TB.monName(tk) + "."); if (c !== 0) return; await say("(You run the Clock Room, the Mirror Lock, the Slime Scale, the Riddle Door and the Choice again. Faster this time. Less confetti. Some confetti.)"); }
        await say("(" + TB.monName(tk) + " rings its bell five times. One for each puzzle. Then it starts to glow.)");
        set("MAR_PW_TICKIT"); await D.ascendTo(tk, "Gearsqueak"); TB.save();
        return;
      }
      await say("THE GAMEWRIGHT (recording)", "Game over. You win. Please mind the confetti on your way out. Bring a Tickit back anytime. Every Tickit counts its own five.");
    },
    // ---------- MAR-D2: Be Mine, Miner ----------
    async hap() {
      if (!f("MAR_MM_ON")) {
        await lines("HAP HOLLISTER", ["♪Hm-hm-hmm, be my... something...♪ Oh! Watch your head, kid. Low beams.", "Hap Hollister. Last miner in the Old Mesa Mine. What do we mine? Candy, kid. Sugar crystals.",
          "Every year, on Valentine's Day, the whole crew came up with sacks of candy hearts. The Marquee threw a big dance. Folks swapped hearts. 'Be Mine.' 'Pal.' 'Nice Shoes.'",
          "But the beam cut the dance out forty years ago. And the crew? They never came back up."]);
        const c = await choose(["I'll go find them.", "Forty years? Down there?"]);
        if (c === 1) await say("HAP HOLLISTER", "Forty years. I go down every day. Get as far as the Glitter Seam. Then a big Shaftmask sits in the tunnel and I lose my nerve.");
        await say("HAP HOLLISTER", "Here. The mine's open. Mind the sugar dust.");
        set("MAR_MM_ON"); TB.save(); await notice("New side quest: Be Mine, Miner."); return;
      }
      if (!f("MAR_MM_BELL")) { await say("HAP HOLLISTER", "Find 'em, kid. Deep tunnel, past the Glitter Seam. They'll be there. Where else would they be?"); return; }
      if (!f("MAR_S32")) {
        await say("(Up at the farm, the whole crew comes out of the mine with sacks. Hap strings lights across the cornfield fence. Somebody finds a record player.)");
        await say("HAP HOLLISTER", "Folks! The Valentine Dance! Forty years late! Still fresh! Candy doesn't spoil!");
        await say("(The Minemoles hand out candy hearts to everyone. A Shaftmask dances with a scarecrow. Nobody stops it.)");
        await lines("HAP HOLLISTER", ["Here, kid. Three hearts. Read 'em. Mine says 'YOU DIG.' Ha.", "A Minemole grows into a Shaftmask at Lv 20, in a cave. Any cave counts.", "But a Shaftmask only grows holding a candy heart on Valentine's Day. February fourteenth. ...Or down in the Sorting Room. The crew holds the dance down there every night now. They got the taste for it."]);
        await D.pay(4000, [["candyheart", 3]]);
        set("MAR_S32"); TB.save(); return;
      }
      await say("HAP HOLLISTER", "♪Be my... PAL...♪ That's the one. I remembered the words.");
    },
    async shaftmask() {
      if (f("MAR_MM_MASK")) return;
      await say("(A big masked mole sits in the deep tunnel, arms folded, filter mask puffing. It points at its headlamp. Then at you. Then at the tunnel. Then shakes its head. NO.)");
      const r = await D.wild("Shaftmask", 96, { respect: true, noInk: true });
      if (r === "lose" || r === "run") return;
      await say("(The Shaftmask unfolds its arms. It looks at you for a long time. Then it steps aside and points down the tunnel, very politely.)");
      set("MAR_MM_MASK"); TB.save();
    },
    async crew() {
      if (f("MAR_MM_BELL")) { await say(f("MAR_S32") ? "(The crew dances in a slow circle around the candy pile. A Minemole hands you a heart: 'NICE SHOES.')" : "(The crew is packing the sacks. Hap's waiting up top.)"); return; }
      await say("(A whole room of Minemoles and Shaftmasks, sitting in a circle around a big pile of candy hearts. Sorting them by message. Their headlamps bob.)");
      await say("(They've been down here the whole time. They didn't know the dance got cut. Every year they waited for the bell. It never rang.)");
      const c = await choose(["Ring the old mine bell.", "Show them the Lantern."]);
      if (c === 0) await say("(CLANG. CLANG. The bell rings for the first time in forty years. Every headlamp turns toward the surface. They pick up the sacks.)");
      else await say("(You hold up the Lantern. Its light lands on a faded poster on the wall: VALENTINE DANCE. TONIGHT. They gasp, a little muffled.)");
      await say("(One small Minemole runs up and presses a candy heart into your hand: 'BE MINE.' Then it runs back, embarrassed.)");
      set("MAR_MM_BELL"); TB.save();
      await notice("The crew is going up! Tell Hap.");
    },
    // ---------- MAR-D3: The Cutting Room Floor ----------
    async edmund() {
      if (!f("MAR_CR_ON")) {
        await lines("EDMUND", ["Hush. Shh. Do you hear it? Snip. Snip. Somebody's still cutting.", "When I was the Editor, I cut so much. And every time I cut, a little piece fell somewhere.",
          "Now someone small is cutting the endings off the sets. A campfire goes out mid-story. A teacup never gets drunk. I can feel each one. Like a paper cut.",
          "We follow the snips. The newest cut is always the warmest. Six sets have one each. Bring me the frames."]);
        set("MAR_CR_ON"); TB.save(); await notice("New side quest: The Cutting Room Floor.");
        return true;
      }
      if (frames() < 6) { await say("EDMUND", "Frames: " + frames() + " of 6. Camp, Dreamlane, the Carnival, Static Video, the farm, and the bay. Follow the snips."); return true; }
      if (!f("MAR_X04")) { await say("EDMUND", "Six frames. The trapdoor under the Splicing Room will open for them. I'll meet you down there. I know the way. I made the way."); return true; }
      return false;
    },
    async frame(n, map, mon) {
      if (f("MAR_CR_F" + n)) return;
      await say("(Snip. A tiny scissors sound. A strip of film flutters on the ground, still warm. The ending of this set's story, cut clean off.)");
      await say("(A half-sketched " + mon + " steps out of the film, flickering, and won't let you near it.)");
      const r = await D.wild(mon, 96, { respect: true, noInk: true });
      if (r === "lose" || r === "run") return;
      await say("(The sketch fills in with color, blinks, and wanders off. You pick up the frame.)");
      TB.give("trailerframe", 1); set("MAR_CR_F" + n); TB.save();
      await notice("Got a TRAILER FRAME! (" + frames() + " of 6)");
    },
    drawSnip(px, py, t) {
      const c = ctx(), b = Math.sin(t * 6) * 2;
      c.fillStyle = "#2a1a1a"; c.beginPath(); c.ellipse(px + 32, py + 30 + b, 16, 14, 0, 0, 7); c.fill();
      c.strokeStyle = "#c8c8d0"; c.lineWidth = 4; c.beginPath(); c.moveTo(px + 22, py + 18 + b); c.lineTo(px + 14, py + 2 + b); c.moveTo(px + 42, py + 18 + b); c.lineTo(px + 50, py + 2 + b); c.stroke();
      c.fillStyle = "#f2e2a0"; c.beginPath(); c.arc(px + 27, py + 28 + b, 3, 0, 7); c.arc(px + 37, py + 28 + b, 3, 0, 7); c.fill();
    },
    async snip() {
      if (f("MAR_X04")) { await say(S().marSnip === "VINCENT" ? "(The nest is empty. Snip went to Vincent. Somewhere up in the Lobby, a speaker says 'COMING SOON... snip-join!')" : "(The nest is empty. Snip rides on Edmund's shoulder now, next to Hush.)"); return; }
      await say("(In the middle of the nest, a small dark creature with scissor ears sits hugging a bundle of film. Snip.)");
      await say("EDMUND", "Every time I cut, a little piece fell here. It built a home out of my mistakes.");
      await say("SNIP", "Snip. ...Mine.");
      const c = await choose(["Those endings belong to the stories.", "Keep the nest. Just give the endings back."]);
      await say("SNIP", c === 0 ? "MINE! Snip! END!" : "...END? (It hugs the bundle tighter.)");
      const bog = f("PACT_BOGEYREIGN") && S().party.some((m) => TB.CREATURES[m.species].name === "Bogeyreign");
      if (bog) await lines("BOGEYREIGN", ["I know this little one. It was born while I whispered to the old man. It heard everything I said.", "'Cut. Cut. Finish the reel.' It never heard anything else. That's on me. Some of it.", "Let me show it the other kind of ending. The kind where the monster rests."]);
      else await say("(On the wall, a long shadow with many masks leans in... then pulls away, like it's thinking better of it.)");
      await say("(The film strips around the room flicker to life. Half-sketched Echoes step out of them, one from each set.)");
      await say("SNIP", "Snip! Snip snip! (It points its ears like scissors.)");
      const SETS = [["BACKLOT", "No sound. Everything flickers in black and white."], ["DRIVE-IN", "Sand blows. Stone and Venom moves hit harder."], ["LIGHTHOUSE", "Fog rolls in."], ["HOTEL", "Snow falls. Frost moves hit harder."], ["VIDEO STORE", "Static! One of your moves greys out each turn."], ["PINES", "Dark trees. The Lantern swings."]];
      const boost = { "DRIVE-IN": ["Stone", "Venom"], HOTEL: ["Frost"] };
      let cut = -1;
      const ok = await D.battle({ name: "SNIP'S MONTAGE", look: L.usher, team: [["Nocturat", 96], ["Undertaller", 97], ["Typewrath", 97], ["Footagaunt", 98], ["Myththicket", 98], ["Bloodmoorn", 99]], bg: "night", prize: 20000,
        win: ["...end."], lose: ["Cut. ...No. Not cut. Let's call it intermission."],
        rules: {
          hud: () => "MONTAGE: " + (cut >= 0 ? SETS[cut][0] : "ROLLING") + ". The set changes every 2 turns.",
          onTurn: async (B) => {
            if ((B.turn || 0) % 2 === 1) {
              cut = (cut + 1) % SETS.length;
              await say("(CUT TO: " + SETS[cut][0] + ". " + SETS[cut][1] + ")");
              if (B.me && B.me.hp > 0) { B.me.hp = Math.min(B.me.maxhp, B.me.hp + Math.floor(B.me.maxhp * 0.1)); await say("(Edmund's red pen draws a line under " + TB.monName(B.me) + ". It feels a little better.)"); }
              B.greyed = SETS[cut][0] === "VIDEO STORE" && B.me && B.me.moves.length ? B.me.moves[Math.floor(Math.random() * B.me.moves.length)].id : null;
            }
          },
          myMove: (B, mv) => { B.curType = TB.MOVES[mv.id] ? TB.MOVES[mv.id].type : null; if (B.greyed && mv.id === B.greyed) return "(Static! " + (TB.MOVES[mv.id] ? TB.MOVES[mv.id].name : "That move") + " is greyed out this turn.)"; return null; },
          dmgMod: (B, mine, dmg) => (mine && cut >= 0 && (boost[SETS[cut][0]] || []).includes(B.curType) ? dmg * 1.2 : dmg),
        } });
      if (!ok) { await say("EDMUND", "Rest, and we'll try again. The nest isn't going anywhere. Neither am I."); return; }
      await say("(The half-sketched Echoes fill in with color and wander back up through the trapdoor. Snip sits alone in its nest. It's shaking.)");
      await say("SNIP", "...end. (It holds out the bundle of endings. Very small.) ...end?");
      await lines("EDMUND", ["Yes. That's an end. But look.", "(Edmund kneels in the film. He takes one ending, the campfire, and holds it next to the scene before it. He draws a little line between them with the red pen. They join.)",
        "That's called splicing. You don't cut the end off. You join it on. That's what a pen is really for."]);
      await say("SNIP", "...Snip?");
      await say("EDMUND", "No. Not snip. Join.");
      await say("SNIP", "...Jo. ...Join! (It holds up the next ending. Edmund draws the line. It joins. Snip makes a happy squeaky sound.)");
      await say("HUSH", "HOO!");
      await say("EDMUND", "Now. Where does it go? Nothing should live on a cutting room floor.");
      const h = await choose(["It should stay with you, Edmund.", "Give it to Vincent. Trailers are all cuts."]);
      if (h === 0) { await say("(Snip climbs onto Edmund's shoulder, next to Hush. Hush pecks it once, gently. It squeaks. They're friends.)"); await say("EDMUND", "An assistant. I've never had one. I'll teach you to join. You'll teach me to stop being so serious."); S().marSnip = "EDMUND"; }
      else { await say("(Edmund laughs. For real.)"); await say("EDMUND", "Of course. A trailer IS cuts. The good kind. Little pieces that make you want the whole story. Vincent will teach it the right kind of snip."); await say("SNIP", "Snip! ...Join! ...Snip-join!"); S().marSnip = "VINCENT"; }
      await D.pay(0, [["masterink", 1]]);
      set("MAR_X04"); set("MAR_SNIP"); TB.save();
    },
  };
  TB.DEEP_MAR = MAR;

  // ======================================================================
  //  PEOPLE AND THINGS ON EXISTING MAPS
  // ======================================================================
  D.npc("mar_farm", 22, 9, { id: "dp_hap", look: L.hap, dir: "right", cond: () => f("MAR_ARRIVED"), talk: () => MAR.hap() });
  const FRAMES = [["mar_camp", 16, 12, "Nocturat"], ["mar_dreamlane", 16, 12, "Undertaller"], ["mar_carnival", 20, 21, "Typewrath"], ["mar_static", 12, 10, "Footagaunt"], ["mar_farm", 12, 20, "Myththicket"], ["mar_thunder", 13, 11, "Bloodmoorn"]];
  FRAMES.forEach(([map, x, y, mon], i) => {
    if (!TB.MAPS[map]) return;
    D.obj(map, x, y, { cond: () => f("MAR_CR_ON") && !f("MAR_CR_F" + (i + 1)), draw: (px, py, t) => { const c = ctx(); c.fillStyle = "rgba(240,220,160," + (0.6 + Math.sin(t * 4 + i) * 0.3) + ")"; c.fillRect(px + 18, py + 18, 28, 22); c.strokeStyle = "#2a1a1a"; c.lineWidth = 3; c.strokeRect(px + 18, py + 18, 28, 22); },
      use: () => MAR.frame(i + 1, map, mon) });
  });
  // opening the trapdoor uses up the frames
  TB.MAPS.mar_cr1.onEnter = ((prev) => async () => { if (!f("MAR_CR_OPEN")) { delete S().bag.trailerframe; set("MAR_CR_OPEN"); await say("(The six Trailer Frames glow and fit into the six slots. The ink seal cracks. The trapdoor opens.)"); } await prev(); })(TB.MAPS.mar_cr1.onEnter);
  // Edmund in the Booth speaks first while the quest is going
  if (TB.MAR4 && TB.MAR4.edmund) {
    const prev = TB.MAR4.edmund;
    TB.MAR4.edmund = async function () { if (f("HUSH_HOME") && !f("MAR_X04") && (await MAR.edmund())) return; return prev.apply(TB.MAR4, arguments); };
  }

  // ======================================================================
  //  SIDE QUESTS (Journal)
  // ======================================================================
  const q = D.qf;
  TB.QL.add({ id: "MAR-D1", realm: "The Midnight Marquee", name: "Puzzle Time!", from: "The Gamewright's recording, the Puzzle Works",
    start: q("MAR_PW_IN"), rumor: () => (f("MAR_ARRIVED") ? "There's a red door at the Carnival of Grins with gears all over it. Something behind it goes 'mwa ha ha.'" : null),
    steps: [
      { t: "Puzzle 1: set the four clocks", hint: "In number order.", done: q("DEEP_mar_pw1") },
      { t: "Puzzle 2: the Mirror Lock", hint: "A mirror flips left and right.", done: q("MAR_PUZZLE_2") },
      { t: "Puzzle 3: the Slime Scale", hint: "Two big = four small.", done: q("MAR_PUZZLE_3") },
      { t: "Puzzle 4: the Riddle Door", hint: "Keys, but no locks.", done: q("MAR_PUZZLE_4") },
      { t: "Puzzle 5: the Choice", hint: "With a bigger heart.", done: q("MAR_PUZZLE_5") },
      { t: "Meet the Gamewright", hint: "Behind the curtain.", done: q("MAR_S07") },
    ] });
  TB.QL.add({ id: "MAR-D2", realm: "The Midnight Marquee", name: "Be Mine, Miner", from: "Hap Hollister, the Old Farmhouse",
    start: q("MAR_MM_ON"), rumor: () => (f("MAR_ARRIVED") ? "A man in a hard hat with a heart on it hums by the cornfield every night." : null),
    steps: [
      { t: "Get through the Sugar Shaft", hint: "The shaft key is past the sugar rocks.", done: q("MAR_MM_IN") },
      { t: "Get past the Shaftmask in the Glitter Seam", hint: "It wants to see you're serious.", done: q("MAR_MM_MASK") },
      { t: "Find the crew in the Sorting Room", hint: "They're still waiting for the bell.", done: q("MAR_MM_BELL") },
      { t: "Tell Hap", hint: "By the cornfield.", done: q("MAR_S32") },
    ] });
  TB.QL.add({ id: "MAR-D3", realm: "The Midnight Marquee", name: "The Cutting Room Floor", from: "Edmund, the Booth",
    start: q("MAR_CR_ON"), rumor: () => (f("HUSH_HOME") ? "Edmund keeps touching his fingers like he has paper cuts. He says somebody's still cutting." : null),
    steps: [
      { t: "Follow the snips: 6 Trailer Frames", hint: "Camp, Dreamlane, the Carnival, Static Video, the farm and Thunderhead Bay.", done: () => frames() >= 6 },
      { t: "Open the trapdoor under the Splicing Room", hint: "The frames fit the slots.", done: q("MAR_CR_OPEN") },
      { t: "Play the Montage Hall in order", hint: "The order the tram goes.", done: q("DEEP_mar_cr2") },
      { t: "Meet Snip in its nest", hint: "The set changes every 2 turns. Edmund's pen helps.", done: q("MAR_X04") },
    ] });
})(window.TB);

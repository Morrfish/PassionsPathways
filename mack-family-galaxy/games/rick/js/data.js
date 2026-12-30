/* All the chapters, levels, story screens, sketchbook pages and arcade games. */
(function () {
  "use strict";
  const R = window.R;
  // round 3 art: use a newer painted tile or sky when its file is there, the one the game had before when it is not
  const HAS = new Set(window.RICK_HAVE || []), tx = (name, old) => HAS.has("tex/" + name) ? name : old, sk = (name, old) => HAS.has("tex/sky-" + name) ? name : old;
  const CANYON = HAS.has("tex/canyonroad") ? { road: "canyonroad", roadRep: [1, 30] } : { road: "scrap" };
  const CANYONSKY = HAS.has("tex/sky-canyon") ? { sky: "canyon", bg: 0x4a2a5a, fog: 0xc9684e } : { sky: "space", bg: 0x1a1030, fog: 0x4a3058 };
  const DESK = { cam: "chase", sky: "studio", bg: 0x2a2038, topTex: tx("sketchpage", "paper"), decal: "desk", sideTex: "pages", under: ["desk", 0x8a5a2b, 24], floorY: -4, fallY: -3, light: 0xfff0d8, ground: 0x7a5a40,
    decor: { 1: ["mug", 0.62, 2], 2: ["paintjar", 0.9, 1.6], 3: ["inkjar", 0.9, 1.6], 4: ["books", 0.6, 0.9], 5: ["pencil_log", 0.75, 4.5], 6: ["pencil_red", 0.75, 4.5], 7: ["lamp", 0.8, 0.3], 8: ["sharpener", 1.1, 0.8], 9: ["pencil_blue", 0.75, 4.5], 0: ["tack", 1, 1.1] } };
  const C = [];

  /* ================= 1. THE DRAWING TABLE ================= */
  C.push({ name: "The Drawing Table", kind: "3D team platforming", world: "world-01", music: "desk",
    blurb: "Shrunk down on Rick's desk! Learn the pencil and the costume trunk, cross the coffee lake and outrun the eraser.",
    levels: [
      { id: "1-1", name: "Pencil Bridges", kind: "Learn to draw and push", mode: "grid", page: 0, par: 170,
        pre: [["story-01", "Late one night, Rick and his best friend Uncle Courtnee found the old R.C. Comics sketchbook. They laughed at every page."],
          ["story-02", "Then the sketchbook woke up. WHOOSH! It pulled them both right inside."],
          ["story-03", "They landed tiny, on Rick's own drawing desk. Rick's pencil was now as tall as he was. And whatever he drew with it became real."]],
        cfg: Object.assign({}, DESK, {
          map: ["33333333333", "33333333333", "33333333333", "33333333333", "           ", "           ", "           ", "33333333333", "33333333353", "33333333333", "11111111111", "11111111111", "44444144444", "11111111111", "11111111111", "11111111111", "           ", "           ", "11111111111", "11111111111", "11111111111", "11111111111"],
          obj: ["2    F    5", "  i     i  ", "  i     i  ", "    i i   3", "           ", "     g     ", "           ", "1   i~i   6", "  e      p ", "9   ?     0", "     ^     ", "4 i     i 2", "     S     ", "8    ?    5", "  B   s    ", "3   i i   1", "           ", "           ", "6  i ~ i  7", "     ?     ", "2   i i   9", "   R   C   "],
          hints: [["Rick: stand at the edge, face the gap and press " + "[B]" + " to draw a bridge. Drawings fade after a while.", "draw-bridge"],
            ["That gate needs the red button held down. Courtnee: press [C] until you wear the fur suit, then push the block onto it.", "pow-fur"],
            ["Too high to jump! Rick: press [C] to pick the box, then draw it next to the ledge and hop up.", "draw-box"]] }) },
      { id: "1-2", name: "Coffee Cup Lake", kind: "Springs, vents and hovering", mode: "grid", page: 1, par: 200,
        cfg: Object.assign({}, DESK, { liquid: 0x5a3520, liquidY: 0.25, fallY: -0.4, floorY: -1,
          map: ["55555555555", "55555555555", "55555555555", "11111111111", "11111111111", "44444144444", "11111111111", "11111111111", "   1       ", "   1       ", "   1       ", "   1    11 ", "   1       ", "   1       ", "   1       ", "11111111111", "11111111111", "44411444444", "11111111111", "11111111111", "    111    ", "    111    ", "           ", "           ", "11111111111", "11111111111", "11111111111"],
          obj: ["1    F    2", "  i  g  i  ", " m       m ", "    ?&     ", "3  i   i  6", "     M     ", "           ", "5 i ? i   0", "   i       ", "           ", "   i       ", "        Lp ", "   i       ", "           ", "   i       ", "2       i 9", "  i   e  P ", "   Q=      ", "8   ?     4", "  i     i  ", "     b     ", "    i i    ", "           ", "     i     ", "7   i~i   1", "     ?     ", "   R   C   "],
          hints: [["Coffee! Do not fall in. Rick draws the bridge again.", "draw-bridge"],
            ["The gate is locked from the other side. Courtnee: press [C] for the tiny robot costume. It fits through the vent. Hack the panel behind the wall with [B].", "pow-robot"],
            ["This gate opens with the lever out on the little island, too far to jump. Courtnee: the bottle jetpack hovers while you hold [B].", "pow-hunter"],
            ["That ledge is very high. Rick: draw a SPRING next to it and bounce! Ink bottles spit: Rick's shield or Courtnee's knight slash stops the ink.", "draw-spring"]] }) },
      { id: "1-3", name: "Eraser Chase", kind: "Run for it!", mode: "grid", page: 2, par: 120,
        post: [["story-04", "Behind a paint jar they saw why the eraser was so grumpy: a puddle of living ink was swallowing the pages. The Great Blot was wiping the sketchbook blank."]],
        cfg: Object.assign({}, DESK, { chase: { x: 5, speed: 3.1, wait: 5, stop: 5 }, drawLife: 30,
          map: ["22222222222", "22222222222", "22222222222", "22222222222", "22222222222", "11111111111", "11111111111", "11111111111", "           ", "           ", "11111111111", "11111111111", "11111111111", "33333333333", "33333333333", "22222222222", "11111111111", "11111111111", "           ", "           ", "           ", "11111111111", "11111111111", "22222222222", "11111111111", "11111111111", "           ", "           ", "11111111111", "11111111111", "11111111111", "11111111111"],
          obj: ["           ", "  i  F  i  ", "     g     ", "           ", "  i     i  ", "   i   i   ", "           ", "  i     i  ", "           ", "     i     ", "  i  ~  i  ", "           ", "  i     i  ", "           ", "  i     i  ", "     p     ", "           ", "   i   i   ", "           ", "     g     ", "           ", "  i  ~  i  ", "           ", "           ", "  i     i  ", "     i     ", "           ", "     i     ", "   i ~ i   ", "     ?     ", "           ", "   R   C   "],
          hints: [["The eraser is coming! Run up the desk. Bridges for gaps, boxes for tall steps, and keep moving!", "ink-eraser"]] }) },
      { id: "1-B", name: "The Giant Eraser", kind: "Boss", boss: true, mode: "grid", music: "boss", par: 120,
        post: [["story-05", "With the eraser rubbed out, a page turned by itself. A two-seat starfighter was waiting, engines humming. Next chapter: STAR SCRAP!"]],
        cfg: Object.assign({}, DESK, { boss: "eraser", oneCam: true, zoom: 1.25, rick: ["box", "shield", "spring", "bridge"], court: ["knight", "fur", "hunter"],
          map: ["1111111111111", "1111111111111", "1111111111111", "1111111111111", "1111111111111", "1111111111111", "1111111111111", "1111111111111", "1111111111111"],
          obj: ["2     7     3", "             ", "      E      ", "             ", "  h       h  ", "             ", "             ", "    R   C    ", "5           6"] }) }
    ] });

  /* ================= 2. STAR SCRAP ================= */
  const SCRAP = { cam: "chase", sky: "space", bg: 0x0a0a22, topTex: tx("deckplate", "scrap"), sideTex: tx("hull", "metal"), decal: "space", trim: "space", floorY: -9, fallY: -5, light: 0xd8e0ff, ground: 0x504070, tile: 8,
    decor: { 1: ["junk", 1.2, 1.4], 2: ["asteroid", 1.1, 1.4], 3: ["barrier", 0.8, 0.9], 4: ["canyonrock", 1, 2.5] } };
  C.push({ name: "Star Scrap", kind: "Space shooter, speeder chase, duel", world: "world-02", music: "space",
    blurb: "A space movie world of junk and scrap. Fly the two-seat starfighter, race the canyon and face the Scrap Baron.",
    levels: [
      { id: "2-1", name: "Two-Seat Starfighter", kind: "One flies, one shoots", mode: "space", page: 3, par: 90, cfg: { time: 75, goal: "scrapyard" } },
      { id: "2-2", name: "Canyon Speeder Chase", kind: "One steers, one swats", mode: "lane", page: 4, par: 80,
        cfg: Object.assign({ vehicle: "speeder", hover: true, job: "swat", side: "sand", sideCol: 0xf0b890, gcol: 0x805040, scenery: ["canyonrock", "canyonrock", "junk"], arches: true, len: 1500,
          seats: [[0, 0.8, -0.25], [0, 0.85, 0.5]], hscale: 0.7, icon: "s-speeder", tipFace: "s-speeder",
          tipText: "The canyon! The DRIVER steers around the rocks. The RIDER swats ink bats: point the stick at the bat's side and press [A]. Press [T] to swap seats." }, CANYON, CANYONSKY) },
      { id: "2-3", name: "Light Sword Duel", kind: "Rick shields, Courtnee swings", mode: "grid", par: 110,
        cfg: Object.assign({}, SCRAP, { oneCam: true, zoom: 1.2, rick: ["shield", "box"], court: ["knight"],
          intro: ["Junk troopers! Only the light sword can beat them. Rick: your SHIELD stops their shots, and boxes make cover. Courtnee: slash, and bat shots back!", "s-trooper"],
          map: ["1111111111111", "1111111111111", "1111111111111", "1111111111111", "1111111111111", "1111111111111", "1111111111111", "1111111111111", "1111111111111"],
          obj: ["1     4     2", "             ", "   3     3   ", "             ", "  h       h  ", "             ", "   3     3   ", "    R   C    ", "2           1"],
          waves: [[["j", 3, 1], ["j", 9, 1]], [["j", 2, 1], ["j", 6, 1], ["j", 10, 1]], [["j", 1, 2], ["j", 4, 1], ["j", 8, 1], ["j", 11, 2]]] }) },
      { id: "2-B", name: "The Scrap Baron", kind: "Boss", boss: true, mode: "grid", music: "boss", par: 130,
        post: [["story-06", "The junk walker fell to bits. The little Scrap Baron shook his fist, and the two friends high-fived right in front of him."],
          ["story-07", "The next page glowed green. They stepped through into a kingdom of forests, lakes and towers. Courtnee found a pot to wear as a helmet. Welcome to INKMOOR."]],
        cfg: Object.assign({}, SCRAP, { boss: "walker", oneCam: true, zoom: 1.3, rick: ["spring", "shield", "box"], court: ["knight", "fur"],
          map: ["1111111111111", "1111111111111", "1111111111111", "1111111111111", "1111111111111", "1111111111111", "1111111111111", "1111111111111", "1111111111111", "1111111111111"],
          obj: ["1           2", "             ", "      E      ", "             ", "             ", "  h       h  ", "             ", "             ", "    R   C    ", "2           1"] }) }
    ] });

  /* ================= 3. THE KINGDOM OF INKMOOR ================= */
  const GRASSY = { topTex: tx("forestfloor", "grass"), sideTex: tx("cliff", "brick"), trim: "kingdom" }, COBBLE = { topTex: tx("mosscobble", "dungeon") };      // outdoors / the wet dungeons
  const KING = { cam: "top", crystalTime: 8, sky: "kingdom", bg: 0x7ab8e8, topTex: "dungeon", sideTex: "brick", decal: "kingdom", floorY: -3, fallY: -2, liquid: 0x3f8fd8, liquidY: -0.5, light: 0xffffff, ground: 0x607050, hp: 5, tile: 6,
    foes: { e: ["k-slime", "walk", 1.3], b: ["k-bat", "bat", 1.3], m: ["k-mushroom", "spit", 1.5], a: ["k-skeleton", "walk", 1.7] },
    decor: { 1: ["tree", 0.9, 0], 2: ["torch", 1, 0], 3: ["pillar", 0.9, 3], 9: ["rock", 1.15, 1.5], 6: ["sign", 1, 0], 7: ["fence", 1, 1], 8: ["water_lily", 1, 0], 4: ["house", 0.8, 0], 5: ["tower", 0.8, 0] } };
  C.push({ name: "The Kingdom of Inkmoor", kind: "Top-down sword and dungeon adventure", world: "world-03", music: "kingdom",
    blurb: "A storybook kingdom seen from above. Cut bushes, find keys, push blocks and solve three dungeons that take two.",
    levels: [
      { id: "3-1", name: "The Forest Dungeon", kind: "Blocks, keys and a boomerang", mode: "grid", page: 5, par: 200,
        cfg: Object.assign({}, KING, GRASSY, { rick: ["bridge", "box", "shield"], court: ["pot", "fur"], chest: [[1, "boomerang", "A boomerang for Uncle Courtnee! It flies over rocks and comes back. Pick it with [C], throw with [B]."]],
          npc: [["k-hermit", "Welcome to Inkmoor, travelers. Swing with [A]. Cut the bushes for ink. And remember: every door in this kingdom takes two."]],
          map: ["3333333333333", "3000000000003", "3000000000003", "3333330333333", "3000000000003", "3000000000003", "3000000000003", "3333330333333", "3000000000003", "3000000000003", "3333330333333", "3000000000003", "3           3", "3           3", "3000000000003", "3000000000003", "3333330333333", "3000000000003", "3000000000003", "3000000000003", "3000000000003", "3000000000003", "3333333333333"],
          obj: ["1 1  1 1  1 1", "      F      ", "  i   p   i  ", "1     #     1", "   ?    999  ", "   *    9*9  ", "        999  ", "1     T     1", "  t c     t  ", "      ?      ", "1     D     1", " e    k    e ", "             ", "             ", "  x   ~   x  ", "      ?      ", "1     S     1", "  x x   x x  ", "  B     s    ", " x  e    n x ", "  x  ?    x  ", "    R   C    ", "             "],
          hints: [["Cut bushes with [A]. The stone block is heavy: Courtnee's fur suit ([C]) can push it onto the button.", "pow-fur"],
            ["A river! Rick draws the bridge. The key opens the locked door.", "draw-bridge"],
            ["Two buttons, two heroes: stand on both at the same time. Then open the chest!", "face-both"],
            ["Two crystals! Light BOTH within a few seconds. One is behind rocks: only the boomerang gets over them. Whack the other one.", "it-boomerang"]] }) },
      { id: "3-2", name: "The Water Dungeon", kind: "Levers, bridges and bombs", mode: "grid", page: 6, par: 200,
        post: [["story-08", "Deep in the dungeons they got the hang of it: Rick drew the bridge, Courtnee pushed the block. Neither could do it alone."]],
        cfg: Object.assign({}, KING, COBBLE, { rick: ["bridge", "box", "shield"], court: ["pot", "fur", "boomerang"], chest: [[1, "bombs", "Bombs for Uncle Courtnee! Pick them with [C], drop one with [B] next to a cracked rock, and step back."]],
          map: ["3333333333333", "3000000000003", "3000000000003", "3333330333333", "3000000000003", "3000000000003", "3333330333333", "3000000000003", "300000000   3", "300000000 0 3", "300000000   3", "3000000000003", "3333330333333", "3000000000003", "3000000000003", "3           3", "3           3", "3000000000003", "3000000000003", "3000000000003", "3333333333333"],
          obj: ["2     2     2", "      F      ", "   i  p  i   ", "      K      ", "  b       b  ", "   c         ", "2     M     2", "      ?      ", "             ", "          L  ", "             ", "  e       e  ", "2     T     2", "  t       t  ", "      ?      ", "             ", "             ", " i    ~    i ", "   ?         ", "    R   C    ", "2     2     2"],
          hints: [["Water everywhere. Rick, a bridge please!", "draw-bridge"],
            ["Two buttons again. Stand on both at once. (A drawn box can hold a button down too!)", "draw-box"],
            ["The lever is on a little island. Courtnee: throw the boomerang at it ([C] to pick, [B] to throw).", "it-boomerang"]] }) },
      { id: "3-3", name: "The Tower Dungeon", kind: "Arrows and crystals", mode: "grid", page: 7, par: 220,
        cfg: Object.assign({}, KING, COBBLE, { rick: ["bridge", "box", "shield"], court: ["pot", "fur", "boomerang", "bombs"], chest: [[0, "bow", "Rick can draw ARROWS now! Pick them with [C] and shoot with [B]. They fly far across pits."]],
          map: ["3333333333333", "3000000000003", "3000000000003", "3333330333333", "3330000000003", "30    0000003", "3330000000003", "3000000000003", "3333330333333", "3000000000003", "3000000000003", "3333330333333", "3000000000003", "3000000000003", "3333330333333", "3000000000003", "3000000000003", "3000000000003", "3333333333333"],
          obj: ["2  2     2  2", "      F      ", "  i   h   i  ", "      #      ", "        999  ", " *      9*9  ", "        999  ", "   p  ?      ", "2     K     2", " m c      m ", "             ", "2     D     2", "  a   ?   a  ", "      k      ", "2     S     2", "             ", "  B     s    ", "    R   C    ", "2  2     2  2"],
          hints: [["Skeletons guard the key. The mushrooms spit: Rick's shield stops it. A cracked rock needs a bomb.", "it-bomb"],
            ["Two crystals, lit within a few seconds of each other. The far one is across a pit: Rick's arrows reach it. The one behind rocks needs the boomerang.", "it-bow"]] }) },
      { id: "3-B", name: "The Stone Giant", kind: "Boss", boss: true, mode: "grid", music: "boss", par: 130,
        post: [["story-09", "The giant crumbled into a sleepy hill. A red curtain rose where it had stood, and a spotlight found them. A puppet with a clipboard yelled: \"You're ON!\""]],
        cfg: Object.assign({}, KING, GRASSY, { boss: "giant", oneCam: true, zoom: 1.15, rick: ["bow", "shield"], court: ["boomerang", "pot"],
          map: ["3333333333333", "3000000000003", "3000000000003", "3000000000003", "3000000000003", "3000000000003", "3000000000003", "3000000000003", "3000000000003", "3000000000003", "3333333333333"],
          obj: ["1  1  1  1  1", "             ", "      E      ", "             ", "             ", "             ", "  h       h  ", "             ", "    R   C    ", "             ", "             "] }) }
    ] });

  /* ================= 4. THE FELT THEATER ================= */
  C.push({ name: "The Felt Theater", kind: "Puppet variety show", world: "world-04", music: "stage",
    blurb: "A felt puppet theater where the show has gone wrong. Dance, catch pies, play in the band, fire the cannon, and get the Diva off the stage.",
    levels: [
      { id: "4-1", name: "Spotlight Dance", kind: "One dances, one lights", mode: "stage", page: 8, par: 90, cfg: { act: "spot", goal: 150, pageAt: 1 } },
      { id: "4-2", name: "Pies and Tomatoes", kind: "Catch pies, block tomatoes", mode: "stage", par: 90, cfg: { act: "pies", goal: 120 },
        post: [["story-10", "Backstage was chaos. Courtnee got tangled in puppet strings, Rick got a pie in the face, and the stunt chicken was climbing into a cannon."]] },
      { id: "4-3", name: "The Puppet Band", kind: "Rhythm number", mode: "stage", page: 9, par: 80, cfg: { act: "band", bpm: 112, beats: 88, seed: 11, pageAt: 1 } },
      { id: "4-4", name: "The Cannon Act", kind: "One aims, one fires", mode: "stage", par: 90, cfg: { act: "cannon", need: 4, shots: 8 } },
      { id: "4-B", name: "The Diva", kind: "Boss", boss: true, mode: "stage", music: "boss", par: 100, cfg: { act: "diva" },
        post: [["story-11", "The crowd went wild. Then the stage floor turned to paper, and their boots began to turn to watercolour. A hand-painted comic page was waiting: THE AWAKENING."]] }
    ] });

  /* ================= 5. THE AWAKENING ================= */
  const pg = (id, name, kind, title, recipe, o, extra) => Object.assign({ id: id, name: name, kind: kind, mode: "comic", cfg: Object.assign({ recipe: recipe, title: title }, o || {}) }, extra || {});
  C.push({ name: "The Awakening", kind: "Run across a watercolour comic", world: "world-05", music: "comic",
    blurb: "The old R.C. Comics story, painted in watercolour. Run panel to panel with a small green squire, and finally finish the comic.",
    levels: [
      pg("5-1", "Called and Chosen", "Find the two signs", "Page 1: CALLED AND CHOSEN", "F8 Fi5 G3 Fi4 U2 Fi4 S2 F4 Q6 F4 V F3 O2 F5 U4 F4 O2 Fi4 D2 F4 X Fi5 G6 Fi5 E F8 T", { rule: "chosen", tipText: "Each of you has been sent a sign. Find both blue lights! Rick draws with [B] (bridges, ladders). Courtnee slashes ink vines with [B]." }),
      pg("5-2", "Dream", "The page melts under your feet", "Page 2: DREAM", "F8 Fi6 G3 Fi6 U1 Fi5 G4 Fi6 D1 F4 X Fi6 G6 Fi6 U2 Fi5 S2 F4 Q6 Fi4 G3 Fi6 T", { rule: "dream", melt: true, tipText: "A strange dream: the paint melts where you step, and paints itself back. Keep moving!" }),
      pg("5-3", "Late", "A mad dash", "Page 3: LATE!", "F6 Fi8 G3 Fi5 U2 Fi6 G4 Fi5 D2 Fi6 U4 Fi6 G6 Fi8 E Fi6 G3 Fi6 U2 Fi8 T", { rule: "late", time: 75, tipFace: "cc-mouse", tipText: "The messenger mouse says the get-together already started. Run! Beat the clock for a lost page." }, { page: 10 }),
      pg("5-4", "The Temple", "A race, against each other", "Page 4: A RACE TO THE TEMPLE", "F6 Fi8 G3 Fi6 U2 Fi6 G3 Fi6 U1 Fi6 G2 Fi8 D2 Fi6 G3 Fi8 U2 Fi8 T", { rule: "race", time: 60, tipText: "Race you to the temple! First one there wins five ink drops. (You both still have to get there.)" }),
      pg("5-5", "The Grand Elder", "Trying to hide", "Page 5: THE GRAND ELDER", "F6 H F5 H Fi5 H F6 U2 H Fi5 H F6 G3 H Fi6 H F5 D1 H Fi6 H F6 T", { rule: "sneak", tipFace: "cc-elder", tipText: "Sneak past the Grand Elder! Move while he dozes. When he LOOKS, be in a bush or stand perfectly still." }),
      pg("5-6", "The Invasion", "Defend the temple gate", "Page 6: THE INVASION", "F40", { rule: "invade", tipFace: "cc-invader", tipText: "Watch out! Invaders are coming for the temple gate on the left. Courtnee: slash them. Rick: draw a BOX in their way to hold them back." },
        { music: "boss", pre: [["story-12b", "In the distance, something was coming over the misty hills. An army in dark armor. The Grand Master rolled up his sleeves."]] }),
      pg("5-7", "Close Call", "Duck and dodge", "Page 7: CLOSE CALL", "F6 Fi8 G3 Fi8 U2 Fi8 G6 Fi8 D2 Fi8 X Fi8 T", { rule: "dodge", tipText: "Rocks fall, arrows fly. Hold DOWN to duck under arrows, and step out from under the rocks. Courtnee's slash knocks arrows away." }),
      pg("5-8", "It's Kick Butt Time", "Boss, with the Grand Master", "Page 8: IT'S KICK BUTT TIME", "F26 T", { rule: "boss", tipFace: "cc-master", tipText: "The Grand Master has had enough! The Invader Chief charges. Rick: draw a BOX in his path so he trips. Then Courtnee slashes, and the Master kicks!" }, { boss: true, music: "boss" }),
      pg("5-9", "Ultimate Power", "Finish the comic", "Page 9: ULTIMATE POWER", "F24 T", { rule: "power", tipFace: "cc-orb", tipText: "A blue light appears. This is the page where the old comic stopped, back in 2011. Walk up to the light, together." },
        { pre: [["story-12", "Inside the temple, a ball of blue light floated above a stone. Rick and Courtnee each reached out a hand, and stopped, and looked at each other."]],
          post: function () { return [["story-12c", "So that is how they finished it. " + ({ share: "The power was shared with everyone.", land: "The power went back to the land.", lantern: "The power became a small lantern, to light the way." }[R.S.ending] || "") + " Rick painted the last panel. Courtnee lettered the last caption."],
            ["story-13", "The page turned to a glowing hall with five doors. Behind each one stood somebody Rick knew very well. Everything the kids have, they get from him."]]; } })
    ] });

  /* ================= 6. THE HALL OF SPARKS ================= */
  C.push({ name: "The Hall of Sparks", kind: "Five family games", world: "world-06", music: "sparks",
    blurb: "One door for each spark Rick passed on: Eli's race, Felix's kart, Karah's music, Oliver's story and Laurel's van.",
    levels: [
      { id: "6-1", name: "Eli's Relay", kind: "Foot race relay", mode: "relay", page: 11, par: 60, cfg: {} },
      { id: "6-2", name: "Felix's Two-Seat Kart", kind: "One drives, one pumps the turbo", mode: "lane", par: 80,
        cfg: { vehicle: "kart", job: "pump", road: "road", roadRep: [1, 33], side: "grass", sky: sk("town", "kingdom"), fog: 0xbfe0f5, scenery: ["tree", "tree", "house"], scenScale: 0.7, rock: "cone", rockScale: 2, len: 1700, goalText: "Felix's kart race", speed: 29, seats: [[0, 0.3, -0.2], [0, 0.45, 0.55]], hscale: 0.62, icon: "sk-felix", tipFace: "sk-felix",
          tipText: "Felix's kart race! The DRIVER steers. The RIDER taps [A] when it says TAP to fill the turbo, and throws pies with [B] at karts ahead. Press [T] to swap seats." } },
      { id: "6-3", name: "Karah's Duet", kind: "Bass and keytar", mode: "stage", par: 80,
        cfg: { act: "band", bpm: 120, beats: 96, seed: 23, band: ["sk-karah"], art: ["sk-karah", "sk-karah"], names: ["Rick: bass", "Courtnee: keytar"], word: "Groove", look: { sky0: "#3a1a6a", sky1: "#b03a8a", back: "world-06", crowd: ["sk-eli", "sk-felix", "sk-oliver", "sk-laurel", "sk-dog"] },
          tipText: "Karah counts you in: one, two, three, four! Rick plays bass, Courtnee plays keytar. Press [A] and [B] when your notes reach the line." } },
      { id: "6-4", name: "Oliver's Story", kind: "Take turns wrecking a story", mode: "story", page: 12, par: 60, cfg: { tale: 0 } },
      { id: "6-5", name: "Laurel's Van Dash", kind: "One drives, one works the door", mode: "lane", boss: true, par: 110,
        post: [["story-14", "And then they all drew together on one giant sheet of paper, Rick and his sketchbook kids, while Courtnee held the lamp. Nobody wanted to stop."],
          ["story-15", "But when they looked up, almost everything was blank. Only a small island of color was left, and a wave of ink was rising all around it."]],
        cfg: { vehicle: "van", job: "door", road: "road", roadRep: [1, 33], side: "grass", sky: sk("town", "kingdom"), fog: 0xbfe0f5, scenery: ["house", "tree", "house"], scenScale: 0.8, rock: "barrier", rockScale: 1.3, len: 1650, speed: 27, sparse: 1.5, seats: [[-0.45, 1.05, -1.0], [0.45, 1.05, -1.0]], hscale: 0.55, icon: "sk-laurel", tipFace: "sk-laurel",
          tipText: "Laurel's van! Pick up everybody. DRIVER: pull over to the green stop and slow down with [B]. RIDER: hold [A] to open the door while you roll through the stop." } }
    ] });

  /* ================= 7. THE BLANK PAGES ================= */
  const BLANK = { sky: "blank", bg: 0xf4f0e8, topTex: "gridpaper", sideTex: "pages", floorY: -9, fallY: -5, light: 0xffffff, ground: 0xd8d0c0, fog: 0xf4f0e8, drawLife: 26 };
  C.push({ name: "The Blank Pages", kind: "The game keeps changing", world: "world-07", music: "blank",
    blurb: "The Blot has erased almost everything. The kind of game switches every minute, and Rick has to draw the world back.",
    levels: [
      { id: "7-1", name: "Draw It Back", kind: "Platforming, then space", mode: "grid", par: 170, parts: [
        { mode: "grid", name: "The empty desk", cfg: Object.assign({}, BLANK, { cam: "chase",
          intro: ["Everything is blank! Rick: draw bridges from island to island. Courtnee: keep the ink off him.", "blot-puddle"],
          map: ["11111", "11111", "11111", "     ", "     ", "     ", "11111", "11111", "     ", "     ", "11111", "11111", "11111", "     ", "     ", "     ", "11111", "11111", "     ", "     ", "11111", "11111", "11111"],
          obj: ["  F  ", "     ", " i i ", "     ", "  g  ", "     ", " e~e ", "  i  ", "     ", "     ", " i~i ", "  e  ", " i i ", "     ", "  i  ", "     ", " e~e ", "  i  ", "     ", "     ", " i~i ", "     ", " R C "] }) },
        { mode: "space", name: "A scrap of space", cfg: { time: 40, goal: "next scrap", sky: "blank", hard: 1.3 } }] },
      { id: "7-2", name: "Scraps of the Show", kind: "Puppets, then the comic", mode: "stage", par: 150, parts: [
        { mode: "stage", name: "A bit of red curtain", music: "stage", cfg: { act: "pies", goal: 70 } },
        { mode: "comic", name: "Half a comic page", music: "comic", cfg: { recipe: "F6 Fi6 G6 Fi6 V Fi6 U4 Fi6 X Fi6 G6 Fi6 T", title: "A PAGE WITH NO NUMBER", wash: "paper", tipText: "Half a comic page is left. You know what to do: draw, slash, and push together." } }] },
      { id: "7-3", name: "Everything at Once", kind: "Speeder, band, dungeon", mode: "lane", par: 170,
        post: [["story-16", "Rick drew faster than he had ever drawn. Color poured out of the pencil tip and pushed the ink back, while Courtnee knocked away every blob."]],
        parts: [
          { mode: "lane", name: "A canyon with no walls", music: "space", cfg: { vehicle: "speeder", hover: true, job: "swat", road: "paper", side: "paper", sky: "blank", bg: 0xf4f0e8, fog: 0xf4f0e8, scenery: ["canyonrock"], len: 800, goalText: "To the next scrap", seats: [[0, 0.8, -0.25], [0, 0.85, 0.5]], hscale: 0.7, tipText: "Driver steers, rider swats the ink bats. Swap seats with [T]." } },
          { mode: "stage", name: "A song with no band", music: "stage", cfg: { act: "band", bpm: 120, beats: 52, seed: 31, band: ["blot-puddle"], word: "Song" } },
          { mode: "grid", name: "A dungeon with no walls", music: "kingdom", cfg: Object.assign({}, BLANK, { cam: "top", hp: 5, rick: ["bridge", "box", "shield"], court: ["pot", "fur"],
            map: ["000000000", "000000000", "    0    ", "000000000", "000000000", "         ", "         ", "000000000", "    0    ", "000000000", "000000000", "         ", "         ", "000000000", "000000000"],
            obj: ["    F    ", "  i   i  ", "    T    ", " t     t ", "    e    ", "         ", "         ", "    ~    ", "    S    ", "  B   s  ", "  e   e  ", "         ", "         ", "    ~    ", "  R   C  "],
            intro: ["A dungeon with no walls. Bridges, a block for the button, and two more buttons to stand on together. The bridge only appears… when Rick draws it!", "face-both"] }) }] },
      { id: "7-B", name: "The Ink Twin", kind: "Boss", boss: true, mode: "grid", music: "boss", par: 130,
        post: [["story-17", "The ink twin melted away. And there it was at last: the Great Blot itself, wearing a crooked paper crown, on the very last panel of the book."]],
        cfg: Object.assign({}, BLANK, { cam: "top", hp: 5, boss: "twin", oneCam: true, zoom: 1.1, rick: ["shield", "box"], court: ["pot"],
          map: ["0000000000000", "0000000000000", "0000000000000", "0000000000000", "0000000000000", "0000000000000", "0000000000000", "0000000000000", "0000000000000"],
          obj: ["             ", "             ", "      E      ", "             ", "  h       h  ", "             ", "             ", "    R   C    ", "             "] }) }
    ] });

  /* ================= 8. THE LAST PANEL ================= */
  C.push({ name: "The Last Panel", kind: "The final battle, in four parts", world: "world-08", music: "boss",
    blurb: "The Great Blot, on the last panel of the sketchbook. Everything you have learned, one more time. Then finish the comic together.",
    levels: [
      { id: "8-1", name: "The Ink Storm", kind: "Starfighter against the wave", mode: "space", par: 100, cfg: { boss: ["blot-wave", 70, "The Great Blot"], sky: sk("storm", "space"), tipText: "The Blot is a giant wave! One of you flies and dodges its ink. The other aims and holds [A]. Swap seats with [T]." } },
      { id: "8-2", name: "The Paper King", kind: "Two buttons, one crown", mode: "grid", par: 120,
        cfg: Object.assign({}, KING, { foes: { e: ["ink-drop", "walk", 1.3] }, topTex: tx("papercrumple", "paper"), sideTex: "ink", bg: 0x14141f, sky: sk("storm", ""), decal: "ink", trim: "", liquid: 0x15151f, boss: "king", hold: "s", oneCam: true, zoom: 1.15, rick: ["shield", "box"], court: ["pot"],
          map: ["0000000000000", "0000000000000", "0000000000000", "0000000000000", "0000000000000", "0000000000000", "0000000000000", "0000000000000", "0000000000000"],
          obj: ["             ", "             ", "      E      ", "             ", "             ", " s    h    s ", "             ", "    R   C    ", "             "] }) },
      { id: "8-3", name: "Lullaby for a Blot", kind: "Sing it to sleep", mode: "stage", par: 80,
        cfg: { act: "band", bpm: 104, beats: 84, seed: 47, band: ["blot-face"], word: "Lullaby", look: { sky0: "#0e0e1c", sky1: "#2a2a5a", back: "world-08", curtain: "ink", crowd: ["ink-drop", "ink-bat", "ink-spider", "ink-bottle"] }, tipText: "Even a Great Blot gets sleepy. Play it a lullaby: [A] and [B] when your notes reach the line." } },
      { id: "8-B", name: "The Last Panel", kind: "Final boss", boss: true, mode: "lastpanel", page: 13, par: 120,
        parts: [{ mode: "lastpanel", name: "The line", cfg: {} }, { mode: "finale", name: "The last page", music: "menu", cfg: {} }],
        post: function () { const e = R.ENDINGS[R.S.ending2] || R.ENDINGS.home; return [["story-18", "One pencil line, drawn together, and the Great Blot shrank down to a small, friendly puddle with big eyes. It only ever wanted to be in the story. So they gave it a bottle to sit in, and a tiny pencil."],
          ["story-19", "Side by side at the drawing table, they finished the last page: one drawing, one lettering, the little ink puddle holding the paper flat. " + e[1]],
          ["ending", "In the morning the whole family crowded around to read it: Rick, Laurel, Karah, Eli, Oliver, Felix and Uncle Courtnee. The best comic R.C. Comics ever made. THE END. (Check the Sketchbook for the Lost Issue!)"]]; } }
    ] });

  R.CHAPTERS = C;

  /* ================= VERSUS ARCADE ================= */
  const ARENA = ["1111111111111", "1111111111111", "1111111111111", "1111111111111", "1111111111111", "1111111111111", "1111111111111", "1111111111111", "1111111111111"];
  R.ARCADE = [
    { id: "inkgrab", name: "Ink Grab", kind: "Grab the most ink drops", need: 1, mode: "grid", music: "desk", tip: "45 seconds. Grab more ink drops than your friend!",
      cfg: Object.assign({}, DESK, { timeLimit: 45, oneCam: true, zoom: 1.25, rain: true, map: ARENA, obj: ["2     7     3", "  i  i  i  i ", " i  i  g i   ", "   i  i   i  ", " i   e   i i ", "   i   i     ", " i  i g  i i ", "    R   C    ", "5           6"] }) },
    { id: "duel", name: "Light Sword Duel", kind: "Most junk troopers bonked", need: 2, mode: "grid", music: "space", tip: "You both have a light sword now. Slash the most troopers! [B] slashes and bats shots back.",
      cfg: Object.assign({}, SCRAP, { oneCam: true, zoom: 1.2, rick: ["poke"], court: ["knight"], map: ARENA, obj: ["1     4     2", "             ", "   3     3   ", "             ", "             ", "             ", "   3     3   ", "    R   C    ", "2           1"],
        waves: [[["j", 3, 1], ["j", 9, 1], ["j", 6, 1]], [["j", 2, 1], ["j", 6, 1], ["j", 10, 1], ["j", 4, 2]], [["j", 1, 2], ["j", 4, 1], ["j", 8, 1], ["j", 11, 2], ["j", 6, 2]]] }) },
    { id: "speeder", name: "Speeder Dash", kind: "Canyon race", need: 2, mode: "lane", music: "space", tip: "Race through the canyon! Steer around the rocks, hit the green boost pads.",
      cfg: Object.assign({ vehicle: "speeder", hover: true, side: "sand", sideCol: 0xf0b890, scenery: ["canyonrock", "junk"], len: 1100, half: 10, seats: [[0, 0.8, -0.1]], hscale: 0.7 }, CANYON, CANYONSKY) },
    { id: "bush", name: "Bush Bash", kind: "Cut the most bushes", need: 3, mode: "grid", music: "kingdom", tip: "45 seconds. Swing with [A], cut bushes and smash pots for ink!",
      cfg: Object.assign({}, KING, GRASSY, { timeLimit: 45, oneCam: true, zoom: 1.2, rick: ["shield"], court: ["pot"], map: ["3333333333333", "3000000000003", "3000000000003", "3000000000003", "3000000000003", "3000000000003", "3000000000003", "3000000000003", "3333333333333"],
        obj: ["1  1  1  1  1", " xxoxx xxoxx ", " x x o x x x ", " xox x x xox ", " x x e x x x ", " xxo x x oxx ", " x x o x x x ", "    R   C    ", "             "] }) },
    { id: "pies", name: "Pie Fight", kind: "Catch the most pies", need: 4, mode: "stage", music: "stage", cfg: { act: "pies", time: 45 } },
    { id: "rhythm", name: "Rhythm Battle", kind: "Most notes hit", need: 4, mode: "stage", music: "stage", cfg: { act: "band", bpm: 124, beats: 72, seed: 5 } },
    { id: "cannon", name: "Cannon Contest", kind: "Most hoops", need: 4, mode: "stage", music: "stage", cfg: { act: "cannon", shots: 8 } },
    { id: "temple", name: "Temple Race", kind: "Side-scrolling race", need: 5, mode: "comic", music: "comic", cfg: { rule: "race", time: 60, versus: true, bothDraw: true, title: "TEMPLE RACE", recipe: "F6 Fi8 G3 Fi6 U2 Fi6 G4 Fi6 U1 Fi6 G3 Fi8 D2 Fi6 G4 Fi8 U2 Fi8 T", tipText: "First to the temple gate wins!" } },
    { id: "doodle", name: "Doodle Race", kind: "Draw your own track", need: 5, mode: "comic", music: "comic", cfg: { rule: "race", time: 90, versus: true, bothDraw: true, title: "DOODLE RACE", wash: "paper", recipe: "F6 Fi4 G6 Fi4 U4 Fi4 G7 Fi4 U5 Fi4 G6 Fi4 D2 G8 Fi4 U4 Fi6 T", tipText: "The track is missing! You BOTH have pencils: press [B] at a gap for a bridge, at a wall for a ladder (climb with UP). First to the gate wins!" } },
    { id: "dream", name: "Dream Dash", kind: "Race on a melting page", need: 5, mode: "comic", music: "comic", cfg: { rule: "race", melt: true, dream: true, time: 60, versus: true, bothDraw: true, title: "DREAM DASH", recipe: "F6 Fi8 G3 Fi8 G4 Fi8 U2 Fi8 G3 Fi8 D2 Fi8 G4 Fi8 T", tipText: "The page melts where you step. Do not stop running!" } },
    { id: "sprint", name: "Hundred Metre Sprint", kind: "Tap as fast as you can", need: 6, mode: "relay", music: "sparks", cfg: {} },
    { id: "kart", name: "Kart Sprint", kind: "Kart race", need: 6, mode: "lane", music: "sparks", tip: "Kart race! Steer around the cones and grab the boost pads.",
      cfg: { vehicle: "kart", road: "road", roadRep: [1, 33], side: "grass", sky: sk("town", "kingdom"), fog: 0xbfe0f5, scenery: ["tree", "house"], scenScale: 0.7, rock: "cone", rockScale: 2, len: 1200, half: 10, seats: [[0, 0.3, -0.2]], hscale: 0.62 } }
  ];

  /* ================= THE SKETCHBOOK ================= */
  R.BOOK = [
    { art: "r-stand", name: "Rick", text: "The artist the whole family gets it from. His pencil draws bridges, boxes, springs, shields and ladders that turn real for a little while." },
    { art: "c-stand", name: "Uncle Courtnee", text: "Rick's best friend. He drags a trunk full of homemade costumes, and every costume is a different power." },
    { art: "pow-knight", name: "Space Knight costume", text: "A brown robe and a blue toy light sword. Slashes ink and bats shots right back." },
    { art: "pow-fur", name: "Fur Suit costume", text: "Big, shaggy and strong. Pushes heavy blocks and can toss Rick through the air.", need: "1-1" },
    { art: "pow-robot", name: "Tiny Robot costume", text: "A cardboard box and a colander. Small enough for vents, clever enough to hack panels.", need: "1-2" },
    { art: "pow-hunter", name: "Bottle Jetpack costume", text: "Green cardboard armor and two soda bottles. Hovers across gaps.", need: "1-2" },
    { art: "pow-pot", name: "Pot Knight costume", text: "A pot for a helmet, a trash can lid for a shield. The fashion of Inkmoor.", need: "2-B" },
    { art: "pow-puppeteer", name: "Puppeteer costume", text: "A black turtleneck and a beret. Very serious about puppets.", need: "3-B" },
    { art: "boss-eraser", name: "The Giant Eraser", text: "Grumpy because the Blot keeps making messes. Bonks into drawn boxes.", need: "1-B" },
    { art: "s-robot", name: "Propeller Bot", text: "A helpful little one-eyed robot from the scrapyard.", need: "2-1" },
    { art: "s-alien", name: "The Four-Eyed Mechanic", text: "Fixes starfighters. Sees everything, twice.", need: "2-1" },
    { art: "s-trooper", name: "Junk Trooper", text: "Mismatched scrap armor. Only a light sword gets through.", need: "2-3" },
    { art: "boss-baron", name: "The Scrap Baron", text: "A small round space pirate with a very large coat and a walker built from junk.", need: "2-B" },
    { art: "k-hermit", name: "The Hermit", text: "Has a lantern and good advice: every door in Inkmoor takes two.", need: "3-1" },
    { art: "k-slime", name: "Leaf Slime", text: "Round, green, bouncy. Not very clever.", need: "3-1" },
    { art: "k-fox", name: "The Shopkeeper Fox", text: "Sells potions. Buys nothing.", need: "3-2" },
    { art: "k-chest", name: "Chester", text: "A treasure chest with feet. It runs away if you are rude.", need: "3-2" },
    { art: "k-fairy", name: "Firefly in a Jar", text: "A tiny helpful firefly. Lights up dark dungeons.", need: "3-3" },
    { art: "k-skeleton", name: "Wobbly Knight", text: "A skeleton knight with a wobbly sword. Guards keys.", need: "3-3" },
    { art: "boss-giant", name: "The Stone Giant", text: "Two crystals, two heroes, one moment.", need: "3-B" },
    { art: "p-manager", name: "The Stage Manager", text: "Nervous. Orange. Holding a clipboard. \"You're ON!\"", need: "4-1" },
    { art: "p-chicken", name: "The Stunt Chicken", text: "Lives to be fired out of a cannon.", need: "4-4" },
    { art: "p-drummer", name: "The Drummer", text: "Tall, green, wild yarn hair. Never stops.", need: "4-3" },
    { art: "p-twins", name: "The Balcony Twins", text: "Two grumpy critics sharing one sweater. They bring their own tomatoes.", need: "4-2" },
    { art: "p-mouse", name: "The Opera Mouse", text: "Tiny. Pink. Extremely loud.", need: "4-3" },
    { art: "p-rabbit", name: "The Magician", text: "A rabbit who pulls a man out of a hat.", need: "4-2" },
    { art: "p-chef", name: "The Hippo Chef", text: "Bakes the pies that get thrown.", need: "4-2" },
    { art: "boss-diva", name: "The Diva", text: "She will not leave the stage. She does love a spotlight, though.", need: "4-B" },
    { art: "cc-squire", name: "The Squire", text: "A small green squire in a too-big helmet. Brave, and usually late.", need: "5-1" },
    { art: "cc-mouse", name: "The Messenger", text: "Brings scrolls. Mostly bad news.", need: "5-3" },
    { art: "cc-elder", name: "The Grand Elder", text: "Very old, very wise, and a very light sleeper.", need: "5-5" },
    { art: "cc-master", name: "The Grand Master", text: "A heron in martial arts robes. When he rolls up his sleeves, it is kick butt time.", need: "5-8" },
    { art: "cc-invader", name: "The Invader Chief", text: "Dark armor, horned helmet. Trips over boxes.", need: "5-8" },
    { art: "cc-orb", name: "The Blue Light", text: "Ultimate power. What would you do with it?", need: "5-9" },
    { art: "sk-eli", name: "Sketch Eli", text: "Runs like the wind. Got that spark from Dad.", need: "6-1" },
    { art: "sk-felix", name: "Sketch Felix", text: "Helmet on, always racing.", need: "6-2" },
    { art: "sk-karah", name: "Sketch Karah", text: "Bass guitar and a count-in: one, two, three, four!", need: "6-3" },
    { art: "sk-oliver", name: "Sketch Oliver", text: "A storybook in one hand and a wooden sword in the other.", need: "6-4" },
    { art: "sk-laurel", name: "Sketch Laurel", text: "Car keys ready. Everybody in the van!", need: "6-5" },
    { art: "sk-dog", name: "Sketch Dog", text: "A friendly pencil-sketch dog. Fetches erasers.", need: "6-5" },
    { art: "boss-twin", name: "The Ink Twin", text: "A copy of both heroes. It can copy anything except a high five.", need: "7-B" },
    { art: "boss-king", name: "The Paper King", text: "Folded from old comic pages. Hides behind a shield.", need: "8-2" },
    { art: "blot-crown", name: "The Great Blot", text: "A spill of living ink that was erasing the book. More mischievous than scary.", need: "8-B" },
    { art: "blot-puddle", name: "Blot (retired)", text: "Now a small friendly puddle in a bottle. Holds the paper flat.", need: "8-B" }
  ];
  R.PAGES = [
    { pic: "cc-squire", where: "Pencil Bridges (chapter 1)", text: "THE LOST ISSUE, page 1. Once there was a small green squire who was always, always late." },
    { pic: "cc-mouse", where: "Coffee Cup Lake (chapter 1)", text: "Page 2. One morning a messenger mouse brought him a scroll. It said only: YOU HAVE BEEN CHOSEN." },
    { pic: "cc-orb", where: "Eraser Chase (chapter 1)", text: "Page 3. That night he dreamed of a blue light, floating over an open hand." },
    { pic: "world-05", where: "Two-Seat Starfighter (shoot 12 or more)", text: "Page 4. He woke up late, of course, and ran the whole way across the misty hills." },
    { pic: "cc-gate", where: "Canyon Speeder Chase (bump less than 4 times)", text: "Page 5. At the end of the road stood a temple with a face carved in its gate." },
    { pic: "cc-elder", where: "The Forest Dungeon (chapter 3)", text: "Page 6. Inside sat the Grand Elder, who was very old and only pretending to be asleep." },
    { pic: "cc-master", where: "The Water Dungeon (chapter 3)", text: "Page 7. Beside him stood the Grand Master, who could kick a falling leaf in half." },
    { pic: "cc-scout", where: "The Tower Dungeon (chapter 3)", text: "Page 8. \"Something is coming over the hills,\" said the Master. A scout on a lizard. Then another." },
    { pic: "cc-invader", where: "Spotlight Dance (chapter 4)", text: "Page 9. Then a whole army, led by a chief in a horned helmet. THE INVASION had begun." },
    { pic: "story-12b", where: "The Puppet Band (hit most notes)", text: "Page 10. The squire's knees knocked. But he stood on the temple wall anyway. That is what brave means." },
    { pic: "r-sword", where: "Late (beat the clock, chapter 5)", text: "Page 11. Two strangers stood with him: one with a giant pencil, one in a brown hood. IT'S KICK BUTT TIME." },
    { pic: "story-12", where: "Eli's Relay (beat Eli)", text: "Page 12. When the dust settled, the blue light appeared. ULTIMATE POWER. Everyone held their breath." },
    { pic: "tm-highfive", where: "Oliver's Story (chapter 6)", text: "Page 13. What is power? Who should have it? The two friends looked at each other, and high-fived. They knew." },
    { pic: "story-12c", where: "The Last Panel (chapter 8)", text: "Page 14. And this page, the last one, the one that was blank since 2011, they finished together. THE END." }
  ];
  R.PENCILS = ["Yellow pencil", "Red crayon", "Black marker", "Paint brush", "Glow pen", "White chalk", "Fountain pen", "Rainbow pencil"];
  // button names inside hints: [A] [B] [C] [T] are swapped for the real button the player is using
  R.keyText = function (s) { return s.replace(/\[A\]/g, "<b>" + R.btn("a") + "</b>").replace(/\[B\]/g, "<b>" + R.btn("b") + "</b>").replace(/\[C\]/g, "<b>" + R.btn("c") + "</b>").replace(/\[T\]/g, "<b>" + R.btn("t") + "</b>"); };
})();

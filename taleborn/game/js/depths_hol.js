// Taleborn Depths: Hollowmere. Three long side quests and three multi-floor places (story/11_DEPTHS_AND_MYTHS.md, Section 7).
//   HOL-D1 "Operation Footnote" (HOL-S29 to S33, condensed): Agent Verity in the Sighting Diner, three "corrected" storytellers,
//          the Fact-Check Station in the Glint Mine under Gloaming Gorge (3 floors), and the Consensus Press over Barrow's fire.
//          Verity's Fact-Check rule: use the same move two turns in a row and it's [DISPUTED].
//   HOL-D2 "The Singing Lady" (Fergus, after the Fog Horn): the lighthouse cellar drops into the drowned sea caves under Morrowby
//          (3 floors). The Loch Lady has a Redactor tag on her fin. Call her with the Fog Horn, and the Keeper's Lens comes home.
//   HOL-D3 "Sublevel Thirteen" (Shush, after he turns Night Guide): under Totally a Weather Station, the floors he filed things on.
//          Records, Holding, and the Dark Room, where an old Redactor file shows two boys at Camp Pinecrook, age twelve: Wren and Eddie.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const D = TB.DEEP, L = TB.LOOKS, f = TB.flag, set = TB.setFlag;
  const lines = D.lines;

  Object.assign(L, {
    verity: { shirt: "#8a8a8e", hair: "#9a9aa2", pants: "#4a4a52", glasses: true },
    dash: { shirt: "#c8a060", hair: "#7a4a2a", pants: "#5a4a3a", hat: "#d8c08a" },
    priya: { shirt: "#3a5a6a", hair: "#1a1a1a", pants: "#2a2a3a" },
    miner: { shirt: "#7a5a3a", hair: "#4a3a2a", pants: "#3a3a4a", hat: "#e8c84a" },
  });
  const verityLook = L.verity, shushLook = L.shush || L.grunt, fergusLook = L.fergus || L.grunt;

  D.evoItem("cavediamond", "Cave Diamond", "A rough diamond from the Glint Mine. It glows a little in the dark. A Trunklet line Echo that holds it Ascends into Gemcoil. (Use from the Bag.)", { hint: "Miners say Trunklets dig for these." });
  D.evoItem("wordscroll", "Word Scroll", "A long scroll with every version of every Hollowmere story on it, with citations. A Claylet line Echo that reads it Ascends into Kilnguard. (Use from the Bag.)", { hint: "Verity says a Claylet would love it." });
  D.evoItem("silvernugget", "Silver Nugget", "A lump of Glint Mine silver. A Glintchick that eats it by the old furnace in the mine Ascends. (Use from the Bag.)", { hint: "Glintchicks peck at silver.",
    where: () => /^hol_gm/.test((TB.world.map && TB.world.map.id) || ""), whereText: "It wants to eat it by the Glint Mine's old furnace, where it's warm. (Ember Crater's furnace room, the miners call it.)" });
  D.item("veritynotebook", "Verity's Old Notebook", "A school notebook. 'My Grandpa's Story, by Verity, age 8. The loch lady has three humps and she sings.' Red pen all over it.");
  D.item("keeperslens", "Keeper's Lens", "The old lighthouse lens, ground from loch glass. Fergus's granny lit it on foggy nights.");
  D.item("clearancebadge", "Clearance Badge", "Shush's old Redactor badge. CLEARANCE: EVERYTHING. It opens every door under the weather station.");

  // Verity's battle rule: the same move twice in a row is [DISPUTED] and fails
  const factCheck = (extra) => Object.assign({
    hud: () => "FACT-CHECK: the same move twice in a row is [DISPUTED]",
    myMove: (B, mv) => { const same = B.fcLast === mv.id; B.fcLast = mv.id; return same ? "VERITY stamps it: [DISPUTED]! " + (TB.MOVES[mv.id] ? TB.MOVES[mv.id].name : "The move") + " fails! (Tell it a different way.)" : null; },
  }, extra || {});

  // ======================================================================
  //  THE GLINT MINE (down, from Gloaming Gorge): the Fact-Check Station
  // ======================================================================
  const GM = { floor: "#6a5a4a", floor2: "#5e4f40", wall: "#2e2620", carpet: "#8a2a2a", tall: "#4a4030", water: "#2a3a4a", battleBg: "cave" };
  const gmEnc = { rate: 0.1, table: [["Glintchick", 88, 90, 3], ["Trunklet", 88, 90, 3], ["Spadelet", 88, 90, 2], ["Claylet", 88, 90, 2], ["Gemcoil", 89, 91, 1]] };
  D.dungeon({
    id: "hol_glintmine", name: "The Glint Mine", realm: "Hollowmere", kit: "TILE-DEEP-HOL-01", theme: GM, enc: gmEnc, exitStairs: true,
    smash: ["Metal", "Brawl", "Stone", "Ki"], smashText: "A cave-in. Old timbers and silver-grey rock.",
    entrance: { map: "hol_gorge", x: 16, y: 27, exact: true, look: "cave", label: "Glint Mine", cond: () => f("HOL_ARC_2_DONE"),
      blockedText: ["(An old mine mouth, boarded up. A painted sign: GLINT MINE. CLOSED. A newer, neater sign under it: NOTHING TO FACT-CHECK HERE.)"] },
    floors: [
      { id: "hol_gm1", name: "The Glint Mine: Upper Shafts", banner: "The Upper Shafts", dark: true, light: 150,
        map: [
          "WWWWWWWWWWWWWWWWWWWWWW",
          "WEFFFFWFFFFFFFWFFFFk$W",
          "WFF1FFWFF2FFFFXFFFFFFW",
          "WFFFFFXFFFFFFFWFFFFFFW",
          "WWWWDWWWWWWWWWWWWWWWWW",
          "WFFFFFFFFF3FFFFFFFFFFW",
          "WFFFFFFFFFFFFFFFFFF>FW",
          "WWWWWWWWWWWWWWWWWWWWWW",
        ],
        keyName: "Mine Key",
        chests: [{ item: "cavediamond", n: 1 }],
        onEnter: async () => {
          if (f("HOL_GM_IN")) return;
          set("HOL_GM_IN");
          await say("(Old mine tracks. Silver glints in the walls. And every ten steps, a neat new sign: PLEASE KEEP TO THE OFFICIAL PATH.)");
        },
        spots: {
          1: { sign: ["(Chalk on a beam, very old: 'GLINT MINE. Dig slow. Listen for the Trunklets. They know where the diamonds are.')", "(Under it, in red pen, very new: 'Citation needed.')"] },
          2: { trainer: { id: "dp_gm_miner", name: "OLD MINER HOLT", sight: 2, team: () => D.team([["Gemcoil", 89], ["Cavetusk", 90], ["Silverlure", 89]]), intro: ["These grey-hoodie folks put a desk in my mine. A DESK. Battle me. I need to hit something that isn't paperwork."], winLines: ["Ha! Good. Take the key off the hook back there. Lock 'em out of my mine."], prize: 5000 }, look: L.miner, dir: "down" },
          3: { trainer: { id: "dp_gm_gruntS", name: "REDACTOR GRUNT S", sight: 3, team: () => D.team([["Glintchick", 90], ["Trunklet", 90], ["Hoodhiss", 90]]), intro: ["Halt! Do you have an appointment? Please take a number. The number is 'no.'"], winLines: ["Your appointment has been... approved. Reluctantly."], prize: 5000 }, look: L.grunt, dir: "left" },
        } },
      { id: "hol_gm2", name: "The Glint Mine: The Fact-Check Station", banner: "The Fact-Check Station", light: 220,
        map: [
          "WWWWWWWWWWWWWWWWWWWWWW",
          "W<FFFFFFFWFFFFFFFWFF$W",
          "WFF1FFFFFWFF2FFFFWFFFW",
          "WFFFFFFFFRFFFFFFFRFFFW",
          "WFFFFFFFFWFFFFFFFWFF3W",
          "WWWWWWWWWWWWWWWWWWRWWW",
          "WFFFFFFFFFFFFFFFF4FF>W",
          "WWWWWWWWWWWWWWWWWWWWWW",
        ],
        chests: [{ item: "silvernugget", n: 1 }],
        riddles: [
          { who: "FILING CABINET", q: ["(A locked cabinet: LOCH MONSTER. 204 VERSIONS. 203 PENDING DELETION.)", "(A form on the lock: 'OFFICIAL COLOR OF THE LOCH LADY: ______.' Check the posters.)"], options: ["Green", "Grey", "Every color, depending who tells it"], answer: 1,
            right: "(You write GREY. The cabinet clunks open. You feel a little bad about it. Two hundred and three tellings rustle inside, waiting.)" },
          { who: "FILING CABINET", q: ["(Another cabinet: DROP BEAR (DISPUTED).)", "(The form: 'DROP BEARS ARE: ______.' Check the posters.)"], options: ["Fictional", "Real, mostly", "Above you"], answer: 0,
            right: "(You write FICTIONAL. Something thumps on the cabinet roof, offended. The drawer slides open anyway.)" },
          { who: "FILING CABINET", q: ["(The last cabinet: FAWN STORY (TWO ENDINGS?!).)", "(The form: 'THE FAWN STORY HAS ONE ENDING. THE ______ ONE.' Check the posters.)"], options: ["Happy", "Sad", "Both"], answer: 1,
            right: "(You write SAD. The lock opens. Behind it is a hallway, and a door with a brass plate: ACTING ADMIN. KNOCK. THEN WAIT.)" },
        ],
        spots: {
          1: { sign: ["(A poster: 'IF TWO PEOPLE TELL IT DIFFERENT, ONE IS WRONG.')", "(Under it, the OFFICIAL FACTS: 1. The Loch Lady is GREY. 2. Drop bears are FICTIONAL. 3. The fawn story has ONE ending: the SAD one.)", "(Someone has drawn a tiny smiling fawn in the corner. Then crossed it out. Then drawn it again.)"] },
          2: { trainer: { id: "dp_gm_gruntT", name: "REDACTOR GRUNT T", sight: 2, team: () => D.team([["Strollet", 90], ["Hoodhiss", 91], ["Wrenchgrem", 90]]), intro: ["The Agent's very busy. She's correcting the fawn story. It has two endings. She's furious."], winLines: ["Two endings and two losses. I need a lie-down."], prize: 5000 }, look: L.grunt, dir: "down" },
          3: { sign: ["(A mine-cart sticker, half peeled: 'CONSENSUS PRESS. SHIP TO: BARROW'S REST.')"] },
          4: { sign: ["(The old furnace room, cold for years. Miners called it Ember Crater, as a joke. A Glintchick would like it here.)"] },
        } },
      { id: "hol_gm3", name: "The Glint Mine: The Acting Admin's Office", banner: "The Acting Admin's Office", light: 220, enc: null,
        map: [
          "WWWWWWWWWWWWWWWW",
          "WKKKKFF1FFKKKKKW",
          "WFFFFFFFFFFFF2FW",
          "WFF3FFFFFFFFFFFW",
          "WFFFFFF<FFFFFFFW",
          "WWWWWWWWWWWWWWWW",
        ],
        spots: {
          1: { npc: true, id: "dp_verity_office", look: verityLook, dir: "down", cond: () => !f("HOL_ARC_3_DONE"), talk: () => HOL.office() },
          2: { obj: true, draw: (px, py) => { if (f("HOL_ARC_3_DONE")) return; TB.rr(px + 2, py - 30, 60, 84, 6, "#4a4a52", "#1a1a20", 3); TB.rr(px + 14, py + 30, 36, 18, 4, "#c83a3a"); },
            use: async () => { await say(f("HOL_ARC_3_DONE") ? "(Rails where the machine was. It rolled off down the tunnel toward Barrow's Rest.)" : "(A huge iron machine with a giant rubber stamp: the CONSENSUS PRESS. A label: 'PRINTS ONE OFFICIAL VERSION. STAMPS OUT ALL OTHERS.' A schedule: 'BARROW'S REST. NEXT TELLING.')"); } },
          3: { obj: true, draw: (px, py) => { TB.rr(px + 8, py + 10, 48, 30, 4, "#6a4a2a", "#2a1a10", 2); if (!S().bag.veritynotebook) TB.rr(px + 20, py + 4, 22, 14, 2, "#e8e0c8", "#c83a3a", 2); },
            use: () => HOL.notebook() },
        } },
    ],
  });

  // ======================================================================
  //  THE LOCH BELOW (down, from Morrowby Lighthouse): the drowned sea caves
  // ======================================================================
  const LB = { floor: "#4a5a5a", floor2: "#425050", wall: "#1a2428", carpet: "#3a6a7a", tall: "#2a4a4a", water: "#1a3a5a", battleBg: "night" };
  const lbEnc = { rate: 0.1, table: [["Lochling", 88, 90, 3], ["Ripplet", 88, 90, 2], ["Puddlemourn", 89, 91, 2], ["Selkiara", 89, 91, 1]] };
  D.dungeon({
    id: "hol_lochbelow", name: "The Loch Below", realm: "Hollowmere", kit: "TILE-DEEP-HOL-02", theme: LB, enc: lbEnc, exitStairs: true,
    entrance: { map: "hol_lighthouse", x: 7, y: 5, exact: true, look: "stairs", label: "Cellar", cond: () => f("HOL_LB_ON"),
      blockedText: ["(A trapdoor in the floor, nailed shut. Fergus has painted on it: NOT TODAY. AYE.)"] },
    floors: [
      { id: "hol_lb1", name: "The Loch Below: The Keeper's Cellar", banner: "The Keeper's Cellar", dark: true, light: 170,
        map: [
          "WWWWWWWWWWWWWWWWWW",
          "WEFFFFF~~~~FFFFFSW",
          "WFF1FFF~~~~FF2FFFW",
          "WFFFFFFFFFFFFFFFFW",
          "WSFFFFF~~~~FFFFFFW",
          "WWWWWWWWWWWWWGWWWW",
          "WF3FFFFFFFFFFFF>FW",
          "WWWWWWWWWWWWWWWWWW",
        ],
        pullText: () => "(You crank an old sluice wheel. Loch water gurgles away down a drain. Somewhere below, something very big turns over in its sleep.)",
        gateText: "(A sluice gate, rusted shut. Two wheels in this cellar would lift it.)",
        openText: "(Both sluices are open. The gate grinds up. Stone steps go down into the dark, still wet.)",
        onEnter: async () => {
          if (f("HOL_LB_IN")) return;
          set("HOL_LB_IN");
          await say("(Fergus's granny's cellar. Old rope, old lamps, a barrel marked HERRING (1961). The floor is cracked, and the crack goes all the way down to the loch.)");
        },
        spots: {
          1: { sign: ["(A tide chart in tidy old handwriting: 'Fog tonight. Lit the lens at nine. She sang at ten. Every boat home by eleven. — M. MacAllister, Keeper.')"] },
          2: { npc: true, id: "dp_lb_lochling", look: {}, dir: "down", drawFn: (px, py, t) => TB.drawCreature(TB.findSpecies("Lochling"), "front", px + 2, py - 6 + Math.sin(t * 2) * 2, 60),
            talk: async () => { await say("(A Lochling pokes its head out of the drain, looks at you, and points its nose down. Down, down. Then it's gone.)"); } },
          3: { sign: ["(Scratched into the step: 'IF YOU CAN HEAR HER, YOU'RE ALMOST HOME.')"] },
        } },
      { id: "hol_lb2", name: "The Loch Below: The Drowned Stair", banner: "The Drowned Stair", dark: true, light: 150,
        map: [
          "WWWWWWWWWWWWWWWWWWWW",
          "W<FFF~~FFFFFF~~FFFkW",
          "WFFFF~~FF1FFF~~FFFFW",
          "WFF2FFFFFFFFFFFFF$FW",
          "WFFFF~~FFFFFF~~FFFFW",
          "WWWWWWWWWWWWWWWWDWWW",
          "WFFFFFFFFFFFFFFFF>FW",
          "WWWWWWWWWWWWWWWWWWWW",
        ],
        keyName: "Old Morrow Key",
        chests: [{ item: "gildedink", n: 3 }],
        spots: {
          1: { trainer: { id: "dp_lb_diver", name: "BELL DIVER ROSS", sight: 2, team: () => D.team([["Plesiosovran", 90], ["Selkiara", 90], ["Harborkeep", 91]]), intro: ["You came down the cellar? Brave. I came down the Dive Bell. Nine years ago. I like it here. Battle?"], winLines: ["Good! The key to the old harbor door is on the far wall. It's rusty. So am I."], prize: 5000 }, look: L.miner, dir: "down" },
          2: { sign: ["(An Old Morrow street sign, under the water line: HARBOR STREET. Somebody has hung a little lantern on it.)"] },
        } },
      { id: "hol_lb3", name: "The Loch Below: The Singing Grotto", banner: "The Singing Grotto", dark: true, light: () => (f("HOL_LB_SANG") ? 320 : 170), enc: null,
        map: [
          "WWWWWWWWWWWWWWWWWW",
          "W~~~~~~~~~~~~~~~~W",
          "W~~~~~~~1~~~~~~~~W",
          "W~~~~~FFFFFF~~~~~W",
          "WFFFFFFFFFFFFFF2FW",
          "WFF3FFFF<FFFFFFFFW",
          "WWWWWWWWWWWWWWWWWW",
        ],
        onEnter: async () => { if (!f("HOL_LB_GROTTO")) { set("HOL_LB_GROTTO"); await say("(A huge cave, half full of still black water. The roof is so high you can't see it. Your footsteps echo... and something under the water listens.)"); } },
        spots: {
          1: { npc: true, id: "dp_lochlady", look: {}, dir: "down", drawFn: (px, py, t) => { if (!f("HOL_LB_RISEN")) return; TB.drawCreature(TB.findSpecies("Nessaur"), "front", px - 30, py - 70 + Math.sin(t * 1.2) * 4, 124); },
            talk: () => HOL.lochLady() },
          2: { obj: true, draw: (px, py, t) => { if (S().bag.keeperslens || f("HOL_LB_DONE")) return; const c = TB.ctx; c.fillStyle = "rgba(200,240,255," + (0.6 + Math.sin(t * 3) * 0.3) + ")"; c.beginPath(); c.arc(px + 32, py + 32, 12, 0, 7); c.fill(); },
            use: () => HOL.lens() },
          3: { sign: ["(Very old letters cut into the rock: 'SHE SINGS THEM HOME.' Someone has added, in pencil: 'citation: me. I heard it. — M.M.')"] },
        } },
    ],
  });

  // ======================================================================
  //  SUBLEVEL THIRTEEN (down, under Totally a Weather Station)
  // ======================================================================
  const SL = { floor: "#8a8e92", floor2: "#7e8286", wall: "#2e3236", carpet: "#3a4a5a", tall: "#4a5a4a", water: "#2a3a4a", battleBg: "night" };
  const slEnc = { rate: 0.07, table: [["Glowmoth", 88, 90, 3], ["Boltneck", 88, 90, 2], ["Spinechupa", 89, 91, 2], ["Pleasantwing", 89, 91, 1]] };
  D.dungeon({
    id: "hol_sublevel", name: "Sublevel Thirteen", realm: "Hollowmere", kit: "TILE-DEEP-HOL-03", theme: SL, enc: slEnc, exitStairs: true,
    itemDoor: { item: "clearancebadge", keep: true, need: "(A steel door. A badge reader blinks red: CLEARANCE REQUIRED.)", open: "(You hold up Shush's badge. CLEARANCE: EVERYTHING. The door hisses open.)" },
    entrance: { map: "hol_station", x: 13, y: 9, exact: true, look: "stairs", label: "Sublevel", cond: () => f("HOL_SL_ON"),
      blockedText: ["(A hatch in the floor with a sign: SUBLEVEL THIRTEEN. NOTHING DOWN HERE. NOTHING AT ALL. It's locked tight.)"] },
    floors: [
      { id: "hol_ws1", name: "Sublevel Thirteen: Records", banner: "Records", light: 240,
        map: [
          "WWWWWWWWWWWWWWWWWWWW",
          "WEFFFFKKKFFFFKKKFF$W",
          "WFF1FFFFFFF2FFFFFFFW",
          "WFFFFFKKKFFFFKKKFFFW",
          "WWWWWWWWWWWWWWWWIWWW",
          "WFFFF3FFFFFFFFFFF>FW",
          "WWWWWWWWWWWWWWWWWWWW",
        ],
        chests: [{ item: "masterink", n: 1 }],
        onEnter: async () => {
          if (f("HOL_SL_1")) return;
          set("HOL_SL_1");
          await say("(Fluorescent lights, every one of them on. Rows of filing cabinets. Every drawer labeled EXPLAINED.)");
          await say("SHUSH", "(over a crackly walkie-talkie) I'm right behind you. Well. I'm at the top of the stairs. That's behind you. Technically.");
        },
        spots: {
          1: { sign: ["(A drawer, open: 'SUBJECT: SHADOW ON LAMPLIGHT LANE. EXPLANATION: a coat on a hook. CASE CLOSED.' The photo shows a Strollet, waving.)"] },
          2: { trainer: { id: "dp_ws_clerk", name: "REDACTOR CLERK INGA", sight: 2, team: () => D.team([["Boltneck", 90], ["Glowmoth", 90], ["Wallperch", 91]]), intro: ["Nobody comes down here. Nobody's ALLOWED down here. I've been filing alone for three years. Battle?"], winLines: ["Okay. You win. Can I go home? Is there a home? Is it still Tuesday?"], prize: 5000 }, look: L.grunt, dir: "down" },
          3: { sign: ["(A drawer: 'SUBJECT: SINGING IN THE LOCH. EXPLANATION: wind in a pipe. CASE CLOSED.' A tiny note clipped on, in red: 'Agreed. — V.')"] },
        } },
      { id: "hol_ws2", name: "Sublevel Thirteen: Holding", banner: "Holding", light: 240,
        map: [
          "WWWWWWWWWWWWWWWWWWWW",
          "W<FFFSFFFFFFFSFFFFFW",
          "WFFFFFFFF1FFFFFFFFFW",
          "WFF2FFFFFFFFFFFFF3FW",
          "WFFFFSFFFFFFFSFFFFFW",
          "WWWWWWWWWWWWWWWWGWWW",
          "WFFFFFFFFFFFFFFFF>FW",
          "WWWWWWWWWWWWWWWWWWWW",
        ],
        order: false,
        pullText: (n) => ["(You switch off a floodlight. In the pen under it, a Glowmoth blinks... and flutters up into the dark, free.)", "(Another light off. A Spinechupa sniffs, sneezes, and scurries out of its pen.)", "(Off. A whole family of Strollets tiptoes out of the pen, holding hands.)", "(The last floodlight clicks off. A Boltneck stretches its long neck and sighs, like it's been holding its breath for years.)"][(n || 1) - 1] || "(A floodlight clicks off.)",
        gateText: "(A steel shutter: HOLDING. RELEASE REQUIRES ALL LIGHTS OFF. Nobody ever planned on that.)",
        openText: "(Every floodlight is off. The shutter rolls up. Beyond it, stairs go down into a room with no lights at all.)",
        onEnter: async () => {
          if (f("HOL_SL_2")) return;
          set("HOL_SL_2");
          await say("(Pens. Glass pens, with a floodlight blazing over each one. Inside, Echoes sit very still, squinting.)");
          await say("SHUSH", "(walkie-talkie) ...I put them there. 'Explained' them. You can't be scared of something you can see all the time. That's what I thought.");
        },
        spots: {
          1: { trainer: { id: "dp_ws_keeper", name: "REDACTOR KEEPER BRAND", sight: 2, team: () => D.team([["Spinechupa", 91], ["Pleasantwing", 91], ["Boltneck", 91]]), intro: ["Lights stay ON. Those are the rules. Rules make everything less scary."], winLines: ["...Fine. Turn them off. I never liked the humming anyway."], prize: 5000 }, look: L.grunt, dir: "down" },
          2: { sign: ["(A clipboard: 'FEEDING SCHEDULE: never. EXPLAINED THINGS DON'T EAT.' Someone has written under it: 'they do though.')"] },
          3: { sign: ["(Stairs down, behind the shutter. A sign: SUBLEVEL THIRTEEN. LIGHTS: NONE. DO NOT ENTER WITHOUT A FLASHLIGHT. Under it: 'or two.')"] },
        } },
      { id: "hol_ws3", name: "Sublevel Thirteen: The Dark Room", banner: "The Dark Room", dark: true, light: () => (f("HOL_SL_DONE") ? 220 : 90), enc: null,
        map: [
          "WWWWWWWWWWWWWWWW",
          "WKKFFFFFFFFFFKKW",
          "WFFFFF1FF2FFFFFW",
          "WFFFFFFFFFFFFFFW",
          "WFF3FFFFFFFF4FFW",
          "WFFFFFF<FFFFFFFW",
          "WWWWWWWWWWWWWWWW",
        ],
        onEnter: async () => { if (!f("HOL_SL_3")) { set("HOL_SL_3"); await say("(Pitch dark. Your light makes a small circle. Outside it, something big and soft moves, very carefully, so it won't knock anything over.)"); } },
        spots: {
          1: { npc: true, id: "dp_ws_shush", look: shushLook, dir: "down", talk: () => HOL.darkRoom() },
          2: { npc: true, id: "dp_ws_thing", look: {}, dir: "down", cond: () => !f("HOL_SL_DONE"), drawFn: (px, py, t) => { const c = TB.ctx; c.fillStyle = "rgba(255,240,180,0.85)"; for (const dx of [-8, 8]) { c.beginPath(); c.arc(px + 32 + dx, py + 10 + Math.sin(t * 2) * 2, 3, 0, 7); c.fill(); } },
            talk: () => HOL.darkRoom() },
          3: { obj: true, draw: (px, py) => TB.rr(px + 10, py + 6, 44, 34, 3, "#8a7a5a", "#2a2018", 2), use: () => HOL.oldFile() },
          4: { sign: ["(A cabinet with one drawer, labeled in Shush's own handwriting: 'THINGS I COULDN'T EXPLAIN.' It's empty. He never filed anything in it.)"] },
        } },
    ],
  });

  // ======================================================================
  //  STORY
  // ======================================================================
  const pagesBack = () => [1, 2, 3].filter((n) => f("HOL_FN_P" + n)).length;
  const HOL = {
    // ---------- HOL-D1: Operation Footnote ----------
    async diner() {
      if (f("VERITY_REFORMED")) {
        await say("VERITY", "Citation Keeper Verity. Two hundred and five versions of the Loch Lady, filed. All of them. With citations. And pie. Marge insists on the pie.");
        return;
      }
      if (f("HOL_ARC_1_DONE")) { await say("(Verity's booth is empty. A sticker on the table: [CITATION NEEDED].)"); return; }
      await say("(The Sighting Diner. Little red stickers on every photo on the Wall of Fame: [CITATION NEEDED].)");
      await say("MARGE", "Somebody's been stickering my Wall, hon. Every photo. Even the thumb. Especially the thumb.");
      await say("(A crisp voice from the corner booth. A woman in an ironed grey hoodie, glasses on a chain, a clipboard, a red pen.)");
      await lines("VERITY", ["Agent Verity. Redactors, Hollowmere Division. Acting Admin. Since the previous Admin... left.",
        "Professor Fogg has two hundred and four tellings of the Loch Lady. In one, she's green. In another, grey. One has three humps. One has none.",
        "If two people tell it differently, one of them is wrong. That isn't mean. That's maths."]);
      const c = await choose(["Maybe they're both right.", "What are you doing to the stories?"]);
      await say("VERITY", c === 0 ? "Impossible. Citation needed." : "Correcting them. It's called Operation Footnote. Every story in Hollowmere gets one version. The correct one.");
      await say("VERITY", "No more variants. No more arguing at campfires. Nobody ever gets marked wrong again.");
      const ok = await D.battle({ name: "AGENT VERITY", look: verityLook, team: [["Doverling", 90], ["Spadelet", 89], ["Fizzgrem", 90]], bg: "night", prize: 5000,
        intro: ["One battle. Then you'll be corrected too."], win: ["Noted. You battle inconsistently. That's... annoyingly effective."], lose: ["Correct outcome. Filed."], rules: factCheck() });
      if (!ok) return;
      await say("(She clicks her pen and leaves. A form flutters off her clipboard: 'CORRECTIONS TEAM. PINECROOK, MORROWBY, GRAVENHOLLOW. COLLECT ALL VARIANT PAGES.')");
      await say("(A man in a giant safari hat bursts up from the next booth. A calm young woman behind him holds a camera.)");
      await say("DASH HUXLEY", "Folks, we've got a REDACTOR! Stay with us! I'm Dash Huxley and this is Huxley Hunts!");
      await say("PRIYA", "Dash. Nobody's watching. The light's not even on. ...Echoweaver. Her grunts are taking pages from storytellers. Three towns.");
      await say("(Shush leans out from behind the pie case, one flashlight in his hand.)");
      await say("SHUSH", "That was Verity. She did my paperwork. All of it. She liked it. If she says Operation, it's real. She has the forms. She always has the forms.");
      set("HOL_ARC_1_DONE"); set("HOL_FOOTNOTE_ON"); TB.save();
      await notice("New side quest: Operation Footnote.");
    },
    async page(n) {
      const who = ["", "DJ FOGGY FRAN", "FERGUS", "HILDE"][n];
      const g = [null,
        { grunt: "REDACTOR GRUNT P", line: "Official correction! The ghost light on the Logging Road is SWAMP GAS. Version B, 'a lost lantern looking for its keeper,' is withdrawn.", back: "Withdrawn? I've been telling that one on the radio for thirty years, honey. You can withdraw yourself.", team: [["Strollet", 90], ["Lanternwolf", 90]], lose: "Okay. Both versions are fine. I'm withdrawing myself." },
        { grunt: "REDACTOR GRUNT Q", line: "Official correction! The Loch Lady is grey and SILENT. The singing version is unsupported.", back: "Unsupported? Me granny heard her sing every foggy night for fifty years. Aye. I support it.", team: [["Lochling", 90], ["Selkiara", 91]], lose: "I'm, uh, supporting it now. Very supportive. Bye." },
        { grunt: "REDACTOR GRUNT R", line: "Official correction! The Countess is a NORMAL LANDLADY. The bat version is fictional.", back: "Fictional? She buys my bread at midnight and never once eats it. Ja. Fictional.", team: [["Hollerpaw", 90], ["Gloamhound", 91]], lose: "Okay. Ninety percent fictional. I'm keeping my garlic." }][n];
      if (f("HOL_FN_P" + n)) { await say(who, n === 2 ? "Aye. She sings. Write that down in the big book." : "Thanks again, sugar. The story's back where it belongs."); return; }
      await say(g.grunt, g.line);
      await say(who, g.back);
      const ok = await D.battle({ name: g.grunt, look: L.grunt, team: g.team, bg: "night", prize: 3000, win: [g.lose] });
      if (!ok) return;
      await say("(The grunt hands over a crumpled page and runs.)");
      set("HOL_FN_P" + n); TB.save();
      await notice("Got a variant page back! (" + pagesBack() + " of 3)");
      if (pagesBack() === 3) await say("(All three pages. Professor Fogg at the Institute in Morrowby collects every telling. He'll want these.)");
    },
    async fogg() {
      if (pagesBack() < 3) { await say("PROFESSOR FOGG", "Splendid! And here we observe an Echoweaver hunting Redactors. Pages from Pinecrook, Morrowby and Gravenhollow, you say? " + pagesBack() + " of 3. Splendid, keep going!"); return; }
      await lines("PROFESSOR FOGG", ["All three variants! Home, in the big book. Splendid! Two hundred and four tellings, and not one of them wrong.",
        "The grunts said the pages were going to a 'Fact-Check Station.' In the old Glint Mine, under Gloaming Gorge.",
        "Underground, of course. Nobody fact-checks a mine. Bring a light. Bring two."]);
      await D.pay(0, [["gildedink", 3]]);
      set("HOL_ARC_2_DONE"); TB.save();
    },
    async notebook() {
      if (S().bag.veritynotebook) { await say("(The desk is bare now. Just a ring where a coffee mug sat for a very long time.)"); return; }
      const c = await choose(["Read the notebook", "Leave it"], "(On the desk, under glass like a museum piece: an old school notebook. A child's handwriting.)");
      if (c !== 0) return;
      await say("(\"My Grandpa's Story, by Verity, age 8. The loch lady has three humps and she sings.\" In red: \"WRONG. That's not how it goes. See me.\")");
      await say("(Below that, newer, in a different red ink, a neat note with a line through one word: \"Good. ~~Stories~~ Facts. — E.\")");
      if (f("EDMUND_KNOWN")) await say("(\"E.\" The Editor. Edmund. Even his notes cross things out.)");
      set("HOL_GM_READ"); TB.save();
    },
    async office() {
      await say("VERITY", f("HOL_GM_READ") ? "Put that down. That's... filed." : "You don't have an appointment. Nobody ever has an appointment.");
      await lines("VERITY", ["My grandfather told me the loch story every night. A little different every night.", "I told it at school. My teacher said it was wrong. In front of everyone. In red.",
        "So I decided. If there's one right version of everything, nobody can ever be wrong again.", "The Editor agreed. He gave me this pen. He said I was the only one who understood."]);
      const ok = await D.battle({ name: "AGENT VERITY", look: verityLook, team: [["Doverling", 91], ["Strollet", 91], ["Hoodhiss", 92], ["Wrenchgrem", 92]], bg: "cave", prize: 6000,
        win: ["You're... inconsistent. Again. It works. I don't understand why it works."], lose: ["Correct. Filed. Go home."], rules: factCheck() });
      if (!ok) return;
      await say("(She pulls a lever. The Consensus Press folds itself up onto a mine cart and rolls off down a tunnel.)");
      await lines("VERITY", ["Barrow's Rest. Tonight he tells the oldest story there is. The Mystery Taleshard.", "I'll print the one true version right over his campfire. And then we'll all agree. Finally."]);
      await say("(She's gone. Her notebook is still on the desk.)");
      if (!S().bag.veritynotebook) { TB.give("veritynotebook", 1); await notice("Got Verity's Old Notebook!"); }
      await D.pay(2500);
      set("HOL_ARC_3_DONE"); TB.save();
    },
    async fire() {
      if (!f("HOL_ARC_4_DONE")) {
        await say("(Barrow's Rest. The campfire burns a flat, grey, even color. A huge iron stamp hangs over it on a crane.)");
        await say("BARROW", "There was a loch. There was some fog. The end. ...Pass the beverage.");
        await say("CAMPFIRE KID", "...Is that true?");
        await say("BARROW", "It is the official version.");
        const kin = S().party.find((m) => TB.CREATURES[m.species].name === "Kindlekin");
        if (kin) await say("(" + TB.monName(kin) + " tries to change shape for the story. It puffs... and stays a little grey blob. It looks upset.)");
        await say("DASH HUXLEY", "Folks, this is the scariest thing I've ever seen. A campfire with no story.");
        await say("PRIYA", "Dash. Battle partners. Now.");
        await say("REDACTOR GRUNTS U & V", "Nobody touches the Press! One more stamp and every story here is FINAL!");
        const ok = await D.battle({ name: "REDACTOR GRUNTS U & V", look: L.grunt, team: [["Claylet", 91], ["Kilnguard", 92], ["Spoutling", 91], ["Gutterwing", 92]], bg: "night", prize: 5000,
          win: ["We... we were mid-print..."], rules: { onTurn: D.partner("DASH", "Hollerpaw", { first: "Huxley Hunts... a Redactor! Go, Hollerpaw! Wave to the folks!", pct: 0.1 }) } });
        if (!ok) return;
        await say("DASH HUXLEY", "We did it! Huxley Hunts wins! Wave to the folks, Priya!");
        await say("PRIYA", "Wow.");
        await say("DASH HUXLEY", "She said 'wow'! She never says 'wow'!");
        await say("(Shush climbs the crane with his one flashlight and pulls the Press's plug. The giant stamp grinds to a halt, an inch above the fire.)");
        await say("SHUSH", "That's classified. I mean: that's unplugged.");
        await say("(The fire flickers orange. Just a little. Verity steps into the firelight, clipboard held tight.)");
        await lines("VERITY", ["It doesn't matter if it's unplugged. The stamp's already set. I only need to say the final version.", "Out loud. At this fire. Then it's official. Forever."]);
        set("HOL_ARC_4_DONE"); TB.save();
      }
      // part 5: Every Teller Tells It Different
      await say("VERITY", "Here is the one true version of Hollowmere. Ready? Take notes.");
      const c = await choose(["Tell me your grandpa's version first.", "Battle me first."]);
      await say("VERITY", c === 0 ? "That version is wrong. It was marked wrong. ...Fine. One last correction." : "Fine. One last correction.");
      const ok = await D.battle({ name: "AGENT VERITY", look: verityLook, team: [["Doverling", 93], ["Petrifowl", 93], ["Spadecowl", 93], ["Wrenchgrem", 93], ["Nightstrider", 94]], bg: "night", prize: 5000,
        win: ["..."], lose: ["Correct outcome. The fire will be official by morning."], rules: factCheck() });
      if (!ok) return;
      await say("(She looks at her clipboard. Every page is crossed out and rewritten, over and over.)");
      await lines("VERITY", ["You never did the same thing twice. Every turn, a new version. And it worked.", "That's not how it's supposed to go."]);
      if (S().bag.veritynotebook) {
        await say("(You hold out her old school notebook.)");
        await lines("VERITY", ["...Oh.", "'The loch lady has three humps and she sings.'", "She doesn't sing. In any of the two hundred and four versions. I checked. I checked so many times."]);
      }
      if (f("HOL_LB_SANG")) {
        const s = await choose(["She sings. I heard her.", "(Say nothing.)"]);
        if (s === 0) await lines("VERITY", ["...You heard her? Under the lighthouse?", "Then... citation: you. That's a citation. That counts."]);
      }
      await say("PROFESSOR FOGG", "Then yours is two hundred and five. A variant! Splendid!");
      const t = await choose(["Tell it your way. Right now.", "Let's hear everyone's version."]);
      if (t === 0) {
        await say("(Verity stands by the fire. Her voice shakes. She tells it: the fog, the loch, three humps, and a lady who sings to the fishing boats so they find their way home.)");
        await say("(Nobody says 'wrong.' The kid on the bench claps. Then everyone does.)");
        await say("VERITY", "Nobody... marked it.");
        set("HOL_VERITY_TOLD");
      } else {
        await say("(Barrow starts. Then Fergus, then Fran, then Hilde, Marge, Fogg, Shush, Dash. All at once, all different, all laughing. And Verity, very quietly, joins in with the singing lady.)");
        await say("VERITY", "It's so messy. It's... nice.");
        set("HOL_VERITY_CHORUS");
      }
      await say("(The stamp over the fire cracks down the middle. The flames go orange, then gold, then every color of every campfire.)");
      await say("(All over Hollowmere, the [CITATION NEEDED] stickers peel off the photos and blow away like leaves.)");
      await lines("VERITY", ["(She takes the red pen from behind her ear and looks at it.) I don't think I need this.", "I'll write things down still. I like writing things down. But all of them. Every version. With citations.", "Here. The first page. Every story I took, written back. A Claylet would love it. Clay remembers."]);
      await say("SHUSH", "Welcome to the not-Redactors. We have one flashlight each. It's the rule. Okay, two.");
      await say("DASH HUXLEY", "Folks! The case of the Fact-Check Agent: SOLVED! Priya, did you get it?");
      await say("PRIYA", "Got it. In focus, too.");
      await say("DASH HUXLEY", "Here, kid. My spare coat. Real monster-hunter coat. Twelve pockets. Faith in every one.");
      await D.giveGear("monster_hunter_coat"); await D.pay(5000, [["masterink", 1], ["wordscroll", 1]]);
      const kin = S().party.find((m) => TB.CREATURES[m.species].name === "Kindlekin");
      if (kin) { await say("(The fire crackles with every story at once. " + TB.monName(kin) + " soaks them all up, and starts to glow.)"); await D.ascendTo(kin, "Foglore"); }
      set("HOL_ARC_5_DONE"); set("VERITY_REFORMED"); set("HOL_FOOTNOTE_ON", false); TB.save();
    },
    // ---------- HOL-D2: The Singing Lady ----------
    async fergus() {
      if (!f("HOL_LB_ON")) {
        await lines("FERGUS", ["Aye. Ye fixed me horn. So I'll tell ye the rest.", "Me granny kept this light. The old lamp had a lens, the Keeper's Lens, ground from loch glass.",
          "When the fog came thick, she'd light it. And the Loch Lady would sing. Sing the boats home, every one.", "The Redactors' vacuums cracked me cellar floor. Underneath? The old sea caves. All the way down to drowned Old Morrow.",
          "Granny's lens fell down there years ago. I'm too big for the stairs. Aye. Ye're not."]);
        const c = await choose(["I'll find the lens.", "Does she really sing?"]);
        if (c === 1) await say("FERGUS", "Aye. Ask me granny. Well. Ye can't. Ask the loch, then. Take the horn. She comes for fog.");
        await say("(Fergus pulls the nails out of the trapdoor in the floor, one by one.)");
        set("HOL_LB_ON"); TB.save(); await notice("New side quest: The Singing Lady.");
        return;
      }
      if (!S().bag.keeperslens) { await say("FERGUS", f("HOL_LB_SANG") ? "Ye heard her? Ye HEARD her? Aye... aye. Now the lens, and we'll light the old lamp." : "Down the cellar, aye. Take the horn. She comes for fog."); return; }
      S().bag.keeperslens = 0; delete S().bag.keeperslens;
      await say("(Fergus sets the Keeper's Lens in the old lamp at the top of the lighthouse. He strikes a match.)");
      await say("(The light swings out over the loch. Far out in the fog, something sings. Low and long. A fishing boat turns for home.)");
      await lines("FERGUS", ["Aye. Aye. There she is. (sniff) It's the fog. It gets in me eyes.", "Take me old jumper. Granny knit it. Fish bite faster for anyone wearing it. She swore by it. And she was never wrong."]);
      await D.giveGear("fishers_cable_knit"); await D.pay(5000, [["gildedink", 2]]);
      set("HOL_LB_DONE"); TB.save();
    },
    async lochLady() {
      if (f("HOL_LB_SANG")) { await say("(The Loch Lady hums under the water. Three humps rise, and sink, and rise. The whole grotto hums with her.)"); return; }
      if (!S().bag.foghorn) { await say("(The water is still. Something very big is under it. It might come up for fog.)"); return; }
      const c = await choose(["Blow the Fog Horn", "Wait"], "(The water is still. Something very big is under it, waiting for something.)");
      if (c !== 0) return;
      await say("(HOOOOOONNNNK. Fog rolls across the black water. The water bulges. Then a long neck rises up, and up, and up. Three humps behind it.)");
      set("HOL_LB_RISEN");
      await say("(She's grey. Her eyes are dull. A Redactor tag is clipped to her fin: 'SPECIMEN. SILENCED. OPERATION DRY LOCH.')");
      await say("(She doesn't know you. She lowers her head and hisses, like a kettle the size of a house.)");
      const r = await D.wild("Nessaur", 92, { respect: true, noInk: true });
      if (r === "lose" || r === "run") { await say("(She sinks back under. The fog is still here. You could try again.)"); return; }
      await say("(You unclip the tag. It falls in the water and sinks.)");
      await say("(Color comes back into her, from the nose down. Green. Then deep green. Then the color of a loch at night with the moon on it.)");
      await say("(And she sings. Low and long, a sound that goes through the rock and up into the lighthouse and out over the water.)");
      set("HOL_LB_SANG"); TB.save();
      const lc = S().party.find((m) => TB.CREATURES[m.species].name === "Lochling");
      if (lc) { await say("(" + TB.monName(lc) + " listens with its whole body. Then it sings back, small and wobbly.)"); await D.ascendTo(lc, "Nessaur"); }
      await notice("The Loch Lady sings!");
    },
    async lens() {
      if (S().bag.keeperslens || f("HOL_LB_DONE")) { await say("(A ledge, dry now.)"); return; }
      if (!f("HOL_LB_SANG")) { await say("(Something glitters on a high ledge over the water. You can't reach it. If something lifted you up...)"); return; }
      await say("(The Loch Lady lowers her head to the shore, very gently. You climb on. She lifts you to the high ledge.)");
      TB.give("keeperslens", 1); set("HOL_LB_LENS"); await notice("Got the KEEPER'S LENS!"); TB.save();
    },
    // ---------- HOL-D3: Sublevel Thirteen ----------
    async shushStation() {
      if (!f("HOL_SL_ON")) {
        await say("(Shush stands in the station, looking at a hatch in the floor. He has six flashlights on. Seven.)");
        await lines("SHUSH", ["There's a sublevel. Sublevel Thirteen. It's three floors. They called it thirteen to scare people. It worked. On me.",
          "I filed things down there. Echoes nobody could explain. I put them under lights so they'd stay explained.", "They're still there. Under the lights. I can't sleep. Night Guides should sleep at night. That's the job."]);
        const c = await choose(["Let's go let them out.", "Are you scared of the dark?"]);
        if (c === 1) await say("SHUSH", "...That's classified. (Very quiet.) Yes.");
        await say("SHUSH", "Here. My old badge. Clearance: everything. I'll talk you through on the walkie-talkie. From up here. Near the light switch.");
        TB.give("clearancebadge", 1); set("HOL_SL_ON"); TB.save();
        await notice("Got the Clearance Badge! New side quest: Sublevel Thirteen.");
        return;
      }
      if (f("HOL_SL_DONE")) { await say("SHUSH", "I sleep now. With the lights off. Mostly off. One night-light. It's shaped like a moth."); return; }
      await say("SHUSH", "Hatch is open. Walkie's on. I'm right here. Technically.");
    },
    async oldFile() {
      if (f("HOL_SL_FILE")) { await say("(The old photo. Two boys at a campfire, grinning. 'WE SAW THE LOCH LADY. WE SWEAR.')"); return; }
      await say("(A thick file, very old, on a desk. The label: 'SUBJECT: TWO BOYS, CAMP PINECROOK, AGE 12. REPORTED: A SINGING LOCH MONSTER. A RED LIGHT IN THE CLOUDS.')");
      await say("(Inside, a photo: two boys at a campfire, grinning, holding a blurry picture of the loch. On the back in pencil: 'Wren & Eddie. We saw the Loch Lady. We swear.')");
      await say("(Over it, in red, a stamp: EXPLAINED. And a note, in neat handwriting with a line through one word: 'Filed by me. ~~Remembered~~ Closed. — E.')");
      if (f("EDMUND_KNOWN")) await say("(Wren. Grandpa. And Eddie... Edmund. The Editor filed his own summer at camp. He explained away his own best night.)");
      else await say("(Wren... that's Grandpa's name. Grandpa came to Hollowmere when he was twelve? He never said.)");
      set("HOL_SL_FILE"); TB.save();
    },
    async darkRoom() {
      if (f("HOL_SL_DONE")) { await say("SHUSH", "Hi. We're just sitting. In the dark. It's nice. Don't tell anyone. That's classified."); return; }
      if (!f("HOL_SL_SHUSH")) {
        await say("(Footsteps on the stairs behind you. Shush. He came down. Every flashlight on his coat is on.)");
        await lines("SHUSH", ["I couldn't let you go in alone. That's not the job. That's not ANY job.", "Something's here. It's been here since before me. I never filed it. I never even looked at it."]);
        set("HOL_SL_SHUSH"); TB.save();
      }
      if (!f("HOL_SL_FILE")) { await say("SHUSH", "There's a file on that desk. The oldest one. I never opened it. ...Will you?"); return; }
      await lines("SHUSH", ["The boys in the photo. 'We swear.' Somebody believed them once. Then somebody stamped it.", "If I turn my lights off... I find out what's here. If I don't... I never know. That's worse. I think that's worse."]);
      const c = await choose(["Turn them off together.", "Keep one on."]);
      if (c === 0) await say("(Shush clicks off his flashlights. One. Two. Six. Seven. You switch yours off too. Total dark.)");
      else await say("(Shush clicks off six flashlights and keeps one, pointed at the floor. A tiny circle of light. That's okay too.)");
      await say("(In the dark, two soft gold eyes open. Something huge and furry unfolds its wings, very slowly, so it won't knock anything over.)");
      await say("SHUSH", "...It's a moth. It's a GIANT moth. It's been sitting here in the dark. Waiting for my light to go off. So it could come say hi?");
      await say("(The moth leans in, shy, and taps Shush's last flashlight with one antenna. Then it flaps once, nervous, and the whole room gusts.)");
      const r = await D.wild("Mothmaw", 93, { respect: true, noInk: true });
      if (r === "lose" || r === "run") { await say("(The moth folds itself back up in the dark, embarrassed. Shush clicks a flashlight back on, then off. 'Again?' he whispers.)"); return; }
      await say("(The moth settles. It folds its wings around Shush like a big, soft coat.)");
      await lines("SHUSH", ["Oh. Oh, it's warm. It's like a blanket that likes you.", "I spent my whole life making sure there was no dark anywhere. And the thing in the dark just wanted a friend.", "I'm keeping it. I'm calling it Hush. ...No. That one's taken. I'll call it Footnote."]);
      await say("SHUSH", "Here. My night-vision goggles. I don't need them. I can see fine in the dark. I just never looked.");
      await D.giveGear("night_vision_goggles"); await D.pay(6000, [["masterink", 1]]);
      set("HOL_SL_DONE"); TB.save();
    },
  };
  TB.DEEP_HOL = HOL;

  // ======================================================================
  //  PEOPLE AND THINGS ON EXISTING MAPS
  // ======================================================================
  D.npc("hol_diner", 10, 5, { id: "dp_verity", look: verityLook, dir: "left", cond: () => f("HOL_M06_DONE") && (!f("HOL_ARC_1_DONE") || f("VERITY_REFORMED")), talk: () => HOL.diner() });
  D.npc("hol_diner", 4, 6, { id: "dp_dash", look: L.dash, dir: "right", cond: () => f("HOL_ARC_1_DONE"), talk: async () => { await say("DASH HUXLEY", f("VERITY_REFORMED") ? "Folks, she's on the show now! Citation Keeper Verity! She corrects ME! It's great content!" : "Stay with us, folks! Huxley Hunts is on the case! ...Priya, is the light on yet?"); } });
  D.npc("hol_diner", 3, 6, { id: "dp_priya", look: L.priya, dir: "right", cond: () => f("HOL_ARC_1_DONE"), talk: async () => { await say("PRIYA", f("VERITY_REFORMED") ? "I got the whole campfire on tape. In focus. Dash cried. Don't tell him I told you." : "The light's not on. It's never on. He knows. He likes it better this way."); } });
  const pageGrunt = (map, x, y, n, teller) => {
    D.npc(map, x, y, { id: "dp_fn_grunt" + n, look: L.grunt, dir: "down", cond: () => f("HOL_ARC_1_DONE") && !f("HOL_FN_P" + n), talk: () => HOL.page(n) });
    D.npc(map, x + 1, y, { id: "dp_fn_teller" + n, look: teller, dir: "left", cond: () => f("HOL_ARC_1_DONE") && !f("HOL_ARC_5_DONE"), talk: () => HOL.page(n) });
  };
  pageGrunt("hol_pinecrook", 12, 11, 1, L.marge || L.grunt);
  pageGrunt("hol_morrowby", 19, 22, 2, fergusLook);
  pageGrunt("hol_graven", 6, 13, 3, L.marge || L.grunt);
  D.npc("hol_station", 11, 9, { id: "dp_shush_ws", look: shushLook, dir: "left", cond: () => f("SHUSH_REFORMED") && !f("HOL_SL_SHUSH"), talk: () => HOL.shushStation() });

  // wrap the Realm's own NPCs so the new quests can speak first
  const wrap = (obj, key, when, fn) => { if (!obj || !obj[key]) return; const prev = obj[key]; obj[key] = function () { return when() ? fn() : prev.apply(obj, arguments); }; };
  wrap(TB.HOL2, "fogg", () => f("HOL_ARC_1_DONE") && !f("HOL_ARC_2_DONE"), () => HOL.fogg());
  wrap(TB.HOL2, "fergus", () => f("HOL_M06_DONE") && f("HOL_S04_DONE") && !f("HOL_LB_DONE"), () => HOL.fergus());
  wrap(TB.HOL4, "campfire", () => f("HOL_ARC_3_DONE") && !f("HOL_ARC_5_DONE"), () => HOL.fire());

  // ======================================================================
  //  SIDE QUESTS (Journal)
  // ======================================================================
  const q = D.qf;
  TB.QL.add({ id: "HOL-D1", realm: "Hollowmere", name: "Operation Footnote", from: "Agent Verity, the Sighting Diner",
    start: q("HOL_ARC_1_DONE"), rumor: () => (f("HOL_M06_DONE") ? "Somebody's putting little red stickers on Marge's Wall of Fame. [CITATION NEEDED]. Every photo." : null),
    steps: [
      { t: "Get the Pinecrook page back", hint: "A grunt is bothering DJ Foggy Fran near Radio KFOG.", done: q("HOL_FN_P1") },
      { t: "Get the Morrowby page back", hint: "A grunt is bothering Fergus near the lighthouse.", done: q("HOL_FN_P2") },
      { t: "Get the Gravenhollow page back", hint: "A grunt is bothering Hilde near her bakery.", done: q("HOL_FN_P3") },
      { t: "Bring the pages to Professor Fogg", hint: "The Fogg Institute, Morrowby.", done: q("HOL_ARC_2_DONE") },
      { t: "Find the Fact-Check Station in the Glint Mine", hint: "Under Gloaming Gorge. Read the posters before you fill in the forms.", done: q("HOL_ARC_3_DONE") },
      { t: "Stop the Consensus Press at Barrow's Rest", hint: "Dash and Priya are coming too.", done: q("HOL_ARC_4_DONE") },
      { t: "Let every teller tell it different", hint: "Verity's Fact-Check: never the same move twice in a row.", done: q("HOL_ARC_5_DONE") },
    ] });
  TB.QL.add({ id: "HOL-D2", realm: "Hollowmere", name: "The Singing Lady", from: "Fergus, Morrowby Lighthouse",
    start: q("HOL_LB_ON"), rumor: () => (f("HOL_S04_DONE") && f("HOL_M06_DONE") ? "Fergus at the lighthouse has a story about his granny. And a trapdoor he keeps nailed shut." : null),
    steps: [
      { t: "Open the sluices in the Keeper's Cellar", hint: "Two wheels.", done: q("DEEP_hol_lb1") },
      { t: "Get through the Drowned Stair", hint: "The harbor door needs a key.", done: q("HOL_LB_GROTTO") },
      { t: "Call the Loch Lady with the Fog Horn", hint: "The Singing Grotto.", done: q("HOL_LB_SANG") },
      { t: "Find the Keeper's Lens", hint: "On a high ledge. She can lift you.", done: q("HOL_LB_LENS") },
      { t: "Bring the lens to Fergus", hint: "Morrowby Lighthouse.", done: q("HOL_LB_DONE") },
    ] });
  TB.QL.add({ id: "HOL-D3", realm: "Hollowmere", name: "Sublevel Thirteen", from: "Shush, Totally a Weather Station",
    start: q("HOL_SL_ON"), rumor: () => (f("SHUSH_REFORMED") ? "Shush hasn't slept in a week. He keeps going back to the weather station and staring at the floor." : null),
    steps: [
      { t: "Get through Records", hint: "Shush's badge opens the steel doors.", done: q("HOL_SL_2") },
      { t: "Switch off every floodlight in Holding", hint: "Four lights. Let them out.", done: q("DEEP_hol_ws2") },
      { t: "Open the oldest file in the Dark Room", hint: "On the desk.", done: q("HOL_SL_FILE") },
      { t: "Meet what's in the dark, with Shush", hint: "Lights off. Or one on. Either is okay.", done: q("HOL_SL_DONE") },
    ] });
})(window.TB);

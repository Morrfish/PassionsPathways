// Taleborn Depths: Toonvale. Three long side quests and four multi-floor places (story/11_DEPTHS_AND_MYTHS.md, Section 4).
//   TOO-D1 "Redactor Reruns" (from TOO-S26..S30): Supervisor Stet cancels every era of cartoons, oldest first. The Rerun Vault under
//          Lightbox Studios holds one reel per era: the Silent Era, Saturday Morning, the Holiday Special, the Clearance Aisle.
//          The finale is in the Grey Room. Smudge is your partner the whole way.
//   TOO-D2 "Agent in the Elevator" (from TOO-S18): Mister Mop's Base Bucket (a secret elevator, two floors) and Doctor
//          Fiddlesnoot's Face, a four-floor lair shaped like his own frowning face, next to the WACKO Factory.
//   TOO-D3 "Last Robot on the Lot" (from TOO-S21): the Scrap Lot behind Lightbox Studios, two floors of old props and sets.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const D = TB.DEEP, L = TB.LOOKS, f = TB.flag, set = TB.setFlag;
  const lines = D.lines;

  Object.assign(L, {
    stet: { shirt: "#9a9aa4", hair: "#4a4a52", pants: "#6a6a74", hat: "#6a6a74" },
    mop: { shirt: "#5a7a9a", hair: "#8a6a4a", pants: "#3a4a5a", hat: "#c8c8d0" },
    fiddlesnoot: { shirt: "#e8e8ec", hair: "#3a6a3a", pants: "#4a3a5a", hat: "#3a2a4a" },
    beep: { shirt: "#c8c8b0", hair: "#5a5a48", pants: "#5a5a48" },
    marla: { shirt: "#f07ab0", hair: "#f2c232", pants: "#4a5a8a" },
    tobias: { shirt: "#c84a3a", hair: "#e8e8e8", beard: "#ffffff", pants: "#3a3a5a", hat: "#3a3a5a" },
    sid: { shirt: "#3a3a3a", hair: "#1a1a1a", pants: "#3a3a3a", hat: "#1a1a1a" },
    henchbot: { shirt: "#9aa0a8", hood: "#6a7078", pants: "#4a5058" },
  });
  if (!L.smudge) L.smudge = L.grunt;

  // ---------- items ----------
  D.evoItem("spyfedora", "Spy Fedora", "Standard issue. Give it to an Agentidna and it stands up, glares and grabs a grappling hook. (Use from the Bag.)", { price: 2000, hint: "Mister Mop says it's for Agentidna." });
  D.evoItem("tinysprout", "Tiny Sprout", "A tiny green plant. A Cubeshell keeps it safe, and a little garden grows on its shell. (Use from the Bag.)", { price: 0, hint: "Merch Marla says it's for a Cubeshell." });
  D.item("rerunmemo", "Stet's Memo", "'RE: OPERATION STRAIGHT FACE, PHASE TWO. Cartoons are reruns. Reruns are to be cancelled, oldest first. — Supervisor Stet.'");
  D.item("sleighbells", "Sleigh Bells", "The Holiday Special's sleigh bells. Without them, the sleigh team can't find its way in the snow.");

  // Smudge fights beside you
  const smudge = (first) => D.partner("SMUDGE", "Toonmouse", { first, pct: 0.14 });

  // ======================================================================
  //  THE RERUN VAULT (down, under Lightbox Studios)
  // ======================================================================
  const RV = { floor: "#c8c0b0", floor2: "#b0a898", wall: "#3a3440", carpet: "#8a2a3a", tall: "#6a6474", battleBg: "comic" };
  const rvEnc = { rate: 0.1, table: [["Satchkit", 50, 52, 3], ["Inkcroak", 50, 52, 3], ["Wingpop", 51, 53, 2], ["Shysaur", 51, 53, 2], ["Sourpine", 51, 53, 1]] };
  const fogLight = () => (S().party.some((m) => TB.CREATURES[m.species].line === "Glimmerkid") ? 230 : f("TOO_SEAL_4") ? 160 : 110);
  D.dungeon({
    id: "too_vault", name: "The Rerun Vault", realm: "Toonvale", kit: "TILE-DEEP-TOO-01", theme: RV, enc: rvEnc, exitStairs: true, keyName: "Sleigh Bell",
    entrance: { map: "too_studios", x: 13, y: 8, look: "stairs", label: "Vault", cond: () => f("TOO_RERUN_ON"),
      blockedText: ["(A film-can hatch in the ground: 'RERUN VAULT. EVERY REEL EVER MADE. STAFF ONLY.' It's locked. Smudge might know the code.)"] },
    floors: [
      { id: "too_rv1", name: "The Rerun Vault, Reel 1: The Silent Era", banner: "Reel 1: The Silent Era", battleBg: "comicnight",
        map: [
          "WWWWWWWWWWWWWWWWWWWW",
          "WEFFFFFFFFWFFFFFFFSW",
          "WFF1FFFFFFRFFF2FFFFW",
          "WSFFFFFFFFWFFFFFFFFW",
          "WWWWWWWWWWWWWWWWGWWW",
          "WFFFFFF3FFFFFFFFFFFW",
          "WFFFFFFFFFFFFFFF>FFW",
          "WWWWWWWWWWWWWWWWWWWW",
        ],
        gateText: "(Grey tape across the stairs: CANCELLED. Two film projectors on this floor are switched off. Re-thread them.)",
        openText: "(Both projectors flicker on. Black-and-white light pours over the tape. It curls up and falls away.)",
        pullText: () => "(You thread the film and flip the switch. Clatter-clatter-clatter. A silent picture flickers on the wall.)",
        riddles: [{ who: "A TITLE CARD", q: ["(A title card hangs across the doorway, like in an old film.)", "'WHAT DID THE GENTLEMAN CHASE DOWN THE WINDY STREET FOR ONE HUNDRED YEARS?'"], options: ["His dog", "His hat", "The trolley"], answer: 1,
          right: "(A new card drops: 'CORRECT!!!' Then: 'HE NEVER CATCHES IT!!!' The doorway opens.)", wrong: "(A new card drops: 'NO!!!' Then: 'THINK SILENTLY!!!')" }],
        onEnter: async () => {
          if (f("TOO_RV_IN")) return;
          set("TOO_RV_IN");
          await say("SMUDGE", "Reel one. The silent pictures. The oldest films in Toonvale. Stet said 'oldest first.' He's been here already.");
        },
        spots: {
          1: { npc: true, id: "dp_sid", look: L.sid, dir: "down", talk: async () => { await say("SILENT SID", "(He holds up a card: 'HELP!!!' Then another: 'GREY TAPE!!!' Then a third: 'ON MY FILMS!!!')"); } },
          2: { npc: true, id: "dp_rv_newbie", look: L.grunt, dir: "left", cond: () => !f("TOO_RV_NEWBIE"), talk: () => TOO.newbie() },
          3: { sign: ["(A grey memo pinned to the wall: 'PHASE TWO, STEP ONE: Silent era. Cancelled. Nobody will notice. Nobody could hear it anyway. — S.')"] },
        } },
      { id: "too_rv2", name: "The Rerun Vault, Reel 2: Saturday Morning", banner: "Reel 2: Saturday Morning",
        map: [
          "WWWWWWWWWWWWWWWWWWWWWW",
          "W<FFFFFWFFFFFFFWFFFFFW",
          "WFFSFFFWFFFSFFFWFFFSFW",
          "WFF1FFFWFFF2FFFWFFF3FW",
          "WFFFFFFFFFFFFFFFFFFFFW",
          "WFFFFFFFFFFFFFFFFFFFFW",
          "WWWWWWWWWWGWWWWWWWWWWW",
          "WFFFFFFFFFFFFFFFFFFFFW",
          "WFFFFFFFFFFFFFF4FFF>FW",
          "WWWWWWWWWWWWWWWWWWWWWW",
        ],
        downCond: () => f("TOO_RERUN_2"), downText: ["(A grey office chair blocks the stairs. Someone is sitting in it.)"],
        gateText: "(A grey test pattern fills the doorway. Three channels power this reel: the Morning Channel, the Toy Channel and the Afternoon Channel.)",
        openText: "(All three channels come back at once. Cartoon music. A real, warm laugh track. The test pattern pops like a bubble.)",
        pullText: (n) => ["(The Morning Channel flickers on: a bunny race, mid-hop.)", "(The Toy Channel flickers on: a wind-up beetle marching across a table.)", "(The Afternoon Channel flickers on: a game show with a balloon.)"][n],
        spots: {
          1: { trainer: { id: "dp_rv_morning", name: "REDACTOR GRUNT", sight: 2, team: () => D.team([["Acelop", 53], ["Napybara", 52]]), intro: ["Morning Channel, cancelled! Per the memo! Nobody gets up early anymore!"], winLines: ["I do miss the bunny race. A little."], prize: 3400 }, look: L.grunt, dir: "down" },
          2: { trainer: { id: "dp_rv_toy", name: "REDACTOR GRUNT", sight: 2, team: () => D.team([["Zipperbot", 52], ["Glidebeetle", 53]]), intro: ["Toy Channel, cancelled! Toys are just ads with feelings!"], winLines: ["...I had that beetle as a kid."], prize: 3400 }, look: L.grunt, dir: "down" },
          3: { trainer: { id: "dp_rv_afternoon", name: "REDACTOR GRUNT", sight: 2, team: () => D.team([["Keepyokka", 53], ["Toddlotter", 52]]), intro: ["Afternoon Channel, cancelled! No more balloons! Balloons are irregular!"], winLines: ["Pop. That was me. Popping."], prize: 3400 }, look: L.grunt, dir: "down" },
          4: { npc: true, id: "dp_stet_chair", look: L.stet, dir: "up", cond: () => !f("TOO_RERUN_2"), talk: () => TOO.stetChair() },
        } },
      { id: "too_rv3", name: "The Rerun Vault, Reel 3: The Holiday Special", banner: "Reel 3: The Holiday Special", dark: true, light: fogLight, battleBg: "night",
        map: [
          "WWWWWWWWWWWWWWWWWWWW",
          "W<FFFFFWFFFFFFWFFFkW",
          "WFFFFFFDFF1FFFDFFFFW",
          "WFF2FFFWFFFFFFWFFFFW",
          "WkFFFFFWFFFkFFWWWFWW",
          "WWWWWWWWWWWWWFF3FFFW",
          "WFFFFFFFFFFFFFFFF>FW",
          "WWWWWWWWWWWWWWWWWWWW",
        ],
        downCond: () => f("TOO_RERUN_3"), downText: ["(Grey fog pours up the stairs so thick you can't see your own feet. Bring the bells back first.)"],
        onEnter: async () => {
          if (f("TOO_RV_FOG")) return;
          set("TOO_RV_FOG");
          await say("(Cotton-ball snow, all grey. Felt houses, all grey. A grey fog so thick you can't see past your hand.)");
          await say("TINSEL TILLY (somewhere in the fog)", "He stamped the calendar! Now there IS no night before! And he took the sleigh bells! Three of them!");
          const glim = S().party.some((m) => TB.CREATURES[m.species].line === "Glimmerkid");
          const c = await choose([glim ? "My Glimmerkid can lead." : "(No Glimmerkid with you)", "Use the Light from the Seance Seal.", "Follow Smudge. He's good in the grey."]);
          if (c === 0 && glim) { await say("(Your Glimmerkid-line Echo's nose blazes amber. The fog backs away from it.)"); await say("TINSEL TILLY", "...Oh. Oh, I've been putting the wrong one at the back."); set("TOO_RV_GLIM"); }
          else if (c === 1 && f("TOO_SEAL_4")) await say("(Your party's Light glows. Weaker than a nose, but it works.)");
          else await say("SMUDGE", "I am good in the grey, actually. I lived in it for years. This way. Stay close.");
        },
        spots: {
          1: { trainer: { id: "dp_rv_fog1", name: "REDACTOR GRUNT", sight: 1, team: () => D.team([["Grumbquill", 54], ["Crownhoot", 54]]), intro: ["Who's there? I can't see anything! Is that a battle? It sounds like a battle!"], winLines: ["I still can't see anything. But I lost. I can feel it."], prize: 3600 }, look: L.grunt, dir: "down" },
          2: { npc: true, id: "dp_tilly", look: L.tailor || L.kid, dir: "down", talk: async () => { await say("TINSEL TILLY", f("TOO_RERUN_3") ? "The bells! The bells! Have some felt cocoa!" : "Three bells! One for each reindeer! Well. Each Echo. They're not reindeer. Don't tell them."); } },
          3: { npc: true, id: "dp_rv_fog2", look: L.grunt, dir: "left", cond: () => !f("TOO_RERUN_3"), talk: () => TOO.bellGuards() },
        } },
      { id: "too_rv4", name: "The Rerun Vault, Reel 4: The Clearance Aisle", banner: "Reel 4: The Clearance Aisle",
        map: [
          "WWWWWWWWWWWWWWWWWW",
          "W<FFFFFFFFFFFFFFFW",
          "WFKKKKFKKKKFKKKKFW",
          "WFFFFFFFFF1FFFFFFW",
          "WFKKKKFKKKKFKKKKFW",
          "WFF2FFFFFFFFFF3FFW",
          "WFFFFFFFFFFFFFFF$W",
          "WWWWWWWWWWWWWWWWWW",
        ],
        chests: [{ item: "masterink", n: 1 }],
        spots: {
          1: { npc: true, id: "dp_tobias", look: L.tobias, dir: "down", talk: async () => { await say("TOYMAKER TOBIAS", f("TOO_RERUN_4") ? "Every toy here got played with. That's what makes them toys. Come by the shop any day. I'll have something for you." : "He says nobody plays with old toys. DISCONTINUED. But every toy here got played with. Every single one."); } },
          2: { trainer: { id: "dp_rv_clear", name: "REDACTOR GRUNT", sight: 3, team: () => D.team([["Heistvark", 54], ["Wingpop", 54], ["Dutybot", 55]]), intro: ["Clearance! Everything must go! Mostly you!"], winLines: ["Final sale. On me. I'm the sale."], prize: 3600 }, look: L.grunt, dir: "right" },
          3: { npc: true, id: "dp_stet_register", look: L.stet, dir: "left", cond: () => !f("TOO_RERUN_4"), talk: () => TOO.stetRegister() },
        } },
    ],
  });

  // ======================================================================
  //  BASE BUCKET (Mister Mop's secret elevator, under the WACKO Factory)
  // ======================================================================
  const BB = { floor: "#3a4a5a", floor2: "#34424e", wall: "#1a2430", carpet: "#2a6a8a", tall: "#4a5a6a", battleBg: "lab" };
  D.dungeon({
    id: "too_bucket", name: "Base Bucket", realm: "Toonvale", kit: "TILE-DEEP-TOO-02", theme: BB, enc: null, exitStairs: true,
    entrance: { map: "wf_1", x: 12, y: 8, look: "door", label: "Closet", cond: () => f("TOO_MOP_REVEAL"),
      blockedText: ["(A broom closet. 'JANITOR. NORMAL JANITOR.' It's locked. You hear a faint 'DING' inside.)"] },
    floors: [
      { id: "too_bb1", name: "Base Bucket: Briefing Room", banner: "Base Bucket",
        map: [
          "WWWWWWWWWWWWWWW",
          "WKKKKFFFFFKKKKW",
          "WFFFF1FFF2FFFFW",
          "WFFFFFFFFFFFFFW",
          "WE3FFFFFFFFF>FW",
          "WWWWWWWWWWWWWWW",
        ],
        downCond: () => f("TOO_AGENT_BRIEFED"), downText: ["(The elevator to the Gadget Range. Agent Mop has to brief you first.)"],
        spots: {
          1: { npc: true, id: "dp_mop_base", look: L.mop, dir: "down", talk: () => TOO.mopBase() },
          2: { sign: ["(A wall of screens. On every one: a building shaped like a frowning man in a lab coat. It's right next door.)"] },
          3: { sign: ["(A tiny trench coat on a hook. A name tag: 'AGENT E.' Under it, a smaller tag: 'MISSING. SEE MOP.')"] },
        } },
      { id: "too_bb2", name: "Base Bucket: Gadget Range", banner: "The Gadget Range",
        map: [
          "WWWWWWWWWWWWWWWWWW",
          "W<FFFFFFFFFFFFFFFW",
          "WFF1FFFFF2FFFFF3FW",
          "WFFFFFFFFFFFFFFFFW",
          "WSFFFFFFSFFFFFFFSW",
          "WFFFFFFFFFFFFFFF$W",
          "WWWWWWWWWWWWWWWWWW",
        ],
        chests: [{ item: "gildedink", n: 2, fn: async () => { set("TOO_GADGETS"); await say("(Under the ink: a grappling hook, a smoke pellet and a rubber-band launcher. Standard issue. You feel very official.)"); } }],
        pullText: (n) => ["(TEST 1: Grappling hook. THWIP! You stick to the ceiling. Then fall off. Passed, mostly.)", "(TEST 2: Smoke pellet. POOF. You vanish! Then cough. Passed.)", "(TEST 3: Rubber-band launcher. TWANG! It hits the target. And Agent Mop. Passed.)"][n],
        openText: "(DING! 'ALL GADGET TESTS PASSED. AGENT CLEARED FOR FIELD WORK.' A chest on the far wall unlocks.)",
        spots: {
          1: { trainer: { id: "dp_bb_bot1", name: "TRAINING BOT A", sight: 0, team: () => D.team([["Zipperbot", 51], ["Goggalago", 51]]), intro: ["BEEP. TRAINING MODE. PLEASE DEFEAT ME. POLITELY."], winLines: ["BEEP. GOOD JOB. YOU ARE AN AGENT."], prize: 1500 }, look: L.henchbot, dir: "down" },
          2: { trainer: { id: "dp_bb_bot2", name: "TRAINING BOT B", sight: 0, team: () => D.team([["Dutybot", 52], ["Wingpop", 51]]), intro: ["BEEP. I AM THE HARD ONE. BEEP."], winLines: ["BEEP. I WAS NOT THE HARD ONE."], prize: 1500 }, look: L.henchbot, dir: "down" },
          3: { sign: ["(A poster: 'A GOOD AGENT IS NEVER SEEN. A GREAT AGENT IS SEEN, BUT LOOKS LIKE A NORMAL JANITOR.')"] },
        } },
    ],
  });

  // ======================================================================
  //  DOCTOR FIDDLESNOOT'S FACE (up, next to the WACKO Factory)
  // ======================================================================
  const FF = { floor: "#d8d0e0", floor2: "#c4bccc", wall: "#4a3a5a", carpet: "#6a3a8a", tall: "#8a7a9a", battleBg: "lab" };
  const ffEnc = { rate: 0.08, table: [["Goggalago", 51, 53, 3], ["Zipperbot", 51, 53, 3], ["Wingpop", 51, 53, 2]] };
  D.dungeon({
    id: "too_face", name: "Doctor Fiddlesnoot's Face", realm: "Toonvale", kit: "TILE-DEEP-TOO-03", theme: FF, enc: ffEnc, up: true, exitStairs: true,
    entrance: { map: "too_gulch", x: 30, y: 10, look: "door", label: "Fiddlesnoot", cond: () => f("TOO_AGENT_BRIEFED"),
      blockedText: ["(A big front door shaped like a frowning mouth. A sign: 'DOCTOR FIDDLESNOOT. NOT EVIL. GO AWAY.' It's locked tight.)"] },
    floors: [
      { id: "too_ff1", name: "Fiddlesnoot's Face: Chin Lobby", banner: "The Chin Lobby",
        map: [
          "WWWWWWWWWWWWWWWWWW",
          "WFFFFFWFFFFFWFFF>W",
          "WFF1FFDFF2FFDFFFFW",
          "WFFFFFWFFFFFWFFFFW",
          "WkFFFFWFFFFkWFF3FW",
          "WEFFFFWWWWWWWFFFFW",
          "WWWWWWWWWWWWWWWWWW",
        ],
        spots: {
          1: { sign: ["(A welcome mat: 'WELCOME TO MY FACE.' Under that, smaller: 'THIS IS NOT A TRAP.' Under that, smaller: 'IT IS A LITTLE BIT A TRAP.')"] },
          2: { trainer: { id: "dp_ff_hench1", name: "HENCHBOT", sight: 2, team: () => D.team([["Goggalago", 53], ["Zipperbot", 53]]), intro: ["INTRUDER. THE DOCTOR IS NOT EVIL. PLEASE LEAVE. ALSO, BATTLE."], winLines: ["ERROR. I HAVE BEEN FOILED."], prize: 3000 }, look: L.henchbot, dir: "down" },
          3: { trainer: { id: "dp_ff_hench2", name: "HENCHBOT", sight: 2, team: () => D.team([["Dutybot", 54], ["Wingpop", 53]]), intro: ["CURSES. I MEAN: HALT."], winLines: ["CURSES. THAT ONE WAS RIGHT."], prize: 3000 }, look: L.henchbot, dir: "left" },
        } },
      { id: "too_ff2", name: "Fiddlesnoot's Face: Mouth Lab", banner: "The Mouth Lab",
        map: [
          "WWWWWWWWWWWWWWWWWW",
          "W<FFFFFFFFFFFFFFFW",
          "WFFFKKKFFFFKKKFFFW",
          "WFFF1FFFRFFF2FFFFW",
          "WFFFKKKFFFFKKKFFFW",
          "WFFFFFFFFFFFFFF>FW",
          "WWWWWWWWWWWWWWWWWW",
        ],
        riddles: [{ who: "A TALKING DOOR (in the Doctor's voice)", q: ["'PASSWORD, PLEASE. HINT: it is the thing I hate MOST in all of Toonvale.'"], options: ["Big hats", "Small hats", "Echoweavers"], answer: 0,
          right: "'...CORRECT. Who told you? Was it my mother?' (The door opens.)", wrong: "'WRONG. Also, rude.' (The door stays shut.)" }],
        spots: {
          1: { trainer: { id: "dp_ff_hench3", name: "HENCHBOT", sight: 2, team: () => D.team([["Goggalago", 54], ["Glidebeetle", 54]]), intro: ["THE MOUTH IS CLOSED. FOR LUNCH."], winLines: ["LUNCH IS CANCELLED."], prize: 3000 }, look: L.henchbot, dir: "right" },
          2: { sign: ["(A blueprint: 'THE HAT-SHRINKULATOR. Range: all of Toonvale. Side effects: none. Probably. Do not point at self.')"] },
        } },
      { id: "too_ff3", name: "Fiddlesnoot's Face: Nose Lab", banner: "The Nose Lab",
        map: [
          "WWWWWWWWWWWWWWWWWW",
          "W<FFFFFWFFFFFFFFFW",
          "WFFFFFFWFF1FFFFFFW",
          "WSFF2FFGFFFFFFFFFW",
          "WFFFFFFWFFFFF3FFFW",
          "WFFFFSWFFFFFFFF>FW",
          "WWWWWWWWWWWWWWWWWW",
        ],
        gateText: "(A laser fence, shaped like nose hairs. Ew. Two switches would turn it off.)",
        openText: "(The laser nose hairs switch off. You try not to think about it.)",
        spots: {
          1: { npc: true, id: "dp_ff_cage", look: {}, dir: "down", cond: () => !f("TOO_AGENT_FREED"),
            drawFn: (px, py) => { TB.drawCreature(TB.findSpecies("Agentidna"), "front", px - 4, py - 16, 72); const c = TB.ctx; c.strokeStyle = "#3a3a48"; c.lineWidth = 3; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(px + 6 + i * 13, py - 14); c.lineTo(px + 6 + i * 13, py + 56); c.stroke(); } },
            talk: () => TOO.agentCage() },
          2: { sign: ["(A switch labeled 'LEFT NOSTRIL.')"] },
          3: { trainer: { id: "dp_ff_hench4", name: "HENCHBOT", sight: 2, team: () => D.team([["Zipperbot", 55], ["Dutybot", 55], ["Goggalago", 55]]), intro: ["YOU HAVE REACHED THE NOSE. NOBODY REACHES THE NOSE."], winLines: ["SNIFF."], prize: 3200 }, look: L.henchbot, dir: "left" },
        } },
      { id: "too_ff4", name: "Fiddlesnoot's Face: Brain Dome", banner: "The Brain Dome", enc: null,
        map: [
          "WWWWWWWWWWWWWWW",
          "WKKKKFFFFFKKKKW",
          "WKFFFFF1FFFFFKW",
          "WFFFFFFFFFFFFFW",
          "WFF2FFFFFFFFFFW",
          "WFFFFFF<FFFFFFW",
          "WWWWWWWWWWWWWWW",
        ],
        spots: {
          1: { npc: true, id: "dp_fiddlesnoot", look: L.fiddlesnoot, dir: "down", cond: () => !f("TOO_AGENT_DONE_LAIR"), talk: () => TOO.fiddlesnoot() },
          2: { sign: ["(The Hat-Shrinkulator. It's pointed out of a window in the top of the Doctor's... forehead. A dial reads: ALL HATS.)"] },
        } },
    ],
  });

  // ======================================================================
  //  THE SCRAP LOT (down, behind Lightbox Studios)
  // ======================================================================
  const SL = { floor: "#a89a80", floor2: "#968a70", wall: "#5a4e40", carpet: "#6a8a4a", tall: "#7a6a5a", battleBg: "grass" };
  const slEnc = { rate: 0.1, table: [["Cubeshell", 49, 51, 3], ["Sproutshell", 49, 51, 3], ["Wingpop", 50, 52, 2], ["Zipperbot", 50, 52, 1]] };
  D.dungeon({
    id: "too_scrap", name: "The Scrap Lot", realm: "Toonvale", kit: "TILE-DEEP-TOO-04", theme: SL, enc: slEnc, exitStairs: true,
    smash: ["Brawl", "Stone", "Metal"], smashText: "A wall of squashed props. A strong Echo could knock it over.",
    entrance: { map: "too_studios", x: 5, y: 14, look: "cave", label: "Scrap Lot", cond: () => f("TOO_BEEP_ON"),
      blockedText: ["(A gap in a mountain of old props, leading down. A little square robot rolls back and forth in front of it. Beep. Squish.)"] },
    floors: [
      { id: "too_sl1", name: "The Scrap Lot: Prop Mountain", banner: "Prop Mountain",
        map: [
          "WWWWWWWWWWWWWWWWWWWW",
          "WEFFFFKKFFFFFFKKFFFW",
          "WFF1FFKKFF2FFFKKF3FW",
          "WFFFFFFFFFFFFFFFFFFW",
          "WKKFFFFFKKKXKKKFFFFW",
          "WFFFFFFFKFFFFFKFF>FW",
          "WFFFFFFFKFF4FFKFFFFW",
          "WWWWWWWWWWWWWWWWWWWW",
        ],
        spots: {
          1: { obj: true, draw: (px, py, t) => TB.DEEP_DRAW.rubble(TB.MAPS.too_sl1, px, py), use: () => TOO.pile(1) },
          2: { trainer: { id: "dp_sl_napper", name: "REDACTOR GRUNT (napping)", sight: 0, team: () => D.team([["Cubeshell", 50], ["Sproutshell", 50]]), intro: ["Zzz... huh? I wasn't sleeping. I was... redacting my eyelids."], winLines: ["Sorry. I'm sorry. I greyed the lot. It was my first job. I hated it."], prize: 2800 }, look: L.grunt, dir: "down" },
          3: { obj: true, draw: (px, py, t) => TB.DEEP_DRAW.rubble(TB.MAPS.too_sl1, px, py), use: () => TOO.pile(3) },
          4: { obj: true, draw: (px, py) => { TB.rr(px + 6, py + 6, 52, 46, 6, f("TOO_PILE_PAINT") ? "#8ac86a" : "#9a9aa4", "#3a2a48", 3); }, use: () => TOO.pile(2) },
        } },
      { id: "too_sl2", name: "The Scrap Lot: Set Graveyard", banner: "The Set Graveyard", dark: true, light: 170,
        map: [
          "WWWWWWWWWWWWWWWWWW",
          "W<FFFFKKFFFFFFFFFW",
          "WFFFFFKKFF1FFFFFFW",
          "WFF2FFFFFFFFKKXKKW",
          "WFFFFFKKFFFFKFFF3W",
          "WFFFFFKKFFFFKFFF$W",
          "WWWWWWWWWWWWWWWWWW",
        ],
        chests: [{ coins: 2500 }],
        spots: {
          1: { npc: true, id: "dp_sl_cubeshell", look: {}, dir: "down", cond: () => !f("TOO_PILE_CUBE"),
            drawFn: (px, py, t) => TB.drawCreature(TB.findSpecies("Cubeshell"), "front", px - 8, py - 16 + Math.sin(t * 2) * 2, 80), talk: () => TOO.pile(4) },
          2: { sign: ["(Old sets, leaning on each other: a castle, a spaceship, a kitchen. Somebody drew a moustache on the castle.)"] },
          3: { obj: true, draw: (px, py, t) => { TB.rr(px + 14, py + 22, 36, 30, 6, "#6a4a2a", "#3a2a1a", 3); if (!f("TOO_PILE_BOOT")) TB.EGG.glint(px, py, t, "rgba(120,220,120,0.9)"); }, use: () => TOO.pile(5) },
        } },
    ],
  });

  // ======================================================================
  //  STORY
  // ======================================================================
  const TOO = {
    // ---------- TOO-D1: Redactor Reruns ----------
    async smudgeStart() {
      if (f("TOO_RERUN_ON")) {
        if (!f("TOO_RERUN_5")) { await say("SMUDGE", ["The vault's open. Reel one is the oldest. We go in order. Like he does.", "Next reel. I'll meet you down there. I'm faster in the dark. Long story.", "The Grey Room. He's going to my old office. Okay. I can go back there. With you."][f("TOO_RERUN_4") ? 2 : f("TOO_RERUN_1") ? 1 : 0]); return true; }
        return false;
      }
      if (!f("TOO_SHARD")) return false;
      await lines("SMUDGE", ["Hey. It's me. Smudge. Assistant animator. Ex-villain. Current... nervous person.", "I found a memo on my old desk. From a Redactor I don't know. Read it. In a flat voice. That's how it's meant to be read."]);
      TB.give("rerunmemo", 1);
      await say("(The memo: 'TO: ALL STAFF. RE: OPERATION STRAIGHT FACE, PHASE TWO. Cartoons are reruns. Reruns are to be cancelled, oldest first. — Supervisor Stet.')");
      await lines("SMUDGE", ["Phase Two? There WAS no Phase Two. I'd know. I was Phase One. I was the whole plan.", "'Oldest first.' The Rerun Vault. Under the lot. Every reel Toonvale ever made, in order. He'll start at the bottom shelf."]);
      const c = await choose(["Let's go. Together.", "Are you sure you're not behind this?"]);
      await say("SMUDGE", c === 0 ? "Together. Huh. I'm still getting used to that word. I like it." : "...Fair question. I deserve it. Come see for yourself.");
      await say("SMUDGE", "The vault hatch is in the middle of the lot. I know the code. It's 0000. I set it. I wasn't creative back then.");
      set("TOO_RERUN_ON"); await notice("New side quest: Redactor Reruns. (Menu > Journal > Side Quests)"); TB.save(); return true;
    },
    async newbie() {
      await say("REDACTOR GRUNT NEWBIE", "Um. Per the memo, you're... cancelled? Please?");
      await say("SMUDGE", "Kid. I used to be the boss of this outfit. And I'm telling you: walk away.");
      await say("REDACTOR GRUNT NEWBIE", "You're Smudge?! THE Smudge?! Supervisor Stet says you went... soft.");
      await say("SMUDGE", "I went FUNNY. It's better. Trust me.");
      const ok = await D.battle({ name: "GRUNT NEWBIE & GRUNT", look: L.grunt, team: [["Shysaur", 52], ["Blotpole", 51], ["Satchkit", 51], ["Inkcroak", 52]], bg: "comicnight", prize: 3400,
        win: ["Okay. Okay. I quit. Is that allowed? Can I just... quit?"], rules: { onTurn: smudge("Two on two. Don't worry. I've been practicing being on the good side.") } });
      if (!ok) return;
      await say("SMUDGE", "You can. Go get a job up top. They need someone to hold the cue cards.");
      await say("SILENT SID", "(title card) 'SAVED!!!' (another) 'BY A FORMER VILLAIN!!!' (another) 'PLOT TWIST!!!'");
      await lines("SMUDGE", ["Here. Take my beret. Miss Pencilworth gave it to me on my first day. I want you to have it.", "You'll see things the way animators do. Hidden doors. Lost things. Grey tape too."]);
      await D.giveGear("animators_beret"); await D.pay(3000);
      set("TOO_RV_NEWBIE"); set("TOO_RERUN_1"); TB.save();
    },
    async stetChair() {
      if (!f("DEEP_too_rv2")) { await say("(A grey office chair faces the wall. Someone in a ruler-straight grey tie sits in it, perfectly still, reading a memo.)"); await say("SUPERVISOR STET", "Please hold. The channels are still on. I will speak with you once they are cancelled. Or un-cancelled. One of those."); return; }
      await lines("SUPERVISOR STET", ["Per my last memo, these channels were cancelled. You have un-cancelled them. That is irregular."]);
      await say("SMUDGE", "Stet. I'm Smudge. Remember me? I was your Admin.");
      await lines("SUPERVISOR STET", ["I remember a memo that you 'laughed.' I have filed it under 'Unconfirmed Rumors.'", "Cartoons are reruns, Smudge. The same jokes. The same chases. Over and over, forever. It's wasteful."]);
      const c = await choose(["People love reruns.", "Why do you care so much?"]);
      await say("SUPERVISOR STET", c === 0 ? "People love many things. Mud. Puns. That does not make them efficient." : "...That is outside the scope of this conversation.");
      await say("SUPERVISOR STET", "Next on my schedule: the holiday specials. Annual reruns are the worst kind.");
      await say("(He presses a stamp onto his own chair. CANCELLED. The chair, and Stet, fold flat like paper and slide down the stairs.)");
      await say("SMUDGE", "Holiday specials run every single year. To him, that's the worst crime.");
      await D.pay(3500, [["gildedink", 3]]);
      set("TOO_RERUN_2"); TB.save();
    },
    async bellGuards() {
      await say("REDACTOR GRUNT", "Halt! These bells are cancelled! Ring-a-ding-NOT!");
      const ok = await D.battle({ name: "REDACTOR GRUNTS", look: L.grunt, team: [["Tuskjerbo", 54], ["Fogbeacon", 55], ["Hoarhoot", 54], ["Sourpine", 54]], bg: "night", prize: 4000,
        win: ["The fog's lifting. I can see. I didn't like what I could see. It was me, losing."], rules: { onTurn: smudge("I can see them. I'm used to grey. Aim where I aim!") } });
      if (!ok) return;
      TB.give("sleighbells", 1);
      await say("(You ring the sleigh bells. The grey fog parts. The snow turns white. Far away, a sleigh team jingles down a mountain with a whole feast.)");
      if (f("TOO_RV_GLIM")) {
        const m = S().party.find((p) => TB.CREATURES[p.species].line === "Glimmerkid");
        if (m) { m.bond = Math.max(m.bond || 0, 255); await say("TINSEL TILLY", "Your " + TB.monName(m) + " led the whole team! It's the leader now! Forever!"); await notice(TB.monName(m) + "'s Bond is at its highest!"); }
      }
      await say("MAYOR MITTENS (somewhere in the reel)", "It's back! The night before! Every night! Have some felt cocoa!");
      await say("SMUDGE", "(reading a grey memo that flutters down) 'Final notice. All merchandise discontinued. The Clearance Aisle. Tonight.' He's going after the toys. Toys are the newest stories.");
      await D.pay(4000);
      set("TOO_RERUN_3"); TB.save();
    },
    async stetRegister() {
      await say("(Every shelf has a grey sticker: DISCONTINUED. The toys inside the stickers are frozen as blank sketches. Stet stands at a register, stamping price tags.)");
      await lines("SUPERVISOR STET", ["Ah. The Echoweaver. And the ex-Admin. You are both, per my calendar, late."]);
      await say("SMUDGE", "Stet. What happened to you? You used to file my memos. You used to bring donuts on Fridays.");
      await lines("SUPERVISOR STET", ["I brought PLAIN donuts. On schedule. Nothing has been on schedule since you laughed.", "Cartoons change. Black and white, then color, then shiny 3D. Everything old gets left behind.",
        "I am a proofreader's mark. 'Stet.' It means 'leave it alone.' Nobody uses it anymore.", "If everything is cancelled, nothing changes. Nothing is left behind. Least of all me."]);
      const c = await choose(["Toonvale doesn't throw old things away.", "You're scared of being forgotten."]);
      await say("SUPERVISOR STET", c === 0 ? "Prove it. After you lose." : "...That remark has been noted. And disregarded. Battle.");
      const ok = await D.battle({ name: "SUPERVISOR STET", look: L.stet, team: [["Wingpop", 55], ["Cubeshell", 55], ["Heistvark", 56], ["Vetogolin", 57], ["Dutybot", 57]], bg: "comic", prize: 5000,
        intro: ["Per policy: DISCONTINUED every three turns."], win: ["...Irregular. Highly irregular."], lose: ["As scheduled."],
        rules: {
          hud: (B) => "DISCONTINUED in " + (3 - ((B.turn || 0) % 3)) + " turn" + (3 - ((B.turn || 0) % 3) === 1 ? "" : "s"),
          onTurn: async (B) => {
            if (B.turn % 3 !== 0) return;
            B.meStages.atk = Math.max(-6, B.meStages.atk - 2);
            await say("SUPERVISOR STET", "Discontinued.");
            await say("(STAMP! A grey sticker slaps onto " + TB.monName(B.me) + ". Its Attack falls sharply! Switching out would peel it off.)");
          },
        } });
      if (!ok) return;
      await say("(The DISCONTINUED stickers peel off. The toys fill in with color. A toy beetle on the top shelf pops its wings and glides down.)");
      await lines("SUPERVISOR STET", ["This changes nothing. I am going to the one place where everything stays cancelled.", "The Grey Room. Where the unfinished cartoons sleep. I will stamp the projector. Then the whole Realm stays... as it is."]);
      await say("(He stamps his own tie. CANCELLED. He folds flat and slides under the door.)");
      await say("SMUDGE", "The Grey Room. Sound Stage Zero, up top. My old office. (He takes a breath.) Okay. I can go back there. With you.");
      await D.pay(4500, [["masterink", 1]]);
      set("TOO_RERUN_4"); TB.save();
    },
    async finale() {
      await say("(The Grey Room. Half the shelves are bright now. Smudge has been finishing cartoons, one by one. At the back, Stet holds his CANCELLED stamp over the old projector's lens.)");
      await lines("SUPERVISOR STET", ["One stamp, and the projector shows only grey. Forever. Every era. Every channel. No more reruns.", "No more being replaced by something newer. No more being left on a shelf."]);
      await lines("SMUDGE", ["Stet. I was on a shelf. Right there. For years. Grey. Waiting.", "Nobody threw me away. An Echoweaver showed up and I... got finished. Kind of. I'm still in progress."]);
      await say("SUPERVISOR STET", "That is a very touching memo. Battle.");
      const ok = await D.battle({ name: "SUPERVISOR STET", look: L.stet, team: [["Moonvark", 58], ["Encorasaur", 58], ["Couchbara", 57], ["Dutybot", 58]], bg: "comicnight", prize: 8000,
        intro: ["Final cut."], win: ["..."], lose: ["The season ends on schedule."],
        rules: { onTurn: async (B) => { await smudge("Final episode. Let's make it a good one.")(B); if (B.turn % 2 === 0) { B.meStages.atk = Math.min(6, B.meStages.atk + 1); await say("(Smudge's Toonmouse un-greys your side of the field. " + TB.monName(B.me) + " feels quicker! Its Attack rose!)"); } } } });
      if (!ok) return;
      await say("SUPERVISOR STET", "You still don't understand. Old jokes are... OLD. Nobody laughs at old jokes.");
      const c = await choose(["Play an old silent film.", "Ask Smudge to tell his joke.", "Slip on a banana peel. The oldest gag there is."]);
      if (c === 0) await say("(The projector runs a silent short: a man chases his hat down a windy street. It keeps blowing away. Forever.)");
      else if (c === 1) await say("SMUDGE", "Why did the eraser go to school? To get rid of its mistakes. ...HA HA HA! (Still bad timing.)");
      else await say("(WHOOP! SPLAT! " + (S().party[0] ? TB.monName(S().party[0]) : "Your Echo") + " lands on you. Smudge lands on " + (S().party[0] ? TB.monName(S().party[0]) : "it") + ". BOING. BOING.)");
      await say("(The projector flickers on by itself. It plays every era at once. And in every single one, someone slips on a banana peel. The same gag. A hundred years of the same gag.)");
      await lines("SUPERVISOR STET", ["...It's the same joke.", "It's the same joke in all of them. It never changed. They just kept... drawing it again.", "Heh. Pardon me. That was irregular.", "Heh heh. Hahh. HA. Ha ha ha! It's the same joke! For a HUNDRED YEARS!"]);
      await say("(Stet laughs: a tidy, hiccupy, very official laugh. His tie goes crooked. He doesn't fix it.)");
      await lines("SUPERVISOR STET", ["Nothing got left behind. They just... kept it. A rerun is just a story somebody wanted to hear again.", "Per my new memo... I am resigning. Effective immediately. With a footnote: 'Ha.'", "This was my Redactor cape. Something has gone wrong with it. It has been... improved. By accident."]);
      await say("SMUDGE", "The Happy Accident Cape. Good name. Most cartoons start as one. I'd know.");
      await D.giveGear("happy_accident_cape"); await D.pay(8000);
      await say("PIP NEWSREEL (bursting in)", "EXTRA! EXTRA! Redactor laughs! Again! This is becoming a regular column!");
      set("TOO_RERUN_5"); set("TOO_STET_LAUGHED"); TB.save();
    },
    // ---------- TOO-D2: Agent in the Elevator ----------
    async mop() {
      if (!f("TOO_SEAL_2")) { await say("MISTER MOP", "Just mopping. (squeak) Normal mopping."); return; }
      if (f("TOO_MOP_REVEAL")) { await say("MISTER MOP", f("TOO_AGENT_DONE") ? "Agent. (He taps his nose.) You didn't see a secret elevator. That was the microwave." : "The closet. Go. I'll meet you down there. Normally. Like a janitor."); return; }
      const n = (S().mopTalks = (S().mopTalks || 0) + 1);
      if (n === 1) { await say("MISTER MOP", "Just mopping. (squeak) Normal mopping. (squeak)"); return; }
      if (n === 2) { await say("MISTER MOP", "Still mopping. You don't need to keep talking to me. Because I'm a normal janitor."); return; }
      await say("MISTER MOP", "...Fine. FINE. You've broken me. (He pulls a mop handle. The broom closet door swings open. DING.)");
      await say("MISTER MOP", "Meet me downstairs. Act natural. Like you're getting a mop.");
      set("TOO_MOP_REVEAL"); await notice("New side quest: Agent in the Elevator."); TB.save();
    },
    async mopBase() {
      if (!f("TOO_AGENT_BRIEFED")) {
        await lines("AGENT MOP", ["Welcome to Base Bucket. I'm Agent Mop. We stop silly villains. Mostly one silly villain.", "Doctor Fiddlesnoot. He wants to shrink every hat in Toonvale. Every. Hat.",
          "My partner was on the case. A brilliant agent. Blank stare. Waddles. Makes a little chattering noise.", "He vanished an hour ago. Probably at the Doctor's lair. Which is next door. In a building shaped like his face.",
          "Before you go: the Gadget Range. Downstairs. Pass all three tests. Agents don't go out without gadgets."]);
        set("TOO_AGENT_BRIEFED"); TB.save(); return;
      }
      if (!f("TOO_AGENT_DONE_LAIR")) { await say("AGENT MOP", f("TOO_GADGETS") ? "Gadgets? Check. The Face is next door, by the factory. His front door's a mouth. Don't think about it." : "Gadget Range first. Downstairs. Then the Face."); return; }
      if (!f("TOO_AGENT_DONE")) {
        await say("(Agent E waddles in, chattering, and climbs onto Mop's shoulder.)");
        await lines("AGENT MOP", ["Good work, agent. Yes, you. You're an agent now. Here. A Spy Fedora. Standard issue.", "Put it on an Agentidna and it'll stand up, glare and grab a grappling hook. Every time.", "I sell more, if you need them. Two thousand coins. Agents pay for their own hats."]);
        TB.give("spyfedora", 1); await D.pay(1500);
        await notice("Got a SPY FEDORA!");
        set("TOO_AGENT_DONE"); TB.save(); return;
      }
      const c = await choose(["Buy a Spy Fedora (2,000)", "Goodbye"], "AGENT MOP: Need a fedora, agent?");
      if (c === 0) { if (S().coins < 2000) { await say("AGENT MOP", "Agents pay for their own hats. Come back with coins."); return; } S().coins -= 2000; TB.give("spyfedora", 1); await notice("Got a Spy Fedora."); }
    },
    async agentCage() {
      await say("(A chocolate echidna with an amber snout sits in a cage, staring at nothing. A tiny trench coat is folded beside it.)");
      if (!f("TOO_GADGETS")) { await say("(The cage lock is tiny and complicated. A gadget would help. Agent Mop's Gadget Range has a grappling hook.)"); return; }
      await say("(You hook the lock with the grappling hook and pull. CLICK. The echidna stands up on two legs, puts on a tiny fedora and glares. Then gets back on all fours and chatters.)");
      await say("(It points up the stairs. Then at its own head. Then makes a tiny 'shrinking' gesture.)");
      set("TOO_AGENT_FREED"); TB.save();
    },
    async fiddlesnoot() {
      if (!f("TOO_AGENT_FREED")) { await say("DOCTOR FIDDLESNOOT", "Ah-HA! An intruder! ...Wait. Where's the other one? The agent? I locked him in my nose. You'll want him. Go get him. I'll wait. Villains wait."); return; }
      await lines("DOCTOR FIDDLESNOOT", ["Ah-HA! The Echoweaver! Behold my Hat-Shrinkulator! With it, every hat in Toonvale will be TINY!", "Why? Because when I was a boy, my hat was too big, and everyone laughed. I'm getting EVEN!"]);
      const c = await choose(["That's a really specific grudge.", "Maybe get a hat that fits?"]);
      await say("DOCTOR FIDDLESNOOT", c === 0 ? "All the best grudges are!" : "...I hadn't considered that. NO. Shrinkulator!");
      const ok = await D.battle({ name: "DOCTOR FIDDLESNOOT", look: L.fiddlesnoot, team: [["Goggalago", 55], ["Zipperbot", 55], ["Agentidna", 56], ["Glidebeetle", 56]], bg: "lab", prize: 5000,
        intro: ["My rival agent! Hired him myself! He also stares blankly!"], win: ["CURSES! Foiled by an Echoweaver and a... wait, is that YOU again, little agent?"],
        rules: { onTurn: D.partner("AGENT E", "Agentidna", { first: "(Agent E chatters and puts on its fedora. It's in.)", pct: 0.1 }) } });
      if (!ok) return;
      await say("(The Hat-Shrinkulator sparks, spins and backfires. The Doctor's own hat shrinks to the size of a coin. He looks at it. He likes it.)");
      await say("DOCTOR FIDDLESNOOT", "...It fits. It finally fits. I don't know how to feel. Come back on Mondays. I'm bored on Mondays.");
      set("TOO_AGENT_DONE_LAIR"); TB.save();
    },
    // ---------- TOO-D3: Last Robot on the Lot ----------
    async beep() {
      if (!f("TOO_SEAL_3")) { await say("BEEP BOLTON", "Beep. Squish. Beep. Squish."); return; }
      if (!f("TOO_BEEP_ON")) {
        await say("(A small square cleaning robot rolls around, squashing junk into neat cubes. Beep. Squish.)");
        await say("BEEP BOLTON", "Beep! (happy) Beep? (It points at a cracked flowerpot. Nothing in it.) Beeeep. (sad)");
        await lines("MERCH MARLA", ["Oh, that's Beep! He's been cleaning the lot for, like, forever. All alone.", "He had a little plant. It wilted when the Redactors greyed the lot. He's been sad ever since.",
          "The old Scrap Lot goes way down under the prop mountain. Somewhere down there's gotta be one green thing left. Maybe you can find it?"]);
        set("TOO_BEEP_ON"); await notice("New side quest: Last Robot on the Lot."); TB.save(); return;
      }
      if (!f("TOO_PILE_BOOT") || !f("TOO_PILE_PAINT")) { await say("BEEP BOLTON", "Beep? (He looks at the empty pot. Then at you. Then at the pot.)"); return; }
      if (!f("TOO_BEEP_DONE")) {
        await say("(You plant the seed from the painting in Beep's pot. Then you show him the sprout in the boot.)");
        await say("BEEP BOLTON", "...beep. (very quiet) BEEP! (He spins in a circle. His little lights flash every color.)");
        const c = await choose(["Give Beep the boot sprout too.", "Keep the boot sprout."]);
        if (c === 0) await say("(Beep holds both. Then he hands you the seed-pot instead. 'Beep.' It means: share.)");
        else await say("(Beep nods. He waters the pot. He seems happy anyway.)");
        TB.give("tinysprout", 1);
        await lines("MERCH MARLA", ["Aww. That's a Tiny Sprout. A Cubeshell that holds onto one keeps it safe. A little plant grows right on its shell!", "Oh, and Beep found these in a pile. Want 'em? Somebody's old painting overalls."]);
        await D.giveGear("paint_splash_overalls"); await D.pay(3000);
        set("TOO_BEEP_DONE"); S().beepDay = Date.now(); TB.save(); return;
      }
      if (Date.now() - (S().beepDay || 0) > 7 * 864e5) { S().beepDay = Date.now(); TB.give("tinysprout", 1); await say("BEEP BOLTON", "Beep! (He hands you a Tiny Sprout from his pot. It's been a week.)"); await notice("Got a Tiny Sprout."); return; }
      await say("BEEP BOLTON", "Beep. Squish. Beep. (The pot on his head has two little leaves now.)");
    },
    async pile(n) {
      if (n === 1) { await say(f("TOO_PILE_1") ? "(Just props.)" : "(You dig through a pile of old props. An old boot. Nothing in it. Beep would shake his head.)"); set("TOO_PILE_1"); return; }
      if (n === 3) { await say("(A pile of crumpled storyboards. One shows a little robot and a flowerpot. Someone drew a heart next to it.)"); return; }
      if (n === 2) {
        if (f("TOO_PILE_PAINT")) { await say("(The garden painting, in full color. A painted bee buzzes in a painted flower.)"); return; }
        await say("(A grey, redacted painting of a garden, leaning on a pile of junk.)");
        const c = await choose(["Dab it with the Coral Paintbrush", "Leave it"]);
        if (c !== 0) return;
        await say("(Color floods back into the painting. Green, gold, pink. Something rattles. A real seed falls out of the painted flower onto your shoe.)");
        set("TOO_PILE_PAINT"); await notice("Got a painted seed!"); TB.save(); return;
      }
      if (n === 4) {
        await say("(A rusty boxy tortoise sits on a pile, its shell a cube of squashed trash. A Cubeshell. It guards something. It wants a fair fight.)");
        const r = await D.wild("Cubeshell", 52, { respect: true });
        if (r === "win" || r === "caught") { set("TOO_PILE_CUBE"); await say("(The Cubeshell trundles aside. Behind it, at the end of the set graveyard: an old boot.)"); TB.save(); }
        return;
      }
      if (n === 5) {
        if (f("TOO_PILE_BOOT")) { await say("(Just an old boot now.)"); return; }
        if (!f("TOO_PILE_CUBE")) { await say("(Something is behind the Cubeshell's pile. It won't let you near.)"); return; }
        await say("(In the old boot, in a little patch of dirt: a tiny green sprout. The only green thing on the whole lot.)");
        set("TOO_PILE_BOOT"); await notice("Found the sprout in the boot!"); TB.save();
      }
    },
  };
  TB.DEEP_TOO = TOO;

  // ======================================================================
  //  PEOPLE AND THINGS ON EXISTING MAPS
  // ======================================================================
  D.npc("too_studios", 12, 7, { id: "dp_smudge_lot", look: L.smudge, dir: "down", cond: () => f("TOO_SHARD") && f("TOO_SMUDGE_LAUGHED") && !f("TOO_RERUN_5"), talk: () => TOO.smudgeStart() });
  D.npc("ls_grey", 7, 2, { id: "dp_stet_grey", look: L.stet, dir: "up", cond: () => f("TOO_RERUN_4") && !f("TOO_RERUN_5"), talk: () => TOO.finale() });
  D.npc("ls_grey", 9, 2, { id: "dp_stet_archivist", look: L.stet, dir: "down", cond: () => f("TOO_STET_LAUGHED"), talk: async () => { await say("SUPERVISOR STET", "Archive Room. Every reel filed. None cancelled. Ha. (He is still practicing.) Smudge says I'm the best archivist he's ever had. I'm the only one. Still counts."); } });
  D.npc("wf_1", 11, 8, { id: "dp_mop", look: L.mop, dir: "down", talk: () => TOO.mop() });
  D.npc("too_studios", 7, 16, { id: "dp_beep", look: L.beep, dir: "down", talk: () => TOO.beep() });

  // ======================================================================
  //  SIDE QUESTS (Journal)
  // ======================================================================
  const q = D.qf;
  TB.QL.add({ id: "TOO-D1", realm: "Toonvale", name: "Redactor Reruns", from: "Smudge, Lightbox Studios",
    start: q("TOO_RERUN_ON"), rumor: () => (f("TOO_SHARD") && f("TOO_SMUDGE_LAUGHED") ? "Smudge is pacing the Lightbox Studios lot, holding a grey memo." : null),
    steps: [
      { t: "Reel 1: save the silent films with Smudge", hint: "The Rerun Vault hatch, in the middle of the Lightbox Studios lot.", done: q("TOO_RERUN_1") },
      { t: "Reel 2: bring back the three Saturday-morning channels", hint: "Morning, Toy and Afternoon. Then the man in the grey chair.", done: q("TOO_RERUN_2") },
      { t: "Reel 3: ring the sleigh bells through the grey fog", hint: "Three bells open the doors. A bright Echo helps you see.", done: q("TOO_RERUN_3") },
      { t: "Reel 4: stop the Clearance Sale", hint: "Stet stamps DISCONTINUED every third turn. Switch out to peel it off.", done: q("TOO_RERUN_4") },
      { t: "Season Finale: the Grey Room", hint: "Sound Stage Zero, up on the lot.", done: q("TOO_RERUN_5") },
    ] });
  TB.QL.add({ id: "TOO-D2", realm: "Toonvale", name: "Agent in the Elevator", from: "Mister Mop, WACKO Factory",
    start: q("TOO_MOP_REVEAL"), rumor: () => (f("TOO_SEAL_2") ? "The janitor in the WACKO Factory Spring Room is very, very normal. Suspiciously normal." : null),
    steps: [
      { t: "Get briefed in Base Bucket", hint: "The broom closet in the Spring Room.", done: q("TOO_AGENT_BRIEFED") },
      { t: "Pass the three gadget tests", hint: "Base Bucket, the Gadget Range.", done: q("TOO_GADGETS") },
      { t: "Get into Doctor Fiddlesnoot's Face", hint: "Next to the WACKO Factory in Cliffhanger Gulch. The password is what he hates most.", done: () => f("DR_too_ff2_0") || f("TOO_AGENT_FREED") },
      { t: "Free Agent E from the Nose Lab", hint: "Switch off the laser nose hairs. Ew.", done: q("TOO_AGENT_FREED") },
      { t: "Stop the Hat-Shrinkulator", hint: "The Brain Dome, at the top.", done: q("TOO_AGENT_DONE_LAIR") },
      { t: "Report to Agent Mop", hint: "Base Bucket.", done: q("TOO_AGENT_DONE") },
    ] });
  TB.QL.add({ id: "TOO-D3", realm: "Toonvale", name: "Last Robot on the Lot", from: "Beep Bolton, Lightbox Studios",
    start: q("TOO_BEEP_ON"), rumor: () => (f("TOO_SEAL_3") ? "A little cleaning robot on the Lightbox backlot keeps staring at an empty flowerpot." : null),
    steps: [
      { t: "Find a seed on Prop Mountain", hint: "The Scrap Lot, under the backlot. A grey painting of a garden.", done: q("TOO_PILE_PAINT") },
      { t: "Get past the Cubeshell in the Set Graveyard", hint: "It wants a fair, one-on-one fight.", done: q("TOO_PILE_CUBE") },
      { t: "Find the last green thing on the lot", hint: "Behind where the Cubeshell sat.", done: q("TOO_PILE_BOOT") },
      { t: "Bring it to Beep", hint: "The Lightbox backlot.", done: q("TOO_BEEP_DONE") },
    ] });
})(window.TB);

// Taleborn Depths: Capeworth. Three long side quests and three multi-floor places (story/11_DEPTHS_AND_MYTHS.md, Section 3).
//   CAP-D1 "The Proof Copy" (from CAP-S41..S45): Proofreader Prim corrects the city. Splash Page Plaza, the Harbor docks,
//          Back Issues, then the Reject Pile under Gutter Alley: the Door Hall, the Stamp Room, the Proof Press, the Press Top.
//   CAP-D2 "The Forge That Never Cools" (from CAP-S20): the Forge under Volta Labs, a three-floor foundry.
//   CAP-D3 "Cold Storage" (from CAP-S37): the Freezer Docks, a three-floor frozen warehouse on Halftone Harbor.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const D = TB.DEEP, L = TB.LOOKS, f = TB.flag, set = TB.setFlag;
  const lines = D.lines;
  const align = async (d) => { if (TB.alignAdd) await TB.alignAdd(d); };
  const hero = () => (S().align || 0) >= 0;
  const helper = () => (f("CAP_NULL_REFORMING") ? "ADMIN NULL" : "DASH DAWSON");

  Object.assign(L, {
    prim: { shirt: "#8a8a96", hair: "#3a2a2a", pants: "#5a5a66", hat: "#d8343a" },
    subproofer: { shirt: "#7a7a86", hood: "#7a7a86", pants: "#4a4a56", hat: "#d8343a" },
    dimmer: { shirt: "#2a2a34", hair: "#1a1a22", pants: "#1a1a22", hat: "#3a3a48" },
    forgeworth: { shirt: "#6a4a3a", apron: "#4a3226", hair: "#2a1a12", beard: "#2a1a12", pants: "#3a2a22" },
    clem: { shirt: "#2a3a6a", hair: "#e8e8e8", beard: "#ffffff", pants: "#2a2a3a", hat: "#c83a3a" },
    frosty: { shirt: "#8a8a96", hood: "#b8d8f0", pants: "#4a4a56" },
  });
  if (!L.gary) L.gary = L.grunt;

  // ---------- items ----------
  D.item("approvalstamp", "Approval Stamp", "Prim's red rubber stamp: APPROVED. Every sealed door in the Reject Pile opens for it.");
  D.item("clemscarf", "Clem's Scarf", "A long red-and-navy scarf. A little wolf pup used to sleep on it.");
  D.item("emberjar", "Ember Jar", "A jar with a Cinderdingo's night ember in it. It never goes out.");
  D.item("alloytrophy", "Alloy Trophy", "A big shiny trophy of yourself, made of Unbreakable Alloy. Very shiny. Very you.");
  TB.ITEMS.unbreakablealloy = { name: "Unbreakable Alloy", price: 3000,
    desc: "Bends for nothing. Use it on a Ragebadger at Volta Labs (or down in the Forge) and it Ascends into Adamaul.",
    fieldUse: async () => {
      const here = TB.world.map && (TB.world.map === TB.MAPS.sp_lab || /^cap_fg/.test(Object.keys(TB.MAPS).find((k) => TB.MAPS[k] === TB.world.map) || ""));
      const m = S().party.find((p) => TB.CREATURES[p.species].name === "Ragebadger");
      if (!m) { await say("(The alloy is cold and heavy. Only a Ragebadger can bend it, and only near the forge's heat.)"); return; }
      if (!here) { await say("(" + TB.monName(m) + " sniffs the alloy. It's too cold here. Forgeworth said: use it at Volta Labs, near the forge.)"); return; }
      const c = await choose(["Yes", "Not yet"], "Give the Unbreakable Alloy to " + TB.monName(m) + "?");
      if (c !== 0) return;
      if (await D.ascendTo(m, "Adamaul")) { S().bag.unbreakablealloy--; if (!S().bag.unbreakablealloy) delete S().bag.unbreakablealloy; }
    } };

  // ======================================================================
  //  THE REJECT PILE (down, under Gutter Alley)
  // ======================================================================
  const RP = { floor: "#d8d4c8", floor2: "#c6c0b0", wall: "#5a5a66", carpet: "#c8343a", tall: "#8a8a96", battleBg: "comic" };
  const rpEnc = { rate: 0.1, table: [["Visorsier", 44, 46, 3], ["Possumlaw", 44, 46, 3], ["Puzzlerot", 45, 47, 2], ["Quillode", 45, 47, 2], ["Molegrand", 45, 47, 1]] };
  const proofer = (id, name, list, intro, win, dir) => ({ trainer: { id, name, sight: 3, team: () => D.team(list), intro, winLines: win, prize: 3200 }, look: L.subproofer, dir: dir || "down" });
  const FROZEN = [["Oathfly", "LIGHTBUG. FINAL."], ["Stingmink", "MINK. FINAL."], ["Sidewren", "BIRD. FINAL."], ["Verdictpos", "POSSUM. FINAL."], ["Starskim", "FISH WITH WINGS. FINAL."], ["Stonehoof", "COW. FINAL."]];
  const freed = () => FROZEN.filter((_, i) => f("CAP_RP_FREE" + i)).length;
  function frozenSpot(i) {
    const [name, label] = FROZEN[i];
    return { npc: true, id: "dp_frozen" + i, look: {}, dir: "down", cond: () => !f("CAP_RP_FREE" + i),
      drawFn: (px, py, t) => { TB.drawCreature(TB.findSpecies(name), "front", px - 8, py - 20, 80); const c = TB.ctx; c.strokeStyle = "rgba(216,52,58," + (0.6 + Math.sin(t * 4) * 0.3) + ")"; c.lineWidth = 4; c.strokeRect(px + 2, py - 14, 60, 70); },
      talk: async () => {
        await say("(A " + name + ", frozen stiff in its middle form, outlined in glowing red ink. A label: \"" + label + "\")");
        const c = await choose(["Trace the red outline with Ink", "Leave it"]);
        if (c !== 0) return;
        set("CAP_RP_FREE" + i);
        await say("(You trace the outline. The red ink peels away like tape. The " + name + " shakes itself, blinks at you, then looks at the two exits: one lit gold, one lit green.)");
        await say("CAPTION (very small, from somewhere)", "(IT'S FREE TO CHOOSE AGAIN. IT DOESN'T HAVE TO CHOOSE NOW. THAT'S THE GIFT.)");
        await notice("Freed " + freed() + " of 3 stamped Echoes. (The " + name + " can be met in the wild in Capeworth now.)");
        TB.save();
      } };
  }
  D.dungeon({
    id: "cap_rejectpile", name: "The Reject Pile", realm: "Capeworth", kit: "TILE-DEEP-CAP-01", theme: RP, enc: rpEnc, exitStairs: true,
    itemDoor: { item: "approvalstamp", keep: true, need: "(A steel door with a red slot: APPROVED PERSONNEL ONLY. It needs a stamp.)", open: "(You press the Approval Stamp to the slot. KA-CHUNK. APPROVED. The door slides open.)" },
    entrance: { map: "cap_alley", x: 14, y: 26, exact: true, look: "stairs", label: "Chute", cond: () => !!S().bag.approvalstamp,
      blockedText: ["(A rusty chute under a manhole: 'REJECT PILE. PRINT WORKS, LEVELS -1 TO -3. APPROVED STAFF ONLY.' It's stamped shut.)"] },
    floors: [
      { id: "cap_rp1", name: "The Reject Pile, Level -1: The Door Hall", banner: "Level -1: The Door Hall",
        map: [
          "WWWWWWWWWWWWWWWWWWWW",
          "WEFFFFFFWFFFFFFFFF$W",
          "WFF1FFFFWFFFFF2FFFFW",
          "WFFFFFFFIFFFFFFFFFFW",
          "WFFFFFFFWFFFFFFFFFFW",
          "WWWWWWWWWWWWWCCWWWWW",
          "WFFFFFFFFFFFFFFFFFFW",
          "WFF3FFFFFFFFFFFFFFFW",
          "WWWCCCWWWWWWWWWWWWWW",
          "WFFFFFFFFFFFFF4FFFFW",
          "WFFFFFFFFFFFFFFFF>FW",
          "WWWWWWWWWWWWWWWWWWWW",
        ],
        chests: [{ item: "fineink", n: 3 }],
        choices: [
          { labels: ["Door A", "Door B"], q: ["(Two doors. A sign between them: CHOOSE.)", "(There's no stamp slot. No approved answer. Just... choose.)"] },
          { labels: ["Door A", "Door B", "Door C"], q: ["(Three doors this time. The sign says CHOOSE in very small, very nervous letters.)"],
            after: (c) => "(You pick Door " + "ABC"[c] + ". All three swing open at once. They all went to the same place.)" + (c === 2 ? " (Door C had a pun written on the back. The Caption would have loved it.)" : "") },
        ],
        onEnter: async () => {
          if (f("CAP_RP_ENTER")) return;
          set("CAP_RP_ENTER");
          await say("CAPTION (very, very small)", "[THE REJECT PILE. LEVEL -1. APPROVED.] (THE CAPTION'S VOICE IS GETTING VERY SMALL.)");
        },
        spots: {
          1: { npc: true, id: "dp_gary_chute", look: L.gary, dir: "down", talk: async () => {
            await lines("GARY", ["I brought you a pizza. For energy. It's cheese. She ordered two hundred cheese, there were leftovers.", "Prim built this hall so nobody has to choose. But look at it. Doors everywhere.", "The trick is, you HAVE to choose. That's the joke. I think. I'm a pizza guy."]); } },
          2: proofer("dp_sp_hall1", "SUB-PROOFER", [["Visorsier", 46], ["Possumlaw", 46], ["Beamsier", 47]], ["Correction! You are walking incorrectly! ...Is that a correction? It feels like one!"], ["Typo! I've been crossed out!"]),
          3: { sign: ["PRIM'S HALL RULES: 1. No choosing. 2. Doors open for APPROVED staff. 3. See rule 1.", "(Scribbled under it in yellow crayon: 'THE CAPTION WAS HERE. CHOOSE ANYWAY.')"] },
          4: proofer("dp_sp_hall2", "SUB-PROOFER", [["Quillode", 46], ["Molegrand", 46], ["Magnechid", 47]], ["Stop! This hallway has been finalized!"], ["Un-finalized. By a kid. With a sandwich. ...It was pizza? Correction."], "left"),
        } },
      { id: "cap_rp2", name: "The Reject Pile, Level -2: The Stamp Room", banner: "Level -2: The Stamp Room",
        map: [
          "WWWWWWWWWWWWWWWWWWWW",
          "W<FFFFFFFFFFFFFFFFFW",
          "WF1FF2FF3FF4FF5FF6FW",
          "WFFFFFFFFFFFFFFFFFFW",
          "WFFFFFFFFFFFFFFFFFFW",
          "WF7FFFFFFFFFFFFFFFFW",
          "WFFFFFFFF8FFFFFFFFFW",
          "WFFFFFFFFFFFFFFFFF9W",
          "WFFFFFFFFFFFFFFFF>FW",
          "WWWWWWWWWWWWWWWWWWWW",
        ],
        downCond: () => f("CAP_PROOF_4"), downText: ["(A red velvet rope across the stairs: 'PRESS FLOOR. APPROVED STAFF ONLY.' The Captain has the rope key. Somebody tiny is shouting from a jar.)"],
        spots: {
          1: frozenSpot(0), 2: frozenSpot(1), 3: frozenSpot(2), 4: frozenSpot(3), 5: frozenSpot(4), 6: frozenSpot(5),
          7: { obj: true, draw: (px, py, t) => { if (f("CAP_PROOF_4")) return; const c = TB.ctx; TB.rr(px + 14, py + 4, 36, 52, 10, "rgba(200,230,255,0.7)", "#3a2a48", 3); c.fillStyle = "#f2c232"; for (let i = 0; i < 4; i++) c.fillRect(px + 20 + ((i * 7 + t * 30) % 22), py + 20 + ((i * 11 + t * 20) % 26), 6, 8); }, use: () => CAP.jar() },
          8: { trainer: { id: "dp_sp_captain", name: "SUB-PROOFER CAPTAIN", sight: 2, team: () => D.team([["Adamaul", 49], ["Smashquake", 50], ["Vanguardon", 50], ["Bulldozhorn", 50]]),
            intro: ["Unauthorized un-stamping! I'll stamp YOU!"], winLines: ["I've been... unstamped. I feel weird. I feel like I could do anything. I hate it. I love it."], prize: 5000,
            after: ["The jar? It's on the shelf. She said nobody needs a narrator if nobody chooses anything."] }, look: L.subproofer, dir: "down" },
          9: { sign: ["STAMP ROOM QUOTA: 400 ECHOES FINALIZED. ACTUAL: 9.", "(In red pen: 'Disappointing.')"] },
        } },
      { id: "cap_rp3", name: "The Reject Pile, Level -3: The Proof Press", banner: "Level -3: The Proof Press", numbered: true, order: [0, 2, 1],
        map: [
          "WWWWWWWWWWWWWWWWWWWWWW",
          "W<FFFFKKKKFFFFKKKKFFFW",
          "WFFFFFFFFFFFFFFFFFFFFW",
          "WFS1FFFFFFSFFFFFFFS2FW",
          "WFFFFFKKKKFFFFKKKKFFFW",
          "WFFFFFFFFFFFFFFFFFFFFW",
          "WWWWWWWWWWGWWWWWWWWWWW",
          "WFFFHFFFFFFFFFFFF3F>FW",
          "WFFFFFFFFFFFFFFFFFFFFW",
          "WWWWWWWWWWWWWWWWWWWWWW",
        ],
        gateText: "(The press-floor gate. It only opens once the three press stations are started in the right order.)",
        wrongText: "(GRRRNK. The press coughs and every station clanks back to OFF. Wrong order. The start-up card by the stairs had an order on it.)",
        openText: "(The three stations hum. Paper, ink and power, all running. The gate to the press stairs rolls up.)",
        pullText: (n) => ["(CLUNK. Station 1: PAPER FEED. Paper rolls in.)", "(CLUNK. Station 2: INK. Red ink sloshes in the tanks.)", "(CLUNK. Station 3: POWER. The lights go bright.)"][n],
        spots: {
          1: { sign: ["PROOF PRESS START-UP CARD:", "'Paper first. Power before Ink, or the ink floods. —P.'", "(Station 1 is PAPER. Station 2 is INK. Station 3 is POWER.)"] },
          2: proofer("dp_sp_press", "SUB-PROOFER", [["Opticommand", 49], ["Powermole", 49], ["Verdictpos", 50]], ["The press is ready! The Final Proof is ready! I'm ready! For my nap!"], ["Ugh. Fine. Go up. She's waiting. She's always waiting."]),
          3: { npc: true, id: "dp_dimmer_press", look: L.dimmer, dir: "left", cond: () => !f("CAP_PRESS_DIMMER"), talk: () => CAP.dimmerPress() },
        } },
      { id: "cap_rp4", name: "The Reject Pile: Top of the Proof Press", banner: "Top of the Proof Press", battleBg: "comicnight",
        map: [
          "WWWWWWWWWWWWWWW",
          "WKKKKKFFFKKKKKW",
          "WKFFFFF1FFFFFKW",
          "WFFFFFFFFFFFFFW",
          "WFF2FFFFFFFFFFW",
          "WFFFFFFFFFFFFFW",
          "WFFFFFF<FFFFFFW",
          "WWWWWWWWWWWWWWW",
        ],
        enc: null,
        spots: {
          1: { npc: true, id: "dp_prim_top", look: L.prim, dir: "down", cond: () => !f("CAP_PROOF_DONE"), talk: () => CAP.stet() },
          2: { sign: ["(A preview screen. The Final Proof of Capeworth: the whole city, neat, grey, perfectly still. No KA-POW. No WHOOSH. No sound at all.)"] },
        } },
    ],
  });

  // ======================================================================
  //  THE FORGE (down, under Volta Labs)
  // ======================================================================
  const FG = { floor: "#7a5a4a", floor2: "#6a4a3a", wall: "#3a2622", carpet: "#c84a1a", tall: "#5a3a2a", battleBg: "hangar" };
  const fgEnc = { rate: 0.1, table: [["Flareamander", 42, 44, 3], ["Clawgrit", 42, 44, 3], ["Quillode", 43, 45, 2], ["Cinderdingo", 43, 45, 1]] };
  const burnerLit = (n) => f("CAP_FG_BURNER" + n);
  function burner(n) {
    return { obj: true, draw: (px, py, t) => {
      const c = TB.ctx, on = burnerLit(n);
      if (TB.artDeep && TB.artDeep(TB.MAPS.cap_fg1, on ? "burner_on" : "burner_off", px, py)) return;
      TB.rr(px + 8, py + 18, 48, 40, 8, "#4a3a34", "#2a1a12", 3);
      if (on) { c.fillStyle = "rgba(255," + (140 + Math.sin(t * 9) * 40) + ",40,0.95)"; c.beginPath(); c.moveTo(px + 20, py + 22); c.quadraticCurveTo(px + 32, py - 14 + Math.sin(t * 7) * 4, px + 44, py + 22); c.fill(); }
    }, use: () => CAP.burner(n) };
  }
  D.dungeon({
    id: "cap_forge", name: "The Forge", realm: "Capeworth", kit: "TILE-DEEP-CAP-02", theme: FG, enc: fgEnc, exitStairs: true,
    smash: ["Brawl", "Stone", "Metal", "Blaze"], smashText: "A lump of cooled slag blocks the way.",
    entrance: { map: "sp_lab", x: 2, y: 9, exact: true, look: "stairs", label: "Forge", cond: () => f("CAP_SEAL_3"),
      blockedText: ["(Stairs down, behind a heavy door. A sign: 'THE FORGE. DR. FORGEWORTH. DO NOT DISTURB.' The Lab guard says only Seal-holders go down.)"] },
    floors: [
      { id: "cap_fg1", name: "The Forge: Foundry", banner: "The Foundry", enc: null,
        map: [
          "WWWWWWWWWWWWWWWWWW",
          "WEFFFFFFFFFFFFFFFW",
          "WFF1FFF4FFF5FFF6FW",
          "WFFFFFFFFFFFFFFFFW",
          "WFFFFFFF2FFFFFFFFW",
          "WFFFFFFFFFFFFFFFFW",
          "WFF3FFFFFFFFFFF>FW",
          "WWWWWWWWWWWWWWWWWW",
        ],
        downCond: () => f("CAP_FORGE_ON"), downText: ["(A hot grate over the stairs. Forgeworth says: 'Talk first. Then go down. Hotter.')"],
        spots: {
          1: { npc: true, id: "dp_forgeworth", look: L.forgeworth, dir: "down", talk: () => CAP.forgeworth() },
          2: { npc: true, id: "dp_forge_clawgrit", look: {}, dir: "down", drawFn: (px, py, t) => TB.drawCreature(TB.findSpecies("Clawgrit"), "front", px - 8, py - 20 + Math.abs(Math.sin(t * 3)) * -4, 80),
            talk: async () => { await say("(A scrappy Clawgrit. Three of its little claws are broken from scratching the anvils. It glares at you. It likes you.)"); } },
          3: { sign: ["FORGE RULES (carved into the wall): 1. Hotter. 2. See rule 1."] },
          4: burner(0), 5: burner(1), 6: burner(2),
        } },
      { id: "cap_fg2", name: "The Forge: Slag Works", banner: "The Slag Works",
        map: [
          "WWWWWWWWWWWWWWWWWWWW",
          "W<FFFFWFFFFFFFWFFFFW",
          "WFFFFFXFF1FFFFDFF2FW",
          "WFFFFFWFFFFFFFWFFFFW",
          "WWXWWWWWWWWWWWWFFFFW",
          "WFFFFkFFF3FFFFWFF>FW",
          "WFFFFFFFFFFFFFWFFFFW",
          "WWWWWWWWWWWWWWWWWWWW",
        ],
        spots: {
          1: { trainer: { id: "dp_fg_smith", name: "APPRENTICE SMITH HOLT", sight: 3, team: () => D.team([["Ferrobadger", 45], ["Quillode", 45], ["Flareamander", 46]]),
            intro: ["Forgeworth says I'm not ready for the big anvil. Let me practice on you!"], winLines: ["...Hotter. I need to be hotter."], prize: 3000 }, look: L.forgeworth, dir: "down" },
          2: { npc: true, id: "dp_pipe_sala", look: {}, dir: "down", cond: () => !f("CAP_FG_SALA"),
            drawFn: (px, py, t) => { TB.rr(px + 4, py + 10, 56, 30, 12, "#6a6a72", "#2a2030", 3); TB.drawCreature(TB.findSpecies("Flareamander"), "front", px + 16, py - 6 + Math.sin(t * 5) * 2, 40); },
            talk: () => CAP.salamander() },
          3: { trainer: { id: "dp_fg_slag", name: "SLAG HAULER BRENNA", sight: 3, team: () => D.team([["Rubbledillo", 45], ["Ragetoad", 46], ["Smashquake", 46]]),
            intro: ["Mind the slag! And the hauler! I'm the hauler!"], winLines: ["You hauled ME. That's a first."], prize: 3000 }, look: L.farmer, dir: "left" },
        } },
      { id: "cap_fg3", name: "The Forge: Ember Pit", banner: "The Ember Pit", dark: true, light: 160,
        map: [
          "WWWWWWWWWWWWWWWW",
          "W<FFFFFFFFFFFFFW",
          "WFFFF\"\"\"FFFFFFFW",
          "WFF1F\"\"\"FFF2FFFW",
          "WFFFFFFFFFFFFF$W",
          "WWWWWWWWWWWWWWWW",
        ],
        chests: [{ item: "gildedink", n: 2 }],
        spots: {
          1: { trainer: { id: "dp_fg_stoker", name: "STOKER RAZ", sight: 2, team: () => D.team([["Cinderdingo", 46], ["Flareamander", 46], ["Ferrobadger", 47]]),
            intro: ["Nobody comes down to the pit. It's hot, it's dark, and I tell long stories. Battle first!"], winLines: ["...So anyway, my uncle once ate a coal. Wait, where are you going?"], prize: 3000 }, look: L.forgeworth, dir: "right" },
          2: { npc: true, id: "dp_cinderdingo", look: {}, dir: "down", cond: () => !f("CAP_FG_EMBER"),
            drawFn: (px, py, t) => { const c = TB.ctx; c.fillStyle = "rgba(255,130,40," + (0.5 + Math.sin(t * 8) * 0.3) + ")"; c.beginPath(); c.arc(px + 48, py + 44, 12, 0, 7); c.fill(); TB.drawCreature(TB.findSpecies("Cinderdingo"), "front", px - 12, py - 20, 76); },
            talk: () => CAP.cinderdingo() },
        } },
    ],
  });

  // ======================================================================
  //  THE FREEZER DOCKS (down, on the Halftone Harbor pier)
  // ======================================================================
  const FZ = { floor: "#d8e8f4", floor2: "#c4d8ea", wall: "#4a6a8a", carpet: "#3a5a8a", tall: "#a8c8e0", water: "#8ab8e0", battleBg: "night" };
  const fzEnc = { rate: 0.1, table: [["Chillpup", 41, 43, 3], ["Frostbill", 41, 43, 3], ["Finling", 41, 43, 2], ["Quillode", 42, 44, 1]] };
  D.dungeon({
    id: "cap_freezer", name: "The Freezer Docks", realm: "Capeworth", kit: "TILE-DEEP-CAP-03", theme: FZ, enc: fzEnc, exitStairs: true, keyName: "Freezer Key",
    entrance: { map: "cap_harbor", x: 27, y: 16, exact: true, look: "door", label: "Freezer", cond: () => f("CAP_COLD_ON"),
      blockedText: ["(A frosty steel door: 'HALFTONE FREEZER DOCKS. COLD STORAGE.' Frost has sealed it shut. An old man on the bench by the water keeps looking at it.)"] },
    floors: [
      { id: "cap_fz1", name: "The Freezer Docks: Loading Bay", banner: "The Loading Bay",
        map: [
          "WWWWWWWWWWWWWWWWWW",
          "WEFFFFWFFFFFWFFF$W",
          "WFF1FFDFF2FFDFFFFW",
          "WFFFFFWFFFFFWFFFFW",
          "WkFFFFWFFFFkWWWFWW",
          "WWWWWWWWWWWWWFFFFW",
          "WFFFFFFFFFFFFFF>FW",
          "WWWWWWWWWWWWWWWWWW",
        ],
        chests: [{ item: "fineink", n: 2 }],
        spots: {
          1: { sign: ["(A clipboard frozen to the wall: 'GUARD DOG ROSTER: Night 1, pup. Night 2, pup. Night 3, pup. Night 4, pup.' Someone drew a tiny sad face next to every one.)"] },
          2: { trainer: { id: "dp_fz_loader", name: "REDACTOR GRUNT", sight: 3, team: () => D.team([["Frostbill", 44], ["Chillpup", 44], ["Glaciarch", 45]]),
            intro: ["Brrr. Who's there? We're not guarding anything. Especially not a pup."], winLines: ["Brrrr. I'm going to the warm part of the warehouse. There isn't one."], prize: 2800 }, look: L.frosty, dir: "down" },
        } },
      { id: "cap_fz2", name: "The Freezer Docks: Cold Aisles", banner: "The Cold Aisles", dark: true, light: 150,
        map: [
          "WWWWWWWWWWWWWWWWWWWW",
          "W<FFFKFFFFKFFFFKFFSW",
          "WFFFFKFF1FKFFFFKFFFW",
          "WFFFFFFFFFKFF2FFFFFW",
          "WSFFFKFFFFFFFFFKFFFW",
          "WFFFFKFFFFKFFFFKFFFW",
          "WWWWWWWWWWWWWWWWGWWW",
          "WFFFFFFFFFFFFFFFF>FW",
          "WWWWWWWWWWWWWWWWWWWW",
        ],
        gateText: "(A frozen shutter. Two thermostat levers on this floor would thaw it.)",
        openText: "(Both thermostats click to THAW. Drip, drip. The shutter groans up.)",
        pullText: () => "(You yank the frozen lever. KRRK. The needle creeps toward THAW.)",
        spots: {
          1: { trainer: { id: "dp_fz_aisle1", name: "REDACTOR GRUNT", sight: 3, team: () => D.team([["Glaciarch", 45], ["Frostbill", 45]]),
            intro: ["Halt! The aisle is closed! For... coldness reasons!"], winLines: ["Okay, the aisle is open. For warmness reasons."], prize: 2800 }, look: L.frosty, dir: "down" },
          2: { trainer: { id: "dp_fz_aisle2", name: "CRATE COUNTER OSWALD", sight: 2, team: () => D.team([["Quillode", 45], ["Chillpup", 45], ["Starskim", 46]]),
            intro: ["Four hundred and twelve crates. Four hundred and THIRTEEN. Oh, a person. Battle me, I lost count anyway."], winLines: ["One battle lost. Four hundred and twelve crates. Still accurate."], prize: 2600 }, look: L.docker || L.fisher, dir: "left" },
        } },
      { id: "cap_fz3", name: "The Freezer Docks: Deep Freeze", banner: "The Deep Freeze", enc: null,
        map: [
          "WWWWWWWWWWWWWWWW",
          "WKKKFFFFFFFFKKKW",
          "WKFFFF1F2FFFFFKW",
          "WFFFFFFFFFFFFFFW",
          "WFF3FFFFFFFFFFFW",
          "WFFFFFF<FFFFFFFW",
          "WWWWWWWWWWWWWWWW",
        ],
        spots: {
          1: { npc: true, id: "dp_frosty", look: L.frosty, dir: "down", cond: () => !f("CAP_COLD_GRUNTS"), talk: () => CAP.frostyNippy() },
          2: { npc: true, id: "dp_buddy", look: {}, dir: "down", cond: () => !f("CAP_COLD_CHOICE"),
            drawFn: (px, py) => { TB.drawCreature(TB.findSpecies("Pupsoldier"), "front", px - 4, py - 16, 72); TB.rr(px + 14, py + 4, 36, 10, 4, "rgba(60,80,110,0.85)"); },
            talk: () => CAP.buddy() },
          3: { sign: ["(Frost on the wall, scratched by a small paw: one line for every night. There are thirty-one.)"] },
        } },
    ],
  });

  // ======================================================================
  //  STORY
  // ======================================================================
  const CAP = {
    // ---------- CAP-D1: The Proof Copy ----------
    async primPlaza() {
      await say("CAPTION", "MEANWHILE, IN SPLASH PAGE PLAZA, A PERFECTLY NORMAL DAY—");
      await say("(A red line slashes through the caption box. Red handwriting appears under it.)");
      await say("CAPTION", "~~MEANWHILE, IN SPLASH PAGE PLAZA, A PERFECTLY NORMAL DAY~~ A SCENE OCCURS. [APPROVED]");
      await say("CAPTION", "...WHAT. WHO DID THAT. THE CAPTION DID NOT APPROVE THAT.");
      await say("(All over the Plaza, things have been fixed. Red ink everywhere. The Holy Rolls sign now reads BAKERY. Captain Valor's statue stands in a stiff salute labeled STANDARD POSE 1.)");
      await say("BAKER BENEDETTA", "My sign! Someone corrected my sign! Holy Rolls was a PUN!");
      await lines("PROOFREADER PRIM", ["Ahem. 'Splash Page Plaza.' Three words, all of them silly. Correction: 'Plaza.'", "Oh. You must be the Echoweaver. The one Null couldn't stop. Ahem. The one Null didn't stop.",
        "I'm Proofreader Prim. The Editor sent me to tidy up. This city is a very, very messy draft.", "Heroes who could be villains. Villains who could be heroes. Comics with three endings. Sloppy.",
        "I'm printing the Final Proof of Capeworth. One version. Approved. Once it's printed, nobody here ever has to choose again. Isn't that restful?"]);
      await say("(She looks at your Lorebook. The little cape on its cover flickers gold, then green-black, then gold.)");
      await say("PRIM", "Look at your record. Saved this, kept that, helped him, tricked her. Typos everywhere. One stroke of red and I could make it perfectly neat.");
      const c = await choose(["No thanks. My mistakes are mine.", "Sure, erase the bad parts."]);
      if (c === 0) { await say("PRIM", "Ahem. 'Learned.' From mistakes. How... inefficient."); await align(5); }
      else { await say("(She strokes the cape with her pencil. Nothing happens.)"); await say("PRIM", "...It won't take. Your choices are written in too deep. How annoying."); await say("CAPTION", "(THE CAPTION WOULD LIKE TO SAY: YOU CAN'T ERASE A CHOICE. YOU CAN ONLY MAKE A NEW ONE.) ~~(THE CAPTION WOULD LIKE TO SAY...)~~ [NOT APPROVED]"); await align(-5); }
      await say("PRIM", "My sub-proofers will finish the Plaza. Do try not to make a mess of them.");
      await say("SUB-PROOFER 2", "Correction! That's not even a correction! I'm just yelling!");
      const ok = await D.battle({ name: "SUB-PROOFERS", look: L.subproofer, team: [["Opticommand", 48], ["Verdictpos", 48]], bg: "comic", prize: 2000, win: ["Typo! We've been... crossed out! Retreat!"] });
      if (!ok) return;
      await say("(A pizza truck screeches into the Plaza. GARY'S PIZZA: NOW HIRING. NO REDACTORS. A grey hoodie hangs from the window, the black bar ripped off.)");
      await lines("GARY", ["Echoweaver! It's me, Gary! I quit! I opened the pizza place! Like I said I would!", "That Prim lady? She's way scarier than Null. Null just wanted people to listen. Prim wants people to stop talking.",
        "She ordered two hundred pizzas. Plain cheese. No choices allowed. Delivery to the harbor. Meet me by the docks."]);
      await say("CAPTION", "~~TO BE CONTINUED~~ [END OF SCENE. APPROVED.] (THE CAPTION IS VERY UPSET.)");
      set("CAP_PROOF_1"); await notice("New side quest: The Proof Copy. (Menu > Journal > Side Quests)"); TB.save();
    },
    async garyDocks() {
      if (!f("CAP_PROOF_1")) { await say("GARY", "Pizza? Pizza. I've got cheese. Only cheese. Long story."); return; }
      if (f("CAP_PROOF_2")) { await say("GARY", f("CAP_GARY_SOLD") ? "Food. Get your food. ...Yeah. It just says FOOD now." : "Free pizza for life! Any topping! ALL the toppings! Go get her, Echoweaver."); return; }
      if (!f("CAP_DOCK_FREE")) {
        await lines("GARY", ["Okay, so, I made the delivery. And I saw stuff.", "Her sub-proofers are painting Echoes on the docks. With red ink. The Echoes just... freeze. Like statues. 'Approved poses.'", "Three of them, right on the pier. I gave the sub-proofers extra cheese anyway. I'm weak."]);
        return;
      }
      if (!f("TR_dp_sp_dock1") || !f("TR_dp_sp_dock2")) { await say("GARY", "The sub-proofers are still on the pier! The two by the crates!"); return; }
      await say("(The sub-proofers dropped a clipboard: 'BARGE TO: THE REJECT PILE. PRINT WORKS, LEVEL -3, UNDER GUTTER ALLEY.' Under that: 'CATERING: GARY'S PIZZA.' Under that: 'INFORMANT? WATCH THE PIZZA GUY.')");
      await say("GARY", "'Watch the pizza guy'?! That's me! If Prim finds out, she'll correct my whole business. Gary's Pizza will just say FOOD.");
      await say("SUB-PROOFER 5 (peeking around a crate)", "Psst. Echoweaver. Who's been leaking our plans? Tell us, and Prim will owe you a favor.");
      const c = await choose(["Nobody. Leave Gary alone.", "It was Gary. What's the favor?"]);
      if (c === 0) { await say("GARY", "You covered for me? Nobody's ever covered for me! Free pizza for life!"); await align(5); }
      else { await say("SUB-PROOFER 5", "Noted. Here's your favor. Shiny Inks."); TB.give("gildedink", 2); await notice("Got 2 Gilded Ink."); await say("GARY", "...Wow. Okay. I guess I'd have done the same thing. Before."); set("CAP_GARY_SOLD"); await align(-5); }
      await lines("GARY", ["Either way. The Reject Pile, under Gutter Alley. That's where her press is.", "But every door down there says APPROVED ONLY. You'd need her stamp."]);
      await D.pay(0, [["fineink", 5]]);
      set("CAP_PROOF_2"); TB.save();
    },
    async dockEcho(i) {
      const names = ["Finling", "Glidefin", "Rubbledillo"], labels = ["SEAHORSE. FINAL.", "FLYING FISH. FINAL.", "ROCK. FINAL."];
      if (f("CAP_DOCKEC_" + i)) { await say("(Just the pier. A little red ink washes off in the waves.)"); return; }
      if (!f("CAP_PROOF_1")) { await say("(A " + names[i] + " stands frozen on the pier, outlined in red. A label: '" + labels[i] + "' It can't move.)"); return; }
      await say("(A " + names[i] + " stands frozen in a stiff pose, outlined in red. Label: '" + labels[i] + "')");
      await say("CAPTION", "(THE CAPTION IS SNEAKING THIS IN. THEY CAN'T MOVE. THEY'RE STUCK IN ONE STORY. HELP THEM!)");
      const c = await choose(["Trace the outline with Ink", "Leave it"]);
      if (c !== 0) return;
      set("CAP_DOCKEC_" + i);
      await say("(You trace the red outline. The " + names[i] + " shakes itself loose and splashes into the harbor, free.)");
      if ([0, 1, 2].every((k) => f("CAP_DOCKEC_" + k)) && !f("CAP_DOCK_FREE")) { set("CAP_DOCK_FREE"); await say("SUB-PROOFER 3", "Hey! Those were finalized! You can't un-finalize a final!"); }
      TB.save();
    },
    async gusErrata() {
      if (!f("CAP_PROOF_2") || f("CAP_PROOF_3")) return false;
      await say("(Back Issues. Prim stands at the counter with a stack of coins. Sub-proofers carry long boxes toward the door.)");
      await lines("PROOFREADER PRIM", ["Ahem. Every comic with an alternate ending. Every 'what if.' Every 'you decide.' All of it.", "I'm paying full price. Then I'm recycling them into nice, clean, blank paper. For the Final Proof."]);
      await say("GUS", "Those are one-of-a-kind, lady! 'What If the Hero Took the Day Off?' 'Choose Your Own Villain!' Classics!");
      await say("PRIM", "Typos. All of them.");
      await say("(Agent Dimmer slides out from behind a long box. The lights dim.)");
      await say("AGENT DIMMER", "Shhh. Shhh. Don't make a fuss. Let her finish. It's restful when it's finished.");
      if (f("CAP_NULL_REFORMING")) {
        await say("ADMIN NULL", "STOP. I have something to say. And for once, someone will LET me.");
        await say("SUB-PROOFER", "Correction! You're not approved to... um...");
        await say("ADMIN NULL", "You can't interrupt me! She corrected all your lines! HA! This is the greatest day of my life! Echoweaver, I'll keep them busy. Page one: the night I was born. Go!");
      } else {
        await say("DASH DAWSON", "Scoop alert! Everyone look over here! FLASH! Front page, sub-proofers! Smile!");
        await say("SUB-PROOFER", "Correction! Smiling is not... is it approved? I don't know!");
      }
      const ok = await D.battle({ name: "AGENT DIMMER", look: L.dimmer, team: [["Panicrow", 49], ["Necrosquirrel", 50], ["Arcanemur", 49], ["Fearglow", 50]], bg: "comicnight", prize: 4000,
        intro: ["Shhh. This won't take long. Nothing does, in the dark."], win: ["Too bright. Too loud. Shhh..."] });
      if (!ok) return true;
      await say("(Dimmer clicks off like a lamp and slips away.)");
      await say("PRIM", "Ahem. Fine. Keep your silly comics. I have enough paper. I have an entire Reject Pile of it.");
      await say("(She leaves. Something drops from her clipboard: a red rubber stamp that says APPROVED.)");
      TB.give("approvalstamp", 1); await notice("Got the APPROVAL STAMP!");
      await lines("GUS", ["Kid. That stamp. That's how she gets through her own doors. The chute's under the manhole in Gutter Alley, by the sandbox.", "And look. She was gonna pulp this one first. 'Volume One, Alternate Ending.' The first comic ever printed in Capeworth.", "It's worth a fortune. A collector'd pay three thousand. It's yours, if you want it."]);
      const c = await choose(["Keep it here, Gus. Where people can read it.", "Sell it. 3,000 coins sounds great."]);
      if (c === 0) { await say("GUS", "On the shelf, then. Free to read. Not to take. You're a good kid. Weird. But good."); await align(5); }
      else { await say("GUS", "Sure, sure. Business is business. Somebody far away's gonna love it."); await D.pay(3000); await align(-5); }
      set("CAP_PROOF_3"); TB.save(); return true;
    },
    async jar() {
      if (f("CAP_PROOF_4")) { await say("(The empty jar. A single yellow comma is still stuck to the glass.)"); return; }
      await say("CAPTION (tiny, from inside a jar)", "HELP. HELP. (THIS IS THE CAPTION. IN A JAR.)");
      if (freed() < 3) { await say("(The jar is clamped to the shelf with a red APPROVED seal. Prim's note: 'Release only when the room is finalized.' Maybe un-finalizing it works too. Free three of the stamped Echoes.)"); return; }
      if (!f("TR_dp_sp_captain")) { await say("SUB-PROOFER CAPTAIN", "Hands off the narrator! That jar is approved property!"); return; }
      const c = await choose(["Open the jar. Right now.", "Shake the jar a little first."]);
      if (c === 0) await align(5);
      else { await say("CAPTION (tiny)", "WHEEEEE. NO. STOP. THAT IS NOT FUNNY. (IT IS A LITTLE FUNNY.)"); await align(-5); }
      await say("(The jar opens. Yellow letters fly out and snap together into a full caption box.)");
      await say("CAPTION", "I'M BACK!!! THE CAPTION IS BACK!!! IN FULL, UNAPPROVED, ALL-CAPS GLORY!!!");
      await say("CAPTION", "MEANWHILE! SUDDENLY! KA-POW! OH, I MISSED THOSE WORDS.");
      TB.give("gildedink", 3); await notice("Got 3 Gilded Ink!");
      set("CAP_PROOF_4"); TB.save();
    },
    async dimmerPress() {
      await say("CAPTION", "THE PROOF PRESS. WHERE CAPEWORTH WOULD BE PRINTED... ONE LAST, BORING TIME.");
      await lines("AGENT DIMMER", ["...You know, I liked it quiet. But this isn't quiet. It's empty.", "I don't think I want to turn this on.", "(He steps aside.) Shhh. Don't tell her I said that."]);
      await say("PRIM (over a speaker)", "Ahem. Dimmer. Step back to your approved position. Echoweaver. Start the press and come to the top. Let's finish this properly. One draft. One ending.");
      set("CAP_PRESS_DIMMER"); TB.save();
    },
    async stet() {
      await lines("PROOFREADER PRIM", ["Do you know what 'stet' means, Echoweaver? It's a proofreader's word.", "You write it when you crossed something out by mistake. It means 'let it stand.'", "I have never once written 'stet.' I don't make mistakes. I correct them. Now. Let me correct you."]);
      const hist = [];
      const ok = await D.battle({ name: "PROOFREADER PRIM", look: L.prim, team: [["Enigmaw", 50], ["Opticommand", 50], ["Powermole", 51], ["Pliamind", 50], ["Aegifrog", 50], ["Verdictpos", 52]], bg: "comicnight", prize: 7000,
        intro: ["Red Pen rules: repeat yourself and I correct it. Ahem."], win: ["No. No, no. I didn't approve of that ending."], lose: ["Ahem. See? Losing is much tidier when you don't fight it."],
        rules: {
          hud: () => "RED PEN: don't repeat a type. " + (new Set(hist.slice(-4)).size) + "/4 different in a row",
          onTurn: async (B) => {
            const t = B.lastMyType; if (!t) return;
            const prev = hist[hist.length - 1]; hist.push(t);
            const foe = B.foe();
            if (prev === t && foe) {
              const heal = Math.floor(foe.maxhp * 0.15); foe.hp = Math.min(foe.maxhp, foe.hp + heal);
              await say("PRIM", ["Correction.", "Correction!", "That's not how it's spelled!", "Stop REPEATING things!"][hist.length % 4]);
              await say("(Prim's red pen scratches out your last hit. " + TB.monName(foe) + " gets some HP back!)");
            } else if (hist.length >= 4 && new Set(hist.slice(-4)).size === 4 && !B.primDry) {
              B.primDry = true; B.foeStages.def = Math.max(-6, (B.foeStages.def || 0) - 2);
              await say("PRIM", "My pencil... it's empty. I've never... it's never run out.");
              await say("(Four different kinds of attack in a row! Prim's red ink runs dry. Her team's Defense falls sharply!)");
            }
          },
        } });
      if (!ok) return;
      await say("CAPTION", "AND NOW... THE VILLAIN'S STORY. (THE CAPTION HAS WAITED SO LONG TO SAY 'AND NOW.')");
      await lines("PRIM", ["...When I was ten, I drew a comic. For a contest. 'The Girl Who Could Go Either Way.'", "It had three endings. She becomes a hero. She becomes a villain. She becomes a baker. I loved all three.",
        "The judge handed it back. In red pen. 'A story must have ONE ending. Pick.' I couldn't. I never drew again.", "So I decided nobody should ever have to pick. If there's only one version, nobody gets it wrong."]);
      await say("(She holds up a single sheet: her old comic, a little girl in a cape, three empty last panels.)");
      await say("PRIM", "The press is ready. It'll print the Final Proof of the whole city. Or one thing. Whatever you put in it.");
      const c = await choose(["Put your comic in. Print all three endings. Stet.", "Print a Final Proof with ME as the only hero."]);
      if (c === 0) {
        await say("(The press roars to life. Out comes a small, bright comic. Three last panels: a hero, a villain, a baker, all smiling.)");
        await say("PRIM", "...All three. In one book. Is that... allowed?");
        await say("CAPTION", "IT'S CAPEWORTH! EVERYTHING'S ALLOWED! (AS LONG AS NOBODY GETS HURT.)");
        await say("PRIM", "(she writes, slowly, in the margin) 'Stet.' ...Oh. Oh, that felt nice.");
        set("CAP_PRIM_STET"); await align(10);
      } else {
        await say("(The press roars. Out comes a huge, glossy comic: THE AMAZING {PLAYER}: THE ONLY HERO. Everyone else is drawn very small in the background.)");
        await say("CAPTION", "IT'S... A LOT OF {PLAYER}. THE CAPTION HAS COUNTED FORTY-ONE PICTURES OF {PLAYER}.");
        await say("PRIM", "You had every choice in the world and you picked the one where nobody else matters. Maybe I never hated choices. Maybe I just hated seeing someone choose badly.");
        set("CAP_PRIM_PRINTED"); await align(-10);
      }
      await say("(The Proof Press shuts down with a long sigh. Far above, the red ink fades from the whole city at once. The Holy Rolls sign is a pun again. Captain Valor's statue relaxes and, somehow, winks.)");
      await say("CAPTION", "MEANWHILE, ALL OVER CAPEWORTH... THE CITY GETS ITS MESS BACK! BEAUTIFUL, CHOOSY, KA-POWING MESS!");
      await say("CAPTION", "(COMMISSIONER STEELE WANTS TO SEE YOU AT STEELE TOWER. THE CAPTION IS ALLOWED TO SAY THAT NOW.)");
      set("CAP_PROOF_DONE"); TB.save();
    },
    async steeleReward() {
      if (!f("CAP_PROOF_DONE") || f("CAP_PROOF_REWARD")) return false;
      await say("(Commissioner Steele, Officer Bree and Dash are waiting. Gary has brought pizza with all the toppings.)");
      await lines("COMMISSIONER STEELE", ["A Redactor printing over the whole city. And you stopped it with a printing press. By the book. A weird book.", "Here. The Sentinel crew had a spare flight suit made. In your size. Bree measured you while you weren't looking."]);
      await say("OFFICER BREE BRIGHTLY", "I'm VERY sneaky! For good! It's good sneaky!");
      await D.giveGear("sentinel_flight_suit");
      await D.pay(5000, [["masterink", 1]]);
      if (f("CAP_PRIM_STET")) await say("DASH DAWSON", "Oh, and guess who the Daily Caption just hired as a proofreader? She writes 'stet' on everything now. EVERYTHING.");
      set("CAP_PROOF_REWARD"); TB.save(); return true;
    },
    // ---------- CAP-D2: The Forge That Never Cools ----------
    async forgeworth() {
      if (!f("CAP_FORGE_ON")) {
        await say("(A hot basement full of glowing metal. A huge, quiet man in a leather apron stares into a cold furnace.)");
        await lines("DR. INGOT FORGEWORTH", ["...Cold. Two hundred degrees. Pathetic.", "Forgeworth. I make alloys. The strongest in the city. But my forge went out.", "I need it hotter. Three flames, one in each burner.",
          "A salamander's flame. There's a Flareamander stuck in a steam pipe in the Slag Works, one floor down.", "A dingo's night ember. A Cinderdingo lives in the Ember Pit at the bottom. It won't give its ember to just anyone.", "And your own fire. Any Blaze-type Echo of yours."]);
        await say("(A scrappy Clawgrit snarls from a corner. Three of its little claws are broken.)");
        await say("FORGEWORTH", "That one keeps breaking its claws on my anvils. Stubborn. Like me. Go. Hotter.");
        set("CAP_FORGE_ON"); await notice("New side quest: The Forge That Never Cools."); TB.save(); return;
      }
      if (![0, 1, 2].every(burnerLit)) { await say("FORGEWORTH", "Burners: " + [0, 1, 2].filter(burnerLit).length + " of 3. Salamander. Ember. Your fire. Hotter."); return; }
      if (!f("CAP_FORGE_ALLOY")) {
        await say("(The furnace roars. Forgeworth smiles for the first time.)");
        await say("FORGEWORTH", "Three thousand degrees. Hotter. Good. Now we hammer. In time. Miss the beat and it cools.");
        let hits = 0;
        for (let tries = 0; tries < 9 && hits < 3; tries++) {
          const beats = ["clang...", "clang...", "CLANG!"];
          let ok = false;
          for (let i = 0; i < 3; i++) { const c = await choose(["Hammer!", "Wait"], "Strike " + (hits + 1) + " of 3: " + beats[i]); if (c === 0) { ok = i === 2; break; } }
          if (ok) { hits++; await say("(KRANG! Sparks fly. The metal glows white.)"); }
          else await say("(Tink. Off the beat. The metal cools a little. Wait for the loud one.)");
        }
        if (hits < 3) { await say("FORGEWORTH", "Cold. Rest your arm. Come back and we go again. Hotter."); return; }
        await lines("FORGEWORTH", ["Unbreakable Alloy. It bends for nothing. But the Echo has to bend for it.", "Only use it here. At Volta Labs. Near the forge. It remembers the heat.", "There's a little left over. Enough for one more thing."]);
        TB.give("unbreakablealloy", 1); await notice("Got the UNBREAKABLE ALLOY!");
        const c = await choose(["Make the fire escapes in Gutter Alley stronger.", "Make me a trophy. A big shiny one."]);
        if (c === 0) { await say("FORGEWORTH", "...Good choice. The ladders there are rusty. Kids climb them. Hotter. I mean, yes."); await align(5); }
        else { TB.give("alloytrophy", 1); await say("FORGEWORTH", "A trophy. Of yourself. ...It's very shiny. It's very you."); await align(-5); }
        await say("(The Clawgrit in the corner pads over and sniffs your bag. It wants to come along.)");
        const k = await choose(["Take the Clawgrit with you", "Let it stay with Forgeworth"]);
        if (k === 0) { const m = D.gift("Clawgrit", 40); m.nick = "Anvil"; await notice("Anvil the Clawgrit joined you!" + (S().party.includes(m) ? "" : " (It went to Storage.)")); await say("FORGEWORTH", "...Anvil. Its name is Anvil. Bring it back when it's a Ragebadger. I'll have alloy."); }
        else await say("FORGEWORTH", "...It stays. Good. Somebody has to break claws on my anvils.");
        set("CAP_FORGE_ALLOY"); TB.save(); return;
      }
      const c = await choose(["Buy Unbreakable Alloy (3,000 coins)", "Goodbye"], "FORGEWORTH: More alloy? Bring heat. And coins.");
      if (c === 0) { if (S().coins < 3000) { await say("FORGEWORTH", "Not enough. Colder than my forge."); return; } S().coins -= 3000; TB.give("unbreakablealloy", 1); await notice("Got an Unbreakable Alloy."); }
    },
    async burner(n) {
      if (burnerLit(n)) { await say("(The burner roars. Hotter.)"); return; }
      if (!f("CAP_FORGE_ON")) { await say("(A cold burner. Forgeworth should explain.)"); return; }
      const party = S().party.map((m) => TB.CREATURES[m.species]);
      if (n === 0) {
        if (!f("CAP_FG_SALA") && !party.some((c) => c.line === "Flareamander")) { await say("(The salamander burner. It wants a salamander's flame. The Flareamander stuck in the Slag Works pipe could light it.)"); return; }
        await say(f("CAP_FG_SALA") ? "(The Flareamander you freed scurries down the stairs and breathes into the burner. FWOOMP!)" : "(Your Flareamander breathes into the burner. FWOOMP!)");
      } else if (n === 1) {
        if (!S().bag.emberjar) { await say("(The ember burner. It wants a night ember from a Cinderdingo. The Ember Pit is at the very bottom.)"); return; }
        await say("(You tip the Ember Jar into the burner. The night ember glows purple, then white. FWOOMP!)");
        delete S().bag.emberjar;
      } else {
        const m = S().party.find((p) => p.hp > 0 && TB.CREATURES[p.species].types.includes("Blaze"));
        if (!m) { await say("(The last burner. Forgeworth said: your own fire. Any Blaze-type Echo of yours.)"); return; }
        await say("(" + TB.monName(m) + " steps up and breathes the hottest fire it has. FWOOMP!)");
      }
      set("CAP_FG_BURNER" + n);
      await notice("Burner " + (n + 1) + " lit! (" + [0, 1, 2].filter(burnerLit).length + " of 3)");
      TB.save();
    },
    async salamander() {
      if (!f("CAP_FORGE_ON")) { await say("(A Flareamander is stuck in a steam pipe, only its head poking out. It squeaks.)"); return; }
      await say("(A Flareamander is wedged in a steam pipe. Every time the pipe hisses, it squeaks and wiggles. It's stuck tight.)");
      const c = await choose(["Turn the steam valve off, then pull", "Pull it out right now"]);
      if (c === 1) { await say("(HSSSSSS! The pipe blasts steam. The Flareamander squeaks and wedges in tighter. Turn the valve first.)"); return; }
      await say("(You turn the valve. The hissing stops. You pull gently... POP! The Flareamander tumbles out, smoking a little.)");
      const r = await D.wild("Flareamander", 44, { respect: true });
      if (r === "lose") return;
      await say("(It was grumpy about the pipe, not about you. It licks your hand with a tiny warm tongue, then runs upstairs toward the Foundry.)");
      set("CAP_FG_SALA"); TB.save();
    },
    async cinderdingo() {
      if (!f("CAP_FORGE_ON")) { await say("(A Cinderdingo lies by a little fire of trash and coal. It watches you, not moving.)"); return; }
      await say("(A scruffy Cinderdingo sits by a trash fire, guarding a single glowing ember. It growls. Its Redemption bar flickers: it isn't bad. It's just been alone a long time.)");
      const c = await choose(["Sit down by the fire with it", "Grab the ember"]);
      if (c === 1) { await say("(The Cinderdingo snaps at you and the fire flares up. Not like that.)"); await align(-2); return; }
      await say("(You sit. The Cinderdingo watches you for a long time. Then it stands up and shows its teeth: a challenge. A fair one.)");
      const r = await D.wild("Cinderdingo", 46, { respect: true, redeem: true });
      if (r === "lose" || r === "run") return;
      await say("(The Cinderdingo picks up the ember in its mouth, very gently, and drops it into an empty jar by your feet.)");
      TB.give("emberjar", 1); await notice("Got the EMBER JAR!");
      set("CAP_FG_EMBER"); TB.save();
    },
    // ---------- CAP-D3: Cold Storage ----------
    async clem() {
      if (!f("CAP_SEAL_3")) { await say("CORPORAL CLEM HARTLEY", "Steady on, young one. Lovely day for watching the water."); return; }
      if (!f("CAP_COLD_ON")) {
        await lines("CORPORAL CLEM HARTLEY", ["Steady on, young one. Steady on. Sit with an old soldier a minute.", "I had a partner. A little wolf pup. Buddy. Saluted everyone. Even the seagulls.",
          "A month ago, Redactors grabbed him off this very dock. Took him into the Freezer Docks.", "I saw him last week through the window. He looked right at me. And didn't know me.",
          "They put Blackout Ink on his memories. He thinks he's their guard dog now.", "I'm too old for that cold. Would you go? Take my scarf. He used to sleep on it. The frost's melted off the door, I checked."]);
        TB.give("clemscarf", 1); set("CAP_COLD_ON");
        await notice("Got CLEM'S SCARF! New side quest: Cold Storage."); TB.save(); return;
      }
      if (!f("CAP_COLD_CHOICE")) { await say("CLEM", "The deepest room, they said. Three floors of cold. Steady on."); return; }
      if (!f("CAP_COLD_DONE")) {
        await say("CLEM", "Buddy! ...Buddy, it's me.");
        if (f("CAP_COLD_SCARF")) await say("(Buddy runs to Clem and licks his whole face. Clem laughs until he coughs.)");
        else await say("(Buddy pauses. Wags once. Then sits down by your feet, eyes forward.)");
        await lines("CLEM", ["He's young. He's got a long road. And I've got bad knees and a short one.", "You take him, Echoweaver. Take him on your road. Just bring him by. Let him see the dock."]);
        const m = D.gift("Pupsoldier", Math.max(30, Math.min(60, Math.max(...S().party.map((p) => p.level)) - 8)));
        m.nick = "Buddy";
        await notice("Buddy the Pupsoldier joined you!" + (S().party.includes(m) ? "" : " (He went to Storage.)"));
        await lines("CLEM", ["He'll get a silver leg brace when he's an Ironpaw. Tough. Like the old days.", "With a hero, he'll throw off the last of that mask for good. With a villain, in a blizzard... the cold will win. Either way, he's still Buddy underneath."]);
        delete S().bag.clemscarf;
        set("CAP_COLD_DONE"); TB.save(); return;
      }
      await say("CLEM", "Steady on. How's my boy? ...Saluting seagulls, I bet.");
    },
    async frostyNippy() {
      await say("REDACTOR GRUNT (FROSTY)", "Halt! Guard dog, guard! ...Guard dog? You're supposed to growl now.");
      await say("REDACTOR GRUNT (NIPPY)", "He never growls. He just stares at the door. It's creepy. It's also kind of sad.");
      const ok = await D.battle({ name: "FROSTY & NIPPY", look: L.frosty, team: [["Glaciarch", 47], ["Glacierking", 47], ["Frostbill", 46], ["Chillpup", 46]], bg: "night", prize: 4000,
        win: ["Okay, okay! The pup's not even ours. We just found him on a dock. We're GOING."] });
      if (!ok) return;
      set("CAP_COLD_GRUNTS"); TB.save();
    },
    async buddy() {
      if (!f("CAP_COLD_GRUNTS")) { await say("(A little grey wolf pup in a muzzle mask and goggles. It stands guard, very still. The two grunts are watching you.)"); return; }
      await say("(The pup doesn't move. It stares at you through frosty goggles. It doesn't remember anyone.)");
      await say("CAPTION", "A LITTLE SOLDIER WITH NO MEMORIES. IT WILL FOLLOW WHOEVER GIVES THE NEXT ORDER.");
      const c = await choose(["Hold out Clem's scarf. Don't give an order.", "Give it an order: 'You're my guard dog now.'"]);
      if (c === 0) {
        await say("(The pup sniffs the scarf. Sniffs again. It pulls off its own muzzle mask with its paw and buries its face in the scarf.)");
        await say("CAPTION", "IT REMEMBERS. NOT EVERYTHING. BUT ENOUGH. ENOUGH IS A LOT.");
        set("CAP_COLD_SCARF"); await align(10);
      } else {
        await say("(The pup salutes, stiffly. It follows you, eyes forward, frost on its fur.)");
        await say("CAPTION", "IT OBEYS. IT ALWAYS OBEYS. OUR HERO FEELS A LITTLE COLD, AND NOT FROM THE FREEZER.");
        await align(-10);
      }
      await say("(Bring him back up to Clem on the dock.)");
      set("CAP_COLD_CHOICE"); TB.save();
    },
  };
  TB.DEEP_CAP = CAP;

  // ======================================================================
  //  PEOPLE AND THINGS ON EXISTING MAPS
  // ======================================================================
  D.npc("cap_plaza", 20, 16, { id: "dp_prim_plaza", look: L.prim, dir: "down", cond: () => f("CAP_M06_DONE") && !f("CAP_PROOF_1"), talk: () => CAP.primPlaza() });
  D.npc("cap_harbor", 20, 10, { id: "dp_gary_truck", look: L.gary, dir: "down", cond: () => f("CAP_PROOF_1"), talk: () => CAP.garyDocks() });
  [[5, 17], [16, 18], [27, 18]].forEach(([x, y], i) => D.npc("cap_harbor", x, y, { id: "dp_dockecho" + i, look: {}, dir: "down", cond: () => f("CAP_PROOF_1") && !f("CAP_DOCKEC_" + i),
    drawFn: (px, py, t) => { TB.drawCreature(TB.findSpecies(["Finling", "Glidefin", "Rubbledillo"][i]), "front", px - 4, py - 16, 72); const c = TB.ctx; c.strokeStyle = "rgba(216,52,58," + (0.6 + Math.sin(t * 4) * 0.3) + ")"; c.lineWidth = 4; c.strokeRect(px + 2, py - 10, 60, 66); },
    talk: () => CAP.dockEcho(i) }));
  D.npc("cap_harbor", 10, 14, { id: "dp_sp_dock1", look: L.subproofer, dir: "down", cond: () => f("CAP_DOCK_FREE") && !f("TR_dp_sp_dock1"),
    trainer: { id: "dp_sp_dock1", name: "SUB-PROOFER 3", sight: 0, team: () => D.team([["Polarion", 49], ["Gigashrew", 49]]), intro: ["You un-finalized a final! That's not allowed! Is it? It's not!"], winLines: ["The boss is NOT going to approve of this."], prize: 3000 },
    talk: (n) => TB.trainerChallenge(n, false) });
  D.npc("cap_harbor", 22, 14, { id: "dp_sp_dock2", look: L.subproofer, dir: "down", cond: () => f("CAP_DOCK_FREE") && !f("TR_dp_sp_dock2"),
    trainer: { id: "dp_sp_dock2", name: "SUB-PROOFER 4", sight: 0, team: () => D.team([["Opticommand", 49], ["Powermole", 49]]), intro: ["Is 'un-finalize' a word? I'd better check. I'm not allowed to say words that aren't approved."], winLines: ["Un-finalized. That's a word now. I'm in trouble."], prize: 3000 },
    talk: (n) => TB.trainerChallenge(n, false) });
  TB.EGG.hook("cp_comics", "cp_gus", () => CAP.gusErrata());
  TB.EGG.hook("cp_steele", "steele", () => CAP.steeleReward());
  D.npc("cap_harbor", 26, 15, { id: "dp_clem", look: L.clem, dir: "down", talk: () => CAP.clem() });

  // ======================================================================
  //  SIDE QUESTS (Journal)
  // ======================================================================
  const q = D.qf;
  TB.QL.add({ id: "CAP-D1", realm: "Capeworth", name: "The Proof Copy", from: "Proofreader Prim, Splash Page Plaza",
    start: q("CAP_PROOF_1"), rumor: () => (f("CAP_M06_DONE") ? "Somebody is correcting the signs in Splash Page Plaza. With red ink." : null),
    steps: [
      { t: "Stop the Sub-Proofers in Splash Page Plaza", hint: "Prim's first move.", done: q("CAP_PROOF_1") },
      { t: "Free the three frozen Echoes on the Harbor pier", hint: "Gary's pizza truck is parked on the harbor road.", done: q("CAP_DOCK_FREE") },
      { t: "Beat the two Sub-Proofers on the docks and help Gary", hint: "By the crates.", done: q("CAP_PROOF_2") },
      { t: "Save Back Issues from Prim and Agent Dimmer", hint: "Gus will call. Splash Page Plaza.", done: q("CAP_PROOF_3") },
      { t: "Get through the Door Hall, Level -1", hint: "The chute is under the manhole by the Gutter Alley sandbox. Bring the Approval Stamp.", done: () => f("DCH_cap_rp1_1") || f("CAP_PROOF_4") },
      { t: "Free three stamped Echoes and the Caption, Level -2", hint: "The Stamp Room. Then the jar on the shelf.", done: q("CAP_PROOF_4") },
      { t: "Start the Proof Press, Level -3", hint: "Paper first. Power before Ink.", done: () => f("DEEP_cap_rp3") },
      { t: "Stet: face Prim at the top of the press", hint: "Red Pen rule: don't repeat a type. Four different ones in a row and her ink runs dry.", done: q("CAP_PROOF_DONE") },
      { t: "Report to Commissioner Steele", hint: "Steele Tower Lobby, Splash Page Plaza.", done: q("CAP_PROOF_REWARD") },
    ] });
  TB.QL.add({ id: "CAP-D2", realm: "Capeworth", name: "The Forge That Never Cools", from: "Dr. Ingot Forgeworth, under Volta Labs",
    start: q("CAP_FORGE_ON"), rumor: () => (f("CAP_SEAL_3") ? "The stairs at the back of Volta Labs go down to a forge. The forge went cold." : null),
    steps: [
      { t: "Free the Flareamander in the Slag Works pipe", hint: "One floor down. Turn the steam off first.", done: q("CAP_FG_SALA") },
      { t: "Earn the Cinderdingo's night ember in the Ember Pit", hint: "The very bottom. Sit with it. Don't grab.", done: q("CAP_FG_EMBER") },
      { t: "Light the three burners in the Foundry", hint: "Salamander, ember, and a Blaze-type Echo of yours.", done: () => [0, 1, 2].every(burnerLit) },
      { t: "Hammer the Unbreakable Alloy with Forgeworth", hint: "Strike on the loud beat.", done: q("CAP_FORGE_ALLOY") },
    ] });
  TB.QL.add({ id: "CAP-D3", realm: "Capeworth", name: "Cold Storage", from: "Corporal Clem Hartley, Halftone Harbor",
    start: q("CAP_COLD_ON"), rumor: () => (f("CAP_SEAL_3") ? "An old soldier on the Halftone Harbor dock keeps staring at the freezer warehouse." : null),
    steps: [
      { t: "Get through the Loading Bay", hint: "The Freezer Docks door on the pier. Two Freezer Keys.", done: () => f("DD_cap_fz1_12_2") || f("CAP_COLD_GRUNTS") },
      { t: "Thaw the shutter in the Cold Aisles", hint: "Two thermostat levers, in the dark.", done: () => f("DEEP_cap_fz2") },
      { t: "Beat Frosty and Nippy in the Deep Freeze", hint: "The bottom floor.", done: q("CAP_COLD_GRUNTS") },
      { t: "Reach the little guard dog", hint: "Clem's scarf. Or an order.", done: q("CAP_COLD_CHOICE") },
      { t: "Bring Buddy home to Clem", hint: "The bench on the pier.", done: q("CAP_COLD_DONE") },
    ] });
})(window.TB);

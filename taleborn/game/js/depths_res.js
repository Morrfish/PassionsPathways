// Taleborn Depths: Respawn Reach. Three long side quests and two multi-floor places (story/11_DEPTHS_AND_MYTHS.md, Section 6).
//   RES-D1 "The Lag Temple" (from RES-E03): Stutter Hall, the Rubber-Band Bridge and Frame-Drop Falls, behind Checkpoint Keep.
//          Sir Buffering keeps the Ancient Blade. A Bladesong in the party Ascends when the temple is cleared.
//   RES-D2 "The Underdeep" (from RES-E22): a crack in Stutter Hall's floor drops into a sunken bug kingdom: the Lantern Hall,
//          the Crystal Caverns and the Hollow Throne. Lamplighter Wick, the Pale Charm and the Sleeping Knight.
//   RES-D3 "Try Two Hundred and One" (from Undo's after-Realm scene): Admin Undo asked for co-op. You run the temple together.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const D = TB.DEEP, L = TB.LOOKS, f = TB.flag, set = TB.setFlag;
  const lines = D.lines;

  Object.assign(L, {
    buffering: { shirt: "#8a8a90", hair: "#6a6a70", pants: "#5a5a60", hat: "#9a9aa0" },
    dex: { shirt: "#6a7a9a", hair: "#3a2a1a", pants: "#3a4a5a", hat: "#9aa0b0" },
    wick: { shirt: "#3a3a4a", hair: "#f2d24a", pants: "#2a2a3a", hat: "#f2d24a" },
    tock: { shirt: "#b8903a", hair: "#6a5a3a", pants: "#5a4a2a", hat: "#b8903a" },
  });
  if (!L.undo) L.undo = L.grunt;

  D.evoItem("palecharm", "Pale Charm", "Three pieces of a lantern charm, put back together. A Vesselskate that holds it Ascends into Sealstrider. (Use from the Bag.)", { hint: "Wick says it's for a Vesselskate." });
  TB.ITEMS.heatcoil = TB.ITEMS.heatcoil || { name: "Heat Coil", desc: "A glowing coil from the Underdeep vents. A Plasmermit... no, a Shellshot-line Echo Ascends with it at Lv 59+.", evo: "Heat Coil", price: 0 };
  D.item("underdeepmap", "Underdeep Map", "Wick's map of the Underdeep. It's not finished. Nothing down there is.");

  // the Lag Temple's shrine: Ascensions that need 'in the Lag Temple' (Nailstrider, Bladenewt-style evoTexts)
  async function lagShrine() {
    await say("(A stone shrine with a loading wheel carved on it. It spins... very... slowly.)");
    const m = S().party.find((p) => { const c = TB.CREATURES[p.species]; const mm = /Level (\d+) in the Lag Temple/.exec(c.evoText || ""); return c.next && mm && p.level >= +mm[1]; });
    if (!m) { await say("(Echoes that grow in the Lag Temple can Ascend here, when they're ready.)"); return; }
    const c = await choose(["Yes", "Not yet"], TB.monName(m) + " is glowing. It wants to Ascend here, in the lag. Let it?");
    if (c === 0) await D.ascendTo(m, TB.CREATURES[TB.CREATURES[m.species].next].name);
  }

  // ======================================================================
  //  THE LAG TEMPLE (down, behind Checkpoint Keep)
  // ======================================================================
  const LT = { floor: "#a8a090", floor2: "#948c7c", wall: "#4a4640", carpet: "#3a6a8a", tall: "#6a7a5a", water: "#2a5a8a", battleBg: "pixel" };
  const ltEnc = { rate: 0.1, table: [["Wanderko", 84, 86, 3], ["Newtknight", 84, 86, 2], ["Cubolem", 85, 87, 2], ["Nailstrider", 85, 87, 2], ["Bladesong", 86, 88, 1]] };
  const flashLight = () => { const on = (performance.now() / 650) % 1 < 0.28; return f("RES_SEAL_4") ? (on ? 280 : 150) : (on ? 260 : 50); };
  // freeze tag: statues only see you move. Step on the quiet beats, freeze when they turn.
  async function freezeTag(n, partner) {
    const key = "RES_LT_FT" + n + (partner ? "_COOP" : "");
    if (f(key)) return;
    await say("TIPS", "TIP: The... statues... only... see... you... move. TIP: Freeze... when... they... turn.");
    const pattern = n === 1 ? [0, 1, 0, 0, 1] : [0, 0, 1, 0, 1, 1, 0];
    for (let i = 0; i < pattern.length; i++) {
      const turn = pattern[i] === 1;
      const c = await choose(["Step", "Freeze"], turn ? "...grind... The statue is TURNING!" : "The statue faces the wall. Its stone shoulders are still.");
      if ((c === 0) === turn) {
        await say("STONE STATUE", "...I... saw... you... move.");
        if (partner) await say("UNDO", "Okay, okay, that one was on me. Again. Slower this time.");
        await say("(It slides you back to the start of the hall, gently.)");
        await TB.fade(200, true); TB.world.load(TB.world.map === TB.MAPS.res_lt1 ? "res_lt1" : "res_lt1", 2, 3, "right"); await TB.fade(200, false);
        return;
      }
    }
    await say("(You slip past the statue. It turns around a moment too late. ...It looks a little impressed.)");
    if (partner) await say("UNDO", "We... didn't die. Huh. Is this what co-op is? Waiting for each other?");
    set(key); TB.save();
  }
  D.dungeon({
    id: "res_lagtemple", name: "The Lag Temple", realm: "Respawn Reach", kit: "TILE-DEEP-RES-01", theme: LT, enc: ltEnc, exitStairs: true,
    entrance: { map: "res_keep", x: 30, y: 9, look: "door", label: "Lag Temple", cond: () => f("RES_SEAL_2"),
      blockedText: ["(A stone temple door, very old, very slow. A sign flickers: 'LAG TEMPLE. LOADING... LOADING...' It won't open for someone without two Seals.)"] },
    floors: [
      { id: "res_lt1", name: "The Lag Temple, Floor 1: Stutter Hall", banner: "Stutter Hall",
        map: [
          "WWWWWWWWWWWWWWWWWWWWWW",
          "WEFFFFFFFFFFFFFFFFFFFW",
          "WFFFF1FFFFF2FFFFF3FFFW",
          "WFFFFFFFFFFFFFFFFFFFFW",
          "WFFFFFFFFFFFFFFFFFFFFW",
          "WFF4FFFFFFFFFFFFFFF>FW",
          "WWWWWWWWWWWWWWWWWWWWWW",
        ],
        onEnter: async () => {
          if (f("RES_LT_IN")) return;
          set("RES_LT_IN"); set("RES_LAG_ON");
          await say("(A stone temple. Everything moves a little late. Torches flicker... then flicker again a second later.)");
          await say("TIPS", "TIP: Welcome to the Lag Temple. TIP: Every... thing... here... is... delayed. TIP: Even... me. TIP: This... is... humiliating.");
          await notice("New side quest: The Lag Temple.");
        },
        spots: {
          1: { npc: true, id: "dp_lt_statue1", look: {}, dir: "down", drawFn: (px, py) => { TB.rr(px + 10, py - 20, 44, 76, 8, "#9a948a", "#3a3430", 3); TB.rr(px + 18, py - 12, 28, 22, 6, "#b0aa9e"); }, talk: async () => { await say("STONE STATUE", "...I... am... watching."); } },
          2: { npc: true, id: "dp_lt_statue2", look: {}, dir: "down", drawFn: (px, py) => { TB.rr(px + 10, py - 20, 44, 76, 8, "#9a948a", "#3a3430", 3); TB.rr(px + 18, py - 12, 28, 22, 6, "#b0aa9e"); }, talk: async () => { await say("STONE STATUE", "...Patience... is... a... speed."); } },
          3: { npc: true, id: "dp_lt_statue3", look: {}, dir: "down", drawFn: (px, py) => { TB.rr(px + 10, py - 20, 44, 76, 8, "#9a948a", "#3a3430", 3); TB.rr(px + 18, py - 12, 28, 22, 6, "#b0aa9e"); }, talk: async () => { await say("STONE STATUE", "...Two... hundred... tries... One... young... man..."); } },
          4: { npc: true, id: "dp_tock", look: L.tock, dir: "right", talk: async () => { await say("CHRONICLER TOCK", "Tick. Welcome. Tock. I record... every... visitor. Tick. You are number... four thousand... and nine. Tock. The shrine downstairs helps Echoes that grow in the lag."); } },
        } },
      { id: "res_lt2", name: "The Lag Temple, Floor 2: Rubber-Band Bridge", banner: "Rubber-Band Bridge",
        map: [
          "WWWWWWWWWWWWWWWWWWWWWW",
          "W<FFFS~~~~~~~~~~~FFF$W",
          "WFFFFFFFFFFFFFFFFFF1FW",
          "WFF2FS~~~~~~~~~~~FFF>W",
          "WWWWWWWWWWWWWWWWWWWWWW",
        ],
        downCond: () => f("RES_SEAL_4"), downText: ["(Stairs down into pure dark. Frame-Drop Falls. You'd need the Light from the fourth Seal, and the Boss Key, to go further.)"],
        pullText: () => "(You slash the rubber rope. TWANGGG. It flops into the water, very slowly.)",
        openText: "(Both ropes are cut. The bridge stops wobbling. It sighs, like a bridge that's been holding its breath for a hundred years.)",
        spots: {
          1: { trainer: { id: "dp_lt_dex", name: "KNIGHT DEX", sight: 2, team: () => D.team([["Wanderko", 87], ["Rivetle", 87], ["Newtknight", 86]]), intro: ["I've... been... here... for... a... while. Battle?"], winLines: ["Good... game... I'll... feel... that... later."], prize: 5000 }, look: L.dex, dir: "left" },
          2: { obj: true, draw: (px, py, t) => { TB.rr(px + 14, py - 6, 36, 60, 6, "#8a8478", "#3a3430", 3); const c = TB.ctx; c.strokeStyle = "#ffd36a"; c.lineWidth = 4; c.beginPath(); c.arc(px + 32, py + 16, 10, t * 0.6, t * 0.6 + 4.5); c.stroke(); }, use: lagShrine },
        } },
      { id: "res_lt3", name: "The Lag Temple, Floor 3: Frame-Drop Falls", banner: "Frame-Drop Falls", dark: true, light: flashLight,
        map: [
          "WWWWWWWWWWWWWWWWWW",
          "W<FFFWFFFFFFWFFFFW",
          "WFFFFWFF2FFFWFFFFW",
          "WFFFFFFFFWFFFFF$FW",
          "WWWFWWWWFWWWWWFWWW",
          "WFFFFFFFFFFFFFFFHW",
          "WFFFFFFF1FFFFFFFFW",
          "WKKKKKKFFFFKKKKKKW",
          "WWWWWWWWWWWWWWWWWW",
        ],
        chests: [{ item: "pixelink", n: 5 }],
        onEnter: async () => { if (!f("RES_LT3_IN")) { set("RES_LT3_IN"); await say("TIPS", "TIP: This... room... drops... frames. TIP: Move... in... the... flashes." + (f("RES_SEAL_4") ? " TIP: Your... Light... helps." : "")); } },
        spots: {
          1: { npc: true, id: "dp_buffering", look: L.buffering, dir: "up", talk: () => RES.buffering() },
          2: { trainer: { id: "dp_lt_speed", name: "SPEEDRUNNER KAI", sight: 2, team: () => D.team([["Craftitan", 88], ["Combotron", 88]]), intro: ["I've been trying to skip this room for six years. Battle me while I reset."], winLines: ["Reset. Reset. RESET."], prize: 5000 }, look: L.dex, dir: "down" },
        } },
    ],
  });

  // ======================================================================
  //  THE UNDERDEEP (down, through a crack in Stutter Hall)
  // ======================================================================
  const UD = { floor: "#2a3442", floor2: "#26303c", wall: "#121820", carpet: "#3a5a7a", tall: "#2a3a4a", water: "#0a1a2a", battleBg: "night" };
  const udEnc = { rate: 0.12, table: [["Nailstrider", 85, 87, 3], ["Shellshot", 84, 86, 3], ["Vesselskate", 86, 88, 1], ["Paleskate", 83, 85, 2]] };
  const pieces = () => [1, 2, 3].filter((n) => f("RES_UD_PIECE" + n)).length;
  function statue(n) {
    return { obj: true, draw: (px, py, t) => {
      const lit = f("RES_UD_PIECE" + n), c = TB.ctx;
      TB.rr(px + 12, py - 18, 40, 72, 10, "#4a5262", "#1a1e28", 3);
      c.fillStyle = lit ? "rgba(255,226,140," + (0.7 + Math.sin(t * 3) * 0.2) + ")" : "#3a4252"; c.beginPath(); c.arc(px + 32, py + 4, 9, 0, 7); c.fill();
    }, use: () => RES.statue(n) };
  }
  D.dungeon({
    id: "res_underdeep", name: "The Underdeep", realm: "Respawn Reach", kit: "TILE-DEEP-RES-02", theme: UD, enc: udEnc, exitStairs: true,
    smash: ["Metal", "Brawl", "Stone", "Volt"], smashText: "A crystal growth blocks the tunnel. It hums.",
    entrance: { map: "res_lt1", x: 8, y: 4, exact: true, look: "cave", label: "Crack", cond: () => f("RES_SEAL_4"),
      blockedText: ["(A crack in the temple floor. Cold air comes up. It's pitch black down there. You'd need Light.)"] },
    floors: [
      { id: "res_ud1", name: "The Underdeep: Lantern Hall", banner: "The Lantern Hall", dark: true, light: () => 120 + pieces() * 30 + (f("DEEP_res_ud1") ? 60 : 0),
        map: [
          "WWWWWWWWWWWWWWWWWWWW",
          "WEFFF~~~~FFFFFFFFFSW",
          "WFF1F~~~~FF2FFFFFFFW",
          "WFFFFFFFFFFFFF~~~FFW",
          "WSFFF~~~~FFFFF~~FFFW",
          "WWWWWWWWWWWWWWWWGWWW",
          "WFFF3FFFFFFFFFFFF>FW",
          "WWWWWWWWWWWWWWWWWWWW",
        ],
        pullText: () => "(You light an old lantern. Warm light spreads over the dark water. Somewhere, a tiny masked knight peeks out.)",
        gateText: "(A sunken gate, shut since the kingdom fell asleep. Two lanterns on this floor would wake it.)",
        openText: "(Both lanterns burn. The gate rises with a long, sleepy creak.)",
        spots: {
          1: { npc: true, id: "dp_wick", look: L.wick, dir: "down", talk: () => RES.wick() },
          2: { npc: true, id: "dp_paleskate", look: {}, dir: "down", drawFn: (px, py, t) => TB.drawCreature(TB.findSpecies("Paleskate"), "front", px + 4, py - 4 + Math.sin(t * 4) * 2, 56), talk: async () => { await say("(A tiny Paleskate in a white mask salutes you with a needle the size of a toothpick. Then it skates away across the water.)"); } },
          3: statue(1),
        } },
      { id: "res_ud2", name: "The Underdeep: Crystal Caverns", banner: "The Crystal Caverns", dark: true, light: 180,
        map: [
          "WWWWWWWWWWWWWWWWWWWW",
          "W<FFFFKFFFFFFKFFFF$W",
          "WFFFFFKFF1FFFKFFFFFW",
          "WFF2FFXFFFFFFXFF3FFW",
          "WFFFFFKFFFFFFKFFFFFW",
          "WWWWWWWWWWWWWWWWFFWW",
          "WFFF4FFFFFFFFFFFF>FW",
          "WWWWWWWWWWWWWWWWWWWW",
        ],
        chests: [{ item: "gildedink", n: 2 }],
        spots: {
          1: { trainer: { id: "dp_ud_miner", name: "LOST MINER BURL", sight: 2, team: () => D.team([["Shellshot", 86], ["Plasmermit", 87], ["Cubolem", 87]]), intro: ["I fell down here from the Deep Mine. Took a wrong turn. Nine years ago."], winLines: ["Nine years and one battle. Good battle."], prize: 5000 }, look: L.dex, dir: "down" },
          2: { obj: true, draw: (px, py, t) => { if (!f("RES_UD_COIL")) { const c = TB.ctx; c.fillStyle = "rgba(255," + (120 + Math.sin(t * 6) * 40) + ",40,0.9)"; c.beginPath(); c.arc(px + 32, py + 32, 12, 0, 7); c.fill(); } }, use: () => RES.coil() },
          3: statue(2),
          4: { sign: ["(Wick's handwriting on a crystal: 'Crystal Caverns. Shellshots roll here. Do not stand in front of a Shellshot. Learned that one.')"] },
        } },
      { id: "res_ud3", name: "The Underdeep: The Hollow Throne", banner: "The Hollow Throne", dark: true, light: 160, enc: null,
        map: [
          "WWWWWWWWWWWWWWWW",
          "WKKKKFFFFFFKKKKW",
          "WKFFFFF1FFFFFFKW",
          "WFFFFFFFFFFFFFFW",
          "WFF2FFFFFFFF3FFW",
          "WFFFFFF<FFFFFFFW",
          "WWWWWWWWWWWWWWWW",
        ],
        spots: {
          1: { npc: true, id: "dp_ud_knight", look: {}, dir: "down", cond: () => !f("RES_UD_KNIGHT"),
            drawFn: (px, py, t) => TB.drawCreature(TB.findSpecies("Vesselskate"), "front", px - 14, py - 34 + Math.sin(t * 1.5) * 3, 92), talk: () => RES.knight() },
          2: statue(3),
          3: { sign: ["(An empty throne. Below it, in a pit, an orange haze swirls slowly. It smells like a nap that went on too long.)"] },
        } },
    ],
  });

  // ======================================================================
  //  STORY
  // ======================================================================
  const RES = {
    // ---------- RES-D1: The Lag Temple ----------
    async buffering() {
      if (f("RES_LAG_CLEAR")) {
        if (f("RES_UNDO201_ON") && !f("RES_UNDO201_DONE")) return RES.coopBoss();
        await say("SIR BUFFERING", "Please... wait... Ah. You again. The blade chose well. " + (f("RES_UNDO201_DONE") ? "And the young man in the headset... finally. Try two hundred and one. I knew it." : "If the young man in the headset comes back... tell him I'll wait."));
        return;
      }
      await say("(At the bottom, a giant stone knight sits on a throne, frozen mid-yawn. A loading wheel spins over its head.)");
      await lines("SIR BUFFERING", ["Please... wait... Loading... boss... battle...", "...Ah. There we are. I am Sir Buffering, keeper of the Ancient Blade.", "Many have come. A young man in a headset came two hundred times.", "He never saw that the lag was the lesson. Go slow. Watch. Then strike."]);
      let lastFoe = null;
      const ok = await D.battle({ name: "SIR BUFFERING", look: L.buffering, team: [["Keeperko", 89], ["Craftitan", 89], ["Combotron", 89], ["Courageko", 90]], bg: "pixel", prize: 3000,
        win: ["Well... played. Patient. Sharp. Take the blade."], lose: ["Please... wait... Retry... loading."],
        rules: {
          hud: (B) => "LAG: his Echoes act one turn late" + (lastFoe ? ". Watch: " + lastFoe : ""),
          onTurn: async (B) => {
            const foe = B.foe(); if (!foe) return;
            const mv = foe.moves[(B.turn || 0) % foe.moves.length]; lastFoe = mv && TB.MOVES[mv.id] ? TB.MOVES[mv.id].name : null;
            if (B.turn % 2 === 0) { B.skipFoe = true; await say("TIPS", "TIP: Sir... Buffering's... " + TB.monName(foe) + "... is... still... loading... its... next... move. TIP: Strike... now."); }
          },
        } });
      if (!ok) return;
      await say("(The Ancient Blade rises from the throne, glowing gold.)");
      TB.give("ancientblade", 1); await notice("Got the ANCIENT BLADE!");
      await D.pay(3000);
      const bs = S().party.find((m) => TB.CREATURES[m.species].name === "Bladesong");
      if (bs) { await say("SIR BUFFERING", "The temple remembers every sword that clears it. Your Bladesong is ready to Ascend."); await D.ascendTo(bs, "Keeperko"); }
      await say("SIR BUFFERING", "And the Ancient Blade waits for a Keeperko, Lv 51 or more. Then legends ride.");
      if (f("RES_UNDO_2")) await say("SIR BUFFERING", "If the young man in the headset comes back... tell him I'll wait. Try two hundred and one is still a try.");
      set("RES_LAG_CLEAR"); TB.save();
    },
    // ---------- RES-D2: The Underdeep ----------
    async wick() {
      if (!f("RES_UD_ON")) {
        await say("(A glowing firefly sits on a ledge with a pencil and a huge roll of paper.)");
        await lines("LAMPLIGHTER WICK", ["Hm hm hmm. Hmm hmm. Oh! A traveler. Hello. I'm Wick. I'm drawing the Underdeep.", "It was a kingdom once. Water strider knights. Lanterns everywhere.",
          "Then an orange haze rose from the bottom. A sleepy sickness. Everyone stopped. Just... stopped.", "The little Paleskates are the last knights. Tiny. Masked. Brave.",
          "Three statues hold the pieces of the old Pale Charm. Light their lanterns and they'll give them up. One here. One in the Crystal Caverns. One by the Hollow Throne.", "Here. My map. It's not finished. Nothing down here is."]);
        TB.give("underdeepmap", 1); set("RES_UD_ON"); await notice("Got the UNDERDEEP MAP! New side quest: The Underdeep."); TB.save(); return;
      }
      if (pieces() < 3 || !f("RES_UD_KNIGHT")) { await say("LAMPLIGHTER WICK", "Pieces: " + pieces() + " of 3. Hm hm. " + (f("RES_UD_KNIGHT") ? "" : "And the knight by the throne still sleepwalks.")); return; }
      if (!f("RES_UD_DONE")) {
        await lines("LAMPLIGHTER WICK", ["You found all three pieces. The Pale Charm. A Vesselskate holding it, at forty-four, can seal the haze. Wrap it in light.", "But hear me. Hm. There's another way. Up in the Glitch Fields, at midnight, the map is broken.",
          "A Vesselskate that grows there... becomes the void. All mask, no light. It's not evil. It's just empty. The kingdom's emptiness, given legs. Many legs."]);
        const c = await choose(["We'll seal the haze.", "We'll see what the dark is."]);
        await say("LAMPLIGHTER WICK", c === 0 ? "Hm hm. Then the lanterns will stay lit. I'll draw that ending." : "Hm. Then I'll draw that one too. Every ending is a page.");
        TB.give("palecharm", 1); await D.pay(0, [["gildedink", 2]]);
        await notice("Got the PALE CHARM!");
        set(c === 0 ? "RES_UD_SEAL" : "RES_UD_VOID"); set("RES_UD_DONE"); TB.save(); return;
      }
      await say("LAMPLIGHTER WICK", "Hm hm hmm. The lanterns are staying lit. Mostly. I'm drawing faster now.");
    },
    async statue(n) {
      if (f("RES_UD_PIECE" + n)) { await say("(The statue's lantern burns warm. Its head is bowed, but it looks peaceful.)"); return; }
      if (!f("RES_UD_ON")) { await say("(A bug-shaped statue with its head bowed. Its lantern is dark. There's a slot in its hands, holding something.)"); return; }
      await say("(A bug-shaped statue, head bowed. Its lantern is cold.)");
      const c = await choose(["Light the lantern", "Leave it"]);
      if (c !== 0) return;
      await say("(The lantern catches. The statue's hands open, very slowly. Inside: a piece of a pale charm, shaped like a little mask.)");
      set("RES_UD_PIECE" + n); await notice("Got a piece of the Pale Charm! (" + pieces() + " of 3)"); TB.save();
    },
    async coil() {
      if (f("RES_UD_COIL")) { await say("(The vent hisses. Wick says a new coil grows here every week.)"); return; }
      await say("(A glowing Heat Coil sits in a hot vent. You wrap your hand in your sleeve and pull it out. Ow. Ow. Got it.)");
      TB.give("heatcoil", 1); set("RES_UD_COIL"); await notice("Got a HEAT COIL!"); TB.save();
    },
    async knight() {
      await say("(A big masked strider knight rises from the haze. Its mask is cracked. It sways like it's sleepwalking.)");
      const r = await D.wild("Sealstrider", 89, { respect: true, noInk: true });
      if (r === "lose" || r === "run") return;
      await say("(The knight lays down its needle-blade and sleeps. Peacefully this time. The haze in the pit sinks a little lower.)");
      set("RES_UD_KNIGHT"); TB.save();
    },
    // ---------- RES-D3: Try Two Hundred and One ----------
    async undoSteps() {
      if (!f("RES_UNDO201_ON")) {
        await say("(A figure in a hoodie, headset around his neck, sits on the temple steps.)");
        await lines("UNDO", ["Don't look at me. I'm on try two hundred and one.", "No cheats. No rewind. Just... trying. It's terrible. I hate it. I'm kind of having fun?"]);
        const c = await choose(["Want to co-op? Like you said.", "Good luck. I'll cheer."]);
        if (c === 1) { await say("UNDO", "...Thanks. That's... yeah. Come back if you change your mind. I'll be here. Obviously."); return; }
        await lines("UNDO", ["...You remembered. Okay. Okay okay okay. Player 2. That's me.", "Rules: no rewinds. If I mess up, I mess up. You don't fix it for me. You just... wait.", "Stutter Hall first. Then the bridge. Then Buffering. I'll meet you at each one. I'm faster in the menus."]);
        set("RES_UNDO201_ON"); await notice("New side quest: Try Two Hundred and One."); TB.save(); return;
      }
      if (!f("RES_UNDO201_DONE")) { await say("UNDO", "Player 2, ready. Still. Always. Go go go. ...Slowly."); return; }
      await say("UNDO", "Two hundred and one. I still can't believe it. I keep looking at the save file. It says WIN. It says it in big letters.");
    },
    async coopHall() {
      if (f("RES_LT_FT2_COOP")) { await say("UNDO", "We did the hall. I'll meet you at the bridge. I'm going to take the stairs. Slowly. On purpose."); return; }
      await lines("UNDO", ["Stutter Hall. I died here forty times. Statues catch you if you move when they look.", "Co-op rule: we both freeze. If one of us moves, we both go back. No pressure. All the pressure."]);
      await freezeTag(2, true);
    },
    async coopBridge() {
      if (f("RES_UNDO201_BRIDGE")) { await say("UNDO", "Bridge done. Buffering's next. He talks slow. I used to skip his lines. Don't skip his lines."); return; }
      await say("UNDO", "The bridge! I hold the rope, you take the knight. No rewinds. If the rope slips... it slips. Ready?");
      await say("(Undo grabs the old rubber rope with both hands. It stretches. He doesn't let go.)");
      const ok = await D.battle({ name: "GLITCH KNIGHTS DEX & DEXX", look: L.dex, team: [["Craftitan", 89], ["Combotron", 89], ["Lineclear", 89], ["Courageko", 90]], bg: "glitch", prize: 5000,
        win: ["Good... game... times... two..."], rules: { onTurn: D.partner("UNDO", "Lineclear", { first: "I can do this. I can hold a rope AND battle. I'm a professional.", pct: 0.1 }) } });
      if (!ok) { await say("UNDO", "...Okay. That happened. We go again. That's what you do. You told me that."); return; }
      await say("UNDO", "I didn't let go. Did you see? I didn't let go!");
      set("RES_UNDO201_BRIDGE"); TB.save();
    },
    async coopBoss() {
      if (!f("RES_LT_FT2_COOP") || !f("RES_UNDO201_BRIDGE")) { await say("SIR BUFFERING", "Please... wait... Player... 2... is... still... loading. (Finish the hall and the bridge with Undo first.)"); return; }
      await say("(Undo stands next to you at the bottom of Frame-Drop Falls. He's shaking a little. Sir Buffering's loading wheel spins.)");
      await lines("SIR BUFFERING", ["Please... wait... Ah. The young man in the headset.", "Try... two... hundred... and... one. I... waited."]);
      await say("UNDO", "Hi. Sorry I yelled at you that one time. And the other hundred and ninety-nine times.");
      const ok = await D.battle({ name: "SIR BUFFERING (TWO-PLAYER MODE)", look: L.buffering, team: [["Courageko", 91], ["Craftitan", 91], ["Combotron", 91], ["Keeperko", 91], ["Sealstrider", 92]], bg: "pixel", prize: 8000,
        win: ["Well... played... both... of... you."], lose: ["Retry... loading..."],
        rules: { onTurn: async (B) => { await D.partner("UNDO", "Lineclear", { first: "Go slow. Watch. Then strike. ...I can't believe I'm saying it.", pct: 0.12 })(B); if (B.turn % 2 === 0) B.skipFoe = true; } } });
      if (!ok) { await say("UNDO", "Two hundred and two. That's fine. That's FINE. We go again."); return; }
      await say("(Sir Buffering's loading wheel stops. It turns into a little green check mark.)");
      await say("UNDO", "...We won. WE won. Not me. Not you. We. Is that... allowed? It doesn't feel like cheating. It feels like... the opposite of cheating.");
      await say("(A text box pops up over Undo's head, in big pixel letters: PLAYER 2 HAS JOINED THE GAME.)");
      await lines("UNDO", ["Here. My old headset. It's wireless. I know. Take it. I don't need to be plugged in to anything anymore.", "Next time you're in the Reach... I'll be on the Spire steps. Player 2, ready."]);
      await D.giveGear("retro_headset"); await D.pay(8000, [["masterink", 1]]);
      set("RES_UNDO201_DONE"); TB.save();
    },
  };
  TB.DEEP_RES = RES;

  // ======================================================================
  //  PEOPLE AND THINGS ON EXISTING MAPS
  // ======================================================================
  D.npc("res_keep", 29, 10, { id: "dp_undo_steps", look: L.undo, dir: "down", cond: () => f("RES_LAG_CLEAR") && f("RES_UNDO_2") && f("RES_SHARD"), talk: () => RES.undoSteps() });
  D.npc("res_lt1", 14, 4, { id: "dp_undo_lt1", look: L.undo, dir: "left", cond: () => f("RES_UNDO201_ON") && !f("RES_UNDO201_DONE"), talk: () => RES.coopHall() });
  D.npc("res_lt2", 3, 2, { id: "dp_undo_lt2", look: L.undo, dir: "right", cond: () => f("RES_UNDO201_ON") && !f("RES_UNDO201_DONE"), talk: () => RES.coopBridge() });
  // Stutter Hall's freeze tag: two watched lines across the hall
  TB.MAPS.res_lt1.triggers.push({ x: 8, y: 1, w: 1, h: 5, cond: () => !f("RES_LT_FT1"), run: () => freezeTag(1) });
  TB.MAPS.res_lt1.triggers.push({ x: 14, y: 1, w: 1, h: 5, cond: () => f("RES_LT_FT1") && !f("RES_LT_FT2"), run: () => freezeTag(2) });
  // the Rubber-Band Bridge snaps you back until both ropes are cut
  TB.MAPS.res_lt2.triggers.push({ x: 11, y: 2, w: 1, h: 1, cond: () => !f("DEEP_res_lt2"), run: async () => {
    await say("(SNAP! The rubber bridge yanks you back three tiles. Then three more. The ropes at the near end are still tight.)");
    await TB.fade(150, true); TB.world.load("res_lt2", 4, 2, "right"); await TB.fade(150, false);
  } });

  // ======================================================================
  //  SIDE QUESTS (Journal)
  // ======================================================================
  const q = D.qf;
  TB.QL.add({ id: "RES-D1", realm: "Respawn Reach", name: "The Lag Temple", from: "The temple behind Checkpoint Keep",
    start: q("RES_LAG_ON"), rumor: () => (f("RES_SEAL_2") ? "There's an old temple behind Checkpoint Keep. Everybody who goes in comes out... later." : null),
    steps: [
      { t: "Get through Stutter Hall without being seen moving", hint: "Freeze when the statues turn.", done: () => f("RES_LT_FT2") },
      { t: "Cut the ropes on the Rubber-Band Bridge", hint: "Two ropes, at the near end.", done: () => f("DEEP_res_lt2") },
      { t: "Get Light and the Boss Key", hint: "The fourth Seal, from Dungeon Master Lyle in Checkpoint Keep.", done: q("RES_SEAL_4") },
      { t: "Beat Sir Buffering at the bottom of Frame-Drop Falls", hint: "Go slow. Watch. Then strike.", done: q("RES_LAG_CLEAR") },
    ] });
  TB.QL.add({ id: "RES-D2", realm: "Respawn Reach", name: "The Underdeep", from: "Lamplighter Wick, under the Lag Temple",
    start: q("RES_UD_ON"), rumor: () => (f("RES_SEAL_4") && f("RES_LT_IN") ? "There's a crack in the floor of Stutter Hall. Cold air comes up from it." : null),
    steps: [
      { t: "Light the Lantern Hall's statue", hint: "The Lantern Hall, near Wick.", done: q("RES_UD_PIECE1") },
      { t: "Light the Crystal Caverns' statue", hint: "Smash through the crystal growths.", done: q("RES_UD_PIECE2") },
      { t: "Put the Sleeping Knight to rest", hint: "By the Hollow Throne.", done: q("RES_UD_KNIGHT") },
      { t: "Light the Hollow Throne's statue", hint: "Beside the throne.", done: q("RES_UD_PIECE3") },
      { t: "Bring the pieces to Wick", hint: "The Lantern Hall.", done: q("RES_UD_DONE") },
    ] });
  TB.QL.add({ id: "RES-D3", realm: "Respawn Reach", name: "Try Two Hundred and One", from: "Admin Undo, Checkpoint Keep",
    start: q("RES_UNDO201_ON"), rumor: () => (f("RES_LAG_CLEAR") && f("RES_UNDO_2") && f("RES_SHARD") ? "Someone in a hoodie is sitting on the Lag Temple steps. He's been there a while." : null),
    steps: [
      { t: "Get through Stutter Hall together", hint: "Undo is waiting in the hall. You both freeze, or you both go back.", done: q("RES_LT_FT2_COOP") },
      { t: "Hold the Rubber-Band Bridge together", hint: "Undo holds the rope. You battle.", done: q("RES_UNDO201_BRIDGE") },
      { t: "Beat Sir Buffering in two-player mode", hint: "Frame-Drop Falls.", done: q("RES_UNDO201_DONE") },
    ] });
})(window.TB);

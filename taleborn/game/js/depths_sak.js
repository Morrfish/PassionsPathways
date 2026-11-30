// Taleborn Depths: Sakuraden. Three long side quests and three multi-floor places (story/11_DEPTHS_AND_MYTHS.md, Section 2).
//   SAK-D1 "Please Stand By" (from SAK-S09..S13): the Kizuna Broadcast Tower (Floors 10, 20, 30 and the Antenna Roof),
//          Kage's Black Ledger in Kagemori Forest, and the Rerun Archive under the tower (a lobby and five channel floors).
//   SAK-D2 "The Scattered Cards" (from SAK-S14..S15): seven weather cards hidden all over Sakuraden, a Fudalet to carry them.
//   SAK-D3 "The Treasure of Captain Nanami" (from SAK-S04): Skull Cove Grotto, a three-floor sea cave under Shiokaze Harbor.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const D = TB.DEEP, L = TB.LOOKS, f = TB.flag, set = TB.setFlag;
  const lines = D.lines;

  Object.assign(L, {
    oto: { shirt: "#f2c232", hair: "#2a1a2a", pants: "#3a3a5a", hat: "#2a2a30" },
    hiatus: { shirt: "#6a6a78", hood: "#4a4a58", pants: "#2a2a34", hat: "#9aa0b0" },
    laughtrack: { shirt: "#8a8a92", hood: "#6a6a72", pants: "#3a3a42", hat: "#f2c232" },
    mika: { shirt: "#e0803a", hair: "#3a2a1a", pants: "#3a4a6a", hat: "#3a4a6a" },
    kamejii: { shirt: "#6a7a5a", hair: "#e8e8e8", beard: "#ffffff", pants: "#4a4a3a" },
    kenta: { shirt: "#2a2a3a", hair: "#1a1a1a", pants: "#2a2a3a" },
    bilge: { shirt: "#3a5a8a", hair: "#7a3a1a", pants: "#2a2a3a", hat: "#e04848" },
  });

  // ---------- items ----------
  D.item("towerpass", "Tower Pass", "Station Chief Oto's pass. Opens the Kizuna Broadcast Tower stairs.");
  D.item("blackledger", "Black Ledger", "A cold, heavy notebook. Write a name in it and that story goes on pause. Kage says a Shinikomori would love it.");
  D.item("lastreel", "The Last Reel", "'COMET COURIER, EPISODE 52. NEVER AIRED.' A grey film case, sealed with tape.");
  D.item("treasuremap", "Nanami's Treasure Map", "Drawn in crayon. Three X's under Shiokaze Harbor: Gull Rock, Turtle Hollow, Skull Cove.");
  TB.ITEMS.strangefruit = { name: "Strange Fruit", desc: "A swirly purple fruit. A Stretchcap that eats it Ascends into Kaizotter.", evo: "Strange Fruit", price: 0 };
  TB.ITEMS.piratebandana = { name: "Pirate Bandana", desc: "Captain Nanami's spare bandana. Smells like the sea. (A keepsake.)", key: true, price: 0 };

  // the seven weather cards: use one on a Fudalet and it becomes that card's spirit
  const CARDS = [
    { id: "windcard", name: "Wind Card", form: "Fudakaze" }, { id: "wavecard", name: "Wave Card", form: "Fudamizu" },
    { id: "flamecard", name: "Flame Card", form: "Fudahomura" }, { id: "earthcard", name: "Earth Card", form: "Fudaiwa" },
    { id: "thundercard", name: "Thunder Card", form: "Fudarai" }, { id: "shadowcard", name: "Shadow Card", form: "Fudakage" },
    { id: "snowcard", name: "Snow Card", form: "Fudayuki" }, { id: "starcard", name: "Star Card", form: "Fudahikari" },
  ];
  for (const c of CARDS) {
    TB.ITEMS[c.id] = { name: c.name, desc: "One of Kotone's grandma's weather cards. Use it on a Fudalet and it becomes " + c.form + ".", price: 2000,
      fieldUse: async () => {
        const list = S().party.filter((m) => TB.CREATURES[m.species].name === "Fudalet");
        if (!list.length) { await say(S().box.some((m) => TB.CREATURES[m.species].name === "Fudalet") ? "(The card hums. Your Fudalet is in Storage. Put it in your party first.)" : "(The card hums. It's waiting for a Fudalet. Kotone in Petalfall gives one to anyone who helps her.)"); return; }
        const m = list[0];
        const p = await choose(["Yes", "Not yet"], "Use the " + c.name + " on " + TB.monName(m) + "? It becomes " + c.form + " for good.");
        if (p !== 0) return;
        if (await D.ascendTo(m, c.form)) { S().bag[c.id]--; if (!S().bag[c.id]) delete S().bag[c.id]; }
      } };
  }
  const cardFlag = (c) => "SAK_CARD_" + c.id.toUpperCase();
  const cardsFound = () => CARDS.slice(0, 7).filter((c) => f(cardFlag(c))).length;
  async function gotCard(c) { set(cardFlag(c)); TB.give(c.id, 1); await notice("Found the " + c.name.toUpperCase() + "! (" + cardsFound() + " of 7)"); TB.save(); }

  // ======================================================================
  //  THE KIZUNA BROADCAST TOWER (up)
  // ======================================================================
  const TW = { floor: "#d8dce8", floor2: "#c0c6d6", wall: "#3a3a5a", carpet: "#2a3a6a", tall: "#7a7a8a", battleBg: "city" };
  const towerEnc = { rate: 0.1, table: [["Mechakko", 36, 38, 3], ["Tinkerbeetle", 36, 38, 3], ["Syncotl", 37, 39, 2], ["Kaerimu", 37, 39, 1]] };
  D.dungeon({
    id: "sak_tower", name: "Kizuna Broadcast Tower", realm: "Sakuraden", kit: "TILE-DEEP-SAK-01", theme: TW, up: true, exitStairs: true,
    entrance: { map: "kz_tower", x: 9, y: 3, exact: true, look: "stairs", label: "Stairs", cond: () => !!S().bag.towerpass,
      blockedText: ["(The stairwell door is locked. A sign: 'STAFF ONLY. Ask the Station Chief.')"] },
    floors: [
      { id: "sak_tw1", name: "Broadcast Tower, Floor 10", banner: "Floor 10: the Studios",
        map: [
          "WWWWWWWWWWWWWWWWWWWW",
          "WEFFFFWFFFFFFFWFFFSW",
          "WFFFFFWFKKFFKKWFFFFW",
          "WFF1FFFFFFFFFFFFF2FW",
          "WFFFFFWFFTTTTFWFFFFW",
          "WWWFWWWWWWFWWWWWWGWW",
          "WFFFFFFFF\"\"\"\"FFWFFFW",
          "WSFFTTFFF\"3\"\"FFWFF>W",
          "WFFFFFFFF\"\"\"\"FFGFFFW",
          "WWWWWWWWWWWWWWWWWWWW",
        ],
        enc: towerEnc, gateText: "(Studio shutters, down for the night. Two power switches on this floor would lift them.)",
        openText: "(The studio lights blaze on. Every shutter on Floor 10 rolls up. A tiny laugh track plays. Then stops.)",
        spots: {
          1: { trainer: { id: "dp_static1", name: "GRUNT STATIC", sight: 3, team: () => D.team([["Syncotl", 36], ["Kiseikani", 36]]),
            intro: ["Kzzt. Visitor. Visitor on the stairs.", "You can't come up. The Inspector is broadcasting."], winLines: ["Kzzzzt. That was... a strong signal."], prize: 2400 }, look: L.grunt, dir: "right" },
          2: { trainer: { id: "dp_filler1", name: "GRUNT FILLER", sight: 3, team: () => D.team([["Ringobat", 36], ["Kaerimu", 37]]),
            intro: ["Yeah! Visitor on the stairs!", "...Did I already say that? I feel like I say things twice."], winLines: ["I lost! ...Did I already say that?"], prize: 2400 }, look: L.grunt, dir: "left" },
          3: { trainer: { id: "dp_stagehand", name: "STAGEHAND MOE", sight: 2, team: () => D.team([["Tobikko", 37], ["Mechakko", 37]]),
            intro: ["The Inspector said 'stand by.' I've been standing by for six hours. My legs are asleep. BATTLE."], winLines: ["Okay. I'm going to sit down now. Forever."], prize: 2200 }, look: L.challenger2, dir: "up" },
        } },
      { id: "sak_tw2", name: "Broadcast Tower, Floor 20", banner: "Floor 20: the Control Rooms",
        map: [
          "WWWWWWWWWWWWWWWWWWWW",
          "W<FFFFWkFFFFWFFFF$FW",
          "WFFFFFWFFFFFWFF>FFFW",
          "WFF1FFDFF2FFDFFFFFFW",
          "WFFFFFWFFFFFWFFFF3FW",
          "WWWFWWWWWWWWWWWWWWWW",
          "WFFFFFFFF\"\"kFFFFFFFW",
          "WFKKFFFTTTTFFFKKFFFW",
          "WFFFFFFFF\"\"FFFFFFHFW",
          "WWWWWWWWWWWWWWWWWWWW",
        ],
        enc: towerEnc, chests: [{ item: "gildedink", n: 2 }],
        spots: {
          1: { sign: ["FLOOR 20. Control rooms. Keycards are kept in the break room (downstairs corridor) and the edit suite."] },
          2: { trainer: { id: "dp_editor", name: "VIDEO EDITOR NAO", sight: 2, team: () => D.team([["Dougukoa", 37], ["Kaerimu", 37], ["Syncotl", 38]]),
            intro: ["I edit the evening news. Tonight it's just a grey card. I've never been so bored. Battle me. Please."], winLines: ["That was the most exciting footage I've seen all week."], prize: 2600 }, look: L.salary, dir: "down" },
          3: { trainer: { id: "dp_static2", name: "GRUNT STATIC", sight: 3, team: () => D.team([["Kiseikani", 38], ["Syncotl", 38]]),
            intro: ["Kzzt. You again. The Inspector said to stall you.", "Stalling. I'm stalling. Is it working?"], winLines: ["Kzzt. Not working."], prize: 2600 }, look: L.grunt, dir: "left" },
        } },
      { id: "sak_tw3", name: "Broadcast Tower, Floor 30", banner: "Floor 30: the Transmitter Room",
        map: [
          "WWWWWWWWWWWWWWWWWWWW",
          "W<FF1FFFFFFFFFFFFFFW",
          "WFFFSFFFFSFFFFSFFFFW",
          "WFFFFFFFFFFFFF2FFFFW",
          "WWWWWWWWWWGWWWWWWWWW",
          "WFFFFF\"\"\"\"FFFFFFFFFW",
          "WFFKKF\"3\"\"FFFFFKKFFW",
          "WFFFFF\"\"\"\"F>FFFFFFFW",
          "WWWWWWWWWWWWWWWWWWWW",
        ],
        enc: towerEnc, order: [2, 0, 1], numbered: true,
        gateText: "(A blast door. The three transmitter dials on this floor must be turned on in the right order.)",
        wrongText: "(BZZT! The transmitters whine and all three dials spin back to OFF. Wrong order. The engineer's note by the stairs might help.)",
        openText: "(The transmitters hum in harmony. The blast door grinds open. The stairs to the roof are beyond.)",
        spots: {
          1: { sign: ["ENGINEER'S NOTE, taped to the wall:", "'Warm-up order for the transmitters: start at the FAR end. Then go back to the beginning. The middle one always goes LAST. —Oto'"] },
          2: { trainer: { id: "dp_filler2", name: "GRUNT FILLER", sight: 3, team: () => D.team([["Kaerimu", 38], ["Ringobat", 38], ["Kiseikani", 38]]),
            intro: ["The Inspector is on the roof. I'm guarding the dials. I'm guarding the dials."], winLines: ["I said it twice and it still didn't work."], prize: 2800 }, look: L.grunt, dir: "down" },
          3: { trainer: { id: "dp_cablekid", name: "CABLE TECH SUZUME", sight: 2, team: () => D.team([["Tinkerbeetle", 38], ["Mechakko", 39]]),
            intro: ["Every cable in this tower goes somewhere. Mine goes to a battle!"], winLines: ["Unplugged. Totally unplugged."], prize: 2600 }, look: L.challenger3, dir: "up" },
        } },
      { id: "sak_tw4", name: "Broadcast Tower, the Antenna", banner: "The Antenna Roof", battleBg: "night",
        map: [
          "WWWWWWWWWWWWWWW",
          "WccccccccccccCW",
          "WcFFFFF1FFFFFcW",
          "WcFFFFFFFFFFFcW",
          "WcF2FFFFFFFF3cW",
          "WcFFFFFFFFFFFcW",
          "WcFFFFF<FFFFFcW",
          "WWWWWWWWWWWWWWW",
        ].map((r) => r.replace("C", "c")),
        enc: null,
        spots: {
          1: { npc: true, id: "dp_hiatus_roof", look: L.hiatus, dir: "down", cond: () => (f("SAK_S09_START") && !f("SAK_HIATUS_MET")) || (f("SAK_LASTREEL") && !f("SAK_HIATUS_DONE")), talk: () => SAK.roof() },
          2: { npc: true, id: "dp_kage_roof", look: L.kage, dir: "right", cond: () => f("SAK_LASTREEL") && !f("SAK_HIATUS_DONE"), talk: async () => { await say("KAGE", "I'll hold the stairs. Go finish his episode."); } },
          3: { sign: ["THE ANTENNA. Every screen in Sakuraden listens to this one."] },
        } },
    ],
  });

  // ======================================================================
  //  THE RERUN ARCHIVE (down, under the tower)
  // ======================================================================
  const AR = { floor: "#5a5a68", floor2: "#4a4a58", wall: "#26222e", carpet: "#6a2a3a", tall: "#6a6a74", battleBg: "night" };
  const arEnc = { rate: 0.1, table: [["Kaerimu", 38, 40, 3], ["Ringobat", 38, 40, 3], ["Mukaru", 38, 40, 2], ["Kiseikani", 39, 41, 2], ["Syncotl", 39, 41, 1]] };
  const reelDone = (n) => f("SAK_ARC_CH" + n);
  function reelCase(n, show) {
    return { obj: true, draw: (px, py, t) => {
      const c = TB.ctx, on = reelDone(n);
      if (TB.artDeep && TB.artDeep(TB.MAPS["sak_ar" + n], on ? "reel_on" : "reel_off", px, py)) return;
      TB.rr(px + 8, py + 8, 48, 48, 8, on ? "#ffd36a" : "#9a9aa8", "#2a2030", 3);
      c.fillStyle = on ? "#e0507a" : "#6a6a74"; c.beginPath(); c.arc(px + 32, py + 32, 14, 0, 7); c.fill();
      if (on) { c.fillStyle = "rgba(255,240,170," + (0.3 + Math.sin(t * 4) * 0.2) + ")"; c.beginPath(); c.arc(px + 32, py + 32, 26, 0, 7); c.fill(); }
    }, use: async () => {
      if (reelDone(n)) { await say("(The reels spin in full color. " + show + " is back on the air.)"); return; }
      if (!f("SAK_ARC_GUARD" + n)) { await say("(A grey reel case. The archive guard on this floor won't let you near it.)"); return; }
      set("SAK_ARC_CH" + n);
      await say("(You open the case. The grey reels inside flush with color, one by one. " + show + " is back on the air!)");
      await say("(Somewhere far above, in Kizuna City, a kind of Echo stops flickering.)");
      TB.save();
    } };
  }
  const guard = (n, o) => ({ trainer: Object.assign({ sight: 3, prize: 3000 }, o, { id: "dp_arc_guard" + n, onWin: async () => { set("SAK_ARC_GUARD" + n); } }), look: o.look || L.grunt, dir: o.dir || "down" });
  D.dungeon({
    id: "sak_archive", name: "The Rerun Archive", realm: "Sakuraden", kit: "TILE-DEEP-SAK-02", theme: AR, exitStairs: true,
    entrance: { map: "kz_tower", x: 1, y: 3, exact: true, look: "stairs", label: "Basement", cond: () => f("SAK_ARCHIVE_OPEN"),
      blockedText: ["(A steel door marked 'BASEMENT. NO ADMITTANCE.' It doesn't even have a handle on this side.)"] },
    enc: arEnc,
    floors: [
      { id: "sak_ar0", name: "The Rerun Archive", banner: "The Rerun Archive",
        map: [
          "WWWWWWWWWWWWWWWWWW",
          "WEFFKKFFKKFFKKFFFW",
          "WFFFFFFFFFFFFFFFFW",
          "WFKKFF1FKKFFKKFFFW",
          "WFFFFFFFFFFFFF2FFW",
          "WFKKFFKKFFKKFFKKFW",
          "WFFFFFFFFFFFFFFF>W",
          "WWWWWWWWWWWWWWWWWW",
        ],
        enc: null,
        spots: {
          1: { sign: ["RERUN ARCHIVE. ALL PROGRAMS ON HIATUS.", "Below: five channels. CH 1 The Big Game. CH 2 Steel Giants. CH 3 Sparkle Stage. CH 4 Midnight Alley. CH 5 The Long Road."] },
          2: { npc: true, id: "dp_oto_arc", look: L.oto, dir: "left", talk: async () => {
            await say("OTO", "In three, two... I didn't even know my tower HAD a basement.");
            await say("OTO", "Those reels are old Sakuraden stories. Every one of them is paused. Restore each channel's reel case and they'll play again.");
            if (f("SAK_LASTREEL")) await say("OTO", "You found the Last Reel! He's on the antenna. Go!");
          } },
        } },
      { id: "sak_ar1", name: "Channel 1: The Big Game", banner: "CH 1: The Big Game", battleBg: "city",
        map: [
          "WWWWWWWWWWWWWWWWWW",
          "W<FFFFFFFFFFFFFFSW",
          "WFFFFFFFFFFFFSFFFW",
          "WcccccccFccccccccW",
          "WFFFF1FFFFFFFFFFFW",
          "WSFFFFFFFFFFFFFFFW",
          "WWWWWWGWWWWWWWWWWW",
          "WFFF2FFFFFFFFFFFFW",
          "WFFFFFFFFFFFF3F>FW",
          "WWWWWWWWWWWWWWWWWW",
        ],
        gateText: "(A volleyball net, stretched tight across the door. Three scoreboard switches on this floor would drop it.)",
        openText: "(DING DING DING! All three scoreboards light up. The net drops. The crowd noise comes back, in black and white.)",
        downCond: () => reelDone(1), downText: ["(The stairs down are taped off: 'CHANNEL 1 ON HIATUS.' The reel case on this floor must be restored first.)"],
        spots: {
          1: { sign: ["THE BIG GAME. Episode 1: 'Three Points to Victory.' Find all three scoreboards!"] },
          2: guard(1, { name: "GRUNT STATIC", team: () => D.team([["Tobikko", 39], ["Dankuroo", 39]]), intro: ["Kzzt. This channel is on hiatus. Foul! You're in the foul zone!"], winLines: ["Kzzt. Foul. ...No, that was fair. Kzzt."], dir: "right" }),
          3: reelCase(1, "The Big Game"),
        } },
      { id: "sak_ar2", name: "Channel 2: Steel Giants", banner: "CH 2: Steel Giants", battleBg: "hangar",
        map: [
          "WWWWWWWWWWWWWWWWWW",
          "W<FFFF1FFFFFFFFFFW",
          "WFFSFFFFFSFFFFSFFW",
          "WFFFFFFFFFFFFFFFFW",
          "WKKFFKKFFKKFFKKFFW",
          "WWWWWWWWGWWWWWWWWW",
          "WFFF2FFFFFFFFFF3FW",
          "WFFFFFF\"\"\"FFFFF>FW",
          "WWWWWWWWWWWWWWWWWW",
        ],
        order: [1, 2, 0], numbered: true,
        gateText: "(A hangar door, sealed. Three generators on this floor must be powered in the right order.)",
        wrongText: "(The generators sputter and die. Wrong order. Follow the cables: the pilot's chalkboard explains them.)",
        openText: "(VRRRRMMM. The generators roar in order. The hangar door rumbles open. Grey robots in the corners turn silver.)",
        downCond: () => reelDone(2), downText: ["(Taped off: 'CHANNEL 2 ON HIATUS.' Restore this floor's reel case first.)"],
        spots: {
          1: { sign: ["A PILOT'S CHALKBOARD: 'Steel Giants start-up, from the show: the giant's HEART (middle) wakes first.", "Then its RIGHT arm. The LEFT arm always comes last, because it's the shy one.'"] },
          2: guard(2, { name: "GRUNT FILLER", team: () => D.team([["Kuwabot", 39], ["Dougukoa", 40]]), intro: ["Mecha up. Mecha up."], winLines: ["Mecha down. Mecha down."], dir: "right" }),
          3: reelCase(2, "Steel Giants"),
        } },
      { id: "sak_ar3", name: "Channel 3: Sparkle Stage", banner: "CH 3: Sparkle Stage", battleBg: "city",
        map: [
          "WWWWWWWWWWWWWWWWWW",
          "W<FFFFFFFF1FFFFFFW",
          "WFFFFFFFFFFFFFFFFW",
          "WWWWWWWRWWWWWWWWWW",
          "WFFFFFFFFFFFFFFFFW",
          "WFFFFFFFFFFFFFFFFW",
          "WWWWWWWWWWWRWWWWWW",
          "WFF2FFFFFFFFFFFFFW",
          "WFFFFFFFFFFFFFFFFW",
          "WWWWWWWWWWWWWRWWWW",
          "WFFFFFFFFFFF3F>FFW",
          "WWWWWWWWWWWWWWWWWW",
        ],
        riddles: [
          { who: "STAGE CURTAIN", q: ["(A grey curtain hums the first notes of the Sparkle Stage theme song. The spotlight wants a color.)", "♪ 'When the stage goes dark, the FIRST light is the color of a cherry blossom...' ♪"], options: ["Pink", "Gold", "Blue"], answer: 0, right: "(The spotlight turns PINK. The curtain sweeps aside.)" },
          { who: "STAGE CURTAIN", q: ["♪ '...the SECOND light is the color of the sea at night...' ♪"], options: ["Green", "Deep blue", "White"], answer: 1, right: "(DEEP BLUE. The curtain rises. A crowd of grey Futapen fans starts glowing.)" },
          { who: "STAGE CURTAIN", q: ["♪ '...and the LAST light is a star that never stops. Sing it with me!' ♪"], options: ["Gold", "Red", "Purple"], answer: 0, right: "(GOLD. The whole stage sparkles. The song finishes. Somewhere, a crowd cheers.)" },
        ],
        downCond: () => reelDone(3), downText: ["(Taped off: 'CHANNEL 3 ON HIATUS.' Restore this floor's reel case first.)"],
        spots: {
          1: { sign: ["SPARKLE STAGE. 'Every episode ends with the same song. Pink, deep blue, gold. Sing along!'"] },
          2: guard(3, { name: "GRUNT LAUGH-TRACK", look: L.laughtrack, team: () => D.team([["Mejiru", 40], ["Futapen", 40]]), intro: ["HA HA HA! A magical-girl stage! HA HA! ...I don't think it's funny. I just laugh."], winLines: ["HA HA— okay, that song was actually good. I'm laughing because I'm happy this time."], dir: "right" }),
          3: reelCase(3, "Sparkle Stage"),
        } },
      { id: "sak_ar4", name: "Channel 4: Midnight Alley", banner: "CH 4: Midnight Alley", dark: true, light: 150,
        map: [
          "WWWWWWWWWWWWWWWWWWWW",
          "W<FFFFFWFFFFFFFWFFkW",
          "WFFFFFFWFFTTFFFWFFFW",
          "WFFF\"\"FDFFFFFFFDFFFW",
          "WFFF\"\"FWFF1FFFFWWFWW",
          "WWWFWWWWWWWWWWWWWFFW",
          "WkFFFFFF\"\"\"\"FFFFFkFW",
          "WFFTTFFF\"2\"\"FFFFTTFW",
          "WWWWWWWWWWDWWWWWWWWW",
          "W3FFFFFFFFFFFFFFF>FW",
          "WWWWWWWWWWWWWWWWWWWW",
        ],
        downCond: () => reelDone(4), downText: ["(Taped off: 'CHANNEL 4 ON HIATUS.' Restore this floor's reel case first.)"],
        spots: {
          1: { sign: ["MIDNIGHT ALLEY. A street of closed shops in the dark. Every door is locked. Somebody dropped keys around here."] },
          2: guard(4, { name: "ARCHIVE GUARD", team: () => D.team([["Mukaru", 40], ["Kiseikani", 41]]), intro: ["Who's there? Nobody comes down to Channel 4. Not since the show went off the air."], winLines: ["Go on, then. Put the lights back on."], dir: "up" }),
          3: reelCase(4, "Midnight Alley"),
        } },
      { id: "sak_ar5", name: "Channel 5: The Long Road", banner: "CH 5: The Long Road", battleBg: "sakura",
        map: [
          "WWWWWWWWWWWWWWWWWWWWWW",
          "WFFFFWKKTKKWFFFFFFFFFW",
          "WF6FFWF7F8FWFFFFFFFFFW",
          "WFFFFFFFFFFRFFFFFFFFFW",
          "WFFFFWF9FFFWFF2FFFFFFW",
          "WWWWWWWWWWWWWWWFFFFFFW",
          "W====================W",
          "W=1==========<=====5=W",
          "W====================W",
          "WWWWWWWWWWWWWWWWWWWWWW",
        ].map((r) => r.replace(/=/g, "F")),
        enc: null,
        riddles: [
          { who: "A SIGN ON THE DOOR", q: ["HIATUS'S OFFICE. A question is painted on the door:", "'The Long Road loops forever. How do you reach the end of a road that won't end?'"], options: ["Run faster", "Walk it backward", "Give up and stand by"], answer: 1, right: "(The door clicks. You walked the road backward, the way the old samurai show always ended. It opens.)", wrong: "(The paint flickers: 'PLEASE STAND BY.' The door stays shut.)" },
        ],
        spots: {
          1: { sign: ["THE LONG ROAD. 'A samurai walks home at sunset. The road loops. He never arrives.'", "(Scratched under it: 'He only gets home in the last episode. He turns around.')"] },
          2: guard(5, { name: "ARCHIVE GUARD", team: () => D.team([["Sakasagi", 41], ["Spinoose", 41]]), intro: ["The road is long. The guard is longer. ...That didn't make sense. Battle."], winLines: ["Walk on, traveler."], dir: "down" }),
          5: { obj: true, draw: () => {}, use: async () => { await say("(The road goes on east. And on. And... you're back where you started.)"); } },
          6: reelCase(5, "The Long Road"),
          7: { obj: true, use: () => memo(1) }, 8: { obj: true, use: () => memo(2) }, 9: { obj: true, use: () => memo(3) },
        } },
    ],
  });
  // the Long Road loops: walk east past the guard and you're back at the start
  TB.MAPS.sak_ar5.triggers.push({ x: 20, y: 6, w: 1, h: 3, run: async () => {
    await TB.fade(200, true); TB.world.load("sak_ar5", 14, 7, "right"); await TB.fade(200, false);
    await say("(The road loops. The sunset looks exactly the same. You're back where you started.)");
  } });
  async function memo(n) {
    const M = [
      ["MEMO 1: 'Night shift, week 1. Nobody else works nights. Watched an old show on the monitors: Comet Courier. It's about a girl who delivers mail between stars. I love it.'"],
      ["MEMO 2: 'Week 30. Comet Courier is my favorite thing in the world. Two episodes left.'", "MEMO 3: 'Week 31. They cancelled it. No final episode. It just stopped. I never got to see if she made the last delivery.'"],
      ["MEMO 4: 'If no show ever ends, no show can ever be cancelled. Nobody ever has to feel like this. The Editor says he agrees.'"],
    ][n - 1];
    for (const l of M) await say(l);
    set("SAK_MEMO_" + n);
    if (n === 3 && !f("SAK_LASTREEL")) {
      await say("(On the shelf behind the TV: one grey film case, sealed with tape. A label in shaky handwriting: 'COMET COURIER, EPISODE 52. NEVER AIRED.')");
      if (![1, 2, 3, 4, 5].every(reelDone)) { await say("(You can't reach it. The shelf is held shut by five grey reel-locks. Restore every channel first.)"); return; }
      set("SAK_LASTREEL"); TB.give("lastreel", 1); TB.give("masterink", 1);
      await notice("Found THE LAST REEL! (And a Master Ink, tucked behind it.)");
      await say("OTO (Pageturner)", "...Oh. He really loved that show. I remember it. It was cancelled when I was a kid.");
      await say("OTO (Pageturner)", "We had the last episode in the vault the whole time. It just never got broadcast. He's on the antenna. Bring that reel!");
      TB.save();
    }
  }

  // ======================================================================
  //  SKULL COVE GROTTO (Nanami's treasure)
  // ======================================================================
  const GR = { floor: "#b8a888", floor2: "#a49474", wall: "#4a5a6a", carpet: "#3a7ab8", tall: "#6a9a8a", water: "#2a6a9a", battleBg: "night" };
  const grEnc = { rate: 0.12, table: [["Ottskip", 26, 29, 3], ["Spongelet", 26, 29, 3], ["Kakkingo", 27, 29, 2], ["Buccotter", 28, 30, 1]] };
  D.dungeon({
    id: "sak_grotto", name: "Skull Cove Grotto", realm: "Sakuraden", kit: "TILE-DEEP-SAK-03", theme: GR, enc: grEnc,
    smash: ["Brawl", "Stone", "Ki", "Metal", "Tide"], smashText: "A barnacle-crusted boulder blocks the tunnel.",
    entrance: { map: "shiokaze", x: 2, y: 17, exact: true, look: "cave", label: "Sea Cave", cond: () => !!S().bag.treasuremap,
      blockedText: ["(A low sea cave under the cliffs. The tide rushes in and out. You'd want a map before going in there.)"] },
    floors: [
      { id: "sak_sc1", name: "Skull Cove Grotto: Gull Rock", banner: "Gull Rock",
        map: [
          "WWWWWWWWWWWWWWWWWWWW",
          "WE\"\"FFF~~~~~FFFFFFFW",
          "W\"\"FFFF~~~~~FF1FFF$W",
          "WFFFFFFFF~~FFFFFFFFW",
          "W~~~FFFFFFFFFF~~~~~W",
          "W~~~~FFF2FFFF~~~~~~W",
          "WWWWWWWWWRWWWWWWWWWW",
          "WFFFFFFF\"\"\"FFFFFF>FW",
          "WWWWWWWWWWWWWWWWWWWW",
        ],
        chests: [{ item: "riceball", n: 3 }],
        riddles: [{ who: "A CRATE (crayon writing)", q: ["'RIDDLE OF GULL ROCK! What has a straw hat and no head?'"], options: ["A pirate in a storm", "A scarecrow on vacation", "A very sad hat"], answer: 1,
          right: "(The crate pops open. Inside: a rope ladder down. Also a note: 'CORRECT! I wrote this one. -N.')", wrong: "(Nothing happens. A tiny crayon frowny face appears on the crate. You're sure it wasn't there before.)", after: async () => { set("SAK_NAN_RIDDLE"); } }],
        spots: {
          1: { trainer: { id: "dp_bilge1", name: "BILGE BROTHER BO", sight: 3, team: () => D.team([["Kakkingo", 27], ["Ottskip", 27]]),
            intro: ["Arr! The Bilge Brothers are after the Strange Fruit too! Walk the plank! ...There's no plank. Battle!"], winLines: ["Arr. That's a lot of arr for nothing."], prize: 1500 }, look: L.bilge, dir: "down" },
          2: { sign: ["(Carved in the rock, very old: 'CAPTAIN SHIRO'S CREW WAS HERE. ALL FIVE OF US. THE FRUIT IS FOR THE ONE WHO SHARES.')"] },
        } },
      { id: "sak_sc2", name: "Skull Cove Grotto: Turtle Hollow", banner: "Turtle Hollow", dark: true, light: 170,
        map: [
          "WWWWWWWWWWWWWWWWWWWW",
          "W<FFF~~~FFFFFF~~~FFW",
          "WFFFF~~~FF1FFF~~~FFW",
          "WFF\"\"FFFFFFFFFFFX>FW",
          "WFF\"\"FFF~~~~FFFFWWWW",
          "W~~~~FFF~~~~FF2FFF$W",
          "W~~~~FFFFFFFFFFFFFFW",
          "WWWWWWWWWWWWWWWWWWWW",
        ],
        chests: [{ item: "fineink", n: 3 }],
        spots: {
          1: { npc: true, id: "dp_buccotter", look: {}, dir: "down", cond: () => !f("SAK_NAN_TURTLE"),
            drawFn: (px, py, t) => TB.drawCreature(TB.findSpecies("Buccotter"), "front", px - 8, py - 20 + Math.sin(t * 2) * 2, 80),
            talk: async () => {
              await say("(A big Buccotter is asleep across the path, a red headband on its brow. It opens one eye. It wants a duel.)");
              const r = await D.wild("Buccotter", 30, { respect: true });
              if (r === "win" || r === "caught") { set("SAK_NAN_TURTLE"); await say("(The Buccotter salutes you with one flipper and waddles off into the dark water.)"); await say("CAPTAIN NANAMI (from the ladder)", "It saluted you! That's PIRATE RESPECT!"); }
            } },
          2: { trainer: { id: "dp_bilge2", name: "BILGE BROTHER BAZ", sight: 3, team: () => D.team([["Buccotter", 28], ["Spongelet", 28], ["Kakkingo", 29]]),
            intro: ["My brother Bo said you were tough. Bo says everyone is tough. Bo's a big baby."], winLines: ["...Okay, Bo was right. Don't tell Bo."], prize: 1700 }, look: L.bilge, dir: "left" },
        } },
      { id: "sak_sc3", name: "Skull Cove Grotto: Skull Cove", banner: "Skull Cove",
        map: [
          "WWWWWWWWWWWWWWWWWW",
          "W<FFFFFFF~~~~~~~~W",
          "WFFFFF\"\"\"F~~~~~~~W",
          "WFF1FF\"\"\"FFF~~~~~W",
          "WFFFFFFFFFFFFF2FFW",
          "W~~~FFFFFFFFFFFFFW",
          "W~~~~~FF3FFFFF4FFW",
          "WWWWWWWWWWWWWWWWWW",
        ],
        spots: {
          1: { trainer: { id: "dp_bilge3", name: "BILGE BOSS BARNABY", sight: 3, team: () => D.team([["Buccotter", 29], ["Kakkingo", 29], ["Ottskip", 30], ["Spongelet", 30]]),
            intro: ["So. You got past Bo and Baz. I'm Barnaby, the oldest Bilge. The Strange Fruit is MINE.", "My grandpa sailed with Captain Shiro! He said the fruit was his by rights! ...He also said a lot of things."],
            winLines: ["Fine! FINE. Take your fruit. Grandpa always said Shiro was the better captain anyway."], prize: 2400,
            after: ["My grandpa was in Shiro's crew. He left before the end. I think he always wished he hadn't."] }, look: L.bilge, dir: "right" },
          2: { obj: true, draw: (px, py) => TB.DEEP_DRAW.chest(TB.MAPS.sak_sc3, f("SAK_NAN_CHEST"), px, py), use: () => SAK.skullChest() },
          3: { sign: ["(A skull-shaped rock. Under it, in old paint: 'TURN BACK. The treasure is not what you think. It is better. -S.')"] },
          4: { npc: true, id: "dp_nanami_cove", look: L.pirate, dir: "left", cond: () => f("SAK_NAN_CHEST") && !f("SAK_NAN_DONE"), talk: () => SAK.nanamiCove() },
        } },
    ],
  });

  // ======================================================================
  //  STORY
  // ======================================================================
  const SAK = {
    // ---------- SAK-D1: Please Stand By ----------
    async oto() {
      if (!f("SAK_S09_START")) {
        await say("(Every billboard and screen in Kizuna City shows the same grey card: PLEASE STAND BY. A soft hum fills the street.)");
        await say("NOODLE STALL HIROSHI", "My cooking show! I was watching my own cooking show! It's GONE!");
        await say("(A Tsubajet flies past overhead. For one second it flickers grey, like a bad signal. Then it's fine again.)");
        const c = await choose(["Did that Echo just... flicker?", "Where's the signal coming from?"]);
        if (c === 0) await say("(Another one flickers. A Mechakko in a shop window goes grey and back.)"); else await say("(Every antenna in the city points at the tall tower downtown.)");
        await lines("OTO", ["In three, two... HELP! Sorry. I'm Oto, the Station Chief. Someone took over my tower!", "Grey hoodies. Antenna hats. They're sending a 'stand by' signal to the whole Realm.",
          "And it's not just screens. The little Echoes are flickering. The signal puts stories on pause.", "If it runs all night, they might stay paused. Here's a Tower Pass. The elevator's locked, so it's stairs. Thirty floors. Sorry."]);
        TB.give("towerpass", 1); set("SAK_S09_START");
        await notice("Got the TOWER PASS! New side quest: Please Stand By. (Menu > Journal > Side Quests)");
        TB.save(); return;
      }
      if (!f("SAK_HIATUS_MET")) { await say("OTO", "The stairs are in the lobby. Floor 10, 20, 30, then the antenna. Go, go, go! ...Please."); return; }
      if (!f("SAK_LEDGER_DONE")) { await say("OTO", "The screens are back! For now. Kage said to meet him in Kagemori Forest. Something about a notebook."); return; }
      if (!f("SAK_ARCHIVE_OPEN")) {
        await lines("OTO", ["Kage told me everything. A notebook that pauses people. Hiatus said 'the Archive.'", "I checked the old blueprints. There's a basement under my tower. A whole floor of film. I've unlocked the steel door in the lobby.",
          "Be careful. If it's anything like the old shows down there, it's going to be weird."]);
        set("SAK_ARCHIVE_OPEN"); await notice("The Rerun Archive is open. (Kizuna Broadcast Tower Lobby, the basement stairs)"); TB.save(); return;
      }
      if (!f("SAK_LASTREEL")) { await say("OTO", "Five channels. Restore every reel case. And Hiatus has an office down there somewhere. I'd love to know what he's been watching."); return; }
      if (!f("SAK_HIATUS_DONE")) { await say("OTO", "He's back on the antenna. Every screen in Sakuraden is about to go grey. Bring that reel!"); return; }
      await say("OTO", "Late Night Reruns, with Hiatus. Our best ratings in twenty years. In three, two... thank you.");
    },
    async roof() {
      if (!f("SAK_HIATUS_MET")) {
        await say("(The antenna glows grey. A tall Redactor with a TV-screen visor stands at a control desk.)");
        await lines("HIATUS", ["We interrupt this adventure for an important announcement.", "Good evening. I am Inspector Hiatus. Redactors, late-night department.",
          "You fixed the main story. Congratulations. Kage quit. Very touching.", "But Sakuraden has hundreds of little stories. In alleys. In clubs. In rice paddies. Odd little episodes nobody finishes.", "I am placing them all... on hiatus."]);
        const c = await choose(["What's a hiatus?", "Why would you do that?"]);
        if (c === 0) await say("HIATUS", "A break. A long one. Like when a show stops and never comes back.");
        else await say("HIATUS", "Because when a show stops, you never have to see it end. Nobody gets sad.");
        await say("HIATUS", "Think of it as a kindness. No endings. No goodbyes. Just... stand by.");
        await say("(Pink smoke. Someone drops from the antenna. Navy scarf. Ninja wrap. Kage.)");
        await say("KAGE", "...That's the worst kindness I've ever heard.");
        await say("HIATUS", "Ah. The former Admin. You're not on my schedule.");
        await say("KAGE", "I'm not on ANYONE'S schedule now. {PLAYER}. Two on one?");
        const ok = await D.battle({ name: "INSPECTOR HIATUS", look: L.hiatus, team: [["Ringobat", 38], ["Syncotl", 38], ["Kiseikani", 39]], bg: "night", prize: 4500,
          intro: ["Two on one? How very Sakuraden. How very predictable."], win: ["...Technical difficulties. We'll be right back."], lose: ["Thank you for watching. Please come again."],
          rules: { onTurn: D.partner("KAGE", "Kagetsune", { first: "I've got your back. Don't look at me. Ninja rule." }) } });
        if (!ok) { await say("KAGE", "(at the inn) I carried you down thirty floors. Don't tell the kids I'm tired."); return; }
        await say("(Hiatus presses a button on his clipboard. The antenna dims. The grey screens across the city blink off.)");
        await lines("HIATUS", ["One antenna. I have others. And I have the Archive.", "This program will continue... at a later date."]);
        await say("(He steps into a grey screen hanging in the air. It switches off behind him like an old TV.)");
        await lines("KAGE", ["I knew him. Sort of. He worked nights. Nobody ever saw him at meetings.", "He used to watch old shows on the security monitors. Alone. Every night.",
          "...I know what that's like. Something's wrong in Kagemori, too. The kids sent a crow. Meet me at the training log."]);
        set("SAK_HIATUS_MET"); TB.give("gildedink", 3); await notice("Got 3 Gilded Ink!"); TB.save(); return;
      }
      // the finale
      await say("(Night wind. Every light in Kizuna City is grey. Hiatus stands at the control desk, hand on a huge switch: ALL PROGRAMS: OFF.)");
      await lines("HIATUS", ["We interrupt this adventure for the final time.", "You broke my antenna. Restored my Archive. Read my... memos.", "Every time you fix something, it gets another episode. And every episode is one step closer to an ending.", "Do you know what an ending is? It's a goodbye that nobody asked for."]);
      const c = await choose(["Endings aren't goodbyes. They're how a story keeps.", "Someone cancelled your favorite show."]);
      if (c === 0) await say("HIATUS", "Keeps? Nothing keeps. It just stops.");
      else await say("HIATUS", "...You read the memos. You weren't supposed to read the memos.");
      await say("HIATUS", "Enough talk. This program is ending. Not the way you want.");
      const ok = await D.battle({ name: "INSPECTOR HIATUS", look: L.hiatus, team: [["Ringobat", 41], ["Kiseikani", 41], ["Kaerimu", 41], ["Syncotl", 42]], bg: "night", prize: 6000,
        intro: ["Please stand by."], win: ["...Signal lost."], lose: ["Thank you for watching."],
        rules: {
          hud: (B) => "PLEASE STAND BY in " + (3 - ((B.turn || 0) % 3)) + " turn" + (3 - ((B.turn || 0) % 3) === 1 ? "" : "s"),
          onTurn: async (B) => {
            if (B.turn === 1) await say("KAGE (from the stairs)", "Every third turn he pauses whoever's out! Switch to a fresh Echo when it happens!");
            if (B.turn % 3 === 0) {
              B.meStages.atk = Math.max(-6, B.meStages.atk - 1); B.meStages.def = Math.max(-6, B.meStages.def - 1);
              await say("HIATUS", "Stand by. Stand BY.");
              await say("(The screens flicker. " + TB.monName(B.me) + " goes grey for a moment. Its Attack and Defense fall!)");
            }
          },
        } });
      if (!ok) return;
      await say("(Hiatus sits down hard on the platform. His visor flickers: 'PLEASE STAND BY' ... 'PLEASE' ... 'PLEASE.')");
      await say("HIATUS", "I just didn't want anyone else to feel like I did. Waiting for a story that never comes back.");
      await say("(You hold up The Last Reel. Hiatus's visor goes very still.)");
      await say("HIATUS", "...That's Comet Courier. Episode fifty-two. That's not possible. It was never made.");
      await say("OTO (arriving, out of breath)", "It WAS made. It just never aired. It's been in our vault for twenty years. It's your call, Echoweaver. The antenna's still live.");
      const p = await choose(["Play it. For him. For everyone.", "Cancel HIM. Erase his schedule."]);
      if (p === 0) {
        await say("(The antenna glows gold. On every screen in Sakuraden an old cartoon plays: a girl on a comet makes her very last delivery, a letter to herself that says 'Thank you for coming along.')");
        await say("(Hiatus watches the whole thing. His visor slowly changes from PLEASE STAND BY to a small, flickery smiley face.)");
        await lines("HIATUS", ["...She made it. She made the last delivery.", "It ended. And I'm... okay. It hurts, but it's a good hurt. Like the end of a summer.", "I suppose that's what endings are for."]);
        set("SAK_HIATUS_KIND");
      } else {
        await say("(You turn the switch the other way. Hiatus's program schedule turns blank in his hands. Every one of his plans, gone.)");
        await lines("HIATUS", ["...My schedule. My whole schedule.", "So this is what it feels like. From the other side."]);
        await say("(Oto plays the reel anyway, quietly, on one small monitor. Hiatus watches it alone.)");
        await say("HIATUS", "...She made it. Thank you. I think.");
        set("SAK_HIATUS_HARD");
      }
      await say("(Kizuna City's lights come back all at once, brighter than before. Every flickering Echo in Sakuraden is solid again.)");
      await lines("HIATUS", ["Here. My remote. It was for pausing things. I fixed it. Now it only does reruns.", "Thank you for watching, everyone."]);
      await D.giveGear("rerun_remote");
      await D.pay(5000, [["gildedink", 5]]);
      set("SAK_HIATUS_DONE"); S().bag.lastreel = 0; delete S().bag.lastreel;
      if (f("INTERLUDE_3_DONE")) await say("HIATUS", "I heard you stopped the Editor. I should have stopped him myself. I was busy... standing by.");
      await say("SAGE (Pageturner)", "Plot twist: I was watching TV and a GIRL ON A COMET happened? Did you do that? You did that. I cried. Don't tell anyone.");
      TB.save();
    },
    async kageLog() {
      if (f("SAK_LEDGER_DONE")) { await say("KAGE", f("SAK_LEDGER_SEALED") ? "The campfire was nice. Don't tell anyone I said nice." : "Torn pages still blow through here at night. The Ringobats chase them. I don't mind."); return; }
      await lines("KAGE", ["You came. Good. Bad news. Hiatus came here first."]);
      await say("MOMO", "He had a notebook! A black one! He wrote something in it!");
      await say("KENTA", "And then Suzu went all white. Like Master Oboro did. A sketch!");
      await lines("KAGE", ["It's called the Black Ledger. Write a name in it, and that person's story goes on pause.", "Hiatus gave it to a grunt to 'deliver.' The grunt's still in the forest. In the tall grass by the west trees.", "Ninja rule one. You remember?"]);
      const c = await choose(["Sneak!", "Charge in yelling?"]);
      await say("KAGE", c === 0 ? "Sneak. Good. You were listening." : "...That's Taro's rule. Ours is sneak.");
      set("SAK_LEDGER_HUNT"); TB.save();
    },
    async laughTrack() {
      if (!f("SAK_LEDGER_HUNT")) { await say("GRUNT LAUGH-TRACK", "HA HA! Nothing to see here! Just a grunt reading in the dark! HA!"); return; }
      await lines("GRUNT LAUGH-TRACK", ["'Suzu.' Ha ha! Short name. Easy to write. HA HA HA!", "...I don't actually think it's funny. I just laugh. It's a whole problem.", "Oh! A visitor. Ha ha! That's bad for me!"]);
      const ok = await D.battle({ name: "GRUNT LAUGH-TRACK", look: L.laughtrack, team: [["Bakuzura", 38], ["Kakkingo", 38], ["Ringobat", 39]], bg: "forest", prize: 3000,
        win: ["HA HA HA... sniff. I lost. Ha. Take the dumb book."] });
      if (!ok) return;
      TB.give("blackledger", 1);
      await say("(The Black Ledger is cold and heavy. On page one, in neat grey letters: 'SUZU.' The page buzzes.)");
      await lines("KAGE", ["The name has to come off the page. There are two ways.", "Tear the page out. Suzu wakes up right now. But a torn ledger gets... hungry. It'll want new names.", "Or I tie it shut with a ninja seal knot. That takes all night. Suzu wakes at dawn. But the book stays calm."]);
      const c = await choose(["Tear it out. Now.", "Seal it, Kage. We'll wait."]);
      if (c === 0) {
        await say("(RRRIP. Suzu gasps and falls over, color pouring back.)");
        await say("SUZU", "AND THEN I SNEAK! ...Wait. Where did everyone go? Why is it night?");
        await say("KAGE", "Good. ...Watch the forest, though. Torn pages blow away.");
        set("SAK_LEDGER_TORN");
      } else {
        await say("KAGE", "...You'd stay all night? For a kid you met twice?");
        await say("(You nod. Night passes by the campfire. Kage tells a story about the academy, out loud, with feelings.)");
        await say("SUZU", "I had the weirdest dream. Kage-sensei was telling stories. Out loud. With feelings.");
        set("SAK_LEDGER_SEALED");
      }
      await lines("KAGE", ["Keep the ledger. It's safer with you than anyone. A Shinikomori would love it, honestly.", "And Hiatus said 'the Archive.' Talk to Oto. Old towers have old basements."]);
      set("SAK_LEDGER_DONE"); TB.save();
    },
    // ---------- SAK-D2: The Scattered Cards ----------
    async kotone() {
      if (!f("SAK_CARDS_START")) {
        if (!f("TR_pf_kotone")) return false; // battle her first (her normal talk)
        await lines("KOTONE", ["Card-keeper Kotone, on duty! ...Oh! You beat me! You're a real Echoweaver!", "I need help. Big help. Card-level help.", "My grandma had seven weather cards. Each one holds a tiny weather spirit.",
          "A storm blew them all over Sakuraden. And THIS little one came out of the empty card box."]);
        await say("(A tiny pink sugar glider peeks out of Kotone's satchel, curled inside a glowing blank card.)");
        await lines("KOTONE", ["It's a Fudalet. It has no card of its own. It wants to find one that fits.", "It likes you. Will you take it? And find the cards with it?"]);
        const c = await choose(["We'll find every card!", "Why can't you keep it?"]);
        await say("KOTONE", c === 0 ? "YES! Okay, I'm doing a pose. Don't look. ...You can look." : "It wants to travel. Fudalets go where the weather goes. I go where my bedtime goes.");
        const m = D.gift("Fudalet", Math.max(12, Math.min(60, Math.max(...S().party.map((p) => p.level)) - 6)));
        await notice("Got " + TB.monName(m) + "!" + (S().party.includes(m) ? "" : " (Your party is full, so it went to Storage.)") + " New side quest: The Scattered Cards.");
        await lines("KOTONE", ["The cards are all over Sakuraden. Grandma's rhyme says where:", "'Wind on the road where the blossoms blow. Waves in the harbor, where sponges go.", "Fire in the hangar, hot as can be. Earth by the castle, where old men sit free.",
          "Thunder on the rooftops when the storm comes round. Shadow in the forest, where nothing's found.", "And snow on the peak where the mountain sleeps.' ...Grandma rhymes when she's sleepy."]);
        set("SAK_CARDS_START"); TB.save(); return true;
      }
      const n = cardsFound();
      if (n < 7) { await say("KOTONE", n + " out of 7! " + (n >= 5 ? "Almost! The last ones are the shy ones." : "Keep going! Use a card on your Fudalet whenever you find the one it loves.")); return true; }
      if (!f("SAK_CARDS_DONE")) {
        await say("KOTONE", "SEVEN! ALL SEVEN! Grandma! GRANDMA!");
        await say("KOTONE'S GRANDMA (from the window)", "I see them, dear! Stop yelling, I'm watching my show!");
        await lines("KOTONE", ["Grandma says there's an eighth card. Not from the storm. From her. She made it for whoever brought the others home.", "It's the Star Card. It turns a Fudalet into pure light. Fudahikari."]);
        TB.give("starcard", 1); await D.pay(4000, [["fineink", 5]]);
        await notice("Got the STAR CARD!");
        set("SAK_CARDS_DONE"); TB.save(); return true;
      }
      await say("KOTONE", "Card-keeper Kotone, on permanent duty! Spare cards are 2,000 coins at the Ink Shop. Grandma prints them. Slowly.");
      return true;
    },
    async windCard() {
      if (f(cardFlag(CARDS[0]))) { await say("(Just petals, blowing up the road.)"); return; }
      if (!f("SAK_CARDS_START")) { await say("(Something glints above the paddies, spinning in a little whirlwind.)"); return; }
      await say("(The Wind Card spins in a whirlwind above the road. Petals blow straight at you. Walk into the wind: step in the calm, brace in the gusts.)");
      let ok = 0;
      for (let i = 0; i < 6 && ok < 4; i++) {
        const gust = Math.random() < 0.5;
        const c = await choose(["Step forward", "Brace and wait"], gust ? "WHOOOSH! A huge gust of petals!" : "The wind dips for a moment...");
        if ((c === 0) === !gust) { ok++; await say(gust ? "(You brace. The gust blows past.)" : "(You step forward. Closer!)"); }
        else { ok = Math.max(0, ok - 1); await say(gust ? "(The gust shoves you back a step!)" : "(You waited too long. The wind picks up again.)"); }
      }
      if (ok < 4) { await say("(The card spins away up the road. Try again.)"); return; }
      await say("(You reach up into the whirlwind. The card drops into your hand. The wind stops all at once.)");
      await gotCard(CARDS[0]);
    },
    async waveCard() {
      if (f(cardFlag(CARDS[1]))) { await say("(A Spongelet floats by, hatless and happy.)"); return; }
      if (!f("SAK_CARDS_START")) { await say("FISHERWOMAN KIMI", "That sponge out there's been wearing a fancy card like a hat all week."); return; }
      await say("FISHERWOMAN KIMI", "That sponge has been fashionable all week. It won't give the hat back without a fight.");
      const r = await D.wild("Spongelet", 30, { asc: false });
      if (r === "win" || r === "caught") { await say("(The card floats up out of the water.)"); await gotCard(CARDS[1]); }
    },
    async flameCard() {
      if (f(cardFlag(CARDS[2]))) { await say("MECHANIC MIKA", "Engine's fine. Card's gone. My eyebrows grew back."); return; }
      if (!f("SAK_CARDS_START")) { await say("MECHANIC MIKA", "Don't touch that engine. Something's stuck to it. Something SPICY."); return; }
      await lines("MECHANIC MIKA", ["Don't touch it! There's a card stuck to the hot engine! It's spicy!", "I can cool it down. But the coolant's in the back, and I don't hand coolant to just anybody. Battle me. Pilot rules."]);
      const ok = await D.battle({ name: "MECHANIC MIKA", look: L.mika, team: [["Kuwabot", 34], ["Mechakko", 34], ["Pilodyne", 35]], bg: "hangar", prize: 2400, win: ["Okay, okay! You fly like a pilot. Coolant coming up."] });
      if (!ok) return;
      await say("(FSSSSH. Mika sprays the engine. The card peels off, still warm.)");
      await say("MECHANIC MIKA", "Okay, touch it now.");
      await gotCard(CARDS[2]);
    },
    async earthCard() {
      if (f(cardFlag(CARDS[3]))) { await say("OLD SHIELDBEARER KAMEJII", "Bah. My seat's cold now. Thank you for nothing. ...Thank you."); return; }
      if (!f("SAK_CARDS_START")) { await say("OLD SHIELDBEARER KAMEJII", "Bah. I'm sitting. This is my sitting rock. Go away."); return; }
      await lines("OLD SHIELDBEARER KAMEJII", ["Bah. A warm card. It's been my seat all week. Best seat I ever had.", "...Fine. I'll trade. My stomach's been growling since the castle got its lights back. Bring me a Rice Ball."]);
      if (!S().bag.riceball) { await say("(You don't have a Rice Ball. The Ink Shops in Sakuraden sell them.)"); return; }
      const c = await choose(["Give a Rice Ball", "Not now"]);
      if (c !== 0) return;
      S().bag.riceball--; if (!S().bag.riceball) delete S().bag.riceball;
      await say("OLD SHIELDBEARER KAMEJII", "...Hm. Good rice. Fine. Take it. Here. Still warm. Like a seat.");
      await gotCard(CARDS[3]);
    },
    async thunderCard() {
      if (f(cardFlag(CARDS[4]))) { await say("(The monorail power line hums. No card on it now.)"); return; }
      if (!f("SAK_CARDS_START")) { await say("(Something flaps on the monorail power line, high above. It sparks.)"); return; }
      await say("(The Thunder Card is stuck on the monorail power line. Grab it in the flash, right when the lightning strikes. Not before. Not after.)");
      const seq = ["The clouds rumble...", "The air goes still...", "FLASH!"];
      for (let tries = 0; tries < 3; tries++) {
        let got = false;
        for (let i = 0; i < 3; i++) {
          const c = await choose(["GRAB!", "Wait"], seq[i]);
          if (c === 0) { got = i === 2; break; }
        }
        if (got) { await say("(CRACK! In the white flash you snatch the card. It bites, a little. Only a little.)"); await gotCard(CARDS[4]); return; }
        await say("(ZAP! Too early or too late. Your hair stands on end. Try again.)");
      }
    },
    async shadowCard() {
      if (f(cardFlag(CARDS[5]))) { await say("KENTA", "The storehouse is empty now. Except for my sign. My sign is still very good."); return; }
      if (!f("SAK_CARDS_START")) { await say("KENTA", "Nobody goes in the storehouse. There's a sign. I made it. It's a very good sign."); return; }
      await say("KENTA", "You can't go in there. There's a sign. I made it. It's a very good sign.");
      const c = await choose(["Please? It's for a card.", "Kage said I could."]);
      if (c === 1 && !f("SAK_HIATUS_MET")) { await say("KENTA", "Kage-sensei never said that. ...Did he? No. Ask nicer."); return; }
      await say("KENTA", c === 0 ? "...Since you said please. Ninjas respect manners." : "KAGE-SENSEI SAID? Okay! Go! Fast!");
      await say("(Inside, in the dark, the Shadow Card hovers. Every time you look at it, it slides behind a box.)");
      const d = await choose(["Walk straight to it", "Turn around and walk backward toward it"]);
      if (d === 0) { await say("(It slides behind a crate. Then another one. You can't catch what you're staring at.)"); return; }
      await say("(You back up slowly. The card relaxes. It doesn't know you're coming. Then a Kunikit in a red headband drops from the rafters!)");
      const r = await D.wild("Kunikit", 34, { respect: true, asc: true });
      if (r === "win" || r === "caught") { await say("(The card drifts down into your hands, cool as a shadow.)"); await gotCard(CARDS[5]); }
    },
    async snowCard() {
      if (f(cardFlag(CARDS[6]))) { await say("(Just snow now. The snowman went home.)"); return; }
      if (!f("SAK_CARDS_START")) { await say("(A snowman on the slope, wearing something shiny like a scarf.)"); return; }
      await say("(A snowman sits on the slope, wearing the Snow Card like a scarf. It opens two coal eyes. It's a pair of Futapen, stacked up and covered in snow!)");
      for (let i = 0; i < 2; i++) {
        const r = await D.wild("Futapen", 36, { asc: true });
        if (r !== "win" && r !== "caught") return;
        if (i === 0) await say("(The bottom Futapen tumbles away. The top one is cross now.)");
      }
      await say("(The Futapen hop down and hand over the card with their flippers.)");
      await gotCard(CARDS[6]);
    },
    // ---------- SAK-D3: The Treasure of Captain Nanami ----------
    async nanami() {
      if (!f("SAK_SEAL_2")) return false;
      if (!f("SAK_NAN_START")) {
        await lines("CAPTAIN NANAMI", ["AHOY! I'm Captain Nanami! I'm gonna be Queen of the Bay!", "I'm ten. My ship is a bathtub. My crew is one Ottskip. And I have... a TREASURE MAP!", "It leads to the Strange Fruit! It makes Echoes all rubbery and bouncy! Legendary!"]);
        const c = await choose(["Aye aye, captain!", "Is the map real?"]);
        await say("CAPTAIN NANAMI", c === 0 ? "HA! I like you! You're first mate. You get a bandana! ...Later. I only have one." : "It's drawn in crayon. That makes it MORE real.");
        await lines("CAPTAIN NANAMI", ["The map goes UNDER the harbor! There's a sea cave on the beach, down by the south-west rocks.", "Three X's: Gull Rock, Turtle Hollow, Skull Cove. And the Bilge Brothers are after it too! Hurry!"]);
        TB.give("treasuremap", 1); set("SAK_NAN_START");
        await notice("Got NANAMI'S TREASURE MAP! New side quest: The Treasure of Captain Nanami."); TB.save(); return true;
      }
      if (!f("SAK_NAN_CHEST")) { await say("CAPTAIN NANAMI", "The sea cave! South-west beach! I'd come, but the bathtub doesn't fit through the door."); return true; }
      if (!f("SAK_NAN_DONE")) { await say("CAPTAIN NANAMI", "Did you find it? Did you? I'll meet you at the X in Skull Cove!"); return true; }
      if (!f("SAK_NAN_SHIRO")) { await say("CAPTAIN NANAMI", "Go show the note to Old Captain Shiro! He's by the north pier, counting his bounces."); return true; }
      await say("CAPTAIN NANAMI", "Crew of two! Plus an Ottskip! The Bay is OURS! ...Well. Shared."); return true;
    },
    async skullChest() {
      if (f("SAK_NAN_CHEST")) { await say("(The old chest. Empty now, except for a smell of the sea.)"); return; }
      if (!f("TR_dp_bilge3")) { await say("BILGE BOSS BARNABY", "Hands off! That chest is mine by rights!"); return; }
      set("SAK_NAN_CHEST");
      await say("(Inside: a swirly purple fruit, wrapped in an old pirate flag. And a note.)");
      await say("NOTE", "'To whoever finds this: the real treasure was... no, it's the fruit. The fruit is the treasure. Enjoy. —Old Captain Shiro'");
      await say("(Under it, a second note, very faded: 'P.S. Bring the flag back to me. I want to see who found it. —S.')");
      TB.give("strangefruit", 1); TB.give("shiroflag", 1);
      await notice("Found the STRANGE FRUIT! (And Captain Shiro's old flag.)");
      TB.save();
    },
    async nanamiCove() {
      await lines("CAPTAIN NANAMI", ["We found it! WE FOUND IT! I came down the rope ladder! The bathtub's tied up outside!", "...Wait. I can't use it. My Ottskip is still little.", "You take it, first mate. A captain shares the treasure with the crew. That's the pirate code. I just made it up. It's still the code."]);
      await lines("CAPTAIN NANAMI", ["But first! A captain has to know her first mate is worthy. One battle. For the flag!"]);
      const ok = await D.battle({ name: "CAPTAIN NANAMI", look: L.pirate, team: [["Ottskip", 31], ["Buccotter", 31], ["Kakkingo", 32]], bg: "night", prize: 3000,
        win: ["...You're the best first mate in the whole Bay. Don't let it go to your head. Let it go to your hat."] });
      if (!ok) return;
      TB.give("piratebandana", 1); await notice("Got the PIRATE BANDANA!");
      await say("CAPTAIN NANAMI", "Don't eat the fruit YOURSELF though. Old Captain Shiro did. He couldn't swim after that. Let's show him the flag!");
      set("SAK_NAN_DONE"); TB.save();
    },
    async shiro() {
      if (!f("SAK_NAN_DONE") || f("SAK_NAN_SHIRO")) return false;
      await say("OLD CAPTAIN SHIRO", "...Is that... my flag? My old crew's flag?");
      await say("(He holds it up to the sea wind. It's faded, patched, and has five little stars sewn on it.)");
      await lines("OLD CAPTAIN SHIRO", ["Five stars. One for each of us. We sailed this bay when I was younger than you.", "We found that fruit together. Five of us, one fruit. We argued all night about who should have it.",
        "In the end I ate it, so nobody else would have to fight about it. Then I couldn't swim. The crew went their own ways.", "I hid the flag with a second fruit from the same tree, years later. For whoever was kinder than we were."]);
      const c = await choose(["Nanami shared it with me.", "I had to fight the Bilge Brothers for it."]);
      if (c === 0) await say("OLD CAPTAIN SHIRO", "...She shared it. Ha! Then the flag goes to her. A captain who shares. That's what I always wanted the Bay to have.");
      else await say("OLD CAPTAIN SHIRO", "Barnaby's grandpa was my first mate. He left after that night. ...Tell Barnaby he can come by for tea. I'd like to hear about him.");
      await lines("OLD CAPTAIN SHIRO", ["Here. For your trouble. And tell your Stretchcap: chew slowly. That fruit's got a kick."]);
      await D.pay(3500, [["grandtonic", 2]]);
      delete S().bag.shiroflag;
      set("SAK_NAN_SHIRO"); TB.save(); return true;
    },
  };
  TB.ITEMS.shiroflag = { name: "Captain Shiro's Flag", desc: "A faded pirate flag with five little stars sewn on it.", key: true, price: 0 };
  TB.DEEP_SAK = SAK;

  // ======================================================================
  //  PEOPLE AND THINGS ON EXISTING MAPS
  // ======================================================================
  D.npc("kizuna", 29, 28, { id: "dp_oto", look: L.oto, dir: "up", cond: () => f("SAK_SHARD"), talk: () => SAK.oto() });
  D.npc("kz_tower", 7, 5, { id: "dp_hiatus_host", look: L.hiatus, dir: "down", cond: () => f("SAK_HIATUS_DONE"),
    talk: async () => {
      await say("HIATUS", f("SAK_HIATUS_KIND") ? "Late Night Reruns, with Hiatus. Tonight: Comet Courier, all fifty-two episodes. I'll be here all night." : "Night shift. Oto gave me a job. I don't deserve it. I'm doing it anyway.");
      const c = await choose(["Rerun our battle", "Goodnight"]);
      if (c !== 0) return;
      await D.battle({ name: "HIATUS (RERUN)", look: L.hiatus, team: [["Ringobat", 45], ["Kiseikani", 45], ["Kaerimu", 45], ["Syncotl", 46]], bg: "night", prize: 3000, win: ["And that's a wrap. Same time tomorrow?"] });
    } });
  D.npc("kagemori", 16, 30, { id: "dp_kage_log", look: L.kage, dir: "down", cond: () => f("SAK_HIATUS_MET"), talk: () => SAK.kageLog() });
  D.npc("kagemori", 5, 21, { id: "dp_laughtrack", look: L.laughtrack, dir: "right", cond: () => f("SAK_HIATUS_MET") && !f("SAK_LEDGER_DONE"), talk: () => SAK.laughTrack() });
  // the cards
  TB.EGG.hook("petalfall", "kotone", async () => { if (!f("TR_pf_kotone")) return false; return SAK.kotone(); });
  const glint = (cond) => (px, py, t) => { if (cond()) TB.EGG.glint(px, py, t); };
  const showCard = (c) => () => f("SAK_CARDS_START") && !f(cardFlag(c));
  D.obj("blossom", 7, 6, { draw: glint(showCard(CARDS[0])), use: () => SAK.windCard() });
  D.npc("shiokaze", 13, 20, { id: "dp_kimi_card", look: L.fisher, dir: "down", cond: () => f("SAK_CARDS_START") && !f(cardFlag(CARDS[1])), talk: () => SAK.waveCard() });
  D.npc("kz_hangar", 12, 10, { id: "dp_mika", look: L.mika, dir: "down", talk: () => SAK.flameCard() });
  D.npc("hinode", 6, 20, { id: "dp_kamejii", look: L.kamejii, dir: "down", talk: () => SAK.earthCard() });
  D.obj("kizuna", 38, 10, { draw: glint(showCard(CARDS[4])), use: () => SAK.thunderCard() });
  D.npc("kagemori", 22, 36, { id: "dp_kenta", look: L.kenta, dir: "down", talk: () => SAK.shadowCard() });
  D.obj("finalarc", 8, 30, { draw: glint(showCard(CARDS[6])), use: () => SAK.snowCard() });
  // Nanami and Shiro
  TB.EGG.hook("shiokaze", "nanami", () => SAK.nanami());
  TB.EGG.hook("shiokaze", "shiro_old", () => SAK.shiro());

  // ======================================================================
  //  SIDE QUESTS (Journal)
  // ======================================================================
  const q = D.qf;
  TB.QL.add({ id: "SAK-D1", realm: "Sakuraden", name: "Please Stand By", from: "Station Chief Oto, Kizuna City",
    start: q("SAK_S09_START"), rumor: () => (f("SAK_SHARD") ? "Every screen in Kizuna City says PLEASE STAND BY. Ask outside the Broadcast Tower." : null),
    steps: [
      { t: "Climb the Kizuna Broadcast Tower: Floors 10, 20 and 30", hint: "The stairs are in the tower lobby. Floor 10's switches, Floor 20's keys, Floor 30's dial order.", done: () => f("SAK_HIATUS_MET") || f("DEEP_sak_tw3") },
      { t: "Stop Inspector Hiatus on the Antenna Roof, with Kage", hint: "Floor 30, then the roof.", done: q("SAK_HIATUS_MET") },
      { t: "Meet Kage at the Kagemori training log", hint: "Kagemori Forest, the clearing in the middle.", done: q("SAK_LEDGER_HUNT") },
      { t: "Take the Black Ledger back from Grunt Laugh-Track", hint: "The tall grass by the west trees in Kagemori.", done: q("SAK_LEDGER_DONE") },
      { t: "Ask Oto about the Archive", hint: "Outside the Broadcast Tower.", done: q("SAK_ARCHIVE_OPEN") },
      { t: "Restore all five channels of the Rerun Archive", hint: "The basement stairs in the tower lobby. One reel case per channel.", done: () => [1, 2, 3, 4, 5].every(reelDone) },
      { t: "Find Hiatus's office and The Last Reel", hint: "Channel 5. Some roads end when you turn around.", done: q("SAK_LASTREEL") },
      { t: "Play the Final Episode on the Antenna Roof", hint: "Back to the top of the tower.", done: q("SAK_HIATUS_DONE") },
    ] });
  TB.QL.add({ id: "SAK-D2", realm: "Sakuraden", name: "The Scattered Cards", from: "Card-keeper Kotone, Petalfall",
    start: q("SAK_CARDS_START"), rumor: () => (f("SAK_ARRIVED") ? "Kotone outside the Petalfall Ink Shop lost her grandma's cards. Beat her in a battle, then ask." : null),
    steps: [
      { t: "Wind Card: on Blossom Road, where the blossoms blow", hint: "Walk into the wind: step in the calm, brace in the gusts.", done: q(cardFlag(CARDS[0])) },
      { t: "Wave Card: in Shiokaze Harbor, where sponges go", hint: "Fisherwoman Kimi knows the sponge.", done: q(cardFlag(CARDS[1])) },
      { t: "Flame Card: in the Neon Hangar, hot as can be", hint: "Mechanic Mika, by the engines.", done: q(cardFlag(CARDS[2])) },
      { t: "Earth Card: by Hinode Castle, where old men sit", hint: "Old Shieldbearer Kamejii likes Rice Balls.", done: q(cardFlag(CARDS[3])) },
      { t: "Thunder Card: on Kizuna's rooftops when the storm comes round", hint: "By the monorail line. Grab it in the flash.", done: q(cardFlag(CARDS[4])) },
      { t: "Shadow Card: in Kagemori, where nothing's found", hint: "Kenta guards the Ninja Academy storehouse. Some things you can't catch by staring.", done: q(cardFlag(CARDS[5])) },
      { t: "Snow Card: on the peak where the mountain sleeps", hint: "Final Arc Peak's snowy slope.", done: q(cardFlag(CARDS[6])) },
      { t: "Bring all seven home to Kotone", hint: "Petalfall Village.", done: q("SAK_CARDS_DONE") },
    ] });
  TB.QL.add({ id: "SAK-D3", realm: "Sakuraden", name: "The Treasure of Captain Nanami", from: "Captain Nanami, Shiokaze Harbor",
    start: q("SAK_NAN_START"), rumor: () => (f("SAK_SEAL_2") ? "A ten-year-old pirate on the Shiokaze pier has a crayon treasure map." : null),
    steps: [
      { t: "Find the sea cave on the south-west beach of Shiokaze", hint: "Bring the map.", done: () => f("SAK_NAN_RIDDLE") || f("TR_dp_bilge1") },
      { t: "Answer the Riddle of Gull Rock", hint: "Floor 1. Nanami wrote it.", done: q("SAK_NAN_RIDDLE") },
      { t: "Win the Buccotter's duel in Turtle Hollow", hint: "Floor 2, in the dark. A red headband means one-on-one.", done: q("SAK_NAN_TURTLE") },
      { t: "Beat the Bilge Brothers to the chest in Skull Cove", hint: "Floor 3.", done: q("SAK_NAN_CHEST") },
      { t: "Show Captain Nanami you're a worthy first mate", hint: "She's coming down the rope ladder.", done: q("SAK_NAN_DONE") },
      { t: "Bring the old flag to Old Captain Shiro", hint: "Shiokaze Harbor, by the north pier.", done: q("SAK_NAN_SHIRO") },
    ] });
})(window.TB);

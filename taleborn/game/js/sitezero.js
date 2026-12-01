// Taleborn: Site Zero, the secret base past the Pine Barrens (owner request 2026-12-01; story/11_DEPTHS_AND_MYTHS.md, Section 7).
// Every alien Echo in the game lives here: Glimfinger, Snarfle, Shimmerkit, Hatchgrip, Greebit and Brainbub (tools/aliens.py).
//   HOL-D4 "The Visitor": something falls into Ember Crater. A Glimfinger, lost, wants to go home. Build it a beacon from three
//          Hollowmere bits, lose it to the men in grey, and break into Site Zero to get it back: the Perimeter, Hangar Zero, the
//          Specimen Lab, Containment (team up with a cloaked Hunter against an Acidmaw) and the Crash Room (Director Pike).
//   HOL-D5 "Pie in the Sky": Specimen 4 escaped and is hiding in the Sighting Diner, eating every pie. Hide him from the agents.
//   HOL-D6 "Abduction Night": a red-eyed moth on the Silver Bridge warns of a saucer coming for Thirteen, the Larkins' winged
//          kid. Hold the yard at Thirteen Pines through three waves.
// Ideas borrowed from the best games of the genre: a base break-in floor by floor with keycards and security questions,
// the "free the specimens" switch room, a hunter rival who becomes an ally for one fight, a defend-the-farm night of waves,
// and an Ink that works best on one kind of Echo.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const D = TB.DEEP, L = TB.LOOKS, f = TB.flag, set = TB.setFlag;
  const lines = D.lines;
  const ALIENS = ["Glimfinger", "Snarfle", "Shimmerkit", "Hatchgrip", "Greebit", "Brainbub"];

  Object.assign(L, {
    lorna: { shirt: "#5a6a8a", hair: "#d8d8d8", pants: "#4a3a2a", glasses: true },
    greysuit: { shirt: "#5a5e66", hair: "#1a1a1a", pants: "#3a3e46", glasses: true },
    pike: { shirt: "#2a2e36", hair: "#c8c8c8", pants: "#2a2e36", glasses: true },
    scientist: { shirt: "#f0f0f0", hair: "#6a4a2a", pants: "#4a4a5a", glasses: true },
  });

  // ---------- items ----------
  TB.ITEMS.starink = { name: "Star Ink", desc: "Glowing green Ink from Site Zero's lab. Much stronger on alien Echoes: Glimfinger, Snarfle, Shimmerkit, Hatchgrip, Greebit and Brainbub lines.", ink: 1.0, lines: ALIENS, price: 0 };
  D.evoItem("homingbeacon", "Homing Beacon", "The little beacon you built for the visitor: a radio dial, a music box and a pie tin. It still hums. A Farglimmer that holds it Ascends into Starwander. (Use from the Bag.)", { hint: "A Farglimmer would know what it's for.", keep: false });
  D.item("radiodial", "Radio Dial", "A big brass tuning dial from Radio KFOG. It picks up stations that don't exist.");
  D.item("musicbox", "Music Box", "June Larkin's music box. Five notes, over and over. It sounds like a question.");
  D.item("pietin", "Pie Tin", "One of Marge's pie tins, polished like a mirror. Good for bouncing a signal. Or a pie.");
  D.item("janitorcard", "Janitor's Keycard", "Walt Vance's old keycard. SITE ZERO. FACILITIES. ALL DOORS. Forty years and he never said a word.");
  D.gear("tinfoil_hat", { art: "GEAR-HOL-16", name: "Tinfoil Hat", slot: "Head", realm: "Hollowmere", desc: "+10% EXP for Mind-type Echoes. Also blocks mind rays. Probably.", fx: { exp: 1.1, expType: "Mind" }, look: { hat: { type: "cap", color: "#c8ccd4" } } });
  D.gear("trophy_cord", { art: "GEAR-HOL-17", name: "Hunter's Trophy Cord", slot: "Accessory", realm: "Hollowmere", desc: "A cord of polished meteorite beads from the Hunter. +10% EXP for Shadow-type Echoes.", fx: { exp: 1.1, expType: "Shadow" }, look: { acc: { type: "badge", color: "#4a5a3a" } } });

  // ======================================================================
  //  SITE ZERO (down, from the Pine Barrens)
  // ======================================================================
  const SZ = { floor: "#9a9a92", floor2: "#8e8e86", wall: "#3a3e44", carpet: "#c8b440", tall: "#5a6a4a", water: "#2a6a3a", battleBg: "night" };
  const encOf = (table) => ({ rate: 0.11, table });
  const shimmer = (px, py, t) => { const c = TB.ctx; c.save(); c.globalAlpha = 0.35 + 0.15 * Math.sin(t * 3); c.fillStyle = "#b8d8c8"; c.beginPath(); c.ellipse(px + 32, py + 20, 16, 30, 0, 0, 7); c.fill();
    c.globalAlpha = 0.9; c.fillStyle = "#ff3a3a"; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(px + 26 + i * 6, py + 2, 2, 0, 7); c.fill(); } c.restore(); };
  const tube = (px, py, full, color) => { TB.rr(px + 14, py - 26, 36, 70, 14, full ? color : "rgba(120,200,160,0.25)", "#2a3a3a", 3); TB.rr(px + 10, py + 40, 44, 10, 3, "#5a5e66"); };
  const caseDraw = (px, py) => { TB.rr(px + 6, py - 20, 52, 64, 8, "rgba(160,220,200,0.35)", "#2a3a3a", 3); if (!f("HOL_SZ_RESCUED")) { const c = TB.ctx; c.fillStyle = "#ffb070"; c.beginPath(); c.arc(px + 40, py + 4, 4, 0, 7); c.fill(); TB.rr(px + 22, py + 6, 20, 26, 8, "#a8885a"); } };

  D.dungeon({
    id: "hol_sitezero", name: "Site Zero", realm: "Hollowmere", kit: "TILE-DEEP-HOL-04", theme: SZ, exitStairs: true,
    itemDoor: { item: "janitorcard", keep: true, need: "(A steel door. A card reader blinks red: FACILITIES ACCESS ONLY.)", open: "(You swipe Walt Vance's old keycard. The light blinks green. Somewhere, a very old computer says: 'Welcome back, Walt.')" },
    entrance: { map: "hol_barrens", x: 31, y: 11, exact: true, look: "door", label: "Site Zero", cond: () => f("HOL_SZ_ON"),
      blockedText: ["(A tall chain-link fence with a steel gate, half hidden in the pines. A sign: SITE ZERO. NOTHING TO SEE. NOTHING TO FLY.)", "(A smaller sign under it: ABSOLUTELY NO SAUCERS. Somebody has scratched a little saucer next to it.)"] },
    floors: [
      { id: "hol_sz1", name: "Site Zero: The Perimeter", banner: "The Perimeter", light: 260,
        enc: encOf([["Greebit", 88, 90, 4], ["Brainbub", 88, 90, 3], ["Pinewing", 88, 89, 1], ["Glowmoth", 88, 89, 1]]),
        map: [
          "WWWWWWWWWWWWWWWWWWWWWW",
          "WEFFFFFFWFFFFFFFFFFF$W",
          "WFF1FFFFDFF2FFFFFF3FFW",
          "WFFFFFkFWFFFFFFFFFFFFW",
          "WWWWWWWWWWWWWWWWWWIWWW",
          "WFFFF4FFFFFFFFFFFFFF>W",
          "WWWWWWWWWWWWWWWWWWWWWW",
        ],
        keyName: "Gatehouse Key",
        chests: [{ item: "starink", n: 3 }],
        onEnter: async () => {
          if (f("HOL_SZ_IN")) return;
          set("HOL_SZ_IN");
          await say("(Searchlights sweep the dry flat ground inside the fence. Concrete. Hangars. A windsock. Not one pine tree. It's like a piece of some other place was cut out and dropped here.)");
          await say("(Little lights blink between the hangars. Some of them blink back.)");
        },
        spots: {
          1: { sign: ["(A sign by the gatehouse: VISITORS MUST SIGN IN. The sign-in sheet is blank. Every line. For forty years.)", "(Except one line, in wobbly pencil: 'Walt. Facilities. Again.')"] },
          2: { trainer: { id: "dp_sz_guard1", name: "SEARCHLIGHT GUARD GUS", sight: 3, team: () => D.team([["Greebit", 89], ["Brainbub", 89], ["Spinechupa", 90]]), intro: ["Halt! This is a restricted area! There is nothing here! Nothing at ALL! Stop looking at the hangars!"], winLines: ["You still didn't see anything. That's an order."], prize: 5000 }, look: L.greysuit, dir: "down" },
          3: { trainer: { id: "dp_sz_guard2", name: "SEARCHLIGHT GUARD GWEN", sight: 2, team: () => D.team([["Greyvoy", 90], ["Glowmoth", 89], ["Brainbub", 90]]), intro: ["I've been on the night shift for nine years. I've seen things. Lights. Saucers. A man eating a whole pie in one bite. Battle!"], winLines: ["The pie man was the strangest. Go on. The facilities door's that way."], prize: 5000 }, look: L.greysuit, dir: "left" },
          4: { sign: ["(Painted on the floor by the stairs: ALL STAFF REPORT TO HANGAR ZERO. Under it, in chalk: 'except the hunter. nobody reports the hunter.')"] },
        } },
      { id: "hol_sz2", name: "Site Zero: Hangar Zero", banner: "Hangar Zero", light: 240,
        enc: encOf([["Greebit", 89, 91, 3], ["Brainbub", 89, 91, 3], ["Greyvoy", 90, 91, 1], ["Snarfle", 89, 90, 1]]),
        map: [
          "WWWWWWWWWWWWWWWWWWWWWWWW",
          "W<FFFFFFFFFFFFFFFFFFFFSW",
          "WFFSFFFFFFFFFFFFFFFFFFFW",
          "WFFFFFFKKFF1FFKKFFFFFFFW",
          "WFFFFFFFFFFFFFFFFF2FFFFW",
          "WFF3FFFFFFFFFFFFFFFFFFSW",
          "WWWWWWWWWWWWWWWWWWWWWGWW",
          "WFF4FFFFFFFFFFFFFFFFFF>W",
          "WWWWWWWWWWWWWWWWWWWWWWWW",
        ],
        order: [1, 0, 2],
        numbered: true,
        pullText: (n) => ["(The north-east panel hums awake. A row of hangar lights flicks on, one by one.)", "(The west panel. Its big lever clunks down. The floor starts to vibrate.)", "(The south-east panel. Blast-door motors whine. Something under the tarp in the middle of the hangar glows green, just for a second.)"][n] || "(A panel clicks.)",
        wrongText: "(The panels all buzz and reset. A recorded voice: 'POWER-UP ORDER INCORRECT. PLEASE CONSULT THE POSTER.')",
        gateText: "(A huge blast door: HANGAR ZERO, LOWER LEVELS. POWER: OFF.)",
        openText: "(All three panels are humming. The blast door grinds up. Stairs lead down, and the air smells like hospital and thunder.)",
        onEnter: async () => {
          if (f("HOL_SZ_H")) return;
          set("HOL_SZ_H");
          await TB.moment("SP-HOL-55");
          await say("(A hangar as big as a hill. In the middle, under a tarp, something round and silver pokes out. It's about the size of a bus. It's humming a little.)");
          TB.moment(null);
        },
        spots: {
          1: { obj: true, draw: (px, py, t) => { const c = TB.ctx; c.fillStyle = "#b8c0c8"; c.beginPath(); c.ellipse(px + 32, py + 30, 58, 16, 0, 0, 7); c.fill(); c.fillStyle = "rgba(140,220,180,0.7)"; c.beginPath(); c.ellipse(px + 32, py + 18, 22, 14, 0, Math.PI, 0); c.fill(); c.fillStyle = Math.sin(t * 4) > 0 ? "#7affa0" : "#3a8a5a"; for (const dx of [-36, -12, 12, 36]) { c.beginPath(); c.arc(px + 32 + dx, py + 32, 3, 0, 7); c.fill(); } },
            use: async () => { await say("(The saucer, half under a tarp. A tag on it: 'ITEM 1. RECOVERED: EMBER CRATER, PINE BARRENS. DO NOT TOUCH. DO NOT TALK TO.')"); await say("(You touch it. It's warm. A tiny light by the hatch blinks, like it's saying hi.)"); } },
          2: { trainer: { id: "dp_sz_mech", name: "HANGAR MECHANIC MOE", sight: 2, team: () => D.team([["Greyvoy", 91], ["Wrenchgrem", 90], ["Domezap", 91]]), intro: ["I've been fixing that saucer for twenty years. I don't know what any of it does. I just tighten things. Battle?"], winLines: ["I tightened the wrong thing. Again. Poster's on the wall. West, north-east, south-east... no, wait."], prize: 5000 }, look: L.miner || L.greysuit, dir: "down" },
          3: { sign: ["(A poster: HANGAR POWER-UP ORDER. 1. NORTH-EAST. 2. WEST. 3. SOUTH-EAST. Do it in the right order or the whole thing resets, and Moe has to get the ladder.)"] },
          4: { sign: ["(A vending machine. Every slot is empty. A note taped on: 'WHOEVER IS EATING THE SNACKS: WE KNOW IT IS YOU, SPECIMEN 4.')"] },
        } },
      { id: "hol_sz3", name: "Site Zero: The Specimen Lab", banner: "The Specimen Lab", light: 240,
        enc: encOf([["Brainbub", 90, 92, 3], ["Greebit", 90, 91, 2], ["Domezap", 91, 92, 1], ["Shimmerkit", 90, 91, 1]]),
        map: [
          "WWWWWWWWWWWWWWWWWWWWWW",
          "W<FFFFFWFFFFFFWFFFF$FW",
          "WFF1FFFWFF2FFFWFF3FFFW",
          "WFFFFFFRFFFFFFRFFFFFFW",
          "WFF4FFFWFF5FFFWFF6FFFW",
          "WWWWWWWWWWWWWWWWWWRWWW",
          "WFFFFFFFFFFFFFFFFFFF>W",
          "WWWWWWWWWWWWWWWWWWWWWW",
        ],
        chests: [{ item: "starink", n: 3 }],
        riddles: [
          { who: "SECURITY DOOR", q: ["(A screen: SECURITY QUESTION 1 OF 3. 'What did Walt Vance always say when someone asked what he did here?')", "(The lab computer by the door is still logged in as WALT.)"], options: ["Nothing to see.", "I fix the plumbing.", "Ask me no questions."], answer: 1,
            right: "(I FIX THE PLUMBING. The door slides open. Somewhere, very far away, a pipe clanks, like it agrees.)" },
          { who: "SECURITY DOOR", q: ["(SECURITY QUESTION 2 OF 3. 'Specimen 2 says one word. What is it?')", "(Tube 2 is right there. You could just ask.)"], options: ["Zap", "Home", "Brains"], answer: 2,
            right: "(BRAINS. The door opens. In tube 2, something small and green looks extremely pleased with itself.)", wrong: "(The screen buzzes. In tube 2, a small green alien presses its helmet to the glass and taps its brain, very slowly.)" },
          { who: "SECURITY DOOR", q: ["(SECURITY QUESTION 3 OF 3. 'Which specimen must never, ever be fed?')"], options: ["Specimen 1", "Specimen 4", "Specimen 5"], answer: 1,
            right: "(SPECIMEN 4. Of course. The last door opens onto stairs going down into red light.)" },
        ],
        onEnter: async () => {
          if (f("HOL_SZ_L")) return;
          set("HOL_SZ_L");
          await say("(Glass tubes in rows, full of green light. Some have Echoes in them. Some are empty, with the glass cracked from the inside.)");
          await say("(A whiteboard: 'VISITOR (SPECIMEN 6): MOVED TO THE CRASH ROOM FOR STUDY. DIRECTOR PIKE ONLY.')");
        },
        spots: {
          1: { sign: ["(Walt's computer, still logged in. A sticky note on the screen: 'They're not specimens. They're guests. — W.')", "(The desktop picture is a photo of Walt and a Greebit, both wearing party hats.)"] },
          2: { npc: true, id: "dp_sz_tube2", look: {}, dir: "down", drawFn: (px, py) => tube(px, py, !f("HOL_SZ_T2"), "rgba(120,220,120,0.7)"),
            talk: async () => {
              if (f("HOL_SZ_T2")) { await say("(Tube 2 is open and empty. A tiny glass helmet print on the floor goes off down the hall.)"); return; }
              await say("(SPECIMEN 2: BRAINBUB. A small green alien in a fishbowl helmet. It points at the latch and says, very clearly: 'Brains.')");
              if ((await choose(["Open the tube", "Leave it"])) !== 0) return;
              await say("(The tube hisses open. The Brainbub zaps the air, giddy. Then it zaps YOU, to say thanks. Brainbubs say thanks like that.)");
              const r = await D.wild("Brainbub", 90);
              if (r === "lose") return;
              set("HOL_SZ_T2"); TB.save();
            } },
          3: { npc: true, id: "dp_sz_tube3", look: {}, dir: "down", drawFn: (px, py) => tube(px, py, !f("HOL_SZ_T3"), "rgba(200,200,210,0.7)"),
            talk: async () => {
              if (f("HOL_SZ_T3")) { await say("(Tube 3 is open. Somebody left a thank-you note on the floor. It's just a drawing of a saucer and a heart.)"); return; }
              await say("(SPECIMEN 3: GREEBIT. A tiny grey alien with huge black eyes. It holds up a probe gadget, and the gadget blinks: PLEASE.)");
              if ((await choose(["Open the tube", "Leave it"])) !== 0) return;
              await say("(The tube opens. The Greebit floats out, looks you over very seriously, and decides to test you. Greebits test everything.)");
              const r = await D.wild("Greebit", 90);
              if (r === "lose") return;
              set("HOL_SZ_T3"); TB.save();
            } },
          4: { trainer: { id: "dp_sz_sci", name: "LAB SCIENTIST DR. PRIM", sight: 2, team: () => D.team([["Domezap", 91], ["Greebit", 91], ["Boltneck", 91]]), intro: ["You're not on the list. Nobody's on the list. The list is classified. Even from me."], winLines: ["Fine. Free them. I always hated the clipboard."], prize: 5000 }, look: L.scientist, dir: "right" },
          5: { npc: true, id: "dp_sz_tube4", look: {}, dir: "down", drawFn: (px, py) => tube(px, py, false), talk: () => SITE.tube4() },
          6: { trainer: { id: "dp_sz_agent", name: "AGENT IN GREY NUMBER 9", sight: 3, team: () => D.team([["Greyvoy", 92], ["Skittermaw", 91], ["Domezap", 92]]), intro: ["You've seen too much. Look at this little light. ...It's broken. Battle."], winLines: ["Okay. You can remember this one. Just this one."], prize: 5000 }, look: L.greysuit, dir: "left" },
        } },
      { id: "hol_sz4", name: "Site Zero: Containment", banner: "Containment", dark: true, light: () => (f("HOL_SZ_QUEEN") ? 220 : 110),
        enc: encOf([["Hatchgrip", 90, 92, 4], ["Shimmerkit", 90, 92, 2], ["Skittermaw", 91, 92, 1]]),
        map: [
          "WWWWWWWWWWWWWWWWWWWWWW",
          "W<FFFFFFFWFFFFFFFFFFFW",
          "WFF1FFFFFWFFFF2FFFFFFW",
          "WFFFFFFFFDFFFFFFFFFFFW",
          "WFFFkFFFFWFFFFFFFF3FFW",
          "WWWWWWWWWWWWWWWWWWWFWW",
          "WFF4FFFFFFFFFFFFFFFF>W",
          "WWWWWWWWWWWWWWWWWWWWWW",
        ],
        keyName: "Containment Key",
        downCond: () => f("HOL_SZ_QUEEN"), downText: "(Something huge and black is curled across the stairs, breathing slowly. Its drool hisses on the steps. Not that way. Not yet.)",
        onEnter: async () => {
          if (f("HOL_SZ_C")) return;
          set("HOL_SZ_C");
          await say("(Red emergency lights. Claw marks on the walls, deep ones. A hiss from somewhere in the vents, then a click, click, click.)");
          await say("(And something else: a ripple in the air, like heat over a road, moving between the pipes. Watching the vents too.)");
        },
        spots: {
          1: { sign: ["(Old files on a cart: 'SUBJECT: RED EYES ON THE SILVER BRIDGE. ALWAYS SEEN BEFORE SOMETHING BAD. CONCLUSION: IT IS A WARNING, NOT THE BAD THING.' Someone underlined NOT.)", "(Another: 'SUBJECT: THE PINE BARRENS SCREECHER. HORSE HEAD, BAT WINGS, LIVES WITH A VERY NICE FAMILY. CONCLUSION: LEAVE IT ALONE.')"] },
          2: { npc: true, id: "dp_sz_hunter", look: {}, dir: "down", cond: () => !f("HOL_SZ_QUEEN"), drawFn: (px, py, t) => shimmer(px, py, t), talk: () => SITE.hunter() },
          3: { npc: true, id: "dp_sz_queen", look: {}, dir: "down", cond: () => !f("HOL_SZ_QUEEN"), drawFn: (px, py, t) => { const c = TB.ctx; c.fillStyle = "#141418"; c.beginPath(); c.ellipse(px + 32, py + 30, 30, 18, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(px + 50, py + 10, 22, 9, -0.5, 0, 7); c.fill(); c.fillStyle = "rgba(120,255,80," + (0.5 + 0.4 * Math.sin(t * 5)) + ")"; c.beginPath(); c.arc(px + 60, py + 26, 3, 0, 7); c.fill(); },
            talk: () => SITE.queen() },
          4: { sign: ["(A crate of leathery eggs, all open. A label: 'DO NOT INCUBATE.' Someone incubated them.)"] },
        } },
      { id: "hol_sz5", name: "Site Zero: The Crash Room", banner: "The Crash Room", light: 240, enc: null,
        map: [
          "WWWWWWWWWWWWWWWW",
          "WKKFFFF1FFFFKKKW",
          "WFFFFFFFFFF2FFFW",
          "WFF3FFFFFFFFFFFW",
          "WFFFFFF<FFFFFFFW",
          "WWWWWWWWWWWWWWWW",
        ],
        spots: {
          1: { npc: true, id: "dp_sz_pike", look: L.pike, dir: "down", cond: () => !f("HOL_SZ_PIKE"), talk: () => SITE.pike() },
          2: { obj: true, draw: (px, py) => caseDraw(px, py), use: () => SITE.glassCase() },
          3: { sign: ["(A wall of photos, every one stamped EXPLAINED: a saucer over Morrowby ('weather balloon'), lights over the loch ('weather balloon'), a tall red-eyed moth ('large weather balloon').)", "(One photo is not stamped: Walt Vance and a little grey, fishing off the Silver Bridge. On the back: 'Best night of my life. Don't tell Pike.')"] },
        } },
    ],
  });

  // ======================================================================
  //  STORY
  // ======================================================================
  const parts = () => ["radiodial", "musicbox", "pietin"].filter((k) => S().bag[k]).length;
  const SITE = {
    // ---------- HOL-D4: The Visitor ----------
    async lorna() {
      if (f("HOL_SZ_DONE")) { await say("STARGAZER LORNA", "Every night I look up and wave. Every night something waves back. Walt would've liked that. He'd never have said so, but he would have."); return; }
      if (f("HOL_SZ_TAKEN") && !f("HOL_SZ_RESCUED")) { await say("STARGAZER LORNA", "The gate's past the east pines. Walt's card opens every door he ever mopped. Which was all of them."); return; }
      if (f("HOL_SZ_RESCUED")) { await say("STARGAZER LORNA", "You got it out! Take it to the crater. Build that beacon. Tonight's clear. Tonight's PERFECT."); return; }
      if (f("HOL_SZ_MET")) { await say("STARGAZER LORNA", "The crater, dear. Go and look. And whatever's in there... be gentle. It came a very long way."); return; }
      await say("(An old woman with a telescope and a thermos, sitting on a folding chair in the dark.)");
      await lines("STARGAZER LORNA", ["Lorna Vance. I watch the sky. My Walt worked past those pines for forty years. 'Facilities,' he said. Mopping, he said.",
        "He'd come home some nights smelling like thunder and say, 'Nothing to see, Lorna.' Then he'd go out and stare at the stars till morning.",
        "Something fell into Ember Crater an hour ago. Green, and slow, like a leaf. That's the second time in my life I've seen that.",
        "The first time, the men in grey came the next morning. Go and look before they do."]);
      set("HOL_SZ_MET"); TB.save();
    },
    async crater() {
      if (f("HOL_SZ_DONE")) { await say("(The crater rocks still glow a little. Somebody has left a small circle of pebbles in the middle, in the shape of a wave.)"); return; }
      if (f("HOL_SZ_RESCUED")) return SITE.home();
      if (!f("HOL_SZ_FOUND")) {
        await say("(In the middle of Ember Crater, on the ring of warm stones, something small is shivering. A long neck. Huge dark eyes. One fingertip glowing pink-orange, like a nightlight.)");
        await say("(It sees you and freezes. Then, very slowly, it holds out its glowing finger.)");
        const c = await choose(["Touch your finger to it", "Back away slowly"]);
        if (c === 1) { await say("(It pulls its finger back and hides its face. You feel awful. It peeks. It holds the finger out again.)"); }
        await TB.moment("SP-HOL-54");
        await say("(Your fingertip touches its fingertip. A warm feeling, like a cocoa mug. Pictures in your head: a sky full of stars, one of them blinking. A ship. A family. Far away.)");
        await say("(It points up. Then at itself. Then up again. It wants to go home. It needs to call them.)");
        await say("(In your head, a picture: a dial that hears far things, a box that plays a question, and something shiny to throw the answer at the sky.)");
        TB.moment(null);
        set("HOL_SZ_FOUND"); TB.save();
        await notice("New side quest: The Visitor. Find a dial, a music box and something shiny. (Menu > Journal > Side Quests)");
        return;
      }
      if (parts() < 3) { await say("(The visitor taps your hand and points toward Pinecrook. A dial. A little box that sings. Something shiny. " + parts() + " of 3.)"); return; }
      await say("(You lay out the Radio Dial, the Music Box and the Pie Tin. The visitor's whole face lights up. It starts twisting them together with its long fingers, humming.)");
      await say("(Then headlights. Lots of them. Car doors. Flashlights. Grey suits.)");
      const ok = await D.battle({ name: "AGENTS IN GREY", look: L.greysuit, team: [["Greyvoy", 91], ["Skittermaw", 91], ["Domezap", 92]], bg: "night", prize: 4000,
        intro: ["Step away from the specimen. This is a weather balloon. Say it with us. Weather. Balloon."], win: ["...Doesn't matter. We have more agents than you have Echoes."] });
      await say("(While you battle, more agents come. Two of them lift the visitor into a grey van, gently, the way you'd carry a sleeping cat. Its glowing finger reaches back toward you.)");
      await say("AGENT IN GREY", "Go home, kid. You saw a weather balloon." + (ok ? " ...A very good battler of a weather balloon." : ""));
      await say("(The van drives east, past the pines. Toward the fence nobody talks about.)");
      await say("STARGAZER LORNA", "(running up, out of breath) They took it. Of course they took it. ...Here. This was Walt's. He never gave it back.");
      await D.pay(0, [["janitorcard", 1]]);
      await say("STARGAZER LORNA", "Site Zero. Through the east pines. Walt's card opens every door he ever mopped. Go and get our visitor back.");
      set("HOL_SZ_TAKEN"); set("HOL_SZ_ON"); TB.save();
    },
    async tube4() {
      await say("(SPECIMEN 4: DO NOT FEED. The tube is cracked open from the inside. Tiny crumbs lead out the door. A clipboard: 'SPECIMEN 4 ESCAPED. PIE MISSING FROM BREAK ROOM. ALL PIE MISSING FROM BREAK ROOM.')");
      if (!f("HOL_SZ_SNARF")) { set("HOL_SZ_SNARF"); TB.save(); await say("(A sticky paw print on the clipboard. It smells like huckleberry. Like Marge's pie.)"); await notice("New side quest: Pie in the Sky. (Menu > Journal > Side Quests)"); }
    },
    async hunter() {
      if (f("HOL_SZ_HUNTER")) { await say("(The ripple in the air nods toward the big dark shape by the stairs. Three tiny red dots line up on it. It's waiting for you.)"); return; }
      await say("(The air ripples, and for a second you see it: a tall hunter, mottled olive and black, four tusks around its mouth, three red dots glowing on its shoulder.)");
      await say("(It looks at you. Then at your Echoes. Then at the dark shape curled across the stairs. It taps its chest once, then points at you, then at the shape.)");
      await say("(It doesn't want to fight you. It wants to fight THAT. With you.)");
      set("HOL_SZ_HUNTER"); TB.save();
    },
    async queen() {
      if (!f("HOL_SZ_HUNTER")) { await say("(Something huge and glossy black, curled around the stairs. It hasn't seen you. Behind you, the air ripples, like someone clearing their throat.)"); return; }
      await say("(The black shape uncurls. It's enormous. Its long head turns to you with no eyes at all, and a second little jaw slides out between its teeth, dripping green.)");
      await TB.moment("SP-HOL-56");
      await say("(Beside you, the air ripples and the Hunter steps out of nothing, a wrist-blade out.)");
      TB.moment(null);
      const r = await D.wild("Acidmaw", 93, { respect: true, noInk: true,
        hud: () => "THE HUNTER fights beside you",
        onTurn: D.partner("THE HUNTER", "Cloakstalker", { first: "(The Hunter clicks, low. Its three red dots settle on the Acidmaw.)", pct: 0.12 }) });
      if (r === "lose" || r === "run") { await say("(The Acidmaw slithers back over the stairs. The Hunter melts into the air. It'll wait. It's very good at waiting.)"); return; }
      await say("(The Acidmaw shrieks, folds itself up, and flees into the vents. The stairs are clear.)");
      await say("(The Hunter turns to you. It unhooks a cord of polished meteorite beads from its belt and holds it out. A trophy. For you.)");
      await D.giveGear("trophy_cord");
      await say("(Then it nudges forward a small shimmering youngster, half invisible, that has been hiding behind its legs the whole time. It wants you to teach this one to hunt.)");
      const m = D.gift("Shimmerkit", 88);
      await notice("Shimmerkit joined you! (" + (S().party.includes(m) ? "Party" : "Box") + ")");
      await say("(When you look back up, the Hunter is gone. Only a ripple, and three red dots, and then nothing.)");
      set("HOL_SZ_QUEEN"); TB.save();
    },
    async pike() {
      await say("(A man in a dark suit, grey hair cut perfectly flat, standing in front of a glass case. Inside, curled up small, is the visitor. Its fingertip is barely glowing.)");
      await lines("DIRECTOR PIKE", ["Director Halden Pike. Site Zero. Forty-one years. Do you know what I do here? I make sure nothing is unexplained.",
        "A light in the sky is a balloon. A thing in the loch is a log. A visitor is a specimen. Specimens get filed. Files get closed. That's how people sleep at night.",
        "The Redactors call me old-fashioned. I call them amateurs. I was stamping EXPLAINED on the sky before they had a single rubber stamp."]);
      const c = await choose(["It's not a specimen. It's lost.", "People sleep fine with a little wonder."]);
      await say("DIRECTOR PIKE", c === 0 ? "Lost things get found. By me. Then they get filed." : "Wonder is just a question nobody's answered yet. I answer them. Then I stamp them.");
      await say("DIRECTOR PIKE", "My rules: everything I can't explain gets [CLASSIFIED]. Including some of your moves.");
      const ok = await D.battle({ name: "DIRECTOR PIKE", look: L.pike, team: [["Greyvoy", 94], ["Domezap", 94], ["Skittermaw", 94], ["Saucerain", 95]], bg: "night", prize: 8000,
        win: ["...I can't explain that. I can't explain any of it. Forty-one years."],
        rules: { hud: () => "CLASSIFIED: every third turn, your move is blacked out",
          myMove: (B) => { B.pikeT = (B.pikeT || 0) + 1; return B.pikeT % 3 === 0 ? "DIRECTOR PIKE: [CLASSIFIED]. (A black bar slides over your move. Next turn it's back.)" : null; } } });
      if (!ok) return;
      await lines("DIRECTOR PIKE", ["Walt used to sit with them, you know. Down here. On his lunch break. He'd tell them about Lorna. About the stars over the barrens.",
        "I wrote him up for it. Forty times.", "...Open the case. Go on. I'm going to go and stand in the dark and not explain anything for a while."]);
      set("HOL_SZ_PIKE"); TB.save();
    },
    async glassCase() {
      if (f("HOL_SZ_RESCUED")) { await say("(The case is empty. On the glass, a small fingerprint, still glowing faintly.)"); return; }
      if (!f("HOL_SZ_PIKE")) { await say("(The visitor is inside, curled small. It sees you and presses its glowing finger to the glass. Director Pike is standing right in front of the latch.)"); return; }
      await say("(You open the case. The visitor unfolds, wobbles, and wraps its long arms around you. Its finger glows bright again, warm pink-orange, all the way.)");
      await say("(It points up. Up through the ceiling, through the hangar, through the sky. Home. It's time.)");
      set("HOL_SZ_RESCUED"); TB.save();
      await notice("Bring the visitor back to Ember Crater in the Pine Barrens.");
    },
    async home() {
      await say("(Ember Crater, at night. Lorna is there with her thermos. The visitor finishes the beacon: the Radio Dial on top, the Music Box inside, the Pie Tin tilted at the sky.)");
      await say("(The music box plays its five notes. The dial crackles. The pie tin catches the moonlight and throws it straight up.)");
      await say("(For a long time, nothing. Then one star blinks. Then it gets bigger. Then it isn't a star at all.)");
      await TB.moment("SP-HOL-57");
      await say("(A ship like a seed-pod, glowing soft orange, settles over the crater without a sound. A door opens. Inside, other long necks, other huge kind eyes, other glowing fingertips. Waving.)");
      await say("(The visitor turns back to you. It touches its glowing finger to your forehead. Then to Lorna's. Then it points at the beacon, and at you.)");
      await say("(In your head, as clear as a voice: 'I'll be right here.')");
      await say("STARGAZER LORNA", "(crying, waving with both arms) Tell Walt's friend he said hello! ...Oh, I don't know if that's how it works. Tell it anyway!");
      TB.moment(null);
      await say("(The ship rises. Something small drops from the door, glowing, and lands in your hands: a seed-pod, warm. It cracks open. A tiny Glimfinger blinks up at you.)");
      const m = D.gift("Glimfinger", 88);
      await notice("Glimfinger joined you! (" + (S().party.includes(m) ? "Party" : "Box") + ")");
      await say("STARGAZER LORNA", "They left you one of their own. To keep you company. Walt would have cried his eyes out. Here: his old hat. Kept the mind rays off, he said.");
      await D.giveGear("tinfoil_hat"); await D.pay(8000, [["homingbeacon", 1], ["starink", 5]]);
      set("HOL_SZ_DONE"); TB.save();
    },

    // ---------- HOL-D5: Pie in the Sky ----------
    async snarfle() {
      if (f("HOL_PIE_DONE")) { await say("MARGE", "He sends postcards now. From SPACE. They all say the same thing: 'MORE PIE.' I mail him one a week."); return; }
      if (!f("HOL_PIE_MET")) {
        await say("(Under the corner booth, something shaggy and cinnamon-brown is eating a whole pie with both paws. It has a long ridged snout. It looks up. It does not stop chewing.)");
        await lines("SNARFLE", ["Hey! HEY. You're not a grey suit. Good. Pull up a booth, kid. Try the huckleberry. Actually, don't, it's mine.",
          "Name's Snarfle. Specimen 4, if you ask the suits. Don't ask the suits.", "I crash-landed in the barrens, they stuck me in a tube, I got bored, I left. Followed my nose. My nose led here. My nose is never wrong."]);
        await say("MARGE", "That's eleven pies, hon. ELEVEN. And he keeps telling me jokes. ...Some of them are pretty good.");
        set("HOL_PIE_MET"); TB.save();
      }
      if (!f("HOL_PIE_HID")) {
        await say("(The door jingles. Three grey suits walk in and sit at the counter. Snarfle drops flat under the table and pulls the tablecloth over his snout.)");
        await say("SNARFLE", "(whisper) Cover for me. I'll owe you. I'll owe you a pie. Not one of these. One I haven't eaten yet. If that exists.");
        const qs = [
          ["AGENT IN GREY", "Ma'am. We're looking for a shaggy brown... weather balloon. About this tall. Likes pie.", ["Never seen one.", "Under that booth!"], 0, "Very helpful, citizen."],
          ["AGENT IN GREY", "Then why is there a trail of crumbs leading to that table?", ["I'm a very messy eater.", "The crumbs are a weather balloon."], 0, "...Fair. Everybody's messy at this diner."],
          ["AGENT IN GREY", "And why is your tablecloth chewing?", ["It's a talking tablecloth. Hollowmere thing.", "Hiccups."], 0, "...It's Hollowmere. We'll allow it."],
        ];
        for (const [who, q, opts, right, ok] of qs) {
          await say(who, q);
          const c = await choose(opts);
          if (c === right) { await say(who, ok); continue; }
          await say("SNARFLE", "(from under the table) You're TERRIBLE at this!");
          const won = await D.battle({ name: "AGENT IN GREY", look: L.greysuit, team: [["Greyvoy", 91], ["Domezap", 91]], bg: "night", prize: 3000, win: ["That was not a weather balloon. That was a battle. I need to file this."] });
          if (!won) return;
        }
        await say("(The agents finish their coffee, leave a very small tip and walk out. Snarfle crawls out with the tablecloth still on his head.)");
        await say("SNARFLE", "Kid. KID. You lie like a professional. I mean that as a compliment. On my planet, that's a compliment.");
        set("HOL_PIE_HID"); TB.save();
      }
      await lines("SNARFLE", ["Okay, here's the deal. I owe Marge eleven pies. I don't have eleven pies. I don't have pockets.",
        "So: pie-eating contest. Me and my family against you. If you win, I work off the pies here. Washing dishes. Telling jokes. Mostly jokes.", "If I win, I get a twelfth pie. Deal? Deal."]);
      const ok = await D.battle({ name: "SNARFLE", look: { shirt: "#e8a040", hair: "#8a5a3a", pants: "#8a5a3a" }, team: [["Snarfle", 92], ["Snarfalot", 92], ["Snarfmaster", 93]], bg: "night", prize: 4000,
        intro: ["Ding ding! Forks up! Eat fast, lose slow!"], win: ["Oof. I'm stuffed. I'm BEATEN. I'm stuffed AND beaten. Worst day of my life. Best pie of my life."],
        rules: { hud: () => "PIE RULE: every 2nd turn, Snarfle's Echo eats a pie and heals",
          onTurn: async (B) => { if (B.turn % 2) return; const foe = B.foe(); if (!foe || foe.hp <= 0) return; foe.hp = Math.min(foe.maxhp, foe.hp + Math.floor(foe.maxhp * 0.12)); await say("(" + TB.monName(foe) + " eats a whole pie in one bite and feels a bit better!)"); } } });
      if (!ok) return;
      await lines("SNARFLE", ["Fine. FINE. A deal's a deal. I'll wash dishes. Marge, where are the dishes? ...Marge, why are there so many dishes?",
        "Kid, take my nephew with you. He's been eating your Echo food since you walked in. He likes you. He likes everybody with snacks."]);
      const m = D.gift("Snarfle", 88);
      await notice("Snarfle joined you! (" + (S().party.includes(m) ? "Party" : "Box") + ")");
      await say("MARGE", "He's actually a very good dishwasher, hon. He licks them first. ...I'm choosing not to think about that. Here, take a pie for the road. Take three.");
      await D.pay(3000, [["famouspie", 3], ["starink", 2]]);
      set("HOL_PIE_DONE"); TB.save();
    },

    // ---------- HOL-D6: Abduction Night ----------
    async omen() {
      if (f("HOL_AB_OMEN")) { await say("(The bridge girders are empty. Just rust and fog. But you can still feel where the red eyes were.)"); return; }
      await say("(On the top girder of the Silver Bridge, two red eyes. A tall, folded shape, like a moth wearing a long coat. A Pleasantwing. It's looking right at you.)");
      await say("(It doesn't move. It blinks. Long, short, long. Then it lifts one wing and points it south, toward the Pine Barrens. Toward Thirteen Pines.)");
      await say("(Then, up above the fog, a light that isn't the moon slides slowly across the sky. Green. Round. Heading the same way.)");
      await say("(The red eyes blink once more, like someone saying 'hurry,' and the shape folds into the fog and is gone.)");
      set("HOL_AB_OMEN"); TB.save();
      await notice("New side quest: Abduction Night. (Menu > Journal > Side Quests)");
    },
    async larkins() {
      if (f("HOL_AB_DONE")) { await say("MA LARKIN", "Thirteen's been sleeping on the roof every night, just in case. She says the stars are friendlier now. One of them waved."); return; }
      if (!f("HOL_AB_OMEN")) return TB.HOL3.larkin();
      if (!f("HOL_AB_WARN")) {
        await lines("MA LARKIN", ["A saucer? Over the Barrens? For THIRTEEN?", "...She has been staring up all week. Says something up there keeps calling her name. Well. Her number.",
          "Right. Everybody in the house. Thirteen, off the roof. Kid, the yard's yours. Hold it till sunrise."]);
        set("HOL_AB_WARN"); TB.save();
        return;
      }
      await say("MA LARKIN", "Out in the yard, hon! They're coming! Thirteen's right behind you!");
    },
    async yard() {
      if (f("HOL_AB_DONE")) { await say("(A big round patch of flattened grass in the yard, in a perfect circle. Ma Larkin has put a birdbath in the middle of it.)"); return; }
      if (!f("HOL_AB_WARN")) { await say("(The Larkins' yard. Quiet. Too quiet, for a house with thirteen kids.)"); return; }
      const T = () => D.partner("THIRTEEN", "Pinewing", { first: "THIRTEEN: SCREEEEECH! (That's 'nobody takes me anywhere' in Pinewing.)", pct: 0.1 });
      if (!f("HOL_AB_W1")) {
        await say("(A hum. A beam of pale green light stabs down into the yard. Three tiny grey shapes float down it, probes blinking.)");
        const ok = await D.battle({ name: "GREEBIT SCOUTS", look: L.greysuit, team: [["Greebit", 92], ["Greebit", 92], ["Greyvoy", 92]], bg: "night", prize: 2000,
          intro: ["(The Greebits blink at you. Their probes blink at you. It's a lot of blinking.)"], win: ["(The scouts zip back up the beam, very offended.)"], rules: { onTurn: T() } });
        if (!ok) return;
        set("HOL_AB_W1"); TB.save();
        await say("THIRTEEN", "SKREE! (She lands on the porch rail, wings out, very proud. Then hides behind you.)");
      }
      if (!f("HOL_AB_W2")) {
        const c = await choose(["Hold the porch", "Hold the barn", "Get up on the roof"], "Where do you stand for the next wave?");
        await say(["(You plant your feet on the porch. Behind the door, twelve Larkin kids press their noses to the window.)", "(You stand at the barn door. The goats inside are absolutely not okay with any of this.)", "(You climb onto the roof next to Thirteen. From up here you can see the whole saucer. It is VERY big.)"][c]);
        await say("(The beam comes down again. This time the things in it have helmets, ray guns, and brains much too big for them.)");
        const ok = await D.battle({ name: "BRAINBUB RAIDERS", look: L.greysuit, team: [["Brainbub", 92], ["Domezap", 93], ["Greyvoy", 93]], bg: "night", prize: 2000,
          intro: ["(One of them taps its glass helmet and points at Thirteen. 'Brains,' it says. 'No,' you say.)"], win: ["(The raiders float back up, waving their little ray guns, mostly at each other.)"], rules: { onTurn: T() } });
        if (!ok) return;
        set("HOL_AB_W2"); TB.save();
      }
      await say("(The hum gets deeper. The whole saucer comes down, lower and lower, until its lights are on the treetops. A wide green beam spreads over the yard and finds Thirteen. Her hooves leave the ground.)");
      await TB.moment("SP-HOL-58");
      await say("MA LARKIN", "(from the window) PUT HER DOWN!");
      TB.moment(null);
      const ok = await D.battle({ name: "THE SAUCER", look: L.greysuit, team: [["Greyvoy", 94], ["Saucerain", 95]], bg: "night", prize: 6000,
        intro: ["(The pilot in the glass dome looks down at you, calm as anything. It holds up a little sign: SAMPLE. Then points at Thirteen.)"], win: ["(The beam flickers out. Thirteen drops into your arms. The saucer wobbles, lifts, and zips off over the pines like a skipped stone.)"],
        rules: { hud: () => "TRACTOR BEAM: Thirteen is floating. Win fast!", onTurn: T() } });
      if (!ok) return;
      await say("(The yard is quiet. A perfect circle of flattened grass. And in the middle of it, a tiny grey alien, sitting very still, probe blinking. They left without it.)");
      await say("THIRTEEN", "Skree? (She sniffs it. It sniffs her back with its probe. They are now best friends. That took one second.)");
      await lines("MA LARKIN", ["Well. Thirteen kids, and now a fourteenth thing in the yard. It can't stay, hon. We're full. Mostly of Thirteen.", "You take it. It already likes you. It's been probing your shoelace for a full minute."]);
      const m = D.gift("Greebit", 88);
      await notice("Greebit joined you! (" + (S().party.includes(m) ? "Party" : "Box") + ")");
      await D.pay(6000, [["starink", 3], ["masterink", 1]]);
      set("HOL_AB_DONE"); TB.save();
    },
  };
  TB.SITEZERO = SITE;

  // ======================================================================
  //  PEOPLE AND THINGS ON EXISTING MAPS
  // ======================================================================
  D.npc("hol_barrens", 24, 19, { id: "dp_sz_lorna", look: L.lorna, dir: "right", cond: () => f("HOL_M04_DONE"), talk: () => SITE.lorna() });
  D.npc("hol_barrens", 27, 19, { id: "dp_sz_glim", look: {}, dir: "down", cond: () => (f("HOL_SZ_MET") && !f("HOL_SZ_TAKEN")) || (f("HOL_SZ_RESCUED") && !f("HOL_SZ_DONE")),
    drawFn: (px, py, t) => { TB.rr(px + 22, py + 8, 20, 26, 9, "#a8885a", "#3a2a18", 2); TB.rr(px + 28, py - 8, 8, 18, 4, "#a8885a"); const c = TB.ctx; c.fillStyle = "#1a2a4a"; c.beginPath(); c.arc(px + 30, py - 8, 3, 0, 7); c.arc(px + 36, py - 8, 3, 0, 7); c.fill(); c.fillStyle = "rgba(255,170,100," + (0.6 + 0.4 * Math.sin(t * 3)) + ")"; c.beginPath(); c.arc(px + 46, py + 14, 4, 0, 7); c.fill(); },
    talk: () => SITE.crater() });
  D.obj("hol_radio", 2, 3, { id: "dp_sz_dial", cond: () => f("HOL_SZ_FOUND") && !S().bag.radiodial && !f("HOL_SZ_TAKEN"), draw: (px, py) => { TB.rr(px + 18, py + 10, 28, 28, 14, "#c8a040", "#3a2a10", 3); },
    use: async () => { await say("DJ FOGGY FRAN", "That old dial? Came with the station. Picks up stations that don't exist. Tuned it once and heard somebody humming five notes. Take it, hon. It's been waiting for somebody."); await D.pay(0, [["radiodial", 1]]); } });
  D.obj("hol_cabinb", 6, 3, { id: "dp_sz_box", cond: () => f("HOL_SZ_FOUND") && !S().bag.musicbox && !f("HOL_SZ_TAKEN"), draw: (px, py) => { TB.rr(px + 16, py + 14, 32, 22, 4, "#8a4a6a", "#2a1020", 3); },
    use: async () => { await say("(A little music box. It plays five notes and stops, like a question.)"); await say("JUNE", "Grandma found it in the barrens when she was little. It was warm. It's always a little warm. ...You can borrow it. Bring it back if it's not for aliens. Keep it if it is."); await D.pay(0, [["musicbox", 1]]); } });
  D.obj("hol_diner", 7, 2, { id: "dp_sz_tin", cond: () => f("HOL_SZ_FOUND") && !S().bag.pietin && !f("HOL_SZ_TAKEN"), draw: (px, py) => { const c = TB.ctx; c.fillStyle = "#d8dce4"; c.beginPath(); c.ellipse(px + 32, py + 26, 16, 6, 0, 0, 7); c.fill(); },
    use: async () => { await say("MARGE", "A pie tin? For a beacon? To space? Hon, take the shiny one. If anything's watching, I want them to know we keep a clean kitchen."); await D.pay(0, [["pietin", 1]]); } });
  D.npc("hol_diner", 11, 7, { id: "dp_snarfle", look: { shirt: "#e8a040", hair: "#8a5a3a", pants: "#8a5a3a" }, dir: "left", cond: () => f("HOL_SZ_SNARF"), talk: () => SITE.snarfle() });
  D.obj("hol_gorge", 10, 14, { id: "dp_ab_moth", cond: () => f("HOL_SZ_DONE") && f("HOL_S05_DONE") && !f("HOL_AB_OMEN"),
    draw: (px, py, t) => { const c = TB.ctx; c.fillStyle = "#3a3a44"; c.beginPath(); c.ellipse(px + 32, py + 10, 12, 26, 0, 0, 7); c.fill(); c.fillStyle = "rgba(255,40,40," + (0.6 + 0.4 * Math.sin(t * 2)) + ")"; c.beginPath(); c.arc(px + 27, py - 6, 3, 0, 7); c.arc(px + 37, py - 6, 3, 0, 7); c.fill(); },
    use: () => SITE.omen() });
  D.obj("hol_barrens", 10, 9, { id: "dp_ab_yard", cond: () => f("HOL_AB_OMEN"), draw: (px, py, t) => { if (f("HOL_AB_DONE")) return; if (!f("HOL_AB_WARN")) return; const c = TB.ctx; c.fillStyle = "rgba(120,255,150," + (0.15 + 0.1 * Math.sin(t * 3)) + ")"; c.beginPath(); c.ellipse(px + 32, py + 30, 28, 10, 0, 0, 7); c.fill(); },
    use: () => SITE.yard() });
  // Ma Larkin speaks first about the saucer once the moth has warned you
  if (TB.HOL3 && TB.HOL3.larkin) { const prev = TB.HOL3.larkin; TB.HOL3.larkin = function () { return f("HOL_AB_OMEN") && !f("HOL_AB_DONE") ? SITE.larkins() : prev.apply(TB.HOL3, arguments); }; }
  // a few alien Echoes wander the Pine Barrens at night once Site Zero is open
  const pb = TB.MAPS.hol_barrens;
  if (pb && pb.encounters) { const base = pb.encounters.table; Object.defineProperty(pb.encounters, "table", { get: () => (f("HOL_SZ_ON") ? base.concat([["Greebit", 87, 89, 1]]) : base), configurable: true }); }

  // ======================================================================
  //  SIDE QUESTS (Journal)
  // ======================================================================
  const q = D.qf;
  TB.QL.add({ id: "HOL-D4", realm: "Hollowmere", name: "The Visitor", from: "Stargazer Lorna, the Pine Barrens",
    start: q("HOL_SZ_MET"), rumor: () => (f("HOL_M04_DONE") ? "An old woman with a telescope sits out in the Pine Barrens every night. She says something green fell into Ember Crater." : null),
    steps: [
      { t: "Look in Ember Crater", hint: "South-east in the Pine Barrens. Be gentle.", done: q("HOL_SZ_FOUND") },
      { t: "Find a dial, a music box and something shiny", hint: "Radio KFOG, June's cabin and the Sighting Diner, all in Pinecrook.", done: () => parts() >= 3 || f("HOL_SZ_TAKEN") },
      { t: "Bring them to the visitor", hint: "Ember Crater.", done: q("HOL_SZ_TAKEN") },
      { t: "Get through the Perimeter and Hangar Zero", hint: "Through the east pines. Read the hangar poster before you pull anything.", done: q("DEEP_hol_sz2") },
      { t: "Get through the Specimen Lab", hint: "The security questions. Walt's computer, and tube 2, can help.", done: q("DR_hol_sz3_2") },
      { t: "Clear Containment with the Hunter", hint: "Meet the ripple in the air first.", done: q("HOL_SZ_QUEEN") },
      { t: "Beat Director Pike in the Crash Room", hint: "Every third turn, your move is [CLASSIFIED].", done: q("HOL_SZ_PIKE") },
      { t: "Open the glass case", hint: "The Crash Room.", done: q("HOL_SZ_RESCUED") },
      { t: "Send the visitor home", hint: "Ember Crater, with the beacon.", done: q("HOL_SZ_DONE") },
    ] });
  TB.QL.add({ id: "HOL-D5", realm: "Hollowmere", name: "Pie in the Sky", from: "Specimen 4's empty tube, Site Zero",
    start: q("HOL_SZ_SNARF"), rumor: () => (f("HOL_SZ_TAKEN") ? "Marge says somebody's been eating every pie in the Sighting Diner. Through a locked door." : null),
    steps: [
      { t: "Find out who's eating Marge's pies", hint: "The Sighting Diner, Pinecrook. Under a booth.", done: q("HOL_PIE_MET") },
      { t: "Hide Snarfle from the agents", hint: "Say whatever keeps them at the counter.", done: q("HOL_PIE_HID") },
      { t: "Win the pie-eating contest", hint: "Every 2nd turn, his Echo eats a pie and heals.", done: q("HOL_PIE_DONE") },
    ] });
  TB.QL.add({ id: "HOL-D6", realm: "Hollowmere", name: "Abduction Night", from: "A red-eyed moth on the Silver Bridge",
    start: q("HOL_AB_OMEN"), rumor: () => (f("HOL_SZ_DONE") && f("HOL_S05_DONE") ? "Moth-Watcher Millie says the red eyes on the Silver Bridge are back. They only come before something bad." : null),
    steps: [
      { t: "Warn the Larkins at Thirteen Pines", hint: "The Pine Barrens.", done: q("HOL_AB_WARN") },
      { t: "Hold the yard: the scouts", hint: "The yard by Thirteen Pines. Thirteen fights with you.", done: q("HOL_AB_W1") },
      { t: "Hold the yard: the raiders", hint: "Pick where to stand.", done: q("HOL_AB_W2") },
      { t: "Bring Thirteen down from the beam", hint: "The saucer itself.", done: q("HOL_AB_DONE") },
    ] });
})(window.TB);

// Taleborn Depths: Pantheos. Three long side quests and three multi-floor places (story/11_DEPTHS_AND_MYTHS.md, Section 5).
//   PAN-D1 "Seven Gates Down" (from PAN-E18): the Starwell's Seven Gates, a spiral stair of four floors under the Keystone Arch.
//   PAN-D2 "Many Voices, One Sky" (from PAN-M10..M14): Censor Vell's grunts rub out the route-stones on the Six Spans; the Saltdeep,
//          four levels of salt and sweet water under Sunreed's river steps; Censor Vell and Primordrake, the first ocean.
//   PAN-D3 "The Path Through the Ironwood" (from PAN-S23): Ironpath Forest, three overgrown sections west of Concordia.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const D = TB.DEEP, L = TB.LOOKS, f = TB.flag, set = TB.setFlag;
  const lines = D.lines;

  Object.assign(L, {
    belit: { shirt: "#2a4a9a", hair: "#1a1a2a", pants: "#c8a040", hat: "#2a4a9a" },
    ennu: { shirt: "#5a6ab8", hair: "#2a1a1a", pants: "#3a3a5a" },
    vell: { shirt: "#3a3a46", hair: "#1a1a22", pants: "#2a2a34", hat: "#2a2a34" },
    kunle: { shirt: "#6a8a3a", hair: "#1a1210", beard: "#1a1210", pants: "#3a2a1a", skin: "#7a4a2a" },
  });

  D.item("gatetablet", "Clay Tablet of Gates", "Belit's tablet. Seven gates going down, and what to leave at each one.");
  D.item("starchart", "Star-reader's Chart", "Ennu's chart. It shows when the evening star is up. For star-lions. And for being on time.");
  D.item("welcometoken", "Welcome Tokens", "Little tokens of welcome, written by travelers on the Six Spans. Vell needs to see these.");

  // ======================================================================
  //  THE SEVEN GATES (down the Starwell, under the Keystone Arch)
  // ======================================================================
  const SG = { floor: "#2a2a48", floor2: "#24243e", wall: "#12122a", carpet: "#3a4a9a", tall: "#3a3a5a", battleBg: "space" };
  const sgEnc = { rate: 0.1, table: [["Tripup", 62, 64, 3], ["Fatecaw", 62, 64, 3], ["Obsicub", 62, 64, 3], ["Gatehound", 64, 66, 1], ["Smokejag", 64, 66, 1]] };
  const lioness = () => S().party.find((m) => TB.CREATURES[m.species].line === "Starcub");
  const GATE_ITEMS = ["crown", "earrings", "necklace", "breastplate", "belt", "bracelets", "robe"];
  const gateChoice = (n) => ({
    labels: [lioness() ? "Leave one of her jewels" : "Leave something of mine"],
    who: "GATEKEEPER " + (n + 1),
    q: ["(A stone gatekeeper with lapis eyes blocks the stair. Its voice is like a door closing.)", "'Gate " + (n + 1) + " of seven. To pass, leave something here. The " + GATE_ITEMS[n] + ", as in the tale.'"],
    after: () => (lioness() ? "(One of the seven lapis jewels in " + TB.monName(lioness()) + "'s mane goes dark and floats to the gatekeeper's hand. She doesn't flinch. The gate opens.)" : "(You leave your " + ["hat", "earring", "scarf", "pin", "belt", "bracelet", "cloak"][n] + " on the step. The gatekeeper nods. The gate opens.)"),
  });
  D.dungeon({
    id: "pan_sevengates", name: "The Seven Gates", realm: "Pantheos", kit: "TILE-DEEP-PAN-01", theme: SG, enc: sgEnc, exitStairs: true,
    entrance: { map: "pan_keystone", x: 20, y: 12, look: "stairs", label: "Starwell", cond: () => f("PAN_GATES_ON"),
      blockedText: ["(A spiral stair goes down into the Starwell, into pure night. Seven gates, carved one under another. A stone voice: 'Not without the tablet.')"] },
    floors: [
      { id: "pan_sg1", name: "The Seven Gates: Gates 1 and 2", banner: "Gates 1 and 2",
        map: [
          "WWWWWWWWWWWWWWWWWW",
          "WEFFFFFFWFFFFFFFFW",
          "WFF1FFFFCFFF2FFFFW",
          "WFFFFFFFWFFFFFFFFW",
          "WWWWWWWWWWWWWCWWWW",
          "WFFFFFFFFFFFFFF>FW",
          "WWWWWWWWWWWWWWWWWW",
        ],
        choices: [gateChoice(0), gateChoice(1)],
        spots: {
          1: { sign: ["(Carved on the wall: 'The queen of heaven went down to the land below. At each gate, she left something. She arrived with nothing at all.')"] },
          2: { trainer: { id: "dp_sg_shade1", name: "STAR-WATCHER SHADE", sight: 2, team: () => D.team([["Trimorrow", 66], ["Obsidjag", 66]]), intro: ["(A faint figure made of starlight.) Going down? Everyone does, once. Show me you'll come back up."], winLines: ["You'll come back. I can tell."], prize: 4000 }, look: L.ennu, dir: "down" },
        } },
      { id: "pan_sg2", name: "The Seven Gates: Gates 3 and 4", banner: "Gates 3 and 4", dark: true, light: 190,
        map: [
          "WWWWWWWWWWWWWWWWWW",
          "W<FFFFFWFFFFFFFFFW",
          "WFFFFFFCFF1FFFFFFW",
          "WFF2FFFWFFFFFFFFFW",
          "WWWWWWWWWWWWCWWWWW",
          "WFFFFFFFFFFFFFF>FW",
          "WWWWWWWWWWWWWWWWWW",
        ],
        choices: [gateChoice(2), gateChoice(3)],
        spots: {
          1: { trainer: { id: "dp_sg_shade2", name: "STAR-WATCHER SHADE", sight: 2, team: () => D.team([["Kerberax", 67], ["Smokejag", 66], ["Fordcrow", 66]]), intro: ["Halfway. It gets darker. The dark is not your enemy. Your hurry is."], winLines: ["Slowly, now."], prize: 4000 }, look: L.ennu, dir: "down" },
          2: { sign: ["(Scratched into the stone by a much smaller hand: 'Ennu was here. I was late.')"] },
        } },
      { id: "pan_sg3", name: "The Seven Gates: Gates 5 and 6", banner: "Gates 5 and 6", dark: true, light: 150,
        map: [
          "WWWWWWWWWWWWWWWWWW",
          "W<FFFFFFFFWFFFFFFW",
          "WFFFF1FFFFCFFFF$FW",
          "WFFFFFFFFFWFFFFFFW",
          "WWWWCWWWWWWWWWWWWW",
          "WFFFFFFF2FFFFFF>FW",
          "WFFFFFFFFFFFFFFFFW",
          "WWWWWWWWWWWWWWWWWW",
        ],
        choices: [gateChoice(4), gateChoice(5)],
        chests: [{ item: "gildedink", n: 3 }],
        spots: {
          1: { sign: ["(The stars on the wall are fewer here. Most of the light is coming from you now.)"] },
          2: { trainer: { id: "dp_sg_shade3", name: "STAR-WATCHER SHADE", sight: 2, team: () => D.team([["Netherqueen", 68], ["Trimorrow", 67], ["Obsidjag", 67]]), intro: ["One more gate after this. Then nothing. Are you ready for nothing?"], winLines: ["Then go meet it."], prize: 4200 }, look: L.ennu, dir: "up" },
        } },
      { id: "pan_sg4", name: "The Seven Gates: Gate 7 and the Dark", banner: "Gate 7", dark: true, light: 110, enc: null,
        map: [
          "WWWWWWWWWWWWWWW",
          "W<FFFFFWFFFFFFW",
          "WFFFFFFCFFFFFFW",
          "WFFFFFFWFF1FFFW",
          "WFFFFFFWFFFFFFW",
          "WWWWWWWWWWWWWWW",
        ],
        choices: [gateChoice(6)],
        spots: {
          1: { obj: true, draw: () => {}, use: () => PAN.dark() },
        } },
    ],
  });

  // ======================================================================
  //  THE SALTDEEP (down, under Sunreed's river steps)
  // ======================================================================
  const SD = { floor: "#3a5a6a", floor2: "#34525e", wall: "#1a2a34", carpet: "#4a8a6a", tall: "#2a4a5a", water: "#1a4a6a", battleBg: "night" };
  const sdEnc = { rate: 0.12, table: [["Brinewyrm", 64, 66, 3], ["Abyssring", 65, 67, 1], ["Kerberax", 64, 66, 2], ["Mellotter", 63, 65, 2], ["Lotalotl", 63, 65, 2]] };
  D.dungeon({
    id: "pan_saltdeep", name: "The Saltdeep", realm: "Pantheos", kit: "TILE-DEEP-PAN-02", theme: SD, enc: sdEnc, exitStairs: true,
    smash: ["Brawl", "Stone", "Metal", "Divine"], smashText: "A cracked wall. Something on the other side sounds hollow.",
    entrance: { map: "pan_sunreed", x: 18, y: 22, look: "stairs", label: "Saltdeep", cond: () => f("PAN_ARC_2"),
      blockedText: ["(Old stone steps go down under the river. Two streams trickle down them, one salty, one sweet. A grey rope blocks the way: 'CLOSED. BY ORDER OF THE CENSOR.')"] },
    floors: [
      { id: "pan_sd1", name: "The Saltdeep, Level 1: Salt Halls", banner: "The Salt Halls",
        map: [
          "WWWWWWWWWWWWWWWWWWWW",
          "WEFFFF~~~~FFFFWFFFkW",
          "WFF1FF~~~~FF2FDFFFFW",
          "WFFFFFFFFFFFFFWFFFFW",
          "W~~~FFFFFFFF~~WWWFWW",
          "WkFFFF~~~~FFFFFFFFFW",
          "WFFFFF~~~~FFFFFF>FFW",
          "WWWWWWWWWWWWWWWWWWWW",
        ],
        keys: true,
        spots: {
          1: { sign: ["(Grey streams run along the floor. Look closely: they're made of tiny faded words. Names, rubbed off the route-stones.)"] },
          2: { trainer: { id: "dp_sd_grunt1", name: "REDACTOR GRUNT", sight: 3, team: () => D.team([["Abyssring", 67], ["Kerberax", 66]]), intro: ["It's damp. Vell said it would be damp. He's very honest about damp."], winLines: ["Still damp. Now also sad."], prize: 4000 }, look: L.grunt, dir: "down" },
        } },
      { id: "pan_sd2", name: "The Saltdeep, Level 2: Sweet Halls", banner: "The Sweet Halls",
        map: [
          "WWWWWWWWWWWWWWWWWWWW",
          "W<FFFF\"\"\"\"FFFFFFFFFW",
          "WFFFFF\"\"\"\"FF1FFFFFFW",
          "WFF2FFFFFFFFFFFFFFFW",
          "WWWWWWWWWWWWXWWWWWWW",
          "WFFFFFFFFFFFFFFF>FFW",
          "WWWWWWWWWWWWWWWWWWWW",
        ],
        spots: {
          1: { trainer: { id: "dp_sd_grunt2", name: "REDACTOR GRUNT", sight: 3, team: () => D.team([["Obsidjag", 67], ["Trimorrow", 67]]), intro: ["Do you hear her? Breathing? I don't like it. I want to go home and be bored."], winLines: ["Okay. Home. Bored. Going."], prize: 4000 }, look: L.grunt, dir: "down" },
          2: { npc: true, id: "dp_sd_bull", look: {}, dir: "down", cond: () => !f("DX_pan_sd2_12_4"),
            drawFn: (px, py) => { TB.rr(px + 6, py - 10, 52, 66, 8, "#8a7a5a", "#3a2a1a", 3); TB.rr(px + 14, py - 2, 36, 20, 6, "#a89a7a"); },
            talk: async () => { await say("(A stone winged bull stands on a plinth. Its eyes are carved like a smile. It looks at the cracked wall to the east, then back at you.)"); await say("(A strong Echo could knock the cracked wall down. The bull would like that very much.)"); } },
        } },
      { id: "pan_sd3", name: "The Saltdeep, Level 3: The Last Door", banner: "The Last Door",
        map: [
          "WWWWWWWWWWWWWWWW",
          "W<FFFFFFFFFFFF$W",
          "WFFFFF~~~~FFFFFW",
          "WFF1FF~~~~FF2FFW",
          "WFFFFFFFFFFFFFFW",
          "WFFFFFFF>FFFFFFW",
          "WWWWWWWWWWWWWWWW",
        ],
        chests: [{ fn: async () => { set("PAN_COME_IN"); await say("(On a stone shelf: a small clay tablet. Stamped on it, in old wedge marks: COME IN.)"); await say("BELIT (Pageturner)", "That's the oldest welcome we have. Take it. It belongs with the others."); await notice("Got the COME IN tablet! (8 Welcome Tokens)"); } }],
        downCond: () => f("PAN_COME_IN") && f("TR_dp_sd_grunt3"), downText: ["(The last door. A grunt guards it, and there's a clay tablet on the shelf by the stairs you should take first.)"],
        spots: {
          1: { sign: ["(The roar of water, very close now. Two kinds of water, side by side. Something enormous breathes beneath them.)"] },
          2: { trainer: { id: "dp_sd_grunt3", name: "REDACTOR GRUNT", sight: 3, team: () => D.team([["Stonestare", 68], ["Ruinfin", 68]]), intro: ["Censor Vell's in there. With the big water. He said don't let anyone in.", "...He also said 'if the Echoweaver comes, maybe let them in.' He's confusing."], winLines: ["Go on, then. He's been waiting. He waits a lot."], prize: 4200 }, look: L.grunt, dir: "left" },
        } },
      { id: "pan_sd4", name: "The Saltdeep: The Meeting of Waters", banner: "The Meeting of Waters", enc: null,
        map: [
          "WWWWWWWWWWWWWWWWWW",
          "W~~~~~~~\"\"\"\"\"\"\"\"\"W",
          "W~~~~~~~\"\"\"\"\"\"\"\"\"W",
          "WFFFFFFFF1FFFFFFFW",
          "WFFFFFFFFFFFFFFFFW",
          "WFFFFFFF<FFFFFFFFW",
          "WWWWWWWWWWWWWWWWWW",
        ],
        spots: {
          1: { npc: true, id: "dp_vell", look: L.vell, dir: "down", cond: () => !f("PAN_ARC_DEEP"), talk: () => PAN.vell() },
        } },
    ],
  });

  // ======================================================================
  //  IRONPATH FOREST (down a gully west of Concordia)
  // ======================================================================
  const IP = { floor: "#5a6a3a", floor2: "#4e5e34", wall: "#2a3a1a", carpet: "#8a6a3a", tall: "#3a5a2a", battleBg: "forest" };
  const ipEnc = { rate: 0.12, table: [["Machetail", 60, 62, 3], ["Trailhound", 62, 64, 2], ["Antlerkin", 62, 64, 2], ["Gatehound", 62, 64, 1]] };
  D.dungeon({
    id: "pan_ironpath", name: "Ironpath Forest", realm: "Pantheos", kit: "TILE-DEEP-PAN-03", theme: IP, enc: ipEnc, exitStairs: true,
    smash: ["Metal", "Brawl", "Verdant", "Blaze", "Stone"], smashText: "A wall of vines and a fallen tree. A blade-tail, or strong arms, could clear it.",
    entrance: { map: "pan_concordia", x: 3, y: 26, look: "cave", label: "Ironpath", cond: () => f("PAN_IRONPATH_ON"),
      blockedText: ["(A forest path, choked with vines and fallen trees. A smith's sign: 'ROAD CLOSED. KUNLE IS ON IT. THEN WE GO.')"] },
    floors: [
      { id: "pan_ip1", name: "Ironpath Forest: The Vine Road", banner: "The Vine Road",
        map: [
          "WWWWWWWWWWWWWWWWWWWWWW",
          "WE\"\"\"\"FFFXFFFF\"\"\"\"FFFW",
          "WF\"\"1\"FFFWFF2F\"\"\"FFFFW",
          "WFFFFFFFFWFFFFFFFWWXWW",
          "WWWWWWWWWWWWWWWWWWFFFW",
          "WFFFFFFFFFFFFFFF>FFFFW",
          "WWWWWWWWWWWWWWWWWWWWWW",
        ],
        spots: {
          1: { sign: ["(A palm frond tied to a tree: a road-mark. Kunle's grandfather's, maybe. 'A road is a gift.')"] },
          2: { trainer: { id: "dp_ip_hunter", name: "HUNTER ADE", sight: 3, team: () => D.team([["Trailhound", 64], ["Antlerkin", 64]]), intro: ["I hunt the old roads, not Echoes. Well. Both. Battle?"], winLines: ["Your road's clear. Go."], prize: 3600 }, look: L.kunle, dir: "down" },
        } },
      { id: "pan_ip2", name: "Ironpath Forest: The Log Jam", banner: "The Log Jam",
        map: [
          "WWWWWWWWWWWWWWWWWWWW",
          "W<FFFFWFFFFFFFWFFFSW",
          "WFFFFFWFF1FFFFWFFFFW",
          "WFFSFFFFFFFFFFFFFFFW",
          "WFFFFFWFFFFFFFWFFFFW",
          "WWWWWWWWWWWGWWWWWWWW",
          "WFFFFFFFFFFFFFFF>FFW",
          "WWWWWWWWWWWWWWWWWWWW",
        ],
        gateText: "(A jam of huge logs blocks the path. Two big levers made of branches, one on each side, could roll them away.)",
        pullText: () => "(You and your Echoes heave on the branch lever. CREAK. A log rolls into the river.)",
        openText: "(The last log rolls away. SPLOOSH. Sunlight on the path.)",
        spots: {
          1: { trainer: { id: "dp_ip_carver", name: "WOODCARVER FOLA", sight: 2, team: () => D.team([["Machetail", 63], ["Trailhound", 64], ["Strateowl", 64]]), intro: ["I carve road-marks. I need a break. Battle is a break."], winLines: ["Good. Now back to carving."], prize: 3600 }, look: L.kunle, dir: "down" },
        } },
      { id: "pan_ip3", name: "Ironpath Forest: The Last Clearing", banner: "The Last Clearing",
        map: [
          "WWWWWWWWWWWWWWWW",
          "W<FFFFFFFFFFFFFW",
          "WFFFF1FFFF2FFFFW",
          "WFFFFFFFFFFFFFFW",
          "WFF3FFFFFFF4FFFW",
          "WFFFFFFFFFFFFF$W",
          "WWWWWWWWWWWWWWWW",
        ],
        chests: [{ coins: 3000 }],
        spots: {
          1: { npc: true, id: "dp_ip_gruntA", look: L.grunt, dir: "down", cond: () => !f("PAN_IRONPATH_GRUNTS"), talk: () => PAN.ironGrunts() },
          2: { npc: true, id: "dp_ip_gruntB", look: L.grunt, dir: "down", cond: () => !f("PAN_IRONPATH_GRUNTS"), talk: () => PAN.ironGrunts() },
          3: { sign: ["(Three barrels, stamped with a black bar: BLACKOUT INK. STORE WHERE NOBODY WALKS.)"] },
          4: { npc: true, id: "dp_ip_kunle", look: L.kunle, dir: "left", cond: () => f("PAN_IRONPATH_GRUNTS") && !f("PAN_IRONPATH_DONE"), talk: () => PAN.kunleEnd() },
        } },
    ],
  });

  // ======================================================================
  //  STORY
  // ======================================================================
  const SPANS = [["span_laurels", "Span of Laurels"], ["span_reeds", "Span of Reeds"], ["span_lanterns", "Span of Lanterns"], ["span_runes", "Span of Runes"], ["span_oaks", "Span of Oaks"], ["span_plumes", "Span of Plumes"]];
  const tokens = () => SPANS.filter((_, i) => f("PAN_STONE_" + i)).length + (f("PAN_COME_IN") ? 1 : 0);
  const TOKEN_WORDS = ["'Come in, the bread is warm.' (a baker from Delphos)", "'Sit by the river with us.' (a reed-cutter from Sunreed)", "'A lantern for your road.' (an old woman from Jade Moon)",
    "'Our hall has room for one more bench.' (a skald from Skaldhall)", "'Rest under the oak.' (a harper from Glenmorrow)", "'Here is a feather. You belong to the sky now.' (a girl from Featherstep)"];
  const PAN = {
    // ---------- PAN-D1: Seven Gates Down ----------
    async belit() {
      if (!f("PAN_SHARD")) { await say("TABLET-KEEPER BELIT", "I came up from the Ziggurat to read the Keystone's stones. They are older than they look. Like me."); return; }
      if (!f("PAN_GATES_ON")) {
        await lines("TABLET-KEEPER BELIT", ["The oldest tale on our clay. The queen of heaven decided to visit the land below. The underworld.", "There were seven gates. At each gate, the gatekeeper said: 'Leave something here.'",
          "Her crown. Her necklace. Her jewels. One at each gate. Until she arrived with nothing at all.", "She stayed in the dark for three days. And then, with help from her friends, she came back up. And at each gate, they gave back what she had left."]);
        await say("ENNU", "The evening star! That's her! She goes down below the horizon and comes back as the morning star! Sorry. I get excited. I'm Ennu. What time is it? Oh no.");
        await say("BELIT", "The Starwell under this arch has seven gates going down. Since the Taleshard came home, they are open.");
        if (lioness()) await say("BELIT", "And you have a star-lion. Seven lapis jewels in her mane. She may take the journey. Or stay in the sky, and grow in the daylight.");
        else await say("BELIT", "Anyone may walk them. A star-lion would understand them best. But a friend who comes back up is enough.");
        const c = await choose(["We'll go down.", "We'll stay in the light."]);
        if (c !== 0) { await say("BELIT", "Then grow in the daylight. Come back if the dark ever calls. It is patient."); return; }
        await say("BELIT", "Then carry the tablet. And remember: what you leave at a gate, you get back on the way up.");
        TB.give("gatetablet", 1); set("PAN_GATES_ON"); await notice("Got the CLAY TABLET OF GATES! New side quest: Seven Gates Down."); TB.save(); return;
      }
      if (!f("PAN_SEVEN_GATES")) { await say("BELIT", "Seven gates. Leave what they ask. The dark at the bottom is not empty. It only looks it."); return; }
      if (!f("PAN_GATES_DONE")) {
        await say("BELIT", "You came back. Most do, in the tale. That's the point of the tale.");
        await say("ENNU", "Here, take my star chart. It shows when the evening star is out. For star-lions. And for being on time. I never am.");
        TB.give("starchart", 1); await D.pay(0, [["gildedink", 3]]);
        set("PAN_GATES_DONE"); TB.save();
      }
      const m = lioness();
      if (m && TB.CREATURES[m.species].name === "Lapislion" && m.descended) {
        if (m.level < 46) { await say("BELIT", TB.monName(m) + " went down and came back. At level 46, I will help her become what the dark taught her. Underlion."); return; }
        const c = await choose(["Yes, help her Ascend", "Not yet"], "BELIT: She is ready. Underlion, the queen who came back up. Shall we?");
        if (c === 0) await D.ascendTo(m, "Underlion");
        return;
      }
      await say("BELIT", "The gates are open whenever you wish. Some people walk them every year. It helps, to put things down for a while.");
    },
    async dark() {
      if (f("PAN_SEVEN_GATES")) { await say("(The round room of night. Quiet. You remember it.)"); return; }
      await say("(A round room of pure night. Nothing down here. No jewels. No crown. Just you, your Echoes, and the dark.)");
      const m = lioness() || S().party[0];
      await say("(" + TB.monName(m) + " doesn't flinch. It lies down at your feet and waits.)");
      const c = await choose(["We're not afraid.", "I'm a little afraid."]);
      if (c === 0) await say("(It rumbles, low and warm. The dark feels less dark.)");
      else await say("(It leans against your leg. That's all. It's enough.)");
      await say("(After a while, the walls glint. Starlight, from far, far above. The way back up.)");
      await say("(You climb. At each of the seven gates, the gatekeeper holds out what you left there, and you take it back. Seven times.)");
      if (lioness()) { lioness().descended = true; await say("(At the top, " + TB.monName(lioness()) + " has all seven jewels again, and something new in her eyes.)"); }
      set("PAN_SEVEN_GATES"); TB.save();
      await TB.fade(300, true); TB.world.load("pan_keystone", TB.DEEP.DUN.pan_sevengates.entrancePos[0], TB.DEEP.DUN.pan_sevengates.entrancePos[1] + 1, "down"); await TB.fade(300, false);
    },
    // ---------- PAN-D2: Many Voices, One Sky ----------
    async seleneArc() {
      if (!f("PAN_SHARD") || f("PAN_ARC_DONE")) return false;
      if (!f("PAN_ARC_1")) {
        await lines("HIGH ARCHON SELENE", ["Echoweaver. The route-stones on the Six Spans are going blank. Not fading. Being rubbed out. Carefully. Neatly.", "The stones carry the names of the little isles in the fog. Without them, the isles drift away from us.",
          "Oblivia had a second-in-command. Censor Vell. A tidy young man. He never gave back what he took. I think this is him."]);
        const c = await choose(["I'll check every Span.", "Why would he do that?"]);
        if (c === 1) await say("SELENE", "I don't know yet. Something happened in this Hall once. I think it was nothing. Nothing can hurt a great deal.");
        await say("SELENE", "Travelers on the Spans will want to help. Ask them to write a welcome on each stone you fix. We'll need every one.");
        set("PAN_ARC_1"); await notice("New side quest: Many Voices, One Sky."); TB.save(); return true;
      }
      if (!f("PAN_ARC_2")) { await say("SELENE", "Route-stones fixed: " + SPANS.filter((_, i) => f("PAN_STONE_" + i)).length + " of 6. Every welcome counts."); return true; }
      if (!f("PAN_ARC_DEEP")) { await say("SELENE", "Under Sunreed's river there are old steps going down. The Saltdeep. Vell went there. Bring him the welcomes. Bring him back."); return true; }
      await say("(The Hall of Many Voices, the next evening. Travelers from every district are here. A seamstress holds an armful of new cloth.)");
      await say("(Eight new banners unroll beside the six old ones: a lotus, a cowrie, a red gate, a star shell, a birch star, a woven band, a spider's web, and a clay tablet that says COME IN.)");
      await lines("SELENE", ["Fourteen banners. Let it be written.", "No. Let it be read. Out loud. By everyone.", "Vell. You stood by that door for ten years. I am sorry no one asked you in.", "Would you like a job? We need someone to carve route-stones. Someone who knows exactly how they're erased."]);
      await say("VELL", "...I'd carve them very neatly.");
      await say("VELL", "You didn't erase me. You could have. Thank you.");
      await say("SELENE", "And Echoweaver. The archivists of this Hall wear robes in every banner's color. Officially, you're one now. Write yourself down.");
      if (f("PAN_OBLIVIA_REDEEMED")) { await say("(Oblivia lights a lamp by the door. Then she hands Vell a taper.)"); await say("OBLIVIA", "Any order you like."); await say("VELL", "...The one by the door. Last."); }
      await D.giveGear("hall_archivists_robe"); await D.pay(6000, [["ichorink", 10]]);
      set("PAN_ARC_DONE"); set("PAN_VELL_REDEEMED"); TB.save(); return true;
    },
    async stone(i) {
      if (f("PAN_STONE_" + i)) { await say("(The route-stone, freshly carved: the names of the isles, and under them, a welcome: " + TOKEN_WORDS[i] + ")"); return; }
      if (!f("PAN_ARC_1")) { await say("(A route-stone. Its carved names are faint, as if someone has been rubbing them with an eraser.)"); return; }
      if (!f("TR_dp_span_grunt" + i)) { await say("(A grey-hooded grunt is rubbing the stone with a huge eraser. Stop them first.)"); return; }
      await say("(You trace the faded names back into the stone. A traveler crossing the " + SPANS[i][1] + " stops, reads it, and carves a welcome under it:)");
      await say(TOKEN_WORDS[i]);
      set("PAN_STONE_" + i); TB.give("welcometoken", 1);
      await notice("Got a Welcome Token! (" + SPANS.filter((_, k) => f("PAN_STONE_" + k)).length + " of 6)");
      if (SPANS.every((_, k) => f("PAN_STONE_" + k)) && !f("PAN_ARC_2")) { set("PAN_ARC_2"); await say("SELENE (Pageturner)", "Six stones. Six welcomes. The isles are holding. And Vell... someone saw him going down the old river steps in Sunreed. The Saltdeep."); }
      TB.save();
    },
    async vell() {
      await say("(A vast cavern. Two pools side by side, one green and sweet, one deep salt-blue. Between them, a wall of grey mist made of faded words. Vell stands at the edge, holding an eraser. Something enormous moves under the salt water.)");
      await lines("CENSOR VELL", ["You came down. Of course you did.", "Do you know what's under there? The first ocean. Older than every story. Mother of all of them.", "Even she can be forgotten. Listen to her. That's what it sounds like."]);
      await say("(A low, sad rumble shakes the cave.)");
      const c = await choose(["You're making her sad, Vell.", "Tell me what happened."]);
      await say("VELL", c === 0 ? "I'm making her quiet. Like the isles. Like me." : "...Nothing happened. That's the whole story. Nothing, written down.");
      await lines("VELL", ["I was six. We sailed in for the spring festival. My mother wore her best scarf.", "A clerk asked which district we were from. My mother said, 'None. We're from the isles.' And he wrote nothing. Not a word.",
        "I stood by the door of that hall for ten years after. Waiting for someone to write us down.", "Oblivia said, 'Forget them before they forget you.' It made sense. It still makes sense.", "So. You'll battle me. That's what you do. Fine. I'm tidy. I'll be quick."]);
      const ok = await D.battle({ name: "CENSOR VELL", look: L.vell, team: [["Kerberax", 69], ["Stonestare", 69], ["Ruinfin", 70], ["Obsidjag", 70], ["Witchroost", 71]], bg: "night", prize: 7000,
        win: ["...That was untidy. You don't battle like someone who follows a list."], lose: ["You'll come back. Everyone comes back for the isles. Then they leave."] });
      if (!ok) return;
      await say("(The cave shakes hard. The grey mist pours into the salt pool. A great horned head rises from the water, eyes like storms.)");
      await lines("VELL", ["No. No, no. She's waking. I didn't... I only wanted her to sleep.", "Echoweaver. I don't know how to fix this. I only know how to erase."]);
      const p = await choose(["We remember you!", "Vell, help me."]);
      if (p === 0) await say("(Primordrake's great eye turns toward you. It is listening. A little.)");
      else { await say("(You press the Welcome Tokens into Vell's hands.)"); await say("VELL", "These are... welcomes. From everyone."); }
      await say("(The Dream of the First Ocean: Primordrake churns stronger every turn. But each Welcome Token calls a voice that calms her.)");
      let churn = 0, voices = tokens();
      const r = await D.wild("Primordrake", 70, { respect: false,
        hud: () => "CHURNING " + churn + "   Voices left: " + voices,
        onTurn: async (B) => {
          churn++;
          const foe = B.foe(); if (!foe) return;
          if (voices > 0 && churn >= 2) {
            voices--; churn = Math.max(0, churn - 2);
            const v = ["'Come in, the bread is warm.'", "'Sit by the river with us.'", "'A lantern for your road.'", "'Room for one more bench.'", "'Rest under the oak.'", "'You belong to the sky now.'", "'COME IN.'"][voices % 7];
            await say("(A voice calls across the water: " + v + ")");
            B.foeStages.atk = Math.max(-6, (B.foeStages.atk || 0) - 1);
            B.me.hp = Math.min(B.me.maxhp, B.me.hp + Math.floor(B.me.maxhp * 0.12));
            await say("(Primordrake's churning eases. Its Attack falls. " + TB.monName(B.me) + " feels a little better.)");
          } else {
            B.foeStages.atk = Math.min(6, (B.foeStages.atk || 0) + 1);
            await say("(The first ocean churns! Primordrake's Attack rises!)");
          }
        } });
      if (r === "lose") return;
      if (r === "caught") await say("(The first ocean curls into your Lorebook like a tide going out. Its page is the oldest-looking one you have.)");
      else await say("(She sinks back into the salt pool, calm now. Sleeping. Dreaming of being remembered.)" + (r === "run" ? "" : " (She'll be here, asleep, if you come back.)"));
      await lines("VELL", ["She's asleep again. Not quiet. Asleep. There's a difference.", "I thought quiet was safe. It isn't. It's just quiet.", "...Selene will want to see me. I suppose. I'll walk up. Slowly."]);
      set("PAN_ARC_DEEP"); if (r === "caught") set("PAN_PRIMORDRAKE"); TB.save();
    },
    async primordrakeAgain() {
      if (!f("PAN_ARC_DEEP") || f("PAN_PRIMORDRAKE")) { await say("(Two pools, sweet and salt, touching at the edge. Very still.)"); return; }
      await say("(The salt pool stirs. The first ocean opens one eye, sleepily. She remembers you.)");
      const r = await D.wild("Primordrake", 70);
      if (r === "caught") { set("PAN_PRIMORDRAKE"); await say("(She curls into your Lorebook like a tide going out.)"); TB.save(); }
    },
    // ---------- PAN-D3: The Path Through the Ironwood ----------
    async kunle() {
      if (!f("PAN_SEAL_2")) { await say("SMITH KUNLE", "Ha! Visitor. Hold the tongs. ...Good. Come back when you have two Seals. Then we go."); return; }
      if (!f("PAN_IRONPATH_ON")) {
        await say("(A tall man hammers a blade of iron at a little roadside anvil. An iron-grey pup with a leaf-shaped tail sits beside him.)");
        await lines("SMITH KUNLE", ["Ha! Visitor. Good. Hold the tongs. (He hammers three times.) Done.", "I am Kunle. Ironworker. I keep the forest roads open.", "In Yoruba tradition, Ogun is honored as the orisha of iron. The one who clears the path.",
          "My grandfather taught me: a road is a gift. You cut it for people you will never meet.", "The Ironpath to the River Shrine is closed. Vines, fallen trees. And something else. Black. Sticky. The festival is soon. So: we clear it."]);
        const c = await choose(["Let's go.", "Something black and sticky?"]);
        await say("KUNLE", c === 0 ? "Ha! You talk like me. Then we go." : "Barrels. Grey hoods left them. I don't like it. Then we go.");
        await say("KUNLE", "The pup comes too. Machetail. It cuts vines with its tail. If you don't have one, a strong Echo can knock them down.");
        set("PAN_IRONPATH_ON"); await notice("New side quest: The Path Through the Ironwood."); TB.save(); return;
      }
      if (!f("PAN_IRONPATH_DONE")) { await say("KUNLE", "Down the gully. Three stretches of road. I'll meet you at the last clearing. Then we go."); return; }
      await say("KUNLE", "Ha! A road. A good road. People walk it every day now. Some of them are grunts. They came for the food.");
    },
    async ironGrunts() {
      await say("GRUNT A", "We're 'storing' these. In the forest. Where nobody walks.");
      await say("GRUNT B", "Because Censor Vell said nobody walks here. And then... people walked here.");
      const ok = await D.battle({ name: "REDACTOR GRUNTS A & B", look: L.grunt, team: [["Kerberax", 66], ["Giftrick", 66], ["Gatehound", 65]], bg: "forest", prize: 4000,
        win: ["Okay, okay! We'll take the barrels! ...Where do we take them? Vell didn't say."] });
      if (!ok) return;
      await say("KUNLE (arriving)", "Take them home. Then wash your hands. Then come to the festival. There's food.");
      await say("GRUNT A", "...There's food?");
      set("PAN_IRONPATH_GRUNTS"); TB.save();
    },
    async kunleEnd() {
      await say("(The path is open. Sunlight. The river glitters through the trees.)");
      await lines("KUNLE", ["Ha! A road. A good road. Look.", "The pup wants to walk it with you. Machetail. It cuts, it guards, it never gets lost.", "Walk far with it leading. Very far. Twelve thousand steps. Then it becomes a road-maker like its elders."]);
      const m = D.gift("Machetail", Math.max(40, Math.min(60, Math.max(...S().party.map((p) => p.level)) - 10)));
      await notice("Got " + TB.monName(m) + "!" + (S().party.includes(m) ? "" : " (It went to Storage.)"));
      await D.pay(2000, [["gildedink", 2]]);
      await say("KUNLE", "Then we go.");
      set("PAN_IRONPATH_DONE"); TB.save();
    },
  };
  TB.DEEP_PAN = PAN;

  // ======================================================================
  //  PEOPLE AND THINGS ON EXISTING MAPS
  // ======================================================================
  D.npc("pan_keystone", 22, 12, { id: "dp_belit", look: L.belit, dir: "down", talk: () => PAN.belit() });
  D.npc("pan_keystone", 24, 12, { id: "dp_ennu", look: L.ennu, dir: "up", talk: async () => { await say("ENNU", f("PAN_GATES_DONE") ? "The evening star's up! I think. What time is it? Oh no." : "I watch the star. I lose track of time. Is it today? It's probably today."); } });
  SPANS.forEach(([map, name], i) => {
    if (!TB.MAPS[map]) return;
    D.npc(map, 20, 6, { id: "dp_span_grunt" + i, look: L.grunt, dir: "down", cond: () => f("PAN_ARC_1") && !f("TR_dp_span_grunt" + i),
      trainer: { id: "dp_span_grunt" + i, name: "REDACTOR GRUNT", sight: 0, team: () => D.team([[["Gatehound", "Snakelock", "Shiftsalm", "Smokejag", "Fordcrow", "Petrisk"][i], 64], [["Kerberax", "Chaosalm", "Obsidjag", "Trimorrow", "Brinewyrm", "Stonestare"][i], 65]]),
        intro: ["Rub, rub, rub. Vell says the isles are safer in the fog. Don't make me stop rubbing."], winLines: ["Okay. I stopped. My arm hurt anyway."], prize: 3500 },
      talk: (n) => TB.trainerChallenge(n, false) });
    D.obj(map, 22, 6, { draw: (px, py, t) => { TB.rr(px + 14, py - 6, 36, 60, 6, f("PAN_STONE_" + i) ? "#d8d0b0" : "#9a968a", "#3a2a48", 3); if (f("PAN_ARC_1") && !f("PAN_STONE_" + i)) TB.EGG.glint(px, py - 10, t); }, use: () => PAN.stone(i) });
  });
  const selMap = Object.keys(TB.MAPS).find((k) => (TB.MAPS[k].npcs || []).some((n) => n.id === "pc_selene"));
  if (selMap) TB.EGG.hook(selMap, "pc_selene", () => PAN.seleneArc());
  D.obj("pan_sd4", 4, 3, { draw: () => {}, use: () => PAN.primordrakeAgain() });
  D.npc("pan_concordia", 4, 25, { id: "dp_kunle", look: L.kunle, dir: "down", talk: () => PAN.kunle() });

  // ======================================================================
  //  SIDE QUESTS (Journal)
  // ======================================================================
  const q = D.qf;
  TB.QL.add({ id: "PAN-D1", realm: "Pantheos", name: "Seven Gates Down", from: "Tablet-Keeper Belit, the Keystone Arch",
    start: q("PAN_GATES_ON"), rumor: () => (f("PAN_SHARD") ? "A tablet-keeper from the Ziggurat is reading the old stones on the Keystone Arch." : null),
    steps: [
      { t: "Pass Gates 1 and 2", hint: "The Starwell stair, on the Keystone Arch.", done: () => f("DCH_pan_sg1_1") },
      { t: "Pass Gates 3 and 4", hint: "It gets darker.", done: () => f("DCH_pan_sg2_1") },
      { t: "Pass Gates 5 and 6", hint: "Most of the light is coming from you now.", done: () => f("DCH_pan_sg3_1") },
      { t: "Pass Gate 7 and sit in the dark", hint: "Nothing down there. Or is there?", done: q("PAN_SEVEN_GATES") },
      { t: "Come back up to Belit", hint: "The Keystone Arch.", done: q("PAN_GATES_DONE") },
    ] });
  TB.QL.add({ id: "PAN-D2", realm: "Pantheos", name: "Many Voices, One Sky", from: "High Archon Selene, Concordia",
    start: q("PAN_ARC_1"), rumor: () => (f("PAN_SHARD") ? "The route-stones on the Sky Bridge are going blank. Selene is worried." : null),
    steps: [
      { t: "Fix the route-stones on all Six Spans", hint: "A grunt with an eraser on every Span. Then trace the names back.", done: q("PAN_ARC_2") },
      { t: "Go down into the Saltdeep", hint: "The old river steps in Sunreed.", done: () => f("TR_dp_sd_grunt1") || f("PAN_COME_IN") },
      { t: "Find the oldest welcome on Level 3", hint: "A clay tablet on a shelf.", done: q("PAN_COME_IN") },
      { t: "Face Censor Vell and calm the first ocean", hint: "The Meeting of Waters. Every welcome is a voice.", done: q("PAN_ARC_DEEP") },
      { t: "Hang the banners in the Hall of Many Voices", hint: "Talk to Selene in Concordia.", done: q("PAN_ARC_DONE") },
    ] });
  TB.QL.add({ id: "PAN-D3", realm: "Pantheos", name: "The Path Through the Ironwood", from: "Smith Kunle, Concordia",
    start: q("PAN_IRONPATH_ON"), rumor: () => (f("PAN_SEAL_2") ? "A smith at the west edge of Concordia is hammering by the road. The forest path behind him is closed." : null),
    steps: [
      { t: "Cut through the Vine Road", hint: "Down the gully west of Concordia. A blade-tail or strong arms.", done: () => f("TR_dp_ip_hunter") || f("DEEP_pan_ip2") },
      { t: "Clear the Log Jam", hint: "Two branch levers.", done: () => f("DEEP_pan_ip2") },
      { t: "Chase the grunts out of the Last Clearing", hint: "Blackout Ink barrels.", done: q("PAN_IRONPATH_GRUNTS") },
      { t: "Walk the open road with Kunle", hint: "He's in the clearing.", done: q("PAN_IRONPATH_DONE") },
    ] });
})(window.TB);

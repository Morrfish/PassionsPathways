// Taleborn: Paragon Egg quests, part 2. TOO-P "The Unfinished Sketch" (Miss Pencilworth's four pieces, Doodlet),
// PAN-P "The Feathered Serpent's Mosaic" (Abuela Xochitl's five missing feathers, Quetzlet) and RES-P "The Unfinished Boss"
// (Retro Rhoda's three chips, Bitling; the Render Core later). The egg system itself is in eggs.js.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const L = TB.LOOKS;
  const E = TB.EGG, row = E.row;
  const has = (name) => S().party.some((m) => TB.CREATURES[m.species].name === name);

  // ======================================================================
  //  TOO-P: "The Unfinished Sketch" (Miss Pencilworth, Lightbox Studios back lot)
  // ======================================================================
  const pen = (t) => say("MISS PENCILWORTH", t);
  const PIECES = [["The First Line", "Where everyone starts. The black-and-white town.", "Nana Nib, Gigglesburg"], ["The Motion Lines", "Something that never stops running.", "Catch a runner in Dustdevil Canyon"],
    ["The Color", "The brightest spot under the sea.", "The Pineapple, Pineapple Reef"], ["The Laugh", "Without it, nothing comes alive.", "Mayor Gigglesworth's jar"]];
  const got = () => { const p = S().tooPieces || {}; if (TB.flag("TOO_JAR")) p[3] = true; return p; };
  const nGot = () => Object.keys(got()).length;
  const tooOn = () => TB.flag("TOO_PARAGON_ON") && !TB.flag("TOO_PARAGON_EGG");
  async function piece(i, line) {
    const p = S().tooPieces = S().tooPieces || {};
    if (p[i]) return;
    if (line) await say(line);
    p[i] = true;
    await notice("Got " + PIECES[i][0].toUpperCase() + " for Miss Pencilworth! (" + nGot() + " / 4)");
    TB.save();
  }
  async function pencilworth() {
    if (TB.flag("TOO_PARAGON_EGG")) { await pen(TB.flag("TOO_PARAGON_EGG_HATCHED") ? "Look at my little dragon! Half-scribble, all heart. When it's grown, go see Director Reel. He keeps a very special pencil." : "Walk it around, dear. Let it see the world. Then it'll be ready."); return; }
    if (!TB.flag("TOO_SEAL_2")) { await pen("Ah, a visitor! Mind the drawings, dear. Some of them bite. Affectionately."); await pen("Come back when Toonvale's a little more... coloured in."); return; }
    if (!TB.flag("TOO_PARAGON_ON")) {
      await say("(A tiny cottage full of yellowed drawings. An old lady in a beret sharpens a pencil down to a stub.)");
      await pen("Ah, a visitor! Mind the drawings, dear. Some of them bite. Affectionately.");
      await pen("I was an animator here for sixty years. Every frame by hand, twenty-four a second.");
      await pen("But there's one drawing I never finished. A dragon. My little dragon.");
      await say("(She holds up a page. It's blank, except for a smudge of eraser crumbs and one stick-wing.)");
      await pen("It was the night the Eraser vanished. My hand shook. I couldn't fix the lines.");
      await pen("So the dragon wandered off the page, half-drawn. Its pieces scattered.");
      await pen("Bring them back, dear, and I'll finish it at last. Four pieces. I have a list. Somewhere.");
      await say("(She hands over a list. It's a drawing of a list.)");
      TB.setFlag("TOO_PARAGON_ON"); await E.notes();
      return;
    }
    if (nGot() < 4) { await pen("Pieces back: " + nGot() + " of 4. " + PIECES.filter((_, i) => !got()[i]).map((p) => p[0] + ": \"" + p[1] + "\"").join(" ")); return; }
    await pen("Oh, my. Oh, you found them all. Let's see now... First Line, here.");
    await pen("Motion Lines, so it moves. Color, so it shines. And a laugh, so it LIVES.");
    await TB.moment("SP-EGG-04");
    await say("(She draws. The pencil flies. Lines become a little dragon, then curl up tight into a round shape.)");
    await say("(The page folds itself into an egg covered in pencil scribbles. It wiggles.)");
    TB.moment(null);
    await pen("An egg! Of course. A sketch has to grow up before it's a finished drawing.");
    await E.giveEgg("too");
    await pen("Take it, dear. Walk it around. Let it see the world. Then it'll be ready.");
    await pen("And when it's grown, go see Director Reel. He keeps a very special pencil.");
  }
  E.addNpc("too_studios", 30, 5, { id: "eg_pencilworth", look: L.painter2 || L.painter || L.granny, talk: () => pencilworth() });
  // 1. The First Line: Nana Nib's pencil cup
  E.hook("tg_nana", "nana", async () => {
    if (!tooOn() || got()[0]) return false;
    await say("NANA NIB", "Pencilworth's dragon? Oh, sweetie. I've kept this in my pencil cup for years.");
    await say("(A single wobbly black line, curled like a sleeping tail. It's warm.)");
    await say("NANA NIB", "Everyone starts with one line. Even dragons. Tell her Nana says hello. And that she owes me a pencil.");
    await piece(0); return true;
  });
  // 2. The Motion Lines: any runner you stop in Dustdevil Canyon leaves them behind
  {
    const prev = TB.battle;
    TB.battle = async function (o) {
      const r = await prev.apply(this, arguments);
      if (o && o.wild && (r === "win" || r === "caught") && TB.world.map === TB.MAPS.too_canyon && tooOn() && !got()[1])
        await piece(1, "(The runner leaves something behind in the dust: a bundle of zippy motion lines, still twitching. Perfect.)");
      return r;
    };
  }
  // 3. The Color: dab the Coral Paintbrush on the Pineapple
  if (TB.TOO3 && TB.TOO3.pineapple) {
    const prevP = TB.TOO3.pineapple;
    TB.TOO3.pineapple = async function () {
      if (tooOn() && !got()[2]) { await say("(You dab the Coral Paintbrush on the Pineapple. A drop of every colour runs down the bristles: pineapple gold, coral pink, sea blue, the works.)"); await piece(2); return; }
      return prevP.apply(this, arguments);
    };
  }
  // 4. The Laugh: Mayor Gigglesworth puts a "har-har-hoo" in a jar (toonvale.js gives TOO_JAR once TOO_PARAGON_ON is set)
  E.HATCH_LINES.too = async () => { await say("(Somewhere on the Lightbox back lot, Miss Pencilworth's pencil does a little dance by itself.)"); };
  E.QUESTS.push({ started: () => TB.flag("TOO_PARAGON_ON"), rows: () => {
    if (TB.flag("TOO_PARAGON_EGG")) return [row("The Unfinished Sketch (Toonvale)", true, "Miss Pencilworth finished her dragon. It's an egg.")];
    return [row("The Unfinished Sketch (Toonvale)", false, "Four pieces of the dragon, then back to Miss Pencilworth on the Lightbox back lot", nGot() + " / 4")]
      .concat(PIECES.map((p, i) => row(p[0], got()[i], got()[i] ? p[2] : "\"" + p[1] + "\"")));
  } });

  // ======================================================================
  //  PAN-P: "The Feathered Serpent's Mosaic" (Abuela Xochitl, the Sun Pyramid)
  // ======================================================================
  const abu = (t) => say("ABUELA XOCHITL", t);
  const FEATHERS = [["Owl's grey feather", "Potter Ione, Delphos Rise"], ["Heron's plume", "Pharaoh Sefu, the Hall of Scales in Sunreed"], ["Raven's feather", "Skald Bjorn, Skaldhall"], ["Crane feather", "Mei Lin, the Jade Moon observatory"], ["Swan feather", "Harper Aoife, Glenmorrow"]];
  const fe = () => S().panFeathers || {};
  const nFe = () => Object.keys(fe()).length;
  const panOn = () => TB.flag("PAN_P_ON") && !TB.flag("PAN_PARAGON_EGG");
  async function feather(i, line) {
    const f = S().panFeathers = S().panFeathers || {};
    if (f[i]) return;
    if (line) await say(line);
    f[i] = true;
    await notice("Got the " + FEATHERS[i][0].toUpperCase() + "! (" + nFe() + " / 5 feathers)");
    TB.save();
  }
  async function xochitl() {
    if (TB.flag("PAN_PARAGON_EGG")) {
      if (has("Featherwyrm")) { await abu("Ay, look how long and proud. Come to the top of the steps at dawn, between five and nine in the morning. The serpent's shadow will show it the way."); return true; }
      await abu(TB.flag("PAN_PARAGON_EGG_HATCHED") ? "There's my little wind. Let it hear the stories. When it's grown long and proud, bring it to the top of the steps at dawn." : "Walk with it. Talk to it. Let it hear the wind. When it is ready, it will hatch.");
      return true;
    }
    if (!TB.flag("PAN_SEAL_2")) return false;
    if (!TB.flag("PAN_P_ON")) {
      await say("(At the foot of the Sun Pyramid, a huge mosaic wall made of feathers and green stone. Half of it is blank white.)");
      await abu("Come, mijo, come, mija. Sit with an old woman. Your legs will thank you. The steps will not.");
      await abu("This is the mosaic of the feathered serpent. My family has cared for it for many lifetimes.");
      await abu("In the oldest stories, the feathered serpent brought the wind, and the knowledge of planting and of books.");
      await abu("A teacher. A wind. A sky full of feathers. That is how my grandmother told it.");
      await abu("And then the grey-hooded ones came with their erasers. Five feathers, gone. Like they were never there.");
      await abu("The mosaic is not just pretty, child. Behind it sleeps a jade egg. It wakes only when the serpent is whole.");
      await abu("Each feather was a gift from one of our neighbors across the Bridge. A sign of friendship.");
      await abu("If you can ask them for new ones, maybe the serpent will remember itself.");
      const p = await choose(["I'll ask them.", "Why five?"]);
      await abu(p === 0 ? "Good. Asking is the hardest part. People love to be asked." : "Five neighbors. The sixth feather is ours. Featherstep never forgets its own.");
      TB.setFlag("PAN_P_ON"); await E.notes();
      return true;
    }
    if (nFe() < 5) { await abu("Feathers: " + nFe() + " of 5. Delphos, Sunreed, Skaldhall, the Jade Moon, Glenmorrow. Ask nicely. Then ask again."); return true; }
    await say("(You place five feathers in the mosaic. Abuela Xochitl places the last, a long green quetzal plume, with both hands.)");
    await abu("Six feathers. Six neighbors. One serpent.");
    await TB.moment("SP-EGG-05");
    await say("(The mosaic glows. Wind spirals out of the wall. A jade egg rolls gently into Abuela's lap.)");
    TB.moment(null);
    await abu("Ay, look at it. Warm as fresh tortillas.");
    await abu("This egg is meant for you. I can tell. It's wiggling toward your hands.");
    await E.giveEgg("pan");
    await abu("Walk with it. Talk to it. Let it hear the wind. When it is ready, it will hatch.");
    await abu("And one day, when your serpent is grown long and proud, bring it to the top of the Sun Pyramid at dawn.");
    await abu("In the morning light, a serpent's shadow climbs these steps. Your Echo will know what to do.");
    return true;
  }
  E.hook("fs_sun", "fs_xochitl", () => xochitl());
  // the summit at dawn: a Featherwyrm Ascends into Sunserpent
  E.addObj("fs_sun", 6, 1, { draw: (px, py, t) => { if (TB.EGG.dawn()) E.glint(px, py, t, "rgba(255,200,120,0.8)"); },
    use: async () => {
      const m = S().party.find((x) => TB.CREATURES[x.species].name === "Featherwyrm");
      if (!m) { await say("(The top step of the Sun Pyramid. " + (TB.EGG.dawn() ? "Morning light pours down the stairs." : "Come back at dawn to see the light climb the steps.") + ")"); return; }
      if (!TB.EGG.dawn()) { await say("(" + TB.monName(m) + " looks at the steps, then at the sky. It's waiting for dawn: between five and nine in the morning.)"); return; }
      await say("(Dawn light runs down the pyramid steps like a serpent's shadow. " + TB.monName(m) + " climbs beside it, step by step, and lifts its head into the sun.)");
      await E.ascend(m);
    } });
  E.hook("pd_potters", "pd_ione", async () => {
    if (!panOn() || fe()[0]) return false;
    await say("POTTER IONE", "A feather for the mosaic? Hm. Only if you can carry this jar to the agora without dropping it.");
    const events = ["(A goat trots across your path.)", "(The road gets steep.)", "(Kostas waves at you with eleven horses on a jar.)", "(The agora! Almost there.)"];
    for (const ev of events) {
      await say(ev);
      const p = await choose(["Walk slowly", "Hurry"]);
      if (p !== 0) { await say("(The jar wobbles... and drops. CRASH.)"); await say("POTTER IONE", "...Slowly. A jar is not a race. Try again."); return true; }
    }
    await feather(0, "POTTER IONE: Not a crack! Here: an owl's grey feather.");
    return true;
  });
  E.hook("su_hall", "hs_sefu", async () => {
    if (!panOn() || fe()[1] || !TB.flag("PAN_SEAL_2")) return false;
    await say("PHARAOH SEFU", "For Abuela Xochitl? Of course! The Hall of Scales keeps a feather for honesty.");
    await say("PHARAOH SEFU", "Answer me truly: are you having fun?");
    await choose(["Yes!", "Mostly.", "I'm a little tired."]);
    await feather(1, "PHARAOH SEFU: The scales say: true! Take it. It's a heron's plume.");
    return true;
  });
  E.hook("sk_long", "lh_bjorn", async () => {
    if (!panOn() || fe()[2]) return false;
    await say("SKALD BJORN", "A FEATHER? I have a whole raven's cape!");
    await say("(He pulls one feather. The whole cape falls apart into a heap.)");
    await feather(2, "SKALD BJORN: ...I have a raven's feather. Singular. Now.");
    return true;
  });
  E.hook("jm_obs", "jm_meilin", async () => {
    if (!panOn() || fe()[3]) return false;
    await say("ASTRONOMER MEI LIN", "The crane is our bird of long life. I keep one feather in my star charts. For bookmarks.");
    await feather(3, "ASTRONOMER MEI LIN: Please take it. I'll use a noodle.");
    return true;
  });
  E.hook("gl_harp", "gl_aoife", async () => {
    if (!panOn() || fe()[4]) return false;
    await say("HARPER AOIFE", "Our swan feather? Only if you sing with me. Keep the beat, now.");
    const ok = await (TB.RES_ARCADE ? TB.RES_ARCADE({ title: "SING WITH AOIFE", need: 4, zone: 0.28, speed: 0.7, lives: 4, color: "#c8a8e8" }) : Promise.resolve(true));
    if (!ok) { await say("HARPER AOIFE", "Ha! Lost the beat. The harp forgives you. Again?"); return true; }
    await feather(4, "HARPER AOIFE: Lovely! A bit loud. Here you are.");
    return true;
  });
  E.HATCH_LINES.pan = async () => { await say("(A warm wind rushes across all six districts of Pantheos at once. Kites everywhere lift a little higher.)"); };
  E.QUESTS.push({ started: () => TB.flag("PAN_P_ON"), rows: () => {
    if (TB.flag("PAN_PARAGON_EGG")) return [row("The Feathered Serpent's Mosaic (Pantheos)", true, "The mosaic gave up its jade egg.")];
    return [row("The Feathered Serpent's Mosaic (Pantheos)", false, "Five feathers from five neighbors, then back to Abuela Xochitl at the Sun Pyramid", nFe() + " / 5")]
      .concat(FEATHERS.map((f, i) => row(f[0], fe()[i], f[1])));
  } });

  // ======================================================================
  //  RES-P: "The Unfinished Boss" (Retro Rhoda's Workshop)
  // ======================================================================
  TB.ITEMS.rendercore = { name: "Render Core", desc: "Rhoda built it the year she quit. A Polydrake that uses it shines like real light.", evo: "Render Core", price: 0 };
  const rho = (t) => say("RETRO RHODA", t);
  const tip = (t) => say("TIPS", t);
  const CHIPS = [["Sprite Chip", "The Deep Mine, bottom floor: a block only a pickaxe can break"], ["Sound Chip", "Joystick Palace: the dusty old cabinet"], ["Heart Chip", "Turbo Loop: the hidden shortcut behind the loop"]];
  const ch = () => S().resChips || {};
  const nCh = () => Object.keys(ch()).length;
  const resOn = () => TB.flag("RES_P_ON") && !TB.flag("RES_EGG");
  async function chip(i, line) {
    const c = S().resChips = S().resChips || {};
    if (c[i]) return;
    if (line) await say(line);
    c[i] = true;
    await notice("Got the " + CHIPS[i][0].toUpperCase() + "! (" + nCh() + " / 3)");
    TB.save();
  }
  E.hook("res_rhoda", "rh_rhoda", async () => {
    if (TB.flag("RES_EGG")) {
      if (has("Polydrake") && !TB.flag("RES_RENDER")) {
        TB.setFlag("RES_RENDER"); TB.give("rendercore", 1);
        await rho("TRIANGLES! Look at those facets! You're doing so well, little boss.");
        await rho("Here. The Render Core. I built it the year I quit. Never had anyone to give it to.");
        await notice("Got the RENDER CORE!");
        await rho("Use it, and it'll shine like real light. Then keep leveling. It'll finish itself.");
        await rho("Thank you. You finished my game. Well. You're finishing it. Same thing.");
        return true;
      }
      if (TB.flag("RES_EGG_HATCHED") && !TB.flag("RES_RENDER")) { await rho("How's my little boss? Come back if it ever turns into triangles. I'll have something for it."); return true; }
      if (!TB.flag("RES_EGG_HATCHED")) { await rho("Walk it around! Bosses need a lot of steps. That's game design."); return true; }
      return false;
    }
    if (!TB.flag("RES_SEAL_2")) return false;
    if (!TB.flag("RES_P_ON")) {
      await say("(A cluttered workshop of old cartridges and graph-paper drawings of dragons.)");
      await rho("Oh! A visitor! Mind the floppy disks, they bite. Not really. Maybe.");
      await rho("I'm Rhoda. Forty years ago, I designed a game. Great hero, great levels.");
      await rho("But I never finished the final boss. A dragon. I couldn't make it good enough.");
      await rho("So I hid its three pieces around the Reach, and I quit. Always regretted it.");
      await rho("Find them for me? The Sprite Chip, the Sound Chip and the Heart Chip.");
      await tip("TIP: A collect-three-things quest! TIP: My favorite genre!");
      TB.setFlag("RES_P_ON"); await E.notes();
      return true;
    }
    if (nCh() < 3) { await rho("Chips found: " + nCh() + " of 3. Mine, Palace, Loop. That's the speedrun route."); return true; }
    await TB.moment("SP-EGG-06");
    await say("(Rhoda slots the three chips into a cartridge. It glows. It hums. It cracks open.)");
    await say("(Inside is an egg covered in big, chunky pixels. Only four colours.)");
    TB.moment(null);
    await rho("Oh my. It's not a cartridge anymore. It's an egg.");
    await rho("I think the boss didn't want to be finished by me. It wanted to grow.");
    await rho("Every great boss gets better graphics in the sequel. Take it. Raise it.");
    await E.giveEgg("res");
    await rho("And come back if it ever turns into triangles. I'll have something for it.");
    await tip("TIP: A Paragon Egg! TIP: Only one per save file! TIP: Do NOT drop it!");
    return true;
  });
  E.addObj("res_mine3", 10, 14, { cond: () => resOn() && !ch()[0], draw: (px, py, t) => { TB.rr(px + 6, py + 10, 52, 48, 4, "#5a4a3a", "#2a1a10", 3); ctx.fillStyle = "#c8a040"; ctx.fillRect(px + 26, py + 28, 12, 12); },
    use: async () => {
      const p = await choose(["Swing the pickaxe", "Leave it"], "A strange block, harder than the rest. Something glints inside.");
      if (p !== 0) return;
      await say("(CLANG. CLANG. CRUNCH! The block breaks into perfect little cubes.)");
      await chip(0, "(Inside: a tiny chip with a drawing of a dragon on it. In pencil.)");
    } });
  E.addObj("res_palace2", 10, 2, { draw: (px, py) => { TB.rr(px + 10, py - 20, 44, 76, 6, "#6a5a4a", "#2a2010", 3); ctx.fillStyle = "rgba(200,200,200,0.4)"; ctx.fillRect(px + 16, py - 12, 32, 22); },
    use: async () => {
      if (!resOn() || ch()[1]) { await say("DUSTY CABINET", "THANK YOU FOR PLAYING. PLEASE COME AGAIN. ...PLEASE."); return; }
      await say("DUSTY CABINET", "INSERT COIN.");
      const ok = await (TB.RES_ARCADE ? TB.RES_ARCADE({ title: "DUSTY RHYTHM", need: 4, zone: 0.3, speed: 0.8, lives: 5, color: "#e8c050" }) : Promise.resolve(true));
      await say("DUSTY CABINET", "...WOW. NOBODY HAS PLAYED ME IN TWENTY YEARS. THANK YOU.");
      await chip(1, "(The coin slot coughs out a chip with a tiny speaker on it. It plays one note. A happy one." + (ok ? "" : " You didn't even win. It doesn't care.") + ")");
    } });
  E.addObj("res_turbo", 33, 20, { cond: () => resOn() && !ch()[2], draw: (px, py, t) => E.glint(px, py, t, "rgba(255,120,160,0.75)"),
    use: async () => {
      await say("(Behind the third loop, a gap in the barrier. You cut through the brush and glide down the slope... a hidden shortcut!)");
      await say("SPEEDRUNNER ZIP", "You found my secret shortcut! I only show that to friends! So... hi, friend.");
      await chip(2, "(At the end of the shortcut, in the grass: a chip shaped like a pixel heart.)");
    } });
  E.HATCH_LINES.res = async () => { await say("(A tiny chiptune plays from nowhere: the LEVEL UP jingle. Somewhere, Rhoda cheers.)"); };
  E.QUESTS.push({ started: () => TB.flag("RES_P_ON"), rows: () => {
    if (TB.flag("RES_EGG")) return [row("The Unfinished Boss (Respawn Reach)", true, "Rhoda's cartridge hatched into an egg.")].concat(TB.flag("RES_EGG_HATCHED") && !TB.flag("RES_RENDER") ? [row("The Render Core", false, "Show Rhoda your Bitling once it's a Polydrake")] : []);
    return [row("The Unfinished Boss (Respawn Reach)", false, "Three chips, then back to Retro Rhoda's Workshop in Checkpoint Keep", nCh() + " / 3")].concat(CHIPS.map((c, i) => row(c[0], ch()[i], c[1])));
  } });
})(window.TB);

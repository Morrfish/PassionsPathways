// Taleborn Phase 1 story scenes. Dialogue comes from taleborn/story/01 and 02 (lightly trimmed).
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const sp = (n) => TB.findSpecies(n);

  const STARTERS = {
    Kipkip: { type: "Ki", realm: "Sakuraden", sage: "Squeakit", desc: "From Sakuraden. It trains every day and never, ever gives up.", act: "(It punches the air three times, then bows.)", sageLine: "A cartoon beats a karate monkey! Watch out for anvils, Wrenny!" },
    Capup: { type: "Cape", realm: "Capeworth", sage: "Kipkip", desc: "From Capeworth. It wants to save someone. Anyone. Desperately.", act: "(It strikes a pose. Its little cape flaps with no wind.)", sageLine: "Training beats capes! Me and this little guy are gonna do SO many push-ups." },
    Squeakit: { type: "Toon", realm: "Toonvale", sage: "Shroomy", desc: "From Toonvale. Old-fashioned, and a terrible influence. I adore it.", act: "(It's black-and-white. It waves with a white glove. Squeak!)", sageLine: "Game over for your toon, Wrenny! Get it? GAME over?" },
    Bleatbolt: { type: "Divine", realm: "Pantheos", sage: "Footling", desc: "From Pantheos. Thunder in a very small goat.", act: "(A tiny storm cloud over its head rumbles. Baa.)", sageLine: "Spooky beats godly! I'll call it a cuddly nightmare. It's cuddly. Look at it!" },
    Shroomy: { type: "Pixel", realm: "Respawn Reach", sage: "Bleatbolt", desc: "From Respawn Reach. It grows from power-ups. Mostly it jumps.", act: "(It jumps. A little *boing!* plays. It jumps again.)", sageLine: "Lightning beats glitches! Order! Rules! I hate rules! But this goat's cute." },
    Footling: { type: "Dread", realm: "Hollowmere", sage: "Capup", desc: "From Hollowmere. Shy, sweet, and VERY hard to photograph.", act: "(It hides behind the pedestal. Only its huge feet stick out.)", sageLine: "A HERO beats a monster! Every story! It's the rules! I love those rules!" },
  };
  const GATE_LINES = {
    Sakuraden: ["Cherry petals swirl through the arch.", "Sakuraden! Bring snacks. They take friendship VERY seriously there."],
    Capeworth: ["A comic-book skyline glows at sunset inside the arch.", "Capeworth! Pick a side. Well, pick the good side. Please."],
    Toonvale: ["Black-and-white film flickers and a jaunty piano plays.", "Toonvale! Watch your head. Things fall from the sky there. On purpose."],
    Pantheos: ["Golden temples float above clouds inside the arch.", "Pantheos! Be polite to everyone. Some of them are VERY old."],
    "Respawn Reach": ["Chunky green pixel hills appear, and a coin sound plays.", "Respawn Reach! Footnote: save often. They're very serious about that."],
    Hollowmere: ["Fog rolls over pine trees, and something howls far away.", "Hollowmere! Bring a camera. And a sweater. Mostly a sweater."],
  };

  function trainer(name, look, team, extra) { return Object.assign({ name, look, team }, extra || {}); }

  TB.STORY = {
    // ---------------- PRO-M01 ----------------
    async riseAndShine() {
      await TB.wait(300);
      await say("(A rooster crows. Then a second rooster, much worse at it.)");
      await say("GRANDPA", "Sprout! Rise and shine! Emphasis on the RISE!");
      await say("GRANDPA", "There's my sprout. Happy Echoweaver Day!");
      await say("GRANDPA", "I made your favorite. Cinnamon swirls. And a few dozen extra. Nerves make me bake.");
      const c = await choose(["I'm so ready!", "I'm nervous too."]);
      if (c === 0) await say("GRANDPA", "Ha! That's the Wren spirit. Rising to the occasion!");
      else await say("GRANDPA", "Good. Nervous means you care. Bread's the same. It needs a little heat.");
      await say("GRANDPA", "Now. Before you go... a Pageturner! Every Echoweaver needs one.");
      await say("GRANDPA", "I put my number in already. And the Professor's. And Sage's, obviously.");
      await say("GRANDPA", "Sage put themself in as 'SAGE THE GREAT (BEST FRIEND).' In capitals.");
      await notice("Got the Pageturner!");
      await say("GRANDPA", "Call me if you need anything. Especially to brag. I knead the gossip. Get it? KNEAD?");
      const c2 = await choose(["Good one, Grandpa.", "(Groan.)"]);
      await say("GRANDPA", c2 === 0 ? "I've got a million of 'em. Well. Forty. I reuse them." : "That groan is the sound of a pun landing perfectly.");
      await say("GRANDPA", "Here. Honey Buns for the road, and some pocket money. Don't spend it all on Ink. Spend some on Ink.");
      TB.give("honeybun", 3); S().coins += 500;
      await notice("Got 3 Honey Buns! Got 500 coins!");
      await say("GRANDPA", "And take my old scarf. Flour-dusted, but lucky. A bun tastes better from someone who wears it!");
      await TB.giveGear("baker_scarf");
      await say("GRANDPA", "I was an Echoweaver too, you know. I walked all six Realms with my best friend.");
      await say("(Grandpa goes quiet and looks at an old photo above the shelf.)");
      await say("GRANDPA", "...Anyway! The Professor's expecting you. The Library-Lab, northwest of the square. Don't loaf around!");
      TB.setFlag("PRO_M01_DONE"); TB.setFlag("PAGETURNER");
      S().lastHeal = { map: "bakery", x: 6, y: 5 };
      await say("(Tip: walk with the arrow keys or WASD. Z, Space or Enter to talk. Esc opens the menu. Hold Shift to run.)");
    },
    async grandpaTalk() {
      if (!TB.flag("PRO_SAGE_SQUARE") && !TB.flag("LAB_DONE")) { await say("GRANDPA", "Big day, sprout! The Professor's waiting. Don't loaf around. Go on, get!"); return; }
      await say("GRANDPA", "Back for a bun? Help yourself. The cinnamon ones are still warm.");
      if (S().party.length) {
        TB.healParty(); S().lastHeal = { map: "bakery", x: 6, y: 5 };
        await say("(Your Echoes munch warm bread and take a nap by the oven. They're fully rested!)");
        const lead = S().party[0];
        await say("GRANDPA", TB.monName(lead) + " looks at you like warm bread looks at butter. That's a good partner.");
      }
    },
    // ---------------- PRO-M02 ----------------
    async sageSquare() {
      TB.setFlag("PRO_SAGE_SQUARE");
      await say("SAGE", "Wrenny! Finally! I've been here since the bell rang. Twice.");
      await say("SAGE", "Plot twist: I couldn't sleep. At ALL. I'm running on pure excitement.");
      await say("SAGE", "Today I get my partner, and then everyone stops calling me 'Lexa's little sibling.'");
      const c = await choose(["You'll be great.", "I'm picking first."]);
      await say("SAGE", c === 0 ? "I know. But thanks. But I know. But thanks." : "Ha! Go ahead. Plot twist: going second is a strategy.");
      await say("SAGE", "Race you to the Lab! GO!");
      await say("(Sage sprints off toward the Library-Lab, trips on the steps, and pretends it was on purpose.)");
    },
    async labIntro() {
      await TB.wait(200);
      await say("PROFESSOR", "Hm? Who's there? Oh! It's you! It's both of you! It's TODAY!");
      await say("(Professor Inkwell drops a stack of books.)");
      await say("PROFESSOR", "Gertrude, would you mind... no? Fine. I'll pick them up myself.");
      await say("SAGE", "She's talking to the bookshelf again.");
      await say("PROFESSOR", "Gertrude is an excellent listener, Sage. Unlike SOME people.");
      await say("PROFESSOR", "Every story people love leaves an echo. When enough people love a story, its echo takes shape. An Echo!");
      await say("PROFESSOR", "Six Realms grew from six kinds of stories. And from each one...");
      TB.setFlag("LAB_INTRO");
      await say("(She pulls a cord. Six pedestals rise from the floor, each with a young Echo on it.)");
      await say("PROFESSOR", "...one young Echo, ready for a partner. Ta-da! Footnote: I practiced the 'ta-da.'");
      await say("PROFESSOR", "The Echo you choose decides which Realm your story starts in. No pressure! Well. Some pressure.");
      await say("(Walk up to a pedestal and press Z to meet each Echo.)");
    },
    async professorTalk() {
      if (!TB.flag("LAB_INTRO")) { await say("PROFESSOR", "Ah! You! Yes! The Echoweaver Day person! Come in, come in!"); return; }
      if (!TB.flag("STARTER_CHOSEN")) { await say("PROFESSOR", "Take your time! Walk up to a pedestal to meet each Echo. Gertrude and I will wait. Patiently-ish."); return; }
      await say("PROFESSOR", "Your Lorebook! How's it filling in? Ooh. Ahh.");
      await say("PROFESSOR", "Footnote! A species is easier to Inscribe the second time. The Rune Ring remembers. Like a song you've sung before.");
      const c = await choose(["Is there a seventh Realm?", "Never mind."]);
      if (c === 0) { await say("PROFESSOR", "Ha! The rhyme? Oh, that's a campfire tale."); await say("PROFESSOR", "Six Realms, six tabs. The seventh tab is just... a very stubborn printing error. Moving on!"); }
      else await say("PROFESSOR", "Never mind! My favorite topic. I've forgotten it already.");
    },
    async pedestal(name) {
      const st = STARTERS[name], c = TB.CREATURES[sp(name)];
      await say(name.toUpperCase() + " (" + st.type + ", from " + c.region + ")", st.act);
      await say("PROFESSOR", name + "! " + st.desc);
      const yes = await choose(["Yes!", "Let me look again."], "So, " + S().name + ", will you choose " + name + "?");
      if (yes !== 0) { await say("PROFESSOR", "Take your time. Gertrude and I will wait. Patiently-ish."); return; }
      const mon = TB.makeMon(sp(name), 5);
      await say("(" + name + " leaps into your arms!)");
      const nn = await choose(["Yes", "No"], "Would you like to give " + name + " a nickname?");
      if (nn === 0) mon.nick = await TB.askName("Nickname for " + name + "?", name);
      S().party.push(mon); S().starterUid = mon.uid; S().starter = mon.species;
      S().seen[mon.species] = true; S().caught[mon.species] = true;
      S().flags.FIRST_REALM = c.region;
      TB.setFlag("STARTER_CHOSEN");
      await notice("Got " + TB.monName(mon) + "!");
      // Sage's counter-pick
      const rival = sp(st.sage); S().rivalStarter = rival;
      await say("SAGE", "Hmm. Hmmmm. HMMMMM. You picked " + TB.monName(mon) + ". A " + st.type + " type. Which means...");
      await say("SAGE", "Cape beats Dread. Dread beats Divine. Divine beats Pixel. Pixel beats Toon. Toon beats Ki. Ki beats Cape.");
      await say("SAGE", "Round and round. The Genre Cycle! And THIS one beats yours. I'll take " + st.sage + "!");
      await say("SAGE", st.sageLine);
      await say("PROFESSOR", "Sage! That's... actually very clever. Footnote! You'll need your Lorebooks. Let me get them from the back.");
      await say("(She disappears behind a shelf. Something crashes. 'I'm fine!')");
      await TB.STORY.plotTwist();
    },
    // ---------------- PRO-M03 ----------------
    async plotTwist() {
      await say("SAGE", "Hey. Wrenny. We've got partners. We're Echoweavers. You know what that means.");
      await say("SAGE", "It means... BATTLE! Right here! Right now! In the Library!");
      const c = await choose(["You're on!", "In the LIBRARY?"]);
      await say("SAGE", c === 0 ? "YES. That's my best friend. Let's GO!" : "Books are tough! They've survived worse! Probably!");
      await say("PROFESSOR", "(from the back) Did someone say battle? In my library? ...Oh, go on. Gently!");
      await say("(Tip: pick 'Fight' and choose a move. Sage's Echo has the type advantage, but you can still win!)");
      const res = await TB.battle({
        bg: "lab", noWhiteout: true,
        trainer: trainer("SAGE", TB.LOOKS.sage, [TB.makeMon(S().rivalStarter, 5)], {
          intro: ["Our first battle. Our first page. Don't cry when you lose, okay?"], genreHalf: true,
          winLines: ["WHAT? I had the type advantage! I drew the CIRCLE!", "...Fine. Plot twist: you're actually good. Don't let it go to your head."],
          loseLines: ["HA! The Cycle never lies! Don't worry. You'll get me next time.", "Probably not. But maybe! I'm being supportive!"], prize: 300,
        }),
      });
      TB.setFlag("RIVAL_1"); if (res === "win") TB.setFlag("RIVAL_1_WON");
      TB.healParty();
      await say("PROFESSOR", "What a wonderful battle! Even Gertrude enjoyed it. Didn't you, Gertrude?");
      await say("SAGE", "One day I'm gonna be Grand Champion. Even better than Lexa. Then everyone will know my story. Not hers. MINE.");
      await say("(Sage says it like a joke. It doesn't quite sound like one.)");
      await TB.STORY.redacted();
    },
    // ---------------- PRO-M04 ----------------
    async redacted() {
      await say("(The Professor returns holding two leather books. The lights flicker. The Hootlet on the lamp hoots in alarm.)");
      await say("(CRASH. The glass dome rattles. Ropes drop from the skylight. Grey-hooded figures slide down.)");
      await say("GRUNT", "Nobody move! We're... uh... we're the Redactors!");
      await say("GRUNT 2", "You didn't see us. We're redacted. (He tries to hide behind a very thin lamp.)");
      await say("PROFESSOR", "Get out of my library! Footnote: you're tracking mud on the rug!");
      await say("GRUNT", "We're here for the Index Page! Hand it over, Professor!");
      await say("PROFESSOR", "Absolutely not! That page shows where every Taleshard is! ...Oh, I shouldn't have said that out loud.");
      await say("SAGE", "Wrenny! We can't let them! Take the left one, I've got the right one!");
      const c = await choose(["Let's go!", "Are we allowed to?"]);
      await say("SAGE", c === 0 ? "Team Prologue, ASSEMBLE!" : "They broke the SKYLIGHT, Wrenny! We're allowed!");
      await TB.battle({ bg: "lab", noWhiteout: true, trainer: trainer("REDACTOR GRUNT", TB.LOOKS.grunt, [TB.makeMon(sp("Gleipup"), 4)], {
        intro: ["A kid? Pfft. I'll erase you so fast you'll be a footnote!"], winLines: ["Wha... Okay, okay! This never happened. Redacted!"], loseLines: ["Ha! Go cry to your... wait, the others need me. Bye!"],
      }) });
      TB.healParty();
      await say("GRUNT", "Got it! The Index Page! Let's get out of here!");
      await say("(The lights go out. A cold white light spills from the skylight. A tall figure stands on the roof: a white suit, a face like a blank page, a long red pen.)");
      await say("???", "That will do. Thank you, gentlemen.");
      await say("???", "Good morning, Professor. I am sorry about your l̶i̶b̶r̶a̶r̶y̶ ...no. Not sorry. I am only sorry it has to be this way.");
      await say("PROFESSOR", "Who are you? What do you want with the Index Page?");
      await say("???", "I want what every writer wants, Professor. A h̶a̶p̶p̶y̶ ̶e̶n̶d̶i̶n̶g̶ blank page.");
      await say("SAGE", "Hey! Get down here and battle us, you... you... paper face!");
      await say("???", "You. The quiet one. {PLAYER}, is it? You have your grandfather's e̶y̶e̶s̶ ...Never mind.");
      await say("???", "A small demonstration. So that you understand what we can do.");
      TB.setFlag("INDEX_STOLEN");
      await say("(He draws one long red line through the air. It hits Gertrude the bookshelf. The color drains out of it, top to bottom, until it's a flat white pencil sketch.)");
      await say("PROFESSOR", "GERTRUDE!");
      await say("???", "Do not worry. Nothing is ever truly gone. It is only ...unwritten. Redactors, we are leaving.");
      await say("(The white light vanishes. The lights flicker back on.)");
      await say("PROFESSOR", "Oh, old girl. The outline's still here. Erased things aren't destroyed. They're blank. They can be restored.");
      await say("PROFESSOR", "But they took the Index Page. Every Realm has a Taleshard, its heart story. If one is erased... the whole Realm fades into blank paper.");
      await TB.STORY.firstPage();
    },
    // ---------------- PRO-M05 ----------------
    async firstPage() {
      await say("PROFESSOR", "Right. Right! No time for being sad. I'll be sad later. With tea.");
      await say("PROFESSOR", "Your Lorebooks. It holds your Echoes, a map, an encyclopedia, and your journal.");
      await notice("Got the Lorebook!");
      await say("(Six colored tabs. And a seventh at the end. It's blank and won't open, no matter how you tug it.)");
      await say("PROFESSOR", "Oh, ignore that one. A printing error. Every Lorebook has it.");
      await say("SAGE", "Isn't that from the rhyme? 'Six lands below and one above'?");
      await say("PROFESSOR", "Campfire tale! A printing error AND a campfire tale. Very efficient.");
      await say("PROFESSOR", "Now, Ink. You don't catch an Echo. You INSCRIBE it. You write it into your Lorebook.");
      TB.give("plainink", 10);
      await notice("Got 10 Plain Inks!");
      await say("PROFESSOR", "First, battle a wild Echo and tire it out. Then open your Bag and use Ink.");
      await say("PROFESSOR", "The Rune Ring appears. A needle spins around it. Press OK when it's in the gold zone. Three times in a row!");
      await say("PROFESSOR", "Tired Echoes have bigger zones. And if you've Inscribed a species before, the Ring remembers.");
      await say("PROFESSOR", "Now. Those Redactors will go after the Taleshards. I need Echoweavers out there. Earn your Chapter Seals. Find out what they're up to.");
      const c = await choose(["I'll do it.", "What if I can't?"]);
      await say("PROFESSOR", c === 0 ? "I knew you would. You're a Wren. Wrens are stubborn birds." : "Then you'll come home, eat a bun, and try again. That's how stories work.");
      await say("PROFESSOR", "Meet me at the Rift Gate, north of the square. Your story starts on the other side.");
      TB.setFlag("LAB_DONE");
    },
    async grandpaRuns() {
      TB.setFlag("GRANDPA_RAN");
      await say("(Grandpa is running up the lane, apron flapping, still holding a rolling pin.)");
      await say("GRANDPA", "Sprout! I heard a crash! Mrs. Bramble said 'robbery' and 'terrible fashion'!");
      await say("PROFESSOR", "We're fine, Wren. Gertrude... isn't. Their leader erased her with a red pen. A white suit. A mask like a blank page.");
      await say("(Grandpa's face goes very still. The rolling pin lowers.)");
      await say("GRANDPA", "...A red pen, you said. No. No. Just... an old story. Never mind it.");
      await say("GRANDPA", "You're going, aren't you. Out there. Today. I'm not gonna stop you.");
      await say("GRANDPA", "Just remember: a good loaf needs time. So does a good Echoweaver. Come home when you're tired. There's always bread.");
      await say("(Everyone heads to the Rift Gate, at the north end of the village.)");
    },
    async gateScene() {
      if (TB.flag("PROLOGUE_DONE")) return;
      const realm = S().flags.FIRST_REALM || "Sakuraden";
      await say("PROFESSOR", "The Rift Gate opens into the Margin, the blank space between the Realms. Your Echo's heart will pull you toward its home. Watch.");
      await say("(" + GATE_LINES[realm][0] + ")");
      await say("PROFESSOR", GATE_LINES[realm][1]);
      await say("SAGE", "Whoa. Mine's going somewhere else. So... we're not going together?");
      await say("SAGE", "That's fine! Better, even. Now it's a RACE. First one to four Seals wins. Loser buys buns for a month.");
      const c = await choose(["Deal.", "Be careful, Sage."]);
      await say("SAGE", c === 0 ? "Deal! Shake on it. Spit shake? No? Okay. Normal shake." : "Careful is for people with boring stories! ...But yeah. You too.");
      await say("SAGE", "See you on the other side, Wrenny. Don't get erased. That's an order.");
      await say("(Sage takes a run-up, whoops, and jumps through the Gate. Gone.)");
      await say("GRANDPA", "That kid. Never walked into anything in their life. Go on, sprout. Make it a good one.");
      if (realm !== "Sakuraden") {
        await say("PROFESSOR", "Footnote! The road to " + realm + " is still being written. (In this early build, every Echoweaver starts in Sakuraden. " + realm + " is coming soon!)");
      }
      TB.setFlag("PROLOGUE_DONE"); TB.setFlag("RIFT_OPEN");
      TB.save();
      await say("(You step through. White light. The sound of pages turning...)");
      await TB.fade(500, true);
      TB.world.load("torii_path", 13, 5, "down");
      await TB.fade(500, false);
    },
    async riftGate() {
      if (!TB.flag("PROLOGUE_DONE")) { await say("The Rift Gate hums quietly. Quillion's carved feathers glow, one by one. Seven of them."); return; }
      const inVillage = TB.world.map === TB.MAPS.village;
      const p = await choose([inVillage ? "Go to Sakuraden" : "Go to Prologue Village", "Stay here"], "The Rift Gate hums. Where to?");
      if (p !== 0) return;
      await TB.fade(400, true);
      if (inVillage) TB.world.load("torii_path", 13, 5, "down"); else TB.world.load("village", 17, 5, "down");
      await TB.fade(400, false);
    },
    // ---------------- SAK-M01 ----------------
    async sakArrival() {
      // SAK-M01, part 2 (part 1, under the torii, is on the Torii Path in sakuraden.js)
      await TB.wait(300);
      await say("(Ramen steam rises from every chimney in Petalfall. By the ramen stall, a man in a white gi waves both arms.)");
      if (!TB.flag("SAK_TORII_MET")) {
        await say("HAYATE", "I am Hayate, sensei of the Ippo Dojo. Welcome to Sakuraden, where every day is a new episode!");
        TB.give("sakuraink", 5); await notice("Got 5 Sakura Inks!"); TB.setFlag("SAK_TORII_MET");
      }
      await say("HAYATE", "You made it! And you battled your way down the Torii Path, I hope. Rule two!");
      await say("DAISUKE", "Sensei! The usual? Extra egg, extra noodles, extra EXTRA? And one for the newcomer? A first bowl in Sakuraden! That's a big moment!");
      await say("(A bowl the size of a bathtub lands in front of you.)");
      const c2 = await choose(["I'll finish it!", "This is... a lot of noodles."]);
      await say("DAISUKE", c2 === 0 ? "THAT'S THE SPIRIT!" : "Share with your partner! Food tastes better with friends!");
      await say("HAYATE", "Now. Sakuraden has a problem. Yesterday, on Blossom Road, the cherry trees... went white. Blank. Like unfinished drawings.");
      await say("HAYATE", "Grey-hooded people were seen there, with a ninja leading them.");
      await say("HAYATE", "Rest at the inn. Visit my dojo when you're ready. An Echoweaver must earn a Fist Seal!");
      await say("HAYATE", "...But a Seal is earned by living in a place, not by walking through it. Meet the village. Everyone here has an Echo, and an opinion.");
      TB.give("riceball", 3);
      await notice("Got 3 Rice Balls!");
      TB.setFlag("SAK_ARRIVED"); S().lastHeal = { map: "petalfall", x: 16, y: 12 };
      await say("(The Ippo Dojo is to the northwest. Blossom Road is south, past the village. Petalfall has a lot of doors. Try them!)");
    },
    async ramenTalk() {
      if (!TB.flag("SAK_ARRIVED")) return;
      await say("DAISUKE", TB.flag("SAK_LUNCH_DONE") ? "Ramen is a hug in a bowl! Sit! Slurp! Slurping loudly is polite here!" : "Welcome back! One bowl, extra EXTRA! Eat it with your whole heart!");
      if (S().party.length) { TB.healParty(); await say("(Your Echoes slurp noodles happily. They're fully rested!)"); }
      if (!TB.flag("SAK_LUNCH_DONE")) await TB.STORY_LUNCH();
    },
    // ---------------- SAK-M02 ----------------
    async blankBlossoms() {
      TB.setFlag("SAK_M02_STARTED");
      await say("(Halfway down Blossom Road, a row of cherry trees has turned bone-white, like pencil sketches.)");
      await say("TARO", "Hey! You're the new Echoweaver! Sensei told me about you! I'm Taro! Future greatest martial artist in all of Sakuraden!");
      await say("TARO", "...Currently the only student at the dojo. Long story. Look at these trees! Grandma Fumiko planted them. Now they're blank.");
      await say("(Two Redactor Grunts pop out from behind the blank trees with giant Eraser staffs.)");
      await say("GRUNT A", "Uh oh. Witnesses. Ahem. You did not see us. We are... redacted.");
      await say("TARO", "I can SEE you. You're wearing grey hoodies in a pink forest.");
      await say("GRUNT B", "...Rude.");
      await say("TARO", "I'll take the one on the right! You take the left!");
      const r = await TB.battle({ bg: "sakura", trainer: trainer("GRUNT A", TB.LOOKS.grunt, [TB.makeMon(sp("Tinkerbeetle"), 6)], { winLines: ["We got... erased. Metaphorically."], prize: 180 }) });
      if (r === "lose") { await TB.whiteout(); TB.S.flags.SAK_M02_STARTED = false; return; }
      await say("(Next to you, Taro's Kipkip sends Grunt B tumbling into a rice paddy. SPLASH!)");
      await say("GRUNT B", "Admin Kage's gonna be so mad.");
      await say("(A shadow drops from the top of a blank tree. Silent landing. A ninja hood over a Redactor uniform.)");
      await say("KAGE", "...Hmph. Two kids and their pets. Defeating my grunts. Celebrating like they won a tournament.");
      await say("TARO", "Who are YOU?!");
      await say("KAGE", "Admin Kage. Of the Redactors. I'm here to cut out the most overused line in this whole Realm: 'The power of friendship.'");
      await say("KAGE", "Every story here ends the same. The hero's friends cheer. The hero gets back up. The hero wins. It's i̶n̶s̶p̶i̶r̶i̶n̶g̶ predictable.");
      const c = await choose(["Friendship isn't a cliché. It's real.", "Who's the Editor?"]);
      await say("KAGE", c === 0 ? "Says someone who's never been alone. ...Forget it." : "Someone who actually finishes things.");
      await say("KAGE", "Enjoy your blossoms while they last.");
      await say("(Smoke bomb. POOF! Kage is gone.)");
      await say("TARO", "...Okay that was SO cool and also SO evil.");
      if ((S().bag.plainink || 0) + (S().bag.sakuraink || 0) > 0) {
        await say("(You open a bottle of Ink and touch it to the nearest blank tree. Color pours back in, branch by branch. It blooms!)");
        await TB.STORY.restoreTree(9, 18, true);
        await say("TARO", "You can FIX them?! Ink brings stuff back?! Then let's fix all of them later. Together! That's a promise!");
      }
      // Rival's Respect tutorial
      await say("(A wild Fledgedge hops out of the grass, holding its wooden sword like a real katana. It wears a tiny red headband.)");
      await say("TARO", "Whoa, wait! See that headband? That Fledgedge has a Rival's Heart! It won't go in your Lorebook just because you throw Ink at it.");
      await say("TARO", "It wants a real duel. No switching, no running, no excuses! Beat it fair and square, and it'll join you on its own! Try it!");
      const d = await TB.battle({ bg: "sakura", wild: TB.makeMon(sp("Fledgedge"), 6), respect: true, noWhiteout: true });
      if (d === "win") await say("TARO", "IT BOWED! It respects you! Ahhh, that's the best part!");
      else { TB.healParty(); await say("TARO", "It's not mad! It just wants a rematch. Rivals are like that."); }
      await say("TARO", "Here. Take this headband. Echoes with a Rival's Heart will challenge you to duels like that one!");
      TB.setFlag("SAK_RESPECT_ON");
      await TB.giveGear("rival_band");
      // Sage
      await say("(Footsteps. A purple hoodie. A pen behind one ear.)");
      await say("SAGE", "Plot twist! Guess who's ALSO in Sakuraden? Heard it had the best food. Did NOT hear it had grey-hoodie ninjas.");
      await say("SAGE", "Who's the shouty kid?");
      await say("TARO", "I'm Taro! And I'm NOT shouty!!");
      await say("SAGE", "Okay, Shouty. Look, {PLAYER}. In Sakuraden, rivals battle on sight. It's like, the law. Probably.");
      const sr = await TB.battle({ bg: "sakura", noWhiteout: true, trainer: trainer("SAGE", TB.LOOKS.sage, [TB.makeMon(sp("Ottskip"), 7), TB.makeMon(S().rivalStarter, 9)], {
        winLines: ["Ugh! Okay! Plot twist: you're kind of good.", "Don't let it go to your head. Your head's big enough. Like a rice ball."],
        loseLines: ["HA! The rival wins the first episode! Classic!"], prize: 400,
      }) });
      TB.healParty();
      if (sr !== "win") await say("(Sage heals your team anyway.)");
      await say("SAGE", "I'm gonna check out the ninja forest. If I find that Kage first, I'm taking the credit. ...Also where's the ramen shop. I'm starving.");
      await say("TARO", "Petalfall! Ramen Daisuke! Tell him Taro sent you!");
      await say("TARO", "...I'm starting to like that nickname, and I hate that. See you at the dojo, {PLAYER}!");
      TB.setFlag("SAK_KAGE_MET");
    },
    async restoreTree(x, y, free) {
      const S2 = S();
      S2.flags.restoredTrees = S2.flags.restoredTrees || {};
      if (S2.flags.restoredTrees[x + "," + y]) return;
      if (S2.bag.plainink > 0) S2.bag.plainink--; else if (S2.bag.sakuraink > 0) S2.bag.sakuraink--;
      S2.flags.restoredTrees[x + "," + y] = true;
      TB.MAPS.blossom.refreshTrees();
    },
    async blankTree(x, y) {
      const done = (S().flags.restoredTrees || {})[x + "," + y];
      if (done) { await say("The cherry tree is blooming again. Petals drift down."); return; }
      if (!TB.flag("SAK_KAGE_MET") && !TB.flag("SAK_M02_STARTED")) { await say("A cherry tree drawn in blank white pencil lines. It has no color at all."); return; }
      const inks = (S().bag.plainink || 0) + (S().bag.sakuraink || 0);
      if (!inks) { await say("A blank tree. You need Ink to restore it."); return; }
      const p = await choose(["Use 1 Ink", "Not now"], "Restore this blank tree with Ink?");
      if (p !== 0) return;
      await TB.STORY.restoreTree(x, y);
      const n = Object.keys(S().flags.restoredTrees).length;
      await say("(Color pours back in, branch by branch. It blooms!) Trees restored: " + n + " / 8");
      if (n >= 8 && !TB.flag("SAK_TREES_DONE")) {
        TB.setFlag("SAK_TREES_DONE"); TB.give("riceball", 3); S().coins += 1000;
        await say("(Grandma Fumiko's whole row of trees is pink again! Taro's promise is kept.)");
        await notice("Grandma Fumiko sends 3 Rice Balls and 1000 coins as thanks!");
        await TB.giveGear("blossom_scarf");
        TB.give("chaptercandy", 1); await notice("Grandma Fumiko tucked in a Chapter Candy, too!");
      }
    },
    async bamboo() {
      if (TB.flag("SAK_SEAL_1")) await say("Your Fist Seal glows... but the path to Kagemori Forest is still being written. (Coming in the next update!)");
      else await say("A thick wall of bamboo. An Echo could Cut through it with a Fist Seal from the Ippo Dojo.");
    },
    async momo() {
      if (TB.flag("MOMO_BEATEN")) { await say("MOMO", "My Mewlet says you're cool. I'm going to train until it says I'M cool."); return; }
      const r = await TB.battle({ bg: "sakura", trainer: trainer("PETAL KID MOMO", TB.LOOKS.kid, [TB.makeMon(sp("Fledgedge"), 5), TB.makeMon(sp("Mewlet"), 6)], {
        intro: ["You walked into my petal patch! That means we battle! It's the rules!"], winLines: ["Awww! My petals got scattered!"], prize: 120,
      }) });
      if (r === "win") {
        TB.setFlag("MOMO_BEATEN");
        await say("MOMO", "Okay, okay, you win! Here. My lucky petal hairpin. It helps you find shy Echoes. I'll get another one!");
        await TB.giveGear("petal_pin");
      } else await TB.whiteout();
    },
    // ---------------- SAK-C1 ----------------
    async taroTalk() {
      if (TB.flag("SAK_SEAL_1")) { await say("TARO", "Thirty-three losses! ...And one win! YESTERDAY! I'm UNSTOPPABLE!"); return; }
      if (TB.flag("BEAT_dj_taro")) { await say("TARO", "Thirty-three! And I'm SMILING! Go! Sensei's waiting for you!"); return; }
      if (TB.flag("TARO_SPAR")) { await say("TARO", "I'm not quitting! I'm gonna lose THIRTY-THREE TIMES IF I HAVE TO!"); return; }
      await say("TARO", "Hi, {PLAYER}. I'm... training. Totally fine. Talk to Sensei.");
    },
    async hayateTalk() {
      if (TB.flag("SAK_SEAL_1")) {
        await say("HAYATE", "Taro has been training non-stop. He even signed up two new students. Twins. They are both terrible. It's wonderful.");
        if (!(S().wardrobe || []).includes("dojo_hachimaki")) await TB.STORY.dojoGauntlet();
        return;
      }
      if (!TB.flag("TARO_SPAR")) {
        await say("HAYATE", "Ah, {PLAYER}. You've come for the Fist Seal. Before that, a favor. Taro has... lost his fire.");
        await say("TARO", "I haven't lost anything! I'm fine! I'm TRAINING!");
        await say("(Taro punches the sandbag. It doesn't move. Taro sniffs.)");
        await say("HAYATE", "Every other student left for the big city dojos. Taro stayed. But yesterday he lost to a kid from Kizuna City. Badly.");
        await say("TARO", "He said our dojo was a 'loser dojo.' Maybe he's right. I've lost thirty-one battles in a row.");
        await say("HAYATE", "Thirty-TWO. I was counting. I'm proud of every one.");
        await say("TARO", "Sensei! That doesn't HELP!");
        await say("HAYATE", "{PLAYER}. Spar with him. Not to win. To remind him why he started.");
        let stood = false;
        await TB.battle({ bg: "dojo", noWhiteout: true, endure: async () => {
          stood = true;
          await say("(Taro's Kipkip should have fainted... but it refuses. It stands up.)");
          await say("TARO", "It's... still standing. Why is it still standing?");
          const c = await choose(["Because it believes in you.", "Because you never gave up on IT."]);
          await say("TARO", "...!");
        }, trainer: trainer("TARO", TB.LOOKS.taro, [TB.makeMon(sp("Kipkip"), 8)], { intro: ["Okay. Okay! Let's do this! Don't hold back!"] }) });
        TB.healParty();
        await say("TARO", "Thirty-two losses. And it stayed with me every time. ...Okay. OKAY! I'm not quitting!");
        await say("TARO", "I'm gonna lose THIRTY-THREE TIMES IF I HAVE TO!");
        await say("HAYATE", "...That's not exactly the lesson, but I'll take it!");
        await say("TARO", "Thanks, {PLAYER}. When I'm the greatest, I'll say you were my first real rival!");
        TB.setFlag("TARO_SPAR");
      }
      const left = TB.STORY_SEAL_TASKS().filter((t) => !t.done);
      if (left.length) {
        if (!TB.flag("HAYATE_RULES")) {
          TB.setFlag("HAYATE_RULES");
          await say("HAYATE", "Now. The Fist Seal. Hm! ...Not so fast!");
          await say("HAYATE", "A Seal is not a prize you pick up on the way to lunch. It is a story you live. Remember my three rules?");
          await say("HAYATE", "Rule one: never give up. Fumiko's trees went blank, and grey hoods were seen on Blossom Road. Bring back EVERY tree.");
          await say("HAYATE", "Rule two: a rival is just a friend who pushes you. Beat every challenger on the Torii Path. And Kotone, outside the Ink Shop, needs a partner for a very windy errand.");
          await say("HAYATE", "Rule three: never, EVER skip lunch. Daisuke always needs help at lunchtime. Help him!");
          await say("HAYATE", "Live all three rules. Then my students will test you. THEN I will.");
        } else await say("HAYATE", "Hm! Not yet. Your story here still has blank pages.");
        await say("HAYATE", "Still to do: " + left.map((t) => t.text).join(". ") + ".");
        await say("HAYATE", "The Training Scroll on the wall keeps count. Now go! And eat something!");
        return;
      }
      if (!TB.flag("SAK_GAUNTLET_OPEN")) {
        await say("HAYATE", "...!");
        await say("HAYATE", "Every rule, lived. I can see it in how you stand. Then face the gauntlet! Three of my students stand between you and me.");
        await say("TARO", "Three?! Sensei, there's only me!");
        await say("(The dojo door slides open. Two students in white gis walk in, bags over their shoulders.)");
        await say("DOJO STUDENT AYA", "Not anymore. Taro wrote us a letter. Four pages. Mostly exclamation marks.");
        await say("DOJO STUDENT KEN", "He said a challenger made him want to train again. We had to see for ourselves.");
        await say("TARO", "...You came back. You actually came back!");
        await say("HAYATE", "HA HA HA! Places, everyone! {PLAYER}: walk the aisle. If a student sees you, you battle. Beat all three, and I am waiting at the end.");
        TB.setFlag("SAK_GAUNTLET_OPEN");
        await TB.fade(300, true);
        TB.world.load("dojo", 7, 14, "up");
        await TB.fade(300, false);
        await say("(Aya, Ken and Taro take their places in the aisle. The dojo goes very quiet.)");
        return;
      }
      const beaten = TB.STORY_GAUNTLET.filter((id) => TB.flag("BEAT_" + id)).length;
      if (beaten < TB.STORY_GAUNTLET.length) { await say("HAYATE", "My students first! " + beaten + " of 3 beaten. Walk the aisle!"); return; }
      await say("HAYATE", "Now. The Fist Seal. My challenge is simple. Show me your spirit! Hold nothing back! And if you fall... get up!");
      const c = await choose(["I'm ready!", "Not yet."]);
      if (c !== 0) { await say("HAYATE", "A wise warrior knows when to wait. Eat something first."); return; }
      await say("HAYATE", "Then show me your spirit!");
      const r = await TB.battle({ bg: "dojo", trainer: trainer("SENSEI HAYATE", TB.LOOKS.hayate, [TB.makeMon(sp("Kizutachi"), 12), TB.makeMon(sp("Kunikit"), 13), TB.makeMon(sp("Kiyaru"), 14)], {
        lastLine: "This is where the music changes! GO, KIYARU!",
        winLines: ["...!", "HA HA HA! Magnificent! My bones are rattling and my heart is singing!", "You fought like someone who knows why they fight. That's the real Ki."],
        loseLines: ["Down, but not out! Get up, eat a rice ball, and come again!"], prize: 1200,
      }) });
      if (r !== "win") { if (!(S().bag.riceball > 0)) TB.give("riceball", 1); await TB.whiteout(); return; }
      TB.setFlag("SAK_SEAL_1"); S().seals = (S().seals || 0) + 1;
      await notice("Got the Fist Seal!");
      await say("HAYATE", "And this gi! Every student of my dojo wears one. Train hard in it, and your Echoes will grow fast!");
      await TB.giveGear("dojo_gi");
      TB.give("chaptercandy", 2); await notice("Got 2 Chapter Candy!");
      await say("HAYATE", "Take the Fist Seal. With it, your Echoes can Cut the bamboo thickets. Kagemori Forest is past the bamboo. Hm! I hear the ninjas there are in trouble.");
      TB.save();
      await say("★ You've finished the Phase 1 demo of TALEBORN! ★");
      await say("Thanks for playing! Kagemori Forest, Kizuna City and the other Realms are coming in the next updates. Your game has been saved, and you can keep exploring and training.");
    },
    // after the Seal: the Dojo Gauntlet (SAK-N), five students in a row, no healing, for the Dojo Hachimaki
    async dojoGauntlet() {
      await say("HAYATE", "The Dojo Gauntlet! Beat five of my students in a row, no healing! Win, and you earn the Dojo Hachimaki!");
      const p = await choose(["Bring it on!", "Not now"]);
      if (p !== 0) return;
      const row = [
        ["TARO", TB.LOOKS.taro, [["Fledgedge", 14], ["Kiyaru", 15]]],
        ["DOJO TWIN KAI", { shirt: "#f4f0ea", hair: "#c8642c" }, [["Tsugibun", 13], ["Kabebit", 14]]],
        ["DOJO TWIN REI", { shirt: "#f4f0ea", hair: "#c8642c", hairStyle: "buns" }, [["Tobikko", 14], ["Mewlet", 14]]],
        ["DOJO STUDENT KEN", { shirt: "#f4f0ea", belt: "#3c7ae0", hair: "#231c24" }, [["Kunikit", 15], ["Kizutachi", 15]]],
        ["DOJO STUDENT AYA", { shirt: "#f4f0ea", belt: "#e04848", hair: "#5a3a2a", hairStyle: "ponytail" }, [["Kabebit", 15], ["Spinoose", 16]]],
      ];
      for (let i = 0; i < row.length; i++) {
        const [name, look, team] = row[i];
        const r = await TB.battle({ bg: "dojo", noWhiteout: true, trainer: trainer(name, look, team.map(([n, lv]) => TB.makeMon(sp(n), lv)), { intro: [["Rematch! I'm UNSTOPPABLE!", "We're terrible!", "...We're TERRIBLE!", "For honor! And because I'm bored!", "Last one. Make it count."][i]], prize: 200 }) });
        if (r !== "win") { TB.healParty(); await say("HAYATE", "Down, but not out! " + i + " in a row. Get up, eat a rice ball, and come again!"); return; }
        if (i < row.length - 1) await say("HAYATE", (i + 1) + " down! Next!");
      }
      TB.healParty();
      await say("HAYATE", "Five in a row! HA HA HA! A headband isn't a crown. It's a promise to keep training. Wear it like one!");
      await TB.giveGear("dojo_hachimaki");
    },
  };
})(window.TB);

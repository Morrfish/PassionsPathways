// Taleborn Phase 1 story scenes. Dialogue comes from taleborn/story/01 and 02 (lightly trimmed).
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const say = (a, b) => TB.say(a, b), choose = (a, b, c) => TB.choose(a, b, c), notice = (m) => TB.notice(m);
  const ctx = TB.ctx, W = TB.W, H = TB.H;
  const S = () => TB.S;
  const sp = (n) => TB.findSpecies(n);

  const STARTERS = {
    Kipkip: { type: "Ki", realm: "Sakuraden", sage: "Squeakit", desc: "From Sakuraden. It trains every day and never, ever gives up.", act: "(It punches the air three times, then bows.)", sageLine: "A cartoon beats a karate monkey! Watch out for anvils, Wrenny!" },
    Capup: { type: "Cape", realm: "Capeworth", sage: "Kipkip", desc: "From Capeworth. It wants to save someone. Anyone. Desperately.", act: "(It strikes a pose. Its little cape flaps with no wind.)", sageLine: "Training beats capes! Me and this little guy are gonna do SO many push-ups." },
    Squeakit: { type: "Toon", realm: "Toonvale", sage: "Shroomy", desc: "From Toonvale. A troublemaker. The good kind. Mostly.", act: "(It's black-and-white and full of bounce. It tips its tiny bow tie. Squeak!)", sageLine: "Game over for your toon, Wrenny! Get it? GAME over?" },
    Bleatbolt: { type: "Divine", realm: "Pantheos", sage: "Footling", desc: "From Pantheos. Thunder in a very small goat.", act: "(A tiny storm cloud over its head rumbles. Baa.)", sageLine: "Spooky beats godly! I'll call it a cuddly nightmare. It's cuddly. Look at it!" },
    Shroomy: { type: "Pixel", realm: "Respawn Reach", sage: "Bleatbolt", desc: "From Respawn Reach. It grows from power-ups. Mostly it jumps.", act: "(It jumps. A little *boing!* plays. It jumps again.)", sageLine: "Lightning beats glitches! Order! Rules! I hate rules! But this goat's cute." },
    Footling: { type: "Dread", realm: "Hollowmere", sage: "Capup", desc: "From Hollowmere. Shy, sweet, and VERY hard to photograph.", act: "(It hides behind the page. Only its huge feet stick out.)", sageLine: "A HERO beats a monster! Every story! It's the rules! I love those rules!" },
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
    // ---------------- PRO-M00: the opening picture book (owner 2026-11-29) ----------------
    async openingBook(replay) {
      const P = (id, slug) => "../assets/opening/" + id + "_" + slug + ".png";
      const pages = [
        [P("OPN-01", "opening_1_quillion_writes_the_realms"), "Quillion writes the Realms", "Long, long ago, before anybody, there was Quillion. The First Storyteller. Quillion wrote the very first stories, and the six Realms grew out of them like flowers from seeds."],
        [P("OPN-02", "opening_2_the_first_echoes"), "The first Echoes", "When people loved a story enough, it left an echo. And the echo took a shape. A friend you could hold. That's an Echo."],
        [P("OPN-03", "opening_3_the_everbook"), "The Everbook", "Every Echo that ever lived has a page in one book. The Everbook. As long as its page is written, an Echo remembers who it is. As long as the Everbook is whole, so are the Realms."],
        [P("OPN-04", "opening_4_two_young_echoweavers"), "Two young Echoweavers", "Once, two best friends set out to meet every Echo there was. One of them was a young baker who couldn't bake yet. That was me. The other was the cleverest boy I ever knew."],
        [P("OPN-05", "opening_5_the_journey"), "The journey", "We walked all six Realms. Every Echo we befriended, we wrote into our Lorebooks, and the Everbook grew brighter. Best years of my life, sprout."],
        [P("OPN-06", "opening_6_the_sky_opens"), "The sky opens", "Then one stormy night, the sky opened. A seventh Realm, sealed away up above. My friend's little owl flew up into the light... and the sky closed behind it."],
        [P("OPN-07", "opening_7_the_friend_walks_away"), "The friend walks away", "He searched for years. Then one day he just... walked away. Into the Margin. I came home and learned to bake. I kept the bread warm, in case he ever came back."],
        [P("OPN-08", "opening_8_six_saved_pages"), "Six saved pages", "Before I hung up my Lorebook, I saved six special pages. Six young Echoes, one from every Realm, sleeping until someone was ready. And tomorrow, sprout... tomorrow one of them is yours."],
      ];
      const night = [
        [P("OPN-09", "opening_9_the_break_in"), "The break-in", "(Later. Thunder. The window glows red. Across the village, the Library-Lab's glass dome is lit from inside. Figures in grey hoodies crouch on the roof. A tall figure in a white suit, with a face like a blank page, raises a giant red pen over a huge open book.)"],
        [P("OPN-10", "opening_10_the_everbook_is_torn"), "The Everbook is torn", "(The red pen slashes. The Everbook tears. Thousands of pages burst up through the dome like a flock of white birds and stream away north, toward the glowing Rift Gate.)"],
        [P("OPN-11", "opening_11_the_morning_after"), "The morning after", "(Morning. The pet Echoes in the windows have turned into white pencil sketches, blank and confused. The edges of the island have faded to unfinished paper.)"],
      ];
      const book = { full: true, modal: false, img: null, caption: "",
        draw() {
          ctx.fillStyle = "#1a1220"; ctx.fillRect(0, 0, W, H);
          const im = TB.img(this.img);
          const pw = W - 200, ph = H - 380, px = 100, py = 50;
          TB.rr(px - 14, py - 14, pw + 28, ph + 28, 24, "#f6ecd6", "#3a2a48", 8);
          if (im) ctx.drawImage(im, px, py, pw, ph);
          else {
            TB.rr(px, py, pw, ph, 16, "#fbf3e2");
            TB.rr(px + 40, py + 40, pw - 80, ph - 80, 12, null, "#d9c6a4", 4);
            if (this.caption) {
              TB.text("~ " + this.caption + " ~", W / 2, py + ph / 2 - 50, 64, "#5a4668", "center", 800);
              TB.text("(picture coming soon)", W / 2, py + ph / 2 + 40, 34, "#a08cae", "center", 600);
            }
          }
        },
        key() {},
      };
      TB.preload(pages.concat(night).map((p) => p[0]));
      TB.push(book);
      if (!replay) {
        await say("(A clock ticks. Rain taps on the round attic window. Grandpa sits on the end of your bed with a huge, worn picture book.)");
        await say("GRANDPA", "Can't sleep, sprout? Me neither. Big day tomorrow. One last bedtime story. The one about where Echoes come from.");
      }
      for (const [img, title, text] of pages) { book.img = img; book.caption = title; await say("GRANDPA", text); }
      if (replay) { TB.pop(book); return; }
      await say("GRANDPA", "The end. Well. The end for now. The best stories never really end. Sleep tight, sprout.");
      for (const [img, title, text] of night) { book.img = img; book.caption = title; await say(text); }
      await say("GRANDPA", "Sprout. Wake up. Something's happened.");
      TB.pop(book);
      TB.setFlag("OPENING_SEEN"); TB.setFlag("EVERBOOK_TORN"); TB.setFlag("INDEX_STOLEN");
    },
    // ---------------- PRO-M01 ----------------
    async riseAndShine() {
      await TB.wait(300);
      if (!TB.flag("OPENING_SEEN")) await TB.STORY.openingBook();
      await say("(The bakery, early morning. The ovens are cold for the first time anyone can remember. Six small glowing pages lie in a row on the counter.)");
      await say("GRANDPA", "You saw it too. Out the window. I know you did.");
      await say("GRANDPA", "The Everbook's torn, sprout. Every page, gone through the Rift Gate. Every Echo whose page went blank has forgotten who it is. Look at poor Mochi.");
      await say("(The Mochibun that sleeps in the window is a white sketch, curled up and trembling.)");
      const c = await choose(["Can we fix it?", "Who did this?"]);
      await say("GRANDPA", c === 0 ? "We can. YOU can. That's the good news." : "Men in grey with a black bar on their chests. And their boss... I couldn't see his face.");
      await say("GRANDPA", "These six pages were in my apron pocket all night. That's why they're still whole. Six young Echoes, one from every Realm.");
      await say("GRANDPA", "I promised you'd pick one today. A promise is a promise. Torn book or no torn book.");
      await TB.STORY.pickStarter();
      await say("GRANDPA", "Now, a few things. A Pageturner! Calls, messages, the works. My number's in. And the Professor's. And Sage's.");
      await say("GRANDPA", "Sage put themself in as 'SAGE THE GREAT (BEST FRIEND).' In capitals.");
      await notice("Got the Pageturner!");
      await say("GRANDPA", "Honey Buns for the road, and some pocket money. Spend some on Ink.");
      TB.give("honeybun", 3); S().coins += 500;
      await notice("Got 3 Honey Buns! Got 500 coins!");
      await say("GRANDPA", "And take my old scarf. Flour-dusted, but lucky.");
      await TB.giveGear("baker_scarf");
      await say("GRANDPA", "The Professor will know more about the Everbook. The Library-Lab, northwest of the square. And sprout... take care of that little one.");
      TB.setFlag("PRO_M01_DONE"); TB.setFlag("PAGETURNER");
      S().lastHeal = { map: "bakery", x: 6, y: 5 };
      await say("(Tip: walk with the arrow keys or WASD. Z, Space or Enter to talk. Esc opens the menu. Hold Shift to run.)");
    },
    // Grandpa's six pages: a full-screen picker (left/right, OK)
    pickStarter() {
      const names = Object.keys(STARTERS);
      return new Promise((resolve) => {
        let sel = 0, busy = false;
        const scene = { full: false, modal: true,
          draw() {
            ctx.fillStyle = "rgba(20,10,30,0.72)"; ctx.fillRect(0, 0, W, H);
            TB.text("Grandpa's six pages", W / 2, 60, 56, "#fff4d8", "center", 800);
            const gap = (W - 160) / names.length;
            TB.hits = [];
            names.forEach((n, i) => {
              const cx = 80 + gap * i + gap / 2, big = i === sel, s = big ? 260 : 190, t = performance.now() / 300;
              TB.rr(cx - gap / 2 + 14, 170, gap - 28, 420, 22, big ? "#fff7e2" : "#e9dcc4", big ? "#e0507a" : "#3a2a48", big ? 8 : 4);
              TB.drawCreature(sp(n), "front", cx - s / 2, 440 - s + (big ? Math.sin(t) * 6 : 0), s);
              TB.text(n, cx, 520, big ? 40 : 32, "#3a2a48", "center", 800);
              TB.hits.push({ x: cx - gap / 2 + 14, y: 170, w: gap - 28, h: 420, fn: () => { if (sel === i) scene.key("ok"); else sel = i; } });
            });
            const st = STARTERS[names[sel]];
            TB.drawTextBox(names[sel].toUpperCase() + " (" + st.type + ", " + st.realm + ")", TB.wrap(st.act + " " + st.desc, W - 360, 44), 1e7);
          },
          async key(k) {
            if (busy) return;
            if (k === "left") sel = (sel + names.length - 1) % names.length;
            if (k === "right") sel = (sel + 1) % names.length;
            if (k !== "ok") return;
            busy = true; TB.hits = [];
            const yes = await choose(["Yes!", "Let me look again."], names[sel] + "? You sure, sprout?");
            if (yes !== 0) { busy = false; return; }
            TB.pop(scene); resolve(names[sel]);
          },
        };
        TB.push(scene);
      }).then(async (name) => {
        const st = STARTERS[name], c = TB.CREATURES[sp(name)];
        const mon = TB.makeMon(sp(name), 5);
        await say("(The page glows. " + name + " yawns, stretches, and tumbles off the page into your arms!)");
        await say("GRANDPA", "Ha! It likes you already.");
        const nn = await choose(["Yes", "No"], "Would you like to give " + name + " a nickname?");
        if (nn === 0) mon.nick = await TB.askName("Nickname for " + name + "?", name);
        S().party.push(mon); S().starterUid = mon.uid; S().starter = mon.species;
        S().seen[mon.species] = true; S().caught[mon.species] = true;
        S().flags.FIRST_REALM = c.region; S().rivalStarter = sp(st.sage);
        TB.setFlag("STARTER_CHOSEN");
        await notice("Got " + TB.monName(mon) + "!");
      });
    },
    async grandpaTalk() {
      if (!TB.flag("LAB_DONE")) { await say("GRANDPA", "Go see the Professor, sprout. She'll know what to do about the Everbook. The Library-Lab, northwest of the square."); return; }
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
      const st = STARTERS[TB.CREATURES[S().starter].name] || STARTERS.Kipkip, rivalName = TB.CREATURES[S().rivalStarter].name;
      await say("SAGE", "Wrenny! Did you SEE it last night?! Pages! Thousands of them! Flying!");
      await say("SAGE", "My mom's cat Echo is a sketch. It walked into a wall. Twice. Plot twist: Echoweaver Day just got a LOT more important.");
      await say("SAGE", "Wait. You got your partner already? From your GRANDPA?");
      await say("(Grandpa leans out of the bakery door, holding the five other pages.)");
      await say("GRANDPA", "Sage! One for you too. Pick quick, the dough's getting nervous.");
      await say("SAGE", "Hmm. Hmmmm. HMMMMM. You picked " + TB.monName(S().party[0]) + ". A " + st.type + " type. Which means...");
      await say("SAGE", "Cape beats Dread. Dread beats Divine. Divine beats Pixel. Pixel beats Toon. Toon beats Ki. Ki beats Cape. The Genre Cycle! And THIS one beats yours. I'll take " + rivalName + "!");
      await say("SAGE", st.sageLine);
      await say("GRANDPA", "Clever kid. Annoying, but clever.");
      await say("SAGE", "We've got partners. We're Echoweavers. You know what that means. BATTLE! Right here! Right now!");
      const c = await choose(["You're on!", "Right in the square?"]);
      await say("SAGE", c === 0 ? "YES. That's my best friend. Let's GO!" : "The square's tough! It's survived worse! Probably!");
      await say("GRANDPA", "Not near the windows!");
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
      await say("(Grandpa hands out warm buns. Both teams perk right up.)");
      await say("SAGE", "One day I'm gonna be Grand Champion. Even better than Lexa. Then everyone will know my story. Not hers. MINE.");
      await say("(Sage says it like a joke. It doesn't quite sound like one.)");
      await say("SAGE", "Come on! The Library-Lab! If anyone knows how to fix the Everbook, it's the Professor! Race you!");
    },
    // ---------------- PRO-M03 ----------------
    async labIntro() {
      TB.setFlag("LAB_INTRO");
      await TB.wait(200);
      await say("(The Library-Lab is a wreck. The glass dome has a hole in it. The great stand in the middle is empty except for a few torn threads of gold ribbon. Gertrude the bookshelf is a white sketch.)");
      await say("(Two Redactor grunts are still here, stuffing loose pages into a sack.)");
      await say("GRUNT", "Uh oh. Kids. With Echoes.");
      await say("GRUNT 2", "The boss said grab the stragglers and go! Why are we still here?!");
      await say("SAGE", "Wrenny! They've got pages! Left one's yours!");
      await TB.battle({ bg: "lab", noWhiteout: true, trainer: trainer("REDACTOR GRUNT", TB.LOOKS.grunt, [TB.makeMon(sp("Gleipup"), 4)], {
        intro: ["A kid? Pfft. I'll erase you so fast you'll be a footnote!"], winLines: ["Wha... Okay, okay! This never happened. Redacted!"], loseLines: ["Ha! Go cry to your... wait, the boss needs me. Bye!"],
      }) });
      TB.healParty();
      await say("(The grunts scramble up a rope through the broken dome. The sack rips, and a single blank page flutters down into your hands. It has a faint outline: a little owl.)");
      await say("(Professor Inkwell climbs out from under a desk, hair full of paper scraps.)");
      await say("PROFESSOR", "Is it safe? Are they gone? Footnote: I was NOT hiding. I was... cataloguing the floor.");
      await say("PROFESSOR", "Oh, you've got partners! Wren kept his promise. Of course he did.");
      await say("PROFESSOR", "They tore the Everbook. And their leader took the Index Page, the map of the Taleshards. If they find the Taleshards too, whole Realms could fade to blank paper. For good.");
      await say("PROFESSOR", "But the pages... the pages we can save. Here.");
      await notice("Got the Lorebook!");
      await say("PROFESSOR", "A Lorebook. Every one of them is tied to the Everbook. When you Inscribe an Echo into your Lorebook, its page is written back.");
      await say("PROFESSOR", "The Echo remembers who it is. Its Realm gets a little more color back. Every Echo you befriend is one more page saved.");
      await say("SAGE", "So... we have to catch ALL of them?");
      await say("PROFESSOR", "Every last one. Thousands of pages. It's the biggest job in the world.");
      await say("SAGE", "Plot twist: that's the best thing anyone has ever told me.");
      TB.give("plainink", 10);
      await notice("Got 10 Plain Inks!");
      await say("PROFESSOR", "You don't catch an Echo. You INSCRIBE it. Battle a wild Echo to tire it out, then open your Bag and use Ink.");
      await say("PROFESSOR", "The Rune Ring appears. Press OK when the needle's in the gold zone, three times in a row. Try it on that page. It's Professor Hoots.");
      await say("(You touch Ink to the blank owl page. The Rune Ring glows... one, two, three! Color floods back into the sketched Hootlet on the lamp, from its feet to its ears.)");
      await say("PROFESSOR HOOTS", "Hoo! Hoo-hoo!");
      await say("PROFESSOR", "HOOTS! Oh, you're back! Footnote: I'm crying. It's the dust.");
      await notice("Everbook pages restored: 1");
      await say("PROFESSOR", "The Redactors will go after the Taleshards. Earn your Chapter Seals, find out what they're up to, and save every page you can.");
      const c = await choose(["I'll do it.", "What if I can't?"]);
      await say("PROFESSOR", c === 0 ? "I knew you would. You're a Wren. Wrens are stubborn birds." : "Then you'll come home, eat a bun, and try again. That's how stories work.");
      await say("PROFESSOR", "Your grandpa's waiting at the Rift Gate, north of the square. Your story starts on the other side.");
      TB.setFlag("LAB_DONE");
    },
    async professorTalk() {
      if (!TB.flag("LAB_DONE")) { await say("PROFESSOR", "Mind the glass, dear. Footnote: there's a lot of glass."); return; }
      await say("PROFESSOR", "Your Lorebook! How's it filling in? Every page you Inscribe is one more page of the Everbook written back.");
      await say("PROFESSOR", "Footnote! A species is easier to Inscribe the second time. The Rune Ring remembers. Like a song you've sung before.");
      const c = await choose(["Is there a seventh Realm?", "Never mind."]);
      if (c === 0) { await say("PROFESSOR", "Ha! The rhyme? Oh, that's a campfire tale."); await say("PROFESSOR", "Six Realms, six tabs. The seventh tab is just... a very stubborn printing error. Moving on!"); }
      else await say("PROFESSOR", "Never mind! My favorite topic. I've forgotten it already.");
    },
    // ---------------- PRO-M04 ----------------
    async gateScene() {
      if (TB.flag("PROLOGUE_DONE")) return;
      const realm = S().flags.FIRST_REALM || "Sakuraden";
      await say("GRANDPA", "The Professor told me the plan. Every Echo. Every page. That's what me and my friend set out to do, forty years ago. We never finished.");
      await say("GRANDPA", "Maybe it was supposed to be you all along.");
      await say("PROFESSOR", "Your Echo's heart will pull you toward its home. Watch.");
      await say("(" + GATE_LINES[realm][0] + ")");
      await say("GRANDPA", GATE_LINES[realm][1]);
      await say("SAGE", "Whoa. Mine's going somewhere else. So... we're not going together?");
      await say("SAGE", "That's fine! Better, even. Now it's a RACE. Most pages saved wins. Loser buys buns for a month.");
      const c = await choose(["Deal.", "Be careful, Sage."]);
      await say("SAGE", c === 0 ? "Deal! Normal shake. Okay. GO!" : "Careful is for people with boring stories! ...But yeah. You too.");
      await say("(Sage takes a run-up, whoops, and jumps through the Gate. Gone.)");
      await say("GRANDPA", "That kid. Never walked into anything in their life. Go on, sprout. Bring the pages home. Make it a good story.");
      if (realm !== "Sakuraden") {
        await say("PROFESSOR", "Footnote! The road to " + realm + " is still being written. (In this early build, every Echoweaver starts in Sakuraden. " + realm + " is coming soon!)");
      }
      TB.setFlag("PROLOGUE_DONE"); TB.setFlag("RIFT_OPEN");
      TB.save();
      await say("(You step through. White light. The sound of pages turning...)");
      await TB.fade(500, true);
      TB.world.load("torii_path", 12, 5, "down");
      await TB.fade(500, false);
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
    // Rift Gate, the Sakuraden arrival, Taro, Hayate and the Fist Seal live in sakuraden.js.
  };
})(window.TB);

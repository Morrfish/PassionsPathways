// Taleborn: the Interludes back home (story/01_PROLOGUE_HUB_AND_FINALE.md Section 4).
// Interlude I, "Sage's Bad Day" (PRO-M06): when SHARDS reaches 2, the next Rift Gate trip sends you home first.
// Levels: the optional Sage battle follows the Realm ladder (Capeworth's Pacts are Lv 52), not the story's cap of 40.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const K = TB.KIT("Prologue Village", {});
  const { mon, fadeTo } = K;
  const L = TB.LOOKS;
  const stage = () => S().il1 || 0; // 1 lab, 2 Lexa at the door, 3 sunset by the fountain

  // the half-erased partner on its cushion in the Library-Lab
  TB.MAPS.lab.objects.push({ x: 6, y: 4, cond: () => stage() >= 1 && stage() <= 2,
    draw: (px, py, t) => {
      const sp = S().rivalStarter;
      TB.rr(px + 2, py + 34, 60, 22, 10, "#e08aa8", "#3a2a48", 3);
      if (sp) TB.drawCreature(sp, "front", px - 8, py - 26, 80);
      if (!TB.flag("IL1_RESTORED")) { ctx.fillStyle = "rgba(255,255,255,0.92)"; ctx.fillRect(px + 32, py - 26, 40, 80); ctx.strokeStyle = "#9a9a9a"; ctx.setLineDash([5, 4]); ctx.strokeRect(px + 32, py - 20, 30, 70); ctx.setLineDash([]); }
    } });
  TB.MAPS.lab.npcs.push(
    { id: "il1_sage", x: 5, y: 4, look: L.sage, dir: "right", cond: () => stage() >= 1 && stage() <= 2, talk: async () => { await say("SAGE", "...Hey. Thanks for coming."); } },
    { id: "il1_lexa", x: 8, y: 9, look: L.lexa || L.sage, dir: "up", cond: () => stage() === 2, talk: async () => { await say("LEXA", "..."); } });
  TB.MAPS.village.npcs.push(
    { id: "il1_sage_v", x: 15, y: 13, look: L.sage, dir: "right", cond: () => stage() === 3, talk: async () => { await say("SAGE", "Sunset. The kids have all gone home. Sit with me a minute?"); } },
    { id: "il1_grandpa_v", x: 19, y: 13, look: L.grandpa, dir: "left", cond: () => stage() === 3 && TB.flag("IL1_GRANDPA"), talk: async () => { await say("GRANDPA", "Cinnamon swirls, sprout. Have another."); } });
  const vOverlay = TB.MAPS.village.overlay;
  TB.MAPS.village.overlay = function () {
    if (vOverlay) vOverlay.apply(this, arguments);
    if (stage() === 3) { ctx.fillStyle = "rgba(255,120,60,0.16)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); }
  };

  TB.INTERLUDE = {
    due() { return ((S().shards || 0) >= 2 && !TB.flag("INTERLUDE_1_DONE")) || ((S().shards || 0) >= 4 && TB.flag("INTERLUDE_1_DONE") && !TB.flag("INTERLUDE_2_DONE")); },
    async call() {
      if (TB.flag("INTERLUDE_1_DONE")) return TB.INTERLUDE2.two();
      await say("(Your Pageturner buzzes. PROFESSOR INKWELL is calling.)");
      await say("PROFESSOR", "{PLAYER}? Oh good. Footnote: please come home. Right away.");
      await say("PROFESSOR", "It's Sage. They're all right. Mostly. Just... come home.");
      await this.one();
    },
    async one() {
      S().il1 = 1;
      await fadeTo("lab", 7, 6, "up");
      const rival = TB.monName({ species: S().rivalStarter }) || "Sage's partner";
      await say("(Sage sits on the floor by the sketched bookshelf, hood up. On a cushion beside them lies " + rival + ": half of it is in full color, and half is a flat white pencil sketch.)");
      await say("PROFESSOR", "Thank goodness. Come in. Quietly.");
      await say("SAGE", "Hey, {PLAYER}. Plot twist. I lost.");
      await say("SAGE", "Redactor Admin. I thought I could take them by myself. I couldn't.");
      await say("SAGE", "They hit " + rival + " with an Eraser. Half of it just... went white.");
      const c1 = await choose(["It's not your fault.", "Are YOU okay?"]);
      await say("SAGE", c1 === 0 ? "It kinda is. I charged in. I always charge in." : "Me? I'm fine. I'm always fine. ...I'm not fine.");
      await say("PROFESSOR", "I've been saving Ink since the break-in. Every drop. For a day like this.");
      await say("PROFESSOR", "{PLAYER}, hold " + rival + " still. Sage, keep talking to it. It needs your voice.");
      await say("SAGE", "Uh. Hey, buddy. Remember when we... um... I'm bad at this.");
      await say("PROFESSOR", "Tell it its story. Anything. Its story is what fills the outline back in.");
      await say("SAGE", "Okay. Um. You were the one that beat {STARTER}'s type. I drew a circle in the air.");
      await say("SAGE", "You jumped on my head. You've jumped on my head every day since. It's annoying.");
      await say("SAGE", "I don't want you to stop. Okay? Please don't stop.");
      TB.setFlag("IL1_RESTORED");
      await say("(The Professor tips a bottle of glowing Ink over the sketch. Color flows back in, line by line. " + rival + " blinks, sneezes, and jumps straight onto Sage's head.)");
      await say("SAGE", "...Yeah. Yeah, that's the one. That's my partner.");
      await say("PROFESSOR", "Fully restored. Footnote: I'm going to cry now. Don't look at me.");
      S().il1 = 2;
      await say("(The door opens. A tall young woman stands there in a long grey travel coat, her hair tied back. She doesn't take the coat off.)");
      await say("SAGE", "...Lexa?");
      await say("LEXA", "Mom said you got hurt.");
      await say("SAGE", "I didn't get hurt. " + rival + " did. It's fixed now. See? We're fine.");
      await say("LEXA", "You took on an Admin alone.");
      await say("SAGE", "I almost had them!");
      await say("LEXA", "You didn't.");
      await say("(Silence.)");
      await say("LEXA", "Go home, Sage. You're not ready.");
      await say("SAGE", "Not READY? I've got Seals! I've got a team! I've got...");
      await say("LEXA", "You've got a partner who was half-erased because you wanted to look good.");
      await say("(Sage flinches like they were slapped.)");
      await say("LEXA", "(to you) You're the Wren kid. You're doing well. Keep an eye on my sibling.");
      const c2 = await choose(["Sage doesn't need watching.", "Why are you so hard on Sage?"]);
      await say("LEXA", c2 === 0 ? "Everyone needs watching. Some just don't know it." : "...Because the Realms are.");
      await say("(She looks away.)");
      await say("LEXA", "I have to go. The Anthology doesn't run itself.");
      await say("(She leaves. The door clicks shut. Sage stares at it.)");
      await say("SAGE", "She didn't even take her coat off.");
      S().il1 = 3;
      await fadeTo("village", 17, 14, "up");
      await say("(Later. The fountain in the square at sunset. Sage sits on the edge; the kids have gone home.)");
      await say("SAGE", "Do you know what it's like? Everyone in this village knows her story.");
      await say("SAGE", "'Lexa walked all six Realms.' 'Lexa beat the Anthology at fifteen.'");
      await say("SAGE", "Nobody's ever gonna tell MY story. It's boring. It's just 'Lexa's little sibling, also tried.'");
      const c3 = await choose(["Your story isn't boring.", "Then make it yours."]);
      await say("SAGE", c3 === 0 ? "You have to say that. You're my best friend. It's in the contract." : "...How? She already did everything first.");
      await say("SAGE", "Hey. Battle me. Right now. I need to know I can still win SOMETHING.");
      const c4 = await choose(["You're on.", "Not today, Sage."]);
      if (c4 === 0) {
        const st = S().rivalStarter && TB.CREATURES[S().rivalStarter] ? TB.CREATURES[S().rivalStarter].name : "Capup";
        const team = [mon("Dashadillo", 50), mon("Mysterhound", 50), mon(st, 52)];
        const r = await TB.battle({ bg: "grass", noWhiteout: true, trainer: { name: "SAGE", look: L.sage, team,
          winLines: ["...Of course. Of course you did.", "It's fine. You're supposed to be good. You're the main character, right?"],
          loseLines: ["Ha... I won. I won! That felt... less good than I thought."], prize: 1500 } });
        TB.healParty();
        if (r === "lose") await say("(Sage helps your team up. Nobody says anything for a while.)");
      } else await say("SAGE", "Yeah. Okay. Maybe you're right.");
      TB.setFlag("IL1_GRANDPA");
      await say("(Grandpa walks up from Bakery Lane with a paper bag.)");
      await say("GRANDPA", "There you two are. Cinnamon swirls. Nobody's sad with a cinnamon swirl.");
      await say("SAGE", "That's not a real rule, Mr. Wren.");
      await say("GRANDPA", "It's a baker's rule. Those are realer than most.");
      await say("(You eat. The sun goes down. Grandpa looks up at the clouds for a long time.)");
      await say("GRANDPA", "When I was your age, I had a best friend. Like you two.");
      await say("GRANDPA", "Edmund. Smartest fella I ever met. Could fix anything. Laughed like a goose.");
      await say("GRANDPA", "He had a little owl Echo. Hush. Never made a sound except hooting.");
      await say("GRANDPA", "We walked all six Realms together. We were going to be the greatest team ever.");
      await say("SAGE", "What happened?");
      await say("GRANDPA", "We got competitive. Like you two. Only worse. Every battle, every Seal.");
      await say("GRANDPA", "One night, we had the biggest fight we ever had. Over nothing. Over who was better.");
      await say("GRANDPA", "I said some things. He said some things. And that same night... he lost Hush.");
      await say("GRANDPA", "I wasn't there to help him look. I was too busy being right.");
      await say("GRANDPA", "He went off searching on his own. I never saw him again.");
      const c5 = await choose(["I'm sorry, Grandpa.", "Did you ever look for him?"]);
      await say("GRANDPA", c5 === 0 ? "Me too, sprout. Forty years of sorry." : "Every Realm. Every year. Until I got too old to keep looking.");
      await say("GRANDPA", "So. A story for you two. Being right is a cold loaf. Being together is a warm one.");
      await say("SAGE", "...That was a bread metaphor.");
      await say("GRANDPA", "They're all bread metaphors, kid.");
      await say("(Sage almost laughs. It's a start.)");
      await say("SAGE", "{PLAYER}. Thanks. I'm gonna go train. The careful way. Probably.");
      await say("PROFESSOR (Pageturner)", "Two Fine Inks for you, {PLAYER}. For emergencies. Footnote: everything is an emergency.");
      TB.give("fineink", 2); await notice("Got 2 Fine Inks!");
      S().il1 = 0;
      TB.setFlag("INTERLUDE_1_DONE");
      await say("★ Interlude I: Sage's Bad Day ★");
      TB.save();
    },
  };

  // ---------- Interlude II, "The Blank Village" (PRO-M07): SHARDS = 4 ----------
  // The story's double battle is played as a single battle with Sage's Echo fighting beside you (onTurn),
  // the Editor's Strike Through on his third turn, and Grandpa's Honey Bun so it can't be lost.
  L.editor = L.editor || { shirt: "#f8f8f8", pants: "#ececec", hair: "#fdfdfd", skin: "#fdfdfd" };
  const il2 = () => S().il2 || 0; // 1 blank village, 2 lab, 3 bakery at night
  const sketchWash = (base) => function () {
    if (base) base.apply(this, arguments);
    const st = il2();
    if (st === 1 || st === 2) {
      ctx.fillStyle = "rgba(250,250,250,0.62)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM);
      ctx.strokeStyle = "rgba(120,120,130,0.18)"; ctx.lineWidth = 1;
      for (let y = 0; y < TB.H / TB.ZOOM; y += 22) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(TB.W / TB.ZOOM, y + 6); ctx.stroke(); }
    }
    if (st === 3) { ctx.fillStyle = "rgba(20,24,60,0.38)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); }
  };
  TB.MAPS.village.overlay = sketchWash(TB.MAPS.village.overlay);
  TB.MAPS.lab.overlay = sketchWash(TB.MAPS.lab.overlay);
  TB.MAPS.bakery.overlay = sketchWash(TB.MAPS.bakery.overlay);
  TB.MAPS.village.npcs.push(
    { id: "il2_grandpa", x: 18, y: 22, look: L.grandpa, dir: "left", cond: () => il2() === 1, talk: async () => { await say("GRANDPA", "Sketched, not gone, sprout. Not gone."); } },
    { id: "il2_sage", x: 16, y: 22, look: L.sage, dir: "right", cond: () => il2() === 1, talk: async () => { await say("SAGE", "The Lab. Come on!"); } });
  TB.MAPS.lab.npcs.push(
    { id: "il2_editor", x: 8, y: 4, look: L.editor, dir: "down", cond: () => il2() === 2, talk: async () => { await say("THE EDITOR", "Every story has too many characters."); } },
    { id: "il2_prof", x: 8, y: 3, look: L.professor, dir: "down", cond: () => il2() === 2, talk: async () => { await say("(Professor Inkwell, a white pencil sketch, arms spread in front of the archive.)"); } },
    { id: "il2_sage_l", x: 7, y: 7, look: L.sage, dir: "up", cond: () => il2() === 2, talk: async () => { await say("SAGE", "Together. For real this time."); } },
    { id: "il2_g1", x: 6, y: 4, look: L.grunt, dir: "down", cond: () => il2() === 2, talk: async () => { await say("REDACTOR GRUNT", "Don't look at me. I'm just holding the eraser."); } },
    { id: "il2_g2", x: 10, y: 4, look: L.grunt, dir: "down", cond: () => il2() === 2, talk: async () => { await say("REDACTOR GRUNT", "Is he always this dramatic? ...Don't tell him I said that."); } });
  TB.MAPS.bakery.npcs.push(
    { id: "il2_sage_b", x: 5, y: 4, look: L.sage, dir: "right", cond: () => il2() === 3, talk: async () => { await say("SAGE", "This rye smells amazing. Nobody's eating it. That feels important."); } },
    { id: "il2_prof_b", x: 7, y: 4, look: L.professor, dir: "left", cond: () => il2() === 3, talk: async () => { await say("PROFESSOR", "Footnote: never again. I mean it."); } });

  async function editorBattle() {
    const st = S().rivalStarter && TB.CREATURES[S().rivalStarter] ? TB.CREATURES[S().rivalStarter].name : "Capup";
    const pals = [mon(st, 78), mon("Dashadillo", 77), mon("Mysterhound", 77)];
    let pi = 0; const pal = () => pals[pi];
    const team = [mon("Fenrisk", 79), mon("Vigilbat", 79), mon("Kurozan", 80), mon("Chupacabrix", 81)];
    let struck = null;
    const unstrike = () => { if (struck) { struck.mv.pp = struck.pp; struck = null; } };
    const r = await TB.battle({ bg: "night", noWhiteout: true,
      trainer: { name: "THE EDITOR", look: L.editor, team,
        winLines: ["...Impossible. Two children. Two ~~little~~ stubborn children."], loseLines: ["..."], lastLine: "You fight like... ~~like him~~ ...Enough.", prize: 0 },
      hud: () => pal() ? "SAGE: " + TB.monName(pal()) + "  " + Math.max(0, Math.round(100 * pal().hp / pal().maxhp)) + "%" : "SAGE: out of Echoes",
      dmgMod: (B, me, d) => {
        if (!me && d >= B.me.hp && !S().party.some((m) => m !== B.me && m.hp > 0)) { B.bun = true; return Math.max(1, B.me.hp - 1); }
        return d;
      },
      onTurn: async (B) => {
        if (B.turn === 1) await say("SAGE", TB.fill("{PLAYER}, I'll cover you! GO!"));
        if (pal()) {
          const f = B.foe(), d = Math.max(1, Math.floor(f.maxhp * 0.12));
          f.hp = Math.max(0, f.hp - d); B.flash.foe = 0.4;
          await say("Sage's " + TB.monName(pal()) + " attacks! " + TB.monName(f) + " takes a hit!");
          if (B.turn % 2 === 0) {
            pal().hp = Math.max(0, pal().hp - Math.floor(pal().maxhp * 0.4));
            await say("The Editor's " + TB.monName(f) + " strikes back at Sage's " + TB.monName(pal()) + "!");
            if (pal().hp <= 0) {
              await say("Sage's " + TB.monName(pal()) + " fainted!");
              await say("SAGE", "I'm still here! I'm STILL HERE!");
              pi++;
              if (pal()) await say("Sage sent out " + TB.monName(pal()) + "!");
            }
          }
        }
        if (B.turn === 3 && !struck) {
          const usable = B.me.moves.filter((m) => m.pp > 0);
          if (usable.length > 1) {
            const mv = usable.slice().sort((a, b) => (TB.MOVES[b.id].power || 0) - (TB.MOVES[a.id].power || 0))[0];
            struck = { mv, pp: mv.pp, until: 5 }; mv.pp = 0;
            await TB.say("THE EDITOR", "Strike Through.");
            await say("(A red line slashes across " + TB.MOVES[mv.id].name + ". The move is crossed out!)");
            await say("SAGE", "He crossed out your move! Use a different one!");
          }
        }
        if (struck && B.turn >= struck.until) { const n = TB.MOVES[struck.mv.id].name; unstrike(); await say("(The red line fades. " + n + " is back!)"); }
        if (B.bun) {
          B.bun = false;
          await say("GRANDPA", "Not on my bakery's street!");
          await say("(Grandpa throws a Honey Bun! Everyone gets back half their HP.)");
          for (const m of S().party) m.hp = Math.max(m.hp, Math.ceil(m.maxhp / 2));
        }
      } });
    unstrike();
    return r;
  }

  TB.INTERLUDE2 = {
    async two() {
      S().il2 = 1;
      await say("(The Rift Gate flickers. Something is wrong. No bell. No bread smell. Then the village tune starts... but every third note is missing.)");
      await fadeTo("village", 17, 23, "up");
      await say("(Prologue Village is white. The houses, the Fountain, the trees, the cobbles: all flat pencil sketches. Villagers stand frozen mid-step, outlines only.)");
      await say("(A few colored things remain: a flower box, a red mailbox, you, and your Echoes.)");
      await say(TB.fill("({LEAD} presses close to your leg, trembling.)"));
      await say("(Mrs. Bramble, frozen mid-gossip. Dot, frozen behind the Ink Shop counter, her receipts all blank. The Story Stones kids, holding hands in their circle. Postie Pell's letters scattered: every one a blank white page.)");
      await say("(The Rise & Shine Bakery is a sketch. The sign is blank. Grandpa stands outside it in full color, holding his rolling pin like a sword.)");
      await say("GRANDPA", "Sprout! Oh, thank the ovens. You're in color.");
      await say("GRANDPA", "They came an hour ago. White light from the sky. Everything just... drained.");
      await say("GRANDPA", "I was in the walk-in freezer. Doing inventory. Saved by frozen dough.");
      await say("GRANDPA", "The Professor ran to the Lab to protect it. She hasn't come out.");
      await say("(A purple hoodie sprints around the corner. Sage skids to a halt.)");
      await say("SAGE", "{PLAYER}! I saw the light from the Margin. Is everyone... are they...?");
      await say("GRANDPA", "Sketched. Not gone. Remember that. Not gone.");
      await say("SAGE", "The Lab. Come on!");
      S().il2 = 2;
      await fadeTo("lab", 8, 8, "up");
      await say("(The Library-Lab's dome is a pencil outline. Professor Inkwell stands frozen as a white sketch, arms spread in front of the Lorebook archive.)");
      await say("(Beside her: the tall figure from the night of the attack. White suit. A blank page for a face. A giant red pen. Two Redactor grunts stand behind him.)");
      const ed = (t) => say("THE EDITOR", t);
      await ed("Ah. {PLAYER}. And the ~~loud one~~ ...Sage. Good.");
      await ed("You arrive just in time for the ~~ending~~ revision.");
      await say("SAGE", "What did you DO to her?");
      await ed("Nothing permanent. Nothing is permanent. That is rather the point.");
      await ed("She stood in front of the archive. She would not move. Admirable. ~~Brave~~ Foolish.");
      await ed("I am called the Editor. Every story has too many ~~words~~ characters.");
      await ed("I am cutting them. Village by village. Realm by Realm.");
      await ed("And you, {PLAYER}, have been very busy. Four Taleshards, safe again. How ~~annoying~~ thorough.");
      const c1 = await choose(["Give the Professor back!", "Why are you doing this?"]);
      await ed(c1 === 0 ? "Take her back yourself. If you can." : "Because someone I loved is on the other side of a ~~door~~ ...a page.");
      await say("SAGE", "{PLAYER}. Last time I went in alone, I lost.");
      await say("SAGE", "So. Plot twist. I'm not going in alone. You and me. Together.");
      const c2 = await choose(["Together.", "Like Grandpa and Edmund."]);
      await say("SAGE", c2 === 0 ? "Team Prologue. For real this time." : "Yeah. But we're gonna do the ending better.");
      await ed("A ~~team~~ cliché. Very well.");
      await say("TUTORIAL", "TAG BATTLE! Sage fights beside you. Sage's Echo attacks after every turn, and the Editor will hit back at it. Watch for tricks!");
      await editorBattle();
      TB.healParty();
      await say("(The Editor staggers. Grandpa has come in behind you. The red pen slips, and the corner of the mask catches on it. The mask falls and clatters on the white floor.)");
      await say("(Under the mask: an older man. Grey hair. Tired eyes. A kind face that has forgotten how to be kind.)");
      await say("(Grandpa's rolling pin drops.)");
      await say("GRANDPA", "...Edmund?");
      await say("EDMUND", "Wren.");
      await say("GRANDPA", "Edmund. It's you. It's really... where have you BEEN?");
      await say("EDMUND", "Looking. For forty years. You know what I was looking for.");
      await say("GRANDPA", "Ed, this isn't you. You fixed things. You never broke them.");
      await say("EDMUND", "I'm not breaking things, Wren. I'm ~~breaking~~ opening a door.");
      await say("EDMUND", "When every Realm is blank, the seal breaks. And Hush comes home.");
      await say("GRANDPA", "Ed. Please. Whatever told you that...");
      await say("EDMUND", "I've ~~missed~~ ...Goodbye, Wren.");
      await say("(He snatches up the mask, presses it back on, and is the Editor again. White light pours down. When it fades, he's gone. The grunts scramble out after him.)");
      TB.setFlag("EDMUND_KNOWN");
      S().il2 = 0;
      await say("(Color floods back into the village. The dome fills in blue. Outside, villagers unfreeze mid-sentence. The Professor gasps and sits down hard.)");
      await say("PROFESSOR", "...the ARCHIVE! Is the archive... oh. Oh, hello. Why is everyone staring?");
      await say("PROFESSOR", "I was a sketch, wasn't I. I could hear everything. It was very drafty.");
      await say("SAGE", "Professor!");
      await say("(Sage hugs her. Then, embarrassed, pretends it was a hug for {RIVAL_STARTER}, who was on their head anyway.)");
      await say("PROFESSOR", "Footnote! Gertrude! Look, the Ink from the village came back into her too!");
      await say("(The bookshelf is full color again. Books float back to their places. One lands on the Professor's head.)");
      S().il2 = 3;
      await fadeTo("bakery", 6, 6, "up");
      await say("(Later. The bakery, at night. Grandpa, you, Sage and the Professor at a flour-dusted table. A loaf of rye sits untouched in the middle.)");
      const gp = (t) => say("GRANDPA", t);
      await gp("I owe you the rest of that story. The part I left out.");
      await gp("Hush wasn't like other Echoes. Edmund found it as an egg. Out in the Margin.");
      await gp("Nobody had ever seen its kind. Not in any of the six Realms. Not in any book.");
      await say("PROFESSOR", "An unknown species? Wren, why didn't you ever tell me?");
      await gp("Because of how it left. The night of our fight, there was a storm. A big one.");
      await gp("We were camping on the hill above the village. I was packing up to stomp home.");
      await gp("Then a red light came down from the clouds. And a phone rang. Up there, in the sky.");
      await gp("Hush flew up toward it. Like something was calling. And the clouds closed.");
      await say("(Somewhere a music box plays the kids' rhyme: 'Don't look up when the red light gleams...')");
      await gp("Edmund always said Hush went 'up there.' To the seventh Realm. The sealed one.");
      await gp("Where Quillion locked away the stories too scary to finish.");
      await say("PROFESSOR", "Wren... that's the rhyme. That's a campfire tale.");
      await gp("I know, Odessa. I never knew what to believe. I still don't.");
      await gp("But Edmund believed it. And I wasn't there when he needed someone to believe him.");
      await gp("Now he thinks if every Realm goes blank, the seal breaks. And he gets Hush back.");
      const c3 = await choose(["We'll stop him.", "Could he be right?"]);
      await gp(c3 === 0 ? "Stop him, yes. But sprout... don't hate him. Please." : "Maybe. But you don't open one door by burning down every house.");
      await gp("Something's been whispering to him. I heard it in his voice. That's not my Ed.");
      await say("(Sage stands up suddenly, chair scraping.)");
      await say("SAGE", "{PLAYER}. I gotta say something. And you can't interrupt. Or make a face.");
      await say("SAGE", "I've been a jerk. The whole time. Since the Lab.");
      await say("SAGE", "Every time you won, I acted like you stole something from me.");
      await say("SAGE", "You didn't. I was just scared. That I'm the boring one. That my story's just the sidekick part.");
      await say("SAGE", "I don't want to be Edmund and Mr. Wren. Forty years of sorry. No way.");
      await say("SAGE", "So. Sorry. Now. Early. Before it gets stale. Like... bread. Mr. Wren, help me.");
      await gp("That was perfect, kid. Don't touch it.");
      const c4 = await choose(["Apology accepted.", "You were a little bit of a jerk."]);
      await say("SAGE", c4 === 0 ? "Cool. Cool cool cool. I'm gonna go be cool somewhere else now." : "A LITTLE bit? ...Okay, fair. Thanks for the 'little.'");
      await say("PROFESSOR", "Here. Gilded Ink. For both of you. You've earned it twice over.");
      TB.give("gildedink", 3); await notice("Got 3 Gilded Inks!");
      S().il2 = 0;
      TB.setFlag("INTERLUDE_2_DONE");
      await say("★ Interlude II: The Blank Village ★");
      TB.save();
    },
  };

  // the Rift Gate takes you home first when an Interlude is waiting
  const prevGate = TB.STORY.riftGate;
  TB.STORY.riftGate = async function () {
    if (TB.flag("PROLOGUE_DONE") && TB.INTERLUDE.due()) { await TB.INTERLUDE.call(); return; }
    return prevGate.apply(this, arguments);
  };
})(window.TB);

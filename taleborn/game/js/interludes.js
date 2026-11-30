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
    due() { return (S().shards || 0) >= 2 && !TB.flag("INTERLUDE_1_DONE"); },
    async call() {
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

  // the Rift Gate takes you home first when an Interlude is waiting
  const prevGate = TB.STORY.riftGate;
  TB.STORY.riftGate = async function () {
    if (TB.flag("PROLOGUE_DONE") && TB.INTERLUDE.due()) { await TB.INTERLUDE.call(); return; }
    return prevGate.apply(this, arguments);
  };
})(window.TB);

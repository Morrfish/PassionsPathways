// myths.js: the Myths of every Paragon, Sovereign and Quillion (story/11_DEPTHS_AND_MYTHS.md, Section 9), then the final wiring.
// Each myth has five chapters, told at story-stones (or by people) in its Realm. Chapters open as the main story moves on:
//   1 after the Realm's first Seal, 2 after the second, 3 deep inside one of the Realm's Depths, 4 before the Trial or the egg,
//   5 after the Pact (Sovereigns) or after the egg (Paragons). Knowing the first four chapters of a Sovereign's myth makes your
//   hits land 15% harder in its Trial. When the myth is whole and the Echo is yours, it becomes Myth-told and learns its myth move.
(function () {
  "use strict";
  const TB = window.TB, say = TB.say, choose = TB.choose;
  const D = TB.DEEP, f = TB.flag, MYTH = TB.MYTH;
  const all = (...k) => () => k.every((x) => f(x));
  const any = (...k) => () => k.some((x) => f(x));

  // a chapter: lines are "WHO: text" or "(narration)"; extra = { fight: [species, level], choice: {...}, doneText, lock, summary }
  function ch(title, where, at, open, lines, extra) {
    extra = extra || {};
    return Object.assign({ title, where, at, open, summary: extra.summary || where,
      scene: async () => {
        for (const l of lines) { const m = /^([A-Z][A-Z0-9 .'&-]+): (.*)$/.exec(l); if (m) await say(m[1], m[2]); else await say(l); }
        if (extra.choice) { const c = await choose(extra.choice.options, extra.choice.q); const r = extra.choice.replies[c]; if (r) for (const l of [].concat(r)) { const m = /^([A-Z][A-Z0-9 .'&-]+): (.*)$/.exec(l); if (m) await say(m[1], m[2]); else await say(l); } }
        if (extra.fight) {
          const [sp, lv] = extra.fight;
          await say("(The memory takes shape: a " + sp + ", made of old ink and light. It wants to know you're worth the rest of the story.)");
          const r = await D.wild(sp, lv, { respect: true, noInk: true, fixed: true });
          if (r === "lose" || r === "run") { await say("(The memory fades back into the stone. You can try again.)"); return false; }
          await say("(The memory bows, and fades, and the story goes on.)");
        }
        if (extra.after) await extra.after();
        return true;
      } }, extra.lock ? { lock: extra.lock } : {}, extra.doneText ? { doneText: extra.doneText } : {});
  }
  const myth = (o) => MYTH.add(Object.assign({ chapters: [] }, o));

  // ======================================================================
  //  SAKURADEN
  // ======================================================================
  myth({ id: "starbead", echo: "Starbead", line: "Starbead", kind: "Paragon", realm: "Sakuraden", title: "The Seven Wishes", color: "#f6a640", sigil: "starbead",
    blurb: "A dragon who granted wishes until it had none left for itself.",
    move: { id: "myth_wishingcomet", name: "Wishing Comet", type: "Ki", power: 110, cat: "spec" },
    chapters: [
      ch("The Bead in the Rice", "Petalfall Rice Paddies", ["paddies", 10, 8], all("SAK_SEAL_1"), [
        "(An old stone among the rice, carved with a curled little dragon holding a bead.)",
        "(The carving reads: 'When the first rice was planted, a tiny dragon fell from a shooting star. It carried seven beads. Each bead was a wish.')",
        "(Under it, a child's addition in chalk: 'It gave the FIRST wish to the farmer whose rice wouldn't grow. That's why the paddies are always green.')"]),
      ch("The Wish for the Sea", "Shiokaze Harbor", ["shiokaze", 10, 10], all("SAK_SEAL_2"), [
        "(A stone on the pier, worn smooth by spray. A dragon, a little bigger now, curls around a boat.)",
        "('The second wish went to a fisher lost in a storm. The third, to a child who wanted to see the whole sea at once. The dragon carried her up so high she saw it all.')",
        "('The fourth wish, to a lonely lighthouse. The fifth, to a cat. Nobody remembers what the cat wished for. The cat does.')"]),
      ch("The Sixth Wish", "Skull Cove Grotto: Skull Cove", ["sak_sc3", 4, 3], all("SAK_SEAL_3"), [
        "(Deep in the grotto, a stone almost hidden by barnacles. The dragon here is long and grand: a Wishwyrm.)",
        "('The sixth wish went to a pirate who wished for all the treasure in the world. The dragon gave it to him: a single bead of sunlight on the water. He laughed for a week.')",
        "('Then the dragon looked at its last bead. And it thought: who will wish for me?')"], { fight: ["Wishwyrm", 44] }),
      ch("The Last Bead", "the top of the Sakura Spire", ["sp_spire", 5, 5], any("SAK_SHARD", "SAK_PARAGON"), [
        "(A stone at the very top of the Spire, where the wind never stops.)",
        "('The dragon didn't use the seventh wish. It hid it. In a blossom, in an egg, in the stars. It waited for someone who would wish for it, and not for themselves.')",
        "(Someone has scratched beneath it, very small: 'I would.')"]),
      ch("Who Wishes for the Dragon", "Twelve Stones Shrine", ["sak_shrine", 5, 4], all("SAK_PARAGON"), [
        "(The shrine stones hum. Every bead in the old carvings glows, one by one. Seven.)",
        "GRANDMA FUMIKO: So the egg found you. Do you know what the old ones say? A Starbead hatches only for someone who has already made a wish for someone else.",
        "GRANDMA FUMIKO: You've been doing that the whole way. Every errand. Every 'I'll help.' That's wishing, with your feet.",
        "(The last carving fills in: a child and a dragon, wishing for each other.)"]),
    ] });

  myth({ id: "shoukai", echo: "Shoukai", line: "Shoukai", kind: "Sovereign", realm: "Sakuraden", title: "The Bell That Rang the Dawn", color: "#ffd36a", sigil: "shoukai", trialHelp: 4,
    blurb: "The light Sovereign of Sakuraden, who rings the first bell of every morning.",
    move: { id: "myth_dawnbell", name: "Dawnbell Toll", type: "Radiant", power: 110, cat: "spec" },
    chapters: [
      ch("Before Morning", "Torii Path", ["torii_path", 8, 8], all("SAK_SEAL_1"), [
        "(A small stone under the first torii gate. A bell is carved on it, and a sun that hasn't risen yet.)",
        "('Long ago, Sakuraden had no mornings. Night ended when it got tired. Sometimes that was never.')",
        "('Then a great golden dragon came down the mountain with a bell in its mouth. It rang once. The sun came up to see who was knocking.')"]),
      ch("The Bell and the Bow", "Ippo Dojo", ["dojo", 5, 5], all("SAK_SEAL_2"), [
        "(Behind the dojo, a stone with two figures bowing to each other. A gold dragon. A shadow dragon.)",
        "('The dawn dragon was Shoukai. And every bell has a silence after it. That silence was Maouryn.')",
        "('They did not fight. They bowed. Day bowed to night. Night bowed to day. That is why we bow before every match.')"]),
      ch("The Broken Broadcast", "Broadcast Tower, the Antenna", ["sak_tw4", 4, 3], all("SAK_SEAL_3"), [
        "(At the top of the Broadcast Tower, under the antenna, someone has bolted an old shrine stone to the metal.)",
        "('When Kizuna built its tower, the city stopped hearing the dawn bell. Too much noise. Too many screens.')",
        "('So Shoukai rang louder. It rang through every television in the city at once. That's why the morning news starts with a chime.')"]),
      ch("The Bell Waits", "Hinode Castle", ["hinode", 10, 10], any("SAK_CREST_SHOUKAI", "SAK_SHARD"), [
        "(A stone in the castle garden. The bell carved on it has a crack.)",
        "('A Sovereign doesn't serve. It tests. Shoukai rings for those who get up again, every morning, even after a bad night.')",
        "('Bring it a Crest, and stand when the bell rings. Don't flinch at the light. It has been waiting a long time to ring for someone.')"], { lock: "Find Shoukai's Crest first." }),
      ch("Morning, Every Morning", "Final Arc Peak", ["finalarc", 8, 8], all("SAK_PACT_SHOUKAI"), [
        "(At the peak, the stone's cracked bell is whole again.)",
        "(Far below, every bell in Sakuraden rings at once. Petalfall. Yuugure. Kizuna's tower chimes.)",
        "('The bell has a new keeper,' says the last line, in fresh gold. 'Someone who gets up again.')"]),
    ] });

  myth({ id: "maouryn", echo: "Maouryn", line: "Maouryn", kind: "Sovereign", realm: "Sakuraden", title: "The Silence After the Bell", color: "#6a4aa8", sigil: "maouryn", trialHelp: 4,
    blurb: "The shadow Sovereign of Sakuraden, keeper of the quiet that lets you rest.",
    move: { id: "myth_thousandshadows", name: "Thousand Shadows", type: "Shadow", power: 110, cat: "phys" },
    chapters: [
      ch("The Quiet One", "Kagemori Forest", ["kagemori", 10, 10], all("SAK_SEAL_1"), [
        "(A stone wrapped in moss, deep in the forest. A dragon carved in black, with its eyes closed.)",
        "('Every bell needs a silence after it, or it is only noise. The silence was Maouryn. It made the night soft enough to sleep in.')"]),
      ch("The Shadow That Was Blamed", "Moonless Tunnel", ["moonless", 6, 6], all("SAK_SEAL_2"), [
        "(A stone halfway through the tunnel. Someone has scratched 'DEMON' over the dragon. Someone else has scratched it out again.)",
        "('When people got scared of the dark, they blamed the shadow dragon. They built lanterns to chase it. They wrote stories where it was the villain.')",
        "('Maouryn let them. A shadow doesn't argue. But it got very, very tired.')"]),
      ch("The Late-Night Channel", "Channel 4: Midnight Alley", ["sak_ar4", 3, 3], all("SAK_SEAL_3"), [
        "(Inside the Rerun Archive's midnight channel, a stone flickers between frames.)",
        "('On late-night television, after the last show, there is a minute of static. Old folks in Kizuna say that's Maouryn, keeping the screen company until morning.')",
        "('It liked the night shows best. Nobody watched them. It watched them for everybody.')"]),
      ch("Rest Is Not Defeat", "Yuugure Shrine Town", ["yuugure", 10, 10], any("SAK_CREST_MAOURYN", "SAK_SHARD"), [
        "(A stone by the spirit baths. A shadow dragon curled up, asleep, in hot water.)",
        "('Maouryn tests whether you can stop. Whether you know that resting isn't losing.')",
        "('When you face it, don't rush. Let the dark settle. It will respect someone who isn't afraid to be still.')"], { lock: "Find Maouryn's Crest first." }),
      ch("Goodnight, Sakuraden", "Final Arc Peak", ["finalarc", 10, 8], all("SAK_PACT_MAOURYN"), [
        "(At the peak, beside the bell stone, a black stone you didn't see before. Quiet. Warm.)",
        "('The silence has a friend now,' it says. 'Someone who sat with it. Night is not the villain. Night is where you heal.')",
        "(Somewhere, a shrine lantern goes out, gently, so someone can sleep.)"]),
    ] });

  // ======================================================================
  //  CAPEWORTH
  // ======================================================================
  myth({ id: "cindrel", echo: "Cindrel", line: "Cindrel", kind: "Paragon", realm: "Capeworth", title: "The Spark That Read Minds", color: "#f2a232", sigil: "cindrel",
    blurb: "A flame that learned to think, and a phoenix that learned to feel.",
    move: { id: "myth_secondsunrise", name: "Second Sunrise", type: "Blaze", power: 110, cat: "spec" },
    chapters: [
      ch("Issue Number One", "Back Issues Comics", ["cp_comics", 5, 4], all("CAP_SEAL_1"), [
        "(In a dusty longbox, a comic with a stone cover. Real stone. 'CINDREL! #1.')",
        "('A spark fell out of a lab accident in Sparkton. Most sparks go out. This one had a thought first. The thought was: I don't want to go out.')"]),
      ch("The Hero Who Burned Too Hot", "Sparkton", ["cap_sparkton", 10, 10], all("CAP_SEAL_2"), [
        "(A plaque by the Test Range fence, half melted.)",
        "('The spark grew into a hero. A flame that could hear what people were thinking. That's a lot of thinking to hear. It got loud. It burned too hot.')",
        "('It burned down its own secret base. Nobody was hurt. But it was very sorry.')"]),
      ch("Cooling Down", "The Forge: Ember Pit", ["cap_fg3", 4, 3], all("CAP_SEAL_3"), [
        "(In the Ember Pit, a stone that never gets warm, no matter how close it sits to the fire.)",
        "('To learn to hold its fire, the flame came here. It sat in the hottest place in Capeworth and practiced being calm in it.')",
        "('It took a year. Then it rose. A Mindflare: a fire with a quiet mind.')"], { fight: ["Pyrelet", 50] }),
      ch("The Phoenix Issue", "Volta Labs", ["sp_lab", 3, 5], any("CAP_SHARD", "CAP_EGG"), [
        "(A framed cover: 'PHOENIXA: THE FINAL ISSUE?' Under it: 'Hero burns out saving the city!')",
        "(A note in the margin: 'It didn't burn out. It burned UP. Phoenixes come back. That's the whole point.')"]),
      ch("Second Sunrise", "Splash Page Plaza", ["cap_plaza", 10, 10], all("CAP_EGG"), [
        "(At the plaza fountain, a stone you never noticed: a small flame, a big flame, and a sun.)",
        "('Every hero has a bad day. The phoenix kind come back the next morning,' it reads. 'Twice as bright, and a little kinder.')",
        "(The fountain water steams, just for a moment, like a breath.)"]),
    ] });

  myth({ id: "calmlet", echo: "Calmlet", line: "Calmlet", kind: "Paragon", realm: "Capeworth", title: "The Gentle Giant of Gutter Alley", color: "#5a9a7a", sigil: "calmlet",
    blurb: "A little ape who learned that the strongest thing is choosing not to smash.",
    move: { id: "myth_quietfist", name: "Quiet Fist", type: "Brawl", power: 110, cat: "phys" },
    chapters: [
      ch("Small and Angry", "Gutter Alley", ["cap_alley", 10, 10], all("CAP_SEAL_1"), [
        "(A stone behind a dumpster, carved with a small ape breathing slowly. In. Out.)",
        "('A little ape was born in the alley. Small, and angry about it. When it got mad, it got big. When it got big, things broke.')"]),
      ch("The Count to Ten", "The Roost: Clock Room", ["ga_r4", 4, 4], all("CAP_SEAL_2"), [
        "(Among the clock gears, a stone with numbers 1 to 10 carved around a fist.)",
        "('An old clockmaker taught the ape one trick. Count to ten. Breathe on every number. Then decide.')",
        "('It never got all the way to ten the first hundred times. On the hundred and first, it got to four. That counted.')"]),
      ch("The Reject Pile", "The Reject Pile, Level -2: The Stamp Room", ["cap_rp2", 4, 3], all("CAP_SEAL_3"), [
        "(Deep in the Reject Pile, a stone stamped REJECTED. TOO ANGRY FOR A HERO.)",
        "('The editors threw the ape's comic away. Too much smashing. But the ape found its own pages down here, and read them.')",
        "('It saw itself break things. It didn't like it. That was the day it got to ten.')"], { fight: ["Simmerape", 50] }),
      ch("The Isotope", "Mayhem Isle", ["cap_isle", 10, 10], any("CAP_SHARD", "CAP_EGG2"), [
        "(A stone on the shore, glowing faintly green.)",
        "('A villain tried to make the ape smash forever with a rage isotope. It grew huge. Bigger than a building.')",
        "('And it sat down. Right in the middle of the street. And counted to ten. The villain's machine broke from sheer confusion.')"]),
      ch("The Gentle Giant", "Gutter Alley", ["cap_alley", 14, 12], all("CAP_EGG2"), [
        "(A new stone by the old one. A huge ape, holding a tiny bird very carefully.)",
        "('Strength is a door,' it reads. 'You decide what comes through it.')",
        "(Someone has left a little pile of bananas in front of it. It looks like a tradition.)"]),
    ] });

  myth({ id: "aegisor", echo: "Aegisor", line: "Aegisor", kind: "Sovereign", realm: "Capeworth", title: "The First Cape", color: "#f2d24a", sigil: "aegisor", trialHelp: 4,
    blurb: "The Ultimate Hero, who invented the cape so that no one would face danger alone.",
    move: { id: "myth_laststand", name: "Last Stand Shield", type: "Cape", power: 110, cat: "phys" },
    chapters: [
      ch("Before Heroes", "Splash Page Overpass", ["cap_overpass", 8, 8], all("CAP_SEAL_1"), [
        "(A stone under the overpass, carved like a comic panel. No capes in it. Just scared people.)",
        "('Before Capeworth had heroes, people hid when trouble came. Then a light came down and wrapped itself around the scaredest kid in the city like a blanket.')",
        "('That was the first cape. The kid wasn't scared anymore. Not because the danger was gone. Because they weren't alone.')"]),
      ch("The Promise", "Valor Dome", ["cp_dome", 5, 5], all("CAP_SEAL_2"), [
        "(Under the Valor Dome's trophy case, a stone engraved with an oath.)",
        "('I will stand in front. I will stand last. I will not stand alone.' That was Aegisor's promise. Every hero in Capeworth still says it.')"]),
      ch("The Hero in the Ice", "The Freezer Docks: Deep Freeze", ["cap_fz3", 4, 3], all("CAP_SEAL_3"), [
        "(In the Deep Freeze, a stone sealed in a block of ice. Inside, a carving of a caped figure, frozen mid-step.)",
        "('Once, a hero froze to save a ship. Aegisor stood in the cold with them for a hundred days. It didn't thaw them. It just stayed.')",
        "('When they finally woke, the first thing they saw was a cape. That's what Aegisor is for.')"]),
      ch("Stand With It", "Steele Tower Lobby", ["cp_steele", 5, 5], any("CAP_CREST_AEGIS", "CAP_SHARD"), [
        "(A stone set in the lobby floor, under a spotlight.)",
        "('Aegisor's Trial is a test of standing. It won't ask if you're strong. It will ask if you'll stay.')",
        "('Don't run. Don't hide behind your Echoes. Stand with them.')"], { lock: "Find Aegisor's Crest first." }),
      ch("The Last Cape", "The Sovereigns' Hall", ["sn_hall", 5, 5], all("CAP_PACT_AEGISOR"), [
        "(In the Sentinel's hall, a stone you didn't see before. A cape, wrapped around two people instead of one.)",
        "('The first cape was for one kid,' it reads. 'The last cape is big enough for everybody.')"]),
    ] });

  myth({ id: "malefax", echo: "Malefax", line: "Malefax", kind: "Sovereign", realm: "Capeworth", title: "The Villain Who Kept the Score", color: "#8a2a4a", sigil: "malefax", trialHelp: 4,
    blurb: "The Ultimate Villain, who plays the bad guy so heroes have something to grow against.",
    move: { id: "myth_monologue", name: "Villain's Monologue", type: "Shadow", power: 110, cat: "spec" },
    chapters: [
      ch("Every Story Needs One", "Capeworth Gazette", ["cp_gazette", 5, 4], all("CAP_SEAL_1"), [
        "(A stone paperweight on the editor's desk. A gauntlet, carved holding a quill.)",
        "('When Aegisor made the first cape, the stories got boring. Everyone was safe. Nobody grew.')",
        "('So a second light came down. It put on iron gauntlets and a terrible laugh. MALEFAX! the papers screamed. And heroes started training again.')"]),
      ch("The Rules", "Mayhem Manor", ["mi_manor", 5, 5], all("CAP_SEAL_2"), [
        "(A stone over the manor fireplace: THE VILLAIN'S RULES.)",
        "('1. Always monologue. Give them time to escape. 2. Never hurt a bystander. 3. Lose when they've earned it. 4. Never tell anyone rule 3.')"]),
      ch("The Proof Press", "The Reject Pile, Level -3: The Proof Press", ["cap_rp3", 4, 3], all("CAP_SEAL_3"), [
        "(Among the rejected pages, a proof copy of a Malefax issue. In it, Malefax wins. Forever.)",
        "('The editors rejected it. Malefax rejected it first. A villain who wins forever is just a sad story. It wrote that in red pen, in the margin.')"]),
      ch("Lose Well", "Halftone Harbor", ["cap_harbor", 10, 10], any("CAP_CREST_MALE", "CAP_SHARD"), [
        "(A stone at the end of the pier, carved with a gauntlet holding out a hand to shake.)",
        "('Malefax's Trial is a test of nerve. It will monologue. It will cheat a little. It will try to make you angry.')",
        "('Keep your head. Win fair. It's been waiting a long time for someone who won't become a villain to beat one.')"], { lock: "Find Malefax's Crest first." }),
      ch("The Score", "The Sovereigns' Hall", ["sn_hall", 9, 5], all("CAP_PACT_MALEFAX"), [
        "(Beside the cape stone, a new one: a scoreboard. HEROES: a very large number. MALEFAX: also a very large number. All of them losses.)",
        "('Every loss on purpose,' it reads. 'Every one a hero born. Best record in Capeworth.')"]),
    ] });

  // ======================================================================
  //  TOONVALE
  // ======================================================================
  myth({ id: "doodlet", echo: "Doodlet", line: "Doodlet", kind: "Paragon", realm: "Toonvale", title: "The Doodle in the Margin", color: "#2a2a2a", sigil: "doodlet",
    blurb: "A scribble someone forgot to erase, who became a masterpiece.",
    move: { id: "myth_firstsketch", name: "First Sketch", type: "Toon", power: 110, cat: "spec" },
    chapters: [
      ch("Not Erased", "Nana Nib's Cottage", ["tg_nana", 4, 4], all("TOO_SEAL_1"), [
        "(On Nana Nib's windowsill, a stone with a tiny scribble on it. A dragon? A potato? It's hard to say.)",
        "NANA NIB: That's the oldest doodle in Toonvale. An animator drew it in the margin, on a bad day. Then forgot to erase it.",
        "NANA NIB: It got up off the page that night. Wobbly. Proud of itself."]),
      ch("Practice", "Pigment & Paint", ["tc_paint", 4, 4], all("TOO_SEAL_2"), [
        "(A stone covered in ten thousand pencil lines, layered.)",
        "('The doodle wanted to be a real drawing. So it practiced. Ten thousand lines. Most of them bad. Each one a little less bad.')"]),
      ch("The Golden Pencil", "The Rerun Vault, Reel 1: The Silent Era", ["too_rv1", 4, 3], all("TOO_SEAL_3"), [
        "(In the silent reel, a stone shaped like a pencil. Gold leaf flakes off it.)",
        "('An old animator gave the doodle a golden pencil. Draw yourself, she said. Not how they see you. How you want to be.')",
        "('It drew itself a little darker. A little braver. An Inkdrake.')"], { fight: ["Sketchwyrm", 56] }),
      ch("Every Color", "Lightbox Studios", ["too_studios", 10, 10], any("TOO_SHARD", "TOO_PARAGON_EGG"), [
        "(A stone outside Sound Stage One, painted every color.)",
        "('It colored itself in at last. Every color. It didn't match. It didn't care.')"]),
      ch("The Masterpiece", "Gigglesburg", ["too_giggles", 10, 10], all("TOO_PARAGON_EGG"), [
        "(In the town square, a stone with a tiny wobbly doodle next to a grand painted dragon. The same dragon.)",
        "('A masterpiece is just a doodle that didn't give up,' it reads.",
        "(Somebody has doodled a little smiley face underneath. Then not erased it.)"]),
    ] });

  myth({ id: "inkara", echo: "Inkara", line: "Inkara", kind: "Sovereign", realm: "Toonvale", title: "The First Line", color: "#f2c232", sigil: "inkara", trialHelp: 4,
    blurb: "The Sovereign who drew the first line in Toonvale, and the first laugh.",
    move: { id: "myth_livingline", name: "Living Line", type: "Toon", power: 110, cat: "spec" },
    chapters: [
      ch("A Line on a Blank Page", "Inkdrip Trail", ["too_landing", 8, 8], all("TOO_SEAL_1"), [
        "(A stone with one line on it. Just one. It curves like a smile.)",
        "('Toonvale started as a blank page. Then a bright Sovereign drew a line. The line wobbled. The wobble looked like it was laughing. So the page laughed too.')"]),
      ch("The Bounce", "The Bandstand", ["tg_band", 4, 4], all("TOO_SEAL_2"), [
        "(A stone on the bandstand, drawn with a ball mid-bounce.)",
        "('Inkara taught everything in Toonvale to bounce. To squash and stretch. To fall off cliffs and get back up. That was the first rule of the Realm: nobody stays flat.')"]),
      ch("The Saturday Morning Reel", "The Rerun Vault, Reel 2: Saturday Morning", ["too_rv2", 4, 3], all("TOO_SEAL_3"), [
        "(In the Saturday morning reel, a stone in front of a cartoon television.)",
        "('Every Saturday, kids woke up early just to see Inkara's lines move. That was its favorite thing. Not being drawn. Being watched by somebody who laughed.')"]),
      ch("Draw Back", "Technicolor Crossing", ["too_tech", 10, 10], any("TOO_CREST_INKARA", "TOO_SHARD"), [
        "(A stone at the crossing with half a drawing on it. The other half is blank.)",
        "('Inkara's Trial is a drawing contest. It draws, and you answer. Don't copy it. Make it laugh.')"], { lock: "Find Inkara's Crest first." }),
      ch("The Next Line", "The Inkwell Spire", ["too_spire", 5, 5], all("TOO_PACT_INKARA"), [
        "(At the Spire, the half-blank stone is finished. Someone finished it in your style.)",
        "('Every line wants a next line,' it reads. 'Keep drawing.')"]),
    ] });

  myth({ id: "erazor", echo: "Erazor", line: "Erazor", kind: "Sovereign", realm: "Toonvale", title: "The Eraser's Mercy", color: "#e8a8b8", sigil: "erazor", trialHelp: 4,
    blurb: "The Sovereign who erases mistakes, so there's room to draw again.",
    move: { id: "myth_cleanslate", name: "Clean Slate", type: "Shadow", power: 110, cat: "phys" },
    chapters: [
      ch("Too Many Lines", "Whistle Lane", ["too_whistle", 8, 8], all("TOO_SEAL_1"), [
        "(A stone that's mostly smudge. You can just see a pink, blocky shape in it.)",
        "('Toonvale got crowded. Lines on lines on lines. Nothing could move. Then a pink Sovereign came and rubbed some of them out. Just enough.')"]),
      ch("The Feared One", "Mistwhistle Village", ["too_village", 10, 10], all("TOO_SEAL_2"), [
        "(A stone by the village well, scratched: 'BEWARE THE ERASER.')",
        "('Toons were afraid of Erazor. Who wants to be erased? But Erazor only rubbed out what was already sad. Cracks. Stains. Scribbled-over faces. It made room.')"]),
      ch("The Clearance Aisle", "The Rerun Vault, Reel 4: The Clearance Aisle", ["too_rv4", 4, 3], all("TOO_SEAL_3"), [
        "(In the clearance reel, a stone half rubbed out. What's left says: 'Some things aren't mistakes.')",
        "('The Redactors stole Erazor's gift. They erased everything, not just the sad things. Erazor hid, ashamed, though it wasn't its fault.')"]),
      ch("Forgive the Smudge", "Spookington Manor: Portrait Hall", ["sm_portrait", 5, 4], any("TOO_CREST_ERAZOR", "TOO_SHARD"), [
        "(Among the portraits, a stone with a smudged face. It looks like it's apologizing.)",
        "('Erazor's Trial is a test of forgiveness. It will rub out your boosts, your plans. Don't get angry. Start over. That's what it's teaching.')"], { lock: "Find Erazor's Crest first." }),
      ch("Room to Draw", "The Inkwell Spire", ["too_spire", 9, 5], all("TOO_PACT_ERAZOR"), [
        "(Beside Inkara's stone, a clean one. Totally blank. Waiting.)",
        "('A clean page isn't empty,' the back says. 'It's room.')"]),
    ] });

  // ======================================================================
  //  PANTHEOS
  // ======================================================================
  myth({ id: "quetzlet", echo: "Quetzlet", line: "Quetzlet", kind: "Paragon", realm: "Pantheos", title: "The Feathered Road", color: "#4ab07a", sigil: "quetzlet",
    blurb: "A small feathered serpent who carried messages between the gods.",
    move: { id: "myth_featheredawn", name: "Feathered Dawn", type: "Gale", power: 110, cat: "spec" },
    chapters: [
      ch("The Messenger", "Featherstep", ["pan_feather", 10, 10], all("PAN_SEAL_1"), [
        "(A stone by the feather market, carved with a tiny serpent with wings too big for it.)",
        "('The gods of Pantheos never talked to each other. Too proud. So a little feathered serpent carried their messages. It got lost a lot.')"]),
      ch("The Six Spans", "Span of Plumes", ["span_plumes", 8, 8], all("PAN_SEAL_2"), [
        "(A stone on the bridge, carved with six arches and one feather.)",
        "('It flew every span. Laurels to reeds, lanterns to runes, oaks to plumes. Every god's messages. It started adding nice things they didn't say. Nobody noticed. Everyone got nicer.')"]),
      ch("The Ironpath", "Ironpath Forest: The Last Clearing", ["pan_ip3", 4, 3], all("PAN_SEAL_3"), [
        "(In the clearing, a stone with a feather pressed into it like a fossil.)",
        "('When the iron roads were laid, the serpent couldn't find its way. It followed the sound of the oldest trees instead. They still sing the way, if you listen.')"], { fight: ["Plumeserp", 70] }),
      ch("Dawn on the Sun Pyramid", "The Sun Pyramid", ["fs_sun", 5, 5], any("PAN_SHARD", "PAN_PARAGON_EGG"), [
        "(At the top of the Sun Pyramid, a stone that catches the first light.)",
        "('At dawn, at the top, the messenger finally delivered its own message. To the sun. It said: thank you. The sun gave it feathers of gold.')"]),
      ch("Every Message Arrives", "Concordia", ["pan_concordia", 10, 10], all("PAN_PARAGON_EGG"), [
        "(In the square, a stone carved with every god of Pantheos, and one small serpent between them.)",
        "('The gods still don't talk much,' it reads. 'But they always answer when the little one brings a letter.')"]),
    ] });

  myth({ id: "solarchon", echo: "Solarchon", line: "Solarchon", kind: "Sovereign", realm: "Pantheos", title: "The Noon That Wouldn't End", color: "#f2a232", sigil: "solarchon", trialHelp: 4,
    blurb: "The sun Sovereign of Pantheos, who once refused to set.",
    move: { id: "myth_noon", name: "Noon Unending", type: "Blaze", power: 115, cat: "spec" },
    chapters: [
      ch("The Proud Sun", "The Pilgrim's Stair", ["pan_threshold", 8, 8], all("PAN_SEAL_1"), [
        "(A sun carved at the top of the stair, too bright to look at long.)",
        "('Solarchon was the sun of all the gods. Proud. Kind. A little bit of a show-off.')"]),
      ch("The Day Without Night", "Sunreed", ["pan_sunreed", 10, 10], all("PAN_SEAL_2"), [
        "(A stone in the reeds, cracked from heat.)",
        "('One day Solarchon decided it was too beautiful to set. Noon lasted a month. The river dried. The reeds burned. Nobody slept.')"]),
      ch("The Salt Remembers", "The Saltdeep, Level 1: Salt Halls", ["pan_sd1", 4, 3], all("PAN_SEAL_3"), [
        "(In the Salt Halls, a stone crusted with old salt, as if a whole sea dried around it.)",
        "('The Saltdeep was a lake, before the long noon. It's still salty from crying, the scribes say.')"]),
      ch("Let It Set", "the Great Pyramid", ["pp_f3", 4, 4], any("PAN_CREST_SUN", "PAN_SHARD"), [
        "(Deep in the pyramid, a stone where a sun is drawn half under a horizon.)",
        "('Solarchon's Trial burns hotter every turn. Don't try to outlast the sun. End it before it ends you. Let it set.')"], { lock: "Find the Sun Crest first." }),
      ch("Sunset", "The Sun Pyramid", ["fs_sun", 9, 5], all("PAN_PACT_SOLARCHON"), [
        "(At sunset, at the top of the Sun Pyramid, a stone glows orange, then gold, then gently out.)",
        "('The proudest thing the sun ever did,' it reads, 'was go down so the stars could come out.')"]),
    ] });

  myth({ id: "nyxarion", echo: "Nyxarion", line: "Nyxarion", kind: "Sovereign", realm: "Pantheos", title: "The Starwell", color: "#3a3a8a", sigil: "nyxarion", trialHelp: 4,
    blurb: "The night Sovereign of Pantheos, who keeps the stars in a well below the Seven Gates.",
    move: { id: "myth_starwell", name: "Starwell Hymn", type: "Divine", power: 115, cat: "spec" },
    chapters: [
      ch("The Well of Stars", "Delphos Rise", ["pan_delphos", 10, 10], all("PAN_SEAL_1"), [
        "(A stone by the Oracle's Spring. Carved with a well, and stars falling up out of it.)",
        "('The stars of Pantheos don't come from the sky. They come up from a well. Every night Nyxarion draws them up in a silver bucket and hangs them one by one.')"]),
      ch("The Moon Pavilion", "Jade Moon Terraces", ["pan_jade", 10, 10], all("PAN_SEAL_2"), [
        "(A stone in the tea gardens, with a dragon of night coiled around the moon.)",
        "('During the long noon, Nyxarion couldn't hang the stars. It waited at the bottom of its well. It sang so the stars wouldn't be scared.')"]),
      ch("Down Through the Gates", "The Seven Gates: Gate 7 and the Dark", ["pan_sg4", 4, 3], all("PAN_SEVEN_GATES"), [
        "(Past the seventh gate, in the dark, a stone that shines like a night sky.)",
        "('Seven gates go down to the Starwell. At each one, you leave something behind. Pride. Fear. The need to be right. At the bottom, there's only the song.')",
        "(You can hear it now. Very faint. A hymn with no words, coming up from under the stone.)"], { lock: "Go down through all Seven Gates." }),
      ch("Sing in the Dark", "the Keystone Arch", ["pan_keystone", 10, 10], any("PAN_CREST_NIGHT", "PAN_SHARD"), [
        "(Under the Keystone Arch, a stone with seven keyholes.)",
        "('Nyxarion's Trial is at the Starwell, under the Seven Gates. The dark there is total. Don't fight the dark. Fight with it.')"], { lock: "Find the Night Crest first." }),
      ch("Every Star Hung", "Moon Pavilion Observatory", ["jm_obs", 5, 4], all("PAN_PACT_NYXARION"), [
        "(Through the telescope, the stars come up out of the well, one by one, and hang themselves in the sky.)",
        "('Two buckets tonight,' the stone says. 'It has help.')"]),
    ] });

  // ======================================================================
  //  RESPAWN REACH
  // ======================================================================
  myth({ id: "bitling", echo: "Bitling", line: "Bitling", kind: "Paragon", realm: "Respawn Reach", title: "Eight Bits to Infinity", color: "#5a8ad8", sigil: "bitling",
    blurb: "A tiny pixel dragon who kept upgrading, one bit at a time.",
    move: { id: "myth_pixelperfect", name: "Pixel Perfect", type: "Pixel", power: 110, cat: "spec" },
    chapters: [
      ch("Eight Pixels", "Level 0-1: the Tutorial Meadow", ["res_start", 8, 8], all("RES_SEAL_1"), [
        "(A stone in the tutorial meadow, with a dragon made of eight pixels.)",
        "('The first dragon in the Reach was eight pixels big. It couldn't fly. It couldn't breathe fire. It could jump. Once.')"]),
      ch("Patch Notes", "Bug Report Office", ["res_bug", 4, 4], all("RES_SEAL_2"), [
        "(A stone covered in tiny writing: patch notes.)",
        "('v1.1: dragon can jump twice. v1.2: dragon breathes a pixel of fire. v1.9: dragon is sixteen bits now. It's very proud.')"]),
      ch("The Render Core", "The Underdeep: Crystal Caverns", ["res_ud2", 4, 3], all("RES_SEAL_3"), [
        "(Among the crystals, a stone with a perfect polygon carved in it.)",
        "('The pixel dragon found a render core down here. It went from flat to round. From sprites to polygons. It got lost in the third dimension for a week.')"], { fight: ["Bytewyrm", 90] }),
      ch("Max Resolution", "Joystick Palace, the Throne Room", ["res_palace4", 5, 4], any("RES_SHARD", "RES_EGG"), [
        "(Behind the throne, a stone so detailed you can see every scale.)",
        "('At max resolution, the dragon looked back at its first eight pixels. It kept them. Every upgrade still has them, somewhere inside.')"]),
      ch("Every Version", "Continue Spire", ["res_spire", 5, 5], all("RES_EGG"), [
        "(A stone that shows the dragon in every version at once, flickering.)",
        "('You don't stop being who you were,' it reads. 'You just get more pixels.')"]),
    ] });

  myth({ id: "respawnix", echo: "Respawnix", line: "Respawnix", kind: "Sovereign", realm: "Respawn Reach", title: "The Bird That Always Comes Back", color: "#f2a232", sigil: "respawnix", trialHelp: 4,
    blurb: "The Sovereign of second chances, whose fire is the Save Point's glow.",
    move: { id: "myth_extralife", name: "Extra Life", type: "Blaze", power: 110, cat: "phys" },
    chapters: [
      ch("Game Over", "Spawn Point", ["res_spawn", 10, 10], all("RES_SEAL_1"), [
        "(A stone by the save crystal, carved with a bird made of fire, and GAME OVER written under it, crossed out.)",
        "('In the first games, when you lost, that was it. GAME OVER. Then a fire-bird flew into the code and wrote one new word: CONTINUE?')"]),
      ch("Continue?", "Coin-Op City", ["res_coinop", 10, 10], all("RES_SEAL_2"), [
        "(A stone next to the coin slot of a broken arcade cabinet. A countdown carved on it: 9, 8, 7...)",
        "('Every continue screen is Respawnix, holding the door open for you. It waits until zero. It always hopes you'll come back.')"]),
      ch("The Lag Before Rising", "The Lag Temple, Floor 3: Frame-Drop Falls", ["res_lt3", 4, 3], all("RES_SEAL_3"), [
        "(At the bottom of the falls, a stone flickers in and out with the frames.)",
        "('Even a phoenix has to wait before it rises. A loading screen. A breath. Respawnix rests here, between lives, in the lag.')"]),
      ch("Try Again", "Checkpoint Keep", ["res_keep", 10, 10], any("RES_CREST_R", "RES_SHARD"), [
        "(A stone over the keep's gate: TRY AGAIN.)",
        "('Respawnix's Trial burns you down, and lets you rise. Again and again. It's not testing whether you win. It's testing whether you keep coming back.')"], { lock: "Find Respawnix's Crest first." }),
      ch("Extra Life", "Save Point Inn", ["res_inn", 4, 4], all("RES_PACT_R"), [
        "(The inn's save crystal glows a warm orange today.)",
        "('Every save point is a feather,' the little stone beside it says. 'You've got a whole wing now.')"]),
    ] });

  myth({ id: "nullcrash", echo: "Nullcrash", line: "Nullcrash", kind: "Sovereign", realm: "Respawn Reach", title: "The Blue Screen", color: "#2a5ad8", sigil: "nullcrash", trialHelp: 4,
    blurb: "The Sovereign of glitches and crashes, who keeps the Reach honest.",
    move: { id: "myth_bluescreen", name: "Blue Screen", type: "Pixel", power: 110, cat: "spec" },
    chapters: [
      ch("The Bug", "Level 1-1 Plains", ["res_plains", 10, 10], all("RES_SEAL_1"), [
        "(A stone with a glitch in it. Literally. Part of it is a stripe of wrong colors.)",
        "('Every world has bugs. In the Reach, the bugs have a king. It is very large and very blue and it does not apologize.')"]),
      ch("Out of Bounds", "The Pellet Maze", ["res_maze", 6, 6], all("RES_SEAL_2"), [
        "(A stone half inside a maze wall.)",
        "('Nullcrash taught the Reach that walls can be walked through, if you find the right corner. The speedrunners love it. The designers hate it. It loves that they hate it.')"]),
      ch("The Hollow Throne", "The Underdeep: The Hollow Throne", ["res_ud3", 4, 4], all("RES_SEAL_3"), [
        "(Beside the empty throne, a stone with a crash message frozen on it: FATAL ERROR. PRESS ANY KEY.)",
        "('Some say the sunken kingdom crashed. Nullcrash didn't cause it. It just showed everyone it had happened, so they'd stop pretending.')"]),
      ch("Press Any Key", "The Glitch Fields", ["res_glitch", 10, 10], any("RES_CREST_N", "RES_SHARD"), [
        "(A stone in the Glitch Fields that keeps changing color.)",
        "('Nullcrash's Trial breaks the rules. Your moves will glitch. Don't panic. A crash is just the game telling the truth about itself.')"], { lock: "Find Nullcrash's Crest first." }),
      ch("Patched", "The Debug Room", ["res_debug", 5, 5], all("RES_PACT_N"), [
        "(In the Debug Room, the glitched stone is fixed. Mostly. One pixel is still blue. On purpose.)",
        "('Leave one bug,' it reads. 'So you remember it's a game.')"]),
    ] });

  // ======================================================================
  //  HOLLOWMERE
  // ======================================================================
  myth({ id: "kaijuvi", echo: "Kaijuvi", line: "Kaijuvi", kind: "Paragon", realm: "Hollowmere", title: "The Footprint in the Barrens", color: "#9aa6b0", sigil: "kaijuvi",
    blurb: "A little lizard from the Pine Barrens who grew into the biggest thing anyone ever saw.",
    move: { id: "myth_atomicstep", name: "Atomic Footstep", type: "Stone", power: 115, cat: "phys" },
    chapters: [
      ch("The Tiny Track", "The Pine Barrens", ["hol_barrens", 10, 10], all("HOL_SEAL_1"), [
        "(A plaster cast of a footprint, mounted on a stump. Tiny. Three toes.)",
        "(A label in Dot Kettleby's writing: 'FOUND 1954. Something very small walked through here. Something that would not stay small.')"]),
      ch("The Big One", "Kettleby Barn", ["hol_barn", 5, 4], all("HOL_SEAL_2"), [
        "(On the barn wall, a second cast. This footprint is the size of a car.)",
        "DOT KETTLEBY: Same toes. Same lizard. Twenty years apart. It grows, see. Every time somebody says it isn't real, it gets bigger. Out of spite, I think.",
        "DOT KETTLEBY: Or maybe out of not wanting to be forgotten."]),
      ch("Under the Mine", "The Glint Mine: Upper Shafts", ["hol_gm1", 4, 5], any("HOL_SEAL_3", "HOL_ARC_2_DONE"), [
        "(In the old shaft, a footprint pressed into the rock. Glowing faintly green.)",
        "('Miners heard it walking under them, the year of the big quake. They called it the Atomic Step. Then they got really quiet about it.')"], { fight: ["Lizaurus", 92] }),
      ch("Explained", "Sublevel Thirteen: Records", ["hol_ws1", 4, 3], any("HOL_SHARD", "HOL_PARAGON_EGG"), [
        "(A filing cabinet, open. A file: 'SUBJECT: GIANT LIZARD. EXPLANATION: a very large shadow of a very small lizard. CASE CLOSED.')",
        "(Someone has written underneath, in pencil: 'It was not a shadow. — D.K.')"]),
      ch("Kaiju Size", "Gloaming Gorge", ["hol_gorge", 10, 3], all("HOL_PARAGON_EGG"), [
        "(At the edge of the gorge, a stone you could swear wasn't there before. A huge three-toed print in the rock beside it.)",
        "('Some things are bigger than the stories,' it reads. 'Some things are exactly as big as the stories. Be one of those.')"]),
    ] });

  myth({ id: "sanguinar", echo: "Sanguinar", line: "Sanguinar", kind: "Sovereign", realm: "Hollowmere", title: "The Count Who Kept the Night", color: "#8a1a2a", sigil: "sanguinar", trialHelp: 4,
    blurb: "The night-keeping Sovereign of Hollowmere: polite, ancient, and not a fan of sunrise.",
    move: { id: "myth_midnightwaltz", name: "Midnight Waltz", type: "Dread", power: 110, cat: "phys" },
    chapters: [
      ch("The Bargain", "Lamplight Lane", ["hol_lane", 10, 5], all("HOL_SEAL_1"), [
        "(A stone under the last street lamp. A tall figure in a high collar, bowing.)",
        "('The folk of Old Morrow lit fires every night until the woods were tired. Then a count came down from the crag. He said: The night is not your enemy. Let me keep it for you.')"]),
      ch("The Collar and the Cape", "Gravenhollow", ["hol_graven", 10, 10], all("HOL_SEAL_2"), [
        "(A stone by Hilde's bakery, carved with a bat, holding a loaf of bread very politely.)",
        "HILDE: Ja. He buys bread at midnight. Never eats it. Gives it to the night-shift Echoes. Very good manners, for a legend."]),
      ch("The Crypt", "The Crypts of Castle Nocturne", ["hol_crypt", 5, 5], all("HOL_SEAL_3"), [
        "(A stone among the crypts, wrapped in a velvet cloth. Under it: a clock with no hands.)",
        "('The Count keeps the night by keeping time away. Down here, it's always eleven. He likes eleven. Eleven is when the good stories start.')"]),
      ch("Before Dawn", "the Moonlit Ballroom", ["hol_ballroom", 5, 4], any("HOL_CREST_COUNT", "HOL_SHARD"), [
        "(On the ballroom floor, a stone set like a dance step.)",
        "('Sanguinar's Trial is a race against sunrise. He'll waltz you around the clock. Win before dawn, or he slips back into the dark with a bow.')"], { lock: "Find the Count's Crest first." }),
      ch("The Long Night", "Castle Nocturne", ["hol_castle", 5, 5], all("HOL_PACT_SANGUINAR"), [
        "(In the castle hall, a candle on the stone that never burns down.)",
        "('Every night is a little longer now,' it reads. 'Just long enough for one more story.')"]),
    ] });

  myth({ id: "cthaloth", echo: "Cthaloth", line: "Cthaloth", kind: "Sovereign", realm: "Hollowmere", title: "The Dreamer in the Deep", color: "#2a6a6a", sigil: "cthaloth", trialHelp: 4,
    blurb: "The Sovereign under the loch, who dreams Hollowmere's strange and lovely dreams.",
    move: { id: "myth_sunkendream", name: "Sunken Dream", type: "Tide", power: 110, cat: "spec" },
    chapters: [
      ch("Too Big to See", "Morrowby", ["hol_morrowby", 22, 14], all("HOL_SEAL_1"), [
        "(A stone at the end of the pier, carved with an eye. Just an eye. It goes off the edge of the stone.)",
        "('Something came up from the deep, the night the fires got too big. It was so big it took a week to see all of it. It didn't say much. It dreamed.')"]),
      ch("The Town That Dreamed", "the Fogg Institute", ["hol_institute", 5, 4], all("HOL_SEAL_2"), [
        "(A stone on Fogg's desk, used as a paperweight. It's warm.)",
        "PROFESSOR FOGG: Splendid, isn't it? When the Dreamer dreams, the whole town dreams with it. Strange dreams. Lovely ones. I dreamed I was a lighthouse once. Best night of my life."]),
      ch("The Singing Grotto", "The Loch Below: The Singing Grotto", ["hol_lb3", 4, 4], any("HOL_SEAL_3", "HOL_LB_ON"), [
        "(At the edge of the black water, a stone that hums. The Loch Lady's song is carved into it, in notes.)",
        "('She sings so the boats come home. He dreams so the town sleeps well. They're neighbors. Good ones.')"]),
      ch("Keep Your Head", "the Dream Hall", ["hol_dreamhall", 5, 5], any("HOL_CREST_DEEP", "HOL_SHARD"), [
        "(A stone in the Dream Hall, under the glass floor. It looks back at you.)",
        "('Cthaloth's Trial is a dream. It will shake your Echoes' nerve. Keep them calm. Switch them out before they're overwhelmed. A clear head is the only light down there.')"], { lock: "Ring the five bells for the Deep Crest first." }),
      ch("Sweet Dreams", "The Bell Tower of Old Morrow", ["hol_belltower", 5, 5], all("HOL_PACT_CTHALOTH"), [
        "(At the top of the bell tower, a stone that's damp, like it just came up from the loch.)",
        "('Everyone dreams a little better now,' it reads. 'Even the Dreamer.')"]),
    ] });

  // ======================================================================
  //  THE MIDNIGHT MARQUEE
  // ======================================================================
  myth({ id: "finlet", echo: "Finlet", line: "Finlet", kind: "Paragon", realm: "The Midnight Marquee", title: "The Shark in the Sky", color: "#a0a6ae", sigil: "finlet",
    blurb: "A little shark from a monster movie who swam up into the thunderclouds.",
    move: { id: "myth_thunderbreach", name: "Thunderhead Breach", type: "Volt", power: 115, cat: "phys" },
    chapters: [
      ch("Coming Soon", "The Red Carpet Pier", ["mar_pier", 10, 10], all("MAR_STUB_1"), [
        "(A movie poster on a stone frame: 'FINLET! Coming soon!' The shark on it is very small and very proud.)",
        "('Every monster movie needs a monster. This one got a baby shark. The director was furious. The audience loved it.')"]),
      ch("The Sequel", "Thunderhead Bay", ["mar_thunder", 10, 10], all("MAR_STUB_2"), [
        "(A stone by the shore. 'FINLET 2: STORMFIN!' The shark on this poster has wings.)",
        "('For the sequel, they gave the shark wings. It practiced flying in the bay. It was bad at it. It kept practicing.')"]),
      ch("The Cornfield Sky", "The Old Mesa Mine: The Glitter Seam", ["mar_mm2", 4, 3], any("MAR_STUB_3", "MAR_MM_ON"), [
        "(A stone in the glitter seam, with lightning carved down it.)",
        "('In the third movie, the shark flew so high it got caught in a thunderstorm. It came out crackling. The miners down here felt the rumble for a week.')"], { fight: ["Stormfin", 96] }),
      ch("The Big One", "Thunderhead Bay", ["mar_thunder", 16, 6], any("MAR_SHARD", "MAR_PARAGON"), [
        "(A stone on the cliff, carved with a shark the size of a cloud.)",
        "('In the last movie, it was the size of the storm itself. A megalodon in the sky. People still look up during thunder. Just in case.')"]),
      ch("The Final Cut", "Projection Hall", ["mar_hall", 5, 4], all("MAR_PARAGON"), [
        "(On the screen, all four Finlet movies play at once. In every one, the shark is smiling.)",
        "('It was never a monster,' the stone says. 'It was just big. There's a difference.')"]),
    ] });

  myth({ id: "lastlight", echo: "Lastlight", line: "Lastlight", kind: "Sovereign", realm: "The Midnight Marquee", title: "The Final Survivor", color: "#f2e2a0", sigil: "lastlight", trialHelp: 4,
    blurb: "The Sovereign of the last one standing when the credits roll.",
    move: { id: "myth_finalsurvivor", name: "Final Survivor", type: "Radiant", power: 110, cat: "spec" },
    chapters: [
      ch("The Last One Standing", "the Lobby", ["mar_lobby", 10, 10], all("MAR_STUB_1"), [
        "(A stone under the lobby's popcorn machine. A flashlight carved on it, still on.)",
        "('In every scary movie, someone makes it to the end. Bruised. Scared. Flashlight still on. That light is Lastlight.')"]),
      ch("Camp Blackwater", "Camp Blackwater", ["mar_camp", 10, 10], all("MAR_STUB_2"), [
        "(A stone by the campfire ring. Carved: a counselor holding a lantern up at the dark trees.)",
        "('It doesn't fight the monster. It stays. It holds the light so the others can find their way out.')"]),
      ch("Lights in the Dark Room", "the Cutting Room Floor: the Montage Hall", ["mar_cr2", 4, 2], any("MAR_STUB_3", "MAR_CR_ON"), [
        "(In the Montage Hall, among the scraps, a stone with a single unbroken frame: a flashlight beam cutting across a dark room.)",
        "('Even on the cutting room floor, the last light doesn't get cut,' the stone says. 'Somebody has to make it to the credits.')"]),
      ch("Hold the Light", "Static Video & the Old Well", ["mar_static", 10, 10], any("MAR_STUB_4", "MAR_SHARD"), [
        "(A stone by the well, with a lantern on it that won't go out.)",
        "('Lastlight's Trial is a long night. Hold on. Heal when you need to. The light doesn't win by fighting hardest. It wins by still being there.')"]),
      ch("Roll Credits", "The Tower Roof", ["mar_roof", 5, 5], all("PACT_LASTLIGHT"), [
        "(On the tower roof, the stone's flashlight beam points straight up, into the clouds, like a spotlight at a premiere.)",
        "('Everyone made it,' the stone reads. 'That's the best ending.')"]),
    ] });

  myth({ id: "bogeyreign", echo: "Bogeyreign", line: "Bogeyreign", kind: "Sovereign", realm: "The Midnight Marquee", title: "Under the Bed", color: "#4a2a5a", sigil: "bogeyreign", trialHelp: 4,
    blurb: "The Sovereign of every monster under every bed, who learned the other kind of ending.",
    move: { id: "myth_underthebed", name: "Under the Bed", type: "Fright", power: 110, cat: "phys" },
    chapters: [
      ch("Every Child Knows", "Dreamlane Suburbs", ["mar_dreamlane", 10, 10], all("MAR_STUB_1"), [
        "(A stone under a hedge, carved with a bed and two eyes underneath it.)",
        "('Where does the Boogeyman live? Under the bed. Every child knows that. What they don't know is: it's scared of them too.')"]),
      ch("The Many Masks", "the Costume Closet", ["mar_costume", 4, 4], all("MAR_STUB_2"), [
        "(A stone in the costume closet, hung with tiny masks. A wolf. A clown. A shadow. A doll.)",
        "('It wears a mask for every fear. Take them all off and there's nothing underneath. Just the dark, wanting to be let in from the cold.')"]),
      ch("What It Whispered", "The Cutting Room Floor: Snip's Nest", ["mar_cr3", 4, 4], any("MAR_STUB_4", "MAR_CR_ON"), [
        "(Beside the nest of endings, a stone with a long many-masked shadow, leaning in to whisper.)",
        "('Cut. Cut. Finish the reel. It whispered that to a sad old man for years. It thought scaring him was its job. It thought that was all it was.')"]),
      ch("Lantern Off", "The Big House", ["mar_bighouse", 5, 4], any("MAR_SHARD", "MAR_BOGEY_TIP"), [
        "(Under the big bed, a stone. You have to lie flat on the floor to read it.)",
        "('Bogeyreign's Trial comes at midnight, with your lantern off. It will show you every mask. Don't scream. Say hello.')"]),
      ch("The Monster Rests", "Dollhouse Manor", ["mar_manor", 5, 5], all("PACT_BOGEYREIGN"), [
        "(In the dollhouse nursery, a stone with a monster tucked into bed. Somebody has drawn a night-light next to it.)",
        "('The other kind of ending,' it reads. 'The kind where the monster rests.')"]),
    ] });

  // ======================================================================
  //  QUILLION, the Origin
  // ======================================================================
  const PACTS = ["SAK_PACT_SHOUKAI", "SAK_PACT_MAOURYN", "CAP_PACT_AEGISOR", "CAP_PACT_MALEFAX", "TOO_PACT_INKARA", "TOO_PACT_ERAZOR", "PAN_PACT_SOLARCHON", "PAN_PACT_NYXARION", "RES_PACT_R", "RES_PACT_N", "HOL_PACT_SANGUINAR", "HOL_PACT_CTHALOTH", "PACT_LASTLIGHT", "PACT_BOGEYREIGN"];
  const shards = () => ["SAK_SHARD", "CAP_SHARD", "TOO_SHARD", "PAN_SHARD", "RES_SHARD", "HOL_SHARD", "MAR_SHARD"].filter((k) => f(k)).length;
  myth({ id: "quillion", echo: "Quillion", line: "Quillion", kind: "Origin", realm: "All Realms", title: "The First Word", color: "#fff6d8", sigil: "quillion", trialHelp: 4,
    blurb: "The Origin, who wrote the first word, and then the second, and then all of us.",
    move: { id: "myth_firstword", name: "First Word", type: "Mind", power: 120, cat: "spec" },
    chapters: [
      ch("Before the First Page", "the Library-Lab", ["lab", 5, 5], all("SAK_SHARD"), [
        "(On the Professor's shelf, a stone you thought was a bookend. A quill is carved on it, and nothing else. A blank page.)",
        "PROFESSOR: That? Wren found it as a boy, up on the hill. He says it was warm. It still is, a little.",
        "('Before anything, there was a blank page. And a quill. The quill wrote one word, and the word was HELLO.')"]),
      ch("Seven Inks", "Prologue Village", ["village", 12, 12], () => shards() >= 4, [
        "(A stone by the village well, with seven colored drops carved around a quill.)",
        "('From the first word came seven inks. Cherry. Comic. Cartoon. Myth. Pixel. Fog. Film. Each ink became a Realm. Each Realm wrote its own stories.')",
        "('And the quill kept one drop of each, to remember.')"], { lock: "Bring back four Taleshards." }),
      ch("The Sealed Story", "the Lobby of the Marquee", ["mar_lobby", 14, 6], all("MAR_ARRIVED"), [
        "(Under the marquee lights, a stone with a padlock carved over a quill.)",
        "('Some stories were too scary to finish. The quill sealed them away in a seventh Realm, behind a red light. Not to hide them. To give them time.')",
        "('Every story can be finished. Even the scary ones. They just need the right reader.')"]),
      ch("The Margin", "the Top Page of the Grand Anthology", ["ant_top", 6, 5], () => PACTS.every((k) => f(k)), [
        "(At the Top Page, a stone with fourteen marks around its edge. One for each Sovereign. All of them lit.)",
        "('Fourteen Sovereigns. Two for every Realm. The light and the dark, the bell and the silence. When all fourteen stand together, the quill wakes up to see who's been reading.')"], { lock: "Make Pacts with all fourteen Sovereigns." }),
      ch("The Reader", "the Library-Lab", ["lab", 9, 5], all("QUILLION_JOINED"), [
        "(The quill stone on the Professor's shelf has a new carving. A child, holding a book, reading.)",
        "GRANDPA: There it is. I always wondered what the last line said.",
        "('The first word was HELLO,' it reads. 'The last word is yours.')"]),
    ] });

  // ======================================================================
  //  WIRING (after every Realm file and every myth is in)
  // ======================================================================
  TB.DEEP.installAll();
  TB.MYTH.install();
  TB.DEEP.hookJournal();
})();

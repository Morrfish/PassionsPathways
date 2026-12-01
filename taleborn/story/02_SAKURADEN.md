# 02 — SAKURADEN, the Anime Realm

Realm code: **SAK**. Signature type: **Ki**. Taleshard: **Blossom Taleshard** (pink). Sovereigns: **Shoukai** and **Maouryn**. Redactor Admin: **Admin Kage**.
**Everything here is a first draft.** Follow `00_STORY_BIBLE.md` if anything disagrees.

**Voice:** big dramatic declarations, dramatic pauses ("...!"), the power of friendship, rivals who respect each other, and food. Lots of food.

---

## 0. How to read this file

### Level tiers (scaling by `SEALS`)
Chapter Master, trainer and Redactor teams use the tier that matches the player's **total** `SEALS` when the battle starts.

| Tier | `SEALS` at battle start | Wild Echo levels in Sakuraden |
|---|---|---|
| **Early** | 0 to 5 | Lv 5 to 18 |
| **Mid** | 6 to 11 | Lv 24 to 36 |
| **Late** | 12 to 24 | Lv 40 to 52 |

When a tier pushes a species past its level-based Ascension, the team uses the next stage (already written into the tables below).

### Sakuraden's Seals
| Seal | Chapter Master | Flag | Unlocks |
|---|---|---|---|
| **Fist Seal** | Sensei Hayate (Ki) | `SAK_SEAL_1` | Travel move **Cut** (bamboo thickets). Opens the Kagemori Forest path |
| **Gear Seal** | Captain Rin (Metal) | `SAK_SEAL_2` | Travel move **Surf** (Sakuraden's rivers and Shiokaze Bay). Opens the Margin roads to the two neighboring Realms |
| **Star Seal** | Mira Starlight (Radiant) | `SAK_SEAL_3` | Travel move **Light** (the Moonless Tunnel). Opens Yuugure Shrine Town |
| **Blade Seal** | Kuro the Ronin (Spirit) | `SAK_SEAL_4` | Travel move **Climb** (Final Arc Peak cliffs). Opens the Sovereign Trials |

*(Travel-move rule (bible, Section 3): the first Seal that teaches a move unlocks it everywhere. If another Realm already unlocked this Seal's move, the Seal gives 500 coins instead; the Seal still counts.)*

---

## 1. Realm overview

Sakuraden is a land where every day feels like episode one of a brand-new series. Cherry petals never stop falling. Bells ring at sunset. Someone, somewhere, is always shouting the name of their attack.

It grew from the stories of trainees who never give up, ninjas in moonlit forests, giant robots, magical idols, and wandering swordsmen. Its people believe a promise between friends is the strongest power there is. They also believe in second helpings.

### The map
| Place | Kind | What's there |
|---|---|---|
| **Rift Gate Torii** | Margin link | A red gate of floating petals where the Margin opens. Arrival point, at the top of the Torii Path. Gate Keeper Ryo rests your Echoes here |
| **Torii Path** | Arrival route | A winding stone path of lanterns and tall grass from the Rift Gate down to Petalfall. Wild Echoes and four Challenger Echoweavers (see Section 14) |
| **Petalfall Village** | Town | Ten buildings you can enter: Hayate's **Ippo Dojo**, Ramen Daisuke, Healing Inn, Ink Shop, Hanagasa Tailors, Grandma Fumiko's house, the Twelve Stones shrine, Old Man Genji's house, Haru and Natsu's house, Isamu's farmhouse. The Wishing Well in the plaza. The Rice Paddies to the east |
| **Blossom Road** | Route 1 | Cherry fields, rice paddies, stone lanterns |
| **Kagemori Forest** | Route / dungeon | Bamboo ninja forest. Hidden camp of the **Kagemori Ninja Academy** |
| **Kizuna City** | Big town | Neon tower blocks, **the Neon Hangar** (Rin's base), noodle stalls, arcades, the monorail |
| **Starfall Academy** | Landmark in Kizuna City | A high school with the famous **school rooftop**, Mira's stage |
| **Shiokaze Harbor** | Town | A pirate-flag fishing port on Shiokaze Bay. Ottskip line |
| **Moonless Tunnel** | Cave | Dark tunnel (needs Light) between Kizuna City and Yuugure |
| **Yuugure Shrine Town** | Town | Lantern-lit shrine town. **The Spirit Gate** (Kuro's home ground) |
| **Hinode Castle** | Landmark | Shogun Akari's castle on the hill |
| **Ichiban Steps** | Landmark | A mountain path of a thousand steps. The "Limit Break" chapter |
| **Final Arc Peak** | Dungeon | The tallest mountain. The **Sakura Spire** at its top holds the Blossom Taleshard. Admin Kage's hideout, the **Blank Pagoda**, is built into the cliff below it |

**Route order (suggested):** Rift Gate Torii → Torii Path → Petalfall (+ Rice Paddies) → Blossom Road → Kagemori Forest → Kizuna City (+ Starfall Academy) → Shiokaze Harbor → Moonless Tunnel → Yuugure → Hinode Castle → Ichiban Steps → Final Arc Peak.

### Wild Echoes
| Area | Echoes |
|---|---|
| Torii Path | Fledgedge, Mewlet, Tobikko, Tsugibun, Kunikit (rare) (Lv 3 to 6) |
| Petalfall Rice Paddies | Ottskip, Tsugibun, Kabebit, Mewlet (Lv 4 to 7) |
| Blossom Road | Fledgedge, Mewlet, Ottskip (by the rice paddies), Spinoose, Kizutachi (rare), Kunikit (rare) (Lv 5 to 8) |
| Kagemori Forest | Kunikit, Fledgedge, Nightpip (at night, a visitor from Capeworth) |
| Kizuna City outskirts | Mechakko, Tinkerbeetle |
| Shiokaze Bay (Surf) | Ottskip, Buccotter, Spongelet |
| Moonless Tunnel | Fledgedge, Kunikit, Gleipup (lost from Pantheos, shivering) |
| Yuugure fields | Mewlet (night), Duatpup (dusk), Ravenin (rare) |
| Final Arc Peak | Shinobix, Ravenin, Pilodyne, Buccotter (Mid/Late tiers only) |

**Rival's Respect Echoes** (marked with a little red headband on the map): Fledgedge, Kunikit, Mechakko and Buccotter sometimes refuse Ink. See SAK-M02.

---

## 2. Arrival

### SAK-M01: "Episode One!"
**Type:** Main
**Where:** Rift Gate Torii (top of the Torii Path) → walk the Torii Path → Petalfall Village   **Trigger:** first time the player steps through the Rift Gate into Sakuraden   **Needs:** none
**Reward:** Sakura Ink x5, Rice Ball x3, Town Map page. Sets `SAK_ARRIVED` (on the Torii Path) and `SAK_RAMEN` (the first bowl in Petalfall).

*(Realm layout rule, 2026-11-29: the Rift Gate leaves the player OUTSIDE town. Hayate meets the player under the torii, warns them about the Challengers on the path, and leaps away. The player walks the whole Torii Path, past wild Echoes and Challenger Echoweavers, to reach Petalfall. The ramen scene plays on arrival in Petalfall, with Hayate already sitting outside Ramen Daisuke.)*

> *(Pink light. Petals swirl. The player tumbles out under a giant red torii gate. Somewhere, a gong rings by itself.)*
> *(A title card slams onto the screen: "SAKURADEN — EPISODE 1: THE JOURNEY BEGINS!")*
> **{PLAYER} chooses:**
> - "Did... a title card just appear?" → *(A second card: "YES.")*
> - "Cool!" → *(The card sparkles, pleased.)*

**If `FIRST_REALM` = Sakuraden:**
> *({STARTER} jumps out of the Lorebook and sniffs the air. Its eyes go wide.)*
> **{STARTER}:** *(happy chatter)*
> *({STARTER} sprints in a circle. It knows this place. It's home.)*
> **???:** "Ohhh? A new face, arriving with the petals?"
> *(An old man in a white gi lands from a tree. He does not use the stairs. He never uses the stairs.)*
> **HAYATE:** "I am Hayate, sensei of the Ippo Dojo."
> **HAYATE:** "And that... is a Sakuraden Echo. It has come home with a partner!"
> **HAYATE:** "Hm! You have the eyes of a beginner. Good. Beginners grow the fastest!"

**If `FIRST_REALM` is another Realm:**
> **???:** "Ohhh? A traveler, arriving with the petals?"
> *(An old man in a white gi lands from a tree.)*
> **HAYATE:** "I am Hayate, sensei of the Ippo Dojo."
> **HAYATE:** "You've walked other Realms already. I can tell. You stand like someone who's been tested."
> **HAYATE (if `SHARDS` ≥ 1):** "And I hear you've taken back a Taleshard from the Redactors. Hmph! Impressive!"

**Both versions continue:**
> **HAYATE:** "Welcome to Sakuraden, where every day is a new episode."
> **HAYATE:** "Here, we have three rules. One: never give up."
> **HAYATE:** "Two: a rival is just a friend who pushes you."
> **HAYATE:** "Three... never, EVER skip lunch."
> *(His stomach growls like a thunderstorm.)*
> **HAYATE:** "...Which is now. Petalfall Village is at the bottom of the Torii Path. Ramen Daisuke's broth waits for no one!"
> **HAYATE:** "But be warned! Challenger Echoweavers train on this path. In Sakuraden, when two Echoweavers lock eyes, they battle!"
> **HAYATE:** "Walk the road. Fight well. I'll save you a seat. Maybe. I'm very hungry."
> *(Hayate leaps into the treetops and is gone. He still did not use the stairs.)*
> **GATE KEEPER RYO:** "Welcome to Sakuraden! Mind the petals. They're slippery. If your Echoes get tired, come talk to me." *(Ryo rests the party at the gate shrine any time.)*
> *(The player walks the Torii Path. At the bottom: Petalfall Village. Ramen steam rises from every chimney. Hayate is already sitting outside Ramen Daisuke. Of course he is.)*
> **DAISUKE:** "Sensei! The usual? Extra egg, extra noodles, extra EXTRA?"
> **HAYATE:** "And one for the newcomer, {PLAYER}. On me. You walked the whole Torii Path. You earned it."
> **DAISUKE:** "A first bowl in Sakuraden! That's a big moment! Eat it with your whole heart!"
> *(A bowl the size of a bathtub lands in front of the player.)*
> **{PLAYER} chooses:**
> - "I'll finish it!" → **DAISUKE:** "THAT'S THE SPIRIT!" *(Bond +1 with {STARTER}, who helps.)*
> - "This is... a lot of noodles." → **DAISUKE:** "Share with your partner! Food tastes better with friends!"
> **HAYATE:** "Now. You should know: Sakuraden has a problem."
> **HAYATE:** "Yesterday, on Blossom Road, the cherry trees... went white. Blank. Like unfinished drawings."
> **HAYATE:** "Grey-hooded people were seen there. With a ninja leading them."
> **HAYATE (if `SHARDS` ≥ 1):** "The same Redactors you've fought before, I think."
> **HAYATE:** "Rest at the inn. Visit my dojo when you're ready. But know this: a Fist Seal is not handed out with the noodles!"
> **HAYATE:** "Petalfall is full of people who need a hand, and full of people who want a battle. Meet them all!"

**Result:** gets Sakura Ink x5, Rice Ball x3. The Healing Inn, Ink Shop and Ippo Dojo are open. Blossom Road is marked on the map.

---

## 3. Main missions: the Redactor plot

### SAK-M02: "Blank Blossoms" (and the Rival's Respect tutorial)
**Type:** Main
**Where:** Blossom Road   **Trigger:** enter Blossom Road after SAK-M01   **Needs:** `SAK_ARRIVED`
**Reward:** Sakura Ink x3, Headband (key item: shows which Echoes need Rival's Respect). Sets `SAK_KAGE_MET`.

> *(Halfway down Blossom Road, a row of cherry trees has turned bone-white, like pencil sketches. Petals fall and vanish.)*
> *(A boy in a dojo uniform stands in front of them, fists clenched. This is TARO, Hayate's only student.)*
> **TARO:** "Hey! You're the new Echoweaver! Sensei told me about you!"
> **TARO:** "I'm Taro! Future greatest martial artist in all of Sakuraden!"
> **TARO:** "...Currently the only student at the dojo. Long story. Look at these trees!"
> **TARO:** "Grandma Fumiko planted them. Now they're blank. Like nobody ever drew them."
> *(Two Redactor Grunts pop out from behind the blank trees with giant Eraser staffs.)*
> **GRUNT A:** "Uh oh. Witnesses."
> **GRUNT B:** "Don't panic. Do the thing."
> **GRUNT A:** "Ahem. You did not see us. We are... redacted."
> **TARO:** "I can SEE you. You're right there. You're wearing grey hoodies in a pink forest."
> **GRUNT B:** "...Rude."
> **BATTLE (double, with Taro as partner):** Grunt A (Tinkerbeetle Lv 6 / 26 / 42) and Grunt B (Kunikit Lv 6 / Shinobix 26 / Kagetsune 42). Taro uses Kipkip (Lv 7 / Kiyaru 27 / Kaizenka 43).
> **GRUNT A (if you win):** "We got... erased. Metaphorically."
> **GRUNT B (if you win):** "Admin Kage's gonna be so mad."
> *(A shadow drops from the top of a blank tree. Silent landing. A ninja hood over a Redactor uniform.)*
> **KAGE:** "...Hmph."
> **KAGE:** "Two kids and their pets. Defeating my grunts. Celebrating like they won a tournament."
> **TARO:** "Who are YOU?!"
> **KAGE:** "Admin Kage. Of the Redactors."
> **KAGE:** "I'm here to cut out the most overused line in this whole Realm."
> **KAGE:** "'The power of friendship.'"
> *(Kage says it like it tastes bad.)*
> **KAGE:** "Every story here ends the same. The hero's friends cheer. The hero gets back up. The hero wins."
> **KAGE:** "It's ~~inspiring~~ predictable. The Editor agrees. So it goes."
> **{PLAYER} chooses:**
> - "Friendship isn't a cliché. It's real." → **KAGE:** "Says someone who's never been alone. ...Forget it."
> - "Who's the Editor?" → **KAGE:** "Someone who actually finishes things."
> - *(If `EDMUND_KNOWN`)* "Edmund is using you." → **KAGE:** "...Don't say his name like you know him."
> **KAGE:** "Enjoy your blossoms while they last."
> *(Smoke bomb. *POOF!* Kage is gone. Only a single grey feather of smoke remains.)*
> **TARO:** "...Okay that was SO cool and also SO evil."
> *(Ink restoration: the player uses Ink on one blank tree. Color pours back in, branch by branch. It blooms.)*
> **TARO:** "You can FIX them?! Ink brings stuff back?!"
> **TARO:** "Then let's fix all of them later. Together! That's a promise!"

**The Rival's Respect tutorial:**
> *(A wild Fledgedge hops out of the grass, holding its wooden sword like a real katana. It wears a tiny red headband.)*
> **TARO:** "Whoa, wait! See that headband? That Fledgedge has a Rival's Heart!"
> **TARO:** "Some Echoes here won't go in your Lorebook just because you throw Ink at them."
> **TARO:** "They want a real duel. One on one. No switching, no running, no excuses!"
> **TARO:** "Beat it fair and square, and it'll respect you. Then it joins you on its own!"
> **TARO:** "Defeat means friendship! That's how it works here. Try it!"
> **BATTLE (Rival's Respect duel):** wild Fledgedge (Lv 6 / 25 / 41). The Switch button is greyed out. Ink is greyed out.
> *(If the player wins: the Fledgedge bows, sheathes its wooden sword, and walks into the Lorebook by itself.)*
> **TARO:** "IT BOWED! It respects you! Ahhh, that's the best part!"
> *(If the player loses or flees: the Fledgedge points its sword at them. "Come back stronger.")*
> **TARO:** "It's not mad! It just wants a rematch. Rivals are like that."
> **TARO:** "Here. Take this headband. It helps you spot which Echoes have a Rival's Heart."

**Sage appears (first Sage scene):**
> *(Footsteps. A purple hoodie. A pen behind one ear.)*
> **SAGE:** "Plot twist! Guess who's ALSO in Sakuraden?"
> **SAGE (if `FIRST_REALM` = Sakuraden):** "Yeah, yeah, I know, I went to my own Realm first. I got bored. Came to check on you, Noodle."
> **SAGE (otherwise):** "Heard Sakuraden had the best food. Did NOT hear it had grey-hoodie ninjas."
> **SAGE (if `INTERLUDE_1_DONE` and not `INTERLUDE_2_DONE`):** "...Don't look at me like that. {RIVAL_STARTER} is fine now. I'm fine. Totally fine."
> **SAGE (if `INTERLUDE_2_DONE`):** "Hey, partner. After the whole Blank Village thing, I'm not letting you take on Admins alone."
> **SAGE:** "Who's the shouty kid?"
> **TARO:** "I'm Taro! And I'm NOT shouty!!"
> **SAGE:** "Okay, Shouty. Look, {PLAYER}, here's the deal."
> **SAGE:** "In Sakuraden, rivals battle on sight. It's like, the law. Probably."
> **TARO:** "It's not the law. ...But it SHOULD be."
> **BATTLE:** Sage — Early: {RIVAL_STARTER} Lv 9, Ottskip Lv 7. Mid: {RIVAL_STARTER} Lv 29, Buccotter Lv 27, Shinobix Lv 27. Late: {RIVAL_STARTER} Lv 45, Stretchcap Lv 43, Kagetsune Lv 43, Frameheart Lv 43.
> **SAGE (if you win):** "Ugh! Okay! Plot twist: you're kind of good."
> **SAGE (if you win):** "Don't let it go to your head. Your head's big enough. Like a rice ball."
> **SAGE (if you lose):** "HA! The rival wins the first episode! Classic!" *(Sage heals your team anyway.)*
> **SAGE:** "I'm gonna check out the ninja forest. If I find that Kage first, I'm taking the credit."
> *(Sage runs off, then runs back.)*
> **SAGE:** "...Also where's the ramen shop. I'm starving."
> **TARO:** "Petalfall! Ramen Daisuke! Tell him Taro sent you!"
> **SAGE:** "Thanks, Shouty!"
> **TARO:** "...I'm starting to like that nickname, and I hate that."

**Result:** sets `SAK_KAGE_MET`. The Rival's Respect rule is active everywhere in Sakuraden. Blank trees on Blossom Road can be restored with any Ink (they count toward SAK-S06).

---

### SAK-M03: "Ambush in Kagemori Forest"
**Type:** Main
**Where:** Kagemori Forest   **Trigger:** cut through the bamboo after the Fist Seal   **Needs:** `SAK_KAGE_MET`, `SAK_SEAL_1`
**Reward:** Smoke Pellet x3, Fine Ink x3, Kizuna City monorail pass. Sets `SAK_FOREST_DONE`.

> *(Tall bamboo. Mist. A bell somewhere. Then silence.)*
> *(Three tiny ninjas drop down in front of the player. They are about seven years old.)*
> **SUZU:** "HALT! You are trespassing in the Kagemori Ninja Academy's secret forest!"
> **MOMO:** "Super secret!"
> **KENTA:** "There's a sign at the entrance that says 'Secret Ninja Forest.' It's very secret."
> **SUZU:** "Shh! ...Wait. Are you a Redactor?"
> **{PLAYER} chooses:**
> - "Nope! I'm an Echoweaver." → **SUZU:** "Prove it! Say something a Redactor would NEVER say!"
> - "Do I look like one?" → **MOMO:** "You don't have a grey hoodie. Okay, you pass."
> **SUZU:** "Say 'friendship is the best.'"
> *({PLAYER} says it. The kids cheer.)*
> **SUZU:** "A Redactor would've choked on that! You're in!"
> **SUZU:** "Okay, we need help. Big help. Ninja-level help."
> **SUZU:** "The Redactors took over our academy's training grounds."
> **SUZU:** "They're cutting the bamboo and erasing it. And they took our teacher, Master Oboro!"
> **MOMO:** "Well. They didn't TAKE her. They erased her into a sketch. She's sitting on a log, all white."
> **KENTA:** "She's still doing a cool pose, though. Even as a sketch."
> *(The kids lead the player through a maze of bamboo. Three Redactor Grunts patrol in a triangle.)*
> **SUZU:** "Ninja rule one: sneak. Stay out of their sight lines!"
> *(Stealth section: walk through the forest while grunts patrol. If spotted, battle.)*
> **GRUNT (spotting you):** "Hey! Someone's in the bamboo! ...Or it's the wind. Is it the wind?"
> **BATTLE:** Grunt (Kunikit Lv 9 / Shinobix 28 / Kagetsune 44, Mechakko Lv 9 / Pilodyne 28 / Frameheart 44)
> **GRUNT (if you win):** "I'm gonna go stand in a different, less windy part of the forest."
> *(At the center: a clearing of blank bamboo. A sketched old woman sits on a log, mid-pose, holding a teacup.)*
> *(A big Redactor named Foreman Dull guards a crate of Blackout Ink barrels.)*
> **DULL:** "Ugh. Kids. In MY clearing. Where I'm working. On my break."
> **DULL:** "Admin Kage says this is the last batch. Then the Blackout Ink goes to the city."
> **SUZU:** "The city? Kizuna City? What are you gonna do there?!"
> **DULL:** "Hmph. Turn off the lights. All of 'em. Forever. That's all I know. I'm just the forklift guy."
> **BATTLE:** Foreman Dull (Tinkerbeetle Lv 11 / Rivetle 30 / Rivetle 46, Nightpip Lv 11 / Gadgebat 30 / Vigilbat 46, Kunikit Lv 12 / Shinobix 31 / Kagetsune 47)
> **DULL (if you win):** "Fine. FINE. I'm taking the rest of the day off."
> **DULL:** "...Don't tell Kage. Kage doesn't take days off. Kage doesn't take anything off. Even the hood."
> *(Dull flees. The player uses Ink on Master Oboro. Color returns from her feet up.)*
> **OBORO:** "...and THAT is why you never turn your back on a teapot. Hm?"
> **OBORO:** "Oh. I've been a sketch. How embarrassing. My hair was not done."
> **SUZU, MOMO, KENTA:** "MASTER OBORO!!" *(group hug)*
> **OBORO:** "My little shadows. And who is this? An Echoweaver with good timing."
> **OBORO:** "Thank you, child. A ninja never forgets a debt. Neither does a grandma."
> **OBORO:** "That hooded Admin. Kage. I know those footsteps."
> **OBORO:** "Kage trained here once. Years ago. The quietest student I ever had."
> **OBORO:** "Always practicing alone. Always the first to arrive, the last to leave."
> **OBORO:** "Nobody ever partnered with Kage for drills. I should have noticed. I didn't."
> **OBORO:** "If you meet Kage again... remember. Shadows are lonely because people forget to look at them."
> **OBORO:** "Now. The Blackout Ink is headed to Kizuna City. Take the monorail. Hurry!"
> *(If the player has a Kagetsune: Oboro squints.)* **OBORO:** "Hm! That Kagetsune is ready to learn a secret technique. Come see me later." *(Starts SAK-E02.)*

**Result:** sets `SAK_FOREST_DONE`. Kagemori Ninja Academy camp opens (NPCs, the Clone Dance tutor). Kizuna City opens by monorail.

---

### SAK-M04: "Lights Out in Kizuna City"
**Type:** Main
**Where:** Kizuna City, the Neon Hangar   **Trigger:** arrive in Kizuna City after SAK-M03   **Needs:** `SAK_FOREST_DONE`
**Reward:** Gilded Ink x2, Power Cell (sell item). Sets `SAK_CITY_SAVED`. Opens Rin's challenge.

> *(Kizuna City at night. Neon signs flicker... then die, one by one. Blackness spreads across the skyline.)*
> *(Citizens freeze in the street, holding noodles in the dark.)*
> **CITIZEN:** "My noodle stall's sign went out! How will people find my noodles?!"
> **CITIZEN 2:** "By SMELL, Hiroshi! Like always!"
> *(A searchlight. A girl in a mecha plugsuit runs up with a helmet under one arm. This is CAPTAIN RIN.)*
> **RIN:** "You! With the Lorebook! Are you an Echoweaver?"
> **RIN:** "Captain Rin, Neon Hangar Squad. I need a hand. Possibly two hands."
> **RIN:** "Someone poured Blackout Ink into the city's power lines. Every light is going dark."
> **RIN:** "If the Neon Hangar's reactor goes dark too, every mech in the city shuts down. Including mine."
> **RIN:** "And then the city's just... a black page. No lights. No story."
> **{PLAYER} chooses:**
> - "Let's go!" → **RIN:** "Good answer! Pilots don't wait for the briefing to end!"
> - "What's the plan?" → **RIN:** "Get to the reactor. Stop the ink. Try not to explode. In that order."
> *(The Neon Hangar: a huge garage with giant robots asleep in rows. Redactors are pouring black ink into glowing cables.)*
> **GRUNT:** "Lights out, lights out, everybody's lights out~"
> **GRUNT 2:** "Stop singing. It's creepy."
> **GRUNT:** "It's a work song! It helps morale!"
> **BATTLE:** Grunt (Mechakko Lv 12 / Pilodyne 30 / Frameheart 46, Duckat Lv 12 / Penniquack 30 / Penniquack 46)
> **BATTLE:** Grunt 2 (Nightpip Lv 13 / Gadgebat 31 / Vigilbat 47, Fledgedge Lv 13 / Ravenin 31 / Kurozan 47)
> **GRUNT 2 (if you win):** "Okay. You can sing now. I need cheering up."
> *(The reactor room. Rin's partner, a Frameheart named BOLT, sits slumped, its heart-reactor flickering.)*
> **RIN:** "Bolt! Hang on, buddy!"
> **RIN:** "The ink's in the reactor. I can't stop it from the controls. Someone has to pull the plug by hand."
> **RIN:** "That's three valves, timed. Run, turn, run, turn. Ready?"
> *(Timed puzzle: turn 3 valves before the ink meter fills. If it fills, the player restarts the room with no penalty.)*
> *(The last valve slams shut. The reactor coughs out a cloud of black ink... then hums. Light floods back across the city.)*
> **RIN:** "YES! Bolt! You okay?"
> **BOLT:** *(beep-beep-whirr)*
> **RIN:** "He says thanks. He also says you have cool shoes."
> *(Applause from the doorway. Slow clapping. Kage, leaning on the frame.)*
> **KAGE:** "Turning valves. Saving the lights. Getting thanked by a robot."
> **KAGE:** "You people really can't stop being main characters, can you."
> **RIN:** "You're the one who poured ink in my city?!"
> **KAGE:** "Not me. My grunts. I just had the idea. I'm management."
> **KAGE:** "Doesn't matter. The city was a distraction. You were all looking at the lights."
> **KAGE:** "Nobody was watching the academy rooftop."
> *(Smoke bomb. *POOF!*)*
> **RIN:** "The rooftop? At Starfall Academy? What's up there except lunch tables and a view?"
> **RIN:** "...And Mira's concert stage. And the old bell. The one that rings when a Sovereign wakes."
> **RIN:** "Okay, that might be a big deal."
> **RIN:** "Come back to the Hangar when you want a real battle, Echoweaver. I owe you one. Then I owe you a fight."

**Result:** sets `SAK_CITY_SAVED`. Kizuna City lights return (night palette now neon). Rin's Chapter Master battle opens. Starfall Academy's rooftop is locked until `SAK_SEAL_2` (the principal says it's "closed for safety, and also for a test").

---

### SAK-M05: "Showdown on the School Rooftop"
**Type:** Main
**Where:** Starfall Academy rooftop   **Trigger:** go to the rooftop door   **Needs:** `SAK_CITY_SAVED`, `SAK_SEAL_2`
**Reward:** Rooftop Key (shortcut), Sakura Ink x5, Bento Box x2. Sets `SAK_KAGE_1_BEATEN`.

> *(Starfall Academy. A bell rings for the end of school. Students pour out the front gate.)*
> **STUDENT:** "Did you hear? There's a ninja on the roof! An actual ninja!"
> **STUDENT 2:** "The rooftop is so dramatic. Everything important happens up there."
> *(The stairwell. Sage is already sitting on the top step, eating a melon bun.)*
> **SAGE:** "Took you long enough. Plot twist: I got here first."
> **SAGE:** "Also plot twist: there are, like, eight Redactors up there. I counted."
> **SAGE:** "...I'm not scared. I was just waiting. For backup. For YOU. Because you'd be sad if you missed it."
> **SAGE (if `INTERLUDE_1_DONE` and not `INTERLUDE_2_DONE`):** "Last time I faced an Admin alone, it... didn't go great. So. Yeah. Waiting."
> **SAGE (if `INTERLUDE_2_DONE`):** "We beat the Editor together. We can beat a ninja. Let's go, partner."
> **{PLAYER} chooses:**
> - "Together, then." → **SAGE:** "Together! ...That was super cheesy. Kage would hate it. Let's do it louder."
> - "You were scared." → **SAGE:** "I was STRATEGICALLY WAITING. There's a difference. Shut up. Come on."
> *(The rooftop. A chain-link fence. Pink sky. Wind. A tall bronze bell hangs from a frame, covered in Blackout Ink.)*
> *(Two Redactor Grunts block the way.)*
> **GRUNT:** "Admin Kage said nobody gets on the roof!"
> **SAGE:** "We're already on the roof."
> **GRUNT:** "...Admin Kage said nobody gets FURTHER on the roof."
> **BATTLE (double, with Sage):** two Grunts (Kunikit Lv 14 / Shinobix 32 / Kagetsune 48, Mechakko Lv 14 / Pilodyne 32 / Frameheart 48, Fledgedge Lv 14 / Ravenin 32 / Kurozan 48, Nightpip Lv 14 / Gadgebat 32 / Vigilbat 48). Sage uses {RIVAL_STARTER} (Lv 15 / 33 / 49) and Ottskip line (Lv 14 / Buccotter 32 / Stretchcap 48).
> **GRUNT (if you win):** "Everyone's teaming up! That's cheating! ...Wait, is it?"
> *(Kage stands on top of the bell frame, arms crossed, hood fluttering.)*
> **KAGE:** "Of course you came together."
> **KAGE:** "One shows up first, pretends not to be scared. The other arrives late and says 'together.'"
> **KAGE:** "I've read this scene a thousand times."
> **SAGE:** "Then you know how it ends! We win!"
> **KAGE:** "Do you know what this bell is?"
> **KAGE:** "The Sovereign Bell. It rings when Shoukai and Maouryn wake to protect the Blossom Taleshard."
> **KAGE:** "It's covered in Blackout Ink now. It can't ring."
> **KAGE:** "So when I walk into the Sakura Spire tonight and take the Taleshard... nobody gets warned. Nobody comes."
> **KAGE:** "No heroes. No friends. Just me. Like always."
> *(A pause.)*
> **KAGE:** "...Forget I said that last part."
> **{PLAYER} chooses:**
> - "Like always?" → **KAGE:** "I said FORGET IT."
> - "You don't have to be alone." → **KAGE:** "That's exactly what someone who's never been alone would say!"
> **KAGE:** "Enough. You want to stop me? Then beat me. One on one."
> **KAGE:** "No partner. No cheering section. Just you."
> **SAGE:** "Hey, I'm right—"
> **KAGE:** "ONE. ON. ONE."
> **SAGE:** "...Fine. {PLAYER}, I'll be over here. Cheering. Silently. Very loudly silently."
> **BATTLE:** Admin Kage — Early: Kunikit Lv 15, Nightpip Lv 15, Shinobix Lv 17. Mid: Gadgebat Lv 33, Ravenin Lv 33, Kagetsune Lv 35. Late: Vigilbat Lv 49, Kurozan Lv 49, Hakuretsu Lv 51.
> *(Mid-battle, when the player's last Echo is low: Sage shouts anyway.)* **SAGE:** "C'MON, {LEAD}! YOU GOT THIS!" *({LEAD} glows. Its Attack rises one stage. This is scripted once.)*
> **KAGE (seeing it):** "...Unbelievable. Even the stat boost is friendship."
> **KAGE (if you win):** "...!"
> **KAGE:** "How. I trained alone for years. Every day. Nobody helped me."
> **KAGE:** "And you win because some kid in a hoodie yelled at you?"
> **SAGE:** "I'm not 'some kid,' I'm their RIVAL. It's a whole thing."
> **KAGE:** "...Rival."
> *(Kage looks at Sage, then at the player, for a long second.)*
> **KAGE:** "It doesn't matter. The bell is still silent. And the Spire is still open."
> *(Smoke bomb. *POOF!* Kage leaps off the roof onto a passing monorail.)*
> **KAGE (if you lose):** "Predictable. Go home." *(The player blacks out and wakes in the Kizuna City inn. Sage: "I'm not saying I carried you here. I'm just saying my arms are tired.")*
> *(After the win, the player uses Ink on the bell. The black drips away.)*
> *(DONNNNG. The bell rings across all of Sakuraden. Far away, on Final Arc Peak, two lights open their eyes.)*
> **SAGE:** "...Okay. That gave me goosebumps. That gave me goosebumps on my goosebumps."
> **SAGE:** "Final Arc Peak. Tonight. Kage's going for the Taleshard."
> **SAGE:** "I'll go check the bottom of the mountain. You get your Seals. You'll need them."
> **SAGE:** "And {PLAYER}? ...Good battle. Rival."
> *(Sage fist-bumps the player and runs downstairs.)*
> *(Mira Starlight climbs out of a stage trapdoor, holding a microphone.)*
> **MIRA:** "Is it safe? Is the ninja gone? Was that the Sovereign Bell? Did I miss everything?!"
> **MIRA:** "I'm Mira Starlight! This is my stage! You saved my stage! Come to my concert later! Also battle me!"

**Result:** sets `SAK_KAGE_1_BEATEN`. Mira's challenge opens. The Final Arc Peak gate opens once `SAK_SEAL_3` is held (the climbing guard says, "The path is steep. Three Seals, minimum. Mountain rule.").

---

### SAK-M06: "The Final Arc" (the Blank Pagoda and the Blossom Taleshard)
**Type:** Main
**Where:** Final Arc Peak → the Blank Pagoda → the Sakura Spire   **Trigger:** go up Final Arc Peak   **Needs:** `SAK_KAGE_1_BEATEN`, `SAK_SEAL_3`
**Reward:** the **Blossom Taleshard** returns; the player gets a **Blossom Taleshard Echo** (holdable copy), Master Ink x1, Kage's Hood Scrap (key item). Sets `SAK_SHARD`, `SHARDS` +1, `SAK_KAGE_DONE`.

**Part 1: The climb**
> *(Night. Final Arc Peak. Snow mixed with cherry petals. Lanterns along the trail have all been blanked white.)*
> *(Sage is at the trailhead, sitting on a rock, holding two rice balls.)*
> **SAGE:** "Brought you one. Climbing on an empty stomach is a rookie mistake."
> **SAGE:** "I scouted ahead. There's a pagoda built into the cliff. Totally blank. Like a giant sketch."
> **SAGE:** "Kage's in there. And a LOT of grunts. I'll hold the bottom floor. You go up."
> **{PLAYER} chooses:**
> - "Are you sure?" → **SAGE:** "Someone has to keep them from following you. And I'm the cool rival. It's my job."
> - "Don't do anything dumb." → **SAGE:** "Plot twist: I ALWAYS do something dumb. It always works out."

**Part 2: The Blank Pagoda**
> *(The pagoda is five floors, all white, with black-bar doors. Each floor has a Redactor "Editor's Note" stuck on the wall.)*
> *(Floor 1 note: "Rule 1: No training montages.")*
> *(Floor 2 note: "Rule 2: No last-second comebacks.")*
> *(Floor 3 note: "Rule 3: No friends showing up to help.")*
> *(Floor 4 note: "Rule 4: No talking it out.")*
> *(Floor 5 note, crossed out and rewritten many times: "Rule 5: No ~~rivals~~ ~~partners~~ ~~anyone~~.")*
> **BATTLE (Floor 1):** Grunt Pip (Mechakko Lv 15 / Pilodyne 33 / Frameheart 49, Tinkerbeetle Lv 15 / Rivetle 33 / Rivetle 49)
> **PIP:** "Rule one! No training montages! ...Which is why I'm so out of shape."
> **BATTLE (Floor 2):** Grunt Mott (Kunikit Lv 16 / Shinobix 34 / Kagetsune 50, Nightpip Lv 16 / Gadgebat 34 / Vigilbat 50)
> **MOTT (if you win at low HP):** "That was a last-second comeback! That's against RULE TWO!"
> **BATTLE (Floor 3):** Grunt Twins Ana and Bo (double: Fledgedge Lv 16 / Ravenin 34 / Kurozan 50, Duckat Lv 16 / Penniquack 34 / Penniquack 50)
> **ANA:** "We're twins, so it's not 'friends helping.' It's family."
> **BO:** "Loophole!"
> *(Floor 3, after the battle: a crash downstairs. Sage's voice, faintly.)* **SAGE:** "I'M FINE! I'M WINNING! KEEP GOING!"
> **BATTLE (Floor 4):** Foreman Dull returns (Tinkerbeetle Lv 17 / Rivetle 35 / Rivetle 51, Nightpip Lv 17 / Gadgebat 35 / Vigilbat 51, Kunikit Lv 18 / Shinobix 36 / Hakuretsu 52)
> **DULL:** "Rule four. No talking it out."
> **DULL (if you win):** "...Okay, fine, let's talk it out. I'm tired. Kage's upstairs. Kage's been weird all week."
> **DULL:** "Kage keeps looking at an old photo. Ninja academy kids. Everyone's in pairs. Except one."

**Part 3: The Sakura Spire**
> *(The top. A shrine of glass and blossoms. The Blossom Taleshard floats in the center, pink and warm.)*
> *(Kage stands before it, one hand reaching out. The bell rings again, far below.)*
> *(Two giant shapes appear in the sky: a white winged lion with a red scarf, and a horned shadow beast in a royal cape.)*
> **SHOUKAI:** *(a roar like a hero shouting an attack name)*
> **MAOURYN:** *(a deep laugh that shakes the snow off the roof)*
> **KAGE:** "Shoukai, the Protagonist. Maouryn, the Demon Lord."
> **KAGE:** "Hero and villain. Enemies for a thousand stories. And you guard the Taleshard together."
> **KAGE:** "That makes no sense. Why would they work together?"
> *(Kage lifts an Eraser staff. Blackout Ink drips from the tip.)*
> **KAGE:** "Doesn't matter. Blackout Ink. Hold them."
> *(A wave of black ink wraps both Sovereigns. They struggle, frozen half-sketched in midair.)*
> **{PLAYER}:** *(steps forward)*
> **KAGE:** "...You. Again. Alone this time?"
> **KAGE:** "Where's your rival? Downstairs, losing for you? That's what friends are for, right?"
> **{PLAYER} chooses:**
> - "Sage is fighting so I can be here." → **KAGE:** "...That's not fair. That's not FAIR."
> - "Why do you hate friendship so much?" → **KAGE:** "I don't HATE it. I just never GOT any."
> **KAGE:** "...Ugh. Fine. You want the truth? Here's the truth."
> **KAGE:** "At the academy, everyone had a partner. A rival. Someone to train with."
> **KAGE:** "I waited every day. Nobody picked me. So I trained alone. Got stronger alone."
> **KAGE:** "And then the Editor came. He said, 'If there's no friendship in stories, no one is ever left out.'"
> **KAGE:** "That sounded... fair. To me."
> **KAGE:** "Now let's finish this. If I win, the Taleshard is erased. If you win..."
> **KAGE:** "...I don't know. Nobody ever told me what happens if I lose."
> **BATTLE:** Admin Kage (final) — Early: Nightpip Lv 20, Ravenin Lv 20, Kunikit Lv 19, Shinobix Lv 21. Mid: Gadgebat Lv 37, Ravenin Lv 37, Pilodyne Lv 36, Kagetsune Lv 39. Late: Vigilbat Lv 52, Kurozan Lv 52, Titanframe Lv 51, Hakuretsu Lv 54.
> **KAGE (when down to the last Echo):** "No... not yet. Not like this. Hakuretsu—" / "Kagetsune—" / "Shinobix—" *("...Don't leave me too.")*
> **KAGE (if you win):** "...!"
> *(Kage drops to one knee. The Eraser staff clatters to the floor. The black ink around the Sovereigns cracks.)*
> **KAGE:** "I lost. Again. Even at the very top. Even alone."
> *(Footsteps on the stairs. Sage bursts in, hoodie torn, grinning, {RIVAL_STARTER} beside them.)*
> **SAGE:** "Did I miss it?! Aw, I missed it. Plot twist: I beat EVERY grunt downstairs. Ask them."
> **DULL (from downstairs):** "It's true! That kid was very annoying! In a good way!"
> **SAGE:** "...Wait. Who's that?"
> **KAGE:** "Nobody. Go away. Have your victory moment."
> **SAGE:** "You're Kage? You're like... my age?"
> **SAGE:** "You were really strong on the rooftop. Like, scary strong."
> **KAGE:** "...You think so?"
> **SAGE:** "Duh! You almost beat {PLAYER}! Nobody almost beats {PLAYER} except me!"
> **{PLAYER} chooses:**
> - "Want a rematch someday? A real one." → **KAGE:** "...A rematch. You'd... want to fight me again?"
> - "Be my rival too." → **SAGE:** "Hey! I'm the rival! ...Okay, two rivals. It's a sequel. Sequels have more rivals."
> **KAGE:** "...A rival. Someone who comes back. Someone who expects me to show up."
> *(Kage pulls the ninja hood down. Underneath: a normal kid's face, eyes red, a scrappy ponytail.)*
> **KAGE:** "I always wanted one of those."
> *(The Blackout Ink shatters. Shoukai and Maouryn land on either side of the Taleshard. Color pours back down the mountain.)*
> *(Every blank lantern on Final Arc Peak lights at once.)*
> **SHOUKAI:** *(lowers its head to the player, its red scarf flowing)*
> **MAOURYN:** *(snorts at Kage, then, oddly, nods)*
> **SAGE:** "Did the Demon Lord just... approve of the ninja?"
> **KAGE:** "...Hero and villain. Rivals for a thousand stories. Guarding the same thing."
> **KAGE:** "Oh. I get it now. Rivals aren't enemies. They're the same story from two sides."
> *(Shoukai touches the Taleshard with its nose. A small glowing copy splits off and floats to the player.)*
> **NARRATION:** The Sovereigns trust you. You received a **Blossom Taleshard Echo**!
> **NARRATION:** It is a glowing copy of the Taleshard's story. An Echo can hold it, and the real Taleshard stays home.
> *(Shoukai and Maouryn rise into the clouds. Two Crest-shaped lights flicker on the mountain, then fade. "Their Trials await... when you hold all four Seals.")*
> **KAGE:** "I'm leaving the Redactors. Probably. Maybe. The Editor's going to be... disappointed."
> **KAGE:** "He'll write me out of something. He always does that when he's upset."
> **KAGE:** "Here. Take this."
> *(Kage hands over a torn grey cloth with a black bar on it.)*
> **KAGE:** "Kage's Hood Scrap. If you ever see a Redactor with this mark... tell them Kage quit."
> **KAGE:** "And {PLAYER}? Sage? ...Rematch. Someday. Don't forget."
> **SAGE:** "Forget? I don't forget ANYTHING. Except homework. And my socks."
> *(Kage smiles for the first time. Smoke bomb. *POOF!* ...Then Kage's head pokes back through the smoke.)*
> **KAGE:** "...Which way is down? I've never left a building normally."
> **SAGE:** "STAIRS, Kage. They're called STAIRS."

**Lexa cameo (plays right after, as the player exits the Spire):**
> *(On the snowy ledge outside, a tall figure stands looking up at the clouds. Calm. Cold. A long coat.)*
> **LEXA:** "..."
> *(If the player walks closer:)*
> **LEXA:** "You're the one Sage won't stop talking about."
> **LEXA:** "Hm. The bell woke the Sovereigns. Good."
> **LEXA:** "But listen. When the bell rang, something else rang back. From above the clouds."
> *(She looks up. For one frame, a red light flickers high in the storm. Then it's gone.)*
> **LEXA:** "Don't tell Sage I was here. They'll think I'm checking on them."
> *(The player looks away for a second. When they look back, Lexa is gone. Only footprints in the snow.)*
> *(If Sage is nearby:)* **SAGE:** "Who were you talking to? ...Was that my sister?! Was she WATCHING?!"
> **SAGE:** "...Did she say anything about me?"
> **{PLAYER} chooses:**
> - "She said you did great." → **SAGE:** "...She did NOT. ...Did she? No. ...Really?" *(Sage hides a smile in their hoodie.)*
> - "She told me not to tell you." → **SAGE:** "That's SO her. Ugh. Classic Lexa."

**Result:** sets `SAK_SHARD`, `SHARDS` +1, `SAK_KAGE_DONE`. The Taleshard returns; every blank thing in Sakuraden that the player hasn't restored yet gets its color back (except the 12 Blank Trees of SAK-S06, which stay as a side quest). If `SHARDS` becomes 2, 4 or 6, the next Interlude triggers when the player returns to the Rift Gate (see `01`). Kage now appears in Kagemori Forest as a post-plot NPC (see SAK-N).

---

### SAK-M07: "The Shogun's Invitation"
**Type:** Main (short)
**Where:** Hinode Castle   **Trigger:** enter Hinode Castle with `SAK_SEAL_4`   **Needs:** `SAK_SEAL_4`
**Reward:** Shogun's Fan (key item: a Grand Anthology invitation token, see `01`), Sakura Ink x10.

> *(A red-and-gold throne room. Paper screens with painted cranes. A warrior in red-and-gold armor sits with a folding fan.)*
> **AKARI:** "So. The Echoweaver who rang the Sovereign Bell."
> **AKARI:** "I am Akari, Shogun of Hinode Castle, and the Champion of Sakuraden."
> **AKARI:** "Hayate's fists. Rin's gears. Mira's stars. Kuro's blade. You've earned all four."
> **AKARI:** "Most travelers bow when they see me. You're staring at my snacks."
> *(A tray of strawberry mochi sits by the throne.)*
> **AKARI:** "...Have one. A warrior should never battle hungry."
> **AKARI:** "You want to fight me now. I can tell. Your {LEAD} is practically vibrating."
> **AKARI:** "Not yet. I don't battle in my castle. I battle at the Grand Anthology."
> **AKARI:** "Collect every Seal in every Realm. Then come find me there."
> **AKARI:** "I'll be waiting at the second gate. Champions keep their promises."
> *(Akari snaps the fan shut. It clacks like a judge's gavel.)*
> **AKARI:** "Take this fan. Show it at the Anthology. They'll know I invited you."
> **AKARI (if `SAK_KAGE_DONE`):** "And thank you for Kage. That child needed a rival more than a punishment."
> **AKARI (if not `SAK_KAGE_DONE`):** "Kage is still on Final Arc Peak. A Champion doesn't leave her Realm in danger. Go."

**Result:** gets the Shogun's Fan. Hinode Castle stays open (NPCs, a Sakura Ink shop that sells Sakura Ink x5 for 1,500 coins).

*Built in the game 2026-11-30 (`game/js/sakuraden5.js`): SAK-M06, SAK-M07, Fumiko's legend, both Crests and both Sovereign Trials. Changes for the game: the castle road east of Yuugure needs the Blade Seal, so the Final Arc is played after Seal 4 (route Yuugure → Hinode Castle → Ichiban Steps → Final Arc Peak). The pagoda grunts and Kage use one Mid-tier team each at Lv 31 to 36 (Kage: Gadgebat, Ravenin, Pilodyne, Shinobix, Hakuretsu 36), and the Twins are one battle (no double battles yet). Master Ink and Kage's Hood Scrap are given after Kage. The game has no clock, so the montage, the Steps summit and the pagoda Trial can be done any time. Shoukai's Trial is Lv 36 with its hits softened during the 10 survival turns; Maouryn's phases are Lv 34, 36 and 38 (the Crown heals Maouryn each turn in phase 2 instead of being a second target). Pacts give Shoukai Lv 40 and Maouryn Lv 42. The Ichiban Steps Ink shop is in Hinode town; Drift Kid Kaze battles at the foot of the Steps.*

---

## 4. The Chapter Masters

### SAK-C1: Sensei Hayate, "The Last Student"
**Type:** Chapter Master
**Where:** Ippo Dojo, Petalfall Village   **Trigger:** talk to Hayate in the dojo   **Needs:** `SAK_ARRIVED`; the battle itself needs a full **Training Scroll** (four stamps) and the **Seal gauntlet** (Section 14)
**Reward:** **Fist Seal**, Move Scroll "Spirit Palm" (a Ki move), 1,200 coins (scaled). Sets `SAK_SEAL_1`.

**The problem: Taro wants to quit.**
> *(The Ippo Dojo. Huge. Empty. Fifty mats. One student, Taro, punching a sandbag.)*
> **HAYATE:** "Ah, {PLAYER}. You've come for the Fist Seal."
> **HAYATE:** "Before that, a favor. Taro has... lost his fire."
> **TARO:** "I haven't lost anything! I'm fine! I'm TRAINING!"
> *(Taro punches the sandbag. It doesn't move. Taro sniffs.)*
> **HAYATE:** "Every other student left. They went to the big city dojos. Fancier. More students."
> **HAYATE:** "Taro stayed. But yesterday he lost to a kid from Kizuna City. Badly."
> **TARO:** "...He said our dojo was a 'loser dojo.' For 'losers who lose.'"
> **TARO:** "Maybe he's right. I've lost thirty-one battles in a row."
> **HAYATE:** "Thirty-TWO. I was counting. I'm proud of every one."
> **TARO:** "Sensei! That doesn't HELP!"
> **HAYATE:** "{PLAYER}. Spar with him. Not to win. To remind him why he started."
> **BATTLE:** Taro — Early: Kipkip Lv 8. Mid: Kiyaru Lv 26. Late: Kaizenka Lv 42.
> *(The battle is scripted: when Taro's Echo drops below 10% HP, it refuses to faint. It stands up. Taro gasps.)*
> **TARO:** "It's... still standing. Why is it still standing?"
> **{PLAYER} chooses:**
> - "Because it believes in you." → **TARO:** "...!"
> - "Because you never gave up on IT." → **TARO:** "...!"
> **TARO:** "Thirty-two losses. And it stayed with me every time."
> **TARO:** "...Okay. OKAY! I'm not quitting! I'm gonna lose THIRTY-THREE TIMES IF I HAVE TO!"
> **HAYATE:** "...That's not exactly the lesson, but I'll take it!"
> *(Taro wins or loses, it doesn't matter. Taro bows to the player.)*
> **TARO:** "Thanks, {PLAYER}. When I'm the greatest, I'll say you were my first real rival!"

**The Training Scroll (sets `SAK_SCROLL`):**
> **HAYATE:** "Now. You want the Fist Seal on your first day in Sakuraden? HA! I like you. But a Seal is earned on the road, not in a doorway."
> **HAYATE:** "Take this. My Training Scroll. It has four stamps."
> **HAYATE:** "The Road Stamp: beat every Challenger on the Torii Path and Blossom Road. The Kindness Stamp: help three neighbors in Petalfall."
> **HAYATE:** "The Promise Stamp: chase the Redactors off Blossom Road, and give color back to four of Fumiko's trees. And the Spirit Stamp... you just earned it. Taro is smiling again."
> **HAYATE:** "Fill the scroll, and my challenge will be waiting. It will not be only me. Hm! You'll see."
*(The scroll shows in Menu > Journal. Talking to Hayate before it is full lists each stamp and ends: "Not yet! Go! Eat something on the way!")*

**The gauntlet (when the scroll is full):**
> **HAYATE:** "Four stamps. Every one. And look who heard about it."
> *(The dojo doors slide open. Three old students walk in, bags on their shoulders, and kneel on the mats. Taro's jaw drops.)*
> **HAYATE:** "Keiko. Daigo. Yumi. My students came home to see who would challenge for the Fist Seal. And Taro wants his turn, too."
> **HAYATE:** "Walk the mats, {PLAYER}. Beat all four. Then come to me."
*(The four stand in a line down the middle of the mats and challenge on sight. Each steps aside after losing. Teams are in Section 14.)*

**The Chapter Master battle:**
> **HAYATE:** "Now. The Fist Seal. My challenge is simple."
> **HAYATE:** "Show me your spirit! Hold nothing back! And if you fall... get up!"
> **{PLAYER} chooses:**
> - "I'm ready!" → **HAYATE:** "Then show me your spirit!"
> - "Not yet." → **HAYATE:** "A wise warrior knows when to wait. Eat something first." *(ends)*
> **BATTLE:** Sensei Hayate — Early: Shinobix Lv 18, Kizutachi Lv 18, Spinoose Lv 18, Kiyaru Lv 20. Mid: Buccotter Lv 31, Shinobix Lv 31, Scratchoose Lv 31, Kaizenka Lv 33. Late: Stretchcap Lv 47, Hakuretsu Lv 48, Himawoose Lv 48, Goldenrai Lv 50.
> **HAYATE (at his last Echo):** "This is where the music changes! GO, KIYARU!" *(or Kaizenka / Goldenrai)*
> **HAYATE (if you win):** "...!"
> **HAYATE:** "HA HA HA! Magnificent! My bones are rattling and my heart is singing!"
> **HAYATE:** "You fought like someone who knows why they fight. That's the real Ki."
> **HAYATE:** "Take the Fist Seal. With it, your Echoes can Cut the bamboo thickets."
> **HAYATE:** "And Kagemori Forest is past the bamboo. Hm! I hear the ninjas there are in trouble."
> **HAYATE (if you lose):** "Down, but not out! Get up, eat a rice ball, and come again!" *(Hayate gives a Rice Ball if the player has none.)*

**After the Seal (talk again):**
> **HAYATE:** "Taro has been training non-stop. And look! Keiko, Daigo and Yumi came home. The mats are loud again. He even signed up two new students. Twins. They are both terrible."
> **HAYATE:** "It's wonderful."
> **HAYATE (if the player has Kaizenka or Goldenrai):** "...That Echo. It stands like a Kipkip that's met its limit. Come talk to me when it's strong." *(Hints SAK-E01.)*

**Result:** gets the Fist Seal. Sets `SAK_SEAL_1`, `SEALS` +1. Cut unlocked.

---

### SAK-C2: Captain Rin, "Bolt Won't Fly"
**Type:** Chapter Master
**Where:** The Neon Hangar, Kizuna City   **Trigger:** talk to Rin after SAK-M04   **Needs:** `SAK_CITY_SAVED`
**Reward:** **Gear Seal**, a Core Drive hint, 1,600 coins (scaled). Sets `SAK_SEAL_2`.

**The problem: Rin is scared to fly again.**
> **RIN:** "Echoweaver! Welcome to the Neon Hangar. Mind the rocket boots, they're live."
> **RIN:** "I said I owe you a fight. But... first I need to tell you something embarrassing."
> **RIN:** "I haven't flown Bolt in a year."
> **RIN:** "Last year, at the Kizuna Sky Race, we crashed. Nobody got hurt. Bolt was fine. I was fine."
> **RIN:** "But every time I sit in the cockpit now, my hands shake."
> **RIN:** "A captain who can't fly. Some captain, right?"
> **{PLAYER} chooses:**
> - "Want me to ride along?" → **RIN:** "...A co-pilot? Huh. Nobody's ever offered that."
> - "Bolt misses you." → *(Bolt beeps very loudly in agreement.)* **RIN:** "...Yeah. He keeps leaving my helmet on my chair."
> **RIN:** "Okay. One lap of the city. You in the back seat. If I freeze up... talk to me. About anything."
> *(Flight scene: the player rides with Rin above neon Kizuna City. A simple dodge minigame: steer around billboards and blimps.)*
> *(Halfway through, Rin's controls shake. The music drops.)*
> **RIN:** "I— I can't— the crash, it was right here—"
> **{PLAYER} chooses:**
> - "What's your favorite food?" → **RIN:** "...Gyoza. Pan-fried. Extra crispy. ...Why are you asking me this NOW?!" *(She laughs. The shaking stops.)*
> - "Bolt's doing great. So are you." → **BOLT:** *(happy beeping)* **RIN:** "...Yeah. Yeah, we are."
> - "Tell me about the first time you flew." → **RIN:** "I was eight. I screamed the whole time. Happy screaming." *(She smiles. The shaking stops.)*
> *(Bolt soars through a hoop of fireworks. The whole city cheers from below.)*
> **RIN:** "WE'RE FLYING! BOLT, WE'RE FLYING!"
> **RIN:** "...Okay. I'm ready. Let's have that battle. Captain to Echoweaver!"

**The Chapter Master battle:**
> **RIN:** "My squad doesn't fight alone. Every bolt holds a plate. Every plate holds a frame!"
> **RIN:** "Show me how your team fits together! Engage!"
> **BATTLE:** Captain Rin — Early: Tinkerbeetle Lv 22, Penniquack Lv 22, Mechakko Lv 23, Rivetle Lv 24. Mid: Penniquack Lv 31, Rivetle Lv 31, Frameheart Lv 33. Late: Rivetle Lv 47, Penniquack Lv 47, Frameheart Lv 48, Titanframe Lv 50.
> **RIN (at her last Echo):** "Bolt's not here, but his little cousins are! Full thrusters!"
> **RIN (if you win):** "...! System overload! In a good way!"
> **RIN:** "That's the Gear Seal. Your Echoes can Surf the rivers and the bay now."
> **RIN:** "And the Margin roads to the neighboring Realms just opened up. I heard the ping."
> **RIN (if you lose):** "Reboot and retry, Echoweaver! The hangar's always open!"

**After the Seal:**
> **RIN:** "Hey. That Neon Hangar floor? It's full of old mech energy."
> **RIN:** "If you've got a Frameheart, let it level up in here. Something big might happen." *(Hints SAK-E03.)*
> **RIN:** "And if you've got a Pilodyne, it needs a Core Drive. Old Tetsu by the scrap yard might help." *(Starts SAK-S01.)*

**Result:** gets the Gear Seal. Sets `SAK_SEAL_2`, `SEALS` +1. Surf unlocked. Neighboring Realm roads open (per the Act 2 rule).

---

### SAK-C3: Mira Starlight, "The Empty Concert"
**Type:** Chapter Master
**Where:** Starfall Academy rooftop stage   **Trigger:** talk to Mira after SAK-M05   **Needs:** `SAK_KAGE_1_BEATEN`
**Reward:** **Star Seal**, Glow Stick x5 (raises Radiant moves when held, once), 1,800 coins (scaled). Sets `SAK_SEAL_3`.

**The problem: nobody's coming to the concert.**
> **MIRA:** "Hi hi hi! It's me, Mira Starlight! Sparkle of the Rooftop! Idol of the Academy!"
> **MIRA:** "Tonight's my big concert! The bell's ringing again, the city lights are back, and—"
> **MIRA:** "...and the Redactors blanked all my posters. Every single one. Nobody knows about the show."
> **MIRA:** "I sang for three people last night. One was the janitor. One was my mom."
> **MIRA:** "One was a Mewlet. It left halfway through."
> **MIRA:** "Will you help me? I need my posters back! And... an audience!"
> *(Mini-quest: find and restore 5 blank posters around Kizuna City with Ink. Each one turns back into a sparkly MIRA STARLIGHT: LIVE TONIGHT! poster.)*
> *(Poster spots: the monorail station, Ramen Yatai row, the arcade, the Neon Hangar door, and the Academy gate.)*
> *(At each poster, an NPC sees it and says they'll come.)*
> **ARCADE KID:** "Mira's playing tonight? I'll bring my whole team!"
> **RIN:** "A concert? ...I'll bring Bolt. He loves music. He sways."
> **DAISUKE (visiting the city):** "Free noodles for anyone with a glow stick!"
> *(Night. The rooftop is packed. Lanterns, glow sticks, Bolt swaying in the back. Mira peeks out from behind the curtain.)*
> **MIRA:** "So many people... I'm... I'm so nervous I could explode into glitter."
> **{PLAYER} chooses:**
> - "Sing for the three people from last night." → **MIRA:** "...The janitor. My mom. The Mewlet. ...Yeah. I can do that."
> - "Everyone's here because they WANT to hear you." → **MIRA:** "...!"
> *(Mira sings. Text boxes show the song lyrics in sparkles.)*
> > **MIRA (singing):** "Even when the page is blank / even when the lights go out..."
> > **MIRA (singing):** "I'll draw a star in the dark / and you'll know what I'm about~!"
> *(The crowd cheers. A tiny Mewlet in the front row is crying happy tears.)*
> **MIRA:** "THANK YOU, KIZUNA CITY!! I LOVE YOU ALL!!"
> **MIRA:** "And now for the encore... a battle with my hero, {PLAYER}!"

**The Chapter Master battle:**
> **MIRA:** "By the light of every star, I'll sparkle you into next week!"
> **BATTLE:** Mira Starlight — Early: Mewlet Lv 25, Mochibun Lv 26, Mortarabbit Lv 26, Ribbonette Lv 28. Mid: Mortarabbit Lv 32, Ribbonette Lv 32, Lunastra Lv 34. Late: Mortarabbit Lv 48, Lunastra Lv 48, Jadehare Lv 49, Prismheart Lv 51.
> **MIRA (at her last Echo):** "Transformation sequence! Everybody, wave your glow sticks!" *(the crowd cheers; Mira's Echo gets +1 Focus)*
> **MIRA (if you win):** "...! You outshone me! On my own stage!"
> **MIRA:** "That's a Star Seal, from one star to another! Your Echoes can use Light in dark places now."
> **MIRA:** "The Moonless Tunnel to Yuugure is pitch black. Kuro the Ronin lives on the other side."
> **MIRA:** "He's... spooky. Nice! But spooky. Bring a snack."
> **MIRA (if you lose):** "Encore! Encore! Come back and try again!"

**After the Seal:**
> **MIRA:** "My fan club found something weird. A broken locket by the moon pond. Grandma Tsuki's?" *(Starts SAK-S02.)*
> **MIRA:** "Ooh, and the Academy Talent Show is coming! First prize is a Star Brooch!" *(Starts SAK-S03.)*

**Result:** gets the Star Seal. Sets `SAK_SEAL_3`, `SEALS` +1. Light unlocked. Moonless Tunnel opens.

---

### SAK-C4: Kuro the Ronin, "The Rival Who Never Came"
**Type:** Chapter Master
**Where:** The Spirit Gate, Yuugure Shrine Town   **Trigger:** approach the Spirit Gate at dusk (17:00 to 19:00)   **Needs:** `SAK_SEAL_3`
**Reward:** **Blade Seal**, Spirit Bell (key item: rings at the Spirit Gate to call dusk instantly, once per day), 2,000 coins (scaled). Sets `SAK_SEAL_4`.

**Kuro only appears at dusk.** At other times, the shrine keeper says: *"The Ronin comes at dusk. He says it's when the light is most honest."*

**The problem: Kuro has waited ten years for a duel.**
> *(The Spirit Gate: a huge black torii on a hill, framed by a burning orange sky. A masked swordsman in a straw hat sits under it.)*
> **KURO:** "...You walk like someone who has somewhere to be."
> **KURO:** "I am Kuro. A ronin. A swordsman without a lord."
> **KURO:** "I don't give my Seal to people who want it. Only to people who need it."
> **KURO:** "Sit. Tell me why you came."
> **{PLAYER} chooses:**
> - "To protect Sakuraden." → **KURO:** "Hm. A good reason. Heavy, though."
> - "For my Echoes." → **KURO:** "Hm. A better reason. Lighter to carry."
> - "For the snacks." → **KURO:** "...Hm. Honest. I respect that." *(He takes out a rice cracker and snaps it in half for the player.)*
> **KURO:** "Ten years ago, I made a promise here. With my rival, Sora."
> **KURO:** "We swore: 'In ten years, at the Spirit Gate, at dusk, we duel. Whoever wins becomes a Master.'"
> **KURO:** "That was ten years ago today."
> **KURO:** "...Sora hasn't come."
> **KURO:** "I've been here since dawn. My tea is cold. My legs are asleep."
> **KURO:** "Will you help me look? Not for a duel. Just... to know Sora is okay."
> *(Search: three clues around Yuugure. The tea house owner remembers "a swordsperson with a sun charm." The postbox has an unsent letter. The lantern maker says, "Sora? Sora opened a sweets shop! In Shiokaze Harbor!")*
> *(Travel to Shiokaze Harbor. A cheerful sweets shop: SORA'S SUN-DANGO. Sora is behind the counter, apron on, flour everywhere.)*
> **SORA:** "Welcome! Sun-dango, three for— wait. That's a Spirit Gate charm on your bag."
> **SORA:** "Did... did Kuro send you? Is today... oh no. Oh NO. It's today, isn't it."
> **SORA:** "I didn't forget! I just... I stopped swordfighting years ago. I bake now."
> **SORA:** "I was scared Kuro would think I'd given up on our promise. That I'd let him down."
> **{PLAYER} chooses:**
> - "He just wants to know you're okay." → **SORA:** "...That's so Kuro. Grumpy outside, marshmallow inside."
> - "Bring him dango." → **SORA:** "...A dango duel. HA! Okay. Okay, yes!"
> *(Back at the Spirit Gate. Dusk again. Sora walks up with a box of dango. Kuro stands. Long silence.)*
> **KURO:** "...You're late."
> **SORA:** "By ten years and one day. A new record."
> **SORA:** "I don't swing a sword anymore, Kuro. I make dango. I'm sorry."
> **KURO:** "..."
> *(Kuro takes off his mask. He's smiling. He's crying a tiny bit. He'd deny both.)*
> **KURO:** "I didn't wait ten years for a duel, Sora. I waited for my friend."
> **SORA:** "...Then I win. I brought snacks."
> **KURO:** "Hm. You win."
> *(They sit on the steps and eat dango. Kuro hands one to the player.)*
> **KURO:** "Now. You, Echoweaver. I still owe someone a duel tonight."

**The Chapter Master battle:**
> **KURO:** "Draw your blade. Your Echoes are your blade."
> **KURO:** "...Sora, cheer for whoever you want. Just not too loudly."
> **SORA:** "GO {PLAYER}!! ...and also Kuro!! Both!!"
> **BATTLE:** Kuro the Ronin — Early: Sandjackal Lv 29, Ravenin Lv 29, Ravenin Lv 30, Kurozan Lv 32. Mid: Sandjackal Lv 34, Ravenin Lv 33, Kurozan Lv 35. Late: Sandjackal Lv 49, Embalmor Lv 50, Kurozan Lv 50, Tsukikage Lv 51.
> **KURO (at his last Echo):** "...The sun sets. The blade rises."
> **KURO (if you win):** "...!"
> **KURO:** "Clean. Honest. Like the dusk."
> **KURO:** "The Blade Seal. With it, your Echoes can Climb cliffs. Final Arc Peak's ledges are yours."
> **KURO:** "And now, with four Seals... the Sovereigns will meet you, if you find their Crests."
> **KURO:** "Ask Grandma Fumiko in Petalfall about the old legend. She tells it best. With hand gestures."
> **KURO (if you lose):** "Hm. Sit. Breathe. Eat dango. Return at dusk."

**After the Seal:**
> **KURO:** "If you have a Kurozan, bring it to this gate at dusk. Let it grow here. It will understand." *(Hints SAK-E04.)*
> **SORA (now running a dango cart at the shrine):** "Kuro comes by every day now. He says it's for the dango. It's not."

**Result:** gets the Blade Seal. Sets `SAK_SEAL_4`, `SEALS` +1. Climb unlocked. Sovereign Trials can begin. Triggers SAK-M07 at Hinode Castle.

---

## 5. Sovereign lore and Trials

### The legend of the Protagonist and the Demon Lord (told by Grandma Fumiko)
**Where:** Petalfall Village, Fumiko's porch. Available anytime; after `SAK_SEAL_4`, it ends with the Crest hints.

> **FUMIKO:** "Sit, sit! You want a legend? I have legends. I also have tea. Both are hot."
> **FUMIKO:** "Long ago, when Sakuraden was brand new, its very first story was being written."
> **FUMIKO:** "A story needs a hero. So the first story made Shoukai: the Protagonist."
> *(Fumiko does a heroic pose. Her back cracks.)*
> **FUMIKO:** "Ow. Worth it."
> **FUMIKO:** "But a hero with no one to fight is just a person standing around in a scarf."
> **FUMIKO:** "So the first story made Maouryn: the Demon Lord. Big horns. Bigger cape. Very dramatic laugh."
> **FUMIKO:** "For a thousand episodes, they fought. Every time Shoukai fell, it got back up."
> **FUMIKO:** "Every time Maouryn lost, it came back with a scarier form. Three forms, they say!"
> **FUMIKO:** "Then one day the Blossom Taleshard was born. Sakuraden's heart story."
> **FUMIKO:** "And both of them knew: without the heart story, there's no hero. And no Demon Lord either."
> **FUMIKO:** "So they guard it together. Still rivals. Still fighting. But on the same side of the shard."
> **FUMIKO:** "That's the secret of Sakuraden, child. A great rival makes a great hero."
> **FUMIKO (after `SAK_SEAL_4`):** "Want to meet them? Each one leaves a Crest for those who are worthy."
> **FUMIKO:** "The Protagonist's Crest is found where heroes train. Climb the Ichiban Steps at sunrise."
> **FUMIKO:** "The Demon Lord's Crest is found where the final battle always happens. The top floor of a dark tower."
> **FUMIKO:** "...Kage's old pagoda would do. Villains love a tower."

### Finding Shoukai's Crest: "The Training Montage"
**Where:** Ichiban Steps, at sunrise (05:00 to 07:00)   **Needs:** `SAK_SEAL_4`
> *(A thousand stone steps. Upbeat training music starts playing from nowhere.)*
> **NARRATION:** A TRAINING MONTAGE HAS BEGUN.
> *(Every 100 steps, a quick training trainer blocks the way. There are 5 of them. Each one is a short battle.)*
> **TRAINER Lv 1 (Dojo Student Ken):** "Step 100! You're sweating already? Montage rules: no stopping!"
> **TRAINER Lv 2 (Dojo Student Aya):** "Step 300! Here's where the music gets faster!"
> **TRAINER Lv 3 (Old Sensei Goro):** "Step 500! I've been climbing these since I was your age! I'm on step 500! It's been sixty years!"
> **TRAINER Lv 4 (Ninja Riko):** "Step 700! *I'm actually just here for the view.*"
> **TRAINER Lv 5 (Taro, if `SAK_SEAL_1`):** "Step 900! I KNEW you'd come! One more battle! For the montage!"
> *(Battles use Mid/Late tier teams, 2 Echoes each: Kiyaru/Kaizenka, Buccotter/Stretchcap, Shinobix/Kagetsune, Ravenin/Kurozan, Taro's Kipkip line.)*
> *(Step 1,000. The sun rises. A red scarf is tied to the last stone lantern. It holds a glowing gold Crest.)*
> **NARRATION:** You found **Shoukai's Crest**! The music hits its final note.
> **NARRATION:** ...THE MONTAGE IS OVER.

### Finding Maouryn's Crest: "The Top of the Dark Tower"
**Where:** the Blank Pagoda (now restored, dark red and purple at night)   **Needs:** `SAK_SEAL_4`, `SAK_KAGE_DONE`
> *(Night. The pagoda has new color: deep purple and red. A violet crown hovers on the top floor.)*
> *(Each floor has a "Demon Lord's Lieutenant": a statue that asks a villain riddle.)*
> **STATUE 1:** "WHAT DOES EVERY DEMON LORD SAY BEFORE THEY LOSE? A: 'Impossible!' B: 'Not bad.' C: 'Lunch?'"
> *(Correct: A. Wrong answers start a battle with a wild Shinobix / Kagetsune.)*
> **STATUE 2:** "HOW MANY FORMS DOES A TRUE FINAL BOSS HAVE? A: One. B: Three. C: Eleven."
> *(Correct: B.)*
> **STATUE 3:** "WHAT MAKES A VILLAIN WORTH FIGHTING? A: Big horns. B: A hero who won't quit. C: Cool music."
> *(Correct: B. Statue: "...C IS ALSO ACCEPTED.")*
> *(The top floor. The crown drops into the player's hands and becomes a black-and-violet Crest.)*
> *(A deep laugh echoes from the sky.)*
> **NARRATION:** You found **Maouryn's Crest**! A dramatic laugh plays. You didn't do it. You don't know who did.
> *(If Kage is in Kagemori: next time you visit, Kage says "You went back to MY tower? ...Did you like the riddles? I wrote those. Before. Never mind.")*

### SAK-T1: "Never Give Up" (Shoukai's Trial)
**Type:** Sovereign
**Where:** Ichiban Steps summit at sunrise   **Trigger:** hold up Shoukai's Crest   **Needs:** `SAK_SEAL_4`, Shoukai's Crest
**Reward:** Pact with **Shoukai** (Lv 60). Sets `SAK_PACT_SHOUKAI`, `PACTS` +1.

**Special rule:** survive **10 turns**. After turn 10, Shoukai's "Final Episode" begins: you must win with a **Comeback** (your Echo that lands the final hit must be under 10% HP).

> *(Wind. Petals. Shoukai lands on the summit, red scarf rippling, the sun behind it like a halo.)*
> **SHOUKAI:** *(roars. The roar sounds like a hundred heroes shouting "I won't give up!")*
> **NARRATION:** The Protagonist's story is never about winning first. It's about standing back up.
> **NARRATION:** Survive 10 turns. Then win with your last strength.
> **{PLAYER} chooses:**
> - "I won't give up!" → *(Shoukai's chest emblem flashes.)*
> - "...Can I give up a little?" → *(Shoukai tilts its head. Then roars louder. That's a no.)*
> **BATTLE (Sovereign Trial):** Shoukai Lv 60. Turns 1-10: Shoukai's moves hit hard and lower your Defense. A turn counter is shown.
> *(Turn 10: the music stops. The screen goes grey. Text in big letters:)* **"EPISODE FINAL: GET UP!"**
> *(Shoukai's attacks now always leave one of your Echoes at low HP instead of fainting it, once per Echo.)*
> *(The win counts only if the finishing Echo is under 10% HP. If Shoukai faints any other way, it gets back up with 25% HP: "Not like this!")*
> **SHOUKAI (if you win):** *(it bows its huge head. Its scarf wraps around the player's shoulders for a second.)*
> **NARRATION:** Shoukai sees itself in you. You signed a Pact with **Shoukai, the Protagonist**!
> **SHOUKAI (if you lose):** *(it nudges you upright with its nose. The scarf points to the stairs. "Again. Tomorrow. At sunrise.")*

### SAK-T2: "The Final Boss" (Maouryn's Trial)
**Type:** Sovereign
**Where:** the top of the Blank Pagoda at midnight   **Trigger:** hold up Maouryn's Crest   **Needs:** `SAK_SEAL_4`, Maouryn's Crest
**Reward:** Pact with **Maouryn** (Lv 60). Sets `SAK_PACT_MAOURYN`, `PACTS` +1.

**Special rule:** a 3-phase "final boss" fight. Your team is fully healed only once, between phase 2 and 3 (the "friends' power" moment). No items in phase 3.

> *(The pagoda roof opens to the night sky. A floating dark crown. Then crimson eyes.)*
> **MAOURYN:** *(laughs. Lightning flashes in time.)*
> **NARRATION:** "SO. A HERO CLIMBS MY TOWER." *(Maouryn's speech appears in huge purple text.)*
> **MAOURYN:** "MANY HAVE COME. ALL HAVE FALLEN. ...SOME HAVE CRIED. IT WAS VERY AWKWARD."
> **MAOURYN:** "SHOW ME IF YOU ARE WORTHY TO STAND BESIDE THE PROTAGONIST'S RIVAL."
> **BATTLE — Phase 1 "The Throne":** Maouryn Lv 60 (cape form). It summons a Shadow wall that halves your first hit each turn.
> **MAOURYN (at 0 HP):** "IMPRESSIVE. BUT THIS WAS NOT EVEN MY FINAL FORM."
> **BATTLE — Phase 2 "The Crown Unbound":** Maouryn Lv 62. The crown floats free and attacks as a second target (it must be beaten first or it heals Maouryn).
> **MAOURYN (at 0 HP):** "IMPOSSIBLE! ...IS WHAT I WOULD SAY IF I WERE FINISHED. I AM NOT."
> *(The screen cracks. The voices of everyone the player helped in Sakuraden appear as text boxes, one after another:)*
> **TARO:** "GET UP, {PLAYER}!"
> **RIN:** "Full thrusters!"
> **MIRA:** "Shine on!"
> **KURO:** "...Breathe. Then strike."
> **SAGE:** "Plot twist: you WIN!"
> **KAGE (if `SAK_KAGE_DONE`):** "...Don't you dare lose before our rematch."
> *(The player's team is fully healed.)*
> **BATTLE — Phase 3 "The Last Form":** Maouryn (Final Boss Form art plays as a cutscene, then the battle uses its normal form at Lv 64 with boosted stats). No items.
> **MAOURYN (if you win):** "...HA. HA HA HA!"
> **MAOURYN:** "AT LAST. A HERO WORTH LOSING TO."
> **NARRATION:** You signed a Pact with **Maouryn, the Demon Lord**!
> **NARRATION (if `SAK_PACT_SHOUKAI`):** Far away, Shoukai roars. The two rivals are together in your Lorebook. They can Awaken when both are in your party.
> **MAOURYN (if you lose):** "RETURN WHEN YOU HAVE GROWN. I WILL BE HERE. I HAVE A VERY NICE TOWER."

---

## 6. Paragon Egg quest

### SAK-P: "Seven Stars, One Wish"
**Type:** Paragon
**Where:** all over Sakuraden; starts at the Wishing Well in Petalfall   **Trigger:** talk to Grandma Fumiko at the Wishing Well   **Needs:** `SAK_ARRIVED` (some beads need travel moves)
**Reward:** **Blossom Bead Case** (key item, holds all 7 Blossom Beads), the **Sakuraden Paragon Egg** (hatches into **Starbead**, 6,000 steps). Sets `SAK_PARAGON`, `SAK_BEADS_7`.

*The 7 Blossom Beads stay in the Blossom Bead Case after the quest. A Ryuuden levels up with all 7 in the Case and Ascends into Skycoil. The beads are never used up.*

> **FUMIKO:** "Ah! You're staring at my well. It's a wishing well. You can't have it."
> **FUMIKO:** "Do you know the story of the Seven Blossom Beads?"
> **FUMIKO:** "Long ago, a great sky dragon slept inside one small glowing bead."
> **FUMIKO:** "It split its power into seven beads and hid them all over Sakuraden. Like a game."
> **FUMIKO:** "Whoever finds all seven, the legend says, gets a wish."
> **FUMIKO:** "My grandmother looked for them. My mother looked. I looked. We found... zero."
> **FUMIKO:** "But every generation left a clue. Here. Take my notebook. My knees are too old for treasure hunts."
> *(The player gets Fumiko's Clue Book. Each clue is a little poem. Each bead glows orange with a number of red stars inside.)*

| Bead | Clue (in Fumiko's Clue Book) | Where it is | Needs |
|---|---|---|---|
| **1-Blossom Bead** | *"Where the first bowl steams and the broth never sleeps, look under the stool the old chef keeps."* | Ramen Daisuke, Petalfall: under Daisuke's stool. Daisuke: "My lucky stool! THAT'S why it's been so lucky!" | none |
| **2-Blossom Bead** | *"Two white trees on the pink road wait. Bring them color, and they'll show you their weight."* | Blossom Road: restore the two biggest Blank Trees; a bead falls from the branches | SAK-M02 done |
| **3-Blossom Bead** | *"Three little shadows guard a log. Ask the grandma, not the frog."* | Kagemori Ninja Academy: ask Master Oboro (not the frog statue). She makes you find her among 3 clones first | `SAK_FOREST_DONE` |
| **4-Blossom Bead** | *"In the city of lights, where the giants sleep, the fourth star glows in the scrap heap deep."* | Neon Hangar scrap yard, Kizuna City. Old Tetsu: "Oh, THAT glowy thing? I thought it was a nightlight." | `SAK_CITY_SAVED` |
| **5-Blossom Bead** | *"Five o'clock bell, school's out, they say. The roof keeps a secret at the end of the day."* | Starfall Academy rooftop, inside the bell frame, after 17:00 | `SAK_KAGE_1_BEATEN` |
| **6-Blossom Bead** | *"Six fathoms down where the otters play, a shell holds a sun that won't wash away."* | Shiokaze Bay: Surf to the dark water spot east of the pier and Dive (press A on the swirl) | `SAK_SEAL_2` |
| **7-Blossom Bead** | *"The last star sleeps where the light goes dead. Bring your own, or go back to bed."* | Moonless Tunnel, deepest room, a pedestal only visible with Light | `SAK_SEAL_3` |

> *(After each bead:)* **NARRATION:** You found the {N}-Blossom Bead! ({count}/7) The Case hums warmly.
> *(After bead 4, Fumiko calls on the Pageturner:)* **FUMIKO:** "FOUR?! I've been looking for sixty years! I'm making you cookies. You can't stop me."

**Returning with all 7:**
> *(At the Wishing Well. Night. The seven beads rise out of the Case and spin in a ring.)*
> *(The sky goes dark. Clouds gather. A long green shape coils high above, too big to see all of it.)*
> **FUMIKO:** "Oh my. Oh my oh my oh my. It's real."
> **VOICE FROM THE SKY:** *(a deep rumble that makes every wind chime in Petalfall ring at once)*
> **NARRATION:** "SPEAK YOUR WISH."
> **{PLAYER} chooses:**
> - "I wish for Fumiko's wish to come true." → **FUMIKO:** "...Me? Child, my wish already came true. I got to see this."
> - "I wish to protect all the Realms." → **NARRATION:** "A BIG WISH. YOU WILL HAVE TO GRANT IT YOURSELF. HERE IS HELP."
> - "I wish for unlimited ramen!" → **NARRATION:** "...NO." *(Daisuke, from his shop, faintly: "I HEARD THAT. ANYTIME, KID!")*
> **NARRATION:** "A WISH IS A STORY THAT HASN'T HAPPENED YET. TAKE THIS STORY. RAISE IT WELL."
> *(The seven beads glow. One small light breaks off from the dragon in the sky and floats down. It becomes an egg: orange and warm, with a red star inside.)*
> *(The beads drift back into the Case. The dragon is gone. The stars come back.)*
> **NARRATION:** You received the **Sakuraden Paragon Egg**!
> **FUMIKO:** "Sixty years of looking, and a child finds them in a week."
> **FUMIKO:** "Keep those beads, dear. The legend says a young dragon grows stronger when its seven stars are near."
> **FUMIKO:** "...And come back for cookies. I wasn't joking about the cookies."

**Result:** gets the Paragon Egg (one per save file) and keeps the Blossom Bead Case with all 7 beads. Sets `SAK_PARAGON` and `SAK_BEADS_7`.


*Built in the game 2026-11-30 (`game/js/eggs.js`): the Wishing Well in Petalfall starts it, all seven beads, the wish and the Starbead Egg (6,000 steps). Ryuuden ascends only with all seven beads in the Case. The egg system is in `game/js/eggs.js`: eggs ride in the bag, every step on the map warms them, and the hatching scene (wobble, crack, flash) gives a Lv 1 Paragon. Bag > Paragon Notes lists every egg quest and how far each egg has to go. Changes for the game: bead 6 (Shiokaze Bay) is a Dive choice once you hold the third Seal instead of needing Surf and Dive; bead 5 uses the real clock (after 5 PM); Oboro's real self is picked at random each try.*

---
## 7. Side quests

### SAK-S01: "Heart of the Machine" (Core Drive)
**Type:** Side
**Where:** Neon Hangar scrap yard, Kizuna City   **Trigger:** talk to Old Tetsu   **Needs:** `SAK_CITY_SAVED`
**Reward:** **Core Drive** (Pilodyne → Frameheart), 800 coins.

> **TETSU:** "Hrmph. Another kid. Lemme guess. Your robot won't evolve."
> **TETSU:** "Pilodyne, right? Little cockpit dome? Needs a Core Drive. Everybody wants one. Nobody has one."
> **TETSU:** "I can build one. Haven't in thirty years. Hands are slow. Parts are slower."
> **TETSU:** "Bring me three things. A Spark Coil, a Gear Heart, and a song."
> **{PLAYER} chooses:**
> - "A SONG?" → **TETSU:** "Every machine needs a reason to run. You'll see."
> - "On it!" → **TETSU:** "Hrmph. Fast kid. I like fast."
> *(Spark Coil: beat the Arcade Kid in the Kizuna arcade — BATTLE: Arcade Kid Yuto (Duckat Lv 15 / Penniquack 31 / Penniquack 47, Mechakko Lv 16 / Pilodyne 32 / Frameheart 48). "Fine! Take the coil! It was the prize in a claw machine anyway!")*
> *(Gear Heart: in the Neon Hangar, a sleeping old mech holds it. Wake it with Ink. It hands it over with a creaky bow.)*
> *(The song: ask Mira Starlight. If `SAK_SEAL_3`, she sings a verse into a music box. If not, her manager gives you a demo tape: "She sounds better live, okay?")*
> **TETSU:** "...You actually got a song. Huh."
> *(Tetsu welds. Sparks fly. He plays the music box. The Core Drive glows blue in time with the beat.)*
> **TETSU:** "There. A Core Drive. The heartbeat is the song. Don't tell anyone I'm a softie."
> **TETSU:** "Back when I was a pilot, my partner and I built our first core like this. Played our favorite song."
> **TETSU:** "Machine's long retired. Song's still good."

**Result:** gets the Core Drive. Use it on Pilodyne to Ascend it into Frameheart.

---

### SAK-S02: "The Locket Under the Moon" (Moon Locket)
**Type:** Side
**Where:** Tsukimi Pond, Yuugure Shrine Town   **Trigger:** talk to Grandma Tsuki at night, or Mira's hint after the Star Seal   **Needs:** `SAK_SEAL_3`
**Reward:** **Moon Locket** (Lunastra → Prismheart), Moon Mochi x3.

> **TSUKI:** "Oh! A visitor. At night. By the pond. How very dramatic of you."
> **TSUKI:** "I come here every night to look at the moon. My sister and I used to, as girls."
> **TSUKI:** "She gave me a locket with a moon inside. I dropped it in the pond last spring."
> **TSUKI:** "The Mewlets have been playing with the pieces ever since. Little thieves. Adorable thieves."
> *(Three wild Mewlets each hold a glowing shard. Each runs if approached from the front. Sneak up from behind, or sit still on the bench until they come to you.)*
> *(Mewlet 3 has a red headband: Rival's Respect. BATTLE: wild Mewlet (Lv 12 / 26 / 42), 1-on-1, no switching. If won, it hands over the shard and may join the player.)*
> *(Back at the pond, the three shards snap together. Moonlight pours into the locket.)*
> **TSUKI:** "Oh... it's glowing. It never glowed when it was mine."
> **TSUKI:** "My sister said the moon only shines for people who are going somewhere."
> **TSUKI:** "I'm not going anywhere. I'm going to bed. You take it. Let a moon-cat wear it."
> **TSUKI:** "And write to me! Tell me about the places it sees."

**Result:** gets the Moon Locket. Use it on Lunastra to Ascend it into Prismheart. Tsuki becomes a Moon Mochi vendor at the pond.

---

### SAK-S03: "Starfall Talent Show" (Star Brooch)
**Type:** Side
**Where:** Starfall Academy gym   **Trigger:** the poster at the Academy gate   **Needs:** `SAK_SEAL_3`
**Reward:** **Star Brooch** (Prismheart holds it at Lv 52 → Seraphine), Glow Stick x3.

> **PRINCIPAL HOSHI:** "Welcome to the Starfall Talent Show! Students, Echoes, visitors, all welcome!"
> **PRINCIPAL HOSHI:** "First prize: the legendary Star Brooch! Worn by our school's first idol, a hundred years ago!"
> **PRINCIPAL HOSHI:** "Three rounds. Talent! Teamwork! And, because this is Sakuraden... a battle!"
> *(Round 1, Talent: pick a performance. {LEAD} does it. Every choice passes, with a different joke.)*
> **{PLAYER} chooses:**
> - "A dance!" → *({LEAD} dances. A Fledgedge in the crowd tries to copy it and falls over.)*
> - "A dramatic speech!" → **{PLAYER}:** "I WILL NEVER GIVE UP!" *(The crowd sobs. A teacher blows their nose.)*
> - "Eat a whole bento in 10 seconds!" → *(The crowd counts down. {LEAD} finishes in 9. A new school record.)*
> *(Round 2, Teamwork: a quick rhythm game. Press the button when two Echo icons meet.)*
> *(Round 3, the battle: the reigning champion, a shy student named Hana.)*
> **HANA:** "I-I won last year. Everyone expects me to win again. That's... a lot."
> **HANA:** "But I want a real match. Please don't go easy."
> **BATTLE:** Student Hana (Mewlet Lv 18 / Ribbonette 34 / Lunastra 50, Mochibun Lv 18 / Mortarabbit 34 / Mortarabbit 50)
> **HANA (if you win):** "...I lost. And I feel GREAT? Is that allowed?"
> **HANA:** "Next year, I'll win it back. That's a promise. Rival!"
> **PRINCIPAL HOSHI:** "The winner of the Starfall Talent Show... {PLAYER}!"
> **MIRA (from the crowd):** "AAAAH! I KNEW IT!!"

**Result:** gets the Star Brooch. Give it to Prismheart and level it to 52 to Ascend into Seraphine.

---

### SAK-S04: "The Treasure of Captain Nanami" (Strange Fruit)
**Type:** Side
**Where:** Shiokaze Harbor and Shiokaze Bay   **Trigger:** talk to Captain Nanami on the pier   **Needs:** `SAK_SEAL_2` (Surf)
**Reward:** **Strange Fruit** (Stretchcap → Kaizotter), Pirate Bandana (held item: boosts Tide moves), 1,500 coins.

> **NANAMI:** "AHOY! I'm Captain Nanami! I'm gonna be Queen of the Bay!"
> **NANAMI:** "I'm ten. My ship is a bathtub. My crew is one Ottskip. And I have... a TREASURE MAP!"
> **NANAMI:** "It leads to the Strange Fruit! It makes Echoes all rubbery and bouncy! Legendary!"
> **NANAMI:** "I need a first mate with a boat. Do you have a boat? Do your Echoes Surf? You're hired!"
> **{PLAYER} chooses:**
> - "Aye aye, captain!" → **NANAMI:** "HA! I like you! You get a bandana! ...Later. I only have one."
> - "Is the map real?" → **NANAMI:** "It's drawn in crayon. That makes it MORE real."
> *(Three islands on the map. Each has a little "X" and a test.)*
> *(Island 1, Gull Rock: a riddle on a crate: "What has a straw hat and no head?" Answer: "A scarecrow on vacation." Nanami: "...I wrote that one.")*
> *(Island 2, Turtle Isle: a sleeping Buccotter with a red headband guards the path. Rival's Respect duel.)*
> **BATTLE (Rival's Respect):** wild Buccotter (Lv 17 / 30 / 45). No switching.
> **NANAMI (if you win):** "It's saluting you! That's PIRATE RESPECT!"
> *(Island 3, Skull Cove: a chest. Inside, a swirly purple fruit and a note.)*
> **NOTE:** "To whoever finds this: the real treasure was... no, it's the fruit. The fruit is the treasure. Enjoy. — Old Captain Shiro"
> **NANAMI:** "We found it! WE FOUND IT! ...Wait. I can't use it. My Ottskip is still little."
> **NANAMI:** "You take it, first mate. A captain shares the treasure with the crew."
> **NANAMI:** "Don't eat it YOURSELF though. Old Captain Shiro did. He couldn't swim after that. Long story."
> **NANAMI:** "Oh! Tip: Buccotter gets stronger by surfing. Like, a LOT of surfing. 5,000 steps on the water!"

**Result:** gets the Strange Fruit. Use it on Stretchcap to Ascend it into Kaizotter.

---

### SAK-S05: "Ramen Rush"
**Type:** Side
**Where:** Petalfall Village → Blossom Road → Kagemori Forest   **Trigger:** talk to Daisuke after `SAK_SEAL_1`   **Needs:** `SAK_SEAL_1`
**Reward:** Sakura Ink x10, Spirit Ramen x5 (heals all HP and status), "Ramen Daisuke Regular" sign on the player's Lorebook page.

> **DAISUKE:** "EMERGENCY! A ramen emergency! The worst kind of emergency!"
> **DAISUKE:** "The ninja academy ordered twelve bowls! For Master Oboro's birthday!"
> **DAISUKE:** "But my delivery Echo is napping! Look at it! It's so peaceful! I can't wake it!"
> **DAISUKE:** "Ramen must arrive HOT! You have until the noodles go soft! GO GO GO!"
> *(Timed delivery: reach Kagemori camp before the steam meter empties. Trainers on the way can be dodged. Taking a hit from a wild battle cools the ramen.)*
> *(On arrival, the ninja kids yell "SURPRISE!" and Master Oboro pretends she didn't know.)*
> **OBORO:** "Ramen! For me? How unexpected. I knew three days ago."
> **OBORO:** "Stay, child. A birthday is a story. It needs guests."
> *(If the ramen arrived soft:)* **SUZU:** "It's a little floppy. ...Floppy ramen is still ramen! Thanks!"
> *(Back at the shop:)* **DAISUKE:** "You did it! You're officially a Ramen Daisuke Regular! Free refills forever!"

**Result:** gets the rewards. Every later visit to Ramen Daisuke heals the party for free.

---

### SAK-S06: "Color the Blossom Road"
**Type:** Side
**Where:** Blossom Road   **Trigger:** talk to Taro after SAK-M02   **Needs:** `SAK_KAGE_MET`
**Reward:** Petal Charm (held item: Ki moves +20%), 2,000 coins, Fumiko's Thank-You Cookies x3 (heal 50 HP).

> **TARO:** "Remember our promise? To fix all the blank trees? Together?"
> **TARO:** "There are twelve. I counted. Then I counted again. Then I cried a little. Then I counted again."
> **TARO:** "Some are hidden behind bamboo. Some are past the river. Let's do this!"
> *(12 blank trees: 4 on the main road, 3 behind bamboo (Cut), 3 across the river (Surf), 2 behind the Rift Gate Torii. A counter shows on the map.)*
> *(After each tree, a little cherry-blossom spark shoots into the sky.)*
> **TARO (at 6 trees):** "Halfway! Six! That's like a whole sandwich of trees!"
> **TARO (at 12 trees):** "TWELVE! The whole road is pink again!"
> **FUMIKO (arriving):** "My trees! My trees! Oh, children. I planted these when I was your age."
> **FUMIKO:** "Here. A charm from the first petal of the first tree. And cookies. I always have cookies."

**Result:** gets the rewards. Blossom Road's music changes to the "Spring" version.

---

### SAK-S07: "The Rooftop Lunch Club"
**Type:** Side
**Where:** Starfall Academy rooftop (lunch hour, 12:00 to 13:00)   **Trigger:** talk to the Lunch Club president, Kenji   **Needs:** `SAK_KAGE_1_BEATEN`
**Reward:** **a gift Kipkip** (Lv 10, with the Rival's Heart: if the player did not choose Kipkip, this is how they get the line), Bento Box x5.

> **KENJI:** "Welcome to the Rooftop Lunch Club! We eat lunch on the roof. That's the whole club."
> **KENJI:** "But today's special. It's our 'Friendship Bento' day. Everyone brings one ingredient."
> **KENJI:** "Except everyone forgot. So we have... rice. Just rice. A lot of rice."
> **KENJI:** "Can you get us three things? Pickled plum, rolled egg, and something sweet!"
> *(Pickled plum: from Grandma Fumiko, Petalfall. Rolled egg: from Daisuke. Something sweet: Sora's Sun-Dango in Shiokaze Harbor, or Moon Mochi from Tsuki.)*
> *(When the player returns, a wild Kipkip is sitting in the club's spot, eating the rice.)*
> **KENJI:** "HEY! That's our— oh. Oh, it's so tiny. It's eating so seriously."
> **KENJI:** "It's been showing up every day. It never takes food from anyone. Only the leftovers."
> **KENJI:** "...It's always alone. Hey. Want to eat with us, little guy?"
> *(The Kipkip looks at the player. It raises its fists. A red headband: Rival's Respect.)*
> **BATTLE (Rival's Respect):** Kipkip (Lv 10). No switching.
> *(If the player wins: the Kipkip bows, grins, and sits down next to the player to eat. Then it joins the Lorebook.)*
> **KENJI:** "It picked you! After a fight! That's the most Sakuraden thing I've ever seen!"
> **KENJI:** "Friendship Bento: complete. You're an honorary club member forever."

**Result:** gets Kipkip (once per save; if the player lost, the Kipkip waits on the roof every lunch hour for a rematch). Also gets Bento Box x5.

---

### SAK-S08: "Kage's Rematch"
**Type:** Side
**Where:** Kagemori Forest, the old training log   **Trigger:** visit Kagemori after `SAK_KAGE_DONE`   **Needs:** `SAK_KAGE_DONE`, `SAK_SEAL_4`
**Reward:** Shadow Scarf (held item: the holder goes first once per battle), Kage joins the Pageturner as a contact (bonus, 1 call). Repeatable rematch once per in-game day.

> *(Kage sits on the same log where Master Oboro was erased. No Redactor uniform anymore: a plain navy scarf and a ninja wrap.)*
> **KAGE:** "...You came. You actually came."
> **KAGE:** "Master Oboro let me back into the academy. As a helper. I teach the little ones how to sneak."
> **KAGE:** "They're terrible at it. They giggle. Every time."
> **KAGE:** "...It's the best job I've ever had."
> **KAGE:** "I said rematch. I meant it. I've been training. Not alone this time. With the kids."
> **KAGE:** "One on one. Like before. But this time I want to lose fair. Or win fair. Either one."
> **BATTLE:** Kage (rematch) — Mid: Gadgebat Lv 40, Ravenin Lv 40, Frameheart Lv 40, Kagetsune Lv 42. Late: Vigilbat Lv 55, Kurozan Lv 55, Titanframe Lv 55, Hakuretsu Lv 57.
> **SUZU, MOMO, KENTA (cheering):** "GO, KAGE-SENSEI!!"
> **KAGE (hearing it):** "...They're cheering. For me. ...Okay. OKAY. Let's GO!"
> **KAGE (if you win):** "...! I lost. And I'm smiling. What's wrong with me?"
> **KAGE (if you lose):** "...I won? I WON? Kids! Did you see? ...I'm not crying. Ninjas don't cry. It's sap from the bamboo."
> **KAGE:** "Same time tomorrow? ...I mean. If you want. No pressure. I'll be here anyway."
> **KAGE:** "Here. My old scarf. Shadows move first. You've earned it, rival."
> **KAGE (if `INTERLUDE_3_DONE`):** "You stopped the Editor in the Cutting Room. I just guarded Sage. ...I'm glad. He needed someone to say no."

**Result:** gets the Shadow Scarf. Kage can be rematched daily at Kagemori.

---

## 8. Evolution quests

### SAK-E01: "Limit Break" (Goldenrai → Zenkaiyo)
**Type:** Evolution
**Where:** Ippo Dojo → Ichiban Steps → the Summit Garden   **Trigger:** talk to Hayate with a Kaizenka or Goldenrai in the party   **Needs:** `SAK_SEAL_4`, a Kaizenka or Goldenrai in the party
**Reward:** the **"Limit Break" story chapter** is cleared. Sets `SAK_LIMIT_BREAK`. After this, a Goldenrai Ascends into Zenkaiyo at Lv 55. Also gets Prayer Beads (held item: Bond grows faster).

> **HAYATE:** "...So. Your Kipkip has walked a long road. Look at that mane. That scar."
> **HAYATE:** "It has gotten stronger by pushing. By roaring. By refusing to fall."
> **HAYATE:** "But there is a wall at the end of that road. Every fighter hits it."
> **HAYATE:** "I hit it too. With my own partner. A Goldenrai named Hikari. Long ago."
> **HAYATE:** "We roared louder. Pushed harder. Burned brighter. And we just... got tired."
> **HAYATE:** "The wall doesn't break by pushing, {PLAYER}. That's the secret. That's the Limit Break."
> **{PLAYER} chooses:**
> - "Then how DOES it break?" → **HAYATE:** "Come. I'll show you. It takes three trials. And a lot of stairs."
> - "Is Hikari still with you?" → **HAYATE:** "In a way. You'll see at the top."

**Trial 1: The Trial of Rest (the Ichiban Steps, step 333)**
> *(A flat stone with a tiny waterfall. Hayate sits.)*
> **HAYATE:** "Sit. Your Echo too. Do nothing."
> **HAYATE:** "No training. No punching. Just listen to the water."
> *(Minigame: hold still for 60 seconds. Butterflies land on {LEAD}. Pressing any button scares them off and restarts the timer.)*
> *(Your Kipkip-line Echo fidgets, then slowly calms. Its aura turns from red to soft white.)*
> **HAYATE:** "Good. Strength isn't only fire. It's also the calm before the fire."

**Trial 2: The Trial of Friends (step 666)**
> *(A circle of stone lanterns. Hayate steps back.)*
> **HAYATE:** "This time, your Kipkip-line partner fights alone. But it is not alone."
> **HAYATE:** "Your other Echoes will watch. Every time it falls, they may cheer once."
> **BATTLE:** Hayate's Hakuretsu (Lv 50) vs your Kipkip-line Echo only. The other party Echoes stand on the sidelines. Each one gives a single "cheer" (heal 25% HP, once each) when your Echo drops below 25%.
> *(After the battle, win or lose, the cheers count:)*
> **HAYATE:** "You see? Your partner did not stand back up because it was angry."
> **HAYATE:** "It stood back up because someone was waiting for it to."

**Trial 3: The Trial of Self (the Summit Garden, step 1,000)**
> *(A garden of white stones and one cherry tree. A shadowy copy of your Kipkip-line Echo steps out from behind the tree: red eyes, blazing aura, always shouting.)*
> **HAYATE:** "That is your Echo's own anger. The part that only knows how to push."
> **HAYATE:** "Don't hate it. Don't destroy it. Beat it, and then... forgive it."
> **BATTLE:** Shadow {Kaizenka or Goldenrai} (same level as yours, same moves). Your other Echoes may fight.
> *(When the Shadow falls, it kneels. Your Echo walks over and offers its wrapped fist. The Shadow takes it, and fades into your Echo as a calm silver-blue light.)*
> **HAYATE:** "...!"
> **HAYATE:** "That light. That's the same light Hikari had at the end."
> *(Hayate opens a small shrine under the cherry tree. Inside: a prayer-bead necklace and a faded photo of young Hayate with a calm, silver-maned monkey.)*
> **HAYATE:** "Hikari was the calmest fighter I ever knew. And the strongest."
> **HAYATE:** "Hikari lives in my stories now. In my students. In Taro, punching sandbags at midnight."
> **HAYATE:** "Take these beads. When your partner is ready, at the top of its strength, it will become something new."
> **HAYATE:** "Not angrier. Calmer. Brighter. Unbreakable."
> **NARRATION:** The "Limit Break" story chapter is complete! A Goldenrai can now Ascend at Lv 55.
> **HAYATE:** "...Now. Who wants lunch? All that wisdom made me hungry."

**Result:** sets `SAK_LIMIT_BREAK`. Gets Prayer Beads. If the player only has Kaizenka, Hayate adds: *"It isn't Goldenrai yet. Win a battle while it's nearly out of strength (under 10% HP). That's how a Kaizenka finds its blaze. Then grow it to 55."*

---

### SAK-E02: "The Art of Many Shadows" (Clone Dance move tutor)
**Type:** Evolution (move tutor)
**Where:** Kagemori Ninja Academy   **Trigger:** talk to Master Oboro with a Kagetsune in the party (or anytime after `SAK_FOREST_DONE` for the tutor itself)   **Needs:** `SAK_FOREST_DONE`
**Reward:** teaches **Clone Dance** (Shadow move) to Kunikit-line Echoes. Kagetsune that knows Clone Dance Ascends into Hakuretsu on its next level up. Free the first time; 3 Smoke Pellets each time after.

> **OBORO:** "Ah, the child with good timing. And a Kagetsune! Four tails. Very nice."
> **OBORO:** "It can make two shadow copies. But it's missing the dance."
> **OBORO:** "Clone Dance is not a trick. It's a lesson. Your copies are only as strong as your teamwork."
> **OBORO:** "First, find me. I'll be one of three Oboros. The other two are clones."
> *(Three identical Oboros stand around the clearing, sipping tea. One of them is the real one.)*
> **OBORO 1:** "I am the real Oboro. My tea is hot."
> **OBORO 2:** "I am the real Oboro. My tea is cold."
> **OBORO 3:** "I am the real Oboro. I don't like tea."
> **{PLAYER} chooses:**
> - Oboro 1 → **OBORO:** "Correct! The real me always has hot tea. Clones can't make tea. It's a known problem."
> - Oboro 2 → *(POOF!)* "Wrong! Cold tea? Never. Try again."
> - Oboro 3 → *(POOF!)* "Wrong! I LOVE tea. That one was an insult."
> **OBORO:** "Now. Watch me dance. Then your Echo dances with me."
> *(A short rhythm game: copy 4 hand signs in order. Every mistake creates a goofy extra clone that falls over.)*
> **OBORO:** "Good. Good! Remember: a shadow alone is lonely. Shadows together are an army."
> **NARRATION:** {LEAD} learned **Clone Dance**!
> **OBORO (if Kage has returned, after `SAK_KAGE_DONE`):** "Kage helped me teach that one to the little ones. Took forever. Worth it."
> **OBORO (if a Hakuretsu is in the party):** "Seven tails! Now it needs the road, not the dojo. Let it lead your team for 10,000 steps."
> **OBORO:** "A ninja who walks in front learns every path. Then... well. You'll see nine tails."

**Result:** Clone Dance tutor available forever. Kagetsune knowing Clone Dance Ascends into Hakuretsu at its next level up. Oboro also explains Hakuretsu's walk (10,000 steps leading the party → Kyubirai).

---

### SAK-E03: "The Neon Hangar" (Frameheart → Titanframe)
**Type:** Evolution (landmark)
**Where:** the Neon Hangar's launch floor, Kizuna City   **Trigger:** level up a Frameheart anywhere inside the Neon Hangar   **Needs:** `SAK_CITY_SAVED`
**Reward:** Frameheart Ascends into Titanframe.

> *(A sign on the launch floor: "LAUNCH BAY 7. Old mech energy. Please do not lick the floor.")*
> **MECHANIC MIKA:** "See those glowing lines in the floor? Every mech that ever launched left a little energy behind."
> **MECHANIC MIKA:** "Frameheart Echoes LOVE it here. Level one up on this floor and watch its reactor go wild."
> **MECHANIC MIKA:** "Tip: train it on the Hangar's battle sim. Talk to the sim console."
> *(The sim console offers repeatable battles: Training Bot (Mechakko / Pilodyne / Frameheart at the tier level). Rewards: small EXP and Power Cells.)*
> *(When a Frameheart levels up in the Hangar:)*
> **NARRATION:** The old mech energy is flowing into Frameheart's heart reactor...!
> **MECHANIC MIKA:** "IT'S HAPPENING! Everybody get the camera!"
> **RIN (if `SAK_SEAL_2`, appears in the doorway):** "A Titanframe! On MY floor! Bolt, look! Our little cousin grew up!"
> **RIN:** "Tip, Echoweaver: a Titanframe wants a teammate. Level it with another Metal Echo in your party. Big things happen."

**Result:** Frameheart → Titanframe. Rin's tip covers Titanframe → Gattaigon.

---

### SAK-E04: "Where the Dusk Is Honest" (Kurozan → Tsukikage)
**Type:** Evolution (landmark)
**Where:** the Spirit Gate, Yuugure Shrine Town, at dusk (17:00 to 19:00)   **Trigger:** level up a Kurozan under the Spirit Gate at dusk   **Needs:** the Moonless Tunnel open (`SAK_SEAL_3`)
**Reward:** Kurozan Ascends into Tsukikage.

> **SHRINE KEEPER YUKO:** "The Spirit Gate stands between day and night. Between this side and the other."
> **SHRINE KEEPER YUKO:** "At dusk, the light is honest. It shows a swordsman exactly who they are."
> **SHRINE KEEPER YUKO:** "A Kurozan that grows here, at dusk, will see its true face. And put on a mask to honor it."
> **SHRINE KEEPER YUKO:** "...Don't worry. It's a very nice mask."
> **SHRINE KEEPER YUKO (any other time):** "Not yet. Come back when the sky turns orange. Or ring Kuro's Spirit Bell."
> *(When a Kurozan levels up under the gate at dusk:)*
> **NARRATION:** The dusk light falls through the Spirit Gate... Kurozan's blade begins to glow!
> **KURO (if `SAK_SEAL_4`):** "...Hm. Honest light. Honest blade. Good."

**Result:** Kurozan → Tsukikage. With the Spirit Bell (from SAK-C4), the player can call dusk at the gate once per day.

---

### SAK-E05: "Thirty Perfect Strikes" (Ravenin → Kurozan)
**Type:** Evolution (battle feat)
**Where:** Yuugure Shrine Town, the Crit Dojo   **Trigger:** talk to Swordmaster Itto   **Needs:** none (best after `SAK_SEAL_3`)
**Reward:** Crit Counter (key item: shows each Echo's critical hit count), Keen Lens (held item), and Itto's **Honing Stone** when a Ravenin reaches 30 crits (decorative; a trophy). Ravenin Ascends after landing its 30th critical hit, at the end of that battle.

> **ITTO:** "HAI! Welcome to the Crit Dojo! I am Swordmaster Itto! I have never missed a vital point!"
> **ITTO:** "...Except once. On a pumpkin. Long story."
> **ITTO:** "A critical hit is when an attack finds the exact right spot. It does extra damage!"
> **ITTO:** "Some moves find that spot more often. Some held items help. And some Echoes have sharp eyes."
> **ITTO:** "A Ravenin, for example. A wandering crow swordsman! It lives to land the perfect strike!"
> **ITTO:** "Land thirty critical hits with a Ravenin, and it will grow into something mighty!"
> **ITTO:** "Here. A Crit Counter. It keeps track. And a Keen Lens, so your Echo sees the vital points."
> *(Talk again any time:)*
> **ITTO (0 to 9 crits):** "Only {N}? Patience! A blade is sharpened one stroke at a time!"
> **ITTO (10 to 19):** "{N}! Your Ravenin's eyes are getting keen! Like a hawk! A crow-hawk!"
> **ITTO (20 to 29):** "{N}!! So close! I can hear its blade humming from here!"
> **ITTO (30, after the Ascension):** "THIRTY! PERFECT! A Kurozan stands before me! I must sit down. I'm emotional."
> **ITTO:** "Take this Honing Stone. For your trophy shelf. You don't have a trophy shelf? Get one."

**Result:** gets the Crit Counter and Keen Lens. Ravenin → Kurozan after its 30th critical hit.

---

## 9. NPC lines (SAK-N)

### SAK-N: Rift Gate Torii and the Torii Path
- *(Torii Path Challengers and their teams are in Section 14.)*
- **GATE KEEPER RYO:** "Welcome to Sakuraden! Mind the petals. They're slippery. I've fallen eleven times today."
- **GATE KEEPER RYO (after `SAK_SHARD`):** "The petals are pinker since the Taleshard came home. Still slippery. Twelve times now."
- **TRADE KID MIO:** "Where are you from? Another Realm? Do they have melon buns there? ...They DON'T?!"

### SAK-N: Petalfall Village
- **DAISUKE (Ramen Daisuke):** "Ramen is a hug in a bowl! Sit! Slurp! Slurping loudly is polite here!"
- **DAISUKE (after S05):** "Regular! Your usual: extra everything! Your Echoes eat free!"
- **GRANDMA FUMIKO:** "Come, sit on my porch. I have tea, cookies, and at least four legends."
- *(Petalfall's NPCs with Echoes, errands and the gauntlet are in Section 14. In the game the innkeeper is HANA and the Ink Shop clerk is KENJI; SAKI and KOJI below are their cousins who cover the late shift.)*
- **INN NURSE SAKI:** "Your Echoes are all healed! They're ready for the next episode!"
- **INK SHOP OWNER KOJI:** "Sakura Ink! Extra strong right here in Sakuraden. Pink, too. Very stylish."
- **KID HARU:** "I'm practicing my attack name. HYPER... MEGA... ULTRA... um... PUNCH! ...It needs work."
- **KID NATSU:** "Every time Haru shouts, birds fly away. He's scared all the birds out of the village."
- **FARMER ISAMU:** "Rice paddies are fine. Turnips are fine. My back is NOT fine. Ha ha!"
- **OLD MAN GENJI (the gossip):** "Did you hear? Hayate ate nine bowls yesterday. NINE. The man is a legend. Of stomachs."
- **OLD MAN GENJI (after `SAK_KAGE_DONE`):** "Did you hear? The ninja Admin quit and joined the ninja kindergarten! Sakuraden, I tell you!"
- **TIP-GIVER EMI:** "Tip! Echoes with a red headband want a 1-on-1 duel. Don't switch! They hate that!"
- **TIP-GIVER EMI (later):** "Tip! A Kaizenka gets its golden blaze by winning when it's nearly out of HP. Classic comeback!"
- **DOJO TWINS KAI and REI (after C1):** "We're Hayate's new students!" / "We're TERRIBLE!" / "Sensei says that's the best place to start!"
- **TARO (after C1):** "Thirty-three losses! ...And one win! YESTERDAY! I'm UNSTOPPABLE!"

### SAK-N: Blossom Road (trainers)
- **DOJO STUDENT KEN** (Kunikit Lv 8 / Shinobix 27 / Kagetsune 43): Before: "Battle me! For honor! And because I'm bored!" Defeat: "My honor! ...Is fine, actually. That was fun."
- **SCHOOL KID AOI** (Mewlet Lv 7 / Ribbonette 26 / Lunastra 42): Before: "I'm skipping cram school for this! Make it worth it!" Defeat: "Worth it! Totally worth it! Don't tell my mom!"
- **FISHER BOY JIRO** (Ottskip Lv 8 / Buccotter 27 / Stretchcap 43): Before: "I caught an Ottskip! It caught me first, technically." Defeat: "It's hugging its shell. That's how it says 'good game.'"
- **RONIN-IN-TRAINING SHO** (Fledgedge Lv 9 / Ravenin 28 / Kurozan 44): Before: "...I am a lone wolf. A lone crow. A lone... wolf-crow." Defeat: "...Lone wolf-crows can make friends, right?"

### SAK-N: Kagemori Forest and the Ninja Academy
- **SUZU:** "We're the Kagemori Shadows! The sneakiest kids in Sakuraden! ...Why are you looking at us? We're hiding!"
- **MOMO:** "I'm invisible right now. You can't see me. ...Can you see me? I'm behind the bamboo. The thin one."
- **KENTA:** "I wrote 'Secret Forest' on the entrance sign. I'm in charge of signs. I'm good at signs."
- **MASTER OBORO:** "Tea? Tea. Sit. A ninja's first lesson is patience. The second is snacks."
- **NINJA RIKO:** "The forest has a hundred traps. Ninety-nine are fake. The last one is a whoopee cushion."
- **NINJA GRANDPA TOBI:** "When I was young, we threw stars made of rice crackers. Then we ate them. Efficient!"
- **LOST HIKER:** "I've been lost for two days. It's beautiful here. I'm not even mad."
- **KAGE (after `SAK_KAGE_DONE`):** "...Hi. Don't make it weird. I'm just teaching. The kids call me Kage-sensei. It's... nice."
- **KAGE (after S08):** "Same time tomorrow, rival. I've been practicing a new smoke bomb. Pink smoke. The kids picked it."
- **Route trainer NINJA HAYATO** (Kunikit Lv 10 / Shinobix 29 / Kagetsune 45, Nightpip Lv 10 / Gadgebat 29 / Vigilbat 45): Before: "You can't see me! ...Wait, why are you walking toward me?" Defeat: "I was standing in a sunbeam. Rookie mistake."

### SAK-N: Kizuna City
- **NOODLE STALL HIROSHI:** "My sign is back! People can find my noodles again! By SIGHT this time!"
- **MONORAIL CONDUCTOR AYAKO:** "Next stop, Starfall Academy! Please hold the straps. And your Echoes."
- **ARCADE KID YUTO:** "I'm the arcade champion! In my age group! Of one! ...I'm still the champion!"
- **SALARYMAN TAKASHI:** "Work, sleep, work, sleep. Then I saw a giant robot fly over the city. Now I have DREAMS again."
- **MECHA CADET NORI:** "I'm going to be a pilot like Captain Rin! I've already crashed a shopping cart. Twice."
- **MECHANIC MIKA:** "Neon Hangar's open! Bring your Metal Echoes. Mind the floor. Mind the hot parts. Mind... everything."
- **OLD TETSU:** "Hrmph. You again. ...Want some tea? Don't tell anyone I offered."
- **INN NURSE MAYU:** "Healed and shiny! Your Echoes are ready for the next arc!"
- **INK SHOP OWNER JUN:** "Fine Ink, Gilded Ink, Sakura Ink! Ten percent off for anyone who saved the city lights!"
- **GOSSIP AUNTIE RIE:** "Did you hear? Captain Rin flew again! I cried. My neighbor cried. Her cat cried."
- **TIP-GIVER DAIKI:** "Tip! A Mechakko grows at Lv 20. But its next stage needs a Core Drive! Ask the old guy in the scrap yard!"
- **TIP-GIVER DAIKI (later):** "Tip! Titanframe combines when another Metal Echo is in the party. It gets LONELY."
- **Route trainer MECHA CADET NORIKO** (Mechakko Lv 14 / Pilodyne 30 / Frameheart 46, Tinkerbeetle Lv 14 / Rivetle 30 / Rivetle 46): Before: "Cadet Noriko, reporting for battle!" Defeat: "Cadet Noriko, reporting... for repairs."

### SAK-N: Starfall Academy
- **PRINCIPAL HOSHI:** "Welcome to Starfall Academy! Our motto: 'Shine bright, study hard, eat lunch on the roof.'"
- **TRANSFER STUDENT YUKI:** "I just transferred here. Everyone keeps saying it's 'the start of my story.' It's a little much."
- **CLASS REP SATO:** "No running in the halls! ...Unless it's dramatic. Then it's allowed."
- **SLEEPY STUDENT TOMO:** "Zzz... five more minutes... zzz... I'm dreaming of a training montage..."
- **HANA (after S03):** "I'm practicing every day. Next year's trophy is mine. Rival!"
- **KENJI (after S07):** "Friendship Bento! Your seat's always saved!"
- **MIRA'S FAN CLUB PRESIDENT AI:** "We are the Starlight Squad! Two hundred members! ...Well, eleven. But LOUD."
- **JANITOR GORO:** "I was at Mira's first concert. One of three people. Now I'm a fan club member. Number one."
- **Route trainer IDOL TRAINEE RUI** (Mewlet Lv 15 / Ribbonette 31 / Lunastra 47, Mochibun Lv 15 / Mortarabbit 31 / Mortarabbit 47): Before: "Watch my sparkle!" Defeat: "Sparkle... dimmed. Temporarily!"

### SAK-N: Shiokaze Harbor
- **CAPTAIN NANAMI:** "AHOY! Queen of the Bay, coming through! Mind my bathtub!"
- **SORA (Sun-Dango):** "Three for one hundred! Kuro gets them free, but don't tell him I told you."
- **FISHERWOMAN KIMI:** "The Ottskips steal my fish. I let them. They hug the fish. They don't even eat them."
- **HARBOR MASTER JO:** "Surfers need the Gear Seal. Otherwise you're just swimming. Very slowly."
- **OLD CAPTAIN SHIRO:** "I ate a strange fruit when I was young. Now I bounce when I fall down. Worth it."
- **INN NURSE KAI:** "Healed! And here's a seashell. Every guest gets a seashell. We have too many seashells."
- **INK SHOP OWNER TAMA:** "Salty air makes Ink stickier. Better Inscriptions! ...Probably. I made that up."
- **SEAGULL-WATCHER BEN:** "I'm counting seagulls. Four hundred and twelve. Four hundred and— they moved. Starting over."
- **Route trainer SWIMMER MINA** (Buccotter Lv 18 / 32 / Stretchcap 48, Spongelet Lv 17 / Soakster 31 / Soakster 47): Before: "Race you! In battle form!" Defeat: "You won the race AND the battle. Rude. Fun, though."

### SAK-N: Moonless Tunnel
- **LOST GLEIPUP'S FRIEND, HIKER OKI:** "There's a little frost-wolf pup in here. It came from Pantheos somehow. It's shivering but it won't leave."
- **SPELUNKER MEG** (Fledgedge Lv 20 / Ravenin 33 / Kurozan 49, Kunikit Lv 20 / Shinobix 33 / Kagetsune 49): Before: "Who turned off the lights?! Oh. It's a tunnel. Battle anyway!" Defeat: "Lights out for me."

### SAK-N: Yuugure Shrine Town
- **SHRINE KEEPER YUKO:** "Welcome to Yuugure. The town where the sun always takes its time setting."
- **GRANDMA TSUKI:** "The moon is pretty tonight. It's pretty every night. I check."
- **SWORDMASTER ITTO:** "HAI! Critical hits! Vital points! Pumpkins! Ask me about any of them!"
- **LANTERN MAKER HIDE:** "Every lantern here holds a wish. That one's mine: 'Fewer moths.' Not working."
- **TEA HOUSE OWNER CHIYO:** "Green tea for the tired. Hot cocoa for the brave. Both for the very tired and very brave."
- **STORYTELLER BOY JUN:** "Want to hear a scary story? *'Six lands below and one above...'* My grandma told me that."
- **STORYTELLER BOY JUN (cont.):** "*'...don't look up when the red light gleams.'* ...I always look up anyway. Never seen it."
- **STORYTELLER BOY JUN (after Lexa's cameo):** "Wait. You saw a red light? Over Final Arc Peak? ...I'm gonna look up EVERY night now."
- **INN NURSE AYA:** "Your Echoes are rested! Even the spooky ones look happy."
- **INK SHOP OWNER BUNTA:** "We sell Ink and incense. Don't mix them up. The Ink smells bad when burned."
- **SORA (dango cart, after C4):** "Kuro's here every dusk. For the dango. Obviously. Only the dango."
- **Route trainer RONIN DAIGO** (Ravenin Lv 22 / 35 / Kurozan 50, Duatpup Lv 21 / Sandjackal 34 / Sandjackal 49): Before: "...Draw." Defeat: "...Well drawn."

### SAK-N: Hinode Castle
- **CASTLE GUARD BOKU:** "Halt! State your business! ...Visiting? Snacks are in the second hall."
- **CASTLE GUARD BOKU (before `SAK_SEAL_4`):** "The Shogun receives only those with all four Sakuraden Seals. She's very busy. Mostly with mochi."
- **COURT POET HARUKI:** "Petals fall, I write a poem. Petals fall, I write another. I have four thousand poems."
- **HEAD CHEF NOBU:** "The Shogun's favorite? Strawberry mochi. She says it's 'for guests.' The guests never see it."
- **CASTLE CAT TAMA:** "Mrrow." *(It's a Mewlet. It sits on the throne when Akari isn't looking.)*
- **ARMOR POLISHER KENZO:** "I polish the Shogun's armor every morning. It's so shiny she can see her opponents' moves in it."
- **AKARI (after M07):** "Train hard, Echoweaver. Eat well. I'll see you at the Anthology."
- **AKARI (after `CREDITS_DONE`):** "You beat me fair. I'll be telling that story for years. With hand gestures."

### SAK-N: Final Arc Peak
- **CLIMBING GUARD MARU:** "The path is steep. Three Seals, minimum. Mountain rule." / *(after `SAK_SHARD`)* "The lanterns are lit again. I'm on lantern duty now. Best job ever."
- **Route trainer MOUNTAIN MONK SEIJI** (Buccotter Lv 24 / Stretchcap 37 / Stretchcap 51, Shinobix Lv 24 / Kagetsune 37 / Hakuretsu 51): Before: "At the top of the mountain, there's a lesson. Also a battle." Defeat: "The lesson was humility. Mine. Thanks."
- **Route trainer CLIMBER NAO** (Pilodyne Lv 24 / Frameheart 37 / Titanframe 51, Ravenin Lv 24 / Kurozan 37 / Tsukikage 51): Before: "Rocks, rope, robots! Let's go!" Defeat: "I'm gonna sit on this rock for a while."

---

## 10. Pageturner contacts

### Taro (added after SAK-C1)
- **Call 1:** "{PLAYER}! It's Taro! I did a thousand punches today! My arms fell off! ...Not really. But they feel like it!"
- **Call 2:** "I beat a trainer! A REAL one! He was eight. But he was a really strong eight! That's two wins!"
- **Call 3 (after `SAK_SHARD`):** "The whole Realm's pink again! Sensei says it's because of you. I say it's because of US. Promise, remember?"

### Ramen Daisuke (added after SAK-S05)
- **Call 1:** "Daisuke here! New special: Spicy Miso Volcano! Comes with a fire extinguisher! Ha ha! ...I'm serious."
- **Call 2:** "Heard you're battling a lot. Remember: no battle on an empty stomach! Come by! Free refills!"
- **Call 3 (if `SHARDS` ≥ 3):** "My cousin runs a noodle cart in another Realm! He says you saved it! The noodle family is proud!"

### Mira Starlight (added after SAK-C3)
- **Call 1:** "Hi hi hi! It's Mira! New song! It's about you! It's called 'Echoweaver Sparkle!' It's mostly sparkles!"
- **Call 2:** "Rin says Bolt dances in the hangar when my songs play. A ROBOT is my FAN. I'm crying."
- **Call 3 (after `SAK_KAGE_DONE`):** "Kage came to my concert! Sat in the back! Pretended not to clap! I SAW the clapping!"

### Kage (bonus, added after SAK-S08)
- **Call 1:** "...It's Kage. The kids made me call you. They said 'rivals call each other.' Is that true? ...Okay. Bye."

---

## 11. Evolution checklist

| Echo | Requirement | Where/how in this file (mission ID) |
|---|---|---|
| Goldenrai → Zenkaiyo | Level 55 after the "Limit Break" story chapter (`SAK_LIMIT_BREAK`) | Sensei Hayate's three trials on the Ichiban Steps (**SAK-E01**) |
| Kaizenka → Goldenrai | Comeback: win while under 10% HP (Lv 40+) | Tip from Emi in Petalfall and Hayate (**SAK-N**, **SAK-E01**) |
| Kagetsune → Hakuretsu | Knows the move Clone Dance | Master Oboro's move tutor, Kagemori Ninja Academy (**SAK-E02**) |
| Pilodyne → Frameheart | Use a Core Drive | Old Tetsu builds one in the Neon Hangar scrap yard (**SAK-S01**) |
| Frameheart → Titanframe | Level up at the Neon Hangar | Launch Bay 7 and its battle sim, Kizuna City (**SAK-E03**) |
| Titanframe → Gattaigon | Level up with another Metal-type in the party | Tip from Rin (**SAK-E03**) and Daiki (**SAK-N**) |
| Lunastra → Prismheart | Use a Moon Locket | Grandma Tsuki's locket at Tsukimi Pond (**SAK-S02**) |
| Prismheart → Seraphine | Level 51 while holding a Star Brooch | First prize, Starfall Talent Show (**SAK-S03**) |
| Ravenin → Kurozan | Land 30 critical hits | Swordmaster Itto's Crit Dojo and Crit Counter, Yuugure (**SAK-E05**) |
| Hakuretsu → Kyubirai | Walk 10,000 steps with it leading | Master Oboro's tip (**SAK-E02**) |
| Kurozan → Tsukikage | Level up at the Spirit Gate at dusk | The Spirit Gate, Yuugure; Spirit Bell from Kuro calls dusk (**SAK-E04**, **SAK-C4**) |
| Buccotter → Stretchcap | Surf 5,000 steps | Shiokaze Bay; tip from Captain Nanami (**SAK-S04**) |
| Stretchcap → Kaizotter | Use a Strange Fruit | Captain Nanami's treasure hunt (**SAK-S04**) |
| Ryuuden → Skycoil (Starbead line) | All 7 Blossom Beads in the Blossom Bead Case | Fumiko's Clue Book scavenger hunt (**SAK-P**) |
| Starbead (the Paragon itself) | Sakuraden Paragon Egg | Wishing Well wish, end of **SAK-P** |
| Kipkip (gift, for non-Kipkip starters) | Rival's Respect duel | Rooftop Lunch Club (**SAK-S07**) |
| Mewlet → Ribbonette, Kaizotter → Solbuccan | Max Bond | Bond items: Prayer Beads (**SAK-E01**); Bond checker is Grandpa Wren in `01` |

---

## 12. Notes for other files

- **New key items:** Headband (Rival's Respect marker), Fumiko's Clue Book, Blossom Bead Case + 7 Blossom Beads, Kage's Hood Scrap, Spirit Bell, Shogun's Fan (Anthology invitation token), Crit Counter, Rooftop Key, Kizuna monorail pass.
- **New evolution / held items:** Core Drive, Moon Locket, Star Brooch, Strange Fruit, Prayer Beads, Petal Charm, Shadow Scarf, Pirate Bandana, Glow Stick, Keen Lens, Honing Stone (trophy), Spirit Ramen, Moon Mochi, Bento Box, Rice Ball, Smoke Pellet, Power Cell.
- **New flags:** `SAK_ARRIVED`, `SAK_KAGE_MET`, `SAK_FOREST_DONE`, `SAK_CITY_SAVED`, `SAK_KAGE_1_BEATEN`, `SAK_KAGE_DONE`, `SAK_LIMIT_BREAK`, `SAK_PARAGON`, `SAK_BEADS_7`, `SAK_PACT_SHOUKAI`, `SAK_PACT_MAOURYN`.
- **Seal travel moves:** Fist = Cut, Gear = Surf, Star = Light, Blade = Climb. Follows the bible's travel-move rule (Section 3): a Seal whose move is already unlocked gives 500 coins instead. Sakuraden's routes only need these four moves.
- **Kage after the plot:** reformed in SAK-M06; helper teacher at Kagemori. In the Cutting Room (`01`, PRO-M09) a Redacted Copy fights in Kage's room and the real Kage arrives to help.
- **Kipkip** is not wild; the gift Kipkip in SAK-S07 is the only non-starter source.
- **Lexa's cameo** hints at the red light above the clouds (Seventh Realm myth).

---

## 13. The Expanded Sakuraden: new Echoes, NPCs, quests and gear

*Added 2026-11-28 with the 50 new Sakuraden families (`tools/expansion/sakuraden.py`, `ROSTER.md` after the Realm's first lines).* Everything above this section stays as it is. This section adds:

- **13.1** New sub-areas, and the new wild Echo table for all 50 families
- **13.2** New NPCs (tutors, shopkeepers, quest givers, trainers)
- **13.3** New side quests **SAK-S09 to SAK-S32**, including the optional 5-part **expansion arc**, "The Hiatus Files" (S09 to S13)
- **13.4** New evolution quests **SAK-E06 to SAK-E18**
- **13.5** **The Wardrobe**: wearable gear (a new system)
- **13.6** Item table, gear table and evolution checklist for the new families
- **13.7** Notes for other files and the engine

**Level rule:** same as Section 0. Trainer and Redactor teams below are written **Early / Mid / Late** (`SEALS` 0-5 / 6-11 / 12-24). A slash list like "Kabebit Lv 12 / Kabeguard 30 / Kyojinx 46" means: that slot is Kabebit Lv 12 in Early, Kabeguard Lv 30 in Mid, Kyojinx Lv 46 in Late.

**New flags at a glance:** `SAK_HIATUS_MET`, `SAK_LEDGER_SEALED` or `SAK_LEDGER_TORN`, `SAK_WALL_PROTECT` or `SAK_WALL_FREEDOM`, `SAK_ARCHIVE_DONE`, `SAK_HIATUS_DONE`, `SAK_SHELTERED_ONI` or `SAK_ONI_DRIVEN`, `SAK_WISH_CONTRACT`, `SAK_WISH_BRIGHT` or `SAK_WISH_CLOUDED`, `SAK_CARDS_5`, `SAK_CARDS_7`, `SAK_HERO_LICENSE`, `SAK_COOKOFF_WON`, `SAK_DIARY`, `SAK_IDOL_CLUB_SAVED`, `SAK_NATION_FOUNDED`, and the `ALIGN` changes listed in 13.7.

---

### 13.1 New sub-areas and where to find the new Echoes

#### The new sub-areas
| Place | Kind | Opens | What's there |
|---|---|---|---|
| **Hidamari Hill** | Meadow above Petalfall | From the start (a path behind Grandma Fumiko's house) | A sunny hilltop with a fishing pond, a picnic tree and an **old stone bus shelter** at the top. It rains here more than anywhere else (see the Noticeboard). Grandpa Tsuri fishes here |
| **Petalfall Rice Paddies** | Fields | From the start | Petalfall's south fields, where Blossom Road begins. Granny Ine's paddies. Frogs, scarecrows, very muddy boots |
| **Kabegaki Ward** | Old walled quarter, east of Kizuna City | After `SAK_CITY_SAVED` (monorail stop "Kabegaki Gate") | Three rings of old stone walls around a tiny market town. The **Ward Watch** guards it. A green moat, a gate tower, Alchemist Tenbin's workshop |
| **Kizuna Broadcast Tower** | Landmark in Kizuna City | After `SAK_SHARD` (expansion arc) | The city's tall TV tower. The Station Chief's office, the roof antenna and, under it all, **the Rerun Archive** (a dungeon of old episode reels) |
| **Café Kumo** | Shop in Kizuna City's back alleys | After `SAK_CITY_SAVED`, open 20:00 to 04:00 | A tiny night café. Coffee smell, quiet music, one shy owner |
| **Tsukiyu Spirit Baths** | Landmark in Yuugure Shrine Town | After `SAK_SEAL_3`, open only at night | A steaming wooden bathhouse for spirits. Paper lanterns, floating lily pads, very polite ghosts |
| **Yukimi Highlands** | Snowy plateau | Side path in the Moonless Tunnel (needs **Light**, `SAK_SEAL_3`) | A white plateau on the lower slopes of Final Arc Peak. A frozen pond, a campground, rocks full of hermit crabs. **It snows here every night**, and all day during Snow Weeks (Noticeboard) |

*(Map note: Kabegaki Ward, the Broadcast Tower and Café Kumo are reached with no travel move. Yukimi Highlands needs only Light. Every new area follows the bible rule: Sakuraden routes need only Sakuraden's own Seal moves.)*

#### Level bands for the new wild Echoes
Wild levels still follow Section 0. New Echoes use one of three bands inside each tier:

| Band | Early | Mid | Late |
|---|---|---|---|
| **A** (common, early places) | Lv 5 to 10 | Lv 24 to 28 | Lv 40 to 44 |
| **B** (mid places) | Lv 10 to 15 | Lv 28 to 32 | Lv 44 to 48 |
| **C** (rare or far places) | Lv 14 to 18 | Lv 32 to 36 | Lv 48 to 52 |

A red headband in the "How" column means **Rival's Respect**: Ink is greyed out; win a fair 1-on-1 duel and it joins you (see SAK-M02).

#### Where each new family first appears
| # | First stage | Where | How | Band / level |
|---|---|---|---|---|
| 1 | **Kabebit** | Kabegaki Ward, on top of the walls | Wild, red headband | B. Also a gift (Lv 15) from Wardkeeper Toride in SAK-S11 if you have none |
| 2 | **Kizutachi** | Kagemori Forest, daytime, near the training logs | Wild (rare) | A |
| 3 | **Tsugibun** | Kizuna City outskirts, by the basketball court | Wild | A |
| 4 | **Mugenko** | Yukimi Highlands, on the cliff edge | Wild (rare), red headband | C |
| 5 | **Tsurikko** | Hidamari Hill pond | Fishing | A |
| 6 | **Rengolin** | Neon Hangar scrap yard | Wild | B |
| 7 | **Kakkingo** | Shiokaze Harbor beach | Wild (it strikes a pose before battle) | B |
| 8 | **Ippanmo** | Top of the Hinode Castle wall | Special encounter, **SAK-S29** | Lv 20 / 38 / 54 |
| 9 | **Shizupuff** | Shiokaze Bay | Fishing (Surf out past the pier) | B |
| 10 | **Yankatoo** | Yuugure fields near the Spirit Gate, night | Wild | B |
| 11 | **Kibamaru** | Kagemori Forest, night | Wild | A |
| 12 | **Kuwabot** | Neon Hangar back bays | Wild | B |
| 13 | **Syncotl** | Neon Hangar coolant pool | Fishing | B |
| 14 | **Dougukoa** | Inventor Pipi's garage, Kizuna City | Gift (Lv 15), **SAK-S19** | Lv 15 |
| 15 | **Tsubajet** | Blossom Road, in the sky over the paddies | Wild (flying shadows) | A |
| 16 | **Spinoose** | Yuugure Shrine Town streets | Wild, red headband | B |
| 17 | **Mahoram** | The Wishing Well, Petalfall, at night | Special encounter, **SAK-E07** | Lv 12 / 28 / 44 |
| 18 | **Futapen** | Yukimi Highlands frozen pond | Wild, always in pairs (a wild Double Battle; Ink one, the other waddles off) | B |
| 19 | **Fudalet** | Card-keeper Kotone, Petalfall | Gift (Lv 10), **SAK-S14** | Lv 10 |
| 20 | **Tobikko** | Blossom Road, sandy riverbank | Wild | A |
| 21 | **Dankuroo** | Kizuna City outskirts basketball court | Wild, red headband | A |
| 22 | **Ringobat** | Petalfall apple orchard, night | Wild | A |
| 23 | **Koorine** | Yukimi Highlands frozen pond | Wild | B |
| 24 | **Togeko** | Ichiban Steps | Wild | B |
| 25 | **Kekihamu** | Starfall Academy courtyard, after school (15:00 to 18:00) | Wild | A |
| 26 | **Campmot** | Yukimi Highlands campground | Wild | B |
| 27 | **Kokorisu** | Kizuna City park | Wild | A |
| 28 | **Yuujinuki** | Yuugure shrine grounds, dusk | Wild (the statues wake at dusk) | B |
| 29 | **Nitoret** | Kizuna arcade (it jumps out of a game cabinet) | Wild | B |
| 30 | **Kaerimu** | Moonless Tunnel | Wild | B |
| 31 | **Purumu** | Petalfall Rice Paddies, puddles after rain | Wild | A |
| 32 | **Bakuzura** | Blossom Road tall grass (small pops of smoke) | Wild | A |
| 33 | **Tatekame** | Kabegaki Ward moat | Wild (Surf not needed; it walks the banks) | B |
| 34 | **Kiseikani** | Shiokaze Harbor tide pools, night | Wild | B |
| 35 | **Mukaru** | Kizuna City back alleys, night | Wild | B |
| 36 | **Tenotora** | Starfall Academy hallways | Wild, red headband | A |
| 37 | **Hagureko** | Petalfall Village, outside the Twelve Stones shrine | Wild | A |
| 38 | **Tabijika** | Hidamari Hill meadow | Wild (rare, 5%) | A |
| 39 | **Hochoret** | Kizuna City, Ramen Yatai row (it steals scraps) | Wild | A |
| 40 | **Nabezumi** | Moonless Tunnel | Wild | B |
| 41 | **Mejiru** | Starfall Academy rooftop garden | Wild | A |
| 42 | **Hoshizara** | Shiokaze Bay, night | Wild (Surf) | B |
| 43 | **Sakasagi** | Yuugure river bank | Wild, red headband | B |
| 44 | **Ikusapuff** | Shiokaze Harbor sea cliffs (Gull Rock) | Wild | B |
| 45 | **Tabirou** | Shiokaze Harbor docks, night | Wild | B |
| 46 | **Kujirakko** | Shiokaze Bay, deep water east of the pier | Wild (Surf) | B |
| 47 | **Moriwom** | Hidamari Hill, by the old bus shelter, **rain only** | Wild | A |
| 48 | **Omotekura** | Tsukiyu Spirit Baths | Special encounter, **SAK-S28** | Lv 22 / 38 / 52 |
| 49 | **Yadoshiro** | Yukimi Highlands rocks | Wild | B |
| 50 | **Hokihari** | Shiokaze Harbor rooftops and the post office | Wild | B |

*(Wild battles in the new areas also show later stages at Mid and Late tier, at a lower rate: e.g. Kabeguard on the Kabegaki walls, Nagaretachi in Kagemori, Gogomingo on the beach.)*

---

### 13.2 New NPCs

Each new NPC has a verbal habit (bible, Section 1). Quest lines are in 13.3 and 13.4; these are their everyday lines.

#### Inspector Hiatus — Redactor, Kizuna Broadcast Tower (expansion arc villain)
*A tall, thin Redactor with a TV-screen visor that shows "PLEASE STAND BY." Carries a clipboard called the Program Schedule. Talks like a late-night TV announcer. Not cruel: scared of endings. Redeemable (SAK-S13).*
> **HIATUS:** "We interrupt this adventure for an important announcement."
> **HIATUS:** "Your favorite story has been placed... on hiatus."
> **HIATUS:** "Hiatus means a break. A long break. A forever break."
> **HIATUS:** "Please stand by. Forever. Thank you for watching."

#### Grunts Static, Filler and Laugh-Track — Hiatus's crew
*Three Redactor Grunts in grey hoodies with antenna caps. Static fizzes when nervous. Filler repeats what others just said. Laugh-Track laughs at the wrong moments.*
> **STATIC:** "Kzzt. You're not supposed to be on this channel."
> **FILLER:** "Yeah! Not supposed to be on this channel!"
> **LAUGH-TRACK:** "HA HA HA HA! ...Sorry. It's a reflex."

#### Station Chief Oto — Kizuna Broadcast Tower
*Runs the city's TV station. Wears headphones around her neck at all times. Counts down before every sentence.*
> **OTO:** "In three, two... Welcome to Kizuna Broadcast Tower!"
> **OTO:** "In three, two... Every show in Sakuraden goes out from this antenna."
> **OTO (after `SAK_HIATUS_DONE`):** "In three, two... We're back on the air. And this time, we're airing endings."

#### Wardkeeper Toride — Kabegaki Ward gate tower
*Captain of the Ward Watch. Huge, gruff, gentle with kids. Knocks on the wall before he speaks, "to check it's still there."*
> *(knock knock)* **TORIDE:** "Still there. Good. Welcome to Kabegaki Ward."
> **TORIDE:** "Three walls, one town. We built them to keep out the blank. They keep out the wind, too."
> **TORIDE:** "Some say walls make you safe. Some say walls make you small. I say: wipe your feet."

#### Scout Hagane — Kabegaki Ward walls (trainer)
*A young Ward Watch scout who zips between rooftops on grappling lines. Fierce, impatient, always looking past the wall.*
> **HAGANE:** "Beyond the third wall there's a whole world. I want to see ALL of it."
> **HAGANE:** "Toride says 'not yet.' Toride always says 'not yet.'"
> **BATTLE:** Scout Hagane (Kabebit Lv 12 / Kabeguard 30 / Kyojinx 46, Tatekame Lv 11 / Gokame 29 / Jihikame 45)
> **HAGANE (if you win):** "...You fight like someone who's been past a LOT of walls."

#### Alchemist Tenbin — Kabegaki Ward, the Brass Workshop
*Gentle old pangolin-keeper with chalk dust on everything. Weighs every word on a tiny scale on his desk before saying it. Says "Balanced!" when happy.*
> **TENBIN:** "Hmm. A visitor. That's one guest... and one cup of tea. Balanced!"
> **TENBIN:** "You can't make something from nothing. Every gift asks for a gift back."
> **TENBIN:** "That's not a rule of magic, child. It's a rule of friendship."

#### Card-keeper Kotone — Petalfall Village, outside the Ink Shop
*An eleven-year-old with a satchel of glowing blank cards and a sugar-glider-shaped hair clip. Narrates her own life like a magical girl show, then gets embarrassed.*
> **KOTONE:** "Card-keeper Kotone, on duty! ...I made up that title. It's still official."
> **KOTONE:** "My grandma's cards flew away in a storm. Seven of them. Each one holds a little weather spirit."
> **KOTONE:** "Every time I find one, I do a pose. You don't have to watch. ...You can watch."

#### Examiner Gantetsu — Kizuna City, the Hero Office (next to the monorail station)
*A retired hero, very large, very loud, terrible at desks. Gives every applicant a thumbs-up, even when they fail.*
> **GANTETSU:** "WELCOME, APPLICANT! Are you here for the Hero License exam?!"
> **GANTETSU:** "A hero isn't the strongest person in the room. It's the first one to help."
> **GANTETSU:** "Also you have to pass a written test. I hate the written test. I wrote it."

#### Inventor Pipi Kurogane — Kizuna City, the garage under the monorail
*Nine years old. Goggles on her forehead, a screwdriver in every pocket. Says "From tomorrow!" about every invention.*
> **PIPI:** "This is my Tomorrow Clock! It tells you what time it'll be TOMORROW!"
> **PIPI:** "...It's always the same time as today, but tomorrow. Still useful!"
> **PIPI:** "From tomorrow, everyone will have one!"

#### Posemaster Kirari — Shiokaze Harbor beach
*Tall, sparkly, never stands normally. Every line comes with a pose. Rates other people's poses out of ten.*
> **KIRARI:** *(one knee up, arm twisted behind head)* "Ah! A newcomer! Your pose... is a two."
> **KIRARI:** "A pose is a promise to the world! It says 'Here I am! Behold me!'"
> **KIRARI:** *(holding a new pose)* "This one is called 'Seagull at Sunset.' It hurts my back."

#### Gardener Himari — Yuugure Shrine Town, the sunflower lot behind the tea house
*Cheerful farmer in a big straw hat. Talks to her flowers by name. Every sentence ends with a little hum.*
> **HIMARI:** "Good morning, Sunny! Good morning, Goldie! Good morning, Kevin! ...Mm-hm."
> **HIMARI:** "Sunflowers always turn to face the light. I think we should too. Mm-hm."

#### Ume, the Well Frog — the Wishing Well, Petalfall (night only)
*An old, glowing frog spirit who lives at the bottom of the Wishing Well. Very polite. Croaks between words. Grants exactly one wish per Echo and takes wishes seriously.*
> **UME:** "Good evening. *ribbit.* You may call me Ume. Grandma Fumiko calls me 'the frog.'"
> **UME:** "A wish is a seed, child. *ribbit.* What grows depends on how you tend it."
> **UME:** "I never trick anyone. *ribbit.* But wishes can still go wrong. That is why they need friends."

#### Hunter Sakaki — Kagemori Forest, the east watchtower
*A stern swordsman who guards the Ninja Academy at night. Has never smiled in public. Secretly feeds stray Echoes.*
> **SAKAKI:** "The forest is dangerous after dark. Go home. ...Here. Take a rice ball first."
> **SAKAKI:** "I protect the little shadows at the academy. Nothing gets past my tower."
> **SAKAKI (after `SAK_SHELTERED_ONI`):** "...The horned one is still asleep in the box. I checked. Twice. Don't tell anyone."

#### Grandma Kiku — Yuugure tea house, the corner table
*Tea house regular and the best flower-card player in Sakuraden. Shuffles cards while she talks. Pretends to lose on purpose to kids, then wins anyway.*
> **KIKU:** "Flower cards! Twelve months, forty-eight cards. Pick one, dear."
> **KIKU:** "Ooh, the Willow in Rain. A lucky card. For me."
> **KIKU:** "My late husband carved a card of the sun from cedar. It glows at dawn. Win it if you can!"

#### Swordsmith Kanetsugu — Yuugure Shrine Town, the forge by the river
*Silent smith who answers in hammer strikes: one for yes, two for no, three for "come back tomorrow." Speaks only when a blade is finished.*
> **KANETSUGU:** *(clang)*
> **KANETSUGU:** *(clang clang)*
> **KANETSUGU (when a blade is done):** "...A blade is a question. Who holds it is the answer."

#### Old Shieldbearer Kamejii — Kabegaki Ward moat
*Ancient tortoise-keeper who sits on the moat wall fishing with no hook. Grumbles, but gives good advice.*
> **KAMEJII:** "Bah. Young people. Always rushing. A shell doesn't grow in a day."
> **KAMEJII:** "I was betrayed once. By a friend. I carried it like a stone for forty years."
> **KAMEJII:** "...Then I put the stone down. My back has never felt better."

#### Ronin Elder Sakon — Yuugure river bank, under the old willow
*A white-haired wandering swordsman with a scar across his hat. Kind, slow, sad eyes. Says "Hm, hm" when he agrees.*
> **SAKON:** "Hm, hm. A young traveler. Sit, if you like. The river doesn't charge."
> **SAKON:** "Long ago, my blade was fast. Too fast. Now I use it to cut carrots."

#### Granny Ine — Petalfall Rice Paddies
*Tiny, strong, always ankle-deep in mud. Calls everyone "sprout." Hums planting songs.*
> **INE:** "Mind your boots, sprout! The paddies eat boots. I've lost six."
> **INE:** "You can't hurry rice. You plant it, you wait, you plant some more."

#### Raider Captain Ryuga — Gull Rock, Shiokaze Harbor (sea cliffs)
*A loud sea-raider with a horned helmet and a ship that's too small for him. Loves battles, hates losing, sulks for hours. Not a Redactor, just grumpy.*
> **RYUGA:** "HAAR! Another challenger for Captain Ryuga!"
> **RYUGA:** "I've never forgiven anyone who beat me. Not once! I keep a LIST."
> **BATTLE:** Raider Captain Ryuga (Ikusapuff Lv 14 / Senpuff 31 / Fukushupuff 47, Kujirakko Lv 13 / Kujirakan 30 / Kujirakan 46, Tabirou Lv 13 / Karirou 30 / Ginkarou 46)
> **RYUGA (if you win):** "...Your name's going on the list. At the TOP."

#### Grandpa Tsuri — Hidamari Hill pond
*An old fisherman who's been "about to catch the big one" for fifty years. Laughs from his belly. Calls everyone "kiddo."*
> **TSURI:** "Shh, kiddo. The big one's right there. I can feel it."
> **TSURI:** "...Nope. Gone. Ha ha! That's fishing. That's life!"

#### Voice Coach Hibiki — Starfall Academy music room
*Mira Starlight's old singing teacher. Speaks in perfect pitch, sometimes literally singing her sentences. Taps a tuning fork on everything.*
> **HIBIKI:** *(ting!)* "Ahhh. That doorframe is an A. Lovely."
> **HIBIKI:** "Every Echo has a voice. Some just haven't found the right song."

#### Stats Club President Kazuha — Starfall Academy library, back table
*Quiet girl with three calculators and a pencil behind each ear. Loves numbers more than people, but loves people a lot.*
> **KAZUHA:** "Did you know your {LEAD} has blinked four thousand times today? I estimate."
> **KAZUHA:** "Numbers don't lie. People lie. Numbers just... wait for you to look."

#### Fireworks Master Dondon — Blossom Road, a shed full of fireworks by the river
*Retired fireworks maker with singed eyebrows and a very loud voice, because of the fireworks.*
> **DONDON:** "WHAT? OH, A VISITOR! WELCOME!"
> **DONDON:** "A GOOD FIREWORK GIVES EVERYTHING IN ONE BIG BLOOM! THEN IT RESTS! LIKE ME!"

#### Tailor Nuiko — Petalfall Village, the shop "Hanagasa Tailors"
*Sakuraden's best tailor, with pins in her mouth at all times. Measures everyone with her eyes. Says "Fits like a story!"*
> **NUIKO:** "Mmf! Hold still. You're a medium. A medium hero."
> **NUIKO:** "Clothes tell people who you are before you say a word. Fits like a story!"

#### Café Owner Kumo — Café Kumo, Kizuna City back alleys (20:00 to 04:00)
*Shy, quiet, drapes a dish towel over one shoulder. Only talks to customers while polishing a cup.*
> **KUMO:** "...Welcome. Sit anywhere. ...Anywhere is fine."
> **KUMO:** "The night shift gets tired. Coffee is a small light. ...I like small lights."

#### Bounty Broker Ginko — Shiokaze Harbor, the noticeboard shack on the docks
*Sharp-eyed, chews on a toothpick-shaped licorice stick, talks fast and slangy. Runs the Harbor's "favor board."*
> **GINKO:** "Name's Ginko. Got a problem? I've got a poster for it."
> **GINKO:** "Bounties here aren't for bad guys. They're for lost cats, stolen pies and noisy neighbors."

#### Postmistress Kaede — Shiokaze Post Office
*Runs the post office with a hedgehog courier team. Organized, kind, has a bell on her pen.*
> **KAEDE:** "Every letter is a little story going somewhere. *ding!*"
> **KAEDE:** "Our couriers fly brooms. Small brooms. Very small hedgehogs."

#### Bath Keeper Oyu — Tsukiyu Spirit Baths, Yuugure (night)
*Warm, round, sleepy bath keeper with a towel on her head. Welcomes every spirit with the same bow, no matter how strange.*
> **OYU:** "Welcome, welcome. Shoes off. Worries off. Tails in the basket."
> **OYU:** "Every guest is a guest. Even the ones who don't have a face. Especially them."

#### Camper Fuyumi — Yukimi Highlands campground
*Loves winter camping alone. Very cool and calm until someone mentions food, then she gets very excited.*
> **FUYUMI:** "Camping alone is peaceful. Just me, the snow and a hot pot."
> **FUYUMI:** "...Camping with friends is also nice. More hot pot. That's math."

#### Tofu Maker Bunji — Ichiban Steps, the tofu shop at the bottom
*Sleepy, half-lidded eyes. Delivers tofu up the Steps every dawn and has never spilled a drop. Says "Mm" a lot.*
> **BUNJI:** "Mm. Tofu's fresh. Want some? Mm."
> **BUNJI:** "The trick to the Steps? Don't rush. Just... flow. Mm."

#### Volleyball Captain Takane — Starfall Academy gym
*Short, loud, jumps when excited (which is always). Loves Double Battles more than anything.*
> **TAKANE:** "Two players! One net! ZERO giving up!"
> **TAKANE:** "Jumping high isn't about how tall you are. It's about how hard you push off!"

#### Old Traveler Towa — Hidamari Hill, the picnic tree
*A calm woman with silver hair who looks young and old at the same time. Has traveled with many parties. Speaks slowly and remembers everything.*
> **TOWA:** "I've seen this hill a thousand springs. It's never once looked the same."
> **TOWA:** "My old friends are gone traveling now. I still talk to them. They don't mind."

#### Ace Pilot Shiden — Neon Hangar, Launch Bay 3
*The Hangar's top test pilot. Silver flight jacket, cool sunglasses, very competitive with Captain Rin (they're best friends).*
> **SHIDEN:** "Rin flies with heart. I fly with math. We both crash sometimes."
> **SHIDEN:** "A machine is only as good as its pilot's stubbornness."

#### Spirit Kid Nanashi — Yuugure, the Spirit Gate steps (dusk)
*A see-through spirit child in a too-big kimono who has forgotten their own name. Cheerful anyway. Introduces themselves as "Nanashi," which means "no name."*
> **NANASHI:** "Hi! I'm Nanashi! That's not my name. It's my nickname for not having a name!"
> **NANASHI:** "I'll remember someday. It's on the tip of my tongue. My see-through tongue."

#### Idol Club President Utako — Starfall Academy, the old club room
*Big dreams, small club (just her). Talks in exclamation points and writes song lyrics on her arm.*
> **UTAKO:** "Welcome to the Idol Club! Members: me! Fans: also me!"
> **UTAKO:** "If we don't have six members by Friday, the club closes. Forever! ...Join?"

#### Vice Principal Kirin — Starfall Academy, main office
*Strict but fair. Long neck, longer to-do list. Hands out the Stellar Badge for students who show "brains, heart and guts."*
> **KIRIN:** "Walk, don't run. Unless someone needs help. Then run."
> **KIRIN:** "A Stellar Badge isn't for the smartest student. It's for the one who uses smarts kindly."

#### Fan Club Kid Pochi — Hinode Castle, outer wall
*Six-year-old with a hand-drawn "Hero Fan Club" sash. Follows a bored mole rat around everywhere.*
> **POCHI:** "That's my hero up there! It beat every castle guard! With ONE punch each!"
> **POCHI:** "It's so strong it's sad. Can you make it un-sad?"

#### Stonekeeper Mochizuki — Petalfall Village, the Twelve Stones shrine
*Keeper of a small shrine ringed by twelve animal statues. Soft-spoken. Always sets out one extra cup of tea "for whoever's left out."*
> **MOCHIZUKI:** "Twelve stones, twelve animals. The old story says a thirteenth was late to the party."
> **MOCHIZUKI:** "So I keep a thirteenth cup. Nobody should be left out of tea."

#### Dungeon Chef Mogu — Moonless Tunnel, a cooking camp in the side cave
*Cheerful adventurer-cook who lives in the tunnel. Wears a pot as a helmet. Rates every wild Echo by "how good it smells" (she never actually cooks Echoes, only mushrooms and moss).*
> **MOGU:** "Welcome to Mogu's Tunnel Kitchen! Today's special: glowing mushroom stew!"
> **MOGU:** "Tunnels are scary. Tunnels with soup are cozy. That's science."

#### Light Music Club and Tea Club — Starfall Academy
- **TEA CLUB PRESIDENT KANOKO:** "Tea and cake! The two pillars of club life! Moon Mochi, 300 coins each!" *(sells Moon Mochi any time after `SAK_CITY_SAVED`)*
- **LIGHT MUSIC CLUB DRUMMER TAKU:** "We practice twenty minutes, then eat cake for an hour. It's a balanced schedule."

#### New route trainers
*(Defeat lines in parentheses. All use the Section 0 tiers.)*
- **WALL SCOUT ISAO**, Kabegaki Ward (Kabebit Lv 13 / Kabeguard 30 / Kabeguard 46, Rengolin Lv 12 / Transgolin 29 / Transgolin 45): "The wall is my home! And my gym!" ("...And now my nap spot.")
- **SCHOOL KID MEGU**, Starfall Academy (Kokorisu Lv 10 / Supairisu 27 / Kazokurisu 43, Kekihamu Lv 10 / Gitahamu 27 / Rokkuhamu 43): "I already know what move you'll pick. ...Kidding! I have no idea!" ("I SHOULD have known.")
- **SKATER YUZUKI**, Yukimi Highlands (Koorine Lv 15 / Swanspin 32 / Kinswan 48, Futapen Lv 14 / Kyuapen 31 / Kirapen 47): "Watch my spin! It's my best spin! It's my only spin!" ("I fell. Gracefully, though.")
- **BALLER JUNPEI**, Kizuna basketball court (Dankuroo Lv 9 / Rebakuroo 27 / Tensaikuroo 43, Tsugibun Lv 9 / Inheribit 27 / Sparkhare 43): "Rebound battle! Whoever wants it more wins!" ("You wanted it more. I respect that.")
- **NIGHT OWL MIKADO**, Kizuna back alleys at night (Mukaru Lv 14 / Kakumuka 31 / Shiromuka 47, Ringobat Lv 13 / Shinikomori 30 / Shinikabat 46): "The city's different at night. Quieter. Spookier. Better coffee." ("I'm going to Café Kumo to think about my life.")
- **GAMER SHIRO-KUN**, Kizuna arcade (Nitoret Lv 13 / Nitoblade 30 / Nitolord 46, Kaerimu Lv 12 / Modorimu 29 / Jikanmu 45): "Insert coin to battle! ...You don't need a coin. I just like saying it." ("Game over. Continue? ...Please say yes.")
- **SHRINE ACOLYTE HOTARU**, Yuugure at dusk (Yuujinuki Lv 14 / Ookinuki 31 / Ookinuki 47, Yankatoo Lv 13 / Reikatoo 30 / Makaitoo 46): "The spirits are watching. Let's give them a good show." ("They're clapping. Ghostly clapping. It's very quiet.")
- **SURF COOK HAJIME**, Shiokaze Bay (Hochoret Lv 14 / Shefuret 31 / Gokuret 47, Shizupuff Lv 13 / Kanjopuff 30 / Hyakupuff 46): "I cook on my surfboard! The sea adds the salt!" ("The soup fell in the sea. Again.")
- **DRIFT KID KAZE**, Ichiban Steps at night (Togeko Lv 16 / Togedrift 33 / Togekami 49, Tsubajet Lv 15 / Swiftroid 32 / Hanegaroid 48): "First one down the Steps wins!" ("You took the inside line. Clean.")
- **TUNNEL DELVER RIKU**, Moonless Tunnel (Nabezumi Lv 15 / Nabeyoroi 32 / Nabeou 48, Purumu Lv 14 / Kuipuru 31 / Kunipuru 47): "I've mapped every inch of this tunnel. Twice. In the dark." ("I'll draw you on my map. As a big scary X.")
- **TRAVELING SWORDSWOMAN AYAME**, Blossom Road (Spinoose Lv 10 / Scratchoose 27 / Himawoose 43, Kizutachi Lv 9 / Nagaretachi 27 / Hinotachi 43): "My blade spins! My feet spin! Everything spins!" ("...I'm dizzy. That's on me.")
- **HILL WATCHER SORAO**, Hidamari Hill (Moriwom Lv 8 / Amawom 26 / Kamiwom 42, Tabijika Lv 9 / Eienjika 27 / Kiokujika 43): "I come here to watch the clouds. They're slow. Like me." ("...Good battle. I'll watch the clouds now.")

---

### 13.3 New side quests

#### The expansion arc: "The Hiatus Files" (SAK-S09 to SAK-S13, optional)
After Kage quits (SAK-M06), one Redactor stays behind: **Inspector Hiatus**, who works "the late shift." The Editor erased Sakuraden's main story. Hiatus was told to handle the **reruns**: the many smaller stories that live in Sakuraden's corners, the ones the new Echoes come from. His plan: put every one of them **on hiatus**, so no story in Sakuraden ever airs again. The arc is optional, runs after `SAK_SHARD`, and can be played before or after the Interludes. Kage helps.

---

### SAK-S09: "Please Stand By" (expansion arc, part 1 of 5)
**Type:** Side (expansion arc)
**Where:** Kizuna City → Kizuna Broadcast Tower   **Trigger:** enter Kizuna City after `SAK_SHARD`; every screen in the city shows "PLEASE STAND BY"   **Needs:** `SAK_SHARD`
**Reward:** Gilded Ink x3, Tower Pass (key item: opens the Broadcast Tower). Sets `SAK_HIATUS_MET`.

> *(Kizuna City. Every billboard, TV and arcade screen shows the same grey card: "PLEASE STAND BY." A soft hum fills the street.)*
> **NOODLE STALL HIROSHI:** "My cooking show! I was watching my own cooking show! It's GONE!"
> **ARCADE KID YUTO:** "All the games say 'stand by'! I've been standing by for an HOUR!"
> *(A Tsubajet flies past overhead. For one second, it flickers grey, like a bad signal. Then it's fine again.)*
> **{PLAYER} chooses:**
> - "Did that Echo just... flicker?" → *(Another one flickers. A Kekihamu in a shop window goes grey and back.)*
> - "Where's the signal coming from?" → *(Every antenna in the city points at the tall tower downtown.)*
> *(A woman in big headphones runs out of the Broadcast Tower lobby.)*
> **OTO:** "In three, two... HELP! Sorry. I'm Oto, the Station Chief. Someone took over my tower!"
> **OTO:** "Grey hoodies. Antenna hats. They're sending a 'stand by' signal to the whole Realm."
> **OTO:** "And it's not just screens. Look. The little Echoes are flickering."
> **OTO:** "The signal is putting stories on pause. If it runs all night... they might stay paused."
> **OTO:** "Here's a Tower Pass. The elevator's locked, so it's stairs. Forty floors. Sorry."
> *(The stairwell. On floor 10, two Grunts are eating takeout under a "PLEASE STAND BY" banner.)*
> **STATIC:** "Kzzt. Visitor. Visitor on the stairs."
> **FILLER:** "Yeah! Visitor on the stairs!"
> **STATIC:** "You can't come up. The Inspector is broadcasting."
> **BATTLE:** Grunt Static (Syncotl Lv 13 / Kidotl 31 / Bousotl 47, Kiseikani Lv 13 / Kiseiclaw 30 / Kyoseikani 46)
> **STATIC (if you win):** "Kzzzzt. That was... a strong signal."
> **BATTLE:** Grunt Filler (Ringobat Lv 13 / Shinikomori 30 / Shinikabat 46, Kaerimu Lv 13 / Modorimu 30 / Jikanmu 46)
> **FILLER (if you win):** "I lost! ...Did I already say that? I feel like I say things twice."
> *(Floor 40: the roof. A huge antenna glows grey. A tall Redactor with a TV-screen visor stands at a control desk.)*
> **HIATUS:** "We interrupt this adventure for an important announcement."
> **HIATUS:** "Good evening. I am Inspector Hiatus. Redactors, late-night department."
> **HIATUS:** "You fixed the main story. Congratulations. Kage quit. Very touching."
> **HIATUS:** "But Sakuraden has hundreds of little stories. In alleys. In clubs. In rice paddies."
> **HIATUS:** "Reruns. Late-night shows. Odd little episodes nobody finishes."
> **HIATUS:** "I am placing them all... on hiatus."
> **{PLAYER} chooses:**
> - "What's a hiatus?" → **HIATUS:** "A break. A long one. Like when a show stops and never comes back."
> - "Why would you do that?" → **HIATUS:** "Because when a show stops, you never have to see it end. Nobody gets sad."
> **HIATUS:** "Think of it as a kindness. No endings. No goodbyes. Just... stand by."
> *(Pink smoke. Someone drops from the antenna. Navy scarf. Ninja wrap. Kage.)*
> **KAGE:** "...That's the worst kindness I've ever heard."
> **HIATUS:** "Ah. The former Admin. You're not on my schedule."
> **KAGE:** "I'm not on ANYONE'S schedule now. {PLAYER}. Two on one?"
> **HIATUS:** "Two on one? How very Sakuraden. How very predictable."
> **BATTLE (double, with Kage):** Inspector Hiatus — Early: Ringobat Lv 16, Syncotl Lv 16. Mid: Shinikomori Lv 33, Kidotl Lv 33. Late: Shinikabat Lv 49, Bousotl Lv 49. Kage uses Shinobix (Lv 17) / Kagetsune (35) / Hakuretsu (51).
> **HIATUS (if you win):** "...Technical difficulties. We'll be right back."
> *(Hiatus presses a button on his clipboard. The antenna dims. The "PLEASE STAND BY" screens across the city blink off.)*
> **HIATUS:** "One antenna. I have others. And I have the Archive."
> **HIATUS:** "This program will continue... at a later date."
> *(He steps into a grey screen that hangs in the air. It switches off behind him like an old TV.)*
> **KAGE:** "I knew him. Sort of. He worked nights. Nobody ever saw him at meetings."
> **KAGE:** "He used to watch old shows on the security monitors. Alone. Every night."
> **KAGE:** "...I know what that's like. I'll find out where he went. Check Kagemori tomorrow."
> **HIATUS (if you lose):** "Thank you for watching. Please come again." *(The player wakes at the Kizuna inn. Kage: "I carried you down forty floors. Don't tell the kids I'm tired.")*

**Result:** sets `SAK_HIATUS_MET`. The city screens work again. Kage now appears at the Kagemori training log with news (starts SAK-S10).

---

### SAK-S10: "The Black Ledger" (expansion arc, part 2 of 5)
**Type:** Side (expansion arc)
**Where:** Kagemori Forest and the Ninja Academy, at night   **Trigger:** talk to Kage at the training log after SAK-S09   **Needs:** `SAK_HIATUS_MET`
**Reward:** **Black Ledger** (Ringobat line evolution item), **Kagemori Shadow Wrap** (gear, Top), Smoke Pellet x5. Sets `SAK_LEDGER_SEALED` or `SAK_LEDGER_TORN`.

> *(Night. Kagemori Forest. Kage is pacing in front of the log. The three ninja kids are huddled nearby.)*
> **KAGE:** "You came. Good. Bad news. Hiatus came here first."
> **MOMO:** "He had a notebook! A black one! He wrote something in it!"
> **KENTA:** "And then Suzu went all white. Like Master Oboro did. A sketch!"
> *(Suzu stands frozen in mid-sneak, white as paper.)*
> **KAGE:** "It's called the Black Ledger. Write a name in it, and that person's story goes on pause."
> **KAGE:** "The Editor gave it to Hiatus. He gave one to me, too, once. I never used it."
> **KAGE:** "...I was too scared I'd write my own name by accident."
> **KAGE:** "Hiatus didn't keep it. He gave it to a grunt to 'deliver.' The grunt's still in the forest."
> **KAGE:** "Ninja rule one. You remember?"
> **{PLAYER} chooses:**
> - "Sneak!" → **KAGE:** "Sneak. Good. You were listening."
> - "Charge in yelling?" → **KAGE:** "...That's Taro's rule. Ours is sneak."
> *(Stealth section at night. Fireflies light the grunt's path. Kage gives the player a dark wrap to wear: "Put this on. Shadows like you better in it.")*
> **NARRATION:** You put on the **Kagemori Shadow Wrap**! *(Gear, Top. Patrols see you from shorter distances.)*
> *(Two Ringobat drift through the bamboo, glowing apples in their claws. If either sees the player, a wild battle starts.)*
> *(The center: Grunt Laugh-Track sits on a rock, reading the Black Ledger by flashlight.)*
> **LAUGH-TRACK:** "'Suzu.' Ha ha! Short name. Easy to write. HA HA HA!"
> **LAUGH-TRACK:** "...I don't actually think it's funny. I just laugh. It's a whole problem."
> **LAUGH-TRACK:** "Oh! A visitor. Ha ha! That's bad for me!"
> **BATTLE:** Grunt Laugh-Track (Bakuzura Lv 14 / Daibakuzura 31 / Daibakuzura 47, Kakkingo Lv 14 / Gogomingo 31 / Standingo 47)
> **LAUGH-TRACK (if you win):** "HA HA HA... *sniff.* I lost. Ha. Take the dumb book."
> *(The Black Ledger is cold and heavy. On page one, in neat grey letters: "SUZU." The page buzzes.)*
> **KAGE:** "The name has to come off the page. There are two ways."
> **KAGE:** "Tear the page out. Suzu wakes up right now. But a torn ledger gets... hungry. It'll want new names."
> **KAGE:** "Or I tie it shut with a ninja seal knot. That takes all night. Suzu wakes at dawn. But the book stays calm."
> **{PLAYER} chooses:**
> - "Tear it out. Now." → *(RRRIP. Suzu gasps and falls over, color pouring back.)* **SUZU:** "—AND THEN I SNEAK! ...Wait. Where did everyone go? Why is it night?" **KAGE:** "Good. ...Watch the forest, though. Torn pages blow away." *(Sets `SAK_LEDGER_TORN`. From now on, more wild Ringobat appear at night in Kagemori and the Petalfall orchard, chasing the torn pages.)*
> - "Seal it, Kage. We'll wait." → **KAGE:** "...You'd stay all night? For a kid you met twice?" **{PLAYER}:** *(nods)* **KAGE:** "...Okay. Sit by me. Don't talk. Or do. I don't mind." *(Night passes by the campfire. Kage tells a story about the academy. At dawn, Suzu wakes, yawning.)* **SUZU:** "I had the weirdest dream. Kage-sensei was telling stories. Out loud. With feelings." *(Sets `SAK_LEDGER_SEALED`. Kage's Pageturner call "The Campfire" is added.)*
> **KAGE:** "Keep the ledger. It's safer with you than anyone."
> **KAGE:** "A Ringobat would love it, honestly. Those bats collect dark stories like apples."
> **KAGE:** "At midnight, an older one holding it might... grow. Into something with a crown."
> **KAGE:** "And keep the wrap. It looks better on you than on me. ...That's a lie. It looks great on me. Keep it anyway."
> **OBORO (at camp the next day):** "My little Suzu, a sketch again? Next time, someone tells me BEFORE the tea gets cold."

**Result:** gets the Black Ledger (a Shinikomori that levels up at midnight, 00:00 to 01:00, while holding it Ascends into Shinikabat) and the Kagemori Shadow Wrap. Sets the ledger flag. Kage: "Hiatus's next target is a place with walls. Old walls. Try Kabegaki." (Starts SAK-S11.)

---

### SAK-S11: "The Wall of Kabegaki" (expansion arc, part 3 of 5; Kabebit SPLIT)
**Type:** Side (expansion arc)
**Where:** Kabegaki Ward   **Trigger:** take the monorail to Kabegaki Gate after SAK-S10   **Needs:** `SAK_HIATUS_MET` (works with or without S10 done; S10 only adds Kage's hint)
**Reward:** **Ward Watch Cloak** (gear, Back), Kabebit (Lv 15 gift, only if the player has none), Fine Ink x5. Sets `SAK_WALL_PROTECT` or `SAK_WALL_FREEDOM`. `ALIGN` changes twice (see choices).

> *(Kabegaki Ward. Three rings of grey stone. Outside the outer wall, a fog of static crackles. Huge grey shapes move inside it.)*
> *(knock knock)* **TORIDE:** "Still there. Good. ...Echoweaver! You picked a bad day to visit."
> **TORIDE:** "Static Giants. Big blank sketches. Came out of the fog this morning."
> **TORIDE:** "They don't hit. They just lean on the walls. And where they lean, the stone goes blank."
> **HAGANE:** "Let me go out there! I'll scout the fog! I'll find where they're coming from!"
> **TORIDE:** "Not yet."
> **HAGANE:** "You ALWAYS say 'not yet'!"
> **TORIDE:** "...Echoweaver. Go with her. Keep her alive. Keep her grumpy. Both are important."

**Part 1: Into the fog**
> *(The player and Hagane zip over the walls on grappling lines. Toride lends the player a scout cloak.)*
> **NARRATION:** You put on the **Ward Watch Cloak**! *(Gear, Back. Grapple across the marked gaps in Kabegaki Ward and the Rerun Archive.)*
> *(The fog. Grunt Static is standing at a broadcast dish, pointing it at the wall.)*
> **STATIC:** "Kzzt! The Inspector said this wall has a 'very boring ending.' So it goes on pause."
> **BATTLE (double, with Hagane):** Grunt Static and Grunt Filler (Syncotl Lv 15 / Kidotl 32 / Bousotl 48, Kiseikani Lv 15 / Kiseiclaw 31 / Kyoseikani 47, Ringobat Lv 15 / Shinikomori 31 / Shinikabat 47, Kaerimu Lv 15 / Modorimu 31 / Jikanmu 47). Hagane uses Kabebit (Lv 16) / Kabeguard (33) / Kyojinx (49).
> *(The dish sparks and falls over. A Static Giant topples on top of it. Grunt Filler is stuck under a slab of blank stone.)*
> **FILLER:** "Help! I'm stuck! ...Did I say help? I'm saying it again. HELP."
> **HAGANE:** "He's a Redactor. He blanked our wall. Leave him. Toride can deal with him later."
> **{PLAYER} chooses:**
> - "We help him first." → *(The player and Hagane lift the slab. Filler crawls out, shaking.)* **FILLER:** "You... helped me. Even though I'm the bad guy. That's... I'm gonna say thanks. Twice. Thanks. Thanks." *(`ALIGN` +10.)*
> - "Hagane's right. Leave him." → **FILLER:** "Hey! HEY! ...Okay. I'll just. Stay here. Under the rock." *(Toride's guards pull him out later, grumbling. `ALIGN` -10.)*

**Part 2: The Static Colossus**
> *(The fog clears. Behind it: a towering grey giant made of static, much bigger than the rest. It looks like a blank sketch of a Kyojinx.)*
> **HAGANE:** "That's... Toride's old partner. Kabe. It went missing last night. They BLANKED it."
> **BATTLE:** Static Colossus (a blank Kyojinx, Lv 18 / 36 / 52). Every 3 turns it "leans" and lowers your whole team's Defense.
> *(When it falls, the player uses Ink. Color pours into it from the feet up. The giant blinks. It's Kabe, Toride's Kyojinx, steam rising off its shoulders.)*
> *(The Static Giants are still coming. Dozens. They're all leaning on the outer wall at once. The stone is turning white.)*
> *(Kabe turns to the player. Steam pours from its seams. If the player has a Kabebit-line Echo, it steps up beside Kabe and roars too.)*
> **TORIDE (from the gate tower):** "Kabe! You're back! ...Kabe? What's it doing?"
> **HAGANE:** "It's waiting. It wants someone to tell it what to do."
> **HAGANE:** "Tell it to smash them! Smash the wall too! Then nothing can ever lean on us again! No more walls! No more 'not yet'!"
> **TORIDE:** "Or tell it to stand behind the wall and hold. The wall's still standing. Our town is still inside."
> *(The giants lean harder. The wall cracks. Everyone is looking at {PLAYER}.)*
> **{PLAYER} chooses:**
> - "Hold the wall. Protect everyone inside." → *(Kabe plants its feet behind the wall and spreads its arms. Gold steam pours from it. The static giants press... and fade, one by one, like a signal losing power.)* **TORIDE:** "...It held. It held!" **HAGANE:** "...Okay. Okay, that was really cool. I'm still going past the wall someday." **TORIDE:** "I know. When you do, I'll open the gate for you. That's a promise." *(`ALIGN` +10. Sets `SAK_WALL_PROTECT`. From now on, Kabegaki opens its gate on festival nights and Hagane becomes an explorer NPC on Blossom Road.)*
> - "Tear it down. Nothing fences us in again." → *(Kabe roars and marches through the outer wall. The whole outer ring crashes down, flattening every static giant under it. Dust. Silence. The fog is gone, and so is the wall.)* **HAGANE:** "WE'RE FREE! Look! You can see ALL the way to the sea!" **TORIDE:** "...My garden was on that wall." **TORIDE:** "*(sigh)* ...The view is very nice. I'll give you that." *(`ALIGN` -10. Sets `SAK_WALL_FREEDOM`. The outer ring becomes an open meadow called **the Broken Ring**, with extra wild Kabebit and Tatekame. Toride rebuilds a small garden there over the next 7 in-game days.)*
> **TORIDE:** "Either way... thank you. Kabe's home. That's what matters most."
> **TORIDE (if the player has no Kabebit-line Echo):** "Here. One of Kabe's little cousins has been following you all day. Take it." *(Gift Kabebit, Lv 15.)*
> **TORIDE:** "A Kabebit grows into a giant when it's backed into a corner and won't give up. Under a quarter of its strength, and still winning."
> **TORIDE:** "And at the very top, it chooses. Guard the walls, or break every wall there is."
> **TORIDE:** "What it chooses depends on what kind of person it's been watching. That's you. No pressure."
> *(A grey screen flickers on top of the gate tower. Hiatus's visor fills it.)*
> **HIATUS:** "Interesting. You changed the ending. I didn't approve that ending."
> **HIATUS:** "No matter. Every episode ends up in the same place. The Archive. Under my tower."
> *(The screen switches off.)*

**Result:** gets the Ward Watch Cloak. Sets the wall flag. Kabeguard → Kyojinx when it wins a battle while under 25% HP. Kyojinx → **Liberadger** at Lv 50 if `ALIGN` ≥ +30, or → **Rumbadger** at Lv 50 if `ALIGN` ≤ -30 (13.7 lists every Sakuraden `ALIGN` choice). Starts SAK-S12.

---

### SAK-S12: "The Rerun Archive" (expansion arc, part 4 of 5)
**Type:** Side (expansion arc, dungeon)
**Where:** the Rerun Archive, under the Kizuna Broadcast Tower   **Trigger:** use the Tower Pass on the basement door after SAK-S11   **Needs:** `SAK_HIATUS_MET`, the Ward Watch Cloak
**Reward:** **The Last Reel** (key item, needed in S13), Master Ink x1, Archive Pass (the Archive stays open as a battle dungeon). Sets `SAK_ARCHIVE_DONE`.

*The Archive is five "channels." A big dial in the lobby turns the elevator to each one. Each channel is a room that looks like an old show, with a puzzle, a grunt and a reel case.*

> *(The basement. Endless shelves of film reels, all grey. A sign: "RERUN ARCHIVE. ALL PROGRAMS ON HIATUS.")*
> **OTO (on the Pageturner):** "In three, two... I didn't even know my tower HAD a basement."
> **OTO:** "Those reels... they're old Sakuraden stories. Every one of them is paused."
> **OTO:** "If you can restore the channel rooms, the reels should play again."

> **Channel 1, "The Big Game"** *(a school gym with a net down the middle.)* Puzzle: a ball-bounce puzzle (push the volleyball onto 3 switches). **BATTLE (double):** Grunt Static (Tobikko Lv 16 / Tobiace 33 / Tobisora 49, Dankuroo Lv 16 / Rebakuroo 33 / Tensaikuroo 49). **STATIC (if you win):** "Kzzt. Foul. ...No, that was fair. Kzzt."
> **Channel 2, "Steel Giants"** *(a hangar of grey robots.)* Puzzle: power three generators in the right order (the cables show the order when Light is used). **BATTLE:** Grunt Filler (Kuwabot Lv 16 / Kuwasuit 33 / Kuwarex 49, Dougukoa Lv 16 / Miraikoa 33 / Jikukoa 49). **FILLER (if you win):** "Mecha down. Mecha down."
> **Channel 3, "Sparkle Stage"** *(a magical stage with grey curtains.)* Puzzle: match the light colors to a song played once. **BATTLE:** Grunt Laugh-Track (Mejiru Lv 16 / Mejistar 33 / Mejidiva 49, Futapen Lv 16 / Kyuapen 33 / Kirapen 49). **LAUGH-TRACK (if you win):** "HA HA— okay, that song was actually good. I'm laughing because I'm happy this time."
> **Channel 4, "Midnight Alley"** *(a dark street of closed shops.)* Puzzle: the Ward Watch Cloak's grapple line crosses rooftop gaps to the reel case. **BATTLE:** Archive Guard (Mukaru Lv 17 / Kakumuka 34 / Shiromuka 50, Kiseikani Lv 17 / Kiseiclaw 34 / Kyoseikani 50).
> **Channel 5, "The Long Road"** *(a samurai road at sunset that loops back on itself.)* Puzzle: the road repeats until you walk it backward. **BATTLE:** Archive Guard (Sakasagi Lv 17 / Rurosagi 34 / Mamorisagi 50, Spinoose Lv 17 / Scratchoose 34 / Himawoose 50).
> *(After each channel, its reels turn from grey to color. Somewhere in the city, a kind of Echo stops flickering.)*

**Hiatus's office:**
> *(Behind the last channel: a small room with one chair, one old TV and a shelf of memos.)*
> *(Memo 1: "Night shift, week 1. Nobody else works nights. Watched an old show on the monitors: 'Comet Courier.' It's about a girl who delivers mail between stars. I love it.")*
> *(Memo 2: "Week 30. 'Comet Courier' is my favorite thing in the world. Two episodes left.")*
> *(Memo 3: "Week 31. They cancelled it. No final episode. It just... stopped. I never got to see if she made the last delivery.")*
> *(Memo 4: "If no show ever ends, no show can ever be cancelled. Nobody ever has to feel like this. The Editor says he agrees.")*
> *(On the shelf: one grey film case, sealed with tape. A label in shaky handwriting: "COMET COURIER, EPISODE 52. NEVER AIRED.")*
> **NARRATION:** You found **The Last Reel**!
> **OTO (on the Pageturner):** "...Oh. Oh, he really loved that show. I remember it. It was cancelled when I was a kid."
> **OTO:** "We had the last episode in the vault the whole time. It just never got broadcast."
> **OTO:** "He's on the antenna. Every screen in Sakuraden is about to go grey. Bring that reel."
> **KAGE (if `SAK_LEDGER_SEALED`, waiting at the elevator):** "I'll guard the elevator this time. Go. Finish his episode."
> **KAGE (if `SAK_LEDGER_TORN`, waiting at the elevator):** "I followed a torn page down here. It led me to you. Go. I'll hold the door."

**Result:** gets The Last Reel. The Archive's five channels become a repeatable battle dungeon (one Archive Guard per channel per day; team levels match the tier). Starts SAK-S13.

---

### SAK-S13: "The Final Episode" (expansion arc, part 5 of 5)
**Type:** Side (expansion arc finale)
**Where:** Kizuna Broadcast Tower, the antenna at the very top   **Trigger:** take the elevator up after SAK-S12   **Needs:** `SAK_ARCHIVE_DONE`, The Last Reel
**Reward:** **Rerun Remote** (gear, Accessory), 3,000 coins (scaled), Gilded Ink x5. Sets `SAK_HIATUS_DONE`. `ALIGN` changes (see choice).

> *(The antenna platform. Night wind. Every light in Kizuna City is grey. Hiatus stands at the control desk, hand on a huge switch marked "ALL PROGRAMS: OFF.")*
> **HIATUS:** "We interrupt this adventure for the final time."
> **HIATUS:** "You broke my dish. Changed my wall's ending. Restored my Archive."
> **HIATUS:** "Every time you fix something, it gets another episode. And every episode is one step closer to an ending."
> **HIATUS:** "Do you know what an ending is? It's a goodbye that nobody asked for."
> **{PLAYER} chooses:**
> - "Endings aren't goodbyes. They're how a story keeps." → **HIATUS:** "Keeps? Nothing keeps. It just stops."
> - "Someone cancelled your favorite show." → **HIATUS:** "...You read the memos. ...You weren't supposed to read the memos."
> **HIATUS:** "Enough talk. This program is ending. Not the way you want."
> **BATTLE:** Inspector Hiatus — Early: Ringobat Lv 20, Kiseikani Lv 20, Kaerimu Lv 20, Syncotl Lv 21. Mid: Shinikomori Lv 38, Kiseiclaw Lv 38, Modorimu Lv 38, Kidotl Lv 40. Late: Shinikabat Lv 53, Kyoseikani Lv 53, Jikanmu Lv 53, Bousotl Lv 55.
> *(Special rule: at the start of each of your turns, one random Echo of yours "stands by" and skips its turn, unless it holds an item. Kage shouts the tip from the stairs: "Give them something to hold! He can't pause a story that's holding on!")*
> **HIATUS (at his last Echo):** "Stand by. Stand BY. Please... stand by."
> **HIATUS (if you win):** "...Signal lost."
> *(Hiatus sits down hard on the platform. His visor flickers: "PLEASE STAND BY" ... "PLEASE" ... "PLEASE.")*
> **HIATUS:** "I just didn't want anyone else to feel like I did. Waiting for a story that never comes back."
> *(The player holds up The Last Reel. Hiatus's visor goes still.)*
> **HIATUS:** "...That's... 'Comet Courier.' Episode fifty-two. That's not possible. It was never made."
> **OTO (arriving, out of breath):** "It WAS made. It just never aired. It's been in our vault for twenty years."
> **OTO:** "In three, two... it's your call, Echoweaver. The antenna's still live."
> **{PLAYER} chooses:**
> - "Play it. For him. For everyone." → *(The antenna glows gold. On every screen in Sakuraden, an old cartoon plays: a girl on a comet makes her very last delivery, a letter to herself that says "Thank you for coming along.")* *(Hiatus watches the whole thing. His visor slowly changes from "PLEASE STAND BY" to a small, flickery smiley face.)* **HIATUS:** "...She made it. She made the last delivery." **HIATUS:** "It ended. And I'm... okay. It hurts, but it's a good hurt. Like the end of a summer." **HIATUS:** "I suppose that's what endings are for." *(`ALIGN` +10. Hiatus quits the Redactors and becomes the Broadcast Tower's night-shift host: "Late Night Reruns, with Hiatus.")*
> - "Cancel HIM. Erase his schedule." → *(The player turns the switch the other way. Hiatus's Program Schedule turns blank in his hands. Every one of his plans, gone.)* **HIATUS:** "...My schedule. My whole schedule." **HIATUS:** "So this is what it feels like. From the other side." *(He stands up slowly. Oto takes the reel and plays it anyway, quietly, on one small monitor. Hiatus watches it alone.)* **HIATUS:** "...She made it. ...Thank you. I think." *(`ALIGN` -10. Hiatus leaves the tower. He returns 7 in-game days later, calmer, and asks Oto for a night job.)*
> *(Kizuna City's lights come back, all at once, brighter than before. Every flickering Echo in Sakuraden is solid again.)*
> **HIATUS:** "Here. My remote. It was for pausing things. I fixed it."
> **HIATUS:** "Now it only does one thing: reruns. Any trainer you've beaten in Sakuraden, you can watch them again. Battle them again."
> **HIATUS:** "Once a day. Every good show deserves a rerun."
> **KAGE:** "...You okay?"
> **HIATUS:** "I think so. Thank you for watching, everyone."
> **SAGE (Pageturner call, right after):** "Plot twist: I was watching TV and a GIRL ON A COMET happened? Did you do that? You did that. I cried. Don't tell anyone."

**Result:** gets the Rerun Remote. Sets `SAK_HIATUS_DONE`. Hiatus is now an NPC at the tower (rematch once per day: his Late team at the player's tier). If `INTERLUDE_3_DONE` is already set, Hiatus adds: "I heard you stopped the Editor. I should have stopped him myself. I was busy... standing by."

---

### SAK-S14: "The Scattered Cards" (Fudalet cards, chain part 1 of 2)
**Type:** Side (2-part chain)
**Where:** Petalfall Village → Blossom Road → Shiokaze Harbor → Neon Hangar → Kabegaki Ward → Kizuna City rooftops   **Trigger:** talk to Card-keeper Kotone outside the Ink Shop   **Needs:** `SAK_ARRIVED` (each card needs the place it's in to be open)
**Reward:** gift **Fudalet** (Lv 10), **Wind Card**, **Wave Card**, **Flame Card**, **Earth Card**, **Thunder Card**. Sets `SAK_CARDS_5`.

> **KOTONE:** "Card-keeper Kotone, on duty! ...Oh! You have a Lorebook! You're an Echoweaver!"
> **KOTONE:** "I need help. Big help. Card-level help."
> **KOTONE:** "My grandma had seven weather cards. Each one holds a tiny weather spirit."
> **KOTONE:** "Last week a storm blew them all over Sakuraden. And THIS little one came out of the empty card box."
> *(A tiny pink sugar glider peeks out of Kotone's satchel, curled inside a glowing blank card.)*
> **KOTONE:** "It's a Fudalet. It has no card of its own. It wants to find one that fits."
> **KOTONE:** "It likes you. It keeps looking at you. Will you take it? And find the cards with it?"
> **{PLAYER} chooses:**
> - "We'll find every card!" → **KOTONE:** "YES! Okay, I'm doing a pose. Don't look. ...You can look."
> - "Why can't you keep it?" → **KOTONE:** "It wants to travel. Fudalets go where the weather goes. I go where my bedtime goes."
> **NARRATION:** You received **Fudalet**!
> **KOTONE:** "When you find a card, Fudalet will glow. Then you can catch the card's spirit, gently!"
> **KOTONE:** "Each card turns a Fudalet into a different spirit. Wind, water, fire, all of it."
> **KOTONE:** "But Fudalet can only be ONE. So pick the one it loves best. Or find more Fudalets!"
*(Five cards, each guarded by a small "Card Trial." The player can do them in any order.)*
> **Wind Card, Blossom Road:** *(The card spins in a whirlwind over the paddies. Catch it by walking against the wind: hold forward while petals blow back.)* **KOTONE (Pageturner):** "The wind one is always first! It's impatient!"
> **Wave Card, Shiokaze Harbor:** *(A Spongelet is wearing it like a hat. Battle the Spongelet: wild Spongelet, Lv 12 / 28 / 44.)* **FISHERWOMAN KIMI:** "That sponge has been fashionable all week."
> **Flame Card, Neon Hangar:** *(The card is stuck to a hot engine. Mechanic Mika has to cool it down first.)* **MIKA:** "Don't touch it! It's spicy! ...Okay, touch it now."
> **Earth Card, Kabegaki Ward:** *(It's wedged in the moat wall. Old Shieldbearer Kamejii is sitting on it.)* **KAMEJII:** "Bah. A warm card. My seat's been nice all week. ...Fine. Take it."
> **Thunder Card, Kizuna City rooftops:** *(It's on the monorail power line during a storm. Wait on the rooftop until lightning strikes, then grab it in the flash.)* **KOTONE (Pageturner):** "Thunder card! Be careful! It bites! Only a little!"
> *(Back with Kotone after all five.)*
> **KOTONE:** "FIVE! Five out of seven! Grandma is going to scream! Happy screaming!"
> **KOTONE:** "The last two are trickier. The Shadow Card only wakes at night. The Snow Card only wakes in snow."
> **KOTONE:** "Grandma said, 'Shadows hide in places nobody looks. Snow falls where the mountain sleeps.'"
> **KOTONE:** "...I don't know what that means. You'll figure it out. You have a very figuring-out face."

**Result:** gets Fudalet and five cards. **Using** a card on Fudalet Ascends it at once: Wind → Fudakaze, Wave → Fudamizu, Flame → Fudahomura, Earth → Fudaiwa, Thunder → Fudarai. Cards are used up, but Kotone sells spares (2,000 coins each) after `SAK_CARDS_5`. Starts SAK-S15.

---

### SAK-S15: "Cards of Night and Snow" (Fudalet cards, chain part 2 of 2)
**Type:** Side (2-part chain)
**Where:** the Kagemori Academy storehouse (night) and Yukimi Highlands (snow)   **Trigger:** talk to Kotone after SAK-S14   **Needs:** `SAK_CARDS_5`; Yukimi Highlands needs `SAK_SEAL_3`
**Reward:** **Shadow Card**, **Snow Card**, Kotone's tip on Fudahikari. Sets `SAK_CARDS_7`.

> **Shadow Card: "where nobody looks"**
> *(Night. The Kagemori Ninja Academy storehouse. Nobody goes in, because the sign says "Nobody goes in." Kenta made the sign.)*
> **KENTA:** "You can't go in there. There's a sign. I made it. It's a very good sign."
> **{PLAYER} chooses:**
> - "Please? It's for a card." → **KENTA:** "...Since you said please. Ninjas respect manners."
> - "Kage said I could." → **KENTA:** "KAGE-SENSEI SAID? Okay! Go! Fast!" *(If `SAK_KAGE_DONE`. Otherwise:)* "Who's Kage? No."
> *(Inside, in the dark, the Shadow Card hovers. Every time the player looks at it, it slides behind a box. The trick: walk backward toward it.)*
> **BATTLE:** the card's guardian, a wild Kunikit (Lv 13 / Shinobix 29 / Kagetsune 45), red headband (Rival's Respect).
> **NARRATION:** You found the **Shadow Card**!
> **Snow Card: "where the mountain sleeps"**
> *(Yukimi Highlands, while it snows. In the middle of the frozen pond, a snowman is wearing the card like a scarf.)*
> **CAMPER FUYUMI:** "That snowman's been there since last winter. Nobody built it. It just... showed up."
> *(The snowman opens two coal eyes. It's a pair of Futapen, stacked on top of each other, covered in snow.)*
> **BATTLE (wild Double Battle):** Futapen (Lv 15 / 31 / 47) x2. Win and they hop down and hand over the card.
> **NARRATION:** You found the **Snow Card**!
> *(Back with Kotone.)*
> **KOTONE:** "SEVEN! ALL SEVEN! Grandma! GRANDMA!"
> **GRANDMA (Kotone's, from the window):** "I see them, dear! Stop yelling, I'm watching my show!"
> **KOTONE:** "Okay. The last two work differently. Fudalet has to *grow* with them."
> **KOTONE:** "Hold the Shadow Card and level up at night. Hold the Snow Card and level up while it snows."
> **KOTONE:** "And Grandma says there's an eighth form. No card at all."
> **KOTONE:** "If a Fudalet loves you as much as it can, and grows in the sunshine... it becomes a light card all by itself."

**Result:** gets the Shadow Card and Snow Card (held items, kept after evolving). Fudalet holding the Shadow Card that levels up at night → Fudakage. Holding the Snow Card and leveling up while it snows → Fudayuki. Max Bond and a level up in daytime → Fudahikari. Sets `SAK_CARDS_7`. Kotone's Snow Card and Shadow Card spares cost 2,000 coins too.

---

### SAK-S16: "The Hero License Exam" (Hero License)
**Type:** Side
**Where:** the Hero Office, Kizuna City (next to the monorail station)   **Trigger:** talk to Examiner Gantetsu   **Needs:** `SAK_CITY_SAVED`
**Reward:** **Hero License** (Symbolhare evolution item), 1,500 coins. Sets `SAK_HERO_LICENSE`.

> **GANTETSU:** "WELCOME, APPLICANT! I can tell from your face! You want to be a HERO!"
> **{PLAYER} chooses:**
> - "Yes!" → **GANTETSU:** "GOOD ANSWER!"
> - "I just came in to get out of the rain." → **GANTETSU:** "ALSO A GOOD ANSWER! Heroes stay dry! Sit down!"
> **GANTETSU:** "The Hero License exam has three parts. HELP. HELP AGAIN. And then a battle!"
> **GANTETSU:** "Also a written test. I lost the written test. We're skipping it."
> **Part 1: "Help"**
> *(A Mewlet is stuck on top of a monorail pole. A crowd watches. Nobody moves.)*
> *(Climb the maintenance ladder. Halfway up, a monorail goes by and the ladder shakes. Hold the button to hang on.)*
> *(The Mewlet jumps into the player's arms. The crowd cheers.)*
> **GANTETSU:** "YES! You didn't stop to ask if someone else would do it! That's the first rule!"
> **Part 2: "Help again"**
> *(Gossip Auntie Rie has dropped twelve oranges down the station stairs. They're rolling everywhere.)*
> **RIE:** "My oranges! Did you hear? Oranges roll! I didn't know! Nobody told me!"
> *(Catch the 12 oranges before they roll off the platform. Each one is a quick tap.)*
> **RIE:** "Twelve! You got all twelve! I'm telling EVERYONE about you!"
> **GANTETSU:** "A small rescue is still a rescue! Heroes don't only save cities! They save oranges!"
> **Part 3: The battle**
> **GANTETSU:** "And now, the last test! Show me your heart! In battle form!"
> **BATTLE:** Examiner Gantetsu — Early: Tsugibun Lv 15, Kabebit Lv 15, Tatekame Lv 16. Mid: Inheribit Lv 32, Kabeguard Lv 32, Gokame Lv 33. Late: Symbolhare Lv 48, Kyojinx Lv 48, Jihikame Lv 49.
> **GANTETSU (at his last Echo):** "THIS is where a hero smiles! SMILE, EVERYONE!"
> **GANTETSU (if you win):** "PASSED! With FLYING COLORS! I'm crying! These are hero tears!"
> **GANTETSU (if you lose):** "STILL A GREAT APPLICANT! Come back tomorrow! I'll bring tissues!"
> **GANTETSU:** "Here. A Hero License. Carry it with pride."
> **GANTETSU:** "And if you have a little rabbit with big hero dreams... let it hold this when it's strong."
> **GANTETSU:** "Level 40, holding the license. It'll become a symbol. Someone people look up to."
> **GANTETSU:** "And remember: power that gets passed on gets stronger every time. That's how heroes work."

**Result:** gets the Hero License. A **Sparkhare** that reaches Lv 40 while holding it Ascends into Symbolhare. (Tsugibun → Inheribit at Lv 16; Inheribit → Sparkhare after landing 20 super-effective hits, counted in the Training Diary, SAK-E15. Symbolhare → Heirleap at Lv 60 with max Bond.)

---

### SAK-S17: "A Fair Trade" (Equivalence Scale)
**Type:** Side
**Where:** Alchemist Tenbin's Brass Workshop, Kabegaki Ward   **Trigger:** talk to Tenbin   **Needs:** `SAK_CITY_SAVED`
**Reward:** **Equivalence Scale** (Transgolin evolution item), 1,000 coins.

> **TENBIN:** "Hmm. A visitor. One guest, one cup of tea. Balanced!"
> **TENBIN:** "Do you know what this is? *(a tiny brass scale with two pink pans)* It's an Equivalence Scale."
> **TENBIN:** "It only balances when both sides are truly fair. Not the same. FAIR."
> **TENBIN:** "I'd like to give it to someone who understands that. So. A test. Three trades."
> **Trade 1:** *(Tenbin's shelf holds a heavy rock and a light feather. Put things on the scale until it balances. The answer: the feather plus a Rice Ball balances the rock, because the rice ball is "a meal for a friend," which Tenbin says weighs the most.)*
> **TENBIN:** "Ha! Not weight. Worth. Balanced!"
> **Trade 2:** *(Noodle Stall Hiroshi wants a sign painted. Lantern maker Hide in Yuugure wants noodles. Hide paints signs. Carry the deal between them.)*
> **HIROSHI:** "A sign for noodles? That's fair! That's MORE than fair!"
> **HIDE:** "Noodles for a sign? I'd have done it for free. But noodles!"
> **TENBIN:** "Two people both felt they got the better deal. That's the best kind of fair."
> **Trade 3:** *(Tenbin asks the player to choose which of their party Echoes will hold the scale for one battle. Then he battles them.)*
> **BATTLE:** Alchemist Tenbin — Early: Rengolin Lv 14, Dougukoa Lv 14. Mid: Transgolin Lv 31, Miraikoa Lv 31, Armogolin Lv 33. Late: Transgolin Lv 47, Jikukoa Lv 47, Armogolin Lv 49.
> **TENBIN (if you win):** "Balanced! ...No. You won. That's not balanced. That's better than balanced."
> **TENBIN:** "Take the scale. Here's what it does."
> **TENBIN:** "A Transgolin that holds it, and is traded away and back, comes home changed."
> **TENBIN:** "It gives a little of itself on the trip. And it gets something back. A big hollow suit of armor, with a gentle heart inside."
> **{PLAYER} chooses:**
> - "Trade it away? Will it be okay?" → **TENBIN:** "It's a fair trade. It always comes back. That's the whole point."
> - "Who do I trade with?" → **TENBIN:** "No friend nearby? Barter Bea at the Rift Gate does round trips. So does Swap-Shop Sally in Capeworth."

**Result:** gets the Equivalence Scale. Transgolin holding it that is traded (any trade, including Barter Bea's or Sally's Round-Trip Trade) Ascends into Armogolin. The Scale is kept.

---

### SAK-S18: "Strike a Pose!" (Spirit Arrowhead)
**Type:** Side
**Where:** Shiokaze Harbor beach and Gull Rock   **Trigger:** talk to Posemaster Kirari on the beach   **Needs:** `SAK_SEAL_2`
**Reward:** **Spirit Arrowhead** (Gogomingo evolution item), Glow Stick x3.

> **KIRARI:** *(one leg up, both arms crossed over face)* "Halt, newcomer! Your entrance... was a three."
> **KIRARI:** "I am Posemaster Kirari! I judge the Grand Beach Pose-Off every summer!"
> **KIRARI:** "This summer, a Kakkingo stole my trophy! It struck a pose so magnificent I fainted."
> **KIRARI:** "When I woke up, my trophy was gone. Only a single pink feather. And a nine-out-of-ten pose, still hanging in the air."
> **{PLAYER} chooses:**
> - "A pose can hang in the air?" → **KIRARI:** "A GOOD one can."
> - "What was the trophy?" → **KIRARI:** "A glowing arrowhead from Gull Rock. When you hold it, you feel like someone is standing behind you. Cheering."
> *(The player follows pink feathers down the beach. Every few steps, a wild Kakkingo pops out and poses. To pass, the player must pose back: pick the pose that "answers" it.)*
> **KIRARI (coaching):** "It's doing 'Crane in a Storm'! Answer with 'Mountain That Does Not Bow'!"
> *(Three pose answers. Wrong answers start a wild battle with Kakkingo, Lv 12 / 29 / 45.)*
> *(Gull Rock: a tall Gogomingo stands on the very top, the arrowhead glowing in its wing. A huge cyan spirit shape looms behind it, arms crossed.)*
> **KIRARI:** "That's the thief! And that's... its partner spirit! It's been awakened by the arrowhead!"
> **BATTLE (Rival's Respect):** wild Gogomingo (Lv 22 / 34 / 48). No switching. It gets +1 Attack every time it uses a status move, "for style."
> *(If the player wins: the Gogomingo bows, hands back the arrowhead and leaps into the sea. It may be met again on the beach as a wild Echo.)*
> **KIRARI:** "MAGNIFICENT! That battle was a TEN!"
> **KIRARI:** "Keep the arrowhead. My trophy shelf has a new rule: no trophies that hurt my back."
> **KIRARI:** "If your Gogomingo holds it and grows a level, its spirit partner will stand up for real."
> **KIRARI:** *(final pose, both fingers pointing at the player)* "And YOU... are a SEVEN. Up from a three! Growth!"

**Result:** gets the Spirit Arrowhead. Gogomingo levels up while holding it → Standingo. (Kakkingo → Gogomingo at Lv 22.)

---

### SAK-S19: "From Tomorrow!" (Time Gear, gift Dougukoa, Many-Pocket Cargo Shorts)
**Type:** Side
**Where:** Inventor Pipi's garage under the monorail, Kizuna City   **Trigger:** talk to Pipi   **Needs:** `SAK_CITY_SAVED`
**Reward:** gift **Dougukoa** (Lv 15), **Time Gear** (Miraikoa evolution item), **Many-Pocket Cargo Shorts** (gear, Bottom).

> **PIPI:** "STOP! Don't step there! That's my time machine! ...It's a box. But it's an IMPORTANT box."
> **PIPI:** "I'm Pipi Kurogane! Inventor! From tomorrow, everyone will know my name!"
> **PIPI:** "My robot helper ran away. It's a little round koala robot. It has a pocket full of my gadgets!"
> **PIPI:** "And it took the main gear from my Tomorrow Clock! Without it, the clock only shows today!"
> **{PLAYER} chooses:**
> - "We'll find it!" → **PIPI:** "From tomorrow, you're my assistant! ...Starting now, actually."
> - "Why did it run away?" → **PIPI:** "...I yelled at it. It broke my favorite wrench. I said 'I don't need you.' I didn't mean it."
> *(Follow the trail of dropped gadgets across Kizuna City: a spring-shoe, a tiny umbrella-drone, a pocket flashlight. At each, a citizen is using the gadget.)*
> **SALARYMAN TAKASHI:** "I found these spring-shoes! I bounced to work! I was EARLY! First time in years!"
> **NOODLE STALL HIROSHI:** "This tiny flying fan keeps my noodles cool! Genius! Can I keep it?"
> *(The trail ends on the monorail roof. A small round robot koala is sitting there, holding a glowing gold gear, looking at the city.)*
> **PIPI (arriving):** "...Hey."
> *(The robot koala hides the gear behind its back.)*
> **PIPI:** "I'm sorry I yelled. I do need you. You're my best invention. You're my best FRIEND."
> **PIPI:** "...Please come home."
> *(The robot koala looks at the player. Then at Pipi. Then it toddles over and hands Pipi the gear.)*
> **PIPI:** "You can keep it. The gear. And... you can go with the Echoweaver, if you want. You always wanted to travel."
> *(The Dougukoa beeps twice and hops into the player's Lorebook.)*
> **NARRATION:** You received **Dougukoa**!
> **PIPI:** "Take care of it! It gets scared of mice! It's a robot! It doesn't make sense! It's adorable!"
> **PIPI:** "And take the Time Gear. If it grows into a Miraikoa, let it hold this and grow one more level."
> **PIPI:** "It'll be able to ride through time. Probably. I haven't tested that. From tomorrow, I will!"
> **PIPI:** "Oh! And these! I made them for my assistant. You're my assistant. They have eleven pockets."
> **NARRATION:** You received the **Many-Pocket Cargo Shorts**! *(Gear, Bottom. After a battle, 10% chance to find a bonus item in a pocket.)*
> **PIPI (talk again):** "Do you like the shorts? One pocket is for snacks. One is for emergency snacks."

**Result:** gets Dougukoa, the Time Gear and the shorts. Dougukoa → Miraikoa at Lv 20. Miraikoa levels up while holding the Time Gear → Jikukoa. The citizens keep their gadgets (they each give the player a small thank-you item: Rice Ball, Fine Ink, Power Cell).

---

### SAK-S20: "The Sunflower Lot" (Sunflower Seed)
**Type:** Side
**Where:** Gardener Himari's sunflower lot, Yuugure Shrine Town   **Trigger:** talk to Himari by the tea house   **Needs:** `SAK_SEAL_3`
**Reward:** **Sunflower Seed** (Scratchoose evolution item) x1, Spirit Ramen x2.

> **HIMARI:** "Good morning, Sunny. Good morning, Goldie. Good morning... where's Kevin? Mm-hm?"
> **HIMARI:** "Oh! A traveler! Have you seen Kevin? He's a sunflower. About this tall. Very yellow."
> **HIMARI:** "Something's been spinning through my garden at night. Knocking my sunflowers flat. Mm-hm."
> *(At night, the lot: a scrappy mongoose with a wooden sword breakdances through the rows, knocking over flowers.)*
> **HIMARI:** "THAT! That's it! It's a Spinoose! It's dancing on my flowers!"
> *(The Spinoose sees the player. It points its sword. A red headband.)*
> **BATTLE (Rival's Respect):** wild Spinoose (Lv 14 / 30 / 46). No switching.
> **HIMARI (if you win):** "It's... bowing? And it's crying a little? Mm?"
> *(The Spinoose holds out a bent sunflower. Kevin. It tries to make it stand up. Kevin flops.)*
> **{PLAYER} chooses:**
> - "It's not wrecking them. It's looking for something." → **HIMARI:** "...Looking for what?"
> - "Let's help it fix Kevin." → *(The player, Spinoose and Himari tie Kevin to a stick. Kevin stands.)*
> *(Himari kneels down. The Spinoose shows her a faded old sash. It smells like sunflowers.)*
> **HIMARI:** "Oh. Oh, little one. This sash is from the old sunflower farm. The one across the river."
> **HIMARI:** "That farm's been closed for years. The farmer moved away. Did he... leave you behind?"
> **HIMARI:** "You've been dancing through every sunflower field, looking for the one that smells like home. Mm."
> **HIMARI:** "Well. This field is yours now. Kevin says so."
> *(The Spinoose hugs Kevin. Kevin flops again. Everyone laughs.)*
> **HIMARI:** "Here, traveler. A Sunflower Seed from my very first flower."
> **HIMARI:** "If a samurai mongoose holds it here in Yuugure, where the sun sets slow, and grows a level..."
> **HIMARI:** "...it'll grow a field of its own. Wherever it goes, it'll always smell like home. Mm-hm."

**Result:** gets the Sunflower Seed. A Scratchoose that levels up anywhere in Yuugure Shrine Town while holding it → Himawoose. The Spinoose stays in Himari's lot as a friendly NPC (if the player already has one, nothing changes). Himari sells more Sunflower Seeds (800 coins).

---

### SAK-S21: "The Stellar Student" (Stellar Badge, Starfall School Blazer)
**Type:** Side
**Where:** Starfall Academy   **Trigger:** the "Stellar Student Week" poster at the Academy gate   **Needs:** `SAK_CITY_SAVED`
**Reward:** **Stellar Badge** (Supairisu evolution item), **Starfall School Blazer** (gear, Top), Bento Box x3.

> **KIRIN:** "Stellar Student Week. Three days. Three tests. Brains, heart and guts."
> **KIRIN:** "Visitors may enter. You're a visitor. Visiting is not an excuse to run in the halls."
> **Test 1, Brains (the quiz):**
> **KIRIN:** "Question one. A Ki-type uses a move on a Cape-type. Is it super effective?"
> **{PLAYER} chooses:** "Yes" (correct: Ki beats Cape) / "No" / "Only on Tuesdays"
> **KIRIN:** "Question two. How many Seals does Sakuraden have?" **{PLAYER} chooses:** "Four" (correct) / "Seven" / "One very big one"
> **KIRIN:** "Question three. What is the most important rule at Starfall Academy?" **{PLAYER} chooses:** "Shine bright, study hard, eat lunch on the roof." (correct; any answer that mentions lunch is accepted)
> *(If the player has a Kokorisu-line Echo in the party, it squeaks the right answer before each question. Kirin pretends not to notice.)*
> **Test 2, Heart (the lost thing):**
> **TRANSFER STUDENT YUKI:** "I lost my lucky pencil. It's the only thing I brought from my old school. I don't know anyone here yet."
> *(Ask around. Class Rep Sato saw it in the gym. Sleepy Student Tomo is using it as a pillow. Tomo: "Zzz... it's a very soft pencil... zzz.")*
> **YUKI:** "My pencil! ...You asked the whole school? For a pencil? For me?"
> **YUKI:** "...Maybe this IS the start of my story."
> **Test 3, Guts (the battle):**
> **CLASS REP SATO:** "The final test is me! No running in the halls! But battling? Allowed!"
> **BATTLE:** Class Rep Sato — Early: Kokorisu Lv 14, Tenotora Lv 14, Mejiru Lv 15. Mid: Supairisu Lv 31, Koitora Lv 31, Mejistar Lv 32. Late: Kazokurisu Lv 47, Koitora Lv 47, Mejidiva Lv 48.
> **SATO (if you win):** "You win! ...I'm going to walk away now. Not run. Walk. Dramatically."
> **KIRIN:** "Brains. Heart. Guts. All three."
> **KIRIN:** "The Stellar Badge. We give out one a year. This year, to a visitor. That's never happened."
> **KIRIN:** "And this. Every Stellar Student gets a school blazer. Wear it, and the shopkeepers will know you're one of ours."
> **NARRATION:** You received the **Starfall School Blazer**! *(Gear, Top. 10% off at every shop in Sakuraden.)*
> **KIRIN:** "If you have a little spy chipmunk... use the badge on it. It's always wanted to be the best student in school."
> **KIRIN:** "...It's been sneaking into my office for weeks to look at that badge. I've seen it. Under the desk."

**Result:** gets the Stellar Badge and Starfall School Blazer. Using the Stellar Badge on Supairisu Ascends it into Kazokurisu. (Kokorisu → Supairisu at Lv 20.)

---

### SAK-S22: "The Guestbook of the Spirit Gate" (Book of Names)
**Type:** Side
**Where:** the Spirit Gate and around Yuugure Shrine Town, at dusk   **Trigger:** talk to Spirit Kid Nanashi on the Spirit Gate steps at dusk   **Needs:** `SAK_SEAL_3`
**Reward:** **Book of Names** (Yuujinuki evolution item), Spirit Bell charge refill, 1,200 coins.

> **NANASHI:** "Hi! I'm Nanashi! That means 'no name.' It's a nickname for not having one!"
> **NANASHI:** "Every spirit who passes through the Spirit Gate signs the guestbook. That's the rule."
> **NANASHI:** "I signed it too, a long time ago. But then I forgot my name. And the book got scattered."
> **NANASHI:** "Three pages blew away. Mine's one of them. I think. Can you find them?"
> **{PLAYER} chooses:**
> - "Let's find your name!" → **NANASHI:** "Yay! I'll follow you. I'm very quiet. I'm a ghost."
> - "How do you forget your own name?" → **NANASHI:** "You stop hearing anyone say it. Then it gets quieter and quieter. Then... poof."
> **Page 1, the tea house:** *(Tea House Owner Chiyo is using it as a coaster.)* **CHIYO:** "Oh dear! I thought it was a very fancy coaster." *(The page has a name in ink: "TAMA." A ceramic tanuki statue by the tea house door blinks. It's a Yuujinuki.)* **YUUJINUKI:** *(happy clinking)* **NANASHI:** "That's not me. But it's someone! Tama remembers!"
> **Page 2, the lantern shop:** *(Lantern maker Hide put it inside a lantern by mistake. Light shines through it. A name: "KOHARU.")* *(A small lantern spirit floats up and spins happily.)* **HIDE:** "That lantern's been extra bright all week. Now I know why."
> **Page 3, the river:** *(Stuck on a reed in the river. Ronin Elder Sakon fishes it out with his sword handle.)* **SAKON:** "Hm, hm. A page. It's been drifting a long time. The ink's almost gone."
> *(The name is faded. Only two letters left: "HO..." and a little drawing of a firefly.)*
> **NANASHI:** "...HO. Ho-something. That feels... familiar. Like a song I used to know."
> **{PLAYER} chooses:**
> - "Hotaru? Firefly?" → **NANASHI:** "...!" *(Nanashi's see-through body glows soft green.)*
> - "Honoka? Hoshi?" → **NANASHI:** "Hmm... no... but close! Look at the drawing!" *(The player tries again; the firefly answer is accepted.)*
> **NANASHI:** "Hotaru. I'm Hotaru. My mom named me after the fireflies at the river."
> **NANASHI:** "I remember now. I remember her voice saying it."
> **HOTARU:** "Thank you for saying my name out loud. That's all it needed."
> **HOTARU:** "Here. Keep the guestbook. Everyone in it is remembered as long as someone carries it."
> **HOTARU:** "If you have a little tanuki statue spirit, let it hold the book at the Spirit Gate and grow a level."
> **HOTARU:** "It'll become a big guardian spirit. The kind that remembers everyone."
> *(Hotaru floats up through the Spirit Gate, glowing like a firefly.)*
> *(The Shrine Acolyte trainer HOTARU, a living girl at the shrine, looks up.)* **ACOLYTE HOTARU:** "...Huh. I just felt like someone said my name. Weird. Nice weird."

**Result:** gets the Book of Names. Yuujinuki that levels up at the Spirit Gate while holding it → Ookinuki. Hotaru the spirit appears at the Spirit Gate at dusk afterward ("I come back to visit. The fireflies are still here.").

---

### SAK-S23: "Café Kumo After Dark" (Dark Roast Bean)
**Type:** Side
**Where:** Café Kumo, Kizuna City back alleys (20:00 to 04:00)   **Trigger:** enter Café Kumo at night   **Needs:** `SAK_CITY_SAVED`
**Reward:** **Dark Roast Bean** (Kakumuka evolution item), Café Kumo's "Night Blend" (heals 60 HP, sold for 400 coins afterward).

> *(A tiny café. Three stools. Soft music. One customer asleep on the counter: a salaryman.)*
> **KUMO:** "...Welcome. ...Sit anywhere."
> **KUMO:** "Sorry. The coffee's... not good tonight. I'm out of the dark roast."
> **KUMO:** "The night workers come in for it. Monorail drivers. Nurses. Bakers. They're tired."
> **KUMO:** "The beans come from a farm up the mountain. The delivery didn't come."
> **KUMO:** "...And something's been in my storeroom. I hear it. I'm scared to look."
> **{PLAYER} chooses:**
> - "I'll look." → **KUMO:** "...Thank you. I'll make you tea. Tea, I have."
> - "What kind of something?" → **KUMO:** "Something with a lot of legs. And it purrs. ...Centipedes don't purr. Right?"
> *(The storeroom. A small black centipede is curled around the last empty bean sack, one eye glowing pink. It's a Mukaru, shivering.)*
> *(When the player gets close, it rears up, scared. Battle: wild Mukaru, Lv 12 / 28 / 44. It can't be Inked here; it runs back behind the sack after.)*
> **KUMO (peeking in):** "...Oh. It's just a little one. It's cold. It's hiding where the coffee smell is."
> **KUMO:** "It's not stealing. It just likes the smell. ...So do I."
> *(Kumo sets out a warm cup. The Mukaru curls around it and calms down.)*
> **KUMO:** "Could you go up the mountain? To the bean farm. Find out what happened to my delivery."
> *(The bean farm is on Final Arc Peak's lower trail. The delivery cart is stuck in the snow. Delivery Boy Ren is trying to push it.)*
> **REN:** "The cart's stuck! And the beans are freezing! I've been here since sunset!"
> *(Push the cart: a quick button-mash. Or, if a Brawl-type is in the party: "{LEAD} pushes the cart free with one shove.")*
> *(Back at Café Kumo. Kumo roasts the beans. The smell fills the whole alley. Tired night workers line up outside.)*
> **MONORAIL CONDUCTOR AYAKO:** "Finally! The dark roast! I can drive until sunrise!"
> **NURSE MAYU:** "Oh, that smell. I could cry."
> **KUMO:** "...They came back. They all came back."
> **KUMO:** "Here. The darkest bean of the batch. I roasted it twice."
> **KUMO:** "That little centipede loves it. If it's grown its tentacle tails, let it hold this bean here in the city."
> **KUMO:** "...It'll turn snow-white. Like it found somewhere warm to belong."

**Result:** gets the Dark Roast Bean. A Kakumuka that levels up anywhere in Kizuna City while holding it → Shiromuka. (Mukaru → Kakumuka at Lv 25 at night.) The little Mukaru lives in the café as a mascot.

---

### SAK-S24: "The Great Noodle Cook-Off" (Hochoret's final stage)
**Type:** Side
**Where:** Ramen Daisuke, Petalfall Village   **Trigger:** talk to Daisuke with a Hochoret-line Echo in the party (or any Blaze-type)   **Needs:** SAK-S05 "Ramen Rush" done
**Reward:** Spirit Ramen x5, the "Golden Ladle" trophy (decor). Sets `SAK_COOKOFF_WON`. After this, a **Shefuret** in the party that levels up Ascends into Gokuret.

> **DAISUKE:** "REGULAR! You're just in time! There's a CHALLENGER!"
> *(A sharp chef in a silver coat stands at the counter, tasting Daisuke's broth with a tiny spoon.)*
> **KOGANE:** "Hmm. Good broth. Old broth. Boring broth."
> **KOGANE:** "I am Chef Kogane, of the Kizuna Culinary School. I challenge this shop to a cook-off."
> **KOGANE:** "If I win, Ramen Daisuke becomes a branch of my school. With my menu. No more 'extra everything.'"
> **DAISUKE:** "NO MORE EXTRA EVERYTHING?! That's my whole PERSONALITY!"
> **DAISUKE:** "Regular! You've got a chef Echo! Cook with me! We'll make the best bowl Sakuraden's ever tasted!"
> **{PLAYER} chooses:**
> - "Let's cook!" → **DAISUKE:** "YES! THAT'S THE SPIRIT! Apron on!"
> - "Can't we just share recipes?" → **KOGANE:** "...Share? Hm. Win first. Then we'll talk."
> **Round 1, the ingredients:** *(Gather three things in 10 in-game minutes: Granny Ine's new rice, a Moon Mochi from Tsuki or the Tea Club, and an egg from Farmer Isamu.)*
> **Round 2, the cooking:** *(Rhythm game: chop, stir, flip. Your Hochoret-line Echo does the flipping. A perfect flip makes the omelet glow.)*
> **Round 3, the battle:** **KOGANE:** "In Sakuraden, the final ingredient is always a battle."
> **BATTLE:** Chef Kogane — Early: Hochoret Lv 16, Nabezumi Lv 16, Campmot Lv 17. Mid: Shefuret Lv 33, Nabeyoroi Lv 33, Yamamot Lv 34. Late: Gokuret Lv 49, Nabeou Lv 49, Yamamot Lv 50.
> **The judging:** *(Three judges taste both bowls: Sensei Hayate, Grandma Fumiko and Head Chef Nobu from Hinode Castle.)*
> **HAYATE:** *(slurp)* "...!!" *(his hair blows straight back)* "THIS BOWL! IT TASTES LIKE THE FIRST DAY OF SPRING!"
> **FUMIKO:** "It tastes like the cookies I'd make if I made noodles. That's a compliment."
> **NOBU:** "...I'm not crying. The steam is in my eyes. It's very good steam."
> **NOBU:** "The winner... Ramen Daisuke and {PLAYER}!"
> *(Your Hochoret-line Echo glows with a warm pink light. Petals fly.)*
> **KOGANE:** "...Your bowl had something mine didn't."
> **DAISUKE:** "Extra everything?"
> **KOGANE:** "...Friends. It tasted like it was made by friends. I cook alone."
> **DAISUKE:** "Then come cook with us sometimes! Teach me your fancy knife thing! I'll teach you extra everything!"
> **KOGANE:** "...Hmph. Thursdays. I'm free Thursdays."
> **DAISUKE:** "Regular, your chef Echo just won a real cook-off! Next time it grows, watch out. It's going to be a MASTER."

**Result:** sets `SAK_COOKOFF_WON`. A Shefuret in the party at the cook-off (or any Shefuret afterward) Ascends into Gokuret at its next level up. Kogane cooks at Ramen Daisuke on Thursdays (rematch, once per week).

---

### SAK-S25: "Wanted: The Lazy Wolf" (Bounty Poster)
**Type:** Side
**Where:** Shiokaze Harbor docks, night   **Trigger:** read the favor board at Bounty Broker Ginko's shack   **Needs:** `SAK_SEAL_2`
**Reward:** **Bounty Poster** (Karirou evolution item), 2,000 coins.

> **GINKO:** "Name's Ginko. You want work? I've got a poster for that."
> **GINKO:** "Lost cat? Done. Stolen pie? Done. Wait. This one's still open. The big one."
> *(A poster: "WANTED: THE LAZY WOLF. For: eating 40 bowls of harbor noodles and never paying. Reward: a lot.")*
> **GINKO:** "Some lanky wolf in a crumpled suit. Shows up at night, eats, does a kick, leaves."
> **GINKO:** "Nobody can catch him. He's too fast. And too relaxed. It's honestly annoying."
> **{PLAYER} chooses:**
> - "I'll bring him in." → **GINKO:** "Ha! I like you, kid. Bring him to the shack. Alive and well, that's the rule."
> - "Maybe he's just hungry." → **GINKO:** "...Maybe. Find out. Then bring him in anyway."
> *(Night. Three noodle stalls on the docks. Each stall owner gives a clue.)*
> **STALL OWNER 1:** "He always orders the spicy one. Sweats a lot. Very calm about it."
> **STALL OWNER 2:** "He paid me once! With a button! A really nice button."
> **STALL OWNER 3:** "He sits at the end of Pier 4. Looks at the stars. Like he's waiting for a ship."
> *(Pier 4. A lanky maned wolf in a rumpled ink-black suit sits on a crate, slurping noodles, ray pistol in his belt. It's a Karirou.)*
> *(It flips into a martial-arts stance with a lazy smile.)*
> **BATTLE:** wild Karirou (Lv 25 / 33 / 47). It can't be Inked until the end of the battle. Every 2 turns it "dodges," raising its Evasion one stage.
> *(After the battle, the Karirou sits back down. It slides a tattered photo across the crate: a small battered spaceship-shaped fishing boat named "Wanderer," and four friends waving.)*
> **GINKO (arriving):** "...That's my old boat. The Wanderer. My old crew."
> **GINKO:** "That wolf was our crew's Echo. When the crew split up, he stayed on the boat. And then I sold the boat."
> **GINKO:** "He's been eating at the harbor every night... waiting for us to come back."
> **GINKO:** "...You big lazy dummy. I've been right here the whole time."
> *(The Karirou blinks. Then grins. Then it eats the last noodle.)*
> **GINKO:** "Bounty's closed. I'll pay for the noodles. All forty bowls. Ugh."
> **GINKO:** "Take this poster, kid. Keep it. It's a good poster. Look at that face."
> **GINKO:** "If you've got a bounty wolf of your own, have it hold the poster here at the harbor and grow a level."
> **GINKO:** "It'll get its own badge. A real hunter. The kind who always comes back to the harbor."
> *(The Karirou stays with Ginko. It sleeps on her shack roof now.)*

**Result:** gets the Bounty Poster. A Karirou that levels up anywhere in Shiokaze Harbor while holding it → Ginkarou. (Tabirou → Karirou at Lv 25.)

---

### SAK-S26: "Winter Camp" (Campmot, Winter Camp Beanie; chain part 1 of 2)
**Type:** Side (2-part chain)
**Where:** Yukimi Highlands campground   **Trigger:** talk to Camper Fuyumi at her tent   **Needs:** `SAK_SEAL_3`
**Reward:** **Winter Camp Beanie** (gear, Head), Rice Ball x5, Campmot tip.

> **FUYUMI:** "Oh. Hi. I'm camping. Alone. It's peaceful."
> **FUYUMI:** "...I forgot my matches. And my firewood. And my pot. It's very peaceful and very cold."
> **FUYUMI:** "Could you help? I'll share my noodles. I have noodles. Noodles, I remembered."
> *(Gather: dry branches under three snowy pine trees, and a flint stone from a hermit crab's rock. The hermit crab is a Yadoshiro. It has a flicker of fire in its little chimney.)*
> *(Battle: wild Yadoshiro, Lv 13 / 29 / 45. If the player wins, it lets them borrow a spark from its chimney. No flint needed.)*
> *(The campfire crackles. Fuyumi's noodles steam. A chubby marmot in a puffy coat waddles out of the snow, sniffing.)*
> **FUYUMI:** "A Campmot! It smells the noodles. Of course it does."
> **FUYUMI:** "Campmots love walking. Big long walks. Then they love sitting by a fire at night."
> **FUYUMI:** "If one leads your team for 5,000 steps... then rests by a fire on Blossom Road at night and grows a level..."
> **FUYUMI:** "It turns into a real camper. Camping chair. Lantern. The whole setup. Very cozy."
> **{PLAYER} chooses:**
> - "Camping alone seems lonely." → **FUYUMI:** "...Sometimes. But it makes camping with someone feel extra warm."
> - "These noodles are amazing." → **FUYUMI:** "...Right?! Snow makes everything taste better. I have a theory about it. It's long."
> **FUYUMI:** "Here. My spare beanie. It's warm. It has a pom-pom."
> **NARRATION:** You received the **Winter Camp Beanie**! *(Gear, Head. You don't slow down in deep snow, and Blaze-type Echoes earn +10% EXP in Sakuraden.)*
> **FUYUMI:** "Oh! Tonight there's a meteor shower. The Noticeboard said so. Come back and watch it with me?"

**Result:** gets the Winter Camp Beanie. Starts SAK-S27 on the next meteor-shower night (the Noticeboard lists one every 5 in-game days; the first one is always the next night).

---

### SAK-S27: "The Star in the Snow" (Falling Star Ember; chain part 2 of 2)
**Type:** Side (2-part chain)
**Where:** Yukimi Highlands, meteor-shower night   **Trigger:** return to Fuyumi's camp on a meteor-shower night   **Needs:** SAK-S26 done
**Reward:** **Falling Star Ember** (Yadojo evolution item), 1,500 coins.

> *(Night. The sky over the Highlands streaks with pink and gold meteors. Fuyumi and the player lie on a tarp in the snow.)*
> **FUYUMI:** "...Wow."
> **FUYUMI:** "I always watch these alone. It's nicer like this. I'm not going to say that again."
> *(One meteor comes down very, very low. It lands with a soft THUMP somewhere past the frozen pond.)*
> **FUYUMI:** "Did that one... LAND?"
> *(Follow the glow. In a snowy hollow: a tiny burning star, the size of a plum, melting a little circle in the snow. Around it, a crowd of hermit crabs, all warming their claws.)*
> *(A Yadojo, hauling its ramshackle castle shell, is trying to scoop the star into its chimney.)*
> **FUYUMI:** "It wants the star for its fireplace. ...Honestly, same."
> *(Battle: wild Yadojo, Lv 26 / 32 / 46. After the battle, it backs away but stays close, watching.)*
> *(The player picks up the Falling Star Ember. It's warm, not hot. It hums.)*
> *(Back at camp, Fuyumi's fire has gone out in the wind. She's shivering.)*
> **FUYUMI:** "It's fine. I'm fine. I have a beanie. ...You have my beanie. I'm fine."
> **{PLAYER} chooses:**
> - "Use the star ember to warm the camp." → *(The player sets the ember in the fire pit. A warm pink fire blooms. The hermit crabs crowd in. Fuyumi laughs.)* **FUYUMI:** "That's the warmest fire I've ever sat by." *(In the morning, the ember is still glowing in the ashes, good as new.)* **FUYUMI:** "A star ember doesn't burn out. It just burns for someone. Keep it. You earned it twice."
> - "Keep it safe in the bag." → *(Fuyumi relights her fire the old way. It takes twenty minutes.)* **FUYUMI:** "It's okay. A star's precious. You should keep it safe." **FUYUMI:** "...My fire's very small. But it's mine."
> *(Either way: the Yadojo creeps over to the fire and settles down beside it, purring like a kettle.)*
> **FUYUMI:** "That castle crab really likes warm things. If it held that ember and grew a level..."
> **FUYUMI:** "...I bet it'd stand up on long legs and walk around like a whole castle. With the star as its heart."

**Result:** gets the Falling Star Ember. Yadojo levels up while holding it → Yadotenshu. (Yadoshiro → Yadojo at Lv 26.) If the player warmed the camp, Fuyumi gives a bonus Spirit Ramen x2 the next morning and calls on the Pageturner later.

---

### SAK-S28: "The Lonely Mask" (Omotekura special encounter)
**Type:** Side (special encounter)
**Where:** Tsukiyu Spirit Baths, Yuugure Shrine Town (night only)   **Trigger:** talk to Bath Keeper Oyu at night   **Needs:** `SAK_SEAL_3`
**Reward:** **Omotekura** joins (Lv 22 / 38 / 52, only if the right choice is made), Spirit Ramen x3, a free bath (heals the party) every night afterward.

> **OYU:** "Welcome, welcome. Shoes off. Worries off. Tails in the basket."
> **OYU:** "Oh, a living guest. How nice. We don't get many. Mind the ghosts. They're shy."
> **OYU:** "...Speaking of shy. Could you help me with a guest? He's been here every night for a month."
> *(In the corner of the bath hall, a see-through jellyfish spirit wearing a pink-and-gold mask floats alone. It drifts toward every guest, holding out a pile of gold flakes. Everyone backs away.)*
> **OYU:** "He doesn't talk. He offers everyone gold. Nobody takes it, and he gets sadder."
> **OYU:** "Some guests did take it, once. Then they only wanted more. That made him sadder still."
> *(The masked spirit floats over to the player. It holds out the gold. Little bells chime from its tentacles.)*
> **{PLAYER} chooses:**
> - "Take the gold." → *(The player gets 500 coins. The spirit's mask tilts down. It floats away and sinks into the bathwater.)* **OYU:** "...Oh, dear. That's what everyone does." *(No Omotekura tonight. Come back tomorrow night; it offers again.)*
> - "No thanks. Want to sit with me instead?" → *(The spirit freezes. Its tentacles slowly lower the gold.)*
> - "Do you want some of my food?" → *(The player offers a Rice Ball. The spirit stares at it for a long time. Then it takes it very gently.)*
> *(After either kind choice: the spirit sits next to the player at the edge of the bath. Bells chime softly. Oyu brings two cups of tea.)*
> **OYU:** "There. That's all he wanted. Someone to sit with who didn't want anything."
> **OYU:** "He's been so lonely, he thought he had to pay people to like him."
> *(The spirit floats up, chiming like a wind chime in a breeze. It hovers by the player's Lorebook.)*
> **OYU:** "Oh my. He wants to go with you. That's never happened."
> **OYU:** "Take good care of him. Feed him. Talk to him. He'll listen to every word."
> **NARRATION:** **Omotekura** joined your party!
> *(If the player chose "Take the gold" three nights in a row, Oyu adds:)* **OYU:** "Dear. I don't think it's the gold he wants to give. Try giving something back."

**Result:** gets Omotekura (single stage, Spirit/Shadow). Oyu's baths heal the party free at night. With Omotekura in the party, Oyu says: "He's chiming in his sleep now. That means happy."

---

### SAK-S29: "One Punch, Zero Fun" (Ippanmo special encounter)
**Type:** Side (special encounter)
**Where:** Hinode Castle, the top of the outer wall   **Trigger:** talk to Fan Club Kid Pochi below the wall   **Needs:** `SAK_SEAL_2`
**Reward:** **Ippanmo** joins (Lv 20 / 38 / 54), Fan Club sash (decor), 1,000 coins.

> **POCHI:** "That's my hero! Up there! On the wall!"
> *(A round pink mole rat with a bald head, gold gloves and a short cape sits on the castle wall, eating a rice cracker. Its face is completely bored.)*
> **POCHI:** "It beat every castle guard. With ONE punch each. Guard Boku cried."
> **CASTLE GUARD BOKU:** "I did not cry. I had petals in my eyes."
> **POCHI:** "But now it's sad. Nobody can last more than one punch. It just sits there. It's so strong it's bored."
> **POCHI:** "Can you make it have fun? Pleeeease?"
> **{PLAYER} chooses:**
> - "I'll give it a real fight!" → **POCHI:** "YES!"
> - "Being bored is okay sometimes." → **POCHI:** "Not for a HERO! Heroes need adventures!"
> *(The player climbs the wall. The mole rat looks up. Blinks. Puts down the cracker.)*
> **IPPANMO:** *(a tiny, flat squeak)*
> **BATTLE (special):** wild Ippanmo (Lv 20 / 38 / 54). Ink is greyed out. **Turn 1:** it always uses **Just a Punch**, a huge Brawl hit.
> *(If the player's Echo is knocked out by the first punch:)* **IPPANMO:** *(sighs, picks up its cracker)* *(The battle ends. Try again tomorrow. Pochi: "Bring something tough! Like a rock! A rock with feelings!")*
> *(If the player's Echo SURVIVES the first punch, by type, Defense, holding a Focus item or with Bond's "hang on at 1 HP":)*
> *(Ippanmo's eyes go wide. Its whole face lights up. Sparkles. Its cape flaps on its own.)*
> **IPPANMO:** *(an excited squeak!!)*
> **POCHI:** "IT'S SMILING! IT'S NEVER SMILED! IT'S HAVING FUN!"
> *(The rest of the battle plays normally. Ink is now allowed.)*
> *(Whether the player wins, loses or Inks it, Ippanmo hops down from the wall, holds out one gold glove for a high five, and follows the player.)*
> **NARRATION:** **Ippanmo** wants to come with you! It joined your party!
> **POCHI:** "Take care of my hero! Make sure it has adventures! And snacks! It likes the spicy crackers!"
> **POCHI:** "Here! An official Fan Club sash! You're member number two!"

**Result:** gets Ippanmo (single stage, Brawl). Once per save. Ippanmo knows **Just a Punch** (Brawl, very high power, 3 PP). Pochi then cheers at every Sakuraden battle the player wins with Ippanmo on the field ("ONE PUNCH! ...Or two! Two is also great!").

---

### SAK-S30: "Special Delivery" (Hokihari tip, Courier Broom Charm)
**Type:** Side
**Where:** Shiokaze Post Office → all over Shiokaze Harbor   **Trigger:** talk to Postmistress Kaede   **Needs:** `SAK_SEAL_2`
**Reward:** **Courier Broom Charm** (gear, Back), 1,200 coins, Hokihari tip.

> **KAEDE:** *(ding!)* "Welcome to Shiokaze Post! Every letter is a little story going somewhere."
> **KAEDE:** "Oh, I'm so glad you're here. My newest courier is... having a hard week."
> *(A little hedgehog in a witch dress and a big cyan ribbon sits under the counter, clutching a tiny broom. It's a Hokihari.)*
> **KAEDE:** "She can't fly. She could last week. Then she dropped a parcel in the bay and now her broom just... won't lift."
> **KAEDE:** "I think she's lost her confidence. Would you do her deliveries with her? Just today?"
> **{PLAYER} chooses:**
> - "Let's deliver!" → **KAEDE:** *(ding!)* "Wonderful! Five parcels! Before the sunset bell!"
> - "Can a broom lose confidence?" → **KAEDE:** "A broom, no. A flier, yes. The broom just listens to her."
> *(Timed delivery around the harbor. The Hokihari walks with the player. At each stop, a short scene.)*
> **1. Sora's Sun-Dango:** **SORA:** "Flour! Thank you! Kuro owes me twelve dango and I'm out of flour."
> **2. Captain Nanami's bathtub:** **NANAMI:** "A parcel? For ME? It's a new rubber duck! FIRST MATE DUCK! WELCOME ABOARD!"
> **3. Seagull-Watcher Ben:** **BEN:** "Binoculars! Now I can count the far seagulls! Four hundred and— they moved. Starting over."
> **4. Grandpa Shiro:** **OLD CAPTAIN SHIRO:** "My old captain's hat, back from the repair shop! I bounce better in a hat."
> **5. The lighthouse:** *(The last parcel is for the lighthouse keeper, at the top of the cliff. The stairs are blocked by a fallen rock.)*
> *(The Hokihari looks up at the lighthouse. It looks at its broom. It looks at the player.)*
> **{PLAYER} chooses:**
> - "You can do it. I'll be right here." → *(The Hokihari grips the broom. Wobbles. Rises one inch. Two. Then it zooms straight up to the lighthouse balcony.)*
> - "Want to try together?" → *(The player holds the end of the broom. The Hokihari lifts both of them just enough to hop the rock. Then it flies the last part alone.)*
> **LIGHTHOUSE KEEPER UMI:** "A letter from my daughter! She's coming home for the festival!"
> *(The Hokihari flies back down in a big happy loop and lands on the player's head.)*
> **KAEDE:** *(ding ding ding!)* "She's FLYING! Oh, I knew it! She just needed someone to fly with."
> **KAEDE:** "Here. Our couriers wear these. A little broom charm. It makes you feel lighter."
> **NARRATION:** You received the **Courier Broom Charm**! *(Gear, Back. Field ability "Broom Hop": glide off ledges and piers, and hop short water gaps in Shiokaze Harbor without Surf.)*
> **KAEDE:** "If you ever raise a courier hedgehog of your own, love it with all your heart..."
> **KAEDE:** "...then bring it here to the harbor and let it grow. It'll fly over the whole town with a lantern."

**Result:** gets the Courier Broom Charm. Hokihari with max Bond that levels up anywhere in Shiokaze Harbor → Takuhari. (Kaede's own Hokihari stays at the post office.)

---

### SAK-S31: "Double Court" (Tobikko's Double Battles, Rooftop Runners)
**Type:** Side (repeatable ladder)
**Where:** Starfall Academy gym   **Trigger:** talk to Volleyball Captain Takane   **Needs:** `SAK_CITY_SAVED`
**Reward:** **Rooftop Runners** (gear, Shoes) after 10 wins, Glow Stick x1 per win, Double Court Champion pennant (decor).

> **TAKANE:** "HEY! YOU! You look like you can JUMP!"
> **TAKANE:** "I'm Takane, captain of the Starfall Jumpers! We play Double Court! Two Echoes each! One net!"
> **TAKANE:** "Win ten Double Battles on this court and you get the Jumper's prize! Shoes that make you FLY!"
> **TAKANE:** "...Not fly. Run fast. And jump rooftops. It's basically flying."
> **{PLAYER} chooses:**
> - "Let's go!" → **TAKANE:** "THAT'S THE ENERGY! First match, me!"
> - "I'm not very tall." → **TAKANE:** "NEITHER AM I! Tall isn't the point! PUSHING OFF is the point!"
*(The ladder: 10 Double Battles on the court, one per visit or all at once. The order repeats. Each is two trainers or one trainer with two Echoes.)*
> **Match 1, Captain Takane:** (Tobikko Lv 12 / Tobiace 29 / Tobisora 45, Tsubajet Lv 12 / Swiftroid 29 / Hanegaroid 45). "JUMP!" ("You jumped higher! HOW?!")
> **Match 2, Setter Kenji (the Lunch Club president):** (Kekihamu Lv 12 / Gitahamu 29 / Rokkuhamu 45, Mejiru Lv 12 / Mejistar 29 / Mejidiva 45). "Friendship Bento power!" ("...We need more rice.")
> **Match 3, Twins Kai and Rei from the dojo:** (Kabebit Lv 13 / Kabeguard 30 / Kabeguard 46, Tsugibun Lv 13 / Inheribit 30 / Sparkhare 46). "We're TERRIBLE!" / "But we're TERRIBLE TOGETHER!"
> **Match 4, Baller Junpei:** (Dankuroo Lv 13 / Rebakuroo 30 / Tensaikuroo 46, Tobikko Lv 13 / Tobiace 30 / Tobisora 46). "Wrong sport! Same energy!"
> **Match 5, Skater Yuzuki:** (Futapen Lv 14 / Kyuapen 31 / Kirapen 47, Koorine Lv 14 / Swanspin 31 / Kinswan 47). "Spin AND jump!"
> **Matches 6 to 10:** rematches of 1 to 5, one level band higher (+3 levels). Match 10 is always Takane.
> **TAKANE (after win 10):** "TEN! You're a real Jumper now!"
> **TAKANE:** "Here. Rooftop Runners. Spring soles. Lace them tight!"
> **NARRATION:** You received the **Rooftop Runners**! *(Gear, Shoes. You run 25% faster everywhere. Field ability "Rooftop Dash": cross the marked rooftop gaps in Kizuna City, which hide chests and shortcuts.)*
> **TAKANE:** "And your little jumping Echo! The jerboa! Ten Double Battle wins and it'll reach the sky!"
> **TAKANE:** "...Wait, did it win these with you? Then it already counts! Check your Training Diary!"

**Result:** gets the Rooftop Runners after 10 wins. Every Double Battle the player wins anywhere counts toward Tobiace → Tobisora (10 wins with it in the party; shown in the Training Diary, SAK-E15). The Double Court stays open: one match per day afterward.

---

### SAK-S32: "Save the Idol Club" (Mejiru, Idol Stage Ribbon)
**Type:** Side
**Where:** Starfall Academy, the old club room and the rooftop stage   **Trigger:** talk to Idol Club President Utako   **Needs:** `SAK_SEAL_3`
**Reward:** **Idol Stage Ribbon** (gear, Accessory), Glow Stick x5. Sets `SAK_IDOL_CLUB_SAVED`.

> **UTAKO:** "Welcome to the Idol Club! Members: me! Fans: also me!"
> **UTAKO:** "Vice Principal Kirin says a club needs six members. If I don't have six by Friday, it closes!"
> **UTAKO:** "Forever! The club room becomes a storage closet! For MOPS!"
> **UTAKO:** "Please! Help me find five members! They can be people OR Echoes! The rules don't say!"
> **KIRIN (from the door):** "...The rules don't say. I checked. Disappointingly."
> **{PLAYER} chooses:**
> - "Let's find five members!" → **UTAKO:** "YES! Okay, I'm writing that on my arm!"
> - "Why do you want an idol club so much?" → **UTAKO:** "Because when Mira sang on the roof, I felt brave for the first time. I want to make someone else feel that."
> *(Recruit five members. Each one is a small scene.)*
> **1. Mira Starlight:** **MIRA:** "An idol club? I'm IN! As an advisor! I'm too famous to be a member! ...That sounded bad. I'm in!"
> **2. Transfer Student Yuki:** **YUKI:** "...Me? Sing? ...Okay. It IS the start of my story. Everyone keeps saying so."
> **3. Hana (from the Talent Show):** **HANA:** "If I'm in the club, I can practice for next year's show. Rival, you're helping me win, you know."
> **4. Janitor Goro:** **GORO:** "I'm fan number one. Can a fan be a member? ...Backup dancer? I can do backup dancer."
> **5. A wild Mejiru on the rooftop garden:** *(A tiny white-eye songbird holds a heart-shaped flyer in its beak: the club's own flyer. Battle: wild Mejiru, Lv 14 / 30 / 46. Win, and it drops the flyer on Utako's desk and sits on her head.)*
> **UTAKO:** "SIX! WITH ME, THAT'S SIX!"
> *(Friday. The rooftop stage. The new Idol Club performs. The player picks the club's song with a choice.)*
> **{PLAYER} chooses:**
> - "A fast song!" → *(Everyone dances. Goro's backup dancing gets the biggest cheer.)*
> - "A slow song!" → *(The crowd sways. Even Kirin sways. A little.)*
> - "A song about lunch!" → *(The Lunch Club shows up and sings along. It becomes the school's new anthem.)*
> **KIRIN:** "...The Idol Club may stay. It is... a very loud club. Approved."
> **UTAKO:** "We did it! Here! The club's lucky ribbon! The first one I ever made!"
> **NARRATION:** You received the **Idol Stage Ribbon**! *(Gear, Accessory. Wild Radiant-type Echoes appear more often in Sakuraden.)*
> **UTAKO:** "If you raise a Mejiru, bring it to Starfall Academy to grow at Lv 20! Our school makes idols!"
> **UTAKO:** "And when your whole team is six strong, it'll become a center idol. Six members. Like us!"

**Result:** gets the Idol Stage Ribbon. Sets `SAK_IDOL_CLUB_SAVED`. Mejiru → Mejistar at Lv 20 or higher while at Starfall Academy; Mejistar levels up with a full party of six → Mejidiva. The Idol Club performs on the rooftop every Friday night, and Utako becomes a trainer (Mejiru Lv 15 / Mejistar 31 / Mejidiva 47, Hoshizara Lv 15 / Butaizara 31 / Butaizara 47, Kekihamu Lv 14 / Gitahamu 30 / Rokkuhamu 46).

---

### 13.4 New evolution quests

### SAK-E06: "The Box in the Bamboo" (Kizutachi SPLIT, Sun Hanafuda, Wave-Pattern Haori)
**Type:** Evolution (split choice, 2 parts)
**Where:** Kagemori Forest at night → Yuugure tea house   **Trigger:** enter Kagemori Forest at night with a Kizutachi-line Echo in the party, or talk to Hunter Sakaki at the east watchtower   **Needs:** `SAK_FOREST_DONE` (Part 2 needs `SAK_SEAL_3`)
**Reward:** **Wave-Pattern Haori** (gear, Back), **Sun Hanafuda** (Part 2). Sets `SAK_SHELTERED_ONI` or `SAK_ONI_DRIVEN`.

**Part 1: The box**
> *(Night. Kagemori Forest. Rain drips off the bamboo. A small pink lacquered box sits in the mud by the path. It's shaking.)*
> *(If a Kizutachi-line Echo is in the party, it runs to the box and puts its paws on the lid.)*
> *(The lid opens a crack. Two glowing pink eyes look out. A cream stoat with two tiny horns is curled up inside, a sakura twig in its teeth. One paw is hurt.)*
> **{PLAYER} chooses:**
> - "Hey there. You're okay." → *(The horned stoat growls softly. Then it sees the Kizutachi and goes quiet.)*
> - "Is it... an oni?" → *(The horned stoat flinches and pulls the lid down.)*
> *(Footsteps. A lantern. A tall swordsman in a dark coat.)*
> **SAKAKI:** "Step away from the box."
> **SAKAKI:** "I am Sakaki. I guard the academy children at night. That is a night thing. A horned one."
> **SAKAKI:** "Horned night things don't stay near the academy. They get hungry. They get wild. Rule of the tower."
> **SAKAKI:** "I'll carry it out past the forest edge. It won't be hurt. It just can't stay."
> *(The horned stoat holds the sakura twig tighter. It isn't biting anyone. It's shaking.)*
> **{PLAYER} chooses:**
> - "It's hurt. It stays with us. I'll look after it." → **SAKAKI:** "...You'd stake your name on a night thing?" **{PLAYER}:** *(nods)* **SAKAKI:** "Then show me your resolve. A guardian has to be strong enough to keep their promises."
>   **BATTLE:** Hunter Sakaki — Early: Kibamaru Lv 14, Kizutachi Lv 15. Mid: Kibanyou Lv 31, Nagaretachi Lv 32. Late: Kibagami Lv 47, Hinotachi Lv 48.
>   **SAKAKI (win or lose):** "...You didn't let go of the box once. Not even mid-battle."
>   **SAKAKI:** "Fine. It stays. At the academy. With Master Oboro. Under MY watch."
>   *(The horned stoat peeks out and touches the Kizutachi's nose with its own. Both of them glow, very faintly.)*
>   **SAKAKI:** "...Look at that. Your swordsman thinks of it as family."
>   **SAKAKI:** "Hm. If your Kizutachi grows up at night, after this... it might take after its new sibling."
>   *(Sets `SAK_SHELTERED_ONI`.)*
> - "...You're the guard. You know best." → **SAKAKI:** "Hm. Wise. Maybe." *(Sakaki lifts the box gently and walks into the dark. The horned stoat looks back once.)* *(Sets `SAK_ONI_DRIVEN`. The night path stays closed: a Kizutachi that levels up at night just doesn't Ascend.)* *(If the player comes back to Sakaki at night later:)* **SAKAKI:** "...It's still at the forest edge. Every night. Waiting by the path. Go get it, if you've changed your mind. I won't stop you." *(Bring the box back to the academy: sets `SAK_SHELTERED_ONI`.)*
> **SAKAKI:** "Here. You're out in the forest at night more than I'd like. Wear this. Ki gathers around it."
> **NARRATION:** You received the **Wave-Pattern Haori**! *(Gear, Back. Wild Ki-type Echoes appear more often in Sakuraden.)*
> **SAKAKI:** "A Kizutachi that grows up in daylight takes the way of water. Its blade flows."
> **SAKAKI:** "After that, it needs the sun. Grandma Kiku in Yuugure has a card of the sun. She doesn't give it away. She makes you win it."
> **OBORO (at the academy, if sheltered):** "A horned guest! How exciting. It eats sakura twigs. I have a whole tree. We'll be fine."

**Part 2: The Sun Card**
> *(Yuugure tea house, the corner table. Grandma Kiku is shuffling flower cards.)*
> **KIKU:** "Flower cards, dear? Twelve months, forty-eight cards. Pick a card."
> **KIKU:** "Ah. You want the cedar sun. Sakaki sent you. That boy has never once smiled at me."
> **KIKU:** "Best of three. Matching game. You match a card from your hand to a card on the table of the same month."
> *(Mini-game: three rounds of a simple flower-card matching game. Grandma Kiku "accidentally" shows her hand in round 1. In round 3 she plays for real.)*
> **KIKU (if you win 2 of 3):** "Oh, you little thief! I mean that lovingly."
> **KIKU (if you lose):** "Again tomorrow, dear. I'll still be here. I'm always here. Ask anyone."
> **KIKU:** "My husband carved this sun card from cedar. He said it glows at dawn for anyone who protects someone."
> **KIKU:** "Use it on your water swordsman. It'll wake up the fire under the water."
> **KIKU:** "And then, at dawn, when it's strong enough... it'll shine like the morning. He always said so."

**Result:** gets the Wave-Pattern Haori and the Sun Hanafuda. The full Kizutachi family:
- Kizutachi → **Nagaretachi** at Lv 20 or higher, leveling up in **daytime**.
- Nagaretachi + **Sun Hanafuda** (use) → **Hinotachi**. Hinotachi → **Taiyotachi** at Lv 54, leveling up at dawn (05:00 to 07:00).
- **Split:** Kizutachi → **Onitachi** at Lv 20 or higher, leveling up at **night**, only after `SAK_SHELTERED_ONI`. Onitachi with max Bond that levels up at dawn → **Asahitachi** (it stands in the sun and isn't afraid).
- Kiku gives one Sun Hanafuda; later ones can be won from her once per day.

---

### SAK-E07: "One Wish at the Well" (Mahoram SPLIT: hope or despair)
**Type:** Evolution (split choice, 2 parts)
**Where:** the Wishing Well, Petalfall, at night → the Gloom Maze inside the well   **Trigger:** look into the Wishing Well at night (any time after `SAK_ARRIVED`)   **Needs:** `SAK_ARRIVED`; Part 2 needs a Kiboram in the party
**Reward:** Part 1: **Mahoram** (Lv 12 / 28 / 44) and `SAK_WISH_CONTRACT`. Part 2: **Bright Wishgem** or **Clouded Wishgem**. Sets `SAK_WISH_BRIGHT` or `SAK_WISH_CLOUDED`.

**Part 1: The contract**
> *(Night. The Wishing Well glows from below. A croak echoes up.)*
> **UME:** "Good evening. *ribbit.* You may call me Ume. Grandma Fumiko calls me 'the frog.'"
> **UME:** "She thinks I'm a statue. I've let her think that for sixty years. *ribbit.* It's funnier."
> *(A fluffy pink lamb with a cyan ribbon climbs out of the well bucket. A gold egg-shaped gem hangs from its collar.)*
> **UME:** "This little Mahoram came up with tonight's water. It wants to be a hero of hope."
> **UME:** "I can grant it one wish. Its first. But a wish is also a promise."
> **UME:** "If it wishes to shine, it must go where things are gloomy and shine there. *ribbit.* Even when it's hard."
> **UME:** "Would you be its partner? And let it make that promise?"
> **{PLAYER} chooses:**
> - "Yes. We'll keep the promise together." → **UME:** "Then the contract is made. *ribbit.* Gently. No tricks. I don't do tricks."
> - "What happens if it breaks the promise?" → **UME:** "Then the hope inside it gets cloudy. It's not a curse, child. It's just what happens to hope that's left alone." **UME:** "...Still want to?" *(Yes → the contract is made.)*
> **NARRATION:** Mahoram joined your party! Its collar gem glows softly. *(Sets `SAK_WISH_CONTRACT`.)*
> **UME:** "Its wish will come true when it's strong enough. Level 22. Then it'll wear its magical dress."
> **UME:** "Come back with it then. *ribbit.* There's always a gloom somewhere that needs a light."

**Part 2: The Gloom Maze**
> *(Night. The player returns with a Kiboram. Ume looks worried.)*
> **UME:** "Ah. Good timing. Bad night. *ribbit.*"
> **UME:** "A girl named Kanae wished on my well last week. She wished her Echo would never get tired again."
> **UME:** "I warned her. She wished anyway. Now her Echo can't sleep. It's exhausted and it can't rest."
> **UME:** "And all her sad feelings have grown into a maze. Down there. In the well."
> *(The bucket lowers the player into the well. Below: a twisting maze of candy colors and dark ribbons. Grey sad-faced shapes drift around.)*
> *(Gloom Maze: 3 small rooms. In each, a "Gloom" (a wild Ringobat, Mukaru or Kaerimu at the tier level) blocks the way. Kiboram must be in the party.)*
> *(At the center: Kanae, curled up next to her Mochibun, which is wide awake and shaking with tiredness.)*
> **KANAE:** "It's my fault. I made a stupid wish. Now it can't even close its eyes."
> **KANAE:** "Wishes are dumb. Hoping is dumb. Every time I hope for something, it goes wrong."
> *(Kiboram's collar gem flickers. Ume's voice echoes down from above.)* **UME:** "Choose carefully. *ribbit.* Your Echo's gem is listening to you."
> **{PLAYER} chooses:**
> - "Wishes can go wrong. That's why we fix them together." → *(Kiboram steps forward and sings. Its gem turns bright gold. Light pours through the maze.)* **KANAE:** "...Together?" *(Kanae hugs her Mochibun. The Mochibun yawns. Then it falls asleep in her arms.)* **KANAE:** "It's sleeping! It's SLEEPING! ...Okay. Maybe hoping isn't dumb. Maybe it just needs help." *(The maze melts away. Sets `SAK_WISH_BRIGHT`. Gets the **Bright Wishgem**.)*
> - "You're right. Hoping only hurts." → *(Kiboram's gem turns cloudy and dark. The maze stops growing. It goes very still.)* **KANAE:** "...Yeah. Yeah. See? Even the Echoweaver says so." *(Ume lifts them all out of the well. The Mochibun finally drops asleep from pure tiredness at dawn. Kanae doesn't smile.)* **UME:** "*ribbit.* ...Hope left alone gets cloudy. Even yours, child." *(The maze stays in the well, and its door opens on full-moon nights as a small battle area. Sets `SAK_WISH_CLOUDED`. Gets the **Clouded Wishgem**.)*
> **UME:** "Give that gem to your Kiboram when it reaches Level 42."
> **UME (if Bright):** "With a bright gem, it'll become something like a goddess of hope. Wings and all. *ribbit.*"
> **UME (if Clouded):** "With a clouded gem... it'll become what hope turns into when it's given up. A witch of despair. It's still your partner. It'll just be... very sad. And very strong."
> **UME:** "And if you ever want to change it... come to me on a full moon with the other kind of heart. A gem can be polished. Or clouded. Once per full moon. *ribbit.*"
> *(If `SAK_WISH_CLOUDED`, later, Kanae appears by the well:)* **KANAE:** "...I came back. I wanted to try one more wish. A small one. Is that allowed?" *(If the player says yes, Ume polishes the gem for free that night.)*

**Result:** Mahoram → **Kiboram** at Lv 22 after `SAK_WISH_CONTRACT`. Kiboram at Lv 42 holding the **Bright Wishgem** → **Hikariram**, or holding the **Clouded Wishgem** → **Zetsuboram**. Ume can swap a gem's kind once per full moon (both gems can be owned in one save that way).

---

### SAK-E08: "A Blade Is a Question" (Kibamaru SPLIT, Fang Cleaver)
**Type:** Evolution (split choice)
**Where:** Swordsmith Kanetsugu's forge, Yuugure → Moonless Tunnel → Petalfall   **Trigger:** talk to Kanetsugu with a Kibanyou in the party   **Needs:** `SAK_SEAL_3`
**Reward:** **Fang Cleaver** (Kibanyou held item for the Kibagami path).

> *(The forge by the river. Kanetsugu hammers. Sparks. He looks up at the player's Kibanyou and its chipped cleaver.)*
> **KANETSUGU:** *(clang)*
> **APPRENTICE YOSHI:** "He says yes. He means, 'That blade is chipped. I'll fix it.' I translate. I'm the apprentice."
> **YOSHI:** "Master Kanetsugu needs two things. Iron sand from the Moonless Tunnel. And... a bead cord? From Petalfall?"
> **KANETSUGU:** *(clang clang clang)*
> **YOSHI:** "'Come back tomorrow.' He means 'go get them.' He says that a lot."
> *(Iron sand: the deepest room of the Moonless Tunnel, past Tunnel Delver Riku. Dig at the glittering wall.)*
> *(The bead cord: Grandma Fumiko. "A cord of sakura beads? I have one! I made it for my old dog. He was half wolf. All heart.")*
> **FUMIKO:** "Here. Tie it on your Echo. It helps a wild heart remember who it belongs to."
> *(Back at the forge. Kanetsugu works all night. At dawn, he holds up a huge glowing fang-shaped cleaver.)*
> **KANETSUGU:** "...A blade is a question. Who holds it is the answer."
> **KANETSUGU:** "This dhole has demon blood. Its cleaver holds it steady. Holds it to itself."
> **KANETSUGU:** "At Level 38, if it holds this blade... it stays itself. It becomes a guardian. The blade turns gold."
> **KANETSUGU:** "If it holds nothing... the blood takes over. Wild. Fast. Not evil. Just not tame."
> *(He hands it over. Then, unusually, he keeps talking.)*
> **KANETSUGU:** "Both are your Echo. Neither is wrong. Choose for it. Or let it choose."
> **{PLAYER} chooses:**
> - "We'll keep it steady." → **KANETSUGU:** *(clang)* "...Good."
> - "Maybe it wants to be wild." → **KANETSUGU:** *(clang)* "...Also good. Keep the blade anyway. A wild heart may want it back someday."
> **YOSHI:** "Whoa. He said like thirty words. That's his record. I'm writing it down."

**Result:** gets the Fang Cleaver. Kibamaru → Kibanyou at Lv 16. Kibanyou at Lv 38 **holding the Fang Cleaver** → **Kibagami**; Kibanyou at Lv 38 **holding no item at all** → **Kibaryoma**. (Holding any other item: no Ascension at 38; it tries again next level.)

---

### SAK-E09: "The Cracked Statue" (Tatekame SPLIT, Wrath Shard)
**Type:** Evolution (split choice)
**Where:** Kabegaki Ward moat and the cracked statue by the inner gate   **Trigger:** talk to Old Shieldbearer Kamejii with a Gokame in the party   **Needs:** `SAK_CITY_SAVED`
**Reward:** **Wrath Shard** (if taken), or Kamejii's Bond tip and Rice Ball x5 (if left). `ALIGN` changes (see choice).

> **KAMEJII:** "Bah. A shield-tortoise. And a grumpy one. Good. Grumpy ones last longest."
> **KAMEJII:** "Did you know the Gokame line was once a hero of the ward? Summoned with only a shield."
> **KAMEJII:** "Everyone else got a sword. A spear. A bow. It got a shield. Then the others blamed it for everything."
> **KAMEJII:** "It never forgave them. Its shell grew heavy. Heavier every year."
> **KAMEJII:** "Go look at the statue by the inner gate. The cracked one. Your Gokame wants to."
> *(The statue: a tortoise warrior with a cracked shield. A red-black crystal glows in the crack. A low voice whispers from it.)*
> **WRATH SHARD:** "...You. Shield-bearer. They betrayed you, didn't they? They always do."
> **WRATH SHARD:** "Take me. Hold me. Your shield will burn. Nobody will ever push you around again."
> **WRATH SHARD:** "Trust is for fools. Anger never leaves you."
> *(Gokame's shell darkens a little. It looks at the player.)*
> **{PLAYER} chooses:**
> - "We'll take it. Nobody pushes us around." → *(The player pulls the shard from the statue. It's hot. Gokame's eyes flash gold for a second.)* **KAMEJII (behind them):** "...Bah. I took it too, once. Carried it forty years. Heavy, isn't it." *(`ALIGN` -10. Gets the **Wrath Shard**.)*
> - "Leave it. We're going to learn to trust again." → *(The shard flickers angrily, then goes dim.)* **KAMEJII:** "...Hm. You put the stone down before you even picked it up. Smart. Smarter than me." **KAMEJII:** "Train with it. Love it. At Level 40, if your Gokame trusts you with its whole heart, its shield will bloom." *(`ALIGN` +10. Gets Rice Ball x5.)*
> *(If the player left it, they can come back later. The shard is still there.)* **WRATH SHARD:** "...You came back. They all come back." *(Taking it now gives the Wrath Shard with no `ALIGN` change.)*
> **KAMEJII:** "Remember. A shield that protects only itself is just a wall. A shield that protects friends... that's a hero."

**Result:** Tatekame → Gokame at Lv 18. Gokame at Lv 40 **holding the Wrath Shard** → **Ikarikame**. Gokame at Lv 40 with **max Bond** (not holding the Wrath Shard) → **Jihikame**.

---

### SAK-E10: "Two Stars, One Spotlight" (Hoshizara SPLIT, Black Star Pin)
**Type:** Evolution (split choice)
**Where:** Shiokaze Harbor pier at night → Starfall Academy rooftop stage   **Trigger:** talk to Mimi, crying on the pier at night, with a Hoshizara-line Echo in the party   **Needs:** `SAK_SEAL_2`
**Reward:** **Black Star Pin** (always found), Glow Stick x3. Mimi becomes a trainer.

> *(Night. The end of the Shiokaze pier. A girl in a sparkly stage jacket sits with her feet over the water. A harp seal pup with star-shaped eyes leans on her.)*
> **MIMI:** "Oh. Sorry. I'm not crying. The sea is just very salty tonight."
> **MIMI:** "I'm Mimi. I was going to sing in the Starfall Talent Show. My first big stage."
> **MIMI:** "But a talent agent named Kurobo told everyone my song was stolen. It wasn't. He just wanted his own singer to win."
> **MIMI:** "Now nobody will let me on stage. He even blanked my posters."
> *(A shiny black pin in the shape of a star lies on the pier. It glints darkly.)*
> **MIMI:** "That's his. He dropped it. It's his lucky pin. He says it's how he 'gets back at anyone.'"
> *(The player's Hoshizara-line Echo stares at the pin. One of its star eyes glints dark pink.)*
> **{PLAYER} chooses:**
> - "Let's make him pay. Use his own pin." → *(The player picks up the Black Star Pin. It's cold.)* **MIMI:** "...Pay? How?" *(At night, the player and Mimi follow Kurobo to his office above the fish market. With the pin, the player finds his filing cabinet: every poster he blanked, every lie he told. They pin the proof to the harbor favor board for everyone to see.)* **GINKO:** "Hoo. That's a lot of proof. Kurobo's done in this town." **KUROBO:** "My career! My lucky pin! WHO DID THIS?!" **MIMI:** "...It felt good. For a second. Now I just feel tired." *(Mimi gets back into the show, but she says she doesn't want to sing this year.)*
> - "Forget him. You should just sing." → **MIMI:** "...Just sing? Without permission?" *(The player helps Mimi restore three of her blanked posters with Ink. Then: the Starfall rooftop at night, an open-mic night. Mira Starlight is hosting.)* **MIRA:** "Next up... someone I've never heard of! Mimi!" *(Mimi sings. Her harp seal sways. The crowd waves glow sticks.)* **MIMI:** "...They're clapping. For ME. Not because of anything. Just because of the song." *(Kurobo, in the back row, quietly leaves. Mira signs Mimi up for the Talent Show herself.)* *(Later, the player finds the Black Star Pin still lying on the pier.)*
> **MIMI:** "Your seal pup has star eyes too. Like mine."
> **MIMI:** "Star-eyed Echoes become whatever they're chasing. The stage. Or getting even."
> **MIMI:** "Love it lots and let it grow to 30, and it'll want the stage."
> **MIMI:** "But if it grows at night, at 30, holding that black pin... it'll chase revenge instead. Cold and smart. A shadow star."
> **BATTLE:** Mimi (after either choice) — Early: Hoshizara Lv 15, Mejiru Lv 15. Mid: Butaizara Lv 32, Mejistar Lv 31. Late: Butaizara Lv 48, Mejidiva Lv 47.
> **MIMI (if you win):** "You and your seal really shine together. That's the whole trick, isn't it?"

**Result:** gets the Black Star Pin (and Glow Sticks). Hoshizara at Lv 30 with **max Bond** → **Butaizara**; Butaizara at Lv 50 after winning the Starfall Talent Show (SAK-S03) → **Ichibanzara**. **Split:** Hoshizara at Lv 30, leveling up **at night while holding the Black Star Pin** → **Fukushuzara**; Fukushuzara at Lv 50 at night → **Kurozara**. (If both conditions are true at the same level up, the held pin wins.)

---

### SAK-E11: "The Reverse Edge" (Sakasagi SPLIT, Reverse-Edge Blade, Ronin Straw Hat)
**Type:** Evolution (split choice)
**Where:** Yuugure river bank (Ronin Elder Sakon) → Kanetsugu's forge   **Trigger:** talk to Sakon with a Rurosagi in the party   **Needs:** `SAK_SEAL_3`
**Reward:** **Reverse-Edge Blade** (Rurosagi held item for the Mamorisagi path), **Ronin Straw Hat** (gear, Head).

> **SAKON:** "Hm, hm. A heron swordsman. Holding its blade the wrong way round. Like me."
> **SAKON:** "Long ago, I was a fast blade. Too fast. I won every duel. I left a lot of people sad."
> **SAKON:** "One day, I flipped my sword over. Edge facing me. And I made a vow. Protect. Never hurt."
> **SAKON:** "I've kept it forty years. It's the hardest thing I've ever done. Harder than any duel."
> **SAKON:** "Your Rurosagi is standing at the same crossroads I stood at. I think it wants a vow too."
> **{PLAYER} chooses:**
> - "We'll make the vow. Protect, not hurt." → **SAKON:** "Hm, hm. Then we need a proper blade. Edge on the back. Come."
> - "Isn't being strong the point?" → **SAKON:** "Strength is a tool. A tool doesn't decide. The hand does. ...Come anyway. Let me show you."
> *(The forge. Kanetsugu forges a blade with the sharp edge on the wrong side.)*
> **KANETSUGU:** *(clang)* "...A blade that won't cut the one you swing at. Only the one who swings it, if they forget."
> *(Then, a test: a gang of three Raider Captain Ryuga's sea-raiders are bullying a noodle stall by the river.)*
> **BATTLE (triple trainer gauntlet, no healing between):** Raider Ito (Ikusapuff Lv 15 / Senpuff 32 / Senpuff 48), Raider Ebi (Kiseikani Lv 15 / Kiseiclaw 32 / Kyoseikani 48), Raider Gon (Tatekame Lv 16 / Gokame 33 / Ikarikame 49).
> **SAKON (after):** "Hm, hm. You stopped them. Nobody got hurt. Not even them. That's the vow."
> **SAKON:** "Here. My old hat. It's seen a lot of roads. It'll see a lot more with you."
> **NARRATION:** You received the **Ronin Straw Hat**! *(Gear, Head. Brawl-type Echoes earn +10% EXP in Sakuraden.)*
> **SAKON:** "Give the blade to your Rurosagi. At Level 42, holding it, it keeps its vow forever. A protector."
> **SAKON:** "But I'll be honest with you. Every vow has a shadow."
> **SAKON:** "If your heron has knocked out a hundred foes... and grows at Level 42, at night, without that blade..."
> **SAKON:** "...the old fast blade comes back. Cold eyes. Under the moon. I've seen it. In the mirror."
> **SAKON:** "It's still your partner. But it will remember a version of itself that frightens it."

**Result:** gets the Reverse-Edge Blade and Ronin Straw Hat. Sakasagi → Rurosagi at Lv 18. Rurosagi at Lv 42 **holding the Reverse-Edge Blade** → **Mamorisagi**. **Split:** Rurosagi that has **knocked out 100 foes** (Training Diary) and levels up at Lv 42 or higher **at night, not holding the blade** → **Hitokirisagi**.

---

### SAK-E12: "Blades or Seeds" (Ikusapuff SPLIT, Vengeance Dagger)
**Type:** Evolution (split choice)
**Where:** Gull Rock (Shiokaze Harbor) and the Petalfall Rice Paddies   **Trigger:** lose to Raider Captain Ryuga at Gull Rock with a Senpuff in the party, or talk to Granny Ine with a Senpuff in the party   **Needs:** `SAK_SEAL_2`
**Reward:** **Vengeance Dagger** (if taken), or Granny Ine's straw sandals (decor) and Rice Ball x5 (if refused). `ALIGN` changes (see choice).

> *(Gull Rock. Wind and spray. Raider Captain Ryuga's tiny ship bobs below.)*
> **RYUGA:** "HAAR! You again! Ha! Your puffin looks angry. GOOD. Angry is useful."
> **RYUGA:** "Every one of my raiders grew up on revenge. Beat us once, and we never stop coming."
> *(He pulls a notched black dagger from his belt and holds it out to the player's Senpuff.)*
> **RYUGA:** "A Vengeance Dagger. Hold this, and every loss becomes a reason to get stronger."
> **RYUGA:** "Every person who beat you goes on the list. You never forget. You never forgive. You never lose again."
> *(Far away, on the wind, the faint sound of someone humming a planting song.)*
> **{PLAYER} chooses:**
> - "Take the dagger." → *(The Senpuff grips it. Its eyes go flat and cold for a second.)* **RYUGA:** "HAAR! Now THAT'S a raider!" *(`ALIGN` -10. Gets the **Vengeance Dagger**.)*
> - "No. We're going somewhere else." → **RYUGA:** "...Where else is there?!" *(He jams the dagger into the rock.)* **RYUGA:** "It'll be here. They always come back for it." *(`ALIGN` +10. The dagger stays in Gull Rock; it can be taken later with no `ALIGN` change.)*
> *(Petalfall Rice Paddies. Granny Ine is ankle-deep in mud, planting rice in a straight row.)*
> **INE:** "Mind your boots, sprout! ...Oh. A puffin warrior. With scars on its wings. Come here, little one."
> **INE:** "My son was a raider once. Like Ryuga. Angry all the time. Lost a lot. Won a lot. Never happy."
> **INE:** "Then he lost five times in a row. Came home with nothing. And I handed him a bundle of rice sprouts."
> **INE:** "He planted all day. He didn't say a word. At sunset he said, 'Mom. That's the first thing I ever made that didn't break something.'"
> **INE:** "Now he grows the best rice in Sakuraden. And nobody ever has to be on his list."
> **{PLAYER} chooses:**
> - "Can we help plant?" → *(Planting mini-game: plant a row of 10 sprouts in time with Ine's song. The Senpuff copies the player, slowly, then smiles.)* **INE:** "Look at that! It's got a farmer's wings!"
> - "Losing is how it learns?" → **INE:** "Losing is how ANYONE learns, sprout. Winning just tells you you're right. Losing tells you something new."
> **INE:** "Here's the farmer's secret. When a warrior has lost five times, bring it to the paddies and let it grow here."
> **INE:** "It'll lay down its blades. Not because it's weak. Because it found something better to do with its hands."
> **INE:** "And when it loves you all the way, and it's strong enough... it'll stand on a hill with a whole peaceful village around it."

**Result:** Ikusapuff → Senpuff at Lv 18. Senpuff that has **lost 5 battles** (Training Diary) and then levels up in the **Petalfall Rice Paddies** → **Nouenpuff**; Nouenpuff with max Bond at Lv 55 → **Yasurapuff**. **Split:** Senpuff at Lv 38 **holding the Vengeance Dagger** → **Fukushupuff**.

---

### SAK-E13: "Sunshine on Hidamari Hill" (Tsurikko SPLIT: joy or grief)
**Type:** Evolution (split explainer and choice)
**Where:** Hidamari Hill pond   **Trigger:** talk to Grandpa Tsuri with a Janpanda in the party   **Needs:** none
**Reward:** Rice Ball x5, Spirit Ramen x2, Tsuri's Lucky Lure (decor).

> **TSURI:** "Shh, kiddo. The big one's right there. ...Nope. Gone. Ha ha!"
> **TSURI:** "Oh! A little red panda fighter! With a fishing rod! You've got good taste."
> **TSURI:** "My grandson had one of those. A Janpanda. Brightest little thing on the hill."
> **TSURI:** "Let me tell you something about them, kiddo. It's important. Sit."
> **TSURI:** "A Janpanda grows up all at once. At Level 40. One day it's small. Next day it's tall."
> **TSURI:** "If it grows up on a happy day, with someone who loves it to bits... it grows up laughing. Gold and bright."
> **TSURI:** "But if it grows up in a battle where one of its friends goes down... it grows up in grief."
> **TSURI:** "Tall. Dark. Furious. Hair down to its heels. It'll fight like a storm. And it'll miss being little."
> **TSURI:** "My grandson's grew up the second way. It's okay now. It took a long time to laugh again."
> **TSURI:** "Neither is wrong, kiddo. But you get to decide what kind of days you give it."
> **{PLAYER} chooses:**
> - "Let's have a happy day. Right now." → **TSURI:** "HA! Now you're talking! Picnic time!" *(Picnic scene on the hilltop: share Rice Balls, fish together, watch the clouds. Bond +2 with the Janpanda. Tsuri catches a tiny fish and celebrates like it's the big one.)* **TSURI:** "Days like this. Give it lots of days like this."
> - "Sometimes sad things happen. I want it to be ready." → **TSURI:** "...Hm. Wise kid. Then let me show you a storm." *(Tsuri calls a gust over the pond. **BATTLE:** Grandpa Tsuri — Early: Tsurikko Lv 14, Kujirakko Lv 14, Shizupuff Lv 15. Mid: Janpanda Lv 32, Kujirakan Lv 32, Kanjopuff Lv 33. Late: Nagekipanda Lv 48, Kujirakan Lv 48, Hyakupuff Lv 49.)* **TSURI (after):** "If it ever grows up in a storm... stay with it. That's the whole trick. Just stay."
> **TSURI:** "Here. My lucky lure. Never caught the big one. Caught a lot of good days, though."

**Result:** Tsurikko → Janpanda at Lv 18. Janpanda at Lv 40 with **max Bond** → **Hikaripanda**. **Split:** Janpanda that levels up to Lv 40 or higher **during a battle in which another of your Echoes fainted** → **Nagekipanda** (the grief path is checked first if both are true).

---

### SAK-E14: "A Song for the Sky" (Starlit Song tutor, Tsubajet's final stage)
**Type:** Evolution (move tutor)
**Where:** Starfall Academy music room   **Trigger:** talk to Voice Coach Hibiki   **Needs:** `SAK_KAGE_1_BEATEN`
**Reward:** teaches **Starlit Song** (Radiant, a sound move) to any Radiant-type. Free the first time; 2 Glow Sticks each time after.

> **HIBIKI:** *(ting!)* "Ahhh. That doorframe is an A. And you... you're a C-sharp. Lovely."
> **HIBIKI:** "I taught Mira Starlight to sing. She was flat for three years. Then one day, she wasn't."
> **HIBIKI:** "Every Echo has a voice. Some just haven't found their song."
> **HIBIKI:** "I teach one song to Radiant Echoes. Starlit Song. A sound move. It heals a little and shines a lot."
> *(If a Hanegaroid is in the party:)*
> **HIBIKI:** "Oh! A transforming swallow mech! How rare. You know the old story about those?"
> **HIBIKI:** "Battle machines that fly through every war. And then a singer sings one song, and the fighting stops."
> **HIBIKI:** "When a Hanegaroid hears a Radiant friend who knows a sound move... it opens its cockpit. And listens."
> **{PLAYER} chooses:**
> - "Teach my Radiant Echo the song!" → *(Rhythm mini-game: match 8 notes. Perfect score makes every window in the music room sparkle.)*
> - "Can anyone learn it?" → **HIBIKI:** "Only Radiants. They're made of light. Light carries a tune better than anything."
> **NARRATION:** {LEAD} learned **Starlit Song**!
> **HIBIKI:** "Now. Keep that singer in your party. Let your swallow grow one more level near the song."
> **HIBIKI:** "...You'll see. Bring tissues."
> **MIRA (if `SAK_SEAL_3`, popping in):** "Hibiki-sensei! Are you teaching MY song?! ...Okay, it's her song. She taught it to me. Carry on!"

**Result:** Starlit Song tutor available forever (backup: the Bindery, PRO-E01, `01`). Tsubajet → Swiftroid at Lv 24 → Hanegaroid at Lv 38. Hanegaroid levels up while a **Radiant-type that knows a sound move** is in the party → **Utawing**. *(Engine: moves carry a "sound" tag; Starlit Song has it. Any existing Radiant sound move also counts.)*

---

### SAK-E15: "The Training Diary" (feat counters for 15 new families)
**Type:** Evolution (counter NPC)
**Where:** Starfall Academy library, the Stats Club table   **Trigger:** talk to Stats Club President Kazuha   **Needs:** `SAK_CITY_SAVED`
**Reward:** **Training Diary** (key item). Sets `SAK_DIARY`. Kazuha gives a small prize for each feat reached (see table).

> **KAZUHA:** "Did you know your {LEAD} has blinked four thousand times today? I estimate."
> **KAZUHA:** "I'm Kazuha. Stats Club. Population: me. And three calculators. They're named."
> **KAZUHA:** "A lot of Sakuraden Echoes don't grow from levels. They grow from DOING things."
> **KAZUHA:** "Taking a hundred hits. Landing twenty perfect weak spots. Getting back up after fainting."
> **KAZUHA:** "Nobody keeps track. So I made this. A Training Diary. It counts everything."
> **KAZUHA:** "Every Echo gets its own page. Every number counts up on its own. You just have to live."
> **{PLAYER} chooses:**
> - "This is amazing!" → **KAZUHA:** "...Really? Nobody's ever said that about my diary. I'm going to blush now. Numerically."
> - "Does it count blinks?" → **KAZUHA:** "Not yet. Version two."
> **NARRATION:** You received the **Training Diary**! *(Key item. Open it from the Lorebook. Counters start from 0 when received; Kazuha back-counts anything since the player's arrival in Sakuraden.)*
> **KAZUHA:** "Bring me any Echo that hits a big number. I'll give it a gold star. And a snack. Stats are hungry work."

**What the Training Diary counts (per Echo unless marked):**
| Counter | Echo it matters for | Goal | Kazuha's tip line |
|---|---|---|---|
| Super-effective hits landed | Inheribit → Sparkhare | 20 | "Know the Genre Cycle. Hit what's weak." |
| Battles won taking zero damage | Mugenhyo → Mugentei | 5 (wins with it in the party, it never took damage) | "Lead with it against weaker trainers. Clean wins." |
| Attacks taken | Kanjopuff → Hyakupuff | 100 (then level up) | "Let it take hits. Then heal. Then more hits. It's fine. It's a puffer." |
| Fainted, then won a battle | Yankatoo → Reikatoo | Faint once, then win the next battle it's in | "It comes back from the other side. Very dramatic." |
| Trainers beaten whose lead Echo is a Metal-type | Kuwasuit → Kuwarex | 5 (SAK-E18 lists them) | "Ask Ace Pilot Shiden. She keeps a list of rivals." |
| Used all PP of one move in a battle, then won | Kidotl → Bousotl | 1 battle | "Spam one move until it's empty. Then win anyway." |
| Double Battles won | Tobiace → Tobisora | 10 | "Captain Takane's Double Court is a good place." |
| Wins where it was the last Echo you sent out | Rebakuroo → Tensaikuroo | 10 | "Send it out last. Clutch time." |
| Battles won (total) | Nitoblade → Nitolord | 30 (then level up at the Kizuna arcade) | "Thirty wins, then go to the arcade. Bitsu's arcade." |
| Times fainted | Kaerimu → Modorimu | 5 | "It always comes back. Five times." |
| Different moves learned | Kuipuru → Kunipuru | 8 (any 8 different moves, ever) | "Level-ups, tutors, the Bindery: all count." |
| Knocked itself out with its own move | Bakuzura → Daibakuzura | 10 | "Fireworks Master Dondon teaches the move. SAK-E16." |
| In-game days in your party | Eienjika → Kiokujika | 100 (then Lv 34) | "Old Traveler Towa on Hidamari Hill knows about this." |
| Wild Echoes defeated in the Moonless Tunnel | Nabezumi → Nabeyoroi | 30 | "Dungeon Chef Mogu's kitchen is in the tunnel. Snacks between fights." |
| Foes knocked out | Rurosagi → Hitokirisagi | 100 (then Lv 42 at night) | "Sakon on the river will tell you what that one means." |
| Battles lost with it in the party | Senpuff → Nouenpuff | 5 (then level up in the paddies) | "Granny Ine says losing is how anyone learns." |
| Steps walked leading the party | Campmot → Yamamot | 5,000 (then level up at night on Blossom Road) | "Fuyumi the camper loves long walks." |
| Steps surfed | Kujirakko → Kujirakan | 10,000 | "Shiokaze Bay. A lot of Shiokaze Bay." |
| Battles won while under 25% HP | Kabeguard → Kyojinx | 1 | "Toride in Kabegaki knows about this one." |

**Kazuha's prizes:** each counter that reaches its goal gives one Moon Mochi and a gold star sticker on that Echo's Lorebook page. All 19 counters reached on any Echoes: **Kazuha's Golden Calculator** (decor) and the line: "...You've done everything. Numerically. I'm so proud. I'm going to go lie down."

**Result:** gets the Training Diary. Sets `SAK_DIARY`. Every counter-based Ascension above can be tracked here.

---

### SAK-E16: "Big Bloom, Little Quail" (Grand Kaboom tutor, Bakuzura)
**Type:** Evolution (move tutor)
**Where:** Fireworks Master Dondon's shed, Blossom Road by the river   **Trigger:** talk to Dondon (or find a wild Bakuzura in the grass nearby)   **Needs:** none
**Reward:** teaches **Grand Kaboom** (Blaze, huge power; the user faints after using it) to Bakuzura. Free.

> **DONDON:** "WHAT? OH, A VISITOR! WELCOME TO MY SHED! DON'T TOUCH ANYTHING! IT'S ALL EXPLOSIVE!"
> **DONDON:** "I MADE FIREWORKS FOR FIFTY YEARS! THE BIG ONES! FOR THE SPRING FESTIVAL!"
> *(A tiny quail chick in a huge witch hat wanders in. It waves its stubby staff. A small pink POP of smoke. It falls over.)*
> **DONDON:** "AH! A BAKUZURA! THEY LOVE MY SHED! THEY LIKE THE SMELL!"
> **DONDON:** "THOSE LITTLE MAGES ONLY KNOW ONE THING: ONE GIANT BLOOM. THEN THEY NAP."
> **DONDON:** "THE BIGGER THE BLOOM, THE STRONGER THE MAGE! BUT THE NAP IS ALWAYS THE SAME SIZE!"
> **DONDON:** "I CAN TEACH IT MY BEST TRICK! GRAND KABOOM! IT PUTS EVERYTHING INTO ONE BLOOM!"
> **DONDON:** "THE CATCH: IT KNOCKS ITSELF OUT! EVERY TIME! LIKE A FIREWORK! ALL OR NOTHING!"
> **{PLAYER} chooses:**
> - "Teach it! All or nothing!" → **DONDON:** "THAT'S THE SPIRIT!"
> - "Won't that hurt it?" → **DONDON:** "NAH! IT JUST NAPS! LIKE AFTER A BIG LUNCH! VERY HAPPY NAP!"
> *(Mini-game: launch 5 fireworks from Dondon's shed by timing a button press at the top of each rocket. The Bakuzura cheers at every bloom.)*
> **NARRATION:** Bakuzura learned **Grand Kaboom**!
> **DONDON:** "NOW! KNOCK ITSELF OUT WITH ITS OWN BLOOM TEN TIMES! IT'LL GROW INTO A GRAND MAGE!"
> **DONDON:** "THE STATS GIRL AT THE ACADEMY WILL COUNT FOR YOU! I CAN'T COUNT! I CAN'T HEAR!"

**Result:** Grand Kaboom tutor (free, forever; backup at the Bindery, PRO-E01). Bakuzura that has knocked itself out with its own move 10 times (any self-fainting move counts; Training Diary) → **Daibakuzura** at its next level up.

---

### SAK-E17: "A Nation of Six" (Purumu line at Hinode Castle)
**Type:** Evolution (landmark)
**Where:** Hinode Castle throne room   **Trigger:** enter the throne room with a Kunipuru in a full party of six   **Needs:** `SAK_SEAL_2` (the castle's outer halls; Akari herself appears after `SAK_SEAL_4`)
**Reward:** Kunipuru Ascends into Maopuru. Sets `SAK_NATION_FOUNDED`. Head Chef Nobu's Strawberry Mochi x3.

> *(The throne room. A Kunipuru wobbles in at the front of the party, gold crown slipping over one eye. Five friends behind it.)*
> **CASTLE GUARD BOKU:** "Halt! State your— is that a jelly? With a crown?"
> **COURT POET HARUKI:** "A jelly with a crown, and five friends behind it. That's the start of a poem. Or a nation."
> *(If `SAK_SEAL_4`:)* **AKARI:** "...Hm. That little one carries itself like a ruler."
> **AKARI:** "Do you know what makes a nation, Echoweaver? Not walls. Not gold. Not even a castle."
> **AKARI:** "Six friends who decide to look after each other. That's a nation. Everything else is decoration."
> *(If not `SAK_SEAL_4`, Court Poet Haruki says the same thing, then: "The Shogun says that. I wrote it down. I write everything down.")*
> **{PLAYER} chooses:**
> - "Then my team is a nation!" → **AKARI:** "Then let its ruler take the throne. Just for a moment."
> - "Can a jelly really rule?" → **AKARI:** "I've seen worse rulers. Much worse. Some were people."
> *(Kunipuru slides up onto the throne cushion. The five other party Echoes line up in front of it and bow. The crown glows.)*
> **NARRATION:** The friends of a nation gather around their ruler... Kunipuru is Ascending!
> *(Kunipuru stretches into a tall cloaked shape of pink jelly, coat ink-black and gold, eyes glowing cyan. It looks down at its party. Then it bows back.)*
> **AKARI:** "A ruler who bows to their people. Good. Keep it that way."
> **AKARI:** "And when it's very old, at Level 60, under the night sky... ask it what it dreams about. I hear jellies dream of galaxies."
> **HEAD CHEF NOBU:** "A coronation! That calls for mochi! The Shogun's mochi! ...She'll never know."
> **AKARI:** "I know, Nobu."

**Result:** sets `SAK_NATION_FOUNDED`. The full Purumu family: Purumu → Kuipuru at Lv 15 → Kunipuru after learning 8 different moves (Training Diary) → **Maopuru** when it levels up at Hinode Castle with a full party of six → **Tenpuru** at Lv 60, leveling up at night. (To trigger it: bring a Kunipuru that is one level-up away, or any EXP item, to the throne room; any level up anywhere in Hinode Castle counts.)

---

### SAK-E18: "Rivals of the Neon Hangar" (Kuwabot line, Syncotl tip, Pilot Goggles)
**Type:** Evolution (landmark and rival list)
**Where:** the Neon Hangar, Kizuna City   **Trigger:** talk to Ace Pilot Shiden at Launch Bay 3   **Needs:** `SAK_CITY_SAVED`
**Reward:** **Pilot Goggles** (gear, Head), Power Cell x3, Shiden's Rival List (adds 6 trainers to the Training Diary's Metal-lead counter).

> **SHIDEN:** "Rin flies with heart. I fly with math. We both crash sometimes."
> **SHIDEN:** "You've got a little beetle in a cockpit pod. A Kuwabot. Cute. Deadly cute."
> **SHIDEN:** "Kuwabots need hangar air to grow. Get it to Level 22 inside the Neon Hangar and it'll suit up."
> **SHIDEN:** "But a war suit doesn't become an ace by itself. It needs rivals. Real ones. Machine against machine."
> **SHIDEN:** "Beat five trainers who lead with a Metal-type. Then your suit gets its beam saber and wings."
> **SHIDEN:** "Here's my list. Every one of them is a rival of mine. Every one of them is annoying. In a good way."
> **NARRATION:** You received **Shiden's Rival List**!
> **The Rival List** *(each is a trainer battle; any other trainer whose lead is a Metal-type also counts):*
> - **ACE PILOT SHIDEN**, Launch Bay 3 (Kuwabot Lv 16 / Kuwasuit 33 / Kuwarex 49, Tsubajet Lv 16 / Swiftroid 33 / Hanegaroid 49). "Math says I win. Math is sometimes wrong."
> - **ALCHEMIST TENBIN**, Kabegaki Ward (his SAK-S17 team, lead Rengolin / Transgolin). "Balanced!"
> - **INVENTOR PIPI**, Kizuna garage (Dougukoa Lv 14 / Miraikoa 30 / Jikukoa 46, Kuwabot Lv 13 / Kuwasuit 29 / Kuwarex 45). "From tomorrow, I'll win!"
> - **SYNC TESTER MAMORU**, Neon Hangar coolant pool (Syncotl Lv 15 / Kidotl 32 / Bousotl 48, Rengolin Lv 14 / Transgolin 31 / Armogolin 47). "Sync rate rising! ...Falling! ...Rising!"
> - **MECHANIC MIKA**, Launch Bay 7 (Kuwabot Lv 15 / Kuwasuit 32 / Kuwarex 48, Mechakko Lv 15 / Pilodyne 32 / Frameheart 48). "I fix them AND I fight them!"
> - **WHALE CAPTAIN KUJIKO**, Shiokaze Harbor dry dock (Kujirakan Lv 16 / Kujirakan 33 / Ginkujira 50, Kuwabot Lv 15 / Kuwasuit 32 / Kuwarex 48). "My Echo is a battleship! I'm its captain! It's also my best friend!"
> **SHIDEN (after any 5):** "Five rivals down. Your suit's got wings now. I can see it in its eyes. ...It has lenses. Same thing."
> **SHIDEN:** "Here. My old goggles. They see machines better than eyes do."
> **NARRATION:** You received the **Pilot Goggles**! *(Gear, Head. Wild Metal-type Echoes appear more often in Sakuraden, and hidden items glint inside the Neon Hangar.)*
> **SHIDEN:** "And when that Kuwarex loves you like Rin's Bolt loves her, at Level 55... look up. That's all I'll say."
> **MAMORU (talk again, about Syncotl):** "A Syncotl's sync rises with Bond. Max Bond at Level 30 and it suits up in armor."
> **MAMORU:** "But if its power runs dry... one move used until it's empty, and you still win... it goes berserk. Big. Loud. Howling."
> **MAMORU:** "It's not angry. It's just out of power and refusing to stop. ...Feed it a Power Cell afterward. It likes those."

**Result:** gets the Pilot Goggles. Kuwabot → **Kuwasuit** at Lv 22 or higher while leveling up in the Neon Hangar; Kuwasuit → **Kuwarex** after beating 5 trainers whose lead is a Metal-type (Training Diary); Kuwarex → **Kuwazenith** at Lv 55 with max Bond. Syncotl → **Kidotl** at Lv 30 with max Bond; Kidotl → **Bousotl** after using all PP of one move in a battle and winning it.

---

### SAK-N (new): tips, mini-games and shops for the other new families
These cover every new evolution that needs no item: time, weather, place, Bond or a feat. Each one has an NPC who explains it.

**Petalfall Village and the Rice Paddies**
- **STONEKEEPER MOCHIZUKI** (Twelve Stones shrine): "A little cat has been sitting outside my twelve stones all week. It wants in. It's never been let in." / *(with a Juunineko in the party)* "Ah. It's grown strong. And angry. Angry because it's lonely." / "Love it with your whole heart, and bring it home to Petalfall. Here, where it was left out. The bracelet will come off on its own." *(Hagureko → Juunineko at Lv 24; Juunineko with **max Bond**, leveling up in **Petalfall Village** → Tomoneko.)*
- **TAILOR NUIKO** (Hanagasa Tailors): "Mmf! The Sakura Kimono Set. Pink silk, cyan sash, gold petals. 6,000 coins. Fits like a story!" *(sells the **Sakura Kimono Set**, full outfit; also sells dye: any gear can be recolored pink, cyan, gold or ink-black for 300 coins.)*
- **SENSEI HAYATE** (after `SAK_SEAL_1`): "The Dojo Gauntlet! Beat five of my students in a row, no healing! Win, and you earn the Dojo Hachimaki!" *(Mini-game: 5 quick battles vs Taro, Kai, Rei, Dojo Student Ken and Dojo Student Aya, using their Blossom Road / Ichiban Steps teams. Prize: **Dojo Hachimaki**, gear, Head.)* / "A headband isn't a crown. It's a promise to keep training. Wear it like one!"
- **FARMER ISAMU:** "Purumus pop up in my paddies after it rains. They eat the weeds. I don't charge them rent." / "Little jellies eat skills too, they say. Teach one lots of moves and it grows a crown!"
- **KID HARU:** "I saw a quail mage blow ITSELF up! Then it got up and did it again! That's my new hero!"

**Hidamari Hill**
- **OLD TRAVELER TOWA** (the picnic tree): "Silver fawns are like me. They learn slowly. Very slowly." / "Keep one in your party for a hundred days. Then, at Level 34, it'll understand what the journey meant." / "And when it loves you fully, at Level 60, it'll make flowers bloom wherever it remembers." *(Tabijika → Eienjika at Lv 20; Eienjika at Lv 34 after **100 in-game days in your party** → Kiokujika; Kiokujika with max Bond at Lv 60 → Sennenjika.)*
- **HILL WATCHER SORAO:** "When it rains up here, a mossy wombat comes to the old bus shelter. It splashes. It's very serious about splashing." / "Level one up in the rain and it grows sprouts. Then bring it to Blossom Road under a full moon. I saw a whole forest stand up once." *(Moriwom levels up in **rainy weather** → Amawom; Amawom levels up on **Blossom Road under a full moon** → Kamiwom.)*

**Kizuna City**
- **ARCADE OWNER BITSU** (Kizuna arcade): "The little civet that lives in Cabinet 9? It's a gamer. A REAL gamer." / "Thirty wins, then bring it here and level it up. It'll get a castle. A pixel castle. Don't ask me how." *(Nitoret → Nitoblade at Lv 25; Nitoblade after **30 wins**, leveling up in the **Kizuna arcade** → Nitolord.)*
- **COACH MARUMARU** (outskirts basketball court): "Ho ho. A kangaroo. The ones who want the ball most grow the fastest." / "Send it out last. Again and again. Ten wins when it's your last hope, and it'll be a genius on the court." *(Dankuroo → Rebakuroo at Lv 22; 10 wins as the last Echo sent out → Tensaikuroo.)*
- **GOSSIP AUNTIE RIE:** "Did you hear? A tiny tiger cub at Starfall bit the vice principal's umbrella! Then apologized! Then bit it again!"

**Starfall Academy**
- **TIGER-TAMING STUDENT KOHEI** (hallway): "That tiny tiger with the wooden sword? It's fierce. But on snowy nights it gets... soft." / "Max Bond, on a snowy night. It'll blush and grow up a little. Don't tell it I said 'blush.'" *(Tenotora with **max Bond**, leveling up on a **snowy night** (Yukimi Highlands) → Koitora.)*
- **LIGHT MUSIC CLUB DRUMMER TAKU:** "Our club Echo is a hamster with a guitar. It eats ten Moon Mochi and then it can play." / "And if it levels up on Mira's stage... it's a ROCK STAR." *(Kekihamu fed **10 Moon Mochi** → Gitahamu; Gitahamu levels up on **Mira's rooftop stage** → Rokkuhamu. Moon Mochi: Tea Club stall, 300 coins, or Grandma Tsuki.)*
- **TEA CLUB PRESIDENT KANOKO:** "Moon Mochi! 300 coins each! Ten for the price of nine if you say 'tea time' with feeling!"
- **TWIN IDOL FANS NANA and NINA:** "Penguin twins hold flippers and grow when they love you all the way!" / "And when they're strong, they want another Radiant friend on the team! Teamwork!" *(Futapen with **max Bond** → Kyuapen; Kyuapen at Lv 40 with another Radiant-type in the party → Kirapen.)*

**Shiokaze Harbor and Bay**
- **FISHERWOMAN KIMI:** "Little crabs in the tide pools at night. One claw has an EYE. It talks. Calmly. About the weather." / "Grow one to 40 at night and that claw turns into a whole bunch of blades. Still calm." *(Kiseikani → Kiseiclaw at Lv 22 → Kyoseikani at Lv 40 at night.)*
- **HARBOR MASTER JO:** "There's a grey whale calf with a tower on its back. Surf with it. Ten thousand steps. It turns into a battleship." / "And the old sailors say: take a battleship whale up Final Arc Peak at Level 50, and it launches. Into the sky." *(Kujirakko after **surfing 10,000 steps** → Kujirakan; Kujirakan at Lv 50 on **Final Arc Peak** → Ginkujira.)*
- **POSEMASTER KIRARI (after S18):** *(pose)* "Your flamingo is posing in its sleep now! That's a ten!"
- **CAPTAIN NANAMI:** "My Ottskip and I found a pufferfish that went 'pop!' after it got bonked a hundred times! It was SO mad. It was SO cool."

**Yuugure Shrine Town and the Spirit Baths**
- **SHRINE KEEPER YUKO:** "Cockatoos with slicked-back crests. Delinquents. They faint once, then come back from the other side as spirit detectives." / "At Level 45, at the Spirit Gate, they become something from the world beyond." *(Yankatoo after fainting once, then winning → Reikatoo; Reikatoo at Lv 45 at the **Spirit Gate** → Makaitoo.)*
- **SWORDSMITH KANETSUGU:** *(clang)* *(sells the Fang Cleaver and the Reverse-Edge Blade again, 3,000 coins each, after SAK-E08 and SAK-E11.)*
- **BATH KEEPER OYU:** "The Baths close at dawn. The spirits get grumpy if they're rushed out. Very polite grumpy."

**Moonless Tunnel and Yukimi Highlands**
- **DUNGEON CHEF MOGU:** "Shrews with pots on their heads live in this tunnel! They fight everything that moves!" / "Thirty fights in here, and they suit up in pot-and-pan armor. Then at 44, they become a tunnel chef. Like me!" / "Tunnel Kitchen stew: 200 coins, heals 40 HP, tastes like mushrooms and courage." *(Nabezumi after **defeating 30 wild Echoes in the Moonless Tunnel** → Nabeyoroi; Nabeyoroi at Lv 44 → Nabeou.)*
- **TUNNEL DELVER RIKU:** "Little grey dormice in here carry hourglasses. They faint, and faint, and get back up. Five times, and they're different. Tired eyes. Brave eyes." *(Kaerimu after **fainting 5 times** → Modorimu; Modorimu at Lv 45 → Jikanmu.)*
- **SKATER YUZUKI:** "A fluffy grey cygnet wobbled onto my rink. Max Bond at Level 24 and it can spin." / "Then level it up while it snows. Up here, it snows every night." *(Koorine at Lv 24 with max Bond → Swanspin; Swanspin levels up **while it snows** → Kinswan.)*
- **SNOW LEOPARD WATCHER IORI** (cliff edge): "Have you seen the blindfolded leopard? Nothing touches it. Attacks just... stop. In the air." / "Win five battles where it takes no damage at all, and it lifts the blindfold. You don't want to see what's under it. You DO want to see it." *(Mugenko → Mugenhyo at Lv 25; 5 no-damage wins → Mugentei.)*

**Ichiban Steps**
- **TOFU MAKER BUNJI:** "Mm. Sleepy geckos deliver my tofu at dawn. They grow if they level up at dawn. The morning delivery." / "And at night, on the Steps... they drift. Mm." *(Togeko at Lv 20 at **dawn** → Togedrift; Togedrift levels up on the **Ichiban Steps at night** → Togekami.)*
- **TOFU MAKER BUNJI (mini-game, "The Dawn Delivery"):** "Mm. Want to try? Carry tofu up the Steps. A cup of water on your head. Don't spill." *(Dawn only. Climb 300 steps in 2 minutes; sharp turns slosh the water. Finish with the cup more than half full to win the **Drift Geta**, gear, Shoes. Bunji: "Mm. You flow now. Keep the sandals.")*
- **OLD SENSEI GORO:** "A rabbit with bandaged ears ran up these steps a hundred times yesterday! It kicked twenty things right in their weak spot! Then it sparked!"

**Hinode Castle**
- **COURT POET HARUKI:** "A jelly founded a nation in our throne room. I wrote a poem. Four thousand and one."
- **FAN CLUB KID POCHI (after S29):** "Member number one and member number two! We're a club! A two-person club!"

### Pageturner contacts (new calls)
- **Kage, "The Campfire"** (only if `SAK_LEDGER_SEALED`): "...It's Kage. Suzu asked me to tell the campfire story again. The kids sat still for ten whole minutes. That's a record. ...Thanks for staying that night."
- **Kage, "Torn Pages"** (only if `SAK_LEDGER_TORN`): "...It's Kage. I found three more torn ledger pages in the orchard. The bats were eating apples off them. It's fine. Weird, but fine."
- **Camper Fuyumi** (added after SAK-S27): Call 1: "It's Fuyumi. It's snowing. I'm eating noodles. That's all. ...It's nicer to tell someone." Call 2 (if the camp was warmed): "The star ember fire is still going. The hermit crabs moved in. All of them. I live with crabs now."
- **Hiatus** (added after `SAK_HIATUS_DONE`): Call 1: "Good evening. Late Night Reruns, with Hiatus. Tonight's episode: you. Thank you for watching." Call 2: "Oto lets me pick the shows now. I picked 'Comet Courier' every night this week. She said 'maybe something else.' ...I picked it again." Call 3 (after `CREDITS_DONE`): "I heard there's a seventh Realm full of stories nobody finished. ...Somebody should go finish them. I'll keep the light on."

---

### 13.5 The Wardrobe: wearable gear (new system)

**How it works.** After SAK-M01, Tailor Nuiko in Petalfall adds a **Wardrobe** to the Lorebook (other Realms can use the same page; see 13.7).
- The player character has **six slots: Head, Top, Bottom, Shoes, Accessory, Back.** One item per slot. A **Full Outfit** fills Top and Bottom together.
- Change clothes any time outside battle, from the Lorebook. Gear shows on the player's sprite in the field and in battle intros.
- Each item has **one small power-up**. Power-ups from different slots stack. Bonuses marked "in Sakuraden" only work in Sakuraden. **Field abilities** only work where the item says.
- Gear never changes Rival's Respect: an Echo with a red headband still wants a fair duel, whatever you wear.
- NPCs notice. Wearing a piece near the person who gave it plays a bonus line (for example, Kage: "...You're wearing it. ...It looks fine. I mean it looks great. I mean fine.").
- Gear can't be sold or lost. Tailor Nuiko re-dyes any piece (pink, cyan, gold or ink-black) for 300 coins.

**The 15 Sakuraden pieces**
| Gear | Slot | Power-up | How to get it |
|---|---|---|---|
| **Sakura Kimono Set** | Full Outfit (Top + Bottom) | +10% Ink success in Sakuraden | Hanagasa Tailors, Petalfall (Tailor Nuiko), 6,000 coins |
| **Dojo Hachimaki** | Head | Ki-type Echoes earn +10% EXP in Sakuraden | Sensei Hayate's **Dojo Gauntlet** mini-game, Ippo Dojo (after `SAK_SEAL_1`), SAK-N |
| **Wave-Pattern Haori** | Back | Wild Ki-type Echoes appear more often in Sakuraden | Hunter Sakaki, **SAK-E06** |
| **Kagemori Shadow Wrap** | Top | Patrols and wild Echoes notice you from shorter distances (stealth sections are easier; fewer random encounters while walking) | Kage, **SAK-S10** |
| **Ward Watch Cloak** | Back | Field ability **Grapple Line**: zip across the marked gaps in Kabegaki Ward and the Rerun Archive | Wardkeeper Toride, **SAK-S11** |
| **Rooftop Runners** | Shoes | Run 25% faster everywhere. Field ability **Rooftop Dash**: cross marked rooftop gaps in Kizuna City (5 hidden chests, 2 shortcuts) | Volleyball Captain Takane's Double Court prize, **SAK-S31** |
| **Courier Broom Charm** | Back | Field ability **Broom Hop**: glide off ledges and piers and hop short water gaps in Shiokaze Harbor without Surf | Postmistress Kaede, **SAK-S30** |
| **Starfall School Blazer** | Top | 10% off at every shop in Sakuraden | Vice Principal Kirin, **SAK-S21** |
| **Idol Stage Ribbon** | Accessory | Wild Radiant-type Echoes appear more often in Sakuraden | Idol Club President Utako, **SAK-S32** |
| **Pilot Goggles** | Head | Wild Metal-type Echoes appear more often in Sakuraden; hidden items glint inside the Neon Hangar | Ace Pilot Shiden, **SAK-E18** |
| **Ronin Straw Hat** | Head | Brawl-type Echoes earn +10% EXP in Sakuraden | Ronin Elder Sakon, **SAK-E11** |
| **Winter Camp Beanie** | Head | No slowdown in deep snow; Blaze-type Echoes earn +10% EXP in Sakuraden | Camper Fuyumi, **SAK-S26** |
| **Many-Pocket Cargo Shorts** | Bottom | After a battle, 10% chance to find a bonus item (Rice Ball, Fine Ink, Power Cell, Moon Mochi) | Inventor Pipi, **SAK-S19** |
| **Rerun Remote** | Accessory | Rematch any Sakuraden trainer you've beaten, once per in-game day (their team uses your current tier) | Inspector Hiatus, **SAK-S13** |
| **Drift Geta** | Shoes | Field ability **Step Slide**: slide straight down the Ichiban Steps and Final Arc Peak's marked slopes | Tofu Maker Bunji's **Dawn Delivery** mini-game, Ichiban Steps (SAK-N) |

**Full look bonus (just for fun):** wearing the Ronin Straw Hat, Wave-Pattern Haori and Drift Geta together gives the title "Wandering Swordsperson" on the player's Lorebook page. Wearing the Starfall School Blazer, Idol Stage Ribbon and Rooftop Runners gives "Starfall Star." No extra power, just a title.

---

### 13.6 Tables

#### New items (evolution items, move tutors and key items)
| Item | Effect | Where to get it |
|---|---|---|
| **Sun Hanafuda** | Use on Nagaretachi → Hinotachi | Win Grandma Kiku's flower-card game, Yuugure tea house (**SAK-E06** Part 2); again once per day |
| **Hero License** | Sparkhare holding it at Lv 40 → Symbolhare | Examiner Gantetsu's exam, Kizuna Hero Office (**SAK-S16**) |
| **Equivalence Scale** | Transgolin holding it, when traded → Armogolin | Alchemist Tenbin, Kabegaki Ward (**SAK-S17**); trade with Barter Bea (PRO-E02) or Swap-Shop Sally (CAP-S06) |
| **Spirit Arrowhead** | Gogomingo levels up holding it → Standingo | Posemaster Kirari's Gull Rock chase (**SAK-S18**) |
| **Fang Cleaver** | Kibanyou holding it at Lv 38 → Kibagami (holding nothing → Kibaryoma) | Swordsmith Kanetsugu (**SAK-E08**); spare 3,000 coins at his forge |
| **Time Gear** | Miraikoa levels up holding it → Jikukoa | Inventor Pipi (**SAK-S19**) |
| **Sunflower Seed** | Scratchoose levels up in Yuugure holding it → Himawoose | Gardener Himari (**SAK-S20**); more for 800 coins |
| **Bright Wishgem** | Kiboram holding it at Lv 42 → Hikariram | Ume the Well Frog, Gloom Maze, hope choice (**SAK-E07**) |
| **Clouded Wishgem** | Kiboram holding it at Lv 42 → Zetsuboram | Ume the Well Frog, Gloom Maze, despair choice (**SAK-E07**); Ume swaps gem kinds once per full moon |
| **Wind / Wave / Flame / Earth / Thunder Card** | Use on Fudalet → Fudakaze / Fudamizu / Fudahomura / Fudaiwa / Fudarai | Card-keeper Kotone's card hunt (**SAK-S14**); spares 2,000 coins each from Kotone |
| **Shadow Card** | Fudalet levels up at night holding it → Fudakage | Kagemori Academy storehouse (**SAK-S15**); spares from Kotone |
| **Snow Card** | Fudalet levels up while it snows holding it → Fudayuki | Yukimi Highlands snowman (**SAK-S15**); spares from Kotone |
| **Black Ledger** | Shinikomori levels up at midnight holding it → Shinikabat | Grunt Laugh-Track, Kagemori (**SAK-S10**) |
| **Moon Mochi** (existing) | Feed 10 to Kekihamu → Gitahamu | Starfall Tea Club stall (300 coins, after `SAK_CITY_SAVED`); Grandma Tsuki at Tsukimi Pond (after SAK-S02); Kazuha's feat prizes (SAK-E15) |
| **Stellar Badge** | Use on Supairisu → Kazokurisu | Stellar Student Week, Vice Principal Kirin (**SAK-S21**) |
| **Book of Names** | Yuujinuki levels up at the Spirit Gate holding it → Ookinuki | Spirit Kid Nanashi / Hotaru (**SAK-S22**) |
| **Wrath Shard** | Gokame holding it at Lv 40 → Ikarikame | The cracked statue, Kabegaki Ward (**SAK-E09**) |
| **Dark Roast Bean** | Kakumuka levels up in Kizuna City holding it → Shiromuka | Café Owner Kumo (**SAK-S23**) |
| **Black Star Pin** | Hoshizara at Lv 30, leveling up at night holding it → Fukushuzara | Shiokaze pier (**SAK-E10**), found after either choice |
| **Reverse-Edge Blade** | Rurosagi holding it at Lv 42 → Mamorisagi | Ronin Elder Sakon and Kanetsugu (**SAK-E11**); spare 3,000 coins at the forge |
| **Vengeance Dagger** | Senpuff holding it at Lv 38 → Fukushupuff | Raider Captain Ryuga, Gull Rock (**SAK-E12**); left in the rock if refused |
| **Bounty Poster** | Karirou levels up at Shiokaze Harbor holding it → Ginkarou | Bounty Broker Ginko (**SAK-S25**) |
| **Falling Star Ember** | Yadojo levels up holding it → Yadotenshu | The meteor-shower night, Yukimi Highlands (**SAK-S27**) |
| **Move: Starlit Song** (Radiant, sound) | A Radiant-type that knows it, in the party, lets Hanegaroid → Utawing | Voice Coach Hibiki, Starfall Academy (**SAK-E14**); backup at the Bindery (PRO-E01) |
| **Move: Grand Kaboom** (Blaze, user faints) | Lets Bakuzura knock itself out 10 times → Daibakuzura | Fireworks Master Dondon, Blossom Road (**SAK-E16**); backup at the Bindery (PRO-E01) |
| **Move: Just a Punch** (Brawl) | Ippanmo's signature move | Ippanmo knows it when it joins (**SAK-S29**) |
| **Training Diary** (key item) | Shows every feat counter (19 counters) | Stats Club President Kazuha (**SAK-E15**) |
| **Tower Pass** (key item) | Opens the Kizuna Broadcast Tower | Station Chief Oto (**SAK-S09**) |
| **The Last Reel** (key item) | The unaired final episode of "Comet Courier" | Hiatus's office, Rerun Archive (**SAK-S12**) |
| **Archive Pass** (key item) | The Rerun Archive stays open as a daily battle dungeon | End of **SAK-S12** |
| **Shiden's Rival List** (key item) | Marks the 6 Metal-lead rival trainers on the map | Ace Pilot Shiden (**SAK-E18**) |
| **Night Blend** | Heals 60 HP | Café Kumo, 400 coins (after **SAK-S23**) |
| **Tunnel Kitchen Stew** | Heals 40 HP | Dungeon Chef Mogu, Moonless Tunnel, 200 coins |

#### Gear table
*(Same as 13.5, short form.)*
| Gear | Slot | Power-up | Source |
|---|---|---|---|
| Sakura Kimono Set | Full Outfit | +10% Ink success in Sakuraden | Shop: Hanagasa Tailors, 6,000 coins |
| Dojo Hachimaki | Head | Ki-types +10% EXP in Sakuraden | Mini-game: Hayate's Dojo Gauntlet |
| Wave-Pattern Haori | Back | More wild Ki-types | Quest: SAK-E06 |
| Kagemori Shadow Wrap | Top | Harder to spot; fewer random encounters | Quest: SAK-S10 |
| Ward Watch Cloak | Back | Grapple Line (Kabegaki, Archive) | Quest: SAK-S11 |
| Rooftop Runners | Shoes | +25% run speed; Rooftop Dash (Kizuna) | Trainer prize: Double Court, SAK-S31 |
| Courier Broom Charm | Back | Broom Hop (Shiokaze) | Quest: SAK-S30 |
| Starfall School Blazer | Top | 10% off Sakuraden shops | Quest: SAK-S21 |
| Idol Stage Ribbon | Accessory | More wild Radiant-types | Quest: SAK-S32 |
| Pilot Goggles | Head | More wild Metal-types; see hidden items in the Hangar | Quest: SAK-E18 |
| Ronin Straw Hat | Head | Brawl-types +10% EXP in Sakuraden | Quest: SAK-E11 |
| Winter Camp Beanie | Head | No snow slowdown; Blaze-types +10% EXP in Sakuraden | Quest: SAK-S26 |
| Many-Pocket Cargo Shorts | Bottom | 10% bonus item after battles | Quest: SAK-S19 |
| Rerun Remote | Accessory | Daily rematch of beaten Sakuraden trainers | Expansion arc finale: SAK-S13 |
| Drift Geta | Shoes | Step Slide (Ichiban Steps, Final Arc Peak) | Mini-game: Bunji's Dawn Delivery |

#### Evolution checklist: the 50 new families
| Echo | Requirement | Where/how in this file |
|---|---|---|
| Kabebit → Kabeguard | Level 20 | n/a |
| Kabeguard → Kyojinx | Win a battle while under 25% HP | Toride's tip (**SAK-S11**); Training Diary (**SAK-E15**) |
| Kyojinx → Liberadger / Rumbadger | Lv 52 with Hero (`ALIGN` ≥ +30) / Villain (`ALIGN` ≤ -30) alignment | Sakuraden `ALIGN` choices (**SAK-S11**, **S13**, **E09**, **E12**; list in 13.7); Capeworth's choices also count |
| Kizutachi → Nagaretachi | Lv 22 in daytime | Sakaki (**SAK-E06**) |
| Nagaretachi → Hinotachi | Use a Sun Hanafuda | Grandma Kiku (**SAK-E06** Part 2) |
| Hinotachi → Taiyotachi | Lv 57 at dawn | Kiku's hint (**SAK-E06**) |
| Kizutachi → Onitachi (split) | Lv 22 at night after sheltering the wounded demon in Kagemori (`SAK_SHELTERED_ONI`) | **SAK-E06** Part 1 |
| Onitachi → Asahitachi | Max Bond, then level up at dawn | **SAK-E06** |
| Tsugibun → Inheribit | Level 18 | n/a |
| Inheribit → Sparkhare | Land 20 super-effective hits | Training Diary (**SAK-E15**); Old Sensei Goro's tip (SAK-N) |
| Sparkhare → Symbolhare | Lv 43 holding a Hero License | **SAK-S16** |
| Symbolhare → Heirleap | Lv 63 with max Bond | Gantetsu's tip (**SAK-S16**) |
| Mugenko → Mugenhyo | Level 21 | n/a |
| Mugenhyo → Mugentei | Win 5 battles without it taking damage | Training Diary (**SAK-E15**); Iori's tip (SAK-N) |
| Tsurikko → Janpanda | Level 19 | n/a |
| Janpanda → Hikaripanda | Lv 42 with max Bond | Grandpa Tsuri (**SAK-E13**) |
| Janpanda → Nagekipanda (split) | Lv 42 in a battle where another of your Echoes fainted | Grandpa Tsuri (**SAK-E13**) |
| Rengolin → Transgolin | Level 23 | n/a |
| Transgolin → Armogolin | Trade while holding an Equivalence Scale | **SAK-S17**; Barter Bea (PRO-E02, `01`), Swap-Shop Sally (CAP-S06, `03`) |
| Kakkingo → Gogomingo | Level 18 | n/a |
| Gogomingo → Standingo | Level up holding a Spirit Arrowhead | **SAK-S18** |
| Ippanmo | Single stage | Special encounter (**SAK-S29**) |
| Shizupuff → Kanjopuff | Level 22 | n/a |
| Kanjopuff → Hyakupuff | Level up after taking 100 attacks | Training Diary (**SAK-E15**); Nanami's tip (SAK-N) |
| Yankatoo → Reikatoo | Faint once, then win a battle | Shrine Keeper Yuko (SAK-N); Training Diary (**SAK-E15**) |
| Reikatoo → Makaitoo | Lv 41 at the Spirit Gate | Shrine Keeper Yuko (SAK-N) |
| Kibamaru → Kibanyou | Level 13 | n/a |
| Kibanyou → Kibagami | Lv 34 holding a Fang Cleaver | **SAK-E08** |
| Kibanyou → Kibaryoma (split) | Lv 34 holding no item | **SAK-E08** |
| Kuwabot → Kuwasuit | Lv 23 at the Neon Hangar | Shiden (**SAK-E18**) |
| Kuwasuit → Kuwarex | Defeat 5 trainers whose lead Echo is a Metal-type | Shiden's Rival List (**SAK-E18**); Training Diary |
| Kuwarex → Kuwazenith | Lv 58 with max Bond | Shiden (**SAK-E18**) |
| Syncotl → Kidotl | Lv 31 with max Bond | Sync Tester Mamoru (**SAK-E18**) |
| Kidotl → Bousotl | Use up all PP of one move in a battle, then win | Mamoru (**SAK-E18**); Training Diary |
| Dougukoa → Miraikoa | Level 24 | Gift from Pipi (**SAK-S19**) |
| Miraikoa → Jikukoa | Level up holding a Time Gear | **SAK-S19** |
| Tsubajet → Swiftroid → Hanegaroid | Level 26, then Level 38 | n/a |
| Hanegaroid → Utawing | Level up with a Radiant-type that knows a sound move in the party | Starlit Song tutor, Voice Coach Hibiki (**SAK-E14**) |
| Spinoose → Scratchoose | Level 19 | n/a |
| Scratchoose → Himawoose | Level up in Yuugure Shrine Town holding a Sunflower Seed | **SAK-S20** |
| Mahoram → Kiboram | Lv 18 after accepting the wish contract at the Wishing Well | **SAK-E07** Part 1 (`SAK_WISH_CONTRACT`) |
| Kiboram → Hikariram | Lv 36 holding a Bright Wishgem | **SAK-E07** Part 2 |
| Kiboram → Zetsuboram (split) | Lv 36 holding a Clouded Wishgem | **SAK-E07** Part 2 |
| Futapen → Kyuapen | Max Bond | Twin fans Nana and Nina (SAK-N); Bond check (PRO-E03) |
| Kyuapen → Kirapen | Lv 36 with another Radiant-type in the party | Nana and Nina (SAK-N) |
| Fudalet → Fudakaze / Fudamizu / Fudahomura / Fudaiwa / Fudarai | Use a Wind / Wave / Flame / Earth / Thunder Card | **SAK-S14** |
| Fudalet → Fudakage | Level up at night holding a Shadow Card | **SAK-S15** |
| Fudalet → Fudayuki | Level up while it snows holding a Snow Card | **SAK-S15** (snow: Yukimi Highlands) |
| Fudalet → Fudahikari | Max Bond, level up in daytime | Kotone (**SAK-S15**) |
| Tobikko → Tobiace | Level 17 | n/a |
| Tobiace → Tobisora | Win 10 Double Battles | Double Court (**SAK-S31**); Training Diary |
| Dankuroo → Rebakuroo | Level 25 | n/a |
| Rebakuroo → Tensaikuroo | Win 10 battles as the last Echo you sent out | Coach Marumaru (SAK-N); Training Diary |
| Ringobat → Shinikomori | Lv 25 at night | Kage's hint (**SAK-S10**) |
| Shinikomori → Shinikabat | Level up at midnight holding a Black Ledger | **SAK-S10** |
| Koorine → Swanspin | Lv 23 with max Bond | Skater Yuzuki (SAK-N) |
| Swanspin → Kinswan | Level up while it snows | Yuzuki (SAK-N); Yukimi Highlands snows every night |
| Togeko → Togedrift | Lv 18 at dawn | Tofu Maker Bunji (SAK-N) |
| Togedrift → Togekami | Level up on the Ichiban Steps at night | Bunji (SAK-N) |
| Kekihamu → Gitahamu | Feed it 10 Moon Mochi | Drummer Taku, Tea Club (SAK-N); Grandma Tsuki (SAK-S02) |
| Gitahamu → Rokkuhamu | Level up on Mira's stage at Starfall Academy | Taku (SAK-N) |
| Campmot → Yamamot | Walk 5,000 steps leading, then level up at night by Blossom Road | Camper Fuyumi (**SAK-S26**); Training Diary |
| Kokorisu → Supairisu | Level 22 | n/a |
| Supairisu → Kazokurisu | Use a Stellar Badge | **SAK-S21** |
| Yuujinuki → Ookinuki | Level up at the Spirit Gate holding a Book of Names | **SAK-S22** |
| Nitoret → Nitoblade | Level 22 | n/a |
| Nitoblade → Nitolord | Win 30 battles, then level up at the Kizuna City arcade | Arcade Owner Bitsu (SAK-N); Training Diary |
| Kaerimu → Modorimu | Faint 5 times | Tunnel Delver Riku (SAK-N); Training Diary |
| Modorimu → Jikanmu | Level 47 | n/a |
| Purumu → Kuipuru | Level 12 | n/a |
| Kuipuru → Kunipuru | Learn 8 different moves | Farmer Isamu (SAK-N); Training Diary |
| Kunipuru → Maopuru | Level up at Hinode Castle with a full party of six | **SAK-E17** |
| Maopuru → Tenpuru | Lv 55 at night | Akari's hint (**SAK-E17**) |
| Bakuzura → Daibakuzura | Knock itself out with its own move 10 times | Grand Kaboom tutor (**SAK-E16**); Training Diary |
| Tatekame → Gokame | Level 17 | n/a |
| Gokame → Jihikame | Lv 38 with max Bond | Kamejii (**SAK-E09**) |
| Gokame → Ikarikame (split) | Lv 38 holding a Wrath Shard | **SAK-E09** |
| Kiseikani → Kiseiclaw → Kyoseikani | Level 18, then Lv 40 at night | Fisherwoman Kimi (SAK-N) |
| Mukaru → Kakumuka | Lv 23 at night | Kumo (**SAK-S23**) |
| Kakumuka → Shiromuka | Level up in Kizuna City holding a Dark Roast Bean | **SAK-S23** |
| Tenotora → Koitora | Max Bond on a snowy night | Kohei (SAK-N); snow at Yukimi Highlands |
| Hagureko → Juunineko | Level 28 | n/a |
| Juunineko → Tomoneko | Max Bond in Petalfall Village | Stonekeeper Mochizuki (SAK-N) |
| Tabijika → Eienjika | Level 22 | n/a |
| Eienjika → Kiokujika | Lv 37 after 100 in-game days in your party | Old Traveler Towa (SAK-N); Training Diary |
| Kiokujika → Sennenjika | Max Bond + Level 63 | Towa (SAK-N) |
| Hochoret → Shefuret | Level 24 | n/a |
| Shefuret → Gokuret | Win the cook-off at Ramen Daisuke's stall after Ramen Rush | **SAK-S24** (needs SAK-S05) |
| Nabezumi → Nabeyoroi | Defeat 30 wild Echoes in the Moonless Tunnel | Dungeon Chef Mogu (SAK-N); Training Diary |
| Nabeyoroi → Nabeou | Level 46 | n/a |
| Mejiru → Mejistar | Lv 18 at Starfall Academy | Utako (**SAK-S32**) |
| Mejistar → Mejidiva | Level up with a full party of six | Utako (**SAK-S32**) |
| Hoshizara → Butaizara | Lv 29 with max Bond | Mimi (**SAK-E10**) |
| Butaizara → Ichibanzara | Lv 48 after winning the Starfall Talent Show | **SAK-S03** (existing) |
| Hoshizara → Fukushuzara (split) | Lv 29 at night holding a Black Star Pin | **SAK-E10** |
| Fukushuzara → Kurozara | Lv 48 at night | Mimi (**SAK-E10**) |
| Sakasagi → Rurosagi | Level 17 | n/a |
| Rurosagi → Mamorisagi | Lv 40 holding a Reverse-Edge Blade | **SAK-E11** |
| Rurosagi → Hitokirisagi (split) | Lv 40 at night after knocking out 100 foes | Sakon (**SAK-E11**); Training Diary |
| Ikusapuff → Senpuff | Level 14 | n/a |
| Senpuff → Nouenpuff | Lose 5 battles, then level up in the Petalfall rice paddies | Granny Ine (**SAK-E12**); Training Diary |
| Nouenpuff → Yasurapuff | Max Bond + Level 50 | Granny Ine (**SAK-E12**) |
| Senpuff → Fukushupuff (split) | Lv 32 holding a Vengeance Dagger | **SAK-E12** |
| Tabirou → Karirou | Level 29 | n/a |
| Karirou → Ginkarou | Level up at Shiokaze Harbor holding a Bounty Poster | **SAK-S25** |
| Kujirakko → Kujirakan | Surf 10,000 steps | Harbor Master Jo (SAK-N); Training Diary |
| Kujirakan → Ginkujira | Lv 54 on Final Arc Peak | Jo (SAK-N) |
| Moriwom → Amawom | Level up in rainy weather | Hill Watcher Sorao (SAK-N); rain forecast on the Noticeboard (PRO-E04) |
| Amawom → Kamiwom | Level up on Blossom Road under a full moon | Sorao (SAK-N); moon calendar (PRO-E04) |
| Omotekura | Single stage | Special encounter (**SAK-S28**) |
| Yadoshiro → Yadojo | Level 25 | n/a |
| Yadojo → Yadotenshu | Level up holding a Falling Star Ember | **SAK-S27** |
| Hokihari → Takuhari | Max Bond, then level up at Shiokaze Harbor | Postmistress Kaede (**SAK-S30**) |

---

### 13.7 Notes for other files and the engine

- **`ALIGN` now moves in Sakuraden too.** The Hero/Villain meter (bible Section 8, "only in Capeworth") is used by the Kabebit split, so these Sakuraden choices change it: SAK-S11 (help Filler +10 / leave him -10; hold the wall +10 / tear it down -10), SAK-S13 (play the reel +10 / cancel Hiatus -10), SAK-E09 (leave the Wrath Shard +10 / take it -10), SAK-E12 (refuse the dagger +10 / take it -10). That's ±50 available here, so a player can reach the ±30 thresholds without visiting Capeworth. Capeworth's choices still count. **The bible's flag table and `03_CAPEWORTH.md` should mention this.**
- **Wearable gear is a new system** (the Wardrobe, 13.5). Six slots, one Full Outfit type, bonuses that only work in the Realm they're from, field abilities tied to marked spots. Other Realm files can add their own pieces; the engine needs: slot rules, stacking, "in Realm X" checks, encounter-rate weights by type, EXP multipliers by type, shop discount, Ink success bonus, bonus-item rolls, rematch-once-per-day, and the field abilities Grapple Line, Rooftop Dash, Broom Hop and Step Slide.
- **New Lorebook counters** (Training Diary, SAK-E15): 19 per-Echo counters. Engine needs to track super-effective hits, no-damage wins, attacks taken, faint-then-win, Metal-lead trainers beaten, all-PP-used-then-win, Double Battle wins, last-sent-out wins, total wins, faints, distinct moves learned, self-KOs by own move, in-game days in party, wild KOs per map (Moonless Tunnel), total KOs, losses, steps leading, steps surfed, wins under 25% HP. These should count from the moment an Echo is caught, even before the player has the Diary.
- **Move tags:** moves need a **sound** tag (Starlit Song; Utawing checks any Radiant party member with a sound move) and a **self-faint** flag (Grand Kaboom; Bakuzura counts self-KOs by any self-faint move).
- **Weather and places:** Yukimi Highlands snows every night (also all day in Snow Weeks); Hidamari Hill rains often; the Noticeboard (PRO-E04) should list Sakuraden rain, snow, full moons and the meteor-shower nights (every 5 in-game days). "Level up at [place]" checks for Starfall Academy, Mira's stage, Yuugure Shrine Town, the Spirit Gate, Kizuna City, the Kizuna arcade, Hinode Castle, the Petalfall Rice Paddies, Petalfall Village, Shiokaze Harbor, the Neon Hangar, the Ichiban Steps, Final Arc Peak and Blossom Road.
- **Split priority:** when two Ascension conditions are true at one level up, the held-item path and the grief path win (Black Star Pin over Bond, grief over joy). Kibanyou at 38 holding any item other than the Fang Cleaver does not Ascend.
- **Ume's gem swap** (once per full moon) and the spare-item shops (Kotone's cards, Kanetsugu's blades, Himari's seeds, Kiku's daily Sun Hanafuda) make every branch reachable in one save file.
- **Bindery backups (`01`, PRO-E01):** add Starlit Song and Grand Kaboom to the Bindery's list, like Clone Dance.
- **Trades:** Armogolin uses the existing Round-Trip Trade NPCs (Barter Bea, Swap-Shop Sally).
- **`09_ITEMS_AND_EVOLUTION_GUIDE.md`** should copy the checklist above into its Sakuraden table.
- **New key items:** Tower Pass, The Last Reel, Archive Pass, Training Diary, Shiden's Rival List. **New flags:** listed at the top of Section 13.
- **Hiatus** is a new Redactor (not an Admin). He has no Cutting Room room in `01`; if `SAK_HIATUS_DONE` is set before Interlude III, a short extra line plays there (Kage: "Hiatus says hi. He's watching this on the monitors. Live.").
- **Names checked against the rules:** every Echo name above is copied from `tools/expansion/sakuraden.py`. "Comet Courier" is a made-up show inside the game.

### New evolution stages (every family evolves at least twice)

| Family | New stage(s) | How it evolves | Where / how the player learns it |
|---|---|---|---|
| Ippanmo | Ippanken → Ippanrai → Ippanzen | Ippanmo Lv 30 → Ippanken; Ippanken after 20 wins with a single hit (Training Diary) → Ippanrai; Ippanrai Lv 60 after the Final Arc is cleared → Ippanzen | Fan Club Kid Pochi (SAK-N, Hinode Castle): "One punch, twenty times! Then one day it'll just... sit on a mountain. After the very end." The counter is in the Training Diary (SAK-E15) |
| Fudalet (Fudakaze) | Arashifuda | Level 36 | Card-keeper Kotone (SAK-S14/S15): "Every card spirit grows up once more. Wind is the easy one. Just keep training!" |
| Fudalet (Fudamizu) | Umifuda | Level up in rainy weather | Kotone; Hill Watcher Sorao (SAK-N) points to Hidamari Hill's rain |
| Fudalet (Fudahomura) | Kaenfuda | Level 36 in daytime | Kotone |
| Fudalet (Fudaiwa) | Daichifuda | Level up at the Ichiban Steps | Kotone; Old Sensei Goro (SAK-N): "A rock-card glider climbed my steps and grew roots!" |
| Fudalet (Fudarai) | Ikazufuda | Level up in a thunderstorm | Kotone; thunderstorms are on the Noticeboard (PRO-E04) |
| Fudalet (Fudakage) | Yamifuda | Level 40 on a new-moon night | Kotone; moon calendar on the Noticeboard (PRO-E04) |
| Fudalet (Fudayuki) | Hyoufuda | Level 40 in Yukimi Highlands | Kotone; Skater Yuzuki (SAK-N) |
| Fudalet (Fudahikari) | Hoshifuda | Use a **Star Card** (new item) | Kotone gives the Star Card once the Lorebook has all seven other Fudalet forms: "You found every spirit! The light card wants to be a star now." |
| Campmot | Takibimot → Hoshimot | Yamamot Lv 40 → Takibimot; Takibimot levels up on Final Arc Peak on a meteor-shower night → Hoshimot | Camper Fuyumi (SAK-S26/S27, and her phone calls): "Next time there's a meteor shower, take it up Final Arc Peak. Best campsite in the Realm." |
| Yuujinuki | Shinkinuki | Ookinuki levels up at dusk after 50 in-game days in your party | Shrine Acolyte Hotaru, Yuugure at dusk: "The big ones become guardians when they've walked beside you a long time. Fifty days. At dusk." |
| Bakuzura | Bakuhana → Bakuseiza → Bakuteiou | Daibakuzura Lv 38 → Bakuhana; Bakuhana levels up at night while knowing Grand Kaboom → Bakuseiza; use a **Crimson Fuse** (new item) on Bakuseiza → Bakuteiou | Fireworks Master Dondon (SAK-E16): "Night shows are the best shows!" Dondon sells the Crimson Fuse (3,000 coins) after SAK-E16 |
| Tenotora | Sotsutora | Koitora Lv 42 with a Dread-type in the party | Tiger-Taming Student Kohei (SAK-N): "It's softer around scary-looking friends. Weird, right? Bring one along and it'll graduate." |
| Omotekura | Kamenkura → Tomokura | Omotekura Lv 34 at night → Kamenkura; Kamenkura with max Bond levels up with a full party of six → Tomokura | Bath Keeper Oyu (SAK-N, SAK-S28): "It grows at night, when the baths are full. And once it has a whole party of friends... it takes the mask off." |
| Hokihari | Kazehari → Sorahari | Takuhari Lv 36 → Kazehari; Kazehari levels up in windy weather holding the Courier Broom Charm → Sorahari | Postmistress Kaede (SAK-S30): "On windy days the big couriers fly above the clouds. Keep the charm on it." |

---

## 14. Realm layout: arrival route, busy towns and Seals that take real work (owner rule, 2026-11-29)

*The owner played the first build and found the Fist Seal far too easy and Petalfall empty. This section is the fix, and it is the pattern every Realm now follows (see `GAME_DESIGN.md`, "Realm structure rules"). The Torii Path, Petalfall, the Rice Paddies, the Blossom Road trainers, the Training Scroll and the Seal gauntlet are **built and playable** in `game/js/sakuraden.js`. The Gear, Star and Blade Seal parts below are the design for when Kizuna City, Starfall Academy and Yuugure are built.*

**Trainer tiers.** Teams below are the Early tier (what the game uses now). Mid tier: +18 levels and the next stage. Late tier: +34 levels and the next stage after that (same rule as Section 0).

**Seal level ladder (Early tier, Sakuraden).** Each Master's ace is about 4 levels above the gauntlet before it, and each Seal is about 4 levels above the last: Fist Seal ace Lv 20, Gear Seal ace Lv 24, Star Seal ace Lv 28, Blade Seal ace Lv 32. (Hayate, Rin, Mira and Kuro's teams in Section 4 were raised to match.)

### 14.1 The Torii Path (arrival route)
The Rift Gate Torii stands at the top. A winding stone path runs down through tall grass and stone lanterns to Petalfall's north gate. Some grass patches cross the path, so wild battles can't always be dodged.
- **Gate Keeper Ryo** stands by the torii. He rests your Echoes at the gate shrine any time and sets your respawn point there until you reach an inn.
- **Trade Kid Mio** teaches the Challenger rule: "See the red dot over a person's head? That's a Challenger. If they spot you, you battle. No take-backs!"
- **Wild Echoes (Lv 3 to 6):** Fledgedge (Rival's Respect), Mewlet, Tobikko, Tsugibun, Kunikit (rare, Rival's Respect).

- **CHALLENGER YUNA** (Tobikko Lv 4, Mewlet Lv 5): "You just came through the Gate? Then you're a new Echoweaver! First battle of your episode!" / "Episode one, and I'm already the side character..."
- **CHALLENGER KOTA** (Tsugibun Lv 6, Kunikit Lv 6): "Our eyes met! In Sakuraden, that means a battle! It's basically the law!" / "Okay! You're legit! I'm telling everyone."
- **CHALLENGER HINA** (Tobikko Lv 6, Ottskip Lv 7): "I've been waiting all day for someone to battle! You'll do!" / "Waiting all day... for THAT?! Okay, it was worth it."
- **CHALLENGER RENJI**, hiding in the tall grass (Kibamaru Lv 7, Mewlet Lv 6): "Shh! I'm hiding in the grass for a surprise attack! ...Surprise!" / "The surprise was mostly on me."

### 14.2 Petalfall Village (ten buildings you can enter)
| Building | Who is inside | What happens there |
|---|---|---|
| **Ippo Dojo** | Sensei Hayate, Taro | Taro's spar, the Training Scroll, the gauntlet, the Fist Seal |
| **Ramen Daisuke** | Daisuke, a Noodle Fan | Free full heal with every bowl. Errand SAK-R02 |
| **Healing Inn** | Innkeeper Hana | Rest; sets your respawn point |
| **Ink Shop** | Clerk Kenji (Card-keeper Kotone waits outside) | Plain Ink, Sakura Ink, Rice Balls, Tonics, gear |
| **Hanagasa Tailors** | Tailor Nuiko | Errand SAK-R03 |
| **Grandma Fumiko's House** | Grandma Fumiko | Tea, legends, 2 Honey Buns on the first visit, the blank-tree count. One of Nuiko's pins |
| **Twelve Stones Shrine** | Stonekeeper Mochizuki | Twelve animal statues. Errand SAK-R04. One of Nuiko's pins |
| **Old Man Genji's House** | Old Man Genji | Battle |
| **Haru and Natsu's House** | Kid Haru, Kid Natsu | Two battles |
| **Isamu's Farmhouse** | Mrs. Isamu | 2 Rice Balls; points you to Granny Ine |

Outside: the Wishing Well in the plaza (Ume lives in it at night, see 13.2), Tip-Giver Emi, Old Man Genji gossiping by the plaza, Farmer Isamu at the east road, Grandma Fumiko on her porch, villagers Sora and Tomo. East road: **Petalfall Rice Paddies** (Granny Ine, Farmer Isamu, a scarecrow in a tiny gi; wild Ottskip, Tsugibun, Kabebit, Mewlet Lv 4 to 7).

**NPCs with Echoes in Petalfall (optional, but they pay well and grow your team):**
- **CARD-KEEPER KOTONE**, outside the ink shop (Fudalet Lv 8, Futapen Lv 8): "A magical card battle! Ready? Transform! ...You don't have to transform. I just like saying it." / "My cards are scattered! Like in the storm! ...Okay, not that bad."
- **OLD MAN GENJI**, his house (Ippanmo Lv 9, Spinoose Lv 10): "Then let's make some gossip of our own!" / "Did you hear? An old man just lost to a beginner! I'll tell everyone."
- **KID HARU**, Haru and Natsu's house (Tsugibun Lv 8, Kabebit Lv 8): "HYPER... MEGA... ULTRA... um... PUNCH! Let's test it on you!" / "It needs work. The name AND the punch."
- **KID NATSU**, Haru and Natsu's house (Tobikko Lv 8, Mewlet Lv 9): "I'm keeping the last bird. Battle!" / "My bird stayed. That's a win for me, kind of."
- **FARMER ISAMU**, rice paddies (spots you) (Kabebit Lv 9, Ottskip Lv 10): "My back is NOT fine. But my Echoes are!" / "Ow. My back. Also my pride. Mostly my back."

### 14.3 Petalfall errands (SAK-R01 to SAK-R04; any 3 fill the Kindness Stamp)
- **SAK-R01 "Paddy Pests"** (Granny Ine, Rice Paddies). An Ottskip (Lv 8), a Kabebit (Lv 8) and a Tsugibun (Lv 9) are stomping the rice. Battle each one out (win or Ink it). Reward: 5 Rice Balls, 1 Chapter Candy. Flag `SAK_ERR_PESTS`.
  > **INE:** "Mind your boots, sprout! The paddies eat boots. I've lost six." / "Battle them out of my paddies, would you? Keep them if you like. They just need somewhere better to play."
- **SAK-R02 "Hot Delivery"** (Daisuke, Ramen Daisuke). Carry a bowl up the whole Torii Path to Gate Keeper Ryo, who forgot to eat. Reward: 500 coins, 3 Sakura Ink. Flag `SAK_ERR_DELIVERY`. *(A small cousin of SAK-S05 "Ramen Rush", which still opens after the Seal.)*
  > **RYO:** "I've been guarding this gate since dawn! I forgot to eat! Thank you, Echoweaver!"
- **SAK-R03 "Nuiko's Silver Pins"** (Tailor Nuiko). She sneezed her three pins out the window. Find the sparkles at Grandma Fumiko's house, by the Wishing Well and in the Twelve Stones shrine. Reward: **Hanagasa Hat** (Head gear: healing items restore 15 more HP). Flag `SAK_ERR_PINS`.
  > **NUIKO:** "All three! Mmf! (She puts them straight back in her mouth.) Fits like a story!"
- **SAK-R04 "The Twelve Stones"** (Stonekeeper Mochizuki). Touch the twelve statues in the old order: Rat, Ox, Tiger, Rabbit, Dragon, Snake, Horse, Sheep, Monkey, Rooster, Dog, Boar. A wrong stone turns them all cold again. Reward: 1 Chapter Candy, 3 Sakura Ink; the thirteenth cup fills itself with tea. Flag `SAK_ERR_STONES`.

### 14.4 Blossom Road Challengers (all required for the Road Stamp)
- **DOJO STUDENT KEN** (Kunikit Lv 8, Kibamaru Lv 8)
- **SCHOOL KID AOI** (Mewlet Lv 8, Futapen Lv 9)
- **FISHER BOY JIRO** (Ottskip Lv 9, Shizupuff Lv 8)
- **PETAL KID MOMO** (Fledgedge Lv 8, Mewlet Lv 9). Gives the Petal Hairpin.
- **RONIN-IN-TRAINING SHO** (Fledgedge Lv 9, Kizutachi Lv 10)
- **SWORDSWOMAN AYAME**, Traveling Swordswoman, 13.2 (Spinoose Lv 10, Kizutachi Lv 10, Tobikko Lv 9)

Blossom Road's wild list adds Spinoose and Kizutachi (Lv 5 to 8).

### 14.5 The Fist Seal: Hayate's Training Scroll and the Seal gauntlet
*(Not the same as the **Dojo Gauntlet** mini-game in SAK-N, which opens after `SAK_SEAL_1`: that one is five battles in a row with no healing for the Dojo Hachimaki. Keiko, Daigo and Yumi join its pool once they have come home.)*
| Stamp | What it takes |
|---|---|
| **Road Stamp** | Beat all 10 Challengers: the 4 on the Torii Path and the 6 on Blossom Road |
| **Kindness Stamp** | Finish any 3 of the 4 Petalfall errands (SAK-R01 to R04) |
| **Promise Stamp** | Finish SAK-M02 (drive the Redactors off Blossom Road) and restore 4 of the 8 blank trees with Ink |
| **Spirit Stamp** | Spar with Taro (SAK-C1) |

Then the gauntlet on the dojo mats (they challenge on sight and step aside when beaten):
- **STUDENT KEIKO**, came back from the city (Kizutachi Lv 15, Tsugibun Lv 15, Fledgedge Lv 16). Mid: Nagaretachi Lv 33, Inheribit Lv 33, Ravenin Lv 34. Late: Hinotachi Lv 49, Sparkhare Lv 49, Kurozan Lv 50.
- **STUDENT DAIGO**, missed Hayate's lunches (Spinoose Lv 16, Kabebit Lv 16, Ippanmo Lv 17). Mid: Scratchoose Lv 34, Kabeguard Lv 34, Ippanken Lv 35. Late: Himawoose Lv 50, Kyojinx Lv 50, Ippanrai Lv 51.
- **STUDENT YUMI**, left without saying goodbye (Shinobix Lv 16, Kibanyou Lv 16, Tobikko Lv 17). Mid: Kagetsune Lv 34, Kibagami Lv 34, Tobiace Lv 35. Late: Hakuretsu Lv 50, Kibagami Lv 50, Tobisora Lv 51.
- **TARO**, full power (Buccotter Lv 17, Inheribit Lv 17, Kiyaru Lv 18). Mid: Stretchcap Lv 35, Sparkhare Lv 35, Kaizenka Lv 36. Late: Kaizotter Lv 51, Symbolhare Lv 51, Goldenrai Lv 52.

Sensei Hayate's own team is in SAK-C1. The bot playtest (`tools/playtest.js`) takes about 46 battles and 4 errands to earn the Seal, with the lead Echo near Lv 20.

### 14.6 The other three Sakuraden Seals (design, to build)
**Kizuna City (busy town).** Buildings to enter: the Neon Hangar, the Hero Office (Examiner Gantetsu), Pipi Kurogane's garage under the monorail, the monorail station, two noodle stalls, the arcade (Gamer Shiro-kun), Café Kumo (night), the basketball court gym (Baller Junpei), the Broadcast Tower lobby, an apartment block with three homes to visit. Starfall Academy (music room, library, gym, old club room, main office, rooftop) is its own busy landmark.

*Built in the game 2026-11-30 (`game/js/sakuraden2.js`): the bamboo Cut at the end of Blossom Road, Kagemori Forest (SAK-M03 with the three grunts, Ninja Hayato, Foreman Dull and Master Oboro), the Ninja Academy camp with its monorail stop, Kizuna City with all the buildings below (plus Café Kumo, the Starfall Academy entrance and the city park's tall grass), SAK-M04 with the timed valves, and the whole Gear Seal below. In the game Rin's team is Rivetle 22, Rengolin 22, Pilodyne 23, Kuwabot 23 and Frameheart 24 (Penniquack has no art yet), and the platform/arcade Challengers are Commuter Hideo, Student Megu, Off-Duty Pilot Kai, Arcade Kid Yuto and Gamer Shiro-kun.*

- **Gear Seal (Captain Rin, the Neon Hangar).** Required tasks: (1) SAK-M04 "Lights Out in Kizuna City"; (2) beat the 5 Challengers on the monorail platforms and in the arcade; (3) the **Hangar Checklist**: bring Pipi Kurogane 3 Spare Bolts (one from the arcade prize counter, one from a battle with Baller Junpei, one from the Hero Office lost-and-found) so Bolt can fly. Gauntlet (Launch Bay 1 to 3): **MECHANIC GONTA** (Mechakko 20, Tinkerbeetle 20, Dougukoa 21), **ENGINEER SAYA** (Rengolin 21, Kuwabot 21, Syncotl 21), **ACE PILOT SHIDEN** (Tsubajet 21, Mechakko 22, Kuwabot 22). Then Rin.
*Built in the game 2026-11-30 (`game/js/sakuraden3.js`): Starfall Academy (main hall, music room, library, gym, old club room, main office, Tea Club room, rooftop stairs and rooftop), SAK-M05 and the whole Star Seal below. Changes for the game: the hallway Challengers are Class Rep Sato, Transfer Student Yuki, Idol Trainee Rui and Sleepy Student Tomo (Student Megu already battles on the monorail platform); the Light Music Club battle is Guitarist Nao (drummer Taku is the Stage Manager in the gauntlet); the rooftop grunt fight is one battle while Sage takes the other grunt (no double battles yet); levels follow the Gear Seal, so the rooftop grunt is 22 to 23, Kage is 24 to 26 (Kunikit, Nightpip, Fledgedge, Shinobix) and Mira is Mewlet 26, Mochibun 26, Mortarabbit 27, Ribbonette 27, Lunastra 28; the clubs replace the five posters as the way to fill the concert.*

- **Star Seal (Mira Starlight, the rooftop stage).** Required tasks: (1) SAK-M05; (2) **Fill the Seats**: win over 5 Starfall clubs so they come to the concert (Light Music Club battle, Tea Club cake delivery, Volleyball Captain Takane's battle, Stats Club President Kazuha's quiz, Idol Club President Utako's dance-step errand); (3) beat the 4 Starfall hallway Challengers (School Kid Megu and three classmates). Gauntlet (the backup dancers on the stairs to the roof): **DANCER RIKO** (Mewlet 24, Futapen 24, Mahoram 24), **DANCER SUZUNE** (Mochibun 24, Koorine 25, Ribbonette 25), **STAGE MANAGER TAKU** (Kekihamu 25, Kokorisu 25, Mortarabbit 26). Then Mira.
*Built in the game 2026-11-30 (`game/js/sakuraden4.js`): the road east from Kizuna City to Shiokaze Harbor (Healing Inn, Ink Shop, Sora's Sun-Dango, Post Office, Ginko's Favor Board, Harbor Master, Nanami's Boathouse), the Moonless Tunnel, Yuugure Shrine Town and the whole Blade Seal below, including SAK-C4's search for Sora (clues: Chiyo, the postbox, Hide). Changes for the game: Yuugure is always at dusk, so Kuro is always at the gate; Spelunker Meg battles at the tunnel mouth in Shiokaze, and the three Moon Ore guards are Tunnel Delver Riku, Cave Diver Kaito and Miner Shizuka; Sakon's duels are Kizutachi 27, Ravenin 28 and Sandjackal 29; Kuro's team is Sandjackal 29, Ravenin 29, Ravenin 30 and Kurozan 32; the Spirit Bell is not in the game yet.*

- **Blade Seal (Kuro the Ronin, the Spirit Gate at dusk).** Yuugure Shrine Town buildings to enter: the tea house (Grandma Kiku), Kanetsugu's forge, the Tsukiyu Spirit Baths (night), the shrine office, the sunflower lot shed (Gardener Himari), three homes, an inn and an Ink Shop. Required tasks: (1) SAK_SEAL_3 and the Moonless Tunnel; (2) **The Three Duels** of Ronin Elder Sakon under the willow (three 1-on-1 Rival's Respect duels, no items); (3) **A Blade Worth Drawing**: bring Swordsmith Kanetsugu 3 Moon Ore from the Moonless Tunnel side caves (each guarded by a Tunnel Challenger). Gauntlet (the shrine steps at dusk): **SHRINE ACOLYTE HOTARU** (Yuujinuki 28, Yankatoo 28, Fledgedge 28), **WANDERING RONIN JUBEI** (Kizutachi 28, Ravenin 29, Kibanyou 29), **SPIRIT KID NANASHI** (Yankatoo 29, Duatpup 29, Ringobat 30). Then Kuro.

## Depths, long side quests and Myths (added 2026-11-30)

The full write-up is in [11_DEPTHS_AND_MYTHS.md](11_DEPTHS_AND_MYTHS.md), Section 2 (this Realm) and Section 9 (the Myths). In short:

- **Places below (multi-floor):** Kizuna Broadcast Tower, The Rerun Archive, Skull Cove Grotto.
- **Long side quests:** SAK-D1 "Please Stand By", SAK-D2 "The Scattered Cards", SAK-D3 "The Treasure of Captain Nanami". They grow out of the side quests above and are built in the game in `game/js/depths_sak.js`.
- **Myths:** Starbead (Paragon, "The Seven Wishes"); Shoukai (Sovereign, "The Bell That Rang the Dawn"); Maouryn (Sovereign, "The Silence After the Bell"). Each is five chapters told at story-stones across this Realm, opening as the Seals are earned.

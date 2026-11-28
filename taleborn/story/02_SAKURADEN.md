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
| **Rift Gate Torii** | Margin link | A red gate of floating petals where the Margin opens. Arrival point |
| **Petalfall Village** | Town | Hayate's **Ippo Dojo**, Ramen Daisuke, Healing Inn, Ink Shop, the Wishing Well |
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

**Route order (suggested):** Rift Gate Torii → Petalfall → Blossom Road → Kagemori Forest → Kizuna City (+ Starfall Academy) → Shiokaze Harbor → Moonless Tunnel → Yuugure → Hinode Castle → Ichiban Steps → Final Arc Peak.

### Wild Echoes
| Area | Echoes |
|---|---|
| Blossom Road | Fledgedge, Mewlet, Ottskip (by the rice paddies) |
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
**Where:** Rift Gate Torii → Petalfall Village   **Trigger:** first time the player steps through the Rift Gate into Sakuraden   **Needs:** none
**Reward:** Sakura Ink x5, Rice Ball x3, Town Map page. Sets `SAK_ARRIVED`.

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
> **HAYATE:** "...Which is now. Come! Ramen Daisuke's broth waits for no one!"
> *(Cut to Petalfall Village. Ramen steam rises from every chimney.)*
> **DAISUKE:** "Sensei! The usual? Extra egg, extra noodles, extra EXTRA?"
> **HAYATE:** "And one for the newcomer, {PLAYER}. On me."
> **DAISUKE:** "A first bowl in Sakuraden! That's a big moment! Eat it with your whole heart!"
> *(A bowl the size of a bathtub lands in front of the player.)*
> **{PLAYER} chooses:**
> - "I'll finish it!" → **DAISUKE:** "THAT'S THE SPIRIT!" *(Bond +1 with {STARTER}, who helps.)*
> - "This is... a lot of noodles." → **DAISUKE:** "Share with your partner! Food tastes better with friends!"
> **HAYATE:** "Now. You should know: Sakuraden has a problem."
> **HAYATE:** "Yesterday, on Blossom Road, the cherry trees... went white. Blank. Like unfinished drawings."
> **HAYATE:** "Grey-hooded people were seen there. With a ninja leading them."
> **HAYATE (if `SHARDS` ≥ 1):** "The same Redactors you've fought before, I think."
> **HAYATE:** "Rest at the inn. Visit my dojo when you're ready. A Pathfinder must earn a Fist Seal!"

**Result:** gets Sakura Ink x5, Rice Ball x3. The Healing Inn, Ink Shop and Ippo Dojo are open. Blossom Road is marked on the map.

---

## 3. Main missions: the Redactor plot

### SAK-M02: "Blank Blossoms" (and the Rival's Respect tutorial)
**Type:** Main
**Where:** Blossom Road   **Trigger:** enter Blossom Road after SAK-M01   **Needs:** `SAK_ARRIVED`
**Reward:** Sakura Ink x3, Headband (key item: shows which Echoes need Rival's Respect). Sets `SAK_KAGE_MET`.

> *(Halfway down Blossom Road, a row of cherry trees has turned bone-white, like pencil sketches. Petals fall and vanish.)*
> *(A boy in a dojo uniform stands in front of them, fists clenched. This is TARO, Hayate's only student.)*
> **TARO:** "Hey! You're the new Pathfinder! Sensei told me about you!"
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
> - "Nope! I'm a Pathfinder." → **SUZU:** "Prove it! Say something a Redactor would NEVER say!"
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
> **OBORO:** "My little shadows. And who is this? A Pathfinder with good timing."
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
> **RIN:** "You! With the Lorebook! Are you a Pathfinder?"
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
> **RIN:** "Come back to the Hangar when you want a real battle, Pathfinder. I owe you one. Then I owe you a fight."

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
> **AKARI:** "So. The Pathfinder who rang the Sovereign Bell."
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

---

## 4. The Chapter Masters

### SAK-C1: Sensei Hayate, "The Last Student"
**Type:** Chapter Master
**Where:** Ippo Dojo, Petalfall Village   **Trigger:** talk to Hayate in the dojo   **Needs:** `SAK_ARRIVED`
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

**The Chapter Master battle:**
> **HAYATE:** "Now. The Fist Seal. My challenge is simple."
> **HAYATE:** "Show me your spirit! Hold nothing back! And if you fall... get up!"
> **{PLAYER} chooses:**
> - "I'm ready!" → **HAYATE:** "Then show me your spirit!"
> - "Not yet." → **HAYATE:** "A wise warrior knows when to wait. Eat something first." *(ends)*
> **BATTLE:** Sensei Hayate — Early: Kunikit Lv 13, Kiyaru Lv 14. Mid: Buccotter Lv 29, Shinobix Lv 29, Kaizenka Lv 31. Late: Stretchcap Lv 46, Hakuretsu Lv 47, Goldenrai Lv 49.
> **HAYATE (at his last Echo):** "This is where the music changes! GO, KIYARU!" *(or Kaizenka / Goldenrai)*
> **HAYATE (if you win):** "...!"
> **HAYATE:** "HA HA HA! Magnificent! My bones are rattling and my heart is singing!"
> **HAYATE:** "You fought like someone who knows why they fight. That's the real Ki."
> **HAYATE:** "Take the Fist Seal. With it, your Echoes can Cut the bamboo thickets."
> **HAYATE:** "And Kagemori Forest is past the bamboo. Hm! I hear the ninjas there are in trouble."
> **HAYATE (if you lose):** "Down, but not out! Get up, eat a rice ball, and come again!" *(Hayate gives a Rice Ball if the player has none.)*

**After the Seal (talk again):**
> **HAYATE:** "Taro has been training non-stop. He even signed up two new students. Twins. They are both terrible."
> **HAYATE:** "It's wonderful."
> **HAYATE (if the player has Kaizenka or Goldenrai):** "...That Echo. It stands like a Kipkip that's met its limit. Come talk to me when it's strong." *(Hints SAK-E01.)*

**Result:** gets the Fist Seal. Sets `SAK_SEAL_1`, `SEALS` +1. Cut unlocked.

---

### SAK-C2: Captain Rin, "Bolt Won't Fly"
**Type:** Chapter Master
**Where:** The Neon Hangar, Kizuna City   **Trigger:** talk to Rin after SAK-M04   **Needs:** `SAK_CITY_SAVED`
**Reward:** **Gear Seal**, a Core Drive hint, 1,600 coins (scaled). Sets `SAK_SEAL_2`.

**The problem: Rin is scared to fly again.**
> **RIN:** "Pathfinder! Welcome to the Neon Hangar. Mind the rocket boots, they're live."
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
> **RIN:** "...Okay. I'm ready. Let's have that battle. Captain to Pathfinder!"

**The Chapter Master battle:**
> **RIN:** "My squad doesn't fight alone. Every bolt holds a plate. Every plate holds a frame!"
> **RIN:** "Show me how your team fits together! Engage!"
> **BATTLE:** Captain Rin — Early: Tinkerbeetle Lv 16, Duckat Lv 16, Mechakko Lv 18. Mid: Penniquack Lv 31, Rivetle Lv 31, Frameheart Lv 33. Late: Rivetle Lv 47, Penniquack Lv 47, Frameheart Lv 48, Titanframe Lv 50.
> **RIN (at her last Echo):** "Bolt's not here, but his little cousins are! Full thrusters!"
> **RIN (if you win):** "...! System overload! In a good way!"
> **RIN:** "That's the Gear Seal. Your Echoes can Surf the rivers and the bay now."
> **RIN:** "And the Margin roads to the neighboring Realms just opened up. I heard the ping."
> **RIN (if you lose):** "Reboot and retry, Pathfinder! The hangar's always open!"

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
> **BATTLE:** Mira Starlight — Early: Mewlet Lv 17, Mochibun Lv 18, Ribbonette Lv 20. Mid: Mortarabbit Lv 32, Ribbonette Lv 32, Lunastra Lv 34. Late: Mortarabbit Lv 48, Lunastra Lv 48, Jadehare Lv 49, Prismheart Lv 51.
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
> **KURO:** "Now. You, Pathfinder. I still owe someone a duel tonight."

**The Chapter Master battle:**
> **KURO:** "Draw your blade. Your Echoes are your blade."
> **KURO:** "...Sora, cheer for whoever you want. Just not too loudly."
> **SORA:** "GO {PLAYER}!! ...and also Kuro!! Both!!"
> **BATTLE:** Kuro the Ronin — Early: Duatpup Lv 20, Ravenin Lv 21, Ravenin Lv 22. Mid: Sandjackal Lv 34, Ravenin Lv 33, Kurozan Lv 35. Late: Sandjackal Lv 49, Embalmor Lv 50, Kurozan Lv 50, Tsukikage Lv 51.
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
> **RIN:** "Tip, Pathfinder: a Titanframe wants a teammate. Level it with another Metal Echo in your party. Big things happen."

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

### SAK-N: Rift Gate Torii
- **GATE KEEPER RYO:** "Welcome to Sakuraden! Mind the petals. They're slippery. I've fallen eleven times today."
- **GATE KEEPER RYO (after `SAK_SHARD`):** "The petals are pinker since the Taleshard came home. Still slippery. Twelve times now."
- **TRADE KID MIO:** "Where are you from? Another Realm? Do they have melon buns there? ...They DON'T?!"

### SAK-N: Petalfall Village
- **DAISUKE (Ramen Daisuke):** "Ramen is a hug in a bowl! Sit! Slurp! Slurping loudly is polite here!"
- **DAISUKE (after S05):** "Regular! Your usual: extra everything! Your Echoes eat free!"
- **GRANDMA FUMIKO:** "Come, sit on my porch. I have tea, cookies, and at least four legends."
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
- **AKARI (after M07):** "Train hard, Pathfinder. Eat well. I'll see you at the Anthology."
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
- **Call 1:** "Hi hi hi! It's Mira! New song! It's about you! It's called 'Pathfinder Sparkle!' It's mostly sparkles!"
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
| Prismheart → Seraphine | Level 52 while holding a Star Brooch | First prize, Starfall Talent Show (**SAK-S03**) |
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
- **13.3** New side quests **SAK-S09 to SAK-S31**, including the optional 5-part **expansion arc**, "The Hiatus Files" (S09 to S13)
- **13.4** New evolution quests **SAK-E06 to SAK-E18**
- **13.5** **The Dress-Up Page**: wearable gear (a new system)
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


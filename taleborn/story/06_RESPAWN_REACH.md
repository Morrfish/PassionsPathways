# 06 — Respawn Reach (the Video Game Realm)

Realm code: **RES**. Signature type: **Pixel**. Taleshard: the **Continue Taleshard** (green, blinks like a save icon).
First draft. Change names here and in `00_STORY_BIBLE.md` together.

---

## RES overview

Respawn Reach grew from every game anyone ever played past bedtime. The sky is a scrolling backdrop. Clouds are the same three clouds, repeating. Coins hang in the air for no reason, and everyone who lives here knows it and thinks it's normal.

People here talk in gamer slang, count everything, and wink at the camera. Tutorial pop-ups appear in mid-air and argue back. Save points are a big deal. Some NPCs say the same line until you finish their quest, then say something new, and are very proud of it.

**The Redactor plot:** Admin Undo wants the Continue Taleshard. Without it, nothing in the Realm can try again: no respawns, no continues, no saves. One mistake and a thing is erased forever. Undo thinks that's "fair." Really, he has never finished a game in his life, and he's tired of losing.

### The map

| Place | What it is | Notes |
|---|---|---|
| **The Start Screen** | Where the Margin path ends. A giant floating "PRESS START" sign over a pixel doorway | Rift arrival point |
| **Spawn Point** | Starting town on the 8-bit plains. Square houses, square trees, square cows | Save Point Inn, Ink Shop, TIPS appears here |
| **Level 1-1 Plains** | Route of flat green plains with floating ? blocks, pipes and gold rings | Twist tutorial (RES-M02) |
| **Sporewood** | A forest of giant mushrooms, bounce caps and vines | Power-up quests start here |
| **Sporeburg** | Village built inside hollow mushrooms | Shroomy's home, Save Crystal |
| **Turbo Loop** | Racetrack town with loops, boost pads and a grandstand | Chapter Master Zip |
| **Blockton** | Block-built town at the edge of a cube canyon | Chapter Master Bex |
| **The Deep Mine** | Huge mine under Blockton, block-built, with lava pockets (no one falls in; the lava is "decorative, please") | Blockbuddy landmark, ore mining |
| **Coin-Op City** | Neon arcade city of cabinets, prize counters and claw machines | Chapter Master Pix, Stack Attack, Pellet Maze |
| **Checkpoint Keep** | Castle town full of flags that go "ding" when you walk past | Chapter Master Lyle, Retro Rhoda |
| **The Lag Temple** | Ancient dungeon where time stutters | Bladesong and Ancient Blade |
| **The Glitch Fields** | A broken zone where the map tiles flicker and the sky is missing | Admin Undo's base, the Debug Room |
| **Continue Spire** | A tower at the top of the map with a blinking green light | Taleshard shrine, Sovereigns |

**Route order (normal):** Start Screen → Spawn Point → Level 1-1 Plains → Sporewood / Sporeburg → Turbo Loop → Blockton and the Deep Mine → Coin-Op City → Checkpoint Keep → the Glitch Fields → Continue Spire. The Lag Temple sits behind Checkpoint Keep.

**Connection to the Margin:** the blank Margin path turns into a row of pixel stepping stones, then a title screen. The words "PRESS START" blink until the player steps forward.

### Level scaling (use for every team in this file)

Teams are written as **Early / Mid / Late**, chosen by the `SEALS` flag when the battle starts:
- **Early:** `SEALS` 0 to 5
- **Mid:** `SEALS` 6 to 11
- **Late:** `SEALS` 12 to 24

Wild Echoes: Early Lv 4 to 26, Mid Lv 24 to 40, Late Lv 40 to 55 (lower near Spawn Point, higher near the Glitch Fields).

### Wild Echoes in Respawn Reach

| Area | Echoes |
|---|---|
| Level 1-1 Plains | Shroomy (rare), Rollpip, Quadlet, Chompip |
| Sporewood | Shroomy, Questlet, Chompip |
| Turbo Loop outfield | Rollpip, Spinnip (visitor from Toonvale) |
| Blockton / Deep Mine | Pixcube, Blockbuddy (deep floors), Pebblox (visitor from Capeworth) |
| Coin-Op City alleys | Quadlet, Chompip, Mazemaw (night only) |
| Checkpoint Keep fields | Questlet, Tinkerbeetle (visitor from Capeworth) |
| The Glitch Fields | Mazemaw, Stackit, Pelletron (rare) |

Shroomy is also the Respawn Reach starter. If the player picked Shroomy, wild Shroomy still appear (rarely) and NPCs comment on it.

### Flags this file sets

| Flag | Meaning |
|---|---|
| `RES_SEAL_1` to `RES_SEAL_4` | The four Seals here |
| `RES_SHARD` | Continue Taleshard recovered |
| `RES_UNDO_1`, `RES_UNDO_2` | First and second Undo battles won |
| `RES_SAGE_1`, `RES_SAGE_2` | Sage scenes done |
| `RES_LEXA` | Lexa cameo seen |
| `RES_RINGS` | Gold Rings held (number) |
| `RES_CHESTS` | Treasure chests opened in this Realm (number) |
| `RES_ORE` | Ore Blocks held (number) |
| `RES_BERRIES` | Pixel Berries fed to the Chompip line (number) |
| `RES_LAG_CLEAR` | The Lag Temple cleared |
| `RES_CREST_R`, `RES_CREST_N` | Extra Life Crest, Error Crest found |
| `RES_PACT_R`, `RES_PACT_N` | Pacts with Respawnix, Nullcrash |
| `RES_EGG` | Bitling Paragon Egg received |
| `RES_TIPS_MUTED` | The player told TIPS to be quiet (TIPS sulks, see RES-N) |

---

## Main missions

### RES-M01: "Press Start"
**Type:** Main
**Where:** The Start Screen, then Spawn Point   **Trigger:** First time through the Rift Gate to Respawn Reach   **Needs:** none
**Reward:** 5 Pixel Ink, Pageturner contact: TIPS. Sets `RES_ARRIVED`.

> *(The blank Margin path turns into pixel stepping stones. A huge sign floats in the dark.)*
> *(The sign blinks: PRESS START. PRESS START. PRESS START.)*
> **{PLAYER} chooses:**
> - Press Start → *(A chime. The world fills in, one row of pixels at a time.)*
> - Wait → *(The sign blinks faster. Then a small box pops up.)* **???:** "Pressing Start is the whole thing. Just so you know."

> *(A rectangle with a blue border pops into the air next to {PLAYER}. It has two eyes.)*
> **TIPS:** TIP: This is a tutorial pop-up. Hi! I'm TIPS.
> **TIPS:** TIP: Press A to acknowledge this tip.
> *(A pause.)*
> **TIPS:** ...You don't have an A button, huh. Nobody does anymore.
> **TIPS:** Fine. Just nod. TIP: Nodding counts.

**If `FIRST_REALM` = RES:**
> **TIPS:** TIP: You are brand new! I can smell the fresh save file.
> **TIPS:** TIP: Walk with the arrow keys. Talk to people. Don't eat the coins.
> **TIPS:** You'd be amazed how many people eat the coins.
> **{STARTER}:** *(bounces happily; little 8-bit sparkles pop off it)*
> **TIPS:** Oh! A local Echo! Welcome home, {STARTER}.

**If `FIRST_REALM` is not RES:**
> **TIPS:** TIP: You've done this before! You have {SEALS} Seals.
> **TIPS:** Which means you'll skip all my tips. Everyone skips my tips.
> **TIPS:** I'm going to give them anyway. It's my whole personality.

> **TIPS:** TIP: Respawn Reach runs on three rules.
> **TIPS:** One: you can always try again. Two: save often.
> **TIPS:** Three: if a stranger in a hoodie offers you a "free cheat code," walk away.
> *(The ground shakes. Somewhere ahead, a sound like a game console being unplugged: BWOOOMP.)*
> **TIPS:** ...That was not a normal sound.
> **TIPS:** TIP: Let's go look! TIP: Carefully!

> *(Spawn Point. Square houses, square trees, a square cow. A crowd stands around the Save Point Inn.)*
> *(The glowing save crystal outside the inn has gone grey. It's a blank white sketch.)*
> **INNKEEPER HARTLEY:** My save crystal! It's... it's blank!
> **INNKEEPER HARTLEY:** Your progress has been saved! ...No it hasn't. Nothing has.
> **FARMER BALES:** I was gonna save before I fed the pigs. Now if I trip, that's it?
> **KID (DEV):** Mom says if you can't save, you can't take risks.
> **KID (DEV):** I wanted to take a risk today. It was gonna be a big one.
> **TIPS:** TIP: This is bad. Save points are what make this place brave.
> **TIPS:** No saves, no second tries. Everybody gets scared to jump.

> *(On the inn roof, a figure in a grey hoodie with a gamer headset. The headset has a logo: Ctrl+Z.)*
> **???:** Heh. Gotcha. One save point down. A whole Realm to go.
> **???:** Nobody gets a do-over anymore. Not you. Not me. Fair's fair.
> *(He taps his headset. He flickers like a lagging video and vanishes.)*
> **TIPS:** TIP: That was a Redactor. TIP: I don't like him.
> **TIPS:** TIP: I've never said that about anyone. I like the spike pits!

**If `EDMUND_KNOWN`:**
> **TIPS:** You know who's behind this, don't you? You've got the face.
> **TIPS:** TIP: That's your "it's Edmund again" face. I'm learning it.

> **INNKEEPER HARTLEY:** Pathfinder! You've got a Lorebook. Can you fix it?
> **INNKEEPER HARTLEY:** Ink brought the crystal to life once. Maybe it can again.
> *(If the player has any Ink: {PLAYER} touches the crystal with the Lorebook. A dribble of color comes back, then fades.)*
> **TIPS:** TIP: Not enough. Whoever did this took the source.
> **TIPS:** The Continue Taleshard, up on Continue Spire. It keeps all saves alive.
> **TIPS:** If its light is dimming, someone is draining it.
> **INNKEEPER HARTLEY:** Here. Pixel Ink. Strong stuff in this Realm.
> **INNKEEPER HARTLEY:** And the inn still heals. The beds work. Just not the saving.
> **TIPS:** TIP: I'm coming with you. TIP: You don't get a choice. I'm a pop-up.
> *(TIPS shrinks and tucks itself into the corner of the screen.)*

**Result:** gets 5 Pixel Ink. TIPS joins as a helper and Pageturner contact. The Save Point Inn still heals. Sets `RES_ARRIVED`.

---

### RES-M02: "High Score"
**Type:** Main (catching twist tutorial)
**Where:** Level 1-1 Plains   **Trigger:** Leave Spawn Point to the east   **Needs:** `RES_ARRIVED`
**Reward:** 3 Pixel Ink, 10 Gold Rings, Twist unlocked: **High Score**. Sets `RES_TWIST`.

> *(Floating ? blocks. Green pipes. A girl in a backwards cap stands on a pipe, shouting at a Quadlet.)*
> **HI-SCORE HANA:** C'mon, little guy! Best two out of three! Three out of five!
> *(The wild Quadlet shuffles away. It looks very smug for a T-shaped thing.)*
> **HI-SCORE HANA:** Aw, crumbs. It beat my score again.
> **HI-SCORE HANA:** Oh! A Pathfinder! Do you know about High Score?
> **{PLAYER} chooses:**
> - "What's High Score?" → **HI-SCORE HANA:** "Oh, you're gonna LOVE this."
> - "I know how to catch Echoes." → **HI-SCORE HANA:** "Not HERE you don't. Here, they play back!"

> **HI-SCORE HANA:** Out there, you use Ink and the Rune Ring, right? Three hits, it's yours.
> **HI-SCORE HANA:** Here, Pixel Echoes think the Rune Ring is a game. Because it is.
> **HI-SCORE HANA:** When you Ink one, the ring turns into a quick arcade round.
> **HI-SCORE HANA:** Beat its score and it joins you. Echoes here love a worthy player.
> **TIPS:** TIP: There are three kinds of round. TIP: I'll explain them.
> **HI-SCORE HANA:** Whoa, a talking pop-up! Can I keep it?
> **TIPS:** TIP: No.

> **TIPS:** TIP: **Dodge**: move your cursor away from falling pixels. Survive the timer.
> **TIPS:** TIP: **Rhythm**: tap when the notes hit the line. It's the Rune Ring with a beat.
> **TIPS:** TIP: **Stack**: drop blocks to fill a line. Clear the target number of lines.
> **HI-SCORE HANA:** The Echo picks the game. Chompip always picks Dodge. Quadlet always picks Stack.
> **HI-SCORE HANA:** And the weaker it is, the lower the score you have to beat!
> **HI-SCORE HANA:** Status conditions help too. A sleepy Echo is bad at games. Like my brother.
> **TIPS:** TIP: Better Ink gives you more time. Pixel Ink gives you a bonus life.
> **HI-SCORE HANA:** And if you lose the round? It runs off, or it says "Again?" and you try again.
> **HI-SCORE HANA:** This is Respawn Reach. There's almost always an "Again?"
> *(She looks at the grey save crystal in the distance and frowns.)*
> **HI-SCORE HANA:** ...Almost always. For now.

> **HI-SCORE HANA:** Okay, practice time! That Quadlet's still looking at us all smug.
> **BATTLE:** Wild Quadlet (Early Lv 6 / Mid Lv 14 / Late Lv 14). Hana gives the player 1 Pixel Ink just for this.
> *(When the player uses Ink, the High Score round starts. Quadlet picks Stack. Target: 2 lines.)*
> **HI-SCORE HANA (if you catch it):** NEW HIGH SCORE! Write your initials! ...Oh, it's a Lorebook. Close enough.
> **HI-SCORE HANA (if you miss):** It wants a rematch! It always wants a rematch. That's a good sign!
> *(If missed, the Quadlet says "Again?" over its head. The player can retry once for free.)*

> **HI-SCORE HANA:** You're a natural! Here, take these. Rings for the road.
> **HI-SCORE HANA:** Somebody in Spawn Point counts rings. You'll see. He's a lot.
> **HI-SCORE HANA:** And hey, if you see a guy in a Ctrl+Z headset...
> **HI-SCORE HANA:** He beat me at Stack Attack yesterday. Then he un-did MY turn.
> **HI-SCORE HANA:** You can't un-do someone else's turn! That's not a rule! That's cheating!
> **TIPS:** TIP: She's right. TIP: I checked the rules. I am the rules.

**Result:** gets 3 Pixel Ink and 10 Gold Rings (counts toward RES-E01). Unlocks High Score catching for all Pixel-type wild Echoes in this Realm. Sets `RES_TWIST`.

---
### RES-M03: "Lost Save Data"
**Type:** Main
**Where:** Sporewood, then Sporeburg   **Trigger:** Enter Sporeburg   **Needs:** `RES_TWIST`
**Reward:** 500 coins, 1 Fine Ink, Sporeburg Save Crystal restored. Sets `RES_M03`.

> *(Sporeburg. Mushroom houses with round doors. Every villager is walking in a tiny circle.)*
> **VILLAGER (MOSS):** Welcome to Sporeburg! Welcome to Sporeburg! Welcome to Sporeburg!
> **TIPS:** TIP: That's normal. TIP: Mostly.
> **ELDER TRUFFLE:** It is not normal, little box. They're stuck in a loop.
> **ELDER TRUFFLE:** Our Save Crystal went blank this morning. Without it, they keep their last line.
> **ELDER TRUFFLE:** Over and over. Like a record with a scratch. I'm the only one who was saved.
> **ELDER TRUFFLE:** Because I'm old. I save every five minutes. Habit, sprout. Habit.
> **{STARTER}:** *(tugs at {PLAYER}'s sleeve and points behind the big mushroom)*

> *(Two Redactor grunts are scrubbing the Save Crystal with a giant Eraser. It squeaks.)*
> **GRUNT 1:** Scrub, scrub. Boss says every crystal in the Realm. Every. One.
> **GRUNT 2:** My arms hurt. Can we save first and finish later?
> **GRUNT 1:** We're erasing the saves, genius. There's nowhere to save!
> **GRUNT 2:** ...Oh. Oh no. That's a design flaw.
> **GRUNT 1:** Hey! A Pathfinder! Uh. Ignore us. We're a cutscene.
> **TIPS:** TIP: They are not a cutscene. TIP: Cutscenes don't sweat that much.

> **BATTLE:** Redactor Grunt (Chompip Early Lv 9 / Mid Lv 26 / Late Lv 42; Quadlet Early Lv 10, or Stackit Mid Lv 27 / Late Lv 43)
> **GRUNT 1 (if you win):** Game over! Totally game over!
> **GRUNT 1 (if you lose):** Ha! And you can't even reload! ...Wait, can we? I forget the plan.
> **BATTLE:** Redactor Grunt (Pixcube Early Lv 11, or Blockbuddy Mid Lv 27 / Late Lv 43)
> **GRUNT 2 (if you win):** Okay, okay! I quit! Ragequit! That's what the boss does!

> **GRUNT 2:** Don't tell Admin Undo we lost. He'll un-do our lunch break.
> **GRUNT 1:** Shh! Don't say his name!
> **GRUNT 2:** You just said it. We both said it. We're bad at this.
> **GRUNT 1:** Whatever. The boss is draining the Continue Taleshard one save at a time.
> **GRUNT 1:** When it's empty, nobody gets a second try. Ever. Then he wins.
> **GRUNT 2:** He said "then I can't lose, because nobody can play." I didn't get it.
> *(They drop the Eraser and run. One trips on a mushroom, gets up and keeps running.)*

> **ELDER TRUFFLE:** Quick! Before the blank sets in! Ink on the crystal!
> *(The player uses Ink. The Save Crystal spins and glows green. A chime: "Progress saved!")*
> **VILLAGER (MOSS):** Welcome to Spor... oh! I can say other things!
> **VILLAGER (MOSS):** I'm going to say "potato." Potato! Ha! That felt amazing.
> **ELDER TRUFFLE:** Bless you, sprout. You've given us our second tries back.
> **ELDER TRUFFLE:** But this is only one crystal. If the Taleshard goes dark, they all go.
> **ELDER TRUFFLE:** Go to Turbo Loop. The Grand Prix is today. Everyone will be there.
> **ELDER TRUFFLE:** If I were a cheater, that's where I'd cheat.
> **TIPS:** TIP: The Save Crystal works now! TIP: Touch it to save.
> **TIPS:** TIP: Please touch it. It's been a hard day for everyone.

**Result:** gets 500 coins and 1 Fine Ink. The Sporeburg Save Crystal works again. Sets `RES_M03`. Opens the path to Turbo Loop.

---

### RES-M04: "The Rigged Grand Prix"
**Type:** Main (Sage appearance 1, first Admin Undo battle)
**Where:** Turbo Loop   **Trigger:** Enter the grandstand after RES-M03   **Needs:** `RES_M03`
**Reward:** 1,000 coins, 2 Pixel Ink, 10 Gold Rings. Sets `RES_UNDO_1`, `RES_SAGE_1`.

> *(Turbo Loop. A huge track with loops, boost pads and a grandstand. Engines go vroom in text.)*
> *(VROOM. VROOOOM. A Rollpip rolls past at top speed and through a loop.)*
> **ANNOUNCER VOX:** WELCOME TO THE TURBO LOOP GRAND PRIX! I'M VOX! I SAY EVERYTHING LIKE THIS!
> **ANNOUNCER VOX:** TODAY'S RACERS RIDE THEIR ECHOES! FIRST ACROSS THE LINE WINS THE GOLDEN TIRE!
> *(A familiar purple hoodie is stretching by the starting line.)*
> **SAGE:** {PLAYER}! Plot twist! You're here too? Of course you're here.

**If `INTERLUDE_1_DONE` is not set:**
> **SAGE:** I'm racing! I caught a Dashadillo. Fastest thing on the track. Probably.
> **SAGE:** You should enter. You'll come second. Second's great! For you.
> **SAGE:** Lexa won this race when she was ten. I'm going to win it at... my age. Now.

**If `INTERLUDE_1_DONE` and not `INTERLUDE_2_DONE`:**
> **SAGE:** Hey. I'm... racing. Getting my confidence back. You know.
> **SAGE:** {RIVAL_STARTER}'s all colored in again. Look! It can do loops now.
> **SAGE:** Don't go easy on me. If you go easy on me, I'll know.

**If `INTERLUDE_2_DONE`:**
> **SAGE:** Partner! Okay, today we're rivals again, but nice rivals. Fun rivals.
> **SAGE:** If Edmund's goons show up, we drop the race and team up. Deal?

> **SAGE:** But first, a warm-up! Battle me. Loser buys the winner a rocket pop.
> **BATTLE:** Rival Sage (Early: {RIVAL_STARTER} Lv 18, Dashadillo Lv 16, Quadlet Lv 14 / Mid: {RIVAL_STARTER} Lv 34, Spindash Lv 32, Stackit Lv 31 / Late: {RIVAL_STARTER} Lv 50, Spindash Lv 48, Lineclear Lv 47, Mazemaw Lv 47)
> **SAGE (if you win):** Okay. Wow. Okay! That was a respectable loss. I'm respecting it right now.
> **SAGE (if you lose):** Plot twist! I win! Don't worry, there's a Healing Inn. Probably.

> **ANNOUNCER VOX:** RACERS! TO YOUR MARKS! ...WAIT. WHAT IS THAT?
> *(A racer in a grey hoodie rolls onto the grid on a Dashadillo. His headset reads Ctrl+Z.)*
> **ADMIN UNDO:** Name's Undo. I'll be winning today. Hope that's cool. Doesn't matter if it's not.
> **ANNOUNCER VOX:** GO!
> *(The race is a short minigame: hold forward, hit boost pads, jump the gap. The player rides {LEAD}.)*
> *(Halfway through, Undo drives straight through a wall. The wall flickers. He comes out in first place.)*
> **TIPS:** TIP: You cannot drive through walls. TIP: That's a glitch!
> **ANNOUNCER VOX:** UNDO TAKES THE LEAD THROUGH... A WALL? IS THAT ALLOWED? I'M CHECKING!
> *(Every time someone passes Undo, he taps his headset. The race rewinds three seconds. He's in front again.)*
> **SAGE:** He's rewinding the race! That's not even a shortcut! That's just lying!
> *(Undo crosses the line. The Golden Tire floats up. He grabs it and the scoreboard goes blank.)*
> **ADMIN UNDO:** GG. Good game. For me. Not for you.

> **{PLAYER} chooses:**
> - "You cheated!" → **ADMIN UNDO:** "Cheating's just winning before the other guy does."
> - "Give back the Golden Tire." → **ADMIN UNDO:** "Make me. No, really. Try. You'll lose."
> **ADMIN UNDO:** Listen. Respawn Reach is too soft. Lose? Try again. Fall? Respawn.
> **ADMIN UNDO:** You know what that means? It means the people who win are just the people who never stop.
> **ADMIN UNDO:** I stopped. A lot. So I'm taking the Continue away. One life each. Fair.
> **ADMIN UNDO:** And I'll be the only one with an Undo button.

**If `EDMUND_KNOWN`:**
> **ADMIN UNDO:** Mr. Blank says a story with no second tries is a "~~cruel~~ clean" story.
> **ADMIN UNDO:** Whatever. I just like winning.

**If not `EDMUND_KNOWN`:**
> **ADMIN UNDO:** The Editor says a story with no second tries is a "~~cruel~~ clean" story.
> **ADMIN UNDO:** Whatever. I just like winning.

> **BATTLE:** Admin Undo (Early: Mazemaw Lv 19, Dashadillo Lv 20 / Mid: Mazemaw Lv 29, Spindash Lv 35, Stackit Lv 35 / Late: Pelletron Lv 49, Spindash Lv 50, Lineclear Lv 50)
> *(Special rule: the first time Undo's lead Echo faints, he taps his headset. "UNDO!" It comes back at half HP. Once only.)*
> **TIPS:** TIP: He un-did a faint. TIP: That is reportable. TIP: I'm reporting it.
> *(A little "REPORTED" stamp hits the screen. Undo's headset sparks. He can't do it again this battle.)*
> **ADMIN UNDO (if you win):** No. No no no. That's lag. That was LAG! My controller's broken!
> **ADMIN UNDO (if you win):** I'm not playing anymore. I QUIT!
> *(He throws the Golden Tire. It bounces off Sage's head. *BOINK*. He vanishes in a glitchy flicker.)*
> **ADMIN UNDO (if you lose):** See? One life. You lose, you're done. Go home. ...Fine, the inn heals you. Ugh.

> **SAGE:** Ow. My head. He rage-quit! Who rage-quits a whole villain plan?
> **ANNOUNCER VOX:** THE GOLDEN TIRE GOES TO... WHOEVER IT BOUNCED OFF!
> **SAGE:** That's me! I won! ...By getting hit with it. I'll take it. That counts.
> **SAGE:** Actually... no. You beat the cheater. Here. It's half yours.
> *(Sage rolls the Golden Tire over. It's very heavy. Vox gives the player the prize money instead.)*
> **SAGE:** I'm heading to Coin-Op City. My sister's scores are all over that place.
> **SAGE:** I'm gonna beat every one. Then she'll HAVE to notice. See ya!
> **TIPS:** TIP: Sage seems nice. TIP: Sage seems sad. TIP: Those can both be true.
> **SPEEDRUNNER ZIP:** *(zooming past)* Nice driving, newbie! Come find me at the pit garage!

**Result:** gets 1,000 coins, 2 Pixel Ink and 10 Gold Rings (counts toward RES-E01). Sets `RES_UNDO_1`, `RES_SAGE_1`. Unlocks the Zip Chapter Master scene (RES-C1).

---

### RES-M05: "Insert Coin to Continue"
**Type:** Main (Lexa cameo)
**Where:** Coin-Op City   **Trigger:** Enter Coin-Op City after RES-M04   **Needs:** `RES_UNDO_1`
**Reward:** 3 Continue Tokens (key item), 1 Gilded Ink. Sets `RES_M05`, `RES_LEXA`.

> *(Coin-Op City. Neon signs flash. Arcade cabinets line every street. It's very loud.)*
> **TIPS:** TIP: This is Coin-Op City. TIP: Every cabinet here is a little bit alive.
> **GRANNY JOY:** Well, look at you! A new player! Come in, come in, mind the cables.
> **GRANNY JOY:** I'm Granny Joy. I've run the Joystick Palace for sixty years.
> **GRANNY JOY:** And today, for the first time in sixty years... nobody can Continue.
> *(A whole row of cabinets reads: CONTINUE? 10... 9... 8... then goes blank.)*
> **GRANNY JOY:** Someone stole the Continue Tokens out of my prize vault. All of them.
> **GRANNY JOY:** Every game in the city uses them. Lose a life, drop a token, play on.
> **GRANNY JOY:** Without them, one mistake and it's GAME OVER. Kids are crying. I'm crying. Look.
> *(She is not crying. She's eating popcorn. But she looks sad about it.)*

> *(A cabinet at the back plays a Stack Attack round on its own. The score is huge. The initials read LXA.)*
> *(A young woman in a long coat stands in front of it. She doesn't look away from the screen.)*
> **LEXA:** ...
> **{PLAYER} chooses:**
> - "Are you Lexa?" → **LEXA:** "You're in my light."
> - "Have you seen a guy with a Ctrl+Z headset?" → **LEXA:** "He went north. Toward the broken part of the map."
> **LEXA:** The tokens are in the Pellet Maze, under the city. He left them there on purpose.
> **LEXA:** Bait. He wants someone to chase him into the Glitch Fields.
> **LEXA:** Go if you want. I won't stop you.
> *(She clears four lines at once. The cabinet plays a fanfare. She walks out without looking back.)*

**If `RES_SAGE_1`:**
> **LEXA:** *(at the door, not turning around)* Is Sage eating?
> **{PLAYER} chooses:**
> - "Yeah, they're fine." → **LEXA:** "Good." *(She leaves.)*
> - "Why don't you ask them?" → **LEXA:** "...Good question." *(She leaves.)*

> **GRANNY JOY:** That was Lexa. She holds every high score in my palace.
> **GRANNY JOY:** Never smiles. Played here every day when she was little. Smiled all the time then.
> **TIPS:** TIP: The Pellet Maze! TIP: There's a hatch behind the claw machines.

> *(The Pellet Maze: a life-size maze of glowing dots under the city. Grunts patrol the corridors.)*
> **TIPS:** TIP: Each grunt walks a fixed path. TIP: Sneak behind them, or battle them.
> **GRUNT (MAZE A):** Waka waka waka... sorry, it's a habit down here.
> **BATTLE:** Redactor Grunt (Chompip Early Lv 15 / Mid Lv 30 / Late Lv 45; Mazemaw Early Lv 16 / Mid Lv 29 / Late Lv 46)
> **GRUNT (MAZE A) (if you win):** I ate too many pellets. I need a lie-down.
> **GRUNT (MAZE B):** You can't get the tokens! They're behind a really hard puzzle!
> **GRUNT (MAZE B):** Okay, it's a door. It's a regular door. Please don't open it.
> **BATTLE:** Redactor Grunt (Quadlet Early Lv 14, Stackit Early Lv 16 / Mid: Stackit Lv 30, Blockbuddy Lv 30 / Late: Lineclear Lv 46, Blockbuddy Lv 45)
> **GRUNT (MAZE B) (if you win):** I told you it was a regular door. Nobody listens to me.

> *(Behind the door: a pile of gold Continue Tokens and a note in red pen.)*
> **NOTE:** "Nice job, hero. Want the Taleshard? Come and get it. ~~Good luck~~ No luck. —U"
> **NOTE:** "P.S. I'm in the Glitch Fields. Bring snacks. It's boring when nobody's losing."
> **TIPS:** TIP: It's a trap. TIP: All traps are traps. TIP: We're still going, aren't we?
> *(Back upstairs. Granny Joy pours the tokens into the vault. Every cabinet in the city lights up: CONTINUE? YES!)*
> **GRANNY JOY:** Oh, listen to that! That's the sound of a second chance, dear.
> **GRANNY JOY:** Keep three tokens. They'll open the gate to the Glitch Fields.
> **GRANNY JOY:** And come back and see me. I've got old stories about that Spire.

**Result:** gets 3 Continue Tokens (key item) and 1 Gilded Ink. Coin-Op City's games work again. Sets `RES_M05`, `RES_LEXA`. Granny Joy's Sovereign legend (RES-T1) becomes available after all 4 Seals.

---

### RES-M06: "Out of Bounds"
**Type:** Main (Sage appearance 2, double battle)
**Where:** The Glitch Fields   **Trigger:** Use the Continue Tokens on the gate north of Checkpoint Keep   **Needs:** `RES_M05` and `RES_SEAL_3`
**Reward:** Debug Key (key item), 1 Gilded Ink. Sets `RES_SAGE_2`, `RES_M06`.

> *(Three tokens drop into a slot in a stone gate. Clink. Clink. Clink. The gate flickers open.)*
> *(Beyond it, the map tiles flicker. Trees are upside down. The sky is a grey checkerboard.)*
> **TIPS:** TIP: Welcome to the Glitch Fields. TIP: You... shouldn't be here.
> **TIPS:** TIP: Neither should I. My text is going wobbly. Is my text wobbly?
> **TIPS:** T1P: Okay it's a little wobbly.
> *(A purple hoodie is stuck halfway inside a tree. Only the legs are kicking.)*
> **SAGE:** HELLO? Is someone there? I'm stuck in a tree! INSIDE a tree!
> **SAGE:** I walked into it and it let me. Then it stopped letting me.
> **{PLAYER} chooses:**
> - Pull Sage out → *(POP! Sage flies out and lands on their face.)*
> - "Plot twist?" → **SAGE:** "Do NOT use my line while I'm in a tree!" *(Then you pull them out. POP!)*

> **SAGE:** Thanks. I followed Undo in here. Then the floor fell off the map. Then the tree.
> **SAGE:** He's in a room called the Debug Room. Grunts at the door. Two of them.
> **SAGE:** I could take them on my own. Totally. But...

**If `INTERLUDE_2_DONE`:**
> **SAGE:** We're a team now. Remember? Let's do the thing. The double battle thing.

**If not `INTERLUDE_2_DONE`:**
> **SAGE:** ...okay, I can't. Just this once. Team up? Don't make it weird.

> *(Two grunts stand by a door made of floating green text. One holds a sign: "NO PLAYERS.")*
> **GRUNT (ALPHA):** Halt! This area is out of bounds! Says so on our sign!
> **GRUNT (BETA):** I made the sign. I'm proud of the sign.
> **SAGE:** Nice sign. We're gonna battle you now.
> **GRUNT (BETA):** Aw. I hoped the sign would work.
> **BATTLE (double, with Sage):** Redactor Grunts (Early: Mazemaw Lv 24, Stackit Lv 24, Blockbuddy Lv 25, Dashadillo Lv 25 / Mid: Pelletron Lv 36, Stackit Lv 36, Cubolem Lv 37, Spindash Lv 37 / Late: Pelletron Lv 50, Lineclear Lv 50, Cubolem Lv 51, Spindash Lv 51). Sage uses {RIVAL_STARTER} and one other Echo.
> **GRUNT (ALPHA) (if you win):** We've been... de-bugged.
> **GRUNT (BETA) (if you win):** Can I keep the sign at least?
> **SAGE (if you win):** That was AWESOME. We're like a combo move!

> **GRUNT (ALPHA):** Here. The Debug Key. Boss made us hold it. We don't even like him.
> **GRUNT (ALPHA):** He shouts at us when he loses. He loses a lot. He shouts a lot.
> **GRUNT (BETA):** He used to be nice. Before he played the Lag Temple and couldn't finish it.
> **GRUNT (BETA):** He tried it two hundred times. Then he said "games are unfair" and went weird.
> *(They hand over the Debug Key and walk away holding their sign.)*

> **SAGE:** Huh. He got stuck on a level. That's... kind of sad, actually.
> **SAGE:** I get stuck all the time. On my sister. On being me. On trees.
> **SAGE:** You go in. I'll guard the door so no more grunts sneak up.
> **SAGE:** And {PLAYER}? Win. Don't make me come in and do it myself.
> *(Sage stands in front of the door, arms crossed, very serious. Then waves. Then crosses arms again.)*

**Result:** gets the Debug Key and 1 Gilded Ink. Sets `RES_SAGE_2`, `RES_M06`. Opens the Debug Room (RES-M07).

---

### RES-M07: "Continue?"
**Type:** Main (final Admin battle, Taleshard recovery)
**Where:** The Debug Room, then the top of Continue Spire   **Trigger:** Use the Debug Key   **Needs:** `RES_M06` and `RES_SEAL_4`
**Reward:** the **Continue Taleshard**, 3,000 coins, Respawn Reach Rift point at Continue Spire. Sets `RES_SHARD`, `RES_UNDO_2`; `SHARDS` +1.

> *(The Debug Room. A grey void with floating menus: "SPAWN ITEM," "NO CLIP," "GOD MODE: ON.")*
> *(In the middle, Admin Undo sits on a floating chair. A green crystal hangs above him, blinking slowly.)*
> *(Blink... blink...... blink. Each blink is slower than the last.)*
> **ADMIN UNDO:** You again. You know you keep trying, right? That's the whole problem with you.
> **ADMIN UNDO:** It's almost empty. Look. One more blink, maybe two.
> **ADMIN UNDO:** Then nobody in Respawn Reach respawns. Lose once and you're a blank sketch.
> **TIPS:** TIP: Why would you want that?! TIP: Seriously! I'm asking!
> **ADMIN UNDO:** Because then it's FAIR. Everyone gets one try. Same as me.
> **ADMIN UNDO:** I tried the Lag Temple two hundred times. Two hundred! I never beat it.
> **ADMIN UNDO:** And every time I respawned, everyone watched me fail again.
> **ADMIN UNDO:** With one life, you fail once and it's over. Nobody has to watch.

> **{PLAYER} chooses:**
> - "Failing isn't the end. That's the point of trying again." → **ADMIN UNDO:** "Easy to say when you're winning."
> - "I'd watch. And I'd cheer." → **ADMIN UNDO:** "...Nobody cheers for the guy on try two hundred."
> - "You're just a sore loser." → **ADMIN UNDO:** "YES. I KNOW. THANKS."
> **ADMIN UNDO:** Whatever. I turned on God Mode. You can't beat God Mode.
> **TIPS:** TIP: ...Actually, God Mode isn't allowed in Pathfinder battles.
> **TIPS:** TIP: I am turning it off. TIP: *click*
> *(The "GOD MODE: ON" menu flips to "OFF." Undo's jaw drops.)*
> **ADMIN UNDO:** You can't do that! You're a tutorial!
> **TIPS:** TIP: I'm a tutorial with ADMIN RIGHTS. Read the fine print.

> **BATTLE:** Admin Undo (Early: Mazemaw Lv 28, Stackit Lv 28, Blockbuddy Lv 29, Pelletron Lv 30 / Mid: Pelletron Lv 42, Lineclear Lv 42, Cubolem Lv 43, Spindash Lv 43, Mazemaw Lv 42 / Late: Ghostgobbler Lv 55, Combotron Lv 55, Craftitan Lv 55, Boostgolin Lv 56, Pelletron Lv 55)
> *(Special rule: every 4 turns, Undo hits "UNDO" and his last move is replayed. TIPS warns one turn before: "TIP: Rewind incoming!")*
> **ADMIN UNDO (if you lose):** See? One try. That's how it fee... ugh, the inn's still working. Fine. Come back.
> **ADMIN UNDO (if you win):** ...
> **ADMIN UNDO (if you win):** I lost. Again. On the last level. Again.
> **ADMIN UNDO (if you win):** I QUIT. I QUIT! I'M UNPLUGGING!
> *(He grabs his headset cable and yanks it. Nothing happens. He's not plugged into anything.)*
> **ADMIN UNDO:** ...It's wireless. I forgot it's wireless.

> *(He slumps in the floating chair. The Taleshard blinks once, very faintly.)*
> **{PLAYER} chooses:**
> - "Want to try the Lag Temple together sometime?" → **ADMIN UNDO:** "...Co-op? Nobody's ever asked me to co-op."
> - "Try two hundred and one. That's the one you win." → **ADMIN UNDO:** "...That's the dumbest thing I ever heard." *(He almost smiles.)*
> **ADMIN UNDO:** Take the stupid crystal. It's yours. It was always gonna be yours.
> **ADMIN UNDO:** The hero always wins in the end. That's just how the game's written.
> **ADMIN UNDO:** *(quietly)* I wanted to be in the part where you win, just once.
> *(He flickers out. A little text box hangs where he was: "PLAYER 2 HAS LEFT THE GAME.")*
> *(Then, very small, another one: "PLAYER 2 MIGHT COME BACK.")*

> *(The player takes the Continue Taleshard. The Debug Room shakes. The floor un-glitches, tile by tile.)*
> *(A spiral of green light carries the player up through the ceiling to the top of Continue Spire.)*
> *(The Taleshard slots into its pedestal. It blinks: blink, blink, blink! Steady and bright.)*
> *(Across the whole map, every Save Crystal lights green at once. A chime: "PROGRESS SAVED.")*
> **TIPS:** TIP: You did it! TIP: Everyone can respawn again! TIP: I'm crying! Pop-ups can cry!

> *(Two shapes fill the sky above the Spire. A phoenix of green and gold pixels, trailing heart icons.)*
> *(And a kraken made of checkerboard squares and broken code, its tentacles flickering.)*
> **RESPAWNIX:** *(A bright chiptune trill. Little hearts fall like snow.)*
> **NULLCRASH:** *(A crackle of static. The screen shakes for one frame.)*
> **TIPS:** TIP: Those are the Sovereigns. Respawnix, the Extra Life. Nullcrash, the Fatal Error.
> **TIPS:** TIP: One gives everything another try. The other makes trying matter.
> **TIPS:** TIP: They don't fight anyone yet. They're watching you. That means you impressed them.
> *(Respawnix drops a single glowing copy of the Taleshard into the Lorebook. Then both Sovereigns fade.)*
> **TIPS:** TIP: That's a Taleshard Echo. A copy you can carry.
> **TIPS:** TIP: Some Echoes can hold it. A gem-fisted fellow from Capeworth especially.

**If `SHARDS` = 2, 4 or 6 after this:** the Pageturner rings. It's Grandpa Wren: "Sprout? Come home when you can." (Interlude trigger, see `01_PROLOGUE_HUB_AND_FINALE.md`.)

**Result:** recovers the **Continue Taleshard**. Gets 3,000 coins and a Taleshard Echo (Continue). Sets `RES_SHARD`, `RES_UNDO_2`; `SHARDS` +1. Unlocks the Sovereign Trials (RES-T1, RES-T2) once the Crests are found. Admin Undo will appear again in The Cutting Room (Interlude III).

---
## Chapter Masters

Each Seal raises the obey level cap one step and teaches a travel move. **If the player already learned that move in another Realm,** TIPS says: "TIP: You already know this one! Have 500 coins instead." and gives 500 coins (the Seal still counts).

### RES-C1: "Any Percent" (Speedrunner Zip, Gale)
**Type:** Chapter Master
**Where:** Turbo Loop pit garage   **Trigger:** Talk to Zip after RES-M04   **Needs:** `RES_UNDO_1`
**Reward:** **Split Seal** (travel move: Cut), TM-style move disc "Quick Lap," 1,500 coins. Sets `RES_SEAL_1`; `SEALS` +1.

> *(The pit garage. A girl in goggles and a scarf is a blur. She's in four places at once.)*
> **SPEEDRUNNER ZIP:** Hey-newbie-nice-race-I'm-Zip-wanna-battle-great-let's-go!
> **TIPS:** TIP: She talks fast. TIP: I'll slow it down for you.
> **SPEEDRUNNER ZIP:** I'm Zip. I've finished every course here in record time. Skipped every cutscene too.
> **SPEEDRUNNER ZIP:** Cutscenes are slow. Talking is slow. This conversation is slow. No offense.
> *(A small boy in a helmet waves from the stands. Zip doesn't see him.)*
> **SPEEDRUNNER ZIP:** One problem. My Rollpip won't roll. It just sits there. Sulking.
> **SPEEDRUNNER ZIP:** Can you figure out why? Fast? I'm timing you. Starting... now.

> *(Talk to the boy in the stands: TEDDY, Zip's little brother.)*
> **TEDDY:** I made a cheer for Zip. With a sign. It has glitter.
> **TEDDY:** But every time I try to show her, she's already gone. Zoom.
> **TEDDY:** Rollpip likes my cheers. It used to roll extra fast when I cheered.
> *(Bring Teddy to the garage. Zip starts to zoom away.)*
> **{PLAYER} chooses:**
> - "Zip, wait. Watch this." → *(Zip skids to a stop.)*
> - Stand in her way → *(Zip bonks into {PLAYER}. BONK. She stops.)*
> **TEDDY:** GO ZIP GO! FASTEST SISTER IN THE WHOLE REACH! WOOOO!
> *(His sign says "ZIP IS #1" with a lot of glitter. Rollpip uncurls, squeaks and starts rolling in happy circles.)*
> **SPEEDRUNNER ZIP:** ...Oh. It wasn't tired. It missed the cheering.
> **SPEEDRUNNER ZIP:** I skipped the best part. I skip the best part a lot, huh?
> **SPEEDRUNNER ZIP:** Okay. New rule. Some cutscenes are worth watching. That one was.
> **SPEEDRUNNER ZIP:** Now! Battle! Fast! Teddy, you're doing the cheering!

> **BATTLE:** Speedrunner Zip (Early: Rollpip Lv 12, Spinnip Lv 13, Dashadillo Lv 14 / Mid: Dashadillo Lv 29, Twisterdevil Lv 30, Spindash Lv 32 / Late: Whirlspin Lv 46, Spindash Lv 47, Boostgolin Lv 48)
> **SPEEDRUNNER ZIP (if you win):** New personal worst! Ha! I mean it as a compliment.
> **SPEEDRUNNER ZIP (if you lose):** Too slow! Heal up and run it back. Runners always run it back.
> **SPEEDRUNNER ZIP:** Take the Split Seal. You can Cut through bushes now. Shortcuts!
> **SPEEDRUNNER ZIP:** And this disc: Quick Lap. Your Echo moves first. Like me.
> **SPEEDRUNNER ZIP:** Tip from a pro: win fast. If your Dashadillo's a Spindash now, it LOVES fast wins.
> **SPEEDRUNNER ZIP:** Ten wins in three turns or less, and it'll level up into something special.
> **TEDDY:** Bye! Can I put you on my sign next? You'll need glitter.

**Result:** gets the **Split Seal** (Cut), the Quick Lap disc and 1,500 coins. Sets `RES_SEAL_1`; `SEALS` +1. Zip becomes a Pageturner contact.

---

### RES-C2: "One Block at a Time" (Builder Bex, Stone)
**Type:** Chapter Master
**Where:** Blockton build site   **Trigger:** Enter Blockton   **Needs:** `RES_SEAL_1`
**Reward:** **Block Seal** (travel move: Climb), 1,500 coins, 8 Ore Blocks. Sets `RES_SEAL_2`; `SEALS` +1.

> *(Blockton. Everything is cubes. In the town square stands a giant castle... half of it is a white sketch.)*
> **BUILDER BEX:** Don't touch the sketchy half. It's fragile. Like my feelings right now.
> **BUILDER BEX:** I'm Bex. I built that castle. Ten thousand blocks. Took me a year.
> **BUILDER BEX:** Then some grey hoodies came with an Eraser and went "squeak squeak" on it.
> **BUILDER BEX:** I could rebuild it. I just... don't want to start over. Starting over is the worst.
> **TIPS:** TIP: That's like Undo. TIP: Everyone here hates starting over today.
> **BUILDER BEX:** Who's Undo? Never mind. Can you bring me 8 Ore Blocks from the Deep Mine?
> **BUILDER BEX:** Not to rebuild. Just... to see if I feel like it.

> *(The player goes into the Deep Mine's first floor. Shiny ore blocks glow in the walls. Press A to mine.)*
> *(After 8 Ore Blocks, return to Bex. The player places one block in the sketch. It fills with color.)*
> **BUILDER BEX:** Huh. It's not starting over. It's just... putting the next block down.
> **BUILDER BEX:** Then the next one. That's all building ever was.
> **BUILDER BEX:** Okay! I'm in. But first: you're going to fight me. Builders test their foundations.

> **BATTLE:** Builder Bex (Early: Pixcube Lv 14, Pebblox Lv 17, Blockbuddy Lv 19 / Mid: Blockbuddy Lv 34, Gemfist Lv 35, Cubolem Lv 36 / Late: Titanox Lv 49, Cubolem Lv 50, Craftitan Lv 51)
> **BUILDER BEX (if you win):** Solid. Like bedrock. You've got good foundations, kid.
> **BUILDER BEX (if you lose):** Cracked! Rebuild your team and come back. Block by block.
> **BUILDER BEX:** The Block Seal. Climb block walls and ladders now. Go up!
> **BUILDER BEX:** Keep those Ore Blocks. Got a Cubolem? Get it a full stack of 64.
> **BUILDER BEX:** And level a Blockbuddy deep in the mine. It'll know what to do. Trust it.

**Result:** gets the **Block Seal** (Climb), 1,500 coins and keeps the 8 Ore Blocks (counts toward RES-E04). Sets `RES_SEAL_2`; `SEALS` +1. Bex's castle is rebuilt a little more each time the player gets a Seal anywhere.

---

### RES-C3: "The King of Coin-Op" (Arcade King Pix, Pixel)
**Type:** Chapter Master
**Where:** Joystick Palace, top floor, Coin-Op City   **Trigger:** Climb to the top floor   **Needs:** `RES_SEAL_2` and `RES_M05`
**Reward:** **Token Seal** (travel move: Glide), 2,000 coins, 3 Pixel Ink. Sets `RES_SEAL_3`; `SEALS` +1.

> *(A throne built from old cabinets. A teen in a paper crown and sunglasses. He doesn't look up.)*
> **ARCADE KING PIX:** Halt. The King is busy. The King is... not playing anything.
> **ARCADE KING PIX:** I am the Arcade King. Was. Am. Kinda.
> **ARCADE KING PIX:** Every top score in this palace used to say PIX. Now they say LXA.
> **ARCADE KING PIX:** Some lady came in, beat them all in one afternoon, and left. Didn't even say hi.
> **ARCADE KING PIX:** So I stopped playing. Can't lose your crown if you never play. Big brain.
> **TIPS:** TIP: That's not big brain. TIP: That's small brain in a crown.
> **ARCADE KING PIX:** Who said that? Was that the pop-up? Rude. Accurate. But rude.

> **{PLAYER} chooses:**
> - "Play one game with me. Just for fun." → **ARCADE KING PIX:** "...For fun? Nobody's said that to me in years."
> - "Lexa beats everyone. You're in good company." → **ARCADE KING PIX:** "...Huh. I never thought of it like that."
> *(Pix and the player play one round of Stack Attack side by side. The player's score doesn't matter.)*
> *(Pix laughs halfway through. He drops a block in the wrong spot and laughs louder.)*
> **ARCADE KING PIX:** I forgot! I forgot it's FUN even when you mess up! Oh man.
> **ARCADE KING PIX:** The crown was never the score. It was the playing.
> **ARCADE KING PIX:** Okay. Okay okay okay. Now let's battle. For real. With crowns on.
> *(He hands {PLAYER} a paper crown. It says "PLAYER 2.")*

> **BATTLE:** Arcade King Pix (Early: Chompip Lv 21, Stackit Lv 22, Jumpcap Lv 24 / Mid: Stackit Lv 38, Pelletron Lv 39, Jumpcap Lv 40 / Late: Lineclear Lv 52, Ghostgobbler Lv 51, Flarecap Lv 53, Combotron Lv 54)
> **ARCADE KING PIX (if you win):** GG! GG for real! Put your initials on my heart. Figuratively.
> **ARCADE KING PIX (if you lose):** Victory for the King! Wanna go again? Again? AGAIN?
> **ARCADE KING PIX:** The Token Seal! Jump pads launch you into a Glide now. Wheee!
> **ARCADE KING PIX:** Stack Attack is downstairs. Score 10,000 and Stackits go nuts for it.
> **ARCADE KING PIX:** I'm going to go lose at everything. On purpose. For fun. Bye!

**Result:** gets the **Token Seal** (Glide), 2,000 coins and 3 Pixel Ink. Sets `RES_SEAL_3`; `SEALS` +1. Pix's Stack Attack high score board now shows PIX again, under LXA.

---

### RES-C4: "Fair Play" (Dungeon Master Lyle, Metal)
**Type:** Chapter Master
**Where:** The Dungeon Master's Den, Checkpoint Keep   **Trigger:** Enter the Den   **Needs:** `RES_SEAL_3`
**Reward:** **Boss Key Seal** (travel move: Light), 2,500 coins, Boss Key (opens the Lag Temple's lowest floor). Sets `RES_SEAL_4`; `SEALS` +1.

> *(A stone hall. Spike traps, swinging axes made of foam, a sign: "ABANDON ALL HOPE (AND SNACKS).")*
> **DUNGEON MASTER LYLE:** Welcome, adventurer, to the HARDEST DUNGEON IN THE REALM!
> **DUNGEON MASTER LYLE:** I'm Lyle. I build dungeons. Nobody has ever finished mine.
> **DUNGEON MASTER LYLE:** Not one. Ever. I'm so proud. And... a little lonely, actually.
> **TIPS:** TIP: There's a door with no handle. TIP: And a floor that's entirely traps.
> **TIPS:** TIP: And the key is inside a locked box. Inside the room the key opens.
> **DUNGEON MASTER LYLE:** Clever, right?!
> **TIPS:** TIP: No.

> **DUNGEON MASTER LYLE:** People come in, try once, and leave. They say "unfair." Ha! Weaklings.
> **DUNGEON MASTER LYLE:** ...They don't come back, though. Nobody comes back.
> **{PLAYER} chooses:**
> - "A good dungeon is hard but fair." → **DUNGEON MASTER LYLE:** "Fair? Fair is... a thing I could try."
> - "Undo got stuck in the Lag Temple and gave up on everything." → **DUNGEON MASTER LYLE:** "...Oh no. I did that to people too, didn't I?"
> **DUNGEON MASTER LYLE:** Help me fix it. Tell me what's unfair. I'll take notes.
> *(A short walk through the dungeon. At each trap, the player picks "Fair" or "Unfair." Lyle fixes the unfair ones.)*
> *(The key-in-a-box gets a little hint sign. The no-handle door gets a handle. Lyle beams.)*
> **DUNGEON MASTER LYLE:** A hint sign! People can still lose, but now they can learn!
> **DUNGEON MASTER LYLE:** Now. Every dungeon ends with a boss. I'm the boss. EN GARDE!

> **BATTLE:** Dungeon Master Lyle (Early: Rivetle Lv 26, Pilodyne Lv 27, Wanderko Lv 28 / Mid: Rivetle Lv 42, Wanderko Lv 42, Frameheart Lv 43, Bladesong Lv 44 / Late: Armorantle Lv 55, Bladesong Lv 55, Craftitan Lv 56, Keeperko Lv 57)
> **DUNGEON MASTER LYLE (if you win):** The first person to finish my dungeon! I'm going to cry into my helmet!
> **DUNGEON MASTER LYLE (if you lose):** The boss wins! But look, there's a checkpoint right outside. Fair!
> **DUNGEON MASTER LYLE:** The Boss Key Seal. Light up dark places now.
> **DUNGEON MASTER LYLE:** And the Boss Key. It opens the bottom of the Lag Temple. Ancient place. Not mine.
> **DUNGEON MASTER LYLE:** Whoever built it was MEAN. Even meaner than me. Before today.
> **DUNGEON MASTER LYLE:** Clear it and bring a Bladesong. The temple remembers swords.

**Result:** gets the **Boss Key Seal** (Light), 2,500 coins and the Boss Key. Sets `RES_SEAL_4`; `SEALS` +1. Opens the Lag Temple's lowest floor (RES-E03) and the Debug Room (RES-M07). With all 4 Seals, the Sovereign Crest quests open.

---

## Sovereign lore and Trials

### The legend (Granny Joy, Joystick Palace, any time after `RES_M05`)
> **GRANNY JOY:** Sit down, dear. Popcorn? This is the story of the first game ever played here.
> **GRANNY JOY:** In the beginning, the Reach had one rule: one life. Fall once and you were done.
> **GRANNY JOY:** Folks got scared. Nobody jumped, nobody explored. The world stood still.
> **GRANNY JOY:** So a bird made of green light flew down. Respawnix, the Extra Life.
> **GRANNY JOY:** Wherever it dropped a heart, people could try again. And they got brave.
> **GRANNY JOY:** But then nothing mattered. Fall? Who cares. Lose? Who cares. People got bored.
> **GRANNY JOY:** So up from the broken places came Nullcrash, the Fatal Error.
> **GRANNY JOY:** Wherever it touched, a mistake cost something. And winning felt good again.
> **GRANNY JOY:** They fought for ages. Then they made a deal and put it in a crystal.
> **GRANNY JOY:** The Continue Taleshard. "Try again, but try for real." That's our heart, dear.
> **GRANNY JOY:** If you want to meet them properly, you'll need their Crests.
> **GRANNY JOY:** The Extra Life Crest is made of three hidden 1-Up Hearts. The Error Crest... is in the broken part.

### RES-T1: "Three Lives" (Respawnix, the Extra Life)
**Type:** Sovereign
**Where:** Continue Spire summit   **Trigger:** Bring the Extra Life Crest to the pedestal   **Needs:** `RES_SEAL_1` to `RES_SEAL_4`, `RES_SHARD`, `RES_CREST_R`
**Reward:** Pact with Respawnix (joins at Lv 60). Sets `RES_PACT_R`, `PACTS` +1.

**Finding the Extra Life Crest:** three 1-Up Hearts hide in the Realm. Each sits on top of something you can only reach with a travel move:
1. On top of the tallest mushroom in Sporewood (Climb).
2. At the end of a Glide off the Turbo Loop ramp (Glide).
3. In a dark side-room of the Deep Mine (Light).

> *(When the third heart is collected, the three hearts spin together and become a green medallion.)*
> **TIPS:** TIP: The Extra Life Crest! TIP: It's warm. TIP: Like a fresh save.

> *(Continue Spire. The player places the Crest. The pixel phoenix bursts out of the Taleshard light.)*
> **RESPAWNIX:** *(chiptune trill; three hearts float above it: ♥ ♥ ♥)*
> **TIPS:** TIP: It has three lives. TIP: It wants you to take all three. In a row.
> **TIPS:** TIP: If you heal or switch out between rounds, it gets a heart back. No breaks!
> **BATTLE (Trial):** Respawnix (Lv 60), three rounds. Each time it faints, it respawns at full HP and loses one heart. The player's team does NOT heal between rounds.
> *(Round 2: Respawnix's feathers turn gold. Round 3: it trails rainbow sparks and moves first.)*
> **TIPS (if you win):** TIP: All three lives! TIP: It's bowing! Phoenixes can bow!
> *(Respawnix lands. One heart floats to the Lorebook and becomes a page.)*
> **TIPS (if you lose):** TIP: It's okay. TIP: That's literally its whole thing. Try again.

**Result:** Pact with **Respawnix** (Blaze/Pixel, Lv 60). Sets `RES_PACT_R`. Its New Game+ Form appears in battle when Nullcrash is also in the party.

### RES-T2: "Fatal Error" (Nullcrash, the Fatal Error)
**Type:** Sovereign
**Where:** The Debug Room (after RES-M07, it's quiet and glitchy)   **Trigger:** Bring the Error Crest to the center of the room   **Needs:** `RES_SEAL_1` to `RES_SEAL_4`, `RES_SHARD`, `RES_CREST_N`
**Reward:** Pact with Nullcrash (joins at Lv 60). Sets `RES_PACT_N`, `PACTS` +1.

**Finding the Error Crest:** in the Glitch Fields, a sign reads "DO NOT DO THE GLITCH." The player does the glitch: walk up 3, left 1, and talk to the sign while facing away from it.
> *(The screen tears. The player falls through the floor into a checkerboard space. A cracked medallion sits there.)*
> **TIPS:** TIP: You did the glitch. TIP: The sign said not to. TIP: I'm so proud of you.
> **TIPS:** TIP: The Error Crest. It's... buzzing. Don't lick it.

> *(The Debug Room. The player places the Error Crest. The floor turns blue. The checkerboard kraken rises.)*
> **NULLCRASH:** *(static; floating text appears: "AN ERROR HAS OCCURRED. PLAY ANYWAY? Y/N")*
> **{PLAYER} chooses:**
> - Y → *(The battle starts.)*
> - N → **TIPS:** "TIP: It heard 'Y.' TIP: Errors don't listen." *(The battle starts.)*
> **TIPS:** TIP: The screen will glitch. Your menu will shuffle. Read every button before you press it!
> **BATTLE (Trial):** Nullcrash (Lv 60). Every turn, the battle menu buttons swap places and move names scramble for one turn. The screen tears and flickers. Win before 20 turns.
> **TIPS (during battle):** TIP: "Fight" is where "Bag" was! TIP: Deep breaths!
> **TIPS (if you win):** TIP: You beat the error! TIP: The error is... smiling? Errors can smile?
> *(Nullcrash's tentacles stop flickering. One squiggle of code writes itself into the Lorebook.)*
> **TIPS (if you lose):** TIP: Error 404: win not found. TIP: Try again. It's fair. It's FAIR this time.

**Result:** Pact with **Nullcrash** (Pixel/Shadow, Lv 60). Sets `RES_PACT_N`. Its Blue Screen Form appears in battle when Respawnix is also in the party.

---
## Paragon Egg quest

### RES-P: "The Unfinished Boss"
**Type:** Paragon
**Where:** Checkpoint Keep (Retro Rhoda's workshop), Deep Mine, Joystick Palace, Turbo Loop   **Trigger:** Talk to Retro Rhoda   **Needs:** `RES_SEAL_2`
**Reward:** **Bitling Paragon Egg** (hatches after 5,000 steps). Later: **Render Core**. Sets `RES_EGG`.

> *(A cluttered workshop of old cartridges and graph-paper drawings of dragons.)*
> **RETRO RHODA:** Oh! A visitor! Mind the floppy disks, they bite. Not really. Maybe.
> **RETRO RHODA:** I'm Rhoda. Forty years ago, I designed a game. Great hero, great levels.
> **RETRO RHODA:** But I never finished the final boss. A dragon. I couldn't make it good enough.
> **RETRO RHODA:** So I hid its three pieces around the Reach, and I quit. Always regretted it.
> **RETRO RHODA:** Find them for me? The Sprite Chip, the Sound Chip and the Heart Chip.
> **TIPS:** TIP: A collect-three-things quest! TIP: My favorite genre!

> *(Sprite Chip: Deep Mine, bottom floor, inside a block only a pickaxe can break. Needs Climb.)*
> *(Sound Chip: Joystick Palace. Beat the dusty old cabinet in the corner, a Rhythm round, at any score.)*
> **DUSTY CABINET:** INSERT COIN. ...WOW. NOBODY HAS PLAYED ME IN TWENTY YEARS. THANK YOU.
> *(Heart Chip: Turbo Loop. Take the hidden shortcut behind the third loop, using Cut, then Glide.)*
> **SPEEDRUNNER ZIP:** *(if Zip sees you)* You found my secret shortcut! I only show that to friends! So... hi, friend.

> *(Back at the workshop. Rhoda slots the three chips into a cartridge. It glows. It hums. It cracks open.)*
> *(Inside is an egg covered in big, chunky pixels. Only four colors.)*
> **RETRO RHODA:** Oh my. It's not a cartridge anymore. It's an egg.
> **RETRO RHODA:** I think the boss didn't want to be finished by me. It wanted to grow.
> **RETRO RHODA:** Every great boss gets better graphics in the sequel. Take it. Raise it.
> **RETRO RHODA:** And come back if it ever turns into triangles. I'll have something for it.
> **TIPS:** TIP: A Paragon Egg! TIP: Only one per save file! TIP: Do NOT drop it!

**Part 2 (with a Polydrake in the party):**
> **RETRO RHODA:** TRIANGLES! Look at those facets! You're doing so well, little boss.
> **RETRO RHODA:** Here. The Render Core. I built it the year I quit. Never had anyone to give it to.
> **RETRO RHODA:** Use it, and it'll shine like real light. Then keep leveling. It'll finish itself.
> **RETRO RHODA:** Thank you. You finished my game. Well. You're finishing it. Same thing.

**Result:** gets the **Bitling Paragon Egg** (5,000 steps to hatch). Sets `RES_EGG`. Part 2 gives the **Render Core** (Polydrake → Raytrake).

---

## Side quests

### RES-S01: "Grow Up!" (Grow Shroom)
**Type:** Side (power-up 1 of 4)
**Where:** Sporewood   **Trigger:** Talk to Capper Lou by the big ? block   **Needs:** `RES_TWIST`
**Reward:** **Grow Shroom**, 300 coins.

> **CAPPER LOU:** See that ? block? Something's in it. I can't reach it. I'm short.
> **CAPPER LOU:** I've been short my whole life. Shroomies are supposed to grow. I didn't.
> **CAPPER LOU:** You gotta hit it from below. Jump! Do you jump? Pathfinders jump, right?
> *(A small puzzle: push three bounce caps into a line under the block, then hop up and hit it. BONK!)*
> *(A red-and-white mushroom pops out and slides along the ground. The player chases it down.)*
> **CAPPER LOU:** A Grow Shroom! Ha! Keep it. I'm happy being short. Short people see the bugs.
> **CAPPER LOU:** Give it to a Shroomy that's Lv 15 or up. It'll shoot right up. Doot doot doot!
> **CAPPER LOU:** There are three more power-ups out there. A hot one, a shiny one and a leafy one.

**Result:** gets a **Grow Shroom** (Shroomy → Jumpcap, Lv 15+) and 300 coins. Sporewood's ? block refills every Monday with a spare.

### RES-S02: "Hot Stuff" (Flame Bloom)
**Type:** Side (power-up 2 of 4)
**Where:** Sporewood's Ember Castle (a tiny castle with spinning fire bars)   **Trigger:** Talk to Chef Sizzle in Sporeburg   **Needs:** `RES_SEAL_1`
**Reward:** **Flame Bloom**, 1 Fine Ink.

> **CHEF SIZZLE:** My oven's gone cold. Cold oven, cold soup, sad Sporeburg.
> **CHEF SIZZLE:** Only a Flame Bloom can light it. It grows in Ember Castle. Past the fire bars.
> **CHEF SIZZLE:** The bars spin. Time your steps. Don't touch 'em. They tickle. A LOT.
> *(Dodge three rings of spinning fire bars. If touched, the player goes back to the last flag. No damage, just giggles.)*
> *(At the end, on a little pedestal: a flower with a smiling flame on top.)*
> **CHEF SIZZLE:** You got it! Let me just... *(he waves it at the oven. FWOOMP.)* Perfect!
> **CHEF SIZZLE:** It only needed a spark. Keep the flower. A Jumpcap at Lv 30 will love it.
> **CHEF SIZZLE:** Soup's on! Free soup forever. Okay, once a day. But forever.

**Result:** gets a **Flame Bloom** (Jumpcap → Flarecap, Lv 30+) and 1 Fine Ink. Chef Sizzle's soup heals the party once a day.

### RES-S03: "Starstruck" (Invinci-Star)
**Type:** Side (power-up 3 of 4)
**Where:** Level 1-1 Plains, then all over the Realm   **Trigger:** At night, a star bounces past Spawn Point   **Needs:** `RES_SEAL_2`
**Reward:** **Invinci-Star**, 1,000 coins.

> *(A star with eyes bounces across the plains, leaving a rainbow trail. Music plays: a fast, happy tune.)*
> **TIPS:** TIP: An Invinci-Star! TIP: It never stops bouncing. TIP: Chase it!
> *(The star bounces to four places, one at a time: the Turbo Loop finish line, the top of Bex's castle, a Coin-Op City rooftop, Checkpoint Keep's flagpole.)*
> *(At each one, a local yells a hint.)*
> **ANNOUNCER VOX:** IT WENT TOWARD BLOCKTON! AT SPEED! I RESPECT IT!
> **BUILDER BEX:** It bounced off my castle! Rude! It's heading for the neon!
> **ARCADE KING PIX:** It's on my roof! It's... dancing? Go get it, it's going to the Keep!
> **DUNGEON MASTER LYLE:** Stop it! It's touching the flagpole! It's getting free checkpoints!
> *(At the flagpole, it finally stops, tired, and floats into the player's hands.)*
> **TIPS:** TIP: Got it! TIP: Its music is stuck in my head forever now. Thanks.

**Result:** gets an **Invinci-Star** (Flarecap → Starcap, Lv 42+) and 1,000 coins. If lost, a new star bounces past Spawn Point every full moon.

### RES-S04: "Leaf It to Me" (Hero Leaf)
**Type:** Side (power-up 4 of 4)
**Where:** Cloud Level, above Checkpoint Keep (reached with Glide)   **Trigger:** Talk to Old Tanuki-Tail Tam at the Keep's tallest tower   **Needs:** `RES_SEAL_3`
**Reward:** **Hero Leaf**, 1 Gilded Ink.

> **TAM:** I used to fly up there. With a leaf! Tail spinning! Whee!
> **TAM:** I'm too old now. My knees go "creak" and my tail goes "nope."
> **TAM:** There's one leaf left on the Cloud Tree. Bring it down. Let an old flier see it once more.
> *(Glide from the tower to a row of fluffy clouds that are also platforms. Some clouds have faces. They giggle when stepped on.)*
> *(Avoid three grumpy storm clouds. They don't hurt; they just say "Hmph!" and push you back.)*
> *(At the top: a small tree with one golden leaf.)*
> **TAM:** There it is. Oh, look at it. That leaf made me a hero once.
> **TAM:** You keep it. You've got a Starcap someday, I bet. Lv 55, give it this.
> **TAM:** It'll grow a tail and a cape and a crown. Best day of its life.

**Result:** gets a **Hero Leaf** (Starcap → Legendcap, Lv 55+) and 1 Gilded Ink.

### RES-S05: "Fetch Quest Fred"
**Type:** Side
**Where:** Spawn Point   **Trigger:** Talk to Fred by the well   **Needs:** none
**Reward:** 15 Gold Rings, 1 Pixel Ink, the title "Errand Hero."

> **FRED:** I need five Blinky Bolts. I need five Blinky Bolts. I need five Blinky Bolts.
> **TIPS:** TIP: He'll say that until you bring them. TIP: That's the law here.
> *(Blinky Bolts drop from wild Rollpip and Quadlet on Level 1-1 Plains, about 1 in 3 battles.)*
> **FRED (with 1 to 4 bolts):** I need five Blinky Bolts. You have some. Still need five. Five's the number.
> **FRED (with 5 bolts):** I need five Bl... OH! You brought them! I can say a new line!
> **FRED:** Thank you! I've been saying that line for eleven years.
> **FRED:** What do I need them for? ...I don't remember. It's been eleven years.
> **FRED:** Here, have some rings. I'm going to go stand by a different well. A new well! Freedom!
> *(Later, at the other well:)*
> **FRED:** Hello! I don't need anything! Isn't that WONDERFUL?

**Result:** gets 15 Gold Rings (counts toward RES-E01), 1 Pixel Ink and the trainer card title "Errand Hero."

### RES-S06: "The Escort Mission"
**Type:** Side
**Where:** Turbo Loop to Blockton   **Trigger:** Talk to Grandpa Dawdle at Turbo Loop's gate   **Needs:** `RES_SEAL_1`
**Reward:** 1 treasure chest (counts toward RES-E02) with 2 Pixel Ink and 500 coins inside.

> **GRANDPA DAWDLE:** Young one! Walk me to Blockton? My granddaughter's there. I walk... slowly.
> **TIPS:** TIP: Oh no. TIP: It's an escort mission. TIP: Brace yourself.
> **GRANDPA DAWDLE:** I'll follow right behind you. Don't go too fast. Don't go too slow.
> *(Grandpa Dawdle walks at half speed. If the player gets too far ahead, he sits down.)*
> **GRANDPA DAWDLE:** I'll just rest here. Hm. Nice bench. Is this a bench? It's a rock. Nice rock.
> *(Wild Echoes appear and battle the player, never Dawdle.)*
> **GRANDPA DAWDLE:** Ooh, a battle! Go get 'em! I'll cheer. Hip hip... I'm tired. Hooray.
> *(At the bridge, Dawdle stops.)*
> **GRANDPA DAWDLE:** I don't like bridges. Can you hold my hand? There. Better.
> *(Arriving in Blockton. Bex runs out.)*
> **BUILDER BEX:** GRANDPA! You walked all the way?!
> **GRANDPA DAWDLE:** This kind Pathfinder walked me. Very patiently. Mostly.
> **GRANDPA DAWDLE:** Here. My old adventuring chest. I don't need what's in it. I need my granddaughter.
> **TIPS:** TIP: Okay, that was a nice one. TIP: I take back the "brace yourself."

**Result:** opens a treasure chest (counts toward RES-E02) with 2 Pixel Ink and 500 coins. (If done before RES-C2, Bex says, "You're the one who brought Grandpa! You get a discount on losing to me.")

### RES-S07: "No Clip Nell"
**Type:** Side
**Where:** Coin-Op City alley   **Trigger:** Find a girl stuck halfway inside a wall   **Needs:** `RES_M05`
**Reward:** 1 Gilded Ink, 10 Gold Rings, Stuck Chest Key (opens the "stuck chest" in the same alley).

> **NO CLIP NELL:** Hi! Don't mind me! I'm in a wall!
> **NO CLIP NELL:** I walked into the corner at a weird angle and... schwoop. Wall.
> **NO CLIP NELL:** Ever since the Redactors came, the walls have been soft. Glitchy.
> **TIPS:** TIP: Classic clipping. TIP: We need to un-clip her. Gently.
> *(Puzzle: push a cabinet so it bumps the wall at the "same weird angle." The wall glitches. Nell pops out.)*
> **NO CLIP NELL:** FREE! Oh, it's so roomy out here! Everything's so un-wall!
> **NO CLIP NELL:** While I was in there, I saw stuff. Rings. And a key. Inside the wall. Here.
> **NO CLIP NELL:** If you need anything un-clipped, call me. I'm a wall expert now.

**Result:** gets 1 Gilded Ink, 10 Gold Rings (counts toward RES-E01) and a key that opens the stuck chest in the alley (counts toward RES-E02; holds a Fine Ink).

### RES-S08: "Achievement Unlocked"
**Type:** Side
**Where:** Spawn Point, Achievement Hall   **Trigger:** Talk to Trophy Tess   **Needs:** none
**Reward:** a new Pixel Ink every 3 achievements; at 12, the **Gold Controller** (decoration) and 3,000 coins.

> **TROPHY TESS:** DING! Achievement unlocked: "Talked to Tess." Ha! You've got one!
> **TROPHY TESS:** I give out achievements. For everything. Big things. Tiny things. Silly things.
> **TROPHY TESS:** Come back when you've done more stuff. I'll know. I always know.
> *(Achievements list, checked each visit:)*
> *"Talked to Tess" · "Saved at 5 different crystals" · "Caught a Pixel Echo in High Score" · "Lost a race to a wall-cheater" · "Ate Chef Sizzle's soup" · "Freed Fred" · "Walked Grandpa Dawdle" · "Un-clipped Nell" · "Beat a Chapter Master" · "Did the forbidden glitch" · "Said 'potato' to Moss" · "Recovered the Continue Taleshard"*
> **TROPHY TESS (at 12):** DING DING DING! Achievement: "Got All The Achievements"! That's the best one!
> **TROPHY TESS:** Here's the Gold Controller. Put it in your room. It doesn't do anything. That's the point.

**Result:** Pixel Ink every 3 achievements. At all 12: the Gold Controller and 3,000 coins.

---
## Evolution quests

### RES-E01: "Ring Counter" (50 Gold Rings, for Boostgolin)
**Type:** Evolution
**Where:** Spawn Point (Ring Counter Rory's stand), rings all over the Realm   **Trigger:** Pick up any Gold Ring   **Needs:** none
**Reward:** **Ring Pouch** (holds Gold Rings so an Echo can carry them). At 50: 1,000 coins. At 100: a Rollpip-shaped trophy.

> **RING COUNTER RORY:** Rings! You've got rings! I can HEAR them. Ching ching!
> **RING COUNTER RORY:** I count rings. It's my whole thing. You have {RES_RINGS}. Lovely number.
> **RING COUNTER RORY:** Take this Ring Pouch. Let an Echo hold your rings. Speedy ones love 'em.
> **RING COUNTER RORY:** A Boostgolin holding fifty? It turns GOLD! Glowing! Zwoom!
> **RING COUNTER RORY (under 50):** {RES_RINGS} rings! Keep going! Rings are everywhere! Look up!
> **RING COUNTER RORY (50+):** FIFTY! Oh, it's beautiful. Here's a thousand coins. Don't spend the rings!
> **RING COUNTER RORY (100+):** A HUNDRED! In the old days, a hundred rings gave you an extra life! Now it gives you this trophy!

**Where to find Gold Rings (110 in all; 50 needed):**
| Place | Rings |
|---|---|
| RES-M02 reward (Hana) | 10 |
| RES-M04 reward (Turbo Loop) | 10 |
| RES-S05 (Fred) | 15 |
| RES-S07 (Nell) | 10 |
| Level 1-1 Plains, floating rows and ? blocks | 20 |
| Sporewood bounce-cap tops | 10 |
| Turbo Loop outfield loops (Glide) | 15 |
| Glitch Fields, floating in the void | 10 |
| Coin-Op City rooftops (Glide) | 10 |

Loose rings on routes come back once a week.

**Result:** gets the Ring Pouch. A **Boostgolin** that levels up holding 50 Gold Rings Ascends into **Hyperolin**. (The rings stay in the pouch.)

### RES-E02: "Open Sesame" (20 treasure chests, for Wanderko)
**Type:** Evolution
**Where:** Checkpoint Keep (Lockett's key shop)   **Trigger:** Open any treasure chest in Respawn Reach   **Needs:** none
**Reward:** At 20: 1,500 coins and a **Wanderer's Map** (shows unopened chests). At all 24: a Gilded Ink.

> **LOCKETT:** *(rattling a giant key ring)* Ah. A chest-opener. I can tell by the way you walk.
> **LOCKETT:** I count every chest opened in the Reach. You've done {RES_CHESTS}.
> **LOCKETT:** There's a little gecko, Wanderko. Loves adventure. Hates closed lids.
> **LOCKETT:** Open twenty with one in your party, and it'll take up the sword for good.
> **LOCKETT (20+):** Twenty! Da-da-da-DAAA! That's the sound chests make. In my heart.

**Chest locations (24):** Spawn Point (2: inn attic, behind the square cow); Level 1-1 Plains (3: on top of pipes); Sporewood (3); Sporeburg (1: Elder Truffle's cellar); Turbo Loop (2: pit garage, secret shortcut); RES-S06 Grandpa Dawdle's chest (1); Blockton (2); Deep Mine (3: one per floor); Coin-Op City (2: RES-S07 stuck chest, prize counter); Checkpoint Keep (2: Lyle's fixed dungeon, Lockett's shop); Lag Temple (2); Glitch Fields (1: upside-down tree).

**Result:** a Wanderko that levels up after 20 chests opened (with it in the party) Ascends into **Bladesong**. Sets `RES_CHESTS` (count).

### RES-E03: "The Lag Temple"
**Type:** Evolution (dungeon)
**Where:** The Lag Temple, behind Checkpoint Keep   **Trigger:** Enter the temple   **Needs:** `RES_SEAL_2` for floors 1 and 2; `RES_SEAL_4` (Light and the Boss Key) for floor 3
**Reward:** **Ancient Blade**, 2 treasure chests (counted in RES-E02), 3,000 coins. Sets `RES_LAG_CLEAR`.

> *(A stone temple. Everything moves a little late. Torches flicker... then flicker again a second later.)*
> **TIPS:** TIP: Welcome to the Lag Temple. TIP: Every... thing... here... is... delayed.
> **TIPS:** TIP: Even... me. TIP: This... is... humiliating.

**Floor 1, Stutter Hall:** the player's steps register half a second late. Statues move only when the player stops. Freeze-tag puzzle: reach the far door without a statue catching you moving.
> **STONE STATUE:** ...I... saw... you... move. *(It slides the player back to the start, gently.)*

**Floor 2, Rubber-Band Bridge:** the bridge snaps the player back three tiles every few seconds. Time the dash between snaps (Cut lets you slash the rubber ropes to stop them).
> **TEMPLE TRAINER (Knight Dex):** I've... been... here... for... a... while. Battle?
> **BATTLE:** Knight Dex (Wanderko Early Lv 22 / Mid Lv 38 / Late Lv 50, Rivetle Early Lv 22 / Mid Lv 38 / Late Lv 50)
> **KNIGHT DEX (if you win):** Good... game... I'll... feel... that... later.

**Floor 3, Frame-Drop Falls (needs Light):** the room is dark and only lit in flashes. Light shows the path between flashes.
> *(At the bottom, a giant stone knight sits on a throne, frozen mid-yawn. A loading wheel spins over its head.)*
> **SIR BUFFERING:** Please... wait... Loading... boss... battle...
> **SIR BUFFERING:** ...Ah. There we are. I am Sir Buffering, keeper of the Ancient Blade.
> **SIR BUFFERING:** Many have come. A young man in a headset came two hundred times.
> **SIR BUFFERING:** He never saw that the lag was the lesson. Go slow. Watch. Then strike.
> **BATTLE:** Sir Buffering (Early: Bladesong Lv 30, Cubolem Lv 31, Stackit Lv 31 / Mid: Bladesong Lv 44, Cubolem Lv 45, Lineclear Lv 45 / Late: Keeperko Lv 56, Craftitan Lv 56, Combotron Lv 56)
> *(Special rule: Sir Buffering's Echoes always move one turn late: they use the move they chose LAST turn. TIPS shows it.)*
> **SIR BUFFERING (if you win):** Well... played. Patient. Sharp. Take the blade.
> **SIR BUFFERING (if you lose):** Please... wait... Retry... loading. *(Checkpoint at the top of Floor 3.)*

> *(The Ancient Blade rises from the throne, glowing gold. If a Bladesong is in the party, it glows too.)*
> **SIR BUFFERING:** The temple remembers every sword that clears it. Your Bladesong is ready to Ascend.
> **SIR BUFFERING:** And the Ancient Blade waits for a Keeperko, Lv 50 or more. Then legends ride.
> **SIR BUFFERING (if `RES_UNDO_2`):** If the young man in the headset comes back... tell him I'll wait.
> **SIR BUFFERING (if `RES_UNDO_2`):** Try two hundred and one is still a try.

**Result:** gets the **Ancient Blade** (Keeperko → Courageko, Lv 50+), 3,000 coins and 2 chests. Sets `RES_LAG_CLEAR`. **Bladesong** in the party when the temple is cleared Ascends into **Keeperko** at its next level-up. (A Bladesong caught or raised later Ascends by levelling up inside the Lag Temple once `RES_LAG_CLEAR` is set.)

### RES-E04: "One Full Stack" (Deep Mine and 64 Ore Blocks)
**Type:** Evolution
**Where:** Blockton and the Deep Mine   **Trigger:** Talk to Miner Moxie at the mine entrance   **Needs:** `RES_SEAL_1`
**Reward:** **Ore Satchel** (holds Ore Blocks for an Echo), 1 Gilded Ink at 64.

> **MINER MOXIE:** Down the mine, are ya? Grab a pick. Mind the decorative lava.
> **MINER MOXIE:** That lava's all show. Touch it and it goes "nope" and puts you back on the ladder.
> **MINER MOXIE:** Two things about this mine. One: a Blockbuddy that levels up down here grows strong.
> **MINER MOXIE:** It turns into a Cubolem. Big iron fella. Always holding a flower. Sweetheart.
> **MINER MOXIE:** Two: Cubolems love ore. Give one a full stack, sixty-four blocks, and watch.
> **MINER MOXIE:** Here, an Ore Satchel. It holds your stack. Mine away!
> *(Ore Blocks glow in the Deep Mine walls: 1 per block mined, about 30 per floor, regrowing daily. Bex gives 8 in RES-C2.)*
> **MINER MOXIE (under 64):** {RES_ORE}? Not a full stack yet. Sixty-four's the magic number. Don't ask why.
> **MINER MOXIE (64+):** A full stack! Clink! Here's some Gilded Ink. Go make a titan.

**Result:** gets the Ore Satchel. Any **Blockbuddy** that levels up inside the Deep Mine Ascends into **Cubolem**. A Cubolem that levels up holding 64 Ore Blocks Ascends into **Craftitan**.

### RES-E05: "Power Up the Maze" (Power Pellet)
**Type:** Evolution (arcade quest)
**Where:** The Pellet Maze, under Coin-Op City   **Trigger:** Talk to Granny Joy after RES-M05   **Needs:** `RES_M05`
**Reward:** **Power Pellet**, 1,000 coins.

> **GRANNY JOY:** Those Redactors left the Pellet Maze in a state. Ghosts everywhere.
> **GRANNY JOY:** Eat every pellet down there, dear, and the big one appears in the middle.
> **GRANNY JOY:** The Power Pellet. Glows blue. Makes a Pelletron brave enough to chase ghosts.
> *(Minigame: walk the maze and pick up all 120 dots. Four friendly Mazemaw "ghosts" chase the player. If caught, the player goes back to the start of the row, not the whole maze.)*
> **TIPS:** TIP: Use the side tunnels! TIP: Go in one side, come out the other!
> *(When all dots are gone, a big glowing blue pellet appears in the center.)*
> **MAZEMAW (wild, friendly):** *(waka waka, but sad, because it's the ghost this time)*
> **GRANNY JOY:** You've got the Power Pellet! The cabinets are cheering! Listen!

**Result:** gets the **Power Pellet** (Pelletron → Ghostgobbler). The maze can be replayed for coins.

### RES-E06: "Stack Attack" (10,000 points)
**Type:** Evolution (arcade minigame)
**Where:** Joystick Palace, ground floor   **Trigger:** Play the Stack Attack cabinet   **Needs:** `RES_M05`
**Reward:** At 10,000: a **Line Trophy** and 2,000 coins.

> **STACK ATTACK CABINET:** STACK ATTACK! DROP THE BLOCKS! CLEAR THE LINES! SCORE TO WIN!
> *(Falling-block puzzle. 100 points per line, 800 for four at once, speed rises every 10 lines.)*
> **TIPS:** TIP: Leave a gap on the side. TIP: Wait for the long piece. TIP: Then BOOM.
> **TOP SCORES:** 1. LXA 999,999 · 2. PIX 412,000 (after RES-C3) · 3. UND 9,998 *(He never got 10,000.)*
> **ARCADE KING PIX (if nearby):** Bring a Stackit! They watch. They learn. Then they evolve. It's beautiful.
> **STACK ATTACK CABINET (10,000+):** NEW RECORD FOR YOU! ...STILL NOT LXA. NOBODY IS LXA.

**Result:** a **Stackit** in the party when the player scores 10,000 or more Ascends into **Lineclear** right after the round. Gets the Line Trophy and 2,000 coins the first time.

### RES-E07: "Feed the Chompip" (100 berries)
**Type:** Evolution
**Where:** Bales Berry Farm, Spawn Point   **Trigger:** Talk to Farmer Bales with a Chompip in the party   **Needs:** none
**Reward:** **Berry Basket** (feeding tool), 30 Pixel Berries.

> **FARMER BALES:** Ha! A Chompip! Look at that mouth. Hungry little fella, ain't he?
> **FARMER BALES:** I grow Pixel Berries. Square ones. Don't ask me how. They just grow square.
> **FARMER BALES:** Feed that Chompip a hundred and it'll grow into a Mazemaw. Ghost buddy and all.
> **FARMER BALES:** Here's a basket and thirty to start. Bush out back regrows ten a day. Help yourself.
> **FARMER BALES:** The Ink Shops sell 'em too. Ten for 100 coins. Highway robbery. I love it.
> *(Feed from the Berry Basket in the party menu. A counter shows {RES_BERRIES} / 100.)*
> **FARMER BALES (50+):** Halfway! Look at that belly! He's practically a beach ball!
> **FARMER BALES (100):** WAKA WAKA! That's the hundredth! Stand back!

**Result:** gets the Berry Basket and 30 Pixel Berries. A **Chompip** fed 100 Pixel Berries Ascends into **Mazemaw**. Pixel Berries sold at every Respawn Reach Ink Shop (10 for 100 coins).

### Other Respawn Reach Ascension hints (NPCs)
> **NIGHT OWL NOAH (Coin-Op City, at night):** Mazemaws get weird at night. Level one past 30 after dark. You'll see.
> **SPEEDRUNNER ZIP (after RES-C1):** Rollpips love to walk. 3,000 steps in front and it'll start sprinting.
> **TRADER TRIXIE (Coin-Op City prize counter):** Lineclear wants a tech upgrade. Trade it! No friend? The Rift Gate trader back home will swap with you.

---
## RES-N: NPC lines

Lines marked *(after X)* replace the normal line once that flag is set.

### Spawn Point
> **INNKEEPER HARTLEY (Save Point Inn):** Rest up! Your progress has been saved! *(before RES-M07: "...Not really. Sorry. Just the healing.")*
> **INK SHOP CLERK BYTE:** Pixel Ink, Plain Ink, Pixel Berries! Buy three, get a "thank you"!
> **INK SHOP CLERK BYTE:** Thank you! Come again! Thank you! Come again! *(It's the only other line.)*
> **KID (DEV):** I want to make games when I grow up. Fair ones. With checkpoints. *(after RES-M07: "I took my big risk! I jumped off the shed! I respawned on the porch!")*
> **HI-SCORE HANA:** Have you beaten my score yet? Any score? I'm not picky.
> **SQUARE COW:** Moo. *(It's a square.)* Moo.
> **GOSSIP GLADYS:** Did you hear? The Arcade King hasn't played a game in a MONTH. Scandal!
> **OLD MAN PIXELTON:** In my day, we had four colors. FOUR. And we were grateful.
> **TIP-GIVER (sign by the well):** Hint: Pixel moves are weak against Divine Echoes. Don't bring a game to a god fight.
> **FARMER BALES:** Square berries! Square cows! Round farmer! Ha!
> **TIPS (if `RES_TIPS_MUTED`):** ... *(TIPS holds up a tiny sign: "I'M NOT TALKING TO YOU." Then: "TIP: Okay I am.")*

### Level 1-1 Plains (route trainers)
> **YOUNGSTER JUMP-JAY:** I jumped on twelve blocks today! Battle me! I'll jump on you! Not really!
> **BATTLE:** Youngster Jump-Jay (Shroomy Early Lv 6 / Mid Lv 24 / Late Lv 40, Rollpip same levels)
> **JUMP-JAY (defeat):** I got jumped! Respectfully!
> **PIPE PLUMBER PAM:** Don't go in the pipes. I go in the pipes. It's my job. Battle!
> **BATTLE:** Plumber Pam (Quadlet Early Lv 8, or Stackit Mid Lv 25 / Late Lv 41; Chompip Early Lv 8 / Mid Lv 25 / Late Lv 41)
> **PAM (defeat):** Drained! Like a sink!

### Sporeburg and Sporewood
> **ELDER TRUFFLE:** Save often, sprout. Save before you're brave. Then be brave.
> **VILLAGER (MOSS):** Potato! *(after RES-M03, forever)*
> **CHEF SIZZLE:** Soup? Soup. *(after RES-S02: "Hot soup! Heals the whole party! Once a day!")*
> **CAPPER LOU:** Short and proud! Short and proud!
> **SPORE KIDS (TWINS CAP and CAPPY):** We're twins! / We're NOT the same! I have one more spot!
> **INK SHOP CLERK FUNGUS:** Ink? Ink! Mushroom-scented, no extra charge.
> **SHROOMY FAN (only if `{STARTER}` is a Shroomy-line Echo):** It's a Shroomy! From Sporeburg! It came HOME! Hi, {STARTER}!
> **SPOREWOOD TRAINER (Bug Catcher Lacy):** The bounce caps throw me everywhere. Battle?
> **BATTLE:** Lacy (Questlet Early Lv 11, or Wanderko Mid Lv 28 / Late Lv 43; Chompip Early Lv 12 / Mid Lv 28 / Late Lv 43)
> **LACY (defeat):** Boing. I lost. Boing.

### Turbo Loop
> **ANNOUNCER VOX:** WELCOME TO TURBO LOOP! I'M VOX! I'M ALWAYS LIKE THIS! EVEN AT HOME!
> **TEDDY:** I have a sign for EVERYONE now. Want one? It says "YOU'RE #1." Glitter's extra.
> **PIT MECHANIC GEARS:** Tires, tune-ups, tissue. Racing makes people cry. Happy tears, mostly.
> **RACER RHEA:** I've come second forty times! Forty! Second is my best place! *(She's thrilled.)*
> **BATTLE:** Racer Rhea (Rollpip Early Lv 13, Dashadillo Early Lv 14 / Mid: Dashadillo Lv 28, Spindash Lv 30 / Late: Spindash Lv 45, Boostgolin Lv 46)
> **RHEA (defeat):** Second again! Wooo! Consistency!
> **GOSSIP GUS:** Zip's got a brother? I never saw him. Then again, I never saw Zip. Too fast.
> **INK SHOP CLERK REVV:** Ink's on aisle... gone, I zoomed. Here, take it.

### Blockton and the Deep Mine
> **BUILDER BEX:** Next block. Then the next. *(Her castle grows a tower for each Seal you have.)*
> **GRANDPA DAWDLE (after RES-S06):** I walked here, you know. With help. Slowly. Best walk of my life.
> **MINER MOXIE:** Decorative lava! Decorative! Stop asking!
> **BLOCK KID STEVIE:** I built a house out of dirt. Mom says it's "rustic."
> **ARCHITECT ARLO:** In Blockton, round things are illegal. Not really. But I glare at them.
> **INK SHOP CLERK GRAVEL:** One cube of Ink, please! Ha, I'm joking. Ink comes in bottles.
> **MINE TRAINER (Hiker Cobble):** I came down for ore. I stayed for the vibe. Battle!
> **BATTLE:** Hiker Cobble (Pixcube Early Lv 14, Pebblox Early Lv 16 / Mid: Blockbuddy Lv 31, Gemfist Lv 32 / Late: Cubolem Lv 46, Titanox Lv 47)
> **COBBLE (defeat):** Rocked. Literally.

### Coin-Op City
> **GRANNY JOY:** Mind the cables, dear. Popcorn? Story? Both? Both.
> **ARCADE KING PIX (after RES-C3):** I lost nine games today! Personal record! Of losing! For fun!
> **CLAW MACHINE (talking):** I could give you the prize. I won't. But I could.
> **TRADER TRIXIE:** Tickets for prizes! A hundred tickets for a bouncy ball! A thousand for a slightly bigger bouncy ball!
> **NIGHT OWL NOAH (night only):** Mazemaws come out after dark. They're shy. Like me. Hi.
> **NO CLIP NELL (after RES-S07):** Don't lean on the walls! Trust me!
> **GAMER GIRL GIGI:** I'm on a 40-hour streak. Of being here. I should go home. I won't.
> **INK SHOP CLERK NEON:** Ink! Bright Ink! Ink you can see from SPACE!
> **ARCADE TRAINER (Gamer Kai):** One more round! Battle me between my games!
> **BATTLE:** Gamer Kai (Stackit Early Lv 20, Chompip Early Lv 20 / Mid: Stackit Lv 36, Pelletron Lv 36 / Late: Lineclear Lv 50, Pelletron Lv 50)
> **KAI (defeat):** GG. I'm putting this in my highlights.
> **GOSSIP GLITTER:** There's a girl who plays here at dawn. Never smiles. Initials L-X-A. Spooky!

### Checkpoint Keep
> **DUNGEON MASTER LYLE (after RES-C4):** I added a hint sign to everything. Even my lunchbox. "Hint: sandwich."
> **LOCKETT:** Every chest has a story. Most stories are "there were coins."
> **RETRO RHODA:** Floppy disks: bite-free, mostly. Come in!
> **TAM:** Tail's creaky, heart's soaring. Ah, the old days.
> **FLAG KEEPER FERN:** Walk past a flag. Hear it go "ding"? That's a checkpoint. You're welcome.
> **KNIGHT SQUIRE NED:** I'm training to be a knight. Mostly I polish things. It's important polishing.
> **INK SHOP CLERK MOAT:** Ink! Drawbridge is down, shop is open!
> **KEEP TRAINER (Knight Gwen):** Halt! I challenge you! Then I'll give directions. Both!
> **BATTLE:** Knight Gwen (Wanderko Early Lv 24, Rivetle Early Lv 24 / Mid: Wanderko Lv 40, Rivetle Lv 40 / Late: Bladesong Lv 52, Armorantle Lv 52)
> **GWEN (defeat):** Well fought! The Den is that way. The Lag Temple is that way. Slowly.

### The Glitch Fields
> **GLITCHED NPC (???):** Hello I am a person. Hello I am a perso. Hello I am a pers.
> **UPSIDE-DOWN TREE:** *(It's upside down. It seems fine with it.)*
> **SIGN:** DO NOT DO THE GLITCH. *(See RES-T2.)*
> **GRUNT (BETA) (after RES-M07):** I'm keeping the sign. I'm not a Redactor anymore. I'm a sign guy.
> **LOST GRUNT (LOU-ISE):** I clipped through the floor two days ago. Is it still Tuesday?

### Admin Undo after the Realm (after `RES_UNDO_2` and `INTERLUDE_3_DONE`)
> *(Outside the Lag Temple, a figure in a hoodie, headset around his neck, sits on the steps.)*
> **UNDO:** Don't look at me. I'm on try two hundred and one.
> **UNDO:** No cheats. No rewind. Just... trying. It's terrible. I hate it. I'm kind of having fun?
> **UNDO:** If I win, don't tell anyone. If I lose... come cheer. Just once.

---

## Pageturner contacts

### TIPS (from RES-M01)
> **Call 1:** "TIP: This is TIPS. TIP: Calling to say hi. TIP: Hi. ...TIP: Bye!"
> **Call 2:** "TIP: Did you save? TIP: You should save. TIP: I'm not nagging. TIP: Save."
> **Call 3 (after `RES_SHARD`):** "TIP: Everybody's respawning again. TIP: I just wanted you to know. TIP: You did that."

**If the player tells TIPS to be quiet (choice in Call 2):** sets `RES_TIPS_MUTED`. TIPS sends silent calls with only "..." until the player visits Spawn Point. Then: "TIP: I forgive you. TIP: I'm a tutorial. Forgiving is in my code."

### Speedrunner Zip (from RES-C1)
> **Call 1:** "Hi-it's-Zip-wanna-race-no-time-bye! ...Wait. Come back. I wanted to say thanks. Bye!"
> **Call 2:** "Teddy made you a sign. It says '{PLAYER} IS #2, BECAUSE ZIP IS #1.' He means it nicely."
> **Call 3 (rematch):** "I've been practicing. The slow parts. Turns out they're my favorite. Rematch at Turbo Loop?" *(Unlocks a weekly rematch: Late team +3 levels.)*

### Granny Joy (from RES-M05)
> **Call 1:** "Hello, dear! I got one of these phone things! Is this... hello? HELLO?"
> **Call 2:** "Lexa came by at dawn. She played one round and asked if you'd been in. Funny girl."
> **Call 3 (after `RES_PACT_R` or `RES_PACT_N`):** "You met them? The Sovereigns? Oh, I've waited my whole life to hear that. Come tell me everything."

---

## Evolution checklist

| Echo | Requirement | Where/how in this file (mission ID) |
|---|---|---|
| Shroomy → Jumpcap | Grow Shroom (Lv 15+) | Sporewood ? block puzzle (RES-S01); spare in the ? block every Monday |
| Jumpcap → Flarecap | Flame Bloom (Lv 30+) | Ember Castle for Chef Sizzle (RES-S02) |
| Flarecap → Starcap | Invinci-Star (Lv 42+) | Chase the bouncing star (RES-S03); a new one every full moon |
| Starcap → Legendcap | Hero Leaf (Lv 55+) | Cloud Level for Tam (RES-S04) |
| Spindash → Boostgolin | Win 10 battles in 3 turns or fewer | Hint and Quick Lap disc from Zip (RES-C1) |
| Boostgolin → Hyperolin | Level up holding 50 Gold Rings | Ring Counter Rory and ring list (RES-E01); rings also from RES-M02, M04, S05, S07 |
| Wanderko → Bladesong | Open 20 treasure chests | Lockett and the 24 chests (RES-E02); chests in RES-S06, S07, E03 |
| Bladesong → Keeperko | Clear the Lag Temple dungeon | The Lag Temple (RES-E03), sets `RES_LAG_CLEAR` |
| Keeperko → Courageko | Ancient Blade (Lv 50+) | Sir Buffering's reward, Lag Temple (RES-E03) |
| Blockbuddy → Cubolem | Level up in the Deep Mine | Deep Mine landmark, explained by Miner Moxie (RES-E04) |
| Cubolem → Craftitan | Level up holding 64 Ore Blocks | Mining in the Deep Mine; 8 from Bex (RES-C2, RES-E04) |
| Pelletron → Ghostgobbler | Power Pellet | The Pellet Maze arcade quest (RES-E05) |
| Stackit → Lineclear | Score 10,000 in Stack Attack | Joystick Palace cabinet (RES-E06) |
| Chompip → Mazemaw | Feed 100 berries | Farmer Bales and the Berry Basket; Pixel Berries in every RES Ink Shop (RES-E07) |
| Polydrake → Raytrake | Render Core | Retro Rhoda, part 2 of the Paragon quest (RES-P) |
| Bitling (Paragon Egg) | Hatch the egg | "The Unfinished Boss" (RES-P) |
| Rollpip → Dashadillo | Walk 3,000 steps leading | Hint from Zip (RES-C1, RES-N) |
| Dashadillo → Spindash | Level 30 | Normal level-up |
| Mazemaw → Pelletron | Level 30 at night | Hint from Night Owl Noah (RES-E07 hints, RES-N) |
| Lineclear → Combotron | Trade | Hint from Trader Trixie; hub trade NPC at the Rift Gate (`01`) |
| Respawnix / Nullcrash | Pact (Sovereign Trial) | RES-T1 (Extra Life Crest), RES-T2 (Error Crest) |

---

## The Expanded Respawn Reach: new Echoes, NPCs, quests and gear

This section adds the **50 new Echo families** from `tools/expansion/respawn.py` (ROSTER numbers 994 to 1167) to Respawn Reach. Nothing above this line changes. Everything here uses the same rules as the rest of the file: the Early / Mid / Late level scaling, the High Score catching twist, and the flag style.

It also adds two new systems that the engine has to support:
1. **The Stat Tracker.** It counts crates, streaks, releases, choices and the other feats some new Echoes need (see "Counters and the Stat Tracker").
2. **Wearable gear.** The player can dress their character, and each piece gives a small power-up (see "Wearable gear").

**Quest IDs used here:** side quests RES-S09 to RES-S28, the expansion arc "Patch Notes" RES-S29 to RES-S33, and evolution quests RES-E08 to RES-E30. New NPC lines are under **RES-N2**.

**Kind and harsh choices.** Some choices in this section are tagged *(KIND +1)* or *(HARSH +1)*. They add to the `RES_KIND` and `RES_HARSH` counters, which the Commandfal line uses (RES-E27). Untagged choices don't count. There are 16 tagged choices in these quests, plus one fresh choice a day on the Orbit Deck's Bridge Sim, so both totals of 10 can always be reached.

---

### X1. New areas

All of these hook into the existing map. They only need travel moves that Respawn Reach's own Seals teach (Cut, Climb, Glide, Light), so every one of them can be finished in any Realm order.

| New area | Where it joins the map | Opens with | What it is |
|---|---|---|---|
| **Sunny Suburb** | West edge of Spawn Point | Always open | A neat little cul-de-sac of square houses, square lawns and one very loud sprinkler. House-fixing quests |
| **Crossing Lane** | The south strip of Level 1-1 Plains | `RES_TWIST` | A busy pixel highway beside a river of drifting logs. Ducklings try to cross it all day |
| **Harvest Hollow** | Valley west of Sporewood | `RES_TWIST` | A cozy farming valley: a crumbly Community Hall, berry rows, a fishing pond, a goose problem and the **Tower Cliffs** |
| **Moa Ranch** | Turbo Loop outfield | `RES_M03` | Paddocks of fluffy riding birds and a dirt derby track |
| **Neon Skyway** | A glowing hover track above Turbo Loop | `RES_SEAL_1` | A floating time-trial track of pink and blue light strips |
| **Girder Yard** | North side of Blockton | `RES_SEAL_1` | A construction site of tilted red girders, ladders and rolling barrels |
| **Crate Canyon** | The floor of Blockton's cube canyon | `RES_SEAL_1` | A canyon stacked with wooden crates. Breaking them is encouraged |
| **The Bonus Basement** | Under the Joystick Palace, Coin-Op City | `RES_M05` | A dusty basement of the oldest cabinets in the Reach. Black screens, glowing vector lines, cube pyramids |
| **The Beat Floor** | Joystick Palace, 2nd floor | `RES_M05` | A dance and rhythm floor with light-up arrow pads, a rap stage and the Dance cabinet |
| **The Science Arcade** | Coin-Op City, east block | `RES_M05` | Nineteen white test rooms full of glowing rings, springy floors and a talking ceiling |
| **The Combo Tower** | Coin-Op City, north plaza | `RES_M05` | A ten-floor fighting tower with a boxing ring in the lobby |
| **Party Pizzeria** | Coin-Op City, a shut-down party restaurant on Cable Street | `RES_M05` | Closed at night. The animatronic band still "practices." Night-shift quests |
| **The Drowned Arcade** | Coin-Op City Pier, by glass elevator | `RES_M05` | An undersea arcade city under a glass dome, leaky pipes and warm porthole lights |
| **The Raid Hall** | Checkpoint Keep, the great hall behind the Den | `RES_SEAL_3` | A guild hall with a raid board, a Class Hall, and the snowy **Frostfang Ridge** out back |
| **Static Manor and Greyfog Lane** | Moat Road, east of Checkpoint Keep | `RES_SEAL_3` | A spooky-mansion level: creaky halls, a locked lab, and a foggy ghost town with a siren tower. Spooky-fun, never gory |
| **Summit Stairs** | Mountain path north of Checkpoint Keep, up to the foot of Continue Spire | `RES_SEAL_3` (Climb, Glide) | A tall pixel mountain with a Mirror Temple near the top and the ashy **Cinder Steps** with an old bonfire |
| **The Orbit Deck** | Launch pad at the top of the Turbo Loop ramp (Glide into the pad) | `RES_SEAL_3` | A docked starship: bridge, crew deck, cargo bay, armory and a little lab |
| **The Underdeep** | A crack in the floor of the Lag Temple's first floor | `RES_SEAL_4` (Light) | A ruined underground bug kingdom of dark water, lanterns and silent statues |
| **The Loop Below** | A trapdoor in the Glitch Fields, past the upside-down tree | `RES_M06` | A roguelike dungeon. The rooms reshuffle every time you go in. Boons, fire and a friendly three-headed pup at the end |

**Level rule for new areas:** same as the rest of the Realm. Wild Echoes scale with `SEALS`. Spawn Point side areas sit at the low end of each tier, and the Underdeep and Loop Below sit at the top.

---

### X2. Where to find the 50 new families

Levels are the first stage's wild level range for **Early / Mid / Late**. "High Score" means the Echo uses the Realm's catching twist (all Pixel-type Echoes do; some others choose to). "Gift" Echoes can also be bred from a caught one later.

| # | Family (first stage) | Type | Where | How it appears | Lv (Early / Mid / Late) |
|---|---|---|---|---|---|
| 1 | **Barrelump** | Brawl | Girder Yard | Rolls down the girders in a barrel. Walk into the barrel to battle | 10-16 / 25-29 / 40-44 |
| 2 | **Invadink** | Pixel | The Bonus Basement, Formation cabinet room | Steps out of the screen in rows. More at night. High Score (Dodge) | 8-14 / 24-28 / 40-44 |
| 3 | **Hopduck** | Tide | Crossing Lane | Tall grass by the river and on drifting logs | 4-10 / 24-27 / 40-43 |
| 4 | **Beamzing** | Gale | The Bonus Basement; Orbit Deck viewing window | Swoops in arcs over the dark floor | 12-18 / 26-30 / 42-46 |
| 5 | **Snoutle** | Pixel | The Bonus Basement, cube pyramid room | Hops on the cubes. Each hop flips a cube's color. High Score (Stack) | 10-16 / 25-29 / 41-45 |
| 6 | **Vectink** | Pixel | The Bonus Basement, Vector Room (dark: Light helps) | Drifts among glowing outline rocks. High Score (Dodge) | 12-18 / 26-30 / 42-46 |
| 7 | **Paddlay** | Pixel | The Bonus Basement, back corner table | Rare. Only appears while a paddle cabinet is being played. High Score (Rhythm) | 15-20 / 28-32 / 44-48 |
| 8 | **Copikid** | Metal | Gift from Dr. Rivet (RES-E16); rare wild in the Deep Mine's workshop floor | Gift Lv 10; wild only after RES-E16 | Gift 10 / wild 26-30 / 42-46 |
| 9 | **Puffgulp** | Gale | Sporewood bounce-cap tops; Cloud Level above Checkpoint Keep | Floats down when you stand still | 8-14 / 24-28 / 40-44 |
| 10 | **Cratequoll** | Brawl | Crate Canyon | Bursts out of every 20th crate you break | 10-16 / 25-29 / 40-44 |
| 11 | **Summitpika** | Gale | Summit Stairs, lower ledges | Peeks out of cliff cracks in snowfall | 16-22 / 28-32 / 42-46 |
| 12 | **Thimblet** | Toon | Coin-Op City, Sepia Alley (an old black-and-white street) | Runs past in grainy film. Chooses High Score (Rhythm) | 12-18 / 26-30 / 42-46 |
| 13 | **Paleskate** | Spirit | The Underdeep, dark water pools | Skates on the water. Needs Light to see | 20-26 / 30-34 / 45-49 |
| 14 | **Shellshot** | Metal | The Underdeep, crystal caverns | Rolls out of crystal clusters as a ball | 20-26 / 30-34 / 45-49 |
| 15 | **Whipgoose** | Brawl | Checkpoint Keep, the Candle Stair tower | Pops out when you crack a candle stand. Night only | 14-20 / 27-31 / 42-46 |
| 16 | **Inkfox** | Divine | Harvest Hollow, the Shrine Meadow | Daytime only. Rare. Leaves inky paw prints to follow | 14-20 / 27-31 / 42-46 |
| 17 | **Dropple** | Tide | Level 1-1 Plains; Harvest Hollow berry rows | Common. Bounces in the grass | 4-10 / 24-27 / 40-43 |
| 18 | **Moachick** | Gale | Moa Ranch paddocks | Wanders the paddock. Rosa gives one free (RES-E13) | 8-14 / 24-28 / 40-44 |
| 19 | **Newtknight** | Tide | Checkpoint Keep moat; Lag Temple's moat stairs | Fishing spots and moat grass | 18-24 / 28-32 / 42-46 |
| 20 | **Sparelamb** | Spirit | Sporewood Hollow (the purple flower caves in Sporewood) | Appears inside a little black box of light in the grass | 10-16 / 25-29 / 41-45 |
| 21 | **Psypossum** | Mind | Sunny Suburb back yards | At dusk, under porch lights | 8-14 / 24-28 / 40-44 |
| 22 | **Commandfal** | Gale | The Orbit Deck, crew deck | Salutes from the bunks | 16-22 / 28-32 / 42-46 |
| 23 | **Jabrimp** | Ki | The Combo Tower, floors 1-5 | Practices on the training mats | 12-18 / 26-30 / 42-46 |
| 24 | **Stingnin** | Venom | The Combo Tower, floors 6-10; the Glitch Fields | Drops from the rafters | 20-26 / 30-34 / 44-48 |
| 25 | **Jabrat** | Brawl | The Combo Tower lobby ring | Hops around the ring ropes | 10-16 / 25-29 / 40-44 |
| 26 | **Plateram** | Metal | The Orbit Deck, armory and hangar | Charges out of supply lockers | 16-22 / 28-32 / 42-46 |
| 27 | **Riptoat** | Brawl | Deep Mine, the Lava Floor (new 4th floor, needs Light) | Scowls in the smoke by the decorative lava | 22-26 / 30-34 / 45-49 |
| 28 | **Portamouse** | Mind | The Science Arcade, test rooms 1-6 | Pops through a ring of light behind you | 16-22 / 28-32 / 42-46 |
| 29 | **Blobslug** | Tide | The Bonus Basement puzzle room; the Drowned Arcade | Bounces in groups of the same color | 10-16 / 25-29 / 40-44 |
| 30 | **Slingpuff** | Gale | Harvest Hollow, the Tower Cliffs | Sits in the slingshots on the cliff edge. Grumpy | 8-14 / 24-28 / 40-44 |
| 31 | **Flapfin** | Gale | Level 1-1 Plains, the Pipe Garden | Rare. Flaps between pipe tops. Flees after 1 turn unless asleep | 10-20 / 26-32 / 42-48 |
| 32 | **Hoverbel** | Volt | The Neon Skyway | Zooms along the light strips | 14-20 / 27-31 / 42-46 |
| 33 | **Stalkhorn** | Venom | Static Manor halls | Follows you slowly from room to room. Turn and face it to battle | 22-26 / 30-34 / 44-48 |
| 34 | **Fogmantis** | Fright | Greyfog Lane | Only in the fog (Greyfog Lane is always foggy) | 22-26 / 30-34 / 44-48 |
| 35 | **Animabadger** | Metal | Party Pizzeria | Night only. Shows up on the security camera first | 14-20 / 27-31 / 42-46 |
| 36 | **Ashboar** | Stone | Summit Stairs, the Cinder Steps | Sits by cold bonfires | 18-24 / 28-32 / 42-46 |
| 37 | **Honkgoose** | Toon | Harvest Hollow | Steals something and runs. Catch it in the chase (RES-S17), then battle | 12-26 / 28-34 / 44-50 |
| 38 | **Bundlet** | Verdant | Harvest Hollow, around the Community Hall | Shy. Only appears if you stand still for 5 seconds | 10-16 / 25-29 / 40-44 |
| 39 | **Moodkat** | Mind | Sunny Suburb front lawns | Chatters in gibberish by the mailboxes | 8-14 / 24-28 / 40-44 |
| 40 | **Loanster** | Toon | Harvest Hollow market; Spawn Point Ink Shop doorstep | Daytime. Waves a ledger at you | 10-16 / 25-29 / 40-44 |
| 41 | **Rollbeet** | Stone | Level 1-1 Plains; Harvest Hollow lanes | Rolls a little ball of junk across the path | 6-12 / 24-27 / 40-43 |
| 42 | **Steplet** | Pixel | The Beat Floor | Dances on the arrow pads. High Score (Rhythm) | 12-18 / 26-30 / 42-46 |
| 43 | **Lyrebeat** | Toon | The Beat Floor rap stage | Raps in the spotlight. Chooses High Score (Rhythm) | 14-20 / 27-31 / 42-46 |
| 44 | **Prinlion** | Radiant | The Raid Hall training yard; Frostfang Ridge | Rare. Trains with a tiny hammer | 20-24 / 30-34 / 44-48 |
| 45 | **Chargelet** | Brawl | The Raid Hall | Charges at you before you can talk to it | 12-18 / 26-30 / 42-46 |
| 46 | **Boxtortle** | Shadow | The Orbit Deck cargo bay | Hides under cardboard boxes. Lift boxes to find it | 18-24 / 28-32 / 42-46 |
| 47 | **Drillatee** | Tide | The Drowned Arcade | Swims by the porthole windows | 18-24 / 28-32 / 42-46 |
| 48 | **Crewpole** | Pixel | The Orbit Deck crew deck and vents | In the open by day. High Score (Stack) | 14-20 / 27-31 / 42-46 |
| 49 | **Embraven** | Blaze | The Loop Below, any room | One per run. Flies off if you take too long | 26 / 32-36 / 46-50 |
| 50 | **Blankit** | Pixel | The Raid Hall, Class Hall | Gift from Guildmistress Ivy (RES-E17) at Lv 15; rare wild there after that. High Score (Stack) | Gift 15 / wild 28-32 / 42-46 |

**Single-stage families** (Paddlay, Flapfin, Honkgoose) don't evolve. Each one has a small NPC who explains why (see RES-N2), and each is worth a Stat Tracker achievement.

**Night and day.** Invadink is twice as common at night. Whipgoose and Animabadger appear only at night. Inkfox appears only by day. The village Noticeboard (PRO-E04) shows the clock as usual.

---

### X3. Counters and the Stat Tracker

Many new Echoes evolve from a feat ("break 100 crates," "win 5 in a row"). The player tracks these on the **Stat Tracker**, a new Lorebook page from **Statkeeper Cass** (RES-S10). Before the player has it, the counters still run in the background. Cass just shows them.

**How the counters work (engine rules):**
- **Per-Echo counters** live on that Echo's summary page, on a new "Stats" tab. They follow the Echo if it's traded and come back.
- **Player counters** live on the Stat Tracker page itself.
- **Streaks** reset the moment the streak is broken. The tracker shows the current streak and the best streak.
- A counter only ticks when the Echo is in the party, unless the row says otherwise.
- When a counter hits its target, the Echo's summary page shows a small blinking "READY!" badge. It Ascends at its next level-up (or right away, if the row says so).

| Counter (flag) | Kind | What ticks it | What resets it | Used by |
|---|---|---|---|---|
| Crates broken in Blockton (`RES_CRATES`) | Player | Breaking any crate in Blockton, Girder Yard or Crate Canyon | Never | Cratequoll → Twistquoll (100) |
| Barrel Stave wins (`RES_STAVE_WINS`) | Per Echo | Winning a battle in Blockton (any of its areas) while it holds the Stave Bundle with 25+ Barrel Staves | Never | Girderwomb → Kegtyrant (10) |
| Coin-Op City win streak (`RES_COIN_STREAK`) | Player | Winning a battle anywhere in Coin-Op City (its streets, buildings, basement and pier) | Losing any battle, anywhere | Fingershot → Bosschip (5, plus refuse the contract) |
| No-heal streak (`RES_NOHEAL`) | Per Echo | Winning a battle it took part in | That Echo is healed by anything (item, move, inn, soup, Save Crystal), or it faints | Runraven → Boonraven (5); Boonraven → Escaraven (10, New Game+) |
| Flee wins in a row (`RES_FLEE_STREAK`) | Per Echo | Escaping from a wild battle on turn 1 with it leading | Any other kind of battle ending in between | Royaljel → Chromajel (3, Lv 50+) |
| Mercy runs (`RES_MERCY`) | Player | Running from a wild battle in which no wild Echo was knocked out and none of yours fainted, with a Sparelamb-line Echo in the party | Never (but see Dustram) | Mercylamb → Kindram (30, Lv 32) |
| Defeats without a catch (`RES_NOCATCH`) | Player | Knocking out a wild Echo, with a Sparelamb-line Echo in the party | Catching any Echo resets it to 0 | Mercylamb → Dustram (100, Lv 32) |
| Echoes set free (`RES_RELEASED`) | Player | Releasing an Echo that was caught in Respawn Reach, at the Free Dock in the Drowned Arcade | Never | Diveatee → Guardatee (7, Lv 40) |
| Kind / harsh answers (`RES_KIND`, `RES_HARSH`) | Player | Tagged choices in this section, plus the daily Bridge Sim | Never | Captainfal → Paragonfal / Renegfal (10, Lv 52) |
| Faints (`RES_FAINTS`) | Per Echo | That Echo fainting in battle | Never | Hollowboar → Emberboar (10, Lv 38) |
| Nights in a row (`RES_NIGHTS`) | Per Echo | Leveling up in Coin-Op City at night, on a new night | A night where it doesn't level up there | Nightbadger → Springbadger (5) |
| Plains steps (`RES_PLAINS_STEPS`) | Per Echo | Steps on Level 1-1 Plains (Crossing Lane and the Pipe Garden count) | Never | Hopduck → Logleaper (2,000, evolves right away) |
| Towers knocked down (`RES_TOWERS`) | Per Echo | Winning a battle where its last hit was a physical move | Never | Slingpuff → Towerpuff (50, evolves right away) |
| First-move wins (`RES_FIRSTMOVE`) | Per Echo | Winning a battle where it used the move in its first slot every turn it was out | Never | Chargelet → Raidrooster (25, evolves right away) |
| No-hit wins (`RES_NOHIT`) | Per Echo | Winning a battle in which it was never hit | Never | Boxtortle → Sneaktortle (10) |
| Sound-move wins (`RES_SOUNDWINS`) | Per Echo | Winning a battle where its last hit was a sound move | Never | Lyrebeat → Rhymebird (10, Lv 30+, evolves right away) |
| Dance Pad wins (`RES_PADWINS`) | Per Echo | Winning a battle while holding the Dance Pad | Never | Steplet → Arrowhare (10, evolves right away) |
| Turbo Loop wins (`RES_TURBO_WINS`) | Per Echo | Winning a battle in Turbo Loop (track, outfield, Moa Ranch, Neon Skyway) while at max Bond | Never (wins below max Bond don't count) | Risingshrimp → Masterimp (20) |
| Losses in a row (`RES_LOSS_STREAK`) | Player | Losing a battle (the inn still heals, as always) | Winning any battle | Risingshrimp → Darkshrimp (3, then Lv 45 at midnight) |
| Total wins (`RES_WINS`) | Per Echo | Any win it took part in | Never | Ringram → Legionram (50, holding a Shield Core) |
| Sticky Ball pickups (`RES_STICKY`) | Per Echo | Each small field item the player picks up while it holds the Sticky Ball | Never | Clumpbeet → Cosmobeet (500, Lv 30+) |
| Finishing moves (`RES_FINISHER`) | Per Echo | Winning a battle by knocking out the last foe Echo in one hit from full HP | Never | Chainhornet → Hellhornet (1, then level up in the Glitch Fields) |
| Houses fixed (`RES_HOUSES`) | Player | Each Sunny Suburb house finished in RES-S14 | Never | Homekat → Buildkat (5) |
| Dropple-line in party | Check | Counted at level-up: 7 other Dropple-line Echoes in the party *and* the Jelly Wagon (RES-E18) | n/a | Peachlump → Royaljel (Lv 32+) |
| Test rooms cleared (`RES_TESTS`) | Player | Each Science Arcade room finished | Never | Wormouse → Testmouse (19, evolves right away) |
| High scores | Player | Best score on each cabinet | Never | Swarmsquid (30,000), Snoutle (10,000), Blobslug-line (5-chain), Arrowhare (100-combo) |

**A party of 8.** Peachlump needs "7 other Dropple-line Echoes in the party," but a party holds 6. The **Jelly Wagon** (RES-E18) solves it: it's a held item that carries up to 3 more Dropple-line Echoes along with the party, for this check only. They don't battle.

**Wild Echoes who get knocked out** don't get hurt. They poof into pixels and go home grumpy. TIPS says so the first time: "TIP: They're fine. TIP: They respawn at home. TIP: Grumpily."

---

### X4. Wearable gear (new system)

The player can now dress their character. The **Wardrobe** is a new Lorebook tab. It's introduced by **Skinsmith Suki** in Spawn Point (RES-S09).

**Rules (engine):**
- Six slots: **Head, Top, Bottom, Shoes, Accessory, Back**. One piece per slot.
- Gear changes how the player looks on the map, in battle intros and on the trainer card.
- Each piece has one small power-up. Pieces in different slots stack. Two pieces never give the same bonus twice.
- Power-ups marked **(RR)** only work in Respawn Reach. The rest work everywhere.
- Gear can be swapped any time out of battle, from the Wardrobe tab.
- Gear is never required for the main story. Field abilities from gear open optional spots only.
- NPCs sometimes notice what you wear (lines marked *(if wearing X)*).
- Other Realms can add their own gear using the same six slots.

The full gear table is at the end of this section (X9).

---

### X5. New NPCs at a glance

| NPC | Where | Role | Personality / verbal habit |
|---|---|---|---|
| **Skinsmith Suki** | Skin Shop, Spawn Point | Gear tutorial and shop | Calls outfits "builds"; rates everything out of ten |
| **Statkeeper Cass** | Achievement Hall, Spawn Point (next to Trophy Tess) | Stat Tracker, counters | Speaks in numbers. "Fact:" before everything |
| **Crossing Guard Pearl** | Crossing Lane | Hopduck quest | Blows a whistle mid-sentence. Very safety-minded |
| **Starkeeper Twinkle** | Sporewood Star Fountain | Puff Star, Pixel Wing Cape | Sleepy. Talks like she's half dreaming |
| **Mama Marigold** | Sunny Suburb, house #3 | Psypossum's mom; phone quest | Worries out loud, bakes too many cookies |
| **Handy Hattie** | Sunny Suburb | House-fixing chain (Homekat) | Speaks in tool sounds: "Ka-chunk! Fixed." |
| **Tilly Tallybell** | Spawn Point Ink Shop, loan desk | Loanster loan | Cheerful, always calculating interest out loud (there isn't any) |
| **Mayor Clover** | Harvest Hollow Community Hall | Bundlet bundles | Kind, a little forgetful, loves lists |
| **Gardener Prim** | Harvest Hollow | Honkgoose chase | Polite fury. Says "Honestly!" |
| **Tower Topper Tucker** | Harvest Hollow, Tower Cliffs | Slingpuff counter | Builds wobbly towers just to see them fall |
| **Jelly Rancher Gummy** | Harvest Hollow berry rows | Dropple line, Jelly Wagon | Bouncy. Ends sentences with "boing" |
| **Painter Sumi** | Harvest Hollow Shrine Meadow | Sun Brush (Inkfox) | Calm. Talks in brushstrokes: "Slow line. Then light." |
| **Moa Rancher Rosa** | Moa Ranch | Moachick, Moa Derby | Loud, warm, calls every bird "darlin'" |
| **Time Trial Tamsin** | Neon Skyway start line | Hoverbel time trial | Wears three stopwatches. Counts milliseconds |
| **Foreman Rivetta** | Girder Yard | Barrel Staves (Girderwomb), Girder Boots | Shouts over machine noise even when it's quiet |
| **Inspector Cragg** | Crate Canyon | Crate counter | Stern clipboard man who secretly loves smashing |
| **Featherface** | Crate Canyon (a floating wooden mask spirit) | Guardian Feathers | Speaks in short chants. "Oo-wah. Feathers three." |
| **Dr. Rivet** | Blockton, Rivet Robotics workshop | Copikid gift, Copy Chip | Inventor who names every bolt |
| **Retro Collector Rex** | The Bonus Basement | Old cabinets, Dual Fighter chip, Warp Button, High Score Hoodie | Collector. Whispers about "mint condition" |
| **Combo Kid Cleo** | The Bonus Basement puzzle room | Chain Mode (Blobslug) | Tiny genius. Counts out loud: "One-two-three-FOUR-POP" |
| **TESSA** | The Science Arcade (the voice in the ceiling) | 19 test rooms (Portamouse) | Polite testing assistant who is very bad at hiding her opinions |
| **Night Guard Nico** | Party Pizzeria | Night-shift counter (Animabadger), Night Guard Badge | Jumpy. Brave anyway. Drinks a lot of cocoa |
| **Dance Queen Dee** | The Beat Floor | Dance Pad, 100-combo | Fierce, sparkly, says "Again, from the top!" |
| **MC Mixtape** | The Beat Floor rap stage | Sound-move tutor (Lyrebeat) | Rhymes by accident and apologizes |
| **Master Ruo** | The Combo Tower, top floor | Jabrimp line, both endings | Gentle, very slow speaker in a very fast tower |
| **Bell Belinda** | The Combo Tower lobby ring | Champ Ladder (Jabrat), Combo Wristband | Ring announcer who rings a tiny bell for everything |
| **Duke Dealer** | Sepia Alley, the Lucky Dice Parlor | The Devil's Contract (Thimblet) | Smooth cartoon imp in a red suit. Talks in "deals" |
| **Diver Marlow** | The Drowned Arcade | Drillatee rescue, Free Dock | Gruff old diver, soft heart, hums in his helmet |
| **Mr. Glimmerby** | The Drowned Arcade, Glow Lab | Offers the Harvest Vial | Smiling salesman who says "efficient" a lot |
| **Sister Candela** | Checkpoint Keep chapel | Holy Flask (Whipgoose) | Brave, kind, lights a candle for every visitor |
| **Chronicler Tock** | The Lag Temple entrance hall | Hero Medal (Newtknight), Checkpoint Greaves | Clockwork historian who ticks between words |
| **Raid Leader Bram** | The Raid Hall | Raid nights, Checkpoint Helm | Plans everything on a chalkboard, nobody waits |
| **Brave Barnaby** | The Raid Hall | Chargelet line | Charges in shouting his own name. Every time |
| **Guildmistress Ivy** | The Raid Hall, Class Hall | Blankit's eight class items | Brisk and fair. "Pick a path. Walk it well." |
| **Knight Aldric** | Frostfang Ridge | Cursed Runeblade (Prinlion), Checkpoint Mail | Proud, tired paladin with a secret |
| **Caretaker Gloam** | Static Manor | The manor, Virus Vial | Creaky old caretaker who apologizes for the creaks |
| **Bellringer Ottoline** | Greyfog Lane siren tower | Fog and siren (Fogmantis) | Shy, rings the siren at midnight "so the town remembers" |
| **Climber Juniper** | Summit Stairs | Summitpika, Mirror Temple | Anxious. Talks herself up each step: "You can do this." |
| **Firekeeper Embry** | Summit Stairs, Cinder Steps | Ashboar: link or let it die | Ash-covered knight who keeps one tiny flame alive |
| **Captain Vale** | The Orbit Deck bridge | Commandfal, the Bridge Sim | Calm commander who asks "What's your call?" |
| **Crew Chief Kiko** | The Orbit Deck crew deck | Crewpole, Sabotage Chip | Bossy, cheerful, loves checklists |
| **Quartermaster Hex** | The Orbit Deck armory | Shield Core (Plateram) | Terse. Two-word sentences. "Armor. Good." |
| **Dr. Helix** | The Orbit Deck lab | Clone Gene (Boxtortle) | Nervous scientist, talks to his test tubes |
| **Sergeant Snooze** | The Orbit Deck cargo bay | Boxtortle no-hit wins | Stealth coach who whispers everything |
| **Signal Officer Nova** | The Orbit Deck comms room | Shellshot line, Void Shard | Brisk bounty hunter on her day off |
| **Lamplighter Wick** | The Underdeep | Paleskate line, Pale Charm | Glowing firefly mapmaker, hums while drawing |
| **Forge Warden Ignis** | Deep Mine, Lava Floor | Hellforge Shard (Riptoat) | Grumpy smith in sooty armor. "Hmph. Fine." |
| **Duchess Comet** | Continue Spire base, the Star Garden | Royal Rainbow, Sticky Ball (Rollbeet) | Grand, dramatic, lost all her stars |
| **Shepherd Fennimore** | Sporewood Hollow | Sparelamb, both paths | Soft-spoken shepherd. Never raises his voice |
| **Biscuit** | The Loop Below, last room | Embraven line, Lucky 1-Up Cap | A friendly three-headed puppy. Each head talks |
| **Lieutenant Nerf** | Expansion arc (RES-S29 to S33) | Redactor villain | Speaks in patch notes: "Fixed: fun." |

That's 51 new named NPCs. More small NPCs are in RES-N2.

---

### X6. New side quests

#### RES-S09: "Dress for the Level"
**Type:** Side (gear tutorial)
**Where:** Spawn Point, the Skin Shop (new shop next to the Ink Shop)   **Trigger:** Walk past the Skin Shop window   **Needs:** `RES_ARRIVED`
**Reward:** **Pixel Shades** (Head), the Wardrobe tab. Sets `RES_WARDROBE`.

> *(A shop window full of tiny outfits on square mannequins. A girl with a measuring tape waves you in.)*
> **SKINSMITH SUKI:** Whoa. Stop. Look at you. That's a default build.
> **SKINSMITH SUKI:** Default builds are fine! They're a six out of ten. I want you at a ten.
> **TIPS:** TIP: This is the Skin Shop. TIP: "Skins" means outfits. TIP: Not actual skin.
> **SKINSMITH SUKI:** Gross, pop-up. Okay, outfit school. Ready?
> **SKINSMITH SUKI:** You've got six slots. Head, Top, Bottom, Shoes, Accessory, Back.
> **SKINSMITH SUKI:** One thing per slot. Each piece looks cool AND gives you a little boost.
> **SKINSMITH SUKI:** Some only work here in the Reach. The tag will say "RR."
> **SKINSMITH SUKI:** You'll find gear all over. Quests, shops, prizes. Collect it all!

> **SKINSMITH SUKI:** Here. Starter piece. On the house. Pixel Shades!
> *(Big square sunglasses with chunky pixel edges. {PLAYER} puts them on. The screen gets a tiny bit cooler.)*
> **SKINSMITH SUKI:** Wearing those, Pixel-type Echoes come out of hiding more. They think you're one of them.
> **SKINSMITH SUKI:** Nine out of ten. You lose a point for the confused face.
> **{STARTER}:** *(stares at the shades, then at {PLAYER}, then tries to put them on itself)*
> **SKINSMITH SUKI:** Aw! Sorry, buddy. Echo sizes are coming in the sequel.
> **TIPS:** TIP: Open the Wardrobe tab in your Lorebook to change clothes. TIP: Anywhere! Except mid-battle.
> **SKINSMITH SUKI:** Come back when you've got more pieces. I'll rate your build. Honestly.

**Skin Shop stock (after RES-S09):** **Lucky Ticket Charm** (Accessory, 5,000 coins). Suki also re-sells any gear you've already found once, in case you sell or lose it (half its listed price, or 2,000 coins if it has no price).

**Suki's build ratings (any time):**
> **SKINSMITH SUKI (0-2 pieces):** It's a start. Six out of ten. Seven if you smile.
> **SKINSMITH SUKI (3-5 pieces):** Ooh, a theme is forming. Eight!
> **SKINSMITH SUKI (all 6 slots filled):** TEN. Full build. I'm putting you in the window. Not literally.
> **SKINSMITH SUKI (wearing the full Checkpoint set):** Matching armor? You're a whole knight. Eleven. That's not even allowed.

**Result:** gets the **Pixel Shades** and the Wardrobe tab. Sets `RES_WARDROBE`. The Skin Shop opens.

---

#### RES-S10: "Stats for Nerds"
**Type:** Side (counter tutorial)
**Where:** Spawn Point, Achievement Hall   **Trigger:** Talk to Statkeeper Cass (at the desk beside Trophy Tess)   **Needs:** none
**Reward:** **Stat Tracker** (Lorebook page), 1 Pixel Ink. Sets `RES_TRACKER`.

> **STATKEEPER CASS:** Fact: you have taken 412 steps in this building. Fact: that's a lot for one room.
> **STATKEEPER CASS:** I'm Cass. I keep stats. Tess gives the trophies. I keep the numbers that earn them.
> **TROPHY TESS:** DING! She's my best friend! Achievement: "Met Cass"! ...That's not a real one. Yet.
> **STATKEEPER CASS:** Fact: some Echoes here grow from numbers, not levels.
> **STATKEEPER CASS:** Break a hundred crates. Win five in a row. Run from thirty fights. Things like that.
> **STATKEEPER CASS:** The numbers are always counting. But you can't see them. So here.
> *(She slides a page into the Lorebook. It's covered in tiny tally marks that rearrange themselves into a chart.)*
> **STATKEEPER CASS:** The Stat Tracker. Every counter in the Reach, on one page.
> **STATKEEPER CASS:** And each Echo gets a "Stats" tab now. Its own little numbers. Its own little streaks.

> **TIPS:** TIP: A streak is a "how many in a row." TIP: If you break it, it starts over.
> **STATKEEPER CASS:** Correct, pop-up. Fact: the tracker keeps your best streak too. Even if you break it.
> **STATKEEPER CASS:** When a counter's done, the Echo's page blinks "READY!" Then level it up.
> **{PLAYER} chooses:**
> - "Why do you love numbers so much?" → **STATKEEPER CASS:** "Numbers don't lie. People round. Numbers never round." *(She blushes.)* "Okay, sometimes I round."
> - "This is a lot of math." → **STATKEEPER CASS:** "Fact: you don't have to do any of it. That's the point. I did it for you."
> **STATKEEPER CASS:** Come back any time. I'll read your numbers out loud. With feeling.

**Cass's readouts (repeatable):**
> **STATKEEPER CASS:** Fact: you've broken {RES_CRATES} crates in Blockton. Fact: crates have feelings. Kidding.
> **STATKEEPER CASS:** Fact: your Coin-Op City streak is {RES_COIN_STREAK}. Your best is higher. Or the same. Facts are boring sometimes.
> **STATKEEPER CASS:** Fact: you've set {RES_RELEASED} Echoes free at the Free Dock. They send postcards. Not really. I wish.
> **STATKEEPER CASS:** Fact: kind answers {RES_KIND}. Harsh answers {RES_HARSH}. No judgment. Just numbers.

**Result:** gets the **Stat Tracker** and 1 Pixel Ink. Sets `RES_TRACKER`. Trophy Tess adds a 13th achievement, "Read Every Number" (talk to Cass with 10 counters above zero), worth 1 Pixel Ink.

---

#### RES-S11: "Why Did the Duckling Cross the Road?"
**Type:** Side (Hopduck)
**Where:** Crossing Lane, Level 1-1 Plains   **Trigger:** Hear a whistle south of the Plains   **Needs:** `RES_TWIST`
**Reward:** 1 Fine Ink, 500 coins, the Duckling Sash (decoration for your room). Sets `RES_S11`.

> *(A pixel highway. Square cars zip left and right. A river of logs drifts behind it. A girl in a bright vest blows a whistle.)*
> **CROSSING GUARD PEARL:** *FWEET!* Stop! Look both ways! Then look both ways again!
> **CROSSING GUARD PEARL:** I'm Pearl. I help the Hopducks get home. Their nests are on the far bank.
> **CROSSING GUARD PEARL:** Road. River. Five little slots on the other side. That's home.
> **CROSSING GUARD PEARL:** But the Redactors erased my crosswalk! *FWEET!* Look at it!
> *(Where the crosswalk was, there's a blank white strip. Cars don't stop for blank paper.)*
> **TIPS:** TIP: Ink can fill it in. TIP: But a crosswalk needs to be painted while traffic is clear.

> *(Minigame: hop forward one row at a time. Cars move in lanes. Logs carry you across the river. Five ducklings follow your steps.)*
> *(At each of the five white stripes, stop and use 1 Ink. Pearl gives you 5 Plain Ink for it.)*
> **CROSSING GUARD PEARL:** Easy! Easy! Okay that car was close. *FWEET!* I'm fine!
> *(If a car bumps you: you hop back to the curb. The ducklings honk at you. Nobody's hurt.)*
> *(When all five stripes are painted, the cars stop at the crosswalk. The ducklings waddle home.)*

> **CROSSING GUARD PEARL:** They made it! All five! In their little slots!
> **CROSSING GUARD PEARL:** One problem. A Redactor grunt is still sitting in slot five. Eating a sandwich.
> **GRUNT (SANDWICH):** What? It's a nice spot. Good view of the river.
> **{PLAYER} chooses:**
> - "That's a duckling's home. Please move. I'll help you find a new spot." *(KIND +1)* → **GRUNT (SANDWICH):** "Oh. Oh, I didn't know. Sorry, little guys."
> - "Move it or I'll move you." *(HARSH +1)* → **GRUNT (SANDWICH):** "Okay, okay! Yikes. I'm going." *(He still battles you on the way out.)*
> **BATTLE (harsh choice only):** Redactor Grunt (Hopduck Early Lv 9, Rollpip Early Lv 10 / Mid: Logleaper Lv 27, Stackit Lv 27 / Late: Crossdrake Lv 42, Lineclear Lv 42)
> **GRUNT (SANDWICH) (if you win):** I'm going! I'm going! Can I keep the sandwich?

> **CROSSING GUARD PEARL:** Thank you. *FWEET!* That's a thank-you whistle.
> **CROSSING GUARD PEARL:** Tip for you: Hopducks love walking these Plains. Two thousand steps here and they stretch right out.
> **CROSSING GUARD PEARL:** Crossing Lane and the Pipe Garden count too. Look both ways!

**Result:** gets 1 Fine Ink, 500 coins and the Duckling Sash. Sets `RES_S11`. Hopduck now appears twice as often in Crossing Lane. A Hopduck that has walked 2,000 steps on Level 1-1 Plains (`RES_PLAINS_STEPS`) Ascends into **Logleaper** right away.

---

#### RES-S12: "Puff Up"
**Type:** Side (Puff Star, gear)
**Where:** Sporewood Star Fountain, then the Cloud Level above Checkpoint Keep   **Trigger:** Talk to Starkeeper Twinkle at night   **Needs:** `RES_SEAL_1` (part 2 needs `RES_SEAL_3`, Glide)
**Reward:** **Puff Star**, **Pixel Wing Cape** (Back), 1 Gilded Ink.

> *(A fountain in Sporewood. It should spray stars. It sprays nothing. A girl in a nightcap sits on the edge, yawning.)*
> **STARKEEPER TWINKLE:** Mmh... oh. A visitor. Hello, visitor. Are you a dream? You're very square for a dream.
> **STARKEEPER TWINKLE:** I'm Twinkle. I keep the Star Fountain. It makes Puff Stars.
> **STARKEEPER TWINKLE:** Puffgulps ride them. Wheee. Up and away. Very nice. Very sleepy.
> **STARKEEPER TWINKLE:** But the stars stopped coming. Something's sucking them up. Like a big straw.
> **TIPS:** TIP: A big straw. TIP: In a mushroom forest. TIP: Oh no, I bet it's a Puffgulp.

> *(Behind the fountain, a very round Swallowpuff floats with its cheeks stuffed. Stars poke out of its mouth.)*
> **STARKEEPER TWINKLE:** Oh. It's my Swallowpuff, Biggles. He's been eating them. Biggles. Biggles, no.
> **STARKEEPER TWINKLE:** He's not bad. He's hungry. A Redactor took his dinner. So he ate the stars.
> **BATTLE:** Biggles the Swallowpuff (Early Lv 22 / Mid Lv 34 / Late Lv 48). *(It inhales your first move and spits it back once.)*
> **TIPS (during battle):** TIP: He'll copy the first move you use! TIP: Start with a weak one!
> **STARKEEPER TWINKLE (if you win):** He spat them all out. Look. Ohh. Pretty.
> *(Stars burst from Biggles's mouth and fly back into the fountain. It sprays light again.)*
> **STARKEEPER TWINKLE:** Here. The first new Puff Star. A Swallowpuff at Lv 36 or more can ride it and grow.
> **STARKEEPER TWINKLE:** The fountain makes a new one every full moon. Come back if you need more.

**Part 2 (with `RES_SEAL_3`, at night):**
> **STARKEEPER TWINKLE:** Visitor. I had a dream. A real one. You were flying higher than the clouds.
> **STARKEEPER TWINKLE:** There's a cape up on the Cloud Level. The stars used to wear it. Bring it down?
> *(Glide off the Checkpoint Keep tower. On the Cloud Level, the giggling clouds have formed a staircase of puffs. At the top, a sky-blue cape hangs on a star.)*
> **STARKEEPER TWINKLE:** Ohh. It fits you. Mmh. Dream come true. Literally. That's rare.
> **STARKEEPER TWINKLE:** With that on, your Glides go further. There are ledges in the Reach only a cape can reach.

**Result:** gets the **Puff Star** (Swallowpuff → Copypuffer, Lv 36+) and 1 Gilded Ink. Part 2 gives the **Pixel Wing Cape** (Back: Glide twice as far; opens 6 Long Glide ledges with bonus items). A new Puff Star appears in the fountain every full moon.

---

#### RES-S13: "Call Your Mom"
**Type:** Side (Psypossum)
**Where:** Sunny Suburb, then the Save Point Inn   **Trigger:** Talk to Mama Marigold on her porch   **Needs:** none (part 2 needs a Battypossum at Lv 40+)
**Reward:** a gift **Psypossum** (Lv 8, if you don't have one), Cookie Tin (5 Bond cookies), the inn phone. Sets `RES_MOMCALL`.

> *(A square house with a yellow door. A grey possum in an apron stands on the porch with a plate of cookies.)*
> **MAMA MARIGOLD:** Oh, hello, dear! Cookie? Take two. Take three. I baked forty.
> **MAMA MARIGOLD:** I'm Marigold. I raise Psypossums. Little psychic darlings. They wander off.
> **MAMA MARIGOLD:** They all grow up and go on big road trips to save the world. Every one of them!
> **MAMA MARIGOLD:** And not one of them calls home. Not one!
> *(A little possum kit in an orange beanie peeks out from behind her apron.)*
> **MAMA MARIGOLD:** This is my youngest. Pip. Pip wants to go on a big trip too.
> **MAMA MARIGOLD:** Would you take Pip along? Keep Pip safe? Make sure Pip eats a vegetable?

> **{PLAYER} chooses:**
> - "I'll take good care of Pip. And Pip will call you." *(KIND +1)* → **MAMA MARIGOLD:** "Oh! You promise? Pinky promise? Possums have very small pinkies."
> - "Pip's old enough to look after itself." *(HARSH +1)* → **MAMA MARIGOLD:** "...Well. Maybe. But you'll still have Pip call, won't you? Mothers worry."
> *(If you already have a Psypossum-line Echo, Mama Marigold hugs it instead and gives you the Cookie Tin.)*
> **MAMA MARIGOLD:** The phone at the Save Point Inn reaches my kitchen. Any time. Day or night.
> **MAMA MARIGOLD:** When Pip gets big and strong, you have Pip ring me. That's all I ask.

**Part 2: the call (a Battypossum Lv 40+ in the party, use the phone in the Save Point Inn lobby):**
> *(The phone is a chunky square thing on the inn counter. It rings twice. A voice picks up.)*
> **MAMA MARIGOLD (phone):** Hello? Who's this? ...PIP? Is that you? You sound so grown up!
> **BATTYPOSSUM:** *(chirps, a little embarrassed)*
> **MAMA MARIGOLD (phone):** Are you eating? Are you sleeping? Are you saving the world? Wear a jacket!
> **MAMA MARIGOLD (phone):** Oh, I'm so proud I could burst. Go on, sweetheart. Go be a hero. Then call me again.
> *(Battypossum sits very still. A rainbow sparkle flickers in its eyes.)*
> **INNKEEPER HARTLEY:** That's the stuff. A call home always gives you an extra life. Ha! Inn joke.
> **TIPS:** TIP: Level it up now. TIP: Something's ready to happen. TIP: It's full of feelings.
> **TIPS (if `{PLAYER}` uses the phone with no Battypossum):** TIP: You can call home too, you know. *(The phone rings Grandpa Wren's bakery. "Sprout! You called! Is everything bready over there?")*

**Result:** gets a **Psypossum** (Pip, Lv 8) or the Cookie Tin. Sets `RES_MOMCALL` after the call. A **Battypossum** at Lv 40+ that levels up after the call Ascends into **Rockinpossum**. The phone can be used any time, and calling Grandpa Wren from it raises Bond for the lead Echo once a day.

---

#### RES-S14: "Fixer-Upper" (five houses)
**Type:** Side, 5 parts (Homekat)
**Where:** Sunny Suburb   **Trigger:** Talk to Handy Hattie by her toolbox   **Needs:** none (houses 4 and 5 need `RES_SEAL_1` and `RES_SEAL_2`)
**Reward:** per house: 200 coins. At 5: the Golden Toolbox (decoration), 1 Gilded Ink. Sets `RES_HOUSES` (count).

> **HANDY HATTIE:** *Ka-chunk!* Hi! Hattie. Fixer. Of things. Mostly houses.
> **HANDY HATTIE:** The Redactors went down this street with Erasers. *Squeak squeak.* Bits of houses, gone.
> **HANDY HATTIE:** Five neighbors need help. I've only got two hands. And one hammer. *Bonk.*
> **HANDY HATTIE:** You help, I'll teach you. Got a Moodkat? Bring it. They LOVE fixing homes.
> **HANDY HATTIE:** Watch the green gem over its head. Happy home, happy gem.

**House 1, the Pools (missing pool ladder):**
> **MR. POOL:** My pool ladder got erased. I'm in the pool. I've been in the pool since Tuesday.
> *(Find a ladder in Hattie's shed and place it. Mr. Pool climbs out, very wrinkly.)*
> **MR. POOL:** Freedom! I'm a raisin! A happy raisin!

**House 2, the Lumens (no lights):**
> **MRS. LUMEN:** It's so dark in here. I keep sitting on the cat. Sorry, cat.
> *(Use 1 Ink on each of 3 blank lamps.)* **MRS. LUMEN:** Light! And there's the cat. Hello, cat.

**House 3, Kid Twig's treehouse (missing floor):**
> **KID TWIG:** My treehouse has a roof, walls and a ladder. And no floor. It's a tree-hole.
> *(Bring 5 wooden planks: they drop from crates in Crate Canyon, or Hattie sells them, 50 coins each.)*
> **KID TWIG:** A floor! I can stand in my house! This is the best day!

**House 4, Grandma Fern's porch swing (needs `RES_SEAL_1`, Cut):**
> **GRANDMA FERN:** The hedge ate my porch swing. It's in there somewhere. Squeaking.
> *(Cut the hedge. The swing is inside, with a sleeping Dropple on it.)*
> **{PLAYER} chooses:**
> - Let the Dropple keep napping and carry the swing around it. *(KIND +1)* → **GRANDMA FERN:** "Ha! It can stay. It's a swing for two now."
> - Tip the Dropple off. *(HARSH +1)* → *(The Dropple bounces away, offended.)* **GRANDMA FERN:** "Oh. Well. It'll be back. They always come back."

**House 5, the Nobody House (needs `RES_SEAL_2`, Climb):**
> **HANDY HATTIE:** This last one's empty. Nobody lives here. The roof's half blank.
> **HANDY HATTIE:** I always wanted someone to move in. But who wants a half-roof house?
> *(Climb to the roof and place 8 Ore Blocks. The roof fills with color.)*
> *(A Moodkat waddles in through the door and curls up on the rug. Its gem glows bright green.)*
> **HANDY HATTIE:** *Ka-chunk.* Somebody wanted it after all.
> **HANDY HATTIE:** Five houses. That's a whole street of happy gems. Here. The Golden Toolbox.
> **HANDY HATTIE:** If your Homekat watched all that, it's ready to build its own dream home. Level it up!

**Result:** 200 coins per house; at 5, the Golden Toolbox and 1 Gilded Ink. Sets `RES_HOUSES` = 5. A **Homekat** that levels up after `RES_HOUSES` = 5 Ascends into **Buildkat** (it doesn't need to have been there; Hattie says "It can tell. Homes talk."). Sunny Suburb's Moodkat spawns double after house 5.

---

#### RES-S15: "The Never-Ending Loan"
**Type:** Side, repeatable (Loanster)
**Where:** Spawn Point Ink Shop, the new loan desk   **Trigger:** Talk to Tilly Tallybell   **Needs:** none
**Reward:** a gift **Loanster** (Lv 10), the **Ledger** (key item). Paying off the loan: the Paid-in-Full Bell (decoration), 2 Gilded Ink.

> *(A tiny desk squeezed beside Clerk Byte's counter. A hamster in an apron peers over a giant ledger.)*
> **TILLY TALLYBELL:** Welcome, welcome! Tilly Tallybell, Spawn Point Loans! You look like you need a house!
> **INK SHOP CLERK BYTE:** She's been here an hour. I don't know who let her in. Thank you! Come again!
> **TILLY TALLYBELL:** Every Pathfinder needs a home base! I've got a lovely one! Next to the square cow!
> **TILLY TALLYBELL:** It's only 100,000 coins! Pay it whenever! No rush! No interest! No catch!
> **TIPS:** TIP: There's always a catch. TIP: ...I can't find it. TIP: That worries me more.
> **TILLY TALLYBELL:** The catch is: you have to finish! Ha ha! Most people don't. They pay a bit and wander off.

> **{PLAYER} chooses:**
> - "I'll take it." → **TILLY TALLYBELL:** "Wonderful! Here's the key to the Starter House, and my assistant!"
> - "I'll think about it." → **TILLY TALLYBELL:** "Think fast! The cow might take it! Kidding. Cows can't sign."
> *(If you take it: you get the Starter House by the square cow, a free storage box and bed. A small hamster in an apron hops off the desk.)*
> **TILLY TALLYBELL:** This is Penny, my apprentice Loanster. She's yours. She'll keep you honest.
> **TILLY TALLYBELL:** Loansters love coins. Have her level up while you carry 10,000 coins and she'll open a shop!
> **TILLY TALLYBELL:** And if you ever pay off the whole loan... well. Nobody's done that. You'd be the first.

**Paying it off:** any amount, any time, at Tilly's desk. The Ledger key item shows {RES_LOAN} paid of 100,000.
> **TILLY TALLYBELL (under 50,000 paid):** {RES_LOAN} paid! Lovely! Ka-ching! Want to upgrade? Bigger house? Bigger loan?
> **TILLY TALLYBELL (50,000+):** Halfway! You're the furthest anyone's gotten! I'm a little nervous!
> **TILLY TALLYBELL (100,000):** You... paid it. All of it. I don't have a speech for this.
> **TILLY TALLYBELL:** Here. The Paid-in-Full Bell. Ring it and feel rich. Ding!
> **TILLY TALLYBELL:** Bring your Shopster by. It watched you do it. It'll want to be a tycoon now.

**Result:** gets a **Loanster** (Penny, Lv 10) and the Starter House. A **Loanster** (Lv 20+) that levels up while the player holds 10,000+ coins Ascends into **Shopster**. A **Shopster** in the party when the 100,000-coin loan is paid off (`RES_LOAN` = 100,000) Ascends into **Mortgaster** right away. (The house is cosmetic: a bed, a storage box and a spot for decorations.)

---

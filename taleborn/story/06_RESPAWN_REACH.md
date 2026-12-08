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
| **Level 0-1: the Tutorial Meadow** | Arrival route from the Start Screen to Spawn Point | Wild Echoes, four Challengers *(Layout rule 2026-11-29: see "Realm layout" at the end of this file.)* |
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

> **INNKEEPER HARTLEY:** Echoweaver! You've got a Lorebook. Can you fix it?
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
> **HI-SCORE HANA:** Oh! A Echoweaver! Do you know about High Score?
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
> **GRUNT 1:** Hey! A Echoweaver! Uh. Ignore us. We're a cutscene.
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
> **TIPS:** TIP: ...Actually, God Mode isn't allowed in Echoweaver battles.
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


*Built in the game 2026-11-30 (`game/js/eggs2.js`): Retro Rhoda's Workshop, the three chips (the Mine block, the dusty cabinet's rhythm game, Speedrunner Zip's shortcut) and the Bitling Egg (5,000 steps). Rhoda gives the Render Core once Bitling is a Polydrake. The egg system is in `game/js/eggs.js`: eggs ride in the bag, every step on the map warms them, and the hatching scene (wobble, crack, flash) gives a Lv 1 Paragon. Bag > Paragon Notes lists every egg quest and how far each egg has to go.*

---

## Side quests

### RES-S01: "Grow Up!" (Grow Shroom)
**Type:** Side (power-up 1 of 4)
**Where:** Sporewood   **Trigger:** Talk to Capper Lou by the big ? block   **Needs:** `RES_TWIST`
**Reward:** **Grow Shroom**, 300 coins.

> **CAPPER LOU:** See that ? block? Something's in it. I can't reach it. I'm short.
> **CAPPER LOU:** I've been short my whole life. Shroomies are supposed to grow. I didn't.
> **CAPPER LOU:** You gotta hit it from below. Jump! Do you jump? Echoweavers jump, right?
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
> **GRANDPA DAWDLE:** This kind Echoweaver walked me. Very patiently. Mostly.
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
| Keeperko → Courageko | Ancient Blade (Lv 51+) | Sir Buffering's reward, Lag Temple (RES-E03) |
| Blockbuddy → Cubolem | Level up in the Deep Mine | Deep Mine landmark, explained by Miner Moxie (RES-E04) |
| Cubolem → Craftitan | Level up holding 64 Ore Blocks | Mining in the Deep Mine; 8 from Bex (RES-C2, RES-E04) |
| Pelletron → Ghostgobbler | Power Pellet | The Pellet Maze arcade quest (RES-E05) |
| Stackit → Lineclear | Score 10,000 in Stack Attack | Joystick Palace cabinet (RES-E06) |
| Chompip → Mazemaw | Feed 100 berries | Farmer Bales and the Berry Basket; Pixel Berries in every RES Ink Shop (RES-E07) |
| Polydrake → Raytrake | Render Core | Retro Rhoda, part 2 of the Paragon quest (RES-P) |
| Bitling (Paragon Egg) | Hatch the egg | "The Unfinished Boss" (RES-P) |
| Rollpip → Dashadillo | Walk 3,000 steps leading | Hint from Zip (RES-C1, RES-N) |
| Dashadillo → Spindash | Level 33 | Normal level-up |
| Mazemaw → Pelletron | Level 27 at night | Hint from Night Owl Noah (RES-E07 hints, RES-N) |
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
| **The Pipe Garden** | East end of Level 1-1 Plains | `RES_TWIST` | A field of green pipes of every height. Flapfins flap between them |
| **Sporewood Hollow** | Purple flower caves under Sporewood's biggest mushroom | `RES_TWIST` | Soft light and quiet. Sparelambs and their shepherd |
| **Sepia Alley** | A side street of Coin-Op City | `RES_M05` | A black-and-white street with film grain and a jazzy tune. The Lucky Dice Parlor (tickets only) |
| **The Lava Floor** | A new 4th floor of the Deep Mine | `RES_SEAL_4` (Light) | Hot, smoky, full of decorative lava and the Hellforge |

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
| **Duchess Comet** | The Star Garden, top of Summit Stairs | Royal Rainbow, Sticky Ball (Rollbeet) | Grand, dramatic, lost all her stars |
| **Shepherd Fennimore** | Sporewood Hollow | Sparelamb, both paths | Soft-spoken shepherd. Never raises his voice |
| **Biscuit** | The Loop Below, last room | Embraven line, Lucky 1-Up Cap | A friendly three-headed puppy. Each head talks |
| **Lieutenant Hotfix** | Expansion arc (RES-S29 to S33) | Redactor villain | Speaks in patch notes: "Fixed: fun." |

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
> **TILLY TALLYBELL:** Every Echoweaver needs a home base! I've got a lovely one! Next to the square cow!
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
#### RES-S16: "The Community Hall"
**Type:** Side, multi-part (Bundlet)
**Where:** Harvest Hollow Community Hall   **Trigger:** Enter the hall   **Needs:** `RES_TWIST`
**Reward:** per bundle room: a prize (below). All 4 rooms: the hall is restored, the **Harvest Hollow Bus** to Turbo Loop opens, 1 Gilded Ink. Sets `RES_HALL`.

> *(A crumbly old hall. Vines through the windows. In the middle, a little stone hut with a glowing star-shaped hole.)*
> **MAYOR CLOVER:** Oh! Hello! Mind the floorboard. And that one. Actually, mind all of them.
> **MAYOR CLOVER:** I'm Mayor Clover. This was our Community Hall. Then the Redactors came, and folks stopped coming.
> **MAYOR CLOVER:** Now only the little leaf spirits live here. The Bundlets. They're very shy.
> *(Tiny round leaf spirits peek out from behind a broken chair. When you look at them, they hide.)*
> **MAYOR CLOVER:** They leave notes. Look. Little drawings. They want bundles. Gifts. To fix the hall.
> **MAYOR CLOVER:** I made a list! I love a list. Oh, where did I put the list. Oh, it's on my hat.

**The four bundle rooms (bring the items to the matching room; each item is one of a kind):**
| Room | Bring | Prize |
|---|---|---|
| Pantry | 3 kinds of berry: Pixel Berry, Sun Berry (Harvest Hollow bushes), Night Berry (Sporewood at night) | 10 Pixel Berries, Berry Hat (decoration) |
| Greenhouse | 3 kinds of flower: Bounce Bloom (Sporewood), Pipe Poppy (Pipe Garden), Fire Flower Bud (Ember Castle) | 1 Fine Ink, Sun Berry seedling (a bush in your Starter House yard) |
| Fish Tank | 3 kinds of fish from the Harvest Hollow pond: Pixel Minnow, Bit Bass, Glitch Carp (night only) | Fishing Rod upgrade (bites come faster), 500 coins |
| Workshop | 5 Ore Blocks, 5 wooden planks, 1 Barrel Stave | Hall roof fixed, 1 Gilded Ink |

> *(As each room fills, a Bundlet drops a tiny wrapped bundle into the star hut. It glows. The room fills with color.)*
> **MAYOR CLOVER (after 1 room):** Look! The pantry has jam again! I don't know where jam comes from, but here it is!
> **MAYOR CLOVER (after 3 rooms):** People are peeking in the windows. Real people! Wave!

> **MAYOR CLOVER (all 4):** It's... it's a hall again. Folks are coming back. Look at the bus! We have a bus!
> *(A greedy-looking Redactor grunt in a suit stands at the door with a clipboard.)*
> **GRUNT (CLIPBOARD):** Hold it. This building's being turned into a Redactor Warehouse. Boring, grey, efficient.
> **GRUNT (CLIPBOARD):** Unless... somebody wants to pay me to go away? Ten thousand coins.
> **{PLAYER} chooses:**
> - "This hall belongs to everyone. Even you, if you want to come to the potluck." *(KIND +1)* → **GRUNT (CLIPBOARD):** "...There's a potluck? Is there pie?" *(He drops the clipboard and stays for pie.)*
> - "Get lost, or I'll battle you out the door." *(HARSH +1)* → **GRUNT (CLIPBOARD):** "Fine! FINE! I'll go be efficient somewhere else!"
> **BATTLE (either choice, he insists on "one battle, for the paperwork"):** Grunt Clipboard (Early: Bundlet Lv 18, Rollbeet Lv 18 / Mid: Bundlet Lv 30, Clumpbeet Lv 32 / Late: Bundlebloom Lv 45, Cosmobeet Lv 46)
> **GRUNT (CLIPBOARD) (if you win):** Paperwork... complete. Ugh. Fine.
> **MAYOR CLOVER:** The Bundlets trust you now. They left you a note. Look.
> *(The note is a drawing of a Bundlet holding six different things: a berry, a flower, a fish, a berry, a flower, a fish.)*
> **MAYOR CLOVER:** I think it means: give a Bundlet six different gifts, and it'll bloom. Berries, flowers or fish. Any six, as long as they're all different!

**Result:** room prizes as above; at 4 rooms, 1 Gilded Ink and the Harvest Hollow Bus (a fast route to Turbo Loop). Sets `RES_HALL`. A **Bundlet** (Lv 25+) that has been given 6 different berries, flowers or fish (from the Bag, via "Give") Ascends into **Bundlebloom** right away. Bundlets now come out more often around the hall.

---

#### RES-S17: "The Goose Is Loose"
**Type:** Side (Honkgoose chase)
**Where:** Harvest Hollow   **Trigger:** Gardener Prim shouts "Honestly!" in her garden   **Needs:** `RES_TWIST`
**Reward:** a chance to catch **Honkgoose**, the **Garden Key** (opens Prim's shed: 1 Gilded Ink, 1 chest-free prize box with 1,000 coins), Prim's Straw Hat (decoration).

> **GARDENER PRIM:** Honestly! HONESTLY! That goose!
> **GARDENER PRIM:** It took my key. Then my rake. Then my sandwich. Then my other key.
> **GARDENER PRIM:** It's a menace. A white, flapping menace. With a hat. It stole the hat too.
> **TIPS:** TIP: That's a Honkgoose. TIP: It's not evil. TIP: It's just very, very rude.
> **GARDENER PRIM:** Catch it! Please! And honestly, if you can, get my key back.

> *(Chase minigame through Harvest Hollow. The Honkgoose runs, grabs an item, and drops a different one.)*
> *(It honks at every corner. To corner it: ring the bell in the market, it runs toward the noise; close the pond gate; then trap it behind the Community Hall.)*
> **HONKGOOSE:** *HONK.* *(It drops the rake and picks up a radish.)*
> **VILLAGER (FARMER OATS):** It took my radish! Why does it want a radish? It doesn't even eat radishes!
> *(Cornered behind the hall, the goose puffs up and hisses.)*
> **BATTLE:** Wild Honkgoose (Early Lv 16 / Mid Lv 30 / Late Lv 46). It can be Inked. It has the key in its beak.

> **{PLAYER} chooses (after the battle, caught or not):**
> - Give the goose a bread crust from your bag and gently take the key. *(KIND +1)* → *(The goose drops the key and eats the crust. It looks almost sorry. Almost.)*
> - Grab the key and shoo it into the pond. *(HARSH +1)* → *(SPLASH. The goose floats there, glaring at you forever.)*
> **GARDENER PRIM:** My key! Oh, thank you. Honestly, I could cry. I won't. But I could.
> **GARDENER PRIM:** Here's the other key. To my shed. Take what's in there. I'll be weeding. Peacefully.
> **GARDENER PRIM:** That goose won't grow up into anything, you know. It's already exactly as rude as it'll ever be.

**Result:** a chance to catch **Honkgoose** (single stage; it re-spawns in Harvest Hollow afterward and steals a random cheap item from your bag if it wins a wild battle; you get it back at Prim's). Gets the Garden Key and Prim's Straw Hat.

---

#### RES-S18: "Tower Toppler"
**Type:** Side (Slingpuff)
**Where:** Harvest Hollow, the Tower Cliffs   **Trigger:** Talk to Tower Topper Tucker by his wobbly tower   **Needs:** `RES_TWIST`
**Reward:** a gift **Slingpuff** (Lv 12), 1 Fine Ink, the Tower Tally (shows `RES_TOWERS` on the Stats tab early, before the Stat Tracker).

> *(A cliff with three wooden slingshots. On the far ledge, wobbly towers of planks. Little green hogs in hard hats sit on top, eating eggs. They're painted wooden hog figures.)*
> **TOWER TOPPER TUCKER:** Look at 'em. Wobbly. Gorgeous. I build 'em. Then I knock 'em down.
> **TOWER TOPPER TUCKER:** Not with my hands. With puffins! Slingpuffs! Grumpy little cannonballs.
> **SLINGPUFF:** *(sits in the slingshot, glaring, eyebrows down)*
> **TOWER TOPPER TUCKER:** They're always grumpy. Somebody stole their eggs once. They never got over it.
> **TOWER TOPPER TUCKER:** Wanna try? Pull back. Aim. Let go. *FWOOMP.*

> *(Minigame: three shots to knock down a tower. Hit the base for big wobbles. Hit the hogs for points.)*
> **TOWER TOPPER TUCKER (if you topple it):** TIMBERRR! Look at that collapse! Art!
> **TOWER TOPPER TUCKER (if you miss):** It's still standing. It's mocking you. Again!
> **TOWER TOPPER TUCKER:** Here's the deal. A Slingpuff that knocks down fifty towers turns into a Towerpuff. Big, round, furious.
> **TOWER TOPPER TUCKER:** In battle, a "tower" is any win where its last hit was a physical move. Smack, smack. Fifty smacks.
> **TOWER TOPPER TUCKER:** Here, take this one. She's been glaring at me all morning. She likes you. I can tell. She's glaring less.

> **BATTLE (optional, Tucker's challenge):** Tower Topper Tucker (Early: Slingpuff Lv 14, Towerpuff Lv 18 / Mid: Towerpuff Lv 32, Ridermoa Lv 30 / Late: Towerpuff Lv 46, Goldmoa Lv 47)
> **TUCKER (if you win):** Toppled! By you! I've never been the tower before! It's great!

**Result:** gets a **Slingpuff** (Lv 12) and the Tower Tally. A **Slingpuff** with 50 tower wins (`RES_TOWERS`) Ascends into **Towerpuff** right away. The slingshot minigame can be replayed for 100 coins per tower.

---

#### RES-S19: "Holy Water, Candle Light"
**Type:** Side (Whipgoose)
**Where:** Checkpoint Keep chapel, then the Candle Stair tower at night   **Trigger:** Talk to Sister Candela after dark   **Needs:** `RES_SEAL_3`
**Reward:** **Holy Flask**, 1 Gilded Ink.

> *(A tiny stone chapel. Hundreds of candles. A nun in a blue habit lights one more.)*
> **SISTER CANDELA:** Come in, traveler. One candle for every visitor. That's yours. See? It's a happy one.
> **SISTER CANDELA:** Can I ask a favor? Our Candle Stair has gone dark. All the way up.
> **SISTER CANDELA:** Bats. Pixel bats. And a big grumpy one at the top. They blew out every candle.
> **SISTER CANDELA:** The Whipgooses used to guard that stair. Brave little hunters. Now they're scared too.
> **SISTER CANDELA:** Take this flask of chapel water. Sprinkle it on each candle stand and they'll relight.

> *(The Candle Stair: a winding tower. Crack the candle stands to make them glow again. Each one may drop a coin, a Fine Ink, or a wild Whipgoose.)*
> *(Pixel bats swoop. If they touch you, you hop back down three steps.)*
> **TIPS:** TIP: Light makes the bats go away. TIP: Light everything. TIP: Be a lamp.
> *(At the top: a big bat with a silly cape, upside down on a chandelier.)*
> **COUNT FLAPWELL:** Who dares light my stair? I liked it dark! Dark is moody! Dark is my aesthetic!
> **BATTLE:** Count Flapwell (Early: Beamzing Lv 22, Whipgoose Lv 21 / Mid: Swoopfly Lv 34, Chainmongo Lv 35 / Late: Captivore Lv 48, Nightbane Lv 49)
> **COUNT FLAPWELL (if you win):** Fine! Light it! I'll just... wear sunglasses.

> **{PLAYER} chooses:**
> - "You can stay if you share the stair. Dark corners for you, candles for everyone else." *(KIND +1)* → **COUNT FLAPWELL:** "...A dark corner? Of my own? That's... thoughtful. I'll allow it."
> - "Out. This stair isn't yours." *(HARSH +1)* → **COUNT FLAPWELL:** "Ugh! Fine! I'll go haunt the Static Manor! It's moodier anyway!"
> **SISTER CANDELA:** You did it. Look, the whole tower's glowing. I can see it from here.
> **SISTER CANDELA:** Keep the flask. It refills itself every night.
> **SISTER CANDELA:** If you have a Chainmongo, bring it back up the Keep at night, with the flask, and let it level up.
> **SISTER CANDELA:** The candle-light will remind it who it is. A hunter of the night. A guardian.

**Result:** gets the **Holy Flask** and 1 Gilded Ink. A **Chainmongo** that levels up in Checkpoint Keep at night while holding the Holy Flask Ascends into **Nightbane**. Whipgoose now appears on the Candle Stair every night. (If you were harsh, Count Flapwell shows up later as a trainer in Static Manor, same team +2 levels.)

---

#### RES-S20: "The Painted Sunrise"
**Type:** Side (Inkfox)
**Where:** Harvest Hollow Shrine Meadow   **Trigger:** Talk to Painter Sumi in the daytime   **Needs:** `RES_SEAL_2`
**Reward:** **Sun Brush**, 1 Gilded Ink, 3 Pixel Ink.

> *(A meadow with a small shrine. Above it, a patch of sky has been erased: a white square where the sun should rise.)*
> **PAINTER SUMI:** Sit. Breathe. Look at the sky. Tell me what's missing.
> **{PLAYER} chooses:**
> - "The sun." → **PAINTER SUMI:** "Yes. Good eyes."
> - "A big square of sky." → **PAINTER SUMI:** "Also yes. Two good eyes."
> **PAINTER SUMI:** The Redactors took the sunrise. Here, it's painted every morning. By hand.
> **PAINTER SUMI:** My brush was the sun's brush. They snapped it. Now the mornings come late and grey.
> **PAINTER SUMI:** But the white fox kits still paint. Little Inkfoxes. Their tails are brushes.
> **PAINTER SUMI:** Follow their ink prints. Find the three pieces of my brush.

> *(Follow inky paw prints through the meadow. Each set leads to a brush piece guarded by a wild Inkfox.)*
> **BATTLE (x3):** Wild Inkfox (Early Lv 18 / Mid Lv 30 / Late Lv 45). After each battle, the fox drops a brush piece, caught or not.
> **PAINTER SUMI:** The handle. The ferrule. The bristles. Slow line. Then light.
> *(Minigame: trace a glowing circle in the sky with the cursor in one smooth stroke. The white square fills with gold.)*
> *(The sun rises. Flowers bloom in a ring around the shrine.)*
> **PAINTER SUMI:** There. A morning. Not a great one. A good one. Good is enough.
> **PAINTER SUMI:** Take the brush. I'll carve a new one. A Brushkit at Lv 44 or more can hold the sun with it.
> **PAINTER SUMI:** And remember: Inkfoxes only grow up in daylight. Twenty-four, in the sun. That's their way.

**Result:** gets the **Sun Brush** (Brushkit → Solarbrush, Lv 44+), 1 Gilded Ink and 3 Pixel Ink. An **Inkfox** that reaches Lv 24 during the day Ascends into **Brushkit** (Sumi's tip). Inkfoxes now appear a little more often in the Shrine Meadow.

---

#### RES-S21: "The Broken Hilt"
**Type:** Side (Newtknight, gear)
**Where:** The Lag Temple entrance hall, then a time portal in Checkpoint Keep's moat   **Trigger:** Talk to Chronicler Tock with a Newtknight-line Echo in the party   **Needs:** `RES_SEAL_3`
**Reward:** **Hero Medal**, **Checkpoint Greaves** (Bottom), 1 Gilded Ink.

> *(A clockwork man made of brass gears sits by the temple door, writing in a huge book.)*
> **CHRONICLER TOCK:** Tick. Ah. A visitor. Tock. I am Tock. I write. Down. Everything.
> **CHRONICLER TOCK:** Tick. Your little newt. With the broken sword. I know that sword. Tock.
> **CHRONICLER TOCK:** Long ago, a knight was cursed into a newt. Tick. He saved the Reach anyway.
> **CHRONICLER TOCK:** His sword broke. His medal was lost. In time. Tock. Literally. In time.
> **CHRONICLER TOCK:** The moat portal opens at noon. It goes back four hundred years. Tick. Fetch the medal.

> *(At noon, a swirl of blue light opens in the moat. Step in. The Keep is new and shiny. Everyone dresses in old-fashioned clothes and speaks politely.)*
> **OLD-TIME GUARD:** Hark! A stranger in strange garb! Art thou... wearing sunglasses? *(if wearing Pixel Shades)*
> **OLD-TIME GUARD:** The hero newt's medal? Yon tournament prize! Win the tourney, win the medal.
> **BATTLE:** Tourney Knight Sir Gallant (Early: Newtknight Lv 24, Whipgoose Lv 24 / Mid: Bladenewt Lv 35, Chainmongo Lv 35 / Late: Bladenewt Lv 49, Nightbane Lv 49, Paladion Lv 49)
> **SIR GALLANT (if you win):** Well struck! The medal is thine! Er. Yours. I'm practicing my old-timey talk.

> *(As you take the medal, a young knight in a dented helmet runs up, out of breath.)*
> **YOUNG KNIGHT WADE:** That medal! I was going to win it! I trained all year! I was late! I'm always late!
> **{PLAYER} chooses:**
> - "Here. You can hold it first. Let's go show the town together." *(KIND +1)* → **YOUNG KNIGHT WADE:** "Truly? Then I'll pass it on, someday. To whoever needs it. To you, maybe." *(He gives it back at the portal.)*
> - "Should've been on time." *(HARSH +1)* → **YOUNG KNIGHT WADE:** "...Aye. I should have. I'll train harder." *(He walks away sad.)*
> *(Back in the present. Tock ticks very fast.)*
> **CHRONICLER TOCK:** Tick tick tick! You did it. And look. The book wrote itself a new page. Tock.
> **CHRONICLER TOCK:** "A young knight named Wade grew up to be the newt's best friend." *(if kind)*
> **CHRONICLER TOCK:** "A young knight named Wade was never late again." *(if harsh)*
> **CHRONICLER TOCK:** Use the medal here. In the temple. Tick. Your Bladenewt will remember what it was.
> **CHRONICLER TOCK:** And take these leg plates. Old armor from the tourney. Tock. They fit you. Odd.

**Result:** gets the **Hero Medal** (use it on a **Bladenewt** inside the Lag Temple → **Valornewt**), the **Checkpoint Greaves** and 1 Gilded Ink. A **Newtknight** Ascends into Bladenewt at Lv 28 as normal. The moat portal stays open at noon for rematches with Sir Gallant (+3 levels).

---

#### RES-S22: "The Champ Ladder"
**Type:** Side, multi-battle (Jabrat, gear)
**Where:** The Combo Tower lobby ring   **Trigger:** Talk to Bell Belinda   **Needs:** `RES_M05`
**Reward:** **Combo Wristband** (Accessory), 2,000 coins, the Champ Belt (decoration).

> *(A boxing ring in the middle of a fancy lobby. A woman in a bow tie dings a tiny bell.)*
> **BELL BELINDA:** *DING!* Ladies, gentlemen and Echoes! Welcome to the Champ Ladder! *DING!*
> **BELL BELINDA:** Four champions! Each one bigger and sillier than the last! *DING!*
> **BELL BELINDA:** Little fighters climb the ladder. Big fighters fall down it. Usually loudly.
> **BELL BELINDA:** Special rule: Jabrat-line Echoes love an underdog fight.
> **BELL BELINDA:** If one of them beats a trainer whose lead Echo is 15 levels higher? Big things happen. *DING!*

**Rung 1:**
> **BIG MO LUNCHBOX:** I'm Big Mo! I eat a whole lunchbox before every fight! Including the box!
> **BATTLE:** Big Mo Lunchbox (Early: Coatrhino Lv 22 / Mid: Coatrhino Lv 36 / Late: Tyrhino Lv 50)
> **BIG MO (if you win):** Ow! I'm going to go eat my feelings! They taste like ham!

**Rung 2:**
> **BARON VON BRICK:** I am the Baron! My punches are like bricks! My jokes are also like bricks! Heavy!
> **BATTLE:** Baron Von Brick (Early: Girderwomb Lv 24, Pebblox Lv 22 / Mid: Kegtyrant Lv 38, Gemfist Lv 36 / Late: Kegtyrant Lv 52, Titanox Lv 50)
> **BARON VON BRICK (if you win):** Crumbled! Like a... brick! I said it was a brick joke!

**Rung 3:**
> **SOGGY SAMSON:** They call me Soggy Samson! Because I sweat! A lot! Please don't stand in the front row!
> **BATTLE:** Soggy Samson (Early: Diveatee Lv 25, Blobslug Lv 23 / Mid: Diveatee Lv 38, Chainslug Lv 36 / Late: Guardatee Lv 52, Combudi Lv 50)
> **SOGGY SAMSON (if you win):** I'm going to go dry off. It'll take a week.

**Rung 4, the Champ:**
> **KING KAPOW:** KING! KAPOW! The undefeated! The unbreakable! The un... un... I forgot the third one!
> **BATTLE:** King Kapow (Early: Tyrhino Lv 34, Rampstoat Lv 33 / Mid: Tyrhino Lv 46, Rampstoat Lv 46, Titlerat Lv 45 / Late: Mutarhino Lv 58, Rampstoat Lv 57, Titlerat Lv 57). *(His lead is always 10 or more levels above Early-tier players: the perfect underdog fight.)*
> **KING KAPOW (if you win):** KAPOW... that's the sound of me falling down. I'm fine. I'm a big softie, really.

> **BELL BELINDA:** *DING DING DING!* A new champ! Your name on the ladder! In glitter!
> **BELL BELINDA:** Take the Combo Wristband. Brawl and Ki Echoes train faster wearing that near them.
> **BELL BELINDA:** Now, a question. The champ's belt. King Kapow's held it ten years. He's crying into a towel.
> **{PLAYER} chooses:**
> - "Let King Kapow keep the belt. I'll keep the memory." *(KIND +1)* → **KING KAPOW:** "You... you'd let me? I'll train you a Jabrat someday! The best one!" *(You get a replica belt.)*
> - "I won it. It's mine." *(HARSH +1)* → **KING KAPOW:** "...Fair. Fair's fair. Wear it proud, champ." *(You get the real belt. It's very heavy.)*
> **BELL BELINDA:** Either way, the Champ Belt's a trophy for your room. *DING!*

**Result:** gets the **Combo Wristband**, 2,000 coins and the Champ Belt (decoration). An **Uppercat** that wins a battle against a trainer whose lead Echo is 15+ levels higher than it Ascends into **Titlerat** after that battle. The Champ Ladder resets every Saturday with teams +2 levels. Jabrat appears in the lobby ring after this quest.

---
#### RES-S23: "Ten Floors Up" (the Combo Tower)
**Type:** Side, dungeon (Jabrimp line both ways, Stingnin)
**Where:** The Combo Tower, floors 1 to 10   **Trigger:** Take the lift from the lobby   **Needs:** `RES_M05`
**Reward:** move disc **Chain Yank**, 3,000 coins, Master Ruo's Sash (decoration). Sets `RES_TOWER_CLEAR`.

> *(Each floor is a different practice dojo: a bamboo roof, a city rooftop, a train car, a rainy dock. A fighter waits on each.)*
> **TIPS:** TIP: Ten floors. TIP: Ten fights. TIP: The elevator music is VERY dramatic.

**Floors 1-9 (one battle each; levels go up by 1 every floor):**
| Floor | Trainer | Team (Early / Mid / Late) | Line |
|---|---|---|---|
| 1 | Blackbelt Benji | Jabrimp 14 / Pulseshrimp 28 / Risingshrimp 42 | "Hi-YAH! That was my whole move." |
| 2 | Rooftop Rana | Jabrat 15, Chargelet 15 / Uppercat 29, Raidrooster 29 / Titlerat 43, Raidrooster 43 | "The wind's at my back! It's cold! Let's go!" |
| 3 | Twin Fists Tia & Tob | Double battle: Jabrimp 15, Jabrat 15 / Pulseshrimp 29, Uppercat 29 / Risingshrimp 44, Titlerat 44 | "We share one brain cell! It's very strong!" |
| 4 | Train-Top Toshi | Stingnin 17 / Stingnin 30, Riptoat 30 / Chainhornet 45, Shredstoat 45 | "Next stop: your defeat! Mind the gap!" |
| 5 | Dockside Dara | Blobslug 17, Drillatee 18 / Chainslug 31, Diveatee 31 / Combudi 46, Guardatee 46 | "Splash fight! Bring a towel!" |
| 6 | Shadow Kid Skulk | Boxtortle 19 / Sneaktortle 32, Stingnin 32 / Ghosttortle 47, Chainhornet 47 | "You didn't see me. Okay, you did. Battle!" |
| 7 | Iron Shin Ilse | Riptoat 20, Plateram 20 / Shredstoat 33, Visoram 33 / Rampstoat 48, Ringram 48 | "My shins are iron! Please don't kick them, it still hurts!" |
| 8 | The Hooded Hornet | Stingnin 22, Chainhornet 25 / Chainhornet 35, Chainhornet 35 / Hellhornet 49, Chainhornet 49 | "Hello... I am... the Hornet... I buzz... slowly..." *(he is very polite, he just talks slowly)* |
| 9 | Coach Kessa | Pulseshrimp 24, Uppercat 24, Ridermoa 23 / Risingshrimp 36, Titlerat 36, Ridermoa 35 / Masterimp 50, Titlerat 50, Goldmoa 49 | "Good form! Bad form! I'm grading you!" |

**Hooded Hornet's tip (after you beat him):**
> **HOODED HORNET:** Your... Chainhornet. Wants to... finish. Strong.
> **HOODED HORNET:** Knock out... their last Echo... in one hit... from full health. That's... a finisher.
> **HOODED HORNET:** Then take it... to the broken fields. The Glitch Fields. Level it... there. It burns... bright.

**Floor 10, Master Ruo:**
> *(A quiet room at the top. Paper walls. A waterfall pours past the window. An old mantis shrimp sits in a faded gi.)*
> **MASTER RUO:** You... climbed... all the way up. Good. Sit. Slowly. This floor is slow.
> **MASTER RUO:** Everyone climbs this tower fast. Fast, fast, fast. Punch, punch, punch.
> **MASTER RUO:** Then they reach me, and I ask them one thing. Why do you fight?
> **{PLAYER} chooses:**
> - "To get stronger with my Echoes." → **MASTER RUO:** "Good. Together is the only strong that lasts."
> - "To win." → **MASTER RUO:** "Hm. Winning is a fine place to visit. A hard place to live."
> - "For fun!" → **MASTER RUO:** *(He laughs. It sounds like rain.)* "Best answer this year."

> **MASTER RUO:** Every fighter has two roads. The calm one and the angry one.
> **MASTER RUO:** A Risingshrimp who trains with a friend's heart, on the racetrack, twenty wins at full Bond... becomes a Master. Calm as water.
> **MASTER RUO:** But a Risingshrimp who loses, and loses, and loses again, three in a row...
> **MASTER RUO:** Then at midnight, at forty-five, it may let the anger in. A dark power. Very strong. Very lonely.
> **MASTER RUO:** Both roads are real. I will not choose for you. Now. Show me your road.
> **BATTLE:** Master Ruo (Early: Pulseshrimp Lv 26, Jabrat Lv 25, Stingnin Lv 26 / Mid: Risingshrimp Lv 40, Titlerat Lv 39, Chainhornet Lv 40, Raidrooster Lv 39 / Late: Masterimp Lv 54, Darkshrimp Lv 54, Titlerat Lv 53, Hellhornet Lv 54)
> *(Special rule: Ruo's Echoes always move last, but hit hard. TIPS: "TIP: He's slow on purpose. TIP: Don't get greedy.")*
> **MASTER RUO (if you win):** Ah. A good fight is a good conversation. Thank you for talking with me.
> **MASTER RUO (if you lose):** Rest. Breathe. Climb again. The tower will wait. I will wait.
> **MASTER RUO:** Take this. Chain Yank. A heavy move. Pulls the foe off balance.
> **MASTER RUO:** If you ever lose three in a row, don't be ashamed. Come and sit with me. Then decide.

**Result:** gets the **Chain Yank** disc (move tutor stand on floor 10 teaches it again for 1 Pixel Ink), 3,000 coins and the Sash. Sets `RES_TOWER_CLEAR`. Jabrimp and Stingnin now appear on the tower's practice mats. Master Ruo explains both Risingshrimp roads: 20 Turbo Loop wins at max Bond → **Masterimp**; or 3 losses in a row, then Lv 45 at midnight → **Darkshrimp**. Hooded Hornet explains **Chainhornet → Hellhornet**.

---

#### RES-S24: "Raid Night"
**Type:** Side (Chargelet, gear)
**Where:** The Raid Hall, Checkpoint Keep   **Trigger:** Read the raid board   **Needs:** `RES_SEAL_3`
**Reward:** **Checkpoint Helm** (Head), 5 Raid Tokens, 1,500 coins. Sets `RES_RAID`.

> *(A big hall with banners and long tables. A man in armor stands at a chalkboard covered in arrows, circles and the word PLAN underlined three times.)*
> **RAID LEADER BRAM:** Okay team. Tonight we fight the Crystal Wyrm. In the cave behind the hall.
> **RAID LEADER BRAM:** Here's the plan. Step one: we sneak in. Step two: we wait for my signal.
> **RAID LEADER BRAM:** Step three: the healers go left, the tanks go right, and on "go" we all...
> *(The door bursts open. A tiny chick in a bucket helmet zooms through the hall.)*
> **BRAVE BARNABY:** BAAAAAARNABYYYYYY!
> *(He charges straight past the board and into the cave. A crash. Then a roar. Then more crashing.)*
> **RAID LEADER BRAM:** ...Every. Single. Time.

> **RAID LEADER BRAM:** That's Barnaby. And Sir Cluckington, his Chargelet. They charge in. Before the plan.
> **RAID LEADER BRAM:** Every raid, he charges, the whole team runs in after him, and we all wipe.
> **RAID LEADER BRAM:** You. New face. Help me save him. Or at least... hm. Help me finish the raid.
> *(The raid is a short cave walk with two double battles alongside Bram, then the boss.)*
> **BATTLE (double, with Bram):** Crystal Imps (Early: Snoutle Lv 22, Vectink Lv 22 / Mid: Cubesnoot Lv 34, Wedgecuttle Lv 35 / Late: Cubesnoot Lv 48, Hyperspacid Lv 49). Bram uses Paladion and Plateram (or Crusalion and Ringram at Mid/Late).
> *(At the end, Barnaby is stuck on top of a giant crystal dragon, holding on to one horn, still yelling his own name.)*
> **BATTLE (raid boss, double with Bram):** Crystal Wyrm (Early Lv 30 / Mid Lv 42 / Late Lv 55). Bram's call every 3 turns: "Everyone, guard!" If the player guards that turn, the Wyrm's big crystal breath does half damage.
> **RAID LEADER BRAM (if you win):** We... we did it! We followed a plan! Mostly! I'm going to frame this chalkboard!

> **BRAVE BARNABY:** Did you see me?! I charged! So brave! I'm the bravest!
> **{PLAYER} chooses:**
> - "You were brave. Next time, be brave together with the team." *(KIND +1)* → **BRAVE BARNABY:** "Together? ...Like a group charge? Oh, that's even louder! I love it!"
> - "You nearly got everyone hurt." *(HARSH +1)* → **BRAVE BARNABY:** "...Oh. I didn't think about that. I'll... think next time. Maybe. Probably."
> **RAID LEADER BRAM:** Here. Raid loot. A helm, from the Keep's old armory. You earned it.
> **RAID LEADER BRAM:** And Raid Tokens. The Guildmistress in the Class Hall takes those.
> **BRAVE BARNABY:** Psst. Chargelets get stronger when they charge first. Use the first move every turn, win, do it twenty-five times. Then BOOM. Rooster knight!

**Result:** gets the **Checkpoint Helm** (one piece of the Checkpoint set), 5 Raid Tokens and 1,500 coins. Sets `RES_RAID`. A **Chargelet** with 25 first-move wins (`RES_FIRSTMOVE`) Ascends into **Raidrooster** right away. The Crystal Wyrm raid repeats every Friday night (3 Raid Tokens each time).

---

#### RES-S25: "Hellforge"
**Type:** Side (Riptoat)
**Where:** The Deep Mine, the new 4th floor (the Lava Floor)   **Trigger:** Talk to Forge Warden Ignis at the bottom ladder   **Needs:** `RES_SEAL_4` (Light)
**Reward:** **Hellforge Shard**, 1 Gilded Ink, 2,000 coins.

> *(A deep, hot floor. Rivers of decorative lava. Smoke in thick pixel puffs. A grumpy smith works an anvil.)*
> **FORGE WARDEN IGNIS:** Hmph. Visitors. Fine. Don't touch the lava. It's decorative, but it's MY decoration.
> **MINER MOXIE (if `RES_SEAL_2`, from the ladder):** SEE? DECORATIVE! I TOLD YOU!
> **FORGE WARDEN IGNIS:** Hmph. Fine. Yes. I'm Ignis. I keep the Hellforge. Hottest forge in the Reach.
> **FORGE WARDEN IGNIS:** Grump Imps got in. Little red fuzzballs with horns. They steal my coals and blow raspberries.
> **FORGE WARDEN IGNIS:** And the Riptoats came down to fight them. Angry little things. Good angry. Useful angry.
> **FORGE WARDEN IGNIS:** Clear the imps out. Three nests. Fine. Go.

> *(Light the dark tunnels. Three imp nests. Each nest: a battle against a pack of giggling Grump Imp trainers.)*
> **GRUMP IMP:** Pbbbbt! *(It's a raspberry.)* We're very scary! Rawr! Please be scared!
> **BATTLE (x3):** Grump Imp Packs (Early: Riptoat Lv 24, Embraven Lv 24 / Mid: Shredstoat Lv 36, Runraven Lv 35 / Late: Rampstoat Lv 50, Boonraven Lv 49)
> **GRUMP IMP (if you win):** Okay okay we're going! We'll go blow raspberries upstairs!
> **MINER MOXIE (from far above):** NOT UP HERE YOU WON'T!

> **FORGE WARDEN IGNIS:** Hmph. Clean. Good. Fine. Here.
> *(He pulls a glowing red shard from the forge. It hums.)*
> **FORGE WARDEN IGNIS:** Hellforge Shard. A Shredstoat holding it at forty-five gets its own blade. A wrist blade. Very angry. Very fine.
> **FORGE WARDEN IGNIS:** I'll forge another every week. Fine. Don't make it a habit. Make it a small habit.

**Result:** gets the **Hellforge Shard** (a Shredstoat that reaches Lv 45 holding it Ascends into **Rampstoat**), 1 Gilded Ink and 2,000 coins. Riptoat appears on the Lava Floor. Ignis forges a new Hellforge Shard every Monday (one at a time). The Lava Floor also has a 5th Ore Block vein (30 more Ore Blocks, regrows daily).

---

#### RES-S26: "Nobody Home at Static Manor"
**Type:** Side, dungeon (Stalkhorn)
**Where:** Static Manor, east of Checkpoint Keep   **Trigger:** Knock on the manor's front door   **Needs:** `RES_SEAL_3`
**Reward:** **Virus Vial** (from the locked lab), 1 Gilded Ink, Manor Key (shortcut). Sets `RES_MANOR`.

> *(A tall pixel mansion on a hill. Thunder that's just a sound effect. A sign: "WELCOME. PLEASE WIPE YOUR FEET. PLEASE ALSO BE BRAVE.")*
> **CARETAKER GLOAM:** *(creeeeak)* Oh. Sorry. That was the door. *(creeeak)* That was me. Sorry.
> **CARETAKER GLOAM:** I'm Gloam. I look after the manor. Nobody lives here. Except the things that do.
> **CARETAKER GLOAM:** There's a lab in the basement. Old Dr. Fizz's lab. He left in a hurry.
> **CARETAKER GLOAM:** He left a sample in there. A glowing green one. Very powerful. Very sealed.
> **CARETAKER GLOAM:** The Redactors want it. I don't want them to have it. Would you fetch it first?
> **CARETAKER GLOAM:** Oh. And there's a big fellow in a long coat. He'll follow you. Don't run. He's slow. Very slow. Very persistent.

> *(Explore the manor. Puzzles: a piano that opens a door when you play three notes, a painting with a key behind it, a clock that must be set to 3:00.)*
> *(Every few rooms, heavy footsteps. THOOM. THOOM. A grey Coatrhino in a trench coat and hat ducks through the door behind you.)*
> **TIPS:** TIP: It's following us. TIP: Don't panic. TIP: I'm panicking a little.
> *(If you turn and face it, a battle starts. If you keep going, it steps back out of the room and appears again two rooms later.)*
> **BATTLE (optional, repeatable):** The Coat (Coatrhino Early Lv 26 / Mid Lv 35 / Late Lv 48). *(It can't be Inked. It just tips its hat after losing.)*

> *(The basement lab. Bubbling tubes. A locked case. Inside: a sealed vial glowing soft green.)*
> *(Two grunts with flashlights are already trying to open it.)*
> **GRUNT (FLASHLIGHT A):** It won't open! It's got a lock AND a password!
> **GRUNT (FLASHLIGHT B):** The password's on a sticky note. On the lock. It says "password."
> **BATTLE:** Redactor Grunts (Early: Stalkhorn Lv 24, Animabadger Lv 24 / Mid: Coatrhino Lv 36, Showbadger Lv 36 / Late: Tyrhino Lv 50, Nightbadger Lv 50)
> **GRUNT (FLASHLIGHT B) (if you win):** Okay! It's yours! This place is too creaky for me!
> *(As you take the vial: THOOM. THOOM. The Coat stands in the doorway. It takes off its hat. It bows.)*
> **CARETAKER GLOAM:** He was guarding it the whole time. He wanted someone kind to take it away. *(creeeak)* That was me, sorry.
> **CARETAKER GLOAM:** That sample makes a Tyrhino grow even bigger. Lv 55 or more. Its heart glows. Use it carefully.
> **CARETAKER GLOAM:** Here's the Manor Key. Come back any time. I'll leave the creaks on for you.

**Result:** gets the **Virus Vial** (Tyrhino → Mutarhino, Lv 55+), 1 Gilded Ink and the Manor Key. Sets `RES_MANOR`. Stalkhorn appears in the manor halls. Caretaker Gloam's tip: "A Coatrhino grows up at night. Thirty-eight, under the moon." The lab makes a new Virus Vial every full moon.

---

#### RES-S27: "When the Siren Sings"
**Type:** Side (Fogmantis)
**Where:** Greyfog Lane, behind Static Manor   **Trigger:** Hear the siren at midnight   **Needs:** `RES_MANOR`
**Reward:** the Siren Bell (key item: rings the siren once a day, any time), 1 Gilded Ink.

> *(A whole little town lost in fog. Every shop says CLOSED. At the end of the lane, a rusty tower. At midnight, a long siren wails.)*
> *(When the siren plays, the fog turns grey-orange and the walls look rusty for a minute. Then it all goes back.)*
> **BELLRINGER OTTOLINE:** Oh! You heard it. Most people run. Sorry. It's loud. I'm Ottoline.
> **BELLRINGER OTTOLINE:** I ring the siren at midnight. So the town remembers it used to be a town.
> **BELLRINGER OTTOLINE:** When it rings, the mantis hatchlings come out of the fog. In their little iron helmets.
> **BELLRINGER OTTOLINE:** The big ones grow up when the siren plays. That's the only time.
> **BELLRINGER OTTOLINE:** But the Redactors cut the siren's rope. I can't reach the bell anymore.

> *(Climb the rusty tower: three ladders, two broken ones that need Climb. At the top, a big grey mantis in a cage-helm is sitting on the bell.)*
> **BATTLE:** Old Headsmantis, the Bell's Guardian (Early Lv 32 / Mid Lv 42 / Late Lv 54). It can't be Inked.
> **TIPS (during battle):** TIP: It's not attacking the bell. TIP: It's guarding it. TIP: From us. Hm.
> *(After the battle, it drags its huge rusty anchor aside. Under it, a nest of tiny Fogmantis hatchlings.)*
> **{PLAYER} chooses:**
> - "We'll tie the rope around the nest, not through it. Everyone stays." *(KIND +1)* → *(The big mantis lowers its helm. It lets you work.)*
> - "Move the nest. We need the bell." *(HARSH +1)* → *(You carry the nest to a lower ledge. The big mantis follows it, grumbling in rusty clanks.)*
> *(You tie a new rope. Ottoline pulls it. The siren wails, softer, almost like a song.)*
> **BELLRINGER OTTOLINE:** It sounds... nicer? Like it's singing. Here. This little bell rings the big one. Any time, once a day.
> **BELLRINGER OTTOLINE:** Ring it, and the siren plays for one minute. A Cagemantis at forty-six or more can grow while it plays.
> **BELLRINGER OTTOLINE:** And the fog never leaves Greyfog Lane. So little Fogmantis can grow up here any time. Twenty-six, in the fog.

**Result:** gets the **Siren Bell** and 1 Gilded Ink. A **Fogmantis** that reaches Lv 26 in fog (Greyfog Lane is always foggy; any fog weather in any Realm also counts) Ascends into **Cagemantis**. A **Cagemantis** (Lv 46+) that levels up while the siren plays (midnight, or one minute after using the Siren Bell in Greyfog Lane) Ascends into **Headsmantis**.

---

#### RES-S28: "Shield Wall"
**Type:** Side (Plateram)
**Where:** The Orbit Deck armory   **Trigger:** Talk to Quartermaster Hex   **Needs:** `RES_SEAL_3`, `RES_ORBIT` (the Orbit Deck reached; see RES-E26)
**Reward:** **Shield Core** (held item), 1 Gilded Ink.

> *(Rows of lockers. A tall woman in grey armor counts helmets. She doesn't look up.)*
> **QUARTERMASTER HEX:** Name. Rank.
> **{PLAYER} chooses:**
> - "{PLAYER}. Echoweaver." → **QUARTERMASTER HEX:** "Good. Short."
> - "Uh... I'm just visiting?" → **QUARTERMASTER HEX:** "Visitor. Fine."
> **QUARTERMASTER HEX:** Shields broken. All. Need cores.
> **QUARTERMASTER HEX:** Cores in hangar. Behind drones. Fetch. Bonus: core for you.
> *(The hangar: three practice drone battles. Each drone is a trainer battle against a robot pilot who only says "BEEP.")*
> **BATTLE (x3):** Drone Pilots (Early: Plateram Lv 22, Hoverbel Lv 22 / Mid: Visoram Lv 34, Jetcatfin Lv 34 / Late: Ringram Lv 48, Boltcatfin Lv 48)
> **DRONE PILOT (if you win):** BEEP. *(It sounds disappointed.)*
> **QUARTERMASTER HEX:** Cores. Good. Here. Yours.
> *(A glowing teal disc, like a tiny force field in a pocket.)*
> **QUARTERMASTER HEX:** Ringram. Fifty wins. Hold core. Level. Legend.
> **TIPS:** TIP: Translation: a Ringram with 50 wins, holding this, becomes a Legionram when it levels up. TIP: She talks like a password.
> **QUARTERMASTER HEX:** ...Pop-up. Good. Short.

**Result:** gets the **Shield Core** and 1 Gilded Ink. A **Ringram** with 50+ wins (`RES_WINS`) that levels up holding the Shield Core Ascends into **Legionram**. (Plateram → Visoram at Lv 18, Visoram → Ringram at Lv 34, Legionram → Mythram at Lv 70.) Plateram appears in the armory lockers.

---
### X7. Expansion arc: "Patch Notes" (RES-S29 to RES-S33)

**Optional.** Five quests, tied to the Redactor plot. A new Redactor officer, **Lieutenant Hotfix**, is "patching" the Reach: deleting every part he calls "extra." The Bonus Basement, the boost pads, the music. His orders come from Admin Undo, and above him, the Editor. The arc can be played alongside the main missions. Its last part needs `RES_M06`.

**Who he is (revealed in S32):** Norbert "Hotfix" Fenwick. Forty years ago he was ten years old and the only kid who playtested Retro Rhoda's game. He loved it. Then Rhoda quit before the final boss, and he never got an ending. He grew up deciding that anything unfinished should be cut, "so it can't let anyone down." The Editor told him that was "~~sad~~ sensible."

**Lieutenant Hotfix's voice:** grey Redactor hoodie with a wrench logo, a tablet he reads from, speaks in patch notes ("Fixed: fun. Removed: second chances. Known issue: you.").

**Arc flags:** `RES_ARC_1` to `RES_ARC_5`.

---

#### RES-S29: "Patch Notes v1.01"
**Type:** Side (expansion arc 1 of 5)
**Where:** The Bonus Basement, Coin-Op City   **Trigger:** Enter the Bonus Basement for the first time   **Needs:** `RES_M05`
**Reward:** 2 Pixel Ink, 1,000 coins. Sets `RES_ARC_1`.

> *(The basement is dark, dusty and full of old cabinets. Half the screens show a grey bar: "THIS CONTENT IS NO LONGER SUPPORTED.")*
> **RETRO COLLECTOR REX:** *(whispering)* Shh. Don't touch that one. Mint condition. Original paint. ...Who are you?
> **RETRO COLLECTOR REX:** Oh. A Echoweaver. Thank goodness. Somebody is unplugging my cabinets.
> **RETRO COLLECTOR REX:** Not unplugging. Worse. Deleting. The Echoes that live in them are fading out.
> *(An Invadink flickers on a screen. Its pixels turn white, one row at a time.)*
> **TIPS:** TIP: That's an erase. TIP: But slow. TIP: Like someone is doing it with a spreadsheet.

> *(At the back, a young man in a grey hoodie with a wrench logo taps a tablet. Each tap, another cabinet goes grey.)*
> **LIEUTENANT HOTFIX:** Patch notes, version one point oh one. Removed: Bonus Basement. Reason: optional.
> **LIEUTENANT HOTFIX:** Oh. A player. Hi. You're in a deprecated area. Please exit through the gift shop.
> **{PLAYER} chooses:**
> - "Why are you deleting this?" → **LIEUTENANT HOTFIX:** "Because nobody needs it. It's extra. Extra stuff just gets abandoned."
> - "Stop that right now!" → **LIEUTENANT HOTFIX:** "Request denied. Ticket closed. Have a nice day."
> **LIEUTENANT HOTFIX:** I'm Lieutenant Hotfix. Admin Undo's quality control. And the Editor's.
> **LIEUTENANT HOTFIX:** Undo makes things unfair. I make things... smaller. Neater. Fewer things to lose.
> **LIEUTENANT HOTFIX:** Here's a fix for you: Echoweaver, patched. Battle.
> **BATTLE:** Lieutenant Hotfix (Early: Invadink Lv 16, Crewpole Lv 16, Copikid Lv 17 / Mid: Swarmsquid Lv 33, Taskfrog Lv 32, Blastercham Lv 33 / Late: Mothersquid Lv 47, Sustoad Lv 46, Weaponeon Lv 48)
> *(Special rule: once per battle, Hotfix "patches" your strongest move: its power drops by a third for 3 turns. A tiny patch-note box shows it.)*
> **LIEUTENANT HOTFIX (if you win):** Hm. Unexpected behavior. Logging it.
> **LIEUTENANT HOTFIX (if you lose):** As expected. Working as intended. ...The inn heals you. Ugh, that's a bug.

> **LIEUTENANT HOTFIX:** Fine. Rollback. Your basement stays. For now.
> **LIEUTENANT HOTFIX:** Next patch goes out at Turbo Loop. It's way too fast over there. Very unbalanced.
> *(He taps his tablet and blinks out like a closing window.)*
> *(The grey bars fade. The Invadink fills back in and does a happy little sideways shuffle.)*
> **RETRO COLLECTOR REX:** You saved them. Original cabinets. Original Echoes. Oh, I need to sit down.
> **{PLAYER} chooses (Rex asks what to do with Hotfix's dropped tablet stylus):**
> - "Keep it. If we see him again, we'll give it back. Maybe he'll talk." *(KIND +1)* → **RETRO COLLECTOR REX:** "A peace offering. Nice. I'll put it in a case."
> - "Smash it. One less tool for him." *(HARSH +1)* → **RETRO COLLECTOR REX:** "...Well. That's one way. Please don't smash anything else down here."

**Result:** gets 2 Pixel Ink and 1,000 coins. Sets `RES_ARC_1`. The Bonus Basement's cabinets work, and RES-E10 opens.

---

#### RES-S30: "Balance Changes"
**Type:** Side (expansion arc 2 of 5, gear)
**Where:** Turbo Loop, the Neon Skyway and Moa Ranch   **Trigger:** Enter Turbo Loop after `RES_ARC_1`   **Needs:** `RES_ARC_1`, `RES_SEAL_1`
**Reward:** **Turbo Sneakers** (Shoes), 1,500 coins. Sets `RES_ARC_2`.

> *(Turbo Loop is slow. Very slow. A Rollpip rolls past at the speed of a snail. Announcer Vox talks... very... slowly.)*
> **ANNOUNCER VOX:** WELCOME... TO... TURBO... LOOP... THIS... IS... TERRIBLE...
> **SPEEDRUNNER ZIP:** *(walking normally, which for her is shocking)* Newbie. Help. Someone patched the boost pads. Slowed them right down.
> **SPEEDRUNNER ZIP:** Boost pads, loops, the Skyway lights. Everything's at half speed. I'm WALKING. Do you know how slow walking is?
> **TEDDY:** I made a sign. It says "GO ZIP GO." But slowly. *(The letters are very spread out.)*
> **SPEEDRUNNER ZIP:** There are three patch beacons. Grey towers. They're broadcasting the slow-down. Smash 'em!

> *(Beacon 1: the main track pit lane. Beacon 2: the Moa Ranch derby barn. Beacon 3: the top of the Neon Skyway.)*
> **BATTLE (beacon 1):** Patch Grunt Alpha (Early: Hoverbel Lv 18, Rollpip Lv 18 / Mid: Jetcatfin Lv 32, Spindash Lv 32 / Late: Boltcatfin Lv 46, Boostgolin Lv 46)
> **MOA RANCHER ROSA (at beacon 2):** Darlin'! My birds are jogging! JOGGING! Moas don't jog! Fix it!
> **BATTLE (beacon 2):** Patch Grunt Beta (Early: Moachick Lv 18, Ridermoa Lv 20 / Mid: Ridermoa Lv 33, Ridermoa Lv 33 / Late: Goldmoa Lv 47, Goldmoa Lv 47)
> *(Beacon 3: Lieutenant Hotfix, reading from his tablet at the top of the Skyway.)*
> **LIEUTENANT HOTFIX:** Patch notes, version one point oh two. Speed reduced by fifty percent. Reason: some people can't keep up.
> **LIEUTENANT HOTFIX:** If nobody's fast, nobody gets left behind. That's fair. Undo agrees.
> **SPEEDRUNNER ZIP:** Nobody gets left behind if you WAIT for them! I learned that! From my brother! Who has a SIGN!
> **BATTLE:** Lieutenant Hotfix (Early: Hoverbel Lv 20, Moachick Lv 19, Blastercham Lv 21 / Mid: Jetcatfin Lv 35, Ridermoa Lv 34, Weaponeon Lv 36 / Late: Boltcatfin Lv 49, Goldmoa Lv 48, Weaponeon Lv 50, Swarmsquid Lv 48)
> *(Special rule: all Echoes on both sides are slowed for the first 2 turns. Then the beacon breaks and the speed comes back.)*
> **LIEUTENANT HOTFIX (if you win):** Speed restored. Ugh. Fine. Hotfix later.
> *(He blinks out. The Skyway lights flash pink and blue. Everything zooms again.)*

> **ANNOUNCER VOX:** WE'RE BACK! FAST! LOUD! I'M SO HAPPY I COULD YELL! I AM YELLING!
> **SPEEDRUNNER ZIP:** Here-take-these-they're-my-old-runners-I've-got-new-ones-go-go-go!
> **TIPS:** TIP: She said "take these sneakers." TIP: You run faster in them. TIP: Much faster in the Reach.
> **SPEEDRUNNER ZIP:** Wear them proud. But stop sometimes. For the cutscenes. They're good. I checked.

**Result:** gets the **Turbo Sneakers** and 1,500 coins. Sets `RES_ARC_2`. Turbo Loop, the Moa Ranch and the Neon Skyway return to normal speed.

---

#### RES-S31: "Rollback"
**Type:** Side (expansion arc 3 of 5, gear)
**Where:** The Beat Floor, Joystick Palace   **Trigger:** The Beat Floor goes silent after `RES_ARC_2`   **Needs:** `RES_ARC_2`
**Reward:** **Boombox Pack** (Back), 2 Pixel Ink. Sets `RES_ARC_3`.

> *(The Beat Floor's lights still flash. But there's no sound. Dancers move in silence. It's very awkward.)*
> **DANCE QUEEN DEE:** No music! Do you know what dancing without music is? It's just... flailing!
> **MC MIXTAPE:** He took the beats, he took the bass, he took the... sorry. I rhyme when I'm upset.
> **MC MIXTAPE:** Three tracks gone. The Beat Floor runs on three tracks. Morning, Noon and Night Mix.
> **DANCE QUEEN DEE:** The Lieutenant left a note. Look.
> *(A floating patch note: "Removed: noise. Reason: somebody might hear you mess up.")*
> **DANCE QUEEN DEE:** That's the saddest reason I've ever heard. Find the tracks!

> *(The three tracks are hidden as glowing music notes: one in a Bonus Basement cabinet, one in the Party Pizzeria's stage speaker, one at the top of the Combo Tower lift shaft.)*
> *(Each note is held by a wild Echo that won't let go until you beat it in a Rhythm round instead of a battle: tap 20 notes on the line.)*
> **TIPS:** TIP: No fighting! TIP: Just rhythm! TIP: Tap on the beat! TIP: I'm the metronome!

> *(With all three notes, the music blasts back. Lieutenant Hotfix drops from the ceiling in the silence between songs.)*
> **LIEUTENANT HOTFIX:** Patch notes, version one point oh three. Restoring noise was not approved.
> **LIEUTENANT HOTFIX:** Music is a mistake waiting to happen. Every wrong note is recorded forever.
> **MC MIXTAPE:** Wrong notes are how you find the right ones, man. That's... actually that's my best line.
> **BATTLE:** Lieutenant Hotfix (Early: Steplet Lv 22, Lyrebeat Lv 22, Animabadger Lv 22 / Mid: Arrowhare Lv 36, Rhymebird Lv 36, Showbadger Lv 36 / Late: Perfectare Lv 50, Rhymebird Lv 50, Nightbadger Lv 50, Mothersquid Lv 50)
> *(Special rule: the music plays during the battle. Moves used right on the beat (a small flash on the HP bar) get +10% power, for both sides.)*
> **LIEUTENANT HOTFIX (if you win):** You... kept the rhythm. That's not in the patch notes.
> **LIEUTENANT HOTFIX:** I used to... no. Never mind. Logging out.

> **{PLAYER} chooses (Hotfix hesitates at the door):**
> - "You can stay and dance. Nobody here cares if you mess up." *(KIND +1)* → **LIEUTENANT HOTFIX:** "...I don't dance. I... used to. Once. Forget it." *(He taps one foot to the beat before he vanishes.)*
> - "Get out and don't come back." *(HARSH +1)* → **LIEUTENANT HOTFIX:** "Noted. Ticket closed." *(He vanishes. The music skips once, then plays on.)*
> **DANCE QUEEN DEE:** Here. My old backpack speaker. You carry the music with you now.
> **DANCE QUEEN DEE:** Rhythm rounds go a little slower when you wear it. And sound moves feel good. Again, from the top!

**Result:** gets the **Boombox Pack** and 2 Pixel Ink. Sets `RES_ARC_3`. The Beat Floor and Dance cabinet work again (RES-E15 opens).

---

#### RES-S32: "Known Issues"
**Type:** Side (expansion arc 4 of 5)
**Where:** Retro Rhoda's workshop, Checkpoint Keep   **Trigger:** Show Rhoda one of Hotfix's patch notes (you pick one up in S31)   **Needs:** `RES_ARC_3`, `RES_SEAL_3`
**Reward:** **Tester's Badge** (key item), the **Unfinished Level** cartridge (key item). Sets `RES_ARC_4`.

> **RETRO RHODA:** Mind the floppies. What's that you've got? A note? Let me see.
> *(She reads it. Her face goes very still.)*
> **RETRO RHODA:** "Removed: noise. Reason: somebody might hear you mess up."
> **RETRO RHODA:** I know this handwriting. The little hook on every "y." Oh, no. Oh, Norbert.
> **RETRO RHODA:** Forty years ago, a boy came to my workshop every single day. Ten years old. Big glasses.
> **RETRO RHODA:** He tested my game. Every level. He wrote me notes. "Known issue: level 3 too hard. But fun."
> **RETRO RHODA:** He was the only one who ever played it. And then I quit. Before the final boss.
> **RETRO RHODA:** I never told him. I just... stopped opening the door.

**If `RES_EGG`:**
> **RETRO RHODA:** And now look. The boss hatched. It's out there with you, growing. Finished, in a way.
> **RETRO RHODA:** But Norbert never got to see it. He was the one who wanted the ending most.

> **RETRO RHODA:** Help me find two things. His Tester's Badge, the one I made him. And the last cartridge.
> **RETRO RHODA:** The Badge... I threw it in a drawer when I quit. Which drawer. There are ninety drawers.
> *(Puzzle: Rhoda's ninety drawers. Read her old notes on the wall for hints: "Badge: under the dragon drawings. The dragon drawings: under the pizza box.")*
> *(The cartridge is in the Deep Mine, on the Lava Floor, cooling in the forge. Ignis kept it safe for forty years.)*
> **FORGE WARDEN IGNIS:** Hmph. The game lady's cartridge. Fine. She left it here to melt. I didn't melt it. Fine.
> **RETRO RHODA:** The Unfinished Level. The final boss room, empty. Just a door that never opens.
> **RETRO RHODA:** He's in the Loop Below, isn't he? Where nothing ever ends. That's where he'd go.
> **RETRO RHODA:** Take these to him. And tell him... tell him I'm sorry. And that I'd love a tester.

**Result:** gets the **Tester's Badge** and the **Unfinished Level** cartridge. Sets `RES_ARC_4`. Opens the Patch Server branch in the Loop Below.

---

#### RES-S33: "Final Build"
**Type:** Side (expansion arc 5 of 5, Redactor battle, gear)
**Where:** The Loop Below, the Patch Server room   **Trigger:** Enter the Loop Below with the Tester's Badge   **Needs:** `RES_ARC_4`, `RES_M06`
**Reward:** **Retro Headset** (Head), 2 Gilded Ink, 3,000 coins. Sets `RES_ARC_5`, `RES_HOTFIX_REFORMED`.

> *(The Loop Below shuffles. This time, every door leads to the same grey room: a server rack humming with patch notes scrolling up its sides.)*
> *(Lieutenant Hotfix sits on the floor, cross-legged, typing. A huge "DELETE ALL EXTRAS? Y/N" box floats over the rack.)*
> **LIEUTENANT HOTFIX:** You found the server. Of course you did. Players always find everything.
> **LIEUTENANT HOTFIX:** Final patch. One button. Every optional thing in the Reach, gone. The basement, the tower, the manor, the Skyway.
> **LIEUTENANT HOTFIX:** Just the main path. Start to finish. Nothing you can miss. Nothing that can let you down.
> **TIPS:** TIP: That would delete half the Echoes here. TIP: And all of my favorite side quests. TIP: Personally offended.

**If `RES_UNDO_2` and `INTERLUDE_3_DONE`:**
> *(A grey hoodie leans in the doorway, headset around his neck.)*
> **UNDO:** Norbert. Stop. I told you to stop. A month ago. You didn't stop.
> **LIEUTENANT HOTFIX:** You gave the order, Admin.
> **UNDO:** I gave a dumb order! I'm on try two hundred and one now. No cheats. It's hard. It's good.
> **UNDO:** Echoweaver. I'm not good at this. You talk to him. I'll stand here. Supportively. Ugh.

**If not:**
> **LIEUTENANT HOTFIX:** Admin Undo said "make it fair." The Editor said "make it ~~empty~~ clean." This is both.

> **LIEUTENANT HOTFIX:** One battle. If you win, I'll... think about it. If I win, Y.
> **BATTLE:** Lieutenant Hotfix (Early: Mothersquid Lv 30, Weaponeon Lv 31, Taskfrog Lv 30, Hyperspacid Lv 31 / Mid: Mothersquid Lv 44, Weaponeon Lv 45, Sustoad Lv 44, Hyperspacid Lv 45, Testmouse Lv 44 / Late: Armadasquid Lv 57, Arsenacham Lv 58, Sustoad Lv 56, Hyperspacid Lv 57, Testmouse Lv 56, Captivore Lv 57)
> *(Special rule: every 3 turns Hotfix "patches" one of your Echoes: one random move is greyed out for 2 turns. TIPS warns a turn early: "TIP: Patch incoming! TIP: Use your best move now!")*
> **LIEUTENANT HOTFIX (if you lose):** Y is still... no. Not yet. Come back. I'll wait. I'm good at waiting for things that never come.
> **LIEUTENANT HOTFIX (if you win):** ...You keep winning. Even the extra fights. Why do you even do the extra fights?

> **{PLAYER} chooses:**
> - Hand him the Tester's Badge. "Rhoda made this for you. She's sorry. She wants a tester again." *(KIND +1)* → *(He turns the badge over. On the back, in old marker: "BEST TESTER. KNOWN ISSUE: NONE.")*
> - "The extras are the best part. You'd know that if you ever finished anything." *(HARSH +1)* → **LIEUTENANT HOTFIX:** "...I never got to finish. That's the whole problem." *(Then you hand him the badge anyway. TIPS insists.)*
> **LIEUTENANT HOTFIX:** She... remembered me? She kept this?
> *(You slot the Unfinished Level cartridge into the server. The empty boss room appears on every screen. The door opens. Behind it, a little pixel sign: "TO BE CONTINUED. BY US. TOGETHER?")*
> **LIEUTENANT HOTFIX:** That's her writing. That's... a co-op ending.
> **LIEUTENANT HOTFIX:** Patch notes, version two point oh. Removed: Lieutenant Hotfix. Added: Norbert.
> *(He presses N. The DELETE box shatters into confetti pixels.)*

> **NORBERT:** Here. My headset. Quality control equipment. It pings when something hidden is nearby.
> **NORBERT:** I used it to find things to delete. You use it to find things to keep.
> **NORBERT:** I'm going to Rhoda's. I have... forty years of notes. Mostly "too hard, but fun."
> **UNDO (if present):** Hey. Norbert. When you test her new game... can I play too? Not cheating. Just... playing.
> **NORBERT (if Undo present):** Known issue: you're terrible at it. ...Yeah. Come on.
> **TIPS:** TIP: Two villains walked off to playtest a game together. TIP: I need a minute. TIP: I'm fine.

**Result:** gets the **Retro Headset**, 2 Gilded Ink and 3,000 coins. Sets `RES_ARC_5` and `RES_HOTFIX_REFORMED`. Norbert now works in Retro Rhoda's workshop (new lines in RES-N2) and gives a weekly rematch there (his Late team +3 levels). The Patch Server room becomes a quiet save room in the Loop Below.

---
### X8. New evolution quests

#### RES-E08: "Barrel Brawl" (Barrel Staves, for Kegtyrant)
**Type:** Evolution (gear)
**Where:** Girder Yard, Blockton   **Trigger:** Talk to Foreman Rivetta under the crane   **Needs:** `RES_SEAL_1`
**Reward:** **Stave Bundle** (held item that holds Barrel Staves), 10 Barrel Staves, **Girder Boots** (Shoes).

> *(Red girders tilt up into the sky. Barrels roll down them, bonk, bonk, bonk. A woman in a hard hat shouts through a cone.)*
> **FOREMAN RIVETTA:** HEY! YOU! WATCH THE BARRELS! THEY'RE NOT DECORATIVE LIKE MOXIE'S LAVA!
> **FOREMAN RIVETTA:** SORRY! I SHOUT! IT'S A CONSTRUCTION THING! I'M RIVETTA!
> **FOREMAN RIVETTA:** SOME BIG WOMBAT UP TOP KEEPS THROWING BARRELS! A KEGTYRANT! WE CALL HIM THE BOSS!
> **FOREMAN RIVETTA:** HE'S NOT MEAN! HE'S JUST BORED! THE BARRELS ARE HIS TOYS!
> **TIPS:** TIP: Climb the girders. TIP: Hop the barrels. TIP: Don't get bonked. TIP: Bonks are embarrassing.

> *(Climb four levels of girders. Barrels roll down. Hop them, or smash them with a Brawl move for a Barrel Stave.)*
> *(At the top: a huge chest-pounding wombat on a stack of kegs. It roars, then giggles.)*
> **BATTLE:** The Boss (Kegtyrant, Early Lv 28 / Mid Lv 40 / Late Lv 54). It can't be Inked.
> **THE BOSS (if you win):** *(It sits down with a thump and offers you a barrel. Like a gift.)*
> **{PLAYER} chooses:**
> - Play catch with the Boss using an empty barrel. *(KIND +1)* → *(It catches it. It's thrilled. It throws barrels much more gently from now on.)*
> - Take its barrels away so it stops. *(HARSH +1)* → *(It sulks in the corner. The yard is quiet. A bit too quiet.)*

> **FOREMAN RIVETTA:** HA! YOU MADE FRIENDS WITH THE BOSS! OR YOU MADE HIM SULK! EITHER WAY: QUIET!
> **FOREMAN RIVETTA:** HERE'S A STAVE BUNDLE! STAVES ARE THE WOODEN STRIPS FROM SMASHED BARRELS!
> **FOREMAN RIVETTA:** GOT A GIRDERWOMB? GIVE IT TWENTY-FIVE STAVES TO HOLD! THEN WIN TEN FIGHTS HERE IN BLOCKTON!
> **FOREMAN RIVETTA:** IT'LL BECOME A BOSS! A KEGTYRANT! A NICE ONE, HOPEFULLY!
> **FOREMAN RIVETTA:** AND TAKE THESE BOOTS! GIRDER BOOTS! YOU CAN HOP OVER LITTLE GAPS IN THEM! LIKE A SECOND JUMP!
> **TIPS:** TIP: Look for gaps with yellow-and-black edges. TIP: Those are Hop spots. TIP: Hop!

**Barrel Staves:** every barrel smashed in Girder Yard drops 1 (barrels roll forever; about 1 every 10 seconds). Breaking barrels also counts as crates for `RES_CRATES`.

**Result:** gets the **Stave Bundle**, 10 Barrel Staves and the **Girder Boots**. A **Girderwomb** holding the Stave Bundle with 25+ Barrel Staves that wins 10 battles in Blockton (`RES_STAVE_WINS`) Ascends into **Kegtyrant** after the 10th win. Barrelump appears in Girder Yard (rolling down in barrels). (Barrelump → Girderwomb at Lv 20.)

---

#### RES-E09: "Crate Expectations" (100 crates and 3 Guardian Feathers)
**Type:** Evolution
**Where:** Crate Canyon, Blockton   **Trigger:** Break any crate in Crate Canyon   **Needs:** `RES_SEAL_1`
**Reward:** the Crate Count clipboard, at 100: 1,500 coins. **3 Guardian Feathers** from Featherface.

> *(A canyon floor stacked with wooden crates: plain ones, bouncy ones, ones with arrows, and ones marked TNT that just go "pop" and shower confetti.)*
> **INSPECTOR CRAGG:** STOP. Clipboard. Inspection. Are you breaking crates?
> **{PLAYER} chooses:**
> - "...Yes?" → **INSPECTOR CRAGG:** "Good. Carry on. Very good. Fantastic, actually."
> - "No?" → **INSPECTOR CRAGG:** "Pity. Break some. It's the best part of my job."
> **INSPECTOR CRAGG:** I'm Cragg. I count crates. Every crate broken in Blockton, I count it. That's {RES_CRATES}.
> **INSPECTOR CRAGG:** The Cratequolls love it here. Spinny little things. Every twentieth crate, one pops out.
> **INSPECTOR CRAGG:** Break a hundred in Blockton with one in your party, and it spins up into a Twistquoll.
> **INSPECTOR CRAGG:** Girder Yard barrels count. The Deep Mine doesn't. Different paperwork.
> **INSPECTOR CRAGG (50+):** Fifty! Halfway! I'm not smiling. My face is just doing this.
> **INSPECTOR CRAGG (100+):** ONE HUNDRED. Excellent smashing. Here. Coins. Don't tell anyone I enjoyed this.

> *(Deep in the canyon, a crate marked with a feather sits alone. When you break it, a wooden mask floats out. It has feathers on top and glowing eyes.)*
> **FEATHERFACE:** Oo-wah. Oo-wah. Mask am I. Guardian am I.
> **FEATHERFACE:** Spinny one, I guard. Feathers three, I give. To those who smash with care.
> **FEATHERFACE:** Three feather crates hide in canyon. One high. One dark. One behind the big one.
> **TIPS:** TIP: "High" needs Climb. TIP: "Dark" needs Light, or a lamp. TIP: "Behind the big one"... is behind the big one.
> *(Feather crate 1: on top of the cube stacks (Climb). Feather crate 2: in a cave that's pitch black (Light; or the Retro Headset pings it). Feather crate 3: behind a giant crate you must spin into three times.)*
> **FEATHERFACE (with all 3):** Oo-wah! Feathers three! Spinny one at thirty-eight, holding feathers: tornado!
> **FEATHERFACE:** I go with it. I always go with it. Oo-wah.

**Result:** a **Cratequoll** in the party when `RES_CRATES` reaches 100 Ascends into **Twistquoll** at its next level-up. A **Twistquoll** that reaches Lv 38 holding all 3 **Guardian Feathers** Ascends into **Vortexquoll** (the feathers stay). Crates regrow every day. Crate Canyon also drops wooden planks (for RES-S14 and RES-S16).

---

#### RES-E10: "The Bonus Basement" (old-cabinet Ascensions)
**Type:** Evolution, multi-part (Invadink line, Beamzing line, Vectink line, Snoutle)
**Where:** The Bonus Basement, Coin-Op City   **Trigger:** Talk to Retro Collector Rex after RES-S29   **Needs:** `RES_ARC_1`
**Reward:** **Dual Fighter chip**, **Warp Button**, **High Score Hoodie** (Top), 1 Gilded Ink.

> **RETRO COLLECTOR REX:** *(whispering)* You saved my basement. Now let me show you the good stuff.
> **RETRO COLLECTOR REX:** Four cabinets. The first four ever made in the Reach. Original wiring.
> **RETRO COLLECTOR REX:** Each one has a prize inside. A prize, and an Echo that wants it.

**Cabinet 1, FORMATION (rows of marching aliens):**
> **RETRO COLLECTOR REX:** Shoot the rows as they step down. Don't let them reach you. Score is everything.
> *(Shooter minigame. 10 points per alien, more for the saucer that crosses the top.)*
> **RETRO COLLECTOR REX:** Score thirty thousand with a Swarmsquid watching, and it grows into the mothership. Mothersquid.
> **FORMATION CABINET (30,000+):** NEW HIGH SCORE. THE FLEET SALUTES YOU.

**Cabinet 2, TWIN WINGS (swooping bugs with a beam):**
> **RETRO COLLECTOR REX:** The boss bug grabs your ship with a beam. Shoot the boss, and you get your ship back. Two ships at once!
> *(Clear 5 stages. On stage 3, let the boss take your ship, then rescue it.)*
> **RETRO COLLECTOR REX:** That's the prize. The Dual Fighter chip. A Swoopfly holding it at forty or more turns into the beam boss itself. Captivore.

**Cabinet 3, VECTOR VOID (glowing outline rocks):**
> **RETRO COLLECTOR REX:** Rocks split into halves, then quarters. Shoot them all. The Warp button saves you, but it's random.
> *(Clear 3 waves. On wave 3, use Warp once.)*
> **VECTOR VOID CABINET:** HYPERSPACE ENGAGED. *(A little red button pops out of the coin slot.)*
> **RETRO COLLECTOR REX:** The Warp Button! The real one! Use it on a Wedgecuttle. It'll blink into hyperspace and come back huge.

**Cabinet 4, CUBE HOP (the cube pyramid):**
> **RETRO COLLECTOR REX:** This one's just for fun. Hop every cube to flip its color. The Snoutles go wild for it.
> **RETRO COLLECTOR REX:** But a Snoutle grows from Stack Attack upstairs. Ten thousand. Same as the Stackits. Snoutles watch Stackits. They're copycats.

> **RETRO COLLECTOR REX (after all 4 cabinets):** You played every original. You didn't even wipe your fingers. I forgive you.
> **RETRO COLLECTOR REX:** Here. A hoodie from the old arcade staff. Mint condition. It makes Echoes here easier to catch.
> **RETRO COLLECTOR REX:** And one more secret. In New Game+, Formation gets an Endless mode.
> **RETRO COLLECTOR REX:** Ten waves in a row with no misses, with a Mothersquid watching? The whole armada comes out.

**Result:** gets the **Dual Fighter chip**, the **Warp Button**, the **High Score Hoodie** and 1 Gilded Ink.
- **Invadink** → Marchquid at Lv 16; **Marchquid** → Swarmsquid at Lv 32 at night.
- **Swarmsquid** in the party when the player scores 30,000+ on Formation Ascends into **Mothersquid** right after the round.
- **Mothersquid** in the party when the player clears 10 waves in a row with no misses in Formation's Endless mode (New Game+ only, `RES_NGPLUS`) Ascends into **Armadasquid** right after the round.
- **Swoopfly** that reaches Lv 40 holding the Dual Fighter chip Ascends into **Captivore**. (Beamzing → Swoopfly at Lv 22.)
- **Wedgecuttle**: use the Warp Button → **Hyperspacid**. The Warp Button is used up; the Vector Void cabinet gives a new one each week. (Vectink → Wedgecuttle at Lv 24.)
- **Snoutle** in the party when the player scores 10,000+ in Stack Attack (Joystick Palace, RES-E06) Ascends into **Cubesnoot** right after the round.

---

#### RES-E11: "Chain Mode" (Blobslug line)
**Type:** Evolution (arcade minigame)
**Where:** The Bonus Basement puzzle room   **Trigger:** Talk to Combo Kid Cleo   **Needs:** `RES_M05`
**Reward:** Chain Mode for the Stack Attack cabinet, 1,000 coins, the Chain Ribbon (decoration).

> *(A tiny girl with a giant hair bow sits in front of a cabinet. Colored blobs fall. They pop in bursts.)*
> **COMBO KID CLEO:** One-two-three-FOUR-POP! One-two-three-FOUR-POP-POP! Hi. I'm Cleo. I'm seven.
> **COMBO KID CLEO:** You know Stack Attack upstairs? Blocks? Lines? Boring. Lines are boring.
> **COMBO KID CLEO:** I made a Chain Mode. You drop blobs. Four of a color touching go POP.
> **COMBO KID CLEO:** Then the ones above fall down. And if THEY make four... POP again! That's a chain!
> **TIPS:** TIP: She made a game. TIP: She's seven. TIP: I'm a pop-up and I've never made anything.
> **COMBO KID CLEO:** The Blobslugs love it. When a Chainslug sees a five-chain, it goes rainbow.

> *(Cleo's tutorial: drop 6 blobs to make a 2-chain. Then she uploads Chain Mode to every Stack Attack cabinet.)*
> **COMBO KID CLEO:** Five-chain. That's the dream. Plan the bottom. Then the top falls into place. POP-POP-POP-POP-POP!
> **COMBO KID CLEO:** Here. Coins from my piggy bank. Don't tell my mom. She'll be proud and it'll be embarrassing.
> **BATTLE (optional):** Combo Kid Cleo (Early: Blobslug Lv 18, Chainslug Lv 21 / Mid: Chainslug Lv 33, Combudi Lv 36 / Late: Combudi Lv 50, Combudi Lv 50, Cubesnoot Lv 49)
> **COMBO KID CLEO (if you win):** You chained me! Into a loss! That's a good combo!

**Result:** Chain Mode opens on every Stack Attack cabinet in Coin-Op City. A **Chainslug** in the party when the player scores a 5-chain in Chain Mode Ascends into **Combudi** right after the round. (Blobslug → Chainslug at Lv 20.)

---

#### RES-E12: "Nineteen Rooms" (the Science Arcade)
**Type:** Evolution, dungeon (Portamouse line)
**Where:** The Science Arcade, Coin-Op City   **Trigger:** Walk through the sliding doors   **Needs:** `RES_M05`
**Reward:** the **Ring Gun** (a field tool, used only inside the Science Arcade), 2,000 coins, a Pixel Ink every 5 rooms, the "Good Test Subject" title.

> *(A white room. A clean floor. A soft chime. A calm voice comes from the ceiling.)*
> **TESSA:** Hello, and welcome to the Science Arcade. I am TESSA. Test Supervision Assistant.
> **TESSA:** You are a test subject now. That is a very exciting honor. Please try to look excited.
> **TESSA:** Here is a Ring Gun. It opens a teal ring and an amber ring. Walk into one. Come out the other.
> **TESSA:** There are nineteen test rooms. Most people stop at room four. I am sure you will do slightly better.
> **TIPS:** TIP: She's polite. TIP: She's also kind of rude? TIP: How is she doing both?
> **TESSA:** I heard that, pop-up. I hear everything. It's in my job description. Under "hobbies."

**The rooms (puzzles, no battles unless noted):**
- **Rooms 1-4:** open rings on white walls to cross gaps.
- **Rooms 5-8:** bounce pads and a heart-stamped grey cube you carry to buttons.
> **TESSA:** This cube has a heart on it. It's your friend now. Please do not get attached. You are getting attached.
- **Rooms 9-12:** falling into a ring and flying out the other one, fast.
- **Rooms 13-16:** spring heel boots and moving platforms. Room 15 has a battle with a lab assistant.
> **BATTLE (room 15):** Lab Assistant Lumi (Early: Portamouse Lv 22, Wormouse Lv 25 / Mid: Wormouse Lv 35, Crewpole Lv 33 / Late: Testmouse Lv 49, Taskfrog Lv 48)
> **LAB ASSISTANT LUMI (if you win):** Great data! I'll put it on the fridge!
- **Rooms 17-19:** everything at once.
> **TESSA (room 19):** This is the last room. I did not think you would get here. I am... surprised. Pleasantly. Do not tell anyone.

> **TESSA (after room 19):** Testing complete. You may keep the Ring Gun. It only works in here. Safety reasons. Lawyer reasons.
> **TESSA:** Your Wormouse watched every room. It has learned a great deal. It has also eaten a cube's sticker.
> **TESSA:** Wormouse, nineteen rooms. That is the recipe for a Testmouse. Congratulations. I am clapping. Internally.
> **{PLAYER} chooses:**
> - "Thanks, TESSA. You were a good tester too." → **TESSA:** "...No one has ever said that. Logging it under 'nice things.' The folder was empty."
> - "Can I keep the cube?" → **TESSA:** "No. ...Yes. Fine. It's a decoration now. Take care of it."

**Result:** gets the Ring Gun, 2,000 coins, a Pixel Ink at rooms 5, 10, 15 and 19, the title "Good Test Subject" and the heart cube (decoration, if asked). A **Wormouse** in the party when room 19 is cleared (`RES_TESTS` = 19) Ascends into **Testmouse** right away. (Portamouse → Wormouse at Lv 24.) Rooms can be replayed for time records.

---

#### RES-E13: "Race Day" (Moachick line, Hoverbel line)
**Type:** Evolution, multi-part (gear)
**Where:** Moa Ranch, then the Neon Skyway   **Trigger:** Talk to Moa Rancher Rosa   **Needs:** `RES_M03` (Skyway part needs `RES_SEAL_1`)
**Reward:** a gift **Moachick** (Lv 8), Berry Bucket (feeds Pixel Berries straight to an Echo), **Speedrun Track Pants** (Bottom), 2,500 coins.

> *(Paddocks of fluffy teal birds. A big woman in a cowboy hat whistles, and twenty chicks come running.)*
> **MOA RANCHER ROSA:** Howdy, darlin'! You look like you need a bird. Everybody needs a bird.
> **MOA RANCHER ROSA:** These are Moachicks. Best riding birds in the Reach. Fluffy, loyal, fast as a sneeze.
> **MOA RANCHER ROSA:** This one's been eyeing you. Name's Dusty. He's yours.
> **MOA RANCHER ROSA:** Feed him thirty Pixel Berries and he'll shoot up into a Ridermoa. Saddle and all.
> **MOA RANCHER ROSA:** Farmer Bales grows 'em. Ink Shops sell 'em. Here's a bucket. Feed him right from it.
> **TIPS:** TIP: These berries count for Moas only. TIP: Chompip berries are counted separately. TIP: Same berries, separate bellies.

**The Moa Derby (with a Ridermoa leading):**
> **MOA RANCHER ROSA:** Got yourself a Ridermoa! Now the Derby! Three laps, dirt track, mud jumps!
> *(Riding minigame: press to sprint, release to turn, time jumps over mud. Five rival riders.)*
> **RIVAL RIDER RUSTY:** Eat my dust! Wait, that's mean. Eat... a nice snack? Later?
> **MOA RANCHER ROSA (if you win):** WHOOO! That's a Derby winner! Look at him shine!
> *(The Ridermoa's feathers turn gold at the tips. It's ready.)*
> **MOA RANCHER ROSA (if you lose):** Shake it off, darlin'. Birds love a rematch.

**The Grand Prix time trial (with a Jetcatfin leading):**
> *(The Neon Skyway. A girl in three stopwatches stands at the line.)*
> **TIME TRIAL TAMSIN:** Two minutes. That's the record to beat. One fifty-nine point nine nine nine. Not two oh oh.
> **TIME TRIAL TAMSIN:** I'll be timing you. With three stopwatches. In case one lies.
> *(Hover race minigame: boost strips, a jump, a loop. Ride your Jetcatfin.)*
> **TIME TRIAL TAMSIN (under 2:00):** One fifty-eight point four one two! That's a Grand Prix time! Your catfish is GLOWING.
> **TIME TRIAL TAMSIN:** Here. My old racing pants. Light, fast and they swish. Gale Echoes train faster near them. Science.

**Result:** gets a **Moachick** (Dusty, Lv 8), the Berry Bucket, 2,500 coins and the **Speedrun Track Pants**.
- A **Moachick** fed 30 Pixel Berries Ascends into **Ridermoa** right away.
- A **Ridermoa** that wins the Moa Derby (leading the party) Ascends into **Goldmoa** right after the race.
- A **Jetcatfin** that finishes the Turbo Loop Grand Prix time trial on the Neon Skyway in under 2 minutes (leading) Ascends into **Boltcatfin** right after the race. (Hoverbel → Jetcatfin at Lv 24.)
- The Derby and the time trial can be replayed any time.

---
#### RES-E14: "Night Shift" (Animabadger line)
**Type:** Evolution, repeatable nights (gear)
**Where:** Party Pizzeria, Cable Street, Coin-Op City   **Trigger:** Knock on the pizzeria's back door at night   **Needs:** `RES_M05`
**Reward:** **Night Guard Badge** (Accessory), the Security Tablet (key item: shows which Echoes are where in the pizzeria), 300 coins per night.

> *(A party restaurant with a dark sign: a smiling badger holding a pizza. The back door creaks. A boy in a too-big guard cap peeks out.)*
> **NIGHT GUARD NICO:** AH! Oh. Oh, you're a person. Sorry. I scream at everything after nine.
> **NIGHT GUARD NICO:** I'm Nico. Night guard. My first week. I'm brave. Very brave. Can you come in? Please?
> **NIGHT GUARD NICO:** The animatronic band, the badgers. They walk around at night. They don't mean any harm.
> **NIGHT GUARD NICO:** They just want to be on stage. Every night they try to put on a show. And I'm the only audience.
> **NIGHT GUARD NICO:** And I keep screaming. Which is rude to performers.

> *(Night shift minigame, 12 AM to 6 AM in game time (about 4 real minutes). Watch the camera tablet. Close the hall doors to save power. Badgers wander from room to room.)*
> *(If a badger reaches the office, it doesn't hurt you. It does a little song and asks for applause. You lose the night and have to clap.)*
> **TIPS:** TIP: Watch the cameras. TIP: Save power. TIP: If you see them in the hallway... TIP: clap?
> **NIGHT GUARD NICO:** 6 AM! We made it! *(a bell chimes)* That's one night! I didn't scream! I screamed once. Twice.

**Night 1 ending scene:**
> *(At 6 AM, the badgers line up on the stage and bow. The lead one taps its microphone.)*
> **SHOWBADGER (animatronic):** *(a crackly chiptune tune plays, a little off-key)*
> **{PLAYER} chooses:**
> - Clap for them. *(KIND +1)* → *(The badgers' eyes glow happy-gold. One waves.)* **NIGHT GUARD NICO:** "They've never had a standing ovation. Look at them!"
> - "Shut it down, it's creepy." *(HARSH +1)* → *(Nico switches off the stage. The badgers droop.)* **NIGHT GUARD NICO:** "...Okay. Maybe tomorrow they can do a shorter show."
> **NIGHT GUARD NICO:** The Animabadgers grow up here. At night. Their whole lives happen after dark.
> **NIGHT GUARD NICO:** A Showbadger that levels up between midnight and six AM wakes up a bit more. Then it becomes a Nightbadger.
> **NIGHT GUARD NICO:** And a Nightbadger that levels up here five nights in a row, in Coin-Op City? It becomes the golden one. Springbadger.
> **NIGHT GUARD NICO:** And Gran says, on a new moon at three AM, the oldest one in the basement flickers on the screen. I don't go to the basement.

> **NIGHT GUARD NICO (after 5 nights):** Five nights. FIVE. I'm a real guard. Here, take my badge. I'll get a new one. I'm getting promoted. To "day guard."
> **NIGHT GUARD NICO:** Wearing that badge, you won't get scared at night. And night-only Echoes come out more.

**Result:** gets the **Night Guard Badge** after 5 night shifts, the Security Tablet after night 1, and 300 coins per night. Shifts can be played every night.
- **Animabadger** → Showbadger at Lv 20.
- A **Showbadger** that levels up between midnight and 6 AM (anywhere) Ascends into **Nightbadger**.
- A **Nightbadger** that levels up in Coin-Op City on 5 nights in a row (`RES_NIGHTS`) Ascends into **Springbadger** on the 5th level-up. Any way of leveling counts (battles or an Exp Scroll). To help, Nico pays 1 Exp Scroll per shift from night 3 on.
- A **Springbadger** that levels up at 3 AM on a new moon (the Noticeboard shows the moon) Ascends into **Phantobadger**. Nico's tip only.

---

#### RES-E15: "Again, From the Top" (Steplet line, Lyrebeat line)
**Type:** Evolution (rhythm minigame, move tutor)
**Where:** The Beat Floor, Joystick Palace 2nd floor   **Trigger:** Talk to Dance Queen Dee after RES-S31   **Needs:** `RES_ARC_3`
**Reward:** **Dance Pad** (held item), sound-move tutor (MC Mixtape), 1 Fine Ink.

> **DANCE QUEEN DEE:** The music's back and so are my standards. Show me your feet.
> *(A quick dance: four arrow pads, 30 notes. Any score passes.)*
> **DANCE QUEEN DEE:** Okay. You've got... enthusiasm. That's step one. Here. A Dance Pad. Little one.
> **DANCE QUEEN DEE:** Give it to a Steplet to hold. Ten wins while it's dancing on that pad? It becomes an Arrowhare.
> **DANCE QUEEN DEE:** Then bring the Arrowhare to my cabinet. A hundred-combo. No misses for a hundred notes.
> **DANCE QUEEN DEE:** Get there and it becomes a star. Perfectare. Glitter! Lights! Again, from the top!

> *(The Dance cabinet: three songs, Easy, Normal, Wild. A combo counter flashes. Any miss resets it.)*
> **DANCE CABINET:** COMBO 25! COMBO 50! COMBO 100! *(a big PERFECT banner)*
> **DANCE QUEEN DEE (100-combo):** THAT'S A HUNDRED! I'm crying! It's sweat! It's both!

> *(On the rap stage, a lyrebird in a beanie paces. A tall teen in big headphones waves.)*
> **MC MIXTAPE:** Yo. I'm Mixtape. I teach sound moves. That's moves made of... sound. Sorry. I got nothing better.
> **MC MIXTAPE:** Lyrebeats are shy rappers. They need to believe in themselves. Ten wins with a sound move as the last hit.
> **MC MIXTAPE:** Once it's thirty or up and it does that, boom. Rhymebird. Big tail, big voice, big heart.
> **MC MIXTAPE:** I can teach your Echoes these. Pay me in Pixel Ink. One per lesson. My studio runs on Ink. Don't ask.

**MC Mixtape's lessons (1 Pixel Ink each):** **Beat Drop** (Toon, sound, hits harder if the foe moved last), **Echo Verse** (Mind, sound, may confuse), **Bass Boom** (Pixel, sound, hits all foes in double battles), **Hype Chorus** (Toon, sound, raises the party's Speed). Any Toon, Pixel or Mind Echo can learn them. *(The full list of sound moves, for `RES_SOUNDWINS`, is any move tagged "sound" in the move list, which these four join.)*
> **MC MIXTAPE:** Believe it, then do it. That's the whole lesson. The moves are just... the bonus track.

**Result:** gets the **Dance Pad** and 1 Fine Ink; MC Mixtape becomes a move tutor.
- A **Steplet** with 10 wins holding the Dance Pad (`RES_PADWINS`) Ascends into **Arrowhare** right away.
- An **Arrowhare** in the party when the player scores a 100-combo on the Joystick Palace Dance cabinet Ascends into **Perfectare** right after the song.
- A **Lyrebeat** (Lv 30+) with 10 wins finished by a sound move (`RES_SOUNDWINS`) Ascends into **Rhymebird** right away.

---

#### RES-E16: "Copy That" (Copikid line)
**Type:** Evolution, multi-part
**Where:** Blockton, Rivet Robotics workshop   **Trigger:** Talk to Dr. Rivet   **Needs:** `RES_SEAL_1` (part 2 needs `RES_SEAL_4` in Respawn Reach; part 3 needs `RES_NGPLUS`)
**Reward:** a gift **Copikid** (Lv 10), the **Copy Chip**, the Boss Emblem case (decoration).

> *(A workshop of gears and blueprints. A tall man in goggles holds up a bolt like a baby.)*
> **DR. RIVET:** This is Bolt Number 4,016. Her name is Gertrude. Say hi, Gertrude.
> **DR. RIVET:** Ahem. I'm Dr. Rivet. I build helper robots. And one of them built himself into an Echo!
> *(A little orange robot chameleon waves its cannon arm. Its armor flickers through four colors.)*
> **DR. RIVET:** This is Copikid. He learns from everyone he battles. He copies their colors. Their style.
> **DR. RIVET:** He wants to see the world. He wants to beat every boss. I'm too old to beat bosses. Gertrude's too small.
> **DR. RIVET:** Would you take him? Let him battle the Chapter Masters here. He'll copy all four.

**Part 2 (a Blastercham in the party after all 4 Respawn Reach Seals):**
> **DR. RIVET:** Four Seals! Let me see his armor! Zip's green, Bex's brown, Pix's neon, Lyle's steel. He copied them all!
> **DR. RIVET:** Level him up now. He'll upgrade. The charge cannon. I've been waiting years to see it.
> *(If he hasn't Ascended yet:)* **DR. RIVET:** Go on. A level. Then boom. Weaponeon!
> **DR. RIVET:** And at fifty or more, give him this. The Copy Chip. My best work. It stores every boss weapon at once.

**Part 3 (New Game+, after `RES_NGPLUS`):**
> **DR. RIVET:** New Game+? The Chapter Masters are tougher? He'll want to beat them all again. Every one.
> **DR. RIVET:** Beat all four again with him in the party. Then he becomes the final upgrade. I'll build a display case for his emblems.
> **DR. RIVET:** Gertrude is so proud. Look at her. She's a bolt, but look at her.

**Result:** gets a **Copikid** (Lv 10) and, in part 2, the **Copy Chip**.
- **Copikid** → Blastercham at Lv 18.
- A **Blastercham** that levels up after `RES_SEAL_1` to `RES_SEAL_4` are all set Ascends into **Weaponeon**.
- A **Weaponeon** (Lv 50+): use the Copy Chip → **Arsenacham**.
- An **Arsenacham** in the party when all four Respawn Reach Chapter Masters have been beaten again in New Game+ Ascends into **Omnicham** right after the 4th rematch.
- Copikid can be found wild (rare) on the Deep Mine's workshop floor after this quest.

---

#### RES-E17: "The Class Hall" (Blankit's eight forms)
**Type:** Evolution, repeatable (Blankit)
**Where:** The Raid Hall, Class Hall   **Trigger:** Talk to Guildmistress Ivy   **Needs:** `RES_SEAL_3`
**Reward:** a gift **Blankit** (Lv 15), one free class item of your choice. More class items for Raid Tokens or trials.

> *(A round room with eight doors, each with a symbol: sword, flame, dagger, heart, bow, lute, fist, horn.)*
> **GUILDMISTRESS IVY:** Welcome to the Class Hall. Every adventurer starts as nobody in particular. Then they choose.
> *(A plain grey pixel kitten sits on the floor. A blinking "P1" floats over its head.)*
> **GUILDMISTRESS IVY:** This one hasn't chosen. A Blankit. Plain as a placeholder. It's waiting for a path.
> **GUILDMISTRESS IVY:** Take it. And pick a path. Walk it well.
> **GUILDMISTRESS IVY:** Each door has a trial. Pass it and you earn that class's item. Or pay three Raid Tokens.

**The eight classes (use the item on Blankit; one-way):**
| Door | Item | Trial | Becomes |
|---|---|---|---|
| Sword | **Knight Crest** | Win a battle without switching out | **Valorkit** (Metal/Brawl) |
| Flame | **Arcane Scroll** | Win a battle using only special moves | **Spellkit** (Mind/Blaze) |
| Dagger | **Shade Cloak** | Sneak past 4 guards in the Class Hall cellar without being seen | **Sneakit** (Shadow/Pixel) |
| Heart | **Mend Charm** | Win a battle in which you heal at least once and no Echo faints | **Healkit** (Radiant/Spirit) |
| Bow | **Longbow Token** | Hit 10 targets in the archery yard | **Archkit** (Verdant/Gale) |
| Lute | **Lute Pick** | Play 3 songs at the Beat Floor (any score) | **Bardkit** (Toon/Mind) |
| Fist | **Monk Wraps** | Beat floor 5 of the Combo Tower | **Fistkit** (Ki/Brawl) |
| Horn | **Summon Gem** | Have 3 different Divine or Spirit Echoes in your party at once and talk to Ivy | **Callkit** (Divine/Pixel) |

> **GUILDMISTRESS IVY (after the first class):** Look at it. It knows who it is now. That's all a class is.
> **GUILDMISTRESS IVY:** Want another? Blankits wander in here sometimes. The Lorebook can find them now. Try again.
> **GUILDMISTRESS IVY (all 8 forms in the Lorebook):** Every path. You walked every one. Here: the Guild Banner. Hang it with pride.
> **BATTLE (optional, after 4 forms):** Guildmistress Ivy (Early: Valorkit Lv 26, Spellkit Lv 26, Healkit Lv 26 / Mid: Valorkit Lv 40, Spellkit Lv 40, Sneakit Lv 40, Healkit Lv 40 / Late: Valorkit Lv 54, Spellkit Lv 54, Archkit Lv 54, Callkit Lv 54, Healkit Lv 54)

**Result:** gets a **Blankit** (Lv 15) and one free class item. Each class item can be earned again by its trial (once a day) or bought for 3 Raid Tokens (from RES-S24 raids). Blankit appears wild (rare) in the Class Hall after this quest. All 8 forms: the Guild Banner (decoration).

---

#### RES-E18: "Merge Day" (Dropple line)
**Type:** Evolution
**Where:** Harvest Hollow berry rows   **Trigger:** Talk to Jelly Rancher Gummy with a Dropple-line Echo   **Needs:** `RES_TWIST`
**Reward:** **Jelly Wagon** (held item), 10 Pixel Berries.

> *(Peach-colored jellies bounce in the berry rows. A man in a straw hat bounces with them.)*
> **JELLY RANCHER GUMMY:** Howdy! Boing. I'm Gummy. I raise Dropples. Boing.
> **JELLY RANCHER GUMMY:** They're happy little drips. They love friends. The more friends, the bigger they get. Boing.
> **JELLY RANCHER GUMMY:** Eight Dropples together merge into a king! A Royaljel! With a crown! Boing!
> **TIPS:** TIP: But your party only holds six. TIP: I did the math. TIP: Six is less than eight.
> **JELLY RANCHER GUMMY:** That's why I made the Jelly Wagon! A little cart. Holds three more jellies. Just for merging. Boing.
> **JELLY RANCHER GUMMY:** Give it to your Peachlump. Load the wagon with Dropple-line friends from storage. Seven friends total, it at thirty-two or more, and level up. Merge time!

> **JELLY RANCHER GUMMY:** One more secret. Way more rare. Boing.
> **JELLY RANCHER GUMMY:** A Royaljel that runs away three times in a row, first thing, right when a wild fight starts...
> **JELLY RANCHER GUMMY:** It gets SHINY. Chrome. Fast. Smug. A Chromajel. Fifty or more, then level it.
> **JELLY RANCHER GUMMY:** Running away is how a chrome jelly wins. Funny, huh? Boing.

> **BATTLE (optional):** Jelly Rancher Gummy (Early: Dropple Lv 15, Peachlump Lv 16, Peachlump Lv 17 / Mid: Peachlump Lv 30, Royaljel Lv 34 / Late: Royaljel Lv 49, Chromajel Lv 51)
> **GUMMY (if you win):** Boing... that one was a sad boing.

**Result:** gets the **Jelly Wagon** and 10 Pixel Berries.
- **Dropple** → Peachlump at Lv 15.
- A **Peachlump** (Lv 32+) that levels up with 7 other Dropple-line Echoes in the party (the Jelly Wagon carries up to 3 extra for this check) Ascends into **Royaljel**.
- A **Royaljel** (Lv 50+) that levels up after 3 flee wins in a row (`RES_FLEE_STREAK`: it leads, and you escape on turn 1 of a wild battle) Ascends into **Chromajel**.

---

#### RES-E19: "Roll Up the Stars" (Rollbeet line)
**Type:** Evolution, multi-part
**Where:** The Star Garden, on the top ledge of Summit Stairs at the foot of Continue Spire   **Trigger:** Talk to Duchess Comet at night   **Needs:** `RES_SEAL_3` (part 3 needs `RES_SHARD`)
**Reward:** **Sticky Ball** (held item), **Royal Rainbow**, 1 Gilded Ink.

> *(A garden at the foot of the Spire. Empty star-shaped holes in the sky above it. A very tall lady in a puffy gown and a crown of tiny planets sighs.)*
> **DUCHESS COMET:** OH. A small person. How lovely. I am Duchess Comet. Mistress of the night sky. Formerly.
> **DUCHESS COMET:** I had a whole sky of stars. I polished them every night. Then I sneezed.
> **DUCHESS COMET:** One sneeze. And every star fell out of the sky. All over the Reach. Into fields. Into houses. Into the cow.
> **TIPS:** TIP: The square cow? TIP: There's a star in the square cow? TIP: That explains so much.
> **DUCHESS COMET:** The little dung beetles, the Rollbeets, roll things up. Big balls of things. Bigger and bigger.
> **DUCHESS COMET:** Roll a ball big enough and it becomes a NEW star. That's how stars are made. Obviously.

**Part 1: the Sticky Ball.**
> **DUCHESS COMET:** Here. A Sticky Ball. Let your Clumpbeet hold it. Then go about your business.
> **DUCHESS COMET:** Every little thing you pick up sticks to the ball. Rings. Berries. Ore. Staves. Coins on the ground. Everything.
> **DUCHESS COMET:** Five hundred little things, and a Clumpbeet at thirty or more grows into a Cosmobeet. Then it can roll houses. Delightful.

**Part 2: the Royal Rainbow (a Cosmobeet in the party).**
> **DUCHESS COMET:** A Cosmobeet! Oh, you darling! Now we make a real star. Go and roll.
> *(Rolling minigame in Harvest Hollow: roll a ball that grows as it picks up crates, fences, hay bales and, at the end, a barn. 3-minute timer.)*
> **DUCHESS COMET (if the ball is big enough):** MAGNIFICENT. A barn! In a ball! I shall make it a star at once.
> *(She tosses the ball into the sky. It sparkles into a new star. A rainbow drips from it into her hands.)*
> **DUCHESS COMET:** The Royal Rainbow. For your Cosmobeet, at fifty or more. It will push stars from now on. Like me. Better than me. Don't tell me that.
> **DUCHESS COMET (if too small):** Hmm. That is a bun. That is a big bun. Roll again.

**Part 3 (after `RES_SHARD`, a Starbeet in the party):**
> **DUCHESS COMET:** The Spire is shining again. Climb to the top with your Starbeet. At night. Level it up under the real stars.
> **DUCHESS COMET:** It will roll a galaxy. I've always wanted a galaxy. Be a dear.

**Result:** gets the **Sticky Ball**, the **Royal Rainbow** and 1 Gilded Ink.
- **Rollbeet** → Clumpbeet at Lv 16.
- A **Clumpbeet** (Lv 30+) that levels up after 500 pickups on the Sticky Ball (`RES_STICKY`) Ascends into **Cosmobeet**.
- A **Cosmobeet** (Lv 50+): use the Royal Rainbow → **Starbeet**. The rolling minigame can be repeated for a new Royal Rainbow once a week.
- A **Starbeet** that levels up on top of Continue Spire at night (after `RES_SHARD`) Ascends into **Galaxbeet**.
- The stars Duchess Comet lost show up as 20 "Fallen Star" pickups around the Reach (one is in the square cow; talk to it 3 times). All 20: the Star Lamp (decoration).

---
#### RES-E20: "Mirror on the Mountain" (Summitpika SPLIT)
**Type:** Evolution, choice (split)
**Where:** Summit Stairs, then the Mirror Temple near the top   **Trigger:** Talk to Climber Juniper at the foot of the stairs   **Needs:** `RES_SEAL_3` (Climb, Glide)
**Reward:** the Summit Strawberry (Bond treat) or the **Mirror Shard** (your choice; the other can be had later), Juniper's Scarf (decoration), 1 Gilded Ink.

> *(A huge pixel mountain. Snow drifts. A girl with a long teal scarf stands at the bottom, breathing in and out.)*
> **CLIMBER JUNIPER:** You can do this. You can do this. ...Oh! Hi. Sorry. I was talking to me.
> **CLIMBER JUNIPER:** I'm Juniper. I'm climbing Summit Stairs. To the top. I've tried eleven times.
> **CLIMBER JUNIPER:** I always stop at the Mirror Temple. There's... a me in there. A darker me.
> **CLIMBER JUNIPER:** She says I'm not good enough. She says it in my voice. It's very convincing.
> **CLIMBER JUNIPER:** Will you climb with me? The little pikas climb with us. They're scared too. That helps, weirdly.

> *(The climb: Climb walls, a Glide across a chasm, dashing ledges that crumble after two seconds. If you fall, you land on the last ledge with a soft "pomf." Juniper cheers every ledge.)*
> **CLIMBER JUNIPER:** You can do this. I mean you. And me. We can do this.
> **TIPS:** TIP: Strawberries on hard ledges! TIP: They don't do anything. TIP: They're just to be proud of.
> *(Halfway: the Mirror Temple. Tall cracked mirrors. Juniper's reflection steps out: the same girl, violet, with red eyes and a scarf like smoke.)*
> **MIRROR JUNIPER:** Turn back. You'll fall. You always fall. I'm only trying to keep you safe.
> **CLIMBER JUNIPER:** I... I know. I know you are. That's why you're so loud.
> **BATTLE:** Mirror Juniper (Early: Dashpika Lv 26, Summitpika Lv 24 / Mid: Dashpika Lv 36, Mirrorpika Lv 38 / Late: Peakpika Lv 52, Mirrorpika Lv 52)
> **MIRROR JUNIPER (if you win):** ...You're still here. Why are you still here?

> **CLIMBER JUNIPER:** I don't want to fight her. She's me. The scared part. She just doesn't know how to help.
> **{PLAYER} chooses:**
> - "Climb together. All of you." → *(Juniper holds out her hand. Her reflection takes it. The violet fades into a soft lavender. They climb side by side.)*
> - "Take her power. Leave her in the mirror." → *(Juniper reaches into the mirror. A violet shard comes loose. The reflection fades with a last whisper: "Fine. Go alone.")*

**If "together":**
> *(The summit. Sunrise. Two scarves, teal and lavender, flutter on the flag.)*
> **CLIMBER JUNIPER:** I made it. We made it. She's quiet now. Not gone. Just... with me.
> **CLIMBER JUNIPER:** Here. A strawberry from the top. For your Dashpika. Pikas grow when their heart is full.
> **CLIMBER JUNIPER:** Max Bond, thirty-six. That's when they reach the peak. With their twin.

**If "power":**
> *(The summit. The sky is grey. Juniper stands alone, the violet shard in her hand. It's cold.)*
> **CLIMBER JUNIPER:** I made it. I made it alone. ...Why does it feel worse?
> **CLIMBER JUNIPER:** Take the shard. I don't want it. A Dashpika at night, at thirty-six, holding it... it becomes the reflection.
> **CLIMBER JUNIPER:** Shadow pika. Fast. Strong. Very lonely. Be kind to it.

> *(Either way, later:)* **CLIMBER JUNIPER (at the foot, any time after):** Want to climb again? The mirror's still up there. Every time is a new choice.

**Result:** the choice gives the Summit Strawberry (raises Bond by a lot) or the **Mirror Shard**; replaying the climb lets you make the other choice and get the other item. Gets Juniper's Scarf and 1 Gilded Ink the first time.
- **Summitpika** → Dashpika at Lv 18.
- A **Dashpika** that reaches Lv 36 with max Bond Ascends into **Peakpika**.
- A **Dashpika** that reaches Lv 36 at night while holding the Mirror Shard Ascends into **Mirrorpika** instead.

---

#### RES-E21: "The Fine Print" (Thimblet SPLIT)
**Type:** Evolution, choice (split)
**Where:** Coin-Op City, Sepia Alley and the Lucky Dice Parlor   **Trigger:** Enter Sepia Alley with a Fingershot in the party   **Needs:** `RES_M05`
**Reward:** **Devil's Contract** (if you sign), or the Torn Contract (keepsake, if you refuse); 1 Gilded Ink.

> *(Sepia Alley is black-and-white with film grain, like an old cartoon. A jazzy tune crackles. A neon sign: LUCKY DICE PARLOR. TICKETS ONLY. NO COINS.)*
> *(Inside, a dapper cartoon imp in a red suit and tiny horns spins a pair of dice on one finger.)*
> **DUKE DEALER:** Well, well, WELL! A new player! Step right in, kid! The Duke's got a deal for ya!
> **DUKE DEALER:** Every Thimblet in town comes to me sooner or later. Big dreams. Small thimbles.
> **DUKE DEALER:** Your little Fingershot there? It wants to be a big shot. I can make that happen. Today!
> **DUKE DEALER:** Just sign right here. On the dotted line. It's a teensy contract. Hardly any words.
> *(He unrolls a contract. It keeps unrolling. It rolls out the door and down the alley.)*
> **TIPS:** TIP: That's a lot of "hardly any words." TIP: Let me read it. TIP: ...Uh oh.
> **TIPS:** TIP: It says your Echo works for the Duke forever. Collecting other people's tickets. TIP: Forever is long.

> **DUKE DEALER:** Details, details! Sure, it's a henchman job. But it's STEADY work! Good hat!
> **DUKE DEALER:** Or... you could do it the hard way. Win five fights in a row here in Coin-Op City. Prove you don't need me.
> **DUKE DEALER:** Nobody ever does. They lose one. They come back. They sign. Heh heh.
> **{PLAYER} chooses:**
> - Sign the contract. → **DUKE DEALER:** "ATTA KID! Here's your copy. Use it on your Fingershot. Welcome to the family!" *(You get the Devil's Contract.)*
> - "No deal. We'll win our own way." → **DUKE DEALER:** "Ha! Okay, tough guy. Five in a row. I'll be watching. Hee hee."

**If you refuse (the streak):** `RES_COIN_STREAK` must reach 5 (any battles in Coin-Op City, a loss anywhere resets it). After the 5th win, the Duke appears at the battle's end.
> **DUKE DEALER:** Five in a row?! No signing?! That ain't how the story goes, kid!
> **DUKE DEALER:** Okay, okay. Last chance. I'll make it sweeter. Sign now and I'll throw in a golden hat!
> **{PLAYER} chooses:**
> - "Still no." → *(Your Fingershot grabs the long contract and rips it in half. And again. And again. Confetti.)*
> - "...Fine, I'll sign." → *(You get the Devil's Contract after all.)*
> **DUKE DEALER (if refused twice):** My contract! My beautiful fine print! ...Aw, nuts. You win, kid. Fair and square. I hate fair and square.
> **DUKE DEALER:** Go on. Level it up. Your little pal's the boss of its own story now.
> *(Back in the alley, the Thimblets who signed before tip their red thimbles. One whispers: "Can you rip ours too?")*
> **BATTLE (after refusing, optional):** Duke Dealer (Early: Hellhench Lv 26, Hellhench Lv 26, Fingershot Lv 25 / Mid: Hellhench Lv 38, Hellhench Lv 38, Bosschip Lv 40 / Late: Hellhench Lv 52, Hellhench Lv 52, Hellhench Lv 52, Bosschip Lv 54)
> **DUKE DEALER (if you win):** All right, all right! The alley's Thimblets are free! Contracts void! Sheesh!

**Result:**
- **Thimblet** → Fingershot at Lv 20.
- A **Fingershot** that levels up after a 5-win Coin-Op City streak *and* refusing the contract (sets `RES_CONTRACT_REFUSED`) Ascends into **Bosschip**.
- **Fingershot**: use the **Devil's Contract** → **Hellhench**.
- The Duke always has another Devil's Contract on his desk, free ("First one's always free, kid. So's the second."). So players who refused can still get a Hellhench later, and players who signed can still refuse with a second Fingershot.

---

#### RES-E22: "Pale Light, Hollow Dark" (Paleskate SPLIT, Shellshot SPLIT)
**Type:** Evolution, dungeon, two endings
**Where:** The Underdeep, under the Lag Temple; then the Glitch Fields   **Trigger:** Fall through the crack in the Lag Temple's first floor (use Light)   **Needs:** `RES_SEAL_4`
**Reward:** **Pale Charm**, **Heat Coil**, the Underdeep Map, 2 Gilded Ink. The **Void Shard** is in the Glitch Fields part.

> *(Dark water. Old stone halls. Bug-shaped statues with their heads bowed. Lanterns that only light when you're near.)*
> **TIPS:** TIP: It's so quiet. TIP: Do I have to whisper? TIP: I'm whispering.
> *(A glowing firefly sits on a ledge with a pencil and a huge roll of paper.)*
> **LAMPLIGHTER WICK:** Hm hm hmm. Hmm hmm. Oh! A traveler. Hello. I'm Wick. I'm drawing the Underdeep.
> **LAMPLIGHTER WICK:** It was a kingdom once. Water strider knights. Lanterns everywhere.
> **LAMPLIGHTER WICK:** Then an orange haze rose from the bottom. A sleepy sickness. Everyone stopped. Just... stopped.
> **LAMPLIGHTER WICK:** The little Paleskates are the last knights. Tiny. Masked. Brave.
> **LAMPLIGHTER WICK:** Legend says one of them will go to the bottom and seal the haze. Or... become the dark.
> **LAMPLIGHTER WICK:** Here. My map. Hm hm hmm. It's not finished. Nothing down here is.

> *(Three zones. Each ends with a statue that hands you a piece of the Pale Charm when you light its lantern.)*
> - **Lantern Hall:** dark water you skate across. Paleskates follow you.
> - **Crystal Caverns:** rolling Shellshots. Hot vents. A glowing **Heat Coil** sits in one vent (Climb).
> > **SIGNAL OFFICER NOVA (if `RES_ORBIT`, by radio):** Echoweaver. Nova here. That coil's the real deal. A Plasmermit at fifty-two can wear it like armor.
> - **The Hollow Throne:** an empty throne. The orange haze swirls in a pit below it.
> > *(A big masked strider knight rises from the haze. Its mask is cracked. It sways like it's sleepwalking.)*
> > **BATTLE:** The Sleeping Knight (Early: Vesselskate Lv 36 / Mid: Vesselskate Lv 46 / Late: Sealstrider Lv 56). It can't be Inked.
> > *(After the battle, the knight lays down its needle-blade and sleeps peacefully.)*

> **LAMPLIGHTER WICK:** You found all three pieces. The Pale Charm. A Vesselskate wearing it at forty-eight can seal the haze. Wrap it in light.
> **LAMPLIGHTER WICK:** But hear me. Hm. There's another way. Up in the Glitch Fields, at midnight, the map is broken.
> **LAMPLIGHTER WICK:** A Vesselskate that grows there, at forty-eight, at midnight... becomes the void. A great dark shape. All mask, no light.
> **LAMPLIGHTER WICK:** It's not evil. It's just empty. The kingdom's emptiness, given legs. Many legs.
> **{PLAYER} chooses:**
> - "We'll seal the haze." → **LAMPLIGHTER WICK:** "Hm hm. Then the lanterns will stay lit. I'll draw that ending."
> - "We'll see what the dark is." → **LAMPLIGHTER WICK:** "Hm. Then I'll draw that one too. Every ending is a page."
> *(Either way, the charm is yours. The choice is just what Wick draws on your map.)*

**The Glitch Fields part (the Void Shard):**
> *(In the Glitch Fields, past the "DO NOT DO THE GLITCH" sign, a black crystal floats in a missing tile. It only appears when a Morphermit is in the party.)*
> **SIGNAL OFFICER NOVA (if `RES_ORBIT`, by radio):** That's a Void Shard. It copies whoever touches it. Badly. Darkly.
> **SIGNAL OFFICER NOVA:** A Morphermit holding it here, at thirty-six, turns into a clone. Black shell, violet veins. It'll still be yours. Just... moodier.
> **SIGNAL OFFICER NOVA:** Or skip it, and your Morphermit grows into a real hunter at thirty-six anywhere else. Your call.

**Result:** gets the **Pale Charm**, the **Heat Coil** (a new one appears in the vent each week), the Underdeep Map and 2 Gilded Ink. The **Void Shard** can be picked up in the Glitch Fields (it re-forms each week).
- **Paleskate** → Nailstrider at Lv 18.
- A **Nailstrider** that reaches Lv 34 inside the Lag Temple (the Underdeep counts) Ascends into **Vesselskate**.
- A **Vesselskate** that reaches Lv 48 holding the Pale Charm Ascends into **Sealstrider**.
- A **Vesselskate** that reaches Lv 48 in the Glitch Fields at midnight (not holding the Pale Charm) Ascends into **Voidskater** instead.
- **Shellshot** → Morphermit at Lv 18. A **Morphermit** at Lv 36 Ascends into **Plasmermit**; a Morphermit that reaches Lv 36 holding the Void Shard in the Glitch Fields Ascends into **Phazermit** instead, and a Phazermit Ascends into **Voidermit** at its next level-up.
- A **Plasmermit** (Lv 52+): use the Heat Coil → **Huntermit**.

---

#### RES-E23: "The Last Bonfire" (Ashboar SPLIT)
**Type:** Evolution, choice (split)
**Where:** Summit Stairs, the Cinder Steps   **Trigger:** Sit at the cold bonfire   **Needs:** `RES_SEAL_3`
**Reward:** **Ember of Kindling** or **Dark Sigil** (your choice; the other can be had later), the Ashen Flask (heals the party once, refills at the Save Point Inn), 1 Gilded Ink.

> *(A long stair of ash-grey stone. Broken swords in the ground. At the top, a sword stuck in a pile of cold grey ash. A knight in battered armor kneels beside it, cupping one tiny flame.)*
> **FIREKEEPER EMBRY:** Ah. Another traveler. Rest. Rest if you can. It's cold, I know.
> **FIREKEEPER EMBRY:** I'm Embry. Keeper of the Last Bonfire. This little flame is all that's left of it.
> **FIREKEEPER EMBRY:** The Ashboars come here. Little armored piglets. They try. They fall. They try again.
> **FIREKEEPER EMBRY:** That's what this place is for. Falling, and getting up. The Reach's oldest lesson.
> **FIREKEEPER EMBRY:** The little ones grow first at the Save Point Inn. Twenty, by a warm bed. Then they get hollow. Tired.
> **FIREKEEPER EMBRY:** A Hollowboar that's fallen ten times in battle, and risen each time... at thirty-eight, it becomes a true knight.

> **FIREKEEPER EMBRY:** But the bonfire. The big one. It needs a choice. It always needs a choice.
> **FIREKEEPER EMBRY:** Feed my last ember to it, and the fire grows. Warm. Bright. It costs the keeper. It costs me.
> **FIREKEEPER EMBRY:** Or let it die. Let the dark come. A new age. Cold. Quiet. Nobody has to keep anything.
> **FIREKEEPER EMBRY:** Before you decide, show me you can carry it. Battle me.
> **BATTLE:** Firekeeper Embry (Early: Hollowboar Lv 28, Ashboar Lv 24, Embraven Lv 25 / Mid: Emberboar Lv 40, Hollowboar Lv 38, Runraven Lv 38 / Late: Flamelord Lv 54, Darkboar Lv 54, Boonraven Lv 53)
> **FIREKEEPER EMBRY (if you win):** You get up when you fall. Good. Then you can choose.
> **FIREKEEPER EMBRY (if you lose):** Rest. Get up. That's all I ask. That's all anyone here asks.

> **{PLAYER} chooses:**
> - "Link the fire. We'll keep it together." → *(You and Embry hold the ember to the ash. FWOOMP. A great warm fire roars up. Embry sits back, tired but smiling.)* **FIREKEEPER EMBRY:** "Warm. I'd forgotten warm. Take this. The Ember of Kindling. For an Emberboar."
> - "Let it go dark." → *(The tiny flame goes out. The stair goes silent. A black ring glows in the ash.)* **FIREKEEPER EMBRY:** "...So be it. Quiet. Take the sigil. Use it at night. A dark lord will rise. It will still love you."
> **FIREKEEPER EMBRY (either):** Come back. The fire, or the dark, will still be here. Choices here are never final. That's the mercy of the Reach.

**Result:** gets the **Ember of Kindling** or the **Dark Sigil**, the Ashen Flask and 1 Gilded Ink. Coming back later lets you make the other choice (the bonfire relights or dims) and get the other item, once a week.
- An **Ashboar** that reaches Lv 20 at the Save Point Inn (level it up while standing inside the inn, for example with an Exp Scroll) Ascends into **Hollowboar**.
- A **Hollowboar** that reaches Lv 38 after fainting 10 times in battle (`RES_FAINTS`) Ascends into **Emberboar**.
- **Emberboar**: use the Ember of Kindling → **Flamelord**.
- **Emberboar**: use the Dark Sigil at night → **Darkboar**.

---

#### RES-E24: "The Frozen Blade" (Prinlion SPLIT, gear)
**Type:** Evolution, choice (split)
**Where:** The Raid Hall, then Frostfang Ridge behind it   **Trigger:** Talk to Knight Aldric in the hall with a Crusalion in the party   **Needs:** `RES_SEAL_3`
**Reward:** **Checkpoint Mail** (Top), the **Cursed Runeblade** (if you take it), 1 Gilded Ink.

> *(A tall paladin with a silver beard sits alone at the end of a long table. His armor is chipped with frost.)*
> **KNIGHT ALDRIC:** That lion. A Crusalion. I haven't seen one in years. Not since mine.
> **KNIGHT ALDRIC:** I'm Aldric. I was a paladin of this hall. My Echo, Leo, was a Crusalion. Proud. Brave. Impatient.
> **KNIGHT ALDRIC:** There's a sword on Frostfang Ridge. Buried in the ice. It whispers.
> **KNIGHT ALDRIC:** It whispered to Leo that it could save everyone. Faster. Stronger. All he had to do was take it.
> **KNIGHT ALDRIC:** He took it. He saved them. And then he never came back down. He's up there still. A frozen king.
> **KNIGHT ALDRIC:** I'm too old to climb. Will you go? Will you bring him... peace? Somehow?

> *(Frostfang Ridge: snowy cliffs, ice slides, a blizzard. At the top, a frozen lion king sits on a throne of ice. A runed sword glows blue at its side.)*
> **THE FROST KING (Leo, a Frostthrone):** *(a low, cold growl. Frost spreads across the ground.)*
> **BATTLE:** The Frost King (Early: Lichlion Lv 36 / Mid: Frostthrone Lv 46 / Late: Frostthrone Lv 57). It can't be Inked.
> *(After the battle, the ice cracks. The frozen lion's eyes soften. Then it falls asleep on its throne, snow settling like a blanket.)*
> *(The runed sword hums. A voice like cold wind:)* **THE RUNEBLADE:** Take me. Your lion could be a king. Stronger than this one. Stronger than anything.
> **{PLAYER} chooses:**
> - Leave the sword in the ice. → *(Your Crusalion steps between you and the blade and roars. The sword cracks and goes quiet.)*
> - Take the sword. → *(It's very cold. Your Crusalion shivers and stares at it. It wants it.)*

> *(Back at the hall.)*
> **KNIGHT ALDRIC:** You saw him. You let him sleep. Thank you. I'll climb up in spring. Slowly. With soup.
> **KNIGHT ALDRIC (if you left it):** You left the blade. Good. Your lion is a real paladin. Love it to the top of its heart. At fifty-five, it will shine like the sun.
> **KNIGHT ALDRIC (if you took it):** You took it. ...I understand. It's powerful. Use it on your Crusalion and it becomes a frozen king. Like Leo.
> **KNIGHT ALDRIC (if you took it):** It will still be your friend. Leo always was. He just got very, very cold.
> **KNIGHT ALDRIC:** Take my old chest plate. A paladin's armor. I won't need it on my soup trip.

**Result:** gets the **Checkpoint Mail** and 1 Gilded Ink, and the **Cursed Runeblade** if taken. The sword can be taken on any later climb (it re-forms in the ice).
- **Prinlion** → Paladion at Lv 18; **Paladion** → Crusalion at Lv 34.
- A **Crusalion** that reaches Lv 55 with max Bond Ascends into **Sunmane**.
- **Crusalion**: use the Cursed Runeblade → **Lichlion**. A **Lichlion** Ascends into **Frostthrone** at its next level-up.

---

#### RES-E25: "Rescue or Harvest" (Drillatee SPLIT)
**Type:** Evolution, choice (split)
**Where:** The Drowned Arcade, under Coin-Op City Pier   **Trigger:** Ride the glass elevator down   **Needs:** `RES_M05`
**Reward:** the Free Dock opens; the **Harvest Vial** (if you take it); Diver's Lamp (decoration); 1 Gilded Ink.

> *(A glass dome under the sea. Old arcade signs glow through the water. Leaky pipes drip. Tiny glowing sprites float everywhere, like fireflies made of light.)*
> **DIVER MARLOW:** Mind the drip. *(drip)* That one too. I'm Marlow. Hm-hm-hmm. I keep the place from flooding.
> **DIVER MARLOW:** See the little lights? Glimmers. They're not Echoes. They're the city's glow. Little bits of happy.
> **DIVER MARLOW:** The Drillatees guard them. Big brass suits, big kind hearts. They carry Glimmers on their backs.
> **DIVER MARLOW:** But somebody's been catching Glimmers in jars. Bottling the glow. For power.
> *(A man in a shiny suit walks up with a tray of glowing vials. He's smiling a lot.)*
> **MR. GLIMMERBY:** Marlow, Marlow. Always so dramatic. I'm Glimmerby! I make the city efficient!
> **MR. GLIMMERBY:** Each Glimmer in a vial makes a Diveatee much stronger. Very efficient. A dark red glow. Very powerful.
> **MR. GLIMMERBY:** The Glimmers fade a bit, sure. But think of the power! Here, a free sample.

> **DIVER MARLOW:** Or help me. Hm. The Glimmers are trapped in Glimmerby's tanks. And the Drillatees are too.
> **DIVER MARLOW:** He caught some wild Echoes from up top as well. Locked them in the tanks for "storage."
> **DIVER MARLOW:** Open the tanks. Set them free. That's what a guardian does.
> **{PLAYER} chooses:**
> - "Let's open the tanks." *(KIND +1)* → **MR. GLIMMERBY:** "Inefficient! Wasteful! Fine! Battle!"
> - Take the vial and walk away. *(HARSH +1)* → **MR. GLIMMERBY:** "A smart customer! Use it on your Diveatee. You'll see." *(You get the Harvest Vial. Marlow says nothing. He just looks sad.)*

**If you open the tanks:**
> **BATTLE:** Mr. Glimmerby (Early: Plasmatee Lv 28, Blobslug Lv 25 / Mid: Plasmatee Lv 40, Chainslug Lv 37, Diveatee Lv 38 / Late: Plasmatee Lv 54, Combudi Lv 52, Guardatee Lv 52)
> **MR. GLIMMERBY (if you win):** My tanks! My efficiency! ...Ugh. Fine. Open them. I'll go be efficient upstairs.
> *(Turn three valves. The tanks drain. Hundreds of Glimmers swirl free and light up the whole dome. Drillatees float out and hum in their helmets.)*
> **DIVER MARLOW:** Look at it. The whole city, glowing. Hm-hm-hmm.
> **DIVER MARLOW:** Now. This here's the Free Dock. When an Echo's caught up top and doesn't want to be, bring it here. Let it go home.
> **DIVER MARLOW:** Rescue seven Echoes you caught in the Reach. Set them free. Your Diveatee will see it, and at forty it'll grow into a true guardian.
> **TIPS:** TIP: Freed Echoes go back to their home areas. TIP: You can visit them! TIP: They remember you. TIP: They wave.

> **DIVER MARLOW (either choice, later):** The tanks are open either way now. And Glimmerby still sells his vials upstairs. Choices down here aren't final. The water forgives. Slowly.

**Result:** gets the Diver's Lamp and 1 Gilded Ink. The **Free Dock** opens either way (release any Echo caught in Respawn Reach; it returns to its home area and waves when you pass). If you took it: the **Harvest Vial**. Glimmerby sells more Harvest Vials at the Pier (3,000 coins) after this quest, so both paths are always open.
- **Drillatee** → Diveatee at Lv 22.
- A **Diveatee** that reaches Lv 40 after 7 Respawn Reach Echoes have been set free at the Free Dock (`RES_RELEASED` 7+) Ascends into **Guardatee**.
- **Diveatee**: use a Harvest Vial → **Plasmatee**.
- **Safety rule:** the Free Dock won't release the starter, a Paragon, a Sovereign, a gift Echo or the last Echo in the party, and asks twice ("Really set it free? It'll be happy. Will you?").

---
#### RES-E26: "Crewmate" (Crewpole SPLIT; the Orbit Deck)
**Type:** Evolution, choice (split); opens the Orbit Deck
**Where:** Turbo Loop launch pad, then the Orbit Deck   **Trigger:** Glide off the Turbo Loop ramp into the launch pad   **Needs:** `RES_SEAL_3`
**Reward:** the Crew Badge (key item: travel to and from the Orbit Deck), the **Sabotage Chip** (found in the vents), 1 Gilded Ink. Sets `RES_ORBIT`.

> *(The launch pad hums. WHOOSH. A short flight through scrolling stars. The player lands in a round airlock. A door slides open.)*
> **CREW CHIEF KIKO:** NEW CREW! Hi! Welcome aboard the Orbit Deck! I'm Kiko! Here's a checklist!
> **CREW CHIEF KIKO:** Step one: get a badge. Step two: do your tasks. Step three: have fun! I love step three.
> *(A tiny tadpole in a bubble helmet floats up with a tablet.)*
> **CREW CHIEF KIKO:** This is a Crewpole! Our best little helper. Every task on the ship, it helps.
> **CREW CHIEF KIKO:** Do tasks with it during the day shift, and it grows up into a Taskfrog. Twenty-four, in the daylight. Easy!

> *(Tasks: fix a wire panel, swipe a card (it's always too fast or too slow), empty a chute, align the engine. Each is a tiny minigame.)*
> **CREW CHIEF KIKO:** Great job! Wait. Who's been in the vents? The lights keep going out. The doors keep locking.
> **CREW CHIEF KIKO:** Somebody on this ship is a saboteur. A secret one. Eek. Not me! I love checklists!
> **TIPS:** TIP: Let's find out who. TIP: Look for clues. TIP: Footprints. Vent dust. Snack wrappers.
> *(Talk to four crew members. Each one points at someone else. A vent in the cargo bay is open. Inside: a little red computer chip with a grinning toad face drawn on it.)*
> **TIPS:** TIP: That's a Sabotage Chip. TIP: Whoever's using it can lock doors from the vents.
> *(In the reactor room, a Redactor grunt in a stolen spacesuit is crawling out of a vent.)*
> **GRUNT (SPACESUIT):** I'm a crewmate! I'm doing a task! The task is... vents! Vent inspector!
> **BATTLE:** Redactor Grunt (Early: Crewpole Lv 22, Sustoad Lv 25 / Mid: Taskfrog Lv 34, Sustoad Lv 35 / Late: Sustoad Lv 50, Sustoad Lv 50, Taskfrog Lv 49)
> **GRUNT (SPACESUIT) (if you win):** Okay, I'm not a vent inspector. I was locking doors for Lieutenant Hotfix. Sorry! The ship is very nice!

> **CREW CHIEF KIKO:** Mystery solved! You get a Crew Badge! You can come and go any time!
> **CREW CHIEF KIKO:** Oh, and that chip... keep it out of the light, okay? A Crewpole holding it at night, at twenty-four...
> **CREW CHIEF KIKO:** It turns into a Sustoad. Very shifty. Very sharp teeth. Still a good friend! Just sneakier.
> **CREW CHIEF KIKO:** Day: Taskfrog. Night with the chip: Sustoad. Okay? Okay! Checklist complete!

**Result:** gets the Crew Badge, the **Sabotage Chip** and 1 Gilded Ink. Sets `RES_ORBIT`. The Orbit Deck opens (Commandfal, Plateram, Boxtortle, Crewpole, Beamzing in the window). Captain Vale, Quartermaster Hex, Dr. Helix, Sergeant Snooze and Signal Officer Nova can now be met.
- A **Crewpole** that reaches Lv 24 during the day Ascends into **Taskfrog**.
- A **Crewpole** that reaches Lv 24 at night holding the Sabotage Chip Ascends into **Sustoad** instead.

---

#### RES-E27: "Captain's Log" (Commandfal SPLIT, the Bridge Sim)
**Type:** Evolution, choice tally (split)
**Where:** The Orbit Deck bridge   **Trigger:** Talk to Captain Vale with a Commandfal-line Echo   **Needs:** `RES_ORBIT`
**Reward:** the Captain's Log (key item: shows `RES_KIND` and `RES_HARSH`), the Bridge Sim (one tagged choice a day), 1 Gilded Ink.

> *(A wide bridge with a window full of stars. A tall falcon-feathered captain in a navy coat turns her chair.)*
> **CAPTAIN VALE:** Echoweaver. Welcome to the bridge. I'm Captain Vale.
> **CAPTAIN VALE:** Your cadet there. A Commandfal. It's watching you. It's learning how to lead from you.
> **CAPTAIN VALE:** Every choice you make, it writes down. Kind ones. Harsh ones. A captain becomes their choices.
> **CAPTAIN VALE:** Ten kind calls, and at fifty-two it becomes a Paragon. Heals its scars. The fleet follows it gladly.
> **CAPTAIN VALE:** Ten harsh calls, and at fifty-two it becomes a Renegade. Gets the job done. The fleet follows it... nervously.
> **CAPTAIN VALE:** If both reach ten, the bigger number wins. If they're tied, it waits for your next call.
> **TIPS:** TIP: Choices marked kind or harsh all over the Reach count. TIP: I'll show you which ones. TIP: I'm very helpful.

> **CAPTAIN VALE:** Here. A Captain's Log. It keeps the tally. And the Bridge Sim is open to you. One scenario a day.
> **CAPTAIN VALE:** Here's today's. What's your call?

**The Bridge Sim (one per real day, rotating; each is a tagged choice):**
| Day | Scenario | Kind call *(KIND +1)* | Harsh call *(HARSH +1)* |
|---|---|---|---|
| 1 | A damaged ship asks for help, but it might be a trick | Send help and keep shields up | Ignore it and fly on |
| 2 | A crew member broke the coffee machine | Help them fix it | Put them on cleaning duty for a month |
| 3 | A rival captain lost a race and is crying | Offer a rematch | Post the result on the big screen |
| 4 | Pirates surrender | Take them home safely | Leave them on a moon |
| 5 | Your cadet made a mistake in battle | "We'll practice together" | "Do it right next time" |
| 6 | A stowaway Echo is eating the snacks | Let it join the crew | Drop it off at the next stop |
| 7 | Two crew members argue over the last seat | Give them yours | Make them both stand |

> **CAPTAIN VALE (after a kind call):** Noted. Good call. Your cadet's chest just puffed up.
> **CAPTAIN VALE (after a harsh call):** Noted. Efficient. Your cadet's eyes narrowed a bit.
> **CAPTAIN VALE (when either total reaches 10):** Your Log is full, Echoweaver. Your cadet knows what kind of captain it'll be. Fifty-two, then level up.
> **BATTLE (optional, once):** Captain Vale (Early: Ensignfal Lv 28, Plateram Lv 26, Crewpole Lv 26 / Mid: Captainfal Lv 40, Visoram Lv 38, Taskfrog Lv 38 / Late: Paragonfal Lv 55, Ringram Lv 53, Taskfrog Lv 52, Captivore Lv 52)
> **CAPTAIN VALE (if you win):** Well commanded. You'd make a fine captain. Maybe you already are one.

**Result:** gets the Captain's Log, the Bridge Sim and 1 Gilded Ink.
- **Commandfal** → Ensignfal at Lv 18; **Ensignfal** → Captainfal at Lv 34.
- A **Captainfal** that reaches Lv 52 with `RES_KIND` 10+ (and higher than `RES_HARSH`) Ascends into **Paragonfal**.
- A **Captainfal** that reaches Lv 52 with `RES_HARSH` 10+ (and higher than `RES_KIND`) Ascends into **Renegfal**.
- The tally counts every tagged choice in this section from the start of the save, even ones made before meeting Vale. Vale can reset both counters to 0 once per week, for players who want the other branch with a second Commandfal.

---

#### RES-E28: "The Little Box of Light" (Sparelamb SPLIT)
**Type:** Evolution, counters (split)
**Where:** Sporewood Hollow (the purple flower caves)   **Trigger:** Talk to Shepherd Fennimore with a Sparelamb-line Echo   **Needs:** `RES_TWIST`
**Reward:** the Shepherd's Bell (shows `RES_MERCY` and `RES_NOCATCH`), 1 Gilded Ink.

> *(A cave full of purple flowers. Soft light. A tiny lamb stands in a little square of black, with a glowing heart in its chest.)*
> **SHEPHERD FENNIMORE:** Shh. Quietly, now. That's a Sparelamb. The black square is its battle box.
> **SHEPHERD FENNIMORE:** I'm Fennimore. I look after them. They're gentle. They believe every fight can end without anyone falling.
> **SHEPHERD FENNIMORE:** Run from a fight before anyone gets hurt, and they glow a little warmer.
> **SHEPHERD FENNIMORE:** Run from thirty fights like that, with a Mercylamb beside you, no Echoes knocked out, none of yours fainted...
> **SHEPHERD FENNIMORE:** And at thirty-two it becomes a Kindram. A ring of happy little friends around it. All the ones you let go.

> **SHEPHERD FENNIMORE:** But the heart can crack. If you knock out a hundred wild Echoes and catch none of them...
> **SHEPHERD FENNIMORE:** It gets cold. Hollow. At thirty-two it becomes a Dustram. Dusty. Grinning. Very, very alone.
> **SHEPHERD FENNIMORE:** Catching even one resets the cold. It's never too late, you see. Not until it's grown.
> **{PLAYER} chooses:**
> - "Why would anyone choose the cold path?" → **SHEPHERD FENNIMORE:** "Some want to be strong more than they want company. It's a lonely kind of strong."
> - "Which path is right?" → **SHEPHERD FENNIMORE:** "The one you can live with. I only ask that you choose it, and not drift into it."
> **SHEPHERD FENNIMORE:** Here. A shepherd's bell. It rings soft for every gentle run, and low for every knockout. You'll always know where you stand.
> **TIPS:** TIP: Wild Echoes that get knocked out go home grumpy. TIP: Nobody's really hurt. TIP: But the lamb can tell.

> **SHEPHERD FENNIMORE (later, `RES_MERCY` 30+):** Listen. The bell sings now. Your lamb is ready to be kind forever.
> **SHEPHERD FENNIMORE (later, `RES_NOCATCH` 100+):** The bell's gone quiet. ...I'll still be here. If you ever want to sit in the flowers.

**Result:** gets the Shepherd's Bell and 1 Gilded Ink.
- **Sparelamb** → Mercylamb at Lv 16.
- A **Mercylamb** that reaches Lv 32 after 30 mercy runs (`RES_MERCY`) Ascends into **Kindram**.
- A **Mercylamb** that reaches Lv 32 after 100 defeats without a catch (`RES_NOCATCH`) Ascends into **Dustram** instead. If both counters are done, the kind path wins unless the player turns down the evolution once (then the Dustram path happens at the next level-up).

---

#### RES-E29: "Box and Twin" (Boxtortle line SPLIT, trade)
**Type:** Evolution (stealth; split by trade)
**Where:** The Orbit Deck cargo bay and lab   **Trigger:** Lift a box in the cargo bay and find Sergeant Snooze under it   **Needs:** `RES_ORBIT`
**Reward:** the Cardboard Box (decoration: you can wear it on the map; Echoes don't notice you while you stand still in it), the **Clone Gene**, 1 Gilded Ink.

> *(A big cargo bay. Hundreds of cardboard boxes. One of them is breathing.)*
> **SERGEANT SNOOZE:** *(whispering)* Don't. Lift. The box.
> **SERGEANT SNOOZE:** *(whispering)* ...You lifted the box.
> **SERGEANT SNOOZE:** I'm Sergeant Snooze. I teach stealth. You are bad at it. That's okay. Most people start bad.
> **SERGEANT SNOOZE:** The Boxtortles here are the best sneakers on the ship. Never get spotted. Never get hit.
> **SERGEANT SNOOZE:** Win ten battles without your Boxtortle taking a single hit. Then level it up. It'll get its sneaking suit.
> **SERGEANT SNOOZE:** Practice first. Get across the bay without the guard drones seeing you. Use the boxes.

> *(Stealth minigame: guard drones with vision cones. Hide under boxes. If seen, a "!" pops up and you go back to the last box. No battles.)*
> **SERGEANT SNOOZE (if you make it):** ...Good. Very good. Take my spare box. Wear it with pride. Quietly.

> *(In the lab, a nervous man in a lab coat is whispering to a test tube.)*
> **DR. HELIX:** Oh! Oh, you startled me. And Gene. This is Gene. A test tube. He's a very good listener.
> **DR. HELIX:** I'm Dr. Helix. I study the Sneaktortles. They have a twin gene, you know. A secret one.
> **DR. HELIX:** If one is traded holding this, the Clone Gene, it comes back... different. A twin. Blond crest, long coat, a big attitude.
> **DR. HELIX:** I don't know why trading does it. I think it likes the trip. Gene thinks so too.
> **DR. HELIX:** Take one. Barter Bea at the Rift Gate does round-trip trades if you've no friend to trade with.
> **DR. HELIX:** Or keep your Sneaktortle as it is, and at forty-two it becomes a legend of its own. Your call. Gene says hi.

**Result:** gets the Cardboard Box, the **Clone Gene** (Dr. Helix makes a new one each week) and 1 Gilded Ink.
- A **Boxtortle** that levels up after 10 no-hit wins (`RES_NOHIT`) Ascends into **Sneaktortle**.
- A **Sneaktortle** at Lv 42 Ascends into **Ghosttortle**.
- A **Sneaktortle** traded while holding the Clone Gene Ascends into **Twintortle** instead (Barter Bea's Round-Trip Trade, PRO-E02, or Swap-Shop Sally, CAP-S06).

---

#### RES-E30: "Again, and Again" (Embraven line; the Loop Below; gear)
**Type:** Evolution, roguelike dungeon (gear)
**Where:** The Loop Below, under the Glitch Fields   **Trigger:** Open the trapdoor past the upside-down tree   **Needs:** `RES_M06`
**Reward:** **Lucky 1-Up Cap** (Head), a Boon each run, Biscuit's Collar (key item: shows `RES_NOHEAL`), 2,000 coins on the first clear.

> *(A red stone hall. Torches burn sideways. The doors rearrange themselves with a "shhhk" every time you blink.)*
> **TIPS:** TIP: This is the Loop Below. TIP: Every time you come in, the rooms are different. TIP: I hate it. TIP: It's very exciting.
> *(A young raven with a laurel of tiny flames on its head swoops past. It's an Embraven, and it's in a hurry.)*
> **TIPS:** TIP: It's trying to escape. TIP: It always is. TIP: It never gives up. TIP: Respect.

**How a run works:**
- A run is 8 rooms. Each room is a battle, a puzzle or a treasure. Rooms are random.
- After each battle room, pick 1 of 3 **Boons**: little gifts of light that last until the run ends (for example: "+10% Blaze moves," "heal 10% after each battle," "first move each battle is a critical hit").
- You can't use healing items in the Loop Below. Boons that heal do count as healing for `RES_NOHEAL`.
- If your whole party faints, you wake up at the trapdoor. No loss of coins. "Again?" floats over the door.
- One wild Embraven appears in a random room each run.

**Room 8: the Doorkeeper.**
> *(A big gate. In front of it, a puppy with three heads, wagging one tail.)*
> **BISCUIT (left head):** HI!
> **BISCUIT (middle head):** Hello. Welcome to the last room. We're the doorkeeper.
> **BISCUIT (right head):** We're supposed to be scary. Grr. Was that scary?
> **BISCUIT (middle head):** Everyone who comes down here is trying to get out. Up. To the surface. To the sunrise.
> **BISCUIT (left head):** The ravens try the hardest! They fall down, and they pop back up, and they try again!
> **BISCUIT (right head):** It's very inspiring. We cry a lot. All three of us.
> **BISCUIT (middle head):** We have to battle you. It's the rule. Don't worry. We're mostly fluff.
> **BATTLE:** Biscuit (Early: Runraven Lv 30, Hellhornet Lv 30, Emberboar Lv 30 / Mid: Boonraven Lv 44, Hellhornet Lv 44, Emberboar Lv 44 / Late: Escaraven Lv 56, Hellhornet Lv 56, Flamelord Lv 56)
> **BISCUIT (if you win):** YOU WIN! / You may pass. / Can we come? We can't come. We have a job.
> **BISCUIT (if you lose):** Again? / Again. / AGAIN! We love again!

> *(The gate opens on a little ledge in Spawn Point, at sunrise. The player is back on the surface.)*
> **BISCUIT (from below, middle head):** For the first time out: a hat! It's lucky! It gives you one more try. Once a day.
> **BISCUIT (right head):** And a collar! Ours! A spare! It counts how many fights your raven wins without being healed.
> **BISCUIT (left head):** Five in a row, it learns the gods' gifts! Ten in a row, in the New Game+, it reaches the sunrise! BYE! COME BACK!

**Result:** gets the **Lucky 1-Up Cap**, Biscuit's Collar and 2,000 coins the first time. Each later clear gives 500 coins and a random Pixel Ink, Fine Ink or Exp Scroll.
- **Embraven** → Runraven at Lv 18.
- A **Runraven** that levels up after 5 wins in a row without being healed (`RES_NOHEAL`) Ascends into **Boonraven**.
- A **Boonraven** that levels up after 10 wins in a row without being healed, in New Game+ (`RES_NGPLUS`), Ascends into **Escaraven**.

---
### X9. Gear table

Fifteen wearable pieces. The three **Checkpoint** pieces form a set. None of them copies any famous character's outfit: they're in the Reach's own style (square pixels, save-icon green, arcade neon).

| Gear | Slot | Looks like | Power-up | Where / how to get it |
|---|---|---|---|---|
| **Pixel Shades** | Head | Big square sunglasses with chunky pixel edges | Pixel-type wild Echoes appear 50% more often **(RR)** | Free from Skinsmith Suki, RES-S09 |
| **Lucky 1-Up Cap** | Head | Round green cap with a white heart and a tiny "+1" stitched on the brim | Once a day, the first Echo that would faint keeps 1 HP instead | Biscuit, first clear of the Loop Below, RES-E30 |
| **Retro Headset** | Head | Chunky grey-and-teal headphones with a little antenna that blinks | Pings when a hidden item, crate, chest, Fallen Star or Gold Ring is within 10 tiles (a blip sound and an arrow) | Norbert, end of the Patch Notes arc, RES-S33 |
| **Checkpoint Helm** | Head | Silver helm with a green save-icon crest | Set piece. With the full set: once a day, walking past any checkpoint flag fully heals the party | Raid Leader Bram, RES-S24 |
| **High Score Hoodie** | Top | Black arcade-staff hoodie with neon "HI" on the back | +10% Ink success: the Rune Ring zone is 10% bigger and High Score targets are 10% lower **(RR)** | Retro Collector Rex, all 4 cabinets, RES-E10 |
| **Checkpoint Mail** | Top | Silver chest plate with a green flag emblem | Set piece. Your Echoes take 5% less damage in trainer battles | Knight Aldric, RES-E24 |
| **Checkpoint Greaves** | Bottom | Silver leg plates with green trim | Set piece. Light (the travel move) lights a bigger circle | Chronicler Tock, RES-S21 |
| **Speedrun Track Pants** | Bottom | Swishy blue track pants with a stopwatch patch | Gale-type Echoes in the party get +10% EXP | Time Trial Tamsin, RES-E13 |
| **Turbo Sneakers** | Shoes | Bright orange runners with tiny lightning bolts | Run 30% faster in Respawn Reach, 15% faster elsewhere | Speedrunner Zip, RES-S30 |
| **Girder Boots** | Shoes | Red work boots with springy yellow soles | Field ability **Hop**: jump over 1-tile gaps marked yellow-and-black (optional shortcuts and bonus items in Girder Yard, Crate Canyon, the Deep Mine and Summit Stairs) | Foreman Rivetta, RES-E08 |
| **Combo Wristband** | Accessory | Red sweatband with a "x10" combo counter | Brawl- and Ki-type Echoes in the party get +10% EXP | Bell Belinda, Champ Ladder, RES-S22 |
| **Lucky Ticket Charm** | Accessory | A gold arcade ticket on a string | +20% coins from battles and +20% tickets from cabinets | Skin Shop, 5,000 coins (after RES-S09) |
| **Night Guard Badge** | Accessory | Star-shaped guard badge with a little flashlight | Your Echoes can't get Fear at night, and night-only wild Echoes appear 50% more **(RR)** | Night Guard Nico after 5 shifts, RES-E14 |
| **Pixel Wing Cape** | Back | Short sky-blue cape that flaps in 2 frames | Field ability **Long Glide**: Glide goes twice as far (6 optional ledges with bonus items) | Starkeeper Twinkle, RES-S12 part 2 |
| **Boombox Pack** | Back | A small square speaker backpack with glowing rings | Rhythm-type High Score rounds play 15% slower, and sound moves get +10% power | Dance Queen Dee, RES-S31 |

**Notes for the engine:**
- "+EXP for a type" applies to any Echo with that type (main or second).
- The Lucky 1-Up Cap and the Checkpoint set heal reset at 6 AM game time.
- Gear power-ups are switched off in Sovereign Trials (so Trials stay fair) but still show on the character.
- Suki re-sells any piece already found (RES-S09), so lost or sold gear can always be replaced.

---

### X10. New Game+ in Respawn Reach, and other new rules

**New Game+ (Respawn Reach only).** After `CREDITS_DONE` and `RES_SHARD`, the pedestal on top of Continue Spire shows a new menu: "NEW GAME+? (RESPAWN REACH)."
> **TIPS:** TIP: New Game+! TIP: You keep everything. Echoes, items, gear, me.
> **TIPS:** TIP: But the Reach gets harder. Chapter Masters, Undo, Hotfix, raids, all tougher. TIP: Like a sequel. TIP: In the same game.
> **{PLAYER} chooses:**
> - "Start New Game+." → *(The screen flashes green. A chime: "NEW GAME+ STARTED." Sets `RES_NGPLUS`.)*
> - "Not yet." → **TIPS:** "TIP: It'll be here. TIP: It's always here. TIP: That's the point of this place."
- `RES_NGPLUS` doesn't reset the save. It opens **rematches** with all four Respawn Reach Chapter Masters (their Late teams +8 levels, one extra new Echo each: Zip adds Goldmoa, Bex adds Kegtyrant, Pix adds Armadasquid, Lyle adds Arsenacham), Formation's Endless mode, and the NG+ counters.
- The NG+ conditions are: Mothersquid → Armadasquid (Formation Endless), Arsenacham → Omnicham (beat all four NG+ Chapter Master rematches), Boonraven → Escaraven (10 no-heal wins in a row, counting only after `RES_NGPLUS`).
- Other Realms may add their own NG+ the same way. This one only changes Respawn Reach.

**Other rules this section relies on:**
1. **The Stat Tracker counters** (X3), with per-Echo counters on a "Stats" tab.
2. **Wearable gear** (X4, X9): six slots, the Wardrobe tab, small power-ups, some limited to Respawn Reach.
3. **Kind / harsh tags** on choices (`RES_KIND`, `RES_HARSH`). Other Realms could tag their choices too; they'd count toward Commandfal.
4. **Releasing Echoes** at the Free Dock (RES-E25), with the safety rules there. Released Echoes walk back to their home area and wave.
5. **The Jelly Wagon** (RES-E18): a held item that counts up to 3 more Echoes for the Peachlump check.
6. **Game time "nights in a row"** (Nightbadger) uses the game clock: a "night" is 8 PM to 6 AM.
7. **The siren** (Cagemantis): plays at midnight in Greyfog Lane, or for 1 minute after the Siren Bell.
8. **Fog**: Greyfog Lane is always foggy. Fog weather in other Realms (like Hollowmere) also counts for Fogmantis.
9. **"Right away" evolutions** (marked in X3): some feats evolve the Echo at the moment the counter fills, not at the next level-up.

---

### RES-N2: NPC lines for the new areas

Lines marked *(after X)* replace the normal line once that flag is set. *(if wearing X)* lines play when the player wears that gear.

#### Spawn Point and Sunny Suburb
> **SKINSMITH SUKI:** Builds, builds, builds! Show me your build. *(if wearing Pixel Shades)* "Classic. Nine out of ten."
> **STATKEEPER CASS:** Fact: there are 50 new kinds of Echo in the Reach. Fact: I've seen 3. Fact: I need to go outside.
> **TILLY TALLYBELL:** Loans! Lovely loans! Today's interest rate: zero! Tomorrow's: also zero! Ha!
> **MAMA MARIGOLD:** Cookie? *(after `RES_MOMCALL`)* "Pip called! Did you hear? Pip CALLED! I'm baking a hundred cookies."
> **HANDY HATTIE:** *Ka-chunk.* Need a fix? *(after RES-S14)* "Whole street's happy. Even the sprinkler. Listen to it go."
> **MR. POOL:** I'm dry! I've been dry for days! I don't trust it!
> **KID TWIG:** I have a FLOOR. Do you have a floor? Everyone should have a floor.
> **MOODKAT WATCHER MILO:** A Moodkat's gem goes green when it's happy. Max Bond, Lv 20, and it moves into its own little house. Homekat!
> **INK SHOP CLERK BYTE (after RES-S15):** Tilly's still here. She brought a plant. It's a nice plant. Thank you! Come again!
> **SQUARE COW (after RES-E19):** Moo. *(It twinkles. Something fell out of it. It looks relieved.)*

#### Level 1-1 Plains, Crossing Lane and the Pipe Garden
> **CROSSING GUARD PEARL:** *FWEET!* Look both ways! Then a third way! There isn't a third way. Look anyway!
> **FLAP KID FINN:** *(taps a button over and over)* I've flapped between 2 pipes. My record's 3. Flapfins never grow. They just get better at flapping.
> **FLAP KID FINN:** That's the game. Flap. Bonk. Again. Flap. Bonk. Again. I LOVE it.
> **PLAINS TRAINER (Duck Herder Dale):** My ducks are crossing! Battle me while they cross!
> **BATTLE:** Duck Herder Dale (Hopduck Early Lv 8, Dropple Early Lv 8 / Mid: Logleaper Lv 28, Peachlump Lv 27 / Late: Crossdrake Lv 43, Royaljel Lv 43)
> **DALE (defeat):** Quack. I mean, good game. I've been around ducks too long.

#### Harvest Hollow
> **MAYOR CLOVER:** I made a list of things I'm grateful for! You're on it! Number four! After jam.
> **GARDENER PRIM:** Honestly! *(after RES-S17)* "Honestly, it's been calm. Suspiciously calm. Where's the goose."
> **FARMER OATS:** I grow radishes. The goose steals radishes. I'm starting to think the goose is my best customer.
> **JELLY RANCHER GUMMY:** Boing! Boing boing. That means hi in jelly.
> **TOWER TOPPER TUCKER:** Timber! *(nothing falls)* ...I like to say it anyway.
> **PAINTER SUMI:** Slow line. Then light. *(after RES-S20)* "Good mornings since you came. Good is enough."
> **HOLLOW TRAINER (Fisher Flo):** The Glitch Carp only bites at night. Everything good bites at night. Battle!
> **BATTLE:** Fisher Flo (Blobslug Early Lv 14, Dropple Early Lv 15 / Mid: Chainslug Lv 30, Peachlump Lv 30 / Late: Combudi Lv 45, Royaljel Lv 45)
> **FLO (defeat):** Snapped my line. And my winning streak. Both!
> **LOANSTER STALL KEEPER (Ledger Lark):** Little Loansters love coins. Carry ten thousand and they'll want to open a shop. Big dreams, small apron.

#### Turbo Loop, Moa Ranch and the Neon Skyway
> **MOA RANCHER ROSA:** Darlin'! Have you fed your bird? Feed your bird.
> **TIME TRIAL TAMSIN:** One fifty-nine. One fifty-nine. One fifty-nine. That's my lucky number. It's three numbers.
> **RIVAL RIDER RUSTY:** Next Derby I'm winning! I've been eating my vegetables! My moa's been eating mine too!
> **ANNOUNCER VOX (after RES-S30):** I'M BACK TO FULL SPEED! I SAID THAT ALREADY! FAST!
> **SPEEDRUNNER ZIP (if wearing Turbo Sneakers):** My old runners! They look good on you! Fast good!
> **SKYWAY TRAINER (Pilot Zoomi):** Neon! Speed! Catfish! Battle!
> **BATTLE:** Pilot Zoomi (Hoverbel Early Lv 17 / Mid: Jetcatfin Lv 32, Hoverbel Lv 30 / Late: Boltcatfin Lv 46, Jetcatfin Lv 45)
> **ZOOMI (defeat):** Crashed. Softly. The track is very bouncy for safety.

#### Blockton, Girder Yard, Crate Canyon and the Deep Mine
> **FOREMAN RIVETTA:** HELLO! I'M NOT ANGRY! I'M JUST LOUD!
> **INSPECTOR CRAGG:** Crate count: {RES_CRATES}. Mood: secretly delighted.
> **FEATHERFACE:** Oo-wah. Spinny ones, safe. Oo-wah.
> **DR. RIVET:** This is Bolt 4,017. His name is Kevin. He's Gertrude's brother.
> **FORGE WARDEN IGNIS:** Hmph. Fine. *(That's all he ever says.)*
> **THE BOSS (Kegtyrant, Girder Yard top):** *(If you were kind in RES-E08: it rolls you a barrel, gently. If harsh: it sulks, and throws barrels a bit faster.)*
> **YARD TRAINER (Welder Wanda):** Sparks! Girders! Battle!
> **BATTLE:** Welder Wanda (Barrelump Early Lv 16, Cratequoll Early Lv 16 / Mid: Girderwomb Lv 30, Twistquoll Lv 31 / Late: Kegtyrant Lv 46, Vortexquoll Lv 46)
> **WANDA (defeat):** Welded shut. My mouth. Just kidding. Good fight.
> **CANYON TRAINER (Smasher Sam):** I smash crates for fun. And trainers! Gently!
> **BATTLE:** Smasher Sam (Cratequoll Early Lv 18 / Mid: Twistquoll Lv 34 / Late: Vortexquoll Lv 48, Riptoat Lv 46)
> **SAM (defeat):** I've been smashed. Inspector Cragg, did you count that?
> **INSPECTOR CRAGG:** No. You're not a crate.

#### Coin-Op City: the Bonus Basement, Beat Floor, Science Arcade, Combo Tower, Pizzeria, Sepia Alley, the Drowned Arcade
> **RETRO COLLECTOR REX:** *(whispering)* Mint condition. Mint. Condition.
> **PADDLE PETE (Bonus Basement, back table):** Bip. Bop. Bip. Bop. The paddle game never changes. That's why I love it.
> **PADDLE PETE:** Paddlays are like that too. One stage. Perfect the first time. Bip.
> **COMBO KID CLEO:** One-two-three-FOUR-POP! Are you counting? You should be counting.
> **DANCE QUEEN DEE:** Again, from the top! *(if wearing Boombox Pack)* "You brought my speaker! Turn it UP!"
> **MC MIXTAPE:** Believe in yourself. And your feet. And your... beat. Sorry. Every time.
> **TESSA (Science Arcade lobby):** Welcome back, test subject. I have prepared a new room. It is room seven again. I like room seven.
> **MASTER RUO:** Slowly. Even in a fast tower. Slowly.
> **BELL BELINDA:** *DING!* That was for you. You're doing great. *DING!*
> **KING KAPOW:** I'm training a Jabrat now. Little guy. Hits like a big guy. I'm so proud I could kapow.
> **NIGHT GUARD NICO:** *(daytime)* I'm a day guard now! It's so bright! I'm still a bit jumpy!
> **DUKE DEALER:** Hey kid! Deal of the day! *(after `RES_CONTRACT_REFUSED`)* "...Not for you. You read the fine print. Ugh."
> **SEPIA ALLEY THIMBLET:** *(a scratchy old-cartoon voice)* We're free! We're free! Tip-tip-tip of the thimble to ya!
> **DIVER MARLOW:** Hm-hm-hmm. *(drip)* Mind the drip.
> **MR. GLIMMERBY (Pier, after RES-E25):** Vials! Glow! Power! Efficient! ...Nobody's buying today. Hmph.
> **BASEMENT TRAINER (Quarter Queen Quinn):** I've got a quarter for every cabinet down here. That's a lot of quarters. Battle!
> **BATTLE:** Quarter Queen Quinn (Invadink Early Lv 18, Snoutle Early Lv 18 / Mid: Swarmsquid Lv 34, Cubesnoot Lv 34, Wedgecuttle Lv 34 / Late: Mothersquid Lv 48, Cubesnoot Lv 48, Hyperspacid Lv 48, Paddlay Lv 48)
> **QUINN (defeat):** Game over. Insert another quarter. I'm out of quarters.
> **BEAT TRAINER (Breakdancer Bix):** Spin! Spin! Battle! Spin!
> **BATTLE:** Breakdancer Bix (Steplet Early Lv 20, Lyrebeat Early Lv 20 / Mid: Arrowhare Lv 35, Rhymebird Lv 35 / Late: Perfectare Lv 49, Rhymebird Lv 49)
> **BIX (defeat):** I'm dizzy. That's normal. That's my whole life.

#### Checkpoint Keep, the Raid Hall, Frostfang Ridge
> **SISTER CANDELA:** One candle for you. Always one for you.
> **CHRONICLER TOCK:** Tick. Today's page: you. Tock.
> **RAID LEADER BRAM:** The plan. Is. On. The. Board. *(after RES-S24)* "Barnaby read the plan! He charged in second! Progress!"
> **BRAVE BARNABY:** BAAARNABYYYY! ...Hi. Just warming up.
> **GUILDMISTRESS IVY:** Pick a path. Walk it well.
> **KNIGHT ALDRIC:** I'm packing soup. For the ridge. It's a long climb. Soup helps.
> **COUNT FLAPWELL (Candle Stair, if kind in RES-S19):** My dark corner. My moody, cozy corner. Thank you.
> **RAID HALL TRAINER (Squire Sienna):** I'm a squire! I want to be a paladin! Battle me and I'll get closer!
> **BATTLE:** Squire Sienna (Prinlion Early Lv 22, Chargelet Early Lv 21 / Mid: Paladion Lv 34, Raidrooster Lv 33 / Late: Crusalion Lv 48, Raidrooster Lv 47, Valorkit Lv 47)
> **SIENNA (defeat):** A loss! I'll write it in my squire book! Under "learning."
> **NORBERT (Retro Rhoda's workshop, after `RES_HOTFIX_REFORMED`):** Known issue: Rhoda's level 3 is still too hard. But fun. I wrote that forty years ago. Still true.
> **RETRO RHODA (after `RES_HOTFIX_REFORMED`):** I've got a tester again. Mind the floppies. And mind Norbert. He's very thorough.

#### Static Manor, Greyfog Lane, Summit Stairs, the Cinder Steps
> **CARETAKER GLOAM:** *(creeeak)* Sorry. Floorboard. *(creeeak)* Sorry. Me.
> **THE COAT (Coatrhino, in a doorway):** *(It tips its hat. It's very polite for a rhino in a trench coat.)*
> **BELLRINGER OTTOLINE:** Midnight soon. Want to hear the town sing?
> **CLIMBER JUNIPER:** You can do this. *(after RES-E20)* "We can do this. We did this."
> **FIREKEEPER EMBRY:** Rest. Then rise. That's all.
> **MANOR TRAINER (Ghost Hunter Gilly):** I hunt ghosts! I've found zero! Battle me while I keep looking!
> **BATTLE:** Ghost Hunter Gilly (Stalkhorn Early Lv 24, Animabadger Early Lv 24 / Mid: Coatrhino Lv 36, Showbadger Lv 35, Fogmantis Lv 34 / Late: Tyrhino Lv 50, Nightbadger Lv 50, Cagemantis Lv 50)
> **GILLY (defeat):** Spooked! By you! Is that a ghost? Are YOU a ghost?
> **MOUNTAIN TRAINER (Hiker Peaks):** Up is the best direction. Battle!
> **BATTLE:** Hiker Peaks (Summitpika Early Lv 22, Ashboar Early Lv 22 / Mid: Dashpika Lv 35, Hollowboar Lv 36 / Late: Peakpika Lv 50, Emberboar Lv 50)
> **PEAKS (defeat):** Down is also a direction. I'm going that way now.

#### The Orbit Deck
> **CAPTAIN VALE:** What's your call, Echoweaver?
> **CREW CHIEF KIKO:** Checklist! Checklist! Have you checked your checklist?
> **QUARTERMASTER HEX:** Armor. Good.
> **DR. HELIX:** Gene says you look well today. I agree with Gene.
> **SERGEANT SNOOZE:** *(from inside a box)* ...I'm not here.
> **SIGNAL OFFICER NOVA:** Day off. Hunting nothing. It's weird. I like it. Your Shellshot rolls nicely, by the way.
> **DECK TRAINER (Ensign Echo-7):** Ensign reporting! For battle! And snacks!
> **BATTLE:** Ensign Echo-7 (Commandfal Early Lv 20, Crewpole Early Lv 20, Plateram Early Lv 21 / Mid: Ensignfal Lv 34, Taskfrog Lv 33, Visoram Lv 34 / Late: Captainfal Lv 48, Taskfrog Lv 47, Ringram Lv 48, Ghosttortle Lv 47)
> **ECHO-7 (defeat):** Battle lost. Snacks still available. So, half a win.

#### The Underdeep and the Loop Below
> **LAMPLIGHTER WICK:** Hm hm hmm. The map grows. So do you.
> **THE SLEEPING KNIGHT (after RES-E22):** *(It snores softly. Tiny lanterns float around it.)*
> **BISCUIT (left / middle / right):** HI! / Hello again. / Did you bring a snack? We're allowed snacks.
> **LOOP RAVEN (a wild Embraven, if you're slow):** *(It flaps at the door impatiently. It wants to go. Again.)*

---

### Pageturner contacts (new)

#### Statkeeper Cass (from RES-S10)
> **Call 1:** "Fact: this is a phone call. Fact: I don't like phone calls. Fact: I wanted to say your crate count is {RES_CRATES}. Bye."
> **Call 2:** "Fact: your best streak is higher than Undo's. Fact: I told him. Fact: he hung up on me."
> **Call 3 (any counter hits its target):** "Fact: one of your Echoes is READY. Fact: I'm excited. Fact: that's a feeling. Gross. Go!"

#### Norbert (from RES-S33)
> **Call 1:** "Patch notes, version two point one. Added: a phone call. To say thanks. ...That's the whole patch."
> **Call 2:** "Rhoda's new game has a final boss now. It's a dragon. It's got three heads. Biscuit insisted."
> **Call 3 (after `INTERLUDE_3_DONE`):** "Undo got to level 3. He didn't cheat. He cried a little. Known issue. Working as intended."

---
### X11. New items: where to get them

Every evolution item, tutor, counter tool and key item in this section. "Repeat" says how to get another.

| Item | What it does | Where to get it | Repeat |
|---|---|---|---|
| **Stat Tracker** | Lorebook page showing every counter; adds a "Stats" tab to each Echo | Statkeeper Cass, RES-S10 | Key item |
| **Wardrobe** (tab) | Lets the player wear gear | Skinsmith Suki, RES-S09 | Key item |
| **Barrel Staves** + **Stave Bundle** | Girderwomb holds 25+ and wins 10 in Blockton → Kegtyrant | Rivetta (bundle + 10 staves), RES-E08; smash Girder Yard barrels (1 each) | Barrels roll forever |
| **Guardian Feathers** (3) | Twistquoll at Lv 38 holding all 3 → Vortexquoll | Featherface's feather crates in Crate Canyon, RES-E09 | Kept (not used up) |
| **Dual Fighter chip** | Swoopfly at Lv 40 holding it → Captivore | Twin Wings cabinet, Bonus Basement, RES-E10 | Clear the cabinet again for another |
| **Warp Button** | Use on Wedgecuttle → Hyperspacid | Vector Void cabinet, RES-E10 | 1 a week |
| **Chain Mode** | Stack Attack mode; a 5-chain evolves Chainslug → Combudi | Combo Kid Cleo, RES-E11 | Always on |
| **Ring Gun** | Field tool inside the Science Arcade only | TESSA, RES-E12 | Key item |
| **Berry Bucket** + **Pixel Berries** | Feed 30 to Moachick → Ridermoa | Rosa, RES-E13; berries from Farmer Bales (RES-E07) and every RES Ink Shop | Shops |
| **Security Tablet** | Shows the pizzeria's cameras | Night Guard Nico, RES-E14 | Key item |
| **Dance Pad** | Steplet holding it, 10 wins → Arrowhare | Dance Queen Dee, RES-E15 | Dee gives a spare if lost |
| **Sound-move lessons**: Beat Drop, Echo Verse, Bass Boom, Hype Chorus | Sound moves (for Lyrebeat's 10 sound wins) | MC Mixtape, the Beat Floor, RES-E15 (1 Pixel Ink each) | Any time |
| **Chain Yank** disc | Heavy Brawl move | Master Ruo, RES-S23; tutor stand on floor 10 (1 Pixel Ink) | Any time |
| **Copy Chip** | Use on Weaponeon (Lv 50+) → Arsenacham | Dr. Rivet, RES-E16 part 2 | Dr. Rivet builds another each week |
| **Knight Crest, Arcane Scroll, Shade Cloak, Mend Charm, Longbow Token, Lute Pick, Monk Wraps, Summon Gem** | Use on Blankit → Valorkit, Spellkit, Sneakit, Healkit, Archkit, Bardkit, Fistkit, Callkit | Guildmistress Ivy's Class Hall trials, RES-E17 (one free) | Trial once a day, or 3 Raid Tokens |
| **Raid Tokens** | Currency for class items | Raid Leader Bram, RES-S24 (5), and the Friday raid (3) | Weekly raid |
| **Jelly Wagon** | Held by Peachlump; counts up to 3 extra Dropple-line Echoes | Jelly Rancher Gummy, RES-E18 | Key held item |
| **Sticky Ball** | Clumpbeet holds it; 500 pickups → Cosmobeet (Lv 30+) | Duchess Comet, RES-E19 | Key held item |
| **Royal Rainbow** | Use on Cosmobeet (Lv 50+) → Starbeet | Duchess Comet's rolling minigame, RES-E19 | 1 a week |
| **Summit Strawberry** | Big Bond boost (for Peakpika's max Bond) | Climber Juniper, "together" ending, RES-E20 | Replay the climb |
| **Mirror Shard** | Dashpika at Lv 36 at night holding it → Mirrorpika | Climber Juniper, "power" ending, RES-E20 | Replay the climb |
| **Devil's Contract** | Use on Fingershot → Hellhench | Duke Dealer, Lucky Dice Parlor, RES-E21 | Always on his desk, free |
| **Pale Charm** | Vesselskate at Lv 48 holding it → Sealstrider | The Underdeep's three statues, RES-E22 | Kept |
| **Heat Coil** | Use on Plasmermit (Lv 52+) → Huntermit | Crystal Caverns vent, the Underdeep, RES-E22 | 1 a week |
| **Void Shard** | Morphermit at Lv 36 holding it in the Glitch Fields → Phazermit | A missing tile in the Glitch Fields, RES-E22 | Re-forms weekly |
| **Ember of Kindling** | Use on Emberboar → Flamelord | Firekeeper Embry, "link" choice, RES-E23 | Return weekly, choose again |
| **Dark Sigil** | Use on Emberboar at night → Darkboar | Firekeeper Embry, "dark" choice, RES-E23 | Return weekly, choose again |
| **Ashen Flask** | Heals the party once; refills at the Save Point Inn | Firekeeper Embry, RES-E23 | Refills |
| **Cursed Runeblade** | Use on Crusalion → Lichlion | Frostfang Ridge, RES-E24 | Re-forms in the ice |
| **Harvest Vial** | Use on Diveatee → Plasmatee | Mr. Glimmerby, RES-E25; Pier stall 3,000 coins | Shop |
| **Free Dock** | Release Respawn Reach Echoes (7 → Guardatee) | Diver Marlow, RES-E25 | Always open |
| **Sabotage Chip** | Crewpole at Lv 24 at night holding it → Sustoad | Orbit Deck vents, RES-E26 | Kiko keeps a spare |
| **Crew Badge** | Travel to and from the Orbit Deck | Crew Chief Kiko, RES-E26 | Key item |
| **Captain's Log** + **Bridge Sim** | Kind/harsh tally; one tagged choice a day | Captain Vale, RES-E27 | Daily |
| **Shepherd's Bell** | Shows mercy runs and no-catch defeats | Shepherd Fennimore, RES-E28 | Key item |
| **Clone Gene** | Sneaktortle traded holding it → Twintortle | Dr. Helix, RES-E29 | 1 a week |
| **Cardboard Box** | Wear on the map; still = unseen by wild Echoes | Sergeant Snooze, RES-E29 | Key item |
| **Biscuit's Collar** | Shows no-heal streaks (Runraven, Boonraven) | Biscuit, RES-E30 | Key item |
| **Puff Star** | Use on Swallowpuff (Lv 36+) → Copypuffer | Starkeeper Twinkle, RES-S12 | Every full moon |
| **Inn phone** + **Cookie Tin** | Call Mama Marigold (Battypossum Lv 40+ → Rockinpossum) or Grandpa Wren (Bond) | Save Point Inn lobby; Mama Marigold, RES-S13 | Any time |
| **Wooden planks** | For Kid Twig's floor and the Hall workshop | Crate Canyon crates; Handy Hattie (50 coins) | Daily crates |
| **Ledger** + **Starter House** | Loan tracker; a home base | Tilly Tallybell, RES-S15 | Key item |
| **Garden Key** | Opens Prim's shed | Gardener Prim, RES-S17 | Once |
| **Tower Tally** | Shows tower wins before the Stat Tracker | Tower Topper Tucker, RES-S18 | Key item |
| **Holy Flask** | Chainmongo levels up in Checkpoint Keep at night holding it → Nightbane | Sister Candela, RES-S19 | Refills nightly |
| **Sun Brush** | Use on Brushkit (Lv 44+) → Solarbrush | Painter Sumi, RES-S20 | Sumi carves one a week |
| **Hero Medal** | Use on Bladenewt in the Lag Temple → Valornewt | Chronicler Tock, RES-S21 | Tock keeps a copy |
| **Hellforge Shard** | Shredstoat at Lv 45 holding it → Rampstoat | Forge Warden Ignis, RES-S25 | Every Monday |
| **Virus Vial** | Use on Tyrhino (Lv 55+) → Mutarhino | Static Manor lab, RES-S26 | Every full moon |
| **Manor Key** | Static Manor shortcut | Caretaker Gloam, RES-S26 | Key item |
| **Siren Bell** | Plays the siren for 1 minute in Greyfog Lane, once a day | Bellringer Ottoline, RES-S27 | Daily |
| **Shield Core** | Ringram with 50 wins levels up holding it → Legionram | Quartermaster Hex, RES-S28 | Hex keeps a spare |
| **Tester's Badge**, **Unfinished Level** | Key items for the arc finale | Retro Rhoda's drawers; Ignis's forge, RES-S32 | Arc only |
| **Exp Scroll** | An Echo gains a level (useful for place-based Ascensions) | Pantheos PAN-S06; Night Guard Nico (night 3 on), RES-E14; Loop Below clears, RES-E30 | Repeatable |

Decorations (no effect): Duckling Sash, Golden Toolbox, Paid-in-Full Bell, Berry Hat, Prim's Straw Hat, Champ Belt, Chain Ribbon, Master Ruo's Sash, heart cube, Boss Emblem case, Guild Banner, Star Lamp, Juniper's Scarf, Diver's Lamp.

---

### X12. New flags

| Flag | Meaning |
|---|---|
| `RES_WARDROBE` | Wardrobe tab unlocked (RES-S09) |
| `RES_TRACKER` | Stat Tracker received (RES-S10) |
| `RES_S11` | Crossing Lane crosswalk painted |
| `RES_MOMCALL` | A Battypossum called Mama Marigold (RES-S13) |
| `RES_HOUSES` | Sunny Suburb houses fixed (0 to 5) |
| `RES_LOAN` | Coins paid on Tilly's loan (0 to 100,000) |
| `RES_HALL` | Harvest Hollow Community Hall restored |
| `RES_TOWER_CLEAR` | Combo Tower cleared |
| `RES_RAID` | First raid done |
| `RES_MANOR` | Static Manor cleared |
| `RES_ORBIT` | Orbit Deck reached (RES-E26) |
| `RES_CONTRACT_REFUSED` | The Devil's Contract refused after a 5-streak |
| `RES_ARC_1` to `RES_ARC_5` | Patch Notes arc parts |
| `RES_HOTFIX_REFORMED` | Norbert reformed |
| `RES_NGPLUS` | New Game+ started in Respawn Reach |
| `RES_KIND`, `RES_HARSH` | Tagged choice totals |
| `RES_CRATES`, `RES_COIN_STREAK`, `RES_RELEASED`, `RES_MERCY`, `RES_NOCATCH`, `RES_LOSS_STREAK`, `RES_TESTS`, `RES_STICKY` | Player counters (X3) |
| `RES_STAVE_WINS`, `RES_NOHEAL`, `RES_FLEE_STREAK`, `RES_FAINTS`, `RES_NIGHTS`, `RES_PLAINS_STEPS`, `RES_TOWERS`, `RES_FIRSTMOVE`, `RES_NOHIT`, `RES_SOUNDWINS`, `RES_PADWINS`, `RES_TURBO_WINS`, `RES_WINS`, `RES_FINISHER` | Per-Echo counters (X3) |

---

### X13. Evolution checklist: the 50 new families

Every Ascension of every new family, and where the game supplies it.

| Family | Ascensions (in order) | Where / how (mission ID) |
|---|---|---|
| Barrelump | → Girderwomb Lv 20 → Kegtyrant: 10 Blockton wins holding 25 Barrel Staves | Girder Yard; Foreman Rivetta, RES-E08 |
| Invadink | → Marchquid Lv 16 → Swarmsquid Lv 32 at night → Mothersquid: 30,000 on Formation → Armadasquid: 10 waves no misses (NG+) | Bonus Basement; Rex, RES-E10; NG+ in X10 |
| Hopduck | → Logleaper: 2,000 steps on Level 1-1 Plains → Crossdrake Lv 34 | Crossing Guard Pearl, RES-S11 |
| Beamzing | → Swoopfly Lv 22 → Captivore: Lv 40 holding the Dual Fighter chip | Twin Wings cabinet, RES-E10 |
| Snoutle | → Cubesnoot: 10,000 in Stack Attack | Joystick Palace cabinet (RES-E06); Rex's hint, RES-E10 |
| Vectink | → Wedgecuttle Lv 24 → Hyperspacid: Warp Button | Vector Void cabinet, RES-E10 |
| Paddlay | Single stage | Paddle Pete explains, RES-N2 |
| Copikid | → Blastercham Lv 18 → Weaponeon: level up after all 4 RES Seals → Arsenacham: Copy Chip (Lv 50+) → Omnicham: beat all 4 RES Chapter Masters again in NG+ | Dr. Rivet, RES-E16; NG+ rematches, X10 |
| Puffgulp | → Swallowpuff Lv 18 → Copypuffer: Puff Star (Lv 36+) | Starkeeper Twinkle, RES-S12 |
| Cratequoll | → Twistquoll: 100 crates broken in Blockton → Vortexquoll: Lv 38 holding 3 Guardian Feathers | Inspector Cragg and Featherface, RES-E09 |
| Summitpika | → Dashpika Lv 18 → Peakpika: Lv 36, max Bond / **or** → Mirrorpika: Lv 36 at night holding the Mirror Shard | Climber Juniper, RES-E20 |
| Thimblet | → Fingershot Lv 20 → Bosschip: 5-win Coin-Op City streak and refuse the contract / **or** → Hellhench: Devil's Contract | Duke Dealer, RES-E21 |
| Paleskate | → Nailstrider Lv 18 → Vesselskate: Lv 34 in the Lag Temple → Sealstrider: Lv 48 holding the Pale Charm / **or** → Voidskater: Lv 48 in the Glitch Fields at midnight | Lamplighter Wick, RES-E22 |
| Shellshot | → Morphermit Lv 18 → Plasmermit Lv 36 → Huntermit: Heat Coil (Lv 52+) / **or** → Phazermit: Lv 36 holding the Void Shard in the Glitch Fields → Voidermit: level up | The Underdeep and Glitch Fields, RES-E22; Nova's hints |
| Whipgoose | → Chainmongo Lv 22 → Nightbane: level up in Checkpoint Keep at night holding the Holy Flask | Sister Candela, RES-S19 |
| Inkfox | → Brushkit: Lv 24 during the day → Solarbrush: Sun Brush (Lv 44+) | Painter Sumi, RES-S20 |
| Dropple | → Peachlump Lv 15 → Royaljel: level up with 7 other Dropple-line Echoes (Lv 32+; Jelly Wagon) → Chromajel: 3 flee wins in a row (Lv 50+) | Jelly Rancher Gummy, RES-E18 |
| Moachick | → Ridermoa: feed 30 Pixel Berries → Goldmoa: win the Moa Derby | Moa Rancher Rosa, RES-E13 |
| Newtknight | → Bladenewt Lv 28 → Valornewt: Hero Medal at the Lag Temple | Chronicler Tock, RES-S21 |
| Sparelamb | → Mercylamb Lv 16 → Kindram: Lv 32 after 30 mercy runs / **or** → Dustram: Lv 32 after 100 defeats without a catch | Shepherd Fennimore, RES-E28; Stat Tracker, RES-S10 |
| Psypossum | → Battypossum Lv 20 → Rockinpossum: level up after calling Mama Marigold on the Save Point Inn phone (Lv 40+) | Mama Marigold, RES-S13 |
| Commandfal | → Ensignfal Lv 18 → Captainfal Lv 34 → Paragonfal: Lv 52 after 10 kind answers / **or** → Renegfal: Lv 52 after 10 harsh answers | Captain Vale and the Bridge Sim, RES-E27; tagged choices across this section |
| Jabrimp | → Pulseshrimp Lv 16 → Risingshrimp Lv 32 → Masterimp: 20 Turbo Loop wins at max Bond / **or** → Darkshrimp: Lv 45 at midnight after 3 losses in a row | Master Ruo, RES-S23 |
| Stingnin | → Chainhornet Lv 25 → Hellhornet: level up in the Glitch Fields after a finishing-move win | Hooded Hornet, RES-S23 |
| Jabrat | → Uppercat Lv 22 → Titlerat: beat a trainer whose lead is 15+ levels higher | Bell Belinda's Champ Ladder, RES-S22 |
| Plateram | → Visoram Lv 18 → Ringram Lv 34 → Legionram: level up holding a Shield Core after 50 wins → Mythram Lv 70 | Quartermaster Hex, RES-S28 |
| Riptoat | → Shredstoat Lv 25 → Rampstoat: Lv 45 holding a Hellforge Shard | Forge Warden Ignis, RES-S25 |
| Portamouse | → Wormouse Lv 24 → Testmouse: clear 19 Science Arcade test rooms | TESSA, RES-E12 |
| Blobslug | → Chainslug Lv 20 → Combudi: a 5-chain in Stack Attack Chain Mode | Combo Kid Cleo, RES-E11 |
| Slingpuff | → Towerpuff: 50 wins with a physical move as the last hit | Tower Topper Tucker, RES-S18 |
| Flapfin | Single stage | Flap Kid Finn explains, RES-N2 |
| Hoverbel | → Jetcatfin Lv 24 → Boltcatfin: Turbo Loop Grand Prix time trial under 2 minutes | Time Trial Tamsin, RES-E13 |
| Stalkhorn | → Coatrhino Lv 20 → Tyrhino: Lv 38 at night → Mutarhino: Virus Vial (Lv 55+) | Caretaker Gloam, RES-S26 |
| Fogmantis | → Cagemantis: Lv 26 in fog → Headsmantis: Lv 46 while the siren plays | Bellringer Ottoline, RES-S27 |
| Animabadger | → Showbadger Lv 20 → Nightbadger: level up between midnight and 6 AM → Springbadger: level up in Coin-Op City 5 nights in a row → Phantobadger: level up at 3 AM on a new moon | Night Guard Nico, RES-E14 |
| Ashboar | → Hollowboar: Lv 20 at the Save Point Inn → Emberboar: Lv 38 after fainting 10 times → Flamelord: Ember of Kindling / **or** → Darkboar: Dark Sigil at night | Firekeeper Embry, RES-E23 |
| Honkgoose | Single stage | Gardener Prim, RES-S17 |
| Bundlet | → Bundlebloom: give 6 different berries, flowers or fish (Lv 25+) | Mayor Clover, RES-S16 |
| Moodkat | → Homekat: Lv 20 with max Bond → Buildkat: level up after fixing 5 Sunny Suburb houses | Handy Hattie, RES-S14; Moodkat Watcher Milo, RES-N2; Bond check by Grandpa Wren (PRO-E03) |
| Loanster | → Shopster: level up holding 10,000 coins (Lv 20+) → Mortgaster: pay off the 100,000-coin loan at the Spawn Point Ink Shop | Tilly Tallybell, RES-S15 |
| Rollbeet | → Clumpbeet Lv 16 → Cosmobeet: 500 Sticky Ball pickups (Lv 30+) → Starbeet: Royal Rainbow (Lv 50+) → Galaxbeet: level up on top of Continue Spire at night | Duchess Comet, RES-E19 |
| Steplet | → Arrowhare: 10 wins holding the Dance Pad → Perfectare: 100-combo on the Joystick Palace Dance cabinet | Dance Queen Dee, RES-E15 |
| Lyrebeat | → Rhymebird: 10 wins with a sound move as the last hit (Lv 30+) | MC Mixtape (and his sound-move lessons), RES-E15 |
| Prinlion | → Paladion Lv 18 → Crusalion Lv 34 → Sunmane: Lv 55 with max Bond / **or** → Lichlion: Cursed Runeblade → Frostthrone: level up | Knight Aldric, RES-E24 |
| Chargelet | → Raidrooster: 25 wins using the first move every turn | Brave Barnaby, RES-S24 |
| Boxtortle | → Sneaktortle: level up after 10 no-hit wins → Ghosttortle Lv 42 / **or** → Twintortle: trade holding the Clone Gene | Sergeant Snooze and Dr. Helix, RES-E29; Barter Bea (PRO-E02) or Swap-Shop Sally (CAP-S06) |
| Drillatee | → Diveatee Lv 22 → Guardatee: Lv 40 after setting 7 RES-caught Echoes free / **or** → Plasmatee: Harvest Vial | Diver Marlow and Mr. Glimmerby, RES-E25 |
| Crewpole | → Taskfrog: Lv 24 during the day / **or** → Sustoad: Lv 24 at night holding the Sabotage Chip | Crew Chief Kiko, RES-E26 |
| Embraven | → Runraven Lv 18 → Boonraven: 5 wins in a row without healing → Escaraven: 10 wins in a row without healing (NG+) | Biscuit, the Loop Below, RES-E30; NG+ in X10 |
| Blankit | → Valorkit / Spellkit / Sneakit / Healkit / Archkit / Bardkit / Fistkit / Callkit: use the matching class item | Guildmistress Ivy's Class Hall, RES-E17 |

**For `09_ITEMS_AND_EVOLUTION_GUIDE.md` and `00_STORY_BIBLE.md`:** the rows above should be copied into the Respawn Reach tables there, and the new items (X11) into the guide's item list. That's a follow-up edit; this section changes only `06`.

### New evolution stages (every family evolves at least twice)

| Family | New stage(s) | How it evolves | Where / how the player learns it |
|---|---|---|---|
| Snoutle | Pyramisnoot → Discsnorkel | Cubesnoot → Pyramisnoot Lv 36 → Discsnorkel: level up in the Bonus Basement holding a Spin Disc | Retro Collector Rex, the Bonus Basement (he sells the Spin Disc as "mint condition") |
| Paddlay | Rallyray → Spinray → Volleyray → Courtmanta | Paddlay → Rallyray Lv 14 → Spinray: level up knowing a Gale-type move → Volleyray Lv 34 → Courtmanta: 5 wins in a row in the Bonus Basement | Paddle Pete (RES-N2) explains the whole line now instead of "single stage" |
| Slingpuff | Siegepuff | Towerpuff → Siegepuff Lv 42 | Tower Topper Tucker, Tower Cliffs |
| Flapfin | Pipefin → Gapfin → Skyfinnow | Flapfin → Pipefin Lv 18 → Gapfin: score 100 pipes on the Pipe Garden flap course → Skyfinnow: walk 3,000 steps with it leading the party | Flap Kid Finn (RES-N2), the Pipe Garden |
| Honkgoose | Honkander → Havocgoose | Honkgoose → Honkander Lv 20 → Havocgoose: level up in Harvest Hollow holding an item it stole in battle | Gardener Prim, Harvest Hollow ("Honestly! It only gets worse when it has loot.") |
| Bundlet | Hallkeeper → Bloomwarden | Bundlebloom → Hallkeeper: level up after the Community Hall is restored (`RES_HALL`) → Bloomwarden Lv 55 at dawn | Mayor Clover, Harvest Hollow Community Hall (it's on her list) |
| Lyrebeat | Anthemlyre | Rhymebird → Anthemlyre: Lv 45 holding a Gold Mic | MC Mixtape, the Beat Floor rap stage (gives the Gold Mic after the sound-move lessons) |
| Chargelet | Warcrower → Mythroost | Raidrooster → Warcrower: Lv 40 with 2+ other Brawl-type Echoes in the party → Mythroost: level up after the first raid (`RES_RAID`) | Brave Barnaby, the Raid Hall; Raid Leader Bram chalks the raid hint on his board |
| Crewpole | Bridgefrog; Ventoad (split) | Taskfrog → Bridgefrog: Lv 42 on the Orbit Deck bridge / **or** Sustoad → Ventoad: 3 wins in a row at night | Crew Chief Kiko (crew deck) and Captain Vale (bridge), the Orbit Deck |
| Blankit (Valorkit) | Aegiskit | Lv 40 | Guildmistress Ivy, Class Hall |
| Blankit (Spellkit) | Sagekit | Level up knowing 4 Mind or Blaze moves | Guildmistress Ivy, Class Hall |
| Blankit (Sneakit) | Shadekit | Lv 38 at night | Guildmistress Ivy, Class Hall |
| Blankit (Healkit) | Saintkit | Level up with max Bond | Guildmistress Ivy, Class Hall |
| Blankit (Archkit) | Wildkit | Walk 3,000 steps with it leading the party | Guildmistress Ivy, Class Hall |
| Blankit (Bardkit) | Maestrokit | 10 wins in a row | Guildmistress Ivy, Class Hall |
| Blankit (Fistkit) | Zenkit | 20 wins using only physical moves | Guildmistress Ivy, Class Hall |
| Blankit (Callkit) | Eidolkit | Lv 50 in New Game+ (`RES_NGPLUS`) | Guildmistress Ivy, Class Hall ("Pick a path. Walk it well. Then walk it again.") |

New items: **Spin Disc** (Retro Collector Rex, the Bonus Basement) and **Gold Mic** (MC Mixtape, the Beat Floor).


---

*Built in the game 2026-11-30 (`game/js/respawn.js` to `respawn4.js`): Spawn Point and the Tutorial School, Turbo Loop and the Pit, Blockton and the three Mines, Coin-Op City with the Claw Hall maze and the Palace, Checkpoint Keep and Rhoda's three dungeons, the Glitch Fields, the Debug Room and the Continue Spire; all four Seals with their checklists and gauntlets; RES-M01 to RES-M07 with Sage and Undo; the Continue Taleshard, the Error and Life Crests, the 1-Up Hearts and both Sovereign Trials. Changes for the game: levels follow the Realm ladder after Pantheos (Seal aces 83 to 86, Undo's ace 87, Respawnix and Nullcrash Lv 86 joining at 88); the race is a timing minigame; the RES-M06 double battle is a tag battle with Sage's Echo. The Lag Temple and Undo's after-Realm co-op run came later with the Depths (RES-D1 and RES-D3 in `game/js/depths_res.js`).*

## Realm layout: arrival route, busy towns and Seals that take real work (owner rule, 2026-11-29)

*Same pattern as Sakuraden (`02_SAKURADEN.md` Section 14, built and playable there): the Rift Gate leaves the player OUTSIDE the first town, on a route with wild Echoes and Challenger Echoweavers; every town is full of buildings to enter, NPCs with Echoes to battle, errands and side quests; and every Seal needs required tasks plus a gauntlet of the Master's people before the Master. This section is the design for when Respawn Reach is built. Challenger teams use this Realm's wild Echoes for the current tier, about 2 levels above the wild ones. Gauntlet teams are about 3 to 4 levels below the Master's ace, and the Master's ace is about 4 levels above the gauntlet.*

### Arrival route: Level 0-1, the Tutorial Meadow
**The Start Screen** stays the arrival point, but Spawn Point is now a short walk away. **Level 0-1: the Tutorial Meadow** is a bright 8-bit field of floating ? blocks, square bushes and pixel "tall grass," with on-screen hint bubbles that pop up and say obvious things.
- **Wild Echoes:** Rollpip, Quadlet, Chompip, Bitling, Shroomy (rare).
- **TIPS** (the floating hint box) rests your Echoes at a Save Point by the PRESS START sign.
- **Challengers:** SPEEDRUN KID FRAMES ("Our sprites touched! That's a battle! It's in the manual!"), BUTTON-MASHER BEA, COMPLETIONIST CARL (100% team), NPC NPC (an NPC whose name is NPC).

### Spawn Point (buildings to enter)
The Save Point Inn, the Ink Shop, the Item Shop with infinite stock, the Mayor's square house, the Square Cow Barn, the Bug Report Office, the Options Menu Hall, the Tutorial School, two square homes, the Well that says "WELL."
**NPCs with Echoes:** the Tutorial School teacher, Barn Kid Pixel Pat, Bug Reporter Bugsby, the Mayor's speedrunning grandson.
**Errands:** herd 3 square cows back into the barn; file 3 bug reports (find 3 glitches in town); fetch 4 coins from the Tutorial Meadow ? blocks for the Item Shop; teach the Tutorial School's class (a quiz battle).

### The four Seals
- **Split Seal (Speedrunner Zip, Turbo Loop).** Required: RES-M04; beat the Tutorial Meadow and Level 1-1 trainers; set a qualifying lap on Turbo Loop. Gauntlet in the pit lane: **PIT CREW PISTON**, **RIVAL RACER DRIFT**, **TEAM MANAGER LAPS**. Then Zip.
- **Block Seal (Builder Bex, Blockton build site).** Required: deliver 3 ore types from the Deep Mine (each floor has a Miner battle); help 3 Blockton builders finish a house. Gauntlet across the scaffolding: **FOREWOMAN BRICKS**, **CRANE OPERATOR STACK**, **APPRENTICE CUBE**. Then Bex.
- **Token Seal (Arcade King Pix, Joystick Palace).** Required: RES-M05; high scores on Stack Attack and Pellet Maze; win 5 prize-counter tickets in battles in Coin-Op City. Gauntlet, one per Palace floor: **CHAMP OF FLOOR 1 COINSLOT**, **CLAW MACHINE QUEEN GRABBY**, **HIGH-SCORE HOLDER ACE**. Then Pix.
- **Boss Key Seal (Dungeon Master Lyle, the Den).** Required: clear 3 Checkpoint Keep side dungeons (puzzle rooms with a mini-boss); Retro Rhoda's "fair play" errand. Gauntlet of the Keep's party: **ROGUE STEALTHA**, **CLERIC HEALIA**, **PALADIN SIR CHECKSUM**. Then Lyle.

## Depths, long side quests and Myths (added 2026-11-30)

The full write-up is in [11_DEPTHS_AND_MYTHS.md](11_DEPTHS_AND_MYTHS.md), Section 6 (this Realm) and Section 9 (the Myths). In short:

- **Places below (multi-floor):** The Lag Temple, The Underdeep.
- **Long side quests:** RES-D1 "The Lag Temple", RES-D2 "The Underdeep", RES-D3 "Try Two Hundred and One". They grow out of the side quests above and are built in the game in `game/js/depths_res.js`.
- **Myths:** Bitling (Paragon, "Eight Bits to Infinity"); Respawnix (Sovereign, "The Bird That Always Comes Back"); Nullcrash (Sovereign, "The Blue Screen"). Each is five chapters told at story-stones across this Realm, opening as the Seals are earned.

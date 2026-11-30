# TALEBORN: The Six Realms — Story Bible

This is the master reference for the whole story. Every script file in this folder follows it.
**Everything here is a first draft for the user to change.** If a name, plot point or quest gets changed, change it here first, then in the realm files.

| File | What's in it |
|---|---|
| `00_STORY_BIBLE.md` | This file: world, cast, plot, collectibles, rules, the script format |
| `01_PROLOGUE_HUB_AND_FINALE.md` | Prologue Village, the opening, the three Interludes, The Cutting Room, the Grand Anthology league, the credits |
| `02_SAKURADEN.md` to `07_HOLLOWMERE.md` | One file per realm: main missions, Chapter Masters, Redactor plot, Sovereign Trial, Paragon Egg quest, side quests, evolution quests, every NPC's lines |
| `08_MIDNIGHT_MARQUEE.md` | The secret seventh realm (post-game) and the true ending with Quillion |
| `09_ITEMS_AND_EVOLUTION_GUIDE.md` | Every special evolution requirement: where to get it and which quest gives it |

---

## 1. Tone and audience

- **Audience:** kids and teens (about ages 8 to 14). Classroom-friendly.
- **Feel:** funny, warm and adventurous, with real stakes and a few big emotional moments. Think Saturday-morning adventure with heart.
- **Danger without gore:** nobody dies and nothing bloody happens. When the Redactors erase something, it turns into a blank, white, unfinished sketch, and it can always be restored. Hollowmere and the Midnight Marquee are *spooky-fun* (campfire stories, jump scares, chases), never gory.
- **No romance.** Friendship, family, rivalry and teamwork carry the story.
- **Villains can be redeemed.** Most Redactors are lonely or misled. The Editor's motive is grief, not cruelty.
- **Originality rule:** never name a real franchise, character, studio or game. Echoes are *nods* to famous story types, and NPCs can wink at tropes ("Some heroes wear capes. Some wear socks. Both count.").

### Text-box rules
- One text box holds about **2 lines (roughly 90 characters)**. Write short lines and split long speeches into several boxes.
- Every character should sound like *someone*: give each a verbal habit (a catchphrase, a speech rhythm, a favorite word).
- Use these placeholders: `{PLAYER}` (the player's name), `{STARTER}` (the player's starter Echo's nickname), `{RIVAL_STARTER}` (Sage's starter), `{LEAD}` (whatever Echo is first in the party).
- The rival's name: write **Sage** (or **SAGE** as a speaker). The player names the rival right after the character creator (default Sage), and the game swaps every "Sage" for that name, including speaker tags, trainer names and the "Sage's House" sign.

### Each realm's voice
| Realm | How people talk there |
|---|---|
| Prologue Village | Cozy small-town; everyone knows everyone; bread puns from Grandpa |
| Sakuraden (anime) | Big dramatic declarations, power of friendship, dramatic pauses ("...!"), rivals who respect each other, food |
| Capeworth (heroes & villains) | Comic-book narration in caption boxes ("MEANWHILE, ACROSS TOWN..."), hero speeches, villain monologues that get interrupted |
| Toonvale (cartoons) | Puns, slapstick sound effects in the text (*BONK!*, *ZIP!*), characters who know they're in a cartoon. The first area is black-and-white and talks like an old-timey cartoon |
| Pantheos (gods & myths) | Formal and mythic, but warm and sometimes funny (gods who are bad at technology). Respectful of every culture |
| Respawn Reach (video games) | Gamer slang, tutorial pop-ups that talk back, save-point jokes, fourth-wall winks, NPCs who repeat one line until you finish their quest |
| Hollowmere (cryptids) | Campfire storytelling, small-town gossip, "I swear I saw it!", blurry-photo jokes, foggy coziness |
| Midnight Marquee (horror movies) | Movie-trailer narration ("IN A WORLD..."), characters who know the horror-movie rules ("Never split up!"), scary-fun, never gory |

---

## 2. The world

**Echoes.** Every story people love leaves an echo. When enough people love a kind of story, its echo takes shape as a creature: an **Echo**.

**Quillion, the First Storyteller.** Long ago, a great feathered serpent-bird made of pages and ink wrote the first stories. The six Realms grew from them. Its quill-crest is the source of all **Ink**.

**The Lorebook.** A Echoweaver's magic book. Echoes are *Inscribed* (caught) into it with Ink. It also holds the map, the Echo encyclopedia and the player's journal.

**Echoweavers.** People who travel the Realms with Echo partners, keep stories alive and battle for fun and for glory.

**The Margin.** The blank space between the Realms. The **Rift Gate** in Prologue Village opens into it. Echoweavers travel between Realms through the Margin.

**The Seventh Realm myth.** Everyone knows six Realms. Old storytellers whisper about a seventh "above the storms," where the stories too scary to finish were sealed away. Kids sing a rhyme about it:
> *"Six lands below and one above,*
> *where the stories go that no one loves.*
> *Don't look up when the red light gleams,*
> *or you'll end up in the Midnight's dreams."*

It is treated as a campfire tale until the post-game.

---

## 3. Collectibles and key items (names are easy to change)

| Thing | What it is | How many |
|---|---|---|
| **Chapter Seals** | Badges from the 24 Chapter Masters (4 per Realm). They unlock travel moves and raise the level cap of obeying Echoes | 24 |
| **Taleshards** | Each Realm's "heart story," a glowing crystal guarded by its two Sovereigns. If a Realm's Taleshard is erased, the Realm slowly fades to blank paper. **The Redactors are stealing them.** Recovering a Realm's Taleshard is the climax of that Realm's story. Pebblox's line also uses them to evolve | 6 (+1 secret Midnight Taleshard) |
| **Ticket Stubs** | Post-game badges from the 4 Night Masters | 4 + the Final Reel |
| **Sovereign Crests** | Medallions that let you attempt a Sovereign Trial | 14 |
| **Paragon Eggs** | One per Realm from a side quest (two in Capeworth) | 8 |
| **Ink** | Catching items (Plain, Fine, Gilded, Master, plus 7 Realm Inks) | n/a |
| **Coins** | Money | n/a |
| **The Pageturner** | The player's phone: a little page-shaped device. NPCs call the player with tips, rematches and gossip. (Ringeye needs 10 calls to evolve!) | 1 |
| **Index Page** | The Everbook's first page, a map of where every Taleshard is. Taken by the Editor the night the Everbook is torn | 1 |
| **The Everbook** | The giant book in Prologue Village where every Echo's page is written. Torn by the Editor in the Prologue; every Echo the player Inscribes writes its page back. Not the same as the Grand Anthology (the league) | 1 |

**Travel moves.** Each Chapter Seal teaches one travel move (Cut, Surf, Climb, Glide, Light). The first Seal that teaches a move unlocks it everywhere; a Seal whose move is already unlocked gives 500 coins instead (the Seal still counts). Rift (fast travel between Realms) unlocks at 8 Seals from the Professor. A Realm's own routes may only require moves that Realm's own Seals teach, so every map is completable in any Realm order.

| Realm | Seal 1 | Seal 2 | Seal 3 | Seal 4 |
|---|---|---|---|---|
| Sakuraden | Fist: Cut | Gear: Surf | Star: Light | Blade: Climb |
| Capeworth | Valor: Climb | Roost: Light | Spark: Glide | Mayhem: Surf |
| Toonvale | Giggle: Cut | Backfire: Climb | Barnacle: Surf | Séance: Light |
| Pantheos | Laurel: Cut | Scarab: Surf | Rune: Climb | Plume: Glide |
| Respawn Reach | Split: Cut | Block: Climb | Token: Glide | Boss Key: Light |
| Hollowmere | Trail: Cut | Ripple: Surf | Fang: Light | Spark: Climb |

### The six (+1) Taleshards
| Realm | Taleshard | Guarded by |
|---|---|---|
| Sakuraden | Blossom Taleshard (pink) | Shoukai and Maouryn |
| Capeworth | Valor Taleshard (red) | Aegisor and Malefax |
| Toonvale | Laughter Taleshard (black-and-white, gets colorful when held) | Inkara and Erazor |
| Pantheos | Legend Taleshard (gold) | Solarchon and Nyxarion |
| Respawn Reach | Continue Taleshard (green, blinks like a save icon) | Respawnix and Nullcrash |
| Hollowmere | Mystery Taleshard (dark blue, foggy inside) | Sanguinar and Cthaloth |
| Midnight Marquee | Midnight Taleshard (blood-moon red) | Lastlight and Bogeyreign |

---

## 4. Main cast

| Character | Who they are | Voice / habit | Arc |
|---|---|---|---|
| **{PLAYER}** | A new Echoweaver from Prologue Village. Silent protagonist with dialogue choices | n/a | Becomes the Echoweaver who finishes the story nobody else could |
| **Grandpa Wren** | The player's grandpa. Runs the Rise & Shine bakery. A retired Echoweaver | Bread puns ("Knead a hand?"), calls the player "sprout" | Sends the player to the Professor on Echoweaver Day (PRO-M01). After the attack he tells the Everbook story from his picture book and gives the real starter from six saved pages (PRO-M04). Was Edmund Blank's best friend and travel partner 40 years ago. Carries guilt about it. Reveals the truth in Interlude II |
| **Professor Odessa Inkwell** | The Echo scholar who runs the Library-Lab | Scatterbrained, talks to her bookshelves, says "Footnote!" when she remembers something | Offers the classic three plus a static fluffball in PRO-M03, but the attack interrupts. Gives the Lorebook and teaches Inscribing (PRO-M05). Grandpa gives the real starter (owner 2026-11-29) |
| **Rory** | A teenage traveler who walked through a rift from another world (an original nod to the classic anime kid trainer) | Upbeat, "that's how we settle things where I'm from" | Found the Professor's four joke partners after the attack and trained them. Gives each one to the player after a 1-on-1 win (PRO-S04) |
| **Sage** | The rival and the player's best friend since diapers. Purple hoodie, pen behind one ear | Cocky, fast-talking, nicknames everyone, says "Plot twist!" | Lives in the shadow of their famous older sister Lexa and secretly fears their own story is "boring." Loses badly in Interlude I, joins forces with the player in Interlude II, and gives a heartfelt final rival battle before the league. Learns your story matters because it's *yours* |
| **Lexa** | The Grand Champion and Sage's older sister | Calm, few words, a little cold at first | Pushes Sage hard because she's afraid for them. Warms up. Gives the Night Ferry ticket |
| **The Editor (Edmund Blank)** | Leader of the Redactors. White suit, a mask like a blank page, a giant red pen | Speaks in crossed-out corrections ("Your adventure is ~~exciting~~ irrelevant"). Polite, sad, chilling | Was Grandpa Wren's partner. His beloved Echo partner **Hush** (a Dialhoot) flew up into the sealed Seventh Realm 40 years ago, the one night its seal flickered open, and was shut inside. He believes erasing all six Realms will break the seal and bring Hush back. The Boogeyman (Bogeyreign) has been whispering to him from the sealed realm. He is unmasked as **The Projectionist** in the post-game, freed, and reunited with Hush |
| **Hush** | Edmund's lost Dialhoot partner | Never speaks, only hoots | The key to the true ending |

### The Redactors
Grey hoodies with a black bar across the chest. They "redact" things: blank out signs, steal Taleshards, erase Echoes into sketches. Their tools are **Erasers** (big rubber-tipped staffs) and **Blackout Ink**. Grunts are more silly than scary ("Uh... *you* didn't see me. I'm redacted.").

| Admin | Realm | Look | Personality |
|---|---|---|---|
| **Admin Kage** | Sakuraden | Redactor uniform plus a ninja hood | Hates "the power of friendship." Secretly lonely. Ends up wanting a rival of their own |
| **Admin Null** | Capeworth | Villain cape over the uniform, a monocle | Gives long villain speeches and gets furious when interrupted |
| **Admin Smudge** | Toonvale | Black-and-white uniform with smeared ink | Hates jokes, has never laughed. Laughs at the end |
| **Admin Oblivia** | Pantheos | Priest-like robes with black bars | Wants the old gods forgotten so there are "no more rules." Respects the player in the end |
| **Admin Undo** | Respawn Reach | Gamer headset, a "Ctrl+Z" logo | Rage-quits every loss; cheats at games |
| **Admin Shush** | Hollowmere | Trench coat, camera | Covers up cryptid sightings ("Nothing to see here"). Ironically terrified of the dark |

### Grand Anthology (the league)
The 6 Realm Champions, then Lexa. See the design doc for the Champions and Chapter Masters.

---

## 5. The story (big picture)

### Act 1: Prologue (Prologue Village)
1. The night before Echoweaver Day. Grandpa Wren reads {PLAYER} the picture-book story of Quillion, the **Everbook** (the giant book where every Echo's page is written), and his own journey with his best friend (Edmund, unnamed) and the little owl (Hush) lost to the sealed Seventh Realm. Eleven full-screen panels (`OPN-01` to `OPN-11`).
2. That night the Redactors break into the Library-Lab and the Editor (a silhouette with a red pen) **tears the Everbook**. Its pages scatter through the Rift Gate. Every Echo whose page is blank forgets itself and runs wild, and the Realms' edges fade to white. The Editor keeps the **Index Page** (the Taleshard map).
3. Echoweaver Day morning. Grandpa sends the player to the Professor. In Quill Square the player meets Sage, the rival; neither has an Echo yet.
4. At the Library-Lab the Professor offers the classic three (a fire one, a water one, a grass one) plus a staticky yellow fluffball, as a playful nod. Before the player can take one, the Redactors attack: the Editor tears the Everbook and takes the Index Page, and the four joke partners turn into sketches and run off.
5. The player runs home. Grandpa tells the real story in his picture book (the opening panels) and gives the real starter from six saved pages. Sage picks the one that beats it (Genre Cycle).
6. The two fight the grunts off in the village. The Professor gives the Lorebook and Plain Inks and explains: **every Echo you Inscribe writes its page back into the Everbook.** That's why an Echoweaver sets out to meet every Echo. Sage battles you, then the Rift Gate opens to your starter's home Realm. Sage leaves for their own starter's Realm, racing you to save the most pages.
7. After the player first goes through the Rift Gate and comes back home, Rory (a traveler from another world) turns up in Prologue Village with the joke partners: the one you picked in the Lab is already in your bag, and you beat each of the others 1-on-1 to earn it (PRO-S04). No Seal needed.

### Act 2: The Six Realms (any order after the first)
- The player's **first Realm is their starter's home Realm**. After its 2nd Chapter Seal, the neighboring Realms open, and so on.
- **Every Realm story works no matter which order it's played in.** Wild Echo levels and Chapter Master teams scale with the number of Seals. Lines that depend on progress use flags (see Section 8).
- In each Realm: arrive, meet the locals, earn 4 Chapter Seals, foil the Redactor Admin's plot, recover the Realm's **Taleshard**, and meet its two Sovereigns (their Trials unlock after the 4th Seal there).

**Interludes** play in Prologue Village, triggered by the number of Taleshards recovered:

| Interlude | Trigger | What happens |
|---|---|---|
| **I. "Sage's Bad Day"** | 2 Taleshards | The player is called home. Sage lost to a Redactor Admin, and their {RIVAL_STARTER} was half-erased into a sketch. The Professor restores it with Ink. Lexa visits and is cold to Sage ("You're not ready"). Grandpa tells the story of his old friend Edmund, but doesn't say he's the Editor |
| **II. "The Blank Village"** | 4 Taleshards | The Editor attacks Prologue Village. Everything drains to blank white paper, the bakery included, and the Professor is frozen as a sketch. The player and Sage team up for a **double battle** and drive him off. He drops his mask: Grandpa recognizes **Edmund**. Grandpa explains the sealed Seventh Realm and Hush. Sage apologizes for being a jerk. The Professor is restored |
| **III. "The Cutting Room"** | 6 Taleshards | The six Taleshards glow together and open a door in the Margin... and the Editor snatches them all. It was his plan: the player gathered them for him. Dungeon: **The Cutting Room**, with rematches against all six Admins, then the Editor with the enslaved Sovereign **Erazor**. Admins who already reformed in their Realms (Kage, Smudge, Shush) are replaced by blank-paper **Redacted Copies**, and the real ones turn up to help. The player wins, the Taleshards return to their Realms, Erazor is freed, and the Editor escapes into the Margin. The remaining Admins scatter |

**Toonvale note:** Erazor is missing when you visit Toonvale (the Editor took it in the backstory). Inkara can be Pacted there. Erazor can only be Pacted after Interlude III.

### Act 3: The Grand Anthology
- Needs all 24 Chapter Seals and Interlude III done.
- Sage waits at the gate for the **final rival battle** and a heartfelt scene ("My story's not boring. It's mine.").
- The six Realm Champions, then **Lexa**. Credits roll.
- **Post-credits:** the Editor's last stand at the Anthology. He loses, then flees *up* a red beam into the storm clouds. The seal breaks, **the Midnight Marquee rises**, and the subtitle changes to *The Seven Realms*. Lexa gives the player the **Night Ferry ticket**.

### Act 4 (post-game): The Midnight Marquee
- The Night Ferry, 4 Night Masters, the horror islands, Lastlight the Final Girl.
- **The Projectionist** is the Editor unmasked, controlled by Bogeyreign. Free him. Reunite Edmund and Hush (Grandpa Wren comes along for this scene).
- Pact with Lastlight and Bogeyreign. With all 14 Pacts, **Quillion** appears: the last page of the Lorebook. The player writes the epilogue, and Quillion joins.

---

## 6. What every Realm file must contain

1. **Realm overview:** a short intro, the map (towns, routes, landmarks, dungeons) and how it connects to the Margin.
2. **Arrival scene:** different lines if this is the player's first Realm.
3. **The 4 Chapter Masters:** each one's town, a small personal story or problem the player helps with, pre-battle and post-battle dialogue, their team (species and levels by seal count), the Seal they give and what it unlocks.
4. **Main missions (the Redactor plot):** 4 to 6 missions leading to the Admin's hideout, the Admin battles and the **Taleshard** recovery. Fully scripted.
5. **Sage appearances:** at least 2, with at least 1 battle.
6. **Lexa cameo:** 1 short, mysterious appearance.
7. **Sovereign lore and Trials:** the legend (told by an NPC), how to find each Sovereign's Crest, and the Trial script (see `GAME_DESIGN.md` section 5 for each Trial's special rule).
8. **Paragon Egg quest:** a full side quest that ends with the Realm's Paragon Egg.
9. **Side quests:** 6 to 10 per Realm, fully scripted. Each has a goal and a reward, and at least half of them hand out a special evolution item.
10. **Evolution quests:** every special evolution requirement for this Realm's Echoes must be obtainable, either through a named side quest, a shop or a findable spot. List them in an **Evolution checklist** table at the end of the file.
11. **Catching twist tutorial:** the scene where a local teaches the Realm's special catching rule (see `GAME_DESIGN.md` section 5).
12. **NPC lines:** every town gets 8 to 15 named or generic NPCs with their lines (shopkeepers, kids, elders, a gossip, a tip-giver). Trainers on routes get pre-battle and defeat lines.
13. **Pageturner contacts:** 2 or 3 NPCs who call the player, with 2 to 3 call scripts each.

---

## 7. Script format (use exactly this)

```
### SAK-M03: "Title of the mission"
**Type:** Main / Side / Evolution / Chapter Master / Sovereign / Paragon
**Where:** Town or route   **Trigger:** what starts it   **Needs:** flags/items/seals
**Reward:** items, coins, flags set

> **HAYATE:** Line of dialogue.
> **HAYATE:** Next text box.
> *(Hayate bows. The dojo doors slide open.)*
> **{PLAYER} chooses:**
> - "I'm ready!" → **HAYATE:** "Then show me your spirit!"
> - "Not yet." → **HAYATE:** "A wise warrior knows when to wait." *(ends)*
> **BATTLE:** Sensei Hayate (Kiyaru Lv 14, Kunikit Lv 13)
> **HAYATE (if you win):** "...!"
> **HAYATE (if you lose):** "..."

**Result:** gets the Fist Seal. Sets flag `SAK_SEAL_1`.
```

- **IDs:** `XXX-M##` main mission, `XXX-C#` Chapter Master, `XXX-S##` side quest, `XXX-E##` evolution quest, `XXX-T#` Sovereign Trial, `XXX-P` Paragon Egg quest, `XXX-N` NPC lines. Realm codes: PRO (prologue and hub), SAK, CAP, TOO, PAN, RES, HOL, MAR.
- *Stage directions* go in italics inside parentheses.
- Keep lines short (text-box rule).

---

## 8. Shared flags (so files fit together)

| Flag | Meaning |
|---|---|
| `SHARDS` | Number of Taleshards recovered (0 to 6). Interludes trigger at 2, 4 and 6 |
| `SEALS` | Number of Chapter Seals (0 to 24) |
| `FIRST_REALM` | The player's starter Realm |
| `XXX_SEAL_1` ... `XXX_SEAL_4` | Each Realm's Seals |
| `XXX_SHARD` | That Realm's Taleshard recovered |
| `INTERLUDE_1/2/3_DONE` | Interludes finished |
| `ALIGN` | Hero/Villain meter (-100 to +100), only in Capeworth |
| `EDMUND_KNOWN` | After Interlude II, characters may say "Edmund" |
| `PACTS` | Number of Sovereign Pacts (0 to 14). Every Realm file adds 1 per Pact; Quillion appears at 14 |
| `RIFT_UNLOCKED` | Rift fast travel (set by the Professor at 8 Seals) |
| `CREDITS_DONE` | Main game finished; the Marquee is open |

---

## 9. Evolution requirements that the stories must supply

Every item and condition below must be obtainable in-world. The Realm file named in the first column is responsible for it.

Each row names the Echo that evolves when the condition is met (same as the 'Evolves by' column in ROSTER.md).

### Sakuraden (`02`)
| Echo | Needs | Supply it through |
|---|---|---|
| Goldenrai → Zenkaiyo | The "Limit Break" story chapter | A side story with Sensei Hayate about Kipkip-line spirit |
| Kagetsune | Move: Clone Dance | Move tutor in Sakuraden |
| Hakuretsu | Walk 10,000 steps leading | Master Oboro's tip (SAK-E02) |
| Pilodyne | Core Drive | Side quest |
| Frameheart | Level up at the Neon Hangar | Landmark |
| Lunastra | Moon Locket | Side quest |
| Prismheart | Star Brooch | Side quest |
| Kurozan | Level up at the Spirit Gate at dusk | Landmark |
| Stretchcap | Strange Fruit | Side quest |
| Starbead line (Ryuuden) | All 7 Blossom Beads hidden around Sakuraden | Scavenger hunt with clues (also part of the Paragon Egg quest) |
| Ravenin | Land 30 critical hits | An NPC who teaches about crits and gives a reward when you do it |

### Capeworth (`03`)
| Echo | Needs | Supply it through |
|---|---|---|
| Steelhound | Sun Crystal | Side quest |
| Skyguardian, Harlequeen, Arachnero branch | Hero/Villain alignment | The alignment choices across Capeworth missions (make several clear choices) |
| Gadgebat | Utility Belt | Side quest |
| Jestrix | Wild Card | Side quest |
| Rivetle | Arc Core | Side quest |
| Armorantle | Move: Repulse Beam | Move tutor |
| Titanox and Gauntlord (Pebblox line) | Hold 5, then all 6 **Taleshards** | Explain: after you recover a Realm's Taleshard, its guardians let you carry a **Taleshard Echo** (a glowing copy) that your Echo can hold. An NPC explains it |
| Repulsor | Trade | An in-game trade NPC who swaps with you if you have no one to trade with |
| Mindflare | Max Bond + a Mind move | Move tutor |

### Toonvale (`04`)
| Echo | Needs | Supply it through |
|---|---|---|
| Saturdaze | Remaster Reel | Side quest |
| Rocketyote | Mail-Order Crate | Side quest |
| Soakster | Move: Bubble Blow | Move tutor |
| Bubblebod | Level up at Pineapple Reef | Landmark |
| Snackpup | 10 Mystery Snacks | Mystery Snack Club side quest (Hollowmere's HOL-E02 gives 3 that also count) |
| Whirlspin | Use spinning moves 50 times | Wind Watcher Wes's Spin Tally (TOO-N) |
| Sleuthane | Level up in Hollowmere | An NPC hint pointing to Hollowmere |
| Tycoonard | Lucky Dime | Side quest |
| Inkdrake | Golden Pencil | Paragon side quest or Animation Studio quest |
| Schemeote | Lose 10 battles | A funny NPC who explains "never give up" |

### Pantheos (`05`)
| Echo | Needs | Supply it through |
|---|---|---|
| Stormhorn | Storm Hammer | Side quest |
| Raikram | Level up on the Sky Bridge | Landmark |
| Sandjackal | Level up in the Great Pyramid | Landmark/dungeon |
| Embalmor | Feather of Truth | Side quest |
| Aegowl | Olive Branch | Side quest |
| Jadehare | Elixir Peach | Side quest |
| Lunarch | Full moon | An astronomer NPC with a moon-calendar |
| Chainfang | Blizzard | A weather-shrine NPC |
| Fenrisk | Faint 3 times then win | Story told by a Norse skald |
| Grovestag | Sacred Oak at dawn | Landmark |
| Featherwyrm | Sun Pyramid at dawn | Landmark (Paragon quest) |

### Respawn Reach (`06`)
| Echo | Needs | Supply it through |
|---|---|---|
| Shroomy line | Grow Shroom, Flame Bloom, Invinci-Star, Hero Leaf | Four "power-up" side quests or ? blocks |
| Boostgolin | 50 Gold Rings | Ring collecting (rings found on routes, a ring-counter NPC) |
| Wanderko | Open 20 treasure chests | Chest counter NPC |
| Bladesong | Clear the Lag Temple dungeon | Dungeon |
| Keeperko | Ancient Blade | Reward from the Lag Temple |
| Blockbuddy | Level up in the Deep Mine | Landmark |
| Cubolem | 64 Ore Blocks | Mining side quest |
| Pelletron | Power Pellet | Arcade quest |
| Stackit | 10,000 in Stack Attack | Arcade minigame |
| Polydrake | Render Core | Paragon quest |
| Chompip | Feed 100 berries | Berry farmer NPC |

### Hollowmere (`07`)
| Echo | Needs | Supply it through |
|---|---|---|
| Sasquatchet | Frostpeak | Landmark |
| Yetimount | The "Last Sighting" story chapter | A side story with Ranger Hollis about the Footling line |
| Lochling | Fog | Weather |
| Nessaur | Loch Morrow at night | Landmark |
| Glowmoth | Street lamp at night | Landmark |
| Pleasantwing | Silver Bridge | Landmark |
| Patchlem | Lightning Rod | Side quest |
| Reanimator | Castle Lab | Landmark |
| Pinewing | Pine Barrens at night | Landmark |
| Megasaur | Atomic Core | Paragon quest |
| Sleuthane (from Toonvale) | Level up in Hollowmere | A local who's thrilled to meet a detective dog |

### Midnight Marquee (`08`)
| Echo | Needs | Supply it through |
|---|---|---|
| Dreamslash | Broken Music Box | Side quest |
| Balloonatic | 3 Red Balloons | Side quest |
| Tapehaunt | Cursed Tape | Side quest |
| Trapwheel | Rusty Key | The Puzzle Works |
| Ringeye | 10 phone calls | Pageturner contacts in the Marquee who call a lot |
| Mimicur | Mimic Seed | Side quest |
| Cornstalker | Jack-o'-Lantern Candle | Side quest |
| Landmarks | Camp Blackwater, Old Well, Old Farmhouse, Carnival of Grins, Dollhouse Manor, Deadmart Mall, Arctic Outpost set, Cornfield | Map |
| Calendar | Friday night, midnight, Halloween, 27 days, 7 days | An in-game calendar NPC (the ticket booth clerk) |

### Hub (`01`)
| Need | Supply it through |
|---|---|
| Move tutor for general moves | The **Bindery** in Prologue Village |
| In-game trades | A trade NPC at the Rift Gate |
| Bond checker | Grandpa Wren ("That Echo loves you like warm bread loves butter.") |
| Calendar, weather and time hints | The village noticeboard |

---

## 10. Gameplay facts the scripts must respect

See `GAME_DESIGN.md` for details. The most important ones:
- Catching is **Inscribing** with Ink and the Rune Ring.
- Each Realm's catching twist: Sakuraden **Rival's Respect**, Capeworth **Rescue or Reform**, Toonvale **The Chase**, Pantheos **Offerings**, Respawn Reach **High Score**, Hollowmere **Evidence** (photograph 3 times), Marquee **Survive the Night** (Lantern, Final Girl rule).
- Sovereign Trials need that Realm's 4 Seals and its Crest.
- Paragon Eggs: each of the eight can be earned once per save file, from its Realm's Paragon side quest. Eggs hatch by walking (a set number of steps) into a Lv 1 Paragon.
- The Genre Cycle: Cape > Dread > Divine > Pixel > Toon > Ki > Cape.
- Every creature named in a script must exist in `ROSTER.md`, with its correct type.

---

## 11. Decisions made while writing

Facts the script files rely on. If one changes, update every file that cites it.

| Topic | Decision | Where |
|---|---|---|
| **Kipkip** | Not found wild. Players with another starter get a gift Kipkip from the Rooftop Lunch Club | `02`, SAK-S07 |
| **Taleshard Echoes** | Every Realm's Sovereigns hand one out at that Realm's Taleshard scene (SAK-M06, CAP-M06, TOO-M06, PAN-M07, RES-M07, HOL-M06, plus the Midnight one in `08`). They are kept in Curator Opal's **Gauntlet Case**, which a Pebblox-line Echo holds | `03`, CAP-S07 |
| **Trade evolutions** | Two NPCs do round-trip trades for anyone with no trading partner: **Swap-Shop Sally** in Sparkton (Capeworth) and **Barter Bea**, the trader at the Rift Gate in Prologue Village | `03` CAP-S06, `01` PRO-E02 |
| **Admins after their Realm** | **Kage** reforms in SAK-M06 (teacher's helper at the Kagemori Ninja Academy). **Null** is "reforming" after CAP-M06 if he was listened to (`CAP_NULL_REFORMING`), then gives tours at the Glint Museum after Interlude III. **Smudge** laughs and reforms in TOO-M06 (assistant animator at Lightbox Studios). **Oblivia** is redeemed after Interlude III (PAN-S09; lights the lamps in the Hall of Many Voices). **Undo** stays sour until after Interlude III, then tries again without cheats ("try 201") outside the Lag Temple. **Shush** reforms in HOL-M06 (`SHUSH_REFORMED`) and becomes Pinecrook's Night Guide; he visits Prologue Village on nights off | `02`-`07`, `01` |
| **The Cutting Room** | Kage, Smudge and Shush have always reformed by then, so their rooms hold Redacted Copies and the real Admins arrive to help. Null, Oblivia and Undo fight in person | `01`, PRO-M09 |
| **Hush's backstory** | 40 years ago, on a stormy night, young Edmund and Wren were camping on the hill above Prologue Village. The seal flickered open: a red light glowed in the clouds and a phone rang up there. Hush flew up toward the red light and the ringing phone, and the seal closed behind it | `01` PRO-M07, `08` |
| **Admin Shush's name** | The Editor kept telling him "hush"; he took "Shush" as his name. (A quiet hint about Edmund's owl. Not to be confused with **Hush** the Dialhoot) | `07`, HOL-M04 |
| **Night Ferry** | Lexa gives the Night Ferry Ticket after the credits; Sage stows away on the first Ferry ride | `01` PRO-M21, `08` MAR-M01 |
| **Pacts** | Every Sovereign Pact adds 1 to `PACTS`; Quillion appears at 14 | all Realm files, `08` MAR-M09 |
| **Travel moves** | See Section 3. Rift comes from the Professor at 8 Seals, not from a Seal | `01`, Professor's lines |
| **Level-scaling tiers** | One standard for every file, by total `SEALS` when a battle starts: **Early 0-5, Mid 6-11, Late 12-17, Final 18-24**. Files may list Early/Mid/Late/Final teams on this scale (3-tier files fold Late and Final together as 12-24; Hollowmere and Pantheos call them T1-T4; Toonvale's formula scales from the same totals) | all files |
| **Mystery Snacks** | Snacks from anywhere count toward Snackpup's 10, including the 3 from Constable Mudge in Hollowmere | `04` TOO-S02, `07` HOL-E02 |

---

**Game systems:** the rules for every game system the story relies on (the clock, calendar, moon and weather; the Wardrobe gear system and field abilities; the per-Echo Training Diary counters; `ALIGN` in every realm; split Ascensions; move tags and tutors; fishing, trades, releasing and New Game+) live in `10_GAME_SYSTEMS.md`. Where this bible or a realm file disagrees with it, `10_GAME_SYSTEMS.md` wins.

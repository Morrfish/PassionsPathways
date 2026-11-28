# TALEBORN — 09: Items and Evolution Guide

Follows `00_STORY_BIBLE.md`. **First draft: if a quest, NPC or item changes in a Realm file, change it here too.**

This guide lists every Echo in `ROSTER.md` whose "Evolves by" is anything other than a plain "Level N". Each row names the Echo that evolves when the condition is met (same as the "Evolves by" column in `ROSTER.md`), the Echo it becomes, and where the game supplies the condition. Rows were taken from each file's Evolution checklist and checked against the mission text.

**General conditions** (night, dusk, dawn, midnight, weather, moon, calendar, Bond, steps) need no item. The village Noticeboard (PRO-E04) shows the time, moon phase, weather and day timers for every Realm, and Grandpa Wren checks Bond (PRO-E03). Both are in `01_PROLOGUE_HUB_AND_FINALE.md`.

**Trades:** Barter Bea at the Rift Gate (PRO-E02, `01`) and Swap-Shop Sally in Sparkton (CAP-S06, `03`) both do Round-Trip Trades, so no second player is needed.

**Move tutors:** each Realm's own tutor, plus the Bindery in Prologue Village (PRO-E01, `01`) as a backup for Clone Dance, Bubble Blow, Repulse Beam, Rev Up and the Mind moves.

## 1. Evolution requirements by Realm

### Sakuraden (`02_SAKURADEN.md`)

| Echo | Needs | Where / how (mission ID, file) |
|---|---|---|
| Kaizenka → Goldenrai | Comeback: win a battle while it is under 10% HP (Lv 40+) | Hayate explains at the end of SAK-E01; tip from Emi in Petalfall (SAK-N), `02` |
| Goldenrai → Zenkaiyo | Level 55 after the 'Limit Break' story chapter | "Limit Break" chapter with Sensei Hayate on the Ichiban Steps, SAK-E01 (`SAK_LIMIT_BREAK`), `02` |
| Shinobix → Kagetsune | Level 30 at night | Any night; Noticeboard dusk time and Clocktower bell, PRO-E04, `01` |
| Kagetsune → Hakuretsu | Knows the move Clone Dance | Master Oboro's Clone Dance tutor, SAK-E02, `02`; backup tutor at the Bindery, PRO-E01, `01` |
| Hakuretsu → Kyubirai | Walk 10,000 steps with it leading | Master Oboro's tip, SAK-E02, `02` (added: MISSING before) |
| Pilodyne → Frameheart | Use a Core Drive | Core Drive from Old Tetsu, SAK-S01, `02` (hint from Rin, SAK-C2) |
| Frameheart → Titanframe | Level up at the Neon Hangar | Neon Hangar, Launch Bay 7, SAK-E03, `02` |
| Titanframe → Gattaigon | Level up with another Metal-type in the party (they combine) | Tip from Rin, SAK-E03, and Tip-giver Daiki, SAK-N, `02` |
| Mewlet → Ribbonette | Max Bond | Bond check and Butter Rolls, PRO-E03 / PRO-S03, `01`; Prayer Beads from SAK-E01, `02` |
| Ribbonette → Lunastra | Level 30 at night | Any night; Noticeboard, PRO-E04, `01` |
| Lunastra → Prismheart | Use a Moon Locket | Moon Locket from Grandma Tsuki, SAK-S02, `02` |
| Prismheart → Seraphine | Level 52 while holding a Star Brooch | Star Brooch, first prize at the Starfall Talent Show, SAK-S03, `02` |
| Ravenin → Kurozan | Land 30 critical hits | Swordmaster Itto's Crit Dojo and Crit Counter, SAK-E05, `02` |
| Kurozan → Tsukikage | Level up at the Spirit Gate at dusk | The Spirit Gate in Yuugure, SAK-E04; Kuro's Spirit Bell calls dusk, SAK-C4, `02` |
| Buccotter → Stretchcap | Surf 5,000 steps | Surf on Shiokaze Bay; Captain Nanami's tip, SAK-S04, `02` |
| Stretchcap → Kaizotter | Use a Strange Fruit | Strange Fruit from Captain Nanami's treasure hunt, SAK-S04, `02` |
| Kaizotter → Solbuccan | Max Bond + Level 55 | Bond check, PRO-E03, `01`; Prayer Beads, SAK-E01, `02` |
| Ryuuden → Skycoil | Collect all 7 Blossom Beads hidden in Sakuraden | All 7 Blossom Beads, Fumiko's Clue Book scavenger hunt, SAK-P, `02` |

### Capeworth (`03_CAPEWORTH.md`)

| Echo | Needs | Where / how (mission ID, file) |
|---|---|---|
| Steelhound → Skyguardian | Level up in daytime holding a Sun Crystal | Sun Crystal from Solara Sunday, CAP-S01; hint from Captain Valor, CAP-E03, `03` |
| Skyguardian → Omnihound | Level 55 with Hero alignment | `ALIGN` ≥ +30 via alignment choices and the Hero Hotline, CAP-S09; hint CAP-E03, `03` |
| Nightpip → Gadgebat | Level 18 at night | Any night; tip from the Nightjar, CAP-C2, `03`; Noticeboard, PRO-E04, `01` |
| Gadgebat → Vigilbat | Use a Utility Belt | Utility Belt from Robbie Rook's gadget hunt, CAP-S02, `03` |
| Vigilbat → Cowlord | Win 10 battles at night | The Nightjar's Night Tally, CAP-E05 (tip in CAP-C2), `03` |
| Arachnero → Amazarach (Hero) / Symbiax (Villain) | Level 42: Hero alignment -> Amazarach, Villain alignment -> Symbiax | Alignment choices; Hero Hotline CAP-S09 / Mischief Board CAP-S10; hints CAP-E03, CAP-E04, `03` |
| Cackleyena → Jestrix | Inflict 25 status conditions | Pemberton's Fuss Counter, CAP-E06 (tip in CAP-C4), `03` |
| Jestrix → Harlequeen | Use a Wild Card | Wild Card from the Great Fanfare's card game, CAP-S03, `03` |
| Harlequeen → Chaosjest | Level 54 with Villain alignment | `ALIGN` ≤ -30 via alignment choices and the Mischief Board, CAP-S10; hint CAP-E04, `03` |
| Titanox → Gauntlord | Hold Taleshards from 5 realms | Gauntlet Case from Curator Opal, CAP-S07, `03`; Taleshard Echoes from SAK-M06, CAP-M06, TOO-M06, PAN-M07, RES-M07, HOL-M06 |
| Gauntlord → Infinitox | Level up holding all 6 Taleshards (one per realm) | Gauntlet Case with all 6 Taleshard Echoes, CAP-S07, `03` |
| Rivetle → Armorantle | Use an Arc Core | Arc Core from Intern Ohmar, CAP-S04 (spares sold by Ohmar), `03` |
| Armorantle → Repulsor | Knows the move Repulse Beam | Max Thrust's Repulse Beam tutor, CAP-E01, `03`; backup at the Bindery, PRO-E01, `01` |
| Repulsor → Markomega | Trade it (a 'tech upgrade') | Swap-Shop Sally's Round-Trip Trade, CAP-S06, `03`; Barter Bea at the Rift Gate, PRO-E02, `01` |
| Mindflare → Phoenixa | Max Bond while it knows a Mind move | Professor Ponder's Mind move tutor and Bond check, CAP-E02, `03`; Bindery (Mind Spark / Calm Focus) PRO-E01 and Bond check PRO-E03, `01` |

### Toonvale (`04_TOONVALE.md`)

| Echo | Needs | Where / how (mission ID, file) |
|---|---|---|
| Saturdaze → Pixmouse | Use a Remaster Reel | Remaster Reel from Flicker at the Bijou, TOO-S04, `04` |
| Pixmouse → Animagnus | Max Bond + Level 55 | Bond check, PRO-E03, `01` |
| Schemeote → Rocketyote | Lose 10 battles with it in the party (it never gives up) | Grit McGuffin's Never-Quit Counter, TOO-E04, `04` |
| Rocketyote → Contraptor | Use a Mail-Order Crate | Mail-Order Crate from Postmaster Parcel Pete, TOO-S01, `04` |
| Soakster → Bubblebod | Knows the move Bubble Blow | Coach Suds's Bubble Blow lessons, TOO-E01, `04`; backup at the Bindery, PRO-E01, `01` |
| Bubblebod → Absorbo | Level up at Pineapple Reef | Pineapple Reef landmark (opened in TOO-M04); Pineapple Percy, TOO-E02, `04` |
| Snackpup → Mysterhound | Feed it 10 Mystery Snacks | Shelby Clue's Mystery Snack Club, TOO-S02, `04`; 3 more from Constable Mudge, HOL-E02, `07` |
| Mysterhound → Sleuthane | Level 28 at night | Any night; Shelby Clue's clue at the end of TOO-S02, `04`; Noticeboard, PRO-E04, `01` |
| Sleuthane → Unmaskane | Level up in Hollowmere (it unmasks a monster) | Hint from Shelby Clue, TOO-E03, `04`; Constable Mudge's Bog Ghost case, HOL-E02, `07` (Mudge's Deputy Star guarantees the level-up) |
| Twisterdevil → Whirlspin | Level up in windy weather | Windy weather in Dustdevil Canyon; Wind Watcher Wes, TOO-N, `04`; forecast on the Noticeboard, PRO-E04, `01` |
| Whirlspin → Cyclonemaw | Use spinning moves 50 times | Wind Watcher Wes's Spin Tally, TOO-N, `04` (added: MISSING before) |
| Penniquack → Tycoonard | Level up while you have 50,000 coins | Hint from Cornelius Coinsworth, TOO-S03, `04` |
| Tycoonard → Vaultduck | Use a Lucky Dime | Lucky Dime from Cornelius Coinsworth, TOO-S03, `04` |
| Inkdrake → Animadrake | Use a Golden Pencil | Golden Pencil from Director Reel's screen test, TOO-S05 (pointed to in TOO-P), `04` |

### Pantheos (`05_PANTHEOS.md`)

| Echo | Needs | Where / how (mission ID, file) |
|---|---|---|
| Thundram → Stormhorn | Level 32 during a thunderstorm | Weatherwife Sigrun calls a thunderstorm, PAN-E04, `05`; Noticeboard forecast, PRO-E04, `01` |
| Stormhorn → Raikram | Use a Storm Hammer | Storm Hammer from Smith Ingrid, PAN-S01, `05` |
| Raikram → Allthunder | Level 55 on the Sky Bridge | Any Span of the Sky Bridge or the Keystone; Bridgewarden Hector, PAN-E01, `05` |
| Duatpup → Sandjackal | Level 17 at dusk | Dusk; Guard Tiye's hint, PAN-E02, `05`; Noticeboard, PRO-E04, `01` |
| Sandjackal → Embalmor | Level up inside the Great Pyramid | Great Pyramid (lit in PAN-C2); Guard Tiye, PAN-E02, `05` |
| Embalmor → Anubix | Use a Feather of Truth | Feather of Truth from Scribe Meri, PAN-S02, `05` |
| Strateowl → Aegowl | Win 20 battles | Hint from Owl-keeper Damon ("Other Ascension tips" table after PAN-E07), `05` |
| Aegowl → Wisdomhelm | Use an Olive Branch | Olive Branch, "Two Potters, One Kiln", PAN-S03, `05` |
| Wisdomhelm → Palladion | Max Bond + Level 52 | Hint from Oracle Delphine ("Other Ascension tips" table), `05`; Bond check, PRO-E03, `01` |
| Mochibun → Mortarabbit | Max Bond | Hint from Granny Chen ("Other Ascension tips" table), `05`; Bond check, PRO-E03, `01` |
| Mortarabbit → Jadehare | Level 30 at night | Any night; Astronomer Mei Lin, PAN-E03, `05` |
| Jadehare → Lunarch | Use an Elixir Peach | Elixir Peach, "The Peach That Ripens Once", PAN-S04, `05` |
| Lunarch → Moonelixa | Level 52 under a full moon | Mei Lin's Moon-Calendar and full-moon calls, PAN-E03, `05`; Noticeboard moon phase, PRO-E04, `01` |
| Chainfang → Fenrisk | Level up in a blizzard | Weatherwife Sigrun calls a blizzard, PAN-E04, `05` |
| Fenrisk → Ragnarow | Faint 3 times, then win a battle (it breaks its chains) | Skald Bjorn's saga and chain count, PAN-E05 (set up in PAN-C3), `05` |
| Antlerkin → Grovestag | Walk 8,000 steps with it leading | Hint from Oak-Keeper Rowan, PAN-E06, `05` |
| Grovestag → Wildking | Level up at the Sacred Oak at dawn | Sacred Oak in Glenmorrow, PAN-E06; Dawn Bell from PAN-S08, `05` |
| Featherwyrm → Sunserpent | Level up at dawn atop the Sun Pyramid | Sun Pyramid summit, PAN-P / PAN-E07; Dawn Bell, PAN-S08, `05` |

### Respawn Reach (`06_RESPAWN_REACH.md`)

| Echo | Needs | Where / how (mission ID, file) |
|---|---|---|
| Shroomy → Jumpcap | Use a Grow Shroom (Lv 15+) | Grow Shroom, Sporewood ? block puzzle, RES-S01 (spare every Monday), `06` |
| Jumpcap → Flarecap | Use a Flame Bloom (Lv 30+) | Flame Bloom from Ember Castle for Chef Sizzle, RES-S02, `06` |
| Flarecap → Starcap | Use an Invinci-Star (Lv 42+) | Invinci-Star chase, RES-S03 (a new one every full moon), `06` |
| Starcap → Legendcap | Use a Hero Leaf (Lv 55+) | Hero Leaf from the Cloud Level for Tam, RES-S04, `06` |
| Rollpip → Dashadillo | Walk 3,000 steps with it leading | Hint from Speedrunner Zip, RES-C1 / RES-N, `06` |
| Spindash → Boostgolin | Win 10 battles in 3 turns or fewer | Hint and Quick Lap disc from Speedrunner Zip, RES-C1, `06` |
| Boostgolin → Hyperolin | Level up holding 50 Gold Rings | Ring Counter Rory and the Ring Pouch, RES-E01 (rings also from RES-M02, M04, S05, S07), `06` |
| Wanderko → Bladesong | Open 20 treasure chests | Lockett's chest count, RES-E02 (chests also in RES-S06, S07, E03), `06` |
| Bladesong → Keeperko | Clear the Lag Temple dungeon | The Lag Temple, RES-E03 (`RES_LAG_CLEAR`), `06` |
| Keeperko → Courageko | Use an Ancient Blade (Lv 50+) | Ancient Blade from Sir Buffering, RES-E03, `06` |
| Blockbuddy → Cubolem | Level up in the Deep Mine | Deep Mine landmark; Miner Moxie, RES-E04, `06` |
| Cubolem → Craftitan | Level up holding 64 Ore Blocks | Ore Satchel and mining, RES-E04 (8 Ore Blocks from Bex, RES-C2), `06` |
| Chompip → Mazemaw | Feed it 100 berries | Farmer Bales's Berry Basket and Pixel Berries, RES-E07, `06` |
| Mazemaw → Pelletron | Level 30 at night | Any night; Night Owl Noah ("Other Respawn Reach Ascension hints", after RES-E07), `06` |
| Pelletron → Ghostgobbler | Use a Power Pellet | Power Pellet from the Pellet Maze, RES-E05, `06` |
| Stackit → Lineclear | Score 10,000 in the Stack Attack minigame | Stack Attack cabinet in Joystick Palace, RES-E06, `06` |
| Lineclear → Combotron | Trade it | Barter Bea's Round-Trip Trade, PRO-E02, `01`; Swap-Shop Sally, CAP-S06, `03`; hint from Trader Trixie (after RES-E07), `06` |
| Polydrake → Raytrake | Use a Render Core | Render Core from Retro Rhoda, RES-P part 2, `06` |

### Hollowmere (`07_HOLLOWMERE.md`)

| Echo | Needs | Where / how (mission ID, file) |
|---|---|---|
| Sasquatchet → Yetimount | Level up on Frostpeak (snowy mountain) | Frostpeak landmark; Barrow's tip, HOL-N / HOL-E01, `07` |
| Yetimount → Gigantopith | Level 55 after the 'Last Sighting' story chapter | "Last Sighting" chapter with Ranger Hollis, HOL-E01 (`HOL_LAST_SIGHTING`), `07` |
| Lochling → Nessaur | Level up in fog | Fog in Morrowby and Loch Morrow; Fog Horn from HOL-S04; Fogg's tip, HOL-C2, `07` |
| Nessaur → Plesiosovran | Level up in Loch Morrow at night | Loch Morrow at night; Old Seamus (HOL-N) and Fogg (HOL-C2), `07` |
| Glowmoth → Pleasantwing | Level up at night near a street lamp | Lamplight Lane at night, HOL-S03, `07` |
| Pleasantwing → Mothmaw | Level up on the Silver Bridge | Silver Bridge landmark, HOL-S08, `07` |
| Spinechupa → Chupacabrix | Drain 1,000 HP total with draining moves | Drain Tally and Leech Bite tutor, HOL-S06, `07` |
| Chupacabrix → Barbfiend | Level 34 at night | Any night, `07`; Noticeboard, PRO-E04, `01` |
| Stitchit → Boltneck | Level up during a thunderstorm | Gravenhollow storms; barometer forecast, HOL-C4; Ignatius's tip, HOL-N, `07` |
| Patchlem → Reanimator | Use a Lightning Rod | Lightning Rod, "Bolts From the Blue", HOL-S02, `07` |
| Reanimator → Prometheon | Level 52 at the Castle Lab | Castle Lab, "Lab Hours", HOL-E03, `07` |
| Pinewing → Leedsfiend | Level up in the Pine Barrens at night | Pine Barrens at night, HOL-S05, `07` |
| Leedsfiend → Barrenshade | Win 13 battles in a row | Streak Bell from HOL-S05, `07` |
| Megasaur → Atomaw | Use an Atomic Core | Atomic Core, HOL-P part 2 (spare in Ember Crater), `07` |

### The Midnight Marquee (`08_MIDNIGHT_MARQUEE.md`)

| Echo | Needs | Where / how (mission ID, file) |
|---|---|---|
| Lakelurk → Grizzlemask | Level up at Camp Blackwater lake | Camp Blackwater lake and dock, MAR-C1; explained in MAR-E03, `08` |
| Grizzlemask → Unstoppabear | Faint 5 times (it always comes back) | Scout's Sequel Counter, MAR-E03, `08` |
| Unstoppabear → Sequelbear | Level 55 on a Friday night | Friday night on Miss Matinee's Showtimes, MAR-E01; Scout, MAR-E03, `08` |
| Dozeclaw → Nightmaroon | Level up while another party member is asleep | Mrs. Pillowby's tip, MAR-S01, `08` |
| Nightmaroon → Dreamslash | Level 34 at midnight | Midnight (MAR-E01); Mrs. Pillowby, MAR-S01, `08` |
| Dreamslash → Slumberfiend | Use a Broken Music Box | Broken Music Box, "Lullaby Lane", MAR-S01, `08` |
| Cracklette → Porcelurk | LOW Bond: level up when it is unhappy with you | Madame Marionette explains, MAR-C2, `08`; Bond check warns at 0 hearts, PRO-E03, `01` |
| Porcelurk → Marionix | Level 32 at midnight | Midnight (MAR-E01); Madame Marionette, MAR-C2, `08` |
| Marionix → Dollmother | Level 52 inside the Dollhouse Manor | Dollhouse Manor landmark, MAR-C2, `08` |
| Balloonatic → Grinmire | Level up holding 3 Red Balloons | 3 Red Balloons, "Three Red Balloons", MAR-S02, `08` |
| Grinmire → Carnivoad | Level up at the Carnival of Grins at night | Carnival of Grins at night; Zinnia's tip, MAR-S02, `08` |
| Carnivoad → Bigtopor | Level 54 after 27 in-game days | 27-day timer on Showtimes, MAR-E01; Zinnia, MAR-S02, `08` |
| Wellwisp → Tapehaunt | Level up next to the Old Well | The Old Well, MAR-C3 / MAR-S03, `08` |
| Tapehaunt → Screencrawl | Use a Cursed Tape, then wait 7 in-game days | Cursed Tape, "Late Fees", MAR-S03; 7-day timer, MAR-E01, `08` |
| Revhog → Chainsnout | Level up at the Old Farmhouse | Old Farmhouse landmark; Farmhand Otis, MAR-E04, `08` |
| Chainsnout → Leatherhide | Use the move Rev Up 30 times | Rev Up tutor and counter, Farmhand Otis, MAR-E04, `08`; backup at the Bindery, PRO-E01, `01` |
| Tickit → Gearsqueak | Solve 5 trap puzzles in The Puzzle Works | "Puzzle Time!" in The Puzzle Works, MAR-S07 (`MAR_PUZZLES`), `08` |
| Trapwheel → Puzzlecage | Use a Rusty Key | Rusty Key from The Puzzle Works, MAR-S07, `08` |
| Ringeye → Shriekmask | Get 10 phone calls with it in the party | Operator Dot's Party Line, MAR-E02, and Marquee contacts, `08`; hub calls count too, `01` Section 9 |
| Shriekmask → Phantomcaller | Win on the very first turn 10 times (a surprise attack) | Jumpy Jen's First-Turn Win counter, MAR-E05, `08` |
| Spookshack → Hauntstead | Level up with 3 Spirit types in the party | Spooky Squad tip, MAR-S06 (Haunt Bell helps find Spirit types), `08` |
| Hauntstead → Poltermanor | Level 34 at midnight | Midnight (MAR-E01); Miles, MAR-S06, `08` |
| Hordelings → Swarmbun | Level up with another Shamblebun-line in the party (the horde grows) | Bonnie explains and gives a Shamblebun, MAR-S08, `08` |
| Swarmbun → Mallhorde | Level up in Deadmart Mall | Deadmart Mall landmark, MAR-C4 / MAR-S08, `08` |
| Huskling → Mimicur | Level 18 in snow | Arctic Outpost set (always snowing), MAR-S04; forecast MAR-E01, `08` |
| Mimicur → Splitwolf | Level up holding a Mimic Seed | Mimic Seed, "Something in the Greenhouse", MAR-S04, `08` |
| Splitwolf → Thingamajig | Level up at the Arctic Outpost set | Arctic Outpost set landmark; Dr. Kestrel, MAR-S04, `08` |
| Gourdghast → Cornstalker | Level up in the Cornfield at dusk | Cornfield at dusk; Grandma Mabel, MAR-S05, `08` |
| Cornstalker → Hollowhead | Use a Jack-o'-Lantern Candle | Jack-o'-Lantern Candle, "Light the Harvest", MAR-S05, `08` |
| Hollowhead → Harvest King | Level 50 on Halloween night (Oct 31 in-game) | Halloween on Showtimes, MAR-E01; Grandma Mabel, MAR-S05, `08` |
| Cloudjaw → Voltjaw | Level up during a thunderstorm in the sky | Thunderhead Bay storms, MAR-P; forecast MAR-E01; Ms. Cirrus (Thunderhead Bay NPCs, MAR-N), `08` |
## 2. MISSING requirements found and filled

| Echo | Requirement | Problem | Fix |
|---|---|---|---|
| Hakuretsu → Kyubirai | Walk 10,000 steps with it leading | **MISSING**: no file mentioned it, and no NPC explained it | Master Oboro now explains it in SAK-E02 (`02`); added to Sakuraden's checklist and the bible |
| Whirlspin → Cyclonemaw | Use spinning moves 50 times | **MISSING**: no file supplied a counter or hint | Wind Watcher Wes (Dustdevil Canyon, TOO-N, `04`) now explains it and gives the **Spin Tally**; added to Toonvale's checklist and the bible |

Also fixed while checking: HOL-E02 now guarantees the Sleuthane levels up in Hollowmere (Mudge's Deputy Star), so the quest always evolves it; TOO-S02 now counts Hollowmere's 3 Mystery Snacks; CAP-S06's reward line now names the right trade (Repulsor → Markomega).

## 3. Key, held and evolution items

Standard Inks (Plain, Fine, Gilded, Master) and each Realm's Ink are in `GAME_DESIGN.md` and are not repeated here.

| Item | What it does | Where to get it | File |
|---|---|---|---|
| **Pageturner** | The player's phone; NPC calls (calls count for Ringeye) | PRO-M01 | `01` |
| **Lorebook** | Inscribing, map, encyclopedia, journal | PRO-M05 | `01` |
| **Index Page** | Shows where every Taleshard is | Stolen in PRO-M04, returned in PRO-M10 | `01` |
| **Butter Roll** | Treat that raises Bond | Grandpa, once a day (PRO-E03); PRO-S01, PRO-S03 | `01` |
| **Honey Bun** | Healing item | PRO-M01, PRO-S03 | `01` |
| **Night Ferry Ticket** | Opens the Midnight Marquee | Lexa, PRO-M21 | `01` |
| **Taleshard Echo** (one per Realm) | Glowing copy of a Taleshard; held via the Gauntlet Case for Titanox → Gauntlord → Infinitox | Each Realm's Taleshard scene: SAK-M06, CAP-M06, TOO-M06, PAN-M07, RES-M07, HOL-M06 (+ Midnight in `08`) | `02`-`08` |
| **Headband** | Shows which Echoes need Rival's Respect | SAK-M02 | `02` |
| **Fumiko's Clue Book** | Clues for the 7 Blossom Beads | SAK-P | `02` |
| **Blossom Bead Case + 7 Blossom Beads** | Holds the beads; all 7 evolve Ryuuden → Skycoil | SAK-P | `02` |
| **Kage's Hood Scrap** | Keepsake (key item) | SAK-M06 | `02` |
| **Spirit Bell** | Rings at the Spirit Gate to call dusk once a day (Kurozan) | SAK-C4 | `02` |
| **Shogun's Fan** | Grand Anthology invitation token | SAK-M07 | `02` |
| **Crit Counter** | Shows each Echo's critical hits (Ravenin) | SAK-E05 | `02` |
| **Rooftop Key** | Starfall Academy shortcut | SAK-M05 | `02` |
| **Kizuna monorail pass** | Opens the monorail to Kizuna City | SAK-M03 | `02` |
| **Core Drive** | Evolves Pilodyne → Frameheart | SAK-S01 | `02` |
| **Moon Locket** | Evolves Lunastra → Prismheart | SAK-S02 | `02` |
| **Star Brooch** | Held at Lv 52: Prismheart → Seraphine | SAK-S03 | `02` |
| **Strange Fruit** | Evolves Stretchcap → Kaizotter | SAK-S04 | `02` |
| **Prayer Beads** | Held: Bond grows faster | SAK-E01 | `02` |
| **Petal Charm** | Held: Ki moves +20% | SAK-S06 | `02` |
| **Shadow Scarf** | Held: holder moves first once per battle | SAK-S08 | `02` |
| **Pirate Bandana** | Held: boosts Tide moves | SAK-S04 | `02` |
| **Keen Lens** | Held item (crits) | SAK-E05 | `02` |
| **Honing Stone** | Trophy for a Ravenin's 30th crit | SAK-E05 | `02` |
| **Smoke Pellet** | Pays for Clone Dance lessons after the first | SAK-M03, SAK-E02 | `02` |
| **Power Cell** | Reward from the Neon Hangar battle sim | SAK-M04, SAK-E03 | `02` |
| Spirit Ramen, Moon Mochi, Bento Box, Rice Ball, Glow Stick | Healing and battle items | SAK-S05, SAK-S02, SAK-S07, SAK-M01, SAK-S03 | `02` |
| **Gauntlet Case** | Holds every Taleshard Echo; a Pebblox-line Echo holds the case | Curator Opal, CAP-S07 | `03` |
| **Hero Snack** | Fills a third of a Villain Echo's Redemption bar | Capeworth Ink Shops (200 coins); CAP-M01, CAP-S05 | `03` |
| **Sun Crystal** | Held in daytime: Steelhound → Skyguardian | CAP-S01 | `03` |
| **Utility Belt** | Evolves Gadgebat → Vigilbat | CAP-S02 | `03` |
| **Wild Card** | Evolves Jestrix → Harlequeen | CAP-S03 | `03` |
| **Arc Core** | Evolves Rivetle → Armorantle | CAP-S04 (spares from Ohmar) | `03` |
| **Scrap Bolts** | Pay for Repulse Beam lessons | Found on Capeworth routes (CAP-E01) | `03` |
| **Ferry Pass** | Ferry to Mayhem Isle | CAP-M04 | `03` |
| **Volta Lab Pass** | Cheaper Fine Ink | CAP-S04 | `03` |
| **Press Badge** | Reads Dash's Gossip Column | CAP-S08 | `03` |
| **Hero Hotline Pin** / **Whoopee Cushion** | Alignment milestones | CAP-S09 / CAP-S10 | `03` |
| **Aegisor's Crest** / **Malefax's Crest** | Unlock the Capeworth Trials | CAP-S11 / CAP-S12 | `03` |
| Chase gags: **Banana Peel, Painted Tunnel, Giant Magnet, Falling Anvil** | Stop runners in The Chase | TOO-M02, TOO-M03, TOO-S08 | `04` |
| **Gag Belt** | Gag items reusable once a day | TOO-S08 | `04` |
| **Coral Paintbrush** | Restores bleached spots | TOO-M04 | `04` |
| **WACKO Diving Bell pass** | Ride down to Kelp Highway | TOO-M03 | `04` |
| **Spire Key** | Opens Inkwell Spire | TOO-M05 | `04` |
| **Mail-Order Crate** | Evolves Rocketyote → Contraptor | TOO-S01 | `04` |
| **Mystery Snack** | Feed 10 to Snackpup → Mysterhound | TOO-S02 (10); HOL-E02 (3, also count) | `04`, `07` |
| **Lucky Dime** | Evolves Tycoonard → Vaultduck | TOO-S03 | `04` |
| **Remaster Reel** | Evolves Saturdaze → Pixmouse | TOO-S04 | `04` |
| **Golden Pencil** | Evolves Inkdrake → Animadrake | TOO-S05 | `04` |
| **Never-Quit Counter** | Counts Schemeote's losses | TOO-E04 | `04` |
| **Spin Tally** | Counts a Whirlspin's spinning moves (50 → Cyclonemaw) | Wind Watcher Wes, TOO-N | `04` |
| **Shiny Shell** | Pays for Bubble Blow lessons | Kelp Highway (TOO-E01) | `04` |
| **Spooky Sheet** | Held: boosts Spirit moves | TOO-S07 | `04` |
| **Nib Crest** / **Rubber Crest** | Unlock Inkara's / Erazor's Trial | TOO-T1 / TOO-T2 | `04` |
| **Offering Pouch** + offerings (Honeycomb, Olive Sprig, Bright Feather, Gold Leaf, Osmanthus Blossom) | Pantheos catching twist | PAN-M02, Ink Shops, quest rewards | `05` |
| **Sky Bridge Pass** | Opens the Sky Bridge Spans | PAN-M01b | `05` |
| **Name-Rubbing Scroll** | Main-quest key item | PAN-M05 | `05` |
| **Lethe Lantern** | Lights the forgetful-water halls | PAN-M07 | `05` |
| **Storm Hammer** | Evolves Stormhorn → Raikram | PAN-S01 | `05` |
| **Feather of Truth** | Evolves Embalmor → Anubix | PAN-S02 | `05` |
| **Olive Branch** | Evolves Aegowl → Wisdomhelm | PAN-S03 | `05` |
| **Elixir Peach** | Evolves Jadehare → Lunarch | PAN-S04 | `05` |
| **Moon-Calendar** | Moon phase and next full moon (Lunarch) | PAN-E03 | `05` |
| **Dawn Bell** | Rings at dawn anywhere (Grovestag, Featherwyrm) | PAN-S08 | `05` |
| **Exp Scroll** | An Echo gains a level | PAN-S06 | `05` |
| **Grand Tonic** | Healing item | PAN-M08 | `05` |
| **Oblivia's Taper** | Held: can't be made to forget a move; blocks copy/disable moves | PAN-S09 | `05` |
| **Sun Crest** / **Night Crest** | Unlock the Pantheos Trials | PAN-T1 / PAN-T2 | `05` |
| **Grow Shroom, Flame Bloom, Invinci-Star, Hero Leaf** | Evolve Shroomy → Jumpcap → Flarecap → Starcap → Legendcap | RES-S01, S02, S03, S04 | `06` |
| **Gold Rings** + **Ring Pouch** | Boostgolin holds 50 → Hyperolin | Routes and RES-M02, M04, S05, S07; pouch from RES-E01 | `06` |
| **Wanderer's Map** | Shows unopened chests | RES-E02 | `06` |
| **Ancient Blade** | Evolves Keeperko → Courageko (Lv 50+) | RES-E03 | `06` |
| **Ore Blocks** + **Ore Satchel** | Cubolem holds 64 → Craftitan | Deep Mine; 8 from RES-C2; satchel RES-E04 | `06` |
| **Power Pellet** | Evolves Pelletron → Ghostgobbler | RES-E05 | `06` |
| **Berry Basket** + **Pixel Berries** | Feed Chompip 100 → Mazemaw | RES-E07; berries in RES Ink Shops | `06` |
| **Render Core** | Evolves Polydrake → Raytrake | RES-P part 2 | `06` |
| **Continue Tokens** | Restore Coin-Op City's games | RES-M05 | `06` |
| **Debug Key** / **Boss Key** / **Stuck Chest Key** | Open the Debug Room, the Lag Temple's lowest floor, the stuck chest | RES-M06 / RES-C4 / RES-S07 | `06` |
| **Quick Lap** disc | Move disc (fast wins for Spindash) | RES-C1 | `06` |
| **Line Trophy**, **Gold Controller** | Trophies | RES-E06, RES-S08 | `06` |
| **Extra Life Crest** / **Error Crest** | Unlock the Respawn Reach Trials | RES-T1 / RES-T2 | `06` |
| **Evidence Lens** + **Zoom Strap** | Hollowmere catching twist (photos) | HOL-M01; strap from HOL-S01 | `07` |
| **Night Lantern** | Lights dark places like Light | HOL-S03 | `07` |
| **Fog Horn** | Calls fog at Loch Morrow once a day (Lochling) | HOL-S04 | `07` |
| **Streak Bell** | Shows win streak; rings at 13 (Leedsfiend) | HOL-S05 | `07` |
| **Drain Tally** + Leech Bite tutor | Counts HP drained (Spinechupa) | HOL-S06 | `07` |
| **Lightning Rod** | Evolves Patchlem → Reanimator | HOL-S02 | `07` |
| **Atomic Core** | Evolves Megasaur → Atomaw | HOL-P part 2 (spare in Ember Crater) | `07` |
| **Hollis's old photo** | Keepsake from "Last Sighting" | HOL-E01 | `07` |
| **Deputy Star** | Mudge's promotion: a Sleuthane gains a level (and so evolves) | HOL-E02 | `07` |
| Tomato Soup, Marge's Famous Pie, Moth Dust, Spark Tonic | Healing and Bond items | HOL-C3, HOL-S01, HOL-S08, HOL-E03 | `07` |
| **Crest of the Count** / **Crest of the Deep** | Unlock the Hollowmere Trials | HOL-S07 / HOL-T2 | `07` |
| **Lantern** + **Lantern Oil** | Marquee "Survive the Night" light | MAR-M01; oil from Concessions, campfires, lamps, Healing Inns | `08` |
| **Camp Whistle** | Marquee key item | MAR-M02 | `08` |
| **Hush's Ticket** | "HUSH + EDMUND. ADMIT TWO." Used against Bogeyreign | MAR-M03 | `08` |
| **The Final Reel** | Restores every blank scene | MAR-M06 | `08` |
| **Broken Music Box** | Evolves Dreamslash → Slumberfiend | MAR-S01 | `08` |
| **3 Red Balloons** | Held: Balloonatic → Grinmire | MAR-S02 | `08` |
| **Cursed Tape** | Tapehaunt → Screencrawl after 7 days | MAR-S03 | `08` |
| **Mimic Seed** | Held: Mimicur → Splitwolf | MAR-S04 | `08` |
| **Jack-o'-Lantern Candle** | Evolves Cornstalker → Hollowhead | MAR-S05 | `08` |
| **Rusty Key** | Evolves Trapwheel → Puzzlecage | MAR-S07 | `08` |
| **Rev Up** (move) | 30 uses: Chainsnout → Leatherhide | Farmhand Otis, MAR-E04; Bindery, PRO-E01 | `08`, `01` |
| **Haunt Bell** | Held: Spirit moves +10%, more wild Spirit types | MAR-S06 | `08` |
| **Rag Ribbon** / **Static Coil** / **Survivor's Kit** | Held items (Spirit +20% / Volt +20% / cures a status once per battle) | MAR-C2 / MAR-C3 / MAR-C4 | `08` |
| Sleep Mask, Carnival Pass, Thermal Scarf, Corn Maze Map, Mall Gift Card | Side-quest key items | MAR-S01, S02, S04, S05, S08 | `08` |
| **Sunrise Crest** / **Every-Mask Crest** | Unlock the Marquee Trials | MAR-T1 / MAR-T2 | `08` |

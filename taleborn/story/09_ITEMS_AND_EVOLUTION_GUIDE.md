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
| **Index Page** | Shows where every Taleshard is | Stolen in PRO-M03, returned in PRO-M10 | `01` |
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

---

## 4. The Expanded Realms: new evolution items and evolution rows

*Added 2026-11-28.* Copied from the "Expanded" section at the end of each realm file (`02` to `08`): each realm's item table (only the items, moves and methods that make an Echo Ascend) and its evolution checklist (plain "Level N" steps left out, except where a split stage sets its level or a plain level-up is one branch of a split). Mission IDs point into that realm's file. The rules these rows rely on (time windows, weather, the moon, split prompts, counters, `ALIGN` in every realm, held vs used items) are in `10_GAME_SYSTEMS.md`, which wins if a row and the rules disagree. Two clashes are settled there: the **Moon Charm** in Capeworth and the Marquee is one item with both uses, and when two paths qualify at once the game asks the player.

### Sakuraden (`02_SAKURADEN.md`, Expanded section)

**New evolution items**

| Item | What it does | Where to get it |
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

**New evolution rows** (plain level-ups left out, except split stages that set a level)

| Echo | Needs | Where / how |
|---|---|---|
| Kabeguard → Kyojinx | Win a battle while under 25% HP | Toride's tip (**SAK-S11**); Training Diary (**SAK-E15**) |
| Kyojinx → Liberadger / Rumbadger | Lv 50 with Hero (`ALIGN` ≥ +30) / Villain (`ALIGN` ≤ -30) alignment | Sakuraden `ALIGN` choices (**SAK-S11**, **S13**, **E09**, **E12**; list in 13.7); Capeworth's choices also count |
| Kizutachi → Nagaretachi | Lv 20 in daytime | Sakaki (**SAK-E06**) |
| Nagaretachi → Hinotachi | Use a Sun Hanafuda | Grandma Kiku (**SAK-E06** Part 2) |
| Hinotachi → Taiyotachi | Lv 54 at dawn | Kiku's hint (**SAK-E06**) |
| Kizutachi → Onitachi (split) | Lv 20 at night after sheltering the wounded demon in Kagemori (`SAK_SHELTERED_ONI`) | **SAK-E06** Part 1 |
| Onitachi → Asahitachi | Max Bond, then level up at dawn | **SAK-E06** |
| Inheribit → Sparkhare | Land 20 super-effective hits | Training Diary (**SAK-E15**); Old Sensei Goro's tip (SAK-N) |
| Sparkhare → Symbolhare | Lv 40 holding a Hero License | **SAK-S16** |
| Symbolhare → Heirleap | Lv 60 with max Bond | Gantetsu's tip (**SAK-S16**) |
| Mugenhyo → Mugentei | Win 5 battles without it taking damage | Training Diary (**SAK-E15**); Iori's tip (SAK-N) |
| Janpanda → Hikaripanda | Lv 40 with max Bond | Grandpa Tsuri (**SAK-E13**) |
| Janpanda → Nagekipanda (split) | Lv 40 in a battle where another of your Echoes fainted | Grandpa Tsuri (**SAK-E13**) |
| Transgolin → Armogolin | Trade while holding an Equivalence Scale | **SAK-S17**; Barter Bea (PRO-E02, `01`), Swap-Shop Sally (CAP-S06, `03`) |
| Gogomingo → Standingo | Level up holding a Spirit Arrowhead | **SAK-S18** |
| Ippanmo | Single stage | Special encounter (**SAK-S29**) |
| Kanjopuff → Hyakupuff | Level up after taking 100 attacks | Training Diary (**SAK-E15**); Nanami's tip (SAK-N) |
| Yankatoo → Reikatoo | Faint once, then win a battle | Shrine Keeper Yuko (SAK-N); Training Diary (**SAK-E15**) |
| Reikatoo → Makaitoo | Lv 45 at the Spirit Gate | Shrine Keeper Yuko (SAK-N) |
| Kibanyou → Kibagami | Lv 38 holding a Fang Cleaver | **SAK-E08** |
| Kibanyou → Kibaryoma (split) | Lv 38 holding no item | **SAK-E08** |
| Kuwabot → Kuwasuit | Lv 22 at the Neon Hangar | Shiden (**SAK-E18**) |
| Kuwasuit → Kuwarex | Defeat 5 trainers whose lead Echo is a Metal-type | Shiden's Rival List (**SAK-E18**); Training Diary |
| Kuwarex → Kuwazenith | Lv 55 with max Bond | Shiden (**SAK-E18**) |
| Syncotl → Kidotl | Lv 30 with max Bond | Sync Tester Mamoru (**SAK-E18**) |
| Kidotl → Bousotl | Use up all PP of one move in a battle, then win | Mamoru (**SAK-E18**); Training Diary |
| Miraikoa → Jikukoa | Level up holding a Time Gear | **SAK-S19** |
| Hanegaroid → Utawing | Level up with a Radiant-type that knows a sound move in the party | Starlit Song tutor, Voice Coach Hibiki (**SAK-E14**) |
| Scratchoose → Himawoose | Level up in Yuugure Shrine Town holding a Sunflower Seed | **SAK-S20** |
| Mahoram → Kiboram | Lv 22 after accepting the wish contract at the Wishing Well | **SAK-E07** Part 1 (`SAK_WISH_CONTRACT`) |
| Kiboram → Hikariram | Lv 42 holding a Bright Wishgem | **SAK-E07** Part 2 |
| Kiboram → Zetsuboram (split) | Lv 42 holding a Clouded Wishgem | **SAK-E07** Part 2 |
| Futapen → Kyuapen | Max Bond | Twin fans Nana and Nina (SAK-N); Bond check (PRO-E03) |
| Kyuapen → Kirapen | Lv 40 with another Radiant-type in the party | Nana and Nina (SAK-N) |
| Fudalet → Fudakaze / Fudamizu / Fudahomura / Fudaiwa / Fudarai | Use a Wind / Wave / Flame / Earth / Thunder Card | **SAK-S14** |
| Fudalet → Fudakage | Level up at night holding a Shadow Card | **SAK-S15** |
| Fudalet → Fudayuki | Level up while it snows holding a Snow Card | **SAK-S15** (snow: Yukimi Highlands) |
| Fudalet → Fudahikari | Max Bond, level up in daytime | Kotone (**SAK-S15**) |
| Tobiace → Tobisora | Win 10 Double Battles | Double Court (**SAK-S31**); Training Diary |
| Rebakuroo → Tensaikuroo | Win 10 battles as the last Echo you sent out | Coach Marumaru (SAK-N); Training Diary |
| Ringobat → Shinikomori | Lv 26 at night | Kage's hint (**SAK-S10**) |
| Shinikomori → Shinikabat | Level up at midnight holding a Black Ledger | **SAK-S10** |
| Koorine → Swanspin | Lv 24 with max Bond | Skater Yuzuki (SAK-N) |
| Swanspin → Kinswan | Level up while it snows | Yuzuki (SAK-N); Yukimi Highlands snows every night |
| Togeko → Togedrift | Lv 20 at dawn | Tofu Maker Bunji (SAK-N) |
| Togedrift → Togekami | Level up on the Ichiban Steps at night | Bunji (SAK-N) |
| Kekihamu → Gitahamu | Feed it 10 Moon Mochi | Drummer Taku, Tea Club (SAK-N); Grandma Tsuki (SAK-S02) |
| Gitahamu → Rokkuhamu | Level up on Mira's stage at Starfall Academy | Taku (SAK-N) |
| Campmot → Yamamot | Walk 5,000 steps leading, then level up at night by Blossom Road | Camper Fuyumi (**SAK-S26**); Training Diary |
| Supairisu → Kazokurisu | Use a Stellar Badge | **SAK-S21** |
| Yuujinuki → Ookinuki | Level up at the Spirit Gate holding a Book of Names | **SAK-S22** |
| Nitoblade → Nitolord | Win 30 battles, then level up at the Kizuna City arcade | Arcade Owner Bitsu (SAK-N); Training Diary |
| Kaerimu → Modorimu | Faint 5 times | Tunnel Delver Riku (SAK-N); Training Diary |
| Kuipuru → Kunipuru | Learn 8 different moves | Farmer Isamu (SAK-N); Training Diary |
| Kunipuru → Maopuru | Level up at Hinode Castle with a full party of six | **SAK-E17** |
| Maopuru → Tenpuru | Lv 60 at night | Akari's hint (**SAK-E17**) |
| Bakuzura → Daibakuzura | Knock itself out with its own move 10 times | Grand Kaboom tutor (**SAK-E16**); Training Diary |
| Gokame → Jihikame | Lv 40 with max Bond | Kamejii (**SAK-E09**) |
| Gokame → Ikarikame (split) | Lv 40 holding a Wrath Shard | **SAK-E09** |
| Kiseikani → Kiseiclaw → Kyoseikani | Level 22, then Lv 40 at night | Fisherwoman Kimi (SAK-N) |
| Mukaru → Kakumuka | Lv 25 at night | Kumo (**SAK-S23**) |
| Kakumuka → Shiromuka | Level up in Kizuna City holding a Dark Roast Bean | **SAK-S23** |
| Tenotora → Koitora | Max Bond on a snowy night | Kohei (SAK-N); snow at Yukimi Highlands |
| Juunineko → Tomoneko | Max Bond in Petalfall Village | Stonekeeper Mochizuki (SAK-N) |
| Eienjika → Kiokujika | Lv 34 after 100 in-game days in your party | Old Traveler Towa (SAK-N); Training Diary |
| Kiokujika → Sennenjika | Max Bond + Level 60 | Towa (SAK-N) |
| Shefuret → Gokuret | Win the cook-off at Ramen Daisuke's stall after Ramen Rush | **SAK-S24** (needs SAK-S05) |
| Nabezumi → Nabeyoroi | Defeat 30 wild Echoes in the Moonless Tunnel | Dungeon Chef Mogu (SAK-N); Training Diary |
| Mejiru → Mejistar | Lv 20 at Starfall Academy | Utako (**SAK-S32**) |
| Mejistar → Mejidiva | Level up with a full party of six | Utako (**SAK-S32**) |
| Hoshizara → Butaizara | Lv 30 with max Bond | Mimi (**SAK-E10**) |
| Butaizara → Ichibanzara | Lv 50 after winning the Starfall Talent Show | **SAK-S03** (existing) |
| Hoshizara → Fukushuzara (split) | Lv 30 at night holding a Black Star Pin | **SAK-E10** |
| Fukushuzara → Kurozara | Lv 50 at night | Mimi (**SAK-E10**) |
| Rurosagi → Mamorisagi | Lv 42 holding a Reverse-Edge Blade | **SAK-E11** |
| Rurosagi → Hitokirisagi (split) | Lv 42 at night after knocking out 100 foes | Sakon (**SAK-E11**); Training Diary |
| Senpuff → Nouenpuff | Lose 5 battles, then level up in the Petalfall rice paddies | Granny Ine (**SAK-E12**); Training Diary |
| Nouenpuff → Yasurapuff | Max Bond + Level 55 | Granny Ine (**SAK-E12**) |
| Senpuff → Fukushupuff (split) | Lv 38 holding a Vengeance Dagger | **SAK-E12** |
| Karirou → Ginkarou | Level up at Shiokaze Harbor holding a Bounty Poster | **SAK-S25** |
| Kujirakko → Kujirakan | Surf 10,000 steps | Harbor Master Jo (SAK-N); Training Diary |
| Kujirakan → Ginkujira | Lv 50 on Final Arc Peak | Jo (SAK-N) |
| Moriwom → Amawom | Level up in rainy weather | Hill Watcher Sorao (SAK-N); rain forecast on the Noticeboard (PRO-E04) |
| Amawom → Kamiwom | Level up on Blossom Road under a full moon | Sorao (SAK-N); moon calendar (PRO-E04) |
| Omotekura | Single stage | Special encounter (**SAK-S28**) |
| Yadojo → Yadotenshu | Level up holding a Falling Star Ember | **SAK-S27** |
| Hokihari → Takuhari | Max Bond, then level up at Shiokaze Harbor | Postmistress Kaede (**SAK-S30**) |

### Capeworth (`03_CAPEWORTH.md`, Expanded section)

**New evolution items**

| Item | What it does | Where to get it |
|---|---|---|
| **Truth Cord** | Use on Lassonne → Amazonyx | Judge Gavelle, CAP-S15. More: Gavelle sells them, 2,500 |
| **Willpower Lamp** | Use on Oathfly → Willglow | Juno Ray, CAP-S17. More: Juno, 2,500 |
| **Dread Lamp** | Held: Willglow at Lv 48 with Villain alignment → Fearglow | Agent Dimmer, CAP-S18 (villain choice). Or Robbie Rook's Confiscated Shelf, 2,500 (after CAP-S18) |
| **Trident Shard** | Use on Reefmonarch → Abyssovereign | Marisol Reef, CAP-S24. More: Marisol, 2,500 |
| **Vigor Serum** | Use on Shellsoldier → Serumshell | Tonia Vim, CAP-S19. More: Tonia, 1,500 |
| **Unbreakable Alloy** | Use on Ragebadger at Volta Labs → Adamaul | Dr. Forgeworth, CAP-S20. More: Forgeworth, 3,000 |
| **Royal Herb** | Use on Kinglet at the Glint Museum → Herbking | Gardener Oolong, CAP-S21. More: 3,000, or grow one in three days |
| **Thunder Word** | Use on Kidbolt → Wordgoat | Wendell Wordwell, CAP-S22. More: Wendell, 2,500 |
| **Mystic Eye Amulet** | Use on Cloaklemur → Arcanemur | Madame Orla Vey, CAP-S23. More: Orla, 3,000 |
| **Spell Scroll** | Use on Dialchin → Spellchin | Madame Orla Vey, CAP-S23. More: Orla, 2,000 |
| **Size Dial** | Held: Shrinkshrew at Lv 40 → Gigashrew | Professor Teeny, CAP-E13. More: Teeny, 2,500 |
| **Scorched Coin** | Held: Verdictpos at Lv 40 with Villain alignment → Coinflux | CAP-S16 (villain choice). Or Robbie Rook's Confiscated Shelf, 2,000 (after CAP-S16) |
| **Penance Chain** | Held: Chaindingo after 1,000 riding steps → Penancer (not used up) | Grandma Revva, CAP-S26 |
| **Toxic Bloom** | Held: Thornlizard → Florakine; Bogroot at max Bond → Mireguard | Professor Sprig, CAP-S27. More: weekly, 2,000 or free after watering |
| **Coolant Core** | Use on Cryoseal → Glaciarch | Mr. Scoops, CAP-S25. More: Scoops, 2,500 |
| **Hero Day Fund coin** | Held: Molegrand at Lv 24 → Tycoonmole | Baker Benedetta, CAP-S29. More: one per in-game month on Hero Day, or 1,000 |
| **Arc Core** (existing) | New uses: Powermole with Villain alignment → Megacorp; Dialchin → Techchin | Intern Ohmar, CAP-S04 (sells more, 3,000) |
| **Wild Card** (existing) | New use: held, Chaosvix at Lv 40 with Villain alignment → Unravix | The Great Fanfare, CAP-S03 and CAP-S38. More: Fanfare, 3,000 (after CAP-S38) |
| **Hero Snack** (existing) | New use: held, Empalynx at Lv 40 with Hero alignment → Haloynx (it eats the snack) | Any Capeworth Ink Shop, 200; Rae Duskwood gives 5, CAP-S36 |
| **Glowing Isotope** | Use on Dialchin → Isotchin | Dr. Hana Halflife, CAP-S30. More: Hana, 2,000 |
| **Moon Charm** | Use on Dialchin at night → Wolfchin | Stargazer Sol, CAP-S31. More: Sol, 2,000 |
| **Busy Signal** | Held by Dialchin: none of its level-up forms trigger | Old Ruben Dialo, 500 (after CAP-S40) |
| **Rage Isotope** | Use on Ragerilla → Rampageon (Calmlet Paragon line) | Dr. Mira Serene, after Calmlet hatches (CAP-P2). More: Serene, 3,000 |
| **Heat Core** | Held: Rampageon at Lv 70 → Scorchbrute | Dr. Volta's shop, Sparkton, after CAP-P2, 3,000 |
| **Gavel** | Held: Rampageon at Lv 70 with Hero alignment → Verdicta | Judge Gavelle, Calm Trial 4 of CAP-P2. More: Gavelle, 3,000 |

**New evolution rows** (plain level-ups left out, except split stages that set a level)

| Echo | Needs | Where / how |
|---|---|---|
| Foalwarden | Lassonne: use a **Truth Cord** → Amazonyx. Amazonyx: **Max Bond with Hero alignment** → Truthmare | Truth Cord, CAP-S15. Hints CAP-E19 (Judge Gavelle). Bond check: Grandpa Wren (PRO-E03) or Professor Ponder (CAP-E02) |
| Dashkit | Dashkit: **10,000 steps leading** → Blurrcat. Blurrcat: **Lv 38 in a thunderstorm** → Velocheet | Stride Card, CAP-E07. Storms: Forecast Remote / Weather Dome, CAP-E08 |
| Glimmet (split) | Oathfly: use a **Willpower Lamp** → Willglow. Willglow Lv 48: Hero → Oathbeacon; Villain **holding a Dread Lamp** → Fearglow | Willpower Lamp, CAP-S17. Dread Lamp, CAP-S18 (or Robbie's Confiscated Shelf) |
| Finling | Tridentide: **level up at Halftone Harbor** → Reefmonarch. Reefmonarch: use a **Trident Shard** → Abyssovereign | CAP-S24 (Marisol sells more shards) |
| Shellsoldier | Shellsoldier: use a **Vigor Serum** → Serumshell. Bulwarkle: **win 13 in a row** → Vanguardon. Vanguardon: **Lv 55 with Hero alignment** → Paragonshell | Vigor Serum, CAP-S19. Streak Board, CAP-E10 |
| Grumpod | Grumpod: **win while under 10% HP** → Ragetoad | Calm Meter, CAP-E09 |
| Clawgrit | Ragebadger: use an **Unbreakable Alloy at Volta Labs** → Adamaul. Adamaul: **Lv 55 with max Bond** → Healfang | CAP-S20; hint CAP-E19 |
| Squallet | Squallet: **Lv 22 in rain** → Tempestra. Tempestra: **Lv 40 in a thunderstorm** → Monsoonne | Weather Dome / Forecast Remote, CAP-E08 |
| Pangolord | Kinglet: use a **Royal Herb at the Glint Museum** → Herbking. Herbking: **Max Bond** → Throneclad | CAP-S21; hints CAP-E19 |
| Gabblotl | Gabblotl: **lose 10 battles** → Mercalotl. Mercalotl: **Lv 40 knowing Fourth Wall** → Quipster | Heckle Log and Fourth Wall tutor, CAP-E12 |
| Kidbolt | Kidbolt: use a **Thunder Word** → Wordgoat | CAP-S22 |
| Minkspy (split) | Stingmink Lv 36: Hero → Defectra (Max Bond → Valormink); Villain → Ledgermink (level up → Shroudmink) | CAP-S33 (gift and story); hints CAP-E19 |
| Quiverling | Trickfisher: **30 critical hits** → Bullseyer | Bullseye Board, CAP-E11 |
| Pipshrew | Pipshrew: **knows Shrink Down** → Shrinkshrew. Shrinkshrew: **Lv 40 holding a Size Dial** → Gigashrew | CAP-E13 |
| Lemyst | Runelemur: **Lv 30 at night** → Cloaklemur. Cloaklemur: use a **Mystic Eye Amulet** → Arcanemur. Arcanemur: **Lv 56 at Phoenix Point under a full moon** → Sorcerine | CAP-S23; Moon Almanac, CAP-S31 |
| Quillode (split) | Magnechid Lv 42: **Hero** → Mentorquill (level up → Magnetutor); otherwise → Polarion. Polarion: **Lv 54 with Villain alignment** → Ironquill | CAP-S34 |
| Telepakari | Single stage | Special encounter, CAP-S34 |
| Siphunk | Drainskunk: **knows moves of 4 different types** → Absorbuna | Move Mirror, CAP-E17 |
| Visorsier | Beamsier: **Lv 36 with a full party of 6** → Opticommand | Hint, CAP-E10 |
| Glidefin (split) | Starskim Lv 44: Hero → Heraldfin; Villain **on the Sentinel** → Voidherald | CAP-S39 |
| Molesense | Molesense: **Lv 20 at night** → Radarmole. Radarmole: **level up in Gutter Alley in rain** → Alleyward | CAP-E18; Forecast Remote, CAP-E08 |
| Cinderdingo | Cinderdingo: **Lv 24 at night** → Chaindingo. Chaindingo: **level up holding the Penance Chain after riding 1,000 steps** → Penancer | Hoverbike, Penance Chain, Odometer, CAP-S26 |
| Wrenlet (split) | Sidewren Lv 34: **Nightpip line in party** → Partnerwren (Max Bond → Ladderwren); **at Halftone Harbor, no other Cape type** → Soarwing (level up → Skystride) | CAP-S32 |
| Possumlaw (split) | Verdictpos Lv 40: Hero → Justicepos; Villain **holding a Scorched Coin** → Coinflux | CAP-S16 (or Robbie's Confiscated Shelf) |
| Puffbrella | Puffbrella: **Lv 32 at Halftone Harbor at night** → Mobsterpuff | Hint from Baron Brolly, CAP-E19 |
| Ringburgle | Ringburgle: **Lv 20 at night** → Prowltail. Prowltail: **level up at the Glint Museum at night** → Heistress | Hint from Velvet Vane, CAP-E19; the Glint stays open at night after CAP-S21 |
| Vinegecko | Thornlizard: **level up holding a Toxic Bloom** → Florakine | CAP-S27 |
| Chillpup | Chillpup: **Lv 24 in snow** → Cryoseal. Cryoseal: use a **Coolant Core** → Glaciarch | CAP-S25; snow from CAP-E08 or the Freezer Docks |
| Burlacrow | Burlacrow: **Lv 24 at night** → Dreadcrow. Dreadcrow: **inflict 25 status conditions** → Panicrow | Pemberton's Fuss Counter, CAP-E06; hint CAP-E19 |
| Puzzlerot | Puzzlerot: **solve all 5 riddle boards, then level up** → Enigmaw | CAP-S28 |
| Blinkaye | Blinkaye: **Lv 30 at night** → Poofaye | Hint from Stargazer Sol, CAP-E19 |
| Frostbill | Slidequin: **Lv 36 in a blizzard** → Glacierking | CAP-E08 |
| Flareamander | Flareamander: **Lv 28 knowing Ember Rise** → Pyromander | Ember Rise tutor, CAP-E14 |
| Rubbledillo | Bricklo: **Lv 42 with a Flareamander-line Echo in the party** → Boulderbrute | Hint from Uncle Otto, CAP-E14 |
| Ferretch | Elastoret: **level up at Volta Labs** → Pliamind | Hint from Dr. Sigrid, CAP-E14 |
| Clearfrog | Glassprite: **Max Bond** → Aegifrog | Hint from Junie, CAP-E14 |
| Calfdoom (split) | Stonehoof Lv 40: Hero → Hornhunter (Max Bond → Fistwarden); Villain **in the Cancelled Issue** (the Reject Pile counts) → Doomhorn (level up → Endbringer) | CAP-S35 |
| Glidegrim | Glidegrim: **Lv 18 at night** → Chainglider. Hellglide: **knows Chain Lash** → Necrosquirrel. Necrosquirrel: **defeat 100 Dread-type foes** → Underlord | Chain Lash tutor and Dread Tally, CAP-E15 |
| Vinewraith | Single stage | Special encounter, CAP-S27 |
| Songale | Shriekgale: **knows Sonic Cry** → Sonicrest | CAP-E16 |
| Hoodlynx (split) | Empalynx Lv 40: Hero **holding a Hero Snack** → Haloynx (Max Bond → Dawnlynx); Villain **at night** → Hexlynx (level up → Demonlynx) | CAP-S36; Hero Snacks from any Capeworth Ink Shop |
| Crackleglide | Crackleglide: **Lv 20 in Sparkton** → Zapglider. Zapglider: **Lv 38 in a thunderstorm** → Shocksurge | Hint CAP-E19; CAP-E08 |
| Lunamoth | Lunamoth: **Lv 22 at night** → Crescentmoth. Crescentmoth: **level up under a full moon on Rooftop Run** → Moonsentry | Moon Almanac, CAP-S31 |
| Molegrand | Molegrand: **Lv 24 holding a Hero Day Fund coin** → Tycoonmole. Tycoonmole: **Lv 38 at Steele Tower** → Powermole. Powermole: **use an Arc Core with Villain alignment** → Megacorp | Coin, CAP-S29; Arc Core, CAP-S04 (Ohmar); hints CAP-E19 |
| Cardcraw | Chargecraw: **level up on the Boardwalk of Bad Ideas** → Kineticraw | Hint from the Great Fanfare, CAP-E19 |
| Bulldozhorn | Single stage | Special encounter, CAP-S14 |
| Mossgator | Mossgator: **Lv 24 in rain** → Bogroot. Bogroot: **level up holding a Toxic Bloom with max Bond** → Mireguard | CAP-S27; CAP-E08 |
| Pupsoldier (split) | Ironpaw Lv 38: Hero → Thawolf (Max Bond → Redeemfang); Villain **in a blizzard** → Frostasset (level up → Coldwolf) | CAP-S37; blizzard from CAP-E08 |
| Hexkit (split) | Chaosvix Lv 40: Hero → Wardvixen (Max Bond → Realmvix); Villain **holding a Wild Card** → Unravix (level up → Ruinvixen) | CAP-S38 (Wild Card); more from the Great Fanfare |
| Dialchin (multi-form) | Glowing Isotope → Isotchin. Spell Scroll → Spellchin. Arc Core → Techchin. Level up on the Sentinel → Cosmichin. Moon Charm at night → Wolfchin. Level up at max Bond → Mightchin. Level up at Phoenix Point in a thunderstorm → Stormchin. Level up with Villain alignment → Rogachin | CAP-S40 (guide, Busy Signal). Isotope CAP-S30; Scroll CAP-S23; Arc Core CAP-S04; Moon Charm CAP-S31; storms CAP-E08 |
| Calmlet (Paragon, splits into 8 finals) | Ragerilla: use a **Rage Isotope** → Rampageon. Rampageon: **Lv 70** → Wildwrath; **Lv 70 at night** → Ashbrute; **Lv 70 holding a Heat Core** → Scorchbrute; **Lv 70, max Bond, knows a Mind move** → Sagerilla; **Lv 70, Hero alignment, holding a Gavel** → Verdicta; **Lv 75 after 100 wins** → Worldsunder; **faint 10 times, then level up at midnight** → Gravewrath; **Lv 90 with Villain alignment** → Wrathking | CAP-P2 (Dr. Mira Serene); Gavel from Judge Gavelle; Mind tutor CAP-E02; Mischief Board CAP-S10 |

### Toonvale (`04_TOONVALE.md`, Expanded section)

**New evolution items**

| Item | What it does | Where to get it |
|---|---|---|
| **Bottomless Inkwell** | Evolves Nibhopper → Wellwarden | Nana Nib's pencil cup, Gigglesburg, TOO-E05 |
| **Giant Magnet** (held) | Gag item; held while levelling, evolves Tricksatch → Grabbagger | Gag Shop, 400 (TOO-M02); 2 from TOO-S11 |
| **Can of Sea Kelp** | Evolves Kelpuncher → Anchorfist | Ink Shop Clerk Finn, Bubbleton (TOO-S15), then sold there for 800 |
| **Hot Lasagna** | Feed 5 to a Napybara → Lasagnabara; also heals 50 HP | Chef Ricotta Rosa, Gigglesburg Healing Inn kitchen (TOO-S12), 300 each |
| **Magic Feather** | Evolves Earpotto → Flapotamus | Bandleader Bob, via Ringmaster Ruffles, TOO-S13 |
| **Space Modulator** (held) | Held while levelling, evolves Kaboomoth → Modulamoth | Assistant Sprocket / Wackoff, WACKO Factory, TOO-S16 |
| **Fold-Out Shell** | Evolves Springsnoop → Helipincer | Assistant Sprocket, WACKO Testing Range, TOO-S17 (then 2,500, one per day) |
| **Spy Fedora** (held) | Held while levelling, evolves Agentidna → Fedoridna | Mister Mop, WACKO Secret Elevator, TOO-S18 (extras 2,000) |
| **Storybook** (held) | Held while levelling: Lumpnewt → Moldamander; Morphlet → Readblob | Lobby Lucille, Bijou lobby, TOO-S14 (then 1,200) |
| **Wand Star** | Evolves Crownfin → Grantfin | Auntie Wishwell, Rerun Row, TOO-S19 |
| **Gem Crown** | Evolves Hoarhoot → Crownhoot | Professor Hollyberry, Jinglemoor, TOO-S20 |
| **Tiny Sprout** (held) | Held while levelling, evolves Cubeshell → Sproutcube | Beep Bolton, Lightbox Scrap Lot, TOO-S21 (one more every 7 days) |
| **School Yearbook** (held) | Held at Lv 34+, evolves Toddlotter → Teenotter | Merch Marla, Lightbox Gift Shop, 3,000 (after TOO-E10; needs `TOO_SEAL_3`) |
| **Laugh Canister** | Evolves Screamyak → Gigglyak | Floor Boss Bellows gives it empty (TOO-E13); fill it at the Gigglesburg gramophone after `TOO_LAUGHTRACK`. Spares 500 |
| **Freedom Wish** | Evolves Wishvixen → Freevix | Director Reel's wish-fox screen test, TOO-E15 (one per save file; needs `TOO_SHARD`) |
| **Coral Paintbrush** (key) | Restores blank spots; evolves Morphlet → Paintblob | Captain Barnacle, TOO-M04 |
| **Moves: Torch Song** (sound) | Needed for Tuneblob (or Ka-Boom) | Ivory Ike, the Velvet Crackle, TOO-S10 |
| **Moves: Huff and Puff** | Puffyena → Blowhouser | Mabel Mortar, TOO-E17; Bindery backup (PRO-E01) |
| **Moves: Snatch** | Counts toward Basketbadger → Parkpilfer | Ranger Rosalind, TOO-E18 |
| **Moves: Grant Wish** | Counts toward Wishvixen → Cosmovix (3 uses) | Auntie Wishwell, TOO-S19 (also in the Lampkit line's level-up moves) |

**New evolution rows** (plain level-ups left out, except split stages that set a level)

| Echo | Needs | Where / how |
|---|---|---|
| Shysaur → Vaudesaur → Encorasaur | Lv 20; win 20 battles while it leads | Silent Sid / Continuity Clara (TOO-E21); Blooper Book counts (TOO-S09) |
| Blotpole → Inkcroak → Nibhopper → Wellwarden | Lv 16 at Inkspill Landing; Lv 32; Bottomless Inkwell | Nana Nib (TOO-E05) |
| Satchkit → Tricksatch → Grabbagger | Lv 18; level up holding a Giant Magnet | Gag Shop sells Giant Magnets (TOO-M02); Propsmaster Pockets (TOO-S11) |
| Luckleveret → Charmleveret → Homeleveret → Heirloomhare | Lv 15; Lv 30 in Gigglesburg after `TOO_ERAZOR_HOME`; max Bond | Lost-and-Found Lou (TOO-E06); Erazor comes home (TOO-T2); Bond check PRO-E03 |
| Charmleveret → Blankleveret → Forgothare (split) | Lv 30 at the Erasure Crater before `TOO_ERAZOR_HOME`; next level-up | Lost-and-Found Lou (TOO-E06) |
| Crooneal → Jazzeal → Divaseal | Lv 17; level up in Gigglesburg while the gramophone plays (`TOO_LAUGHTRACK`) | Miss Vivi Vibrato (TOO-S10); Laugh Track restored (TOO-M02) |
| Swabling → Kelpuncher → Anchorfist → Brinebrawn → Tidewhalloper | Lv 16; Can of Sea Kelp; beat a higher-level Brawl-type; Lv 55 at Pineapple Reef | Swabbie Nell / Ink Shop Clerk Finn (TOO-S15; Finn sells cans, 800); Captain Barnacle (TOO-E21) |
| Huffcub → Puffyena → Blowhouser | Lv 18; knows Huff and Puff | Mabel Mortar's tutor (TOO-E17); backup at the Bindery (PRO-E01) |
| Hoopeck → Cackledrill → Woodcackler | Lv 18; 30 critical hits | Lumberjill Jo (TOO-N 12.6); Blooper Book counts |
| Radigope → Burrowise → Tunnelwit → Maestrogope → Encoregope | Lv 16; level up at Technicolor Crossing; KO 15 higher-level Echoes; Lv 56 at the Bijou | Hole-in-One Hal (12.6); Blooper Book counts |
| Bobkit → Pouncebob → Skilletlynx | Lv 18; lose 5 battles to lower-level Echoes, then level up | Whiskers Wilhelmina (12.6), Gertie (TOO-E21); Blooper Book counts |
| Cagepeep → Belfinch | KO 15 Brawl-type Echoes | Birdcage Bertram (12.6); Blooper Book counts |
| Glumrus → Mopetusk → Yawnolith | Lv 20; Lv 40 after winning a battle as the last Echo standing | Constable Snooze (12.6) |
| Gobblurt → Boomgobble → Hornblare | Lv 18; level up in Gigglesburg at dawn | Whistling Milkman (TOO-E21); Napping Nightcap helps (TOO-S12) |
| Zapcocoon → Kaboomoth → Modulamoth | Lv 22; level up holding a Space Modulator | Assistant Sprocket / Wackoff (TOO-S16) |
| Wispjel → Huggenjel → Glowmedusa | Max Bond; Lv 40 in Spookington Manor | Sheetsworth (TOO-E21); Bond check PRO-E03 |
| Earpotto → Flapotamus → Skypotamus | Magic Feather; Lv 40 | Bandleader Bob / Ringmaster Ruffles (TOO-S13) |
| Stringecko → Fibbeko → Heartgecko | Lv 18; max Bond and never fled with it | Old Whittlewick (TOO-E07); Pine Heart Charm; Blooper Book counts flees |
| Fibbeko → Brayko → Muleko (split) | Lv 30 after 20 flees; next level-up | Barker Bix and Dawdle Fair (TOO-E07) |
| Snackbadge → Basketbadger → Parkpilfer | Lv 18; steal 15 held items with Snatch | Ranger Rosalind's Snatch tutor (TOO-E18); Blooper Book counts |
| Cavedillo → Pedalillo → Quarryking | Lv 16; Lv 34 in the evening in Dustdevil Canyon | Foreman Gravelda (12.6, TOO-E21) |
| Tiptoenet | No Ascension | Caught in TOO-S22 |
| Sourpine → Grumbquill → Snatchquill | Lv 20; Lv 38 during snowfall with low Bond | TOO-E08 (sour path); Jinglemoor snowfall |
| Grumbquill → Heartquill → Giftpine (split) | Level up during snowfall at max Bond; next level-up | TOO-E08 (kind path) |
| Glimmerkid → Fogbeacon → Sleighleader | Lv 20 while it's the lowest level in the party; level up in fog on Mistwood Lane | Tinsel Tilly (TOO-E21); TOO-S28 bonus |
| Lumpnewt → Moldamander | Level up holding a Storybook | Lobby Lucille (TOO-S14; Storybooks 1,200) |
| Capshrew → Sporeshrew → Elderspore | Lv 16; level up with two other Capshrew-line Echoes in the party | Elder Puffcap (12.6, TOO-E21); Capshrews come in groups at the Toadstool Ring |
| Draftgolin → Quorumgolin → Lawgolin | Lv 18; level up at Gigglesburg Town Hall at max Bond | Clerk Quillby and the Mayor (TOO-E09) |
| Quorumgolin → Vetogolin (split) | Level up at Gigglesburg Town Hall with low Bond | TOO-E09 |
| Hutchling → Acelop → Skyhutch | Lv 18 while it leads; KO 10 Gale-type Echoes | Ace Aviator Fern (12.6); Blooper Book counts |
| Napybara → Lasagnabara → Couchbara | Feed 5 Hot Lasagnas; level up on a Monday | Chef Ricotta Rosa (TOO-S12; Hot Lasagna 300); day shown on the Noticeboard (PRO-E04) |
| Sproutshell → Springsnoop → Helipincer | Lv 20; Fold-Out Shell | Assistant Sprocket (TOO-S17; restock 2,500/day) |
| Morphlet → 8 forms | Coral Paintbrush → Paintblob; WACKO Factory → Gearblob; Bijou + a sound move → Tuneblob; Bubbleton → Tideblob; Storybook → Readblob; Spookington Manor at night → Shadeblob; Lightbox Studios → Shineblob; Whistle Lane at dawn → Bloomblob | Mama Morphwell's Morphwell Map (TOO-E19); Coral Paintbrush (TOO-M04); Torch Song (TOO-S10) or Ka-Boom (TOO-S06); Storybook (TOO-S14) |
| Bravotter → Toddlotter → Adventotter | Lv 16; Lv 34 at max Bond | Game-Night Gwen and the Playpen Gang (TOO-E10) |
| Toddlotter → Teenotter (split) | Lv 34 holding a School Yearbook | Merch Marla, Lightbox Gift Shop, 3,000 (TOO-E10) |
| Ovalpuff → Stoopuffer | Finish 10 side quests (any realm) with it in the party | Grandpa Grouper (TOO-S25; the gift Ovalpuff starts at 3/10) |
| Goggalago → Labgalago → Megalago | Lv 20; Lv 42 at the WACKO Factory | Lab Kid Leopold (12.6) |
| Scarmander → Exilander → Tyrantander | Lv 18; Lv 40 with `ALIGN` ≤ -30 | Old Kettlebrew (TOO-E11); Cheer & Jeer Board (TOO-S24) |
| Exilander → Honormander → Dawnmander (split) | Lv 40 with `ALIGN` ≥ +30 and an older Blaze-type in the party; next level-up | Old Kettlebrew (TOO-E11); Lasagnabara (TOO-S12) is a Toonvale Blaze-type |
| Wishfin → Crownfin → Grantfin | Lv 20 with under 500 coins; Wand Star | Auntie Wishwell (TOO-S19) |
| Agentidna → Fedoridna | Level up holding a Spy Fedora | Mister Mop (TOO-S18; extras 2,000) |
| Zipperbot → Dutybot | Level up at night with low Bond | Toymaker Tobias (TOO-E21) |
| Hoarhoot → Crownhoot → Blizzarch → Hoarmonarch | Lv 18; Gem Crown; Lv 50 during a blizzard | Professor Hollyberry (TOO-S20, TOO-E16); Frostfeather Peak blizzards |
| Blizzarch → Scholowl (split) | Level up at Inkwell Spire at max Bond after `TOO_ERAZOR_HOME` | TOO-E16; Erazor (TOO-T2) |
| Deltray → Pyramanta → Dreamanta | Lv 25 while asleep; Lv 50 at midnight under a new moon | Wendell Oddpine (12.6, TOO-E21); moon phase on the Noticeboard (PRO-E04) |
| Quokkit → Keepyokka → Imaginokka | Lv 16; play 10 minigames with it in the party | Game-Night Gwen's punch card (TOO-E20) |
| Antlerret → Bramblerret → Elkerret | Lv 18 on Whistle Lane; Lv 40 at dawn | Lumberjill Jo (TOO-E21) |
| Browkit → Knitbeaver → Railbeaver | Lv 22; win a battle while it's under 10% HP | Inventor Ogden Crumpet (TOO-E21) |
| Swimwhim → Keepswim | Walk 10,000 steps with it leading | Beachcomber Bo (TOO-E21); Blooper Book counts |
| Tuskjerbo | No Ascension | Pinecone Glacier, Jinglemoor |
| Wingpop → Glidebeetle → Cosmobeetle | Lv 18; level up at the top of the Anvil Tower | Toymaker Tobias (12.6); Gertie opens the roof (TOO-S23) |
| Bogling → Layerboar → Swamphog → Bogwarden | Lv 16; level up while poisoned; max Bond | Old Bogsworth (TOO-E21) |
| Cubeshell → Sproutcube → Gardenhull | Level up holding a Tiny Sprout; Lv 45 at max Bond | Beep Bolton / Merch Marla (TOO-S21; one more Sprout every 7 days) |
| Gloomvark → Heistvark → Moonvark | Lv 20; Lv 42 with `ALIGN` ≤ -30 | TOO-E12; Cheer & Jeer Board (TOO-S24) |
| Heistvark → Papavark (split) | Level up at max Bond with three Stage I Echoes in the party | Nanny Button's three kits (TOO-E12) |
| Scaryak → Screamyak → Nightmarak | Lv 20; Lv 42 at night | Floor Boss Bellows (TOO-E13) |
| Screamyak → Gigglyak → Chortlyak (split) | Laugh Canister; next level-up | Bellows + the Laugh Track gramophone (TOO-E13); spare canisters 500 |
| Experibat → Rampabat → Wreckbat | Lv 18; Lv 36 with low Bond | Beachcomber Bo (TOO-E14) |
| Rampabat → Kinbat → Familibat (split) | Max Bond with six Echoes in the party; next level-up | Beachcomber Bo (TOO-E14) |
| Lampkit → Wishvixen → Cosmovix | Lv 20; Lv 45 after using Grant Wish 3 times | Auntie Wishwell's Grant Wish tutor (TOO-S19); Director Reel (TOO-E15) |
| Wishvixen → Freevix (split) | Freedom Wish | Director Reel's prize (TOO-E15; one per save file) |

### Pantheos (`05_PANTHEOS.md`, Expanded section)

**New evolution items**

| Item | What it does | Where to get it |
|---|---|---|
| **Winged Sandal** | Use on Wingtoe → Caducell | Courier Phaedra's Messenger Relay, PAN-S13 (another every Monday) |
| **Trident Shell** | Use on Surgallop → Hippotrid | Fisher Nerissa, PAN-S14 (afterwards she trades one for 5 Olive Sprigs, once a week) |
| **Pomegranate Seed** | Use on Blossmouse, then level it up in the Lethe Cistern → Pomgloom | Gardener Anthea, PAN-E08 (another each in-game month) |
| **Mirror Shield** | Use on Snakelock → Aegisaur | Shield-keeper Medon, PAN-E11 (Medon polishes another for 5,000 coins) |
| **Ambrosia Cup** | Use on Twelvemane on the Keystone Arch → Apotheon (never use it for Earthmane) | Games-master Leonidas, PAN-E12 (another for each weekly Laurel Games win) |
| **Amber Necklace** | Amberlynx holding it at Lv 44 → Folkvara (not used up) | Cat-keeper Ylva, PAN-S15 |
| **Reed Pen** | Use on Scribis inside the Hall of Scales → Moonscribe | Scribe Meri, PAN-S17 (sold by Meri afterwards, 1,000 coins) |
| **Eye Amulet** | Use on Eyehawk at dawn (05:00-06:59) → Wedjafal | Falconer Hori, PAN-S18 (sold by Hori afterwards, 3,000 coins) |
| **Golden Headband** | Staffape holding it at Lv 36 → Cloudsage (not used up) | Pilgrim Wen, PAN-E15 |
| **Elixir Peach** | Jadehare → Lunarch (Section 10); a peach eaten *without asking* in PAN-E15 sets up Havocape | PAN-S04; PAN-E15 ("ask" choice); after PAN-S04, Granny Chen gives one each full moon if you ask her |
| **Dragon Pearl** | Use on Rainwyrm → Seathrone | Falls-keeper Lian, PAN-S35 (another each time an Echo of yours becomes a Gatefin at the falls) |
| **Bottomless Ladle** | Use on Cauldrursa → Goodbruin | Cook Dermot, PAN-S33 (another at each 7-day Harvest Feast) |
| **Lava Pearl** | Use on Magmagoose → Calderose | Auntie Leilani, PAN-S28 (one more for each new Nenember shown to her, once a day) |

**New evolution rows** (plain level-ups left out, except split stages that set a level)

| Echo | Needs | Where / how |
|---|---|---|
| **Hearthling → Laurelflame** | **Offer an Olive Sprig at the Laurel Agora shrine in Delphos Rise** | Thea, PAN-E19; Laurel Agora shrine (Hearthling leading) |
| **Hearthling → Lotusflare** | **Offer Gold Leaf at the Sunreed Riverbank shrine** | Thea, PAN-E19; Sunreed Riverbank shrine |
| **Hearthling → Runeblaze** | **Offer a Bright Feather at the Skaldhall Gate shrine** | Thea, PAN-E19; Skaldhall Gate shrine |
| **Hearthling → Lanternwisp** | **Offer an Osmanthus Blossom at the Jade Moon Terraces shrine** | Thea, PAN-E19; Jade Moon Terraces shrine; hint from Wei, PAN-S36 |
| **Hearthling → Oakember** | **Offer Honeycomb at the Glenmorrow Stones shrine** | Thea, PAN-E19; Glenmorrow Stones shrine |
| **Hearthling → Plumeflare** | **Offer Honeycomb at the Featherstep Market shrine** | Thea, PAN-E19; Featherstep Market shrine |
| **Hearthling → Vigilflame** | **Level up at the Starwell at midnight** | Thea, PAN-E19; the Starwell Ledge (opens after `PAN_M04_DONE`) |
| **Hearthling → Concordflame** | **Max Bond, then level up at the Shrine of First Offerings in Concordia** | Thea, PAN-E19; Shrine of First Offerings; Bond check PRO-E03 (`01`); Date Cakes, PAN-S20 |
| **Wingtoe → Caducell** | **Use a Winged Sandal** | Winged Sandal, Messenger Relay, PAN-S13 |
| **Caducell → Heraldon** | **Level 48 on any Span of the Sky Bridge** | Any Span or the Keystone; Bridgewarden Hector, PAN-E20 |
| **Surgallop → Hippotrid** | **Use a Trident Shell** | Trident Shell, PAN-S14 |
| **Hippotrid → Quakemane** | **Level 52 while it rains** | Rain: Floodwatcher Nakht (PAN-S19) or Rain-Keeper Atl (PAN-S34); natural rain |
| **Gatehound → Kerberax** | **Level 40 inside the Lethe Cistern** | The Lethe Cistern, open after PAN-M07 (17.2); Lampkeeper Ismene |
| **Blossmouse → Springreign** | **Level 34 in the daytime at the Olive Terraces** | Olive Terraces by day; Anthea, PAN-E08 |
| **Springreign → Evergrain** | **Max Bond + Level 52** | Bond check PRO-E03 (`01`); Harper's Woolen Cap and Date Cakes help (PAN-E16, PAN-S20) |
| **Blossmouse → Pomgloom** | **Use a Pomegranate Seed, then level up inside the Lethe Cistern (it chooses the underworld)** | Pomegranate Seed from Anthea, PAN-E08; Lethe Cistern (after `PAN_M06_DONE`) |
| **Pomgloom → Underqueen** | **Level up (see note)** | **Proposed Lv 52** (roster says "Level up"); PAN-E08 |
| **Sunquill → Augurine** | **Level 34 in the daytime** | Daytime; Delphine, PAN-E09 |
| **Sunquill → Gossicrow** | **Level 34 at night after losing a battle (it brings bad news and its feathers darken)** | Night, after a lost battle (Delphine's optional night battle), PAN-E09 |
| **Gossicrow → Blackaugur** | **Level up (see note)** | **Proposed Lv 48** (roster says "Level up"); PAN-E09 |
| **Bellowmander → Olympyre** | **Level 34 on the Keystone Arch** | Keystone Arch; Kostas, PAN-E10 |
| **Bellowmander → Castforge** | **Lose a battle on the Keystone Arch, then level up at the Rune Forge (it is cast down and builds anew)** | Ingrid's optional Keystone battle, then the Rune Forge, PAN-E10 |
| **Castforge → Volcanvil** | **Level up (see note)** | **Proposed Lv 48** (roster says "Level up"); PAN-E10 |
| **Snakelock → Aegisaur** | **Use a Mirror Shield** | Mirror Shield, PAN-E11 |
| **Aegisaur → Wardgorga** | **Level 50 at the Oracle's Spring** | Oracle's Spring, Delphos Rise; Medon, PAN-E11 |
| **Snakelock → Petrisk** | **Level 38 at night inside the Lethe Cistern (the curse takes hold)** | Lethe Cistern at night; Medon, PAN-E11 |
| **Petrisk → Stonestare** | **Level up (see note)** | **Proposed Lv 50** (roster says "Level up"); PAN-E11 |
| **Cloudcolt → Springwing** | **Level 22 at the Oracle's Spring** | Oracle's Spring; hint from Augur Cassia (17.10) and Delphine (17.16 tips) |
| **Springwing → Starsteed** | **Max Bond, then level up at night** | Bond check PRO-E03 (`01`); any night |
| **Laborlion → Twelvemane** | **Win 12 battles in a row (its twelve labors)** | Labor Cord, PAN-S12; Ten Lions Gauntlet also counts, PAN-E14 |
| **Twelvemane → Apotheon** | **Use an Ambrosia Cup on the Keystone Arch** | Ambrosia Cup from Leonidas, PAN-E12 |
| **Twelvemane → Earthmane** | **Level 55 at max Bond without ever using an Ambrosia Cup (it chooses to stay mortal with you)** | Never use the Ambrosia Cup; Bond check PRO-E03 (`01`); Leonidas, PAN-E12 |
| Doormarm | Single stage (no evolution) | Twofold Arch shrine, PAN-S38 |
| **Shiftsalm → Giftrick** | **Max Bond + Level 36** | Bond check PRO-E03 (`01`); Ulf, PAN-E13 (returning the comb gives +1 heart) |
| **Shiftsalm → Chaosalm** | **Level 36 at night after using 30 status moves (its chaotic side wins)** | Mischief Notches, PAN-E13 (letting the prank go adds 5) |
| **Chaosalm → Ruinfin** | **Level up (see note)** | **Proposed Lv 50** (roster says "Level up"); PAN-E13 |
| **Amberlynx → Folkvara** | **Level 44 while holding an Amber Necklace** | Amber Necklace, PAN-S15 |
| **Watchram → Prismhorn** | **Level 33 on the Span of Runes** | Span of Runes; Hector, PAN-E20 |
| **Prismhorn → Dawnwarden** | **Win 30 battles on the Sky Bridge** | Span Tally from Hector, PAN-E20 |
| **Tidecoil → Brinewyrm** | **Level 38 while it rains** | Rain: Nakht (PAN-S19), Atl (PAN-S34), or natural rain |
| **Brinewyrm → Abyssring** | **Level 52 at night** | Any night |
| **Eightrot → Runestrider** | **Walk 10,000 steps with it leading** | Steps; Hector, PAN-E20 |
| **Runestrider → Yggstride** | **Level 46 on the Span of Runes** | Span of Runes; Hector, PAN-E20 |
| **Sistrapaw → Gildpurr** | **Max Bond, then level up in Sunreed** | Bond check PRO-E03 (`01`); Nofret, PAN-E14 |
| **Sistrapaw → Ragemane** | **Level 34 at noon after winning 10 battles in a row (its fierce face awakens)** | Ten Lions Gauntlet at noon, Nofret, PAN-E14; Labor Cord, PAN-S12 |
| **Ragemane → Sunfury** | **Level up (see note)** | **Proposed Lv 48** (roster says "Level up"); PAN-E14 |
| **Scribis → Moonscribe** | **Use a Reed Pen in the Hall of Scales** | Reed Pen, PAN-S17 (Meri sells more) |
| **Eyehawk → Wedjafal** | **Use an Eye Amulet at dawn** | Eye Amulet, PAN-S18 (Hori sells more); Dawn Bell, PAN-S08 |
| **Riverjaw → Floodlord** | **Level 44 on the Sunreed riverbank while it rains** | Nakht's Rain Gong, PAN-S19 |
| **Snugpo → Guardpota** | **Max Bond** | Auntie Tiaa, PAN-S20; Date Cakes; Bond check PRO-E03 (`01`) |
| **Pathtusk → Vighnaward** | **Offer Honeycomb at the Hall of Many Voices, then level up** | Voices Shrine opened in PAN-S21 (Pathtusk leading) |
| **Skyleaper → Mountbearer** | **Max Bond + Level 40** | Kamala, PAN-S22 (gift starts at 3 hearts); Bond check PRO-E03 (`01`) |
| **Sunpinion → Skymount** | **Level 50 at the Wind Temple** | The Wind Temple, Featherstep; hint from Priestess Itzel (17.16 tips) |
| **Staffape → Cloudsage** | **Level 36 while holding a Golden Headband** | Golden Headband, PAN-E15 |
| **Staffape → Havocape** | **Level 36 after eating an Elixir Peach from the Peach Orchard without asking (it makes havoc in heaven)** | The Peach Orchard scene, PAN-E15 ("Go on, then") |
| **Havocape → Uproarcus** | **Level up (see note)** | **Proposed Lv 50** (roster says "Level up"); PAN-E15 |
| **Wheelotl → Pyrolotus** | **Level 38 at the Jade Moon Terraces lotus pond** | Lotus Moon Pond (17.2); Wei, PAN-S36 |
| **Leapkoi → Gatefin** | **Level 32 at a waterfall on the Span of Lanterns** | Dragon Gate Falls (17.2); Lian, PAN-S35 |
| **Gatefin → Rainwyrm** | **Level 44 while it rains** | Rain: Nakht (PAN-S19), Atl (PAN-S34), or natural rain |
| **Rainwyrm → Seathrone** | **Use a Dragon Pearl** | Dragon Pearl, PAN-S35 |
| **Pebbleshell → Pillartort** | **Level 40 after you give it all five kinds of Offering** | Give from the Offering Pouch; Offering Ledger, PAN-S25; hint from Granny Chen (17.16 tips) |
| **Ricegard → Harvestvix** | **Level 40 after making 9 Offerings with it in your party** | Offering Ledger, PAN-S25; any shrine counts |
| **Breamlet → Luckbream** | **Catch 30 Echoes with it in your party** | Lucky Tally Float, Uncle Tsune, PAN-S26 |
| **Wellewe → Brightfleece** | **Level 36 at dawn in Glenmorrow** | Glenmorrow at dawn; Dawn Bell, PAN-S08; Brigid (17.16 tips) |
| **Fordcrow → Trimorrow** | **Level 40 at night at the Standing Stones** | Standing Stones at night; Oak-Keeper Rowan (17.16 tips) |
| **Songswan → Mistswan** | **Level 36 in a blizzard** | Sigrun's blizzard, PAN-E04; Aoife, PAN-E16 |
| **Songswan → Lirsong** | **Level 36 after hearing the Harper's Dawn Song at the Harper's Cottage (the curse breaks)** | Aoife plays it after PAN-S08, PAN-E16 |
| **Cauldrursa → Goodbruin** | **Use a Bottomless Ladle** | Bottomless Ladle, PAN-S33 |
| **Obsicub → Smokejag** | **Level 18 at night** | Any night; Night-runner Yaotl (17.16 tips) |
| **Smokejag → Obsidjag** | **Level 42 at the Sun Pyramid at midnight** | Sun Pyramid, Featherstep, 00:00-00:59; Yaotl (17.16 tips) |
| **Vesperpup → Starguide** | **Level 34 at dusk** | Dusk (17:00-19:59); Yaotl (17.16 tips) |
| **Stormtoad → Jadedeluge** | **Level 38 during a thunderstorm in Featherstep** | Atl's storm jar (Bright Feather), PAN-S34 |
| **Courtroll → Sunarmadil** | **Level 38 at the Ballcourt in the daytime** | The Ballcourt by day; Yaretzi, PAN-E17 |
| **Courtroll → Moonarmadil** | **Level 38 at the Ballcourt at night** | The Ballcourt at night; Yaretzi, PAN-E17 |
| **Tidemana → Deepmatron** | **Max Bond, then level up on the River of Stars** | Surf the River of Stars (Scarab Seal); Yetunde, PAN-S24 |
| **Trailhound → Pathforger** | **Walk 12,000 steps with it leading** | Steps; Kunle, PAN-S23 |
| **Mellotter → Brassotter** | **Offer Honeycomb at the Sunreed Riverbank shrine** | Mellotter leading; Yetunde, PAN-S24 |
| **Brassotter → Goldstream** | **Max Bond** | Bond check PRO-E03 (`01`); Date Cakes, PAN-S20 |
| **Sunsnarer → Islandhook** | **Level 44 at dawn** | Dawn (05:00-06:59); Dawn Bell, PAN-S08; Kaimana, PAN-S27 |
| **Magmagoose → Calderose** | **Use a Lava Pearl** | Lava Pearl, PAN-S28 |
| **Lapislion → Queenstar** | **Level 42 in the daytime** | Daytime; Belit, PAN-E18 |
| **Lapislion → Underlion** | **Level 42 after descending into the Starwell (it leaves its seven jewels at seven gates)** | The Seven Gates, PAN-E18 (needs `PAN_SHARD`, PAN-S37) |
| **Underlion → Netherqueen** | **Level up (see note)** | **Proposed Lv 52** (roster says "Level up"); PAN-E18 |
| Primordrake | Single stage (no evolution) | The Saltdeep, PAN-M14 |
| Cuneibull | Single stage (no evolution) | The Lapis Ziggurat, PAN-S37 |
| **Mortarhen → Witchroost** | **Level 42 at midnight at the Standing Stones** | Standing Stones, Glenmorrow, 00:00-00:59; Bogdan, PAN-S30 |
| **Plumeblaze → Zharplume** | **Offer a Bright Feather at night** | Any shrine at night (Plumeblaze leading); Zoya (17.16 tips) |
| **Terrapaca → Earthfleece** | **Offer Gold Leaf at the Keystone Arch shrine, then level up** | Keystone Arch shrine (Terrapaca leading); Rosa, PAN-S31 |
| **Riddlespin → Skeinsage** | **Level 40 after hearing every tale on the Storyteller's Steps** | Tale Tally, PAN-S32 |

### Respawn Reach (`06_RESPAWN_REACH.md`, Expanded section)

**New evolution items**

| Item | What it does | Where to get it |
|---|---|---|
| **Barrel Staves** + **Stave Bundle** | Girderwomb holds 25+ and wins 10 in Blockton → Kegtyrant | Rivetta (bundle + 10 staves), RES-E08; smash Girder Yard barrels (1 each) (Repeat: Barrels roll forever) |
| **Guardian Feathers** (3) | Twistquoll at Lv 38 holding all 3 → Vortexquoll | Featherface's feather crates in Crate Canyon, RES-E09 (Repeat: Kept (not used up)) |
| **Dual Fighter chip** | Swoopfly at Lv 40 holding it → Captivore | Twin Wings cabinet, Bonus Basement, RES-E10 (Repeat: Clear the cabinet again for another) |
| **Warp Button** | Use on Wedgecuttle → Hyperspacid | Vector Void cabinet, RES-E10 (Repeat: 1 a week) |
| **Chain Mode** | Stack Attack mode; a 5-chain evolves Chainslug → Combudi | Combo Kid Cleo, RES-E11 (Repeat: Always on) |
| **Berry Bucket** + **Pixel Berries** | Feed 30 to Moachick → Ridermoa | Rosa, RES-E13; berries from Farmer Bales (RES-E07) and every RES Ink Shop (Repeat: Shops) |
| **Dance Pad** | Steplet holding it, 10 wins → Arrowhare | Dance Queen Dee, RES-E15 (Repeat: Dee gives a spare if lost) |
| **Copy Chip** | Use on Weaponeon (Lv 50+) → Arsenacham | Dr. Rivet, RES-E16 part 2 (Repeat: Dr. Rivet builds another each week) |
| **Knight Crest, Arcane Scroll, Shade Cloak, Mend Charm, Longbow Token, Lute Pick, Monk Wraps, Summon Gem** | Use on Blankit → Valorkit, Spellkit, Sneakit, Healkit, Archkit, Bardkit, Fistkit, Callkit | Guildmistress Ivy's Class Hall trials, RES-E17 (one free) (Repeat: Trial once a day, or 3 Raid Tokens) |
| **Sticky Ball** | Clumpbeet holds it; 500 pickups → Cosmobeet (Lv 30+) | Duchess Comet, RES-E19 (Repeat: Key held item) |
| **Royal Rainbow** | Use on Cosmobeet (Lv 50+) → Starbeet | Duchess Comet's rolling minigame, RES-E19 (Repeat: 1 a week) |
| **Mirror Shard** | Dashpika at Lv 36 at night holding it → Mirrorpika | Climber Juniper, "power" ending, RES-E20 (Repeat: Replay the climb) |
| **Devil's Contract** | Use on Fingershot → Hellhench | Duke Dealer, Lucky Dice Parlor, RES-E21 (Repeat: Always on his desk, free) |
| **Pale Charm** | Vesselskate at Lv 48 holding it → Sealstrider | The Underdeep's three statues, RES-E22 (Repeat: Kept) |
| **Heat Coil** | Use on Plasmermit (Lv 52+) → Huntermit | Crystal Caverns vent, the Underdeep, RES-E22 (Repeat: 1 a week) |
| **Void Shard** | Morphermit at Lv 36 holding it in the Glitch Fields → Phazermit | A missing tile in the Glitch Fields, RES-E22 (Repeat: Re-forms weekly) |
| **Ember of Kindling** | Use on Emberboar → Flamelord | Firekeeper Embry, "link" choice, RES-E23 (Repeat: Return weekly, choose again) |
| **Dark Sigil** | Use on Emberboar at night → Darkboar | Firekeeper Embry, "dark" choice, RES-E23 (Repeat: Return weekly, choose again) |
| **Cursed Runeblade** | Use on Crusalion → Lichlion | Frostfang Ridge, RES-E24 (Repeat: Re-forms in the ice) |
| **Harvest Vial** | Use on Diveatee → Plasmatee | Mr. Glimmerby, RES-E25; Pier stall 3,000 coins (Repeat: Shop) |
| **Free Dock** | Release Respawn Reach Echoes (7 → Guardatee) | Diver Marlow, RES-E25 (Repeat: Always open) |
| **Sabotage Chip** | Crewpole at Lv 24 at night holding it → Sustoad | Orbit Deck vents, RES-E26 (Repeat: Kiko keeps a spare) |
| **Clone Gene** | Sneaktortle traded holding it → Twintortle | Dr. Helix, RES-E29 (Repeat: 1 a week) |
| **Puff Star** | Use on Swallowpuff (Lv 36+) → Copypuffer | Starkeeper Twinkle, RES-S12 (Repeat: Every full moon) |
| **Inn phone** + **Cookie Tin** | Call Mama Marigold (Battypossum Lv 40+ → Rockinpossum) or Grandpa Wren (Bond) | Save Point Inn lobby; Mama Marigold, RES-S13 (Repeat: Any time) |
| **Holy Flask** | Chainmongo levels up in Checkpoint Keep at night holding it → Nightbane | Sister Candela, RES-S19 (Repeat: Refills nightly) |
| **Sun Brush** | Use on Brushkit (Lv 44+) → Solarbrush | Painter Sumi, RES-S20 (Repeat: Sumi carves one a week) |
| **Hero Medal** | Use on Bladenewt in the Lag Temple → Valornewt | Chronicler Tock, RES-S21 (Repeat: Tock keeps a copy) |
| **Hellforge Shard** | Shredstoat at Lv 45 holding it → Rampstoat | Forge Warden Ignis, RES-S25 (Repeat: Every Monday) |
| **Virus Vial** | Use on Tyrhino (Lv 55+) → Mutarhino | Static Manor lab, RES-S26 (Repeat: Every full moon) |
| **Shield Core** | Ringram with 50 wins levels up holding it → Legionram | Quartermaster Hex, RES-S28 (Repeat: Hex keeps a spare) |

**New evolution rows** (plain level-ups left out, except split stages that set a level)

| Echo | Needs | Where / how |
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

### Hollowmere (`07_HOLLOWMERE.md`, Expanded section)

**New evolution items**

| Item | What it does | Where to get it |
|---|---|---|
| **Fresh Cucumber** | Held: a Sumoshell that levels up at Gloomwater Bog becomes Brookbeak | 3 from Granny Suzu, **HOL-E05**; then her stall in Mizuhashi (300 coins) |
| **Bow** (move) and **Bow Count** | Brookbeak → Torrentkap at Lv 48 after 30 uses of Bow | Oyakata Gen, Mizuhashi, **HOL-E05**; backup tutor at the Bindery (PRO-E01) |
| **Shifting Leaf** | Use on Fibnuki → Drumbelly | Hachi, **HOL-S15**; then his kettle shop (2,000 coins) |
| **Sealskin Coat** | Use on Skinseal at the Morrowby Lighthouse → Hearthseal | Granny Morag's peg, Sealsong Sea Caves, **HOL-E06** (can be taken any time after) |
| **Word Scroll** | Use on Kilnguard → Runebrow | Archivist Novák, **HOL-S16**; then the Old Gate Archive (2,500 coins) |
| **Silver Bridle** | Use on Lochmare → Bridlemere | Angus Bain, **HOL-E07**; a second hangs on his nail afterward |
| **Found Locket** | Use on Rivermourn (after the ducklings are home) → Dawnveil | Abuela Rosa's ducklings, Gloomwater Bog, **HOL-E08**; another glints in her pond reeds after the first is used |
| **Moonsilver Collar** | Held: Moonruff at Lv 38 on a new-moon night → Hearthwolf | Tante Celestine, Loupe Landing, **HOL-E09**; spares 4,000 coins (each blank must hang under a full moon) |
| **Collar Blank** | Becomes a Moonsilver Collar: hang under a full moon, bring back on a new moon | Tante Celestine, **HOL-E09** |
| **Cave Diamond** | Use on Gemcoil → Cavetusk | The Cavetusk's gift, **HOL-S18**; a spare glints in Gemback Cavern afterward |
| **Silver Nugget** | A Glintchick that eats one, then levels up in Ember Crater, becomes Silverlure | 3 from Clem, **HOL-S17** (1 if greedy); the panning creek gives 1 a day |
| **Hand Mirror** | Held: Gazecoil levels up → Petrifowl | Countess Vesper, **HOL-S19**; Greaves gives another if asked ("The Countess has many. All tarnished.") |
| **Calm Draught** | Use on Phialbrock → Serenbrock | Dr. Lyle, **HOL-E13**; then her apothecary and Bram's Ink Shop (2,000 coins) |
| **Wild Draught** | Use on Phialbrock **at midnight** → Fogbrute | Dr. Lyle, **HOL-E13**; then her apothecary and Bram's Ink Shop (2,000 coins) |
| **Red Banner** | Held: Bannerhorn at Lv 42 on a new-moon night → Crackleox | Auntie May, **HOL-S20**; then the Lantern Market (1,500 coins) |
| **Bowl of Cream** | Leave at the Snug Bear Inn hearth with a max-Bond Crumbkin → Tidybrow | Innkeeper Bea, **HOL-E12**; then her counter (200 coins) |
| **"Share a meal"** (Barrow's Stew) | Campfire action: a max-Bond Hungerhorn (Lv 36+) that levels up after it → Hearthstag | Barrow's Rest, at night, after **HOL-E04** |
| **"Listen to the lullaby"** | Campfire action: a max-Bond Shellsnap (Lv 44+) that levels up after it → Ribbonrask | Barrow's Rest, at night, after **HOL-E14** |
| **The seven campfire stories** | Kindlekin changes form when it hears one | Barrow's Rest Storytellers' Circle, **HOL-E15** (the Mystery Taleshard story after `HOL_M06_DONE`) |
| **Fog Horn** (already in the game) | Calls fog: Coilhump → Lakewinder at Lv 46; Kelpfoal → Lochmare at Lv 24 | Fergus, **HOL-S04** |
| **Roll Out** (move) | Tsuchibun → Rollsnake: use Roll Out down the marked Frostpeak trail | Lise Abegg, **HOL-S12**; backup at the Bindery |
| **Surf** (move) and **Surf Tally** | Damneck → Basinsaur at Lv 46 after 50 uses of Surf | Esperance, the Steamwood, **HOL-S28**; backup at the Bindery |

**New evolution rows** (plain level-ups left out, except split stages that set a level)

| Echo | Needs | Where / how |
|---|---|---|
| Hungerhorn → Famishade | Lv 36 in a blizzard on Frostpeak | Alpenhorn, **HOL-S12**; **HOL-E04** |
| Hungerhorn → Hearthstag | Lv 36 at max Bond after "Share a meal" at Barrow's Rest | **HOL-E04** |
| Hearthstag → Kindlehorn | Lv 54 | Normal level-up (split rule) |
| Sumoshell → Brookbeak | Level up at Gloomwater Bog holding a Fresh Cucumber | **HOL-E05** |
| Brookbeak → Torrentkap | Lv 48 after using Bow 30 times | Bow tutor and Bow Count, **HOL-E05** |
| Fibnuki → Drumbelly | Shifting Leaf | **HOL-S15** |
| Drumbelly → Grandnuki | Lv 50 under a full moon | Almanac, **HOL-S10**; Hachi's tip, **HOL-S15** |
| Reedbellow → Boomwallow | Level up in Gloomwater Bog at night | Kirra's tip, **HOL-S26** |
| Damneck → Basinsaur | Lv 46 after using Surf 50 times | Surf tutor and Surf Tally, **HOL-S28** |
| Skinseal → Tidemantle | Lv 38 on the Morrowby shore under a full moon | **HOL-E06**; Almanac, **HOL-S10** |
| Skinseal → Hearthseal | Sealskin Coat at the Morrowby Lighthouse | **HOL-E06** |
| Hearthseal → Harborkeep | Lv 55 | Normal level-up (split rule) |
| Wailette → Keenwisp | Lv 22 at night | Nuala, **HOL-E10** |
| Keenwisp → Dirgeveil | Lv 40 in Gravenhollow at night (Keening Moor counts) | **HOL-E10** |
| Keenwisp → Wardkeen | Lv 40 at max Bond (checked first) | **HOL-E10**; Bond check PRO-E03 |
| Kilnguard → Runebrow | Word Scroll | **HOL-S16** |
| Clayward → Templem | Lv 58 at max Bond | Novák, **HOL-S16** and HOL-N |
| Heraldrake → Bannerwyrm | Lv 56 at Castle Nocturne | Petra's tip, **HOL-S19** |
| Kelpfoal → Lochmare | Lv 24 in fog | Fog Horn, **HOL-S04**; **HOL-E07** |
| Lochmare → Mistcharger | Lv 44 at Loch Morrow at night | **HOL-E07** |
| Lochmare → Bridlemere | Silver Bridle | **HOL-E07** |
| Bridlemere → Brookcourser | Lv 58 | Normal level-up (split rule) |
| Antlerhop → Jackhorn | Level up at dusk in Whispering Pines | Cowboy Dusty (HOL-N, 13.9) |
| Stormbeak → Skyclap | Level up in a thunderstorm in Gravenhollow | Ignatius (13.9); Galvani's barometer (HOL-C4) |
| Coilhump → Lakewinder | Lv 46 in the fog called by the Fog Horn | **HOL-S04**; Gizzard's tip, **HOL-S13** |
| Strollet → Nightstrider | Lv 30 at night on Lamplight Lane | **HOL-S24** |
| Tearlet → Rivermourn | Lv 24 near water at night | **HOL-E08** |
| Rivermourn → Wailwillow | Lv 42 at night in the rain | Frog Whistle, **HOL-S11**; **HOL-E08** |
| Rivermourn → Dawnveil | Found Locket after the lost ducklings are home | **HOL-E08** |
| Lupling → Moonruff | Lv 20 at night | **HOL-E09** |
| Moonruff → Garoulf | Lv 38 under a full moon | **HOL-E09**; Almanac, **HOL-S10** |
| Moonruff → Hearthwolf | Lv 38 under a new moon holding a Moonsilver Collar | **HOL-E09** |
| Hearthwolf → Lanternwolf | Lv 55 | Normal level-up (split rule) |
| Bogglim → Marshflick | Lv 18 in fog | Nell's tip (13.9) |
| Marshflick → Lurelight | Lv 34 in Gloomwater Bog at night | Nell's tip (13.9) |
| Cadepup → Paleguard | Lv 30 during the day | **HOL-E11** |
| Cadepup → Duskcadejo | Lv 30 at night | **HOL-E11** |
| Duskcadejo → Gloamhound | Lv 52 | Normal level-up (split rule) |
| Hoodhiss → Spadecowl | Level up in Ember Crater at night | Oswald's tip, **HOL-S24** |
| Dunesquirm → Gobicoil | Lv 44 in Ember Crater | Bataar's tip (13.9) |
| Shipgrip → Deepcoil | Level up in Old Morrow | Astrid's tip (13.9) |
| Spikegrin → Timberhorn | Lv 42 in Whispering Pines | Gus's tip, **HOL-S25** |
| Hexbeak → Gasterwing | Lv 40 at Thirteen Pines | **HOL-S22** |
| Hollerpaw → Ridgeprowl | Lv 40 at night in Whispering Pines | Granny Mae (13.9) |
| Scapeling → Mirescale | Lv 22 in the rain | Frog Whistle, **HOL-S11**; Captain Duke (13.9) |
| Sparkcroak → Riverwand | Level up in a thunderstorm while Surfing | Nell's tip, **HOL-S11**; storms at Loch Morrow's north end (13.4) |
| Gemcoil → Cavetusk | Cave Diamond | **HOL-S18** |
| Tsuchibun → Rollsnake | Roll Out down the Frostpeak trail | **HOL-S12** |
| Bellymaw → Jungloth | Lv 46 in the rain | The Steamwood's afternoon rain; Luiza, **HOL-S28** |
| Glintchick → Silverlure | Level up in Ember Crater after eating a Silver Nugget | **HOL-S17** |
| Quillfur → Shagdrake | Lv 40 near water at night | Angler Margot (13.9) |
| Shellsnap → Rampashell | Lv 44 in Ember Crater | **HOL-E14** |
| Shellsnap → Ribbonrask | Lv 44 at max Bond after the lullaby at Barrow's Rest | **HOL-E14** |
| Ribbonrask → Songshell | Lv 60 | Normal level-up (split rule) |
| Gazecoil → Petrifowl | Level up holding a Hand Mirror | **HOL-S19** |
| Spoutling → Gutterwing | Lv 20 in the rain | Petra's tip, **HOL-S19**; Frog Whistle, **HOL-S11** |
| Gutterwing → Cornicegard | Level up at Castle Nocturne at night | Petra's tip, **HOL-S19** |
| Mossnose → Tollhulk | Lv 24 under the Silver Bridge | **HOL-S23** |
| Tollhulk → Dawnrock | Lv 50 at dawn | **HOL-S23** |
| Crumbkin → Tidybrow | Max Bond, then a Bowl of Cream at the Snug Bear Inn | **HOL-E12** |
| Crumbkin → Bogglart | Lv 25 with low Bond (it was teased) | **HOL-E12** (Pip) |
| Bogglart → Rattleshade | Lv 40 | Normal level-up (split rule) |
| Broomgrind → Yagavault | Level up in Whispering Pines on a moonless (new-moon) night | Babushka Zoya (13.9); Almanac, **HOL-S10** |
| Phialbrock → Serenbrock | Calm Draught | **HOL-E13** |
| Phialbrock → Fogbrute | Wild Draught at midnight | **HOL-E13** |
| Fogbrute → Gaslurk | Lv 40 | Normal level-up (split rule) |
| Moorgrumble → Fenhulk | Lv 46 in Gloomwater Bog at night | Marge's tip, **HOL-S27** |
| Burblet → Whifflewyrm | Level up in Whispering Pines at dusk | Barnaby (13.9) |
| Tiltkid → Lopsidram | Lv 28 on Frostpeak (the Crooked Pass counts) | **HOL-S12** |
| Sobling → Weepwart | Lv 22 in the rain | Ellery (13.9); Frog Whistle, **HOL-S11** |
| Weepwart → Puddlemourn | Max Bond (it stops hiding) | Ellery (13.9); Bond check PRO-E03 |
| Gumdropper → Canopounce | Lv 42 in Whispering Pines | Kirra's tip, **HOL-S26** |
| Fizzgrem → Wrenchgrem | Lv 24 at the Castle Lab | **HOL-S21** |
| Floeling → Palefloe | Lv 26 in snow | Annika (13.9); Floe Point |
| Palefloe → Rimewalker | Lv 48 at night | Annika (13.9) |
| Bannerhorn → Crackleox | Lv 42 holding a Red Banner during a new moon | **HOL-S20**; Almanac, **HOL-S10** |
| Mistbald → Loomhead | Lv 30 at Loch Morrow at night | Astrid (13.9) |
| Kindlekin → Hushfoot / Mistneck / Lampwing / Emberhoof / Sparkstitch / Quillhop / Foglore | Hear that story at the Barrow's Rest campfire (Foglore: the Mystery Taleshard story, after HOL-M06) | **HOL-E15** |
| Doverling, Lurktrunk | Single stage | Doverling: **HOL-S24**. Lurktrunk: Back Snap, **HOL-S25** |

### Midnight Marquee (`08_MIDNIGHT_MARQUEE.md`, Expanded section)

**New evolution items**

| Item | What it does | Where to get it |
|---|---|---|
| **Silent Reel** | Staircreep → Nocturat (use at midnight); Somnamble → Zigzaggard | Barnaby Somnus (MAR-S10), Ada Flicker (MAR-S11); then Ada's shop, 3,000 coins |
| **Ancient Scroll** | Tombpaw → Sarcophex (use in a dark place) | Dr. Dustbury, Tomb Stage (MAR-S13) |
| **Calm Tonic** | Tonicub → Dapperret | Dr. Fennimore (MAR-S14, free if chosen); then his lab, 2,500 coins |
| **Wild Tonic** | Tonicub → Snarlret | Dr. Fennimore (MAR-S14, free if chosen); then his lab, 2,500 coins |
| **Classic Reel** | Telepod → Swapwing | Buck Starling (MAR-S19, free if chosen); then the snack bar, 4,000 coins |
| **Remake Reel** | Telepod → Slowmorph | Buck Starling (MAR-S19, free if chosen); then the snack bar, 4,000 coins |
| **Giant Pearl** | Towermouse levels up holding it → Colossmouse | Professor Crater (MAR-S20); 1 more every Monday |
| **Ghost Glasses** | Peeperier → Spectacler. Also lets you see the Hilltop's 12 ghosts | Dr. Peep (MAR-E16); then 3,000 coins |
| **Snowbound Room Key** | Hedgemaze levels up holding it → Typewrath. Opens Room 12-B (free rest) | Hedge maze, Snowdrift Grand Hotel (MAR-S23) |
| **Candy Heart** | Shaftmask levels up holding it on Feb 14 → Valentunnel. Can be fed as a treat | Hap Hollister (MAR-S32, 3, plus 3 free every Feb 14); Concessions in February, 300 coins |
| **Midnight Snack** | Glidget levels up after midnight holding it → Mischglide | Mrs. Thimble (MAR-S30); Concessions after midnight, 800 coins |
| **Roll of Red Tape** | Dialupwing Lv 44+ holding it → Tapesealed | Juno Kessler (MAR-S31); then 2,000 coins |
| **Moon Charm** | Blizzarine → Yukimantle (use at midnight) | Grandmother Setsu (MAR-S24); 1 more each full moon |
| **Pop-Up Book** | Popagloom → Foldwhisper (use at night) | Mrs. Fold (MAR-S33); 2 spares, 1 per week |
| **Slasher / Creature / Ghost / Witch / Vampire / Space / Comedy / Footage Reel** | Stubbit → Stubslash / Stubscale / Stubwhisp / Stubhex / Stubfang / Stubstar / Stubgiggle / Stubstatic | The eight aisles of Vault Video (MAR-E15); spares from Desmond, 3,000 coins |

**New evolution rows** (plain level-ups left out, except split stages that set a level)

| Echo | Needs | Where / how |
|---|---|---|
| Gauntmole → Staircreep | Lv 30 at night | Ada Flicker (MAR-S11) |
| Staircreep → Nocturat | **Silent Reel** at midnight | MAR-S10, MAR-S11; Ada's shop |
| Capelagic → Countacle | Lv 30 after a coffin rest | Nurse Velvet's Coffin Bed (MAR-E06); Countess Tidewater (14.9) |
| Countacle → Duskcastle | Lv 42 at midnight | Calendar (MAR-E06) |
| Duskcastle → Bloodmoorn | Level up on a blood moon | Calendar (MAR-E06) |
| Tombpaw → Sarcophex | **Ancient Scroll** in a dark place | MAR-S13 |
| Unseenewt → Vanishire | Level up with evasion raised in a dark place | Vanishing Act tutor (MAR-E11) |
| Howlhide → Lunarage | Lv 36 under a full moon | MAR-S15; calendar (MAR-E06) |
| Howlhide → Dawnhowl (split) | Lv 36 at dawn with max Bond | MAR-S15; dawn (MAR-E06) |
| Lagoonhand → Murkregal | Level up in Thunderhead Bay with max Bond | MAR-S17 |
| Lagoonhand → Tankrage (split) | Trade | Aquarium Loan (MAR-S17); Barter Bea (PRO-E02) |
| Tankrage → Landgill | Its next level-up | MAR-S17 |
| Arianight → Crescendusk | Lv 40 knowing **Organ Dirge** | MAR-S16; Ophelia (MAR-E11) |
| Arianight → Encorelle (split) | Level up in the Lobby with max Bond after the duet | Duet (MAR-S16); Lobby (MAR-E06) |
| Tonicub → Dapperret | **Calm Tonic** | MAR-S14 |
| Dapperret → Physicorn | Lv 38 during the day | MAR-S14 |
| Tonicub → Snarlret (split) | **Wild Tonic** | MAR-S14 |
| Snarlret → Foggrime | Its next level-up | MAR-S14 |
| Napsloth → Somnamble | Level up while it is Asleep | Lullaby Tea (MAR-S34); Barnaby (MAR-S10) |
| Somnamble → Zigzaggard | **Silent Reel** | MAR-S10, MAR-S11 |
| Mudwarden | Single stage | One-time encounter (MAR-S12) |
| Formigant → Mandimesa | Lv 32 in a sandy place | The Mesa (MAR-E08) |
| Mandimesa → Queenucle | Lv 48 after 30 wins | Tally board (MAR-E08) |
| Oozeplop → Gelatonne | Level up after 20 treats | Treat tally (MAR-E12) |
| Telepod → Swapwing | **Classic Reel** | MAR-S19 |
| Telepod → Slowmorph (split) | **Remake Reel** | MAR-S19 |
| Slowmorph → Fusionfly | Its next level-up | MAR-S19 |
| Pearlmouse → Towermouse | Lv 28 at night under a clear sky | Professor Crater (MAR-S20); forecast (MAR-E06) |
| Towermouse → Colossmouse | Level up holding a **Giant Pearl** | MAR-S20 |
| Podling → Duplipod | Level up with another party member Asleep | Mrs. Pillowby, Lullaby Tea (MAR-S34) |
| Mesaweb → Canyonarach | Lv 44 in a sandy place at night | MAR-E08 |
| Tinglepede → Shivermaw | Level up after 20 Fear moves hit its side | Shiver Screening (MAR-E07) |
| Peeperier → Spectacler | **Ghost Glasses** | MAR-E16 |
| Spectacler → Dozenghast | Level up with 12 Spirit-types inscribed | MAR-E16; Haunt Bell (MAR-S06) |
| Tallowisp → Museumolt | Level up in the Lobby at midnight | Sir Lionel (14.9); Miss Matinee (MAR-E06) |
| Pantherin → Stalkitten | Level up with high Bond (4+ hearts) at night | Odile Noir (14.9); Nurse Velvet's Bond check (MAR-E06) |
| Stalkitten → Noirpanther | Lv 40 in a dark place | Odile Noir (14.9) |
| Flockrow → Gatherave | Lv 28 with 2 Gale types in the party | Miss Perch (14.9) |
| Murderwing → Skyflockor | Level up in a Thunderhead Bay thunderstorm | Miss Perch (14.9); forecast (MAR-E06) |
| Lambsight → Flockmind | Lv 25 with 2 Mind types in the party | Mr. Quinn (14.9) |
| Promswan → Tiaragale | Lv 36 in the Lobby on a blood moon night | MAR-S26; calendar (MAR-E06) |
| Promswan → Crowncygne (split) | Lv 36 with max Bond | MAR-S26 |
| Crowncygne → Promregent | Its next level-up | MAR-S26 |
| Twinhog → Hedgemaze | Lv 20 in snow | Bellhops (MAR-S23) |
| Hedgemaze → Typewrath | Level up holding the **Snowbound Room Key** | MAR-S23 |
| Typewrath → Overlodge | Lv 50 at the Arctic Outpost set | Hester Inkley (MAR-S23, 14.9) |
| Fogcrab → Mistclaw | Lv 24 in fog or rain | Abner Wick (MAR-S18) |
| Mistclaw → Wreckhaze | Level up at Thunderhead Bay at midnight | MAR-S18; Elspeth Marsh (14.9) |
| Spherollo → Undertaller | Lv 44 in a graveyard or dark place | Hilltop Graveyard; Ottoline Ash (14.9) |
| Fenderbug → Tailfinor | Lv 30 after 10 restores from 1 HP | Demolition Derby (MAR-E10) |
| Minemole → Shaftmask | Lv 22 in a cave | Old Mesa Mine (MAR-S32) |
| Shaftmask → Valentunnel | Level up holding a **Candy Heart** on Feb 14 | MAR-S32; calendar (MAR-E06) |
| Hivegleam → Swarmglass | Use **Mirror Call** 5 times in one battle | MAR-E11 |
| Glidget → Snugglider | Lv 30 with max Bond in the daytime, not in bright sunlight | Mrs. Thimble (MAR-S30) |
| Glidget → Mischglide (split) | Level up after midnight holding a **Midnight Snack** | MAR-S30 |
| Mischglide → Prankmaw | Its next level-up | MAR-S30 |
| Burrowl → Quakeworm | Lv 18 in a sandy place | Earlene Dunn (MAR-E08) |
| Rumblemaw → Dunebellow | Level up after 10 wins without moving first | Sand Weights (MAR-E08) |
| Puffsquish → Stompuff | Level up in a battle where it used **Happy Thought** | MAR-E11 |
| Bioscarab → Waitroomor | Use **Name Call** 3 times in a row | MAR-E11 |
| Feedleaf → Chompetal | Level up after 20 treats | MAR-E12 |
| Chompetal → Floracroon | Lv 50 knowing **Showstopper** | MAR-E11 |
| Tomatumble → Saucerush | Lv 25 with 2 other Tomatumble-line Echoes in the party | Rusty Furrow (14.9) |
| Croakchild → Stairsulk | Lv 26 in a house | Bernadette Pruitt (MAR-E13) |
| Stairsulk → Clingcurse | Lv 46 after visiting 10 Marquee houses | House Card (MAR-E13) |
| Screenmoth → Dialupwing | Level up at Static Video | Juno Kessler (MAR-S31) |
| Dialupwing → Tapesealed | Lv 44 holding a **Roll of Red Tape** | MAR-S31 |
| Snowvixen → Blizzarine | Lv 24 in snow | Grandmother Setsu (MAR-S24) |
| Blizzarine → Yukimantle | **Moon Charm** at midnight | MAR-S24 |
| Portrapuss | Single stage | One-time encounter (after MAR-S27) |
| Twigfawn → Stickstag | Lv 22 in a forest at night | Reggie Lens (MAR-E14) |
| Stickstag → Corneroot | Level up with the Lantern out after 3 nights | Lost Pines Tent (MAR-E14) |
| Nightlens → Tripodeer | Lv 20 at night | Gordon Haskell (14.9) |
| Tripodeer → Footagaunt | Level up at 3 AM | Gordon Haskell (14.9); calendar (MAR-E06) |
| Seelemur → Glimpsur | Lv 22 in a cold place | Mr. Lark (MAR-S27) |
| Glimpsur → Sightmentor | Lv 42 with max Bond | MAR-S27 |
| Glimpsur → Twistghast (split) | Level up after the Twist Ending event | MAR-S27 (`MAR_TWIST`) |
| Twistghast → Revealemur | Its next level-up | MAR-S27 |
| Pursuell → Stillstride | Walk 5,000 steps with it in the party | 14.9 |
| Endlesshell → Neverslow | Walk 20,000 steps with it in the party | 14.9 |
| Silencale → Quietfold | Level up after 10 wins without sound moves | MAR-E09 |
| Loopossum → Partymask | Lv 20 on your birthday | Tess (MAR-S28); birthday (MAR-E06) |
| Partymask → Repeatdusk | Lv 40 | MAR-S28 |
| Partymask → Loopbreaker (split) | Faint and be revived 9 times in one in-game day | MAR-S28 |
| Loopbreaker → Sunrisossum | Its next level-up | MAR-S28 |
| Cabinchuck → Neighborbuck | Lv 38 with max Bond | MAR-S29 |
| Cabinchuck → Rumorchuck (split) | Level up with low Bond after hearing the Campfire Rumor | MAR-S29 (`MAR_RUMOR`) |
| Rumorchuck → Myththicket | Its next level-up | MAR-S29 |
| Stubbit → 8 forms | Watch the matching Genre Reel | Vault Video (MAR-E15) |
| Popagloom → Foldwhisper | **Pop-Up Book** at night | MAR-S33 |
| Foldwhisper → Cellarfold | Level up with max Bond | MAR-S33 |
| Saucermanta | Single stage | One-time encounter (MAR-S21) |
| Belljingle → Naughtyhorn | Lv 25 in snow | Nils (MAR-S25) |
| Naughtyhorn → Yuletower | Level up on Dec 24 after losing a battle | Holly Wreath snowball battle (MAR-S25); calendar (MAR-E06) |

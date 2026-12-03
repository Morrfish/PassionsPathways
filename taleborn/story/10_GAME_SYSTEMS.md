# TALEBORN — 10: Game Systems

**This file is the single source of truth for every game system the story files rely on.** It follows `00_STORY_BIBLE.md` and `GAME_DESIGN.md`. The seven realm files (`02` to `08`) each gained an "Expanded" section, and their writers worked at the same time, so some of them invented the same rule twice, in different ways. Where a realm file and this file disagree, **this file wins**. The realm file should be updated to match when it's next edited. Each section below ends with a short note on what was merged or changed.

Realm codes: SAK Sakuraden (`02`), CAP Capeworth (`03`), TOO Toonvale (`04`), PAN Pantheos (`05`), RES Respawn Reach (`06`), HOL Hollowmere (`07`), MAR Midnight Marquee (`08`), PRO Prologue Village and hub (`01`).

**Contents**
1. Ground rules for all systems
2. The clock, the calendar and the moon
3. Weather
4. Place words (what counts as "a cave", "a dark place", and so on)
5. Ascension rules (splits, timing, held and used items, Bond)
6. The Training Diary (per-Echo counters), Marks and the Records page
7. The Hero/Villain meter (`ALIGN`) and other choice tallies
8. The Wardrobe (wearable gear)
9. Field abilities (one consolidated list)
10. Moves: tags, statuses, tutors and the Bindery
11. Fishing
12. Trades, gifts and releasing Echoes
13. New Game+ (Respawn Reach)
14. Rematches, one-time encounters and one-off battle rules
15. Other small systems (riding, Exp Scrolls, Lorebook pages, calls)
16. Item name clashes
17. Conflict log (what each writer said, and what we chose)
18. To build in the engine (priority order)

---

## 1. Ground rules for all systems

- **Nothing optional blocks the story.** Gear, field abilities, counters, weather callers, fishing and New Game+ never gate a main mission. Every realm's routes still need only the travel moves from that realm's own Seals (bible Section 3).
- **Every branch is reachable in one save file.** If a choice gives one branch's item, the other branch's item can still be got later (a shop, a spare, a weekly restock). Missed gear has a spare too (Section 8).
- **Kind tone.** Wild Echoes that get knocked out are never hurt: they poof home (RES's TIPS line is the model). Released Echoes go home happy. Losing a battle is never a punishment, and some Echoes even need losses to grow.
- **Count early, show later.** Every counter runs from the moment an Echo is caught, or from the start of the save for player counters, even before the player owns the item that shows it.
- **One clock, one calendar, one moon, one meter.** Every realm reads the same time, date, moon phase and `ALIGN`. Realm items that show these are different windows onto the same data.

---

## 2. The clock, the calendar and the moon

### 2.1 The clock
- **The game clock follows the device's real date and time by default**, like the classic games (design note in MAR-E01). Days of the week and dates are real: a Monday in the game is a Monday on the calendar.
- On top of that, the save stores a **story offset** that can only move the game clock *forward*. Naps, the Moon Room and the Lost Pines Tent add to it (2.5).
- **Grandpa Wren's oven clock** (Rise & Shine Bakery, after `PROLOGUE_DONE`) is the "ask Grandpa Wren nicely" option Miss Matinee mentions in MAR-E01. Talk to him and choose "Set the oven clock" to jump forward to any date and time within the next 366 days. It can never go backward.
- **The clock never runs backward.** If the device clock is set back, the game keeps the latest time it has seen and adds the difference to the offset, so daily rewards can't be repeated.
- **Skipped time is real time.** Any jump forward (nap, Moon Room, oven clock) counts for every timer: the Cursed Tape's 7 days, Carnivoad's 27 days, "100 in-game days in your party", weekly restocks, everything (HOL 13.4 rule, now for every file).

### 2.2 Time windows
One table for every "at night", "at dawn" and "at midnight" in every file.

| Word in a requirement | Clock window | Notes |
|---|---|---|
| **Dawn** | 05:00 to 06:59 | Counts as daytime. The Dawn Bell (PAN-S08) rings when it starts, anywhere |
| **Morning** | 07:00 to 11:59 | Daytime |
| **Noon** | 12:00 to 12:59 | Daytime (Sistrapaw → Ragemane, PAN-E14) |
| **Afternoon** | 13:00 to 16:59 | Daytime |
| **Dusk** / **evening** | 17:00 to 19:59 | Counts as daytime. "In the evening" (TOO) means dusk. The Spirit Bell (SAK-C4) calls dusk at the Spirit Gate once a day |
| **Daytime** / **during the day** / **by day** | 05:00 to 19:59 | Dawn and dusk are part of the day |
| **Night** / **at night** / **after dark** | 20:00 to 04:59 | RES's "a night is 8 PM to 6 AM" becomes 20:00 to 04:59 |
| **Midnight** | 00:00 to 00:59 | MAR-E01's line "12:00 to 12:59" is a typo for 00:00 to 00:59 |
| **After midnight** | 00:00 to 04:59 | Midnight Snack sales at Concessions, Mischglide (MAR-S30) |
| **3 AM** | 03:00 to 03:59 | Footagaunt, Phantobadger |
| **Between midnight and 6 AM** | 00:00 to 05:59 | Only Showbadger → Nightbadger (RES-E14) uses this exact range; it is kept as written |
| **Bright sunlight** | Daytime, outdoors, clear sky, outside the Marquee | "Not in bright sunlight" is any Marquee daytime, any indoor map by day, or a cloudy, rainy, foggy or snowy day (MAR 14.2) |

### 2.3 Days, weeks and resets
- **Daily reset: 05:00.** Elias pins a fresh Noticeboard sheet at dawn (PRO-E04), and every "once a day" or "once per in-game day" thing refreshes then: weather callers, free Butter Rolls, gear like the Lucky 1-Up Cap (RES's "6 AM" becomes 05:00), the Rerun Remote, faint-and-revive "loops today", daily trials and stalls.
- **Weekly reset: Monday 05:00.** Everything that says "weekly", "1 a week", "every 7 days" or "the board refreshes every Monday" refreshes then (Cheer & Jeer Board, Laurel Games prize, Harvest Feast, Sun Brush, Clone Gene, Royal Rainbow, Warp Button, Heat Coil, Void Shard, Ember of Kindling and Dark Sigil choices, Pop-Up Book spares, Tiny Sprout, Portrapuss, Premiere rematches).
- **Named weekdays** run the whole calendar day (00:00 to 23:59): Mondays (Couchbara; the Messenger Relay and its Winged Sandal; Hellforge Shard; Giant Pearl; Doctor Fiddlesnoot's rematch), Friday (the Crystal Wyrm raid, RES-S24).
- **"Friday night"** is Friday 20:00 to Saturday 04:59 (Unstoppabear → Sequelbear). **"Halloween night"** is Oct 31, 20:00 to Nov 1, 04:59.
- **Monthly: the 1st of each month at 05:00.** "Each in-game month" refreshes then (Pomegranate Seed, PAN-E08). **Hero Day** in Capeworth is the 1st of every month (Benedetta's free Hero Day Fund coin, CAP-S29).

### 2.4 Special dates
| Date | Used by | Shown by |
|---|---|---|
| **Feb 14** | Shaftmask → Valentunnel holding a Candy Heart; 3 free Candy Hearts from Hap Hollister; Concessions sells them all February | Showtimes, Noticeboard |
| **Oct 31** (Halloween) | Hollowhead → Harvest King (night); the decorated Noticeboard | Showtimes, Noticeboard |
| **Dec 24** | Naughtyhorn → Yuletower (lose a battle that day); Nils's snowball battle | Showtimes, Noticeboard |
| **Your birthday** | Loopossum → Partymask | Told to Miss Matinee in MAR-E06 (default: the date the save was started). Stored as `BIRTHDAY` |
| **Snow Weeks** | Yukimi Highlands snows all day, not only at night (SAK) | Dec 1 to the end of February; Noticeboard |
| **Meteor-shower nights** | SAK-S27 (Falling Star Ember) at Yukimi Highlands | Every night whose date is a multiple of 5 (the 5th, 10th, 15th, 20th, 25th and 30th): SAK's "every 5 in-game days" |

### 2.5 Skipping time: naps and rests
All of these move the clock **forward** (never past 24 hours at once, except the Moon Room) and count for every timer.

| How | Where it works | Wake-up choices |
|---|---|---|
| **Nap** (field ability from the **Napping Nightcap**, TOO-S12, or the **Dreamwalker Pajama Pants**, MAR-S34) | Sit on **any bench or bed in any realm** | The next **Dawn (05:00), Morning (09:00), Noon (12:00), Dusk (17:00), Night (20:00), Midnight (00:00) or 3 AM (03:00)** |
| **Moon Room**, Snug Bear Inn (HOL, 300 coins, after HOL-S10) | That room | Moonrise (20:00) on the next full moon or the next new moon |
| **Lost Pines Tent** (MAR-E14) | The tent, with the Lantern off, once per night | Dawn; counts 1 night for every Stickstag in the party |
| **Healing Inn beds** | Any Healing Inn | Heal only. No time skip (keeps inns simple) |

*Merged:* the Nightcap's four choices (dawn, day, evening, night) and the Pajama Pants' four (dusk, midnight, 3 AM, dawn) are now one seven-choice Nap menu, and both pieces work on any bench or bed in every realm.

### 2.6 The moon
- **The moon phase comes from the date**, using the real moon's cycle (about 29.5 days). Every realm shares one sky, so the phase is the same everywhere.
- Eight phases are shown: new, waxing crescent, first quarter (half), waxing gibbous, full, waning gibbous, last quarter (half), waning crescent.
- **Full-moon night:** from 20:00 on the date of the full moon until 04:59 the next morning. "Under a full moon", "on a full moon" and "during a full moon" all mean this window.
- **New-moon night:** the same window on the date of the new moon. **"Moonless night" means the same as "new moon"** in every file (HOL rule).
- **Weather never hides the moon.** Fog, rain or snow, a full moon still counts.
- **Blood moon:** the full-moon night **while the player is on any Marquee island**. The red moon swells and the Lobby sign glows red. Anywhere else it's just a full moon. A "blood moon" requirement is only true in the Marquee; a "full moon" requirement is also true there.
- **"Once per full moon" / "every full moon"** items refresh at the start of each full-moon night: Ume's gem swap (SAK-E07), Granny Chen's Elixir Peach (PAN), Puff Star (RES-S12), Virus Vial (RES-S26), Moon Charm from Grandmother Setsu (MAR-S24). Tante Celestine's Collar Blank must hang outside on a full-moon night and be brought back on a new-moon night (HOL-E09).
- **The evening star** (Star-reader's Chart, PAN-E18) is up at dusk on any day that isn't rainy, snowy or foggy, and shows as the morning star at dawn.

### 2.7 Everything that shows the time, date, moon or weather
They all read the same data (2.1 to 2.6 and Section 3). Each one "opens" more lines on the Lorebook's **Calendar** page (Section 15).

| Item or NPC | Realm, quest | What it adds |
|---|---|---|
| **Noticeboard** | PRO-E04 | Day, date, moon, nights to full moon, today's weather in every realm, one realm's forecast for tomorrow, sunrise and dusk times. Must also list Sakuraden snow, rain and meteor-shower nights, Capeworth's Forecast Remote, Hollowmere's rain, snow and blizzards, the blood moon, your birthday, Feb 14 and Dec 24 (asked for by SAK, CAP, HOL and MAR) |
| **Moon-Calendar** | Mei Lin, PAN-E03 | Moon phase and the next full moon |
| **Moon Almanac** | Stargazer Sol, CAP-S31 | The next full moon (one sky, so it's the same in every realm) |
| **Hollowmere Almanac** | Morven Quayle, HOL-S10 | Tonight's moon, the next full and new moon, tomorrow's Hollowmere weather |
| **Moon Pendant** (gear) | HOL-S10 | Tonight's moon in the corner of the screen |
| **Showtimes** page | Miss Matinee, MAR-E01 and MAR-E06 | Date, weekday, time, moon, blood moon countdown, forecast, running timers (Cursed Tape, Carnivoad), Friday night, Halloween, birthday, Feb 14, Dec 24, clear-sky and fog forecasts, the Monday pearl |
| **Star-reader's Chart** | Ennu, PAN-E18 | Whether the evening star is up |
| **Fergus's sniffs** | HOL-S04 and HOL-N | Spoken forecasts for Hollowmere |
| **Galvani's barometer** | HOL-C4 | Thunderstorms in Gravenhollow |
| **Hill Watcher Sorao** | SAK-N | Rain on Hidamari Hill and the full moon on Blossom Road |
| **Miss Matinee's Drive-In forecast** | MAR-E06 | Clear-sky nights at the Starlite Drive-In |

---

## 3. Weather

### 3.1 Kinds of weather
| Weather | Also counts as | Notes |
|---|---|---|
| Clear | | "Clear sky" requirements need clear weather at night (Pearlmouse) |
| Cloudy | | Never "bright sunlight" |
| **Rain** | | |
| **Thunderstorm** | **Rain** | Every "while it rains" or "in rain" requirement in every realm is also true in a thunderstorm (PAN rule, now everywhere) |
| **Fog** | | Never hides the moon. "Fog or rain" (MAR) is true in either. Fogmantis counts fog from any realm |
| **Snow** | | "Snowfall", "while it snows" and "in snow" all mean snow is falling on that map now |
| **Blizzard** | **Snow** | Heavier and rarer. A "snow" requirement is true in a blizzard |
| **Windy** | | Toonvale's Dustdevil Canyon is often windy (Twisterdevil → Whirlspin) |

### 3.2 How weather is chosen
- Each realm rolls its weather at the daily reset (05:00), area by area. Some areas have patterns on top of the roll (table below). The Noticeboard shows the result.
- **Indoor maps have no weather**, except where a file says a place always has it (the Weather Dome's rooms, the Snowdrift Grand Hotel and Arctic Outpost set, the Freezer Docks).
- Weather checks happen **at the moment of the level-up or item use** (Section 5).

### 3.3 Places with fixed or frequent weather
| Place | Realm | Weather |
|---|---|---|
| Yukimi Highlands | SAK | Snows every night; all day during Snow Weeks |
| Hidamari Hill | SAK | Rains more than anywhere else in Sakuraden (about one day in two) |
| Weather Dome (Rain, Storm, Snow, Blizzard rooms) | CAP | That room's weather, at any time, for free. Counts as real weather |
| Freezer Docks | CAP | Always counts as snow |
| Gutter Alley | CAP | Rains on most nights |
| Jinglemoor | TOO | Snows most days; Frostfeather Peak has blizzards |
| Dustdevil Canyon | TOO | Often windy |
| Mistwood Lane | TOO | Fog (Fogbeacon) |
| Greyfog Lane | RES | Always foggy |
| Steamwood | HOL | Rains every afternoon, 14:00 to 16:59 |
| Gloomwater Bog, Whispering Pines, Gravenhollow | HOL | Rain about one day in three |
| Frostpeak, the Crooked Pass, Floe Point | HOL | Always snowing; Frostpeak has a blizzard about one day in five |
| Loch Morrow, north end | HOL | Gets Gravenhollow's thunderstorms (Sparkcroak surfs in them) |
| Graylight Point | MAR | Foggy every night |
| Snowdrift Grand Hotel, Arctic Outpost set | MAR | Always snowing |
| Thunderhead Bay | MAR | Storms on forecast nights (Miss Matinee shows them) |
| Starlite Drive-In | MAR | Clear on most nights |

### 3.4 Weather callers (one rule for all)
**Rule:** each caller can be used **once per in-game day**. It sets real weather in the named area or areas for **one in-game hour**, and that weather counts for every check. Different callers are separate (you can use the Forecast Remote and the Frog Whistle on the same day). A nap past the end of the hour ends it.

| Caller | Realm, quest | Weather | Where |
|---|---|---|---|
| **Forecast Remote** (key item) | Dr. Nimbus Fairweather, CAP-E08 | Rain, thunderstorm, snow or blizzard | Any outdoor Capeworth area |
| **Weather Dome** rooms | CAP (after `CAP_M03_DONE`) | Any, any time, no daily limit | Inside the Dome only |
| **Floodwatcher Nakht** (Rain Gong) | PAN-S19 | Rain | Sunreed riverbank and the Span of Reeds |
| **Rain-Keeper Atl** (jade jars) | PAN-S34 | Rain (Honeycomb jar) or thunderstorm (Bright Feather jar) | Featherstep and the Span of Plumes |
| **Weatherwife Sigrun** | PAN-E04 | Blizzard or thunderstorm | Skaldhall and the Span of Runes |
| **Frog Whistle** (key item) | Bog Fisher Nell, HOL-S11 | Rain | Gloomwater Bog, Whispering Pines or Gravenhollow |
| **Alpenhorn** (key item) | Lise Abegg, HOL-S12 | Blizzard | Frostpeak |
| **Fog Horn** (key item, existing) | Fergus, HOL-S04 | Fog | Loch Morrow |
| **Siren Bell** (key item) | Bellringer Ottoline, RES-S27 | Not weather: plays the siren for 1 minute | Greyfog Lane (Cagemantis → Headsmantis) |
| **Spirit Bell** (key item, existing) | SAK-C4 | Not weather: calls dusk at the Spirit Gate | The Spirit Gate |

*Changed:* PAN's weather services lasted "until 18:00". They now last one hour, like CAP's and HOL's, so every caller works the same. One hour is still plenty for a battle or an Exp Scroll.

---

## 4. Place words

These words appear in many Ascension methods. Each map carries tags, and a check is true if the player's current map has the tag at the moment of the level-up.

| Word | What counts |
|---|---|
| **At [named place]** | The player is on that map, or a map inside it ("Keening Moor counts" as Gravenhollow; "the Crooked Pass counts" as Frostpeak; "the Reject Pile counts" as the Cancelled Issue). Realm files list their own place checks (SAK 13.7 lists 14) |
| **Near water** | Standing next to, or surfing on, any water tile |
| **While Surfing** | The player is using Surf on water |
| **Dark place** | Any Marquee island at night with the Lantern **off**, plus the always-dark Marquee maps (Tomb Stage, Old Mesa Mine, Coffin Cove, House 13, Hilltop Graveyard, Old Well, Splicing Room). Outside the Marquee: any cave map, and Hollowmere at night |
| **Sandy place** | The Starlite Drive-In mesa, Thunderhead Bay's beach, and any desert or beach map in any realm |
| **Cave** | The Old Mesa Mine, Coffin Cove, and any cave map in any realm |
| **Cold place** | The Arctic Outpost set, the Snowdrift Grand Hotel, the Hilltop Cold Room, and any snow map in any realm |
| **Forest** | Camp Blackwater's woods, Camp Lost Pines, the Stickwood, and any forest map in any realm |
| **Graveyard** | The Hilltop Graveyard (MAR) and any graveyard map |
| **In a house** | Any of the 12 Marquee houses listed in MAR 14.2 |

**Comparisons** (TOO 12.4, now for every file):
- A **smaller** or **lower-level** foe has a lower level than your Echo when the battle starts. A **higher-level** foe has a higher level when the battle starts.
- An **older** Echo of a type is one in the party at a higher level than the Echo that's Ascending.
- **"In the party"** means in the six. The **Jelly Wagon** (RES-E18) is the one exception: it carries up to 3 more Dropple-line Echoes for Peachlump's check only. They don't battle.

---

## 5. Ascension rules

### 5.1 When a condition is checked
- **The condition is read at the moment of Ascension**, never from an earlier choice (CAP's rule for `ALIGN`, now for everything: time, weather, place, moon, Bond, held item, party). A quest can set the scene, explain the rule and hand out an item, but it never locks a path.
- **"Level up" conditions** are checked on any level-up: after a battle, or from an **Exp Scroll** (PAN-S06; also Night Guard Nico from night 3 on, RES-E14; Loop Below clears, RES-E30). The Exp Scroll is the easy way to level up at a named place or time.
- **"Use a ___" items** are checked when the item is used, so the time, weather and place must be right when you use it (Tombpaw in a dark place, Staircreep at midnight, Eyehawk at dawn).

### 5.2 When two paths qualify at once: the game asks
**If an Echo meets two or more Ascension conditions at the same moment, the game asks the player which one** (PAN's rule, now for every realm and every multi-form Echo). The prompt shows each form's picture and name, plus **"Not now"**. "Not now" keeps the Echo as it is, and the game asks again at its next level-up if the conditions are still true.

This replaces the realm priority lists: SAK's "held item and grief win", HOL's "max Bond is checked first" (Keenwisp) and CAP's Dialchin order (place, then Bond, then Villain). Two specific rules stay:
- **Kibanyou** at Lv 38 holding any item other than the Fang Cleaver does not Ascend (SAK-E08). Holding nothing → Kibaryoma.
- **Dialchin** (CAP-S40): the first trigger it meets decides its form, permanently. The **Busy Signal** held item blocks all of its level-up triggers. If two triggers happen at once, the game asks.

### 5.3 "Right away" Ascensions and the READY! badge
- By default, a feat (a counter reaching its number) makes the Echo Ascend at its **next level-up**.
- Some rows say **"right away"** (RES X3: Logleaper, Towerpuff, Raidrooster, Rhymebird, Arrowhare, Testmouse; Armadasquid after the round). Those Ascend at the end of the battle, or the moment the counter fills outside battle.
- When a counter-based condition is met, the Echo's summary page shows a blinking **READY!** badge until it Ascends (RES's badge; MAR's "Ready to grow" label becomes READY! too).

### 5.4 Split stages that only say "Level up"
Some branch Echoes say only "Level up" in `ROSTER.md`. **Rule:** a bare "Level up" stage Ascends at its **first level-up at or above its parity level**. The parity level is the number below. Where no number is set, it's the Echo's very next level-up.

| Realm | Echoes | Parity level |
|---|---|---|
| PAN (17.16) | Underqueen 52, Blackaugur 48, Volcanvil 48, Stonestare 50, Ruinfin 50, Sunfury 48, Uproarcus 50, Netherqueen 52 | As listed |
| HOL (13.13) | Kindlehorn 54, Harborkeep 55, Brookcourser 58, Lanternwolf 55, Gloamhound 52, Songshell 60, Rattleshade 40, Gaslurk 40 | As listed |
| CAP (19.15) | Magnetutor, Shroudmink, Skystride, Endbringer, Demonlynx, Coldwolf, Ruinvixen | 50 |
| TOO, RES, MAR | Dawnmander, Giftpine, Forgothare, Muleko, Familibat, Chortlyak and the other "next level-up" stages; Voidermit, Frostthrone; Landgill, Foggrime, Fusionfly, Promregent, Revealemur, Sunrisossum, Myththicket, Prankmaw | Next level-up |

`ROSTER.md` should get these numbers.

### 5.5 Held items and used items
- **"Use a ___"**: the item is used up when the Echo Ascends.
- **"Holding a ___"**: the item stays with the Echo afterward, **except food**, which the Echo eats: Hero Snack, Midnight Snack, Candy Heart. (A Silver Nugget is fed before the level-up, so it's gone too.)
- **Form items that are never used up:** the eight Genre Reels (MAR-E15), the Storybook, Guardian Feathers, Pale Charm, Penance Chain, Amber Necklace, Golden Headband, Jelly Wagon, Sticky Ball, Dance Pad, Stave Bundle.
- **Every used-up item has a second source** (a shop, a spare, a restock), so you can raise more than one of a family (CAP rule, now for every file).

### 5.6 Wild Echoes appear at plain-level stages only
A wild Echo appears as whatever stage its level reaches **by plain level-ups only** (CAP 19.2, now for every realm). A wild Bracemare can appear at Tier B, but nothing that needs an item, a feat, a time or a split ever appears wild. Trainers can own any stage.

### 5.7 Bond
| Word | Hearts (Grandpa Wren's check, PRO-E03) |
|---|---|
| **Low Bond** | 0 or 1 heart |
| **High Bond** | 4 or 5 hearts (MAR's "4+ hearts") |
| **Max Bond** | 5 hearts |

- **Bond goes up** from walking together, battles, treats (Butter Roll, Date Cake, Popcorn Ball, Shepherd's Biscuit, Slice of Birthday Cake, Plot Twist Popcorn, Summit Strawberry, and others), and some gear (8.6).
- **Bond goes down a little** when the Echo faints, and when someone teases it (HOL-E12). Quests can move it by whole hearts (TOO-E08: ±2).
- **Bond checkers:** Grandpa Wren (PRO-E03; also in the Lobby after `HUSH_HOME`), Professor Ponder (CAP-E02), Nurse Velvet (MAR-E06).
- Gift Echoes may start with some Bond, as their quest says (Skyleaper 3 hearts, PAN-S22; Glidget 1 or 3 hearts, MAR-S30).

---

## 6. The Training Diary, Marks and the Records page

### 6.1 One page for every counter
Every per-Echo counter in every realm lives on **one page: the Echo's Training Diary**, a "Diary" tab on each Echo's summary page. SAK's **Training Diary**, TOO's **Blooper Book**, RES's **Stat Tracker** and all the single tallies are now ways to *open* rows on that page. They're kept as flavor items and quest rewards.

**Rules:**
- **Everything counts from the moment the Echo is caught** (or hatched or gifted), even before the player has any item that shows it.
- A counter only ticks while the Echo is **in the party**, unless its row says otherwise.
- **Counters follow the Echo** through Round-Trip Trades and back, and are never lost.
- **Streaks** show the current streak and the best streak. They reset the moment they're broken.
- A row shows "???" until it's **opened**. A row opens when the player gets any item below that lists it, **or** meets the NPC who explains that feat (CAP's rule).

| Opens rows | Realm, quest | Opens |
|---|---|---|
| **Training Diary** (key item) | Stats Club President Kazuha, SAK-E15 | Every row Sakuraden uses (19) |
| **Blooper Book** (key item) | Continuity Clara, TOO-S09 | Every row Toonvale uses (12); the Minigame Punch Card (TOO-E20) adds "Minigames" |
| **Stat Tracker** (key item) | Statkeeper Cass, RES-S10 | Every row Respawn Reach uses, and the Records page (6.4) |
| Crit Counter (SAK-E05), Bullseye Board (CAP-E11) | | Critical hits |
| Streak Board (CAP-E10), Labor Cord (PAN-S12), Streak Bell (HOL-S05) | | Win streak |
| Heckle Log (CAP-E12), Never-Quit Counter (TOO-E04) | | Losses |
| Calm Meter (CAP-E09) | | Low-HP wins |
| Dread Tally (CAP-E15) | | KOs by foe type |
| Stride Card (CAP-E07) | | Steps leading |
| Odometer (CAP-S26) | | Riding steps |
| Fuss Counter (CAP-E06) | | Status conditions inflicted |
| Spin Tally (TOO-N), Bow Count (HOL-E05), Surf Tally (HOL-S28), Rev Up counter (PRO-E01) | | Move uses |
| Drain Tally (HOL-S06) | | HP drained |
| Mischief Notches (PAN-E13) | | Status moves used |
| Span Tally (PAN-E20) | | Area wins |
| Lucky Tally Float (PAN-S26) | | Catches with it in the party |
| Offering Ledger (PAN-S25) | | Offerings made, kinds given |
| Tale Tally (PAN-S32) | | Tales heard |
| Sequel Counter (MAR-E03) | | Faints |
| Tower Tally (RES-S18) | | Physical-finish wins |
| Biscuit's Collar (RES-E30) | | No-heal win streak |
| Popcorn Pete's tally (MAR-E12) | | Treats eaten |

### 6.2 The per-Echo counters
| # | Counter | Ticks when | Resets | Used by (realm: Echo, number) |
|---|---|---|---|---|
| 1 | **Wins** | A battle is won and this Echo was sent out at least once | Never | SAK: Nitoblade 30. MAR: Mandimesa 30. RES: Ringram 50 |
| 2 | **Leading wins** | A battle is won and it was the lead when the battle started | Never | TOO: Vaudesaur 20 |
| 3 | **Win streak** | A battle is won with it in the party | A loss with it in the party (fleeing doesn't break it) | CAP: Bulwarkle 13. PAN: Laborlion 12 (Ten Lions Gauntlet counts), Sistrapaw 10 at noon. HOL: Leedsfiend 13 |
| 4 | **Losses** | A battle is lost with it in the party | Never | SAK: Senpuff 5. CAP: Gabblotl 10. TOO: Schemeote 10 |
| 5 | **Losses to lower-level foes** | A battle is lost to a foe lower-level than it | Never | TOO: Pouncebob 5 |
| 6 | **Critical hits** | It lands a critical hit | Never | SAK: Ravenin 30. CAP: Trickfisher 30. TOO: Cackledrill 30 |
| 7 | **Super-effective hits** | It lands a super-effective hit | Never | SAK: Inheribit 20 |
| 8 | **No-damage wins** | A battle is won in which it was sent out and took no damage from a foe's move | Never | SAK: Mugenhyo 5. RES: Boxtortle 10 |
| 9 | **Hits taken** | A foe's move hits it | Never | SAK: Kanjopuff 100 |
| 10 | **Faints** | It faints in battle | Never | SAK: Kaerimu 5. RES: Hollowboar 10. MAR: Grizzlemask 5 |
| 11 | **Self-KOs** | It faints from its own user-faints move | Never | SAK: Bakuzura 10 |
| 12 | **Loops today** | It faints and is revived on the same in-game day | Daily reset | MAR: Partymask 9 |
| 13 | **Low-HP wins** | A battle is won while it's on the field under 25% HP (and, separately, under 10%) | Never | SAK: Kabeguard 1 (under 25%). CAP: Grumpod 1 (under 10%). TOO: Knitbeaver 1 (under 10%). Existing: Kaizenka (under 10%, Lv 40+) |
| 14 | **1-HP restores** | It's healed while at exactly 1 HP | Never | MAR: Fenderbug 10 |
| 15 | **KOs** | It knocks out a foe | Never | SAK: Rurosagi 100 |
| 16 | **KOs by foe type** | It knocks out a foe of that type (main or second type) | Never | TOO: Cagepeep 15 Brawl; Acelop 10 Gale. CAP: Necrosquirrel 100 Dread |
| 17 | **Higher-level KOs** | It knocks out a higher-level foe | Never | TOO: Tunnelwit 15 |
| 18 | **Wild KOs by map** | It knocks out a wild Echo on that map | Never | SAK: Nabezumi 30 in the Moonless Tunnel |
| 19 | **Trainers beaten by lead type** | A trainer battle is won and the trainer's lead was that type | Never | SAK: Kuwasuit 5 Metal |
| 20 | **Double Battle wins** | A Double Battle is won with it sent out | Never | SAK: Tobiace 10 |
| 21 | **Closer wins** | A battle is won and it was the last Echo you sent out | Never | SAK: Rebakuroo 10 |
| 22 | **Last-standing wins** | A battle is won while every other Echo you sent out has fainted | Never | TOO: Mopetusk 1 (then Lv 40) |
| 23 | **Moves learned** | It learns a move it has never known before | Never | SAK: Kuipuru 8 |
| 24 | **Days in party** | Each in-game date on which it was in the party | Never | SAK: Eienjika 100 |
| 25 | **Steps leading** | A step with it as the lead | Never | SAK: Campmot 5,000. CAP: Dashkit 10,000. TOO: Swimwhim 10,000. PAN: Eightrot 10,000, Trailhound 12,000. Existing: Hakuretsu 10,000 |
| 26 | **Steps in party** | A step with it in the party | Never | MAR: Pursuell 5,000, Endlesshell 20,000 |
| 27 | **Steps by area** | A step on that map with it in the party | Never | RES: Hopduck 2,000 on Level 1-1 Plains (right away) |
| 28 | **Surf steps** | A step on Surf with it in the party | Never | SAK: Kujirakko 10,000. Existing: Buccotter 5,000 |
| 29 | **Riding steps** | A step on the Hoverbike with it in the party (doubled by the Ember-Stripe Helmet). Chaindingo's count only ticks while it holds the Penance Chain | Never | CAP: Chaindingo 1,000 |
| 30 | **Status inflicted** | It gives a foe a status condition | Never | CAP: Dreadcrow 25. Existing: Cackleyena 25 |
| 31 | **Status moves used** | It uses a status move | Never | PAN: Shiftsalm 30 (letting the prank go in PAN-E13 adds 5) |
| 32 | **Move uses** (lifetime, per move) | It uses that move. Riding Surf outside battle counts as one use of Surf per ride | Never | HOL: Brookbeak 30 Bow, Damneck 50 Surf. TOO: Wishvixen 3 Grant Wish. Existing: Chainsnout 30 Rev Up; Whirlspin 50 spinning moves (by tag) |
| 33 | **Move uses this battle** / **in a row** | It uses that move (in this battle / on consecutive turns) | End of battle / a different move | MAR: Hivegleam 5 Mirror Call in one battle; Bioscarab 3 Name Call in a row |
| 34 | **Items stolen** | It takes a foe's held item with Snatch | Never | TOO: Basketbadger 15 |
| 35 | **HP drained** | It drains HP | Never | Existing: Spinechupa (HOL-S06) |
| 36 | **Catches with it in the party** | You Inscribe an Echo with it in the party | Never | PAN: Breamlet 30 |
| 37 | **Offerings made / kinds given** | An Offering is made at a shrine with it in the party / you Give it an Offering of a new kind | Never | PAN: Ricegard 9; Pebbleshell all 5 kinds |
| 38 | **Tales heard** | A Storyteller's Steps tale is told with it in the party | Never | PAN: Riddlespin all 9 |
| 39 | **Area wins** | A battle is won on that map with it in the party (plus any condition its Echo row adds) | Never | PAN: Prismhorn 30 on the Sky Bridge. RES: Girderwomb 10 in Blockton holding 25+ Barrel Staves; Risingshrimp 20 in Turbo Loop at max Bond |
| 40 | **Treats eaten** (by kind) | It eats a treat | Never | MAR: Oozeplop 20, Feedleaf 20 (any treats). SAK: Kekihamu 10 Moon Mochi. TOO: Napybara 5 Hot Lasagna. RES: Moachick 30 Pixel Berries. Existing: Snackpup 10 Mystery Snacks (any realm's count), Chompip 100 |
| 41 | **Side quests finished** | Any side quest (`XXX-S##`, any realm) finishes with it in the party | Never | TOO: Ovalpuff 10 (the gift starts at 3) |
| 42 | **Minigames played** | Any minigame in any realm is played with it in the party (Stack Attack counts) | Never | TOO: Keepyokka 10 |
| 43 | **Flees** | You run from a battle with it in the party | Never | TOO: Fibbeko 20 (Brayko); "never fled" for Heartgecko |
| 44 | **Turn-1 flee streak** | You escape a wild battle on turn 1 with it leading | Any other battle ending | RES: Royaljel 3 (Lv 50+) |
| 45 | **No-heal win streak** | A battle is won with it sent out | It's healed by anything, or faints | RES: Runraven 5; Boonraven 10 (counts only after `RES_NGPLUS`) |
| 46 | **Nights in a row** | It levels up in Coin-Op City at night, on a new night | A night where it doesn't | RES: Nightbadger 5 (→ Springbadger) |
| 47 | **Physical-finish wins** | A battle is won and its last hit was a physical move | Never | RES: Slingpuff 50 (right away) |
| 48 | **First-move wins** | A battle is won and it used its first-slot move every turn it was out | Never | RES: Chargelet 25 (right away) |
| 49 | **Sound-finish wins** | A battle is won and its last hit was a sound move | Never | RES: Lyrebeat 10 (Lv 30+, right away) |
| 50 | **Wins without sound moves** | A battle is won and it used no sound move | Never | MAR: Silencale 10 |
| 51 | **Wins without moving first** | A battle is won and on every turn it acted, a foe acted first | Never | MAR: Rumblemaw 10 |
| 52 | **Wins holding an item** | A battle is won while it holds that item | Never | RES: Steplet 10 with the Dance Pad (right away) |
| 53 | **Pickups holding the Sticky Ball** | You pick up a field item while it holds the Sticky Ball | Never | RES: Clumpbeet 500 (Lv 30+) |
| 54 | **Fear hits on its side** | A move with the Fear tag hits its side of the field | Never | MAR: Tinglepede 20 |
| 55 | **Lantern-out nights** | It rests in the Lost Pines Tent with the Lantern off | Never | MAR: Stickstag 3 |

### 6.3 Marks (remembered events)
A **Mark** is a yes/no note stored on one Echo. **A Mark lasts until the Echo's next level-up**, unless the table says it's permanent.

| Mark | Set when | Lasts | Used by |
|---|---|---|---|
| Fainted, then won | It fainted in a battle, then a later battle was won with it sent out | Next level-up | SAK: Yankatoo → Reikatoo |
| Used all PP, then won | It used up all PP of one move in a battle that was then won | Next level-up | SAK: Kidotl → Bousotl |
| Lost a battle | A battle was lost with it in the party | Next level-up | PAN: Gossicrow, Castforge |
| Grief | Another of your Echoes fainted in this battle | This battle | SAK: Janpanda → Nagekipanda |
| One-hit finisher | It won by knocking out the last foe in one hit from full HP | Next level-up | RES: Chainhornet → Hellhornet |
| Campfire action | "Share a meal", "Listen to the lullaby" or a story at Barrow's Rest (lead Echo) | Next level-up | HOL: Hearthstag, Ribbonrask, Kindlekin forms |
| Coffin rest | Rested in Nurse Velvet's Coffin Bed | Next level-up | MAR: Capelagic → Countacle |
| Called Mama Marigold | A Battypossum was in the party for the Inn phone call | Permanent | RES: Rockinpossum |
| Ate a peach without asking | PAN-E15, "Go on, then" | Permanent | PAN: Havocape |
| Heard the Dawn Song | PAN-E16 | Permanent | PAN: Lirsong |
| Descended the Starwell | PAN-E18 | Permanent | PAN: Underlion |
| Ambrosia Cup used | PAN-E12 | Permanent (also blocks Earthmane) | PAN: Apotheon |
| Seen an event | `MAR_DUET` (only Echoes in the party at the time), `MAR_TWIST`, `MAR_RUMOR` (every Echo of the line counts) | Permanent | MAR: Encorelle, Twistghast, Rumorchuck |

### 6.4 The Records page (player counters)
Player counters live on the Lorebook's **Records** page (RES's Stat Tracker page, now shared). It opens with the Stat Tracker (RES-S10) or the first time any player counter is explained.

| Counter | Realm | Used by |
|---|---|---|
| Crates broken in Blockton (`RES_CRATES`) | RES | Cratequoll 100 |
| Coin-Op City win streak (`RES_COIN_STREAK`) | RES | Fingershot 5 + refuse the contract |
| Mercy runs (`RES_MERCY`) / defeats without a catch (`RES_NOCATCH`) | RES | Mercylamb 30 / 100 |
| Echoes set free (`RES_RELEASED`) | RES | Diveatee 7 |
| Losses in a row (`RES_LOSS_STREAK`) | RES | Risingshrimp 3 |
| Houses fixed (`RES_HOUSES`), test rooms (`RES_TESTS`), loan paid (`RES_LOAN`) | RES | Homekat 5, Wormouse 19, Shopster |
| High scores per cabinet | RES | Swarmsquid, Snoutle, Chainslug, Arrowhare |
| Kind / harsh answers (`RES_KIND`, `RES_HARSH`) | RES | Captainfal 10 (Section 7) |
| Riddle boards solved (`CAP_RIDDLES_5`) | CAP | Puzzlerot |
| Hero Hotline calls / Mischief Board pranks | CAP | Gear milestones at 15 (8.5) |
| Cheer / Jeer deeds (`TOO_CHEER`, `TOO_JEER`) | TOO | Titles at 5 |
| Chase catches in Dustdevil Canyon | TOO | Zoomline Sneakers at 5 |
| Pageturner calls | all | Ringeye 10 |
| Spirit-types Inscribed | all | Spectacler → Dozenghast 12 |
| Marquee houses visited (House Card) | MAR | Stairsulk 10 |
| `ALIGN` | all | Section 7 |

---

## 7. The Hero/Villain meter (`ALIGN`) and other choice tallies

**`ALIGN` works in every realm**, not only Capeworth (this replaces the bible's "only in Capeworth" note in Section 8).
- It runs from **-100 to +100** and starts at 0.
- **Hero alignment** (also "Hero", "high Hero meter") means `ALIGN` **≥ +30**. **Villain alignment** means **≤ -30**. Anything in between is neutral. These thresholds are the same everywhere.
- Split Ascensions read `ALIGN` **at the moment of Ascension** (5.1), so a player can swing back to raise the other branch.

| Where `ALIGN` moves | How much |
|---|---|
| CAP: the choice tables in Section 14 and 19.12 | ±5 or ±10 per one-time choice |
| CAP: **Hero Hotline** (CAP-S09) / **Mischief Board** (CAP-S10) | +5 / -5, daily |
| SAK: SAK-S11 (two choices), SAK-S13, SAK-E09, SAK-E12 (list in SAK 13.7) | ±10 each, ±50 in all |
| TOO: choices marked `ALIGN +10` / `ALIGN -10` | ±10 each |
| TOO: **Cheer & Jeer Board** (TOO-S24) | ±10 per deed; board refreshes every Monday |
| PAN, RES, HOL, MAR | No `ALIGN` choices yet. Any realm may add some, marked the same way |

**Gear that changes `ALIGN` gains:** the Hotline Wristband (Hotline calls give +7), the Masquerade Coat (pranks give -7), and the Two-Sided Cape (+2 extra on each Hero choice or deed with the gold side out, -2 extra on each Villain one with the green side out, in any realm). The cape doesn't add to the daily Hotline and Mischief Board, which have their own pieces.

**Kind / harsh answers (RES).** RES tags some choices (and the daily Bridge Sim, RES-E27) as **kind** or **harsh**. These are a **separate tally**, not `ALIGN`: Commandfal's line cares how you *talk*, not whether you're a hero. A choice may carry both tags. Other realms may tag choices later, and they would count toward Captainfal too.

---

## 8. The Wardrobe (wearable gear)

### 8.1 How it works (one rule set)
- The menu is called **the Wardrobe** everywhere. It's a page in the Lorebook, opened from **Menu > Wardrobe** (the same screen `style.js` already builds). It exists from the start of the game, with the Echoweaver Cap and Jacket. The player starts bareheaded: the Cap waits in the Wardrobe and is not worn until the player puts it on (owner 2026-12-01).
- Each realm has a **Wardrobe keeper** who introduces that realm's gear and dyes pieces: Tailor Nuiko (SAK, after SAK-M01), Madame Hemline (CAP-S13), Wardrobe-keeper Calliope (PAN-S10), Skinsmith Suki (RES-S09), Rhoda Birch (HOL-S09), Constance Hem (MAR-S09). TOO's pieces come straight from their quests. The keeper quests and flags (`PAN_WARDROBE`, `RES_WARDROBE` and the others) now mean "met this realm's Wardrobe keeper", not "unlocked the Wardrobe".
- **Six slots: Head, Top, Bottom, Shoes, Accessory, Back.** One piece per slot. A slot can be empty.
- **A full suit fills Top and Bottom together** (the Sakura Kimono Set, the Sentinel Flight Suit). Putting one on takes off the Top and Bottom. Putting on a Top or Bottom takes the suit off.
- Change gear any time outside battle. Healing Inn mirrors, Rest Hut mirrors and Constance Hem's Green Room mirror open the same Wardrobe, with a comment from the keeper.
- Gear shows on the player's sprite, in battle intros, in cutscenes and on the Trainer Card. In Toonvale's black-and-white zone it's drawn in black-and-white too.
- **Echoes never wear gear.** Gear never changes an Echo's stats (8.4 lists the few small battle effects).
- **Gear can't be sold, dropped, traded or lost.** Each piece is one of a kind (`GEAR_<NAME>` flag). **Every piece can be got on every save:** if a piece comes from a choice or a missable moment, its giver (or that realm's Wardrobe keeper) keeps a spare. Suki's shop (RES-S09) sells spares of Respawn Reach pieces you missed.
- **Dyeing:** any Wardrobe keeper re-dyes any piece for **200 coins**, in one of 8 colors (pink, cyan, gold, ink-black, red, blue, green, white). Looks only. The Two-Sided Cape is flipped, not dyed.
- **No quest ever needs gear.** Field abilities only open optional spots (shortcuts, caches, bonus items).
- **Gear power-ups are switched off in Sovereign Trials and the Grand Anthology**, so they stay fair (RES rule, widened to the league). The gear still shows on the player.
- **Originality and respect:** every look is original. Nothing copies a famous hero's emblem, a famous movie villain's costume, or a real religious garment (CAP 19.9, PAN 17.1, MAR 14.7).

### 8.2 Where a power-up works: home realm or everywhere
Every power-up is tagged **Home** (works only in that piece's home realm) or **Everywhere**. One piece can have both kinds. The writers used opposite defaults (CAP: home unless marked; the others: everywhere unless marked), so this rule decides every piece:

- **Home:** Ink and catching bonuses, and anything that helps a realm's catching twist (Evidence, Offerings, gags and the Coral Paintbrush, Redemption bars, High Score, Lantern Oil and jump scares); shop discounts; "appears more" boosts for wild Echo types or rarity; anything tied to a realm's places, boards or vehicles (Hotline, Mischief Board, Hoverbike, Cloud Skiff, Tram, shrine riddles, checkpoint flags).
- **Everywhere:** run and Surf speed, EXP, Bond, healing, coins, bonus-item rolls, walking on snow, ice, mud and gusts, fewer wild encounters, sensing hidden items, glow, fishing, `ALIGN` choice bonuses, survival and small battle effects, and general field abilities like Nap, Hover and Sneak.
- **Field abilities** work wherever their marker is placed (Section 9).
- **The 11 starter pieces** in `style.js` keep the scope they already have (only the Blossom Scarf is Sakuraden-only).
- **One piece keeps two strengths:** Turbo Sneakers, 30% faster in Respawn Reach and 15% everywhere else.

### 8.3 Stacking
- **Power-ups of the same kind multiply across slots**, exactly as `TB.gearFx` already does (`v = v * fx`). Healing adds (`heal`). Two +10% EXP pieces give ×1.21.
- This replaces three different rules: CAP's "two +EXP bonuses add", and TOO, PAN and RES's "the same bonus never counts twice, only the bigger". The Falcon-Feather Cloak and the Messenger's Wingsandals now stack like any other pair.
- **Caps** keep things sane. A stacked total never goes past: run ×1.6, Surf ×1.5, Ink ×1.35, EXP ×1.5 for any one type, shop ×0.75 (25% off), Bond ×1.6, "appears more" ×2.0 for any one type, wild encounter rate ×0.4.
- "+EXP for a type" applies to any Echo with that type, main or second (RES note).
- "Appears more" with no number means ×1.5 (CAP's "about half again as often").
- Field abilities don't stack. Having the ability once is enough.
- **Sets:** a set bonus turns on when every piece of the set is worn. The **Checkpoint set** (Helm, Mail, Greaves) gives a once-a-day full heal when you walk past any checkpoint flag in Respawn Reach. SAK's two outfit **titles** ("Wandering Swordsperson": Ronin Straw Hat + Wave-Pattern Haori + Drift Geta; "Starfall Star": Starfall School Blazer + Idol Stage Ribbon + Rooftop Runners) are looks only.

### 8.4 Battle effects allowed on gear
Only these pieces touch battles, and all of them are off in Sovereign Trials and the Grand Anthology: **Lucky 1-Up Cap** (once a day, the first Echo that would faint keeps 1 HP), **Happy Accident Cape** (1-in-10 chance the lead bounces back at 1 HP, once per battle), **Checkpoint Mail** (your Echoes take 5% less damage in trainer battles), **Boombox Pack** (sound moves +10% power), **Night Guard Badge** (no Fear at night, Respawn Reach only), **Final Survivor Flashlight Pack** (no jump-scare Fear, Marquee only).

### 8.5 Effect kinds for the engine
`style.js` already has `run`, `ink` (with `inkRealm`), `exp` (with `expType`), `shop`, `heal`, `luck`. New kinds the expansions need, each with a `scope` of `home` or `everywhere`:

| Kind | Meaning |
|---|---|
| `surf` | Surf speed × |
| `spawn` | Wild encounter weight × for a type, line or group, with an optional `when` (night, rain, fog, full or new moon, surfing, map) |
| `enc` | Wild encounter rate × (below 1 = fewer); `toggle: true` for the Hex Star Badge |
| `stealth` | Patrols, chasers and wild Echoes notice you from closer |
| `bond` | Bond gain × (`walkOnly` for the Harper's Woolen Cap); `onSideQuest` for the Stoop-Sitter Cardigan |
| `coin` | Battle coins × |
| `loot` | Chance of a bonus item after a won battle or from a crate, with an item table |
| `terrain` | Ignore snow, ice, mud or gusts |
| `sense` | Hidden items (or rare Echoes, or hidden Echoes) show nearby |
| `glow` | Light radius in dark places (`small`, `light`, or Light ×) |
| `align` | Changes `ALIGN` gains from choices or boards |
| `twist` | Helps a realm's catching twist (named key: `redemption`, `evidence`, `gag`, `oil`, `offering`, `highscore`, `jumpscare`, `paint`) |
| `survive` | Hang on at 1 HP (`chance`, `per: battle` or `per: day`) |
| `battle` | `dmgTaken` × in trainer battles; `movePower` × for a move tag |
| `fish` | Bite speed ×, rare-catch chance × |
| `travel` | Free rides, straight-line Skiff, shrine compass |
| `tally` | Riding steps count ×2 |
| `rematch` | Daily rematch of beaten trainers in the home realm |
| `field` | Grants a field ability (Section 9) |

### 8.6 Every gear piece
Effect kinds in brackets. "→ Everywhere" or "→ Home" marks a piece whose scope this file changed from its realm file's wording.

**Starter pieces (already in `style.js`)**
| Gear | Slot | Power-up | Scope | Source |
|---|---|---|---|---|
| Echoweaver Cap | Head | None | | Start (in the Wardrobe, not worn) |
| Echoweaver Jacket | Top | None | | Start |
| Baker's Scarf | Accessory | Healing items +10 HP [heal] | Everywhere | Grandpa, prologue |
| Rival's Headband | Head | Ki +15% EXP [exp] | Everywhere | Taro, Blossom Road |
| Sakura Sandals | Shoes | Run ×1.15 [run] | Everywhere | Shop, 1,200 |
| Blossom Scarf | Accessory | Ink ×1.15 [ink] | Home (SAK) | Restore the 8 blossom trees |
| Petal Hairpin | Head | Rare wild Echoes more often [luck ×1.5] | Everywhere (starter exception) | Beat Momo |
| Dojo Gi | Top | All Echoes +10% EXP [exp] | Everywhere | Fist Seal |
| Ink Satchel | Back | Ink ×1.05 [ink] | Everywhere | Shop, 1,500 |
| Merchant's Badge | Accessory | Shop ×0.9 [shop] | Everywhere | Shop, 2,500 |
| Explorer Shorts | Bottom | Run ×1.05 [run] | Everywhere | Shop, 600 |

**Sakuraden (`02` 13.5)**
| Gear | Slot | Power-up | Scope | Source |
|---|---|---|---|---|
| Sakura Kimono Set | Full suit | Ink ×1.10 [ink] | Home | Tailor Nuiko, 6,000 |
| Dojo Hachimaki | Head | Ki +10% EXP [exp] | Everywhere (→ Everywhere) | Hayate's Dojo Gauntlet |
| Wave-Pattern Haori | Back | More wild Ki-types [spawn] | Home | SAK-E06 |
| Kagemori Shadow Wrap | Top | Noticed from closer; fewer random encounters [stealth, enc ×0.75] | Everywhere | SAK-S10 |
| Ward Watch Cloak | Back | Grapple Line [field] | Markers | SAK-S11 |
| Rooftop Runners | Shoes | Run ×1.25 [run]; Rooftop Dash [field] | Everywhere; markers | SAK-S31 |
| Courier Broom Charm | Back | Broom Hop [field] | Markers | SAK-S30 |
| Starfall School Blazer | Top | Shop ×0.9 [shop] | Home | SAK-S21 |
| Idol Stage Ribbon | Accessory | More wild Radiant-types [spawn] | Home | SAK-S32 |
| Pilot Goggles | Head | More wild Metal-types [spawn]; hidden items glint in the Neon Hangar [sense] | Home | SAK-E18 |
| Ronin Straw Hat | Head | Brawl +10% EXP [exp] | Everywhere (→ Everywhere) | SAK-E11 |
| Winter Camp Beanie | Head | No snow slowdown [terrain]; Blaze +10% EXP [exp] | Everywhere (→ Everywhere) | SAK-S26 |
| Many-Pocket Cargo Shorts | Bottom | 10% bonus item after battles [loot] | Everywhere | SAK-S19 |
| Rerun Remote | Accessory | Rematch beaten Sakuraden trainers once a day [rematch] | Home | SAK-S13 |
| Drift Geta | Shoes | Step Slide [field] | Markers | Bunji's Dawn Delivery |

**Capeworth (`03` 19.9)**
| Gear | Slot | Power-up | Scope | Source |
|---|---|---|---|---|
| Domino Mask | Head | Ink ×1.10 [ink] | Home | CAP-S13 |
| Newsie Cap | Head | "!" over rare and special Echoes [sense] | Home | CAP-S14 (hero choice); Lil' Pete, 1,500 |
| Lab Goggles | Head | Volt and Metal +10% EXP [exp] | Everywhere | CAP-S30 |
| Ember-Stripe Helmet | Head | Riding steps ×2; faster Hoverbike [tally] | Home | CAP-S26 |
| Gumshoe Trench Coat | Top | More Shadow-types at night or in rain [spawn]; sparkles in Gutter Alley [sense] | Home | CAP-E18 |
| Masquerade Coat | Top | Pranks -7 [align]; more Villain (Reform) Echoes [spawn] | Home | 15 pranks |
| Patchwork Cargo Pants | Bottom | Beeps near hidden items [sense] | Everywhere (→ Everywhere) | CAP-S32 |
| Comet Sneakers | Shoes | Run ×1.25 [run]; Dashkit line +10% EXP [exp] | Everywhere (→ Everywhere) | CAP-E07 |
| Harbor Diving Boots | Shoes | Dive [field]; more Tide-types while surfing [spawn] | Markers; Home | CAP-S24 |
| Reformer's Gloves | Accessory | Redemption bars +10% per Cape/Radiant hit [twist] | Home | CAP-S34 |
| Hotline Wristband | Accessory | Hotline calls +7 [align]; Hal names nearby Rescue Echoes | Home | 15 Hotline calls |
| Snowline Scarf | Accessory | More Frost-types [spawn, Home]; Frost +10% EXP [exp]; no ice sliding unless you want [terrain] | Home + Everywhere | CAP-E08 |
| Skyline Cape | Back | Long Glide [field]; more Gale-types on Rooftop Run [spawn] | Everywhere; Home | CAP-S31 |
| Two-Sided Cape | Back | Gold: Hero choices +2, more Cape-types. Green: Villain choices -2, more Shadow-types [align, spawn] | Everywhere (align); Home (spawn) | CAP-S28 |
| Sentinel Flight Suit | Full suit | Cape and Radiant +10% EXP [exp]; instant gravity flips on the Sentinel | Everywhere; Home | CAP-S45 |

**Toonvale (`04` 12.12)**
| Gear | Slot | Power-up | Scope | Source |
|---|---|---|---|---|
| Flickerframe Specs | Accessory | Toon-types ×1.25 [spawn] | Home | TOO-S09 |
| Inkdrop Bowtie | Accessory | Ink ×1.10 [ink] | Home | TOO-S10 Part 2 |
| Patchwork Carpetbag | Back | 1-in-10 gag items not used up [twist] | Home (→ Home) | TOO-S11 |
| Napping Nightcap | Head | Nap [field] | Everywhere | TOO-S12 |
| Bandleader's Jacket | Top | Gale +10% EXP [exp] | Everywhere | TOO-S13 |
| Kelp-Weave Swim Trunks | Bottom | Surf ×1.25 [surf]; Tide +10% EXP [exp] | Everywhere | TOO-S15 |
| Whirlitop Beanie | Head | Hover [field] | Markers | TOO-S16 |
| Boing-Boing Mitts | Accessory | Falling hazards bounce off; missed gags don't flatten you [twist] | Home | TOO-S23 |
| Zoomline Sneakers | Shoes | Run ×1.25 [run] | Everywhere | 5 Chase catches in Dustdevil Canyon |
| Soft-Shoe Slippers | Shoes | Sneak [field] | Everywhere | TOO-S22 |
| Holiday Knit Sweater | Top | Full speed in deep snow [terrain]; Frost +10% EXP [exp] | Everywhere | TOO-S20 |
| Paint-Splash Overalls | Bottom | Wider Coral Paintbrush; spot blank spots from farther [twist] | Home | TOO-S21 |
| Stoop-Sitter Cardigan | Top | Party gains Bond when you finish any side quest [bond] | Everywhere | TOO-S25 |
| Animator's Beret | Head | Sketch Sight [field] | Everywhere | TOO-S26 |
| Happy Accident Cape | Back | 1-in-10 lead bounces back at 1 HP, once per battle [survive] | Everywhere (→ Everywhere) | TOO-S30 |

**Pantheos (`05` 17.14)**
| Gear | Slot | Power-up | Scope | Source |
|---|---|---|---|---|
| Pilgrim's Sky Scarf | Accessory | Free Cloud Skiff rides [travel, Home]; gusts don't push you [terrain] | Home + Everywhere | PAN-S10 |
| Victor's Laurel | Head | Ink ×1.10 [ink] | Home | PAN-S12 |
| Messenger's Wingsandals | Shoes | Run ×1.25 [run]; Gale +10% EXP [exp] | Everywhere | PAN-S13 (before noon) |
| Skald's Snow Boots | Shoes | No ice slipping; normal speed in blizzards [terrain]; Frost +10% EXP [exp] | Everywhere | Skaldhall Ink Shop, 4,000 |
| Falcon-Feather Cloak | Back | Long Glide [field] (was "50% farther"); Gale +10% EXP [exp] | Everywhere | PAN-S16 |
| Falconsight Pendant | Accessory | Hidden items sparkle [sense]; Divine-types ×1.2 [spawn, Home] | Everywhere + Home | PAN-S18 |
| Reed-Linen Wrap | Bottom | Surf ×1.25 [surf]; Tide +10% EXP [exp] | Everywhere | PAN-S19 |
| Wayfinder's Star Compass | Accessory | Points to the nearest unused shrine; Skiff sails pier to pier [travel] | Home | PAN-S27 |
| Firebird Plume Cap | Head | Small glow [glow]; Blaze-types ×1.2 at night [spawn, Home] | Everywhere + Home | PAN-S29 |
| Terrace Weaver's Poncho | Top | Warm in cold places [terrain]; Verdant +10% EXP [exp]; Offerings found in pairs [twist, Home] | Everywhere + Home | PAN-S31 |
| Storyteller's Satchel | Back | 10% Offering after a won battle [loot]; riddles show the first letter [twist, Home] | Everywhere + Home | PAN-S32 |
| Lantern-Silk Sash | Bottom | Rune Ring needle 10% slower at night [ink] | Home | PAN-S36 |
| Harper's Woolen Cap | Head | Bond from walking ×1.25 [bond] | Everywhere | PAN-E16 |
| Ballcourt Hip Guards | Bottom | Brawl +15% EXP [exp]; Twindillo line ×2 at the Ballcourt [spawn, Home] | Everywhere + Home | PAN-E17 |
| Hall Archivist's Robe | Top | Riddles cross out a wrong answer; 20% chance an Offering isn't used up [twist] | Home | PAN-M14 |

**Respawn Reach (`06` X9)**
| Gear | Slot | Power-up | Scope | Source |
|---|---|---|---|---|
| Pixel Shades | Head | Pixel-types ×1.5 [spawn] | Home | RES-S09 |
| Lucky 1-Up Cap | Head | Once a day, the first Echo that would faint keeps 1 HP [survive] | Everywhere | RES-E30 |
| Retro Headset | Head | Pings hidden items, crates, chests, Fallen Stars and Gold Rings within 10 tiles [sense] | Everywhere | RES-S33 |
| Checkpoint Helm | Head | Set piece (8.3) | Home (set bonus) | RES-S24 |
| High Score Hoodie | Top | Ink ×1.10 and High Score targets 10% lower [ink, twist] | Home | RES-E10 |
| Checkpoint Mail | Top | Set piece; 5% less damage in trainer battles [battle] | Everywhere | RES-E24 |
| Checkpoint Greaves | Bottom | Set piece; Light lights a bigger circle [glow ×1.5] | Everywhere | RES-S21 |
| Speedrun Track Pants | Bottom | Gale +10% EXP [exp] | Everywhere | RES-E13 |
| Turbo Sneakers | Shoes | Run ×1.30 in RES, ×1.15 elsewhere [run] | Both | RES-S30 |
| Girder Boots | Shoes | Hop [field] | Markers | RES-E08 |
| Combo Wristband | Accessory | Brawl and Ki +10% EXP [exp] | Everywhere | RES-S22 |
| Lucky Ticket Charm | Accessory | Coins ×1.2 [coin]; cabinet tickets ×1.2 [twist, Home] | Everywhere + Home | Skin Shop, 5,000 |
| Night Guard Badge | Accessory | No Fear at night [battle]; night-only Echoes ×1.5 [spawn] | Home | RES-E14 |
| Pixel Wing Cape | Back | Long Glide [field] | Everywhere | RES-S12 part 2 |
| Boombox Pack | Back | Rhythm High Score rounds 15% slower [twist, Home]; sound moves +10% power [battle] | Home + Everywhere | RES-S31 |

**Hollowmere (`07` 13.11)**
| Gear | Slot | Power-up | Scope | Source |
|---|---|---|---|---|
| Trail Cargo Pants | Bottom | Run ×1.20 [run] | Everywhere (→ Everywhere) | HOL-S09 |
| Moon Pendant | Accessory | Tonight's moon on screen; Dread-types more on full and new moon nights [spawn, Home] | Everywhere + Home | HOL-S10 |
| Mud Boots | Shoes | Full speed in mud and reeds [terrain]; Evidence shadows in the Bog spook less [twist, Home] | Everywhere + Home | HOL-S11 |
| Snowshoes | Shoes | Full speed in deep snow [terrain]; Frost +10% EXP [exp] | Everywhere | HOL-S12 |
| Fisher's Cable-Knit | Top | Bites ×2 faster; rare fished Echoes more likely [fish] | Everywhere | HOL-S13 |
| Storyteller's Cloak | Back | Dread +10% EXP [exp] | Everywhere | HOL-S14 part 3 |
| Miner's Headlamp | Head | Small glow; hidden items glint from far [glow, sense]; Metal-types more in Redrock Mesa [spawn, Home] | Everywhere + Home | HOL-S17 |
| Lantern Pack | Back | Lantern Glow [field]; Blaze-types more at night [spawn, Home] | Everywhere + Home | HOL-S20 |
| Night-Vision Goggles | Head | Hidden Echoes in fog show as outlines [sense]; Evidence photos focus faster at night [twist, Home] | Everywhere + Home | HOL-S21 |
| Hex Star Badge | Accessory | Switch on: half as many wild encounters [enc ×0.5, toggle] | Everywhere | HOL-S22 |
| Fog-Knit Scarf | Accessory | Spirit-types more in fog [spawn] | Home (→ Home) | HOL-S23 |
| Ranger Hat | Head | Ink ×1.10 [ink] | Home | HOL-S25 |
| Hip Waders | Bottom | Wade [field]; fish from fords | Markers | HOL-S26 |
| Straw Rain Hat | Head | Evidence shadows don't flee in rain [twist]; Tide-types more in rain [spawn] | Home (→ Home) | HOL-E05 |
| Monster-Hunter Coat | Top | First photo of a new species counts as two [twist] | Home | HOL-S33 |
| Masquerade Mask, Honorary Deputy Badge | Head, Accessory | Cosmetic, no power-up | | HOL-S07, HOL-E02 |

**Midnight Marquee (`08` 14.7)**
| Gear | Slot | Power-up | Scope | Source |
|---|---|---|---|---|
| Double-Feature 3D Glasses | Head | Invisible Echoes and hidden items show in Lantern light and dark places [sense]; reveals the Saucermanta | Everywhere | MAR-S21 |
| Usher's Pillbox Cap | Head | Lantern Oil drains 25% slower [twist]; free Tram rides [travel] | Home | MAR-X01 |
| Silent-Star Bowler | Head | Title-card hints near secrets within 10 steps [sense]; Shadow +10% EXP [exp] | Everywhere (→ Everywhere) | MAR-S11 |
| Letterman Jacket | Top | Run ×1.20 [run]; Brawl +10% EXP [exp] | Everywhere | MAR-S26 |
| Lighthouse Rain Slicker | Top | Fog and rain don't shorten your view [sense]; Tide +10% EXP [exp] | Everywhere | MAR-S18 |
| Stunt Double Cargo Pants | Bottom | Stunt Fall [field] | Markers | MAR-S36 |
| Dreamwalker Pajama Pants | Bottom | Nap [field]; Mind +10% EXP [exp] | Everywhere (→ Everywhere) | MAR-S34 |
| Carhop Roller Skates | Shoes | Run ×1.40 on flat floors and roads [run]; chasers lose track faster [stealth, Home] | Everywhere + Home | MAR-S22 |
| Snowdrift Lodge Boots | Shoes | No snow slowdown or ice slipping [terrain]; Frost +10% EXP [exp] | Everywhere | MAR-S23 |
| Tiptoe Slippers | Shoes | Sneak [field]; Hushear and Burrowl ×1.25 [spawn, Home] | Everywhere + Home | MAR-E09 |
| Scream Queen Sash | Accessory | Ink ×1.10 on Fright-types [ink] | Home | MAR-S35 |
| Counselor's Friendship Lanyard | Accessory | Bond ×1.25 [bond] | Everywhere | MAR-S29 |
| Prop Master's Tool Belt | Accessory | 30% bonus item from prop crates [loot, Home]; Fix It [field] | Home; markers | MAR-S37 |
| Final Survivor Flashlight Pack | Back | No jump scares [twist]; Flash [field] | Home | MAR-X05 |
| Duskmoth Opera Cape | Back | Fright-types ×1.25 [spawn, Home]; Swoop [field] | Home; markers | MAR-S16 |
| Marquee Tee | Top | Cosmetic, no power-up | | MAR |

---

## 9. Field abilities (one consolidated list)

**Rules:**
- A field ability is used with the **field-move button** (the same button as travel moves) when a prompt appears. Abilities with no marker (Nap, Sneak, Sense) work by themselves.
- An ability **works wherever its marker is placed**. Markers are only placed in optional spots. Each realm places the markers for its own pieces, and the shared markers (Gap, Ledge) can appear in any realm.
- Gear never replaces a travel move on a required path. Abilities that build on a travel move need it unlocked first.
- Field abilities don't stack (having one copy is enough).

| Ability | Gear | Needs | Marker / where | What it does |
|---|---|---|---|---|
| **Gap Hop** (shared) | Whirlitop Beanie (as **Hover**), Girder Boots (as **Hop**), Duskmoth Opera Cape (as **Swoop**) | None | Shared **Gap** marker: 1-tile gaps in any realm (TOO's gaps, RES's yellow-and-black gaps in Girder Yard, Crate Canyon, the Deep Mine and Summit Stairs, MAR's broken bridges) | Cross a 1-tile gap. Extras: Hover also makes you drift down slowly off cliff edges; Swoop also crosses MAR's stage-rafter gaps |
| **Rooftop Dash** | Rooftop Runners | None | Rooftop gaps in Kizuna City (SAK) | Run across rooftop gaps (5 hidden chests, 2 shortcuts) |
| **Grapple Line** | Ward Watch Cloak | None | Grapple posts in Kabegaki Ward and the Rerun Archive (SAK) | Zip across long gaps |
| **Broom Hop** | Courier Broom Charm | None | Ledges, piers and short water gaps in Shiokaze Harbor (SAK) | Glide off a ledge or hop a short water gap without Surf |
| **Step Slide** | Drift Geta | None | Marked slopes on the Ichiban Steps and Final Arc Peak (SAK) | Slide straight down |
| **Long Glide** | Skyline Cape, Pixel Wing Cape, Falcon-Feather Cloak | Glide | Shared **Ledge** marker: the Skyline Ledges on Rooftop Run (CAP), 6 RES ledges, any other realm's | Glides go twice as far and land softly |
| **Dive** | Harbor Diving Boots | Surf | Bubbling spots in Halftone Harbor and Undertow Grotto (CAP) | Dive for bonus caches |
| **Wade** | Hip Waders | None | Shallow fords (HOL) | Walk across and fish from them |
| **Stunt Fall** | Stunt Double Cargo Pants | None | Yellow-X ledges on every new Marquee set; the Splicing Room | Drop down safely; in the Splicing Room a fall no longer sends you back |
| **Fix It** | Prop Master's Tool Belt | None | Sparkling broken props (MAR, 6 shortcuts, MAR-S37) | Repair the prop |
| **Flash** | Final Survivor Flashlight Pack | None | Any chasing Echo in the Marquee | Stun it for 5 seconds (10-second cooldown) |
| **Nap** | Napping Nightcap, Dreamwalker Pajama Pants | None | Any bench or bed, any realm | Skip time (2.5) |
| **Sneak** | Soft-Shoe Slippers, Tiptoe Slippers | None | Anywhere (hold the walk button) | Chase runners, chasing Echoes and patrols don't react until you're 2 steps away; sound-hunting Echoes (Burrowl, Hushear lines) can't hear you |
| **Sketch Sight** | Animator's Beret | None | Anywhere | Hidden items, painted doors and Redactor tape sparkle |
| **Lantern Glow** | Lantern Pack | None | Dark places | Counts as Light for seeing in the dark, like the Night Lantern (HOL-S03) |
| **Hex Star switch** | Hex Star Badge | None | Anywhere | Toggle half as many wild encounters |
| **Gravity Flip** | Sentinel Flight Suit | None | The Sentinel's gravity panels (CAP) | Panels flip instantly |
| **Roll Out** (move, not gear) | An Echo that knows Roll Out | Roll Out | Marked Frostpeak slopes (HOL-S12) | Roll down the slope; counts for Tsuchibun → Rollsnake |

**Passive senses** (work on their own while worn): Pilot Goggles (Neon Hangar), Newsie Cap ("!" over rare Echoes, CAP), Gumshoe Trench Coat (Gutter Alley), Patchwork Cargo Pants (beep), Falconsight Pendant (sparkle), Retro Headset (ping), Miner's Headlamp (glint), Silent-Star Bowler (title cards), Night-Vision Goggles (outlines in fog), Double-Feature 3D Glasses (invisible Echoes in the dark), Lighthouse Rain Slicker (clear view in fog and rain), Paint-Splash Overalls (blank spots, TOO).

**Not gear, but related key items:** the **Cardboard Box** (RES-E29: stand still and wild Echoes can't see you), the **Ring Gun** (RES-E12, Science Arcade only), the **Coral Paintbrush** (TOO-M04), the **Hoverbike** (CAP-S26, 15.1).

*Merged:* Hover, Hop and Swoop all cross the same shared 1-tile Gap marker (each keeps its own name and extra). The two Long Glides and the Falcon-Feather Cloak's "glide 50% farther" are one Long Glide (twice as far). The two Naps are one Nap. Soft-Shoe and Tiptoe Slippers both give Sneak.

---

## 10. Moves: tags, statuses, tutors and the Bindery

### 10.1 Move tags
Each move in the move data can carry these tags. Counters and Ascensions check them.

| Tag | Meaning | Moves with it (from the story files) | Checked by |
|---|---|---|---|
| `sound` | A sound or music move (music-note icon) | Starlit Song, Torch Song, Ka-Boom, Sonic Cry, Beat Drop, Echo Verse, Bass Boom, Hype Chorus, Shriek, Howl, Organ Dirge, Name Call, Mirror Call, Showstopper, Roar of the Crowd, Buzz Saw Hum, Ring Ring, Lullaby | Utawing (a Radiant-type in the party that knows one), Tuneblob, Rhymebird, Silencale (wins *without* them); **Earplugs** (held: immune to sound moves, CAP-E16); **Boombox Pack** (+10% power); MAR's Montage "Backlot" cut (sound moves fail) |
| `fear` | Can cause Fear | All Dread and Fright moves that cause Fear, plus Jump Scare, Boo! and Dread Gaze | Tinglepede (counts hits on its side, even when the move targets a partner) |
| `selfFaint` | The user faints | Grand Kaboom (and any other user-faints move) | Bakuzura's Self-KOs (6.2 #11) |
| `holdBack` | Leaves the target at 1 HP; never makes it faint | Fender Tap | Fenderbug's 1-HP restores (Roz Tread's Demolition Derby, MAR-E10) |
| `spin` | A spinning move | (existing list in `04`) | Whirlspin's Spin Tally |
| `drain` | Drains HP | Leech Bite and others | Drain Tally (HOL-S06) |
| `field` | Can also be used outside battle | Surf, Roll Out | Surf Tally (one ride = one use); Rollsnake |
| Category: physical / special / status | Already in the battle engine | | Towerpuff (physical finish), Shiftsalm (status moves used) |

### 10.2 Statuses
- **Fear** (from `GAME_DESIGN.md` Section 7): the Echo skips its next turn. **Jump scare:** in the Marquee, if the Lantern is out when a battle starts, your lead gets Fear on turn 1. Fright-type leads are immune to the jump scare. Things that stop or clear Fear: the Final Survivor Flashlight Pack (no jump scares), the Night Guard Badge (no Fear at night, Respawn Reach only), Lastlight's lantern in the Bogeyreign battle, and **Happy Thought** (heals 1/4 HP and clears Fear from the user).
- **Asleep on purpose:** **Lullaby Tea** (MAR-S34; Concessions, 400) puts one of your own Echoes to sleep for 2 turns, for Napsloth, Podling and Dozeclaw.
- **Evasion raised** (Vanishire, MAR-E11) means its evasion stat is above normal at the level-up.

### 10.3 New tutor moves, and where they're taught
**Backup rule:** every tutor move that an Ascension needs is also taught at **the Bindery** (Old Spine, PRO-E01; first lesson free, then 2,000 coins) **once you've met its original tutor**. The Marquee's moves are also backed up by **Understudy Ophelia** in the Lobby (MAR-E11). This turns SAK, CAP, TOO and HOL's separate "add to the Bindery" requests into one rule.

| Move | Type | Needed for | Tutor (realm, quest) | Backup |
|---|---|---|---|---|
| Starlit Song (`sound`) | Radiant | Hanegaroid → Utawing | Voice Coach Hibiki, SAK-E14 | Bindery |
| Grand Kaboom (`selfFaint`) | Blaze | Bakuzura → Daibakuzura | Fireworks Master Dondon, SAK-E16 | Bindery |
| Just a Punch | Brawl | Ippanmo's own move | Ippanmo knows it (SAK-S29) | |
| Fourth Wall | Toon | Mercalotl → Quipster | Stan Quipley, CAP-E12 (1,500) | Bindery |
| Shrink Down | Metal | Pipshrew → Shrinkshrew | Professor Teeny, CAP-E13 | Bindery |
| Ember Rise | Blaze | Flareamander → Pyromander | Chief Hydrant, CAP-E14 | Bindery |
| Chain Lash | Shadow | Hellglide → Necrosquirrel | Mags McCoy, CAP-E15 | Bindery |
| Sonic Cry (`sound`) | Gale | Shriekgale → Sonicrest | Dee-Dee Decibel, CAP-E16 | Bindery |
| Torch Song (`sound`) | | Morphlet → Tuneblob (or Ka-Boom) | Ivory Ike, TOO-S10 (a Ballpark Peanut per lesson) | Bindery |
| Huff and Puff | | Puffyena → Blowhouser | Mabel Mortar, TOO-E17 (3 Bricks per lesson) | Bindery |
| Snatch | | Basketbadger's Items stolen | Ranger Rosalind, TOO-E18 | Bindery |
| Grant Wish | | Wishvixen → Cosmovix (3 uses) | Auntie Wishwell, TOO-S19 (also a Lampkit-line level-up move) | Bindery |
| Pathcutter, Pestle Pound, Jade Downpour, Anvil Drop | Metal, Toon, Tide, Metal | No Ascension | TM-scrolls, PAN-S23, S30, S34, E10 (each scroll teaches once) | |
| Beat Drop, Echo Verse, Bass Boom, Hype Chorus (`sound`) | | Lyrebeat → Rhymebird | MC Mixtape, the Beat Floor, RES-E15 (1 Pixel Ink each, any time) | Not needed (always open) |
| Chain Yank | Brawl | No Ascension | Master Ruo, RES-S23 (1 Pixel Ink) | |
| Bow | Brawl (status) | Brookbeak → Torrentkap (30 uses) | Oyakata Gen, HOL-E05 | Bindery |
| Roll Out (`field`) | Stone | Tsuchibun → Rollsnake | Lise Abegg, HOL-S12 | Bindery |
| Surf (battle move, `field`) | Tide | Damneck → Basinsaur (50 uses) | Esperance, HOL-S28 | Bindery |
| Warning Cry | Spirit | No Ascension | Nuala O'Dea's manual, HOL-E10 | |
| Organ Dirge (`sound`) | | Arianight → Crescendusk | Organist Marguerite Pell, MAR-S16 | Ophelia; Bindery |
| Mirror Call (`sound`) | | Hivegleam → Swarmglass | Honoria Glass, MAR-E11 | Ophelia; Bindery |
| Happy Thought | Toon | Puffsquish → Stompuff | Marshall Puffington, MAR-E11 | Ophelia; Bindery |
| Name Call (`sound`) | | Bioscarab → Waitroomor | Ms. Delphine Waite, MAR-E11 | Ophelia; Bindery |
| Showstopper (`sound`) | | Chompetal → Floracroon | Petunia Vine, MAR-E11 | Ophelia; Bindery |
| Vanishing Act | | Unseenewt → Vanishire (raises evasion) | Clarence Vane, MAR-E11 | Ophelia; Bindery |

Existing Bindery moves stay: Clone Dance, Bubble Blow, Repulse Beam, Rev Up, Mind Spark, Calm Focus.

---

## 11. Fishing

- **The Old Rod** (key item) is given by **Grandpa Tsuri** at the Hidamari Hill pond (SAK, from the start: he lends it after his first line) **or by Gizzard** at Ink & Bait (HOL-S13), whichever you meet first. Sakuraden's fishing-only Echoes (Tsurikko, Shizupuff, Syncotl) need it early, so Tsuri must give it. If you already have one, the second giver gives 5 Fine Ink instead (Gizzard still gives the Fisher's Cable-Knit).
- **How to fish:** face water and press the action button twice to cast (in Hollowmere, the Lens button). When the line wiggles, press again. A hooked Echo starts a normal wild battle at that spot's level band.
- **Catching twists still apply.** In Hollowmere you get **one free photo** for reeling it in, then two more as it splashes around (Evidence). Everywhere else, the realm's own twist applies as normal.
- **Fishing spots:** every water tile marked as a spot in a realm's tables, including Hidamari Hill pond, Shiokaze Bay (out past the pier, while Surfing) and the Neon Hangar coolant pool (SAK); Gigglesburg Pier (TOO); Ebb Cove (PAN); the Harvest Hollow pond and Checkpoint Keep's moat (RES); Loch Morrow, Mizuhashi, the Billabong, the Sealsong Caves, Gloomwater Bog, the Steamwood and Hip Waders fords (HOL); and any spot the Marquee marks (Camp Lost Pines is a fishing camp).
- **Bite speed** multiplies: the Fisher's Cable-Knit (×2) and RES's **Fishing Rod upgrade** at the Harvest Hollow Fish Tank (500 coins, "bites come faster": ×1.5).
- **Fish items** (Pixel Minnow, Bit Bass, Glitch Carp at night, RES) are items, not Echoes. They count as "fish" for Bundlet → Bundlebloom (RES-S16).

*Added:* SAK used fishing but named no rod; Grandpa Tsuri now gives it. RES's "Fishing Rod upgrade" upgrades the same Old Rod.

---

## 12. Trades, gifts and releasing Echoes

### 12.1 Trades
- There's no second player. **Round-Trip Trade** NPCs trade an Echo away and straight back: **Barter Bea** (Rift Gate, PRO-E02), **Swap-Shop Sally** (Sparkton, CAP-S06) and **Dr. Vance's Aquarium Loan** (Graylight Aquarium, MAR-S17, for any Echo).
- A round trip counts as **"traded"** for every trade Ascension: Armogolin (Equivalence Scale), Twintortle (Clone Gene), Tankrage, and the older trade lines. The held item is checked at the moment of the trade.
- The Echo comes back with the **same nickname, Bond, counters and Marks**. Nothing is lost.
- Gear can never be traded (8.1).

### 12.2 Gift Echoes
- A gift Echo counts as caught in the realm that gave it, at the level its quest says. Some gifts only appear if you don't own one already (Kabebit SAK-S11, Cadepup HOL-E11, Kipkip SAK-S07).
- Gifts may start with Bond or counter progress as their quest says (Ovalpuff starts at 3 of 10 side quests; Skyleaper and Glidget start with hearts).
- Gift Echoes can't be released (12.3).

### 12.3 Releasing Echoes (the Free Dock)
- **Where:** the **Free Dock** in the Drowned Arcade, run by Diver Marlow, opens in RES-E25 and stays open.
- **What:** any Echo **caught in Respawn Reach** can be set free there. It returns to its home area, and you'll see it wave when you pass.
- **Safety rules:** the Free Dock won't release the **starter, a Paragon, a Sovereign, a gift Echo or the last Echo in the party**, and it asks twice ("Really set it free? It'll be happy. Will you?").
- Each release adds 1 to `RES_RELEASED` (Diveatee → Guardatee at 7). An Echo's held item and gear-style keepsakes go back to the bag first.
- No other realm has a release point yet. If one is added, it uses these same safety rules.

---

## 13. New Game+ (Respawn Reach)

- **Opens:** after `CREDITS_DONE` and `RES_SHARD`, at the pedestal on top of Continue Spire ("NEW GAME+? (RESPAWN REACH)"). Choosing it sets `RES_NGPLUS`.
- **Nothing resets.** You keep every Echo, item, gear piece and flag. Only Respawn Reach changes.
- **What it adds:** rematches with all four RES Chapter Masters (Late teams +8 levels, plus one new Echo each: Zip adds Goldmoa, Bex adds Kegtyrant, Pix adds Armadasquid, Lyle adds Arsenacham), Formation's Endless mode, and tougher Undo, Hotfix and raids.
- **NG+ Ascensions:** Mothersquid → Armadasquid (10 Endless waves with no misses, right away), Arsenacham → Omnicham (beat all four NG+ rematches), Boonraven → Escaraven (10 no-heal wins in a row, counted only after `RES_NGPLUS`).
- Other realms may add their own NG+ the same way later (a pedestal, a flag, rematches). It never changes another realm.

---

## 14. Rematches, one-time encounters and one-off battle rules

### 14.1 Rematches
| Rematch | Realm | When |
|---|---|---|
| Rerun Remote (gear) | SAK | Any beaten Sakuraden trainer, once per in-game day, at your current tier |
| Archive Pass (Rerun Archive) | SAK | Daily battle dungeon |
| Game-Night Gwen | TOO | By Pageturner call (team +10 levels) |
| Doctor Fiddlesnoot | TOO | Every Monday |
| NG+ Chapter Masters | RES | After `RES_NGPLUS` |
| Crystal Wyrm raid | RES | Every Friday night |
| Premiere rematches (Lv 75) | MAR | Weekly, Premiere Pass (MAR-X05) |
| Shiver Screening, Demolition Derby | MAR | Once per night |

### 14.2 One-time Echoes
**Rule (one for every realm):** a one-time Echo that faints instead of being caught **returns at the next daily reset**. This covers Cuneibull and Primordrake (PAN), Ippanmo and Omotekura (SAK), Telepakari, Bulldozhorn and Vinewraith (CAP), and the Marquee's Mudwarden, Saucermanta and Portrapuss (whose file notes said "after MAR-X05" or "weekly"; they now return the next day too, so a young player never loses a one-of-a-kind Echo).

### 14.3 One-off battle rules
These are scripted for single battles. The engine needs a small hook for each (a per-battle rule ID).

| Rule | Battle | What it does |
|---|---|---|
| Rival's Respect (existing) | SAK red-headband Echoes | Ink is greyed out; win a fair 1-on-1 duel and it joins. Gear never changes this |
| Stand By | Inspector Hiatus, SAK-S13 | Each of your turns, one random Echo of yours skips its turn unless it holds an item |
| Red Pen | Proofreader Prim, CAP-S45 | The move you just used can't be used next turn; four different moves in four turns drop her Defense and Will sharply |
| Underdog | Bell Belinda, RES-S22 | Jabrat-line Echoes love an underdog fight |
| Slow and heavy | Master Ruo, RES-S23 | His Echoes always move last but hit hard |
| Patches | Hotfix, RES-S29 / RES-S33 | Your strongest move loses a third of its power for 3 turns (S29); every 3 turns a random move of yours greys out for 2 turns (S33) |
| Slow start | RES-S30 | Every Echo is slowed for the first 2 turns |
| On the beat | RES-S31 | Moves used on the beat get +10% power, both sides |
| Fact-Check | Agent Verity, HOL arc | Using the same move two turns in a row fails ([DISPUTED]) |
| Churning and Call a Voice | Primordrake, PAN-M14 | Primordrake gains Churning each turn; each Welcome Token gives one "Call a Voice" (lowers Churning by 2, heals your lead a little). It can be Inscribed once Churning is 0 |
| Look Away | Saucermanta, MAR-S21 | A battle command that replaces a move: your Echo skips its attack, the Swallow misses, and Saucermanta's Defense drops |
| The Montage | MAR-X04 | Every 2 turns the floor cuts to a different set with its own effect (no sound, sand, fog, snow, static, dark) |
| Fear-only | Percival's Shiver Screening, MAR-E07 | His Echoes only use Fear moves |
| Fender Tap only | Roz Tread's Demolition Derby, MAR-E10 | Her Echoes only use Fender Tap |
| Lastlight | Bogeyreign, MAR | Her lantern heals 10% and clears Fear from your lead each turn |

---

## 15. Other small systems

### 15.1 Riding
The **Hoverbike** (Grandma Revva, CAP-S26) can be ridden on Capeworth's streets, the bridge, the harbor road and Mayhem Isle's Boardwalk. Riding steps are counted separately (6.2 #29; a little wheel icon on the Diary). Other realms have no rideables yet.

### 15.2 Lorebook pages added by the expansions
| Page | Opens | Shows |
|---|---|---|
| **Wardrobe** | From the start | Section 8 |
| **Calendar** | First look at the Noticeboard (PRO-E04) | Date, weekday, time, moon, weather. Each item in 2.7 adds its lines (MAR's Showtimes page is this page) |
| **Training Diary** (tab on each Echo) | From the start; rows open as in 6.1 | Section 6.2 and 6.3, plus the READY! badge |
| **Records** | Stat Tracker (RES-S10), or the first player counter explained | Section 6.4 |
| Realm extras | As each file says | Folklore Field Journal (HOL-S14), Morphwell Map (TOO-E19), Hearth Map (PAN-E19), House Card (MAR-E13), and the others |

### 15.3 Pageturner calls
Every call from any contact counts toward Ringeye's 10. The expansions add contacts in every realm (SAK, TOO 12.11, PAN 17.11, RES, HOL 13.10, MAR).

### 15.4 Offerings (PAN, used by other realms' items)
Offering Ascensions need the evolving Echo to **lead the party** when the Offering is made at the named shrine. The Offering is used up and no shrine Echo appears that time. "Offer, then level up" means its next level-up after that Offering. **Give** (from the Pouch) hands an Offering straight to one Echo. The Offering Ledger tracks both (6.2 #37).

---

### 15.5 Challengers, the Journal and Seal requirements (owner rule, 2026-11-29)
- **Challenger Echoweavers.** NPCs with a team show a small red dot over their head until beaten. A Challenger looks straight ahead (2 to 5 tiles, stopped by anything solid or another person). If the player steps into that line, a "!" pops up and the battle starts. Talking to one starts the battle too. Beaten Challengers say an "after" line and stay beaten (`TR_<id>` flags). Losing sends the player to the last rest point, as with any loss. Built in `game/js/world.js` (`TB.trainerNpc`, `TB.trainerChallenge`).
- **People and Echoes move.** Townsfolk wander, pace or walk small routes; some look around. On outdoor routes about two thirds of unbeaten Challengers turn to look around or pace a short lane, so a line of sight can sweep across the player: if it lands on the player the "!" pops up and the battle starts. Shopkeepers, nurses, story NPCs and anyone guarding a door or narrow path stay put, and nobody walks onto a door, warp, sign or the only way through. Everyone is back in their usual spot each time the player enters the area, and people stop walking while the player is close. Echoes in the world stand on the ground and hop instead of floating. Built in `game/js/npcwalk.js`.
- **Rest points.** Every arrival route has a rest point beside its Rift Gate (Sakuraden: Gate Keeper Ryo), so a loss before the first inn does not send the player back to another Realm.
- **Seal requirements.** Every Chapter Master first hands over a list of required tasks (Sakuraden: Hayate's Training Scroll with four stamps), then a gauntlet of 3 to 4 of the Master's people, then the Master. The list shows in **Menu > Journal** with a counter for each task.
- **Seal level ladder (Early tier).** Gauntlet teams sit about 3 to 4 levels below the Master's ace, and each Seal in a Realm is about 4 levels above the one before. Sakuraden: aces at Lv 20, 24, 28, 32.
- **Playtest bot.** `node tools/playtest.js` checks that every door, warp, NPC and sign on every map can be reached, and plays the built Seals with a bot (`--starter`, `--team`). It reports every battle and loss.

## 16. Item name clashes

| Clash | Decision |
|---|---|
| **Moon Charm** (CAP-S31: use on Dialchin at night → Wolfchin) and **Moon Charm** (MAR-S24: use on Blizzarine at midnight → Yukimantle) | **One item with both uses.** Sources: Stargazer Sol (2,000 coins) and Grandmother Setsu (one more each full moon) |
| **Calm Tea** (CAP: heals, cures Confusion) and **Calming Tea** (TOO: cures Burn and Confusion) | **One item, "Calming Tea"**: heals a little and cures Burn and Confusion. Sold at Healing Inns (300) and Old Kettlebrew's stall (200) |
| **Winged Sandal** (PAN evolution item) and **Messenger's Wingsandals** (PAN gear) | Different items with different icons (PAN 17.18) |
| **Trident Shard** (CAP, Reefmonarch) and **Trident Shell** (PAN, Surgallop) | Different items. Give them clearly different icons (a blue shard and a spiral shell) |
| **Hand Mirror** (HOL, Gazecoil) and **Brass Hand Mirror** (PAN, key item) | Different items. Keep "Brass" in the PAN name |
| **Calm Tonic / Wild Tonic** (MAR), **Calm Draught / Wild Draught** (HOL) | Different evolution items for different lines. Keep the names as they are |
| **Keen Lens** (SAK) and **Keen Feather** (CAP) | Both held, both raise the critical-hit rate. They don't stack (held items are one per Echo anyway) |
| **Spark Seal** (CAP, Dr. Volta) and **Spark Seal** (HOL, Dr. Galvani) | Two Seals had one name. Capeworth keeps the **Spark Seal**; Hollowmere's is now the **Storm Seal** (Galvani's Stormtower and thunderstorm forecast). Changed in `07`, the bible, the game and the art prompts on 2026-12-01 |
| **Key Seal** and **Boss Key Seal** (RES, Dungeon Master Lyle) | One Seal with two names. It is the **Boss Key Seal** everywhere (it also gives the Boss Key) |
| **Ember Rise** (CAP move) | DONE: the move that was too close to a famous hero catchphrase is now **Ember Rise** in `capeworth.py`, `ROSTER.md` and `03` |
| **Training Diary / Blooper Book / Stat Tracker** | Kept as items; all open the same Diary (Section 6) |
| **Streak Board / Labor Cord / Streak Bell** | Kept as items; all read the same win-streak counter |

---

## 17. Conflict log

| Topic | What the files said | Decision |
|---|---|---|
| Gear menu name | "Wardrobe" page or tab in every file; the engine has Menu > Wardrobe | **The Wardrobe**, one screen, open from the start; each realm's keeper quest introduces local gear |
| When the Wardrobe opens | SAK after SAK-M01, CAP-S13, PAN-S10, RES-S09, HOL-S09, MAR-S09 | From the start (engine already does this); keeper quests give gear and dyes |
| Full suits | SAK "Full Outfit", CAP "full suit" | **Full suit**, fills Top + Bottom |
| Stacking | CAP: add. TOO, PAN, RES: same kind never stacks. SAK, HOL, MAR: different slots stack | **Same kind multiplies across slots** (matches `gearFx`), with caps |
| Realm scope | CAP: home unless marked. Others: everywhere unless marked | **One principle** (8.2), every piece tagged |
| Gear in battle | CAP, MAR: never changes battle stats. RES, TOO: small battle effects | A short allowed list (8.4), all off in Trials and the Anthology |
| Losing gear | Most: can't be sold or lost. RES: Suki re-sells lost or sold gear | Can't be sold or lost; spares exist for missed pieces |
| Dyeing | SAK 300 coins, 4 colors. CAP 200 coins, 6 colors | 200 coins, 8 colors, any keeper |
| Counters | Training Diary (SAK), Blooper Book (TOO), Stat Tracker "Stats tab" (RES), single tallies (CAP, PAN, HOL, MAR) | **One Training Diary tab** per Echo; the books and tallies open rows |
| "Hit" vs "damage" | SAK: wins without taking damage. RES: wins in which it was never hit | One counter: took no damage from a foe's move |
| `ALIGN` | Bible: only in Capeworth. SAK and TOO: moves there too, ±30 thresholds | **Every realm**, ±30 everywhere |
| Kind / harsh | RES only | Separate tally, not `ALIGN` |
| Split priority | SAK: held item and grief win. HOL: max Bond first. CAP: Dialchin order. PAN: ask | **Ask the player** everywhere, with "Not now" |
| Bare "Level up" stages | PAN and HOL: numbers. CAP: Lv 50+. TOO, RES, MAR: next level-up | Parity-level rule (5.4) |
| Night | RES: 8 PM to 6 AM. PAN: dawn 05:00 to 06:59 | Night 20:00 to 04:59; day 05:00 to 19:59 |
| Midnight | MAR-E01: "12:00 to 12:59" | 00:00 to 00:59 |
| Daily reset | RES: 6 AM. Noticeboard: dawn | 05:00 |
| Weather caller length | CAP, HOL: one hour. PAN: until 18:00 | One hour, once per day per caller |
| Rain vs thunderstorm | PAN: rain includes thunderstorms | Every realm; also blizzard counts as snow |
| Moonless night | HOL: same as new moon | Every realm |
| Calendar | MAR: follows the real calendar; HOL: same calendar for every realm | Real date + forward-only offset, Grandpa Wren's oven clock |
| Naps | TOO: dawn, day, evening, night, any bench or bed. MAR: dusk, midnight, 3 AM, dawn, Marquee benches | One seven-choice Nap, any bench or bed, every realm |
| Glides | CAP and RES: Long Glide ×2. PAN: 50% farther | One Long Glide, ×2 |
| Gap crossers | TOO Hover, RES Hop, MAR Swoop | One shared Gap marker, three names |
| Fishing | HOL: Old Rod from Gizzard. SAK: fishing with no rod named. RES: a rod upgrade | One Old Rod, from Tsuri or Gizzard; RES upgrades it |
| One-time Echo respawns | PAN: next day. MAR: after MAR-X05 or weekly | Next daily reset, everywhere |
| Tutor backups | SAK, CAP, TOO, HOL each asked the Bindery separately; MAR used Ophelia | One backup rule (10.3) |
| Wild stages | CAP: plain-level stages only | Every realm |

**Realm files to update when next edited** (wording only; the rules above already apply): SAK 13.2 (Grandpa Tsuri gives the Old Rod), SAK 13.5 and 13.7 (scope of the Hachimaki, Ronin Hat and Beanie; split priority), CAP 19.2, 19.9 and 19.15 (stacking, scope of the Pants and Sneakers, Dialchin ties), TOO 12.12 (stacking, scope of the Carpetbag and Cape), PAN 17.5, 17.13 and 17.18 (stacking, weather length), RES X4, X9 and X10 (stacking, 6 AM reset, Suki's re-sell, night hours), HOL 13.11 and 13.13 (scope of three pieces, Keenwisp "checked first"), MAR 14.7, 14.10 and MAR-E01 (scope of the Bowler and Pants, the midnight typo, one-time respawns), bible Section 8 (`ALIGN` row).

---

## 18. To build in the engine (priority order)

The top of the list unblocks the most story. Built so far (2026-12-01): gear in `game/js/style.js`, #22 (every Realm's layout), and parts of #8 (`ALIGN` in Capeworth), #12 ("Use a X" item Ascensions) and #18 (per-battle rule hooks such as `duel`, `sovereign`, `onTurn` and `inkGate`). The rest is not built yet.

1. **Game clock and calendar.** Device date and time plus a forward-only story offset; the time windows (2.2); weekdays and dates; daily (05:00), weekly (Monday) and monthly resets; never-backward protection; Grandpa Wren's oven clock.
2. **Ascension checker.** One function that reads every condition at the moment of a level-up, an item use or a trade (time, weather, place tags, moon, Bond tier, held item, party, `ALIGN`, counters, Marks); "right away" triggers; the **"which way?" prompt** with "Not now" when two paths qualify; parity levels for bare "Level up" stages.
3. **Per-Echo counters and Marks (the Training Diary).** All 55 counters in 6.2 and the Marks in 6.3, stored on the Echo from capture, ticking only in the party, kept through trades; the Diary tab with hidden and opened rows; the READY! badge.
4. **Moon phase.** Computed from the date; full-moon and new-moon nights; blood moon while on a Marquee island; "once per full moon" refreshes.
5. **Weather.** Daily roll per realm area, fixed-weather places (3.3), indoor rule, rain ⊇ thunderstorm and snow ⊇ blizzard, callers with the one-hour rule and daily limit.
6. **Place tags on maps.** Dark, sandy, cave, cold, forest, graveyard, house, near water, Surfing, and named places for "level up at" checks (Section 4).
7. **Gear upgrade in `style.js`.** A full-suit slot rule (Top + Bottom), a per-effect `scope` (home or everywhere) checked against the current realm, the new effect kinds (8.5) inside `gearFx`, stacking caps, switching gear off in Sovereign Trials and the Anthology, set bonuses, dye colors, the Two-Sided Cape flip, and all 105 expansion pieces in `TB.GEAR`.
8. **`ALIGN` everywhere.** A global meter (-100 to +100) with tagged choices in any realm, the ±30 checks, the daily Hotline and Mischief Board, the weekly Cheer & Jeer Board, and the gear modifiers; plus the separate kind and harsh tallies.
9. **Move tags and Fear.** `sound`, `fear`, `selfFaint`, `holdBack`, `spin`, `drain`, `field` tags in the move data; the Fear status (skip a turn); the jump-scare check; Earplugs; Lullaby Tea.
10. **Field-ability framework.** The field-move button prompt, marker tiles (shared Gap and Ledge markers plus realm markers), and each ability in Section 9, starting with **Nap** (it uses the clock offset and helps every timed Ascension).
11. **Bond tiers.** Low, high and max as in 5.7; Bond loss on fainting; Bond-gain multipliers from gear and held items.
12. **Held and used evolution items.** Consume on "use", keep on "holding" except food; form items that are never used up; Dialchin's Busy Signal.
13. **Tutor unlocks and the Bindery list.** A "met this tutor" flag per move, so the Bindery's list grows (10.3); Ophelia's Marquee list.
14. **Lorebook pages.** Calendar (with lines opened by each item in 2.7), Records, and the Diary tab.
15. **Fishing.** Old Rod key item, cast and bite, fishing-spot tiles with level bands, bite-speed multipliers, Hollowmere's free photo.
16. **Round-Trip Trades.** Barter Bea, Swap-Shop Sally and the Aquarium Loan, with trade Ascensions and held-item checks.
17. **Free Dock releasing.** RES-caught check, safety rules, double confirm, `RES_RELEASED`.
18. **One-off battle rule hooks.** A per-battle rule ID with the effects in 14.3, plus extra battle commands (Look Away, Call a Voice).
19. **Rematch scheduling and one-time respawns.** Daily, weekly and nightly rematches; one-time Echoes return at the next daily reset.
20. **New Game+ for Respawn Reach.** The Continue Spire pedestal, `RES_NGPLUS`, rematch teams +8, Formation Endless, NG+-only counters.
21. **Riding.** The Hoverbike as a rideable with its own step counter.
22. **Realm layout for each new Realm.** Arrival route with a rest point and 4 Challengers, a busy first town (about 10 buildings to enter, NPC battles, 4 errands), and for every Seal the Journal task list and gauntlet. Pattern and code: `game/js/sakuraden.js`; designs: the "Realm layout" section at the end of each Realm file.

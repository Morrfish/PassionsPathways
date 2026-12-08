# 07 — HOLLOWMERE: The Cryptids & Monsters Realm

_First draft. Follows `00_STORY_BIBLE.md`. Realm code **HOL**. Signature type: **Dread**._

---

## 1. Realm overview

Hollowmere is the Realm that grew from every campfire story, every "my cousin's friend saw it," and every photo that was *almost* in focus. It is foggy, piney and cozy. Porch lights glow. Something always rustles just past the trail.

The Realm's heart is the **Mystery Taleshard** (dark blue, with fog swirling inside). It doesn't make Hollowmere scary. It makes it *unexplained*. As long as the Taleshard is safe, there is always one more thing in the woods that nobody can quite prove.

**The Redactor plot in one line:** Admin Shush wants to explain everything away, so that there is nothing left in the dark. Without its mysteries, Hollowmere's cryptids start turning into blank sketches labeled "JUST A LOG" and "PROBABLY A BEAR."

### How people talk here
Campfire storytelling ("Now, this happened on a night a lot like tonight..."), small-town gossip, "I swear I saw it!", blurry-photo jokes, and lots of hot cocoa. Everybody has a sighting. Nobody has proof.

### Map

| # | Place | What's there |
|---|---|---|
| 1 | **Fogbank Crossing** | Where the Margin lets out: a lonely bus shelter in the fog with a flickering Rift Gate sign. "Next bus: eventually." |
| 2 | **Pinecrook** (town) | Log-cabin town in the pines. The **Sighting Diner** (Wall of Fame), **Ranger Station** (Chapter Master 1), the **Snug Bear Inn** (Healing Inn), **Gizzard's Ink & Bait**, the town hall with its "312 Sightings and Counting" sign, and **Lamplight Lane**, the old street of gas lamps (landmark: Glowmoth) |
| 3 | **Route H1: Whispering Pines** | Pine trail between Pinecrook and Morrowby. Side path to **Gloomwater Bog** (the swamp) and Coyle Goat Farm |
| 4 | **Morrowby** (town) | Fishing town on the west shore of **Loch Morrow**. The **Fogg Institute of Lochology** in the old boathouse (Chapter Master 2), the **Morrowby Lighthouse**, the **Dive Bell Dock**, the Kettleby barn |
| 5 | **Loch Morrow** (landmark) | A huge dark loch, usually covered in fog. Landmark at night: Nessaur. Under it lies **Old Morrow**, the sunken city |
| 6 | **Route H2: Gloaming Gorge** and **the Silver Bridge** (landmark) | A tall old silver-painted bridge over a river gorge, haunted by red-eyed moths (landmark: Pleasantwing) |
| 7 | **The Pine Barrens** | Sandy, scrubby pine wilderness to the east. **Thirteen Pines** homestead, the **"Weather Station"** (Redactor hideout), and **Ember Crater**. Landmark at night: Pinewing |
| 8 | **Gravenhollow** (town) | Crooked village on the north crag above the loch. **Castle Nocturne** (Chapter Master 3), and the castle's **Stormtower**, home of the **Castle Lab** (Chapter Master 4, landmark: Reanimator) |
| 9 | **Barrow's Rest and Frostpeak** (landmark) | A campfire camp at the trailhead, then a snowy mountain. All of Frostpeak counts as the Sasquatchet landmark. The summit needs Climb |
| 10 | **Old Morrow** (dungeon) | The town before the town: a sunken city of drowned streets, a bell tower and the **Dream Hall**, reached by the Dive Bell. Cthaloth sleeps below it |

### Connections
- The Margin's Rift Gate opens at **Fogbank Crossing**. Pinecrook is down the **Old Logging Road** (wild Echoes, four Challengers). *(Layout rule 2026-11-29: see "Realm layout" at the end of this file.)*
- Pinecrook → Whispering Pines → Morrowby → (boat or Surf) → Gravenhollow. Morrowby → Gloaming Gorge → Silver Bridge → the Pine Barrens. Pinecrook → north trail → Barrow's Rest → Frostpeak.

### Weather and time (needed for Ascension)
- **Fog** is common in Morrowby and on Loch Morrow (most mornings, and any time Fergus blows the Fog Horn, see HOL-S04). Lochling Ascends in fog.
- **Thunderstorms** roll over Gravenhollow often, about one in three in-game days (Stitchit Ascends in a thunderstorm). Dr. Galvani's barometer in the Castle Lab forecasts them.
- **Night** matters for Lamplight Lane, Loch Morrow and the Pine Barrens.

### Wild Echoes
| Area | Echoes |
|---|---|
| Whispering Pines | Mothlet, Hoofkit, Chupip, Fawnling, Questlet |
| Gloomwater Bog | Chupip, Spinechupa, Ripplet, Spongelet |
| Loch Morrow and Morrowby shore | Ripplet, Lochling, Ottskip |
| Silver Bridge and Gloaming Gorge | Mothlet, Glowmoth (night), Pleasantwing (rare, night) |
| The Pine Barrens | Hoofkit, Pinewing (night), Chupip, Chupacabrix (night, rare) |
| Gravenhollow and the Stormtower | Stitchit, Boltneck, Glowmoth |
| Frostpeak | Gleipup, Shagfoot (rare, only seen in fog) |
| Old Morrow | Lochling, Nessaur, Plesiosovran (rare) |

Footling-line Echoes are not common in the wild. Shagfoot sightings on Frostpeak are rare and *very* blurry.

### Level scaling (used for every battle in this file)
- **Tier by `SEALS`:** T1 = 0 to 5, T2 = 6 to 11, T3 = 12 to 17, T4 = 18 to 24.
- **Chapter Masters:** use the tier table in each Master's entry, then **add +2 levels for each Hollowmere Seal you already hold** (so whichever Master you fight fourth is +6).
- **Grunts, Admin Shush and Sage:** levels are written for T1. Add **+12 (T2), +24 (T3), +34 (T4)** and use the next Ascension stage where the level allows it.

### Main flags for this file
| Flag | Meaning |
|---|---|
| `HOL_LENS` | Has the Evidence Lens |
| `HOL_M01_DONE` ... `HOL_M06_DONE` | Main missions |
| `HOL_SEAL_1` ... `HOL_SEAL_4` | Trail, Ripple, Fang and Storm Seals |
| `HOL_SHARD_STOLEN` | Between HOL-M05 and HOL-M06: the fog thins and some cryptids are sketches |
| `HOL_SHARD` | Mystery Taleshard recovered (also adds 1 to `SHARDS`) |
| `SHUSH_REFORMED` | Shush joins the good guys (set in HOL-M06) |
| `HOL_LAST_SIGHTING` | The "Last Sighting" story chapter is done (Yetimount can Ascend at Lv 55) |
| `HOL_CREST_COUNT`, `HOL_CREST_DEEP` | Sovereign Crests |
| `HOL_PACT_SANGUINAR`, `HOL_PACT_CTHALOTH` | Pacts made |
| `HOL_PARAGON_EGG` | Got the Kaijuvi Paragon Egg |

---

## 2. Arrival

### HOL-M01: "Nothing to See Here"
**Type:** Main
**Where:** Fogbank Crossing, then Pinecrook   **Trigger:** first time through the Rift Gate into Hollowmere   **Needs:** none
**Reward:** Evidence Lens (key item), Moonblood Ink x5, 500 coins. Sets `HOL_LENS`, `HOL_M01_DONE`

> *(Fog. A lonely bus shelter. A sign flickers: RIFT GATE — NEXT BUS: EVENTUALLY.)*
> *(Something big crunches through the pines... and stops. Silence.)*
> *(A woman in a diner apron and a hunting cap pops up from behind the shelter, holding a camera.)*
> **MARGE:** Shh! Don't. Move. A. Muscle.
> **MARGE:** ...Aaand it's gone. Every time! Every single time!
> **MARGE:** Oh, hi, hon. Marge Pickett. I run the Sighting Diner in Pinecrook.
> **MARGE:** You just walked out of the fog like a cryptid yourself. Nearly took your picture.

**If `FIRST_REALM` is Hollowmere:**
> **MARGE:** Wait. Is that a Footling? Is that *your* Footling?
> **MARGE:** Oh, hon. Oh, that's a hometown baby! Look at those feet!
> **MARGE:** First time out of Prologue Village? Then welcome to the foggiest, friendliest Realm.
> **MARGE:** We've got monsters, mysteries and the best pie for three Realms. Stick with me.

**If `FIRST_REALM` is not Hollowmere:**
> **MARGE:** You've been to other Realms? Then you've seen weird, hon.
> **MARGE:** This is a different weird. A *cozy* weird. With pie.
> **MARGE:** Come on. Walk with me. Don't step on anything that steps back.

> *(They walk into Pinecrook. Log cabins. Porch lights. A big wooden sign at the town hall.)*
> *(Two Redactor grunts in grey hoodies are painting over it with Blackout Ink.)*
> *(The sign used to say PINECROOK: 312 SIGHTINGS AND COUNTING. Now it says PINECROOK: 0.)*
> **GRUNT A:** Nothing to see here. Move along.
> **GRUNT B:** Officially, there have never been any sightings. Of anything. Ever.
> **MARGE:** Never been any—! I saw the Hollow Ape three times last Tuesday!
> **GRUNT A:** That was a bear.
> **MARGE:** It waved at me!
> **GRUNT B:** Friendly bear.
> **{PLAYER} chooses:**
> - "Put that sign back!" → **GRUNT A:** "Can't put back what never existed. That's, uh, policy."
> - "Who are you?" → **GRUNT B:** "Nobody. We're redacted. You didn't see us." *(He is standing in plain sight.)*
> **BATTLE:** Redactor Grunt A (Chupip Lv 9, Mothlet Lv 9)
> **GRUNT A (if you win):** Ugh. This will not appear in my report.
> **BATTLE:** Redactor Grunt B (Stitchit Lv 10)
> **GRUNT B (if you win):** Retreat! Retreat quietly! Like we were never here!
> *(The grunts scurry off into the fog. One drops a flyer: "OPERATION DAYLIGHT: Everything explained by morning.")*
> **MARGE:** Operation Daylight? What on earth...
> **MARGE:** Well. You handled that like a pro, hon. Come inside. I owe you pie.

> *(The Sighting Diner. Every wall is covered in framed photos: blurry shapes, smudges, one thumb.)*
> **MARGE:** This is the Wall of Fame. Every sighting in Pinecrook since my granny's day.
> **MARGE:** That one's the Hollow Ape. That one's the Loch Lady. That one is my thumb.
> **MARGE:** Still counts. My thumb was *there*.

**Catching twist tutorial: Evidence**
> **MARGE:** Now listen, Echoweaver. Here's how Hollowmere works.
> **MARGE:** Our cryptids are shy. In the wild they look like blurry shadows. No face, no name.
> **MARGE:** You can't battle a shadow. You can't Inscribe a rumor.
> **MARGE:** You need *evidence*. Three good photos. Then it has to admit it's real.
> *(She takes an old brass camera off a hook behind the counter.)*
> **MARGE:** This was my Aunt Lou's. The Evidence Lens. She retired to Frostpeak with her snowshoes.
> **MARGE:** She'd want it out there, snapping shadows, not hanging over my pie case.
> **Got the Evidence Lens!**
> **MARGE:** Here's the trick. See a shadow in the grass? Walk up slow. Press the Lens button.
> **MARGE:** Line it up in the frame and snap when it's in focus. Wiggly ones take patience.
> **MARGE:** One photo: "Could be anything." Two photos: "Huh." Three: "IT'S REAL!"
> **MARGE:** Then the shadow turns into the real Echo and you can battle it and Ink it.
> **MARGE:** And if you scare it off before the third photo? Start over. Them's the rules.
> **MARGE:** Out back there's a Mothlet that hangs around my porch light. Practice on her.
> *(Tutorial: the player photographs a shadow 3 times. It becomes a wild Mothlet, Lv 7.)*
> **MARGE (if you photograph it 3 times):** Look at that! Clear as day! Well. Clear as Hollowmere.
> **MARGE (if it flees):** Aw, she spooked. She always comes back. Try again, hon.
> **MARGE:** One more thing. Once you've got three good photos of a species, it's in your Lorebook.
> **MARGE:** Next time you meet one, two photos will do. They know you're onto them.
> **MARGE:** And this Moonblood Ink? Brewed right here. Works best on Hollowmere folk.
> **Got Moonblood Ink x5!**
> **MARGE:** Now. Somebody's painting over our sightings, and I don't like it one bit.
> **MARGE:** Go see Ranger Hollis at the station. If anybody knows these woods, it's her.

**Result:** gets the Evidence Lens. Sets `HOL_LENS`, `HOL_M01_DONE`. Ranger Station opens (HOL-C1).

> **Note for designers:** Footling-line, Ripplet-line, Mothlet-line, Chupip-line, Stitchit-line and Hoofkit-line Echoes use Evidence in the wild. Visiting Echoes from other Realms (Fawnling, Ottskip, Gleipup and so on) do not; they battle normally.

---

## 3. The Chapter Masters

### HOL-C1: "Lost in the Pines" — Ranger Hollis
**Type:** Chapter Master
**Where:** Pinecrook Ranger Station, then Whispering Pines   **Trigger:** enter the Ranger Station   **Needs:** `HOL_M01_DONE`
**Reward:** Trail Seal (Echoes may use **Cut** outside battle; raises the obey cap), 1,200 coins (x tier), move manual "Pine Volley". Sets `HOL_SEAL_1`

**Ranger Hollis** is in her sixties: flannel, ranger hat, a walking stick carved with notches. She talks slowly and plainly, like she's reading the weather. Habit: "Mm-hm." and "Woods'll tell you, if you let 'em."

> *(The Ranger Station. Maps, a stuffed owl, a coffee pot. Hollis is on the radio.)*
> **HOLLIS:** Pinecone Troop, come in. Pinecone Troop. ...Mm-hm. Nothing but static.
> **HOLLIS:** Oh. An Echoweaver. Marge called ahead. Said you were "a real go-getter, hon."
> **HOLLIS:** You want my Seal. I'd want it too. But I've got three scouts lost in the fog.
> **HOLLIS:** The Pinecrook Pinecones. Ages nine to eleven. Went out to count owls at dusk.
> **HOLLIS:** Fog came down like a lid. My knees won't do the ridge in this. Yours will.
> **{PLAYER} chooses:**
> - "I'll find them." → **HOLLIS:** "Mm-hm. Thought you might. Take this whistle. Three blasts means 'over here.'"
> - "Is it dangerous?" → **HOLLIS:** "Woods aren't dangerous. Being lost is. Take this whistle."

> *(Whispering Pines, thick fog. Each scout is hiding somewhere different.)*
> *(Scout 1: up a pine tree, clutching a notebook.)*
> **SCOUT TILLY:** I counted forty owls! Then I counted forty-one and it had *red eyes*!
> **SCOUT TILLY:** So I climbed this tree. Which, in hindsight, is also where owls live.
> *(Scout 2: behind a fallen log, with a blurry shadow nearby. The player must photograph it 3 times.)*
> *(The shadow becomes a nervous wild Hoofkit. Battle or let it go. Either way, it scampers off.)*
> **SCOUT BENNY:** That was a devil! A tiny devil! With *wings*!
> **SCOUT BENNY:** ...It was kind of cute, actually. Don't tell Tilly I said that.
> *(Scout 3: at the edge of Gloomwater Bog, calmly roasting a marshmallow on an unlit stick.)*
> **SCOUT ROSALIND:** Oh, hello. I wasn't lost. I was waiting to be found. There's a difference.
> **SCOUT ROSALIND:** Also I saw a big footprint by the creek. Bigger than my whole leg.
> **SCOUT ROSALIND:** I measured it with my leg. That's how I know.
> *(Back at the station.)*
> **HOLLIS:** All three. And not a scratch. Mm-hm.
> **HOLLIS:** A big footprint by the creek, you said? Huh. Haven't seen one of those in a long while.
> *(She looks at an old photo pinned over her desk. It's very, very blurry.)*
> **HOLLIS:** Never mind. Old story. Let's see what kind of Echoweaver walks out of the fog with three kids.

> **HOLLIS:** My Echoes are forest folk. They grow slow and they don't break easy.
> **HOLLIS:** Woods'll tell you, if you let 'em. Let's hear what they say about you.
> **BATTLE:** Ranger Hollis (Verdant) — see team table
> **HOLLIS (if you win):** Mm-hm. You stand like a pine in a storm. Bend, don't break.
> **HOLLIS (if you win):** That's the Trail Seal. Now your Echoes can clear brush. Mind the saplings.
> **HOLLIS (if you lose):** Rest up. The forest'll still be here. So will I.

| Tier | Team |
|---|---|
| T1 | Questlet Lv 11, Fawnling Lv 12, Antlerkin Lv 15 |
| T2 | Wanderko Lv 24, Antlerkin Lv 25, Grovestag Lv 27 |
| T3 | Wanderko Lv 36, Antlerkin Lv 36, Bladesong Lv 37, Grovestag Lv 39 |
| T4 | Wanderko Lv 47, Bladesong Lv 47, Grovestag Lv 48, Wildking Lv 49, Cernunnox Lv 52 |

> **HOLLIS (after the Seal):** One more thing. That big footprint. If you see more, you tell me.
> **HOLLIS:** I'm not saying what it is. I'm saying I'd like to know.

**Result:** gets the Trail Seal. Sets `HOL_SEAL_1`. *(Hollowmere's Seals teach Cut, Surf, Light and Climb. A Seal whose move is already unlocked from another Realm gives 500 coins instead; the Seal still counts.)* Unlocks HOL-M02 and (later) HOL-E01.

---

### HOL-C2: "Forty Years of Fog" — Professor Fogg
**Type:** Chapter Master
**Where:** Fogg Institute of Lochology (the old boathouse), Morrowby   **Trigger:** enter the boathouse   **Needs:** `HOL_M03_DONE` (she's out on the loch until the fog is saved)
**Reward:** Ripple Seal (**Surf**; raises the obey cap), 1,200 coins (x tier), a framed copy of her first real photo. Sets `HOL_SEAL_2`

**Professor Philippa Fogg** has studied Loch Morrow for forty years. Tweed, wellies, binoculars, a thermos of tea. She is cheerful about never having seen the monster. Habit: talks like a nature documentary ("And here we observe...") and says "Splendid!"

> *(The boathouse. Photos of fog. Photos of more fog. A whiteboard: SIGHTINGS (CONFIRMED): 0. Under it: (YET!))*
> **FOGG:** And here we observe a young Echoweaver in the wild. Curious. Brave. Slightly damp.
> **FOGG:** Philippa Fogg, Professor of Lochology. That's lochs. I made the subject up. Splendid, isn't it?
> **FOGG:** Forty years on this loch, and I've never once seen her clearly. The Loch Lady.
> **FOGG:** Not once! It's marvelous! Every day is a fresh chance!

**If you just finished HOL-M03 (first visit after it):**
> **FOGG:** And thanks to you, today was the chance. Look! LOOK!
> *(She holds up a photo. It is slightly less blurry than the others. There is clearly a fin.)*
> **FOGG:** A fin! A tartan fin! Forty years, and the loch finally said hello.
> **FOGG:** I may weep. I am weeping. Splendidly.
> *(She blows her nose on a map.)*
> **FOGG:** Now. You came for a battle, and I'm a scientist. Let's test a hypothesis.
> **FOGG:** Hypothesis: you are as good as the town says. Method: everything I've got.

> **BATTLE:** Professor Fogg (Tide) — see team table
> **FOGG (if you win):** Conclusion: splendid! Hypothesis confirmed! Peer review: also splendid!
> **FOGG (if you win):** The Ripple Seal. Your Echoes can carry you across water now.
> **FOGG (if you win):** Do wave at the Loch Lady if you see her. She likes manners.
> **FOGG (if you lose):** Inconclusive! We'll need more data. Come back any time, dear.

| Tier | Team |
|---|---|
| T1 | Ripplet Lv 12, Spongelet Lv 12, Lochling Lv 15 |
| T2 | Buccotter Lv 25, Soakster Lv 25, Lochling Lv 25, Nessaur Lv 28 |
| T3 | Buccotter Lv 37, Bubblebod Lv 37, Lochling Lv 37, Nessaur Lv 40 |
| T4 | Stretchcap Lv 48, Lochling Lv 48, Nessaur Lv 49, Absorbo Lv 50, Plesiosovran Lv 52 |

> **FOGG (after the Seal):** A tip, from one loch-lover to another.
> **FOGG:** Lochling grows up in fog. Nessaur only shows her true self on Loch Morrow at night.
> **FOGG:** Night on the loch, dear. Not a puddle, not a pond. *This* loch.

**Result:** gets the Ripple Seal. Sets `HOL_SEAL_2`. Unlocks Surf (Loch Morrow, the Dive Bell Dock).

---

### HOL-C3: "Soup for One" — Countess Vesper
**Type:** Chapter Master
**Where:** Castle Nocturne, Gravenhollow   **Trigger:** knock on the castle door after dark (by day, the butler says she's "resting her eyes")   **Needs:** `HOL_M04_DONE`
**Reward:** Fang Seal (**Light**: lights up dark places; raises the obey cap), 1,200 coins (x tier), Tomato Soup x3 (heals 60 HP). Sets `HOL_SEAL_3`

**Countess Vesper** is tall, pale and theatrical: a high collar, a cape lined with purple, a voice like a velvet curtain. She sleeps all day, adores the night and eats only tomato soup. Is she a vampire? She will never say. Habit: calls everyone "darling" and rolls her R's on "drrreadful."

> *(A crooked castle on the crag. Rain. The door creaks open. A butler, tall and gloomy.)*
> **GREAVES:** The Countess receives visitors at night. It is night. You may enter. Mind the bats.
> **GREAVES:** There are no bats. That is simply what we say. It sets the mood.
> *(A huge, dusty hall. A table set for forty. One bowl of soup at the far end.)*
> **VESPER:** A visitor! At last! Do come in, darling. Mind the cobwebs. They are decorative.
> **VESPER:** I am Countess Vesper. And no, before you ask, I am not. Probably.
> **VESPER:** You've come for my Seal. Of course you have. Nobody comes for the soup.
> **VESPER:** The villagers think this castle is drrreadful. They whisper. They hurry past.
> **VESPER:** I've set this table every night for thirty years. Forty chairs. Forty spoons.
> **VESPER:** Oh, it's nothing. A Countess doesn't mind. A Countess simply... sips. Alone.
> *(She sips. Loudly. Sadly.)*
> **{PLAYER} chooses:**
> - "I'll bring your neighbors to dinner." → **VESPER:** "You would? Darling. DARLING. Here, take these invitations."
> - "Maybe just send invitations?" → **VESPER:** "Invitations! Of course! You'll deliver them? You angel. Here."
> **Got 3 Castle Invitations!**

> *(Gravenhollow. The player gives invitations to three villagers.)*
> **BAKER HILDE:** Dinner at the *castle*? At *night*? ...Will there be bread? I'll bring bread.
> **OLD TOM GRUBB:** I've walked past that castle every day for fifty years. Never been inside.
> **OLD TOM GRUBB:** Always wondered if the stairs are as twisty as they look. Count me in.
> **LITTLE ODILE:** Is she a vampire? I hope she's a vampire. I'm wearing my cape.
> *(That night, the castle hall is full of chatter. Hilde passes bread. Odile wears her cape.)*
> **VESPER:** Look at them, darling. Crumbs on my tablecloth. Laughter in my hall.
> **VESPER:** It is the most drrreadful mess. I adore it.
> **VESPER:** Now. You've given me a full table. Let me give you a full battle.
> **VESPER:** My Echoes are creatures of the night. Bring a candle, darling. You'll want one.

> **BATTLE:** Countess Vesper (Dread) — see team table
> **VESPER (if you win):** Magnificent! You shine like a lantern in a crypt, darling.
> **VESPER (if you win):** The Fang Seal. Your Echoes can light the darkest rooms now.
> **VESPER (if you win):** Ironic, from me, I know. Even night-lovers like a nightlight.
> **VESPER (if you lose):** Don't sulk, darling. Have some soup. Then try again.

| Tier | Team |
|---|---|
| T1 | Glowmoth Lv 13, Lochling Lv 13, Pinewing Lv 15 |
| T2 | Glowmoth Lv 25, Pinewing Lv 25, Pleasantwing Lv 27, Leedsfiend Lv 28 |
| T3 | Nessaur Lv 37, Leedsfiend Lv 37, Pleasantwing Lv 38, Mothmaw Lv 40 |
| T4 | Plesiosovran Lv 49, Mothmaw Lv 50, Barrenshade Lv 50, Nightchupa Lv 51, Infernohorn Lv 53 |

> **VESPER (after the Seal):** Come back for my Masquerade one day, darling. Once the fog is safe.
> **VESPER:** Every guest is welcome. Even the ones with *wings*.

**Result:** gets the Fang Seal. Sets `HOL_SEAL_3`. Unlocks Light. Vesper's dinner table stays full for the rest of the game (villagers appear there at night).

---

### HOL-C4: "Sparks, People!" — Dr. Ada Galvani
**Type:** Chapter Master
**Where:** The Castle Lab, top of the Stormtower, Castle Nocturne   **Trigger:** climb the Stormtower   **Needs:** `HOL_M05_DONE` (her lab is dark until then)
**Reward:** Storm Seal (**Climb**; raises the obey cap), 1,200 coins (x tier), Galvani's barometer reading (thunderstorm forecast unlocked on the Lorebook map). Sets `HOL_SEAL_4`

**Dr. Ada Galvani** rents the Stormtower from the Countess ("worst landlord, best lightning"). Goggles, a lab coat with scorch marks, hair like she touched a doorknob. She builds and patches Echoes back together when they're hurt, and apologizes to her machines. Habit: "Sparks, people! Sparks!" and starts thoughts with "Hypothesis:".

> *(The Stormtower lab. Coils, levers, a big copper dish on the roof. Everything is dark.)*
> **GALVANI:** Don't touch that. Or that. That one you can touch. No! Not that one!
> **GALVANI:** Dr. Ada Galvani. I fix Echoes. Patch 'em, stitch 'em, give 'em a jump-start.
> **GALVANI:** Or I would, if those Redactor floodlights hadn't drained every coil I own.
> **GALVANI:** Hypothesis: if I recharge three coils, my lab wakes up. Problem: there's no storm today.
> **GALVANI:** Hypothesis two: your Echoes have zap in them. Volt moves. Or, honestly, enthusiasm.
> *(Puzzle: three coils around the tower. Use a Volt-move Echo, or push a big crank 20 times.)*
> **GALVANI (coil 1):** Ooh! Sparks!
> **GALVANI (coil 2):** Sparks, people! SPARKS!
> **GALVANI (coil 3):** *(the whole tower hums)* She lives! The lab lives! I'm sorry I ever doubted you, Bertha.
> **GALVANI:** Bertha's the big coil. We've been through a lot.
> *(A table in the corner. On it, under a sheet, a stitched-together Stitchit is fast asleep.)*
> **GALVANI:** And look. Little Button's warm again. Found her in a ditch after a storm.
> **GALVANI:** People think stitched-up Echoes are scary. They're not. They're just held together with love.
> **GALVANI:** Same as the rest of us, really. Okay! Enough feelings! Science battle!

> **BATTLE:** Dr. Ada Galvani (Volt) — see team table
> **GALVANI (if you win):** Hypothesis: you are a lightning rod for talent. Result: CONFIRMED.
> **GALVANI (if you win):** The Storm Seal. Your Echoes can scale cliffs now. Like a lab assistant up a tower.
> **GALVANI (if you lose):** Don't worry! Failure is just data with a bad haircut. Try again!

| Tier | Team |
|---|---|
| T1 | Stitchit Lv 13, Stitchit Lv 13, Boltneck Lv 16 |
| T2 | Stitchit Lv 25, Dashadillo Lv 25, Rivetle Lv 26, Boltneck Lv 28 |
| T3 | Rivetle Lv 37, Spindash Lv 37, Thundram Lv 37, Patchlem Lv 38, Reanimator Lv 40 |
| T4 | Armorantle Lv 48, Spindash Lv 48, Stormhorn Lv 49, Patchlem Lv 49, Prometheon Lv 53 |

> **GALVANI (after the Seal):** Quick lab notes, since you're here.
> **GALVANI:** Stitchit Ascends in a thunderstorm. Check my barometer. I've added it to your map.
> **GALVANI:** Patchlem needs a Lightning Rod. My assistant Tobias lost all of mine. Ask him. Kindly.
> **GALVANI:** And a Reanimator that levels up *right here*, in my Castle Lab? Big things. Big, sparky things.

**Result:** gets the Storm Seal. Sets `HOL_SEAL_4`. Unlocks Climb (Frostpeak summit), the thunderstorm forecast, and HOL-E03.

---

## 4. Main missions: Operation Daylight

**Admin Shush:** trench coat, a fedora pulled low, dark glasses, a big flash camera, and at least nine flashlights clipped to the coat. Speaks in a hoarse whisper. Says "Nothing to see here" and "That's classified," and drops "[REDACTED]" into sentences. He covers up every sighting so that nothing will be left in the dark. Secretly, he is terrified of the dark. All his Echoes glow, spark or burn: they are his nightlights.

### HOL-M02: "The Wall of Fame Is Gone"
**Type:** Main
**Where:** Sighting Diner, then Whispering Pines   **Trigger:** return to Pinecrook after earning the Trail Seal   **Needs:** `HOL_SEAL_1`
**Reward:** Marge's photos returned, Fine Ink x5. Sets `HOL_M02_DONE`

> *(Morning. A crowd outside the Sighting Diner. Marge is pacing.)*
> **MARGE:** They took it. The whole Wall of Fame! Two hundred photos! Even my thumb!
> **MARGE:** Left a little card. "Nothing was stolen, because nothing was there."
> **MARGE:** I'll give 'em nothing! I'll give 'em a *piece of my mind*!
> **DEPUTY RAY:** Ma'am, the tracks go up the Whispering Pines. Lots of little footprints, one big boot.
> **MARGE:** Go get 'em, hon. And if they ate any of my pie on the way, I want that in writing.

> *(Whispering Pines. A trail of dropped photos leads uphill. A grunt is tacking a sign to a tree.)*
> *(The sign says: THIS TREE IS NOT HAUNTED. THE TREE NEXT TO IT IS ALSO NOT HAUNTED.)*
> **GRUNT C:** Hey! This trail is closed. For, uh, being boring. Extremely boring trail.
> **BATTLE:** Redactor Grunt C (Mothlet Lv 11, Chupip Lv 12)
> **GRUNT C (if you win):** Okay, fine, it's a fun trail. Don't tell the Admin I said that.

> *(A clearing. Crates of photos. A tall figure in a trench coat, back turned, flipping through them.)*
> *(Click. Click. Every flashlight on his coat switches on at once.)*
> **SHUSH:** Nothing to see here.
> **SHUSH:** Blurry. Blurry. Thumb. ...Thumb? Why would anyone keep a thumb?
> **SHUSH:** You. Echoweaver. You've been taking photos. Of shadows. That's classified behavior.
> **SHUSH:** I am Admin Shush. You have not heard of me. That is my job.
> **{PLAYER} chooses:**
> - "Give back Marge's photos!" → **SHUSH:** "Photos of what? Fog? Smudges? I'm doing her a favor."
> - "Why are you doing this?" → **SHUSH:** "Because a mystery is just a dark room nobody's turned the light on in yet."
> **SHUSH:** When I'm done, every sighting in Hollowmere will have an explanation.
> **SHUSH:** Bear. Log. Weather balloon. Bear on a log. Done. Filed. Lights on.
> **SHUSH:** No more shadows. No more "what was that?" That's Operation Daylight.
> **BATTLE:** Admin Shush (Glowmoth Lv 14, Spinechupa Lv 15, Boltneck Lv 16)
> **SHUSH (if you win):** That battle didn't happen. I'm writing it down so I can remember it didn't happen.
> **SHUSH (if you lose):** See? Nothing to see. Go home. Leave a light on.
> *(Shush drops a smoke pellet... then a second flashlight. He leaves the photos behind.)*
> *(As the smoke clears, the player notices he went the long way round, past the lit trail markers. He avoided the dark path.)*

> *(Back at the diner. Marge rehangs every photo. Her thumb goes back up, front and center.)*
> **MARGE:** You're a gem, hon. A blurry, heroic gem.
> **MARGE:** Operation Daylight. I asked around. Folks in Morrowby say strange machines turned up at the loch.
> **MARGE:** Big hoses. Pointed at the fog. Nobody knows what they do. That's never good.

**Result:** sets `HOL_M02_DONE`. Unlocks Morrowby and HOL-M03. Starts the Pageturner contact: Marge Pickett.

---

### HOL-M03: "Fog Over Morrow"
**Type:** Main
**Where:** Morrowby and the Loch Morrow shore   **Trigger:** enter Morrowby   **Needs:** `HOL_M02_DONE`
**Reward:** 800 coins, Fog Horn repairs unlocked (HOL-S04). Sets `HOL_M03_DONE`. Professor Fogg's gym opens

> *(Morrowby. Fishing boats, nets, gulls. And a loud WHIRRRR: three huge grey machines on the shore.)*
> *(They are sucking the fog off the loch like a vacuum cleaner. The water looks flat, bare and ordinary.)*
> **FOGG:** No, no, no! You can't vacuum a loch! Who vacuums a loch?!
> **FOGG:** Oh, an Echoweaver! Professor Fogg. Lochology. Splendid to meet you. Not splendid *now*.
> **FOGG:** These dreadful machines are stealing the fog. Fog is the loch's blanket, dear!
> **FOGG:** Without it, everything that lives down there feels... watched. They'll hide forever.
> **FOGG:** Three machines. Three switches. And, I'm afraid, a lot of men in grey hoodies.

> *(Fog Vacuum 1, by the fish market.)*
> **GRUNT D:** This machine is a, uh, very large hair dryer. For the loch. It had wet hair.
> **BATTLE:** Redactor Grunt D (Ripplet Lv 12, Stitchit Lv 12)
> **GRUNT D (if you win):** The loch's hair is gonna be so frizzy now.
> *(Switch 1 off. A little fog drifts back in.)*

> *(Fog Vacuum 2, on the old pier.)*
> **GRUNT E:** Did you know? Ninety percent of loch monsters are just three otters in a line.
> **GRUNT E:** The other ten percent are four otters.
> **BATTLE:** Redactor Grunt E (Ottskip Lv 12, Chupip Lv 13)
> **GRUNT E (if you win):** Five otters. I forgot five otters.
> *(Switch 2 off. More fog.)*

> *(Fog Vacuum 3, the biggest, by the lighthouse.)*
> **GRUNT F:** Stop right there! The Admin said nobody touches the big one!
> **GRUNT F:** He also said, quote, "Please check the lighthouse bulb works, I'll be back after dark." Unquote.
> **GRUNT F:** Wait, was that one classified?
> **BATTLE:** Redactor Grunt F (Spinechupa Lv 13, Boltneck Lv 14)
> **GRUNT F (if you win):** Okay, yeah. That one was classified.
> *(Switch 3 off. The machines rattle, sputter and spit all the fog back out at once.)*
> *(A great soft wall of fog rolls over the loch. Morrowby cheers.)*
> *(Out on the water, something surfaces for a second: a green fin with a tartan pattern. Then it's gone.)*
> **FOGG:** Did you— Did you see— I had my camera! I HAD MY CAMERA!
> *(She checks it. She actually got it. One slightly-less-blurry fin.)*
> **FOGG:** Forty years! Forty years and she waved! Come to the boathouse, dear. I need to sit down.
> **FOGG:** And then I need to battle you. Out of pure joy.

**Result:** sets `HOL_M03_DONE`. Unlocks HOL-C2 and HOL-S04.

---

### HOL-M04: "Totally a Weather Station"
**Type:** Main
**Where:** Gloaming Gorge, the Silver Bridge, then the Pine Barrens   **Trigger:** cross the Silver Bridge   **Needs:** `HOL_SEAL_2`
**Reward:** Operation Daylight blueprint (key item), 1,500 coins. Sets `HOL_M04_DONE`. Castle Nocturne opens

**Sage scene 1 (battle) at the Silver Bridge**
> *(Dusk. The Silver Bridge, tall and old, with lamps along its rails. Red moth-eyes blink in the girders.)*
> *(Someone in a purple hoodie is leaning over the rail, holding a camera upside down.)*
> **SAGE:** {PLAYER}! Plot twist! Fancy meeting you on the creepiest bridge in six Realms.
> **SAGE:** I've been trying to photograph the moth guy for an *hour*. Look. I got... sky. I got my own ear.
> **SAGE:** Whatever. Cameras are for people with patience. I've got {RIVAL_STARTER}.

**If `INTERLUDE_1_DONE` and not `INTERLUDE_2_DONE`:**
> **SAGE:** And before you ask, yes, {RIVAL_STARTER}'s fine. All colored in. Every whisker.
> **SAGE:** I'm not gonna lose like that again. Not to a Redactor. Not to anyone.
> **SAGE:** ...Okay, maybe to you. Let's find out.

**If `INTERLUDE_2_DONE`:**
> **SAGE:** Partners, right? Partners still battle. It's, like, in the contract.

**Otherwise:**
> **SAGE:** Bet you can't beat me on a bridge. Bridges are my thing now. I decided just now.

> **BATTLE:** Sage ({RIVAL_STARTER} Lv 18, Glowmoth Lv 15, Fledgedge Lv 15, Spinechupa Lv 16) *(T1 levels; use the scale rule)*
> **SAGE (if you win):** Ugh! Fine! You're good. You're annoyingly good. Write that in your Lorebook.
> **SAGE (if you lose):** Ha! The bridge has spoken! ...Heal up. I'm not a monster. Those live in the woods.
> **SAGE:** Hey. Real talk. I saw grey hoodies hauling floodlights into the Pine Barrens.
> **SAGE:** There's a "weather station" out there. In quotes. Big quotes. Suspicious quotes.
> **SAGE:** I'd check it out with you, but I promised a Gravenhollow kid I'd find her lost cape. Long story. Go!
> *(Sage jogs off. A Mothlet flutters after them, and they shriek. Then laugh.)*

> *(The Pine Barrens. Sand, scrub pines, night birds. A little white hut with a weathervane.)*
> *(A sign: TOTALLY A WEATHER STATION. NO REDACTORS HERE. WEATHER ONLY.)*
> *(A grunt at the door with a clipboard.)*
> **GRUNT G:** Welcome to the weather station! Today's weather is: go away.
> **{PLAYER} chooses:**
> - "What's the forecast for tomorrow?" → **GRUNT G:** "Uh. Sunny? With a chance of... redacting? Wait, no."
> - "This isn't a weather station." → **GRUNT G:** "It has a weathervane! Weathervanes don't lie!"
> **BATTLE:** Redactor Grunt G (Hoofkit Lv 14, Pinewing Lv 16)
> **GRUNT G (if you win):** Forecast: I'm in so much trouble.

> *(Inside, it's much bigger. Stairs down. A bunker full of floodlights, filing cabinets and posters.)*
> *(Posters: "THE DARK IS JUST A ROOM WITH THE LIGHTS OFF." "IF YOU CAN EXPLAIN IT, IT CAN'T SCARE YOU.")*
> *(Filing cabinets labeled BEAR, LOG, BALLOON, SWAMP GAS, "PROBABLY A GUY.")*
> **GRUNT H:** Intruder! Quick, file them under "never happened"!
> **BATTLE:** Redactor Grunt H (Glowmoth Lv 15, Boltneck Lv 15)
> **GRUNT H (if you win):** I'll file myself under "embarrassed."
> **GRUNT I:** You'll never get past me! I'm, uh, a mirage. Caused by swamp gas.
> **BATTLE:** Redactor Grunt I (Spinechupa Lv 16, Chupip Lv 15)
> **GRUNT I (if you win):** The swamp gas has been defeated.

> *(The last room. A big table with a map of Castle Nocturne. A blueprint pinned to it.)*
> *(Shush stands with his back to the door. Every flashlight on his coat is already on.)*
> **SHUSH:** You found the weather station. That's classified.
> **SHUSH:** The forecast is this: by the next new moon, Hollowmere gets its first sunrise that never ends.
> **SHUSH:** Floodlights on every hill. Under every bridge. In every closet.
> **SHUSH:** And under Castle Nocturne, in a lantern that never quite lights the room... the Mystery Taleshard.
> **SHUSH:** Once I take it, there are no more mysteries. Only answers. Only light.
> **{PLAYER} chooses:**
> - "Hollowmere would fade without it!" → **SHUSH:** "Fade? It would be *clear*. You can't fear what you understand."
> - "Are you scared of something?" → *(He pauses. A flashlight flickers. He taps it, fast, until it's steady.)* **SHUSH:** "...That's classified."
> **SHUSH:** The Editor gave me this job. Every time I talked, he said "Hush." So, Shush. It stuck.
> **SHUSH:** He gets a funny look when he says "hush." Like it's someone else's name.
> **SHUSH:** Never mind. Nothing to see here.
> **BATTLE:** Admin Shush (Glowmoth Lv 17, Spinechupa Lv 17, Pinewing Lv 18, Boltneck Lv 19)
> **SHUSH (if you win):** Fine. Fine! Keep the blueprint. It's not like you can stop the sun.
> **SHUSH (if you lose):** Lights out for you. I mean, lights ON. Always on.
> *(He backs out the emergency door, still facing the room's one dark corner as he goes.)*

**Result:** gets the Operation Daylight blueprint. Sets `HOL_M04_DONE`. Unlocks Castle Nocturne and HOL-C3.
> **Note:** The line "Every time I talked, he said 'Hush.'" is a quiet hint about Edmund's Dialhoot. If `EDMUND_KNOWN` is set, the player may add: "Edmund had an Echo named Hush." → **SHUSH:** "...He never told me that. Nobody tells me anything. That's the job."

---

### HOL-M05: "Lights On at Castle Nocturne"
**Type:** Main
**Where:** Gravenhollow and Castle Nocturne (the crypts and the Lantern Vault)   **Trigger:** enter Gravenhollow at night after the Fang Seal   **Needs:** `HOL_SEAL_3`, `HOL_M04_DONE`
**Reward:** none (the Taleshard is stolen). Sets `HOL_M05_DONE`, `HOL_SHARD_STOLEN`

> *(Night. But Gravenhollow is blazing white. Floodlights on every rooftop, aimed at the castle.)*
> *(Villagers squint. A Glowmoth bumps into a floodlight, confused.)*
> **BAKER HILDE:** It's midnight and I can see every crumb on my floor. It's horrible.
> **LITTLE ODILE:** The Countess's castle looks like a supermarket. A *scary* supermarket.
> *(Castle Nocturne. Greaves at the door, wearing three pairs of sunglasses.)*
> **GREAVES:** The Countess is... indisposed. The light. She has retired to the cellar with a cold flannel.
> **GREAVES:** Men in grey went down to the crypts an hour ago. Please. The Lantern Vault.
> **VESPER (from the cellar):** Darling! Stop them! And bring me another flannel!

> *(The crypts. Long stone halls. Grunts are bolting floodlights to the walls. With Light, the player can go through the dark side halls.)*
> **GRUNT J:** Spooky castle? More like... well-lit castle. Ha! I've been saving that one.
> **BATTLE:** Redactor Grunt J (Pinewing Lv 17, Glowmoth Lv 17)
> **GRUNT J (if you win):** I have more jokes. They're all about lighting. Never mind.
> **GRUNT K:** The Admin said this'd be easy. He also said "do NOT let the lights go out." Like, eight times.
> **BATTLE:** Redactor Grunt K (Boltneck Lv 18, Spinechupa Lv 18)
> **GRUNT K (if you win):** Please don't tell him the lights in Hall C flickered. He'd lose it.

> *(The Lantern Vault. A round stone room. In the middle, an old iron lantern.)*
> *(Inside the lantern floats a dark blue crystal, with fog moving slowly inside it.)*
> *(The lantern glows, but somehow the room stays shadowy. That's the point.)*
> *(Shush is reaching for it, flashlights blazing, hands shaking.)*
> **SHUSH:** Don't come closer. I'm in the middle of a very important explanation.
> **SHUSH:** You feel it, right? This room. It *wants* to be dark. Even with nine flashlights.
> **SHUSH:** That's the Taleshard. It keeps a little dark in every corner. On purpose.
> **SHUSH:** Well, not anymore.
> **BATTLE:** Admin Shush (Glowmoth Lv 19, Pinewing Lv 19, Spinechupa Lv 20, Boltneck Lv 21)
> **SHUSH (if you win):** You beat me. Doesn't matter. The battle was a distraction. Classified distraction.
> *(A grunt, already behind the lantern, yanks the Taleshard free.)*
> *(The lantern goes out. And for once, the room isn't dark. It's just... plain. Grey. Ordinary.)*
> **SHUSH:** Yes! YES! Lights on! Forever!
> *(He grabs the Taleshard and runs for a trapdoor in the floor. Below it, the sound of water.)*
> **SHUSH:** The deepest, most explainable place in Hollowmere! Nobody will find it there!
> *(He jumps through. Splash. The grunts look at each other.)*
> **GRUNT J:** ...Did he just jump into the loch? He's scared of the *bathtub* at night.
> **GRUNT K:** He's gonna hate it down there. It's so dark.

> *(Outside. All over Hollowmere, the fog is thinning. The player's Lorebook glows: a warning.)*
> *(On the loch shore, a wild Lochling flickers and turns into a blank white sketch labeled JUST A LOG.)*
> *(At Lamplight Lane, a Glowmoth becomes a sketch labeled PROBABLY DUST.)*
> **VESPER:** *(climbing out of the cellar, still in her flannel)* The Mystery Taleshard. Gone.
> **VESPER:** Without it, every story here gets an explanation. A boring one. Then the stories stop.
> **VESPER:** And when the stories stop, darling, so do we.
> **VESPER:** That trapdoor drops into the loch, all the way down. To Old Morrow. The town before the town.
> **VESPER:** Get Professor Fogg's Dive Bell. And take a light. Take every light you've got.

**Result:** sets `HOL_M05_DONE`, `HOL_SHARD_STOLEN`. While this flag is on: fog never appears, some wild cryptids appear as sketches (they can't be photographed), and NPCs say "explained" lines (see HOL-N). Unlocks HOL-M06 and HOL-C4.

---

### HOL-M06: "The Town Beneath the Loch"
**Type:** Main
**Where:** Dive Bell Dock, Morrowby, then Old Morrow (dungeon)   **Trigger:** talk to Professor Fogg at the Dive Bell Dock   **Needs:** `HOL_M05_DONE`, `HOL_SEAL_2` (Surf)
**Reward:** the Mystery Taleshard, Taleshard Echo (Mystery), Moonblood Ink x10, 3,000 coins. Sets `HOL_M06_DONE`, `HOL_SHARD`, `SHARDS` +1, `SHUSH_REFORMED`, clears `HOL_SHARD_STOLEN`

> *(The Dive Bell Dock. A big brass bell with round windows hangs from a crane.)*
> **FOGG:** The Dive Bell. My late-night project. I mean, my *thirty-year* project.
> **FOGG:** Old Morrow lies at the bottom. It sank long before anyone wrote things down.
> **FOGG:** It's said the stories of Hollowmere began there. And something old sleeps beneath it.
> **FOGG:** Something that dreams. Do be polite if it wakes, dear.
> **FOGG:** In you hop! Pull the rope twice if you need me. Pull it three times if it's splendid.

> *(The bell sinks. Green dark. Then lights: old street lamps along drowned streets, still glowing faintly.)*
> *(Old Morrow. Air pockets in the houses. Fish swim through the windows. A tall bell tower in the middle.)*
> *(Every lamp the player passes switches OFF. Someone ahead is turning them all off.)*
> **{LEAD}:** *(sticks close to the player)*

**Dungeon notes:** Old Morrow is dark. The player uses Light (Fang Seal) or the Night Lantern (HOL-S03) to see. Three areas: the Drowned Market, the Bell Tower (Crest of the Deep, see HOL-T2), and the Dream Hall. Wild Echoes: Lochling, Nessaur, Plesiosovran (rare).

> *(The Drowned Market. Two grunts, huddled together with one tiny flashlight.)*
> **GRUNT L:** He's turning off all the lights. Why's he turning off all the lights?
> **GRUNT M:** He said if it's dark, nobody can see the Taleshard. Then he started crying.
> **GRUNT L:** Then he turned off OUR light. Who does that?
> **BATTLE:** Redactor Grunts L and M, double battle (Lochling Lv 20, Boltneck Lv 20)
> **GRUNT M (if you win):** Okay, you win. Can we just... follow you out? You've got the good light.

> *(The Dream Hall. A huge, round, silent room under a dome. Pitch black.)*
> *(The player's light finds a figure in the middle, sitting on the floor, hugging the Taleshard.)*
> *(Every flashlight on his coat is dead. He's clicking one over and over. Nothing.)*
> **SHUSH:** Don't. Don't look at me. Nothing to see here.
> **SHUSH:** I thought... if I hid it in the dark, nobody would come. Nobody comes into the dark.
> **SHUSH:** And then the batteries went. All nine. One after another.
> **SHUSH:** I've been sitting here for... I don't know. Is it night? It's always night down here.
> **{PLAYER} chooses:**
> - "Why are you so scared of the dark?" → *(see below)*
> - "Give me the Taleshard." → **SHUSH:** "...Not yet. Not until you understand. Please. Listen."
> **SHUSH:** When I was little, I lived in Pinecrook. I saw something in the woods. At night.
> **SHUSH:** Two eyes. Big feet. It stood by my window, and I screamed, and it ran.
> **SHUSH:** Nobody believed me. The kids at school just told me "shush." Because I wouldn't stop telling.
> **SHUSH:** So I stopped telling. And I decided, if I could explain everything, nobody would laugh again.
> **SHUSH:** And the dark would be empty. Empty is safe. Empty can't stand by your window.
> **SHUSH:** You won't take this. I won't let you. I can't go back to being the kid nobody believed.
> **BATTLE:** Admin Shush (Glowmoth Lv 22, Pinewing Lv 22, Chupacabrix Lv 23, Boltneck Lv 23, Pleasantwing Lv 25)
> **SHUSH (if you lose):** Then stay. Stay in the dark with me. ...Please don't, actually.
> **SHUSH (if you win):** *(He lets go of the Taleshard. It floats up, glowing dark blue, fog swirling inside.)*

> *(The Dream Hall shakes. Far below the floor, something enormous turns over in its sleep.)*
> *(The Taleshard's fog spreads out into the room. Shapes form in it, like a dream.)*
> *(A dream: a little boy at a cabin window, at night. Outside, two eyes. Big feet.)*
> *(The dream comes closer. It's a Footling. A small, shaggy, nervous Footling, holding up a pinecone.)*
> *(It's offering it to the boy. The boy screams. The Footling drops the pinecone and runs.)*
> **SHUSH:** That's... that's it. That's what was at my window.
> **SHUSH:** It was bringing me a pinecone. It wanted to be *friends*.
> **SHUSH:** All these years. It wasn't a monster. It was a kid. Like me.
> *(He laughs. It's shaky, and wet, and real.)*
> *(Two shapes appear in the dark, one above, one below.)*
> *(Above: a tall bat-lord in a high-collared cape, crimson eyes, the shadow of a castle behind it. **SANGUINAR**.)*
> *(Below, through the glass-dark floor: a vast shape with an octopus head and folded wings, eyes half-open. **CTHALOTH**.)*
> **SANGUINAR:** *(a low, courtly voice in the player's mind)* Good evening.
> **SANGUINAR:** I guard the night above. My cousin dreams the deep below. Between us, we keep the Mystery.
> **CTHALOTH:** *(a voice like the tide, slow and enormous)* ...the dark... is not empty...
> **CTHALOTH:** ...it is full... of things... waiting to be met...
> **SANGUINAR:** Not every unknown is a threat, little Admin. Most are only shy.
> **SANGUINAR:** Echoweaver. You carried a light into the dark, but you did not use it to chase the dark away.
> **SANGUINAR:** You used it to find someone. That is the right use of a lantern.
> *(The Taleshard floats to the player. The fog above Loch Morrow rolls back in, thick and soft.)*
> **Got the Mystery Taleshard!**
> **SANGUINAR:** Return it to its lantern. And carry this, so that our Realm goes with you.
> *(A smaller copy of the Taleshard forms in the player's hand: a glowing Taleshard Echo.)*
> **Got the Taleshard Echo (Mystery)!**
> **SANGUINAR:** An Echo may hold it. Some of the old stone ones grow strong from such things.
> **SANGUINAR:** When your four Seals shine and you bear my Crest, come and face me before dawn.
> **CTHALOTH:** ...and I... will dream of you... until then...
> *(Both fade. The dead flashlights on Shush's coat flicker on, one by one, softly.)*
> *(His Glowmoth lands on his shoulder and glows. He doesn't flinch.)*
> **SHUSH:** ...Huh. It's kind of nice down here. When you're not alone.
> **SHUSH:** I'm done with the Redactors. I'm going home. To Pinecrook.
> **SHUSH:** Someone owes Marge a Wall of Fame. And someone owes a Footling a pinecone.

> *(Back on the surface. Dawn on the loch. Fog everywhere. Morrowby cheers.)*
> *(The sketches labeled JUST A LOG fill back in: a Lochling blinks, splashes and swims off.)*
> *(At Castle Nocturne, the player returns the Taleshard to its lantern. The Lantern Vault goes beautifully dim.)*
> **VESPER:** Darling. You've brought back the dark. I could hug you. Countesses don't hug. But I could.
> **FOGG:** Splendid! Three pulls on the rope! I heard all three!
> **MARGE (on the Pageturner):** Hon! Fog's back! And some fella in a trench coat just walked in and asked for pie.
> **MARGE:** He's crying into it. I'm giving him seconds.

**Result:** recovers the Mystery Taleshard and the Taleshard Echo. Sets `HOL_SHARD`, `SHARDS` +1, `HOL_M06_DONE`, `SHUSH_REFORMED`. Clears `HOL_SHARD_STOLEN`. Shush moves to Pinecrook as the **Night Guide** (see HOL-N). Unlocks HOL-S07 (the Masquerade) and the Sovereign Trials (after 4 Seals).
> **If this makes `SHARDS` = 2, 4 or 6:** on leaving Old Morrow, the Pageturner rings: the Professor calls the player home for the next Interlude (see `01_PROLOGUE_HUB_AND_FINALE.md`).
> **Taleshard Echo note:** this is the item the Pebblox line needs (see `03_CAPEWORTH.md`). It can be held; it doesn't leave the player's Key Items when held.

**Sage scene 2 (no battle) at the Morrowby dock, after HOL-M06**
> *(Morning. Sage is sitting on the dock, feet over the water, eating a fish sandwich.)*
> **SAGE:** Plot twist: you saved another Realm. Shocking. Nobody saw it coming. Except everyone.
> **SAGE:** I found the kid's cape, by the way. It was on her. She was wearing it the whole time.
> **SAGE:** I looked for two hours. She didn't say anything. She thought it was funny.
> *(Sage laughs, then goes quiet.)*
> **SAGE:** You ever think everyone else's story is cooler than yours? Like, Lexa's got this whole legend.
> **SAGE:** Me, I've got a fish sandwich and a photo of my ear.
> **{PLAYER} chooses:**
> - "Your story's not boring." → **SAGE:** "Says the person who just fought a guy in a trench coat at the bottom of a lake."
> - "The ear photo was pretty good." → **SAGE:** "...It WAS good. It was an incredible ear. Thank you."
> **SAGE:** Shush, huh. Kid nobody believed. That's rough.
> **SAGE:** Guess sometimes the monster's just someone who got laughed at. Anyway! I'm off. Don't get eaten.
> *(Sage leaves half the sandwich on the dock. A Ripplet pops up and takes it.)*

---

### HOL-M07: "Under the Last Lamp" (Lexa cameo)
**Type:** Main (short event)
**Where:** Lamplight Lane, Pinecrook, at night   **Trigger:** first time on Lamplight Lane at night after `HOL_SEAL_2`   **Needs:** `HOL_SEAL_2`
**Reward:** none. Sets `HOL_LEXA_SEEN`

> *(Lamplight Lane. Fog. Gas lamps make soft yellow circles. At the far end, someone stands under the last lamp.)*
> *(A tall young woman, very still, with a long coat. A dusty grey moth rests on her glove. It's Lexa.)*
> **LEXA:** ...
> **LEXA:** You're {PLAYER}. Sage's friend.
> **LEXA:** People here spend their whole lives trying to take one clear photo.
> **LEXA:** Some things only show up when you stop trying so hard to see them.
> *(The moth lifts off. She watches it go.)*
> **LEXA:** Tell Sage... No. Never mind.
> *(The lamp flickers. When it steadies, she's gone. Only footprints in the damp, going into the fog.)*
> *(If the player uses the Evidence Lens on the spot: the photo shows only fog and a single lamp.)*

---

## 5. Sovereigns: the Count and the Dreamer

### The legend (told by Old Man Barrow at the Barrow's Rest campfire)
**Old Man Barrow** is Hollowmere's Realm Champion: a huge old mountain man with a white beard down to his belt, a patched wool coat and a voice like a log settling in a fire. He tells stories every night at the campfire at the foot of Frostpeak. Habit: "Now, this happened on a night a lot like tonight..." and "Pass the cocoa."

> *(Barrow's Rest. A big campfire. Logs for benches. Hikers, kids and a few shy Echoes at the edges of the light.)*
> **BARROW:** Sit, sit. Pass the cocoa. Now, this happened on a night a lot like tonight...
> **BARROW:** Before Pinecrook. Before Morrowby. Before the castle had its first cobweb.
> **BARROW:** There was a town by a loch. Old Morrow. And the folk there were scared of the dark.
> **BARROW:** So they lit fires. Bigger fires. Every night, bigger. Till the woods themselves were tired.
> **BARROW:** And two old things woke up to see what all the fuss was.
> **BARROW:** One came down from the crag. A count in a high collar, with wings for a cape.
> **BARROW:** He said, "The night is not your enemy. It is where the stars live. Let me keep it for you."
> **BARROW:** That was **Sanguinar**. He guards the night above. He's polite, and he hates sunrise. Who doesn't.
> **BARROW:** The other came up from the deep. So big it took a week to see all of it.
> **BARROW:** It didn't say much. It dreamed. And the town dreamed with it. Strange dreams. Lovely ones.
> **BARROW:** That was **Cthaloth**, the Dreamer in the Deep. It keeps what's under the water. And under your thoughts.
> **BARROW:** Well, the town listened. It let a little dark back in. And the stories started.
> **BARROW:** Every shadow in the woods. Every ripple on the loch. Every "what was that?"
> **BARROW:** The loch rose up gentle one spring and tucked Old Morrow under like a blanket.
> **BARROW:** Folk moved up the hill and built new towns. And the two old ones put the Mystery in a lantern.
> **BARROW:** And they've kept it ever since. One above. One below. Pass the cocoa.
> *(A kid in the circle raises her hand.)*
> **KID:** Is that true?
> **BARROW:** Well now. If I could prove it, it wouldn't be a very good story, would it?

**If `HOL_SHARD`:**
> **BARROW:** Heard you met 'em both. Down in the Dream Hall. Ha! Folks'll be telling *that* one for years.
> **BARROW:** If you want 'em as partners, you'll need their Crests. Ask the Countess about the Count's.
> **BARROW:** And the Deep's Crest? It's in the bell tower of Old Morrow. Ring all the bells, they say.
> **BARROW:** Me? I'll see you at the Grand Anthology one day. Bring your best. I'll bring cocoa.

---

### HOL-T1: "Before the Sun Comes Up" — Sanguinar, the Count
**Type:** Sovereign
**Where:** The Moonlit Ballroom, top floor of Castle Nocturne   **Trigger:** enter the ballroom between 11 PM and 1 AM holding the Crest of the Count   **Needs:** `HOL_SEAL_1`–`HOL_SEAL_4`, `HOL_CREST_COUNT` (from HOL-S07), `HOL_SHARD`
**Reward:** Pact with Sanguinar (joins at Lv 60). Sets `HOL_PACT_SANGUINAR`, `PACTS` +1

**Trial rule:** *Win before dawn.* A clock shows on screen. The trial starts at 11 PM (or whatever time you enter), and every turn moves the clock forward 15 minutes. At 6:00 AM the sun rises and Sanguinar leaves: the Trial ends with no Pact and can be tried again the next night. Sanguinar heals a little each turn while it's dark ("the night refreshes me"), so the player has to hit hard and keep going.

> *(Moonlight through tall windows. A ballroom with no dancers. A huge chandelier with no candles lit.)*
> *(The Crest of the Count glows in the player's bag. A shadow pours down from the rafters and becomes Sanguinar.)*
> **SANGUINAR:** Good evening, Echoweaver. You have brought my Crest. And your best manners, I trust.
> **SANGUINAR:** I keep the night for Hollowmere. A Pact with me means I would keep it for you as well.
> **SANGUINAR:** But I do not bind myself to anyone who cannot finish before the sun.
> **SANGUINAR:** Night is generous. Night is also short. Show me what you can do before the dawn.
> **{PLAYER} chooses:**
> - "Let's dance." → **SANGUINAR:** "Ha! Delightful. The first dance is mine."
> - "I'll be quick." → **SANGUINAR:** "Everyone says that. Few are."
> **BATTLE (Sovereign Trial):** Sanguinar Lv 60 (Dread/Shadow). Clock: 11 PM → 6 AM.
> **SANGUINAR (at 3 AM):** The darkest hour, Echoweaver. I like it best. Do you?
> **SANGUINAR (at 5 AM):** Do you hear the birds? They are early. They are always early.
> **SANGUINAR (if the sun rises):** *(He raises his cape against the first light.)* Dawn. Our dance is over, for tonight.
> **SANGUINAR (if the sun rises):** Come back tomorrow night. I'll keep the chandelier dark for you. *(Trial ends; retry next night.)*
> **SANGUINAR (if you win):** *(He bows, very low.)* Before the sun. Elegantly done.
> **SANGUINAR:** Then I will keep the night with you, Echoweaver. Wherever you walk, the dark will be a friend.
> *(The player's Lorebook opens. Ink flows into a new page. Sanguinar signs it with one claw, like a quill.)*
> **Sanguinar made a Pact with you!**
> **SANGUINAR:** My cousin in the deep will want to meet you too. Mind your Sanity. It dreams loudly.

**Result:** Sanguinar joins at Lv 60. Sets `HOL_PACT_SANGUINAR`. With Cthaloth also Pacted and both in the party, either can Awaken in battle (Sanguinar: Blood Moon Form).

---

### HOL-T2: "The Dream Is Very Large" — Cthaloth, the Dreamer in the Deep
**Type:** Sovereign
**Where:** Old Morrow: the Bell Tower (Crest), then the Dream Hall (Trial)   **Trigger:** ring all five bells in the Bell Tower; then enter the Dream Hall with the Crest   **Needs:** `HOL_SEAL_1`–`HOL_SEAL_4`, `HOL_SHARD`
**Reward:** Crest of the Deep, then a Pact with Cthaloth (joins at Lv 60). Sets `HOL_CREST_DEEP`, `HOL_PACT_CTHALOTH`, `PACTS` +1

**Finding the Crest: the Five Bells.** Old Morrow's bell tower has five drowned bells. Each one is in a different dark room, and each one rings only if you answer what its little stone plaque asks. The answers are all about Hollowmere stories the player has heard.

> *(Bell Tower, ground floor. A plaque: "I RING FOR THE ONE WHO KEPT THE THUMB.")*
> *(The player picks from: Fogg, Marge, Hollis.)* **Answer:** Marge. *BONNNG.*
> *(Floor 2: "I RING FOR WHAT THE LOCH WEARS TO BED.")* **Answer:** Fog. *BONNNG.*
> *(Floor 3: "I RING FOR WHAT THE FOOTLING BROUGHT TO THE WINDOW.")* **Answer:** A pinecone. *BONNNG.*
> *(Floor 4: "I RING FOR THE NUMBER OF CHAIRS AT THE COUNTESS'S TABLE.")* **Answer:** Forty. *BONNNG.*
> *(Floor 5: "I RING FOR WHAT A MYSTERY IS, IF YOU CAN PROVE IT.")* **Answer:** "Not a very good story." *BONNNG.*
> *(All five bells ring together. The sound goes down and down. From the bottom of the tower, a reply: one huge, slow heartbeat.)*
> *(A dark green stone rises out of the water, carved with a tentacle curled around an eye.)*
> **Got the Crest of the Deep!**
> **If the player doesn't remember an answer:** Shush (after `SHUSH_REFORMED`) gives hints at the Night Guide booth: "Classified. Ha, kidding. It's the pinecone. It's always the pinecone."

**Trial rule:** *Win while your team slowly loses Sanity.* Every Echo starts with 100 Sanity (shown as a swirl meter). Each turn, the Echo in battle loses 10. At 50 or below, it may hit the wrong target or skip its move ("lost in the dream"). At 0, it falls asleep and can't battle again in this Trial. Switching out stops the drain for that Echo. The Taleshard Echo, held, slows the drain to 5 a turn. Radiant moves and any light (Light, Night Lantern) restore 20 Sanity once each.

> *(The Dream Hall. The floor is dark glass. Below it, something vast stirs. Stars drift in the water.)*
> **CTHALOTH:** ...you rang... all of them...
> **CTHALOTH:** ...no one has... in so long...
> *(The Dream Hall fills with dream-shapes: a pie, a blurry fin, a thumb, forty chairs, a pinecone.)*
> **CTHALOTH:** ...I dream... your stories... they are... good ones...
> **CTHALOTH:** ...but to walk... beside me... you must keep... your own mind... inside a very large dream...
> **CTHALOTH:** ...hold on... to yourself... Echoweaver...
> **BATTLE (Sovereign Trial):** Cthaloth Lv 60 (Dread/Tide). Sanity rule on.
> **CTHALOTH (at the first Echo below 50 Sanity):** ...it is... drifting... call it back... gently...
> **CTHALOTH (if the whole team falls asleep):** ...sleep now... dream of me... come back... when you are rested... *(Trial ends; retry any time.)*
> **CTHALOTH (if you win):** ...you held on... all of you... to each other...
> **CTHALOTH:** ...that is... what keeps a mind... in the deep... friends...
> *(A single huge eye opens beneath the glass, warm and gold.)*
> **CTHALOTH:** ...I will dream... beside you... now...
> *(The player's Lorebook opens. A page fills with deep blue ink and a slow, curling signature.)*
> **Cthaloth made a Pact with you!**

**Result:** Cthaloth joins at Lv 60. Sets `HOL_PACT_CTHALOTH`. With Sanguinar also Pacted and both in the party, either can Awaken in battle (Cthaloth: Dreaming Form).

---

## 6. Paragon Egg quest

### HOL-P: "Something Is Stomping Little Morrowby"
**Type:** Paragon
**Where:** Kettleby barn (Morrowby), then the Pine Barrens and Ember Crater   **Trigger:** talk to Old Dot Kettleby at her barn   **Needs:** `HOL_SEAL_2`
**Reward:** **Kaijuvi Paragon Egg** (part 1), **Atomic Core** (part 2). Sets `HOL_PARAGON_EGG`

**Old Dot Kettleby** is a tiny, fierce old woman who builds a model town in her barn: *Little Morrowby*, with tiny boats and a tiny lighthouse that really blinks. Habit: talks in miniature-model terms ("to scale!") and says "Well, I never!"

**Part 1: The Egg**
> *(The Kettleby barn. A whole model town on tables. Half of it is squashed flat.)*
> **DOT:** Well, I never! Look at it! Little Morrowby! Stomped! Three nights running!
> **DOT:** The fish market. The church. The tiny bakery. I glued those tiny buns *one at a time*.
> **DOT:** And look. Footprints. In the paint. To scale, mind you, they'd be as big as a bus.
> *(The footprints are small: about the size of a teacup. Three toes. A tail drag.)*
> **DOT:** Something's coming in at night. Something that thinks it's a giant.
> **DOT:** Catch it in the act for me, dear. Bring your camera. I want proof.
> *(At night, the player hides in the barn. A blurry shadow waddles in and stomps the model lighthouse.)*
> *(It's too fast for three photos. It squeaks, roars a tiny roar, and runs out toward the Pine Barrens.)*
> **DOT:** Did you see it?! It *roared*! A tiny roar! Follow it! I'll guard the bakery.

> *(The Pine Barrens at night. A trail of tiny three-toed tracks. Along the way, tiny squashed things: a pinecone "city," a row of mushrooms.)*
> **PINE BARRENS HIKER:** Something trampled my sandcastle. I'm forty-two. It was a very good sandcastle.
> *(The trail leads to **Ember Crater**: a round crater from an old fallen star. The rocks glow faintly blue.)*
> *(In the middle, a nest of warm stones. A big grey-and-blue speckled egg. And next to it, a toy-sized mess of stomped twigs.)*
> *(A second shadow moves: but it's just a Hoofkit, curled up near the egg for warmth. It bleats and runs.)*
> **{PLAYER} chooses:**
> - Look closer at the egg → *(It's warm. It wobbles. From inside: a tiny, sleepy roar.)*
> - Check the tracks → *(The little tracks go round and round the nest. Then out. Then back. Something was practicing.)*
> *(The egg hops, once, on its own. The tracks were never from a hatchling. The egg itself has been rolling out at night, stomping things, and rolling home.)*
> *(Back at the barn.)*
> **DOT:** An EGG did all that? Well, I never! Well, I *never*!
> **DOT:** That's a giant in there, dear. A real one. It's practicing for when it's big.
> **DOT:** You take it. Give it a whole real world to stomp. Gently. I'll rebuild the bakery.
> **Got the Kaijuvi Paragon Egg!** *(Hatches after about 7,000 steps. One per save file.)*
> **DOT:** And if it ever gets big enough to see over my barn, bring it back to visit. I'll have something for it.

**Part 2: The Atomic Core**
**Trigger:** return to Dot with a **Megasaur** in the party. **Reward:** Atomic Core.
> **DOT:** Well, I— Well, I NEVER! Look at the size of it! It's bigger than my barn!
> **DOT:** Mind the roof, dear. Mind the— oh, it's sitting on the roof. That's fine. That's fine.
> **DOT:** I kept something for you. When the crater cooled, I dug this out of the middle.
> *(A fist-sized blue crystal, humming and glowing, from the heart of the fallen star.)*
> **DOT:** A star-heart from the crater. It's warm all the time. It glows blue in the dark.
> **DOT:** I've a feeling your giant's spines will want it. They go the same blue.
> **Got the Atomic Core!**
> **DOT:** Use it on Megasaur, and stand well back. To scale, it'll be a *big* moment.

**Result:** sets `HOL_PARAGON_EGG`. Kaijuvi → Lizaurus (Lv 30) → Megasaur (Lv 45) → Atomaw (use the Atomic Core) → Kaijuggernaut (Lv 70).
> **Note:** if the Kaijuvi line is traded away, a second Atomic Core can be found at the bottom of Ember Crater (glinting spot) after Part 2 is done, so no one is ever stuck.


*Built in the game 2026-11-30 (`game/js/eggs3.js`): Dot Kettleby's barn, the stakeout, the tiny-track trail across the Pine Barrens (and the hiker), the nest in Ember Crater and the Kaijuvi Egg (7,000 steps). Part 2 gives the Atomic Core for a Megasaur; the spare one glints in the crater. The egg system is in `game/js/eggs.js`: eggs ride in the bag, every step on the map warms them, and the hatching scene (wobble, crack, flash) gives a Lv 1 Paragon. Bag > Paragon Notes lists every egg quest and how far each egg has to go. Changes for the game: the stakeout is a short scene, not a Lens minigame (the egg is too fast to photograph).*

---

## 7. Side quests

### HOL-S01: "The Wall of Fame"
**Type:** Side
**Where:** Sighting Diner, Pinecrook   **Trigger:** talk to Marge after HOL-M02   **Needs:** `HOL_M02_DONE`
**Reward:** Moonblood Ink x5 (per 5 species), the **Zoom Strap** (Evidence Lens holds focus longer), Marge's Famous Pie (heals full HP, once). Sets `HOL_S01_DONE`

> **MARGE:** Hon, the Wall's back up, but it's all old stuff. It needs *fresh* sightings.
> **MARGE:** Bring me clear photos. Five kinds of Hollowmere critter. Then ten. Then all six lines.
> **MARGE:** I'll frame every one. Your name on a little brass plate. "Seen by {PLAYER}."
*(The player completes Evidence on Hollowmere Echoes. Each new species adds a photo.)*
> **MARGE (5 species):** Look at that! A Hoofkit with its mouth open! It looks like it's singing!
> **MARGE (10 species):** Ten! Folks are driving in from Morrowby just to see the Wall. I've had to buy more forks.
> **MARGE (all six lines):** Every line in Hollowmere. On my wall. Granny would've fainted. Here, take the strap. And pie.

---

### HOL-S02: "Bolts From the Blue"
**Type:** Side (evolution item)
**Where:** Gravenhollow rooftops and the Stormtower   **Trigger:** talk to Tobias Lugg at the Stormtower stairs   **Needs:** `HOL_SEAL_4`
**Reward:** **Lightning Rod** (Patchlem → Reanimator), 600 coins. Sets `HOL_S02_DONE`

**Tobias Lugg** is Galvani's nervous teen assistant: a too-big lab coat, a clipboard, a squeaky voice. Habit: "Sorry! Sorry. Sorry."
> **TOBIAS:** Sorry! Hi! Sorry. I lost the Lightning Rods. All of them. The doctor isn't mad. She *says*.
> **TOBIAS:** I left them on the roof to dry, and the Glowmoths took them. They like shiny things.
> **TOBIAS:** They're up on the rooftops of Gravenhollow. Five rods. I'm scared of heights. And moths. Sorry.
*(Climb on five rooftops at night. On each, a Glowmoth sits on a rod like a perch. Battle it or offer it a Tomato Soup to move.)*
> **TOBIAS (you bring 4):** Four! Sorry, I mean, thank you! Four! One more!
> **TOBIAS (you bring all 5):** All five! The doctor will be so... medium-pleased. Here. Keep the spare.
> **TOBIAS:** Use it on a Patchlem? Huge sparks. Sorry. I mean: huge, *good* sparks.
> **Got the Lightning Rod!**

---

### HOL-S03: "The Lamplighter's Last Round"
**Type:** Side (evolution help)
**Where:** Lamplight Lane, Pinecrook, at night   **Trigger:** talk to Wick Penhallow by the first lamp   **Needs:** `HOL_M02_DONE`
**Reward:** **Night Lantern** (key item: lights dark places, works like Light), Fine Ink x5. Sets `HOL_S03_DONE`

**Wick Penhallow** is the old lamplighter. Long pole, wool scarf, rhymes almost everything. Habit: speaks in little couplets.
> **WICK:** Seven lamps along the lane, the Redactors made them plain.
> **WICK:** Blackout Ink upon the glass. Light the lamps, and let me pass.
*(Seven lamps. Wipe each with a rag. One has a Redactor grunt "fixing" it.)*
> **GRUNT N:** This lamp is too atmospheric. I'm making it a regular bulb.
> **BATTLE:** Redactor Grunt N (Glowmoth Lv 14)
> **GRUNT N (if you win):** Fine. It's atmospheric. Atmosphere wins.
> **WICK (all lit):** Seven lit and glowing bright. Watch the moths come out tonight.
*(A cloud of Glowmoths circles the lamps.)*
> **WICK:** A Glowmoth in the lamplight's glow will rise up tall, if it's ready to grow.
> **WICK:** *(plain voice)* That is: level up a Glowmoth here, at night, by a lamp. It'll Ascend.
> **WICK:** Here, my old lantern. My knees are done. The dark is yours. Go have some fun.
> **Got the Night Lantern!**

---

### HOL-S04: "Foghorn Fergus"
**Type:** Side (evolution help)
**Where:** Morrowby Lighthouse   **Trigger:** talk to Fergus at the lighthouse   **Needs:** `HOL_M03_DONE`
**Reward:** **Fog Horn** (key item: once per in-game day, blow it on the Loch Morrow shore to bring fog over Morrowby and the loch for one hour). Sets `HOL_S04_DONE`

**Fergus MacTavish** keeps the lighthouse. Huge red beard, yellow raincoat, deep voice. Habit: "Aye," and he forecasts the weather by sniffing.
> **FERGUS:** Aye. The Redactors broke me foghorn when they ran their vacuums. Bent it like a noodle.
> **FERGUS:** Without it, I can't call the fog when the loch wants it. And the wee Lochlings want it.
> **FERGUS:** Fetch me three things. Brass pipe from the fish market. Bellows from Dot's barn. And a good set of lungs.
> **FERGUS:** The lungs are yours. Ha! Aye.
*(Collect the pipe and bellows. Return.)*
> **FERGUS:** Now blow, lad. Lass. Echoweaver. BLOW!
*(The player blows. HOOOOOOOONNNNK. Fog rolls in over the whole loch.)*
> **FERGUS:** Aye! That's the stuff. Take the spare horn. Use it once a day, no more. Fog's a guest, not a lodger.
> **FERGUS:** Lochling grows up in fog. Blow that, level one up, and watch it stretch.
> **Got the Fog Horn!**
> **FERGUS (later, any visit):** *(sniff)* Fog tomorrow morning. *(sniff)* Storm over Gravenhollow by Friday. Aye.

---

### HOL-S05: "The Thirteenth Kid"
**Type:** Side (evolution help)
**Where:** Thirteen Pines homestead, the Pine Barrens, at night   **Trigger:** talk to Ma Larkin   **Needs:** `HOL_M04_DONE`
**Reward:** **Streak Bell** (key item: shows your current win streak; rings at 13), Gilded Ink x3. Sets `HOL_S05_DONE`

**Ma Larkin** has twelve kids and one Hoofkit she raised from an egg. She calls it "Thirteen." Habit: counts kids out loud, always.
> **MA LARKIN:** One, two, three... eleven, twelve. And— no Thirteen. Where's Thirteen?
> **MA LARKIN:** Our Hoofkit. Little hooves, little wings. Ran off when the floodlights scared her.
> **LARKIN KID 7:** She's not a devil, she's our sister! Mostly! She eats the curtains!
*(The Pine Barrens at night. Follow small scorch marks and hoofprints. Thirteen is a blurry shadow. Photograph her 3 times; she's too scared to battle and runs home on the third photo.)*
> **MA LARKIN:** One, two... twelve, THIRTEEN! All here! Thank you, Echoweaver.
> **MA LARKIN:** Here's a tip from a mother of thirteen. A Hoofkit gets its big wings on its own. Pinewing, they call it.
> **MA LARKIN:** Bring a Pinewing out here after dark and level it up. It'll grow into a real screecher.
> **MA LARKIN:** And a Leedsfiend that wins thirteen battles in a row? Lucky thirteen. You'll see.
> **MA LARKIN:** Take this bell. Rings when you've won thirteen straight. Ours rings all day.
> **Got the Streak Bell!**

---

### HOL-S06: "Goat Trouble"
**Type:** Side (evolution help)
**Where:** Coyle Goat Farm, by Gloomwater Bog   **Trigger:** talk to Farmer Ezra Coyle   **Needs:** `HOL_SEAL_1`
**Reward:** **Drain Tally** (key item: counts HP drained by each Echo), move tutor for **Leech Bite** (a draining move), 400 coins. Sets `HOL_S06_DONE`

**Ezra Coyle** is a slow-talking goat farmer in overalls. Habit: everything is "not a problem, exactly."
> **EZRA:** It's not a problem, exactly. Something's been sneaking into the goat pen at night.
> **EZRA:** Doesn't hurt 'em. Just... sips their water. Leaves the goats real confused.
> *(At night, a spiny shadow. Photograph it 3 times. It's a wild Chupip, Lv 12, drinking from the trough.)*
> **EZRA:** A Chupip. Well. It's thirsty, is all. Not a problem, exactly.
> **EZRA:** I'll put out a second trough. Everybody wins. Goats included.
> **EZRA:** Tell you something about Chupips. The little ones grow by draining. HP, from battles.
> **EZRA:** Spinechupa that drains a thousand HP? It hops up big and spiky. I keep count with this.
> **Got the Drain Tally!**
> **EZRA:** And I'll teach your Echo Leech Bite, if you like. Not a problem. Exactly.

---

### HOL-S07: "The Midnight Masquerade"
**Type:** Side (Sovereign Crest)
**Where:** Castle Nocturne   **Trigger:** talk to Greaves after HOL-M06   **Needs:** `HOL_SHARD`
**Reward:** **Crest of the Count**, a Masquerade Mask (cosmetic). Sets `HOL_CREST_COUNT`

> **GREAVES:** The Countess is holding her first Masquerade in a century. You are invited. You are the guest of honor.
> **GREAVES:** Costume is required. The Countess suggests "anything but sunlight."
*(Pick a mask: moth, ape, loch monster or bat. Night. The ballroom is full: Marge, Fogg, Hollis, Galvani, Shush in a fedora mask, villagers.)*
> **VESPER:** Darling! You came! Isn't it a drrreadful crowd? I've never been happier.
> **SHUSH:** I'm here as a Night Guide. Officially. I'm also here for the soup.
> **GALVANI:** The Countess raised my rent. I'm dancing anyway. Sparks, people!
> *(At midnight, the chandelier flickers. Every candle blows out. Guests gasp, then laugh.)*
> *(In the dark, a cool hand drops something into the player's palm. When the candles relight, no one is there.)*
> *(It's a silver crest shaped like a bat with its wings folded like a cape.)*
> **VESPER:** *(very quietly)* He came. He hasn't come to a party in a hundred years. He must like you, darling.
> **VESPER:** That is the Crest of the Count. Take it to the Moonlit Ballroom, between eleven and one. And hurry, before the sun.
> **Got the Crest of the Count!**

---

### HOL-S08: "Ghost on the Silver Bridge"
**Type:** Side (evolution help)
**Where:** Silver Bridge, at night   **Trigger:** talk to Mabel Thistlewood in the toll booth   **Needs:** `HOL_M04_DONE`
**Reward:** Gilded Ink x3, Moth Dust x3 (raises Bond with Mothlet-line Echoes). Sets `HOL_S08_DONE`

**Mabel Thistlewood** has run the toll booth for fifty years. There is no toll. She just likes the booth. Habit: knits, and says "Mark my words."
> **MABEL:** Every night, mark my words, a tall fellow with red eyes stands on the middle span.
> **MABEL:** Never says a thing. Just watches the river. Fifty years. I've knit him a scarf.
> **MABEL:** I'm too shy to give it to him. Would you?
*(Middle span, night, fog. A tall shadow with red eyes. Photograph it 3 times. It's a Pleasantwing, too shy to fight. It takes the scarf, and wraps it around its neck.)*
> **MABEL:** He wore it! Mark my words, that's the best thing that's happened on this bridge.
> **MABEL:** That fellow started as a little Glowmoth, you know. Grew up under a street lamp.
> **MABEL:** And a Pleasantwing who levels up on the Silver Bridge? Grows big. Real big. Wings like a storm.
> **MABEL:** Here. Moth Dust. Moths love it. So do I. Don't tell anyone.

---

## 8. Evolution quests

### HOL-E01: "Last Sighting"
**Type:** Evolution (story chapter)
**Where:** Ranger Station, Barrow's Rest, then the Frostpeak summit   **Trigger:** talk to Hollis with any Footling-line Echo in the party, or after finding the "Big Footprint" spot by the Whispering Pines creek   **Needs:** `HOL_SEAL_1` to start; `HOL_SEAL_4` (Climb) to reach the summit
**Reward:** Hollis's old photo (key item), Gilded Ink x3, 2,000 coins. Sets `HOL_LAST_SIGHTING` (**Yetimount can now Ascend into Gigantopith at Lv 55**)

> *(The Ranger Station. Hollis takes the blurry photo down from over her desk.)*
> **HOLLIS:** Forty-one years ago. I was a junior ranger. Lost on Frostpeak in a whiteout.
> **HOLLIS:** Couldn't see my own hand. Thought that was it for me. Then something lifted me up.
> **HOLLIS:** Big. Warm. Smelled like pine and snow. Carried me down to the trail and set me on a rock.
> **HOLLIS:** I took this picture as it walked away. It's the last anyone ever saw of it.
> **HOLLIS:** They called it the Last Sighting. Folks laughed. Said I photographed a snowdrift.
> *(It is, honestly, mostly snowdrift. But there's a shape. A huge, kind shape.)*
> **HOLLIS:** I never got to say thank you. Mm-hm. That's the part that sticks.
> **HOLLIS:** Your Echo there, that big-footed one. It's been sniffing at that photo like it knows.
> **HOLLIS:** Maybe it does. Will you walk up the mountain with an old woman? Slowly?

> *(Barrow's Rest. Old Man Barrow at the fire.)*
> **BARROW:** Hollis! Haven't seen you up here since... well. Since.
> **HOLLIS:** Mm-hm. Barrow. You still telling that story wrong?
> **BARROW:** I tell it *better*. In my version you weren't crying.
> **HOLLIS:** I was nineteen and freezing. I was allowed.
> **BARROW:** Summit's clear tonight. First time in years. Might be it wants to be found.

> *(Frostpeak. Snow. Big footprints appear, then vanish, then appear again ahead. The player follows.)*
> *(Halfway up, a blurry shape in the snow. Photograph it 3 times. It becomes a wild Shagfoot, Lv 30, which waves and lopes off uphill. Optional battle.)*
> **HOLLIS:** It's leading us. Woods'll tell you, if you let 'em. So will mountains.
> *(The summit. The player needs Climb for the last cliff. Hollis waits below; the player and {LEAD} go up.)*
> *(At the top: a wide snowy hill with pine trees growing out of it. Moss on two huge boulders.)*
> *(The hill breathes.)*
> *(The "boulders" are shoulders. The "hill" is a colossal, ancient ape, asleep, with a forest on its back.)*
> *(It opens one eye. It looks at {LEAD}. Then at the player. Then down the mountain, where Hollis is waving.)*
> *(The giant lifts one enormous hand, very gently, and waves back.)*
> **HOLLIS (calling up):** Thank you! THANK YOU! Forty-one years! Thank you!
> *(Her voice echoes. Snow sifts off the trees. The giant closes its eye, smiling, and goes back to sleep.)*
> *(The player raises the Evidence Lens. Then lowers it. Some sightings don't need proof.)*
> **{PLAYER} chooses:**
> - Take the photo → *(The photo comes out perfectly clear. The player gives it to Hollis later.)*
> - Don't take the photo → *(Hollis, later: "Mm-hm. Good choice. Some things you keep up here." She taps her heart.)*
> *(Back at the station.)*
> **HOLLIS:** I'll be. Still up there. Older than me. Older than the mountain, maybe.
> **HOLLIS:** That's what your Echo's line grows into, you know. If it's got the heart for it.
> **HOLLIS:** A Yetimount that's seen the old one... it knows what it can become. Mm-hm.
> **HOLLIS:** Raise it to fifty-five. It'll grow into a mountain all its own.

**Result:** sets `HOL_LAST_SIGHTING`. From now on, a **Yetimount** that reaches Lv 55 (or levels up at Lv 55+) Ascends into **Gigantopith**. If the player has no Footling-line Echo, the chapter can still be finished (the flag is set for later).
> **Reminder of the line:** Footling → Shagfoot (Lv 16) → Sasquatchet (Lv 32) → Yetimount (level up anywhere on Frostpeak) → Gigantopith (Lv 55 after this chapter). Barrow says at the fire: "That big Sasquatchet of yours? Level it up anywhere on this mountain and it'll go white as the snow."

---

### HOL-E02: "The Case of the Bog Ghost" (Sleuthane, from Toonvale)
**Type:** Evolution
**Where:** Pinecrook Constable's Office, then Gloomwater Bog   **Trigger:** talk to Constable Doris Mudge (any time); the special scene plays when a **Sleuthane** in the party levels up anywhere in Hollowmere   **Needs:** none
**Reward:** Honorary Deputy Badge (cosmetic), Mystery Snack x3 (also counts for Toonvale's Snack Club), 500 coins. Sets `HOL_E02_DONE`

**Constable Doris Mudge** is Pinecrook's only officer. Magnifying glass, notebook, a tiny police hat. She has read every detective story ever. Habit: "Elementary!" (wrongly) and "Case closed!" (too early).
> **MUDGE:** Halt! Oh, a citizen. Constable Mudge. Pinecrook's finest. Also its only.
> **MUDGE:** I've got a case. The Bog Ghost. Glowing sheet, spooky moaning, scares off the frog-pickers.
> **MUDGE:** Case closed! It's a ghost. ...Unless it isn't. Case re-opened.

**If a Sleuthane is in the party:**
> **MUDGE:** Is that... is that a DETECTIVE DOG? In a deerstalker? With a flashlight?!
> **MUDGE:** I've waited my whole career for a partner like you! Not you. The dog. Sorry. Both of you.
> **MUDGE:** In Hollowmere, they say a detective dog grows up when it unmasks a monster. Let's find one!

**If no Sleuthane is in the party:**
> **MUDGE:** Toonvale's got a detective dog, I hear. Big, gangly, scared of everything, brave anyway.
> **MUDGE:** If you ever bring a Sleuthane here and it levels up, it'll unmask a monster. Mark my notebook.

> *(Gloomwater Bog at night. A glowing sheet floats over the reeds, moaning "Wooooo. Go hooome.")*
> *(Battle it: it's a Redactor grunt in a bedsheet with a flashlight inside.)*
> **BATTLE:** "The Bog Ghost" (Redactor Grunt O: Spinechupa Lv 16, Glowmoth Lv 16)
> *(After the battle, if a Sleuthane is in the party, Mudge pins a paper Deputy Star on its collar. "Promotion!" The Sleuthane gains one level on the spot, so it always levels up here.)*
> **If a Sleuthane levels up during or after this battle (or at any level-up in Hollowmere):**
> *(Sleuthane's ears go up. It sniffs. It grabs the sheet in its teeth and PULLS.)*
> *(Under the sheet: a grunt with a flashlight, a megaphone and a rubber monster mask. Sleuthane pulls that off too.)*
> *(Under the mask: a second, smaller mask. Sleuthane pulls that off. Under it: the grunt, very embarrassed.)*
> **GRUNT O:** Okay! Okay! I was scaring folks off so we could fill the bog with floodlights!
> **GRUNT O:** My plan was flawless! Ruined by a kid and a very tall, very nervous dog!
> *(Sleuthane glows. A page turns. It Ascends into **Unmaskane**.)*
> **MUDGE:** UNMASKED! The ghost was a guy all along! I KNEW it! I didn't know it. But I hoped it!
> **MUDGE:** Case closed! For real this time. Here, Deputy. You and your very good dog.
> **If no Sleuthane:** *(The player pulls off the sheet themself.)* **MUDGE:** "Elementary! Case closed. Mostly."

> **Note:** a Sleuthane Ascends into Unmaskane on its first level-up anywhere in Hollowmere, quest or not. If it happens elsewhere, Mudge says on the next visit: "I heard a dog unmasked a scarecrow in Morrowby! Was that YOU? Case closed!"

---

### HOL-E03: "Lab Hours"
**Type:** Evolution
**Where:** The Castle Lab, Stormtower   **Trigger:** talk to Dr. Galvani after HOL-C4   **Needs:** `HOL_SEAL_4`
**Reward:** Spark Tonic x2 (heals paralysis), lab access at any time. Sets `HOL_E03_DONE`
> **GALVANI:** Lab hours are open! Bring me your stitched-up friends.
> **GALVANI:** A Reanimator that levels up at fifty-two *right here* becomes something... amazing.
> **GALVANI:** Big. Sparky. Thoughtful. It'll have a storm for a crown and a very sad, very kind face.
> **GALVANI:** Not a monster. A friend who's had a lot of surgery. Just like Bertha.
> *(The lab table glows when a Reanimator Lv 52+ is in the party. Level it up here to Ascend into Prometheon.)*
> **GALVANI (on Ascension):** Look at you! LOOK AT YOU! Sparks, people! SPARKS! *(She cries a little. Into her goggles.)*

---

## 9. NPC lines

### HOL-N: Fogbank Crossing
> **BUS SHELTER SIGN:** RIFT GATE. NEXT BUS: EVENTUALLY. LAST BUS: ALSO EVENTUALLY.
> **WAITING HIKER:** I've been waiting for the bus for three days. I don't think there is a bus. It's nice here, though.
> **TRAVELING SALESMAN:** Fog repellent! Ten coins! ...It's a fan. It's just a fan.

### HOL-N: Pinecrook
> **MARGE (diner, any time):** Pie of the day is huckleberry. Sighting of the day is *you*, hon.
> **GIZZARD (Ink & Bait shopkeeper):** Ink on the left, worms on the right. Don't mix 'em up. Again.
> **INNKEEPER BEA (Snug Bear Inn):** Rest up, sweetie. The bear on the sign is a real bear. He sleeps in room four.
> **DEPUTY RAY:** I've never seen a cryptid. Not once. I think they avoid me. I'm very loud.
> **GOSSIP GLADYS:** Did you hear? The Countess has forty chairs. FORTY. Who's sitting in them? Nobody knows!
> **GOSSIP GLADYS (after HOL-C3):** Did you hear? *I'm* sitting in one now. Tuesdays. Lovely soup.
> **KID SKIP:** I saw the Hollow Ape! It was huge! It was THIS big! *(holds hands about a foot apart)*
> **KID JUNE:** I have a photo of a monster. *(It's a photo of her dog.)* He's a monster at bath time.
> **SCOUT TILLY (after HOL-C1):** Forty-one owls. I'm sticking with it. The red-eyed one counts.
> **OLD HANK (tip-giver, on the porch):** Wild critters here show up as shadows. Walk slow, snap steady. Three times.
> **OLD HANK:** And a critter you've snapped before? Two photos'll do. They know you.
> **TOWN HALL SIGN (after HOL-M01):** PINECROOK: 313 SIGHTINGS AND COUNTING. (313th: an Echoweaver, in the fog.)
> **SHUSH, NIGHT GUIDE (after `SHUSH_REFORMED`, booth on Lamplight Lane at night):** Night tours! Nothing to see here! That's a joke now. There's loads to see.
> **SHUSH:** I keep one flashlight now. Just the one. *(He pats his coat.)* Okay, two.
> **SHUSH (if `EDMUND_KNOWN`):** If you see the Editor... tell him Shush says thanks for the job. And sorry I quit.
> **If `HOL_SHARD_STOLEN` (any Pinecrook NPC):** "That big shape in the woods? Just a log. Always was a log." *(They say it flatly, then frown, like something is missing.)*

### HOL-N: Whispering Pines and Gloomwater Bog (route trainers)
> **HIKER DALE:** I've hiked these woods for twenty years! I've seen... trees! So many trees!
> **BATTLE:** Hiker Dale (Fawnling Lv 10, Questlet Lv 11)
> **HIKER DALE (defeat):** You've got trail legs, kid. I've got trail blisters.
> **CRYPTO-KID KEVIN:** My Lorebook has ninety blurry photos! I'm basically an expert!
> **BATTLE:** Crypto-Kid Kevin (Mothlet Lv 10, Chupip Lv 11)
> **CRYPTO-KID KEVIN (defeat):** Okay, ninety blurry photos and one clear loss.
> **BOG FISHER NELL:** Shh! You'll scare the frogs! ...You scared the frogs. Battle me.
> **BATTLE:** Bog Fisher Nell (Ripplet Lv 12, Spongelet Lv 12)
> **BOG FISHER NELL (defeat):** The frogs are laughing at me. I can tell.

### HOL-N: Morrowby
> **FOGG (boathouse, any time):** And here we observe the Echoweaver returning to its natural habitat. Splendid!
> **FERGUS (lighthouse):** *(sniff)* Smells like fog. *(sniff)* Smells like you need a nap. Aye.
> **DOT KETTLEBY (barn):** Mind Little Morrowby. That's the tiny church. You're standing on the tiny graveyard. It's for gnomes.
> **FISHMONGER PADDY:** Fresh fish! Fresh-ish fish! Fish I found!
> **INNKEEPER OONA (Lochside Inn):** Rest up. Your room has a loch view. It's a fog view. Same thing.
> **INK SHOP CLERK ROWAN:** Moonblood Ink's our best seller. Second best: waterproof notebooks.
> **TOURIST BETTY:** I came all this way to see the Loch Lady. I've seen fog. Very nice fog. Five stars.
> **OLD SEAMUS (tip-giver, on the pier):** Want a Nessaur to show what she's really made of? Bring her here. Night. On the loch itself.
> **KID MOIRA:** My granny says the loch has a city at the bottom. With a bell. I listen for it at bedtime.
> **If `HOL_SHARD_STOLEN`:** **TOURIST BETTY:** "There's no Loch Lady. It's just ripples. ...Why does that make me sad?"

### HOL-N: Gloaming Gorge, Silver Bridge and the Pine Barrens (route trainers)
> **BIRDWATCHER PIP:** That's no bird! That's a moth the size of a mailbox! Help me photograph it!
> **BATTLE:** Birdwatcher Pip (Mothlet Lv 14, Glowmoth Lv 15)
> **BIRDWATCHER PIP (defeat):** I'll stick to birds. Birds don't stare back.
> **CAMPER WREN-ANNE:** My tent's haunted. It's a pop-up tent. It pops up when I'm asleep.
> **BATTLE:** Camper Wren-Anne (Hoofkit Lv 15, Chupip Lv 15)
> **CAMPER WREN-ANNE (defeat):** You beat me fair. My tent is cheering.
> **NIGHT RANGER OSWALD:** Out after dark in the Barrens? Brave or silly. Let's find out.
> **BATTLE:** Night Ranger Oswald (Pinewing Lv 17, Spinechupa Lv 16)
> **NIGHT RANGER OSWALD (defeat):** Brave. Definitely brave. A little silly.

### HOL-N: Gravenhollow
> **GREAVES (castle door, by day):** The Countess is resting her eyes. Until sundown. She will be informed you were... sunny.
> **BAKER HILDE:** I bake bat-shaped buns. They're just round buns. I tell people they're bats.
> **OLD TOM GRUBB:** Hundred-and-twelve stairs in the castle. I counted. I'm going back to count again.
> **LITTLE ODILE:** I'm a vampire. *(She is wearing a cape over pajamas.)* I'm also allowed one cookie.
> **TOBIAS LUGG (Stormtower stairs):** Sorry! Mind the stairs. Mind the cables. Mind— sorry. Mind everything.
> **INN KEEPER MORWENNA (Crooked Crow Inn):** Rooms with or without cobwebs. Without costs extra.
> **INK SHOP KEEPER BRAM:** Moonblood Ink, Fine Ink, Gilded Ink. And candles. Everyone here needs candles.
> **WEATHER WATCHER IGNATIUS (tip-giver):** Thunder over the tower about one day in three. Stitchit love it. They come down from the roofs to grow.
> **GOSSIP AGATHA:** The doctor up the tower makes monsters! Well. She fixes them. Same thing. No, it isn't.
> **If `HOL_SHARD_STOLEN`:** **LITTLE ODILE:** "Mommy says the castle's just an old building. I don't want it to be just an old building."

### HOL-N: Barrow's Rest and Frostpeak
> **BARROW (campfire, any night):** Pass the cocoa. Want a story? *(Tells one of three short tales: the Hollow Ape, the Loch Lady, the Moth on the Bridge.)*
> **BARROW (tip):** That big Sasquatchet of yours? Level it up anywhere on this mountain and it'll go white as the snow.
> **AUNT LOU PICKETT (snowshoes, retired):** Marge gave you my Lens? Ha! Good. Snap something for me. Something with *teeth*. Friendly teeth.
> **SNOWBOARDER ZEKE:** Dude. Dude! I saw a yeti! Or a guy in a white coat. Either way. Dude.
> **HOT COCOA VENDOR MILLIE:** Cocoa! Two coins! Marshmallows are free. Unless a Footling steals them. Then they're stolen.
> **MOUNTAINEER GRETA:** Summit's a cliff. You'll need an Echo that Climbs. The doctor in Gravenhollow can help with that.
> **BATTLE:** Mountaineer Greta (Gleipup Lv 18, Shagfoot Lv 19)
> **MOUNTAINEER GRETA (defeat):** You climb battles like I climb mountains. One handhold at a time.

---

## 10. Pageturner contacts

**Marge Pickett** (added after HOL-M02)
> **Call 1:** Hon! It's Marge. Somebody says they saw a moth-man at the bridge. I says, "Pics or it didn't happen." Go get pics!
> **Call 2:** Marge again. Pie's out of the oven. Huckleberry. I'm just telling you. I'm not saying come. ...Come.
> **Call 3 (after `SHUSH_REFORMED`):** That trench-coat fella hung his own photo on the Wall. A blurry one. Of him. Smiling. Cutest thing.

**Professor Fogg** (added after HOL-C2)
> **Call 1:** And here we observe... a phone call! Splendid. Just checking in. The loch says hello. Probably.
> **Call 2:** Fog forecast! Tomorrow morning, very thick. Bring your Lochling, dear. Splendid growing weather.
> **Call 3 (night):** It's late, I know. But I saw TWO humps tonight. Two! I may never sleep again. Wonderful!

**Shush** (added after `SHUSH_REFORMED`)
> **Call 1:** This is Shush. That's classified. Ha. Not anymore. I just wanted to say I took a night walk. No flashlight. Well, one.
> **Call 2:** I found the Footling. From my window. It's grown up now. I gave it a pinecone. It gave me back... a bigger pinecone.
> **Call 3:** Night tours are booked solid. Turns out people *like* not knowing what's out there. Who knew? You knew.

> Every call counts toward Dialhoot's 10 calls (see `08_MIDNIGHT_MARQUEE.md`).

---

## 11. New things other files should know about

| Thing | Type | Notes |
|---|---|---|
| Evidence Lens, Zoom Strap | Key items | Hollowmere catching twist |
| Night Lantern | Key item | Works like Light. From HOL-S03 |
| Fog Horn | Key item | Calls fog at Loch Morrow once a day. From HOL-S04 |
| Streak Bell | Key item | Shows win streak; rings at 13. From HOL-S05 |
| Drain Tally | Key item | Counts HP drained. From HOL-S06 |
| Lightning Rod | Evolution item | From HOL-S02 |
| Atomic Core | Evolution item | From HOL-P part 2 (spare in Ember Crater) |
| Taleshard Echo (Mystery) | Key item / holdable | Given by Sanguinar in HOL-M06 |
| Tomato Soup, Marge's Famous Pie, Moth Dust, Spark Tonic, Mystery Snack | Items | Healing, Bond and quest items |
| Move: Leech Bite, "Pine Volley" manual | Moves | Ezra Coyle (tutor), Ranger Hollis (reward) |
| Seals: Trail (Cut), Ripple (Surf), Fang (Light), Spark (Climb) | Seals | Hollowmere's four |
| Shush becomes Pinecrook's Night Guide | Story | Already reformed before the Cutting Room: there, a Redacted Copy fights in his room and the real Shush arrives to help (`01`, PRO-M09). Visits Prologue Village on nights off |

---

## 12. Evolution checklist

| Echo | Requirement | Where/how in this file |
|---|---|---|
| Sasquatchet → Yetimount | Level up on Frostpeak | Frostpeak landmark (whole mountain); Barrow's tip (HOL-N, HOL-E01) |
| Yetimount → Gigantopith | Lv 55 after the "Last Sighting" chapter | **HOL-E01** "Last Sighting" with Ranger Hollis (`HOL_LAST_SIGHTING`) |
| Lochling → Nessaur | Level up in fog | Fog weather in Morrowby and Loch Morrow; Fog Horn from **HOL-S04**; Fogg's tip (HOL-C2) |
| Nessaur → Plesiosovran | Level up on Loch Morrow at night | Loch Morrow landmark; Old Seamus tip (HOL-N Morrowby); Fogg's tip (HOL-C2) |
| Glowmoth → Pleasantwing | Level up at night near a street lamp | Lamplight Lane landmark; **HOL-S03** |
| Pleasantwing → Mothmaw | Level up on the Silver Bridge | Silver Bridge landmark; **HOL-S08** |
| Boltneck → Patchlem | Lv 32 | Normal level-up |
| Patchlem → Reanimator | Lightning Rod | **HOL-S02** "Bolts From the Blue" |
| Reanimator → Prometheon | Lv 53 at the Castle Lab | Castle Lab landmark; **HOL-E03** "Lab Hours" |
| Stitchit → Boltneck | Level up in a thunderstorm | Gravenhollow storms; barometer forecast (HOL-C4); Ignatius tip (HOL-N) |
| Pinewing → Leedsfiend | Level up in the Pine Barrens at night | Pine Barrens landmark; **HOL-S05** |
| Leedsfiend → Barrenshade | Win 13 battles in a row | Streak Bell from **HOL-S05** |
| Spinechupa → Chupacabrix | Drain 1,000 HP total | Drain Tally and Leech Bite from **HOL-S06** |
| Chupacabrix → Barbfiend | Lv 31 at night | Normal level-up at night |
| Megasaur → Atomaw | Atomic Core | **HOL-P** part 2 (spare in Ember Crater) |
| Kaijuvi line | Paragon Egg | **HOL-P** part 1 (`HOL_PARAGON_EGG`) |
| Sleuthane → Unmaskane (Toonvale) | Level up in Hollowmere | **HOL-E02** with Constable Mudge |
| Pebblox line (Capeworth) | Holds Taleshard Echoes | Mystery Taleshard Echo from **HOL-M06** |
| Sanguinar, Cthaloth | Pacts | **HOL-S07** (Crest of the Count) + **HOL-T1**; Five Bells + **HOL-T2** |

---

## 13. The Expanded Hollowmere: new Echoes, NPCs, quests and gear

_Expansion draft. Adds the 50 new Echo families from `tools/expansion/hollowmere.py` (also in `ROSTER.md` after the Realm's first lines). Nothing above this line changes. Same rules as the rest of the file: Evidence catching, the T1-T4 level scale, spooky-fun, no gore._

### 13.1 Why Hollowmere got bigger

Everywhere in every world, somebody sits by a fire and says, "My cousin's friend saw it." Those stories drift on the campfire smoke. They drift here. Hollowmere has been quietly growing new corners to hold them: a sea cave, a river village, a red desert mesa, a gum-tree billabong, a birch wood, a steaming jungle valley.

The person who notices first is a traveling folklorist, **Professor Ottoline Bracken** (HOL-S14). She is thrilled. Every new corner is a new "variant," and variants are her favorite thing in the world.

> **BRACKEN:** Every place tells the big-footed-thing story a little differently. Ah, a variant!
> **BRACKEN:** And Hollowmere keeps *all* of them. It's not one story, dear. It's every telling at once.

**Design notes for the whole section**
- **Evidence:** all 50 new families use Evidence in the wild (3 photos, then 2 once they're in the Lorebook), like the Realm's first six lines. One exception: **Lurktrunk** (see 13.4, "the Back Snap").
- **Battle levels:** every new trainer, grunt and quest battle below is written at **T1**. Add **+12 (T2), +24 (T3), +34 (T4)** and use the next Ascension stage where the level allows it, exactly like the grunts above. Wild levels in the find table use the same rule.
- **Split second stages:** where `ROSTER.md` says only "Level up" for the second stage of a split branch, use the main line's next level (for example, Hearthstag → Kindlehorn at Lv 54, the same as Famishade → Wintermaw). The exact levels are in the checklist (13.13).

### 13.2 New places on the map

These join the map in Section 1. "Counts as" means the new spot is part of an older place for every Ascension rule.

| # | Place | Reached from | Opens | Counts as | What's there |
|---|---|---|---|---|---|
| 11 | **Sealsong Sea Caves** | Surf west around the point from the Morrowby Lighthouse | `HOL_SEAL_2` (Surf). The Deep Grotto needs Light or the Night Lantern | Its own place | Echoing sea caves full of seals and old nets. **Granny Morag's net hut**, **Captain Astrid's tour boat** |
| 12 | **Floe Point** | North end of the Sealsong Caves | `HOL_SEAL_2` | Its own place (always snowing) | A cold, snowy tip of rock where ice floes drift in from somewhere very far south |
| 13 | **Mizuhashi** (river village) | A lantern path down from Gloaming Gorge, below the Silver Bridge | `HOL_M03_DONE` | Its own place | A small river village of paper lanterns and cucumber gardens, founded by families whose grandparents told river-imp and raccoon-dog tales. **Granny Suzu's garden**, **Oyakata Gen's riverside ring**, **Hachi's kettle shop** |
| 14 | **Under the Silver Bridge** | A ladder down from Mabel's toll booth | `HOL_M04_DONE` | Silver Bridge | The damp stone underside of the bridge, with a toll jar and a troll-sized armchair |
| 15 | **Loupe Landing** | A boardwalk off the south end of Gloomwater Bog (Cut the vines) | `HOL_SEAL_1` | Gloomwater Bog | A bayou hamlet of stilt houses, porch fiddles and fireflies. **Tante Celestine's silver shop**, **Captain Duke's swamp tours** |
| 16 | **Birch Hollow** | A Cut path off Whispering Pines (northeast) | `HOL_SEAL_1` | Whispering Pines | A pale birch wood where crows argue. A hut stands on two very tall, very wobbly stilts. **Babushka Zoya** lives there |
| 17 | **Old Lumber Camp** | A Cut path off Whispering Pines (northwest) | `HOL_SEAL_1` | Whispering Pines | An empty logging camp with a cook shack, bunkhouse and a sign: "BIGGEST YOU EVER SAW." **Foreman Gus** |
| 18 | **The Steamwood** | Surf to the south end of Loch Morrow, then up a warm river | `HOL_SEAL_2` | Its own place (rains most afternoons) | A dripping jungle valley fed by hot springs. Orchids, huge ferns, a river that sometimes gets... blocked. **Ranger Reyes's hut**, **Esperance's ferry** |
| 19 | **Redrock Mesa** | East past Ember Crater, the Pine Barrens | `HOL_M04_DONE` | Its own place | A red desert table-mountain, sagebrush and dunes. The **Glint Mine** (old silver mine, lower tunnels need Light) and **Gemback Cavern** (needs Light) |
| 20 | **Billabong Flats** | A dusty track south of Redrock Mesa | `HOL_M04_DONE` | Its own place | A gum-tree plain around a misty waterhole. A campfire ring. Signs: "LOOK UP." **Ranger Kirra's camp** |
| 21 | **Keening Moor** | A gate behind Gravenhollow's churchyard | `HOL_M04_DONE` | Gravenhollow | A windy heather moor above the village, always misty at night |
| 22 | **Gaslight Alley** | A crooked lane off Gravenhollow's square | `HOL_M04_DONE` | Gravenhollow | Old gas lamps, a fog that never quite lifts, and **Dr. Lyle's apothecary** |
| 23 | **The Crooked Pass** | The west trail from Barrow's Rest | open from the start | Frostpeak | A steep alpine pass with a slanted meadow, cowbells and **Lise's mountain hut** |
| 24 | **The Hemlock Grove** | Inside Whispering Pines, by the creek | open from the start | Whispering Pines | Dark, drippy hemlocks. Small sad sounds |
| ev | **The Lantern Market** | Morrowby harbor, on **new-moon nights only** | `HOL_M03_DONE` | Morrowby | A night market of red lanterns, dumplings and firecracker stalls run by the **Lau family** |
| ev | **The Storytellers' Circle** | Barrow's Rest campfire | after HOL-E15 | Barrow's Rest | Three new tellers join Barrow at the fire for good |

**New connections:** Morrowby → (Surf) Sealsong Sea Caves → Floe Point. Morrowby → (Surf, south) The Steamwood. Gloaming Gorge → Mizuhashi. Silver Bridge → Under the Bridge. Gloomwater Bog → Loupe Landing. Whispering Pines → Birch Hollow, Old Lumber Camp, Hemlock Grove. Pine Barrens → Ember Crater → Redrock Mesa → Billabong Flats. Gravenhollow → Keening Moor, Gaslight Alley. Barrow's Rest → Crooked Pass → Frostpeak.

### 13.3 Where to find the 50 new families

"How" tells you what makes the shadow show up. Levels are T1; add +12 / +24 / +34 by tier.

| # | Family (first stage) | Type | Where the first stage appears | How | Lv (T1) |
|---|---|---|---|---|---|
| 1 | **Gnawfawn** | Frost | Frostpeak snowfields, the Crooked Pass | Wild in snow; twice as common in a blizzard | 14-18 |
| 2 | **Dishlet** | Tide | Mizuhashi riverbank | Wild by day; also fishing in Mizuhashi | 8-12 |
| 3 | **Leafpup** | Verdant | Mizuhashi gardens and lantern path | Night. Its shadow looks like a teakettle or a lantern | 8-12 |
| 4 | **Billabub** | Tide | Billabong Flats waterhole | Fishing; wild in the reeds at dusk | 12-16 |
| 5 | **Mokelet** | Stone | The Steamwood river | Wild in the shallows; while Surfing | 14-18 |
| 6 | **Pelkit** | Tide | Sealsong Sea Caves (rocks); Morrowby shore (rare) | Wild; the shore only under a full moon | 12-16 |
| 7 | **Wailette** | Spirit | Keening Moor | Night, most in fog | 14-18 |
| 8 | **Claylet** | Stone | The claypit by Gravenhollow's Old Gate | Wild by day; more in rain | 12-15 |
| 9 | **Wyvlet** | Gale | Gravenhollow crag, Castle Nocturne battlements | Wild by day | 14-17 |
| 10 | **Kelpfoal** | Tide | Loch Morrow, north shore | Fog only (the Fog Horn works) | 13-17 |
| 11 | **Antlerhop** | Verdant | Redrock Mesa sagebrush; Whispering Pines (rare) | Dusk | 8-12 |
| 12 | **Rumblet** | Volt | Stormtower roof | Thunderstorm only | 14-18 |
| 13 | **Humplet** | Tide | Loch Morrow | Fishing (Old Rod); wild in fog off the Dive Bell Dock | 10-14 |
| 14 | **Strollet** | Spirit | Lamplight Lane, Pinecrook | Night | 10-14 |
| 15 | **Tearlet** | Spirit | Gloomwater Bog riverbanks | Night, near water | 12-16 |
| 16 | **Lupling** | Dread | Loupe Landing docks | Night | 12-16 |
| 17 | **Bogglim** | Blaze | Gloomwater Bog | Fog | 9-13 |
| 18 | **Cadepup** | Spirit | The Gloaming Gorge road | Dusk and night (half white, half black: it waits by the road lamps) | 14-18 |
| 19 | **Spadelet** | Metal | The Pine Barrens | Night | 13-17 |
| 20 | **Doverling** | Mind | The stone walls of Coyle Goat Farm | Night, rare (single stage) | 20-24 |
| 21 | **Grubzap** | Venom | Redrock Mesa dunes | Day; look for moving sand ripples | 14-18 |
| 22 | **Krakit** | Tide | Sealsong Sea Caves; Old Morrow | Fishing; while Surfing in the caves | 12-16 |
| 23 | **Hodlet** | Verdant | Old Lumber Camp | Wild | 9-13 |
| 24 | **Snallet** | Gale | Thirteen Pines barns | Night | 13-17 |
| 25 | **Wampkit** | Shadow | Whispering Pines ridge | Night | 10-14 |
| 26 | **Scapeling** | Venom | Gloomwater Bog, Loupe Landing | Rain | 11-15 |
| 27 | **Wandtad** | Tide | Gloomwater Bog, Loch Morrow shallows | Rain; fishing | 8-12 |
| 28 | **Trunklet** | Stone | Gemback Cavern, Redrock Mesa | Dark cave (needs Light) | 16-20 |
| 29 | **Tsuchibun** | Venom | Mizuhashi hillside, the Crooked Pass | Day; it rolls past you downhill | 12-16 |
| 30 | **Mossloth** | Verdant | The Steamwood canopy | Rain (every afternoon there) | 14-18 |
| 31 | **Glintchick** | Metal | The Glint Mine | Wild in the tunnels | 14-18 |
| 32 | **Velulet** | Venom | Gloaming river, near Mizuhashi | Night, near water | 13-17 |
| 33 | **Tarakit** | Stone | Ember Crater rim | Wild | 15-19 |
| 34 | **Glarechick** | Stone | Coyle Goat Farm henhouse | Dawn | 10-13 |
| 35 | **Spoutling** | Stone | Gravenhollow rooftops | Rain | 12-16 |
| 36 | **Mossnose** | Stone | Under the Silver Bridge | Wild (never at dawn: it hides from the sunrise) | 13-17 |
| 37 | **Crumbkin** | Mind | Snug Bear Inn kitchen, Pinecrook cabins | Night, rare; **gift** in HOL-E12 | 8-12 |
| 38 | **Pestlet** | Stone | Birch Hollow | Wild | 11-15 |
| 39 | **Vialet** | Mind | Gaslight Alley | Night or fog | 13-17 |
| 40 | **Fenlet** | Shadow | Gloomwater Bog, the fen side | Night | 14-18 |
| 41 | **Burblet** | Gale | Whispering Pines, the tangled thicket | Dusk | 13-17 |
| 42 | **Tiltkid** | Stone | The Crooked Pass | Wild (it only walks one way round the meadow) | 15-19 |
| 43 | **Sobling** | Tide | The Hemlock Grove | Rain | 9-13 |
| 44 | **Lurktrunk** | Shadow | Old Lumber Camp, Whispering Pines | Back Snap only (see 13.4). Single stage | 20-24 |
| 45 | **Dropkoa** | Brawl | Billabong Flats gum trees | It drops on you from a tree (a shadow falls) | 12-16 |
| 46 | **Fizzgrem** | Volt | The Stormtower hangar | Wild indoors | 13-17 |
| 47 | **Floeling** | Frost | Floe Point | Snow (always, there) | 14-18 |
| 48 | **Nianlet** | Blaze | The Lantern Market, Morrowby | New-moon nights | 12-16 |
| 49 | **Mistbald** | Tide | Loch Morrow, Sealsong Sea Caves | Night, while Surfing | 15-19 |
| 50 | **Kindlekin** | Dread | Barrow's Rest | **Gift** from Barrow (HOL-E15); later rare at the edge of the firelight at night | 10-14 |

> **Note:** Stage II and later forms of these families can also turn up wild in the same places at T3 and T4 (as the older lines do). The two single-stage families (Doverling, Lurktrunk) are always rare.

### 13.4 Weather, time, the moon and other new rules

**The moon.** Hollowmere uses the same calendar as every Realm (the Noticeboard, PRO-E04, and Mei Lin's Moon-Calendar, PAN-E03). The moon goes through its phases in about a month: new, crescent, half, gibbous, full, then back. In Hollowmere it is explained by **Moon-Watcher Morven Quayle** in HOL-S10, who gives the **Hollowmere Almanac** (key item).
- **"Moonless night" and "new moon" mean the same thing.** Either wording in `ROSTER.md` is true on new-moon nights.
- **Fog doesn't hide the moon for evolution.** Even if the sky is all fog, a full moon still counts.
- **The Moon Room:** after HOL-S10, Innkeeper Bea at the Snug Bear Inn rents the Moon Room (300 coins). Sleep there and you wake at moonrise on the next full moon or the next new moon (your pick). Time passes normally for every timer, like waiting.
- New-family moon rules: Drumbelly → Grandnuki (Lv 50, full moon), Skinseal → Tidemantle (Lv 38, full moon, Morrowby shore), Moonruff → Garoulf (Lv 38, full moon), Moonruff → Hearthwolf (Lv 38, new moon, holding a Moonsilver Collar), Broomgrind → Yagavault (moonless night, Whispering Pines), Bannerhorn → Crackleox (Lv 42, new moon, holding a Red Banner).

**Weather.** Fog and thunderstorms work as in Section 1. The expansion adds:
- **Rain.** Falls on Gloomwater Bog, Whispering Pines, Gravenhollow and the Steamwood about one day in three (the Steamwood rains every afternoon, 2 PM to 5 PM). The **Frog Whistle** (HOL-S11) calls an hour of rain once a day in the Bog, the Pines or Gravenhollow.
- **Snow and blizzards.** It is always snowing on Frostpeak, the Crooked Pass and Floe Point. A **blizzard** is heavier and rarer (about one day in five on Frostpeak). The **Alpenhorn** (HOL-S12) calls an hour of blizzard on Frostpeak once a day.
- **Thunderstorm while Surfing:** Gravenhollow's storms reach the north end of Loch Morrow. Surf there during one (Sparkcroak → Riverwand).
- Fergus still forecasts by sniffing. New sniffs: "*(sniff)* Rain on the bog by teatime." "*(sniff)* Blizzard up the mountain. Wear a hat. Aye."

**Fishing (new for Hollowmere).** Gizzard gives the **Old Rod** in HOL-S13. Face water and press the Lens button twice to cast. When the line wiggles, the shadow on the hook still needs Evidence: you get **one free photo** for reeling it in, then two more as it splashes around. Fishing spots: Loch Morrow, Mizuhashi, the Billabong, the Sealsong Caves, Gloomwater Bog, the Steamwood.

**Counters.** Three Echoes count something before they Ascend. Each counter shows on the Echo's summary page once you've met the NPC:
- **Bow Count** (Brookbeak): Oyakata Gen, HOL-E05. Counts uses of the move **Bow**.
- **Surf Tally** (Damneck): Esperance, HOL-S28. Counts uses of **Surf**, in battle or riding the water (one ride = one use).
- **Roll Out on the Frostpeak trail** (Tsuchibun): Lise teaches Roll Out and marks the trail in HOL-S12.

**New moves (tutors):** **Bow** (Brawl, status: raises the user's Defense and lowers the foe's Attack; "very polite") from Oyakata Gen; **Roll Out** (Stone, hits harder each turn it keeps rolling; can also be used outside battle on marked slopes) from Lise; **Surf** (the battle move) from Esperance. Backups at the Bindery (PRO-E01) after you've met each tutor.

**The Back Snap (Lurktrunk only).** A Lurktrunk always hides behind whatever you're looking at. You can't photograph it face on. Foreman Gus teaches the **Back Snap** in HOL-S25: walk *away* from the tree, hold the Lens button, and snap over your shoulder. Three Back Snaps and it gives up. It's quite impressed.

**Bond.** Max Bond and low Bond are checked by Grandpa Wren (PRO-E03). Two new families care about *low* Bond (Crumbkin → Bogglart). Bond drops when an Echo faints, and when someone teases it (HOL-E12).

### 13.5 New people

Every one of these has lines in the quests (13.6, 13.8) or in the NPC lines (13.9).

| NPC | Where | Who they are | Voice / habit | Uses / gives |
|---|---|---|---|---|
| **Rhoda Birch** | Pinecrook, *Rhoda's Trail & Togs* | Outfitter. Fifty years of selling boots to people who swear they saw something | Measures you with her eyes. "Dress for the story you want." | Wardrobe tutorial, HOL-S09 |
| **Morven Quayle** | Pinecrook town hall clock tower, *the Almanac Office* | Moon-Watcher. Tiny, round spectacles, a shawl of stars | Moon puns: "I'm waxing optimistic." "Don't wane on me." | Hollowmere Almanac, Moon Pendant, HOL-S10 |
| **Professor Ottoline Bracken** | Travels; base at the Sighting Diner's back booth | Folklorist from far away. Notebook, tweed cape, muddy hems | "Ah, a variant!" Thrilled by any difference | Folklore Field Journal, Storyteller's Cloak, HOL-S14 |
| **Dash Huxley** | Pinecrook, then everywhere | Cryptid hunter with a show nobody watches: *Huxley Hunts!* Big hat, bigger voice | Talks to an invisible audience: "Stay with us, folks!" | Monster-Hunter Coat, expansion arc |
| **Priya Natarajan** | With Dash | Dash's camera operator. Calm, dry, the actual expert | One-word reviews: "Blurry." "Better." "Wow." | Arc ally |
| **Lise Abegg** | The Crooked Pass, mountain hut | Mountain guide. Strong, sunny, cowbell on her pack | Yodels a short "Hoo-ee!" before good news | Alpenhorn, Roll Out tutor, HOL-S12 |
| **Granny Suzu Kawamura** | Mizuhashi, cucumber garden | The oldest gardener in the village. Very polite, very firm | "Mind your manners. The river minds its own." | Fresh Cucumber, Straw Rain Hat, HOL-E05 |
| **Oyakata Gen** | Mizuhashi, riverside ring | Retired river-sumo coach. Huge, gentle | Claps once before every sentence | Bow tutor, Bow Count, HOL-E05 |
| **Hachi** | Mizuhashi, kettle shop | Kettlemaker and village prankster | Drums his belly: "Pon! Pon!" | Shifting Leaf, HOL-S15 |
| **Granny Morag Sheehan** | Sealsong Sea Caves, net hut | Net-mender. Hums sea songs. Knows every seal by name | Sings the end of her sentences | Sealskin Coat, HOL-E06 |
| **Captain Astrid Nyland** | Sealsong tour boat | Sea-cave boat captain with a giant brass spyglass | Counts everything in tentacles: "That's a three-tentacle wave" | Tips, trainer |
| **Angus Bain** | Loch Morrow north shore croft | Crofter and old horse-tamer | "Steady now." Never raises his voice | Silver Bridle, HOL-E07 |
| **Tante Celestine Batiste** | Loupe Landing silver shop | Bayou silversmith. Rings on every finger | Calls everyone "cher." Hums while she hammers | Moonsilver Collar, HOL-E09 |
| **Remy Thibodeaux** | Loupe Landing docks | Bayou kid with a Lupling that's bigger than he is | Says everything twice: "Big, big." | Trainer, HOL-E09 |
| **Abuela Rosa Delgado** | Gloomwater Bog, duck pond cottage | Keeps ducks. Tells the weeping-willow story every night, gently | "Ay, little one." Warm, slow | Found Locket, HOL-E08 |
| **Archivist Jakub Novák** | Gravenhollow, the Old Gate Archive | Keeper of old scrolls and town records | "Words are heavy. Carry them carefully." | Word Scroll, HOL-S16 |
| **Dr. Edwina Lyle** | Gaslight Alley apothecary | Apothecary. Two moods, both cheerful | "On the one hand... on the other hand." | Calm and Wild Draught, HOL-E13 |
| **Nuala O'Dea** | Keening Moor | A singer of old laments. Kind, sad, funny | Hums between lines | HOL-E10 |
| **Don Aurelio Funes** | Gloaming Gorge road | Road-mender who walks the road every night | "Walk slow, arrive." | Tips, HOL-E11 |
| **Petra Gale** | Castle Nocturne roofs | Stonemason who repairs gargoyles. Taps every stone | Taps twice: "*tok tok*. Solid." | Tips |
| **Sven Halvorsen** | Under the Silver Bridge | Old fisherman who rents the space under the bridge. From the troll | "Ja, ja." Very fair about tolls | HOL-S23 |
| **Pip Fairweather** | Snug Bear Inn | Bea's nephew, a prankster. Not mean, just bored | "It's only a joke!" (it isn't always) | HOL-E12 |
| **Babushka Zoya Volkova** | Birch Hollow stilt hut | Fierce, kind old woman. Asks riddles. Makes amazing soup | "Answer me three things." | Tips, riddles |
| **Clementine "Clem" Oakes** | Redrock Mesa, the Glint Mine | Prospector. Pickaxe, big boots, bigger laugh | "Well, slap my pan!" | Silver Nugget, Miner's Headlamp, HOL-S17 |
| **Dr. Thandi Mokoena** | Gemback Cavern | Cave surveyor and gem expert. Measures everything | Gives exact numbers: "Four point two meters of snake." | Cave Diamond, HOL-S18 |
| **Bataar Ganbold** | Redrock Mesa dunes | Dune guide with a sand sled | Desert proverbs: "Sand is patient. Be sand." | Tips, trainer |
| **Luiza Ferreira** | The Steamwood | Botanist. Always damp, always delighted | "Beautiful!" about everything, including mud | Tips, HOL-S28 |
| **Esperance Mbemba** | The Steamwood ferry | Ferrywoman. Has poled this river for thirty years | Taps her pole on the deck to make a point | Surf tutor, Surf Tally, HOL-S28 |
| **Ranger Tomas Reyes** | The Steamwood ranger hut | Night ranger. Whispers, because the jungle is listening | "Shh. Listen." | Trainer |
| **Auntie May Lau** | The Lantern Market | Runs the market stall of red banners | "Good luck! Double good luck!" | Red Banner, HOL-S20 |
| **Kenny Lau** | The Lantern Market | Her grandson. Lights the firecrackers (from a safe distance) | Counts down from three. Always | Lantern Pack, HOL-S20 |
| **Hattie Flynn** | The Stormtower hangar | Retired stunt pilot with an old biplane and a gremlin problem | "Chocks away!" | Night-Vision Goggles, HOL-S21 |
| **Dorothea Brandt** | Thirteen Pines barns | Hex-star painter. Paint on her nose | Names her paint colors: "Barn Red. Brave Blue." | Hex Star Badge, HOL-S22 |
| **Lenny Okafor** | Lamplight Lane | Night watchman with a doorbell camera on every post | "Got it on tape!" | HOL-S24 |
| **Abby Lund** | Coyle Goat Farm | Teen who saw something on the stone wall | Draws everything she sees | HOL-S24 |
| **Foreman Gus Lindqvist** | Old Lumber Camp | Retired lumber-camp foreman. Tells tall tales | "Biggest you ever saw." | Back Snap, HOL-S25 |
| **Ranger Kirra Dawson** | Billabong Flats | Park ranger. Practical, sunburnt, funny | "Fair go." Wears a helmet. Always | Hip Waders, HOL-S26 |
| **Old Mack Mulligan** | Billabong Flats campfire | Tall-tale teller | "True story. Mostly." | HOL-S26 |
| **Granny Mae Pruitt** | Whispering Pines ridge porch | Appalachian ridge storyteller with a banjo | Plucks a note: *plink* | Tips |
| **Captain Duke Haskins** | Loupe Landing swamp tours | Swamp-tour captain. Has seen "three-toed footprints, sixty-one times" | Keeps a tally on his hat | Trainer, tips |
| **Ellery Moss** | The Hemlock Grove | Very shy kid who hides behind trees too | Whispers. Then apologizes for whispering | Tips |
| **Barnaby Fitch** | Whispering Pines thicket | Poet of nonsense. Pencil behind both ears | Makes up words: "How frumptious!" | Tips |
| **Songkeeper Aurélie Marchand** | Barrow's Rest | Sings lullabies at the campfire | Sings the first word of each line | HOL-E14 |
| **Jolene Hatch** | Thirteen Pines, later Barrow's Rest | Campfire teller of the Pine Barrens devil story | Starts every tale "Thirteen..." | HOL-E15 |
| **Victor Strand** | Gravenhollow, later Barrow's Rest | Old night-porter of the Stormtower. Tells the stitched-giant tale | "On a dark and stormy night. They all are." | HOL-E15 |
| **Tío Nando Rivera** | Coyle Goat Farm, later Barrow's Rest | Ezra's farmhand. Tells the spiny goat-sucker tale | Sips cocoa loudly at the scary part | HOL-E15 |
| **Agent Verity** | Expansion arc | Redactor field agent. Neat bun, red pen, clipboard | "Citation needed." Corrects everyone | Arc villain, HOL-S29 to S33 |

### 13.6 New side quests

### HOL-S09: "Dress for the Story You Want"
**Type:** Side (Wardrobe tutorial)
**Where:** Rhoda's Trail & Togs, Pinecrook   **Trigger:** walk past the shop window after HOL-M01   **Needs:** `HOL_M01_DONE`
**Reward:** **Trail Cargo Pants** (gear: Bottom), the **Wardrobe** page in the Lorebook. Sets `HOL_S09_DONE`, `WARDROBE_ON`

> *(A shop window full of boots, hats and one very fake-looking ape costume. A bell jingles.)*
> **RHODA:** Stop right there. Turn around. Slowly.
> **RHODA:** ...Mm. Good posture. Terrible trousers.
> **RHODA:** Rhoda Birch. Trail and Togs. I've dressed every monster hunter in Pinecrook for fifty years.
> **RHODA:** None of them ever caught a monster. But they looked *fantastic* not catching one.
> **{PLAYER} chooses:**
> - "What's wrong with my trousers?" → **RHODA:** "Nothing, for a library. This is the woods, sweetheart."
> - "I'm not a monster hunter." → **RHODA:** "You've got a camera and mud on your knees. You are now."
> **RHODA:** Here's the secret. The right clothes don't just keep you dry. They help.
> **RHODA:** A good hat helps you aim. Good boots help you sneak. A warm coat helps you stay out longer.
> **RHODA:** Dress for the story you want, not the one you've got.
> *(She tosses over a pair of pants with nine pockets.)*
> **RHODA:** Trail cargo pants. Nine pockets. Light as a rumor. You'll run like you've seen something.
> **Got the Trail Cargo Pants!**
> *(Tutorial: the Lorebook opens a new page, the **Wardrobe**: six slots, Head, Top, Bottom, Shoes, Accessory, Back.)*
> **RHODA:** One thing per slot. Swap them any time, anywhere. Your book does the folding.
> **RHODA:** Every piece does something small. Wear the right ones for the right place.
> **RHODA:** Folks all over this Realm make gear. Rangers, fishers, a lady with a moon fixation.
> **RHODA:** Collect it. Wear it. Come show me. I like to see my trade done right.

**Result:** sets `HOL_S09_DONE` and `WARDROBE_ON`. Rhoda now comments on whatever you're wearing (see HOL-N, 13.9). *(If the player picks up any other gear first, this scene still plays the first time they enter the shop, and the Wardrobe page opens with the first gear item instead.)*

---

### HOL-S10: "Waxing Optimistic"
**Type:** Side (moon phases)
**Where:** The Almanac Office, top of the Pinecrook town hall clock tower   **Trigger:** talk to Morven Quayle at the foot of the tower stairs   **Needs:** `HOL_M02_DONE`
**Reward:** **Hollowmere Almanac** (key item: tonight's moon, the next full and new moon, and tomorrow's Hollowmere weather), **Moon Pendant** (gear: Accessory), the Moon Room at the Snug Bear Inn. Sets `HOL_S10_DONE`

> *(A tiny woman in round spectacles and a shawl stitched with stars is glaring up at the clock tower.)*
> **MORVEN:** It's stuck. My moon dial is stuck. On *crescent*. For a week!
> **MORVEN:** Do you know what that does to a Moon-Watcher? I'm waning, dear. I'm waning fast.
> **MORVEN:** Morven Quayle. I keep the Almanac. Tides, fog, the moon. Mostly the moon.
> **MORVEN:** The four brass moon-plates fell off in the last storm. Scattered all over town.
> **MORVEN:** Find them for me? I'd go, but stairs and I aren't speaking.
> **{PLAYER} chooses:**
> - "I'll find them." → **MORVEN:** "Oh, I'm waxing optimistic already!"
> - "Why does the moon matter?" → **MORVEN:** "Why does the moon matter? Sit. No, don't sit. Go. I'll explain when you're back."

> *(Plate 1, the crescent: on the Sighting Diner's pie case.)*
> **MARGE:** That shiny thing? I thought it was a pie server. I've been cutting huckleberry with it.
> *(Plate 2, the half moon: at the Ranger Station, under the stuffed owl.)*
> **HOLLIS:** Mm-hm. The owl's been sitting on it. Owls like the moon. Take it.
> *(Plate 3, the gibbous: Kid Skip has it.)*
> **KID SKIP:** It's a shield! I'm a moon knight! Battle me for it!
> **BATTLE:** Kid Skip (Wandtad Lv 10, Strollet Lv 11)
> **KID SKIP (if you win):** Okay. A moon knight knows when he's beaten. By the moon.
> *(Plate 4, the full moon: on Lamplight Lane, a Glowmoth is circling it. Photograph it 3 times or give it a Tomato Soup. It lets go.)*

> *(The Almanac Office. A round attic with a brass moon dial on the wall. The player fits the four plates. CLUNK. The dial turns.)*
> **MORVEN:** There she is. The moon. Look at her go.
> **MORVEN:** Right. Lesson. The moon wears a different face each night. She goes round in about a month.
> **MORVEN:** New moon: no moon at all. Moonless. Pitch dark. My favorite, secretly.
> **MORVEN:** Then a crescent. Then half. Then gibbous, that's the lumpy one. Then *full*. Then back again.
> **MORVEN:** Same calendar as every Realm. But here in Hollowmere, the moon *matters*. Ask the wolves.
> **MORVEN:** Our Echoes listen to her. Full moon: some go wild. Some go grand. Some just go out.
> **MORVEN:** New moon: the shy ones come out, and the old forest things go flying.
> **MORVEN:** And fog? Fog doesn't fool them. If the moon's full behind the fog, they know.
> *(She hands over a fat little book with a moon on the cover, and a silver pendant.)*
> **Got the Hollowmere Almanac!**
> **MORVEN:** Open it any time. Tonight's moon, the next full, the next new. And tomorrow's weather.
> **Got the Moon Pendant!**
> **MORVEN:** Wear that and you'll always see the moon in the corner of your eye.
> **MORVEN:** On full and new moon nights, it tingles. That's when the dreadful ones come out.
> **MORVEN:** And if you're impatient, and the young always are, tell Bea at the Snug Bear Inn I sent you.
> **MORVEN:** She'll rent you the Moon Room. Sleep there, and you'll wake on the night you want.
> **MORVEN:** Now shoo. I have a whole month of moon to catch up on.

> **Morven's moon notes (the Almanac's first page):**
> - *Full moon:* Drumbelly grows grand at Lv 50. Skinseal returns to the sea at Lv 38 on the Morrowby shore. Moonruff turns into the great wolf at Lv 38.
> - *New moon (moonless):* Moonruff with a moonsilver collar is tamed at Lv 38. Broomgrind flies off as the great mortar in Whispering Pines. Bannerhorn holding a Red Banner grows at Lv 42. The Lantern Market opens in Morrowby.

**Result:** sets `HOL_S10_DONE`. Unlocks the Moon Room (300 coins, Snug Bear Inn) and Morven as a Pageturner contact (13.10).

---

### HOL-S11: "Rain on Request"
**Type:** Side (weather help)
**Where:** Gloomwater Bog   **Trigger:** talk to Bog Fisher Nell (after beating her)   **Needs:** `HOL_SEAL_1`
**Reward:** **Frog Whistle** (key item: once a day, calls one hour of rain in Gloomwater Bog, Whispering Pines or Gravenhollow), **Mud Boots** (gear: Shoes). Sets `HOL_S11_DONE`

> **NELL:** Shh! ...Oh, it's you. You can talk. Nobody's singing anyway.
> **NELL:** The frogs. The Wandtads. Every evening they sing, and every evening it rains. That's how it works.
> **NELL:** No singing for a week. No rain. Bog's drying out. My boots are *dusty*. In a *bog*.
> **NELL:** Something's scaring them. Something loud. Go look. Quietly. You're bad at quiet.
> *(The bog. A loud motor: BRRRAP-BRRRAP. A flat-bottomed tour boat with a sign: CAPTAIN DUKE'S SWAMP TOURS — SEE THE LIZARD MAN!)*
> **CAPTAIN DUKE:** Ahoy! Swamp tour? Sixty-one three-toed footprints, all counted on my hat. Hop in!
> **CAPTAIN DUKE:** Haven't seen the Lizard Man himself yet. He's shy. I think it's my motor.
> **{PLAYER} chooses:**
> - "Your motor is scaring the frogs." → **CAPTAIN DUKE:** "My motor? My beautiful motor? ...Oh. It *is* loud, isn't it."
> - "Battle you for the swamp's sake!" → **CAPTAIN DUKE:** "Ha! A challenge! For the swamp!"
> **BATTLE:** Captain Duke (Scapeling Lv 13, Wandtad Lv 12, Billabub Lv 13)
> **CAPTAIN DUKE (if you win):** Fair's fair. I'll row. Rowing's good for the arms.
> **CAPTAIN DUKE (either way):** And hey, if I'm quiet, maybe I'll finally see him. Sixty-two!
> *(Silence. Then, from the reeds: ribbit. Ribbit-ribbit. A whole frog choir. A little Wandtad on a lily pad waves a twig wand.)*
> *(Spark. Thunder, far off. The first fat raindrops plop into the bog.)*
> **NELL:** They're singing! It's raining! My boots are getting *wet*! Best day of my life!
> **NELL:** Here. My grandad carved this from a reed. Blow it, and the frogs sing back.
> **NELL:** Once a day. Bog, Pines or Gravenhollow. Rain for an hour. Don't be greedy, the frogs get tired.
> **Got the Frog Whistle!**
> **NELL:** And take my spare boots. Mud can't hold you in these. And you'll walk so quiet, shadows won't hear you.
> **Got the Mud Boots!**
> **NELL:** Rain tips, since you're dripping anyway.
> **NELL:** A Scapeling grows in the rain. So does a Spoutling, a Sobling and a Claylet's cousin, I forget which.
> **NELL:** A Sparkcroak that Surfs in a thunderstorm? Calls lightning down. Try the loch's north end, near the castle.
> **NELL:** And in the Steamwood, it rains every afternoon. Mossy sloths love that. So do I.

**Result:** sets `HOL_S11_DONE`. Captain Duke's boat is quiet from now on, and he becomes a tip-giver (13.9).

---

### HOL-S12: "Hoo-ee on the Crooked Pass"
**Type:** Side (weather help, move tutor)
**Where:** The Crooked Pass, then Aunt Lou's cabin at Barrow's Rest   **Trigger:** talk to Lise Abegg at her hut   **Needs:** `HOL_M02_DONE`
**Reward:** **Alpenhorn** (key item: once a day, calls one hour of blizzard on Frostpeak), Roll Out tutor, **Snowshoes** (gear: Shoes). Sets `HOL_S12_DONE`

> *(A steep, slanted meadow. Cowbells. A fluffy goat kid walks past, leaning hard to one side.)*
> **LISE:** Hoo-ee! A visitor! Mind the slope. Everything here leans. Even the goats.
> **LISE:** Especially the goats. Watch that little one. Short legs on the left, long legs on the right.
> **LISE:** So it can only walk round the mountain one way. Never turns round. Doesn't need to!
> **LISE:** Tiltkid, we call it. Grows into a ram at twenty-eight, anywhere on this mountain.
> **LISE:** I'm Lise. I guide hikers up and down. Mostly down. Down is where the cocoa is.
> **LISE:** But I have a problem. My Alpenhorn cracked in the cold. Look. *(She blows. It goes "pfft.")*
> **LISE:** I use it to call the snow. Big snow. Blizzard. The mountain likes a good blizzard sometimes.
> **LISE:** Aunt Lou down at Barrow's Rest has an old one. But she trades. She doesn't give.
> *(Aunt Lou's cabin at Barrow's Rest.)*
> **AUNT LOU:** Lise's horn cracked? Ha! I told her. Wood and cold don't mix. Neither do I and stairs.
> **AUNT LOU:** Sure, I've got a horn. Bring me a photo of something with teeth. Friendly teeth.
> **AUNT LOU:** Go up the snowfield. There's a hungry little fawn up there with a *very* rumbly tummy.
> *(Frostpeak snowfield. A shadow. Photograph it 3 times: a wild Gnawfawn, Lv 15. It sniffs the player's bag, hopefully.)*
> **{PLAYER} chooses:**
> - Give it a snack (any healing item) → *(It eats it in one bite. Its tummy stops rumbling. For a second.)*
> - Back away slowly → *(It follows you three steps, then sits down and sighs a cloud of frost.)*
> **AUNT LOU:** Look at those teeth! Little and frosty. Friendly-ish! Deal.
> **AUNT LOU:** That fawn's always hungry. Old story says it's a curse. Barrow tells it at the fire. Ask him.
> **AUNT LOU:** Here's the horn. And here, take my snowshoes. I've got three pairs. I'm a collector.
> **Got the Snowshoes!**
> *(Back at the Crooked Pass.)*
> **LISE:** Hoo-ee! That's the horn! Now listen. And cover your ears. No, uncover them, you'll miss it.
> *(HOOOOO-OOOOO. The sky goes white. A wall of snow sweeps over the pass.)*
> **LISE:** BLIZZARD! *(shouting over the wind)* ISN'T IT WONDERFUL?
> **LISE:** Keep it. I'll make a new one. Once a day, on Frostpeak. One hour. The mountain gets tired too.
> **Got the Alpenhorn!**
> **LISE:** Last thing. See that chubby little snake rolling down the hill? Like a bottle on a ramp?
> **LISE:** Tsuchibun. It wants to roll all the way down my trail. Can't, unless it knows how.
> **LISE:** I'll teach your Echoes Roll Out. Use it on the Frostpeak trail, from my hut to the bottom.
> **LISE:** A Tsuchibun that rolls the whole trail grows into a big round wheel of a snake. Hoo-ee!
> **BATTLE (optional, any time after):** Guide Lise (Tiltkid Lv 16, Tsuchibun Lv 15, Gnawfawn Lv 17)
> **LISE (if you win):** You climb battles like a goat climbs rocks! Sideways, but fast!

**Result:** sets `HOL_S12_DONE`. The Roll Out tutor is open at Lise's hut, and a sign marks the "Roll Out run" on the Frostpeak trail. Tips: a Hungerhorn in a blizzard on Frostpeak at Lv 36 becomes Famishade; Floeling grows at Lv 26 in snow (Floe Point).

---

### HOL-S13: "The One That Got Away"
**Type:** Side (fishing)
**Where:** Gizzard's Ink & Bait, Pinecrook, then Loch Morrow   **Trigger:** talk to Gizzard after HOL-M03   **Needs:** `HOL_M03_DONE`
**Reward:** **Old Rod** (key item: fishing), **Fisher's Cable-Knit** (gear: Top), Moonblood Ink x3. Sets `HOL_S13_DONE`

> **GIZZARD:** Ink on the left, worms on the right. You buying or listening?
> **GIZZARD:** Listening? Good. Nobody listens. My grandpa had a story. The One That Got Away.
> **GIZZARD:** Loch Morrow, foggy morning. He hooked a fish. Three humps on its back. *Three.*
> **GIZZARD:** Line snapped. He spent forty years telling folks. Nobody believed him.
> **GIZZARD:** Here's his rod. Old Rod, he called it. Same as he called himself.
> **Got the Old Rod!**
> *(Tutorial: face water, press the Lens button twice to cast. When the shadow bites, reel it in. That's one free photo. Two more to go.)*
> **GIZZARD:** Bring me a photo of three humps. Just one photo. Grandpa'd like that.
> *(Loch Morrow, off the Dive Bell Dock, in fog. The player fishes. After a few bites (Ripplet, Wandtad), a big one.)*
> *(Three wavy humps rise out of the water. A small green lake serpent pup, grinning. Photograph it: it's a wild Humplet, Lv 12.)*
> **{PLAYER} chooses:**
> - Ink it → *(Battle and Inscribe as normal.)*
> - Let it go → *(It splashes the player, very pleased with itself, and swims off.)*
> *(Back at Gizzard's.)*
> **GIZZARD:** ...Three humps.
> **GIZZARD:** Three. Humps.
> **GIZZARD:** *(very quietly)* He wasn't fibbing. All those years. Grandpa wasn't fibbing.
> *(He pins the photo next to the cash register, very carefully, with four pins.)*
> **GIZZARD:** Here. My wife knit this for Grandpa. Fish bite faster for a fella in a good sweater.
> **Got the Fisher's Cable-Knit!**
> **GIZZARD:** Old Fergus says a Coilhump that grows big needs fog. *His* fog. From that horn of his.
> **GIZZARD:** Forty-six or more, in the fog the Fog Horn calls. Then you'll see *real* humps.

**Result:** sets `HOL_S13_DONE`. Fishing opens in every Hollowmere water spot (13.4).

---

### HOL-S14: "Ah, a Variant!" (three parts)
**Type:** Side (multi-part chain: the Lorebook of legends)
**Where:** The Sighting Diner back booth, then every new place   **Trigger:** Part 1: talk to the woman in the muddy cape at the back booth   **Needs:** Part 1 `HOL_M02_DONE`; Part 2: 25 new families recorded; Part 3: all 50
**Reward:** Part 1: **Folklore Field Journal** (key item: shows each new family's "nod," where its story comes from, and which of 13.2's places are open). Part 2: Gilded Ink x5, 2,000 coins. Part 3: **Storyteller's Cloak** (gear: Back), Master Ink x1. Sets `HOL_S14_1_DONE`, `HOL_S14_2_DONE`, `HOL_S14_3_DONE`

**Part 1: "Where Do Stories Go?"**
> *(The back booth. Teacups, maps, six open notebooks. A woman in a muddy tweed cape is arguing with a pie.)*
> **BRACKEN:** No, no. You're a huckleberry pie. In the next valley, you'd be a bilberry pie. Ah, a variant!
> **BRACKEN:** Oh! An Echoweaver. Ottoline Bracken. Folklorist. I collect stories. Mostly the strange ones.
> **BRACKEN:** Do you know what's happening to this Realm, dear? It's *growing*.
> **BRACKEN:** New corners. A sea cave nobody mapped. A river village. A desert mesa. A gum-tree billabong!
> **{PLAYER} chooses:**
> - "Why is it growing?" → *(see below)*
> - "Is that bad?" → **BRACKEN:** "Bad? It's the most wonderful thing I've ever seen. Let me explain."
> **BRACKEN:** All over every world, people sit by fires and tell "I swear I saw it" stories.
> **BRACKEN:** A water horse in a Scottish loch. A raccoon dog in Japan with a leaf on its head.
> **BRACKEN:** A booming thing in an Australian waterhole. A weeping spirit by a Mexican river.
> **BRACKEN:** The smoke from all those fires drifts here. And Hollowmere makes room.
> **BRACKEN:** But listen. These stories belong to the people who first told them.
> **BRACKEN:** We're guests at their campfire. We listen properly. We don't laugh. We say thank you.
> **BRACKEN:** Deal? Good. Here.
> *(She hands over a thick, battered notebook with a compass on the cover.)*
> **Got the Folklore Field Journal!**
> **BRACKEN:** Every time you get Evidence on a new kind of critter, it writes in its story.
> **BRACKEN:** Where the tale comes from. How folks tell it. And the variants. Always the variants!
> **BRACKEN:** Fill twenty-five pages. Then come back. I'll be right here. Arguing with the pie.

**Part 2: "Twenty-Five Pages"** (25 new families with Evidence)
> **BRACKEN:** Twenty-five! Let me see. The river imp who bows back. The seal who wears a coat.
> **BRACKEN:** The two spirit dogs on the road. Ah, the drop bear! Is it real? Is it a joke? Both, dear. Both.
> **BRACKEN:** Here. Ink and coins. A folklorist pays her helpers. Badly, but she pays.
> **BRACKEN:** Something's bothering me, though. Every telling here has a turning point.
> **BRACKEN:** Does the fawn stay hungry, or does the curse break? Does the seal go home, or stay?
> **BRACKEN:** In the old tales, the teller decides. Here... I think *you* might. Be kind, dear.

**Part 3: "Every Telling at Once"** (all 50 new families)
> **BRACKEN:** All fifty. All fifty! I may need to lie down on this booth.
> **BRACKEN:** Do you know, I've spent my whole life chasing one true version of each story.
> **BRACKEN:** And there isn't one. There's only the next teller. And the next. And now you.
> **BRACKEN:** Take my cloak. It's been to more campfires than anyone alive. It smells like it, too.
> **Got the Storyteller's Cloak!**
> **BRACKEN:** Wear it, and the dreadful little ones grow faster for you. They like a good storyteller.
> **BRACKEN:** And dear? When someone tells it different from you... say "Ah, a variant!" Never "you're wrong."

**Result:** sets the three flags. Bracken moves between the new places after Part 3 and comments on each (13.9). She is a key ally in the expansion arc.

---

### HOL-S15: "The Teakettle That Wasn't"
**Type:** Side (evolution item)
**Where:** Hachi's kettle shop, Mizuhashi   **Trigger:** enter the shop   **Needs:** `HOL_M03_DONE`
**Reward:** **Shifting Leaf** (Fibnuki → Drumbelly), 800 coins. Spare Shifting Leaves sold in the shop afterward (2,000 coins). Sets `HOL_S15_DONE`

> *(A cozy shop of iron teakettles on shelves. Five kettles on the counter. One of them has a tail.)*
> **HACHI:** Pon! Pon! Welcome! Buy a kettle! Very good kettles! Only some of them are raccoons!
> **HACHI:** ...That was a joke. Mostly. Pon.
> **HACHI:** Hachi. I make kettles. And the raccoon dogs of Mizuhashi make *fun* of my kettles.
> **HACHI:** Grandma's tale: the raccoon dog puts a leaf on its head and becomes anything. A kettle. A lantern. A monk.
> **HACHI:** So now, every morning, one of my kettles is a Fibnuki in disguise. Which one? Pon!
> **HACHI:** Find it. Photograph it. If you're wrong, you've photographed a kettle. Very embarrassing.
> *(Puzzle: five kettles. The player can tap each. One hums. One is warm. One sneezes. Photograph the one that sneezes. Photograph it 3 times: a Fibnuki pops out, giggling, with a leaf on its head.)*
> *(If you photograph the wrong one:)* **HACHI:** That is a kettle. You took a lovely picture of a kettle. Try again.
> **{PLAYER} chooses:**
> - Laugh with the Fibnuki → **HACHI:** "Pon! Pon! You see? It's a game! Nobody gets hurt. Except my pride."
> - Tell it off → **HACHI:** "Ah, don't be too hard on it. Tricks are how they say hello. Rude ones, but still."
> **HACHI:** Now. Battle! A kettlemaker must defend his kettles! And also his raccoons.
> **BATTLE:** Kettlemaker Hachi (Leafpup Lv 14, Fibnuki Lv 18)
> **HACHI (if you win):** Pon... You're good. Here. The leaf it was wearing.
> **Got the Shifting Leaf!**
> **HACHI:** Put it on a Fibnuki's head and it learns the big trick. Becomes a drummer. *Boom-boom* belly.
> **HACHI:** And a Drumbelly at fifty, under a full moon? Drums up a whole village of lanterns. Grandma swore it.
> **HACHI:** Need more leaves? I sell them now. The raccoons keep leaving them on my counter. Pon!

**Result:** sets `HOL_S15_DONE`. Leafpup shadows in Mizuhashi now sometimes look like kettles.

---

### HOL-S16: "A Word on the Brow"
**Type:** Side (evolution item)
**Where:** The Old Gate Archive, Gravenhollow, then Birch Hollow   **Trigger:** talk to Archivist Novák at the Old Gate   **Needs:** `HOL_M04_DONE`
**Reward:** **Word Scroll** (Kilnguard → Runebrow), Fine Ink x5. Spare Word Scrolls sold at the Archive afterward (2,500 coins). Sets `HOL_S16_DONE`, `HOL_WORD` (= HOME, FRIENDS or STORIES)

> *(A narrow stone room in the town gate. Shelves of scrolls. A small lumpy clay figure sits on a stool, glowing faintly.)*
> **NOVÁK:** Ah. Visitor. Please, wipe your feet. Clay dust gets everywhere.
> **NOVÁK:** Jakub Novák. I keep the Archive. Words are heavy, you know. Carry them carefully.
> **NOVÁK:** You've seen our little clay ones in the pit? Claylets. Their story is very old.
> **NOVÁK:** In an old city far away, people tell of a guardian made of river clay.
> **NOVÁK:** A wise person shaped it, and wrote a word, and the word woke it to keep the town safe.
> **NOVÁK:** When its work was done, the word was taken away, and it rested. That's the story. A guardian, then rest.
> **NOVÁK:** I write Word Scrolls for the grown Kilnguards. But the rain got in. All my scrolls ran.
> **NOVÁK:** I need birch bark to write on. The best is in Birch Hollow. But Babushka Zoya owns that wood.
> **NOVÁK:** She will ask you riddles. Please answer them. She hates being ignored more than being wrong.
> *(Birch Hollow. A hut on two tall wobbly stilts. A sharp old woman leans out of the window.)*
> **ZOYA:** You want my bark? Answer me three things.
> **ZOYA:** One. What runs and never walks, has a mouth and never talks?
> *(Choose: a river / a wolf / a rumor.)* **Answer:** a river. **ZOYA:** "Hm. Easy one. Good."
> **ZOYA:** Two. What flies through my wood with no wings, with a broom for a tail?
> *(Choose: a crow / my mortar / the wind.)* **Answer:** my mortar. **ZOYA:** "You've seen it! Don't tell it. It gets proud."
> **ZOYA:** Three. What is always coming and never arrives?
> *(Choose: tomorrow / the bus at Fogbank Crossing / both.)* **Answer:** any. **ZOYA:** "Ha! All right. All right! They're all true."
> **ZOYA:** Take the bark. Take soup, too. You're skinny. *(She lowers a bowl on a rope.)*
> *(Back at the Archive.)*
> **NOVÁK:** Perfect bark. Now the hardest part. The word.
> **NOVÁK:** A guardian's word says what it guards. You choose. What should ours guard?
> **{PLAYER} chooses:**
> - "Home." → **NOVÁK:** "Home. A good, solid word. It will stand at doors." (`HOL_WORD` = HOME)
> - "Friends." → **NOVÁK:** "Friends. A warm word. It will stand beside people." (`HOL_WORD` = FRIENDS)
> - "Stories." → **NOVÁK:** "Stories. Ha! A word that guards words. I like you." (`HOL_WORD` = STORIES)
> *(He writes the word in Moonblood Ink and rolls the scroll. The little Claylet on the stool glows brighter.)*
> **Got the Word Scroll!**
> **NOVÁK:** Use it on a Kilnguard. The word slides into its brow, and it wakes up wiser.
> **NOVÁK:** Treat it kindly, and at fifty-eight, with a full heart, it may grow into a whole old town wall.
> **NOVÁK:** A guardian, then rest. Remember that part. Everyone needs the rest part.

**Result:** sets `HOL_S16_DONE` and `HOL_WORD`. The word chosen appears on every Runebrow, Clayward and Templem the player owns (its Lorebook page reads "The word on its brow is HOME / FRIENDS / STORIES").

---

### HOL-S17: "Pan for It"
**Type:** Side (evolution item)
**Where:** The Glint Mine, Redrock Mesa   **Trigger:** talk to Clem Oakes at the mine mouth   **Needs:** `HOL_M04_DONE`
**Reward:** **Silver Nugget** x3 (a Glintchick that eats one, then levels up in Ember Crater, becomes Silverlure), **Miner's Headlamp** (gear: Head), the panning creek (1 Silver Nugget per day). Sets `HOL_S17_DONE`, `HOL_CLEM_GREEDY` or `HOL_CLEM_HONEST`

> *(A red mesa under a huge sky. An old mine cart. A woman in giant boots is shaking a tin pan at a pebble.)*
> **CLEM:** Well, slap my pan! A visitor! Clementine Oakes. Clem. Prospector. Forty years. One nugget.
> **CLEM:** *(she holds it up; it's a pebble)* ...Okay, it's a pebble. I'm sentimental.
> **CLEM:** But there's silver down there, sure as sunrise. And there's a bird that knows where.
> **CLEM:** Miners down south tell it. A little bird that glows like a lamp and eats metal.
> **CLEM:** Follow it, and it leads you to silver. But get greedy, and its light goes out. And you're lost.
> **CLEM:** I've seen the little ones. Glintchicks. Never seen a big one. Come down with me?
> *(The Glint Mine. Dark tunnels. Light or the Night Lantern needed for the lower level.)*
> *(Wild Glintchicks peck at the walls. One shadow glows brighter. Photograph it 3 times: a wild Silverlure, Lv 20. It doesn't fight. It walks deeper, glowing, and looks back.)*
> **CLEM:** It wants us to follow. Hush now. Walk soft.
> *(A cavern of silver veins, glittering everywhere. A small pile of loose silver nuggets on the floor.)*
> **CLEM:** Oh, my. Oh, my, my, my. Would you look at that.
> **{PLAYER} chooses:**
> - "Let's take it all!" → *(The Silverlure's light flickers. Goes out. Pitch dark. The player and Clem stumble back to the mine mouth, empty-handed except for one nugget in Clem's boot.)* **CLEM:** "Ha! Told ya. Told ya the story was true. Here, from my boot. Come back tomorrow, and be nicer about it." *(1 Silver Nugget; `HOL_CLEM_GREEDY`. Come back the next day to get the rest of the reward.)*
> - "Just three. One for each of us, and one to share." → *(The Silverlure glows brighter. It leads them out by a side tunnel to a shining creek.)* **CLEM:** "Well, slap my pan. A creek full of silver dust. Just enough every day. Never too much." *(3 Silver Nuggets; `HOL_CLEM_HONEST`.)*
> **CLEM:** Here. My old headlamp. Lights a little circle, and makes shiny things wink at you from far off.
> **Got the Miner's Headlamp!**
> **CLEM:** Feed a nugget to a Glintchick, then level it up in Ember Crater. The crater's star-rocks do the rest.
> **CLEM:** And the creek's yours. One nugget a day. That's the deal the bird made. I'm keeping it.

**Result:** sets `HOL_S17_DONE`. The panning creek gives 1 Silver Nugget per in-game day. (If `HOL_CLEM_GREEDY`, the creek and the headlamp are given the next day, after Clem's "nicer about it" scene: "**CLEM:** You came back humble. Bird noticed. So did I.")

---

### HOL-S18: "The Snake That Counts Its Gems"
**Type:** Side (evolution item)
**Where:** Gemback Cavern, Redrock Mesa   **Trigger:** talk to Dr. Mokoena at the cavern mouth   **Needs:** `HOL_M04_DONE`, Light (`HOL_SEAL_3`) or the Night Lantern
**Reward:** **Cave Diamond** (Gemcoil → Cavetusk), 1,200 coins. Sets `HOL_S18_DONE`

> *(A dark cave mouth. A woman in a hard hat with a laser measure is pointing it at the dark.)*
> **MOKOENA:** Twelve point six meters. Eleven point nine. It's moving. Interesting.
> **MOKOENA:** Oh. Hello. Dr. Thandi Mokoena. Cave survey. I measure things.
> **MOKOENA:** There is an old tale from far south. A great snake with an elephant's head guards a cave of gems.
> **MOKOENA:** It counts every gem, every night. If one is missing, it does not sleep until it's back.
> **MOKOENA:** And right now? Something in there has not slept for three days. Four point two meters of very grumpy snake.
> **MOKOENA:** A tourist came through. Took a "souvenir." I'd like it returned. Before the snake measures *us*.
> *(The player finds the tourist by the entrance, holding a glowing blue gem.)*
> **GEM-GRABBER GARY:** Finders keepers! It was just lying there! In a pile! With a snake on it!
> **BATTLE:** Tourist Gary (Trunklet Lv 17, Glintchick Lv 16)
> **GARY (if you win):** Fine. FINE. I'll buy a postcard instead. A postcard can't stare at you.
> *(Deep in Gemback Cavern. Glittering walls. A huge elephant-headed serpent coiled around a hill of gems: a Cavetusk. One empty space in the pile.)*
> **{PLAYER} chooses:**
> - Put the gem back → *(The Cavetusk counts. Every gem. It takes a while. Then it sighs a long, happy sigh, curls up and starts to snore.)*
> - Keep the gem → *(The Cavetusk's eyes open. It doesn't attack. It just... watches. The tunnel out slowly fills with its coils. You can't leave until you put it back.)* **MOKOENA:** "Ah. Statistically, this will end with you putting it back. Shall we skip to that?" *(Then as above.)*
> *(Something drops from the Cavetusk's coils as it snores. A clear, bright little diamond, glowing faintly.)*
> **MOKOENA:** It gave you one. It *gave* you one. That's... not in any of my notes. Remarkable.
> **Got the Cave Diamond!**
> **MOKOENA:** A Gemcoil that receives a Cave Diamond grows into one of these. A counter of treasures.
> **MOKOENA:** Gifted, mind. Never taken. That's the whole point of the story.

**Result:** sets `HOL_S18_DONE`. A second Cave Diamond can be found glinting in the cavern after this quest (only after `HOL_S18_DONE`, so no one is ever stuck).

---

### HOL-S19: "Nothing in the Mirror"
**Type:** Side (evolution item)
**Where:** Castle Nocturne roof   **Trigger:** talk to Petra Gale on the castle roof (by day) or Countess Vesper (at night)   **Needs:** `HOL_SEAL_3`
**Reward:** **Hand Mirror** (a Gazecoil that levels up holding it becomes Petrifowl), Tomato Soup x3. Sets `HOL_S19_DONE`

> *(The castle roof. Rain. A stonemason with a chisel is tapping a gargoyle.)*
> **PETRA:** *tok tok.* Solid. *tok tok.* Solid. *tok tok.* ...That one's a crow.
> **PETRA:** Petra Gale. I mend the gargoyles. Lately I've been mending *crows*. Stone crows.
> **PETRA:** There's a Gazecoil up here. Rooster head, snake tail. Old bestiaries say one look turns you to stone.
> **PETRA:** Mostly it turns crows to stone. For a nap. They wake up at sunset, a bit stiff. Grumpy.
> **PETRA:** But now it's staring at my *chisels*. I can't work with stone chisels. Well. I can. It's weird.
> **PETRA:** The old books say there's only one way to stop that stare. Show it its own face.
> **PETRA:** You need a mirror. Ask the Countess. She'll have one. Probably. Maybe not.
> *(Night. Castle Nocturne. Vesper at her full dinner table.)*
> **VESPER:** A mirror? Darling. Why would I own a mirror?
> **VESPER:** I mean. I do. Of course I do. It's just... tarnished. It never shows me anything. Tarnish.
> *(She produces a beautiful silver hand mirror. It shows the room, the table, the player... and an empty chair where Vesper is sitting.)*
> **VESPER:** Tarnish! Terrible tarnish. Take it, darling. Take it far away.
> **{PLAYER} chooses:**
> - "Countess... are you—" → **VESPER:** "Tarnish, darling. TARNISH."
> - "Thank you, Countess." → **VESPER:** "Such manners. You'll go far. Further than that mirror, I hope."
> *(The roof. The Gazecoil is glaring at a pile of stone chisels. Use the Hand Mirror on it.)*
> *(The Gazecoil sees itself. It jumps. Feathers everywhere. It blinks, and blinks, and then preens at its reflection.)*
> **PETRA:** Ha! Look at it. It thinks it's handsome. *tok tok.* Chisels are steel again. Solid.
> **BATTLE:** the Gazecoil (wild, Lv 22, can be Inked after 2 photos)
> **PETRA:** Keep the mirror. A Gazecoil that levels up holding it learns to aim that stare. Becomes a Petrifowl.
> **PETRA:** And mind the Spoutlings. Little ones grow in the rain. Gutterwings grow on this roof at night.
> **PETRA:** Wyvlets too. Up here. Big ones, at fifty-six, become the castle's crest. I've seen them. *tok tok.*
> **Got the Hand Mirror!**

**Result:** sets `HOL_S19_DONE`. Vesper now says, if you walk past her with the mirror: "Darling, put that away. It's... tarnishing the mood."

---

### HOL-S20: "Good Luck, Double Good Luck"
**Type:** Side (evolution item, gear)
**Where:** The Lantern Market, Morrowby harbor   **Trigger:** visit Morrowby on a new-moon night   **Needs:** `HOL_M03_DONE`, a new-moon night (the Almanac or the Moon Room helps)
**Reward:** **Red Banner** (a Bannerhorn at Lv 42 holding it, on a new-moon night, becomes Crackleox), **Lantern Pack** (gear: Back). Sets `HOL_S20_DONE`, `HOL_NIAN_WELCOMED` or `HOL_NIAN_SCARED`

> *(Moonless night. The harbor is full of red paper lanterns, dumpling steam and the smell of sesame.)*
> **AUNTIE MAY:** Good luck! Double good luck! Banners! Lanterns! Dumplings! Buy two, get luck!
> **AUNTIE MAY:** You're new. I'm May Lau. This is our market. Every new moon. Since my grandma's grandma.
> **AUNTIE MAY:** You know the old story? At the darkest night, a horned beast came to the village.
> **AUNTIE MAY:** Hungry, grumpy, big. But it was scared of three things. Red. Noise. Light.
> **AUNTIE MAY:** So people hung red banners and lit firecrackers and lanterns, and it ran away. Every year.
> **AUNTIE MAY:** And now look. *(She points.)* Every new moon, a little one comes. Right on time.
> *(Under a stall, a chubby lion-like cub with one horn and a worried face is eyeing the dumplings.)*
> **KENNY:** Grandma! It's back! Can I do the firecrackers? I'll count down! Three, two—
> **AUNTIE MAY:** Wait, Kenny. Let's ask our guest. Scare it off, like the story? Or something new?
> **{PLAYER} chooses:**
> - "Do it like the story." → **KENNY:** "Three! Two! One!" *(Pop-pop-pop! Red sparks. The Nianlet squeaks and runs off down the pier... then peeks back, grinning. It liked it.)* **AUNTIE MAY:** "Ha! It comes back every time. It thinks we're throwing it a party." (`HOL_NIAN_SCARED`)
> - "Offer it a dumpling under a red banner." → *(The player hangs a banner over a bench and sets down a dumpling. The Nianlet sniffs, eats it, and curls up under the banner, purring like a little furnace.)* **AUNTIE MAY:** "Ha! A new variant! Good luck AND a guest!" (`HOL_NIAN_WELCOMED`)
> **KENNY:** Okay, but can I still battle you? I've been practicing! Three, two, one!
> **BATTLE:** Kenny Lau (Nianlet Lv 14, Bogglim Lv 13)
> **KENNY (if you win):** Aw. Okay. You win. Grandma says take my lantern pack. I'm getting a bigger one.
> **Got the Lantern Pack!**
> **KENNY:** It lights up dark places, like the Light thing! And fire Echoes come out at night to look at it.
> **AUNTIE MAY:** And take a banner. Red as luck. A grown Bannerhorn that holds it on a new moon...
> **AUNTIE MAY:** ...becomes the festival itself. Lanterns, fireworks, the whole thing. Good luck! Double!
> **Got the Red Banner!**

**Result:** sets `HOL_S20_DONE`. The Lantern Market opens every new-moon night and sells spare Red Banners (1,500 coins), dumplings (heal 40 HP) and firecrackers (a battle item that can make a wild Echo flee, or wake a sleeping one). If `HOL_NIAN_WELCOMED`, a Nianlet sleeps under the bench banner at every market and can be photographed with only one photo.

---

### HOL-S21: "Gremlins in the Hangar"
**Type:** Side (gear)
**Where:** The Stormtower hangar (the old balloon shed at the foot of the Stormtower)   **Trigger:** talk to Hattie Flynn by her biplane   **Needs:** `HOL_M05_DONE`
**Reward:** **Night-Vision Goggles** (gear: Head), a sightseeing flight (cutscene), 1,000 coins. Sets `HOL_S21_DONE`, `HOL_GREMLINS_FRIENDS` or `HOL_GREMLINS_CHASED`

> *(A drafty shed. An old red biplane with a propeller. Every bolt on it is missing. Tiny giggles in the rafters.)*
> **HATTIE:** Chocks away! ...Is what I'd say if I had any bolts left. Hattie Flynn. Stunt pilot. Retired-ish.
> **HATTIE:** Old fliers had a word for little gadget-wreckers. Gremlins. We blamed 'em for every rattle.
> **HATTIE:** I always thought it was a joke. Then I parked here. Next to a lightning lab.
> **HATTIE:** Now my plane's got no bolts and the rafters are laughing at me.
> **TOBIAS:** *(from the doorway)* Sorry! Sorry. They came from the lab. They like sparks. Sorry.
> *(In the rafters, four sparky shadows. Photograph each 3 times: wild Fizzgrems, Lv 14 to 16. Each one drops a handful of bolts and scampers to the next beam.)*
> *(The last shadow is bigger, riding a spinning propeller: a Wrenchgrem, Lv 20. It holds a giant wrench. It grins.)*
> **BATTLE:** the Wrenchgrem (wild, Lv 20)
> *(After the battle, the Wrenchgrem and the Fizzgrems huddle together on a beam, holding all the bolts. They look worried.)*
> **{PLAYER} chooses:**
> - "Out! Shoo!" → *(They drop the bolts and zip out the window into the storm.)* **HATTIE:** "Ha! That's telling 'em. They'll be back, mind. They always come back." (`HOL_GREMLINS_CHASED`)
> - "Give them something of their own to tinker with." → *(The player sets Galvani's broken old radio on the beam. The gremlins gasp. They drop the bolts and start taking the radio apart, delighted.)* **HATTIE:** "Well, I'll be. Give a gremlin a hobby, save a biplane." (`HOL_GREMLINS_FRIENDS`)
> **HATTIE:** Now let's put her back together. Hold this. And this. And that. Don't hold that.
> *(Cutscene: the biplane takes off from the Stormtower. Hollowmere below: fog on the loch, Pinecrook's porch lights, the red mesa, the sea caves, the snowy peak.)*
> **HATTIE:** Look at it! Your whole foggy Realm! I never get tired of this. Except my arms. My arms get tired.
> *(They land. Hattie digs in a box.)*
> **HATTIE:** Night flying goggles. From my stunt days. You can see through fog with 'em, near enough.
> **HATTIE:** Those shy shadows in the mist? You'll see their outlines. And your camera'll focus quicker at night.
> **Got the Night-Vision Goggles!**
> **TOBIAS:** Sorry! One more thing. The doctor says a Fizzgrem that levels up in the Castle Lab, from twenty-four...
> **TOBIAS:** ...becomes a Wrenchgrem. A big one. With a wrench. Which is the problem. Sorry.

**Result:** sets `HOL_S21_DONE`. If `HOL_GREMLINS_FRIENDS`, Fizzgrem shadows in the hangar can be photographed with one less photo, and the radio slowly turns into a very strange machine over the game (it plays the Hollowmere theme backwards).

---

### HOL-S22: "Hex Marks the Spot"
**Type:** Side (gear)
**Where:** Thirteen Pines barns, the Pine Barrens   **Trigger:** talk to Dorothea Brandt on her ladder   **Needs:** `HOL_M04_DONE`
**Reward:** **Hex Star Badge** (gear: Accessory; switch it on to meet half as many wild Echoes), Fine Ink x5. Sets `HOL_S22_DONE`

> *(Big barns. One has a huge, bright painted star in a circle. Dorothea is on a ladder with paint on her nose.)*
> **DOROTHEA:** Barn Red. Brave Blue. Buttercup. Hello! Mind the drips.
> **DOROTHEA:** Dorothea Brandt. I paint hex stars. Farmers painted them for luck, back east. And for snallygasters.
> **DOROTHEA:** You don't know the snallygaster? Big dragon-bird. Metal beak. Screams like a train whistle.
> **DOROTHEA:** Folks said it couldn't stand a hex star. So they painted them everywhere. I'm keeping it up.
> **DOROTHEA:** Only problem: the little ones *love* my paint lids. Shiny. They steal them. All four.
> **MA LARKIN:** *(passing, counting)* One, two, three... thirteen. Dorothea, the dragon-chicks are in our hayloft again.
> *(The hayloft. Four shadows with shiny beaks, each clutching a paint lid. Photograph them: wild Snallets and a Hexbeak, Lv 14 to 18.)*
> **BATTLE:** the Hexbeak (wild, Lv 18)
> *(Paint lids back. Dorothea finishes four new hex stars. Minigame: pick a color for the middle of each star.)*
> **{PLAYER} chooses (the last star's color):**
> - Barn Red → **DOROTHEA:** "Bold! The Hexbeaks will keep away from that one."
> - Brave Blue → **DOROTHEA:** "Calm. The Snallets will sleep under that one. Lovely."
> - Leave it plain → **DOROTHEA:** "Plain? Ah. A variant. I'll call it Honest White."
> *(At dusk, a long shriek like a train whistle. A huge chrome-beaked shape crosses the moon... and veers away from the stars.)*
> **DOROTHEA:** There. You see? It works. Or it's a coincidence. Same thing, in a good story.
> **DOROTHEA:** Here. A little hex star badge. Turn it on, and wild things give you some room.
> **Got the Hex Star Badge!**
> **DOROTHEA:** Funny, though. The Hexbeaks that grow up here, at Thirteen Pines, at forty... they get *bigger*.
> **DOROTHEA:** Like they want to see the stars up close. I don't mind. I'd want to, too.

**Result:** sets `HOL_S22_DONE`. The color chosen appears on Dorothea's barn for the rest of the game.

---

### HOL-S23: "Toll Under the Bridge"
**Type:** Side (gear)
**Where:** The Silver Bridge toll booth, then Under the Silver Bridge   **Trigger:** talk to Mabel after HOL-S08, or find the ladder   **Needs:** `HOL_M04_DONE`
**Reward:** **Fog-Knit Scarf** (gear: Accessory), Gilded Ink x2. Sets `HOL_S23_DONE`

> **MABEL:** Mark my words, there's someone *under* my bridge. Fifty years, I've heard him grumbling.
> **MABEL:** He leaves notes in a jar on the ladder. "PAY TOLL." Toll! On my bridge! There's no toll!
> **MABEL:** I've never been down. My knees. And my pride. Would you go?
> *(Under the bridge. Damp stone, moss, an armchair, a jar labeled TOLL. An old fisherman is eating soup.)*
> **SVEN:** Ja, ja. Visitor. You have come about the toll. Everybody comes about the toll.
> **SVEN:** Sven Halvorsen. I rent this spot. From him. *(He points behind him.)*
> *(A big shaggy troll with a mossy nose and mushrooms on its shoulders: a Tollhulk. It holds out the jar.)*
> **SVEN:** In the old tales from my grandmother's country, a troll lives under every bridge. Asks a toll.
> **SVEN:** And if the sunrise catches it outside? Stone. Like a hill. Until the next night.
> **SVEN:** This one doesn't want coins. Ja. It wants... nice things. It's very lonely down here.
> **{PLAYER} chooses:**
> - Put a coin in the jar → *(The Tollhulk looks at it. It gives it back. It shakes its head, sadly.)*
> - Tell it a joke → *(The Tollhulk laughs, a rumble like rocks rolling. It's not enough. It holds out the jar again.)*
> **SVEN:** You see? Ja. It wants something that lasts.
> *(Back up the ladder.)*
> **MABEL:** Lonely? Fifty years under my bridge, and he's *lonely*?
> **MABEL:** Well. Mark my words. That's the saddest thing I ever heard. Give me an hour.
> *(Click click click. Mabel knits. She hands over a long, mossy-green scarf. And a second, smaller one.)*
> *(Under the bridge. The player puts the big scarf in the toll jar. The Tollhulk pulls it out, very slowly, and wraps it around its neck.)*
> *(It climbs the ladder halfway. Peeks over the edge at the toll booth. Mabel waves. It waves back.)*
> **SVEN:** Ja. Fifty years. They only had to say hello.
> **BATTLE:** Fisherman Sven (Mossnose Lv 15, Tollhulk Lv 24)
> **SVEN (if you win):** Ja, ja. Good battle. My troll says you can cross free. Forever. Very rare.
> **MABEL:** The little scarf's yours. I knit fog into it. Don't ask how. Spirits like it.
> **Got the Fog-Knit Scarf!**
> **SVEN:** One more thing. A Mossnose that grows up here, under this bridge, becomes a Tollhulk at twenty-four.
> **SVEN:** And a Tollhulk that levels up at dawn, at fifty or more... the sun catches it, ja. It becomes a mountain.
> **SVEN:** Don't worry. A happy mountain. With trees.

**Result:** sets `HOL_S23_DONE`. From now on, at night, the Tollhulk sits by Mabel's booth in its scarf, and she reads it her knitting patterns.

---

### HOL-S24: "Caught on Camera"
**Type:** Side
**Where:** Lamplight Lane (Pinecrook), Coyle Goat Farm, the Pine Barrens   **Trigger:** talk to Lenny Okafor on Lamplight Lane at night   **Needs:** `HOL_M02_DONE`
**Reward:** **Tripod** (key item: the first photo of any night shadow is always in focus), Gilded Ink x3, 1,500 coins. Sets `HOL_S24_DONE`

> *(Lamplight Lane at night. Little doorbell cameras on every lamp post. A night watchman with a flask of coffee.)*
> **LENNY:** Got it on tape! Got it on— Oh. You're not it. Evening. Lenny Okafor. Night watch.
> **LENNY:** Three nights ago. Camera seven. Ninety seconds of tape. Watch.
> *(A grainy video: a pale shape, just two long white legs and a tiny round top, waddling across a lawn.)*
> **LENNY:** Pants. Walking pants. Folks out west filmed one once, too. Nobody believed them either.
> **LENNY:** I want three clear ones for the town record. Walking pants. Plus two more Abby and Oswald told me about.
> **LENNY:** Big-head on a wall, out at Coyle's. And a spade-hooded thing in the Barrens. Go, go!

> *(Lamplight Lane, later that night. Photograph the shadow 3 times: a wild Strollet, Lv 12.)*
> **LENNY:** That's it! Walking pants! Little walking pants! I've waited my whole career!
> **LENNY:** They grow tall here, you know. Thirty or more, at night, right on this lane. Tall as the lamps.

> *(Coyle Goat Farm. A teen with a sketchbook sits on the fence.)*
> **ABBY:** You're here about the wall thing? Okay. I draw everything I see. Look.
> *(Her sketch: a thin figure with a huge melon head and glowing orange eyes, crouched on a stone wall.)*
> **ABBY:** Three of us saw it, back east, when my mom was a kid. Then never again. Then last night. Here.
> **ABBY:** It just sat there. On the wall. Looking at me. I think it wanted to be drawn.
> *(Night. The stone wall. A rare shadow with two orange dots. Photograph it 3 times: a wild Doverling, Lv 20. It sits very still for its picture.)*
> **ABBY:** It posed! It actually posed. I'm drawing it. Hold still. Both of you.

> *(The Pine Barrens at night. Purple mist. Night Ranger Oswald.)*
> **OSWALD:** There. By the scrub. Tall hood like an ace of spades. Hisses. Brave or silly, you going?
> *(Photograph the shadow 3 times: a wild Spadelet, Lv 15.)*
> **OSWALD:** Huh. Little. Metal. Kinda shy. They grow at twenty-four, then again in Ember Crater at night.
> **BATTLE:** Night Ranger Oswald, rematch (Spadelet Lv 16, Pinewing Lv 17, Hoodhiss Lv 24)
> **OSWALD (if you win):** Brave. Still a little silly. I respect it.

> *(Back on Lamplight Lane.)*
> **LENNY:** Three tapes. Three critters. The town record will never be the same.
> **LENNY:** Here. My tripod. Old trick. Set it down before you snap, and the first picture's always sharp.
> **Got the Tripod!**

**Result:** sets `HOL_S24_DONE`. Abby's drawing goes up on Marge's Wall of Fame. Marge: "A *drawing*! On my wall! ...It's better than my thumb."

---

### HOL-S25: "The Biggest You Ever Saw"
**Type:** Side (gear, catching skill)
**Where:** Old Lumber Camp, Whispering Pines   **Trigger:** talk to Foreman Gus at the cook shack   **Needs:** `HOL_SEAL_1`
**Reward:** the **Back Snap** (Evidence Lens skill, 13.4), **Ranger Hat** (gear: Head) from Ranger Hollis, 800 coins. Sets `HOL_S25_DONE`

> *(An empty lumber camp. A cook shack, a bunkhouse, a big painted sign: BIGGEST YOU EVER SAW.)*
> **GUS:** Hey there! Sit down. Want a story? Course you do. Biggest you ever saw.
> **GUS:** Back when this camp was busy, a beast came out of the woods. Horns. Spikes. A grin as wide as a sawmill.
> **GUS:** Stank like a skunk that rolled in a bigger skunk. We called it a hodag. Biggest you ever saw.
> **GUS:** And the hidebehind! Always behind a tree. Behind *whatever tree you're looking past*. Ate our lunches.
> **GUS:** Nobody believes me. Not since forty years. Help an old fibber? I'm not fibbing. This time.
> **{PLAYER} chooses:**
> - "I believe you." → **GUS:** "Ha! You're the first! Biggest believer I ever saw!"
> - "Sounds like a tall tale." → **GUS:** "It IS a tall tale! Doesn't mean it's not true. Go look."
> *(The woods. A grinning little horned shadow, smelling faintly of skunk. Photograph it 3 times: a wild Hodlet, Lv 11.)*
> **GUS:** Hodag! A little one! I TOLD everyone! Now the lunch thief. That one's tricky.
> *(The cook shack. A lunch pail vanishes. The player turns: nothing but a pine trunk. Turns back: another pail gone.)*
> **GUS:** See? It hides behind whatever you look at. So don't look. Walk away from the tree.
> **GUS:** Hold your camera over your shoulder. Snap backwards. Old lumberjack trick. Back Snap.
> *(Tutorial: walk away from the trunk, hold the Lens button, release to snap over your shoulder. Three Back Snaps: a wild Lurktrunk, Lv 20, peeks out, stunned and impressed.)*
> **GUS:** HA! A hidebehind, caught from behind! Biggest you ever saw! Well. Thinnest.
> *(Ranger Hollis walks up the trail.)*
> **HOLLIS:** Mm-hm. Gus. Heard you yelling from the station.
> **GUS:** Hollis! I got proof! Hodag! Hidebehind! Biggest you ever—
> **HOLLIS:** I believed you, Gus. Forty years. I just liked hearing you tell it.
> **GUS:** ...You did?
> **HOLLIS:** Mm-hm. *(to the player)* Here. My old ranger hat. Spare. Steadies your hand when you Ink.
> **HOLLIS:** Woods'll tell you, if you let 'em. So will a good hat.
> **Got the Ranger Hat!**
> **BATTLE (optional):** Foreman Gus (Hodlet Lv 12, Spikegrin Lv 20)
> **GUS (if you win):** Biggest loss I ever saw! I'll tell it bigger tomorrow.
> **GUS (tip):** A Spikegrin that grows up in these pines, at forty-two, turns into a real timber-stomper.

**Result:** sets `HOL_S25_DONE`. The Back Snap works on every Lurktrunk from now on. Gus's sign changes to: BIGGEST YOU EVER SAW (CONFIRMED).

---

### HOL-S26: "Drop Bear Season"
**Type:** Side (gear)
**Where:** Billabong Flats   **Trigger:** walk under the gum trees (a shadow drops) and then talk to Ranger Kirra   **Needs:** `HOL_M04_DONE`
**Reward:** **Hip Waders** (gear: Bottom), 1,000 coins, a "LOOK UP" sticker (cosmetic). Sets `HOL_S26_DONE`, `HOL_DROPBEAR_REAL` or `HOL_DROPBEAR_JOKE`

> *(Gum trees. Dry grass. A misty waterhole. A shadow falls from a branch, right in front of the player. THUMP.)*
> **KIRRA:** Oi! You right? Helmet. You need a helmet. Fair go, nobody told you?
> **KIRRA:** Ranger Kirra Dawson. Billabong Flats. You just met a drop bear. Well. Its shadow.
> **OLD MACK:** *(at the campfire, not looking up)* True story. Mostly.
> **OLD MACK:** Drop bears. Like a koala, but bigger. Drop out of trees onto tourists. Only tourists. They can smell 'em.
> **OLD MACK:** Locals rub toast spread behind their ears. Keeps 'em off. True story. Mostly.
> **KIRRA:** Mack. Stop telling the kid that.
> **OLD MACK:** And the bunyip! Down in that billabong. Booms at night like a big drum. Mostly true.
> **KIRRA:** *That* one I've heard. Hear it every night. Never seen it. Help me get a photo?
> *(Night at the billabong. A deep BOOOM. Reeds shake. Fish here with the Old Rod or wait in the reeds: a shadow. Photograph it 3 times: a wild Billabub, Lv 14, with reeds in its whiskers.)*
> **KIRRA:** Ha! A pup! That's what's been booming? Its dad must be enormous.
> *(Back under the gum trees, the shadow drops again. Photograph it as it lands, 3 times: a wild Dropkoa, Lv 14, looking innocent.)*
> **{PLAYER} chooses:**
> - "Drop bears are real!" → **OLD MACK:** "TOLD you. Write it down, Kirra. Write it down." (`HOL_DROPBEAR_REAL`)
> - "It's just a joke you tell tourists." → **OLD MACK:** "Course it is. And it just dropped on you. Both, mate. Both." (`HOL_DROPBEAR_JOKE`)
> **KIRRA:** Either way, you've earned these. Hip waders. Wade the shallow bits, fish where the bank won't reach.
> **Got the Hip Waders!**
> **BATTLE:** Ranger Kirra (Dropkoa Lv 15, Billabub Lv 15, Antlerhop Lv 13)
> **KIRRA (if you win):** Fair dinkum, you're good. Helmet stays on, though.
> **KIRRA (tips):** Gumdroppers like tall trees. Take one to your Whispering Pines. Forty-two, it'll be a monster.
> **KIRRA:** And a Reedbellow that levels up in that misty bog of yours, at night? Booms like ten bunyips.

**Result:** sets `HOL_S26_DONE`. Mack's campfire line changes depending on your choice, and the "LOOK UP" sticker can go on the player's Lorebook cover.

---

### HOL-S27: "The Noisy Hall"
**Type:** Side
**Where:** The Sighting Diner, then the fen side of Gloomwater Bog   **Trigger:** Pie Night at the diner (any Friday night), talk to Marge   **Needs:** `HOL_M02_DONE`
**Reward:** Marge's Famous Pie x1, Moonblood Ink x5, a new photo on the Wall of Fame. Sets `HOL_S27_DONE`, `HOL_FEN_INVITED` or `HOL_FEN_QUIET`

> *(Friday night. The Sighting Diner is packed. A fiddle band. Laughter. Clatter. Somewhere outside: a long, unhappy grumble.)*
> **MARGE:** Pie Night, hon! Best night of the week! Except something's been grumbling at the windows.
> **MARGE:** Every Friday. Big grumble from the bog. Rattles the forks. Go see who's cranky?
> *(The fen. Mist, reeds. A tall shaggy shadow with long arms, hands clamped over its ears. Photograph it 3 times: a wild Moorgrumble, Lv 26. It doesn't attack. It just groans.)*
> *(Behind it, peeking out of the reeds, a much smaller one: a Fenlet, with big sad eyes.)*
> **BRACKEN (if `HOL_S14_1_DONE`):** Ah. I know this one. There's an old poem from across the sea.
> **BRACKEN:** A lonely creature in the fen. Every night, the feast hall roared with music. It hated the noise.
> **BRACKEN:** Or maybe... it hated being outside it. Poems are tricky, dear.
> **{PLAYER} chooses:**
> - Ask Marge to turn the music down → *(Back at the diner. Marge shushes the band. The fiddles go soft.)* **MARGE:** "Quiet Pie Night. Huh. Kind of nice. You can hear the forks." *(The grumbling stops. The Moorgrumble curls up in the reeds and sleeps.)* (`HOL_FEN_QUIET`)
> - Invite them in → *(The player walks the Fenlet to the diner door. Everyone goes quiet. The Fenlet hides behind the player.)* **MARGE:** "Well don't just stand there, hon. Sit! Booth by the window. Pie's on the house." *(The Fenlet eats pie. The fiddler plays a slow tune. Outside, the Moorgrumble takes its hands off its ears.)* (`HOL_FEN_INVITED`)
> **MARGE:** I'm putting this on the Wall. A first, hon. A cryptid at *my* counter.
> **BATTLE:** the Moorgrumble (wild, Lv 26, optional, it's calm now and can be Inked after 2 photos)
> **MARGE:** Take a pie. Take some ink. You know, that big one by the window has been watching the band all night.
> **MARGE:** Folks say a Moorgrumble that grows up in that bog, at night, at forty-six, gets real big. And real gentle.

**Result:** sets `HOL_S27_DONE`. If `HOL_FEN_INVITED`, a Fenlet sits in the diner's window booth every Pie Night. If `HOL_FEN_QUIET`, Pie Night is "Quiet Pie Night" and Bracken writes it down as "a variant."

---

### HOL-S28: "Surf Count"
**Type:** Side (move tutor, counter)
**Where:** The Steamwood   **Trigger:** take Esperance's ferry upriver   **Needs:** `HOL_SEAL_2`
**Reward:** **Surf Tally** (key item: counts uses of Surf), Surf move tutor, 1,000 coins. Sets `HOL_S28_DONE`, `HOL_DAM_WAITED` or `HOL_DAM_PUSHED`

> *(A warm, misty river through a dripping jungle. Orchids. Huge ferns. A flat ferry, poled by a tall woman.)*
> **ESPERANCE:** *(tap tap)* Sit. Hold on. River is a little blocked today.
> **ESPERANCE:** Esperance Mbemba. Thirty years on this river. Thirty years, and it still surprises me.
> **LUIZA:** *(on the bank, soaked, waving)* Beautiful! Esperance! Is that a visitor? Beautiful!
> **LUIZA:** Luiza Ferreira! Botanist! Look at this mud! Beautiful mud!
> *(Round the bend: the river is blocked. A long grey-green reptile with a long neck lies right across it, like a living dam. Water rushes round its mossy body.)*
> **ESPERANCE:** *(tap)* There. Far away, in the great swamp forests, people tell of a beast that stops the rivers.
> **ESPERANCE:** It lies across the water, and the water must wait. A Damneck. They are very stubborn. And very old.
> *(Photograph the shadow 3 times: a wild Damneck, Lv 25.)*
> **{PLAYER} chooses:**
> - "Let's wait." → *(The ferry waits. Rain begins: it's 2 PM, the Steamwood rains every afternoon. Luiza dances in it. After the rain, the Damneck stretches, yawns and slides away into a pool.)* **ESPERANCE:** "*(tap)* You see. The river was never in a hurry. Only us." (`HOL_DAM_WAITED`)
> - "Let's ask it to move." → **BATTLE:** the Damneck (wild, Lv 25). *(After the battle, it huffs and slides aside. Not angry. Just making a point.)* **ESPERANCE:** "*(tap)* Well. It moved. It will remember you. Rivers remember." (`HOL_DAM_PUSHED`)
> **ESPERANCE:** The little ones, Mokelets, grow into Damnecks at twenty-five. The big ones are different.
> **ESPERANCE:** A Damneck must ride the water. Fifty times. Then, at forty-six, it becomes the river's guardian.
> **ESPERANCE:** I'll teach your Echoes to Surf properly. In battle too. And I'll keep count for you.
> **Got the Surf Tally!**
> **LUIZA:** And the sloths! The mossy ones! A Bellymaw that levels up in the rain, at forty-six? It becomes the forest's eye!
> **LUIZA:** One eye. Very big. Beautiful!
> **RANGER REYES:** *(stepping out of the ferns)* Shh. Listen. ...That was me. Hi. Night ranger. Battle?
> **BATTLE:** Ranger Reyes (Mossloth Lv 16, Mokelet Lv 16, Velulet Lv 15)
> **REYES (if you win):** Shh. Good. Very good. The jungle approves. Listen. ...See? Approving.

**Result:** sets `HOL_S28_DONE`. The Surf Tally shows on every Echo's summary (one ride on the water = one use; each battle use = one use).

---

### 13.7 The expansion arc: "Operation Footnote" (optional, five parts)

**What it is:** a short Redactor story after the Mystery Taleshard is safe. Shush has quit. A Redactor field agent who did all his paperwork decides she's the Admin now, and starts "correcting" Hollowmere's stories down to one official version each. Variants vanish. Echoes blur. The campfire is next.

**Agent Verity:** neat grey bun, Redactor hoodie ironed flat, reading glasses on a chain, a red pen behind her ear and a clipboard she never puts down. Speaks precisely. Habit: "Citation needed," and she corrects people's words mid-sentence ("It was *probably* a bear. Not *definitely*. Words matter."). She is not cruel. She is tidy. She wants every story to have one right answer, so nobody can ever be "wrong" again.

**Her battle rule, "Fact-Check":** in every battle with Verity, if you use the same move two turns in a row, she stamps it **[DISPUTED]** and it fails. Mix it up. *(Teaches the arc's idea: tell it a different way.)*

| Flag | Meaning |
|---|---|
| `HOL_ARC_1_DONE` ... `HOL_ARC_5_DONE` | The five parts |
| `HOL_FOOTNOTE_ON` | Between parts 2 and 5: some new-family Evidence photos come out stamped DISPUTED (they still count; it's just ugly). During part 4 only, the Barrow's Rest stories are "official" and Kindlekin can't change form |
| `VERITY_REFORMED` | Set in part 5 |

### HOL-S29: "Citation Needed" (Operation Footnote, part 1)
**Type:** Side (expansion arc)
**Where:** The Sighting Diner, Pinecrook   **Trigger:** enter the diner after HOL-M06 while Dash Huxley is filming   **Needs:** `HOL_M06_DONE`, `HOL_S14_1_DONE`
**Reward:** 1,500 coins. Sets `HOL_ARC_1_DONE`

> *(The diner. A man in a giant safari hat is talking to a camera held by a calm young woman.)*
> **DASH:** Stay with us, folks! I'm Dash Huxley, and this is *Huxley Hunts!* Tonight: the Wall of Fame!
> **PRIYA:** Dash. Nobody's watching. The light's not even on.
> **DASH:** The fans are watching *in spirit*, Priya. Hi! An Echoweaver! Wave to the folks!
> *(The player looks at the Wall of Fame. Little red stickers are on every photo: [CITATION NEEDED].)*
> **MARGE:** Somebody's been stickering my Wall, hon. Every photo. Even the thumb. *Especially* the thumb.
> **BRACKEN:** And somebody took my third notebook. The variants one. Two hundred tellings of the loch monster.
> *(A crisp voice from the corner booth. A woman in an ironed grey hoodie, clipboard, red pen.)*
> **VERITY:** Two hundred and *four*. And they can't all be right.
> **VERITY:** Agent Verity. Redactors, Hollowmere Division. Acting Admin. Since the previous Admin... left.
> **DASH:** Folks, we've got a skeptic! A real live skeptic! Ma'am, what do you say to the Loch Lady?
> **VERITY:** I say: which one? In one telling she's green. In another, grey. One has three humps. One has none.
> **VERITY:** If two people tell it differently, one of them is wrong. That isn't mean. That's maths.
> **{PLAYER} chooses:**
> - "Maybe they're both right." → **VERITY:** "Impossible. Citation needed."
> - "Give back Bracken's notebook." → **VERITY:** "It's not stolen. It's *under review*."
> **VERITY:** This is Operation Footnote. Every story in Hollowmere gets one version. The correct one.
> **VERITY:** No more variants. No more arguing at campfires. Nobody ever gets marked wrong again.
> **BATTLE:** Agent Verity (Doverling Lv 18, Spadelet Lv 17, Fizzgrem Lv 18) *(Fact-Check rule on)*
> **VERITY (if you win):** Noted. You battle inconsistently. That's... annoyingly effective.
> **VERITY (if you lose):** Correct outcome. Filed.
> *(She clicks her pen and leaves. A sticker falls off her clipboard: CONSENSUS PRESS — SHIP TO MINE.)*
> *(Shush steps out from behind the pie case, holding one flashlight.)*
> **SHUSH:** That was Verity. She did my paperwork. All of it. She liked it.
> **SHUSH:** If she says Operation, it's real. She has the forms. She *always* has the forms.
> **PRIYA:** Dash. We should help.
> **DASH:** Priya, that's the spirit! Folks, *Huxley Hunts*... a Redactor! Stay with us!

**Result:** sets `HOL_ARC_1_DONE` and `HOL_FOOTNOTE_ON`. Dash and Priya become Pageturner contacts (13.10).

---

### HOL-S30: "Conflicting Accounts" (Operation Footnote, part 2)
**Type:** Side (expansion arc)
**Where:** Mizuhashi, Loupe Landing and Billabong Flats (any order)   **Trigger:** talk to Bracken after part 1   **Needs:** `HOL_ARC_1_DONE`
**Reward:** Bracken's notebook (returned), Gilded Ink x3. Sets `HOL_ARC_2_DONE`

> **BRACKEN:** Three places phoned me today. Their storytellers have all been "corrected."
> **BRACKEN:** Mizuhashi. Loupe Landing. Billabong Flats. Grey hoodies with clipboards, taking *pages*.
> **BRACKEN:** Go, dear. And mind the little ones. When a story loses its variants, its Echoes go blurry.

> *(Mizuhashi. Granny Suzu is glaring at a grunt holding a scroll.)*
> **GRUNT P:** Official correction! The river imp bows *first*. Not second. Version B is withdrawn.
> **GRANNY SUZU:** Withdrawn? My grandmother told it that way. You may withdraw *yourself*.
> **BATTLE:** Redactor Grunt P (Dishlet Lv 16, Leafpup Lv 16)
> **GRUNT P (if you win):** Okay. Both bowing orders are fine. I'm withdrawing myself.
> **GRANNY SUZU:** Mind your manners next time. The river minds its own.

> *(Loupe Landing. Tante Celestine's porch. A grunt is reading from a clipboard.)*
> **GRUNT Q:** Official correction! The bayou wolf is *always* cursed. The silver-collar ending is unsupported.
> **TANTE CELESTINE:** Unsupported? Cher, I *make* the collars. I support it with my own two hands.
> **BATTLE:** Redactor Grunt Q (Lupling Lv 17, Scapeling Lv 17)
> **GRUNT Q (if you win):** I'm, uh, supporting it now. Very supportive. Bye.

> *(Billabong Flats. Old Mack's campfire. A grunt in a helmet.)*
> **GRUNT R:** Official correction! Drop bears are 100% fictional. Please remove your helmet.
> **OLD MACK:** True story. Mostly.
> *(THUMP. A Dropkoa lands on the grunt's helmet.)*
> **BATTLE:** Redactor Grunt R (Dropkoa Lv 18, Grubzap Lv 18)
> **GRUNT R (if you win):** Okay. 90% fictional. Keeping the helmet.

> *(Back at the diner. The three pages fit back in Bracken's notebook.)*
> **BRACKEN:** All three variants. Home. Thank you, dear.
> **BRACKEN:** The grunts said the pages were going to a "Fact-Check Station." In the old silver mine.
> **SHUSH:** Underground. Of course. She used to say: "Nobody fact-checks a mine." Bring a light. Bring two.

**Result:** sets `HOL_ARC_2_DONE`. Unlocks the Fact-Check Station in the Glint Mine's lower tunnels.

---

### HOL-S31: "The Fact-Check Station" (Operation Footnote, part 3)
**Type:** Side (expansion arc, Redactor hideout)
**Where:** The Glint Mine lower tunnels, Redrock Mesa   **Trigger:** enter the lower tunnels   **Needs:** `HOL_ARC_2_DONE`, Light or the Night Lantern (or the Lantern Pack)
**Reward:** Verity's old school notebook (key item), 2,500 coins. Sets `HOL_ARC_3_DONE`

> *(The lower tunnels. Neat signs. A desk every ten meters. Posters on the rock: "IF TWO PEOPLE TELL IT DIFFERENT, ONE IS WRONG." "ONE STORY. ONE VERSION. ONE TRUTH.")*
> *(Filing cabinets labeled: LOCH MONSTER (204 VERSIONS, 203 PENDING DELETION). DROP BEAR (DISPUTED). FAWN (TWO ENDINGS?!).)*
> **GRUNT S:** Halt! Do you have an appointment? Please take a number. The number is "no."
> **BATTLE:** Redactor Grunt S (Glintchick Lv 19, Trunklet Lv 19)
> **GRUNT S (if you win):** Your appointment has been... approved. Reluctantly.
> **GRUNT T:** The Agent's very busy. She's correcting the fawn story. It has two endings. She's furious.
> **BATTLE:** Redactor Grunt T (Strollet Lv 20, Hoodhiss Lv 24)
> **GRUNT T (if you win):** Two endings and two losses. I need a lie-down.

> *(Verity's office. Perfectly tidy. In the middle, a huge iron machine with a giant rubber stamp: the CONSENSUS PRESS.)*
> *(On her desk, under glass like a museum piece: an old school notebook. A child's handwriting. A story. Red pen all over it.)*
> **{PLAYER} chooses:**
> - Read the notebook → *(see below)*
> - Look at the machine → *(A label: "PRINTS ONE OFFICIAL VERSION. STAMPS OUT ALL OTHERS." A schedule: "BARROW'S REST. NEXT TELLING.")*
> *(The notebook: "My Grandpa's Story, by Verity, age 8. The loch lady has three humps and she sings." In red: "WRONG. That's not how it goes. See me.")*
> *(Below that, newer, in a different red ink, a neat note with a line through one word: "Good. ~~Stories~~ Facts. — E.")*
> **VERITY:** *(in the doorway)* Put that down. That's... filed.
> **VERITY:** My grandfather told me the loch story every night. A little different every night.
> **VERITY:** I told it at school. My teacher said it was wrong. In front of everyone. In red.
> **VERITY:** So I decided. If there's one right version of everything, nobody can ever be wrong again.
> **VERITY:** The Editor agreed. He gave me this pen. He said I was the only one who understood.
> **BATTLE:** Agent Verity (Doverling Lv 21, Strollet Lv 22, Hoodhiss Lv 24, Wrenchgrem Lv 24) *(Fact-Check rule on)*
> **VERITY (if you win):** You're... inconsistent. Again. It works. I don't understand why it works.
> **VERITY (if you lose):** Correct. Filed. Go home.
> *(She pulls a lever. The Consensus Press folds itself up on a mine cart and rolls off down a tunnel.)*
> **VERITY:** Barrow's Rest. Tonight he tells the oldest story there is. The Mystery Taleshard.
> **VERITY:** I'll print the one true version right over his campfire. And then we'll all agree. *Finally.*
> *(The notebook is left on the desk. The player keeps it.)*
> **Got Verity's old school notebook!**

**Result:** sets `HOL_ARC_3_DONE`. If `EDMUND_KNOWN`, the player can think: *"E." The Editor. Edmund. Even his notes cross things out.*

---

### HOL-S32: "One True Version" (Operation Footnote, part 4)
**Type:** Side (expansion arc)
**Where:** Barrow's Rest, at night   **Trigger:** go to Barrow's Rest after part 3   **Needs:** `HOL_ARC_3_DONE`
**Reward:** none yet (the arc finishes in part 5). Sets `HOL_ARC_4_DONE`

> *(Barrow's Rest. The campfire is lit, but it burns a flat, grey, even color. A huge iron stamp hangs over it on a crane.)*
> *(Hikers sit on the log benches, staring. Barrow is talking. His voice is flat.)*
> **BARROW:** There was a loch. There was some fog. The end.
> **KID:** ...Is that true?
> **BARROW:** It is the official version. Pass the... beverage.
> **BRACKEN:** He's been stamped. They all have. Every teller at this fire is telling the same flat story.
> *(If a Kindlekin is in the party: it tries to change shape, puffs, and stays a grey blob. It looks upset.)*
> **DASH:** Folks, this is the scariest thing I've ever seen. A campfire with no story.
> **PRIYA:** Dash. Battle partners. Now.
> **GRUNT U:** Nobody touches the Press! It's mid-print!
> **GRUNT V:** One more stamp and every story here is final! FINAL!
> **BATTLE (double, Dash as partner):** Redactor Grunts U and V (Claylet Lv 20, Kilnguard Lv 22 / Spoutling Lv 20, Gutterwing Lv 22) vs {PLAYER} and Dash (Hollerpaw Lv 22, Spikegrin Lv 22)
> **DASH (if you win):** We did it! *Huxley Hunts* wins! Wave to the folks, Priya!
> **PRIYA:** Wow.
> **DASH:** She said "wow"! She never says "wow"!
> *(Shush climbs the crane with his one flashlight and pulls the Press's plug. The giant stamp grinds to a halt, an inch above the fire.)*
> **SHUSH:** That's classified. I mean: that's *unplugged*.
> *(The fire flickers orange. Just a little. Barrow blinks.)*
> **BARROW:** There was a loch... there was... hm. Something's on the tip of my tongue.
> *(Verity steps into the firelight, clipboard held tight.)*
> **VERITY:** It doesn't matter if it's unplugged. The stamp's already set. I only need to say the final version.
> **VERITY:** Out loud. At this fire. Then it's official. Forever.

**Result:** sets `HOL_ARC_4_DONE`. Goes straight into part 5.

---

### HOL-S33: "Every Teller Tells It Different" (Operation Footnote, part 5)
**Type:** Side (expansion arc finale)
**Where:** Barrow's Rest, the same night   **Trigger:** straight after part 4   **Needs:** `HOL_ARC_4_DONE`
**Reward:** **Monster-Hunter Coat** (gear: Top), Master Ink x1, 5,000 coins. Sets `HOL_ARC_5_DONE`, `VERITY_REFORMED`, clears `HOL_FOOTNOTE_ON`. Barrow tells the Mystery Taleshard story (Kindlekin → Foglore, if not already open)

> **VERITY:** Here is the one true version of Hollowmere. Ready? Take notes.
> **{PLAYER} chooses:**
> - "Wait. Tell me your grandpa's version first." → **VERITY:** "That version is wrong. It was marked wrong."
> - "Battle me first." → **VERITY:** "Fine. One last correction."
> **BATTLE:** Agent Verity (Doverling Lv 26, Petrifowl Lv 26, Spadecowl Lv 26, Wrenchgrem Lv 27, Nightstrider Lv 30) *(Fact-Check rule on)*
> **VERITY (if you lose):** Correct outcome. The fire will be official by morning. *(Retry: she waits by the fire.)*
> **VERITY (if you win):** *(She looks at her clipboard. Every page is crossed out and rewritten, over and over.)*
> **VERITY:** You never did the same thing twice. Every turn, a new version. And it worked.
> **VERITY:** That's not how it's supposed to go.
> *(The player holds out her old school notebook.)*
> **VERITY:** ...Oh.
> **VERITY:** "The loch lady has three humps and she sings."
> **VERITY:** She doesn't sing, in any of the two hundred and four versions. I checked. I checked so many times.
> **BRACKEN:** Then yours is two hundred and five. Ah, a variant!
> **{PLAYER} chooses:**
> - "Tell it your way. Right now." → *(Verity stands by the fire. Her voice shakes. She tells it: the fog, the loch, three humps, and a lady who sings to the fishing boats so they find their way home.)* *(Nobody says "wrong." The kid on the bench claps. Then everyone does.)* **VERITY:** "Nobody... marked it." (`HOL_VERITY_TOLD`)
> - "Let's hear everyone's version." → *(Barrow starts. Then Granny Suzu, then Tante Celestine, Old Mack, Granny Mae, Bracken, Marge, Shush, Dash. All at once, all different, all laughing. And Verity, very quietly, joins in with the singing lady.)* **VERITY:** "It's so *messy*. It's... nice." (`HOL_VERITY_CHORUS`)
> *(The stamp over the fire cracks down the middle. The flames go orange, then gold, then every color of every campfire.)*
> *(All over Hollowmere, the DISPUTED stamps peel off the photos and blow away like leaves.)*
> **VERITY:** *(she takes the red pen from behind her ear and looks at it)* I don't think I need this.
> **VERITY:** I'll write things down still. I like writing things down. But all of them. Every version. With citations.
> **BRACKEN:** A Citation Keeper! I've needed one for thirty years. Do you like pie, dear? You'll have to argue with it.
> **SHUSH:** Welcome to the not-Redactors. We have one flashlight each. It's the rule. Okay, two.
> **DASH:** Folks! The case of the Fact-Check Agent: *SOLVED*! Priya, did you get it?
> **PRIYA:** Got it. In focus, too.
> **DASH:** Here, kid. My spare coat. Real monster-hunter coat. Twelve pockets. Faith in every one.
> **DASH:** Wear it and the first picture of anything new counts twice. That's the Huxley touch.
> **Got the Monster-Hunter Coat!**
> *(Barrow clears his throat. His voice is his own again, deep as a log settling in a fire.)*
> **BARROW:** Sit, sit. Pass the cocoa. Now, this happened on a night a lot like tonight...
> **BARROW:** ...and *this* is the story of the Mystery Taleshard. My version. Yours'll be different. Good.
> *(If a Kindlekin is in the party and hasn't changed yet, the player may let it listen: see HOL-E15.)*

**Result:** sets `HOL_ARC_5_DONE`, `VERITY_REFORMED`. Verity works with Bracken at the Sighting Diner back booth, keeping "every version, with citations." Her post-arc line depends on the choice (13.9). *(The Cutting Room in `01` is not changed: Verity was never an Admin there. If Interlude III has not happened yet, Verity can be heard saying, "If you see the Editor, tell him I returned his pen. Unused.")*

---

### 13.8 New evolution quests

Most split families have a quest that retells the turning point of their legend. **The choice sets the story's ending for that quest, but it never locks a branch:** the other branch is always still possible later, and each quest says how.

### HOL-E04: "The Hungry Fawn"
**Type:** Evolution (SPLIT: Gnawfawn line, cursed vs freed)
**Where:** Barrow's Rest campfire, then the Frostpeak snowfield   **Trigger:** sit at Barrow's campfire at night with a Gnawfawn-line Echo in the party   **Needs:** none (the snowfield in a blizzard needs `HOL_S12_DONE` or luck)
**Reward:** **Barrow's Stew** (the "Share a meal" option at the campfire, once a night), Fine Ink x5, 1,000 coins. Sets `HOL_E04_DONE`, `HOL_FAWN_FREED` or `HOL_FAWN_WILD`

> **BARROW:** Sit, sit. Pass the cocoa. Oh. You've brought the hungry one. Look at it, sniffing my pot.
> **BARROW:** Now, this happened on a night a lot like tonight. Up north, where the pines go on forever.
> **BARROW:** Folks there tell of a winter spirit. Antlers. Thin as a branch. Hungry, always hungry.
> **BARROW:** The more it ate, the hungrier it got. It ran through the snow and the snow ran with it.
> **BARROW:** That's how the old tellers tell it. A curse that never lets go.
> **BARROW:** But my grandmother told it different. She said the curse *could* break. One way only.
> **BARROW:** Not by eating more. By eating *with* someone. A shared meal, by a warm fire.
> *(The Gnawfawn-line Echo looks up from the pot. Then at the player. Its tummy rumbles, sadly.)*
> **BARROW:** There's a big one up the snowfield right now. Been circling camp all week. Go see it.
> *(The snowfield. Heavy snow. A tall, pale antlered shadow. Photograph it 3 times: a wild Hungerhorn, Lv 30. It doesn't attack. It stares at the warm glow of the camp below.)*
> **{PLAYER} chooses:**
> - "Come down to the fire. Eat with us." → *(It follows, slowly, frost trailing behind. At the fire, Barrow sets out two bowls. The wild Hungerhorn eats beside the player's Echo. Its ribs fill out. Its antlers glow faintly orange. Then it walks back up the hill, calm, and lies down in the snow like a sleeping deer.)* **BARROW:** "There. Fed. Not full. *Fed.* There's a difference." (`HOL_FAWN_FREED`)
> - "Let it run with the snow." → *(The player steps back. The wind howls. The Hungerhorn turns and runs up the mountain, into a rising blizzard, and the snow runs with it.)* **BARROW:** "Mm. That's the old way of telling it. A wild thing in a wild storm. It's a true story too." (`HOL_FAWN_WILD`)
> **BARROW:** Now your one. Your little hungry one. Here's how it goes, both ways.
> **BARROW:** Raise it to a Hungerhorn. Then, at thirty-six or more...
> **BARROW:** Level it up in a blizzard on Frostpeak, and it becomes a Famishade. The storm in the pines.
> **BARROW:** Or share a meal with it here, at my fire, when it loves you all the way. Then level it up.
> **BARROW:** The curse breaks. It becomes a Hearthstag. Warm as this fire. Pass the cocoa.
> **Barrow's Stew is on!** *(At night, the campfire now has "Share a meal." The Hungerhorn in the lead gets the "Shared a meal" mark until its next level-up.)*

**Result:** sets `HOL_E04_DONE` and one of the two story flags (it only changes Barrow's later lines). **Hungerhorn → Hearthstag:** Lv 36+, max Bond, level up after "Share a meal" at Barrow's Rest. **Hungerhorn → Famishade:** Lv 36+, level up in a blizzard on Frostpeak (the Alpenhorn, HOL-S12, calls one). Bond check: Grandpa Wren, PRO-E03.

---

### HOL-E05: "Bow Back"
**Type:** Evolution (Dishlet line)
**Where:** Mizuhashi: Granny Suzu's garden, then Oyakata Gen's riverside ring   **Trigger:** talk to Granny Suzu   **Needs:** `HOL_M03_DONE`
**Reward:** **Fresh Cucumber** x3 (Suzu's stall sells more, 300 coins each), Bow tutor and the **Bow Count**, **Straw Rain Hat** (gear: Head). Sets `HOL_E05_DONE`, `HOL_BOWED_FIRST` or `HOL_SUMO_WON`

> *(A tidy garden of cucumber vines by the river. A tiny old woman in a straw hat is guarding them with a rake.)*
> **GRANNY SUZU:** Stop. Bow.
> *(The player bows.)*
> **GRANNY SUZU:** Good. Mind your manners. The river minds its own.
> **GRANNY SUZU:** Suzu Kawamura. I grow cucumbers. The river imps steal them. Every night.
> **GRANNY SUZU:** You know the old story? A river imp with a dish of water on its head. Strong. Mischief-maker.
> **GRANNY SUZU:** But very polite. If you bow to it, it must bow back. Then the water spills from its dish.
> **GRANNY SUZU:** And without its water, it sits down and behaves. Ha! Manners beat muscles.
> **GRANNY SUZU:** A big one is in my cucumbers now. Go. Remember: manners.
> *(The cucumber patch. A stout turtle-shelled shadow crouched in a sumo stance. Photograph it 3 times: a wild Sumoshell, Lv 19.)*
> **{PLAYER} chooses:**
> - Bow first → *(The Sumoshell blinks. It has to bow back. It bows. Splosh: the water spills from its dish. It sits down, sheepish, and hands back a cucumber.)* **GRANNY SUZU:** "You see? Manners." (`HOL_BOWED_FIRST`)
> - Wait for it to bow → *(It doesn't. It slaps its belly and stamps. A sumo challenge!)* **BATTLE:** the Sumoshell (wild, Lv 19). *(After the battle, it bows, very deeply, splashing the player.)* **GRANNY SUZU:** "Muscles also work. Sometimes. Rudely." (`HOL_SUMO_WON`)
> **GRANNY SUZU:** Now, a gift. Imps love cucumbers more than anything.
> **GRANNY SUZU:** A Sumoshell that levels up at Gloomwater Bog, holding a fresh cucumber, grows into a Brookbeak.
> **GRANNY SUZU:** Why the bog? Ha. Bog water is good for dishes. Don't ask me. Ask a turtle.
> **Got Fresh Cucumber x3!**
> **GRANNY SUZU:** And my rain hat. Shy things don't run from you in the rain if you wear it. Water folk come closer.
> **Got the Straw Rain Hat!**
> *(The riverside ring. A huge, gentle man in a robe claps once.)*
> **OYAKATA GEN:** *(clap)* Welcome. Gen. I coached river sumo for forty years. Imps, mostly.
> **OYAKATA GEN:** *(clap)* A Brookbeak is strong. But strength is not enough. It must learn to bow.
> **OYAKATA GEN:** *(clap)* I will teach the move Bow. A real bow. Shoulders down. Eyes humble.
> **OYAKATA GEN:** *(clap)* Bow thirty times, in battle, and at forty-eight it becomes the river guardian. A waterfall.
> **OYAKATA GEN:** *(clap)* I'll keep count. It shows on its page. Bow Count.
> **BATTLE (optional):** Oyakata Gen (Dishlet Lv 15, Sumoshell Lv 19)
> **OYAKATA GEN (if you win):** *(clap, deep bow)* Good form. Better manners.

**Result:** sets `HOL_E05_DONE`. **Dishlet → Sumoshell:** Lv 18. **Sumoshell → Brookbeak:** level up at Gloomwater Bog holding a Fresh Cucumber. **Brookbeak → Torrentkap:** Lv 48 after 30 uses of Bow (Bow Count).

---

### HOL-E06: "The Coat on the Peg"
**Type:** Evolution (SPLIT: Pelkit line, returns to the sea vs chooses the shore)
**Where:** Granny Morag's net hut, Sealsong Sea Caves; then the Morrowby shore or the Morrowby Lighthouse   **Trigger:** visit the net hut with a Pelkit-line Echo in the party, or talk to Morag after HOL-S14 part 1   **Needs:** `HOL_SEAL_2`
**Reward:** the **Sealskin Coat** (if you take it now, or any time later from the peg), Moonblood Ink x5. Sets `HOL_E06_DONE`, `HOL_COAT_TAKEN` or `HOL_COAT_LEFT`

> *(Captain Astrid's tour boat chugs into the echoing sea caves. Seals bark on every rock.)*
> **ASTRID:** That's a three-tentacle wave. Hold on. Here's Morag's. Mind the nets, they're older than me.
> **BATTLE (on the way in, optional):** Captain Astrid (Krakit Lv 16, Pelkit Lv 16, Mistbald Lv 17)
> **ASTRID (if you win):** Eight tentacles of respect. That's the most I give.
> *(A tiny hut built into the cave wall. Nets everywhere. An old woman mending one, humming.)*
> **MORAG:** Come in, come in, mind the floor, it's mostly net... *(she sings)* ...and the tide comes in.
> **MORAG:** Morag Sheehan. I know every seal in these caves by name. That's Fiona. That's Big Fiona.
> **MORAG:** You know the island tales? Seals that come ashore, slip off their skins, and walk like folk.
> **MORAG:** If someone hides the skin, the seal-folk must stay on land. When they find it again...
> **MORAG:** ...they go home to the sea. Every time. However much they loved the shore. *(sings)* ...the sea.
> *(On a peg by the door hangs a beautiful silvery-grey coat, soft as fur. It shimmers.)*
> **MORAG:** My great-grandmother found that on the rocks. A hundred years ago. She hung it on the peg.
> **MORAG:** She didn't hide it. She said, "Whoever it belongs to will come for it, and choose."
> **MORAG:** Nobody's ever come. Until now. Look at your Echo.
> *(The player's Pelkit-line Echo has its nose pressed to the coat. It looks at the coat, then the player, then the sea.)*
> **MORAG:** It's choosing. That's the bit of the story nobody tells. The choosing.
> **{PLAYER} chooses:**
> - "Take the coat. Stay with me on the shore." → *(Morag lifts the coat off the peg and wraps it round the Echo's shoulders. It fits like it was always waiting.)* **MORAG:** "A seal who chooses the shore. That's a new ending, love. My great-grandmother would be glad." **Got the Sealskin Coat!** (`HOL_COAT_TAKEN`)
> - "Leave it on the peg. Let the sea call it home." → *(The Echo touches the coat with one flipper and lets go. Morag nods slowly.)* **MORAG:** "The old ending. The sea ending. Then bring it to the Morrowby shore, under a full moon. It'll know." (`HOL_COAT_LEFT`)
> **MORAG:** Here's how it goes, love, both ways. Pelkits grow into Skinseals at twenty.
> **MORAG:** A Skinseal at thirty-eight or more, on the Morrowby shore under a full moon, keeps its coat and goes to the sea.
> **MORAG:** It becomes a Tidemantle. Then a queen of the waves, in time. *(sings)* ...in time.
> **MORAG:** Or put the Sealskin Coat on it at the Morrowby Lighthouse, and it chooses the shore.
> **MORAG:** It becomes a Hearthseal. Lantern in its paws. Fergus will cry. He cries at everything.
> **MORAG:** The coat stays on my peg till you want it. A hundred years is nothing. I can wait a week.

**Result:** sets `HOL_E06_DONE`. If `HOL_COAT_LEFT`, the coat can still be taken from the peg any time (Morag: "Changed your mind? That's allowed. It's a story, not a law."). **Skinseal → Tidemantle:** Lv 38+, Morrowby shore, full moon (Hollowmere Almanac, HOL-S10). **Skinseal → Hearthseal:** use the Sealskin Coat at the Morrowby Lighthouse. **Fergus (on Hearthseal's evolution):** "Aye... *(sniff)* ...it's just the fog. Aye. The fog."

---

### HOL-E07: "Steady Now"
**Type:** Evolution (SPLIT: Kelpfoal line, wild water horse vs bridled)
**Where:** Angus Bain's croft, Loch Morrow north shore   **Trigger:** talk to Angus at his fence   **Needs:** `HOL_SEAL_2`
**Reward:** **Silver Bridle**, 1,200 coins. Sets `HOL_E07_DONE`, `HOL_KELPIE_BRIDLED` or `HOL_KELPIE_FREE`

> *(A stone croft. An empty paddock. A tall old man leaning on the fence, watching the fog on the loch.)*
> **ANGUS:** Steady now. No need to run. Nothing here but me and the fog.
> **ANGUS:** Angus Bain. My family kept horses on this shore for three hundred years. Real ones. Mostly.
> **ANGUS:** And now and then, a water horse. You'll know the tale. A beautiful horse by the loch, dripping wet.
> **ANGUS:** Climb on, and it gallops into the water. You don't come up for a long, long swim. Ha.
> **ANGUS:** But the tale has another half. Whoever holds the water horse's bridle can tame it.
> **ANGUS:** Folk took that to mean "catch it and keep it." That's not how my grandfather told it.
> *(He lifts a gleaming silver bridle off a nail.)*
> **ANGUS:** He said you can't take a water horse. You hold out the bridle, and you wait. Steady now.
> **ANGUS:** If it steps into it, it's chosen you. If it doesn't, you let it run. Either way you're a horseman.
> **ANGUS:** There's one out there now. Every foggy morning. Come and stand with me.
> *(Loch Morrow in fog. A sleek black-green horse rises from the water, pondweed mane streaming. Photograph it 3 times: a wild Lochmare, Lv 26.)*
> **{PLAYER} chooses:**
> - Hold out the bridle and wait → *(A long, quiet moment. The Lochmare steps forward. It lowers its head into the bridle. The silver shines. The pondweed in its mane turns to clear running water.)* **ANGUS:** "...Steady now. Steady. There. Fifty years I've waited to see that." (`HOL_KELPIE_BRIDLED`)
> - Lower the bridle and let it run → *(The Lochmare rears. Waves crash off its hooves. It gallops across the loch on top of the water and vanishes into the fog, whinnying.)* **ANGUS:** "Ha! Look at it go! You can't keep a wave in a paddock. Good choice too." (`HOL_KELPIE_FREE`)
> **BATTLE (optional):** the Lochmare (wild, Lv 26; it can be Inked after 2 photos)
> **ANGUS:** Take the bridle. It's done its job for me. Here's how it goes, both ways.
> **ANGUS:** A Kelpfoal grows into a Lochmare at twenty-four, in fog. Then it's up to the two of you.
> **ANGUS:** Level a Lochmare up on Loch Morrow at night, forty-four or more, and it becomes a Mistcharger. Wild as a gale.
> **ANGUS:** Or offer it the Silver Bridle. If it takes it, it becomes a Bridlemere. Tame, but never tamed down.
> **Got the Silver Bridle!**

**Result:** sets `HOL_E07_DONE`. **Lochmare → Mistcharger:** Lv 44+, Loch Morrow at night. **Lochmare → Bridlemere:** use the Silver Bridle. Angus's paddock afterward: if `HOL_KELPIE_BRIDLED`, a Bridlemere grazes in it on foggy mornings; if `HOL_KELPIE_FREE`, you can see a Mistcharger racing on the loch.

---

### HOL-E08: "The Lost Ducklings"
**Type:** Evolution (SPLIT: Tearlet line, moves on vs lingers)
**Where:** Abuela Rosa's duck-pond cottage, then all over Gloomwater Bog, at night   **Trigger:** talk to Abuela Rosa at her gate at night   **Needs:** `HOL_SEAL_1`
**Reward:** **Found Locket**, Moonblood Ink x5, Rosa's tamales x3 (heal 60 HP). Sets `HOL_DUCKLINGS_HOME`, `HOL_E08_DONE`, `HOL_LOCKET_GIVEN` or `HOL_LOCKET_KEPT`

> *(A little cottage at the bog's edge. A duck pond. A grandmother in a shawl is calling into the fog.)*
> **ROSA:** Pío, pío, pío! Ay, little ones, where are you? ...Oh. Hello, mijo. Mija. Little one.
> **ROSA:** Rosa Delgado. My ducklings got out. Five of them. The fog came down, and poof. Gone.
> **ROSA:** And tonight, of all nights, *she* is crying on the river again. Hear it?
> *(Far off, through the reeds: soft, sad weeping, and the drip of water.)*
> **ROSA:** You know the story? My grandmother told it to me, so I'd stay away from the river at night.
> **ROSA:** A woman in white walks the riverbank, crying. Searching. Always searching. For what she lost.
> **ROSA:** It's a sad story. Grandmother always ended it the same way. "Maybe, one day, someone helps her find it."
> **ROSA:** I used to wonder who. *(She looks at the player.)* Hm.
> **ROSA:** Ducklings first, little one. Then, if you're brave, the river.
> *(The bog at night. Five ducklings, each in a different spot. Green flickering lights try to lead the player off the boardwalk: wild Bogglims. Ignore them, or battle them.)*
> *(Duckling 1: under a lily pad. Duckling 2: riding on a sleeping Wandtad. Duckling 3: in Captain Duke's boat, in his hat. Duckling 4: following a Bogglim in circles. Duckling 5: at the river's edge, beside a weeping willow spirit.)*
> **CAPTAIN DUKE:** I have a duckling in my hat. That's sixty-two, right? Does a duckling count?
> *(Duckling 5. A tall white-veiled shadow by the water, long willow sleeves trailing in the river. Photograph it 3 times: a wild Rivermourn, Lv 28. It is crying softly over the duckling, as if it's been keeping it safe.)*
> *(When the player picks up the last duckling, the Rivermourn stops crying. It points at the reeds.)*
> *(In the mud, glinting: a small silver locket. Inside, a tiny painted picture of a willow tree and five little birds.)*
> **ROSA (after the ducklings are home):** Uno, dos, tres, cuatro, cinco! All here! Ay, thank you, thank you.
> **ROSA:** And what's that? A locket? Show me. *(She opens it. She's quiet for a long time.)*
> **ROSA:** Five little birds by a willow. She was looking after my ducklings, wasn't she? In the fog.
> **ROSA:** This is what she lost. Maybe. It's a story. But maybe.
> **Got the Found Locket!**
> **{PLAYER} chooses (if a Rivermourn is in the party; otherwise this choice comes when one joins):**
> - "Give it the locket now." → *(The player holds out the locket. The Rivermourn takes it. Its tears stop. Dawn breaks over the bog, and the veil glows gold. Its tears become fireflies. It smiles.)* *(The Rivermourn Ascends into Dawnveil.)* **ROSA:** "She found it. Ay, she found it. Grandmother, you were right." (`HOL_LOCKET_GIVEN`)
> - "Not yet. Let it stay by the river a while longer." → **ROSA:** "Some sad songs aren't finished yet. That's all right. Keep the locket safe, little one. For when it's ready." (`HOL_LOCKET_KEPT`)
> **ROSA:** Here's what my grandmother would say, little one, about the willow spirits.
> **ROSA:** A little Tearlet grows near water at night, at twenty-four. A Rivermourn.
> **ROSA:** If it's still searching at forty-two, on a rainy night, it becomes the great weeping willow. A Wailwillow.
> **ROSA:** But give it the locket, after the ducklings are home, and it moves on. Peaceful. Golden. Dawnveil.
> **ROSA:** Either way, it's yours. It stays with you. It's only the sadness that moves on.

**Result:** sets `HOL_E08_DONE`. **Rivermourn → Dawnveil:** use the Found Locket (needs `HOL_DUCKLINGS_HOME`). **Rivermourn → Wailwillow:** Lv 42+ at night in the rain (the Frog Whistle, HOL-S11, calls rain). The Found Locket stays in the bag until used, so the choice is never final. Rosa's ducklings follow the player in a line around her pond from now on.

---

### HOL-E09: "Moonsilver"
**Type:** Evolution (SPLIT: Lupling line, full-moon beast vs tamed)
**Where:** Loupe Landing: Tante Celestine's silver shop and the dock   **Trigger:** talk to Remy Thibodeaux on the dock at night   **Needs:** `HOL_SEAL_1`. The collar needs a full moon, then a new moon (the Almanac and the Moon Room help)
**Reward:** **Moonsilver Collar**, 1,500 coins, a porch fiddle tune (Loupe Landing's night music changes). Sets `HOL_E09_DONE`, `HOL_WOLF_HOWLED` or `HOL_WOLF_CALMED`

> *(Loupe Landing at night. Stilt houses, fireflies, a fiddle somewhere. A small boy with a very big wolf pup on a rope.)*
> **REMY:** Hey! Hey. You an Echoweaver? An Echoweaver? I'm Remy. Remy. This is Boudreaux. Big, big.
> **REMY:** He's a Lupling. Lupling. Every full moon he gets... funny. Funny. Hairy. Hairier.
> **REMY:** Tante says he'll grow into the bayou wolf one day. Loup-garou. Battle me first! First!
> **BATTLE:** Remy (Lupling Lv 14, Moonruff Lv 20)
> **REMY (if you win):** Aw. Aw. Okay. Come meet Tante. She makes the collars. Collars.
> *(A porch shop full of silver rings, bells and spoons. A woman with rings on every finger is tapping a silver strip.)*
> **TANTE CELESTINE:** Bonsoir, cher. Celestine Batiste. Silver, mostly. Stories, always.
> **TANTE CELESTINE:** You know the loup-garou? Up north they say werewolf. Down here, we say loup-garou.
> **TANTE CELESTINE:** A wolf-thing that changes under the full moon. Big, wild, howling on the docks.
> **TANTE CELESTINE:** And the old folks say silver calms it. Not hurts. *Calms.* Like a cool hand on a hot head.
> **TANTE CELESTINE:** I make Moonsilver Collars. But moonsilver isn't silver yet. It needs two moons.
> **TANTE CELESTINE:** Hang the blank on my dock under a full moon. It drinks the light. Then bring it back on a new moon.
> **TANTE CELESTINE:** In the dark, I can finish it. Full moon to fill it. New moon to quiet it. That's the trick, cher.
> **Got the Collar Blank!**
> *(Full-moon night at the dock. The player hangs the blank. It starts to glow. Down the dock, Remy's Moonruff is howling at the moon, mane bursting out of its shirt.)*
> **REMY:** Boudreaux! Boudreaux! He's doing it. Doing it. He won't come in.
> **{PLAYER} chooses:**
> - "Let him howl. It's his moon." → *(The Moonruff howls, long and loud. Every dog in Loupe Landing joins in. Then the fiddler. Then Remy. Then everyone.)* **REMY:** "That was the best. The BEST. He's wild, and that's okay. Okay." (`HOL_WOLF_HOWLED`)
> - "Sit with him until the moon sets." → *(The player and Remy sit on the dock beside the Moonruff. It stops howling. Slowly, it lies down. Its head goes on Remy's lap.)* **REMY:** "He's calm. Calm. He just wanted company. Company." (`HOL_WOLF_CALMED`)
> *(A new-moon night, back at the shop. Tante Celestine hammers the glowing blank into a shining collar.)*
> **TANTE CELESTINE:** *(hums, tap tap)* Voilà. Moonsilver. Full of light, and quiet as the dark.
> **Got the Moonsilver Collar!**
> **TANTE CELESTINE:** Now listen, cher. A Lupling grows into a Moonruff at twenty, at night.
> **TANTE CELESTINE:** Level a Moonruff up at thirty-eight under a full moon, and it becomes the bayou beast. Garoulf.
> **TANTE CELESTINE:** But level it up at thirty-eight on a new moon, holding this collar, and it's tamed. Hearthwolf.
> **TANTE CELESTINE:** A porch-lamp wolf. Warm. Guards the door. Both are good wolves, cher. Just different nights.

**Result:** sets `HOL_E09_DONE`. Tante Celestine sells spare Moonsilver Collars afterward (4,000 coins; she still needs you to hang each blank under a full moon). **Moonruff → Garoulf:** Lv 38+, full moon. **Moonruff → Hearthwolf:** Lv 38+, new moon, holding the Moonsilver Collar. If `HOL_WOLF_CALMED`, Remy's Boudreaux later becomes a Hearthwolf on his porch; if `HOL_WOLF_HOWLED`, a Garoulf howls on the Loupe Landing dock every full moon (photographable).

---

### HOL-E10: "The Keening on the Moor"
**Type:** Evolution (SPLIT: Wailette line, warns vs frightens)
**Where:** Keening Moor, above Gravenhollow, at night   **Trigger:** talk to Nuala O'Dea at the moor gate   **Needs:** `HOL_M04_DONE`
**Reward:** Spirit-type move manual "Warning Cry" (Spirit, raises the whole team's Speed), Gilded Ink x2. Sets `HOL_E10_DONE`, `HOL_KEEN_THANKED` or `HOL_KEEN_HUSHED`

> *(A windy moor in the mist. Heather. A stone wall. A woman in a green shawl, humming a slow tune.)*
> **NUALA:** *(hums)* Oh, you'll be wanting the crying. Everybody comes up here for the crying.
> **NUALA:** Nuala O'Dea. I sing laments. Old ones. Sad songs, for when sad things happen. *(hums)*
> **NUALA:** In the old tales from my granny's country, a spirit cries out by a family's house at night.
> **NUALA:** A warning, so. Something's going to go wrong. Folk heard her keening and they were terrified.
> **NUALA:** But here's what my granny said. Why would she warn you, if she didn't care about you?
> **NUALA:** The village down there thinks the moor spirit is bad luck. It's been crying all week. *(hums)*
> **NUALA:** Go and listen. Properly, mind. Not with your ears only.
> *(The middle of the moor. A floating figure in a hooded green cloak, silver hair streaming. Photograph it 3 times: a wild Keenwisp, Lv 24. Its cry ripples the fog. It drifts toward the cliff edge, then back, then toward it again.)*
> *(The player follows. At the edge: the old footbridge to Gravenhollow's back lane. Its planks are rotten through. On the far side, Little Odile is about to step onto it, in her cape.)*
> **LITTLE ODILE:** I'm a vampire! Vampires can walk on bridges! ...Why is it crying at me?
> *(The player calls out. Odile stops. A plank falls into the gorge with a crack.)*
> **LITTLE ODILE:** ...Oh. Okay. I'll go round. Vampires go round sometimes.
> **{PLAYER} chooses:**
> - "Thank you for the warning." → *(The Keenwisp's cry softens into a hum. Its cloak glows faintly white. It drifts beside the player for a moment, then back to its wall.)* **NUALA:** "*(hums)* There now. Nobody's thanked her in a hundred years." (`HOL_KEEN_THANKED`)
> - "You're scaring everyone. Please stop." → *(The Keenwisp wails louder. The fog shatters into shards of moonlight. Then it goes very quiet, offended, and drifts off.)* **NUALA:** "*(hums)* Ah. She meant well. They always mean well. A wail's a hard thing to hold in." (`HOL_KEEN_HUSHED`)
> **NUALA:** Here's how it goes. Wailettes grow at twenty-two, at night.
> **NUALA:** A Keenwisp at forty, at night, here in Gravenhollow, becomes a Dirgeveil. The great mourning veil.
> **NUALA:** But if it knows it's loved, all the way, at forty, it becomes a Wardkeen. It wails to warn, not to frighten.
> **NUALA:** A lighthouse of a spirit. *(hums)* I'd like to see that before I'm old. Older.
> **Got the "Warning Cry" manual!**

**Result:** sets `HOL_E10_DONE`. The footbridge gets fixed by Petra Gale the next day ("*tok tok*. Solid. Now."). **Keenwisp → Dirgeveil:** Lv 40+, Gravenhollow at night. **Keenwisp → Wardkeen:** Lv 40+ at max Bond (checked first: a Keenwisp at max Bond always becomes Wardkeen).

---

### HOL-E11: "Two Dogs on the Road"
**Type:** Evolution (SPLIT: Cadepup line, day protector vs night tester)
**Where:** The Gloaming Gorge road, at night   **Trigger:** talk to Don Aurelio by the third road lamp   **Needs:** `HOL_M03_DONE`
**Reward:** a gift Cadepup (Lv 15) if you have none, Fine Ink x5, 800 coins. Sets `HOL_E11_DONE`, `HOL_ROAD_STAYED` or `HOL_ROAD_STRAYED`

> *(A dirt road along the gorge. Lanterns on posts. An old man with a shovel and a lantern, walking very slowly.)*
> **DON AURELIO:** Walk slow, arrive. Good evening, young traveler. Walk with me? I fix the road. At night.
> **DON AURELIO:** Why at night? Because that's when people trip, of course. Ha!
> **DON AURELIO:** In the hills where I grew up, they say two spirit dogs walk the night roads.
> **DON AURELIO:** A white one walks beside you and keeps you safe all the way home.
> **DON AURELIO:** A black one tests you. It shows you a shortcut. Pretty lights. A faster way. Off the road.
> **DON AURELIO:** And here, the pups are both at once. Half white, half black. They haven't decided yet.
> *(A shaggy little spirit puppy trots out of the dark: half white, half black, with ember eyes and tiny goat hooves. Photograph it 3 times: a wild Cadepup, Lv 15. It walks with them.)*
> *(Further on, the road splits. To the right, the road. To the left, a little path toward lovely green lights in the trees.)*
> *(A second dog appears on the left path: tall, black, ember-red eyes, chains rattling. It wags its tail, and waits.)*
> **{PLAYER} chooses:**
> - Stay on the road → *(The black dog watches. Then it sits, and nods, very slightly, as if you passed. A tall white dog with glowing eyes steps out of the dark and walks beside you to the last lamp.)* **DON AURELIO:** "Walk slow, arrive. You arrived." (`HOL_ROAD_STAYED`)
> - Follow the lights → *(The path twists. The lights are Bogglims, giggling. The trees close in. Spooky chase: find your way back by following the sound of Don Aurelio's shovel. At the road, the black dog is waiting, tail wagging, delighted.)* **DON AURELIO:** "Ha! You failed the test. But you came back. That's the real test. Both dogs like you now." (`HOL_ROAD_STRAYED`)
> **DON AURELIO:** Look. The little one hasn't left your side.
> *(If the player has no Cadepup: it joins the party, Lv 15.)*
> **DON AURELIO:** It will decide, at thirty. If it grows up in the daylight, it becomes the white guardian. Paleguard.
> **DON AURELIO:** If it grows up at night, it becomes the black one. Duskcadejo. The tester.
> **DON AURELIO:** Neither is bad. One keeps you safe. One makes sure you can keep *yourself* safe. Walk slow.

**Result:** sets `HOL_E11_DONE`. **Cadepup → Paleguard:** Lv 30 during the day. **Cadepup → Duskcadejo:** Lv 30 at night. On later night walks, the dog that matches your choice sometimes walks beside you on this road (cosmetic).

---

### HOL-E12: "Cream for the Brownie"
**Type:** Evolution (SPLIT: Crumbkin line, helper vs prankster)
**Where:** The Snug Bear Inn, Pinecrook   **Trigger:** rest at the inn, then talk to Innkeeper Bea in the morning   **Needs:** `HOL_M01_DONE`
**Reward:** gift **Crumbkin** (Lv 10), **Bowl of Cream** x1 (Bea sells more, 200 coins). Sets `HOL_E12_DONE`, `HOL_BROWNIE_HELPED` or `HOL_BROWNIE_TEASED`

> **BEA:** Morning, sweetie. Did you sleep? Something tidied my kitchen in the night. *Again.*
> **BEA:** Dishes washed. Floor swept. Every sock in the lost-and-found paired up. Even the odd ones.
> **BEA:** My gran said it's a brownie. A little house sprite. It does the chores while you sleep.
> **BEA:** All you do is leave it a bowl of cream. Don't thank it out loud. Don't fuss. Just cream.
> **PIP:** And if you tease it, it turns into a boggart! Knocks over pots! Pulls your blankets off! Cool!
> **BEA:** Pip. That's not cool. That's a lot of blankets on the floor.
> **PIP:** It's only a joke! Come on, Echoweaver, let's catch it tonight. I've got a bucket. And a feather.
> *(Night. The inn kitchen. The player hides. A tiny shaggy sprite in a patched apron appears and starts sweeping. Photograph it 3 times: a wild Crumbkin.)*
> **{PLAYER} chooses:**
> - Leave a bowl of cream and say nothing → *(The Crumbkin finds the cream. It drinks it, very politely. It sweeps a little faster, and hums.)* **BEA (morning):** "Look at my kitchen! It *gleams*. And it left you something." (`HOL_BROWNIE_HELPED`)
> - Help Pip with his prank → *(Pip tips the bucket. Feathers everywhere. The Crumbkin sneezes, glares, and knocks over every pot in the kitchen. CLANG CLANG CLANG.)* **BEA (morning):** "Pip. PIP. ...Well. It left you something anyway. A pot. On your pillow." (`HOL_BROWNIE_TEASED`)
> *(On the player's pillow: the Crumbkin itself, curled up asleep in a teacup.)*
> **BEA:** It's chosen you, sweetie. Look after it. And mind how you treat it.
> **Got a Crumbkin!** *(Lv 10. If teased, it starts with low Bond.)*
> **BEA:** Treat it kind, all the way to max Bond, then leave it a bowl of cream by my hearth. It'll grow into a Tidybrow.
> **PIP:** And if someone keeps teasing it, at twenty-five it goes full boggart! Bogglart! ...Sorry, Bea.
> **BEA:** Both will still do chores. One does them nicely. One does them *loudly*.
> **Got a Bowl of Cream!**
> **PIP (later, if `HOL_BROWNIE_HELPED`):** I said sorry to it. It folded my socks. Into a little bird. I think we're friends.
> **PIP (any visit after):** Want me to tease your Crumbkin? It's only a joke! *(Optional: lowers its Bond. Pip only offers once a day, and Bea frowns every time.)*

**Result:** sets `HOL_E12_DONE`. **Crumbkin → Tidybrow:** max Bond, then leave a Bowl of Cream at the Snug Bear Inn hearth (interact with it). **Crumbkin → Bogglart:** Lv 25 with low Bond. Bond check: Grandpa Wren, PRO-E03. Wild Crumbkins also sweep Pinecrook cabin porches at night (rare).

---

### HOL-E13: "Two Bottles"
**Type:** Evolution (SPLIT: Vialet line, calm draught vs wild draught)
**Where:** Dr. Lyle's apothecary, Gaslight Alley, Gravenhollow   **Trigger:** enter the apothecary with a Vialet-line Echo, or at night   **Needs:** `HOL_M04_DONE`
**Reward:** one **Calm Draught** and one **Wild Draught** (spares sold afterward, 2,000 coins each), Spark Tonic x2. Sets `HOL_E13_DONE`, `HOL_CALM_FIRST` or `HOL_WILD_FIRST`

> *(Gaslight Alley. Fog. A shop of glass jars and bubbling bottles. A woman in spectacles, one hand green, one hand red.)*
> **DR. LYLE:** On the one hand, welcome! On the other hand, don't touch anything. Dr. Edwina Lyle.
> **DR. LYLE:** I make remedies. Calming ones. And, on the other hand, wild ones. For sleepy Echoes.
> **DR. LYLE:** You'll know the old story. A gentle doctor, foggy city, gas lamps, a potion.
> **DR. LYLE:** He drank it, and his wild other self came out. Hairy. Grumbly. Stomping about at midnight.
> **DR. LYLE:** The lesson, folks say, is that everyone has two sides. On the one hand, true.
> **DR. LYLE:** On the other hand, *you* get to choose which one you feed. That's my version.
> *(If a Phialbrock is in the party:)*
> **DR. LYLE:** Ah. A Phialbrock! Look at that eye flicker. Calm, then wild. Calm, then wild. It hasn't chosen.
> **DR. LYLE:** I'll brew you both. I'm out of everything, naturally. On the one hand, a list. On the other hand, a longer list.
> **DR. LYLE:** Calm Draught: chamomile from Granny Suzu's garden, and lamplight dew from Lamplight Lane.
> **DR. LYLE:** Wild Draught: a spark from a gremlin, and rainwater from the Stormtower roof, in a storm.
> *(Fetch quest: chamomile from Granny Suzu, who makes you bow for it. Dew from Wick Penhallow's lamps: "**WICK:** Dew from the glass, at the lamp's last flicker. Take a drop. Be quicker." A gremlin spark from the Stormtower hangar: battle a wild Fizzgrem, or ask Hattie. Rainwater from the Stormtower roof in a thunderstorm.)*
> **DR. LYLE:** Splendid. On the one hand. Which do I brew first?
> **{PLAYER} chooses:**
> - "The Calm Draught." → *(A golden potion. It smells like tea and a warm blanket.)* **DR. LYLE:** "Calm first. Sensible. Like brushing your teeth before bed." (`HOL_CALM_FIRST`)
> - "The Wild Draught." → *(A fizzing red-green potion. It growls in the bottle.)* **DR. LYLE:** "Wild first! On the other hand, why not? Life's short. Bottles aren't." (`HOL_WILD_FIRST`)
> *(She brews the second one too.)*
> **Got a Calm Draught!**
> **Got a Wild Draught!**
> **DR. LYLE:** A Vialet grows into a Phialbrock at twenty. Then the choice is yours. And its.
> **DR. LYLE:** Use the Calm Draught any time, and it becomes a Serenbrock. A very good doctor. Better than me.
> **DR. LYLE:** Use the Wild Draught, but *only at midnight*, when the clocktower strikes twelve, and it becomes a Fogbrute.
> **DR. LYLE:** Big, shaggy, prowls the gaslights. Loves a cuddle, though. Nobody tells you that part.
> **BATTLE (optional):** Dr. Lyle (Vialet Lv 16, Phialbrock Lv 21)
> **DR. LYLE (if you win):** On the one hand, I lost. On the other hand, *excellent* data.

**Result:** sets `HOL_E13_DONE`. **Phialbrock → Serenbrock:** use a Calm Draught. **Phialbrock → Fogbrute:** use a Wild Draught at midnight (the hour from 12:00 to 12:59 AM counts). Both draughts are also sold at Bram's Ink Shop in Gravenhollow after this quest.

---

### HOL-E14: "The Ribbon and the Lullaby"
**Type:** Evolution (SPLIT: Tarakit line, rampaging vs tamed)
**Where:** Barrow's Rest, then Ember Crater   **Trigger:** sit at the campfire at night when Songkeeper Aurélie is singing (after `HOL_M04_DONE`)   **Needs:** `HOL_M04_DONE`
**Reward:** **Blue Silk Ribbon** (keepsake key item), the "Listen to the lullaby" option at the campfire, Gilded Ink x2. Sets `HOL_E14_DONE`, `HOL_DRAGON_SUNG` or `HOL_DRAGON_FOUGHT`

> *(The campfire. A young woman with a blue ribbon in her hair is singing softly. The fire seems to listen.)*
> **AURÉLIE:** *Hush*, little fire, the stars are out... Oh! Pardon. Aurélie Marchand. I keep songs.
> **AURÉLIE:** *Sleep* songs, mostly. There's an old tale from a river town in the south of France.
> **AURÉLIE:** A dragon with a turtle shell and six legs. It stomped the riverbank. Smoke, roaring, the lot.
> **AURÉLIE:** Knights came with swords. It knocked them in the river. Splash, splash, splash.
> **AURÉLIE:** Then a girl came, with only a song. She sang to it, and it lay down and listened.
> **AURÉLIE:** She tied her ribbon round its neck, and walked it into town like a big, gentle dog.
> **AURÉLIE:** *Now* there's a dragon in Ember Crater, stomping. A big one. And I've only got a song.
> **BARROW:** Take the Echoweaver, Aurélie. They're good with stompers. Pass the cocoa.
> *(Ember Crater. Glowing blue rocks. A huge spiked-shell dragon stomping, embers pouring from its roaring mouth. Photograph it 3 times: a wild Rampashell, Lv 30.)*
> **AURÉLIE:** There. Oh, it's so *loud*. It doesn't want to be loud. Listen to it.
> **{PLAYER} chooses:**
> - "Sing. I'll stand with you." → *(Aurélie sings. The player hums along. The Rampashell slows. It stops. It lies down in the warm ash and puts its chin on its front feet. Aurélie ties her blue ribbon around its neck.)* **AURÉLIE:** "*Sleep*, big one. *Sleep.* ...Oh. Oh, it worked. It really worked." (`HOL_DRAGON_SUNG`)
> - "Battle it. Calm it down the hard way." → **BATTLE:** the Rampashell (wild, Lv 30). *(After the battle, it sits down, huffing smoke. Aurélie sings it to sleep anyway, and ties on the ribbon.)* **AURÉLIE:** "The knights' way, then the girl's way. Ha! A new variant." (`HOL_DRAGON_FOUGHT`)
> **AURÉLIE:** Here. A ribbon of your own. And now listen, because this matters.
> **Got the Blue Silk Ribbon!**
> **AURÉLIE:** A Tarakit grows into a Shellsnap at twenty-two. Then...
> **AURÉLIE:** Level a Shellsnap up in Ember Crater at forty-four, and it becomes a Rampashell. Stomping, smoking.
> **AURÉLIE:** But if it loves you all the way, and hears my lullaby at this campfire, then levels up at forty-four...
> **AURÉLIE:** It becomes a Ribbonrask. Flowers on its shell. A ribbon like a banner. I'll sing every night.

**Result:** sets `HOL_E14_DONE`. The campfire gets "Listen to the lullaby" at night: the lead Echo gets the "Heard the lullaby" mark until its next level-up. **Shellsnap → Ribbonrask:** Lv 44+, max Bond, level up after hearing the lullaby at Barrow's Rest. **Shellsnap → Rampashell:** Lv 44+, level up in Ember Crater. *(If both could happen, the lullaby wins: a Ribbonrask that has heard it doesn't stomp.)*

---

### HOL-E15: "Seven Stories by the Fire"
**Type:** Evolution (MULTI-FORM: Kindlekin)
**Where:** Barrow's Rest, then Thirteen Pines, Gravenhollow and Coyle Goat Farm   **Trigger:** sit at the campfire at night three times (the third time, a little smoke-puff Echo is listening at the edge)   **Needs:** `HOL_SEAL_1`. The seventh story needs `HOL_M06_DONE`
**Reward:** gift **Kindlekin** (Lv 12), the **Storytellers' Circle** (three new tellers at the fire for good), 1,000 coins. Sets `HOL_E15_DONE`

> **BARROW:** Sit, sit. Pass the cocoa. ...Don't look now. There. At the edge of the light.
> *(A small fuzzy grey puff, like campfire smoke, with huge eyes and wiggly ears. It's listening.)*
> **BARROW:** Every night this week. I tell the Hollow Ape, it grows big feet. I tell the Loch Lady, it grows a neck.
> **BARROW:** Then the story ends and *poof*, it's a puff again. Like it's waiting for one that sticks.
> **BARROW:** Folks across the sea tell of the fair folk swapping a babe for one of their own. A changeling.
> **BARROW:** Mostly a sad tale. This one's not sad. It's just a listener. It wants to *be* a story.
> **BARROW:** Trouble is, I only know three. Hollow Ape, Loch Lady, the Moth on the Bridge.
> **BARROW:** There's more tellers out there. Bring 'em to my fire. The little one deserves a choice.

> *(Thirteen Pines. A woman in a quilted coat is telling a story to the Larkin kids. All thirteen of them.)*
> **JOLENE:** Thirteen... thirteen children, in a house in the pines. And the thirteenth was born with wings and hooves.
> **JOLENE:** It flew up the chimney, shrieking, and it's been flying the Barrens ever since. Hello, Echoweaver.
> **JOLENE:** Jolene Hatch. Barrow wants me at his fire? Ha! About time. He tells my story wrong.
> **MA LARKIN:** One, two... thirteen. Go, Jolene. We'll keep the cocoa warm.

> *(Gravenhollow. The Stormtower door. An old night-porter with a lantern, under the dripping arch.)*
> **VICTOR:** On a dark and stormy night. They all are, up here. Victor Strand. Night porter. Forty years.
> **VICTOR:** You want the stitched giant? A scientist sews a giant together and wakes it with lightning.
> **VICTOR:** And it isn't a monster. Just big, and new, and lonely. Wants a friend. Same as the doctor's Echoes.
> **VICTOR:** Barrow's fire, eh? I'll come. The doctor won't miss me. She's talking to her coils.

> *(Coyle Goat Farm. A farmhand on the fence with a cocoa.)*
> **TÍO NANDO:** The goat-sucker? Ha! From the island where my mother grew up. Spines down its back. Red eyes. Hops!
> **TÍO NANDO:** It sneaks into the farms at night and... *(slurrrrp, loudly, from his cocoa)* ...sips the goats' water.
> **TÍO NANDO:** Ezra says it's not a problem, exactly. I say it's the best story I know. I'll come.
> **EZRA:** Not a problem. Exactly.

> *(Barrow's Rest. The fire is bigger. Four tellers sit around it.)*
> **BARROW:** Well now. A proper circle. First time in forty years. Little one? Come here.
> *(The smoke-puff creeps into the light. It sits by the player's feet.)*
> **BARROW:** It's picked its listener. That's you. Look after it.
> **Got a Kindlekin!** *(Lv 12.)*
> **BARROW:** Now. Each of us tells one story. It'll pick one, and become it. For good, mind.
> **BARROW:** Choose for it, or let it hear them all first. One story, one shape. That's the rule of the fire.
> **{PLAYER} chooses a story (any night, at the campfire, with the Kindlekin in the party):**
> - **The big-footed ape (Barrow)** → *(Its feet grow huge and furry. Glowing footprints in the pine needles.)* → **Hushfoot**
> - **The loch monster (Barrow)** → *(A long, curving neck. Flippers. A little hump of fog.)* → **Mistneck**
> - **The red-eyed bridge omen (Barrow)** → *(Dusty moth wings. Two glowing red eyes. It flutters at the lantern.)* → **Lampwing**
> - **The Pine Barrens devil (Jolene)** → *(Little hooves. Bat wings. A forked tail. Embers in its breath.)* → **Emberhoof**
> - **The lightning-stitched giant (Victor)** → *(Glowing stitches. Two crackling bolts on its neck. It looks very pleased.)* → **Sparkstitch**
> - **The spiny goat-sucker (Tío Nando)** → *(A row of glowing quills. It hops, like a kangaroo.)* → **Quillhop**
> - **The story of the Mystery Taleshard (Barrow, after `HOL_M06_DONE`)** → *(Dark blue fog swirls through it. A tiny lantern glows in its chest. For a second it's every shape at once.)* → **Foglore**
> - "Not tonight." → **BARROW:** "Wise. A good listener waits for the right story."
> **BARROW (after any change):** There. A story with legs. Or wings. Or a lantern. Pass the cocoa.
> **BARROW (if `HOL_M06_DONE` is not set):** There's one more story. The oldest. But I can't tell it till the Mystery's safe in its lantern again.

**Result:** sets `HOL_E15_DONE`. The Storytellers' Circle is open every night: Jolene, Victor and Tío Nando sit at the fire and tell their stories on request. Kindlekin changes only once, the moment it hears a story at the fire (any level). More Kindlekin appear, rarely, at the edge of the firelight at night after this quest, so every form can be collected. *(While HOL-S32 is active, the fire's stories are "official" and Kindlekin won't change. Finish HOL-S33 to fix the fire.)*

---

### 13.9 New NPC lines and route trainers

All trainer levels are T1 (add +12 / +24 / +34 by tier and use the next stage where the level allows it).

### HOL-N: Pinecrook (new lines)
> **RHODA (Trail & Togs):** Dress for the story you want. Show me what you've got on.
> **RHODA (wearing the Ranger Hat):** Hollis gave you her spare? She's never given *me* anything. Not even a nod.
> **RHODA (wearing the Mud Boots):** Bog boots in my shop. On my clean floor. ...They're very good boots.
> **RHODA (wearing the Monster-Hunter Coat):** Huxley's coat? It's twelve pockets of nonsense. You wear it well.
> **RHODA (wearing nothing from the Wardrobe):** Sweetheart. The woods are watching. Put on a hat.
> **MORVEN (Almanac Office):** *(checks the dial)* Waxing tonight. Like my hopes. Come back for the full one.
> **MORVEN (on a full moon):** Full! Full, full, full! The wolves are going to be *unbearable*.
> **MORVEN (on a new moon):** No moon tonight. My favorite. Don't tell the moon.
> **INNKEEPER BEA (after HOL-S10):** The Moon Room's made up, sweetie. Three hundred coins. Pick your moon.
> **LENNY OKAFOR (Lamplight Lane, night):** Camera seven caught walking pants again. Tall ones this time. Got it on tape!
> **DASH HUXLEY (Sighting Diner, after the arc):** Folks, the ratings are in! Priya watched. That's one viewer!
> **PRIYA (after the arc):** He's happy. Don't tell him the light's still not on.
> **AGENT VERITY (back booth, if `HOL_VERITY_TOLD`):** Two hundred and five versions of the loch story. Mine's the one that sings.
> **AGENT VERITY (back booth, if `HOL_VERITY_CHORUS`):** I've stopped counting versions. I just write them all down. With citations. Mostly.
> **BRACKEN (back booth, any time after HOL-S14 part 3):** Ah, it's you! My favorite variant. Sit. Argue with the pie.
> **KID SKIP (after HOL-S10):** I'm a moon knight. The moon is my shield. Morven took my shield back. I'm a moon guy now.
> **BATTLE:** Cryptid Hunter Dash, rematch (Hollerpaw Lv 22, Spikegrin Lv 22, Coilhump Lv 22) *(after the arc, once a day)*
> **DASH (defeat):** Cut! No, keep rolling! Folks, that was a *loss*! Very dramatic!

### HOL-N: Whispering Pines (Birch Hollow, Old Lumber Camp, the Hemlock Grove, the thicket, the ridge)
> **BABUSHKA ZOYA (any visit):** Answer me three things. One: are you hungry? Two: are you skinny? Three: soup.
> **BABUSHKA ZOYA (tip):** My mortar flies on the darkest night. No moon. You'll hear it first. Whoosh. Then crows.
> **BABUSHKA ZOYA:** Your little stone bowl, the Broomgrind. Level it up in these woods, on a moonless night. Whoosh!
> **FOREMAN GUS (after HOL-S25):** You see that hidebehind today? No? Course not. It's behind you. Biggest you ever saw.
> **ELLERY MOSS (Hemlock Grove, whispering):** There's one that cries when it's seen. It's not sad. It's just shy. ...Sorry for whispering.
> **ELLERY MOSS:** Soblings grow in the rain. And if one feels loved enough, it stops hiding. I'm working on that too.
> **BARNABY FITCH (thicket, at dusk):** Hark! The burbling one! It whiffles through the tulgiest wood at dusk!
> **BARNABY FITCH:** A Burblet that levels up here at dusk turns frumptious. Fully frumptious! I made that word up.
> **GRANNY MAE PRUITT (ridge porch):** *plink.* Back home in the hollers, we heard the wampus cat a-yowlin' on the ridge.
> **GRANNY MAE:** *plink.* Yellow eyes in the dark. A Hollerpaw grows into a ridge-prowler here at forty, at night.
> **COWBOY DUSTY (passing through, at dusk):** Out west they tell of a jackrabbit with antlers. Saw one at sundown, right here.
> **COWBOY DUSTY:** Level that little Antlerhop up in these pines at dusk. It'll be a real jackalope. Yee-haw, quietly.
> **BATTLE:** Crow-Counter Milo (Pestlet Lv 13, Wampkit Lv 13)
> **MILO (defeat):** Forty-one crows. Forty-two. You. I'm counting you as a crow.
> **BATTLE:** Lumberjack Ole (Hodlet Lv 12, Lurktrunk Lv 20)
> **OLE (defeat):** Where'd my Lurktrunk go? It's behind me, isn't it. It's always behind me.
> **BATTLE:** Poet Barnaby (Burblet Lv 15, Antlerhop Lv 13)
> **BARNABY (defeat):** Beamish! I mean, I lost. Beamishly.
> **BATTLE:** Ridge-Teller Granny Mae (Wampkit Lv 14, Hollerpaw Lv 20)
> **GRANNY MAE (defeat):** *plink plink.* That's the sound of you winnin', child.

### HOL-N: Gloomwater Bog and Loupe Landing
> **CAPTAIN DUKE (after HOL-S11, quiet boat):** Rowing tours now! Sixty-two footprints! And I SAW him! Three toes, red eyes, in the rain!
> **CAPTAIN DUKE (tip):** Scapelings grow in the rain at twenty-two. The big Lizard Man? Forty-four. Then they're all muscle.
> **ABUELA ROSA (pond gate):** The ducklings follow you now, mijo. Ha! You're their mamá.
> **ABUELA ROSA (tip):** Little willow spirits come out near water at night. Be gentle. They're looking for something.
> **TANTE CELESTINE (porch):** Silver, cher? Moonsilver? Spoons? I have everything but patience.
> **REMY (dock):** Boudreaux says hi. Hi! He says it twice. Twice.
> **BOG FISHER NELL (after HOL-S11):** Frogs singing, bog wet, boots wet. Perfect.
> **BOG FISHER NELL (tip):** Bogglims come out in fog. Don't follow 'em off the path. They grow in fog at eighteen, and at night here at thirty-four.
> **SWAMP KID TOBY:** I saw a big hairy thing with its hands over its ears. I think Pie Night is too loud. I like Pie Night.
> **MARGE (Pie Night, if `HOL_FEN_INVITED`):** Window booth's reserved, hon. For our regular. Big eyes, long arms. Tips well. In reeds.
> **BATTLE:** Fiddler Josette (Lupling Lv 14, Scapeling Lv 14, Wandtad Lv 13)
> **JOSETTE (defeat):** You beat me fair, cher. I'll play you a sad song. Then a happy one. Then a fast one.

### HOL-N: Morrowby, the Lantern Market, Sealsong Sea Caves and Floe Point
> **GIZZARD (after HOL-S13):** Three humps. On my wall. Next to Grandpa. Worms on the right. Don't mix 'em up.
> **CAPTAIN ASTRID (tour boat):** Little squids in the caves grow at twenty-two. Take 'em down to Old Morrow and they go dark and deep.
> **CAPTAIN ASTRID:** And that's a five-tentacle fog, so watch for the bald one. Night, out on the loch. Big round head.
> **CAPTAIN ASTRID (tip):** Mistbalds grow at thirty on Loch Morrow at night. Seadomes at fifty-five. They blot out the moon. Politely.
> **MORAG (net hut):** *(sings)* ...the tide goes out. Fiona says hello. So does Big Fiona.
> **ICE FISHER ANNIKA (Floe Point):** Floes from the far south drift in here. And something pale under them. Smooth face. Waves at me.
> **ICE FISHER ANNIKA:** Floelings grow in snow at twenty-six. Palefloes grow at night at forty-eight. Wave back, it's polite.
> **AUNTIE MAY (Lantern Market):** Good luck! Double good luck! Banners, dumplings, firecrackers! New moon only!
> **KENNY LAU (Lantern Market):** Three, two, one! *(nothing happens)* I'm practicing the countdown. Without the fire part.
> **FERGUS (lighthouse, if a Hearthseal is in the party):** Aye. A seal with a lantern. *(sniff)* It's just the fog. Aye.
> **BATTLE:** Seal-Watcher Isla (Pelkit Lv 14, Krakit Lv 15)
> **ISLA (defeat):** The seals are clapping. They clap for everyone, though. Don't get a big head.
> **BATTLE:** Ice Fisher Annika (Floeling Lv 16, Gnawfawn Lv 16)
> **ANNIKA (defeat):** Brr. Good battle. I'm going back to my hole in the ice.

### HOL-N: Mizuhashi
> **GRANNY SUZU (garden):** Bow. ...Good. Cucumber? Three hundred coins. Manners are free.
> **OYAKATA GEN (ring):** *(clap)* Bow Count is on your Echo's page. *(clap)* Thirty. Not twenty-nine. Thirty.
> **HACHI (kettle shop):** Pon! Pon! That kettle is a kettle. That one is... *(it sneezes)* ...not.
> **LANTERN KID YUKI:** Grandpa says the round snake rolls down the mountain chirping. I tried. I just rolled.
> **LANTERN KID YUKI (tip):** Tsuchibuns roll down the Frostpeak trail! Lise teaches Roll Out. Then *wheee*.
> **RIVER FERRYMAN OSAMU:** Long ago, a round black head rose from the sea and asked my great-grandfather for a bucket.
> **RIVER FERRYMAN OSAMU:** He gave it one with no bottom. Old trick. It couldn't fill his boat. Clever man. Rude, but clever.
> **ANGLER MARGOT (Gloaming river, at night):** In my old river town, they told of a shaggy little dragon. Quills like a hedgehog. Hates being chased.
> **ANGLER MARGOT (tip):** Velulets grow at twenty. A Quillfur at forty, near water at night, becomes a big steaming river dragon. Don't chase it.
> **BATTLE:** Lantern Kid Yuki (Leafpup Lv 12, Dishlet Lv 12)
> **YUKI (defeat):** Okay. I bow. *(bows)* Your Echo bowed back! Ha!
> **BATTLE:** River Sumo Taro (Sumoshell Lv 19, Tsuchibun Lv 14)
> **TARO (defeat):** *(clap)* Gen will say I need more bowing. He always says that.

### HOL-N: The Silver Bridge and Under the Bridge
> **MABEL (after HOL-S23):** He sits by my booth now, mark my words. In his scarf. I read him knitting patterns. He loves cables.
> **SVEN (under the bridge):** Ja, ja. Free crossing for you. Forever. My troll said. Very rare.
> **SVEN (tip):** Mossnoses grow under here at twenty-four. Not on top. Under. Trolls are particular.
> **PETRA GALE (castle roof, by day):** *tok tok.* Solid. Gutterwings grow on this roof at night. Spoutlings grow in the rain.

### HOL-N: Gravenhollow (Keening Moor, Gaslight Alley, the Stormtower hangar)
> **NUALA (moor gate):** *(hums)* She's quiet tonight. Happy, maybe. Or just resting her voice.
> **DR. LYLE (apothecary):** On the one hand, Calm Draught. On the other hand, Wild Draught. On the third hand, I only have two hands.
> **ARCHIVIST NOVÁK (Old Gate):** Words are heavy. Carry them carefully. Your word, by the way, was a good one.
> **ARCHIVIST NOVÁK (tip):** Claylets grow at eighteen. A Runebrow becomes a Clayward at forty-two. A Clayward at fifty-eight, if it loves you all the way, becomes a wall.
> **HATTIE FLYNN (hangar):** Chocks away! Well. Chocks stay. She's resting. So am I.
> **VICTOR STRAND (Stormtower door, before HOL-E15):** On a dark and stormy night. They all are. Want a story? I'm saving it for a fire.
> **WEATHER WATCHER IGNATIUS (new tip):** The storm-eaglets on the tower roof? Level a Stormbeak up in a thunderstorm here. Thunder in feathers!
> **APPRENTICE NED (Gaslight Alley):** The fog in this alley never lifts. I think it likes it here. So do the badgers.
> **BATTLE:** Falconer Rook (Wyvlet Lv 16, Rumblet Lv 16, Spoutling Lv 15)
> **ROOK (defeat):** My birds say you fly true. One of them's a dragon. It says so too.
> **BATTLE:** Moor Walker Bridget (Wailette Lv 15, Claylet Lv 15)
> **BRIDGET (defeat):** That's the moor spirit crying. Or me. I'm not sure. It's very windy.
> **BATTLE:** Apprentice Ned (Vialet Lv 15, Strollet Lv 14)
> **NED (defeat):** On the one hand, I lost. On the other hand— no. I just lost.

### HOL-N: The Pine Barrens, Redrock Mesa and Billabong Flats
> **CLEM OAKES (mine mouth):** Well, slap my pan! You again! One nugget a day. Bird's rules.
> **DR. MOKOENA (cavern):** The snake is asleep. Snoring at sixty-two decibels. A lovely, restful number.
> **BATAAR (dunes):** Sand is patient. Be sand. ...Also, step back. That sand is moving.
> **BATAAR (tip):** Far away, in a great desert, they tell of a red worm that sparks. Ours grow at twenty-two. In the crater, at forty-four, they grow huge.
> **DOROTHEA BRANDT (barns):** Barn Red. Brave Blue. Honest White. Snallets grow at twenty. Hexbeaks grow here at forty.
> **JOLENE HATCH (Thirteen Pines, before HOL-E15):** Thirteen... no, I'll save it for a fire. Barrow's fire. If he ever asks.
> **TARAKIT WATCHER LOUIS (Ember Crater rim):** Little six-legged dragons sun themselves on the rim. Don't step on one. They snap.
> **RANGER KIRRA (Billabong camp):** Helmet on. Fair go. Look up.
> **OLD MACK (campfire):** True story. Mostly. *(if `HOL_DROPBEAR_REAL`:)* And the kid proved it! *(if `HOL_DROPBEAR_JOKE`:)* And the kid still believes it's a joke. Ha!
> **BATTLE:** Sand-Sled Kid Tuya (Grubzap Lv 16, Antlerhop Lv 14)
> **TUYA (defeat):** Sledding is easier than battling. Sand doesn't fight back.
> **BATTLE:** Dune Guide Bataar (Grubzap Lv 17, Dunesquirm Lv 22)
> **BATAAR (defeat):** You were patient. Like sand. I was not. Like wind.
> **BATTLE:** Bushwalker Kel (Dropkoa Lv 15, Billabub Lv 15)
> **KEL (defeat):** Should've worn the helmet. Both of us.

### HOL-N: The Steamwood
> **ESPERANCE (ferry):** *(tap)* The river is open today. Tomorrow? Ask the Damneck.
> **LUIZA FERREIRA:** Look at this orchid! Beautiful! Look at this mud! Beautiful! Look at your boots! ...Muddy. Beautiful!
> **RANGER REYES:** Shh. Listen. ...Rain at two o'clock. Every day. You can set your watch by it.
> **ORCHID HUNTER INÊS:** There's a sloth up there with one eye and a mouth on its tummy. It smiled at me. With the tummy.
> **BATTLE:** Orchid Hunter Inês (Mossloth Lv 16, Velulet Lv 15)
> **INÊS (defeat):** I'll go back to hunting orchids. They don't use moves.

### HOL-N: Barrow's Rest, the Crooked Pass and Frostpeak
> **BARROW (any night, after HOL-E15):** Pass the cocoa. Want a story? *(Choose any of the seven, or the lullaby, or "Share a meal.")*
> **JOLENE (at the fire):** Thirteen... thirteen marshmallows. That's how many I've had. Don't tell Barrow.
> **VICTOR (at the fire):** On a dark and stormy night... Oh, it's clear tonight. On a dark and *starry* night.
> **TÍO NANDO (at the fire):** *(slurrrrp)* Sorry. Scary part. I always slurp at the scary part.
> **AURÉLIE (at the fire):** *Hush*, little fire... Oh, hello. Do you want the lullaby? Your Echo looks sleepy.
> **AUNT LOU (cabin):** Snowshoes fit? Good. Snap me something with teeth. You did! Snap me another.
> **LISE (Crooked Pass):** Hoo-ee! The Tiltkids are going round the meadow again. Same way. Always the same way.
> **COWHERD VRENI:** My cows walk round the mountain one way, like the goats. I think the goats taught them.
> **BATTLE:** Cowherd Vreni (Tiltkid Lv 17, Tsuchibun Lv 16)
> **VRENI (defeat):** Even my cows are disappointed. Moo.

---

### 13.10 New Pageturner contacts

**Morven Quayle** (added after HOL-S10)
> **Call 1 (the night before a full moon):** Morven! Full moon tomorrow! Wolves, raccoons, seals. Get your Echoes ready. I'm waxing!
> **Call 2 (the night before a new moon):** New moon tomorrow. No moon at all. The Lantern Market opens. Bring coins. And a coat.
> **Call 3 (random):** Did you know the moon's moving away from us? Very slowly. Don't worry. I've asked it to stay.

**Dash Huxley and Priya** (added after HOL-S29)
> **Call 1:** Dash Huxley here! *Huxley Hunts!* We're tracking a hidebehind! It's behind us! Priya, is it behind us?
> **Call 1 (Priya, quietly):** It's not. It's behind the camera. Hi, {PLAYER}.
> **Call 2:** Folks! I mean, {PLAYER}! I just saw the drop bear! It dropped! On Priya! She said "wow"!
> **Call 3 (after the arc):** Verity fact-checked our show. She says it's "mostly true, with citations." Best review we ever got!

**Professor Bracken** (added after HOL-S14 part 1)
> **Call 1:** Bracken here! A new variant! In Mizuhashi, the imp bows first. In Morrowby, someone told me the *player* bows first. Delicious!
> **Call 2:** I've filled my sixth notebook. I may need a seventh. I may need a wheelbarrow.
> **Call 3 (after `VERITY_REFORMED`):** Verity found a citation for the drop bear. It's Old Mack. She's footnoted Old Mack. He's thrilled.

> Every call counts toward Dialhoot's 10 calls (see `08_MIDNIGHT_MARQUEE.md`).

---

### 13.11 Wearable gear: the Wardrobe (new system)

The player can now dress their character. Rhoda Birch introduces it in HOL-S09.

**How it works**
- The **Wardrobe** is a page in the Lorebook. It has six slots: **Head, Top, Bottom, Shoes, Accessory, Back**.
- One item per slot. Swap any time outside battle. The player's sprite and battle portrait show what they're wearing.
- Each piece has one small power-up. Power-ups from different slots stack. A power-up marked "in Hollowmere" only works in this Realm; the rest work everywhere.
- Gear is never needed to finish the story. It makes things a little easier, faster or more fun.
- Gear can't be sold or lost. If a piece is a quest reward, the giver keeps a spare for anyone who misses it.
- Old cosmetics count too: the Masquerade Mask (HOL-S07) is a Head item and the Honorary Deputy Badge (HOL-E02) is an Accessory, with no power-up. They're just for looking good.

> **RHODA:** One thing per slot, sweetheart. Hat, top, bottoms, shoes, something shiny, something on your back.
> **RHODA:** Mix and match. Nobody looks good in six hats. I've seen it tried.

| Gear | Slot | Power-up | Where / how to get it |
|---|---|---|---|
| **Trail Cargo Pants** | Bottom | Run 20% faster on every Hollowmere route and in towns | Rhoda Birch, Trail & Togs, Pinecrook: **HOL-S09** |
| **Moon Pendant** | Accessory | Shows tonight's moon on screen. On full-moon and new-moon nights, Dread-type wild Echoes appear more often | Morven Quayle, Almanac Office: **HOL-S10** |
| **Mud Boots** | Shoes | Walk full speed through bog mud and sticky reeds; Evidence shadows in Gloomwater Bog spook less | Bog Fisher Nell, Gloomwater Bog: **HOL-S11** |
| **Snowshoes** | Shoes | Walk full speed in deep snow; +10% EXP for Frost-type Echoes | Aunt Lou, Barrow's Rest: **HOL-S12** |
| **Fisher's Cable-Knit** | Top | Fish bite twice as fast; rare fished Echoes more likely | Gizzard, Ink & Bait: **HOL-S13** |
| **Storyteller's Cloak** | Back | +10% EXP for Dread-type Echoes | Professor Bracken: **HOL-S14** part 3 (all 50 new families recorded) |
| **Miner's Headlamp** | Head | Lights a small circle in dark caves (not a full Light); hidden items glint from far away; Metal-type wild Echoes appear more in Redrock Mesa | Clem Oakes, the Glint Mine: **HOL-S17** |
| **Lantern Pack** | Back | Field ability **Lantern Glow**: counts as Light in dark places (like the Night Lantern); Blaze-type wild Echoes appear more at night | Kenny Lau, the Lantern Market: **HOL-S20** |
| **Night-Vision Goggles** | Head | See hidden Echoes in fog: shadows in fog show as outlines; Evidence photos focus one step faster at night | Hattie Flynn, the Stormtower hangar: **HOL-S21** |
| **Hex Star Badge** | Accessory | Field ability: switch on to meet half as many wild Echoes (switch off any time) | Dorothea Brandt, Thirteen Pines: **HOL-S22** |
| **Fog-Knit Scarf** | Accessory | Spirit-type wild Echoes appear more often in fog | Mabel Thistlewood, the Silver Bridge: **HOL-S23** |
| **Ranger Hat** | Head | +10% Ink success (wider Rune Ring zone) in Hollowmere | Ranger Hollis, Old Lumber Camp: **HOL-S25** |
| **Hip Waders** | Bottom | Field ability: wade across shallow fords (marked on the map; never needed for the story) and fish from them | Ranger Kirra, Billabong Flats: **HOL-S26** |
| **Straw Rain Hat** | Head | Evidence shadows don't flee in the rain; Tide-type wild Echoes appear more in rain | Granny Suzu, Mizuhashi: **HOL-E05** |
| **Monster-Hunter Coat** | Top | **Hunter's Instinct:** the first photo of a species you've never photographed counts as two (in Hollowmere) | Dash Huxley, Barrow's Rest: **HOL-S33** (end of the expansion arc) |
| **Tinfoil Hat** | Head | +10% EXP for Mind-type Echoes. Also blocks mind rays. Probably. | Stargazer Lorna, Ember Crater: **HOL-D4** (end of The Visitor, Site Zero) |
| **Hunter's Trophy Cord** | Accessory | +10% EXP for Shadow-type Echoes | The Hunter, Site Zero Containment: **HOL-D4** |

**17 pieces:** 5 Head, 2 Top, 2 Bottom, 2 Shoes, 4 Accessory, 2 Back. (The last two come from Site Zero, added 2026-12-01.)

> **Note for other Realms:** the Wardrobe is shared. Other Realm files can add their own gear to the same six slots. "In Hollowmere" power-ups should become "in [Realm]" for theirs.

---

### 13.12 New items: where every evolution item and method comes from

| Item / method | What it does | Where to get it |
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
| **Hollowmere Almanac** | Key item: moon phase, next full and new moon, tomorrow's weather | Morven Quayle, **HOL-S10** |
| **Moon Room** | Sleep until the next full or new moon (300 coins) | Snug Bear Inn, after **HOL-S10** |
| **Frog Whistle** | Key item: 1 hour of rain, once a day (Bog, Pines, Gravenhollow) | Bog Fisher Nell, **HOL-S11** |
| **Alpenhorn** | Key item: 1 hour of blizzard on Frostpeak, once a day | Lise Abegg, **HOL-S12** |
| **Roll Out** (move) | Tsuchibun → Rollsnake: use Roll Out down the marked Frostpeak trail | Lise Abegg, **HOL-S12**; backup at the Bindery |
| **Old Rod** | Key item: fishing | Gizzard, **HOL-S13** |
| **Folklore Field Journal** | Key item: legend pages for the 50 new families | Professor Bracken, **HOL-S14** |
| **Tripod** | Key item: the first photo of a night shadow is always in focus | Lenny Okafor, **HOL-S24** |
| **Back Snap** | Lens skill: photograph Lurktrunk over your shoulder | Foreman Gus, **HOL-S25** |
| **Surf** (move) and **Surf Tally** | Damneck → Basinsaur at Lv 46 after 50 uses of Surf | Esperance, the Steamwood, **HOL-S28**; backup at the Bindery |
| **"Warning Cry"** (move manual) | Spirit move: raises the whole team's Speed | Nuala O'Dea, **HOL-E10** |
| **Blue Silk Ribbon** | Keepsake (no effect). Proof you heard the lullaby | Aurélie, **HOL-E14** |
| **Verity's old school notebook** | Key item. Story only | **HOL-S31** |
| Dumplings, firecrackers, Rosa's tamales | Heal 40 HP / battle item: scare off a wild Echo or wake a sleeper / heal 60 HP | Lantern Market (**HOL-S20**), Abuela Rosa (**HOL-E08**) |
| Gift Echoes | Crumbkin (Lv 10), Kindlekin (Lv 12), Cadepup (Lv 15, only if you have none) | **HOL-E12**, **HOL-E15**, **HOL-E11** |

---

### 13.13 Evolution checklist: the 50 new families

Plain "Level N" steps are left out unless they need a time, place or weather. Split second stages with only "Level up" in `ROSTER.md` use the level shown here (rule in 13.1).

| Echo | Requirement | Where / how in this file |
|---|---|---|
| Hungerhorn → Famishade | Lv 32 in a blizzard on Frostpeak | Alpenhorn, **HOL-S12**; **HOL-E04** |
| Hungerhorn → Hearthstag | Lv 32 at max Bond after "Share a meal" at Barrow's Rest | **HOL-E04** |
| Hearthstag → Kindlehorn | Lv 51 | Normal level-up (split rule) |
| Sumoshell → Brookbeak | Level up at Gloomwater Bog holding a Fresh Cucumber | **HOL-E05** |
| Brookbeak → Torrentkap | Lv 49 after using Bow 30 times | Bow tutor and Bow Count, **HOL-E05** |
| Fibnuki → Drumbelly | Shifting Leaf | **HOL-S15** |
| Drumbelly → Grandnuki | Lv 48 under a full moon | Almanac, **HOL-S10**; Hachi's tip, **HOL-S15** |
| Reedbellow → Boomwallow | Level up in Gloomwater Bog at night | Kirra's tip, **HOL-S26** |
| Damneck → Basinsaur | Lv 49 after using Surf 50 times | Surf tutor and Surf Tally, **HOL-S28** |
| Skinseal → Tidemantle | Lv 35 on the Morrowby shore under a full moon | **HOL-E06**; Almanac, **HOL-S10** |
| Skinseal → Hearthseal | Sealskin Coat at the Morrowby Lighthouse | **HOL-E06** |
| Hearthseal → Harborkeep | Lv 52 | Normal level-up (split rule) |
| Wailette → Keenwisp | Lv 25 at night | Nuala, **HOL-E10** |
| Keenwisp → Dirgeveil | Lv 44 in Gravenhollow at night (Keening Moor counts) | **HOL-E10** |
| Keenwisp → Wardkeen | Lv 44 at max Bond (checked first) | **HOL-E10**; Bond check PRO-E03 |
| Kilnguard → Runebrow | Word Scroll | **HOL-S16** |
| Clayward → Templem | Lv 63 at max Bond | Novák, **HOL-S16** and HOL-N |
| Heraldrake → Bannerwyrm | Lv 55 at Castle Nocturne | Petra's tip, **HOL-S19** |
| Kelpfoal → Lochmare | Lv 20 in fog | Fog Horn, **HOL-S04**; **HOL-E07** |
| Lochmare → Mistcharger | Lv 38 at Loch Morrow at night | **HOL-E07** |
| Lochmare → Bridlemere | Silver Bridle | **HOL-E07** |
| Bridlemere → Brookcourser | Lv 51 | Normal level-up (split rule) |
| Antlerhop → Jackhorn | Level up at dusk in Whispering Pines | Cowboy Dusty (HOL-N, 13.9) |
| Stormbeak → Skyclap | Level up in a thunderstorm in Gravenhollow | Ignatius (13.9); Galvani's barometer (HOL-C4) |
| Coilhump → Lakewinder | Lv 52 in the fog called by the Fog Horn | **HOL-S04**; Gizzard's tip, **HOL-S13** |
| Strollet → Nightstrider | Lv 32 at night on Lamplight Lane | **HOL-S24** |
| Tearlet → Rivermourn | Lv 21 near water at night | **HOL-E08** |
| Rivermourn → Wailwillow | Lv 38 at night in the rain | Frog Whistle, **HOL-S11**; **HOL-E08** |
| Rivermourn → Dawnveil | Found Locket after the lost ducklings are home | **HOL-E08** |
| Lupling → Moonruff | Lv 16 at night | **HOL-E09** |
| Moonruff → Garoulf | Lv 32 under a full moon | **HOL-E09**; Almanac, **HOL-S10** |
| Moonruff → Hearthwolf | Lv 32 under a new moon holding a Moonsilver Collar | **HOL-E09** |
| Hearthwolf → Lanternwolf | Lv 48 | Normal level-up (split rule) |
| Bogglim → Marshflick | Lv 20 in fog | Nell's tip (13.9) |
| Marshflick → Lurelight | Lv 37 in Gloomwater Bog at night | Nell's tip (13.9) |
| Cadepup → Paleguard | Lv 32 during the day | **HOL-E11** |
| Cadepup → Duskcadejo | Lv 32 at night | **HOL-E11** |
| Duskcadejo → Gloamhound | Lv 55 | Normal level-up (split rule) |
| Hoodhiss → Spadecowl | Level up in Ember Crater at night | Oswald's tip, **HOL-S24** |
| Dunesquirm → Gobicoil | Lv 50 in Ember Crater | Bataar's tip (13.9) |
| Shipgrip → Deepcoil | Level up in Old Morrow | Astrid's tip (13.9) |
| Spikegrin → Timberhorn | Lv 38 in Whispering Pines | Gus's tip, **HOL-S25** |
| Hexbeak → Gasterwing | Lv 42 at Thirteen Pines | **HOL-S22** |
| Hollerpaw → Ridgeprowl | Lv 34 at night in Whispering Pines | Granny Mae (13.9) |
| Scapeling → Mirescale | Lv 25 in the rain | Frog Whistle, **HOL-S11**; Captain Duke (13.9) |
| Sparkcroak → Riverwand | Level up in a thunderstorm while Surfing | Nell's tip, **HOL-S11**; storms at Loch Morrow's north end (13.4) |
| Gemcoil → Cavetusk | Cave Diamond | **HOL-S18** |
| Tsuchibun → Rollsnake | Roll Out down the Frostpeak trail | **HOL-S12** |
| Bellymaw → Jungloth | Lv 42 in the rain | The Steamwood's afternoon rain; Luiza, **HOL-S28** |
| Glintchick → Silverlure | Level up in Ember Crater after eating a Silver Nugget | **HOL-S17** |
| Quillfur → Shagdrake | Lv 34 near water at night | Angler Margot (13.9) |
| Shellsnap → Rampashell | Lv 46 in Ember Crater | **HOL-E14** |
| Shellsnap → Ribbonrask | Lv 46 at max Bond after the lullaby at Barrow's Rest | **HOL-E14** |
| Ribbonrask → Songshell | Lv 63 | Normal level-up (split rule) |
| Gazecoil → Petrifowl | Level up holding a Hand Mirror | **HOL-S19** |
| Spoutling → Gutterwing | Lv 21 in the rain | Petra's tip, **HOL-S19**; Frog Whistle, **HOL-S11** |
| Gutterwing → Cornicegard | Level up at Castle Nocturne at night | Petra's tip, **HOL-S19** |
| Mossnose → Tollhulk | Lv 20 under the Silver Bridge | **HOL-S23** |
| Tollhulk → Dawnrock | Lv 44 at dawn | **HOL-S23** |
| Crumbkin → Tidybrow | Max Bond, then a Bowl of Cream at the Snug Bear Inn | **HOL-E12** |
| Crumbkin → Bogglart | Lv 22 with low Bond (it was teased) | **HOL-E12** (Pip) |
| Bogglart → Rattleshade | Lv 36 | Normal level-up (split rule) |
| Broomgrind → Yagavault | Level up in Whispering Pines on a moonless (new-moon) night | Babushka Zoya (13.9); Almanac, **HOL-S10** |
| Phialbrock → Serenbrock | Calm Draught | **HOL-E13** |
| Phialbrock → Fogbrute | Wild Draught at midnight | **HOL-E13** |
| Fogbrute → Gaslurk | Lv 40 | Normal level-up (split rule) |
| Moorgrumble → Fenhulk | Lv 43 in Gloomwater Bog at night | Marge's tip, **HOL-S27** |
| Burblet → Whifflewyrm | Level up in Whispering Pines at dusk | Barnaby (13.9) |
| Tiltkid → Lopsidram | Lv 27 on Frostpeak (the Crooked Pass counts) | **HOL-S12** |
| Sobling → Weepwart | Lv 19 in the rain | Ellery (13.9); Frog Whistle, **HOL-S11** |
| Weepwart → Puddlemourn | Max Bond (it stops hiding) | Ellery (13.9); Bond check PRO-E03 |
| Gumdropper → Canopounce | Lv 48 in Whispering Pines | Kirra's tip, **HOL-S26** |
| Fizzgrem → Wrenchgrem | Lv 27 at the Castle Lab | **HOL-S21** |
| Floeling → Palefloe | Lv 22 in snow | Annika (13.9); Floe Point |
| Palefloe → Rimewalker | Lv 42 at night | Annika (13.9) |
| Bannerhorn → Crackleox | Lv 40 holding a Red Banner during a new moon | **HOL-S20**; Almanac, **HOL-S10** |
| Mistbald → Loomhead | Lv 32 at Loch Morrow at night | Astrid (13.9) |
| Kindlekin → Hushfoot / Mistneck / Lampwing / Emberhoof / Sparkstitch / Quillhop / Foglore | Hear that story at the Barrow's Rest campfire (Foglore: the Mystery Taleshard story, after HOL-M06) | **HOL-E15** |
| Doverling, Lurktrunk | Single stage | Doverling: **HOL-S24**. Lurktrunk: Back Snap, **HOL-S25** |

---

### 13.14 New rules and notes for other files

| Thing | Type | Notes |
|---|---|---|
| **The Wardrobe** (6 gear slots) | New system | Shared by all Realms. 15 Hollowmere pieces (13.11) |
| **Fishing** (Old Rod) | New system | Hollowmere first. One free photo for reeling in (Evidence). Other Realms can reuse the rod |
| **Rain, snow, blizzard** in Hollowmere | Weather | Added to fog and thunderstorms. The Noticeboard (PRO-E04) should list them for Hollowmere |
| **Moon Room** (sleep to a moon phase) | Inn service | Snug Bear Inn. Time passes normally for every timer (Marquee day counts included) |
| **"Moonless night" = new moon** | Rule | Applies to every file. Fog does not hide the moon for evolutions |
| **Counters** (Bow Count, Surf Tally, Roll Out trail) | Engine | Shown on the Echo summary, like the Drain Tally and Streak Bell |
| **Back Snap** | Evidence rule | Lurktrunk only |
| **Split second stages** | Rule | "Level up" in `ROSTER.md` = the main line's next level (13.13) |
| **Fact-Check battle rule** | Battle rule | Agent Verity only: the same move two turns in a row fails |
| **Campfire actions** | Overworld | Barrow's Rest: "Share a meal," "Listen to the lullaby," "Listen to a story." Each marks the lead Echo until its next level-up |
| **Agent Verity** | Character | Post-HOL-M06 Redactor (Acting Admin). Not in the Cutting Room. Reforms in HOL-S33 (`VERITY_REFORMED`). The "— E." note hints at the Editor |
| **Moves:** Bow, Roll Out, Surf (battle), Warning Cry | Moves | Tutors in this file; Bow, Roll Out and Surf also at the Bindery (PRO-E01) once met |
| **Bracken, Morven, Dash and Priya** | Pageturner | 9 more calls toward Dialhoot (13.10) |
| `09_ITEMS_AND_EVOLUTION_GUIDE.md` | To update | Add the 13.13 rows and the 13.12 items when this expansion is approved |

### New evolution stages (every family evolves at least twice)

The roster now gives every Hollowmere family at least two evolutions. Existing stages and methods are unchanged; these stages are added after them.

| Family | New stage(s) | How it evolves | Where / how the player learns it |
|---|---|---|---|
| Antlerhop | Sagerack, Mesacrown | Jackhorn → Sagerack at Lv 36; Sagerack → Mesacrown: level up on Redrock Mesa during a full moon | Cowboy Dusty (Whispering Pines): "Big ones grow at thirty-six. The biggest wait for a full moon on the Mesa." Morven's Almanac shows the next full moon |
| Strollet | Moonstilt | Nightstrider → Moonstilt: level up after walking 3,000 steps together with it leading the party | Lenny Okafor (Lamplight Lane, night): "Tape shows it walks with you. Keep walking. It gets taller." |
| Doverling | Wallperch, Glowgourd, Orangaze | Doverling → Wallperch at Lv 24; Wallperch → Glowgourd: level up at night knowing Warning Cry; Glowgourd → Orangaze at Lv 52 | Farmer Ezra Coyle (Coyle Goat Farm): "That wall-sitter's not a problem, exactly. Teach it Nuala's cry and it lights up at night." Warning Cry from Nuala O'Dea, **HOL-E10** |
| Tsuchibun | Chirpwheel, Barrelcoil, Hillhoop | Rollsnake → Chirpwheel at Lv 34; Chirpwheel → Barrelcoil: win 3 battles in a row with it leading; Barrelcoil → Hillhoop at Lv 58 | Cowherd Vreni (Crooked Pass, after her battle): "Win three in a row with it in front. It rolls itself into a barrel, so proud." |
| Burblet | Frabjowyrm | Whifflewyrm → Frabjowyrm: "Listen to a story" at the Barrow's Rest campfire, then level up | Poet Barnaby (Whispering Pines): "A good tale by Barrow's fire and it turns frabjous! Also made that word up. Mostly." |
| Tiltkid | Slopecrest, Spiralhorn | Lopsidram → Slopecrest: level up during a blizzard on Frostpeak; Slopecrest → Spiralhorn at Lv 54 | Lise Abegg (Crooked Pass): "Blow the Alpenhorn and level your ram in the snow. Round and round, bigger and bigger." Alpenhorn from **HOL-S12** |
| Lurktrunk | Barkpeek, Pinelurk | Lurktrunk → Barkpeek at Lv 26; Barkpeek → Pinelurk: level up in fog in Whispering Pines | Lumberjack Ole (Old Lumber Camp, after his battle): "Mine grew in the fog. I think. I never saw it. It was behind me." |
| Fizzgrem | Boltbaron, Hangarking | Wrenchgrem → Boltbaron at Lv 40 at max Bond; Boltbaron → Hangarking: level up in the Stormtower hangar after HOL-M06 | Tobias (Stormtower hangar, after HOL-S21): "Sorry! Friendly ones grow at forty. And after the Redactors are gone, the hangar is theirs. Sorry." |
| Kindlekin (Hushfoot) | Bigshroud | Lv 40 | The Storytellers' Circle, Barrow's Rest: Barrow says every story grows a second chapter |
| Kindlekin (Mistneck) | Lochveil | Level up in fog at Loch Morrow | Fergus (Fog Horn, **HOL-S04**): "Blow the horn by the loch. The wee smoky one will feel at home." |
| Kindlekin (Lampwing) | Glarewing | Level up at night on the Silver Bridge | Mabel (Silver Bridge booth): "Red eyes on a bridge at night. Mark my words, it'll want to be there." |
| Kindlekin (Emberhoof) | Pyrehoof | Lv 38 at max Bond | Jolene Hatch (Storytellers' Circle): "The Barrens devil grows when it trusts you. Thirty-eight, and fond of you." |
| Kindlekin (Sparkstitch) | Boltstitch | Level up during a thunderstorm in Gravenhollow | Dr. Galvani (Castle Lab): her barometer forecasts the next storm |
| Kindlekin (Quillhop) | Spinebound | Level up in the rain | Bog Fisher Nell (Frog Whistle, **HOL-S11**): "Whistle up some rain. Quills love a puddle." |
| Kindlekin (Foglore) | Mythmantle | Level up after HOL-S33 is complete | Tío Nando (Storytellers' Circle, after HOL-S33): "Now that every version is written down, the fog-child can wear them all." |


---

*Built in the game 2026-11-30 (`game/js/hollowmere.js` to `hollowmere4.js`): the Old Logging Road, Pinecrook (11 buildings), Lamplight Lane, Whispering Pines, Morrowby (8 buildings, the Fogg Institute and the Dive Bell), Gloaming Gorge and the Silver Bridge, the Pine Barrens with Thirteen Pines and the weather station, Gravenhollow, Castle Nocturne with its crypts, the Lantern Vault, the three-floor Stormtower and the Castle Lab, drowned Old Morrow with the Dream Hall and the Bell Tower, Barrow's Rest and the Moonlit Ballroom; all four Seals with their checklists and gauntlets; HOL-M01 to HOL-M06 with Sage, Lexa and Shush; the Evidence Lens photo minigame (cryptid shadows need a photo before they battle); fog and darkness overlays; the Mystery Taleshard, the Count and Deep Crests (the Masquerade and the five bells) and both Sovereign Trials (Sanguinar: win before dawn, 28 turns; Cthaloth: a Sanity meter per Echo). Changes for the game: levels follow the Realm ladder after Respawn Reach (wild Echoes 85 to 90, Seal aces 89 to 92, Shush's last ace 93, both Sovereigns Lv 92 joining at 94); most of the Expanded Hollowmere side quests are not built yet. The Paragon Egg quest (HOL-P) came later in `game/js/eggs3.js`.*

## Realm layout: arrival route, busy towns and Seals that take real work (owner rule, 2026-11-29)

*Same pattern as Sakuraden (`02_SAKURADEN.md` Section 14, built and playable there): the Rift Gate leaves the player OUTSIDE the first town, on a route with wild Echoes and Challenger Echoweavers; every town is full of buildings to enter, NPCs with Echoes to battle, errands and side quests; and every Seal needs required tasks plus a gauntlet of the Master's people before the Master. This section is the design for when Hollowmere is built. Challenger teams use this Realm's wild Echoes for the current tier, about 2 levels above the wild ones. Gauntlet teams are about 3 to 4 levels below the Master's ace, and the Master's ace is about 4 levels above the gauntlet.*

### Arrival route: the Old Logging Road
**Fogbank Crossing** (the bus shelter) stays the arrival point, but Pinecrook is now down the **Old Logging Road**: a foggy dirt road through pines, ferns and "tall grass" of bracken, with abandoned logging carts and a creaky footbridge.
- **Wild Echoes:** Mothlet, Hoofkit, Chupip, Fawnling, Ripplet (by the creek).
- **Bus Driver Gus** (the bus never leaves) rests your Echoes in the warm bus.
- **Challengers:** CRYPTID HUNTER KAYLA ("Our eyes met! That's a sighting! And a battle!"), SCOUT TROOP LEADER BRAD, BIRDWATCHER BEV, NIGHT HIKER NOAH (night only).

### Pinecrook (buildings to enter)
The Ranger Station, the Sighting Diner (the Wall of Fame), the Snug Bear Inn, Gizzard's Ink & Bait, the town hall ("312 Sightings and Counting"), the post office, the lumberyard, the radio station, two log cabins, the general store.
**NPCs with Echoes:** the Diner's waitress, the lumberyard foreman, the radio DJ, two kids from the cabins.
**Errands:** photograph 3 "sightings" for the Wall of Fame; find the lost radio antenna parts (3) in the fog; deliver bait to 3 fishers on the Old Logging Road; help the post office sort a fog-soaked mailbag.

### The four Seals
- **Trail Seal (Ranger Hollis, Ranger Station).** Required: HOL-M01; beat the Old Logging Road Challengers and the Whispering Pines trainers; the Lost Hikers errand (find 3 hikers in the pines). Gauntlet of junior rangers: **JUNIOR RANGER PIP**, **JUNIOR RANGER OAKLEY**, **TRAIL CAPTAIN MAE**. Then Hollis.
- **Ripple Seal (Professor Fogg, the Fogg Institute).** Required: HOL-M03; take 3 loch readings from the Dive Bell Dock, the Lighthouse and the Kettleby barn; beat the Morrowby shore trainers. Gauntlet of Fogg's lab: **GRAD STUDENT LEN**, **DIVER MARINA**, **LIGHTHOUSE KEEPER ABE**. Then Fogg.
- **Fang Seal (Countess Vesper, Castle Nocturne).** Required: HOL-M04; gather 3 soup ingredients from Gravenhollow, the Pine Barrens and the Silver Bridge so the Countess has guests; beat the Gloaming Gorge trainers. Gauntlet through the castle at night: **BUTLER HOBBES**, **COOK MARGUERITE**, **GHOSTLY GUEST LORD ASHBY**. Then Vesper.
- **Storm Seal (Dr. Ada Galvani, the Castle Lab).** Required: HOL-M05; restore power to 3 Stormtower floors (each a Boltneck battle and a switch puzzle); Gravenhollow's lantern errand. Gauntlet up the Stormtower: **LAB ASSISTANT FRITZ**, **ELECTRICIAN VOLTAIRE**, **ASSISTANT IGOR (yes, that one)**. Then Galvani.

## Depths, long side quests and Myths (added 2026-11-30)

The full write-up is in [11_DEPTHS_AND_MYTHS.md](11_DEPTHS_AND_MYTHS.md), Section 7 (this Realm) and Section 9 (the Myths). In short:

- **Places below (multi-floor):** The Glint Mine, The Loch Below, Sublevel Thirteen.
- **Long side quests:** HOL-D1 "Operation Footnote", HOL-D2 "The Singing Lady", HOL-D3 "Sublevel Thirteen". They grow out of the side quests above and are built in the game in `game/js/depths_hol.js`.
- **Myths:** Kaijuvi (Paragon, "The Footprint in the Barrens"); Sanguinar (Sovereign, "The Count Who Kept the Night"); Cthaloth (Sovereign, "The Dreamer in the Deep"). Each is five chapters told at story-stones across this Realm, opening as the Seals are earned.
- Some places moved to fit the game's maps. Section 7 of chapter 11 lists each change.
- **Site Zero (added 2026-12-01):** an Area 51-style secret base through the east pines of the Pine Barrens, five floors deep, home of the six alien Echo families. Quests HOL-D4 "The Visitor", HOL-D5 "Pie in the Sky" and HOL-D6 "Abduction Night" (`game/js/sitezero.js`). See chapter 11, Section 7.

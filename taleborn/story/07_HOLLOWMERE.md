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
- The Margin's Rift Gate opens at **Fogbank Crossing**, a short walk from Pinecrook.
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
| `HOL_SEAL_1` ... `HOL_SEAL_4` | Trail, Ripple, Fang and Spark Seals |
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
> **MARGE:** Now listen, Pathfinder. Here's how Hollowmere works.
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
> **HOLLIS:** Oh. A Pathfinder. Marge called ahead. Said you were "a real go-getter, hon."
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
> **HOLLIS:** Never mind. Old story. Let's see what kind of Pathfinder walks out of the fog with three kids.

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
> **FOGG:** And here we observe a young Pathfinder in the wild. Curious. Brave. Slightly damp.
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
**Reward:** Spark Seal (**Climb**; raises the obey cap), 1,200 coins (x tier), Galvani's barometer reading (thunderstorm forecast unlocked on the Lorebook map). Sets `HOL_SEAL_4`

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
> **GALVANI (if you win):** The Spark Seal. Your Echoes can scale cliffs now. Like a lab assistant up a tower.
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

**Result:** gets the Spark Seal. Sets `HOL_SEAL_4`. Unlocks Climb (Frostpeak summit), the thunderstorm forecast, and HOL-E03.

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
> **SHUSH:** You. Pathfinder. You've been taking photos. Of shadows. That's classified behavior.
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
> **FOGG:** Oh, a Pathfinder! Professor Fogg. Lochology. Splendid to meet you. Not splendid *now*.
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
> **SANGUINAR:** Pathfinder. You carried a light into the dark, but you did not use it to chase the dark away.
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
> **SANGUINAR:** Good evening, Pathfinder. You have brought my Crest. And your best manners, I trust.
> **SANGUINAR:** I keep the night for Hollowmere. A Pact with me means I would keep it for you as well.
> **SANGUINAR:** But I do not bind myself to anyone who cannot finish before the sun.
> **SANGUINAR:** Night is generous. Night is also short. Show me what you can do before the dawn.
> **{PLAYER} chooses:**
> - "Let's dance." → **SANGUINAR:** "Ha! Delightful. The first dance is mine."
> - "I'll be quick." → **SANGUINAR:** "Everyone says that. Few are."
> **BATTLE (Sovereign Trial):** Sanguinar Lv 60 (Dread/Shadow). Clock: 11 PM → 6 AM.
> **SANGUINAR (at 3 AM):** The darkest hour, Pathfinder. I like it best. Do you?
> **SANGUINAR (at 5 AM):** Do you hear the birds? They are early. They are always early.
> **SANGUINAR (if the sun rises):** *(He raises his cape against the first light.)* Dawn. Our dance is over, for tonight.
> **SANGUINAR (if the sun rises):** Come back tomorrow night. I'll keep the chandelier dark for you. *(Trial ends; retry next night.)*
> **SANGUINAR (if you win):** *(He bows, very low.)* Before the sun. Elegantly done.
> **SANGUINAR:** Then I will keep the night with you, Pathfinder. Wherever you walk, the dark will be a friend.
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
> **CTHALOTH:** ...hold on... to yourself... Pathfinder...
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
> **FERGUS:** Now blow, lad. Lass. Pathfinder. BLOW!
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
> **MA LARKIN:** One, two... twelve, THIRTEEN! All here! Thank you, Pathfinder.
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
> **TOWN HALL SIGN (after HOL-M01):** PINECROOK: 313 SIGHTINGS AND COUNTING. (313th: a Pathfinder, in the fog.)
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
> **FOGG (boathouse, any time):** And here we observe the Pathfinder returning to its natural habitat. Splendid!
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
| Boltneck → Patchlem | Lv 30 | Normal level-up |
| Patchlem → Reanimator | Lightning Rod | **HOL-S02** "Bolts From the Blue" |
| Reanimator → Prometheon | Lv 52 at the Castle Lab | Castle Lab landmark; **HOL-E03** "Lab Hours" |
| Stitchit → Boltneck | Level up in a thunderstorm | Gravenhollow storms; barometer forecast (HOL-C4); Ignatius tip (HOL-N) |
| Pinewing → Leedsfiend | Level up in the Pine Barrens at night | Pine Barrens landmark; **HOL-S05** |
| Leedsfiend → Barrenshade | Win 13 battles in a row | Streak Bell from **HOL-S05** |
| Spinechupa → Chupacabrix | Drain 1,000 HP total | Drain Tally and Leech Bite from **HOL-S06** |
| Chupacabrix → Barbfiend | Lv 34 at night | Normal level-up at night |
| Megasaur → Atomaw | Atomic Core | **HOL-P** part 2 (spare in Ember Crater) |
| Kaijuvi line | Paragon Egg | **HOL-P** part 1 (`HOL_PARAGON_EGG`) |
| Sleuthane → Unmaskane (Toonvale) | Level up in Hollowmere | **HOL-E02** with Constable Mudge |
| Pebblox line (Capeworth) | Holds Taleshard Echoes | Mystery Taleshard Echo from **HOL-M06** |
| Sanguinar, Cthaloth | Pacts | **HOL-S07** (Crest of the Count) + **HOL-T1**; Five Bells + **HOL-T2** |

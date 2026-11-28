# TALEBORN — Realm 4: PANTHEOS (Gods & Goddesses)

Realm code: **PAN**. Signature type: **Divine**. Realm Ink: **Ichor Ink**.
Voice: formal and mythic, but warm and sometimes funny. The keepers of Pantheos speak like old storybooks, then trip over a Pageturner button.

**Respect rule for this file.** Pantheos is built from *ancient* stories: Greek, Egyptian, Norse, Celtic and Mesoamerican myth, and the folk tale of the Jade Rabbit on the moon. People in Pantheos are temple keepers, oracles, skalds, astronomers and priestesses of *story*. No living faith is mocked, no deity is shown as a cartoon, and no god walks around as a character. The Echoes are the gods' sacred animals and symbols: the wise owl, the jackal guide, the thunder goats, the chained wolf, the antlered stag, the moon rabbit, the feathered serpent. Myths are retold gently and with care. Jokes are about people and technology, never about anyone's beliefs.

---

## 1. Realm overview

Pantheos is a sky of floating temple districts above a sea of gold-lit clouds. Six districts circle a central plaza, all linked by the **Sky Bridge**, a great ring of white stone arches that hums when the wind passes through it. At the top of the ring's tallest arch sits the **Horizon Altar**, where the **Legend Taleshard** (gold) rests between the sun and the night.

The Margin's Rift Gate opens onto **the Threshold**, a stone landing at the edge of Concordia.

### Map

| Place | Kind | Tradition | What's here |
|---|---|---|---|
| **Concordia** | Hub town | All | The Threshold (Rift landing), Hall of Many Voices (High Archon Selene), Shrine of First Offerings, Healing Inn, Ink Shop, Storyteller's Steps |
| **The Sky Bridge** | Route ring | All | Six Spans linking the districts. The Keystone Arch at the top holds the Horizon Altar and the Noon Dais. Raikram's Ascension landmark |
| Span of Laurels | Route | Greek | Concordia ↔ Delphos Rise |
| Span of Reeds | Route | Egyptian | Concordia ↔ Sunreed |
| Span of Runes | Route | Norse | Concordia ↔ Skaldhall |
| Span of Lanterns | Route | Chinese folklore | Concordia ↔ Jade Moon Terraces |
| Span of Oaks | Route | Celtic | Concordia ↔ Glenmorrow |
| Span of Plumes | Route | Mesoamerican | Concordia ↔ Featherstep |
| **Delphos Rise** | Town | Greek | Oracle's Spring (Chapter Master 1: Oracle Delphine), Laurel Agora, the Olive Terraces, Potters' Row |
| **Sunreed** | Town | Egyptian | Riverside town on the River of Stars, Hall of Scales (Chapter Master 2: Pharaoh Sefu), **the Great Pyramid** (dungeon, Sandjackal landmark) |
| **Skaldhall** | Town | Norse | The Longhall (Chapter Master 3: Skald Bjorn), the Saga Wall, the Rune Forge, the Winter Shrine |
| **Jade Moon Terraces** | Town | Chinese folklore | Moon Pavilion Observatory (Astronomer Mei Lin), the Peach Orchard, the Osmanthus Tree |
| **Glenmorrow** | Village | Celtic | **The Sacred Oak** (Grovestag landmark), the Standing Stones, the Harper's Cottage |
| **Featherstep** | Town | Mesoamerican | The Wind Temple (Chapter Master 4: Priestess Itzel), the Ballcourt, the Feather Market, **the Sun Pyramid** (Paragon landmark) |
| **The Lethe Cistern** | Dungeon | Greek nod | Redactor hideout in the dark water-halls under Concordia |
| **The Starwell** | Landmark | All | A shaft of night sky under the Keystone Arch. Nyxarion's Trial |

### Wild Echoes (levels scale by `SEALS`)

| Tier | SEALS | Wild levels |
|---|---|---|
| T1 | 0-5 | 8-14 |
| T2 | 6-11 | 20-27 |
| T3 | 12-17 | 32-39 |
| T4 | 18-24 | 44-52 |

| Area | Echoes |
|---|---|
| Span of Laurels, Delphos Rise outskirts | Hootlet, Strateowl (T2+), Mochibun (rare) |
| Span of Reeds, Sunreed riverbank | Duatpup (dusk and night), Sandjackal (T2+) |
| Great Pyramid | Duatpup, Sandjackal (T2+), Embalmor (T3+, rare) |
| Span of Runes, Skaldhall snowfields | Gleipup, Chainfang (T2+), Fenrisk (T4, blizzard only) |
| Span of Lanterns, Jade Moon Terraces | Mochibun, Mortarabbit (night, T2+) |
| Span of Oaks, Glenmorrow | Fawnling, Antlerkin (T2+) |
| Span of Plumes, Featherstep | Spinnip and Twisterdevil (wind visitors from Toonvale, windy weather), Hootlet |
| Keystone Arch | Strateowl, Chainfang, Antlerkin (T3+) |

The Paragon (Quetzlet line) never appears in the wild. Thunder-goat Echoes (Bleatbolt line) are not wild here: only the starter, trades and trainers use them.

---

## 2. Arrival

### PAN-M01: "Where the Sky Bridge Begins"
**Type:** Main
**Where:** The Threshold, Concordia   **Trigger:** first time through the Rift Gate to Pantheos   **Needs:** none
**Reward:** Map of Pantheos, 5 Ichor Ink, flag `PAN_ARRIVED`

> *(The Rift Gate opens with a sound like a page turning. {PLAYER} steps onto warm white stone. Clouds below. Temples float in the sky like lanterns.)*
> **NARRATOR:** Long before clocks, before maps, before the first word was written down...
> **NARRATOR:** ...people looked up and told stories about the sky. Pantheos is where those stories live.

**If `FIRST_REALM` = PAN (Bleatbolt starter):**
> *({STARTER} sniffs the air. Its tiny storm cloud rumbles happily.)*
> **{STARTER}:** *Baa-zzzt!*
> **NARRATOR:** {STARTER} has come home. Somewhere above, thunder answers like an old friend.
> **SHRINE KEEPER THEA:** Ah! A young thunder-goat, and a new Pathfinder walking with it.
> **THEA:** Welcome home, little storm. And welcome, {PLAYER}. Pantheos has waited a long time for you.

**If `FIRST_REALM` ≠ PAN:**
> **SHRINE KEEPER THEA:** A traveler through the Margin! And you carry a Lorebook already.
> **THEA:** How many Realms have you walked? Never mind. Your boots tell me: "enough to be brave."
> **THEA (if `SHARDS` ≥ 1):** And you have saved a Taleshard before. The whole sky heard about it.

> **THEA:** I am Thea, keeper of the Shrine of First Offerings. This is Concordia, the heart of Pantheos.
> **THEA:** Six districts, six old traditions, one Sky Bridge. We are a very big family.
> **THEA:** ...With a very big family's arguments about whose festival goes first.
> *(A section of the Sky Bridge flickers. Carved names on its railing fade to blank white.)*
> **THEA:** Oh no. Not again.
> **THEA:** Do you see? The names carved on the Bridge are vanishing. Every day, a few more.
> **THEA:** Without the old names, the Spans weaken. Without the Spans, the districts drift apart.
> **{PLAYER} chooses:**
> - "Redactors." → **THEA:** "You know them. Grey hoods, black bars. They have been seen at our temples."
> - "Who's doing this?" → **THEA:** "People in grey hoods with black bars on their chests. 'Redactors,' they say."
> **THEA:** The High Archon will want to meet you. Her hall is just up the Storyteller's Steps.
> **THEA:** But first, the shrine. No one meets the Echoes of Pantheos without learning the Offerings.

*(Continues straight into PAN-M02.)*

---

## 3. Catching twist tutorial

### PAN-M02: "The First Offering"
**Type:** Main (tutorial)
**Where:** Shrine of First Offerings, Concordia   **Trigger:** end of PAN-M01   **Needs:** `PAN_ARRIVED`
**Reward:** Offering Pouch (key item), 3 Honeycomb, 3 Olive Sprig, 3 Bright Feather, 3 Gold Leaf, 1 Osmanthus Blossom, flag `PAN_OFFERINGS_LEARNED`

> *(A small stone shrine with a bronze bowl. A Hootlet peeks out from behind the pillar.)*
> **THEA:** The Echoes of Pantheos are proud and old. Ink alone can feel... a bit rude to them.
> **THEA:** Imagine a stranger walking up and writing your name in their notebook. Without saying hello!
> **THEA:** So we say hello properly. We bring an Offering. A small gift that fits their story.
> **THEA:** The owl loves the olive. The jackal loves gold. The goat and the stag love honey.
> **THEA:** The wolf of the north loves a bright feather, like the ravens that fly with it in the tales.
> **THEA:** And the moon rabbit loves the osmanthus flower, which blooms by the moon's own tree.
> *(Thea hands over the Offering Pouch.)*
> **THEA:** Here. Every Pathfinder in Pantheos carries one. Place the right Offering in a shrine bowl.
> **THEA:** Then the shrine asks a riddle. Answer it well and the Echo trusts you.
> **THEA:** When it trusts you, your Rune Ring's glowing zone grows much, much bigger.
> **TUTORIAL:** At a shrine, choose **Offer**, then pick an Offering. A right Offering calls the shrine's Echo.
> **TUTORIAL:** Answer the riddle right and the Rune Ring zone is doubled for that battle. Wrong? It stays normal.
> **THEA:** Try it. That Hootlet has been watching you since you arrived. Owls are nosy.
> **{PLAYER} chooses an Offering:**
> - Olive Sprig → **THEA:** "Yes! The olive tree was a gift of wisdom in the old Greek tales."
> - Anything else → **THEA:** "Hm. The owl looks politely confused. Think: who loves the olive?" *(choose again)*
> *(The shrine's bowl glows. Words appear on the stone.)*
> **SHRINE:** *"I have eyes that shine at night, a head that turns almost all the way round,*
> **SHRINE:** *and wisdom in my feathers. What am I?"*
> **{PLAYER} chooses:**
> - "An owl." → **SHRINE:** *"Well answered."* *(The Hootlet hoots and hops down.)*
> - "A cat." → **SHRINE:** *"A fine guess. But no."* **THEA:** "Close! Cats are clever too. Look again at who's listening."
> - "A lighthouse." → **THEA:** "...I like you. Wrong, but I like you."
> **BATTLE:** Wild Hootlet (wild level for the current tier, minimum Lv 6)
> **TUTORIAL (on Ink use):** The zone is doubled. Hit it 3 times in a row to Inscribe!
> **THEA (if caught):** Beautifully done. The owl chose you as much as you chose it.
> **THEA (if not caught):** The owl flew off, but it hooted kindly. You'll meet again. Owls remember.
> **THEA:** Shrines are in every district. Each one has its own riddle and its own favorite gift.
> **THEA:** The Ink Shop sells more Offerings. Or you can find them: honey in Glenmorrow, gold in Sunreed...
> **THEA:** And you know what? Saying hello properly is a good habit everywhere. Not only here.

**Result:** sets `PAN_OFFERINGS_LEARNED`. All shrines in Pantheos are now active.

### Shrine riddles (one per shrine; answers are 3-choice)
| Shrine | Offering | Echo | Riddle | Answer |
|---|---|---|---|---|
| Laurel Agora | Olive Sprig | Hootlet line | "I am given to winners and to peacemakers. I am a leaf, but I am also a crown." | A laurel / olive wreath |
| Sunreed Riverbank | Gold Leaf | Duatpup line | "I go down every evening and come back every morning. Every night, I make the journey." | The sun |
| Skaldhall Gate | Bright Feather | Gleipup line | "Two of us fly out each morning: one is Thought and one is Memory. What are we?" | Ravens |
| Jade Moon Terraces | Osmanthus Blossom | Mochibun line | "I am round once a month, thin the rest. A rabbit works on me forever." | The moon |
| Glenmorrow Stones | Honeycomb | Fawnling line | "I start as a nut no bigger than your thumb, and end as a home for a thousand birds." | An oak tree |
| Featherstep Market | Honeycomb | Hootlet line (Featherstep's owls) | "I have no hands, but I carry seeds. No legs, but I cross the sea. You feel me but never see me." | The wind |
| Keystone Arch | Gold Leaf | Strateowl, Chainfang, Antlerkin (random) | "The more of me you take, the more you leave behind." | Footsteps |

---

## 4. Concordia and the High Archon

### PAN-M01b: "The Hall of Many Voices"
**Type:** Main
**Where:** Hall of Many Voices, Concordia   **Trigger:** climb the Storyteller's Steps after PAN-M02   **Needs:** `PAN_OFFERINGS_LEARNED`
**Reward:** Sky Bridge Pass (key item), flag `PAN_MET_SELENE`

> *(A round hall. Six banners hang from the ceiling, one for each district. A tall woman in white and gold turns from a window.)*
> **SELENE:** Thea sent word. A Pathfinder at the Threshold. Let it be written.
> **SELENE:** I am Selene, High Archon of Pantheos. My work is to keep the six districts talking to each other.
> **SELENE:** Some days, that is like keeping six storms in one teacup.
> **SELENE:** I will be plain. Someone is erasing the names on the Sky Bridge.
> **SELENE:** Each name is a story. A hero, a festival, a star. When it fades, people forget it.
> **SELENE:** And above us, on the Horizon Altar, rests our Legend Taleshard. The heart of every story here.
> **SELENE (if `SHARDS` ≥ 1):** You know what a Taleshard is. You've seen what happens when one is taken.
> **SELENE (if `SHARDS` = 0):** If it were taken, Pantheos would fade, district by district, into blank paper.
> **SELENE:** The two Sovereigns, Solarchon and Nyxarion, guard it. The Sun Above and the Night Below.
> **SELENE:** But even Sovereigns cannot guard what people have forgotten to love.
> **{PLAYER} chooses:**
> - "I'll help." → **SELENE:** "Good. Then let it be written: {PLAYER} of the Lorebook, friend of Pantheos."
> - "Why me?" → **SELENE:** "Because you came. Most help begins exactly that way."
> **SELENE:** Our four Chapter Masters each keep a district. Earn their Seals and the Spans will open to you.
> **SELENE:** Oracle Delphine in Delphos Rise is closest. Begin with her, or wherever your heart pulls.
> *(She hands over a carved stone pass.)*
> **SELENE:** The Sky Bridge Pass. The Bridgewardens will let you cross any open Span.
> **SELENE:** I am also told I should "add you to my Pageturner." I have... a Pageturner.
> **SELENE:** It is in a drawer. It has been beeping since the spring festival.
> **SELENE:** Perhaps you could look at it some day. Go well, {PLAYER}.

**Result:** sets `PAN_MET_SELENE`. Span of Laurels, Span of Reeds and Span of Lanterns open. Span of Runes and Span of Oaks open at `PAN_SEAL_1`. Span of Plumes opens at `PAN_SEAL_2`.

---

## 5. The Chapter Masters

**Team tiers (all Chapter Masters, Admin Oblivia and Sage in this file):**
T1 = `SEALS` 0-5, T2 = 6-11, T3 = 12-17, T4 = 18-24 (the bible's standard tiers). Teams are written T1 / T2 / T3 / T4.

**Travel moves:** Laurel = Cut (the olive-terrace hedges), Scarab = Surf (the River of Stars), Rune = Climb (Skaldhall's ice ledges), Plume = Glide. A Seal whose move is already unlocked from another Realm gives 500 coins instead; the Seal still counts. Pantheos's required routes need only Glide; the other moves open optional corners.

### PAN-C1: "The Oracle Who Couldn't See"
**Type:** Chapter Master
**Where:** Oracle's Spring, Delphos Rise   **Trigger:** enter the Spring   **Needs:** `PAN_MET_SELENE`
**Reward:** **Laurel Seal** (Cut), TM-scroll *Foresight Beam* (Mind), 2,000 coins x tier, flag `PAN_SEAL_1`, `SEALS` +1

> *(A misty spring among white columns. A woman in a laurel crown stares into the steam. She is holding a Pageturner upside down.)*
> **DELPHINE:** I foresaw your coming, traveler. Truly. Clearly. Without any doubt.
> **DELPHINE:** ...That is a lie. I foresaw nothing. Nothing at all! For six days!
> **DELPHINE:** I am Delphine, Oracle of the Spring. I see what may come in the mist.
> **DELPHINE:** Usually. Now the mist shows only... blank. Like an unwritten page.
> **DELPHINE:** Also, this talking-stone keeps saying "Low battery." I do not know who Battery is.
> **{PLAYER} chooses:**
> - "Want me to look at it?" → *(You turn it right side up and plug it in.)* **DELPHINE:** "Sorcery. Thank you."
> - "Maybe it's the spring." → **DELPHINE:** "Hm! A good thought. Oracles forget to look at the obvious."
> **DELPHINE:** Look into the water. Do you see those black blots? Floating, like spilled ink?
> **DELPHINE:** They were not there a week ago. Someone poured something into my spring.
> **TUTORIAL:** Find and clear the 3 Blackout Ink blots in the Oracle's Spring.
> *(Blot 1 is on a reed. Blot 2 is under a lily pad. Blot 3 is held by a sleepy Redactor grunt behind a column.)*
> **REDACTOR GRUNT:** Uh. I'm not here. I'm a column. *(He holds very still.)*
> **REDACTOR GRUNT:** ...Columns don't sneeze, right? *(Achoo!)*
> **BATTLE:** Redactor Grunt (Gleipup T1 Lv 10 / T2 Chainfang 23 / T3 Chainfang 34 / T4 Fenrisk 46)
> **REDACTOR GRUNT (defeated):** Fine! Take the Blackout Ink! Admin Oblivia said nobody comes here anyway!
> **REDACTOR GRUNT:** She said oracles are "rules about the future." Whatever that means. Bye!
> *(The last blot dissolves. Steam rises bright and silver from the spring.)*
> **DELPHINE:** Ohhh. Oh, there it is. The mist. Hello, old friend.
> **DELPHINE:** I see... a Pathfinder. A battle. Owls. Many owls. And... someone very hungry.
> *({PLAYER}'s stomach growls.)*
> **DELPHINE:** The mist is never wrong about lunch.
> **DELPHINE:** But now I must ask. Seeing nothing for six days taught me something strange.
> **DELPHINE:** Not knowing the future was frightening. It was also... a little exciting.
> **DELPHINE:** So! Let us battle without my peeking. I want to be surprised.
> **{PLAYER} chooses:**
> - "Let's go!" → **DELPHINE:** "Then, as the old poets said: sing, and let the song decide!"
> - "One moment." → **DELPHINE:** "Take all the moments you need. I'll be here. Clearly." *(ends)*
> **BATTLE:** Oracle Delphine
> - T1: Hootlet Lv 12, Mochibun Lv 12, Hootlet Lv 14
> - T2: Mortarabbit Lv 24, Strateowl Lv 24, Strateowl Lv 26
> - T3: Jadehare Lv 35, Strateowl Lv 35, Aegowl Lv 36, Aegowl Lv 38
> - T4: Lunarch Lv 47, Jadehare Lv 47, Aegowl Lv 48, Wisdomhelm Lv 48, Wisdomhelm Lv 50
> **DELPHINE (if you win):** I did not see that coming. Wonderful! Truly wonderful!
> **DELPHINE (if you lose):** Hm. I also did not see THAT coming. Rest, and return. The spring will wait.
> **DELPHINE:** Take the Laurel Seal. In the old games, the laurel crowned the winners.
> **DELPHINE:** And a scroll: Foresight Beam. Your Echo will strike now, and the blow lands later.
> **DELPHINE:** Like a prophecy. Or like a letter you mail to yourself.
> **DELPHINE:** One more thing. That grunt spoke of "Oblivia." I saw her name in the mist once, long ago.
> **DELPHINE:** She was a child then. Lighting lamps in the Hall of Many Voices. She looked very tired.
> **DELPHINE:** Oh! And may I call you on the talking-stone? I'd like to practice. I'll press gently.

**Result:** gets the Laurel Seal (Cut; Echoes up to the next obedience level obey). Sets `PAN_SEAL_1`, `SEALS` +1. Delphine becomes a Pageturner contact. Span of Runes and Span of Oaks open.

---

### PAN-C2: "The Boy-King and the Dark Corridor"
**Type:** Chapter Master
**Where:** Hall of Scales, Sunreed; the Great Pyramid   **Trigger:** enter the Hall of Scales   **Needs:** `PAN_MET_SELENE`
**Reward:** **Scarab Seal** (Surf), TM-scroll *Shadow Ferry* (Spirit), Gold Leaf x5, 2,000 coins x tier, flag `PAN_SEAL_2`, `SEALS` +1

> *(A hall of painted pillars beside a glittering river. On a high chair sits a boy of about twelve in a striped headcloth. A Duatpup hides behind his chair.)*
> **SEFU:** Halt! Who approaches the Hall of Scales of Sunreed, district of the River of Stars?
> **SEFU:** Speak your name, so that it may be recorded, remembered and... um...
> *(He checks a scroll.)*
> **SEFU:** ...and "honored for all the days of the sun." Yes.
> **{PLAYER} chooses:**
> - "I'm {PLAYER}." → **SEFU:** "Welcome, {PLAYER}! Sorry. I mean: Welcome, {PLAYER}." *(deeper voice)*
> - "Are you okay?" → **SEFU:** "I am FINE. A pharaoh is always fine. I just... practiced that a lot."
> **SEFU:** I am Sefu, Pharaoh of Sunreed. It is a title the town gives to the keeper of the Hall.
> **SEFU:** My grandmother held it for forty years. She is resting now. So it is mine. Since spring.
> **SEFU:** And in three days is the Festival of Lamps. The keeper must light the lamps in the Great Pyramid.
> **SEFU:** All of them. Down the long, dark corridor. In front of the whole town.
> **DUATPUP:** *(whimper)*
> **SEFU:** Nefer doesn't like the dark. And, um. Neither... does... Nefer. Only Nefer.
> **SEFU:** Is it strange, that a jackal of the night is afraid of the dark? The old stories say jackals guide travelers through the night.
> **SEFU:** If my guide is afraid, how can I lead the festival? How can I accept a challenge?
> **{PLAYER} chooses:**
> - "We'll light them together." → **SEFU:** "...Together? Pharaohs are allowed to have help?"
> - "Being scared is okay." → **SEFU:** "Grandmother said that. I thought she was just being nice."
> **SEFU:** Then let us go. The Great Pyramid is across the river. Bring your bravest Echo.

*(Dungeon: the Great Pyramid, lamp floors 1-3. The player lights 9 lamps. Each lit lamp makes the halls brighter and wild Echoes calmer. Nefer the Duatpup follows the player. At lamp 5 a Redactor grunt is trying to blank the wall paintings.)*

> **REDACTOR GRUNT:** Hey! Lights off! Admin Oblivia says old paintings are just "rules in pictures."
> **SEFU:** These paintings are my grandmother's grandmother's stories! They are not rules. They're family!
> **BATTLE:** Redactor Grunt (Duatpup Lv 11 / Sandjackal 24 / Sandjackal 35 / Embalmor 46)
> **REDACTOR GRUNT (defeated):** Okay, okay. Honestly they're nice paintings. I like the boat one.
> *(Lamp 9, at the end of the long corridor. Total darkness. Nefer whines.)*
> **SEFU:** This is the last one. The one the keeper always lights alone. Nefer, stay with {PLAYER}.
> *(Sefu takes a breath. The screen is black. A tiny match-flare.)*
> **SEFU:** ...I'm doing it. I'm doing it!
> *(The lamp blazes. The whole corridor fills with gold light. Nefer barks and runs to Sefu.)*
> **SEFU:** Nefer! You came through the dark! For me!
> **SEFU:** Grandmother always said the guide is brave because someone is waiting at the end of the road.
> **SEFU:** I understand now. Thank you, {PLAYER}. I am ready to be challenged. Properly.
> **SEFU:** Come back to the Hall of Scales. We'll do this in front of everyone. Like a real pharaoh.

> *(Back at the Hall of Scales. Townsfolk gather.)*
> **SEFU:** People of Sunreed! The Pathfinder {PLAYER} challenges the Hall! Let the scales decide!
> **BATTLE:** Pharaoh Sefu
> - T1: Duatpup Lv 12, Duatpup "Nefer" Lv 14
> - T2: Duatpup Lv 23, Sandjackal Lv 24, Sandjackal "Nefer" Lv 26
> - T3: Ravenin Lv 35, Sandjackal Lv 35, Embalmor Lv 36, Embalmor "Nefer" Lv 38
> - T4: Kurozan Lv 47, Embalmor Lv 47, Sandjackal Lv 48, Anubix Lv 48, Anubix "Nefer" Lv 50
> **SEFU (if you win):** The scales have spoken! And... and I'm not even sad. That was amazing!
> **SEFU (if you lose):** The scales tip my way today. Do not be sad. Grandmother lost to me once too. On purpose, I think.
> **SEFU:** By the authority of the Hall, I give you the Scarab Seal.
> **SEFU:** The scarab rolls the sun across the sky every morning, in the old tales. It never gives up.
> **SEFU:** Also take this scroll. Shadow Ferry. Your Echo carries the foe across a river of dusk.
> **SEFU:** And gold leaf, for the shrines. Our jackals adore it. Nefer would eat it if I let him.
> **SEFU (if `PAN_SEAL_1`):** You beat Oracle Delphine too? She sent me a message. It was just the letter "Q."

**Result:** gets the Scarab Seal (Surf). Sets `PAN_SEAL_2`, `SEALS` +1. Span of Plumes opens. The Great Pyramid's lamps stay lit (Sandjackal Ascension landmark now reachable on all floors; see PAN-E02).

---

### PAN-C3: "The Saga Without an Ending"
**Type:** Chapter Master
**Where:** The Longhall and the Saga Wall, Skaldhall   **Trigger:** enter the Longhall   **Needs:** `PAN_SEAL_1`
**Reward:** **Rune Seal** (Climb), TM-scroll *Frostsong* (Frost), Bright Feather x5, 2,000 coins x tier, flag `PAN_SEAL_3`, `SEALS` +1

> *(A long wooden hall with a fire pit. Shields on the walls. A huge bearded man sits with a harp, not playing it. A Gleipup sleeps on his boot.)*
> **BJORN:** HAIL, TRAVELER! Sit! Warm yourself! Have some flatbread! Have two!
> **BJORN:** I am Bjorn, Skald of Skaldhall! A skald is a teller of sagas. The biggest voice in the north!
> **BJORN:** Tonight I would sing you a saga. The Saga of the Wolf Who Got Back Up.
> **BJORN:** But I cannot. For I have forgotten how it ENDS!
> *(He sobs into his beard. Dramatically. The Gleipup pats his boot.)*
> **BJORN:** The ending was carved on the Saga Wall. Every skald reads it before the winter song.
> **BJORN:** Then three nights ago... pfft. The last three rune stones went blank. White as new snow.
> **BJORN:** A saga without an ending is like a cup of cocoa with no bottom! It just goes on, and you get wet!
> **{PLAYER} chooses:**
> - "Can the runes be found?" → **BJORN:** "Every carving leaves a rubbing! The old skalds kept copies on the Span."
> - "Make up a new ending?" → **BJORN:** "HA! Bold! Maybe, one day. But first, let me remember the old one."
> **BJORN:** My apprentices hid rune rubbings in three cairns along the Span of Runes. Bring them back!

*(Find 3 rune rubbings in cairns on the Span of Runes. Cairn 2 is guarded by a trainer; cairn 3 is under a sleeping wild Chainfang (battle optional; Offering a Bright Feather lets you take it without a fight).)*

> *(Back at the Saga Wall. {PLAYER} presses the rubbings to the blank stones. Runes glow blue.)*
> **BJORN:** Yes. YES! Here it is. Listen!
> **BJORN:** *"The wolf was bound, and bound again. Three times the chain held fast."*
> **BJORN:** *"But each time he rose, his heart grew strong. And the fourth time, the chain broke."*
> **BJORN:** That is how the old saga ends. Not with anger. With getting back up.
> *(He wipes his eyes.)*
> **BJORN:** Now I can sing again! But a skald must test the listener. You want my Seal? Earn it in song!
> **BJORN:** By which I mean battle. Skalds call everything a song. Breakfast is a song.
> **{PLAYER} chooses:**
> - "Sing it, Bjorn!" → **BJORN:** "HAAAAAIL! *(He strums one very loud chord.)*"
> - "After breakfast." → **BJORN:** "Wise! The song of breakfast cannot be rushed." *(ends)*
> **BATTLE:** Skald Bjorn
> - T1: Gleipup Lv 13, Gleipup "Snorri" Lv 15
> - T2: Thundram Lv 25, Chainfang Lv 25, Chainfang "Snorri" Lv 27
> - T3: Stormhorn Lv 36, Chainfang Lv 36, Fenrisk Lv 37, Fenrisk "Snorri" Lv 39
> - T4: Stormhorn Lv 48, Fenrisk Lv 48, Raikram Lv 49, Ragnarow Lv 49, Ragnarow "Snorri" Lv 51
> **BJORN (if you win):** A GLORIOUS DEFEAT! The skalds will sing of it! Mostly me. Loudly.
> **BJORN (if you lose):** Get back up, little wolf! It's in the saga! Come again!
> **BJORN:** The Rune Seal. Carved by my own hand. The rune for "journey." Or "pancake." Same rune.
> **BJORN:** And Frostsong, a scroll. It's a cold wind with a tune in it. Your foes will shiver and hum.
> **BJORN:** Those Redactor fools blanked my wall, and they blanked the Saga Wall's oldest names too.
> **BJORN:** Someone wants the north to forget its songs. Well. The north is very, very loud.

**Result:** gets the Rune Seal (Climb). Sets `PAN_SEAL_3`, `SEALS` +1. Bjorn now tells the full wolf saga on request (unlocks PAN-E05).

---

### PAN-C4: "The Day the Wind Stopped"
**Type:** Chapter Master
**Where:** The Wind Temple, Featherstep   **Trigger:** enter the Wind Temple   **Needs:** `PAN_SEAL_2`
**Reward:** **Plume Seal** (Glide), TM-scroll *Sky Serpent Coil* (Gale), Honeycomb x5, 2,000 coins x tier, flag `PAN_SEAL_4`, `SEALS` +1

> *(A stepped temple at the cliff edge, wide open to the sky. Kites lie limp on the stones. A young woman in a feather cape sits very still, listening.)*
> **ITZEL:** Shh. Listen with me, please.
> *(Silence. No wind at all.)*
> **ITZEL:** Do you hear it? Neither do I. That is the problem.
> **ITZEL:** I am Itzel, keeper of the Wind Temple. In Featherstep, we say the wind sweeps the road for the rain.
> **ITZEL:** Without wind, no clouds come. Without clouds, no rain for the maize terraces.
> **ITZEL:** And tomorrow is the Kite Day. The children have been building kites for a month.
> **ITZEL:** I used to think the wind was something I kept. Now I wonder if it was something I borrowed.
> **{PLAYER} chooses:**
> - "Where did it go?" → **ITZEL:** "Three wind chimes hang on the Span of Plumes. All three have gone silent."
> - "Can I help?" → **ITZEL:** "You already are. You came up all those steps. Sit. Breathe. Then go."
> **ITZEL:** The chimes call the wind to the temple. Without them it wanders off and naps somewhere.
> **ITZEL:** I think the Spinnip took them. The little wind Echoes that blow in from other Realms.
> **ITZEL:** They are not bad. They just love shiny, jingly things. Like my nephew.

*(Find 3 wind chimes on the Span of Plumes. Each is held by a wild Spinnip that zips away. Offer Honeycomb and it drops the chime. Or battle it.)*

> **SPINNIP:** *Fwip-fwip-fwip!* *(It spins in a circle, then drops the chime and spins away.)*
> *(Return the chimes. Itzel hangs them in the temple arches. A breath of air. Then a gust. The kites lift.)*
> **ITZEL:** There. Hear it now? Like a flute in the stones.
> *(Children run past with kites, cheering.)*
> **ITZEL:** The wind came back because someone went to look for it. That is how it is with most things.
> **ITZEL:** Now. The Wind Temple tests every Pathfinder. Not to see how strong you are.
> **ITZEL:** To see if you can bend without breaking. Like a reed. Like a kite string.
> **{PLAYER} chooses:**
> - "I'm ready." → **ITZEL:** "Then let the wind decide who flies!"
> - "Not yet." → **ITZEL:** "Then sit with the wind a while. It's good company." *(ends)*
> **BATTLE:** Priestess Itzel
> - T1: Spinnip Lv 13, Hootlet Lv 13, Spinnip Lv 15
> - T2: Twisterdevil Lv 25, Strateowl Lv 25, Twisterdevil Lv 27
> - T3: Twisterdevil Lv 36, Dashadillo Lv 36, Whirlspin Lv 37, Whirlspin Lv 39
> - T4: Whirlspin Lv 48, Aegowl Lv 48, Spindash Lv 49, Cyclonemaw Lv 49, Raikram Lv 51
> **ITZEL (if you win):** You flew. Even when I pushed. Beautiful.
> **ITZEL (if you lose):** Even the eagle lands sometimes. Rest your wings and come back.
> **ITZEL:** The Plume Seal. With it, your Echo can catch the wind and **Glide** from high ledges.
> **ITZEL:** Here in Pantheos, you can glide between the floating districts. Mind the clouds. They're soft but rude.
> **ITZEL:** And a scroll: Sky Serpent Coil. In our oldest tales, the great feathered serpent brings wind and learning.
> **ITZEL:** Abuela Xochitl at the Sun Pyramid can tell you more. She knows the serpent's story best.

**Result:** gets the Plume Seal (Glide). Sets `PAN_SEAL_4`, `SEALS` +1. With all 4 Pantheos Seals, the Sovereign Crest quests open (PAN-T1, PAN-T2) once `PAN_SHARD` is set.

---

## 6. Main missions: the Redactor plot

**The plan of Admin Oblivia:** erase the carved names on the Sky Bridge and in the temples so that Pantheos forgets its old stories. When nobody remembers them, the Sovereigns weaken, and she can lift the Legend Taleshard from the Horizon Altar. Oblivia grew up as an acolyte in the Hall of Many Voices, buried under rules: which lamp first, which step to bow on, which song for which day. She thinks the old stories *are* the rules. If they're gone, she thinks, everyone will finally be free.

### PAN-M03: "The Blank Inscriptions"
**Type:** Main
**Where:** Sunreed riverbank, Span of Reeds   **Trigger:** enter Sunreed for the first time   **Needs:** `PAN_MET_SELENE`
**Reward:** Fine Ink x5, flag `PAN_M03_DONE`

> *(A row of carved stone markers by the river. Two Redactor grunts dab at them with big rubber-tipped Erasers. The carvings go white.)*
> **GRUNT A:** Rub, rub, rub. Gone. Next!
> **GRUNT B:** This one's a picture of a boat. Do we erase boats?
> **GRUNT A:** We erase EVERYTHING old. Admin's orders. Boats included.
> **GRUNT B:** Aw. I liked the boat.
> *(An old fisherman shouts from the reeds.)*
> **OLD FISHERMAN AMUN:** Stop that! My father's name was on that stone! And his mother's!
> **GRUNT A:** Uh oh. A witness. And... a Pathfinder? Redact them!
> **BATTLE:** Redactor Grunt A (Hootlet Lv 9 / Strateowl 22 / Strateowl 33 / Aegowl 45)
> **BATTLE:** Redactor Grunt B (Duatpup Lv 10 / Duatpup 22, Sandjackal 23 / Sandjackal 34 / Embalmor 46)
> **GRUNT B (defeated):** I told you we should've skipped the boat one.
> **GRUNT A:** Retreat! To the Bridge! Admin Oblivia will know what to do!
> *(They run. Amun touches the blank stone.)*
> **AMUN:** Forty years I've walked past this stone. I never read it closely. Now I can't.
> **AMUN:** Funny, isn't it. You don't know you love a thing until it goes white.
> **AMUN:** Here. My grandson left these Inks in my boat. He'd want a Pathfinder to have them.
> **AMUN:** And Pathfinder? The grey hoods went toward the Keystone Arch. Something bad is up there.

**Result:** sets `PAN_M03_DONE`. Blank stones in Sunreed can be restored later with Ink once `PAN_SHARD` is set.

### PAN-M04: "The Bridge of Forgotten Names"
**Type:** Main
**Where:** The Keystone Arch, Sky Bridge   **Trigger:** go up the Keystone stairs   **Needs:** `PAN_M03_DONE` and any 1 Pantheos Seal
**Reward:** Ichor Ink x3, flag `PAN_M04_DONE`, Sage battle

> *(The tallest arch. Wind howls. Half the railing is white and blank. A figure in long robes stands at the top, with black bars sewn across her sleeves. She's holding a lantern without a flame.)*
> **OBLIVIA:** Another visitor to the Keystone. You should bow on the third step. And again on the ninth.
> **OBLIVIA:** That is what they would tell you. That is what they told me. Every day. For twelve years.
> **OBLIVIA:** I am Admin Oblivia. And I am done bowing.
> **{PLAYER} chooses:**
> - "You're erasing people's stories!" → **OBLIVIA:** "I am erasing their chains. You will thank me one day."
> - "Why do you hate them?" → **OBLIVIA:** "Hate? No. I knew them too well. That is worse."
> **OBLIVIA:** In the Hall of Many Voices, every story came with a rule. Light this lamp first.
> **OBLIVIA:** Sing this song on that day. Never run on the steps. Never ask why.
> **OBLIVIA:** When the old stories are forgotten, there will be no more rules. Only blank sky. Freedom.
> **OBLIVIA (if `EDMUND_KNOWN`):** Edmund understands. He has lost something too. We will not stop.
> **OBLIVIA (if not `EDMUND_KNOWN`):** The Editor understands. He has promised me an empty sky. We will not stop.
> **OBLIVIA:** But I will not battle a child on the Keystone. That is beneath the dignity of a... former acolyte.
> *(She steps backward off the edge. Everyone gasps. She drifts down on a wide grey cloak like a falling leaf, into the clouds.)*
> **OBLIVIA (fading):** Go home, Pathfinder. This is not your story.

*(Footsteps on the stairs. A purple hoodie. A pen behind one ear.)*

> **SAGE:** PLOT TWIST! Was that a Redactor Admin doing a cool cloak-jump? I missed it! Ugh!
> **SAGE:** Hey, {PLAYER}. Fancy meeting you in the sky. Literally the sky. This place is wild.
> **SAGE (if `INTERLUDE_1_DONE`):** ...I'm doing better. {RIVAL_STARTER} is all colored in again. See? Every line.
> **SAGE (if `INTERLUDE_1_DONE`):** I'm not gonna lose to a Redactor again. Starting with beating you. Warm-up.
> **SAGE (if not `INTERLUDE_1_DONE`):** I caught an owl! Look! I named it Professor Hoots. It judges me. I love it.
> **SAGE:** So. Highest bridge in six Realms, wind blowing, dramatic sky. You know what this needs.
> **{PLAYER} chooses:**
> - "A battle." → **SAGE:** "A BATTLE! Yes! Great minds, Snoozles!"
> - "A snack." → **SAGE:** "Snack AFTER. Battle FIRST. Rules of rivalry, Snoozles."
> **BATTLE:** Rival Sage
> - T1: Hootlet "Professor Hoots" Lv 13, {RIVAL_STARTER} Lv 15
> - T2: Strateowl "Professor Hoots" Lv 25, Chainfang Lv 24, {RIVAL_STARTER} Lv 27
> - T3: Aegowl "Professor Hoots" Lv 36, Chainfang Lv 35, Antlerkin Lv 35, {RIVAL_STARTER} Lv 39
> - T4: Wisdomhelm "Professor Hoots" Lv 48, Fenrisk Lv 47, Grovestag Lv 47, Sandjackal Lv 47, {RIVAL_STARTER} Lv 51
> *( {RIVAL_STARTER} uses its stage matching the level, per the Prologue file.)*
> **SAGE (if you win):** WHAT. Professor Hoots, did you see that? ...He's judging me. Of course he is.
> **SAGE (if you lose):** HA! Sky-high victory! Okay, I'll stop. No, I won't. SKY-HIGH VICTORY!
> **SAGE:** Okay, real talk. That Admin lady. She looked... sad? Like, mad-sad. Not mean-sad.
> **SAGE:** My sister gets that look sometimes. Right before she says something she doesn't mean.
> **SAGE:** Anyway! Here. I bought too much Ichor Ink. Don't tell anyone I'm nice.
> *(Sage runs off down the Span of Lanterns.)*
> **SAGE:** Race you to the next Seal! Plot twist: I'm already winning!

**Result:** sets `PAN_M04_DONE`. Selene calls on the Pageturner (if `PAN_MET_SELENE`, call PAN-PT-SEL1, see Section 13).

### PAN-M05: "Six Names for the Sun"
**Type:** Main
**Where:** All six districts   **Trigger:** report to Selene after PAN-M04   **Needs:** `PAN_M04_DONE`
**Reward:** Name-Rubbing Scroll (key item, holds 6 names), flag `PAN_M05_DONE`

> **SELENE:** You met her. Oblivia. I remember her. She lit the lamps in this hall when she was small.
> **SELENE:** She always lit them in perfect order. I never once asked her if she liked doing it.
> **SELENE:** I think that may be my fault, a little. Let it be written.
> **SELENE:** She is erasing the oldest names first: the names each district gave to the sun.
> **SELENE:** Every culture here told the sun's story its own way. A chariot. A boat. A falcon. A wheel.
> **SELENE:** Those six names hold up the Keystone Arch. If all six fade, the Horizon Altar will fall open.
> **SELENE:** And the Legend Taleshard will be hers to take.
> **SELENE:** Take this scroll. Find the six sun-carvings, one in each district. Rub each name onto the scroll.
> **SELENE:** If they are already blank, ask the people. A name that is still spoken can be carved again.

*(Six short stops. In each district the sun-carving is half-faded. The player speaks to a local who still remembers the story, then rubs the carving.)*

> **Delphos Rise, POTTER IONE:** The sun rides a golden chariot across the sky. My mother painted it on every jar.
> **Sunreed, OLD FISHERMAN AMUN:** The sun sails a boat by day, and a night-boat through the dark. Every dawn it comes home.
> **Skaldhall, BJORN:** The sun rides fast because two wolves chase it, in the old saga! HA! It always gets away!
> **Jade Moon Terraces, ASTRONOMER MEI LIN:** Our old tale says there were once ten suns, and an archer saved the world from the heat. Now one sun is plenty.
> **Glenmorrow, HARPER AOIFE:** In Glenmorrow we sing the sun's wheel. Round and round, the year turns, the light comes back.
> **Featherstep, ABUELA XOCHITL:** The sun climbs the sky like a warrior climbs the temple steps. Each morning, he rises again.
> *(At the last carving, the scroll glows gold.)*
> **NARRATOR:** Six names for the sun, and all of them true in their own way.

*(Return to Concordia. The ground shakes. Overhead the Keystone Arch goes dark.)*

> **SELENE:** No. We are too late. She has finished from the other side.
> **SELENE:** The Horizon Altar is open. {PLAYER}, quickly, to the Keystone!

### PAN-M06: "The Eclipse at the Altar"
**Type:** Main
**Where:** Horizon Altar, Keystone Arch   **Trigger:** end of PAN-M05   **Needs:** `PAN_M05_DONE`
**Reward:** flag `PAN_M06_DONE`

> *(The sky is wrong: sun and stars at the same time. On the Altar, Solarchon and Nyxarion are bound in grey Blackout Ink, frozen half-way to sketches. Oblivia holds the golden Legend Taleshard.)*
> **OBLIVIA:** You came. Of course you came. You are the kind who follows the rules of heroes.
> **OBLIVIA:** Look at them. The Sun Above, the Night Below. Grand, aren't they? Rules, with wings.
> **SOLARCHON:** *(a low roar, like a furnace far away)*
> **NYXARION:** *(a soft chime, like stars ringing)*
> **{PLAYER} chooses:**
> - "Let them go!" → **OBLIVIA:** "I will. When there's nothing left of them to hold."
> - "They're not rules. They're stories." → **OBLIVIA:** "...Stories that told me how to stand. How to speak. How to be."
> **OBLIVIA:** Watch closely, Pathfinder. This is what freedom looks like.
> *(She lifts the Taleshard. Blank paper spreads across the Keystone. Then she vanishes in a swirl of grey ink.)*
> **OBLIVIA (echoing):** If you want it back, come down to where the forgetting lives. If you dare.
> *(Selene arrives, breathless.)*
> **SELENE:** The Lethe Cistern. In the old Greek tales, Lethe was a river. Drink from it, and you forget.
> **SELENE:** Below Concordia there are old water-halls named for it. Sealed for a hundred years.
> **SELENE:** I will hold the Spans together as long as I can. Go. And {PLAYER}... be kind to her if you can.
> **SELENE:** I wasn't. Not enough.

**Result:** sets `PAN_M06_DONE`. Pantheos begins to fade (the sky goes pale, some NPCs speak in short, faded lines). The Lethe Cistern opens when the player also has any 3 Pantheos Seals; until then, Selene says: "The Cistern's door is sealed by old runes. A third Seal will open it."

### PAN-M07: "The Lethe Cistern"
**Type:** Main (dungeon)
**Where:** The Lethe Cistern, under Concordia   **Trigger:** enter the Cistern door   **Needs:** `PAN_M06_DONE`, 3 Pantheos Seals
**Reward:** **Legend Taleshard**, Gilded Ink x5, Lethe Lantern (key item), flag `PAN_SHARD`, `SHARDS` +1

*(Dungeon: three flooded halls. The water is still and silver. Walking in "forgetful water" makes the map blank until you light a lantern. The player finds the Lethe Lantern in Hall 1 and relights 6 lamps. Grunts patrol.)*

> **GRUNT (Hall 1):** Who are you? Who am I? I've been down here too long. I forgot my lunch AND my name.
> **BATTLE:** Redactor Grunt (Gleipup Lv 11 / Chainfang 24 / Chainfang 35 / Fenrisk 47)
> **GRUNT (defeated):** Oh! Right! I'm Dave! Thank you! I'm going home!
> **GRUNT (Hall 2):** Admin Oblivia says down here, nobody has to remember anything. It's very relaxing.
> **GRUNT (Hall 2):** ...Too relaxing. I forgot how to be scared of you. Let's battle!
> **BATTLE:** Redactor Grunt (Hootlet Lv 11, Duatpup 11 / Strateowl 24, Sandjackal 24 / Aegowl 35, Sandjackal 35 / Aegowl 47, Embalmor 47)
> **GRUNT (Hall 3, guarding the door):** Last door. Please don't make me fight. Okay, I'll fight. Sorry.
> **BATTLE:** Redactor Grunt (Chainfang Lv 13, Mortarabbit 13 / Chainfang 25, Mortarabbit 25 / Fenrisk 36, Jadehare 36 / Fenrisk 48, Jadehare 48)
> **GRUNT (defeated):** She's in the Lamp Room. She's... trying to light the lamps out of order. She can't do it.

> *(The Lamp Room. A dark round hall with a hundred unlit lamps. Oblivia stands in the center with the Taleshard and an unlit taper.)*
> **OBLIVIA:** I came down here to be free of the order. First lamp, second lamp, third.
> **OBLIVIA:** And now I stand here and I cannot light even one. Because I don't know which one I WANT.
> **OBLIVIA:** All my life, someone told me. Now nobody tells me. And it's... very quiet.
> **{PLAYER} chooses:**
> - "Light the one you like." → **OBLIVIA:** "Like? I don't... I've never..."
> - "Give back the Taleshard." → **OBLIVIA:** "Then the rules come back. All of them."
> **OBLIVIA:** No. I won't go back. If you want the Legend Taleshard, take it from me. As heroes do.
> **BATTLE:** Admin Oblivia
> - T1: Chainfang Lv 18, Sandjackal Lv 18, Strateowl Lv 19, Chainfang Lv 20
> - T2: Sandjackal Lv 28, Strateowl Lv 28, Mortarabbit Lv 29, Chainfang Lv 30
> - T3: Embalmor Lv 39, Aegowl Lv 39, Jadehare Lv 40, Fenrisk Lv 41
> - T4: Anubix Lv 51, Wisdomhelm Lv 51, Lunarch Lv 52, Gadgebat Lv 51, Ragnarow Lv 53
> **OBLIVIA (if you win):** ...You fought like someone who chose to be here. Nobody told you to.
> **OBLIVIA (if you lose):** Go home, Pathfinder. ...No. Come back. I want to see if you will.
> *(She holds out the Taleshard. Her hand shakes.)*
> **OBLIVIA:** Take it. I don't want it. I thought I would. I wanted a blank sky.
> **OBLIVIA:** But a blank sky is just another rule. "Nothing here." "Nothing allowed."
> **{PLAYER} chooses:**
> - "Stories aren't rules. They're gifts." → **OBLIVIA:** "...A gift. You can keep a gift. Or share it. Or put it on a shelf."
> - "You can make new stories." → **OBLIVIA:** "New ones. Next to the old ones. Is that allowed? ...Don't answer. I know."
> *(Oblivia picks up one taper. She walks to a lamp near the back, a crooked little one, and lights it.)*
> **OBLIVIA:** That one. I always liked that one. It's crooked. It was always last.
> **OBLIVIA:** Thank you, Pathfinder. I won't say I was wrong. Not yet. But I was... unfinished.
> **OBLIVIA:** The Editor will be angry. Let him be. I have a lot of lamps to think about.
> *(She walks into the dark, not running. The hundred lamps light themselves, one by one, in no order at all.)*

> *(The Keystone Arch. {PLAYER} sets the Legend Taleshard on the Horizon Altar. Gold light floods the sky. Solarchon and Nyxarion shake off the grey ink.)*
> **SOLARCHON:** *(Its roar is warm now, like sunlight on stone. The carvings of the Bridge refill, name by name.)*
> **NYXARION:** *(Stars spill from her cloak and fall like snow over Concordia.)*
> **NARRATOR:** Every name on the Sky Bridge returned. And a few new ones, carved in a careful, crooked hand.
> *(A small golden copy of the Taleshard floats down from the Altar into {PLAYER}'s hands.)*
> **SELENE:** A Taleshard Echo. The Sovereigns are trusting you with a reflection of the Legend Taleshard.
> **SELENE:** An Echo can hold it. Some Echoes from other Realms grow stronger for carrying it, I'm told.
> **SELENE:** And {PLAYER}... the Sovereigns watched you today. When you are ready, they may test you.
> **SELENE:** Win all four Seals of Pantheos, and the old storyteller on the Steps will tell you how.

**Result:** gets the Legend Taleshard (returned to the Altar) and the **Taleshard Echo (Legend)** (holdable item). Sets `PAN_SHARD`, `SHARDS` +1. Pantheos is restored. If `SHARDS` now = 2, 4 or 6, the next Interlude triggers on leaving through the Rift Gate. Oblivia can be found later (post-Interlude III) lighting lamps in the Hall of Many Voices (see PAN-N, Concordia).

---

## 7. Sage's second appearance and Lexa's cameo

### PAN-M08: "Sage at the Sun Pyramid"
**Type:** Main (rival scene)
**Where:** Foot of the Sun Pyramid, Featherstep   **Trigger:** enter Featherstep after `PAN_SHARD`   **Needs:** `PAN_SHARD`
**Reward:** 3 Grand Tonics (healing items; Sage's "apology snacks"), flag `PAN_SAGE_2`

> *(Sage sits on the bottom step of the Sun Pyramid, tossing a pebble. Professor Hoots sits on their head.)*
> **SAGE:** Hey. You got the Taleshard back. I heard. Everyone heard. The sky literally lit up.
> **SAGE:** I was on the other side of the Bridge, fighting a grunt named Dave. He kept forgetting his own moves.
> **SAGE:** So I kind of didn't help at all. Cool. Cool cool cool.
> **{PLAYER} chooses:**
> - "You helped on the Keystone." → **SAGE:** "I battled you. That's not help, that's a hobby."
> - "It's not a contest." → **SAGE:** "Everything's a contest when your sister is Lexa."
> **SAGE:** Abuela Xochitl says this pyramid has three hundred and sixty-five steps. One for every day.
> **SAGE:** I climbed it twice to see if she was right. She was. I'm so tired.
> **SAGE:** Hey. That Admin lady. Did you... did she turn out okay?
> **SAGE:** ...Good. I'm glad. Some people just need someone to not give up on them.
> **SAGE:** Here, take these. I bought them before I knew you'd win. They're apology snacks.
> **SAGE:** For what? For being me. Plot twist: I'm working on it.

### PAN-M09: "The Watcher on the Span of Plumes"
**Type:** Main (Lexa cameo)
**Where:** Span of Plumes, at dusk   **Trigger:** cross the Span of Plumes at dusk after `PAN_SEAL_2`   **Needs:** `PAN_SEAL_2`
**Reward:** none (flag `PAN_LEXA_SEEN`)

> *(The sun sets. A tall figure in a long dark coat leans on the railing, watching the gold sky. A large Echo shape rests beside her, hidden in shadow.)*
> **LEXA:** ...
> **LEXA:** The sun always comes back. People forget that, at dusk.
> **{PLAYER} chooses:**
> - "Who are you?" → **LEXA:** "Someone who has stood on this bridge before."
> - "Do you know Sage?" → **LEXA:** *(A long pause.)* "Tell them to eat breakfast."
> **LEXA:** The Admin here isn't the dangerous one. The one she works for is.
> **LEXA:** Keep your Echoes close. The quiet stories are the ones that bite.
> *(Wind gusts. When {PLAYER} looks back, she is gone. One black feather spins down.)*

---

## 8. The Sovereigns: legend, Crests and Trials

### PAN-N-LEGEND: "The Story of the Sun Above and the Night Below"
**Type:** NPC lore
**Where:** Storyteller's Steps, Concordia   **Trigger:** talk to Old Kallias   **Needs:** none

> **OLD KALLIAS:** Sit, sit. My knees are older than the Bridge, but my stories are older than my knees.
> **OLD KALLIAS:** When the first stories were written, the sky was one great blank page. No day. No night.
> **OLD KALLIAS:** People were confused. When do we sleep? When do we plant? When do we have breakfast?
> **OLD KALLIAS:** So two Echoes were born from the very first sky stories. Solarchon, the Sun Above.
> **OLD KALLIAS:** A falcon-lion of light, with a bronze mirror for a face. Where it flew, it was day.
> **OLD KALLIAS:** And Nyxarion, the Night Below. A moth-serpent with a cloak of every star.
> **OLD KALLIAS:** Where she flew, the world rested, and dreamed, and counted the stars.
> **OLD KALLIAS:** They argued for a thousand years. "My hour is better!" "No, mine is!"
> **OLD KALLIAS:** Until they found the Horizon. The one place where day and night touch, twice a day.
> **OLD KALLIAS:** They agreed to share it. Dawn and dusk. And there they set the Legend Taleshard.
> **OLD KALLIAS:** So you see, child: the heart of Pantheos is not the sun. Not the night.
> **OLD KALLIAS:** It's the agreement. Ha! That always surprises people.
> **OLD KALLIAS (if `PAN_SHARD` and `PAN_SEAL_1`-`4`):** And now you want to meet them properly. I can tell. You have Seal-shine on you.
> **OLD KALLIAS:** The Sun Above tests only those who carry its Crest. The Night Below, the same.
> **OLD KALLIAS:** The Sun Crest is a bronze mirror. The Night Crest is woven from stories. Go find them.

### PAN-T1: "Trial of the Sun Above"
**Type:** Sovereign
**Where:** Crest: all six districts. Trial: the Noon Dais, Keystone Arch   **Trigger:** talk to Old Kallias with all 4 Seals   **Needs:** `PAN_SEAL_1`-`4`, `PAN_SHARD`
**Reward:** **Sun Crest**; Pact with **Solarchon** (Lv 60), flag `PAN_PACT_SOLARCHON`, `PACTS` +1

**Finding the Sun Crest: "The Mirror's Journey."** The Bronze Mirror lies dull on the Noon Dais. It must catch noon light in all six districts.

> *(On the Noon Dais, a dull bronze disc.)*
> **NARRATOR:** The mirror is cold and cloudy. Around its rim, words: *"I shine only when I have seen the whole sky."*
> **TUTORIAL:** Visit each district's sun-carving at noon (12:00-12:59) and hold up the mirror.

| District | At noon | Line |
|---|---|---|
| Delphos Rise | Light hits the Oracle's Spring | **DELPHINE:** "The mirror shows... you, holding a mirror. Very deep." |
| Sunreed | Light runs down the river | **SEFU:** "The river is a road of gold! Grandmother would love this!" |
| Skaldhall | Light melts one icicle on the Saga Wall | **BJORN:** "THE SUN! In SKALDHALL! Quick, everyone outside! It won't last!" |
| Jade Moon Terraces | Light fills the observatory dome | **MEI LIN:** "I study the moon, but I suppose the sun deserves a visit." |
| Glenmorrow | Light shines through the Standing Stones | **HARPER AOIFE:** "Through the stones, right to the heart of the circle. Like the old builders planned." |
| Featherstep | Light climbs the Sun Pyramid's steps | **ITZEL:** "Watch the steps light up. One by one. Like the serpent's shadow climbing down." |

> *(The mirror blazes. It is the Sun Crest.)*

**The Trial (special rule: must be won at noon).**
> *(Noon. The Noon Dais. The sky turns white-gold. Solarchon lands, mirror-face blazing.)*
> **SOLARCHON:** *(A roar that sounds like a thousand bells.)*
> **NARRATOR:** The Sun Above has seen your journey across its sky. Now it wishes to see you shine.
> **TUTORIAL:** Sovereign Trial: you must win before the clock passes 12:59. If the hour ends, Solarchon flies off. Return another day.
> **TUTORIAL:** Each turn counts as 5 in-game minutes. You have 12 turns.
> **BATTLE:** Sovereign Solarchon (Lv 60). Its *Noon Blaze* gets stronger each turn.
> **IF YOU WIN:** *(Solarchon bows its great head. Its mirror shows {PLAYER}'s face, golden.)*
> **NARRATOR:** "Shine, but share the sky." The Pact is signed.
> **IF TIME RUNS OUT:** *(The bell strikes one. Solarchon rises into the sun.)* **NARRATOR:** "Return when the sun is high."
> **IF YOU LOSE:** **NARRATOR:** "The sun sets on every day. And rises on the next. Try again."

**Result:** sets `PAN_PACT_SOLARCHON`. Solarchon joins at Lv 60.

### PAN-T2: "Trial of the Night Below"
**Type:** Sovereign
**Where:** Crest: Pantheos's storytellers. Trial: the Starwell   **Trigger:** talk to Old Kallias with all 4 Seals   **Needs:** `PAN_SEAL_1`-`4`, `PAN_SHARD`
**Reward:** **Night Crest**; Pact with **Nyxarion** (Lv 60), flag `PAN_PACT_NYXARION`, `PACTS` +1

**Finding the Night Crest: "Six Bedtime Stories."** Nyxarion's Crest is a cloth of stars woven from bedtime stories. Six storytellers each tell one, after dark (20:00 or later). Each story adds a star.

> **POTTER IONE (Delphos Rise):** Once, a curious girl opened a jar she was told not to. Out flew every trouble. But at the bottom was Hope. So she kept it.
> **AMUN (Sunreed):** Every night, the sun's boat sails through the dark river under the world. It meets monsters and wins. That's why morning comes. Don't worry about the dark, child.
> **BJORN (Skaldhall):** *(whispering, for once)* The world began between fire and ice. And the first thing that woke there... was a cow. Licking salt. HA! True story!
> **MEI LIN (Jade Moon Terraces):** On the moon, a rabbit pounds herbs in a mortar, making medicine for anyone who needs it. Look up. You can see its ears.
> **HARPER AOIFE (Glenmorrow):** A boy cooked a salmon for his teacher and burned his thumb. He sucked it, and suddenly knew all the wisdom in the world. Be careful with fish.
> **ABUELA XOCHITL (Featherstep):** The feathered serpent went down to the land below and came back with the treasures of the old world. From them, with great care, people were made.
> *(The sixth star appears. A cloth of night shimmers in {PLAYER}'s hands. It is the Night Crest.)*

**The Trial (special rule: must be won at midnight).**
> *(Midnight. The Starwell, a round shaft of pure night under the Keystone. Nyxarion rises, her cloak full of galaxies.)*
> **NYXARION:** *(A sound like wind chimes in deep water.)*
> **NARRATOR:** The Night Below has heard your six stories. Now she asks for the seventh: your own.
> **TUTORIAL:** Sovereign Trial: you must win between 00:00 and 00:59. Each turn is 5 in-game minutes. 12 turns.
> **BATTLE:** Sovereign Nyxarion (Lv 60). Her *Starfall Veil* hides your moves' names until you pick them.
> **IF YOU WIN:** *(Nyxarion wraps {PLAYER} in a cloak of stars for a moment. Then the stars become a page in the Lorebook.)*
> **NARRATOR:** "Rest, and dream, and come back." The Pact is signed.
> **IF TIME RUNS OUT:** *(Nyxarion fades into the dawn-grey.)* **NARRATOR:** "The night is long. But not this long. Return at midnight."
> **IF YOU LOSE:** **NARRATOR:** "Even the night lets you sleep and try again."

**Result:** sets `PAN_PACT_NYXARION`. With both Pacts and both in the party, each takes its **Eclipse Form** in battle.

---

## 9. Paragon Egg quest

### PAN-P: "The Feathered Serpent's Mosaic"
**Type:** Paragon
**Where:** Sun Pyramid, Featherstep, and all six districts   **Trigger:** talk to Abuela Xochitl at the Sun Pyramid   **Needs:** `PAN_SEAL_2` (Span of Plumes open)
**Reward:** **Paragon Egg (Quetzlet)**, flag `PAN_PARAGON_EGG`. One per save file.

> *(At the foot of the Sun Pyramid, an old woman sits by a huge mosaic wall made of feathers and green stone. Half of it is blank white.)*
> **ABUELA XOCHITL:** Come, mijo, come, mija. Sit with an old woman. Your legs will thank you. The steps will not.
> **ABUELA XOCHITL:** This is the mosaic of the feathered serpent. My family has cared for it for many lifetimes.
> **ABUELA XOCHITL:** In the oldest stories, the feathered serpent brought the wind, and the knowledge of planting and of books.
> **ABUELA XOCHITL:** A teacher. A wind. A sky full of feathers. That is how my grandmother told it.
> **ABUELA XOCHITL:** And then the grey-hooded ones came with their erasers. Five feathers, gone. Like they were never there.
> **ABUELA XOCHITL:** The mosaic is not just pretty, child. Behind it sleeps a jade egg. It wakes only when the serpent is whole.
> **ABUELA XOCHITL:** Each feather was a gift from one of our neighbors across the Bridge. A sign of friendship.
> **ABUELA XOCHITL:** If you can ask them for new ones, maybe the serpent will remember itself.
> **{PLAYER} chooses:**
> - "I'll ask them." → **ABUELA XOCHITL:** "Good. Asking is the hardest part. People love to be asked."
> - "Why five?" → **ABUELA XOCHITL:** "Five neighbors. The sixth feather is ours. Featherstep never forgets its own."

*(The player visits five districts. Each gives a feather after a small task.)*

> **Delphos Rise — POTTER IONE:** A feather for the mosaic? Hm. Only if you can carry this jar to the Agora without dropping it. *(minigame: walk without running)* "Not a crack! Here: an owl's grey feather."
> **Sunreed — SEFU:** For Abuela Xochitl? Of course! The Hall of Scales keeps a feather for honesty. Answer me truly: are you having fun? *(any answer)* "The scales say: true! Take it. It's a heron's plume."
> **Skaldhall — BJORN:** A FEATHER? I have a whole raven's cape! *(He pulls one feather. The cape falls apart.)* "...I have a raven's feather. Singular. Now."
> **Jade Moon Terraces — MEI LIN:** The crane is our bird of long life. I keep one feather in my star charts. For bookmarks. Please take it. I'll use a noodle.
> **Glenmorrow — HARPER AOIFE:** Our swan feather? Only if you sing with me. *(A short rhythm minigame on the harp.)* "Lovely! A bit loud. Here you are."

> *(Back at the mosaic. {PLAYER} places five feathers. Abuela Xochitl places the last, a long green quetzal plume, with both hands.)*
> **ABUELA XOCHITL:** Six feathers. Six neighbors. One serpent.
> *(The mosaic glows. Wind spirals out of the wall. A jade egg rolls gently into Abuela's lap.)*
> **ABUELA XOCHITL:** Ay, look at it. Warm as fresh tortillas.
> **ABUELA XOCHITL:** This egg is meant for you. I can tell. It's wiggling toward your hands.
> **ABUELA XOCHITL:** Walk with it. Talk to it. Let it hear the wind. When it is ready, it will hatch.
> **ABUELA XOCHITL:** And one day, when your serpent is grown long and proud, bring it to the top of the Sun Pyramid at dawn.
> **ABUELA XOCHITL:** In the morning light, a serpent's shadow climbs these steps. Your Echo will know what to do.

**Result:** gets the **Paragon Egg**. Sets `PAN_PARAGON_EGG`. Hatches into **Quetzlet** (Gale) after 7,000 steps. The Sun Pyramid summit is the Featherwyrm Ascension landmark (see PAN-E07).

---

## 10. Side quests

### PAN-S01: "The Hammer That Hums"
**Type:** Side (evolution item)
**Where:** The Rune Forge, Skaldhall   **Trigger:** talk to Smith Ingrid   **Needs:** `PAN_SEAL_1`
**Reward:** **Storm Hammer** (evolves Stormhorn into Raikram), 1,500 coins

> *(A forge glowing blue, not orange. A short, strong woman with soot on her nose bangs a tiny hammer on an anvil. Nothing happens.)*
> **INGRID:** Hmph. Hmph! HMPH.
> **INGRID:** Oh. A visitor. I'm Ingrid. I make hammers. Little ones. For thunder-goats.
> **INGRID:** In the old sagas, the thunder god's goats pulled his chariot, and his hammer made the thunder.
> **INGRID:** So the goat Echoes here love a good hammer. A Stormhorn holding a Storm Hammer becomes something mighty.
> **INGRID:** But a Storm Hammer has to hum. Mine won't hum! It just goes "tonk."
> *(Tonk.)*
> **INGRID:** See? Tonk. A shameful sound.
> **INGRID:** I need three things. Thunder-iron from the Span of Runes, after a storm.
> **INGRID:** A spark caught in a jar, from a Volt Echo's battle. And a good, loud song.
> **{PLAYER} chooses:**
> - "A song?" → **INGRID:** "Hammers like music. Everyone knows that. Ask Bjorn. He's basically a song with a beard."
> - "On it." → **INGRID:** "Good. Don't come back with 'tonk.'"

*(Step 1: After a thunderstorm on the Span of Runes, a glowing lump appears in a cairn. Step 2: Win a battle in which any Volt move is used; a spark fills the jar. Step 3: Bring Bjorn to the forge.)*

> **BJORN:** You want a FORGE SONG? Ingrid! You should have said!
> **INGRID:** I did say. Four times.
> **BJORN:** *(singing)* "OH, the hammer goes up, and the hammer comes down, and the thunder rolls ALL over town!"
> *(Ingrid strikes. BRRRMMMMM. The hammer hums like a distant storm.)*
> **INGRID:** ...It hums. It HUMS!
> **INGRID:** Take it. Give it to a Stormhorn when it's ready. Then stand back. Way back.
> **BJORN:** I wrote that song just now. It will be sung for a thousand years. Or until lunch.

### PAN-S02: "The Feather on the Scales"
**Type:** Side (evolution item)
**Where:** Sunreed, Hall of Scales and market   **Trigger:** talk to Scribe Meri outside the Hall   **Needs:** `PAN_M03_DONE`
**Reward:** **Feather of Truth** (evolves Embalmor into Anubix), Gold Leaf x5

> *(A young scribe with ink-stained fingers paces outside the Hall.)*
> **MERI:** Oh, oh, oh. This is a disaster. A small one. But mine.
> **MERI:** I am Meri, scribe of the Hall. Someone has broken the festival water jar, and three people are blaming each other.
> **MERI:** In the old Egyptian stories, the heart was weighed against a feather. The feather of truth and balance.
> **MERI:** We keep that story in the Hall. When people argue, we try to find the truth kindly.
> **MERI:** Can you talk to them? You're new. They'll tell you more than they'd tell me.

*(Talk to three suspects in the market.)*

> **BAKER HENU:** I didn't break it! I was baking! Look, flour on everything. Even on my eyebrows.
> **GOATHERD TAWY:** It wasn't me! My goats were with me. Well. Most of my goats.
> **LITTLE PANEB (age 7):** I wasn't anywhere. I was nowhere. I was asleep. In the jar room. No, I wasn't.
> **{PLAYER} chooses who to talk to again:**
> - Paneb → **PANEB:** "...I wanted to see my face in the water. I leaned too far. It went *crash.* I'm sorry."
> - Tawy → **TAWY:** "Okay, one goat was missing. But it was napping on my roof all day. Ask anyone."
> - Henu → **HENU:** "Flour, child. I have alibis made of flour."
> *(After Paneb tells the truth:)*
> **MERI:** Thank you for telling us, Paneb. That was very brave. Braver than breaking a jar.
> **PANEB:** Am I in trouble?
> **MERI:** You'll help me make a new jar. That's all. Clay is very fun.
> *(A soft white feather drifts down from the ceiling of the Hall and lands in Meri's hand.)*
> **MERI:** Oh! The Hall gives one only when the truth is told gently. I've never seen it happen.
> **MERI:** You should have it, {PLAYER}. A wise jackal Echo would be honored to hold it.

### PAN-S03: "Two Potters, One Kiln"
**Type:** Side (evolution item)
**Where:** Potters' Row, Delphos Rise   **Trigger:** talk to Potter Ione or Potter Kostas   **Needs:** none
**Reward:** **Olive Branch** (evolves Aegowl into Wisdomhelm), Olive Sprig x5

> *(Two shops face each other. Two potters glare across the street.)*
> **IONE:** Don't buy from him. His jars wobble.
> **KOSTAS:** Don't buy from HER. Her jars are boring. They just sit there being jars.
> **IONE:** That is what jars are FOR, Kostas.
> **KOSTAS:** We used to share the big kiln on the hill. Then she painted the sun's chariot with FOUR horses.
> **IONE:** It has four horses! Every jar for a hundred years has four horses!
> **KOSTAS:** It has as many horses as I feel like! That's art!
> **IONE:** Pathfinder. Please. Settle this. Count the horses on the old jar in the Agora.

*(The Agora jar is faded; the horses can't be counted. Talk to Oracle Delphine.)*

> **DELPHINE:** The number of horses? Hm. Let me look in the mist.
> **DELPHINE:** I see... a jar. I see horses. I see two potters who miss sharing a kiln.
> **DELPHINE:** The mist doesn't care how many horses. Tell them that. Exactly that.
> *(Return to Potters' Row.)*
> **{PLAYER} chooses:**
> - "The Oracle says you miss each other." → **IONE:** "...Well. The hill IS lonely." **KOSTAS:** "I talk to my clay. It doesn't answer."
> - "It has four AND it has as many as you like." → **KOSTAS:** "...Both? Can it be both?" **IONE:** "It's a story. Of course it can."
> **IONE:** In the old tales, the olive branch was a sign of peace. Here. Take this branch from my tree.
> **KOSTAS:** It's from MY tree. Her tree is the same tree. It's on the line between our gardens.
> **IONE:** ...It's OUR tree.
> **KOSTAS:** Our tree. Fine. Take it, Pathfinder. Give it to a wise owl. Owls like peace. They like quiet.

### PAN-S04: "The Peach That Ripens Once"
**Type:** Side (evolution item)
**Where:** The Peach Orchard, Jade Moon Terraces   **Trigger:** talk to Granny Chen   **Needs:** none
**Reward:** **Elixir Peach** (evolves Jadehare into Lunarch), Osmanthus Blossom x5, 1,000 coins

> *(Terraced orchards under round lanterns. An old woman with a cane taps a peach tree. A Mochibun sits in her basket.)*
> **GRANNY CHEN:** Young one! You are just in time to be useful. Hah!
> **GRANNY CHEN:** My great-grandmother planted this tree. It gives one peach. Only one. Once in a long while.
> **GRANNY CHEN:** In the old tales, the peaches of long life grew in a garden in the sky.
> **GRANNY CHEN:** And the moon rabbit used them in its medicine. That's what we say here. Is it true? It's a nice story.
> **GRANNY CHEN:** This year the peach is nearly ripe. But there are three problems.
> **GRANNY CHEN:** One: the crows. Two: my knees. Three: the Redactors put a blank spot on the tree's name-tag, so it is forgetting to ripen.

*(Step 1: Chase off 3 pecking Fledgedge from the branches (battle or Offer a Bright Feather). Step 2: Carry water from the moon pool up three terraces. Step 3: Ask Astronomer Mei Lin to re-paint the tree's name-tag; she writes it in her best brush hand.)*

> **MEI LIN:** The tree's name? "Patience." Her great-grandmother named it that. Of course she did.
> *(The name-tag glows. The single peach turns rosy gold.)*
> **GRANNY CHEN:** Look at it! Like a little sunrise.
> **GRANNY CHEN:** I'm too old to need it. And my Mochibun is too small for it. You take it.
> **GRANNY CHEN:** When your jade hare is grown, give it this. It will remember the moon.
> **GRANNY CHEN:** And bring your grandparents peaches sometimes. Not magic ones. Normal ones. They'll like it.

### PAN-S05: "The Riddle-Stone of the Crossroads"
**Type:** Side
**Where:** Concordia, the Six-Way Crossroads   **Trigger:** read the stone lion statue   **Needs:** `PAN_OFFERINGS_LEARNED`
**Reward:** Ichor Ink x10, Gilded Ink x2, title "Riddle-Solver" on the Trainer Card

> *(A great stone statue of a lion with folded wings. Its eyes glow when you approach. It is a statue, not an Echo.)*
> **RIDDLE-STONE:** *(rumbling)* TRAVELER. ANSWER FIVE RIDDLES, AND I WILL OPEN MY TREASURE.
> **RIDDLE-STONE:** FAIL, AND... I WILL BE VERY DISAPPOINTED. QUIETLY. FOR A HUNDRED YEARS.
> **RIDDLE 1:** WHAT WALKS ON FOUR LEGS IN THE MORNING, TWO AT NOON, AND THREE IN THE EVENING?
> - "A person (baby, adult, elder with a cane)." → ✓
> - "A table." → **RIDDLE-STONE:** "TABLES DO NOT WALK. I HAVE CHECKED."
> **RIDDLE 2:** WHAT HAS A SPINE BUT NO BONES, PAGES BUT NO HOURS, AND A HUNDRED VOICES BUT NO MOUTH?
> - "A book." → ✓
> **RIDDLE 3:** I GROW SMALLER EVERY TIME YOU TELL ME TO THE WRONG PERSON. WHAT AM I?
> - "A secret." → ✓
> **RIDDLE 4:** WHAT CAN YOU KEEP AFTER YOU GIVE IT TO SOMEONE?
> - "Your word / a promise." → ✓
> - "A cold." → **RIDDLE-STONE:** "...TECHNICALLY. BUT NO."
> **RIDDLE 5:** WHAT IS OLDER THAN THE GODS' OLDEST TEMPLE, AND NEWER THAN THIS MORNING?
> - "A story." → ✓
> **RIDDLE-STONE:** CORRECT. ALL FIVE. YOU MAY PASS. I MEAN, YOU MAY HAVE THE TREASURE. NOBODY IS PASSING ANYWHERE. I'M A STATUE.
> *(A drawer slides out of the base.)*
> **RIDDLE-STONE:** I HAVE GUARDED THIS DRAWER FOR FIVE HUNDRED YEARS. IT IS INK. MOSTLY INK. AND A SANDWICH. DO NOT EAT THE SANDWICH.

*(Wrong answers can be retried. The riddles change after `PAN_SHARD`: a harder set of five, same reward again, once.)*

### PAN-S06: "The High Archon's Pageturner"
**Type:** Side
**Where:** Hall of Many Voices, Concordia   **Trigger:** talk to Selene after `PAN_SEAL_1`   **Needs:** `PAN_MET_SELENE`, `PAN_SEAL_1`
**Reward:** 3,000 coins, Exp Scroll x2 (an Echo that reads one gains a level), Selene becomes a Pageturner contact

> **SELENE:** {PLAYER}. A delicate matter. The drawer is still beeping.
> *(She opens a drawer. Inside: a Pageturner covered in 412 notifications.)*
> **SELENE:** I have led six districts through floods, storms and one very long argument about soup.
> **SELENE:** I cannot make this thing stop saying "Update available."
> **{PLAYER} chooses:**
> - "Press 'Update.'" → **SELENE:** "That simple? It feels like a trap. Very well. Let it be written."
> - "Turn it off and on." → **SELENE:** "...Off. And on. Like the sun. How poetic. How irritating."
> *(The Pageturner chimes. 411 messages. All from Oracle Delphine. All of them just say "Q.")*
> **SELENE:** Oh, Delphine. She is trying so hard.
> *(Minigame: teach Selene three things: answer a call, send a message, put it on silent.)*
> **SELENE:** I have done it. I have sent a message. To you. It says "Greetings from the High Archon."
> **SELENE:** Did it arrive? It arrived. Splendid. I will now never stop doing this.
> **SELENE:** Take these scrolls. And my thanks. And I suppose I will call you sometimes. Gently.

### PAN-S07: "The Ballgame of the Winds"
**Type:** Side
**Where:** The Ballcourt, Featherstep   **Trigger:** talk to Coach Yaretzi   **Needs:** `PAN_SEAL_2`
**Reward:** TM-scroll *Rubber-Ball Bounce* (Brawl), Bright Feather x5, Honeycomb x5

> *(A long stone court with sloped walls and a stone ring high on one side. Kids bounce a big rubber ball with their hips, laughing.)*
> **YARETZI:** Hey! New player! You want in on the Ballcourt Cup?
> **YARETZI:** People have played the ballgame here for a very, very long time. Some places still play it today.
> **YARETZI:** No hands, no feet. Hips only! Get the ball through the stone ring and you win the whole thing.
> **YARETZI:** Nobody's done that in a hundred years. Ha! Usually you just win on points.
> **YARETZI:** For Pathfinders, the Cup is a battle gauntlet. Beat my three best players, then me.
> **BATTLE:** Player Tenoch (Spinnip T1 Lv 12 / Twisterdevil 24 / Twisterdevil 35 / Whirlspin 47)
> **TENOCH (defeated):** My hips are fine. My pride is bruised.
> **BATTLE:** Player Citlali (Hootlet Lv 12, Fawnling 12 / Strateowl 24, Antlerkin 24 / Aegowl 35, Antlerkin 35 / Aegowl 47, Grovestag 47)
> **CITLALI (defeated):** Okay, okay. You can play on my team next time.
> **BATTLE:** Player Itzcoatl (Duatpup Lv 13, Gleipup 13 / Sandjackal 25, Chainfang 25 / Embalmor 36, Fenrisk 36 / Anubix 48, Ragnarow 48)
> **ITZCOATL (defeated):** You're too good. Is it the shoes? It's the shoes.
> **BATTLE:** Coach Yaretzi (Spinnip Lv 14, Hootlet 14 / Twisterdevil 26, Strateowl 26 / Whirlspin 37, Aegowl 37 / Cyclonemaw 49, Wisdomhelm 49)
> **YARETZI (if you win):** Through the ring! Well, not really. But it FELT like through the ring!
> **YARETZI:** You've got it. You've really got it. Come play on Kite Day. Bring snacks.

### PAN-S08: "The Harper's Dawn Song"
**Type:** Side (evolution aid)
**Where:** Glenmorrow, the Harper's Cottage and the Standing Stones   **Trigger:** talk to Harper Aoife   **Needs:** `PAN_SEAL_1`
**Reward:** **Dawn Bell** (key item: rings when dawn begins, anywhere in the Realms; helps with Grovestag and Featherwyrm), Honeycomb x10

> *(A cottage by a stone circle. Ivy, beehives and a harp by the door.)*
> **AOIFE:** Well now, a stranger! Come in out of the mist. Tea? There's always tea. Glenmorrow runs on tea.
> **AOIFE:** I'm Aoife, harper of Glenmorrow. Every dawn I play the Waking Song by the Sacred Oak.
> **AOIFE:** The old stories say the stags of the forest come to listen. And the oak listens too.
> **AOIFE:** But my song has gone missing. Not the harp. The tune. Someone blanked my music sheets.
> **AOIFE:** The tune was carved on the Standing Stones long ago, in the old notch-letters. One line per stone.
> **AOIFE:** Find the four stones that still hum, and bring me their notes.

*(At four of the Standing Stones, a short rhythm minigame plays a phrase. The other stones are blank.)*

> **AOIFE:** That's it! That's all of it! Oh, I nearly cried. I'm crying a little. It's the tea.
> *(At dawn, the player can watch Aoife play by the Sacred Oak. Two Antlerkin come out of the trees to listen.)*
> **AOIFE:** Take this little bell. It's from my grandmother. It rings on its own when the night turns to dawn.
> **AOIFE:** The stag Echoes love the dawn at the Oak. A Grovestag that grows there at first light... oh, you'll see.

### PAN-S09: "The Two Lamplighters"
**Type:** Side (redemption)
**Where:** Hall of Many Voices, Concordia   **Trigger:** enter the Hall after Interlude III   **Needs:** `PAN_SHARD`, `INTERLUDE_3_DONE`
**Reward:** Ichor Ink x10, Oblivia's Taper (held item: the holder can't be made to forget a move; blocks moves that copy or disable), flag `PAN_OBLIVIA_REDEEMED`

> *(Evening. The hundred lamps of the Hall. A woman without black bars on her robes stands with a taper. Selene stands beside her.)*
> **SELENE:** {PLAYER}. Look who came back.
> **OBLIVIA:** Don't make it a ceremony, Archon. There are already too many ceremonies.
> **OBLIVIA:** ...Hello, Pathfinder. I heard what happened in the Cutting Room.
> **OBLIVIA (if `EDMUND_KNOWN`):** Edmund used us all. He used me. I let him. Because he promised quiet.
> **OBLIVIA:** I came to light the lamps. Selene says I can light them in any order I like.
> **SELENE:** As long as they're lit. That's the only rule. I've been told I have too many rules.
> **OBLIVIA:** You do.
> **SELENE:** I do.
> **OBLIVIA:** Help me? It's a lot of lamps. And I'd like to see which ones you choose.
> *(Minigame: light 10 lamps in any order. Every order works. Oblivia comments on a few.)*
> **OBLIVIA (lamp 1):** That one? Bold.
> **OBLIVIA (lamp 5):** Ha. That was my second-favorite.
> **OBLIVIA (lamp 10, the crooked one):** ...You left it for last. Of course you did.
> **OBLIVIA:** I used to think the old stories were walls. I think now they're more like these lamps.
> **OBLIVIA:** You don't have to light all of them. But it's nice when someone does.
> **OBLIVIA:** Take my taper. I carried it for twelve years. I'd like to carry something lighter now.
> **SELENE:** Let it be written: Oblivia, lamplighter, by her own choice.
> **OBLIVIA:** Don't write it down. ...Fine. Write it down.

---

## 11. Evolution quests

### PAN-E01: "The Bridgewarden's Highest Arch"
**Type:** Evolution
**Where:** Keystone Arch, Sky Bridge   **Trigger:** talk to Bridgewarden Hector   **Needs:** `PAN_MET_SELENE`
**Reward:** information; Hector becomes a Pageturner contact

> **HECTOR:** Halt! Sky Bridge Pass, please. ...Lovely. Very official. I'm Hector, chief Bridgewarden.
> **HECTOR:** Thirty years on this Bridge. I know every stone. Stone 4,112 wobbles. Don't step on it.
> **HECTOR:** You see the storm drums up here? Wind, thunder and cloud all meet on the Keystone.
> **HECTOR:** The thunder-ram Echoes, Raikram, they feel it. Old storm-folk say a Raikram that grows strong enough here...
> **HECTOR:** ...and I mean properly strong, level 55 and up, will become the greatest storm of all.
> **HECTOR:** Train it anywhere you like. But when it's ready to grow, do it here, on the Sky Bridge.
> **HECTOR:** Any Span counts. The Keystone's just the prettiest. And I get to watch. I love watching.

### PAN-E02: "Down the Lamplit Corridor"
**Type:** Evolution
**Where:** The Great Pyramid, Sunreed   **Trigger:** talk to Guard Tiye at the Pyramid door   **Needs:** none (lamps lit after PAN-C2 make all floors safe)
**Reward:** information

> **TIYE:** Stand straight, stranger. This is the Great Pyramid. Very old. Very big. Very echo-y.
> **TIYE:** *(whispering)* The jackal Echoes come here to grow. A Sandjackal that levels up inside becomes a jackal priest.
> **TIYE:** Any floor counts. The deeper the floor, the stronger the wild ones.
> **TIYE:** And little Duatpup? It grows at dusk, at level 17 or more. When the sky goes orange and purple.
> **TIYE (before PAN-C2):** The lower floors are dark right now. Our young pharaoh is working on that.
> **TIYE (after PAN-C2):** You lit the lamps with Pharaoh Sefu! The whole town is talking about it.

### PAN-E03: "The Moon-Calendar"
**Type:** Evolution
**Where:** Moon Pavilion Observatory, Jade Moon Terraces   **Trigger:** talk to Astronomer Mei Lin   **Needs:** none
**Reward:** **Moon-Calendar** (key item: shows the moon phase and the date of the next full moon), Mei Lin becomes a Pageturner contact

> *(A round tower with a brass telescope. Star charts everywhere. A young woman with ink on her glasses peers at the sky.)*
> **MEI LIN:** Shh! Oh, sorry. Hello. I'm Mei Lin. I chart the moon. All of it. Every night.
> **MEI LIN:** The moon has phases, you know. New, crescent, half, gibbous, full. Then back again.
> **MEI LIN:** It takes about a month. Here, the in-game calendar keeps the same rhythm. Look.
> *(She hands over a jade disc with a sliding moon.)*
> **MEI LIN:** A Moon-Calendar. It shows tonight's moon, and when the next full moon will rise.
> **MEI LIN:** Why does that matter? The rabbit Echoes! A Mortarabbit grows at night, at level 30 or more.
> **MEI LIN:** A Lunarch, the moon-palace hare, grows only under a full moon, at level 52 or more.
> **MEI LIN:** In the old tale, the rabbit lives in the moon's palace by a great cassia tree. So, of course, the full moon calls it.
> **MEI LIN:** I'll call you when a full moon is near. I call everyone. I'm very excited about the moon.

### PAN-E04: "The Winter Shrine"
**Type:** Evolution
**Where:** The Winter Shrine, Skaldhall   **Trigger:** talk to Weatherwife Sigrun   **Needs:** none
**Reward:** weather service (daily)

> *(A small shrine of ice on a hill above Skaldhall. An old woman with white braids sits wrapped in furs, knitting.)*
> **SIGRUN:** Hm. A southerner. Your nose is red. Good. That means you're alive.
> **SIGRUN:** I am Sigrun. I read the weather. Some days I nudge it. Only a little. Only when asked nicely.
> **SIGRUN:** You want a chained-wolf Echo to grow? A Chainfang needs a blizzard. Real snow, sideways.
> **SIGRUN:** And a young thunder-ram, a Thundram, needs a thunderstorm, at level 32 or more.
> **SIGRUN:** Leave an Offering in my bowl. A Bright Feather for snow. A Honeycomb for thunder.
> **SIGRUN:** Then I'll knit you a storm. *(click click click)* Takes about a minute. I'm fast.
> **{PLAYER} chooses:**
> - Offer a Bright Feather → **SIGRUN:** "Snow it is. Skaldhall snowfields, until sunset. Wrap up." *(Blizzard on the Skaldhall snowfields and Span of Runes until 18:00.)*
> - Offer Honeycomb → **SIGRUN:** "Thunder, then. Span of Runes. Don't hold anything metal. Except hammers." *(Thunderstorm on the Span of Runes until 18:00.)*
> - "Not now." → **SIGRUN:** "The weather will wait. It's very patient. Unlike me."
> **SIGRUN:** Once a day, mind. Even the sky needs a nap.

### PAN-E05: "The Wolf Who Got Back Up"
**Type:** Evolution
**Where:** The Longhall, Skaldhall   **Trigger:** ask Bjorn for the full saga   **Needs:** `PAN_SEAL_3`
**Reward:** Bjorn tracks Fenrisk's "chain count" for you

> **BJORN:** You want the WHOLE saga? Sit! Everyone, sit! The Pathfinder wants a saga!
> *(The hall goes quiet. Bjorn speaks softly, for once.)*
> **BJORN:** In the old tales, there was a wolf pup who grew and grew, until everyone was afraid of him.
> **BJORN:** So they tied him with a chain. He broke it. A bigger chain. He broke that too.
> **BJORN:** Then a ribbon, thin as a whisper, made of impossible things. And that one held.
> **BJORN:** Our Skaldhall version goes on a little differently. Here, the wolf Echo learns something.
> **BJORN:** It falls. Once. Twice. Three times. Each time, it's sure the chain has won.
> **BJORN:** Then it gets up, and wins a battle. And the chain just... breaks. Because it was never as strong as the wolf's heart.
> **BJORN:** So! If you have a Fenrisk: let it faint three times. In battles. Not on purpose, if you can help it.
> **BJORN:** Then win a battle with it. Any battle! And it will rise as a Ragnarow, giant and howling!
> **BJORN:** Come to me any time. I'll tell you how many falls it has had. I count everything. Ask me about flatbread.
> **BJORN (if asked later):** Your Fenrisk has fallen {COUNT} times. {COUNT < 3: "Not yet, little wolf." / COUNT ≥ 3: "Now WIN, and the chain breaks!"}

### PAN-E06: "Dawn at the Sacred Oak"
**Type:** Evolution
**Where:** The Sacred Oak, Glenmorrow   **Trigger:** talk to Oak-Keeper Rowan   **Needs:** none
**Reward:** information; Honeycomb x3

> *(A huge, ancient oak in a clearing. Birds in every branch. An old man in a green cloak sweeps fallen leaves.)*
> **ROWAN:** Mind the roots, friend. They were here first. So were the birds. So, frankly, was I.
> **ROWAN:** This is the Sacred Oak. In the old Celtic tales, the great oaks were wise. People met beneath them to settle quarrels.
> **ROWAN:** The fawn Echoes grow fast. A Fawnling becomes an Antlerkin at level 15.
> **ROWAN:** An Antlerkin must walk. 8,000 steps, leading your team. It learns the forest with its feet.
> **ROWAN:** Then it becomes a Grovestag. And a Grovestag... a Grovestag comes here at dawn.
> **ROWAN:** Level it up under these branches when the first light comes, and it becomes the Wildking.
> **ROWAN:** Aoife's bell rings at dawn, if you've got one. Saves you staying up all night. Not that I sleep.
> **ROWAN:** Here. Honey, from the hives by the Oak. The stags love it. So do I. Don't tell the stags.

### PAN-E07: "The Serpent's Shadow on the Steps"
**Type:** Evolution
**Where:** Summit of the Sun Pyramid, Featherstep   **Trigger:** climb the Sun Pyramid with a Featherwyrm in the party   **Needs:** `PAN_PARAGON_EGG`
**Reward:** Featherwyrm Ascension

> *(Dawn. 365 steps. At the top, the sun rises over the clouds. A long feathered shadow seems to ripple down the steps.)*
> **ABUELA XOCHITL (at the bottom, if she sees you climbing at night):** Ay, you're going up in the dark? Good. Go before dawn. Take a jacket.
> **NARRATOR:** At the top, the first light touches your Featherwyrm's feathers. The wind spirals around it.
> **TUTORIAL:** Level up your Featherwyrm here at dawn (05:00-06:59) and it Ascends into Sunserpent.
> **ABUELA XOCHITL (after, back at the bottom):** I saw it from down here. Like a sunrise with wings. Your grandmother would be proud.
> **ABUELA XOCHITL:** ...Or your grandfather. Whoever taught you to be kind. They'd be proud.

### Other Ascension tips (NPC hints)
| Echo | Hint given by | Line |
|---|---|---|
| Hootlet → Strateowl (Lv 16) | Owl-keeper Damon, Delphos Rise | "Owlets grow quick. Level 16, and they start reading everything." |
| Strateowl → Aegowl (20 wins) | Owl-keeper Damon | "A Strateowl studies battles. Win 20 with it, and it picks up a shield." |
| Wisdomhelm → Palladion (Max Bond + Lv 52) | Oracle Delphine (rematch) | "A wise general who loves you completely. Level 52. The mist shows marble and gold." |
| Mochibun → Mortarabbit (Max Bond) | Granny Chen | "This little one grows when it loves you completely. Feed it. Walk it. Talk to it." |
| Anubix → Scalesoul, Wildking → Cernunnox, Ragnarow → Worldmaw, Lunarch → Moonelixa | Old Kallias | "The greatest forms come with age and strength. Level 50, 52 or 54. No tricks. Just time." |

---

## 12. Route trainers (Sky Bridge Spans)

| Span | Trainer | Team (T1 / T2 / T3 / T4) | Before | Defeated |
|---|---|---|---|---|
| Laurels | Scholar Petra | Hootlet 9 / Strateowl 21 / Strateowl 32 / Aegowl 44 | "I've read about you! No, I haven't. I just like saying that." | "I'll read about this loss later. Thoroughly." |
| Laurels | Runner Nikos | Hootlet 10, Mochibun 10 / Strateowl 22, Mortarabbit 22 / Aegowl 33, Jadehare 33 / Aegowl 45, Jadehare 45 | "I run the whole Span every morning! Want to race? Battle first!" | "I'm going to run this off. Literally." |
| Reeds | Boatman Khafre | Duatpup 10 / Sandjackal 22 / Sandjackal 33 / Embalmor 45 | "My boat's parked. My battle isn't!" | "Sunk. Gently. Like a nice nap." |
| Reeds | Scribe Apprentice Nebet | Duatpup 9, Hootlet 9 / Sandjackal 21, Strateowl 21 / Embalmor 32, Strateowl 32 / Embalmor 44, Aegowl 44 | "I'll write down every move you make. In hieroglyph-doodles." | "I drew you as a lion. You earned it." |
| Runes | Shieldmaiden Astrid | Gleipup 11 / Chainfang 23 / Chainfang 34 / Fenrisk 46 | "Raise your shield! You don't have a shield? Raise your Echo!" | "Good fight! Let's have soup." |
| Runes | Snowball Kid Leif | Gleipup 9, Gleipup 9 / Chainfang 21, Gleipup 20 / Chainfang 32, Chainfang 32 / Fenrisk 44, Chainfang 44 | "Snowball fight! Wait, wrong game. Battle!" | "Okay, NOW snowball fight." |
| Lanterns | Lantern-Maker Wei | Mochibun 10 / Mortarabbit 22 / Jadehare 33 / Lunarch 45 | "Every lantern I make holds a wish. This one says 'win.'" | "My wish was wrong. My lanterns are still pretty, though." |
| Lanterns | Kite-Flyer Lan | Spinnip 10 / Twisterdevil 22 / Twisterdevil 33 / Whirlspin 45 | "The wind's back, and so am I!" | "My kite's tangled. So is my strategy." |
| Oaks | Bard Fergus | Fawnling 10 / Antlerkin 22 / Antlerkin 33 / Grovestag 45 | "A song for our battle! *strum* That's all I've got so far." | "A sad song, then. A short one." |
| Oaks | Beekeeper Niamh | Fawnling 11, Mochibun 10 / Antlerkin 23, Mortarabbit 22 / Grovestag 34, Jadehare 33 / Wildking 46, Jadehare 45 | "Mind the bees. Mind the battle. Mind your manners!" | "The bees are disappointed. Not in you. In me." |
| Plumes | Feather-Merchant Tlaloc | Spinnip 11, Hootlet 10 / Twisterdevil 23, Strateowl 22 / Whirlspin 34, Aegowl 33 / Cyclonemaw 46, Aegowl 45 | "Fine feathers! Finer battles! Pay with a win!" | "Here, a feather. For free. Don't tell my mother." |
| Keystone | Bridgewarden Calla | Strateowl 14 / Strateowl 26, Chainfang 26 / Aegowl 37, Fenrisk 37 / Wisdomhelm 49, Ragnarow 49 | "No running on the Keystone. Battling is fine." | "Good walking. Better battling." |

---

## 13. Pageturner contacts

### Oracle Delphine (after PAN-C1)
- **PAN-PT-DEL1:** "Hello? Is this the talking-stone? Is it on? ...{PLAYER}! The mist says: rain tomorrow. Bring a cloak. Also, I learned the button that makes the little smiling faces. I've sent you nine."
- **PAN-PT-DEL2 (after PAN-S06):** "Selene told me I sent her four hundred messages. I only meant to send one! The stone kept saying 'Q.' Is Q a prophecy? I don't think Q is a prophecy."
- **PAN-PT-DEL3 (rematch, after `PAN_SHARD`):** "I've been training. Without looking into the future at all! It's terrifying. Come to the Spring and battle me. I genuinely don't know who will win!"

### Astronomer Mei Lin (after PAN-E03)
- **PAN-PT-MEI1 (2 days before a full moon):** "It's Mei Lin! The full moon rises in two nights! Do you have a jade hare at level 52? No pressure. A little pressure. It's the MOON."
- **PAN-PT-MEI2 (on a full moon night):** "Look up. Right now. ...Isn't it lovely? Sorry. I just wanted someone to look at the same moon as me."
- **PAN-PT-MEI3 (night, any time):** "Did you know the moon is drifting away from the world very, very slowly? I don't like it. I'm writing it a letter."

### Bridgewarden Hector (after PAN-E01)
- **PAN-PT-HEC1:** "Hector here, from the Bridge. Stone 4,112 is still wobbling. Just thought you'd want to know. Over."
- **PAN-PT-HEC2 (thunderstorm day):** "Storm drums are rolling on the Keystone! If you've got a Raikram ready, now's a fine day to visit. Over."
- **PAN-PT-HEC3 (after `PAN_SHARD`):** "All the names are back on the Bridge. I walked the whole ring and read every one. Took all night. Worth it. Over."

### High Archon Selene (after PAN-M04 and PAN-S06)
- **PAN-PT-SEL1 (after PAN-M04):** *(If PAN-S06 not done: a long beep, then silence. Then a text: "GREETINGS. HOW DO I MAKE THE LETTERS SMALL.")*
- **PAN-PT-SEL2 (after PAN-S06):** "Greetings from the High Archon. This is a call. I am calling. Let it be written that I can call now. That is all. Goodbye."

---

## 14. NPC lines

### PAN-N: Concordia
| NPC | Lines |
|---|---|
| **Shrine Keeper Thea** | "Every shrine has a favorite gift. Like people! I like scones." / (after `PAN_SHARD`) "The names are back. I cried into the offering bowl. Don't tell the owls." |
| **Old Kallias** (storyteller) | See PAN-N-LEGEND. Repeat: "Another story? I have nine hundred. Pick a number." |
| **Ink Shop clerk Dora** | "Plain, Fine, Gilded and Ichor Ink! Offerings too. Honey's on sale. The owls are furious." |
| **Healing Inn keeper Basil** | "Rest your Echoes. The beds here are stuffed with cloud. Real cloud. Very soft. A bit damp." |
| **Gossip Phoebe** | "Did you hear? The Archon owns a Pageturner! She keeps it in a DRAWER. Like a sock!" |
| **Kid Theo** | "My dad says gods used to live in the sky. I said, 'We live in the sky.' He said, 'Eat your peas.'" |
| **Kid Ama** | "I'm from Sunreed and my best friend is from Skaldhall. We trade lunches. Flatbread for dates!" |
| **Tip-giver Hermia** | "Shrine riddles are easier if you know the old stories. Kallias on the Steps knows them all." |
| **Elder Ptolemy** | "In my day, we didn't have Pageturners. We had shouting. Very efficient." |
| **Traveler from Toonvale** | "*BOING!* Sorry. Habit. Everyone here talks so fancy. I said 'howdy' and a statue sighed." |
| **Acolyte Lysander** | "We light the Hall lamps every evening. (after Interlude III) Oblivia lights them now. Crooked one last." |
| **Redactor-watcher Selim** (before `PAN_SHARD`) | "I saw grey hoods near the old Cistern grate. I didn't follow. I'm brave, but in a sitting-down way." |
| **Oblivia** (after `PAN_OBLIVIA_REDEEMED`) | "Any order, Pathfinder. Any order you like. ...It still feels strange. Good strange." |

### PAN-N: Delphos Rise
| NPC | Lines |
|---|---|
| **Potter Ione** | (before S03) "Four horses. FOUR." / (after) "Kostas and I fired the kiln together today. He made a jar with eleven horses. It's... nice." |
| **Potter Kostas** | (before S03) "Art doesn't count horses!" / (after) "Ione painted a horse on MY jar. Just one. A little one. I'm keeping it forever." |
| **Owl-keeper Damon** | "Owls are wise, mostly. That one ate a pencil." (gives Hootlet/Strateowl hints) |
| **Olive farmer Chloe** | "Olive Sprigs for shrines? Take a few. The trees make more than we can eat." |
| **Philosopher Zeno** | "Is a Pathfinder still a Pathfinder if no one sees the path? ...Please say yes. I've been out here all day." |
| **Kid Iris** | "I asked the Oracle if I'd grow tall. She said 'Eat vegetables.' Is that a prophecy?" |
| **Healing Inn keeper Melina** | "Rest well. Our pillows are filled with laurel leaves. They smell like winning." |
| **Gossip Thalia** | "The Oracle couldn't see for SIX DAYS. She walked into a column. Twice. Same column." |
| **Theater-girl Xanthe** | "Tonight's play: a comedy AND a tragedy. You laugh, then you cry, then you laugh about crying." |

### PAN-N: Sunreed
| NPC | Lines |
|---|---|
| **Old Fisherman Amun** | (after `PAN_SHARD`) "My father's name is back on the stone. I read it out loud every morning now. The fish don't mind." |
| **Guard Tiye** | See PAN-E02. Repeat: "Stand straight. I'm watching your posture. And the Pyramid." |
| **Scribe Meri** | (after S02) "Paneb and I made a new jar. It's lumpy. It's the best jar in the Hall." |
| **Little Paneb** | (after S02) "I told the truth and nobody was mad! Well. A little mad. Then we made a jar!" |
| **Baker Henu** | "Fresh bread! Honey cakes! Flour on your boots, free of charge!" |
| **Goatherd Tawy** | "My goat is on the roof again. If anyone asks, she's 'an Echo of the sky.' She is not. She is a goat." |
| **Senet player Ahmose** | "Senet! The oldest board game on the river! I'll teach you. Fair warning: Pharaoh Sefu cheats. Adorably." |
| **Gossip Wab** | "The young pharaoh lit the last lamp ALONE. In the dark! My grandmother fainted. Happily." |
| **Ink Shop clerk Ren** | "Gold Leaf for the shrines, five a bundle. The jackal Echoes have very expensive taste." |
| **Pharaoh Sefu** (after C2) | "I've been practicing my royal voice. *Ahem.* WELCOME. ...Too loud? Nefer says too loud." |

### PAN-N: Skaldhall
| NPC | Lines |
|---|---|
| **Skald Bjorn** (after C3) | "Every night now, I sing the ending! HA! Sometimes twice. The neighbors are thrilled. I think." |
| **Smith Ingrid** | (after S01) "Hammers humming all day now. Tonk is banned in this forge." |
| **Weatherwife Sigrun** | See PAN-E04. Repeat: "Wind from the north, cocoa from the kitchen. That's the forecast." |
| **Rune-carver Ulf** | "I carve names on the Saga Wall. Carved one for my cat. She was not impressed." |
| **Kid Freya** | "I'm going to be a skald like Bjorn! I'm practicing being loud. HELLO!" |
| **Kid Erik** | "My Gleipup chewed through its ribbon again. It's a tradition. A very chewy tradition." |
| **Healing Inn keeper Gunnhild** | "Warm milk, fur blankets, and a fire. Your Echoes will snore like bears." |
| **Gossip Halla** | "Ingrid's hammer HUMS now. She hums back at it. They're very happy together." |
| **Fisherman Torvald** | "I fish through the ice. I've caught three fish and one boot. The boot fit!" |

### PAN-N: Jade Moon Terraces
| NPC | Lines |
|---|---|
| **Astronomer Mei Lin** | See PAN-E03. Repeat: "Tonight's moon is {PHASE}. That's a good moon. They're all good moons." |
| **Granny Chen** | (after S04) "The tree says 'Patience' again. So do I. To my grandchildren. Constantly." |
| **Mooncake baker Auntie Fang** | "Mooncakes! For the autumn moon festival, and also for Tuesdays." |
| **Calligrapher Bo** | "One brushstroke, done right, is worth a thousand done fast. That's why I'm always late." |
| **Kid Xiu** | "If you squint at the moon, you can see the rabbit. I've been squinting for an hour. I see a lot of things." |
| **Kid Jun** | "My Mochibun stole my dumpling. I'm not mad. I'm impressed." |
| **Healing Inn keeper Hua** | "Rest under our lanterns. Each one is a wish for good dreams." |
| **Tea seller Grandpa Liang** | "Osmanthus tea. It smells like autumn and good news." |
| **Gossip Mei-Mei** (not Mei Lin) | "Mei Lin called the WHOLE village about the full moon. At 3 AM. Very nice moon, though." |

### PAN-N: Glenmorrow
| NPC | Lines |
|---|---|
| **Harper Aoife** | (after S08) "Every dawn now, the Waking Song. The stags come. The tea's ready. Life's grand." |
| **Oak-Keeper Rowan** | See PAN-E06. Repeat: "The Oak's had a good century. Ask it how it's doing. It won't answer. Still polite to ask." |
| **Beekeeper Niamh** (after battle) | "Honey for the shrines! The bees work hard, so be grateful when you use it." |
| **Shepherd Dougal** | "Mist's thick today. Thick as porridge. Glenmorrow loves porridge." |
| **Kid Ciara** | "I found a four-leaf clover! Then a five-leaf one. I think I need to sit down." |
| **Kid Rory** | "Rowan says the oak is a thousand years old. I'm eight. I'm catching up!" |
| **Healing Inn keeper Brigid** | "Hearth's lit, kettle's on, and the beds are soft. Off you go to sleep." |
| **Gossip Maeve** | "Aoife cried into her tea when she got her song back. Rowan cried into his broom. Lovely day." |

### PAN-N: Featherstep
| NPC | Lines |
|---|---|
| **Priestess Itzel** (after C4) | "The wind is quiet today, but not gone. Quiet is different from gone. Remember that." |
| **Abuela Xochitl** | (after P) "How's my little serpent? Is it eating? Is it walking? Bring it to visit." |
| **Coach Yaretzi** | (after S07) "Kite Day's coming up! Hip-ball practice in the morning, kites in the afternoon." |
| **Cacao seller Don Mateo** | "Hot cacao, with a little chili and a lot of love! Careful, it's hot. And spicy. And amazing." |
| **Feather-mosaic apprentice Ixchel** | "I'm learning the mosaic from Abuela. One feather a day. It's going to take sixty years. I'm excited!" |
| **Kid Tonatiuh** | "I climbed all 365 steps! Then I had to climb down. Nobody told me about the down part." |
| **Kid Nayeli** | "My kite is a feathered serpent. It's very long. It's stuck in a tree. It's still beautiful." |
| **Healing Inn keeper Citla** | "Rest, traveler. The wind will sing you to sleep." |
| **Gossip Paloma** | "A Pathfinder brought the wind back! Then Bjorn from Skaldhall sent a letter saying he did it. He didn't." |
| **Terrace farmer Ehecatl** | "The rain's coming back now the wind's here. My maize says thank you. It told me. In corn language." |

---

## 15. Items and flags introduced in this file

| Thing | Kind | Where |
|---|---|---|
| Offering Pouch | Key item | PAN-M02 |
| Honeycomb, Olive Sprig, Bright Feather, Gold Leaf, Osmanthus Blossom | Offerings (consumable) | PAN-M02, Ink Shops, quest rewards |
| Sky Bridge Pass | Key item | PAN-M01b |
| Name-Rubbing Scroll | Key item | PAN-M05 |
| Lethe Lantern | Key item | PAN-M07 |
| Taleshard Echo (Legend) | Held item | PAN-M07 |
| Storm Hammer, Feather of Truth, Olive Branch, Elixir Peach | Evolution items | PAN-S01 to S04 |
| Moon-Calendar | Key item | PAN-E03 |
| Dawn Bell | Key item | PAN-S08 |
| Exp Scroll | Consumable (+1 level) | PAN-S06 |
| Grand Tonic | Healing item | PAN-M08 |
| Oblivia's Taper | Held item | PAN-S09 |
| Flags | `PAN_ARRIVED`, `PAN_OFFERINGS_LEARNED`, `PAN_MET_SELENE`, `PAN_SEAL_1`-`4`, `PAN_M03_DONE` to `PAN_M06_DONE`, `PAN_SHARD`, `PAN_SAGE_2`, `PAN_LEXA_SEEN`, `PAN_PARAGON_EGG`, `PAN_PACT_SOLARCHON`, `PAN_PACT_NYXARION`, `PAN_OBLIVIA_REDEEMED` | |

---

## 16. Evolution checklist

| Echo | Requirement | Where / how in this file |
|---|---|---|
| Bleatbolt → Thundram | Level 16 | Normal leveling |
| Thundram → Stormhorn | Level 32 during a thunderstorm | Weatherwife Sigrun calls a thunderstorm on the Span of Runes for a Honeycomb (PAN-E04) |
| **Stormhorn → Raikram** | **Storm Hammer** | Smith Ingrid's forge quest (PAN-S01) |
| **Raikram → Allthunder** | **Level 55 on the Sky Bridge** | Bridgewarden Hector, any Span or the Keystone (PAN-E01) |
| Duatpup → Sandjackal | Level 17 at dusk | Guard Tiye's hint (PAN-E02) |
| **Sandjackal → Embalmor** | **Level up inside the Great Pyramid** | Great Pyramid dungeon, lit in PAN-C2; Guard Tiye (PAN-E02) |
| **Embalmor → Anubix** | **Feather of Truth** | Scribe Meri's honest-jar quest (PAN-S02) |
| Anubix → Scalesoul | Level 50 | Normal leveling (Old Kallias hint) |
| Hootlet → Strateowl | Level 16 | Owl-keeper Damon hint |
| Strateowl → Aegowl | Win 20 battles | Owl-keeper Damon hint |
| **Aegowl → Wisdomhelm** | **Olive Branch** | Two Potters, One Kiln (PAN-S03) |
| Wisdomhelm → Palladion | Max Bond + Level 52 | Oracle Delphine hint |
| Mochibun → Mortarabbit | Max Bond | Granny Chen hint |
| Mortarabbit → Jadehare | Level 30 at night | Astronomer Mei Lin (PAN-E03) |
| **Jadehare → Lunarch** | **Elixir Peach** | The Peach That Ripens Once (PAN-S04) |
| **Lunarch → Moonelixa** | **Level 52 under a full moon** | Astronomer Mei Lin's Moon-Calendar and full-moon calls (PAN-E03, PAN-PT-MEI1/2) |
| Gleipup → Chainfang | Level 18 | Normal leveling |
| **Chainfang → Fenrisk** | **Level up in a blizzard** | Weatherwife Sigrun calls a blizzard for a Bright Feather (PAN-E04) |
| **Fenrisk → Ragnarow** | **Faint 3 times, then win** | Skald Bjorn's saga and fall-counter (PAN-E05; saga set up in PAN-C3) |
| Ragnarow → Worldmaw | Level 54 | Normal leveling |
| Fawnling → Antlerkin | Level 15 | Oak-Keeper Rowan hint (PAN-E06) |
| Antlerkin → Grovestag | Walk 8,000 steps leading | Oak-Keeper Rowan hint (PAN-E06) |
| **Grovestag → Wildking** | **Level up at the Sacred Oak at dawn** | Sacred Oak landmark (PAN-E06); Dawn Bell from PAN-S08 helps |
| Wildking → Cernunnox | Level 50 | Normal leveling |
| Quetzlet → Plumeserp → Featherwyrm | Level 30, Level 45 | Hatched from the Paragon Egg (PAN-P) |
| **Featherwyrm → Sunserpent** | **Level up at dawn atop the Sun Pyramid** | Paragon quest landmark (PAN-P, PAN-E07) |
| Sunserpent → Quetzalcoron | Level 70 | Normal leveling |
| Solarchon / Nyxarion | Pacts; Eclipse Forms with both in party | PAN-T1, PAN-T2 |
| Pebblox line (Capeworth) | Taleshard Echo (Legend) | Given in PAN-M07 |

---

## 17. The Expanded Pantheos: new Echoes, NPCs, quests and gear

This section adds the **50 new Echo families** from the expansion roster (`tools/expansion/pantheos.py`, `ROSTER.md` after the original Pantheos lines) to the realm. It adds new places, new people, 29 side quests, 13 evolution quests, an optional 5-part Redactor arc and the new **Wardrobe** (wearable gear) system.

Everything in Sections 1 to 16 still stands. Nothing here changes the main story. A player can ignore all of it and still finish Pantheos.

### 17.1 Respect rule for the expansion

The expansion brings in stories that are still honored today: Hindu, Yoruba, Shinto (Japanese), Hawaiian and wider Polynesian, Andean and Akan traditions. That needs extra care.

- **No god walks around as a character.** The Echoes are guardian animals that carry a deity's sacred animal, symbol or story beat. Keepers *tell about* the gods. Nobody plays one.
- **Keepers are dignified.** Temple keepers, teachers, navigators and weavers are wise, kind and a little funny about *people and technology*, never about their faith.
- **Living traditions are spoken of in the present tense.** Keepers say things like "Many families honor her today," not "people used to believe."
- **No sacred garments as gear.** Wardrobe items come from Pantheos's own invented customs (the Laurel Games, the Hall's archivists, the Skiff pilgrims), from ancient myths no longer practiced, or from everyday crafts given as gifts (a woven poncho, a navigator's practice compass). Nothing worn in a real worship service is gear.
- **Places are visited as guests.** On the Lotus Steps, guests leave their shoes at the bottom step. On the volcano, nobody takes stones away. On Thousand-Gate Hill, nobody runs through the gates. The game shows these as good manners, never as jokes or penalties.
- **Myths are retold gently.** Where an old myth has a fight or a punishment, the keepers tell the kind version, or the game offers a gentler new ending ("In the old tale, a hero fought her. Here, we try something new.").

### 17.2 The Wayfarer Isles

> **NARRATOR:** Pantheos always had six districts. But the sky is bigger than six.
> **NARRATOR:** Far below the Sky Bridge, small temple-isles drift in the Outer Clouds.
> **NARRATOR:** Their pilgrims visited Concordia for a hundred years. Now the isles themselves have come close.

A new dock, **Pilgrim Pier**, opens on the west edge of Concordia after `PAN_MET_SELENE`. The **Cloud Skiff**, a little sailboat with a cloud-cotton sail, carries the player to the Wayfarer Isles. No travel move is needed. Wild levels on every isle use the same tier table as the rest of Pantheos (Section 1).

#### New map

| Place | Kind | Tradition | What's here | Opens |
|---|---|---|---|---|
| **Pilgrim Pier** | Dock (Concordia) | All | Cloud Skiff (Captain Junia), the **Twofold Arch** (Roman nod), the Robing Room (Wardrobe-keeper Calliope) | `PAN_MET_SELENE` |
| **The Lotus Steps** | Isle | Hindu | A white riverside stair-temple, the Banyan Grove, the Library of Many Leaves, the Bell Spire | Cloud Skiff, `PAN_MET_SELENE` |
| **Sweetwater Bend** | Isle | Yoruba | A golden sweet river through green forest, the River Shrine, the Ironpath Forest and its smithy, the Blue Lagoon where the river meets the sea | Cloud Skiff, `PAN_MET_SELENE` |
| **Thousand-Gate Hill and Ebb Cove** | Isle | Japanese (Shinto) | A path of red gates up a rice-terraced hill to a small fox-guarded shrine; Ebb Cove fishing harbor below | Cloud Skiff, `PAN_MET_SELENE` |
| **Hookstone Atoll and Ember Crown** | Isle | Hawaiian and Polynesian | A ring-shaped island and lagoon, the Canoe House, and Ember Crown, a young volcano with fern forests | Cloud Skiff, any 2 Pantheos Seals |
| **Birchwood Hollow** | Isle | Slavic folklore | A white birch forest, the wooden Storyhouse, the Firebird Glade, the Hut Clearing | Cloud Skiff, any 2 Pantheos Seals |
| **The Condor Terraces** | Isle | Andean (Inca and Quechua) | Green farming terraces up a mountain, the Weavers' Yard, the stone cairn on the High Pass, alpaca meadows | Cloud Skiff, any 2 Pantheos Seals |
| **The Lapis Ziggurat** | Isle | Mesopotamian | A stepped tower of blue-glazed brick with seven gates, winged-bull guardian statues, the Tablet House | Cloud Skiff, any 3 Pantheos Seals |
| **The Saltdeep** | Dungeon | Babylonian nod | Two great pools under the Ziggurat, one salt and one sweet, where the first ocean sleeps | PAN-M12 (expansion arc) |

#### New spots in the old districts

| Spot | District | What it's for |
|---|---|---|
| **The Foam Steps** | Delphos Rise, below Potters' Row | Sea-cliff pools. Foamfoal line. PAN-S14 |
| **The Laurel Ground** | Delphos Rise, beside the Laurel Agora | Running track and wrestling ring. The Laurel Games, PAN-S12 |
| **The Shield Ruins** | Delphos Rise, rocky end of the Olive Terraces | A fallen temple porch. Gorgling line. PAN-E11 |
| **The River Gauge** | Sunreed riverbank | Stone steps that measure the river. Floodwatcher Nakht calls rain, PAN-S19 |
| **The River Nursery** | Sunreed, beside the Healing Inn | A shady pond and play yard. PAN-S20 |
| **The Fjord Docks** | Skaldhall | Surf into the fjord. Ringeel and Fibfin lines |
| **The Winter Barn** | Skaldhall, under the Winter Shrine | Where the forest cats sleep. PAN-S15, PAN-S16 |
| **Lotus Moon Pond** | Jade Moon Terraces, below the Moon Pavilion | Lotalotl line. PAN-S36 |
| **Dragon Gate Falls** | Span of Lanterns, halfway along | A waterfall pouring off the Span into the clouds. Gatecarp line. PAN-S35 |
| **Flower-Fruit Rocks** | Jade Moon Terraces, cliffs below the Peach Orchard | Stone eggs. Pebblape line. PAN-E15 |
| **The Bright Well** | Glenmorrow, behind the Harper's Cottage | A holy well with a fire bowl. Imbolamb line |
| **The Rain Jar Shrine** | Featherstep, terraces above the Feather Market | Four jade jars. Rain-Keeper Atl calls rain, PAN-S34 |
| **The Obsidian Quarry** | Featherstep, behind the Sun Pyramid | Black glass steps. Obsicub line |
| **The Voices Shrine** | Hall of Many Voices, Concordia | A new offering bowl under the banners. Opened in PAN-S21 |
| **The Spider's Corner** | Storyteller's Steps, Concordia | Auntie Efua's story circle. PAN-S32 |
| **The Starwell Ledge** | Under the Keystone Arch | A ring path around the top of the Starwell. Opens after `PAN_M04_DONE` (Hector unlocks the gate). The **Seven Gates** stair down into the Starwell opens after `PAN_SHARD` (PAN-E18) |

**The Lethe Cistern after the main story.** After PAN-M07, the Cistern stays open as an optional dungeon. Its lamps stay lit, so the map no longer blanks. The grunts are gone; wild Echoes live there instead.

### 17.3 New shrines and riddles

All new shrines work like the old ones (Section 3): the right Offering calls the shrine's Echo, and a right answer doubles the Rune Ring zone.

| Shrine | Offering | Echo | Riddle | Answer |
|---|---|---|---|---|
| Twofold Arch, Pilgrim Pier | Honeycomb | Doormarm (dawn and dusk only) | "I open and I shut, but I am not a book. I begin every journey and end every journey." | A door |
| Voices Shrine, Hall of Many Voices | Honeycomb | Tuskbloom line | "I have a trunk but I am not a tree. I have fans for ears but I hear no breeze." | An elephant |
| Lotus Steps, Bell Spire | Bright Feather | Vahakit line | "I have no voice, but I sing when I am struck. I call people home at evening." | A bell |
| Sweetwater Bend, River Shrine | Honeycomb | Mellotter line | "I have a mouth but never eat. I have a bed but never sleep. I run but never walk." | A river |
| Thousand-Gate Hill | Gold Leaf | Ricekit line | "I am green in spring and gold in autumn, and every evening I am in your bowl." | Rice |
| Ebb Cove pier | Bright Feather | Breamlet line | "I have a long thin line and one bent tooth. I catch dinner but I never eat it." | A fishing hook |
| Hookstone Atoll, Canoe House | Bright Feather | Hookpip line | "We point the way with no fingers. We come out only when the sun goes home." | The stars |
| Birchwood Hollow, Firebird Glade | Bright Feather | Glowpheas line | "I fill a whole room but take up no space. You can't hold me, but I can show you your hands." | Light |
| Condor Terraces, High Pass cairn | Honeycomb | Woolsprout line | "Potatoes sleep in me. Corn stands on me. Every road you ever walked was laid across my back." | The earth |
| Lapis Ziggurat, First Gate | Gold Leaf | Starcub line | "I am the first light of evening and the last light of morning. I am not the moon." | The evening star |
| Spider's Corner, Storyteller's Steps | Gold Leaf | Webtale line (night only) | "The more of me you give away, the more of me there are." | A story |

### 17.4 Where to find the 50 new families

Levels: **Wild (tier)** means the standard Pantheos wild levels for the current tier (T1 8-14, T2 20-27, T3 32-39, T4 44-52). Later stages appear wild where the table says so, always at stage-correct levels.

| # | Family (first stage) | Type | Where it first appears | How | Levels |
|---|---|---|---|---|---|
| 1 | **Hearthling** | Blaze | Shrine of First Offerings, Concordia, and every district shrine | Shrine Echo at dusk (17:00-19:59): any Offering calls it instead of the usual Echo. Also a gift in PAN-E19 | Wild (tier) |
| 2 | **Lyrtle** | Gale | Span of Laurels, Delphos Rise outskirts | Grass, mornings (06:00-11:59) more often | Wild (tier). Wingtoe T2+ |
| 3 | **Foamfoal** | Tide | The Foam Steps (Delphos Rise); Span of Laurels while it rains | Surf the pools (Scarab Seal), or grass in rain | Wild (tier). Surgallop T2+ |
| 4 | **Tripup** | Shadow | The Lethe Cistern (after PAN-M07); Concordia's old Cistern grate at night (rare) | Walking in the Cistern halls | Wild (tier). Gatehound T2+ |
| 5 | **Dormkin** | Verdant | The Olive Terraces, Delphos Rise | Flower beds, daytime. At night it is found asleep (battle starts with it asleep) | Wild (tier) |
| 6 | **Lyraven** | Radiant | Oracle's Spring and Laurel Agora rooftops | Daytime only | Wild (tier) |
| 7 | **Forgewt** | Blaze | The shared kiln on Potters' Row hill | Walking in the kiln yard (after PAN-S03 the kiln is lit every day; before, only on odd days) | Wild (tier) |
| 8 | **Gorgling** | Venom | The Shield Ruins, Olive Terraces | Rocky grass. Shy: runs away after 2 turns unless asleep or paralyzed | Wild (tier), T2+ only |
| 9 | **Cloudcolt** | Gale | Span of Laurels, cloud banks at the railing | Clear weather only, rare | Wild (tier) |
| 10 | **Nemeling** | Brawl | The Laurel Ground, Delphos Rise | Gift from Games-master Leonidas (PAN-S12); also wild on the Olive Terraces hill, rare | Gift Lv 10 (T1) / 20 / 32 / 44; wild (tier) |
| 11 | **Doormarm** | Mind/Spirit (single stage) | The Twofold Arch, Pilgrim Pier | Shrine Echo, dawn (05:00-06:59) or dusk (17:00-19:59) only, after PAN-S38 | T1 14 / T2 27 / T3 39 / T4 52 |
| 12 | **Fibfin** | Tide/Toon | Skaldhall: Fisherman Torvald's ice holes and the Fjord Docks | Interact with an ice hole, or Surf the fjord | Wild (tier) |
| 13 | **Ambkit** | Radiant | The Winter Barn and the amber pines below the Winter Shrine, Skaldhall | Grass and hay piles | Wild (tier) |
| 14 | **Gjallamb** | Radiant | Span of Runes | Appears for one hour after rain or a thunderstorm ends (when the rainbow shows) | Wild (tier). Watchram T2+ |
| 15 | **Ringeel** | Tide | The Fjord Docks, Skaldhall | Surf | Wild (tier). Tidecoil T2+ |
| 16 | **Eightrot** | Gale | Span of Runes snowfields | Runs past on the map; walk into it. T2+ only (the foals hide in the snow before that) | Wild (tier) |
| 17 | **Kittari** | Radiant | Sunreed market rooftops and the Hall of Scales steps | Walking; more at noon | Wild (tier) |
| 18 | **Inkibis** | Mind | Sunreed riverbank reeds; Hall of Scales courtyard | Reeds | Wild (tier) |
| 19 | **Wedjling** | Gale | Span of Reeds | Grass; more at dawn | Wild (tier). Eyehawk T2+ |
| 20 | **Reedsnap** | Tide | Sunreed riverbank; River of Stars | Reeds, or Surf; doubled while it rains | Wild (tier). Riverjaw T2+ |
| 21 | **Snugpo** | Tide | The River Nursery pond, Sunreed | Gift from Auntie Tiaa (PAN-S20); wild in the pond, rare | Gift Lv 8 (T1) / 20 / 32 / 44 |
| 22 | **Tuskbloom** | Mind | The Lotus Steps, Library garden; Voices Shrine (after PAN-S21) | Garden grass; shrine Echo | Wild (tier) |
| 23 | **Pawanlet** | Ki | The Lotus Steps, Banyan Grove | Swinging from the banyan roots on the map; walk under it | Wild (tier) |
| 24 | **Vahakit** | Gale | The Lotus Steps, Bell Spire; Span of Plumes (T3+) | Shrine Echo; grass on the Span | Wild (tier). Sunpinion T3+ |
| 25 | **Pebblape** | Stone | Flower-Fruit Rocks, Jade Moon Terraces | Round stones on the map wobble; touch one and it hatches | Wild (tier) |
| 26 | **Lotalotl** | Tide | Lotus Moon Pond, Jade Moon Terraces | Lily pads; walk-on shallows | Wild (tier) |
| 27 | **Gatecarp** | Tide | Dragon Gate Falls pool, Span of Lanterns | Surf the pool | Wild (tier). Leapkoi T2+ |
| 28 | **Pebbleshell** | Stone | Under the Osmanthus Tree, Jade Moon Terraces | Rocks at the roots, rare | Wild (tier) |
| 29 | **Ricekit** | Verdant | Thousand-Gate Hill rice terraces | Rice paddies; shrine Echo | Wild (tier) |
| 30 | **Breamlet** | Tide | Ebb Cove | Surf, or the pier shrine | Wild (tier) |
| 31 | **Imbolamb** | Blaze | The Bright Well, Glenmorrow | Meadow grass around the well | Wild (tier) |
| 32 | **Fatecaw** | Shadow | Glenmorrow: the Standing Stones and the river ford | Night only | Wild (tier) |
| 33 | **Hushcyg** | Tide | The lake beside the Harper's Cottage, Glenmorrow | Surf; at dusk it sings and you can walk up to it on the shore | Wild (tier) |
| 34 | **Cauldcub** | Stone | The hollow under the Sacred Oak, Glenmorrow | Honey-scented grass; doubled if you carry Honeycomb | Wild (tier) |
| 35 | **Obsicub** | Shadow | The Obsidian Quarry, Featherstep | Night only | Wild (tier) |
| 36 | **Vesperpup** | Volt/Spirit | Span of Plumes | Dusk only (17:00-19:59) | Wild (tier) |
| 37 | **Gogglet** | Tide | Featherstep maize terraces; the Rain Jar Shrine | Grass while it rains (Rain-Keeper Atl can call rain, PAN-S34) | Wild (tier) |
| 38 | **Twindillo** | Brawl | Around the Ballcourt, Featherstep | Rolls across the court; walk into it | Wild (tier) |
| 39 | **Cowricalf** | Tide | The Blue Lagoon, Sweetwater Bend | Walk-in shallows (no Surf needed) | Wild (tier) |
| 40 | **Machetail** | Metal | Ironpath Forest, Sweetwater Bend | Forest grass; gift from Smith Kunle (PAN-S23) | Wild (tier); gift at the tier's low end |
| 41 | **Mellotter** | Tide | Sweetwater Bend river shallows | Shallows; shrine Echo | Wild (tier) |
| 42 | **Hookpip** | Gale | Hookstone Atoll palms | Grass; shrine Echo | Wild (tier) |
| 43 | **Nenember** | Blaze | Ember Crown fern slopes | Fern grass. Never on the lava rock itself | Wild (tier) |
| 44 | **Starcub** | Radiant | Lapis Ziggurat terraces | Daytime only; shrine Echo | Wild (tier) |
| 45 | **Primordrake** | Tide/Dread (single stage) | The Saltdeep | One encounter at the end of the expansion arc (PAN-M14). If it faints, it sleeps and returns the next day | T1 25 / T2 35 / T3 45 / T4 55 |
| 46 | **Cuneibull** | Stone/Divine (single stage) | The Lapis Ziggurat, the Seventh Gate | One encounter after PAN-S37; afterwards rare on the Ziggurat stairs (T3+) | T1 15 / T2 27 / T3 39 / T4 52 |
| 47 | **Cluckhut** | Toon/Fright | Birchwood Hollow, the Hut Clearing | Night only. Visible on the map; it chases you, then sits down if you stand still | Wild (tier) |
| 48 | **Glowpheas** | Blaze | Birchwood Hollow, the Firebird Glade | Night; shrine Echo | Wild (tier) |
| 49 | **Woolsprout** | Verdant | The Condor Terraces alpaca meadows | Grass; shrine Echo | Wild (tier) |
| 50 | **Webtale** | Mind | The Spider's Corner, Storyteller's Steps, Concordia | Night only; shrine Echo | Wild (tier) |

### 17.5 The Wardrobe (new system)

From the expansion on, {PLAYER} can dress their character. The Lorebook gets a **Wardrobe** tab in PAN-S10.

**How it works**
- Six slots: **Head, Top, Bottom, Shoes, Accessory, Back.** One item per slot.
- Each item has one small **power-up**. It works only while worn.
- Some power-ups say **"in Pantheos"**: they only work in this Realm. The rest work everywhere.
- Two items can't give the same power-up twice. If two worn items both boost the same thing, only the stronger one counts.
- Change clothes from the Lorebook menu any time outside battle, or at any Healing Inn mirror.
- What you wear shows on the overworld sprite, in the battle intro and on the Trainer Card.
- Gear can't be sold or lost. A slot can also be left empty.

The full list of Pantheos gear and where to get each piece is in the gear table, 17.14.

### 17.6 New people of Pantheos

Named NPCs added by the expansion. Each has a habit, so they sound like someone. Trainers are in 17.11.

| NPC | Where | Who they are | Voice / habit |
|---|---|---|---|
| **Wardrobe-keeper Calliope** | Robing Room, Pilgrim Pier | Tailor for Skiff pilgrims. Opens the Wardrobe | Measures everything, including your mood. "Hold still. You're a size 'adventurous.'" |
| **Skiff-Captain Junia** | Pilgrim Pier | Sails the Cloud Skiff. Keeps the Twofold Arch | Says "Onward!" and "Backward!" for every decision, like a two-faced door. Loves knots |
| **Auntie Efua** | Spider's Corner, Storyteller's Steps | Akan storyteller from the Wayfarer Isles who now lives in Concordia | Starts every tale with "We do not really mean, we do not really mean..." and laughs before the funny parts |
| **Games-master Leonidas** | The Laurel Ground, Delphos Rise | Runs the Laurel Games | Booming coach voice. Counts everything in twelves |
| **Courier Phaedra** | Laurel Agora | Fastest message-runner on the Sky Bridge | Talks very, very fast, then apologizes slowly |
| **Fisher Nerissa** | The Foam Steps | Sea-cliff fisher who grew up with the sea foals | Calm and salty. Talks to the waves like neighbors |
| **Shield-keeper Medon** | The Shield Ruins | Old caretaker of a fallen temple porch | Gentle and careful. Never looks anyone in the eye for long, out of habit |
| **Gardener Anthea** | The Olive Terraces | Grows the spring flower beds | Speaks in seasons. "That's a very autumn thing to say." |
| **Cat-keeper Ylva** | The Winter Barn, Skaldhall | Looks after the forest cats | Tough on the outside, melts for kittens. "Hmph. Fine. Pet it." |
| **Falconer Hori** | Span of Reeds | Trains falcons. Lost one eye's sight as a boy, sees fine with the other | Proud and funny. "I see half as much and notice twice as much." |
| **Floodwatcher Nakht** | The River Gauge, Sunreed | Reads the river's height every morning | Slow and exact. Measures his words like water |
| **Auntie Tiaa** | The River Nursery, Sunreed | Runs the riverside nursery for little ones | Warm, unstoppable. Calls everyone "little hippo" |
| **Acharya Devika** | The Lotus Steps | Teacher who leads the Library of Many Leaves | Patient. Answers questions with a better question, then smiles |
| **Librarian Ravi** | Library of Many Leaves | Copies old palm-leaf books onto new paper | Nervous about dust. Has a sneeze for every shelf |
| **Pilgrim Kamala** | The Banyan Grove | A grandmother on pilgrimage around the Wayfarer Isles | Brave, cheerful, stubborn. "My knees complain. I don't listen to them." |
| **Mother Yetunde** | River Shrine, Sweetwater Bend | Keeper of the sweet-river shrine | Serene. Hums river songs between sentences |
| **Smith Kunle** | Ironpath Forest smithy | Ironworker who keeps the forest roads clear | Few words, big laugh. Ends plans with "Then we go." |
| **Drummer Tayo** | Sweetwater Bend landing | Plays the talking drum to greet visitors | Speaks in rhythm. Drums the end of his own sentences |
| **Shrine-keeper Mr. Inoue** | Thousand-Gate Hill | Sweeps the gates and keeps the small hill shrine | Very polite, quietly funny. Bows to the broom when he's done |
| **Grandma Haru** | Thousand-Gate rice terraces | Rice farmer who feeds the fox Echoes | Calls the rice "the children." Scolds the weather |
| **Uncle Tsune** | Ebb Cove pier | Cheerful old fisherman | Laughs at everything, especially empty nets |
| **Navigator Kaimana** | Canoe House, Hookstone Atoll | Wayfinder who sails by stars, waves and birds | Calm and curious. Asks "What do you notice?" |
| **Auntie Leilani** | Ember Crown trailhead | Keeps the volcano trail and its visitors safe | Kind, firm. "We are guests here. Guests wipe their feet." |
| **Storyteller Babushka Zoya** | The Storyhouse, Birchwood Hollow | Tells Slavic fairy tales by the stove | Spooky voice for scary parts, giggles right after |
| **Woodcarver Bogdan** | Hut Clearing | Builds and fixes little wooden huts | Grumbles, but kindly. "Bah. Hold this." |
| **Kid Vasya** | Birchwood Hollow | Brave nine-year-old who wants a firebird feather | Says "I'm not scared" right before being scared |
| **Mama Rosa** | The Condor Terraces | Terrace farmer, knows a hundred kinds of potato | Practical and proud. Names every potato |
| **Weaver Killa** | The Weavers' Yard | Weaves bright patterned cloth on a backstrap loom | Quiet. Speaks in colors. "Today is a red day." |
| **Rain-Keeper Atl** | Rain Jar Shrine, Featherstep | Keeps the four jade rain jars | Moody like weather. Sunny one minute, drizzly the next |
| **Falls-keeper Auntie Lian** | Dragon Gate Falls | Watches the carp climb the falls | Cheers for every carp like it's a race. "Jump! JUMP!" |
| **Cook Dermot** | Glenmorrow, the Healing Inn kitchen | Feeds the whole village at festivals | Never stops stirring. Never stops talking |
| **Tablet-Keeper Belit** | The Tablet House, Lapis Ziggurat | Keeps clay tablets of the oldest written stories | Precise. "Let us write it in clay, so it lasts." |
| **Star-reader Ennu** | Lapis Ziggurat, top terrace | Charts the evening star | Dreamy. Loses track of time. Then panics about it |
| **Pilgrim Wen** | Flower-Fruit Rocks, Jade Moon Terraces | Young traveler walking the long road of the Monkey King tale | Earnest, a little preachy, learns to laugh |
| **Night-runner Yaotl** | The Obsidian Quarry, Featherstep | Runs messages at night between the temples | Whispers. Loves the dark sky. Hates loud cacao sellers |
| **Censor Vell** | The expansion arc | A Redactor who was Oblivia's second-in-command | Speaks in short, clipped lines. Tidy. Lonely. See PAN-M10 to M14 |


# TALEBORN — Realm 4: PANTHEOS (Gods & Goddesses)

Realm code: **PAN**. Signature type: **Divine**. Realm Ink: **Ichor Ink**.
Voice: formal and mythic, but warm and sometimes funny. The keepers of Pantheos speak like old storybooks, then trip over a Pageturner button.

**Respect rule for this file.** Pantheos is built from *ancient* stories: Greek, Egyptian, Norse, Celtic and Mesoamerican myth, and the folk tale of the Jade Rabbit on the moon. People in Pantheos are temple keepers, oracles, skalds, astronomers and priestesses of *story*. No living faith is mocked, no deity is shown as a cartoon, and no god walks around as a character. The Echoes are the gods' sacred animals and symbols: the wise owl, the jackal guide, the thunder goats, the chained wolf, the antlered stag, the moon rabbit, the feathered serpent. Myths are retold gently and with care. Jokes are about people and technology, never about anyone's beliefs.

---

## 1. Realm overview

Pantheos is a sky of floating temple districts above a sea of gold-lit clouds. Six districts circle a central plaza, all linked by the **Sky Bridge**, a great ring of white stone arches that hums when the wind passes through it. At the top of the ring's tallest arch sits the **Horizon Altar**, where the **Legend Taleshard** (gold) rests between the sun and the night.

The Margin's Rift Gate opens onto **the Threshold**, a stone landing on a cloud below Concordia. The **Pilgrim's Stair** (wild Echoes, four Challengers) climbs from it to Concordia's gate. *(Layout rule 2026-11-29: see "Realm layout" at the end of this file.)*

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
> **SHRINE KEEPER THEA:** Ah! A young thunder-goat, and a new Echoweaver walking with it.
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
> **THEA:** Here. Every Echoweaver in Pantheos carries one. Place the right Offering in a shrine bowl.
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
> **SELENE:** Thea sent word. An Echoweaver at the Threshold. Let it be written.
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
> **DELPHINE:** I see... an Echoweaver. A battle. Owls. Many owls. And... someone very hungry.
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
> **SEFU:** People of Sunreed! The Echoweaver {PLAYER} challenges the Hall! Let the scales decide!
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
> **ITZEL:** Now. The Wind Temple tests every Echoweaver. Not to see how strong you are.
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
> **GRUNT A:** Uh oh. A witness. And... an Echoweaver? Redact them!
> **BATTLE:** Redactor Grunt A (Hootlet Lv 9 / Strateowl 22 / Strateowl 33 / Aegowl 45)
> **BATTLE:** Redactor Grunt B (Duatpup Lv 10 / Duatpup 22, Sandjackal 23 / Sandjackal 34 / Embalmor 46)
> **GRUNT B (defeated):** I told you we should've skipped the boat one.
> **GRUNT A:** Retreat! To the Bridge! Admin Oblivia will know what to do!
> *(They run. Amun touches the blank stone.)*
> **AMUN:** Forty years I've walked past this stone. I never read it closely. Now I can't.
> **AMUN:** Funny, isn't it. You don't know you love a thing until it goes white.
> **AMUN:** Here. My grandson left these Inks in my boat. He'd want an Echoweaver to have them.
> **AMUN:** And Echoweaver? The grey hoods went toward the Keystone Arch. Something bad is up there.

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
> **OBLIVIA (fading):** Go home, Echoweaver. This is not your story.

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
> **OBLIVIA:** Watch closely, Echoweaver. This is what freedom looks like.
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
> **OBLIVIA (if you lose):** Go home, Echoweaver. ...No. Come back. I want to see if you will.
> *(She holds out the Taleshard. Her hand shakes.)*
> **OBLIVIA:** Take it. I don't want it. I thought I would. I wanted a blank sky.
> **OBLIVIA:** But a blank sky is just another rule. "Nothing here." "Nothing allowed."
> **{PLAYER} chooses:**
> - "Stories aren't rules. They're gifts." → **OBLIVIA:** "...A gift. You can keep a gift. Or share it. Or put it on a shelf."
> - "You can make new stories." → **OBLIVIA:** "New ones. Next to the old ones. Is that allowed? ...Don't answer. I know."
> *(Oblivia picks up one taper. She walks to a lamp near the back, a crooked little one, and lights it.)*
> **OBLIVIA:** That one. I always liked that one. It's crooked. It was always last.
> **OBLIVIA:** Thank you, Echoweaver. I won't say I was wrong. Not yet. But I was... unfinished.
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


*Built in the game 2026-11-30 (`game/js/eggs2.js`): Abuela Xochitl at the Sun Pyramid, the five feathers (Potter Ione, Pharaoh Sefu, Skald Bjorn, Mei Lin, Harper Aoife's song) and the Quetzlet Egg (7,000 steps). A Featherwyrm ascends at the top step of the Sun Pyramid at dawn (5 to 9 AM on the real clock). The egg system is in `game/js/eggs.js`: eggs ride in the bag, every step on the map warms them, and the hatching scene (wobble, crack, flash) gives a Lv 1 Paragon. Bag > Paragon Notes lists every egg quest and how far each egg has to go.*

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
> **IONE:** Echoweaver. Please. Settle this. Count the horses on the old jar in the Agora.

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
> **KOSTAS:** Our tree. Fine. Take it, Echoweaver. Give it to a wise owl. Owls like peace. They like quiet.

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
> **YARETZI:** For Echoweavers, the Cup is a battle gauntlet. Beat my three best players, then me.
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
> **OBLIVIA:** ...Hello, Echoweaver. I heard what happened in the Cutting Room.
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

> **BJORN:** You want the WHOLE saga? Sit! Everyone, sit! The Echoweaver wants a saga!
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
| **Oblivia** (after `PAN_OBLIVIA_REDEEMED`) | "Any order, Echoweaver. Any order you like. ...It still feels strange. Good strange." |

### PAN-N: Delphos Rise
| NPC | Lines |
|---|---|
| **Potter Ione** | (before S03) "Four horses. FOUR." / (after) "Kostas and I fired the kiln together today. He made a jar with eleven horses. It's... nice." |
| **Potter Kostas** | (before S03) "Art doesn't count horses!" / (after) "Ione painted a horse on MY jar. Just one. A little one. I'm keeping it forever." |
| **Owl-keeper Damon** | "Owls are wise, mostly. That one ate a pencil." (gives Hootlet/Strateowl hints) |
| **Olive farmer Chloe** | "Olive Sprigs for shrines? Take a few. The trees make more than we can eat." |
| **Philosopher Zeno** | "Is an Echoweaver still an Echoweaver if no one sees the path? ...Please say yes. I've been out here all day." |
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
| **Gossip Paloma** | "An Echoweaver brought the wind back! Then Bjorn from Skaldhall sent a letter saying he did it. He didn't." |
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
| Duatpup → Sandjackal | Level 16 at dusk | Guard Tiye's hint (PAN-E02) |
| **Sandjackal → Embalmor** | **Level up inside the Great Pyramid** | Great Pyramid dungeon, lit in PAN-C2; Guard Tiye (PAN-E02) |
| **Embalmor → Anubix** | **Feather of Truth** | Scribe Meri's honest-jar quest (PAN-S02) |
| Anubix → Scalesoul | Level 47 | Normal leveling (Old Kallias hint) |
| Hootlet → Strateowl | Level 20 | Owl-keeper Damon hint |
| Strateowl → Aegowl | Win 20 battles | Owl-keeper Damon hint |
| **Aegowl → Wisdomhelm** | **Olive Branch** | Two Potters, One Kiln (PAN-S03) |
| Wisdomhelm → Palladion | Max Bond + Level 59 | Oracle Delphine hint |
| Mochibun → Mortarabbit | Max Bond | Granny Chen hint |
| Mortarabbit → Jadehare | Level 36 at night | Astronomer Mei Lin (PAN-E03) |
| **Jadehare → Lunarch** | **Elixir Peach** | The Peach That Ripens Once (PAN-S04) |
| **Lunarch → Moonelixa** | **Level 57 under a full moon** | Astronomer Mei Lin's Moon-Calendar and full-moon calls (PAN-E03, PAN-PT-MEI1/2) |
| Gleipup → Chainfang | Level 14 | Normal leveling |
| **Chainfang → Fenrisk** | **Level up in a blizzard** | Weatherwife Sigrun calls a blizzard for a Bright Feather (PAN-E04) |
| **Fenrisk → Ragnarow** | **Faint 3 times, then win** | Skald Bjorn's saga and fall-counter (PAN-E05; saga set up in PAN-C3) |
| Ragnarow → Worldmaw | Level 48 | Normal leveling |
| Fawnling → Antlerkin | Level 18 | Oak-Keeper Rowan hint (PAN-E06) |
| Antlerkin → Grovestag | Walk 8,000 steps leading | Oak-Keeper Rowan hint (PAN-E06) |
| **Grovestag → Wildking** | **Level up at the Sacred Oak at dawn** | Sacred Oak landmark (PAN-E06); Dawn Bell from PAN-S08 helps |
| Wildking → Cernunnox | Level 53 | Normal leveling |
| Quetzlet → Plumeserp → Featherwyrm | Level 32, Level 45 | Hatched from the Paragon Egg (PAN-P) |
| **Featherwyrm → Sunserpent** | **Level up at dawn atop the Sun Pyramid** | Paragon quest landmark (PAN-P, PAN-E07) |
| Sunserpent → Quetzalcoron | Level 74 | Normal leveling |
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

### 17.7 Expansion side quests

### PAN-S10: "Dressed for the Sky"
**Type:** Side (Wardrobe tutorial)
**Where:** The Robing Room, Pilgrim Pier, Concordia   **Trigger:** walk onto Pilgrim Pier for the first time   **Needs:** `PAN_MET_SELENE`
**Reward:** Wardrobe tab in the Lorebook, **Pilgrim's Sky Scarf** (Accessory), flag `PAN_WARDROBE`

> *(A round little shop on the pier. Bolts of cloth hang like sails. A woman with a measuring tape around her neck circles {PLAYER} twice.)*
> **CALLIOPE:** Hold still. Hold STILL. There. You're a size "adventurous."
> **CALLIOPE:** I'm Calliope. I dress the Skiff pilgrims before they sail.
> **CALLIOPE:** Up here the wind is cold, the sun is bright, and the clouds are rude.
> **CALLIOPE:** A traveler should be dressed for all three. Have you never changed clothes on a journey?
> **{PLAYER} chooses:**
> - "Not really." → **CALLIOPE:** "Months in the same socks? Brave. Terrible. Brave."
> - "Only my socks." → **CALLIOPE:** "A start! A small, sock-shaped start."
> **CALLIOPE:** Give me your Lorebook. No, I won't write in it. Much.
> *(She sews a ribbon into the Lorebook's spine. A new tab glows: WARDROBE.)*
> **TUTORIAL:** The Wardrobe has six slots: Head, Top, Bottom, Shoes, Accessory and Back.
> **TUTORIAL:** Each piece of gear has one small power-up. It only works while you wear it.
> **CALLIOPE:** Every pilgrim gets one gift from me. A scarf. Pick a color.
> **{PLAYER} chooses:**
> - "Sky blue." → **CALLIOPE:** "Classic. You'll match the weather on good days."
> - "Sunset gold." → **CALLIOPE:** "Bold. The sun may be jealous."
> - "Leaf green." → **CALLIOPE:** "Lovely. The Glenmorrow goats will try to eat it."
> **CALLIOPE:** The Pilgrim's Sky Scarf. Skiff Captain Junia lets scarf-wearers ride for free.
> **CALLIOPE:** And the gusts on the Spans won't push you around any more. Mostly.
> **CALLIOPE:** The isles have their own crafts. Laurels, sandals, cloaks. Collect them!
> **CALLIOPE:** But remember. Some clothes belong to a temple, not to a traveler.
> **CALLIOPE:** If a keeper says "this is not for wearing," you bow, and you admire it with your eyes.
> **CALLIOPE:** Now go. Come back and show me what you find. I like to gasp.

**Result:** Wardrobe unlocked. Gets the Pilgrim's Sky Scarf (color is cosmetic). Sets `PAN_WARDROBE`.

### PAN-S11: "The Cloud Skiff"
**Type:** Side (opens the Wayfarer Isles)
**Where:** Pilgrim Pier   **Trigger:** talk to Captain Junia   **Needs:** `PAN_MET_SELENE`
**Reward:** Skiff Logbook (key item: Skiff routes), flag `PAN_SKIFF`

> *(A small white sailboat bobs at the end of the pier. Its sail is made of cloud. Past it stands a marble arch with a face carved on each side, one young, one old.)*
> **JUNIA:** Ahoy! You want to sail? Onward! You want to wait? Backward! Either is fine.
> **JUNIA:** I'm Junia, captain of the Cloud Skiff. And keeper of this old arch. The Twofold Arch.
> **JUNIA:** In the old Roman tales, doorways had a guardian with two faces.
> **JUNIA:** One face looks back at where you've been. One looks forward to where you're going.
> **JUNIA:** That's why every Skiff trip starts here. You can't start without a door.
> **JUNIA (if wearing the Pilgrim's Sky Scarf):** Ooh, Calliope's scarf. You sail free. She'll ask me about you later.
> **JUNIA (if not):** Fare's 200 coins. Or get a scarf from Calliope. Then it's free. I'm a soft touch.
> **JUNIA:** Now. Out there are the Wayfarer Isles. Small temples. Old stories. Kind people.
> **JUNIA:** For a hundred years they drifted too far out to visit. Now the wind's brought them close.
> **JUNIA:** We find them by route-stones. Carved buoys floating in the clouds, one for each isle.
> *(The Skiff sails out. Fog. A route-stone bobs past. Its carving is half white.)*
> **JUNIA:** ...Huh. That's not weathering. Someone rubbed that.
> **{PLAYER} chooses:**
> - "Redactors?" → **JUNIA:** "Grey hoods were seen near the pier. I hoped they'd gone home. Backward for them!"
> - "Can we fix it?" → **JUNIA:** "I can carve it fresh. You keep watch. Onward!"
> *(A wild Spinnip zips out of the fog and tugs the sail.)*
> **BATTLE:** Wild Spinnip (wild level for the current tier)
> **JUNIA:** Good shot! Now: there. The Lotus Steps, white as milk. And the river isle. And the red gates.
> **JUNIA:** The farther isles come closer as the Spans get stronger. Earn a couple more Seals and I'll sail you there.
> **JUNIA:** Here, take my old Logbook. It shows every route-stone I know. Onward, always!

**Result:** sets `PAN_SKIFF`. The Lotus Steps, Sweetwater Bend and Thousand-Gate Hill open. Hookstone Atoll, Birchwood Hollow and the Condor Terraces open at any 2 Pantheos Seals. The Lapis Ziggurat opens at any 3 Pantheos Seals. The rubbed route-stone sets up the expansion arc (PAN-M10).

### PAN-S12: "The Laurel Games"
**Type:** Side (gear, Nemeling chain part 1)
**Where:** The Laurel Ground, Delphos Rise   **Trigger:** talk to Games-master Leonidas   **Needs:** `PAN_MET_SELENE`
**Reward:** **Victor's Laurel** (Head), **Labor Cord** (key item: shows your current win streak), Nemeling (gift), 1,000 coins x tier, flag `PAN_LAUREL_VICTOR`

> *(A running track of pale sand. A wrestling ring. A big man with a whistle and a scroll stands on a block of marble.)*
> **LEONIDAS:** YOU! Yes, you! Do you have legs? Two? Excellent! You qualify!
> **LEONIDAS:** I am Leonidas, master of the Laurel Games! In the old Greek tales, athletes raced for a crown of leaves.
> **LEONIDAS:** Not gold! Not coins! LEAVES! Because the honor was the prize!
> **LEONIDAS:** Today we hold five events. Twelve would be traditional. But it's nearly lunch.
> **{PLAYER} chooses:**
> - "I'm in!" → **LEONIDAS:** "THAT is the spirit of the Games! Stretch! Stretch your feelings!"
> - "What are the events?" → **LEONIDAS:** "Running! Throwing! Jumping! Wrestling! And the Battle of Champions!"

*(Event 1: Foot race. Run one lap before the hourglass empties. Event 2: Discus. A rhythm minigame. Event 3: Long jump. Press at the line. Events 1-3 always pass; better scores give more coins.)*

> **LEONIDAS:** Event four! The wrestling ring! Echo wrestling, because you are very small.
> **BATTLE:** Athlete Kleon (Nemeling Lv 12 / Laborlion 24 / Laborlion 35, Caducell 35 / Twelvemane 48, Caducell 47)
> **KLEON (defeated):** I trained for a year. A YEAR. ...I'll train for two.
> **LEONIDAS:** And the final! The Battle of Champions! Against... ME!
> **BATTLE:** Games-master Leonidas
> - T1: Nemeling Lv 13, Lyrtle Lv 12, Laurelflame Lv 14
> - T2: Laborlion Lv 25, Wingtoe Lv 24, Laurelflame Lv 26
> - T3: Laborlion Lv 36, Caducell Lv 36, Olympyre Lv 37, Twelvemane Lv 38
> - T4: Twelvemane Lv 48, Heraldon Lv 48, Olympyre Lv 49, Apotheon Lv 50
> **LEONIDAS (if you win):** MAGNIFICENT! Crown them! Somebody crown them! I'll crown them!
> **LEONIDAS (if you lose):** A noble loss! Nobly lost! Rest, and run again!
> *(He sets a ring of laurel leaves on {PLAYER}'s head.)*
> **LEONIDAS:** The Victor's Laurel! Wear it, and the Echoes of Pantheos see you as a champion.
> **TUTORIAL:** Victor's Laurel (Head): the Rune Ring zone is 10% bigger in Pantheos.
> **LEONIDAS:** And now, a small problem. With a big hood.
> *(A lion cub in an oversized lion-pelt hood trips out from under the bench, dragging a twig club.)*
> **LEONIDAS:** Found this one in the hills. It watches the athletes all day. It copies the stretches.
> **LEONIDAS:** In the old tales, the strongest hero of all did twelve great labors. Twelve!
> **LEONIDAS:** This cub wants labors. I don't have time. I have GAMES. Take it with you?
> **{PLAYER} chooses:**
> - "Come on, little one." → *(The Nemeling bonks its own head with the club. Happily.)*
> - "Are you sure?" → **LEONIDAS:** "Look at it. It's already picked you. It's carrying your bag."
> **LEONIDAS:** Take this cord. Twelve knots. One lights up for every win in a row.
> **LEONIDAS:** When your Laborlion wins twelve in a row, its twelve labors are done. You'll see!
> **LEONIDAS:** Lose once, and the cord starts over. That's how labors work. Unfair! Glorious!

**Result:** gets the Victor's Laurel, the Labor Cord and a Nemeling (gift level in 17.4). Sets `PAN_LAUREL_VICTOR`. Leonidas can be rematched once a day. Continues in PAN-E12.

### PAN-S13: "The Messenger Relay"
**Type:** Side (evolution item, gear)
**Where:** Laurel Agora, Delphos Rise, and three districts   **Trigger:** talk to Courier Phaedra   **Needs:** `PAN_SEAL_1`
**Reward:** **Winged Sandal** (evolves Wingtoe into Caducell). Gold time: **Messenger's Wingsandals** (Shoes). Flag `PAN_RELAY_DONE`

> *(A girl in a short travel cloak jogs in place. A Wingtoe buzzes beside her on tiny winged booties.)*
> **PHAEDRA:** Hi-hello-are-you-a-Echoweaver-you-look-like-a-Echoweaver-I'm-Phaedra.
> **PHAEDRA:** ...Sorry. I'll say that slower. I'm. Phaedra. I run messages on the Sky Bridge.
> **PHAEDRA:** In the old tales, the messenger of the gods had winged sandals and a winged hat.
> **PHAEDRA:** He even made the first lyre, from a tortoise shell. Clever AND fast. My hero.
> **PHAEDRA:** My Wingtoe is called Zip. Zip and I have a problem. Too many letters!
> **PHAEDRA:** Delphine, Pharaoh Sefu, Skald Bjorn and Mei Lin all wrote to each other on the same day.
> **PHAEDRA:** Can you carry four? Before sunset? Before NOON if you want to show off.
> **{PLAYER} chooses:**
> - "Let's race!" → **PHAEDRA:** "Ooh, I like you. Onyourmarksgetsetgo!"
> - "What's in the letters?" → **PHAEDRA:** "Couriers never peek. Okay, one is just the letter Q."

*(Deliver four letters, in any order: Oracle Delphine, Pharaoh Sefu, Skald Bjorn, Astronomer Mei Lin. A timer shows on screen. Pageturner calls are paused during the relay.)*

> **DELPHINE (letter):** A letter! For me! From... Mei Lin. "Did you send me 'Q' again?" ...I did. I'm sorry, Mei Lin.
> **SEFU (letter):** From Skald Bjorn? "HAIL, SMALL KING." He wrote it in letters this big. I love it.
> **BJORN (letter):** From the Pharaoh! He drew Nefer! LOOK AT NEFER! I'm putting it on the Saga Wall!
> **MEI LIN (letter):** From Delphine. It just says "Q." ...I'll frame it. She tried.
> *(Back at the Agora.)*
> **PHAEDRA (any time before sunset):** You DID it! Four letters, four smiles! That's the job!
> **PHAEDRA:** Here. A Winged Sandal. Zip outgrew it. A Wingtoe that wears one will spread its wings.
> **PHAEDRA (if before noon):** WAIT. Before NOON? That's faster than me! That's faster than ME!
> **PHAEDRA:** Take my old running sandals too. The ones with the little wings. You've earned them.
> **TUTORIAL:** Messenger's Wingsandals (Shoes): run 25% faster, everywhere. Gale-type Echoes in your party gain 10% more EXP.
> **PHAEDRA (if after sunset):** Aw, the sun beat you. The sun always wins. Try again tomorrow?
> **PHAEDRA:** I run this relay every Monday. Come race me. I'll bring another sandal. I have many feet's worth.

**Result:** gets a Winged Sandal (and the Messenger's Wingsandals for a finish before 12:00). Sets `PAN_RELAY_DONE`. The relay repeats every Monday; each finish gives another Winged Sandal, and a first finish before noon still gives the Wingsandals.

### PAN-S14: "The Horse That Shook the Shore"
**Type:** Side (evolution item)
**Where:** The Foam Steps, below Potters' Row, Delphos Rise   **Trigger:** talk to Fisher Nerissa after the ground shakes on Potters' Row   **Needs:** `PAN_SEAL_2` (Surf)
**Reward:** **Trident Shell** (evolves Surgallop into Hippotrid), Fine Ink x5, flag `PAN_TRIDENT_DONE`

> *(Potters' Row. The ground rumbles. Jars wobble. Ione and Kostas catch a jar together.)*
> **IONE:** Third quake today!
> **KOSTAS:** My jars are fine. My jars are always fine. ...That one isn't fine.
> *(Down a stair cut into the cliff. Sea pools. A woman in a salt-white shawl mends a net.)*
> **NERISSA:** It isn't the mountain shaking. It's the foals. Listen.
> *(Hoofbeats. Splashes. Little sea-green horses with fish tails stamp in the pools.)*
> **NERISSA:** I'm Nerissa. I fish these pools. These are my neighbors. Noisy ones.
> **NERISSA:** In the old Greek tales, the sea god rode horses made of waves. When he stamped, the earth shook.
> **NERISSA:** He and the wise goddess once argued over which gift a city should keep.
> **NERISSA:** He struck a rock with his trident, and out came a spring. Salty, though. Not much use.
> **NERISSA:** She planted an olive tree. The city chose the olive. The sea god sulked for a while.
> **NERISSA:** But the foals don't sulk. They stamp when something hurts.
> **{PLAYER} chooses:**
> - "Something hurts?" → **NERISSA:** "The big one. The herd leader. It's limping."
> - "Can I help?" → **NERISSA:** "You can Surf. I can't. Out to the far pool, then."

*(Surf to the far pool. A wild Hippotrid stands in the shallows, one hoof lifted. A coral shell is stuck in a crack of its hoof. Two wild Surgallop guard it.)*

> **BATTLE:** Wild Surgallop (tier level) *(win or Offer an Olive Sprig to calm it)*
> **BATTLE:** Wild Surgallop (tier level) *(same)*
> **NARRATOR:** The Hippotrid lowers its coral horn. It lets you come close.
> **{PLAYER} chooses:**
> - "Easy... easy..." → *(You ease the shell free. The Hippotrid snorts warm salt spray over you.)*
> - Offer an Olive Sprig first → *(It nibbles the sprig. Then holds still. Nerissa laughs from the cliff.)*
> **NARRATOR:** The quakes stop. The herd gallops a happy circle around the pools.
> *(Back on shore. The shell is shaped like a small three-pronged spear.)*
> **NERISSA:** A Trident Shell. The leaders grow them and shed them. That one was stuck halfway.
> **NERISSA:** Keep it. A Surgallop who holds it will grow its own coral horn.
> **NERISSA:** And the olive and the sea? They get along fine now. Look at Delphos Rise. Olives on a cliff by the sea.
> **IONE (back on Potters' Row):** The quakes stopped! I'm painting a sea-horse on my next jar.
> **KOSTAS:** I'm painting ELEVEN sea-horses.
> **IONE:** Of course you are.

**Result:** gets the Trident Shell. Sets `PAN_TRIDENT_DONE`. The Foam Steps' wild Echoes are calmer (no more quake events).

### PAN-S15: "Tears of Amber"
**Type:** Side (evolution item; chain "The Cats of the Winter Barn," part 1 of 2)
**Where:** The Winter Barn, Skaldhall   **Trigger:** talk to Cat-keeper Ylva   **Needs:** `PAN_SEAL_1`
**Reward:** **Amber Necklace** (held: Amberlynx → Folkvara at Lv 44), 2,000 coins, flag `PAN_AMBER_DONE`

> *(A warm barn of hay and lanterns. Fluffy grey kittens tumble everywhere. A tall woman in a fur vest stands with her arms crossed.)*
> **YLVA:** Hmph. Shut the door. You'll let the warm out.
> **YLVA:** I'm Ylva. I keep the forest cats. Don't call them cute. They hate it.
> *(A kitten climbs her leg and purrs.)*
> **YLVA:** ...Fine. They're cute. Don't tell anyone.
> **YLVA:** In the sagas, the goddess of love rode in a cart pulled by two great cats.
> **YLVA:** Once, she searched the whole world for someone she missed. Every tear she cried turned to amber.
> **YLVA:** That's why amber is warm, even in winter. It remembers missing someone.
> **YLVA:** My old cat, Mjuk, has been crying amber tears all week. Little gold drops, all over Skaldhall.
> **YLVA:** She misses my brother. Arne. He went to sea on a fishing boat. He'll be back in spring.
> **{PLAYER} chooses:**
> - "Do you miss him too?" → **YLVA:** "...Hmph. Maybe. A little. Don't make it a saga."
> - "I'll find the tears." → **YLVA:** "Five. Mjuk counted. She's very organized."

*(Find 5 amber drops: by the Longhall fire, on the Saga Wall, at the Rune Forge, on the Span of Runes, and in Fisherman Torvald's ice hole. Torvald gives his with a boot.)*

> **TORVALD:** An amber drop? In my fishing hole? Here. And a boot. I have spares.
> *(Back at the barn. Rune-carver Ulf strings the drops on a leather cord.)*
> **ULF:** Five tears, five knots. I carved a little cat on the clasp. She'll hate it.
> *(Ylva puts the necklace on Mjuk, an old Amberlynx. Mjuk sniffs it, then pushes it toward {PLAYER}.)*
> **YLVA:** ...She wants you to have it. She's giving her missing to someone who travels.
> **YLVA:** A cat who wears it, when it's grown strong, will pull the sky-cart like in the sagas.
> **YLVA:** And Echoweaver? Call my brother on that Pageturner of yours. Tell him the cats miss him.
> **YLVA:** Not me. The cats. Specifically the cats.

**Result:** gets the Amber Necklace. Sets `PAN_AMBER_DONE`. Arne becomes a one-time Pageturner call (PAN-PT-ARNE1). Opens PAN-S16.

### PAN-S16: "The Falcon-Feather Cloak"
**Type:** Side (gear; chain "The Cats of the Winter Barn," part 2 of 2)
**Where:** The Winter Barn and the Winter Shrine, Skaldhall; Span of Reeds; the Lotus Steps   **Trigger:** return to Ylva after PAN-S15   **Needs:** `PAN_AMBER_DONE`
**Reward:** **Falcon-Feather Cloak** (Back), flag `PAN_FALCON_CLOAK`

> **YLVA:** You again. Good. Hmph. I mean: hello.
> **YLVA:** There's a chest in the loft. My grandmother's. I never open it. It makes me sneeze.
> *(Inside: a cloak of brown and gold feathers. Half the feathers are gone. Mice.)*
> **YLVA:** In the sagas, the goddess of the cats had a cloak of falcon feathers. Put it on, and you could fly.
> **YLVA:** Grandmother made this one for festivals. Not for flying. For twirling. She was a big twirler.
> **YLVA:** I'd like to wear it when Arne comes home. But I need seven new feathers. Falcon feathers.
> **YLVA:** We don't have falcons up here. Too cold. They're smarter than us.
> **{PLAYER} chooses:**
> - "I know where the falcons are." → **YLVA:** "Sunreed? The river falcons? Go. Bring a scarf. No, wait. You'll be too warm. Ugh. Southerners."
> - "Seven feathers. On it." → **YLVA:** "Shed ones only. Don't pull. Falcons have feelings. Sharp ones."

*(Find 7 shed feathers: 4 dropped by wild Eyehawk on the Span of Reeds (win, catch, or Offer a Bright Feather and it drops one), and 3 under the Bell Spire on the Lotus Steps, where the Sunpinion nest. Falconer Hori helps on the Span.)*

> **HORI:** Feathers for a cloak? Ha! Take these. My falcons shed like snow. Like snow they've never seen.
> *(Back in Skaldhall. Weatherwife Sigrun knits the feathers into the cloak, click click click.)*
> **SIGRUN:** Hm. Feathers are just warm wool that learned to fly. Done. I'm fast.
> *(Ylva puts on the cloak. She twirls once. She stops. She goes red.)*
> **YLVA:** ...You saw nothing.
> **YLVA:** It's too big for me anyway. Grandmother was tall. And you, you're always on ledges.
> **YLVA:** Take it. Wear it when you glide. Bring it back if Arne ever asks. He won't. He's a fish person.
> **TUTORIAL:** Falcon-Feather Cloak (Back): Glide 50% farther and land softly. Gale-type Echoes in your party gain 10% more EXP.
> **TUTORIAL:** (The Gale EXP bonus does not stack with the Messenger's Wingsandals. The Glide bonus needs the Plume Seal to use.)

**Result:** gets the Falcon-Feather Cloak. Sets `PAN_FALCON_CLOAK`.

### PAN-S17: "The Scribe's New Pen"
**Type:** Side (evolution item; chain "The Scribe and the Falcon," part 1 of 2)
**Where:** Hall of Scales and the River Gauge, Sunreed   **Trigger:** talk to Scribe Meri after PAN-S02, or inside the Hall with an Inkibis-line Echo in the party   **Needs:** `PAN_M03_DONE`
**Reward:** **Reed Pen** (use on Scribis inside the Hall of Scales: Moonscribe), Gold Leaf x3, flag `PAN_REED_PEN`

> *(Meri sits on the Hall steps holding a pen snapped in two. An Inkibis chick pecks at the pieces.)*
> **MERI:** Oh, oh, oh. A disaster. A small one. Mine again.
> **MERI:** My reed pen broke. I sat on it. I sat on my own pen, {PLAYER}.
> **MERI:** In the old Egyptian stories, the god of writing was an ibis. A scribe with a bird's head.
> **MERI:** He wrote down the moon's days and the stars' names. Everything worth keeping.
> **MERI:** The ibis Echoes here love scribes. This little one has followed me all week. It wants to help.
> **MERI:** A good reed pen is cut from river reeds at dawn, when they're full of water. Will you come?
> **{PLAYER} chooses:**
> - "At dawn? Sure." → **MERI:** "Wonderful. Wear something warm. Dawn is cold. Scribes are always cold."
> - "Why dawn?" → **MERI:** "The old scribes said: at dawn the river is still writing the day. Also, fewer crocodiles."

*(At dawn (05:00-06:59), meet Meri at the River Gauge. Cut 3 river reeds (Laurel Seal's Cut, or the Inkibis pulls them). A wild Reedsnap guards the last clump.)*

> **BATTLE:** Wild Reedsnap (tier level)
> **MERI:** Thank you! I mean, thank you to you. Not the crocodile. Well, also the crocodile. It was doing its job.
> *(Meri trims the reeds with a little knife. The Inkibis holds them still with its beak.)*
> **MERI:** One for me. One for spares. And one for you.
> **MERI:** If you raise an ibis scribe, bring it here, to the Hall. Let it write with this. Here, where the truth is weighed.
> **MERI:** A scribe that writes its first word in the Hall of Scales becomes a moon-scribe. That's what Grandmother Sefu told me.
> **MERI:** Er. The Pharaoh's grandmother. Not the Pharaoh. He's twelve.

**Result:** gets a Reed Pen. Sets `PAN_REED_PEN`. Opens PAN-S18.

### PAN-S18: "The Mended Eye"
**Type:** Side (evolution item and gear; chain "The Scribe and the Falcon," part 2 of 2)
**Where:** Span of Reeds and Sunreed   **Trigger:** talk to Falconer Hori after PAN-S17   **Needs:** `PAN_REED_PEN`
**Reward:** **Eye Amulet** (use on Eyehawk at dawn: Wedjafal), **Falconsight Pendant** (Accessory), flag `PAN_MENDED_EYE`

> *(A man with a leather glove and a patch over one eye. A falcon sits on his fist. He grins.)*
> **HORI:** Meri says you're good with broken things. Ha! Good. I have one.
> **HORI:** I'm Hori. Falconer. I lost the sight in this eye when I was small. A fall from a palm tree.
> **HORI:** Now I see half as much and notice twice as much. It's a fair trade.
> **HORI:** My grandmother gave me this charm then. An eye amulet. The falcon's eye.
> *(He opens his hand. The charm is in pieces.)*
> **HORI:** I dropped it on the Span this morning. Six pieces. Five I found. One, a falcon took.
> **HORI:** In the old stories, the falcon god lost his moon-eye in a fight. It broke into pieces.
> **HORI:** And the ibis scribe, the god of writing, found every piece and made the eye whole again.
> **HORI:** That's why the eye charm means "healed." "Whole." Grandmother didn't give it to fix my eye.
> **HORI:** She gave it to tell me I was already whole. Ha! Grandmothers. They're always right.
> **{PLAYER} chooses:**
> - "I'll find the last piece." → **HORI:** "Follow the falcon with the shiny thing. They love shiny things. Like couriers."
> - "That's a good story." → **HORI:** "It's a better charm. Help me fix it, and I'll tell it again."

*(A wild Eyehawk on the Span holds the last piece. Battle it, or Offer Gold Leaf: it trades.)*

> **BATTLE:** Wild Eyehawk (tier level)
> *(Back with Meri at the Hall. She sets the six pieces on a scroll.)*
> **MERI:** The old scribes said the eye had six parts. Each part was a fraction. A half. A quarter. An eighth...
> **MERI:** Add them all up and you get almost one. Sixty-three out of sixty-four.
> **MERI:** The last little bit, the scribe-god added with his magic. So. Let's see.
> *(Meri paints a thin gold line between the pieces with her new Reed Pen. It glows.)*
> **MERI:** ...Sixty-four out of sixty-four. Whole.
> **HORI:** Ha! It's better than new! It's mended! Mended is better than new!
> **HORI:** Keep it, {PLAYER}. Wear it. You'll notice twice as much, like me.
> **TUTORIAL:** Falconsight Pendant (Accessory): hidden items sparkle on the map. In Pantheos, wild Divine-type Echoes appear 20% more often.
> **HORI:** And this. Meri made a little one, for falcon Echoes. An Eye Amulet.
> **HORI:** Give it to an Eyehawk at dawn, when the sun-eye opens. Watch what happens. Wear sunglasses.

**Result:** gets the Falconsight Pendant and an Eye Amulet. Sets `PAN_MENDED_EYE`. Hori sells spare Eye Amulets afterwards (3,000 coins).

### PAN-S19: "When the River Rises"
**Type:** Side (weather service, gear)
**Where:** The River Gauge, Sunreed riverbank   **Trigger:** talk to Floodwatcher Nakht   **Needs:** `PAN_M03_DONE`
**Reward:** **Reed-Linen Wrap** (Bottom), Nakht's rain service, flag `PAN_RAIN_SUNREED`

> *(Stone steps go down into the river, each one carved with a line. An old man stands on a step, very still, watching the water.)*
> **NAKHT:** ...
> **NAKHT:** The river is at the seventh step. Yesterday, the seventh. Tomorrow... I do not know.
> **NAKHT:** I am Nakht. I read the river. Every morning. For fifty-one years.
> **NAKHT:** In the old days, the river flooded once a year. The flood brought black mud. The mud grew the wheat.
> **NAKHT:** The keepers carved steps like these to measure it. A good flood, the town ate well.
> **NAKHT:** But someone has rubbed the marks off my steps. The grey hoods. Three steps are blank.
> **NAKHT:** A gauge with no marks is just stairs. Very wet stairs.
> **{PLAYER} chooses:**
> - "Can we measure again?" → **NAKHT:** "We can. Slowly. Exactly. The only way."
> - "Why would they do that?" → **NAKHT:** "If no one knows the river, no one plans. If no one plans, no one gathers. Hm. Clever. Sad."

*(Read the river three times: morning, noon and dusk. Each time, stand on the right step and press the Name-Rubbing Scroll (or a plain page, if PAN-M05 isn't done) to an old mark on the far bank. Nakht re-carves the three marks.)*

> **NAKHT:** Morning: the eighth step. Noon: the eighth. Dusk... the ninth. It rises. Slowly. Good.
> **NAKHT:** The marks are back. Thank you. I will say it once, because I mean it: thank you.
> **NAKHT:** Now. A gift. My wife wove this from river linen. It's light. It dries fast. It swims well.
> **TUTORIAL:** Reed-Linen Wrap (Bottom): Surf 25% faster. Tide-type Echoes in your party gain 10% more EXP.
> **NAKHT:** And a service. Give me one Gold Leaf, and I will ring the Rain Gong.
> **NAKHT:** The clouds over Sunreed listen to it. Rain on the riverbank and the Span of Reeds, until six o'clock.
> **NAKHT:** Once a day. The sky is not a servant. It is a neighbor who does favors.
> **NAKHT:** The river crocodile Echoes grow fat and strong in the rain. Remember that.

**Result:** gets the Reed-Linen Wrap. Sets `PAN_RAIN_SUNREED`. Once a day, Nakht calls rain over the Sunreed riverbank and the Span of Reeds until 18:00 for 1 Gold Leaf (Reedsnap line, Foamfoal line, Ringeel line).

### PAN-S20: "The River Nursery"
**Type:** Side (gift Echo)
**Where:** The River Nursery, Sunreed   **Trigger:** talk to Auntie Tiaa   **Needs:** `PAN_M03_DONE`
**Reward:** Snugpo (gift), Date Cake x3 (treat: raises Bond), flag `PAN_NURSERY_DONE`

> *(A shady yard by a pond. Toddlers nap on mats. One does not. A chubby baby hippo Echo peeks from the pond, wearing a tiny amulet.)*
> **TIAA:** Shhh-shh-shh. Nap time, little hippos. Every one of you. Yes, you too.
> **TIAA:** Oh! A grown-up! Nearly. Good. Help me.
> **TIAA:** I'm Auntie Tiaa. I mind the little ones while their parents fish and bake and weave.
> **TIAA:** The old Egyptian stories had a hippo goddess who watched over mothers and babies.
> **TIAA:** Fierce as a lion, gentle as a mother. That's my job description.
> **TIAA:** And that one, the Snugpo, has decided it's a nursery helper. It tucks the babies in. With its nose.
> **TIAA:** But today four little ones have run off. Nap time is a battle. A sweet, sleepy battle.
> **{PLAYER} chooses:**
> - "I'll find them." → **TIAA:** "Bless you. Check the bakery. And the roof. Always the roof."
> - "Four?!" → **TIAA:** "Four. It was five. One fell asleep in the laundry. I'm counting her as found."

*(Find four kids: Little Paneb in the jar room; a girl feeding ducks; a boy on Goatherd Tawy's roof with the goat; a toddler in Baker Henu's flour sack. Snugpo follows and nudges each one home.)*

> **HENU:** A child in my flour sack? Again? She's very quiet. She's very floury.
> **TAWY (on the roof):** He came up to see the goat. The goat came up to see the sky. Nobody comes up to see me.
> *(All four asleep. Snugpo sits by the mats, very proud.)*
> **TIAA:** Look at that. Every one asleep. That hasn't happened since spring.
> **TIAA:** The Snugpo likes you. Will you take it traveling? It wants to protect someone bigger.
> **TIAA:** Love it lots. When it loves you completely, it will stand up tall and guard you like a lion.
> **TIAA:** And take these date cakes. For it. Not for you. ...One for you.

**Result:** gets a Snugpo (gift level in 17.4) and 3 Date Cakes. Sets `PAN_NURSERY_DONE`. Date Cakes are also sold by Baker Henu (300 coins each) after this quest.

### PAN-S21: "The Fallen Stones"
**Type:** Side (opens the Voices Shrine; Tuskbloom line)
**Where:** The Lotus Steps; the Hall of Many Voices, Concordia   **Trigger:** talk to Acharya Devika at the top of the Steps   **Needs:** `PAN_SKIFF`
**Reward:** the **Voices Shrine** opens in the Hall of Many Voices, Honeycomb x5, Fine Ink x5, flag `PAN_VOICES_SHRINE`

> *(White stone steps rise from a quiet river to a temple with carved pillars. A rack of sandals sits at the bottom step. {PLAYER} takes off their shoes and sets them in the rack, as guests do.)*
> *(At the top, a woman in a plain cotton shawl sweeps dust from a carved lotus. A small elephant Echo with a lotus on its forehead helps with its trunk.)*
> **DEVIKA:** Welcome, traveler. You took off your shoes. Someone taught you well.
> **DEVIKA:** I am Devika. I teach here, at the Library of Many Leaves.
> **DEVIKA:** Before you ask about the library, may I ask you something? What is in your way today?
> **{PLAYER} chooses:**
> - "Nothing, I think." → **DEVIKA:** "Then you are lucky. Or you haven't looked yet."
> - "Lots of things." → **DEVIKA:** "Then you are honest. That is a good place to start."
> **DEVIKA:** Here, our way is blocked. A rockslide fell across the path to the library door.
> **DEVIKA:** Ravi, our librarian, is inside. He has been inside for two days. He says he's fine. He's sneezing.
> **DEVIKA:** In Hindu tradition, many families honor Ganesha as the remover of obstacles. And as a patron of writing.
> **DEVIKA:** There is a story my grandmother loved. A great sage needed someone to write down the longest poem in the world.
> **DEVIKA:** Ganesha agreed to write it all, as fast as the sage could speak. When his pen broke, he wrote on with his own tusk.
> **DEVIKA:** Our little friend here has a tusk shaped like a quill. It came to the library on its own. It likes the books.
> **DEVIKA:** It has been trying to move the stones by itself. Will you help it? Not do it for it. Help it.

*(Boulder puzzle: 6 stones. Tuskbloom pushes small ones; the player's Echoes push big ones. Two wild Pebblape have rolled in among the rocks: battle or let them go. A Redactor grunt is sitting on the last stone.)*

> **REDACTOR GRUNT:** Uh. This rock is taken. I'm resting. On the rock. That I didn't push.
> **REDACTOR GRUNT:** Okay, I pushed it. Censor Vell said "block the library." Then he left. I'm tired.
> **BATTLE:** Redactor Grunt (Gorgling Lv 11 / Snakelock 23 / Snakelock 34 / Aegisaur 46)
> **REDACTOR GRUNT (defeated):** Fine. I'll go. ...Can I come back and read sometime? I like the pictures.
> **DEVIKA:** Of course. The library is open to everyone. Even rock-sitters.
> *(The door opens. A thin young man with a dust mask stumbles out, holding a bundle of palm-leaf pages.)*
> **RAVI:** Air! AIR! *(sneeze)* Hello! *(sneeze)* I'm fine! The books are fine! I'm Ravi!
> **RAVI:** Two days! I copied three whole books! I may never leave again!
> **DEVIKA:** Ravi. The traveler and the little one cleared the path.
> **RAVI:** Then you get the first page. *(He hands {PLAYER} a single palm leaf, written edge to edge.)*
> **RAVI:** It's the opening page of a story. The High Archon asked for one, for the Hall of Many Voices.
> **RAVI:** Six banners in that hall, and not one shelf for our stories. Would you carry it there?
> *(In Concordia. Selene reads the leaf. Then she clears a space under the banners.)*
> **SELENE:** A shelf. And a bowl, so visitors can say hello properly. Let it be written: the Voices Shrine.
> **SELENE:** I should have done this years ago. Many things, I should have done years ago.
> **DEVIKA (back on the Steps):** Thank you, {PLAYER}. The little one is watching you. It wants to come.
> **DEVIKA:** When it is grown, bring a Honeycomb to the new shrine in the Hall. A sweet gift for a sweet scholar.
> **DEVIKA:** Then let it grow. It will know what to do. It has been studying.

**Result:** the Voices Shrine opens (Honeycomb; Tuskbloom line). The Tuskbloom follows you: if your party has room it joins (Lv = tier low end). Sets `PAN_VOICES_SHRINE`. A Pathtusk that is offered a Honeycomb at the Voices Shrine and then levels up becomes Vighnaward (see the checklist, 17.16).

### PAN-S22: "The Mountain of Herbs"
**Type:** Side (gift Echo, healing items)
**Where:** The Banyan Grove, the Lotus Steps, and four other isles   **Trigger:** talk to Pilgrim Kamala   **Needs:** `PAN_SKIFF`
**Reward:** Pawanlet (gift, high starting Bond), Herb Bundle x5 (cures all status conditions), flag `PAN_HERBS_DONE`

> *(A huge banyan tree, its roots hanging like curtains. An old woman sits on a root with a walking stick, coughing. A golden langur Echo swings down and offers her a leaf.)*
> **KAMALA:** Thank you, little one. No, I can't eat a leaf. *(cough)* It's kind of you.
> **KAMALA:** Hello, traveler! Don't worry about the cough. My knees complain too. I don't listen to them.
> **KAMALA:** I'm Kamala. I'm on pilgrimage. Every isle of the Wayfarers, before my next birthday.
> **KAMALA:** But this cough. The Lotus Steps have a healer, and she says: five herbs, from five isles.
> **KAMALA:** Do you know the story of the great monkey hero? My grandfather told it every monsoon.
> **KAMALA:** A prince was badly hurt. Only one herb on a far mountain could heal him.
> **KAMALA:** Hanuman leapt across the sea to fetch it. But when he got there, he didn't know which herb it was!
> **KAMALA:** So he lifted the whole mountain, and flew it back. Ha! When in doubt, bring everything.
> **KAMALA:** I'm sure your legs are shorter than his. But maybe you'd carry five little herbs?
> **{PLAYER} chooses:**
> - "Of course." → **KAMALA:** "Good child. Take my list. The Pawanlet will go with you. It insists."
> - "You should rest." → **KAMALA:** "I am resting. See? Sitting. Very restful. Now go, go."

*(Five herbs: ginger root from the Library garden (Lotus Steps), mint from Grandma Haru's terrace edge (Thousand-Gate Hill), bitter leaf from Mother Yetunde's garden (Sweetwater Bend), honey-thyme from the Sacred Oak hollow (Glenmorrow), and cliff-sage from the Flower-Fruit Rocks (Jade Moon Terraces). The last grows on a ledge out of reach.)*

> *(At the ledge, the Pawanlet leaps, grabs the sage... and pulls up the whole clump, roots, dirt and a surprised beetle.)*
> **NARRATOR:** It didn't know which leaf. So it brought them all.
> *(Back at the banyan. Kamala laughs so hard she stops coughing.)*
> **KAMALA:** The whole bush! Of course! The little one knows the story better than I do!
> *(The healer brews tea. Kamala drinks. Her cough eases.)*
> **KAMALA:** Better. Much better. My knees are still complaining. I still don't listen.
> **KAMALA:** This Pawanlet has been at my side for three days. Now it keeps looking at you.
> **KAMALA:** Take it, child. The hero in the story was loyal to the end. Be loyal back.
> **KAMALA:** When it loves you with its whole heart, and it's grown strong, it will carry mountains.
> **KAMALA:** And here, the healer made extra bundles. For your Echoes. Any ache, any trouble.

**Result:** gets a Pawanlet (gift, starts at 3 of 5 Bond hearts) and 5 Herb Bundles. Sets `PAN_HERBS_DONE`. Kamala then travels: she appears on a different isle each day with a new line.

### PAN-S23: "The Path Through the Ironwood"
**Type:** Side (gift Echo; seeds the expansion arc)
**Where:** Ironpath Forest, Sweetwater Bend   **Trigger:** talk to Smith Kunle at the forest smithy   **Needs:** `PAN_SKIFF`
**Reward:** Machetail (gift), TM-scroll *Pathcutter* (Metal), 2,000 coins, flag `PAN_IRONPATH_DONE`

> *(A smithy at the edge of a dark green forest. An anvil, a cooling barrel, palm fronds tied on the door. A tall man hammers a blade of iron. An iron-grey pup with a leaf-shaped tail sits beside him.)*
> **KUNLE:** Ha! Visitor. Good. Hold the tongs.
> *(He hammers three times. Done.)*
> **KUNLE:** I am Kunle. Ironworker. I keep the forest roads open.
> **KUNLE:** In Yoruba tradition, Ogun is honored as the orisha of iron. The one who clears the path.
> **KUNLE:** Smiths, hunters, drivers, anyone who uses iron. Many give him thanks before the work begins.
> **KUNLE:** My grandfather taught me: a road is a gift. You cut it for people you will never meet.
> **KUNLE:** The forest path to the River Shrine is closed. Vines, fallen trees. And something else. Black. Sticky.
> **KUNLE:** The festival is in three days. People must walk. So: we clear it. Then we go.
> **{PLAYER} chooses:**
> - "Let's go." → **KUNLE:** "Ha! You talk like me. Then we go."
> - "Something black and sticky?" → **KUNLE:** "Barrels. Grey hoods left them. I don't like it. Then we go."

*(Forest path: 5 blockages. Machetail cuts vines with its blade tail; the player's Echoes move logs. Wild Machetail and Trailhound in the grass. At the last clearing, 3 barrels of Blackout Ink and 2 grunts.)*

> **GRUNT A:** We're "storing" these. In the forest. Where nobody walks.
> **GRUNT B:** Because Censor Vell said nobody walks here. And then... people walked here.
> **BATTLE:** Redactor Grunt A (Tripup Lv 11 / Gatehound 23 / Gatehound 34 / Kerberax 46)
> **BATTLE:** Redactor Grunt B (Fibfin Lv 11 / Shiftsalm 23 / Shiftsalm 34 / Giftrick 46)
> **GRUNT B (defeated):** Okay, okay! We'll take the barrels! ...Where do we take them? Vell didn't say.
> **KUNLE:** Take them home. Then wash your hands. Then come to the festival. There's food.
> **GRUNT A:** ...There's food?
> *(The path is open. Sunlight. The river glitters through the trees.)*
> **KUNLE:** Ha! A road. A good road. Look.
> **KUNLE:** The pup wants to walk it with you. Machetail. It cuts, it guards, it never gets lost.
> **KUNLE:** Walk far with it leading. Very far. Twelve thousand steps. Then it becomes a road-maker like its elders.
> **KUNLE:** And take this scroll. Pathcutter. A good blow for clearing the way. Then we go.

**Result:** gets a Machetail (Lv = tier low end), TM-scroll *Pathcutter*. Sets `PAN_IRONPATH_DONE`. The forest path to the River Shrine stays open.

### PAN-S24: "Sweet River, Brass Bangles"
**Type:** Side (Mellotter and Cowricalf lines; seeds the expansion arc)
**Where:** The River Shrine and the Blue Lagoon, Sweetwater Bend   **Trigger:** talk to Mother Yetunde   **Needs:** `PAN_SKIFF`
**Reward:** Honeycomb x10, Brass Hand Mirror (key item, see below), flag `PAN_SWEETWATER_DONE`

> *(A riverbank shrine of carved wood. Brass bowls along a ledge. Yellow flowers on the water. A woman in blue and white hums, wiping a bowl. A golden otter sits on her foot, nibbling honeycomb.)*
> **YETUNDE:** *(humming)* ...Welcome, child. Sit. The river is talking. Listen first.
> **YETUNDE:** I am Yetunde. I keep this shrine, as my mother did, and her mother.
> **YETUNDE:** In Yoruba tradition, Oshun is honored as the orisha of sweet rivers, of love and of honey.
> **YETUNDE:** And where the river meets the sea, people honor Yemoja, the mother of the waters, who protects children.
> **YETUNDE:** People still sing to them, here and in many lands. My songs are older than me. I'm only borrowing them.
> **YETUNDE:** But look at the river today. Usually it shines like honey in the sun.
> **YETUNDE:** Today it's dull. The brass bowls are dull. Even the otter looks dull, and she is never dull.
> **{PLAYER} chooses:**
> - "What happened?" → **YETUNDE:** "Grey smears, upstream. Like someone washed ink in my river."
> - "How can I help?" → **YETUNDE:** "Polish. Clean. Patience. The river likes patience."

*(Part 1: Polish 7 brass bowls (a short rubbing minigame). Part 2: follow the grey smears upstream to the Ironpath Forest. If PAN-S23 is done the barrels are gone and the smears fade by themselves; if not, the player finds the barrels here first and is sent to Smith Kunle. Part 3: offer a Honeycomb at the River Shrine.)*

> *(The offering bowl glows. The river turns gold again. The otter squeaks and dives.)*
> **YETUNDE:** Ah. There. Do you hear her? Sweet water, singing again.
> **YETUNDE:** Come, walk with me to the lagoon. Someone else wants to meet you.
> *(At the Blue Lagoon, a gentle baby manatee with white cowrie shells swims to the shallows.)*
> **YETUNDE:** The calves come here because the water is calm. The mother of the waters protects her children.
> **YETUNDE:** Raise one with love, and one day, on the great River of Stars, it will hold a whole sea in its arms.
> **YETUNDE:** And the otter? The river of Sweetwater and your River of Stars, in Sunreed, are cousins. Rivers visit each other.
> **YETUNDE:** Bring a golden otter to the shrine by the Sunreed river. Give honey there. It will remember this place, and grow.
> **YETUNDE:** Take this little brass mirror. Not for vanity. For checking. Is my face kind today? Good.
> **YETUNDE:** And child: someone wanted this river forgotten. That is a strange thing to want.

**Result:** Honeycomb x10, the **Brass Hand Mirror** (key item: look into it at any shrine to see that shrine's favorite Offering). Sets `PAN_SWEETWATER_DONE` (counts toward the expansion arc).

### PAN-S25: "The Fox's Lost Key"
**Type:** Side (key item: Offering Ledger)
**Where:** Thousand-Gate Hill   **Trigger:** talk to Shrine-keeper Mr. Inoue at the bottom gate   **Needs:** `PAN_SKIFF`
**Reward:** **Offering Ledger** (upgrades the Offering Pouch), Gold Leaf x5, flag `PAN_FOX_KEY`

> *(A path of red gates winds up a hill like a ribbon. Rice terraces on either side. An old man in a plain grey work jacket sweeps the path. He bows to his broom when he finishes.)*
> **INOUE:** Ah. A guest. Welcome. Please excuse the broom. It works harder than I do.
> **INOUE:** I am Inoue. I sweep the gates and keep the small shrine at the top.
> **INOUE:** In Japan, many shrines to Inari, the spirit of rice and harvest, have gates like these. People give them in thanks.
> **INOUE:** White foxes are honored as Inari's messengers. Our fox Echoes carry a little key in their mouths. The key to the rice store.
> **INOUE:** This morning, a young one came to me with no key. Very embarrassed. It hid behind my broom.
> *(A white fox kit peeks out, ears flat.)*
> **INOUE:** Would you help it look? Please walk under the gates. Do not run. The footprints vanish if you run.
> **{PLAYER} chooses:**
> - "I'll walk slowly." → **INOUE:** "Thank you. Slowly is also how rice grows."
> - "Why do they vanish?" → **INOUE:** "Ha. Because the fox is shy. And because running on a shrine path is rude. Both."

*(Follow faint paw prints up the gate path at walking speed. Running resets them. They lead off the path to Grandma Haru's terrace.)*

> *(A tiny old woman in rubber boots stands knee-deep in a rice paddy, shaking her fist at a cloud.)*
> **HARU:** You! Cloud! Rain on MY terrace, not my neighbor's! ...Oh. Hello. Don't mind me. I'm scolding the weather.
> **HARU:** A key? Shaped like a little jewel? A crow took it. Over there. It's showing off.
> *(A wild Fledgedge sits on a scarecrow with the key.)*
> **BATTLE:** Wild Fledgedge (tier level) *(or Offer a Bright Feather and it trades)*
> *(The fox kit takes its key and does a happy spin. Then it bows. Then it falls over.)*
> **HARU:** Ha! Look at it. Like my grandson at the harvest dance.
> **HARU:** The rice is the children, you know. The foxes are the babysitters.
> *(At the top of the hill, Mr. Inoue rings a small bell.)*
> **INOUE:** Thank you. The little one will remember you. Foxes remember gifts.
> **INOUE:** May I see your Offering Pouch? Ah. It doesn't count anything.
> *(He tucks a thin folded book into the pouch.)*
> **INOUE:** An Offering Ledger. It keeps count of every Offering you make, and which Echoes were with you.
> **INOUE:** A fox messenger who walks with someone generous grows many tails, they say. Nine Offerings, at least.
> **INOUE:** And some Echoes are curious about gifts. They want to taste all five kinds. The ledger will tell you who.

**Result:** gets the Offering Ledger. Sets `PAN_FOX_KEY`. The ledger counts Offerings made with each Echo in the party (Ricegard: 9 Offerings, then Lv 40) and the kinds of Offering given straight to an Echo with **Give** from the pouch (Pebbleshell: all five kinds, then Lv 40). The Pouch always counted these; the ledger lets the player see them.

### PAN-S26: "Thirty Lucky Catches"
**Type:** Side (counter)
**Where:** Ebb Cove pier, Thousand-Gate Hill isle   **Trigger:** talk to Uncle Tsune   **Needs:** `PAN_SKIFF`
**Reward:** **Lucky Tally Float** (key item). At 30 catches: 3,000 coins, Gilded Ink x3, flag `PAN_LUCKY_30`

> *(A wooden pier. Nets drying. A round old man in a straw hat laughs at an empty net.)*
> **TSUNE:** Ha ha ha! Nothing! Again! What a beautiful nothing!
> **TSUNE:** I'm Tsune. Uncle Tsune, to everyone, even my uncle.
> **TSUNE:** Out here we tell of a laughing god of fishermen and good luck. He's always smiling, with a rod and a big red fish.
> **TSUNE:** My grandma said: if you can laugh at an empty net, the luck comes back to see what's so funny.
> **TSUNE:** That little bream Echo knows it too. Swims with the boats. Grins at everybody.
> **TSUNE:** A Breamlet brings luck to the ones it travels with. Thirty catches, and it grows plump and lucky itself.
> **TSUNE:** Here. A float. It bobs once for every Echo you catch while the bream's in your party.
> **{PLAYER} chooses:**
> - "Thirty? Easy!" → **TSUNE:** "Ha ha! That's what I said about fish. Go on, go on!"
> - "What if I miss?" → **TSUNE:** "Then you laugh! And try again! Ha ha ha!"
> **TSUNE (at 30 catches):** Thirty! Look at that float dance! Your bream is grinning ear to ear. Do fish have ears?
> **TSUNE:** Here, here. Luck shared is luck doubled. That's the only rule of fishing I know.

**Result:** gets the Lucky Tally Float (counts Echoes Inscribed while a Breamlet is in the party; Breamlet → Luckbream at 30). At 30, 3,000 coins and Gilded Ink x3. Sets `PAN_LUCKY_30`.

### PAN-S27: "The Wayfinder's Stars"
**Type:** Side (gear)
**Where:** The Canoe House, Hookstone Atoll   **Trigger:** talk to Navigator Kaimana   **Needs:** `PAN_SKIFF`, any 2 Pantheos Seals
**Reward:** **Wayfinder's Star Compass** (Accessory), flag `PAN_WAYFINDER`

> *(A long open house of wood and thatch beside a lagoon. A great double-hulled canoe rests on logs. A woman sits on the sand, drawing a circle of shells.)*
> **KAIMANA:** Aloha. E komo mai. Come in, come sit. Watch the shells, please.
> **KAIMANA:** I'm Kaimana. I'm a navigator. I sail without maps. Stars, waves, birds, clouds.
> **KAIMANA:** Navigators across the Pacific found tiny islands across a huge ocean this way. People still sail like this today.
> **KAIMANA:** Tell me. What do you notice, right now?
> **{PLAYER} chooses:**
> - "The wind." → **KAIMANA:** "Good. From where? Feel it on your face. That's your first star."
> - "The birds." → **KAIMANA:** "Good! Birds fly out to fish in the morning and home at night. They point to land."
> - "Nothing." → **KAIMANA:** "Ha. Then let's sit until you notice something. That's the whole lesson, really."
> **KAIMANA:** This circle of shells is a star compass. The stars rise in one house and set in the house across.
> **KAIMANA:** We tell stories of Maui here. He fished up islands with a magic hook. He lassoed the sun to make the days longer.
> **KAIMANA:** Every keiki knows it. The little pigeon Echoes with the fishhooks love that story. They fly toward sunrise.
> **KAIMANA:** Tonight, we sail. You steer. I'll only ask questions.

*(Night voyage on the Cloud Skiff, a 5-step minigame: pick where a named star will rise, feel the swell, follow a homing bird, avoid a cloud squall, find Hookstone again. Wrong answers just make the trip longer, with more questions.)*

> **KAIMANA (on arrival):** You found it. No map. Just you, noticing.
> **KAIMANA:** Here. This is a teaching compass, the kind students practice with. I carved it for a class. Now it's yours.
> **TUTORIAL:** Wayfinder's Star Compass (Accessory): the menu shows which way the nearest shrine is that you haven't used today. The Cloud Skiff can sail straight to any isle you've visited, from any pier.
> **KAIMANA:** Remember. The compass is in your head. This is just to remind you to look up.

**Result:** gets the Wayfinder's Star Compass. Sets `PAN_WAYFINDER`. Kaimana gives the Hookpip hint: "The hook-pigeons grow strong at dawn. Like Maui catching the sun."

### PAN-S28: "Guests of the Mountain"
**Type:** Side (evolution item)
**Where:** Ember Crown trailhead and slopes, Hookstone Atoll   **Trigger:** talk to Auntie Leilani   **Needs:** `PAN_SKIFF`, any 2 Pantheos Seals
**Reward:** **Lava Pearl** (evolves Magmagoose into Calderose), flag `PAN_LAVA_PEARL`

> *(A trail into green ferns. Steam curls from black rock higher up. A woman in a ranger's sun hat stands by a sign: STAY ON THE TRAIL. A Nenember gosling waddles at her feet.)*
> **LEILANI:** Aloha. Welcome to Ember Crown. Before you go up, a few things.
> **LEILANI:** Stay on the trail. Don't touch the shiny golden threads on the rocks. They're glass, and sharp.
> **LEILANI:** Many Hawaiian families honor Pele, the goddess of the volcano. They call those threads her hair.
> **LEILANI:** We are guests here. Guests wipe their feet, and guests don't take things home from someone else's house.
> **LEILANI:** And that's my problem today. Somebody took three stones from the mountain.
> **LEILANI:** Lava stones. For souvenirs. Now they feel bad, and they want to give them back, but they're too shy.
> **{PLAYER} chooses:**
> - "I'll find them." → **LEILANI:** "Mahalo. Be gentle. Feeling bad is already a kind of sorry."
> - "Who took them?" → **LEILANI:** "Visitors. From all over. Even a Toonvale fellow. He's been bouncing nervously all morning."

*(Find the three visitors: the Traveler from Toonvale (Concordia), Kid Theo (Concordia), and Paddler Makoa's cousin on the Atoll beach. Each gives a stone. Carry them back up the trail to the spots they came from, marked by small gaps in the rock.)*

> **TRAVELER FROM TOONVALE:** *BOING!* Sorry. It's been in my pocket all week. It felt... heavy. Not rock-heavy. Sorry-heavy.
> **THEO:** My dad said it was just a rock. I said, "It's somebody's rock." He said, "Eat your peas." I'm giving it back.
> *(At the last gap, the ground rumbles softly. Steam puffs. The Nenember honks.)*
> **LEILANI:** There. Everything where it belongs. Feel that? The mountain is quiet. Settled.
> **LEILANI:** You did that with your feet and your manners. That's the best kind of help.
> **LEILANI:** Now, I make these myself. In my workshop kiln, from glass, the way my uncle taught me.
> *(She holds out a round, glowing red-black bead.)*
> **LEILANI:** A Lava Pearl. The mountain's own stones stay on the mountain. But this one, I made for you.
> **LEILANI:** Give it to a lava goose when it's ready. It'll grow wings like rivers of fire.
> **LEILANI:** And next time you visit a mountain, anywhere? Take photos. Leave footprints. That's all.

**Result:** gets a Lava Pearl. Sets `PAN_LAVA_PEARL`. Leilani makes one more Lava Pearl for each new Nenember the player catches and shows her (one per day).

### PAN-S29: "The Firebird's Feather"
**Type:** Side (gear; choice with a lasting effect)
**Where:** The Storyhouse and the Firebird Glade, Birchwood Hollow   **Trigger:** talk to Kid Vasya   **Needs:** `PAN_SKIFF`, any 2 Pantheos Seals
**Reward:** **Firebird Plume Cap** (Head), flag `PAN_FIREBIRD_SHARED` or `PAN_FIREBIRD_GRABBED`

> *(A forest of white birches. A wooden storyhouse with a carved roof and a warm stove. A boy in a too-big coat stands guard by an apple tree with a stick.)*
> **VASYA:** Halt! Who goes there? I'm not scared. I'm Vasya. I'm guarding.
> **VASYA:** Something steals Babushka's golden apples every night. Glowing. Fast. I'm not scared of it.
> **VASYA:** ...I'm a little scared of it.
> *(Inside, an old woman stirs soup and peers over her glasses.)*
> **ZOYA:** You've met my guard. Very fierce. Asleep by nine every night.
> **ZOYA:** I am Zoya. I tell stories. Sit. Listen. *(Her voice drops very low.)* Once upon a time...
> **ZOYA:** ...a king had a tree of golden apples. Every night, one apple vanished.
> **ZOYA:** His youngest son kept watch. At midnight, the whole garden lit up like a sunrise.
> **ZOYA:** The Firebird! Feathers of flame! He grabbed its tail. It got away. But one feather stayed in his hand.
> **ZOYA:** And that one feather began the greatest adventure of his life. *(She giggles.)* Every good quest starts with a feather.
> **ZOYA:** Vasya wants a feather. I want my apples. The glowing one wants... well. Ask it.

*(Wait in the glade at night. At midnight, the glade lights gold. A wild Plumeblaze lands on the apple tree. Vasya grabs the player's sleeve.)*

> **VASYA:** That's it! Grab its tail! Like the prince! Quick!
> **{PLAYER} chooses:**
> - "Grab its tail!" → *(You lunge. The bird shrieks and bursts away. One feather drifts down, flickering.)* **VASYA:** "We got one! ...Why does it look sad?"
> - Offer a Bright Feather and roll it an apple → *(The bird tilts its head. It eats the apple. It tucks your feather into its wing. Then it plucks one of its own and drops it at your feet.)* **VASYA:** "It... gave it to us?"
> **BATTLE (if you grabbed):** Wild Plumeblaze (tier level, it is angry: its first move always hits first)
> *(Back at the stove. Zoya turns the feather over in her fingers.)*
> **ZOYA (if shared):** A feather freely given. That's a better beginning than the prince ever had.
> **ZOYA (if shared):** The bird will come back now. Every night. For apples. I'll plant more trees. Bah. I'll get Bogdan to.
> **ZOYA (if grabbed):** A feather that was snatched. It still glows. But see how it flickers? It remembers.
> **ZOYA (if grabbed):** Next time, child, ask first. Even firebirds like to be asked.
> *(Zoya stitches the feather into a little cap.)*
> **ZOYA:** There. A Firebird cap. It will glow a little in the dark. Not much. Enough to find your way to the soup.
> **TUTORIAL:** Firebird Plume Cap (Head): a small glow lights dark places around you (half the reach of Light). At night, wild Blaze-type Echoes appear 20% more often.
> **VASYA:** I'm going to start a quest now. ...After breakfast. And after my nap.

**Result:** gets the Firebird Plume Cap. If shared (`PAN_FIREBIRD_SHARED`), Glowpheas-line Echoes appear twice as often in the glade, and a wild Zharplume visits the apple tree on T4. If grabbed (`PAN_FIREBIRD_GRABBED`), the glade stays normal, and Vasya's later line is "Babushka says ask first. I asked my sister if I could have her cake. She said no. Asking is hard."

### PAN-S30: "The Hut That Walked Away"
**Type:** Side (spooky-fun)
**Where:** The Hut Clearing, Birchwood Hollow   **Trigger:** talk to Woodcarver Bogdan   **Needs:** `PAN_SKIFF`, any 2 Pantheos Seals
**Reward:** TM-scroll *Pestle Pound* (Toon), Bright Feather x5, flag `PAN_HUT_FOUND`

> *(A clearing full of tiny wooden huts, each about the size of a doghouse. One empty spot, with two chicken-footprints leading into the dark trees.)*
> **BOGDAN:** Bah. Hold this. *(He hands {PLAYER} a plank.)*
> **BOGDAN:** I'm Bogdan. I build huts. For tools. For firewood. For nobody, sometimes. I just like huts.
> **BOGDAN:** Last night, my best little storage hut stood up and walked into the forest. On chicken legs.
> **BOGDAN:** Every child here knows the story. The forest witch lived in a hut on chicken legs that turned and walked wherever it liked.
> **BOGDAN:** I always thought that was just a story. Now my rake is in a hut that's somewhere in the woods.
> **BOGDAN:** Bring it back? The old tale says you have to say the right words to make it turn around.
> **{PLAYER} chooses:**
> - "What are the words?" → **BOGDAN:** "Ask Zoya. She remembers everything. Bah. She remembers MY birthday, which is annoying."
> - "I'll just grab it." → **BOGDAN:** "Grab a hut. Ha. Try. Tell me how it goes."

*(At night, follow chicken prints through the birches. Lanterns glow on a fence. A little hut on scrawny chicken legs spins in place, smoke puffing from its chimney: a wild Cluckhut. It chases you if you run, and sits down if you stand still. Zoya's words are in the Storyhouse; she teaches them if asked.)*

> *(The hut has its back to you, its door facing the trees.)*
> **{PLAYER} chooses:**
> - "Little hut, little hut, turn your back to the forest and your front to me!" → *(It creaks, turns, and plops down. The door swings open. Bogdan's rake falls out.)*
> - "Come here, hut!" → *(It squawks and runs at you!)*
> **BATTLE (either way):** Wild Cluckhut (tier level). If you said the words, it starts the battle asleep.
> *(Back at the clearing. The storage hut is a regular hut again. Bogdan stares at it.)*
> **BOGDAN:** It's just a hut. It was always just a hut. That little chicken-legged Echo was living in it.
> **BOGDAN:** Bah. Fine. I'll build it its own hut. With legs. Painted ones.
> **BOGDAN:** Take this scroll. Pestle Pound. The old witch rode in a giant mortar and steered with a pestle. Bonk.
> **BOGDAN:** Those hut-Echoes grow big and spooky when the moon is high, near old standing stones. Zoya says. Don't ask me why. Ask Zoya. Bah.

**Result:** TM-scroll *Pestle Pound* (Toon), Bright Feather x5. Sets `PAN_HUT_FOUND`. Gives the Witchroost hint (Lv 42 at midnight at the Standing Stones in Glenmorrow).

### PAN-S31: "The Weaver's Gift"
**Type:** Side (gear)
**Where:** The Condor Terraces and the Weavers' Yard   **Trigger:** talk to Mama Rosa   **Needs:** `PAN_SKIFF`, any 2 Pantheos Seals
**Reward:** **Terrace Weaver's Poncho** (Top), flag `PAN_PONCHO`

> *(Green terraces climb a mountain like giant stairs. Alpacas graze. A woman in a wide hat digs potatoes and holds each one up to the light.)*
> **ROSA:** This one is Little Red. This one is Grandmother's Nose. This one... this one is a rock. Hello!
> **ROSA:** I'm Rosa. Mama Rosa, the whole mountain calls me. I grow potatoes. Sixty kinds. Every one has a name.
> **ROSA:** Our people have farmed these mountains on terraces for a very long time.
> **ROSA:** Many Andean families honor Pachamama, Mother Earth. We give thanks to her before planting and after harvest.
> **ROSA:** Today is harvest. Help me dig? Then my daughter Killa wants to meet you.
> **{PLAYER} chooses:**
> - "Show me how." → **ROSA:** "Gently. Like you're waking someone up."
> - "Sixty names?" → **ROSA:** "Sixty-one. I named one after you just now. You'll see which one. It's handsome."

*(Part 1: Dig 10 potatoes (a short minigame). A Woolsprout follows you, its wool sprouting potato flowers. Part 2: Carry the first potato up to the cairn on the High Pass and add a stone to the pile with a thank-you, as the farmers do. Part 3: Weaver Killa needs three dyes: red from the cactus-bug cochineal on the terrace walls, yellow from flowers on the pass, and blue from a plant only Herder Wayra knows. Wayra battles you first.)*

> **WAYRA:** You want my blue? Beat my alpacas! They're very fluffy and very serious.
> **BATTLE:** Herder Wayra (Woolsprout Lv 11 / Terrapaca 23 / Terrapaca 35 / Earthfleece 47)
> **WAYRA (defeated):** Ha! The fluff lost! Here, the blue leaves. Boil them long.
> *(The Weavers' Yard. A young woman sits with a loom strapped around her back, weaving fast.)*
> **KILLA:** ...Today is a red day.
> **KILLA:** I'm Killa. I weave. Every pattern means something. A river. A mountain. A road.
> **KILLA:** I'll weave your road. Where you came from. Where you went. Sit still. Tell me.
> *(The player names three places they've been. Killa weaves. Minutes pass. A poncho of red, yellow and blue.)*
> **KILLA:** There. This zigzag is the Sky Bridge. These little squares are the isles. This line... is you, walking.
> **KILLA:** It's a work poncho. For the cold mountains. For carrying things. Wear it. Get it dirty.
> **TUTORIAL:** Terrace Weaver's Poncho (Top): warm in cold places. Verdant-type Echoes in your party gain 10% more EXP. In Pantheos, Offerings you find lying on the ground come in pairs.
> **ROSA:** And the alpaca? It wants to come. Raise it well. When it's grown, take it up to the Keystone Arch, the highest place in the sky.
> **ROSA:** Give thanks there with Gold Leaf, then let it grow. The earth and the sky are close up there.

**Result:** gets the Terrace Weaver's Poncho. Sets `PAN_PONCHO`. The Woolsprout that followed joins if there is room (Lv = tier low end).

### PAN-S32: "Nine Tales on the Steps"
**Type:** Side (counter, gear)
**Where:** The Spider's Corner, Storyteller's Steps, Concordia   **Trigger:** talk to Auntie Efua at night (20:00 or later)   **Needs:** `PAN_MET_SELENE`
**Reward:** **Tale Tally** (key item). After all 9 tales: **Storyteller's Satchel** (Back), flag `PAN_NINE_TALES`

> *(Halfway up the Storyteller's Steps, a ring of cushions under a lantern. A woman in a bright head wrap waves {PLAYER} over. A small spider Echo with a striped hat sits on her shoulder.)*
> **EFUA:** Come, come! A new face. Sit. The cushions don't bite. The spider might. Ha! No, he won't.
> **EFUA:** I'm Auntie Efua. My people are Akan, from across the sea. My family came to the Wayfarer Isles long ago.
> **EFUA:** Akan storytellers begin like this. *"We do not really mean, we do not really mean, that what we are going to say is true."*
> **EFUA:** Because a story isn't true like a stone is true. It's true like a friend is true.
> **EFUA:** Here on the Steps, there are nine tales to hear. Three from Kallias. Three from me. And three from pilgrims passing through.
> **EFUA:** Hear one each night. The spider Echoes collect stories. Hear all nine with one in your party, and watch it grow.
> **EFUA:** Here, a Tale Tally. A string with nine knots. Old Kallias tied it. He ties terrible knots.

**The nine tales** (one per night, 20:00-04:59; any order; each sets a knot):

| # | Teller | Tale | One-line summary |
|---|---|---|---|
| 1 | Old Kallias | The Sun Above and the Night Below | Pantheos's own legend (PAN-N-LEGEND) |
| 2 | Old Kallias | The Tortoise and the Hare | An old Greek fable: slow and steady wins the race |
| 3 | Old Kallias | The Weaver and the Spider | A proud weaver who would not thank her teacher becomes the first spider, and keeps weaving forever |
| 4 | Auntie Efua | How Anansi Bought the Stories | The spider pays the sky god's price, a python, a leopard and hornets, and wins every story for the world |
| 5 | Auntie Efua | Anansi and the Pot of Wisdom | The spider tries to hide all the wisdom up a tree, and his little son shows him a smarter way to climb |
| 6 | Auntie Efua | Why the Spider Has a Thin Waist | Greedy for two feasts at once, the spider ties ropes to both and gets squeezed in the middle |
| 7 | Pilgrim Kamala (after PAN-S22) | The Race Around the World | Two brothers race around the world; one simply walks around his parents, because they are his whole world |
| 8 | Navigator Kaimana (after PAN-S27) | Maui and the Slow Sun | The sun moves too fast for anyone to dry their cloth, so Maui lassoes it and asks it to slow down |
| 9 | Babushka Zoya (after PAN-S29) | The Feather That Started a Quest | The youngest son, the golden apples and the Firebird's feather |

> **EFUA (after tale 6):** "...And that is why the spider's waist is thin to this day. Ha! Greed squeezes. Remember that at dinner."
> **EFUA (after all nine):** Nine knots! You listened to every one. Do you know how rare that is?
> **EFUA:** In the tale, Anansi carried all the world's stories in a pot. Then he shared them. That's the important part.
> **EFUA:** Here. A satchel woven of spider silk. My grandmother's. For carrying stories. And snacks.
> **TUTORIAL:** Storyteller's Satchel (Back): after each won battle, a 10% chance to find an Offering. In Pantheos, shrine riddles show the first letter of the answer.
> **EFUA:** Now go and tell someone a story. That's the rent for the satchel.

**Result:** gets the Tale Tally, then the Storyteller's Satchel. Sets `PAN_NINE_TALES`. A Riddlespin that is in the party for all nine tales becomes Skeinsage at Lv 40 ("Level 40 after hearing every tale on the Storyteller's Steps"). If the player hears some tales without a Riddlespin, Efua retells any tale on request.

### PAN-S33: "The Pot That Never Empties"
**Type:** Side (evolution item)
**Where:** Glenmorrow: the Healing Inn kitchen and the village green   **Trigger:** talk to Cook Dermot   **Needs:** `PAN_SEAL_1`
**Reward:** **Bottomless Ladle** (evolves Cauldrursa into Goodbruin), Honeycomb x5, flag `PAN_LADLE`

> *(A steaming kitchen. A red-faced man stirs a pot taller than he is. A bear cub sits IN a second, smaller pot, hugging a tiny harp.)*
> **DERMOT:** Stir, stir, stir, never stop, that's the secret, hello there! Sit! No, not in the pot!
> **DERMOT:** Dermot. Cook. Tonight's the Harvest Feast. The whole of Glenmorrow eats here. And the mist. The mist eats too.
> **DERMOT:** In the old Irish tales, a great good god had a cauldron that never ran empty. Nobody ever left hungry.
> **DERMOT:** He had a harp that changed the seasons, too, and a club so big it took eight men to carry. Busy fellow.
> **DERMOT:** This cub has been sitting in my soup pot since dawn. I think it wants to help. Or eat. Both.
> **DERMOT:** Problem is, I lost my big ladle. The good one. Can't serve a feast with a teaspoon.
> **{PLAYER} chooses:**
> - "Where did you lose it?" → **DERMOT:** "If I knew that, it wouldn't be lost! Ha! Stir, stir. Ask around."
> - "I'll help serve." → **DERMOT:** "Grand! First, ladle. Then twenty bowls. Then nap. In that order."

*(Ask three villagers: Shepherd Dougal saw it near the Sacred Oak; Oak-Keeper Rowan says a bear cub carried it into the hollow; in the hollow, a wild Cauldrursa is stirring an empty puddle with it.)*

> **BATTLE:** Wild Cauldrursa (tier level) *(or Offer Honeycomb and it hands you the ladle)*
> *(Back in the kitchen. Serve 20 villagers in a quick serving minigame. Harper Aoife plays. The cub serves the last bowl to Rowan.)*
> **ROWAN:** A bear serving soup. In my day, bears only served themselves. Times change. For the better.
> **DERMOT:** Twenty bowls! And the pot's still full. Look at it! Full! How?
> *(The cub looks very pleased with itself.)*
> **DERMOT:** Ha! It's been topping it up. From where? Don't know. Don't ask a good thing questions.
> **DERMOT:** Take the ladle. No, take it. It's yours now. Look at it. It's never once come up empty.
> **DERMOT:** A Cauldrursa that holds a ladle like that, well. It'll grow into a great big kindly chief of a bear. Feeding everyone.

**Result:** gets the Bottomless Ladle. Sets `PAN_LADLE`. The Cauldcub in the pot can be battled and caught afterwards (once).

### PAN-S34: "The Four Rain Jars"
**Type:** Side (weather service)
**Where:** The Rain Jar Shrine, Featherstep   **Trigger:** talk to Rain-Keeper Atl   **Needs:** `PAN_SEAL_2`
**Reward:** Atl's rain service, TM-scroll *Jade Downpour* (Tide), flag `PAN_RAIN_FEATHERSTEP`

> *(A terrace above the Feather Market. Four big jade jars with lids. Clouds hover just above them, as if waiting. A young man sighs at the sky, then grins, then sighs again.)*
> **ATL:** Sunny! No, cloudy. Sunny again. Ugh. I'm Atl. I'm in a weather mood.
> **ATL:** I keep the rain jars. In the old Aztec tales, the rain god kept four great jars on the mountaintop.
> **ATL:** One poured gentle rain, the kind that grows the maize. The others poured... less useful weather.
> **ATL:** Frost. Hail. Rain so hard it knocks the corn flat. He'd tip whichever he liked.
> **ATL:** Our jars are much smaller. But they still matter. And someone painted over the labels. Grey. Blank.
> **ATL:** Now I don't know which jar is which! If I open the wrong one... well. Snow in Featherstep. Again.
> **{PLAYER} chooses:**
> - "Again?" → **ATL:** "Last spring. The kids loved it. The maize did not."
> - "Let's figure it out." → **ATL:** "Yes! Clues! I love clues. I'm sunny again."

*(A logic puzzle. Each jar has a hint: frost on the rim, a tiny hailstone inside, a lid that rattles in wind, a lid with a sprouting seed. Ask Terrace farmer Ehecatl, Abuela Xochitl and a wild Gogglet (it sits on the right jar). Pick the gentle-rain jar.)*

> **{PLAYER} chooses a jar:**
> - The seed jar → *(Soft rain falls on the terraces. Frogs sing.)* **ATL:** "YES. Gentle rain! The maize is dancing! Look!"
> - The frost jar → *(Snowflakes. Kids cheer.)* **ATL:** "...Again. Okay. Close the lid. Try another." *(choose again)*
> - The hail jar → *(Tink-tink-tink.)* **ATL:** "OW. Small ow. Lid! Lid!" *(choose again)*
> - The wind jar → *(A gust. Every kite in Featherstep lifts at once.)* **ATL:** "Ha! Itzel will like that one. But no." *(choose again)*
> *(Atl paints new labels: four little pictures, so no one forgets again.)*
> **ATL:** Pictures! Nobody can rub out a picture you remember.
> **ATL:** Now. A deal. Bring me a Honeycomb, I'll pour gentle rain over Featherstep and the Span of Plumes.
> **ATL:** Bring me a Bright Feather, I'll shake the storm jar. Thunder! Lightning! Until six o'clock.
> **ATL:** Once a day. The jars need a rest. So do I. Weather is tiring.
> **ATL:** The goggle-eyed frog Echoes, by the way? They love a thunderstorm here. Love it. They grow huge.

**Result:** TM-scroll *Jade Downpour* (Tide). Sets `PAN_RAIN_FEATHERSTEP`. Once a day, Atl calls rain (Honeycomb) or a thunderstorm (Bright Feather) over Featherstep and the Span of Plumes until 18:00. (Gogglet: Stormtoad → Jadedeluge at Lv 38 in a Featherstep thunderstorm.)

### PAN-S35: "The Carp at the Dragon Gate"
**Type:** Side (evolution item)
**Where:** Dragon Gate Falls, Span of Lanterns   **Trigger:** talk to Falls-keeper Auntie Lian   **Needs:** `PAN_SEAL_2` (Surf)
**Reward:** **Dragon Pearl** (evolves Rainwyrm into Seathrone), flag `PAN_DRAGON_PEARL`

> *(Halfway along the Span of Lanterns, a waterfall pours off the edge of the bridge into the clouds below. Gold koi leap at it, again and again. A woman with a paper fan jumps up and down.)*
> **LIAN:** Jump! JUMP! Ohhh, so close! Again! You can do it!
> **LIAN:** Oh! Hello! I'm Lian. I watch the falls. Mostly I cheer. Somebody has to.
> **LIAN:** There's an old tale. A carp that swims all the way up the Yellow River and leaps the Dragon Gate falls...
> **LIAN:** ...becomes a dragon! Whiskers, horns, the whole thing. People say it when someone works very hard and wins.
> **LIAN:** And the Dragon Kings of the four seas keep pearls that call the rain. My grandmother said so. She also said I talk too much.
> **LIAN:** One Leapkoi has tried the falls every day for a month. Today it's so tired. Look at it.
> **LIAN:** Three rocks fell into the pool. They're in its way. And a greedy crow keeps stealing its rest-stone.
> **{PLAYER} chooses:**
> - "Let's clear the way." → **LIAN:** "Yes! But don't lift it up the falls. It has to jump by itself. That's the point!"
> - "Can't it just give up?" → **LIAN:** "It COULD. Anyone could. That's what makes it brave."

*(Surf the pool. Move 3 rocks (Surf-push). Chase off a wild Fledgedge (battle, or Offer a Bright Feather). Then wait for rain, or ask Floodwatcher Nakht or Rain-Keeper Atl for rain somewhere, then return; the falls run strongest in rain. Lian's cheering is mandatory.)*

> **LIAN:** It's raining! The falls are huge! NOW! JUMP!
> *(The Leapkoi leaps. It hangs in the air. It makes it. A flash. A young whiskered carp-dragon twists in the spray.)*
> **LIAN:** IT DID IT! IT DID IT ITSELF! I'm crying! I'm cheering! I'm doing both!
> *(The new Gatefin circles the pool and drops something shiny at your feet. A glowing blue pearl.)*
> **LIAN:** A Dragon Pearl! The dragons give them to the ones who helped. Not lifted. Helped.
> **LIAN:** When you have a great rain-dragon of your own, give it this. It'll become a king of the sea.
> **LIAN:** And if you ever have a hard day, come here. I'll cheer for you too. JUMP!

**Result:** gets a Dragon Pearl. Sets `PAN_DRAGON_PEARL`. A Leapkoi of your own that levels up at Dragon Gate Falls at Lv 32+ becomes Gatefin ("Level 32 at a waterfall on the Span of Lanterns"). Lian gives another Dragon Pearl each time one of your Echoes becomes a Gatefin here.

### PAN-S36: "Lantern Night"
**Type:** Side (gear)
**Where:** Lotus Moon Pond, Jade Moon Terraces   **Trigger:** talk to Lantern-Maker Wei on a full-moon night, or after beating him on the Span of Lanterns   **Needs:** `PAN_MET_SELENE`
**Reward:** **Lantern-Silk Sash** (Bottom), Osmanthus Blossom x5, flag `PAN_LANTERN_NIGHT`

> *(A round pond of pink lotuses under the moon. Paper lanterns float on it. Wei sits surrounded by unfinished lanterns.)*
> **WEI:** Every lantern holds a wish. Tonight I need a hundred. I have... thirty-one. And a cut on my thumb.
> **WEI:** It's Lantern Night. We float them on the pond, and the lotus Echoes come up to see.
> **WEI:** You know the tale of the lotus boy? A brave boy who got into big trouble with a sea dragon king.
> **WEI:** His teacher rebuilt him from lotus roots and leaves. He came back fierce and kind, on wheels of wind and fire.
> **WEI:** The pink axolotl Echoes in this pond love that story. They roll around in circles pretending to have wheels.
> **WEI:** Help me fold? Then light? Then float? The wishes are the most important part. Please don't wish for snacks. Okay, one snack.
> **{PLAYER} chooses:**
> - "Teach me to fold." → **WEI:** "Corner to corner. Gently. Like a secret."
> - "What do I wish for?" → **WEI:** "Anything. But wishes for other people float higher. That's not a rule. It's just true."

*(Fold 10 lanterns (minigame). Light them from a Hearthling, if one is in the party, or from Wei's candle. Choose a wish for each of the last three: "for Sage," "for Grandpa Wren," "for the Echoes," "for me," "for snacks." The lanterns drift out. Lotalotl rise to the surface and follow them.)*

> **WEI (if you wished for others):** Look how high they go. Told you.
> **WEI (if you wished for snacks):** That one's wobbling. It's carrying a dumpling's worth of hope.
> **WEI:** Thank you. A hundred lanterns. Well, forty-one. That's a hundred in lantern-maker numbers.
> **WEI:** Take this sash. Lantern silk. It glows faintly when the moon is up. The night Echoes find it calming.
> **TUTORIAL:** Lantern-Silk Sash (Bottom): at night in Pantheos, the Rune Ring needle spins 10% slower.
> **WEI:** And the little axolotls? Raise one to its wheels, then bring it back here when it's strong. Level 38. The pond remembers.

**Result:** gets the Lantern-Silk Sash. Sets `PAN_LANTERN_NIGHT`. Gives the Lotalotl hint (Wheelotl → Pyrolotus at Lv 38 at Lotus Moon Pond). If a Hearthling lit the lanterns and is leading, Wei says: "Offer it an Osmanthus Blossom at the Jade Moon shrine. It will become a lantern itself."

### PAN-S37: "The Ziggurat's Gate Riddles"
**Type:** Side (Cuneibull encounter)
**Where:** The Lapis Ziggurat   **Trigger:** talk to Tablet-Keeper Belit   **Needs:** `PAN_SKIFF`, any 3 Pantheos Seals
**Reward:** Cuneibull encounter, Clay Tablet of Gates (key item), Gilded Ink x3, flag `PAN_ZIGGURAT_GATES`

> *(A stepped tower of blue-glazed bricks, gleaming like a night sky. Seven gates up its front. At the top gate, two huge winged-bull statues with curled stone beards.)*
> **BELIT:** Welcome to the Ziggurat. Please walk on the left. Please don't lick the bricks. People do.
> **BELIT:** I am Belit, keeper of the Tablet House. We keep the oldest written stories of all, pressed into clay.
> **BELIT:** In old Mesopotamia, they wrote with a reed pressed into wet clay. Little wedge shapes. Let us write it in clay, so it lasts.
> **BELIT:** Those two bulls at the top gate are guardians. In the old palaces, winged bulls with wise faces stood at every great door.
> **BELIT:** These two are statues. Mostly. One of them has been blinking. I wrote it down. On clay.
> **BELIT:** Each of the seven gates has a riddle. Answer all seven, and the gate guardians will judge you.
> **{PLAYER} chooses:**
> - "Seven riddles. Ready." → **BELIT:** "Splendid. Slowly. Clay doesn't rush."
> - "What happens if I'm wrong?" → **BELIT:** "You try again. The gates are patient. They've been here a while."

| Gate | Riddle | Answer |
|---|---|---|
| 1 | "I am written but never spoken. I am older than every king, and I still remember their names." | A clay tablet |
| 2 | "Two rivers run beside me. I am the land between them." | The land between the rivers |
| 3 | "I was the first to count the days, by watching me grow fat and thin." | The moon |
| 4 | "I have a wedge for a mouth and a reed for a body. I speak only when I'm pressed." | A writing reed |
| 5 | "I am the first light of evening and the last light of morning." | The evening star |
| 6 | "Guard me, and I keep out danger. Open me, and I let in friends." | A gate |
| 7 | "I am the shortest word for welcome. You say it with your hands open." | "Come in" |

> *(At the seventh gate. Stone cracks. One winged bull lifts its head. Its lapis beard clinks.)*
> **NARRATOR:** It looks at you for a long time. Then it steps down off its plinth on five sturdy legs.
> **BELIT:** Five legs! The old carvers gave them five, so they'd look right from the front AND from the side.
> **BELIT:** Clever people. Clever bull. It wants to see if you're worthy of the gate.
> **BATTLE:** Cuneibull (T1 Lv 15 / T2 27 / T3 39 / T4 52). Can be Inscribed. Offering Gold Leaf before the battle doubles the Rune Ring zone.
> **BELIT (if caught):** It chose to go with you. I'll press that onto a tablet. "The bull went traveling."
> **BELIT (if not caught):** It's gone back to its plinth. It'll wait. Rare stone bulls are seen on the stairs now and then.
> **BELIT:** Take this tablet. It lists the seven gates. You'll want it... if you ever go down instead of up.

**Result:** Cuneibull encounter (once; afterwards rare on the Ziggurat stairs at T3+). Gets the Clay Tablet of Gates (key item, used in PAN-E18). Sets `PAN_ZIGGURAT_GATES`. The second bull statue stays a statue (it helps in PAN-M13).

### PAN-S38: "Every Door Has Two Faces"
**Type:** Side (Doormarm shrine)
**Where:** The Twofold Arch, Pilgrim Pier, and Concordia   **Trigger:** talk to Captain Junia at dawn or dusk   **Needs:** `PAN_SKIFF`
**Reward:** the Twofold Arch shrine opens (Doormarm), Honeycomb x5, flag `PAN_TWOFOLD`

> **JUNIA:** Psst. Look at the arch. No, don't look. Look without looking.
> *(For a moment, a marmot curled around the top of the arch, one face young, one face old. Then it's gone.)*
> **JUNIA:** The arch marmot. It only shows itself at beginnings and endings. Dawn. Dusk. First days. Last days.
> **JUNIA:** The Romans named their first month after the two-faced guardian of doors. The month of beginnings.
> **JUNIA:** If you want to meet it properly, help three people who are starting something, or finishing something.
> **JUNIA:** Onward! Or backward. Both, really.

*(Three small scenes in Concordia, in any order.)*

> **ACOLYTE LYSANDER (beginning):** It's my first day lighting the Hall lamps by myself. What if I do it wrong?
> **{PLAYER} chooses:**
> - "Look back: you practiced." → **LYSANDER:** "I did practice. Two hundred times. Okay. Okay!"
> - "Look forward: it'll be fine." → **LYSANDER:** "Fine. Fine is good. Fine is a lamp that's lit."
> **ELDER PTOLEMY (ending):** Today's my last day as the Steps' bell-ringer. Fifty years. Ding. Ding. Ding.
> - "Look back: fifty years!" → **PTOLEMY:** "Fifty years of shouting, then ringing. Not bad. Not bad at all."
> - "Look forward: what's next?" → **PTOLEMY:** "Next? Napping. Competitively."
> **PILGRIM KAMALA (or a Skiff pilgrim, if PAN-S22 isn't done) (both):** I'm leaving Concordia tomorrow. Back to the isles. I'll miss it here.
> - "You'll come back." → **KAMALA:** "Doors go both ways. That's why they're doors."
> *(At the arch, at dawn or dusk. The marmot sits on the keystone, both faces watching {PLAYER}.)*
> **JUNIA:** There it is. One face says "remember." The other says "go." It wants a sweet offering. Honey, the Romans gave at the new year.
> **TUTORIAL:** The Twofold Arch is now a shrine. Offer Honeycomb at dawn or dusk to call Doormarm.

**Result:** the Twofold Arch shrine opens. Sets `PAN_TWOFOLD`. Doormarm (single stage) appears there at dawn and dusk (17.4).

### 17.8 Expansion evolution quests

Several new families have **split** evolutions. In these quests the player's choices retell the myth's turning point and set up the branch. The engine checks the real conditions (listed under each quest); the quest makes sure the player can meet them on purpose.

**Branch rule (new):** if an Echo meets the conditions for both of its branches at the same moment, the game asks the player which way it goes. Cancelling an Ascension (the B button) always works, as in the rest of the game.

### PAN-E08: "The Pomegranate Choice"
**Type:** Evolution (Dormkin line, split)
**Where:** The Olive Terraces, Delphos Rise; the Lethe Cistern   **Trigger:** talk to Gardener Anthea with a Blossmouse in the party   **Needs:** none (the Cistern branch needs `PAN_M06_DONE`)
**Reward:** **Pomegranate Seed** (if chosen), Olive Sprig x3, flag `PAN_POMEGRANATE_TOLD`

> *(Flower beds on stepped terraces. A woman in a straw hat kneels by the poppies. A Blossmouse sits in her hat.)*
> **ANTHEA:** Oh, look at your little one. She's got a basket of wheat. That's a very spring thing to carry.
> **ANTHEA:** I'm Anthea. I grow the spring beds. Do you know why spring comes and goes?
> **ANTHEA:** The old Greek tale says: the goddess of the harvest had a daughter. The girl of spring.
> **ANTHEA:** One day the girl went down into the kingdom under the world. While she was there, she ate six pomegranate seeds.
> **ANTHEA:** Food from below means you belong below, a little. So now she spends part of each year there.
> **ANTHEA:** When she's below, her mother misses her, and nothing grows. Winter.
> **ANTHEA:** When she comes home, everything blooms. Spring. Every year, the same story. Every year, a little sad. Every year, wonderful.
> **ANTHEA:** And down below, they say, she was a queen. A kind one. The gardens of the underworld bloomed for her too.
> **ANTHEA:** Your Blossmouse can follow either story. Shall I tell you how?
> **{PLAYER} chooses:**
> - "The spring story." → **ANTHEA:** "Then bring her here in the daytime, when she's strong enough. Level 34. Let her grow up in the sun."
> - "The underworld story." → **ANTHEA:** "Then take this seed. Give it to her. Then let her grow in the cold dark halls under Concordia."
> - "Let her choose." → **ANTHEA:** "A good answer. Here's a seed, just in case. If she never eats it, she'll stay a spring girl."
> **ANTHEA (giving the seed):** Pomegranate Seed. One is enough. The old tale says six, but she's very small.
> **ANTHEA:** Either way, she'll come back to the flowers sometimes. Bring her to visit. I'll be here. Every spring.

**Result:** sets `PAN_POMEGRANATE_TOLD`. Gives a Pomegranate Seed on choices 2 and 3 (once; Anthea gives another each in-game month).
- **Main path:** Blossmouse → **Springreign** at Lv 34 in the daytime on the Olive Terraces. Springreign → **Evergrain** at Max Bond + Lv 52.
- **Underworld path:** use the Pomegranate Seed on a Blossmouse, then level it up inside the Lethe Cistern → **Pomgloom**. Pomgloom → **Underqueen** (the roster says "Level up"; these scripts use **Lv 52**, matching Evergrain).

### PAN-E09: "The White Raven's News"
**Type:** Evolution (Lyraven line, split)
**Where:** Oracle's Spring, Delphos Rise   **Trigger:** talk to Oracle Delphine with a Sunquill in the party   **Needs:** `PAN_SEAL_1`
**Reward:** Fine Ink x5, flag `PAN_RAVEN_TOLD`

> **DELPHINE:** Oh! A white raven. With a message scroll. I foresaw this! ...I actually did, this time.
> **DELPHINE:** In the old tales, the god of the sun and of music kept a white raven. Snow-white. His messenger.
> **DELPHINE:** One day, the raven saw something sad, and flew all the way to tell him. It was true, but it was terrible news.
> **DELPHINE:** And the god was so upset that the raven's white feathers turned black. That's why ravens are black, the tale says.
> **DELPHINE:** I always felt sorry for that raven. It only told the truth.
> **DELPHINE:** Now. I have a message to send. A sad one. The Agora's summer festival is cancelled. Storms.
> **DELPHINE:** Someone has to tell the children. Will your raven carry it?
> **{PLAYER} chooses:**
> - "Yes. The truth matters." → **DELPHINE:** "Brave. Then send it at night, when news feels heaviest. And if it loses heart, if it loses a battle... it may darken."
> - "Can we wait for good news?" → **DELPHINE:** "Ha! You'd make a fine oracle. Then let it fly in the daytime, when the news is bright. It will stay white and golden."
> **DELPHINE (if you chose the truth):** Battle me tonight, if you like. I won't hold back. Losing to an oracle is no shame. I lose to doors.
> **BATTLE (optional, at night):** Oracle Delphine (her rematch team for your tier, Section 5)
> **DELPHINE (if you lose):** There. A hard night. Your raven looks... thoughtful. Darker around the edges. That's not bad.
> **DELPHINE:** Dark feathers aren't bad feathers. They're honest ones.
> **DELPHINE (later, if it became Gossicrow):** The children cried, then they made a storm festival instead, indoors. Your raven told them. They thanked it.

**Result:** sets `PAN_RAVEN_TOLD`.
- **Main path:** Sunquill → **Augurine** at Lv 34 in the daytime.
- **Dark path:** Sunquill → **Gossicrow** at Lv 34 at night after losing a battle with it in the party (the loss is remembered until its next level-up). Gossicrow → **Blackaugur** (roster: "Level up"; these scripts use **Lv 48**).

### PAN-E10: "Cast Down, Built Up"
**Type:** Evolution (Forgewt line, split)
**Where:** The Keystone Arch; the Rune Forge, Skaldhall; Potters' Row kiln   **Trigger:** Potter Kostas and Smith Ingrid both ask about your Bellowmander   **Needs:** `PAN_SEAL_1`, `PAN_M04_DONE`
**Reward:** TM-scroll *Anvil Drop* (Metal), 2,000 coins, flag `PAN_FORGE_TOLD`

> **KOSTAS:** That salamander! It's been sleeping in MY kiln! It's a potter's newt!
> *(Pageturner rings.)*
> **INGRID (call):** Is that the bellows-newt? It's a SMITH'S newt. Bring it to my forge. Hmph.
> *(At the Keystone Arch, both arrive, arguing.)*
> **INGRID:** In the sagas we have smiths, but the Greeks had the greatest one. The smith of the gods.
> **KOSTAS:** He was thrown down from the mountain of the gods! He fell all day and landed on an island!
> **INGRID:** And there, hurt and alone, he built a forge. He made himself a brace for his leg. He made helpers out of bronze.
> **KOSTAS:** And then he made such beautiful things that the gods asked him back. Thrones! Armor! Jars! Probably jars.
> **INGRID:** So which is it? Does a smith rise up to the clouds? Or build its own greatness after a fall?
> **{PLAYER} chooses:**
> - "Let it rise here, on the Keystone." → **KOSTAS:** "Ha! Level it up right here on the Arch, at 34 or more. It'll be gold and grand."
> - "Let it fall and build." → **INGRID:** "Then battle me. Here. On the Keystone. If you lose... take it to my forge and let it grow."
> **BATTLE (optional, on the Keystone):** Smith Ingrid
> - T1: Forgewt Lv 13, Bellowmander Lv 18 / T2: Bellowmander Lv 25, Castforge Lv 27 / T3: Castforge Lv 36, Olympyre Lv 37 / T4: Volcanvil Lv 49, Raikram Lv 50
> **INGRID (if you win):** Hmph! You didn't fall. Fine. Rise, then. Kostas wins. Don't tell him.
> **INGRID (if you lose):** There. You fell. Now come down to the Rune Forge and get back up. That's the whole story.
> **KOSTAS:** Either way, it's a fine newt. Here. A scroll. Anvil Drop. Thump.

**Result:** sets `PAN_FORGE_TOLD`.
- **Main path:** Bellowmander → **Olympyre** at Lv 34 on the Keystone Arch.
- **Cast-down path:** lose a battle on the Keystone Arch with it in the party, then level it up at the Rune Forge → **Castforge** (the loss is remembered until its next level-up). Castforge → **Volcanvil** (roster: "Level up"; these scripts use **Lv 48**).

### PAN-E11: "The Shield and the Stare"
**Type:** Evolution (Gorgling line, split; evolution item)
**Where:** The Shield Ruins, Olive Terraces; Oracle's Spring; the Lethe Cistern   **Trigger:** talk to Shield-keeper Medon   **Needs:** `PAN_SEAL_1`
**Reward:** **Mirror Shield** (evolves Snakelock into Aegisaur), flag `PAN_MIRROR_SHIELD`

> *(A fallen temple porch among the rocks. Broken columns. An old man polishes a dull bronze disc, looking down, never up.)*
> **MEDON:** Ah. Visitor. Forgive me for not looking up. Habit. I've spent too long around Gorglings.
> **MEDON:** I'm Medon. I look after these ruins. Nobody asked me to. Somebody should.
> **MEDON:** You know the tale of the snake-haired woman? There are many tellings.
> **MEDON:** In one, she was a priestess of this very kind of temple. Something terrible happened to her, and her hair became snakes.
> **MEDON:** People said her stare turned anyone to stone. So they feared her. A hero came with a polished mirror-shield, so he never had to meet her eyes.
> **MEDON:** But here's the part I like. Afterward, her face was set on the shield of the wise goddess. To protect a whole city.
> **MEDON:** Same face. Feared, then protecting. It depends who's holding the shield, I think.
> **MEDON:** The little lizards here are shy. They've heard the stories. They think everyone's afraid of them.
> **MEDON:** Help me polish this old shield? It belonged to the temple. If we can see our faces in it, maybe they can see theirs.

*(Polish the shield with three things: Olive oil from Chloe's olive farm, sand from the Foam Steps, and a soft cloth from Calliope. A wild Snakelock watches from the rocks. Walk up slowly; running makes it flee.)*

> *(The shield shines like a mirror. The Snakelock creeps up and sees itself. Its snakes stop hissing. They curl up, like a halo.)*
> **MEDON:** Look at that. It's never seen its own face before. It's not scary. It's just... a face. A shy one.
> **MEDON:** Take the shield. A Snakelock that holds it will become a guardian. Its snakes will make a golden shield around it.
> **MEDON:** And one day, grown tall, it can stand guard at the Oracle's Spring, where the truth is seen. Level 50, the old carvings say.
> **{PLAYER} chooses:**
> - "And if it stays afraid?" → **MEDON:** "Then it hides in the dark. In the old cisterns under Concordia, at night, a Snakelock that's grown to 38 lets the old curse win. Stone and stare. It isn't evil. It's frightened."
> - "Thank you, Medon." → **MEDON:** "Thank you. Now I can look up for a while. Hm. The sky's still there. Good."

**Result:** gets the Mirror Shield. Sets `PAN_MIRROR_SHIELD`.
- **Guardian path:** use the Mirror Shield on Snakelock → **Aegisaur**. Aegisaur → **Wardgorga** at Lv 50 at the Oracle's Spring.
- **Curse path:** Snakelock at Lv 38 at night inside the Lethe Cistern → **Petrisk**. Petrisk → **Stonestare** (roster: "Level up"; these scripts use **Lv 50**).

### PAN-E12: "Mortal or Starborn"
**Type:** Evolution (Nemeling line, split; Nemeling chain part 2)
**Where:** The Laurel Ground, Delphos Rise; the Keystone Arch   **Trigger:** return to Leonidas with a Twelvemane   **Needs:** `PAN_LAUREL_VICTOR`
**Reward:** **Ambrosia Cup** (if accepted), flag `PAN_AMBROSIA_OFFERED`

> **LEONIDAS:** TWELVE! Twelve knots lit! The labors are DONE! Look at that mane! Like a laurel!
> **LEONIDAS:** Now. Now. The last part of the old story. Sit. No, stand. This is a standing story.
> **LEONIDAS:** When the hero's labors were done, and his life was long and full, he was carried up to the mountain of the gods.
> **LEONIDAS:** He drank ambrosia, the drink of the gods, and became one of them. A hero among the stars.
> *(He holds out a small golden cup.)*
> **LEONIDAS:** The Ambrosia Cup. Use it on the Keystone Arch, the highest place, and your lion will rise to the stars.
> **LEONIDAS:** ...But. Some old poets say the bravest thing is to stay. To grow grey beside the ones you love.
> **LEONIDAS:** No stars. Just a worn old club and a lot of good friends. That's a story too.
> **{PLAYER} chooses:**
> - "Rise to the stars." → **LEONIDAS:** "GLORIOUS! Take the cup. The Keystone awaits!"
> - "Stay mortal, with me." → **LEONIDAS:** "...That's the one that makes me cry. Here. Take the cup anyway. Keep it on a shelf. Never use it."
> - "I don't know yet." → **LEONIDAS:** "Good! Heroes should think! Take the cup. Decide later. The cup is patient. I am not, but the cup is."
> **LEONIDAS:** If you never pour it, and you love your lion completely, and it reaches level 55...
> **LEONIDAS:** ...it will become something no god ever was. An old hero, proud and happy, right here on the ground.

**Result:** gets the Ambrosia Cup (all choices). Sets `PAN_AMBROSIA_OFFERED`.
- **Starborn path:** use the Ambrosia Cup on a Twelvemane on the Keystone Arch → **Apotheon**.
- **Mortal path:** a Twelvemane at Max Bond reaching Lv 55 that has never had an Ambrosia Cup used on it → **Earthmane**.

### PAN-E13: "Helper or Havoc"
**Type:** Evolution (Fibfin line, split; counter)
**Where:** The Longhall and the Fjord Docks, Skaldhall   **Trigger:** talk to Rune-carver Ulf with a Shiftsalm in the party, or after a Fibfin steals from Bjorn   **Needs:** `PAN_SEAL_1`
**Reward:** **Mischief Notches** (key item: counts status moves used by each Echo), flag `PAN_MISCHIEF_TOLD`

> *(The Longhall. Bjorn bellows. His beard comb is missing. A salmon Echo with mismatched eyes grins from a water bucket.)*
> **BJORN:** MY COMB! My GOOD comb! The one for SUNDAYS!
> **ULF:** Hm. That's a trickster fish. I'll carve it a notch. It's earned one.
> **ULF:** In the sagas, the trickster of the gods was a shape-changer. Sometimes a mare. A fly. A seal.
> **ULF:** He helped the gods. He tricked smiths into making them treasures: a ring, a spear, a wig of real gold.
> **ULF:** And he made a lot of trouble. In the end he hid as a salmon in a waterfall. Caught in a net he'd invented himself.
> **ULF:** Helper and trouble. Same fish. Which one wins? Depends what it practices.
> **ULF:** Here. A stick. Every time your fish uses a tricky move, a status move, I'll carve a notch. Thirty notches, at night...
> **ULF:** ...and its chaos side wins. Love it to the bottom of its scales, instead, and it'll be a helper, bringing gifts.
> **{PLAYER} chooses:**
> - "Give Bjorn his comb back." → *(The salmon spits the comb out. Bjorn hugs the bucket.)* **BJORN:** "THANK YOU, FISH! You're a good fish! A GOOD FISH!" *(The fish blushes pink. Bond +1 heart.)*
> - "Let it keep the prank going." → *(The salmon flips the comb into Bjorn's soup.)* **BJORN:** "MY SOUP! My good SOUP!" **ULF:** "Five notches. Ha. Off to a fast start." *(Mischief Notches +5.)*
> **ULF:** Either way, it's a good story. Bjorn will tell it for a week. Wrongly.

**Result:** gets the Mischief Notches. Sets `PAN_MISCHIEF_TOLD`. The choice gives +1 Bond heart or +5 notches.
- **Helper path:** Shiftsalm at Max Bond + Lv 36 → **Giftrick**.
- **Chaos path:** Shiftsalm at Lv 36 at night after using 30 status moves → **Chaosalm** (status moves count from catching, even before the Notches; the stick just shows the number). Chaosalm → **Ruinfin** (roster: "Level up"; these scripts use **Lv 50**).
- If both are true, the branch rule asks the player.

### PAN-E14: "Two Faces of the Sun Cat"
**Type:** Evolution (Kittari line, split)
**Where:** Hall of Scales steps and the River Nursery, Sunreed   **Trigger:** talk to Temple-cat Keeper Nofret with a Sistrapaw in the party   **Needs:** `PAN_M03_DONE`
**Reward:** Gold Leaf x5, flag `PAN_SUNCAT_TOLD`

> *(The Hall steps at noon. Cats everywhere, lying in the sun. A woman in a white linen dress with a gold sistrum shakes it gently.)*
> **NOFRET:** *(chk-chk-chk)* That's the cats' dinner bell. Every cat in Sunreed knows it. You'd be amazed.
> **NOFRET:** I'm Nofret. I keep the temple cats. Or they keep me. It's unclear.
> **NOFRET:** The old Egyptians told of a goddess with two faces. A gentle cat who guarded homes and children.
> **NOFRET:** And a fierce lioness, sent by the sun himself, burning like the noon desert.
> **NOFRET:** Once the lioness grew so fierce that nobody could stop her. So people poured out a whole lake of red drink, red as sunset.
> **NOFRET:** She drank it all, fell asleep, and woke up gentle again. Same goddess. Two faces.
> **NOFRET:** Your Sistrapaw has both faces in it too. Which one do you want to wake?
> **{PLAYER} chooses:**
> - "The gentle guardian." → **NOFRET:** "Then love it with all your heart, and let it grow here in Sunreed. It will shelter the little ones."
> - "The fierce lioness." → **NOFRET:** "Then win. Ten battles in a row, and then let it grow at noon, at level 34 or more. The sun will wake her."
> **NOFRET (if fierce):** I run the Ten Lions Gauntlet here at noon. Ten battles, one after another. It counts.
> **BATTLE (optional, at noon):** The Ten Lions Gauntlet: ten trainer battles in a row (temple-cat keepers and Nofret last). Teams use the Kittari line (Kittari, Sistrapaw, Gildpurr, Ragemane) at stage-correct tier levels.
> **NOFRET (after the gauntlet):** Ten! Your Labor Cord must be glowing. Now go stand in the sun. Hot, isn't it? That's her.
> **NOFRET:** And afterward, come to the Nursery pond. Auntie Tiaa keeps pomegranate juice for the little ones. Red as sunset. Just in case.

**Result:** sets `PAN_SUNCAT_TOLD`. The Ten Lions Gauntlet can be run once a day at noon (12:00-12:59) and counts toward any win streak (Labor Cord, Streak Bell).
- **Gentle path:** Sistrapaw at Max Bond, then level up in Sunreed → **Gildpurr**.
- **Fierce path:** Sistrapaw at Lv 34 at noon after winning 10 battles in a row → **Ragemane**. Ragemane → **Sunfury** (roster: "Level up"; these scripts use **Lv 48**).

### PAN-E15: "The Peach Without Asking"
**Type:** Evolution (Pebblape line, split; evolution item)
**Where:** Flower-Fruit Rocks and the Peach Orchard, Jade Moon Terraces   **Trigger:** enter the Peach Orchard with a Staffape in the party   **Needs:** `PAN_MET_SELENE`
**Reward:** **Golden Headband** (held: Staffape → Cloudsage at Lv 36); on the "ask" choice, also an **Elixir Peach**; flag `PAN_PEACH_ASKED` or `PAN_PEACH_SNATCHED`

> *(At the Flower-Fruit Rocks, a young traveler with a walking staff and a big straw hat sits on a stone, reading.)*
> **WEN:** Oh! A fellow traveler. I'm Wen. I'm walking the long road. The whole Monkey King tale, one place at a time.
> **WEN:** The Monkey King was born from a stone egg on a mountain like this. Clever, strong, very, very naughty.
> **WEN:** He ate the peaches of long life in heaven's garden. Without asking. Then he turned heaven upside down.
> **WEN:** Later he became a pilgrim's protector, on a journey to the west. He wore a golden headband to remind him to be good.
> **WEN:** Rebel or pilgrim. Same monkey. I find that very encouraging. I used to be quite naughty myself.
> *(In the Peach Orchard. Granny Chen is snoozing in a chair. One peach on a low branch glows rosy gold. The Staffape's tail twitches.)*
> **NARRATOR:** Your Staffape is staring at the peach. It looks at Granny Chen. It looks at the peach.
> **{PLAYER} chooses:**
> - "Wait. Let's ask Granny Chen first." → *(You tap her shoulder.)* **GRANNY CHEN:** "Hm? A peach? You ASKED? Hah! Nobody asks! Take it, take it."
> - "Go on, then." → *(The Staffape snatches the peach, gobbles it, and somersaults three times. Peach juice everywhere.)* **GRANNY CHEN (waking):** "WHO ATE MY PEACH? ...Oh, it's you. Hmph."
> **GRANNY CHEN (if asked):** Since you asked, have it for the jade hare. A monkey doesn't need it. A monkey needs manners.
> **GRANNY CHEN (if snatched):** In my day, monkeys asked. Well, no. They never asked. Still. Hmph.
> *(Back at the rocks. Wen holds out a thin gold band.)*
> **WEN (if asked):** You asked! That's the pilgrim's way. Here. A Golden Headband. Let your Staffape hold it as it grows.
> **WEN (if snatched):** Oh dear. Havoc in heaven. Well, havoc in the orchard. It's a beginning. The tale starts that way too.
> **WEN (if snatched):** Take the headband anyway. For later. Even the Monkey King changed his mind.
> **WEN:** I'll be walking the long road for a while. Battle me sometime. My staff is mostly for leaning.

**Result:** gets the Golden Headband (both choices) and, on "ask," an Elixir Peach (works for Jadehare too). Sets `PAN_PEACH_ASKED` or `PAN_PEACH_SNATCHED`. If snatched, Granny Chen's full-moon peaches (17.15) pause for 7 in-game days.
- **Pilgrim path:** Staffape at Lv 36 while holding the Golden Headband → **Cloudsage**.
- **Havoc path:** Staffape at Lv 36 after eating an Elixir Peach from the Peach Orchard without asking (`PAN_PEACH_SNATCHED`, set on that Echo) → **Havocape**. Havocape → **Uproarcus** (roster: "Level up"; these scripts use **Lv 50**).
- A snatcher holding the Headband meets both conditions: the branch rule asks.

### PAN-E16: "Nine Hundred Years of Song"
**Type:** Evolution (Hushcyg line, split; gear)
**Where:** The Harper's Cottage and lake, Glenmorrow; Skaldhall   **Trigger:** talk to Harper Aoife with a Songswan in the party   **Needs:** `PAN_SEAL_1` (Aoife's song is back after PAN-S08 for the Lirsong branch)
**Reward:** **Harper's Woolen Cap** (Head), flag `PAN_LIR_TOLD`

> *(The lake by the cottage at dusk. Four swans glide in a line. Your Songswan joins them, singing softly.)*
> **AOIFE:** Ah. Listen to that. Pour the tea slowly, it's that kind of song.
> **AOIFE:** There's an old, old Irish tale. Four children of a sea lord were turned into swans by a jealous stepmother.
> **AOIFE:** Nine hundred years they were swans. On a lake, then a cold strait, then the wild western sea. Always singing.
> **AOIFE:** People came from all over just to hear them. Their song made everyone gentle and sleepy.
> **AOIFE:** And the stepmother? Her name was Aoife. Same as mine. *(She laughs.)* I've spent my whole life making up for her.
> **AOIFE:** In the end, the swans' long curse ended, and they were themselves again. Some say they flew off as spirits into the light.
> **AOIFE:** Your swan could go two ways. North, to the frozen sea, to sing in the snow. Or home, into the light.
> **{PLAYER} chooses:**
> - "To the frozen sea." → **AOIFE:** "Then wait for a blizzard. Weatherwife Sigrun in Skaldhall can knit you one. Level 36, in the snow."
> - "Home, into the light." → **AOIFE (if PAN-S08 done):** "Then I'll play the Dawn Song for it. Here, at my door. Bring it back at level 36 and let it grow after hearing it."
> - "Home, into the light." → **AOIFE (if PAN-S08 not done):** "I'd play the Dawn Song... if I could remember it. Help me find my tune first. The Standing Stones."
> *(If the Dawn Song choice: at dawn, Aoife plays at the cottage door. Your Songswan stops singing and listens, very still.)*
> **AOIFE:** There. It's heard the end of the old song. The curse part's over. Now it's just a song.
> **AOIFE:** And here. I knitted you a cap, while I waited for the kettle. It's lumpy. Lumpy is warm.
> **TUTORIAL:** Harper's Woolen Cap (Head): your Echoes gain Bond 25% faster from walking.

**Result:** gets the Harper's Woolen Cap. Sets `PAN_LIR_TOLD` (and, for a Songswan that hears the Dawn Song at the cottage, `PAN_DAWN_SONG_HEARD` on that Echo).
- **Frozen-sea path:** Songswan at Lv 36 in a blizzard → **Mistswan** (Sigrun's blizzard, PAN-E04).
- **Light path:** Songswan at Lv 36 after hearing the Harper's Dawn Song at the Harper's Cottage → **Lirsong**.

### PAN-E17: "The Sun-and-Moon Cup"
**Type:** Evolution (Twindillo line, split; gear)
**Where:** The Ballcourt, Featherstep   **Trigger:** talk to Coach Yaretzi with a Courtroll in the party, after PAN-S07   **Needs:** `PAN_SEAL_2`
**Reward:** **Ballcourt Hip Guards** (Bottom), flag `PAN_TWINS_CUP`

> **YARETZI:** A two-headed armadillo! Bouncing! In MY court! I love it already.
> **YARETZI:** Know the story of the Hero Twins? The old Maya told it. Two brothers, great ballplayers.
> **YARETZI:** Their games were so loud, the lords of the underworld got grumpy and called them down to play.
> **YARETZI:** Every night there was a new trick. A house of darkness. A house of cold. A house of bats!
> **YARETZI:** The twins outsmarted every one. Then they won the big game. And they rose up into the sky.
> **YARETZI:** One became the sun. One became the moon. Not bad for a couple of hip-ballers!
> **YARETZI:** This year's Cup has two matches. A day game and a night game. Play one, or both.
> **{PLAYER} chooses:**
> - "The day game." → **YARETZI:** "Under the sun! Ha! Your armadillo's gold stripes are shining already."
> - "The night game." → **YARETZI:** "Under the moon! Spooky! The silver stripes love it."
> **BATTLE (day, 06:00-17:59, or night, 18:00-05:59):** Ballcourt Twins Ollin and Yolotl (double battle)
> - T1: Twindillo Lv 11, Twindillo Lv 11 / T2: Courtroll Lv 23, Courtroll Lv 23 / T3: Sunarmadil Lv 38, Moonarmadil Lv 38 / T4: Sunarmadil Lv 48, Moonarmadil Lv 48
> **OLLIN (defeated):** You played like a twin!
> **YOLOTL (defeated):** Which twin?
> **OLLIN:** ...Both of them.
> **YARETZI:** CHAMPION! Here. Proper hip guards. Padded. Very stylish. Very sweaty.
> **TUTORIAL:** Ballcourt Hip Guards (Bottom): Brawl-type Echoes in your party gain 15% more EXP. Twindillo-line Echoes appear twice as often around the Ballcourt.
> **YARETZI:** Bring that Courtroll back when it's grown, level 38. Day or night, it'll rise as the sun or the moon. Right here on the court.

**Result:** gets the Ballcourt Hip Guards (once; the other match gives 2,000 coins x tier). Sets `PAN_TWINS_CUP`.
- **Sun path:** Courtroll at Lv 38 at the Ballcourt in the daytime → **Sunarmadil**.
- **Moon path:** Courtroll at Lv 38 at the Ballcourt at night → **Moonarmadil**.

### PAN-E18: "Seven Gates Down"
**Type:** Evolution (Starcub line, split; dungeon)
**Where:** The Lapis Ziggurat; the Starwell's Seven Gates, under the Keystone Arch   **Trigger:** talk to Tablet-Keeper Belit with a Lapislion in the party, holding the Clay Tablet of Gates   **Needs:** `PAN_ZIGGURAT_GATES`, `PAN_SHARD`
**Reward:** Gilded Ink x3, Star-reader's Chart (key item: shows when the evening star is up), flag `PAN_SEVEN_GATES`

> **BELIT:** Ah, a star-lion. Seven lapis jewels in her mane. Let us read the tablet together.
> **BELIT:** The oldest tale on our clay. The queen of heaven decided to visit the land below. The underworld.
> **BELIT:** There were seven gates. At each gate, the gatekeeper said: "Leave something here."
> **BELIT:** Her crown. Her necklace. Her jewels. One at each gate. Until she arrived with nothing at all.
> **BELIT:** She stayed in the dark for three days. And then, with help from her friends, she came back up.
> **BELIT:** Through all seven gates. And at each one, they gave back what she had left.
> **ENNU:** The evening star! That's her! She goes down below the horizon and comes back as the morning star!
> **ENNU:** Sorry. I get excited. I'm Ennu. I watch the star. I lose track of time. What time is it? Oh no.
> **BELIT:** The Starwell under the Keystone has seven gates going down. Since the Taleshard came home, they are open.
> **BELIT:** Your lioness may take the journey. Or stay in the sky, and grow in the daylight. It is her choice. And yours.
> **{PLAYER} chooses:**
> - "We'll go down." → **BELIT:** "Then carry the tablet. And remember: what you leave at a gate, you get back on the way up."
> - "We'll stay in the light." → **BELIT:** "Then let her grow in the daytime, at level 42. A queen of heaven, crowned in the sun." *(ends)*

*(Dungeon: the Seven Gates. A spiral stair down the inside of the Starwell. At each gate, a stone gatekeeper asks for one of the Lapislion's seven jewels (cosmetic: they vanish from her sprite one by one). Wild Echoes on the stair: the Tripup, Fatecaw and Obsicub lines at stage-correct tier levels. At the bottom, a dark round room of pure night.)*

> **NARRATOR:** Nothing down here. No jewels. No crown. Just the two of you, and the dark.
> **NARRATOR:** Your lioness doesn't flinch. She lies down at your feet and waits.
> **{PLAYER} chooses:**
> - "We're not afraid." → **NARRATOR:** She rumbles, low and warm. The dark feels less dark.
> - "I'm a little afraid." → **NARRATOR:** She leans against your leg. That's all. It's enough.
> **NARRATOR:** After a while, the walls glint. Starlight from far above. The way back up.
> *(The climb back. At each gate, the gatekeeper returns a jewel. At the top, the Lapislion has all seven again, and something new in her eyes.)*
> **BELIT (back at the Ziggurat):** You came back. Most do, in the tale. That's the point of the tale.
> **ENNU:** Here, take my star chart. It shows when the evening star is out. For star-lions. And for being on time. I never am.

**Result:** gets the Star-reader's Chart. Sets `PAN_SEVEN_GATES` and marks the Lapislion as having descended (`PAN_STARWELL_DESCENT` on that Echo). The Seven Gates can be walked again any time.
- **Heaven path:** Lapislion at Lv 42 in the daytime → **Queenstar**.
- **Descent path:** Lapislion at Lv 42 after descending into the Starwell → **Underlion**. Underlion → **Netherqueen** (roster: "Level up"; these scripts use **Lv 52**).

### PAN-E19: "The Many Hearths"
**Type:** Evolution (Hearthling forms; gift Echo)
**Where:** Shrine of First Offerings, Concordia, and every district shrine   **Trigger:** talk to Shrine Keeper Thea after `PAN_OFFERINGS_LEARNED` at dusk   **Needs:** `PAN_OFFERINGS_LEARNED`
**Reward:** Hearthling (gift, if you don't have one), **Hearth Map** (key item: shows all eight Hearthling forms and which you've seen), flag `PAN_HEARTHS`

> *(Dusk. The bronze bowl at the Shrine of First Offerings flickers. A tiny flame spirit with a marble-white face peeks over the rim.)*
> **THEA:** Oh! The little hearth-flame came out. It does that at dusk. When the lamps get lit.
> **THEA:** In the old Greek tales, the goddess of the hearth was the quietest of all the gods.
> **THEA:** She gave up her seat at the great table so there would be no argument. Then she just... kept the fire.
> **THEA:** Every temple, every home, the first offering went to her fire. That's why my shrine has its name.
> **THEA:** This little one is a hearth spirit. And every district here has its own kind of hearth.
> **THEA:** A marble tripod in Delphos Rise. A lotus lamp in Sunreed. A rune brazier in Skaldhall. A lantern in the Jade Moon Terraces.
> **THEA:** An oak-root fire in Glenmorrow. A stepped brazier in Featherstep. It becomes whichever hearth you bring it to.
> **THEA:** With it leading your team, give that district's shrine its favorite Offering. The little flame will change at once.
> **THEA:** And two secret hearths. One that keeps watch all night, in the Starwell, at midnight.
> **THEA:** And one, a great six-colored fire, for a hearth-flame that loves you completely. Here, at my shrine.
> **{PLAYER} chooses:**
> - "Which one is best?" → **THEA:** "Which hearth is best? Oh, what a family argument that would start. Every one."
> - "Can I see them all?" → **THEA:** "Catch a few. Raise them in different places. A family of hearths. I'd like that."
> **THEA:** Take this little map. It shows every hearth. And take the flame, if you don't have one. It's been watching you since your first Offering.

**Result:** gets the Hearth Map (and a Hearthling, Lv = tier low end, if none is owned). Sets `PAN_HEARTHS`.

| Form | How (Hearthling leading) | Where |
|---|---|---|
| **Laurelflame** (Blaze/Divine) | Offer an Olive Sprig | Laurel Agora shrine, Delphos Rise |
| **Lotusflare** (Blaze/Tide) | Offer Gold Leaf | Sunreed Riverbank shrine |
| **Runeblaze** (Blaze/Frost) | Offer a Bright Feather | Skaldhall Gate shrine |
| **Lanternwisp** (Blaze/Radiant) | Offer an Osmanthus Blossom | Jade Moon Terraces shrine |
| **Oakember** (Blaze/Verdant) | Offer Honeycomb | Glenmorrow Stones shrine |
| **Plumeflare** (Blaze/Gale) | Offer Honeycomb | Featherstep Market shrine |
| **Vigilflame** (Shadow/Divine) | Level up at the Starwell at midnight | The Starwell Ledge (open after `PAN_M04_DONE`) |
| **Concordflame** (Blaze/Divine) | Max Bond, then level up | Shrine of First Offerings, Concordia |

**Offering evolutions (rule):** an Offering-based evolution needs the Echo to be **leading** the party when the Offering is made. The Offering is used up; the shrine's usual Echo does not appear that time. This rule also covers Mellotter (Honeycomb at the Sunreed Riverbank shrine), Pathtusk (Honeycomb at the Voices Shrine, then level up), Plumeblaze (a Bright Feather at any shrine at night) and Terrapaca (Gold Leaf at the Keystone Arch shrine, then level up).

### PAN-E20: "The Rainbow Watch"
**Type:** Evolution (Gjallamb, Eightrot and Lyrtle lines; counter)
**Where:** The Keystone Arch and the Span of Runes   **Trigger:** talk to Bridgewarden Hector with a Watchram, Runestrider or Caducell in the party   **Needs:** `PAN_SEAL_1`
**Reward:** **Span Tally** (key item: counts battles won on the Sky Bridge), flag `PAN_SPAN_TALLY`

> **HECTOR:** Halt! Pass, please. ...Lovely. Ooh, and a sentry ram. Look at that rainbow scarf. Very official.
> **HECTOR:** You know who guards a bridge in the old northern sagas? A watchman. Sharp eyes, sharp ears.
> **HECTOR:** He could hear grass growing. He could see a hundred leagues, day or night. He guarded the rainbow bridge to the gods' home.
> **HECTOR:** And at the very end, he'll blow a great horn that wakes the whole world. That's a watchman! My hero!
> **HECTOR:** Your ram wants to be a watchman too. I can tell. It keeps checking my Pass.
> **HECTOR:** On the Span of Runes, at level 33 or more, it'll grow into a guardian. Gold armor. Big horn.
> **HECTOR:** And after that? Win battles on my Bridge. Thirty. Any Span, or the Keystone. Then it'll be the greatest watchman of all.
> *(He hands over a little wooden board with thirty pegs.)*
> **HECTOR:** The Span Tally. A peg for every battle you win up here. I made it myself. Stone 4,112 is in the design.
> **HECTOR (if a Runestrider is in the party):** And an eight-legged horse! The old sagas had one. Fastest steed in all the worlds.
> **HECTOR:** It galloped between worlds, they say. Up the great tree and down again. Your Runestrider, at level 46 on the Span of Runes... watch the sky.
> **HECTOR (if a Caducell is in the party):** A messenger tortoise! Ha! Level 48 on any Span, and it'll race the clouds.
> **{PLAYER} chooses:**
> - "Thirty battles? Let's go!" → **HECTOR:** "Mind the railing. And stone 4,112."
> - "What about stone 4,112?" → **HECTOR:** "Still wobbling. Thirty years. I've grown fond of it, honestly."

**Result:** gets the Span Tally. Sets `PAN_SPAN_TALLY`. Battles won on any Span or the Keystone count from the moment the Tally is given.
- Gjallamb → Watchram at Lv 16; Watchram → **Prismhorn** at Lv 33 on the Span of Runes; Prismhorn → **Dawnwarden** after winning 30 battles on the Sky Bridge.
- Eightrot → **Runestrider** after walking 10,000 steps leading; Runestrider → **Yggstride** at Lv 46 on the Span of Runes.
- Caducell → **Heraldon** at Lv 48 on any Span of the Sky Bridge.

### 17.9 The expansion arc: "A Banner for Every Voice" (optional, 5 parts)

**What's going on.** Oblivia had a second-in-command: **Censor Vell**, a tidy, quiet young man with black bars stitched on his gloves. When Oblivia gave back the Legend Taleshard, Vell did not. He kept a few grunts and one idea.

Vell was born on the Wayfarer Isles. When he was small, his family sailed to Concordia for the spring festival. In the Hall of Many Voices there were six banners, one for each district, and none for his isle. A clerk asked his mother which district they were from. When she said "none," the clerk wrote nothing at all.

Oblivia found Vell lighting candles at the back of the Hall. She told him: "Forget them before they forget you." Now the isles have drifted close, and Vell is sure Concordia will swallow them and forget them again. So he is erasing the route-stones, to cut the isles loose and send them back into the fog, "where they're safe."

The arc can be played after `PAN_SHARD`, at any point after Interlude II or III too. Grunts' and Vell's teams use the same tiers as Oblivia.

### PAN-M10: "The Drifting Isles"
**Type:** Main (optional expansion arc, part 1 of 5)
**Where:** Pilgrim Pier and the Cloud Skiff routes   **Trigger:** visit Pilgrim Pier after `PAN_SHARD`   **Needs:** `PAN_SHARD`, `PAN_SKIFF`
**Reward:** Ichor Ink x5, flag `PAN_ARC_1`

> *(The pier. Junia runs up and down, coiling ropes. Out in the clouds, the Lotus Steps look smaller. Farther.)*
> **JUNIA:** Backward! Everything's going BACKWARD! The isles are drifting off!
> **JUNIA:** Someone's rubbing the route-stones blank. Every one. Without the stones, the isles can't find their way to us.
> **JUNIA:** They just... float off into the fog. Like they did for a hundred years.
> *(Two Redactor grunts on a grey dinghy scrub a route-stone buoy.)*
> **GRUNT A:** Rub-a-dub-dub. Censor Vell says these are "unnecessary."
> **GRUNT B:** Necessary for what though? He didn't say. He never says much. He just looks tidy at you.
> **GRUNT A:** Uh oh. An Echoweaver. The one who beat the Admin.
> **BATTLE:** Redactor Grunt A (Tripup Lv 16, Fibfin 16 / Gatehound 27, Shiftsalm 27 / Gatehound 38, Chaosalm 38 / Kerberax 50, Chaosalm 50)
> **BATTLE:** Redactor Grunt B (Gorgling Lv 17 / Snakelock 28 / Petrisk 39 / Stonestare 51)
> **GRUNT B (defeated):** Okay, okay! But you can't fix them all. Vell's got crews on every route.
> *(A grey skiff slides out of the fog. A young man stands at the tiller. Neat grey coat. Black bars on his gloves. He does not raise his voice.)*
> **VELL:** That's enough, both of you. Come home.
> **VELL:** You're the Echoweaver. Oblivia's... lesson.
> **VELL:** Don't fix the stones. Please. Let the isles go.
> **{PLAYER} chooses:**
> - "Why would you do this?" → **VELL:** "Because the fog is kinder than a hall that doesn't see you."
> - "The isles want to be here!" → **VELL:** "They wanted that last time too."
> **VELL:** Concordia will love them for a season. Then it will forget them. It always does.
> **VELL:** I'm only doing it first. So it hurts less.
> *(The skiff slips back into the fog.)*
> **JUNIA:** ...Huh. He sounded more sad than mean.
> **JUNIA:** Come on. I'll carve new stones as fast as I can. But we need the High Archon. Onward!

**Result:** sets `PAN_ARC_1`. The Lapis Ziggurat route-stone is now blank (Skiff can't reach it until PAN-M12).

### PAN-M11: "A Banner for Every Voice"
**Type:** Main (optional expansion arc, part 2 of 5)
**Where:** Hall of Many Voices, Concordia, and the Wayfarer Isles   **Trigger:** talk to Selene after PAN-M10   **Needs:** `PAN_ARC_1`
**Reward:** seven **Welcome Tokens** (key items), flag `PAN_ARC_2`

> **SELENE:** Vell. I remember the name. A quiet boy. He stood by the door at every festival. He never came in.
> **SELENE (if `PAN_OBLIVIA_REDEEMED`):** *(Oblivia, lighting lamps, stops.)* **OBLIVIA:** "He was my best acolyte. I taught him to stand by the door. I'm not proud of that."
> **SELENE:** Look up, {PLAYER}. Six banners. Six districts. A hundred years of pilgrims walked under them.
> **SELENE:** Not one banner for the isles. Of course a boy would think we'd forget him. We never wrote him down.
> **SELENE:** Let it be written... no. Let it be *sewn.* We will hang a banner for every isle.
> **SELENE:** But I won't design them. That's how this hall got so many rules. Ask the isles what they want on their banners.
> **SELENE:** Bring me a token from each. Calliope will sew. And mend the route-stones on your way.

*(Visit the six isles and the Spider's Corner. At each, a grunt is rubbing out the route-stone: battle or talk them down, then Junia's new stone snaps into place. Then the keeper gives a Welcome Token. Order doesn't matter. The Lapis Ziggurat's token comes in PAN-M12.)*

| Isle | Keeper | Token | Line |
|---|---|---|---|
| The Lotus Steps | Acharya Devika | A lotus of folded cloth | "A lotus grows from mud and stays clean. A good thing for a banner. Swagat hai: you are welcome." |
| Sweetwater Bend | Mother Yetunde | A string of white cowries | "For the waters that carry everyone home. E kaabo, child." |
| Thousand-Gate Hill | Mr. Inoue | A tiny red gate carved from wood | "A gate is a door that is always open. Yōkoso." |
| Hookstone Atoll | Navigator Kaimana | A shell from the star compass | "So the banner always knows the way back. E komo mai." |
| Birchwood Hollow | Babushka Zoya | A birch-bark star | "Put a little bread and salt by it, too. That's how we welcome a guest. Dobro pozhalovat." |
| The Condor Terraces | Weaver Killa | A woven band in red, yellow and blue | "...Today is a welcoming day." |
| Spider's Corner (Concordia) | Auntie Efua | A gold-thread spider web | "We have lived in Concordia forty years and still have no banner. Ha! Now we will. Akwaaba." |

> **GRUNT (Birchwood Hollow, typical):** I'm erasing this because Vell said. ...Why are you looking at me like that? I'll stop. I'll stop!
> **BATTLE (one per isle, the player may skip by choosing "Ask them to stop" if they have done that isle's side quest):** Redactor Grunt (one tier-level new-family Echo from that isle's own wild list; T4 teams have two)
> *(With seven tokens, the Pageturner rings.)*
> **BELIT (call):** Echoweaver? The Ziggurat's pools are churning. The water is grey. And the route-stone here is blank. Hurry, if you can. Slowly. But hurry.

**Result:** gets seven Welcome Tokens. Sets `PAN_ARC_2`. Calliope starts sewing (the banners hang in PAN-M14).

### PAN-M12: "The Saltdeep Stirs"
**Type:** Main (optional expansion arc, part 3 of 5; dungeon)
**Where:** The Lapis Ziggurat and the Saltdeep   **Trigger:** sail from Pilgrim Pier after PAN-M11 (Junia carves the Ziggurat's stone on the spot)   **Needs:** `PAN_ARC_2`
**Reward:** the eighth Welcome Token (a clay tablet stamped "come in"), flag `PAN_ARC_3`

> *(The Ziggurat at night. Its blue bricks look grey. Water seeps from the cracks at the base.)*
> **BELIT:** Under the Ziggurat are two great pools. One salt. One sweet. They have never mixed.
> **BELIT:** The oldest Babylonian tale begins with two waters like these. The sweet waters and the salt sea.
> **BELIT:** The salt sea was a great dragon. The mother of everything, the tale says. First of all.
> **BELIT:** In the old tale, a young god fought her, and the world was built from what was left.
> **BELIT:** Here, we tell it differently. Here, she is only sleeping. Under the Ziggurat, the first ocean dreams.
> **BELIT:** And now... every name Vell rubs off a route-stone runs down into her water. All those blank names.
> **BELIT:** She is having a bad dream. A dream of being forgotten.
> **ENNU:** If she wakes up angry, the Ziggurat falls into the clouds. And maybe the isles with it. And I'm late for that too.
> **{PLAYER} chooses:**
> - "Then we go down." → **BELIT:** "Take the Clay Tablet of Gates, if you have it. The bull knows the way."
> - "What can calm her?" → **BELIT:** "Names. Voices. Being remembered. You've been collecting exactly that."

*(Dungeon: the Saltdeep, three levels. Salt-water halls (Tide and Shadow wild Echoes: Ringeel line, Tripup line, Gatecarp line at tier levels) and sweet-water halls (Mellotter line, Lotalotl line). Grey streams of blank names run along the floor. Three grunts. If `PAN_ZIGGURAT_GATES` is set, the second winged-bull statue steps down from its plinth and knocks open a shortcut on level 2.)*

> **GRUNT (level 1):** It's damp. Vell said it would be damp. He's very honest about damp.
> **BATTLE:** Redactor Grunt (Ringeel Lv 17, Tripup 17 / Tidecoil 28, Gatehound 28 / Brinewyrm 39, Gatehound 39 / Abyssring 52, Kerberax 51)
> **GRUNT (level 2):** Do you hear her? Breathing? I don't like it. I want to go home and be bored.
> **BATTLE:** Redactor Grunt (Obsicub Lv 18, Fatecaw 18 / Smokejag 29, Fordcrow 29 / Smokejag 40, Fordcrow 40 / Obsidjag 51, Trimorrow 51)
> **NARRATOR (if the bull opened the shortcut):** The stone bull bows its head at a cracked wall. *KRRRK.* The wall opens. It looks very pleased.
> **GRUNT (level 3, at the last door):** Censor Vell's in there. With the big water. He said don't let anyone in.
> **GRUNT (level 3):** ...He also said "if the Echoweaver comes, maybe let them in." He's confusing.
> **BATTLE:** Redactor Grunt (Gorgling Lv 18, Fibfin 19 / Snakelock 29, Shiftsalm 30 / Petrisk 40, Chaosalm 41 / Stonestare 52, Ruinfin 52)
> *(On a stone shelf by the last door sits a small clay tablet. Stamped on it, in old wedge marks: COME IN.)*
> **BELIT (Pageturner):** That's the Ziggurat's welcome. The oldest one we have. Take it. It belongs on a banner.

**Result:** gets the eighth Welcome Token. Sets `PAN_ARC_3`.

### PAN-M13: "Censor Vell"
**Type:** Main (optional expansion arc, part 4 of 5)
**Where:** The Saltdeep, the Meeting of Waters   **Trigger:** go through the last door   **Needs:** `PAN_ARC_3`
**Reward:** flag `PAN_ARC_4`

> *(A vast cavern. Two pools, side by side: one green and sweet, one deep salt-blue. Between them, a wall of grey mist made of faded words. Vell stands at the edge, holding an eraser. Something enormous moves under the salt water.)*
> **VELL:** You came down. Of course you did.
> **VELL:** Do you know what's under there? The first ocean. Older than every story. Mother of all of them.
> **VELL:** Even she can be forgotten. Listen to her. That's what it sounds like.
> *(A low, sad rumble shakes the cave.)*
> **{PLAYER} chooses:**
> - "You're making her sad, Vell." → **VELL:** "I'm making her quiet. Like the isles. Like me."
> - "Tell me what happened." → **VELL:** "...Nothing happened. That's the whole story. Nothing, written down."
> **VELL:** I was six. We sailed in for the spring festival. My mother wore her best scarf.
> **VELL:** A clerk asked which district we were from. My mother said, "None. We're from the isles."
> **VELL:** And he wrote nothing. Not a word. He turned to the next family.
> **VELL:** I stood by the door of that hall for ten years after. Waiting for someone to write us down.
> **VELL:** Oblivia saw me. She said, "Forget them before they forget you." It made sense. It still makes sense.
> **VELL:** If the isles drift away now, they lose nothing. If they stay, they'll lose everything, slowly. I can't watch that again.
> **VELL:** So. You'll battle me. That's what you do. Fine. I'm tidy. I'll be quick.
> **BATTLE:** Censor Vell
> - T1: Tripup Lv 17, Snakelock Lv 18, Fibfin Lv 18, Gatehound Lv 20
> - T2: Gatehound Lv 28, Snakelock Lv 28, Shiftsalm Lv 29, Smokejag Lv 30
> - T3: Kerberax Lv 40, Petrisk Lv 40, Chaosalm Lv 41, Obsidjag Lv 42
> - T4: Kerberax Lv 51, Stonestare Lv 51, Ruinfin Lv 52, Obsidjag Lv 52, Witchroost Lv 53
> **VELL (if you win):** ...That was untidy. You don't battle like someone who follows a list.
> **VELL (if you lose):** You'll come back. Everyone comes back for the isles. Then they leave.
> *(The cave shakes hard. The grey mist pours into the salt pool. A great horned head rises from the water, eyes like storms.)*
> **VELL:** No. No, no. She's waking. I didn't... I only wanted her to sleep.
> **VELL:** Echoweaver. I don't know how to fix this. I only know how to erase.

**Result:** sets `PAN_ARC_4`. Continues straight into PAN-M14.

### PAN-M14: "Many Voices, One Sky"
**Type:** Main (optional expansion arc, part 5 of 5)
**Where:** The Saltdeep; then the Hall of Many Voices, Concordia   **Trigger:** end of PAN-M13   **Needs:** `PAN_ARC_4`
**Reward:** **Hall Archivist's Robe** (Top), Primordrake (if Inscribed), Ichor Ink x10, flag `PAN_ARC_DONE`

> *(Primordrake rises from the salt pool, huge, its scales churning salt-blue and sweet-green. Blank pages swirl around its horns.)*
> **NARRATOR:** The first ocean is awake. And it is dreaming that no one remembers it.
> **{PLAYER} chooses:**
> - "We remember you!" → **NARRATOR:** Its great eye turns toward you. It is listening. A little.
> - "Vell, help me." → **VELL:** "...How?" *(You press the eight Welcome Tokens into his hands.)* **VELL:** "These are... welcomes. From everyone."
> **TUTORIAL:** Special battle: **The Dream of the First Ocean.** Primordrake gains *Churning* each turn (+1 Attack and Focus).
> **TUTORIAL:** Each Welcome Token gives a new battle command, **Call a Voice.** Using one lowers Churning by 2 and heals your lead Echo a little. Each token works once.
> **TUTORIAL:** For every Wayfarer side quest you finished (PAN-S21 to PAN-S32), its keeper's voice is twice as strong.
> **BATTLE:** Primordrake (T1 Lv 25 / T2 35 / T3 45 / T4 55). It can be Inscribed once Churning is 0. Ichor Ink works best.
> *(Calling a Voice, examples:)*
> **DEVIKA'S VOICE:** "Swagat hai." *(A lotus of light floats on the water.)*
> **YETUNDE'S VOICE:** *(humming)* *(The sweet pool glows gold.)*
> **KAIMANA'S VOICE:** "What do you notice? You are noticed." *(Stars shine on the cave roof.)*
> **EFUA'S VOICE:** "We do not really mean... ha! We DO mean it. Welcome."
> **VELL (if the player gives him a token to use, once):** "...You're not forgotten. I'm sorry. I'm sorry."
> **IF CAUGHT:** **NARRATOR:** The first ocean curls into your Lorebook like a tide going out. Its page is the oldest-looking one you have.
> **IF IT FAINTS OR FLEES:** **NARRATOR:** It sinks back into the salt pool, calm now. Sleeping. Dreaming of being remembered. *(It returns the next day for another try.)*
> *(The grey mist is gone. The two pools lie still, side by side, sweet and salt, touching at the edge.)*
> **VELL:** She's asleep again. Not quiet. Asleep. There's a difference.
> **VELL:** I thought quiet was safe. It isn't. It's just quiet.

> *(The Hall of Many Voices. The next evening. Every keeper from every isle is here. Junia, Calliope, Belit, Ennu, Kamala, Kunle, Tayo drumming. Selene stands under the old six banners. Calliope holds an armful of new cloth.)*
> **CALLIOPE:** I sewed for three days. I have pins in places pins shouldn't go. Behold!
> *(Eight new banners unroll beside the six: a lotus, cowries, a red gate, a star shell, a birch star, a woven band, a spider's web, a clay tablet that says COME IN.)*
> **SELENE:** Fourteen banners. Let it be written.
> **SELENE:** No. Let it be *read*. Out loud. By everyone.
> *(Each keeper reads their isle's name. The route-stones outside glow, all at once, all the way to the fog.)*
> **SELENE:** Vell. You stood by that door for ten years. I am sorry no one asked you in.
> **SELENE:** Would you like a job? We need someone to carve route-stones. Someone who knows exactly how they're erased.
> **VELL:** ...I'd carve them very neatly.
> **JUNIA:** Onward! I'll teach you the knots. You'll hate them. Everyone hates them at first.
> **VELL (to {PLAYER}):** You didn't erase me. You could have. Thank you.
> **SELENE:** And {PLAYER}. The archivists of this Hall wear robes in every banner's color. Officially, you're one now.
> **SELENE:** It means you may write in the Hall's great book. Write yourself down. Someone should have done it for Vell. Let's do it for you.
> **TUTORIAL:** Hall Archivist's Robe (Top): in Pantheos, shrine riddles cross out one wrong answer, and each Offering has a 20% chance not to be used up.
> **SELENE (if `PAN_OBLIVIA_REDEEMED`):** *(Oblivia lights a lamp by the door. Then she hands Vell a taper.)* **OBLIVIA:** "Any order you like." **VELL:** "...The one by the door. Last." **OBLIVIA:** "Of course."
> **SELENE (if not):** "Somewhere, Oblivia will hear about this. I hope she smiles. She used to, when she was small."

**Result:** gets the Hall Archivist's Robe; Primordrake if Inscribed (it returns daily until caught). Sets `PAN_ARC_DONE`. Eight banners hang in the Hall from now on. Vell works at Pilgrim Pier (`PAN_VELL_REDEEMED`) and battles once a day as a reformed trainer (same team, "for practice").

### 17.10 New trainers

Teams are written T1 / T2 / T3 / T4 (Section 5 tiers). Every stage shown is legal for its level.

| Place | Trainer | Team (T1 / T2 / T3 / T4) | Before | Defeated |
|---|---|---|---|---|
| Span of Laurels | Courier Pip (kid) | Lyrtle 10 / Wingtoe 22 / Caducell 33 / Heraldon 48 | "Special delivery! It's a battle! Sign here!" | "Return to sender. That's me. I'm the sender." |
| Olive Terraces | Gardener Anthea | Dormkin 11 / Blossmouse 23 / Springreign 35 / Springreign 46, Evergrain 52 | "Spring is coming. So is my Dormkin." | "That was a very winter thing to do to me." |
| Potters' Row kiln | Kiln-hand Doros | Forgewt 11, Hearthling 11 / Bellowmander 23, Laurelflame 23 / Olympyre 35, Laurelflame 35 / Olympyre 47, Volcanvil 48 | "Hot! Everything here is hot! Including this battle!" | "Cooled off. Completely. Brr." |
| Laurel Ground | Athlete Kleon | Nemeling 12 / Laborlion 24 / Laborlion 35, Caducell 35 / Twelvemane 48, Caducell 47 | "I've stretched for an hour. My feelings are very loose." | "I trained for a year. I'll train for two." |
| Oracle's Spring meadow | Augur Cassia | Lyraven 11, Cloudcolt 11 / Sunquill 23, Springwing 24 / Augurine 35, Springwing 35 / Blackaugur 48, Starsteed 48 | "The birds told me you'd come. The birds gossip." | "The birds did NOT tell me that part." |
| Shield Ruins | Climber Thaleia | Gorgling 11 / Snakelock 23 / Aegisaur 35, Snakelock 34 / Wardgorga 50, Stonestare 50 | "Don't look it in the eye! Kidding. It's shy." | "It's hiding behind me now. Good job, I guess." |
| Lethe Cistern (after PAN-M07) | Lampkeeper Ismene | Tripup 12 / Gatehound 24 / Gatehound 37, Petrisk 38 / Kerberax 47, Stonestare 50 | "I keep the Cistern lamps lit now. All of them. In order. Sorry, Oblivia." | "Good. Now help me with lamp 84. It flickers." |
| Fjord Docks | Sea-skald Brynja | Ringeel 12, Fibfin 12 / Tidecoil 24, Shiftsalm 24 / Brinewyrm 38, Shiftsalm 36 / Abyssring 52, Giftrick 48 | "A saga of the sea! Short version: SPLASH!" | "A saga of losing! Even shorter!" |
| Span of Runes | Rider Eirik | Eightrot 12, Gjallamb 12 / Runestrider 24, Watchram 24 / Runestrider 35, Prismhorn 35 / Yggstride 48, Dawnwarden 48 | "Eight legs beat two! ...That's just math." | "Two legs won. I need to check my math." |
| Winter Barn | Cat-keeper Ylva | Ambkit 12 / Amberlynx 24 / Amberlynx 36 / Folkvara 48 | "Hmph. Battle. Fine. Don't call them cute." | "...They're cute. Even losing." |
| Sunreed market | Temple-cat Keeper Nofret | Kittari 11 / Sistrapaw 23 / Gildpurr 35, Ragemane 36 / Gildpurr 47, Sunfury 49 | "*(chk-chk-chk)* That's the battle bell, too." | "The cats are bored now. That's high praise." |
| Span of Reeds | Falconer apprentice Pentu | Wedjling 10, Inkibis 10 / Eyehawk 22, Scribis 22 / Eyehawk 33, Moonscribe 34 / Wedjafal 46, Moonscribe 46 | "Master Hori says I notice too little. I'll notice you!" | "I noticed that I lost." |
| River of Stars (Surf) | Boatwoman Ankhet | Reedsnap 12 / Riverjaw 24, Surgallop 22 / Riverjaw 36, Hippotrid 36 / Floodlord 47, Quakemane 52 | "Mind the crocodile. He's on my side." | "The crocodile is sulking. He's allowed." |
| Lotus Steps garden | Student Arjun | Tuskbloom 10, Pawanlet 10 / Pathtusk 22, Skyleaper 22 / Vighnaward 34, Skyleaper 34 / Vighnaward 46, Mountbearer 46 | "Acharya Devika says I should test what I learn. Test!" | "I learned something. Mostly about losing." |
| Bell Spire | Kite-runner Priya | Vahakit 11 / Sunpinion 24 / Sunpinion 36 / Skymount 50 | "My eagle flies higher than my kite. Watch!" | "Both of them are stuck in the bell now. Thanks." |
| Lotus Moon Pond | Boatman Jiang | Lotalotl 11, Gatecarp 11 / Wheelotl 22, Leapkoi 22 / Pyrolotus 38, Gatefin 35 / Pyrolotus 47, Rainwyrm 47 | "My boat is small. My battle is big." | "My boat is small. My dignity is smaller." |
| Flower-Fruit Rocks | Pilgrim Wen | Pebblape 12, Pebbleshell 12 / Staffape 24, Pebbleshell 24 / Cloudsage 37, Pebbleshell 36 / Cloudsage 48, Pillartort 48 | "The long road has many battles. This is one." | "The long road has many losses. That was one. Onward." |
| Thousand-Gate Hill | Gate-sweeper Sora | Ricekit 11 / Ricegard 23 / Ricegard 35 / Harvestvix 47 | "Please, no running on the path. Battling is allowed." | "Thank you. Please sweep up your victory on the way out." |
| Ebb Cove | Net-mender Kaito | Breamlet 10, Breamlet 10 / Luckbream 22 / Luckbream 34, Gatefin 34 / Luckbream 46, Seathrone 50 | "Lucky day! For one of us." | "Unlucky day. Uncle Tsune says laugh. Ha. Ha." |
| Glenmorrow ford | Ford-watcher Siobhan | Fatecaw 11, Imbolamb 11 / Fordcrow 23, Wellewe 23 / Fordcrow 36, Brightfleece 37 / Trimorrow 47, Brightfleece 47 | "The crows said I'd win. Crows are liars." | "See? Liars." |
| Harper's lake | Swan-boy Conall | Hushcyg 10 / Songswan 22 / Mistswan 37 / Lirsong 47, Mistswan 47 | "Shh. My swan is singing. Battle quietly." | "That was the quietest loss ever. Thank you." |
| Sacred Oak hollow | Cook Dermot (after PAN-S33) | Cauldcub 12 / Cauldrursa 24 / Goodbruin 36 / Goodbruin 48 | "Stir, stir, battle! Hold my spoon!" | "Soup's ready. Loser serves. That's me." |
| Obsidian Quarry | Night-runner Yaotl | Obsicub 12, Vesperpup 12 / Smokejag 24, Vesperpup 24 / Smokejag 36, Starguide 36 / Obsidjag 48, Starguide 48 | "*(whispering)* Battle. Quietly. The stars are listening." | "*(whispering)* Well done. Now go to bed." |
| Featherstep terraces | Rain-Keeper Atl | Gogglet 12 / Stormtoad 24 / Jadedeluge 38 / Jadedeluge 48, Stormtoad 47 | "Sunny mood! Battle mood! Both!" | "Drizzly mood. Thanks." |
| Ballcourt | Twins Ollin and Yolotl (double) | Twindillo 11, Twindillo 11 / Courtroll 23, Courtroll 23 / Sunarmadil 38, Moonarmadil 38 / Sunarmadil 48, Moonarmadil 48 | **OLLIN:** "Sun!" **YOLOTL:** "Moon!" | **OLLIN:** "Eclipse." **YOLOTL:** "Ours." |
| Sweetwater landing | Drummer Tayo | Mellotter 11, Machetail 11 / Brassotter 22, Trailhound 22 / Brassotter 34, Pathforger 34 / Goldstream 47, Pathforger 47 | "*(dum-da-DUM)* Welcome! *(dum)* Battle! *(DUM)*" | "*(dum... dum...)* That's a sad rhythm. For me." |
| Blue Lagoon | Canoe-girl Bisi | Cowricalf 10 / Tidemana 22 / Tidemana 34 / Deepmatron 46 | "My manatee is gentle. I am not!" | "Okay. I'm gentle too. Sometimes." |
| Hookstone Atoll | Paddler Makoa | Hookpip 11, Nenember 11 / Sunsnarer 23, Magmagoose 23 / Sunsnarer 35, Magmagoose 35 / Islandhook 47, Calderose 47 | "Paddle hard, battle harder!" | "Okay. Paddle soft now. I'm tired." |
| Birchwood Hollow | Kid Vasya | Glowpheas 10, Cluckhut 10 / Plumeblaze 22, Mortarhen 22 / Plumeblaze 34, Mortarhen 34 / Zharplume 46, Witchroost 46 | "I'm not scared of you! ...Of the battle! Of anything!" | "I'm not scared of losing either. I'm just sad." |
| Condor Terraces | Herder Wayra | Woolsprout 11 / Terrapaca 23 / Terrapaca 35 / Earthfleece 47 | "My alpacas are fluffy. And very serious." | "The fluff has lost. The fluff will recover." |
| Lapis Ziggurat | Star-reader Ennu | Starcub 12 / Lapislion 24 / Lapislion 36 / Queenstar 47, Underlion 47 | "The star is up! Battle! Wait, what time is it?" | "Late. I'm late. And I lost. Busy day." |
| Spider's Corner | Riddler Kofi | Webtale 11 / Riddlespin 23 / Riddlespin 37 / Skeinsage 47 | "Answer me this: who wins? ...Let's find out!" | "Answer me this: why do I ask riddles I don't know?" |
| Pilgrim Pier (after PAN-M14) | Route-carver Vell | Censor Vell's team (PAN-M13) | "For practice. Neatly." | "...Untidy. Thank you." |

### 17.11 New Pageturner contacts

#### Skiff-Captain Junia (after PAN-S11)
- **PAN-PT-JUN1:** "Ahoy! Junia here. The Skiff's got a new sail. It's... also a cloud. Same as the old one. Onward!"
- **PAN-PT-JUN2 (after any 2 Pantheos Seals):** "The far isles are close enough now! Hookstone, Birchwood and the Terraces. Come sail! Backward is NOT an option today!"
- **PAN-PT-JUN3 (after PAN-M14):** "Vell tied his first knot today. It's perfect. It's annoyingly perfect. Onward, I suppose!"

#### Auntie Efua (after PAN-S32 starts)
- **PAN-PT-EFU1 (evening):** "Child! It's story night. The cushions are warm. The spider is grumpy. Come!"
- **PAN-PT-EFU2 (after `PAN_NINE_TALES`):** "I told your story tonight. The one where you listened to nine tales. People loved it. You're a story now. Ha!"

#### Games-master Leonidas (after PAN-S12)
- **PAN-PT-LEO1:** "STRETCH! That's all. That's the call. Stretch. Goodbye!"
- **PAN-PT-LEO2 (when the Labor Cord reaches 11):** "ELEVEN KNOTS! One more! ONE MORE! I'm not nervous! You're nervous!"

#### Arne, Ylva's brother (one call, after PAN-S15)
- **PAN-PT-ARNE1:** "Hello? Ylva gave you this number? She never gives anyone this number. ...Tell her the cats can expect me in spring. And her. Tell her too."

### 17.12 NPC lines on the Wayfarer Isles and new spots

#### PAN-N: Pilgrim Pier
| NPC | Lines |
|---|---|
| **Skiff-Captain Junia** | "Onward or backward? Both are directions. Sideways is for crabs." / (after PAN-M14) "Vell re-carved every route-stone. Neatly. Annoyingly neatly." |
| **Wardrobe-keeper Calliope** | "Ooh, turn around. Slowly. ...Yes. YES. That outfit says 'I have been places.'" / (wearing the Hall Archivist's Robe) "An archivist! In MY pier! I'm gasping. I told you I'd gasp." |
| **Pilgrim Benedek** | "Every year I sail to Concordia and every year I get lost on the Storyteller's Steps. It's tradition now." |
| **Kid Lucia** | "I touched the arch's young face for luck. My brother touched the old face. He says he feels wiser. He doesn't look wiser." |
| **Route-carver Vell** (after PAN-M14) | "Every stone has a name on it now. I check them twice. Then once more. Habit." |

#### PAN-N: The Lotus Steps
| NPC | Lines |
|---|---|
| **Acharya Devika** | "A question for you today: what did you learn from your last loss? ...Take your time. I'll be here." |
| **Librarian Ravi** | "*(sneeze)* Shelf seven. *(sneeze)* Shelf eight. I have a different sneeze for each shelf. It's a filing system." |
| **Pilgrim Kamala** (before PAN-S22) | "My knees complain. I don't listen. *(cough)* My cough also complains. I'm listening a little." |
| **Bell-ringer Mohan** | "The Spire bell rings at dawn and dusk. The eagle Echoes come home when they hear it. So does my nephew." |
| **Flower-seller Lakshmi** | "Marigolds, lotus, jasmine. For the shrine, or just to smell. Smelling is free." |
| **Kid Anil** | "I raced my friend around the whole isle! He just walked around his grandma and said he won. I'm still thinking about it." |
| **Rest-hut keeper Sunita** | "Rest here. Leave your worries at the bottom step, with your shoes." |

#### PAN-N: Sweetwater Bend
| NPC | Lines |
|---|---|
| **Mother Yetunde** | "*(humming)* The river is in a good mood today. You can tell by the color. Gold is a good mood." |
| **Smith Kunle** | "Road's clear. Then we go." / (after PAN-S23) "The grey hoods came to the festival. They ate four plates. Then we go." |
| **Drummer Tayo** | "*(dum-da-dum)* The drum talks, you know. It just said your name. *(dum-dum)* Badly. It's still learning." |
| **Canoe-girl Bisi** | "The manatee calves follow my canoe. I tell them stories. They fall asleep. Same as my little brother." |
| **Cloth-dyer Abeni** | "Indigo for the river, gold for the honey. Every color here is borrowed from something kind." |
| **Elder Baba Femi** | "When I was a boy, our isle was lost in fog for forty years. Now look. Visitors! I've had to learn manners again." |
| **Rest-hut keeper Funmi** | "Sit. Eat. Rest. In that order. No arguments." |

#### PAN-N: Thousand-Gate Hill and Ebb Cove
| NPC | Lines |
|---|---|
| **Shrine-keeper Mr. Inoue** | "Walk, please. The foxes notice who runs. They write it down. I'm joking. Mostly." |
| **Grandma Haru** | "Cloud! You rained on the wrong terrace AGAIN. ...Hello. Don't mind me. The children are thirsty." |
| **Uncle Tsune** | "Ha ha! Another empty net! The fish are laughing too, I bet!" |
| **Gate-sweeper Sora** | "There are nine hundred and twelve gates. I swept them all. Then a leaf fell." |
| **Kid Hina** | "I fed the white fox rice and it bowed! Then it fell over. Grandma Haru says it's still learning." |
| **Rest-hut keeper Ayumi** | "Green tea, warm rice and a quiet room. Your Echoes will sleep like stones." |

#### PAN-N: Hookstone Atoll and Ember Crown
| NPC | Lines |
|---|---|
| **Navigator Kaimana** | "Look at the swells. They come in long and slow from the north today. There's an island that way. There always is." |
| **Auntie Leilani** | "Photos, yes. Footprints, yes. Stones? They stay home." |
| **Paddler Makoa** | "My cousin gave back the rock he took. He felt lighter after. He says it's science. It's not science." |
| **Canoe-builder Pono** | "This hull took two years. The next one will take two years. I'm very patient. Except at lunch." |
| **Kid Keoni** | "I tried to lasso the sun like Maui. I lassoed my dad. He was not slower." |
| **Rest-hut keeper Noelani** | "Rest in the shade. The breeze is free. So is the coconut, if you can open it." |

#### PAN-N: Birchwood Hollow
| NPC | Lines |
|---|---|
| **Babushka Zoya** | "*(very low)* Once upon a time... *(giggle)* Sorry. The spooky voice tickles." |
| **Woodcarver Bogdan** | "Bah. Hold this. No, the other end. Bah." / (after PAN-S30) "The hut-Echo likes its new house. It walked off with my bench too. Bah." |
| **Kid Vasya** | (after PAN-S29) "I have a feather. Now I need a quest. Babushka says my quest is bedtime." |
| **Beekeeper Yaroslava** | "Birch-honey! Thin and sweet. The firebird steals it. I pretend not to see." |
| **Mushroom-picker Ilya** | "Never pick a mushroom you can't name. I can name forty. I eat four." |
| **Rest-hut keeper Galina** | "A warm stove, a soft bed. And soup. Always soup. It's the law. My law." |

#### PAN-N: The Condor Terraces
| NPC | Lines |
|---|---|
| **Mama Rosa** | "This potato is called 'Makes the Daughter-in-Law Cry.' It's very hard to peel. Ha!" |
| **Weaver Killa** | "...Today is a blue day." / (wearing the poncho) "...You got it dirty. Good." |
| **Herder Wayra** | "Alpacas hum when they're happy. Listen. Mmmmm. That one's happy. That one's just loud." |
| **Terrace-builder Mateo** | "Each stone fits the next. No glue. No mortar. Just patience and a good eye." |
| **Kid Inti** | "I saw a condor! It was this big! No, BIGGER! It was a cloud. But then a condor!" |
| **Rest-hut keeper Doña Justina** | "Rest. The air's thin up here. Breathe slow. Your Echoes too." |

#### PAN-N: The Lapis Ziggurat
| NPC | Lines |
|---|---|
| **Tablet-Keeper Belit** | "Let us write it in clay, so it lasts. ...Even this? Yes. Even 'nice weather today.' It lasts." |
| **Star-reader Ennu** | "The evening star is up! Or down. What time is it? Oh no. Oh no." |
| **Brick-glazer Ninsar** | "Each blue brick is fired three times. Like a good argument." |
| **Student scribe Ubar** | "I pressed my name into wet clay. Then I sat on it. Now my name is on my trousers." |
| **Rest-hut keeper Adda** | "Bread, dates and a cool room. The bulls are statues. Probably. Sleep well." |

#### PAN-N: New spots in the old districts
| NPC | Lines |
|---|---|
| **Games-master Leonidas** (Laurel Ground) | "Twelve laps! Twelve throws! Twelve snacks! Twelve is the number of glory!" |
| **Courier Phaedra** (Laurel Agora) | "Monday-relay-Monday-relay-are-you-coming? ...Sorry. ARE. YOU. COMING." |
| **Fisher Nerissa** (Foam Steps) | "The foals are quiet today. That means the sea is happy. Or napping." |
| **Shield-keeper Medon** (Shield Ruins) | "I looked up today. For a whole minute. The sky's lovely. Who knew?" |
| **Falconer Hori** (Span of Reeds) | "Half the eyes, twice the noticing. You've got mud on your shoe, by the way." |
| **Floodwatcher Nakht** (River Gauge) | "Ninth step. Rising. Good." |
| **Auntie Tiaa** (River Nursery) | "Nap time! Everyone! Yes, you too, Echoweaver. Ten minutes. You look tired." |
| **Falls-keeper Lian** (Dragon Gate Falls) | "JUMP! ...Oh, sorry. I cheer at everything now. Even you. JUMP!" |
| **Rain-Keeper Atl** (Rain Jar Shrine) | "Sunny! Cloudy! Sunny! I need a hobby that isn't weather." |
| **Cook Dermot** (Glenmorrow) | "Stir, stir, the ladle's never once come up empty. Don't ask it questions." |

### 17.13 Services on the isles

- Every Wayfarer Isle has a **Rest Hut** (heals your party like a Healing Inn, with a Wardrobe mirror) and an **Offering stall** that sells all five Offerings at Ink Shop prices.
- **Baker Henu** (Sunreed) sells Date Cakes after PAN-S20 (300 coins).
- **Falconer Hori** sells Eye Amulets after PAN-S18 (3,000 coins).
- **Scribe Meri** sells Reed Pens after PAN-S17 (1,000 coins).
- **Skaldhall Ink Shop** sells Skald's Snow Boots after `PAN_SEAL_3` (4,000 coins).
- Weather services, once a day each: **Nakht** (rain, Sunreed and Span of Reeds, for Gold Leaf), **Atl** (rain for Honeycomb or thunderstorm for Bright Feather, Featherstep and Span of Plumes), and the old **Sigrun** (blizzard or thunderstorm, Skaldhall and Span of Runes, PAN-E04). **Rain** in any requirement also counts a thunderstorm.

### 17.14 Gear table (Pantheos Wardrobe)

| Gear | Slot | Power-up | Where / how to get it |
|---|---|---|---|
| **Pilgrim's Sky Scarf** | Accessory | Cloud Skiff rides are free; wind gusts on the Sky Bridge Spans don't push you | Gift from Wardrobe-keeper Calliope, PAN-S10 |
| **Victor's Laurel** | Head | In Pantheos, the Rune Ring zone is 10% bigger | Win the Laurel Games, Games-master Leonidas, PAN-S12 |
| **Messenger's Wingsandals** | Shoes | Run 25% faster (everywhere); Gale-type Echoes in the party gain 10% more EXP | Finish Courier Phaedra's Messenger Relay before noon, PAN-S13 |
| **Skald's Snow Boots** | Shoes | No slipping on ice; normal walking speed in blizzards; Frost-type Echoes in the party gain 10% more EXP | Skaldhall Ink Shop, 4,000 coins, after `PAN_SEAL_3` |
| **Falcon-Feather Cloak** | Back | Glide 50% farther and land softly; Gale-type Echoes gain 10% more EXP (does not stack with the Wingsandals) | Cat-keeper Ylva and Weatherwife Sigrun, PAN-S16 |
| **Falconsight Pendant** | Accessory | Hidden items sparkle on the map; in Pantheos, wild Divine-type Echoes appear 20% more often | Falconer Hori, "The Mended Eye," PAN-S18 |
| **Reed-Linen Wrap** | Bottom | Surf 25% faster; Tide-type Echoes in the party gain 10% more EXP | Floodwatcher Nakht, PAN-S19 |
| **Wayfinder's Star Compass** | Accessory | Menu shows the direction of the nearest shrine not used today; the Cloud Skiff sails straight to any visited isle from any pier | Navigator Kaimana, PAN-S27 |
| **Firebird Plume Cap** | Head | A small glow in dark places (half the reach of Light); at night, wild Blaze-type Echoes appear 20% more often | Babushka Zoya, "The Firebird's Feather," PAN-S29 |
| **Terrace Weaver's Poncho** | Top | Warm in cold places; Verdant-type Echoes gain 10% more EXP; in Pantheos, Offerings found on the ground come in pairs | Weaver Killa, "The Weaver's Gift," PAN-S31 |
| **Storyteller's Satchel** | Back | After each won battle, 10% chance to find an Offering; in Pantheos, shrine riddles show the answer's first letter | Auntie Efua, after all nine tales, PAN-S32 |
| **Lantern-Silk Sash** | Bottom | At night in Pantheos, the Rune Ring needle spins 10% slower | Lantern-Maker Wei, "Lantern Night," PAN-S36 |
| **Harper's Woolen Cap** | Head | Echoes gain Bond 25% faster from walking | Harper Aoife, "Nine Hundred Years of Song," PAN-E16 |
| **Ballcourt Hip Guards** | Bottom | Brawl-type Echoes gain 15% more EXP; Twindillo-line Echoes appear twice as often at the Ballcourt | Win Coach Yaretzi's Sun-and-Moon Cup, PAN-E17 |
| **Hall Archivist's Robe** | Top | In Pantheos, shrine riddles cross out one wrong answer, and each Offering has a 20% chance not to be used up | High Archon Selene, end of the expansion arc, PAN-M14 |

**Slot count:** Head 3, Top 2, Bottom 3, Shoes 2, Accessory 3, Back 2. Fifteen pieces.

### 17.15 Items, tools and key items added by the expansion

| Item | Kind | Effect | Where to get it |
|---|---|---|---|
| **Winged Sandal** | Evolution item | Use on Wingtoe → Caducell | Courier Phaedra's Messenger Relay, PAN-S13 (another every Monday) |
| **Trident Shell** | Evolution item | Use on Surgallop → Hippotrid | Fisher Nerissa, PAN-S14 (afterwards she trades one for 5 Olive Sprigs, once a week) |
| **Pomegranate Seed** | Evolution item | Use on Blossmouse, then level it up in the Lethe Cistern → Pomgloom | Gardener Anthea, PAN-E08 (another each in-game month) |
| **Mirror Shield** | Evolution item | Use on Snakelock → Aegisaur | Shield-keeper Medon, PAN-E11 (Medon polishes another for 5,000 coins) |
| **Ambrosia Cup** | Evolution item | Use on Twelvemane on the Keystone Arch → Apotheon (never use it for Earthmane) | Games-master Leonidas, PAN-E12 (another for each weekly Laurel Games win) |
| **Amber Necklace** | Held item | Amberlynx holding it at Lv 44 → Folkvara (not used up) | Cat-keeper Ylva, PAN-S15 |
| **Reed Pen** | Evolution item | Use on Scribis inside the Hall of Scales → Moonscribe | Scribe Meri, PAN-S17 (sold by Meri afterwards, 1,000 coins) |
| **Eye Amulet** | Evolution item | Use on Eyehawk at dawn (05:00-06:59) → Wedjafal | Falconer Hori, PAN-S18 (sold by Hori afterwards, 3,000 coins) |
| **Golden Headband** | Held item | Staffape holding it at Lv 36 → Cloudsage (not used up) | Pilgrim Wen, PAN-E15 |
| **Elixir Peach** | Evolution item (existing) | Jadehare → Lunarch (Section 10); a peach eaten *without asking* in PAN-E15 sets up Havocape | PAN-S04; PAN-E15 ("ask" choice); after PAN-S04, Granny Chen gives one each full moon if you ask her |
| **Dragon Pearl** | Evolution item | Use on Rainwyrm → Seathrone | Falls-keeper Lian, PAN-S35 (another each time an Echo of yours becomes a Gatefin at the falls) |
| **Bottomless Ladle** | Evolution item | Use on Cauldrursa → Goodbruin | Cook Dermot, PAN-S33 (another at each 7-day Harvest Feast) |
| **Lava Pearl** | Evolution item | Use on Magmagoose → Calderose | Auntie Leilani, PAN-S28 (one more for each new Nenember shown to her, once a day) |
| **Offerings** (Honeycomb, Olive Sprig, Bright Feather, Gold Leaf, Osmanthus Blossom) | Consumables (existing) | Shrine catching; Offering evolutions (Hearthling forms, Mellotter, Pathtusk, Plumeblaze, Terrapaca); Pebbleshell's five kinds | Ink Shops, isle Offering stalls, quest rewards |
| **Date Cake** | Treat | Raises an Echo's Bond, like a Butter Roll | Auntie Tiaa, PAN-S20; Baker Henu, 300 coins |
| **Herb Bundle** | Healing item | Cures every status condition | Pilgrim Kamala, PAN-S22 |
| **Skiff Logbook** | Key item | Cloud Skiff routes | Captain Junia, PAN-S11 |
| **Labor Cord** | Key item | Shows the current win streak (Laborlion's 12, Sistrapaw's 10) | Games-master Leonidas, PAN-S12 |
| **Offering Ledger** | Key item (Pouch upgrade) | Counts Offerings made with each Echo in the party (Ricegard's 9) and the kinds given to each Echo with Give (Pebbleshell's 5) | Mr. Inoue, PAN-S25 |
| **Lucky Tally Float** | Key item | Counts Echoes Inscribed with a Breamlet in the party (30) | Uncle Tsune, PAN-S26 |
| **Mischief Notches** | Key item | Counts status moves used by each Echo (Shiftsalm's 30) | Rune-carver Ulf, PAN-E13 |
| **Span Tally** | Key item | Counts battles won on the Sky Bridge (Prismhorn's 30) | Bridgewarden Hector, PAN-E20 |
| **Tale Tally** | Key item | Counts the nine tales of the Storyteller's Steps (Riddlespin) | Auntie Efua, PAN-S32 |
| **Hearth Map** | Key item | Shows all eight Hearthling forms and where they come from | Shrine Keeper Thea, PAN-E19 |
| **Brass Hand Mirror** | Key item | Look into it at a shrine to see that shrine's favorite Offering | Mother Yetunde, PAN-S24 |
| **Clay Tablet of Gates** | Key item | Lists the seven gates; needed for PAN-E18 | Tablet-Keeper Belit, PAN-S37 |
| **Star-reader's Chart** | Key item | Shows when the evening star is up | Star-reader Ennu, PAN-E18 |
| **Welcome Tokens** (8) | Key items | Sewn into the Hall's new banners; "Call a Voice" in PAN-M14 | Isle keepers, PAN-M11 and PAN-M12 |
| **TM-scrolls** *Pathcutter* (Metal), *Pestle Pound* (Toon), *Jade Downpour* (Tide), *Anvil Drop* (Metal) | Move scrolls | Teach one move | PAN-S23, PAN-S30, PAN-S34, PAN-E10 |

### 17.16 Evolution checklist: the 50 new families

Every evolution of every new family, with its requirement exactly as in the roster, and where the game supplies it. Bold rows need something beyond plain leveling. "Bond check PRO-E03" is Grandpa Wren in `01`; times of day, weather and the moon also show on the village Noticeboard (PRO-E04, `01`).

**Note on "Level up" branches.** Eight second-stage branch Echoes say only "Level up" in the roster (Underqueen, Blackaugur, Volcanvil, Stonestare, Ruinfin, Sunfury, Uproarcus, Netherqueen). These scripts treat each as a level, marked "Proposed Lv" below, chosen to match the main line's final stage. The roster data should be updated to match, or these lines changed.

| Evolution | Requirement | Where / how it is supplied |
|---|---|---|
| **Hearthling → Laurelflame** | **Offer an Olive Sprig at the Laurel Agora shrine in Delphos Rise** | Thea, PAN-E19; Laurel Agora shrine (Hearthling leading) |
| **Hearthling → Lotusflare** | **Offer Gold Leaf at the Sunreed Riverbank shrine** | Thea, PAN-E19; Sunreed Riverbank shrine |
| **Hearthling → Runeblaze** | **Offer a Bright Feather at the Skaldhall Gate shrine** | Thea, PAN-E19; Skaldhall Gate shrine |
| **Hearthling → Lanternwisp** | **Offer an Osmanthus Blossom at the Jade Moon Terraces shrine** | Thea, PAN-E19; Jade Moon Terraces shrine; hint from Wei, PAN-S36 |
| **Hearthling → Oakember** | **Offer Honeycomb at the Glenmorrow Stones shrine** | Thea, PAN-E19; Glenmorrow Stones shrine |
| **Hearthling → Plumeflare** | **Offer Honeycomb at the Featherstep Market shrine** | Thea, PAN-E19; Featherstep Market shrine |
| **Hearthling → Vigilflame** | **Level up at the Starwell at midnight** | Thea, PAN-E19; the Starwell Ledge (opens after `PAN_M04_DONE`) |
| **Hearthling → Concordflame** | **Max Bond, then level up at the Shrine of First Offerings in Concordia** | Thea, PAN-E19; Shrine of First Offerings; Bond check PRO-E03 (`01`); Date Cakes, PAN-S20 |
| Lyrtle → Wingtoe | Level 14 | Normal leveling; hint from Courier Phaedra, PAN-S13 |
| **Wingtoe → Caducell** | **Use a Winged Sandal** | Winged Sandal, Messenger Relay, PAN-S13 |
| **Caducell → Heraldon** | **Level 41 on any Span of the Sky Bridge** | Any Span or the Keystone; Bridgewarden Hector, PAN-E20 |
| Foamfoal → Surgallop | Level 24 | Normal leveling; hint from Fisher Nerissa, PAN-S14 |
| **Surgallop → Hippotrid** | **Use a Trident Shell** | Trident Shell, PAN-S14 |
| **Hippotrid → Quakemane** | **Level 58 while it rains** | Rain: Floodwatcher Nakht (PAN-S19) or Rain-Keeper Atl (PAN-S34); natural rain |
| Tripup → Gatehound | Level 15 | Normal leveling; hint from Lampkeeper Ismene (17.10) |
| **Gatehound → Kerberax** | **Level 34 inside the Lethe Cistern** | The Lethe Cistern, open after PAN-M07 (17.2); Lampkeeper Ismene |
| Dormkin → Blossmouse | Level 15 | Normal leveling; Gardener Anthea, PAN-E08 |
| **Blossmouse → Springreign** | **Level 32 in the daytime at the Olive Terraces** | Olive Terraces by day; Anthea, PAN-E08 |
| **Springreign → Evergrain** | **Max Bond + Level 51** | Bond check PRO-E03 (`01`); Harper's Woolen Cap and Date Cakes help (PAN-E16, PAN-S20) |
| **Blossmouse → Pomgloom** | **Use a Pomegranate Seed, then level up inside the Lethe Cistern (it chooses the underworld)** | Pomegranate Seed from Anthea, PAN-E08; Lethe Cistern (after `PAN_M06_DONE`) |
| **Pomgloom → Underqueen** | **Level up (see note)** | **Proposed Lv 52** (roster says "Level up"); PAN-E08 |
| Lyraven → Sunquill | Level 19 | Normal leveling; Oracle Delphine, PAN-E09 |
| **Sunquill → Augurine** | **Level 36 in the daytime** | Daytime; Delphine, PAN-E09 |
| **Sunquill → Gossicrow** | **Level 36 at night after losing a battle (it brings bad news and its feathers darken)** | Night, after a lost battle (Delphine's optional night battle), PAN-E09 |
| **Gossicrow → Blackaugur** | **Level up (see note)** | **Proposed Lv 48** (roster says "Level up"); PAN-E09 |
| Forgewt → Bellowmander | Level 18 | Normal leveling; Kostas and Ingrid, PAN-E10 |
| **Bellowmander → Olympyre** | **Level 36 on the Keystone Arch** | Keystone Arch; Kostas, PAN-E10 |
| **Bellowmander → Castforge** | **Lose a battle on the Keystone Arch, then level up at the Rune Forge (it is cast down and builds anew)** | Ingrid's optional Keystone battle, then the Rune Forge, PAN-E10 |
| **Castforge → Volcanvil** | **Level up (see note)** | **Proposed Lv 48** (roster says "Level up"); PAN-E10 |
| Gorgling → Snakelock | Level 20 | Normal leveling; Shield-keeper Medon, PAN-E11 |
| **Snakelock → Aegisaur** | **Use a Mirror Shield** | Mirror Shield, PAN-E11 |
| **Aegisaur → Wardgorga** | **Level 52 at the Oracle's Spring** | Oracle's Spring, Delphos Rise; Medon, PAN-E11 |
| **Snakelock → Petrisk** | **Level 41 at night inside the Lethe Cistern (the curse takes hold)** | Lethe Cistern at night; Medon, PAN-E11 |
| **Petrisk → Stonestare** | **Level up (see note)** | **Proposed Lv 50** (roster says "Level up"); PAN-E11 |
| **Cloudcolt → Springwing** | **Level 26 at the Oracle's Spring** | Oracle's Spring; hint from Augur Cassia (17.10) and Delphine (17.16 tips) |
| **Springwing → Starsteed** | **Max Bond, then level up at night** | Bond check PRO-E03 (`01`); any night |
| Nemeling → Laborlion | Level 14 | Normal leveling; Leonidas, PAN-S12 |
| **Laborlion → Twelvemane** | **Win 12 battles in a row (its twelve labors)** | Labor Cord, PAN-S12; Ten Lions Gauntlet also counts, PAN-E14 |
| **Twelvemane → Apotheon** | **Use an Ambrosia Cup on the Keystone Arch** | Ambrosia Cup from Leonidas, PAN-E12 |
| **Twelvemane → Earthmane** | **Level 48 at max Bond without ever using an Ambrosia Cup (it chooses to stay mortal with you)** | Never use the Ambrosia Cup; Bond check PRO-E03 (`01`); Leonidas, PAN-E12 |
| Doormarm | Single stage (no evolution) | Twofold Arch shrine, PAN-S38 |
| Fibfin → Shiftsalm | Level 14 | Normal leveling; Rune-carver Ulf, PAN-E13 |
| **Shiftsalm → Giftrick** | **Max Bond + Level 30** | Bond check PRO-E03 (`01`); Ulf, PAN-E13 (returning the comb gives +1 heart) |
| **Shiftsalm → Chaosalm** | **Level 30 at night after using 30 status moves (its chaotic side wins)** | Mischief Notches, PAN-E13 (letting the prank go adds 5) |
| **Chaosalm → Ruinfin** | **Level up (see note)** | **Proposed Lv 50** (roster says "Level up"); PAN-E13 |
| Ambkit → Amberlynx | Level 14 | Normal leveling; Cat-keeper Ylva, PAN-S15 |
| **Amberlynx → Folkvara** | **Level 38 while holding an Amber Necklace** | Amber Necklace, PAN-S15 |
| Gjallamb → Watchram | Level 19 | Normal leveling; Hector, PAN-E20 |
| **Watchram → Prismhorn** | **Level 37 on the Span of Runes** | Span of Runes; Hector, PAN-E20 |
| **Prismhorn → Dawnwarden** | **Win 30 battles on the Sky Bridge** | Span Tally from Hector, PAN-E20 |
| Ringeel → Tidecoil | Level 16 | Normal leveling; hint from Sea-skald Brynja (17.10) |
| **Tidecoil → Brinewyrm** | **Level 32 while it rains** | Rain: Nakht (PAN-S19), Atl (PAN-S34), or natural rain |
| **Brinewyrm → Abyssring** | **Level 47 at night** | Any night |
| Abyssring → Oceanouros | Level 59 | Normal leveling |
| **Eightrot → Runestrider** | **Walk 10,000 steps with it leading** | Steps; Hector, PAN-E20 |
| **Runestrider → Yggstride** | **Level 52 on the Span of Runes** | Span of Runes; Hector, PAN-E20 |
| Kittari → Sistrapaw | Level 14 | Normal leveling; Temple-cat Keeper Nofret, PAN-E14 |
| **Sistrapaw → Gildpurr** | **Max Bond, then level up in Sunreed** | Bond check PRO-E03 (`01`); Nofret, PAN-E14 |
| **Sistrapaw → Ragemane** | **Level 28 at noon after winning 10 battles in a row (its fierce face awakens)** | Ten Lions Gauntlet at noon, Nofret, PAN-E14; Labor Cord, PAN-S12 |
| **Ragemane → Sunfury** | **Level up (see note)** | **Proposed Lv 48** (roster says "Level up"); PAN-E14 |
| Inkibis → Scribis | Level 22 | Normal leveling; Scribe Meri, PAN-S17 |
| **Scribis → Moonscribe** | **Use a Reed Pen in the Hall of Scales** | Reed Pen, PAN-S17 (Meri sells more) |
| Wedjling → Eyehawk | Level 13 | Normal leveling; Falconer Hori, PAN-S18 |
| **Eyehawk → Wedjafal** | **Use an Eye Amulet at dawn** | Eye Amulet, PAN-S18 (Hori sells more); Dawn Bell, PAN-S08 |
| Reedsnap → Riverjaw | Level 22 | Normal leveling; Floodwatcher Nakht, PAN-S19 |
| **Riverjaw → Floodlord** | **Level 47 on the Sunreed riverbank while it rains** | Nakht's Rain Gong, PAN-S19 |
| **Snugpo → Guardpota** | **Max Bond** | Auntie Tiaa, PAN-S20; Date Cakes; Bond check PRO-E03 (`01`) |
| Tuskbloom → Pathtusk | Level 15 | Normal leveling; Acharya Devika, PAN-S21 |
| **Pathtusk → Vighnaward** | **Offer Honeycomb at the Hall of Many Voices, then level up** | Voices Shrine opened in PAN-S21 (Pathtusk leading) |
| Pawanlet → Skyleaper | Level 19 | Normal leveling; Pilgrim Kamala, PAN-S22 |
| **Skyleaper → Mountbearer** | **Max Bond + Level 42** | Kamala, PAN-S22 (gift starts at 3 hearts); Bond check PRO-E03 (`01`) |
| Vahakit → Sunpinion | Level 19 | Normal leveling; Kite-runner Priya (17.10) |
| **Sunpinion → Skymount** | **Level 48 at the Wind Temple** | The Wind Temple, Featherstep; hint from Priestess Itzel (17.16 tips) |
| Pebblape → Staffape | Level 21 | Normal leveling; Pilgrim Wen, PAN-E15 |
| **Staffape → Cloudsage** | **Level 42 while holding a Golden Headband** | Golden Headband, PAN-E15 |
| **Staffape → Havocape** | **Level 42 after eating an Elixir Peach from the Peach Orchard without asking (it makes havoc in heaven)** | The Peach Orchard scene, PAN-E15 ("Go on, then") |
| **Havocape → Uproarcus** | **Level up (see note)** | **Proposed Lv 50** (roster says "Level up"); PAN-E15 |
| Lotalotl → Wheelotl | Level 21 | Normal leveling; Lantern-Maker Wei, PAN-S36 |
| **Wheelotl → Pyrolotus** | **Level 44 at the Jade Moon Terraces lotus pond** | Lotus Moon Pond (17.2); Wei, PAN-S36 |
| Gatecarp → Leapkoi | Level 23 | Normal leveling; Falls-keeper Lian, PAN-S35 |
| **Leapkoi → Gatefin** | **Level 36 at a waterfall on the Span of Lanterns** | Dragon Gate Falls (17.2); Lian, PAN-S35 |
| **Gatefin → Rainwyrm** | **Level 48 while it rains** | Rain: Nakht (PAN-S19), Atl (PAN-S34), or natural rain |
| **Rainwyrm → Seathrone** | **Use a Dragon Pearl** | Dragon Pearl, PAN-S35 |
| **Pebbleshell → Pillartort** | **Level 42 after you give it all five kinds of Offering** | Give from the Offering Pouch; Offering Ledger, PAN-S25; hint from Granny Chen (17.16 tips) |
| Ricekit → Ricegard | Level 19 | Normal leveling; Mr. Inoue, PAN-S25 |
| **Ricegard → Harvestvix** | **Level 42 after making 9 Offerings with it in your party** | Offering Ledger, PAN-S25; any shrine counts |
| **Breamlet → Luckbream** | **Catch 30 Echoes with it in your party** | Lucky Tally Float, Uncle Tsune, PAN-S26 |
| Imbolamb → Wellewe | Level 18 | Normal leveling; Healing Inn keeper Brigid (17.16 tips) |
| **Wellewe → Brightfleece** | **Level 39 at dawn in Glenmorrow** | Glenmorrow at dawn; Dawn Bell, PAN-S08; Brigid (17.16 tips) |
| Fatecaw → Fordcrow | Level 22 | Normal leveling; Ford-watcher Siobhan (17.10) |
| **Fordcrow → Trimorrow** | **Level 46 at night at the Standing Stones** | Standing Stones at night; Oak-Keeper Rowan (17.16 tips) |
| Hushcyg → Songswan | Level 20 | Normal leveling; Harper Aoife, PAN-E16 |
| **Songswan → Mistswan** | **Level 39 in a blizzard** | Sigrun's blizzard, PAN-E04; Aoife, PAN-E16 |
| **Songswan → Lirsong** | **Level 39 after hearing the Harper's Dawn Song at the Harper's Cottage (the curse breaks)** | Aoife plays it after PAN-S08, PAN-E16 |
| Cauldcub → Cauldrursa | Level 19 | Normal leveling; Cook Dermot, PAN-S33 |
| **Cauldrursa → Goodbruin** | **Use a Bottomless Ladle** | Bottomless Ladle, PAN-S33 |
| **Obsicub → Smokejag** | **Level 22 at night** | Any night; Night-runner Yaotl (17.16 tips) |
| **Smokejag → Obsidjag** | **Level 48 at the Sun Pyramid at midnight** | Sun Pyramid, Featherstep, 00:00-00:59; Yaotl (17.16 tips) |
| **Vesperpup → Starguide** | **Level 31 at dusk** | Dusk (17:00-19:59); Yaotl (17.16 tips) |
| Gogglet → Stormtoad | Level 16 | Normal leveling; Rain-Keeper Atl, PAN-S34 |
| **Stormtoad → Jadedeluge** | **Level 35 during a thunderstorm in Featherstep** | Atl's storm jar (Bright Feather), PAN-S34 |
| Twindillo → Courtroll | Level 15 | Normal leveling; Coach Yaretzi, PAN-E17 |
| **Courtroll → Sunarmadil** | **Level 34 at the Ballcourt in the daytime** | The Ballcourt by day; Yaretzi, PAN-E17 |
| **Courtroll → Moonarmadil** | **Level 34 at the Ballcourt at night** | The Ballcourt at night; Yaretzi, PAN-E17 |
| Cowricalf → Tidemana | Level 19 | Normal leveling; Mother Yetunde, PAN-S24 |
| **Tidemana → Deepmatron** | **Max Bond, then level up on the River of Stars** | Surf the River of Stars (Scarab Seal); Yetunde, PAN-S24 |
| Machetail → Trailhound | Level 19 | Normal leveling; Smith Kunle, PAN-S23 |
| **Trailhound → Pathforger** | **Walk 12,000 steps with it leading** | Steps; Kunle, PAN-S23 |
| **Mellotter → Brassotter** | **Offer Honeycomb at the Sunreed Riverbank shrine** | Mellotter leading; Yetunde, PAN-S24 |
| **Brassotter → Goldstream** | **Max Bond** | Bond check PRO-E03 (`01`); Date Cakes, PAN-S20 |
| Hookpip → Sunsnarer | Level 14 | Normal leveling; Navigator Kaimana, PAN-S27 |
| **Sunsnarer → Islandhook** | **Level 38 at dawn** | Dawn (05:00-06:59); Dawn Bell, PAN-S08; Kaimana, PAN-S27 |
| Nenember → Magmagoose | Level 17 | Normal leveling; Auntie Leilani, PAN-S28 |
| **Magmagoose → Calderose** | **Use a Lava Pearl** | Lava Pearl, PAN-S28 |
| Starcub → Lapislion | Level 21 | Normal leveling; Star-reader Ennu, PAN-E18 |
| **Lapislion → Queenstar** | **Level 46 in the daytime** | Daytime; Belit, PAN-E18 |
| **Lapislion → Underlion** | **Level 46 after descending into the Starwell (it leaves its seven jewels at seven gates)** | The Seven Gates, PAN-E18 (needs `PAN_SHARD`, PAN-S37) |
| **Underlion → Netherqueen** | **Level up (see note)** | **Proposed Lv 52** (roster says "Level up"); PAN-E18 |
| Primordrake | Single stage (no evolution) | The Saltdeep, PAN-M14 |
| Cuneibull | Single stage (no evolution) | The Lapis Ziggurat, PAN-S37 |
| Cluckhut → Mortarhen | Level 17 | Normal leveling; Woodcarver Bogdan, PAN-S30 |
| **Mortarhen → Witchroost** | **Level 38 at midnight at the Standing Stones** | Standing Stones, Glenmorrow, 00:00-00:59; Bogdan, PAN-S30 |
| Glowpheas → Plumeblaze | Level 22 | Normal leveling; Babushka Zoya, PAN-S29 |
| **Plumeblaze → Zharplume** | **Offer a Bright Feather at night** | Any shrine at night (Plumeblaze leading); Zoya (17.16 tips) |
| Woolsprout → Terrapaca | Level 22 | Normal leveling; Mama Rosa, PAN-S31 |
| **Terrapaca → Earthfleece** | **Offer Gold Leaf at the Keystone Arch shrine, then level up** | Keystone Arch shrine (Terrapaca leading); Rosa, PAN-S31 |
| Webtale → Riddlespin | Level 15 | Normal leveling; Auntie Efua, PAN-S32 |
| **Riddlespin → Skeinsage** | **Level 37 after hearing every tale on the Storyteller's Steps** | Tale Tally, PAN-S32 |

#### Other Ascension tips (NPC hints for the new families)
| Echo | Hint given by | Line |
|---|---|---|
| Cloudcolt → Springwing (Lv 22 at the Oracle's Spring) | Oracle Delphine | "The cloud foals drink from my spring. When they're big enough, they strike the water and grow wings. Level 22." |
| Sunpinion → Skymount (Lv 50 at the Wind Temple) | Priestess Itzel | "The great eagles of the Lotus Steps come to my temple to ride the strongest wind. Level 50, and they carry the sky." |
| Pebbleshell → Pillartort (all five Offerings + Lv 40) | Granny Chen | "That turtle wants to taste everything. Olive, honey, feather, gold, osmanthus. Give it all five. Then let it grow old. Level 40. Hah!" |
| Imbolamb → Wellewe → Brightfleece (Lv 16; Lv 36 at dawn in Glenmorrow) | Healing Inn keeper Brigid, Glenmorrow | "My namesake kept a fire and a holy well. The ember-lambs love both. Bring one to Glenmorrow at dawn when it's 36." |
| Fordcrow → Trimorrow (Lv 40 at night at the Standing Stones) | Oak-Keeper Rowan | "The river crows gather at the Stones by night. At 40, one shadow becomes three. Don't stay out too late. I do. Don't." |
| Obsicub → Smokejag → Obsidjag; Vesperpup → Starguide | Night-runner Yaotl | "*(whispering)* Jaguar cubs grow at night. At 42, take one to the top of the Sun Pyramid at midnight. And the star-dogs grow at dusk, at 34." |
| Plumeblaze → Zharplume (a Bright Feather at night) | Babushka Zoya | "A firebird grown big wants a feather back. Give it one, at any shrine, after dark. Fair is fair." |
| Tidecoil → Brinewyrm → Abyssring → Oceanouros | Sea-skald Brynja | "The sea serpent grows in the rain at 38, in the dark at 52, and at 64... it circles the whole sea! That's my saga. Short version: BIG." |
| Gatehound → Kerberax (Lv 40 in the Lethe Cistern) | Lampkeeper Ismene | "The three-headed pups guard my Cistern now. At 40, down here, they become the gate itself." |
| Watchram, Runestrider, Caducell | Bridgewarden Hector | See PAN-E20 |
| Vahakit → Sunpinion (Lv 20) | Kite-runner Priya | "My eaglet got big at 20. It knocked over my kite stand. I was very proud." |

### 17.17 Flags added by the expansion

| Flag | Set by |
|---|---|
| `PAN_WARDROBE`, `PAN_SKIFF` | PAN-S10, PAN-S11 |
| `PAN_LAUREL_VICTOR`, `PAN_RELAY_DONE`, `PAN_TRIDENT_DONE` | PAN-S12, S13, S14 |
| `PAN_AMBER_DONE`, `PAN_FALCON_CLOAK` | PAN-S15, S16 |
| `PAN_REED_PEN`, `PAN_MENDED_EYE`, `PAN_RAIN_SUNREED`, `PAN_NURSERY_DONE` | PAN-S17, S18, S19, S20 |
| `PAN_VOICES_SHRINE`, `PAN_HERBS_DONE`, `PAN_IRONPATH_DONE`, `PAN_SWEETWATER_DONE` | PAN-S21, S22, S23, S24 |
| `PAN_FOX_KEY`, `PAN_LUCKY_30`, `PAN_WAYFINDER`, `PAN_LAVA_PEARL` | PAN-S25, S26, S27, S28 |
| `PAN_FIREBIRD_SHARED` / `PAN_FIREBIRD_GRABBED`, `PAN_HUT_FOUND`, `PAN_PONCHO`, `PAN_NINE_TALES` | PAN-S29, S30, S31, S32 |
| `PAN_LADLE`, `PAN_RAIN_FEATHERSTEP`, `PAN_DRAGON_PEARL`, `PAN_LANTERN_NIGHT`, `PAN_ZIGGURAT_GATES`, `PAN_TWOFOLD` | PAN-S33 to S38 |
| `PAN_POMEGRANATE_TOLD`, `PAN_RAVEN_TOLD`, `PAN_FORGE_TOLD`, `PAN_MIRROR_SHIELD`, `PAN_AMBROSIA_OFFERED`, `PAN_MISCHIEF_TOLD`, `PAN_SUNCAT_TOLD` | PAN-E08 to E14 |
| `PAN_PEACH_ASKED` / `PAN_PEACH_SNATCHED`, `PAN_LIR_TOLD`, `PAN_TWINS_CUP`, `PAN_SEVEN_GATES`, `PAN_HEARTHS`, `PAN_SPAN_TALLY` | PAN-E15 to E20 |
| `PAN_ARC_1` to `PAN_ARC_4`, `PAN_ARC_DONE`, `PAN_VELL_REDEEMED` | PAN-M10 to M14 |
| **Per-Echo marks** (stored on one Echo, not the save): `PAN_PEACH_SNATCHED` (Havocape), `PAN_DAWN_SONG_HEARD` (Lirsong), `PAN_STARWELL_DESCENT` (Underlion), "lost a battle" memory (Gossicrow, Castforge), "Ambrosia Cup used" (Apotheon / Earthmane) | PAN-E15, E16, E18, E09, E10, E12 |

### 17.18 New rules the engine (and other Realms) must support

1. **The Wardrobe.** Six gear slots (Head, Top, Bottom, Shoes, Accessory, Back), one item each. Power-ups apply only while worn; "in Pantheos" ones only in this Realm; the same power-up never stacks (the stronger counts). Gear shows on the overworld sprite, battle intro and Trainer Card. Other Realms can add their own gear with the same slots.
2. **Offering evolutions.** The evolving Echo must lead the party when the Offering is made at the named shrine. The Offering is used up and no shrine Echo appears that time. "Offer, then level up" (Pathtusk, Terrapaca) means the next level-up after that Offering.
3. **Give.** Offerings can be given straight to an Echo from the Pouch (Pebbleshell's five kinds). The Pouch tracks kinds given and Offerings made with each Echo in the party.
4. **Counters stored per Echo:** status moves used, win streak, battles won on the Sky Bridge, Echoes caught with it in the party, tales heard with it in the party, Offerings made with it in the party, steps leading. They count from the moment the Echo is caught, even before the matching key item is given.
5. **Remembered events per Echo:** "lost a battle" (kept until its next level-up), "ate a peach without asking," "heard the Dawn Song," "descended the Starwell," "had an Ambrosia Cup used."
6. **Branch conflicts.** If an Echo meets both of its branch conditions at once, the game asks the player which way it goes.
7. **"Level up" branch stages.** The eight branch stages listed in 17.16 need real levels in the roster (proposed: Underqueen 52, Blackaugur 48, Volcanvil 48, Stonestare 50, Ruinfin 50, Sunfury 48, Uproarcus 50, Netherqueen 52).
8. **Rain includes thunderstorms** for every "while it rains" requirement in all Realms.
9. **Weather services.** Nakht (rain), Atl (rain or thunderstorm) and Sigrun (blizzard or thunderstorm) each change one area's weather until 18:00, once per in-game day.
10. **Cloud Skiff** fast travel between Pilgrim Pier and the isles, with isles unlocking by flag and Pantheos Seal count (17.2). The Wayfinder's Star Compass lets it sail pier-to-pier.
11. **Places that stay open.** The Lethe Cistern stays open after PAN-M07 (lamps lit, no map-blanking). The Starwell Ledge opens after `PAN_M04_DONE`; the Seven Gates stair opens after `PAN_SHARD`.
12. **Special battle commands.** "Call a Voice" (PAN-M14) and Churning are one-off rules for the Primordrake battle. One-off encounters (Cuneibull, Primordrake) return the next day if they faint.
13. **Item named like gear.** The *Winged Sandal* (evolution item) and the *Messenger's Wingsandals* (gear) are different items with different icons.
14. **Respect checks for art.** No Wardrobe item copies a real religious garment. Keepers on the Lotus Steps, Sweetwater Bend, Thousand-Gate Hill, Hookstone Atoll and the Condor Terraces wear everyday or work clothes, drawn with care.

### New evolution stages (every family evolves at least twice)

| Family | New stage(s) | How it evolves | Where/how the player learns it |
|---|---|---|---|
| Hearthling (Laurelflame) | Agorapyre | Laurelflame Lv 36 | Shrine Keeper Thea; the Hearth Map now shows each form's final stage |
| Hearthling (Lotusflare) | Lapislume | Level up on the Sunreed Riverbank while it rains | Thea; Nakht can call the rain |
| Hearthling (Runeblaze) | Skaldpyre | Level up during a blizzard | Thea; Weatherwife Sigrun can bring a blizzard |
| Hearthling (Lanternwisp) | Moonlantern | Lv 30 under a full moon | Thea; Wei, Jade Moon Terraces: "Lanterns love the full moon. At 30 they glow like one." |
| Hearthling (Oakember) | Knotblaze | Walk 3,000 steps with it leading | Thea; Oak-Keeper Rowan: "Let it walk ahead of you a long while. Roots grow slowly." |
| Hearthling (Plumeflare) | Plumecrown | Level up while it knows a Gale-type move | Thea; Priestess Itzel at the Wind Temple |
| Hearthling (Vigilflame) | Nightvigil | Vigilflame Lv 42 | Thea; the Hearth Map |
| Hearthling (Concordflame) | Unityhearth | Level up after PAN-M14 "Many Voices, One Sky" | Thea, after the expansion arc ends |
| Doormarm | Lintelmarm → Archmarm → Yearturner → Aeonarch | Lv 16; level up at the Twofold Arch at dawn (05:00-06:59); level up on the first day of a new in-game month; Lv 56 | Skiff-Captain Junia, Pilgrim Pier: "Onward! A door grows at dawn, a year turns on the first of the month. Backward! ...No, onward." |
| Snugpo | Cradlequeen | Guardpota Lv 44 while it rains | Auntie Tiaa (PAN-S20) |
| Pebbleshell | Skymender | Pillartort Lv 54 | Granny Chen; Pilgrim Wen |
| Breamlet | Bountybream → Fortunafin | Luckbream Lv 36; Bountybream levels up holding Gold Leaf at Ebb Cove at sunrise (05:00-06:59) | Uncle Tsune; Net-mender Kaito, Ebb Cove |
| Vesperpup | Duskherald | Starguide Lv 50 during a new moon | Night-runner Yaotl; Star-reader Ennu (Star-reader's Chart) |
| Primordrake | Brinemother → Firstdeep | Level up in the Saltdeep during a thunderstorm; then Max Bond and level up | Sea-skald Brynja: "The salt-dragon wakes fully in a storm. After that, only friendship can make her the first sea again." |
| Cuneibull | Palacegard → Gatecolossus | Win 30 battles on the Sky Bridge with it in your party (Span Tally); Lv 58 at the Lapis Ziggurat | Bridgewarden Hector; Tablet-Keeper Belit, Lapis Ziggurat |


---


*Built in the game 2026-11-30 (`game/js/pantheos.js` to `pantheos4.js`): the Pilgrim's Stair, Concordia, the six Spans, Delphos Rise and the Oracle's Spring, Sunreed and the Great Pyramid, Jade Moon Terraces, Skaldhall, Glenmorrow, Featherstep, the Keystone Arch and the Lethe Cistern; all four Seals with their required tasks and gauntlets; PAN-M01 to PAN-M09 with Sage, Oblivia and Lexa; Offerings and riddle shrines; Kallias's legend and both Sovereign Trials. Changes for the game: levels follow the Realm ladder after Toonvale (Seal aces 68, 71, 74 and 76; Oblivia's ace 78; Solarchon and Nyxarion are Lv 78 and join at 80); the Sovereign Trials use a 12-turn limit instead of a clock; the Paragon Egg quest (PAN-P) was added later, in `game/js/eggs2.js`; the Expansion districts in Section 17 are not built.*

## Realm layout: arrival route, busy towns and Seals that take real work (owner rule, 2026-11-29)

*Same pattern as Sakuraden (`02_SAKURADEN.md` Section 14, built and playable there): the Rift Gate leaves the player OUTSIDE the first town, on a route with wild Echoes and Challenger Echoweavers; every town is full of buildings to enter, NPCs with Echoes to battle, errands and side quests; and every Seal needs required tasks plus a gauntlet of the Master's people before the Master. This section is the design for when Pantheos is built. Challenger teams use this Realm's wild Echoes for the current tier, about 2 levels above the wild ones. Gauntlet teams are about 3 to 4 levels below the Master's ace, and the Master's ace is about 4 levels above the gauntlet.*

### Arrival route: the Pilgrim's Stair
**The Threshold** (Rift landing) now sits on a cloud below Concordia. The **Pilgrim's Stair** climbs from it in long switchbacks of white stone, laurel bushes and cloud "tall grass" up to Concordia's gate.
- **Wild Echoes:** Hootlet, Mochibun (rare), Fawnling, Hearthling (dusk, at the stair shrine), Duatpup (dusk and night).
- **Gatekeeper Ianus** (two faces, both polite) rests your Echoes at the Threshold shrine.
- **Challengers:** PILGRIM THEO ("Our eyes met under the sky! The gods want a good show!"), OLIVE-PICKER DAPHNE, YOUNG SKALD ARNE, LANTERN-SELLER WEN.

### Concordia (buildings to enter)
The Hall of Many Voices (High Archon Selene), the Shrine of First Offerings, the Healing Inn, the Ink Shop, the Storyteller's Steps amphitheater, the Pilgrims' Hostel, the Bakery of Many Breads, the Scribes' Library, the Lamp-Lighters' tower, Pilgrim Pier (after `PAN_MET_SELENE`).
**NPCs with Echoes:** one visiting Echoweaver from each district (Greek, Egyptian, Norse, Chinese, Celtic, Mesoamerican), each with their district's Echoes.
**Errands:** light the 6 district lamps; carry offerings to the Shrine for 3 pilgrims; find 3 lost scrolls for the Scribes' Library; the Bakery's six-breads delivery.

### The four Seals
- **Laurel Seal (Oracle Delphine, Oracle's Spring).** Required: `PAN_MET_SELENE`; beat the 4 Pilgrim's Stair Challengers and the Span of Laurels trainers; Potters' Row errand (mend 3 broken amphorae). Gauntlet of the Spring's acolytes: **ACOLYTE IRENE**, **ACOLYTE NIKO**, **SIBYL APHRA**. Then Delphine.
- **Scarab Seal (Pharaoh Sefu, Hall of Scales).** Required: the Great Pyramid's three lit chambers; the River of Stars ferry errand; beat the Span of Reeds trainers. Gauntlet: **SCRIBE KHAY**, **TOMB GUARD NEB**, **VIZIER TIYE**. Then Sefu.
- **Rune Seal (Skald Bjorn, the Longhall).** Required: carve 3 missing verses onto the Saga Wall (one from each Skaldhall elder's story battle); the Rune Forge errand; beat the Span of Runes trainers in the snow. Gauntlet down the Longhall benches: **SHIELD-MAIDEN ASTRID**, **RUNESMITH OLAF**, **SAGA-KEEPER SIGRUN**. Then Bjorn.
- **Plume Seal (Priestess Itzel, the Wind Temple).** Required: win a Ballcourt match; return 5 lost feathers to the Feather Market; beat the Span of Plumes trainers. Gauntlet up the temple steps: **BALLPLAYER TOCHTLI**, **FEATHER-WEAVER XOCHI**, **WIND-KEEPER EHECATL**. Then Itzel.

## Depths, long side quests and Myths (added 2026-11-30)

The full write-up is in [11_DEPTHS_AND_MYTHS.md](11_DEPTHS_AND_MYTHS.md), Section 5 (this Realm) and Section 9 (the Myths). In short:

- **Places below (multi-floor):** The Seven Gates, The Saltdeep, Ironpath Forest.
- **Long side quests:** PAN-D1 "Seven Gates Down", PAN-D2 "Many Voices, One Sky", PAN-D3 "The Path Through the Ironwood". They grow out of the side quests above and are built in the game in `game/js/depths_pan.js`.
- **Myths:** Quetzlet (Paragon, "The Feathered Road"); Solarchon (Sovereign, "The Noon That Wouldn't End"); Nyxarion (Sovereign, "The Starwell"). Each is five chapters told at story-stones across this Realm, opening as the Seals are earned.
- Some places moved to fit the game's maps. Section 5 of chapter 11 lists each change.

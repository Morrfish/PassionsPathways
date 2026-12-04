# TALEBORN — 01: Prologue Village, the Interludes and the Finale

Realm code: **PRO** (Prologue and hub). Follows `00_STORY_BIBLE.md`.
**First draft. Every name, line and level here is meant to be changed.**

| Section | What's in it | IDs |
|---|---|---|
| 1 | Prologue Village overview and map | n/a |
| 2 | Village NPCs and their lines | PRO-N |
| 3 | Act 1: the Prologue (the Professor's classic three, the attack, Grandpa's story) | PRO-M01 to PRO-M05 |
| 4 | The three Interludes and The Cutting Room | PRO-M06 to PRO-M10 |
| 5 | Act 3: the final rival battle and the Grand Anthology | PRO-M11 to PRO-M19 |
| 6 | Credits and the post-credits scene | PRO-M20, PRO-M21 |
| 7 | Hub services for evolution | PRO-E01 to PRO-E04 |
| 8 | Hub side quests | PRO-S01 to PRO-S03 |
| 9 | Pageturner contacts | PRO-N (calls) |
| 10 | Evolution checklist | n/a |

---

## 1. Prologue Village

### Overview
Prologue Village is a small, cozy town at the center of the six Realms. It sits on a round island of green hills with blank white Margin all around it, like the island is the first word on an empty page. Everyone knows everyone. The church-style bell in the Clocktower rings on the hour. The air smells like bread, because Grandpa Wren's ovens never really go cold.

The **Rift Gate** stands at the north edge of town: a tall stone arch carved with Quillion's feathers. Old carvings show **seven** tail feathers. Nobody knows why.

On stormy nights, a faint red light sometimes flickers in the clouds above the village. Grown-ups say it's lightning. Kids know better (they think).

### Map

```
                 [ THE MARGIN (blank white) ]
                          |
                  ( RIFT GATE ) -- Barter Bea's cart (trades)
                          |
     [Library-Lab] -- Quill Square -- [Clocktower + Noticeboard]
          |          /    |    \               |
   [Bindery]  [Ink Shop] [Fountain] [Healing Inn]
          \               |               /
           -- Bakery Lane -- [RISE & SHINE BAKERY] (home)
                          |
              [Sage's house] -- [Orchard Path] -- [Mill Pond]
                          |
                   [Story Stones] (kids' play circle)
```

| Place | What's there |
|---|---|
| **Rise & Shine Bakery** | Grandpa Wren's bakery. The player's room is upstairs. Grandpa tells the Everbook story and gives the starter here after the attack (PRO-M04), his picture book on the shelf replays it, and his Bond check happens at the counter (PRO-E03) |
| **Library-Lab** | Professor Inkwell's round library with a glass dome. The stand where the Everbook lay (empty after the tearing), the bookshelf named Gertrude |
| **Ink Shop** | Sells Plain Ink and, later, Fine and Gilded Ink. Run by Dot |
| **Healing Inn** | Free healing. Run by Nurse Comfort |
| **The Bindery** | Old Spine's bookbinding workshop. General move tutor (PRO-E01) |
| **Quill Square** | The town square with the Fountain of First Words, a big round fountain filling the middle of the square |
| **Clocktower and Noticeboard** | The village noticeboard: date, moon phase, weather, time hints (PRO-E04) |
| **Rift Gate** | Opens into the Margin. Barter Bea's trade cart is parked beside it (PRO-E02) |
| **Sage's house** | Sage and Lexa's family home. Lexa's old trophies line the hallway |
| **Story Stones** | A circle of standing stones where kids sing the Seventh Realm rhyme |
| **Mill Pond** | A quiet pond with a waterwheel. Fishing and a few tame Echoes |

**Wild Echoes:** none inside the village. Tame Echoes wander around as pets (a Mochibun in the bakery window, a Hootlet on the Library-Lab dome, a Duckat at the Ink Shop counter). They can't be battled.

**Music:** a gentle music-box waltz in the morning; a warm acoustic version after Interlude II; a faint, wrong-sounding note in the theme on stormy nights.

---

## 2. Village NPCs

### PRO-N: "Everyone Knows Everyone"
**Type:** NPC lines
**Where:** Prologue Village   **Trigger:** talk to them   **Needs:** none
**Reward:** none (some give small items, noted)

Lines change with flags. Use the first line block whose condition is true, working from the bottom up (latest flag first).

---

#### GRANDPA WREN (Rise & Shine Bakery)
*Look:* tall, broad and barrel-chested with big floury hands, pale rosy skin, red cheeks, a huge bushy white walrus mustache that hides his mouth; bald on top with fluffy white tufts over the ears; a flour-dusted cream baker's apron over a mustard-yellow cable-knit sweater with rolled sleeves, brown work trousers, sturdy brown boots, a little enamel bread-loaf pin on the apron strap; a wooden rolling pin. Silhouette: the widest person in the village: a round barrel body, the mustache and the apron. Colors: mustard yellow, flour cream, bread-crust brown.
*Habit: bread puns. Calls the player "sprout."*

**Before PRO-M03:**
> **GRANDPA:** Go see the Professor, sprout. She'll know what to do about the Everbook.
> **GRANDPA:** Don't loaf around. Go on, get!

**After PRO-M05, before Interlude I:**
> **GRANDPA:** Back for a bun? Help yourself. The cinnamon ones are still warm.
> **GRANDPA:** Want me to check how {LEAD} feels about you? I've got a nose for it.
> *(Opens the Bond check, PRO-E03.)*

**After INTERLUDE_1_DONE:**
> **GRANDPA:** Sage is sleeping better. That kid's tougher than day-old crust.
> **GRANDPA:** But tough isn't the same as okay. Call 'em now and then, sprout.

**After INTERLUDE_2_DONE (EDMUND_KNOWN):**
> **GRANDPA:** I keep a loaf of rye on the shelf. Edmund's favorite.
> **GRANDPA:** Silly old habit. Forty years and I still bake him one every week.

**After INTERLUDE_3_DONE:**
> **GRANDPA:** All twenty-four Seals? You're nearly there.
> **GRANDPA:** Go show that Anthology what a Wren is made of. Flour and grit!

**After CREDITS_DONE:**
> **GRANDPA:** The Grand Champion. MY sprout. I've told every customer twice.
> **GRANDPA:** That red ship up there... if it's going where I think, I'm coming too.
> **GRANDPA:** When you find him, I want to be there. Promise me.

---

#### PROFESSOR ODESSA INKWELL (Library-Lab)
*Look:* tall and lanky with long arms, deep brown skin, a wide excited smile, ink smudges on her fingers and one on her cheek; a huge cloud of black curls piled into a lopsided bun stabbed through with three pencils and a quill; a long ink-blue scholar's coat to the shins, splattered with ink and covered in yellow sticky notes, a cream turtleneck, mustard-and-cream striped stockings, mismatched shoes (one brown, one green); round gold-rimmed glasses slipping down her nose, a giant feather quill and an armful of leather books. Silhouette: tall and thin with a flaring coat, the big bun on top, books hugged to the chest. Colors: ink blue, sticky-note yellow, cream.
*Habit: scatterbrained, talks to her bookshelves, says "Footnote!"*

**Before PRO-M03:** *(she's waiting in the Lab with four "classic" partners; see PRO-M03)*

**After PRO-M05:**
> **PROFESSOR:** Your Lorebook! How's it filling in? Let me see. Ooh. Ahh.
> **PROFESSOR:** Footnote! A new species is easier to Inscribe the second time.
> **PROFESSOR:** The Rune Ring remembers. Like a song you've sung before.

**Seventh Realm question (any time, from a choice):**
> **{PLAYER} chooses:**
> - "Is there a seventh Realm?" → **PROFESSOR:** "Ha! The rhyme? Oh, that's a campfire tale."
>   **PROFESSOR:** "Six Realms, six tabs. The seventh tab is just... a printing error."
>   **PROFESSOR:** "A very stubborn printing error. That won't open. At all. Moving on!"
> - "Never mind." → **PROFESSOR:** "Never mind! My favorite topic. I've forgotten it already."

**After SHARDS ≥ 1 (Taleshard Echoes):**
> **PROFESSOR:** You've touched a Taleshard! The real one stays with its Realm, of course.
> **PROFESSOR:** But Footnote! The guardians let you carry a Taleshard Echo. A glowing copy.
> **PROFESSOR:** An Echo can hold it. Some Echoes, like the Pebblox line, collect them!

**When `SEALS` reaches 8 (Rift, forced call, then here):**
> **PROFESSOR:** Eight Seals! Footnote: the Rift Gate knows you now. It hums when you walk past.
> **PROFESSOR:** Your Echoes can use **Rift**: hop between any Realm you've visited, straight from the map.
> **PROFESSOR:** No walking through the Margin! Gertrude says it's cheating. Gertrude walks nowhere.
*(Sets `RIFT_UNLOCKED`. Rift is the only travel move not taught by a Chapter Seal. See the bible, Section 3.)*

**After INTERLUDE_2_DONE:**
> **PROFESSOR:** Being a sketch is very drafty. I don't recommend it.
> **PROFESSOR:** I could hear everything, you know. You were very brave. Both of you.

**After CREDITS_DONE:**
> **PROFESSOR:** The seventh tab opened. By itself. I owe the rhyme an apology.
> **PROFESSOR:** Footnote: I am NEVER calling anything a campfire tale again.

---

#### GERTRUDE THE BOOKSHELF (Library-Lab)
*A tall oak bookshelf the Professor talks to. It never talks back. Interacting reads a book title.*

> *(A book on the shelf: "So You've Been Erased: A Recovery Guide.")*
> *(A book on the shelf: "Bread, Butter and Bond" by W. Wren.)*
> *(A book on the shelf: "The Genre Cycle Made Simple." It has a circle drawn on the cover.)*
> *(After PRO-M05, before Interlude II: the shelf is a white sketch. A pencil note says "Get well soon, Gertrude!")*
> *(After Interlude II: the shelf has a new book: "Six Lands Below," a collection of rhymes.)*

---

#### SAGE (around the village, between visits)
*Look:* wiry and small, always leaning forward mid-motion, warm light-brown skin, a few freckles across the nose, a big lopsided grin; messy dark plum-black hair that sticks straight up at the front in one big cowlick; an OVERSIZED royal-purple hoodie with the sleeves shoved up to the elbows and the hood down, ripped-knee faded jeans, scuffed white high-top sneakers with purple laces, a cross-body canvas satchel with the corner of a glowing book peeking out; a ballpoint pen tucked behind one ear. Silhouette: a big baggy hoodie on top of skinny legs, the cowlick, the satchel strap across the chest. Colors: royal purple, faded denim blue, white.
*Habit: cocky, fast-talking, nicknames everyone ("Slowcoach," "Champ"), says "Plot twist!"*

**Before PRO-M02:** *(Sage is waiting in Quill Square on Echoweaver Day morning; see PRO-M02)*

**After INTERLUDE_1_DONE:**
> **SAGE:** I'm fine. Totally fine. {RIVAL_STARTER} is fine too. We're super fine.
> **SAGE:** ...Stop looking at me like that, Slowcoach.

**After INTERLUDE_2_DONE:**
> **SAGE:** Double battles with you are kinda the best. Don't tell anyone I said that.

**After CREDITS_DONE:**
> **SAGE:** Champ. Champ! I get to call you that for REAL now. Unfair. Awesome.

---

#### DOT (Ink Shop clerk)
*Look:* slim and neat, twenties, light skin, a small serious mouth; a glossy black blunt bob with perfectly straight bangs, round like a full stop; a crisp white shirt with round black buttons like dots, a navy shop apron with a small ink-bottle pocket, black slacks, polished black shoes, big round black stud earrings; a receipt pad and a rubber stamp. Silhouette: a neat rectangle topped by a perfectly round bob. Colors: black, white, navy.
*Habit: ends sentences with "Full stop."*

> **DOT:** Welcome to the Ink Shop. Plain Ink, best price in town. Full stop.
> **DOT:** It's the only Ink Shop in town. That's why it's the best price. Full stop.
> **DOT (after SEALS ≥ 4):** Fine Ink just came in. Smooth as a sentence. Full stop.
> **DOT (after SEALS ≥ 10):** Gilded Ink! Shiny. Expensive. Worth it. Full. Stop.
> **DOT (after INTERLUDE_2_DONE):** Everything went blank. Even my receipts.
> **DOT:** I wrote them all out again by hand. Took a week. Full stop.

**DUCKAT (shop pet on the counter):** *Quack.* *(It is guarding a single gold coin very seriously.)*

---

#### NURSE COMFORT (Healing Inn)
*Look:* big, soft and pillowy, sixties, dark brown skin, a gentle wide smile, half-closed kind eyes; a round grey-streaked puff under a small rose-pink cap folded like a paper page; a pastel-pink nurse's smock (no cross symbol), a cream quilted cardigan over it, fluffy slippers; a plump white pillow tucked under one arm and a little cup of warm tea. Silhouette: a big soft cloud shape, the folded-page cap on top. Colors: pastel pink, cream, warm brown.
*Habit: "There, there. The chapter's not over."*

> **NURSE COMFORT:** Rough day? There, there. The chapter's not over.
> **NURSE COMFORT:** Let's tuck your Echoes in. *(A soft chime plays.)*
> **NURSE COMFORT:** All better! Every page smoothed flat.
> **NURSE COMFORT (if the party includes a sketched Echo during Interlude I):** Oh, poor thing...
> **NURSE COMFORT:** I can soothe it, but outlines need Ink. That's the Professor's job.

---

#### OLD SPINE (the Bindery)
*Look:* very old, very thin and ruler-straight, pale papery skin, a long white goatee; bald and shiny; half-moon reading glasses on a chain, a dark green waistcoat with sleeve garters over a white shirt, a stiff brown leather bookbinder's apron with an awl, needles and spools of red thread in its pockets; a small brass glue pot with a brush. Silhouette: a perfectly vertical stick of a man, the longest goatee in the village. Colors: bottle green, leather brown, thread red.
See **PRO-E01** for the full move-tutor script.
> **OLD SPINE:** Stitch it, glue it, press it, done. That's bookbinding. That's life.

---

#### BARTER BEA (trade cart at the Rift Gate)
*Look:* sturdy and broad-shouldered, thirties, deep brown skin, a gap-toothed grin; tucked under a tall wrapped headscarf in teal and orange; a patchwork vest with a dozen bulging pockets full of trinkets, rolled-up sleeves, wide orange trousers, walking boots, a stack of jangly bangles on both wrists; a little brass balance scale held up in one hand. Silhouette: a tall headwrap above a wide pocket-covered vest. Colors: teal, sunset orange, brass gold.
See **PRO-E02** for the trade script.
> **BARTER BEA:** Swapsies! Fair and square, there and back, Bea's the name!

---

#### MRS. BRAMBLE (the village gossip, Quill Square)
*Look:* plump and middle-aged, pale pink skin, a pointed nose, eyebrows raised high; a towering ginger beehive with a sprig of blackberry bramble (leaves and two berries) tucked into it; a rose-pink floral dress, a lavender cardigan, pearl-button earrings, small heeled shoes; pruning shears she forgets she's holding. Silhouette: a tall beehive on a round body, one hand always cupped to her mouth. Colors: rose pink, lavender, ginger orange.
*Habit: "You didn't hear it from me, but..."*

> **MRS. BRAMBLE:** You didn't hear it from me, but Sage practiced their battle face all week.
> **MRS. BRAMBLE:** In the mirror. Out loud. I could hear it from my garden.
> **MRS. BRAMBLE (after PRO-M05):** You didn't hear it from me, but someone stole from the Lab!
> **MRS. BRAMBLE:** Grey hoodies! Black bars! Terrible fashion sense!
> **MRS. BRAMBLE (after INTERLUDE_1_DONE):** You didn't hear it from me, but Lexa came home.
> **MRS. BRAMBLE:** Didn't even stop for a cinnamon bun. Cold as a cellar, that one.
> **MRS. BRAMBLE (after INTERLUDE_2_DONE):** You didn't hear it from me, but your grandpa cried.
> **MRS. BRAMBLE:** Right in Quill Square. Happy-sad crying. The best kind, I think.

---

#### MAYOR TUCK (by the Fountain)
*Look:* short and egg-shaped with tiny legs, pale skin, enormous rosy cheeks, clean-shaven, a double chin; a few combed-over grey strands under the hat; a very tall black top hat that is far too big for him, an ink-blue tailcoat, a wheat-gold mayoral sash (blank, no words), striped trousers, shiny shoes; a rolled-up speech scroll and a pocket watch on a chain. Silhouette: an egg with a tower of a top hat. Colors: ink blue, wheat gold, black.
*Habit: gives tiny speeches to no one.*

> **MAYOR TUCK:** Citizens! ...Citizen. Hello, {PLAYER}. Happy Echoweaver Day!
> **MAYOR TUCK:** Our village is the first page of every story. Remember that.
> **MAYOR TUCK (after INTERLUDE_2_DONE):** I gave a speech to rebuild morale.
> **MAYOR TUCK:** Nobody came. Everyone was busy rebuilding. Which was the point. Hooray!

---

#### POSTIE PELL (mail carrier, walks Bakery Lane)
*Look:* tall and gangly with very long legs, forties, medium-brown skin, bushy sideburns; short and black under the cap; an ink-blue mail carrier's jacket with brass buttons, matching shorts, long blue socks, a peaked cap with a little quill feather in the band; an ENORMOUS overstuffed leather mail satchel bursting with letters, nearly dragging on the ground. Silhouette: a beanpole leaning sideways under a giant satchel. Colors: mail blue, brass, satchel tan.
*Habit: rhymes by accident, then apologizes.*

> **POSTIE PELL:** Letters to deliver, rain or shine! Oh, sorry. It rhymed again.
> **POSTIE PELL (after PRO-M05):** Got a Pageturner? Good. Fewer letters for me!
> **POSTIE PELL (after SHARDS ≥ 3):** Mail from six Realms! My bag weighs more than a cow.

---

#### FISHER JUNO (Mill Pond)
*Look:* lanky young man in his twenties, sun-tanned light skin, freckled shoulders, a lazy smile; shaggy sandy-blond hair poking out under the hat; a floppy olive bucket hat stuck full of bright fishing lures, a yellow rain slicker over denim overalls, green rubber waders; a very long bendy fishing rod. Silhouette: a long thin figure with an even longer rod. Colors: slicker yellow, olive green, denim.
*Habit: tells you about "the one that got away."*

> **FISHER JUNO:** You should've seen the Ripplet that got away. Neck THIS long.
> **FISHER JUNO:** Okay, it was a stick. But it was a very convincing stick.
> **FISHER JUNO (rainy days):** Rain's good for fishing. Fog's even better. Spooky, though.
> **FISHER JUNO:** My cousin in Hollowmere says lake Echoes change in the fog. Hmm!

---

#### THE STORY STONES KIDS: PIP, TANSY AND WICK
*Pip is bossy, Tansy is shy, Wick knows "facts" that are wrong.*
*Look (Pip):* short and sturdy, rosy pale skin, a gap-toothed grin, scraped knees; short bouncy auburn curls under a paper crown she made herself; a teal tea-towel tied on as a cape, a wheat-gold short-sleeved dungaree dress over a white tee, mismatched knee socks, muddy boots; a long stick she uses as a royal pointer. Silhouette: paper crown, cape and hands on hips. Colors: teal, wheat gold, white.
*Look (Tansy):* tiny, pale skin with pink cheeks, big worried eyes; long pale-blond hair that falls over one eye; a huge floppy straw sunhat with a white daisy, a pale-yellow dress, a mint-green cardigan with sleeves too long for her hands, red-strap sandals; a worn plush owl hugged to her chest. Silhouette: a giant sunhat on a very small body. Colors: pale yellow, mint green, straw.
*Look (Wick):* small and skinny, light-brown skin, a big confident smile with a missing front tooth; tall springy black curls; thick square black glasses that are too big, a tan explorer's vest with far too many pockets and pencils, a striped green tee, shorts, knee socks; a cardboard tube 'telescope' and a little notebook of 'facts'. Silhouette: tall curly hair above giant square glasses. Colors: explorer tan, stripe green, black.

**Any time (they hold hands and walk in a circle):**
> **KIDS (singing):** *Six lands below and one above,*
> **KIDS (singing):** *where the stories go that no one loves.*
> **KIDS (singing):** *Don't look up when the red light gleams,*
> **KIDS (singing):** *or you'll end up in the Midnight's dreams!*
> **PIP:** Now everybody fall down! ...TANSY. You have to fall down.
> **TANSY:** ...I don't like the last part.
> **WICK:** Fact: if you sing it backwards, the seventh Realm sends you a postcard.

**Talk to Wick again:**
> **WICK:** Fact: the red light is a giant movie projector. My uncle saw it.
> **WICK:** My uncle also says clouds are made of marshmallow. So. Fifty-fifty.

**Talk to Tansy on a stormy night:**
> **TANSY:** Look. Up there. Red. Don't tell Pip I'm scared.
> *(The camera tilts up. A faint red flicker in the storm clouds. Then nothing.)*

**After CREDITS_DONE:**
> **PIP:** The song was TRUE! Which means I was right! Which means I'm in charge!
> **TANSY:** ...I still don't like the last part. But I'm braver now.
> **WICK:** Fact: I knew all along. *(He did not.)*

---

#### GRANNY TALLOW (rocking chair outside the Healing Inn)
*Look:* tiny and hunched, very old, dark brown wrinkled skin, bright clever eyes; a silver braid so long it reaches her knees; a patchwork quilt shawl in faded rose, cream and blue wrapped around her whole body, thick woolly socks, soft slippers; a small brass lantern with a stubby candle, and knitting needles. Silhouette: a little triangle of quilt with the long braid and the lantern. Colors: faded quilt rose and blue, candle-wax yellow, silver.
*Habit: an old storyteller. Starts every line with "Back in my day..."*

> **GRANNY TALLOW:** Back in my day, we sang that rhyme too. My granny sang it.
> **GRANNY TALLOW:** Back in my day, a storyteller told me: Quillion had SEVEN feathers.
> **GRANNY TALLOW:** Count them on the Rift Gate sometime, dear. Then wonder.

---

#### HAZEL (Sage and Lexa's mother, at Sage's house)
*Look:* short and round, warm light-brown skin, laugh lines, rosy cheeks; a curly dark plum-black bob held back with a big purple hair clip (Sage's hoodie color); a sage-green knitted cardigan over a flowery gardening apron with dirt on the knees, rolled jeans, green rubber garden clogs; a garden trowel and a pair of gloves sticking out of the apron pocket. Silhouette: short and round with a curly bob and a big apron pocket. Colors: sage green, flower-print pink, family purple.
*Habit: worries out loud, then laughs at herself.*

> **HAZEL:** Sage left their socks on the stairs again. Some things never change.
> **HAZEL:** Both my kids, Echoweavers. I'm SO proud. I'm also SO going to worry. Ha!
> **HAZEL (after INTERLUDE_1_DONE):** Lexa means well. She's just... scared for Sage.
> **HAZEL:** She'd never say it. That's the trouble with that girl.
> **HAZEL (after CREDITS_DONE):** Lexa wrote me a letter. A LONG one. With feelings in it!

**Lexa's trophy hallway (examine):**
> *(Rows of trophies. A small, dusty one at the end says "SAGE: Best Effort, Age 6.")*
> *(Someone has polished that one recently.)*

---

#### OTHER VILLAGERS
*Nobody in Prologue Village shares a generic look: each person below has a design of their own (owner, 2026-12-01). A villager added later gets their own Look line here and in tools/npc_designs.py.*
*Look (Farmer Brisket):* huge and muscular, older, ruddy pale skin, a big bushy ginger beard going grey; bald under a frayed straw hat; a red-and-cream plaid shirt with rolled sleeves, faded denim overalls, muddy boots; a full bushel basket of red apples on one shoulder. Silhouette: a giant square farmer with a basket on his shoulder. Colors: plaid red, denim, straw.
*Look (Elias):* thin and slightly hunched, older, olive skin, a neat grey moustache; long grey hair in a low ponytail; a brass jeweller's eye loupe over one eye, a dark brown waistcoat hung with three pocket watches on chains, a cream shirt, brown trousers, a tool belt of tiny screwdrivers; a giant brass clock key on a ring. Silhouette: a hunched figure with the big clock key and dangling watch chains. Colors: brass, chocolate brown, cream.
*Look (Rowan):* small and bouncy, light-brown skin, a huge gap-toothed grin; a spiky black ponytail on top of the head; a bright orange windbreaker covered in six homemade cardboard badges, green shorts, scuffed sneakers; a toy butterfly net and a homemade cardboard Lorebook. Silhouette: a little figure waving a butterfly net. Colors: bright orange, grass green, cardboard brown.

> **BAKER'S CUSTOMER:** I came for one roll. I'm leaving with nine. It's a weekly problem.
> **FARMER BRISKET (Orchard Path):** Echoes love fresh apples. Bond goes up, belly goes round.
> **CLOCKTOWER KEEPER, ELIAS:** The bell rings on the hour. The noticeboard's updated at dawn.
> **YOUNG ECHOWEAVER, ROWAN:** I'm getting my starter next year! I'm picking... all six!
> **ROWAN (after CREDITS_DONE):** I'm still picking all six. The Professor says no. Rude.

---

## 3. Act 1: The Prologue

### Starter choice and Sage's counter-pick (Genre Cycle)
The Genre Cycle: **Cape > Dread > Divine > Pixel > Toon > Ki > Cape.** Sage always picks the starter whose type beats yours.

| If {PLAYER} picks | Type | Sage picks ({RIVAL_STARTER}) | Why it wins | {PLAYER}'s first Realm (`FIRST_REALM`) | Sage leaves for |
|---|---|---|---|---|---|
| Kipkip | Ki | **Squeakit** | Toon beats Ki (the anvil gag beats the serious hero) | Sakuraden | Toonvale |
| Capup | Cape | **Kipkip** | Ki beats Cape (training beats gadgets) | Capeworth | Sakuraden |
| Squeakit | Toon | **Shroomy** | Pixel beats Toon (the game crashes the cartoon) | Toonvale | Respawn Reach |
| Bleatbolt | Divine | **Footling** | Dread beats Divine (the oldest fears outlast the gods) | Pantheos | Hollowmere |
| Shroomy | Pixel | **Bleatbolt** | Divine beats Pixel (order defeats the glitch) | Respawn Reach | Pantheos |
| Footling | Dread | **Capup** | Cape beats Dread (heroes slay monsters) | Hollowmere | Capeworth |

### Sage's {RIVAL_STARTER} forms by level
Use this table whenever a Sage battle lists "{RIVAL_STARTER} Lv X." Show the stage the level reaches.

| Line | Stage II | Stage III | Stage IV | Stage V |
|---|---|---|---|---|
| Kipkip | Kiyaru (Lv 14+) | Kaizenka (Lv 28+) | Goldenrai (Lv 40+) | Zenkaiyo (final battle only) |
| Capup | Valorpup (Lv 16+) | Steelhound (Lv 32+) | Skyguardian (Lv 40+) | Omnihound (final battle only) |
| Squeakit | Toonmouse (Lv 15+) | Saturdaze (Lv 30+) | Pixmouse (Lv 40+) | Animagnus (final battle only) |
| Bleatbolt | Thundram (Lv 16+) | Stormhorn (Lv 32+) | Raikram (Lv 40+) | Allthunder (final battle only) |
| Shroomy | Jumpcap (Lv 15+) | Flarecap (Lv 30+) | Starcap (Lv 42+) | Legendcap (Lv 55+) |
| Footling | Shagfoot (Lv 16+) | Sasquatchet (Lv 32+) | Yetimount (Lv 40+) | Gigantopith (final battle only) |

*(Sage gets their stage-changing items "off-screen" and brags about it: "Found a Remaster Reel in a dumpster. Plot twist: dumpsters are GREAT.")*

---

### What changed (owner, 2026-11-29)
Courtnee's outline: wake up and talk to Grandpa, meet the rival, then go to the Professor like in the classic games. The Professor offers a fire one, a water one, a grass one and a yellow static fluffball (a playful nod; all four are original designs). Before the player can take one, the Redactors attack. The player runs home to check on Grandpa, who finally tells the real story in his picture book and gives the real six-starter pick. Then the player and Sage fight the Redactors off in town and leave through the Rift Gate.

**The Everbook** is the giant book in which every Echo's story is written. The Redactors tear it during the attack. Its pages scatter across the six Realms and go blank: the Echoes on them forget who they are and run wild, and the edges of every Realm start fading to white paper. Every Echo the player Inscribes writes its page back into the Everbook. **Filling the Lorebook is how you save the world**, and that is why an Echoweaver tries to meet every Echo. The Redactors also keep the Everbook's **Index Page** (the map of the Taleshards), which drives the Realm stories as before.

Grandpa Wren gives the starter. Professor Inkwell gives the Lorebook and teaches Inscribing. Her four "classic" partners (Wickit, Kettlet, Sproutpaw and Zapfluff) turn into sketches and run off in the attack. They are real Echoes (dex 1697 to 1708, three stages each). Once the player has gone through the Rift Gate to Sakuraden and comes back home (no Seal needed), Rory, a traveler who walked through a rift from another world, turns up in Prologue Village with all four: he found them as sketches, inked them back and trained them. Beat each one and he gives it to you (PRO-S04, "The Classic Comeback", owner 2026-11-29, timing changed 2026-11-30).

| Flag | Set by | Meaning |
|---|---|---|
| `PRO_M01_DONE` | PRO-M01 | Morning talk with Grandpa done; Pageturner given |
| `PRO_SAGE_SQUARE` | PRO-M02 | Met Sage in Quill Square |
| `LAB_INTRO` | PRO-M03 | The Lab scene has played |
| `EVERBOOK_TORN`, `INDEX_STOLEN` | PRO-M03 | The attack: the Everbook is torn and the Index Page taken |
| `GRANDPA_STORY`, `OPENING_SEEN` | PRO-M04 | Grandpa told the story (the book can be replayed from his shelf) |
| `STARTER_CHOSEN` | PRO-M04 | The real starter is picked; Sage counter-picks |
| `TOWN_ATTACK`, `RIVAL_1`, `LAB_DONE` | PRO-M05 | Grunts beaten, Lorebook given, first Sage battle done |
| `PAGES_RESTORED` | every new Inscription | Count of Everbook pages written back. Equal to the number of species in the Lorebook |

---

### PRO-M01: "Rise and Shine"
**Type:** Main
**Where:** Rise & Shine Bakery   **Trigger:** new game, after the character creator and naming the rival (default Sage)   **Needs:** none
**Reward:** Pageturner, 3 Honey Buns, 500 coins, Baker's Scarf

*(Echoweaver Day! The bakery smells like cinnamon. Grandpa pulls a tray of swirls out of the oven.)*

> **GRANDPA:** There's the birthday sprout! Well. Echoweaver Day sprout. Same thing, at your age.
> **GRANDPA:** Today the Professor gives out partners to every kid who's turned ten. You'll come home with an Echo of your own.
> **{PLAYER} chooses:**
> - "I can't wait!" → **GRANDPA:** "Ha! Me neither. I've been up since four. Kneaded three batches out of nerves."
> - "What if I pick wrong?" → **GRANDPA:** "There's no wrong pick, sprout. Only the start of a different story."
> **GRANDPA:** A Pageturner. Calls, messages, the works. Sage put themself in as "SAGE THE GREAT (BEST FRIEND)." In capitals.

**Got the Pageturner! Got 3 Honey Buns! Got 500 coins! Got the Baker's Scarf!**

> **GRANDPA:** The Library-Lab, northwest of the square. No Echo yet, so stay out of the tall grass. I'll have buns waiting when you get back.

**Result:** sets `PRO_M01_DONE`, `PAGETURNER`. No wild encounters while the party is empty.

**Optional, examine the photo above the oven:**
> *(Two young Echoweavers in front of the Rift Gate. One has a little owl chick on his shoulder. It's the same picture as panel 4.)*
> *(Written on the back in fading pencil: "W. and E. Forever partners.")*

---

### PRO-M02: "Plot Twist!" (meet the rival)
**Type:** Main
**Where:** Quill Square   **Trigger:** walk into the square, or enter the Lab first (Sage runs in after you)   **Needs:** `PRO_M01_DONE`

> **SAGE:** {PLAYER}! WRENNY! It's TODAY! Echoweaver Day! I've been standing here since sunrise!
> **SAGE:** I've been studying. I know every type. I drew a CHART. Lexa got her first partner here, and she's Grand Champion now. My big sister. You might have heard. Everyone has.
> **{PLAYER} chooses:**
> - "You'll be great, Sage." → **SAGE:** "I KNOW. But thank you. You're a good best friend. And a future rival."
> - "I'm going to beat you." → **SAGE:** "HA! Plot twist: you're not. But I love the confidence."
> **SAGE:** Best-friend rivals! The best kind! One day I'm gonna be Grand Champion. Even better than Lexa. Then everyone will know my story. Not hers. MINE.
> *(Sage says it like a joke. It doesn't quite sound like one.)*
> **SAGE:** Come on! The Library-Lab! Race you! Loser has to be the sidekick!

**Result:** sets `PRO_SAGE_SQUARE`.

---

### PRO-M03: "The Classic Three" (and the attack)
**Type:** Main
**Where:** Library-Lab   **Trigger:** enter the Library-Lab   **Needs:** `PRO_M01_DONE`

*(The Library-Lab is full of books and sunlight. Under the glass dome, the Everbook sits on its great stand, its pages softly glowing.)*

> **PROFESSOR:** Ah! My Echoweaver Day kids! Footnote: you're early. I love early. Early is just on time with extra enthusiasm.
> **PROFESSOR:** I've picked out partners for you. The classics! A fire one, a water one, and a grass one.
> **PROFESSOR:** And... this one. Nobody's sure what it is. It turned up in my sock drawer. It's very staticky.
> **SAGE:** Wow. A fire one, a water one AND a grass one. How has nobody EVER thought of that before.
> **PROFESSOR:** Sarcasm! Lovely. Footnote: you're both very sarcastic for ten.

*(Pedestal picker. They are real Echoes, dex 1697 to 1708, creature art prompts `ELS-01` to `ELS-04`; see PRO-S04.)*

| Partner | Type | What the player sees |
|---|---|---|
| Wickit | Blaze | A little gecko with a candle on its head. The flame does a tiny curtsy. |
| Kettlet | Tide | A teapot-sized baby whale. It puffs a fountain out of its spout. Some of it lands on Sage. |
| Sproutpaw | Verdant | A fluffy hamster in a leaf hat. It's asleep. It might be asleep forever. |
| Zapfluff | Volt | A ball of yellow fluff, every hair standing straight up. A sock is stuck to it. It crackles. |

> **PROFESSOR:** Excellent choice! [PICK] is a wonderful... Now just hold out your hand and let it touch your...
> *(CRASH! The glass dome explodes. Grey hoodies drop down on ropes, a thick black bar across each chest.)*
> *(A tall figure in a white suit lands without a sound. Where his face should be there is only a blank page. He holds a giant red pen.)*
> **???:** Six Realms. Thousands of Echoes. And not one of them has had an original thought in a hundred years. Time for an edit.
> *(The red pen slashes down. The Everbook TEARS. Thousands of pages burst up through the broken dome like a flock of white birds and stream away north, toward the Rift Gate.)*
> *(Wickit, Kettlet, Sproutpaw and Zapfluff flicker into flat white sketches and bolt out the door.)*
> **SAGE:** NO! Come back! You were going to be ours!
> *(The figure tucks a single golden page into his coat, the Index Page, and is gone.)*
> **PROFESSOR:** Your grandpa! The bakery's right in their path! Go check on him! Sage, go home and find your mom!

**Result:** sets `LAB_INTRO`, `EVERBOOK_TORN`, `INDEX_STOLEN`. The game remembers the player's pick (`TRIO_PICK`) for PRO-S04. Walking back through the village, grey hoodies are running through the streets.

---

### PRO-M04: "Once Upon a Time" (Grandpa's story and the real pick)
**Type:** Main (story cutscene)
**Where:** Rise & Shine Bakery   **Trigger:** enter the bakery after the attack   **Needs:** `LAB_INTRO`
**Reward:** starter Echo (Lv 5)

*(The bakery door is hanging off one hinge. Flour everywhere. Grandpa is on the floor behind the counter, holding Mochi, who has turned into a white sketch.)*

> **GRANDPA:** Sprout! You're okay. Oh, thank goodness. They came through like a storm. Took every page they could see.
> **GRANDPA:** The Everbook's torn, isn't it. I saw the pages fly. Every Echo whose page went blank forgets who it is.
> *(He pulls his huge, worn picture book off the shelf. His floury hands are shaking.)*
> **GRANDPA:** Sit down, sprout. There's a story I should have told you properly a long time ago. The one about where Echoes come from.
> *(Each picture fills the screen while Grandpa reads. The player presses a button to turn each page.)*

| Panel | Art ID | What the picture shows | Grandpa reads |
|---|---|---|---|
| 1 | `OPN-01` | A great feathered serpent-bird made of pages and ink, its quill-crest glowing, writing in the sky. Six worlds bloom out of its words like pop-up book pages | "Long, long ago, before anybody, there was Quillion. The First Storyteller. Quillion wrote the very first stories, and the six Realms grew out of them like flowers from seeds." |
| 2 | `OPN-02` | A crowd of people in all six Realms laughing, cheering and crying over stories. Glowing little creatures step out of the light of their love: the first Echoes | "When people loved a story enough, it left an echo. And the echo took a shape. A friend you could hold. That's an Echo." |
| 3 | `OPN-03` | A giant open book on a stand in a round stone hall, taller than a person. Every page shows a different Echo, drawn in living ink that moves. Gold ribbon, gold clasp, a glowing Index Page at the front | "Every Echo that ever lived has a page in one book. The Everbook. As long as its page is written, an Echo remembers who it is. As long as the Everbook is whole, so are the Realms." |
| 4 | `OPN-04` | Two young Echoweavers in front of the Rift Gate, grinning, packs on their backs. One is big and broad with a mop of brown hair (young Wren). The other is thin, with his face turned away toward the Gate and a small owl chick on his shoulder | "Once, two best friends set out to meet every Echo there was. One of them was a young baker who couldn't bake yet. That was me. The other was the cleverest boy I ever knew." |
| 5 | `OPN-05` | The two friends in a montage of the six Realms: cherry blossoms, a comic-book city, a black-and-white cartoon town, golden temples, pixel hills, a foggy pine forest. Echoes of every kind around them | "We walked all six Realms. Every Echo we befriended, we wrote into our Lorebooks, and the Everbook grew brighter. Best years of my life, sprout." |
| 6 | `OPN-06` | A stormy night above Prologue Village. A crack of red light opens in the clouds: a seventh, hidden Realm. The little owl flies up into it. The thin friend reaches after it from a hilltop. The red crack is closing | "Then one stormy night, the sky opened. A seventh Realm, sealed away up above. My friend's little owl flew up into the light... and the sky closed behind it." |
| 7 | `OPN-07` | The thin friend, older now, walking away into the blank white Margin with his back turned, his shadow long. Young Wren stands at the Gate holding a loaf of bread, watching him go | "He searched for years. Then one day he just... walked away. Into the Margin. I came home and learned to bake. I kept the bread warm, in case he ever came back." |
| 8 | `OPN-08` | Grandpa's big floury hands holding six small glowing book-pages, each with a sleeping baby Echo curled on it: a little monkey, a caped puppy, a black-and-white cartoon mouse, a goat with a storm cloud, a mushroom, and a pair of huge furry feet | "Before I hung up my Lorebook, I saved six special pages. Six young Echoes, one from every Realm, sleeping until someone was ready. I was saving them for you, sprout." |

> **GRANDPA:** Six saved pages. I kept them in my apron pocket all these years. That's why they're still whole.
> *(Grandpa opens his floury hand. Six small glowing pages, the only things in the room still in full color.)*
> **GRANDPA:** I promised you'd go home with a partner today. A promise is a promise. Torn book or no torn book.

*(Grandpa's six pages: a full-screen picker. Each page shows its Echo and Grandpa's line.)*

> **KIPKIP (Ki, from Sakuraden):** *(It punches the air three times, then bows.)*
> **GRANDPA:** Kipkip. From Sakuraden. Trains every day, never gives up. Reminds me of a dough I once knew.
> **CAPUP (Cape, from Capeworth):** *(It strikes a pose. Its little cape flaps with no wind.)*
> **GRANDPA:** Capup. From Capeworth. Wants to save somebody so bad. Well. Today's its lucky day.
> **SQUEAKIT (Toon, from Toonvale):** *(It's black-and-white and full of bounce. It tips its tiny bow tie. *Squeak!*)*
> **GRANDPA:** Squeakit. From Toonvale. A troublemaker. The good kind. Mostly.
> **BLEATBOLT (Divine, from Pantheos):** *(A tiny storm cloud over its head rumbles. *Baa.*)*
> **GRANDPA:** Bleatbolt. From Pantheos. Thunder in a very small goat. Don't let it near the flour.
> **SHROOMY (Pixel, from Respawn Reach):** *(It jumps. A little *boing!* plays. It jumps again.)*
> **GRANDPA:** Shroomy. From Respawn Reach. Grows from power-ups. Mostly it just jumps.
> **FOOTLING (Dread, from Hollowmere):** *(It hides behind the page. Only its huge feet stick out.)*
> **GRANDPA:** Footling. From Hollowmere. Shy as a mouse, feet like a bear. Big heart.

> **GRANDPA:** The Echo you choose decides where your story starts. Its home Realm.
> *(Pick a page.)*
> **GRANDPA:** [STARTER]? You sure, sprout?
> **{PLAYER} chooses:**
> - "Yes!" → *(continue)*
> - "Let me look again." → **GRANDPA:** "Take your time. Bread doesn't rush and neither should you."
> *(The page glows. The Echo yawns, stretches, and tumbles off the page into the player's arms.)*
> **GRANDPA:** Ha! It likes you already. Want to give it a name?
> *(Nickname screen. The nickname becomes {STARTER}.)*

**Got {STARTER}!**

> *(The door bangs open. Sage, out of breath, a scrape on one knee.)*
> **SAGE:** {PLAYER}! My mom's okay! Is your grandpa... wait. Is that a PARTNER? From your GRANDPA?
> **GRANDPA:** Sage. One for you too. Pick quick, they're still out there.
> **SAGE:** You picked {STARTER}. A [PLAYER TYPE] type. Which means... Cape beats Dread. Dread beats Divine. Divine beats Pixel. Pixel beats Toon. Toon beats Ki. Ki beats Cape. The Genre Cycle! And THIS one beats yours. I'll take [RIVAL STARTER]!

| Sage's pick | Sage's line |
|---|---|
| Squeakit | "A cartoon beats a karate monkey! Watch out for anvils, {PLAYER}!" |
| Kipkip | "Training beats capes! Me and this little guy are gonna do SO many push-ups." |
| Shroomy | "Game over for your toon, {PLAYER}! Get it? GAME over?" |
| Footling | "Spooky beats godly! I'll call it a cuddly nightmare. It's cuddly. Look at it!" |
| Bleatbolt | "Lightning beats glitches! Order! Rules! I hate rules! But this goat's cute." |
| Capup | "A HERO beats a monster! Every story! It's the rules! I love those rules!" |

> **GRANDPA:** Clever kid. Annoying, but clever. Now go, both of you. Chase those grey hoodies out of our village.

**Result:** sets `GRANDPA_STORY`, `OPENING_SEEN`, `STARTER`, `STARTER_CHOSEN`, `FIRST_REALM`, `RIVAL_STARTER`. The picture book stays on the bakery shelf; examine it any time to replay panels 1 to 8.

**Art note:** panels 1 to 8 are full-screen storybook illustrations (prompts `OPN-01` to `OPN-08` in `WORLD_ART_PROMPTS.md`, Section 9). The book only tells the old story. Panels `OPN-09` (the dome shatters), `OPN-10` (the Everbook tears) and `OPN-11` (the town goes blank) are shown full screen during the attack itself (PRO-M03 and PRO-M05), not in the book (owner 2026-11-30: the book mixed the old story with today's). In both attack panels the scholar ducking with the kids is Professor Inkwell herself (a woman, see `tools/npc_designs.py`), the Editor grips his red pen the right way round (nib down when he stands, nib leading when he slashes), and from the tear onward the lab is wrecked: glass shards, fallen dome frame, toppled candles, books and torn pages all over the floor (owner 2026-12-03). Until the art exists, the game shows each panel as a cream page with its title.

---

### PRO-M05: "The First Page" (the town fight and the Rift Gate)
**Type:** Main (first rival battle)
**Where:** Quill Square, then the Rift Gate   **Trigger:** leave the bakery with a starter   **Needs:** `STARTER_CHOSEN`
**Reward:** Lorebook, 10 Plain Inks, Rune Ring tutorial, the first restored page, 520 coins; flags `PROLOGUE_DONE`, `RIFT_OPEN`

*(The square is chaos. Grey hoodies are stuffing loose pages into sacks. The fountain has gone pencil-grey.)*

*The two grunts you fight are their own people under the Redactor uniform.*
*Look (Grunt Strike):* tall and gangly teen, pale skin with a sharp grin, long arms; spiky bleached hair with black tips (his hood is pushed back so everyone can see it); the Redactor uniform worn his own way: grey hoodie with the black chest bar and the sleeves rolled up, the grey mask pulled down under his chin, grey cargo pants, bright white sneakers; a long Eraser staff with a pink rubber tip that he twirls like a baton. Silhouette: tall and lanky, spiky hair, the staff resting across his shoulders. Colors: pencil grey, black, eraser pink, bleach blond.
*Look (Grunt Tally):* short and round young woman, light-brown skin, big gleeful eyes, a greedy grin; two short dark puffs poking out of the hood; the Redactor uniform worn her own way: grey hoodie with the hood UP and round goggles pushed up on it, every pocket stuffed with stolen pages poking out, grey mask, baggy cargo pants tucked into boots, mismatched mittens (one pink, one grey); a giant lumpy burlap sack of pages bigger than she is, and a short stubby eraser tucked in her belt. Silhouette: a tiny round figure dragging a sack twice her size. Colors: pencil grey, burlap tan, eraser pink.

> **GRUNT STRIKE:** Hey! Kids! With ECHOES? The boss said there'd be no Echoes left in this town!
> **SAGE:** Plot twist! Left one's yours, {PLAYER}!
> **BATTLE:** Grunt Strike (Gleipup Lv 4)
> *(Sage's Echo sends the other grunt tumbling into the fountain. SPLASH!)*
> **GRUNT TALLY:** You two are SO annoying. Fine. Me next!
> **BATTLE:** Grunt Tally (Gleipup Lv 5)
> *(The grunts retreat. One sack snags on the fountain and rips, and a single blank page flutters into the player's hands. It has a faint outline: a little owl.)*
> *(Professor Inkwell hurries up, hair full of glass glitter, hugging a stack of leather books.)*
> **PROFESSOR:** You chased them off! And you've got partners! Wren kept his promise. Of course he did.
> **PROFESSOR:** They tore the Everbook. And their leader took the Index Page, the map of the Taleshards. If they find the Taleshards too, whole Realms could fade to blank paper. For good. But the pages... the pages we can save.

**Got the Lorebook!**

> **PROFESSOR:** When you Inscribe an Echo into your Lorebook, its page is written back into the Everbook. The Echo remembers who it is. Its Realm gets a little more color back.
> **SAGE:** So... we have to catch ALL of them? Even the fire one and the water one and the grass one and the sock one?
> **PROFESSOR:** Every last one. Thousands of pages. It's the biggest job in the world.
> **SAGE:** Plot twist: that's the best thing anyone has ever told me.

**Got 10 Plain Inks!**

*(Rune Ring tutorial on the blank owl page. Color floods back into Professor Hoots, from the feet up. "Everbook pages restored: 1.")*

> **SAGE:** Okay, okay, saving the world, very important. BUT. We've got partners. You know what that means. BATTLE! Right here! Right now!
> **BATTLE:** Sage ({RIVAL_STARTER} Lv 5). Sage's Echo uses its genre move only half the time.
> **SAGE (if you win):** WHAT? I had the type advantage! I drew the CIRCLE!
> **SAGE (if you lose):** HA! The Cycle never lies! Don't worry. You'll get me next time.
> *(Grandpa limps over with a tray of slightly squashed buns. Both teams perk right up.)*
> **GRANDPA:** The pages flew through the Rift Gate. That's where you're going. Meet us there, north of the square.

*(Grandpa is waiting at the Rift Gate with a paper bag of buns. The stone arch hums. Quillion's carved feathers glow one by one.)*
> **GRANDPA:** The Professor told me the plan. Every Echo. Every page.
> **GRANDPA:** That's what me and my friend set out to do, forty years ago. We never finished.
> **GRANDPA:** Maybe it was supposed to be you all along.
> **PROFESSOR:** Your Echo's heart will pull you toward its home. Watch.
> *(The Gate fills with the color of `FIRST_REALM`. Grandpa's line depends on the Realm:)*

| FIRST_REALM | What the Gate shows | Grandpa's line |
|---|---|---|
| Sakuraden | Cherry petals swirl through the arch | "Sakuraden! Bring snacks. They take friendship VERY seriously there." |
| Capeworth | A comic-book skyline at sunset | "Capeworth! Pick a side. Well, pick the good side. Please." |
| Toonvale | Black-and-white film flicker and a jaunty piano | "Toonvale! Watch your head. Things fall from the sky there. On purpose." |
| Pantheos | Golden temples floating above clouds | "Pantheos! Be polite to everyone. Some of them are VERY old." |
| Respawn Reach | Chunky green pixel hills and a coin sound | "Respawn Reach! Save often. They're very serious about that." |
| Hollowmere | Fog rolling over pine trees and a distant howl | "Hollowmere! Bring a camera. And a sweater. Mostly a sweater." |

> *(Sage steps up. The Gate swirls into a second color: Sage's starter's home.)*
> **SAGE:** Different Realms? So... we're not going together?
> **SAGE:** That's fine! Better, even. Now it's a RACE. Most pages saved wins. Loser buys buns for a month.
> **{PLAYER} chooses:**
> - "Deal." → **SAGE:** "Deal! Normal shake. Okay. GO!"
> - "Be careful, Sage." → **SAGE:** "Careful is for people with boring stories! ...But yeah. You too."
> *(Sage whoops and jumps through. The Gate ripples and Sage is gone.)*
> **GRANDPA:** Go on, sprout. Bring the pages home. Make it a good story.
> *(The player steps through. White light. The sound of pages turning. Then: the first Realm.)*

**Result:** sets `PROLOGUE_DONE`, `RIFT_OPEN`. The player arrives in `FIRST_REALM` (each Realm file has its own arrival scene).

**How this ties into the rest of the story:**
- Each Realm's arrival scene shows its edges fading to white paper. Restoring pages (Inscribing that Realm's Echoes) brings the color back, a little at a time. Earning the Realm's Taleshard brings it back fully.
- Interlude I still has Grandpa tell more of the story of his old friend, without naming him. Interlude II still reveals that the Editor is Edmund. The thin friend in panels 4, 6 and 7 is Edmund, and the owl chick is Hush.
- The Grand Anthology finale: filling the Lorebook is optional for the credits, but the Everbook glows fully whole on the credits screen if the player has restored every page.

---

## 4. The Interludes

Interludes trigger when `SHARDS` reaches 2, 4 and 6. The next time the player uses the Rift Gate (or rests at any Healing Inn), the Professor calls and the Interlude starts on arrival in Prologue Village. Levels scale with `SEALS`.

### PRO-M06: Interlude I, "Sage's Bad Day"
**Type:** Main (Interlude)
**Where:** Library-Lab, Sage's house, the Story Stones   **Trigger:** `SHARDS` = 2   **Needs:** none
**Reward:** 2 Fine Inks, flag `INTERLUDE_1_DONE`

**Pageturner call (forced, when SHARDS hits 2):**
> *(The Pageturner buzzes. PROFESSOR INKWELL is calling.)*
> **PROFESSOR:** {PLAYER}? Oh good. Footnote: please come home. Right away.
> **PROFESSOR:** It's Sage. They're all right. Mostly. Just... come home.

*(Library-Lab. Sage sits on the floor by the sketched bookshelf, hood up. On a cushion beside them lies {RIVAL_STARTER}: half of it is in full color, and half is a flat white pencil sketch.)*
> **PROFESSOR:** Thank goodness. Come in. Quietly.
> **SAGE:** Hey, {PLAYER}. Plot twist. I lost.
> **SAGE:** Redactor Admin. I thought I could take them by myself. I couldn't.
> **SAGE:** They hit {RIVAL_STARTER} with an Eraser. Half of it just... went white.
> **{PLAYER} chooses:**
> - "It's not your fault." → **SAGE:** "It kinda is. I charged in. I always charge in."
> - "Are YOU okay?" → **SAGE:** "Me? I'm fine. I'm always fine. ...I'm not fine."
> **PROFESSOR:** I've been saving Ink since the break-in. Every drop. For a day like this.
> **PROFESSOR:** {PLAYER}, hold {RIVAL_STARTER} still. Sage, keep talking to it. It needs your voice.
> **SAGE:** Uh. Hey, buddy. Remember when we... um... I'm bad at this.
> **PROFESSOR:** Tell it its story. Anything. Its story is what fills the outline back in.
> **SAGE:** Okay. Um. You were the one that beat {STARTER}'s type. I drew a circle in the air.
> **SAGE:** You jumped on my head. You've jumped on my head every day since. It's annoying.
> **SAGE:** I don't want you to stop. Okay? Please don't stop.
> *(The Professor tips a bottle of glowing Ink over the sketch. Color flows back in, line by line. {RIVAL_STARTER} blinks, sneezes, and jumps straight onto Sage's head.)*
> **SAGE:** ...Yeah. Yeah, that's the one. That's my partner.
> **PROFESSOR:** Fully restored. Footnote: I'm going to cry now. Don't look at me.

*(The door opens. A tall young woman stands there in a long grey travel coat, her hair tied back. She doesn't take the coat off.)*
> **SAGE:** ...Lexa?
> **LEXA:** Mom said you got hurt.
> **SAGE:** I didn't get hurt. {RIVAL_STARTER} did. It's fixed now. See? We're fine.
> **LEXA:** You took on an Admin alone.
> **SAGE:** I almost had them!
> **LEXA:** You didn't.
> *(Silence.)*
> **LEXA:** Go home, Sage. You're not ready.
> **SAGE:** Not READY? I've got Seals! I've got a team! I've got...
> **LEXA:** You've got a partner who was half-erased because you wanted to look good.
> *(Sage flinches like they were slapped.)*
> **LEXA:** *(to the player)* You're the Wren kid. You're doing well. Keep an eye on my sibling.
> **{PLAYER} chooses:**
> - "Sage doesn't need watching." → **LEXA:** "Everyone needs watching. Some just don't know it." *(She looks away.)*
> - "Why are you so hard on Sage?" → **LEXA:** "...Because the Realms are." *(She looks away.)*
> **LEXA:** I have to go. The Anthology doesn't run itself.
> *(She leaves. The door clicks shut. Sage stares at it.)*
> **SAGE:** She didn't even take her coat off.

*(Later. The Story Stones at sunset. Sage sits on a stone; the kids have gone home.)*
> **SAGE:** Do you know what it's like? Everyone in this village knows her story.
> **SAGE:** "Lexa walked all six Realms." "Lexa beat the Anthology at fifteen."
> **SAGE:** Nobody's ever gonna tell MY story. It's boring. It's just "Lexa's little sibling, also tried."
> **{PLAYER} chooses:**
> - "Your story isn't boring." → **SAGE:** "You have to say that. You're my best friend. It's in the contract."
> - "Then make it yours." → **SAGE:** "...How? She already did everything first."
> **SAGE:** Hey. Battle me. Right now. I need to know I can still win SOMETHING.
> **{PLAYER} chooses:**
> - "You're on." → *(battle)*
> - "Not today, Sage." → **SAGE:** "Yeah. Okay. Maybe you're right." *(skips the battle; the scene goes on)*

> **BATTLE (optional):** Sage ({RIVAL_STARTER} Lv 20+SEALS, Dashadillo Lv 18+SEALS, Mysterhound Lv 18+SEALS) *(all levels cap at 40)*
> **SAGE (if you win):** ...Of course. Of course you did.
> **SAGE (if you win):** It's fine. You're supposed to be good. You're the main character, right?
> **SAGE (if you lose):** Ha... I won. I won! That felt... less good than I thought.

*(Grandpa walks up from Bakery Lane with a paper bag.)*
> **GRANDPA:** There you two are. Cinnamon swirls. Nobody's sad with a cinnamon swirl.
> **SAGE:** That's not a real rule, Mr. Wren.
> **GRANDPA:** It's a baker's rule. Those are realer than most.
> *(They eat. The sun goes down. Grandpa looks up at the clouds for a long time.)*
> **GRANDPA:** When I was your age, I had a best friend. Like you two.
> **GRANDPA:** Edmund. Smartest fella I ever met. Could fix anything. Laughed like a goose.
> **GRANDPA:** He had a little owl Echo. Hush. Never made a sound except hooting.
> **GRANDPA:** We walked all six Realms together. We were going to be the greatest team ever.
> **SAGE:** What happened?
> **GRANDPA:** We got competitive. Like you two. Only worse. Every battle, every Seal.
> **GRANDPA:** One night, we had the biggest fight we ever had. Over nothing. Over who was better.
> **GRANDPA:** I said some things. He said some things. And that same night... he lost Hush.
> **GRANDPA:** I wasn't there to help him look. I was too busy being right.
> **GRANDPA:** He went off searching on his own. I never saw him again.
> **{PLAYER} chooses:**
> - "I'm sorry, Grandpa." → **GRANDPA:** "Me too, sprout. Forty years of sorry."
> - "Did you ever look for him?" → **GRANDPA:** "Every Realm. Every year. Until I got too old to keep looking."
> **GRANDPA:** So. A story for you two. Being right is a cold loaf. Being together is a warm one.
> **SAGE:** ...That was a bread metaphor.
> **GRANDPA:** They're all bread metaphors, kid.
> *(Sage almost laughs. It's a start.)*
> **SAGE:** {PLAYER}. Thanks. I'm gonna go train. The careful way. Probably.

**Result:** gets 2 Fine Inks from the Professor ("For emergencies. Footnote: everything is an emergency."). Sets `INTERLUDE_1_DONE`. Sage's Pageturner calls change (see Section 9).

---

### PRO-M07: Interlude II, "The Blank Village"
**Type:** Main (Interlude)
**Where:** all of Prologue Village   **Trigger:** `SHARDS` = 4   **Needs:** `INTERLUDE_1_DONE`
**Reward:** the Professor and the village restored, flags `INTERLUDE_2_DONE`, `EDMUND_KNOWN`, 3 Gilded Inks

*(The player steps out of the Rift Gate. Something is wrong. No bell. No bread smell. No music. Then the music starts: the village theme, but every third note is missing.)*
> *(Prologue Village is white. The houses, the Fountain, the trees, the cobbles: all flat pencil sketches. Villagers stand frozen mid-step, outlines only.)*
> *(A few colored things remain: a flower box, a red mailbox, the player and their Echoes.)*
> **{LEAD}:** *(It presses close to the player's leg, trembling.)*

*(Walking through town. Each sketched NPC can be examined:)*
> *(Mrs. Bramble, frozen mid-gossip, one hand cupped to her mouth.)*
> *(Dot, frozen behind the Ink Shop counter. Her receipts are all blank.)*
> *(The Story Stones kids, frozen in their circle, holding hands.)*
> *(Postie Pell's letters are scattered on the ground. Every one is a blank white page.)*

*(The Rise & Shine Bakery is a sketch. The sign is blank. Grandpa stands outside it, in full color, holding his rolling pin like a sword.)*
> **GRANDPA:** Sprout! Oh, thank the ovens. You're in color.
> **GRANDPA:** They came an hour ago. White light from the sky. Everything just... drained.
> **GRANDPA:** I was in the walk-in freezer. Doing inventory. Saved by frozen dough.
> **GRANDPA:** The Professor ran to the Lab to protect it. She hasn't come out.
> *(A purple hoodie sprints around the corner. Sage skids to a halt, {RIVAL_STARTER} on their head.)*
> **SAGE:** {PLAYER}! I saw the light from the Margin. Is everyone... are they...?
> **GRANDPA:** Sketched. Not gone. Remember that. Not gone.
> **SAGE:** The Lab. Come on!

*(The Library-Lab. Its dome is a pencil outline. Inside, Professor Inkwell stands frozen as a white sketch, arms spread in front of the Lorebook archive. Beside her, the tall silhouette from the Prologue: white suit, blank-page mask, giant red pen. Two Redactor Grunts stand behind him.)*
> **THE EDITOR:** Ah. {PLAYER}. And the ~~loud one~~ ...Sage. Good.
> **THE EDITOR:** You arrive just in time for the ~~ending~~ revision.
> **SAGE:** What did you DO to her?
> **THE EDITOR:** Nothing permanent. Nothing is permanent. That is rather the point.
> **THE EDITOR:** She stood in front of the archive. She would not move. Admirable. ~~Brave~~ Foolish.
> **THE EDITOR:** I am called the Editor. Every story has too many ~~words~~ characters.
> **THE EDITOR:** I am cutting them. Village by village. Realm by Realm.
> **THE EDITOR:** And you, {PLAYER}, have been very busy. Four Taleshards, safe again. How ~~annoying~~ thorough.
> **{PLAYER} chooses:**
> - "Give the Professor back!" → **THE EDITOR:** "Take her back yourself. If you can."
> - "Why are you doing this?" → **THE EDITOR:** "Because someone I loved is on the other side of a ~~door~~ ...a page."
> **SAGE:** {PLAYER}. Last time I went in alone, I lost.
> **SAGE:** So. Plot twist. I'm not going in alone. You and me. Together.
> **{PLAYER} chooses:**
> - "Together." → **SAGE:** "Team Prologue. For real this time."
> - "Like Grandpa and Edmund." → **SAGE:** "Yeah. But we're gonna do the ending better."
> **THE EDITOR:** A ~~team~~ cliché. Very well.

> *(Tutorial pop-up: "DOUBLE BATTLE! You and Sage each send out one Echo. The Editor sends out two. Target carefully!")*
> **BATTLE (double, with Sage as partner):** The Editor (Fenrisk Lv 24+SEALS, Vigilbat Lv 24+SEALS, Kurozan Lv 25+SEALS, Chupacabrix Lv 26+SEALS) *(cap 50)*
> **Sage's team (AI partner):** {RIVAL_STARTER} Lv 22+SEALS, Dashadillo Lv 21+SEALS, Mysterhound Lv 21+SEALS
> *(Special rule: on the Editor's third turn, he uses "Strike Through." It blanks one of the player's moves for 2 turns. Sage shouts: "He crossed out your move! Use a different one!")*
> **SAGE (mid-battle):** {PLAYER}, I'll cover you! GO!
> **SAGE (mid-battle, if Sage's Echo faints):** I'm still here! I'm STILL HERE!
> **THE EDITOR (at half HP):** You fight like... ~~like him~~ ...Enough.
> **THE EDITOR (if you win):** ...Impossible. Two children. Two ~~little~~ stubborn children.
> **THE EDITOR (if you lose):** *(This battle can't be lost. If the player's team all faint, Grandpa throws a Honey Bun, everyone gets half HP, and the battle goes on. "Not on my bakery's street!")*

*(The Editor staggers. Grandpa has come in behind them. The Editor's red pen slips, and the corner of his mask catches on it. The mask falls and clatters on the white floor.)*
> *(Under the mask: an older man. Grey hair. Tired eyes. A kind face that has forgotten how to be kind.)*
> *(Grandpa's rolling pin drops.)*
> **GRANDPA:** ...Edmund?
> **EDMUND:** Wren.
> **GRANDPA:** Edmund. It's you. It's really... where have you BEEN?
> **EDMUND:** Looking. For forty years. You know what I was looking for.
> **GRANDPA:** Ed, this isn't you. You fixed things. You never broke them.
> **EDMUND:** I'm not breaking things, Wren. I'm ~~breaking~~ opening a door.
> **EDMUND:** When every Realm is blank, the seal breaks. And Hush comes home.
> **GRANDPA:** Ed. Please. Whatever told you that...
> **EDMUND:** I've ~~missed~~ ...Goodbye, Wren.
> *(He snatches the mask, presses it back on, and is the Editor again. White light pours down. When it fades, he's gone. The grunts scramble out after him.)*

*(As the light fades, color floods back into the village. The dome fills in blue. The bakery sign reads "RISE & SHINE" again. Outside, villagers unfreeze mid-sentence. The Professor gasps and sits down hard.)*
> **PROFESSOR:** ...the ARCHIVE! Is the archive... oh. Oh, hello. Why is everyone staring?
> **PROFESSOR:** I was a sketch, wasn't I. I could hear everything. It was very drafty.
> **SAGE:** Professor!
> *(Sage hugs her. Then, embarrassed, pretends it was a hug for {RIVAL_STARTER}, who was on their head anyway.)*
> **PROFESSOR:** Footnote! Gertrude! Look, the Ink from the village came back into her too!
> *(The bookshelf is full color again. Books float back to their places. One lands on the Professor's head.)*

*(Later. The bakery, at night. Grandpa, the player, Sage and the Professor at a flour-dusted table. A loaf of rye sits untouched in the middle.)*
> **GRANDPA:** I owe you the rest of that story. The part I left out.
> **GRANDPA:** Hush wasn't like other Echoes. Edmund found it as an egg. Out in the Margin.
> **GRANDPA:** Nobody had ever seen its kind. Not in any of the six Realms. Not in any book.
> **PROFESSOR:** An unknown species? Wren, why didn't you ever tell me?
> **GRANDPA:** Because of how it left. The night of our fight, there was a storm. A big one.
> **GRANDPA:** We were camping on the hill above the village. I was packing up to stomp home.
> **GRANDPA:** Then a red light came down from the clouds. And a phone rang. Up there, in the sky.
> **GRANDPA:** Hush flew up toward it. Like something was calling. And the clouds closed.
> *(The kids' rhyme plays softly, just a music-box version: "Don't look up when the red light gleams...")*
> **GRANDPA:** Edmund always said Hush went "up there." To the seventh Realm. The sealed one.
> **GRANDPA:** Where Quillion locked away the stories too scary to finish.
> **PROFESSOR:** Wren... that's the rhyme. That's a campfire tale.
> **GRANDPA:** I know, Odessa. I never knew what to believe. I still don't.
> **GRANDPA:** But Edmund believed it. And I wasn't there when he needed someone to believe him.
> **GRANDPA:** Now he thinks if every Realm goes blank, the seal breaks. And he gets Hush back.
> **{PLAYER} chooses:**
> - "We'll stop him." → **GRANDPA:** "Stop him, yes. But sprout... don't hate him. Please."
> - "Could he be right?" → **GRANDPA:** "Maybe. But you don't open one door by burning down every house."
> **GRANDPA:** Something's been whispering to him. I heard it in his voice. That's not my Ed.

*(Sage stands up suddenly, chair scraping.)*
> **SAGE:** {PLAYER}. I gotta say something. And you can't interrupt. Or make a face.
> **SAGE:** I've been a jerk. The whole time. Since the Lab.
> **SAGE:** Every time you won, I acted like you stole something from me.
> **SAGE:** You didn't. I was just scared. That I'm the boring one. That my story's just the sidekick part.
> **SAGE:** I don't want to be Edmund and Mr. Wren. Forty years of sorry. No way.
> **SAGE:** So. Sorry. Now. Early. Before it gets stale. Like... bread. Mr. Wren, help me.
> **GRANDPA:** That was perfect, kid. Don't touch it.
> **{PLAYER} chooses:**
> - "Apology accepted." → **SAGE:** "Cool. Cool cool cool. I'm gonna go be cool somewhere else now."
> - "You were a little bit of a jerk." → **SAGE:** "A LITTLE bit? ...Okay, fair. Thanks for the 'little.'"
> **PROFESSOR:** Here. Gilded Ink. For both of you. You've earned it twice over.

**Result:** gets 3 Gilded Inks. Sets `INTERLUDE_2_DONE`, `EDMUND_KNOWN`. Gertrude is restored. Grandpa keeps a loaf of rye on the shelf from now on. Hub side quest PRO-S01 unlocks.

*Built in the game 2026-11-30 (`game/js/interludes.js`): runs from the Rift Gate at 4 shards. Changes for the game: the double battle is a tag battle (Sage's Echo attacks after each of your turns and can be knocked out), levels follow the Realm ladder (the Editor's team is Lv 79 to 81, Sage's Lv 77 to 78), and PRO-S01 is not built yet.*

---

### PRO-M08: Interlude III, "Six Lights in the Margin"
**Type:** Main (Interlude)
**Where:** the Rift Gate, then the Margin   **Trigger:** `SHARDS` = 6   **Needs:** `INTERLUDE_2_DONE`
**Reward:** flag `EDITOR_HAS_SHARDS`; the Cutting Room opens

*(Pageturner, forced call.)*
> **PROFESSOR:** {PLAYER}! The Lorebook! Is yours glowing? Mine's glowing! Everything's glowing!
> **PROFESSOR:** All six Taleshards are safe. All six at once. That's never happened. Ever!
> **PROFESSOR:** Come to the Rift Gate. Footnote: bring Sage. Bring snacks. Bring everyone!

*(The Rift Gate at night. Grandpa, the Professor and Sage are there. The six Taleshard Echoes in the player's bag rise into the air on their own: pink, red, black-and-white, gold, green, dark blue.)*
> **PROFESSOR:** The Taleshard Echoes! They're resonating with the real ones, in all six Realms!
> *(Six beams of colored light shoot out into the Margin. Where they cross, the white blankness folds open, like a page being turned. A huge door of light appears, floating in the Margin.)*
> **SAGE:** Plot twist... is that a DOOR?
> **PROFESSOR:** A door in the Margin! I've read about this! I think! Footnote: I'm not sure!
> **GRANDPA:** ...I don't like this. Doors that open by themselves usually have someone waiting.

*(The music cuts. A slow clap echoes from the Margin.)*
> **THE EDITOR:** Bravo. Bra~~vo~~.
> *(He floats down on a strip of white paper, mask on, red pen glowing.)*
> **THE EDITOR:** Six Taleshards, all recovered. All glowing at once. All in one ~~place~~ beam.
> **THE EDITOR:** Do you know how long I tried to find them myself? Years.
> **THE EDITOR:** The Index Page showed me where they were. It did not show me how to ~~take~~ wake them.
> **THE EDITOR:** Only an Echoweaver the Realms trust can do that. So I let you.
> **SAGE:** You... LET us?
> **THE EDITOR:** Every Admin who fought you. Every Taleshard you ~~saved~~ carried. I needed you to win.
> **THE EDITOR:** Thank you, {PLAYER}. You have been an excellent ~~hero~~ courier.
> *(He raises the red pen. The six beams bend toward it. In all six Realms, far away, the real Taleshards tear free and fly through the Margin into his hand.)*
> **PROFESSOR:** NO! He's pulling the real ones! Out of the Realms!
> **GRANDPA:** Ed! EDMUND! Stop this!
> **THE EDITOR:** ~~Wren~~ ...I'm sorry. Truly. I am.
> *(He steps through the door of light. It begins to close.)*
> **{PLAYER} chooses:**
> - "After him!" → **SAGE:** "Right behind you! We're doing this TOGETHER, remember?"
> - "Sage, wait for me!" → **SAGE:** "Waiting! Waiting! ...Okay, we've waited. GO!"
> **GRANDPA:** Sprout! The Realms will start to fade without their Taleshards. You don't have long!
> **GRANDPA:** Bring them back. And bring HIM back, if you can.
> *(The player and Sage jump through just before the door seals.)*

**Result:** sets `EDITOR_HAS_SHARDS`. While this flag is on, the six Realms show a "fading" filter (colors slowly paler) and NPCs there comment on it. Leads into PRO-M09.

---

### PRO-M09: "The Cutting Room"
**Type:** Main (dungeon)
**Where:** The Cutting Room (inside the Margin)   **Trigger:** continues from PRO-M08   **Needs:** `EDITOR_HAS_SHARDS`
**Reward:** 6 Admin rematch wins; 1 Master Ink found in the dungeon; flag `CUTTING_ROOM_CLEARED`

**Dungeon overview:** The Cutting Room is the Editor's hideout: a huge, endless editing room built in the Margin. Floors are giant white pages. Film strips and paper ribbons hang from the dark ceiling. Six "cut" rooms branch off a central reel, each shaped like a scrap of an Admin's Realm (a torn dojo, a cardboard city, a smeared cartoon set, a cracked marble temple, a corrupted pixel level, a foggy fake forest). Each room has a puzzle and an Admin. Defeating all six opens the Final Cut.

**Puzzle rule:** each room has white "cut" paths that vanish. The player uses the {LEAD}'s Realm move or pushes ink pots onto blank tiles to draw them back in.

**Healing:** Sage stays at the central reel and heals the team between rooms ("Sage's Rest Stop. Patent pending.").

> **SAGE:** This place is creepy. And I'm saying that as a person who loves creepy.
> **SAGE:** Six doors. Six Admins. I can feel them. Can you?
> **SAGE:** I'll stay at the center and guard the way out. Patch you up between rounds.
> **SAGE:** Don't argue! You're the one the Realms trust. I'm the one with snacks.
> **REDACTOR GRUNT (blocking the first hall):** Halt! No one passes without... uh... a pass.
> **REDACTOR GRUNT:** You don't have a pass? ...Honestly I don't either. Go ahead.

*(Admin rematch teams. Levels: 24+SEALS for the first Echo and up by 1 for each Echo after, cap 52. The Realm files have each Admin's first teams.)*

*(Reformed Admins: by the time `SHARDS` = 6, Kage (SAK-M06), Smudge (TOO-M06) and Shush (HOL-M06) have already changed sides. Their rooms hold a **Redacted Copy** instead: a flat, blank-paper double the Editor cut from their old uniforms, saying their old lines. After the copy falls, the real Admin arrives to help. Null, Oblivia and Undo are still Redactors here and fight in person.)*

#### Room 1: Redacted Kage (the torn dojo)
> **REDACTED KAGE:** You again. The friendship kid.
> **REDACTED KAGE:** You know what friendship got me? Nothing. A blank. Like everything here.
> **REDACTED KAGE:** One more duel. One-on-one. No helping.
> **BATTLE:** Redacted Kage (Shinobix, Kagetsune, Tsukikage, Titanframe)
> *(The copy flutters apart into blank paper. A puff of smoke. The real Kage drops from the ceiling beams, navy scarf, no uniform.)*
> **KAGE:** ...That was me. The old me. The one nobody picked.
> **KAGE:** You beat it. Good. I never want to see it again.
> **KAGE:** Go. I'll guard Sage at the center. That's what rivals do. ...We still have a rematch in Sakuraden.

#### Room 2: Admin Null (the cardboard city)
> **ADMIN NULL:** AH. The meddler arrives. Let me tell you of my GRAND design. It all began when I was
> **{PLAYER} chooses:**
> - "Let's just battle." → **ADMIN NULL:** "INTERRUPTED. AGAIN. You are the WORST audience!"
> - "Go on, I'll listen." → **ADMIN NULL:** "...Really? No one has ever... ahem. It began on a dark and stormy... oh, let's just battle, I'm too emotional."
> **BATTLE:** Admin Null (Cowlord, Symbiax, Cackleyena, Markomega)
> **ADMIN NULL (if you win):** Defeated mid-monologue. The story of my LIFE.
> **ADMIN NULL:** ...The boss never listens to my speeches either. Maybe I'm on the wrong side.
> **ADMIN NULL (if `CAP_NULL_REFORMING`):** You listened, back in Capeworth. Nobody else ever did. ...I think I'm already on the other side.

#### Room 3: Redacted Smudge (the smeared cartoon set)
> **REDACTED SMUDGE:** Don't make a joke. Don't you dare make a joke.
> **{PLAYER} chooses:**
> - "Why did the eraser cross the road?" → **REDACTED SMUDGE:** "...STOP IT." *(Behind the set, someone snorts.)*
> - *(Stay silent.)* → **REDACTED SMUDGE:** "Good. Silence. Finally."
> **BATTLE:** Redacted Smudge (Contraptor, Whirlspin, Vaultduck, Absorbo)
> *(The copy crumples like a bad drawing. A small, rusty laugh comes from behind the set. The real Smudge peeks out, grinning.)*
> **SMUDGE:** ...Hee. Was I really that grumpy? Don't answer that.
> **SMUDGE:** Go get him. I'll be at the center telling Sage jokes. Badly. On purpose.

#### Room 4: Admin Oblivia (the cracked temple)
> **ADMIN OBLIVIA:** Old stories. Old rules. Old gods telling everyone what to do.
> **ADMIN OBLIVIA:** The Editor promised a world with no old stories. No rules. Freedom.
> **ADMIN OBLIVIA:** But he stole the Taleshards. Even I can see that's just a new rule. His.
> **BATTLE:** Admin Oblivia (Chainfang, Anubix, Wisdomhelm, Lunarch)
> **ADMIN OBLIVIA (if you win):** You fight with honor. I'll give you that. Grudgingly.
> **ADMIN OBLIVIA:** Perhaps the old stories are not chains. Perhaps they're... roots.

#### Room 5: Admin Undo (the corrupted level)
> **ADMIN UNDO:** Okay okay okay, this time I've got a cheat code. Infinite health. Ha!
> *(Pop-up: "CHEAT DETECTED. Cheat removed. Have a nice day.")*
> **ADMIN UNDO:** WHAT? Even the GAME is against me?
> **BATTLE:** Admin Undo (Mazemaw, Stackit, Craftitan, Pelletron)
> **ADMIN UNDO (if you win):** RAGE QUIT! I'm... I'm rage quitting! *(Undo does not leave.)*
> **ADMIN UNDO:** ...There's no quit button in here. Fine. GG. Good game. Ugh.

#### Room 6: Redacted Shush (the foggy fake forest)
> **REDACTED SHUSH:** Nothing to see here. Nothing at ALL. Especially not in the dark.
> **REDACTED SHUSH:** No more mysteries. No more shadows. Only answers.
> **BATTLE:** Redacted Shush (Spinechupa, Mothmaw, Plesiosovran, Reanimator)
> *(The copy blanks out. A single flashlight clicks on in the fog. Okay, two. The real Shush, in his trench coat.)*
> **SHUSH:** Nothing to see here. Just me. The real one. I came to help.
> **SHUSH:** Why is it so DARK in this room? Can I... can I walk out with you? It's really dark.
> *(Shush follows the player back to the central reel and sits next to Sage, who offers him a snack.)*

**Any Admin (if you lose):** *(The player wakes at Sage's Rest Stop.)* **SAGE:** "Hey. Hey! You're back. Try again. I believe in you. Loudly."

*(After all six:)*
> *(The six cut rooms fold shut like closing books. A seventh door opens at the end of the central reel. A red light flickers inside.)*
> **SAGE:** That's it. That's where he is. The Final Cut.
> **SAGE:** I'm coming. Don't say no. I'll carry your bag. I'll cheer. I'll... I'm coming.
> **{PLAYER} chooses:**
> - "Together." → **SAGE:** "Together. Like I said in the bakery. I meant it."
> - "Somebody has to guard the exit." → **SAGE:** "Ugh. You're right. FINE. But I'm cheering so loud you'll hear it through the door."

*(Found in the dungeon: **Master Ink** in a hidden ink-pot room in Room 3. "A Master Ink! It can't miss. Save it for something special.")*

**Result:** sets `CUTTING_ROOM_CLEARED`. Sets `ADMIN_XXX_REMATCH` for each Admin (other files can use these). Kage, Smudge and Shush had already reformed in their Realms (Redacted Copies here); Null's lines are softer if `CAP_NULL_REFORMING`; Oblivia is redeemed after this (PAN-S09); Undo starts over at "try 201" afterwards (RES, after `INTERLUDE_3_DONE`). Leads into PRO-M10.

---

### PRO-M10: "Final Cut"
**Type:** Main (boss)
**Where:** The Final Cut (the heart of the Cutting Room)   **Trigger:** enter the seventh door   **Needs:** `CUTTING_ROOM_CLEARED`
**Reward:** the six Taleshards returned, the Index Page, Erazor freed, flag `INTERLUDE_3_DONE`

*(A round room of white paper under a giant film projector. The six Taleshards float in a ring above the Editor. Below them, chained in ribbons of red ink, crouches a huge pink-and-grey eraser beast. Everything behind it is erased to blank white. Crumbs swirl around it like snow. Erazor.)*
> **THE EDITOR:** You beat all six of them. Of course you did. You always ~~win~~ ...you always do.
> **THE EDITOR:** Do you know what this is? Erazor. The Eraser of Toonvale.
> **THE EDITOR:** Its rival draws. It erases. A perfect balance. I ~~borrowed~~ took it from Toonvale long ago.
> **THE EDITOR:** With six Taleshards and the Eraser, I can blank every Realm at once.
> **THE EDITOR:** And the seal will break. And Hush will ~~come home~~ ...come home.
> **{PLAYER} chooses:**
> - "Hush wouldn't want this." → **THE EDITOR:** "You never ~~met~~ knew Hush. You don't get to say what it wants."
> - "Grandpa misses you." → **THE EDITOR:** *(A long silence.)* "...Wren bakes rye on Thursdays. Did you know that? He did, once." *(His voice breaks.)* "Enough."
> **THE EDITOR:** Erazor. ~~Please~~ Erase them.
> *(Erazor roars. It sounds less angry than hurt.)*

> *(Special rule: "OUTLINE TIMER." Every 3 turns, Erazor erases the outline of one of the player's Echoes in the party. An erased Echo can't be switched in until a teammate uses any Toon or Radiant move, or the player uses an Ink on it from the bag (it isn't caught; it just re-draws it). If every party member is erased at once, the battle is lost.)*
> *(The Editor sends out his Echoes one at a time, and Erazor fights in every 3rd turn as a "guest" attacker that can't be targeted until the Editor's last Echo is down.)*
> **BATTLE:** The Editor (Cowlord Lv 28+SEALS, Tsukikage Lv 28+SEALS, Barbfiend Lv 29+SEALS, Ragnarow Lv 29+SEALS, Symbiax Lv 30+SEALS, then **Erazor** Lv 30+SEALS) *(cap 55)*
> **THE EDITOR (first Echo down):** You fight like Wren. Stubborn. ~~Kind~~ Stubborn.
> **THE EDITOR (third Echo down):** Why won't you just ~~stop~~ let me finish?
> **THE EDITOR (sends out Erazor, chains glowing):** Erazor. Everything. ~~Now~~ Now!
> **SAGE (from the doorway, if outside, or beside the player):** {PLAYER}! Its chains! The red ink! Hit the CHAINS!
> *(When Erazor's HP falls under half, the red ink chains crack. Erazor's eyes clear. It turns its head and looks at the Editor.)*
> **THE EDITOR (if you win):** No. No, no, no. I was so ~~close~~ ...
> **THE EDITOR (if you lose):** *(The player wakes at Sage's Rest Stop with the Final Cut door still open. "He's still in there. Go again. You've got this.")*

*(Erazor's chains snap. It rises to its full height and lets out a long, deep, rumbling sound, like a giant sigh of relief. It erases the chains themselves. Then it gently rubs out the red ink circle that holds the six Taleshards.)*
> *(The Taleshards spin free. One by one, they shoot away into the Margin, each trailing its color: pink, red, black-and-white, gold, green, dark blue. Back to their Realms.)*
> **THE EDITOR:** No... wait... COME BACK!
> *(Erazor turns toward him. For a moment it looks like it will erase him. It doesn't. It just turns its back on him.)*
> **THE EDITOR:** ...Even you.
> *(A golden page flutters out of his coat and drifts down to the player's feet. The Index Page.)*
> **THE EDITOR:** Keep it. I don't need a map anymore. I know where I'm going.
> *(He looks up. Far, far above, past the projector, past the ceiling, there is a tiny red light.)*
> **THE EDITOR:** Tell Wren... ~~nothing~~ ...tell him the rye was always too dry.
> *(He raises the red pen, cuts a slit in the air, and steps through it into the Margin. The slit seals. He's gone.)*

> *(Erazor lowers its huge head to the player. Crumbs drift down like snow.)*
> **ERAZOR:** *(A low rumble. It nudges the player gently with one rubbery corner.)*
> *(It looks toward the Margin, toward Toonvale. Then back at the player. Then it fades out of sight in a swirl of crumbs, back home.)*
> *(Lorebook pop-up: "Erazor has returned to Toonvale. It may now be met there.")*

*(Back in Prologue Village, at dawn. Grandpa, the Professor and the six Realms' colors are all back. Sage and the player walk out of the Rift Gate. Sage is holding Shush's hand; Shush is wearing Sage's hoodie and hiding in it.)*
> **PROFESSOR:** The Taleshards are home! All six! The Realms are already coloring back in!
> **PROFESSOR:** And the INDEX PAGE! Oh, my sweet golden map! Gertrude, look who's back!
> **GRANDPA:** Sprout. Did you see him?
> **{PLAYER} chooses:**
> - "He got away." → **GRANDPA:** "He always was quick. ...Did he say anything?"
> - "He said the rye was too dry." → *(Grandpa laughs, then wipes his eyes.)* **GRANDPA:** "That old so-and-so. He's still in there."
> **GRANDPA:** Thank you. Both of you. You did what I couldn't. You kept looking.
> **SAGE:** Uh. So. This is Shush. He helped. He's scared of the dark and also of everything. Can he stay the night?
> **PROFESSOR:** A former Redactor Admin? In MY village? ...Of course he can. Footnote: there's a spare room.
> **ADMIN SHUSH:** ...Thank you. Nothing to see here. Just... grateful.

**Result:** sets `INTERLUDE_3_DONE`. Clears `EDITOR_HAS_SHARDS` and `INDEX_STOLEN`. Sets `ERAZOR_FREE` (Erazor's Pact can now be attempted in Toonvale). Shush visits the village on his nights off (he is Pinecrook's Night Guide in Hollowmere, HOL-N). The remaining Admins scatter; Realm files show Kage, Smudge, Null, Oblivia and Undo in their new lives.

**Shush in the village (after INTERLUDE_3_DONE):**
> **SHUSH:** I'm Pinecrook's Night Guide now. On nights off, I help at the Healing Inn here.
> **SHUSH:** Nurse Comfort leaves the lights on for me.
> **SHUSH:** Nothing to see here. Just a former villain folding towels. It's nice.

---

> **Built in the game (2026-11-30, `game/js/interludes3.js`):** PRO-M08 to PRO-M10 as written, scaled to the Realm ladder (Admins Lv 92 to 95, the Editor 94 to 96, Erazor 97). Kage's rematch is a one-Echo duel against Kagetsune. Erazor's Outline Timer never rubs out your last benched Echo and holds at most two.

## 5. Act 3: The Grand Anthology

> **Built in the game (2026-11-30, `game/js/anthology.js`):** PRO-M11 to PRO-M21 as written, with levels moved up the ladder: Sage Lv 95 to 97, Akari 95 to 97, Steele 95 to 97, Reel 96 to 98, Selene 96 to 98, Player Zero 97 to 99, Barrow 97 to 99, Lexa 98 to 100, the post-credits Editor 96 to 98. Losing to a Champion sends you to the Lobby but keeps your place in the book. The credits are a page-turning Lorebook scene; the title screen gets a red SEVEN REALMS stamp after them.

**Getting there:** with `SEALS` = 24 and `INTERLUDE_3_DONE`, the Rift Gate shows a new path: a white road straight up through the Margin to **the Grand Anthology**, a tower shaped like a giant standing book, its pages forming six halls and a seventh at the top. Healing and an Ink Shop are at the base (the Anthology Lobby). Once the player enters the Champion halls, they can't leave until they win or lose (classic league rules).

### PRO-M11: "My Story"
**Type:** Main (final rival battle)
**Where:** the Grand Anthology gate   **Trigger:** approach the gate   **Needs:** `SEALS` = 24, `INTERLUDE_3_DONE`
**Reward:** 5,000 coins, flag `RIVAL_FINAL`

*(The gate: two giant stone bookends. Sage sits on the steps, pen behind one ear, scribbling in a small notebook. {RIVAL_STARTER} sits next to them, in its final form.)*
> **SAGE:** Hey, {PLAYER}. Took you long enough. Plot twist: I got here first. For once.
> **SAGE:** Twenty-four Seals. Both of us. Can you believe that?
> **SAGE:** You know what I've been writing? My story. The whole thing. Since the Lab.
> **SAGE:** I kept waiting for the part where it stops being boring. Where I become Lexa.
> **SAGE:** And then in the Cutting Room, guarding that door, I figured it out.
> **SAGE:** It was never boring. I lost. I got back up. I said sorry. I made a friend out of a villain.
> **SAGE:** That's not Lexa's story. It's not yours either.
> **SAGE:** My story's not boring. It's MINE.
> **{PLAYER} chooses:**
> - "It's a great story." → **SAGE:** "It IS, right? And it needs a big final battle. You know what's coming."
> - "I always knew it." → **SAGE:** "You did. You really did. ...Ugh, don't make me cry before the battle."
> **SAGE:** One more. Our last rival battle. Before you go in there and win the whole thing.
> **SAGE:** No holding back. I'll know if you do. And I'll be SO mad.
> **SAGE:** Ready? Plot twist: I'm gonna win.
> **BATTLE:** Sage (Spindash Lv 58, Mythdane Lv 58, Wisdomhelm Lv 59, Kaizotter Lv 59, Cowlord Lv 60, {RIVAL_STARTER} final form Lv 62)
> *(Sage's Echoes have nicknames: Spindash is "Zoomies," Mythdane is "Sir Snacks," Wisdomhelm is "Professor Hoot Jr.," Kaizotter is "Cap'n Splash," Cowlord is "Mr. Brooding.")*
> **SAGE (last Echo out):** Okay, buddy. Since the circle in the air. Let's finish it right.
> **SAGE (if you win):** ...Yeah. Yeah, okay. That's fair. That was AMAZING.
> **SAGE (if you win):** I'm not even mad. Okay, I'm a little mad. But mostly proud.
> **SAGE (if you lose):** I... won? I won! I WON! Okay. Okay. Go heal up and come back.
> **SAGE (if you lose):** You're still going in there. I'll be right here. I'm not going anywhere.
*(If the player loses, they heal at the Lobby and can challenge Sage again. Sage must be beaten to enter.)*

*(After winning:)*
> **SAGE:** Go in there and win. Then come out and tell me everything.
> **SAGE:** And {PLAYER}? When you get to the top... Lexa's going to be there.
> **SAGE:** Beat her for me. No. Wait. Beat her for YOU. That's the whole point.
> *(Sage stands aside. The giant bookends slide open.)*

**Result:** sets `RIVAL_FINAL`. The Champion halls open.

---

### PRO-M12: "The Grand Anthology"
**Type:** Main
**Where:** Anthology Lobby   **Trigger:** enter   **Needs:** `RIVAL_FINAL`
**Reward:** none

> **ANTHOLOGY USHER, MR. MARGINALIA:** Welcome, Echoweaver, to the Grand Anthology.
> **MR. MARGINALIA:** Six Realm Champions. Six chapters. Then the Grand Champion. No breaks.
> **MR. MARGINALIA:** Once you begin, the book does not close until you finish it. Or it finishes you.
> **MR. MARGINALIA:** ...That sounded scarier than I meant. You'll just be sent back to the Lobby.
> **ANTHOLOGY INK CLERK:** Last chance for supplies! Complete Tea! Revive Quills! Buns? No buns. Sorry.
> **LOBBY NURSE:** Rest here first. Every chapter's harder than the last.

---

### PRO-M13: Chapter One, Shogun Akari (Sakuraden)
**Type:** Main (Realm Champion)
**Where:** the Cherry Hall (pink pillars, falling petals)   **Needs:** enter
**Reward:** flag `CHAMP_1`

> **SHOGUN AKARI:** ...! So. You are the one who walked every Realm.
> **SHOGUN AKARI:** In Sakuraden, we say a battle is a conversation between hearts.
> **SHOGUN AKARI:** Then let us speak loudly. Show me your spirit, Echoweaver!
> **SHOGUN AKARI:** ...!
> **BATTLE:** Shogun Akari (Tsukikage Lv 60, Seraphine Lv 60, Solbuccan Lv 61, Gattaigon Lv 61, Soulrend Lv 62, Zenkaiyo Lv 62)
> **SHOGUN AKARI (if you win):** ...Magnificent. My heart heard yours. It was loud.
> **SHOGUN AKARI:** Go on. Five more chapters. I will be cheering. Dramatically.
> **SHOGUN AKARI (if you lose):** Your spirit flickered. Rekindle it, and return.

### PRO-M14: Chapter Two, Commissioner Steele (Capeworth)
**Type:** Main (Realm Champion)
**Where:** the Skyline Hall (rooftop set, a signal light in the sky)   **Needs:** `CHAMP_1`
**Reward:** flag `CHAMP_2`

> *(Caption box: "MEANWHILE, AT THE TOP OF THE TOWER...")*
> **COMMISSIONER STEELE:** At ease, Echoweaver. I've read your file. All of it.
> **COMMISSIONER STEELE:** In Capeworth, being a hero isn't a cape. It's showing up. Every time.
> **COMMISSIONER STEELE:** You've shown up for six Realms. Now show up for this.
> **BATTLE:** Commissioner Steele (Vigilbat Lv 61, Chaosjest Lv 61, Cowlord Lv 62, Markomega Lv 62, Spectacurach Lv 63, Omnihound Lv 63)
> **COMMISSIONER STEELE (if you win):** *(Caption: "AND SO, THE COMMISSIONER STOOD DOWN.")*
> **COMMISSIONER STEELE:** Fine work. Chaosjest's in my reform program, by the way. Doing great.
> **COMMISSIONER STEELE (if you lose):** Regroup. Every hero loses one. What matters is the next one.

### PRO-M15: Chapter Three, Director Reel (Toonvale)
**Type:** Main (Realm Champion)
**Where:** the Studio Hall (a sound stage; the floor changes from black-and-white to color)   **Needs:** `CHAMP_2`
**Reward:** flag `CHAMP_3`

> **DIRECTOR REEL:** QUIET ON SET! Lights! Camera! *(BONK!)* Ow. Who put a boom mic there?
> **DIRECTOR REEL:** Kid, I've directed every cartoon since the first frame flickered.
> **DIRECTOR REEL:** You know the secret to a great ending? You never see it coming. Ha-cha!
> **DIRECTOR REEL:** AND... ACTION!
> **BATTLE:** Director Reel (Contraptor Lv 62, Mythdane Lv 62, Oceanspong Lv 63, Fortunquack Lv 63, Supergeniote Lv 64, Animagnus Lv 64)
> **DIRECTOR REEL (if you win):** CUT! Print it! That's a wrap! *(A tiny anvil lands on his foot. ZONK!)*
> **DIRECTOR REEL:** Worth it. Go on, star. Your next scene's waiting.
> **DIRECTOR REEL (if you lose):** Take two! Everybody gets a take two!

### PRO-M16: Chapter Four, High Archon Selene (Pantheos)
**Type:** Main (Realm Champion)
**Where:** the Hall of Columns (floating marble, clouds below)   **Needs:** `CHAMP_3`
**Reward:** flag `CHAMP_4`

> **HIGH ARCHON SELENE:** Welcome, traveler. The old stories speak of heroes who climb.
> **HIGH ARCHON SELENE:** They do not speak of heroes who stop halfway. Let us see which you are.
> **HIGH ARCHON SELENE:** Also: someone gave me a Pageturner. It keeps calling my aunt. Please win quickly.
> **BATTLE:** High Archon Selene (Ragnarow Lv 63, Cernunnox Lv 64, Moonelixa Lv 64, Palladion Lv 65, Scalesoul Lv 65, Allthunder Lv 66)
> **HIGH ARCHON SELENE (if you win):** The scales have weighed your heart. It is light, and it is strong.
> **HIGH ARCHON SELENE:** Climb on. And... if you see my aunt, tell her I didn't mean to call nine times.
> **HIGH ARCHON SELENE (if you lose):** Even heroes of legend fell before they rose. Rest. Return.

### PRO-M17: Chapter Five, Player Zero (Respawn Reach)
**Type:** Main (Realm Champion)
**Where:** the Arcade Hall (a giant cabinet screen; the floor is a level select)   **Needs:** `CHAMP_4`
**Reward:** flag `CHAMP_5`

> *(Pop-up: "BOSS INCOMING. Did you save? You can't save. Good luck!")*
> **PLAYER ZERO:** Sup. I'm Player Zero. First player. Ever. Every high score is mine.
> **PLAYER ZERO:** Speedrun, no-hit, blindfolded. Done all of it. So this is kinda a tutorial for me.
> **PLAYER ZERO:** Just kidding. You're the final boss of MY run. GLHF.
> **BATTLE:** Player Zero (Boostgolin Lv 65, Arcadivore Lv 65, Bedrockon Lv 66, Tetramax Lv 66, Courageko Lv 66, Legendcap Lv 67)
> **PLAYER ZERO (if you win):** ...GG. Actual GG. New high score. It's not mine. Weird feeling.
> **PLAYER ZERO:** One more boss after the next one. Don't forget to... oh right. You can't save. Ha.
> **PLAYER ZERO (if you lose):** Respawn and retry, noob. ...Respectfully.

### PRO-M18: Chapter Six, Old Man Barrow (Hollowmere)
**Type:** Main (Realm Champion)
**Where:** the Fog Hall (pine trees, a campfire, a lantern in the mist)   **Needs:** `CHAMP_5`
**Reward:** flag `CHAMP_6`

> *(Fog rolls over the floor. An old man sits by a campfire in a plaid coat.)*
> **OLD MAN BARROW:** Pull up a log, young'un. Let me tell you a story.
> **OLD MAN BARROW:** Fella once walked into the fog lookin' for monsters. Swore he'd find 'em all.
> **OLD MAN BARROW:** He found 'em. Turns out the monsters were lookin' for him too. To make friends.
> **OLD MAN BARROW:** I swear I saw it! ...That fella was me. Now let's see what YOU found.
> **BATTLE:** Old Man Barrow (Plesiosovran Lv 66, Infernohorn Lv 67, Nightchupa Lv 67, Omenmoth Lv 67, Prometheon Lv 68, Gigantopith Lv 68)
> **OLD MAN BARROW (if you win):** Well, I'll be. That's a story I'll tell 'til I'm a legend myself.
> **OLD MAN BARROW:** Up those stairs is the Champion. She's... got a heavy heart, that one. Be kind.
> **OLD MAN BARROW (if you lose):** Fog gets everybody once. Come back when it clears.

### PRO-M19: The Last Chapter, Grand Champion Lexa
**Type:** Main (Grand Champion)
**Where:** the Top Page (a round room at the top of the tower; the walls are open pages; the sky is above)   **Needs:** `CHAMP_6`
**Reward:** the Hall of Stories entry, flag `CHAMPION`

*(Lexa stands with her back to the player, looking out at the six Realms below, each a colored island in the Margin. She still wears the grey coat.)*
> **LEXA:** Sage beat you once. In the Library. On the first day.
> **LEXA:** They told me. In a letter. Three pages about that battle.
> **LEXA:** They never write to me. They wrote to me about you.
> *(She turns around.)*
> **LEXA:** I was hard on Sage. I know. When I was fifteen, I walked the Realms alone.
> **LEXA:** I got lost in Hollowmere. Nearly erased in Respawn Reach. Nobody came.
> **LEXA:** I didn't want Sage to be alone like that. So I tried to make them stop.
> **LEXA:** But they weren't alone. They had you. I didn't see it.
> **{PLAYER} chooses:**
> - "Sage is amazing." → **LEXA:** "I know. I've always known. I just never said it."
> - "Tell Sage that." → **LEXA:** "...I will. After this. Promise."
> **LEXA:** Now. You walked every Realm. So did I. One Echo from each, on my team.
> **LEXA:** Six Realms. One story each. Let's see whose story is stronger.
> **LEXA:** Don't hold back. Sage would never forgive either of us.
**Lexa's team (one Echo from each Realm):**
| Echo | Realm | Type | Lv |
|---|---|---|---|
| Lochleviath | Hollowmere | Tide/Dread | 68 |
| Vortexx | Toonvale | Gale/Toon | 68 |
| Duskwarden | Capeworth | Shadow/Cape | 69 |
| Worldmaw | Pantheos | Frost/Divine | 69 |
| Hyperolin | Respawn Reach | Gale/Radiant | 69 |
| Kyubirai (her first partner, sent out last) | Sakuraden | Shadow/Spirit | 70 |

> **BATTLE:** Grand Champion Lexa (Lochleviath Lv 68, Vortexx Lv 68, Duskwarden Lv 69, Worldmaw Lv 69, Hyperolin Lv 69, Kyubirai Lv 70)
> **LEXA (first Echo down):** Good. Again.
> **LEXA (fourth Echo down):** *(A small smile. The first one.)* ...You're enjoying this.
> **LEXA (last Echo out):** Kyubirai. My first partner. We walked every Realm. Show them.
> **LEXA (if you win):** ...
> **LEXA (if you win):** I lost. It's been a long time. I forgot it doesn't feel bad. Not like this.
> **LEXA (if you win):** You're the Grand Champion, {PLAYER}. Your story is the one they'll tell.
> **LEXA (if you lose):** Not yet. But close. Closer than anyone. Come back.

*(Sage bursts through the doors at a run, way too fast, and has to grab a column to stop.)*
> **SAGE:** Did you WIN? You won! You WON! I heard it from the stairs! WRENNY!
> *(Sage hugs the player so hard {RIVAL_STARTER} falls off their head. Then Sage sees Lexa.)*
> **SAGE:** ...Hey, Lex.
> **LEXA:** Sage. Your letter was three pages.
> **SAGE:** ...You read it?
> **LEXA:** Eleven times. *(She finally takes the grey coat off and drapes it over Sage's shoulders.)*
> **LEXA:** I'm proud of you. I should have said it a long time ago.
> **SAGE:** ...Plot twist. *(Sage's voice cracks.)* I'm not crying. It's dusty in here.
> **LEXA:** It is very dusty. *(It is not dusty.)*

> **MR. MARGINALIA:** Grand Champion {PLAYER}. Please step to the Hall of Stories.
> *(A glowing book opens. {PLAYER} and the whole party are drawn onto its page in ink, then in color. The page turns, and the credits begin.)*

**Result:** sets `CHAMPION`. Leads into PRO-M20.

---

## 6. Credits and the post-credits scene

### PRO-M20: "The End?"
**Type:** Main (credits)
**Where:** the Hall of Stories   **Trigger:** continues from PRO-M19   **Needs:** `CHAMPION`
**Reward:** none

*(The credits play as pages of the player's Lorebook turning. Each page is a moment from this save file: the starter pedestal, the first Seal from `FIRST_REALM`, each Taleshard, the double battle with Sage, Erazor's chains breaking, the Top Page. Over the pages, short lines of text fade in and out:)*

> *Every story people love leaves an echo.*
> *This one started in a bakery.*
> *It walked through cherry blossoms and comic-book skies,*
> *through cartoons, temples, pixel hills and foggy pines.*
> *It lost sometimes. It got back up.*
> *It made a rival into a partner, and a villain into a friend.*
> *It belongs to {PLAYER}. And to {STARTER}.*
> *And to everyone who helped write it.*

*(The real staff credits roll here. Between sections, short cameo scenes play:)*
> *(Grandpa Wren pins a newspaper to the bakery wall: "LOCAL SPROUT IS GRAND CHAMPION." He has pinned it next to the old photo.)*
> *(Professor Inkwell slides the Index Page back into its case and pats Gertrude.)*
> *(The Story Stones kids act out the final battle. Pip insists on being Lexa. Tansy is {STARTER}.)*
> *(Kage, in Sakuraden, challenges a stranger to a friendly duel. Both bow.)*
> *(Smudge, in Toonvale, slips on a banana peel and laughs out loud.)*
> *(Shush, at his Night Guide booth in Pinecrook, leaves a night-light on.)*

*(The last page shows the words:)*
> **THE END**
*(Hold for three seconds. Then the "E" in END smudges. A drop of red ink runs down the page.)*

**Result:** leads straight into PRO-M21. (The game saves first: "Your story has been saved.")

---

### PRO-M21: "The Seven Realms"
**Type:** Main (post-credits)
**Where:** the Grand Anthology, the Top Page, then the sky   **Trigger:** after PRO-M20   **Needs:** `CHAMPION`
**Reward:** Night Ferry Ticket, flag `CREDITS_DONE`

*(The Top Page, at night. Storm clouds have rolled in over the Margin. Sage and Lexa are talking by the open wall. Thunder. Every light in the tower goes red, then white.)*
> **SAGE:** Uh. Is that part of the ceremony? Lex? Is that part of the...
> **LEXA:** No.
> *(White paper strips swirl in through the open pages. The Editor steps out of them. His suit is torn. His mask is cracked down the middle. The red pen glows brighter than ever.)*
> **THE EDITOR:** Congratulations, Grand ~~Champion~~ ...Champion.
> **THE EDITOR:** The whole world is watching the Anthology tonight. Every story, looking here.
> **THE EDITOR:** All that attention. All that ~~love~~ power. In one place.
> **THE EDITOR:** It is enough. Enough to cut one last line. Straight up.
> **LEXA:** {PLAYER}. He's going to use the Anthology itself. Stop him.
> **SAGE:** We're with you. Both of us. Go!
> **THE EDITOR:** I don't need to win, {PLAYER}. I just need you to ~~stop me~~ ...try.
> **BATTLE:** The Editor (Cowlord Lv 70, Tsukikage Lv 70, Nightchupa Lv 71, Symbiax Lv 71, Ragnarow Lv 72)
> *(No Erazor this time. When an Echo of his faints, a whisper plays, not his voice: a soft, deep giggle under the music.)*
> **THE EDITOR (at his last Echo):** Do you hear it? It's been talking to me for years. It says Hush is waiting.
> **THE EDITOR (if you win):** Yes. Yes, that's ~~enough~~ ...that's enough.
> **THE EDITOR (if you lose):** *(This battle can't be lost. If the team faints, Lexa steps in: "Get up. I've got you." Everyone revives with half HP.)*

*(The Editor stumbles back to the edge of the open wall. He's smiling under the cracked mask.)*
> **THE EDITOR:** You did exactly what I needed. Again. Every eye in the Realms. On this tower.
> **THE EDITOR:** One beam of story. Pointed ~~down~~ up.
> *(He stabs the red pen into the floor. A pillar of red light bursts up through the Top Page, into the storm, straight through the clouds.)*
> **SAGE:** {PLAYER}! The clouds! They're... OPENING!
> **THE EDITOR:** Six lands below... and ONE ABOVE.
> **THE EDITOR:** I'm coming, Hush. I'm ~~sorry~~ coming.
> *(He steps into the beam. It lifts him up and up, a white shape shrinking into the red, until he's gone.)*
> **LEXA:** EDMUND! *(Too late.)*

*(The camera tilts up. The storm clouds tear open like paper. Behind them, under a huge red moon, something rises: a cluster of floating islands, rope bridges swaying, and on the highest one a tall, old movie palace. Its marquee sign flickers on, bulb by bulb.)*
> *(Movie-trailer voice, deep and echoing:)*
> **NARRATOR:** IN A WORLD... where six Realms were all there was...
> **NARRATOR:** ...one story waited above the storms. Sealed. Forgotten. Unfinished.
> **NARRATOR:** Until tonight.
> *(The marquee sign finishes lighting: **NOW SHOWING**.)*
> *(Every Lorebook in the tower flips open on its own. The seventh tab, blank for the whole game, fills in with blood-moon red: **THE MIDNIGHT MARQUEE**.)*
> *(Pop-up: "A new Realm has appeared in your Lorebook.")*
> **SAGE:** The rhyme. The RHYME. It was REAL. Pip is going to be unbearable.
> **LEXA:** ...The red light over the village. All those stormy nights. It was always there.

*(The title screen logo appears on top of the scene. A hidden seventh symbol on it lights up. The subtitle "The Six Realms" crackles like a scratched film. The "Six" is crossed out in red, ~~Six~~, and rewritten:)*
> **TALEBORN: THE SEVEN REALMS**
*(For the rest of this save file, the title screen shows the new subtitle and the seventh symbol.)*

*(A deep horn sounds from the sky. Out of the clouds sails a ghostly airship with tattered sails, lanterns glowing green. It docks at the open wall of the Top Page with a creak. The name on its side: THE NIGHT FERRY.)*
> **LEXA:** {PLAYER}. Wait.
> *(Lexa takes something from her coat pocket. A worn paper ticket, edged in red.)*
> **LEXA:** Years ago, when I won the Anthology, an old man in the Lobby gave me this.
> **LEXA:** He said, "For when the Champion after you needs it." I thought he was confused.
> **LEXA:** I've kept it for six years. I never knew why. Now I do.
> **LEXA:** It's yours. You're the Champion. And you're the one who finishes stories.

**Got the Night Ferry Ticket!**

> **SAGE:** Edmund's up there. With whatever was whispering to him.
> **SAGE:** You're going. I can see it on your face. Plot twist: so is everyone you love.
> **LEXA:** Go home first. Tell your grandfather. He deserves to be there.
> **LEXA:** And {PLAYER}... *(she almost smiles)* ...thank you. For being there for Sage. When I wasn't.
> *(Fade out on the Marquee, glowing red above the storm.)*

**Result:** gets the **Night Ferry Ticket**. Sets `CREDITS_DONE`. The Night Ferry is now docked at the Grand Anthology (Top Page). The Midnight Marquee opens (see `08_MIDNIGHT_MARQUEE.md`). The player wakes up in their bed above the bakery, with all village lines switched to their `CREDITS_DONE` versions. (On the first Ferry ride, Sage stows away: see MAR-M01.)

**Post-game return home (first time):**
> **GRANDPA:** Sprout. I saw it. The whole village saw it. That red light.
> **GRANDPA:** He went up there, didn't he. After Hush.
> **{PLAYER} chooses:**
> - "I'm going after him." → **GRANDPA:** "Not without me, you're not. Forty years I waited. I'm done waiting."
> - "Will you come?" → **GRANDPA:** "Try and stop me. I'll pack rye. He'll complain it's dry."
> **GRANDPA:** When you find him, call me on the Pageturner. I'll come running. Slowly. But running.

---

## 7. Hub services for evolution

### PRO-E01: "The Bindery"
**Type:** Evolution (move tutor)
**Where:** the Bindery, Bakery Lane   **Trigger:** talk to Old Spine   **Needs:** `PROLOGUE_DONE`
**Reward:** teaches moves for evolution (2,000 coins per lesson; first lesson free)

*(A crooked workshop full of glue pots, presses and stacks of half-bound books. Old Spine is a thin old man with half-moon glasses and very straight posture.)*
> **OLD SPINE:** Stitch it, glue it, press it, done. That's bookbinding. That's life.
> **OLD SPINE:** Echoes are stories too. Sometimes a story needs a new page sewn in.
> **OLD SPINE:** I can bind a move into an Echo's story. If it's the right kind of story.
> **OLD SPINE:** First one's free. After that, two thousand coins. Glue isn't cheap. Full stop. Ha! I stole Dot's line.
> **{PLAYER} chooses:**
> - "Teach a move." → *(open the tutor list)*
> - "What can you teach?" → **OLD SPINE:** "The rare ones. The moves that change an Echo, not just help it."
> - "Never mind." → **OLD SPINE:** "Pages wait. They're good at it."

| Move | Type | Who can learn it | Why it matters |
|---|---|---|---|
| **Clone Dance** | Shadow | Kunikit line | **Kagetsune** Ascends to Hakuretsu when it knows Clone Dance |
| **Bubble Blow** | Tide | Spongelet line | **Soakster** Ascends to Bubblebod when it knows Bubble Blow |
| **Repulse Beam** | Volt | Tinkerbeetle line | **Armorantle** Ascends to Repulsor when it knows Repulse Beam |
| **Rev Up** | Metal | Sawlet line | **Chainsnout** Ascends to Leatherhide after **using Rev Up 30 times**. Taught any time (the Sawlet line lives in the Marquee) |
| **Mind Spark** | Mind | Any Mind-type Echo, plus the Cindrel line | A Mind move. **Mindflare** Ascends to Phoenixa at max Bond while it knows a Mind move |
| **Calm Focus** | Mind | Any Mind-type Echo, plus the Cindrel line | A second Mind-move option (raises Focus and Will) |

*(If the Echo can't learn the move:)*
> **OLD SPINE:** Wrong binding. That move won't stick to that story. Like glue on butter.

*(After teaching Clone Dance:)*
> **OLD SPINE:** Two shadows from one. Watch that fox close. It'll want to show you something.
*(After teaching Bubble Blow:)*
> **OLD SPINE:** Bubbles. Sticky work. Never mind the floor.
*(After teaching Repulse Beam:)*
> **OLD SPINE:** Built from the palms out. That beetle's going to want to fly now.
*(After teaching a Mind move to the Cindrel line:)*
> **OLD SPINE:** A firebird with a thinking mind. Now it just needs to love you. Ask Wren how it's doing.

*(Rev Up counter, if a Chainsnout is in the party:)*
> **OLD SPINE:** Let me hear that engine... Rev Up used [X] times. Thirty's the magic number.
*(At 30 or more:)*
> **OLD SPINE:** Thirty! That boar's ready. Next time it levels, mind your eyebrows.

**Result:** Clone Dance, Bubble Blow, Repulse Beam, Rev Up, Mind Spark and Calm Focus can always be learned here. (Sakuraden, Toonvale and Capeworth have their own tutors too; the Bindery is the backup.)

---

### PRO-E02: "Swapsies at the Gate"
**Type:** Evolution (trade NPC)
**Where:** Barter Bea's cart, beside the Rift Gate   **Trigger:** talk to Barter Bea   **Needs:** `PROLOGUE_DONE`
**Reward:** trade evolutions without a second player; three fixed trades

*(A brightly painted cart stacked with crates, bells and a sign: "SWAPSIES! THERE & BACK!" Barter Bea is a round woman in a patchwork coat with a hat full of feathers.)*
> **BARTER BEA:** Swapsies! Fair and square, there and back, Bea's the name!
> **BARTER BEA:** No friends to trade with? No shame! Half my customers are Echoes' grandmas.
> **{PLAYER} chooses:**
> - "Round-Trip Trade." → *(see below)*
> - "What are you swapping?" → *(fixed trades)*
> - "Bye, Bea." → **BARTER BEA:** "Bye-bye! Swap you later!"

**Round-Trip Trade** (counts as a trade for evolution):
> **BARTER BEA:** Lend me an Echo. I trade it through the Margin to my cousin and back.
> **BARTER BEA:** It travels, it sees the world, it comes back. Same Echo. Just... upgraded, maybe!
> **BARTER BEA:** Two hundred coins for the ticket. Cousins don't work for free.
*(The player picks an Echo. Bea puts it in a glowing crate and kicks it into the Rift Gate. A moment later, the crate bounces back.)*
> **BARTER BEA:** Back again! Look at that. It's thinking about changing...
*(If the Echo can Ascend by trade, the Ascension plays now.)*

| Echo | Ascends to | Through |
|---|---|---|
| Repulsor | **Markomega** | Round-Trip Trade ("a tech upgrade") |
| Lineclear | **Combotron** | Round-Trip Trade |

*(If it can't Ascend:)*
> **BARTER BEA:** Nope, same as ever! But it had a lovely time. It brought you a postcard. *(It did not.)*

**Fixed trades** (once each):
| Bea wants | You get | Nickname | Bea's line |
|---|---|---|---|
| Pixcube | Duckat | "Penny" | "This duck counts coins in its sleep. Inspiring!" |
| Hootlet | Ottskip | "Skipper" | "Owl for an otter? Swapsies! Alphabetical, even. Almost." |
| Fawnling | Mothlet | "Fuzz" | "Fuzz loves lamps. Keep it away from the Inn at night. It sulks." |

---

### PRO-E03: "Warm Bread and Butter"
**Type:** Evolution (Bond checker)
**Where:** Rise & Shine Bakery counter   **Trigger:** talk to Grandpa, choose "Check Bond"   **Needs:** `PROLOGUE_DONE`
**Reward:** shows the {LEAD}'s Bond; once a day, a free **Butter Roll** (a treat that raises Bond)

> **GRANDPA:** Let's have a look at {LEAD}. Come here, you. Let me smell your story.
> *(He leans in. {LEAD} sniffs him back.)*

| Hearts | Grandpa says |
|---|---|
| 0 | "Hmm. Still cold dough, this one. Give it time. Walk together. Share a snack." |
| 1 | "A little warmth there. Like the oven just clicked on." |
| 2 | "It likes you. It'd never admit it. Typical teenager." |
| 3 | "That's a good, steady rise. It trusts you, sprout." |
| 4 | "Oh, it's close. It follows you like crumbs follow a toddler." |
| 5 (max) | "That Echo loves you like warm bread loves butter." |

*(At max Bond, if the {LEAD} Ascends by Bond:)*
> **GRANDPA:** Feel that? It's ready to rise. Level it up and see what happens.
*(Bond Ascensions he helps with: Mewlet and Mochibun (max Bond); Mindflare (max Bond + a Mind move); and the max Bond + level lines: Pixmouse → Animagnus, Kaizotter → Solbuccan (Lv 55), Wisdomhelm → Palladion (Lv 52).)*

*(Special: if the {LEAD} is a Cracklette and its Bond is 0:)*
> **GRANDPA:** ...That doll's looking at me funny. It doesn't like you much, does it?
> **GRANDPA:** Funny thing. Some Echoes change when they're happy. That one might change when it's grumpy.

*(Free Butter Roll, once a day:)*
> **GRANDPA:** Here. A Butter Roll. Nothing says "I love you" like butter. Ask anyone.

---

### PRO-E04: "The Noticeboard"
**Type:** Evolution (calendar, weather and time hints)
**Where:** the Clocktower noticeboard, Quill Square   **Trigger:** examine the board   **Needs:** none
**Reward:** today's date, moon phase, weather in every Realm, and evolution hints

*(Elias the Clocktower Keeper pins up a fresh sheet at dawn every in-game day.)*

**The board always shows:**
> **NOTICEBOARD:** TODAY: [Day of the week], [Month] [Day]. Moon: [phase]. ([X] nights to full moon.)
> **NOTICEBOARD:** WEATHER: Sakuraden [x] · Capeworth [x] · Toonvale [x] · Pantheos [x] · Respawn Reach [x] · Hollowmere [x]
> **NOTICEBOARD:** TOMORROW: [one Realm's forecast, e.g. "Fog expected over Hollowmere."]
> **NOTICEBOARD:** SUNRISE [time] · DUSK [time] · MIDNIGHT bell rings at 12.

**Rotating hint notes (one new note each day, pinned by villagers):**
> *(Note from Fisher Juno:)* "Fog Friday? My cousin says loch Echoes LOVE fog. — J."
> *(Note from Elias:)* "Night owls! Some Echoes only change after dark. The bell tells you when."
> *(Note from the Professor:)* "Footnote! A full moon changes some moon-hares. Check the moon line above."
> *(Note from a Pantheos traveler:)* "Blizzards up north in Pantheos this week. Wolves howl in them."
> *(Note from a Pantheos traveler:)* "Thunderstorms in Pantheos! Young rams go wild for them."
> *(Note from Farmer Brisket:)* "Up at dawn? So's the forest. Some antlers grow at sunrise."
> *(Note from Mrs. Bramble:)* "Dusk is when the jackal pups get restless. You didn't hear it from me."
> *(Note from Postie Pell:)* "Windy days in Toonvale! Hold on to your hats. And your little devils."
> *(Note from Rowan:)* "THE CALENDAR SAYS IT'S FRIDAY. FRIDAY. FRIIIDAY. (Mom says that's not a hint.)"

**After CREDITS_DONE, the board adds a Marquee line:**
> **NOTICEBOARD:** MIDNIGHT MARQUEE: [Night/Day]. Days since last red moon: [X]. Next Friday night: [date]. Halloween: [X] days away.
> *(Note in shaky handwriting, from Tansy:)* "If you got a cursed tape, count 7 days. If you got a clown frog, count 27. I'm not scared. — T."
> *(On Oct 31 the whole board is decorated with paper pumpkins:)* "HAPPY HALLOWEEN! Something with a pumpkin head is riding tonight."

**On stormy nights:**
> *(A note flutters on the board, unsigned:)* "Don't look up when the red light gleams."
> *(After CREDITS_DONE this note is replaced:)* "Looked up. Saw a ship. 10/10 would look again. — Wick."

**Result:** the board supports every time, moon, weather and calendar Ascension: night, dusk, dawn, midnight, full moon, fog, blizzard, thunderstorm, windy weather, snow, Friday night, Halloween, and the 7-day and 27-day counts.

---

## 8. Hub side quests

### PRO-S01: "Color Me Back"
**Type:** Side
**Where:** around Prologue Village   **Trigger:** talk to Mayor Tuck after Interlude II   **Needs:** `INTERLUDE_2_DONE`
**Reward:** 5 Fine Inks, Butter Roll x3

> **MAYOR TUCK:** Citizen! Most of the village colored back in. MOST.
> **MAYOR TUCK:** Five things are still blank. My heart can't take it. Neither can my speech notes.
> *(Five white spots to find: the Fountain's fish statue, Postie Pell's mail bag, a Story Stone, the Ink Shop sign, Granny Tallow's rocking chair. At each, the player picks a party Echo to "tell its story." Any Echo works; each spot plays a short line.)*
> *(Fish statue:)* *(Water sputters, then splashes. The fish statue is green again.)*
> *(Mail bag:)* **POSTIE PELL:** My letters have words again! Oh, sorry. That rhymed. No it didn't.
> *(Story Stone:)* **PIP:** Our stone! Now we can fall down properly again!
> *(Ink Shop sign:)* **DOT:** Sign's back. Business is back. Full stop.
> *(Rocking chair:)* **GRANNY TALLOW:** Back in my day, chairs didn't need saving. Thank you, dear.
> **MAYOR TUCK (finish):** The village is whole! I have prepared a speech. ...You're leaving. That's fine.

**Result:** sets `PRO_S01_DONE`.

### PRO-S02: "Seven Feathers"
**Type:** Side
**Where:** Granny Tallow, the Rift Gate, the Story Stones   **Trigger:** talk to Granny Tallow   **Needs:** `PROLOGUE_DONE`
**Reward:** Gilded Ink; a journal entry "The Seventh Feather"; after CREDITS_DONE, the rhyme's lost last verse

> **GRANNY TALLOW:** Back in my day, I counted the feathers on that Gate every morning. Seven.
> **GRANNY TALLOW:** Go count them, dear. Then come tell me what you think.
*(Examine the Rift Gate carving: six feathers glow faintly. The seventh, at the top, is carved but dark.)*
> *(Six of the feathers have a Realm's symbol. The seventh has a tiny crescent of red stone.)*
*(Visit the Story Stones on a stormy night. The kids are home. The red light flickers overhead. The stones' shadows point up.)*
> **GRANNY TALLOW:** You saw it. Good. Most people never look. Here, a bit of Gilded Ink for curious eyes.
> **GRANNY TALLOW:** Write it down. When the day comes, you'll want to know you noticed first.
*(After CREDITS_DONE, talk again:)*
> **GRANNY TALLOW:** It rose, didn't it. Then you've earned the last verse. My granny's granny's.
> **GRANNY TALLOW:** *"But one brave page can turn the night,*
> **GRANNY TALLOW:** *if the story's told by lantern light."*
> **GRANNY TALLOW:** Bring a lantern up there, dear. And bring your friends.

**Result:** sets `PRO_S02_DONE`. *(The seventh feather on the Rift Gate lights red after CREDITS_DONE.)*

### PRO-S03: "Grandpa's Delivery Round"
**Type:** Side (repeatable weekly)
**Where:** the Bakery, then around the village   **Trigger:** talk to Grandpa on a Saturday   **Needs:** `PROLOGUE_DONE`
**Reward:** Honey Buns x5, Butter Roll; +1 Bond for the {LEAD}

> **GRANDPA:** Saturday rounds! My knees say no. My customers say "where's my bread?"
> **GRANDPA:** Five deliveries. Hot bread waits for no one. Well. It waits. It just gets cold.
*(Deliver to: Mrs. Bramble (sourdough), Nurse Comfort (honey loaf), Old Spine (crusty roll), Hazel (cinnamon swirls), Fisher Juno (sandwich bread).)*
> **MRS. BRAMBLE:** You didn't hear it from me, but your grandpa puts extra raisins in mine.
> **NURSE COMFORT:** For the night shift. There, there, little loaf.
> **OLD SPINE:** Crusty. Like me. Stitch it, glue it, eat it, done.
> **HAZEL:** Sage's favorite! Don't tell Sage. They'll eat them all at once.
> **FISHER JUNO:** Bread for the ducks! And for me. Mostly for me.
> **GRANDPA (finish):** All five, and still warm? You're a natural, sprout. A Wren through and through.

**Result:** rewards once per in-game week.

### PRO-S04: "The Classic Comeback"
**Type:** Side (special)
**Where:** Prologue Village, near the Clocktower   **Trigger:** walk past the Clocktower after coming home from Sakuraden for the first time   **Needs:** `PROLOGUE_DONE` and `SAK_ARRIVED` (no Seal needed; owner 2026-11-30: he does not show up until the player has left home and come back)
**Reward:** Wickit, Kettlet, Sproutpaw and Zapfluff (level matched to your team, 5 to 18, one per win; the one you picked in the Lab joins for free), 400 coins per win

**Rory** is a cheerful teenage traveler with a teal cap, a green vest and an enormous backpack. He is a playful nod to the classic anime kid trainer, but an original character. He walked through a shimmering crack in the air in his own world and ended up here on the day of the attack.

> **RORY:** Whoa, hey! You're the Echoweaver who went through the Rift Gate! Everyone's talking about you!
> **RORY:** I'm Rory. Not from around here. Like, REALLY not from around here.
> **RORY:** I was walking home through the tall grass in my world, and there was this shimmery crack in the air. I stepped through and... boom. Here. Everybody calls the little guys "Echoes." Back home we called 'em something else.
> **RORY:** The day I landed, the sky was full of flying pages. And under your grandpa's porch I found four little sketches. Scared stiff.
> *(Wickit, Kettlet, Sproutpaw and Zapfluff peek out from behind his backpack, full color and a lot tougher than before.)*
> **RORY:** I had a bit of Ink, so I fixed 'em up. We've been training every day since. But they keep looking at the Lab. Like they were waiting for somebody.
> **RORY:** *(if the player picked one in PRO-M03)* Especially [TRIO_PICK]. Every time you walk by, it does a little hop.
> **RORY:** Tell you what. Beat one of them one-on-one, and it's yours. That's how we settle things where I'm from.
*(Pick which of the remaining ones to battle. Each is a 1-on-1 trainer battle against a Lv 18 Echo. Lose and you can try again any time.)*
> **RORY (battle intro):** I'm gonna be the best there ever... wait, wrong world. Just battle me!
> **RORY (after each win):** A deal's a deal. [NAME] picked you a long time ago, anyway.
> **RORY (all four):** That's all four! Wow. Okay. I think my story here's done. Maybe the next rift takes me home. Thanks, Echoweaver!

**Result:** each win gives that Echo (to the party, or the Lorebook's storage pages if the party is full). All four sets `PRO_S04_DONE` and Rory leaves.

| Line | Stage 1 | Stage 2 | Stage 3 | Types |
|---|---|---|---|---|
| Fire | Wickit (1697) | Candlizard (Lv 16) | Lanternagon (Lv 34) | Blaze, then Blaze/Radiant |
| Water | Kettlet (1700) | Kettlewhale (Lv 16) | Teaviathan (Lv 34) | Tide, then Tide/Metal |
| Grass | Sproutpaw (1703) | Gardenham (Lv 16) | Hamstead (Lv 34) | Verdant, then Verdant/Stone |
| Static | Zapfluff (1706) | Staticloud (Lv 16) | Lintning (Lv 34) | Volt, then Volt/Gale |

---

## 9. Pageturner contacts

The Pageturner rings at random while the player walks (not in battles or cutscenes). **Every call counts toward Ringeye's "10 phone calls" Ascension** (Ringeye → Shriekmask) if a Ringeye is in the party, so these hub calls work for it once the Marquee opens. Calls are picked from the list whose flag condition is true; the newest true condition wins.

### Grandpa Wren
**Call G1 (after PROLOGUE_DONE, SEALS 0 to 1):**
> **GRANDPA:** Sprout! Just checking you're eating. Are you eating? Eat something with crust.
> **GRANDPA:** The bakery's quiet without you. I've been talking to the dough. It doesn't talk back. Rude.

**Call G2 (SEALS ≥ 4):**
> **GRANDPA:** Four Seals! Mrs. Bramble told the whole village. Twice.
> **GRANDPA:** I put a tally on the wall by the oven. It's getting crowded. Keep it up!

**Call G3 (after INTERLUDE_1_DONE):**
> **GRANDPA:** How's Sage sound, when you talk? Really, I mean.
> **GRANDPA:** That kid's carrying a big sister on their back. Help 'em put her down sometimes.

**Call G4 (after INTERLUDE_2_DONE):**
> **GRANDPA:** I baked rye today. I always bake rye on Thursdays. Did you know that's why?
> **GRANDPA:** Ed loved it. Forty years, I never stopped. ...Silly. Anyway. Stay safe, sprout.

**Call G5 (after CREDITS_DONE, before the Marquee reunion):**
> **GRANDPA:** I've packed a bag. Rye, a sweater, my old Echoweaver badge. I'm ready when you are.
> **GRANDPA:** You call me the second you find him. The SECOND.

### Professor Inkwell
**Call P1 (after PROLOGUE_DONE):**
> **PROFESSOR:** {PLAYER}? It's me! The Professor! Inkwell! From the... yes, you know.
> **PROFESSOR:** Footnote: Inscribe everything! Each new species fills a Lorebook page. I want to read them!

**Call P2 (SHARDS ≥ 1):**
> **PROFESSOR:** You saved a Taleshard! Gertrude is thrilled. Well. Gertrude is a sketch. But in spirit.
> **PROFESSOR:** Keep its Taleshard Echo safe. Some Echoes like holding them. The Pebblox line LOVES them.

**Call P3 (SHARDS ≥ 5):**
> **PROFESSOR:** Five Taleshard Echoes! Is your Pebblox-line Echo holding them? Footnote! Five does something!
> **PROFESSOR:** And all six... I'll let you find out. I love a surprise. I hate them, actually. But I love them.

**Call P4 (after INTERLUDE_3_DONE):**
> **PROFESSOR:** The Index Page is back in its case. I check on it every hour. Every. Hour.
> **PROFESSOR:** The Anthology! You're so close. Footnote: please win. Gertrude has bet on you.

**Call P5 (after CREDITS_DONE):**
> **PROFESSOR:** The seventh tab! I've been reading it all night! It keeps adding pages by ITSELF!
> **PROFESSOR:** Fright-type Echoes, {PLAYER}. A whole new type! I owe a rhyme an apology. A big one.

### Sage
**Call S1 (after PROLOGUE_DONE, before INTERLUDE_1_DONE):**
> **SAGE:** {PLAYER}! Guess who just got a Seal? Me! Plot twist: it was easy. Don't check.
> **SAGE:** How many have YOU got? Don't answer. I'll assume less. Bye!

**Call S2 (SEALS ≥ 3, before INTERLUDE_1_DONE):**
> **SAGE:** Remember the race? First to four Seals in their Realm? I'm SO close. Are you? Ha!
> **SAGE:** Loser buys buns. Mr. Wren already said he'll give the winner a discount.

**Call S3 (after INTERLUDE_1_DONE):**
> **SAGE:** Hey. It's me. No reason. Just... checking in. The careful way.
> **SAGE:** {RIVAL_STARTER} says hi. It's on my head. It's always on my head. Okay. Bye.

**Call S4 (after INTERLUDE_2_DONE):**
> **SAGE:** Plot twist! I beat a Chapter Master with a double-team trick. I learned it from US!
> **SAGE:** We should do double battles more. When this is over. Like, every Saturday.

**Call S5 (after INTERLUDE_3_DONE):**
> **SAGE:** I'm heading to the Anthology. I'll wait for you at the gate.
> **SAGE:** Don't keep me waiting forever, Champ-to-be. I've got a speech prepared. It's good.

**Call S6 (after CREDITS_DONE):**
> **SAGE:** Lexa made breakfast. For me. Pancakes. They were awful. Best pancakes ever.
> **SAGE:** Go get Edmund back. And bring me a souvenir. Something spooky. Something cute. Both.

---

## 10. Evolution checklist (what the hub supplies)

*(In `ROSTER.md`, an "Evolves by" condition belongs to the stage that must meet it. "Kagetsune: knows Clone Dance" means Kagetsune Ascends to Hakuretsu.)*

| Echo | Requirement | Where/how in this file (mission ID) |
|---|---|---|
| Kagetsune → Hakuretsu | Knows Clone Dance | The Bindery move tutor (PRO-E01) |
| Soakster → Bubblebod | Knows Bubble Blow | The Bindery move tutor (PRO-E01) |
| Armorantle → Repulsor | Knows Repulse Beam | The Bindery move tutor (PRO-E01) |
| Chainsnout → Leatherhide | Use Rev Up 30 times | The Bindery teaches Rev Up and counts uses (PRO-E01) |
| Mindflare → Phoenixa | Max Bond + a Mind move | Mind Spark / Calm Focus at the Bindery (PRO-E01); Bond check and Butter Rolls (PRO-E03) |
| Repulsor → Markomega | Trade | Barter Bea's Round-Trip Trade (PRO-E02) |
| Lineclear → Combotron | Trade | Barter Bea's Round-Trip Trade (PRO-E02) |
| Mewlet → Ribbonette, Mochibun → Mortarabbit | Max Bond | Grandpa's Bond check, Butter Rolls (PRO-E03, PRO-S03) |
| Pixmouse → Animagnus, Kaizotter → Solbuccan, Wisdomhelm → Palladion | Max Bond + level | Grandpa's Bond check (PRO-E03) |
| Cracklette → Porcelurk | LOW Bond | Grandpa's Bond check warns at 0 hearts (PRO-E03) |
| Titanox → Gauntlord → Infinitox | Hold Taleshard Echoes from 5, then 6 Realms | The Professor explains Taleshard Echoes (PRO-N; calls P2, P3) |
| Nightpip, Shinobix, Ribbonette, Mortarabbit, Mazemaw, Mysterhound, Chupacabrix | Level at night | Noticeboard dusk time and the Clocktower bell (PRO-E04) |
| Duatpup (dusk); Grovestag, Featherwyrm (dawn); Nightmaroon, Porcelurk, Hauntstead (midnight) | Time of day | Noticeboard sunrise / dusk / midnight times (PRO-E04) |
| Lunarch → Moonelixa | Full moon | Noticeboard moon phase (PRO-E04) |
| Lochling (fog), Chainfang (blizzard), Bleatbolt line's Thundram and Stitchit (thunderstorm), Twisterdevil (wind), Huskling (snow) | Weather | Noticeboard Realm weather and forecast (PRO-E04) |
| Unstoppabear (Friday night), Hollowhead (Halloween) | Calendar | Noticeboard day of week and Marquee line (PRO-E04) |
| Tapehaunt (7 days), Carnivoad (27 days) | Day counts | Noticeboard Marquee line, Tansy's note (PRO-E04) |
| Ringeye → Shriekmask | 10 phone calls | Grandpa, Professor and Sage Pageturner calls all count (Section 9) |
| Erazor (Pact, not an Ascension) | Must be freed first | Freed in the Final Cut (PRO-M10), sets `ERAZOR_FREE` |

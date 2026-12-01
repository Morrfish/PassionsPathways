# TALEBORN — Realm 3: TOONVALE (code TOO)

*The Cartoon Realm. Signature type: Toon. Catching twist: The Chase.*
*First draft. Change names in `00_STORY_BIBLE.md` first, then here.*

---

## 1. Realm overview

Toonvale is the realm that grew from cartoons. It was drawn in order, like a history of animation:
the oldest part is flickery black-and-white, and every road you travel gets a little more colorful,
until the newest corner looks like a shiny modern animated movie.

**Toonvale starts in black and white.** From the moment the player steps through the Rift Gate, the
whole screen goes black-and-white with film grain and a soft projector flicker: the player, their
Echoes, the menus and every wild Echo on Whistle Lane. Only the opening areas (Inkspill Landing,
Gigglesburg, Whistle Lane) stay that way. The first real color the player sees is the single frame
when their lead Echo flashes into color at Inkspill Landing. Color pours back for good when the
player first walks into Technicolor Crossing, and each later area is more colorful than the last.

Everyone here knows they're in a cartoon. They step out of the frame, talk to the "audience,"
and bounce back from anything. An anvil to the head means a flat face for two seconds, then *BOING!*,
good as new. Nobody here is ever really hurt. That's the cartoon rule.

**What's wrong when you arrive:** Toonvale's two guardians are the Pen (**Inkara**) and the Eraser
(**Erazor**). A drawing needs both: one to draw, one to fix mistakes. But Erazor has been **missing**
for many years. Since then, Inkara's mistakes can't be erased, so Toonvale is full of little
permanent goofs: a crooked sun, a tree drawn upside down, a cloud with a typo. The locals call them
"Inkara's Oopsies" and love them anyway.

Now the Redactors have arrived. **Admin Smudge**, who has never laughed in his life, has launched
**Operation Straight Face**: steal every laugh in Toonvale. Inkara is powered by laughter. No laughs,
no Pen. No Pen, and the **Laughter Taleshard** is Smudge's for the taking.

### The map (oldest era to newest)

| # | Place | Era / look | What's there |
|---|---|---|---|
| 1 | **Inkspill Landing** | A giant tipped-over inkwell in the Margin | Arrival point from the Rift Gate. The Opening Title Card (hidden Crest spot) |
| 1b | **Inkdrip Trail** (arrival route) | Black-and-white hills of bouncing flowers | From Inkspill Landing to the Gigglesburg gate. Wild Echoes, four Challengers *(Layout rule 2026-11-29: see "Realm layout" at the end of this file.)* |
| 2 | **Gigglesburg** | 1930s black-and-white, film crackle, everything bounces to music | Town. Mayor Gigglesworth (C1), Gag Shop, Healing Inn, Ink Shop, the Laugh Track gramophone |
| 3 | **Whistle Lane** (route) | Black-and-white woods, trees that dance | Wild Echoes, trainers, first Chase |
| 4 | **Technicolor Crossing** | 1940s: color splashes in mid-road | Small town. The Bijou Cinema (Remaster Reel quest) |
| 5 | **Dustdevil Canyon** (route) | 1950s desert canyon roads, painted cliffs, signs that point both ways | Wild Echoes, trainers, Grit McGuffin, windy weather |
| 6 | **Cliffhanger Gulch** | A canyon town that hangs off a cliff edge | Town. The WACKO Factory: Professor Wackoff (C2). Post office |
| 7 | **Kelp Highway** (route) | Ride the WACKO Diving Bell down; 1990s bright colors | Underwater route, trainers |
| 8 | **Bubbleton** | Seafloor town, 1990s-2000s cartoon colors | Town. Captain Barnacle (C3), **Pineapple Reef** landmark, Coach Suds (Bubble Blow tutor) |
| 9 | **Mistwood Lane** (route) | 1970s mystery-cartoon fog, a van-shaped bus stop | Trainers, the Mystery Snack Club clubhouse |
| 10 | **Mistwhistle Village + Spookington Manor** | Haunted mansion with sliding bookcases | Madame Mystery (C4), secret passages |
| 11 | **Lightbox Studios** | The newest era: smooth 3D-movie shine | The Animation Studio. Director Reel (Realm Champion). Miss Pencilworth (Paragon quest). Under it: **The Grey Room** (Admin Smudge's hideout) |
| 12 | **Inkwell Spire** | A tower shaped like a fountain pen, high above Gigglesburg | Inkara's home and the Laughter Taleshard shrine. Beside it: the **Erasure Crater**, a perfectly blank white circle where Erazor used to sleep |

**Margin connection:** the Rift Gate in Prologue Village opens onto Inkspill Landing. After `TOO_SEAL_2`,
the Margin roads to Toonvale's two neighbors open there too (see file 01).

### Level scaling (use for every trainer and Master in this file)
> Listed levels assume Toonvale is the player's **first Realm**.
> **Real level = listed level + 3 × (SEALS − Toonvale Seals held)**, capped at Lv 65.
> When the bonus is +12 or more, swap any Stage I Echo for its Stage II, and Stage II for Stage III,
> but never past a stage that needs a special item.

### Flags used in this file
| Flag | Meaning |
|---|---|
| `TOO_ARRIVED` | First visit done |
| `TOO_LAUGHTRACK` | M02 done: Gigglesburg's laugh is back |
| `TOO_CHASE_TAUGHT` | The Chase tutorial done |
| `TOO_FACTORY_SAVED` | M03 done |
| `TOO_REEF_SAVED` | M04 done |
| `TOO_MANOR_SOLVED` | M05 done; Smudge has the Taleshard |
| `TOO_SHARD` | M06 done: Laughter Taleshard recovered (also SHARDS +1) |
| `TOO_SMUDGE_LAUGHED` | Smudge laughed (set in M06) |
| `TOO_SAGE_1`, `TOO_SAGE_2` | Sage scenes seen |
| `TOO_CREST_INKARA`, `TOO_PACT_INKARA` | Inkara's Crest found / Pact made |
| `TOO_ERAZOR_HOME` | Erazor has come home (needs `INTERLUDE_3_DONE`) |
| `TOO_CREST_ERAZOR`, `TOO_PACT_ERAZOR` | Erazor's Crest / Pact |
| `TOO_PARAGON_EGG` | Doodlet Egg received |
| `TOO_SNACKS` | Mystery Snacks collected (0 to 10; includes the 3 from Hollowmere's HOL-E02) |
| `TOO_LOSSES` | Grit's never-quit counter (0 to 10) |

---

## 2. Arrival

### TOO-M01: "Welcome to Toonvale, Folks!"
**Type:** Main
**Where:** Inkspill Landing → Gigglesburg   **Trigger:** first step through the Rift Gate to Toonvale   **Needs:** none
**Reward:** 5 Toon Ink, Town Map stamp, sets `TOO_ARRIVED`

> *(The screen fades in like an old film: a crackle, a flickering countdown, 3... 2... 1...)*
> *(Everything is black-and-white. A huge inkwell lies on its side. The path is a puddle of spilled ink.)*
> *(A cheerful tune plays on a tinny piano. The trees sway to it. One tree waves.)*
> **TREE:** Howdy-do!
> **{PLAYER}:** ...!
> **TREE:** Don't mind me, pal. I'm just background!
> *(A round, bouncy kid in a cap and suspenders skids in on the ink. ZWEEEP!)*
> **PIP NEWSREEL:** Extra! Extra! Read all about it! A stranger's come to Toonvale!
> **PIP NEWSREEL:** Name's Pip Newsreel, ace reporter. Mostly I just yell "Extra!"

**If `FIRST_REALM` is Toonvale:**
> **PIP NEWSREEL:** Hey, that's a Squeakit! A real Gigglesburg mouse! Welcome home, little fella!
> *({STARTER} does a happy hop. The film crackles. For one frame, {STARTER} goes in color.)*
> **PIP NEWSREEL:** Whoa! Did ya see that? Pal, I think you two are gonna be a real picture!
> **PIP NEWSREEL:** First time in a Realm, huh? Easy! Here, everything's funny and nothin' hurts.
> **PIP NEWSREEL:** Well... nothin' USED to hurt. Lately things've been kinda... grey.

**If `FIRST_REALM` is not Toonvale:**
> **PIP NEWSREEL:** And who's this? {STARTER}? Ooh, you're from out of town! Ya look so... SOLID!
> **PIP NEWSREEL:** Tip from a pro: here, you can't get hurt by gags. You just go *BOING* and bounce back.
> **PIP NEWSREEL:** Lately, though, the gags've been fallin' flat. And I don't mean pancake-flat.

> *(Pip pulls out a newspaper. The headline has a thick black bar across it.)*
> **PIP NEWSREEL:** See? Somebody's been redactin' my headlines! That's my best stuff!
> **PIP NEWSREEL:** C'mon, I'll take ya to Gigglesburg. The Mayor'll wanna shake your hand!
> **PIP NEWSREEL:** Careful, though. His hand buzzer packs a wallop.

> *(Gigglesburg. Round houses, a bandstand, a giant gramophone horn on top of Town Hall.)*
> *(Townsfolk stand around with blank faces. Nobody is laughing. A pie sits on a sill, un-thrown.)*
> **PIP NEWSREEL:** Something's wrong. The Laugh Track's stopped playin'!
> **PIP NEWSREEL:** That big horn plays the town's laughs every hour. It's our heartbeat!
> *(A tall, round man in a top hat and sash runs out of Town Hall, waving his arms.)*
> **MAYOR GIGGLESWORTH:** Disaster! Calamity! Catastrophe! And other big words!
> **MAYOR GIGGLESWORTH:** The Laugh Track reel has been STOLEN! Har-har-HOO... oh. I can't even laugh.
> **MAYOR GIGGLESWORTH:** Say, who's this? An Echoweaver? Oh boy, oh boy, oh boy!
> *(The Mayor grabs your hand. BZZZT! A hand buzzer. Nobody laughs. The Mayor sighs.)*
> **MAYOR GIGGLESWORTH:** See? Not even a chuckle. This town's in a real pickle.
> **MAYOR GIGGLESWORTH:** And not the funny kind of pickle. The sad, soggy kind.

> *(Up on the Town Hall roof, two figures in grey hoodies with black chest bars wrestle a film reel.)*
> **REDACTOR GRUNT:** Uh... you didn't see us. We're redacted.
> **REDACTOR GRUNT 2:** Dude. They can totally see us. We're on a roof.
> *(A third figure steps out of the shadow of the horn. Grey uniform, black ink smeared all over it.)*
> *(He has no smile. Not a frown either. Just a flat line, like someone drew it with a ruler.)*
> **ADMIN SMUDGE:** Gigglesburg. Population: annoying.
> **ADMIN SMUDGE:** I am Admin Smudge of the Redactors. This Realm is far too loud.
> **ADMIN SMUDGE:** Every joke, every gag, every "har-har-hoo." I'm collecting them all.
> **ADMIN SMUDGE:** And then I'll file them under "Never Again."
> **MAYOR GIGGLESWORTH:** You can't take a town's laughter! That's... that's just not funny!
> **ADMIN SMUDGE:** Correct. Nothing is.
> *(Smudge snaps his fingers. The grunts hop into a painted hole on the wall and vanish. FWOOMP!)*
> *(Smudge looks right at the "camera." A flat stare. Then he's gone too.)*
> **PIP NEWSREEL:** Did that guy just look at the audience? Only WE do that!
> **MAYOR GIGGLESWORTH:** Echoweaver! Would ya, could ya, PLEASE get our Laugh Track back?
> **{PLAYER} chooses:**
> - "Leave it to me!" → **MAYOR GIGGLESWORTH:** Hot diggity! Now THAT'S a hero's line!
> - "What's in it for me?" → **MAYOR GIGGLESWORTH:** A key to the city! It's a rubber key. It squeaks. *(squeak)*
> **MAYOR GIGGLESWORTH:** They ran off toward Whistle Lane. But those grunts are quick on their feet...
> **MAYOR GIGGLESWORTH:** You'll need a few tricks up your sleeve. Go see Gertie at the Gag Shop!
> *(The Mayor hands over a bundle of ink bottles shaped like smiling faces.)*

**Result:** gets 5 Toon Ink. Sets `TOO_ARRIVED`. The Gag Shop is marked on the map.

---

## 3. The catching twist

### TOO-M02: "Catch That Laugh!" (The Chase tutorial)
**Type:** Main
**Where:** Gigglesburg Gag Shop → Whistle Lane   **Trigger:** enter the Gag Shop after M01   **Needs:** `TOO_ARRIVED`
**Reward:** 3 Banana Peels, 1 Painted Tunnel, 1 Giant Magnet, 1 Falling Anvil, the Laugh Track reel, sets `TOO_CHASE_TAUGHT` and `TOO_LAUGHTRACK`

> *(The Gag Shop. Shelves of rubber chickens, whoopee cushions, springs and boxing gloves on sticks.)*
> *(A short, round lady in overalls pops up from behind the counter on a spring. BOI-OI-OING!)*
> **GAGSMITH GERTIE:** Welcome to the Gag Shop! Gertie's the name, gags are the game!
> **GAGSMITH GERTIE:** Whaddaya need, sugar? Squirting flower? Joy buzzer? Can of snakes?
> **GAGSMITH GERTIE:** ...Oh. The Mayor sent ya. About the Laugh Track. Yeah. Bad business.
> **GAGSMITH GERTIE:** Here's the thing about Toonvale, kid. Our Echoes RUN.
> **GAGSMITH GERTIE:** You can't just walk up to a cartoon. Cartoons are FAST. *ZIP!* Gone!
> **GAGSMITH GERTIE:** And those grunts? They grabbed a Pupyote to carry the reel. It's halfway to Tuesday.
> **GAGSMITH GERTIE:** So you need to catch 'em the Toonvale way. It's called... THE CHASE!
> *(A drumroll from nowhere. Gertie glares off-screen.)*
> **GAGSMITH GERTIE:** Thanks, Eddie. *(Off-screen: "You're welcome!")*

> **GAGSMITH GERTIE:** Rule one: some Toon Echoes take off runnin' when they see ya.
> **GAGSMITH GERTIE:** You'll see a dust cloud and little zoom lines. That's a runner.
> **GAGSMITH GERTIE:** Rule two: ya can't outrun 'em. Ya gotta OUT-GAG 'em!
> **GAGSMITH GERTIE:** Rule three: once they're stopped, they're dizzy. Seein' stars! Then you battle and Ink 'em.
> **GAGSMITH GERTIE:** And a dizzy Echo is easier to Inscribe. Bigger Rune Ring zone. Ya get a head start!
> *(Gertie lays four items on the counter, one by one.)*
> **GAGSMITH GERTIE:** The **Banana Peel**! Drop it in a runner's path. *WHOOP! SPLAT!* Classic.
> **GAGSMITH GERTIE:** Works on anything runnin' on the ground. Not on flyers or swimmers, though.
> **GAGSMITH GERTIE:** The **Painted Tunnel**! Paint it on a wall or a cliff. The runner dives in...
> **GAGSMITH GERTIE:** ...and gets stuck in the picture! Ya just pull 'em out. Great for the speedy ones.
> **GAGSMITH GERTIE:** The **Giant Magnet**! Point it and *KLANNNG!* Pulls in Metal Echoes...
> **GAGSMITH GERTIE:** ...or any Echo holdin' an item. Coins, gadgets, forks. Duckats LOVE their coins.
> **GAGSMITH GERTIE:** And the big one. The **Falling Anvil**. Stops anything. Flyers, swimmers, everything.
> **GAGSMITH GERTIE:** But ya gotta time it right. Watch the shadow on the ground get bigger...
> **GAGSMITH GERTIE:** ...then *BONK!* Flat as a pancake for two seconds, then *BOING!*, back to normal.
> **GAGSMITH GERTIE:** Nobody gets hurt. Cartoon rules. Just a bump and some birdies flyin' around.
> **{PLAYER} chooses:**
> - "Are you SURE nobody gets hurt?" → **GAGSMITH GERTIE:** Sugar, I've been anviled forty times. Look at me! I'm gorgeous!
> - "Can I drop one on you?" → **GAGSMITH GERTIE:** Ha! Everybody asks. Nope. Professional courtesy.
> **GAGSMITH GERTIE:** Here's a starter kit, on the house. More's on the shelf when ya need it.
> **GAGSMITH GERTIE:** And hey. Get our laughs back. A town without laughs is just... a town.

> *(Whistle Lane. Black-and-white trees bounce in rhythm. Far ahead, a dust cloud: zoom lines!)*
> *(A scrawny coyote pup with a bandaged nose is running, a film reel tied to its back.)*
> **REDACTOR GRUNT:** Run, little dog! Run like the wind! The boss wants that reel!
> **TUTORIAL PROMPT:** A runner! Pick a gag item from your bag and use it in its path.
> *(If the player uses a Banana Peel:)*
> *(The Pupyote steps on it. WHOOP! Legs spin. SPLAT! It lies there with stars circling its head.)*
> *(If the player uses the Falling Anvil:)*
> *(A shadow grows. The Pupyote looks up, holds up a tiny sign that says "uh-oh." BONK!)*
> *(It pops out flat as a pancake, then BOING! back to shape, dizzy and seeing stars.)*
> *(If the player uses the Painted Tunnel:)*
> *(The player paints a tunnel on a rock. The Pupyote dives in. THUD. Its tail sticks out of the painting.)*
> *(If the player uses the Giant Magnet:)*
> *(KLANNNG! The magnet yanks the fork out of Pupyote's paw, and the pup comes along with it.)*
> **BATTLE:** Wild Pupyote Lv 6 (dizzy: its Rune Ring zone starts bigger)
> **TUTORIAL PROMPT:** It's dizzy! Weaken it and use Ink. Or just win to get the reel back.
> *(After the battle, the Pupyote shakes itself and drops the reel.)*
> *(If the player Inscribed it:)* **PIP NEWSREEL:** Extra! Extra! New Echoweaver nabs speedy pup!
> *(If not:)* *(The Pupyote holds up a sign: "THANKS." Then it zooms off, waving.)*

> *(The two grunts come running back for the reel.)*
> **REDACTOR GRUNT:** Hey! That's our stolen property! We stole it fair and square!
> **REDACTOR GRUNT 2:** That's not how stealing works, Doug.
> **BATTLE:** Redactor Grunt (Duckat Lv 6, Spinnip Lv 7)
> **REDACTOR GRUNT (if you win):** Aw, nuts. The boss is gonna give me his flat look. It's the worst look.
> **REDACTOR GRUNT (if you lose):** Ha! Wait, we still don't have the reel. Why are we still here?
> **BATTLE:** Redactor Grunt 2 (Pupyote Lv 7, Squeakit Lv 7)
> **REDACTOR GRUNT 2 (if you win):** Okay, okay. Here's a secret: Smudge isn't mean. He's just... never laughed.
> **REDACTOR GRUNT 2:** Not once. Not even at a whoopee cushion. Gives me the creeps.
> *(The grunts run off. They try to dive into a painted hole. It's a real wall. CLONK.)*
> **REDACTOR GRUNT:** ...Ow. Okay, that one was kinda funny.

> *(Back in Gigglesburg. The Mayor threads the reel into the giant gramophone.)*
> *(A crackle. Then the horn plays a huge, warm wave of laughter. HA HA HA HA!)*
> *(The townsfolk crack up. Pies fly. Hats spin. The trees laugh. Even the ground giggles.)*
> **MAYOR GIGGLESWORTH:** HAR-HAR-HOO! There it is! The old har-har-hoo! I'm back, baby!
> **MAYOR GIGGLESWORTH:** You saved Gigglesburg's funny bone, pal! And mine!
> **MAYOR GIGGLESWORTH:** Now. As Mayor, I've also got a teensy other job...
> **MAYOR GIGGLESWORTH:** I'm the Chapter Master! Come see me at the Bandstand when you're ready!
> **PIP NEWSREEL:** Extra! Extra! Laughs return to Gigglesburg! Hey, this one's a real headline!

**Result:** sets `TOO_CHASE_TAUGHT` and `TOO_LAUGHTRACK`. The Gag Shop now sells gag items (Banana Peel 100, Painted Tunnel 300, Giant Magnet 400, Falling Anvil 600). Chapter Master C1 can be challenged.

> **Design note (The Chase):** Runners appear as dust clouds on routes. Every Toon-type Echo in Toonvale
> and about half of the others are runners. Flying and swimming runners can only be stopped with the
> Falling Anvil or the Painted Tunnel (painted on a sea rock or a cloud). A missed gag backfires on the
> player: the screen shows {PLAYER} flattened for one second, then *BOING!*, and the runner gets away.

---

## 4. The Chapter Masters

### TOO-C1: Mayor Gigglesworth, the Giggle Seal
**Type:** Chapter Master
**Where:** Gigglesburg Bandstand   **Trigger:** talk to the Mayor after M02   **Needs:** `TOO_LAUGHTRACK`
**Reward:** Giggle Seal, 1,200 coins, TM "Pie in the Face" (Toon), sets `TOO_SEAL_1`

**His story:** The Mayor has been Toonvale's oldest funnyman for "about ninety years, but who's counting?"
He's afraid his jokes are old-fashioned and that the colorful new towns think he's a has-been.
Before the battle, the player can sit with him at the bandstand.

> *(The Bandstand. Black-and-white streamers. The Mayor is practicing jokes on a duck. The duck isn't laughing.)*
> **MAYOR GIGGLESWORTH:** Why did the chicken cross the road? To get to the other... aw, he's heard it.
> **MAYOR GIGGLESWORTH:** Pal, can I tell ya somethin'? Off the record? Don't print this, Pip!
> **PIP NEWSREEL (from a bush):** I'm not here!
> **MAYOR GIGGLESWORTH:** Down in Bubbleton and the Studios, they've got COLOR. Fancy jokes. Smart jokes.
> **MAYOR GIGGLESWORTH:** Me? I've got a hand buzzer and a rubber chicken. Am I... old hat?
> **{PLAYER} chooses:**
> - "The classics never get old." → **MAYOR GIGGLESWORTH:** ...Ya mean it? Gee whillikers. That's swell of ya.
> - "Your rubber chicken is the best." → **MAYOR GIGGLESWORTH:** He's named Clucksworth. He'll be thrilled.
> - "Maybe a little old hat." → **MAYOR GIGGLESWORTH:** HA! Honest! I like that! An old hat is still a HAT!
> **MAYOR GIGGLESWORTH:** You know what? You're right. Everybody started somewhere. We started HERE!
> **MAYOR GIGGLESWORTH:** Every fancy cartoon down the road has a little black-and-white in its heart.
> **MAYOR GIGGLESWORTH:** Now! Let's see if YOU can take a joke! Places, everybody!
> *(A bandleader cartoon pops out of a tuba. A battle tune starts on a honky-tonk piano.)*
> **MAYOR GIGGLESWORTH:** Battle rules in my town: no frowning! First one to frown loses! Just kidding!
> **BATTLE:** Mayor Gigglesworth (Squeakit Lv 11, Pupyote Lv 11, Snackpup Lv 13)
> *(If the bonus is +12 or more: Toonmouse, Schemeote, Snackpup.)*
> **MAYOR GIGGLESWORTH (if you win):** HAR-HAR-HOO! Ya got me! Right in the funny bone!
> **MAYOR GIGGLESWORTH (if you lose):** Aw, don't make that face! Even I slip on a peel now and then. Try again!
> **MAYOR GIGGLESWORTH:** Here ya go, pal. The **Giggle Seal**! Don't worry, it doesn't squirt water.
> *(It squirts water. The Mayor laughs so hard he falls off the bandstand. CRASH. BOING.)*
> **MAYOR GIGGLESWORTH:** Okay, it squirts a LITTLE. It also lets your Echoes use **Cut** out here.
> **MAYOR GIGGLESWORTH:** Those cartoon hedges past Whistle Lane? Snip-snip! Off to Technicolor Crossing!
> **MAYOR GIGGLESWORTH:** And take this TM: Pie in the Face. Messy! Effective! Delicious!
> **MAYOR GIGGLESWORTH:** Oh, and pal? That Smudge fella. Did you see his face? Flat as a ruler.
> **MAYOR GIGGLESWORTH:** I've met a lotta grumps. But a fella who's NEVER laughed? That's sad, not scary.

**Result:** gets the Giggle Seal (+5 obedience cap; Cut in the overworld). Sets `TOO_SEAL_1`, `SEALS` +1.
*(Travel moves in Toonvale: Giggle = Cut, Backfire = Climb, Barnacle = Surf, Séance = Light. Any Seal whose move is already unlocked from another Realm gives 500 coins instead; the Seal still counts.)*
The cartoon hedges on Whistle Lane can be cut. Technicolor Crossing and Dustdevil Canyon open.

### TOO-M03 (Part 1): "Plot Twist in the Desert" (Sage)
**Type:** Main (rival)
**Where:** Dustdevil Canyon, the fork with two signs that both say "THIS WAY"   **Trigger:** first entry to Dustdevil Canyon   **Needs:** `TOO_SEAL_1`
**Reward:** 800 coins, 2 Fine Ink, sets `TOO_SAGE_1`

> *(The world has color now: orange cliffs, a blue sky painted with brush strokes.)*
> *(A cloud of zoom lines rushes past. Then a purple hoodie rushes past after it, yelling.)*
> **SAGE:** Get BACK here, you speedy little... AUGH!
> *(Sage chases a dust cloud straight off a cliff edge. They hang in midair. They look down.)*
> **SAGE:** Oh no. I know this gag.
> *(Sage holds up a tiny sign that says "help." Then falls. WHEEEEE... *poof*. A puff of dust far below.)*
> *(A moment later, Sage climbs back up the cliff, covered in dust, hair sticking straight up.)*
> **SAGE:** {PLAYER}! Don't. Say. ANYTHING.
> **{PLAYER} chooses:**
> - "Are you okay?!" → **SAGE:** Totally fine! This place has rules! Fall off a cliff, just get dusty!
> - *(Hold up a sign that says "10/10")* → **SAGE:** Wow. Wow! You're hilarious. A real comedian.

**If `INTERLUDE_1_DONE` is not set:**
> **SAGE:** Plot twist: I came to Toonvale too! Thought I'd catch a few Echoes before you got here.
> **SAGE:** But these things don't hold still! One of 'em painted a fake road. I walked into a WALL.
> **SAGE:** Whatever. I'm just warming up. Lexa caught, like, thirty in her first week. No biggie.
> **SAGE:** Anyway! You and me, right here. Winner gets bragging rights!

**If `INTERLUDE_1_DONE` is set but not `INTERLUDE_2_DONE`:**
> **SAGE:** ...Yeah. I'm doing okay. {RIVAL_STARTER}'s all colored in again. Mostly.
> **SAGE:** I figured a goofy Realm would cheer us up. Turns out you can't fall off a cliff sadly.
> **SAGE:** You just look sadly dusty. Which is worse.
> **SAGE:** Battle me? I need to know we're still... us. You know?

**If `INTERLUDE_2_DONE` is set:**
> **SAGE:** Plot twist! Partners in crime-fighting meet again! Well, partners in cliff-falling.
> **SAGE:** I've been training like crazy since the Blank Village. I'm not letting that happen again.
> **SAGE:** Show me what you've got, partner. Don't go easy. Seriously.

> **BATTLE:** Sage ({RIVAL_STARTER} Lv 17, Spinnip Lv 15, Kunikit Lv 15, Hootlet Lv 14)
> *(Scaled with SEALS like every battle in this file. If Sage's team has an Echo that shares a type with {RIVAL_STARTER}, swap it for Duckat.)*
> **SAGE (if you win):** Okay, okay, I'll admit it. That was a pretty good gag. Your WHOLE team is a gag.
> **SAGE (if you win):** That's a compliment! In Toonvale that's a compliment!
> **SAGE (if you lose):** HA! Plot twist! The dusty one wins! Go heal up, champ.
> **SAGE:** Hey, did you hear? Some grumpy Redactor's taking over the WACKO Factory.
> **SAGE:** In Cliffhanger Gulch. I'd check it out, but I've got a coyote to catch. It owes me a sandwich.
> *(Sage dashes off. Zoom lines. Then runs back.)*
> **SAGE:** Also, the sign on the left is the real road. The one on the right is painted. Trust me.

**Result:** sets `TOO_SAGE_1`.

### TOO-M03 (Part 2): "Crate Expectations"
**Type:** Main
**Where:** Cliffhanger Gulch → WACKO Factory   **Trigger:** enter Cliffhanger Gulch   **Needs:** `TOO_SEAL_1`
**Reward:** WACKO Diving Bell pass, Giant Magnet x2, sets `TOO_FACTORY_SAVED`

> *(Cliffhanger Gulch: wooden shacks bolted to a cliff face. One house hangs by a single nail.)*
> *(A huge factory sits at the top, its chimneys shaped like rockets. A sign: WACKO — "If It Backfires, It's Ours!")*
> *(But the chimneys are puffing grey smoke. And grey crates roll out on conveyor belts.)*
> **POSTMASTER PARCEL PETE:** Mail call! Mail call! Uh... where are my crates? These are all GREY!
> **POSTMASTER PARCEL PETE:** Normally the WACKO crates are full of rockets, springs, giant slingshots...
> **POSTMASTER PARCEL PETE:** Now they're all full of ERASERS. Big rubber ones. Who orders ten thousand erasers?
> **{PLAYER} chooses:**
> - "Redactors." → **POSTMASTER PARCEL PETE:** Oh, those grey hoodie kids? They tipped me a gum wrapper.
> - "A very nervous artist?" → **POSTMASTER PARCEL PETE:** Ha! That'd be a LOT of mistakes, pal.
> **POSTMASTER PARCEL PETE:** Professor Wackoff runs the place. Haven't seen him in days. Go check on him?

> *(Inside the WACKO Factory. Conveyor belts, pipes, a room full of springs going BOING BOING BOING.)*
> *(Redactor grunts are pouring Blackout Ink into a giant vat labeled "GAG GOO.")*
> **REDACTOR GRUNT:** Okay, so the boss says: no more rockets, no more springs. Only Erasers now.
> **REDACTOR GRUNT 2:** Can I keep one spring? For my desk? It's for... productivity.
> **REDACTOR GRUNT:** NO SPRINGS, Brenda.
> *(They spot {PLAYER}.)*
> **REDACTOR GRUNT:** Intruder! Quick, look busy! I mean, look scary!
> **BATTLE:** Redactor Grunt (Tinkerbeetle Lv 16, Duckat Lv 16)
> **REDACTOR GRUNT (if you win):** Okay, but you didn't see Brenda's spring. She's got one.
> **BATTLE:** Redactor Grunt Brenda (Schemeote Lv 17, Spinnip Lv 16)
> **BRENDA (if you win):** Fine! FINE! *(She drops a single spring. BOING.)* ...I'll miss you, little guy.

> *(In the back office, a scrawny man in goggles and a singed lab coat is tied to a chair with rubber bands.)*
> **PROFESSOR WACKOFF:** Mmmf! Mmmf mmf! *(The gag falls off.)* Ahh! Thank you! Eureka-ka-BOOM!
> **PROFESSOR WACKOFF:** Professor Wackoff! Inventor, genius, and owner of WACKO! I make gadgets!
> **PROFESSOR WACKOFF:** They mostly blow up. But in a GOOD way!
> **PROFESSOR WACKOFF:** Those grey goons tied me up and turned my gag factory into an eraser factory!
> **PROFESSOR WACKOFF:** And the vat! The GAG GOO! They're mixing Blackout Ink into it!
> **PROFESSOR WACKOFF:** If that goo goes into the pipes, every gadget in Toonvale turns grey and dull.
> **PROFESSOR WACKOFF:** No more rockets. No more springs. No more laughs!
> **PROFESSOR WACKOFF:** We have to shut the vat down. Big red button, top catwalk. Can't miss it.
> **PROFESSOR WACKOFF:** Actually, there are three big red buttons. Two of them launch me into the sky.
> **PROFESSOR WACKOFF:** It's the middle one. I think. Probably. Go, go!

> *(The top catwalk. Three big red buttons. A grunt with a clipboard guards them.)*
> **REDACTOR GRUNT CHUCK:** Halt! The middle button's off-limits! I mean... all buttons! Equally!
> **BATTLE:** Redactor Grunt Chuck (Mechakko Lv 17, Pupyote Lv 17, Duckat Lv 18)
> **CHUCK (if you win):** Okay, fine. It's the middle one. Don't push the other ones. Seriously. Don't.
> **{PLAYER} chooses:**
> - Push the left button → *(Far below, Professor Wackoff rockets through the roof. "WHEEEEEE!" *(twinkle)*)* *(He lands back in a minute, smoking. "Middle one!")*
> - Push the right button → *(A boxing glove on a spring pops out and bonks Chuck. BOINK.)* **CHUCK:** I said DON'T.
> - Push the middle button → *(The vat shudders. KA-CHUNK. The grey goo drains away. The pipes cough up rainbow sparks.)*
> *(Once the middle button is pushed, the factory roars back to life: rockets, springs, color.)*
> **PROFESSOR WACKOFF:** IT WORKS! It actually WORKS! I never say that! Eureka-ka-BOOM!
> *(A distant explosion. Wackoff smiles.)*
> **PROFESSOR WACKOFF:** ...and THAT was the normal amount of boom.

> *(A grey crate on the belt opens by itself. A flat, ruler-straight face looks out. Admin Smudge.)*
> **ADMIN SMUDGE:** You turned the springs back on.
> **ADMIN SMUDGE:** Do you know what a spring does? It makes things bounce. Bouncing is undignified.
> **{PLAYER} chooses:**
> - "Why do you hate fun?" → **ADMIN SMUDGE:** I don't hate it. I just don't see it. Everyone laughs. I never get the joke.
> - "Bouncing is great!" → **ADMIN SMUDGE:** That is what everyone says. Right before they laugh at someone.
> **ADMIN SMUDGE:** It doesn't matter. The factory was only Step Two.
> **ADMIN SMUDGE:** When all the laughs are gone, the Pen goes quiet. And the Pen guards something I need.
> *(He closes the lid. The crate slides down a chute marked "BUBBLETON — FRAGILE.")*
> **PROFESSOR WACKOFF:** Bubbleton? That's at the bottom of the sea! He's going to the reef!
> **PROFESSOR WACKOFF:** Here. A pass for my **WACKO Diving Bell**. Only gadget I ever made that never blew up.
> **PROFESSOR WACKOFF:** Mostly because I forgot to put in the explosive part. Ha!
> **PROFESSOR WACKOFF:** But first, Echoweaver... you saved my factory. Let me test my latest inventions on you!
> **PROFESSOR WACKOFF:** As a battle! I'm the Chapter Master here. The workshop's open whenever you are!

**Result:** sets `TOO_FACTORY_SAVED`. The WACKO Diving Bell (to Kelp Highway and Bubbleton) can be used after `TOO_SEAL_2`.

### TOO-C2: Professor Wackoff, the Backfire Seal
**Type:** Chapter Master
**Where:** WACKO Factory, the Testing Range   **Trigger:** talk to Wackoff after M03   **Needs:** `TOO_FACTORY_SAVED`
**Reward:** Backfire Seal, 2,000 coins, TM "Gadget Barrage" (Metal), sets `TOO_SEAL_2`

**His story:** Every gadget Wackoff ever made has backfired. He secretly thinks he's a failure,
because he's never once made a gadget that "works right." The player helps him see that in Toonvale,
the backfire *is* the gadget working.

> *(The Testing Range: a desert yard full of scorch marks, dents and a rocket stuck in a cactus.)*
> **PROFESSOR WACKOFF:** Welcome to the Testing Range! Mind the craters. I made them all. Proudly!
> **PROFESSOR WACKOFF:** ...Proudly-ish.
> **PROFESSOR WACKOFF:** Can I tell you a secret, Echoweaver? Nine hundred and ninety-nine inventions.
> **PROFESSOR WACKOFF:** Every single one backfired. Rocket skates? Backfired. Earthquake pills? Backfired.
> **PROFESSOR WACKOFF:** A real inventor makes things that WORK. Maybe I'm just... a walking boom.
> **{PLAYER} chooses:**
> - "Everyone in Toonvale buys your stuff." → **PROFESSOR WACKOFF:** They... do. They do! Why do they do that?
> - "The backfire is the best part!" → **PROFESSOR WACKOFF:** The best... part? Hmm. HMMMM!
> **PROFESSOR WACKOFF:** Wait. A rocket that works just flies. A rocket that backfires makes everyone LAUGH.
> **PROFESSOR WACKOFF:** Toonvale doesn't need gadgets that work. It needs gadgets that go BOOM!
> **PROFESSOR WACKOFF:** I haven't failed nine hundred and ninety-nine times... I've SUCCEEDED! At comedy!
> **PROFESSOR WACKOFF:** Eureka-ka-BOOM! Now, let's see how YOUR team handles a backfire!
> **BATTLE:** Professor Wackoff (Tinkerbeetle Lv 18, Duckat Lv 18, Schemeote Lv 19, Mechakko Lv 20)
> *(If the bonus is +12 or more: Rivetle, Penniquack, Rocketyote, Pilodyne.)*
> *(Gimmick: once per battle, Wackoff "uses a gadget." Roll a die. 1 to 3: it helps him. 4 to 6: it backfires on his own Echo. He cheers either way.)*
> **PROFESSOR WACKOFF (if you win):** KA-BOOM! I mean, ka-BOOM for YOU! You won! That's a success too!
> **PROFESSOR WACKOFF (if you lose):** It worked! Something worked! ...Oh, that's bad for you. Sorry! Try again!
> **PROFESSOR WACKOFF:** For you, the **Backfire Seal**! Shaped like a little rocket. Do not light it.
> **PROFESSOR WACKOFF:** With it, your Echoes can **Climb** those painted cliff ladders around the Gulch.
> **PROFESSOR WACKOFF:** And the Diving Bell is cleared for launch! Next stop, the bottom of the sea!
> **PROFESSOR WACKOFF:** Also take TM Gadget Barrage. It throws gadgets. Some of them even hit.
> **PROFESSOR WACKOFF:** I'll call your Pageturner if I invent anything new! Which is hourly!

**Result:** gets the Backfire Seal (+5 obedience cap; Climb in the overworld). Sets `TOO_SEAL_2`, `SEALS` +1.
The Diving Bell runs to Kelp Highway. Professor Wackoff becomes a Pageturner contact.
(After `TOO_SEAL_2`, the Margin roads to Toonvale's neighbor Realms open, per file 01.)

### TOO-M04: "Color Me Gone"
**Type:** Main
**Where:** Kelp Highway → Bubbleton → Pineapple Reef   **Trigger:** first arrival in Bubbleton   **Needs:** `TOO_SEAL_2`
**Reward:** Coral Paintbrush (key item: restores bleached spots), 3 Toon Ink, sets `TOO_REEF_SAVED`

> *(The Diving Bell sinks. GLUB GLUB GLUB. Bright fish swim past wearing tiny hats.)*
> *(Bubbleton: houses made of shells, a rock, a giant pineapple. Bubbles rise from every chimney.)*
> *(But half the reef is white. Not stone-white. Sketch-white: blank outlines with no color at all.)*
> **CORAL KID:** Mister! Miss! Echoweaver! The reef's going blank! It's like somebody's coloring it OUT!
> *(A gruff old man in a sea captain's coat and a big brass diving helmet stomps over.)*
> **CAPTAIN BARNACLE:** Arr, barnacles! Another landlubber come to gawk at our troubles?
> **CAPTAIN BARNACLE:** Captain Barnacle. Fifty years on the seven seas. Well, three seas. Small ones.
> **CAPTAIN BARNACLE:** Grey sailors came down in a crate. Now the reef loses its color, a bit every hour.
> **CAPTAIN BARNACLE:** If Pineapple Reef goes blank, Bubbleton goes blank with it. Every fish, every shell.
> **CAPTAIN BARNACLE:** I'd stop 'em meself, but... they're out past the drop-off. In the deep part.
> **CAPTAIN BARNACLE:** And I... I don't do the deep part. *(cough)* Bad knee. Yes. The knee.
> **{PLAYER} chooses:**
> - "I'll go." → **CAPTAIN BARNACLE:** Brave lad. Brave lass. Brave whoever-ye-are. Take this paintbrush.
> - "Is it really your knee?" → **CAPTAIN BARNACLE:** ...It's a very deep knee. Take this paintbrush and go!
> *(He hands over a brush made of coral. Its bristles drip every color.)*
> **CAPTAIN BARNACLE:** Coral Paintbrush. Dab it on a blank spot and the color comes back. Most of the time.

> *(Pineapple Reef. A Redactor grunt is pumping grey Blackout Ink into the water from a big tank.)*
> *(Every few steps, a blank white fish swims by. The player dabs it with the brush: SPLOOSH! Color returns.)*
> *(Restore 5 blank spots on the way. Each one plays a happy little "ta-da!" jingle.)*
> **REDACTOR GRUNT:** Ugh, a do-gooder. You know how long it took me to bleach that clam?
> **BATTLE:** Redactor Grunt (Spongelet Lv 23, Ripplet Lv 23)
> **REDACTOR GRUNT (if you win):** Fine. But the big tank is in the Drop-Off. And it's guarded. By Gary.
> **BATTLE:** Redactor Grunt Gary (Ottskip Lv 24, Duckat Lv 23, Schemeote Lv 24)
> **GARY (if you win):** Okay, look. I just wanted a beach job. This is under the beach. It's not the same.
> *(The player turns the tank's valve. GLORP. Grey ink stops. The player paints the reef back, splash by splash.)*
> *(The Pineapple at the center glows. Its leaves wave. The whole reef bursts back into color.)*

> *(Back in Bubbleton. Barnacle is waiting at the edge of the drop-off. His knees are knocking.)*
> **CAPTAIN BARNACLE:** Ye did it. The reef's singing again. Hear that? That's a happy reef.
> **CAPTAIN BARNACLE:** I watched from here the whole time. Couldn't take one step past this rock.
> **CAPTAIN BARNACLE:** Alright. Truth. A sea captain who's afraid of the deep water. Laugh if ye like.
> **{PLAYER} chooses:**
> - "Lots of people are scared of things." → **CAPTAIN BARNACLE:** Aye... but most of 'em don't live on the seafloor.
> - "You came all the way down here anyway." → **CAPTAIN BARNACLE:** ...I did, didn't I. Every day. Hmm.
> **CAPTAIN BARNACLE:** Tell ye what. Beat me in a proper battle, and I'll try the drop-off. With ye.
> **CAPTAIN BARNACLE:** Arr. Don't tell anyone I said that.
> **PIP NEWSREEL (in a tiny submarine):** EXTRA! EXTRA! Captain afraid of de... *(Barnacle glares.)* ...Nothing! No news!

**Result:** sets `TOO_REEF_SAVED`. **Pineapple Reef** is now a landmark (see TOO-E02).

### TOO-C3: Captain Barnacle, the Barnacle Seal
**Type:** Chapter Master
**Where:** Bubbleton, the Old Shipwreck Arena   **Trigger:** talk to Barnacle after M04   **Needs:** `TOO_REEF_SAVED`
**Reward:** Barnacle Seal, 2,800 coins, TM "Wave Slap" (Tide), sets `TOO_SEAL_3`

> *(An old sunken ship, lit with lantern-fish. Barnacle stands on the deck, steering a wheel that isn't attached.)*
> **CAPTAIN BARNACLE:** Arr! Welcome aboard the *Soggy Biscuit*! She sank in a storm. Then she got comfy.
> **CAPTAIN BARNACLE:** My crew's tough as old rope and twice as salty. Ready, swabbie?
> **BATTLE:** Captain Barnacle (Ottskip Lv 25, Spongelet Lv 25, Ripplet Lv 25, Soakster Lv 27)
> *(If the bonus is +12 or more: Buccotter, Soakster, Lochling, Bubblebod.)*
> **CAPTAIN BARNACLE (if you win):** Blow me down! Sunk like a rock! A fine, honorable rock!
> **CAPTAIN BARNACLE (if you lose):** Arr, back to port with ye. Patch yer sails and try again.
> **CAPTAIN BARNACLE:** Here. The **Barnacle Seal**. It sticks to anything. Mind yer fingers.
> **CAPTAIN BARNACLE:** With this, yer Echoes can **Surf** the Toonvale coasts and the inky rivers.
> **CAPTAIN BARNACLE:** Now. A promise is a promise. *(gulp)* To the drop-off.

> *(The edge of the drop-off. Dark blue water below. Barnacle holds the railing so hard it bends.)*
> **CAPTAIN BARNACLE:** One step. Just one. That's all a brave man needs. Or a scared one.
> **{PLAYER} chooses:**
> - "We'll go together." → *(The player and {LEAD} step down with him.)*
> - "Count of three. One, two..." → **CAPTAIN BARNACLE:** Don't say three! ...Fine. Three.
> *(They step down. Glowing jellyfish light up the deep in soft colors, like a night sky.)*
> **CAPTAIN BARNACLE:** ...Oh. It's beautiful down here. Fifty years, and I never looked.
> **CAPTAIN BARNACLE:** Thank ye, swabbie. Ye've given an old sailor a whole new sea. Arr!

**Result:** gets the Barnacle Seal (+5 obedience cap; Surf in the overworld). Sets `TOO_SEAL_3`, `SEALS` +1.
Surfing up the inky river from Bubbleton's surface leads to Mistwood Lane.

### TOO-M05: "The Spooky Secret of Spookington Manor"
**Type:** Main
**Where:** Mistwood Lane → Mistwhistle Village → Spookington Manor → Inkwell Spire   **Trigger:** reach Mistwhistle Village   **Needs:** `TOO_SEAL_3`
**Reward:** Spire Key, sets `TOO_MANOR_SOLVED`

> *(Mistwood Lane: thick purple fog, crooked trees with faces. Hooting owls with tiny lanterns.)*
> *(Mistwhistle Village is cute and creaky. Every house has a "FOR SALE" sign. Every sign is shaking.)*
> **SHOPKEEPER MOSS:** Oh! A customer! Our first in weeks! Everyone's moved out. Because of the GHOSTS.
> **SHOPKEEPER MOSS:** Spooky grey ghosts float out of the Manor every night going "Woooo, no laughing!"
> **SHOPKEEPER MOSS:** Madame Mystery still lives up there. She says the ghosts aren't real. Brave lady.

> *(Spookington Manor. A grand old house with a door that opens by itself... with a long CREEEEEAK.)*
> *(A lady in a purple shawl and a crystal-ball necklace waits in the hall.)*
> **MADAME MYSTERY:** Welcome, dearie. The spirits told me you'd come. Also, I saw you walking up.
> **MADAME MYSTERY:** I am Madame Mystery. I see all. I know all. I misplace my reading glasses often.
> **MADAME MYSTERY:** These "ghosts" are scaring my whole village away. But I've met real spirits, dearie.
> **MADAME MYSTERY:** Real ones are polite. They knock. These ones? They hum. And wear sneakers.
> **MADAME MYSTERY:** Let's split up and look for clues. ...No, wait. Splitting up is how they get you.
> **MADAME MYSTERY:** Let's stick together and look for clues. Much better.

> *(Explore the Manor. Find 3 clues. Each is in a different room.)*
> *(Clue 1, Library: a sneaker print in the dust. "Size 9. Grey. Very sensible.")*
> *(Clue 2, Kitchen: a bedsheet with a black bar printed on the corner. "Official Redactor Ghost Costume.")*
> *(Clue 3, Portrait Hall: a painting whose eyes follow you. Behind them, a grunt holding the painting's eyes.)*
> **REDACTOR GRUNT (behind the painting):** ...Rats.
> **BATTLE:** Redactor Grunt (Fledgedge Lv 30, Snackpup Lv 30)
> **MADAME MYSTERY:** And now, the moment of truth. Let's see who our "ghost" really is!
> *(She pulls the sheet off a floating ghost. Underneath: Redactor Grunt Doug from Whistle Lane.)*
> **DOUG:** And I would've scared everyone off, too, if it weren't for you nosy Echoweavers!
> **DOUG:** ...I've always wanted to say that.
> **MADAME MYSTERY:** Why scare the village away, dearie?
> **DOUG:** So nobody'd notice the secret passage! It runs from the Manor all the way up to the Spire!
> **DOUG:** The boss needed the village empty. And quiet. And not laughing. Especially not laughing.
> **MADAME MYSTERY:** The Spire? Oh, no. Oh, dearie. That's where the Pen keeps the Laughter Taleshard.

> *(Behind a sliding bookcase, a long spiral stair of ink-drawn steps leads up and up into the clouds.)*
> *(The Inkwell Spire: a tower shaped like a fountain pen. At the top, a glowing crystal floats in a nib-shaped shrine.)*
> *(It's black-and-white, but swirls with faint color, like a rainbow seen through fog.)*
> *(Coiled around the shrine is a great inkwell serpent with a pen nib for a head. INKARA. She looks pale and faded.)*
> *(Beside the tower, a perfectly blank white circle: the Erasure Crater. Nothing grows there. Nothing is drawn there.)*
> *(Admin Smudge stands in front of the Taleshard. His hand is on it.)*
> **ADMIN SMUDGE:** You're late. That's the problem with jokes. The timing is always off.
> **ADMIN SMUDGE:** Look at her. The great Pen. No laughs left in the village, and she can barely lift her head.
> **{PLAYER} chooses:**
> - "Get away from her!" → **ADMIN SMUDGE:** I don't want HER. I want what she's guarding.
> - "Why are you doing this?" → **ADMIN SMUDGE:** You want my story? Fine. It's short. It's not funny.
> **ADMIN SMUDGE:** I'm a mistake. Did you know that? A blot. A splat of ink the Pen dropped by accident.
> **ADMIN SMUDGE:** A good drawing gets its oopsies erased. But the Eraser was gone. So I stayed.
> **ADMIN SMUDGE:** Everyone laughed when they saw me. "Look, it's a smudge!" Ha. Ha. Ha.
> **ADMIN SMUDGE:** So I decided: if laughing is something you do TO someone, nobody should get to do it.
> **ADMIN SMUDGE:** The Editor promised me a blank page. No mistakes. No laughing. Just... quiet.
> **BATTLE:** Admin Smudge (Schemeote Lv 30, Fledgedge Lv 30, Mysterhound Lv 31, Toonmouse Lv 32)
> **ADMIN SMUDGE (if you win):** ...You hit hard. That doesn't change anything.
> **ADMIN SMUDGE (if you lose):** As I expected. *(He takes the Taleshard anyway. Same scene follows.)*
> *(Smudge lifts the Taleshard. It goes completely grey in his hand. Not a speck of color.)*
> **ADMIN SMUDGE:** See? It doesn't glow for me. It never would.
> *(He drops into a painted hole on the floor. FWOOMP. The hole fades away.)*
> **INKARA:** *(a soft, scratchy sound, like a pen on paper)*
> *(Inkara draws a few shaky lines in the air. They form a picture: a big building with a film reel on top.)*
> **MADAME MYSTERY:** Lightbox Studios. She's showing us where he went. The Grey Room is under it.
> **MADAME MYSTERY:** It's where cancelled cartoons are kept. The ones no one ever got to finish.
> *(Inkara's nib touches {PLAYER}'s hand. A key made of ink appears.)*
> **MADAME MYSTERY:** The Spire Key. She trusts you, dearie. So do I.

**Result:** gets the Spire Key. Sets `TOO_MANOR_SOLVED`. Lightbox Studios' back gate opens; M06 begins there.
Madame Mystery can now be challenged (C4). Inkwell Spire can be reached by the Manor stairs at any time.

### TOO-C4: Madame Mystery, the Séance Seal
**Type:** Chapter Master
**Where:** Spookington Manor, the Séance Parlor   **Trigger:** talk to Madame Mystery after M05   **Needs:** `TOO_MANOR_SOLVED`
**Reward:** Séance Seal, 3,600 coins, TM "Spooky Sheet" (Spirit), sets `TOO_SEAL_4`

**Her story:** Madame Mystery's "spirit guide" is a shy little Manor ghost named Sheetsworth, who is so
polite that he's never once said "Boo." Now that the fake ghosts are gone, the village is coming back,
and she wants Sheetsworth to finally welcome them properly. The player's battle is his big chance to watch and learn.

> *(A round table, a crystal ball, candles shaped like question marks. A tiny bedsheet ghost hides behind a curtain.)*
> **MADAME MYSTERY:** Come in, dearie. Meet Sheetsworth, butler of the Manor for two hundred years.
> **SHEETSWORTH:** G-good evening. Might I take your coat? Or perhaps... b-b... b...
> **MADAME MYSTERY:** He's trying to say "Boo." He's never managed it. He thinks it's rude.
> **SHEETSWORTH:** It IS rather rude, madame.
> **MADAME MYSTERY:** Watch our battle, Sheetsworth. A good scare is just a surprise with a smile on top.
> **MADAME MYSTERY:** Now, dearie. The spirits say you will win. But the spirits have been wrong before.
> **MADAME MYSTERY:** Once. In 1952. They're still embarrassed. Let's begin!
> **BATTLE:** Madame Mystery (Fledgedge Lv 32, Duatpup Lv 32, Mysterhound Lv 33, Ravenin Lv 34)
> *(If the bonus is +12 or more: Ravenin, Sandjackal, Sleuthane, Kurozan.)*
> *(Gimmick: the candles go out every 3 turns. In the dark, her Echoes' moves are hidden until they hit.)*
> **MADAME MYSTERY (if you win):** The spirits were right! Well done, dearie! Mark the calendar!
> **MADAME MYSTERY (if you lose):** Hmm. The spirits say "try again." I agree with the spirits.
> *(Suddenly Sheetsworth swoops out from behind the curtain, arms up.)*
> **SHEETSWORTH:** BOO!
> *({PLAYER} jumps. {LEAD} jumps. Madame Mystery laughs so hard her crystal ball rolls off the table.)*
> **SHEETSWORTH:** Oh dear. Oh my. Was that... was that alright? I do apologize.
> **MADAME MYSTERY:** Alright? It was PERFECT, Sheetsworth! Look, they're smiling!
> **MADAME MYSTERY:** Here, dearie. The **Séance Seal**. With it, your Echoes can use **Light** in dark halls.
> **MADAME MYSTERY:** That's all four Toonvale Seals. The Pen will be watching. And so will I.

**Result:** gets the Séance Seal (+5 obedience cap; Light in the overworld). Sets `TOO_SEAL_4`, `SEALS` +1.
With all 4 Seals, Inkara's Sovereign Trial can unlock (see TOO-T1).

### TOO-M06: "The Grey Room" (Taleshard climax)
**Type:** Main
**Where:** Lightbox Studios → The Grey Room   **Trigger:** enter Lightbox Studios' back gate   **Needs:** `TOO_MANOR_SOLVED`
**Reward:** the Laughter Taleshard, a Laughter Taleshard Echo (holdable), 5,000 coins, sets `TOO_SHARD`, `TOO_SMUDGE_LAUGHED`, `SHARDS` +1

> *(Lightbox Studios: the newest corner of Toonvale. Smooth, shiny, soft-lit, like a 3D movie.)*
> *(Sound stages, a giant film-reel water tower, golf carts driven by cartoon pencils.)*
> *(Sage is crouched behind a trash can wearing a fake mustache.)*
> **SAGE:** Psst! {PLAYER}! It's me! Sage! In disguise!

**If `INTERLUDE_2_DONE` is not set:**
> **SAGE:** I followed the grey hoodies here. Their hideout's under Sound Stage Zero. Locked tight.
> **SAGE:** I was gonna bust in alone and be the big hero. Like Lexa would.
> **SAGE:** ...But I saw what happened to {RIVAL_STARTER} last time I went in alone. Kind of. In my head.
> **SAGE:** So. Plot twist. You go in. I'll guard the door and stop any grunts from following you.

**If `INTERLUDE_2_DONE` is set:**
> **SAGE:** Partner! I knew you'd show. The hideout's under Sound Stage Zero.
> **SAGE:** Same plan as the Blank Village. You hit the boss, I keep the grunts off your back.
> **SAGE:** We've got this. We've ALWAYS had this. Okay, mostly since recently. Go!

> **SAGE:** The door's locked. Real lock. Not a painted one. I checked. With my face.
> **{PLAYER} chooses:**
> - Use the Spire Key → *(The ink key melts into the lock. CLICK.)*
> - Use a Painted Tunnel → *(The player paints a door on the wall. Sage stares. "You can just DO that?")* *(It works. Toonvale rules.)*
> *(Either way, the way opens. Sage gives a thumbs-up. Sets `TOO_SAGE_2`.)*

> *(The Grey Room. A huge, silent film vault. Shelves of grey film cans labeled "CANCELLED," "UNFINISHED," "NEVER AIRED.")*
> *(Grey cartoon characters stand frozen as sketches on the shelves: half-drawn rabbits, pencil-outline heroes.)*
> *(Redactor grunts patrol in fuzzy slippers so they don't make noise.)*
> **REDACTOR GRUNT (whispering):** Shhh! The boss likes it quiet. No giggling. Not even inside your head.
> **BATTLE:** Redactor Grunt (Spinnip Lv 33, Duckat Lv 33, Pupyote Lv 34)
> **REDACTOR GRUNT (if you win):** *(whisper)* ...Ow. *(whisper)* Please go past quietly.
> **BATTLE:** Redactor Grunt Brenda (Schemeote Lv 34, Tinkerbeetle Lv 34)
> **BRENDA (if you win):** I still have the spring. Don't tell him. He'd... frown. Flatter.
> *(At the back of the vault: a projector pointed at a blank screen. The Laughter Taleshard is wired into it. Grey.)*
> *(Admin Smudge sits alone in the front row of an empty theater.)*
> **ADMIN SMUDGE:** Do you know what this projector does? It shows a Realm what it's worth.
> **ADMIN SMUDGE:** When the Taleshard is fully grey, I'll press play. And Toonvale will watch...
> **ADMIN SMUDGE:** ...a blank screen. Forever. No gags. No mistakes. Nothing to laugh at.
> **ADMIN SMUDGE:** Then the Editor gets his shard, and I get my quiet.

**If `EDMUND_KNOWN` is set:**
> **{PLAYER} chooses:**
> - "Edmund is lying to you." → **ADMIN SMUDGE:** ...You know his name. He never told me his name.

> **ADMIN SMUDGE:** Enough. Let's make this quick. I've never seen the point of an encore.
> **BATTLE:** Admin Smudge (Fledgedge Lv 35, Mysterhound Lv 35, Rocketyote Lv 36, Twisterdevil Lv 36, Toonmouse Lv 38)
> *(Gimmick: "Blackout Ink" field. Each turn, one random move of yours is redacted (hidden) for one turn.)*
> **ADMIN SMUDGE (if you lose):** ...Predictable. *(Heal and retry. The scene picks up here.)*
> **ADMIN SMUDGE (if you win):** ...
> *(Smudge stands very still. His team is dizzy, seeing stars. He looks at the projector.)*
> **ADMIN SMUDGE:** It doesn't matter. Even if you take it back, I'm still a mistake. A smudge.
> **ADMIN SMUDGE:** And everyone will still laugh at me.

> **{PLAYER} chooses how to answer (any choice works; this is the heart of the scene):**
> - "Laughing AT someone and laughing WITH someone are different." → **ADMIN SMUDGE:** ...Different how?
> - Do a gag: slip on your own Banana Peel → *(WHOOP! SPLAT! {PLAYER} lies flat. {LEAD} lands on top. BOING.)*
> - "You're not a mistake. You're a happy accident." → **ADMIN SMUDGE:** A... happy accident?
> *(Then, whichever the player chose:)*
> *({LEAD} trips over the projector cord. The projector flips on. The blank screen fills with light.)*
> *(The light hits the shelves. The frozen grey sketches start to wobble.)*
> *(A half-drawn rabbit sneezes. Its ears fly off. They land on a pencil hero's head. The hero wears them like a hat.)*
> *({STARTER} tries to catch the ears, misses, and gets stuck in a film can. Its feet wave in the air.)*
> *(Silence. Then a tiny sound.)*
> **ADMIN SMUDGE:** ...pfft.
> **ADMIN SMUDGE:** Pfffft. Hrk. No. No, no, no, I don't... I don't DO this...
> **ADMIN SMUDGE:** Heh. Heh heh. HA. HA HA HA HA HA!
> *(Admin Smudge laughs. A real laugh, big and wheezy and a little squeaky. His flat line of a mouth bends into a curve.)*
> *(The Laughter Taleshard flares. For the first time, it bursts into full rainbow color.)*
> *(Color spills out of the projector, onto the shelves. The grey sketches fill in, one by one, laughing too.)*
> **ADMIN SMUDGE:** It's... it's so STUPID. The ears! The feet! Why is that funny? Why is that SO funny?!
> **ADMIN SMUDGE:** And nobody was laughing at me. We were all just... laughing.
> **ADMIN SMUDGE:** Oh. Oh, THAT'S what it's like. That's what everyone's been doing all this time.
> *(Smudge pulls the Taleshard free and holds it out. It stays bright in his hand.)*
> **ADMIN SMUDGE:** Take it back to the Pen. Tell her... tell her the oopsie says sorry.
> **ADMIN SMUDGE:** And thanks. For the joke. I finally got one.
> *(He pulls off his ink-smeared Redactor badge. It splats on the floor like a blot.)*
> **ADMIN SMUDGE:** I think I'll stay here a while. Somebody should help finish these cartoons.
> **ADMIN SMUDGE:** Turns out I'm good at being a mistake. Most cartoons start as one.

> *(The Inkwell Spire. The player returns the Taleshard to its nib-shaped shrine.)*
> *(Laughter rings out from every corner of Toonvale at once. Inkara rises, bright and full of color again.)*
> *(She draws in the air: a smiling sun, crooked on purpose. Then a little picture of {PLAYER} and {STARTER}.)*
> *(The picture floats down and becomes a small glowing crystal: a Taleshard Echo, a copy you can carry.)*
> **MADAME MYSTERY:** A Taleshard Echo, dearie. A glowing copy. The real shard stays home, where it belongs.
> **MADAME MYSTERY:** The guardians only give those to friends. Some Echoes can even hold them. Pebblox-kind, I hear.
> *(Inkara looks over at the Erasure Crater, the blank white circle. Her glow dims a little. Then she curls up to rest.)*

**Result:** gets the Laughter Taleshard Echo (holdable; counts toward Titanox/Gauntlord). Sets `TOO_SHARD`, `TOO_SMUDGE_LAUGHED`, `SHARDS` +1.
If `SHARDS` is now 2, 4 or 6, the next Interlude call comes in (file 01).
After this, Smudge appears in Lightbox Studios as a friendly NPC (see TOO-N). He may "quietly change sides" in Interlude III.

### TOO-M06 (Epilogue): Lexa at the Erasure Crater
**Type:** Main (cameo)
**Where:** Inkwell Spire, the Erasure Crater   **Trigger:** first visit to the Spire after `TOO_SHARD`   **Needs:** `TOO_SHARD`
**Reward:** none

> *(A tall young woman stands at the edge of the blank white circle. Long coat, hands in pockets. Lexa.)*
> **LEXA:** ...
> **LEXA:** Do you know what used to be here?
> **{PLAYER} chooses:**
> - "The Eraser." → **LEXA:** Mm. You've been listening.
> - "No." → **LEXA:** The Eraser. Taken. A long time ago.
> **LEXA:** When something is erased, it leaves a shape behind. If you know how to look.
> *(She kneels and touches the blank ground. Just for a second, a faint outline glows: a huge, chunky beast.)*
> **LEXA:** Whoever took it still has it. And whatever he's planning, he'll need it.
> **LEXA:** Tell Sage... no. Never mind. Keep going.
> *(She walks away into the clouds. When the player looks back, the outline is gone.)*

---

## 5. Sovereigns: the Pen and the Eraser

### The legend (told by Nana Nib)
**Where:** Gigglesburg, the old animation desk by the fountain. Nana Nib is a tiny old lady made of pencil lines.

> **NANA NIB:** Pull up a stool, sweetie. Nana Nib's been sketchin' here since Toonvale was a doodle.
> **NANA NIB:** Long ago, the First Storyteller dropped a pen and an eraser on a blank page.
> **NANA NIB:** The Pen, Inkara, drew everything. Hills, houses, a mouse in white gloves.
> **NANA NIB:** The Eraser, Erazor, fixed the mistakes. A drawing needs both, see? Draw, fix. Draw, fix.
> **NANA NIB:** They bickered like an old married... like old roommates. "Too many lines!" "Too few!"
> **NANA NIB:** But together they made Toonvale. And they guarded our heart: the Laughter Taleshard.
> **NANA NIB:** Then, years back, a man came in a white suit. Polite fella. Carried a big red pen.
> **NANA NIB:** He sat with Erazor every night by the Spire. Talked and talked. Sad voice, he had.
> **NANA NIB:** One morning, they were both gone. Just a blank circle where Erazor slept.
> **NANA NIB:** Since then, Inkara's oopsies stay forever. The crooked sun. The upside-down tree.
> **NANA NIB:** Folks love 'em now. But I think the Pen misses her old roommate somethin' fierce.

**If `EDMUND_KNOWN` is set, add:**
> **NANA NIB:** Edmund, you say his name was? Hmph. I hope somebody's lookin' out for that sad fella.

### TOO-T1: Inkara, the Pen
**Type:** Sovereign
**Where:** Inkspill Landing → Inkwell Spire   **Trigger:** talk to Nana Nib after `TOO_SHARD` and `TOO_SEAL_4`   **Needs:** `TOO_SEAL_4`, `TOO_SHARD`
**Reward:** Nib Crest, then the Pact with Inkara (Lv 60), sets `TOO_CREST_INKARA`, `TOO_PACT_INKARA`, `PACTS` +1

**Finding the Nib Crest:**
> **NANA NIB:** The Pen left her Crest where she drew her very first line. The Opening Title Card.
> **NANA NIB:** Out at Inkspill Landing. Behind the big spilled inkwell. You can't walk there, though.
> **NANA NIB:** It's a picture of a door. Ya need a door of your own to get in. Know what I mean?
> *(At Inkspill Landing, the player uses a Painted Tunnel on the inkwell. It opens into a hand-drawn title card.)*
> *(Big curly letters read "TOONVALE." In the dot of the "i" floats a silver pen nib: the Nib Crest.)*
> *(Film crackle. A tinny voice, like an old recording:)* **???:** "Every story starts with one line. Make yours a good one."

**The Trial:**
> *(The top of the Inkwell Spire. Inkara uncoils, enormous and bright. She draws a circle of rainbow light around the player.)*
> *(She points her nib at the player's team. Their outlines start to glow and flicker.)*
> **MADAME MYSTERY (if present) / SYSTEM:** The Pen wants to see if your story is worth finishing.
> **BATTLE (Sovereign Trial):** Inkara Lv 60
> *(Trial rule, "Hold the Line": every Echo on your team has an **Outline meter** (5 segments). One segment fades each turn it's in battle.)*
> *(An Echo with an empty Outline becomes a blank sketch and can't act until restored. It isn't hurt.)*
> *(Toon moves and the player's gag items, used in battle, redraw 1 segment. Switching an Echo out pauses its meter.)*
> *(Win before your whole team is blank, and the Trial is passed.)*
> **IF YOU WIN:** *(Inkara stops. She draws a little picture of {STARTER} with a crown, then a second, a pencil sketch of the Pact.)*
> *(The player signs it with the Lorebook. A splash of every color.)*
> **IF YOU LOSE:** *(Your team's outlines gently fill back in. Inkara draws a "try again" sign with a smiley face.)*

**Result:** Pact made with Inkara (joins at Lv 60). Sets `TOO_PACT_INKARA`.
**Note:** Inkara takes her Final Cut Form only with Erazor also Pacted and in the party (see TOO-T2).

### TOO-T2: Erazor, the Eraser ("The Eraser Comes Home")
**Type:** Sovereign
**Where:** Inkwell Spire, the Erasure Crater   **Trigger:** visit the Spire after Interlude III (optional)   **Needs:** `INTERLUDE_3_DONE`, `TOO_SEAL_4`
**Reward:** Rubber Crest, then the Pact with Erazor (Lv 60), sets `TOO_ERAZOR_HOME`, `TOO_CREST_ERAZOR`, `TOO_PACT_ERAZOR`, `PACTS` +1

**Part 1: The homecoming (short optional scene)**
> *(Pip Newsreel runs up to the player anywhere in Toonvale.)*
> **PIP NEWSREEL:** EXTRA! EXTRA! Somethin's at the Spire! Big, pink and grumpy! C'mon!
> *(The Erasure Crater. A giant pink-and-grey rubber eraser beast lies curled in the blank circle. Crumbs drift around it.)*
> *(Erazor looks tired. Its edges are worn round. Behind it, the blank circle seems even blanker.)*
> *(Inkara swoops down from the Spire. She stops. She draws a single shaky question mark.)*
> *(Erazor rubs it out, very gently. Then draws, with its own crumbs, an exclamation mark back.)*
> *(Inkara curls around Erazor. They squabble at once: she draws a line, it erases it, she draws it again.)*
> **PIP NEWSREEL:** They're fightin'! ...No. They're HUGGIN'. It's both! It's both!
> *(All around Toonvale, Inkara's old oopsies fix themselves. The crooked sun straightens. Then bends back crooked.)*
> *(Erazor looks at the crooked sun. It decides to leave that one alone.)*
> **NANA NIB (arriving, out of breath):** Draw, fix. Draw, fix. That's the sound of a world bein' finished right.
> **NANA NIB:** You freed it from that red pen, sweetie. I can see it in its crumbs. It knows you.
> *(Erazor nudges {PLAYER}. A pink rubber medallion pops out: the Rubber Crest.)*
> *(If `TOO_SMUDGE_LAUGHED` is set:)* *(Smudge peeks out from behind a rock. Erazor looks at him, raises its eraser end...)*
> *(...then gently rubs a smear of ink off Smudge's sleeve. Just the smear. Smudge stays. He laughs.)*
> **SMUDGE:** It's not erasing me. It's just... tidying. Hah! I'm a KEEPER!

**Part 2: The Trial**
> *(Erazor rises. Behind it, the world goes blank in a growing circle.)*
> **BATTLE (Sovereign Trial):** Erazor Lv 60
> *(Trial rule, "Don't Get Rubbed Out": same Outline meter as Inkara's Trial, but faster (one segment per turn PLUS one segment every time Erazor hits).)*
> *(The blank circle shrinks your side of the screen every 3 turns. Redraw with Toon moves and gag items as before.)*
> *(If you already have Inkara in your party, she redraws one segment for every Echo once per battle. "Draw, fix.")*
> **IF YOU WIN:** *(Erazor erases the space between you and it. Then Inkara draws a Pact on the blank space.)*
> **IF YOU LOSE:** *(Erazor gently brushes your team's crumbs off. They fill back in. It waits.)*

**Result:** Pact made with Erazor (joins at Lv 60). Sets `TOO_PACT_ERAZOR`.
With both Inkara and Erazor in the party, they Awaken in battle: Inkara (Final Cut Form) and Erazor (Delete Form).

---

## 6. Paragon Egg quest

### TOO-P: "The Unfinished Sketch"
**Type:** Paragon
**Where:** Lightbox Studios, Miss Pencilworth's cottage on the back lot, then all over Toonvale   **Trigger:** talk to Miss Pencilworth   **Needs:** `TOO_SEAL_2`
**Reward:** Doodlet Egg (hatches after 5,000 steps), sets `TOO_PARAGON_EGG`

> *(A tiny cottage full of yellowed drawings. An old lady in a beret sharpens a pencil down to a stub.)*
> **MISS PENCILWORTH:** Ah, a visitor! Mind the drawings, dear. Some of them bite. Affectionately.
> **MISS PENCILWORTH:** I was an animator here for sixty years. Every frame by hand, twenty-four a second.
> **MISS PENCILWORTH:** But there's one drawing I never finished. A dragon. My little dragon.
> *(She holds up a page. It's blank, except for a smudge of eraser crumbs and one stick-wing.)*
> **MISS PENCILWORTH:** It was the night the Eraser vanished. My hand shook. I couldn't fix the lines.
> **MISS PENCILWORTH:** So the dragon wandered off the page, half-drawn. Its pieces scattered.
> **MISS PENCILWORTH:** Bring them back, dear, and I'll finish it at last. Four pieces. I have a list. Somewhere.
> *(She hands over a list. It's a drawing of a list.)*
> 1. **The First Line** — "Where everyone starts. The black-and-white town." *(Gigglesburg: talk to Nana Nib. She has kept it in her pencil cup for years.)*
> 2. **The Motion Lines** — "Something that never stops running." *(Dustdevil Canyon: catch any runner with The Chase. The motion lines it leaves behind are the piece.)*
> 3. **The Color** — "The brightest spot under the sea." *(Pineapple Reef: dab the Coral Paintbrush on the Pineapple. A drop of every color.)*
> 4. **The Laugh** — "Without it, nothing comes alive." *(Needs `TOO_LAUGHTRACK`: Mayor Gigglesworth gives one "har-har-hoo," in a jar.)*
> *(Returning all four:)*
> **MISS PENCILWORTH:** Oh, my. Oh, you found them all. Let's see now... First Line, here.
> **MISS PENCILWORTH:** Motion Lines, so it moves. Color, so it shines. And a laugh, so it LIVES.
> *(She draws. The pencil flies. Lines become a little dragon, then curl up tight into a round shape.)*
> *(The page folds itself into an egg covered in pencil scribbles. It wiggles.)*
> **MISS PENCILWORTH:** An egg! Of course. A sketch has to grow up before it's a finished drawing.
> **MISS PENCILWORTH:** Take it, dear. Walk it around. Let it see the world. Then it'll be ready.
> **MISS PENCILWORTH:** And when it's grown, go see Director Reel. He keeps a very special pencil.

**Result:** gets the Doodlet Egg (one per save file). Sets `TOO_PARAGON_EGG`. It hatches into Doodlet Lv 1 after 5,000 steps.


*Built in the game 2026-11-30 (`game/js/eggs2.js`): Miss Pencilworth's cottage on the Lightbox back lot, the four pieces (Nana Nib, a runner beaten or caught in Dustdevil Canyon, the Pineapple, Mayor Gigglesworth's jar) and the Doodlet Egg (5,000 steps). The egg system is in `game/js/eggs.js`: eggs ride in the bag, every step on the map warms them, and the hatching scene (wobble, crack, flash) gives a Lv 1 Paragon. Bag > Paragon Notes lists every egg quest and how far each egg has to go.*

---

## 7. Side quests

### TOO-S01: "Return to Sender"
**Type:** Side (evolution item)
**Where:** Cliffhanger Gulch post office   **Trigger:** talk to Postmaster Parcel Pete after M03   **Needs:** `TOO_FACTORY_SAVED`
**Reward:** **Mail-Order Crate** (Rocketyote → Contraptor), 1,500 coins

> **POSTMASTER PARCEL PETE:** Pal! The grey goons scattered five WACKO crates all over the canyon!
> **POSTMASTER PARCEL PETE:** Folks ordered those! Rocket skates! Giant slingshots! A do-it-yourself tornado!
> **POSTMASTER PARCEL PETE:** Find all five and deliver 'em. Addresses are on the side. Mostly.
> *(Five crates: one on a mesa (needs Climb), one in a painted tunnel, one pulled out of a cactus with the Giant Magnet,
> one under a Falling Anvil (it IS an anvil), one being sat on by a Pupyote, who battles you for it.)*
> **BATTLE:** Wild Pupyote Lv 19 (it refuses to get off the box)
> *(Delivering the tornado crate to Old Lady Gale: it opens by itself. FWOOOSH. Her house spins. She loves it.)*
> **POSTMASTER PARCEL PETE:** All delivered! Here's one that came back marked "Return to Sender."
> **POSTMASTER PARCEL PETE:** It's a **Mail-Order Crate**. Nobody'll take it. It keeps tryin' to launch.
> **POSTMASTER PARCEL PETE:** Use it on a Rocketyote and it'll build itself a whole crate-mech. Clank, clank!

### TOO-S02: "The Mystery Snack Club"
**Type:** Side (evolution item)
**Where:** Mistwood Lane clubhouse (a van-shaped bus stop)   **Trigger:** talk to Shelby Clue   **Needs:** `TOO_SEAL_1` (clubhouse door visible from Whistle Lane's far end; reachable by Surf later)
**Reward:** **10 Mystery Snacks** (Snackpup → Mysterhound), Club Badge, sets `TOO_SNACKS` = 10

*The clubhouse is first reached from a hidden bus stop at the end of Whistle Lane (a shortcut bus runs there after `TOO_SEAL_1`).*

> *(A small van-shaped clubhouse. A girl in big glasses and an orange sweater, a lanky boy, and a box of snacks.)*
> **SHELBY CLUE:** Great galloping clues! I mean... hi! A new member? Welcome to the Mystery Snack Club!
> **SHELBY CLUE:** We solve mysteries. And we eat snacks. Not always in that order.
> **SHELBY CLUE:** Here's your first one. Members get a **Mystery Snack** for every case solved.
> **SHELBY CLUE:** What's in them? That's the mystery! Snackpups go wild for them.
> **SHELBY CLUE:** Solve ten cases, earn ten snacks. Feed all ten to a Snackpup and... well. You'll see!
> *(Gets 1 Mystery Snack. Snacks 2 to 10 come from these "cases." Shelby gives each a title card.)*
> *(Mystery Snacks from anywhere count toward the 10 and toward `TOO_SNACKS`, including the 3 from Constable Mudge in Hollowmere (HOL-E02). With those, 7 cases are enough.)*
> - **Case 2, "The Squeaky Floorboard"** (Gigglesburg): the squeak is the Mayor's rubber chicken under a rug. +1
> - **Case 3, "The Vanishing Pie"** (Gigglesburg): follow crumbs to a Snackpup on a roof. Battle it (Lv 12). +1
> - **Case 4, "The Phantom Honk"** (Technicolor Crossing): a Duckat stuck in a tuba. Use the Giant Magnet on its coin. +1
> - **Case 5, "The Road That Wasn't"** (Dustdevil Canyon): a painted road. Throw a Banana Peel on it; it slides right off the wall. +1
> - **Case 6, "Who Stole the Springs?"** (WACKO Factory): Brenda. She gives them back. Mostly. +1
> - **Case 7, "The Singing Clam"** (Bubbleton): it's just a happy clam. Case closed. +1
> - **Case 8, "The Ghost in the Gift Shop"** (Mistwhistle): Sheetsworth, buying souvenirs. Needs `TOO_MANOR_SOLVED`. +1
> - **Case 9, "The Mysterious Mustache"** (Lightbox Studios): it's Sage's disguise, left behind. Needs `TOO_SAGE_2`. +1
> - **Case 10, "The Club's Own Mystery"**: who's been eating the club's snacks? Shelby's lanky friend. +1
> **SHELBY CLUE:** Ten cases! You're a real sleuth now. Here's your Club Badge!
> **SHELBY CLUE:** Oh, and a clue for later. A Mysterhound that trains at night gets braver: a Sleuthane!
> **SHELBY CLUE:** Then take it somewhere with REAL monsters. I hear Hollowmere's full of 'em.
> *(She winks at the camera. Only Toonvale folks can do that.)*

### TOO-S03: "The Lucky Dime"
**Type:** Side (evolution item)
**Where:** Bubbleton Bank (a giant clam)   **Trigger:** talk to Mr. Cornelius Coinsworth   **Needs:** `TOO_SEAL_2`
**Reward:** **Lucky Dime** (Tycoonard → Vaultduck), 3,000 coins

> *(A tiny old duck in a top hat, counting coins. Click. Click. Click.)*
> **CORNELIUS COINSWORTH:** Bah! Visitors cost money! Every word I say costs me a penny! ...That's one.
> **CORNELIUS COINSWORTH:** My first dime! Earned shining shoes, eighty years ago! It's GONE!
> **CORNELIUS COINSWORTH:** A Duckat snatched it. It's swimming in the coin-pile behind Pineapple Reef. Get it!
> *(The coin-pile: a mountain of gold coins. Three Duckats swim in it like it's a pool. All runners.)*
> *(Use the Giant Magnet: KLANNNG! Coins, Duckats and one shiny dime fly out.)*
> **BATTLE:** Wild Duckat Lv 24 (the one with the dime)
> **CORNELIUS COINSWORTH:** My Lucky Dime! Oh, look at it. Still shiny. Like the day I...
> **CORNELIUS COINSWORTH:** ...you know what? Keep it. A dime's only lucky if it's out in the world.
> **CORNELIUS COINSWORTH:** Use it on a Tycoonard and it'll grow a vault door for a chest. Don't tell anyone I was nice!
> **CORNELIUS COINSWORTH:** And a Penniquack? Level it up while you've got 50,000 coins. Money talks. To ducks.

### TOO-S04: "Remastered"
**Type:** Side (evolution item)
**Where:** The Bijou Cinema, Technicolor Crossing   **Trigger:** talk to Flicker the projectionist   **Needs:** `TOO_SEAL_1`
**Reward:** **Remaster Reel** (Saturdaze → Pixmouse), free movie tickets (heals party when used)

> *(A cozy old cinema. A small usher with a flashlight for a nose waits at the door.)*
> **FLICKER:** Welcome to the Bijou! Our big show tonight is... nothing. Our film got scratched up!
> **FLICKER:** It's the oldest cartoon in Toonvale. Black-and-white, all crackly. I want to remaster it.
> **FLICKER:** Clean it up, add color, keep its heart. But I need three things.
> **FLICKER:** Fresh color from the canyon, a clean sound from the factory, and a new frame from the Studios.
> *(Canyon Paint: from a painter on Dustdevil Canyon who's painting fake roads. Beat them: Painter Pam, Pupyote Lv 18, Spinnip Lv 18.)*
> *(Clean Sound: from WACKO's sound room. Choose the right one: *BONK*, *BOING* or *KABOOM*. Any choice works. Wackoff says "All three!")*
> *(New Frame: from the Lightbox Studios cutting desk, after Sage's scene. Needs `TOO_SAGE_2` or Director Reel's OK.)*
> **FLICKER:** That's everything! Roll film!
> *(The old cartoon plays. It's a black-and-white mouse dancing. Then the colors pour in. The crowd cheers.)*
> **FLICKER:** It's the same story, just... brighter. Here, take the leftover reel. The **Remaster Reel**.
> **FLICKER:** Use it on a Saturdaze and it'll get the full modern-movie makeover. Soft fur, sparkly eyes!
> **FLICKER:** Same mouse. Same heart. Just... remastered.

### TOO-S05: "Director's Cut"
**Type:** Side (evolution item)
**Where:** Lightbox Studios, Sound Stage One   **Trigger:** talk to Director Reel   **Needs:** `TOO_SHARD`
**Reward:** **Golden Pencil** (Inkdrake → Animadrake), 5,000 coins

> *(A tall man in a beret and scarf with a megaphone. He speaks only in movie terms.)*
> **DIRECTOR REEL:** CUT! No, no, the lighting's all wrong! ...Oh, it's you. The Echoweaver who saved Toonvale.
> **DIRECTOR REEL:** Director Reel. I'm making a short about it. But I need a star. Take one!
> **DIRECTOR REEL:** Scene one: the hero runs. Scene two: the hero trips. Scene three: the hero BATTLES.
> *(Scene one: walk across the set. Scene two: step on a Banana Peel on cue. WHOOP! SPLAT!)*
> **DIRECTOR REEL:** Beautiful! Raw! Real! Now, scene three. My Echo is the co-star. Places!
> **BATTLE:** Director Reel, screen test (Toonmouse Lv 40, Contraptor Lv 40, Bubblebod Lv 40)
> *(This is a friendly exhibition match. His full team waits at the Grand Anthology.)*
> **DIRECTOR REEL (if you win):** And... CUT! That's a wrap! Print it! Frame it! Hang it in my office!
> **DIRECTOR REEL (if you lose):** Let's go again from the top. Even legends need a second take.
> **DIRECTOR REEL:** For you: the **Golden Pencil**. It drew our very first storyboard.
> **DIRECTOR REEL:** Use it on an Inkdrake and it'll color itself in. Paint-fire and motion lines!
> **DIRECTOR REEL:** And Echoweaver? I'll see you at the Grand Anthology. Bring your A-material.

### TOO-S06: "The Sound Effects Shortage"
**Type:** Side
**Where:** Technicolor Crossing, the Foley Shed   **Trigger:** talk to Foley Fran   **Needs:** `TOO_SEAL_1`
**Reward:** TM "Ka-Boom" (Toon), 5 Toon Ink

> **FOLEY FRAN:** *(silently waving her arms)* ...!
> *(She hands over a note: "THE REDACTORS STOLE MY SOUND EFFECTS. I CAN'T EVEN TALK. HELP.")*
> *(Three sound effects float loose on Whistle Lane as runners: a *BONK*, a *ZIP* and a *BOING*.)*
> *(Catch the ZIP with a Painted Tunnel, the BOING with a Falling Anvil, and the BONK with a Banana Peel. It bonks itself.)*
> **FOLEY FRAN:** *BOING!* Oh! I can talk again! *ZIP!* Thank you! *BONK!* Sorry, still sorting them.
> **FOLEY FRAN:** Here, take this. It goes KA-BOOM. Use it wisely. Or loudly. Loudly's fine.

### TOO-S07: "Ghost Lessons"
**Type:** Side
**Where:** Spookington Manor   **Trigger:** talk to Sheetsworth after C4   **Needs:** `TOO_SEAL_4`
**Reward:** Spooky Sheet (held item: boosts Spirit moves), 2,500 coins

> **SHEETSWORTH:** Echoweaver, might I trouble you? I said "Boo" once. I'd like to do it... professionally.
> **SHEETSWORTH:** Would you help me welcome three guests? A gentle scare. With a smile on top.
> *(Walk Sheetsworth to three visitors in Mistwhistle. Choose the timing for each "Boo.")*
> - The **jumpy kid**: wait until they laugh first. → **KID:** Eek! Hee hee! Do it again!
> - The **grumpy plumber**: boo right away. → **PLUMBER:** GAH! ...Ha. Okay. You got me, sheet.
> - **Smudge** (if `TOO_SMUDGE_LAUGHED`): any timing. → **SMUDGE:** AAH! ...Hah! HA HA! Again!
> *(Without Smudge, the third guest is Pip Newsreel: "EXTRA! EXTRA! Ghost gets me good!")*
> **SHEETSWORTH:** Three smiles! Oh, my word. Please, take this sheet. My Sunday best.

### TOO-S08: "The Anvil Tower"
**Type:** Side
**Where:** Gag Shop, Gigglesburg   **Trigger:** talk to Gertie after `TOO_SEAL_2`   **Needs:** `TOO_SEAL_2`
**Reward:** Gag Belt (key item: gag items are reusable once per day), 10 Banana Peels

> **GAGSMITH GERTIE:** Sugar, I've got a challenge. My famous Gag Gauntlet. Five runners, one minute.
> **GAGSMITH GERTIE:** Stop 'em all with the right gag and I'll give ya my Gag Belt. My most precious possession!
> **GAGSMITH GERTIE:** After my hat. And my rubber chicken. Third most precious.
> *(Five runners in a row: a Squeakit (Banana Peel), a Duckat with a coin (Giant Magnet), a fast Spinnip (Painted Tunnel),
> a Fledgedge flying overhead (Falling Anvil), and Pip Newsreel, who isn't an Echo but ran in anyway.)*
> *(Using a gag on Pip:)* **PIP NEWSREEL:** EXTRA! Reporter gets bonked! *(BOING)* Great headline!
> **GAGSMITH GERTIE:** Ya did it! Here's the Gag Belt. Now get out there and make Toonvale laugh!

---

## 8. Evolution quests

### TOO-E01: "Bubble Blow Lessons" (move tutor)
**Type:** Evolution
**Where:** Bubbleton, the Bubble Bar   **Trigger:** talk to Coach Suds   **Needs:** `TOO_SEAL_2`
**Reward:** teaches **Bubble Blow** (a Soakster that knows it evolves into Bubblebod); free once, then 1 Shiny Shell per lesson (found on Kelp Highway)

> *(A cheerful starfish in a gym whistle. FWEEEET!)*
> **COACH SUDS:** Hey, hey, hey! Wanna learn to blow bubbles like a PRO? Not just round ones!
> **COACH SUDS:** Squares! Stars! Little ducks! The trick is: blow from the heart, not the lungs!
> **COACH SUDS:** Spongelets are naturals. Once a Soakster knows Bubble Blow, watch it grow!
> **COACH SUDS:** First lesson's free. After that, bring me a Shiny Shell from Kelp Highway. I collect 'em.
> *(Choose an Echo. If it's a Spongelet-line Echo:)* **COACH SUDS:** A natural! Look at that duck-shaped bubble!

### TOO-E02: "Pineapple Training Grounds" (landmark)
**Type:** Evolution
**Where:** Pineapple Reef, Bubbleton   **Trigger:** after M04   **Needs:** `TOO_REEF_SAVED`
**Reward:** Bubblebod evolves into Absorbo when it levels up here

> *(A little fish who lives in the Pineapple's doorway.)*
> **PINEAPPLE PERCY:** Ooh, is that a Bubblebod? Nice karate headgear! Hi-YAH! *(He karate-chops a bubble.)*
> **PINEAPPLE PERCY:** Any Bubblebod that levels up right here at Pineapple Reef soaks up the whole sea.
> **PINEAPPLE PERCY:** It gets HUGE. Coral armor. A pineapple helmet, just like my house!
> *(Landmark: a Bubblebod that levels up anywhere inside Pineapple Reef becomes Absorbo.)*

### TOO-E03: "A Dog in Monster Country" (hint for Sleuthane)
**Type:** Evolution
**Where:** Mystery Snack Club clubhouse, Mistwood Lane   **Trigger:** have a Sleuthane in the party   **Needs:** none
**Reward:** a clue that points to Hollowmere

> **SHELBY CLUE:** Whoa, a Sleuthane! Deerstalker hat and everything! But those knees still knock!
> **SHELBY CLUE:** Here's a real mystery: how do you turn a scaredy-dog into a great detective?
> **SHELBY CLUE:** Easy! Find a REAL monster and pull its mask off. Well... "real."
> **SHELBY CLUE:** Toonvale's ghosts are all bedsheets and grunts. Hollowmere, though? Foggy woods. Lochs. Glowing eyes.
> **SHELBY CLUE:** Take your Sleuthane to Hollowmere and level it up there. It'll unmask something, guaranteed!
> *(Sets a Lorebook journal note: "Sleuthane: level up in Hollowmere to become Unmaskane." File 07 has the Hollowmere local who reacts.)*

### TOO-E04: "Never Give Up" (Schemeote's 10 losses)
**Type:** Evolution
**Where:** Dustdevil Canyon, a sign that says "DANGER: FALLING ROCKS (MOSTLY ON ME)"   **Trigger:** talk to Grit McGuffin   **Needs:** none
**Reward:** Never-Quit Counter (key item, shows `TOO_LOSSES`), then 3,000 coins and a Gilded Ink when a Schemeote hits 10 losses

> *(A dusty, bandaged old coyote-ish prospector sits under a crater shaped exactly like himself.)*
> **GRIT McGUFFIN:** Howdy. Name's Grit. I've been chasin' the same speedy bird for forty years.
> **GRIT McGUFFIN:** Fell off nine hundred cliffs. Got anviled six hundred times. Rocket skates? Don't ask.
> **GRIT McGUFFIN:** Caught the bird? Nope! Ever gonna quit? NOPE!
> **GRIT McGUFFIN:** See that Pupyote? Same as me. Losin' doesn't stop 'em. It makes 'em SMARTER.
> **GRIT McGUFFIN:** Once it grows into a Schemeote, it keeps count of every loss. Hits ten... WHOOSH! Rocket time!
> **GRIT McGUFFIN:** Here. A **Never-Quit Counter**. It clicks every time you lose with a Schemeote in your party.
> **GRIT McGUFFIN:** But listen, kid: losin' ten times ain't the point. Gettin' up eleven is.
> *(When the counter hits 10, the Schemeote evolves into Rocketyote at the end of its next battle. Grit calls the Pageturner.)*
> **GRIT McGUFFIN (call):** Heard the boom from here! Ten losses and still swingin'. That's grit, kid. Come get your prize.
> *(Note: Pupyote becomes Schemeote at Lv 18. Losses only count while a Schemeote is in the party, starting from the moment you talk to Grit.)*

---

## 9. NPC lines

### TOO-N: Townsfolk, shops and trainers
*Lines marked (after X) replace the normal line once that flag is set.*

**Gigglesburg (1930s black-and-white; everyone talks like an old-timey cartoon)**
> **NURSE BELLE (Healing Inn):** Hiya, toots! Gimme your Echoes. *(Ding-a-ling!)* Fit as a fiddle!
> **INK SHOP CLERK HANK:** Ink! Get yer ink here! Plain, Fine, and Toon Ink, swell for these parts!
> **GAGSMITH GERTIE (Gag Shop):** Peels, tunnels, magnets, anvils! If it's funny, it's for sale!
> **NANA NIB:** Toonvale was drawn one line at a time, sweetie. So's every Echoweaver.
> **PIP NEWSREEL:** Extra! Extra! *(after `TOO_SHARD`)* EXTRA! The Echoweaver saves Toonvale! Read it twice!
> **WHISTLING MILKMAN:** *(whistles a tune; the milk bottles whistle along)* Mornin'! Mornin'! Mornin'!
> **TINY TIMMY TOOT:** I've got a balloon! It's a balloon of a balloon! Gee, ain't it swell?
> **BANDLEADER BOB:** Every Echo battle needs a good tune. We play faster when you're winnin'!
> **GOSSIP GRETA:** Didja hear? The Mayor tried to laugh last week and nothin' came out. Spooky!
> **GOSSIP GRETA (after `TOO_LAUGHTRACK`):** Didja hear? The Mayor laughed so hard he bounced into next Tuesday!
> **OLD MAN CRANK:** In my day, we didn't HAVE color. We had grey, and we LIKED it! ...Mostly.
> **TIP-GIVER TESS:** Runners stop runnin' when they're dizzy. Dizzy Echoes are easy to Ink!
> **CLUCKSWORTH (the rubber chicken):** *SQUEAK.*
> **NURSERY-RHYME KIDS:** *"Six lands below and one above, where the stories go that no one loves..."*
> **KID (after the rhyme):** My grandpa says that one's just a campfire song. *(The film flickers red for one frame.)*

**Technicolor Crossing (1940s, color splashing in)**
> **FLICKER (Bijou usher):** Now showin': nothing! Unless you help. Then: SOMETHING!
> **PAINT-POT PAULIE:** Color just showed up here one day. SPLAT! Now everything's peachy. Literally.
> **FOLEY FRAN:** *(after S06)* *WHOOSH!* Hi! *DING!* Bye! I love my job.
> **CROSSING GUARD GUS:** Look both ways! Then look up. Anvils.
> **TWIN GIRLS:** We're half black-and-white and half color! We can't decide which half is cuter!
> **TIP-GIVER TOM:** Painted Tunnels work on fast ground runners AND sea rocks. Clever, huh?
> **NOTICE BOARD:** "LOST: one punchline. Answers to 'the funny part.' Reward."

**Cliffhanger Gulch (1950s canyon town)**
> **NURSE DUSTY (Healing Inn):** Howdy, partner! Your Echoes look plumb tuckered. There, all fixed!
> **INK SHOP CLERK SAL:** Our ink's so dry out here, we sell it in bricks. Just kiddin'. Fresh as dew!
> **POSTMASTER PARCEL PETE:** Mail call! If it ticks, it's from WACKO. If it explodes, also WACKO.
> **CLIFF-HOUSE CARL:** My house hangs by one nail. Been that way fifty years. Never fallen! *(creak)* ...Yet.
> **BIRD-WATCHER RUTH:** I keep seein' a blur go by. Grit says it's a bird. I say it's a rumor with feet.
> **WACKO WORKER WALLY:** I test the springs. *BOING.* I test the springs. *BOING.* I love my job.
> **OLD LADY GALE (after S01):** My house spins now! Spins! I've never felt so young!
> **GOSSIP GLADYS:** That Wackoff fella's blown up his lab nine hundred times. Rebuilt it nine hundred and one.
> **WIND WATCHER WES:** Canyon's mighty windy some days. Twisterdevils love it. Level one up in the wind and it whirls up bigger!
> **WIND WATCHER WES:** And a Whirlspin? Fifty spinnin' moves and it's a whole cyclone. Take my tally.
> *(Gets the **Spin Tally** (key item): counts spinning moves used by a Whirlspin in the party. At 50, it Ascends into Cyclonemaw at its next level up.)*
> **BRENDA (after M03):** I quit the Redactors. I work springs now. *BOING.* It's very productive.

**Bubbleton (seafloor town, bright 1990s colors)**
> **NURSE CORALINE (Healing Inn):** Bubbles in, bubbles out! Your team's sparkling clean, hon!
> **INK SHOP CLERK FINN:** Waterproof Ink! It's just Ink. Everything down here's waterproof. Sort of.
> **COACH SUDS:** FWEEET! Bubble lessons at the Bubble Bar! Squares, stars, little ducks!
> **CORNELIUS COINSWORTH:** Talk costs money. ...That was three pennies. Shoo!
> **CORAL KID:** The reef's all colorful again! I painted a fish purple. He likes it!
> **GRUMPY SQUID SID:** I live next to a giant pineapple. Do you know how loud pineapples are? LOUD.
> **JELLY JAN:** Wanna see a jellyfish dance? *(bzzzt)* Ow. Okay. That's the dance.
> **SURFER SANDY:** Surf's up! Well, down. We're under it. Surf's... sideways?
> **GOSSIP GILL:** Psst. They say the Captain's never been past the drop-off. *(after C3)* ...They say he goes every day now!
> **CAPTAIN BARNACLE (after C3):** Arr. Went to the deep part again today. Saw a fish shaped like a hat.

**Mistwhistle Village (1970s mystery-cartoon fog)**
> **NURSE IVY (Healing Inn):** Don't mind the creaky floor, sweetie. It's friendlier than it sounds.
> **SHOPKEEPER MOSS (Ink Shop):** We're open! Every sign was shakin' before. Now they're just wavin'.
> **MADAME MYSTERY:** The spirits say you'll buy a Fine Ink today. ...They're very pushy, the spirits.
> **SHEETSWORTH:** Good evening. Might I recommend the Spooky Sheet? Freshly laundered.
> **SHELBY CLUE:** Every mystery has three clues. Unless it has two. Then you look harder!
> **LANKY LARRY (Mystery Club):** Like, man, these snacks are a mystery and a half. Want one? Nope, they're gone.
> **FOGGY FRED:** I swear I saw a REAL ghost once. Turned out it was laundry. Spooky laundry.
> **NERVOUS NED:** Is it safe now? Are the ghosts gone? *(Sheetsworth waves)* AAH! ...Oh. Hi, Sheetsworth.
> **GOSSIP GERT:** Folks are movin' back in now the fake ghosts are unmasked. Real ones are welcome. They knock.

**Lightbox Studios (the newest era, smooth 3D shine)**
> **NURSE PIXIE (Healing Inn):** Your Echoes look great! Like, render-quality great!
> **INK SHOP CLERK REX:** We sell all the Inks. In 4K. They look sharper. They work the same.
> **DIRECTOR REEL:** CUT! ...Sorry. Habit. Hello!
> **MISS PENCILWORTH:** Twenty-four drawings a second, dear. That's a lot of love per second.
> **SMUDGE (after `TOO_SMUDGE_LAUGHED`):** Hey! I'm an assistant animator now. I make the mistakes. On purpose.
> **SMUDGE:** Heh. Want to hear a joke? Why did the eraser go to school? To get rid of its mistakes. HA HA HA!
> **SMUDGE:** ...I'm still learning the timing.
> **INTERN ISLA:** I fetch coffee for the pencils. They're very demanding pencils.
> **STUNT DOUBLE DEX:** I'm the one who gets anviled in every scene. Best job in the world! *(BONK)* See?
> **SCRIPT WRITER SAM:** I'm writing a story where the hero saves a cartoon world. Too unrealistic?
> **GOSSIP GIGI:** Director Reel's a Champion, you know. The Grand Anthology kind. He made his Echoes famous!
> **VOICE ACTOR VAL:** *(in six voices at once)* Hello! Howdy! Greetings! Ahoy! Boo! Hi!

**Inkwell Spire**
> **INKARA (before `TOO_SHARD`):** *(a faint scratch of a pen; she draws a tiny, tired frown)*
> **INKARA (after `TOO_SHARD`):** *(she draws {STARTER} with a little party hat)*
> **INKARA (after `TOO_ERAZOR_HOME`):** *(she draws a line; Erazor erases half of it; they both look pleased)*

### Route trainers
**Whistle Lane**
> **SCHOOLKID SKIP:** Bet my Echo can bounce higher than yours! **BATTLE:** Squeakit Lv 5, Pupyote Lv 6 → *(defeat)* "Aw, shucks! You bounced me right outta my shoes!"
> **PICNIC PATSY:** You stepped on my picnic! Now you gotta battle! **BATTLE:** Snackpup Lv 7 → *(defeat)* "Fine. Want a sandwich? It's mostly mustard."
> **TUBA TOMMY:** *(toots)* **BATTLE:** Duckat Lv 6, Spinnip Lv 7 → *(defeat)* "*(sad toot)*"

**Dustdevil Canyon**
> **PAINTER PAM:** This road? I painted it! Walk into it, I dare ya! **BATTLE:** Pupyote Lv 18, Spinnip Lv 18 → *(defeat)* "Okay, okay. Here's a REAL road."
> **ROCKET RONNIE:** Three... two... one... *(fizzle)* Battle instead? **BATTLE:** Schemeote Lv 19, Tinkerbeetle Lv 18 → *(defeat)* "*(KABOOM)* Oh, NOW it launches."
> **COWPOKE CODY:** This canyon ain't big enough for the two of us! It's huge, but still! **BATTLE:** Spinnip Lv 19, Duckat Lv 19, Pupyote Lv 20 → *(defeat)* "Fine, I'll take the other canyon."

**Kelp Highway**
> **SCUBA SUE:** I hold my breath during battles. Makes 'em exciting! **BATTLE:** Spongelet Lv 24, Ottskip Lv 24 → *(defeat)* "*(GASP)* Okay, breathing now."
> **FISHERMAN FRANK:** Caught a boot. Then another boot. Now I'm battling! **BATTLE:** Ripplet Lv 24, Spongelet Lv 25 → *(defeat)* "Maybe I'll catch a third boot."

**Mistwood Lane**
> **SLEUTH STEVIE:** An Echoweaver in the fog? Suspicious! Let's battle and find out! **BATTLE:** Snackpup Lv 29, Mysterhound Lv 30 → *(defeat)* "Mystery solved: you're just good."
> **CAMPER CARLA:** Wanna hear a scary story? Okay, it's about a battle. You lose! **BATTLE:** Fledgedge Lv 29, Duatpup Lv 30 → *(defeat)* "...That's a scary ending for ME."

---

## 10. Pageturner contacts

**GAGSMITH GERTIE** (added after M02)
> **Call 1:** Sugar! New shipment of Banana Peels. Extra slippery. I slipped on three just unpacking 'em!
> **Call 2:** Tip: Giant Magnets work on ANY Echo holdin' an item. Even a fork. Ask a Pupyote!
> **Call 3 (after `TOO_SHARD`):** Ya hear that? That's Toonvale laughin'. Every single gag in my shop is smilin'.

**PROFESSOR WACKOFF** (added after C2)
> **Call 1:** Eureka-ka-BOOM! I invented a phone that calls people! ...Oh, it's just the Pageturner. Hello!
> **Call 2:** New invention: Self-Tying Shoes! They tied themselves to each other. I'm on the floor. Send help. Or don't. I'm fine.
> **Call 3 (rematch, after `TOO_SEAL_4`):** I've rebuilt my team! Bigger booms! Come to the Testing Range! *(Rematch team +10 levels.)*

**PIP NEWSREEL** (added after M01)
> **Call 1:** EXTRA! EXTRA! Gossip! Captain Barnacle was seen... no, I promised. No news!
> **Call 2:** EXTRA! Shelby from the Mystery Snack Club says there's a case with your name on it! Literally. It says {PLAYER}.
> **Call 3 (after `INTERLUDE_3_DONE`, if not `TOO_ERAZOR_HOME`):** EXTRA! EXTRA! Somethin' big and pink is sleepin' at the Spire! Get over here! *(Starts TOO-T2.)*

---

## 11. Evolution checklist

| Echo | Requirement | Where/how in this file (mission ID) |
|---|---|---|
| Saturdaze → Pixmouse | Remaster Reel | Flicker restores the old cartoon at the Bijou, Technicolor Crossing (TOO-S04) |
| Rocketyote → Contraptor | Mail-Order Crate | Postmaster Parcel Pete's lost crates, Cliffhanger Gulch (TOO-S01) |
| Soakster → Bubblebod | Knows Bubble Blow | Coach Suds, move tutor at the Bubble Bar, Bubbleton (TOO-E01) |
| Bubblebod → Absorbo | Level up at Pineapple Reef | Pineapple Reef landmark, opened in TOO-M04; Pineapple Percy explains (TOO-E02) |
| Snackpup → Mysterhound | Feed it 10 Mystery Snacks | Shelby Clue's Mystery Snack Club, 10 cases (TOO-S02); 3 more from Constable Mudge in Hollowmere (07, HOL-E02) also count |
| Sleuthane → Unmaskane | Level up in Hollowmere | Shelby Clue's hint (TOO-E03); file 07 has the Hollowmere local |
| Tycoonard → Vaultduck | Lucky Dime | Cornelius Coinsworth's lost dime, Bubbleton Bank (TOO-S03) |
| Inkdrake → Animadrake | Golden Pencil | Director Reel's screen test, Lightbox Studios (TOO-S05); pointed to by Miss Pencilworth (TOO-P) |
| Schemeote → Rocketyote | Lose 10 battles with it in the party | Grit McGuffin's Never-Quit Counter, Dustdevil Canyon (TOO-E04) |
| Doodlet (Paragon) | Paragon Egg | Miss Pencilworth's Unfinished Sketch (TOO-P) |
| Penniquack → Tycoonard (bonus) | Level up with 50,000 coins | Hinted by Coinsworth (TOO-S03) |
| Twisterdevil → Whirlspin | Level up in windy weather | Wind Watcher Wes: Dustdevil Canyon is often windy (TOO-N) |
| Whirlspin → Cyclonemaw | Use spinning moves 50 times | Wind Watcher Wes and his Spin Tally, Dustdevil Canyon (TOO-N) |
| Titanox / Gauntlord (cross-file) | Hold Taleshard Echoes | Laughter Taleshard Echo given by Inkara (TOO-M06) |
| Inkara / Erazor Awakening | Both Pacted and in the party | TOO-T1, TOO-T2 |

---

## 12. The Expanded Toonvale: new Echoes, NPCs, quests and gear

*Expansion draft. Adds 50 new Echo families (see `tools/expansion/toonvale.py` and `ROSTER.md`), new corners of the map,
new townsfolk, 22 side quests, 16 evolution quests and the new **Wardrobe** (wearable gear). Nothing above this line changes.*

### 12.1 What the expansion adds

Toonvale was always drawn in order, oldest era to newest. The expansion fills in the gaps between the old pages:
a silent-film studio lot, a jazz cellar, storybook meadows, a Saturday-morning suburb, a stop-motion workshop,
a snowy holiday-special village, a foggy bog and a tropical island. Each new corner keeps the realm's color rule.

**The color rule still holds.** Flickerlot, the Velvet Crackle, the Toadstool Ring, Gigglesburg Pier and the Anvil Tower
sit in the black-and-white zone, and stay black-and-white with film grain. Every other new place is reached only
through Technicolor Crossing (or later), so it is already in color. If an Echo Ascends into a "full-color" stage
inside the black-and-white zone, the screen shows that one frame of color (like {STARTER}'s flash in TOO-M01), then
the film filter takes over again until the player reaches Technicolor Crossing.

### 12.2 New areas

| # | Area | Era / look | How to get in | What's there |
|---|---|---|---|---|
| N1 | **Flickerlot** | 1910s-1920s silent-film studio lot. Black-and-white, title cards instead of speech bubbles, a hand-cranked camera clatter | East of Inkspill Landing over the Film-Strip Bridge. Open from `TOO_ARRIVED` | Stage One (a tiny vaudeville stage), the Props Barn, the Film Vault, Continuity Clara's desk. Wild Shysaur, Satchkit, Luckleveret |
| N2 | **The Velvet Crackle** | 1930s jazz cellar under Gigglesburg's bandstand. Black-and-white, a crackling microphone, round tables, a tiny stage | Stairs behind the Bandstand. Open from `TOO_ARRIVED`; the band plays fully after `TOO_LAUGHTRACK` | Miss Vivi Vibrato, Ivory Ike (Torch Song tutor), open-mic nights. Crooneal sings here at night |
| N3 | **Pastel Hollow** | 1930s storybook shorts: soft pastel colors, fairy-tale cottages, everything sways to strings | South road from Technicolor Crossing (cartoon hedges: Cut). Needs `TOO_SEAL_1` and `TOO_COLOR_SEEN` | Three Little Cottages, Big Top Bluff (a circus), Old Whittlewick's toy workshop, Dawdle Fair (a carnival). Wild Huffcub, Earpotto, Stringecko |
| N4 | **Rerun Row** | 1960s-1990s Saturday-morning TV suburb: flat bright colors, TV-shaped houses, a laugh track that plays from the lamp posts | The Channel Trolley from Technicolor Crossing. Needs `TOO_SEAL_1` | Basketwood Park, Playpen Park, the Bubble Fountain, the Toybox Emporium, the Closet Works, the Morphwell house, Game-Night Gwen's rec room, Hutch Field. Many new Echoes |
| N5 | **Clayhand Workshop** | Stop-motion clay studio inside the cliff in Cliffhanger Gulch. Thumbprints on everything, everything moves in little jerks | Door below the post office. Open from first arrival in Cliffhanger Gulch | Inventor Ogden Crumpet, clay bins, a toy train track. Wild Lumpnewt, Browkit |
| N6 | **Jinglemoor** | 1960s holiday-special village: felt-and-wire stop-motion look, snow that falls in little cotton balls | Painted cliff ladders north of Cliffhanger Gulch (Climb). Needs `TOO_SEAL_2` | The sleigh paddock, Glimmering Hall (an ice palace), Grumble Crag, Frostfeather Peak (blizzards), the Pinecone Glacier |
| N7 | **Mudgrumble Bog** | 2000s swamp-movie look, mossy and glossy, with a cozy outhouse that is somehow a landmark | Off the lower end of Mistwood Lane, by the Mystery Snack Club bus stop. Needs `TOO_SEAL_1` and `TOO_COLOR_SEEN` | Old Bogsworth's cottage, the Oddpine Shack (a mystery-summer shack). Wild Bogling, Deltray |
| N8 | **Sunpatch Isle** | Early-2000s island-movie colors: warm sunsets, flower leis, a scorched crater in the palm trees | The WACKO Diving Bell's new "Surface Stop" (bell pops up at the island). Needs `TOO_SEAL_2` | The Crash Crater, Copperkettle Cove (a sea cave full of old teakettles), Beachcomber Bo's hut. Wild Experibat, Lampkit, Swimwhim |

**New landmarks inside old places**

| Landmark | Where | Why it matters |
|---|---|---|
| **Gigglesburg Pier** | Black-and-white harbor behind the Gag Shop | Swabling splash here; Swabbie Nell's boat |
| **The Toadstool Ring** | A hidden glade off Whistle Lane (cartoon hedge: Cut after `TOO_SEAL_1`, or crawl through a rabbit hole before) | Capshrew village; Elder Puffcap |
| **The Anvil Tower** | A tower of stacked anvils behind the Gag Shop, Gigglesburg | Climbed in TOO-S23. Wingpop's evolution spot (top floor) |
| **The Moonshot Lair** | A villain-lair film set carved into the cliffs of Cliffhanger Gulch | Gloomvark and its goggled grubs; a moon-shaped blimp |
| **Ember Mesa** | Hot red mesa at the west end of Dustdevil Canyon | Scarmander; Old Kettlebrew's tea stall sits at the foot |
| **The Scrap Lot** | Behind Lightbox Studios' water tower. Needs `TOO_SEAL_3` | Cubeshell; Beep Bolton |
| **Lightbox Gift Shop** | Front lot of Lightbox Studios. Needs `TOO_SEAL_3` | Merch Marla sells the School Yearbook |
| **The WACKO Secret Elevator** | Behind the WACKO Factory's broom closet | TOO-S18; the Spy Fedora |

### 12.3 New flags

| Flag | Meaning |
|---|---|
| `TOO_COLOR_SEEN` | The player has walked into Technicolor Crossing once (color is back for good) |
| `TOO_BLOOPER_BOOK` | Got the Blooper Book (TOO-S09); it shows every Toonvale counter below |
| `TOO_CRACKLE_1`, `TOO_CRACKLE_2` | Velvet Crackle quest parts done (TOO-S10) |
| `TOO_FLEES` | Battles fled with a Stringecko-line Echo in the party (shown in the Blooper Book) |
| `TOO_HONEST` | Set in TOO-E07 if the player tells Whittlewick the truth |
| `TOO_JINGLE_SAVED` | TOO-E08 finished on the kind path; Jinglemoor's feast happens every snowfall |
| `TOO_ROW_PASS` | Channel Trolley pass (TOO-S19 or the Trolley conductor) |
| `TOO_CHEER`, `TOO_JEER` | Count of Cheer and Jeer deeds done at the Cheer & Jeer Board (TOO-S24); each one moves `ALIGN` |
| `TOO_NEIGHBORS_1` ... `_3` | Ovalpuff's three neighbor errands (TOO-S25) |
| `TOO_RERUN_1` ... `TOO_RERUN_5` | The Redactor Reruns arc (TOO-S26 to TOO-S30) |
| `TOO_STET_LAUGHED` | Supervisor Stet laughed (TOO-S30) |
| `GEAR_<NAME>` | One flag per wearable item owned (see 12.9) |

### 12.4 New rules the expansion needs

- **`ALIGN` in Toonvale.** The Hero/Villain meter (`ALIGN`, from Capeworth) can now also be moved in Toonvale, so
  Scarmander and Gloomvark can branch in any realm order. Moves come from the Cheer & Jeer Board (TOO-S24) and from
  choices marked `ALIGN +10` / `ALIGN -10` below. "High Hero meter" means `ALIGN` ≥ +30; "high Villain meter" means `ALIGN` ≤ -30.
- **The Blooper Book counters.** These per-Echo counters are tracked by the game and shown in the Blooper Book:
  battles won while leading (Shysaur line), critical hits (Hoopeck line), losses to smaller Echoes (Bobkit line), Brawl-type KOs
  (Cagepeep line), KOs of higher-level Echoes (Radigope line), items stolen with Snatch (Snackbadge line), Gale-type KOs
  (Hutchling line), side quests finished in the party (Ovalpuff line), minigames played in the party (Quokkit line), steps
  while leading (Swimwhim line), battles fled (Stringecko line), Grant Wish uses (Lampkit line). They count from the moment
  the Echo is caught, even before the player owns the Blooper Book.
- **Side quests count anywhere.** For Ovalpuff, any side quest (`XXX-S##`) in any realm counts, not only Toonvale's.
- **Minigames count anywhere.** For Quokkit, any minigame in any realm counts (Stack Attack in Respawn Reach too).
- **"Smaller" and "higher-level".** "Smaller Echo" means a lower-level foe. "Higher-level" means the foe's level is above yours when the battle starts.
- **"Older Blaze-type"** means a Blaze-type Echo in the party at a higher level than the Scarmander-line Echo.
- **Wardrobe.** A new gear system (12.9). Six slots. Gear works for the player, not for Echoes.

### 12.5 Where to find them: all 50 new families

*Levels assume Toonvale is the first Realm. Wild levels scale with `SEALS` like everything else in this file.
"Runner" means a Chase runner (TOO-M02 rules).*

| # | Family (Stage I) | Type | Where it first appears | How | Lv |
|---|---|---|---|---|---|
| 1 | **Shysaur** | Stone/Toon | Flickerlot, Stage One (peeks from behind the curtain) | Stand still for 3 seconds and it tiptoes out; walk toward it and it hides | 4-7 |
| 2 | **Blotpole** | Toon/Shadow | Inkspill Landing, the spilled-ink puddles | Runner (slides through ink; Banana Peel or Painted Tunnel) | 3-6 |
| 3 | **Satchkit** | Toon | Flickerlot, the alley behind the Props Barn | Runner holding a prop (Giant Magnet pulls the prop and the kit) | 4-7 |
| 4 | **Luckleveret** | Toon | Flickerlot Film Vault; rare (5%) on Whistle Lane | Runner, very fast (Painted Tunnel) | 5-8 |
| 5 | **Crooneal** | Toon | The Velvet Crackle, Gigglesburg, on stage at night | Sings one song during open mic, then battles (after TOO-S10 Part 1) | 6-9 |
| 6 | **Swabling** | Tide | Gigglesburg Pier (black-and-white); also Kelp Highway | Wild in the water by the pier; fishing spots | 6-9 |
| 7 | **Huffcub** | Gale | Pastel Hollow, the meadow by the Three Little Cottages | Runner; it huffs your gag away unless you use the Anvil | 12-15 |
| 8 | **Hoopeck** | Verdant/Toon | Whistle Lane, in the dancing trees (follow the *tok-tok-tok*) | Flying runner (Falling Anvil) | 5-8 |
| 9 | **Radigope** | Toon | Whistle Lane dirt holes | Pops out of a random hole; paint a Painted Tunnel over the last open hole | 5-9 |
| 10 | **Bobkit** | Toon | Gigglesburg alleys and rooftops | Runner chasing a mouse; Banana Peel | 6-9 |
| 11 | **Cagepeep** | Toon/Gale | Technicolor Crossing rooftops and the Bijou marquee | Flying runner (Falling Anvil); hides a tiny mallet | 12-15 |
| 12 | **Glumrus** | Tide/Toon | Technicolor Crossing fountain (it is always already sitting there) | Walk up. If you run from it, it is waiting at the next screen too | 12-15 |
| 13 | **Gobblurt** | Toon | Whistle Lane, the farm fence nearest Gigglesburg | Walk up (you will hear it first) | 6-9 |
| 14 | **Zapcocoon** | Volt | Cliffhanger Gulch, the rocket chimneys of the WACKO Factory | Wild; more at night | 17-20 |
| 15 | **Wispjel** | Spirit/Tide | Spookington Manor at night; Mistwhistle pond | Floats up to say hi (it never runs) | 29-32 |
| 16 | **Earpotto** | Gale/Toon | Pastel Hollow, Big Top Bluff | Wild around the circus tents; hides under its ears | 13-16 |
| 17 | **Stringecko** | Verdant/Toon | Pastel Hollow, outside Old Whittlewick's workshop | Runner (its strings snag on a Giant Magnet) | 12-15 |
| 18 | **Snackbadge** | Toon | Rerun Row, Basketwood Park | Runner carrying a picnic basket (Giant Magnet) | 13-16 |
| 19 | **Cavedillo** | Stone/Toon | Dustdevil Canyon, the rock quarry | Rolls into a ball and runs (Banana Peel does nothing; use the Painted Tunnel) | 14-15 |
| 20 | **Tiptoenet** | Toon/Shadow | Technicolor Crossing, only at night | Cannot be stopped by gags. Found and caught through TOO-S22 (then rare at night) | 14-18 |
| 21 | **Sourpine** | Toon/Venom | Jinglemoor, Grumble Crag | Wild; sneaks up behind you | 17-19 |
| 22 | **Glimmerkid** | Radiant/Frost | Jinglemoor sleigh paddock (it hides at the back) | Walk up slowly; its nose glows brighter when it trusts you | 17-19 |
| 23 | **Lumpnewt** | Toon/Stone | Clayhand Workshop clay bins | Wild; looks like a lump of clay until it blinks | 17-20 |
| 24 | **Capshrew** | Verdant/Toon | The Toadstool Ring off Whistle Lane | Wild in groups of 2-3 (double battles) | 6-9 |
| 25 | **Draftgolin** | Mind | Gigglesburg Town Hall steps | Sits on the bottom step; walk up | 8-10 |
| 26 | **Hutchling** | Toon/Gale | Rerun Row, Hutch Field (asleep on hutch roofs) | Walk up while it naps | 13-16 |
| 27 | **Napybara** | Toon | Gigglesburg Healing Inn garden, on the cushions | Walk up; it does not wake up until the battle starts | 7-10 |
| 28 | **Sproutshell** | Metal/Toon | WACKO Factory scrap bins, Cliffhanger Gulch | Wild | 17-19 |
| 29 | **Morphlet** | Toon | Rerun Row, the Morphwell house yard (one gift in TOO-E19); wild rare in Rerun Row | Disguised as a mailbox, a bench or a staircase. Bump into it | 13-16 |
| 30 | **Bravotter** | Tide/Toon | Rerun Row, Playpen Park pond | Runner that crawls fast (Banana Peel) | 13-15 |
| 31 | **Ovalpuff** | Tide/Toon | Bubbleton, the stoops of Coral Court | Walk up; it waves first | 23-26 |
| 32 | **Goggalago** | Mind/Metal | Rerun Row, basement windows (a glow under the houses) | Wild at night | 15-17 |
| 33 | **Scarmander** | Blaze | Dustdevil Canyon, Ember Mesa | Wild; frowns at you from a rock | 15-17 |
| 34 | **Wishfin** | Tide/Toon | Rerun Row, the Bubble Fountain | Wild in the water; it poofs into a pebble when scared | 13-16 |
| 35 | **Agentidna** | Toon/Shadow | Rerun Row backyards | Wild. Stares blankly. Sometimes vanishes mid-battle and reappears behind you | 14-16 |
| 36 | **Zipperbot** | Metal/Toon | Rerun Row, Toybox Emporium (aisle 3, at night) | Runner chasing a taco (Giant Magnet pulls its zipper) | 14-17 |
| 37 | **Hoarhoot** | Frost | Jinglemoor, the lower slopes of Frostfeather Peak | Flying runner (Falling Anvil, it says "oof" in a tiny voice) | 15-17 |
| 38 | **Deltray** | Mind/Shadow | Mudgrumble Bog, around the Oddpine Shack, only in fog or at night | Glides in the air (Falling Anvil); it winks before it runs | 18-22 |
| 39 | **Quokkit** | Toon | Rerun Row, Game-Night Gwen's yard | Runner after a balloon (pop the balloon with the Anvil) | 13-15 |
| 40 | **Antlerret** | Verdant/Spirit | Whistle Lane mossy rocks, mornings only (rare) | Walk up slowly | 6-9 |
| 41 | **Browkit** | Toon/Mind | Clayhand Workshop, by the toy train | Wild; raises one eyebrow at you | 18-20 |
| 42 | **Swimwhim** | Tide | Sunpatch Isle lagoon; Kelp Highway | Wild; forgets the battle halfway and swims in circles | 18-24 |
| 43 | **Tuskjerbo** | Frost/Toon | Jinglemoor, the Pinecone Glacier | Runner chasing a frozen pine cone. Pull the pine cone with the Giant Magnet and the jerbo follows | 18-22 |
| 44 | **Wingpop** | Metal/Toon | Rerun Row, Toybox Emporium (top shelf) | Wild; it "flies" off the shelf and falls. Catch it before it lands | 14-17 |
| 45 | **Bogling** | Verdant | Mudgrumble Bog mud pools | Wild; grumbles. Sits in the mud and won't come out unless you battle | 14-16 |
| 46 | **Cubeshell** | Metal | Lightbox Studios, the Scrap Lot | Wild; it slowly stacks trash cubes | 30-33 |
| 47 | **Gloomvark** | Shadow/Toon | Cliffhanger Gulch, the Moonshot Lair | Wild; tries a tiny freeze ray on you first (it misses) | 17-19 |
| 48 | **Scaryak** | Toon/Fright | Rerun Row, the Closet Works (the door warehouse) | Bursts out of a random door; Painted Tunnel on the right door | 15-17 |
| 49 | **Experibat** | Toon/Venom | Sunpatch Isle, the Crash Crater | Runner with four arms (it steals your Banana Peel and throws it back; use the Anvil) | 17-19 |
| 50 | **Lampkit** | Toon/Spirit | Sunpatch Isle, Copperkettle Cove | Rub any teakettle; one in ten has a Lampkit inside | 18-20 |

*Encounter notes:* Antlerret and Luckleveret are rare (5%). Tiptoenet is rare (3%) at night after TOO-S22.
The Flickerframe Specs (gear) raise every Toon-type rate in Toonvale.

---

### 12.6 New NPCs

*Trainer teams use the listed levels and the realm's scaling rule (Section 1). Lines marked (after X) replace the normal line once that flag is set.*

#### Flickerlot (silent era, black-and-white)

**CONTINUITY CLARA** — Flickerlot, the desk by the gate. A brisk woman in a cardigan with six pencils in her bun.
She writes down everything. *Everything.* Gives the Blooper Book (TOO-S09).
> **CONTINUITY CLARA:** Name? Echo? Shoe size? Never mind, I've got it. *(scribble)*
> **CONTINUITY CLARA:** Every take counts, dearie. Even the ones where you fall over. ESPECIALLY those.
> **CONTINUITY CLARA:** Your hat moved two inches since the last scene. I've made a note.
> **CONTINUITY CLARA (after `TOO_BLOOPER_BOOK`):** Check your Blooper Book! I logged seven of your trips today.

**SILENT SID** — Flickerlot, Stage One. The lot's director. He never speaks; every line appears on a title card with a curly border.
He points a lot. Trainer.
> **SILENT SID:** *(title card)* "YOU THERE! YES, YOU!"
> **SILENT SID:** *(title card)* "WE NEED A STAR. YOU HAVE A FACE. CLOSE ENOUGH."
> **SILENT SID:** *(title card)* "BATTLE! ACTION! DRAMA!" *(He mimes all three.)*
> **BATTLE:** Silent Sid (Shysaur Lv 7, Satchkit Lv 7, Luckleveret Lv 8)
> **SILENT SID (if you win):** *(title card)* "MAGNIFICENT!!" *(a second card)* "TOO MANY EXCLAMATION POINTS? NO SUCH THING."

**PROPSMASTER POCKETS** — Flickerlot, the Props Barn. A gangly man in a coat with forty pockets. He loses things in all of them.
> **PROPSMASTER POCKETS:** Ladder? Pocket nine. Pie? Pocket twelve. My lunch? ...Still looking.
> **PROPSMASTER POCKETS:** A good prop is like a good friend. Always there when you reach for it.
> **PROPSMASTER POCKETS (after TOO-S11):** Pocket forty! I found my lunch! It was a sandwich. It WAS.

#### Gigglesburg (black-and-white)

**MISS VIVI VIBRATO** — The Velvet Crackle. The club's star singer: tiny, huge-eyed, a voice like a squeaky music box.
She ends every sentence with a little scat: "doo-wah!" Trainer.
> **MISS VIVI VIBRATO:** Welcome to the Velvet Crackle, sugar! Doo-wah!
> **MISS VIVI VIBRATO:** We had the hottest little band in town. Then the laughs left, and the notes went flat.
> **MISS VIVI VIBRATO:** A song without a laugh in it is just... noise with manners.
> **BATTLE:** Miss Vivi Vibrato (Crooneal Lv 9, Swabling Lv 8, Gobblurt Lv 9)
> **MISS VIVI VIBRATO (if you win):** Oh, you're a hit! A smash! A real doo-wah-dandy!
> **MISS VIVI VIBRATO (after `TOO_CRACKLE_2`):** Every night's a full house now. Bring your Crooneal by. It's got pipes!

**IVORY IKE** — The Velvet Crackle, at the piano. An old, round bear-ish fellow who plays with his eyes shut and talks in rhythm.
Move tutor: **Torch Song** (a sound move).
> **IVORY IKE:** Ba-dum. Hello. Ba-dum. Sit down. Ba-dum-tss. Have a peanut.
> **IVORY IKE:** Wanna learn a tune, friend? A sound move. The kind you feel in your toes.
> **IVORY IKE:** It's called Torch Song. First lesson free. After that, bring me a peanut. Any peanut.
> *(Teaches Torch Song to any Echo that can learn sound moves. Cost after the first: 1 Ballpark Peanut, sold at the Gag Shop for 50.)*

**LOST-AND-FOUND LOU** — Gigglesburg Town Hall, a tiny window marked LOST & FOUND. A pale, patient goose in a visor.
Everything in his shelves came home eventually. Starts TOO-E06.
> **LOST-AND-FOUND LOU:** Lost something, friend? Everyone has. It's why I keep the window open.
> **LOST-AND-FOUND LOU:** A mitten, a kite, a cousin. They all come home. Sooner or later.
> **LOST-AND-FOUND LOU:** Except one thing. Biggest thing ever lost in Toonvale. Pink. Rubbery. You know.
> **LOST-AND-FOUND LOU (after `TOO_ERAZOR_HOME`):** Crossed it off my list! First time in years. I cried a little. Into the visor.

**CHEF RICOTTA ROSA** — Gigglesburg Healing Inn kitchen. A loud, warm hen with a wooden spoon she conducts with.
Sells Hot Lasagna after TOO-S12.
> **CHEF RICOTTA ROSA:** In my kitchen we have three rules! Stir! Taste! Stir again!
> **CHEF RICOTTA ROSA:** You look thin. Your Echoes look thin. EVERYONE looks thin. Sit!
> **CHEF RICOTTA ROSA (after TOO-S12):** Hot Lasagna, fresh from the oven! 300 coins a pan! Mind the cheese, it's lava!

**SWABBIE NELL** — Gigglesburg Pier, aboard a rowboat named *The Leaky Teacup*. A squinty, tough old sailor lady with arms like
hams, who laughs "hah-hah!" in two short barks. Trainer. Starts TOO-S15.
> **SWABBIE NELL:** Hah-hah! A landlubber! Mind the planks, they bite.
> **SWABBIE NELL:** I've been in every brawl from here to Bubbleton. Lost one. Once. To a seagull.
> **SWABBIE NELL:** Strength ain't in the arms, kid. It's in what ya eat for breakfast. And mine's kelp.
> **BATTLE:** Swabbie Nell (Swabling Lv 9, Swabling Lv 9)
> **SWABBIE NELL (if you win):** Hah-hah! Ya got gumption. And a decent left hook.

**BIRDCAGE BERTRAM** — Gigglesburg, Bertram's Bird Shop. A fussy, polite little hound in a waistcoat who double-checks every window twice, just in case.
> **BIRDCAGE BERTRAM:** Good day. One moment. *(He checks the window. Twice.)* Splendid. A customer.
> **BIRDCAGE BERTRAM:** The tiny birds here look sweet. They are not. They beat bruisers for breakfast.
> **BIRDCAGE BERTRAM:** A Cagepeep that beats fifteen Brawl-type Echoes grows a whole golden cage to ride. Mark my words.

**WHISKERS WILHELMINA** — Gigglesburg, a mousehole in the Gag Shop wall. A clever mouse in a tiny apron. Every Bobkit in town has chased her. None have won.
> **WHISKERS WILHELMINA:** Psst. Down here. No, lower. Hello!
> **WHISKERS WILHELMINA:** The Bobkits chase me every day. I win every day. I feel a LITTLE bad.
> **WHISKERS WILHELMINA:** But here's a secret. Every time one gets outsmarted, it gets up and tries again. Smarter.
> **WHISKERS WILHELMINA:** Lose five battles to smaller Echoes, then level up, and a Pouncebob learns to wear a skillet. Clever kitty!

**CLERK QUILLBY** — Gigglesburg Town Hall, the records desk. A tall, nervous pangolin-ish man with ink on every finger. He stamps things to calm down.
> **CLERK QUILLBY:** Do you have an appointment? No? That's fine. *(stamp)* Now you do.
> **CLERK QUILLBY:** Every rule in Gigglesburg starts as a little idea on these steps. Most of them are about pie.
> **CLERK QUILLBY:** Rule 47: no frowning at the Bandstand. Rule 48: see Rule 47. *(stamp)*

#### Whistle Lane and the Toadstool Ring (black-and-white)

**LUMBERJILL JO** — Whistle Lane, a stump by the dancing trees. A big, cheerful woman in a checkered hat who counts every *tok* she hears.
> **LUMBERJILL JO:** Hear that? *Tok-tok-tok.* That's a Hoopeck. Drills right through my best trees. Ha!
> **LUMBERJILL JO:** They aim for the weak spot. Every. Single. Time. That's a critical hit, friend.
> **LUMBERJILL JO:** Land thirty of those with a Cackledrill and it'll whirl up into a full drill-bird.

**ELDER PUFFCAP** — The Toadstool Ring. A tiny old shrew with a white whisker beard and a plum cap. Speaks in little rhymes, badly.
> **ELDER PUFFCAP:** Welcome, tall one, to our ring! We sing and sing and sing and... sing.
> **ELDER PUFFCAP:** Rhyming's hard. I do my best. Now sit down and take a rest. Ha! Got one!
> **ELDER PUFFCAP:** One shrew is a shrew. Three shrews is a village! Bring three, and a Sporeshrew grows wise.

#### Technicolor Crossing

**CONSTABLE SNOOZE** — Technicolor Crossing, beside the fountain. A droopy-eyed walrus policeman who speaks very slowly and is always already where you're going.
> **CONSTABLE SNOOZE:** ...Oh. Hello. You're here. ...So am I.
> **CONSTABLE SNOOZE:** *(You walk to the Bijou. He is already there.)* ...Hello again.
> **CONSTABLE SNOOZE:** A Mopetusk that wins as the last Echo standing... it was there all along. Level 40 and it gets big. ...Zzz.

**HOLE-IN-ONE HAL** — Technicolor Crossing, a map stall with every map upside down. A sly gopher in a flat cap.
> **HOLE-IN-ONE HAL:** Lookin' for somewhere? I've dug a tunnel to everywhere. Mostly the wrong where.
> **HOLE-IN-ONE HAL:** A Burrowise that levels up here pops out in the wrong town and decides it likes it.
> **HOLE-IN-ONE HAL:** Then beat fifteen Echoes bigger than it, and it starts showin' off. Big time.
> **HOLE-IN-ONE HAL:** And when it's a real star? Take it to the Bijou at Level 56 for one last bow.

**HECKLER HUGO and CHEERLEADER CHERRY** — Technicolor Crossing, the Cheer & Jeer Board (a big billboard). Twin siblings who
argue all day. Hugo boos everything. Cherry cheers everything. Run TOO-S24.
> **CHEERLEADER CHERRY:** Gimme a G! Gimme an O! Gimme an OD! GOOD DEEDS! Yaaay!
> **HECKLER HUGO:** Boooo! Good deeds are boring! Gimme a PRANK! *(He gives himself a prank. It's a whoopee cushion. He sits.)*
> **CHEERLEADER CHERRY:** Every deed on the board moves your meter, Echoweaver. Hero up!
> **HECKLER HUGO:** Or villain down! It's your story! Booooo! ...That boo was for you. In a nice way.

#### Pastel Hollow

**MABEL MORTAR** — Pastel Hollow, the brick cottage. A sturdy hedgehog builder in a hard hat who has heard every huffing joke. Huff and Puff tutor (TOO-E17).
> **MABEL MORTAR:** Bricks! You can't beat bricks. Well, you can. With a hammer. But don't.
> **MABEL MORTAR:** My brothers built with straw and sticks. Lovely houses. For about a minute.
> **MABEL MORTAR:** The Huffcubs here think they're tough. They're just windy. I'll teach yours to huff RIGHT.

**OLD WHITTLEWICK** — Pastel Hollow, a wooden workshop full of clocks. A kind old badger woodcarver with glasses on his nose and sawdust in his beard. Starts TOO-E07.
> **OLD WHITTLEWICK:** Tick, tock, tick... ah! A visitor. Wipe your feet, the floor is pine.
> **OLD WHITTLEWICK:** I carve little things. Little things with big hearts. Sometimes they walk off on their own.
> **OLD WHITTLEWICK:** A carving becomes real when it's loved, and when it doesn't run from trouble. That's the old rule.

**BARKER BIX** — Pastel Hollow, the gate of Dawdle Fair. A grinning fox in a striped jacket who talks too fast and never stops selling.
> **BARKER BIX:** Step right up, step right up! No school! No chores! Just fun, fun, FUN!
> **BARKER BIX:** Rides! Games! Candy floss the size of your head! Why go home? Home is SO boring!
> **BARKER BIX:** Just leave your worries at the gate. And your responsibilities. And maybe your shoes.

**RINGMASTER RUFFLES** — Pastel Hollow, Big Top Bluff. A plump, shy walrus in a too-big top hat who trembles when he has to speak in public. Trainer.
> **RINGMASTER RUFFLES:** L-ladies and gentlemen... and, um, everyone else... welcome to the... circus.
> **RINGMASTER RUFFLES:** Sorry. I'm better at the "welcome." The "to the circus" part makes me sweat.
> **BATTLE:** Ringmaster Ruffles (Earpotto Lv 15, Huffcub Lv 14, Stringecko Lv 15)
> **RINGMASTER RUFFLES (if you win):** You were w-wonderful! I mean... wonderful! See? I said it without the w-w.

#### Rerun Row

**TROLLEY CONDUCTOR CLICKETY** — Technicolor Crossing / Rerun Row. Drives the Channel Trolley. Changes the channel between stops; each one is a different show's music.
> **TROLLEY CONDUCTOR CLICKETY:** All aboard the Channel Trolley! Next stop: Rerun Row! Previous stop: also Rerun Row!
> **TROLLEY CONDUCTOR CLICKETY:** *(click)* Now showing: your ride. *(click)* Now showing: still your ride.
> **TROLLEY CONDUCTOR CLICKETY:** Rides are free on Saturdays. Every day is Saturday on Rerun Row.

**AUNTIE WISHWELL** — Rerun Row, a cozy house with a fishbowl in every window. A tiny, sparkly old aunt who floats an inch off the ground and calls everyone "petal." Grant Wish tutor (TOO-S19).
> **AUNTIE WISHWELL:** Hello, petal! Mind the fishbowls. They're full of wishes. And fish.
> **AUNTIE WISHWELL:** A wish isn't magic, petal. It's just someone who wants to help, with extra sparkle.
> **AUNTIE WISHWELL:** The best wishes go to folks who need them. Broke folks. Lonely folks. You, maybe!

**RANGER ROSALIND** — Rerun Row, Basketwood Park ranger station. A cheerful, exhausted ranger with a whistle she blows at least once a sentence. Snatch tutor (TOO-E18).
> **RANGER ROSALIND:** *(FWEET!)* Welcome to Basketwood Park! Please keep your picnic baskets... *(FWEET!)* ...closed!
> **RANGER ROSALIND:** The Snackbadges here are clever. Too clever. One took my hat yesterday. It looked good on him.

**MAMA MORPHWELL** — Rerun Row, the Morphwell house. A cream-colored pear-shaped lady who keeps turning into furniture mid-sentence. Starts TOO-E19.
> **MAMA MORPHWELL:** Oh, hello, dear! Have a seat! *(She becomes a chair.)* Not ON me. Well. If you must.
> **MAMA MORPHWELL:** My little ones can be anything! A boat, a bookshelf, a tuba. They just have to find what they love.

**GAME-NIGHT GWEN** — Rerun Row, the rec room. A bouncy mom in a tracksuit who turns everything into a game. Everything.
> **GAME-NIGHT GWEN:** New rule! Whoever says hello first gets ten points! ...Hello! I win!
> **GAME-NIGHT GWEN:** Balloon game? Floor-is-lava game? Pretend-we're-pirates game? ALL OF THEM!
> **GAME-NIGHT GWEN:** Play ten games with a Keepyokka in your party and it'll imagine a whole kingdom up. Promise!

**ACE AVIATOR FERN** — Rerun Row, Hutch Field (a backyard with a doghouse-shaped hangar). A daydreaming kid in leather flying goggles who narrates her own dogfights. Trainer.
> **ACE AVIATOR FERN:** Ace Fern reporting! Enemy at twelve o'clock! ...Oh, it's lunchtime. Never mind.
> **ACE AVIATOR FERN:** My Acelop beat ten Gale-type flyers. Now its hutch has a propeller. Top secret!
> **BATTLE:** Ace Aviator Fern (Hutchling Lv 15, Acelop Lv 18, Cagepeep Lv 16)
> **ACE AVIATOR FERN (if you win):** Shot down! Curses! ...I mean, good battle. Curses, though.

**LAB KID LEOPOLD** — Rerun Row, a basement lab under a very normal-looking house. A tiny genius with thick goggles and a big accent of his own invention. Trainer.
> **LAB KID LEOPOLD:** Who dares enter my secret laboratory?! ...Oh. It's not secret. The sign says "LAB." Hm.
> **LAB KID LEOPOLD:** My sister keeps pressing my buttons. Real buttons. With her elbows. Dancing.
> **BATTLE:** Lab Kid Leopold (Goggalago Lv 17, Sproutshell Lv 17, Zipperbot Lv 16)
> **LAB KID LEOPOLD (if you win):** Impossible! I calculated everything! ...Except you. Next time, I calculate you.
> **LAB KID LEOPOLD:** Take a Labgalago to the WACKO Factory at Level 42. It'll build itself a robot suit. Science!

**TOYMAKER TOBIAS** — Rerun Row, the Toybox Emporium. A gentle old man with a wind-up key on his back (he is not sure why). Sells toys; the top shelf holds Wingpops.
> **TOYMAKER TOBIAS:** Welcome, welcome. Every toy here was loved by somebody. Some are waiting for the next somebody.
> **TOYMAKER TOBIAS:** The beetle toys on the top shelf think they can fly. They can't. They fall. Beautifully.
> **TOYMAKER TOBIAS:** Take a Glidebeetle to the top of the Anvil Tower and let it jump. It'll figure the rest out.
> **TOYMAKER TOBIAS:** And the little robots in frog suits? Sweet as pie. Unless you're mean to them at night. Then... duty mode.

**FLOOR BOSS BELLOWS** — Rerun Row, the Closet Works. A huge, gentle one-eyed yak foreman with a clipboard and a fear of paper cuts. Starts TOO-E13.
> **FLOOR BOSS BELLOWS:** Welcome to the Closet Works! We make doors! Closet doors! Bedroom doors! Side doors!
> **FLOOR BOSS BELLOWS:** Our Scaryaks jump out of 'em. For the screams. Screams used to power the whole Row.
> **FLOOR BOSS BELLOWS:** But lately the kids just giggle. And you know what? The giggles light the lamps BRIGHTER.

**NANNY BUTTON** — Rerun Row, the Button Nest Home (a little foundling house). A busy, round mother-hen of a lady with a hundred buttons on her apron. Starts TOO-E12.
> **NANNY BUTTON:** Shoes off, please! I've just mopped. Again. Third time today.
> **NANNY BUTTON:** I look after the little lost Echoes. Kits, mostly. They need someone. Everybody does.

#### Cliffhanger Gulch, Clayhand Workshop and Ember Mesa

**INVENTOR OGDEN CRUMPET** — Clayhand Workshop. A cheery, clumsy clay man in a sweater vest who loves crumpets and terrible inventions. His silent beaver Browkit saves him daily.
> **INVENTOR OGDEN CRUMPET:** Splendid! A guest! Have a crumpet. Have two. Have the whole plate, really.
> **INVENTOR OGDEN CRUMPET:** My latest invention: Automatic Trousers! They walk on their own. Mostly into walls.
> **INVENTOR OGDEN CRUMPET:** My Browkit never says a word. It doesn't need to. It just raises an eyebrow and fixes everything.

**ASSISTANT SPROCKET** — WACKO Factory. Professor Wackoff's assistant. A tiny, calm robot with a fire extinguisher for a hand. Starts TOO-S16 and TOO-S17.
> **ASSISTANT SPROCKET:** Hello. I am Sprocket. I put out the Professor. *(FSSSH)* Professionally.
> **ASSISTANT SPROCKET:** Invention 1,000 is ready. It ticks. That is either very good or very bad.

**MISTER MOP** — WACKO Factory, the broom closet. A slouching janitor who mops very slowly. He is secretly a spy. Everyone knows. Starts TOO-S18.
> **MISTER MOP:** Just a janitor. Mopping. Normal mopping. *(His mop has an antenna.)*
> **MISTER MOP:** You didn't see a secret elevator. Because there isn't one. *(DING.)* ...That was the microwave.

**FOREMAN GRAVELDA** — Dustdevil Canyon, the rock quarry. A loud, tough armadillo-ish foreman in a hard hat who blows the quarry whistle every evening.
> **FOREMAN GRAVELDA:** Shift ends at sundown! When the whistle blows, everybody goes home! *FWEEEEEEEEEEE!*
> **FOREMAN GRAVELDA:** My Pedalillos pedal the stone carts all day. At sundown they pedal home singing.
> **FOREMAN GRAVELDA:** A Pedalillo that levels up here at evening, Level 34 or more, takes over the crane. Quarry royalty!

**OLD KETTLEBREW** — Dustdevil Canyon, a tea stall at the foot of Ember Mesa. A round, sleepy, very wise old salamander-ish man who solves every problem with tea. Starts TOO-E11.
> **OLD KETTLEBREW:** Ah. A traveler. Sit. The tea is warm. The problems can wait.
> **OLD KETTLEBREW:** Anger is like a kettle, young one. Leave it on too long and it screams.
> **OLD KETTLEBREW:** Take it off the heat, pour a cup... and then it's something you can share.

#### Jinglemoor

**MAYOR MITTENS** — Jinglemoor, the village green. A plump felt snowman in a too-small top hat. Very jolly, very forgetful.
> **MAYOR MITTENS:** Welcome to Jinglemoor! Where it's always the night before the big holiday! Every night!
> **MAYOR MITTENS:** Which holiday? Oh, ALL of them. We're not picky. We just like the feast.

**TINSEL TILLY** — Jinglemoor, the sleigh paddock. A sharp, bossy little elf-girl coach who runs the village sleigh team. Trainer.
> **TINSEL TILLY:** Team practice! Line up, tallest to shortest! You there, tiny goat, back of the line!
> **TINSEL TILLY:** ...Wait. Why do I always put the little one at the back?
> **BATTLE:** Tinsel Tilly (Glimmerkid Lv 18, Hoarhoot Lv 18, Sourpine Lv 19)
> **TINSEL TILLY (if you win):** Hmph! Fine! You're on the team. Honorary! Don't let it go to your head.

**PROFESSOR HOLLYBERRY** — Jinglemoor, Glimmering Hall library. A gentle, absent-minded old scholar in a tweed scarf who once wore a cursed crown and doesn't remember most of it. Starts TOO-S20 and TOO-E16.
> **PROFESSOR HOLLYBERRY:** Oh! Hello. Do I know you? I don't know most people. Or most things. It's fine.
> **PROFESSOR HOLLYBERRY:** I was a scholar once. Then I found a crown. Then... a lot of snow. And shouting.
> **PROFESSOR HOLLYBERRY:** I'm better now. Mostly. I still say "PRINCESS!" when I sneeze.

#### Mudgrumble Bog and the Oddpine Shack

**OLD BOGSWORTH** — Mudgrumble Bog. A big, grumpy, mossy warthog hermit who wants to be left alone and secretly loves visitors.
> **OLD BOGSWORTH:** Get off my bog! ...Wait, did you bring snacks? Fine. Five minutes.
> **OLD BOGSWORTH:** Folks think I'm just grumpy. I'm grumpy on the OUTSIDE. Inside I'm... also a bit grumpy.
> **OLD BOGSWORTH:** But deep down, under all that? Soft as mud. Don't tell anyone.

**WENDELL ODDPINE** — The Oddpine Shack. A twitchy teen who runs a summer souvenir shack full of fake oddities, and one or two real ones.
> **WENDELL ODDPINE:** Welcome to the Oddpine Shack! Every oddity guaranteed! Not a guarantee.
> **WENDELL ODDPINE:** That triangle thing in the fog? Don't make deals with it. I made one. Now I owe it a sock.
> **WENDELL ODDPINE:** A Deltray that levels up while it's asleep slips into your dreams. Level 25. Creepy, right?
> **WENDELL ODDPINE:** And a Pyramanta at midnight on a new moon? Don't. Okay, do. But tell me how it goes.

#### Sunpatch Isle

**BEACHCOMBER BO** — Sunpatch Isle, a hut made of driftwood. A laid-back old turtle in a flower lei who never leaves anyone behind, not even a shell. Starts TOO-E14.
> **BEACHCOMBER BO:** Hey, friend. Welcome to Sunpatch. Shoes optional. Smiles required.
> **BEACHCOMBER BO:** Somethin' crashed in the crater last month. Little red fella. Four arms. Big trouble.
> **BEACHCOMBER BO:** Trouble just means nobody's hugged it yet. That's what I think.

#### Bubbleton

**GRANDPA GROUPER** — Bubbleton, Coral Court. A slow, kind old fish who sits on the stoop and knows every neighbor's business (kindly). Starts TOO-S25.
> **GRANDPA GROUPER:** Evening, sport. Have a seat on the stoop. Best seat in the whole sea.
> **GRANDPA GROUPER:** That little football-shaped puffer next door? Helps everybody. Never asks for a thing.

**INK SHOP CLERK FINN (new lines)** — Bubbleton Ink Shop.
> **INK SHOP CLERK FINN:** New stock! Can of Sea Kelp, 800 coins! The Swablings go nuts for it!
> **INK SHOP CLERK FINN:** Squeeze, gulp, MUSCLES. That's the slogan. I wrote it. It's good.

#### Lightbox Studios

**MERCH MARLA** — Lightbox Studios Gift Shop. A bright, bubbly teen clerk who sells souvenirs of every show ever made.
> **MERCH MARLA:** Hi hi hi! Welcome to the Gift Shop! Mugs! Hats! A plush of literally everyone!
> **MERCH MARLA:** Best seller? The School Yearbook! Pictures of every cartoon kid... all grown up! It's SO weird!

**BEEP BOLTON** — Lightbox Studios, the Scrap Lot. A small, square cleaning robot who only says "beep" in different tones. Starts TOO-S21.
> **BEEP BOLTON:** Beep. *(happy)* Beep? *(curious)* Beeeep. *(sad, looking at a dead flowerpot)*

**SUPERVISOR STET** — The Redactor Reruns arc (TOO-S26 to S30). A Redactor middle-manager with a grey tie ruler-straight to his chin,
reading glasses on a chain and a rubber stamp marked CANCELLED. Never got the memo that Smudge quit. Speaks in office memos.
> **SUPERVISOR STET:** Per my last memo: all fun is to be filed, folded and forgotten.
> **SUPERVISOR STET:** I am Supervisor Stet. In proofreading, "stet" means "leave it as it is." I like things as they are. Grey.
> **SUPERVISOR STET:** Reruns. That's all cartoons are. The same jokes, over and over. Cancel them.

---

### 12.7 New side quests

### TOO-S09: "Every Take Counts"
**Type:** Side (key item + gear)
**Where:** Flickerlot   **Trigger:** cross the Film-Strip Bridge from Inkspill Landing   **Needs:** `TOO_ARRIVED`
**Reward:** **Blooper Book** (key item), **Flickerframe Specs** (gear, Accessory), 3 Toon Ink, sets `TOO_BLOOPER_BOOK`

> *(A wooden gate with a sign: FLICKERLOT STUDIOS — QUIET ON THE SET. Behind it, someone is cranking a big camera. Clatter-clatter-clatter.)*
> *(Nobody talks here. Words appear on title cards with curly borders, then flicker away.)*
> **SILENT SID:** *(title card)* "STOP! WHO GOES THERE?"
> **SILENT SID:** *(title card)* "A NEW FACE! WE NEED A NEW FACE! OURS ARE ALL WORN OUT."
> *(A woman with pencils in her bun hurries over. She is the only one who talks out loud. Everybody stares at her.)*
> **CONTINUITY CLARA:** Don't mind them. Silent era. They think talking is a fad.
> **CONTINUITY CLARA:** Continuity Clara. I make sure every scene matches the last one. Hats, shoes, pies, all of it.
> **CONTINUITY CLARA:** But we've got a problem. Our star, Shysaur, won't come out from behind the curtain.
> **CONTINUITY CLARA:** And our best prop-kit took the prop bag. And our lucky hare ran into the vault. No star, no bag, no luck.
> **CONTINUITY CLARA:** No picture. Help us shoot one scene, and I'll make it worth your while.
> **{PLAYER} chooses:**
> - "Lights, camera, action!" → **SILENT SID:** *(title card)* "THEY KNOW THE WORDS! HIRE THEM!"
> - "I've never been in a movie." → **CONTINUITY CLARA:** Nobody here has. It's 1912. Movies are brand new. *(scribble)*

> *(Scene 1: Stage One. A small curtain trembles. Two shy eyes peek out.)*
> **CONTINUITY CLARA:** Shysaur. Biggest star on the lot. Also the shyest. Walk at it and it hides.
> **TUTORIAL PROMPT:** Stand still. Don't press anything. Let it come to you.
> *(After 3 seconds, a chubby striped dinosaur calf tiptoes out, blinking.)*
> *(If the player moves:)* *(It squeaks and dives back behind the curtain. Try again.)*
> **BATTLE:** Wild Shysaur Lv 6 (shy: it won't flee once the battle starts)
> **CONTINUITY CLARA:** It came out! Shot one, done. *(scribble)* Now the prop bag.

> *(Scene 2: the alley behind the Props Barn. A grinning striped skunk kit is dragging a carpetbag bigger than itself.)*
> *(It pulls out a ladder, climbs onto the roof, and pulls the ladder up after it.)*
> **CONTINUITY CLARA:** That's a Satchkit. It's holding the bag, so... you know what pulls things out of paws?
> *(The player uses a Giant Magnet. KLANNNG! The bag flies, the Satchkit hangs on, both land at the player's feet.)*
> *(If the player has no Giant Magnet: Propsmaster Pockets lends one from pocket twenty-two.)*
> **BATTLE:** Wild Satchkit Lv 6
> *(If the player Inscribed it:)* **CONTINUITY CLARA:** Lovely. Note: it kept the bag. Of course it kept the bag.

> *(Scene 3: the Film Vault. Rows of film cans. A skinny long-eared hare zips between them like a bullet.)*
> **CONTINUITY CLARA:** Our lucky Luckleveret. Fastest thing on the lot. Paint it a tunnel, it can't resist a tunnel.
> *(Painted Tunnel on the vault wall. ZIP! THUD. The hare's horseshoe necklace sticks out of the painting.)*
> **BATTLE:** Wild Luckleveret Lv 7
> **CONTINUITY CLARA:** Star, bag, luck! Sid? We're ready.
> **SILENT SID:** *(title card)* "ACTION!!"
> *(The player and {LEAD} act out a silent short: a chase, a pie, a slip. Title cards say "OH NO!" and "OH YES!")*
> **SILENT SID:** *(title card)* "CUT! PRINT IT!" *(a second card)* "NOW... THE BIG FINALE. A BATTLE!"
> **BATTLE:** Silent Sid (Shysaur Lv 7, Satchkit Lv 7, Luckleveret Lv 8)
> **SILENT SID (if you win):** *(title card)* "MAGNIFICENT!!"
> **SILENT SID (if you lose):** *(title card)* "TAKE TWO!" *(Heal and try again.)*

> **CONTINUITY CLARA:** That's a wrap. Here. My spare **Blooper Book**. It logs every slip, every win, every goof.
> **CONTINUITY CLARA:** Lots of Toonvale Echoes grow by counting things. Bows. Crits. Trips. This keeps the tally.
> **CONTINUITY CLARA:** It's already counted everything since you got here. I'm very thorough.
> **SILENT SID:** *(title card)* "AND THESE!" *(He hands over round spectacles. The lenses are two frames of film.)*
> **CONTINUITY CLARA:** **Flickerframe Specs.** Wear them and Toon-type Echoes notice you more. They come out to look.
> **CONTINUITY CLARA:** Same way they come out for a camera. Every cartoon loves an audience.

**Result:** gets the Blooper Book and Flickerframe Specs. Sets `TOO_BLOOPER_BOOK`, `GEAR_FLICKERFRAME`.
Flickerlot's wild Shysaur, Satchkit and Luckleveret now appear normally.

### TOO-S10: "Hot Notes at the Velvet Crackle" (two parts)
**Type:** Side (gear + move tutor)
**Where:** Gigglesburg, the Velvet Crackle   **Trigger:** go down the stairs behind the Bandstand   **Needs:** Part 1 `TOO_ARRIVED`; Part 2 `TOO_LAUGHTRACK`
**Reward:** Part 1: Torch Song lessons unlocked, 500 coins, sets `TOO_CRACKLE_1`. Part 2: **Inkdrop Bowtie** (gear, Accessory), Crooneal appears on stage at night, sets `TOO_CRACKLE_2`

**Part 1: "The Flat Notes"**
> *(A smoky little cellar. Round tables. A tiny stage with one big old microphone. Nobody is playing.)*
> *(A tiny singer with huge eyes sits on the edge of the stage, swinging her feet.)*
> **MISS VIVI VIBRATO:** Oh! A customer! Sorry, sugar, we're closed. Well, open. But closed in spirit. Doo-wah.
> **MISS VIVI VIBRATO:** Somebody took the band's sheet music. Every page! Now Ike can only play one note.
> **IVORY IKE:** *(plink)* ...That's the note.
> **MISS VIVI VIBRATO:** I saw grey hoodies run out with a folder. And a little seal pup chased them. Brave little thing!
> **MISS VIVI VIBRATO:** The pages blew all over Gigglesburg. Could you find 'em? There are four.
> *(Four sheet-music pages, each a runner that flutters along like a paper bird:)*
> - Page 1: on the Healing Inn roof. Falling Anvil (it gets pinned flat; it's paper, it doesn't mind).
> - Page 2: in a Bobkit's mouth in the alley. Banana Peel the Bobkit. **BATTLE:** Wild Bobkit Lv 8.
> - Page 3: stuck to the Gigglesburg Pier crane. Giant Magnet (it's paper-clipped).
> - Page 4: Redactor Grunt Doug is "reading" it. Upside down.
> **DOUG:** Hey! I'm, uh, redacting this. It's got too many notes. Way too many.
> **BATTLE:** Redactor Grunt Doug (Swabling Lv 8, Duckat Lv 8)
> **DOUG (if you win):** Fine! Take it. I can't read music anyway. I thought the little dots were ants.
> *(Back at the club.)*
> **IVORY IKE:** Ba-dum! Ba-dum-tss! Oh, that's the stuff. My fingers remember!
> **IVORY IKE:** Thanks, friend. Tell you what. I'll teach your Echoes a sound move. Torch Song. Free, the first time.
> **MISS VIVI VIBRATO:** But the band still sounds... sad, sugar. Hear that? No laughter in it.
> **MISS VIVI VIBRATO:** Jazz needs a little laugh in every note. And this whole town's lost its laugh.
> *(If `TOO_LAUGHTRACK` is not set:)* **MISS VIVI VIBRATO:** Get the Laugh Track back and we'll swing again. Doo-wah!
> **Result:** sets `TOO_CRACKLE_1`. Ivory Ike becomes a move tutor (Torch Song).

**Part 2: "Open Mic Night"**
> *(After `TOO_LAUGHTRACK`. At night the club is packed. Laughter pours down the stairs from the gramophone horn.)*
> **MISS VIVI VIBRATO:** You did it, sugar! Listen! The gramophone's playing again, and the band's got its giggle back!
> **MISS VIVI VIBRATO:** Tonight's open mic. And look who wants to sing!
> *(A black-and-white harp seal pup with enormous lashed eyes and a tiny cloche hat waddles to the microphone.)*
> *(It sings one squeaky, sweet little song. The whole room sways. The film grain sparkles.)*
> **MISS VIVI VIBRATO:** That's the pup who chased the Redactors! It's been hanging around the stage for weeks. A Crooneal!
> **MISS VIVI VIBRATO:** It wants a duet. With your Echo! Sing-off, sugar. Winner takes the encore!
> **{PLAYER} chooses:**
> - "We'll sing our hearts out!" → **MISS VIVI VIBRATO:** That's the spirit! Hearts out, toes tapping!
> - "My Echo can't sing..." → **{LEAD}:** *(makes a loud, terrible noise)* **MISS VIVI VIBRATO:** ...That's jazz, baby!
> **BATTLE:** Wild Crooneal Lv 9 (it opens with a sound move; Ike plays faster when you're winning)
> *(Win or Inscribe it. The crowd cheers either way.)*
> **MISS VIVI VIBRATO:** What a show! Here, a thank-you from the club. My lucky bowtie. Well, the drummer's.
> *(A floppy black bowtie with round ends that wiggles by itself, like a rubber-hose noodle.)*
> **MISS VIVI VIBRATO:** The **Inkdrop Bowtie**! Wear it, and your Ink goes down smooth in Toonvale. Like a good song.
> **MISS VIVI VIBRATO:** And sugar? A Jazzeal that levels up here in Gigglesburg, while the gramophone's playing...
> **MISS VIVI VIBRATO:** ...becomes a real diva. Spotlights! Pearls! A moon swing! You'll see. Doo-wah!
> **Result:** gets the Inkdrop Bowtie. Sets `TOO_CRACKLE_2`, `GEAR_INKDROP_BOWTIE`. Wild Crooneal (Lv 6-9) now sing on stage every night.

### TOO-S11: "The Bag of Tricks"
**Type:** Side (gear)
**Where:** Flickerlot, the Props Barn   **Trigger:** talk to Propsmaster Pockets after TOO-S09   **Needs:** `TOO_BLOOPER_BOOK`
**Reward:** **Patchwork Carpetbag** (gear, Back), 2 Giant Magnets, 800 coins

> **PROPSMASTER POCKETS:** You! The new star! I need help. Pocket thirty-one is empty. That's where the bag goes.
> **PROPSMASTER POCKETS:** Not just any bag. THE bag. The prop bag that holds every prop we've ever had.
> **PROPSMASTER POCKETS:** The Satchkits keep borrowing it. They pull out a ladder, a pie, a piano... and never put them back!
> **PROPSMASTER POCKETS:** Now there are props all over the lot and an empty bag somewhere. Find the props first.
> *(Five props, each with a Satchkit using it. Pull each one in with the Giant Magnet:)*
> - A ladder, on the water tower. *(The Satchkit climbs down a second ladder from its own bag.)*
> - A pie, about to be thrown at Silent Sid. *(Sid holds up a card: "NOT THE FACE.")*
> - A balloon, floating a Satchkit off the ground.
> - A piano, rolling down the street. *(KLANNNG! The magnet stops it. The Satchkit plays one chord. Bows.)*
> - A tiny umbrella, held over a sleeping Shysaur. *(Choose:)*
>   - Leave the umbrella. → *(The Shysaur keeps sleeping. Pockets: "Aw. Okay, that one can stay.")* (4 props is enough)
>   - Take the umbrella. → *(The Shysaur wakes, sees you, and hides. Pockets: "Fair. It IS ours.")*
> **PROPSMASTER POCKETS:** And the bag? Look. Up there.
> *(The carpetbag sits on a roof. A grinning Tricksatch stands on top, holding its own smaller bag.)*
> **BATTLE:** Wild Tricksatch Lv 10 (a rare early Stage II; it pulls a random gag out of its bag each turn)
> **PROPSMASTER POCKETS:** My bag! Oh, my beautiful, bottomless... wait. It has a hole in it. So THAT'S how it's bottomless.
> **PROPSMASTER POCKETS:** I've got a new one ordered. You keep this one. It's patched. It's lucky. It's yours.
> **PROPSMASTER POCKETS:** It's the **Patchwork Carpetbag**. Wear it on your back. Gags you drop sometimes come back to it.
> **PROPSMASTER POCKETS:** Tip: the kits LOVE magnets. A Tricksatch that levels up holding a Giant Magnet gets... magnetic.
> **PROPSMASTER POCKETS:** It stuffs the magnet in its bag, the bag gets a pull, and whoosh! A whole starry hole. Grabbagger!

**Result:** gets the Patchwork Carpetbag. Sets `GEAR_CARPETBAG`. Giant Magnets are also sold at the Gag Shop (TOO-M02).

### TOO-S12: "Lasagna Mondays"
**Type:** Side (evolution item + gear)
**Where:** Gigglesburg, Healing Inn kitchen   **Trigger:** talk to Chef Ricotta Rosa   **Needs:** `TOO_ARRIVED`
**Reward:** 1 **Hot Lasagna**, Hot Lasagna on sale (300 coins), **Napping Nightcap** (gear, Head)

> *(The kitchen behind the Healing Inn. Steam, pots, and a chubby capybara pup asleep in a colander.)*
> **CHEF RICOTTA ROSA:** Shhh! Don't wake him! ...Ah, he won't wake up. He never wakes up. Unless...
> **CHEF RICOTTA ROSA:** That's Pudge. A Napybara. He lives in my garden. He eats my lasagna. ALL my lasagna.
> **CHEF RICOTTA ROSA:** But today, disaster! The oven's gone cold. Somebody left a grey brick of ice inside it!
> **CHEF RICOTTA ROSA:** Redactors. They hate warm food. They say it's "too cozy." TOO COZY? There's no such thing!
> **CHEF RICOTTA ROSA:** I need three things to fire it back up. Hot coals, fresh tomatoes, and a big, warm laugh.
> - **Hot coals:** from Bandleader Bob's tuba (he's been storing them in there "for warmth"). Ask nicely, or win a quick duet: **BATTLE:** Bandleader Bob (Gobblurt Lv 9, Crooneal Lv 9).
> - **Fresh tomatoes:** from the Toadstool Ring garden. Elder Puffcap trades them for a rhyme. *(Choose any line; he laughs at all of them.)*
> - **A warm laugh:** needs `TOO_LAUGHTRACK`, or make Nurse Belle laugh with a gag: slip on your own Banana Peel. *(WHOOP! SPLAT!)* **NURSE BELLE:** Hee hee! Oh, toots!
> *(The oven roars. Rosa bakes. The smell wakes Pudge at once. He floats toward it like a balloon.)*
> **CHEF RICOTTA ROSA:** Ha! See? Wakes for lasagna! Every time!
> **CHEF RICOTTA ROSA:** Here, take a pan. Feed five of these to a Napybara and it'll learn to hold the pan itself. Lasagnabara!
> **CHEF RICOTTA ROSA:** I'll sell them now, 300 a pan. And this... *(She pulls a striped nightcap with a pom-pom off Pudge's head.)*
> **CHEF RICOTTA ROSA:** Pudge's spare **Napping Nightcap**. Wear it, and you can nap on any bench. Wake up when you like.
> **CHEF RICOTTA ROSA:** Morning, evening, night. Some Echoes only grow at a certain hour, you know. Now you won't have to wait!
> **CHEF RICOTTA ROSA:** Oh, and don't level a Lasagnabara up on a Monday. It hates Mondays. It'll flop into an armchair forever.
> **{PLAYER} chooses:**
> - "Noted. Never on a Monday." → **CHEF RICOTTA ROSA:** Unless you WANT a Couchbara. Then ONLY on a Monday!
> - "What's wrong with Mondays?" → **CHEF RICOTTA ROSA:** Ask Pudge. *(Pudge, asleep, groans at the word.)*

**Result:** gets 1 Hot Lasagna and the Napping Nightcap. Sets `GEAR_NIGHTCAP`. Rosa sells Hot Lasagna (300). The Noticeboard (PRO-E04) shows the day of the week.

### TOO-S13: "The Feather in the Big Top"
**Type:** Side (evolution item + gear)
**Where:** Pastel Hollow, Big Top Bluff   **Trigger:** talk to Bandleader Bob in Gigglesburg after `TOO_COLOR_SEEN`   **Needs:** `TOO_SEAL_1`, `TOO_COLOR_SEEN`
**Reward:** **Magic Feather**, **Bandleader's Jacket** (gear, Top), 1,500 coins

> **BANDLEADER BOB:** Echoweaver! My cousin runs the circus down in Pastel Hollow. He's in a pickle!
> **BANDLEADER BOB:** The big parade's tomorrow and his band quit. Bring him my spare drum? And my good luck charm?
> *(He hands over a small drum and a black feather, tied with a ribbon.)*
> **BANDLEADER BOB:** That feather's magic. Or I THINK it is. Never tested it. Didn't want to find out it wasn't.

> *(Big Top Bluff. Striped tents in soft pastel colors. A shy walrus in a top hat paces.)*
> **RINGMASTER RUFFLES:** Oh! The d-drum! Bless you. And... is that Bob's feather?
> **RINGMASTER RUFFLES:** Oh, please. Please, may I borrow it? Not for me. For HIM.
> *(Behind a bale of hay, a baby lavender hippo hides under its own gigantic ears. They drag on the ground.)*
> **RINGMASTER RUFFLES:** That's Pinwheel. An Earpotto. The other circus Echoes tease him about the ears.
> **RINGMASTER RUFFLES:** He's s-supposed to be in the parade. But he won't come out. He thinks the ears are silly.
> **{PLAYER} chooses:**
> - "Give Pinwheel the feather." → *(Pinwheel takes it in his mouth. He flaps once. His feet leave the ground. One inch.)* **RINGMASTER RUFFLES:** He's FLYING! A little!
> - "Tell him his ears are great." → *({LEAD} flaps its own ears, or arms, or whatever it has. Pinwheel giggles. He peeks out.)* *(Then he takes the feather anyway.)*
> *(The parade starts. Three circus clown trainers block the way. "No elephants! I mean, hippos! No hippos with big ears!")*
> **BATTLE:** Clown Trio (Huffcub Lv 14, Stringecko Lv 14, Satchkit Lv 15) — a triple of trainers, one after another
> *(Pinwheel flies over the crowd on his ears, clutching the feather. The crowd goes wild.)*
> *(Halfway across, he drops the feather. He keeps flying. He doesn't notice.)*
> **RINGMASTER RUFFLES:** Look! LOOK! He dropped it! He's still up! He never needed it!
> *(Pinwheel lands, sees the feather on the ground, and blinks. Then he laughs.)*
> **RINGMASTER RUFFLES:** Here. Keep the feather. Some little Earpotto out there still needs to believe in it first.
> **RINGMASTER RUFFLES:** Use it on one and it'll fly. Then later, around Level 40, it'll learn it never needed it.
> **RINGMASTER RUFFLES:** And take Bob this... no, you keep it. Our old band jacket. Bob would want you to have it.
> *(A short marching-band jacket in pastel blue with gold braid and a tassel on one shoulder.)*
> **RINGMASTER RUFFLES:** The **Bandleader's Jacket**. Flyers like the music. Gale-type Echoes learn faster with you. I s-said that perfectly!
> **BATTLE (optional):** Ringmaster Ruffles (Earpotto Lv 15, Huffcub Lv 14, Stringecko Lv 15)

**Result:** gets the Magic Feather and the Bandleader's Jacket. Sets `GEAR_BANDJACKET`. A gift **Earpotto (Pinwheel)** Lv 12 can be accepted if the party has room *(choose yes/no; if no, he waves and stays with the circus)*.

### TOO-S14: "Once Upon a Lobby"
**Type:** Side (evolution item)
**Where:** Technicolor Crossing, the Bijou Cinema lobby   **Trigger:** talk to Lobby Lucille at the concession stand   **Needs:** `TOO_COLOR_SEEN`
**Reward:** **Storybook** (sold after this, 1,200 coins), 3 Fine Ink

> *(The Bijou lobby: posters, a popcorn machine, and a lady in a pillbox hat behind the counter. LOBBY LUCILLE.)*
> **LOBBY LUCILLE:** Popcorn? Soda? Storybook? We sell storybooks now. For the kids who can't sit through a whole picture.
> **LOBBY LUCILLE:** Problem is, they've gone blank. Every page! Some grey-hoodie fella came in and "edited" the whole shelf.
> **LOBBY LUCILLE:** I've got one good copy left in the back. But the story's got a hole in it. Right in the middle.
> **LOBBY LUCILLE:** You look like a story-finder. Fill it in?
> *(The storybook opens on the counter. It's a tale about a clay boy and his pony friend. Page 5 is blank.)*
> *(The player walks INTO the book. Everything turns into a flat, painted picture-book world.)*
> *(Inside, a lumpy orange clay newt stares at the empty page, wobbling.)*
> **LOBBY LUCILLE (from outside the book, muffled):** That's a Lumpnewt! Those little clay fellas walk into books all the time!
> **{PLAYER} chooses what happens on the blank page:**
> - "The clay boy finds a dragon, and they become friends." → *(A friendly paper dragon appears. Everyone has tea.)*
> - "The clay boy and the pony race to the moon." → *(They ride a paper rocket. The moon waves.)*
> - "The clay boy gets lost, and his friends find him." → *(A search party of paper animals. A big hug.)*
> *(Any choice works. The page fills with color. The Lumpnewt does a happy wobble.)*
> **BATTLE:** Wild Lumpnewt Lv 14 (it wants to see if you are a good hero for the story)
> *(The player steps back out of the book.)*
> **LOBBY LUCILLE:** Look at that! A whole story again. And the other books are filling in too, from the edges!
> **LOBBY LUCILLE:** Keep that copy. A Lumpnewt that levels up holding a Storybook walks right into the pages. Comes out taller.
> **LOBBY LUCILLE:** Those squishy Morphlets like books too, I hear. They turn into bookshelves. Cute as buttons.

**Result:** gets the Storybook. Lobby Lucille sells more Storybooks (1,200). Hint for Morphlet → Readblob.

### TOO-S15: "Shore Leave"
**Type:** Side (evolution item + gear)
**Where:** Gigglesburg Pier → Bubbleton   **Trigger:** talk to Swabbie Nell; finish in Bubbleton   **Needs:** `TOO_ARRIVED` to start; `TOO_SEAL_2` to finish
**Reward:** **Can of Sea Kelp** x1 (more sold at the Bubbleton Ink Shop, 800), **Kelp-Weave Swim Trunks** (gear, Bottom), 2,000 coins

> *(The black-and-white pier. Swabbie Nell sits in her rowboat, squinting at the horizon.)*
> **SWABBIE NELL:** Hah-hah! Sit, landlubber. I need a favor. A sailor's favor. Those are the heavy kind.
> **SWABBIE NELL:** Sixty years I've rowed this pier. Never been down to Bubbleton. Too deep. Too wet. Too FISHY.
> **SWABBIE NELL:** But my old shipmate lives down there. Finn. Runs the Ink Shop. Owes me a can of kelp from 1938.
> **SWABBIE NELL:** Go down and collect for me, eh? And while yer at it... battle me first. I need to know ya can swim.
> **BATTLE:** Swabbie Nell (Swabling Lv 9, Swabling Lv 9)
> **SWABBIE NELL (if you win):** Hah-hah! Ya fight like a squall! Now go. Come back with kelp!
> *(Later, after `TOO_SEAL_2`, in Bubbleton.)*
> **INK SHOP CLERK FINN:** Nell? NELL? She's still mad about 1938? It was ONE can!
> **INK SHOP CLERK FINN:** Fine, fine. One Can of Sea Kelp, on the house. Tell her I said ahoy. A big ahoy.
> **INK SHOP CLERK FINN:** Tip, friend: a Swabling's got tiny arms, right? Get it to Level 16, then hand it one of these.
> **INK SHOP CLERK FINN:** Squeeze, gulp, MUSCLES! The can's gone in one go, and those arms go *pop*!
> **INK SHOP CLERK FINN:** Then win a battle against a higher-level Brawl-type, and it gets bigger still. And at Pineapple Reef...
> **INK SHOP CLERK FINN:** ...Level 55, at the reef? Whoo. Hurricane of kelp. Bring sunglasses.
> *(Back on the pier:)*
> **{PLAYER} chooses:**
> - Give Nell the can. → **SWABBIE NELL:** *(She opens it, gulps it in one go. Her arms do not change. She's just very happy.)* Hah-hah! Tastes like 1938!
> - Keep the can for your Echo. → **SWABBIE NELL:** Hah-hah! Smart! Kelp's for growin'. I've done my growin'. Use it well.
> *(Either way:)*
> **SWABBIE NELL:** Ya did a sailor proud. Here. My old swim trunks. Woven from Bubbleton kelp. Never rip, never shrink.
> *(Knee-length trunks of woven green kelp, with a little rope belt and a brass anchor buckle.)*
> **SWABBIE NELL:** The **Kelp-Weave Swim Trunks**. Ya'll Surf faster, and Tide-type Echoes learn quicker with ya.
> *(If the player gave Nell the can, Finn sends a second can by mail-fish: "From Finn. Ahoy. A big one.")*

**Result:** gets the Can of Sea Kelp (either path ends with one in the bag) and the Kelp-Weave Swim Trunks. Sets `GEAR_KELP_TRUNKS`.

### TOO-S16: "The Ticking Gizmo"
**Type:** Side (evolution item + gear)
**Where:** WACKO Factory, Cliffhanger Gulch   **Trigger:** talk to Assistant Sprocket after `TOO_FACTORY_SAVED`   **Needs:** `TOO_FACTORY_SAVED`
**Reward:** **Space Modulator**, **Whirlitop Beanie** (gear, Head), 2,000 coins

> **ASSISTANT SPROCKET:** Hello. Invention 1,000 is finished. The Professor is very proud. It ticks.
> **ASSISTANT SPROCKET:** It is called the Space Modulator. It is supposed to make space more... modulated.
> **ASSISTANT SPROCKET:** Problem: a small green caterpillar in a fishbowl helmet took it. It wants to point it at the moon.
> *(On the roof, among the rocket chimneys: a tiny pale-green Zapcocoon in a goldfish-bowl helmet, hugging a ticking gizmo.)*
> **ZAPCOCOON:** *(tiny electronic squeaks)* Bzzt. Bzzt-bzzt!
> **ASSISTANT SPROCKET:** It says the moon is blocking its view of a very pretty star. It would like to remove the moon.
> **{PLAYER} chooses:**
> - "Hey! You can't blow up the moon!" → **ZAPCOCOON:** *(squeak)* *(It shakes its tiny ray gun. Sparks.)* **ASSISTANT SPROCKET:** It says, "watch me."
> - "Let's find you a better view instead." → *(The player points to the Factory's tallest chimney. The Zapcocoon looks. Thinks. Squeaks hopefully.)* `ALIGN +10`
> **BATTLE:** Wild Zapcocoon Lv 19, then a second, Wild Kaboomoth Lv 22, flies in to defend it
> *(After the battle, Wackoff bursts out of a hatch, smoking.)*
> **PROFESSOR WACKOFF:** My Modulator! Eureka-ka-BOOM! Is it still ticking? It's still ticking! That's either great or terrible!
> **PROFESSOR WACKOFF:** Tell you what. Keep it! The little moth-bugs love it. Give one to a Kaboomoth and let it level up.
> **PROFESSOR WACKOFF:** It'll build itself a saucer and a big ray-cannon. Point it at a cartoon planet. A PAINTED one. Please.
> **PROFESSOR WACKOFF:** And take this! Invention 1,001. A beanie with a propeller. I don't know why. It felt right.
> *(A striped beanie in red, blue and yellow wedges with a little brass propeller on top.)*
> **PROFESSOR WACKOFF:** The **Whirlitop Beanie**! Spin the prop and you hover for a moment. Hop over little gaps!
> **PROFESSOR WACKOFF:** And if you walk off a cliff, you float down slow. No more dusty landings. Mostly.
> **ASSISTANT SPROCKET:** It has backfired four times in testing. That is a factory record. For fewest.

**Result:** gets the Space Modulator and Whirlitop Beanie. Sets `GEAR_WHIRLITOP`. Field ability **Hover** (short gaps, slow falls).

### TOO-S17: "Gadget Gumshoe"
**Type:** Side (evolution item)
**Where:** WACKO Factory, the Testing Range   **Trigger:** talk to Assistant Sprocket after TOO-S16   **Needs:** `TOO_SEAL_2`
**Reward:** **Fold-Out Shell**, 1,500 coins

> **ASSISTANT SPROCKET:** Another problem. Someone is stealing gadget parts from the Testing Range. A spring. A flashlight. An umbrella.
> **ASSISTANT SPROCKET:** The Professor has hired a detective. A very good detective. Please help the detective.
> *(A little teal hermit crab in a snail shell marches up, a magnifier popping out of its shell. A Springsnoop. It salutes the wrong way.)*
> **ASSISTANT SPROCKET:** This is the detective. Inspector Pinch. He has solved zero cases. He is very confident.
> *(Follow Inspector Pinch around the Range. He points at the wrong clue every time. The player picks the real one.)*
> - Clue 1: Pinch points at a cactus. The real clue: a spring-shaped footprint. *(Choose the footprint.)*
> - Clue 2: Pinch points at the sky. The real clue: a flashlight beam blinking from a crater.
> - Clue 3: Pinch points at himself. The real clue... *is* Pinch. All three parts are inside his shell.
> **ASSISTANT SPROCKET:** Inspector. The parts are in your shell.
> *(Pinch looks inside. A spring, a flashlight and an umbrella pop out. He looks shocked. Then proud.)*
> **{PLAYER} chooses:**
> - "Case closed, Inspector!" → *(Pinch salutes the right way for the first time.)*
> - "You were the thief all along!" → *(Pinch gasps. He arrests himself. Sprocket un-arrests him.)*
> **BATTLE:** Inspector Pinch's "training exercise" (Springsnoop Lv 22, Sproutshell Lv 19)
> **ASSISTANT SPROCKET:** The Professor says Pinch can keep the parts. They made him happy. And here is a spare.
> **ASSISTANT SPROCKET:** The **Fold-Out Shell**. A shell full of hinges. Give it to a Springsnoop. It will sprout a rotor.
> **ASSISTANT SPROCKET:** It will then fly in circles and be very proud. Like Pinch. Like the Professor.

**Result:** gets the Fold-Out Shell. Assistant Sprocket restocks one Fold-Out Shell per day (2,500) after this.

### TOO-S18: "Agent in the Elevator"
**Type:** Side (evolution item)
**Where:** WACKO Factory, the broom closet → the Secret Elevator   **Trigger:** talk to Mister Mop three times   **Needs:** `TOO_SEAL_2`
**Reward:** **Spy Fedora**, 1,500 coins

> **MISTER MOP:** Just mopping. *(squeak)* Normal mopping. *(squeak)*
> **MISTER MOP (2nd time):** Still mopping. You don't need to keep talking to me. Because I'm a normal janitor.
> **MISTER MOP (3rd time):** ...Fine. FINE. You've broken me. *(He pulls a mop handle. The broom closet sinks. DING.)*
> *(A hidden elevator drops into a sleek secret base: maps, screens, a tiny trench coat on a hook.)*
> **MISTER MOP:** Welcome to Base Bucket. I'm Agent Mop. We stop silly villains. Mostly one silly villain.
> **MISTER MOP:** Doctor Fiddlesnoot. He wants to shrink every hat in Toonvale. Every. Hat.
> **MISTER MOP:** My partner was on the case. A brilliant agent. Blank stare. Waddles. Makes a little chattering noise.
> **MISTER MOP:** He vanished an hour ago. Probably at the Doctor's lair. Which is next door. In a building shaped like his face.
> *(Next door: a building shaped like a frowning man in a lab coat. Inside, a chocolate echidna with an amber snout sits in a cage, staring at nothing.)*
> **DOCTOR FIDDLESNOOT:** Ah-HA! The Echoweaver! Behold my Hat-Shrinkulator! With it, every hat in Toonvale will be TINY!
> **DOCTOR FIDDLESNOOT:** Why? Because when I was a boy, my hat was too big, and everyone laughed. I'm getting EVEN!
> **{PLAYER} chooses:**
> - "That's a really specific grudge." → **DOCTOR FIDDLESNOOT:** All the best grudges are!
> - "Maybe get a hat that fits?" → **DOCTOR FIDDLESNOOT:** ...I hadn't considered that. NO. Shrinkulator!
> **BATTLE:** Doctor Fiddlesnoot (Goggalago Lv 22, Zipperbot Lv 21, Agentidna Lv 22) *(his Agentidna is a "rival agent" he hired; it also stares blankly)*
> *(The player opens the cage. The echidna stands up on two legs, puts on a tiny fedora, and glares. Then gets back on all fours and chatters.)*
> **DOCTOR FIDDLESNOOT:** CURSES! Foiled by an Echoweaver and a... wait, is that YOU again, little agent?
> *(The Hat-Shrinkulator backfires. The Doctor's own hat shrinks to the size of a coin. He looks at it. He likes it.)*
> **DOCTOR FIDDLESNOOT:** ...It fits. It finally fits. I don't know how to feel.
> *(Back at Base Bucket.)*
> **MISTER MOP:** Good work, agent. Yes, you. You're an agent now. Here. A **Spy Fedora**. Standard issue.
> **MISTER MOP:** Put it on an Agentidna and level it up. It'll stand up, glare and grab a grappling hook. Every time.
> **MISTER MOP:** And remember. You didn't see a secret elevator. *(DING.)* That was the microwave. Again.

**Result:** gets the Spy Fedora. Mister Mop sells extra Spy Fedoras (2,000). Doctor Fiddlesnoot can be rematched every Monday "because he's bored."

### TOO-S19: "Fishbowl Wishes"
**Type:** Side (evolution item + move tutor)
**Where:** Rerun Row, Auntie Wishwell's house   **Trigger:** first ride on the Channel Trolley   **Needs:** `TOO_SEAL_1`
**Reward:** **Wand Star**, Grant Wish lessons unlocked, Channel Trolley pass, sets `TOO_ROW_PASS`

> *(The Channel Trolley clatters into Rerun Row. Flat bright colors. TV-shaped houses. A laugh track plays from the lamp posts.)*
> **TROLLEY CONDUCTOR CLICKETY:** Rerun Row! Mind the gap! Mind the commercial break! *(click)*
> *(A tiny sparkly old lady floats out of a house covered in fishbowls.)*
> **AUNTIE WISHWELL:** Oh, petal! You look like someone who needs a wish! Everybody does, around here.
> **AUNTIE WISHWELL:** Trouble is, my wish-fish have lost their sparkle. The Wishfins in my bowls. Look at them.
> *(Chubby goldfish with dragonfly wings drift in the bowls. Their little star wands are dull grey.)*
> **AUNTIE WISHWELL:** Grey hoodie boys came by with a "survey." Asked if wishes were "strictly necessary." Then took my Star Jar!
> **AUNTIE WISHWELL:** The Star Jar keeps the wands bright. Without it, no sparkle, no wishes. Would you fetch it?
> *(The Star Jar is at the end of Rerun Row, in a TV-shaped house. Three Redactor grunts are "redacting" a cartoon on the screen.)*
> **REDACTOR GRUNT:** We're cancelling this show. Too many wishes. Too many talking fish. Unrealistic.
> **REDACTOR GRUNT 2:** I kinda liked the talking fish.
> **BATTLE:** Redactor Grunt (Wishfin Lv 15, Agentidna Lv 15)
> **BATTLE:** Redactor Grunt 2 (Quokkit Lv 14, Bravotter Lv 15)
> **REDACTOR GRUNT 2 (if you win):** Okay, okay. Take the jar. Tell the fish I'm sorry. And that they're my favorite.
> *(Back with Auntie Wishwell. She opens the Star Jar. Sparkles pour into every bowl. The wands light up.)*
> **AUNTIE WISHWELL:** There we go! Sparkle restored! Petal, you've earned a wish. Make it a good one!
> **{PLAYER} chooses:**
> - "I wish Toonvale gets its laughs back." → **AUNTIE WISHWELL:** Oh, that one's yours to grant, petal. But I'll sparkle on it. `ALIGN +10`
> - "I wish for a mountain of coins!" → *(POOF. A mountain of chocolate coins.)* **AUNTIE WISHWELL:** Wishes are tricky! Have a snack. `ALIGN -10`
> - "I wish my Echoes are always happy." → *(Your party's Bond goes up by one heart.)* **AUNTIE WISHWELL:** Now THAT'S a wish.
> **AUNTIE WISHWELL:** Here. A spare **Wand Star**, from the jar. A Crownfin that holds... no, that USES one grows into a grand wish-keeper.
> **AUNTIE WISHWELL:** And a little secret: a Wishfin grows best when its Echoweaver is broke. Under 500 coins, Level 20. Someone needs a wish!
> **AUNTIE WISHWELL:** I'll teach your Echoes Grant Wish, too. It's a gentle move. It heals a friend next turn. Use it with love.
> **AUNTIE WISHWELL:** Lampkit-kind can learn it. Smoke foxes love wishes. Three times, and... well. You'll see.
> **TROLLEY CONDUCTOR CLICKETY:** And here's your pass, kid! Ride anytime! *(click)* Even during the reruns!

**Result:** gets the Wand Star and the Trolley pass. Sets `TOO_ROW_PASS`. Auntie Wishwell tutors **Grant Wish** (1 Shiny Shell per lesson after the first, or 500 coins).

### TOO-S20: "The Crown in the Cold"
**Type:** Side (evolution item + gear)
**Where:** Jinglemoor → Frostfeather Peak → Glimmering Hall   **Trigger:** talk to Professor Hollyberry   **Needs:** `TOO_SEAL_2`
**Reward:** **Gem Crown**, **Holiday Knit Sweater** (gear, Top), 2,500 coins

> *(Jinglemoor. Cotton-ball snow drifts down. Every house is made of felt and wire. Everyone moves in little stop-motion jerks.)*
> **MAYOR MITTENS:** Welcome, welcome! Have some cocoa! Careful, it's felt. Don't drink it. Just hold it. It's festive.
> *(In the library of Glimmering Hall, an old scholar in a tweed scarf sits by a fire, surrounded by books.)*
> **PROFESSOR HOLLYBERRY:** Oh! A visitor. Hello. Have we met? I'm told I've been... not myself. For a while.
> **PROFESSOR HOLLYBERRY:** Long ago I found a crown on Frostfeather Peak. Silver, three teal gems. Very pretty.
> **PROFESSOR HOLLYBERRY:** I put it on and... I don't remember much. Snow. Shouting. A lot of penguin-birds.
> **PROFESSOR HOLLYBERRY:** One day it fell off in a sneeze, and I was me again. I left it up on the Peak. On purpose.
> **PROFESSOR HOLLYBERRY:** But the owl-chicks up there keep playing with it. Hoarhoots. And one of them... is wearing it.
> **PROFESSOR HOLLYBERRY:** It's too young for that crown. It'll make it grumpy and cold. Please bring the crown down?
> *(Frostfeather Peak. The snow gets deeper. Without the right gear, the player walks slowly in drifts.)*
> *(A fluffy snowy-owl chick with a beard-like ruff sits on a rock, wearing a silver crown that is far too big. It mumbles.)*
> **HOARHOOT (crowned):** *(grumpy hoots)* *(Snowflakes swirl around it angrily.)*
> **BATTLE:** Wild Hoarhoot Lv 19 (crowned: its Frost moves are stronger, and it sometimes yells "MINE!" in hoots)
> *(The crown pops off. The chick blinks. It looks around. It hoots happily and nuzzles {LEAD}.)*
> **{PLAYER} chooses:**
> - Take the crown down to Hollyberry. → *(Go on.)*
> - Leave it on the mountain. → **PROFESSOR HOLLYBERRY (later):** Ah... then it will find another head. Please, bring it. *(The quest waits.)*
> *(Back in Glimmering Hall.)*
> **PROFESSOR HOLLYBERRY:** You brought it. Thank you. It hums, you know. It wants to be worn.
> **PROFESSOR HOLLYBERRY:** I can't destroy it. Only something that erases spells could. And the Eraser's been gone for years.
> **PROFESSOR HOLLYBERRY:** So you keep it. You seem sensible. Here's what it does: a Hoarhoot that uses it becomes a Crownhoot.
> **PROFESSOR HOLLYBERRY:** A wizard owl. Clever, strong, and a little... crowny. Keep it happy. Keep it loved.
> **PROFESSOR HOLLYBERRY:** If the Eraser ever comes home, bring your owl to the Inkwell Spire. Maybe the spell can be rubbed out.
> **PROFESSOR HOLLYBERRY:** Oh! And take this sweater. My niece knitted it. It has a snowflake. Or a potato. Hard to tell.
> *(A chunky cream sweater with a crooked red snowflake pattern, one sleeve slightly longer than the other.)*
> **PROFESSOR HOLLYBERRY:** The **Holiday Knit Sweater**. You'll walk through deep snow like it's nothing. Frost-type Echoes love it.

**Result:** gets the Gem Crown and the Holiday Knit Sweater. Sets `GEAR_KNIT_SWEATER`. Unlocks the TOO-E16 hint.

### TOO-S21: "Last Robot on the Lot"
**Type:** Side (evolution item + gear)
**Where:** Lightbox Studios, the Scrap Lot   **Trigger:** talk to Beep Bolton   **Needs:** `TOO_SEAL_3`
**Reward:** **Tiny Sprout**, **Paint-Splash Overalls** (gear, Bottom), 3,000 coins

> *(Behind the giant film-reel water tower: mountains of old props, broken sets, crumpled storyboards. Very quiet.)*
> *(A small square cleaning robot rolls around, squashing junk into neat cubes. Beep. Squish. Beep. Squish.)*
> **BEEP BOLTON:** Beep! *(happy)* Beep? *(It points at a cracked flowerpot. Nothing in it.)* Beeeep. *(sad)*
> *(A rusty boxy tortoise trundles up beside it. Its shell is a cube of squashed trash. A Cubeshell. It looks at the pot too.)*
> **MERCH MARLA (passing with a cart):** Oh, that's Beep! He's been cleaning the lot for, like, forever. All alone.
> **MERCH MARLA:** He had a little plant. It wilted when the Redactors greyed the lot. He's been sad ever since.
> **MERCH MARLA:** Somewhere on this lot there's gotta be one green thing left. Maybe you can find it?
> *(Search the Scrap Lot. Five piles. Each has something in it:)*
> - Pile 1: an old boot. *(Beep shakes his head.)*
> - Pile 2: a Redactor grunt napping. **BATTLE:** Redactor Grunt (Cubeshell Lv 31, Sproutshell Lv 30). *(He apologizes.)*
> - Pile 3: a grey, redacted painting of a garden. Dab it with the Coral Paintbrush. *(Color returns. A real seed falls out.)*
> - Pile 4: a wild Cubeshell guarding a pile. **BATTLE:** Wild Cubeshell Lv 32.
> - Pile 5: under the Cubeshell's pile, in an old boot: a tiny green sprout.
> *(The player plants the seed from Pile 3 in Beep's pot. Then shows him the sprout in the boot.)*
> **BEEP BOLTON:** ...beep. *(very quiet)* BEEP! *(He spins in a circle. His little lights flash every color.)*
> **{PLAYER} chooses:**
> - Give Beep the sprout in the boot too. → *(Beep holds both. He gives you the seed-pot back instead. "Beep." It means: share.)*
> - Keep the boot sprout for yourself. → *(Beep nods. He waters the pot. He seems happy anyway.)*
> *(Either way, the player ends with one Tiny Sprout.)*
> **MERCH MARLA:** Aww. That's a **Tiny Sprout**. A Cubeshell that levels up holding one keeps it safe. A little plant grows on its shell!
> **MERCH MARLA:** And at max Bond, Level 45? Its whole shell turns into a greenhouse. Trees and everything.
> **MERCH MARLA:** Oh, and Beep found these in a pile. Want 'em? Somebody's old painting overalls.
> *(Denim overalls splattered with every color of paint, with a brush in the bib pocket.)*
> **MERCH MARLA:** The **Paint-Splash Overalls**! The Coral Paintbrush works wider when you wear them. And you spot blank spots from far away.

**Result:** gets the Tiny Sprout and Paint-Splash Overalls. Sets `GEAR_PAINT_OVERALLS`. Beep Bolton gives one more Tiny Sprout every 7 days.

### TOO-S22: "The Tiptoe Caper"
**Type:** Side (gear; catches Tiptoenet)
**Where:** Technicolor Crossing, night   **Trigger:** read the Bijou notice board at night: "MISSING: THE PINK PEARL"   **Needs:** `TOO_COLOR_SEEN`
**Reward:** **Soft-Shoe Slippers** (gear, Shoes), a chance to Inscribe Tiptoenet, 2,000 coins

> *(Night in Technicolor Crossing. A jazzy, sneaky bass line starts playing from nowhere. Bum. Bum. Bum-bum.)*
> **FLICKER:** Echoweaver! Someone pinched the Pink Pearl from our lobby display! Our prize prop!
> **FLICKER:** Nobody saw a thing. Nobody HEARD a thing. Just... that music. Hear it? Bum. Bum. Bum-bum.
> **CONSTABLE SNOOZE (already there):** ...I'm on the case. ...Zzz.
> *(A long, slinky mint-green genet tiptoes past behind the player, carrying the pearl on its tail. It never makes a sound.)*
> *(The player turns. It's gone. It's on a rooftop. Then behind a lamp post. Then behind the player again.)*
> **TUTORIAL PROMPT:** Gags don't work on this one. It's too cool. Follow it. Step when the music steps.
> *(A rhythm chase: the player moves only on the beat of the bass line. Move off the beat and the genet glances back, then slips away. Start again.)*
> *(Five beats-in-a-row sections across the rooftops, the fountain and the Bijou marquee.)*
> *(At the end, the genet stops on the marquee, turns, and holds the pearl out. It looks almost impressed.)*
> **{PLAYER} chooses:**
> - "Give the pearl back, please." → *(It drops the pearl into the player's hand. Then it bows. Silently.)*
> - Tiptoe right up and take it. → *(It lets you. It raises one eyebrow. Very cool.)*
> **BATTLE:** Wild Tiptoenet Lv 18 (cannot flee; Inscribe it now or let it go)
> *(If the player lets it go, it tiptoes off into the night. From now on, Tiptoenet appears rarely at night here.)*
> **FLICKER:** The pearl! Oh, you're a real cat-burglar-catcher! Here, take these. They were in the lost-and-found.
> *(Soft black slippers with felt soles and a little white musical note stitched on each toe.)*
> **FLICKER:** **Soft-Shoe Slippers**. Walk slow in them, and runners don't hear you coming. They won't bolt until you're close.
> **FLICKER:** Like that sneaky genet. Bum. Bum. Bum-bum.

**Result:** gets the Soft-Shoe Slippers. Sets `GEAR_SOFTSHOE`. Field ability **Sneak** (hold the walk button: runners don't start running until you are 2 steps away).
Tiptoenet has no Ascension. It is a one-stage Echo, and it's cool with that.

### TOO-S23: "The Gag Gauntlet Goes Up"
**Type:** Side (gear; opens the Anvil Tower)
**Where:** Gigglesburg, the Anvil Tower behind the Gag Shop   **Trigger:** talk to Gertie after TOO-S08   **Needs:** TOO-S08 done, `TOO_SEAL_2`
**Reward:** **Boing-Boing Mitts** (gear, Accessory), Anvil Tower roof opened, 5 Falling Anvils

> **GAGSMITH GERTIE:** Sugar! Ya beat my Gag Gauntlet. Now try the BIG one. Look up.
> *(Behind the shop, a tower of anvils stacked fifty high. It wobbles. A sign: ANVIL TOWER. CLIMB AT OWN RISK. RISK IS FUNNY.)*
> **GAGSMITH GERTIE:** Every anvil I ever dropped, I stacked. Forty years of anvils. Climb to the top and the roof's yours.
> **GAGSMITH GERTIE:** Each floor's got a runner and a gag puzzle. Miss a gag, and down ya go. *BONK. BOING.*
> *(Five floors. Each floor shows a runner and two gag choices. The right one moves you up; the wrong one drops you one floor.)*
> - Floor 10: a Bobkit chasing Whiskers Wilhelmina. *(Banana Peel. Wilhelmina waves thanks from a mousehole in an anvil.)*
> - Floor 20: a Hoopeck drilling through the anvils. *(Falling Anvil, from even higher.)*
> - Floor 30: a Satchkit with a ladder. *(Giant Magnet. The ladder comes with it. Use it to climb!)*
> - Floor 40: a Radigope popping out of anvil holes. *(Painted Tunnel over the last hole.)*
> - Floor 50: Gertie herself, on a spring. **BATTLE:** Gagsmith Gertie (Bobkit Lv 22, Hoopeck Lv 22, Radigope Lv 22, Satchkit Lv 23)
> **GAGSMITH GERTIE (if you win):** HA! Ya made it! Look at that view! Ya can see all the way to the color!
> *(From the top, the black-and-white town stretches away. Far off, Technicolor Crossing glows with color.)*
> **GAGSMITH GERTIE:** Here's my real treasure. Better than the Gag Belt. My **Boing-Boing Mitts**.
> *(Huge puffy tomato-red mittens with a yellow spring coiled around each cuff and a stitched star on each palm.)*
> **GAGSMITH GERTIE:** Wear 'em and anything that falls on ya bounces right off. Anvils, pies, pianos. *BOING!*
> **GAGSMITH GERTIE:** And a missed gag? Ya don't go flat. Ya just bounce, and try again quicker.
> **GAGSMITH GERTIE:** Oh, and sugar? Toybox Tobias says the toy beetles love it up here. They think they can fly off the roof.
> **GAGSMITH GERTIE:** Bring a Glidebeetle up here and level it up. Let it jump. Worst case, it bounces. It's Toonvale!

**Result:** gets the Boing-Boing Mitts. Sets `GEAR_BOING_MITTS`. The Anvil Tower roof is a landmark (Glidebeetle → Cosmobeetle on level-up). An elevator anvil now takes the player straight up.

### TOO-S24: "Cheers and Jeers"
**Type:** Side (alignment)
**Where:** Technicolor Crossing, the Cheer & Jeer Board, then all over Toonvale   **Trigger:** read the Board   **Needs:** `TOO_COLOR_SEEN`
**Reward:** moves `ALIGN`; at 5 deeds either way, 2,000 coins and a title on your Lorebook card ("Toonvale's Sweetheart" or "Toonvale's Stinker")

> *(A giant billboard split in half. The left half says CHEER with a smiley sun. The right says JEER with a pie.)*
> **CHEERLEADER CHERRY:** Hi hi! This is the Cheer and Jeer Board! Do a good deed, and I cheer! Do a prank, and he jeers!
> **HECKLER HUGO:** Jeering is cheering for pranks! It's basically the same! Booooo!
> **CHEERLEADER CHERRY:** Every deed moves your Hero or Villain meter. Some Echoes care about that a LOT.
> **HECKLER HUGO:** Like those scarred fire-lizards on Ember Mesa. And the grumpy aardvarks in the Moonshot Lair.
> **CHEERLEADER CHERRY:** Pick a card! Any card! Ten deeds on the board. Do as many as you want!
> *(Five CHEER cards, each `ALIGN +10`, and five JEER cards, each `ALIGN -10`. Each one is a short errand:)*
> - **CHEER: "Lost Balloon."** Get Tiny Timmy Toot's balloon of a balloon down from a tree (Falling Anvil... gently). **TINY TIMMY TOOT:** Gee! Swell!
> - **CHEER: "Crossing Guard."** Help Crossing Guard Gus walk three Glumrus across the road. They are already across. Walk them anyway.
> - **CHEER: "Paint It Back."** Dab 5 blank spots in Technicolor Crossing with the Coral Paintbrush (needs `TOO_REEF_SAVED`).
> - **CHEER: "Return the Pie."** Bring a pie back to its windowsill in Gigglesburg instead of throwing it.
> - **CHEER: "Cheer Up, Snooze."** Tell Constable Snooze a joke. He laughs, very slowly, for a full minute.
> - **JEER: "Whoopee!"** Put a whoopee cushion on the Mayor's Bandstand chair. **MAYOR GIGGLESWORTH:** *(PFFFT)* HAR-HAR-HOO! Ya got me!
> - **JEER: "Swap the Signs."** Swap two road signs in Dustdevil Canyon. Painter Pam is furious, then impressed.
> - **JEER: "Squirt Flower."** Squirt Pip Newsreel. **PIP NEWSREEL:** EXTRA! EXTRA! Reporter gets soaked! I'll get you for this! Great headline!
> - **JEER: "Mustache the Poster."** Draw a mustache on a Bijou poster. Flicker gasps. Then adds a monocle.
> - **JEER: "Hide the Remote."** Hide the Channel Trolley's clicker. Clickety can't change the channel. Everyone is stuck on the weather.
> *(Every prank is harmless and everyone laughs. Toonvale rules.)*
> **CHEERLEADER CHERRY (5 Cheers):** Five cheers! You're Toonvale's Sweetheart! Give me a Y-A-Y!
> **HECKLER HUGO (5 Jeers):** Five jeers! You're Toonvale's Stinker! I've never been prouder! BOOOOO! *(sniff)*
> **CHEERLEADER CHERRY:** Change your mind anytime! The board refreshes every Monday!

**Result:** each deed sets `TOO_CHEER` or `TOO_JEER` +1 and moves `ALIGN` ±10. The board resets weekly, so the meter can always be moved.

### TOO-S25: "Neighbors Need Help" (three parts)
**Type:** Side (gear)
**Where:** Bubbleton, Coral Court   **Trigger:** talk to Grandpa Grouper on his stoop   **Needs:** `TOO_SEAL_2`
**Reward:** **Stoop-Sitter Cardigan** (gear, Top), a gift **Ovalpuff** (Lv 23, nickname "Stoop"), 2,500 coins, sets `TOO_NEIGHBORS_1` to `_3`

> *(Coral Court: a row of seafloor apartment buildings with stone stoops. Neighbors lean out of round windows.)*
> **GRANDPA GROUPER:** Evening, sport. See that little football-shaped puffer? That's Stoop. Lives on the third step.
> *(A wide pufferfish in a tilted red knit cap and plaid scarf waves a fin. It smiles patiently.)*
> **GRANDPA GROUPER:** Stoop helps everybody on the Court. Fixes kites. Walks the shrimp. Never asks for a thing.
> **GRANDPA GROUPER:** But three neighbors have problems even Stoop can't fix alone. You two want to team up?

**Part 1: "Mrs. Ripple's Kite"**
> *(A kite (a stingray-shaped one) is stuck on the top of the apartment's coral antenna.)*
> **MRS. RIPPLE:** My late husband made that kite. I can't reach it. And Stoop... well, Stoop is mostly round.
> *(Use the Whirlitop Beanie to hover up, or a Giant Magnet on the kite's brass frame.)*
> *(If neither: Stoop puffs up, floats up like a balloon, and pushes it down. He gets stuck. The player Magnets him down.)*
> **MRS. RIPPLE:** Oh, thank you, dears. He'd be so pleased.
> **Result:** sets `TOO_NEIGHBORS_1`.

**Part 2: "The Bully on Block B"**
> *(A big kid named Hal-ibut is taking everyone's shells on Block B.)*
> **HAL-IBUT:** These shells are MINE now. Wanna make somethin' of it, pipsqueak?
> **{PLAYER} chooses:**
> - "Battle me for them." → **BATTLE:** Hal-ibut (Swabling Lv 24, Kelpuncher Lv 26, Glumrus Lv 25)
> - Let Stoop talk to him. → *(Stoop just sits next to him on the curb. Quiet. After a while, Hal-ibut says he's lonely. Stoop nods.)* **HAL-IBUT:** ...You wanna... play shells? Together? `ALIGN +10`
> *(Either way, the shells go back.)*
> **Result:** sets `TOO_NEIGHBORS_2`.

**Part 3: "Grandpa's Stoop"**
> *(The night after. Grandpa Grouper's stoop step is cracked. He can't sit on it.)*
> **GRANDPA GROUPER:** Sixty years on that step, sport. Guess everything wears out.
> *(Find a new stone at Pineapple Reef. A wild Mopetusk is asleep on it.)*
> **BATTLE:** Wild Mopetusk Lv 27 (it was already on the stone; it was always already on the stone)
> *(The player and Stoop carry the stone back. They fit it. Grandpa sits. He sighs, happy.)*
> **GRANDPA GROUPER:** Best seat in the whole sea. Thank you, sport. Both of you.
> **GRANDPA GROUPER:** Stoop... you've helped every neighbor on this Court. Maybe it's time you helped one more. Far away.
> *(Stoop looks at {PLAYER}. Then at Grandpa. Grandpa nods.)*
> **GRANDPA GROUPER:** Take him with you, if you'll have him. He's got a lot of helping left in him.
> **GRANDPA GROUPER:** Ten jobs for ten neighbors, anywhere you go, and he'll grow up into a proper stoop-sitter. Like me.
> **GRANDPA GROUPER:** And here. My old cardigan. Moth-eaten. Fish-eaten, actually. Still warm.
> *(A soft brown cardigan with leather elbow patches and one mismatched button shaped like a shell.)*
> **GRANDPA GROUPER:** The **Stoop-Sitter Cardigan**. Every time you finish helping someone, your whole team feels it. Warm.
> **Result:** gets the Stoop-Sitter Cardigan and the gift Ovalpuff (if the party is full, it waits at the Healing Inn). Sets `TOO_NEIGHBORS_3`, `GEAR_CARDIGAN`.
> *(This quest's three parts count as 3 side quests for Stoop's own counter if it's in the party: it starts its journey 3/10.)*

### 12.8 The expansion arc: "Redactor Reruns" (TOO-S26 to TOO-S30)

*Optional five-quest chain after the Taleshard. Admin Smudge has reformed (TOO-M06), but one Redactor office never got the memo.
Smudge is the player's partner for the whole arc and fights beside them in two double battles.*

### TOO-S26: "Redactor Reruns, Part 1: Memo from Nowhere"
**Type:** Side (arc)
**Where:** Lightbox Studios → Flickerlot   **Trigger:** a Pageturner call from Smudge after `TOO_SHARD`   **Needs:** `TOO_SHARD`, `TOO_SMUDGE_LAUGHED`
**Reward:** **Animator's Beret** (gear, Head), 3,000 coins, sets `TOO_RERUN_1`

> **SMUDGE (call):** Hey. It's Smudge. Assistant animator. Ex-villain. Current... nervous person.
> **SMUDGE (call):** I found a memo on my old desk. It's from a Redactor I don't know. Can you come to the Studios?
> *(Lightbox Studios. Smudge waits in the animation bullpen, holding a grey sheet of paper. His mouth is a curve now. A worried curve.)*
> **SMUDGE:** Read this. Out loud. No, don't. Read it in a flat voice. That's how it's meant to be read.
> *(The memo: "TO: ALL STAFF. RE: OPERATION STRAIGHT FACE, PHASE TWO. Cartoons are reruns. Reruns are to be cancelled, oldest first. — Supervisor Stet.")*
> **SMUDGE:** Phase Two? There WAS no Phase Two. I'd know. I was Phase One. I was the whole plan.
> **SMUDGE:** "Oldest first." That means... Flickerlot. The silent lot. The very first pictures.
> **{PLAYER} chooses:**
> - "Let's go. Together." → **SMUDGE:** Together. Huh. I'm still getting used to that word. I like it.
> - "Are you sure you're not behind this?" → **SMUDGE:** ...Fair question. I deserve it. Come see for yourself.
> *(Flickerlot. Grey tape crisscrosses the gate. Every title card reads CANCELLED. Silent Sid holds up a card: "HELP!!!")*
> **CONTINUITY CLARA:** They're taping over our films! Every reel! Once they're taped, they're... forgotten. Like they never ran.
> *(Redactor grunts in grey hoodies unroll tape across Stage One. One of them is very new and very nervous.)*
> **REDACTOR GRUNT NEWBIE:** Um. Per the memo, you're... cancelled? Please?
> **SMUDGE:** Kid. I used to be the boss of this outfit. And I'm telling you: walk away.
> **REDACTOR GRUNT NEWBIE:** You're Smudge?! The Smudge?! Supervisor Stet says you went... soft.
> **SMUDGE:** I went FUNNY. It's better. Trust me.
> **BATTLE (double, with Smudge):** Redactor Grunt Newbie (Shysaur Lv 37, Blotpole Lv 36) and Redactor Grunt (Satchkit Lv 36, Inkcroak Lv 37)
> *(Smudge's team in this double battle: Toonmouse Lv 40, Fledgedge Lv 38.)*
> **REDACTOR GRUNT NEWBIE (if you win):** Okay. Okay. I quit. Is that allowed? Can I just... quit?
> **SMUDGE:** You can. Go get a job here. They need someone to hold the cue cards.
> *(The player peels the grey tape off the films with the Coral Paintbrush. The silent films flicker back on, one by one.)*
> **SILENT SID:** *(title card)* "SAVED!!!" *(a second card)* "BY A FORMER VILLAIN!!!" *(a third card)* "PLOT TWIST!!!"
> **SMUDGE:** Stet's working down the eras. Oldest to newest. He'll go for the Saturday-morning shows next. Rerun Row.
> **SMUDGE:** Here. Take my beret. Miss Pencilworth gave it to me on my first day. I want you to have it.
> *(A soft charcoal-grey beret with a pencil tucked in the band and a smudge of ink on the side, on purpose.)*
> **SMUDGE:** The **Animator's Beret**. You'll see things the way animators do. Hidden doors. Lost items. Grey tape, too.
> **SMUDGE:** And... thanks for trusting me. Or for checking. Both are good.

**Result:** gets the Animator's Beret. Sets `TOO_RERUN_1`, `GEAR_BERET`. Field ability **Sketch Sight** (hidden items, painted doors and Redactor tape sparkle on screen).

### TOO-S27: "Redactor Reruns, Part 2: Channel Surfing"
**Type:** Side (arc)
**Where:** Rerun Row   **Trigger:** ride the Channel Trolley after Part 1   **Needs:** `TOO_RERUN_1`
**Reward:** 3,500 coins, 3 Gilded Ink, sets `TOO_RERUN_2`

> *(Rerun Row. Every TV-shaped house shows grey static. The laugh track from the lamp posts is just... "hmm.")*
> **TROLLEY CONDUCTOR CLICKETY:** *(click)* Static. *(click)* Static. *(click)* A test pattern! Oh. That's static too.
> **SMUDGE:** He's cancelling the channels. One by one. Without the shows, the Row goes quiet. Grey. Like me, before.
> **TROLLEY CONDUCTOR CLICKETY:** Three big channels power the whole Row! The Morning Channel, the Toy Channel and the Afternoon Channel!
> *(Three towers. Each one is guarded. Each one has a "Cancellation Notice" stapled to it.)*
> - **The Morning Channel** (Hutch Field): grey tape on the hutch roofs. **BATTLE:** Redactor Grunt (Acelop Lv 38, Napybara Lv 37). Ace Fern cheers: "Bandit down!"
> - **The Toy Channel** (Toybox Emporium): **BATTLE:** Redactor Grunt (Zipperbot Lv 37, Glidebeetle Lv 38). Toymaker Tobias winds himself up to clap.
> - **The Afternoon Channel** (Game-Night Gwen's rec room): Gwen makes it a game. **MINIGAME:** Keepy-Up (keep the balloon up for 20 bounces) to cut the tape. Then **BATTLE:** Redactor Grunt (Keepyokka Lv 38, Toddlotter Lv 37).
> *(With all three channels back, the Row bursts into color. The lamp posts laugh again. A real, warm laugh.)*
> *(A grey office chair spins around on the roof of the trolley depot. A man in a ruler-straight grey tie sits in it.)*
> **SUPERVISOR STET:** Per my last memo, these channels were cancelled. You have un-cancelled them. That is irregular.
> **SMUDGE:** Stet. I'm Smudge. Remember me? I was your Admin.
> **SUPERVISOR STET:** I remember a memo that you "laughed." I have filed it under "Unconfirmed Rumors."
> **SUPERVISOR STET:** Cartoons are reruns, Smudge. The same jokes. The same chases. Over and over, forever. It's wasteful.
> **{PLAYER} chooses:**
> - "People love reruns." → **SUPERVISOR STET:** People love many things. Mud. Puns. That does not make them efficient.
> - "Why do you care so much?" → **SUPERVISOR STET:** ...That is outside the scope of this conversation.
> **SUPERVISOR STET:** Next on my schedule: the holiday specials. Jinglemoor. Annual reruns are the worst kind.
> *(He presses a stamp onto his own chair. CANCELLED. The chair, and Stet, fold flat like paper and slide away.)*
> **SMUDGE:** Jinglemoor. Of course. Holiday specials run every single year. To him, that's the worst crime.

**Result:** sets `TOO_RERUN_2`. Rerun Row's Echoes appear at a higher rate for one day (a "marathon").

### TOO-S28: "Redactor Reruns, Part 3: Grey Night in Jinglemoor"
**Type:** Side (arc)
**Where:** Jinglemoor   **Trigger:** reach Jinglemoor after Part 2   **Needs:** `TOO_RERUN_2`
**Reward:** 4,000 coins, sets `TOO_RERUN_3`

> *(Jinglemoor. The cotton-ball snow is grey. The felt houses are grey. The feast table is empty.)*
> **MAYOR MITTENS:** It's... cancelled. The big holiday. A man stamped the calendar. Now there IS no night before. Just a Tuesday.
> **TINSEL TILLY:** He took the sleigh team's harness! And the bells! Without bells, the team can't find its way in the snow!
> **SMUDGE:** And without the team, no one brings the feast down from the mountain. Stet knows exactly where to cut.
> *(The fog rolls in thick. Grey fog. Nobody can see past their own hand.)*
> **TINSEL TILLY:** We'd need something bright. Something that shines through the fog. A light out front...
> **{PLAYER} chooses:**
> - "My Glimmerkid can lead." → *(If a Glimmerkid-line Echo is in the party: its nose blazes amber. Tilly stares.)* **TINSEL TILLY:** ...Oh. Oh, I've been putting the wrong one at the back.
> - "Use the Séance Seal's Light." → *(If `TOO_SEAL_4`: the party's Light glows. Weaker than a nose, but it works.)*
> - "Follow Smudge. He's good in the grey." → **SMUDGE:** I am, actually. I lived in it for years. This way.
> *(Up Frostfeather Peak through the fog. Redactor grunts guard the stolen bells.)*
> **BATTLE:** Redactor Grunt (Grumbquill Lv 39, Crownhoot Lv 39)
> **BATTLE (double, with Smudge):** Redactor Grunt and Redactor Grunt (Tuskjerbo Lv 39, Fogbeacon Lv 40 / Hoarhoot Lv 38, Sourpine Lv 38)
> *(The bells ring. The grey fog parts. The snow turns white. The sleigh team pulls the feast down the mountain.)*
> *(If TOO-E08's kind path is done (`TOO_JINGLE_SAVED`): a big beaming porcupine is already carving the feast. It waves a ribbon-hung quill.)*
> **MAYOR MITTENS:** It's back! The night before! Every night! Oh, Echoweaver! Have some felt cocoa!
> *(A grey memo flutters down onto the feast table. Smudge reads it.)*
> **SMUDGE:** "Final notice. All new merchandise is discontinued. Toybox Emporium. Tonight." — He's going after the toys.
> **SMUDGE:** Toys are the newest stories. Kids play them out new every day. He can't stand that either. Nothing he can file.

**Result:** sets `TOO_RERUN_3`. If a Glimmerkid-line Echo led the team, it gains max Bond on the spot (Tilly finally lets it lead).

### TOO-S29: "Redactor Reruns, Part 4: Clearance Sale"
**Type:** Side (arc)
**Where:** Rerun Row, Toybox Emporium   **Trigger:** reach the Toybox Emporium after Part 3, at night   **Needs:** `TOO_RERUN_3`
**Reward:** 4,500 coins, Master Ink x1, sets `TOO_RERUN_4`

> *(The Toybox Emporium at night. Every shelf has a grey sticker: DISCONTINUED. The toys inside the stickers are frozen as blank sketches.)*
> **TOYMAKER TOBIAS:** My toys... He says nobody plays with old toys. Discontinued. Into the bin.
> **TOYMAKER TOBIAS:** But every toy here got played with. Every single one. That's what makes them toys.
> *(Supervisor Stet stands at the register, stamping price tags. CANCELLED. CANCELLED. CANCELLED.)*
> **SUPERVISOR STET:** Ah. The Echoweaver. And the ex-Admin. You are both, per my calendar, late.
> **SMUDGE:** Stet. What happened to you? You used to file my memos. You used to bring donuts on Fridays.
> **SUPERVISOR STET:** I brought PLAIN donuts. On schedule. Nothing has been on schedule since you laughed.
> **SUPERVISOR STET:** Cartoons change. Black and white, then color, then shiny 3D. Everything old gets left behind.
> **SUPERVISOR STET:** I am a proofreader's mark. "Stet." It means "leave it alone." Nobody uses it anymore. Nobody leaves anything alone.
> **SUPERVISOR STET:** If everything is cancelled, nothing changes. Nothing is left behind. Least of all me.
> **{PLAYER} chooses:**
> - "Toonvale doesn't throw old things away." → **SUPERVISOR STET:** Prove it. *(He pockets the stamp.)* After you lose.
> - "You're scared of being forgotten." → **SUPERVISOR STET:** ...That remark has been noted. And disregarded. Battle.
> **BATTLE:** Supervisor Stet (Wingpop Lv 40, Cubeshell Lv 40, Heistvark Lv 41, Vetogolin Lv 42, Dutybot Lv 42)
> *(Gimmick: "Discontinued." Every 3 turns, Stet stamps one of your Echoes. It can't use its last move slot until it switches out.)*
> **SUPERVISOR STET (if you lose):** As scheduled. *(Heal and retry.)*
> **SUPERVISOR STET (if you win):** ...Irregular. Highly irregular.
> *(The DISCONTINUED stickers peel off. The toys fill in with color. A toy beetle on the top shelf pops its wings and glides down.)*
> **SUPERVISOR STET:** This changes nothing. I am going to the one place where everything stays cancelled.
> **SUPERVISOR STET:** The Grey Room. Where the unfinished cartoons sleep. I will stamp the projector. Then the whole Realm stays... as it is.
> *(He stamps his own tie. CANCELLED. He folds flat and slides under the door.)*
> **SMUDGE:** The Grey Room. My old office. *(He takes a breath.)* Okay. I can go back there. With you.

**Result:** sets `TOO_RERUN_4`. Toymaker Tobias gives a free toy every day after the arc (a random gag item).

### TOO-S30: "Redactor Reruns, Part 5: Season Finale"
**Type:** Side (arc finale)
**Where:** Lightbox Studios → The Grey Room   **Trigger:** enter Sound Stage Zero after Part 4   **Needs:** `TOO_RERUN_4`
**Reward:** **Happy Accident Cape** (gear, Back), 8,000 coins, sets `TOO_RERUN_5`, `TOO_STET_LAUGHED`

> *(The Grey Room. Since TOO-M06, it's half colorful now: some shelves bright, some still grey. Smudge has been finishing cartoons, one by one.)*
> **SMUDGE:** These are mine. I mean, I'm finishing them. That rabbit's got both ears now. That hero has a face.
> **SMUDGE:** Took me a month to draw the face. Faces are hard. Especially smiles. I had no practice.
> *(At the back, Stet stands at the old projector with his CANCELLED stamp raised over the lens.)*
> **SUPERVISOR STET:** One stamp, and the projector shows only grey. Forever. Every era. Every channel. No more reruns.
> **SUPERVISOR STET:** No more being replaced by something newer. No more being left on a shelf.
> **SMUDGE:** Stet. I was on a shelf. Right there. *(He points at an empty shelf.)* For years. Grey. Waiting.
> **SMUDGE:** Nobody threw me away. An Echoweaver showed up and I... got finished. Kind of. I'm still in progress.
> **SUPERVISOR STET:** That is a very touching memo. Battle.
> **BATTLE (double, with Smudge):** Supervisor Stet (Moonvark Lv 43, Encorasaur Lv 43, Couchbara Lv 42, Dutybot Lv 43) — a double battle, Stet sends two at a time
> *(Smudge's team: Toonmouse Lv 44, Rocketyote Lv 43, Fledgedge Lv 42.)*
> *(Gimmick: "Final Cut." The field is grey. Each turn, the player picks a gag item OR a Toon move to "un-grey" one side of the field. An un-greyed side gets +1 Speed.)*
> **SUPERVISOR STET (if you lose):** The season ends on schedule. *(Heal and retry.)*
> **SUPERVISOR STET (if you win):** ...
> *(Stet lowers the stamp. He looks at the projector. Then at the shelves.)*
> **SUPERVISOR STET:** You still don't understand. Old jokes are... OLD. Nobody laughs at old jokes.
> **{PLAYER} chooses how to show him (this is the heart of the scene):**
> - Play a Flickerlot film. → *(The projector runs a 1912 silent short: a man chases his hat down a windy street. It keeps blowing away. Forever.)*
> - Ask Smudge to tell his joke. → **SMUDGE:** Why did the eraser go to school? To get rid of its mistakes. ...HA HA HA! *(Still bad timing.)*
> - Slip on a Banana Peel. The oldest gag there is. → *(WHOOP! SPLAT! {LEAD} lands on {PLAYER}. Smudge lands on {LEAD}. BOING. BOING.)*
> *(Then, whichever the player chose: the projector flickers on by itself. It plays every era at once.)*
> *(Silent Sid's hat-chase. The Velvet Crackle's tiny singer. The Saturday-morning Row. Jinglemoor's sleigh. A shiny 3D toy beetle.)*
> *(And in every single one, someone slips on a banana peel. The same gag. A hundred years of the same gag.)*
> *(Silence.)*
> **SUPERVISOR STET:** ...It's the same joke.
> **SUPERVISOR STET:** It's the same joke in all of them. It never changed. They just kept... drawing it again.
> **SUPERVISOR STET:** Heh. *(He covers his mouth.)* Pardon me. That was irregular.
> **SUPERVISOR STET:** Heh heh. Hahh. HA. Ha ha ha! It's the same joke! For a HUNDRED YEARS!
> *(Stet laughs: a tidy, hiccupy, very official laugh. His tie goes crooked. He doesn't fix it.)*
> **SUPERVISOR STET:** Nothing got left behind. They just... kept it. Every time. A rerun is just a story somebody wanted to hear again.
> **SMUDGE:** Told you. Funny's better.
> **SUPERVISOR STET:** Per my new memo... *(He tears up the old one.)* ...I am resigning. Effective immediately. With a footnote: "Ha."
> **SUPERVISOR STET:** Continuity Clara at Flickerlot needs an archivist. Someone who likes keeping things exactly as they are.
> **SUPERVISOR STET:** I think "stet" might be the right word after all. Leave it alone. Let it play.
> *(He hands the player a grey cape. As it unfolds, a bright splash of ink spreads across it, shaped like a smile.)*
> **SUPERVISOR STET:** This was my Redactor cape. Something has gone wrong with it. It has been... improved. By accident.
> **SMUDGE:** The **Happy Accident Cape**. Good name. Most cartoons start as one. I'd know.
> **SUPERVISOR STET:** Wear it in Toonvale, and if your lead Echo would faint, now and then it simply... bounces back. Irregular. Delightful.
> **PIP NEWSREEL (bursting in):** EXTRA! EXTRA! Redactor laughs! Again! This is becoming a regular column!

**Result:** gets the Happy Accident Cape. Sets `TOO_RERUN_5`, `TOO_STET_LAUGHED`, `GEAR_ACCIDENT_CAPE`.
Supervisor Stet becomes Flickerlot's archivist (new NPC lines below). Smudge's Grey Room shelves are now fully colored.
*(Interlude III note: Stet is not an Admin and has no room in the Cutting Room. If the arc is done before Interlude III, Stet sends a memo to the player during PRO-M09: "Good luck. Ha.")*

> **SUPERVISOR STET (Flickerlot, after `TOO_STET_LAUGHED`):** Archive Room. Every reel filed. None cancelled. Ha. *(He is still practicing.)*
> **SUPERVISOR STET:** Clara says I'm the best archivist she's ever had. I'm the ONLY archivist she's ever had. Still counts.

---

### 12.9 New evolution quests

### TOO-E05: "Nana's Pencil Cup"
**Type:** Evolution
**Where:** Gigglesburg, Nana Nib's animation desk → Inkspill Landing   **Trigger:** talk to Nana Nib with a Blotpole-line Echo in the party   **Needs:** `TOO_ARRIVED`
**Reward:** **Bottomless Inkwell** (after the Nibhopper part), Lorebook notes for the Blotpole line

> **NANA NIB:** Well, look at that little ink-tadpole! Climbed right outta somebody's inkwell, didn't it?
> **NANA NIB:** Those Blotpoles were born at Inkspill Landing, sweetie. Same spill the whole realm came out of.
> **NANA NIB:** Take it back there when it's Level 16. It'll hop outta the puddle as a proper frog. A clown frog. Ruff and all.
> **NANA NIB:** Then at 32 it learns to ride a pen like a pogo stick. Splish, splash, splat. Messiest thing in Toonvale.
> *(Later, with a Nibhopper in the party:)*
> **NANA NIB:** Oh my. Look at the mess on its feet. It wants a bigger inkwell, sweetie. One that never runs dry.
> **NANA NIB:** I've got one. In my pencil cup. Been there since Toonvale was a doodle. Same cup I kept the First Line in.
> *(She tips her chipped pencil cup. A tiny crystal inkwell rolls out. Ink sloshes inside it. It's full. It's always full.)*
> **NANA NIB:** But a thing like that ain't free. Not money. A promise.
> **{PLAYER} chooses:**
> - "I promise to keep it safe." → **NANA NIB:** Good. And?
> - "I promise to make a mess with it." → **NANA NIB:** HA! That's the right answer, sweetie! Ink's for spillin'!
> **NANA NIB:** Here's the deal. Draw me somethin'. Anything. On my desk. I haven't had a new drawing to look at in years.
> *(The player and {LEAD} make a drawing. It's terrible. A lopsided {STARTER} with eight legs.)*
> **NANA NIB:** Oh, that's GORGEOUS. Look at all those legs. That's goin' on my wall.
> **NANA NIB:** The **Bottomless Inkwell**. Use it on a Nibhopper. It'll climb in, and come out the size of a tower.
> **NANA NIB:** And if it spills? Good. That's how Toonvale got started.

**Result:** gets the Bottomless Inkwell (Nibhopper → Wellwarden). Inkspill Landing is the Blotpole → Inkcroak level-up spot (Lv 16 or higher, levelling up there).

### TOO-E06: "Lost and Found"
**Type:** Evolution (split choice)
**Where:** Gigglesburg Town Hall → Inkwell Spire, the Erasure Crater   **Trigger:** talk to Lost-and-Found Lou with a Charmleveret in the party   **Needs:** `TOO_MANOR_SOLVED` (to reach the Spire)
**Reward:** a Lorebook note on both paths, 1 Gilded Ink

> **LOST-AND-FOUND LOU:** Well, would ya look at that. A lucky hare. Horseshoe and everything.
> **LOST-AND-FOUND LOU:** Know the story of the first lucky hare? He was drawn here. First star Gigglesburg ever had.
> **LOST-AND-FOUND LOU:** Then one day he was just... gone. Lost to somewhere else. Somebody else's shelf. For years and years.
> **LOST-AND-FOUND LOU:** Everybody missed him. And then one day, he came home. Walked right back through that door. Older. Same scarf.
> **LOST-AND-FOUND LOU:** Your Charmleveret has the same itch, friend. At Level 30 it's gonna go lookin' for something.
> **LOST-AND-FOUND LOU:** Where it goes matters. Come with me. I'll show you two places.
> *(The Erasure Crater. The perfectly blank white circle where Erazor used to sleep.)*
> *(The Charmleveret walks to the edge. Its ears droop. It stares into the white.)*
> **LOST-AND-FOUND LOU:** This is where lost things go. Not home. Just... away. If it grows up here, before the Eraser comes back...
> **LOST-AND-FOUND LOU:** ...it'll wander into the blank. Forget its own colors. Stay lost. It'll still be yours. But it'll be a sad sort of hare.
> *(Back in Gigglesburg, Lou points at the Town Hall's front door. A welcome mat. A warm light.)*
> **LOST-AND-FOUND LOU:** And this is home. If the Eraser ever comes home, lost things come home together. That's the old rule.
> **LOST-AND-FOUND LOU:** Bring your hare here at Level 30 after that happens, and it'll dance in the doorway. Full color.
> **{PLAYER} chooses:**
> - "We'll wait for the Eraser." → **LOST-AND-FOUND LOU:** Patience. Good. Lost things are worth waitin' for. I've waited forty years for mine.
> - "It wants to go look. I'll let it." → **LOST-AND-FOUND LOU:** ...That's its story, then. Even a lost hare's got a story. Hold onto it.
> - "Is there a way to have both?" → **LOST-AND-FOUND LOU:** No, friend. Some stories split. Pick the one you can live with.
> *(The choice changes nothing by itself: the Charmleveret evolves by where it levels up at 30 or higher.)*

**Result:** Lorebook note. **Charmleveret → Homeleveret:** level up at Lv 30+ in Gigglesburg after `TOO_ERAZOR_HOME` (Homeleveret → Heirloomhare at max Bond).
**Charmleveret → Blankleveret:** level up at Lv 30+ at the Erasure Crater before `TOO_ERAZOR_HOME` (Blankleveret → Forgothare on its next level-up).
*(After `TOO_ERAZOR_HOME`, the Crater can no longer make Blankleverets. Erazor tidies the edges every morning.)*

### TOO-E07: "Strings Attached"
**Type:** Evolution (split choice)
**Where:** Pastel Hollow, Old Whittlewick's workshop → Dawdle Fair   **Trigger:** talk to Whittlewick with a Fibbeko in the party   **Needs:** `TOO_COLOR_SEEN`
**Reward:** honest path: **Pine Heart Charm** (held item: +1 Bond heart each 1,000 steps) and sets `TOO_HONEST`; fair path: 10 Fair Tickets

> *(Clocks tick everywhere. A badger with sawdust in his beard carves a tiny wooden fish.)*
> **OLD WHITTLEWICK:** Ah! A Fibbeko! Look at that tail, all leafy and long. It's been fibbing, hasn't it?
> **OLD WHITTLEWICK:** Every little fib makes the tail grow a leaf. Harmless. But it adds up.
> **OLD WHITTLEWICK:** Tell me, young one. Did you clean your Echo's feet before you came in?
> **{PLAYER} chooses:**
> - "Yes!" (it's a fib) → *(The Fibbeko's tail sprouts another leaf. POIK.)* **OLD WHITTLEWICK:** Hmm. That tail says otherwise.
> - "No, sorry. We'll wipe them now." → **OLD WHITTLEWICK:** Ha! Honest. Good. The floor forgives you.
> **OLD WHITTLEWICK:** Here's the old rule, young one. A carving becomes real when two things happen.
> **OLD WHITTLEWICK:** It is loved all the way. And it never runs away from trouble. Not once. Not even a little.
> **OLD WHITTLEWICK:** Every time you flee a battle with it, it learns that running is easy. Your Blooper Book counts them.
> *(Outside, music. A grinning fox in a striped jacket leans on the fence.)*
> **BARKER BIX:** Psst! Hey, kid! Why sit in a dusty workshop? Come to Dawdle Fair! No rules! No school! No trouble!
> **BARKER BIX:** And if a battle gets hard? Just RUN! Nobody minds! Every ride's free for runners!
> **{PLAYER} chooses:**
> - "We're staying with Whittlewick." → **BARKER BIX:** Suit yourself, kid. The fair's always open. ALWAYS. *(He winks. It's not a nice wink.)*
>   → **OLD WHITTLEWICK:** Good choice. Here. A **Pine Heart Charm**. Let it hold it. Love grows a little every step. Sets `TOO_HONEST`.
> - "Ooh. Rides!" → *(Dawdle Fair: loud, sugary, flashing. Every battle at the fair can be fled with no penalty.)*
>   → **BARKER BIX:** Here's ten free tickets! Run from anything! Stay forever! *(Each fled battle still counts toward the Blooper Book.)*
>   → *(After 20 flees, the Fibbeko gets fuzzy grey ears. It looks sheepish. At Lv 30 it becomes a Brayko.)*
> *(The player can still change paths later: flee no more battles and reach max Bond, or flee 20 and reach Lv 30. Whichever comes first.)*
> *(If the Fibbeko becomes a Heartgecko:)*
> **OLD WHITTLEWICK:** Oh. Oh, look at you. Real scales. Real heart. The strings are just floating away. *(sniff)* Sawdust in my eye.
> *(If it becomes a Brayko:)*
> **OLD WHITTLEWICK:** ...Ah. The fair got it. Don't be sad, young one. It's still yours. Love it anyway. That's the rule too.

**Result:** **Fibbeko → Heartgecko:** max Bond with 0 flees since it was caught (`TOO_FLEES` = 0 for that Echo). **Fibbeko → Brayko:** Lv 30+ after 20 flees with it in the party (Brayko → Muleko on its next level-up).

### TOO-E08: "The Grumble on the Mountain"
**Type:** Evolution (split choice)
**Where:** Jinglemoor → Grumble Crag   **Trigger:** first snowfall in Jinglemoor with a Grumbquill in the party, or talk to Mayor Mittens   **Needs:** `TOO_SEAL_2`
**Reward:** kind path: Bond +2 hearts for the Grumbquill, the village feast (heals the party fully, every snowfall), sets `TOO_JINGLE_SAVED`; sour path: Bond -2 hearts, a Sack of Loot (sells for 5,000 coins)

> *(Snowfall. The village glows. Felt lanterns. Felt presents piled under a felt tree. Everyone sings out of tune.)*
> **MAYOR MITTENS:** It's the night before! Again! Every night! Isn't it wonderful? Everyone's here!
> **MAYOR MITTENS:** Well. Everyone except the fellow on Grumble Crag. He hates the noise. And the singing. And the presents.
> *(If the player has a Grumbquill: it bristles. It sneaks off toward the presents with a lumpy sack.)*
> *(If not: a wild Grumbquill does it instead, and the player follows it.)*
> *(Morning. Every present is gone. Every stocking. Even the felt roast. The village wakes up to an empty green.)*
> *(The Grumbquill stands on Grumble Crag with a sled piled high, grinning a sly too-wide grin. It waits for the crying.)*
> *(Down in the village, no one cries. They hold hands in a circle around the bare tree. They sing anyway.)*
> **MAYOR MITTENS (far below):** ♪ Oh, the presents were nice, but the presents aren't it... ♪
> **TINSEL TILLY (far below):** ♪ ...we've still got each other, and that's quite a bit! ♪
> *(The Grumbquill's grin falters. Its quills droop. It looks at the sack. Then at the village. Then at {PLAYER}.)*
> **{PLAYER} chooses (this is the turning point):**
> - "They're singing. Even without the presents." → *(The Grumbquill listens. Something in its chest glows, warm and gold.)*
>   → *(Choose next:)* "Let's take it all back." → *(The player and the Grumbquill sled down the mountain. The village cheers. It gets the first slice of the feast.)* `ALIGN +10`
> - "Keep the loot. They don't need it." → *(The Grumbquill's grin comes back. Its quills sharpen like icicles. It hugs the sack.)* `ALIGN -10`
> *(Kind path, back in the village:)*
> **MAYOR MITTENS:** You brought it all back! And you brought HIM! Sit, sit! The head of the table! Felt roast for everyone!
> **TINSEL TILLY:** Hmph. He can stay. If he helps carry the dishes. ...And he can sit next to me.
> *(Sour path:)*
> **MAYOR MITTENS:** Oh well. We'll knit new presents. We always do. Come back anytime, both of you. Door's always open.
> **Result:** **Grumbquill → Heartquill:** level up during snowfall at max Bond (Heartquill → Giftpine on its next level-up). **Grumbquill → Snatchquill:** Lv 38+ during snowfall with low Bond.
> *Jinglemoor snows most days; the Noticeboard shows its forecast. Players can pick either path later by raising or lowering Bond.*

### TOO-E09: "The Bill on the Steps"
**Type:** Evolution (split choice)
**Where:** Gigglesburg Town Hall   **Trigger:** talk to Clerk Quillby with a Quorumgolin in the party   **Needs:** `TOO_LAUGHTRACK`
**Reward:** 1,500 coins; the bill becomes a real Gigglesburg rule (see below)

> **CLERK QUILLBY:** Oh! A Quorumgolin! A little idea, all rolled up, climbing the big steps. *(stamp)* How exciting.
> **CLERK QUILLBY:** Every rule in Gigglesburg starts as one of these. It sits on the bottom step and hopes.
> **CLERK QUILLBY:** Yours wants to become a rule. It needs three signatures, and someone to stand up for it.
> **CLERK QUILLBY:** What's your bill about?
> **{PLAYER} chooses:**
> - "Free Pie Fridays." → **CLERK QUILLBY:** Bold. Popular. Messy. *(stamp)*
> - "Bounce Lanes on every sidewalk." → **CLERK QUILLBY:** Practical! And bouncy! *(stamp)*
> - "Every Echo gets a nap after lunch." → **CLERK QUILLBY:** The Napybaras will march on Town Hall for this. In a good way. *(stamp)*
> *(Collect 3 signatures in Gigglesburg: Nurse Belle, Gagsmith Gertie, and Old Man Crank, who complains first.)*
> **OLD MAN CRANK:** In my day, we didn't HAVE bills. We had a fella who yelled. ...Fine. Gimme the pen.
> *(Back on the steps. The Mayor sits at the top, in his sash.)*
> **MAYOR GIGGLESWORTH:** Well, well! A bill! I'll hear it! Har-har-hoo! Who speaks for this little scroll?
> **{PLAYER} chooses:**
> - "I do! It's a great idea, and so is my Echo." → *(The Quorumgolin unrolls a little, proud.)* *(+1 Bond heart)*
> - "Uh, my Echo does. I'm just holding it." → *(The Quorumgolin sags. It climbs one step alone.)* *(-1 Bond heart)*
> **MAYOR GIGGLESWORTH:** Hmm! HMMM! It's a good one. If this little fella levels up right here, with an Echoweaver who really believes in it...
> **MAYOR GIGGLESWORTH:** ...I'll sign it into a real rule! If not... *(he holds up a big red VETO stamp)* ...well. Ka-CHUNK.
> **CLERK QUILLBY:** It's all about Bond. Love it all the way to the top, and it's a law. Leave it on the steps, and it's vetoed.

**Result:** **Quorumgolin → Lawgolin:** level up at Gigglesburg Town Hall at max Bond. **Quorumgolin → Vetogolin:** level up at Gigglesburg Town Hall with low Bond.
If it becomes a Lawgolin, the chosen rule happens: Free Pie Fridays (free Hot Lasagna... er, pie, at the Inn on Fridays), Bounce Lanes (+walk speed in Gigglesburg) or Nap Time (party heals 10% at noon in Gigglesburg).

### TOO-E10: "Grow Up or Stay Little"
**Type:** Evolution (split choice)
**Where:** Rerun Row, Playpen Park → Lightbox Studios Gift Shop   **Trigger:** talk to the Playpen Gang with a Toddlotter in the party   **Needs:** `TOO_SEAL_1`
**Reward:** a Lorebook note; Merch Marla will sell the **School Yearbook** (3,000) after this

> *(Playpen Park: a giant playpen in a sunny backyard. Four toddler Echoes sit inside it, planning an "adventure" to the sandbox.)*
> **PLAYPEN GANG LEADER (a Toddlotter named Chip):** *(babble-babble, determined scowl, waves toy screwdriver)*
> *(A subtitle bar appears, like a TV show:)* **CHIP (subtitled):** "Team. Listen up. We go to the sandbox. Today."
> *(The player's Toddlotter crawls in and joins the planning at once.)*
> **GAME-NIGHT GWEN (passing):** Aww! The Playpen Gang! They've been "adventuring" to that sandbox for twenty years. They never grow up.
> **GAME-NIGHT GWEN:** Well. Some of the old gang did. There's a whole yearbook of 'em at the Studios gift shop. All grown up! It's SO weird.
> *(The adventure: help the gang cross the backyard. A sprinkler (Falling Anvil the valve), a dog (Banana Peel), a fence (Painted Tunnel).)*
> **BATTLE:** Neighborhood Kid Kenny (Bravotter Lv 16, Quokkit Lv 16, Hutchling Lv 16)
> *(At the sandbox, the gang plants a tiny flag. Victory!)*
> **CHIP (subtitled):** "We did it. We are brave. We will be brave forever."
> *(The player's Toddlotter looks at Chip. Then at the far-off Studios, shining. It holds its screwdriver tighter.)*
> **{PLAYER} chooses:**
> - "You can be brave forever, little buddy." → *(It cheers and pumps its screwdriver.)* **GWEN:** Stay little, stay brave! Max Bond at 34, and it leads the whole gang!
> - "Want to see what you'll be like when you're bigger?" → *(It nods, eyes huge.)* **GWEN:** Get that yearbook, then. Hold it at 34, and it'll flip to its own page. Grow right up!
> *(Either way:)* **GWEN:** No wrong answer, kiddo. Little or big, it's still the bravest baby in the Row.

**Result:** **Toddlotter → Adventotter:** Lv 34+ at max Bond. **Toddlotter → Teenotter:** Lv 34+ holding a School Yearbook (Merch Marla, Lightbox Gift Shop, needs `TOO_SEAL_3`). If both are true, the Yearbook wins (it was holding it).

### TOO-E11: "Tea on the Ledge"
**Type:** Evolution (split choice)
**Where:** Dustdevil Canyon, Old Kettlebrew's tea stall below Ember Mesa   **Trigger:** talk to Kettlebrew with a Scarmander-line Echo in the party   **Needs:** `TOO_SEAL_1`
**Reward:** **Calming Tea** x5 (cures Burn and Confusion), a Lorebook note; `ALIGN` choices

> *(A tiny tea stall at the foot of a red mesa. An old salamander-ish man pours tea from a chipped pot.)*
> **OLD KETTLEBREW:** Ah. A little fire-lizard with a scar. Sulking. They all sulk, at first.
> **OLD KETTLEBREW:** Sit. Both of you. The tea is jasmine. The problems can wait.
> *(The Scarmander glares at the tea. Then at the player. Then at the tea.)*
> **OLD KETTLEBREW:** The Exilanders on the mesa were all sent away from somewhere. For a mistake. Or a rumor. Or a temper.
> **OLD KETTLEBREW:** They spend their lives trying to win back what they lost. Some burn hotter and hotter. Blue fire. A crown. A throne.
> **OLD KETTLEBREW:** Some sit down, have a cup of tea with someone older, and learn they never needed the throne.
> *(Later, with an Exilander in the party, an Exilander ambushes the stall from the mesa. It's the player's Echo's "rival.")*
> **BATTLE:** Wild Exilander Lv 30 ("rival": it knocks over the teapot first)
> **OLD KETTLEBREW:** *(He picks up the pot. Pours what's left. Offers a cup to the defeated rival.)* Tea?
> **{PLAYER} chooses (the turning point):**
> - "Let's share the tea with it." → *(Your Exilander sits beside its rival. Steam curls. Nobody speaks. It's nice.)* `ALIGN +10`
> - "Let's show it who's boss." → *(Your Exilander flares blue. The rival flees. Kettlebrew sighs into his cup.)* `ALIGN -10`
> **OLD KETTLEBREW:** Here is what I know, young one. Two roads, at Level 40.
> **OLD KETTLEBREW:** If your heart leans to the villain's side, the fire turns blue and it reaches for a crown.
> **OLD KETTLEBREW:** If your heart leans to the hero's side, AND someone older and warmer walks with it... a Blaze-type, older than it...
> **OLD KETTLEBREW:** ...then it listens. The scar stays. But it stops hiding it.
> **{PLAYER} chooses:**
> - "Who's older and warmer?" → **OLD KETTLEBREW:** Any Blaze-type higher than your Exilander. Even a lasagna-warm capybara, I'm told.
> - "Why do you know so much?" → **OLD KETTLEBREW:** I made every mistake there is, young one. Then I made tea.
> **OLD KETTLEBREW:** Take some Calming Tea. For the hard days. Fire burns less when it's had a drink.

**Result:** **Exilander → Honormander:** Lv 40+ with `ALIGN` ≥ +30 and an older (higher-level) Blaze-type in the party (Honormander → Dawnmander on its next level-up). **Exilander → Tyrantander:** Lv 40+ with `ALIGN` ≤ -30.
*Blaze-types in Toonvale: Lasagnabara (Napybara line, TOO-S12), and the Scarmander line itself. Any realm's Blaze-type works.*

### TOO-E12: "Three Little Kits"
**Type:** Evolution (split choice)
**Where:** Cliffhanger Gulch, the Moonshot Lair → Rerun Row, the Button Nest Home   **Trigger:** enter the Moonshot Lair with a Heistvark in the party   **Needs:** `TOO_SEAL_1` (Lair) and `TOO_ROW_PASS` (Button Nest)
**Reward:** three gift Stage I Echoes (Bobkit, Satchkit, Browkit, Lv 5 each) on the kind path; a Moon Blueprint (key item, sells for 4,000) on the heist path

> *(The Moonshot Lair: a villain set inside the cliff. A moon-shaped blimp. A giant blueprint labeled STEAL THE MOON (STEP 1: ???).)*
> *(Tiny goggled grub henchmen scurry around. They cheer when they see the Heistvark.)*
> **GRUB HENCHMEN:** *(squeaky cheering)* Boss! Boss! Boss!
> *(A memo is pinned to the blueprint: "NEED: three small creatures to sneak through the moon's tiny back door. — Management.")*
> *(Rerun Row, the Button Nest Home. A round lady with a hundred buttons on her apron mops the floor for the third time.)*
> **NANNY BUTTON:** Oh, hello! You're not here about the kits, are you? Three little orphans. A bobcat, a skunk and a beaver.
> **NANNY BUTTON:** They need a home. Someone to tuck them in. Read the story. Do the voices. You know.
> *(Three tiny kits peek out from behind a couch: a Bobkit, a Satchkit and a Browkit. The Browkit raises one eyebrow.)*
> **{PLAYER} chooses:**
> - "We'll take them!" → **NANNY BUTTON:** Oh, wonderful! Mind the bedtime. Eight o'clock sharp. They WILL argue.
> - "Actually, my Heistvark needs them. For a job." → **NANNY BUTTON:** A JOB? They're kits! *(The Heistvark shuffles its feet.)*
> *(Kind path: the kits join the party. Back in the Lair, at night, the kits refuse to sleep.)*
> **BOBKIT:** *(mew!)* **SATCHKIT:** *(pulls a pillow out of its bag)* **BROWKIT:** *(raises eyebrow, points at a book)*
> *(The Heistvark looks at the blueprint. Then at the storybook. Its long snout twitches.)*
> **{PLAYER} chooses (the turning point):**
> - Hand the Heistvark the storybook. → *(It sits. It reads. It does all the voices. Badly. The kits giggle. Then sleep.)* `ALIGN +10`
> - Hand the Heistvark the blueprint. → *(It points at the moon. The kits are scared. Nanny Button comes to fetch them.)* `ALIGN -10`
> *(Kind path:)* *(The Heistvark tucks the blanket in. It looks at the blueprint. Then it folds the blueprint into a paper moon and hangs it over the bed.)*
> **NANNY BUTTON (later):** Well! Look at them. Asleep on the first try. You're a natural, you old grump.
> *(Heist path:)* **GRUB HENCHMEN:** *(squeaky cheering)* The moon! The moon! The moon!

**Result:** **Heistvark → Papavark:** level up at max Bond with three Stage I Echoes in the party (the gift kits count; so do any other Stage I Echoes). **Heistvark → Moonvark:** Lv 42+ with `ALIGN` ≤ -30.

### TOO-E13: "Scares into Laughs"
**Type:** Evolution (split choice)
**Where:** Rerun Row, the Closet Works → Gigglesburg, the Laugh Track gramophone   **Trigger:** talk to Floor Boss Bellows   **Needs:** `TOO_ROW_PASS`; the Laugh Canister can only be filled after `TOO_LAUGHTRACK`
**Reward:** **Laugh Canister** (filled) or a Scream Canister (sells for 3,000)

> *(The Closet Works: a huge warehouse of doors on a conveyor belt. Shaggy amber yaks with lilac stripes jump out of them. ROAR!)*
> *(Every roar is caught in a glass canister. The canisters light the lamp posts of Rerun Row.)*
> **FLOOR BOSS BELLOWS:** Roar quota's down forty percent! Kids aren't screaming anymore! They see a Screamyak and they... GIGGLE.
> **FLOOR BOSS BELLOWS:** And here's the weird part. Look at this. *(He holds up a canister of giggles. It glows ten times brighter than the screams.)*
> **FLOOR BOSS BELLOWS:** One giggle! Brighter than a hundred roars! I don't understand it. I'm a yak. I'm not a scientist.
> *(A Screamyak bursts out of a bedroom door on the belt, roaring. On the other side, a small kid in pajamas laughs at it.)*
> *(The Screamyak stops roaring. It's confused. It looks at the kid. The kid makes a funny face. The yak... makes one back.)*
> **FLOOR BOSS BELLOWS:** See?! That! What do I do with THAT?
> **{PLAYER} chooses (the turning point):**
> - "Collect the laughs instead." → **FLOOR BOSS BELLOWS:** Laughs... instead of screams? That's... that's crazy. That's CRAZY ENOUGH TO WORK!
> - "Scaring is the job. Keep scaring." → **FLOOR BOSS BELLOWS:** Right. Right! Roar quota! Back to work! *(He looks a little sad.)*
> *(Laugh path:)*
> **FLOOR BOSS BELLOWS:** Here. An empty canister. Take it to Gigglesburg. That big gramophone horn? Pure laughter, every hour.
> **FLOOR BOSS BELLOWS:** Hold the canister up to the horn when it plays. Fill it to the brim. Then let your Screamyak open it.
> *(In Gigglesburg, after `TOO_LAUGHTRACK`. The gramophone plays its hourly HA HA HA HA! The canister fills, glowing gold.)*
> **MAYOR GIGGLESWORTH:** Takin' some laughs to go, pal? Har-har-HOO! Take two! We make more every hour!
> *(Gets the **Laugh Canister**.)*
> **FLOOR BOSS BELLOWS (back at the Works):** Use it on a Screamyak, and it'll do a pratfall in the doorway. Then the kids'll never stop laughing.
> *(Scare path:)*
> **FLOOR BOSS BELLOWS:** Here's a Scream Canister. Full. Heavy. Cold. Sell it, if you want. A Screamyak just gets scarier at night, anyway. Level 42.
> *(Either path: the player can come back and choose again. Bellows keeps empty canisters on a shelf for 500 coins.)*
> **BATTLE (either path):** Floor Boss Bellows (Scaryak Lv 17, Screamyak Lv 21, Scaryak Lv 18)

**Result:** **Screamyak → Gigglyak:** use a Laugh Canister (Gigglyak → Chortlyak on its next level-up). **Screamyak → Nightmarak:** Lv 42+ at night.
After the laugh path, the Closet Works switches to laughs, and Rerun Row's lamps glow brighter at night.

### TOO-E14: "Nobody Gets Left Behind"
**Type:** Evolution (split choice)
**Where:** Sunpatch Isle, the Crash Crater → Beachcomber Bo's hut   **Trigger:** first visit to the Crash Crater   **Needs:** `TOO_SEAL_2`
**Reward:** a **Beach Photo** (key item; shows your party), 2,000 coins

> *(The Diving Bell pops up through the waves. Sunpatch Isle: palm trees, warm sand, a scorched crater in the middle.)*
> *(In the crater, a small scarlet bat pup with four stubby arms is chewing on a numbered lab ear-tag. It grins a wild toothy grin.)*
> **BEACHCOMBER BO:** That's the little fella. Fell outta the sky last month. Somebody's lab experiment, by the tag.
> **BEACHCOMBER BO:** Wrecked my hut twice. Ate my sandals. Tried to surf on my turtle shell. While I was in it.
> **BEACHCOMBER BO:** Everybody here wants it gone. Me? I think it just doesn't know what a family is yet.
> **BATTLE:** Wild Experibat Lv 18 (it steals your Banana Peel and throws it back at you; uses four arms)
> *(If the player Inscribes it, or already has one: the scene continues with theirs. If not, Bo adopts it, and the scene continues with his.)*
> *(Back at Bo's hut. The Experibat is wrecking the hut again. A lamp. A toaster. Bo's whole bookshelf.)*
> **BEACHCOMBER BO:** Okay, little guy. Okay. Hey. Hey. Look at me.
> **{PLAYER} chooses (the turning point):**
> - "Let's take a photo. All of us. Together." → *(Bo sets up an old camera. The whole party squeezes in. The Experibat doesn't understand. Then {STARTER} puts an arm around it.)*
>   → *(FLASH. The photo shows everyone. The Experibat is in the middle, blinking. It stares at the photo for a long, long time.)*
>   → *(It hugs the photo with all four arms. Then it hugs Bo. Then it hugs the toaster it broke.)* `ALIGN +10`
> - "It's too wild. Let's leave it in the crater." → *(The Experibat watches you walk away. It throws a coconut at your back. Bonk.)* `ALIGN -10`
> **BEACHCOMBER BO:** Here's what I know, friend. A family's a bunch of folks who don't leave each other behind.
> **BEACHCOMBER BO:** Doesn't matter if somebody fell outta the sky. Doesn't matter if they wreck the toaster. You stick.
> **BEACHCOMBER BO:** Keep that photo. And keep a full team around that little Rampabat. Six of you. All of you, every day.
> **BEACHCOMBER BO:** It'll figure out the rest when it loves you all the way.

**Result:** gets the Beach Photo (cosmetic key item; it updates with your current party). **Rampabat → Kinbat:** reach max Bond while the party has six Echoes (Kinbat → Familibat on its next level-up). **Rampabat → Wreckbat:** Lv 36+ with low Bond.

### TOO-E15: "The Last Wish"
**Type:** Evolution (split choice)
**Where:** Sunpatch Isle, Copperkettle Cove → Lightbox Studios, Sound Stage One   **Trigger:** rub a teakettle in Copperkettle Cove with a Wishvixen in the party   **Needs:** `TOO_SEAL_3` (Studios); Director Reel's offer needs `TOO_SHARD`
**Reward:** **Freedom Wish** (one per save file, from Director Reel), a Lorebook note

> *(Copperkettle Cove: a sea cave full of old copper teakettles, dented and shiny. The tide sloshes through them. Clink. Clonk.)*
> *(The player's Wishvixen swirls out of its own teakettle and does a dozen impressions: Gertie, the Mayor, a seagull, the player.)*
> *(Then it stops. It looks at its golden cuffs. It goes quiet.)*
> **BEACHCOMBER BO (at the cave mouth):** Those smoke foxes, friend. Lots of power. Tiny teakettle. Grants every wish but its own.
> **BEACHCOMBER BO:** Ever ask it what IT wants?
> **{PLAYER} chooses:**
> - "What do you want?" → *(The Wishvixen points at the horizon. At the ocean. At the whole wide world. Then at its cuffs.)*
> - "Grant me a wish!" → *(It grants a small one, with a grin: a sandwich. Then it looks at its cuffs again.)*
> **BEACHCOMBER BO:** Only one thing breaks cuffs like those. A wish spent on the fox itself. The very last one.
> **BEACHCOMBER BO:** Heard the Studio director keeps one. A real Freedom Wish. He gives it out as a prize. Once.
> *(Lightbox Studios, after `TOO_SHARD`. Director Reel holds up a glass bottle with a single swirling star inside.)*
> **DIRECTOR REEL:** CUT! ...Sorry. You want the Freedom Wish? The one from our very first wish-fox picture?
> **DIRECTOR REEL:** I'll give it to you. On one condition. Shoot me an ending. The best ending a wish-fox picture ever had.
> **DIRECTOR REEL:** Scene one: the wish-fox does impressions. Scene two: the Echoweaver battles. Scene three: the big choice. Action!
> *(Scene one: the Wishvixen does impressions for the crew. They roar with laughter.)*
> **BATTLE:** Director Reel, wish-fox screen test (Wishvixen Lv 42, Grantfin Lv 42, Divaseal Lv 42)
> **DIRECTOR REEL (if you win):** Beautiful! Now. Scene three. Here's the bottle. One wish. Spend it how you like.
> **{PLAYER} chooses (the turning point):**
> - "I wish my Wishvixen were free." → *(The bottle cracks. Starlight pours over the fox. Its golden cuffs snap off and fly away.)*
>   → *(It looks at its new solid paws. It pulls a tiny backpack out of the teakettle. It grins.)* **DIRECTOR REEL:** ...And CUT. That's the ending. Print it. I'm crying. Nobody look at me.
>   → *(If `TOO_SHARD`: the player can use the Freedom Wish later instead; the item is kept until used.)*
> - "Keep the wish. Maybe later." → **DIRECTOR REEL:** A cliffhanger! Bold! Keep the bottle. Every good picture needs a sequel.
> **DIRECTOR REEL:** One more thing, Echoweaver. If it never wants freedom, it'll grow huge instead. After it grants three wishes. Level 45.
> **DIRECTOR REEL:** Fireworks. The whole sky. And the teakettle right there underneath, tiny as ever. That's a different ending. Also good.

**Result:** gets the Freedom Wish. **Wishvixen → Freevix:** use a Freedom Wish. **Wishvixen → Cosmovix:** Lv 45+ after using Grant Wish 3 times (Grant Wish: Auntie Wishwell, TOO-S19; the Blooper Book counts uses).

### TOO-E16: "The Kindly Scholar"
**Type:** Evolution (split choice)
**Where:** Jinglemoor, Glimmering Hall → Inkwell Spire   **Trigger:** talk to Professor Hollyberry with a Blizzarch in the party   **Needs:** TOO-S20 done; the erasing needs `TOO_ERAZOR_HOME`
**Reward:** **Reading Spectacles** (held item: +10% Focus) on the Scholar path; a Lorebook note either way

> **PROFESSOR HOLLYBERRY:** Oh, my. A Blizzarch. The crown's gems are blazing. I remember that feeling. Cold. And loud.
> **PROFESSOR HOLLYBERRY:** If it grows again in a blizzard on the Peak, at Level 50... it'll take a throne. An ice-castle throne.
> **PROFESSOR HOLLYBERRY:** It'll forget everything it was. Like I did. I don't want that for it. But it's not my choice. It's yours.
> **{PLAYER} chooses:**
> - "How did you get free?" → **PROFESSOR HOLLYBERRY:** I sneezed. Honestly. The crown fell off. Luck. Not much of a method.
> - "Is there another way?" → **PROFESSOR HOLLYBERRY:** One. Only something that erases spells could rub it out for good.
> *(If `TOO_ERAZOR_HOME` is not set:)* **PROFESSOR HOLLYBERRY:** And the Eraser is gone. So... we wait. And love it. And wait.
> *(If `TOO_ERAZOR_HOME` is set:)*
> **PROFESSOR HOLLYBERRY:** The Eraser is HOME? Then go! The Inkwell Spire! Take it up there, loved all the way!
> *(Inkwell Spire. Erazor rests by the crater. The Blizzarch lands nervously. Its crown gems flicker.)*
> *(Erazor looks at the crown. It raises its eraser end. Very gently, it rubs. The spell crumbles away like eraser crumbs.)*
> *(If the Blizzarch is at max Bond and levels up here, it becomes a Scholowl: spectacles, a tweed scarf, an old book.)*
> *(It sets the crown down beside it. Harmless now. Just a pretty thing.)*
> **PROFESSOR HOLLYBERRY (arriving, out of breath, scarf trailing):** Oh... oh, look at it. It's reading. It's READING.
> **PROFESSOR HOLLYBERRY:** Here. My old spectacles. I don't need them. I've got new ones. *(He is wearing two pairs.)*

**Result:** **Blizzarch → Scholowl:** level up at Inkwell Spire at max Bond after `TOO_ERAZOR_HOME`. **Blizzarch → Hoarmonarch:** Lv 50+ during a blizzard (Frostfeather Peak has blizzards; Hollyberry and the Noticeboard tell when).
*(Hoarhoot → Crownhoot needs the Gem Crown, TOO-S20.)*

### TOO-E17: "Huff, Puff and Pastry" (move tutor)
**Type:** Evolution (move tutor)
**Where:** Pastel Hollow, the Three Little Cottages   **Trigger:** talk to Mabel Mortar   **Needs:** `TOO_COLOR_SEEN`
**Reward:** teaches **Huff and Puff** (a Puffyena that knows it evolves into Blowhouser); free once, then 3 Bricks per lesson (found in Pastel Hollow, or 100 coins each from Mabel)

> *(Three cottages in a row: straw, sticks and brick. The first two have been rebuilt so often they have little "REBUILT" plaques.)*
> **MABEL MORTAR:** Bricks! You can't beat bricks. Ask my brothers. Actually don't. They're touchy.
> *(A scrappy hyena pup in a ragged top hat puffs its cheeks at the straw cottage. Nothing happens. It turns purple.)*
> **MABEL MORTAR:** Every Huffcub in this meadow thinks it's a big bad wind. Most can barely blow out a candle.
> **MABEL MORTAR:** Real huffing's in the belly. In through the nose, hold it, think of something you're upset about...
> **MABEL MORTAR:** ...and let it OUT. Not at a house, mind you. At a battle. Houses have feelings.
> **{PLAYER} chooses:**
> - "Teach my Echo!" → *(Pick an Echo. It huffs. The straw cottage's roof lifts off, spins, and drops back on. A little crooked.)* **MABEL MORTAR:** Not bad!
> - "Can you blow down the brick house?" → **MABEL MORTAR:** Nobody can. That's the POINT of bricks. *(A Blowhouser could. Don't tell her.)*
> **MABEL MORTAR:** A Puffyena that knows Huff and Puff grows bellows for lungs. Then even MY wall wobbles. A little. Once.
> **BATTLE (optional):** Mabel Mortar (Cavedillo Lv 15, Huffcub Lv 15, Lumpnewt Lv 16) → "*(dusts off hard hat)* Solid. Like a brick."

**Result:** Mabel Mortar tutors Huff and Puff. Backup tutor: the Bindery in Prologue Village (PRO-E01) after `TOO_SEAL_2`.

### TOO-E18: "The Picnic Basket Bandit" (move tutor)
**Type:** Evolution (move tutor + counter)
**Where:** Rerun Row, Basketwood Park   **Trigger:** talk to Ranger Rosalind   **Needs:** `TOO_SEAL_1`
**Reward:** teaches **Snatch** (steals the foe's held item); the Blooper Book starts showing "Snatches" for the Snackbadge line; at 15, Rosalind gives 3,000 coins

> *(Basketwood Park: tall pines, checkered blankets, and a lot of empty picnic baskets.)*
> **RANGER ROSALIND:** *(FWEET!)* Welcome! *(FWEET!)* Keep baskets closed! *(FWEET!)* Sorry, it's a habit.
> **RANGER ROSALIND:** We've got a badger problem. A clever badger problem. They tiptoe up and take baskets. Whole baskets.
> **RANGER ROSALIND:** I've tried everything. Locks. Signs. Fake baskets full of rocks. They took the rocks.
> *(A honey-brown badger in a red-checked kerchief tiptoes past with three baskets. It tips its straw hat at the ranger.)*
> **RANGER ROSALIND:** That's the ringleader. A Basketbadger. Echoweaver, would you help me catch it in the act?
> *(Stake-out: the player hides behind a tree. Choose a bait basket:)*
> - The fancy basket (cake). → *(The Basketbadger takes it in two seconds. Too easy for it. It looks bored.)*
> - The plain basket (sandwiches). → *(It sniffs. It shrugs. It takes it anyway.)*
> - An empty basket with a note: "Gone fishing." → *(It reads the note. It laughs. It sits down next to the tree. It's caught.)*
> **BATTLE:** Wild Basketbadger Lv 19 (it uses Snatch on your held item; win to get it back)
> **RANGER ROSALIND:** Gotcha! *(FWEET!)* ...Okay, you know what? It's too clever to stop. Let's teach yours to do it right.
> **RANGER ROSALIND:** The move's called Snatch. Takes the other Echo's held item. Only in battles! Not from picnics!
> **RANGER ROSALIND:** A Basketbadger that snatches fifteen items flies off with a whole basket-plane. Don't ask. I've seen it.
> **RANGER ROSALIND:** Bring me back the count when it's done. I'll give you a reward. And a stern talking-to. Mostly the reward.

**Result:** Ranger Rosalind tutors Snatch (free once, then 500 coins). **Basketbadger → Parkpilfer:** steal 15 held items with Snatch (Blooper Book counts). **Snackbadge → Basketbadger:** Lv 18.

### TOO-E19: "The Shape of Things" (Morphlet forms)
**Type:** Evolution (multi-form guide)
**Where:** Rerun Row, the Morphwell house   **Trigger:** talk to Mama Morphwell   **Needs:** `TOO_ROW_PASS`
**Reward:** a gift **Morphlet** (Lv 14, nickname "Squidge"), the Morphwell Map (key item: marks all eight form spots)

> *(A round, cozy house. The couch is a Morphlet. The lamp is a Morphlet. The doormat sneezes. It's a Morphlet.)*
> **MAMA MORPHWELL:** Oh, hello, dear! Come in! Sit! *(She becomes a chair.)* Not on me. Ah. Well. Fine.
> **MAMA MORPHWELL:** My little ones can turn into anything. Any shape they like. But each one finds its OWN shape, in the end.
> **MAMA MORPHWELL:** A painter, a tinkerer, a singer, a swimmer, a reader, a spooky one, a shiny one, a flowery one.
> **MAMA MORPHWELL:** This one hasn't found its shape yet. Squidge. It's been a staircase for a week. It's very confused.
> *(A small cream-colored pear-shaped blob, stretched into three steps, waves one step at you.)*
> **MAMA MORPHWELL:** Would you take it out into the world? Let it try things? It'll know its shape when it sees it.
> **{PLAYER} chooses:**
> - "Of course!" → **MAMA MORPHWELL:** Oh, thank you! Here's a map of the places my others found their shapes.
> - "What if it picks the wrong shape?" → **MAMA MORPHWELL:** There's no wrong shape, dear. Just the one it loves. Here's a map.
> *(The Morphwell Map marks all eight spots:)*
> - **Paintblob:** use the Coral Paintbrush on it ("It painted the whole kitchen once. Charcoal grey. It was proud.")
> - **Gearblob:** level up at the WACKO Factory ("Its brother lives with Professor Wackoff now. He only blew up twice.")
> - **Tuneblob:** level up at the Bijou Cinema while it knows a sound move. Torch Song from Ivory Ike works, or the Ka-Boom TM.
> - **Tideblob:** level up in Bubbleton ("It became a little submarine. The fish love it.")
> - **Readblob:** level up holding a Storybook (Bijou lobby, TOO-S14)
> - **Shadeblob:** level up at Spookington Manor at night ("It's a haunted armchair now. Very comfy. Very spooky.")
> - **Shineblob:** level up at Lightbox Studios ("All shiny! Like a movie! It won't stop posing.")
> - **Bloomblob:** level up on Whistle Lane at dawn ("Flowers on its head. Birds nap in them.")
> **MAMA MORPHWELL:** Whatever it becomes, dear, bring it back to visit. I'll be the welcome mat.

**Result:** gets the gift Morphlet and the Morphwell Map. Morphlet's eight forms are listed in the checklist (12.11).

### TOO-E20: "Saturday Morning Marathon" (Quokkit minigames)
**Type:** Evolution (minigame counter)
**Where:** Rerun Row, Game-Night Gwen's rec room   **Trigger:** talk to Game-Night Gwen with a Quokkit-line Echo in the party   **Needs:** `TOO_ROW_PASS`
**Reward:** a minigame punch card (key item; it fills in the Blooper Book's "Games Played" line), 10 Fine Ink at 10 games

> **GAME-NIGHT GWEN:** New rule! Whoever has the most fun wins! And everyone wins! New rule! That's two rules!
> **GAME-NIGHT GWEN:** Oh, a Keepyokka! Want to know a secret? Those quokkas grow by PLAYING. Ten games, and boom: a whole pretend kingdom!
> **GAME-NIGHT GWEN:** Cardboard castle, towel cape, everything! It's the best. Here's a punch card. Every game you play, I punch it.
> **GAME-NIGHT GWEN:** Any game counts. Any realm! But here are the Toonvale ones. Just in case you're bored. You won't be.
> *(The punch card lists Toonvale's minigames:)*
> - **Keepy-Up** (Gwen's rec room): keep the balloon off the floor.
> - **Floor Is Ink** (Gwen's rec room): hop the couch cushions across a carpet of ink.
> - **Pie Toss** (Flickerlot, Silent Sid's stage): hit the moving targets. Not Sid.
> - **Sing-Along** (the Velvet Crackle, after `TOO_CRACKLE_1`): press the buttons on the beat with Ivory Ike.
> - **Gag Gauntlet** (Gag Shop, TOO-S08): the five runners, against the clock.
> - **Bubble Shapes** (Coach Suds, Bubbleton, TOO-E01): blow squares, stars and little ducks.
> - **Ring Toss** (Dawdle Fair, Pastel Hollow): three rings, one bottle, and a very smug fox.
> - **Name That Sound** (Foley Fran's shed, Technicolor Crossing, after TOO-S06): *BONK*, *BOING* or *KABOOM*?
> **BATTLE (after 10 games, optional):** Game-Night Gwen (Quokkit Lv 18, Keepyokka Lv 20, Imaginokka Lv 24) → "*(throws confetti)* Game over! Everybody wins! New rule!"

**Result:** **Quokkit → Keepyokka:** Lv 16. **Keepyokka → Imaginokka:** play any 10 minigames with it in the party.

### TOO-E21: "Tip-Givers' Round-Up" (hints for the simpler methods)
**Type:** Evolution (NPC hints)
**Where:** all over Toonvale   **Trigger:** talk to each NPC with the right Echo in the party   **Needs:** none
**Reward:** a Lorebook note for each line

*Every condition below needs no item. These locals explain them, so no player has to guess.*

> **SILENT SID (Shysaur line):** *(title card)* "A STAR TAKES A BOW!" *(a second card)* "TWENTY WINS UP FRONT, AND A VAUDESAUR GETS ITS SPOTLIGHT!"
> **CONTINUITY CLARA:** Translation: win 20 battles while your Vaudesaur leads the party. I'm counting. In the Blooper Book.
> **WHISTLING MILKMAN (Gobblurt line, new line):** Mornin'! Mornin'! That big turkey of yours? Level a Boomgobble up here at dawn. Wakes the whole town!
> **LUMBERJILL JO (Antlerret line):** Little antlered fella on the mossy rocks? Level it to 18 right here on Whistle Lane. Then at 40, catch the sunrise.
> **SHEETSWORTH (Wispjel line, new line):** The little jelly-ghosts only want a friend, I'm afraid. Love one all the way and it grows. At Level 40, here in the Manor, it glows.
> **TINSEL TILLY (Glimmerkid line):** Fine, FINE. The little goat. If it's the lowest level on your whole team at 20, it gets its glow. Everyone's ahead of it, see?
> **TINSEL TILLY:** Then take your Fogbeacon to Mistwood Lane when it's foggy. Level it up in the fog. Its nose cuts right through. Sleigh leader!
> **INVENTOR OGDEN CRUMPET (Browkit line):** My Knitbeaver saved me from the Automatic Trousers at the last second. Under ten percent health! Laid the track just in time!
> **INVENTOR OGDEN CRUMPET:** Win a battle while yours is nearly out, and it'll start laying railway. Crumpet?
> **BEACHCOMBER BO (Swimwhim line):** That little seahorse? Forgets everything. But it never stops. Ten thousand steps with it up front, and it zooms.
> **OLD BOGSWORTH (Bogling line):** A Layerboar likes the mud. Likes the swamp gas. Level it while it's poisoned and it gets big. And then?
> **OLD BOGSWORTH:** Then love it, all the way. Even when it's grumpy. Especially then. It'll let you in. Like I did. Don't tell anyone.
> **FOREMAN GRAVELDA (Cavedillo line):** Little Cavedillo? Level 16 and it pedals. Level 34 here at evening, when the whistle blows: crane king!
> **ELDER PUFFCAP (Capshrew line):** A Sporeshrew alone is sad and small. Three in your party makes a village, all! ...Level up with three. I rhymed! Twice!
> **CLERK QUILLBY (Draftgolin line):** Level 18, a Draftgolin climbs. A bill on the steps. *(stamp)* Then see me. TOO-E09.
> **TOYMAKER TOBIAS (Zipperbot line):** Be kind to the little frog-suit robots. If one levels up at night when it's unhappy... red eyes. Duty mode.
> **WENDELL ODDPINE (Deltray line):** It has to be ASLEEP when it levels. Sleep status. Put it to sleep in battle and let it win the exp. I know. Creepy.
> **ASSISTANT SPROCKET (Sproutshell line):** Level 20 and it becomes a Springsnoop. Then the Fold-Out Shell. Then it flies. Then it lands. Badly.
> **MERCH MARLA (Cubeshell line):** Tiny Sprout first! Then max Bond and Level 45 for the greenhouse shell. It's so cute I could scream.
> **GAGSMITH GERTIE (Bobkit line, new line):** Sugar, the Bobkits that lose to little guys get smarter. Whiskers Wilhelmina knows. Ask her!
> **CAPTAIN BARNACLE (Swabling line, new line):** Arr! Want a Tidewhalloper? Level 55 at Pineapple Reef. The reef'll throw a hurricane for it!

**Result:** Lorebook notes for each line.

---

### 12.10 New route trainers

**Flickerlot**
> **STUNTMAN STAN (Flickerlot):** *(title card)* "I DO MY OWN STUNTS!" **BATTLE:** Shysaur Lv 5, Luckleveret Lv 6 → *(defeat; title card)* "I ALSO DO MY OWN LOSING!"
> **PIE-THROWER PEG:** Pie fight! Wait, wrong scene. Battle! **BATTLE:** Satchkit Lv 6, Blotpole Lv 6 → *(defeat)* "*(throws pie at herself)* Mmm. Cherry."

**Whistle Lane (new trainers)**
> **FARMHAND FLO:** *(over the fence)* Hush now, the turkeys are... no they ain't. **BATTLE:** Gobblurt Lv 7, Radigope Lv 7 → *(defeat)* "Loudest loss I ever had!"
> **MUSHROOM MAX (Toadstool Ring):** We sing! We battle! We sing about battles! **BATTLE:** Capshrew Lv 7, Capshrew Lv 7 (double) → *(defeat)* "♪ We lost, we lost, la la la ♪"

**Gigglesburg Pier**
> **DECKHAND DUNCAN:** Swab the deck! Swab the Echo! Swab... wait. **BATTLE:** Swabling Lv 8, Napybara Lv 8 → *(defeat)* "I'll swab my pride."

**Pastel Hollow**
> **PICNIC PIGLET PIA:** My cottage is straw. Please don't battle near it. **BATTLE:** Stringecko Lv 14, Earpotto Lv 14 → *(defeat)* "My roof's still on! I'm calling that a win!"
> **FAIRGOER FRANKIE (Dawdle Fair):** No school! No battles! ...Okay, one battle. **BATTLE:** Huffcub Lv 15, Satchkit Lv 15 → *(defeat)* "Can I flee? I'm fleeing."

**Rerun Row**
> **COUCH POTATO CORA:** Shh! My show's on! Fine. During the commercial. **BATTLE:** Napybara Lv 15, Agentidna Lv 15 → *(defeat)* "Oh no. I missed the ending."
> **PAPERBOY PETE JR.:** *(throws paper)* Paper! **BATTLE:** Hutchling Lv 15, Wishfin Lv 15, Quokkit Lv 14 → *(defeat)* "Extra! I lost! Uncle Pip would be proud."
> **TOY COLLECTOR TOMMY (Toybox Emporium):** Mint condition! Never been battled! ...Until now. **BATTLE:** Wingpop Lv 16, Zipperbot Lv 16 → *(defeat)* "Okay, slightly used condition."

**Cliffhanger Gulch / Clayhand Workshop / Moonshot Lair**
> **CLAY KID CLEM:** I'm made of clay! So are my Echoes! Kind of! **BATTLE:** Lumpnewt Lv 18, Browkit Lv 19 → *(defeat)* "*(squish)* Reshaping my strategy."
> **HENCHGRUB HENRY (Moonshot Lair):** *(squeak)* Boss says no visitors! **BATTLE:** Gloomvark Lv 18, Zapcocoon Lv 18 → *(defeat)* "*(sad squeak)*"

**Jinglemoor**
> **CAROLER CAROL:** ♪ Battle, battle, in the snow... ♪ **BATTLE:** Glimmerkid Lv 18, Sourpine Lv 19 → *(defeat)* "♪ ...and now I've lost, so off I go ♪"
> **GLACIER GUIDE GUS (Pinecone Glacier):** Seen a jerbo chasin' a pine cone? Forty years I've watched. Never caught it. **BATTLE:** Tuskjerbo Lv 20, Hoarhoot Lv 19 → *(defeat)* "The pine cone always wins. You too, I guess."

**Mudgrumble Bog / Mistwood Lane**
> **CAMP COUNSELOR CASS:** Summer mystery camp! Today's mystery: can you beat me? **BATTLE:** Deltray Lv 20, Bogling Lv 18 → *(defeat)* "Mystery solved. Badly. For me."

**Sunpatch Isle**
> **SURFER SUNNY:** Gnarly waves, gnarly battles! **BATTLE:** Swimwhim Lv 20, Experibat Lv 19 → *(defeat)* "Wiped out! Totally fine!"
> **KETTLE COLLECTOR KIT (Copperkettle Cove):** Don't rub that! It's mine! Okay, battle me for it. **BATTLE:** Lampkit Lv 20, Wishfin Lv 19 → *(defeat)* "Rub away. Make a wish for me, too?"

**Bubbleton / Kelp Highway / Lightbox Studios**
> **STOOP KID STEVIE (Coral Court):** Never left this stoop. Never will! **BATTLE:** Ovalpuff Lv 24, Glumrus Lv 24 → *(defeat)* "Okay, I'll leave the stoop. Tomorrow."
> **SCRAP SORTER SAL (Scrap Lot):** Everything here has a second life! Even my losing streak! **BATTLE:** Cubeshell Lv 32, Wingpop Lv 31, Sproutshell Lv 31 → *(defeat)* "Recycled. Again."

### 12.11 New Pageturner contacts

**SMUDGE** (added after TOO-S26)
> **Call 1:** Hey. It's Smudge. I drew a joke today. On paper. It's a picture of a duck with a hat. That's the joke. Is it good?
> **Call 2:** Supervisor Stet sent me a memo. It just says "Ha." I've framed it. *(after `TOO_STET_LAUGHED`)*
> **Call 3:** I finished the last cartoon on the Grey Room shelves. It's about a smudge who becomes a cartoon. ...Yeah. Me. It ends with a laugh.

**GAME-NIGHT GWEN** (added after TOO-E20)
> **Call 1:** New rule! Whoever answers the Pageturner gets ten points! YOU WIN!
> **Call 2:** Tip! The Blooper Book counts games from any realm. Respawn Reach has tons. Go nuts!
> **Call 3:** Rematch night! Come to the rec room! *(Rematch team +10 levels.)*

**MISS VIVI VIBRATO** (added after `TOO_CRACKLE_2`)
> **Call 1:** Doo-wah! Sugar, the Crooneal on stage tonight sang a song about you! Off-key. Adorable.
> **Call 2:** A Jazzeal levels up best while the gramophone plays. That's every hour in Gigglesburg now. Doo-wah-wah!

---

### 12.12 The Wardrobe: wearable gear (NEW system)

**How it works**
- The Lorebook gets a **Wardrobe** tab. {PLAYER} has six gear slots: **Head, Top, Bottom, Shoes, Accessory, Back**. One item per slot.
- Gear changes how {PLAYER} looks on the map and in cutscenes, and gives one small power-up. Echoes don't wear gear.
- Change gear anytime outside battle. Gear can't be sold, dropped or traded. Each item is one of a kind (`GEAR_<NAME>` flags).
- Powers marked **(Toonvale)** only work inside Toonvale. Everything else works in every realm.
- A **field ability** is used from the map (a button prompt appears when it can be used).
- In the black-and-white zone, gear is drawn in black-and-white too. Its color shows from Technicolor Crossing onward.
- Two items with the same kind of bonus don't stack past the bigger one.
- Other realms can add their own gear to the same six slots later.

**The Toonvale gear (15 items)**

**1. Flickerframe Specs** — *Accessory.* Round wire spectacles whose two lenses are frames cut from an old film strip; they flicker softly.
Power **(Toonvale):** Toon-type wild Echoes appear 25% more often. Source: Continuity Clara and Silent Sid, TOO-S09 (Flickerlot).

**2. Inkdrop Bowtie** — *Accessory.* A floppy black bowtie with round, drippy ends that wiggles on its own like a rubber noodle.
Power **(Toonvale):** +10% Ink success (the Rune Ring zone is a little bigger). Source: Miss Vivi Vibrato, TOO-S10 Part 2 (the Velvet Crackle).

**3. Patchwork Carpetbag** — *Back.* A patched carpetbag worn like a backpack, one strap mended with a shoelace. Something inside giggles.
Power: gag items have a 1-in-10 chance not to be used up (they bounce back into the bag). Source: Propsmaster Pockets, TOO-S11 (Flickerlot).

**4. Napping Nightcap** — *Head.* A long striped nightcap with a fat pom-pom at the end, a little lasagna stain on the brim.
Field ability **Nap:** sit on any bench or bed and choose when to wake: dawn, day, evening or night. Source: Chef Ricotta Rosa, TOO-S12 (Gigglesburg).

**5. Bandleader's Jacket** — *Top.* A short pastel-blue marching-band jacket with gold braid, brass buttons and one shoulder tassel.
Power: Gale-type Echoes in the party gain +10% EXP. Source: Ringmaster Ruffles, TOO-S13 (Pastel Hollow).

**6. Kelp-Weave Swim Trunks** — *Bottom.* Knee-length trunks of woven green kelp with a rope belt and a brass anchor buckle.
Power: +25% Surf speed, and Tide-type Echoes gain +10% EXP. Source: Swabbie Nell, TOO-S15 (Gigglesburg Pier).

**7. Whirlitop Beanie** — *Head.* A beanie in red, blue and yellow wedges with a little brass propeller on top that spins when you jump.
Field ability **Hover:** float across one-tile gaps; walking off a cliff edge makes you drift down slowly instead of falling. Source: Professor Wackoff, TOO-S16.

**8. Boing-Boing Mitts** — *Accessory.* Huge puffy tomato-red mittens with a yellow spring coiled around each cuff and a stitched star on each palm.
Power **(Toonvale):** falling hazards (anvils, pies, pianos) bounce off you, and a missed gag no longer flattens you, so you can try again at once. Source: Gagsmith Gertie, TOO-S23 (the Anvil Tower).

**9. Zoomline Sneakers** — *Shoes.* Tall canvas sneakers in mustard yellow with three painted motion lines streaking off each heel and bright red laces.
Power: run 25% faster on the map. Motion lines trail behind you. Source: Grit McGuffin, after 5 Chase catches in Dustdevil Canyon (see below).

**10. Soft-Shoe Slippers** — *Shoes.* Soft black felt slippers with a tiny white music note stitched on each toe.
Field ability **Sneak:** hold the walk button and runners don't start running until you're 2 steps away. Source: Flicker, TOO-S22 (Technicolor Crossing).

**11. Holiday Knit Sweater** — *Top.* A chunky cream sweater with a crooked red snowflake (or a potato), one sleeve a bit longer than the other.
Power: walk through deep snow at full speed, and Frost-type Echoes gain +10% EXP. Source: Professor Hollyberry, TOO-S20 (Jinglemoor).

**12. Paint-Splash Overalls** — *Bottom.* Denim overalls splattered with every color of paint, a fat brush in the bib pocket.
Power **(Toonvale):** the Coral Paintbrush restores a wider area, and blank or bleached spots show on the map from farther away. Source: Merch Marla and Beep Bolton, TOO-S21 (Lightbox Scrap Lot).

**13. Stoop-Sitter Cardigan** — *Top.* A soft brown cardigan with leather elbow patches and one odd button shaped like a seashell.
Power: whenever you finish any side quest, every Echo in the party gains a little Bond. Source: Grandpa Grouper, TOO-S25 (Bubbleton).

**14. Animator's Beret** — *Head.* A soft charcoal beret with a pencil tucked in the band and one deliberate ink smudge on the side.
Field ability **Sketch Sight:** hidden items, painted doors and Redactor tape sparkle on screen. Source: Smudge, TOO-S26 (Redactor Reruns, Part 1).

**15. Happy Accident Cape** — *Back.* A grey Redactor cape with a big bright ink splash across it, shaped like a lopsided smile.
Power **(Toonvale):** when your lead Echo would faint, there's a 1-in-10 chance it bounces back with 1 HP instead (*BOING!*). Once per battle. Source: Supervisor Stet, TOO-S30 (Redactor Reruns, Part 5).

**Getting the Zoomline Sneakers (mini-scene)**
**Where:** Dustdevil Canyon, Grit McGuffin's sign   **Trigger:** talk to Grit after catching 5 runners with the Chase in Dustdevil Canyon   **Needs:** `TOO_SEAL_1`
> **GRIT McGUFFIN:** Five runners! In MY canyon! Kid, you've got faster feet than I ever had.
> **GRIT McGUFFIN:** Forty years of chasin', and I bought these sneakers to finally catch that bird. Never wore 'em once.
> **GRIT McGUFFIN:** Know why? 'Cause if I caught it, I'd have to stop chasin'. And chasin's the fun part.
> **{PLAYER} chooses:**
> - "Then why give them to me?" → **GRIT McGUFFIN:** 'Cause you catch things AND keep goin'. That's rarer than a slow bird.
> - "Want to chase it together?" → **GRIT McGUFFIN:** Ha! Sometime, kid. Sometime. You go on ahead. I'll be right behind ya.
> **GRIT McGUFFIN:** **Zoomline Sneakers**. Run like the wind. Just don't run off a cliff. Or do. It's Toonvale.
> **Result:** gets the Zoomline Sneakers. Sets `GEAR_ZOOMLINE`.

**Gear table**

| # | Gear | Slot | Power-up | Where / how to get it |
|---|---|---|---|---|
| 1 | Flickerframe Specs | Accessory | Toon-type wild Echoes appear 25% more often (Toonvale) | Continuity Clara / Silent Sid, Flickerlot, TOO-S09 |
| 2 | Inkdrop Bowtie | Accessory | +10% Ink success (Toonvale) | Miss Vivi Vibrato, the Velvet Crackle, TOO-S10 Part 2 (needs `TOO_LAUGHTRACK`) |
| 3 | Patchwork Carpetbag | Back | 1-in-10 chance a gag item isn't used up | Propsmaster Pockets, Flickerlot, TOO-S11 |
| 4 | Napping Nightcap | Head | Field ability Nap: rest on a bench to skip to dawn, day, evening or night | Chef Ricotta Rosa, Gigglesburg Healing Inn, TOO-S12 |
| 5 | Bandleader's Jacket | Top | Gale-type Echoes +10% EXP | Ringmaster Ruffles, Big Top Bluff, TOO-S13 |
| 6 | Kelp-Weave Swim Trunks | Bottom | +25% Surf speed; Tide-type Echoes +10% EXP | Swabbie Nell, Gigglesburg Pier, TOO-S15 (finish needs `TOO_SEAL_2`) |
| 7 | Whirlitop Beanie | Head | Field ability Hover: cross small gaps, slow falls | Professor Wackoff, WACKO Factory, TOO-S16 |
| 8 | Boing-Boing Mitts | Accessory | Falling hazards bounce off; missed gags don't flatten you (Toonvale) | Gagsmith Gertie, top of the Anvil Tower, TOO-S23 |
| 9 | Zoomline Sneakers | Shoes | Run 25% faster | Grit McGuffin, Dustdevil Canyon, after 5 Chase catches there (12.12) |
| 10 | Soft-Shoe Slippers | Shoes | Field ability Sneak: runners wait until you're 2 steps away | Flicker, Technicolor Crossing at night, TOO-S22 |
| 11 | Holiday Knit Sweater | Top | Full speed in deep snow; Frost-type Echoes +10% EXP | Professor Hollyberry, Jinglemoor, TOO-S20 |
| 12 | Paint-Splash Overalls | Bottom | Wider Coral Paintbrush; spot blank spots from farther (Toonvale) | Merch Marla / Beep Bolton, Lightbox Scrap Lot, TOO-S21 |
| 13 | Stoop-Sitter Cardigan | Top | Party gains Bond whenever you finish a side quest | Grandpa Grouper, Bubbleton, TOO-S25 |
| 14 | Animator's Beret | Head | Field ability Sketch Sight: hidden items and doors sparkle | Smudge, TOO-S26 (needs `TOO_SHARD`) |
| 15 | Happy Accident Cape | Back | 1-in-10 chance the lead Echo bounces back at 1 HP, once per battle (Toonvale) | Supervisor Stet, the Grey Room, TOO-S30 |

---

### 12.13 Expanded evolution checklist (all 50 new families)

*Plain "Level N" steps need nothing special and are listed only for clarity. "Next level-up" means the split's second stage evolves the next time it levels up anywhere.*

| # | Line | Every step | Where the game supplies it (mission ID) |
|---|---|---|---|
| 1 | Shysaur → Vaudesaur → Encorasaur | Lv 20; win 20 battles while it leads | Silent Sid / Continuity Clara (TOO-E21); Blooper Book counts (TOO-S09) |
| 2 | Blotpole → Inkcroak → Nibhopper → Wellwarden | Lv 16 at Inkspill Landing; Lv 32; Bottomless Inkwell | Nana Nib (TOO-E05) |
| 3 | Satchkit → Tricksatch → Grabbagger | Lv 18; level up holding a Giant Magnet | Gag Shop sells Giant Magnets (TOO-M02); Propsmaster Pockets (TOO-S11) |
| 4 | Luckleveret → Charmleveret → Homeleveret → Heirloomhare | Lv 15; Lv 30 in Gigglesburg after `TOO_ERAZOR_HOME`; max Bond | Lost-and-Found Lou (TOO-E06); Erazor comes home (TOO-T2); Bond check PRO-E03 |
| 4b | Charmleveret → Blankleveret → Forgothare (split) | Lv 30 at the Erasure Crater before `TOO_ERAZOR_HOME`; next level-up | Lost-and-Found Lou (TOO-E06) |
| 5 | Crooneal → Jazzeal → Divaseal | Lv 17; level up in Gigglesburg while the gramophone plays (`TOO_LAUGHTRACK`) | Miss Vivi Vibrato (TOO-S10); Laugh Track restored (TOO-M02) |
| 6 | Swabling → Kelpuncher → Anchorfist → Brinebrawn → Tidewhalloper | Lv 16; Can of Sea Kelp; beat a higher-level Brawl-type; Lv 55 at Pineapple Reef | Swabbie Nell / Ink Shop Clerk Finn (TOO-S15; Finn sells cans, 800); Captain Barnacle (TOO-E21) |
| 7 | Huffcub → Puffyena → Blowhouser | Lv 18; knows Huff and Puff | Mabel Mortar's tutor (TOO-E17); backup at the Bindery (PRO-E01) |
| 8 | Hoopeck → Cackledrill → Woodcackler | Lv 18; 30 critical hits | Lumberjill Jo (TOO-N 12.6); Blooper Book counts |
| 9 | Radigope → Burrowise → Tunnelwit → Maestrogope → Encoregope | Lv 16; level up at Technicolor Crossing; KO 15 higher-level Echoes; Lv 56 at the Bijou | Hole-in-One Hal (12.6); Blooper Book counts |
| 10 | Bobkit → Pouncebob → Skilletlynx | Lv 18; lose 5 battles to lower-level Echoes, then level up | Whiskers Wilhelmina (12.6), Gertie (TOO-E21); Blooper Book counts |
| 11 | Cagepeep → Belfinch | KO 15 Brawl-type Echoes | Birdcage Bertram (12.6); Blooper Book counts |
| 12 | Glumrus → Mopetusk → Yawnolith | Lv 20; Lv 40 after winning a battle as the last Echo standing | Constable Snooze (12.6) |
| 13 | Gobblurt → Boomgobble → Hornblare | Lv 18; level up in Gigglesburg at dawn | Whistling Milkman (TOO-E21); Napping Nightcap helps (TOO-S12) |
| 14 | Zapcocoon → Kaboomoth → Modulamoth | Lv 22; level up holding a Space Modulator | Assistant Sprocket / Wackoff (TOO-S16) |
| 15 | Wispjel → Huggenjel → Glowmedusa | Max Bond; Lv 40 in Spookington Manor | Sheetsworth (TOO-E21); Bond check PRO-E03 |
| 16 | Earpotto → Flapotamus → Skypotamus | Magic Feather; Lv 40 | Bandleader Bob / Ringmaster Ruffles (TOO-S13) |
| 17 | Stringecko → Fibbeko → Heartgecko | Lv 18; max Bond and never fled with it | Old Whittlewick (TOO-E07); Pine Heart Charm; Blooper Book counts flees |
| 17b | Fibbeko → Brayko → Muleko (split) | Lv 30 after 20 flees; next level-up | Barker Bix and Dawdle Fair (TOO-E07) |
| 18 | Snackbadge → Basketbadger → Parkpilfer | Lv 18; steal 15 held items with Snatch | Ranger Rosalind's Snatch tutor (TOO-E18); Blooper Book counts |
| 19 | Cavedillo → Pedalillo → Quarryking | Lv 16; Lv 34 in the evening in Dustdevil Canyon | Foreman Gravelda (12.6, TOO-E21) |
| 20 | Tiptoenet | No Ascension | Caught in TOO-S22 |
| 21 | Sourpine → Grumbquill → Snatchquill | Lv 20; Lv 38 during snowfall with low Bond | TOO-E08 (sour path); Jinglemoor snowfall |
| 21b | Grumbquill → Heartquill → Giftpine (split) | Level up during snowfall at max Bond; next level-up | TOO-E08 (kind path) |
| 22 | Glimmerkid → Fogbeacon → Sleighleader | Lv 20 while it's the lowest level in the party; level up in fog on Mistwood Lane | Tinsel Tilly (TOO-E21); TOO-S28 bonus |
| 23 | Lumpnewt → Moldamander | Level up holding a Storybook | Lobby Lucille (TOO-S14; Storybooks 1,200) |
| 24 | Capshrew → Sporeshrew → Elderspore | Lv 16; level up with two other Capshrew-line Echoes in the party | Elder Puffcap (12.6, TOO-E21); Capshrews come in groups at the Toadstool Ring |
| 25 | Draftgolin → Quorumgolin → Lawgolin | Lv 18; level up at Gigglesburg Town Hall at max Bond | Clerk Quillby and the Mayor (TOO-E09) |
| 25b | Quorumgolin → Vetogolin (split) | Level up at Gigglesburg Town Hall with low Bond | TOO-E09 |
| 26 | Hutchling → Acelop → Skyhutch | Lv 18 while it leads; KO 10 Gale-type Echoes | Ace Aviator Fern (12.6); Blooper Book counts |
| 27 | Napybara → Lasagnabara → Couchbara | Feed 5 Hot Lasagnas; level up on a Monday | Chef Ricotta Rosa (TOO-S12; Hot Lasagna 300); day shown on the Noticeboard (PRO-E04) |
| 28 | Sproutshell → Springsnoop → Helipincer | Lv 20; Fold-Out Shell | Assistant Sprocket (TOO-S17; restock 2,500/day) |
| 29 | Morphlet → 8 forms | Coral Paintbrush → Paintblob; WACKO Factory → Gearblob; Bijou + a sound move → Tuneblob; Bubbleton → Tideblob; Storybook → Readblob; Spookington Manor at night → Shadeblob; Lightbox Studios → Shineblob; Whistle Lane at dawn → Bloomblob | Mama Morphwell's Morphwell Map (TOO-E19); Coral Paintbrush (TOO-M04); Torch Song (TOO-S10) or Ka-Boom (TOO-S06); Storybook (TOO-S14) |
| 30 | Bravotter → Toddlotter → Adventotter | Lv 16; Lv 34 at max Bond | Game-Night Gwen and the Playpen Gang (TOO-E10) |
| 30b | Toddlotter → Teenotter (split) | Lv 34 holding a School Yearbook | Merch Marla, Lightbox Gift Shop, 3,000 (TOO-E10) |
| 31 | Ovalpuff → Stoopuffer | Finish 10 side quests (any realm) with it in the party | Grandpa Grouper (TOO-S25; the gift Ovalpuff starts at 3/10) |
| 32 | Goggalago → Labgalago → Megalago | Lv 20; Lv 42 at the WACKO Factory | Lab Kid Leopold (12.6) |
| 33 | Scarmander → Exilander → Tyrantander | Lv 18; Lv 40 with `ALIGN` ≤ -30 | Old Kettlebrew (TOO-E11); Cheer & Jeer Board (TOO-S24) |
| 33b | Exilander → Honormander → Dawnmander (split) | Lv 40 with `ALIGN` ≥ +30 and an older Blaze-type in the party; next level-up | Old Kettlebrew (TOO-E11); Lasagnabara (TOO-S12) is a Toonvale Blaze-type |
| 34 | Wishfin → Crownfin → Grantfin | Lv 20 with under 500 coins; Wand Star | Auntie Wishwell (TOO-S19) |
| 35 | Agentidna → Fedoridna | Level up holding a Spy Fedora | Mister Mop (TOO-S18; extras 2,000) |
| 36 | Zipperbot → Dutybot | Level up at night with low Bond | Toymaker Tobias (TOO-E21) |
| 37 | Hoarhoot → Crownhoot → Blizzarch → Hoarmonarch | Lv 18; Gem Crown; Lv 50 during a blizzard | Professor Hollyberry (TOO-S20, TOO-E16); Frostfeather Peak blizzards |
| 37b | Blizzarch → Scholowl (split) | Level up at Inkwell Spire at max Bond after `TOO_ERAZOR_HOME` | TOO-E16; Erazor (TOO-T2) |
| 38 | Deltray → Pyramanta → Dreamanta | Lv 25 while asleep; Lv 50 at midnight under a new moon | Wendell Oddpine (12.6, TOO-E21); moon phase on the Noticeboard (PRO-E04) |
| 39 | Quokkit → Keepyokka → Imaginokka | Lv 16; play 10 minigames with it in the party | Game-Night Gwen's punch card (TOO-E20) |
| 40 | Antlerret → Bramblerret → Elkerret | Lv 18 on Whistle Lane; Lv 40 at dawn | Lumberjill Jo (TOO-E21) |
| 41 | Browkit → Knitbeaver → Railbeaver | Lv 22; win a battle while it's under 10% HP | Inventor Ogden Crumpet (TOO-E21) |
| 42 | Swimwhim → Keepswim | Walk 10,000 steps with it leading | Beachcomber Bo (TOO-E21); Blooper Book counts |
| 43 | Tuskjerbo | No Ascension | Pinecone Glacier, Jinglemoor |
| 44 | Wingpop → Glidebeetle → Cosmobeetle | Lv 18; level up at the top of the Anvil Tower | Toymaker Tobias (12.6); Gertie opens the roof (TOO-S23) |
| 45 | Bogling → Layerboar → Swamphog → Bogwarden | Lv 16; level up while poisoned; max Bond | Old Bogsworth (TOO-E21) |
| 46 | Cubeshell → Sproutcube → Gardenhull | Level up holding a Tiny Sprout; Lv 45 at max Bond | Beep Bolton / Merch Marla (TOO-S21; one more Sprout every 7 days) |
| 47 | Gloomvark → Heistvark → Moonvark | Lv 20; Lv 42 with `ALIGN` ≤ -30 | TOO-E12; Cheer & Jeer Board (TOO-S24) |
| 47b | Heistvark → Papavark (split) | Level up at max Bond with three Stage I Echoes in the party | Nanny Button's three kits (TOO-E12) |
| 48 | Scaryak → Screamyak → Nightmarak | Lv 20; Lv 42 at night | Floor Boss Bellows (TOO-E13) |
| 48b | Screamyak → Gigglyak → Chortlyak (split) | Laugh Canister; next level-up | Bellows + the Laugh Track gramophone (TOO-E13); spare canisters 500 |
| 49 | Experibat → Rampabat → Wreckbat | Lv 18; Lv 36 with low Bond | Beachcomber Bo (TOO-E14) |
| 49b | Rampabat → Kinbat → Familibat (split) | Max Bond with six Echoes in the party; next level-up | Beachcomber Bo (TOO-E14) |
| 50 | Lampkit → Wishvixen → Cosmovix | Lv 20; Lv 45 after using Grant Wish 3 times | Auntie Wishwell's Grant Wish tutor (TOO-S19); Director Reel (TOO-E15) |
| 50b | Wishvixen → Freevix (split) | Freedom Wish | Director Reel's prize (TOO-E15; one per save file) |

### 12.14 New item table

| Item | Effect | Where to get it |
|---|---|---|
| **Blooper Book** (key) | Shows every Toonvale counter: wins leading, crits, losses to smaller Echoes, Brawl/Gale KOs, higher-level KOs, Snatches, side quests, minigames, steps leading, flees, Grant Wish uses | Continuity Clara, Flickerlot, TOO-S09 |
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
| **Scream Canister** | Sells for 3,000 | Floor Boss Bellows, TOO-E13 (scare path) |
| **Freedom Wish** | Evolves Wishvixen → Freevix | Director Reel's wish-fox screen test, TOO-E15 (one per save file; needs `TOO_SHARD`) |
| **Coral Paintbrush** (key) | Restores blank spots; evolves Morphlet → Paintblob | Captain Barnacle, TOO-M04 |
| **Pine Heart Charm** (held) | +1 Bond heart every 1,000 steps | Old Whittlewick, TOO-E07 (honest path) |
| **Calming Tea** | Cures Burn and Confusion | Old Kettlebrew, TOO-E11 (5); sold at his stall, 200 |
| **Reading Spectacles** (held) | +10% Focus | Professor Hollyberry, TOO-E16 |
| **Ballpark Peanut** | Pays for a Torch Song lesson | Gag Shop, 50 |
| **Brick** | Pays for a Huff and Puff lesson (3 per lesson) | Found in Pastel Hollow; Mabel Mortar, 100 |
| **Fair Ticket** | Rides and games at Dawdle Fair | Barker Bix, TOO-E07 (10); sold at the fair gate, 100 |
| **Morphwell Map** (key) | Marks all eight Morphlet form spots | Mama Morphwell, TOO-E19 |
| **Minigame Punch Card** (key) | Adds "Games Played" to the Blooper Book | Game-Night Gwen, TOO-E20 |
| **Beach Photo** (key) | Shows your current party; cosmetic | Beachcomber Bo, TOO-E14 |
| **Moon Blueprint** (key) | Sells for 4,000 | Moonshot Lair, TOO-E12 (heist path) |
| **Sack of Loot** | Sells for 5,000 | TOO-E08 (sour path) |
| **Channel Trolley pass** (key) | Free rides between Technicolor Crossing and Rerun Row | Trolley Conductor Clickety, TOO-S19 |
| **Moves: Torch Song** (sound) | Needed for Tuneblob (or Ka-Boom) | Ivory Ike, the Velvet Crackle, TOO-S10 |
| **Moves: Huff and Puff** | Puffyena → Blowhouser | Mabel Mortar, TOO-E17; Bindery backup (PRO-E01) |
| **Moves: Snatch** | Counts toward Basketbadger → Parkpilfer | Ranger Rosalind, TOO-E18 |
| **Moves: Grant Wish** | Counts toward Wishvixen → Cosmovix (3 uses) | Auntie Wishwell, TOO-S19 (also in the Lampkit line's level-up moves) |

### New evolution stages (every family evolves at least twice)

| Family | New stage(s) | How it evolves | Where/how the player learns the method |
|---|---|---|---|
| Cagepeep | Gildcaptain, Aviarkeep | Belfinch → Gildcaptain at Lv 34; Gildcaptain → Aviarkeep levelling up during a windstorm | Birdcage Bertram, Technicolor Crossing rooftops: "Fifteen bruisers, then thirty-four, then wait for a gale. The cage-ship needs wind!" |
| Tiptoenet | Slinkgenet, Nocturnet | Tiptoenet → Slinkgenet at Lv 24; Slinkgenet → Nocturnet levelling up in Technicolor Crossing at night | The Bijou notice board at night (TOO-S22) gets a new line: "SEEN AGAIN: a tall slinky shape, tiptoeing. Only after dark. Bum. Bum." |
| Lumpnewt | Kilnamander, Fablemander | Moldamander → Kilnamander at Lv 36; Kilnamander → Fablemander levelling up at max Bond in the Bijou Cinema | Lobby Lucille, Bijou lobby: "Bake it hard at thirty-six. Then love it, and bring it here. It'll take you into the story with it." |
| Ovalpuff | Blockpuffer | Stoopuffer → Blockpuffer at Lv 40 | Grandpa Grouper, Coral Court (after TOO-S25): "Give Stoop time, sport. Level forty, and the whole block rides along." |
| Agentidna | Gadgetidna, Spymasteridna | Fedoridna → Gadgetidna after defeating 10 Metal-type Echoes; Gadgetidna → Spymasteridna at Lv 52 | Mister Mop, WACKO Secret Elevator: "Ten machines foiled, it gets the gadgets. Fifty-two, it runs the agency. You didn't hear it from me." |
| Zipperbot | Commandroid | Dutybot → Commandroid levelling up during a thunderstorm | Toymaker Tobias, Toybox Emporium: "Duty mode in a lightning storm? Overcharge. Big red eyes. It'll still want a taco, though." |
| Swimwhim | Currentwhim, Reefwhimsy, Memorimerrow | Keepswim → Currentwhim at Lv 32; → Reefwhimsy levelling up on the Kelp Highway; → Memorimerrow levelling up at max Bond | Beachcomber Bo, Sunpatch Isle hut: "Thirty-two, it rides the current. The Kelp Highway, it leads the parade. Love it enough and it finally remembers your name." |
| Tuskjerbo | Sabrejerbo, Glaciertusk, Epochjerbo | Tuskjerbo → Sabrejerbo at Lv 20; → Glaciertusk at Lv 36 during a blizzard; → Epochjerbo levelling up at the Pinecone Glacier at max Bond | Professor Hollyberry, Jinglemoor: "Twenty, then a blizzard at thirty-six. And if it trusts you on the Pinecone Glacier, it finally keeps that pine cone." |
| Morphlet (Paintblob) | Muralblob | Lv 40 | Mama Morphwell, Morphwell house (TOO-E19); the Morphwell Map now lists every final shape |
| Morphlet (Gearblob) | Gizmoblob | Level up holding a Space Modulator | Mama Morphwell (TOO-E19); Space Modulator from Assistant Sprocket, WACKO Factory (TOO-S16) |
| Morphlet (Tuneblob) | Bandblob | Level up at max Bond while it knows Torch Song | Mama Morphwell (TOO-E19); Torch Song from Ivory Ike, the Velvet Crackle (TOO-S10) |
| Morphlet (Tideblob) | Fleetblob | Level up during rain | Mama Morphwell (TOO-E19); Captain Barnacle repeats it: "A Tideblob in the rain grows a whole fleet, arr!" |
| Morphlet (Readblob) | Tomeblob | Lv 42 | Mama Morphwell (TOO-E19) |
| Morphlet (Shadeblob) | Hauntblob | Level up at Spookington Manor during fog | Mama Morphwell (TOO-E19); Sheetsworth at the Manor: "Foggy nights, the little purple one becomes the whole parlor, I'm afraid." |
| Morphlet (Shineblob) | Glamblob | Win 20 battles with it leading the party | Mama Morphwell (TOO-E19); Continuity Clara counts the wins in the Blooper Book |
| Morphlet (Bloomblob) | Meadowblob | Walk 5,000 steps with it leading the party | Mama Morphwell (TOO-E19); Lumberjill Jo on Whistle Lane: "Walk the yellow one a good long while. It grows a meadow." |


---

## Realm layout: arrival route, busy towns and Seals that take real work (owner rule, 2026-11-29)

*Same pattern as Sakuraden (`02_SAKURADEN.md` Section 14, built and playable there): the Rift Gate leaves the player OUTSIDE the first town, on a route with wild Echoes and Challenger Echoweavers; every town is full of buildings to enter, NPCs with Echoes to battle, errands and side quests; and every Seal needs required tasks plus a gauntlet of the Master's people before the Master. This section is the design for when Toonvale is built. Challenger teams use this Realm's wild Echoes for the current tier, about 2 levels above the wild ones. Gauntlet teams are about 3 to 4 levels below the Master's ace, and the Master's ace is about 4 levels above the gauntlet.*

### Arrival route: the Inkdrip Trail
**Inkspill Landing** stays the arrival point, but it now sits outside Gigglesburg. The **Inkdrip Trail** winds from the tipped-over inkwell through black-and-white hills of bouncing flowers to the town gate (still black and white, film crackle and all).
- **Wild Echoes:** Pupyote, Spinnip, Squeakit (rare), Snackpup, Doodlet (rare).
- **Projectionist Pete** rests your Echoes at a little ticket stand by the inkwell.
- **Challengers:** VAUDEVILLE KID VERA ("Hey, toots! Our peepers met! That means a song-and-dance... and a BATTLE!"), HOBO HOPS, PIE-THROWER PERCY, SILENT SAM (speaks only in title cards).

### Gigglesburg (buildings to enter)
The Bandstand, the Healing Inn (Nurse Belle), the Ink Shop (Hank), Gertie's Gag Shop, the Laugh Track gramophone hall, Nana Nib's cottage, the Milk Depot (the Whistling Milkman), the Newsreel office (Pip Newsreel), Old Man Crank's porch house, the Gigglesburg Firehouse.
**NPCs with Echoes:** Bandleader Bob, Tiny Timmy Toot, Gossip Greta, Old Man Crank, Tip-Giver Tess.
**Errands:** Deliver the milk before it sings off-key (timed); find Timmy's balloon-of-a-balloon three times; fetch three gags for Gertie from the Inkdrip Trail; wind the Laugh Track gramophone (three crank parts).

### The four Seals
- **Giggle Seal (Mayor Gigglesworth, the Bandstand).** Required: TOO-M02 (the laugh comes back); beat the 4 Inkdrip Trail Challengers and the 4 Whistle Lane trainers; win the first Chase. Gauntlet on the Bandstand steps: **TUBA PLAYER TOOTS**, **FIRE CHIEF BELLOWS**, **BANDLEADER BOB**. Then the Mayor.
- **Backfire Seal (Professor Wackoff, the WACKO Factory).** Required: TOO-M03; three factory floors of test gadgets (each a short puzzle plus a Test Dummy battle); help Cliffhanger Gulch's post office sort 5 runaway parcels. Gauntlet: **SAFETY INSPECTOR SPRINGS**, **ROCKET RIDER RITA**, **HEAD TESTER DUD**. Then Wackoff.
- **Barnacle Seal (Captain Barnacle, the Old Shipwreck Arena).** Required: TOO-M04; Coach Suds' Bubble Blow lesson; beat the 4 Kelp Highway trainers; return 3 lost Pineapple Reef shells. Gauntlet: **DECKHAND DORY-NOT-THAT-ONE**, **LIFEGUARD LULU**, **FIRST MATE FINNEGAN**. Then Barnacle.
- **Séance Seal (Madame Mystery, the Séance Parlor).** Required: TOO-M05; solve the 3 secret passages of Spookington Manor; the Mystery Snack Club's 4-clue case on Mistwood Lane. Gauntlet through the haunted halls: **GROUNDSKEEPER GRUMBLE**, **GHOST-HUNTER GIGI**, **THE BUTLER (it was the butler)**. Then Madame Mystery.

*Built in the game 2026-11-30 (`game/js/toonvale.js` to `toonvale4.js`): Inkdrip Trail, Gigglesburg, Whistle Lane, Technicolor Crossing, Dustdevil Canyon, Cliffhanger Gulch, the WACKO Factory, Kelp Highway, Bubbleton, Pineapple Reef, Mistwood Lane, Mistwhistle Village, Spookington Manor, the Inkwell Spire and Lightbox Studios; all four Seals with their required tasks and gauntlets; TOO-M01 to TOO-M06 with Sage, Smudge and Lexa; the Chase with gags; both Sovereign Trials. Changes for the game: levels follow the Realm ladder after Capeworth instead of Section 1's table (Seal aces 54, 57, 60 and 63; Smudge 60 to 65; Inkara and Erazor are Lv 65 and join at 67); the Mayor's Seal needs the Gigglesburg Challengers and three Chases won; the Backfire Seal needs the Dustdevil Canyon trainers; a rare wild Doodlet also lives in Lightbox Studios (the Paragon Egg quest TOO-P was added later, in `game/js/eggs2.js`); the Mystery Snack Club is one big case (the Howling Lantern) and its ten Mystery Snacks evolve Snackpup; the Gag Belt gives each used gag a 50% chance to come back; Director Reel's screen test is at Lv 64; the Remaster Reel goes on a Saturdaze. The expansion areas in Section 12 are not built.*

## Depths, long side quests and Myths (added 2026-11-30)

The full write-up is in [11_DEPTHS_AND_MYTHS.md](11_DEPTHS_AND_MYTHS.md), Section 4 (this Realm) and Section 9 (the Myths). In short:

- **Places below (multi-floor):** The Rerun Vault, Base Bucket, Doctor Fiddlesnoot's Face, The Scrap Lot.
- **Long side quests:** TOO-D1 "Redactor Reruns", TOO-D2 "Agent in the Elevator", TOO-D3 "Last Robot on the Lot". They grow out of the side quests above and are built in the game in `game/js/depths_too.js`.
- **Myths:** Doodlet (Paragon, "The Doodle in the Margin"); Inkara (Sovereign, "The First Line"); Erazor (Sovereign, "The Eraser's Mercy"). Each is five chapters told at story-stones across this Realm, opening as the Seals are earned.

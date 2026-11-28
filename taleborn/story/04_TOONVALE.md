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
> **MAYOR GIGGLESWORTH:** Say, who's this? A Pathfinder? Oh boy, oh boy, oh boy!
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
> **MAYOR GIGGLESWORTH:** Pathfinder! Would ya, could ya, PLEASE get our Laugh Track back?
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
> *(If the player Inscribed it:)* **PIP NEWSREEL:** Extra! Extra! New Pathfinder nabs speedy pup!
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
> **PROFESSOR WACKOFF:** But first, Pathfinder... you saved my factory. Let me test my latest inventions on you!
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
> **PROFESSOR WACKOFF:** Can I tell you a secret, Pathfinder? Nine hundred and ninety-nine inventions.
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
> **CORAL KID:** Mister! Miss! Pathfinder! The reef's going blank! It's like somebody's coloring it OUT!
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
> **DOUG:** And I would've scared everyone off, too, if it weren't for you nosy Pathfinders!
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
> **DIRECTOR REEL:** CUT! No, no, the lighting's all wrong! ...Oh, it's you. The Pathfinder who saved Toonvale.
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
> **DIRECTOR REEL:** And Pathfinder? I'll see you at the Grand Anthology. Bring your A-material.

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

> **SHEETSWORTH:** Pathfinder, might I trouble you? I said "Boo" once. I'd like to do it... professionally.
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
> **NANA NIB:** Toonvale was drawn one line at a time, sweetie. So's every Pathfinder.
> **PIP NEWSREEL:** Extra! Extra! *(after `TOO_SHARD`)* EXTRA! The Pathfinder saves Toonvale! Read it twice!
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
> **SLEUTH STEVIE:** A Pathfinder in the fog? Suspicious! Let's battle and find out! **BATTLE:** Snackpup Lv 29, Mysterhound Lv 30 → *(defeat)* "Mystery solved: you're just good."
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
| N4 | **Rerun Row** | 1960s-1990s Saturday-morning TV suburb: flat bright colors, TV-shaped houses, a laugh track that plays from the lamp posts | The Channel Trolley from Technicolor Crossing. Needs `TOO_SEAL_1` | Basketwood Park, Playpen Park, Coral-free "Bubble Fountain", the Toybox Emporium, the Closet Works, the Morphwell house, Game-Night Gwen's rec room, Hutch Field. Many new Echoes |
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
She answers every question with a little "boop." Trainer.
> **MISS VIVI VIBRATO:** Welcome to the Velvet Crackle, sugar! Boop!
> **MISS VIVI VIBRATO:** We had the hottest little band in town. Then the laughs left, and the notes went flat.
> **MISS VIVI VIBRATO:** A song without a laugh in it is just... noise with manners.
> **BATTLE:** Miss Vivi Vibrato (Crooneal Lv 9, Swabling Lv 8, Gobblurt Lv 9)
> **MISS VIVI VIBRATO (if you win):** Oh, you're a hit! A smash! A real boop-a-doodle!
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

**BIRDCAGE BERTRAM** — Gigglesburg, Bertram's Bird Shop. A fussy, polite little hound in a waistcoat who keeps saying he "thought he saw" something.
> **BIRDCAGE BERTRAM:** Good day. I thought I saw a customer. And I did! Splendid.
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
> **CHEERLEADER CHERRY:** Every deed on the board moves your meter, Pathfinder. Hero up!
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

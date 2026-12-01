# CAPEWORTH: The Heroes & Villains Realm (realm code CAP)

**First draft. Everything here can be changed.** If a name, quest or flag changes, update `00_STORY_BIBLE.md` first.

---

## 1. Realm overview

Capeworth is a city drawn in bold ink and bright, dotted color. The sky is always a little too blue in the day and a little too purple at night. Sound effects float in the air when things crash (*KA-THOOM!*). Every few scenes, a yellow **caption box** slides in at the top of the screen to narrate ("MEANWHILE, ACROSS TOWN...").

Heroes and villains here are a bit like sports teams: everybody has a favorite, everybody argues about it, and most of the villains are more dramatic than dangerous. The city's heart story is the **Valor Taleshard** (red), kept in the Valor Vault aboard **the Sentinel**, a watchtower that orbits high above the skyline. Two Sovereigns guard it, and they have argued about it for a thousand issues: **Aegisor**, the Ultimate Hero, and **Malefax**, the Ultimate Villain. A hero is only a hero if there is something to stand against, so the two keep the Realm in balance.

The Redactor Admin here is **Admin Null**: villain cape over the grey uniform, a monocle, and a habit of giving very long speeches. He always gets interrupted.

### Caption boxes (the Realm's narrator)
- Written as **CAPTION:** in the scripts. Yellow box, top of screen, all caps.
- The Caption is a character of its own. It is cheerful, a little nosy, and sometimes interrupts villains on purpose.

### The map

| Place | Kind | What's there |
|---|---|---|
| **Splash Page Overpass** | Arrival route | From the Rift Rooftop (an old parking garage outside downtown) down to the Plaza. Wild Echoes, four Challengers |
| **Splash Page Plaza** | Town (downtown hub) | Healing Inn, Ink Shop, the **Valor Dome** (Captain Valor), Hero Hotline booth, Back Issues comic shop, Steele Tower |
| **Speech Bubble Bridge** | Route C1 | Big bridge of floating speech bubbles over the river. Wild Echoes, rookie trainers |
| **Gutter Alley** | Town (crime alleys) | Rainy back streets between the city's "panels." The Old Clocktower (**The Roost**, The Nightjar), Robbie Rook's Gadget Pawn, the Mischief Board |
| **Rooftop Run** | Route C2 | Water towers, fire escapes, billboards, cape-glide gaps. Nighttime Echoes |
| **Sparkton** | Town (science district) | **Volta Labs** (the secret lab, Dr. Volta), Max Thrust's Test Range (Repulse Beam tutor), Swap-Shop Sally's trade counter |
| **Halftone Harbor** | Route C3 | Docks, cargo cranes, the Glint Museum (Curator Opal), the ferry to Mayhem Isle |
| **Mayhem Isle** | Town (the old villain's lair) | **Mayhem Manor**, now Queen Mayhem's Reform Academy (Chapter Master). The Boardwalk of Bad Ideas, Phoenix Point lighthouse |
| **The Cancelled Issue** | Dungeon | A shut-down printing plant under the harbor. Admin Null's hideout |
| **The Sentinel** | Dungeon / landmark | The orbiting watchtower. Reached by the Steele Tower teleporter. The Valor Vault, the Sovereigns' Hall |
| **Phoenix Point** | Landmark | Lighthouse at the tip of Mayhem Isle. The Paragon Egg quest |

**Margin connection:** The Rift Gate opens onto **Rift Rooftop**, the roof of an old parking garage at the edge of the city. The giant searchlight called the **Valor Signal** sits on the tallest building in Splash Page Plaza, in plain view across the **Splash Page Overpass**, which the player walks to reach town. *(Layout rule 2026-11-29: see "Realm layout" at the end of this file.)*

### Wild Echoes (levels scale with `SEALS`, see Section 2)

| Area | Echoes | How they're caught |
|---|---|---|
| Speech Bubble Bridge | Capup, Webbit, Pebblox | Capup and Webbit: Rescue. Pebblox: Reform |
| Gutter Alley streets | Gigglet, Pebblox, Nightpip (night) | Gigglet and Pebblox: Reform. Nightpip: Rescue |
| Rooftop Run | Nightpip (night), Swingling, Valorpup (rare, day) | Rescue |
| Sparkton | Tinkerbeetle, Rivetle (rare) | Rescue |
| Halftone Harbor | Pebblox, Gemfist (rare), Gigglet, Cackleyena (rare) | Reform |
| Mayhem Isle | Cackleyena, Jestrix (rare), Gemfist | Reform |
| The Cancelled Issue | Gigglet, Cackleyena, Gemfist | Reform |

Cindrel never appears in the wild (Paragon Egg only).

---

## 2. Level scaling

Capeworth may be the player's 1st, 2nd or 6th Realm, so trainer teams use three tiers by `SEALS` held when the battle starts.

| Tier | `SEALS` held | Wild Echo levels |
|---|---|---|
| **A** | 0 to 5 | Lv 8 to 20 |
| **B** | 6 to 11 | Lv 24 to 36 |
| **C** | 12 to 24 | Lv 38 to 50 |

Teams are written as **A / B / C**. When an Echo would have Ascended at the higher tier, its later stage is named.

---

## 3. The Hero/Villain meter (`ALIGN`)

`ALIGN` runs from **-100 (Villain)** to **+100 (Hero)** and starts at **0**. It only changes in Capeworth. The Lorebook shows it as a little cape that turns gold (Hero) or green-black (Villain).

| Range | Name | Effect |
|---|---|---|
| +30 or higher | **Hero** | Skyguardian can Ascend into Omnihound. Arachnero becomes Amazarach. NPCs cheer. |
| -29 to +29 | **Neutral** | No alignment Ascensions fire. Skyguardian, Harlequeen and Arachnero just wait. |
| -30 or lower | **Villain** | Harlequeen can Ascend into Chaosjest. Arachnero becomes Symbiax. NPCs gasp (and the villains wave). |

**Villain never means cruel.** In this Realm, "villain" choices are selfish, sneaky or show-offy: keeping a reward, taking a shortcut, mocking a beaten foe. Nobody is hurt.

**You can always move the meter.** Two repeatable activities let players shift it to get every branch on one save file:
- **Hero Hotline** (Splash Page Plaza booth): one good deed per in-game day, **+5** each (CAP-S09).
- **The Mischief Board** (Gutter Alley): one harmless prank per in-game day, **-5** each (CAP-S10).

A full table of every choice is in **Section 14**.

---

## 4. Catching twist: Rescue or Reform

| Echo lines | Kind | How to Inscribe them |
|---|---|---|
| Capup, Nightpip, Webbit, Tinkerbeetle | **Hero Echoes** | They appear in an **overworld rescue** (stuck on a ledge, trapped under a crate, lost in the rain). Finish the rescue and the Echo walks up to you. Use any Ink and the Rune Ring zone is huge (almost the whole circle). |
| Gigglet, Pebblox | **Villain Echoes** | They battle normally, but they have a **Redemption bar** under their HP. Ink won't take until the bar is full. Each **Cape or Radiant move** that hits fills it by a third. A Villain Echo with a full bar shows a tiny halo, and then the Rune Ring works as normal. |

The tutorial is part of CAP-M01.

---

## 5. Arrival

### CAP-M01: "MEANWHILE, A NEW HERO ARRIVES..."
**Type:** Main
**Where:** Rift Rooftop → Splash Page Overpass → Splash Page Plaza   **Trigger:** First trip through the Rift Gate to Capeworth   **Needs:** none
**Reward:** Comic Ink x5, Hero Hotline unlocked, flag `CAP_M01_DONE`, `ALIGN` ±10 (choice)

> *(The Rift Gate spits {PLAYER} onto a windy rooftop. The skyline glows. A caption box slides in.)*
> **CAPTION:** CAPEWORTH. A CITY OF HEROES. A CITY OF VILLAINS.
> **CAPTION:** A CITY OF VERY GOOD SANDWICHES, BUT THAT'S ANOTHER ISSUE.
> **CAPTION:** AND TONIGHT... A CITY WITH A NEW ARRIVAL!

**If `FIRST_REALM` = CAP (the player chose Capup):**
> *({STARTER} sniffs the air, its little cape flapping. It barks once, proudly.)*
> **CAPTION:** OUR YOUNG HERO'S PARTNER KNOWS THIS PLACE. IT WAS BORN HERE.
> **CAPTION:** IN FACT, IT'S ALREADY STRIKING A POSE.
> *({STARTER} puts its paws on its hips. Somewhere, a trumpet plays.)*

**If Capeworth is not the first Realm:**
> **CAPTION:** OUR HERO HAS SEEN OTHER REALMS. BUT HAVE THEY SEEN... A CAPTION BOX?
> **CAPTION:** HELLO. IT'S ME. I NARRATE THINGS. YOU'LL GET USED TO IT.

> *(A huge searchlight beside them flickers. Its symbol, a red shield, fades to blank white.)*
> **OFFICER BREE BRIGHTLY:** Oh no, no, no! Not the Valor Signal!
> *(A cheerful police officer in a blue cap jogs up, out of breath.)*
> **BREE:** Hi! Sorry! Officer Bree Brightly. Somebody's blanking our signal!
> **BREE:** If the Signal goes dark, nobody can call the heroes. Can you help?
> **{PLAYER} chooses:**
> - "On it!" → **BREE:** "Ha! Now THAT'S a hero's answer!"
> - "What's in it for me?" → **BREE:** "...A thank-you? And my respect? Also snacks." *(no ALIGN change)*

> *(Behind the Signal, a Redactor grunt is scrubbing it with a big Eraser.)*
> **REDACTOR GRUNT:** Uh. You didn't see me. I'm redacted.
> **REDACTOR GRUNT:** Admin Null says no signal means no heroes. No heroes means no story!
> **BATTLE:** Redactor Grunt (Pebblox A Lv 8 / B Lv 26 / C Lv 40 Gemfist)
> **GRUNT (if you win):** Okay, okay! I'm leaving! Dramatically!
> *(The grunt runs, trips on the roof edge, and ends up dangling from the gutter.)*
> **GRUNT:** Heeelp! I didn't think about the "leaving" part!
> **{PLAYER} chooses:**
> - "Grab my hand!" *(pull him up)* → `ALIGN +10`
>   **GRUNT:** You... saved me? But I'm the bad guy! This is so confusing!
>   **BREE:** That's how it works here, pal. Heroes save everybody.
> - "Hang in there. Literally." *(take his Eraser and leave)* → `ALIGN -10`
>   **GRUNT:** That's cold! That's really, really cold!
>   **BREE:** Um. I'll... get him down. You're a tough one, huh?
> *(Either way, Bree hands the grunt over to two other officers.)*

> *(Bree taps the Signal. The red shield comes back, faint but glowing.)*
> **BREE:** It's weak, but it's back. The Signal needs heroes believing in it.
> **BREE:** Hey, you're an Echoweaver, right? Want a quick lesson in how we catch Echoes here?
> **BREE:** It's not like other places. Here, it's all about Rescue... or Reform!

**Catching twist tutorial (Rescue):**
> *(A tiny cry from below. A Webbit is caught in a torn banner, swinging over the street.)*
> **BREE:** See that Webbit? Hero Echoes don't want to be battled. They want to be helped.
> **BREE:** Get it loose, and it'll trust you. Go on!
> *(Mini-event: the player walks across a narrow ledge and presses A three times to untangle the banner.)*
> *(The Webbit hops onto {PLAYER}'s shoe and blinks its big white eye patches.)*
> **BREE:** Now use an Ink! See how big the Rune Ring zone is? It already likes you!
> *(The player Inscribes the Webbit, or can choose to let it go. If let go, it waves and swings off.)*

**Catching twist tutorial (Reform):**
> *(A Gigglet scampers past, giggling, wearing a stolen police hat.)*
> **BREE:** HEY! That's my backup hat! ...And that's a Villain Echo. Different rules.
> **BREE:** See the bar under its HP? That's its Redemption bar. Ink won't stick yet.
> **BREE:** Hit it with Cape or Radiant moves. Good-guy energy! Fill the bar, THEN Ink it.
> **BREE:** No Cape or Radiant moves? Here, borrow these.
> *(Bree gives 3 Hero Snacks: a battle item that fills a third of a Redemption bar.)*
> **BATTLE (wild):** Gigglet (A Lv 7 / B Lv 24 / C Lv 38). *Redemption bar active.*
> **BREE (after the bar fills):** Look! A little halo! It's ready to change. Ink it!
> **BREE (after the catch):** And THAT is how Capeworth does it. Nobody's too far gone.
> **BREE:** Even that grunt. Even me, on a Monday. Even my hat.

> **BREE:** Here, take these Comic Inks. They work extra well in our city.
> **BREE:** And see that booth? That's the Hero Hotline. It rings when someone needs help.
> **BREE:** Answer it once a day and folks will remember. Heroes are made of small stuff too.
> **BREE:** Captain Valor's in the Valor Dome. He's the city's first Chapter Master.
> **BREE:** He's been... a little down lately. Maybe go say hi?
> **CAPTION:** AND SO OUR HERO TAKES THEIR FIRST STEP INTO CAPEWORTH.
> **CAPTION:** BUT HIGH ABOVE THE CITY... SOMEONE IS WATCHING.
> *(Cut to a dark room. A monocle glints. A cape swishes.)*
> **ADMIN NULL:** So. An Echoweaver. How delightful. Allow me to explain my plan in full.
> **ADMIN NULL:** It began many years ago, on a cold and rainy—
> **CAPTION:** MEANWHILE, BACK AT THE PLAZA!
> **ADMIN NULL:** I WAS TALKING!

**Result:** Comic Ink x5, 3 Hero Snacks, Hero Hotline unlocked. Sets `CAP_M01_DONE`. `ALIGN` +10 or -10.

---

## 6. Main missions (the Redactor plot)

### CAP-M02: "The Case of the Missing Capes"
**Type:** Main
**Where:** Splash Page Plaza → Gutter Alley   **Trigger:** After CAP-C1 (Valor Seal)   **Needs:** `CAP_SEAL_1`
**Reward:** 1,000 coins (or 1,500, see choice), Rescue of a Nightpip, flag `CAP_M02_DONE`, `ALIGN` ±10

> **CAPTION:** ALL OVER CAPEWORTH, CAPES ARE VANISHING!
> **CAPTION:** NOT STOLEN. NOT LOST. JUST... BLANK.
> *(In the Plaza, hero statues have blank white capes. Citizens point and whisper.)*
> **DASH DAWSON:** Scoop alert! Scoop alert! Hey, you! You're the new Echoweaver, right?
> *(A kid in a flat cap with a press badge and a too-big camera runs up.)*
> **DASH:** Dash Dawson, cub reporter for The Daily Caption! Front page or bust!
> **DASH:** Somebody's erasing capes all over town. Statues, posters, even laundry!
> **DASH:** My tip says the trail goes into Gutter Alley. Wanna crack the case together?
> **{PLAYER} chooses:**
> - "Let's go, partner!" → **DASH:** "Partner! I've never had a partner! Front page, here we come!"
> - "I work alone." → **DASH:** "Cool, cool. I'll just... follow you. Alone. Together."

> *(Gutter Alley. Rain. Neon signs buzz. Puddles reflect the panels of the sky.)*
> **CAPTION:** GUTTER ALLEY. WHERE THE SPACES BETWEEN THE PANELS GET A LITTLE... SHADY.
> **DASH:** Clue one! Footprints made of eraser crumbs. Pink ones!
> *(The player follows three clue spots: crumbs, a dropped Blackout Ink bottle, and a blanked-out poster.)*
> **DASH:** Blackout Ink! That's Redactor stuff. Mom says never touch it without gloves.
> **DASH:** And look, this poster used to say "Hero Day Parade." Now it says "____ ___ ______."

> *(Two Redactor grunts are at the end of the alley, erasing a cape on a mural. A sack of coins sits beside them.)*
> **REDACTOR GRUNT A:** Erase, erase, erase. My arm hurts.
> **REDACTOR GRUNT B:** Admin Null says once the capes are gone, nobody will remember what a hero is.
> **REDACTOR GRUNT A:** Then we take the big red rock! The Taleshard! Oops, was that a secret?
> **REDACTOR GRUNT B:** It WAS. It's not anymore. Thanks, Gary.
> **DASH:** *(whispering)* Did you get that? The TALESHARD! This is front page, page two AND the comics!
> **GRUNT B:** Who's whispering? Hey! An Echoweaver!
> **BATTLE:** Redactor Grunts, double battle (Gigglet + Pebblox, A Lv 12 / B Lv 28 / C Lv 42 Cackleyena + Gemfist)
> **GRUNT A (if you win):** We're redacting ourselves out of here!
> *(They flee. The sack of coins stays behind. A tag reads "Holy Rolls Bakery: Hero Day Fund.")*
> **DASH:** That's the bakery's fundraiser money! For the parade!
> **DASH:** That's like... 1,000 coins. Nobody would ever know if it went missing...
> **{PLAYER} chooses:**
> - "We're taking it back to the bakery." → `ALIGN +10`, **+1,000 coins** later as a thank-you
> - "Finders keepers." → `ALIGN -10`, **+1,500 coins** now

**If returned:**
> *(Holy Rolls Bakery, Splash Page Plaza. Baker Benedetta bursts into happy tears.)*
> **BENEDETTA:** The Hero Day Fund! Oh, bless your buttered heart!
> **BENEDETTA:** Here, here. Take a reward. No, I insist. Heroes need lunch money too.
> **DASH:** Headline: "ECHOWEAVER RETURNS DOUGH." Get it? Dough? ...My editor will love it.

**If kept:**
> **DASH:** Oh. Okay. I... won't put that in the paper.
> **DASH:** Probably. Maybe. I'll put it in the gossip column.
> *(Later, in Splash Page Plaza, Benedetta's sign reads "Parade canceled: no funds." Then the next day: "Parade back on! A mystery donor helped!" A caption reads: A MYSTERY DONOR NAMED COMMISSIONER STEELE.)*

**Rescue at the end of the alley (both choices):**
> *(A small cry from a gutter pipe. A Nightpip is stuck inside, its cape half-erased.)*
> **DASH:** A Nightpip! Its cape's going blank!
> *(Mini-event: the player uses Ink to trace over the blank cape. The cape fills back in with grey.)*
> *(The Nightpip flutters out and lands on {PLAYER}'s shoulder, frowning seriously.)*
> **DASH:** Aww. It's frowning at you. That means it likes you. I think. Bats are hard.
> *(The player may Inscribe it with the huge Rescue zone.)*
> **DASH:** The Nightjar's gym is up in the Old Clocktower. The Roost.
> **DASH:** If anyone knows these alleys, it's the Nightjar. They don't talk much, though.
> **CAPTION:** MEANWHILE, IN A DARK ROOM FULL OF DRAMATIC LIGHTING...
> **ADMIN NULL:** The capes fall one by one. Soon, Capeworth will forget heroes entirely.
> **ADMIN NULL:** And then, at last, I will reveal my true purpose. You see, as a boy, I—
> **REDACTOR GRUNT GARY:** Boss? The pizza's here.
> **ADMIN NULL:** GARY.

**Result:** 1,000 or 1,500 coins. Sets `CAP_M02_DONE`. `ALIGN` +10 or -10.

---

### CAP-M03: "Lights Out at Volta Labs"
**Type:** Main
**Where:** Sparkton, Volta Labs   **Trigger:** Arrive in Sparkton with `CAP_SEAL_2`   **Needs:** `CAP_SEAL_2`
**Reward:** Fine Ink x5, flag `CAP_M03_DONE` (unlocks CAP-C3), `ALIGN` ±5

> **CAPTION:** SPARKTON. THE SMARTEST TEN BLOCKS IN THE CITY.
> **CAPTION:** THE STREETLIGHTS HERE HAVE PH.D.S.
> *(Every light in Sparkton flickers, then goes dark. A siren whoops from Volta Labs.)*
> **DR. VOLTA (over a loudspeaker):** Attention, Sparkton! This is not a drill! It's a power outage!
> **DR. VOLTA:** Which is worse than a drill! Drills are useful! Help!
> *(Inside the lab, grunts are carrying off a big humming machine part.)*
> **REDACTOR GRUNT:** Grab the Amplifier Coil! Admin Null needs it for the Blackout Beam!
> **REDACTOR GRUNT 2:** What does the Blackout Beam do?
> **REDACTOR GRUNT:** Blacks things out. With a beam. Keep up.
> **BATTLE:** Redactor Grunt (Tinkerbeetle, Pebblox; A Lv 15 / B Lv 30 / C Lv 44 Rivetle, Gemfist)
> **BATTLE:** Redactor Grunt 2 (Gigglet, Gigglet; A Lv 15 / B Lv 30 / C Lv 44 Cackleyena x2)
> *(The last grunt holds the Coil. He's sweating.)*
> **REDACTOR GRUNT 2:** Wait! Wait! Let's make a deal, kid.
> **REDACTOR GRUNT 2:** Let me take the Coil. I'll give you these secret lab blueprints. Worth a fortune!
> **{PLAYER} chooses:**
> - "No deals. Hand it over." → `ALIGN +5`
>   **GRUNT 2:** Rats. Honest people are SO annoying.
>   *(He hands over the Coil and runs.)*
> - "Deal... then I take the Coil anyway." *(trick him)* → `ALIGN -5`, also get **Fine Ink x2** from his pockets
>   **GRUNT 2:** You tricked a trickster! That's... honestly impressive. I hate it.

> *(Dr. Volta skids in on rocket roller skates, hair standing straight up with static.)*
> **DR. VOLTA:** My Coil! You saved my Coil! Do you know what that is?
> **DR. VOLTA:** It's a 9,000-volt Amplifier Coil! Hand-wound! I named it Gerald.
> **DR. VOLTA:** If they'd taken it, they could have powered a beam big enough to blank the whole sky!
> **DR. VOLTA:** But the lab's still dark. The grunts pulled the main breaker.
> **DR. VOLTA:** Come find me in the generator room once the power's back. Then we'll battle! Eureka-ish!
> *(This sets up CAP-C3.)*
> **CAPTION:** MEANWHILE, IN THE DARK ROOM...
> **ADMIN NULL:** They lost the Coil? No matter. Our backup plan is—
> **CAPTION:** MEANWHILE, IN AN EVEN DARKER ROOM...
> **ADMIN NULL:** You can't "meanwhile" me in my OWN scene!

**Result:** Fine Ink x5. Sets `CAP_M03_DONE`. `ALIGN` +5 or -5.

### CAP-M04: "BREAKING NEWS: The Hero Day Heist"
**Type:** Main
**Where:** Splash Page Plaza (Hero Day Parade)   **Trigger:** Enter the Plaza with `CAP_SEAL_3` and `CAP_M03_DONE`   **Needs:** `CAP_SEAL_3`
**Reward:** Ferry Pass to Mayhem Isle, flag `CAP_M04_DONE`, `ALIGN` ±10

> **CAPTION:** HERO DAY! THE BIGGEST PARADE IN CAPEWORTH!
> **CAPTION:** BALLOONS! BANDS! A FLOAT SHAPED LIKE A GIANT SANDWICH!
> *(Confetti. A marching band. Captain Valor waves from a float, cape restored.)*
> **CAPTAIN VALOR:** Citizens of Capeworth! Stand tall! Today we celebrate every hero!
> **CAPTAIN VALOR:** Big ones, small ones, and the ones who just hold the door open!
> *(Every giant screen in the Plaza crackles. A monocle fills them.)*
> **ADMIN NULL:** Greetings, Capeworth. Do not adjust your screens. I have adjusted them for you.
> **ADMIN NULL:** I am Admin Null. And for once, you will all listen to me. From beginning to end.
> **ADMIN NULL:** Chapter One. I was born on a gloomy Tuesday, the youngest of eleven—
> **MARCHING BAND:** *(BWAAAAMP! BA-DUM BA-DUM!)*
> **ADMIN NULL:** STOP THE TUBAS. STOP THE TUBAS AT ONCE.
> **ADMIN NULL:** ...Fine. The short version. While you were watching balloons...
> **ADMIN NULL:** ...my Redactors visited the Sentinel. The Valor Taleshard is MINE.
> *(Gasps. High above, the Sentinel's lights flicker. The Valor Signal fades to blank.)*
> **ADMIN NULL:** Without it, Capeworth will fade. No heroes. No villains. Only quiet.
> **ADMIN NULL:** Blessed, wonderful quiet, where no one interrupts anyone ever ag—
> **CAPTION:** AND THEN THE SCREENS CUT OUT!
> *(The screens go black. Null can be faintly heard yelling "CAPTION!")*

> *(Commissioner Steele marches up: grey mustache, trench coat, a badge polished like a mirror.)*
> **COMMISSIONER STEELE:** Nobody panic. Panic is not in the procedure.
> **STEELE:** Officer Brightly. Report.
> **BREE:** The thieves left this in the Vault, sir. A calling card.
> *(A playing card with a crown and a cackling grin: Queen Mayhem's old symbol.)*
> **CITIZEN (shouting):** It's Queen Mayhem! I KNEW she never really reformed!
> **CITIZEN 2:** Once a villain, always a villain!
> **DASH:** Wait, wait. She's been running a school for years! It doesn't add up!
> **CROWD:** BOOOO! MAYHEM! BOOOO!
> **{PLAYER} chooses:**
> - "Stop! Nobody's proven anything!" → `ALIGN +10`
>   **STEELE:** ...The kid's right. By the book: evidence first, opinions second.
>   **CITIZEN:** Hmph. Well. I suppose. *(quietly)* Sorry, everyone.
> - "BOOOO!" *(join the crowd)* → `ALIGN -10`
>   **DASH:** Hey! Not cool! You don't even know her!
>   **STEELE:** Settle down, everyone. Booing isn't evidence either.

> **STEELE:** Echoweaver. You've met three of our Chapter Masters. They speak well of you.
> **STEELE:** I need someone to go to Mayhem Isle and find out what really happened.
> **STEELE:** Here's a Ferry Pass. Ask Queen Mayhem yourself. And be polite. She bites. Verbally.
> **CAPTION:** MEANWHILE, ON AN ISLAND SHAPED SUSPICIOUSLY LIKE A SKULL...
> **CAPTION:** (IT'S ACTUALLY A VERY NICE ISLAND. THE SKULL IS JUST DECORATIVE.)

**Result:** Ferry Pass. Sets `CAP_M04_DONE` (CAP-C4 opens). `ALIGN` +10 or -10.

---

### CAP-M05: "Into the Cancelled Issue"
**Type:** Main
**Where:** Halftone Harbor → The Cancelled Issue (dungeon)   **Trigger:** After CAP-C4   **Needs:** `CAP_SEAL_4`
**Reward:** Gilded Ink x3 (choice), Admin Null's Keycard, flag `CAP_M05_DONE`, `ALIGN` ±10

> **CAPTION:** HALFTONE HARBOR. 11:59 P.M.
> **CAPTION:** THE DOCKS ARE QUIET. TOO QUIET. EXCEPT FOR THAT SEAGULL. HE'S VERY LOUD.
> **QUEEN MAYHEM:** The old printing plant. "The Cancelled Issue." I used it as a lair, ages ago.
> **QUEEN MAYHEM:** Terrible acoustics. Lovely trap doors. Null's down there, darling. I'd bet my crown.
> **SAGE:** Plot twist! I'm here too!
> *(Sage drops from a cargo crane and lands badly. They pretend it was on purpose.)*

**If `INTERLUDE_1_DONE` is not set:**
> **SAGE:** {PLAYER}! I heard there's a Taleshard thief. I'm gonna catch him first. Obviously.
> **SAGE:** You can come too. As my sidekick. Every hero needs a sidekick.
> **{PLAYER} chooses:**
> - "YOU'RE the sidekick." → **SAGE:** "Ha! We'll see who gets the cool theme music!"
> - "Let's just stop him together." → **SAGE:** "...Fine. Together. But I'm narrating."
> **CAPTION:** NO YOU'RE NOT.
> **SAGE:** Who said that?!

**If `INTERLUDE_1_DONE` is set but not `INTERLUDE_2_DONE`:**
> **SAGE:** ...Hey. Yeah, I'm here. Don't make it weird.
> **SAGE:** {RIVAL_STARTER}'s all better. I just... I need to win something. Okay?
> **SAGE:** I'm taking the east side. You take the west. Don't get erased.

**If `INTERLUDE_2_DONE` is set:**
> **SAGE:** Partner! Team-up issue! I always wanted to do a team-up issue!
> **SAGE:** After the Blank Village thing, I'm not letting you go into a lair alone.
> **SAGE:** I'll hold off the grunts at the door. You go get that monocle guy.

> *(Inside: rolling presses, giant paper rolls, catwalks, and ink vats of Blackout Ink. Puzzle: ride conveyor belts and stamp "PRINT" or "CANCEL" on doors to open the right path.)*
> **CAPTION:** THE CANCELLED ISSUE. WHERE STORIES WENT WHEN NOBODY WANTED THEM.
> **REDACTOR GRUNT (route 1):** Halt! Password? ...That's not the password. The password is "halt."
> **BATTLE:** Redactor Grunt (Pebblox, Gigglet; A Lv 18 / B Lv 32 / C Lv 46 Gemfist, Cackleyena)
> **REDACTOR GRUNT GARY:** Not you again! I'm still mad about the pizza!
> **BATTLE:** Redactor Grunt Gary (Gemfist; A Lv 19 / B Lv 33 / C Lv 47)
> **GARY (if you win):** Okay. Real talk. The boss isn't evil. He's just... really, really tired of being ignored.

> *(The Press Room. Cages along the wall hold six Gigglets and two Pebblox, glum and grey. A vault door hums at the far end.)*
> **CAPTION:** A CHOICE! THE KIND HEROES AND VILLAINS ARE MADE OF!
> *(Two switches. One opens the cages. One opens Null's treasure vault. A timer starts: only one before the guards return.)*
> **{PLAYER} chooses:**
> - "Free the Echoes!" → `ALIGN +10`
>   *(The cages open. The Gigglets giggle with joy. The Pebblox bump their rocky fists against {PLAYER}'s hand.)*
>   **CAPTION:** THE EIGHT FREED ECHOES SCATTER... AND THREE OF THEM SHOW YOU A SECRET SHORTCUT!
>   *(The freed Echoes become catchable later on Mayhem Isle with their Redemption bars already half full.)*
> - "Grab the treasure!" → `ALIGN -10`, gets **Gilded Ink x3**
>   *(The vault pops. Shiny Ink bottles. The caged Echoes watch sadly.)*
>   **CAPTION:** OUR HERO GRABS THE LOOT. THE ECHOES ARE FREED LATER BY QUEEN MAYHEM'S STUDENTS.
>   **CAPTION:** (THE CAPTION WOULD LIKE TO SAY IT IS NOT JUDGING. IT IS JUDGING A LITTLE.)

> *(The top floor. A throne made of stacked newspapers. Admin Null turns slowly in a swivel chair.)*
> **ADMIN NULL:** Ah. The Echoweaver. You've come at last. Sit. This will take a while.
> **ADMIN NULL:** Every villain deserves a full monologue. Mine has forty-three pages.
> **ADMIN NULL:** Page one. The rain fell on the night I was born, and my mother said—
> **{PLAYER} chooses:**
> - "Where's the Taleshard?" *(interrupt)* → **NULL:** "INTERRUPTED. AGAIN. Fine! Let's skip to the part where I WIN!"
> - *(Say nothing and let him talk.)* → **NULL:** "...You're listening? Nobody... ahem. Page two can wait. Defend yourself!" *(sets `CAP_NULL_LISTENED_1`)*
> **BATTLE:** Admin Null
> - Tier A: Gigglet Lv 20, Pebblox Lv 21, Cackleyena Lv 22
> - Tier B: Cackleyena Lv 34, Gemfist Lv 35, Gadgebat Lv 34, Jestrix Lv 36
> - Tier C: Jestrix Lv 48, Gemfist Lv 48, Cowlord Lv 49, Titanox Lv 49, Chaosjest Lv 50
> **NULL (if you win):** Impossible! I had a fourth act!
> **NULL (if you lose):** And THAT is why you let a villain finish. Now. Page three...
> **NULL (after the win):** Very well. You beat me here. But here is not where it ends.
> **NULL:** The Blackout Beam is finished. It's aboard the Sentinel, powered by the Taleshard itself.
> **NULL:** At dawn it fires, and Capeworth goes silent. Forever. Ta-ta!
> *(He yanks a lever. A teleporter flashes, and he's gone. His Keycard falls to the floor.)*
> **SAGE (running in):** Did I miss it? I missed it. I always miss the cool part!
> **SAGE:** Wait, is that a keycard? Plot twist! We can follow him!
> **QUEEN MAYHEM (over the Pageturner):** That's a Sentinel Keycard, darling. Take it to Steele. Now.

**Result:** Admin Null's Keycard. Gilded Ink x3 if the treasure was taken. Sets `CAP_M05_DONE`. `ALIGN` +10 or -10.

---

### CAP-M06: "Watchtower Down"
**Type:** Main (Realm climax)
**Where:** Steele Tower → The Sentinel   **Trigger:** Show the Keycard to Commissioner Steele   **Needs:** `CAP_M05_DONE`
**Reward:** **Valor Taleshard** recovered, **Valor Taleshard Echo** (key item), Master Ink x1, flags `CAP_SHARD`, `SHARDS +1`, `CAP_M06_DONE`, `ALIGN` ±15

> **STEELE:** A Sentinel Keycard. Good work. By the book, I should send a squad.
> **STEELE:** But the teleporter only takes one Echoweaver and their team. So. You're the squad.
> **STEELE:** One more thing. Up there, you'll meet the guardians. Aegisor and Malefax.
> **STEELE:** If the Taleshard's gone, they'll be weak. Help them, and they'll remember you.
> *(The teleporter hums. Lights spin. {PLAYER} appears in a silver hallway full of stars.)*
> **CAPTION:** THE SENTINEL. 22,000 MILES ABOVE CAPEWORTH.
> **CAPTION:** (THE CAPTION IS NOT SURE ABOUT THE MILES. IT'S VERY HIGH. IT'S IN SPACE.)

> *(Dungeon: the Sentinel. Gravity panels flip the player onto walls and ceilings. Three Redactor grunts guard the Beam's power lines.)*
> **REDACTOR GRUNT (Sentinel 1):** I've never been to space! I don't like it! It's pointy!
> **BATTLE:** Redactor Grunt (Gigglet x2; A Lv 21 / B Lv 35 / C Lv 48 Jestrix x2)
> **REDACTOR GRUNT (Sentinel 2):** If we blank the city, what do we do on weekends?
> **BATTLE:** Redactor Grunt (Pebblox, Tinkerbeetle; A Lv 21 / B Lv 35 / C Lv 48 Gemfist, Armorantle)
> **REDACTOR GRUNT GARY:** Last time, I promise! After this I'm quitting to open a pizza place!
> **BATTLE:** Redactor Grunt Gary (Gemfist; A Lv 22 / B Lv 36 / C Lv 49 Titanox)
> **GARY (if you win):** Hey... if you see the boss... let him talk, okay? Just once.

> *(The Sovereigns' Hall. Two huge statues flank an empty pedestal: a golden lion-knight with a cape of light, and an iron-masked overlord in a green hooded cloak. Both are cracked and flickering pale white.)*
> **AEGISOR:** *(a voice like a trumpet, very faint)* ...An Echoweaver. Hear me.
> **MALEFAX:** *(a voice like a cold drum)* ...Hear US. It speaks for me too, the show-off.
> **AEGISOR:** The thief took our Taleshard. Without it, we are only stone.
> **MALEFAX:** Every hero needs a villain. Every villain needs a hero. Without the story, we are nothing.
> **MALEFAX:** I have waited a thousand issues to defeat this lion. I will NOT let a little man with a monocle do it first.
> **AEGISOR:** Go. The Beam is at the top. Save the city.
> **MALEFAX:** ...And save it with STYLE.

> *(The Observation Deck. A huge cannon points down at Capeworth. The red Valor Taleshard glows inside it. Dawn light creeps over the planet's edge.)*
> **ADMIN NULL:** You followed me. To SPACE. That's commitment. I respect it. I hate it, but I respect it.
> **ADMIN NULL:** In four minutes the Beam fires and Capeworth goes blank. And then... silence.
> **ADMIN NULL:** No more "MEANWHILE." No more tubas. No more people talking over me.

**If `CAP_NULL_LISTENED_1` is set:**
> **ADMIN NULL:** You. You listened before. Two whole pages. Why?
> **{PLAYER} chooses:**
> - "Everyone deserves to be heard." → **NULL:** "...Don't. Don't be nice to me. It ruins the scene."
> - "I was just being polite." → **NULL:** "Polite! Ha! Politeness is how they get you!"

> **ADMIN NULL:** Enough! The final battle! And this time, I monologue DURING it!
> **BATTLE:** Admin Null (final). *Special rule: each turn, Null starts a line of monologue. Defeating one of his Echoes interrupts him.*
> - Tier A: Cackleyena Lv 24, Gemfist Lv 24, Gadgebat Lv 24, Jestrix Lv 26
> - Tier B: Jestrix Lv 38, Gemfist Lv 38, Vigilbat Lv 38, Armorantle Lv 38, Titanox Lv 40
> - Tier C: Chaosjest Lv 51, Titanox Lv 51, Cowlord Lv 51, Repulsor Lv 51, Symbiax Lv 52, Harlequeen Lv 53
> **NULL (turn lines):** "When I was six..." / "...my birthday party..." / "...nobody came, because..." / "...it was the same day as the Hero Day Parade!"
> **NULL (if you win):** No. No, no, no! Not before the ending!
> **NULL (if you lose):** You see? Even in space, nobody can stop a proper monologue.

> *(The Beam sparks and sputters. The Taleshard pops loose and floats. {PLAYER} grabs it. The Sentinel shudders. A panel gives way, and Null slides toward an open airlock hatch, clinging to a railing.)*
> **ADMIN NULL:** Ah. Hm. This is the part where the villain falls dramatically, isn't it.
> **CAPTION:** QUICK! WHAT DOES OUR HERO DO?!
> **{PLAYER} chooses:**
> - "Grab my hand, Null!" *(rescue him)* → `ALIGN +15`
>   *(The player hauls him back. The hatch slams shut. Null sits on the floor, monocle crooked.)*
>   **ADMIN NULL:** You saved me. Even after... all of this.
> - "Villains always lose. Bye." *(let the auto-hatch catch him, and walk away)* → `ALIGN -15`
>   *(The safety hatch closes on its own. Null is stuck, safe and furious, in the airlock.)*
>   **ADMIN NULL (muffled):** That's IT? No final words? I had final words prepared!
>   *(The player can tap the airlock window. Null sighs and keeps talking. The scene continues either way.)*

> **ADMIN NULL:** ...May I finish? The monologue. Just once. Nobody has ever let me finish.
> **{PLAYER} chooses:**
> - "Go ahead. I'm listening." → *(sets `CAP_NULL_HEARD`)*
>   **NULL:** I was the youngest of eleven. Eleven! Do you know how loud dinner was?
>   **NULL:** Every time I spoke, someone talked over me. My sisters. My brothers. The dog.
>   **NULL:** So I started making speeches. Big, dramatic ones. I thought, if I'm loud enough...
>   **NULL:** But the bigger my speeches got, the faster people stopped listening.
>   **NULL:** Then a man in a white suit found me. He said, "In a blank world, no one interrupts."
>   **NULL:** He said he'd ~~listen~~... No. He never listened either. He just gave orders.
>   **NULL:** ...That's the end. It's shorter than forty-three pages. Turns out most of it was filler.
>   **NULL:** Thank you, Echoweaver. You're the first person who ever let me get to the end.
> - "Tell it to Commissioner Steele." → **NULL:** "Of course. Of course. Story of my life. Which you'll never hear."

> *(The Taleshard glows. Light pours down the hall. The two statues crack open, and Aegisor and Malefax step out, whole and shining.)*
> **AEGISOR:** The Valor Taleshard is home. Capeworth breathes again!
> **MALEFAX:** Yes, yes. Very heroic. I suppose I must thank you. *(cough)* Thank... you.
> **MALEFAX:** That was painful. Never make me do that again.
> *(Far below, the Valor Signal blazes red. Every blank cape in the city fills back in with color.)*
> **AEGISOR:** Echoweaver. Take this. It is a Taleshard Echo: a copy of our heart story, made of light.
> **MALEFAX:** The real shard stays here, where it belongs. The Echo goes with you.
> **AEGISOR:** An Echo of yours may hold it. Some Echoes grow strong from such things.
> **MALEFAX:** The rock-fisted ones. The Pebblox. They collect them. It's a whole thing.
> **AEGISOR:** When you have proven yourself in all four of our city's Chapter Halls, return.
> **MALEFAX:** Then we shall see what you are truly made of. Hero... or otherwise.
> *(They fade back into their pedestals, now glowing gold and green instead of white.)*

**If `ALIGN` ≥ +30:**
> **AEGISOR:** You walk the hero's road. I am proud.
> **MALEFAX:** Ugh. Another goody-goody. Still... you'd make a magnificent rival.

**If `ALIGN` ≤ -30:**
> **MALEFAX:** Oh, I like this one. A little crooked. A little bold.
> **AEGISOR:** Do not listen to him, Echoweaver. A crooked road can always bend back.

> *(Teleport back to Steele Tower. Null is led away by Bree, but he waves.)*

**If `CAP_NULL_HEARD` is set:**
> **ADMIN NULL:** Echoweaver! When this is over, I may write a memoir. Short. Very short.
> **ADMIN NULL:** And I'll let other people talk at my book signing. Some of the time.
> *(Sets `CAP_NULL_REFORMING`: in the Cutting Room rematch, Null's lines are softer, and after Interlude III he becomes a librarian's assistant at the Glint Museum, see CAP-N.)*

> **STEELE:** The Taleshard's home, the Signal's lit, and nobody fell out of space. By the book.
> **STEELE:** Capeworth owes you. Here. A Master Ink. Use it on something that matters.
> **STEELE:** And when you've got all the Seals in every Realm... I'll see you at the Grand Anthology.
> **STEELE:** I'm the Realm Champion here. And I don't go easy. It's not in the procedure.
> **CAPTION:** THE END...?
> **CAPTION:** NO. JUST THE END OF THIS ISSUE. TO BE CONTINUED!

**Result:** Valor Taleshard recovered. Gets Valor Taleshard Echo and Master Ink. Sets `CAP_SHARD`, `SHARDS +1`, `CAP_M06_DONE`. `ALIGN` +15 or -15. If `SHARDS` now equals 2, 4 or 6, the next Interlude triggers on the next Rift trip home.

---

## 7. Sage appearances

### CAP-M07: "Plot Twist on the Bridge" (Sage battle)
**Type:** Main (rival)
**Where:** Speech Bubble Bridge   **Trigger:** First time crossing the bridge after `CAP_SEAL_1`   **Needs:** `CAP_SEAL_1`
**Reward:** 800 coins (Tier A) / 2,400 (B) / 4,000 (C), flag `CAP_SAGE_1`

> **CAPTION:** SUDDENLY! A WILD RIVAL APPEARS!
> **SAGE:** Plot twist! Bet you didn't expect to see me here, huh, Sprinkles?
> **SAGE:** That's your new nickname. Because you're sweet but small. Don't fight it.

**If Capeworth is Sage's first visit too (`SHARDS` = 0):**
> **SAGE:** This place is SO cool. Everything goes KA-BOOM when you bump into it.
> **SAGE:** I bumped into a mailbox and it said *KLANG!* in giant letters. Best day ever.

**If `INTERLUDE_1_DONE` is set:**
> **SAGE:** ...So. You saw. With {RIVAL_STARTER}. And Lexa.
> **SAGE:** I don't want to talk about it. I want to battle. That's how I talk now.

> **SAGE:** Heroes here give speeches before fights. So here's mine!
> **SAGE:** "I, Sage, the coolest Echoweaver in six Realms, will now beat my best friend!"
> **SAGE:** ...It sounded better in my head. BATTLE!
> **BATTLE:** Rival Sage
> - Tier A: Tinkerbeetle Lv 11, Webbit Lv 11, {RIVAL_STARTER} (stage 1 or 2) Lv 14
> - Tier B: Rivetle Lv 28, Swingling Lv 28, Gemfist Lv 29, {RIVAL_STARTER} (stage 3) Lv 32
> - Tier C: Armorantle Lv 43, Arachnero Lv 43, Gemfist Lv 44, Vigilbat Lv 43, {RIVAL_STARTER} (stage 4) Lv 47
> **SAGE (if you win):** Okay. OKAY. You win this issue. But I've got a big sequel coming.
> **SAGE (if you lose):** Ha! See? That's what a main character looks like!
> **SAGE (after):** Heard some Redactor creep is stealing capes. I'm gonna find him first.
> **SAGE:** Then everybody will know my name. Not "Lexa's little sibling." MY name.
> *(Sage runs off. A caption follows them.)*
> **CAPTION:** OUR RIVAL RUNS OFF INTO THE SUNSET. IT'S 2 P.M. THE SUNSET IS METAPHORICAL.

**Result:** Coins by tier. Sets `CAP_SAGE_1`.

The second Sage appearance is inside CAP-M05.

---

## 8. Lexa cameo

### CAP-M08: "A Figure on the Gargoyle"
**Type:** Main (cameo)
**Where:** Rooftop Run, at night   **Trigger:** First night visit to Rooftop Run after `CAP_SEAL_2`   **Needs:** `CAP_SEAL_2`
**Reward:** none (sets `CAP_LEXA_SEEN`)

> **CAPTION:** MIDNIGHT. RAIN. THE KIND OF NIGHT THAT HAS A SOUNDTRACK.
> *(A tall figure stands on a stone gargoyle, coat moving in the wind. She doesn't turn around.)*
> **LEXA:** You climbed all this way to look at me. Or to look at the city?
> **LEXA:** Capes are just cloth. People here forget that.
> **LEXA:** The cape doesn't make anyone brave. It just makes them easier to spot.
> **{PLAYER} chooses:**
> - "Who are you?" → **LEXA:** "Someone who's walked these roofs before you."
> - "Are you a hero or a villain?" → **LEXA:** "...I'm the Champion. Some days that's both."
> **LEXA:** Keep an eye on Sage. They think they have something to prove.
> **LEXA:** They don't. Don't tell them I said that.
> *(Lightning flashes. The gargoyle is empty. Only a single wet footprint is left.)*
> **CAPTION:** WHO WAS THAT MYSTERIOUS STRANGER?
> **CAPTION:** (IT WAS LEXA. THE CAPTION KNOWS. THE CAPTION IS NOT ALLOWED TO SAY.)

---

## 9. The Chapter Masters

Seals are earned in order: Valor, Roost, Spark, Mayhem.

### CAP-C1: Captain Valor, "The Blank Cape"
**Type:** Chapter Master (Cape)
**Where:** The Valor Dome, Splash Page Plaza   **Trigger:** Enter the Dome   **Needs:** `CAP_M01_DONE`
**Reward:** **Valor Seal**, TM-style move scroll *Rally Cry* (Cape), 1,200 / 3,600 / 6,000 coins. Flag `CAP_SEAL_1`, `SEALS +1`

**Personal story:** Captain Valor is the city's oldest hero. The Redactors blanked his famous cape into white paper, and now he won't come out of his dressing room. He says a hero without a cape is "just a guy in tights."

> *(The Dome is huge and empty. Spotlights point at nothing. A sign on a door: "CAPTAIN VALOR. DO NOT DISTURB. SERIOUSLY.")*
> **FAN (kid at the door):** The Captain won't come out. He's been in there three days.
> **FAN:** I brought him a get-well card. It's got glitter. Glitter fixes everything.
> *(Knock on the door.)*
> **CAPTAIN VALOR (behind the door):** Go away, citizen! The Captain is... resting! Heroically!
> **CAPTAIN VALOR:** Oh, who am I kidding. Look at it. LOOK AT IT.
> *(The door opens. A big, broad, grey-haired man in a red suit holds up a blank white cape.)*
> **CAPTAIN VALOR:** Forty years I wore this cape. Saved the city two hundred times. Two hundred and four.
> **CAPTAIN VALOR:** And now it's blank. Without the cape, who am I? Just a guy in tights!
> **{PLAYER} chooses:**
> - "You're still Captain Valor!" → **VALOR:** "Easy for you to say! You have... a regular shirt!"
> - "Can we fix it?" → **VALOR:** "Fix it? ...Can we?"
> **FAN:** Captain! I made you a card! It says "My hero" on it.
> *(The kid hands over the card. On it is a crayon drawing of Captain Valor helping an old lady carry groceries. He is not wearing a cape in the drawing.)*
> **CAPTAIN VALOR:** ...I'm not wearing the cape in this.
> **FAN:** That's the day you helped my grandma! You'd taken the cape off so it wouldn't get in the eggs.
> **CAPTAIN VALOR:** I... remember that. Twelve eggs. Not one cracked.
> *(He looks at the blank cape, then at the card. He stands up straight. Very straight.)*
> **CAPTAIN VALOR:** Stand tall, citizen! The cape never made the hero. The hero made the cape!
> *(The blank cape glows. Color rushes back into it from the hem up.)*
> **CAPTION:** AND THAT, FOLKS, IS HOW YOU UN-ERASE A HERO.
> **CAPTAIN VALOR:** Echoweaver! You helped me remember who I am. Now let me show you!
> **CAPTAIN VALOR:** Into the Dome! Stand tall! Stand proud! Stand... a little to the left, the light's better.
> **BATTLE:** Captain Valor
> - Tier A: Capup Lv 11, Webbit Lv 12, Capup Lv 14
> - Tier B: Valorpup Lv 28, Swingling Lv 28, Gadgebat Lv 29, Steelhound Lv 31
> - Tier C: Steelhound Lv 44, Arachnero Lv 44, Vigilbat Lv 45, Amazarach Lv 45, Skyguardian Lv 47
> **CAPTAIN VALOR (if you win):** Magnificent! A battle worthy of a double-page spread!
> **CAPTAIN VALOR (if you lose):** Chin up, citizen! Every hero gets knocked down. The getting up is the good part.
> **CAPTAIN VALOR (after):** The Valor Seal is yours. Wear it with pride. Or pin it on a backpack. Both count.
> **CAPTAIN VALOR:** Some heroes wear capes. Some wear socks. Both count, citizen!
> **CAPTAIN VALOR:** Oh, and a tip! The Hero Hotline booth outside. Answer it. Little deeds add up.

**Result:** Valor Seal. **Unlocks:** Climb (fire escapes and ladders). If the player already has Climb, they get 500 coins instead (the Seal still counts). Sets `CAP_SEAL_1`, `SEALS +1`.

---

### CAP-C2: The Nightjar, "The Lost Partner"
**Type:** Chapter Master (Shadow)
**Where:** The Roost (Old Clocktower), Gutter Alley   **Trigger:** Climb the Clocktower   **Needs:** `CAP_SEAL_1`, `CAP_M02_DONE`
**Reward:** **Roost Seal**, move scroll *Shadow Swoop* (Shadow), 1,500 / 4,000 / 6,500 coins. Flag `CAP_SEAL_2`, `SEALS +1`

**Personal story:** The Nightjar is the masked detective of Gutter Alley. They speak in very short sentences. Their partner, an old Vigilbat named Pip, has gone missing. The Nightjar is too proud to ask for help, so they "assign the case" to the player instead.

> *(The top of the Clocktower. Gears tick. A figure in a dark hooded cowl stands with their back to the door.)*
> **THE NIGHTJAR:** You're late.
> **{PLAYER} chooses:**
> - "We never set a time." → **NIGHTJAR:** "...Hm. Then you're early. Worse."
> - "Sorry!" → **NIGHTJAR:** "Don't be sorry. Be useful."
> **NIGHTJAR:** My partner is missing. Pip. Vigilbat. Old. Grumpy. Best partner in the city.
> **NIGHTJAR:** Gone two nights. I can't leave the Roost. The alley needs watching.
> **NIGHTJAR:** So. You find Pip. Then we battle.
> **NIGHTJAR:** Three clues. The night remembers. Follow them.

> *(Clue 1, the noodle stand: Chef Kwan.)*
> **CHEF KWAN:** The grumpy bat? Comes every night for one noodle. ONE. Leaves a tip, very polite.
> **CHEF KWAN:** Two nights ago, he flew off toward the old billboard. In a hurry.
> *(Clue 2, the Rooftop Run billboard: a scratched arrow points down into a drain.)*
> *(Clue 3, inside the drain: tiny Nightpip footprints and a grey feather of cape.)*
> **CAPTION:** DEEP IN THE STORM DRAINS, A FAMILIAR SHAPE HUDDLES IN THE DARK...
> *(Pip the Vigilbat sits on a pipe, wings wrapped around three tiny, shivering Nightpips.)*
> **CAPTION:** IT TURNS OUT GRUMPY OLD PIP WAS BABYSITTING.
> *(Rescue event: the player leads the three Nightpips out through rising rainwater. Pip follows.)*

> *(Back at the Roost.)*
> **NIGHTJAR:** Pip.
> *(Pip lands on the Nightjar's shoulder. The Nightjar's cowl hides it, but their voice shakes a little.)*
> **NIGHTJAR:** You found orphans. In the drains. And you didn't tell me.
> **NIGHTJAR:** ...Of course you didn't. You're me. Too proud to ask for help.
> **NIGHTJAR:** Echoweaver. You did a thing I couldn't. Thank you.
> **NIGHTJAR:** Short version: I'm grateful. Long version: let's battle.
> **BATTLE:** The Nightjar
> - Tier A: Nightpip Lv 13, Kunikit Lv 14, Gadgebat Lv 18
> - Tier B: Gadgebat Lv 30, Shinobix Lv 31, Chainfang Lv 31, Vigilbat Lv 33
> - Tier C: Vigilbat Lv 46, Kagetsune Lv 46, Chupacabrix Lv 47, Cowlord Lv 48, Duskwarden Lv 50
> **NIGHTJAR (if you win):** ...Good. Very good.
> **NIGHTJAR (if you lose):** Shadows are patient. Be patient too. Come back.
> **NIGHTJAR (after):** The Roost Seal. You've earned it.
> **NIGHTJAR:** A tip. Nightpips grow at night. Level 18, after dark.
> **NIGHTJAR:** Vigilbats grow by winning at night. Ten wins. The night trains them. It trained me.
> **NIGHTJAR:** And Robbie Rook downstairs. My old sidekick. He makes belts for Gadgebats.
> **NIGHTJAR:** Tell him I sent you. Don't tell him I said "sidekick." He hates it.
> *(Pip hoots. The three Nightpips are now living in the Roost. One can be Rescued and Inscribed here once per save.)*

**Result:** Roost Seal. **Unlocks:** Light (dark alleys and storm drains). If already known, 500 coins instead. Sets `CAP_SEAL_2`, `SEALS +1`. Neighboring Realms' roads open if this is the player's first Realm (per `GAME_DESIGN.md`).

---

### CAP-C3: Dr. Volta, "Restart the Spark"
**Type:** Chapter Master (Volt)
**Where:** Volta Labs, Sparkton   **Trigger:** After CAP-M03   **Needs:** `CAP_SEAL_2`, `CAP_M03_DONE`
**Reward:** **Spark Seal**, move scroll *Arc Lash* (Volt), 1,800 / 4,400 / 7,000 coins. Flag `CAP_SEAL_3`, `SEALS +1`

**Personal story:** Dr. Volta is a brilliant, jumpy inventor who wanted to be a superhero but "kept inventing instead of punching." The grunts flipped her main breaker and jammed it. To restart the lab, the player has to send power through three relay stations in the right order (a light puzzle). She's also afraid her inventions are "just gadgets," not heroics.

> **DR. VOLTA:** Okay! Okay okay okay. Generator room. Three relays. Red, yellow, blue.
> **DR. VOLTA:** Power them in the right order and ZAP, the lab comes back! Wrong order and... also ZAP.
> **DR. VOLTA:** A different, worse zap. Eureka-ish!
> *(Puzzle: each relay is labeled with a comic sound effect: KRAKOW (yellow), KA-BOOM (blue), BANG (red). A note on the wall reads: "Start small. Get louder. End with the biggest boom.")*
> *(Correct order: BANG (red), KRAKOW (yellow), KA-BOOM (blue). A wrong order gives a harmless *FZZT!* and resets. The lights flood on.)*
> **DR. VOLTA:** YES! YES! Do you hear that hum? That's the hum of SCIENCE!
> **DR. VOLTA:** You know, I always wanted to be a hero. Cape. Mask. Dramatic landings.
> **DR. VOLTA:** But every time trouble came, I was in here building something.
> **DR. VOLTA:** Is that... a hero? Or just a nerd with a wrench?
> **{PLAYER} chooses:**
> - "Your inventions save people. That's heroic." → **VOLTA:** "...Huh. Huh! I'm going to write that on the whiteboard."
> - "Can't you be both?" → **VOLTA:** "Both! A nerd hero! A hero nerd! Oh, I need a logo."
> **DR. VOLTA:** Now! Let's test your circuits! Charging up to... I'll say a big number. Lots of volts!
> **BATTLE:** Dr. Volta
> - Tier A: Tinkerbeetle Lv 15, Stitchit Lv 16, Rivetle Lv 18
> - Tier B: Rivetle Lv 32, Boltneck Lv 33, Dashadillo Lv 33, Armorantle Lv 35
> - Tier C: Armorantle Lv 48, Patchlem Lv 48, Spindash Lv 49, Repulsor Lv 49, Markomega Lv 51
> **DR. VOLTA (if you win):** Overloaded! Fried! Gloriously defeated! Write that down. No, I'll write it down.
> **DR. VOLTA (if you lose):** Ha! Science wins! Science always wins eventually. Try again!
> **DR. VOLTA (after):** The Spark Seal! It's conductive. Don't lick it.
> **DR. VOLTA:** Oh! My intern Ohmar needs help building an Arc Core. Rivetles love those.
> **DR. VOLTA:** And Max Thrust runs the test range next door. Armorantles need his Repulse Beam.
> **DR. VOLTA:** Two of my visiting Echoes, by the way, are from Hollowmere and Respawn Reach.
> **DR. VOLTA:** Pen pals! We trade research. And snacks. Mostly snacks.

**Result:** Spark Seal. **Unlocks:** Glide (cape-glide across rooftop gaps). If already known, 500 coins instead. Sets `CAP_SEAL_3`, `SEALS +1`.

---

### CAP-C4: Queen Mayhem, "The Framed Queen"
**Type:** Chapter Master (Mind)
**Where:** Mayhem Manor (Reform Academy), Mayhem Isle   **Trigger:** Take the ferry with the Ferry Pass   **Needs:** `CAP_SEAL_3`, `CAP_M04_DONE`
**Reward:** **Mayhem Seal**, move scroll *Mind Games* (Mind), 2,000 / 4,800 / 7,500 coins. Flag `CAP_SEAL_4`, `SEALS +1`

**Personal story:** Queen Mayhem was the city's most famous villain. Years ago she gave it up and turned her lair into a Reform Academy for villain Echoes and villain wannabes. Now the whole city thinks she stole the Taleshard. The player must prove she was framed.

> *(Mayhem Manor: a purple mansion with a skull-shaped door knocker that says "Please wipe your feet." A tall woman in a crown and a black-and-red diamond gown pours tea.)*
> **QUEEN MAYHEM:** Well, well. Steele sent a child. How very... efficient of him.
> **QUEEN MAYHEM:** Sit, darling. Tea? It isn't poisoned. I gave that up along with world domination.
> **QUEEN MAYHEM:** Chaos is just creativity without a permission slip. These days I fill out the slip.
> **{PLAYER} chooses:**
> - "Did you steal the Taleshard?" → **MAYHEM:** "Straight to the point! I adore it. No, darling."
> - "I don't think you did it." → **MAYHEM:** "...Oh. Well. That's new. Thank you." *(she seems surprised)*

**If the player booed in CAP-M04 (`ALIGN` went -10 there):**
> **QUEEN MAYHEM:** I saw the news, you know. A certain someone booing in the crowd.
> **QUEEN MAYHEM:** Don't worry. I booed people for twenty years. I'm only a little offended.

> **QUEEN MAYHEM:** Show me this calling card. ...Ha! A forgery. And a bad one.
> **QUEEN MAYHEM:** My grin has three teeth on each side. This one has four. Amateurs.
> **QUEEN MAYHEM:** But the city won't take my word. You need proof. Find the forger.
> *(Investigation: the player talks to three Academy students. One, a nervous student named Pemberton, admits a grunt paid him to draw "Queen Mayhem's card." He has the grunt's receipt, signed "Gary, Redactor (Admin Null's team)." Pemberton is part of Mayhem's school.)*
> **PEMBERTON:** I'm sorry! He said it was for a costume party! I like drawing! I didn't know!
> **{PLAYER} chooses:**
> - "It's okay. You told the truth." → **PEMBERTON:** "I did, didn't I? Is this... what reforming feels like?"
> - "You should tell the Queen yourself." → **PEMBERTON:** "Gulp. Okay. Okay. Brave face."
> **QUEEN MAYHEM:** Pemberton! You drew my card... with FOUR teeth?
> **QUEEN MAYHEM:** ...And then you confessed. Darling, that's the best thing you've done all term.
> **QUEEN MAYHEM:** Gold star. Also, detention. Both. Balance is everything.
> *(The player calls Steele on the Pageturner with the receipt. Queen Mayhem is cleared.)*
> **STEELE (Pageturner):** Receipt's real. Queen Mayhem is cleared. By the book. Tell her... I'm sorry.
> **QUEEN MAYHEM:** Steele said SORRY? Somebody write that down. Somebody frame it!
> **QUEEN MAYHEM:** Now. You cleared my name, so let me clear your schedule. A battle!
> **QUEEN MAYHEM:** I fight with my mind these days, darling. It's so much tidier.
> **BATTLE:** Queen Mayhem
> - Tier A: Gigglet Lv 17, Hootlet Lv 18, Cackleyena Lv 19, Gigglet Lv 18
> - Tier B: Cackleyena Lv 34, Strateowl Lv 35, Stackit Lv 35, Jestrix Lv 37
> - Tier C: Jestrix Lv 50, Wisdomhelm Lv 50, Combotron Lv 50, Chaosjest Lv 51, Harlequeen Lv 53
> **QUEEN MAYHEM (if you win):** Checkmate. Mine, I mean. Delicious.
> **QUEEN MAYHEM (if you lose):** Darling, losing is just winning that took a nap. Wake it up and come back.
> **QUEEN MAYHEM (after):** The Mayhem Seal. I designed it myself. Note the three teeth.
> **QUEEN MAYHEM:** A tip for your hyenas: Cackleyenas grow up by causing a fuss. Twenty-five status conditions.
> **QUEEN MAYHEM:** And a Jestrix needs a Wild Card. The Great Fanfare on the Boardwalk has one. Ask nicely.
> **QUEEN MAYHEM:** And Professor Ponder, my teacher, tutors Mind moves. Lovely for firebirds. Hint, hint.
> **QUEEN MAYHEM:** Now, go find Null. Halftone Harbor, the old printing plant. I'll meet you there.

**Result:** Mayhem Seal. **Unlocks:** Surf (harbor waters). If already known, 500 coins instead. Sets `CAP_SEAL_4`, `SEALS +1`. Starts CAP-M05. With all four Capeworth Seals, the Sovereign Trials can begin once the Crests are found.

---

## 10. Sovereign lore and Trials

### The legend (told by Gus Panelli at Back Issues comics, Splash Page Plaza)
> **GUS PANELLI:** Pull up a stool, kid. Mind the long boxes. Some of those are older than me.
> **GUS:** Long before Capeworth had buildings, it had two stories. Just two.
> **GUS:** One was about a golden lion who stood in front of everybody and said, "Not today."
> **GUS:** That was Aegisor. The Ultimate Hero. Shield on its chest, cape made of light.
> **GUS:** The other was about a masked overlord who wanted the whole world to kneel.
> **GUS:** That was Malefax. The Ultimate Villain. Green cloak. Iron mask. Big, big ego.
> **GUS:** They fought for a thousand issues. Neither one ever won for good.
> **GUS:** And here's the twist, kid. Neither one WANTED to win for good.
> **GUS:** A hero with no villain is just a person standing around. A villain with no hero? Bored stiff.
> **GUS:** So they made a deal. They'd guard the Valor Taleshard together, up in the sky.
> **GUS:** As long as they keep fighting, Capeworth keeps its stories. Weird way to be friends, huh?
> **GUS:** They say Aegisor tests if you can protect a city. Malefax tests if you can say no to power.
> **GUS:** Want to try? You'll need all four Seals and their Crests. Ask Steele about one.
> **GUS:** And the other... well. Villains hide their stuff in villain places. Think about it.

### CAP-S11: "The Shield of the City" (Aegisor's Crest)
**Type:** Sovereign (Crest quest)
**Where:** Steele Tower, then all over the city   **Trigger:** Talk to Steele with `CAP_SEAL_4` and `CAP_M06_DONE`   **Needs:** `CAP_SEAL_4`, `CAP_M06_DONE`
**Reward:** **Aegisor's Crest**, flag `CAP_CREST_AEGIS`

> **STEELE:** Aegisor's Crest. It's been in my desk drawer for thirty years.
> **STEELE:** By the book, I can only give it to someone who's protected this city. Every part of it.
> **STEELE:** Five districts. Five people who need help today. Find them.
*(The player completes five quick rescue scenes, one per area. Each is a two-box event.)*
1. **Splash Page Plaza:** a runaway hot-dog cart. *(Press A to grab the handle.)* **VENDOR:** "My weenies! My beautiful weenies! ...That came out wrong. Thank you!"
2. **Gutter Alley:** a power line sparking in a puddle. Rescue a Tinkerbeetle that's trying to fix it. **TINKERBEETLE:** *(happy beeps)*
3. **Sparkton:** a lab door jammed with a kid inside. **KID:** "I just wanted to see the robot! The robot was not friendly!"
4. **Halftone Harbor:** a crate swinging from a crane over a Pebblox. Catch the rope. *(The Pebblox's Redemption bar fills by a third, just from being saved.)*
5. **Mayhem Isle:** a lost Academy student on the Boardwalk. **STUDENT:** "I tried to rob a bank but I got lost and now I just want my mom."
> **STEELE:** Five for five. Here. It's heavy. It's supposed to be.
> **STEELE:** Take it to the Sentinel. And don't let the city fall. That's not a figure of speech up there.

### CAP-S12: "The Villain's Vault" (Malefax's Crest)
**Type:** Sovereign (Crest quest)
**Where:** Mayhem Manor, then The Cancelled Issue   **Trigger:** Talk to Queen Mayhem with `CAP_SEAL_4` and `CAP_M06_DONE`   **Needs:** `CAP_SEAL_4`, `CAP_M06_DONE`
**Reward:** **Malefax's Crest**, flag `CAP_CREST_MALE`

> **QUEEN MAYHEM:** Malefax's Crest? Oh, darling. I stole it. Years ago. Best heist of my career.
> **QUEEN MAYHEM:** Then I hid it in the Cancelled Issue, behind a riddle. Back when I loved riddles.
> **QUEEN MAYHEM:** I still love riddles. I just don't trap people with them anymore.
> **QUEEN MAYHEM:** Answer my three riddles, and I'll tell you which door. Ready?
> **Riddle 1:** "I have a face and two hands, but I never wave hello." → **A clock.** *(Wrong answers: "A villain," "A mime.")*
> **Riddle 2:** "The more of me you take, the more you leave behind." → **Footsteps.**
> **Riddle 3:** "A hero gives me away. A villain keeps me. I am worth the most when shared." → **Credit.**
> **QUEEN MAYHEM:** Clever thing. The Crest is behind the press marked "VOLUME ONE." Bring a flashlight.
*(In the dungeon's sealed back room, the Crest sits on a velvet pillow under a sign: "IF YOU ARE READING THIS, I AM VERY IMPRESSED. LOVE, Q.M.")*
> *(Choice:)* There's also a pile of Mayhem's old loot here: gold-painted bricks and a fake crown.
> - "Just the Crest." → `ALIGN +5`
> - "Pocket the fake crown too." → `ALIGN -5`, gets the **Fake Crown** (a key item: wearing it makes Mayhem Isle NPCs bow as a joke)

---

### CAP-T1: Trial of Aegisor, "The Falling City"
**Type:** Sovereign Trial
**Where:** The Sentinel, Sovereigns' Hall   **Trigger:** Bring Aegisor's Crest to the golden pedestal   **Needs:** `CAP_SEAL_4`, `CAP_CREST_AEGIS`
**Reward:** **Pact with Aegisor** (joins at Lv 60), flag `CAP_PACT_AEGISOR`, `PACTS` +1

**Special rule:** A **City Meter** (100) shows on screen. A shard of a model city falls each turn from Aegisor's sky. At the end of every turn, the City Meter drops by 10. Each time the player hits with a **Cape or Radiant move**, or uses a "Protect"-style move, they catch the debris and the meter goes back up by 10 instead. If the City Meter reaches 0, the Trial is lost. Win by bringing Aegisor's HP to zero while the City Meter is above 0.

> *(The golden statue's eyes open. It steps down. Its cape of light fills the hall.)*
> **AEGISOR:** You bring my Crest. You have protected every corner of the city.
> **AEGISOR:** But can you protect it while you fight? Most heroes forget the city behind them.
> **AEGISOR:** Strike me if you can. But never let the city fall.
> **BATTLE:** Aegisor (Cape/Radiant, Lv 60). *City Meter active.*
> **AEGISOR (City Meter at 50):** The skyline trembles, Echoweaver. Remember why you fight!
> **AEGISOR (City Meter at 20):** Do you hear them? The people below? Choose: the win, or the city?
> **AEGISOR (if you win):** You struck true and you never forgot the people. That is a hero.
> **AEGISOR (if the City Meter falls):** The city fell, and so the victory means nothing. Rise. Try again.
> **AEGISOR (Pact):** I will stand beside you, as I have stood before this city.
> **AEGISOR:** And should Malefax ever join you too... well. We shall see who shines brighter.
> *(The Pact is signed. Aegisor joins at Lv 60.)*

**Result:** Pact with Aegisor. Sets `CAP_PACT_AEGISOR`.

---

### CAP-T2: Trial of Malefax, "The Offer"
**Type:** Sovereign Trial
**Where:** The Sentinel, Sovereigns' Hall   **Trigger:** Bring Malefax's Crest to the green pedestal   **Needs:** `CAP_SEAL_4`, `CAP_CREST_MALE`
**Reward:** **Pact with Malefax** (joins at Lv 60), flag `CAP_PACT_MALEFAX`, `PACTS` +1

**Special rule:** A **Hero Gauge** (0 to 100) shows on screen. It starts at **50 + (`ALIGN` ÷ 2)**, so a full Hero starts at 100 and a full Villain at 0. Every 2 turns, Malefax makes an **Offer** that would help you win (heal your team, skip its turn, give you a free critical hit). Accept and the Gauge drops by 25. Refuse and it rises by 15. Win the battle with the Gauge at **50 or higher**. (Villain-aligned players can still win: they just have to refuse more offers.) The battle's result does not change `ALIGN`.

> *(The iron-masked statue rises. Green sorcery crackles in its gauntlets.)*
> **MALEFAX:** At last. Someone who knows where I keep my things. Did Mayhem send you? Of course she did.
> **MALEFAX:** I do not test strength, Echoweaver. Strength is cheap. I test what you do with it.
> **MALEFAX:** I will offer you power. Easy power. And you will want it. Everyone wants it.
> **MALEFAX:** Let us see if you are the kind who says no.
> **BATTLE:** Malefax (Cape/Shadow, Lv 60). *Hero Gauge active.*
> **MALEFAX (Offer 1):** I could heal your whole team. Right now. Just say yes.
> **MALEFAX (Offer 2):** Let me skip my turn. A gift. What could it hurt?
> **MALEFAX (Offer 3):** Your next strike will land perfectly. Take it. No one will ever know.
> **MALEFAX (Offer 4):** I'll tell you a secret, Echoweaver. Aegisor cheats at cards. Want to know how?
> **MALEFAX (if refused):** ...Refused. Annoying. And... interesting.
> **MALEFAX (if accepted):** Ha! So easy! You'll make a fine villain one day.
> **MALEFAX (if you win, Gauge 50+):** You won. And you did it without my help. That is the worst thing you could have done to me.
> **MALEFAX:** ...Which means you deserve me. Ugh. Fine. The Pact.
> **MALEFAX (if you win, Gauge below 50):** You won with my help. That is MY victory, not yours. Again!
> **MALEFAX (if you lose):** Defeated. By me. As expected. Come back when you're more interesting.
> **MALEFAX (Pact):** I shall join you. Do not expect me to be nice. I'll be loyal. That's different.
> *(The Pact is signed. Malefax joins at Lv 60.)*

**If both Pacts are made:**
> **AEGISOR:** So. We march together now, old foe.
> **MALEFAX:** Don't call me "old." And stay out of my half of the Lorebook.
> **AEGISOR:** In battle, side by side, we will both Awaken. Crisis and Doomsday, together.
> **MALEFAX:** Finally. Something worth fighting for. Besides you.

**Result:** Pact with Malefax. Sets `CAP_PACT_MALEFAX`. With both Pacts, Aegisor (Crisis Form) and Malefax (Doomsday Form) can Awaken in battle when both are in the party.

---

## 11. Paragon Egg quest

### CAP-P: "Rise from the Ashes"
**Type:** Paragon
**Where:** Phoenix Point lighthouse, Mayhem Isle, then all five districts   **Trigger:** Talk to Ember Okafor at Phoenix Point   **Needs:** `CAP_SEAL_2` (the Mayhem Isle ferry also runs to Phoenix Point after the Roost Seal)
**Reward:** **Paragon Egg (Cindrel)**, flag `CAP_EGG`. (One Cindrel Egg per save file. Every Realm's Paragon Egg is its own reward, so a player can earn all eight in one save, including both Capeworth Paragons, Cindrel and Calmlet.)

**Story:** Ember Okafor is a retired heroine who once had a firebird partner. The firebird got so strong it frightened everyone, even Ember. It flew into the sun to keep everyone safe and left behind one ember. Ember has kept it warm in the lighthouse lamp for twenty years, but it won't hatch. "A firebird hatches when it feels the city is safe to love it again."

> *(Phoenix Point. An old lighthouse with a flickering orange light. A woman with silver braids and a scarred leather jacket sits on the steps.)*
> **EMBER OKAFOR:** Careful on the rocks. The gulls here are villains. Every one of them.
> **EMBER:** You're the Echoweaver who's been fixing capes all over town. I've heard.
> **EMBER:** I'm Ember. Used to fly with a firebird. The brightest thing you ever saw.
> **EMBER:** But she got too bright. Too strong. People got scared. I got scared.
> **EMBER:** So she flew up into the sun. To keep us all safe. And she left me this.
> *(Inside the lighthouse lamp, a tiny glowing egg, red-gold, rests in a nest of old capes.)*
> **EMBER:** Twenty years, and it won't hatch. I think it's waiting.
> **EMBER:** Waiting for proof that this city won't be scared of something bright.
> **{PLAYER} chooses:**
> - "How do I prove it?" → **EMBER:** "Light the five Beacons. Old hero towers. One in each district."
> - "Maybe you have to stop being scared, too." → **EMBER:** "...Maybe. Light the Beacons first. Then we'll talk about me."
> **EMBER:** Each Beacon needs a spark, and a person to say yes to it. Go on. I'll keep the egg warm.

**The five Beacons:**
1. **Splash Page Plaza Beacon** (top of the Valor Dome). Captain Valor must agree to light it.
   > **CAPTAIN VALOR:** A firebird? The one that scared the whole city twenty years ago?
   > **CAPTAIN VALOR:** ...I was scared too. I was wrong to be. Stand tall, citizen. Light it!
2. **Gutter Alley Beacon** (the Clocktower). The Nightjar lights it with no words, then says:
   > **NIGHTJAR:** Everyone's afraid of the dark. Some of us are afraid of the light. Both pass.
3. **Sparkton Beacon** (Volta Labs roof). The Beacon's fuse is broken. Solve a short wire puzzle.
   > **DR. VOLTA:** A bright thing that scares people? Darling, that's every invention ever. Light her up!
4. **Halftone Harbor Beacon** (an old crane). A crane operator, Big Lou, refuses at first.
   > **BIG LOU:** That bird melted my lunchbox in '06! ...Okay, it was a cheap lunchbox. Fine. Light it.
5. **Mayhem Isle Beacon** (the Manor tower).
   > **QUEEN MAYHEM:** You want ME to welcome something powerful and scary? Darling, that's my whole brand.
   > **QUEEN MAYHEM:** Everyone deserves a second chance. Even fire. ESPECIALLY fire.
*(Each lit Beacon shoots a ribbon of flame into the sky. From the city, the five ribbons draw a giant bird shape over Capeworth at night.)*

> *(Back at Phoenix Point, at night. The firebird shape glows in the sky.)*
> **EMBER:** Look at that. The whole city lit a fire for her. Nobody's running.
> **EMBER:** I've been holding onto this egg like holding my breath. Twenty years.
> **EMBER:** It's time I let go. Not because I'm scared of her. Because she deserves to fly with someone brave.
> *(The egg glows brighter. It rolls gently from the nest toward {PLAYER}.)*
> **EMBER:** It chose. Of course it chose you.
> **EMBER:** Keep it warm. Walk with it. Talk to it. It hatches when it trusts the world.
> **EMBER:** And Echoweaver? When it grows up, it may get very strong. Very bright.
> **EMBER:** Don't be scared of it. Just love it. That's the whole secret.
> **CAPTION:** AND SO, A NEW LEGEND BEGINS... AS AN EGG. ALL THE BEST ONES DO.

**Result:** Paragon Egg (hatches into **Cindrel**, Blaze, after 5,120 steps). Sets `CAP_EGG`.

**After it hatches (return to Ember):**
> **EMBER:** Look at those little closed eyes. She's dreaming already.
> **EMBER:** When she's grown into a Mindflare, she'll want to think. Teach her a Mind move.
> **EMBER:** Professor Ponder on Mayhem Isle tutors them. Then love her up. Max Bond. You'll see.


*Built in the game 2026-11-30 (`game/js/eggs.js`): Ember Okafor at Phoenix Point, the five Beacons (Valor, the Nightjar, Dr. Volta's wire puzzle, Big Lou, Queen Mayhem) and the Cindrel Egg (5,120 steps). Ember blesses a Mindflare, which then ascends after a win while it knows a Mind move. The egg system is in `game/js/eggs.js`: eggs ride in the bag, every step on the map warms them, and the hatching scene (wobble, crack, flash) gives a Lv 1 Paragon. Bag > Paragon Notes lists every egg quest and how far each egg has to go.*

---

### CAP-P2: "Keep Calm" (second Capeworth Paragon: the Calmlet line)
**Type:** Paragon
**Where:** Sparkton, the sealed Isolation Lab under Volta Labs, then Gutter Alley, Halftone Harbor and Rooftop Run   **Trigger:** Talk to Dr. Mira Serene at the Isolation Lab door after CAP-M03   **Needs:** `CAP_SEAL_2`, `CAP_M03_DONE`
**Reward:** **Paragon Egg (Calmlet)**, flag `CAP_EGG2`. One Calmlet Egg per save file. It does **not** count against any other Paragon Egg, so a player can raise both Capeworth Paragons, Cindrel and Calmlet, in the same save.

**Nod:** the gentle scientist whose anger turns him into an unstoppable giant, and every rage-born version that giant becomes. Original design: a gorilla scientist, no borrowed names, colors or costume.

**Story:** Dr. Mira Serene ran the Isolation Lab until an experiment with a Rage Isotope went wrong and her lab partner, a mild little gorilla Echo, grew into a giant every time it got upset. It smashed half of Sparkton, then sealed itself inside a containment egg so it could never hurt anyone again. The egg rattles whenever someone shouts nearby. "It doesn't need a cage. It needs someone who can stay calm with it."

> *(The Isolation Lab. Padded green walls, a cracked observation window, and a heavy egg in a steel cradle, humming.)*
> **DR. MIRA SERENE:** Shh. Quietly, please. It hears everything.
> **DR. SERENE:** That egg is my old partner. A sweet, nervous little gorilla. Clever as anyone in this building.
> **DR. SERENE:** And when it got angry, it got big. Then bigger. Then it stopped being able to stop.
> **DR. SERENE:** So it locked itself away. Its own idea. That's the saddest part.
> **{PLAYER} chooses:**
> - "Anger isn't a crime." → **DR. SERENE:** "No. But it needs somewhere safe to go. That's what I never built."
> - "Is it dangerous?" → **DR. SERENE:** "Everything strong is dangerous. That's why it needs someone steady."
> **DR. SERENE:** Prove the city can be calm around it. Four calm things. Then we'll see if it opens.

**The four Calm Trials:**
1. **Gutter Alley: the Shouting Match.** Two street gangs are yelling over a parking spot. Settle it without a battle (pick the calm answers, any loud answer restarts it).
2. **Halftone Harbor: the Long Wait.** Stand still on the pier for 3 in-game hours while Big Lou tells the same fishing story. Moving resets the clock.
3. **Rooftop Run: the Bully Battle.** A Challenger Echoweaver taunts between every turn. Win without using a single Brawl-type move.
4. **Capeworth Courthouse: Order in the Panel.** Judge Verity Gavelle asks the player to keep a rowdy courtroom quiet for one case. Reward: a **Gavel** (Verdicta's evolution item).
   > **JUDGE GAVELLE:** Order! ...Oh, you did it without me. Keep the gavel. You've earned it more than I have.

> *(Back in the Isolation Lab. The egg has stopped humming. A soft green light glows through a crack.)*
> **DR. SERENE:** Listen. Nothing. It's never been this quiet.
> **DR. SERENE:** It isn't angry anymore. It's waiting for someone.
> *(The egg rocks once, gently, toward {PLAYER}.)*
> **DR. SERENE:** Take it. Walk with it. Talk softly. When it grows, it will get angry sometimes. Everyone does.
> **DR. SERENE:** Don't fight the anger. Give it somewhere to go. That's the whole secret.
> **CAPTION:** SOME HEROES ARE BORN. THIS ONE HAD TO LEARN TO BREATHE FIRST.

**Result:** Paragon Egg (hatches into **Calmlet**, Mind, after 5,120 steps). Sets `CAP_EGG2`.

**After it hatches (return to Dr. Serene):** she gives the **Rage Isotope** (Ragerilla → Rampageon) once Calmlet has become a Ragerilla, and explains the many ways a Rampageon can turn out:
> **DR. SERENE:** At seventy it becomes what it's always been: a wild green giant. Wildwrath.
> **DR. SERENE:** But anger takes a lot of shapes. At night it gets sly and grey. Hold a Heat Core and it runs red-hot.
> **DR. SERENE:** Teach it to think while it trusts you completely, and you get the genius. Give it Judge Gavelle's gavel and a hero's heart, and it argues instead of smashing.
> **DR. SERENE:** Win a hundred battles and it could split the ground itself. Let it fall ten times and it learns it can't be kept down.
> **DR. SERENE:** And if it walks the villain's road long enough... it becomes a king. Please don't let it become a king.

| Rampageon becomes | How | Where to get what you need |
|---|---|---|
| Wildwrath (main) | Level 70 | none |
| Ashbrute | Level 70 at night | any night |
| Scorchbrute | Level 70 holding a Heat Core | Heat Core: Dr. Volta's shop in Sparkton after CAP-P2, 3,000 |
| Sagerilla | Level 70 with max Bond while it knows a Mind move | Professor Ponder's Mind tutor, CAP-E02 |
| Verdicta | Level 70 with Hero alignment holding a Gavel | Gavel: Calm Trial 4 (Judge Gavelle). More: Gavelle, 3,000 |
| Worldsunder | Level 75 after winning 100 battles | Battle counter shown in the Echo's summary |
| Gravewrath | Faint 10 times, then level up at midnight | Faint counter shown in the Echo's summary |
| Wrathking | Level 90 with Villain alignment | `ALIGN` ≤ -30 via the Mischief Board, CAP-S10 |


*Built in the game 2026-11-30 (`game/js/eggs.js`): Dr. Mira Serene in the Volta Labs lab, the four Calm Trials (the Shouting Match, the Long Wait, Rooftop Bully Brad with no Brawl moves, Judge Gavelle's panel, which gives the Gavel) and the Calmlet Egg (5,120 steps). She hands over the Rage Isotope once Calmlet is a Ragerilla.*

---

## 12. Side quests

### CAP-S01: "Sunny Side Up" (Sun Crystal)
**Type:** Side / Evolution item
**Where:** Rooftop Run, then Splash Page Plaza   **Trigger:** Talk to Solara Sunday at the Plaza fountain   **Needs:** `CAP_M01_DONE`, `CAP_SEAL_1` (Climb, for the water tower)
**Reward:** **Sun Crystal** (Steelhound evolution item), 500 coins. `ALIGN` ±10

> *(An old woman in a faded orange cape, Solara Sunday, sits by the fountain.)*
> **SOLARA:** You there! Young person! Have you seen a crystal? Orange. Warm. About this big.
> **SOLARA:** I used to be Captain Sunrise! Retired now. Shiny-side down, as we say.
> **SOLARA:** My Sun Crystal was my power source. A Nightpip snatched it. They love shiny things.
> **SOLARA:** It flew up to Rooftop Run. I'd go myself, but my knees are retired too.
*(On Rooftop Run, a Nightpip sits on a water tower with the glowing crystal. Rescue event: the water tower's ladder breaks, and the Nightpip is stuck. Climb up and help it down. It drops the crystal into {PLAYER}'s hands.)*
> **CAPTION:** A SHINY CRYSTAL! WARM AS A SUMMER AFTERNOON. OUR HERO HOLDS IT UP...
> **CAPTION:** ...AND IT IS VERY, VERY SHINY. HMM.
> **{PLAYER} chooses:**
> - "Take it back to Solara." → `ALIGN +10`
>   **SOLARA:** My crystal! Oh, it's like getting a hug from the sun.
>   **SOLARA:** ...You know what? I'm retired. It should be out there doing good. Take it!
>   **SOLARA:** Let a Steelhound hold it in the daytime. They LOVE sunshine. They'll take to the sky!
> - "Keep it. She'll never know." → `ALIGN -10`
>   *(Back at the fountain, Solara is still searching.)*
>   **SOLARA:** No luck? Oh well. It was just an old crystal. Old like me.
>   *(The player keeps the Sun Crystal either way.)*
>   **CAPTION:** OUR HERO KEEPS THE CRYSTAL. IT IS STILL WARM. THEIR STOMACH FEELS A LITTLE COLD.
>   *(Later, if the player talks to Solara again with ALIGN ≥ 0, they can choose "I have your crystal. Sorry." She forgives them and gives the 500 coins. No ALIGN change.)*

**Result:** Sun Crystal. **Use:** Steelhound levels up in the daytime while holding it → Skyguardian. Sets `CAP_S01_DONE`.

---

### CAP-S02: "The Sidekick's Belt" (Utility Belt)
**Type:** Side / Evolution item
**Where:** Robbie Rook's Gadget Pawn, Gutter Alley   **Trigger:** Talk to Robbie after `CAP_SEAL_2`   **Needs:** `CAP_SEAL_2`
**Reward:** **Utility Belt** (Gadgebat evolution item), Fine Ink x3

> *(A cramped shop full of grappling hooks, smoke pellets and boxes marked "DEFINITELY NOT STOLEN.")*
> **ROBBIE ROOK:** Welcome to Rook's! If it beeps, swings or explodes a little, I've got it.
> **ROBBIE:** The Nightjar sent you? Ha! Did they call me a sidekick? They called me a sidekick.
> **ROBBIE:** I was a PARTNER. A junior partner. A partner who held the flashlight.
> **ROBBIE:** Anyway! You've got a bat Echo? Gadgebats grow into Vigilbats with a Utility Belt.
> **ROBBIE:** I'm building one. But I'm missing five gadgets. They're scattered around the alley.
> **ROBBIE:** I may have... dropped them. While running. From a very fast pigeon.
*(Five gadgets hidden in Gutter Alley, each with a mini-scene:)*
1. **Grappling Hook:** stuck on a neon sign. Use Climb.
2. **Smoke Pellet:** inside the noodle stand. **CHEF KWAN:** "This was in my soup! You owe me one noodle." *(Give him any berry.)*
3. **Mini Flashlight:** with a Gigglet who won't give it back. Battle it and fill its Redemption bar; it hands the flashlight over with a giggle.
4. **Decoder Ring:** in a puddle. Only visible at night.
5. **Bat-Shaped Boomerang:** on the Mischief Board, pinned as a prank. **SIGN:** "FINDERS KEEPERS. LOSERS WEEPERS. — ANONYMOUS (IT WAS GARY)."
> **ROBBIE:** All five! You're a better partner than I ever was. Don't tell the Nightjar I said that either.
> *(He snaps the gadgets onto a yellow belt. It clicks, beeps and plays a tiny fanfare.)*
> **ROBBIE:** One Utility Belt. Pockets for everything. Fits any bat. Fits me too, but I'm retired.
> **ROBBIE:** Use it on a Gadgebat and watch it grow up. Mine never did. I was more of a Nightpip guy.

**Result:** Utility Belt. **Use:** Use on Gadgebat → Vigilbat. Sets `CAP_S02_DONE`.

---

### CAP-S03: "Pick a Card, Any Card" (Wild Card)
**Type:** Side / Evolution item
**Where:** Boardwalk of Bad Ideas, Mayhem Isle   **Trigger:** Talk to The Great Fanfare   **Needs:** `CAP_M04_DONE`
**Reward:** **Wild Card** (Jestrix evolution item), 1,000 coins

> *(A magician in a sparkly purple suit and a top hat full of doves. The doves look bored.)*
> **THE GREAT FANFARE:** Ta-DAAA! Behold! The Great Fanfare! Master of cards, doves and dramatic entrances!
> **FANFARE:** Once I was a villain. "The Card Shark." I stole a museum's diamonds with nothing but a deck of fifty-two.
> **FANFARE:** Then Queen Mayhem's Academy taught me a better trick: making people smile.
> **FANFARE:** You want my Wild Card? The card that can be any card? It's my lucky charm. Hmm.
> **FANFARE:** Beat me at three games of Find-the-Card, and it's yours. Ta-DAAA!
*(Minigame: three face-down cards shuffle. Round 1 is slow, round 2 is fast, round 3 has five cards. Find the Jester.)*
> **FANFARE (round 1 win):** Beginner's luck! Ta-da! (small ta-da)
> **FANFARE (round 2 win):** Sharp eyes! The doves are impressed. Look at them. That's impressed, for a dove.
> **FANFARE (round 3 win):** Incredible! Fantastic! TA-DAAAAA! (biggest ta-da)
> **FANFARE (if you lose a round):** Ah-ah! The hand is quicker than the eye! Try again, my friend.
> **FANFARE:** A deal's a deal. The Wild Card. Give it to a Jestrix and... well. You'll see. Harlequeen!
> **FANFARE:** And if your Harlequeen walks on the villain side, it'll grow into something wilder still.
> **FANFARE:** If not, it'll just wait. Jesters are patient. Mostly they're waiting for the punchline.

**Result:** Wild Card. **Use:** Use on Jestrix → Harlequeen. (Harlequeen then needs Lv 54 with Villain alignment to become Chaosjest.) Sets `CAP_S03_DONE`.

---

### CAP-S04: "The Intern's Big Project" (Arc Core)
**Type:** Side / Evolution item
**Where:** Volta Labs, Sparkton   **Trigger:** Talk to Intern Ohmar after `CAP_SEAL_3`   **Needs:** `CAP_SEAL_3`
**Reward:** **Arc Core** (Rivetle evolution item), Volta Lab Pass (buy Fine Ink at a discount)

> *(A nervous young intern in an oversized lab coat, holding a clipboard upside down.)*
> **INTERN OHMAR:** Oh! Hi! I'm Ohmar. Intern. Junior intern. Junior assistant intern.
> **OHMAR:** Dr. Volta said if I build an Arc Core by myself, I get promoted to just "intern."
> **OHMAR:** But I need three parts and I'm scared of all of them.
> **OHMAR:** A Copper Coil from the harbor. Lightning in a Jar. And a Spark Plug from a Tinkerbeetle.
*(Part 1: **Copper Coil.** Big Lou at Halftone Harbor trades it for helping unload three crates (a pushing puzzle).)*
> **BIG LOU:** A coil? For a kid scientist? Sure. Anything for science. And for not lifting crates myself.
*(Part 2: **Lightning in a Jar.** Stand on the Volta Labs roof during a thunderstorm and use the Empty Jar. A Stitchit or wild lightning strike fills it.)*
> **CAPTION:** KRAKA-THOOOOM! THE JAR IS FULL OF LIGHTNING! DO NOT SHAKE THE JAR!
*(Part 3: **Spark Plug.** Rescue a Tinkerbeetle stuck inside a broken vending machine in Sparkton. In thanks, it hands over a spare spark plug from its backpack.)*
> **OHMAR:** You got them all! Okay. Okay. I can do this. Connect the coil... add the lightning...
> *(ZAP. Ohmar's hair stands straight up. A small glowing core spins on the table.)*
> **OHMAR:** It works! IT WORKS! I'm an INTERN!
> **DR. VOLTA:** Congratulations, Intern Ohmar! Now you can make the coffee! ...I'm joking. Mostly.
> **OHMAR:** Here. You keep the Arc Core. I'll build another one. I know how now!
> **OHMAR:** Give it to a Rivetle. It'll trade that clunky prototype for sleek red-and-gold armor! So cool!

**Result:** Arc Core. **Use:** Use on Rivetle → Armorantle. Ohmar sells extra Arc Cores for 3,000 coins afterward. Sets `CAP_S04_DONE`.

---

### CAP-S05: "Missing Kitty, Hero Edition"
**Type:** Side (alignment)
**Where:** Splash Page Plaza apartments   **Trigger:** Talk to Mrs. Fitzgerald   **Needs:** `CAP_M01_DONE`
**Reward:** Hero Snack x5, `ALIGN` ±5

> **MRS. FITZGERALD:** My cat, Sir Whiskerton, is up the flagpole again. It's the third time this week.
> **MRS. FITZGERALD:** Heroes always get cats out of trees. It's practically in the job description.
*(Climb the flagpole. Sir Whiskerton is clinging to the flag. A Capup is also up there, trying to help and stuck too. Rescue both.)*
> *(The rescued Capup wags its cape and can be Inscribed with the Rescue zone.)*
> **CAPTION:** A RICH MAN IN A TOP HAT CALLS FROM ACROSS THE STREET...
> **MR. MONEYBAGS:** I say! That's a prize-winning cat! I'll give you 2,000 coins for it. No questions.
> **{PLAYER} chooses:**
> - "Give the cat back to Mrs. Fitzgerald." → `ALIGN +5`, Hero Snack x5
>   **MRS. FITZGERALD:** Sir Whiskerton! You naughty knight! Thank you, dear. Here, have some snacks.
> - "Ask Mrs. Fitzgerald for a 'rescue fee' of 500 coins first." → `ALIGN -5`, 500 coins
>   **MRS. FITZGERALD:** A fee? Well. I suppose heroes have rent too. Hmph.
> *(Selling the cat to Mr. Moneybags is not an option. If the player tries, the cat hisses and jumps back to its owner on its own. Mr. Moneybags: "Rude cat. Magnificent, but rude.")*

**Result:** Hero Snack x5 or 500 coins. Sets `CAP_S05_DONE`.

---

### CAP-S06: "The Trade Winds" (Repulsor trade NPC)
**Type:** Side / Evolution (trade)
**Where:** Swap-Shop Sally's counter, Sparkton   **Trigger:** Talk to Sally   **Needs:** `CAP_SEAL_3`
**Reward:** Trade evolution for Repulsor → Markomega (and any other trade-evolution Echo, such as Lineclear → Combotron)

> *(A cheerful woman with roller skates and a headset, behind a counter with two glowing trade pads.)*
> **SWAP-SHOP SALLY:** Swap-Shop Sally! Nobody to trade with? Friends all busy? No signal?
> **SALLY:** No problem! I do a Round-Trip Trade. You send me your Echo, I send it right back.
> **SALLY:** It goes through my trade machine both ways. Some Echoes get a "tech upgrade" on the trip!
> **SALLY:** Repulsors come back as Markomegas. Nanotech wings and drones! It's my favorite trick.
> **SALLY:** I hear Respawn Reach has some block Echoes that like trading too. I'll swap those as well.
> **SALLY:** First trip's free! After that, 500 coins. Machines need snacks too.
> **{PLAYER} chooses:**
> - "Let's trade!" → *(Pick an Echo. The trade animation plays twice. If it can evolve by trade, it does.)*
>   **SALLY:** And... swap! And... swap back! Look at that! Fresh out of the upgrade!
> - "Maybe later." → **SALLY:** "Sally's always here! Unless I'm skating. Then I'm here, but faster."
> **SALLY (if the Echo doesn't evolve):** Huh! No upgrade for this one. But it had a nice trip. It waved at me.

**Result:** Round-trip trade service. **Use:** Repulsor is traded → Markomega. Also works for Lineclear's trade (Respawn Reach) and any other trade Ascension. Sets `CAP_S06_DONE` on first use.

---

### CAP-S07: "Taleshard Echoes" (the Pebblox line explanation)
**Type:** Side / Evolution guide
**Where:** The Glint Museum, Halftone Harbor   **Trigger:** Enter the museum with at least 1 Taleshard Echo (from any Realm), or with a Pebblox-line Echo in the party   **Needs:** none
**Reward:** **Gauntlet Case** (key item that tracks Taleshard Echoes), Gilded Ink x2 at 5 Echoes, Master Ink at 6

> *(A grand hall of glass cases full of gems, meteorites and one very old sandwich. A woman in round glasses, Curator Opal Glint, polishes a geode.)*
> **CURATOR OPAL GLINT:** Welcome to the Glint! Gems, rocks, minerals! And one historic sandwich. Please don't eat it.
> **OPAL:** Oh! Is that a Pebblox? Look at its little empty socket! Hello, darling rock.
> **OPAL:** Pebblox are collectors. They want to fill that gauntlet. Gem by gem. It's in their story.
> **OPAL:** Do you know what they REALLY want to hold? Taleshards.

**If the player has 0 Taleshard Echoes:**
> **OPAL:** Every Realm has a Taleshard. Its heart story. The two Sovereigns guard it.
> **OPAL:** You can't carry a real Taleshard around. Its Realm would fade without it.
> **OPAL:** But when an Echoweaver saves a Taleshard, its guardians make a copy out of light.
> **OPAL:** We call it a Taleshard Echo. A Pebblox-line Echo can hold one, like a gem in its gauntlet.

**If the player has 1 or more:**
> **OPAL:** Oh, you HAVE one! May I? ...Oh, it's warm. It hums. Like a song you almost remember.

> **OPAL:** Here's the trick. Gemfists grow into Titanox on their own, at Level 36.
> **OPAL:** A Titanox holding Taleshard Echoes from five Realms becomes a Gauntlord.
> **OPAL:** And a Gauntlord that levels up holding all six becomes Infinitox. Six Realms in one fist!
> **OPAL:** Here. A Gauntlet Case. It holds all your Taleshard Echoes and shows which Realms you're missing.
> **OPAL:** Your Echo "holds" the whole case. No juggling six crystals. Very tidy. I love tidy.
> **OPAL:** Bring it back when it's fuller. I'd LOVE to see five. Six would make me faint. Happily.

**Return with 5 Taleshard Echoes:**
> **OPAL:** FIVE! The case is singing! Your Titanox must be bursting. Here, a reward. Gilded Inks!

**Return with 6 Taleshard Echoes:**
> **OPAL:** All six. All SIX. *(She sits down heavily.)* I said I'd faint. I'm fainting a little.
> **OPAL:** Take this Master Ink. And Echoweaver... rumor says there's a seventh. Above the storms.
> **OPAL:** Ha! Just a campfire story. Probably. ...Probably.

**If `CAP_NULL_REFORMING` is set (after Interlude III):**
> **ADMIN NULL (now in a museum vest):** Welcome to the Glint. I give the tours now. I'm told to keep them under ten minutes.
> **NULL:** I keep them under nine. Out of respect for the visitors.

**Result:** Gauntlet Case. Sets `CAP_S07_DONE`. **Explains:** Titanox holding the Gauntlet Case with 5 Realms' Taleshard Echoes → Gauntlord. Gauntlord levels up holding the case with all 6 → Infinitox. The Valor Taleshard Echo comes from CAP-M06. Other Realms give theirs when their Taleshard is recovered.

---

### CAP-S08: "Hero Wanted: Apply Within"
**Type:** Side (alignment)
**Where:** The Daily Caption office, Splash Page Plaza   **Trigger:** Talk to Dash after `CAP_M02_DONE`   **Needs:** `CAP_M02_DONE`
**Reward:** Press Badge (key item; lets you read Dash's "Gossip Column" on the Plaza board), 1,200 coins, `ALIGN` ±10

> **DASH:** Big problem! My editor wants a photo of a real hero doing a real rescue. By tonight!
> **DASH:** And I can't find one! The Captain's at the dentist and the Nightjar won't smile for photos.
> **DASH:** ...Wait. YOU could be the hero! Come on, there's always trouble somewhere!
*(At Speech Bubble Bridge, a school bus has a flat tire. A Pebblox has rolled under it and is stuck. Rescue it by lifting the bus with a Brawl or Stone Echo, or by solving a quick jack puzzle.)*
> **CAPTION:** WITH A MIGHTY HEAVE, OUR HERO LIFTS THE BUS!
> **CAPTION:** (WITH HELP. THE ECHO DID MOST OF IT. THE CAPTION IS BEING GENEROUS.)
> *(The freed Pebblox's Redemption bar is now full. It can be Inscribed right away.)*
> **DASH:** Got it! Got the shot! Oh, this is front page! Can I say your name in the article?
> **{PLAYER} chooses:**
> - "Give the credit to the bus driver. She stayed calm and kept the kids safe." → `ALIGN +10`
>   **DASH:** Huh. "LOCAL BUS DRIVER: THE REAL HERO." You know, that's a better story.
> - "Put MY name in giant letters. With a fake quote about how amazing I am." → `ALIGN -10`
>   **DASH:** "...Echoweaver says, quote, 'I am amazing,' end quote." Okay. My editor will love it. I don't.

**Result:** Press Badge, 1,200 coins. Sets `CAP_S08_DONE`.

---

### CAP-S09: "The Hero Hotline" (repeatable, +ALIGN)
**Type:** Side (repeatable)
**Where:** Hero Hotline booth, Splash Page Plaza   **Trigger:** The booth rings (once per in-game day)   **Needs:** `CAP_M01_DONE`
**Reward:** Small item each time, `ALIGN +5` each time. After 5 calls: **Hero Hotline Pin** (key item). After 10 calls: Comic Ink x10.

> **HOTLINE OPERATOR (Hal):** Hero Hotline, Hal speaking. Thank you for picking up. Honestly, most people don't.

Hal picks one of these each day (each a short overworld task):
1. **HAL:** "A Gigglet stole a lady's umbrella in Gutter Alley. It's raining. She's sad and damp." *(Fill the Gigglet's Redemption bar to make it give the umbrella back.)*
2. **HAL:** "A kid lost a balloon on Rooftop Run. A red one. Very important red." *(Glide to catch it.)*
3. **HAL:** "An old man can't reach the top shelf at the Ink Shop. Hero needed. Tall hero preferred."
4. **HAL:** "A Tinkerbeetle built a robot. The robot is chasing it. It's a small robot. Still." *(Battle the robot: Rivetle, wild-trainer style.)*
5. **HAL:** "Someone left their Pageturner on the ferry. It keeps ringing. It's their grandma."
6. **HAL:** "A Webbit is tangled in a laundry line. It's wearing three socks now. Help it."
> **HAL (after):** Good work, hero. The city noticed. The city always notices the small stuff.
> **HAL (at 5 calls):** Five calls! Here's your Hero Hotline Pin. Wear it. Or don't. Heroes are humble.
> **HAL (at 10 calls):** Ten! You've answered more calls than Captain Valor this year. Don't tell him.

**Result:** `ALIGN +5` per call (once per day). Sets `CAP_HOTLINE_COUNT`.

---

### CAP-S10: "The Mischief Board" (repeatable, -ALIGN)
**Type:** Side (repeatable)
**Where:** The Mischief Board, Gutter Alley   **Trigger:** Read the board (one prank per in-game day)   **Needs:** `CAP_M02_DONE`
**Reward:** Small item each time, `ALIGN -5` each time. After 5 pranks: **Whoopee Cushion** (a joke key item that plays a sound in the menu). After 10: Gilded Ink x3.

> *(A corkboard covered in notes, doodles and a rubber chicken. A sign: "HARMLESS MISCHIEF ONLY. — MGMT.")*
> **SIGN AT THE BOTTOM:** "Nobody gets hurt. Nobody gets sad for long. Everybody gets a story. — Q.M."

Pranks on the board (one each day):
1. "Swap the Plaza's 'WET PAINT' sign with one that says 'DRY PAINT.'" *(Nobody touches it anyway.)*
2. "Put googly eyes on the Captain Valor statue." **CITIZEN:** "...Honestly? It's an improvement."
3. "Ring Dr. Volta's doorbell and run. She has a VERY fun doorbell." *(KA-ZZZAP-DING-DONG!)*
4. "Hide the Nightjar's coffee mug." **NIGHTJAR (next day):** "Someone moved my mug. I will find them. ...I found it. Fine."
5. "Teach a Gigglet to honk like a goose near the ferry." **FERRY CAPTAIN:** "Is that a goose? Why is it purple?"
6. "Replace the Daily Caption's crossword answers with puns." **DASH:** "Seven down: 'A hero's favorite drink.' Answer: 'Justi-tea.' ...I love it."
> **ANONYMOUS NOTE (after each prank):** Nice one. The board approves. — G. (It's Gary.)

**Result:** `ALIGN -5` per prank (once per day). Sets `CAP_MISCHIEF_COUNT`.

---

## 13. Evolution quests (tutors and hints)

### CAP-E01: "Repulse Beam" (move tutor)
**Type:** Evolution
**Where:** Max Thrust's Test Range, Sparkton   **Trigger:** Talk to Max Thrust   **Needs:** `CAP_SEAL_3`, a Metal-type Echo in the party
**Reward:** Teaches **Repulse Beam** (Metal) to Armorantle or any other Metal Echo that can learn it. Cost: 3 Scrap Bolts (found on routes) or 2,000 coins.

> *(A big man in a dented red-and-gold chest plate stands on a target range. He's holding a cup of tea with his armored glove.)*
> **MAX THRUST:** Repulse Beam! Palm out, power up, BLAM! The classic armored hero move!
> **MAX THRUST:** I taught it to half the tin-suits in Capeworth. Now I teach it to Echoes. Better listeners.
> **MAX THRUST:** Got an Armorantle? Teach it Repulse Beam, level it up, and it'll strap on jet boots. Repulsor!
> **MAX THRUST:** Bring me three Scrap Bolts. Or two thousand coins. I take both. I'm flexible.
> **{PLAYER} chooses:**
> - "Teach it!" → **MAX THRUST:** "Palm out! Power up! ...BLAM! Look at that! A natural!"
> - "Not now." → **MAX THRUST:** "The range is always open. Except Tuesdays. Tuesdays I polish the suit."
> **MAX THRUST (after):** And when your Repulsor wants nanotech, see Sally next door. Trade upgrade.

**Result:** Armorantle that knows Repulse Beam levels up → Repulsor. Sets `CAP_E01_DONE`.

---

### CAP-E02: "Mind Over Matter" (Mind move tutor for Mindflare)
**Type:** Evolution
**Where:** Mayhem Manor classroom, Mayhem Isle   **Trigger:** Talk to Professor Ponder   **Needs:** `CAP_SEAL_4`
**Reward:** Teaches one Mind move (**Mind Games**, **Thought Spark** or **Brainstorm**) to any Echo that can learn it. Cost: 1 Hero Snack or 1,000 coins. Also checks Bond.

> *(A small, wise old owl-like man in a tweed jacket and very thick glasses.)*
> **PROFESSOR PONDER:** Hmm. Hmm-hmm. A new student. Sit, sit. Let's exercise the mind.
> **PONDER:** I teach Mind moves. Thought Spark. Brainstorm. Mind Games, the Queen's favorite.
> **PONDER:** A firebird of the mind, a Mindflare, to grow into a Phoenixa... needs two things.
> **PONDER:** It must know a Mind move. And it must love you completely. Max Bond.
> **PONDER:** I can teach the first. The second... hmm. That's homework for both of you.
> **{PLAYER} chooses:**
> - "Teach a Mind move." → **PONDER:** "Close your eyes. Think. Think harder. ...There. Hmm-hmm. Learned."
> - "How's my Echo's Bond?" → **PONDER (Bond 0 to 1 hearts):** "Hmm. Strangers still." / **(2 to 3):** "Friends. Good friends." / **(4):** "Nearly there. So close you can taste it." / **(5, max):** "Ah! Complete trust. Like a book that knows its reader."
> **PONDER:** Walk together. Battle together. Share snacks. Bond is built page by page.

**Result:** Mindflare with Max Bond that knows a Mind move levels up → Phoenixa. Sets `CAP_E02_DONE`.

---

### CAP-E03: "The Bond of Valor" (Hero alignment hint for Omnihound and Amazarach)
**Type:** Evolution (hint)
**Where:** The Valor Dome   **Trigger:** Talk to Captain Valor after `CAP_SEAL_1` with a Steelhound, Skyguardian or Arachnero in the party   **Needs:** `CAP_SEAL_1`
**Reward:** Hint only, plus Hero Snack x3

> **CAPTAIN VALOR:** A Steelhound! Look at that chest! Look at that jaw! It reminds me of me!
> **CAPTAIN VALOR:** Give it a Sun Crystal in the daytime and it'll soar. Skyguardian!
> **CAPTAIN VALOR:** And a Skyguardian with a hero's heart, at Level 55? Omnihound. Hero's path only.
> **CAPTAIN VALOR (if Arachnero is in the party):** Ah, a wall-crawler! At Level 42 it picks a side.
> **CAPTAIN VALOR:** Walk the hero's road, and it gets armor of red and gold. Walk the other... well. Goo.
> **CAPTAIN VALOR:** Check your cape in the Lorebook, citizen! Gold means hero. Green-black means... trouble.
> **CAPTAIN VALOR (if `ALIGN` ≥ +30):** Gold as sunrise! Stand tall!
> **CAPTAIN VALOR (if `ALIGN` ≤ -30):** Hmm. A little dark. It's never too late. The Hotline's always ringing.
> **CAPTAIN VALOR (if Neutral):** Somewhere in the middle, eh? Make some choices, citizen! Big ones!

### CAP-E04: "The Queen's Advice" (Villain alignment hint for Chaosjest and Symbiax)
**Type:** Evolution (hint)
**Where:** Mayhem Manor   **Trigger:** Talk to Queen Mayhem after `CAP_SEAL_4` with a Jestrix, Harlequeen or Arachnero in the party   **Needs:** `CAP_SEAL_4`
**Reward:** Hint only, plus a Hero Snack (she finds the name funny)

> **QUEEN MAYHEM:** A Jestrix! Oh, darling, look at her cards. She's got my old flair.
> **QUEEN MAYHEM:** Give her a Wild Card and she'll become a Harlequeen. Mallet and all.
> **QUEEN MAYHEM:** Then at Level 54, with a villain's heart? Chaosjest. Top hat. Very me.
> **QUEEN MAYHEM:** And that wall-crawler? Walk the crooked road and it gets... gooey. Symbiax. Very dramatic.
> **QUEEN MAYHEM:** The Mischief Board will tip your cape darker. One harmless prank a day.
> **QUEEN MAYHEM:** And when you want to come back to the light, the Hotline's in the Plaza. I'd know.
> **QUEEN MAYHEM:** Being a villain is a choice, darling. So is stopping. I made both. I like the second one better.

### CAP-E05: "Night Shift" (Vigilbat → Cowlord hint)
**Where:** The Roost, at night. The Nightjar keeps a **Night Tally** board. **NIGHTJAR:** "Ten wins after dark. I'll count. I always count." After 10 night wins with a Vigilbat in the party: **NIGHTJAR:** "Ten. It's ready. So are you." *(The Vigilbat Ascends into Cowlord right after its 10th night win.)*

### CAP-E06: "The Fuss Counter" (Cackleyena → Jestrix hint)
**Where:** Mayhem Manor hallway. Student **Pemberton** keeps a tally. **PEMBERTON:** "Your Gigglet's caused 12 status conditions! Only 13 more to go! I'm counting! I like counting! It's honest!"

---

## 14. Hero/Villain choices: full list

| Mission | Choice (Hero) | `ALIGN` | Choice (Villain) | `ALIGN` |
|---|---|---|---|---|
| CAP-M01 | Pull the dangling grunt up | +10 | Take his Eraser and leave him hanging | -10 |
| CAP-M02 | Return the bakery's Hero Day Fund | +10 | Keep the coins | -10 |
| CAP-M03 | Refuse the grunt's deal | +5 | Trick the trickster | -5 |
| CAP-M04 | Defend Queen Mayhem from the crowd | +10 | Join the booing | -10 |
| CAP-M05 | Free the caged Echoes | +10 | Grab the treasure | -10 |
| CAP-M06 | Rescue Admin Null from the airlock | +15 | "Villains always lose. Bye." | -15 |
| CAP-S01 | Return the Sun Crystal | +10 | Keep it | -10 |
| CAP-S05 | Return the cat for free | +5 | Charge a rescue fee | -5 |
| CAP-S08 | Give credit to the bus driver | +10 | Take all the credit | -10 |
| CAP-S12 | Take only the Crest | +5 | Pocket the Fake Crown too | -5 |
| CAP-S09 | Hero Hotline call (daily, repeatable) | +5 each | | |
| CAP-S10 | | | Mischief Board prank (daily, repeatable) | -5 each |

The one-time choices add up to **+90 or -90**. The daily activities let any player reach +100 or -100, or swing back. `ALIGN` is capped at -100 and +100.

**Where alignment changes scenes:** CAP-M06 (Sovereign reactions), CAP-C4 (Mayhem's teasing), CAP-E03 and CAP-E04 (hints), CAP-T2 (starting Hero Gauge), and NPC lines marked **(Hero)** or **(Villain)** below.

---

## 15. NPC lines (CAP-N)

### Splash Page Plaza
> **OFFICER BREE BRIGHTLY:** Need anything? Directions? A pep talk? A spare hat? I have so many spare hats.
> **BAKER BENEDETTA (Holy Rolls):** Hero Day buns! Shaped like shields! Crunchy outside, brave inside!
> **BENEDETTA (if you kept the fund):** Oh. It's you. ...Bun? It's fine. It's fine. *(It is not fine.)*
> **INK SHOP CLERK (Penny):** Comic Ink is our best seller. It's got that bold, inky outline. Very heroic.
> **HEALING INN NURSE (Nurse Patch):** Rest up, hero. Every issue needs a quiet panel between the punches.
> **GUS PANELLI (Back Issues):** Mint condition, kid! ...That one's not mint. Somebody sneezed on it in '81.
> **KID FAN (Tommy):** I'm gonna be a hero when I grow up! My power is eating cereal really fast.
> **OLD LADY (Mrs. Fitzgerald):** Have you seen Sir Whiskerton? ...Oh, there he is. On the flagpole. Again.
> **GOSSIP (Mr. Chatterly):** Did you hear? The Nightjar is three raccoons in a coat. My cousin's friend saw it.
> **TIP-GIVER (Jogger Jo):** Hero Echoes won't fight you. Help them first! Villain Echoes? Cape moves, then Ink!
> **MAN IN TOP HAT (Mr. Moneybags):** Everything has a price! Except that cat. That cat is priceless. And mean.
> **CITIZEN (Hero, `ALIGN` ≥ +30):** It's YOU! Can I have an autograph? Sign my sandwich!
> **CITIZEN (Villain, `ALIGN` ≤ -30):** Oh no, it's the sneaky Echoweaver. Hide your wallets! ...Kidding. Mostly.
> **STATUE PLAQUE:** "CAPTAIN VALOR. 204 RESCUES. 0 CRACKED EGGS."

### Gutter Alley
> **ROBBIE ROOK:** Grappling hooks, half price! Smoke pellets, full price! Smoke is expensive.
> **CHEF KWAN (noodle stand):** One bowl, extra spicy? Heroes eat spicy. Villains eat spicy. Everyone eats spicy.
> **STREET MUSICIAN (Sax Sanchez):** *(sad saxophone)* Every alley needs a sad saxophone. It's the law.
> **NEWSIE (Lil' Pete):** Extra, extra! Read all about it! Okay, it's mostly the weather. It's raining. Again.
> **NERVOUS SHOPKEEPER (Mr. Fumble):** I've been robbed four times! Each time by the same Gigglet. It's practically family.
> **DETECTIVE (Inspector Grey):** Clues are everywhere, kid. That puddle? Clue. That cat? Clue. That other cat? Lunch break.
> **KID (Rosa):** I saw the Nightjar once! They said "Hm." It was the best day of my life.
> **HEALING INN NURSE (Nurse Mona):** Rainy night, warm bed. Your Echoes are all patched up, hon.
> **GOSSIP (Mrs. Pruitt):** The Nightjar is my neighbor's nephew. Or niece. Or a very tall bird. Somebody tall.
> **MRS. GUBBINS (Gary's mom):** Have you seen my son Gary? Grey hoodie? He says he has a "job." He won't say what.
> **ALLEY CAT (sign on a crate):** "THIS CRATE BELONGS TO CATS. — THE CATS."
> **CITIZEN (Hero):** You walked through Gutter Alley and the muggers said "good evening." That's new.
> **CITIZEN (Villain):** Ooh, you're one of us! Want to join my gang? It's me and a pigeon.

### Sparkton
> **DR. VOLTA (outside her gym, after the Seal):** Hello again! Don't touch the red button! Don't touch the blue one either! Touch nothing!
> **INTERN OHMAR:** Intern! Just "intern"! I'm telling everyone. I told a lamppost. It was very proud.
> **SWAP-SHOP SALLY:** Trades both ways, here every day! Except when I skate. Then I'm here, but blurry.
> **MAX THRUST:** Palm out! Power up! BLAM! ...Sorry. Habit. I say that to everyone.
> **SCIENTIST (Dr. Quark):** I'm studying why Pebblox always look grumpy. Conclusion so far: they're rocks.
> **ROBOT (Bolt-E):** BEEP. GREETINGS, ORGANIC. I AM FRIENDLY. BEEP. THE OTHER ROBOT IS NOT. BEEP.
> **INK SHOP CLERK (Nils):** Comic Ink, Fine Ink, Volt-proof caps. That last one isn't Ink. It's a hat. It's very good.
> **HEALING INN NURSE (Nurse Ampere):** All charged up! Like a phone. But an Echo. And happier.
> **KID (Ada-Mae):** I built a volcano for the science fair. Dr. Volta made it a REAL volcano. I got a B.
> **TIP-GIVER (Professor Fizz):** Thunderstorms in Sparkton? Lightning loves our roofs. Good day to catch some in a jar.
> **CITIZEN (Hero):** Dr. Volta says you're a "hero nerd." That's the highest honor in Sparkton!
> **CITIZEN (Villain):** You're the one who tricked that grunt? Respect. Please don't trick me.

### Halftone Harbor (route town)
> **BIG LOU (crane operator):** Lift, swing, drop. Lift, swing, drop. The crane and me, we got a rhythm.
> **CURATOR OPAL GLINT:** Gems! Glorious gems! Look but don't lick. People lick. I don't know why.
> **FISHERMAN (Old Salt Sal):** Caught a Pebblox once. Thought it was a fish. It was very confusing for both of us.
> **FERRY CAPTAIN (Captain Ruth):** All aboard for Mayhem Isle! The island's nice. The skull's just for show.
> **DOCK WORKER (Benny):** Weird lights at the old printing plant, nights. Ghosts? Nah. Probably Redactors. Or ghosts.
> **KID (Milo):** I found a shiny rock! It's a Gemfist. It's not happy I found it.
> **SEAGULL (just text):** *SQUAWK.* *(It's stealing a fry. It's always stealing a fry.)*
> **TIP-GIVER (Harbor Master Ines):** Villain Echoes hide in the crates. Bring Cape moves. Lots of Cape moves.

### Mayhem Isle
> **QUEEN MAYHEM (after the Seal):** Darling! Come for tea? Come for riddles? Come for both. It's a two-for-one.
> **PEMBERTON:** I'm drawing a comic about you! You have nine fingers in it. I'm still learning hands.
> **PROFESSOR PONDER:** Hmm-hmm. Think twice, speak once. Unless you're the Queen. She speaks five times.
> **THE GREAT FANFARE:** Ta-da! Pick a card! ...Not that one. That's my grocery list.
> **ACADEMY STUDENT (Vex):** I used to be the Purple Puddle. Now I'm studying to be a florist. Same color scheme.
> **ACADEMY STUDENT (Brick):** I'm learning to say "please." It's harder than punching. But nicer.
> **ACADEMY STUDENT (Lulu):** Detention again. I put a whoopee cushion on the Queen's throne. She laughed for an hour.
> **HEALING INN NURSE (Nurse Villainelle):** Welcome to the Reformed Healing Inn! No traps. We removed all the traps. Mostly.
> **INK SHOP CLERK (Snidely Jr.):** Inks for sale! Fair prices! I used to overcharge. I'm better now. Ten percent better.
> **GOSSIP (Madame Whisper):** I heard the Queen still has a doomsday device. She uses it to make toast.
> **EMBER OKAFOR (Phoenix Point):** The gulls are villains. All of them. I've reformed many things. Never a gull.
> **CITIZEN (Hero):** A hero on Mayhem Isle! Quick, everyone act reformed! ...Oh wait, we are.
> **CITIZEN (Villain):** You've got the look, darling. Ever thought of enrolling? We do a lovely uniform.

### The Sentinel and Steele Tower
> **COMMISSIONER STEELE:** By the book, kid. Always by the book. ...I wrote the book. It's a pamphlet.
> **TELEPORTER TECH (Zara):** Arms in, feet together, try not to sneeze. Sneezing makes you arrive upside down.
> **SENTINEL CUSTODIAN (Mr. Mopsworth):** I mop in space. Gravity panels make it tricky. The bucket's on the ceiling.
> **ADMIN NULL (after Interlude III, if `CAP_NULL_REFORMING`):** I'm giving tours at the Glint now. Short ones. People clap at the end. Clap!

### Route trainers
**Speech Bubble Bridge**
> **YOUNGSTER KEVIN:** I've got a cape! It's a towel, but it's a heroic towel!
> **BATTLE:** Youngster Kevin (Capup A Lv 9 / B Lv 25 / C Lv 39 Steelhound)
> **KEVIN (if you win):** My towel... it's wet with tears. Heroic tears.

> **COSPLAYER JUNE:** Guess who I'm dressed as! ...No. No. It's a spider. I'm a SPIDER.
> **BATTLE:** Cosplayer June (Webbit, Webbit; A Lv 10 / B Lv 26 / C Lv 40 Swingling, Arachnero)
> **JUNE (if you win):** At least my costume survived. Mostly. One leg fell off.

**Rooftop Run**
> **ROOFTOP RUNNER DEX:** Jump, roll, swing! Rooftops are the best road in the city!
> **BATTLE:** Rooftop Runner Dex (Swingling, Nightpip; A Lv 14 / B Lv 29 / C Lv 43 Arachnero, Vigilbat)
> **DEX (if you win):** I need to stretch first next time. Stretching is a hero thing.

> **WANNABE VILLAIN MORT:** Mwahaha! I'm a villain! I'm mostly practicing the laugh. Mwa-HA. Mwa-HAAA.
> **BATTLE:** Wannabe Villain Mort (Gigglet, Pebblox; A Lv 14 / B Lv 29 / C Lv 43 Jestrix, Titanox)
> **MORT (if you win):** That's okay. My laugh is still evil. Mwa-ha... *(cough)*

**Halftone Harbor**
> **SAILOR GRETA:** Heave-ho! My Echoes are tough as anchors! Heavier, too.
> **BATTLE:** Sailor Greta (Pebblox, Gemfist; A Lv 17 / B Lv 31 / C Lv 45 Gemfist, Titanox)
> **GRETA (if you win):** Sunk! Like an anchor! Which is what anchors are for, actually.

> **SCIENTIST HANK:** For science! And also for prize money!
> **BATTLE:** Scientist Hank (Tinkerbeetle, Rivetle; A Lv 17 / B Lv 31 / C Lv 45 Armorantle, Repulsor)
> **HANK (if you win):** Hypothesis: I lose. Result: confirmed. Science works!

**Mayhem Isle Boardwalk**
> **ACADEMY STUDENT CLARICE:** I'm practicing my villain speech! Want to hear it? Too bad, we're battling!
> **BATTLE:** Academy Student Clarice (Gigglet, Cackleyena; A Lv 18 / B Lv 33 / C Lv 46 Jestrix, Harlequeen)
> **CLARICE (if you win):** That was very educational. I'm going to write an essay about it.

---

## 16. Pageturner contacts

### Officer Bree Brightly
**Call 1 (after CAP-M01):**
> **BREE:** Hi! It's Bree! Just checking you didn't fall off a roof. You didn't? Great! Bye!
**Call 2 (after CAP-M04):**
> **BREE:** Bree again! You stood up for Queen Mayhem. Or... you booed. Either way, the city's talking!
> **BREE:** The Commissioner pretends he isn't impressed. He's impressed. His mustache twitched.
**Call 3 (rematch call, after `CAP_SHARD`):**
> **BREE:** Officer Brightly, reporting! I trained my Echoes on my days off. Wanna see? Valor Dome, anytime!
> *(Rematch: Bree at the Valor Dome. Team: Capup, Webbit, Nightpip scaled to the player's tier +2.)*

### Dash Dawson
**Call 1 (after CAP-M02):**
> **DASH:** Scoop alert! The Daily Caption put your story on page six! Next to the crossword! That's practically the front!
**Call 2 (random gossip):**
> **DASH:** Hot tip! Captain Valor has a secret... he can't whistle. He's tried for forty years. Don't tell him I told you.
**Call 3 (after CAP-M06):**
> **DASH:** FRONT PAGE! "ECHOWEAVER SAVES THE SKY!" My editor cried. He said it was dust. It wasn't dust.
> **DASH (if `ALIGN` ≥ +30):** Our readers voted you "Hero of the Month." You beat a firefighter and a really good dog.
> **DASH (if `ALIGN` ≤ -30):** Our readers voted you "Most Mysterious." That's a nice way of saying "a little shady." I think it's cool.

### Queen Mayhem
**Call 1 (after CAP-C4):**
> **QUEEN MAYHEM:** Darling! It's your favorite former archvillain. I just wanted to say: tea's on Thursday.
**Call 2 (after CAP-M06):**
> **QUEEN MAYHEM:** I heard about Null. Poor thing. All he ever wanted was an audience.
> **QUEEN MAYHEM:** That's how most of us start, darling. Someone should have listened sooner.
**Call 3 (after `INTERLUDE_2_DONE`, if `EDMUND_KNOWN`):**
> **QUEEN MAYHEM:** This Edmund person. The Editor. I knew a hundred villains, darling. The sad ones are the hardest.
> **QUEEN MAYHEM:** They don't want to win. They want something back. Remember that when you face him.

---

## 17. New things other files should know

| Thing | Kind | Notes |
|---|---|---|
| **Taleshard Echo** (one per Realm) | Key item | Given by each Realm's Sovereigns when its Taleshard is recovered. Every Realm file should hand out its own at the Taleshard scene. Held via the Gauntlet Case |
| **Gauntlet Case** | Key item | From Curator Opal (CAP-S07). Holds all Taleshard Echoes; a Pebblox-line Echo holds the case |
| **Hero Snack** | Battle item | Fills a third of a Villain Echo's Redemption bar. Sold at Capeworth Ink Shops (200 coins) |
| **Comic Ink** | Realm Ink | Sold in Capeworth Ink Shops |
| **Swap-Shop Sally** | NPC (Sparkton) | Round-trip trades for any trade Ascension (Repulsor, Lineclear) |
| **Admin Null redemption** | Flags | `CAP_NULL_LISTENED_1`, `CAP_NULL_HEARD`, `CAP_NULL_REFORMING` (softer Cutting Room lines; museum tour guide after Interlude III) |
| **Grunt Gary** | Recurring grunt | Wants to open a pizza place. Could appear in other files or the Cutting Room |
| Other flags | Flags | `CAP_M01_DONE` to `CAP_M06_DONE`, `CAP_SAGE_1`, `CAP_LEXA_SEEN`, `CAP_CREST_AEGIS`, `CAP_CREST_MALE`, `CAP_PACT_AEGISOR`, `CAP_PACT_MALEFAX`, `CAP_EGG`, `CAP_EGG2`, `CAP_HOTLINE_COUNT`, `CAP_MISCHIEF_COUNT` |
| Seal unlocks (draft) | Field moves | Valor = Climb, Roost = Light, Spark = Glide, Mayhem = Surf (each gives 500 coins instead if the move is already unlocked, per the bible's Section 3 rule). Capeworth's routes only need these moves |

---

## 18. Evolution checklist

| Echo | Requirement | Where/how in this file |
|---|---|---|
| Steelhound → Skyguardian | Level up in daytime holding a **Sun Crystal** | Solara Sunday's side quest, Rooftop Run (**CAP-S01**). Hint from Captain Valor (**CAP-E03**) |
| Skyguardian → Omnihound | Level 55 with **Hero** alignment (`ALIGN` ≥ +30) | Alignment choices (Section 14), Hero Hotline (**CAP-S09**). Hint (**CAP-E03**) |
| Harlequeen → Chaosjest | Level 51 with **Villain** alignment (`ALIGN` ≤ -30) | Alignment choices (Section 14), Mischief Board (**CAP-S10**). Hint (**CAP-E04**) |
| Arachnero → Amazarach / Symbiax | Level 44: Hero → Amazarach, Villain → Symbiax | Alignment choices (Section 14), **CAP-S09** / **CAP-S10**. Hints (**CAP-E03**, **CAP-E04**) |
| Gadgebat → Vigilbat | Use a **Utility Belt** | Robbie Rook's gadget hunt, Gutter Alley (**CAP-S02**) |
| Vigilbat → Cowlord | Win 10 battles at night | The Nightjar's Night Tally (**CAP-E05**, tip in **CAP-C2**) |
| Nightpip → Gadgebat | Level 14 at night | Tip from the Nightjar (**CAP-C2**) |
| Cackleyena → Jestrix | Inflict 25 status conditions | Pemberton's Fuss Counter (**CAP-E06**, tip in **CAP-C4**) |
| Jestrix → Harlequeen | Use a **Wild Card** | The Great Fanfare's card game, Mayhem Isle (**CAP-S03**) |
| Rivetle → Armorantle | Use an **Arc Core** | Intern Ohmar's project, Volta Labs (**CAP-S04**); extra Arc Cores sold by Ohmar |
| Armorantle → Repulsor | Knows the move **Repulse Beam** | Max Thrust's move tutor, Sparkton (**CAP-E01**) |
| Repulsor → Markomega | Trade | Swap-Shop Sally's Round-Trip Trade, Sparkton (**CAP-S06**) |
| Titanox → Gauntlord | Hold Taleshard Echoes from 5 Realms | Valor Taleshard Echo from **CAP-M06**; Gauntlet Case and explanation from Curator Opal (**CAP-S07**) |
| Gauntlord → Infinitox | Level up holding all 6 Taleshard Echoes | Gauntlet Case (**CAP-S07**); one Echo from each Realm's Taleshard scene |
| Mindflare → Phoenixa | Max Bond while it knows a Mind move | Professor Ponder's Mind move tutor and Bond check (**CAP-E02**); hint from Ember (**CAP-P**) |
| Cindrel (Paragon) | Paragon Egg | Ember Okafor's Beacon quest, Phoenix Point (**CAP-P**) |
| Calmlet (Paragon) | Paragon Egg | Dr. Mira Serene's Calm Trials, Isolation Lab, Sparkton (**CAP-P2**) |
| Aegisor | Pact | Crest from Steele (**CAP-S11**), Trial (**CAP-T1**) |
| Malefax | Pact | Crest from Mayhem's riddles (**CAP-S12**), Trial (**CAP-T2**) |
| Markomega trade, Lineclear trade (Respawn Reach) | Trade | Swap-Shop Sally (**CAP-S06**) also serves other Realms' trade Ascensions |

---

## 19. The Expanded Capeworth: new Echoes, NPCs, quests and gear

**First draft of the expansion. Everything here can be changed.** This section brings the 50 new Capeworth families from `tools/expansion/capeworth.py` (also listed in `ROSTER.md`, #461 onward) into the story. Nothing above this line was changed. New quests continue the old numbering: side quests start at **CAP-S13**, evolution quests at **CAP-E07**.

> **CAPTION:** MEANWHILE... CAPEWORTH GOT BIGGER!
> **CAPTION:** FIFTY NEW ECHO FAMILIES! FIVE NEW PLACES! A WHOLE STREET OF CLOTHES SHOPS!
> **CAPTION:** (THE CAPTION HAS ALREADY PICKED OUT A HAT.)

### 19.1 What's in this section

| Part | What it adds |
|---|---|
| 19.2 | New rules the expansion uses (gear, the Forecast Remote, riding steps, tallies, Dialchin's forms) |
| 19.3 | Five new sub-areas |
| 19.4 | Where to find all 50 new families |
| 19.5 | The new NPC directory (40 named NPCs with roles; about 15 more named trainers and bit parts appear in the quests), plus returning NPCs with new jobs |
| 19.6 | New side quests **CAP-S13 to CAP-S40** |
| 19.7 | The expansion arc **"The Proof Copy"**, CAP-S41 to CAP-S45 (Redactor plot, optional) |
| 19.8 | New evolution quests **CAP-E07 to CAP-E19** |
| 19.9 | Wearable gear (new system), ending with the gear table |
| 19.10 | New route trainers (hero and villain teams) |
| 19.11 | New NPC lines (CAP-N, expansion) |
| 19.12 | New `ALIGN` choices |
| 19.13 | Evolution checklist for the new families |
| 19.14 | Item table (every new evolution item, tool and tutor, and where to get it) |
| 19.15 | New things other files should know |

---

### 19.2 New rules the expansion uses

**Level scaling** stays the same as Section 2: teams are written **A / B / C** by `SEALS` held. Wild levels in the tables below are given per tier too.

**Wild stages.** A wild Echo appears as whatever stage its level reaches by **plain level-ups only**. So at Tier B a wild Foalwarden may show up as a Bracemare, but a Lassonne (which needs a Truth Cord) never appears wild. Trainers can own any stage.

**Rescue or Reform** (Section 4) applies to every new family. Each row of the table in 19.4 says which. Split families start as one or the other based on how their story begins.

**Held vs. used items.** "Use a ___" items are used up when the Echo Ascends. "Holding a ___" items stay with the Echo afterward, except Hero Snacks (it eats them). Every item that gets used up has a second source in the item table (19.14), so a player can raise more than one of a family.

**The Forecast Remote** (key item, from Dr. Nimbus Fairweather, CAP-E08). Once per in-game day, in any outdoor Capeworth area, choose **rain, thunderstorm, snow or blizzard** for one in-game hour. The weather is real: it counts for every weather Ascension. Inside the **Weather Dome** the player can pick any weather at any time, for free. (Many new families need weather, and Capeworth is usually sunny.)

**Riding steps.** The **Hoverbike** from Revva's Rental (CAP-S26) is a rideable on Capeworth's streets, the bridge, the harbor road and Mayhem Isle's Boardwalk. Steps taken while riding are counted separately (the Lorebook shows a little wheel icon). Cinderdingo's line uses them.

**Tallies.** Several new families need battle feats. Each feat has a named NPC who counts it, and the count also shows on the Echo's Lorebook page once that NPC has explained it. Feats done before meeting the NPC still count.

| Tally | Counted by | Quest |
|---|---|---|
| Win 13 battles in a row | Sergeant Hildy Steady's **Streak Board** | CAP-E10 |
| Land 30 critical hits | Fletcher Finch's **Bullseye Board** | CAP-E11 |
| Lose 10 battles | Stan Quipley's **Heckle Log** | CAP-E12 |
| Win while under 10% HP | Dr. Ida Placid's **Calm Meter** | CAP-E09 |
| Defeat 100 Dread-type foes | Mags McCoy's **Dread Tally** | CAP-E15 |
| Inflict 25 status conditions | Pemberton's **Fuss Counter** (already in CAP-E06) | CAP-E06, now also counts Dreadcrow |
| Walk 10,000 steps with it leading | Coach Zuri Zane's **Stride Card** | CAP-E07 |
| Ride 1,000 steps holding the Penance Chain | Grandma Revva's **Odometer** | CAP-S26 |

**Dialchin's forms.** Dialchin is a multi-form Echo. It has no level-up Ascension. Instead, the first of its eight triggers that happens decides its form, and the change is permanent. A player who wants more forms catches more Dialchin (they appear wild, rarely, see 19.4). Old Ruben Dialo explains every trigger (CAP-S40).

**Wearable gear (new system).** See 19.9. The short version: the player has six gear slots (Head, Top, Bottom, Shoes, Accessory, Back), and each piece has one small power-up. Gear is never needed to finish any quest, and gear field abilities only open optional shortcuts and bonus caches.

---

### 19.3 New sub-areas

| Place | Kind | Where it attaches | Needs | What's there |
|---|---|---|---|---|
| **Seam Street** | Shopping street | A side street off Splash Page Plaza, behind the Valor Dome | none | **Hemline's Costume Works** (Madame Hemline, gear and dyes), **Dialo's Phone Repair** (Old Ruben Dialo), the **Capeworth Courthouse** (Judge Verity Gavelle), **Firehouse No. 9** (Fire Chief Hettie Hydrant) |
| **The Weather Dome** | Indoor landmark | A glass dome on the Sparkton skyline, next to Volta Labs | `CAP_M03_DONE` | Dr. Nimbus Fairweather's climate lab. Four weather rooms (Rain, Storm, Snow, Blizzard) and a sunny lobby |
| **Undertow Grotto** | Sea cave (Surf) | Under the Halftone Harbor piers | `CAP_SEAL_4` (Surf). The Freezer Docks entrance opens from land with `CAP_SEAL_3` | Tide pools, a sunken ferry, coral halls. Its icy back half is the **Freezer Docks**, an old cold-storage warehouse that leaks frost into the caves |
| **Bramblemire Bayou** | Route-style swamp | Behind the Boardwalk of Bad Ideas, Mayhem Isle | `CAP_M04_DONE` (Ferry Pass) | Boardwalk paths over green water, cypress trees, fireflies, Professor Sprig's stilt house, Mama Lucine's porch, the Old Guardian's Tree |
| **The Reject Pile** | Dungeon floor | Below the Cancelled Issue's presses, down a paper chute | `CAP_M05_DONE` | A huge cave of crumpled, unprinted pages. Rejected-draft Echoes (sketch-colored Dread types) roam here. Mags McCoy's camp. The arc's Proof Press (CAP-S44) |

> **CAPTION:** SEAM STREET. WHERE EVERY HERO GETS THEIR LOOK.
> **CAPTION:** AND EVERY VILLAIN GETS THEIRS. AT THE SAME SHOP. THERE'S A LOT OF AWKWARD WAVING.

> **CAPTION:** THE REJECT PILE. EVERY STORY NOBODY PRINTED ENDS UP HERE.
> **CAPTION:** IT IS VERY QUIET. THE CAPTION WHISPERS. (THIS IS THE CAPTION WHISPERING.)

---

### 19.4 Where to find the 50 new families

Levels are **A / B / C**. "Rescue" and "Reform" follow Section 4. "Gift" and "Special" Echoes come at the levels shown and always arrive as their first stage.

| # | First stage | Type | Where | How | Rescue / Reform | Levels (A / B / C) |
|---|---|---|---|---|---|---|
| 1 | **Foalwarden** | Cape | Speech Bubble Bridge (day) | Wild, uncommon. Tangled in loose speech bubbles | Rescue | 9-12 / 25-28 / 39-42 |
| 2 | **Dashkit** | Volt | Rooftop Run (day) | Wild. It races off: catch up to it across three roofs to start the Rescue | Rescue | 12-15 / 27-30 / 40-43 |
| 3 | **Glimmet** | Radiant | Rooftop Run (night); Steele Tower helipad | Wild. Gift from Juno Ray in CAP-S17 | Rescue | 12-15 / 27-30 / 40-43 |
| 4 | **Finling** | Tide | Halftone Harbor (Surf); Undertow Grotto | Wild | Rescue | 15-18 / 30-33 / 43-46 |
| 5 | **Shellsoldier** | Brawl | Speech Bubble Bridge (rare); Valor Dome training yard | Wild, rare. Gift from Sgt. Hildy Steady in CAP-E10 | Rescue | 9-12 / 25-28 / 39-42 |
| 6 | **Grumpod** | Brawl | Sparkton, outside the Calm Lab | Wild | Rescue | 13-16 / 28-31 / 41-44 |
| 7 | **Clawgrit** | Brawl | Gutter Alley (night) | Wild | Reform | 10-13 / 25-28 / 39-42 |
| 8 | **Squallet** | Gale | Rooftop Run (rain); Weather Dome Rain Room | Wild, only in rain | Rescue | 12-15 / 27-30 / 40-43 |
| 9 | **Pangolord** | Metal | The Glint Museum | Special encounter in CAP-S21 (curled up in a crown display). Also wild, rare, in Undertow Grotto | Rescue | 16 / 32 / 46 |
| 10 | **Gabblotl** | Toon | Boardwalk of Bad Ideas, Mayhem Isle | Wild | Reform | 16-19 / 31-34 / 44-47 |
| 11 | **Kidbolt** | Cape | Speech Bubble Bridge | Wild, common | Rescue | 8-11 / 24-27 / 38-41 |
| 12 | **Minkspy** | Shadow | Gutter Alley vents (night) | Wild. Gift from Madame Tally or Agent Ash Avery in CAP-S33 | Reform | 10-13 / 25-28 / 39-42 |
| 13 | **Quiverling** | Gale | Rooftop Run (day) | Wild | Rescue | 12-15 / 27-30 / 40-43 |
| 14 | **Pipshrew** | Metal | Sparkton gardens; Professor Teeny's Micro Lab | Wild, small and quick (it rides beetles) | Rescue | 13-16 / 28-31 / 41-44 |
| 15 | **Lemyst** | Mind | Gutter Alley (night, rare) | Wild, rare. Gift from Madame Orla Vey in CAP-S23 | Rescue | 10-13 / 25-28 / 39-42 |
| 16 | **Quillode** | Metal | Halftone Harbor scrapyard (cranes) | Wild. It pulls bolts off the cranes | Reform | 15-18 / 30-33 / 43-46 |
| 17 | **Telepakari** | Mind | The Thinking Tower, Mayhem Isle | Special encounter at the end of CAP-S34 (single stage, one per save) | Rescue | 20 / 36 / 50 |
| 18 | **Siphunk** | Venom | Gutter Alley | Wild, shy. It hides behind trash cans | Rescue | 10-13 / 25-28 / 39-42 |
| 19 | **Visorsier** | Radiant | Sparkton (day) | Wild | Rescue | 13-16 / 28-31 / 41-44 |
| 20 | **Glidefin** | Gale | Halftone Harbor waters (Surf) | Wild. Leaps over the ferry's wake | Rescue | 15-18 / 30-33 / 43-46 |
| 21 | **Molesense** | Brawl | Gutter Alley (rain) | Wild, only in rain | Rescue | 10-13 / 25-28 / 39-42 |
| 22 | **Cinderdingo** | Blaze | Halftone Harbor road (night); Bramblemire Bayou | Wild | Reform | 15-18 / 30-33 / 43-46 |
| 23 | **Wrenlet** | Gale | Rooftop Run; the Roost (after CAP-C2) | Wild. Gift from Robbie Rook in CAP-S32 | Rescue | 12-15 / 27-30 / 40-43 |
| 24 | **Possumlaw** | Mind | Capeworth Courthouse steps, Seam Street | Wild (it plays dead when startled, so the Rescue is "help it up") | Rescue | 9-12 / 25-28 / 39-42 |
| 25 | **Puffbrella** | Tide | Halftone Harbor (night) | Wild | Reform | 15-18 / 30-33 / 43-46 |
| 26 | **Ringburgle** | Shadow | Rooftop Run (night); outside the Glint Museum (night) | Wild | Reform | 12-15 / 27-30 / 40-43 |
| 27 | **Vinegecko** | Verdant | Bramblemire Bayou | Wild | Reform | 16-19 / 31-34 / 44-47 |
| 28 | **Chillpup** | Frost | Freezer Docks; Weather Dome Snow Room | Wild | Reform | 16-19 / 31-34 / 44-47 |
| 29 | **Burlacrow** | Fright | Bramblemire Bayou (night); Mayhem Isle (night) | Wild | Reform | 16-19 / 31-34 / 44-47 |
| 30 | **Puzzlerot** | Mind | Mayhem Isle; Back Issues | Wild. Gift from Gus Panelli after the first riddle board (CAP-S28) | Reform | 16-19 / 31-34 / 44-47 |
| 31 | **Blinkaye** | Shadow | Rooftop Run (night) | Wild. Teleports between chimneys | Rescue | 12-15 / 27-30 / 40-43 |
| 32 | **Frostbill** | Frost | Weather Dome Snow Room; Freezer Docks | Wild | Rescue | 13-16 / 28-31 / 41-44 |
| 33 | **Flareamander** | Blaze | Sparkton; Firehouse No. 9 yard | Wild. Gift from Rocco Kettleby in CAP-E14 | Rescue | 13-16 / 28-31 / 41-44 |
| 34 | **Rubbledillo** | Stone | Halftone Harbor breakwater | Wild, rolls along the rocks | Rescue | 15-18 / 30-33 / 43-46 |
| 35 | **Ferretch** | Mind | Sparkton | Wild | Rescue | 13-16 / 28-31 / 41-44 |
| 36 | **Clearfrog** | Mind | Bramblemire Bayou (clear pools) | Wild. Nearly invisible: look for ripples | Rescue | 16-19 / 31-34 / 44-47 |
| 37 | **Calfdoom** | Dread | The Reject Pile | Wild. Gift from Mags McCoy in CAP-S35 | Reform | 18-20 / 33-36 / 46-50 |
| 38 | **Glidegrim** | Shadow | The Reject Pile; Rooftop Run (night, rare) | Wild | Reform | 12-20 / 27-36 / 40-50 |
| 39 | **Vinewraith** | Shadow | The Old Guardian's Tree, Bramblemire Bayou | Special encounter at the end of CAP-S27 (single stage, one per save) | Rescue | 20 / 36 / 50 |
| 40 | **Songale** | Gale | Gutter Alley, outside the Echo Chamber club | Wild | Rescue | 10-13 / 25-28 / 39-42 |
| 41 | **Hoodlynx** | Mind | Mayhem Isle library garden (night, rare) | Wild, rare. Gift from Rae Duskwood in CAP-S36 | Rescue | 16-19 / 31-34 / 44-47 |
| 42 | **Crackleglide** | Volt | Sparkton power lines | Wild | Rescue | 13-16 / 28-31 / 41-44 |
| 43 | **Lunamoth** | Spirit | Rooftop Run (night) | Wild | Rescue | 12-15 / 27-30 / 40-43 |
| 44 | **Molegrand** | Mind | Splash Page Plaza (day), near Steele Tower | Wild. It "buys" your Ink back unless you fill its bar | Reform | 9-12 / 25-28 / 39-42 |
| 45 | **Cardcraw** | Volt | Bramblemire Bayou; Boardwalk of Bad Ideas | Wild | Reform | 16-19 / 31-34 / 44-47 |
| 46 | **Bulldozhorn** | Brawl | Speech Bubble Bridge | Special encounter, CAP-S14 (single stage, one per save) | Reform | 18 / 34 / 48 |
| 47 | **Mossgator** | Verdant | Bramblemire Bayou (rain) | Wild, only in rain | Rescue | 16-19 / 31-34 / 44-47 |
| 48 | **Pupsoldier** | Brawl | Halftone Harbor docks (rare) | Wild, rare. Gift (Buddy) from Corporal Clem Hartley in CAP-S37 | Rescue | 15-18 / 30-33 / 43-46 |
| 49 | **Hexkit** | Mind | Mayhem Isle, Academy gardens | Wild. Gift from Tamsin Marlowe in CAP-S38 | Rescue | 16-19 / 31-34 / 44-47 |
| 50 | **Dialchin** | Cape | Seam Street (rare, all day) | Wild, rare. Gift from Old Ruben Dialo in CAP-S40 | Rescue | 9-12 / 25-28 / 39-42 |

**Rescue scenes for the new Hero Echoes** (each is a short overworld event, like the Webbit banner in CAP-M01):
- **Foalwarden:** a loose speech bubble from the bridge has floated around it and stuck. Pop it by pressing A three times.
- **Dashkit:** it won't stop running. Catch up across three rooftops. It skids to a stop and pants happily.
- **Glimmet:** its light flickers out in a dark water tower. Use Light to show it the way out.
- **Squallet / Mossgator / Molesense:** stuck under an overflowing gutter in the rain. Clear the leaves.
- **Possumlaw:** it plays dead when it sees you. Wait without moving for five seconds. It peeks, then sits up.
- **Clearfrog:** you can only see it by its ripples. Follow them to the edge of the pool.
- **Dialchin:** its dial pendant is stuck in a phone booth's coin slot. Wiggle it free.

---

### 19.5 New NPC directory

Every NPC below has full dialogue in the quests (19.6 to 19.8), the trainer list (19.10) or the NPC lines (19.11). Each has a verbal habit, per the bible's text-box rules.

| NPC | Where | Personality and verbal habit | Role | Quests |
|---|---|---|---|---|
| **Madame Hemline** | Hemline's Costume Works, Seam Street | Grand, fussy, kind. Measures everyone on sight. Says "Snip snip!" when she has an idea | Gear shop, dyes, gear tutorial | CAP-S13, gear (19.9) |
| **Old Ruben Dialo** | Dialo's Phone Repair, Seam Street | Slow, gentle phone repairman. Talks about "the old days of the rotary." Says "Ring-a-ding" | Dialchin gift and form guide | CAP-S40 |
| **Judge Verity Gavelle** | Capeworth Courthouse, Seam Street | Strict but fair. Taps her gavel on everything. Says "Order in the panel!" | Truth Cord, court cases | CAP-S15, CAP-S16 |
| **Fire Chief Hettie Hydrant** | Firehouse No. 9, Seam Street | Loud, warm, safety-obsessed. Ends tips with "Stop, drop and roll!" | Ember Rise tutor | CAP-E14 |
| **Dr. Nimbus Fairweather** | The Weather Dome, Sparkton | Dreamy weather scientist with a tiny raincloud that follows her. Talks in forecasts ("Ninety percent chance of yes") | Forecast Remote, weather rooms | CAP-E08 |
| **Juno Ray** | Steele Tower helipad | Retired test pilot. Brave in the air, scared of the dark since a blackout flight. Says "Roger that" | Willpower Lamp | CAP-S17 |
| **Agent Dimmer** | Wherever the lights flicker | A Redactor who turns lights down when he talks. Whispers. Says "Shhh, the dark is cozy" | Offers the Dread Lamp; arc villain helper | CAP-S18, CAP-S44 |
| **Tonia Vim** | Vim & Vigor Juice Bar, Sparkton | Peppy smoothie maker in a sweatband. "Drink up, buttercup!" | Vigor Serum | CAP-S19 |
| **Dr. Ingot Forgeworth** | The Forge, Volta Labs basement | Huge, quiet metallurgist. Measures everything in degrees. Says "Hotter" | Unbreakable Alloy | CAP-S20 |
| **Gardener Oolong** | Academy Greenhouse, Mayhem Isle | Reformed villain ("The Leaf"). Calm, sips tea, talks about patience | Royal Herb | CAP-S21 |
| **Wendell Wordwell** | Lost Words booth, Speech Bubble Bridge | Keeper of lost words. Uses huge words, then explains them. Says "Which is to say..." | Thunder Word | CAP-S22 |
| **Madame Orla Vey** | Curio Corner, Gutter Alley | Mysterious shopkeeper. Reads cards that are secretly takeout menus. Says "The cards foresee..." | Mystic Eye Amulet, Spell Scroll | CAP-S23 |
| **Marisol Reef** | Diving dock, Halftone Harbor | Salty, cheerful diver. Calls everyone "minnow" | Trident Shard, Harbor Diving Boots | CAP-S24 |
| **Mr. Scoops Kowalski** | Ice-cream truck, Halftone Harbor | Talks only in ice-cream words ("That's a sprinkle of trouble") | Coolant Core | CAP-S25 |
| **Grandma Revva Dunmore** | Revva's Hoverbike Rental, Halftone Harbor road | Retired stunt rider. Tough, funny, says "Vroom" instead of "okay" | Hoverbike, Penance Chain, Ember-Stripe Helmet | CAP-S26 |
| **Professor Wilhelmina Sprig** | Stilt house, Bramblemire Bayou | Botanist who talks to plants first and people second | Toxic Bloom | CAP-S27 |
| **Mama Lucine** | Her porch, Bramblemire Bayou | Bayou storyteller. Rocks in her chair. Starts every story with "Now, child..." | Vinewraith legend | CAP-S27 |
| **Dr. Hana Halflife** | Isotope Lab, Sparkton | Counts everything in halves. "Half a moment!" | Glowing Isotope, Lab Goggles | CAP-S30 |
| **Stargazer Sol Okoro** | Observatory water tower, Rooftop Run | Night-owl astronomer. Whispers about the moon like it's a friend | Moon Charm, moon calendar, Skyline Cape | CAP-S31 |
| **Madame Tally** | The Ledger's back office, Gutter Alley | Cool spy-ring boss. Keeps score of everything in a little book. "Noted." | Villain side of CAP-S33 | CAP-S33 |
| **Agent Ash Avery** | Steele Tower, 13th floor ("the Quiet Squad") | Calm hero agent who used to work for the Ledger. Speaks softly, never wastes a word | Hero side of CAP-S33 | CAP-S33 |
| **Lodestar Lucius** | Magnet Garden, Mayhem Isle | Old ex-villain magnet master, now a reluctant teacher. Grand voice, says "Attract, repel" | Quillode split | CAP-S34 |
| **Mags McCoy** | Hunter's camp, the Reject Pile | Monster hunter in a duster. Folksy. "Well, butter my boots" | Chain Lash tutor, Dread Tally, Calfdoom | CAP-S35, CAP-E15 |
| **Rae Duskwood** | Academy library, Mayhem Isle | Quiet teen student who hears a whispering book. Short, careful sentences | Hoodlynx split | CAP-S36 |
| **Corporal Clem Hartley** | Halftone Harbor, bench by the docks | Old soldier with a kind voice and a scarf he never takes off. Says "Steady on" | Pupsoldier split | CAP-S37 |
| **Tamsin Marlowe** | Mayhem Isle, Academy gardens | Kid whose family comic stall was blanked by Redactors. Angry, sad, clever | Hexkit split, second Wild Card | CAP-S38 |
| **Lt. Nova Quinn** | Starboard Observatory, the Sentinel | Watchtower astronomer. Speaks in countdowns | Glidefin split | CAP-S39 |
| **Stan Quipley** | Comedy stage, Boardwalk of Bad Ideas | Comedian whose jokes always flop. Thinks flopping is the point. "Is this thing on?" | Fourth Wall tutor, Heckle Log | CAP-E12 |
| **Dr. Ida Placid** | The Calm Lab, Sparkton | Gentle scientist who teaches calm breathing. Counts to four a lot | Calm Meter | CAP-E09 |
| **Sergeant Hildy Steady** | Training yard behind the Valor Dome | Drill sergeant with a heart of gold. "Hup, hup, hero!" | Streak Board, Shellsoldier gift | CAP-E10 |
| **Fletcher Finch** | Archery roof, Rooftop Run | Laid-back archer. Never misses, always shrugs. "Eh. Bullseye." | Bullseye Board | CAP-E11 |
| **Professor Tiberius Teeny** | The Micro Lab, Sparkton | Very tall scientist who studies very small things. Whispers so he won't scare the ants | Shrink Down tutor, Size Dial | CAP-E13 |
| **Dee-Dee Decibel** | The Echo Chamber club, Gutter Alley | Rock singer. Speaks in ALL CAPS when excited. Earplugs for sale | Sonic Cry tutor | CAP-E16 |
| **Copycat Cora** | Academy hallway, Mayhem Isle | Student who copies other people's styles. Changes her accent mid-sentence | Siphunk tip | CAP-E17 |
| **Coach Zuri Zane** | Rooftop Run, track on the billboard roofs | Speedy running coach. Talks fast. Says "Go-go-go!" | Stride Card, Comet Sneakers | CAP-E07 |
| **The Kettleby Family** (Dr. Sigrid, Junie, Rocco, Uncle Otto) | Firehouse No. 9 picnic yard and Sparkton | A family of explorer-heroes. Sigrid explains everything; Junie is quiet and kind; Rocco is a show-off; Otto is grumpy and sweet | Hero family trainers, Flareamander gift | CAP-E14 |
| **Proofreader Prim** | Anywhere she has "corrected" | Redactor proofreader with red pencils behind both ears. Corrects people mid-sentence. "*Ahem.* That's a typo." | Villain of the expansion arc | CAP-S41 to CAP-S45 |

**Returning NPCs with new jobs:** Gus Panelli (riddle boards, CAP-S28), Baker Benedetta (Hero Day Fund coin, CAP-S29), Robbie Rook and the Nightjar (CAP-S32), Grunt Gary (now runs **Gary's Pizza** on the harbor road, CAP-S42 onward), Mr. Moneybags (Molegrand trainer, 19.10), Inspector Grey (CAP-E18), Curator Opal (CAP-S21), Pemberton (Fuss Counter, CAP-E06).

---

### 19.6 New side quests

### CAP-S13: "Snip Snip! Grand Opening on Seam Street" (gear tutorial)
**Type:** Side / Gear
**Where:** Hemline's Costume Works, Seam Street   **Trigger:** Enter Seam Street   **Needs:** `CAP_M01_DONE`
**Reward:** **Domino Mask** (Head gear), the **Wardrobe** tab in the Lorebook, 300 coins (choice), flag `CAP_S13_DONE`, `ALIGN` ±5

> **CAPTION:** SEAM STREET! A BRAND-NEW STREET FOR A BRAND-NEW YOU!
> *(A tall woman with pins in her bun and a tape measure around her neck spins toward {PLAYER}.)*
> **MADAME HEMLINE:** Stop right there! Arms up! Don't breathe! ...Breathe a little.
> *(She measures {PLAYER} in three quick snaps.)*
> **HEMLINE:** Madame Hemline. Costumes, capes, masks, boots. Heroes AND villains. I don't judge. I hem.
> **HEMLINE:** Today is my grand opening, and it's a disaster, darling. A total unraveling.
> **HEMLINE:** A Gigglet ran off with my best ribbon. A Webbit got tangled in my thread.
> **HEMLINE:** And my last bolt of fabric blew away to the bridge. Snip snip! You'll fetch them!

*(Three short tasks, any order:)*
1. **Ribbon:** a Gigglet with a ribbon tied on its head like a bow. Battle it and fill its Redemption bar. **GIGGLET:** *(giggles, hands over the ribbon, keeps the bow)*
2. **Thread:** a Webbit wrapped in red thread on a lamppost. Rescue it: press A to unspin it. It can be Inscribed after.
3. **Fabric:** at Speech Bubble Bridge, the bolt is stuck in a speech bubble that says "WHOOSH." Pop the bubble.

> **HEMLINE:** All three! You have the hands of a tailor and the legs of a mail carrier.
> **HEMLINE:** Now. Your Lorebook has a new page. The Wardrobe. Six slots, darling.
> **HEMLINE:** Head. Top. Bottom. Shoes. Accessory. Back. A full suit takes Top and Bottom.
> **HEMLINE:** Each piece I make has a little trick sewn in. Not magic. Well. A little magic.
> **HEMLINE:** Here. My first piece of the season. A Domino Mask.
> **HEMLINE:** Wear it in Capeworth and your Ink lands easier. Confidence, darling. It shows.
> **HEMLINE:** Now. I need someone to model it in the window for the opening crowd. For free, of course.
> **{PLAYER} chooses:**
> - "Sure! Happy to help." → `ALIGN +5`
>   *(The player poses in the window. A crowd gathers. The shop's bell rings and rings.)*
>   **HEMLINE:** Look at them! Customers! You've made my opening, darling. Snip snip!
> - "Models get paid. 300 coins." → `ALIGN -5`, +300 coins
>   **HEMLINE:** Paid? ...Fine. You drive a hard bargain. Pose like you mean it.
>   **CAPTION:** OUR HERO POSES. BADLY. BUT FOR MONEY.
> **HEMLINE:** Come back as you grow. I sell pieces, I dye pieces, and I hear about pieces.
> **HEMLINE:** Half the gear in this city is out there being earned. I just tell you where.

**Result:** Domino Mask, Wardrobe tab. Madame Hemline's shop opens (see 19.9 for stock and dyes). Sets `CAP_S13_DONE`.

---

### CAP-S14: "Unstoppable" (Bulldozhorn special encounter)
**Type:** Side / Special encounter
**Where:** Speech Bubble Bridge   **Trigger:** Cross the bridge after `CAP_M02_DONE`   **Needs:** `CAP_M02_DONE`
**Reward:** Bulldozhorn encounter, **Newsie Cap** (Head gear, choice), 800 coins (choice), flag `CAP_S14_DONE`, `ALIGN` ±5

> **CAPTION:** SPEECH BUBBLE BRIDGE. A QUIET AFTERNOON.
> **CAPTION:** IT IS ABOUT TO BE VERY LOUD.
> *(A deep rumble. The speech bubbles of the bridge read "THOOM... THOOM... THOOM!")*
> **DASH DAWSON:** Scoop alert! Giant rhino Echo! Bronze helmet! Charging this way!
> **DASH:** It started running at the harbor an hour ago. It CAN'T stop. Once it starts, it just goes!
> **DASH:** People are still on the bridge! Help them, I'll get the shot! I mean, I'll help too! After the shot!

*(Three quick rescues before the rhino arrives: a hot-dog vendor's cart, a kid on a scooter, and Wendell Wordwell's booth of lost words. Each is one button press.)*
> **WENDELL WORDWELL:** My vocabulary! My beautiful, polysyllabic... which is to say, my long words!

> *(Bulldozhorn thunders up the bridge, eyes squeezed shut.)*
> **CAPTION:** IT CANNOT STOP. IT WILL NOT STOP. IT IS ALSO A LITTLE SCARED.
> **BATTLE (special):** Bulldozhorn (A Lv 18 / B Lv 34 / C Lv 48). *Redemption bar active. It uses a Charge move every turn.*
> **CAPTION (after the bar fills):** THE RHINO SLOWS. IT OPENS ONE EYE. IT IS... TIRED. SO TIRED.
> *(The player may Inscribe it now. If they don't, it trots home to the harbor, calm.)*
> **DASH:** I got it! The whole thing! "ECHOWEAVER STOPS THE UNSTOPPABLE!" Front page!
> *(A man in a shiny suit pops up from behind a lamppost: a reporter from the Capeworth Gazette.)*
> **GAZETTE REPORTER:** Psst. Kid. You were in that photo. I'll pay 800 coins for the exclusive. Not his paper. Mine.
> **{PLAYER} chooses:**
> - "Dash was here first. It's his story." → `ALIGN +5`
>   **DASH:** Really? You'd... wow. Here. You need a proper reporter's cap if you're gonna be in the news.
>   *(Gets the **Newsie Cap**.)*
> - "800 coins? Sold." → `ALIGN -5`, +800 coins
>   **DASH:** Oh. Right. Business. Sure. ...I'll just put mine on page twelve.
>   *(The Newsie Cap is later sold by Lil' Pete the newsie in Gutter Alley for 1,500 coins.)*

**Result:** Bulldozhorn special encounter (one per save). Newsie Cap or 800 coins. Sets `CAP_S14_DONE`.

---

### CAP-S15: "The Truth Will Out" (Truth Cord)
**Type:** Side / Evolution item
**Where:** Capeworth Courthouse, Seam Street   **Trigger:** Talk to Judge Verity Gavelle   **Needs:** `CAP_SEAL_1`
**Reward:** **Truth Cord** (Lassonne evolution item), Hero Snack x3, flag `CAP_S15_DONE`, `ALIGN` ±10

> *(A grand old courtroom. A gavel bangs. A woman in black robes and half-moon glasses frowns at an empty pie tin.)*
> **JUDGE VERITY GAVELLE:** Order in the panel! *(bang)* Oh. It's just you. Hello.
> **GAVELLE:** We have a case. The Case of the Missing Pie. A cherry pie, for the court's bake sale.
> **GAVELLE:** Three witnesses. Three stories. None of them match. *(bang)* I hate that.
> **GAVELLE:** Hanging above my bench is the Truth Cord. A golden rope from the very first courthouse.
> **GAVELLE:** Tug it, and it hums when someone tells the truth. It's been silent for weeks. Nobody's honest lately.
> **GAVELLE:** Question the witnesses. Find the truth. The Cord will help.

*(Three witnesses. Each time, the player can tug the Cord. It hums for true lines and stays silent for false ones.)*
> **WITNESS 1 (Penny, Ink Shop):** I saw a Gigglet near the window! Purple! Giggling! *(The Cord hums. True.)*
> **WITNESS 2 (Mr. Chatterly):** The Nightjar took it. Three raccoons in a coat. I'd bet my hat. *(Silent.)*
> **WITNESS 3 (the Gigglet):** *(giggles, shakes its head, points at {PLAYER}'s shoe)* *(The Cord hums.)*
> *(The player looks down. Cherry filling. Pie crust. On the bottom of their shoe. They stepped in the pie tin when they walked in.)*
> **CAPTION:** THE PIE WAS NOT STOLEN. THE PIE WAS... STEPPED ON. BY OUR HERO.
> **CAPTION:** NOBODY ELSE HAS NOTICED. YET.
> **{PLAYER} chooses:**
> - "Your Honor... it was me. I stepped on it. Sorry." → `ALIGN +10`
>   *(The Cord hums so loudly the windows rattle.)*
>   **GAVELLE:** ...An honest Echoweaver. *(bang)* Case closed. And a mistake, not a crime.
>   **GAVELLE:** You'll bake the next pie. That's the sentence. I'll help. I make a very fair crust.
> - "It was the Gigglet. Obviously." → `ALIGN -10`
>   *(The Cord stays silent. The Gigglet looks at {PLAYER} with huge, sad eyes.)*
>   **GAVELLE:** Hm. The Cord is quiet. But I have no other evidence. *(bang)* The Gigglet will sweep the steps.
>   **CAPTION:** THE GIGGLET SWEEPS THE STEPS. IT IS NOT GIGGLING.
> **GAVELLE:** Either way, the Cord woke up for you. It hasn't done that in years.
> **GAVELLE:** Take it. It belongs with someone who'll use it. A strong Lassonne could, I hear.
> **GAVELLE:** Truth isn't a rope you swing at people, Echoweaver. It's one you hold onto.
> *(If the player blamed the Gigglet, later in the day they can return and choose "I have something to confess." The judge laughs, gives the Hero Snacks, and the Gigglet goes free. No ALIGN change.)*

**Result:** Truth Cord. **Use:** Use on Lassonne → Amazonyx. Sets `CAP_S15_DONE`.

---

### CAP-S16: "Heads or Tails" (Possumlaw split, Scorched Coin)
**Type:** Side / Evolution (split)
**Where:** Capeworth Courthouse, then Halftone Harbor   **Trigger:** Talk to Judge Gavelle after CAP-S15 with any Possumlaw-line Echo in the party   **Needs:** `CAP_S15_DONE`, `CAP_SEAL_3`
**Reward:** **Scorched Coin** (villain choice) or **Clean Silver Coin** keepsake (hero choice), 1,500 coins, flag `CAP_S16_DONE`, `ALIGN` ±10

> **GAVELLE:** Ah. You have a Possumlaw. The little lawyer Echoes. They love my courtroom.
> **GAVELLE:** They carry a silver coin. One side for each argument. They flip it to think.
> **GAVELLE:** Today's case is bigger than pie. Baron Brolly. The umbrella gangster from the harbor.
> **GAVELLE:** His gang has been "borrowing" every umbrella in the city. On rainy days. Rude.
> **GAVELLE:** Go to the harbor. Bring me proof, and he'll stand trial.

> *(Halftone Harbor, a warehouse full of stolen umbrellas, all open, like a colorful forest.)*
> **BARON BROLLY:** Well, well. A little Echoweaver and a little lawyer. How quaint. How DRY.
> **BROLLY:** You'll never prove a thing. My umbrellas are my umbrellas. I bought them. From people. Who weren't looking.
> **BATTLE:** Baron Brolly (Puffbrella A Lv 18, Cardcraw A Lv 19 / Mobsterpuff B Lv 34, Chargecraw B Lv 34 / Mobsterpuff C Lv 47, Kineticraw C Lv 47, Coinflux C Lv 48)
> **BROLLY (if you win):** Curses! Damp, soggy curses!
> *(As Brolly flees, his goon tosses a party popper. It goes FWOOMP! in a puff of black soot. The player's Possumlaw-line Echo is covered on one side. Its silver coin is blackened on one face.)*
> **CAPTION:** THE LITTLE LAWYER IS FINE. BUT HALF ITS FUR IS SOOTY. AND HALF ITS COIN IS SCORCHED.
> *(Back in court. Brolly sits at the defense table. His lawyer, a nervous man named Mr. Loophole, stands.)*
> **MR. LOOPHOLE:** Your Honor, my client proposes a deal. A coin flip. Heads, he goes free. Tails, he confesses.
> **MR. LOOPHOLE:** And look! The Echoweaver's Echo has a coin! Half clean, half scorched! How fitting!
> **GAVELLE:** *(bang)* That is not how courts work. But... the choice is the Echoweaver's. They brought the case.
> *(The Possumlaw-line Echo looks at its coin. Then at {PLAYER}. It's waiting.)*
> **{PLAYER} chooses:**
> - "No coin flips. We have evidence. Let's use it." → `ALIGN +10`
>   *(The player lays out the warehouse photos. Brolly sputters. The Possumlaw-line Echo polishes its coin until both sides shine.)*
>   **GAVELLE:** Evidence first. Chance never. *(BANG)* Guilty of umbrella borrowing! Return them all!
>   **GAVELLE:** Keep that coin clean, little one. Justice doesn't gamble.
>   *(Gets the **Clean Silver Coin** keepsake: a key item with no effect except a nice shine.)*
> - "Flip it. Let chance decide." → `ALIGN -10`
>   *(The Echo flips the scorched coin. It spins forever, then lands on its burnt side.)*
>   **CAPTION:** TAILS. THE SCORCHED SIDE.
>   **BROLLY:** ...Tails? Oh, rats. I confess. I'm very sorry about the umbrellas.
>   **GAVELLE:** *(quietly)* The right answer. For the wrong reason. Keep that coin, Echoweaver.
>   **GAVELLE:** But be careful. A coin can't care about anyone. Only you can.
>   *(Gets the **Scorched Coin**.)*
> *(Either way, every umbrella goes back to its owner. Next rainy day, the whole Plaza is full of them.)*

**Result:** 1,500 coins. **Use:** Verdictpos at Lv 40 with Hero alignment → Justicepos. Verdictpos at Lv 40 with Villain alignment **holding the Scorched Coin** → Coinflux. Players who took the hero choice can buy a Scorched Coin later at Robbie Rook's "Confiscated Shelf" for 2,000 coins (see 19.14). Sets `CAP_S16_DONE`.

---

### CAP-S17: "The Lamp in the Hangar" (Willpower Lamp)
**Type:** Side / Evolution item
**Where:** Steele Tower helipad and hangar   **Trigger:** Talk to Juno Ray on the helipad   **Needs:** `CAP_SEAL_2` (Light)
**Reward:** **Willpower Lamp** (Oathfly evolution item), gift **Glimmet**, flag `CAP_S17_DONE`, `ALIGN` ±5

> *(A woman in a worn flight jacket leans on the railing, staring at a dark hangar door. Aviator goggles sit on her head.)*
> **JUNO RAY:** Roger that, city. Beautiful view. Terrible hangar.
> **JUNO:** Juno Ray. Test pilot. Retired. Thirty years in the air and never scared once.
> **JUNO:** Then one night, the whole sky went dark. Instruments, lights, everything. A blackout flight.
> **JUNO:** I landed fine. But I haven't been in the dark since. Not even that hangar.
> **JUNO:** My old cockpit lamp is in there. And I think something small is living in it. Something that glows.
> **JUNO:** Would you... go in? I'll be right here. Being brave. From out here.

> *(The hangar. Pitch black. The player uses Light. Shadows of old planes look like giant monsters.)*
> **CAPTION:** IT'S JUST A HANGAR. IT'S JUST A HANGAR. (THE CAPTION IS NOT GREAT WITH THE DARK EITHER.)
*(Three times, a scary shape looms: a propeller that looks like a claw, a parachute that looks like a ghost, a tarp that looks like a giant moth. Each time, press forward. Each time, a tiny violet-blue glow ahead gets brighter.)*
> *(At the back, an old brass lamp sits on a workbench. A tiny Glimmet is curled up inside it, light flickering weakly.)*
> **CAPTION:** A LITTLE FIREFLY. ALONE IN THE DARK. ITS LIGHT IS ALMOST OUT.
> *(When the player picks up the lamp, the Glimmet's light swells and fills the lamp. The whole hangar lights up violet-blue.)*
> **JUNO (running in):** That's... that's my lamp. And it's never shone like that.
> **JUNO:** That little bug didn't need more light. It needed somebody to walk toward it.
> **JUNO:** Pilots call that will. You keep going when you can't see. That's all bravery is.
> **{PLAYER} chooses:**
> - "You came in too, Juno. In the dark." → `ALIGN +5`
>   **JUNO:** ...I did, didn't I? Roger that. Huh. Roger THAT.
> - "Took you long enough, scaredy-cat." → `ALIGN -5`
>   **JUNO:** Ha. Fair. Rude. But fair.
> **JUNO:** The lamp's yours. So's the bug, if it wants. Look at it. It wants.
> **JUNO:** When it grows up into an Oathfly, give it that lamp. It'll learn to shine on purpose.
> *(Gets the **Willpower Lamp**. Glimmet joins at A Lv 12 / B Lv 27 / C Lv 40.)*

**Result:** Willpower Lamp, Glimmet. **Use:** Use on Oathfly → Willglow. Sets `CAP_S17_DONE` (unlocks CAP-S18).

---

### CAP-S18: "The Dimmer Switch" (Dread Lamp, Glimmet split)
**Type:** Side / Evolution (split)
**Where:** Rooftop Run, at night   **Trigger:** Visit Rooftop Run at night after CAP-S17   **Needs:** `CAP_S17_DONE`
**Reward:** **Dread Lamp** (villain choice), 1,000 coins (hero choice), flags `CAP_S18_DONE`, `CAP_DIMMER_MET`, `ALIGN` ±10

> *(Every streetlight on the roof clicks off, one by one, as a man in a grey Redactor hoodie walks up. He whispers.)*
> **AGENT DIMMER:** Shhh. Shhh. Don't be scared. The dark is cozy.
> **DIMMER:** Agent Dimmer. I work for... a very serious lady. You'll meet her. Later. Shhh.
> **DIMMER:** I see you have a Willpower Lamp. Cute. Bright. Brave.
> **DIMMER:** But bravery is hard. Every day you have to choose it again. Exhausting.
> *(He holds up a lamp of tarnished yellow glass. Inside, a smoky shape like a giant moth stirs.)*
> **DIMMER:** This is a Dread Lamp. It doesn't shine. It makes OTHER people scared of you.
> **DIMMER:** No more choosing to be brave. You just make the world afraid. Easy. Cozy.
> **DIMMER:** Take it. A gift. Shhh. Nobody has to know.
> **{PLAYER} chooses:**
> - "No thanks. I'd rather be brave than scary." → `ALIGN +10`
>   **DIMMER:** Shhh... so loud. So bright. Fine. Then let's see how brave you are.
>   **BATTLE:** Agent Dimmer (Burlacrow A Lv 15, Glidegrim A Lv 16 / Dreadcrow B Lv 30, Chainglider B Lv 31 / Panicrow C Lv 44, Hellglide C Lv 45, Fearglow C Lv 46)
>   **DIMMER (if you win):** Ow. Too bright. Turning myself off now. Shhh.
>   *(He drops the Dread Lamp as he runs. Officer Bree picks it up the next morning and hands it to Robbie Rook's Confiscated Shelf. The streetlights come back on.)*
>   **BREE (next day, Pageturner):** We found a spooky lamp on the roof! Evidence! It's at Robbie's. Behind glass. Labeled "DO NOT."
>   *(+1,000 coins reward from Bree.)*
> - "Free power? Hand it over." → `ALIGN -10`
>   **DIMMER:** Shhh. Good. Good. Keep it close. It likes Oathflies. And Willglows. Very much.
>   *(Gets the **Dread Lamp**. The streetlights stay dim on Rooftop Run for the rest of the night.)*
>   **CAPTION:** OUR HERO HOLDS THE DREAD LAMP. IT FEELS COLD. AND A LITTLE TOO COMFORTABLE.
> **DIMMER (leaving):** The serious lady will be very interested in you. She hates messy stories.
> **DIMMER:** Choices make messes. Shhh.

**Result:** **Use:** Willglow at Lv 48 with Hero alignment → Oathbeacon. Willglow at Lv 48 with Villain alignment **holding the Dread Lamp** → Fearglow. Hero-choice players can buy the Dread Lamp at Robbie's Confiscated Shelf (2,500 coins). Sets `CAP_S18_DONE`, `CAP_DIMMER_MET` (sets up the Proof Copy arc).

---

### CAP-S19: "Super Smoothie" (Vigor Serum)
**Type:** Side / Evolution item
**Where:** Vim & Vigor Juice Bar, Sparkton   **Trigger:** Talk to Tonia Vim   **Needs:** `CAP_M03_DONE`
**Reward:** **Vigor Serum** (Shellsoldier evolution item), 1,000 coins (choice), flag `CAP_S19_DONE`, `ALIGN` ±5

> *(A bright juice bar with a giant blender on the roof. A woman in a sweatband bounces behind the counter.)*
> **TONIA VIM:** Drink up, buttercup! Welcome to Vim and Vigor! Smoothies with SUPER in them!
> **TONIA:** My big recipe is the Vigor Serum. Don't let the name scare you. It's a smoothie.
> **TONIA:** A really, really good smoothie. One sip and a little Echo feels like a big one.
> **TONIA:** But I'm out of three ingredients! Volt Bananas, Harbor Kelp and Holy Rolls Honey.

*(Three fetches:)*
1. **Volt Bananas:** Bolt-E the robot in Sparkton is guarding a bunch. **BOLT-E:** "BEEP. THESE ARE MY BANANAS. BEEP. I DO NOT EAT BANANAS. BEEP. TAKE THEM."
2. **Harbor Kelp:** Marisol Reef at the diving dock. **MARISOL:** "Kelp? Sure, minnow. The harbor's full of it. I'll trade you for a fish joke." *(Any joke works. She laughs at all of them.)*
3. **Holy Rolls Honey:** Benedetta's bakery. **BENEDETTA:** "For Tonia? Of course! Tell her the shield buns send their love."

> **TONIA:** Blend, blend, BLEND! *(VRRRRRRRRRR!)* One Vigor Serum! Glowing and green and grand!
> *(A skinny little Shellsoldier wearing a too-big helmet peeks in through the door.)*
> **TONIA:** Oh! That's Pip-Squeak. He comes every day. He wants to help at the Hero Hotline.
> **TONIA:** But he's so small, they keep telling him to go home and grow.
> *(Pip-Squeak salutes {PLAYER}. Its helmet slides over its eyes.)*
> *(A businessman in a tracksuit barges in.)*
> **GYM CHAIN BOSS (Mr. Bulk):** That smoothie! I'll buy the recipe for my gyms. 1,000 coins. Kid, you found the stuff. You decide.
> **{PLAYER} chooses:**
> - "Give the first serum to Pip-Squeak. Tonia keeps her recipe." → `ALIGN +5`
>   *(Pip-Squeak sips. It doesn't grow at all. It just stands taller. It runs off to the Hotline booth.)*
>   **TONIA:** Ha! He didn't need muscles. He needed somebody to believe he'd do it. Buttercup!
>   **TONIA:** Here, I'll make you your own. And more anytime. 1,500 coins a cup.
> - "Sell the recipe. 1,000 coins is 1,000 coins." → `ALIGN -5`, +1,000 coins
>   **TONIA:** Oh. Okay. I guess it's... his recipe now. *(She looks at her blender.)*
>   **TONIA:** Well, he can't stop me making ONE for you. Or more. 1,500 coins a cup.
>   *(Pip-Squeak leaves without a serum. Hal at the Hotline mentions the next day: "Little tortoise came by. Wanted to help. Too short for the booth. Sad.")*

**Result:** Vigor Serum. **Use:** Use on Shellsoldier → Serumshell. Tonia sells more for 1,500 coins. Sets `CAP_S19_DONE`.

---

### CAP-S20: "The Forge That Never Cools" (Unbreakable Alloy)
**Type:** Side / Evolution item
**Where:** The Forge, Volta Labs basement   **Trigger:** Talk to Dr. Ingot Forgeworth   **Needs:** `CAP_SEAL_3`
**Reward:** **Unbreakable Alloy** (Ragebadger evolution item, used at Volta Labs), flag `CAP_S20_DONE`, `ALIGN` ±5

> *(A hot basement full of glowing metal. A huge, quiet man in a leather apron stares into a cold furnace.)*
> **DR. INGOT FORGEWORTH:** ...Cold. Two hundred degrees. Pathetic.
> **FORGEWORTH:** Forgeworth. I make alloys. The strongest in the city. But my forge went out.
> **FORGEWORTH:** I need it hotter. Three flames. A salamander's flame. A dingo's night ember. And your own fire.
> **FORGEWORTH:** Then we make Unbreakable Alloy. Hotter.
> *(A scrappy Clawgrit snarls from a corner, three broken little claws on its paw.)*
> **FORGEWORTH:** That one keeps breaking its claws on my anvils. Stubborn. Like me.

*(Three flames:)*
1. **Salamander flame:** any Flareamander-line Echo in the party lights the first burner, or rescue a wild Flareamander stuck in a Sparkton drainpipe.
2. **Night ember:** at night on the harbor road, a Cinderdingo sits by a trash fire. Fill its Redemption bar. It drops an ember into a jar. *(It can then be Inscribed.)*
3. **Your own fire:** any Blaze-type Echo in the party uses a Blaze move on the last burner.
> *(The furnace roars. Forgeworth smiles for the first time.)*
> **FORGEWORTH:** Three thousand degrees. Hotter. Good.
*(Minigame: hammer the glowing metal in time with the beat, three rounds. Miss and it cools; try again.)*
> **FORGEWORTH:** Unbreakable Alloy. It bends for nothing. But the Echo has to bend for it.
> **FORGEWORTH:** Only use it here, at Volta Labs. Near the forge. It remembers the heat.
> **FORGEWORTH:** There's a little left over. Enough for one more thing.
> **{PLAYER} chooses:**
> - "Make the fire escapes in Gutter Alley stronger." → `ALIGN +5`
>   **FORGEWORTH:** ...Good choice. The ladders there are rusty. Kids climb them. Hotter. I mean, yes.
> - "Make me a trophy. A big shiny one." → `ALIGN -5`, gets the **Alloy Trophy** (key item, shows in the Lorebook)
>   **FORGEWORTH:** A trophy. Of yourself. ...It's very shiny. It's very you.
> **FORGEWORTH:** Come back for more alloy. 3,000 coins. And bring heat.

**Result:** Unbreakable Alloy. **Use:** Use on Ragebadger **at Volta Labs** → Adamaul. Forgeworth sells more for 3,000 coins. Sets `CAP_S20_DONE`.

---

### CAP-S21: "A Crown for a Small King" (Royal Herb, Pangolord)
**Type:** Side / Evolution item / Special encounter
**Where:** The Glint Museum, Halftone Harbor, then the Academy Greenhouse, Mayhem Isle   **Trigger:** Enter the Glint Museum after `CAP_M04_DONE`   **Needs:** `CAP_M04_DONE`
**Reward:** Pangolord encounter, **Royal Herb** (Kinglet evolution item, used at the Glint Museum), 2,000 coins (choice), flag `CAP_S21_DONE`, `ALIGN` ±5

> *(A new exhibit: "CROWNS OF CAPEWORTH." Gold circlets, a tin crown from a school play, a crown made of macaroni. One glass case rattles.)*
> **CURATOR OPAL GLINT:** Oh! Oh dear. Something is in the Crown of the First Mayor's case. Something round.
> *(Inside, a little Pangolord is curled into a tight ball, wearing the tiny crown on its tail.)*
> **OPAL:** A Pangolord! The little metal-scaled princes. It must have crawled in for the shiny.
> **OPAL:** It's stuck, poor thing. Curled up so tight its scales locked.
*(Rescue event: gently tap the case three times in rhythm, *tink, tink-tink*. The Pangolord uncurls, blinks, and bows. It can be Inscribed.)*
> **OPAL:** It bowed! How regal. You know, there's an old story about these Echoes.
> **OPAL:** When a Pangolord grows up and becomes a Kinglet, it's not a king yet. Not really.
> **OPAL:** It needs a Royal Herb, eaten here, before a crown. Then its spirit wakes up. The ancestors, they say.
> **OPAL:** The only gardener who grows Royal Herb is Oolong. At the Academy greenhouse.

> *(Mayhem Isle. A greenhouse full of tea plants. A calm old man in a leaf-green apron pours tea.)*
> **GARDENER OOLONG:** Ah. A visitor. Sit. Tea first. Herbs later. Everything later, really.
> **OOLONG:** I was "The Leaf," once. I tried to cover the city in vines. Very fast. Very rude.
> **OOLONG:** The Queen taught me something better. Things that matter grow slowly.
> **OOLONG:** A Royal Herb takes three days. Water, sun and a kind word. One each day.
*(Three in-game days, one task each day:)*
1. **Day 1, Water:** fill a can at the spring by Phoenix Point. **EMBER OKAFOR:** "The gulls guard that spring. They'll judge you. Ignore them."
2. **Day 2, Sun:** carry the pot to the Manor roof at noon. **QUEEN MAYHEM:** "Darling, you're gardening on my roof. How deliciously wholesome."
3. **Day 3, A kind word:** say something kind to the sprout. Any of the three choices works. The sprout wiggles.
> **OOLONG:** It's ready. The Royal Herb. Smell that? Like a thunderstorm in a teacup.
> *(Mr. Moneybags bursts into the greenhouse, top hat first.)*
> **MR. MONEYBAGS:** I say! The ONLY Royal Herb in Capeworth? I must own it. 2,000 coins! I'll keep it in a box!
> **{PLAYER} chooses:**
> - "It's for a Kinglet. It's not for a box." → `ALIGN +5`
>   **MR. MONEYBAGS:** Hmph! Everything has a price! ...Except this, apparently. And that cat.
> - "2,000 coins? Deal." → `ALIGN -5`, +2,000 coins
>   **OOLONG:** ...Hm. Then we grow another. Three more days. Patience is the lesson, you see.
>   *(The player repeats the three days for a second herb.)*
> **OOLONG:** Take it to the Glint. Feed it to a Kinglet in front of the crowns. Then watch.
> **OOLONG:** And come back if you need more. I always have a pot going. 3,000 coins, or three days.

**Result:** Pangolord, Royal Herb. **Use:** Use on Kinglet **at the Glint Museum** → Herbking. Oolong sells more for 3,000 coins (or grows one free in three days). Sets `CAP_S21_DONE`.

---

### CAP-S22: "The Word on the Bridge" (Thunder Word)
**Type:** Side / Evolution item
**Where:** Speech Bubble Bridge, then all over the city   **Trigger:** Talk to Wendell Wordwell at the Lost Words booth   **Needs:** `CAP_S14_DONE`
**Reward:** **Thunder Word** (Kidbolt evolution item), 500 coins, flag `CAP_S22_DONE`, `ALIGN` ±5

> *(A little wooden booth on the bridge, full of glass jars. Each jar holds a glowing word.)*
> **WENDELL WORDWELL:** Salutations! Which is to say, hello! Thank you for saving my booth from that rhino.
> **WENDELL:** This bridge is made of speech bubbles. Sometimes a word falls out. I catch them.
> **WENDELL:** "Gadzooks." "Kerfuffle." "Whippersnapper." Lost words, all. I keep them safe.
> **WENDELL:** But my most precious jar broke in the stampede. The Thunder Word.
> **WENDELL:** A word so strong, a small kid who says it with a brave heart can stand as tall as a hero.
> **WENDELL:** Its five letters scattered across the city like sparks. Which is to say, they're everywhere.

*(Five letter-sparks to find. Each one is a crackling glyph that shows in the Lorebook only as a lightning bolt. The word itself is never written down.)*
1. **Speech Bubble Bridge:** inside a bubble that says "ZZZAP."
2. **Gutter Alley:** in Chef Kwan's noodle pot. **CHEF KWAN:** "My noodles are electric today! Very spicy! Not my fault!"
3. **Rooftop Run:** on top of a water tower. It only shows during a thunderstorm (use the Forecast Remote, CAP-E08, or wait for a storm).
4. **Sparkton:** stuck to the side of the Weather Dome. **DR. NIMBUS:** "Ninety percent chance that's a letter. Ten percent chance it's a very small storm."
5. **Splash Page Plaza:** in the hand of the Captain Valor statue. **CAPTAIN VALOR (passing by):** "Ha! My statue's holding a spark. Stand tall, statue!"
> *(Back at the booth, the five sparks fly together into a new jar. It rumbles.)*
> **WENDELL:** Oh, it's whole! Listen to it hum. Like distant thunder in a teapot.
> **WENDELL:** Now. A word this strong goes to someone who'll use it rightly. Let me see your heart.
> *(A small kid on the bridge is crying. His kite is stuck on the top of a lamppost. A Kidbolt bleats at it.)*
> **{PLAYER} chooses:**
> - "Get the kid's kite down first." → `ALIGN +5`
>   *(Climb the lamppost. The kid cheers. The Kidbolt bounces in circles.)*
>   **WENDELL:** You didn't even ask what was in it for you. Which is to say: you're ready.
> - "Not my kite. Can I have the word now?" → `ALIGN -5`
>   **WENDELL:** ...Hmm. The word works for anyone. But it works best for the kind. Remember that.
>   *(The kid's mom gets the kite down. She glares a little.)*
> **WENDELL:** The Thunder Word. Whisper it to a Kidbolt and stand back. Way back. Thunder is loud.
> **WENDELL:** And a little secret. The word doesn't make the hero. It just lets the hero out.

**Result:** Thunder Word. **Use:** Use on Kidbolt → Wordgoat. Wendell sells more Thunder Words for 2,500 coins ("I have a few spares. Lightning strikes twice. Often.") Sets `CAP_S22_DONE`.

---

### CAP-S23: "The Eye That Opens" (Mystic Eye Amulet, Spell Scroll)
**Type:** Side / Evolution item
**Where:** Curio Corner, Gutter Alley   **Trigger:** Talk to Madame Orla Vey at night   **Needs:** `CAP_SEAL_2`
**Reward:** **Mystic Eye Amulet** (Cloaklemur evolution item), **Spell Scroll** (Dialchin form item), gift **Lemyst**, flag `CAP_S23_DONE`, `ALIGN` ±5

> *(A tiny shop full of crystal balls, dusty books and a cat that is definitely a statue. Probably.)*
> **MADAME ORLA VEY:** Ahh. The cards foresee... a visitor. *(She flips a card. It says "Two Egg Rolls, Large Soup.")*
> **ORLA:** Ignore that. The cards are a takeout menu. The mystery is in the reading.
> **ORLA:** I was once the best stage magician in Capeworth. Hands like lightning. Very proud.
> **ORLA:** Then I hurt my wrists. No more fast tricks. I was so angry I closed the theater.
> **ORLA:** It took me years to learn the slow kind of magic. The kind where you admit you don't know.
> *(A little Lemyst with bandaged paws peeks out from behind a crystal ball.)*
> **ORLA:** That one came in from the rain with sore paws. It's like me. Very clever. Very stubborn.
> **ORLA:** In the back is my mirror room. My Mystic Eye Amulet is in there, in three pieces.
> **ORLA:** Mirrors lie, child. Find the three real shards.

*(Puzzle: the Mirror Room. Twelve reflections of {PLAYER}. Only three shards cast a real shadow. Walk to them using the shadows as clues. Wrong mirrors show a silly face and send you back.)*
> **CAPTION:** THE CAPTION SEES TWELVE OF OUR HERO. THE CAPTION IS OVERWHELMED. THEY'RE ALL WAVING.
> *(The three shards fly together into an amber eye pendant. It is closed.)*
> **ORLA:** The Amulet. Shut tight. It opens only for someone honest about what they don't know.
> **ORLA:** So. Tell me. Do you know everything?
> **{PLAYER} chooses:**
> - "No. Not even close. That's okay." → `ALIGN +5`
>   *(The amber eye opens and glows.)*
>   **ORLA:** There it is. The first spell every sorcerer learns. "I don't know yet."
> - "Pretty much, yeah." → `ALIGN -5`
>   *(The eye stays shut. Orla smiles anyway.)*
>   **ORLA:** Ha! It'll open when you're ready. Come back on any night and try again.
>   *(Next night, talking to Orla gives the same choice again. "No" opens it with no ALIGN change.)*
> **ORLA:** Give the opened Amulet to a Cloaklemur. The cloak will listen to it.
> **ORLA:** And the little one with the bandages? Take it. It needs a teacher who's still learning.
> **ORLA:** Oh, and this. A Spell Scroll. I found it in the mirrors. Dialchin Echoes adore them.
> *(Gets the **Spell Scroll**. Lemyst joins at A Lv 12 / B Lv 27 / C Lv 40.)*
> **ORLA:** One more thing. A Lemyst grows wisest under a full moon, at Phoenix Point, when it's very old.
> **ORLA:** Level fifty-six, they say. The cards say. The menu says. Same thing.

**Result:** Mystic Eye Amulet, Spell Scroll, Lemyst. **Use:** Use the Amulet on Cloaklemur → Arcanemur. Use the Spell Scroll on Dialchin → Spellchin. Orla sells more Amulets (3,000) and Spell Scrolls (2,000). Sets `CAP_S23_DONE`.

---

### CAP-S24: "Undertow" (Trident Shard, Harbor Diving Boots)
**Type:** Side / Evolution item / Gear
**Where:** Halftone Harbor diving dock, then Undertow Grotto   **Trigger:** Talk to Marisol Reef   **Needs:** `CAP_SEAL_4` (Surf)
**Reward:** **Harbor Diving Boots** (Shoes gear), **Trident Shard** (Reefmonarch evolution item), 2,000 coins (choice), flag `CAP_S24_DONE`, `ALIGN` ±10

> *(A dock with a striped diving bell and a woman in a wetsuit wringing out her hair.)*
> **MARISOL REEF:** Ahoy, minnow! Marisol. Diver. Fish whisperer. Bad at whispering.
> **MARISOL:** Something's wrong under the piers. The sea Echoes are scattered. The Finlings won't come home.
> **MARISOL:** There's an old coral throne down in the Undertow Grotto. A golden trident used to sit on it.
> **MARISOL:** Last storm, it broke in three. Without it, the little seahorses have nobody to follow.
> **MARISOL:** You'll need to dive. Here. My spare boots. They're weighted. You'll sink like a happy rock.
> *(Gets the **Harbor Diving Boots**. With them on, bubbling spots in the water can be dived into.)*

> *(Undertow Grotto. Blue light. Kelp sways. Schools of fish part around {PLAYER}.)*
> **CAPTION:** UNDERTOW GROTTO. BENEATH THE CITY, THE SEA KEEPS ITS OWN STORIES.
*(Three dive spots, one trident piece each:)*
1. **The Sunken Ferry:** inside the old ferry's wheelhouse, guarded by a sleepy Rubbledillo.
2. **Coral Hall:** a Finling school swims in a circle around the prong. Swim with them, not against them (follow the circle) and they let you take it.
3. **The Deep Shelf:** a Mobsterpuff and its goons are using the last piece as a fork.
> **MOBSTERPUFF:** *(SQUAWK!)* *(It points its umbrella menacingly.)*
> **BATTLE (wild):** Mobsterpuff (A Lv 20 / B Lv 35 / C Lv 48). *Redemption bar active.*
> *(After the battle, the player holds the three pieces. They click into a whole golden trident.)*
> *(At the coral throne, dozens of Finlings and Tridentides wait.)*
> **CAPTION:** A GOLDEN TRIDENT. IT WOULD LOOK VERY GOOD ON A SHELF. OR IN A MUSEUM. OR IN A SHOP WINDOW.
> **{PLAYER} chooses:**
> - "Put it back on the throne." → `ALIGN +10`
>   *(The trident glows. Every seahorse in the Grotto bows. The water turns warm and gold.)*
>   **MARISOL (back at the dock):** You put it back? Minnow, you're a real one.
> - "Take it. Sell it to the Glint." → `ALIGN -10`, +2,000 coins
>   *(The seahorses scatter. Curator Opal pays, but frowns.)*
>   **OPAL:** I'll display it, of course. With a little sign saying where it came from. I'm sure they miss it.
>   *(Two days later, the trident is back on the throne. A sign at the Glint reads: "RETURNED TO OWNERS. — O.G.")*
> *(Either way, one small chip fell off when the trident clicked together. Marisol polishes it into a gleaming triangle.)*
> **MARISOL:** A chip off the old trident. Ha! Get it? It's a Trident Shard now.
> **MARISOL:** Give it to a Reefmonarch. It'll grow into a real deep-sea ruler.
> **MARISOL:** More chips wash up after storms. Come see me. I'll sell 'em to you at minnow prices. 2,500.

**Result:** Harbor Diving Boots, Trident Shard. **Use:** Use on Reefmonarch → Abyssovereign. Also: Tridentide levels up **at Halftone Harbor** (the docks, the Glint or Undertow Grotto all count) → Reefmonarch. Marisol sells more Trident Shards (2,500). Sets `CAP_S24_DONE`.

---

### CAP-S25: "Brain Freeze" (Coolant Core)
**Type:** Side / Evolution item
**Where:** Mr. Scoops's ice-cream truck, Halftone Harbor, then the Freezer Docks   **Trigger:** Talk to Mr. Scoops Kowalski   **Needs:** `CAP_SEAL_3`
**Reward:** **Coolant Core** (Cryoseal evolution item), Ice Pop x5 (healing), flag `CAP_S25_DONE`, `ALIGN` ±5

> *(A pastel ice-cream truck with a sad, drooping cone on top. A man in a paper hat sighs.)*
> **MR. SCOOPS KOWALSKI:** Well, that's a sprinkle of trouble. A whole sundae of trouble.
> **SCOOPS:** My freezer's dead. The coolant core got pinched. My Rocky Harbor flavor is now Rocky Soup.
> **SCOOPS:** I think it went into the old Freezer Docks. Somebody's taking every coolant core in town.
> **SCOOPS:** And it's getting colder down there every day. Brrr. Brain freeze, the whole block.

> *(The Freezer Docks. Frost on every wall. Chillpups slide across the floor. In the center, a lab full of humming coolant cores.)*
> *(A woman in a frosted visor and a chunky refrigerated coat stands very still.)*
> **DR. GELIDA RIME:** Leave. Please. I need it cold. I need it all to stay exactly as it is.
> **RIME:** My lab partner and I worked here for ten years. Then she moved across the sea.
> **RIME:** If it stays frozen, it's still that last good day. Nothing changes. Nothing leaves.
> **RIME:** If you want a core back, you'll have to take it. And I don't let things go easily.
> **BATTLE:** Dr. Gelida Rime (Chillpup A Lv 18, Frostbill A Lv 18, Cryoseal A Lv 20 / Cryoseal B Lv 33, Slidequin B Lv 34, Cryoseal B Lv 35 / Glaciarch C Lv 47, Glacierking C Lv 47, Coldwolf C Lv 48)
> **RIME (if you win):** ...The cores are warming. Things are changing. I hate that.
> **RIME:** Take them. Take them all. I don't care anymore.
> **{PLAYER} chooses:**
> - "Only Mr. Scoops's core. And... want to get ice cream?" → `ALIGN +5`
>   **RIME:** ...Ice cream. In a freezer. With a stranger. *(a tiny laugh)* ...Fine. Vanilla.
>   *(At the truck, Rime and Scoops talk about coolant for an hour. She starts helping him fix trucks.)*
>   **SCOOPS:** She's a genius! My truck's never been colder! Here, kid, have some pops. And a spare core.
> - "All of them. Coolant cores sell for a lot." → `ALIGN -5`, +1,500 coins
>   **RIME:** ...Of course. Everyone takes something. *(She turns away.)*
>   **SCOOPS:** You got my core! And... all the others? Whoa. Okay. I'll take one. You do you, kid.
> **SCOOPS:** Here's a spare core for your trouble. Give it to a Cryoseal. It'll chill out. In a big way.

**Result:** Coolant Core, Ice Pop x5. **Use:** Use on Cryoseal → Glaciarch. Also: Chillpup at Lv 24 **during snow** → Cryoseal (the Freezer Docks count as snow; so does the Weather Dome Snow Room). Mr. Scoops sells more cores for 2,500 ("Hero prices. Rocky Harbor prices."). If the hero choice was made, Dr. Rime appears in the Freezer Docks afterward as a rematch trainer at the player's tier +2. Sets `CAP_S25_DONE`.

---

### CAP-S26: "Making Amends" (Hoverbike, Penance Chain, Ember-Stripe Helmet)
**Type:** Side / Evolution item / Gear
**Where:** Revva's Hoverbike Rental, Halftone Harbor road, then all over the city   **Trigger:** Talk to Grandma Revva Dunmore   **Needs:** `CAP_SEAL_2`
**Reward:** **Hoverbike** (rideable), **Penance Chain** (Chaindingo evolution item), **Ember-Stripe Helmet** (Head gear), flag `CAP_S26_DONE`, `ALIGN` ±5

> *(A garage of hovering motorbikes. A tiny old woman in a leather jacket polishes one with her sleeve.)*
> **GRANDMA REVVA DUNMORE:** Vroom. You're the Echoweaver. Vroom means "hello." Also "okay." Also "move."
> **REVVA:** Revva Dunmore. Stunt rider. Forty years of jumps, loops and one ill-advised ramp.
> **REVVA:** I broke a lot of things back then. Fences. Fruit stands. One very nice gazebo.
> **REVVA:** Never once said sorry. Too fast to stop. Now I'm slow enough to think about it.
> *(A Cinderdingo pup sits at her feet, smoke curling from its ears. It looks guilty.)*
> **REVVA:** This one's like me. Knocked over every trash can on the harbor road. Doesn't mean it.
> **REVVA:** So we're doing an Amends Run. Five stops. Five sorries. You drive, I'll talk.
> **REVVA:** Here's a helmet. Safety first. Then speed. Then more safety.
> *(Gets the **Ember-Stripe Helmet**. Revva unlocks the **Hoverbike** for the player.)*
> **REVVA:** Every sorry, I add a link to this. My Penance Chain. Each link is a promise to do better.

*(The Amends Run: ride the Hoverbike to five stops. Each stop is a short scene. After each, a link is added to the chain.)*
1. **Fruit stand, Splash Page Plaza:** **FRUIT SELLER:** "Revva Dunmore! You flipped my apples in '84! ...Sorry accepted. Want a pear?"
2. **The gazebo, Mayhem Isle:** **QUEEN MAYHEM:** "You broke my gazebo! I was going to break it myself! For drama! ...Fine. Forgiven."
3. **Gutter Alley fence:** the fence is long gone. Revva paints a little "SORRY" on the new one, with the owner's okay.
4. **Rooftop Run:** a billboard she once jumped through. **ZURI ZANE:** "That hole's still there! We use it as a shortcut! Thank you!"
5. **Big Lou's crane, Halftone Harbor:** **BIG LOU:** "You knocked my lunch into the sea. Twice. No. I don't accept."
> **REVVA:** ...Well. Vroom. Can't win 'em all.
> **{PLAYER} chooses:**
> - "Saying sorry was still right, even if he says no." → `ALIGN +5`
>   **REVVA:** Hm. Yeah. A sorry isn't a coupon. You don't get something back. You just give it.
>   **BIG LOU (calling after them):** ...Hey. Wait. Okay. Fine. Bring me a sandwich sometime. Then we're even.
> - "Forget him. Let's go do a jump." → `ALIGN -5`
>   **REVVA:** Ha! Old habits. ...No. Not today, kid. Not today.
> **REVVA:** Five links. A whole chain. Here. Give it to the little dingo when it's grown.
> **REVVA:** Have it ride with the chain on. A thousand steps on the bike. Every step's a promise kept.
> **REVVA:** And when it's a big blue-flame thing? Don't be scared of it. Flames that say sorry burn warm.
> *(Gets the **Penance Chain**. Revva lets the player keep the Hoverbike. Riding steps now show in the Lorebook.)*

**Result:** Hoverbike, Penance Chain, Ember-Stripe Helmet. **Use:** Chaindingo levels up **holding the Penance Chain after riding 1,000 steps on the Hoverbike** (Revva's Odometer counts) → Penancer. Also: Cinderdingo at Lv 24 at night → Chaindingo. The Penance Chain isn't used up. Sets `CAP_S26_DONE`.

---

### CAP-S27: "Bloom and Doom" (Toxic Bloom, Vinewraith)
**Type:** Side / Evolution item / Special encounter
**Where:** Bramblemire Bayou   **Trigger:** Enter the Bayou for the first time   **Needs:** `CAP_M04_DONE`
**Reward:** **Toxic Bloom** (Thornlizard and Bogroot evolution item), Vinewraith encounter, 1,500 coins (choice), flag `CAP_S27_DONE`, `ALIGN` ±5

> **CAPTION:** BRAMBLEMIRE BAYOU. BEHIND THE BOARDWALK, WHERE THE CITY LETS THE SWAMP KEEP SOME SECRETS.
> *(A stilt house above green water. A woman in a muddy lab coat is talking to a fern.)*
> **PROFESSOR WILHELMINA SPRIG:** Yes, yes, I know. You're thirsty. Hello, human. I'm talking to the fern first.
> **SPRIG:** Professor Sprig. Botany. The Toxic Bloom is my life's work. Don't worry. It's not THAT toxic.
> **SPRIG:** One sniff and you sneeze for an hour. Echoes that love plants go wild for it.
> **SPRIG:** But a gang of Vinegeckos has taken over my Bloom patch. They're very possessive. And thorny.
> **BATTLE (wild):** Thornlizard (A Lv 19 / B Lv 34 / C Lv 47). *Redemption bar active.* Then a wild Vinegecko (same tier, -2 levels).
> **CAPTION:** THE GECKOS RETREAT. THE PATCH IS FREE. IT IS VERY PINK. THE CAPTION IS SNEEZING.
> **SPRIG:** Oh, well done. Pick one. Just one, mind. The swamp needs the rest for its bees.
> *(A man in a fancy suit squelches up: Monsieur Parfum, a perfume maker.)*
> **MONSIEUR PARFUM:** Mon dieu! The Toxic Bloom! Pick them ALL. I'll make a perfume. "Eau de Sneeze." 1,500 coins!
> **{PLAYER} chooses:**
> - "Just one. The bees need the rest." → `ALIGN +5`
>   **SPRIG:** Thank you. The fern thanks you too. It's shy. It won't say so.
> - "All of them, for 1,500 coins." → `ALIGN -5`, +1,500 coins
>   **SPRIG:** ...Oh. Well. They grow back. Slowly. *(She pats the empty soil.)* Sorry, little patch.
> **SPRIG:** Hold the Bloom on a Thornlizard and let it level. Or a Bogroot who loves you dearly.
> **SPRIG:** I'll have more next week. 2,000 coins. Or free if you water the patch for me.

> *(On the way out, an old woman on a rocking chair waves from her porch.)*
> **MAMA LUCINE:** Now, child. Come sit a minute. You've been in my swamp. You should hear its story.
> **MAMA LUCINE:** There's a guardian out here. A big cat in a mask, deep in the trees.
> **MAMA LUCINE:** My grandmama saw it. My mama saw it. I saw it, when I was little like you.
> **MAMA LUCINE:** Folks say it never dies. It doesn't. Not exactly. When it gets old, its child puts on the mask.
> **MAMA LUCINE:** Same mask. Same job. Different heart inside. That's how a legend stays young.
> **MAMA LUCINE:** It only shows itself to folks who've been kind to the swamp. Go see the Old Guardian's Tree. At night.
*(If the player chose "Just one," the Old Guardian's Tree shows the encounter right away. If they picked them all, they must first water Sprig's patch once (it regrows in two in-game days).)*
> *(The Old Guardian's Tree, at night. Fireflies. A clouded leopard in an indigo bodysuit and black mask drops silently from a branch.)*
> **CAPTION:** THE GUARDIAN OF THE BAYOU. OLD AS THE TREES. YOUNG AS THIS MORNING.
> **BATTLE (special):** Vinewraith (A Lv 20 / B Lv 36 / C Lv 50). It is a Hero Echo, so after one round it stops, bows, and lets the Rescue zone appear.
> *(It can be Inscribed once per save. If the player doesn't, it returns to the tree and can be found again any night.)*

**Result:** Toxic Bloom, Vinewraith (special, one per save). **Use:** Thornlizard levels up **holding the Toxic Bloom** → Florakine. Bogroot levels up **holding the Toxic Bloom with max Bond** → Mireguard. Sprig restocks Blooms weekly (2,000 coins, or free after watering). Sets `CAP_S27_DONE`.

---

### CAP-S28: "The Riddle Boards of Back Issues" (Puzzlerot, Two-Sided Cape)
**Type:** Side / Evolution (riddles) / Gear
**Where:** Back Issues, Splash Page Plaza, then five boards around the city   **Trigger:** Talk to Gus Panelli after `CAP_SEAL_2`   **Needs:** `CAP_SEAL_2`
**Reward:** gift **Puzzlerot**, **Two-Sided Cape** (Back gear), 1,000 coins, flag `CAP_S28_DONE`, `ALIGN` ±5

> **GUS PANELLI:** Kid! C'mere. I got a new thing. Riddle boards. Five of 'em, all over town.
> **GUS:** A puzzle-crazy parrot Echo's been leaving riddles on my shop window every night. I love it.
> **GUS:** I put up five boards for it. Solve all five and that little parrot'll respect you forever.
> **GUS:** Puzzlerots, they're called. They grow up when their trainer's solved every board. Brains, kid. Brains.
> **GUS:** Here's the first one. Right on my counter.

**The five boards** (three wrong answers each; a wrong answer just says "TRY AGAIN!" in a puzzle-piece speech bubble):
1. **Back Issues counter:** "I have pages but I'm not a book of words. Panels but I'm not a house. Heroes but I'm not a city." → **A comic.** *(Wrong: "A newspaper," "A window," "Captain Valor.")*
   > **GUS:** Ha! Got it! And look who flew in to watch. *(A Puzzlerot lands on the cash register.)* It's yours, if it'll have you.
   > *(Gift Puzzlerot at A Lv 12 / B Lv 27 / C Lv 40.)*
2. **Gutter Alley, next to the Mischief Board:** "I follow every hero and never help. In the morning I'm tall. At noon I'm almost gone." → **A shadow.**
3. **Sparkton, outside Volta Labs:** "I'm in every fight, but nobody touches me. I'm only a word, but I hit hard." → **A sound effect.** *(Wrong: "A punch," "A referee," "Dr. Volta.")*
4. **Halftone Harbor, the ferry office:** "The more you share me, the bigger I grow. Keep me to yourself and I get small." → **A laugh.**
5. **Mayhem Isle, the Manor steps:** "When the city calls, I climb the sky. When the city sleeps, I close my eye." → **The Valor Signal.**
> *(At the fifth board, a lanky man in a bowler hat and purple waistcoat is waiting.)*
> **PERCIVAL PUZZLEWIT:** Ah-ha! The riddle-solver! I am Percival Puzzlewit. I write the hard ones.
> **PERCIVAL:** I'll make you a deal. I have every answer, on this card. Take it. Skip the thinking.
> **{PLAYER} chooses:**
> - "No thanks. I'd rather solve it myself." → `ALIGN +5`
>   **PERCIVAL:** Ugh! Honest AND clever! My least favorite combination! Battle me, then!
> - "Give me the card." → `ALIGN -5`
>   **PERCIVAL:** Ha-HA! Here. *(The card says "ANSWER: THINK HARDER.")* A riddle about riddles! Now, battle!
> **BATTLE:** Percival Puzzlewit (Puzzlerot A Lv 18, Ferretch A Lv 18, Possumlaw A Lv 19 / Enigmaw B Lv 34, Elastoret B Lv 34, Verdictpos B Lv 35 / Enigmaw C Lv 47, Pliamind C Lv 47, Coinflux C Lv 48, Powermole C Lv 47)
> **PERCIVAL (if you win):** Defeated! Which is the answer to my favorite riddle: "What am I right now?"
> *(Then the player solves board 5.)*
> **GUS (back at the shop):** All five! Kid, your Puzzlerot's gonna grow a whole new hat.
> **GUS:** And here. I've been saving this. It's a cape. Gold on one side. Green-black on the other.
> **GUS:** Like Aegisor and Malefax. Two stories, one piece of cloth. You flip it to match your mood.
> **GUS:** I got it in '79 from a guy who said he was "both, depending on the day." Never knew his name.

**Result:** Puzzlerot, Two-Sided Cape, 1,000 coins. **Use:** Puzzlerot **levels up after all five boards are solved** → Enigmaw. Sets `CAP_S28_DONE`, `CAP_RIDDLES_5`.

---

### CAP-S29: "The Hero Day Fund Drive" (Hero Day Fund coin)
**Type:** Side / Evolution item
**Where:** Holy Rolls Bakery, Splash Page Plaza, then all five districts   **Trigger:** Talk to Baker Benedetta after `CAP_M04_DONE`   **Needs:** `CAP_M02_DONE`, `CAP_M04_DONE`
**Reward:** **Hero Day Fund coin** (Molegrand evolution item, held), Shield Bun x5 (healing), flag `CAP_S29_DONE`, `ALIGN` ±5

**If the player returned the fund in CAP-M02:**
> **BENEDETTA:** My favorite Echoweaver! The parade was a dream, thanks to you!
> **BENEDETTA:** I had souvenir coins made. Gold, with a little shield bun on the front.
**If the player kept the fund in CAP-M02:**
> **BENEDETTA:** Oh. Hello. *(a long pause)* ...You know what? Everyone deserves a second chance. Even you.
> **BENEDETTA:** Next year's parade needs funding. Help me with a fund drive, and we'll call it even.
**(Both continue:)**
> **BENEDETTA:** I'm collecting for next Hero Day. Five districts, five donors. Will you go ask?
> **BENEDETTA:** Every donor gets a Hero Day Fund coin. And so does the one who collects. That's you!

*(Five donors, one per district:)*
1. **Splash Page Plaza:** **MR. MONEYBAGS:** "A donation? Ha! Here's ten coins. ...Fine, a thousand. People are WATCHING." *(His Molegrand nods smugly.)*
2. **Gutter Alley:** **CHEF KWAN:** "One noodle's worth! Very generous! For a noodle!"
3. **Sparkton:** **DR. VOLTA:** "For the parade? Take my lunch money! I'll eat... a battery. No. A sandwich. I'll find a sandwich."
4. **Halftone Harbor:** **BIG LOU:** "For the bakery? Sure. Benedetta made my wedding cake. Stood twelve feet tall."
5. **Mayhem Isle:** **QUEEN MAYHEM:** "A charity drive! Darling, I've robbed a thousand of these. Giving to one is thrilling."
> *(The jar is full and heavy. On the way back, the player passes the Ink Shop. A sign reads: "GILDED INK, 300 COINS.")*
> **CAPTION:** A VERY FULL JAR. A VERY SHINY INK. NOBODY IS LOOKING.
> **{PLAYER} chooses:**
> - "Add 500 of my own coins to the jar." → `ALIGN +5`, -500 coins
>   **BENEDETTA:** You ADDED to it? Oh, you buttered biscuit. Two coins for you. One to keep, one to hold.
> - "Take 300 out for a Gilded Ink. Who'll notice?" → `ALIGN -5`, +1 Gilded Ink
>   **BENEDETTA:** *(counting)* ...Hmm. Three hundred short. Oh well. People forget to drop things in.
> **BENEDETTA:** Here's your Hero Day Fund coin. Some fancy Echoes love these. Rich ones. Who want to look generous.
> **MR. MONEYBAGS (passing by):** I heard that. My Molegrand holds three. It's very generous. Ask anyone.

**Result:** Hero Day Fund coin. **Use:** Molegrand at Lv 24 **holding the Hero Day Fund coin** → Tycoonmole. Tycoonmole at Lv 38 **at Steele Tower** → Powermole. Powermole **with Villain alignment, use an Arc Core** (sold by Intern Ohmar, CAP-S04) → Megacorp. Benedetta gives a new coin each Hero Day (once per in-game month) or sells them for 1,000. Sets `CAP_S29_DONE`.

---

### CAP-S30: "Glowing Problems" (Glowing Isotope, Lab Goggles)
**Type:** Side / Evolution item / Gear
**Where:** The Isotope Lab, Sparkton   **Trigger:** Talk to Dr. Hana Halflife   **Needs:** `CAP_M03_DONE`
**Reward:** **Glowing Isotope** (Dialchin form item), **Lab Goggles** (Head gear), flag `CAP_S30_DONE`, `ALIGN` ±5

> *(A lab with hazard stripes on everything. A short woman in huge goggles is crawling under a table.)*
> **DR. HANA HALFLIFE:** Half a moment! Half a moment! I've lost something. Half of something.
> **HANA:** Dr. Hana Halflife. I study isotopes. Glowing rocks. Perfectly safe. Mostly. Half-mostly.
> **HANA:** My Glowing Isotope bounced out of its jar. It's very bouncy. It's somewhere in Sparkton.
> **HANA:** If Dr. Volta finds out, I'll be on half-days forever. Help me catch it? Here. Goggles. Safety first.
> *(Gets the **Lab Goggles**.)*

*(A chase: the isotope is a bouncing green-yellow spark. Three spots, each with a short catch minigame using the containment jar.)*
1. **Volta Labs roof:** it bounces off a Crackleglide, which zaps it farther. Catch it on the third bounce.
2. **The Micro Lab:** it's in a Pipshrew's beetle nest. **PROFESSOR TEENY (whispering):** "Shhh. Gently. The ants are napping."
3. **The Weather Dome Storm Room:** it's bouncing between lightning bolts. Time it between flashes.
> *(The jar snaps shut. The isotope glows happily inside.)*
> **HANA:** Caught! Wholly caught! Not half! Wholly!
> **HANA:** Now. Do I tell Dr. Volta? Lab rules say every leak gets reported. But I'm SO embarrassed.
> **{PLAYER} chooses:**
> - "Report it. Rules keep people safe." → `ALIGN +5`
>   **DR. VOLTA (bursting in):** A leak? Hana! ...You reported it right away? Gold star! Safety star! Eureka!
>   **HANA:** I'm not in trouble? I'm... half in trouble? No trouble! Wow.
> - "Keep it quiet. Our secret." → `ALIGN -5`
>   **HANA:** Shhh. Our secret. *(She looks guilty.)* Half of me feels better. The other half doesn't.
> **HANA:** You know what? Keep that isotope. I've got a spare. Dialchin Echoes go wild for them.
> **HANA:** One touch and they glow up. Literally. Their whole fur goes neon.

**Result:** Glowing Isotope, Lab Goggles. **Use:** Use on Dialchin → Isotchin. Hana sells more for 2,000. Sets `CAP_S30_DONE`.

---

### CAP-S31: "Moonlight Errand" (Moon Charm, Skyline Cape)
**Type:** Side / Evolution item / Gear
**Where:** Rooftop Run, at night   **Trigger:** Talk to Stargazer Sol Okoro at the Observatory water tower   **Needs:** `CAP_SEAL_3` (Glide)
**Reward:** **Moon Charm** (Dialchin form item), **Moon Almanac** (key item: shows the next full moon), **Skyline Cape** (Back gear), flag `CAP_S31_DONE`, `ALIGN` ±10

> *(A water tower with a telescope poking out of its roof. A man in a star-print scarf whispers at the sky.)*
> **STARGAZER SOL OKORO:** Hello, moon. You look tired tonight. ...Oh! A visitor. Shhh, she's listening.
> **SOL:** Sol Okoro. I keep a calendar for the moon. Every phase, every eclipse, every grumpy cloud.
> **SOL:** But my telescope's lens is gone. Somebody snatched it. Fast. Fluffy tail.
> **SOL:** Without it, I can't tell when the full moon comes. The Lunamoths will be so confused.
> **SOL:** The thief went across the roofs. You can glide, yes? Follow the shiny.

*(A rooftop chase at night, gliding over five gaps. A Ringburgle is always one roof ahead, giggling. At the last roof, a woman in a teal scarf and night-vision monocle catches the Ringburgle and pockets the lens herself.)*
> **VELVET VANE:** Thank you, darling. You chased it right to me. Velvet Vane. I collect shiny things.
> **VANE:** Lenses. Jewels. Moonlight, if I could bottle it. This one's a lovely lens.
> **BATTLE:** Velvet Vane (Ringburgle A Lv 16, Blinkaye A Lv 16, Prowltail A Lv 18 / Prowltail B Lv 31, Poofaye B Lv 31, Heistress B Lv 33 / Heistress C Lv 45, Poofaye C Lv 45, Crescentmoth C Lv 45, Shroudmink C Lv 46)
> **VANE (if you win):** Oh, you're good. Very good. Let's make a deal, darling.
> *(She opens her coat. Rows of glittering stolen jewels.)*
> **VANE:** The lens goes back to the moon man. And you take a handful of these. Nobody's missed them yet.
> **{PLAYER} chooses:**
> - "Everything goes back. The lens AND the jewels." → `ALIGN +10`
>   **VANE:** Everything? Ugh. Heroes. ...You know, it's not as fun when someone's honest about it.
>   *(Vane hands it all over and glides off. The jewels go to Officer Bree. The Daily Caption reports "MYSTERY GEMS RETURNED.")*
> - "Deal. The lens goes back. The jewels go in my pocket." → `ALIGN -10`, +2,000 coins (sold later at Robbie's)
>   **VANE:** A partner in crime! We should do brunch. *(She vanishes in a puff of teal.)*
>   **CAPTION:** OUR HERO GLIDES BACK WITH A LENS AND VERY HEAVY POCKETS.
> *(Back at the water tower. Sol fits the lens. He gasps.)*
> **SOL:** There she is. Ohh, she's three days from full. Look at her.
> **SOL:** Here. My Moon Almanac. It tells you when she's full, anywhere in the six Realms.
> **SOL:** A Lunamoth that levels up under a full moon, right here on Rooftop Run, grows into a Moonsentry.
> **SOL:** And this. A Moon Charm. Hold it to a Dialchin at night and... well. It gets a little shaggy.
> **SOL:** And you glided like a pro tonight. Take this cape. It's an old one of mine. Rooftop silk.
> **SOL:** It catches the air better than anything. You'll reach roofs nobody else can.
> *(Gets the **Skyline Cape**.)*

**Result:** Moon Charm, Moon Almanac, Skyline Cape. **Use:** Use the Moon Charm on Dialchin **at night** → Wolfchin. Lunamoth at Lv 22 at night → Crescentmoth. Crescentmoth levels up **under a full moon on Rooftop Run** → Moonsentry. Sol sells more Moon Charms (2,000). Sets `CAP_S31_DONE`.

---

### CAP-S32: "Partner or Solo" (Wrenlet split, Patchwork Cargo Pants)
**Type:** Side / Evolution (split by choice)
**Where:** Robbie Rook's Gadget Pawn and the Roost, Gutter Alley; Halftone Harbor   **Trigger:** Talk to Robbie after CAP-S02   **Needs:** `CAP_S02_DONE`, `CAP_SEAL_2`
**Reward:** gift **Wrenlet**, **Patchwork Cargo Pants** (Bottom gear), flag `CAP_S32_DONE`, `ALIGN` ±5

> **ROBBIE ROOK:** Hey, partner! The junior partner kind. Like me. Got a sec? Got a story?
> *(A tiny Wrenlet in an orange vest cartwheels across the counter.)*
> **ROBBIE:** This little wren's been following me around for a week. Reminds me of me at its age.
> **ROBBIE:** Flips. Tricks. Holding the flashlight. Following the big shadow everywhere.
> **ROBBIE:** Then one day I grew up. And I had a choice. Stay the Nightjar's partner... or go find my own city.
> **ROBBIE:** I went. Down to the harbor. Made my own name for a while. Then I came back and opened this shop.
> **ROBBIE:** Neither choice was wrong, kid. That's the thing nobody tells you.
> **ROBBIE:** Tonight the Nightjar's on a case. Come on. Bring the wren. Let it see both sides.

> *(Night. The Roost. The Nightjar is studying a map of the harbor.)*
> **NIGHTJAR:** Robbie. You're late.
> **ROBBIE:** We never set a time!
> **NIGHTJAR:** ...Hm. You always say that.
> **NIGHTJAR:** Case. A crate of Hero Snacks stolen from the Ink Shop. Tracks lead two ways. Alley and harbor.
> **NIGHTJAR:** I take the alley. You take—
> **ROBBIE:** The harbor. On my own. Yeah. Like old times.
> *(Robbie whispers to {PLAYER}.)*
> **ROBBIE:** Psst. The Nightjar keeps secret case notes in that drawer. Want to peek? Get a head start?
> **{PLAYER} chooses:**
> - "Just ask them for the notes." → `ALIGN +5`
>   **NIGHTJAR:** ...You asked. Good. Here. *(hands over a notecard)* Partners share.
> - "Peek in the drawer." → `ALIGN -5`
>   **NIGHTJAR (without turning around):** I saw that. ...Take the card. Next time, ask.
> **NIGHTJAR:** Echoweaver. Choose. Alley with me, or harbor with Robbie.
> **{PLAYER} chooses (no `ALIGN` change, sets which path the scene shows):**
> - "Alley, with you." *(sets `CAP_WREN_LOYAL`)* → The player and the Nightjar follow the tracks to a Gigglet nest. Battle a wild Gigglet. The Wrenlet copies every move the Nightjar makes, perfectly.
>   **NIGHTJAR:** It learns fast. It watches. A good partner watches.
> - "Harbor, with Robbie." *(sets `CAP_WREN_SOLO`)* → The player and Robbie track the crate to a ferry. Battle a wild Mobsterpuff. The Wrenlet zooms ahead on its own and finds the crate first.
>   **ROBBIE:** Look at that! It didn't wait for anybody. It's got its own style. Its own city, maybe.
> *(Back at the shop. The crate is returned either way.)*
> **ROBBIE:** Here's the deal, kid. When that wren grows up into a Sidewren, it'll choose.
> **ROBBIE:** Level thirty-four with a Nightpip, a Gadgebat, a Vigilbat or a Cowlord in your party? It stays a partner.
> **ROBBIE:** Level thirty-four at the harbor, with no other Cape-type Echo around? It goes solo. Its own hero.
> **ROBBIE:** Both are good. Both are brave. Just make sure it's the wren's choice too.
> **ROBBIE:** Take it. And these pants. Pockets on the pockets. They beep near hidden stuff.
> *(Gift Wrenlet at A Lv 12 / B Lv 27 / C Lv 40. Gets the **Patchwork Cargo Pants**.)*
> **NIGHTJAR (from the doorway):** Robbie. ...You were a good partner.
> **ROBBIE:** *(quietly)* ...Yeah. I know. Thanks.

**Result:** Wrenlet, Patchwork Cargo Pants. **Use:** Sidewren at Lv 34 **with any Nightpip-line Echo in the party** (Nightpip, Gadgebat, Vigilbat, Cowlord) → Partnerwren (Loyal path). Sidewren at Lv 34 **at Halftone Harbor with no other Cape-type Echo in the party** → Soarwing (Solo path). If both are true at once, the Loyal path wins. The flag from this scene does not lock the path; it only changes later lines from Robbie. Sets `CAP_S32_DONE`.

---

### CAP-S33: "The Ledger" (Minkspy split)
**Type:** Side / Evolution (split)
**Where:** Gutter Alley, then Steele Tower   **Trigger:** Find a black envelope under the door of the Healing Inn in Gutter Alley at night   **Needs:** `CAP_SEAL_3`
**Reward:** gift **Minkspy**, 2,000 coins, flag `CAP_S33_DONE`, `ALIGN` ±10

> *(The envelope has a red diamond seal. Inside: "BACK OFFICE. MIDNIGHT. COME ALONE. — T.")*
> *(A hidden office behind the noodle stand. A woman in a black suit writes in a little red book.)*
> **MADAME TALLY:** You came. Noted. *(she writes)* Sit.
> **TALLY:** I run the Ledger. We collect secrets. We trade them. Everyone owes us something.
> **TALLY:** I need a small favor. Steele keeps a file on the 13th floor. The Quiet Squad file.
> **TALLY:** Bring it to me. In return, the Ledger will owe YOU. That's worth more than coins.
> *(A sleek little Minkspy slips out of a vent and sits on Tally's desk.)*
> **TALLY:** My best student. Trained since it was a kit. Never fails a job. Noted.

> *(Steele Tower, 13th floor. A quiet office. A calm man in a grey suit looks up from a desk.)*
> **AGENT ASH AVERY:** You're here for the file. Tally sent you. I'd know her envelopes anywhere.
> **ASH:** I used to work for her. Raised in the Ledger. Best at everything. Never asked why.
> **ASH:** One day a job went wrong, and somebody I was supposed to trick helped me instead.
> **ASH:** That was the day I left. Now I work for Steele. Quiet Squad. We protect people who don't know they need it.
> **ASH:** The file is on my desk. I won't stop you. That's the point. It has to be your choice.
> **{PLAYER} chooses:**
> - "I'm not taking it. Let's catch the Ledger instead." → `ALIGN +10`
>   **ASH:** ...Then let's go. Quietly.
>   *(Back at the back office, Ash and the player walk in together.)*
>   **TALLY:** Ash. Of course. Noted. *(She closes her book with a snap.)* Very well.
>   **BATTLE:** Madame Tally (Minkspy A Lv 17, Siphunk A Lv 17, Stingmink A Lv 19 / Stingmink B Lv 33, Drainskunk B Lv 33, Ledgermink B Lv 36 / Shroudmink C Lv 47, Absorbuna C Lv 46, Hexlynx C Lv 46, Coldwolf C Lv 47)
>   **TALLY (if you win):** Noted. Very, very noted.
>   *(Bree's officers arrive. The little Minkspy hesitates, then hops onto {PLAYER}'s shoulder.)*
>   **ASH:** It's choosing. That's the first choice it's ever made. Look after it.
> - "Take the file to Tally." → `ALIGN -10`
>   **ASH:** ...Understood. *(He doesn't move.)* Good luck. I mean that.
>   *(Back at the back office.)*
>   **TALLY:** The file. Noted. *(She opens it. It's empty except for one line: "WE KNEW YOU'D COME. — A.A.")*
>   **TALLY:** Ha. Clever Ash. Still, you did the job. The Ledger owes you.
>   **TALLY:** Ash will want his file back. And he'll fight for it. Let's see you finish the job.
>   **BATTLE:** Agent Ash Avery (Minkspy A Lv 17, Molesense A Lv 17, Stingmink A Lv 19 / Stingmink B Lv 33, Radarmole B Lv 33, Defectra B Lv 36 / Valormink C Lv 47, Alleyward C Lv 46, Thawolf C Lv 46, Redeemfang C Lv 47)
>   **ASH (if you win):** You're good. So was I. That's never the question, though.
>   **TALLY:** Take my student. It'll learn from you. Noted.
> **CAPTION:** A LITTLE MINK WITH A RED CREST. ONE DAY, IT WILL CHOOSE A SIDE OF ITS OWN.
> **ASH (Pageturner, later, either path):** Minkspies grow into Stingminks. At thirty-six, they pick. Hero, or Ledger. Your cape decides.

**Result:** Minkspy (A Lv 12 / B Lv 27 / C Lv 40), 2,000 coins. **Use:** Stingmink at Lv 36 with Hero alignment → Defectra (then Max Bond → Valormink). Stingmink at Lv 36 with Villain alignment → Ledgermink (then level up → Shroudmink). Sets `CAP_S33_DONE`, `CAP_LEDGER_HERO` or `CAP_LEDGER_VILLAIN`.

---

### CAP-S34: "Field Trip" (Quillode split, Reformer's Gloves, Telepakari)
**Type:** Side / Evolution (split) / Gear / Special encounter
**Where:** Magnet Garden, Mayhem Isle, then the Halftone Harbor scrapyard, then the Thinking Tower   **Trigger:** Talk to Queen Mayhem after `CAP_SEAL_4`   **Needs:** `CAP_SEAL_4`
**Reward:** **Reformer's Gloves** (Accessory gear), Telepakari encounter, flag `CAP_S34_DONE`, `ALIGN` ±10

> **QUEEN MAYHEM:** Darling! I need a chaperone. The Academy has a field trip. To the scrapyard.
> **QUEEN MAYHEM:** Our guest teacher is Lodestar Lucius. Master of magnets. Former villain. Current grump.
> **QUEEN MAYHEM:** He's been... thinking. About his old ways. Keep an eye on him. And the students.

> *(The Magnet Garden: sculptures of floating nails and bolts. An old man in a long navy coat holds a copper helm under one arm.)*
> **LODESTAR LUCIUS:** Attract, repel. Attract, repel. Ah. The Queen's spy. Don't look so innocent.
> **LUCIUS:** I lived through hard times. The city once feared people like me. Echoes like mine.
> **LUCIUS:** So I decided to be feared FIRST. I lifted bridges. I made the city kneel. For a while.
> **LUCIUS:** Now Mayhem wants me to TEACH. Children. *(sigh)* Let's go.

> *(The scrapyard. Six Academy students. A Quillode floats bolts in the air. Pemberton is drawing everything.)*
> **PEMBERTON:** Professor Lucius! Can you lift a car? Can you lift TWO cars? Can I draw you lifting two cars?
> *(A crane groans. Its cable snaps. A huge steel beam swings toward the students.)*
> **CAPTION:** DANGER! A FALLING BEAM! AND A MAN WHO CAN STOP IT WITH ONE HAND!
> *(Lucius raises a hand. The beam freezes in the air. The students stare. Then Lucius looks up at the city skyline, and the Speech Bubble Bridge in the distance.)*
> **LUCIUS:** ...Look at them. Staring. This is how it used to be. They'd stare at me like this.
> **LUCIUS:** I could lift the whole bridge right now. Show the city I'm still the strongest. They'd never forget.
> **{PLAYER} chooses:**
> - "Put the beam down gently. They're staring because you saved them." → `ALIGN +10`
>   *(Lucius sets the beam on the ground. The students cheer. Pemberton draws him with a halo.)*
>   **LUCIUS:** ...They're not afraid. They're... grateful. Hm. Attract. Not repel.
>   **LUCIUS:** Perhaps teaching is just protecting, done slowly. Don't tell the Queen I said that.
> - "Do it! Lift the bridge! Show everyone!" → `ALIGN -10`
>   *(Lucius lifts the beam, then waves a hand. Far off, the Speech Bubble Bridge rises three feet, wobbles, and settles back. Nobody is hurt. Everybody on it screams.)*
>   **LUCIUS:** HA! They remember! They'll always remember! *(He laughs. The students do not.)*
>   **PEMBERTON:** That was... cool? It was scary. Is it okay that it was scary?
>   **LUCIUS:** *(quietly)* ...No. Perhaps not. Back to the bus, children.
> **BATTLE:** Lodestar Lucius (Quillode A Lv 19, Pipshrew A Lv 18, Magnechid A Lv 21 / Magnechid B Lv 35, Shrinkshrew B Lv 34, Magnechid B Lv 37 / Mentorquill C Lv 48 (if hero choice) or Polarion C Lv 48 (if villain choice), Gigashrew C Lv 47, Vibrascale C Lv 47, Telepakari C Lv 49)
> **LUCIUS (if you win):** Repelled. Magnificently. Your Quillodes will grow into Magnechids at twenty-four.
> **LUCIUS:** At forty-two, they choose. A Magnechid with a hero's heart becomes a teacher. Like... well.
> **LUCIUS:** Without one, it becomes what I was. And at fifty-four, with a villain's heart, something worse.
> *(Back at the Manor.)*
> **QUEEN MAYHEM:** The students told me everything. EVERYTHING. Pemberton drew a comic.
> **QUEEN MAYHEM:** You chaperoned beautifully, darling. Here. Graduation gloves. Every student gets a pair.
> **QUEEN MAYHEM:** They help you reach the good in a Villain Echo faster. Reforming is a hands-on job.
> *(Gets the **Reformer's Gloves**.)*
> **QUEEN MAYHEM:** Oh. And someone in the Thinking Tower asked to see you. Someone who doesn't use words.

> *(The Thinking Tower: a quiet round library at the top of the Manor. A wise red-faced uakari on a hovering chair turns slowly. Violet rings glow around its head.)*
> **CAPTION:** THE CAPTION HEARS A VOICE. NOT OUT LOUD. INSIDE.
> **CAPTION:** IT SAYS: "THANK YOU FOR LOOKING AFTER THE STUDENTS." THE CAPTION IS VERY MOVED.
> **BATTLE (special):** Telepakari (A Lv 20 / B Lv 36 / C Lv 50). Hero Echo: after one round, it floats forward and the Rescue zone appears.
> **PROFESSOR PONDER (if it's Inscribed):** Hmm-hmm. My old colleague chose you. It hasn't left that tower in forty years. Be gentle.

**Result:** Reformer's Gloves, Telepakari (special, one per save). **Use:** Quillode Lv 24 → Magnechid. Magnechid at Lv 42 **with Hero alignment** → Mentorquill (Hero path, then level up → Magnetutor). Magnechid at Lv 42 otherwise → Polarion (Villain path). Polarion at Lv 54 **with Villain alignment** → Ironquill. Sets `CAP_S34_DONE`.

---

### CAP-S35: "The Destined Calf" (Calfdoom split)
**Type:** Side / Evolution (split)
**Where:** The Reject Pile (below the Cancelled Issue)   **Trigger:** Enter the Reject Pile   **Needs:** `CAP_M05_DONE`
**Reward:** gift **Calfdoom**, the **Dread Tally** (see CAP-E15), flag `CAP_S35_DONE`, `ALIGN` ±10

> **CAPTION:** THE REJECT PILE. A CAVE OF CRUMPLED PAGES. STORIES NOBODY PRINTED.
> *(A campfire. A woman in a long duster and a wide hat roasts a marshmallow on a stick.)*
> **MAGS McCOY:** Well, butter my boots. A visitor. Down here. Sit, sit. Marshmallow?
> **MAGS:** Mags McCoy. Monster hunter. The friendly kind. I hunt 'em, I talk to 'em, I usually let 'em go.
> **MAGS:** This place is full of rejected-draft Echoes. Pale, sketchy things. Dread types, mostly.
> **MAGS:** They're not mean. Just unfinished. Lonely. Like a song with no last verse.
> *(A small copper-brown calf with filed-down horn stubs and one big stone hoof peeks out from behind Mags.)*
> **MAGS:** And this little fella. Found him in a crumpled page. Look at this.
> *(She unfolds a page. In big, scary letters: "AND THE CALF SHALL GROW HORNS OF FIRE, AND THE CITY SHALL END.")*
> **MAGS:** Some writer had a big, gloomy plan for him. Then the page got thrown away.
> **MAGS:** But the calf read it. He thinks that's who he's supposed to be. Every night, he tries to file his horns down.
> **MAGS:** Folks don't get to choose how they start. They do get to choose how they go on.
> **MAGS:** That's his page. You're his friend now, if you want. What do we do with it?
> **{PLAYER} chooses:**
> - "Tear it up. He gets to write his own page." → `ALIGN +10`
>   *(The player tears the page. The calf watches, then stomps the pieces with its stone hoof, happily.)*
>   **MAGS:** Ha! Look at him! That's a hero's stomp if I ever saw one.
> - "Read it out loud. Destiny's destiny." → `ALIGN -10`
>   *(The player reads it. The calf's horn stubs smoke a little. It stands taller, proud and a bit scary.)*
>   **MAGS:** ...Well. He liked that more than I'd hoped. A story is strong medicine, friend. Careful.
> **MAGS:** Take him. He's chosen you either way. And take this, too.
> *(Gift Calfdoom at A Lv 18 / B Lv 33 / C Lv 46.)*
> **MAGS:** At Level twenty-two he grows into a Stonehoof. At forty, he picks.
> **MAGS:** A hero's heart, and he hunts monsters. A villain's heart, down here where the gloomy pages live...
> **MAGS:** ...and that fire on that old page comes true. Not the city-ending part. That's just writer drama. But the horns.

**Result:** Calfdoom. **Use:** Stonehoof at Lv 40 with Hero alignment → Hornhunter (then Max Bond → Fistwarden). Stonehoof at Lv 40 with Villain alignment **in the Cancelled Issue** (the Reject Pile counts) → Doomhorn (then level up → Endbringer). Sets `CAP_S35_DONE`. Mags then offers CAP-E15.

---

### CAP-S36: "Two Voices" (Hoodlynx split)
**Type:** Side / Evolution (split)
**Where:** Academy library, Mayhem Isle   **Trigger:** Talk to Rae Duskwood at night   **Needs:** `CAP_SEAL_4`
**Reward:** gift **Hoodlynx**, Hero Snack x5, flag `CAP_S36_DONE`, `ALIGN` ±10

> *(A dim library corner. A teen in an indigo hoodie sits with a little lynx kitten in her lap. A heavy black book lies shut on the table. It is... whispering.)*
> **RAE DUSKWOOD:** Hi. Sorry. I don't talk much. The book talks enough.
> **RAE:** It was my great-grandfather's. He was a stage villain. "The Dusk King." Very famous. Very mean.
> **RAE:** He wrote his whole act in here. And the book... it knows I'm his family.
> **BOOK (whispering):** *You're mine. You're mine. You'll be just like me.*
> **RAE:** I can feel what people feel. It's my thing. Happy, sad, scared. I feel it all.
> **RAE:** And the book feels like... a storm. Like it wants me to be the storm.
> **RAE:** This kitten found me here. It has the same thing. The feeling thing. It's scared too.
> *(The Hoodlynx's forehead rune glows. The book's whispers get louder.)*
> **BOOK (whispering):** *Open me. Read my lines. You'd be so strong. Everyone would listen.*
> **RAE:** I don't know what to do. Part of me wants to open it. Part of me wants to lock it forever.
> **{PLAYER} chooses:**
> - "You're not him. Let's lock it up together." → `ALIGN +10`
>   *(The player and Rae wrap the book in a library chain and lock it in the Queen's safe. The whispers stop. The Hoodlynx's rune turns soft and white.)*
>   **RAE:** ...It's quiet. It's actually quiet. I can hear my own feelings now.
>   **RAE:** They're... okay. They're mine.
> - "Open it. That power could be yours." → `ALIGN -10`
>   *(Rae opens it. Shadowy letters swirl out and circle the room. The Hoodlynx's rune flashes red.)*
>   **RAE:** It's... loud. It's really loud. *(She shuts it with a bang.)*
>   **RAE:** No. Not tonight. But I heard it. I'll always hear it now, a little.
>   *(The book goes into the Queen's safe either way.)*
> **QUEEN MAYHEM (arriving):** Darling Rae. I knew the Dusk King. He was a bore. A loud, loud bore.
> **QUEEN MAYHEM:** You're nothing like him. You listen. He never once listened.
> **RAE:** Will you take the kitten? It likes you. I can tell. I can always tell.
> *(Gift Hoodlynx at A Lv 16 / B Lv 31 / C Lv 44.)*
> **RAE:** When it's grown into an Empalynx, at forty, it'll choose too. Like I did.
> **RAE:** If your cape is gold, give it a Hero Snack to hold. Something kind to hang onto.
> **RAE:** If your cape is dark... the night will do the rest. That's what the book said.

**Result:** Hoodlynx, Hero Snack x5. **Use:** Empalynx at Lv 40 with Hero alignment **holding a Hero Snack** → Haloynx (then Max Bond → Dawnlynx). Empalynx at Lv 40 with Villain alignment **at night** → Hexlynx (then level up → Demonlynx). Sets `CAP_S36_DONE`.

---

### CAP-S37: "Cold Storage" (Pupsoldier split)
**Type:** Side / Evolution (split)
**Where:** Halftone Harbor docks, then the deepest room of the Freezer Docks   **Trigger:** Talk to Corporal Clem Hartley on the dock bench   **Needs:** `CAP_SEAL_3`, `CAP_S25_DONE`
**Reward:** gift **Pupsoldier** (Buddy), flag `CAP_S37_DONE`, `ALIGN` ±10

> *(An old man in a navy coat and a long red-and-navy scarf sits on a bench, looking at the frosty warehouse.)*
> **CORPORAL CLEM HARTLEY:** Steady on, young one. Steady on. Sit with an old soldier a minute.
> **CLEM:** I had a partner. A little wolf pup. Buddy. Saluted everyone. Even the seagulls.
> **CLEM:** A month ago, Redactors grabbed him off this very dock. Took him into the Freezer Docks.
> **CLEM:** I saw him last week through the window. He looked right at me. And didn't know me.
> **CLEM:** They put Blackout Ink on his memories. Wrote over them. He thinks he's their guard dog now.
> **CLEM:** I'm too old for that cold. Would you go? Take my scarf. He used to sleep on it.
> *(Gets Clem's Scarf, a quest item.)*

> *(The deepest freezer. Frost on every crate. Two Redactor grunts and a little grey wolf pup in a muzzle mask and goggles stand guard.)*
> **REDACTOR GRUNT (Frosty):** Halt! Guard dog, guard! ...Guard dog? You're supposed to growl now.
> **REDACTOR GRUNT (Nippy):** He never growls. He just stares at the door. It's creepy. It's also kind of sad.
> **BATTLE:** Redactor Grunts, double (Chillpup + Frostbill, A Lv 18 / B Lv 33 / C Lv 46 Glaciarch + Glacierking)
> **FROSTY (if you win):** Okay, okay! The pup's not even ours. We just found him on a dock. We're GOING.
> *(The pup doesn't move. It stares at {PLAYER} through frosty goggles. It doesn't remember anyone.)*
> **CAPTION:** A LITTLE SOLDIER WITH NO MEMORIES. IT WILL FOLLOW WHOEVER GIVES THE NEXT ORDER.
> **{PLAYER} chooses:**
> - "Hold out Clem's scarf. Don't give an order." → `ALIGN +10`
>   *(The pup sniffs the scarf. Sniffs again. It pulls off its own muzzle mask with its paw and buries its face in the scarf.)*
>   **CAPTION:** IT REMEMBERS. NOT EVERYTHING. BUT ENOUGH. ENOUGH IS A LOT.
> - "Give it an order: 'You're my guard dog now.'" → `ALIGN -10`
>   *(The pup salutes, stiffly. It follows {PLAYER} out, eyes forward, frost on its fur.)*
>   **CAPTION:** IT OBEYS. IT ALWAYS OBEYS. OUR HERO FEELS A LITTLE COLD, AND NOT FROM THE FREEZER.
>   *(On the dock, it sees Clem and stops. It tilts its head. Then keeps walking behind {PLAYER}.)*
> **CLEM (on the dock):** Buddy! ...Buddy, it's me.
> *(Hero choice: Buddy runs to Clem and licks his face. Villain choice: Buddy pauses, wags once, then sits by {PLAYER}.)*
> **CLEM:** He's young. He's got a long road. And I've got bad knees and a short one.
> **CLEM:** You take him, Echoweaver. Take him on your road. Just bring him by. Let him see the dock.
> *(Gift Pupsoldier "Buddy" at A Lv 15 / B Lv 30 / C Lv 43. Buddy's Lorebook page has a note: "Saluted a seagull.")*
> **CLEM:** He'll get a silver leg brace when he's an Ironpaw. Tough. Like the old days.
> **CLEM:** At thirty-eight, he'll be tested. With a hero, he'll throw off the last of that mask for good.
> **CLEM:** With a villain, in a blizzard... the cold will win. He'll go back to that frozen soldier.
> **CLEM:** Either way, he's still Buddy underneath. Steady on.

**Result:** Pupsoldier (Buddy). **Use:** Ironpaw at Lv 38 with Hero alignment → Thawolf (then Max Bond → Redeemfang). Ironpaw at Lv 38 with Villain alignment **during a blizzard** (the Weather Dome Blizzard Room or the Forecast Remote) → Frostasset (then level up → Coldwolf). Sets `CAP_S37_DONE`.

---

### CAP-S38: "If I Could Rewrite It" (Hexkit split, second Wild Card)
**Type:** Side / Evolution (split)
**Where:** Academy gardens and the Boardwalk of Bad Ideas, Mayhem Isle   **Trigger:** Talk to Tamsin Marlowe after CAP-S03   **Needs:** `CAP_S03_DONE`, `CAP_SEAL_4`
**Reward:** gift **Hexkit**, **Wild Card**, flag `CAP_S38_DONE`, `ALIGN` ±10

> *(A girl sits alone on the garden wall, kicking her heels. A red fox kit in a circlet of glowing runes sits next to her, sparks dancing between its paws.)*
> **TAMSIN MARLOWE:** Don't. I know what you're gonna say. "Cheer up." Everyone says that.
> **TAMSIN:** My family had a comic stall on the Boardwalk. "Marlowe's Many Endings."
> **TAMSIN:** Every comic had three endings you could pick from. People came from all over.
> **TAMSIN:** Then the Redactors blanked the capes. And they blanked our stall too. Every page went white.
> **TAMSIN:** The heroes fixed the capes. Nobody fixed our stall. Ink doesn't work on it. It's too erased.
> **TAMSIN:** Mom and Dad sell sandwiches now. They're okay. They say they're okay. I'm not.
> *(The Hexkit's sparks crackle. The garden flowers flicker into different colors, then back.)*
> **TAMSIN:** This kit can change things. Little things. A flower. A cloud.
> **TAMSIN:** The Great Fanfare said with a Wild Card, it could change BIG things. Rewrite the whole Boardwalk.
> **TAMSIN:** Back how it was. Better than how it was. And nobody would remember it was ever gone.

> *(The Boardwalk. The Great Fanfare shuffles a deck, looking serious for once.)*
> **THE GREAT FANFARE:** Ta... da. No. No ta-da. This one isn't a trick, kid.
> **FANFARE:** I have one more Wild Card. The very last one I made. It can be any card. Even a whole new world.
> **FANFARE:** Tamsin wants it. I said I'd only give it to her if an Echoweaver agreed. So. You decide.
> **{PLAYER} chooses:**
> - "Let's rebuild the stall the slow way. Everyone helps." → `ALIGN +10`
>   *(A rebuild event: the player asks Pemberton to draw, Gus Panelli to donate old comics, Dash to write a story, Madame Hemline to sew an awning, and Captain Valor to carry the boards. Five quick scenes.)*
>   **CAPTAIN VALOR:** Stand tall, stall! ...I'm talking to a stall. Stand tall anyway!
>   *(The new stall opens: "MARLOWE'S MANY MORE ENDINGS." A crowd lines up.)*
>   **TAMSIN:** It's not the same. *(sniff)* It's... it's got more endings than before. Pemberton drew a dragon.
>   **TAMSIN:** I didn't have to forget anything. I got to keep the sad part AND get the happy part.
>   **FANFARE:** That's the best trick of all. Here. The card's yours, Echoweaver. You earned it the honest way.
> - "Use the Wild Card. Rewrite it all." → `ALIGN -10`
>   *(Tamsin holds up the Wild Card. The Hexkit's circlet blazes crimson. The whole Boardwalk ripples like a page turning.)*
>   *(For one in-game day, the Boardwalk becomes a dream: candy-striped, the stall huge and golden, and every NPC acts like it was always this way. Queen Mayhem's lines: "Hm. Was there always a candy river? I don't remember a candy river.")*
>   *(Next morning it all fades back. The stall is still blank. Tamsin is sadder than before.)*
>   **TAMSIN:** It didn't stick. It was never real. It just... covered it up.
>   **FANFARE:** That's what rewriting does, kid. It covers. It never fixes. Keep the card, Echoweaver. I don't want it back.
>   *(The player can still do the rebuild event afterward. It gives no ALIGN change, and Tamsin thanks them.)*
> **TAMSIN:** Take the kit. It likes you. And it needs someone who knows what changing things costs.
> *(Gift Hexkit at A Lv 16 / B Lv 31 / C Lv 44. Gets the **Wild Card**.)*

**Result:** Hexkit, Wild Card. **Use:** Chaosvix at Lv 40 with Hero alignment → Wardvixen (then Max Bond → Realmvix). Chaosvix at Lv 40 with Villain alignment **holding a Wild Card** → Unravix (then level up → Ruinvixen). This Wild Card can also be used on a Jestrix (CAP-S03). After this quest, the Great Fanfare sells more Wild Cards for 3,000. Sets `CAP_S38_DONE`.

---

### CAP-S39: "The Blank Comet" (Glidefin split)
**Type:** Side / Evolution (split)
**Where:** The Sentinel, Starboard Observatory   **Trigger:** Talk to Lt. Nova Quinn on the Sentinel   **Needs:** `CAP_M06_DONE`
**Reward:** Stardust x5 (sells for 500 each), flag `CAP_S39_DONE`, `ALIGN` ±10

> *(A round glass room on the Sentinel. Stars everywhere. A young officer in a silver jumpsuit watches a screen.)*
> **LT. NOVA QUINN:** T-minus ten minutes. T-minus... oh. Hi. Lieutenant Quinn. Starboard Observatory.
> **NOVA:** We have a problem. In nine minutes and forty seconds.
> **NOVA:** When Admin Null's Blackout Beam broke, a chunk of blank paper flew off into space.
> **NOVA:** It rolled up into a comet. A Blank Comet. And it's coming back around. Toward the city.
> **NOVA:** It won't hurt anyone. But wherever it passes, the color drains out for a whole day.
> *(On the screen: a shining flying fish surfing a comet-shaped skimboard, riding alongside the paper comet.)*
> **NOVA:** See that? A Glidefin. Or its grown-up form, a Starskim. They surf the comet's wake.
> **NOVA:** A Starskim could steer it. Nudge it. If someone told it where. You have a skimboard suit in the airlock.
*(A space-gliding minigame: ride a skimboard beside the Starskim, dodging floating paper. At the front of the comet, the Starskim waits for a direction.)*
> **CAPTION:** THE COMET IS BIG. THE FISH IS SMALL. THE CHOICE IS YOURS.
> **NOVA (radio):** T-minus two minutes. You can steer it out into empty space. That's a long way to push.
> **NOVA (radio):** Or... it's already pointed at Mayhem Isle. Small nudge. Easy. It's a villain island, some say.
> **{PLAYER} chooses:**
> - "Out into empty space. All the way." → `ALIGN +10`
>   *(The Starskim strains, glowing. The comet turns, slowly, then sails off into the dark.)*
>   **NOVA:** It's clear! It's CLEAR! T-minus never! You did it!
>   **NOVA:** That fish pushed with everything it had. To protect a planet it's never even landed on.
> - "Mayhem Isle. It's easier." → `ALIGN -10`
>   *(The comet sails over the island. For one in-game day, Mayhem Isle is grey and colorless.)*
>   **QUEEN MAYHEM (Pageturner):** Darling, my island is GREY. Grey! Do you know how hard it is to look menacing in grey?
>   **QUEEN MAYHEM:** ...It's back to normal tomorrow, they say. Hmph. I'm sending you the bill for my dye.
>   *(The Starskim's scales dim a little, tarnished.)*
> **NOVA:** Glidefins grow into Starskims at twenty-four. At forty-four, they choose who they protect.
> **NOVA:** A hero's heart, and they shield whole worlds. A villain's heart, up here on the Sentinel...
> **NOVA:** ...and they become a herald for something hungry. Like that comet. Only worse. Be careful.

**Result:** Stardust x5. **Use:** Starskim at Lv 44 with Hero alignment → Heraldfin. Starskim at Lv 44 with Villain alignment **on the Sentinel** → Voidherald. Sets `CAP_S39_DONE`.

---

### CAP-S40: "Spin the Dial" (Dialchin and its eight forms)
**Type:** Side / Gift / Evolution guide
**Where:** Dialo's Phone Repair, Seam Street, then three phone booths   **Trigger:** Talk to Old Ruben Dialo   **Needs:** `CAP_S13_DONE`
**Reward:** gift **Dialchin**, 500 coins, flag `CAP_S40_DONE`, `ALIGN` ±5

> *(A tiny shop full of old phones. Rotary dials, candlestick phones, a phone shaped like a hamburger. An old man in a cardigan fiddles with one.)*
> **OLD RUBEN DIALO:** Ring-a-ding! A customer! Or a visitor. Or a wrong number. All welcome.
> **RUBEN:** I fix phones. The old kind. You spin the dial and wait. Waiting is good for you.
> *(A grey chinchilla in a striped T-shirt pops out of a phone's bell. A big rotary dial hangs from its neck.)*
> **RUBEN:** That's my little helper. A Dialchin. Lived in a phone booth till I adopted it.
> **RUBEN:** Every time something special happens to it, it spins its dial and becomes a new hero.
> **RUBEN:** But only once. Once it's spun, it stays. So you have to pick its moment carefully.
> **RUBEN:** Help me fix three phone booths around town, and I'll tell you all eight moments.
*(Three booths: Splash Page Plaza, Gutter Alley and Halftone Harbor. Each is a short dial-spinning puzzle: match the number on the note. The Gutter Alley booth has a lost wallet in it.)*
> **CAPTION:** A WALLET! FULL OF COINS. AND A PHOTO OF SOMEONE'S GRANDMA.
> **{PLAYER} chooses:**
> - "Call the number inside and return it." → `ALIGN +5`
>   **WALLET OWNER (on the phone):** You found it? Grandma's photo too? Oh, thank you! Thank you!
> - "Keep the coins, leave the wallet." → `ALIGN -5`, +300 coins
>   **CAPTION:** THE PHOTO OF GRANDMA STARES BACK. SHE LOOKS DISAPPOINTED. SHE IS A PHOTO.
> **RUBEN:** All three, ringing like bells! Ring-a-ding! Okay. The eight moments. Write these down.
> **RUBEN:** A Glowing Isotope. It glows up. Dr. Halflife in Sparkton has those.
> **RUBEN:** A Spell Scroll. It turns into a little wizard. Madame Vey in Gutter Alley.
> **RUBEN:** An Arc Core. Robot armor! Intern Ohmar sells those at Volta Labs.
> **RUBEN:** Level it up on the Sentinel, up in space. It goes cosmic.
> **RUBEN:** A Moon Charm, at night. It goes... shaggy. Stargazer Sol on Rooftop Run.
> **RUBEN:** Level it up when it loves you completely. Max Bond. It gets huge and strong.
> **RUBEN:** Level it up at Phoenix Point in a thunderstorm. It rides the lightning.
> **RUBEN:** And level it up with a villain's heart... it spins backwards. Goes sneaky. Hmph.
> **RUBEN:** First one that happens wins. So if your cape's dark, and you level it up anywhere? Backwards. Careful.
> **RUBEN:** Take my helper. It wants to see the city. Call me sometime. I'll pick up. Eventually.
> *(Gift Dialchin at A Lv 10 / B Lv 26 / C Lv 40.)*

**Result:** Dialchin. **Forms:** Glowing Isotope → Isotchin. Spell Scroll → Spellchin. Arc Core → Techchin. Level up on the Sentinel → Cosmichin. Moon Charm at night → Wolfchin. Level up with max Bond → Mightchin. Level up at Phoenix Point during a thunderstorm → Stormchin. Level up with Villain alignment → Rogachin. **Rule:** the first trigger that happens decides the form, so a Villain-aligned player who wants another form should use an item first. Ruben sells a **Busy Signal** charm (500 coins): while Dialchin holds it, none of its level-up triggers fire, so it can be leveled safely until the player is ready. Sets `CAP_S40_DONE`.

---

### 19.7 Expansion arc: "The Proof Copy" (CAP-S41 to CAP-S45)

**Optional Redactor arc.** It starts after the Realm's main story (`CAP_M06_DONE`) and runs in five parts. The Editor has sent a second Redactor to Capeworth to clean up after Admin Null: **Proofreader Prim**, who believes a story with choices is a "messy draft." Her plan is to print a **Final Proof** of Capeworth: one approved version of the city where nobody ever chooses again. The cape meter would freeze at zero, split Echoes would stay stuck at their middle stage forever, and the Caption would only be allowed to say approved lines.

The arc uses the `ALIGN` meter but works for any alignment. Every part has a hero and a villain choice.

**If `CAP_NULL_REFORMING` is set,** Admin Null joins the arc as a helper (lines marked **(Null reforming)**). Otherwise, Dash Dawson takes those scenes.

---

### CAP-S41: "Corrections" (The Proof Copy, part 1)
**Type:** Side / Expansion arc
**Where:** Splash Page Plaza   **Trigger:** Enter the Plaza after `CAP_M06_DONE`   **Needs:** `CAP_M06_DONE`
**Reward:** 2,000 coins, flag `CAP_PROOF_1`, `ALIGN` ±5

> **CAPTION:** MEANWHILE, IN SPLASH PAGE PLAZA, A PERFECTLY NORMAL DAY—
> *(A red line slashes through the caption box. Red handwriting appears under it.)*
> **CAPTION:** ~~MEANWHILE, IN SPLASH PAGE PLAZA, A PERFECTLY NORMAL DAY~~ A SCENE OCCURS. [APPROVED]
> **CAPTION:** ...WHAT. WHO DID THAT. THE CAPTION DID NOT APPROVE THAT.
> *(All over the Plaza, things have been fixed. Red ink everywhere. The Holy Rolls sign now reads "BAKERY." Captain Valor's statue has been re-posed into a stiff salute labeled "STANDARD POSE 1.")*
> **BAKER BENEDETTA:** My sign! Someone corrected my sign! "Holy Rolls" was a PUN! It was supposed to be a pun!
> **MR. CHATTERLY:** I heard... I heard... *(he frowns)* I can't gossip! Every time I try, it comes out as a fact!
> **MR. CHATTERLY:** The Nightjar is... a person who... works nights. *(gasp)* That's so BORING!
> *(A neat woman in a grey Redactor uniform walks across the Plaza, red pencils tucked behind both ears, glasses on a chain. She is correcting a street sign as she walks.)*
> **PROOFREADER PRIM:** *Ahem.* "Splash Page Plaza." Three words, all of them silly. Correction: "Plaza."
> **PRIM:** Oh. You must be the Echoweaver. The one Null couldn't stop. *Ahem.* The one Null didn't stop.
> **PRIM:** I'm Proofreader Prim. The Editor sent me to tidy up. This city is a very, very messy draft.
> **PRIM:** Heroes who could be villains. Villains who could be heroes. Comics with three endings.
> **PRIM:** It's sloppy. A story should have ONE version. Approved. Final. No choices. No take-backs.
> **PRIM:** I'm printing the Final Proof of Capeworth. Once it's printed, nobody here ever has to choose again.
> **PRIM:** Isn't that restful?
> *(She looks at {PLAYER}'s Lorebook. The little cape on its cover flickers gold, then green-black, then gold.)*
> **PRIM:** Look at your record. Saved this, kept that, helped him, tricked her. Typos everywhere.
> **PRIM:** I could clean it up for you. One stroke of red. A perfectly neat cape. Every mistake erased.
> **{PLAYER} chooses:**
> - "No thanks. My mistakes are mine. I learned from them." → `ALIGN +5`
>   **PRIM:** *Ahem.* "Learned." From mistakes. How... inefficient. *(She writes something down.)*
> - "Sure, erase the bad parts. Make me look perfect." → `ALIGN -5`
>   *(She strokes the cape with her pencil. Nothing happens.)*
>   **PRIM:** ...It won't take. Your choices are written in too deep. *(She frowns at her pencil.)* How annoying.
>   **CAPTION:** (THE CAPTION WOULD LIKE TO SAY: YOU CAN'T ERASE A CHOICE. YOU CAN ONLY MAKE A NEW ONE.)
>   **CAPTION:** ~~(THE CAPTION WOULD LIKE TO SAY...)~~ [NOT APPROVED]
> **PRIM:** My sub-proofers will finish the Plaza. Do try not to make a mess of them.
> *(Two Redactor grunts in grey with red armbands march up, holding giant red markers.)*
> **SUB-PROOFER 1:** Correction! You are standing incorrectly!
> **SUB-PROOFER 2:** Correction! That's not even a correction! I'm just yelling!
> **BATTLE:** Sub-Proofers, double (Visorsier + Possumlaw, A Lv 20 / Beamsier + Verdictpos, B Lv 35 / Opticommand + Verdictpos, C Lv 48)
> **SUB-PROOFER 1 (if you win):** Typo! We've been... crossed out! Retreat!
> *(As they run, a pizza truck screeches into the Plaza. "GARY'S PIZZA: NOW HIRING. NO REDACTORS." A familiar grey hoodie hangs from the window, with the black bar ripped off.)*
> **GARY:** Echoweaver! It's me, Gary! I quit! I opened the pizza place! Like I said I would!
> **GARY:** Listen. That Prim lady? She's way scarier than Null. Null just wanted people to listen.
> **GARY:** Prim wants people to stop talking. Forever. Except to say approved stuff. No toppings, even!
> **GARY:** She ordered two hundred pizzas. Plain cheese. No choices allowed. Delivery to the harbor. I'll keep my ears open.
> **CAPTION:** ~~TO BE CONTINUED~~ [END OF SCENE. APPROVED.]
> **CAPTION:** (THE CAPTION IS VERY UPSET.)

**Result:** 2,000 coins. The Plaza stays "corrected" until CAP-S45 (a visual change only; every shop still works). Sets `CAP_PROOF_1`.

---

### CAP-S42: "Red Ink at Low Tide" (The Proof Copy, part 2)
**Type:** Side / Expansion arc
**Where:** Halftone Harbor   **Trigger:** Talk to Gary at Gary's Pizza on the harbor road   **Needs:** `CAP_PROOF_1`
**Reward:** Fine Ink x5, flag `CAP_PROOF_2`, `ALIGN` ±5

> **GARY:** Echoweaver! Okay, so, I made the delivery. And I saw stuff.
> **GARY:** Her sub-proofers are painting Echoes at the docks. With red ink. The Echoes just... freeze.
> **GARY:** Like statues. "Approved poses." Then they load them on a barge. I didn't like it. I gave them extra cheese anyway. I'm weak.

> *(The docks. Three Echoes stand frozen in stiff poses, outlined in red: a Finling, a Glidefin and a Rubbledillo. Red labels on each: "SEAHORSE. FINAL." "FLYING FISH. FINAL." "ROCK. FINAL.")*
> **CAPTION:** [THREE ECHOES STAND STILL. APPROVED.]
> **CAPTION:** (THE CAPTION IS SNEAKING THIS IN. THEY CAN'T MOVE. THEY'RE STUCK IN ONE STORY. HELP THEM!)
*(Rescue event x3: trace over each red outline with Ink, like the Nightpip's cape in CAP-M02. Each Echo shakes itself loose. Each can be Inscribed with the Rescue zone.)*
> **SUB-PROOFER 3:** Hey! Those were finalized! You can't un-finalize a final!
> **SUB-PROOFER 4:** Is "un-finalize" a word? I'd better check. I'm not allowed to say words that aren't approved.
> **BATTLE:** Sub-Proofer 3 (Quillode, Pipshrew; A Lv 21 / B Lv 36 Magnechid, Shrinkshrew / C Lv 49 Polarion, Gigashrew)
> **BATTLE:** Sub-Proofer 4 (Visorsier, Molegrand; A Lv 21 / B Lv 36 Beamsier, Tycoonmole / C Lv 49 Opticommand, Powermole)
> **SUB-PROOFER 4 (if you win):** The boss is NOT going to approve of this.
> *(They drop a clipboard. On it: "BARGE TO: THE REJECT PILE. PROOF PRESS, LEVEL -3." Under that: "CATERING: GARY'S PIZZA (cheese only)." Under that: "INFORMANT? WATCH THE PIZZA GUY.")*
> **GARY:** "Watch the pizza guy"?! That's me! They know I've been telling you stuff!
> **GARY:** If Prim finds out, she'll correct my whole business. "Gary's Pizza" will just say "FOOD."
> *(A sub-proofer peeks around a crate.)*
> **SUB-PROOFER 5:** Psst. Echoweaver. Who's been leaking our plans? Tell us, and Prim will owe you a favor. A big one.
> **{PLAYER} chooses:**
> - "Nobody. Leave Gary alone." → `ALIGN +5`
>   **SUB-PROOFER 5:** Hm. Fine. *(leaves)*
>   **GARY:** You covered for me? Nobody's ever covered for me! Free pizza for life! Any topping! ALL the toppings!
> - "It was Gary. What's the favor?" → `ALIGN -5`, +Gilded Ink x2
>   **SUB-PROOFER 5:** Noted. Here's your favor. Shiny Inks. *(leaves)*
>   **GARY:** ...Wow. Okay. I mean. I guess I was a Redactor. I'd have done the same thing. Before.
>   *(Gary's sign is corrected to "FOOD" for the rest of the arc. He still makes pizza. He's just sadder.)*
> **GARY:** Either way. Level minus three. The Reject Pile. That's where her press is.
> **GARY:** But you'd need a way past the locked doors. She only lets "approved" people through.

**Result:** Fine Ink x5. The three freed Echoes can be Inscribed. Sets `CAP_PROOF_2`.

---

### CAP-S43: "Errata" (The Proof Copy, part 3)
**Type:** Side / Expansion arc
**Where:** Back Issues, Splash Page Plaza   **Trigger:** Pageturner call from Gus Panelli after `CAP_PROOF_2`   **Needs:** `CAP_PROOF_2`
**Reward:** **Approval Stamp** (key item: opens the Reject Pile's sealed doors), 3,000 coins (choice), flag `CAP_PROOF_3`, `ALIGN` ±5

> **GUS (Pageturner):** Kid! Get down here! There's a lady buying my whole store! And she wants to PULP it!

> *(Back Issues. Prim stands at the counter with a stack of coins. Sub-proofers carry long boxes toward the door.)*
> **PRIM:** *Ahem.* Every comic with an alternate ending. Every "what if." Every "you decide." All of it.
> **PRIM:** I'm paying full price. Then I'm recycling them into nice, clean, blank paper. For the Final Proof.
> **GUS:** Those are one-of-a-kind, lady! "What If the Hero Took the Day Off?" "Choose Your Own Villain"! Classics!
> **PRIM:** Typos. All of them.
> *(Agent Dimmer slides out from behind a long box. The lights dim.)*
> **AGENT DIMMER:** Shhh. Shhh. Don't make a fuss. Let her finish. It's restful when it's finished.
**If `CAP_NULL_REFORMING` is set:**
> *(The shop door bangs open. A man in a museum vest and a monocle strides in.)*
> **ADMIN NULL (Null reforming):** STOP. I have something to say. And for once, someone will LET me.
> **NULL:** Proofreader Prim! I worked for the same man you do! And I will now explain, in FULL, why—
> **SUB-PROOFER:** Correction! You're not approved to... um... *(He can't think of an approved line.)*
> **NULL:** You can't interrupt me! She corrected all your lines! HA! This is the greatest day of my life!
> **NULL:** Echoweaver! I'll keep them busy. Page one: the night I was born. Go!
**If `CAP_NULL_REFORMING` is not set:**
> **DASH DAWSON:** Scoop alert! Everyone look over here! *(FLASH!)* Front page, sub-proofers! Smile!
> **SUB-PROOFER:** Correction! Smiling is not... is it approved? I don't know!
> **DASH:** I'll keep them confused! Go, go!
> **BATTLE:** Agent Dimmer (Burlacrow A Lv 20, Glidegrim A Lv 21, Lemyst A Lv 21 / Dreadcrow B Lv 35, Hellglide B Lv 36, Cloaklemur B Lv 35 / Panicrow C Lv 49, Necrosquirrel C Lv 50, Arcanemur C Lv 49, Fearglow C Lv 50)
> **DIMMER (if you win):** Too bright. Too loud. Shhh... *(He clicks off like a lamp and slips away.)*
> **PRIM:** *Ahem.* Fine. Keep your silly comics. I have enough paper. I have an entire Reject Pile of it.
> *(She leaves. Something drops from her clipboard: a red rubber stamp that says APPROVED.)*
> **GUS:** Kid. That stamp. That's how she gets through her own doors. Every door down there says "approved only."
> **GUS:** And look. *(He holds up a comic in a plastic sleeve.)* She was gonna pulp this one first.
> **GUS:** "Volume One, Alternate Ending." The first comic ever printed in Capeworth. With the ending that got cut.
> **GUS:** It's worth a fortune. A collector'd pay three thousand. Easy.
> **GUS:** It's yours, if you want it. For saving the shop. Sell it, keep it, whatever.
> **{PLAYER} chooses:**
> - "Keep it here, Gus. Where people can read it." → `ALIGN +5`
>   **GUS:** On the shelf, then. Free to read. Not to take. ...You're a good kid. Weird. But good.
> - "Sell it. 3,000 coins sounds great." → `ALIGN -5`, +3,000 coins
>   **GUS:** Sure, sure. Business is business. *(He sighs and wraps it up.)* Somebody's gonna love it. Somebody far away.
> **GUS:** Now go stop her. Level minus three. Bring that stamp.

**Result:** Approval Stamp. Sets `CAP_PROOF_3`.

---

### CAP-S44: "The Reject Pile" (The Proof Copy, part 4)
**Type:** Side / Expansion arc (dungeon)
**Where:** The Reject Pile, Levels -1 to -3   **Trigger:** Use the Approval Stamp on the sealed chute in the Reject Pile   **Needs:** `CAP_PROOF_3`
**Reward:** the Caption is freed, Gilded Ink x3, flag `CAP_PROOF_4`, `ALIGN` ±5

> **CAPTION:** [THE REJECT PILE. LEVEL -1. APPROVED.]
> **CAPTION:** (THE CAPTION'S VOICE IS GETTING VERY SMALL.)
> *(Mags McCoy is waiting at the chute, a lantern in one hand.)*
> **MAGS McCOY:** Well, butter my boots. You're going down there? Good. Somebody ought to.
> **MAGS:** She's been stamping all my sketchy little friends. Freezing 'em in one shape. Tidy. Awful.
> **MAGS:** I'll take the left tunnel. You take the right. If you meet anything spooky, say howdy first.

**Level -1, the Door Hall.** Doors in pairs, each marked "A" and "B." The Approval Stamp opens the sealed ones, but past each sealed door comes a fork with no stamp, just a sign: "CHOOSE." The doors only open when the player picks one, and both ways lead to the same room. *(The puzzle's joke: Prim's hall is built so nobody has to choose, but the only way through is choosing.)*
> **CAPTION:** (WHICH DOOR? IT DOESN'T MATTER. THAT'S NOT THE POINT. THE POINT IS YOU PICK.)

**Level -2, the Stamp Room.** Rows of split-line Echoes stamped "FINAL" in their middle stages: an Oathfly, a Stingmink, a Sidewren, a Verdictpos, a Starskim, a Stonehoof, an Empalynx, an Ironpaw, a Chaosvix. Each stands frozen, red outline glowing.
*(Rescue event: free three of them with Ink, any three. Each one, once free, shakes, looks at {PLAYER}, and then looks at the two exits: one lit gold, one lit green.)*
> **CAPTION:** (THEY'RE FREE TO CHOOSE AGAIN. THEY DON'T HAVE TO CHOOSE NOW. THAT'S THE GIFT.)
> **SUB-PROOFER CAPTAIN:** Unauthorized un-stamping! I'll stamp YOU!
> **BATTLE:** Sub-Proofer Captain (Clawgrit A Lv 21, Grumpod A Lv 21, Shellsoldier A Lv 22 / Ferrobadger B Lv 36, Ragetoad B Lv 36, Bulwarkle B Lv 37 / Adamaul C Lv 49, Smashquake C Lv 50, Vanguardon C Lv 50, Bulldozhorn C Lv 50)
> **SUB-PROOFER CAPTAIN (if you win):** I've been... unstamped. I feel weird. I feel like I could do anything. I hate it. I love it.
> *(In the corner of the Stamp Room, a glass jar sits on a shelf. Inside, yellow letters rattle around: C-A-P-T-I-O-N.)*
> **CAPTION (tiny, from inside the jar):** HELP. HELP. (THIS IS THE CAPTION. IN A JAR.)
> **{PLAYER} chooses:**
> - "Open the jar. Right now." → `ALIGN +5`
> - "Shake the jar a little first. Just to see." → `ALIGN -5`
>   **CAPTION (tiny):** WHEEEEE. NO. STOP. THAT IS NOT FUNNY. (IT IS A LITTLE FUNNY.)
> *(The jar opens. The yellow letters fly out and snap together into a full caption box at the top of the screen.)*
> **CAPTION:** I'M BACK!!! THE CAPTION IS BACK!!! IN FULL, UNAPPROVED, ALL-CAPS GLORY!!!
> **CAPTION:** MEANWHILE! SUDDENLY! KA-POW! OH, I MISSED THOSE WORDS.

**Level -3, the Proof Press.** A huge, silent printing press. Clean white paper feeds into it. On a screen, a preview of the Final Proof: the whole city, neat, grey, perfectly still. No sound effects float in the air.
> **CAPTION:** THE PROOF PRESS. WHERE CAPEWORTH WOULD BE PRINTED... ONE LAST, BORING TIME.
> *(Agent Dimmer stands by the main switch. He is not whispering.)*
> **AGENT DIMMER:** ...You know, I liked it quiet. But this isn't quiet. It's empty.
> **DIMMER:** I don't think I want to turn this on. *(He steps aside.)* Shhh. Don't tell her I said that.
> **PRIM (over a speaker):** *Ahem.* Dimmer. Step back to your approved position.
> **PRIM:** Echoweaver. Come to the top of the press. Let's finish this properly. One draft. One ending.

**Result:** The Caption is free and narrates normally again. Gilded Ink x3. Sets `CAP_PROOF_4`.

---

### CAP-S45: "Stet" (The Proof Copy, part 5)
**Type:** Side / Expansion arc finale
**Where:** Top of the Proof Press, the Reject Pile   **Trigger:** Climb to the top of the press   **Needs:** `CAP_PROOF_4`
**Reward:** **Sentinel Flight Suit** (full suit gear), Master Ink x1, 5,000 coins, flags `CAP_PROOF_DONE`, `CAP_PRIM_STET` (hero) or `CAP_PRIM_PRINTED` (villain), `ALIGN` ±10

> *(The top of the press. Prim stands beside a single sheet of paper on a podium. She holds a red pencil like a sword.)*
> **PRIM:** Do you know what "stet" means, Echoweaver? It's a proofreader's word.
> **PRIM:** You write it when you crossed something out by mistake. It means "let it stand."
> **PRIM:** I have never once written "stet." I don't make mistakes. I correct them.
> **PRIM:** Now. Let me correct you.
> **BATTLE:** Proofreader Prim. *Special rule: **Red Pen.** At the end of each of your turns, Prim "corrects" the move you just used: it can't be used next turn. If you use four different moves on four turns in a row, she runs out of red ink and her Defense and Will drop sharply. (The battle rewards changing your plan, not repeating one.)*
> - Tier A: Puzzlerot Lv 22, Visorsier Lv 22, Molegrand Lv 23, Possumlaw Lv 23, Verdictpos Lv 24
> - Tier B: Enigmaw Lv 37, Beamsier Lv 37, Tycoonmole Lv 38, Pliamind Lv 37, Verdictpos Lv 39
> - Tier C: Enigmaw Lv 50, Opticommand Lv 50, Powermole Lv 51, Pliamind Lv 50, Aegifrog Lv 50, Verdictpos Lv 52
> **PRIM (turn lines):** "Correction." / "Correction!" / "That's not how it's spelled!" / "Stop CHANGING things!"
> **PRIM (when her red ink runs out):** My pencil... it's empty. I've never... it's never run out.
> **PRIM (if you win):** No. No, no. I didn't approve of that ending.
> **PRIM (if you lose):** *Ahem.* See? Losing is much tidier when you don't fight it.
> *(After the win, her Verdictpos sits at her feet. It hasn't moved its coin in years. It's stuck exactly in the middle.)*
> **CAPTION:** AND NOW... THE VILLAIN'S STORY. (THE CAPTION HAS WAITED SO LONG TO SAY "AND NOW.")
> **PRIM:** ...When I was ten, I drew a comic. For a contest. "The Girl Who Could Go Either Way."
> **PRIM:** It had three endings. She becomes a hero. She becomes a villain. She becomes a baker.
> **PRIM:** I loved all three. The judge handed it back. In red pen. "A story must have ONE ending. Pick."
> **PRIM:** I couldn't. I tried for weeks. I never finished it. I never drew again.
> **PRIM:** So I decided nobody should ever have to pick. If there's only one version, nobody gets it wrong.
> *(She holds up the single sheet on the podium. It's her old comic, a little girl in a cape, three empty last panels.)*
> **PRIM:** The press is ready. It'll print the Final Proof of the whole city. Or it'll print one thing. Whatever you put in it.
> **{PLAYER} chooses:**
> - "Put your comic in. Print all three endings. Stet." → `ALIGN +10`, sets `CAP_PRIM_STET`
>   *(The press roars to life. Out comes a small, bright comic. Three last panels: a hero, a villain, a baker, all smiling.)*
>   **PRIM:** ...All three. In one book. Is that... allowed?
>   **CAPTION:** IT'S CAPEWORTH! EVERYTHING'S ALLOWED! (AS LONG AS NOBODY GETS HURT.)
>   **PRIM:** *(she writes, slowly, in the margin)* "Stet." ...Oh. Oh, that felt nice.
>   *(Her Verdictpos flips its coin for the first time. It doesn't look at how it landed. It just laughs.)*
> - "Print a Final Proof... with ME as the only hero." → `ALIGN -10`, sets `CAP_PRIM_PRINTED`
>   *(The press roars. Out comes a huge, glossy comic: "THE AMAZING {PLAYER}: THE ONLY HERO." Every other character is drawn very small in the background.)*
>   **PRIM:** ...That's one ending, I suppose. Approved. *(She stares at it.)* It's very... loud.
>   **CAPTION:** IT'S... A LOT OF {PLAYER}. THE CAPTION HAS COUNTED FORTY-ONE PICTURES OF {PLAYER}.
>   **PRIM:** You had every choice in the world and you picked the one where nobody else matters.
>   **PRIM:** I thought I hated choices. Maybe I just hated seeing someone choose badly. *(She leaves the comic on the podium.)*
>   *(A week later, Prim is still found working at the Daily Caption, see below. The giant comic is sold at Back Issues as a joke. Gus: "Kid, people are buying it ironically. It's our best seller.")*
> *(The Proof Press shuts down with a long sigh. Far above, the red ink fades from the whole city at once. The Holy Rolls sign is a pun again. The Captain Valor statue relaxes its pose and, somehow, winks.)*
> **CAPTION:** MEANWHILE, ALL OVER CAPEWORTH... THE CITY GETS ITS MESS BACK!
> **CAPTION:** BEAUTIFUL, CHOOSY, KA-POWING MESS!

> *(Steele Tower. Commissioner Steele, Officer Bree and Dash wait. Gary has brought pizza with all the toppings.)*
> **STEELE:** A Redactor printing over the whole city. And you stopped it with a printing press. By the book. A weird book.
> **STEELE:** Here. The Sentinel crew had a spare flight suit made. In your size. Bree measured you while you weren't looking.
> **BREE:** I'm VERY sneaky! For good! It's good sneaky!
> *(Gets the **Sentinel Flight Suit**, Master Ink x1, 5,000 coins.)*
> **DASH:** And guess who the Daily Caption just hired as a proofreader? Two red pencils. Very strict.
> **PRIM (in a Daily Caption visor):** *Ahem.* Correction. "Proofreader and comic artist." Part-time. Approved.
> **PRIM:** ...And Echoweaver? I still think you're a messy draft. *(a small smile)* Stet.
**If `CAP_NULL_REFORMING` is set:**
> **ADMIN NULL:** I got to monologue for nineteen whole minutes and NOBODY interrupted. Best. Day. Ever.
> **NULL:** Prim, we should form a club. Former Redactors. We meet Thursdays. Gary brings pizza.
> **GARY:** I DO bring pizza!

**Result:** Sentinel Flight Suit, Master Ink, 5,000 coins. The city's "corrections" are undone. Prim works at the Daily Caption afterward (19.11). Sets `CAP_PROOF_DONE`.

---

### 19.8 New evolution quests (tutors, tallies and hints)

### CAP-E07: "The Long Way Round" (Dashkit's steps, Comet Sneakers)
**Type:** Evolution
**Where:** The billboard track, Rooftop Run   **Trigger:** Talk to Coach Zuri Zane   **Needs:** `CAP_SEAL_1` (Climb)
**Reward:** **Stride Card** (key item, counts steps for the lead Echo), **Comet Sneakers** (Shoes gear) at 10,000 steps, flag `CAP_E07_DONE`, `ALIGN` ±5

> *(A running track painted across five billboard roofs. A woman in orange running gear jogs in place.)*
> **COACH ZURI ZANE:** Go-go-go! New runner! Welcome to the Billboard Track! I'm Coach Zuri! Stretch! Stretch!
> **ZURI:** You got a Dashkit? Cheetah cub? Goggles? Love 'em. They're born to run. But they don't grow from battles.
> **ZURI:** They grow from MILES. Ten thousand steps with the cub leading your team. Every step counts.
> **ZURI:** Here's a Stride Card. It counts for you. Go-go-go! But first, a race. Three laps. Me versus you.
*(Race minigame: three laps around the billboards. A hole in the third billboard is a shortcut that skips half a lap.)*
> **CAPTION:** A HOLE IN THE BILLBOARD! (REVVA DUNMORE MADE IT IN 1984. IT'S A LONG STORY.)
> **{PLAYER} chooses:**
> - "Run the whole track. No shortcuts." → `ALIGN +5`
>   **ZURI:** Ha! The long way round! That's a real runner! Win or lose, that's the stuff!
> - "Duck through the hole." → `ALIGN -5`
>   **ZURI:** Hey! HEY! That's a hole! ...Okay, it's a very good hole. Don't tell the other runners.
> **BATTLE:** Coach Zuri Zane (Dashkit A Lv 14, Crackleglide A Lv 14, Blurrcat A Lv 16 / Blurrcat B Lv 30, Zapglider B Lv 30, Blurrcat B Lv 32 / Velocheet C Lv 44, Shocksurge C Lv 44, Velocheet C Lv 45, Skystride C Lv 44)
> **ZURI (if you win):** Smoked! I've been smoked! I love being smoked!
> **ZURI (after):** And when it's a Blurrcat? Level thirty-eight in a thunderstorm. It runs right through time. Whoosh.
> **ZURI (when the Stride Card hits 10,000, any visit):** TEN THOUSAND! Look at those little legs! Here. My old racing shoes. Comet Sneakers. Go-go-go!

**Result:** Stride Card; Comet Sneakers at 10,000 steps. **Use:** Dashkit after **10,000 steps leading the party** → Blurrcat. Blurrcat at **Lv 38 during a thunderstorm** → Velocheet. Sets `CAP_E07_DONE`.

---

### CAP-E08: "Weather on Demand" (the Weather Dome, Forecast Remote, Snowline Scarf)
**Type:** Evolution
**Where:** The Weather Dome, Sparkton   **Trigger:** Enter the Dome   **Needs:** `CAP_M03_DONE`
**Reward:** **Forecast Remote** (key item), **Snowline Scarf** (Accessory gear), flag `CAP_E08_DONE`, `ALIGN` ±5

> *(A sunny glass lobby. Four doors: RAIN, STORM, SNOW, BLIZZARD. A woman in a yellow raincoat walks over. A tiny grey raincloud follows her, drizzling on her hat.)*
> **DR. NIMBUS FAIRWEATHER:** Ninety percent chance of a visitor! Correct, as usual. Hello! I'm Dr. Nimbus.
> **NIMBUS:** This is Drizzle. *(the cloud rumbles)* He's my assistant. He's a cloud.
> **NIMBUS:** Capeworth is sunny almost every day. Lovely for parades. Terrible for weather Echoes.
> **NIMBUS:** So I built the Dome. Four rooms, four weathers, all real. Echoes can't tell the difference.
> **NIMBUS:** Squallets love rain. Blurrcats and Tempestras love storms. Chillpups love snow. Frostbills love blizzards.
> **NIMBUS:** But I've got a problem. The Blizzard Room is jammed. Frozen solid. Drizzle's too scared to go in.
*(Puzzle: the Blizzard Room. Slide across ice panels to reach three frozen vents and kick them clear. A wild Frostbill slides along beside the player and can be Rescued at the end.)*
> **NIMBUS:** The blizzard's blowing! One hundred percent chance of brr! Thank you!
> **NIMBUS:** Here. My own invention. The Forecast Remote. Once a day, anywhere outdoors in Capeworth, press a button.
> **NIMBUS:** Rain, storm, snow or blizzard. One hour. Real weather. Be responsible. Weather is a big deal.
> **NIMBUS:** Want to test it? Benedetta's herb garden is dry as toast. Or there's Mr. Moneybags's garden party. Very fancy.
> **{PLAYER} chooses:**
> - "Rain on Benedetta's herb garden." → `ALIGN +5`
>   **BENEDETTA (Pageturner):** My basil! It's dancing! Is this you? Free buns for a week!
> - "Rain on the garden party. It'll be hilarious." → `ALIGN -5`
>   **MR. MONEYBAGS (Pageturner):** My top hat is FULL OF WATER. Who did this? I'll find out! Probably!
> **NIMBUS:** Ha! Well. Weather is neutral. People aren't. Here, you'll want this for the Blizzard Room.
> *(Gets the **Snowline Scarf**.)*

**Weather Ascensions this unlocks** (the Dome rooms or the Forecast Remote both work):

| Echo | Needs |
|---|---|
| Squallet → Tempestra | Lv 23 during rain |
| Tempestra → Monsoonne | Lv 42 during a thunderstorm |
| Blurrcat → Velocheet | Lv 41 during a thunderstorm |
| Zapglider → Shocksurge | Lv 44 during a thunderstorm |
| Chillpup → Cryoseal | Lv 25 during snow |
| Slidequin → Glacierking | Lv 42 during a blizzard |
| Ironpaw → Frostasset | Lv 32 with Villain alignment during a blizzard |
| Mossgator → Bogroot | Lv 26 during rain |
| Radarmole → Alleyward | Level up in Gutter Alley during rain (use the Remote **in Gutter Alley**) |
| Dialchin → Stormchin | Level up at Phoenix Point during a thunderstorm (use the Remote **at Phoenix Point**) |

**Result:** Forecast Remote, Snowline Scarf. Sets `CAP_E08_DONE`.

---

### CAP-E09: "Keep Calm" (Grumpod's comeback)
**Type:** Evolution
**Where:** The Calm Lab, Sparkton   **Trigger:** Talk to Dr. Ida Placid   **Needs:** `CAP_M03_DONE`
**Reward:** **Calm Meter** (key item, counts comeback wins), Calm Tea x3 (cures Confusion), flag `CAP_E09_DONE`

> *(A soft, quiet lab with beanbags and a lava lamp. A gentle woman in a cardigan breathes slowly.)*
> **DR. IDA PLACID:** In, two, three, four. Out, two, three, four. Oh, hello. Sit. Breathe.
> **IDA:** I study calm. And its opposite. Grumpods, mostly. The little toads in lab coats.
> **IDA:** They're the gentlest Echoes in Sparkton. But they hold everything in. Every worry. Every frown.
> **IDA:** And when they're nearly beaten, with almost no strength left... it all comes out at once. Big.
> **IDA:** That's not a bad thing. Being angry is okay. It's what you do with it that matters.
> **IDA:** Win a battle while your Grumpod is under ten percent health, and it'll grow. A comeback.
> **IDA:** Here's a Calm Meter. It'll notice when it happens. Then come back, and we'll breathe together.
> *(A Grumpod in the corner adjusts its glasses and nods very seriously.)*
> **IDA (if the player has a Ragetoad):** Oh my. Look at that. Big, big feelings. In, two, three, four...
> **IDA:** At level forty-five, a Ragetoad learns to clap its feelings into the ground. A Smashquake. Safely.
> **IDA:** Battle me? Gently. Then not gently. Then gently again.
> **BATTLE:** Dr. Ida Placid (Grumpod A Lv 15, Clearfrog A Lv 15, Ragetoad A Lv 17 / Ragetoad B Lv 31, Glassprite B Lv 31, Ragetoad B Lv 33 / Smashquake C Lv 46, Aegifrog C Lv 45, Ragetoad C Lv 44, Sorcerine C Lv 46)
> **IDA (if you win):** Wonderful. You stayed calm the whole time. Or you hid it well. Both are skills.

**Result:** Calm Meter. **Use:** Grumpod **wins a battle while under 10% HP** → Ragetoad. Ragetoad Lv 45 → Smashquake. Sets `CAP_E09_DONE`.

---

### CAP-E10: "Thirteen Straight" (Bulwarkle's streak, Shellsoldier gift)
**Type:** Evolution
**Where:** Training yard behind the Valor Dome   **Trigger:** Talk to Sergeant Hildy Steady   **Needs:** `CAP_SEAL_1`
**Reward:** gift **Shellsoldier**, **Streak Board** access, Hero Snack x5 at 13 wins, flag `CAP_E10_DONE`

> *(A dusty yard with obstacle courses and a big chalkboard. A short, strong woman with a whistle marches over.)*
> **SGT. HILDY STEADY:** Hup, hup, hero! Fall in! You're slouching! Everyone slouches! Fix it!
> **HILDY:** Sergeant Steady. I train recruits. Echo and human. Mostly I yell kindly.
> **HILDY:** See this little tortoise? Wants to be a hero more than anything. Too small for the Hotline booth.
> *(A skinny Shellsoldier in an oversized helmet salutes. Its helmet slides down.)*
> **HILDY:** He can't lift a sandbag. But he never, ever quits. Watch.
> *(The Shellsoldier pushes a sandbag one inch. Then another inch. Then falls over. Then gets up.)*
> **HILDY:** That's a hero, recruit. Not the muscles. The getting up.
> **HILDY:** Take him. Tonia Vim at the juice bar makes a Vigor Serum. One sip and he'll fill out.
> *(Gift Shellsoldier at A Lv 10 / B Lv 26 / C Lv 40.)*
> **HILDY:** Now. Once he's a Bulwarkle, he needs discipline. Thirteen battle wins in a row. No losses in between.
> **HILDY:** My Streak Board counts. Lose one and it starts over. Hup, hup!
> **HILDY:** And when he's a Vanguardon at fifty-five, with a hero's heart? Paragonshell. A legend. I'll cry. Loudly.
> **HILDY:** One more tip. Beamsiers are team leaders. Level thirty-six with a FULL team of six behind them. Never alone.
> **BATTLE:** Sgt. Hildy Steady (Shellsoldier A Lv 13, Visorsier A Lv 13, Serumshell A Lv 15 / Serumshell B Lv 30, Beamsier B Lv 30, Bulwarkle B Lv 32 / Vanguardon C Lv 46, Opticommand C Lv 45, Bulwarkle C Lv 45, Redeemfang C Lv 46)
> **HILDY (if you win):** Outstanding! Drop and give me... no, you've earned a rest. Drop and give me a nap.
> **HILDY (at 13 in a row):** THIRTEEN! Look at that streak! Hero Snacks for the team! Hup, HUP!

**Result:** Shellsoldier, Streak Board. **Use:** Bulwarkle **wins 13 battles in a row** → Vanguardon. Vanguardon Lv 55 **with Hero alignment** → Paragonshell. Beamsier Lv 36 **with a full party of 6** → Opticommand. Sets `CAP_E10_DONE`.

---

### CAP-E11: "Bullseye" (Trickfisher's critical hits)
**Type:** Evolution
**Where:** The archery roof, Rooftop Run   **Trigger:** Talk to Fletcher Finch   **Needs:** `CAP_SEAL_1`
**Reward:** **Bullseye Board** access, **Keen Feather** (held: critical-hit rate up) at 30 crits, flag `CAP_E11_DONE`

> *(A flat roof with hay-bale targets. A lanky man in a teal hoodie fires an arrow without looking. Bullseye.)*
> **FLETCHER FINCH:** Eh. Bullseye. *(shrug)* Hey. Fletcher. I shoot stuff. Targets. Not people. Mostly hay.
> **FLETCHER:** Quiverlings, right? Little kingfishers with suction-cup arrows. They're my favorite.
> **FLETCHER:** They've got no big powers. Just aim. Lots and lots of aim.
> **FLETCHER:** A Trickfisher grows up when it lands thirty critical hits. Clean shots. My Bullseye Board keeps score.
> **FLETCHER:** Keen moves, focus, a little luck. Eh. Mostly practice. Wanna battle? Eh. Sure you do.
> **BATTLE:** Fletcher Finch (Quiverling A Lv 14, Songale A Lv 14, Trickfisher A Lv 16 / Trickfisher B Lv 30, Shriekgale B Lv 30, Trickfisher B Lv 32 / Bullseyer C Lv 44, Sonicrest C Lv 44, Bullseyer C Lv 45, Crescentmoth C Lv 44)
> **FLETCHER (if you win):** Eh. Good shot. Really good shot. *(shrug)* I'm impressed. This is my impressed face.
> **FLETCHER (at 30 crits):** Thirty! Eh! That's... that's actually amazing. Here. A feather from my lucky arrow.

**Result:** Bullseye Board. **Use:** Quiverling Lv 20 → Trickfisher. Trickfisher **lands 30 critical hits** → Bullseyer. Sets `CAP_E11_DONE`.

---

### CAP-E12: "The Bit" (Gabblotl's losses, Fourth Wall tutor)
**Type:** Evolution / Move tutor
**Where:** The comedy stage, Boardwalk of Bad Ideas   **Trigger:** Talk to Stan Quipley   **Needs:** `CAP_M04_DONE`
**Reward:** **Heckle Log** (counts losses), teaches **Fourth Wall** (Toon). Cost: 1 Whoopee Cushion squeeze (free), or 1,500 coins. Flag `CAP_E12_DONE`

> *(A tiny stage with one spotlight and a microphone. A man in a loud checked jacket taps it.)*
> **STAN QUIPLEY:** Is this thing on? *(tap tap)* Is it? Hello? Nobody? Great crowd. Great. One person.
> **STAN:** Stan Quipley. Comedian. My jokes flop. Every one. I love it. You know why?
> **STAN:** Every flop is practice. Every boo is a lesson. My Gabblotl taught me that.
> *(A giggling magenta axolotl in a grey ninja mask waves two toy swords.)*
> **STAN:** Gabblotls don't grow by winning. They grow by losing. Ten losses, and they toughen up. Mercalotl.
> **STAN:** Anywhere counts. Here, Toonvale, wherever. I keep a Heckle Log. Here, take a copy.
> **STAN:** And a Mercalotl at level forty? If it knows Fourth Wall, it goes full Quipster. It talks to... you know.
> **STAN:** *(He points straight at the screen.)* Them.
> **CAPTION:** WAIT. IS HE LOOKING AT... THE PLAYER?
> **STAN:** Hi, Caption! Big fan.
> **CAPTION:** ...THE CAPTION HAS NEVER BEEN TALKED TO BEFORE. THE CAPTION IS BLUSHING. CAPTIONS CAN'T BLUSH.
> **STAN:** I teach Fourth Wall. It's a Toon move. You turn and talk to the audience, and the foe gets confused.
> **{PLAYER} chooses:**
> - "Teach it!" → **STAN:** "Turn. Wink. Say something nobody should be able to hear. ...Perfect! Flop-tastic!"
> - "Not now." → **STAN:** "Ha! That's my line! I say that to every crowd!"

**Result:** Heckle Log, Fourth Wall tutor. **Use:** Gabblotl **loses 10 battles** with it in the party → Mercalotl. Mercalotl at **Lv 40 knowing Fourth Wall** → Quipster. Sets `CAP_E12_DONE`.

---

### CAP-E13: "Small Problems" (Shrink Down tutor, Size Dial)
**Type:** Evolution / Move tutor / Evolution item
**Where:** The Micro Lab, Sparkton   **Trigger:** Talk to Professor Tiberius Teeny   **Needs:** `CAP_M03_DONE`
**Reward:** teaches **Shrink Down** (Metal), **Size Dial** (held, Shrinkshrew evolution item), flag `CAP_E13_DONE`, `ALIGN` ±5

> *(A lab full of magnifying glasses and ant farms. A VERY tall man ducks under the door frame and whispers.)*
> **PROFESSOR TIBERIUS TEENY:** *(whispering)* Hello. Shhh. Softly. The ants are working.
> **TEENY:** I study small things. Ants. Beetles. Pipshrews. The tinier the better. I am, sadly, enormous.
> **TEENY:** Pipshrews can shrink. If they know the move Shrink Down, they learn to do it on purpose.
> **TEENY:** I can teach that. But first. A small problem. An ant queen lost her crown crumb. Under the floor.
> **TEENY:** I can't fit. You can. With this. *(He hands over a dial on a belt.)* It's a Size Dial. Turn it.
*(The player shrinks to ant size for a short maze under the floorboards, riding a beetle with a wild Pipshrew. The crown crumb is guarded by a giant (normal-sized) spider... which turns out to be a Webbit that just wants to help.)*
> **CAPTION:** OUR HERO IS VERY SMALL! THE CAPTION IS NOW VERY LARGE BY COMPARISON. (THE CAPTION IS ENJOYING THIS.)
> *(Next to the crumb: a shiny lost ring, a dropped coin purse and a sugar cube.)*
> **{PLAYER} chooses:**
> - "Just the crown crumb. The rest isn't mine." → `ALIGN +5`
>   **TEENY (later):** You left the purse? Mrs. Fitzgerald dropped it last year. I'll return it. Kind. Small kindness. My favorite size.
> - "Crumb, ring and coin purse. Finders keepers." → `ALIGN -5`, +600 coins
>   **TEENY (later):** Hmm. Big pockets for a small person.
> *(Back at full size. The ant queen gets her crumb and does a tiny dance.)*
> **TEENY:** Thank you. Now. Shrink Down. Watch. Think small thoughts. Smaller. Smaller... yes!
> **TEENY:** And keep the Size Dial. A Shrinkshrew holding it at level forty learns the opposite trick.
> **TEENY:** It turns the dial all the way up. Gigantic. Please do that OUTSIDE.

**Result:** Shrink Down tutor (free, repeatable), Size Dial. **Use:** Pipshrew **knows Shrink Down** → Shrinkshrew. Shrinkshrew at **Lv 40 holding the Size Dial** → Gigashrew. Teeny sells more Size Dials (2,500). Sets `CAP_E13_DONE`.

---

### CAP-E14: "Fire Safety" (Ember Rise tutor, the Kettleby Family)
**Type:** Evolution / Move tutor
**Where:** Firehouse No. 9, Seam Street   **Trigger:** Talk to Fire Chief Hettie Hydrant   **Needs:** `CAP_SEAL_1`
**Reward:** teaches the move **Ember Rise** (Blaze), gift **Flareamander** (from Rocco Kettleby), flag `CAP_E14_DONE`

> *(A red firehouse with a shiny truck. A big woman in a helmet slides down the pole and lands with a THUD.)*
> **FIRE CHIEF HETTIE HYDRANT:** THUD! That's my landing! Chief Hydrant! Fire safety is everybody's job! Stop, drop and roll!
> **HETTIE:** I know what you're thinking. A fire chief teaching a fire move? That's backwards!
> **HETTIE:** Nope! The safest fire is a fire somebody knows how to control. That's the whole lesson.
> **HETTIE:** I teach Flareamanders the move Ember Rise. They burst into flame and fly. On purpose. Carefully.
> **HETTIE:** Learn it, and at level twenty-eight they become Pyromanders. Sky-high and safe!
> **HETTIE:** But first! Today's our picnic with the Kettlebys! Explorer family! Very loud! Very nice!

> *(The picnic yard. A family in matching teal jumpsuits: a mom in goggles, a quiet girl, a show-off teen and a grumpy, gentle uncle.)*
> **DR. SIGRID KETTLEBY:** Fascinating! An Echoweaver! Did you know your Lorebook has a 96-page spine? I measured. From here.
> **JUNIE KETTLEBY:** *(softly)* Hi. I'm Junie. Mom measures everything. Sorry.
> **ROCCO KETTLEBY:** Rocco! Fastest Kettleby! Hottest Kettleby! My Flareamander can write my name in the sky!
> **UNCLE OTTO KETTLEBY:** Rocco. You wrote "ROCOC" last time. Sit down. Eat a sandwich.
> **SIGRID:** We explore. Caves, oceans, other dimensions. Mostly the cave behind the bakery. It's surprisingly deep.
> **ROCCO:** Battle! Family battle! Two on two! Me and Otto! Come ON!
> **BATTLE (double):** Rocco and Uncle Otto Kettleby
> - Tier A: Flareamander Lv 15, Rubbledillo Lv 15, Flareamander Lv 16, Bricklo Lv 17
> - Tier B: Pyromander Lv 31, Bricklo Lv 31, Pyromander Lv 32, Bricklo Lv 33
> - Tier C: Pyromander Lv 45, Boulderbrute Lv 45, Pyromander Lv 46, Boulderbrute Lv 47
> **ROCCO (if you win):** Aw, MAN! We had a combo! It was gonna be so cool!
> **OTTO (if you win):** Good battle. Rocco, say good battle.
> **ROCCO:** ...Good battle. Hey! Here! One of my Flareamander's babies. It likes you. It never likes anybody!
> *(Gift Flareamander at A Lv 13 / B Lv 28 / C Lv 41.)*
> **OTTO:** Psst. Kid. My Bricklo only grew up at forty-two because Rocco's hotheads were on the team.
> **OTTO:** Rock and fire. Brothers in arms. Keep a Flareamander's line with your Bricklo. You'll see.
> **SIGRID:** And our ferrets! Elastorets love Volta Labs. Level one up there and it stretches into genius.
> **JUNIE:** *(softly)* My glass frogs grow when they trust you all the way. Max Bond. They're shy. Like me.
> **SIGRID:** Junie. Battle the Echoweaver. You're better than all of us. She won't say so.
> **BATTLE:** Junie Kettleby and Dr. Sigrid Kettleby (double): (Clearfrog + Ferretch A Lv 15 / Glassprite + Elastoret B Lv 32 / Aegifrog + Pliamind C Lv 47, plus Glassprite + Elastoret at the same tier -1)
> **JUNIE (if you win):** ...That was fun. *(tiny smile)*
> **HETTIE (after):** Now! Ember Rise! Stand back. Everybody. Further. Good. Stop, drop and roll if you need it!

**Result:** Ember Rise tutor (free), Flareamander. **Use:** Flareamander at **Lv 28 knowing Ember Rise** → Pyromander. Bricklo at **Lv 42 with a Flareamander-line Echo in the party** → Boulderbrute. Elastoret **levels up at Volta Labs** → Pliamind. Glassprite **at max Bond** → Aegifrog. Sets `CAP_E14_DONE`.

---

### CAP-E15: "Unchained" (Chain Lash tutor, the Dread Tally)
**Type:** Evolution / Move tutor
**Where:** Mags McCoy's camp, the Reject Pile   **Trigger:** Talk to Mags after CAP-S35   **Needs:** `CAP_S35_DONE`
**Reward:** teaches **Chain Lash** (Shadow), **Dread Tally** (counts Dread-type foes defeated), Master Ink at 100, flag `CAP_E15_DONE`

> **MAGS McCOY:** Well, butter my boots. You and that calf are getting along like biscuits and gravy.
> **MAGS:** Now, I see you've got a flying squirrel. Glidegrim? Those come from down here, too. Rejected drafts.
> **MAGS:** Somebody wrote 'em as a soldier who came back from the shadows with a living cape. Then threw the page out.
> **MAGS:** They grow at night, at eighteen. Then at thirty-two. Then they need my move. Chain Lash.
> **MAGS:** It's not mean. It's a lasso, really. You catch a monster, you don't hurt it. You hold it still and talk.
> **MAGS:** Once a Necrosquirrel's caught a hundred Dread types, it becomes the king of the whole underworld page.
> **MAGS:** I keep a Dread Tally. Every Dread foe you beat, anywhere. Here, Hollowmere, wherever. A hundred.
> **MAGS:** The Reject Pile's full of 'em. Sketchy little Dread drafts. They respawn every night. Go nuts. Politely.
> **{PLAYER} chooses:**
> - "Teach Chain Lash." → **MAGS:** "Swing low. Swing slow. Catch, don't crush. ...Yeehaw, that's it!"
> - "Not now." → **MAGS:** "Suit yourself. I'll be here. Roasting. Always roasting."
> **MAGS (at 100 on the Tally):** One hundred! You've talked to more monsters than I have! Have a Master Ink. And a marshmallow.

**Result:** Chain Lash tutor (free), Dread Tally. **Use:** Glidegrim at **Lv 18 at night** → Chainglider. Chainglider Lv 32 → Hellglide. Hellglide **knows Chain Lash** → Necrosquirrel. Necrosquirrel **defeats 100 Dread-type foes** → Underlord. Sets `CAP_E15_DONE`.

---

### CAP-E16: "Turn It Up" (Sonic Cry tutor)
**Type:** Evolution / Move tutor
**Where:** The Echo Chamber club, Gutter Alley   **Trigger:** Talk to Dee-Dee Decibel at night   **Needs:** `CAP_SEAL_2`
**Reward:** teaches **Sonic Cry** (Gale), Earplugs (held: immune to sound-based moves), flag `CAP_E16_DONE`

> *(A basement club. Speakers taller than doors. A woman with spiky blue hair and a denim jacket tunes a guitar.)*
> **DEE-DEE DECIBEL:** OH HEY! A FAN! OR A NEW FAN! WELCOME TO THE ECHO CHAMBER!
> **DEE-DEE:** Sorry. I talk loud when I'm happy. I'm always happy. So. Loud.
> **DEE-DEE:** Songales come to my shows. Little nightingales in leather jackets. They sing along. Off-key. I love it.
> **DEE-DEE:** At twenty-two they're Shriekgales. Then I teach 'em Sonic Cry. One big note. It shatters glass.
> **DEE-DEE:** Then BOOM. Sonicrest. Street-ripping, window-rattling, record-breaking. Safely! With earplugs!
> **DEE-DEE:** Sing with me first. Three notes. High, low, LOUDEST.
*(A rhythm minigame: match three notes. Any score passes. A high score gives Earplugs.)*
> **DEE-DEE:** THAT WAS ROCK AND ROLL! Okay. Sonic Cry. Open your beak. Think of the moon. And SCREAM.
> **CAPTION:** *SKREEEEEEEEE!* (THE CAPTION'S LETTERS RATTLED. A LITTLE.)
> **BATTLE:** Dee-Dee Decibel (Songale A Lv 14, Kidbolt A Lv 14, Shriekgale A Lv 16 / Shriekgale B Lv 30, Wordgoat B Lv 30, Sonicrest B Lv 32 / Sonicrest C Lv 44, Wordgoat C Lv 44, Sonicrest C Lv 45, Monsoonne C Lv 45)
> **DEE-DEE (if you win):** ENCORE! ENCORE! FOR YOU, NOT ME! I LOST!

**Result:** Sonic Cry tutor (free). **Use:** Songale Lv 22 → Shriekgale. Shriekgale **knows Sonic Cry** → Sonicrest. Sets `CAP_E16_DONE`.

---

### CAP-E17: "Borrowed Power" (Drainskunk's four types)
**Type:** Evolution (hint)
**Where:** Academy hallway, Mayhem Isle   **Trigger:** Talk to Copycat Cora with any Siphunk-line Echo in the party   **Needs:** `CAP_SEAL_4`
**Reward:** **Move Mirror** (key item: shows the types of an Echo's four moves), flag `CAP_E17_DONE`

> *(A student in a mismatched outfit: one shoe from Hemline's, one from the Boardwalk, a hat that's very clearly Pemberton's.)*
> **COPYCAT CORA:** Oh, hello, darling! *(Queen Mayhem's voice)* ...Sorry. I mean, hiya, partner! *(Mags's voice)* ...Sorry.
> **CORA:** I copy people. I can't help it. I don't know what my own voice sounds like.
> **CORA:** That Siphunk of yours is like me! A little skunk that borrows powers with a touch. Gloves on, always.
> **CORA:** At twenty-two it's a Drainskunk. Then it needs to know moves from four different types. All at once.
> **CORA:** Like it's holding four borrowed powers. Then it figures out it's a hero of its own. Absorbuna!
> **CORA:** Here's a Move Mirror. It shows your four move types. Like four outfits on one person.
> **CORA:** *(in her own voice, quietly)* ...I wonder what my four would be.
> **{PLAYER} chooses:**
> - "Maybe your voice is all of them together." → **CORA:** *(a long pause)* "...Huh. That's... me. That's MY idea." *(She smiles in a new way.)*
> - "Just pick one and stick with it." → **CORA:** "Pick one? Ha! You sound like a proofreader." *(She copies your voice.)* "Just pick one!"

**Result:** Move Mirror. **Use:** Drainskunk **knows moves of 4 different types** and levels up → Absorbuna. Sets `CAP_E17_DONE`.

---

### CAP-E18: "Rainy Night Beat" (Radarmole, Gumshoe Trench Coat)
**Type:** Evolution / Gear
**Where:** Gutter Alley, at night   **Trigger:** Talk to Inspector Grey at night with a Molesense-line Echo in the party   **Needs:** `CAP_SEAL_2`
**Reward:** **Gumshoe Trench Coat** (Top gear), flag `CAP_E18_DONE`, `ALIGN` ±5

> **INSPECTOR GREY:** Kid. You've got a star-nosed mole. Little suit. Dark glasses. I'd know that nose anywhere.
> **GREY:** Those moles can't see much. Doesn't matter. They hear rain on every roof. They smell every footprint.
> **GREY:** Best partners on the beat. Better than me. Don't tell my captain.
> **GREY:** Walk the beat with me tonight. Three calls. Let the nose lead.
*(Three short night cases, each solved by letting the Molesense "sniff": a lost dog (found under the noodle stand), a squeaky window (a Gigglet stuck in it) and a missing saxophone (Sax Sanchez left it on the Clocktower stairs).)*
> **SAX SANCHEZ:** My sax! *(a sad saxophone note)* That's a happy note. It just sounds sad. It's the law.
> *(On the last case, the player finds Robbie Rook's spare grappling hook in a puddle.)*
> **{PLAYER} chooses:**
> - "Return it to Robbie." → `ALIGN +5`
>   **ROBBIE:** My hook! The good one! You're a pal.
> - "Keep it. Robbie has plenty." → `ALIGN -5`, +Smoke Pellet x3 (sold for coins)
>   **GREY:** Hm. A detective notices what people do when they think nobody's watching. I'm a detective.
> **GREY:** Good beat. Here. My old trench coat. It's been rained on for thirty years. Smells like it, too.
> **GREY:** You'll see things in the rain other folks miss. Clues. Little sparkles.
> **GREY:** Moles grow at twenty after dark. Then they want rain. Here in the alley, in the rain. That's their street.

**Result:** Gumshoe Trench Coat. **Use:** Molesense at **Lv 20 at night** → Radarmole. Radarmole **levels up in Gutter Alley during rain** → Alleyward (Gutter Alley rains on most nights; or use the Forecast Remote there). Sets `CAP_E18_DONE`.

---

### CAP-E19: "Other new Ascension tips" (NPC hints)
**Type:** Evolution (hints)
**Where:** around the city   **Trigger:** Talk to the NPC with that Echo's line in the party   **Needs:** see each row

| Echo | Needs | Who explains it | Their line |
|---|---|---|---|
| Foalwarden → Bracemare → Lassonne | Lv 12, Lv 30 | Judge Gavelle | "Little warrior foals. Sixteen, thirty. Then my Cord, then a hero's heart and all your love." |
| Amazonyx → Truthmare | Max Bond with Hero alignment | Judge Gavelle | "Truth and kindness, held at once. That's how a queen becomes a legend." |
| Glimmet → Oathfly | Lv 19 | Juno Ray | "Eighteen, and it'll put on a flight suit. Roger that." |
| Finling → Tridentide | Lv 22 | Marisol Reef | "Twenty, and it grabs a little spear. Minnow becomes a guard." |
| Clawgrit → Ferrobadger → Ragebadger | Lv 17, Lv 30 | Dr. Forgeworth | "Sixteen. Thirty. Then the Alloy. Here. Hotter." |
| Adamaul → Healfang | Lv 57 with max Bond | Dr. Forgeworth | "An unbreakable thing that also loves you? Rarest metal there is." |
| Pangolord → Vibrascale → Kinglet | Lv 14, Lv 32 | Curator Opal | "Eighteen, thirty-two, then the herb before the crowns. Regal!" |
| Herbking → Throneclad | Max Bond | Gardener Oolong | "A king who's loved. Not feared. Loved. Then it takes the throne." |
| Kidbolt → Wordgoat | Use a Thunder Word | Wendell Wordwell | "One word, whispered bravely. Which is to say: stand back." |
| Lemyst → Runelemur → Cloaklemur | Lv 21, Lv 30 at night | Madame Orla Vey | "Eighteen. Then thirty, in the dark. The cards foresee... robes." |
| Arcanemur → Sorcerine | Lv 61 at Phoenix Point under a full moon | Madame Orla Vey; moon date in Sol's Moon Almanac (CAP-S31) | "The lighthouse, the full moon, and a very old lemur. Sorcery supreme." |
| Siphunk → Drainskunk | Lv 26 | Copycat Cora | "Twenty-two! Then the four types. Copycat says!" |
| Visorsier → Beamsier | Lv 21 | Sgt. Steady | "Twenty, and its visor clicks on. Eyes front, recruit!" |
| Cinderdingo → Chaindingo | Lv 23 at night | Grandma Revva | "Twenty-four, after dark. The flame comes out to say sorry." |
| Wrenlet → Sidewren | Lv 18 | Robbie Rook | "Sixteen. Little cape. Short. Yellow. Don't laugh. I had one too." |
| Possumlaw → Verdictpos | Lv 26 | Judge Gavelle | "Twenty-two, and it argues its first case. *(bang)*" |
| Puffbrella → Mobsterpuff | Lv 33 at Halftone Harbor at night | Baron Brolly (19.10) | "The harbor, at night, at thirty-two. Where every boss gets his start. Heh." |
| Ringburgle → Prowltail → Heistress | Lv 16 at night; level up at the Glint Museum at night | Velvet Vane (19.10) / Curator Opal | **VANE:** "Twenty, after dark. Then a midnight stroll through the Glint, darling. Don't touch the sandwich." |
| Vinegecko → Thornlizard | Lv 19 | Professor Sprig | "Twenty-two. Then the Bloom. The fern says hello." |
| Burlacrow → Dreadcrow → Panicrow | Lv 23 at night; 25 status conditions | Pemberton (Fuss Counter, CAP-E06) | "Your Dreadcrow counts too! Twenty-five fusses! I'm counting! Honestly!" |
| Blinkaye → Poofaye | Lv 33 at night | Stargazer Sol | "Thirty, at night. It teleports to the moon and back. Well. To the chimney." |
| Frostbill → Slidequin | Lv 22 | Dr. Nimbus | "Eighteen! Then a blizzard at thirty-six. Blizzard Room's always open!" |
| Rubbledillo → Bricklo | Lv 16 | Uncle Otto Kettleby | "Twenty. Then forty-two with a hothead on the team." |
| Ferretch → Elastoret; Clearfrog → Glassprite | Lv 26 each | Dr. Sigrid Kettleby | "Twenty-two, both of them! I measured!" |
| Calfdoom → Stonehoof | Lv 24 | Mags McCoy | "Twenty-two. Big hoof, bigger heart. Or bigger horns." |
| Hoodlynx → Empalynx | Lv 20 | Rae Duskwood | "Twenty-two. It starts to feel everything. It's a lot." |
| Crackleglide → Zapglider | Lv 24 **in Sparkton** | Dr. Hana Halflife | "Twenty, inside Sparkton's limits. Half the voltage is in our streets!" |
| Lunamoth → Crescentmoth | Lv 25 at night | Stargazer Sol | "Twenty-two at night. Then the full moon on these roofs." |
| Tycoonmole → Powermole | Lv 36 at Steele Tower | Mr. Moneybags (19.10) | "At thirty-eight, take it to Steele Tower. The tallest building! It'll feel rich!" |
| Powermole → Megacorp | Use an Arc Core with Villain alignment | Mr. Moneybags | "An Arc Core and a crooked cape. That's how empires start. I'm told." |
| Cardcraw → Chargecraw → Kineticraw | Lv 21; level up on the Boardwalk of Bad Ideas | The Great Fanfare | "Twenty-four. Then a hand dealt on my Boardwalk. Ta-DAAA!" |
| Mossgator → Bogroot | Lv 26 during rain | Professor Sprig | "Rain at twenty-four. Then the Bloom and all your love." |
| Pupsoldier → Ironpaw | Lv 16 | Corporal Clem | "Twenty. The leg brace. Steady on." |
| Hexkit → Chaosvix | Lv 18 | Tamsin Marlowe | "Twenty-two. Then it's got to decide what to change. And what not to." |
| Glidefin → Starskim | Lv 22 | Lt. Nova Quinn (Pageturner, after CAP-S39) | "T-minus twenty-four levels. Then it surfs to space." |
| Minkspy → Stingmink | Lv 19 | Agent Ash Avery | "Twenty. Stingers on. Quietly." |
| Quillode → Magnechid | Lv 27 | Lodestar Lucius | "Twenty-four. Attract, repel." |
| Mentorquill → Magnetutor, Ledgermink → Shroudmink, Soarwing → Skystride, Doomhorn → Endbringer, Hexlynx → Demonlynx, Frostasset → Coldwolf, Unravix → Ruinvixen | "Level up" (the roster gives no level; see 19.15) | The NPC from that family's split quest | e.g. **ROBBIE:** "Once it's gone solo, it just keeps growing. One more level and it's a legend." |

---

### 19.9 Wearable gear (new system)

> **MADAME HEMLINE:** Darling, an Echoweaver is a story too. And every story deserves a costume.

**How it works**
- The Lorebook gets a **Wardrobe** page in CAP-S13. The player has six slots: **Head, Top, Bottom, Shoes, Accessory, Back**. A **full suit** fills Top and Bottom at once.
- Gear changes the player's look on the map and in the battle intro. It never changes an Echo's stats directly.
- Each piece has **one small power-up**. Power-ups from different slots stack. Two "+EXP" bonuses add together.
- Unless a row says **Everywhere**, a power-up only works in Capeworth. (Other Realms can add their own gear later. See 19.15.)
- "Appears more" means that kind of wild Echo shows up about half again as often.
- Gear field abilities only open **optional** places (bonus caches, shortcuts). No quest needs gear. Every Capeworth route still only needs Climb, Light, Glide and Surf.
- Gear can be changed any time outside battle. Madame Hemline **dyes** any piece in one of six colors for 200 coins (looks only).
- **Originality:** every piece is the player's own design. None copies a famous hero's costume or chest emblem. Hemline's rule: "No borrowed symbols, darling. Make your own."

**The 15 pieces**

1. **Domino Mask** (Head). A simple black eye mask with a teal stitch line. *+10% Ink success in Capeworth: the Rune Ring's zone is 10% bigger.* From Madame Hemline, CAP-S13.
2. **Newsie Cap** (Head). A flat cap with a pencil tucked in the band. *Rare and special Echoes in Capeworth show a little "!" bubble when they are on screen.* From Dash, CAP-S14 (hero choice), or Lil' Pete in Gutter Alley for 1,500 coins.
3. **Lab Goggles** (Head). Chunky safety goggles with orange straps. *Volt and Metal Echoes gain +10% EXP. Everywhere.* From Dr. Hana Halflife, CAP-S30.
4. **Ember-Stripe Helmet** (Head). A round riding helmet with a single flame-orange stripe. *Hoverbike steps count double for riding tallies, and the Hoverbike is faster.* From Grandma Revva, CAP-S26.
5. **Gumshoe Trench Coat** (Top). A long, rain-darkened tan coat with the collar up. *At night or in rain, Shadow-type Echoes appear more, and hidden-item sparkles show in Gutter Alley.* From Inspector Grey, CAP-E18.
6. **Masquerade Coat** (Top). A swishy plum coat with silver buttons and a velvet collar. *Mischief Board pranks give `ALIGN` -7 instead of -5, and Villain (Reform) Echoes appear more.* From the Mischief Board after **15 pranks** (Gary's anonymous note: "Fifteen! Here's a coat. I found it. It's not stolen. It's 'found.' — G.").
7. **Patchwork Cargo Pants** (Bottom). Baggy pants with pockets on the pockets, every patch a different color. *They beep near hidden items: Scrap Bolts, riddle boards, Trident Shard chips.* From Robbie Rook, CAP-S32.
8. **Comet Sneakers** (Shoes). White running shoes with an orange streak. *Run 25% faster in Capeworth. Dashkit-line Echoes gain +10% EXP.* From Coach Zuri Zane at 10,000 steps, CAP-E07.
9. **Harbor Diving Boots** (Shoes). Heavy brass-toed boots with blue laces. *Field ability: **Dive** at bubbling spots in the harbor and Undertow Grotto for bonus caches. Tide-type Echoes appear more while surfing.* From Marisol Reef, CAP-S24.
10. **Reformer's Gloves** (Accessory). Soft grey gloves with one gold thread at each cuff. *Cape and Radiant hits fill a Villain Echo's Redemption bar an extra 10%.* From Queen Mayhem, CAP-S34.
11. **Hotline Wristband** (Accessory). A red rubber band with a tiny phone charm. *Hero Hotline calls give `ALIGN` +7 instead of +5, and Hal mentions which Rescue Echo is nearby.* From Hal after **15 Hotline calls** ("Fifteen! You're basically my coworker now. Here. Company merch.").
12. **Snowline Scarf** (Accessory). A long knitted scarf, white with pale blue zigzags. *Frost-type Echoes appear more and gain +10% EXP. No sliding on ice panels unless you want to.* From Dr. Nimbus, CAP-E08.
13. **Skyline Cape** (Back). A short, light cape of grey "rooftop silk." *Field ability: **Long Glide**, glides go twice as far, reaching the Skyline Ledges on Rooftop Run (bonus caches). Gale-type Echoes appear more on Rooftop Run.* From Stargazer Sol, CAP-S31.
14. **Two-Sided Cape** (Back). Gold on one side, green-black on the other. Flip it in the Wardrobe. *Gold side: every Hero choice gives +2 extra `ALIGN`, and Cape-type Echoes appear more. Green side: every Villain choice gives -2 extra, and Shadow-type Echoes appear more.* From Gus Panelli, CAP-S28.
15. **Sentinel Flight Suit** (full suit: Top + Bottom). A silver-and-navy jumpsuit with a mission patch the player designs (a simple shape and color picker). *Cape and Radiant Echoes gain +10% EXP. Everywhere. On the Sentinel, gravity panels flip instantly.* From Commissioner Steele, CAP-S45.

**Gear table**

| # | Gear | Slot | Power-up | Where / how to get it |
|---|---|---|---|---|
| 1 | Domino Mask | Head | +10% Ink success in Capeworth | Madame Hemline, CAP-S13 |
| 2 | Newsie Cap | Head | "!" over rare and special Echoes in Capeworth | Dash, CAP-S14 (hero choice); Lil' Pete, Gutter Alley, 1,500 coins |
| 3 | Lab Goggles | Head | Volt and Metal +10% EXP (Everywhere) | Dr. Hana Halflife, CAP-S30 |
| 4 | Ember-Stripe Helmet | Head | Riding steps count double; faster Hoverbike | Grandma Revva, CAP-S26 |
| 5 | Gumshoe Trench Coat | Top | More Shadow types at night or in rain; hidden sparkles in Gutter Alley | Inspector Grey, CAP-E18 |
| 6 | Masquerade Coat | Top | Mischief pranks -7 `ALIGN`; more Villain (Reform) Echoes | Mischief Board, 15 pranks (CAP-S10 milestone) |
| 7 | Patchwork Cargo Pants | Bottom | Beeps near hidden items | Robbie Rook, CAP-S32 |
| 8 | Comet Sneakers | Shoes | Run 25% faster; Dashkit line +10% EXP | Coach Zuri Zane, CAP-E07 (10,000 steps) |
| 9 | Harbor Diving Boots | Shoes | Dive at bubble spots; more Tide types while surfing | Marisol Reef, CAP-S24 |
| 10 | Reformer's Gloves | Accessory | Redemption bars fill an extra 10% per Cape/Radiant hit | Queen Mayhem, CAP-S34 |
| 11 | Hotline Wristband | Accessory | Hotline calls +7 `ALIGN`; Hal points out Rescue Echoes | Hal, 15 Hotline calls (CAP-S09 milestone) |
| 12 | Snowline Scarf | Accessory | More Frost types; Frost +10% EXP; no ice sliding | Dr. Nimbus, CAP-E08 |
| 13 | Skyline Cape | Back | Long Glide to Skyline Ledges; more Gale types on Rooftop Run | Stargazer Sol, CAP-S31 |
| 14 | Two-Sided Cape | Back | Gold: Hero choices +2 extra, more Cape types. Green: Villain choices -2 extra, more Shadow types | Gus Panelli, CAP-S28 |
| 15 | Sentinel Flight Suit | Top + Bottom (full suit) | Cape and Radiant +10% EXP (Everywhere); instant gravity flips on the Sentinel | Commissioner Steele, CAP-S45 |

---

### 19.10 New route trainers

Teams follow Section 2 (**A / B / C** by `SEALS`).

**Speech Bubble Bridge**
> **ROOKIE HERO KAI KESTREL:** I'm a hero! Officially! I made the badge myself! It's cardboard! It's beautiful!
> **BATTLE:** Rookie Hero Kai Kestrel (Foalwarden, Kidbolt; A Lv 10 / B Lv 26 Bracemare, Kidbolt / C Lv 40 Lassonne, Wordgoat)
> **KAI (if you win):** My badge got bent! ...A bent badge means I've been in a real fight! Yes!

**Splash Page Plaza (near Steele Tower)**
> **MR. MONEYBAGS:** I say! A battle? With MY Echoes? They're the most expensive Echoes in the city!
> **BATTLE:** Mr. Moneybags (Molegrand, Possumlaw; A Lv 12 / B Lv 28 Tycoonmole, Verdictpos / C Lv 42 Powermole, Coinflux, Megacorp)
> **MR. MONEYBAGS (if you win):** Everything has a price! And apparently, that was mine! Ugh!

**Rooftop Run**
> **SIDEKICK TWINS POPPY AND PENN LARKIN:** We're sidekicks! / We're each other's sidekick! / Nobody's in charge! / I'm in charge!
> **BATTLE (double):** Poppy and Penn Larkin (Wrenlet + Quiverling; A Lv 14 / B Lv 29 Sidewren + Trickfisher / C Lv 42 Partnerwren + Bullseyer)
> **POPPY (if you win):** We lost! / Together! / That's the best way to lose! / I still think I'm in charge.

**Gutter Alley (night)**
> **NIGHT WATCH VOLUNTEER HECTOR HALE:** Halt! Night watch! I watch the night! The night watches back! It's mutual!
> **BATTLE:** Hector Hale (Molesense, Songale, Clawgrit; A Lv 13 / B Lv 28 Radarmole, Shriekgale, Ferrobadger / C Lv 42 Alleyward, Sonicrest, Ragebadger)
> **HECTOR (if you win):** You're good. The night approves. I asked it.

**Sparkton**
> **TEEN HERO SPARKY DESMOND:** I got my powers in a science fair accident! It was MY science fair! I won second place!
> **BATTLE:** Sparky Desmond (Crackleglide, Visorsier, Ferretch; A Lv 15 / B Lv 30 Zapglider, Beamsier, Elastoret / C Lv 44 Shocksurge, Opticommand, Pliamind)
> **SPARKY (if you win):** Second place again! At least I'm consistent!

**Halftone Harbor (rematch, after CAP-S16)**
> **BARON BROLLY:** You again! I've bought new umbrellas! With MONEY! ...Some money.
> **BATTLE:** Baron Brolly (tier +2 from his CAP-S16 team)
> **BROLLY (if you win):** Rained out. Again.

**Bramblemire Bayou**
> **SWAMP RANGER BAYOU BO:** Shh. Easy now. The bayou's sleeping. Let's battle quiet-like.
> **BATTLE:** Bayou Bo (Mossgator, Clearfrog, Vinegecko; A Lv 17 / B Lv 32 Bogroot, Glassprite, Thornlizard / C Lv 46 Mireguard, Aegifrog, Florakine)
> **BO (if you win):** Well, now. The frogs are clapping. That's a first.

> **STUFFING SID:** Boo! Did I scare you? I'm practicing. It's harder without a mouth. My hood has no mouth.
> **BATTLE:** Stuffing Sid (Burlacrow, Cardcraw, Cinderdingo; A Lv 17 / B Lv 32 Dreadcrow, Chargecraw, Chaindingo / C Lv 46 Panicrow, Kineticraw, Penancer)
> **SID (if you win):** Scared off! By a kid! ...That's fair. Kids are scary.

**The Reject Pile**
> **APPRENTICE HUNTER TILLY THORNE:** Mags says I'm her best apprentice! I'm her only apprentice! Still counts!
> **BATTLE:** Tilly Thorne (Calfdoom, Glidegrim, Lunamoth; A Lv 19 / B Lv 34 Stonehoof, Chainglider, Crescentmoth / C Lv 48 Hornhunter, Hellglide, Moonsentry)
> **TILLY (if you win):** Butter my... no, that's Mags's line. Uh. Toast my socks!

**Freezer Docks (rematch, if the hero choice was made in CAP-S25)**
> **DR. GELIDA RIME:** I'm letting it thaw a little. One degree a day. ...Battle? For old times' sake?
> **BATTLE:** Dr. Gelida Rime (tier +2 from her CAP-S25 team)
> **RIME (if you win):** Things change. I'm... learning to like that. One degree at a time.

---

### 19.11 New NPC lines (CAP-N, expansion)

**Seam Street**
> **MADAME HEMLINE:** Snip snip! Arms up! I'm not measuring you. I'm measuring your potential. It's very wide.
> **HEMLINE (wearing 3+ gear pieces):** Look at you! A walking runway! A hero with a HEM!
> **HEMLINE (Two-Sided Cape, gold side out):** Gold today? Brave, darling. Very brave. Very shiny.
> **HEMLINE (Two-Sided Cape, green side out):** Green-black! Mysterious! I'll pretend I didn't see you.
> **OLD RUBEN DIALO:** Ring-a-ding. Nobody waits for a dial tone anymore. Waiting's where the good thoughts live.
> **JUDGE VERITY GAVELLE:** *(bang)* Order in the panel! ...Sorry. I bang it when I'm nervous. And when I'm happy. And always.
> **FIRE CHIEF HETTIE HYDRANT:** Smoke alarm check! Have you checked yours? You have a Lorebook! Check that too!
> **GAZETTE REPORTER (if you sold him the photo):** My best-selling issue! Thanks, kid! I mean... we've never met.

**Splash Page Plaza**
> **BAKER BENEDETTA (after CAP-S29):** Hero Day Fund coins! Hold one and you'll feel generous. Hold three, you're Mr. Moneybags.
> **BAKER BENEDETTA (during the Proof Copy arc):** My sign says "BAKERY." Just "BAKERY." I could cry. Into a bun.
> **MR. MONEYBAGS (after CAP-S21, if you refused him):** The one thing I couldn't buy! A HERB! I'm writing a strongly worded letter. To a herb.
> **CITIZEN (Hero, wearing the Sentinel Flight Suit):** Is that a SENTINEL suit? Are you an astronaut? Sign my sandwich in space!
> **CITIZEN (Villain, wearing the Masquerade Coat):** Ooh, the plum coat. Very dramatic. Are you going to a villain's ball? Can I come?

**Gutter Alley**
> **MADAME ORLA VEY:** The cards foresee... *(flip)* ..."Combo #4, no onions." The universe has spoken. Sort of.
> **DEE-DEE DECIBEL (day):** *(whispering, hoarse)* I'm saving my voice. Come back tonight. Then I'll be LOUD.
> **INSPECTOR GREY (after CAP-E18):** That coat suits you. It'll suit you better after another twenty years of rain.
> **MADAME TALLY (after CAP-S33, villain choice):** You. Noted. The Ledger remembers its friends. And its debts.
> **LIL' PETE:** Extra, extra! Newsie Caps for sale! Fifteen hundred! Comes with a free pencil! The pencil is not free!
> **ROBBIE ROOK (Confiscated Shelf):** Spooky lamp, scorched coin, a very angry glove. Evidence! For sale! Legally! Bree said so!

**Rooftop Run**
> **COACH ZURI ZANE:** Go-go-go! Every step counts! Even the ones where you trip! Especially those!
> **FLETCHER FINCH:** Eh. *(fires an arrow, bullseye)* Eh. *(another, bullseye)* ...I'm bored. Wanna battle?
> **STARGAZER SOL OKORO (full moon):** She's full tonight. Look at her. Say hi. She can't hear you. Say hi anyway.
> **STARGAZER SOL (new moon):** No moon tonight. She's resting. Even the moon needs a day off.
> **VELVET VANE (if you took the jewels in CAP-S31):** Partner! Brunch is Sunday. Bring nothing that's yours. Ha!

**Sparkton**
> **DR. NIMBUS FAIRWEATHER:** Today's forecast: sunny with a ninety percent chance of Drizzle. *(The cloud rumbles happily.)*
> **TONIA VIM:** Drink up, buttercup! Today's special is the Thunder Banana. Lightning not included. Mostly.
> **DR. INGOT FORGEWORTH:** ...Hotter.
> **DR. HANA HALFLIFE:** Half a moment! Have you seen my... no, it's in my pocket. Half my problems are in my pocket.
> **PROFESSOR TIBERIUS TEENY:** *(whispering)* The ant queen sends her regards. She waved. You missed it. It was very small.
> **DR. IDA PLACID:** In, two, three, four. You look stressed. Out, two, three, four. Better? Better.
> **SPARKY DESMOND:** Hero tip! Put your cape on BEFORE you jump. I learned that the hard way. Twice.

**Halftone Harbor**
> **MARISOL REEF:** Ahoy, minnow! The seahorses are singing today. Listen. ...That's a seagull. But the seahorses are singing too.
> **MR. SCOOPS KOWALSKI:** Today's flavor: Rocky Harbor! It's got actual rocks in it. Small ones. Fun ones.
> **MR. SCOOPS (if Dr. Rime helps him):** Dr. Rime made my freezer so cold the ice cream froze the ice cream. Genius!
> **GRANDMA REVVA DUNMORE:** Vroom. Helmet on? Vroom. Chain on? Vroom. Okay. VROOM.
> **CORPORAL CLEM HARTLEY (after CAP-S37):** Bring Buddy round. Let him see the dock. He likes the seagulls. Saluted one once.
> **GARY (Gary's Pizza):** Pizza! With toppings! As many as you want! You CHOOSE! It's the best feeling in the world!

**Mayhem Isle and Bramblemire Bayou**
> **LODESTAR LUCIUS (hero choice in CAP-S34):** Attract, repel. I teach Tuesdays now. The students call me "Professor Magnet." I allow it.
> **LODESTAR LUCIUS (villain choice in CAP-S34):** They still talk about the bridge. Good. ...Mostly good. Pemberton had nightmares. I sent a card.
> **GARDENER OOLONG:** Tea? It takes four minutes to steep. Most people can't wait four minutes. That's why they're grumpy.
> **STAN QUIPLEY:** Why did the hero cross the road? To get to the other SIDE-kick. *(silence)* Flop! Love it!
> **COPYCAT CORA (after CAP-E17, first choice):** This is my voice. I think. It sounds a bit like everybody. I like it.
> **RAE DUSKWOOD:** It's quiet in the library now. I can hear the pages. They're just pages.
> **TAMSIN MARLOWE (after the rebuild):** Pick an ending! Any ending! We've got eleven now! Pemberton keeps drawing dragons!
> **PROFESSOR SPRIG:** Shh. The ferns are gossiping. About you. Nice things. Mostly.
> **MAMA LUCINE:** Now, child. You met the Guardian, didn't you? I can tell. You walk a little quieter.

**The Reject Pile**
> **MAGS McCOY:** Marshmallow? I've got eleven. I've had eleven for three years. Nobody visits. Take two.
> **REJECTED-DRAFT ECHO (just text):** *(A pale sketch-Echo blinks at you, then draws itself a little smile.)*

**The Sentinel**
> **LT. NOVA QUINN:** T-minus... nothing. Nothing's coming. It's a nice change. T-minus snack break.

**After the Proof Copy arc (`CAP_PROOF_DONE`)**
> **PROOFREADER PRIM (Daily Caption office):** *Ahem.* Dash, "definately" has no "a." ...Leave it. Stet. It's charming.
> **PRIM:** I'm drawing again. Page two of "The Girl Who Could Go Either Way." She's having soup. I haven't decided what kind.
> **AGENT DIMMER (Glint Museum, night tours):** Shhh. This is the dark gallery. The lights are low because it's cozy. Not because of me. Mostly.
> **CAPTION:** THE CAPTION WOULD LIKE TO THANK EVERYONE FOR GETTING ITS WORDS BACK. MEANWHILE! SUDDENLY! KA-POW! (JUST CHECKING THEY STILL WORK.)

---

### 19.12 New `ALIGN` choices

These add to the table in Section 14. Every choice can be swung back with the Hero Hotline or the Mischief Board. `ALIGN` is still capped at -100 and +100.

| Quest | Choice (Hero) | `ALIGN` | Choice (Villain) | `ALIGN` |
|---|---|---|---|---|
| CAP-S13 | Model the mask for free | +5 | Charge 300 coins | -5 |
| CAP-S14 | Give Dash the story | +5 | Sell the photo to the Gazette | -5 |
| CAP-S15 | Confess to stepping on the pie | +10 | Blame the Gigglet | -10 |
| CAP-S16 | Use evidence, not a coin flip | +10 | Let the scorched coin decide | -10 |
| CAP-S17 | Tell Juno she was brave too | +5 | Tease her | -5 |
| CAP-S18 | Refuse the Dread Lamp | +10 | Take the Dread Lamp | -10 |
| CAP-S19 | Give the serum to Pip-Squeak | +5 | Sell Tonia's recipe | -5 |
| CAP-S20 | Strengthen the fire escapes | +5 | Make a trophy of yourself | -5 |
| CAP-S21 | Refuse Mr. Moneybags | +5 | Sell him the herb | -5 |
| CAP-S22 | Get the kid's kite first | +5 | Ask for the word first | -5 |
| CAP-S23 | "I don't know everything" | +5 | "Pretty much, yeah" | -5 |
| CAP-S24 | Return the trident to the throne | +10 | Sell it to the Glint | -10 |
| CAP-S25 | Take one core, invite Rime for ice cream | +5 | Take all the cores | -5 |
| CAP-S26 | "Saying sorry was still right" | +5 | "Forget him, let's jump" | -5 |
| CAP-S27 | Pick one Bloom | +5 | Pick the whole patch | -5 |
| CAP-S28 | Refuse Percival's cheat card | +5 | Take the cheat card | -5 |
| CAP-S29 | Add your own coins | +5 | Skim 300 for Ink | -5 |
| CAP-S30 | Report the leak | +5 | Keep it secret | -5 |
| CAP-S31 | Return the lens and the jewels | +10 | Keep the jewels | -10 |
| CAP-S32 | Ask the Nightjar for the notes | +5 | Peek in the drawer | -5 |
| CAP-S33 | Defect and catch the Ledger | +10 | Do the job for Tally | -10 |
| CAP-S34 | "Put it down gently" | +10 | "Lift the bridge!" | -10 |
| CAP-S35 | Tear up the gloomy page | +10 | Read it out loud | -10 |
| CAP-S36 | Lock the whispering book | +10 | Open it | -10 |
| CAP-S37 | Offer Clem's scarf | +10 | Give Buddy an order | -10 |
| CAP-S38 | Rebuild the stall together | +10 | Rewrite the Boardwalk | -10 |
| CAP-S39 | Steer the comet into space | +10 | Steer it at Mayhem Isle | -10 |
| CAP-S40 | Return the wallet | +5 | Keep the coins | -5 |
| CAP-S41 | Keep your own record | +5 | Ask Prim to erase the bad parts | -5 |
| CAP-S42 | Protect Gary | +5 | Name Gary as the informant | -5 |
| CAP-S43 | Leave "Volume One" on Gus's shelf | +5 | Sell it | -5 |
| CAP-S44 | Open the Caption's jar | +5 | Shake it first | -5 |
| CAP-S45 | Print all three endings (stet) | +10 | Print a comic starring only you | -10 |
| CAP-E07 | Run the whole track | +5 | Take the billboard shortcut | -5 |
| CAP-E08 | Rain on Benedetta's garden | +5 | Rain on the garden party | -5 |
| CAP-E13 | Take only the crown crumb | +5 | Pocket the ring and purse | -5 |
| CAP-E18 | Return Robbie's hook | +5 | Keep it | -5 |

The new one-time choices add up to **+250 or -250**, far past the cap, so a player who mostly picks one side will sit at the end of the meter. That's on purpose: the **split evolutions read `ALIGN` at the moment of Ascension**, not the choice made in their own quest, so the daily Hotline and Mischief Board are how players swing back to raise the other branch. The **Two-Sided Cape** and the **Hotline Wristband** / **Masquerade Coat** make swinging faster.

---

### 19.13 Evolution checklist for the new families

Plain "Level N" steps are listed only where an NPC hint matters. Every special step has a source.

| # | Family | Special steps | Where / how in this file |
|---|---|---|---|
| 1 | Foalwarden | Lassonne: use a **Truth Cord** → Amazonyx. Amazonyx: **Max Bond with Hero alignment** → Truthmare | Truth Cord, CAP-S15. Hints CAP-E19 (Judge Gavelle). Bond check: Grandpa Wren (PRO-E03) or Professor Ponder (CAP-E02) |
| 2 | Dashkit | Dashkit: **10,000 steps leading** → Blurrcat. Blurrcat: **Lv 38 in a thunderstorm** → Velocheet | Stride Card, CAP-E07. Storms: Forecast Remote / Weather Dome, CAP-E08 |
| 3 | Glimmet (split) | Oathfly: use a **Willpower Lamp** → Willglow. Willglow Lv 48: Hero → Oathbeacon; Villain **holding a Dread Lamp** → Fearglow | Willpower Lamp, CAP-S17. Dread Lamp, CAP-S18 (or Robbie's Confiscated Shelf) |
| 4 | Finling | Tridentide: **level up at Halftone Harbor** → Reefmonarch. Reefmonarch: use a **Trident Shard** → Abyssovereign | CAP-S24 (Marisol sells more shards) |
| 5 | Shellsoldier | Shellsoldier: use a **Vigor Serum** → Serumshell. Bulwarkle: **win 13 in a row** → Vanguardon. Vanguardon: **Lv 55 with Hero alignment** → Paragonshell | Vigor Serum, CAP-S19. Streak Board, CAP-E10 |
| 6 | Grumpod | Grumpod: **win while under 10% HP** → Ragetoad | Calm Meter, CAP-E09 |
| 7 | Clawgrit | Ragebadger: use an **Unbreakable Alloy at Volta Labs** → Adamaul. Adamaul: **Lv 55 with max Bond** → Healfang | CAP-S20; hint CAP-E19 |
| 8 | Squallet | Squallet: **Lv 22 in rain** → Tempestra. Tempestra: **Lv 40 in a thunderstorm** → Monsoonne | Weather Dome / Forecast Remote, CAP-E08 |
| 9 | Pangolord | Kinglet: use a **Royal Herb at the Glint Museum** → Herbking. Herbking: **Max Bond** → Throneclad | CAP-S21; hints CAP-E19 |
| 10 | Gabblotl | Gabblotl: **lose 10 battles** → Mercalotl. Mercalotl: **Lv 40 knowing Fourth Wall** → Quipster | Heckle Log and Fourth Wall tutor, CAP-E12 |
| 11 | Kidbolt | Kidbolt: use a **Thunder Word** → Wordgoat | CAP-S22 |
| 12 | Minkspy (split) | Stingmink Lv 36: Hero → Defectra (Max Bond → Valormink); Villain → Ledgermink (level up → Shroudmink) | CAP-S33 (gift and story); hints CAP-E19 |
| 13 | Quiverling | Trickfisher: **30 critical hits** → Bullseyer | Bullseye Board, CAP-E11 |
| 14 | Pipshrew | Pipshrew: **knows Shrink Down** → Shrinkshrew. Shrinkshrew: **Lv 40 holding a Size Dial** → Gigashrew | CAP-E13 |
| 15 | Lemyst | Runelemur: **Lv 30 at night** → Cloaklemur. Cloaklemur: use a **Mystic Eye Amulet** → Arcanemur. Arcanemur: **Lv 56 at Phoenix Point under a full moon** → Sorcerine | CAP-S23; Moon Almanac, CAP-S31 |
| 16 | Quillode (split) | Magnechid Lv 42: **Hero** → Mentorquill (level up → Magnetutor); otherwise → Polarion. Polarion: **Lv 54 with Villain alignment** → Ironquill | CAP-S34 |
| 17 | Telepakari | Single stage | Special encounter, CAP-S34 |
| 18 | Siphunk | Drainskunk: **knows moves of 4 different types** → Absorbuna | Move Mirror, CAP-E17 |
| 19 | Visorsier | Beamsier: **Lv 36 with a full party of 6** → Opticommand | Hint, CAP-E10 |
| 20 | Glidefin (split) | Starskim Lv 44: Hero → Heraldfin; Villain **on the Sentinel** → Voidherald | CAP-S39 |
| 21 | Molesense | Molesense: **Lv 20 at night** → Radarmole. Radarmole: **level up in Gutter Alley in rain** → Alleyward | CAP-E18; Forecast Remote, CAP-E08 |
| 22 | Cinderdingo | Cinderdingo: **Lv 24 at night** → Chaindingo. Chaindingo: **level up holding the Penance Chain after riding 1,000 steps** → Penancer | Hoverbike, Penance Chain, Odometer, CAP-S26 |
| 23 | Wrenlet (split) | Sidewren Lv 34: **Nightpip line in party** → Partnerwren (Max Bond → Ladderwren); **at Halftone Harbor, no other Cape type** → Soarwing (level up → Skystride) | CAP-S32 |
| 24 | Possumlaw (split) | Verdictpos Lv 40: Hero → Justicepos; Villain **holding a Scorched Coin** → Coinflux | CAP-S16 (or Robbie's Confiscated Shelf) |
| 25 | Puffbrella | Puffbrella: **Lv 32 at Halftone Harbor at night** → Mobsterpuff | Hint from Baron Brolly, CAP-E19 |
| 26 | Ringburgle | Ringburgle: **Lv 20 at night** → Prowltail. Prowltail: **level up at the Glint Museum at night** → Heistress | Hint from Velvet Vane, CAP-E19; the Glint stays open at night after CAP-S21 |
| 27 | Vinegecko | Thornlizard: **level up holding a Toxic Bloom** → Florakine | CAP-S27 |
| 28 | Chillpup | Chillpup: **Lv 24 in snow** → Cryoseal. Cryoseal: use a **Coolant Core** → Glaciarch | CAP-S25; snow from CAP-E08 or the Freezer Docks |
| 29 | Burlacrow | Burlacrow: **Lv 24 at night** → Dreadcrow. Dreadcrow: **inflict 25 status conditions** → Panicrow | Pemberton's Fuss Counter, CAP-E06; hint CAP-E19 |
| 30 | Puzzlerot | Puzzlerot: **solve all 5 riddle boards, then level up** → Enigmaw | CAP-S28 |
| 31 | Blinkaye | Blinkaye: **Lv 30 at night** → Poofaye | Hint from Stargazer Sol, CAP-E19 |
| 32 | Frostbill | Slidequin: **Lv 36 in a blizzard** → Glacierking | CAP-E08 |
| 33 | Flareamander | Flareamander: **Lv 28 knowing Ember Rise** → Pyromander | Ember Rise tutor, CAP-E14 |
| 34 | Rubbledillo | Bricklo: **Lv 42 with a Flareamander-line Echo in the party** → Boulderbrute | Hint from Uncle Otto, CAP-E14 |
| 35 | Ferretch | Elastoret: **level up at Volta Labs** → Pliamind | Hint from Dr. Sigrid, CAP-E14 |
| 36 | Clearfrog | Glassprite: **Max Bond** → Aegifrog | Hint from Junie, CAP-E14 |
| 37 | Calfdoom (split) | Stonehoof Lv 40: Hero → Hornhunter (Max Bond → Fistwarden); Villain **in the Cancelled Issue** (the Reject Pile counts) → Doomhorn (level up → Endbringer) | CAP-S35 |
| 38 | Glidegrim | Glidegrim: **Lv 18 at night** → Chainglider. Hellglide: **knows Chain Lash** → Necrosquirrel. Necrosquirrel: **defeat 100 Dread-type foes** → Underlord | Chain Lash tutor and Dread Tally, CAP-E15 |
| 39 | Vinewraith | Single stage | Special encounter, CAP-S27 |
| 40 | Songale | Shriekgale: **knows Sonic Cry** → Sonicrest | CAP-E16 |
| 41 | Hoodlynx (split) | Empalynx Lv 40: Hero **holding a Hero Snack** → Haloynx (Max Bond → Dawnlynx); Villain **at night** → Hexlynx (level up → Demonlynx) | CAP-S36; Hero Snacks from any Capeworth Ink Shop |
| 42 | Crackleglide | Crackleglide: **Lv 20 in Sparkton** → Zapglider. Zapglider: **Lv 38 in a thunderstorm** → Shocksurge | Hint CAP-E19; CAP-E08 |
| 43 | Lunamoth | Lunamoth: **Lv 22 at night** → Crescentmoth. Crescentmoth: **level up under a full moon on Rooftop Run** → Moonsentry | Moon Almanac, CAP-S31 |
| 44 | Molegrand | Molegrand: **Lv 24 holding a Hero Day Fund coin** → Tycoonmole. Tycoonmole: **Lv 38 at Steele Tower** → Powermole. Powermole: **use an Arc Core with Villain alignment** → Megacorp | Coin, CAP-S29; Arc Core, CAP-S04 (Ohmar); hints CAP-E19 |
| 45 | Cardcraw | Chargecraw: **level up on the Boardwalk of Bad Ideas** → Kineticraw | Hint from the Great Fanfare, CAP-E19 |
| 46 | Bulldozhorn | Single stage | Special encounter, CAP-S14 |
| 47 | Mossgator | Mossgator: **Lv 24 in rain** → Bogroot. Bogroot: **level up holding a Toxic Bloom with max Bond** → Mireguard | CAP-S27; CAP-E08 |
| 48 | Pupsoldier (split) | Ironpaw Lv 38: Hero → Thawolf (Max Bond → Redeemfang); Villain **in a blizzard** → Frostasset (level up → Coldwolf) | CAP-S37; blizzard from CAP-E08 |
| 49 | Hexkit (split) | Chaosvix Lv 40: Hero → Wardvixen (Max Bond → Realmvix); Villain **holding a Wild Card** → Unravix (level up → Ruinvixen) | CAP-S38 (Wild Card); more from the Great Fanfare |
| 50 | Dialchin (multi-form) | Glowing Isotope → Isotchin. Spell Scroll → Spellchin. Arc Core → Techchin. Level up on the Sentinel → Cosmichin. Moon Charm at night → Wolfchin. Level up at max Bond → Mightchin. Level up at Phoenix Point in a thunderstorm → Stormchin. Level up with Villain alignment → Rogachin | CAP-S40 (guide, Busy Signal). Isotope CAP-S30; Scroll CAP-S23; Arc Core CAP-S04; Moon Charm CAP-S31; storms CAP-E08 |

---

### 19.14 Item table (expansion)

| Item | Effect | Where to get it |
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
| **Clean Silver Coin** | Keepsake, no effect | CAP-S16 (hero choice) |
| **Penance Chain** | Held: Chaindingo after 1,000 riding steps → Penancer (not used up) | Grandma Revva, CAP-S26 |
| **Hoverbike** | Rideable on streets, bridge, harbor road, Boardwalk; counts riding steps | Grandma Revva, CAP-S26 |
| **Toxic Bloom** | Held: Thornlizard → Florakine; Bogroot at max Bond → Mireguard | Professor Sprig, CAP-S27. More: weekly, 2,000 or free after watering |
| **Coolant Core** | Use on Cryoseal → Glaciarch | Mr. Scoops, CAP-S25. More: Scoops, 2,500 |
| **Hero Day Fund coin** | Held: Molegrand at Lv 24 → Tycoonmole | Baker Benedetta, CAP-S29. More: one per in-game month on Hero Day, or 1,000 |
| **Arc Core** (existing) | New uses: Powermole with Villain alignment → Megacorp; Dialchin → Techchin | Intern Ohmar, CAP-S04 (sells more, 3,000) |
| **Wild Card** (existing) | New use: held, Chaosvix at Lv 40 with Villain alignment → Unravix | The Great Fanfare, CAP-S03 and CAP-S38. More: Fanfare, 3,000 (after CAP-S38) |
| **Hero Snack** (existing) | New use: held, Empalynx at Lv 40 with Hero alignment → Haloynx (it eats the snack) | Any Capeworth Ink Shop, 200; Rae Duskwood gives 5, CAP-S36 |
| **Glowing Isotope** | Use on Dialchin → Isotchin | Dr. Hana Halflife, CAP-S30. More: Hana, 2,000 |
| **Moon Charm** | Use on Dialchin at night → Wolfchin | Stargazer Sol, CAP-S31. More: Sol, 2,000 |
| **Busy Signal** | Held by Dialchin: none of its level-up forms trigger | Old Ruben Dialo, 500 (after CAP-S40) |
| **Forecast Remote** | Once a day: rain, storm, snow or blizzard for one hour in an outdoor Capeworth area | Dr. Nimbus, CAP-E08 |
| **Moon Almanac** | Shows the next full moon in every Realm | Stargazer Sol, CAP-S31 |
| **Stride Card** | Counts steps with the lead Echo | Coach Zuri, CAP-E07 |
| **Calm Meter** | Counts wins under 10% HP | Dr. Ida Placid, CAP-E09 |
| **Streak Board** | Counts wins in a row (at the training yard and in the Lorebook) | Sgt. Hildy Steady, CAP-E10 |
| **Bullseye Board** | Counts critical hits | Fletcher Finch, CAP-E11 |
| **Keen Feather** | Held: higher critical-hit rate | Fletcher Finch at 30 crits, CAP-E11 |
| **Heckle Log** | Counts lost battles | Stan Quipley, CAP-E12 |
| **Dread Tally** | Counts Dread-type foes defeated | Mags McCoy, CAP-E15 |
| **Move Mirror** | Shows the types of an Echo's four moves | Copycat Cora, CAP-E17 |
| **Earplugs** | Held: immune to sound-based moves | Dee-Dee Decibel's song game, CAP-E16 |
| **Approval Stamp** | Opens the Reject Pile's sealed doors | Dropped by Prim, CAP-S43 |
| **Calm Tea**, **Ice Pop**, **Shield Bun** | Healing items (Calm Tea also cures Confusion) | CAP-E09, CAP-S25, CAP-S29; Healing Inns sell all three, 300 |
| **Stardust** | Sells for 500 | CAP-S39 |
| **Alloy Trophy**, **Clem's Scarf** | Key items (trophy; quest item) | CAP-S20 (villain choice), CAP-S37 |
| **Move tutors** | **Fourth Wall** (Toon), **Shrink Down** (Metal), **Ember Rise** (Blaze), **Chain Lash** (Shadow), **Sonic Cry** (Gale) | Stan Quipley CAP-E12 (1,500 coins); Professor Teeny CAP-E13; Chief Hydrant CAP-E14; Mags McCoy CAP-E15; Dee-Dee Decibel CAP-E16 (the last four are free) |

**Robbie Rook's Confiscated Shelf** (Gutter Alley, opens after CAP-S16 or CAP-S18): Officer Bree hands Robbie the villain items that hero players turned down, so every branch can be raised on one save file. Stock: Scorched Coin (2,000), Dread Lamp (2,500). **ROBBIE:** "Evidence! Legally for sale! Bree checked! Twice!"

---

### 19.15 New things other files should know

| Thing | Kind | Notes |
|---|---|---|
| **Wearable gear** (Wardrobe page) | New system | Six slots (Head, Top, Bottom, Shoes, Accessory, Back); full suits fill Top + Bottom. Capeworth has 15 pieces (19.9). Other Realm files can add their own, and the bible should get a short rule. Gear effects are Capeworth-only unless marked Everywhere |
| **Forecast Remote** | Key item / engine | Calls real weather for one hour, once a day, in outdoor Capeworth areas. The Weather Dome's rooms count as real weather. The Noticeboard (PRO-E04) should note it |
| **Riding steps** | Engine | Steps on the Hoverbike are counted separately (Cinderdingo line) |
| **Freezer Docks** | Place rule | Counts as "snow" for Ascensions at all times |
| **Gutter Alley rain** | Weather rule | It rains in Gutter Alley on most nights (the existing "rainy back streets"), so Radarmole and Molesense rain needs are easy there |
| **Dialchin** | Engine | Multi-form: the first of its eight triggers decides the form, permanently. If two level-up triggers happen at once: place (Sentinel, Phoenix Point) first, then max Bond, then Villain alignment. The **Busy Signal** held item blocks all its level-up triggers |
| **"Level up" branch steps** | Roster gap | `ROSTER.md` lists Magnetutor, Shroudmink, Skystride, Endbringer, Demonlynx, Coldwolf and Ruinvixen as "Level up" with no level. Story suggestion: the next level-up at Lv 50 or higher. The engine needs a number |
| **Split evolutions** | Rule | They read `ALIGN` at the moment of Ascension. The split quests set the scene and give items, but do not lock a path |
| **New tallies** | Engine | Streak Board, Bullseye Board, Heckle Log, Calm Meter, Dread Tally, Stride Card, Odometer. Feats from any Realm count. The Fuss Counter (CAP-E06) now counts for Dreadcrow too |
| **Move tutors** | Backup | Fourth Wall, Shrink Down, Ember Rise, Chain Lash and Sonic Cry are only taught in Capeworth. The Bindery (PRO-E01, `01`) could add them as backups |
| **Move name check** | Originality | The expansion data names a move **Ember Rise**, which is also a famous hero catchphrase. Suggest renaming it (for example "Ember Rise") in `capeworth.py`, the roster and this file together |
| **Proofreader Prim** | Redactor | A new Redactor sent by the Editor after Null. Redeemed in CAP-S45 (Daily Caption proofreader). Could appear in the Cutting Room (`01`) or be mentioned by the Editor. Flags `CAP_PROOF_1` to `CAP_PROOF_4`, `CAP_PROOF_DONE`, `CAP_PRIM_STET`, `CAP_PRIM_PRINTED` |
| **Agent Dimmer** | Redactor | Prim's helper; quietly quits in CAP-S44 and gives night tours at the Glint. Flag `CAP_DIMMER_MET` |
| **Gary's Pizza** | Recurring | Grunt Gary's pizza truck on the harbor road, from CAP-S41 on |
| **New flags** | Flags | `CAP_S13_DONE` to `CAP_S40_DONE`, `CAP_E07_DONE` to `CAP_E18_DONE`, `CAP_RIDDLES_5`, `CAP_WREN_LOYAL` / `CAP_WREN_SOLO`, `CAP_LEDGER_HERO` / `CAP_LEDGER_VILLAIN` |
| **09 guide** | Doc | `09_ITEMS_AND_EVOLUTION_GUIDE.md` and the bible's Section 9 should get rows for the 50 new families from 19.13 and 19.14 |

### New evolution stages (every family evolves at least twice)

Every Capeworth family now has at least three stages on every path. Old stages, names and methods are unchanged; the new stages come after them. Dialchin's eight forms each gain one final stage.

| Family | New stage(s) | How it evolves | Where / how the player learns it |
|---|---|---|---|
| Kidbolt | **Stormgallant** | Wordgoat → Stormgallant: Lv 46 during a thunderstorm | Wendell Wordwell (Lost Words booth): "A Thunder Word needs thunder to finish its sentence. Which is to say, wait for a storm." Dr. Nimbus Fairweather's Forecast Remote can call one |
| Telepakari | **Psiakari**, **Omnikari** | Lv 38 → Psiakari; level up inside the Thinking Tower → Omnikari | Rae Duskwood (Academy library): "The Professor's chair hums louder in the Tower. Short answer: take it there." |
| Puffbrella | **Bossbrella**, **Tycoonpuff** | Lv 44 with Villain `ALIGN` → Bossbrella; level up holding a **Gilded Umbrella** → Tycoonpuff | Madame Tally (the Ledger's back office) explains the boss step ("Bosses are chosen. Noted."). Madame Hemline sells the Gilded Umbrella at Hemline's Costume Works (3,000 coins; a held item, kept afterward) |
| Puzzlerot | **Riddlecrest**, **Mazewing**, **Paradoxaw** | Lv 38 → Riddlecrest; win 20 battles with it leading → Mazewing; Lv 55 → Paradoxaw | Gus Panelli (Back Issues) after the last riddle board: "Twenty wins with the bird out front, and it starts drawing mazes on my receipts." The count shows on its Lorebook page |
| Blinkaye | **Vanishaye** | Walk 5,000 steps with it leading → Vanishaye | Coach Zuri Zane (Rooftop Run track) adds it to the Stride Card: "It blinks less when it walks with you. Go-go-go!" |
| Flareamander | **Blazemander**, **Novamander** | Lv 42 → Blazemander; level up with Ferretch's and Rubbledillo's lines in the party → Novamander | Dr. Sigrid Kettleby (Firehouse No. 9 picnic yard): "Rocco burns brightest when the whole family is on the team." |
| Vinewraith | **Mantlewraith**, **Eternwraith** | Lv 40 at night → Mantlewraith; level up after finishing The Proof Copy arc (CAP-S45, `CAP_PROOF_DONE`) → Eternwraith | Mama Lucine (her porch, Bramblemire Bayou): "Now, child... the mantle wears best at night. And the old guardians only stand up once a true story's been saved." |
| Bulldozhorn | **Rampahorn**, **Colossahorn** | Lv 38 → Rampahorn; win 13 battles in a row with it leading → Colossahorn | Sergeant Hildy Steady's Streak Board (training yard behind the Valor Dome): "Thirteen straight, and nothing stops it. Hup, hup, hero!" |
| Dialchin: Isotchin | **Fissionchin** | Lv 40 | Dr. Hana Halflife (Isotope Lab): "Half the glow now, the other half at forty!" |
| Dialchin: Spellchin | **Runechin** | Level up knowing 3 Spirit-type moves | Madame Orla Vey (Curio Corner): "The cards foresee... three spirit spells, then a grand wizard." |
| Dialchin: Techchin | **Mechachin** | Lv 38 at Volta Labs | Old Ruben Dialo (Dialo's Phone Repair): "Take the tin one to the labs for an upgrade. Ring-a-ding." |
| Dialchin: Cosmichin | **Galaxchin** | Lv 45 at night | Stargazer Sol Okoro (Observatory water tower): "Its stars only finish at night, like mine." |
| Dialchin: Wolfchin | **Direchin** | Defeat 100 Dread-type foes | Mags McCoy's Dread Tally (Reject Pile camp) counts it: "Well, butter my boots, that little wolf hunts!" |
| Dialchin: Mightchin | **Titanchin** | Lv 44 | Old Ruben Dialo: "The strong one just needs time and lunch." |
| Dialchin: Stormchin | **Tempestchin** | Ride 1,000 Hoverbike steps with it leading | Grandma Revva Dunmore's Odometer (Revva's Hoverbike Rental): "Storms like speed. Vroom." |
| Dialchin: Rogachin | **Despochin** | Level up with Villain `ALIGN` after finishing CAP-S40 | Old Ruben Dialo, quietly, after CAP-S40: "Spin it backwards long enough and it stops listening to me." |

The Busy Signal (CAP-S40) still blocks every Dialchin level-up trigger, including the new final stages.


---

## Realm layout: arrival route, busy towns and Seals that take real work (owner rule, 2026-11-29)

*Same pattern as Sakuraden (`02_SAKURADEN.md` Section 14, built and playable there): the Rift Gate leaves the player OUTSIDE the first town, on a route with wild Echoes and Challenger Echoweavers; every town is full of buildings to enter, NPCs with Echoes to battle, errands and side quests; and every Seal needs required tasks plus a gauntlet of the Master's people before the Master. This section is the design for when Capeworth is built. Challenger teams use this Realm's wild Echoes for the current tier, about 2 levels above the wild ones. Gauntlet teams are about 3 to 4 levels below the Master's ace, and the Master's ace is about 4 levels above the gauntlet.*

### Arrival route: the Splash Page Overpass
The Margin now opens on the **Rift Rooftop** of an old parking garage at the edge of the city, not in the Plaza. The **Splash Page Overpass** runs from the garage roof, down a spiral ramp and over a highway of comic-panel billboards, to Splash Page Plaza. Speech-balloon "tall grass" grows in the cracks.
- **Wild Echoes:** Capup and Webbit (Rescue), Pebblox and Gigglet (Reform), Nightpip (night, Rescue).
- **Parking Attendant Dot** rests your Echoes in her booth on the garage roof.
- **Challengers:** ROOKIE HERO MAX ("Our eyes met! In Capeworth that's a team-up... or a showdown!"), SIDEKICK SUE, BILLBOARD PAINTER LOU (Reform-type team), NIGHT-SHIFT COP RITA (night only).

### Splash Page Plaza (buildings to enter)
The Valor Dome, the Healing Inn (Nurse Patch), the Ink Shop (Penny), Holy Rolls bakery (Baker Benedetta), Back Issues comic shop (Gus Panelli), the Hero Hotline booth, Steele Tower lobby, Mrs. Fitzgerald's apartment (Sir Whiskerton the cat), Mr. Chatterly's newsstand, the Capeworth Gazette office.
**NPCs with Echoes:** Officer Bree Brightly, Kid Fan Tommy, Gus Panelli, Jogger Jo, Mr. Moneybags (Villain-leaning team).
**Errands:** Find Sir Whiskerton three times (flagpole, Steele Tower ledge, Gazette roof); deliver Hero Day buns for Benedetta to three rooftops; return three overdue comics for Gus; a Hero Hotline call (stop a Gigglet stealing a purse, Rescue or Reform).

### The four Seals
- **Valor Seal (Captain Valor, the Valor Dome).** Required: CAP-M01; beat the 4 Overpass Challengers and 3 Plaza NPC battles; answer 3 Hero Hotline calls. Gauntlet: **CADET JUNE**, **CADET MARCUS**, **DOME TRAINER OFFICER BREE** (her real team). Then Valor.
- **Roost Seal (The Nightjar, the Roost).** Required: CAP-M02; **The Clue Board**: collect 4 clues around Gutter Alley for Inspector Grey (the puddle, the Gigglet's mask, Robbie Rook's receipt, the sad saxophone's sheet music); beat the 4 Rooftop Run Challengers. Gauntlet up the Clocktower stairs: **ROBBIE ROOK**, **STREET MUSICIAN SAX SANCHEZ**, **NEWSIE LIL' PETE**. Then the Nightjar.
- **Spark Seal (Dr. Volta, Volta Labs).** Required: CAP-M03; restart the 3 Sparkton generators (each guarded by a Lab Assistant battle); Swap-Shop Sally's trade errand; Max Thrust's Test Range target run. Gauntlet in the lab corridors: **LAB ASSISTANT IGOR-NOT-THAT-IGOR**, **INTERN PRIYA**, **TEST PILOT MAX THRUST**. Then Volta.
- **Mayhem Seal (Queen Mayhem, Mayhem Manor).** Required: CAP-M04; earn the Ferry Pass by helping 3 Halftone Harbor dockworkers; Curator Opal's Glint Museum night patrol. Gauntlet of Reform Academy students: **REFORMED JESTER JAX**, **REFORMED SAFECRACKER LOLA**, **HEAD PREFECT GEMMA**. Then Queen Mayhem.

*Built in the game 2026-11-30 (`game/js/capeworth.js` to `capeworth4.js`, with shared helpers in `game/js/realmkit.js`): the arrival route, the Grand Plaza and every district above, all four Seals with their required tasks and gauntlets, CAP-M01 to CAP-M08, the Clue Board, the Mischief Board, the Nightjar and Pip quests, Steele's five rescues (CAP-S11), Mayhem's riddles and the VOLUME ONE press (CAP-S12), both Crests and both Sovereign Trials. Changes for the game: levels run a little lower than Section 2 so the realm follows Sakuraden (Nightjar's ace Vigilbat 42, Sage 42, Volta's ace Armorantle 45, Mayhem's ace Jestrix 48, Null 46 to 50); the game has no clock, so night-only things happen on maps that are always night (Rooftop Run, the Storm Drains); there are no double battles yet, so paired grunts are one battle each; CAP-M04's parade sends you to the dockworkers Lou, Benny and Sal for the Ferry Pass; Aegisor's and Malefax's Trials are Lv 50 (the City Meter and the Hero Gauge with an Offer every two turns), and their Pacts are Lv 52. Aegisor and Malefax have no creature art yet, so the game shows placeholders.*

## Depths, long side quests and Myths (added 2026-11-30)

The full write-up is in [11_DEPTHS_AND_MYTHS.md](11_DEPTHS_AND_MYTHS.md), Section 3 (this Realm) and Section 9 (the Myths). In short:

- **Places below (multi-floor):** The Reject Pile, The Forge, The Freezer Docks.
- **Long side quests:** CAP-D1 "The Proof Copy", CAP-D2 "The Forge That Never Cools", CAP-D3 "Cold Storage". They grow out of the side quests above and are built in the game in `game/js/depths_cap.js`.
- **Myths:** Cindrel (Paragon, "The Spark That Read Minds"); Calmlet (Paragon, "The Gentle Giant of Gutter Alley"); Aegisor (Sovereign, "The First Cape"); Malefax (Sovereign, "The Villain Who Kept the Score"). Each is five chapters told at story-stones across this Realm, opening as the Seals are earned.

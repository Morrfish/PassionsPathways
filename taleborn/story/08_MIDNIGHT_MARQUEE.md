# 08: The Midnight Marquee (post-game) and the True Ending

Realm code: **MAR**. Signature type: **Fright**. Opens when `CREDITS_DONE` is set and the player holds the **Night Ferry Ticket** (from Lexa, in `01`).

This file covers the whole post-game: the Night Ferry, the movie-set islands, the 4 Night Masters, the Projectionist, freeing Edmund, the reunion with Hush, the Midnight Taleshard, the Lastlight and Bogeyreign Pacts, the Finlet Paragon Egg, side and evolution quests, and the true ending with Quillion.

**Voice:** movie-trailer narration ("IN A WORLD..."), locals who know the horror-movie rules and say them out loud, scary-fun. Spooky-sleepover level only: no blood, no wounds, nobody dies. Chainsaws are rumbling motor-tusks, claws are costume claw-tips, "monsters" are actors in rubber masks or Echoes who want to be in a good story. Anything "erased" turns into a blank sketch and can be restored.

---

## 1. Realm overview

**IN A WORLD... above the storm clouds... where the stories too scary to finish were locked away... one Pathfinder buys a ticket.**

Long ago, Quillion sealed the stories people were too scared to finish inside a movie palace above the clouds. They were stopped in the middle, in the scariest scene, and never got their endings. Those stories have been stuck in "the scary part" ever since. The fear that grew up there, with nobody to finish it, became **Bogeyreign**. The light that refused to go out became **Lastlight**.

Forty years ago, the seal flickered open for one stormy night. Young Edmund Blank and young Wren were camping on the hill above Prologue Village. A red light glowed in the clouds, and a phone rang from somewhere up there. Edmund's Dialhoot, **Hush**, flew up toward the ringing, and the seal closed behind it. Bogeyreign has been whispering to Edmund ever since: *"Erase the six Realms, and the seal breaks, and your owl comes home."*

Now the seal is broken. The Marquee is a cluster of floating islands, each one a different scary-movie set, joined by rope bridges, cable cars and the Night Ferry.

### Map
| Place | What it is | How you get there | Key stuff |
|---|---|---|---|
| **The Lobby** | Hub island: a grand old movie-palace foyer floating on a cloud. Red carpet, gold railings, a flickering marquee sign | Night Ferry dock | Ticket Booth (Miss Matinee, the calendar), Concessions (Ink Shop), the Green Room (Healing Inn), Operator Dot's switchboard |
| **Camp Blackwater** | Summer-camp set: cabins, a dark lake, a dock, a campfire ring | Rope bridge from the Lobby | Night Master 1 (Scout Calloway). Lake landmark |
| **Dreamlane Suburbs** | A sleepy street where every house is dreaming. The sky is a ceiling of floating doors | Cable car from the Lobby | Music box quest. The bed in House 13 (Bogeyreign's Crest) |
| **Dollhouse Manor** | A giant dollhouse with one wall missing so you can see in | Rope bridge from Dreamlane | Night Master 2 (Madame Marionette). Manor landmark |
| **Carnival of Grins** | Creepy carnival with a funhouse, a ferris wheel and storm drains | Cable car from the Lobby | Balloon quest. Carnival landmark (at night) |
| **Static Video & the Old Well** | A 1980s video rental store next to a mossy stone well | Rope bridge from the Carnival | Night Master 3 (Professor Static). Cursed Tape. Old Well landmark |
| **The Old Farmhouse & Cornfield** | A lonely farmhouse with a creaky porch and a corn maze | Night Ferry stop | Candle quest. Rev Up tutor. Farmhouse and Cornfield landmarks |
| **The Puzzle Works** | A clockwork factory full of trap-puzzle rooms (all traps are harmless: confetti, foam, slime, trapdoors onto mattresses) | Cable car from the Farmhouse | 5 trap puzzles, the Rusty Key |
| **Ring Road Cul-de-sac** | A circle of quiet houses where every phone rings at midnight | Rope bridge from Dreamlane | Operator Dot's party line. Hush's phone |
| **Hilltop Haunted House** | A mansion on a hill of cloud that creaks when it breathes | Climb from the Cul-de-sac | "Don't Split Up" quest. Spirit-type hint |
| **Deadmart Mall** | A shopping mall with a dead food court, flickering signs and a zombie-bunny horde that only wants to shop | Night Ferry stop | Night Master 4 (Bonnie Graves). Mall landmark |
| **The Arctic Outpost Set** | A snowy research base on a frozen cloud. A soundstage with fake snow that is somehow real snow | Night Ferry stop | Mimic Seed quest. Outpost landmark. Always snowing |
| **Thunderhead Bay** | A beach town on the edge of a storm. The "sea" is clouds | Night Ferry stop | Paragon Egg quest. Frequent thunderstorms. Lexa cameo |
| **Projection Tower** | The tallest island: a lighthouse-shaped projection booth with a beam that points down at the six Realms | The Ticket Gate in the Lobby, needs 4 Ticket Stubs | The Projectionist. The roof: Lastlight, Bogeyreign, the Midnight Taleshard |

**Connection to the Margin:** the Night Ferry docks at the Grand Anthology. After `MAR_REEL` is set, a red **Rift Door** opens in the Lobby, so the player can fast-travel with Rift like any other Realm.

**Wild Echoes:** Lv 55 to 75. Every Marquee Echo line plus a few visitors (Sleuthane fans, stray Mothlets from Hollowmere).

### Survive the Night (quick reference; tutorial is MAR-M02)
- **Lights Out:** the islands are dark. The **Lantern** runs on **Lantern Oil** (a bar on the HUD). Oil drains slowly while you walk on dark islands.
- **Jump scare:** if the Lantern is out when a battle starts, your lead Echo gets **Fear** on turn 1.
- **They hunt you:** visible Fright Echoes chase you. Hide in lockers, closets, under beds and in porta-potties (Sage will make a joke). Or turn and fight.
- **Final Girl rule:** a Fright Echo can't be Inked until your lead has **survived 3 of its turns**. Then the Rune Ring works as normal. Reel Ink and Moonblood Ink work best.
- **Refill:** Lantern Oil from Concessions, from campfires, from lit lamps on each island, and full at every Healing Inn.

### New flags used in this file
| Flag | Meaning |
|---|---|
| `STUBS` | Number of Ticket Stubs (0 to 4) |
| `MAR_STUB_1` ... `MAR_STUB_4` | Campfire, Puppet, Rewind, Survivor Stubs |
| `MAR_REEL` | Beat the Projectionist; got the Final Reel |
| `EDMUND_FREE` | Edmund is free of Bogeyreign |
| `HUSH_HOME` | Edmund and Hush are reunited |
| `MAR_SHARD` | Midnight Taleshard recovered |
| `PACTS` | Number of Sovereign Pacts made (0 to 14) |
| `PACT_LASTLIGHT`, `PACT_BOGEYREIGN` | The two Marquee Pacts |
| `QUILLION_JOINED` | Quillion has joined |
| `TRUE_END_DONE` | The true ending has played |
| `MAR_CALLS` | Pageturner calls received with a Ringeye in the party (Ringeye Ascends into Shriekmask at 10) |
| `MAR_PUZZLES` | Trap puzzles solved in The Puzzle Works (0 to 5) |
| `TAPE_DAY`, `CARNI_DAY` | The in-game day a Cursed Tape was used on a Tapehaunt / the day an Echo Ascended into Carnivoad (the 7-day and 27-day timers) |

### Team scaling
Night Masters scale with Ticket Stubs: use the levels shown, then **add +2 to every Echo for each Ticket Stub already held** (so the 4th Night Master you fight is +6). Route trainers use Lv 58 to 66.

---

## 2. Main missions, part 1: arrival

### MAR-M01: "Now Boarding"
**Type:** Main
**Where:** Grand Anthology dock, then the Night Ferry, then the Lobby   **Trigger:** After the credits, walk to the Anthology dock at night   **Needs:** `CREDITS_DONE`, Night Ferry Ticket
**Reward:** Lantern, 5 Lantern Oil, 10 Reel Ink, Marquee map. Sets `MAR_ARRIVED`

> *(Midnight. Fog rolls across the Anthology dock. A foghorn blows, low and long.)*
> *(An old airship slides out of the storm clouds. Its balloon is patched velvet. Its lamps glow red.)*
> **TRAILER VOICE:** IN A WORLD... where six Realms thought they were alone...
> **TRAILER VOICE:** ...one Pathfinder... holds a ticket... to the SEVENTH.
> *(A gangplank drops with a THUNK. A tall, pale man in a fog-grey coat steps down.)*
> **CAPTAIN GLOAM:** Ticket, please. Mind the gap between the clouds.
> **CAPTAIN GLOAM:** Ah. One admit. Signed by the Champion herself. You're the one, then.
> **CAPTAIN GLOAM:** Bartholomew Gloam, captain of the Night Ferry. Don't worry about the pale.
> **CAPTAIN GLOAM:** I'm not a ghost. I just haven't seen the sun in thirty years. Mind the gap.
> **{PLAYER} chooses:**
> - "Who was that voice?" → **CAPTAIN GLOAM:** "That's Vincent. He narrates. You'll get used to him. I didn't."
> - "Is it safe up there?" → **CAPTAIN GLOAM:** "Safe as a sleepover. Lots of screaming. Nobody gets hurt."
> **???:** Wait! WAIT! Hold the boat! Plot twist!
> *(Sage sprints down the dock, hoodie flapping, and leaps the gap. They land on the deck. Barely.)*
> **SAGE:** Did you really think you were going up there without me? After everything?
> **SAGE:** Lexa gave YOU the ticket. Fine. I gave ME a ticket. It's called jumping.
> **CAPTAIN GLOAM:** Stowaway. Second one this year. Mind the gap next time.
> **SAGE:** He's gonna say that every time, isn't he.
> *(The Ferry lifts. The Anthology shrinks below. Lightning flashes, and for a moment the clouds look like a face.)*
> **SAGE:** Hey, {PLAYER}. You think he's up there? Edmund?
> **SAGE:** He went up the red beam. Your grandpa looked like he wanted to jump in after him.
> **{PLAYER} chooses:**
> - "We'll find him." → **SAGE:** "Yeah. And then we'll find the owl. That's the whole movie, right?"
> - "I'm a little scared." → **SAGE:** "Good. That means you're the main character. Side characters are never scared until it's too late."
> *(The Ferry breaks through the clouds. A red moon hangs huge and low. Below it: islands, floating, glittering, every one a different movie set.)*
> **TRAILER VOICE:** THE MIDNIGHT MARQUEE. Now showing.
> *(The Lorebook glows. Its blank seventh tab fills in with red ink: THE MIDNIGHT MARQUEE.)*
> **SAGE:** ...Okay. That's actually amazing. Don't tell anyone I said that.

> *(The Ferry docks at the Lobby. A grand movie-palace foyer sits on a cloud, all red carpet and gold rails. A ticket booth glows.)*
> **MISS MATINEE:** Showtime! Oh, look at you two, real live audience members!
> **MISS MATINEE:** Tilly Matinee, Ticket Booth. I punch the tickets, I keep the calendar, I know every showtime.
> **MISS MATINEE:** Nobody's bought a ticket in forty years. Then the seal popped. Showtime!
> **MISS MATINEE:** You'll need a Lantern. It's dark up here. Dark is where the scary parts live.
> *(Miss Matinee slides an old brass Lantern under the glass.)*
> **{PLAYER} got the LANTERN and 5 LANTERN OIL!**
> **MISS MATINEE:** And 10 Reel Ink, on the house. Our Echoes like to be written in film-ink. Showtime!
> **SAGE:** What happened up here? The signs are all... blank.
> *(The big marquee sign over the Lobby reads: NOW SHOWING: ________. COMING SOON: THE END.)*
> **MISS MATINEE:** The Projectionist. He showed up in the Tower when the seal broke.
> **MISS MATINEE:** Every night his beam sweeps the islands and cuts a scene. Snip. Blank.
> **MISS MATINEE:** The Camp's campfire, gone. Half the Carnival, gone. It's like he's editing us.
> **SAGE:** Editing. Plot twist: I bet I know who that is.
> **MISS MATINEE:** The Tower gate only opens for a full ticket. Four Ticket Stubs from four Night Masters.
> **MISS MATINEE:** Scout Calloway's at Camp Blackwater. Start there. She'll teach you how to survive.
> **SAGE:** I'll take the other side of the islands. I'll find out who the Night Masters are.
> **SAGE:** Race you to four stubs. Loser buys the popcorn. Don't die. I mean, you can't. But don't.
> *(Sage jogs off toward the cable cars.)*
> **TRAILER VOICE:** They split up. Which... is never a good idea.
> **SAGE (from far away):** I HEARD THAT, VINCENT.

**Result:** Lantern, Marquee map. Sets `MAR_ARRIVED`. The Lobby, Camp Blackwater, Dreamlane Suburbs and the Carnival open.

---

### MAR-M02: "Lights Out" (catching twist tutorial)
**Type:** Main
**Where:** Camp Blackwater   **Trigger:** Cross the rope bridge to the camp   **Needs:** `MAR_ARRIVED`
**Reward:** 5 Lantern Oil, 5 Reel Ink, Camp Whistle (blow it to scare off a chasing Echo once per island). Sets `SURVIVE_TUTORIAL`

> *(The camp is quiet. Cabins with dark windows. A lake as black as ink. A sign: CAMP BLACKWATER, EST. ????)*
> *(Something big moves between the trees. A shape in a goalie mask. It's coming closer.)*
> *(A flashlight beam hits {PLAYER} in the face.)*
> **SCOUT CALLOWAY:** DON'T. MOVE. Lantern up. Higher. Good.
> **SCOUT CALLOWAY:** The masked ones only chase what's in the dark. Rule one: stay in the light.
> *(The shape stops at the edge of the Lantern light, tilts its head, and lumbers away.)*
> **SCOUT CALLOWAY:** Scout Calloway. Head counselor. Also the only counselor. Long story.
> **SCOUT CALLOWAY:** Every counselor's in the same movie: everybody runs, one stays. I stayed.
> **SCOUT CALLOWAY:** So. You want to catch Echoes up here? You have to learn to survive the night.
> **SCOUT CALLOWAY:** Rule one: stay in the light. Your Lantern burns oil. Keep it topped up.
> **SCOUT CALLOWAY:** If your light's out when a fight starts, it's a jump scare. Your lead gets Fear.
> **SCOUT CALLOWAY:** Rule two: they hunt you. If one chases you, hide. Lockers, closets, under beds.
> **SCOUT CALLOWAY:** Or turn around and fight. Running is a choice. So is not running.
> **SCOUT CALLOWAY:** Rule three, the big one. The Final Girl rule.
> **SCOUT CALLOWAY:** A Fright Echo won't let you write it down until it knows you can last.
> **SCOUT CALLOWAY:** Your lead has to survive three of its turns. Three. Then Ink works.
> **SCOUT CALLOWAY:** The one who's still standing at the end of the movie? That's who gets the story.
> **SCOUT CALLOWAY:** Lake's that way. A Campcub's been splashing around all night. Go try it.
> *(The Lantern flickers. A small bear cub in a cracked goalie mask pops out of the lake.)*
> **BATTLE (tutorial):** Wild Campcub Lv 55
> *(Turn 1. The HUD shows a Final Girl counter: 0/3.)*
> **SCOUT CALLOWAY:** Don't Ink it yet! Survive its turns! Defend, heal, whatever it takes!
> *(After 3 enemy turns, the counter glows: 3/3. FINAL GIRL!)*
> **SCOUT CALLOWAY:** THERE! You lasted! Now write it down!
> *(If the player Inks it: the Rune Ring appears. Reel Ink gives a bigger zone.)*
> **SCOUT CALLOWAY (if caught):** Ha! Look at it. It wanted to be in somebody's story so bad.
> **SCOUT CALLOWAY (if it fled):** It'll be back. They always come back. That's kind of the whole point of them.
> **SCOUT CALLOWAY:** Here. Oil, Ink, and my old Camp Whistle. One blast scares off a chaser.
> **SCOUT CALLOWAY:** Now. You want a Ticket Stub? Help me with my campfire first. Come find me at the fire ring.

**Result:** Sets `SURVIVE_TUTORIAL`. Final Girl rule is now active for all Fright Echoes. Unlocks MAR-C1.

**System notes for the build:**
- The Final Girl counter (0/3) appears in the battle HUD only against wild Fright Echoes.
- Jump scare: Lantern oil at 0 when a battle starts = lead Echo gets Fear for turn 1 (a big screen flash and a "BOO!" sound). Fright-type leads are immune ("It's seen worse.").
- Hiding spots have a sparkle. Hiding while chased makes the chaser walk past (a heartbeat sound) and lose track of you.

---

## 3. The Night Masters

Each Night Master's island had a scene **cut** by the Projectionist's beam (it's a blank, white sketch). Helping them finish their island's story restores it, and then they battle.

### MAR-C1: "The Last Campfire" (Scout Calloway)
**Type:** Chapter Master (Night Master)
**Where:** Camp Blackwater   **Trigger:** Talk to Scout at the fire ring after MAR-M02   **Needs:** `SURVIVE_TUTORIAL`
**Reward:** Campfire Stub, 8,000 coins, TM-style move disc **Lantern Flare** (Radiant). Sets `MAR_STUB_1`, `STUBS +1`

> *(The fire ring is a blank white sketch. The logs, the stones, the flames: all just pencil lines.)*
> **SCOUT CALLOWAY:** That's my campfire. Was. The beam came through and snip. Cut.
> **SCOUT CALLOWAY:** Camp stories end at the campfire. No campfire, no ending. We're stuck in the middle.
> **SCOUT CALLOWAY:** And the big guy in the mask? He's been waiting for the ending longer than anybody.
> **SCOUT CALLOWAY:** His movie got sealed right at "he rises out of the lake." Forty years of rising.
> **SCOUT CALLOWAY:** He's not mean. He's just never gotten to the part where he gets to sit down.
> **SCOUT CALLOWAY:** Help me find three things to rebuild the fire. Then we finish this. Together.
> *(Quest: find Dry Logs in Cabin 3, Fire Stones on the dock, a Matchbook in the Mess Hall. Each spot is dark and has a chaser.)*
> *(Cabin 3. A Grizzlemask's shape fills the doorway. HIDE prompt: the player ducks into a footlocker.)*
> **TRAILER VOICE:** She hid in the footlocker. The footlocker... smelled like old socks.
> *(Dock. A Lakelurk rises out of the water, holding a broken oar. It just... holds it out.)*
> **SCOUT CALLOWAY (on the Pageturner):** Is it giving you the oar? Take the oar. That's an oar for the fire.
> *(Mess Hall. A Matchbook on a shelf. A Campcub is sitting next to it, holding a marshmallow stick.)*
> *(Back at the fire ring. The player sets down the logs and stones. Scout strikes a match. The sketch fills in with color and warm orange light.)*
> **SCOUT CALLOWAY:** There. A campfire. Now, the ending. Every camp movie ends one way.
> **SCOUT CALLOWAY:** Sunrise. Everybody who's left sits by the fire. And somebody says...
> *(The huge masked bear lumbers out of the trees. It stops at the edge of the firelight. It doesn't move.)*
> **{PLAYER} chooses:**
> - "Want to sit with us?" → *(The bear sits. The log creaks. It holds out a marshmallow stick.)*
> - Offer it a marshmallow. → *(The bear takes it very, very gently. It sits.)*
> **SCOUT CALLOWAY:** ...Forty years. Forty years I've been running from that guy.
> **SCOUT CALLOWAY:** Turns out he just wanted a marshmallow.
> *(The sky turns pink. Camp Blackwater fills in with color: canoes, flags, a lake that sparkles.)*
> **TRAILER VOICE:** THE END. ...of Part One.
> **SCOUT CALLOWAY:** Okay. Now I owe you a battle. Night Masters don't give stubs away. You earn the ending.
> **SCOUT CALLOWAY:** I'm the counselor who stayed. Let's see if you're the camper who lasts.
> **BATTLE:** Night Master Scout Calloway (Lakelurk Lv 62, Wellwisp Lv 62, Grizzlemask Lv 63, Unstoppabear Lv 64, Sequelbear Lv 66) *(+2 per Stub held)*
> **SCOUT CALLOWAY (mid-battle, last Echo):** Sequelbear always comes back. That's not a threat. It's a promise.
> **SCOUT CALLOWAY (if you win):** Sunrise. You're still standing. Camp rules: that makes you the Final Camper.
> **SCOUT CALLOWAY:** Here. The Campfire Stub. And Lantern Flare. Light beats dark. Every time.
> **SCOUT CALLOWAY (if you lose):** Nobody gets the ending on the first try. Rest at the cabins and come back.

**Result:** gets the **Campfire Stub**. Sets `MAR_STUB_1`. Camp Blackwater restored. The masked bear (a wild Sequelbear) now sits at the campfire and can be talked to ("..." *it offers you a marshmallow*; restores a little Bond to your lead once a day).

---

### MAR-C2: "Play With Me" (Madame Marionette)
**Type:** Chapter Master (Night Master)
**Where:** Dollhouse Manor   **Trigger:** Enter the Manor's open wall   **Needs:** `SURVIVE_TUTORIAL`
**Reward:** Puppet Stub, 8,000 coins, **Rag Ribbon** (held item: Spirit moves +20%). Sets `MAR_STUB_2`, `STUBS +1`

> *(The Manor is a dollhouse the size of a real house, with one whole wall missing. Every room is full of glass cases. Every case holds a doll. Every doll is facing the player.)*
> *(A doll's head turns. Click.)*
> **TRAILER VOICE:** She told herself it was just the wind. There... was no wind.
> **MADAME MARIONETTE:** Do not touch the glass, darling. Fingerprints. Ghastly.
> *(A tall woman in a black lace dress glides down the stairs. A tiny monocle. A feather fan.)*
> **MADAME MARIONETTE:** Madame Marionette. Collector. Curator. Connoisseur of the porcelain arts.
> **MADAME MARIONETTE:** Three hundred and twelve dolls. Mint condition. Not one has ever been... played with.
> **MADAME MARIONETTE:** And now they are moving at night. Climbing out. Rearranging my parlor.
> **MADAME MARIONETTE:** Last night, someone made me a cup of tea. Darling, I live alone.
> **MADAME MARIONETTE:** And the Projectionist cut my nursery. Snip. One white room. I cannot bear it.
> **MADAME MARIONETTE:** Find out why my dolls are restless, and I shall consider battling you.
> *(Quest: follow the trail of tiny footprints at midnight. Hide in the wardrobe when a Porcelurk walks past.)*
> *(The trail ends in the blank nursery. A little rag doll, a Dollypop, sits on the white sketch floor, holding a sketch of a teacup.)*
> *(The Dollypop holds the teacup up to {PLAYER}. Its tiny smile wobbles.)*
> **{PLAYER} chooses:**
> - Pretend to sip the tea. → *(The Dollypop claps its tiny cloth hands. The sketch teacup fills in with color.)*
> - "Madame! Come look!" → *(Madame Marionette appears in the doorway, fan frozen mid-flutter.)*
> *(Either way, Madame Marionette steps in. Behind her, dozens of dolls peek around the doorframe.)*
> **MADAME MARIONETTE:** They... wanted a tea party?
> **{PLAYER} chooses:**
> - "They wanted you to play with them." → **MADAME MARIONETTE:** "Play. With them. Out of the boxes."
> - "Dolls are for playing, not looking at." → **MADAME MARIONETTE:** "That is... a very rude thing to say. And probably true."
> **MADAME MARIONETTE:** Darling, I was so afraid of them getting scuffed that I never once picked one up.
> **MADAME MARIONETTE:** Their story is "the toys that come alive." Of course they came alive. Nobody played.
> *(She kneels, stiffly, and takes the tiny teacup. She sips nothing. The doll beams.)*
> *(The nursery fills in: rocking horse, wallpaper with moons, a little table set for twelve.)*
> **MADAME MARIONETTE:** A warning, darling, one collector to another. Dolls remember.
> **MADAME MARIONETTE:** A Dollypop cracks into a Cracklette all on its own, as it grows. That's just age.
> **MADAME MARIONETTE:** But treat a Cracklette coldly, and it turns on you. Some Pathfinders do it on purpose.
> **MADAME MARIONETTE:** An unhappy Cracklette becomes a Porcelurk. Terribly powerful. Terribly sad.
> **MADAME MARIONETTE:** You can always mend its heart after, darling. Treats, walks, kind words.
> **MADAME MARIONETTE:** And at midnight, Porcelurks grow into marionettes. Raise one in this Manor, and it becomes a Dollmother.
> **MADAME MARIONETTE:** Now. You have earned a battle. My dolls have earned a performance. Curtain!
> **BATTLE:** Night Master Madame Marionette (Porcelurk Lv 62, Hauntstead Lv 62, Marionix Lv 63, Poltermanor Lv 64, Dollmother Lv 66) *(+2 per Stub held)*
> **MADAME MARIONETTE (when Dollmother is sent out):** Mother of all dolls, darling. She tucks in every one of them.
> **MADAME MARIONETTE (if you win):** Bravo. Bravissimo. Even the dolls are clapping. That's new.
> **MADAME MARIONETTE:** The Puppet Stub. And a Rag Ribbon, from the first doll I ever owned. Take care of it.
> **MADAME MARIONETTE (if you lose):** Rest, darling. Nobody ever won a scene with a scuffed costume.

**Result:** gets the **Puppet Stub**. Sets `MAR_STUB_2`. The Manor's dolls now hold a tea party in the nursery every midnight (a fun cutscene if you visit).

---

### MAR-C3: "Please Rewind" (Professor Static)
**Type:** Chapter Master (Night Master)
**Where:** Static Video & the Old Well   **Trigger:** Enter Static Video   **Needs:** `SURVIVE_TUTORIAL`
**Reward:** Rewind Stub, 8,000 coins, **Static Coil** (held item: Volt moves +20%). Sets `MAR_STUB_3`, `STUBS +1`

> *(A tiny video store. Shelves of boxy tapes with hand-drawn covers. A TV in the corner shows only static. A bell jingles over the door.)*
> **PROFESSOR STATIC:** Welcome to Static Video! Rule number one: no talking during the trailers.
> *(A skinny man in big glasses and a cardigan covered in tape-reel patches pops up from behind the counter.)*
> **PROFESSOR STATIC:** Rule number two: never read the Latin out loud. Rule number three: never say "I'll be right back."
> **PROFESSOR STATIC:** I'm Professor Static. Not a real professor. I have a degree in Knowing The Rules.
> **PROFESSOR STATIC:** I've seen every scary story up here forty times. Well. The first half of every one.
> **PROFESSOR STATIC:** None of them have endings! Quillion sealed them mid-reel! Do you know how annoying that is?!
> **PROFESSOR STATIC:** And now the Projectionist's beam is erasing my tapes. Look.
> *(He holds up a tape. The label is blank. Half the shelves are white sketches.)*
> **PROFESSOR STATIC:** The beam goes through the Old Well's signal. That's the static on every TV up here.
> **PROFESSOR STATIC:** Something down in the Well keeps "broadcasting." If we tune it, we block the beam.
> **PROFESSOR STATIC:** Rule number four: never go down the Well. So we're going to the Well. But we're not going DOWN.
> *(At the Old Well. A Wellwisp rises, long wet hair over its face. The Professor screams and hides behind {PLAYER}.)*
> **PROFESSOR STATIC:** That's the ghost! The ghost from the tape! Seven days, it comes out of the TV, and...
> **PROFESSOR STATIC:** ...and I actually don't know. The tape stops right there. Seven days and then WHAT?
> *(The Wellwisp holds out a tangle of videotape ribbon. It looks hopeful.)*
> **{PLAYER} chooses:**
> - Help untangle the tape. → *(A rewind minigame: spin the reel back in time to the beat. Static clears.)*
> - "Professor, you do it." → **PROFESSOR STATIC:** "Me? Touch it? ...Fine. FINE. Rule number five: be brave in the second act." *(same minigame)*
> *(The tape rewinds. The TV at the store flickers, and for the first time in forty years it shows a picture: a ghost climbing out of a TV... to hand someone a lost hair clip. The END.)*
> **PROFESSOR STATIC:** ...She was returning a hair clip. Seven days to return a HAIR CLIP.
> **PROFESSOR STATIC:** That's the worst ending I've ever seen. I love it. I LOVE it.
> *(The store fills in with color. The static on every TV in the Marquee turns to clear screens for a moment.)*
> **PROFESSOR STATIC:** Okay. Okay okay okay. Rule number six: the person who saves the store gets a battle.
> **PROFESSOR STATIC:** That's not a real rule. I just really want to battle you.
> **BATTLE:** Night Master Professor Static (Ringeye Lv 62, Tapehaunt Lv 62, Screencrawl Lv 63, Puzzlecage Lv 64, Broadcurse Lv 66) *(+2 per Stub held)*
> **PROFESSOR STATIC (when Broadcurse comes out):** A hundred channels, and they're all scary! Please stay tuned!
> **PROFESSOR STATIC (if you win):** Rule number seven: the hero wins the battle and gets the Stub. That one's real.
> **PROFESSOR STATIC:** Rewind Stub. And a Static Coil from the back of the old TV. Don't lick it.
> **PROFESSOR STATIC (if you lose):** The first half of a story is always the worst. Come back for the second half!

**Result:** gets the **Rewind Stub**. Sets `MAR_STUB_3`. Unlocks side quest MAR-S03 (the Cursed Tape).

---

### MAR-C4: "Clean-Up on Aisle Nine" (Bonnie Graves)
**Type:** Chapter Master (Night Master)
**Where:** Deadmart Mall   **Trigger:** Enter the mall food court   **Needs:** `SURVIVE_TUTORIAL`
**Reward:** Survivor Stub, 8,000 coins, **Survivor's Kit** (held item: once per battle, cures a status at the end of a turn). Sets `MAR_STUB_4`, `STUBS +1`

> *(A dim mall. Elevator music. A fountain full of pennies. Shuffling sounds from every direction.)*
> *(A shopping cart barricade blocks the food court. A woman in a hard hat and a vest full of pockets peeks over it.)*
> **BONNIE GRAVES:** Password!
> **{PLAYER} chooses:**
> - "Um... popcorn?" → **BONNIE GRAVES:** "Wrong, but you're clearly not a zombie. Zombies don't say 'um.' Get in!"
> - "There's a password?" → **BONNIE GRAVES:** "No. But I always wanted to ask. Get in!"
> **BONNIE GRAVES:** Bonnie Graves. Survivor. Mall security, ex. Mall survivor, current.
> **BONNIE GRAVES:** Rule of the mall: aim low, stay calm, and never, EVER go to the basement.
> **BONNIE GRAVES:** I've been holding this food court for forty years. Me and my one good flashlight.
> **BONNIE GRAVES:** Out there? The horde. Hundreds of 'em. Shuffling. Groaning. Moving in packs.
> *(A Shamblebun hops past the barricade. Slowly. Arms out. It stops at a store window full of hats.)*
> **BONNIE GRAVES:** See? Window shopping. Every single day. It's horrifying.
> **SAGE (on the Pageturner):** {PLAYER}! I'm on the second floor of some mall! There are BUNNIES!
> **SAGE (on the Pageturner):** Zombie bunnies! They keep trying to give me coupons! Plot twist?!
> **BONNIE GRAVES:** And now the beam's cut the whole checkout area. Snip. The horde can't buy anything.
> **BONNIE GRAVES:** They've been grumpy ever since. Grumpier. Shufflier.
> **{PLAYER} chooses:**
> - "What if they just want to shop?" → **BONNIE GRAVES:** "...Huh. I never asked. You don't ASK the horde."
> - "Let's fix the checkout." → **BONNIE GRAVES:** "Out there? With THEM? ...Okay. Okay. Stay behind me. I'll stay behind you."
> *(Quest: cross the mall to the checkout. Lantern low; Hordelings chase in packs. Hide in fitting rooms. Bonnie follows and comments.)*
> **BONNIE GRAVES:** Fitting room. Classic. Breathe quiet. They're... trying on scarves. Ugh. Cute.
> *(At the blank checkout, Sage is standing on a counter, surrounded by bunnies holding coupons.)*
> **SAGE:** Hi. I'm fine. Totally fine. They just keep... handing me these.
> **BONNIE GRAVES:** Okay, Pathfinder. Ink, Lantern, whatever it takes. Fill in that register.
> *(The player shines the Lantern on the blank register. Sage holds the second light. The checkout fills in with color, beeping and glowing.)*
> *(The bunnies form a perfectly polite line. One by one, they "buy" a hat and shuffle off, happy.)*
> **BONNIE GRAVES:** ...They're queuing. They're the most polite horde I've ever seen.
> **BONNIE GRAVES:** Forty years. I could've just opened a register.
> **SAGE:** Plot twist: the real zombie apocalypse was customer service.
> **BONNIE GRAVES:** I like this one. Okay, Pathfinder. Last Stub. Survivors don't hand 'em out. They make you survive.
> **BATTLE:** Night Master Bonnie Graves (Swarmbun Lv 62, Grinmire Lv 62, Mallhorde Lv 63, Carnivoad Lv 64, Apocalypsebun Lv 66) *(+2 per Stub held)*
> **BONNIE GRAVES (when Apocalypsebun comes out):** Every bunny in the mall, all at once! Hold the line!
> **BONNIE GRAVES (if you win):** You survived the horde. You survived ME. Here. The Survivor Stub.
> **BONNIE GRAVES:** And my Survivor's Kit. Bandages, a granola bar, and a whistle. Never leave home without it.
> **BONNIE GRAVES (if you lose):** Fall back to the food court! Regroup! Snack! Try again!

**Result:** gets the **Survivor Stub**. Sets `MAR_STUB_4`. The horde now runs the mall's shops (Deadmart has a working shop: Hats, Snacks and Lantern Oil).

**After any 4th Stub:** the Pageturner rings. **MISS MATINEE:** "Four stubs! A full ticket! Showtime! The Tower gate's glowing, sweetheart. Come on back to the Lobby!" Unlocks MAR-M05.

---

## 4. Main missions, part 2: the Projectionist

### MAR-M03: "Coming Soon: THE END"
**Type:** Main
**Where:** The Lobby   **Trigger:** Return to the Lobby with 1 Ticket Stub   **Needs:** `STUBS >= 1`
**Reward:** sets `MAR_TRAILER_SEEN`. Unlocks the Ring Road Cul-de-sac

> *(Midnight. The Lobby's big screen flickers on by itself. Every TV, every lamp, every window on every island goes dark at once.)*
> **TRAILER VOICE:** IN A WORLD... where every story has an ending... one man... has decided...
> **???:** That's enough, Vincent.
> *(The voice cuts off. Silence. Then a new voice, soft and polite, comes from the screen.)*
> *(On the screen: a figure in a projection booth, lit from behind by a blinding beam. A long coat. A mask made of a film reel, with one empty frame for a face.)*
> **THE PROJECTIONIST:** Good evening, audience. Please silence your Pageturners.
> **THE PROJECTIONIST:** Tonight's feature is ~~a happy ending~~ a short one. It is called THE END.
> **THE PROJECTIONIST:** Every night, I cut one more scene. Soon the six Realms below will be ~~home~~ blank.
> **THE PROJECTIONIST:** When the last scene is cut, the last seal falls. And what was lost comes home.
> **THE PROJECTIONIST:** I see a new face in the seats. A young Pathfinder. With Wren's ~~eyes~~ stubbornness.
> **THE PROJECTIONIST:** Go home, child. This is not ~~your story~~ a story for children.
> *(The screen cuts to static. Behind the static, faint, something hoots once.)*
> *(The lights come back on.)*
> **MISS MATINEE:** ...Did that screen just hoot at us?
> **{PLAYER} chooses:**
> - "That was Edmund." → **MISS MATINEE:** "Edmund? The boy with the owl? I punched his ticket forty years ago!"
> - "Did you hear the owl?" → **MISS MATINEE:** "I did. And I know that hoot. That's the owl from forty years ago."
> **MISS MATINEE:** A boy and his owl. The owl flew in. The boy never did. The seal shut on him.
> **MISS MATINEE:** I've been holding that owl's ticket stub in my drawer the whole time.
> *(She slides an old, faded ticket stub under the glass. In pencil, in a kid's handwriting: HUSH + EDMUND. ADMIT TWO.)*
> **{PLAYER} got HUSH'S TICKET!**
> **MISS MATINEE:** That hoot came in through the Ring Road phones. That cul-de-sac has rung every midnight for forty years.
> **MISS MATINEE:** I always thought it was a prank caller. Showtime... I think?

**Result:** Hush's Ticket (key item). Sets `MAR_TRAILER_SEEN`. The rope bridge to the Ring Road Cul-de-sac opens.

---

### MAR-M04: "Wrong Number"
**Type:** Main
**Where:** Ring Road Cul-de-sac   **Trigger:** Enter the Cul-de-sac   **Needs:** `MAR_TRAILER_SEEN`
**Reward:** Party Line access (MAR-E02), the Unknown Caller added to the Pageturner, 3 Lantern Oil. Sets `HUSH_CALLED`

> *(A circle of identical quiet houses. Porch lights. Sprinklers ticking. In the middle, a phone booth. Every house has a phone ringing.)*
> *(RING. RING. RING. All at once. Then silence.)*
> **TRAILER VOICE:** The phone was ringing... from INSIDE the cul-de-sac.
> **OPERATOR DOT:** Number please! ...Oh! A caller! A real live caller!
> *(An old woman with a headset and a giant beehive hairdo waves from behind a switchboard on a porch. Cords everywhere.)*
> **OPERATOR DOT:** Dot. Operator. I connect the calls on Ring Road. Number please!
> **OPERATOR DOT:** You want to know about the midnight calls. Everybody does. Nobody ever answers them.
> **OPERATOR DOT:** Rule of the cul-de-sac, hon: never answer the phone at midnight. It's always the scary voice.
> **{PLAYER} chooses:**
> - "I'm answering it." → **OPERATOR DOT:** "Oh, you're the brave one. The brave one usually gets the best scene."
> - "What if it's not scary?" → **OPERATOR DOT:** "...Nobody ever asked that. Huh. I'll patch you through."
> *(Midnight. The phone in the booth rings. {PLAYER} steps in and picks up.)*
> **THE PHONE:** ...
> **THE PHONE:** ...hoo.
> **THE PHONE:** Hoo. Hoo-hoo. Hoo.
> **{PLAYER} chooses:**
> - "Hush? Is that you?" → **THE PHONE:** "HOO! Hoo-hoo-hoo!" *(It sounds excited. Then scared.)*
> - Hoot back. → **THE PHONE:** "...hoo?" *(A pause.)* "HOO!"
> *(A deep, slow breathing comes on the line, over the hoots. The phone cord turns cold.)*
> **???:** ...What's your favorite spooky story, little Pathfinder?
> **???:** Mine is the one where nobody ever comes. Where the owl waits, and waits.
> **???:** The owl is MINE. The Editor is MINE. The dark is mine. Hang up.
> *(The line goes dead. Every porch light on Ring Road goes out.)*
> **BATTLE:** Wild Phantomcaller Lv 66 (it bursts out of the phone booth's shadow; jump scare if your Lantern is out)
> *(After the battle, the porch lights flicker back on.)*
> **OPERATOR DOT:** Hon. Hon! Are you okay? That second voice. I've heard that one before. Forty years ago.
> **OPERATOR DOT:** The owl's been calling from somewhere up the line. The line runs to one place.
> *(She points up. The phone wires run from every house, all the way up, to the Projection Tower.)*
> **OPERATOR DOT:** The Tower. That owl's been calling for help from the top of the Tower. Every night.
> **OPERATOR DOT:** And nobody ever picked up. Oh, that poor bird.
> **OPERATOR DOT:** I'll put that line on your Pageturner. If it rings, you answer, you hear me?
> **OPERATOR DOT:** And come see me anytime. I can ring your Pageturner for you. Owls love a phone call.
> **{PLAYER}'s Pageturner added: UNKNOWN CALLER.**

**Result:** Sets `HUSH_CALLED`. Unknown Caller contact (see Section 9). Operator Dot's Party Line opens (MAR-E02).

---

### MAR-M05: "The Ticket Gate"
**Type:** Main
**Where:** The Lobby, the Ticket Gate   **Trigger:** Return to the Lobby with 4 Ticket Stubs   **Needs:** `STUBS = 4`, `HUSH_CALLED`
**Reward:** the Tower opens. Sets `MAR_GATE_OPEN`

> *(Behind the Ticket Booth, a gold gate shaped like a giant ticket. Four slots. The player slots in the four Stubs. CHUNK. CHUNK. CHUNK. CHUNK.)*
> *(The gate glows. Before it opens, Sage steps in front of it.)*
> **SAGE:** Four stubs. Wow. I got two. Then I got lost in the corn maze for, like, a day.
> **SAGE:** So. Popcorn's on me. But before you go up there...
> **SAGE:** Remember the last time we went up against Edmund? It took both of us, and we barely won.
> **SAGE:** This time it's just you. And I'm not letting my best friend go up there without one last warm-up.
> **SAGE:** Not a rival battle. A "you've got this" battle. A training montage. Plot twist: I'm the montage.
> **{PLAYER} chooses:**
> - "Let's go." → **SAGE:** "That's my favorite main character!"
> - "You just want to battle." → **SAGE:** "...Okay, also that. Yes. Both things."
> **BATTLE:** Sage ({RIVAL_STARTER} Lv 74, Lakelurk Lv 70, Ringeye Lv 70, Hordelings Lv 70, Cracklette Lv 71, Gourdghast Lv 71)
> **SAGE (when sending out Cracklette):** Don't look at me like that. She's mad at me. I'm working on it.
> **SAGE (if you win):** Yeah. Yep. You've got this. Totally got this. I'm gonna go cry a tiny bit.
> **SAGE (if you lose):** Okay, see, THIS is why you warm up! Heal up and go get 'em.
> **SAGE:** Hey. When you find him... Edmund. Don't just beat him.
> **SAGE:** Everybody thinks the villain's the villain. But mostly they're just somebody who got lost.
> **SAGE:** Took me a whole Interlude to figure that out about ME.
> *(The gate swings open. A spiral staircase climbs into the clouds, lit by the Tower's beam.)*
> **SAGE:** I'll guard the gate. If anything with a mask comes down those stairs, it has to get past me.
> **TRAILER VOICE:** And so... our hero... climbed the stairs... ALONE.
> **SAGE:** Not alone, Vincent. Their Echoes are with them. Read the room.

**Result:** Sets `MAR_GATE_OPEN`. The Projection Tower opens (a 4-floor dungeon: the Reel Room, the Splicing Room, the Lens Room, the Booth).

---

### MAR-M06: "The Final Reel"
**Type:** Main (Realm boss)
**Where:** Projection Tower   **Trigger:** Climb to the Booth   **Needs:** `MAR_GATE_OPEN`
**Reward:** **the Final Reel**, 20,000 coins, Master Ink. Sets `MAR_REEL`, `EDMUND_FREE`

**Tower floors (dungeon notes):**
- **The Reel Room:** giant film reels you push to open paths. Trainers: Usher Ned, Usher Fern.
- **The Splicing Room:** the floor is strips of film. Cut ones are blank and you fall to the floor below (onto a soft pile of old tickets). Lantern-only puzzle.
- **The Lens Room:** a huge lens focuses the beam. Hide behind the lens frames as the beam sweeps; if it touches you, you're sent back to the start of the room (no damage, just a "CUT!" sound).
- **The Booth:** the Projectionist.

> **USHER NED:** Please remain seated. The feature is ~~about to begin~~ already ending. Sorry. He makes us say that.
> **BATTLE:** Usher Ned (Gearsqueak Lv 66, Porcelurk Lv 67)
> **USHER NED (if you win):** Please exit to your left. Actually, go up. He's up. Good luck. Really.
> **USHER FERN:** No flash photography! No talking! No... beating the boss! ...That's new. He added that one.
> **BATTLE:** Usher Fern (Dozeclaw Lv 66, Spookshack Lv 67, Revhog Lv 67)
> **USHER FERN (if you win):** I took this job for the free popcorn. There is no free popcorn.

> *(The Booth. Round, dark, enormous. A giant projector clatters in the middle, its beam shooting out of a window and down through the clouds to the six Realms. Film reels spin on the walls.)*
> *(The Projectionist stands beside it, splicing film with a giant red pen. His mask is a film reel with one empty frame.)*
> **THE PROJECTIONIST:** You came. Of course you came. Wren never listened either.
> **THE PROJECTIONIST:** Do you know what this is? Every scene in the six Realms. On film.
> **THE PROJECTIONIST:** I cut them, one by one. Sakuraden's festivals. Capeworth's rooftops. Your village's ~~bakery~~ ...
> *(He pauses. His pen hovers over a frame of film. In the frame: the Rise & Shine bakery. A boy and a younger Wren, laughing.)*
> **THE PROJECTIONIST:** ...the bakery. I cut the bakery. I must. The voice says I must.
> **{PLAYER} chooses:**
> - "You don't have to listen to it." → **THE PROJECTIONIST:** "You don't hear it. It's in the dark. It's always in the dark."
> - "Grandpa misses you." → **THE PROJECTIONIST:** "Wren ~~misses me~~ forgot me. He made bread. He made a family. He moved on."
> - "Hush is calling you." → **THE PROJECTIONIST:** "...Don't. Don't you dare. I have heard nothing for forty years."
> **THE PROJECTIONIST:** When the last frame is cut, the seal is gone. Every story up here goes free.
> **THE PROJECTIONIST:** And Hush comes home. That was the deal. That was ~~the deal~~ ...was it the deal?
> *(A shadow peels away from the wall behind him. Long arms. No face. It rests one hand on his shoulder. His mask flickers.)*
> **BOGEYREIGN:** Yes. That was the deal. Finish the reel, Edmund.
> **THE PROJECTIONIST:** Yes. Yes. Finish the reel. ~~Please help me~~ Please leave.
> **THE PROJECTIONIST:** Then I'll cut you too, young Pathfinder. Places, everyone. Quiet on the set.
> **BATTLE:** The Projectionist (Phantomcaller Lv 76, Dreamslash Lv 76, Bigtopor Lv 77, Sawtusk Lv 77, Slumberfiend Lv 78, Assimilatrix Lv 78)
> **Battle rules:** every 3 turns, the projector's beam "cuts" the field: all stat changes on both sides reset (a white flash and a "SNIP!").
> **THE PROJECTIONIST (when sending out Assimilatrix):** It copies whatever it faces. So do I. I copied the dark until I became it.
> **THE PROJECTIONIST (at half HP on his last Echo):** ~~I can't stop~~ I won't stop. ~~I can't~~ ...Wren?
> **THE PROJECTIONIST (if you lose):** Cut. Go home. Rest. And don't come back. ~~Please come back.~~
> **THE PROJECTIONIST (if you win):** ...
> *(The projector sputters. The beam flickers and goes out. The film snaps and flutters to the floor.)*
> *(The Projectionist drops to his knees. The film-reel mask cracks down the middle.)*
> **BOGEYREIGN:** Get up. Get UP, Editor. You are mine. The owl is mine. The dark is—
> **{PLAYER} chooses:**
> - Hold up the Lantern. → *(The light fills the Booth. Bogeyreign hisses and shrinks back into the corners.)*
> - Hold up Hush's Ticket. → *(The old ticket glows in the Lantern light. "HUSH + EDMUND. ADMIT TWO." Bogeyreign flinches away from it.)*
> *(The shadow lets go of his shoulder. The mask falls in two pieces and turns into a plain blank sketch on the floor.)*
> *(Underneath: an old man. Tired eyes. Grey stubble. He looks at his own hands like he's never seen them.)*
> **EDMUND:** Oh. Oh, no.
> **EDMUND:** I can... think. It's quiet. It hasn't been quiet in forty years.
> **EDMUND:** What did I do? The Realms. Your village. The children's Echoes. I...
> *(Notice: Edmund no longer speaks in crossed-out words. Everything he says from now on is plain.)*
> **{PLAYER} chooses:**
> - "It's okay. It's over." → **EDMUND:** "It is not okay. But... thank you for saying it."
> - "You can fix it." → **EDMUND:** "Fix it. Yes. Ink fixes a sketch. Maybe it fixes an old fool."
> **EDMUND:** It whispered to me every night. "Erase them, and the owl comes back."
> **EDMUND:** I wanted to believe it so badly that I stopped listening to anything else.
> *(Bogeyreign's laugh echoes from somewhere above. The shadow slides up through a hatch in the ceiling, toward the Tower roof.)*
> **BOGEYREIGN (far away):** You have the old man. I have the owl. And the Taleshard. Sleep well, Pathfinder.
> **EDMUND:** Hush. It has Hush. It always had Hush. I never even got to see...
> **EDMUND:** I don't know where it keeps her. Somewhere dark. Somewhere I could never go.
> **{PLAYER} chooses:**
> - "We'll find her together." → **EDMUND:** "Together. I used to have someone who said that."
> - Call Grandpa on the Pageturner. → *(see below)*
> *(Either way, the Pageturner buzzes. GRANDPA WREN is calling.)*
> **GRANDPA WREN (on the Pageturner):** Sprout? Sprout, the beam went out! The whole sky lit up gold down here!
> **GRANDPA WREN (on the Pageturner):** Are you okay? Is he... Is Edmund...?
> *(Edmund stares at the Pageturner. His hand shakes.)*
> **EDMUND:** ...Wren?
> *(Silence on the line. A long one.)*
> **GRANDPA WREN (on the Pageturner):** Eddie. Stay right there. I'm getting on that boat. I don't care how old I am.
> **GRANDPA WREN (on the Pageturner):** Sprout, don't let him run off. He always runs off. Loaf you. Bye.
> **{PLAYER} got THE FINAL REEL!**
> *(It's the cut film, wound back onto one reel. Every scene from the six Realms. Not one frame lost.)*
> **EDMUND:** I never threw a single frame away. I couldn't. Every one of them was somebody's favorite story.
> **EDMUND:** Take it back down. Play it through the Rift Gate, and every cut scene grows back.

**Result:** gets **the Final Reel**. Sets `MAR_REEL`, `EDMUND_FREE`. Every blank scene across the Marquee and the six Realms is restored (the Lobby sign now reads: NOW SHOWING: EVERYTHING). Lobby Rift Door opens. Unlocks MAR-M07.

---

### MAR-M07: "Hush"
**Type:** Main (the emotional core)
**Where:** The Lobby, then Ring Road Cul-de-sac   **Trigger:** Return to the Lobby after `MAR_REEL`   **Needs:** `EDMUND_FREE`
**Reward:** Edmund joins the Marquee cast (he lives in the Projection Booth now). Sets `HUSH_HOME`. Unlocks MAR-M08

> *(The Lobby. The Night Ferry docks. Captain Gloam lowers the gangplank. A short, round old man in a flour-dusted apron comes down it, very fast for his age.)*
> **CAPTAIN GLOAM:** Mind the ga—
> **GRANDPA WREN:** I'll mind it when I'm dead, Bartholomew! Where is he?
> **CAPTAIN GLOAM:** ...Nobody's called me Bartholomew in years.
> *(Edmund stands by the Ticket Booth. He doesn't move. Grandpa stops three steps away.)*
> **GRANDPA WREN:** ...Eddie.
> **EDMUND:** Wren. You got old.
> **GRANDPA WREN:** You got old FIRST. You're a whole three months older. I never let you forget it.
> **EDMUND:** Wren, I'm sorry. The village. The bakery. Your grandchild. I...
> **GRANDPA WREN:** Hush now. Ha. Hush. Bad choice of word.
> **GRANDPA WREN:** I'm the one who's sorry. I watched that seal shut, and I watched you stand there.
> **GRANDPA WREN:** And then I went home and made bread. And I told myself you'd move on. I never came looking.
> **GRANDPA WREN:** Forty years, Eddie. I should've climbed into the clouds after you.
> **EDMUND:** You'd have needed a very tall ladder.
> **GRANDPA WREN:** I'd have baked one.
> *(They both laugh. Then Grandpa hugs him, flour and all. Edmund's arms hang there a moment. Then he hugs back.)*
> **TRAILER VOICE:** ...
> **MISS MATINEE:** Vincent, are you crying?
> **TRAILER VOICE:** IN A WORLD... where... two old friends... *(sniff)* ...give me a minute.
> **GRANDPA WREN:** Right. Enough dough-y eyes. Sprout, where's the owl?
> **{PLAYER} chooses:**
> - "She's been calling from the phones." → **GRANDPA WREN:** "Course she has. Hush always did love a ringing phone."
> - Show them Hush's Ticket. → **EDMUND:** "Admit two. I wrote that. I was nine. I spelled 'admit' with three t's the first time."
> **EDMUND:** Bogeyreign keeps her somewhere dark. The phones lead up to the Tower, but she's not in the Booth.
> **OPERATOR DOT (on the Pageturner):** Hon? Hon, the Ring Road line is ringing. It's not midnight. It's NEVER rung before midnight.

> *(Ring Road Cul-de-sac. Every porch light is out. Only one phone is ringing: inside the last house on the circle, House 13, the one with no lights at all.)*
> **OPERATOR DOT:** That house has been dark for forty years. Nobody goes in. Not even me. Not even with a cord.
> **EDMUND:** Of course. The darkest house. The one I'd never go into.
> **EDMUND:** Bogeyreign knew. It knew I was afraid of the dark. It's the first thing it learned about me.
> **GRANDPA WREN:** Eddie. You went into the Old Caves of Hollowmere with nothing but a candle stub when we were twelve.
> **EDMUND:** And I screamed the whole time.
> **GRANDPA WREN:** And you went IN. That's the bit that counts.
> *(The player and the two old men step onto the porch. The door creaks open on its own.)*
> **TRAILER VOICE:** They went into the dark house. Together. Which, for once... was the right call.
> *(Inside: total darkness. The Lantern makes a small circle of light. Shadows lean in from the edges. Something breathes.)*
> **BOGEYREIGN:** Leave, Editor. You don't want this. You never wanted to SEE her again. You wanted to stay sad.
> **BOGEYREIGN:** Sad men are easy. Sad men listen to the dark.
> **{PLAYER} chooses:**
> - "Don't listen to it, Edmund." → **EDMUND:** "...No. I've listened enough."
> - Hand Edmund the Lantern. → *(Edmund takes it. His hands shake. Grandpa puts one floury hand over his.)*
> *(The Lantern's flame gets bigger. Then bigger. Grandpa and {PLAYER} put their hands on it too.)*
> **EDMUND:** Hush? Hush, it's me. It's Eddie. I'm sorry I took so long.
> **EDMUND:** I'm sorry I got lost. I'm here now. I came into the dark. I came in.
> *(The light fills the room. Bogeyreign pulls back like a curtain, up and out through the ceiling.)*
> *(In the middle of the empty room sits an old rotary phone. Next to it, holding the receiver in one claw, is a small owl chick with a long drooping white ghost-face and a curly phone-cord tail. A Dialhoot. She hasn't grown a day.)*
> **HUSH:** ...
> **HUSH:** ...hoo?
> **EDMUND:** Hi, Hush.
> *(Hush drops the phone. She flies straight into Edmund's chest so hard he sits down on the floor. She hoots and hoots and hoots.)*
> **HUSH:** HOO! HOO-HOO-HOO! HOO!
> **EDMUND:** I know. I know. I'm here. I'm so sorry. I'm here.
> **GRANDPA WREN:** She waited. Forty years by a phone. Calling every night.
> **GRANDPA WREN:** And you know what, Eddie? Her story's not sad. It's a story about somebody who never stopped calling.
> **EDMUND:** And somebody who finally picked up.
> *(He looks at {PLAYER}.)*
> **EDMUND:** Thank you. You answered her. Nobody else ever answered.
> *(Hush hops over to {PLAYER}, looks up, and taps the Pageturner with her beak. Then she hoots once, softly.)*
> **GRANDPA WREN:** That's an owl thank-you, sprout. Highest honor there is. Higher than a medal. About as high as a soufflé.
> *(All the porch lights on Ring Road come on at once. Every phone rings one time, together, like a cheer.)*
> **OPERATOR DOT:** Forty years, and that's the first call on this street I'm glad I connected.

> *(Back at the Lobby. Edmund sits on the edge of the Ferry dock with Hush on his shoulder. Grandpa sits next to him.)*
> **EDMUND:** I'll go down to every Realm. I'll say sorry to every Admin I dragged into this. Every Master. Every kid.
> **EDMUND:** And I'll restore everything with my own pen. It's red. It can write as well as it crosses out.
> **GRANDPA WREN:** And then you're coming to the bakery. Every Sunday. You owe me forty years of breakfasts.
> **EDMUND:** That's a lot of toast.
> **GRANDPA WREN:** I'll start the oven now.
> **EDMUND:** {PLAYER}. Bogeyreign still has the Midnight Taleshard, on the roof of the Tower.
> **EDMUND:** It's not just a monster. It's every story up here that got stuck in the scary part. It's tired.
> **EDMUND:** And it's not alone up there. There's a light on that roof. There always has been. I never looked at it.

**Result:** Sets `HUSH_HOME`. Edmund (with Hush) now lives in the Projection Booth and gives daily tips. Grandpa can be found in the Lobby (and rides the Ferry home whenever the player does). Unlocks MAR-M08.

---

### MAR-M08: "Lights Up" (the Midnight Taleshard)
**Type:** Main
**Where:** Projection Tower roof   **Trigger:** Climb past the Booth to the roof   **Needs:** `HUSH_HOME`
**Reward:** **Midnight Taleshard** (and its Taleshard Echo for holding), Lastlight's legend. Sets `MAR_SHARD`. Unlocks MAR-T1, MAR-T2

> *(The roof of the Projection Tower. Wind. The red moon is enormous here. In the middle, floating above a pedestal, a blood-moon-red crystal: the Midnight Taleshard. Bogeyreign is wrapped around it.)*
> *(On the far edge of the roof, a lantern glows. Beside it stands a brave doe-like creature with the lantern hanging from its antlers, in a torn jacket, eyes fierce: Lastlight.)*
> **TRAILER VOICE:** IN A WORLD... where every scary story has a monster... there is also... the one who survives.
> *(Lastlight steps forward. The lantern swings. Bogeyreign flinches.)*
> **LASTLIGHT:** ...
> *(Lastlight doesn't speak. She looks at {PLAYER}, then at the Lantern in {PLAYER}'s hand. The two flames flicker in time.)*
> **BOGEYREIGN:** Stay back, Final Girl. You've been stuck up here with me since the first night.
> **BOGEYREIGN:** Every movie stopped in the middle. In the dark. In the chase. You never got your sunrise.
> **BOGEYREIGN:** And I never got to go away. A monster's supposed to go away at the end. Did you know that?
> **BOGEYREIGN:** The lights come on, the kids go to sleep, and the monster rests. I never got to rest.
> **BOGEYREIGN:** Forty years I whispered to that old man. "Erase it all." If there are no stories, there's no scary part.
> **{PLAYER} chooses:**
> - "Stories aren't scary forever." → **BOGEYREIGN:** "These are. They stop at the worst moment. Every one."
> - "We finished some of them." → **BOGEYREIGN:** "...The campfire. The tea party. The hair clip. The checkout. I felt them end."
> *(Bogeyreign's mask changes: a goalie mask, a doll face, a clown grin, a ghost face, faster and faster.)*
> **BOGEYREIGN:** It felt... like falling asleep.
> **{PLAYER} chooses:**
> - "Then let us finish the rest." → *(Lastlight's lantern blazes up.)*
> - "Give back the Taleshard and rest." → *(Lastlight steps beside {PLAYER}.)*
> **BOGEYREIGN:** You want it? Then survive me. Every monster gets one last scare.
> **BATTLE:** Bogeyreign's Shadow (Shriekmask Lv 74, Hollowhead Lv 75, Leatherhide Lv 75, Thingamajig Lv 76, Poltermanor Lv 76) *(Lastlight fights beside you: at the start of each of your turns, her lantern heals 10% HP and clears Fear from your lead.)*
> **BOGEYREIGN (if you win):** ...You survived. You actually survived the night.
> **BOGEYREIGN (if you lose):** The night goes on. Come back with more light.
> *(The sun rises over the edge of the clouds for the first time in the Marquee's history. Pink and gold light spills across the islands.)*
> *(Bogeyreign shrinks back from the light, but doesn't vanish. It sits down on the roof's edge, under a long shadow, and lets go of the Taleshard.)*
> **BOGEYREIGN:** Sunrise. So this is what it looks like.
> *(The Midnight Taleshard floats to {PLAYER}.)*
> **{PLAYER} got the MIDNIGHT TALESHARD!**
> **EDMUND (climbing onto the roof, Hush on his shoulder):** It's... it's daytime. Up here. I didn't know that was allowed.
> **EDMUND:** {PLAYER}, the Taleshard isn't a key to a prison. It never was. It's the Marquee's heart.
> **EDMUND:** Quillion didn't seal these stories to punish them. It sealed them because nobody was brave enough to finish them yet.
> **EDMUND:** Now somebody is.
> *(Lastlight walks to the pedestal and lowers her antlers. The lantern swings, and a medallion glints in its light, then fades.)*
> **EDMUND:** She's asking you to walk with her. All night, across every island, until the sun comes up again.
> **EDMUND:** And Bogeyreign... it'll want one last show. A real one. Every movie, every rule.
> **EDMUND:** That's what Pacts are for. Lights up, Pathfinder.
> *(The Taleshard Echo of the Midnight Taleshard appears in the bag: a small red glowing copy an Echo can hold.)*

**Result:** Midnight Taleshard recovered. Sets `MAR_SHARD`. The Marquee now has a day cycle (day on the islands is a soft golden "matinee"; night is still spooky). Unlocks MAR-T1 and MAR-T2.

---

## 5. Sovereigns: lore and Trials

### The legend (told by Miss Matinee at the Ticket Booth after `MAR_SHARD`)
> **MISS MATINEE:** Want the legend, sweetheart? Grab a seat. Front row. Showtime.
> **MISS MATINEE:** When Quillion wrote the scary stories, they were too scary for anyone to finish.
> **MISS MATINEE:** People read up to the dark part, the chase, the creak on the stairs... and closed the book.
> **MISS MATINEE:** So Quillion put them up here, paused, until someone brave enough came along.
> **MISS MATINEE:** All that unfinished fear piled up in one corner. It grew long arms and a hundred masks.
> **MISS MATINEE:** That's Bogeyreign. Not evil. Just the scary part, with nowhere to go.
> **MISS MATINEE:** But every scary story has one more character. The one who stays. The one who keeps the light on.
> **MISS MATINEE:** That's Lastlight. She's been walking these islands every night, keeping one lantern lit.
> **MISS MATINEE:** The Final Girl and the Boogeyman. You can't have one without the other. Showtime.

### MAR-T1: "Until Sunrise" (Lastlight, the Final Girl)
**Type:** Sovereign
**Where:** Starts at Camp Blackwater dock, ends at the Lobby   **Trigger:** Take the Sunrise Crest to the Camp dock at night   **Needs:** `STUBS = 4`, `MAR_SHARD`, Sunrise Crest
**Reward:** Pact with **Lastlight** (joins at Lv 60). Sets `PACT_LASTLIGHT`, `PACTS +1`

**Finding the Sunrise Crest:** after MAR-M08, Scout Calloway calls: *"Something washed up on the camp dock. It's glowing. It's warm. I think it's for you."* The Crest is on the end of the dock at dawn.

> *(Midnight. Camp Blackwater dock. Lastlight stands at the end, her antler-lantern glowing.)*
> **SCOUT CALLOWAY:** Every Final Girl story starts at a camp. Figures she'd wait here.
> **SCOUT CALLOWAY:** She wants you to walk her home. All six islands. Don't let her light go out.
> *(Escort: Lastlight walks slowly from Camp Blackwater → Dreamlane Suburbs → Carnival of Grins → Static Video → the Old Farmhouse → the Lobby. Chasers try to reach her. Shine your Lantern on a chaser to stop it. Her lantern has its own oil bar; refill it at lamps along the way. If her light goes out, the escort restarts from the last island.)*
> **TRAILER VOICE:** Six islands. One night. One light. And... a LOT of masks.
> *(Dreamlane: a Nightmaroon steps out of a door in the sky. Lastlight doesn't run. She waits for you.)*
> *(Carnival: the ferris wheel lights blink out one by one. Lastlight stops under the last one still lit.)*
> *(The Farmhouse: in the corn, scarecrows turn their heads. Lastlight lowers her antlers, then walks on.)*
> *(The Lobby. The sky turns pink. Lastlight stops on the red carpet and turns to face {PLAYER}.)*
> **MISS MATINEE:** Sunrise, sweetheart! You made it! Now the last scene. It's always the last scene.
> *(Lastlight's lantern flares. Your Lantern's oil bar appears in the battle HUD and starts to drain.)*
> **BATTLE (Sovereign Trial):** Lastlight Lv 70
> **Trial rule:** Your Lantern loses 1 oil per turn (15 turns of oil). Win before it runs out. If it runs out, the screen goes dark and the Trial is lost. Lastlight's Radiant moves make her stronger every turn the sun is up.
> **LASTLIGHT (at half HP):** *(She doesn't fall. She plants her hooves. She looks at you like: "Is that all?")*
> **(if you win):** *(Lastlight bows her antlers. Her lantern and yours glow with one flame. A Pact is written in gold across the Lorebook page.)*
> **(if you lose):** *(The light goes out. Lastlight is still standing, waiting. She'll be at the dock tomorrow night.)*
> **SCOUT CALLOWAY (on the Pageturner):** You walked the Final Girl home. Kid, that makes you one too. Final Pathfinder.

**Result:** Lastlight joins at Lv 60. Sets `PACT_LASTLIGHT`.

### MAR-T2: "Every Mask" (Bogeyreign, the Boogeyman)
**Type:** Sovereign
**Where:** Projection Tower, the Booth (the projector plays Bogeyreign's last show)   **Trigger:** Bring the Every-Mask Crest to the Booth at midnight   **Needs:** `STUBS = 4`, `MAR_SHARD`, Every-Mask Crest
**Reward:** Pact with **Bogeyreign** (joins at Lv 60). Sets `PACT_BOGEYREIGN`, `PACTS +1`

**Finding the Every-Mask Crest:** Edmund's tip after MAR-M08: *"Where does the Boogeyman live? Under the bed. Every child knows that."* In Dreamlane Suburbs, the biggest house at the end of the street has one huge bed. At midnight, with the Lantern **off**, look under it. Something hands you the Crest.

> *(Dreamlane, the Big House. A bed the size of a boat. {PLAYER} turns off the Lantern. Darkness. Then a long arm slides out from under the bed, slowly, holding a medallion covered in tiny masks.)*
> **BOGEYREIGN (from under the bed):** One last show. The Booth. Midnight. Bring snacks.
> **{PLAYER} got the EVERY-MASK CREST!**

> *(The Booth. Midnight. Edmund is threading a reel into the projector. Hush sits on top of it.)*
> **EDMUND:** It asked me to run the projector. One last time. A good show, this time. Ready?
> *(Edmund flips the switch. The beam fills the Booth, and the room becomes a movie.)*
> **TRAILER VOICE:** IN A WORLD... of every scary story ever paused... ONE monster... gets ONE last scene.
> **BOGEYREIGN:** Survive the whole feature. Every reel. Then I'll rest. And I'll go with you.
> **BATTLE (Sovereign Trial):** Bogeyreign Lv 70
> **Trial rule: the movie changes every 3 turns, in this order, then repeats.** Bogeyreign's mask changes to match.
> 1. **The Lake:** fog rolls in. All moves lose 10% accuracy. Tide moves are stronger.
> 2. **The Dream:** any Echo that falls Asleep has a nightmare and loses 1/8 HP each turn. Mind moves are stronger.
> 3. **The Carnival:** balloons float across the field. Each turn, one random Echo pops a balloon and becomes Confused.
> 4. **The TV:** static. One of your 4 moves is hidden (greyed out) each turn. Volt moves are stronger.
> - Bogeyreign can inflict **Sanity** loss in every movie (a slowly draining bar; at 0, your Echo attacks randomly). Radiant moves restore Sanity.
> **BOGEYREIGN (Lake):** You never see what's under the water. That's the scary part.
> **BOGEYREIGN (Dream):** Sleep tight. Or don't. I'll be waiting either way.
> **BOGEYREIGN (Carnival):** Everybody loves a balloon. Pop.
> **BOGEYREIGN (TV):** Don't change the channel. You can't.
> **BOGEYREIGN (if you win):** ...Roll credits.
> *(The projector beam softens to a warm light. Bogeyreign's mask stops changing. Underneath is just a plain, tired, shadowy face. It looks almost like it's smiling.)*
> **BOGEYREIGN:** Every monster needs a story where it gets to rest. And a kid who isn't afraid to turn off the light.
> **BOGEYREIGN:** I'll come with you. I'll be the scary part. And then, at the end, I'll let the lights come on.
> **EDMUND:** ...That was the best show this Booth ever ran.
> *(The Pact is written across the Lorebook in black ink that shimmers like a hundred masks.)*
> **(if you lose):** **BOGEYREIGN:** "The night isn't over. Come back tomorrow. I'll save your seat."

**Result:** Bogeyreign joins at Lv 60. Sets `PACT_BOGEYREIGN`. **Awakening:** with both Lastlight and Bogeyreign in your party, Lastlight takes **Sunrise Form** and Bogeyreign takes **Every Mask Form** in battle. If `PACTS = 14`, the Lorebook glows: see MAR-M09.

---

## 6. Paragon Egg quest

### MAR-P: "There's Something in the Clouds"
**Type:** Paragon
**Where:** Thunderhead Bay   **Trigger:** Take the Ferry to Thunderhead Bay   **Needs:** `MAR_ARRIVED`
**Reward:** **Paragon Egg** (hatches into Finlet). Sets `MAR_PARAGON`

> *(A cheerful beach town on the edge of a storm. The "sea" is a rolling ocean of grey cloud. Umbrellas. Surfboards. A sign: THUNDERHEAD BAY CLOUD-SURF FESTIVAL. A lifeguard tower.)*
> **MAYOR SHOREHAM:** Welcome, welcome! Thunderhead Bay! Best clouds in the sky! Totally safe! Totally!
> **MAYOR SHOREHAM:** Nothing out there at all! Especially not a giant fin! Ha ha! Festival's tomorrow!
> *(Out in the clouds, a gigantic grey fin slides past. Slowly. The Mayor doesn't look.)*
> **LIFEGUARD MARLO PIKE:** Mayor, it's RIGHT THERE.
> **MAYOR SHOREHAM:** I see nothing. The beaches stay open! Festivals are good for business!
> *(The lifeguard, in sunglasses and a whistle, climbs down from her tower and walks over to {PLAYER}.)*
> **MARLO PIKE:** Marlo Pike. Lifeguard. Every beach town has a mayor who won't close the beach.
> **MARLO PIKE:** And every beach town has one lifeguard who knows. That's me. I know.
> **MARLO PIKE:** That fin's been circling for a week. Closer every night. But it's not hunting. It's searching.
> **MARLO PIKE:** We need a boat. A cloud-boat. And maybe some barrels. Trust me on the barrels.

> *(On the cloud-boat: Marlo steers. The old fisherman, Gaffer Mullins, tosses floating barrels on ropes into the clouds.)*
> **GAFFER MULLINS:** Barrels float. The fin can't take a barrel down. We follow the barrels, we find the fin.
> **GAFFER MULLINS:** Been fishing these clouds fifty years. Never seen a fin that big. Never wanted to.
> *(A barrel jerks, then zooms off through the clouds. Then another. They lead into a huge thunderhead.)*
> **MARLO PIKE:** Into the storm. Of course. It's always into the storm.
> *(Inside the storm. Lightning. A shadow beneath the boat, bigger than the boat. Much bigger.)*
> **TRAILER VOICE:** Somewhere beneath the clouds... something BIG... was waiting...
> **MARLO PIKE:** Vincent, NOT NOW.
> *(The shark rises: a colossal ancient Skymegalodon, eyes glowing red, crackling with storm. It doesn't attack. It circles a little cloud island in the eye of the storm.)*
> *(On the island: a nest of driftwood. In the nest, an egg. But it's a blank white sketch. The Projectionist's beam cut it.)*
> **MARLO PIKE:** Oh. It's a mother. And her egg's been erased. She's been circling the bay looking for help.
> **{PLAYER} chooses:**
> - Use Ink on the egg. → *(The ink soaks in, but the egg stays pale. It needs more.)*
> - Hold up the Lantern. → *(The egg glows a little, but stays pale.)*
> **GAFFER MULLINS:** Need more than ink, young one. Need a spark. Storm's got plenty.
> **{PLAYER} chooses:**
> - Hold the Lantern up to the lightning. → *(Lightning strikes the Lantern. The flame goes white-blue. The player sets it against the egg.)*
> *(The sketch egg fills in with color: grey, speckled, with a little fin-shaped ridge. It wobbles. Something inside taps.)*
> *(The Skymegalodon rises out of the clouds, right beside the boat. It looks at {PLAYER} for a long moment. Then it nudges the nest toward the boat with its nose.)*
> **MARLO PIKE:** ...She's giving it to you. Why would she give it to you?
> **GAFFER MULLINS:** Storm's no place to raise a pup. And it saw your light first. Little ones follow the first light they see.
> **MARLO PIKE:** Take care of it. Walk it lots. Sharks like to keep moving.
> **{PLAYER} got the PARAGON EGG!**
> *(The Skymegalodon sinks back into the clouds. The storm breaks. Sunlight on the bay.)*
> **MAYOR SHOREHAM (back on shore):** See? Nothing out there! Festival's ON!
> **MARLO PIKE:** ...I'm getting a bigger lifeguard tower.

> **Lexa cameo** *(When the player returns to the pier after MAR-P, at night.)*
> *(Lexa stands alone at the end of the pier, watching the storm flicker far off. She doesn't turn around.)*
> **LEXA:** I saw the red light once. Years ago, on a stormy night, from the top of the Anthology.
> **LEXA:** I knew it was real. I could have looked for a way up. I closed the curtains instead.
> **LEXA:** I've never told anyone that. Not even Sage.
> **{PLAYER} chooses:**
> - "Sage would understand." → **LEXA:** "...Yes. They would. They're braver than I was."
> - "You're telling me." → **LEXA:** "I suppose I am. Champions get scared too. Don't spread it around."
> **LEXA:** Finish it, {PLAYER}. Somebody should.
> *(When the player looks back, Lexa is gone. Only footprints in the wet pier boards.)*

**Result:** Paragon Egg (hatches into **Finlet** after 6,000 steps). Sets `MAR_PARAGON`. One per save file. Cloudjaw evolves by leveling up "during a thunderstorm in the sky": Thunderhead Bay has a storm on most nights (Miss Matinee's calendar shows the forecast).

---

## 7. Side quests

### MAR-S01: "Lullaby Lane"
**Type:** Side
**Where:** Dreamlane Suburbs   **Trigger:** Talk to Wendell at his window at night   **Needs:** `MAR_ARRIVED`
**Reward:** **Broken Music Box** (use on Dreamslash to Ascend it into Slumberfiend), Sleep Mask. Sets `MAR_S01`

> *(A boy in pajamas leans out of a window. Every window on the street has a sleeping kid. Except his.)*
> **WENDELL:** Psst. You're awake too? Nobody's awake on Dreamlane. It's the rule.
> **WENDELL:** If you fall asleep on Dreamlane, you go into the dream. And the dream has the raccoon in it.
> **WENDELL:** The one in the striped sweater. With the claw glove. He scrapes it on the walls. Skreeeee.
> **WENDELL:** My grandma's music box used to play me to sleep. But it broke. Now I'm too scared to sleep.
> **WENDELL:** The pieces fell into the dream. The key, the dancer and the little drum. Can you get them?
> *(To enter the dream: rest on the bench in the park. The world turns purple and upside down. Doors float in the sky.)*
> *(Dream area: stairs that loop forever, doors that open to the same room. Dozeclaws and Nightmaroons chase you. Hide in the giant laundry baskets.)*
> *(Piece 1, the key: in a room where the ceiling is the floor. Piece 2, the dancer: on top of a giant slice of birthday cake. Piece 3, the drum: held by a Napcoon, who hands it over if you sing to it.)*
> **{PLAYER} chooses (to the Napcoon):**
> - Hum a lullaby. → *(The Napcoon's eyes droop. It yawns, drops the drum, and curls up asleep in its sweater.)*
> - "Can I have that?" → *(The Napcoon thinks about it. It hands it over and waves its claw glove. Bye.)*
> *(Wake up on the bench. Back at Wendell's window.)*
> **WENDELL:** You got them! All three! ...Oh. It's still broken. The spring's snapped.
> **WENDELL:** That's okay. I think I figured something out. The raccoon was scary...
> **WENDELL:** But you went into the dream, and you came back. So I can too.
> **WENDELL:** Keep the music box. My grandma said a broken thing can still do something big.
> **WENDELL:** It plays one note, sometimes. Dream-Echoes LOVE that note. Night night!
> **{PLAYER} got the BROKEN MUSIC BOX!** *(Use it on a Dreamslash to make it Ascend into Slumberfiend.)*
> **WENDELL:** Also take this sleep mask. You look tired. Being brave is tiring.

**Tips from Dreamlane NPC Mrs. Pillowby:** *"A Dozeclaw that sees its friend asleep gets jealous of the dream. Level it up while another Echo in your party is Asleep, and it changes."* (Dozeclaw → Nightmaroon.) *"And after that, dream-raccoons grow tallest at midnight, from Lv 34."* (Nightmaroon → Dreamslash.)

---

### MAR-S02: "Three Red Balloons"
**Type:** Side
**Where:** Carnival of Grins   **Trigger:** Talk to Pip the balloon clown at the gate   **Needs:** `MAR_ARRIVED`
**Reward:** **3 Red Balloons** (level up a Balloonatic holding them to Ascend it into Grinmire), Carnival Pass (free funhouse rides). Sets `MAR_S02`

> *(A carnival under the red moon. Calliope music, slightly off-key. A ferris wheel. A clown sits on an upturned bucket, sniffling, holding one string with no balloon on it.)*
> **PIP:** Oh! A guest! Hello! Don't look at my face. I'm a clown. I'm scared of clowns.
> **PIP:** It's a whole thing. I scare myself in the funhouse mirrors. Every. Single. Time.
> **PIP:** My job is giving out red balloons. But my last three floated away. Into the scary parts.
> **PIP:** One's in the funhouse. One's on the ferris wheel. One went... down the storm drain.
> **PIP:** Can you get them? I'd go, but I'd see my reflection. AAAH. See, I just imagined it.
> *(Balloon 1: the funhouse mirror maze. Every mirror shows a Croakle grinning. Only one is the real balloon.)*
> **TRAILER VOICE:** In the hall of mirrors... nothing... is what it seems.
> *(Balloon 2: the top of the ferris wheel. The wheel stops with you at the top. A Balloonatic floats by, offers the balloon, and floats away giggling.)*
> *(Balloon 3: the storm drain. A Grinmire peeks out of it with an enormous toothy grin. It holds the balloon string.)*
> **{PLAYER} chooses:**
> - "Can I have the balloon?" → *(The Grinmire's grin gets even BIGGER. It lets go. The balloon floats up into your hand.)*
> - Battle it. → **BATTLE:** Wild Grinmire Lv 62 *(after the battle, it drops the balloon and hides, grinning)*
> *(Back with Pip.)*
> **PIP:** Three! You got three! You're the bravest guest we've ever had! And the only one!
> **PIP:** Carnival secret: a Balloonatic holding three red balloons floats down into the storm drain and comes up a Grinmire.
> **PIP:** Keep them. And take a Carnival Pass. Ride the funhouse free forever. I'll be... over here. Not in it.
> **{PLAYER} got 3 RED BALLOONS!**

**Carnival tips:**
- **FORTUNE TELLER ZINNIA:** *"I see... a Grinmire... leveling up here, at night, under the big top... and turning into a great clown toad."* (Grinmire → Carnivoad.)
- **FORTUNE TELLER ZINNIA:** *"And a Carnivoad that waits twenty-seven nights, Lv 54 or more... becomes the big top itself. The Ticket Booth keeps the count, dear."* (Carnivoad → Bigtopor, see MAR-E01.)

---

### MAR-S03: "Late Fees"
**Type:** Side
**Where:** Static Video & the Old Well   **Trigger:** Talk to Professor Static after MAR-C3   **Needs:** `MAR_STUB_3`
**Reward:** **Cursed Tape** (use on a Tapehaunt, then wait 7 in-game days: Screencrawl), 5 Reel Ink. Sets `MAR_S03`

> **PROFESSOR STATIC:** Rule number eight: always return your tapes. People up here have NOT been returning their tapes.
> **PROFESSOR STATIC:** Five overdue tapes! Forty years overdue! The late fees are astronomical!
> **PROFESSOR STATIC:** I'm not gonna charge anybody. I just want my tapes back. Here's the list.
> *(The list: "Camp Song Sing-Along" (Scout Calloway), "Tea Party Etiquette" (Madame Marionette), "Mall Walking Workout" (Bonnie Graves), "Learn to Juggle" (Pip), and "?????" (Old Well).)*
> **SCOUT CALLOWAY:** That tape? I wore it out. I'm returning it. Tell him I'm sorry. Tell him the campers loved it.
> **MADAME MARIONETTE:** Darling, it's mint. I never even opened it. Rather the problem, isn't it.
> **BONNIE GRAVES:** Mall walking! Kept me alive for forty years! Tell him the tape's got a scratch at the cooldown part.
> **PIP:** I watched it every day! I still can't juggle. Can you juggle? Don't tell me. It'd make me sad.
> *(The fifth tape: at the bottom of the Old Well. A Wellwisp rises, holding a blank black tape in its hair.)*
> **PROFESSOR STATIC (on the Pageturner):** DON'T WATCH IT. Rule number nine: never watch the unlabeled tape!
> *(The Wellwisp gives you the tape.)*
> **PROFESSOR STATIC:** You got all five! You legend. Okay. That last one. That's the Cursed Tape.
> **PROFESSOR STATIC:** Keep it away from TVs. Unless you have a Tapehaunt. Then here's what happens:
> **PROFESSOR STATIC:** Show it the tape, and then you wait. Seven days. Seven in-game days exactly.
> **PROFESSOR STATIC:** On the seventh day, it crawls out of the screen. Level it up and it's a Screencrawl.
> **PROFESSOR STATIC:** Oh, and Wellwisps? Level one up right next to the Old Well and it tangles into a Tapehaunt.
> **PROFESSOR STATIC:** Miss Matinee at the Ticket Booth will count the days for you. She loves counting.
> **{PLAYER} got the CURSED TAPE!**

---

### MAR-S04: "Something in the Greenhouse"
**Type:** Side
**Where:** The Arctic Outpost Set   **Trigger:** Enter the Outpost's greenhouse dome   **Needs:** `MAR_ARRIVED`
**Reward:** **Mimic Seed** (level up a Mimicur holding it: Splitwolf), Thermal Scarf. Sets `MAR_S04`

> *(Snow. Real snow, falling from a soundstage ceiling. A research base with a sign: OUTPOST 7. A greenhouse dome glows green.)*
> **DR. KESTREL:** Close the door! CLOSE THE DOOR. The cold gets in. So do... other things.
> *(A scientist in a huge parka, with frost on her eyebrows, peers at {PLAYER} through a magnifying glass.)*
> **DR. KESTREL:** Dr. Kestrel. Botanist. Actor, technically. This is a set. The snow got real. Long story.
> **DR. KESTREL:** Rule of the outpost: nobody is who they seem. Say something only YOU would say.
> **{PLAYER} chooses:**
> - Say your name. → **DR. KESTREL:** "That's exactly what a copy would say. ...Fine. You're probably you."
> - "I like bread." → **DR. KESTREL:** "...That's oddly specific. Fine. You're you."
> **DR. KESTREL:** Something's been copying my plants. I grow one flower, next morning I have two.
> **DR. KESTREL:** And one of them has... a tail. And it barks. A little.
> *(Inside the greenhouse: plant pots everywhere. Some of the "flowers" turn their heads. Hide behind the big ferns as Hordelings... no, as Splitwolves sniff past.)*
> *(At the back: a Huskling puppy, one odd eye, tendril tongue, sitting in a pot pretending to be a flower.)*
> **DR. KESTREL:** IT'S YOU. You're the copier! You're... very fluffy for a horror.
> *(The Huskling wags. Its tendril-tongue holds out a strange seed, swirling with copied colors.)*
> **DR. KESTREL:** It wants to trade. It copied my plants because it wanted to be in the garden.
> **DR. KESTREL:** Here. A Mimic Seed. A Mimicur that holds one and levels up copies a wolf: Splitwolf.
> **DR. KESTREL:** And take this scarf. It's always snowing here. Husklings bloom into Mimicurs in the snow, Lv 18 and up.
> **DR. KESTREL:** And Splitwolves love the outpost itself. Level one up right here, and it turns into... a Thingamajig.
> **{PLAYER} got the MIMIC SEED!**

---

### MAR-S05: "Light the Harvest"
**Type:** Side
**Where:** The Old Farmhouse & Cornfield   **Trigger:** Talk to Grandma Mabel Furrow on the porch at dusk   **Needs:** `MAR_ARRIVED`
**Reward:** **Jack-o'-Lantern Candle** (use on a Cornstalker: Hollowhead), 3 Lantern Oil, Corn Maze Map. Sets `MAR_S05`

> *(A creaky farmhouse porch. A rocking chair rocks by itself. Then a tiny old woman in a quilt pops up from behind it.)*
> **GRANDMA MABEL:** Boo! Hee hee. Got ya. Eighty-two years old and I still got it.
> **GRANDMA MABEL:** Mabel Furrow. This is my farm. Those rumbling noises in the barn are just the boars. Revving.
> **GRANDMA MABEL:** Don't mind them. They sound scary, but they're just showin' off their tusks.
> **GRANDMA MABEL:** Now, the harvest lanterns. Every year I light the pumpkins in the corn maze.
> **GRANDMA MABEL:** It's how the little pumpkin Echoes find their way home in the dark.
> **GRANDMA MABEL:** But my old knees can't do the maze anymore. Light the five pumpkins for me?
> *(The corn maze at dusk. Five big pumpkins with unlit candles. Scarecrows that turn their heads when you're not looking. Gourdghasts drift between the rows.)*
> **TRAILER VOICE:** The corn... was taller... than it should be.
> *(Each lit pumpkin makes a path of light. Jackolettes hop out of the corn and follow the light.)*
> *(At the fifth pumpkin, a Gourdghast stands in the way, straw hands out.)*
> **{PLAYER} chooses:**
> - Light the pumpkin anyway. → *(The Gourdghast watches. Then it takes off its own pumpkin head, holds it out, and you light that too. It does a little dance.)*
> - Battle it. → **BATTLE:** Wild Gourdghast Lv 60 *(then it lets you light the pumpkin)*
> *(Back on the porch. The whole cornfield glows orange.)*
> **GRANDMA MABEL:** Oh, would you look at that. Just like when my Harold did it.
> **GRANDMA MABEL:** Here, sweetie. My good candle. Made it myself out of beeswax and pumpkin seeds.
> **GRANDMA MABEL:** Light that inside a Cornstalker and its head blazes up. Off it rides: a Hollowhead.
> **GRANDMA MABEL:** Little secret: a Gourdghast grows into a Cornstalker if it levels in the cornfield at dusk.
> **GRANDMA MABEL:** And on Halloween night, a Hollowhead of Lv 50 gets crowned. The Harvest King. Most magical night of the year.
> **{PLAYER} got the JACK-O'-LANTERN CANDLE!**

**Also at the Farmhouse:** Farmhand Otis (move tutor, Rev Up) and the Revhog tip. See MAR-E04.

---

### MAR-S06: "Never Split Up"
**Type:** Side
**Where:** Hilltop Haunted House   **Trigger:** Meet the Spooky Squad at the gate   **Needs:** `MAR_ARRIVED`
**Reward:** 10 Reel Ink, **Haunt Bell** (held item: Spirit moves +10%, and wild Spirit Echoes appear more often), the Spirit-types tip. Sets `MAR_S06`

> *(A mansion on a hill of cloud. Every window glows. The front door breathes in and out. Five teens in matching yellow jackets argue at the gate.)*
> **TOBY:** Okay, team. We go in. We find the ghost. We get the footage. We are FAMOUS.
> **ROXANNE:** Toby, we've talked about this. We are not splitting up.
> **TOBY:** We'll cover more ground if we split up!
> **ROXANNE, MILES, PRIYA AND DEB:** NO!
> *(They turn and see {PLAYER}.)*
> **ROXANNE:** Oh good, a Pathfinder. Tell him. Tell him the rule.
> **{PLAYER} chooses:**
> - "Never split up." → **ROXANNE:** "THANK you."
> - "Splitting up sounds fun." → **ROXANNE:** "Oh no. There's two of them now."
> *(They go in. Within thirty seconds the lights go out. When they come back on, everyone is gone except {PLAYER}.)*
> **TRAILER VOICE:** They split up. Of course they did.
> *(Find all five teens in the house. Each is hiding, too scared to move, and each is being "haunted" by a Spirit-type Echo that just wants to play.)*
> *(Attic: Miles, under a sheet, next to a Creaklet. "Is it gone?" The Creaklet is wagging its door-mouth.)*
> *(Library: Priya, frozen, as books fly around her. A Porcelurk is just... reorganizing them.)*
> *(Kitchen: Deb, inside the fridge. "It's actually really cozy in here." A Hauntstead is making soup.)*
> *(Basement: Roxanne. "I said never split up AND never go in the basement. Today has been very hard for me.")*
> *(Ballroom: Toby, dancing with a Marionix that won't let go. "Help. Also, it's a really good dancer.")*
> *(Everyone back at the gate.)*
> **ROXANNE:** We are never, ever splitting up again.
> **TOBY:** We got SO much footage, though.
> *(The camera shows only static.)*
> **TOBY:** ...Never splitting up again.
> **PRIYA:** Hey, we noticed something. Creaklets grow into little cabins on legs. Spookshacks.
> **PRIYA:** And a Spookshack only grows up when three Spirit types are in the party. Then it's a whole farmhouse.
> **MILES:** And the farmhouse one, the Hauntstead? It only grows at midnight, Lv 34. Into a mansion. Write that down.
> **ROXANNE:** Here. Our spare Reel Ink. And this bell. We found it in the attic. It rings when ghosts are near.
> **ROXANNE:** It's ringing right now. Please take it far, far away.

---

### MAR-S07: "Puzzle Time!" (The Puzzle Works)
**Type:** Side
**Where:** The Puzzle Works   **Trigger:** Enter the factory   **Needs:** `MAR_ARRIVED`
**Reward:** one Tickit (gift, Lv 55, if you don't have one), **Rusty Key** (use on a Trapwheel: Puzzlecage), 10,000 coins. Sets `MAR_PUZZLES` (counts 1 to 5), `MAR_S07`

**Note:** Tickit Ascends into Gearsqueak by solving 5 trap puzzles here (`MAR_PUZZLES`). Gearsqueak becomes Trapwheel at Lv 30. Use the **Rusty Key** on a **Trapwheel** to get Puzzlecage.

> *(A clockwork factory. Gears turn on every wall. A tiny tricycle squeaks toward {PLAYER}. On it: a wind-up toy hamster with red spiral cheeks and a white face. A Tickit.)*
> *(It stops. It rings its tiny bell. A crackly voice plays from a tape recorder strapped to the trike.)*
> **THE GAMEWRIGHT (recording):** Greetings, Pathfinder. Let us play a little game. Mwa. Ha. Ha.
> **THE GAMEWRIGHT (recording):** Five rooms. Five puzzles. Every trap is perfectly safe. That's the twist.
> **THE GAMEWRIGHT (recording):** Win, and my little helper will grow. Lose, and... you get confetti. So much confetti.
> **THE GAMEWRIGHT (recording):** Win, or be... confettied. Mwa ha ha. The confetti is biodegradable.
> *(The tape clicks off. The Tickit rings its bell again, very pleased with itself.)*
> **Puzzle 1, "The Clock Room":** set four clocks to the same time before the alarm rings. Fail: an air horn and a shower of confetti.
> **THE GAMEWRIGHT (recording):** Time is precious. So is not being covered in confetti.
> **Puzzle 2, "The Mirror Lock":** match the reflection to open a door. Fail: a trapdoor onto a giant mattress.
> **THE GAMEWRIGHT (recording):** You fell for it. Literally. Onto a very nice mattress.
> **Puzzle 3, "The Slime Scale":** balance jars of green slime on a scale. Fail: one jar tips over. On you. It smells like lime.
> **THE GAMEWRIGHT (recording):** Slime is temporary. Shame is forever. Kidding. It washes out.
> **Puzzle 4, "The Riddle Door":** *"I have keys but open no locks. I have space but no room."* Answer: a keyboard. Fail: foam darts from every wall.
> **THE GAMEWRIGHT (recording):** You'd be surprised how many people say "a janitor."
> **Puzzle 5, "The Choice":** two buttons. One says SAVE YOURSELF. One says SAVE THE TICKIT. The Tickit is on a tiny conveyor belt heading for a vat of whipped cream.
> **{PLAYER} chooses:**
> - Press SAVE THE TICKIT. → *(The belt stops. The Tickit is fine. Then a bucket of whipped cream drops on {PLAYER} instead.)*
> - Press SAVE YOURSELF. → *(Nothing happens. A second recording plays: "That button doesn't do anything. Try again, but with a bigger heart.")*
> **THE GAMEWRIGHT (recording):** Correct. The real game was always: would you help someone smaller than you?
> *(A curtain opens. On a throne of traps and timers sits a giant puppet in a red cloak: a Gamewright Echo. It claps slowly. It hands down a key so rusty it squeaks.)*
> **THE GAMEWRIGHT (recording):** A Rusty Key. Give it to a Trapwheel, and it will build itself a cage-body to keep it in. It likes that.
> **THE GAMEWRIGHT (recording):** Game over. You win. Please mind the confetti on your way out.
> **{PLAYER} got the RUSTY KEY!**
> *(If a Tickit is in the party, it Ascends into Gearsqueak at the next level-up, or right away after Puzzle 5 if it's been with you for all 5 puzzles. The puzzles can be replayed anytime for more Tickits to evolve: each Tickit counts its own 5 solves.)*

---

### MAR-S08: "The Horde Grows"
**Type:** Side
**Where:** Deadmart Mall   **Trigger:** Talk to the Hordelings at the hat store after MAR-C4   **Needs:** `MAR_STUB_4`
**Reward:** a Shamblebun (gift, Lv 55), Mall Gift Card (10% off at Deadmart shops). Sets `MAR_S08`

> *(Three zombie bunnies stand at the hat store counter. One is very small. It's crying, quietly. Groan-crying.)*
> **BONNIE GRAVES:** That little one got separated from its horde. Lost in the mall. Classic.
> **BONNIE GRAVES:** A Shamblebun on its own just wanders. It needs its group. That's what a horde IS.
> *(Find its horde: follow the groaning through the mall. They're at the food court, the arcade and the fountain. Each group joins the trail.)*
> **TRAILER VOICE:** One by one... they gathered. The horde... was growing.
> *(Back at the hat store. Twelve bunnies hug the little one at once, slowly.)*
> **BONNIE GRAVES:** Okay. That's actually adorable. I'll deny it if you tell anyone.
> **BONNIE GRAVES:** They want you to have one. A Shamblebun goes with you, it'll want more friends.
> **BONNIE GRAVES:** At Lv 15 a Shamblebun finds two pals: Hordelings. Then put another Shamblebun-line in the party.
> **BONNIE GRAVES:** Level the Hordelings up with a buddy along, and the horde grows: Swarmbun.
> **BONNIE GRAVES:** Then bring the Swarmbun back here to level up. They always come back to the mall. Mallhorde!
> **{PLAYER} got a SHAMBLEBUN!**

---

## 8. Evolution quests

### MAR-E01: "Showtimes" (the Ticket Booth calendar)
**Type:** Evolution
**Where:** The Lobby, Ticket Booth   **Trigger:** Talk to Miss Matinee anytime   **Needs:** `MAR_ARRIVED`
**Reward:** the **Showtimes** page in the Lorebook (shows the in-game date, day of the week, time, moon and forecast, and any running timers). Sets `MAR_E01`

> **MISS MATINEE:** Showtime! Want the schedule? I keep every showtime in the sky, sweetheart.
> **{PLAYER} chooses:**
> - "What day is it?" → **MISS MATINEE:** "It's {DAY}, the {DATE}. The clock says {TIME}. Showtime!"
> - "When's Friday night?" → *(see Friday)*
> - "When's Halloween?" → *(see Halloween)*
> - "Any timers running?" → *(see timers)*
> - "What's the weather?" → *(see forecast)*

**Friday:**
> **MISS MATINEE:** Friday night's the big night up here. Every camp story starts on a Friday.
> **MISS MATINEE (if it's Friday night):** It's FRIDAY NIGHT, sweetheart! Got an Unstoppabear at Lv 55 or up? Level it up tonight!
> **MISS MATINEE (otherwise):** Friday's {N} days away. Unstoppabears go Sequelbear on a Friday night, Lv 55 or up.

**Midnight:**
> **MISS MATINEE:** Midnight is 12:00 to 12:59 on the in-game clock. That's when the strange ones grow.
> **MISS MATINEE:** Dream raccoons, porcelain dolls, old haunted farmhouses. They all like the midnight show.
> *(Nightmaroon Lv 34 → Dreamslash, Porcelurk Lv 32 → Marionix, Hauntstead Lv 34 → Poltermanor: all "at midnight.")*

**Halloween:**
> **MISS MATINEE (if it's Oct 31):** HAPPY HALLOWEEN! Biggest night of the year! A Hollowhead at Lv 50 gets crowned tonight!
> **MISS MATINEE (otherwise):** Halloween's {N} days away. October 31st. Hollowheads at Lv 50 become Harvest Kings that night.
> **MISS MATINEE:** Can't wait? The Lorebook clock follows your real calendar. Or... you could ask Grandpa Wren nicely.
> *(Design note: the in-game calendar follows the system date by default, like the classic games. The Prologue Village noticeboard (file `01`) has the same calendar.)*

**The 7-day timer (Cursed Tape):**
> **MISS MATINEE:** Showed a Tapehaunt the Cursed Tape? I'll punch a ticket for it. Seven days.
> **MISS MATINEE (if running):** Day {X} of 7, sweetheart. {7-X} more nights. Don't worry. It's not a scary seven. It's a waiting seven.
> **MISS MATINEE (if day 7):** Day SEVEN! Level your Tapehaunt up today and it's a Screencrawl! Showtime!

**The 27-day timer (Carnivoad):**
> **MISS MATINEE:** Got a new Carnivoad? The clown-toads wait twenty-seven nights for their big top.
> **MISS MATINEE (if running):** {X} of 27 nights since its last Ascension. It needs Lv 54 too. Showtime... eventually!
> **MISS MATINEE (if 27+):** Twenty-seven nights! Your Carnivoad's ready. Lv 54 and up, level it, and it's a Bigtopor!
> *(Design note: the 27-day timer starts the day that Echo Ascended into Carnivoad (its last Ascension). The Showtimes page tracks each Echo by nickname.)*

**Forecast:**
> **MISS MATINEE:** Thunderhead Bay: storms tonight {or: clear tonight, storms in {N} days}. Cloud sharks love a storm.
> **MISS MATINEE:** Arctic Outpost: snow. Always snow. They never fixed the machine. Showtime!

---

### MAR-E02: "The Party Line" (Ringeye's 10 calls)
**Type:** Evolution
**Where:** Ring Road Cul-de-sac, Operator Dot's porch   **Trigger:** Talk to Dot after MAR-M04   **Needs:** `HUSH_CALLED`
**Reward:** Call counter on the Pageturner. Operator Dot rings you on demand. Sets `MAR_E02`

> **OPERATOR DOT:** Number please! Oh, it's you, hon. Got a phone owl with you? A Ringeye?
> **OPERATOR DOT:** Ringeyes grow up on phone calls. Ten calls, with it in your party, and it's a Shriekmask.
> **OPERATOR DOT:** Little Dialhoots just need to grow up first. Lv 15, and they're holding their own phone.
> **OPERATOR DOT:** Every call counts. Your friends, the Night Masters, Sage, even the Unknown Caller.
> **OPERATOR DOT:** Up here folks call all the time. Nothing else to do at night but gossip.
> **OPERATOR DOT:** And if the phone's been quiet, come see me. I'll ring you myself. Once every hour.
> **OPERATOR DOT:** I'll put a little counter on your Pageturner. Ten little rings. Number please!
> **(each time Dot rings you):** **OPERATOR DOT:** "Ring ring! Just checkin' in, hon. That's {N} of 10. Is the owl smiling? I bet it's smiling."
> **(at 10):** **OPERATOR DOT:** "TEN! That's ten calls! Level that little owl up and listen. It'll ring right back at you."

**Rule:** a call counts when it's received with a Ringeye in the party (`MAR_CALLS +1`). Every Marquee Pageturner contact calls about once per in-game day (see Section 9), plus Operator Dot once per hour, so 10 calls take 1 to 3 days of play.

---

### MAR-E03: "Part VII" (the Campcub line)
**Type:** Evolution
**Where:** Camp Blackwater   **Trigger:** Talk to Scout Calloway with a Campcub-line Echo after MAR-C1   **Needs:** `MAR_STUB_1`
**Reward:** Camp Patch (a badge in the Lorebook), Sequel Counter on the summary page. Sets `MAR_E03`

> **SCOUT CALLOWAY:** That a Campcub? Ha. Let me tell you about those bears.
> **SCOUT CALLOWAY:** Lv 18 or so, it pulls its mask down and rises out of the lake: Lakelurk.
> **SCOUT CALLOWAY:** Level a Lakelurk up by this lake, right here at camp, and it's a Grizzlemask.
> **SCOUT CALLOWAY:** Then the big one. A Grizzlemask has to faint five times. Five. And keep coming back.
> **SCOUT CALLOWAY:** That's not you being a bad trainer. That's the sequel. The story wants a Part Five.
> **SCOUT CALLOWAY:** Heal it up, keep it in the party, and on the fifth comeback it's an Unstoppabear.
> **SCOUT CALLOWAY:** After that, Lv 55 on a Friday night. Miss Matinee tracks Fridays. Sequelbear.
> **SCOUT CALLOWAY:** And then it just... keeps going. Part Seven. They all end up at Part Seven.
> **SCOUT CALLOWAY:** Here's a patch. I'll stitch a tally on your Lorebook for the faints. Comebacks count.

---

### MAR-E04: "Rev It Up" (the Sawlet line)
**Type:** Evolution
**Where:** The Old Farmhouse barn   **Trigger:** Talk to Farmhand Otis   **Needs:** `MAR_ARRIVED`
**Reward:** teaches **Rev Up** (Metal; raises Attack and Speed) for free; Rev Up counter. Sets `MAR_E04`

> *(A big gentle farmhand in overalls stands in the barn. Three Revhogs rumble their motor-tusks at him. He scratches their ears.)*
> **FARMHAND OTIS:** Easy, easy. They sound like a lawnmower convention, but they're sweethearts.
> **FARMHAND OTIS:** Name's Otis. I keep the boars. Folks get scared of the noise. It's just the tusks.
> **FARMHAND OTIS:** Sawlet piglets turn into Revhogs at Lv 17. Level a Revhog up right here at the farmhouse: Chainsnout.
> **FARMHAND OTIS:** Then a Chainsnout's got to warm up its tusks. Rev Up. Thirty times. Vroom vroom. Leatherhide.
> **FARMHAND OTIS:** Want me to teach yours Rev Up? No charge. Just don't do it near the chickens.
> **{PLAYER} chooses:**
> - "Yes, please!" → *(Choose an Echo. It learns Rev Up.)* **FARMHAND OTIS:** "There ya go. I'll keep count. Thirty revs."
> - "Maybe later." → **FARMHAND OTIS:** "I'll be here. Always am. The boars don't feed themselves. Well. They try."
> **(after 30 uses):** **FARMHAND OTIS (on the Pageturner):** "Heard that from all the way over here! Thirty revs! Level that Chainsnout up!"

---

### MAR-E05: "Gotcha!" (the Shriekmask counter)
**Type:** Evolution
**Where:** The Lobby, near the popcorn machine   **Trigger:** Talk to Jumpy Jen   **Needs:** `MAR_ARRIVED`
**Reward:** First-Turn Win counter on the summary page. 3 Lantern Oil. Sets `MAR_E05`

> **JUMPY JEN:** AAAH! Oh. It's a person. Sorry. I jump at everything. Everything.
> **JUMPY JEN:** I'm Jen. I collect jump scares. I've been jump-scared 4,012 times. I count.
> **JUMPY JEN:** You know Shriekmasks? The screaming owls? They love a surprise.
> **JUMPY JEN:** Win a battle on the very first turn, ten times, and a Shriekmask turns into a Phantomcaller.
> **JUMPY JEN:** One hit, done. Gotcha! Ten gotchas. I'll count 'em for you. I love counting scares.
> **(at 10):** **JUMPY JEN:** "TEN GOTCHAS! AAAH! Sorry. Happy scream. Level your Shriekmask up!"

---

## 9. Pageturner contacts

Every Marquee contact calls about **once per in-game day** (the classics' "phone friend" system), more often than contacts in other Realms. That's on purpose, for Ringeye.

### Scout Calloway
> **Call 1:** "Calloway here. Just checking you're still standing. Good. Rule one, stay in the light. Over."
> **Call 2:** "The big bear's been sitting at the campfire every night. Toasting marshmallows. Badly. Burns all of 'em."
> **Call 3:** "Rematch? Campfire. Tonight. Bring your best team. I'll bring s'mores."
> *(Call 3 unlocks a weekly rematch, all Echoes Lv 75.)*

### Professor Static
> **Call 1:** "Rule number ten: always pick up the phone when Professor Static calls. That's a new one. I made it up just now."
> **Call 2:** "I just watched the second half of a movie for the first time in forty years. I cried. A lot. Rule eleven: it's okay to cry."
> **Call 3:** "Got a new tape in! 'The Night Before Monday.' Scariest one yet. It's about homework."

### Unknown Caller (Hush) — before `HUSH_HOME`
> **Call 1:** "...hoo. ...hoo?" *(Static. A long pause. Click.)*
> **Call 2:** "Hoo-hoo. Hoo." *(Behind the hoots, faint, a projector clicking.)*
> **Call 3:** "HOO! Hoo hoo hoo!" *(It sounds hopeful. Then a deep breathing cuts in, and the line goes dead.)*

### Edmund and Hush — after `HUSH_HOME`
*(The Unknown Caller entry changes its name to EDMUND & HUSH.)*
> **Call 1:** "Hello, {PLAYER}. It's Edmund. Hush wanted to call. She, ah, dials by stepping on the buttons." **HUSH:** "Hoo!"
> **Call 2:** "I restored the Capeworth rooftops today. An Admin with a monocle helped me. He talked the whole time. I didn't interrupt."
> **Call 3:** "Wren made me a loaf shaped like an owl. Hush tried to talk to it. For an hour." **HUSH:** "...hoo."

### Sage
> **Call 1:** "Plot twist: I'm lost. I'm in a corn maze. The scarecrows are judging me. Wait. Never mind. Found the exit. Bye!"
> **Call 2:** "Hey. Just wanted to say you're doing great. Don't make it weird. Bye."
> **Call 3 (after MAR-M07):** "Your grandpa told me about the owl. I'm not crying. You're crying. Okay, we're both crying."

### Operator Dot
> "Ring ring! It's Dot, hon. Nothing's wrong. Just a call to make a little owl happy. Number please!" *(repeatable once per hour; see MAR-E02)*

---

## 10. NPC lines

### MAR-N: The Lobby
| NPC | Lines |
|---|---|
| **Miss Matinee** (Ticket Booth, calendar) | "Showtime!" / See MAR-E01. After `TRUE_END_DONE`: "Every seat's sold out, sweetheart. Forty years I waited for that." |
| **Captain Gloam** (Night Ferry) | "Mind the gap between the clouds." / "Ferry stops: Lobby, Farmhouse, Deadmart, Outpost, Thunderhead Bay, and home." / After `HUSH_HOME`: "Your grandpa called me Bartholomew. I might let people do that again." |
| **Trailer Voice (Vincent)** (a voice from the speakers; talk to the speaker box) | "IN A WORLD... where a Pathfinder talks to a speaker box..." / "I narrate. It's not a choice. It's a calling." / After `MAR_REEL`: "I've never narrated a happy ending before. I'm going to need lozenges." |
| **Popcorn Pete** (Concessions: Ink Shop) | "Popcorn, Reel Ink, Lantern Oil! The three food groups!" / "Butter? On the popcorn, sure. On the Ink? I've tried. Don't." |
| **Nurse Velvet** (the Green Room: Healing Inn) | "Rest up, stars. Your Echoes will be camera-ready in a jiffy." / "Lantern refilled too. Free of charge. Nobody should face the dark on empty." |
| **Jumpy Jen** (by the popcorn machine) | See MAR-E05. "AAAH! Oh. You again. Hi. AAAH. Sorry. Reflex." |
| **Usher Mortimer** (red carpet) | "Please keep your voices down. The movies are sleeping." / "The Tower gate wants a full ticket. Four stubs. No exceptions. Not even for owls." |
| **Kid, Ruby** | "My mom says the Boogeyman isn't real. Then we moved up here. Now she says he's 'mostly nice.'" |
| **Old Film Critic, Mr. Thornbury** | "Two stars. Too dark. Not enough endings." / After `TRUE_END_DONE`: "Five stars. Wept openly. Do not quote me." |
| **Grandpa Wren** (after `HUSH_HOME`, by the Ferry) | "Eddie's up in the Tower, fixing reels. Hush keeps stealing his pen. Ha!" / Bond checker works here too: "That Echo loves you like warm bread loves butter." |
| **Edmund** (Projection Booth, after `EDMUND_FREE`) | "I restore one scene a day now. With a red pen that writes instead of crosses out." / "Hush says hello. Hush says hello a lot." |
| **Sage** (after `MAR_REEL`, at the Booth window) | "Plot twist: I'm a little jealous of a forty-year-old owl friendship. Don't tell Lexa." |

### Camp Blackwater
| NPC | Lines |
|---|---|
| **Scout Calloway** | See MAR-C1 and MAR-E03. "Stay in the light, camper." |
| **Junior Counselor Dex** | "I'm a junior counselor! I've never left the cabin! The bears are scary! I'm very proud of my lanyard!" |
| **Camp Cook Bertha** | "Mystery stew tonight. The mystery is that it's actually pretty good." |
| **Kid camper, Toast** | "I'm not scared of the masked bear. I'm scared of the swim test." |
| **Lifeguard Rory** | "No swimming after dark. Something big lives in the lake. Also we have no lifeguards at night. That's me. I'm asleep." |
| **Canoe Instructor Wade** | "If you see a hand come out of the lake, high-five it. They like that." |
| **Camp Ghost-Story Girl, Opal** | "Wanna hear a scary story? Once upon a time, someone left their towel on the dock. ALL NIGHT." |
| **Craft Hut Lady** | "Make a friendship bracelet for your Echo! It's good for Bond. And for wrists." |

### Dreamlane Suburbs
| NPC | Lines |
|---|---|
| **Wendell** | See MAR-S01. After: "I slept eight whole hours! I dreamed about pancakes!" |
| **Mrs. Pillowby** (tip-giver) | See MAR-S01 tips. "Shh. Everyone's dreaming. Step softly, dear." |
| **Sleepwalking Mr. Dunmore** | "Zzz... the meeting's... in the bathtub... zzz..." |
| **Paperboy Teddy** | "I deliver newspapers to dreams. The headlines are always weird. Today's says: FISH ELECTED MAYOR." |
| **Insomniac Grandpa Amos** | "Haven't slept since the seal shut. I've read every book on this street. Twice. The phone book was the best." |
| **Kid in a tent, Ivy** | "My closet door opens at night by itself. Then my Napcoon comes out and tucks me in. It's fine." |
| **Gossip, Mrs. Yarrow** | "They say the biggest bed on the street has something under it. I say it's dust bunnies. BIG dust bunnies." |

### Dollhouse Manor
| NPC | Lines |
|---|---|
| **Madame Marionette** | See MAR-C2. After: "Tea at midnight, darling. The dolls insist. Wear something nice." |
| **Butler Pembrook** | "I dust the dolls. They dust me back. Nobody asked them to." |
| **Doll-repair girl, Clementine** | "If your Echo's sad, give it attention. Dolls fall apart when nobody plays. So do people." |
| **A talking Dollypop** | "...!" *(It waves. Then it is facing you from a different shelf. Then another one.)* |
| **Maid Hortensia** | "The dolls rearranged the parlor again. Honestly? It looks better." |
| **Toy soldier collector, Mr. Brass** | "Madame has the dolls. I have the soldiers. They march at night. Badly. Out of step." |

### Carnival of Grins
| NPC | Lines |
|---|---|
| **Pip** (balloon clown) | See MAR-S02. "Don't look at my face. AAAH. I looked at my own face again." |
| **Fortune Teller Zinnia** (tip-giver) | See MAR-S02 tips. "Cross my palm with a coin, dear. Or a cookie. Mostly cookies." |
| **Ring-Toss Barker, Lou** | "Step right up! Win a prize! The prizes are haunted! Step right up!" |
| **Ferris Wheel Operator, Gus** | "Wheel's been stuck at the top for forty years. Eh. Great view." |
| **Cotton Candy Kid, Mo** | "It's blue cotton candy. It glows. I've eaten nine. I can see sounds." |
| **Funhouse Mirror Guy** | "Every mirror shows you a little scarier. The last one shows you a little braver. Nobody gets to the last one." |
| **Strongman Bruno** | "I'm the strongest man in the carnival! I'm also very scared of the storm drains. Both things." |

### Static Video & the Old Well
| NPC | Lines |
|---|---|
| **Professor Static** | See MAR-C3, MAR-S03. "Rule number twelve: popcorn goes in the bowl, not the VCR." |
| **Regular customer, Gloria** | "I've rented the same tape every day for forty years. Today I'm trying a new one. I'm so nervous." |
| **Well-keeper, Old Mossman** | "Don't lean over the Well. You'll see your reflection. Then you'll see someone ELSE'S. Then you'll scream. Then it'll wave." |
| **Teen clerk, Jules** | "Horror section? Everything's the horror section. We're in the sky over a haunted ocean." |
| **Kid, Nell** | "I wished in the Well for a pony. A ghost jellyfish came out. Close enough." |
| **TV repairman, Hank** | "Every TV up here shows static. I fixed one once. It showed a ghost waving. I put the static back." |

### The Old Farmhouse & Cornfield
| NPC | Lines |
|---|---|
| **Grandma Mabel Furrow** | See MAR-S05. "Boo! Hee hee. Got ya again." |
| **Farmhand Otis** (Rev Up tutor) | See MAR-E04. "Easy, easy. They're just singing." |
| **Scarecrow (real person in costume), Barney** | "I'm not a scarecrow. I'm a guy. I've just been standing here a while. The crows respect me." |
| **Lost corn-maze kid, Penny** | "I've been in the maze since Tuesday. Which Tuesday? Yes." |
| **Chicken keeper, Ida** | "The chickens aren't scared of the motor-tusk boars. The boars are scared of the chickens." |
| **Hayride driver, Earl** | "Hayride! Spooky hayride! The spooky part is my driving." |

### The Puzzle Works
| NPC | Lines |
|---|---|
| **Tickit** (on its trike) | "*Ding ding.*" *(It plays a tape: "Let us play a little game. Mwa. Ha. Ha.")* |
| **Factory janitor, Mr. Gears** | "Confetti. Confetti everywhere. Forty years of confetti. I'm the real victim here." |
| **Puzzle fan, Riddle Rhonda** | "I've done all five rooms 300 times. I still say 'a janitor' to the keyboard riddle. He IS a janitor! He has keys!" |
| **Nervous contestant, Marcus** | "Is the mattress trapdoor real? It's real. It's so comfy. I've been on it all day." |
| **Clockmaker, Ms. Tock** | "Every clock in here runs ten minutes slow. That's the scariest thing in the building." |

### Ring Road Cul-de-sac
| NPC | Lines |
|---|---|
| **Operator Dot** | See MAR-M04, MAR-E02. "Number please!" |
| **Neighbor with a hose, Mr. Fenwick** | "Every phone on this street rings at midnight. I unplugged mine. It still rang. I plugged it back in out of respect." |
| **Babysitter, Carla** | "I babysit here every night. The kids are asleep. The phone's ringing. This is the most normal night I've ever had." |
| **Paper-route kid, Benji** | "House 13 is the dark one. Nobody delivers there. I throw the paper and run." / After `HUSH_HOME`: "House 13's lights are on! I delivered! An owl said thanks!" |
| **Gossip, Mrs. Ambrose** | "That nice old man with the owl? I heard he used to be a VILLAIN. With a CAPE. No, a SUIT. Very nice suit." |
| **Kid with a tin-can phone, Tilly** | "I'm calling my friend across the street. She's not answering. She's a mailbox." |

### Hilltop Haunted House
| NPC | Lines |
|---|---|
| **Roxanne** (Spooky Squad) | See MAR-S06. "Never. Split. Up." |
| **Toby** | "Okay, but what if we split up into TWO groups of— no. No. I hear it." |
| **Groundskeeper Silas** | "House breathes in, house breathes out. Don't be in the doorway when it sneezes." |
| **Ghost-hunter, Professor Wisp** | "My meter beeps when ghosts are near. It's been beeping for eleven years. I'm getting a new meter." |
| **Kid, Hazel** | "My Creaklet's a doghouse. It growls when the door creaks. It IS the door." |

### Deadmart Mall
| NPC | Lines |
|---|---|
| **Bonnie Graves** | See MAR-C4, MAR-S08. "Aim low. Stay calm. Shop local." |
| **Mall shopkeeper (Shamblebun)** | "...Grrr-reetings." *(It hands you a coupon. Shop: Hats, Snacks, Lantern Oil.)* |
| **Mall walker, Gladys** | "Twelve laps a day for forty years. The horde joined me last week. They're slow. I lap 'em." |
| **Food court kid, Dash** | "The pretzel place is open! The pretzels are forty years old! They're perfect!" |
| **Security guard, Officer Lyle** | "I'm off duty. I've been off duty for forty years. Nobody told me to go back on." |
| **Arcade attendant, Kenji** | "The zombie bunnies are really good at the claw machine. They just want hugs. From plushies." |

### The Arctic Outpost Set
| NPC | Lines |
|---|---|
| **Dr. Kestrel** | See MAR-S04. "Say something only you would say." |
| **Radio operator, Sven** | "Outpost 7 to anyone. Outpost 7 to anyone. ...It's lonely. Wanna talk about dogs?" |
| **Cook, Big Lou** | "Hot cocoa? Wait. Are you you? Okay. Hot cocoa." |
| **Sled-dog trainer, Anya** | "My Husklings are good dogs. Mostly dogs. Sometimes a little bit flower." |
| **Actor in a parka, Rex** | "I was hired to stand in the snow and look worried. I'm still looking worried. Nobody said 'cut.'" |

### Thunderhead Bay
| NPC | Lines |
|---|---|
| **Lifeguard Marlo Pike** | See MAR-P. "Swim between the flags. The cloud-flags. They float." |
| **Mayor Shoreham** | "Beaches are open! Clouds are safe! That fin is a decorative statue!" |
| **Gaffer Mullins** (old fisherman) | "Fifty years in the clouds. Seen a lot. Still not used to the shark." |
| **Surfer kid, Kai** | "Cloud-surfing's the best. You fall off, you just... bounce. Then you fall off again." |
| **Ice-cream vendor, Sunny** | "Storm flavor, lightning flavor, or vanilla. Vanilla's the scariest. Nobody orders it." |
| **Storm-watcher, Ms. Cirrus** | "Thunderstorms most nights here. A Cloudjaw that levels up in one goes electric. I've seen it. Woo!" |

### Route trainers (rope bridges and cable cars)
| Trainer | Team | Before | Defeat |
|---|---|---|---|
| **Scream Queen Becca** | Shriekmask Lv 62 | "I've screamed in forty movies! Listen to THIS one!" | "That was my disappointed scream." |
| **Stunt Double Mack** | Grizzlemask Lv 61, Revhog Lv 61 | "I do my own falls! That's literally my job!" | "Ow. Professionally, ow." |
| **Makeup Artist Fay** | Cracklette Lv 61, Gourdghast Lv 62 | "Every monster up here? Rubber masks and paint. Mostly mine." | "Hold still. You've got a little winning on your face." |
| **Boom Mic Operator Stan** | Ringeye Lv 63 | "Quiet on the bridge! I'm recording the wind!" | "Got your victory on tape. Great sound." |
| **Extra #7, Lorna** | Hordelings Lv 60, Dozeclaw Lv 61 | "I'm Background Zombie Number Seven! I have no lines! This is my big chance!" | "...That WAS my line. I'm so happy." |
| **Horror Buff Theo** | Wellwisp Lv 62, Spookshack Lv 62 | "Rule thirteen: the cable car always stops halfway. Let's battle while we wait." | "Rule fourteen: the hero always wins. I hate rule fourteen." |
| **Cable Car Conductor Ruth** | Balloonatic Lv 63, Splitwolf Lv 63 | "Tickets, please! No ticket? Battle fare!" | "Fare paid. Enjoy the ride. Don't look down. It's clouds." |
| **Director Wannabe Felix** | Gearsqueak Lv 62, Mimicur Lv 63, Chainsnout Lv 64 | "ACTION!" | "CUT! ...That was perfect. Print it." |

---

## 11. The true ending

### MAR-M09: "The Last Page"
**Type:** Main (true ending)
**Where:** Prologue Village, the hill above the village (where the seal opened 40 years ago)   **Trigger:** The Lorebook glows when `PACTS = 14`. Grandpa calls: "Sprout, the Lorebook's lit up like an oven. Come home."   **Needs:** `PACTS = 14`, `HUSH_HOME`, `MAR_SHARD`
**Reward:** **Quillion** joins (Lv 70). The Lorebook's seventh tab is complete. The subtitle is now *The Seven Realms* everywhere. Sets `QUILLION_JOINED`, `TRUE_END_DONE`

> *(Night. The hill above Prologue Village. Everyone is here: Grandpa Wren, Edmund with Hush on his shoulder, Professor Inkwell, Sage, Lexa. A picnic blanket. A basket of Grandpa's rolls.)*
> **PROFESSOR INKWELL:** Fourteen Pacts! Fourteen! Do you know how many Pathfinders have done that?
> **PROFESSOR INKWELL:** Footnote! None! The answer is none! I checked every book. I asked the shelves.
> **SAGE:** She really did ask the shelves. They said "no comment."
> **GRANDPA WREN:** This is the spot, Eddie. Remember? Forty years ago. Right here.
> **EDMUND:** I remember. We had cold cocoa and one sleeping bag between us.
> **GRANDPA WREN:** And YOU hogged it.
> **EDMUND:** I absolutely did.
> *(The Lorebook in {PLAYER}'s bag starts to glow. It floats out by itself and falls open. It flips past every tab, every Echo, every Realm... to the very last page.)*
> *(The last page is blank. Then a line of ink appears on it, as if someone invisible is writing. Then another. Then the ink rises off the page.)*
> **TRAILER VOICE:** IN A WORLD... where every story... began with ONE...
> **LEXA:** ...Who is that voice?
> **SAGE:** That's Vincent. He came down on the Ferry. He wanted to narrate this one.
> *(The ink swirls into a great feathered serpent-bird made of book pages and ink, with a giant quill for a crest and seven colored tail feathers. It coils above the hill, huge and gentle, under the stars.)*
> **QUILLION:** ...
> **QUILLION:** So. You are the one who read all the way to the end.
> **QUILLION:** I am Quillion. I wrote the first stories. And I left the last page blank.
> **QUILLION:** I sealed the scary stories because no one was brave enough to finish them.
> **QUILLION:** I should have trusted you all more. Stories are braver than their writers think.
> **QUILLION:** Edmund. I am sorry. The seal took your friend. I did not know she was there.
> **EDMUND:** ...She waited. And I didn't. We both had a lot of growing up to do.
> **HUSH:** Hoo.
> **QUILLION:** Fourteen Sovereigns walk with you. Every Realm's best and worst, side by side.
> **QUILLION:** Now, one last Trial. Every rule of every story, all at once. Show me you know them all.
> **{PLAYER} chooses:**
> - "Let's write it." → **QUILLION:** "Then pick up your pen, Pathfinder."
> - "Can I eat a roll first?" → **GRANDPA WREN:** "That's my sprout! Here. Rye not?" *(The player eats a roll. Full HP restored.)* **QUILLION:** "...Then pick up your pen."
> **BATTLE (Origin Trial):** Quillion Lv 80
> **Trial rule:** every 2 turns, one Realm's rule switches on (and the previous one switches off), in a random order:
> - **Sakuraden:** Comeback. Moves used under 25% HP get a big boost.
> - **Capeworth:** Alignment. Quillion's Redemption bar appears; Cape and Radiant moves fill it and lower its Defense.
> - **Toonvale:** Outline. Your team's outline starts to erase (a timer); keep attacking to redraw it.
> - **Pantheos:** Offering. You may skip a turn to offer an item for a stat boost.
> - **Respawn Reach:** Extra Life. The first Echo to faint on each side respawns at 1 HP.
> - **Hollowmere:** Evidence. Quillion is blurry: your moves miss until you "photograph" it with the Lens (use the Lorebook command) once.
> - **Midnight Marquee:** Survive the Night. Lights out; your lead gets Fear unless your Lantern has oil.
> **QUILLION (at half HP):** Yes. YES. This is what a story is. Everything at once, and you, holding on.
> **QUILLION (if you lose):** The pen is still in your hand. Begin again. Every great story has a second draft.
> **QUILLION (if you win):** ...Beautiful.
> *(Quillion coils down until its great inky head rests in front of {PLAYER}. The Lorebook floats between them, open to the last page. A quill made of light appears in {PLAYER}'s hand.)*
> **QUILLION:** I wrote the beginning. You walked the middle. Now write the end.
> **QUILLION:** Not for me. For them. Every story deserves an epilogue.

**The Epilogue (the player writes it).** Each choice is written onto the Lorebook's last page in the player's handwriting, then plays as a short scene. All choices are happy; they just change the flavor.

> **QUILLION:** First. The old baker and the man in the white suit. What happens to them?
> **{PLAYER} writes:**
> - "They bake bread together every Sunday." → *(Scene A)*
> - "They go on one more adventure." → *(Scene B)*

> *(Scene A: the Rise & Shine bakery, morning. Grandpa kneads dough. Edmund, in an apron over his white suit, burns the toast. Hush sits on the cash register and hoots every time the bell rings.)*
> **GRANDPA WREN:** Eddie, that's charcoal.
> **EDMUND:** It's toast with a strong point of view.
> **GRANDPA WREN:** Forty years and you still can't make toast. Some things never change. Thank goodness.
> *(Scene B: the hill, dawn. Grandpa and Edmund in old Pathfinder coats, packs on their backs, Hush on Edmund's hat.)*
> **GRANDPA WREN:** One more Realm, Eddie. Just the two of us. Like old times.
> **EDMUND:** Like old times. But this time, I'll carry the sleeping bag.
> **GRANDPA WREN:** And the bakery?
> **EDMUND:** Your grandchild's friend has a sister who's very good at keeping things in order.
> **GRANDPA WREN:** Lexa? Running my bakery? She'll alphabetize the muffins. ...Perfect.

> *(Either scene ends with Edmund's line:)*
> **EDMUND:** I'm going to visit every Admin. Kage, Null, Smudge, Oblivia, Undo, Shush. Say sorry properly.
> **EDMUND:** Shush is afraid of the dark. I'm going to bring him a Lantern. I know exactly how he feels.

> **QUILLION:** Next. The rival. The one who thought their story was boring.
> **{PLAYER} writes:**
> - "Sage becomes a Night Master." → *(Scene C)*
> - "Sage writes their own Lorebook." → *(Scene D)*

> *(Scene C: the Lobby. A new sign by the Ticket Booth: NIGHT MASTER SAGE: THE PLOT TWIST STUB.)*
> **SAGE:** Plot twist! Miss Matinee says the Marquee needs a fifth Night Master. Guess who.
> **SAGE:** I'm gonna teach kids the rules. Never split up. Stay in the light. And your story's not boring.
> **SAGE:** That last one's not a horror rule. It's MY rule.
> *(Scene D: the Library-Lab. Sage holds a brand-new Lorebook. On its cover, in pen: SAGE'S STORY. VOLUME ONE.)*
> **SAGE:** The Professor says I can write my own. Every Realm I go to, I write it down. My way.
> **SAGE:** Lexa's gonna be in chapter one. You're gonna be in every chapter. Obviously.
> **SAGE:** It's not boring. It's mine.

> *(Either scene continues:)*
> **LEXA:** Sage. ...I'm proud of you.
> **SAGE:** ...Can you say that again? Slower? Into the Pageturner? I want to make it my ringtone.
> **LEXA:** No. *(She smiles. A real one. Sage stares at it like it's a rare Echo.)*
> **LEXA:** I saw that red light once and closed the curtains. You two climbed right into it.
> **LEXA:** I've been the Champion so long I forgot it's allowed to be scared. Thank you both for reminding me.
> **LEXA:** Rematch at the Anthology, Sage. Whenever you're ready. I won't go easy. That's how I say I love you.

> **QUILLION:** And the Professor. The one who found you a starter and lost a page.
> **{PLAYER} writes:**
> - "The Professor makes a new map of all seven Realms." → *(Scene E)*
> - "The Professor finally organizes her shelves." → *(Scene F)*

> *(Scene E: the Library-Lab. The Index Page, restored, glows on the wall. The Professor adds a seventh corner to it with a fresh quill.)*
> **PROFESSOR INKWELL:** There! Seven Realms! The first complete map since... ever! Footnote! FOOTNOTE!
> **PROFESSOR INKWELL:** I'm putting your name in the corner. Small. Well. Medium. Fine, big.
> *(Scene F: the Library-Lab. Every shelf is perfectly sorted. The Professor stands in the middle, looking lost.)*
> **PROFESSOR INKWELL:** It's perfect. I can't find anything. I hate it.
> *(She pulls one book out and puts it back crooked. She sighs, happy.)*
> **PROFESSOR INKWELL:** Better. Footnote: a library should look like somebody loves it.

> **QUILLION:** And the seventh Realm? The stories that were too scary to finish?
> **{PLAYER} writes:**
> - "Every scary story gets its ending." → *(Scene G)*

> *(Scene G: a montage. The Marquee islands at sunrise. At Camp Blackwater, the masked bear roasts a perfect marshmallow at last. At Dollhouse Manor, Madame Marionette plays tea party on the floor with her dolls. At Static Video, Professor Static watches a second half and cries. At Deadmart, the horde holds a grand opening. On the Tower roof, Lastlight's lantern catches the first light of the sun, and Bogeyreign, in its shadow, finally sits down to rest.)*
> **TRAILER VOICE:** And every story... that was too scary to finish... got its ending.
> **TRAILER VOICE:** Not because the scary part went away. Because somebody stayed for the end.

> **QUILLION:** One more. The last line. Yours.
> **{PLAYER} writes (the player types a short last line, up to 40 characters; default: "And the story kept going.")**
> *(The words glow on the page. Quillion reads them out loud.)*
> **QUILLION:** "{LAST_LINE}"
> **QUILLION:** ...Yes. That is a good ending. The best endings are only the start of the next page.
> **QUILLION:** Every story leaves an echo. You have left the loudest one of all.
> **QUILLION:** May I come with you? I have written for a very long time. I would like to read for a while.
> **{PLAYER} chooses:**
> - "Of course." → *(Quillion shrinks down, pages folding, into a size that fits on {PLAYER}'s shoulder. Then it slips into the Lorebook.)*
> - "Only if you help with homework." → **QUILLION:** "...I wrote the alphabet. I believe I can manage." *(Same.)*
> **{PLAYER} made a bond with QUILLION!** *(Quillion joins at Lv 70.)*
> **GRANDPA WREN:** Well. My grandchild just befriended the author of everything.
> **GRANDPA WREN:** I'm so proud I could burst like an overproofed loaf.
> **EDMUND:** You'd say that about anything.
> **GRANDPA WREN:** I would NOT. I'd only say it about the important things. And sourdough.
> *(Hush hops onto {PLAYER}'s head, then {STARTER} leaps up beside it, and everyone laughs. Sage pulls out the Pageturner for a picture. Lexa almost smiles. Then she does.)*
> **SAGE:** Everybody say "plot twist!"
> **EVERYONE:** PLOT TWIST!
> *(Flash. The picture becomes the last page of the Lorebook. The title screen changes for this save file: the seventh tail feather is lit, and the subtitle reads: TALEBORN: THE SEVEN REALMS.)*
> **TRAILER VOICE:** THE END.
> **TRAILER VOICE:** ...?
> **GRANDPA WREN:** It's never the end, Vincent. It's just a fresh loaf. Goodnight, sprout.

*(Credits roll over the Lorebook's pages: every Echo the player Inscribed, then every person they met. After the credits: the player wakes up in their bed in Prologue Village. Grandpa is calling from downstairs: "Breakfast! Eddie burned the toast again!")*

**Result:** Quillion joins at Lv 70 (with **Epilogue Form** in battle once it reaches Lv 80 or when all 14 Sovereigns have been in the party at least once). Sets `QUILLION_JOINED`, `TRUE_END_DONE`. The epilogue choices are saved as `EPI_ELDERS` (A/B), `EPI_SAGE` (C/D), `EPI_PROF` (E/F) and `LAST_LINE`. Post-true-ending: Edmund's bakery visits on Sundays, Night Master Sage (if C), weekly Night Master rematches at Lv 75, and Quillion's Trial replayable as an exhibition.

---

## 12. Evolution checklist

| Echo | Requirement | Where/how in this file (mission ID) |
|---|---|---|
| Campcub → Lakelurk | Level 18 | Wild at Camp Blackwater; tutorial catch (MAR-M02) |
| Lakelurk → Grizzlemask | Level up at Camp Blackwater lake | Landmark: the lake and dock (MAR-C1, explained in MAR-E03) |
| Grizzlemask → Unstoppabear | Faint 5 times | Scout's Sequel Counter (MAR-E03) |
| Unstoppabear → Sequelbear | Lv 55 on a Friday night | Calendar: Miss Matinee (MAR-E01), Scout (MAR-E03) |
| Napcoon → Dozeclaw | Level 16 | Wild in Dreamlane |
| Dozeclaw → Nightmaroon | Level up while another party member is Asleep | Mrs. Pillowby's tip (MAR-S01) |
| Nightmaroon → Dreamslash | Lv 34 at midnight | Calendar: midnight (MAR-E01), Mrs. Pillowby (MAR-S01) |
| Dreamslash → Slumberfiend | **Broken Music Box** | Side quest "Lullaby Lane" (MAR-S01) |
| Dollypop → Cracklette | Level 15 | Wild in Dollhouse Manor |
| Cracklette → Porcelurk | Low Bond (unhappy) | Madame Marionette explains (MAR-C2) |
| Porcelurk → Marionix | Lv 32 at midnight | Calendar (MAR-E01), Madame (MAR-C2) |
| Marionix → Dollmother | Lv 52 inside Dollhouse Manor | Landmark: the Manor (MAR-C2) |
| Croakle → Balloonatic | Level 15 | Wild at the Carnival |
| Balloonatic → Grinmire | Level up holding **3 Red Balloons** | Side quest "Three Red Balloons" (MAR-S02) |
| Grinmire → Carnivoad | Level up at the Carnival of Grins at night | Landmark; Zinnia's tip (MAR-S02) |
| Carnivoad → Bigtopor | Lv 54, 27 in-game days after its last Ascension | 27-day timer: Miss Matinee (MAR-E01), Zinnia (MAR-S02) |
| Fuzzlet → Wellwisp | Level 16 | Wild near Static Video |
| Wellwisp → Tapehaunt | Level up next to the Old Well | Landmark: the Old Well (MAR-C3, MAR-S03) |
| Tapehaunt → Screencrawl | Use a **Cursed Tape**, then wait 7 in-game days | Side quest "Late Fees" (MAR-S03); 7-day timer (MAR-E01) |
| Screencrawl → Broadcurse | Level 52 | Level |
| Sawlet → Revhog | Level 17 | Wild at the Farmhouse |
| Revhog → Chainsnout | Level up at the Old Farmhouse | Landmark; Farmhand Otis (MAR-E04) |
| Chainsnout → Leatherhide | Use **Rev Up** 30 times | Move tutor and counter: Farmhand Otis (MAR-E04) |
| Leatherhide → Sawtusk | Level 50 | Level |
| Tickit → Gearsqueak | Solve 5 trap puzzles in The Puzzle Works | "Puzzle Time!" (MAR-S07), `MAR_PUZZLES`; gift Tickit there |
| Gearsqueak → Trapwheel | Level 30 | Level |
| Trapwheel → Puzzlecage | **Rusty Key** | Reward from The Puzzle Works (MAR-S07) |
| Puzzlecage → Gamewright | Level 52 | Level |
| Dialhoot → Ringeye | Level 15 | Wild on Ring Road; Operator Dot (MAR-E02) |
| Ringeye → Shriekmask | **10 phone calls** with it in the party | Party Line: Operator Dot (MAR-E02); Marquee contacts call daily (Section 9) |
| Shriekmask → Phantomcaller | Win on the very first turn 10 times | Jumpy Jen's counter (MAR-E05) |
| Phantomcaller → Lastcall | Level 50 | Level |
| Creaklet → Spookshack | Level 16 | Wild at the Hilltop Haunted House |
| Spookshack → Hauntstead | Level up with 3 Spirit types in the party | Spooky Squad tip (MAR-S06); Haunt Bell helps find Spirit types |
| Hauntstead → Poltermanor | Lv 34 at midnight | Calendar (MAR-E01), Miles (MAR-S06) |
| Poltermanor → Mansionmaw | Level 52 | Level |
| Shamblebun → Hordelings | Level 15 | Gift Shamblebun (MAR-S08) or wild at Deadmart |
| Hordelings → Swarmbun | Level up with another Shamblebun-line in the party | Bonnie explains, gift Shamblebun (MAR-S08) |
| Swarmbun → Mallhorde | Level up in Deadmart Mall | Landmark: the Mall (MAR-C4, MAR-S08) |
| Mallhorde → Apocalypsebun | Level 52 | Level |
| Huskling → Mimicur | Lv 18 in snow | Arctic Outpost Set (always snowing; MAR-S04, MAR-E01 forecast) |
| Mimicur → Splitwolf | Level up holding a **Mimic Seed** | Side quest "Something in the Greenhouse" (MAR-S04) |
| Splitwolf → Thingamajig | Level up at the Arctic Outpost set | Landmark; Dr. Kestrel (MAR-S04) |
| Thingamajig → Assimilatrix | Level 50 | Level |
| Jackolette → Gourdghast | Level 15 | Wild in the Cornfield |
| Gourdghast → Cornstalker | Level up in the Cornfield at dusk | Landmark; Grandma Mabel (MAR-S05) |
| Cornstalker → Hollowhead | **Jack-o'-Lantern Candle** | Side quest "Light the Harvest" (MAR-S05) |
| Hollowhead → Harvest King | Lv 50 on Halloween night (Oct 31) | Calendar: Miss Matinee (MAR-E01), Grandma Mabel (MAR-S05) |
| Finlet → Stormfin | Level 30 | Paragon Egg (MAR-P) |
| Stormfin → Cloudjaw | Level 45 | Level |
| Cloudjaw → Voltjaw | Level up during a thunderstorm in the sky | Thunderhead Bay storms (MAR-P); forecast (MAR-E01); Ms. Cirrus |
| Voltjaw → Skymegalodon | Level 70 | Level |
| Lastlight | Pact: 4 Stubs + Sunrise Crest, "Until Sunrise" | MAR-T1 |
| Bogeyreign | Pact: 4 Stubs + Every-Mask Crest, "Every Mask" | MAR-T2 |
| Lastlight / Bogeyreign Awakened forms | Both Pacts made, both in the party | MAR-T2 result |
| Quillion | All 14 Pacts | MAR-M09 |

**Landmarks on the Marquee map:** Camp Blackwater lake, the Old Well, the Old Farmhouse, the Carnival of Grins (at night), Dollhouse Manor, Deadmart Mall, the Arctic Outpost set (snow), the Cornfield (at dusk), and Thunderhead Bay (thunderstorms). Each one shows a small film-reel icon on the map once found.

**Calendar (Miss Matinee, MAR-E01):** Friday night (Unstoppabear), midnight (Nightmaroon, Porcelurk, Hauntstead), Halloween (Hollowhead), the 7-day Cursed Tape timer (Tapehaunt), the 27-day timer (Carnivoad), and the storm/snow forecast.

---

## 13. Notes for other files

**New key items:** Lantern, Lantern Oil, Reel Ink (already in the design), Camp Whistle, Hush's Ticket, the Final Reel, Midnight Taleshard (+ its Taleshard Echo), Sunrise Crest, Every-Mask Crest, Sleep Mask, Carnival Pass, Thermal Scarf, Corn Maze Map, Mall Gift Card.
**New held items:** Rag Ribbon (Spirit +20%), Static Coil (Volt +20%), Survivor's Kit (cures status once per battle), Haunt Bell (Spirit +10%, more wild Spirit types).
**Evolution items (for `09`):** Broken Music Box, 3 Red Balloons, Cursed Tape, Mimic Seed, Jack-o'-Lantern Candle, Rusty Key. Move: Rev Up (Farmhand Otis). Move disc: Lantern Flare.
**Roster reading used here:** the "Evolves by" column on each row is how *that* stage Ascends into the next (matches Kipkip Lv 14 → Kiyaru). So the Broken Music Box evolves Dreamslash, the balloons Balloonatic, the Cursed Tape Tapehaunt, the Rusty Key Trapwheel, the Mimic Seed Mimicur, the Candle Cornstalker, and the 10 calls Ringeye.
**New NPCs:** Captain Bartholomew Gloam (Night Ferry), Vincent the Trailer Voice, Miss Tilly Matinee (calendar), Operator Dot, Jumpy Jen, Farmhand Otis, Popcorn Pete, Nurse Velvet, plus island NPCs above.
**New flags:** `STUBS`, `MAR_STUB_1-4`, `MAR_REEL`, `EDMUND_FREE`, `HUSH_HOME`, `MAR_SHARD`, `PACTS`, `PACT_LASTLIGHT`, `PACT_BOGEYREIGN`, `QUILLION_JOINED`, `TRUE_END_DONE`, `MAR_CALLS`, `MAR_PUZZLES`, `TAPE_DAY`, `CARNI_DAY`, `EPI_ELDERS`, `EPI_SAGE`, `EPI_PROF`, `LAST_LINE`. Every other Realm file should add 1 to `PACTS` per Sovereign Pact.
**Backstory detail other files should match:** Hush flew up toward a ringing phone when the seal flickered open for one stormy night 40 years ago, while young Edmund and Wren camped on the hill above Prologue Village. Miss Matinee still had Hush's kid-written ticket ("HUSH + EDMUND. ADMIT TWO"). Edmund speaks in crossed-out corrections until he is freed in MAR-M06, then speaks plainly. Edmund's red pen now restores scenes.
**For `01`:** Lexa gives the Night Ferry Ticket; Sage stows away on the first Ferry ride (MAR-M01). Grandpa rides the Ferry up in MAR-M07. The true ending (MAR-M09) plays on the hill above Prologue Village.

---

## 14. The Expanded Marquee: new Echoes, NPCs, quests and gear

This section adds the **50 new Echo families** from the Marquee expansion (`tools/expansion/marquee.py`, rows 1348 to 1521 in `ROSTER.md`) to the story. It adds six new **film sets** (islands), new NPCs, 29 side quests, 11 evolution quests, an optional 5-quest arc ("The Lost Trailers") tied to Edmund's story, and a new system: wearable gear on the Lorebook's **Dress-Up Page** (see 14.7).

Nothing above this section changes. Numbering continues from the quests above: side quests from **MAR-S09**, evolution quests from **MAR-E06**. The optional arc uses **MAR-X01** to **MAR-X05**.

**Voice reminder:** the new sets are old movies, so the locals talk like their era. The silent backlot talks in title cards. The drive-in talks like a 1950s radio ad. The hotel staff are far too polite. The video store clerks are tired. Same rules as the rest of the Marquee: spooky-fun, nobody gets hurt, every monster is an Echo who wants to be in a good story.

---

### 14.1 The new film sets

**The Backlot Tram.** After `MAR_ARRIVED`, a striped tram pulls up beside the Lobby's Ticket Booth. It runs on a rail of film that loops through the clouds. **Tram Conductor Lulu Spoke** runs it (see 14.4). All six new sets open with the tram, so the new Echoes can be found before, during or after the Night Masters, in any order.

| Film set | What it is | How you get there | Key stuff |
|---|---|---|---|
| **The Silent Backlot** | A sepia, black-and-white studio lot. No sound at all, only piano music. Dialogue appears on title cards. Its stages: the **Crooked Town** (painted, tilted streets and a showman's tent), the **Staircase Stage**, the **Tomb Stage**, the **Opera Stage**, the **Lab Stage** with **Gaslight Street**, and the **Moor Stage** (a foggy heath with one bent tree) | Backlot Tram, stop 1 | Ada Flicker's projection shack (Silent Reels). Director Crank. Organist Marguerite. Dr. Fennimore. Landmarks: the Grand Staircase, the Tomb, the Opera Organ |
| **The Starlite Drive-In** | A 1950s drive-in theater on a desert mesa of red cloud-sand. A giant screen, rows of parked cars, a neon snack bar on roller skates, the **Shiver Theater** (a little indoor cinema with buzzing seats), and the **Old Mesa Mine** beneath it | Backlot Tram, stop 2 | Buck Starling's double features. Carhop Dolly. Colonel Sandoval's tally board. Landmarks: the Big Screen, the Mesa (sandy), the Mine (cave) |
| **Graylight Point** | A foggy fishing village on a cloud-cliff with a tall lighthouse. A cove with a sea cave (**Coffin Cove**), a reed-choked **Lantern Lagoon**, a little seaside schoolhouse with a jungle gym, and the Graylight Aquarium | Backlot Tram, stop 3, or a new Night Ferry stop | Keeper Abner Wick. Dr. Coral Vance (aquarium trades). Landmarks: the Lighthouse, the Lagoon. Fog every night |
| **The Snowdrift Grand Hotel** | A grand mountain hotel snowed in on a frozen cloud next to the Arctic Outpost Set. Long carpeted halls, a ballroom, a hedge maze buried in snow, a typewriter in the writing room that types by itself | Backlot Tram, stop 4, or a cable car from the Arctic Outpost Set | Concierge Hearthstone. The Larkspur bellhops. Grandmother Setsu. Toymaker Nils. Always snowing. Landmarks: the Hedge Maze, the Writing Room |
| **Vault Video** | A huge, dark, 1980s video superstore that never closes. Eight genre aisles, a kids' corner with picture books, a back room sealed with red tape, a security monitor wall | Backlot Tram, stop 5, or a rope bridge from Static Video | Manager Desmond Blockley (the genre reels). Juno Kessler. Mrs. Beatrix Fold. Landmark: the Monitor Wall |
| **Camp Lost Pines** | A second, much deeper woods set: a backwoods fishing camp with two cabins, a ranger tower, tents, and the **Stickwood** (pines hung with little twig figures) | Backlot Tram, stop 6, or a trail from Camp Blackwater | The Mossgrove brothers. Documentarian Reggie Lens. Landmarks: the Ranger Tower, the Stickwood (forest) |

**New spots on old islands:**
| Spot | Island | What it is |
|---|---|---|
| **Hilltop Graveyard** | Hilltop Haunted House | A misty graveyard and a small marble mortuary behind the mansion. Counts as a graveyard and a dark place |
| **The Cold Room** | Hilltop Haunted House | A bedroom where your breath steams. Counts as a cold place |
| **The Portrait Gallery** | Hilltop Haunted House | A long hall of paintings. One painting has a cat in it that moves |
| **Dreamlane High** | Dreamlane Suburbs | The school at the end of the street. A gym decorated for a prom that never ends |
| **Dreamlane Elementary** | Dreamlane Suburbs | A schoolyard where the children all move at the same time |
| **House 9** | Ring Road Cul-de-sac | The house with the creaky stairs and the sulky cat. Every door upstairs is a little bit open |
| **The Tomato Patch** | The Old Farmhouse | Grandma Mabel's vegetable patch. The tomatoes roll |
| **the Wax Hall of Stars** | Deadmart Mall | A wax museum attraction on the second floor |
| **Curio Corner and Vine & Sons Florist** | Deadmart Mall | A dusty curio shop and a flower shop with a very big plant in the window |
| **The Funhouse Beehive** | Carnival of Grins | A mirror booth behind the mirror maze, buzzing softly |

### 14.2 New place and time rules

These words appear in many Ascension methods. The game checks them like this:

| Word in the method | What counts in the Marquee |
|---|---|
| **Dark place** | Any Marquee island at night with your Lantern **off**; and always: the Tomb Stage, the Old Mesa Mine, Coffin Cove, House 13, the Hilltop Graveyard, the Old Well, the Splicing Room. Outside the Marquee: caves and Hollowmere at night |
| **Sandy place** | The Starlite Drive-In mesa, Thunderhead Bay's beach. Outside: any desert or beach map |
| **Cave** | The Old Mesa Mine, Coffin Cove. Outside: any cave map |
| **Cold place** | The Arctic Outpost Set, the Snowdrift Grand Hotel, the Hilltop Cold Room. Outside: any snow map |
| **In snow** | The Arctic Outpost Set, the Snowdrift Grand Hotel (always snowing) |
| **Forest** | Camp Blackwater's woods, Camp Lost Pines, the Stickwood |
| **Graveyard** | The Hilltop Graveyard |
| **Fog or rain** | Graylight Point at night (always foggy), Thunderhead Bay in a storm, any rain |
| **Clear sky** | The Starlite Drive-In at night when the forecast says clear (most nights; Miss Matinee shows it) |
| **In a house** | Any of the 12 Marquee houses below |
| **Blood moon** | The full-moon night of each moon cycle, **seen from any Marquee island**. The red moon swells and the Lobby sign glows red. (Elsewhere it is just a full moon.) Miss Matinee's calendar marks it |
| **Daytime, not bright sunlight** | Any Marquee daytime (the "matinee" light is soft gold, never bright), or any indoor map by day, or a cloudy day elsewhere |
| **3 AM** | 3:00 to 3:59 on the in-game clock |
| **Your birthday** | The date you tell Miss Matinee in MAR-E06 (default: the day you started your save) |

**The 12 Marquee houses** (for Croakchild and Stairsulk, see MAR-E13): Wendell's house and the Big House (Dreamlane), Dollhouse Manor, House 9 and House 13 (Ring Road; House 13 only after `HUSH_HOME`), the Hilltop Haunted House, the Old Farmhouse, Grandma Setsu's cottage (Snowdrift Grand Hotel grounds), the Lighthouse keeper's cottage (Graylight Point), the Mossgrove cabin (Camp Lost Pines), the Crooked Town showman's house (Silent Backlot), and Sir Lionel's little wax cottage display in the Wax Hall of Stars (Deadmart; you shrink to go in, it counts).

**New counters** shown on each Echo's summary page (like the Sequel Counter): battles won, battles won without moving first, battles won without sound moves, Fear hits taken while it is on the field, treats eaten, 1-HP comebacks, faint-and-revive loops today, nights with the Lantern out in Lost Pines, steps in the party, and moves used this battle.

**Sound moves** (for Hushear): Shriek, Howl, Organ Dirge, Name Call, Mirror Call, Showstopper, Roar of the Crowd, Buzz Saw Hum, Ring Ring, Lullaby, and any move with a music-note icon.
**Fear moves** (for Tinglepede): any move that can cause Fear (all Dread and Fright moves with the Fear tag, plus Jump Scare and Boo!). A move counts when it **hits Tinglepede's side of the field**, even if it targets a partner.

---

### 14.3 Where to find the 50 new families

"First stage" is the Seedling. Some later stages also appear wild at higher levels (noted). Levels follow the Marquee's post-game range (wild Lv 55 to 75).

| # | Family (first stage) | Type | Where it first appears | How | Lv |
|---|---|---|---|---|---|
| 1 | **Gauntmole** | Fright/Shadow | Silent Backlot, Staircase Stage | Night only. Its shadow shows on the wall before it does | 55-60 |
| 2 | **Squidcount** | Fright/Tide | Graylight Point, Coffin Cove (sea cave) | Rises from a shell-coffin at night. Capelagic appears Lv 62+ | 55-62 |
| 3 | **Wrapkit** | Fright/Stone | Silent Backlot, Tomb Stage | Always (dark place). Chases you, very slowly | 56-60 |
| 4 | **Glassprig** | Fright/Mind | Silent Backlot, Lab Stage | Invisible: only its floating goggles show. Easy to see with the 3D Glasses | 56-61 |
| 5 | **Moonpup** | Fright | Silent Backlot, Moor Stage | Night. More often on a full moon | 55-60 |
| 6 | **Gillotl** | Fright/Tide | Graylight Point, Lantern Lagoon | Surf the lagoon. Shy: it swims away if you run | 56-62 |
| 7 | **Maskwhit** | Fright/Mind | Silent Backlot, under the Opera Stage | Gift from Organist Marguerite (MAR-S15), then wild in the cellars | 58 (gift), 58-62 |
| 8 | **Tonicub** | Mind | Silent Backlot, Gaslight Street | Daytime only. Also gift in MAR-S13 | 55-60 |
| 9 | **Napsloth** | Fright/Mind | Silent Backlot, the showman's tent in the Crooked Town | First one is in the cabinet (MAR-S09); then wild in the Crooked Town at night | 55-60 |
| 10 | **Mudwarden** | Stone/Fright | Silent Backlot, Crooked Town riverbank | One-time encounter: write the glowing word (MAR-S11). Respawns after MAR-X05 | 65 |
| 11 | **Antomic** | Venom/Volt | Starlite Drive-In, the Mesa | Sandy place. Swarms of 3 in the tall cloud-grass | 55-60 |
| 12 | **Gloopling** | Venom | Starlite Drive-In, under parked cars | Night. Grows into Oozeplop near the snack bar (wild Lv 62+) | 55-62 |
| 13 | **Buzzlet** | Fright/Volt | Starlite Drive-In, the projection booth roof | Buzzes around the projector light at night | 56-60 |
| 14 | **Pearlmouse** | Brawl | Starlite Drive-In, the Mesa | Clear nights only, near the crater | 55-60 |
| 15 | **Podling** | Verdant/Mind | Dreamlane Suburbs, front gardens | Daytime. It sits in flowerbeds pretending to be a cabbage | 55-60 |
| 16 | **Webbadune** | Venom/Stone | Starlite Drive-In, the Mesa | Sandy place. Chases you | 56-61 |
| 17 | **Tinglepede** | Fright/Volt | Starlite Drive-In, the Shiver Theater seats | Sit in a seat that buzzes | 56-60 |
| 18 | **Peeperier** | Spirit/Mind | Hilltop Haunted House, every room | Only visible with Ghost Glasses or the 3D Glasses on | 56-62 |
| 19 | **Waxolotl** | Blaze/Fright | Deadmart Mall, the Wax Hall of Stars | Pretends to be a wax figure. It blinks | 56-60 |
| 20 | **Pantherin** | Shadow | Silent Backlot, Gaslight Street | Night. Only its shadow walks beside you at first | 55-60 |
| 21 | **Perchcrow** | Gale/Fright | Graylight Point, the schoolhouse jungle gym | Daytime. More gather every time you pass | 55-60 |
| 22 | **Lambsight** | Mind/Fright | Dreamlane Elementary schoolyard | Always in groups of 3 that move together | 56-61 |
| 23 | **Cygnelle** | Mind | Dreamlane High gym | Night. Also gift in MAR-S25 | 55-60 |
| 24 | **Twinhog** | Frost/Fright | Snowdrift Grand Hotel halls | Always in pairs (double battle) | 55-60 |
| 25 | **Fogcrab** | Tide/Spirit | Graylight Point beach and docks | Fog (every night) | 55-61 |
| 26 | **Chromadil** | Metal/Fright | Hilltop Graveyard, the mortuary halls | Rolls down halls at you. Hide in an alcove or battle | 56-61 |
| 27 | **Fenderbug** | Metal/Fright | Starlite Drive-In, back row of cars | Its headlights switch on when you walk past | 56-60 |
| 28 | **Minemole** | Stone/Fright | Starlite Drive-In, Old Mesa Mine | Cave. Its headlamp bobs in the dark | 55-60 |
| 29 | **Mirrorbee** | Fright/Mind | Carnival of Grins, the Funhouse Beehive | Say "buzz" to a mirror 5 times (a prompt). Or wild there at night | 56-60 |
| 30 | **Glidget** | Toon | Deadmart Mall, Curio Corner | Gift only (MAR-S29). Breeding gives more | 55 |
| 31 | **Burrowl** | Stone/Fright | Starlite Drive-In, the Mesa | Sandy place. Hunts by sound: running makes it come; walking doesn't | 55-60 |
| 32 | **Mallowpup** | Toon/Fright | Carnival of Grins, the parade route | Daytime. Bounces along behind the parade float | 55-60 |
| 33 | **Afterbug** | Spirit/Toon | Hilltop Haunted House, the attic model town | Appears if you say its name 3 times at the attic model (a prompt) | 56-60 |
| 34 | **Snapsprout** | Verdant/Toon | Deadmart Mall, Vine & Sons Florist | Sings at you from a pot. Also wild in the Arctic greenhouse | 55-60 |
| 35 | **Tomatumble** | Verdant/Toon | The Old Farmhouse, Tomato Patch | Daytime. Rolls in groups of 3 | 55-59 |
| 36 | **Croakchild** | Spirit/Fright | Ring Road, House 9 | Night. On the stairs, under the covers, in the closet | 56-61 |
| 37 | **Screenmoth** | Pixel/Spirit | Vault Video, the monitor wall | Night. It flutters out of a screen | 55-60 |
| 38 | **Snowvixen** | Frost/Spirit | Snowdrift Grand Hotel grounds | Snow at night. It vanishes if you stare (walk away, then turn back) | 56-61 |
| 39 | **Portrapuss** | Toon/Spirit | Hilltop Haunted House, Portrait Gallery | One-time encounter after MAR-S26. Respawns weekly | 64 |
| 40 | **Twigfawn** | Verdant/Fright | Camp Lost Pines, the Stickwood | Forest at night | 55-60 |
| 41 | **Nightlens** | Pixel/Spirit | Ring Road Cul-de-sac, porches | Night. Mounted on porch rails, blinking | 55-60 |
| 42 | **Seelemur** | Mind | Hilltop Haunted House, the Cold Room | Always. Sits staring at an empty chair | 55-60 |
| 43 | **Trailsnail** | Shadow/Fright | Camp Lost Pines trail; also any rope bridge at night | It walks toward you. Always. Slowly | 55-60 |
| 44 | **Hushear** | Stone/Fright | The Old Farmhouse, the far cornfield | Only appears if you **walk** (no running). Night | 56-61 |
| 45 | **Loopossum** | Fright | Dreamlane Suburbs, the birthday house | Night. Also gift in MAR-S27 | 55-60 |
| 46 | **Woodchum** | Verdant/Brawl | Camp Lost Pines, near the cabins | Daytime. Friendly: it walks up to you | 55-60 |
| 47 | **Stubbit** | Fright | Vault Video, every aisle; the Lobby's carpet | Always. Hides in popcorn buckets | 55-60 |
| 48 | **Popagloom** | Fright/Shadow | Vault Video, the kids' corner | Night, inside a book on the floor | 56-60 |
| 49 | **Saucermanta** | Gale/Fright | Starlite Drive-In sky, the one cloud that never moves | One-time encounter (MAR-S20). Respawns after MAR-X05 | 66 |
| 50 | **Belljingle** | Frost/Dread | Snowdrift Grand Hotel grounds | Snow. More common in December | 55-60 |

**Higher stages in the wild** (Lv 63 to 72): Staircreep (Staircase Stage, midnight), Capelagic (Coffin Cove), Tombpaw (Tomb Stage), Howlhide (Moor Stage, full moon), Formigant and Mesaweb (the Mesa), Oozeplop (snack bar), Flockrow (Graylight Point), Quakeworm (the Mesa), Feedleaf (florist back room), Pursuell (rope bridges), Hedgemaze (hotel hedge maze), Blizzarine (hotel grounds), Stickstag (Stickwood). Final stages and split stages are never wild.

**Catching rules:** the Final Girl rule (MAR-M02) applies to every new Echo with Fright in its type. Echoes without Fright (Tonicub, Pantherin, Podling, Pearlmouse, Glidget, Seelemur and others) can be Inked normally. Reel Ink works on all of them.

---

### 14.4 New NPCs

Every name below is new. Each has a verbal habit, so they sound like someone. Quest IDs show where they matter most. Trainers on the new sets use **Lv 60 to 68**, a little above the old route trainers (Lv 58 to 66). The arc boss uses Lv 74 to 78. All are post-game, so they don't scale with Stubs.

#### The cast
| NPC | Who they are | Where | Personality and habit | Sample line | Quests |
|---|---|---|---|---|---|
| **Tram Conductor Lulu Spoke** | Runs the Backlot Tram | The Lobby, the tram | Cheerful, rings her bell between sentences, calls everything a "stop" | "Ding! Next stop: the scary part! Ding! Mind your elbows!" | All sets |
| **Wardrobe Mistress Constance Hem** | Keeps the Marquee's costume racks | The Green Room's new Dressing Room | Pins in her mouth, talks through them, judges outfits kindly | "Mmf. Hold still. A hero needs a costume. Even a scared one." | MAR-S09, gear |
| **Understudy Ophelia Wings** | Knows every part in every movie; teaches moves | The Lobby, by the stage curtain | Eager, always "ready to step in," quotes her own fake reviews | "I know your lines. I know your Echo's lines. I know the CURTAIN'S lines." | MAR-E11 |
| **Snip** | A living scrap of cut film with scissor-blade ears, born from the Projectionist's leftover red ink | Everywhere (MAR-X arc) | Speaks only in short words and *snip* sounds. Copies what it saw Edmund do | "Snip. Snip! ...Snip?" | MAR-X01 to X05 |
| **Ada Flicker** | Silent-film projectionist who hand-cranks her projector | Silent Backlot, the projection shack | Counts in crank turns, hums the piano music | "Crank, crank. Every picture needs a hand on the handle." | MAR-S10, S11 |
| **Director Ignatius Crank** | Silent-film director with a megaphone and riding boots | Silent Backlot, the Crooked Town | Can't speak out loud on the lot, so his lines show as title cards | "[TITLE CARD: YOU! YES, YOU! YOU HAVE A FACE FOR PICTURES!]" | MAR-S10 |
| **Showman Barnaby Somnus** | Keeper of the cabinet in the showman's tent | Silent Backlot, the Crooked Town | Yawns mid-sentence, says "behold" a lot | "Behold! The Sleeper! He has not woken in... *yawn* ...ages." | MAR-S10 |
| **Organist Marguerite Pell** | Plays the great organ under the Opera Stage | Silent Backlot, the opera cellars | Sings half her lines, very dramatic, very lonely | "La la LAAA. Oh. A visitor. Nobody visits the cellar. ♪Nobody♪." | MAR-S16 |
| **Dr. Hollis Fennimore** | A gentle doctor with a green bottle and a blue bottle | Silent Backlot, the Lab Stage | Apologizes constantly, then apologizes for apologizing | "Terribly sorry. Sorry. I do that. Sorry about that too." | MAR-S14 |
| **Dr. Ramona Dustbury** | An archaeologist (an actress playing one) | Silent Backlot, the Tomb Stage | Bossy and brave, breaks every rule she states | "Rule one: never read the scroll aloud. I read it aloud. Twice." | MAR-S13 |
| **Old Gideon Hale** | A shepherd on the foggy moor | Silent Backlot, the Moor Stage | Slow, kind, speaks in weather | "Moon's coming up fat tonight. Fat moons make for hard choices." | MAR-S15 |
| **Clarence Vane** | A stand-in actor nobody can see. Only his hat floats | Silent Backlot, the Lab Stage | Polite, waves (you can tell by the hat), teaches Vanishing Act | "I'm right here. No, here. The hat. Follow the hat." | MAR-E11 |
| **Odile Noir** | A café singer on Gaslight Street | Silent Backlot, Gaslight Street | Smoky voice, talks about shadows like old friends | "Every shadow on this street has a cat in it, chéri. Look closer." | Tip (Pantherin) |
| **Buck Starling** | Owner and projectionist of the drive-in | Starlite Drive-In, the booth | Talks like a 1950s radio ad. Calls everyone "folks" | "Folks! Tonight! TWO features! ONE low price! ZERO refunds!" | MAR-S19, X02 |
| **Carhop Dolly Swift** | Roller-skating waitress at the snack bar | Starlite Drive-In, snack bar | Talks very fast, never stops skating | "Order up! Hurry up! Shake a leg, the sauce gets cold!" | MAR-S22 |
| **Colonel Myrtle Sandoval** | An army officer who studies the desert ants | Starlite Drive-In, her jeep | Barks orders, keeps a tally board of everything | "Tally, Pathfinder! Thirty wins! I want THIRTY marks on that board!" | MAR-E08 |
| **Prospector Earlene Dunn** | A desert handywoman who listens to the ground | Starlite Drive-In, the Mesa | Talks in a whisper, puts her ear on rocks | "Shh. Hear that? No? That's the scary part. It's quiet." | MAR-E08 |
| **Mechanic Roz Tread** | Runs the drive-in's body shop | Starlite Drive-In, back lot | Grease on her nose, loves "self-healing" cars | "Dents? Pfft. My cars fix their own dents. Mostly out of spite." | MAR-E10 |
| **Percival Buzzwell** | Showman of the Shiver Theater | Starlite Drive-In, the Shiver Theater | A gimmick king. Shouts "SCREAM!" at random | "Ladies, gents, and Echoes! When the lights go out... SCREAM!" | MAR-E07 |
| **Professor Gwendolyn Crater** | A space scientist who tracks meteors | Starlite Drive-In, the crater rim | Measures everything in "feet" and gets louder with bigger numbers | "Ten feet tall? Interesting. Twenty? FASCINATING. Fifty?! RUN!" | MAR-S20 |
| **Dusty Orbit** | A kid who watches the sky with a toy telescope | Starlite Drive-In, the car roofs | Never looks straight at anything, always out of the corner of an eye | "Don't look at the cloud. Look NEXT to the cloud. That's the trick." | MAR-S21 |
| **Miner Hap Hollister** | The last miner in the Old Mesa Mine | Starlite Drive-In, the Mine | Hums love songs, can't remember the words | "♪Hm-hm-hmm, be my... something...♪ Oh! Watch your head, kid." | MAR-S32 |
| **Keeper Abner Wick** | Lighthouse keeper | Graylight Point, the lighthouse | Gruff, speaks in sailor's rules, rings a bell when nervous | "Rule of the light: you keep it lit. Even when nobody's watching." | MAR-S18 |
| **Dr. Coral Vance** | Runs the little Graylight Aquarium | Graylight Point, the aquarium | Earnest scientist, talks to the fish, feels guilty a lot | "I just wanted people to SEE them. Was that wrong? Don't answer." | MAR-S17 |
| **Miss Annabel Perch** | Teacher at the seaside schoolhouse | Graylight Point, the schoolhouse | Calm, counts birds the way teachers count kids | "One, two, three... forty... I'll need a bigger seating chart." | MAR-S18 (tip) |
| **Harbormaster Elspeth Marsh** | Keeps the dock log | Graylight Point, the docks | Reads every line from a logbook | "Logbook says: fog at eight. Ghost ship at nine. Tea at ten." | Tip (Fogcrab) |
| **Countess Wilhelmina Tidewater** | An actress who has played the vampire countess 300 times | Graylight Point, Coffin Cove | Grand, sleepy, says "daaarling" and "the night is young" | "The night is young, daaarling. I, however, need a nap. In my coffin." | Tip (Squidcount) |
| **Concierge Aldous Hearthstone** | Head of the Snowdrift Grand Hotel | Snowdrift Grand Hotel, the front desk | Far too polite. Ends lines with "and do enjoy your stay" | "Your room is ready. It has always been ready. Do enjoy your stay." | MAR-S23 |
| **Jasper and Juniper Larkspur** | Brother and sister bellhops | Snowdrift Grand Hotel, the halls | They finish each other's sentences | **JASPER:** "Luggage, sir or—" **JUNIPER:** "—ma'am or Echo?" | MAR-S23 |
| **Grandmother Setsu** | A storyteller in a snowy cottage on the hotel grounds | Snowdrift Grand Hotel grounds | Speaks slowly, ends with "and that is a true story, probably" | "The snow keeps every promise. People forget theirs." | MAR-S24 |
| **Toymaker Nils Bellweather** | A jolly toymaker snowed in at the hotel | Snowdrift Grand Hotel, the gift shop | Laughs "ho" once, never three times. Keeps a "Nice List" and a "Working On It List" | "Ho. Just the one. Three is trademarked by somebody bigger." | MAR-S25 |
| **Novelist Hester Inkley** | A writer stuck in the hotel writing room | Snowdrift Grand Hotel, the Writing Room | Can't finish a sentence; the typewriter finishes them for her | "I came here to write the scariest... the scariest..." *(clack clack)* | Tip (Twinhog) |
| **Manager Desmond Blockley** | Night manager of Vault Video | Vault Video, the counter | Tired, flat voice, secretly loves every movie | "Welcome to Vault Video. We never close. I have never slept." | MAR-E15 |
| **Juno Kessler** | A teen who hasn't left the back room in "a while" | Vault Video, the red-tape back room | Types while talking, says "lol" out loud | "lol. Hi. Don't open that door. lol. Seriously." | MAR-S31 |
| **Mrs. Beatrix Fold** | Leads story time in the kids' corner | Vault Video, the kids' corner | A whispery librarian voice, turns pages for drama | "Story time. Sit. And whatever you do... don't let it in. Page turn." | MAR-S33 |
| **Burl and Otto Mossgrove** | Two big friendly backwoods buddies on a fishing trip | Camp Lost Pines, their cabin | Burl talks, Otto nods. Both apologize to everyone | **BURL:** "We're real sorry about the noise. That was a fish. A big one." | MAR-S29 |
| **Chaz and Kimberly** | Teen campers who scare easily and gossip faster | Camp Lost Pines, the tents | They tell each rumor bigger than the last | **CHAZ:** "I heard the cabin guys eat CANOES." **KIMBERLY:** "Whole canoes." | MAR-S29 |
| **Documentarian Reggie Lens** | A filmmaker who only sees the world through his camera | Camp Lost Pines, the Stickwood | Narrates himself, shaky voice, "this is fine" | "Day three. Reggie here. Still lost. This is fine. This is footage." | MAR-E14 |
| **Daisy Swale** | A shy student at Dreamlane High with a Cygnelle | Dreamlane High gym | Whispers, then shouts by accident when nervous | "I wasn't going to come to the prom. THE PROM. Sorry. Loud." | MAR-S26 |
| **DJ Sparkle Tran** | The prom DJ | Dreamlane High gym | Talks in song intros | "This one goes out to everybody hiding by the punch bowl!" | MAR-S26 |
| **Mr. Percy Quinn** | Substitute teacher at Dreamlane Elementary | Dreamlane Elementary | Nervous, wears earmuffs ("they think very loudly") | "Class, please stop thinking in unison. It's unsettling. Thank you." | Tip (Lambsight) |
| **Tess Daybreak** | A girl living the same birthday over and over | Dreamlane, the birthday house | Tired, sarcastic, eats cake for breakfast every day | "Happy birthday to me. Again. Again. Again." | MAR-S28 |
| **Rusty Furrow** | Grandma Mabel's grandnephew | The Old Farmhouse, the Tomato Patch | Overexcited about vegetables | "They ROLL! The tomatoes ROLL! Nobody believes me!" | Tip (Tomatumble) |
| **Agnes and Tobiah Stillwater** | A mother and son who live on the quietest farm | The Old Farmhouse, the far cornfield | Whisper, use hand signs, laugh without sound | **AGNES:** *(whispering)* "Shh. Out here, quiet is how we say hello." | MAR-E09 |
| **Dr. Zebulon Peep** | A spectacle-maker who sells "ghost glasses" | Hilltop Haunted House, the gate | Peers through four pairs of glasses at once | "Hm. Hm-hm. You've got a ghost on your shoulder. No. That's lint." | MAR-E16 |
| **Ottoline Ash** | The graveyard keeper | Hilltop Graveyard | Cheerful about tombstones, polishes them while chatting | "Lovely evening for a stroll among the stones. Mind the silver ball." | Tip (Chromadil) |
| **Mr. Ambrose Lark** | An old gentleman in a sepia suit who hosts the Hilltop | Hilltop Haunted House, the parlor | Warm, old-fashioned, never touches anything | "Welcome, welcome. Do sit. I'd take your coat, but I'm all thumbs." | MAR-S27 |
| **Ms. Delphine Waite** | An afterlife "caseworker" with a clipboard in the attic | Hilltop Haunted House, the attic | Bored, stamps papers, everything takes "forever" | "Take a number. You're number... nine hundred billion. Have a seat." | MAR-E11 |
| **Honoria Glass** | Beekeeper of the Funhouse Beehive | Carnival of Grins | Buzzes on her S's. Never looks in mirrors | "Ssssay it five timesss. No more. No lesss. Then ssstep back." | MAR-E11 |
| **Marshall Puffington** | Captain of the parade float | Carnival of Grins, the parade route | Relentlessly positive, very squishy hugs | "Think of something nice! Nicer! NICER! There! Feel that?!" | MAR-E11 |
| **Petunia Vine** | Runs Vine & Sons Florist (there are no sons, only the plant) | Deadmart Mall | Sweet, nervous, keeps feeding the plant "just one more" | "It's not hungry. It's growing. There's a difference. Is there?" | MAR-E12 |
| **Sir Lionel Tallow** | Wax sculptor of the Wax Hall of Stars | Deadmart Mall | Speaks in a hush, very proud, polishes noses | "Every figure, my own hands. Every one. Except that one. That one MOVED." | Tip (Waxolotl) |
| **Mrs. Philippa Thimble** | Owner of Curio Corner | Deadmart Mall | Strict about rules, soft about everything else | "I don't sell him. I trust him to someone. There's a difference." | MAR-S30 |
| **Bernadette Pruitt** | House-sitter of House 9 | Ring Road Cul-de-sac | Brave until a stair creaks | "I'm fine. I've been fine for days. *creak* AAH. Fine." | MAR-E13 |
| **Gordon Haskell** | A dad who put cameras on every porch | Ring Road Cul-de-sac | Rewinds footage for anyone who'll watch | "Look, 3:07 AM. The door opens. By itself! ...Okay, it was the cat." | Tip (Nightlens) |
| **Nurse Velvet** (existing) | Healer in the Green Room | The Lobby | New: rents a velvet coffin bed for "beauty rest," and checks Bond | "Coffin's freshly fluffed, star. Beauty rest. One night. Lid optional." | MAR-E06 |

#### New trainers on the film sets
| Trainer | Where | Team | Before | Defeat |
|---|---|---|---|---|
| **Scream Queen Cora Shrill** | Lobby stage (MAR-S35) | Shivermaw Lv 64, Promswan Lv 64, Hivegleam Lv 65 | "Forty movies. Forty screams. Want to hear number forty-one?" | "That was a GOOD scream. Yours, I mean." |
| **Scream Queen Marisol Vega** | Lobby stage (MAR-S35) | Howlhide Lv 64, Arianight Lv 65, Mistclaw Lv 65 | "I scream in three octaves. Pick one." | "Beaten in all three." |
| **Scream Queen Bettina Bloom** | Lobby stage (MAR-S35) | Stalkitten Lv 65, Flockrow Lv 65, Spectacler Lv 66, Clingcurse Lv 66 | "I'm the scream at the very end of the trailer. The big one." | "...That's the trailer for MY loss." |
| **Stunt Double Rocco Fallon** | Silent Backlot rooftops (MAR-S36) | Telepod Lv 64, Tailfinor Lv 64, Quakeworm Lv 65 | "I fall off things for a living. Today I fall off YOU." | "Professionally? That was a great fall." |
| **Prop Master Gert Plinth** | Vault Video stockroom (MAR-S37) | Waxolotl Lv 64, Tallowisp Lv 65, Spherollo Lv 66 | "Every prop in the Marquee? Mine. Every one. Touch nothing." | "Fine. You can touch ONE thing." |
| **Projection Boy Ollie** | Silent Backlot, the shack roof | Gauntmole Lv 60, Staircreep Lv 62 | "Crank, crank! Ada says I can battle if I stop dropping reels." | "Dropped it. The battle, I mean." |
| **Carhop Trixie** | Starlite Drive-In | Oozeplop Lv 61, Formigant Lv 62 | "Two burgers, one battle, hold the pickles!" | "Order cancelled!" |
| **Greaser Duke** | Starlite Drive-In, back row | Fenderbug Lv 62, Mesaweb Lv 63 | "My car's got a mind of its own. So does my comb." | "My hair's still perfect. That's something." |
| **Sky-Watcher Neville** | Starlite Drive-In, crater rim | Buzzlet Lv 61, Towermouse Lv 63, Duplipod Lv 63 | "Something's out there! Probably! Battle while we wait!" | "It wasn't out there. It was in here. My loss." |
| **Fisherman Silas Brine** | Graylight Point docks | Fogcrab Lv 61, Lagoonhand Lv 63, Capelagic Lv 63 | "Fog's thick. Can't see you. Can still battle you." | "Fog lifted. So did my pride." |
| **Bellhop Jasper Larkspur** | Snowdrift Grand Hotel | Twinhog Lv 62, Hedgemaze Lv 64 | "Luggage first, then—" | "—a lovely loss. Do enjoy your stay." |
| **Bellhop Juniper Larkspur** | Snowdrift Grand Hotel | Twinhog Lv 62, Blizzarine Lv 64 | "—then a battle, if you'd—" | "—like. We liked it. Mostly." |
| **Ski Instructor Bjorn** | Snowdrift Grand Hotel grounds | Snowvixen Lv 62, Naughtyhorn Lv 64 | "Knees bent! Lean forward! Battle!" | "You leaned better." |
| **Clerk Nadia** | Vault Video, aisles | Stubwhisp Lv 62, Stubfang Lv 62, Dialupwing Lv 64 | "Be kind. Rewind. Battle." | "I rewound. Still lost." |
| **Night-Vision Nora** | Camp Lost Pines, the Stickwood | Nightlens Lv 61, Tripodeer Lv 63, Stickstag Lv 64 | "I can see you. In green. You look scared." | "Battery's dead. Also my team." |
| **Ranger Holloway** | Camp Lost Pines, the Ranger Tower | Woodchum Lv 62, Cabinchuck Lv 64, Pursuell Lv 64 | "Ranger rules: leave no trace. Except a battle." | "Leave no trace. Of my winning streak." |
| **Prom King Brock** | Dreamlane High gym | Cygnelle Lv 61, Flockmind Lv 63, Partymask Lv 64 | "Every prom needs a king. Every king needs a battle." | "Crown's yours. Sort of. Don't take it, it's rented." |
| **Graveyard Goth Ravenna** | Hilltop Graveyard | Chromadil Lv 62, Spherollo Lv 64, Glimpsur Lv 64 | "I come here to relax. You're making it loud." | "Okay. That was fun. Don't tell anyone I said fun." |
| **Parade Clown Bonbon** | Carnival parade route | Mallowpup Lv 61, Puffsquish Lv 63, Hivegleam Lv 63 | "Honk! Battle! Honk honk!" | "...honk." |

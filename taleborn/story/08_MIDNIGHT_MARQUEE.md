# 08: The Midnight Marquee (post-game) and the True Ending

Realm code: **MAR**. Signature type: **Fright**. Opens when `CREDITS_DONE` is set and the player holds the **Night Ferry Ticket** (from Lexa, in `01`).

This file covers the whole post-game: the Night Ferry, the movie-set islands, the 4 Night Masters, the Projectionist, freeing Edmund, the reunion with Hush, the Midnight Taleshard, the Lastlight and Bogeyreign Pacts, the Finlet Paragon Egg, side and evolution quests, and the true ending with Quillion.

**Voice:** movie-trailer narration ("IN A WORLD..."), locals who know the horror-movie rules and say them out loud, scary-fun. Spooky-sleepover level only: no blood, no wounds, nobody dies. Chainsaws are rumbling motor-tusks, claws are costume claw-tips, "monsters" are actors in rubber masks or Echoes who want to be in a good story. Anything "erased" turns into a blank sketch and can be restored.

---

## 1. Realm overview

**IN A WORLD... above the storm clouds... where the stories too scary to finish were locked away... one Echoweaver buys a ticket.**

Long ago, Quillion sealed the stories people were too scared to finish inside a movie palace above the clouds. They were stopped in the middle, in the scariest scene, and never got their endings. Those stories have been stuck in "the scary part" ever since. The fear that grew up there, with nobody to finish it, became **Bogeyreign**. The light that refused to go out became **Lastlight**.

Forty years ago, the seal flickered open for one stormy night. Young Edmund Blank and young Wren were camping on the hill above Prologue Village. A red light glowed in the clouds, and a phone rang from somewhere up there. Edmund's Dialhoot, **Hush**, flew up toward the ringing, and the seal closed behind it. Bogeyreign has been whispering to Edmund ever since: *"Erase the six Realms, and the seal breaks, and your owl comes home."*

Now the seal is broken. The Marquee is a cluster of floating islands, each one a different scary-movie set, joined by rope bridges, cable cars and the Night Ferry.

### Map
| Place | What it is | How you get there | Key stuff |
|---|---|---|---|
| **The Lobby** | Hub island: a grand old movie-palace foyer floating on a cloud. Red carpet, gold railings, a flickering marquee sign | The Night Ferry docks at the end of the **Red Carpet Pier** (arrival route: wild Echoes, four Challengers) *(Layout rule 2026-11-29: see "Realm layout" at the end of this file.)* | Ticket Booth (Miss Matinee, the calendar), Concessions (Ink Shop), the Green Room (Healing Inn), Operator Dot's switchboard |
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

**Wild Echoes:** Lv 55 to 75 in this design; the game uses Lv 92 to 94 (see the build note in the Realm layout section). Every Marquee Echo line plus a few visitors (Sleuthane fans, stray Mothlets from Hollowmere).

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
Night Masters scale with Ticket Stubs: use the levels shown, then **add +2 to every Echo for each Ticket Stub already held** (so the 4th Night Master you fight is +6). Route trainers use Lv 58 to 66. *In the game the ladder is higher: route Challengers are Lv 95 to 97, and each Ticket Stub held adds +1 (capped at Lv 100), so the last Night Master's ace is Lv 100.*

---

## 2. Main missions, part 1: arrival

### MAR-M01: "Now Boarding"
**Type:** Main
**Where:** Grand Anthology dock, then the Night Ferry, then the Lobby   **Trigger:** After the credits, walk to the Anthology dock at night   **Needs:** `CREDITS_DONE`, Night Ferry Ticket
**Reward:** Lantern, 5 Lantern Oil, 10 Reel Ink, Marquee map. Sets `MAR_ARRIVED`

> *(Midnight. Fog rolls across the Anthology dock. A foghorn blows, low and long.)*
> *(An old airship slides out of the storm clouds. Its balloon is patched velvet. Its lamps glow red.)*
> **TRAILER VOICE:** IN A WORLD... where six Realms thought they were alone...
> **TRAILER VOICE:** ...one Echoweaver... holds a ticket... to the SEVENTH.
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
> **MADAME MARIONETTE:** But treat a Cracklette coldly, and it turns on you. Some Echoweavers do it on purpose.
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
> **BONNIE GRAVES:** Okay, Echoweaver. Ink, Lantern, whatever it takes. Fill in that register.
> *(The player shines the Lantern on the blank register. Sage holds the second light. The checkout fills in with color, beeping and glowing.)*
> *(The bunnies form a perfectly polite line. One by one, they "buy" a hat and shuffle off, happy.)*
> **BONNIE GRAVES:** ...They're queuing. They're the most polite horde I've ever seen.
> **BONNIE GRAVES:** Forty years. I could've just opened a register.
> **SAGE:** Plot twist: the real zombie apocalypse was customer service.
> **BONNIE GRAVES:** I like this one. Okay, Echoweaver. Last Stub. Survivors don't hand 'em out. They make you survive.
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
> **THE PROJECTIONIST:** I see a new face in the seats. A young Echoweaver. With Wren's ~~eyes~~ stubbornness.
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
> **???:** ...What's your favorite spooky story, little Echoweaver?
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
> **THE PROJECTIONIST:** Then I'll cut you too, young Echoweaver. Places, everyone. Quiet on the set.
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
> **BOGEYREIGN (far away):** You have the old man. I have the owl. And the Taleshard. Sleep well, Echoweaver.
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
> **EDMUND:** That's what Pacts are for. Lights up, Echoweaver.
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
> **SCOUT CALLOWAY (on the Pageturner):** You walked the Final Girl home. Kid, that makes you one too. Final Echoweaver.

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


*Built in the game 2026-11-30 (`game/js/eggs3.js`): Thunderhead Bay is a new Night Ferry stop (beach, dunes with wild Echoes, Cloud Surfer Kai and Beach Volley Vera, the lifeguard tower), Mayor Shoreham, Marlo Pike, Gaffer Mullins, the cloud-boat into the storm and the Finlet Egg (6,000 steps); Lexa's cameo waits at the end of the Red Carpet Pier. Cloudjaw ascends after a win at Thunderhead Bay during a storm: every evening and night (6 PM to 6 AM real clock) and all day on odd-numbered dates. The egg system is in `game/js/eggs.js`: eggs ride in the bag, every step on the map warms them, and the hatching scene (wobble, crack, flash) gives a Lv 1 Paragon. Bag > Paragon Notes lists every egg quest and how far each egg has to go.*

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
> **ROXANNE:** Oh good, an Echoweaver. Tell him. Tell him the rule.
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
> **THE GAMEWRIGHT (recording):** Greetings, Echoweaver. Let us play a little game. Mwa. Ha. Ha.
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
| **Trailer Voice (Vincent)** (a voice from the speakers; talk to the speaker box) | "IN A WORLD... where an Echoweaver talks to a speaker box..." / "I narrate. It's not a choice. It's a calling." / After `MAR_REEL`: "I've never narrated a happy ending before. I'm going to need lozenges." |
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
> **PROFESSOR INKWELL:** Fourteen Pacts! Fourteen! Do you know how many Echoweavers have done that?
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
> - "Let's write it." → **QUILLION:** "Then pick up your pen, Echoweaver."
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
> *(Scene B: the hill, dawn. Grandpa and Edmund in old Echoweaver coats, packs on their backs, Hush on Edmund's hat.)*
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
| Campcub → Lakelurk | Level 17 | Wild at Camp Blackwater; tutorial catch (MAR-M02) |
| Lakelurk → Grizzlemask | Level up at Camp Blackwater lake | Landmark: the lake and dock (MAR-C1, explained in MAR-E03) |
| Grizzlemask → Unstoppabear | Faint 5 times | Scout's Sequel Counter (MAR-E03) |
| Unstoppabear → Sequelbear | Lv 52 on a Friday night | Calendar: Miss Matinee (MAR-E01), Scout (MAR-E03) |
| Napcoon → Dozeclaw | Level 18 | Wild in Dreamlane |
| Dozeclaw → Nightmaroon | Level up while another party member is Asleep | Mrs. Pillowby's tip (MAR-S01) |
| Nightmaroon → Dreamslash | Lv 36 at midnight | Calendar: midnight (MAR-E01), Mrs. Pillowby (MAR-S01) |
| Dreamslash → Slumberfiend | **Broken Music Box** | Side quest "Lullaby Lane" (MAR-S01) |
| Dollypop → Cracklette | Level 12 | Wild in Dollhouse Manor |
| Cracklette → Porcelurk | Low Bond (unhappy) | Madame Marionette explains (MAR-C2) |
| Porcelurk → Marionix | Lv 27 at midnight | Calendar (MAR-E01), Madame (MAR-C2) |
| Marionix → Dollmother | Lv 47 inside Dollhouse Manor | Landmark: the Manor (MAR-C2) |
| Croakle → Balloonatic | Level 11 | Wild at the Carnival |
| Balloonatic → Grinmire | Level up holding **3 Red Balloons** | Side quest "Three Red Balloons" (MAR-S02) |
| Grinmire → Carnivoad | Level up at the Carnival of Grins at night | Landmark; Zinnia's tip (MAR-S02) |
| Carnivoad → Bigtopor | Lv 49, 27 in-game days after its last Ascension | 27-day timer: Miss Matinee (MAR-E01), Zinnia (MAR-S02) |
| Fuzzlet → Wellwisp | Level 15 | Wild near Static Video |
| Wellwisp → Tapehaunt | Level up next to the Old Well | Landmark: the Old Well (MAR-C3, MAR-S03) |
| Tapehaunt → Screencrawl | Use a **Cursed Tape**, then wait 7 in-game days | Side quest "Late Fees" (MAR-S03); 7-day timer (MAR-E01) |
| Screencrawl → Broadcurse | Level 49 | Level |
| Sawlet → Revhog | Level 14 | Wild at the Farmhouse |
| Revhog → Chainsnout | Level up at the Old Farmhouse | Landmark; Farmhand Otis (MAR-E04) |
| Chainsnout → Leatherhide | Use **Rev Up** 30 times | Move tutor and counter: Farmhand Otis (MAR-E04) |
| Leatherhide → Sawtusk | Level 45 | Level |
| Tickit → Gearsqueak | Solve 5 trap puzzles in The Puzzle Works | "Puzzle Time!" (MAR-S07), `MAR_PUZZLES`; gift Tickit there |
| Gearsqueak → Trapwheel | Level 26 | Level |
| Trapwheel → Puzzlecage | **Rusty Key** | Reward from The Puzzle Works (MAR-S07) |
| Puzzlecage → Gamewright | Level 48 | Level |
| Dialhoot → Ringeye | Level 11 | Wild on Ring Road; Operator Dot (MAR-E02) |
| Ringeye → Shriekmask | **10 phone calls** with it in the party | Party Line: Operator Dot (MAR-E02); Marquee contacts call daily (Section 9) |
| Shriekmask → Phantomcaller | Win on the very first turn 10 times | Jumpy Jen's counter (MAR-E05) |
| Phantomcaller → Lastcall | Level 44 | Level |
| Creaklet → Spookshack | Level 14 | Wild at the Hilltop Haunted House |
| Spookshack → Hauntstead | Level up with 3 Spirit types in the party | Spooky Squad tip (MAR-S06); Haunt Bell helps find Spirit types |
| Hauntstead → Poltermanor | Lv 32 at midnight | Calendar (MAR-E01), Miles (MAR-S06) |
| Poltermanor → Mansionmaw | Level 50 | Level |
| Shamblebun → Hordelings | Level 17 | Gift Shamblebun (MAR-S08) or wild at Deadmart |
| Hordelings → Swarmbun | Level up with another Shamblebun-line in the party | Bonnie explains, gift Shamblebun (MAR-S08) |
| Swarmbun → Mallhorde | Level up in Deadmart Mall | Landmark: the Mall (MAR-C4, MAR-S08) |
| Mallhorde → Apocalypsebun | Level 56 | Level |
| Huskling → Mimicur | Lv 16 in snow | Arctic Outpost Set (always snowing; MAR-S04, MAR-E01 forecast) |
| Mimicur → Splitwolf | Level up holding a **Mimic Seed** | Side quest "Something in the Greenhouse" (MAR-S04) |
| Splitwolf → Thingamajig | Level up at the Arctic Outpost set | Landmark; Dr. Kestrel (MAR-S04) |
| Thingamajig → Assimilatrix | Level 46 | Level |
| Jackolette → Gourdghast | Level 13 | Wild in the Cornfield |
| Gourdghast → Cornstalker | Level up in the Cornfield at dusk | Landmark; Grandma Mabel (MAR-S05) |
| Cornstalker → Hollowhead | **Jack-o'-Lantern Candle** | Side quest "Light the Harvest" (MAR-S05) |
| Hollowhead → Harvest King | Lv 48 on Halloween night (Oct 31) | Calendar: Miss Matinee (MAR-E01), Grandma Mabel (MAR-S05) |
| Finlet → Stormfin | Level 26 | Paragon Egg (MAR-P) |
| Stormfin → Cloudjaw | Level 39 | Level |
| Cloudjaw → Voltjaw | Level up during a thunderstorm in the sky | Thunderhead Bay storms (MAR-P); forecast (MAR-E01); Ms. Cirrus |
| Voltjaw → Skymegalodon | Level 65 | Level |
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

This section adds the **50 new Echo families** from the Marquee expansion (`tools/expansion/marquee.py`, rows 1348 to 1521 in `ROSTER.md`) to the story. It adds six new **film sets** (islands), new NPCs, 29 side quests, 11 evolution quests, an optional 5-quest arc ("The Lost Trailers") tied to Edmund's story, and a new system: wearable gear on the Lorebook's **Wardrobe** (see 14.7).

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

**The 12 Marquee houses** (for Croakchild and Stairsulk, see MAR-E13): Wendell's house and the Big House (Dreamlane), Dollhouse Manor, House 9 and House 13 (Ring Road; House 13 only after `HUSH_HOME`), the Hilltop Haunted House, the Old Farmhouse, Grandmother Setsu's cottage (Snowdrift Grand Hotel grounds), the Lighthouse keeper's cottage (Graylight Point), the Mossgrove cabin (Camp Lost Pines), the Crooked Town showman's house (Silent Backlot), and Sir Lionel's little wax cottage display in the Wax Hall of Stars (Deadmart; you shrink to go in, it counts).

**New counters** shown on each Echo's summary page (like the Sequel Counter): battles won, battles won without moving first, battles won without sound moves, Fear hits taken while it is on the field, treats eaten, 1-HP comebacks, faint-and-revive loops today, nights with the Lantern out in Lost Pines, steps in the party, and moves used this battle.

**Sound moves** (for Hushear): Shriek, Howl, Organ Dirge, Name Call, Mirror Call, Showstopper, Roar of the Crowd, Buzz Saw Hum, Ring Ring, Lullaby, and any move with a music-note icon.
**Fear moves** (for Tinglepede): any move that can cause Fear (all Dread and Fright moves with the Fear tag, plus Jump Scare and Boo!). A move counts when it **hits Tinglepede's side of the field**, even if it targets a partner.

---

### 14.3 Where to find the 50 new families

"First stage" is the Seedling. Some later stages also appear wild at higher levels (noted). Levels follow the Marquee's post-game range (wild Lv 55 to 75 in this design; the game uses Lv 92 to 94, see the build note in the Realm layout section).

| # | Family (first stage) | Type | Where it first appears | How | Lv |
|---|---|---|---|---|---|
| 1 | **Gauntmole** | Fright/Shadow | Silent Backlot, Staircase Stage | Night only. Its shadow shows on the wall before it does | 55-60 |
| 2 | **Squidcount** | Fright/Tide | Graylight Point, Coffin Cove (sea cave) | Rises from a shell-coffin at night. Capelagic appears Lv 62+ | 55-62 |
| 3 | **Wrapkit** | Fright/Stone | Silent Backlot, Tomb Stage | Always (dark place). Chases you, very slowly | 56-60 |
| 4 | **Glassprig** | Fright/Mind | Silent Backlot, Lab Stage | Invisible: only its floating goggles show. Easy to see with the 3D Glasses | 56-61 |
| 5 | **Moonpup** | Fright | Silent Backlot, Moor Stage | Night. More often on a full moon | 55-60 |
| 6 | **Gillotl** | Fright/Tide | Graylight Point, Lantern Lagoon | Surf the lagoon. Shy: it swims away if you run | 56-62 |
| 7 | **Maskwhit** | Fright/Mind | Silent Backlot, under the Opera Stage | Gift from Organist Marguerite (MAR-S16), then wild in the cellars | 58 (gift), 58-62 |
| 8 | **Tonicub** | Mind | Silent Backlot, Gaslight Street | Daytime only. Also gift in MAR-S14 | 55-60 |
| 9 | **Napsloth** | Fright/Mind | Silent Backlot, the showman's tent in the Crooked Town | First one is in the cabinet (MAR-S10); then wild in the Crooked Town at night | 55-60 |
| 10 | **Mudwarden** | Stone/Fright | Silent Backlot, Crooked Town riverbank | One-time encounter: write the glowing word (MAR-S12). Respawns after MAR-X05 | 65 |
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
| 23 | **Cygnelle** | Mind | Dreamlane High gym | Night. Also gift in MAR-S26 | 55-60 |
| 24 | **Twinhog** | Frost/Fright | Snowdrift Grand Hotel halls | Always in pairs (double battle) | 55-60 |
| 25 | **Fogcrab** | Tide/Spirit | Graylight Point beach and docks | Fog (every night) | 55-61 |
| 26 | **Chromadil** | Metal/Fright | Hilltop Graveyard, the mortuary halls | Rolls down halls at you. Hide in an alcove or battle | 56-61 |
| 27 | **Fenderbug** | Metal/Fright | Starlite Drive-In, back row of cars | Its headlights switch on when you walk past | 56-60 |
| 28 | **Minemole** | Stone/Fright | Starlite Drive-In, Old Mesa Mine | Cave. Its headlamp bobs in the dark | 55-60 |
| 29 | **Mirrorbee** | Fright/Mind | Carnival of Grins, the Funhouse Beehive | Say "buzz" to a mirror 5 times (a prompt). Or wild there at night | 56-60 |
| 30 | **Glidget** | Toon | Deadmart Mall, Curio Corner | Gift only (MAR-S30). Mrs. Thimble trusts you with one more after MAR-X05 | 55 |
| 31 | **Burrowl** | Stone/Fright | Starlite Drive-In, the Mesa | Sandy place. Hunts by sound: running makes it come; walking doesn't | 55-60 |
| 32 | **Mallowpup** | Toon/Fright | Carnival of Grins, the parade route | Daytime. Bounces along behind the parade float | 55-60 |
| 33 | **Afterbug** | Spirit/Toon | Hilltop Haunted House, the attic model town | Appears if you say its name 3 times at the attic model (a prompt) | 56-60 |
| 34 | **Snapsprout** | Verdant/Toon | Deadmart Mall, Vine & Sons Florist | Sings at you from a pot. Also wild in the Arctic greenhouse | 55-60 |
| 35 | **Tomatumble** | Verdant/Toon | The Old Farmhouse, Tomato Patch | Daytime. Rolls in groups of 3 | 55-59 |
| 36 | **Croakchild** | Spirit/Fright | Ring Road, House 9 | Night. On the stairs, under the covers, in the closet | 56-61 |
| 37 | **Screenmoth** | Pixel/Spirit | Vault Video, the monitor wall | Night. It flutters out of a screen | 55-60 |
| 38 | **Snowvixen** | Frost/Spirit | Snowdrift Grand Hotel grounds | Snow at night. It vanishes if you stare (walk away, then turn back) | 56-61 |
| 39 | **Portrapuss** | Toon/Spirit | Hilltop Haunted House, Portrait Gallery | One-time encounter after MAR-S27. Respawns weekly | 64 |
| 40 | **Twigfawn** | Verdant/Fright | Camp Lost Pines, the Stickwood | Forest at night | 55-60 |
| 41 | **Nightlens** | Pixel/Spirit | Ring Road Cul-de-sac, porches | Night. Mounted on porch rails, blinking | 55-60 |
| 42 | **Seelemur** | Mind | Hilltop Haunted House, the Cold Room | Always. Sits staring at an empty chair | 55-60 |
| 43 | **Trailsnail** | Shadow/Fright | Camp Lost Pines trail; also any rope bridge at night | It walks toward you. Always. Slowly | 55-60 |
| 44 | **Hushear** | Stone/Fright | The Old Farmhouse, the far cornfield | Only appears if you **walk** (no running). Night | 56-61 |
| 45 | **Loopossum** | Fright | Dreamlane Suburbs, the birthday house | Night. Also gift in MAR-S28 | 55-60 |
| 46 | **Woodchum** | Verdant/Brawl | Camp Lost Pines, near the cabins | Daytime. Friendly: it walks up to you | 55-60 |
| 47 | **Stubbit** | Fright | Vault Video, every aisle; the Lobby's carpet | Always. Hides in popcorn buckets | 55-60 |
| 48 | **Popagloom** | Fright/Shadow | Vault Video, the kids' corner | Night, inside a book on the floor | 56-60 |
| 49 | **Saucermanta** | Gale/Fright | Starlite Drive-In sky, the one cloud that never moves | One-time encounter (MAR-S21). Respawns after MAR-X05 | 66 |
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
| **Colonel Myrtle Sandoval** | An army officer who studies the desert ants | Starlite Drive-In, her jeep | Barks orders, keeps a tally board of everything | "Tally, Echoweaver! Thirty wins! I want THIRTY marks on that board!" | MAR-E08 |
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
| **Clerk Nadia** | Vault Video, aisles | Stubwhisp Lv 62, Stubfang Lv 62, Dialupwing Lv 64 | "Late fees are scary. I am scarier. Battle!" | "Okay. You win. No late fee." |
| **Night-Vision Nora** | Camp Lost Pines, the Stickwood | Nightlens Lv 61, Tripodeer Lv 63, Stickstag Lv 64 | "I can see you. In green. You look scared." | "Battery's dead. Also my team." |
| **Ranger Holloway** | Camp Lost Pines, the Ranger Tower | Woodchum Lv 62, Cabinchuck Lv 64, Pursuell Lv 64 | "Ranger rules: leave no trace. Except a battle." | "Leave no trace. Of my winning streak." |
| **Prom King Brock** | Dreamlane High gym | Cygnelle Lv 61, Flockmind Lv 63, Partymask Lv 64 | "Every prom needs a king. Every king needs a battle." | "Crown's yours. Sort of. Don't take it, it's rented." |
| **Graveyard Goth Ravenna** | Hilltop Graveyard | Chromadil Lv 62, Spherollo Lv 64, Glimpsur Lv 64 | "I come here to relax. You're making it loud." | "Okay. That was fun. Don't tell anyone I said fun." |
| **Parade Clown Bonbon** | Carnival parade route | Mallowpup Lv 61, Puffsquish Lv 63, Hivegleam Lv 63 | "Honk! Battle! Honk honk!" | "...honk." |

---

### 14.5 New side quests

#### New flags used in 14.5 to 14.8
| Flag | Meaning |
|---|---|
| `MAR_TRAM` | The Backlot Tram is running (set by MAR-S09) |
| `DRESSUP` | The Wardrobe is unlocked |
| `MAR_S09` ... `MAR_S37` | Side quest done |
| `MAR_E06` ... `MAR_E16` | Evolution quest done |
| `MAR_X01` ... `MAR_X05` | Lost Trailers arc step done |
| `MAR_MUD_WORD` | The word you wrote on Mudwarden: `GUARD`, `FRIEND` or `HOME` |
| `MAR_TONIC` | `CALM` or `WILD`: the tonic Dr. Fennimore gave you first |
| `MAR_GIDEON` | `DAWN` or `MOON`: how Gideon's vigil ended |
| `MAR_DUET` | You finished the duet with a Maskwhit-line Echo |
| `MAR_AQUA` | `LOAN` or `FREE`: what Dr. Vance did with her aquarium |
| `MAR_REEL_PICK` | `CLASSIC` or `REMAKE`: Buck Starling's double feature pick |
| `MAR_PROM` | `STOOD` (you stood by Daisy) or `CROWN` (you pushed her to win the crown) |
| `MAR_TWIST` | The Twist Ending event has played |
| `MAR_RUMOR` | You heard the Campfire Rumor |
| `MAR_BURL` | `TRUTH` or `RUMOR`: what you told the campers about the Mossgroves |
| `BIRTHDAY` | The in-game date you chose as your birthday |
| `MAR_HOUSES` | Marquee houses visited (0 to 12) |
| `MAR_SNIP` | `EDMUND` or `VINCENT`: who Snip works for after MAR-X05 |

---

### MAR-S09: "Costume Fitting"
**Type:** Side
**Where:** The Lobby, the Green Room's Dressing Room   **Trigger:** Walk past the tram stop after `MAR_ARRIVED`; Lulu Spoke sends you to the Green Room   **Needs:** `MAR_ARRIVED`
**Reward:** the **Wardrobe** in the Lorebook, a Tram Pass, the plain **Marquee Tee** (no power-up). Sets `DRESSUP`, `MAR_TRAM`, `MAR_S09`

> *(A striped tram rolls up beside the Ticket Booth. Its bell rings. A woman in a conductor's cap leans out.)*
> **LULU SPOKE:** Ding! New tram, new stops, new scary parts! Ding!
> **LULU SPOKE:** Lulu Spoke, conductor. Six film sets out there nobody's visited in forty years.
> **LULU SPOKE:** But I can't let you on dressed like THAT. Ding. Studio rules. Costume first.
> **{PLAYER} chooses:**
> - "What's wrong with my clothes?" → **LULU SPOKE:** "Nothing! They're just not in the movie yet. Ding!"
> - "There are rules about clothes?" → **LULU SPOKE:** "Up here there are rules about EVERYTHING. Green Room. Go!"
> *(Behind the Green Room's beds, a curtain pulls back on a room full of costume racks and a tall mirror lined with bulbs.)*
> **CONSTANCE HEM:** Mmf. Stand there. On the X. No, the other X.
> *(A small woman with a measuring tape around her neck and pins in her mouth circles {PLAYER}.)*
> **CONSTANCE HEM:** Constance Hem. Wardrobe Mistress. Forty years of costumes and no actors to wear them.
> **CONSTANCE HEM:** Every costume in the Marquee remembers its movie. Put one on, and you borrow a little of it.
> **CONSTANCE HEM:** A lifeguard's slicker sees through fog. An usher's cap knows the dark aisles. Mmf.
> **CONSTANCE HEM:** You won't find them on my racks, mind. They wandered off with their movies.
> **CONSTANCE HEM:** Find them out there. Earn them. Then come show me. I'll pin them on your page.
> *(She taps the Lorebook. A new tab appears: a little paper doll of {PLAYER} with six empty outlines.)*
> **{PLAYER} got the DRESS-UP PAGE!**
> **CONSTANCE HEM:** Head, Top, Bottom, Shoes, Accessory, Back. One of each. Mix and match.
> **CONSTANCE HEM:** For today, a plain tee. It does nothing. It's comfortable. Comfort is underrated.
> **{PLAYER} got the MARQUEE TEE!**
> **{STARTER}:** *(It tugs at the tee's sleeve, then sits on the mirror counter, waiting for its own costume.)*
> **CONSTANCE HEM:** No, dear. Echoes are already in costume. They're born in costume. Mmf.
> *(Back at the tram.)*
> **LULU SPOKE:** Ding! Now you look like a movie! Here's your pass. All six stops. All aboard!
> **TRAILER VOICE:** IN A WORLD... where the costumes... are also... the power-ups...
> **LULU SPOKE:** He's going to narrate every stop, isn't he. Ding.

**Result:** the Backlot Tram runs to all six new sets. The Wardrobe is open (rules in 14.7). Constance Hem rewards you with a small speech each time you bring a new piece ("Mmf. That's a costume with a story.").

---

### MAR-S10: "Title Card"
**Type:** Side
**Where:** The Silent Backlot, the Crooked Town   **Trigger:** Ride the tram to stop 1   **Needs:** `MAR_TRAM`
**Reward:** **Napsloth** (gift, Lv 55), **Silent Reel** x1, 5 Reel Ink. Sets `MAR_S10`

> *(Everything is black, white and grey. The streets lean. The houses are painted on flat boards with crooked windows. A piano plays somewhere. There is no other sound. Not even footsteps.)*
> **TRAILER VOICE:** IN A WORLD... with no sound at all...
> **TRAILER VOICE:** ...except, apparently... me.
> *(A man in riding boots and a beret marches up, shouting into a megaphone. No sound comes out. A title card drops down on a string.)*
> **DIRECTOR CRANK:** [TITLE CARD: YOU! YES, YOU! YOU HAVE A FACE FOR PICTURES!]
> **DIRECTOR CRANK:** [TITLE CARD: IGNATIUS CRANK. DIRECTOR. THIS IS MY TOWN. IT IS VERY CROOKED. ON PURPOSE.]
> **DIRECTOR CRANK:** [TITLE CARD: MY PICTURE IS STUCK. MY STAR WILL NOT WAKE UP.]
> *(He points at a striped tent. A sign: SOMNUS'S MARVEL! THE SLEEPER WHO WALKS!)*
> *(Inside: a tall painted cabinet. A yawning man in a top hat stands beside it.)*
> **BARNABY SOMNUS:** Behold! The Sleeper! He has slept in this cabinet for... *yawn* ...ever so long.
> **BARNABY SOMNUS:** Every night he walks out in his sleep. Over the roofs. Then back to bed. Behold!
> **BARNABY SOMNUS:** But last night he walked, and walked, and did not come back. *Yawn.* Behold my worry.
> **{PLAYER} chooses:**
> - "I'll find him." → **BARNABY SOMNUS:** "Splendid. Behold! A volunteer!"
> - "Are you asleep right now?" → **BARNABY SOMNUS:** "...Possibly. Behold. Go on."
> *(The rooftops at night. A slow, sleepy sloth in a striped nightshirt, arms out in front, wobbles along a crooked roof edge. A Napsloth.)*
> *(Follow it roof to roof. The roofs tilt. If it walks toward an edge, shine the Lantern on the next safe board and it turns toward the light.)*
> **DIRECTOR CRANK:** [TITLE CARD: CAREFUL! NEVER WAKE A SLEEPWALKER! THEY WAKE UP CRANKY! LIKE ME!]
> *(Halfway: two wild Napsloth sleepwalk out of a chimney and bump into you.)*
> **BATTLE:** Wild Napsloth Lv 57 + Wild Napsloth Lv 57 (double battle; they stay Asleep for 2 turns and sleep-swat)
> *(At the last roof, the Napsloth stops at the edge, swaying. There's a gap. Below it: the tent.)*
> **{PLAYER} chooses:**
> - Shout to wake it. → *(It snaps awake, yelps, and grabs your sleeve. It's grumpy but safe. It glares at you all the way home.)*
> - Hum the piano tune. → *(It sways in time, turns around, and sleepwalks right back down the ladder into the tent.)*
> - Lay your coat over the gap. → *(It pads across, over the coat, and climbs into the cabinet without opening its eyes.)*
> *(The cabinet doors swing shut. A moment later they creak open again. The Napsloth is holding a sleepy paw out to {PLAYER}.)*
> **BARNABY SOMNUS:** Behold! He wants to go with you. He has never walked with anybody. He's always walked alone.
> **BARNABY SOMNUS:** Take him. And take this. A Silent Reel. Old, old film. Sleepers love it.
> **{PLAYER} got NAPSLOTH and a SILENT REEL!**
> *(If you shouted to wake it: its summary page says "Grumpy at first," and it starts with 1 Bond heart. Otherwise 2.)*
> **BARNABY SOMNUS:** A secret of the cabinet. A Napsloth grows only while it sleeps. *Yawn.* Like me.
> **BARNABY SOMNUS:** Level it up while it's Asleep. Mid-battle, on purpose. Lullaby Tea works a treat.
> **BARNABY SOMNUS:** Then a Somnamble watches a Silent Reel... and its dreams go all zigzag. Behold.
> **DIRECTOR CRANK:** [TITLE CARD: MY STAR IS SAFE! THE PICTURE IS SAVED! THE END! ...OF SCENE ONE!]

**Result:** Napsloth joins. Tip: Napsloth Ascends by leveling up while Asleep (Lullaby Tea, from MAR-S34 and then Concessions, puts your own Echo to sleep; see 14.10). Somnamble Ascends with a Silent Reel.

---

### MAR-S11: "The Long Shadow"
**Type:** Side
**Where:** The Silent Backlot, the Staircase Stage and Ada's projection shack   **Trigger:** Talk to Ada Flicker after MAR-S10   **Needs:** `MAR_S10`
**Reward:** **Silent-Star Bowler** (Head gear), **Silent Reel** x1. Ada's shack becomes a shop: Silent Reels for 3,000 coins. Sets `MAR_S11`

> *(A tiny wooden shack with a hand-cranked projector poking out of a hole. A woman in fingerless knit cuffs turns the crank.)*
> **ADA FLICKER:** Crank, crank. Hello. Don't block the beam. Crank.
> **ADA FLICKER:** Ada Flicker. I show the pictures. Every picture needs a hand on the handle.
> **ADA FLICKER:** One of my reels is gone. The oldest one. Somebody took it up the Grand Staircase.
> **ADA FLICKER:** I saw the shadow on the wall. Long fingers. Longer than fingers should be. Crank.
> **ADA FLICKER:** I'd go, but if I stop cranking, the whole Backlot freezes. Literally. It's a whole thing.
> *(The Staircase Stage. A huge crooked staircase climbs into darkness. On the wall, a shadow climbs it: hunched, pointed ears, impossibly long fingers. But the stairs themselves are empty.)*
> **TRAILER VOICE:** The shadow climbed the stairs... but nobody... was casting it...
> *(Puzzle: the shadow is always two flights ahead of the thing casting it. Shine the Lantern to "pin" the shadow to the wall, then the creature has to catch up. Pin it 3 times.)*
> *(On the third pin, a tiny sepia mole-rat with two buck teeth and very long fingers tumbles down the stairs and lands at {PLAYER}'s feet. A Gauntmole. It hugs a film reel bigger than itself.)*
> **GAUNTMOLE:** *(It squeaks. It flickers, like old film.)*
> *(Behind it, the wall shows its shadow doing something else entirely: waving.)*
> **{PLAYER} chooses:**
> - "Can I have the reel back?" → *(It clutches it tighter. Then looks at the reel, then at you, then hands it over very slowly.)*
> - "Did you want to watch it?" → *(It nods so hard its ears flap.)*
> *(Either way, back at the shack. The Gauntmole follows, hiding behind {PLAYER}'s legs.)*
> **ADA FLICKER:** Oh. It's you. The little one from the stairs. Crank.
> **ADA FLICKER:** It's the reel with its own movie on it. It just wanted to see itself. Who doesn't?
> **ADA FLICKER:** Sit. Both of you. Crank, crank.
> *(She runs the reel. On the white sheet: a sepia mole-rat lord creeping up a staircase, a shadow hand stretching over a ship's deck. The Gauntmole watches with huge eyes.)*
> **ADA FLICKER:** That's what it grows into. Nocturat. Grand, isn't it? It only needs to be brave enough.
> **BATTLE:** Projection Boy Ollie (Gauntmole Lv 60, Staircreep Lv 62) *(he bursts in: "Ada says I can battle if I stop dropping reels!")*
> **PROJECTION BOY OLLIE (if you win):** Dropped it. The battle, I mean. Not a reel. I didn't drop a reel.
> *(A reel rolls across the floor.)*
> **ADA FLICKER:** Ollie.
> **ADA FLICKER:** Here. A Silent Reel for your trouble. And a hat. It's a star's hat. It was waiting for a head.
> **{PLAYER} got the SILENT-STAR BOWLER and a SILENT REEL!**
> **ADA FLICKER:** Wear it here and the Backlot shows you title cards. Little hints, near little secrets.
> **ADA FLICKER:** And the mole-rats? A Gauntmole grows at night, Lv 30 or more. Into a Staircreep.
> **ADA FLICKER:** A Staircreep that watches a Silent Reel at midnight becomes a Nocturat. Midnight only.
> **ADA FLICKER:** Old film works best in the scariest minute of the night. Crank. I'll sell you more reels. Crank.

---

### MAR-S12: "The Word on the Riverbank"
**Type:** Side
**Where:** The Silent Backlot, the Crooked Town riverbank   **Trigger:** Wear the Silent-Star Bowler in the Crooked Town, or talk to Director Crank after MAR-S11   **Needs:** `MAR_S11`
**Reward:** the chance to catch **Mudwarden** (Lv 65), 8,000 coins. Sets `MAR_MUD_WORD`, `MAR_S12`

> **DIRECTOR CRANK:** [TITLE CARD: SCENE TWO! THE TOWN NEEDS A GUARDIAN! THE GUARDIAN NEEDS A WORD!]
> *(On the riverbank lies a giant figure made of grey river clay. It has a face, but no eyes. It's unfinished. Clay hands rest in the reeds.)*
> **DIRECTOR CRANK:** [TITLE CARD: THE OLD STORY! THE TOWN SHAPES A GIANT FROM THE MUD!]
> **DIRECTOR CRANK:** [TITLE CARD: THEN SOMEONE WRITES A GLOWING WORD ON ITS CHEST... AND IT WAKES!]
> **DIRECTOR CRANK:** [TITLE CARD: BUT THE BEAM CUT THE WORD OUT OF THE SCRIPT! NOW NOBODY REMEMBERS IT!]
> *(Quest: the townsfolk each remember one letter. Find 5 painted townsfolk on crooked streets. Each one gives a letter on a title card, then a choice of what the word means to them.)*
> **PAINTED BAKER:** [TITLE CARD: IT KEPT THE FLOOD FROM MY OVEN. I REMEMBER... A "G"... OR AN "F"?]
> **PAINTED WASHERWOMAN:** [TITLE CARD: IT CARRIED MY BASKETS. I THINK THE WORD WAS KIND.]
> **PAINTED NIGHTWATCHMAN:** [TITLE CARD: IT STOOD BY THE GATE ALL NIGHT. THE WORD WAS STRONG.]
> **PAINTED CHILD:** [TITLE CARD: IT LET ME SIT ON ITS SHOULDER. IT HAD NOWHERE TO GO HOME TO.]
> **PAINTED MAYOR:** [TITLE CARD: THE WORD IS WHATEVER THE TOWN NEEDS. THAT IS THE TROUBLE WITH IT.]
> *(Back at the riverbank, the Lorebook's quill glows. The giant's chest is smooth and waiting.)*
> **DIRECTOR CRANK:** [TITLE CARD: YOU WRITE IT. THE TOWN TRUSTS YOU. NO PRESSURE.]
> **{PLAYER} writes:**
> - **GUARD** → *(The word glows gold. The giant sits up, turns to face the river, and plants its feet.)* **DIRECTOR CRANK:** "[TITLE CARD: A PROTECTOR! THE TOWN IS SAFE!]"
> - **FRIEND** → *(The word glows soft white. The giant sits up and looks down at {PLAYER}, tilting its head.)* **DIRECTOR CRANK:** "[TITLE CARD: A FRIEND! UNEXPECTED! I'M CRYING! SILENTLY!]"
> - **HOME** → *(The word glows warm orange. The giant sits up and looks back at the crooked town, all its lit windows.)* **DIRECTOR CRANK:** "[TITLE CARD: IT KNOWS WHERE IT BELONGS! WHICH IS... HERE?]"
> *(The giant stands. It's taller than the houses. Then it looks at {PLAYER}'s Echoes. It wants to test them.)*
> **TRAILER VOICE:** The giant woke. And like every giant... it wanted to know... if you were worth guarding.
> **BATTLE:** Wild Mudwarden Lv 65 (Final Girl rule: survive 3 turns, then Ink it)
> **(if caught):** **DIRECTOR CRANK:** "[TITLE CARD: IT CHOSE YOU! PRINT IT! THAT'S A WRAP!]"
> **(if it flees or faints):** *(It sinks back into the riverbank. Come back after MAR-X05, or the next night: it rises again, word and all.)*

**Consequences of the word** (`MAR_MUD_WORD`):
- **GUARD:** Mudwarden knows **Stand Guard** (raises Defense of the whole side). The Crooked Town's painted nightwatchman gives you 3 Reel Ink every night.
- **FRIEND:** Mudwarden starts at 3 Bond hearts. The painted child waves from its window and says "[TITLE CARD: TELL IT I SAID HELLO!]"
- **HOME:** Mudwarden holds a **River Stone** (held item: restores 1/16 HP each turn on the Backlot). If you don't catch it, a Mudwarden stays visible on the riverbank as the town's guardian, and you can always rebattle it.

---

### MAR-S13: "Don't Read It Out Loud"
**Type:** Side
**Where:** The Silent Backlot, the Tomb Stage   **Trigger:** Talk to Dr. Ramona Dustbury at the tomb door   **Needs:** `MAR_TRAM`
**Reward:** **Ancient Scroll** x1, a **Wrapkit** encounter, 5,000 coins. Sets `MAR_S13`

> *(A painted desert. A stone tomb door with carvings of cats, suns and a very grumpy king. A woman in a pith helmet and jodhpurs taps the door with a trowel.)*
> **DR. DUSTBURY:** Ah! An assistant! Excellent. Hold this. And this. And this.
> *(She hands {PLAYER} a lamp, a brush and a sandwich.)*
> **DR. DUSTBURY:** Dr. Ramona Dustbury. Archaeologist. Well, I play one. I've played one for forty years.
> **DR. DUSTBURY:** Behind this door: the tomb of a little bandage-wrapped king. And his scroll.
> **DR. DUSTBURY:** Rule one of tomb movies: never read the scroll out loud.
> **DR. DUSTBURY:** Rule two: never read it out loud TWICE.
> **DR. DUSTBURY:** I've broken both rules. Every night. It's the only way the scene works.
> *(Inside: a dark stone hall. Sarcophagus lids, painted walls, a pedestal. On the pedestal, a rolled scroll tied with a gold string.)*
> **DR. DUSTBURY:** There. The Ancient Scroll. The beam cut the ending off it. The king never wakes up now.
> **DR. DUSTBURY:** And honestly? He's lonely. Forty years asleep in a box. I'd be cranky too.
> **{PLAYER} chooses:**
> - Read the scroll out loud. → *(see A)*
> - "Rule one, Doctor." → *(see B)*
> *(A: {PLAYER} unrolls it and reads the glowing words. They're just "GOOD MORNING," over and over, in a hundred old scripts.)*
> *(The lids slide. Little bandaged puppies with gold collars sit up, one by one, yawning. Wrapkits. One trips over its own bandage.)*
> **DR. DUSTBURY:** You READ it! You read it out loud! Oh, that's wonderful. RUN.
> *(Chase: Wrapkits shuffle after you through the tomb, very slowly. Hide in empty sarcophagi or battle.)*
> **BATTLE:** Wild Wrapkit Lv 58 (and a second if you're caught twice)
> *(At the end of the hall, a big Tombpaw sits on a throne, blinking. It looks at the scroll in your hand. It holds out a paw.)*
> *(B: {PLAYER} doesn't read it. Instead, Dr. Dustbury points at the wall.)*
> **DR. DUSTBURY:** Clever. The wall tells the story too. Match the pictures in order and the king wakes gently.
> *(Picture puzzle: sun, cat, king yawning, cup of tea. Slide the stone tiles. The lids slide open very politely. One Wrapkit waves.)*
> **DR. DUSTBURY:** ...Oh. He woke up without screaming. That's never happened. I feel cheated. And happy.
> *(Either way, the Tombpaw takes the scroll, sniffs it, and gives it back. It wants you to keep it.)*
> **DR. DUSTBURY:** He's giving it to you. Of course he is. You're the first person to treat him like a host.
> **{PLAYER} got the ANCIENT SCROLL!**
> **DR. DUSTBURY:** Listen. A Tombpaw holding the scroll can't do anything with it. It needs the dark.
> **DR. DUSTBURY:** Use the scroll on a Tombpaw in a dark place. A tomb, a cave, a night with your Lantern off.
> **DR. DUSTBURY:** And it'll rise as a Sarcophex. The tomb king himself. Grand. Golden. Still a bit cranky.
> **DR. DUSTBURY:** Wrapkits become Tombpaws at Lv 22, by the way. They just need to grow into their bandages.
> **DR. DUSTBURY:** Here. Keep the sandwich, too. It's a prop. Don't eat it. It's from the first movie.

**Result:** wild Wrapkits now wander the Tomb Stage. A Tombpaw appears there at Lv 64 or higher. If you chose A, Dr. Dustbury also gives 3 Reel Ink ("Danger pay").

---

### MAR-S14: "Two Bottles"
**Type:** Side (split evolution: Tonicub → Dapperret or Snarlret)
**Where:** The Silent Backlot, the Lab Stage and Gaslight Street   **Trigger:** Enter the Lab Stage by day   **Needs:** `MAR_TRAM`
**Reward:** **Tonicub** (gift, Lv 55), a free **Calm Tonic** or **Wild Tonic** (your choice); afterward Dr. Fennimore sells both (2,500 coins each). Sets `MAR_TONIC`, `MAR_S14`

> *(A tidy lab. Bubbling flasks, a chalkboard, a cozy armchair. A gentle man in a lab coat looks up from a book and jumps.)*
> **DR. FENNIMORE:** Oh! Sorry. Sorry. You startled me. That's not your fault. Sorry for implying it was.
> **DR. FENNIMORE:** Dr. Hollis Fennimore. I make tonics. Polite little tonics for polite little problems.
> **DR. FENNIMORE:** Except... I made one that wasn't polite. Terribly sorry. I'll explain.
> *(On the bench: a calm blue bottle and an empty green bottle with a crack in it.)*
> **DR. FENNIMORE:** I was tired of saying sorry. So I made a tonic for being bold. The Wild Tonic.
> **DR. FENNIMORE:** I gave a drop to my ferret, Tonicub, to test it. Just a drop. Sorry.
> **DR. FENNIMORE:** Now there's a scruffy, rude ferret knocking hats off people on Gaslight Street.
> **DR. FENNIMORE:** And honestly? I'm a little jealous of him. That's the scary part. Sorry.
> *(Gaslight Street at dusk. Fog. Gas lamps. A scruffy ferret in a torn little lab coat swaggers along, tipping hats into puddles with a cackle. A Snarlret.)*
> **SNARLRET:** *(It blows a raspberry at a painted policeman and steals his whistle.)*
> **BATTLE:** Wild Snarlret Lv 60 (it can't be Inked: it's Dr. Fennimore's) *(After the battle it sits in a puddle, grumbling, but it lets you pick it up.)*
> *(Back at the lab. The ferret wriggles in {PLAYER}'s arms. Dr. Fennimore holds the blue bottle.)*
> **DR. FENNIMORE:** The Calm Tonic. One sip and he's my sweet, polite Tonicub again.
> **DR. FENNIMORE:** But... he looked so happy out there. Shouting at lampposts. Free.
> **DR. FENNIMORE:** What do I do? Sorry. Sorry to ask. You're the guest.
> **{PLAYER} chooses:**
> - "Give him the Calm Tonic. Kind is better than loud." → *(see CALM)*
> - "Let him stay wild. Everyone needs a wild side." → *(see WILD)*
> - "Ask him what he wants." → *(The ferret looks at the blue bottle. Then the cracked green one. Then it chooses. 50/50: CALM or WILD.)*
> *(CALM: Dr. Fennimore gives the ferret one drop. Its fur smooths. It straightens its tiny coat, bows, and returns the policeman's whistle.)*
> **DR. FENNIMORE:** There you are. My good boy. Sorry, I mean... thank you. I mean thank you. Not sorry.
> **DR. FENNIMORE:** ...I said "thank you" instead of "sorry." Did you hear that? It's a start!
> *(WILD: Dr. Fennimore sets the blue bottle down. The ferret grins and jumps onto his shoulder.)*
> **DR. FENNIMORE:** You know what? Sorry. NO. Not sorry! Stay scruffy! I'll get a hat that doesn't fall off!
> **DR. FENNIMORE:** ...That felt incredible. I'm going to shout at a lamppost later. Politely.
> *(Either way.)*
> **DR. FENNIMORE:** He has a little brother. Another Tonicub. Would you take him? He wants an adventure.
> **{PLAYER} got TONICUB!**
> **DR. FENNIMORE:** And one bottle, free. Whichever one you think he needs. The other I'll sell you, if you change your mind.
> **{PLAYER} got a CALM TONIC!** *(or a WILD TONIC, matching your choice)*
> **DR. FENNIMORE:** Use the Calm Tonic on a Tonicub, and it becomes a Dapperret. Proper. Kind. Clever.
> **DR. FENNIMORE:** A Dapperret grows into a Physicorn at Lv 38. During the day. Doctors keep day hours.
> **DR. FENNIMORE:** Use the Wild Tonic instead, and it's a Snarlret. And a Snarlret grows into... well.
> **DR. FENNIMORE:** At its very next level, it's a Foggrime. Big. Loud. Stomps around in the fog. Sweet underneath.
> **DR. FENNIMORE:** Both of them are him, you know. Both bottles. That's what I learned. Sorry. No. Not sorry.

**Result:** `MAR_TONIC` = `CALM` or `WILD`. Dr. Fennimore's own Echo appears later in his rematch team as Physicorn (CALM) or Foggrime (WILD). Both tonics are always for sale at his lab after this quest.

---

### MAR-S15: "Moonrise, Sunrise"
**Type:** Side (split evolution: Howlhide → Lunarage or Dawnhowl)
**Where:** The Silent Backlot, the Moor Stage   **Trigger:** Talk to Old Gideon Hale at his fire on the moor at night   **Needs:** `MAR_TRAM`
**Reward:** **Shepherd's Biscuit** x5 (treats: +1 Bond heart each, once per day per Echo), **Moonpup** encounter guaranteed on the moor that night. Sets `MAR_GIDEON`, `MAR_S15`

> *(A foggy moor. One bent tree. A small fire. An old man in a heavy wool coat sits beside a shaggy coyote. Its fur bristles. It keeps looking up at the sky.)*
> **GIDEON HALE:** Evening. Fog's thick. Moon's coming up fat tonight. Fat moons make for hard choices.
> **GIDEON HALE:** Gideon Hale. Shepherd. No sheep. Just him. Howlhide. Raised him from a Moonpup.
> **GIDEON HALE:** Every full moon, he changes. Bigger. Wilder. A Lunarage, they call it. All teeth and howl.
> **GIDEON HALE:** He hates it. You can see it. He tries to hide from the moon under my coat.
> **GIDEON HALE:** Tonight he's old enough to change for good. And I don't know how to help him.
> **{PLAYER} chooses:**
> - "Maybe he doesn't have to change." → **GIDEON HALE:** "Old stories say there's always a way to stay yourself. Never found it."
> - "Maybe the wild side is part of him." → **GIDEON HALE:** "Maybe. He doesn't think so. That's what breaks my heart."
> *(Midnight. The moon rises: huge, bright, round. The Howlhide stands, shakes and bolts into the fog.)*
> **GIDEON HALE:** There he goes. Follow the howling. I'm too slow these days. Bring him back to the tree.
> *(The moor at night. Fog shapes. Wild Moonpups yip from the heather. Find the Howlhide by following its howls; each time you get close, it runs.)*
> **BATTLE:** Wild Moonpup Lv 57 (there's one guaranteed tonight)
> *(At the edge of the moor, on a hill, the Howlhide sits facing the moon. It's growing. Its shadow is bigger than it is.)*
> **TRAILER VOICE:** And under the full moon... the shepherd's dog... faced the beast inside...
> **{PLAYER} chooses:**
> - Sit down next to it and wait for sunrise. → *(see DAWN)*
> - "Go on. Be what you are." → *(see MOON)*
> *(DAWN: {PLAYER} sits. Keep the Lantern lit until sunrise. Fog shapes creep in; shine your light on them. Four times, the Howlhide growls and stands. Each time, choose "Stay." Each "Stay" adds a heart.)*
> *(The sky turns grey, then pink. The Howlhide's fur stops bristling. The moon patch on its chest glows soft gold. It lies down with its chin on {PLAYER}'s shoe.)*
> **GIDEON HALE (arriving, out of breath):** ...Well I'll be. Look at him. Sunrise, and he's still himself.
> **GIDEON HALE:** He chose. With you sitting there, he chose to stay. Old stories were right after all.
> *(MOON: The Howlhide looks at {PLAYER}, then up at the moon. It throws back its head and howls. Its fur goes silver-black and wild. It's bigger now: a Lunarage. It runs one big happy circle around the hill, then trots back to the tree and sits at Gideon's feet, panting.)*
> **GIDEON HALE (at the tree):** ...Huh. Big fella. All teeth and howl. And he came home anyway.
> **GIDEON HALE:** Maybe the beast was never the problem. Maybe it was being afraid of it.
> *(Either way.)*
> **GIDEON HALE:** Here. Biscuits. Shepherd's recipe. Echoes like them more than people do.
> **{PLAYER} got 5 SHEPHERD'S BISCUITS!**
> **GIDEON HALE:** Now listen, because this is the bit that matters for your own pup.
> **GIDEON HALE:** A Moonpup grows into a Howlhide at Lv 20. Then it's got two roads.
> **GIDEON HALE:** Level it at 36 or more under a full moon, and it's a Lunarage. The moon decides.
> **GIDEON HALE:** Or love it all the way. Max Bond. Then level it at 36 or more at dawn, and it's a Dawnhowl.
> **GIDEON HALE:** Dawn's the first hour of light. Miss Matinee will tell you when. You decide that one. Together.

**Result:** `MAR_GIDEON` = `DAWN` or `MOON`. Gideon's Echo is a Dawnhowl or a Lunarage in his later lines ("He likes the sunrise now" / "He likes a good howl now. So do I, a bit.").

---

### MAR-S16: "The Phantom Duet"
**Type:** Side (split evolution: Arianight → Crescendusk or Encorelle)
**Where:** The Silent Backlot, the Opera Stage cellars   **Trigger:** Follow the organ music down the trapdoor under the Opera Stage   **Needs:** `MAR_TRAM`
**Reward:** **Maskwhit** (gift, Lv 58), **Duskmoth Opera Cape** (Back gear), Marguerite teaches **Organ Dirge**. Sets `MAR_DUET` (after the duet), `MAR_S16`

> *(Under the stage: pipes, ropes, sandbags and candles. A great organ fills one wall. A woman in a long dark gown plays it with her whole body.)*
> **MARGUERITE PELL:** La la LAAAA. ♪Who disturbs the cellar? Who disturbs my song?♪
> **MARGUERITE PELL:** Oh. A visitor. Nobody visits the cellar. ♪Nooobody♪.
> **MARGUERITE PELL:** Marguerite Pell. Organist. I play for the opera above. Nobody comes down to listen.
> **MARGUERITE PELL:** Except one. A little masked nightjar. It sings back from the dark. Every night.
> **MARGUERITE PELL:** It never comes into the light. It's afraid to be seen without its mask.
> **MARGUERITE PELL:** I know the feeling. Down here, I'm only a sound. Up there, I'd be a person.
> *(A soft song answers from the rafters. A small nightjar with a half-mask of white feathers peeks out from behind a pipe. A Maskwhit.)*
> **MARGUERITE PELL:** There. My audience of one. Will you help me? I want to sing ONE duet with it. Properly.
> *(Rhythm minigame: the organ plays, the Maskwhit sings, and {PLAYER} keeps the beat by pressing in time. Three verses. Each verse, the Maskwhit comes one pipe closer.)*
> *(Halfway through, the candles gutter. Wild Arianight swoop down from the dark, singing off-key to drown out the song.)*
> **BATTLE:** Wild Arianight Lv 63 (it uses sound moves; Hushear hates this battle)
> *(Last verse. The Maskwhit lands on the organ. It's in the candlelight now. It looks at {PLAYER}. It touches its mask.)*
> **{PLAYER} chooses:**
> - "You can keep the mask. Your song is enough." → *(It keeps it on. It sings the last note so loudly the pipes shake. Marguerite laughs.)*
> - "You don't need to hide." → *(It slowly lifts the mask. Under it: a soft, kind little face. It sings the last note very quietly. Marguerite cries.)*
> - Lower your Lantern and step out of the shadow first. → *(It stares. Then it copies you, lifting its mask. Both of you blink in the candlelight.)*
> *(The duet ends. The ropes above creak. Then, far away, from the opera house up top, comes the sound of clapping. Real clapping.)*
> **MARGUERITE PELL:** ...Someone heard. Someone upstairs HEARD. Forty years. ♪Forty YEARS♪.
> **MARGUERITE PELL:** This little one's sister has been peeking at you all night. She wants to go with you.
> **{PLAYER} got MASKWHIT!**
> **MARGUERITE PELL:** And take this. My stage cape. I'm going upstairs tonight. I won't need to hide in it.
> **{PLAYER} got the DUSKMOTH OPERA CAPE!**
> **MARGUERITE PELL:** Now. A Maskwhit becomes an Arianight at Lv 24. Then it has two songs to choose.
> **MARGUERITE PELL:** Teach it Organ Dirge, and level it at 40 or more. It becomes Crescendusk. The grand phantom.
> **MARGUERITE PELL:** Or sing a duet with it. Like tonight. Then bring it to the Lobby, at max Bond, and level it.
> **MARGUERITE PELL:** It lets go of its mask for good, and bows. Encorelle. ♪Encooore♪.
> **MARGUERITE PELL:** The duet is the one you just did. Any Maskwhit-line Echo you bring me, I'll sing with.
> **MARGUERITE PELL:** And Organ Dirge? I'll teach it now, free. Choose who learns.
> *(Choose an Echo. It learns Organ Dirge (Fright, sound move: lowers Special Defense of all foes).)*

**Result:** sets `MAR_DUET` for every Maskwhit-line Echo that was in the party during the minigame. Marguerite repeats the duet (and the Organ Dirge lesson) any night. After this quest she plays upstairs on the Opera Stage, in the light, and the Backlot's piano music changes to her organ.

---

### MAR-S17: "The Lonely Lagoon"
**Type:** Side (split evolution: Lagoonhand → Murkregal or Tankrage)
**Where:** Graylight Point, Lantern Lagoon and the Graylight Aquarium   **Trigger:** Talk to Dr. Coral Vance on the lagoon jetty   **Needs:** `MAR_TRAM`
**Reward:** 10 Reel Ink, **Aquarium Loan** service (a Round-Trip Trade for any Echo, here), 3 Shepherd's Biscuits. Sets `MAR_AQUA`, `MAR_S17`

> *(A green, reedy lagoon under a jungle of painted vines. Lily pads. Mist. A woman in waders and a scientist's coat holds a big butterfly net. It's much too small.)*
> **DR. VANCE:** Shh! Don't splash. It's down there. The Lagoon's Hand. The last of its kind. Probably.
> **DR. VANCE:** Dr. Coral Vance. I run the aquarium up the hill. Eleven tanks. Ten are empty.
> **DR. VANCE:** I just want people to SEE it. Everyone in the village thinks it's a monster.
> **DR. VANCE:** It's not. It's shy. It swims up to the jetty every night and just... looks at us.
> *(Fishermen on the jetty hold lanterns and oars. They look nervous.)*
> **FISHERMAN SILAS BRINE:** It took my hat! It TOOK my hat!
> **DR. VANCE:** It RETURNED your hat, Silas. Folded. You left it on the jetty.
> **FISHERMAN SILAS BRINE:** ...It was folded very nicely. That's what's scary.
> *(Surf the lagoon. Gillotls peek from the reeds, then dart away if you move fast. Move slowly to get close.)*
> **BATTLE:** Fisherman Silas Brine (Fogcrab Lv 61, Lagoonhand Lv 63, Capelagic Lv 63) *(He wants to "chase off the monster himself." Winning calms him down.)*
> *(The middle of the lagoon. A tall green axolotl rises, gills glowing, webbed hands up, very still. A Lagoonhand. It holds out something: a waterlogged picture of the village, drawn on a lily pad.)*
> **DR. VANCE:** It drew us. It drew US. It doesn't want to scare anybody. It wants to be part of the village.
> **DR. VANCE:** I could put it in the aquarium. Then everyone could see it every day. They'd stop being afraid.
> **DR. VANCE:** Or I could leave it be. And hope they learn on their own. Which do I do?
> **{PLAYER} chooses:**
> - "Take it to the aquarium. Let them see it." → *(see LOAN)*
> - "Leave the lagoon to it. Bring the village here instead." → *(see FREE)*
> *(LOAN: the Lagoonhand lets Dr. Vance lead it up the hill into the biggest tank. Kids press their faces to the glass. By morning, it's sulking. It splashes. A crack zigzags across the tank.)*
> **DR. VANCE:** ...I was wrong. It hates the glass. Of course it does. I'll let it go home tonight. I promise.
> **DR. VANCE:** But I learned something. An Echo that's taken away and brought back... comes back different.
> *(FREE: Dr. Vance turns the aquarium's front lawn into a viewing dock on the lagoon. That night, the village comes with lanterns. The Lagoonhand swims up to the dock and waves. Someone waves back.)*
> **DR. VANCE:** Look at them. Look at it. Nobody's in a tank, and everybody can see. Why didn't I think of this?
> *(Either way.)*
> **DR. VANCE:** Here. Ink, and biscuits for the Gillotls. They like biscuits. Everything likes biscuits.
> **DR. VANCE:** Now listen. Gillotls become Lagoonhands at Lv 22. Then it depends on where they end up.
> **DR. VANCE:** Raise one to max Bond and level it in Thunderhead Bay. It becomes Murkregal. A lagoon king.
> **DR. VANCE:** But trade one away, even for a day, and it comes back angry: a Tankrage.
> **DR. VANCE:** And a Tankrage that levels up once more learns to walk on land. A Landgill. In a sad little suit.
> **DR. VANCE:** I'll do the trade for you here. An "aquarium loan." You hand it over, I hand it back. Same Echo.
> *(Talk to Dr. Vance: "Aquarium Loan" = a Round-Trip Trade for any Echo, like Barter Bea's.)*

**Result:** `MAR_AQUA` = `LOAN` (the aquarium keeps a cracked tank as a "monument to bad ideas"; Dr. Vance is quieter and kinder) or `FREE` (the lagoon dock has a lantern festival every Friday night, with 2 Reel Ink for every visitor). Either way, the Aquarium Loan is always available.

---

### MAR-S18: "Bell in the Mist"
**Type:** Side
**Where:** Graylight Point, the lighthouse and the docks   **Trigger:** Talk to Keeper Abner Wick at the lighthouse at night   **Needs:** `MAR_TRAM`
**Reward:** **Lighthouse Rain Slicker** (Top gear), 3 Lantern Oil, 5,000 coins. Sets `MAR_S18`

> *(A tall striped lighthouse on a cliff. Fog rolls in thick and glowing. An old man in a cable-knit cap rings a hand bell, nervously, over and over.)*
> **ABNER WICK:** Rule of the light: you keep it lit. Even when nobody's watching. *(ding ding)*
> **ABNER WICK:** Abner Wick. Keeper. That fog's not regular fog. Look at it. It GLOWS.
> **ABNER WICK:** Every night it rolls in, and with it come the sailors. The crew of the old wreck.
> *(In the fog: little glowing crabs, see-through, wearing tiny sailor caps, shuffle up the beach. Fogcrabs.)*
> **ABNER WICK:** They knock on doors. Every door in the village. All night. *(ding ding)*
> **ABNER WICK:** Folk say they want revenge. Folk say a lot of things. *(ding)* I think they want something back.
> **{PLAYER} chooses:**
> - "Let's ask them." → **ABNER WICK:** "Ask a ghost crab. Well. Nobody's tried that."
> - "Where's the wreck?" → **ABNER WICK:** "Out past the rocks. You'll need a boat and a lot of nerve."
> *(The docks. Fogcrabs tap on boats, crates, the harbormaster's door.)*
> **HARBORMASTER ELSPETH MARSH:** Logbook says: fog at eight. Crabs at nine. Me hiding under my desk at nine-oh-one.
> *(Take a rowboat out through the fog to the wreck. The Lantern is the only light. Wild Fogcrabs and Mistclaws drift around the hull.)*
> **BATTLE:** Wild Mistclaw Lv 64
> *(In the captain's cabin of the wreck, on a nail: an empty bell hook. A tiny ghost crab in a captain's hat sits under it, staring at the lighthouse through a porthole.)*
> **ABNER WICK (on the Pageturner):** The hook. Oh no. Oh, I know that hook.
> **ABNER WICK (on the Pageturner):** The ship's bell. My granddad salvaged it. It's on MY lighthouse. I ring it every night!
> *(Back at the lighthouse. The old ship's bell hangs at the top. Abner climbs up, takes it down and hands it to {PLAYER}.)*
> **ABNER WICK:** Granddad said he found it on the rocks. He rang it to warn ships off. Kept ships safe for years.
> **ABNER WICK:** But it was theirs. That bell called their crew home. Without it they can't find their way.
> **{PLAYER} chooses:**
> - "Give the bell back." → *(Row out to the wreck and hang it on its hook.)*
> - "Ring it here, for them." → *(Ring it at the top of the lighthouse at midnight, three times.)*
> *(Give it back: the little captain crab rings it once. Every Fogcrab in the village turns, and the whole glowing crew shuffles back into the sea. The fog thins.)*
> *(Ring it here: the crabs all stop knocking and turn toward the lighthouse. They climb the cliff, sit in a ring around it, and listen. Then they wave their claws and drift back into the fog. They come back every night after, to listen.)*
> **ABNER WICK:** ...They weren't angry. They were lost. Same as anyone in the fog.
> **ABNER WICK:** Here. My old slicker. In this, fog doesn't fool your eyes. You'll see the path clear.
> **{PLAYER} got the LIGHTHOUSE RAIN SLICKER!**
> **ABNER WICK:** And the crabs? A Fogcrab grows into a Mistclaw at Lv 24 in fog or rain. Here, that's every night.
> **ABNER WICK:** Then bring a Mistclaw to Thunderhead Bay at midnight and level it. It becomes the whole wreck. Wreckhaze.
> **ABNER WICK:** Miss Perch at the school says her birds do strange things in storms over there too. Ask her. *(ding)*

**Result:** if you gave the bell back, Abner rings an ordinary new bell he buys from Deadmart ("Sounds cheap. Works fine."). If you rang it here, the ghost crabs gather every night at midnight, and wild Fogcrabs appear twice as often around the lighthouse.

---

### MAR-S19: "Double Feature"
**Type:** Side (split evolution: Telepod → Swapwing or Slowmorph)
**Where:** Starlite Drive-In, the projection booth   **Trigger:** Ride the tram to stop 2 at night   **Needs:** `MAR_TRAM`
**Reward:** **Classic Reel** or **Remake Reel** (your pick; the other is sold at the snack bar afterward, 4,000 coins), **Buzzlet** encounter guaranteed. Sets `MAR_REEL_PICK`, `MAR_S19`

> *(A huge white screen glows under the stars. Rows of shiny old cars face it. A neon sign buzzes: STARLITE DRIVE-IN. TONIGHT: DOUBLE FEATURE!)*
> **TRAILER VOICE:** IN A WORLD... with two versions... of the SAME story...
> *(A man with slicked hair and a bow tie leans out of the booth window.)*
> **BUCK STARLING:** Folks! Welcome! Buck Starling, owner, operator, popcorn enthusiast!
> **BUCK STARLING:** Tonight! TWO features! The original! And the remake! ONE low price! ZERO refunds!
> **BUCK STARLING:** Problem, folks. Problem. Somebody went in the teleport booth.
> *(In the booth: two tall silver phone-booth props, connected by a cable. Inside one: the projector. Inside the other: a fuzzy little housefly with big red eyes, buzzing in a panic. A Buzzlet.)*
> **BUCK STARLING:** It's a PROP! It's supposed to do nothing! Now my projector and that fly keep swapping places!
> *(Every time the booth hums, the fly and the projector switch pods with a zap. ZAP. ZAP.)*
> **BUCK STARLING:** I can't run a picture if the projector's a fly every ten seconds, folks!
> *(Puzzle: press the buttons on each pod in the right order to "unswap" them. Get it wrong and {PLAYER} swaps with a popcorn bucket for a moment. The camera shows the world from inside the bucket.)*
> **TRAILER VOICE:** She stepped into the pod... and stepped out... a SNACK.
> *(Solved: ZAP. The projector lands in one pod. The Buzzlet tumbles out of the other, dizzy, and lands on {PLAYER}'s head.)*
> **BATTLE:** Wild Buzzlet Lv 58 *(it wants to battle before it lets go of your hair)*
> **BUCK STARLING:** Problem solved! Show's on! Now. Folks. Big question. Which reel do I run first?
> **BUCK STARLING:** The original's a classic. Black and white. Short. Sad. A scientist who's still himself, buzzing inside.
> **BUCK STARLING:** The remake? Slow. Gooey. He changes a little more each day. Big special effects. Folks love it.
> **BUCK STARLING:** You saved the show. You pick. Whatever runs first, you can keep a copy.
> **{PLAYER} chooses:**
> - "The original." → *(see CLASSIC)*
> - "The remake." → *(see REMAKE)*
> *(CLASSIC: the screen flickers black and white. The cars honk their horns softly in approval. The Buzzlet watches from {PLAYER}'s head and buzzes along.)*
> **BUCK STARLING:** A classic! Folks, a CLASSIC! They don't make 'em like that! Literally. They remade it.
> *(REMAKE: the screen glows in big bold color. Every car's headlights flash. The cars gasp. One car hides its headlights.)*
> **BUCK STARLING:** A crowd-pleaser! Look at 'em, folks! They're scared out of their bumpers!
> **{PLAYER} got the CLASSIC REEL!** *(or the REMAKE REEL)*
> **BUCK STARLING:** Here's the deal, folks. A Buzzlet becomes a Telepod at Lv 20. That's when it starts zapping.
> **BUCK STARLING:** Show a Telepod the Classic Reel, and it becomes a Swapwing. Still itself. Just... buzzier.
> **BUCK STARLING:** Show it the Remake Reel, and it becomes a Slowmorph. Changing, bit by bit.
> **BUCK STARLING:** And a Slowmorph at its next level? Fuses with the pod. Fusionfly. Big wings, sad eyes. Folks weep.
> **BUCK STARLING:** I'll sell you the other reel at the snack bar. Four thousand coins. A bargain! Probably!

**Result:** `MAR_REEL_PICK`. Buck shows the other feature every other night. Wild Buzzlets now buzz around the booth light every night.

---

### MAR-S20: "The Big Pearl"
**Type:** Side
**Where:** Starlite Drive-In, the crater on the Mesa and the back row   **Trigger:** Talk to Professor Gwendolyn Crater at the crater rim on a clear night   **Needs:** `MAR_TRAM`
**Reward:** **Giant Pearl** x1, 5,000 coins. Sets `MAR_S20`

> *(A smoking crater on the red cloud-sand mesa. A woman in cat-eye glasses and a lab coat holds a measuring tape that's much too long.)*
> **PROFESSOR CRATER:** Ten feet across! Interesting. Twenty feet deep? FASCINATING. Fifty feet tall?! RUN!
> *(A huge shadow falls over the drive-in. A giant mouse in a pearl necklace and a white dress stomps between the cars. A Towermouse. It's lifting cars, looking under them, and setting them down gently.)*
> **PROFESSOR CRATER:** Gwendolyn Crater! Space science! That meteor came down last night with a glowing pearl in it.
> **PROFESSOR CRATER:** A little Pearlmouse touched it and grew. And grew. Then somebody swiped the pearl. Now she's looking for it.
> **PROFESSOR CRATER:** She's not angry! She's searching! Very carefully! It's still TERRIFYING!
> **{PLAYER} chooses:**
> - "Who took the pearl?" → **PROFESSOR CRATER:** "A young man with a comb and a car. They all have a comb and a car."
> - "I'll keep her calm." → **PROFESSOR CRATER:** "Wonderful! I'll... measure from back here."
> *(The back row. A greaser leans on a shiny car, flipping the glowing pearl like a coin.)*
> **GREASER DUKE:** Finders keepers, kid. My car's got a mind of its own. So does my comb. So does this pearl.
> **BATTLE:** Greaser Duke (Fenderbug Lv 62, Mesaweb Lv 63)
> **GREASER DUKE (if you win):** My hair's still perfect. That's something. Fine. Take the dumb pearl.
> *(The Towermouse looms over the row. It sees the pearl in {PLAYER}'s hand. It leans down. Its nose is the size of a car.)*
> **{PLAYER} chooses:**
> - Hold the pearl up to it. → *(see GIVE)*
> - Keep the pearl and step back. → *(see KEEP)*
> *(GIVE: the Towermouse takes the pearl between two huge fingers, very gently. It holds it to its necklace. Its whole face softens. It shrinks a little: not small, just calm. It pats {PLAYER} on the head with one fingertip and sits down in the field to watch the movie.)*
> **PROFESSOR CRATER:** Oh! Oh, that's lovely. And look, the crater's still glowing. There's another one in there.
> *(She digs out a second pearl, as big as a melon, and hands it to {PLAYER}.)*
> *(KEEP: the Towermouse frowns and stomps once. Every car alarm on the lot goes off.)*
> **BATTLE:** Wild Towermouse Lv 64 (it can be Inked; Final Girl rule applies)
> *(After the battle, the Towermouse sits down in the field and sulks. Professor Crater gives you a stern look.)*
> **PROFESSOR CRATER:** That was unkind. Effective, but unkind. Keep it, then. And go apologize to her sometime.
> **{PLAYER} got the GIANT PEARL!**
> **PROFESSOR CRATER:** Science notes! A Pearlmouse grows into a Towermouse at Lv 28, at night, under a clear sky.
> **PROFESSOR CRATER:** A Towermouse that levels up holding a Giant Pearl becomes a Colossmouse. Fifty feet! I MEASURED!
> **PROFESSOR CRATER:** The crater makes one new pearl every week. Come back Mondays. I'll be here. Measuring.

**Result:** if you gave the pearl back (GIVE), the giant Towermouse lives in the field and waves at you; talking to it gives your lead +1 Bond heart once a day. If you kept it, you had a chance to Ink that Towermouse. Either way, the crater gives one Giant Pearl every Monday (talk to Professor Crater).

---

### MAR-S21: "The Cloud That Never Moves"
**Type:** Side
**Where:** Starlite Drive-In, the car roofs and the sky above the Mesa   **Trigger:** Talk to Dusty Orbit on the roof of the last car   **Needs:** `MAR_S19`
**Reward:** **Double-Feature 3D Glasses** (Head gear), a **Saucermanta** encounter (Lv 66), every swallowed thing returned. Sets `MAR_S21`

> *(A kid in a striped shirt lies on a car roof with a toy telescope. He's pointing it at the ground.)*
> **DUSTY ORBIT:** Psst. Don't look up. Look NEXT to up. That's the trick.
> **DUSTY ORBIT:** Dusty Orbit. Sky-watcher. See that cloud? The little round one over the screen?
> **DUSTY ORBIT:** Every other cloud moves. That one doesn't. Not in forty years. I've checked.
> **DUSTY ORBIT:** And anything that looks right at it... gets slurped up. Popcorn buckets. Hats. A whole car.
> **DUSTY ORBIT:** Don't worry, it spits 'em out. Days later. A little damp. Mr. Starling's car came down on a cactus.
> *(The cloud hangs over the screen. Too round. Too still.)*
> **BUCK STARLING:** Folks! It ate my second-best car! The one with the fins!
> **DUSTY ORBIT:** I've got a plan. Mr. Starling's got a box of 3D glasses. Red and blue. Old ones.
> **DUSTY ORBIT:** Through those, you can see it without LOOKING at it. Sideways. Like a ghost in a corner.
> *(The snack bar. A box of old cardboard 3D glasses. One pair is sturdier: metal frames, one red lens, one blue.)*
> **BUCK STARLING:** Those? Those were for our 3D feature! Things jumped right off the screen! Folks fainted! Happily!
> **{PLAYER} got the DOUBLE-FEATURE 3D GLASSES!**
> *(With the glasses on, the cloud shows its outline: a huge flat manta ray shaped like a flying saucer, hiding inside the fluff, eyes half-shut.)*
> **DUSTY ORBIT:** You see it? A sky manta! It's not mean. It's... a sky animal. It eats what stares at it. Like a frog eats flies.
> **DUSTY ORBIT:** So we don't stare. We get its attention another way. Bright light. It loves bright light.
> *(Quest: switch on the drive-in's four big floodlights, one at a time, without looking at the cloud. Walking toward a floodlight means walking with your back to the cloud. If the camera turns toward it, a "DON'T LOOK!" warning flashes, and you have 3 seconds to turn away or a popcorn bucket (your stand-in) gets slurped.)*
> **TRAILER VOICE:** Whatever you do... keep your eyes... on the popcorn.
> **TRAILER VOICE:** ...I peeked. Oh no. *(Vincent's voice gets muffled for a moment.)* I'm fine! It spat me out! It's damp in there!
> *(All four floodlights blaze. The cloud shivers. Then it unfolds: a vast silver manta, gliding down over the screen, curious.)*
> **BATTLE:** Wild Saucermanta Lv 66
> **Battle rule:** each turn, Saucermanta may "Swallow" the Echo that's facing it. You can choose **Look Away** instead of a move: your Echo skips its attack, but the Swallow misses and Saucermanta's Defense drops. A swallowed Echo is sent back to the party (not fainted) and can't come back in for 2 turns. Final Girl rule applies (count your 3 turns from the first Look Away).
> **(if caught):** **DUSTY ORBIT:** "You caught the CLOUD! Nobody's ever caught a cloud!"
> **(if it flees):** **DUSTY ORBIT:** "It went back up. It'll be there. It's always there. Try again tomorrow night."
> *(Either way, the manta coughs up everything it ever swallowed: hats, buckets, a trombone, and Buck's finned car, which lands perfectly in its parking spot.)*
> **BUCK STARLING:** MY CAR! Folks, my car! A little damp! Runs better than ever!
> **DUSTY ORBIT:** Keep the glasses. With them on, you'll see what hides in the dark. Ghosts. Invisible stuff. Cloud animals.

**Result:** a Saucermanta can be caught here once (it returns after MAR-X05 if you didn't catch one). The 3D Glasses reveal hidden things in the dark (see 14.7).

---

### MAR-S22: "Carhop Rush"
**Type:** Side
**Where:** Starlite Drive-In, the snack bar and the parking rows   **Trigger:** Talk to Carhop Dolly Swift at the snack bar   **Needs:** `MAR_TRAM`
**Reward:** **Carhop Roller Skates** (Shoes gear), 10 **Popcorn Balls** (treats), 3,000 coins. Sets `MAR_S22`

> *(A neon snack bar with a checkered floor. A young woman in a paper hat and roller skates spins past with six trays on one arm.)*
> **DOLLY SWIFT:** Order up! Hurry up! Shake a leg, the sauce gets cold! Oh, hi, honey!
> **DOLLY SWIFT:** Dolly Swift, carhop! Every night, a hundred cars, one me. And now THEM.
> *(Under the cars: little purple blobs of jelly with happy faces, slurping up dropped fries. Glooplings.)*
> **DOLLY SWIFT:** Glooplings! They eat a dropped fry, they get bigger. They eat a burger, they get BIGGER.
> **DOLLY SWIFT:** And they're between me and every car on the lot. I need a second carhop! You!
> *(Minigame: deliver 10 orders to the right cars before the timer runs out. Glooplings creep across the lot; touch one and you slide and lose time. Every order they eat, they grow.)*
> **TRAILER VOICE:** IN A WORLD... where dinner... fights back...
> *(Halfway through: a big wobbly Oozeplop sits on the snack bar roof and won't move.)*
> **DOLLY SWIFT:** That one ate the whole fry basket! Shift it, honey! I'll keep the orders warm!
> **BATTLE:** Wild Oozeplop Lv 63
> *(After 10 orders, Dolly spins to a stop and leans on the counter, out of breath.)*
> **DOLLY SWIFT:** You did it! Every car, every tray! Not one fry lost! ...Okay. Some fries lost.
> **{PLAYER} chooses:**
> - "Can the Glooplings have the leftovers?" → **DOLLY SWIFT:** "Aw, honey. Yeah. Yeah they can." *(She sets a bucket of fries on the ground. The Glooplings cheer, wobbling.)*
> - "Do I get a tip?" → **DOLLY SWIFT:** "Ha! You get better than a tip, honey."
> **DOLLY SWIFT:** My spare skates. Broken in. Fast as gossip. You'll fly across the lot.
> **{PLAYER} got the CARHOP ROLLER SKATES!**
> **DOLLY SWIFT:** And Popcorn Balls. Echoes love 'em. Any treat counts if your Echo's counting.
> **{PLAYER} got 10 POPCORN BALLS!**
> **DOLLY SWIFT:** A Gloopling turns Oozeplop at Lv 15. An Oozeplop has to EAT. Twenty treats, then it grows.
> **DOLLY SWIFT:** Then at Lv 50, a Gelatonne grows into an Absorbath. Bigger than the snack bar. Ask me how I know.
> **DOLLY SWIFT:** Popcorn Balls are at Concessions in the Lobby too. Popcorn Pete overcharges. Don't tell him I said so.

**Result:** if you gave the Glooplings the leftovers, Dolly sells you Popcorn Balls here at half price (100 coins). The treat counter is explained in MAR-E12.

---

### MAR-S23: "Check-In, Check-Out"
**Type:** Side
**Where:** The Snowdrift Grand Hotel, the halls, the hedge maze and the Writing Room   **Trigger:** Ride the tram to stop 4 and walk up to the front desk   **Needs:** `MAR_TRAM`
**Reward:** **Snowbound Room Key**, **Snowdrift Lodge Boots** (Shoes gear), a free room (a Healing Inn) at the hotel. Sets `MAR_S23`

> *(A grand mountain hotel buried in snow. Inside: endless carpeted halls with a dizzy zigzag pattern. A fire crackles in a huge lobby. A man in a tailcoat stands behind the desk, smiling much too wide.)*
> **CONCIERGE HEARTHSTONE:** Welcome to the Snowdrift Grand. Your room is ready. It has always been ready. Do enjoy your stay.
> **CONCIERGE HEARTHSTONE:** Aldous Hearthstone, concierge. We have not had a guest in forty winters.
> **CONCIERGE HEARTHSTONE:** The road is closed, of course. The snow, you understand. You may leave whenever you like.
> **CONCIERGE HEARTHSTONE:** Nobody ever likes. Do enjoy your stay.
> *(Two bellhops appear on either side of {PLAYER} at once.)*
> **JASPER:** Luggage, sir or—
> **JUNIPER:** —ma'am or Echo?
> **JASPER:** We'll show you to—
> **JUNIPER:** —Room Twelve-B. It's the best—
> **BOTH:** —room. It has a view.
> *(The halls. Pairs of little hedgehogs with frost on their quills trot past, always side by side, always in step. Twinhogs.)*
> **BATTLE:** Wild Twinhog Lv 57 + Wild Twinhog Lv 57 (double battle)
> *(Room Twelve-B. The door is locked. The key isn't on the hook.)*
> **JASPER:** Oh dear. The key went—
> **JUNIPER:** —into the hedge maze. Again. The hedgehogs—
> **BOTH:** —like to hide it.
> *(The Writing Room on the way: a writer slumps at a desk. A typewriter clacks by itself.)*
> **HESTER INKLEY:** I came here to write the scariest... the scariest...
> *(Clack clack clack. The paper reads: CHECK-OUT TIME IS NEVER. CHECK-OUT TIME IS NEVER.)*
> **HESTER INKLEY:** It keeps finishing my sentences. Badly. I'd write "the scariest story ever told," and it writes THAT.
> *(The hedge maze, buried in snow. Walls of frozen hedge. The Lodge path is slippery; wild Hedgemazes roll across corridors. The Twinhog pairs lead the way if you follow them in step.)*
> **TRAILER VOICE:** The maze... had no end... only more maze... and very good topiary.
> **BATTLE:** Bellhop Jasper (Twinhog Lv 62, Hedgemaze Lv 64), then Bellhop Juniper (Twinhog Lv 62, Blizzarine Lv 64) *(they block the two halves of the maze's center)*
> **JASPER (if you win):** —a lovely loss.
> **JUNIPER (if you win):** Do enjoy your—
> **BOTH:** —stay.
> *(The center of the maze. A frozen fountain. In it, an old brass key on a heavy tag: SNOWDRIFT GRAND. ROOM 12-B. A big Hedgemaze sits on it, rolled into a ball, guarding it.)*
> *(The Hedgemaze unrolls when it sees the Twinhogs with {PLAYER}. It nudges the key over.)*
> **{PLAYER} got the SNOWBOUND ROOM KEY!**
> *(Back at the desk. Concierge Hearthstone smiles even wider.)*
> **CONCIERGE HEARTHSTONE:** You found it. Splendid. Now. Will you be checking out? Or staying another night?
> **{PLAYER} chooses:**
> - "Checking out." → *(see OUT)*
> - "One more night." → *(see STAY)*
> *(OUT: The typewriter in the Writing Room stops. Silence. Then, clack: CHECK-OUT TIME IS... NOW? Hester gasps and starts writing by hand.)*
> **CONCIERGE HEARTHSTONE:** ...Checking out. Of course. Nobody has ever... Thank you. Do come again. I mean that.
> *(STAY: That night, the hotel throws a party for its only guest. The bellhops dance. The Twinhogs dance. The typewriter types: WELCOME BACK. Hester laughs out loud.)*
> **CONCIERGE HEARTHSTONE:** A guest who stays. Forty winters, and we only wanted to be somebody's favorite hotel.
> *(Either way.)*
> **CONCIERGE HEARTHSTONE:** Keep the key. It opens Twelve-B whenever you like. Rest there, free. Do enjoy your stay.
> **CONCIERGE HEARTHSTONE:** And these boots, from the lost-and-found. Forty winters lost. Now found.
> **{PLAYER} got the SNOWDRIFT LODGE BOOTS!**
> **JASPER:** The Twinhogs, by the way—
> **JUNIPER:** —grow into Hedgemazes at Lv 20, in snow. Here, it's always—
> **BOTH:** —snowing.
> **JASPER:** And a Hedgemaze that levels up holding that key—
> **JUNIPER:** —becomes a Typewrath. They—
> **BOTH:** —love that key.
> **HESTER INKLEY:** And a Typewrath at Lv 50 grows into the whole hotel. Overlodge. But only at the research base next door.
> **HESTER INKLEY:** The Arctic Outpost set. Something about the cold, the snow and a scientist's notes. Ugh. It's a writer's thing.

**Result:** Room 12-B is a free Healing Inn. If you chose OUT, Hester finishes her book ("The Hotel That Wanted a Guest") and gives you a signed copy (a Lorebook page). If STAY, the hotel ballroom holds a weekly party where Twinhogs appear twice as often.

---

### MAR-S24: "The Snow Woman's Promise"
**Type:** Side
**Where:** The Snowdrift Grand Hotel grounds, Grandmother Setsu's cottage   **Trigger:** Knock on the cottage door in a blizzard (any night)   **Needs:** `MAR_TRAM`
**Reward:** **Moon Charm** x1 (Setsu makes one more each full moon), a guaranteed **Snowvixen** encounter. Sets `MAR_S24`

> *(A little wooden cottage at the edge of the hotel's pine woods. Snow whirls. Inside: a low table, a teapot, a small old woman wrapped in blankets.)*
> **GRANDMOTHER SETSU:** Come in, come in. Shut the door. The snow keeps every promise. People forget theirs.
> **GRANDMOTHER SETSU:** I am Setsu. I tell stories. Sit. Have tea. I will tell you one. And that is a true story, probably.
> **GRANDMOTHER SETSU:** Long ago, a young woodcutter was lost in a blizzard like this one. He lay down in the snow.
> **GRANDMOTHER SETSU:** A pale fox-woman came out of the white. Breath like frost. Eyes like the moon.
> **GRANDMOTHER SETSU:** She could have left him there. She did not. She warmed him and led him home.
> **GRANDMOTHER SETSU:** "Tell no one you saw me," she said. "Promise." And he promised.
> **GRANDMOTHER SETSU:** And then? The tape of the story is cut there. Snip. Nobody remembers if he kept it.
> **GRANDMOTHER SETSU:** But the fox still comes. Every blizzard. To see if anyone remembers promises.
> *(Outside, in the woods. The snow thickens. A small white fox with icy-blue eyes steps out from behind a pine. It looks at {PLAYER}. A Snowvixen. When you look straight at it, it vanishes. Turn away, and it's closer.)*
> *(Follow it through the woods. It stops at a pine tree where a little wild Belljingle is stuck in a snowdrift, its bells frozen.)*
> **BATTLE:** Wild Blizzarine Lv 64 *(it guards the drift; after the battle it lets you dig the Belljingle out)*
> *(The Belljingle jingles off, happy. The Snowvixen sits in front of {PLAYER} and breathes a cloud of frost. The frost forms letters in the air: DO NOT TELL.)*
> *(Back at the cottage.)*
> **GRANDMOTHER SETSU:** You were out a long time. Did you see anything in the woods? Anything pale?
> **{PLAYER} chooses:**
> - "Nothing. Just snow." → *(see KEEP)*
> - "I saw the snow fox!" → *(see TELL)*
> *(KEEP: Setsu looks at {PLAYER} for a long moment. Then she smiles, slowly, and pours more tea.)*
> **GRANDMOTHER SETSU:** Good. Very good. The story has its ending now. The woodcutter kept his promise.
> *(At the window: the Snowvixen, watching. It bows its head and fades into the snow.)*
> **GRANDMOTHER SETSU:** She will remember you. The next time you see her, she will not run.
> *(TELL: Setsu sighs. She sets down her cup. Outside, the snow stops for a moment, then falls twice as hard.)*
> **GRANDMOTHER SETSU:** Ah. So that is how it ends. The fox goes away for a while. That is the old ending.
> **GRANDMOTHER SETSU:** But she always comes back. Next blizzard. The snow forgives. Slowly.
> *(Either way.)*
> **GRANDMOTHER SETSU:** Here. A Moon Charm. Pale glass. I make them on full moon nights.
> **{PLAYER} got the MOON CHARM!**
> **GRANDMOTHER SETSU:** A Snowvixen grows into a Blizzarine at Lv 24, in snow. Here, the snow never stops.
> **GRANDMOTHER SETSU:** Hold up the Moon Charm to a Blizzarine at midnight. Only midnight. It becomes Yukimantle, the snow's own cloak.
> **GRANDMOTHER SETSU:** Come back each full moon. I will have another charm. And another story. Probably true.

**Result:** KEEP: the next night, a Snowvixen Lv 60 waits by the cottage and doesn't vanish; if caught, it starts at 3 Bond hearts. TELL: the Snowvixen appears again after 1 in-game day, as a normal encounter. Setsu makes 1 Moon Charm each full moon (talk to her).

---

### MAR-S25: "The Naughty List"
**Type:** Side
**Where:** The Snowdrift Grand Hotel, the gift shop and guest rooms   **Trigger:** Talk to Toymaker Nils Bellweather in the gift shop   **Needs:** `MAR_S23`
**Reward:** **Holly Wreath** (key item: unlocks Nils's Christmas Eve snowball battle), 5 Popcorn Balls, a Toy Lantern (decoration). Sets `MAR_S25`

> *(A cozy gift shop full of wooden toys, snow globes and ribbons. A round man with a white beard and spectacles carves a little wooden goat.)*
> **NILS BELLWEATHER:** Ho. Just the one. Three is trademarked by somebody bigger.
> **NILS BELLWEATHER:** Nils Bellweather. Toymaker. I've been snowed in here forty winters. Plenty of time for carving.
> **NILS BELLWEATHER:** I keep two lists. A Nice List. And a Working On It List. Nobody is ever naughty. Only working on it.
> **NILS BELLWEATHER:** But SOMEBODY got hold of my lists. And now he's visiting all the "Working On It" rooms.
> *(Jingling, down the hall. A shaggy goat kid with curly horns and a string of brass sleigh bells trots past, a sack over its shoulder. A Belljingle.)*
> **NILS BELLWEATHER:** That one! He knocks. He rings. He leaves a lump of coal. Real coal. Very rude.
> **NILS BELLWEATHER:** Help me catch up with him. Before he coals the whole third floor.
> *(Follow the jingling. Each room you reach, a grumpy guest is holding a lump of coal.)*
> **GRUMPY GUEST 1 (Mr. Prickett):** Coal! I said ONE mean thing about the soup! ...Okay, several. It was cold soup.
> **GRUMPY GUEST 2 (Miss Dorrit):** Coal. Because I never say thank you. ...Thank you for asking about it, I suppose.
> **GRUMPY GUEST 3 (Little Rudy):** I hid my sister's mittens. But I gave them BACK. Mostly. One mitten.
> *(Each guest: choose "Do something nice now" (they help you with a clue) or "That's fair" (they grumble, no clue).)*
> *(Clues lead to the attic. The Belljingle sits on a pile of coal, chewing on Nils's lists. A huge horned shadow fills the wall behind it: a Naughtyhorn, its big brother, guarding the pile.)*
> **BATTLE:** Wild Naughtyhorn Lv 65 *(if you got 3 clues, it starts with lowered Defense: "Somebody's been NICE. I can tell.")*
> *(After the battle, the Belljingle drops the lists. They're chewed. Every name is in the "Working On It" column now.)*
> **NILS BELLWEATHER (arriving):** Oh, you little goat. You ate the Nice List. Now everyone is Working On It. ...Including me.
> **{PLAYER} chooses:**
> - "Maybe that's okay. Everyone's working on it." → **NILS BELLWEATHER:** "Ho. ...Ho. You know, that might be the best list I ever kept."
> - "Make him say sorry." → *(The Belljingle bows, bells jingling. It hands every guest a wooden toy from the sack instead of coal.)*
> **NILS BELLWEATHER:** Now. A secret, since you were nice. Mostly nice. Working on it.
> **NILS BELLWEATHER:** A Belljingle becomes a Naughtyhorn at Lv 25, in snow. Then it's stubborn. Thinks it's never wrong.
> **NILS BELLWEATHER:** It only grows once it learns what losing feels like. On Christmas Eve. December twenty-fourth.
> **NILS BELLWEATHER:** Lose a battle on Christmas Eve with a Naughtyhorn in your party, then level it. Yuletower!
> **NILS BELLWEATHER:** Don't want to lose a real battle? Take this wreath. On Christmas Eve, come find me.
> **NILS BELLWEATHER:** We'll have a snowball fight. I'll use my big team. You'll lose. Happily. It counts!
> **{PLAYER} got the HOLLY WREATH!**

**Christmas Eve (Dec 24, in-game), with the Holly Wreath:** Nils offers an exhibition snowball battle: Nils (Yuletower Lv 85, Yuletower Lv 85). Losing it costs no coins and counts as a lost battle for Naughtyhorn. Winning it gives a Golden Snowglobe (decoration) and he offers again. **NILS:** "Ho! You won?! Nobody wins! ...Again! I insist! You're on the Nice List for being stubborn!" Miss Matinee counts down the days (MAR-E06).

---

### MAR-S26: "Slow Dance at Dreamlane High"
**Type:** Side (split evolution: Promswan → Tiaragale or Crowncygne)
**Where:** Dreamlane Suburbs, Dreamlane High gym   **Trigger:** Talk to Daisy Swale outside the gym at night   **Needs:** `MAR_TRAM`
**Reward:** **Cygnelle** (gift, Lv 55), **Letterman Jacket** (Top gear), a Prom Photo (Lorebook page). Sets `MAR_PROM`, `MAR_S26`

> *(A school gym decorated with paper stars, a disco ball and a banner: DREAMLANE HIGH PROM. "STARS AND STREAMERS!" The banner is old. The prom has been going on for forty years.)*
> *(Outside, by the bike racks, a girl in a homemade pink dress holds a small white cygnet. A Cygnelle. Its eyes glow faintly when she's nervous.)*
> **DAISY SWALE:** I wasn't going to come to the prom. THE PROM. Sorry. Loud. I get loud when I'm nervous.
> **DAISY SWALE:** Daisy Swale. This is Wisp. She's a Cygnelle. When I'm scared, she makes the lights flicker.
> **DAISY SWALE:** Everyone thinks it's me. It's sort of me. We're kind of connected.
> **DAISY SWALE:** Somebody nominated me for Prom Queen. Me. Nobody's ever even said hi to me.
> **DAISY SWALE:** I think it's a joke. A prank. I can feel it. Wisp can feel it.
> **{PLAYER} chooses:**
> - "I'll go in with you." → **DAISY SWALE:** "You will? REALLY? Sorry. Loud. ...Okay."
> - "Let's find out if it's a prank." → **DAISY SWALE:** "Like detectives? At a prom? ...Okay. Okay okay."
> *(Inside: a crowd of teens, dancing in slow motion. A DJ booth. A stage with two thrones. Above the stage, in the rafters, something glitters.)*
> **DJ SPARKLE TRAN:** This one goes out to everybody hiding by the punch bowl! That's you two!
> **BATTLE:** Prom King Brock (Cygnelle Lv 61, Flockmind Lv 63, Partymask Lv 64) *("Every prom needs a king. Every king needs a battle.")*
> **PROM KING BROCK (if you win):** Crown's yours. Sort of. Don't take it, it's rented.
> **PROM KING BROCK:** Hey. Uh. The prank? It wasn't me. I voted for Daisy. For real. She helped me with math once.
> *(Climb to the rafters (optional): two giggling sugar gliders in sunglasses, Mischglides, have rigged a giant bucket over the throne. It's full of silver glitter and cold punch.)*
> *(If you climb up: battle Wild Mischglide Lv 62. After it, the bucket is still there, wobbling. You can't reach it in time.)*
> *(The DJ booms: "YOUR PROM QUEEN... DAISY SWALE!" The spotlight hits her. She walks to the stage, shaking. Wisp's eyes glow brighter. The bucket tips.)*
> *(SPLOOSH. Silver glitter and punch, everywhere. The room goes silent. Someone giggles.)*
> *(Wisp's eyes blaze. Every light flickers. Chairs lift off the floor. Paper stars spin. The disco ball starts to turn very, very fast.)*
> **TRAILER VOICE:** And on prom night... everything... went... WRONG.
> **DAISY SWALE:** I KNEW it. I knew it was a joke. Wisp, it's okay, it's— Wisp, STOP—
> **{PLAYER} chooses:**
> - Walk onto the stage and stand next to her. → *(see STOOD)*
> - "Show them, Daisy! Let it out!" → *(see CROWN)*
> *(STOOD: {PLAYER} climbs onto the stage, covered in glitter now too, and stands right next to Daisy. {STARTER} hops up on her other side. The chairs stop. Daisy looks at you.)*
> **{PLAYER} chooses:**
> - Laugh. → *(Daisy laughs too, a snort. Then Brock laughs. Then the whole gym laughs WITH her. The chairs float gently down. Wisp's eyes glow soft and gold.)*
> - Offer her a dance. → *(The DJ switches to a slow song. You dance, badly, glitter flying. Couples join in. The lights steady to a warm glow.)*
> **DAISY SWALE:** ...That was the worst night of my life. For like a minute. And now it's the best? How?
> *(CROWN: Daisy straightens up. Her eyes glow like Wisp's. The lights go dark, all but the spotlight. The disco ball stops in midair. The two Mischglides float down from the rafters, upside down, and squeak "sorry!")*
> **DAISY SWALE:** Okay. Okay. That's ENOUGH. Everybody. Sit. Down.
> *(Every chair floats under every person and sets them down. Gently. Perfectly. The whole gym stares at her. Then Brock starts clapping. Then everyone does.)*
> **DAISY SWALE:** ...Did I just make a whole gym sit down? Wisp, did WE do that?
> *(Either way: a prom photo flash. Daisy, Wisp, {PLAYER} and {STARTER}, covered in glitter.)*
> **DAISY SWALE:** Wisp had a clutch of eggs this spring. One's hatched. She wants you to have her.
> **{PLAYER} got CYGNELLE!**
> **PROM KING BROCK:** And take my jacket. It's a letterman. I lettered in "running away from the cafeteria monster."
> **{PLAYER} got the LETTERMAN JACKET!**
> **DAISY SWALE:** Cygnelles become Promswans at Lv 18. Then... it depends on what happens at their prom.
> **DAISY SWALE:** If you stand by it, through the worst part, and its Bond is max: level it at 36 or more. Crowncygne.
> **DAISY SWALE:** And then a Crowncygne, at its next level, is a Promregent. Everyone applauds. Every time.
> **DAISY SWALE:** But if it lets the storm out... on a blood moon night, in the Lobby, at 36 or more: Tiaragale. Thunder in a tiara.
> **DAISY SWALE:** Neither one's wrong. Wisp says both of those are me. LOUD. Sorry.

**Result:** `MAR_PROM` = `STOOD` or `CROWN`. Daisy's later lines change ("I go to every dance now" / "Nobody pranks me anymore. They just wave. Nervously."). The Mischglides from the rafters become Glidget hints (see MAR-S30). The prom keeps going every night; now it's a fun one.

---

### MAR-S27: "The Twist"
**Type:** Side (split evolution: Glimpsur → Sightmentor or Twistghast)
**Where:** Hilltop Haunted House, the parlor and the Cold Room   **Trigger:** Enter the Cold Room with a Seelemur-line Echo in the party, or talk to Mr. Ambrose Lark after MAR-S06   **Needs:** `MAR_S06`
**Reward:** the **Twist Ending** event (sets `MAR_TWIST`), the Portrait Gallery opens (Portrapuss), 10,000 coins. Sets `MAR_S27`

> *(The parlor of the Hilltop Haunted House. Firelight. A tea set. An old gentleman in a sepia-brown suit sits in a wingback chair, smiling. He seems a little faded, like an old photograph.)*
> **MR. LARK:** Welcome, welcome. Do sit. I'd take your coat, but I'm all thumbs.
> **MR. LARK:** Ambrose Lark. I host the house. Somebody has to. It breathes, you know. It gets lonely.
> **MR. LARK:** I helped those yellow-jacket children, the ones who kept splitting up. Gave them all the tips.
> **MR. LARK:** Nobody ever drinks my tea, though. I make a pot every day. Every day it goes cold.
> *(In the Cold Room upstairs: a quiet grey lemur with huge round eyes sits on the floor. It stares at an empty armchair. Its breath steams. A Seelemur.)*
> **TRAILER VOICE:** Some eyes... notice... what the rest of us... walk right past.
> **TRAILER VOICE:** ...Those eyes belong to a lemur. I was going for a mood.
> *(The Seelemur looks at {PLAYER}, then at the armchair, then at {PLAYER} again. It wants you to follow it.)*
> *(It leads you through the house: the hall, the stairs, the library. Everywhere it stops, there's a sign of Mr. Lark. A teacup on the stairs. His hat on a hook. A photo on the piano.)*
> *(The photo: the house, long ago, bright and new. On the porch, a family waving. And Mr. Lark, exactly as he looks now, holding a teacup, a family ring on his finger. The date on the frame is very, very old.)*
> **ROXANNE (on the Pageturner):** Hey, it's the Spooky Squad! Toby says hi. Toby, stop. Quick question?
> **ROXANNE (on the Pageturner):** That nice old guy who gave us tips? Priya says she walked right through his chair.
> **ROXANNE (on the Pageturner):** Like, THROUGH it. Is that normal for this house? Asking for five friends.
> *(Back in the parlor. Mr. Lark pours tea that never quite reaches the cups. The Seelemur sits at his feet, looking up at him, very gently.)*
> **{PLAYER} chooses:**
> - Show him the photograph. → *(see TWIST)*
> - "Never mind. Thanks for the tea." → *(see NOT YET)*
> *(TWIST: Mr. Lark takes the photo. His hand doesn't quite hold it; it floats. He looks at it for a long time.)*
> **MR. LARK:** ...Oh. Oh, my. That's the day the house was finished. That's me. That's... a very long time ago.
> **MR. LARK:** I've been the one in the walls all along, haven't I. The creak on the stairs. The cold in that room.
> **MR. LARK:** I thought I was the host. I was the ghost. Ha. Only one letter different. Well. Two.
> *(The Seelemur climbs into his lap. It can't, quite, but it tries, and he laughs.)*
> **MR. LARK:** And you saw me the whole time. You weren't scared of me. You were waiting for ME to see.
> **{PLAYER} chooses:**
> - "Are you okay?" → **MR. LARK:** "I'm better than okay. I finally know my own story. Do you know how rare that is?"
> - "What happens now?" → **MR. LARK:** "Now? I make tea, as always. But I'll stop worrying that it goes cold."
> *(The fire burns brighter. The house breathes in, and out, and for the first time it sounds like a sigh of relief.)*
> **MR. LARK:** My family ring. I lost it in the gallery, years ago. The Seelemur found it. Look. On its tail.
> *(Your Seelemur-line Echo now has a faint glow on its tail. On its summary page: "Saw the Twist Ending.")*
> **MR. LARK:** Its eyes are different now. It knows the secret every ghost story hides. It'll grow differently.
> **MR. LARK:** And my old portrait gallery? It's unlocked. There's a cat in one of the paintings. She bites pianos. Mind her.
> *(NOT YET: Mr. Lark smiles and pours another cup. The Seelemur sighs. You can come back and show him the photo anytime.)*
> **MR. LARK:** Come again! The tea will be ready. It's always ready. It's always... cold. Hm.
> **Seelemur tips (from Mr. Lark, either way):**
> **MR. LARK:** A Seelemur grows into a Glimpsur at Lv 22, in a cold place. My Cold Room is very cold. Sorry.
> **MR. LARK:** Raise a Glimpsur with all your heart. Max Bond, Lv 42 or more. It becomes a Sightmentor. A wise guide.
> **MR. LARK:** But if it has seen the Twist Ending, here, with me... level it and it becomes a Twistghast.
> **MR. LARK:** And a Twistghast, at its next level, finds peace. Revealemur. That one glows like morning.

**Result:** `MAR_TWIST` is set, and **every Glimpsur in your party or Lorebook box** counts as having seen the event (the Twist Ending story event at the Hilltop Haunted House). After `MAR_TWIST`, Mr. Lark's tea is "warm" (it heals the party in the parlor once a day) and the Portrait Gallery opens: Portrapuss appears there (Lv 64; it jumps out of a painting of a fluffy white cat when you play the gallery piano; Final Girl rule doesn't apply, it's not Fright).

---

### MAR-S28: "Same Day Again"
**Type:** Side (split evolution: Partymask → Repeatdusk or Loopbreaker)
**Where:** Dreamlane Suburbs, the birthday house   **Trigger:** Knock on the house with balloons on the mailbox at night   **Needs:** `MAR_TRAM`
**Reward:** **Loopossum** (gift, Lv 55), a Slice of Birthday Cake (treat), Tess's Party Crown (decoration). Sets `MAR_S28`

> *(A house with balloons tied to the mailbox. Through the window, a birthday party. Streamers. A cake. A girl in a party hat sits at the table with her chin in her hands.)*
> **TESS DAYBREAK:** Happy birthday to me. Again. Again. Again.
> **TESS DAYBREAK:** Tess Daybreak. It's my birthday. It's been my birthday for forty years. Every day. Same day.
> **TESS DAYBREAK:** I wake up. Cake. Party. Then at midnight, a masked thing in a cake-face mask jumps out and—
> *(A party horn honks somewhere in the house. The lights go out.)*
> **TESS DAYBREAK:** —and it SPLATS everyone with frosting. And I wake up. Same morning. Same cake. Again.
> **TESS DAYBREAK:** I've tried everything. Hiding. Locking the doors. Not having cake. (That was the worst loop.)
> **TESS DAYBREAK:** I think if somebody unmasks it, the day finally ends. But I can never catch it.
> **{PLAYER} chooses:**
> - "Let's catch it together." → **TESS DAYBREAK:** "Together? Nobody's ever been in the loop with me. ...Okay. Let's go."
> - "How many loops have you tried?" → **TESS DAYBREAK:** "Four thousand, three hundred and twelve. This is the first one with an Echoweaver."
> **Loop mechanic:** The party runs from 9 PM to midnight in about 3 minutes of play. Each loop, the masked thing appears somewhere different. If it splats your lead with frosting (a jump-scare battle you can't win yet), your lead "faints" (silly, sticky, unhurt) and you wake at 9 PM, revived. Each loop gives one clue. The game counts each faint-and-revive.
> *(Loop 1: it jumps from the closet. SPLAT. Wake up. Tess hands you cake.)*
> **TESS DAYBREAK:** Welcome to my life. Have cake. You'll want the energy.
> *(Loop 2: it jumps from the fridge. Clue: frosting footprints, small, with a tail print.)*
> *(Loop 3: it's in the attic. Clue: it's carrying a party crown with a name scratched on it: "LOOPY.")*
> *(Loop 4: Tess remembers.)* **TESS DAYBREAK:** "Loopy... that was my Loopossum's name. When I was little. She ran away on my birthday. Forty years ago."
> *(Loop 5: hide under the table with Tess and watch. The masked thing tiptoes in: a little opossum wearing a big plastic cake-face mask, holding a frosting cannon. It looks at the cake and sniffles.)*
> *(Loops 6 to 8: chase it through the house: stairs, garden, garage. Each loop it's faster. Each loop you're faster.)*
> *(Loop 9: you're waiting for it in the hall. It walks right into you. This time you can battle it.)*
> **BATTLE:** Wild Partymask Lv 64 (you can't Ink it; after 3 turns, choose "Unmask")
> *(Under the mask: an old opossum with grey whiskers and a party hat. It looks at Tess and drops the cannon.)*
> **TESS DAYBREAK:** ...Loopy?
> **TESS DAYBREAK:** You were doing this? The whole time? Why?
> *(The Partymask points at the cake, then at Tess, then at the calendar on the wall. The calendar is stuck on one page.)*
> **TESS DAYBREAK:** You didn't want my birthday to end. Because it was the last day we had together.
> **{PLAYER} chooses:**
> - "Let tomorrow come. She'll still be here." → *(see BREAK)*
> - "One more loop. For both of you." → *(see REPEAT)*
> *(BREAK: Tess hugs the old opossum. The clock strikes midnight. Nobody gets splatted. The calendar flips. Sunrise comes through the window for the first time in forty years.)*
> **TESS DAYBREAK:** It's... tomorrow. It's TOMORROW! I'm a whole day older! I've never been so happy to be older!
> *(REPEAT: Tess laughs and pulls the opossum up onto a chair. One more party, all three of you. At midnight, the Partymask puts its mask back on, looks at Tess, and then takes it off again by itself. The calendar flips.)*
> **TESS DAYBREAK:** One more. Then tomorrow. You knew that, didn't you, Loopy? You just needed one more.
> *(Either way.)*
> **TESS DAYBREAK:** Loopy had babies before she ran off, apparently. In my garage. For forty years. This one's yours.
> **{PLAYER} got LOOPOSSUM!**
> **TESS DAYBREAK:** Loopossums are weird. A Loopossum grows up on YOUR birthday. Lv 20 or more, on your actual birthday.
> **TESS DAYBREAK:** Tell Miss Matinee when your birthday is. She keeps the calendar. She'll know.
> **TESS DAYBREAK:** Then a Partymask grows into a Repeatdusk at Lv 40. That's the one that loves the loop.
> **TESS DAYBREAK:** But if a Partymask faints and gets revived nine times in one day, it learns. Like Loopy did tonight.
> **TESS DAYBREAK:** It becomes a Loopbreaker. And a Loopbreaker, next level, wakes up to a real sunrise. Sunrisossum.
> **TESS DAYBREAK:** Nine loops. One day. Trust me. I'm an expert in loops.

**Result:** Loopossum joins. On your summary page, a Partymask's "Loops today" counter shows faint-and-revive count for the current in-game day (resets at midnight). Revives from items, Healing Inns, and moves all count. Tess's house now holds a different party every day ("It's Tuesday's party! I've never HAD a Tuesday party!").

---

### MAR-S29: "Campfire Rumors"
**Type:** Side (split evolution: Cabinchuck → Neighborbuck or Rumorchuck)
**Where:** Camp Lost Pines, the tents, the lake and the Mossgrove cabin   **Trigger:** Sit at the Lost Pines campfire at night   **Needs:** `MAR_TRAM`
**Reward:** **Counselor's Friendship Lanyard** (Accessory gear), the **Campfire Rumor** (sets `MAR_RUMOR`), 5 Shepherd's Biscuits. Sets `MAR_BURL`, `MAR_S29`

> *(A campfire in a clearing of tall pines. Two teens in matching camp shirts hug their knees. A flashlight under a chin.)*
> **CHAZ:** So there are these two guys. In the cabin. Up the hill. BIG guys.
> **KIMBERLY:** HUGE guys.
> **CHAZ:** And they've got these woodchuck Echoes. And at night, the woodchucks go out and... they...
> **KIMBERLY:** They chew down the whole forest! And they eat CANOES.
> **CHAZ:** Whole canoes.
> **KIMBERLY:** And if you hear a rumble in the dark? That's them. Coming for your marshmallows.
> **CHAZ:** And they never, EVER blink.
> *(This is the Campfire Rumor. The Lorebook writes it down: "Heard the Campfire Rumor." Sets `MAR_RUMOR`.)*
> **TRAILER VOICE:** IN A WORLD... where nobody... checked their facts...
> *(The next morning. The cabin up the hill. Two very big men in plaid are trying to fix a porch step. They keep apologizing to each other. A pair of chubby woodchucks in tiny work shirts hand them nails. Woodchums.)*
> **BURL MOSSGROVE:** Oh! Company! We're real sorry about the noise last night. That was a fish. A big one. We let it go.
> **BURL MOSSGROVE:** Burl Mossgrove. This is my brother Otto. Otto doesn't talk much. He nods. Nod, Otto.
> *(Otto nods.)*
> **BURL MOSSGROVE:** We come up every summer to fish and fix up the cabin. Those kids down the hill keep screaming at us.
> **BURL MOSSGROVE:** I waved at one. She ran into a tree. Then she ran into the lake.
> **BURL MOSSGROVE:** I pulled her out. Now she says I tried to "drag her off."
> **BURL MOSSGROVE:** We just want to be good neighbors. Could you... help us say hi? Without anybody screaming?
> *(Quest: three misunderstandings to clear up. Each one: watch a scene, then choose how to fix it.)*
> *(1. The "rumble in the dark": Otto's old truck. Its engine growls. The kids hear it every night. Choice: put a "FRIENDLY TRUCK" sign on it, or teach the kids the truck's name ("Gertie").)*
> *(2. The "missing canoe": the Woodchums borrowed it to fix a hole. Choice: return it with the hole fixed, or with a bow painted on it.)*
> *(3. The "eaten marshmallows": Kimberly dropped them in the woods. The Woodchums found them and lined them up on a log to give back. Choice: deliver them yourself, or let the Woodchums carry them down.)*
> **BATTLE:** Ranger Holloway (Woodchum Lv 62, Cabinchuck Lv 64, Pursuell Lv 64) *(he's "investigating the reports" until you beat him)*
> **RANGER HOLLOWAY (if you win):** Leave no trace. Of my winning streak. Fine. What do I tell the kids?
> *(Evening. The campfire. Chaz and Kimberly, Burl and Otto, the Woodchums, Ranger Holloway, {PLAYER}. Everyone's very tense.)*
> **KIMBERLY:** Okay. So. Are you two... going to eat us?
> **BURL MOSSGROVE:** Ma'am, we're vegetarians. We brought potato salad.
> **{PLAYER} chooses (what to tell the campers):**
> - "They're just two nice guys on vacation." → *(see TRUTH)*
> - "Actually, the rumor's kind of a better story." → *(see RUMOR)*
> *(TRUTH: Chaz stares at the potato salad. Then he takes some. Then Kimberly does. Otto nods at them. Kimberly nods back. By the end of the night they're all singing.)*
> **CHAZ:** I'm really sorry I said you eat canoes.
> **BURL MOSSGROVE:** That's all right. We did chew one a little. It was an accident. Otto was hungry.
> *(Otto nods.)*
> *(RUMOR: {PLAYER} tells the rumor again, bigger. The kids scream and run. Burl sighs. Otto nods, slowly, sadly. Out in the dark pines, something huge and shadowy, made of every scary tale, rustles.)*
> **BURL MOSSGROVE:** Well. That's one way to end a camping trip. I guess we're the scary story now, Otto.
> *(Otto nods. A Woodchum hugs his leg.)*
> **BURL MOSSGROVE:** Not your fault, kid. Stories get away from everybody. Just be careful which ones you feed.
> *(Either way.)*
> **BURL MOSSGROVE:** Here. A lanyard I made at a craft hut once. Ma always said friendship takes practice.
> **{PLAYER} got the COUNSELOR'S FRIENDSHIP LANYARD!**
> **BURL MOSSGROVE:** About the Woodchums. They grow into Cabinchucks at Lv 20. Builders. Fixers.
> **BURL MOSSGROVE:** Love a Cabinchuck to max Bond, level it at 38 or more, and it's a Neighborbuck. Best neighbor in the woods.
> **BURL MOSSGROVE:** But if it's heard that rumor... and you treat it cold, low Bond... it becomes what they all said. A Rumorchuck.
> **BURL MOSSGROVE:** And a Rumorchuck, next level, grows into the whole scary story. Myththicket. Big as the pines.
> **BURL MOSSGROVE:** It's not bad. It's just lonely. Like Otto before he met his Woodchum.
> *(Otto nods. Then he smiles. It's a really nice smile.)*

**Result:** `MAR_RUMOR` is set by hearing the campfire story (every Cabinchuck you own counts as having heard it). `MAR_BURL` = `TRUTH` (the Mossgrove cabin sells Shepherd's Biscuits and fishing bait; the campers invite you to sing-alongs) or `RUMOR` (the campers avoid the cabin; Stickwood encounters at night are 25% more frequent, because "the woods remember a good scare"). Low Bond means 0 hearts, like Cracklette (`01`, PRO-E03).

---

### MAR-S30: "Three Rules"
**Type:** Side (split evolution: Glidget → Snugglider or Mischglide)
**Where:** Deadmart Mall, Curio Corner   **Trigger:** Talk to Mrs. Philippa Thimble after MAR-S26, or enter Curio Corner after `MAR_STUB_4`   **Needs:** `MAR_S26` or `MAR_STUB_4`
**Reward:** **Glidget** (gift, Lv 55), a **Midnight Snack** in a sealed tin. Popcorn Pete starts selling Midnight Snacks (after midnight only, 800 coins). Sets `MAR_S30`

> *(A dusty little shop between a pretzel stand and a hat store. Cuckoo clocks, lamps with tassels, jars of buttons. Behind the counter, a stern old woman in half-moon glasses holds a covered birdcage.)*
> **MRS. THIMBLE:** We're closed. We're always closed. That's why the door was open. Come in.
> **MRS. THIMBLE:** Philippa Thimble. Curio Corner. I don't sell him. I trust him to someone. There's a difference.
> *(She lifts the cover. Inside: a round, fuzzy sugar glider with huge ears and enormous dark eyes. It coos. A Glidget.)*
> **MRS. THIMBLE:** I heard about the prom. The bucket. Two scaly little gliders in sunglasses.
> **MRS. THIMBLE:** They were his brothers. Sweet as this one, once. Then somebody broke the rules.
> **MRS. THIMBLE:** So. If you want him, you'll promise me three rules. My rules. Not anybody else's.
> **MRS. THIMBLE:** Rule one. Shade, not sunshine. Soft light is fine. Hard sun makes him squint and cry.
> **MRS. THIMBLE:** Rule two. You say goodnight to him. Every night. Out loud. He listens for it.
> **MRS. THIMBLE:** Rule three. The kitchen closes at midnight. After midnight, no snacks. None. Not a crumb.
> **{PLAYER} chooses:**
> - "I promise." → **MRS. THIMBLE:** "Good. People always promise. We'll see."
> - "What happens if I break rule three?" → **MRS. THIMBLE:** "Mischief. Scales. Sunglasses. Chandeliers. Don't."
> **MRS. THIMBLE:** Now prove it. One night with him, here in the mall. I'll be watching. I'm always watching.
> **Night test:** walk the mall with the Glidget on your shoulder from 10 PM to 1 AM (about 4 minutes).
> *(10 PM. The food court lights are harsh and white. Choose: walk under the lights, or around by the dim fountain. Fountain = good.)*
> *(11 PM. The Glidget yawns. A prompt: "Say goodnight?" Choose yes = good.)*
> *(Midnight. The pretzel stand's Shamblebun waves a fresh pretzel at you. The Glidget's ears perk up. It reaches for it.)*
> **{PLAYER} chooses:**
> - "No. Kitchen's closed." → *(The Glidget pouts. Then it curls up in your hood and sleeps.)*
> - Give it a tiny bite. → *(It eats it. Its fur ripples. Its ears go spiky. It giggles a very naughty giggle. Then it's normal again. For now.)*
> *(1 AM. Back at the shop.)*
> **MRS. THIMBLE (if you kept all three):** Hm. All three. Fine. He's yours. Be good to him. He'll be good to you. Mostly.
> **MRS. THIMBLE (if you gave the bite):** You broke rule three. I saw. Of COURSE I saw. ...He's still yours. People learn. Usually.
> **{PLAYER} got GLIDGET!**
> **MRS. THIMBLE:** Now the bit you'll need. And the bit I hate.
> **MRS. THIMBLE:** Keep the rules. Love him all the way, max Bond. Level him at 30 or more, in the daytime, out of hard sun.
> **MRS. THIMBLE:** He becomes a Snugglider. Soft. Glowing. Sleeps on your head.
> **MRS. THIMBLE:** Marquee daylight is soft. It counts. So does any room indoors. Not a sunny beach. Never a sunny beach.
> **MRS. THIMBLE:** And the other way. I'll give you this tin because I'd rather you know than guess.
> *(She slides a little sealed tin across the counter. On the lid, in her handwriting: DO NOT OPEN AFTER MIDNIGHT.)*
> **{PLAYER} got a MIDNIGHT SNACK!**
> **MRS. THIMBLE:** If he levels up after midnight, holding that snack, he becomes a Mischglide. The scaly one.
> **MRS. THIMBLE:** And a Mischglide at its very next level? Leads a whole gang. Prankmaw. Sunglasses. Popcorn everywhere.
> **MRS. THIMBLE:** Some trainers want that. I won't judge. Out loud.
> **MRS. THIMBLE:** Popcorn Pete sells those snacks, too. After midnight only. That man has no rules at all.

**Result:** if you kept all three rules in the night test, the Glidget starts at 3 Bond hearts. If you gave the bite, it starts at 1, and Mrs. Thimble says "Rule three, dear" every time you visit. The Mischglides from the prom are found again in the Lobby's balcony as a wild double battle at night (Lv 62), but they can't be Inked ("They're on a break").

---

### MAR-S31: "Sealed With Red Tape"
**Type:** Side
**Where:** Vault Video, the back room; then Static Video   **Trigger:** Knock on the door wrapped in red tape at the back of Vault Video   **Needs:** `MAR_TRAM`
**Reward:** **Roll of Red Tape** x1 (Juno sells more after: 2,000 coins), 5 Reel Ink. Sets `MAR_S31`

> *(The back of the video superstore. A door with red tape stuck around every edge, in an X across the middle, over the keyhole. A sign: DO NOT OPEN. SERIOUSLY. lol.)*
> **JUNO KESSLER (through the door):** lol. Hi. Don't open that door. lol. Seriously.
> **JUNO KESSLER:** Juno. I live back here. With the computers. I haven't been out in "a while." Like, a big while.
> **JUNO KESSLER:** The tape keeps THEM out. The screen moths. They come out of the monitors at night.
> **JUNO KESSLER:** They float around and they just... stare at you. They don't do anything. They just want to be in the room.
> **JUNO KESSLER:** That's the creepiest part, honestly. Who just wants to be in the room?
> **{PLAYER} chooses:**
> - "Maybe they're lonely." → **JUNO KESSLER:** "...lol. Okay. That's a lot. That's a lot for a Tuesday."
> - "Can I come in?" → **JUNO KESSLER:** "If you take the tape off, they get in. If you don't, you can't. Pick."
> *(The monitor wall in the main store. Fifty screens of static. One by one, small grey moths with screen-shaped wings flutter out of them. Screenmoths. They gather by the taped door, very quietly.)*
> **TRAILER VOICE:** They came through the screens... not to scare... but to be... near someone.
> **BATTLE:** Wild Dialupwing Lv 64 *(it screeches like an old modem; after the battle, it lands on the door and taps)*
> *(At the door, the moths wait. Juno types on the other side. Click click.)*
> **{PLAYER} chooses:**
> - Peel off the red tape. → *(see OPEN)*
> - Leave it, and slide a note under the door. → *(see NOTE)*
> *(OPEN: the tape comes off in one long red ribbon. The door creaks. The moths flutter in and settle on Juno's monitors, her lamp, her shoulders. She freezes. Then she laughs. A real one, out loud, no "lol.")*
> **JUNO KESSLER:** ...They're warm. Like little screens. Okay. Okay, you can stay. Don't touch the keyboard.
> *(NOTE: {PLAYER} writes "THEY'RE NICE. COME OUT WHEN YOU'RE READY." A pause. Then the door opens a crack. One moth flies in. Juno doesn't shoo it.)*
> **JUNO KESSLER:** ...One. One is okay. One is a good number. Hi. Hi, little guy.
> *(Either way, Juno hands out the roll of tape, rolled back up neatly.)*
> **JUNO KESSLER:** Here. The tape. I don't think I need this much of it anymore. lol. Weird.
> **{PLAYER} got a ROLL OF RED TAPE!**
> **JUNO KESSLER:** Moth notes, since you're nice. A Screenmoth only grows up at a video store. The OLD one. Static Video.
> **JUNO KESSLER:** Level one up inside Static Video, and it becomes a Dialupwing. Yes, like the noise.
> **JUNO KESSLER:** A Dialupwing at Lv 44 or more, holding red tape, seals itself in. Tapesealed. It's... cozy? lol.
> **PROFESSOR STATIC (if you visit Static Video with a Screenmoth):** "Rule number fifteen: be nice to anything that comes out of a TV. Ask the Wellwisp!"

---

### MAR-S32: "Be Mine, Miner"
**Type:** Side
**Where:** Starlite Drive-In, the Old Mesa Mine   **Trigger:** Talk to Miner Hap Hollister at the mine mouth   **Needs:** `MAR_TRAM`
**Reward:** **Candy Heart** x3 (Concessions sells them in February, 300 coins each), Miner's Lamp (decoration), 4,000 coins. Sets `MAR_S32`

> *(A wooden mine entrance in the side of the red mesa. Rails. A cart. A man in a hard hat with a little heart drawn on it, humming.)*
> **HAP HOLLISTER:** ♪Hm-hm-hmm, be my... something...♪ Oh! Watch your head, kid. Low beams.
> **HAP HOLLISTER:** Hap Hollister. Last miner in the Old Mesa Mine. What do we mine? Candy, kid. Sugar crystals.
> **HAP HOLLISTER:** Every year, on Valentine's Day, the whole crew comes up out of the mine with sacks of candy hearts.
> **HAP HOLLISTER:** The drive-in throws a big dance. Folks swap hearts. "Be Mine." "Pal." "Nice Shoes."
> **HAP HOLLISTER:** But the beam cut the dance out forty years ago. And the crew? They never came back up.
> *(Down in the mine. Dark. Rails. Dripping sugar crystals. Little moles with headlamps and round filter masks dig in the walls. Minemoles. Their lamps bob like fireflies.)*
> **HAP HOLLISTER:** The masks are for the sugar dust! You breathe that stuff, you sneeze glitter for a week.
> **BATTLE:** Wild Minemole Lv 58, then Wild Shaftmask Lv 64 *(the Shaftmask blocks the deep tunnel)*
> *(The deepest tunnel. A whole room of Minemoles and Shaftmasks, sitting in a circle around a big pile of candy hearts. They're sorting them by message.)*
> **HAP HOLLISTER:** ...They've been down here the whole time. Sorting. Forty years of sorting.
> **HAP HOLLISTER:** They didn't know the dance got cut. Every year they waited for the bell. It never rang.
> **{PLAYER} chooses:**
> - Ring the old mine bell. → *(The bell clangs. Every headlamp turns toward the surface. They pick up the sacks.)*
> - Show them the drive-in sign. → *(You hold up the Lantern to a faded poster: VALENTINE DANCE. They gasp, a little muffled.)*
> *(Up at the drive-in. Buck Starling strings up lights. The Minemoles hand out candy hearts to every car.)*
> **BUCK STARLING:** Folks! Folks! The Valentine Dance! Forty years late! Still fresh! Candy doesn't spoil, folks!
> **HAP HOLLISTER:** Here, kid. Three hearts. Read 'em. Mine says "You Dig." Ha.
> **{PLAYER} got 3 CANDY HEARTS!**
> **HAP HOLLISTER:** Now. A Minemole grows into a Shaftmask at Lv 22, in a cave. This mine counts. Any cave counts.
> **HAP HOLLISTER:** But a Shaftmask only grows on one day a year. Valentine's Day. February fourteenth.
> **HAP HOLLISTER:** Level it up that day, holding a candy heart, and it becomes a Valentunnel. The whole tunnel lights up.
> **HAP HOLLISTER:** Miss Matinee keeps the calendar. Ask her how many days. She'll tell you, and she'll say "Showtime."

**Result:** the drive-in holds a Valentine Dance every February 14 (in-game): wild Minemoles come to the surface, and Hap gives 3 free Candy Hearts that day.

---

### MAR-S33: "The Pop-Up Book"
**Type:** Side
**Where:** Vault Video, the kids' corner   **Trigger:** Join story time with Mrs. Beatrix Fold at night   **Needs:** `MAR_TRAM`
**Reward:** **Pop-Up Book** x1 (Mrs. Fold has 2 more spare copies to give, one per week), 5,000 coins. Sets `MAR_S33`

> *(A corner of the video store with beanbags, a rug and a reading chair. A woman with her hair in a bun holds up a dark red book. Around her, a few sleepy kids and Echoes.)*
> **MRS. FOLD:** Story time. Sit. Sit. *(page turn)* And whatever you do... don't let it in.
> **MRS. FOLD:** Beatrix Fold. I read the picture books. This one came in the night drop-box. No title. No author.
> *(She opens it. A paper house pops up. Then a paper door. Then, slowly, a long, thin, top-hatted shadow pops up behind the door.)*
> **MRS. FOLD:** "Knock, knock, knock. Open the door. I'll fold myself small and sleep on the floor."
> *(She shuts the book fast. Everyone jumps.)*
> **MRS. FOLD:** Every night I shut it. Every morning it's open again, on the floor, at the door page.
> **MRS. FOLD:** And now there's a little shadow living in the kids' corner. It hides in the books. It knocks.
> *(Knock. Knock. Knock. From inside a book on the floor. A small shadow creature, folded like paper, peeks out. A Popagloom.)*
> **MRS. FOLD:** Shut the book! Shut the—
> **{PLAYER} chooses:**
> - Shut the book. → *(see SHUT)*
> - Let it come out. → *(see OPEN)*
> *(SHUT: the book snaps shut. Knock. Knock. Knock. Louder. The lights flicker. All the books on the shelf fall open at once. Paper shadows pop up from every page.)*
> **BATTLE:** Wild Foldwhisper Lv 63 + Wild Popagloom Lv 58 (double battle) *(after it, the books stay open; the shadow is still there, sulking)*
> **MRS. FOLD:** It didn't go away. It never goes away when you shut the book. It gets bigger.
> *(OPEN: the little shadow unfolds out of the book, stands up, and looks around at the kids' corner like it's never seen a room.)*
> **MRS. FOLD:** ...Oh. It's just... standing there. Looking at the beanbags.
> *(Either way, the scene continues.)*
> **MRS. FOLD:** I think I understand. You can't make it leave. You can only make room for it.
> **{PLAYER} chooses:**
> - "Give it a spot under the reading chair." → *(It folds itself into the dark under the chair and sighs, content.)*
> - "Read it a story." → *(Mrs. Fold reads it a different book, about a duck. It listens. It claps its paper hands.)*
> **MRS. FOLD:** There. It still lives here. It always will. But now it's OUR shadow. Not a monster at the door.
> **MRS. FOLD:** Here. A spare copy of the book. They keep arriving. The drop-box loves it.
> **{PLAYER} got the POP-UP BOOK!**
> **MRS. FOLD:** Open the Pop-Up Book for a Popagloom at night, and it grows into a Foldwhisper.
> **MRS. FOLD:** A Foldwhisper becomes a Cellarfold when you've learned to live with it. Max Bond. That's the whole trick.
> **MRS. FOLD:** Don't fight it forever. Just... make room. That's the end of the story. *(page turn)*

---

### MAR-S34: "Pod People Next Door"
**Type:** Side
**Where:** Dreamlane Suburbs, Mr. Dunmore's garden   **Trigger:** Talk to Mrs. Pillowby by day after MAR-S01, or walk into the garden with leafy pods   **Needs:** `MAR_S01`
**Reward:** **Dreamwalker Pajama Pants** (Bottom gear), **Lullaby Tea** x5 (Concessions sells it after: 400 coins), a **Podling** (gift, Lv 56). Sets `MAR_S34`

> *(Daytime on Dreamlane. A garden full of giant green pods, like pea pods as big as sleeping bags. On a deck chair, Mr. Dunmore snores. On the next deck chair, ANOTHER Mr. Dunmore snores. On a third chair: a third.)*
> **MRS. PILLOWBY:** Shh. Step softly, dear. We have a situation. Three of a situation.
> **MRS. PILLOWBY:** The pods grow copies of whoever naps nearby. Sleepy leafy copies. They don't DO anything.
> **MRS. PILLOWBY:** They just nap. Very well. Better than Mr. Dunmore. That's the troubling part.
> **MRS. PILLOWBY:** Which one is the real Mr. Dunmore? He has a dentist appointment. In a dream. It's complicated.
> *(Small round pods with sleepy faces sit in the flowerbeds, pretending to be cabbages. Podlings.)*
> **BATTLE:** Wild Podling Lv 57 *(it tries to put your lead to sleep)*
> *(Puzzle: talk to each sleeping Mr. Dunmore. Each one sleep-talks. The real one mumbles something only a real person would.)*
> **MR. DUNMORE 1:** Zzz... photosynthesis... zzz...
> **MR. DUNMORE 2:** Zzz... the meeting's... in the bathtub... zzz...
> **MR. DUNMORE 3:** Zzz... I am definitely... Mr. Dunmore... zzz...
> **{PLAYER} chooses:**
> - Wake number 1. → *(It yawns, rustles, and turns back into a pod. Leaves everywhere.)*
> - Wake number 2. → *(The real Mr. Dunmore! He wakes, blinks and says "Oh. Is it Thursday?")*
> - Wake number 3. → *(It opens its eyes, says "I am DEFINITELY Mr. Dunmore," and falls back asleep as a pod.)*
> *(If you pick wrong, a Duplipod rises out of the pile of leaves and wants a battle: Wild Duplipod Lv 64. Then try again.)*
> **MR. DUNMORE (the real one):** I dreamed I was a vegetable. A very relaxed vegetable. Excellent dream.
> **MRS. PILLOWBY:** The copies are harmless, dear. They only want a nice nap. Same as all of us.
> **MRS. PILLOWBY:** One of the little pods has taken a shine to you. It keeps rolling after your shoes.
> **{PLAYER} got PODLING!**
> **MRS. PILLOWBY:** And here. My good pajama trousers. And my lullaby tea. One cup and any Echo naps.
> **{PLAYER} got the DREAMWALKER PAJAMA PANTS and 5 LULLABY TEA!**
> **MRS. PILLOWBY:** A Podling only grows while someone else is sleeping. It's how pods are.
> **MRS. PILLOWBY:** Have the pod in your party, and level it up while another of your Echoes is Asleep. A Duplipod.
> **MRS. PILLOWBY:** Lullaby Tea makes that easy. Give a cup to a partner before battle. It naps for the first turns.
> **MRS. PILLOWBY:** Works on Dozeclaws too, dear. And those sleepy sloths from the old movie lot.

---

### MAR-S35: "The Scream-Off"
**Type:** Side
**Where:** The Lobby, the stage in front of the big screen   **Trigger:** Talk to Scream Queen Cora Shrill by the stage after you have 1 Ticket Stub   **Needs:** `STUBS >= 1`
**Reward:** **Scream Queen Sash** (Accessory gear), 10,000 coins, 5 Reel Ink. Sets `MAR_S35`

> *(A small stage in front of the Lobby's big screen. Three women in vintage gowns stand at three microphones, warming up. "Mi-mi-mi-MEEEE.")*
> **CORA SHRILL:** Forty movies. Forty screams. Want to hear number forty-one? You can't. It's for the finals.
> **CORA SHRILL:** Cora Shrill. Scream queen. These are my rivals. And dearest friends. Marisol. Bettina.
> **MARISOL VEGA:** I scream in three octaves. Pick one.
> **BETTINA BLOOM:** I'm the scream at the very end of the trailer. The big one. The one they put in the poster.
> **CORA SHRILL:** Every year we hold the Scream-Off. Every year it's a three-way tie. We need a fourth.
> **CORA SHRILL:** The rules. Scream. Battle. Scream again. Loudest heart wins. Not loudest voice. Heart.
> **{PLAYER} chooses:**
> - "I'm in." → **CORA SHRILL:** "Darling, YES. Stand on the X. Breathe from the toes."
> - "I'm not a good screamer." → **BETTINA BLOOM:** "Nobody is, at first. Then something jumps out. Then you're a natural."
> **Round 1, the Scream:** a timing minigame. Vincent narrates a scary trailer; press the button at the jump scare. Perfect timing = a "Gold Scream."
> **TRAILER VOICE:** IN A WORLD... where a simple trip to the attic... ends with... *(pause)* ...BOO!
> **Round 2, the Battles:**
> **BATTLE:** Scream Queen Cora Shrill (Shivermaw Lv 64, Promswan Lv 64, Hivegleam Lv 65)
> **CORA SHRILL (if you win):** That was a GOOD scream. Yours, I mean. Mine was fine.
> **BATTLE:** Scream Queen Marisol Vega (Howlhide Lv 64, Arianight Lv 65, Mistclaw Lv 65)
> **MARISOL VEGA (if you win):** Beaten in all three octaves. Okay. Okay okay.
> **BATTLE:** Scream Queen Bettina Bloom (Stalkitten Lv 65, Flockrow Lv 65, Spectacler Lv 66, Clingcurse Lv 66)
> **BETTINA BLOOM (if you win):** ...That's the trailer for MY loss.
> **Round 3, the Final Scream:** the three queens and {PLAYER} face the screen. A real jump scare: the lights cut, and a giant Bogeyreign face fills the screen for one frame (Vincent's doing, a "special effect").
> **{PLAYER} chooses:**
> - Scream as loud as you can. → *(The meter maxes out. The queens applaud. "A HEART SCREAM!")*
> - Laugh instead. → *(The queens stare. Then Cora laughs too. "Darling. That's the bravest sound there is.")*
> - Grab {STARTER} and hold it up. → *({STARTER} does its own scream. The queens are deeply moved.)*
> **CORA SHRILL:** We have a winner. Four-way tie, technically. We're giving it to you anyway.
> **CORA SHRILL:** Here. The Sash. Four decades of screams are stitched into it. Echoes up here respect it.
> **{PLAYER} got the SCREAM QUEEN SASH!**
> **CORA SHRILL:** Wear it in the Marquee, darling, and the scary ones are easier to write down. They know a pro.
> **BETTINA BLOOM:** And if you've got a Tinglepede? Bring it to the Shiver Theater. Percival will make it scream.

---

### MAR-S36: "Take Two"
**Type:** Side
**Where:** The Silent Backlot, the rooftops of the Crooked Town   **Trigger:** Talk to Stunt Double Rocco Fallon on the Crooked Town clocktower   **Needs:** `MAR_S10`
**Reward:** **Stunt Double Cargo Pants** (Bottom gear), 6,000 coins. Sets `MAR_S36`

> *(The top of a crooked clocktower. A big man in padded overalls and a helmet stretches his hamstrings.)*
> **ROCCO FALLON:** I fall off things for a living. Today I fall off YOU. ...Wait. That came out wrong.
> **ROCCO FALLON:** Rocco Fallon. Stunt double. Forty years I've been waiting for "action" on the big chase scene.
> **ROCCO FALLON:** Director Crank never yells action. Can't yell. Silent movie. I keep missing my cue.
> **DIRECTOR CRANK:** [TITLE CARD: I HAVE BEEN HOLDING UP THE "ACTION" CARD FOR FORTY YEARS. HE NEVER LOOKS UP.]
> **ROCCO FALLON:** So you be my stunt double's stunt double. Learn the falls. Then we shoot it together.
> **Stunt school:** three practice falls, each one a timing prompt. Land on the mattress, the hay cart and the awning. Miss = "CUT! Take two!" (no damage, a cartoon star-spin).
> **ROCCO FALLON:** Rule of stunts: tuck, roll, smile for the camera. The smile is the hardest bit.
> *(The chase scene: a cardboard "villain" on a rail chases {PLAYER} across six rooftops while the piano music speeds up. Jump gaps, slide down a drainpipe, crash through a paper window (it's paper).)*
> **TRAILER VOICE:** No sound. No safety net. No... wait, there's a big net. That's fine. Carry on.
> *(At the last roof, Rocco is waiting. He's supposed to take the final fall. He looks down. He gulps.)*
> **ROCCO FALLON:** It's a long way. Forty years is a long time to think about a fall.
> **{PLAYER} chooses:**
> - "We'll do it together." → *(You both jump. You both land in the hay cart. Director Crank throws his megaphone in the air.)*
> - "I'll do it. You film." → *({PLAYER} takes the fall alone. Perfect landing. Rocco cheers so loud the title card says "[TITLE CARD: VERY LOUD CHEERING]".)*
> **BATTLE:** Stunt Double Rocco Fallon (Telepod Lv 64, Tailfinor Lv 64, Quakeworm Lv 65) *("One last stunt! The battle scene!")*
> **ROCCO FALLON (if you win):** Professionally? That was a great fall. For me. I'm the one who fell.
> **ROCCO FALLON:** Here. My cargo pants. Padded knees. You'll be dropping off ledges like a pro.
> **{PLAYER} got the STUNT DOUBLE CARGO PANTS!**
> **DIRECTOR CRANK:** [TITLE CARD: THAT'S A WRAP! PRINT IT! I'M CRYING! SILENTLY! AGAIN!]

---

### MAR-S37: "Props Department"
**Type:** Side
**Where:** Vault Video stockroom, then all six film sets   **Trigger:** Talk to Prop Master Gert Plinth in the stockroom after finishing 3 other expansion side quests   **Needs:** 3 of `MAR_S10` to `MAR_S36`
**Reward:** **Prop Master's Tool Belt** (Accessory gear), 8,000 coins. Sets `MAR_S37`

> *(A stockroom stacked to the ceiling with labeled boxes: FAKE COBWEBS. RUBBER BATS. PLAIN MASKS (NO FACES). BUBBLING POTION (JUICE).)*
> **GERT PLINTH:** Every prop in the Marquee? Mine. Every one. Touch nothing.
> **GERT PLINTH:** Gert Plinth. Prop master. I made the bats. The cobwebs. The bubbling potions. Juice, mostly.
> **GERT PLINTH:** And when the seal broke, my props scattered. Wandered off with their movies. Six of my favorites.
> **GERT PLINTH:** You've been on those new sets. You know the way. Bring them home. Carefully. They're fragile.
> **The six props** (each one is on a set, guarded or hidden; the Silent-Star Bowler's title cards point to each):
> - **The Breakaway Bottle** (Lab Stage): Dr. Fennimore's been using it as a vase. **DR. FENNIMORE:** "Oh! Sorry! Sorry. It's a lovely vase. It's yours. Sorry."
> - **The Rubber Tentacle** (Coffin Cove): a Capelagic is wearing it as a scarf. Battle Wild Capelagic Lv 64, then it hands it over.
> - **The Spinning Hypno-Disc** (Starlite Drive-In): Percival Buzzwell is using it in the Shiver Theater lobby. He trades it for a scream (a quick timing prompt).
> - **The Snow Globe of Doom** (Snowdrift Grand Hotel): the Twinhogs have it in the hedge maze. Follow a pair in step.
> - **The Haunted Phone** (Vault Video, aisle 3): it rings. Answer it. It's Operator Dot. "Hon, that's a prop phone. How am I on it?"
> - **The Lantern-on-a-Stick** (Camp Lost Pines): Reggie Lens has been filming with it. **REGGIE LENS:** "Day four. Reggie here. Someone wants my lantern. This is fine. This is footage."
> *(Back at the stockroom.)*
> **GERT PLINTH:** All six. Not a scratch. You're hired. Unofficially. No pay.
> **BATTLE:** Prop Master Gert Plinth (Waxolotl Lv 64, Tallowisp Lv 65, Spherollo Lv 66) *("Before I give you anything, let's see how you handle fragile.")*
> **GERT PLINTH (if you win):** Fine. You can touch ONE thing.
> **{PLAYER} chooses:**
> - "The tool belt on the hook." → **GERT PLINTH:** "...Good eye. That's the one I'd have picked."
> - "Everything." → **GERT PLINTH:** "No. The belt. Take the belt. It's the best thing in here anyway."
> **{PLAYER} got the PROP MASTER'S TOOL BELT!**
> **GERT PLINTH:** With that on, prop crates give you a little extra. And you can fix broken props. Rickety ladders. Fallen signs.
> **GERT PLINTH:** There are six broken shortcuts in the Marquee. Fix them, and you'll get around faster.

**Result:** the six repaired shortcuts (once you wear the Tool Belt and use "Fix It" on a sparkle): a ladder from the Lobby balcony to the tram roof, a plank across the Carnival storm drain, a rope at Coffin Cove, a sign-bridge in the Crooked Town, a ladder at the Old Mesa Mine, and a fallen tree at Camp Lost Pines.

---

### 14.6 New evolution quests

### MAR-E06: "More Showtimes" (the calendar, part two)
**Type:** Evolution
**Where:** The Lobby, Ticket Booth and the Green Room   **Trigger:** Talk to Miss Matinee after `MAR_TRAM`   **Needs:** `MAR_E01`, `MAR_TRAM`
**Reward:** new lines on the Showtimes page (blood moon, full moon, dawn, 3 AM, your birthday, Feb 14, Dec 24, clear-sky and fog forecasts, the Monday pearl). Nurse Velvet's **Coffin Bed**. Sets `BIRTHDAY`, `MAR_E06`

> **MISS MATINEE:** Showtime! Six new sets, sweetheart! Six new sets means a WHOLE new schedule!
> **MISS MATINEE:** First things first. When's your birthday? Every star gets a birthday on the calendar.
> **{PLAYER} chooses:**
> - Enter a date. → **MISS MATINEE:** "{BIRTHDAY}! Oh, that's a showtime if I ever saw one!"
> - "Today, I guess?" → **MISS MATINEE:** "Then happy birthday, sweetheart! I'll punch it in. Showtime!" *(sets today)*
> *(The date can be changed once, by talking to her again. Default if never set: the save file's start date.)*
> **MISS MATINEE:** Loopossums grow on birthdays. YOUR birthday. Lv 20 or more, that day. I'll ring you the morning of.

**Blood moon and full moon:**
> **MISS MATINEE (on a full-moon night):** It's a BLOOD MOON, sweetheart! Look at that red! Every Marquee island can see it!
> **MISS MATINEE:** Got a Duskcastle? Level it up tonight and it's a Bloodmoorn!
> **MISS MATINEE:** And prom swans in this Lobby, Lv 36, go Tiaragale!
> **MISS MATINEE:** Down on the Moor Stage, it's just a big full moon.
> **MISS MATINEE:** Howlhides at 36 go Lunarage. Blood or not, a full moon's a full moon.
> **MISS MATINEE (otherwise):** Next blood moon in {N} nights. It's the full moon, but red, because it's US.

**Dawn:**
> **MISS MATINEE:** Dawn is the first hour of light. 5:00 to 5:59 on the clock.
> **MISS MATINEE:** The moor gets pink. Howlhides with max Bond at 36 or more go Dawnhowl.

**3 AM:**
> **MISS MATINEE:** Three in the morning! 3:00 to 3:59. Nobody should be awake. Tripodeers love it. Level one then: Footagaunt.
> **MISS MATINEE:** Nightlenses go Tripodeer at night from Lv 20, any night. It's the next one that wants 3 AM exactly.

**Valentine's Day (Feb 14):**
> **MISS MATINEE (if Feb 14):** Valentine's Day! The drive-in's dancing! Shaftmasks holding a Candy Heart, level up today: Valentunnel!
> **MISS MATINEE (otherwise):** Valentine's is {N} days away. Hap at the mine has the candy. Concessions sells it in February, too.

**Christmas Eve (Dec 24):**
> **MISS MATINEE (if Dec 24):** Christmas Eve! Got a Naughtyhorn? Lose a battle today, then level it!
> **MISS MATINEE:** Nils will lose-battle you. If you're lucky, you'll lose!
> **MISS MATINEE (otherwise):** Christmas Eve is {N} days away. December twenty-fourth. Belljingles get extra jingly in December.

**Forecast (new lines):**
> **MISS MATINEE:** Starlite Drive-In: clear skies tonight {or: cloudy tonight, clear in {N} nights}.
> **MISS MATINEE:** Pearlmice at Lv 28 go Towermouse on a clear night!
> **MISS MATINEE:** Graylight Point: fog. Every night. They keep a whole fog machine. Fogcrabs at Lv 24 grow in it.
> **MISS MATINEE:** Snowdrift Grand: snow, snow, snow. Twinhogs, Snowvixens, Belljingles all love it.
> **MISS MATINEE:** Thunderhead Bay: storms tonight {or: in {N} nights}.
> **MISS MATINEE:** Murderwings that level up in a Thunderhead storm become Skyflockors.
> **MISS MATINEE:** And Mondays, Professor Crater finds a new pearl in the crater. She shouts. You'll hear it.

**The Lobby's own showtimes:**
> **MISS MATINEE:** The Lobby itself is a place for growing, sweetheart. Midnight in the Lobby is special.
> **MISS MATINEE:** Tallowisps level up here at midnight and become Museumolts. Like wax under a spotlight.
> **MISS MATINEE:** Arianights who've done a duet, max Bond, level up here: Encorelle. Any time of day.
> **MISS MATINEE:** And Countacles at Lv 42 grow at midnight anywhere. They just like doing it here. For the carpet.

> *(The Green Room. Nurse Velvet pats a velvet-lined coffin on a stand, with a pillow and a little lamp.)*
> **NURSE VELVET:** Coffin's freshly fluffed, star. Beauty rest. One night. Lid optional.
> **NURSE VELVET:** Some of our squid-folk can only grow up after a proper coffin sleep. It's tradition.
> **NURSE VELVET:** Put a Capelagic in here overnight. Lv 30 or more. In the morning, give it a level and it's a Countacle.
> **NURSE VELVET:** And I'll check your Echoes' hearts while you're here. Five hearts is max. One look and I know.
> **Coffin Bed:** choose one Echo to "rest overnight" (the clock jumps to 6 AM). That Echo is marked "Rested in a coffin" until its next level-up. Capelagic Lv 30+ with that mark Ascends at its next level.
> **Bond check:** Nurse Velvet shows the {LEAD}'s Bond hearts (0 to 5), like Grandpa Wren. **NURSE VELVET (5 hearts):** "That one's head over heels for you, star. Camera-ready love."

---

### MAR-E07: "Scream at the Screen" (Tinglepede)
**Type:** Evolution
**Where:** Starlite Drive-In, the Shiver Theater   **Trigger:** Talk to Percival Buzzwell at the theater door   **Needs:** `MAR_TRAM`
**Reward:** Fear-hit counter on each Tinglepede's summary page; the nightly **Shiver Screening** battle. Sets `MAR_E07`

> *(A tiny indoor cinema beside the drive-in. Red seats with wires running under them. A man in a velvet jacket and a giant bow tie waves a cane.)*
> **PERCIVAL BUZZWELL:** Ladies, gents, and Echoes! When the lights go out... SCREAM!
> **PERCIVAL BUZZWELL:** Percival Buzzwell! Showman! Inventor of the Shiver Seat! Every seat buzzes when the monster appears!
> **PERCIVAL BUZZWELL:** And SOMETHING lives in my seats. A little centipede. Tinglepede. It tingles up your spine!
> *(A small pale centipede with antennae like sparks scuttles across the armrests. It hums. A Tinglepede.)*
> **PERCIVAL BUZZWELL:** Here's the science! Ha! The scarier the room gets, the bigger the Tinglepede!
> **PERCIVAL BUZZWELL:** It feeds on fright! Every time a Fear move hits its side of the field, it tingles! Twenty, and it grows!
> **PERCIVAL BUZZWELL:** And the only cure? SCREAMING! Scream at the screen and it settles right down! Ha!
> **{PLAYER} chooses:**
> - "Where do I find Fear moves?" → **PERCIVAL BUZZWELL:** "Everywhere up here! But for a SURE thing, buy a ticket to my Shiver Screening!"
> - "Does it have to be hit?" → **PERCIVAL BUZZWELL:** "Its SIDE has to be hit! Its partner, itself, either one! Fright is contagious!"
> **PERCIVAL BUZZWELL:** Shiver Screening! Every night! One ticket, one double battle, my Echoes do NOTHING but scare!
> **Shiver Screening (once per night, 500 coins):** **BATTLE:** Percival Buzzwell (Shivermaw Lv 65, Murderwing Lv 65). Double battle. His Echoes only use Fear moves (Jump Scare, Boo!, Dread Gaze). A Tinglepede in your party gains 1 count per Fear move that hits your side.
> **PERCIVAL BUZZWELL (after 20):** TWENTY! I can see it TINGLING from here! Level it up! SCREAM!
> **PERCIVAL BUZZWELL:** It's a Shivermaw now! Ha! And look, it's still shivering. That's the joy of cinema!

---

### MAR-E08: "The Tally Board" (Antomic and Burrowl)
**Type:** Evolution
**Where:** Starlite Drive-In, Colonel Sandoval's jeep and Earlene's rock   **Trigger:** Talk to Colonel Myrtle Sandoval at the Mesa   **Needs:** `MAR_TRAM`
**Reward:** battle-win counters, **Sand Weights** (held item: lowers the holder's Speed so it moves second), 3 Reel Ink. Sets `MAR_E08`

> *(A jeep parked on the red cloud-sand. A chalkboard propped against it. An officer in khaki, with binoculars, tallies something.)*
> **COLONEL SANDOVAL:** HALT! State your name and your tally! ...You don't have a tally? Everyone needs a tally!
> **COLONEL SANDOVAL:** Colonel Myrtle Sandoval. I study the ants. The big ones. Antomics. They got big out here. Very big.
> **COLONEL SANDOVAL:** An Antomic becomes a Formigant at Lv 18. A Formigant grows at Lv 32, in a sandy place. Like here!
> **COLONEL SANDOVAL:** Then a Mandimesa has to EARN it. Lv 48, and thirty battle wins with it in your party. THIRTY.
> **COLONEL SANDOVAL:** I'll put a tally on your Lorebook. Every win, a mark. Every mark, a step closer to the Queen.
> **COLONEL SANDOVAL:** And those desert spiders? Webbadunes become Mesawebs at Lv 20. At 44, on sand, at NIGHT: Canyonarach!
> **{PLAYER} chooses:**
> - "Sir, yes sir!" → **COLONEL SANDOVAL:** "Ma'am. But I like the energy. Dismissed!"
> - "Do wins before today count?" → **COLONEL SANDOVAL:** "Every win since you caught it! I'm strict, not unfair!"
> *(Earlene's rock, a little way off. A woman in a wide hat lies with her ear on a boulder.)*
> **EARLENE DUNN:** Shh. Hear that? No? That's the scary part. It's quiet.
> **EARLENE DUNN:** Earlene Dunn. I listen to the ground. Burrowls live under it. Big worms. They hunt by sound.
> **EARLENE DUNN:** Run, and they come. Walk, and they don't. That's the first lesson.
> **EARLENE DUNN:** A Burrowl grows into a Quakeworm at Lv 18, in sand. Quakeworm to Rumblemaw at 34.
> **EARLENE DUNN:** Then a Rumblemaw has to learn patience. Win 10 battles without ever moving first. Let them go first. Every turn.
> **EARLENE DUNN:** Slow and steady. Here. Sand Weights. Strap 'em on. It'll always be a step behind. That's the point.
> **{PLAYER} got SAND WEIGHTS!**
> **Rule (Rumblemaw):** a battle counts if, on every turn the Rumblemaw acted, an opponent acted before it. Switching it out early still counts if that stays true. Winning ends the count for that battle.
> **(Colonel at 30 wins):** **COLONEL SANDOVAL (on the Pageturner):** "THIRTY MARKS! Outstanding! Level that Mandimesa up! For the Queen! I mean for science!"
> **(Earlene at 10):** **EARLENE DUNN (on the Pageturner):** "...Shh. I felt that from here. Ten patient wins. Level it."

---

### MAR-E09: "Not a Peep" (Hushear)
**Type:** Evolution
**Where:** The Old Farmhouse, the far cornfield and the Stillwater farmhouse   **Trigger:** Walk (don't run) into the far cornfield at night   **Needs:** `MAR_TRAM`
**Reward:** **Tiptoe Slippers** (Shoes gear), quiet-win counter for Silencales. Sets `MAR_E09`

> *(Past Grandma Mabel's corn maze: a second, silent field. No wind. No crickets. A small farmhouse with every floorboard painted with white footprints to show where it's safe to step.)*
> *(A woman and a boy stand on the porch. The woman puts a finger to her lips. The boy waves both hands.)*
> **AGNES STILLWATER:** *(whispering)* Shh. Out here, quiet is how we say hello.
> **AGNES STILLWATER:** *(whispering)* Agnes. This is Tobiah. We live on the quiet farm. Something in the corn listens.
> *(In the dark between the cornstalks: a little stone creature with huge ears and no eyes, very still. A Hushear.)*
> **AGNES STILLWATER:** *(whispering)* They can't see. They hear. Every footstep, every voice. Every sound move.
> **AGNES STILLWATER:** *(whispering)* They're not mean. Loud noises hurt their ears. So they chase the noise away.
> **TOBIAH:** *(He signs something, then whispers.)* "Mom says they're like me when the TV's too loud."
> **Quiet walk:** cross the field to the Stillwaters' barn. Step only on the painted footprints (a rhythm path). A wrong step creaks, and every Hushear turns. Three creaks and one chases you (battle).
> **BATTLE:** Wild Silencale Lv 64 *(if you creak 3 times)*
> *(In the barn: Tobiah's bed, a stack of books, and a very old pair of slippers with felt soles.)*
> **AGNES STILLWATER:** *(whispering)* These were my mother's. Felt soles. You'll make no sound at all. Not to anything.
> **{PLAYER} got the TIPTOE SLIPPERS!**
> **{PLAYER} chooses:**
> - Whisper "thank you." → **TOBIAH:** *(He grins and signs "you're welcome," then whispers it.)*
> - Sign "thank you," copying Tobiah. → **TOBIAH:** *(His eyes go wide. He signs back very fast. Agnes laughs without a sound.)*
> **AGNES STILLWATER:** *(whispering)* A Hushear grows into a Silencale at Lv 22. Then it needs a quiet trainer.
> **AGNES STILLWATER:** *(whispering)* Win 10 battles with it in your party and never use a sound move. Not once. Not by anyone on your side.
> **AGNES STILLWATER:** *(whispering)* Shriek, Howl, Organ Dirge, Name Call, anything with a music note. I'll count. Quietly.
> **AGNES STILLWATER:** *(whispering)* Then level it. Quietfold. The quietest Echo there is.

---

### MAR-E10: "Body Shop" (Fenderbug)
**Type:** Evolution
**Where:** Starlite Drive-In, the back-lot body shop   **Trigger:** Talk to Mechanic Roz Tread   **Needs:** `MAR_TRAM`
**Reward:** dent counter on each Fenderbug's summary page; the nightly **Demolition Derby** battle. Sets `MAR_E10`

> *(A garage with a neon wrench sign. Jacks, tires, a radio playing doo-wop. A woman in coveralls slides out from under a car on a roller board.)*
> **ROZ TREAD:** Dents? Pfft. My cars fix their own dents. Mostly out of spite.
> **ROZ TREAD:** Roz Tread. Mechanic. That little bug-car in the back row? Fenderbug. Jealous little thing. Loves its owner.
> **ROZ TREAD:** Gets all dented up protecting you, then POP. The dents pop right back out. All by itself.
> **ROZ TREAD:** Ten times, and it's had enough practice to grow. Bring it down to 1 HP, then heal it up. Ten times.
> **ROZ TREAD:** Then Lv 30 or more, and it grows fins. Tailfinor. The prettiest car on the lot. Don't tell the other cars.
> **{PLAYER} chooses:**
> - "How do I get it to exactly 1 HP?" → **ROZ TREAD:** "The Derby! My cars tap. Gentle. Every hit leaves you at 1 HP. Never zero. I'm a professional."
> - "Doesn't that hurt it?" → **ROZ TREAD:** "Nah. It's a car. It likes the bumper cars. Look at it. It's grinning. With its grille."
> **Demolition Derby (once per night, free):** **BATTLE:** Mechanic Roz Tread (Tailfinor Lv 64, Tailfinor Lv 64). Her Echoes only use **Fender Tap** (leaves the target at 1 HP, never faints it). Healing a Fenderbug from exactly 1 HP (any item, move, Healing Inn or the Green Room) counts once.
> **ROZ TREAD (after 10):** Ten dents, ten pops. That's a car with character. Level it up and let's see those fins!

---

### MAR-E11: "The Understudy" (Marquee move tutors)
**Type:** Evolution (move tutors)
**Where:** The Lobby, beside the stage curtain; plus each move's home set   **Trigger:** Talk to Understudy Ophelia Wings   **Needs:** `MAR_TRAM`
**Reward:** Ophelia teaches all six Marquee tutor moves (2,000 coins each). Each home-set tutor teaches its own move free. Sets `MAR_E11`

> **OPHELIA WINGS:** Oh! A lead! An actual lead! I'm the understudy. I'm always ready to step in.
> **OPHELIA WINGS:** Ophelia Wings. I know your lines. I know your Echo's lines. I know the CURTAIN'S lines.
> **OPHELIA WINGS:** Every big Marquee move has a teacher out on the sets. But they're busy, and they're far.
> **OPHELIA WINGS:** So I learned all of them. Every part. For a small fee. Understudies have rent.
> **OPHELIA WINGS:** "Breathtaking." That's a review of me. I wrote it. It still counts.

| Move | Type | What it does | Free from (home set) | Ascension it helps |
|---|---|---|---|---|
| **Organ Dirge** | Fright (sound) | Lowers Special Defense of all foes | Organist Marguerite Pell, Opera cellars (MAR-S16) | Arianight → Crescendusk (Lv 40 while knowing it) |
| **Mirror Call** | Mind | Summons a mirror double that takes the next hit | Honoria Glass, the Funhouse Beehive | Hivegleam → Swarmglass (use it 5 times in one battle) |
| **Happy Thought** | Toon | Heals 1/4 HP and clears Fear from the user | Marshall Puffington, the Carnival parade float | Puffsquish → Stompuff (level up in a battle where it used Happy Thought) |
| **Name Call** | Spirit (sound) | Hits harder each time it's used in a row | Ms. Delphine Waite, the Hilltop attic | Bioscarab → Waitroomor (use it 3 times in a row) |
| **Showstopper** | Verdant (sound) | A big hit that also makes the foe flinch on the first turn only | Petunia Vine, Vine & Sons Florist (Deadmart) | Chompetal → Floracroon (Lv 50 while knowing it) |
| **Vanishing Act** | Mind | Raises the user's evasion by 2 stages | Clarence Vane, the Lab Stage | Unseenewt → Vanishire (level up with evasion raised in a dark place) |

**The home-set tutors (short scenes):**
> *(The Funhouse Beehive: a mirrored booth behind the mirror maze. Bees made of light buzz between the glass.)*
> **HONORIA GLASS:** Ssssay it five timesss. No more. No lesss. Then ssstep back.
> **HONORIA GLASS:** Mirrorbees come when called. Mirror Call, five timesss in one battle, and a Hivegleam becomesss a Ssswarmglass.
> **HONORIA GLASS:** Mirrorbeesss become Hivegleamsss at Lv 22. I don't look in mirrorsss. They look back. Buzz.

> *(The Carnival parade route. A giant float shaped like a smiling marshmallow. A man in a puffy white suit waves from the top.)*
> **MARSHALL PUFFINGTON:** Think of something nice! Nicer! NICER! There! Feel that?!
> **MARSHALL PUFFINGTON:** Mallowpups think one harmless thought and grow huge! Mallowpup to Puffsquish at Lv 20!
> **MARSHALL PUFFINGTON:** Then teach a Puffsquish Happy Thought, use it in a battle, and level it in that same battle. STOMPUFF!
> **MARSHALL PUFFINGTON:** Biggest, softest, happiest Echo in the sky! Hug? You're getting a hug. Squish.

> *(The Hilltop attic: a little model town on a table. A bored woman at a desk with a stamp and a sign: TAKE A NUMBER.)*
> **DELPHINE WAITE:** Take a number. You're number... nine hundred billion. Have a seat.
> **DELPHINE WAITE:** Afterbugs. Say the name three times at the model and one pops out. Very rude. Very funny.
> **DELPHINE WAITE:** Afterbug to Bioscarab at Lv 22. Bioscarab uses Name Call three times in a row, and it's promoted. Waitroomor.
> **DELPHINE WAITE:** Promoted to running the waiting room. Like me. Congratulations. It's forever. *(stamp)*

> *(Vine & Sons Florist. A giant potted plant with a mouth like a flower bud sways to a song only it hears.)*
> **PETUNIA VINE:** It's not hungry. It's growing. There's a difference. Is there?
> **PETUNIA VINE:** Snapsprouts become Feedleafs at Lv 16. Then they eat twenty treats. Then Chompetals.
> **PETUNIA VINE:** A Chompetal at Lv 50 that knows Showstopper? It sings the big number. Floracroon. The whole mall claps.
> **PETUNIA VINE:** I'll teach Showstopper for free. Please. It needs an audience. It keeps singing to ME.

> *(The Lab Stage. A hat floats by itself beside a coat rack.)*
> **CLARENCE VANE:** I'm right here. No, here. The hat. Follow the hat.
> **CLARENCE VANE:** Glassprigs fade into Unseenewts at Lv 25. To fade the rest of the way, it needs Vanishing Act.
> **CLARENCE VANE:** Raise its evasion, stand somewhere dark, and level it. Poof. Vanishire. Only its clothes show.
> **CLARENCE VANE:** Wear the 3D Glasses, by the way. You'll see us. It's nice to be seen. Occasionally.

---

### MAR-E12: "Snack Attack" (the treat counter)
**Type:** Evolution
**Where:** The Lobby, Concessions   **Trigger:** Talk to Popcorn Pete with an Oozeplop or Feedleaf in the party   **Needs:** `MAR_TRAM`
**Reward:** treat counter on the summary page of every Oozeplop and Feedleaf. Concessions adds **Popcorn Balls** (200 coins), **Lullaby Tea** (after MAR-S34), **Candy Hearts** (February), and **Midnight Snacks** (after MAR-S30, after midnight only). Sets `MAR_E12`

> **POPCORN PETE:** Popcorn, Reel Ink, Lantern Oil! And now TREATS! The fourth food group!
> **POPCORN PETE:** That blob? That plant? They've got appetites. Twenty treats each, and they grow.
> **POPCORN PETE:** What's a treat? Anything you feed by hand that raises Bond. Here's the menu.
> *(Treats that count: Butter Roll, Popcorn Ball, Shepherd's Biscuit, Slice of Birthday Cake, and a Candy Heart if you feed it instead of letting it be held. Feeding a Midnight Snack counts too, but a fed snack is gone, so it can't be held for Glidget.)*
> **POPCORN PETE:** Oozeplop: twenty treats, then level it. Gelatonne. Feedleaf: twenty treats, then level. Chompetal.
> **POPCORN PETE:** I'll keep a tally. Twenty little ticks. Don't feed it popcorn butter on the side. I've tried. Don't.
> **(at 20):** **POPCORN PETE (on the Pageturner):** "Twenty! That one's full! Level it before it eats my stand!"

---

### MAR-E13: "House Calls" (Croakchild)
**Type:** Evolution
**Where:** Ring Road Cul-de-sac, House 9   **Trigger:** Enter House 9 at night   **Needs:** `MAR_TRAM`
**Reward:** the **House Card** (a stamp card in the Lorebook: 12 houses). Sets `MAR_HOUSES` counting, `MAR_E13`

> *(A two-story house with creaky stairs. Every door upstairs is a little bit open. A sulky black cat sits on the bottom step. A woman with a broom stands very still.)*
> **BERNADETTE PRUITT:** I'm fine. I've been fine for days. *creak* AAH. Fine.
> **BERNADETTE PRUITT:** Bernadette Pruitt. House-sitter. The owners left. Forty years ago. I'm very committed.
> **BERNADETTE PRUITT:** There's a little pale ghost-child who croaks. On the stairs. Under the covers. In the cupboard.
> *(Croak. At the top of the stairs: a pale little frog-ghost in a too-big shirt. A Croakchild. It ducks behind the banister.)*
> **BERNADETTE PRUITT:** It tags along home with people. It visits every house it can find. It doesn't want to be stuck in one.
> **BERNADETTE PRUITT:** A Croakchild grows into a Stairsulk at Lv 26, inside a house. This one. Any house.
> **BERNADETTE PRUITT:** But a Stairsulk only grows into a Clingcurse at Lv 46, after it's seen ten houses up here. It's nosy.
> **BERNADETTE PRUITT:** Here. A stamp card. Each Marquee house you walk into, you get a stamp. Ten stamps, then a level.
> **{PLAYER} got the HOUSE CARD!**
> **BATTLE:** Wild Croakchild Lv 58 *(it pops out from under the covers in the main bedroom; jump scare if your Lantern's out)*
> **BERNADETTE PRUITT:** See? Fine. Totally fine. *creak* Okay that one was the cat.
> *(The House Card lists the 12 Marquee houses (see 14.2). A stamp appears the first time you enter each one with a Stairsulk in your party, or any time before you got one: stamps count for your whole Lorebook.)*

---

### MAR-E14: "Three Nights in the Pines" (Twigfawn)
**Type:** Evolution
**Where:** Camp Lost Pines, the Stickwood and the tent   **Trigger:** Meet Documentarian Reggie Lens in the Stickwood at night   **Needs:** `MAR_TRAM`
**Reward:** the **Lost Pines Tent** (a rest spot), night counter. Sets `MAR_E14`

> *(Dark woods. Little figures made of twigs and twine hang from the branches and turn slowly. A shaky flashlight. A young man filming everything with a camcorder.)*
> **REGGIE LENS:** Day three. Reggie here. Still lost. This is fine. This is footage.
> **REGGIE LENS:** Oh! A person! Are you real? Say something only a real person would say.
> **{PLAYER} chooses:**
> - "I like bread." → **REGGIE LENS:** "...Dr. Kestrel told me about you. Okay. You're real."
> - "Are YOU real?" → **REGGIE LENS:** "I hope so. I've been talking to my camera for three days. It's a good listener."
> **REGGIE LENS:** I came to make a documentary. "The Woods Where Nobody Comes Back."
> **REGGIE LENS:** Except I keep coming back. Every morning. Same tent.
> *(A little fawn made of twigs and leaves, with glowing green eyes, steps into the flashlight beam. A Twigfawn. It tilts its head at the camera.)*
> **REGGIE LENS:** THAT. That's what I've been filming. It makes the stick figures. It's... decorating.
> **REGGIE LENS:** Twigfawns grow into Stickstags at Lv 22, in a forest at night. These woods.
> **REGGIE LENS:** But a Stickstag only grows up after it's spent three whole nights out here with you. Lantern out.
> **REGGIE LENS:** In the dark, it makes its little twig people. In the light, it's too shy. Three nights. Then level it, lantern out.
> **REGGIE LENS:** Use my tent. Sleep there with your Lantern off, and the night passes. I'll count. On camera.
> **Rule:** resting in the Lost Pines Tent with your Lantern off moves the clock to dawn and counts 1 night for every Stickstag in your party (once per in-game night). After 3 nights, level it up with your Lantern off to get Corneroot.
> **BATTLE:** Night-Vision Nora (Nightlens Lv 61, Tripodeer Lv 63, Stickstag Lv 64) *(she's filming Reggie filming you: "I can see you. In green. You look scared.")*
> **REGGIE LENS (after 3 nights):** Night three. Reggie here. Something's in the corner of the tent.
> **REGGIE LENS:** It's a Stickstag. It made me a little twig Reggie. I'm keeping it.

---

### MAR-E15: "Eight Genres" (Stubbit)
**Type:** Evolution (multi-form)
**Where:** Vault Video, the eight genre aisles   **Trigger:** Talk to Manager Desmond Blockley at the counter with a Stubbit in the party (or after catching one)   **Needs:** `MAR_TRAM`
**Reward:** the eight **Genre Reels**, one from each aisle. Reels are not used up (an Echo "watches" them). Desmond sells spares (3,000 coins each). Sets `MAR_E15`

> *(Rows and rows of boxy tapes under buzzing lights. Eight aisles with hand-painted signs. A tired man in a vest leans on the counter.)*
> **DESMOND BLOCKLEY:** Welcome to Vault Video. We never close. I have never slept.
> **DESMOND BLOCKLEY:** Desmond Blockley. Night manager. Is that a Stubbit? A little ticket stub with legs?
> **DESMOND BLOCKLEY:** Stubbits are movie fans. Whatever genre they watch first, that's who they become. Forever.
> **DESMOND BLOCKLEY:** I keep one reel of each genre in each aisle. The best one. Go find them. Pick carefully.
> **DESMOND BLOCKLEY:** ...I'm not excited. This is my excited face. I love this.
> **The eight aisles** (each has one reel, a short scene, and sometimes a battle):
> - **SLASHER aisle:** a dim hallway of tapes. A Stubslash stands perfectly still at the end. It doesn't move. When you look away, it's closer. It hands you the **Slasher Reel**.
> - **CREATURE aisle:** the floor is wet. A puddle bubbles. **BATTLE:** Wild Stubscale Lv 60. Then the **Creature Reel** floats up.
> - **GHOST aisle:** a soft wail. A Stubwhisp in a white sheet drifts by and drops the **Ghost Reel** in your bag. "Ooooo." (It means "you're welcome.")
> - **WITCH aisle:** a tiny cauldron bubbles on a shelf. Stir it 3 times (a prompt) and the **Witch Reel** rises out of the green steam.
> - **VAMPIRE aisle:** a Stubfang hangs upside down from the ceiling sign. It won't come down until you turn off your Lantern. Then it drops the **Vampire Reel**.
> - **SPACE aisle:** a tiny saucer zips between shelves. **BATTLE:** Wild Stubstar Lv 60. Then the **Space Reel**.
> - **COMEDY aisle:** a Stubgiggle in a rubber monster mask pops out of a popcorn tub. Laugh at its joke (any choice) and get the **Comedy Reel**. *"Why did the ticket go to the movies? To get PUNCHED. Hee hee."*
> - **FOOTAGE aisle:** everything's green, like night-vision. A red dot blinks. Follow the dot to a camcorder: inside, the **Footage Reel**.
> *(Back at the counter.)*
> **DESMOND BLOCKLEY:** All eight. Huh. Nobody's ever found all eight. I'm feeling something. Is it joy? It might be joy.
> **DESMOND BLOCKLEY:** Show a Stubbit a reel, and it becomes that genre's form. Slasher: Stubslash. Creature: Stubscale.
> **DESMOND BLOCKLEY:** Ghost: Stubwhisp. Witch: Stubhex. Vampire: Stubfang. Space: Stubstar. Comedy: Stubgiggle. Footage: Stubstatic.
> **DESMOND BLOCKLEY:** One reel per Stubbit. Once it's chosen, it's chosen. Like me and this job.
> **DESMOND BLOCKLEY:** Stubbits hide in every aisle here. And on the Lobby carpet, under dropped popcorn.
> **DESMOND BLOCKLEY:** Catch a few. Catch all eight kinds. I'm not judging. They're cute.

---

### MAR-E16: "The Dozen" (Peeperier)
**Type:** Evolution
**Where:** Hilltop Haunted House, the gate and every room   **Trigger:** Talk to Dr. Zebulon Peep at the gate   **Needs:** `MAR_S06`
**Reward:** **Ghost Glasses** x1 (Dr. Peep sells more: 3,000 coins), Spirit-count on the Lorebook. Sets `MAR_E16`

> *(At the mansion gate, a skinny man with four pairs of glasses stacked on his nose peers at {PLAYER}.)*
> **DR. PEEP:** Hm. Hm-hm. You've got a ghost on your shoulder. No. That's lint.
> **DR. PEEP:** Dr. Zebulon Peep. Spectacles for the supernatural. This house has twelve ghosts. Exactly twelve.
> **DR. PEEP:** You can't see them without the right lenses. I can. I'm wearing four pairs. It gives me a headache.
> **DR. PEEP:** And there's one more. A little peeping bird. It only shows up through glass. Peeperier.
> **DR. PEEP:** Here's the deal. You find all twelve ghosts with these, and I'll give you a pair to keep.
> *(He hands over a pair of round spectacles with one green lens and one violet lens.)*
> **Ghost hunt:** with the Ghost Glasses on, 12 friendly ghosts appear in the mansion (a ghost butler, a ghost cook, ghost twins playing cards, a ghost cellist, a ghost dog, and others). Tap each one. Each one waves and fades. The 12th is in the Cold Room, next to Mr. Lark (after MAR-S27 he says "Oh! I'm number twelve? How exciting.").
> *(Wild Peeperiers flutter out from behind mirrors while the glasses are on.)*
> **BATTLE:** Wild Spectacler Lv 64 *(it guards the attic stairs)*
> **DR. PEEP:** Twelve! Twelve exactly! Splendid! Keep the glasses. I have a drawer full.
> **{PLAYER} got the GHOST GLASSES!**
> **DR. PEEP:** Use the Ghost Glasses on a Peeperier, and it sees the whole house at once. It becomes a Spectacler.
> **DR. PEEP:** A Spectacler is a collector. It grows into a Dozenghast once your Lorebook has twelve Spirit-types written in.
> **DR. PEEP:** Any twelve different Spirit-type species. Fogcrabs. Snow foxes. Screen moths. Croaking children. That Afterbug fellow.
> **DR. PEEP:** The Haunt Bell from those yellow-jacket kids helps. It rings when Spirit-types are near. Then level it up.
> **DR. PEEP:** And ALSO: the 3D Glasses from the drive-in show Peeperiers too. Different lenses, same idea. Don't tell my customers.

---

### 14.7 The Wardrobe (wearable gear, a new system)

**How it works:**
- The player can now dress their character. Wearing a piece changes the player's look in the overworld and in battle intros.
- There are **6 slots**: **Head, Top, Bottom, Shoes, Accessory, Back**. One piece per slot. All six can be worn at once, and their power-ups stack.
- Change outfits any time outside battle, on the Lorebook's **Wardrobe** (unlocked in MAR-S09), or at Constance Hem's mirror in the Green Room (she comments on each outfit).
- A power-up marked **(Marquee)** only works on Marquee islands. All others work everywhere.
- **Field abilities** (marked ✦) are used with the field-move button when you're wearing the piece, like a travel move. They never block the main story: every place they reach is optional.
- Gear never changes stats in battle directly. It changes catching, finding, moving and growing.
- Echoes don't wear gear. ("Echoes are born in costume." — Constance Hem)
- Plain cosmetic pieces (like the Marquee Tee) have no power-up and don't count toward the 15.

**Design rule for all gear:** every look is original. Nothing copies a famous movie villain's mask, gloves, sweater or costume.

| # | Gear | Slot | Look | Power-up | Where and how you get it |
|---|---|---|---|---|---|
| 1 | **Double-Feature 3D Glasses** | Head | Heavy chrome frames, one red lens and one blue lens, a little "STARLITE" stamp on the arm | **See hidden things in the dark:** invisible Echoes (the Glassprig line, Peeperier line, Clarence Vane) and hidden items show up inside your Lantern light and in dark places. Shows the Saucermanta in its cloud | Dusty Orbit and Buck Starling's box, Starlite Drive-In (MAR-S21) |
| 2 | **Usher's Pillbox Cap** | Head | A round red usher's cap with gold piping and a tiny brass flashlight clipped to the brim | **Lantern Oil drains 25% slower** (Marquee). Ushers and ticket-takers wave you through: Tram rides are free | Usher Mortimer, the Lobby (MAR-X01) |
| 3 | **Silent-Star Bowler** | Head | A dusty black bowler hat with a sepia ribbon and a white film-strip band | **Title-card hints** (Marquee): a sepia title card pops up near any secret within 10 steps (hidden items, Mudwarden's word letters, broken props). **+10% EXP for Shadow-type Echoes** | Ada Flicker, Silent Backlot (MAR-S11) |
| 4 | **Letterman Jacket** | Top | A maroon wool varsity jacket with cream sleeves and a big stitched "D" for Dreamlane, plus a patch of a running sneaker | **Run 20% faster** everywhere. **+10% EXP for Brawl-type Echoes** | Prom King Brock, Dreamlane High (MAR-S26) |
| 5 | **Lighthouse Rain Slicker** | Top | A bright yellow fisherman's slicker with a hood and toggles, a tiny lighthouse embroidered on the pocket | **Fog doesn't hide paths:** fog and rain don't shorten your view, and you can see through Graylight Point's fog. **+10% EXP for Tide-type Echoes** | Keeper Abner Wick, Graylight Point (MAR-S18) |
| 6 | **Stunt Double Cargo Pants** | Bottom | Padded khaki cargo pants with yellow knee pads and a stripe of reflective tape | ✦ **Stunt Fall:** drop off any ledge marked with a yellow X (shortcuts on every new set). In the Projection Tower's Splicing Room, a fall no longer sends you back | Stunt Double Rocco Fallon, Silent Backlot (MAR-S36) |
| 7 | **Dreamwalker Pajama Pants** | Bottom | Soft navy pajama trousers printed with little crescent moons and floating doors | ✦ **Nap:** sit on any bench in the Marquee and sleep until the next dusk, midnight, 3 AM or dawn (you pick). Great for timed Ascensions. **+10% EXP for Mind-type Echoes** | Mrs. Pillowby, Dreamlane Suburbs (MAR-S34) |
| 8 | **Carhop Roller Skates** | Shoes | Cherry-red roller skates with white laces and glittery wheels | **+40% speed on flat floors and roads** (indoors, the drive-in lot, the Lobby, the mall). Chasing Echoes lose track of you faster | Carhop Dolly Swift, Starlite Drive-In (MAR-S22) |
| 9 | **Snowdrift Lodge Boots** | Shoes | Tall fur-trimmed brown boots with red laces and spiky grip soles | **No slowdown in snow** and no slipping on ice. **+10% EXP for Frost-type Echoes** | Concierge Hearthstone, Snowdrift Grand Hotel (MAR-S23) |
| 10 | **Tiptoe Slippers** | Shoes | Grey felt slippers with soft round toes, stitched with a little "shh" | **Silent steps:** Echoes that hunt by sound (Burrowl, Hushear lines, and any chaser) can't hear you walk; Hushear and Burrowl appear 25% more often when you walk | Agnes Stillwater, the quiet farm (MAR-E09) |
| 11 | **Scream Queen Sash** | Accessory | A satin sash in midnight blue, embroidered with tiny silver film reels and the words SCREAM-OFF CHAMPION | **+10% Ink success on Fright-type Echoes** (Marquee): the Rune Ring's zone is 10% bigger | The Scream-Off, the Lobby stage (MAR-S35) |
| 12 | **Counselor's Friendship Lanyard** | Accessory | A braided lanyard in camp colors, green, orange and white, with a whistle-shaped wooden bead | **Bond grows 25% faster** for every Echo in your party (walking, battles, treats). Helps every max-Bond Ascension | Burl Mossgrove, Camp Lost Pines (MAR-S29) |
| 13 | **Prop Master's Tool Belt** | Accessory | A worn leather belt with a hammer loop, a roll of gaffer tape and a pocket of rubber bats | **Prop crates give a bonus item** (30% chance). ✦ **Fix It:** repair broken props marked with a sparkle (opens 6 shortcuts, see MAR-S37) | Prop Master Gert Plinth, Vault Video (MAR-S37) |
| 14 | **Final Survivor Flashlight Pack** | Back | A battered orange backpack with a big round flashlight strapped to each shoulder strap and a first-aid patch | **No more jump scares:** your lead never gets Fear from a battle starting with your Lantern out. ✦ **Flash:** stun a chasing Echo for 5 seconds (cooldown 10 seconds) | The end of the Lost Trailers arc, Lobby (MAR-X05) |
| 15 | **Duskmoth Opera Cape** | Back | A long cape shaped like folded moth wings, dusk-purple outside, lined with a starry gold movie-palace ceiling pattern. A moth-shaped clasp, no collar | **Fright-type Echoes appear 25% more often** in the wild. ✦ **Swoop:** glide across short broken gaps between bridges and stage rafters | Organist Marguerite Pell, Silent Backlot (MAR-S16) |

**Constance Hem's outfit comments** (at the Green Room mirror; she picks one line based on what you wear):
> **CONSTANCE HEM (3D Glasses + Cape):** "Mmf. Opera on top, drive-in on your face. Bold. I approve."
> **CONSTANCE HEM (Letterman Jacket + Pajama Pants):** "Going to school or going to bed? ...Both? Both."
> **CONSTANCE HEM (Slicker + Lodge Boots):** "Dressed for every weather the sky can throw. Sensible. Very sensible. Mmf."
> **CONSTANCE HEM (all six slots filled):** "A full costume. Head to toe. You look like the poster now, dear."
> **CONSTANCE HEM (Marquee Tee only):** "Comfort. Underrated. I said that. I stand by it."

---

### 14.8 The Lost Trailers (optional expansion arc)

**What it is:** a 5-quest optional arc that ties the six new film sets to Edmund's story. It needs `EDMUND_FREE` (after MAR-M06). It does not block the true ending, and the true ending doesn't block it.

**The idea:** the Final Reel restored every scene the Projectionist cut. But for forty years, Edmund's red pen also dripped red ink onto the Splicing Room floor. That ink soaked up the one thing it ever saw him do: cut. Now it's alive. A little scrap of film with scissor-blade ears called **Snip**. It is cutting the endings off the new sets' trailers. And the Trailer Voice, Vincent, is losing his voice, because a trailer with no ending has nothing to say.

**Scaling:** Snip's battles use Lv 72 to 78, matching the Projectionist's team.

---

### MAR-X01: "Lights Down"
**Type:** Main (expansion arc)
**Where:** The Lobby and the Projection Booth   **Trigger:** Return to the Lobby after `EDMUND_FREE` with `MAR_TRAM` set   **Needs:** `EDMUND_FREE`, `MAR_TRAM`
**Reward:** **Usher's Pillbox Cap** (Head gear), 5 Lantern Oil. Sets `MAR_X01`

> *(The Lobby. Above the big screen, six new posters have appeared since the tram started running: a crooked town, a drive-in, a lighthouse, a snowy hotel, a video store, dark pines. COMING ATTRACTIONS.)*
> *(The screen flickers. A trailer starts.)*
> **TRAILER VOICE:** IN A WORLD... of crooked rooftops and sleepwalkers... one town... needs...
> *(Snip. The film jumps. A white frame. Silence.)*
> **TRAILER VOICE:** ...needs... *(cough)* ...needs... Hm. I've lost my place.
> *(The next trailer starts: the drive-in. It plays for a few seconds. Snip. White. The next: the lighthouse. Snip.)*
> **TRAILER VOICE:** IN A... *(croak)* ...in a... world...
> **MISS MATINEE:** Vincent? Vincent, sweetheart, you sound terrible.
> **TRAILER VOICE:** *(hoarse)* Every trailer... ends... before the good part. I can't... narrate... a trailer with no end...
> **USHER MORTIMER:** Please keep your voices down. Mostly because Vincent can't keep his up.
> *(In the corner of the screen, for one frame: a tiny scrap of film with two pointed scissor-blade ears, holding a red ink drop like a pair of scissors. It waves. Snip.)*
> **{PLAYER} chooses:**
> - "Did anyone else see that?" → **USHER MORTIMER:** "I did. I'm an usher. I see everything in the dark. It's the job."
> - Go straight to the Booth. → *(The player climbs the Tower.)*
> *(The Projection Booth. Edmund sits restoring a frame of film with his red pen. Hush is asleep on the projector.)*
> **EDMUND:** {PLAYER}. Hush, wake up, we have company. Ah. You've seen the trailers.
> **EDMUND:** I've seen that little shape before. Under my desk. In the Splicing Room. Every night, for years.
> **EDMUND:** I thought it was a stain. My ink, dripping. Forty years of red ink, on one floor.
> **EDMUND:** But ink in the Marquee doesn't stay still, does it. It becomes something. It became that.
> **EDMUND:** And the only thing it ever saw me do... was cut.
> **{PLAYER} chooses:**
> - "It's not your fault." → **EDMUND:** "Some of it is. That's all right. I'd like to be the one who helps fix it."
> - "It's just copying you." → **EDMUND:** "Exactly. A child copies what it sees. I was not a good thing to see."
> **HUSH:** Hoo.
> **EDMUND:** Hush says it isn't bad. Just small. And lost. ...She'd know.
> **EDMUND:** It's on the new sets. Snipping the endings off the trailers. Vincent's whole voice is made of trailers.
> **EDMUND:** Will you help me find it? I'll come too. I'm slow on stairs. But I'm coming.
> *(Back in the Lobby. Usher Mortimer is waiting.)*
> **USHER MORTIMER:** Here. My spare cap. Ushers know the dark aisles. Your Lantern will last longer in it.
> **USHER MORTIMER:** And show it to Lulu on the tram. Ushers ride free. That's the rule. I made it. Just now.
> **{PLAYER} got the USHER'S PILLBOX CAP!**
> **TRAILER VOICE:** *(a whisper)* ...Thank you...

**Result:** Edmund and Hush join you as a follower for MAR-X02 to X04 (Hush rides on your shoulder; Edmund comments on each set). Snip appears for one frame on every Marquee TV.

---

### MAR-X02: "Snip, Snip"
**Type:** Main (expansion arc)
**Where:** The Silent Backlot, Starlite Drive-In, Graylight Point   **Trigger:** Ride the tram with Edmund after MAR-X01   **Needs:** `MAR_X01`
**Reward:** 3 **Trailer Frames** (key items), 10,000 coins. Sets `MAR_X02`

> **TRAILER VOICE (very faint):** In a... world... three sets... three endings...
> **EDMUND:** We follow the snips. The newest cut is always the warmest. Ink stays wet for an hour.
**Stop 1: The Silent Backlot.**
> *(Ada Flicker's shack. Her projector runs, but the film ends in a white strip. She's still cranking.)*
> **ADA FLICKER:** Crank, crank. Hello again. Somebody snipped the last scene off every reel I own.
> **ADA FLICKER:** Pictures with no ending. Crank. My hand doesn't know when to stop.
> **EDMUND:** ...I know that feeling. May I?
> *(Edmund takes out the red pen. He draws on the white strip. Lines. A staircase. A sunrise. Color fills in.)*
> **ADA FLICKER:** Oh. Oh, that's the ending. You remembered it?
> **EDMUND:** I had forty years to memorize every ending I took. I'd like to put them back.
> *(On the roof, something rustles. A tiny film scrap with scissor ears peeks over the edge, then flees.)*
> **SNIP:** Snip!
> **BATTLE:** Wild Staircreep Lv 72 *(half-sketched, blank in the middle; after the battle, Edmund's pen fills it in and it scampers off, whole)*
> **{PLAYER} got a TRAILER FRAME! (Backlot)**
**Stop 2: Starlite Drive-In.**
> *(The giant screen shows the double feature, but the last minute of each reel is white. The cars honk in confusion.)*
> **BUCK STARLING:** Folks! FOLKS! Where's my ending?! I promised a double feature with TWO endings!
> **EDMUND:** Mr. Starling. I'm Edmund. I used to be the Projectionist. I'm very sorry about... everything.
> **BUCK STARLING:** The Projectionist?! Folks! The— ...Hey. You look like a nice old guy. Can you fix it?
> **EDMUND:** I can try. With help.
> *(Snip is on the screen frame, holding a strip of film. It sees {PLAYER}, panics, and swings away on the strip.)*
> **SNIP:** Snip, snip! END!
> **EDMUND:** "End." It thinks an ending is a cut. That's what I taught it. Oh, little one.
> **BATTLE:** Wild Mandimesa Lv 73 + Wild Canyonarach Lv 73 (double battle; both half-sketched)
> *(Edmund draws the endings back onto both reels. The cars flash their headlights, delighted.)*
> **{PLAYER} got a TRAILER FRAME! (Drive-In)**
**Stop 3: Graylight Point.**
> *(The lighthouse beam is a white blank, snipped right out of the sky. Abner Wick stands at the top, ringing his bell.)*
> **ABNER WICK:** Rule of the light: you keep it lit. Somebody CUT my light. You can't cut a light! *(ding ding ding)*
> *(Snip sits on the railing at the top of the lighthouse. It holds the snipped beam like a long ribbon. It looks at Edmund.)*
> **SNIP:** ...Snip?
> **EDMUND:** Hello. Hello, little one. You don't have to run. I'm the one who made you, I think.
> **SNIP:** Snip! Snip snip. END.
> **EDMUND:** No. That's not what an end is. I got that wrong. I'm sorry I taught you that.
> **{PLAYER} chooses:**
> - Hold out your hand. → *(Snip edges closer. It almost takes it. Then a gust of fog, and it bolts.)*
> - Shine the Lantern on the beam. → *(The ribbon glows. Snip drops it in surprise and flees.)*
> *(Edmund catches the dropped beam and draws it back into the sky. The light sweeps out over the fog again.)*
> **ABNER WICK:** ...That's my light. Thank you, mister. Whoever you are.
> **EDMUND:** Just a man who's learning which way the pen goes.
> **{PLAYER} got a TRAILER FRAME! (Graylight Point)**
> **TRAILER VOICE (a little stronger):** IN A WORLD... where three trailers... got their endings... *(cough)* ...better. Three more.

---

### MAR-X03: "Cut to Black"
**Type:** Main (expansion arc)
**Where:** Snowdrift Grand Hotel, Camp Lost Pines, Vault Video   **Trigger:** After MAR-X02   **Needs:** `MAR_X02`
**Reward:** 3 more **Trailer Frames**, Sage's Plot Twist Popcorn (a treat), 10,000 coins. Sets `MAR_X03`

**Stop 4: Snowdrift Grand Hotel.**
> *(The typewriter in the Writing Room types by itself. CLACK CLACK. Every page ends mid-word. Hester Inkley is pulling her hair.)*
> **HESTER INKLEY:** It keeps cutting off my... my... *(clack)* ...it won't let anything FINISH!
> *(On the typewriter carriage, Snip rides back and forth like a little train, snipping the paper off at the end of each line.)*
> **SNIP:** Snip! Snip! Snip!
> **EDMUND:** It's... having fun. Look at it. It doesn't know it's doing harm.
> **BATTLE:** Wild Typewrath Lv 74 *(half-sketched; Snip watches from the shelf)*
> *(Edmund writes the last word of Hester's page: "...home." Snip stares at the finished page. It doesn't snip it.)*
> **{PLAYER} got a TRAILER FRAME! (Hotel)**
**Stop 5: Camp Lost Pines.**
> *(The campfire. Somebody in a purple hoodie is sitting on a log, toasting a marshmallow on a stick, with a bag of popcorn.)*
> **SAGE:** Plot twist! I was here first. I heard there were new sets. I've been camping. Badly.
> **SAGE:** Oh. Hi, Edmund. Hi, Hush. ...This is weird. Is it weird? It's a little weird.
> **EDMUND:** It's very weird. Hello, Sage. I'm sorry about your Echo. In Interlude One. And... the rest.
> **SAGE:** ...Yeah. Okay. Thanks. I'm going to need a few more apologies, but that's a really good first one.
> **SAGE:** Anyway! There's a little film thing snipping the end off every campfire story. Chaz and Kimberly are FURIOUS.
> **SAGE:** You know what that means. Double battle! Me and you! Against... whatever those are.
> *(Out of the pines: half-sketched Echoes, white in the middle.)*
> **BATTLE (double, with Sage):** Wild Corneroot Lv 74 + Wild Myththicket Lv 75 *(Sage fights beside you with {RIVAL_STARTER} Lv 76)*
> **SAGE (mid-battle):** Remember the Blank Village? This is like that. But in the woods.
> **SAGE:** And nobody's trying to erase my grandpa's bakery. Your grandpa's. Whatever.
> *(After the battle, Edmund fills in the sketches. The Myththicket shrinks, embarrassed, into a Woodchum-sized blush and wanders off.)*
> **SAGE:** Here. Plot Twist Popcorn. It's popcorn. The twist is that it's caramel.
> **{PLAYER} got a TRAILER FRAME! (Lost Pines)**
**Stop 6: Vault Video.**
> *(The monitor wall. Fifty screens. Every screen shows a trailer for a different set, and every one is snipped off at the same spot. Then all fifty go white at once. One word fills every screen, written in red ink:)*
> *(END. END. END. END.)*
> **DESMOND BLOCKLEY:** I've worked nights here for forty years. That's the scariest thing I've ever seen. And I've seen the kids' corner.
> *(Snip sits on top of the monitor wall. In its arms is a huge tangle of every snipped ending, bundled together.)*
> **SNIP:** END! ...end. Snip?
> **EDMUND:** Little one. Will you come down?
> *(Snip looks at the bundle. At Edmund. At the red pen in Edmund's hand. It trembles.)*
> **SNIP:** ...Snip.
> *(It dives into a monitor. The screen shows the Projection Tower, then the Splicing Room, then a trapdoor in its floor that was never there before.)*
> **EDMUND:** The Cutting Room Floor. Where it was born. Of course. It went home.
> **{PLAYER} got a TRAILER FRAME! (Vault Video)**
> **TRAILER VOICE (almost normal):** IN A WORLD... where six frames... lead to ONE floor...

---

### MAR-X04: "The Cutting Room Floor"
**Type:** Main (expansion arc, boss)
**Where:** Projection Tower, under the Splicing Room   **Trigger:** Bring the 6 Trailer Frames to the Splicing Room at midnight   **Needs:** `MAR_X03`
**Reward:** 20,000 coins, Master Ink. Sets `MAR_SNIP`, `MAR_X04`

> *(A trapdoor in the Splicing Room floor, sealed with dried red ink. The six Trailer Frames glow and fit into six slots around it. It opens.)*
> *(Below: a long, low room. The floor is carpeted with forty years of cut film. Strips hang from the ceiling like vines. Some frames still flicker: a campfire, a teacup, a phone booth. In the middle, a nest made of film. Snip sits in it, hugging the bundle of endings.)*
> **TRAILER VOICE:** IN A WORLD... where every cut... landed... somewhere...
> **EDMUND:** Oh. Oh, look at it all. I thought I kept every frame on the Final Reel. These are the scraps. The bits between.
> **EDMUND:** Every time I cut, a little piece fell here. It built a home out of my mistakes.
> **SNIP:** Snip. ...Mine.
> **{PLAYER} chooses:**
> - "Those endings belong to the stories." → **SNIP:** "MINE! Snip! END!"
> - "You can keep the nest. Just give the endings back." → **SNIP:** "...END?" *(It hugs the bundle tighter.)*
> *(If you have `PACT_BOGEYREIGN` and Bogeyreign is in the party, it steps out of your shadow.)*
> **BOGEYREIGN:** I know this little one. It was born while I whispered to the old man. It heard everything I said.
> **BOGEYREIGN:** "Cut. Cut. Finish the reel." It never heard anything else. That's on me. Some of it.
> **BOGEYREIGN:** Let me show it the other kind of ending. The kind where the monster rests.
> *(If not: on the wall, a long shadow with many masks leans in, then pulls away, like it's thinking better of it.)*
> *(The film strips around the room flicker to life. Half-sketched Echoes step out of them, one from each set.)*
> **SNIP:** Snip! Snip snip! *(It points its ears like scissors.)*
> **BATTLE:** Snip's Montage (Nocturat Lv 74, Undertaller Lv 75, Typewrath Lv 75, Footagaunt Lv 76, Myththicket Lv 77, Bloodmoorn Lv 78) *(all half-sketched; they fight normally)*
> **Battle rule: the Montage.** Every 2 turns, the floor "cuts" to a different set: **Backlot** (no sound: sound moves fail), **Drive-In** (sand: Stone and Venom moves +20%), **Lighthouse** (fog: all accuracy -10%), **Hotel** (snow: Frost moves +20%, Speed -1 for non-Frost), **Video Store** (static: one of your moves greys out each turn), **Pines** (dark: your lead gets Fear unless your Lantern has oil). Edmund stands beside you: at the start of each cut, his pen restores 10% HP to your lead.
> **SNIP (when Bloodmoorn comes out):** END! END! ...end?
> **EDMUND (at the last Echo):** That's it. That's the last scrap. It's nearly over, little one. And that's all right.
> **(if you lose):** **EDMUND:** "Cut. ...No. Not cut. Let's call it intermission. Rest, and we'll try again."
> **(if you win):** *(The half-sketched Echoes fill in with color and wander back up through the trapdoor. Snip sits alone in its nest. It's shaking.)*
> **SNIP:** ...end. *(It holds out the bundle of endings. Very small.)* ...end?
> **EDMUND:** Yes. That's an end. But look.
> *(Edmund kneels in the film. He takes one ending from the bundle, the campfire at Lost Pines, and holds it next to the scene before it. He draws a little line between them with the red pen. They join. The strip plays: the story, then the ending, in one piece.)*
> **EDMUND:** That's called splicing. You don't cut the end off. You join it on. That's what a pen is really for.
> **SNIP:** ...Snip?
> **EDMUND:** No. Not snip. Join.
> **SNIP:** ...Jo. ...Join.
> *(Snip takes the next ending and holds it up to the next scene. Edmund draws the line. It joins. Snip makes a happy squeaky sound.)*
> **HUSH:** HOO!
> **EDMUND:** Now. Where does it go? It can't live down here forever. Nothing should live on a cutting room floor.
> **{PLAYER} chooses:**
> - "It should stay with you, Edmund." → *(see EDMUND)*
> - "Give it to Vincent. Trailers are all cuts." → *(see VINCENT)*
> *(EDMUND: Snip climbs onto Edmund's shoulder, next to Hush. Hush pecks it once, gently. It squeaks. They're friends.)*
> **EDMUND:** An assistant. I've never had one. I'll teach you to join. You'll teach me to stop being so serious.
> *(VINCENT: Edmund laughs, for real.)*
> **EDMUND:** Of course. A trailer IS cuts. The good kind. Little pieces that make you want the whole story.
> **EDMUND:** Vincent will teach it the right kind of snip. The kind that says "coming soon," not "the end."
> **SNIP:** Snip! ...Join! ...Snip-join!
> **EDMUND:** Close enough.

**Result:** `MAR_SNIP` = `EDMUND` (Snip lives in the Booth; Edmund's daily tips now include "Snip found something!" with a free item once a day) or `VINCENT` (Snip lives in the Lobby's speaker box; every new trailer Vincent plays ends on "COMING SOON" with a little *snip-join!*; once a day it gives a hint about a not-yet-done expansion quest).

---

### MAR-X05: "Red Carpet Night"
**Type:** Main (expansion arc finale)
**Where:** The Lobby   **Trigger:** Return to the Lobby after MAR-X04   **Needs:** `MAR_X04`
**Reward:** **Final Survivor Flashlight Pack** (Back gear), Premiere Pass (key item: weekly Premiere rematches), 30,000 coins. Mudwarden and Saucermanta respawn. Sets `MAR_X05`

> *(The Lobby, dressed for a premiere: velvet ropes, spotlights sweeping the clouds, a red carpet out to the tram stop. Everyone from the new sets is here.)*
> *(Director Crank holds a title card. Buck Starling hands out popcorn. The Larkspur bellhops take coats. Dolly Swift skates by with drinks. The Mossgroves stand at the back. Otto nods at everyone.)*
> **MISS MATINEE:** SHOWTIME! Opening night for six new sets! Every seat's sold, sweetheart!
> **LULU SPOKE:** Ding! Last tram's in! Everybody's here! Ding ding!
> **CONSTANCE HEM:** Mmf. Let me look at you. Turn. Good. A star needs a star's costume. Hold still.
> *(Scout Calloway and Bonnie Graves walk up together, carrying something orange.)*
> **SCOUT CALLOWAY:** Kid. You walked six new sets and brought the old man's ink-baby home.
> **BONNIE GRAVES:** In survivor terms? That's a full season. We pooled our gear.
> **SCOUT CALLOWAY:** My two best flashlights. Her best backpack. Stitched together. Stay in the light. Always.
> **BONNIE GRAVES:** Aim low. Stay calm. And never get jump-scared again. Not with these.
> **{PLAYER} got the FINAL SURVIVOR FLASHLIGHT PACK!**
> *(The lights dim. Edmund appears at the Booth window high above. {If MAR_SNIP = EDMUND: Snip on his shoulder. If VINCENT: Snip is perched on the speaker box.} Hush hoots once. The projector whirs.)*
> **EDMUND (from the Booth):** Ladies and gentlemen. Echoes. Old friends. Tonight, for the first time... a trailer with all its endings.
> *(The big screen lights up. Six sets, one after another, each with its last scene joined on.)*
> **TRAILER VOICE:** IN A WORLD... *(his voice is back, full and booming)* ...where a crooked town... found its sleeper...
> **TRAILER VOICE:** ...where a drive-in... got both its endings... and a giant mouse... got her pearl...
> **TRAILER VOICE:** ...where the fog came home... to a lighthouse... that kept its light...
> **TRAILER VOICE:** ...where a hotel... finally had a guest... and a typewriter... finished a sentence...
> **TRAILER VOICE:** ...where the screens... let somebody in... and the woods... got the truth... or a really good story...
> **TRAILER VOICE:** ...ONE Echoweaver... and ONE old man with a red pen... learned the difference... between an ending... and a cut.
> **TRAILER VOICE:** THE MIDNIGHT MARQUEE. *(beat)* ...Now showing. Everywhere.
> *(Applause. Real applause. Director Crank's title card reads: [TITLE CARD: APPLAUSE!] and then, below it, in shaky handwriting: [TITLE CARD: ...I CAN HEAR IT.])*
> **MISS MATINEE:** Vincent! You're BACK!
> **TRAILER VOICE:** I'm back, Tilly. And I've never narrated a happy trailer before. I'm going to need lozenges. Again.
> *(If `HUSH_HOME`: Grandpa Wren steps up beside {PLAYER} with a basket of rolls.)*
> **GRANDPA WREN:** A premiere, sprout! Eddie sent me a ticket. Admit one. He spelled it right this time.
> **GRANDPA WREN:** He's doing all right, isn't he. Better than all right. He's doing... joined-up.
> **{PLAYER} chooses:**
> - "He fixed his own mistakes." → **GRANDPA WREN:** "With a little help. Everybody needs a little help. That's what grandkids are for."
> - "Can I have a roll?" → **GRANDPA WREN:** "Course you can. Premiere rolls. Rye-t this way." *(+1 Bond heart to the {LEAD}.)*
> **MISS MATINEE:** And here, sweetheart. A Premiere Pass. Every week, the stars of the new sets want a rematch. Showtime!

**Result:** the arc is done. **Premiere rematches** (once a week, Lv 75 teams): Ada Flicker, Buck Starling, Dr. Coral Vance, Concierge Hearthstone, Desmond Blockley and Burl Mossgrove each battle you with a team of six new Echoes from their set (their final stages, including Dr. Fennimore's tonic choice and Gideon's Echo by `MAR_TONIC`/`MAR_GIDEON`). Mudwarden respawns at the Crooked Town riverbank and Saucermanta in its cloud. Snip stays where you chose.

---

### 14.9 NPC lines on the new sets (and tip-givers)

Lines marked **Tip** explain an Ascension that isn't taught in a quest above.

#### The Silent Backlot (all lines show as title cards on the lot)
| NPC | Lines |
|---|---|
| **Ada Flicker** | See MAR-S11. "Crank, crank. A reel's not finished till someone watches it." / After MAR-X02: "Crank. The endings are back. My hand finally knows when to stop." |
| **Director Ignatius Crank** | See MAR-S10, S12, S36. "[TITLE CARD: QUIET ON SET! ...IT IS ALWAYS QUIET ON SET. I MISS SAYING IT.]" |
| **Barnaby Somnus** | See MAR-S10. "Behold! An empty cabinet! ...It's very relaxing. Have a lie-down. *Yawn.*" |
| **Organist Marguerite Pell** | See MAR-S16. After: "♪Upstairs♪! I play UPSTAIRS now! In the LIGHT! Everyone can see my shoes!" |
| **Dr. Hollis Fennimore** | See MAR-S14. CALM: "Thank you. Not sorry. Thank you." / WILD: "MORNING! Sorry. Not sorry. MORNING!" |
| **Dr. Ramona Dustbury** | See MAR-S13. "Rule three: never trust a prop sandwich. Rule four: I ate it. It was fine." |
| **Old Gideon Hale** | See MAR-S15. "Fog's lifting. Moon's thin tonight. Easy night for a pup." |
| **Clarence Vane** | See MAR-E11. "Wave if you can see me. ...You waved at the coat rack. Close." |
| **Odile Noir** (café singer) | **Tip:** "Every shadow on this street has a cat in it, chéri. A Pantherin only grows if it trusts you. High Bond, four hearts or more, at night." / "Then a Stalkitten at Lv 40, somewhere dark, becomes a Noirpanther. Turn off your lamp, chéri. Let it be what it is." |
| **Painted Baker** | "[TITLE CARD: FRESH BREAD! IT IS PAINTED! DO NOT BITE THE BREAD!]" |
| **Painted Child** | "[TITLE CARD: THE GIANT WAVES AT ME EVERY MORNING!]" (after MAR-S12) |
| **Projection Boy Ollie** | "Crank, crank! I only dropped two reels today! That's a record! Low! A low record!" |
| **Stunt Double Rocco Fallon** | See MAR-S36. "Tuck. Roll. Smile. Repeat. That's the whole job. And the whole life, kid." |
| **Extra in a nightshirt, Mabel Jr.** | "I'm Sleepwalker Number Four. I've been sleepwalking in the background for forty years. Nobody's ever noticed. Wait. You noticed?" |

#### Starlite Drive-In
| NPC | Lines |
|---|---|
| **Buck Starling** | See MAR-S19, S21. "Folks! Tonight! Popcorn! Tomorrow! More popcorn!" |
| **Carhop Dolly Swift** | See MAR-S22. "Order up! Hurry up! Honey, you look like a cheeseburger kind of Echoweaver." |
| **Colonel Myrtle Sandoval** | See MAR-E08. "Tally! Every win a mark! Every mark a medal! I don't have medals. Marks." |
| **Prospector Earlene Dunn** | See MAR-E08. "Shh. ...Okay, you can talk now. It went the other way." |
| **Mechanic Roz Tread** | See MAR-E10. "That car's got feelings. Don't kick the tires. It remembers." |
| **Percival Buzzwell** | See MAR-E07. "When the lights go out... SCREAM! ...Or clap. Clapping's fine. I'll take clapping." |
| **Professor Gwendolyn Crater** | See MAR-S20. "Five feet! Lovely. Ten? Marvelous. That mouse is FIFTY. I measure every Monday." |
| **Dusty Orbit** | See MAR-S21. "Look NEXT to the thing. That's my whole life advice. Also, eat your vegetables." |
| **Miner Hap Hollister** | See MAR-S32. "♪Be my... something...♪ I'll remember the words one day. Probably on February 14th." |
| **Car-roof couple, Vern and Lou** | "We've been watching the same movie for forty years. We still scream at the same part. It's tradition." |
| **Kid in pajamas in a back seat, Pidge** | "I'm supposed to be asleep. I'm watching through my fingers. Fingers make it less scary. Mostly." |
| **Greaser Duke** | See MAR-S20. "My comb's been through a lot. Don't ask about the comb." |
| **Sky-Watcher Neville** | **Tip:** "Duplipods? Copy pods? Dreamlane grows them. They only sprout when somebody else in your party's asleep. Spooky. Cozy. Both." |

#### Graylight Point
| NPC | Lines |
|---|---|
| **Keeper Abner Wick** | See MAR-S18. "Rule of the light: you keep it lit. *(ding)* Rule two: wipe your boots." |
| **Dr. Coral Vance** | See MAR-S17. "Aquarium Loan? Hand it over, get it back. Same Echo. Maybe a little different. That's the science." |
| **Miss Annabel Perch** (schoolteacher) | **Tip:** "One, two, three... forty crows. Perchcrows become Flockrows at Lv 15. Then they need company." / "Lv 28, with two Gale types in your party, and they're Gatheraves. Then Lv 42: Murderwing. That name! I've written to someone." / "A Murderwing caught in a Thunderhead Bay storm grows into a Skyflockor. The sky goes dark with them. Then they all sit nicely on the jungle gym." |
| **Harbormaster Elspeth Marsh** | **Tip:** "Logbook says: Fogcrabs, Lv 24 in fog or rain, become Mistclaws. Mistclaws at Thunderhead Bay at midnight become Wreckhazes. Logbook also says: lunch." |
| **Countess Wilhelmina Tidewater** (Coffin Cove) | **Tip:** "The night is young, daaarling. Squidcounts become Capelagics at Lv 16." / "A Capelagic must rest in a proper coffin before it grows. Lv 30. Nurse Velvet has a lovely one in the Green Room." / "Countacle at Lv 42, at midnight. Duskcastle under a blood moon. And then, daaarling... Bloodmoorn. The castle and the count, all in one." |
| **Fisherman Silas Brine** | See MAR-S17. "It folded my hat again. I'm starting to like it." |
| **Lagoon kid, Minnow** | "I wave at the lagoon thing every night. It waves back. Mom says it's the reeds. The reeds don't have FINGERS, Mom." |
| **Fishwife Doreen** | "Fresh fish! Fresh fog! The fog's free. Please take some. We have too much." |

#### Snowdrift Grand Hotel
| NPC | Lines |
|---|---|
| **Concierge Aldous Hearthstone** | See MAR-S23. "Room 12-B is always ready. Do enjoy your stay. And do, please, stay." |
| **Jasper and Juniper Larkspur** | **JASPER:** "Ice machine's on the—" **JUNIPER:** "—second floor. It's haunted. It only makes—" **BOTH:** "—very cold ice." |
| **Grandmother Setsu** | See MAR-S24. "Every snowflake is a story. Most of them are about snow." |
| **Toymaker Nils Bellweather** | See MAR-S25. "Ho. Still just the one. Working on it." |
| **Novelist Hester Inkley** | **Tip:** "Twinhogs become Hedgemazes at Lv 20, in snow. A Hedgemaze holding Room 12-B's key, at its next level, becomes a Typewrath." / "And a Typewrath at Lv 50, at the Arctic Outpost set next door, becomes... the whole hotel. Overlodge. In one Echo. I never finished my sentence about it. It's fine. It's FINE."  |
| **Ski Instructor Bjorn** | "Knees bent! Lean forward! You are now skiing! You are now in a snowbank! Good!" |
| **Guest, Mr. Prickett** | After MAR-S25: "The soup is cold. I am saying that NICELY now. Cold. Soup. Nicely." |
| **Lost guest, Ms. Varga** | "I went to get ice. That was in 1985. I think I'm close." |

#### Vault Video
| NPC | Lines |
|---|---|
| **Manager Desmond Blockley** | See MAR-E15. "Be honest with me. Did you rewind it? ...I'm not mad. I'm tired." |
| **Juno Kessler** | See MAR-S31. After: "lol. I went outside. For a whole minute. The moths came with me. Big day." |
| **Mrs. Beatrix Fold** | See MAR-S33. "The shadow likes the duck book best. Everybody likes the duck book best." |
| **Clerk Nadia** | "Horror section? It's ALL the horror section. Except Comedy. Comedy is also the horror section, for me personally." |
| **Kid regular, Archie** | "I've rented every Stubbit-genre reel twice. My Stubbit's a Ghost one. It says 'oooo' when it's happy." |
| **Prop Master Gert Plinth** | See MAR-S37. "Touch nothing. ...Okay. Touch that one. Gently." |

#### Camp Lost Pines
| NPC | Lines |
|---|---|
| **Burl and Otto Mossgrove** | See MAR-S29. **BURL:** "Morning! Fish are biting. Otto's biting too. Breakfast. Not people. Breakfast." *(Otto nods.)* |
| **Chaz and Kimberly** | TRUTH: "We're in the cabin guys' fan club now. There are two members. It's us." / RUMOR: "We heard the cabin guys are actually NICE. ...That's even scarier." |
| **Documentarian Reggie Lens** | See MAR-E14. "Day eleven. Reggie here. I've stopped looking for the way out. I like it here." |
| **Ranger Holloway** | **Tip:** "Trailsnails? They follow you. Always. Lv 15, they're Pursuells. Walk 5,000 steps with a Pursuell in your party and it's a Stillstride." / "A Stillstride at Lv 40 becomes an Endlesshell. Walk 20,000 more steps with that one, and it's a Neverslow. Slowest race in history. It always wins." |
| **Night-Vision Nora** | "Everything looks green to me. My Echoes. You. My sandwich." |
| **Lost scout, Bodie** | "I'm earning my 'Lost in the Woods' badge. I think I've earned it. Can someone tell the badge people?" |

#### New spots on the old islands
| NPC | Where | Lines |
|---|---|---|
| **Daisy Swale** | Dreamlane High | See MAR-S26. "LOUD. Sorry. I'm working on it. I'm working on it LOUDLY." |
| **DJ Sparkle Tran** | Dreamlane High | "This next one's for the Echoweaver who stood on stage covered in glitter! Legend!" |
| **Mr. Percy Quinn** | Dreamlane Elementary | **Tip:** "Class, please stop thinking in unison. Lambsights become Flockminds at Lv 25 if there are two Mind types in your party. They think together." / "Flockmind to Hivewool at Lv 45. A whole class, thinking one big fluffy thought. I need a raise." |
| **Tess Daybreak** | Dreamlane, the birthday house | See MAR-S28. "It's Wednesday! I've never had a Wednesday! It's AMAZING. Nothing happens!" |
| **Rusty Furrow** | The Old Farmhouse, Tomato Patch | **Tip:** "They ROLL! Tomatumbles roll in threes! Have the Tomatumble and two more Tomatumble-line pals in your party, Lv 25: Saucerush!" / "Two Saucerushes count too! Any Tomatumble-line! Grandma says I'm too excited about this. I'm the RIGHT amount of excited." |
| **Agnes and Tobiah Stillwater** | The quiet farm | See MAR-E09. **TOBIAH:** *(signs, then whispers)* "Wanna see my Hushear? It's asleep. Shh. It snores. Silently." |
| **Mr. Ambrose Lark** | Hilltop parlor | See MAR-S27. After `MAR_TWIST`: "Tea? It's warm today. Imagine that." |
| **Dr. Zebulon Peep** | Hilltop gate | See MAR-E16. "Twelve ghosts, one house. It's cozy. They play cards on Thursdays." |
| **Ms. Delphine Waite** | Hilltop attic | See MAR-E11. "Now serving number... four. *(stamp)* We'll get to you." |
| **Ottoline Ash** (graveyard keeper) | Hilltop Graveyard | **Tip:** "Mind the silver ball, dear. Chromadils roll down the mortuary halls. They become Spherollos at Lv 22." / "A Spherollo at Lv 44 in a graveyard, or anywhere dark, grows into an Undertaller. Very tall. Very polite. Takes its hat off indoors." |
| **Graveyard Goth Ravenna** | Hilltop Graveyard | "I come here to relax. The silver balls zoom past. It's honestly very soothing." |
| **Gordon Haskell** | Ring Road | **Tip:** "Look, 3:07 AM, the door opens by itself! ...It's my Nightlens. They grow at night, Lv 20. Tripodeers." / "And a Tripodeer only grows at exactly 3 AM. 3:00 to 3:59. I have it on tape. Forty tapes." |
| **Bernadette Pruitt** | Ring Road, House 9 | See MAR-E13. "*creak* That one was me. I'm learning to creak on purpose. It helps." |
| **Sir Lionel Tallow** | Deadmart, Wax Hall of Stars | **Tip:** "Every figure, my own hands. Waxolotls hide among them. Lv 26, they melt into Tallowisps." / "Bring a Tallowisp to the Lobby at midnight, under the big chandelier, and level it. Museumolt. A museum that walks." |
| **Mrs. Philippa Thimble** | Deadmart, Curio Corner | See MAR-S30. "Rule three, dear. I can tell when you've had a snack after midnight. You've got crumbs." |
| **Petunia Vine** | Deadmart, Vine & Sons | See MAR-E11, E12. "It sang the big number again last night. The mall applauded. The bunnies cried." |
| **Honoria Glass** | Carnival, the Funhouse Beehive | See MAR-E11. "Buzzzz. Don't look in the mirrorsss, dear. They look back. Buzz." |
| **Marshall Puffington** | Carnival parade route | See MAR-E11. "Everyone gets a hug! The rule is HUGS! There are no other rules!" |
| **Parade Clown Bonbon** | Carnival parade route | "Honk! ...Pip's scared of me. I'm scared of Pip. It's a whole clown thing." |
| **Lulu Spoke** | The tram | "Ding! Stop one, the silent lot! Stop two, the drive-in! Stop three, the fog! Stop four, the snow! Stop five, the store! Stop six, the pines! Ding! All aboard!" |
| **Wardrobe Mistress Constance Hem** | The Green Room | See 14.7. "Mmf. Every costume has a story. Wear it like you mean it." |
| **Understudy Ophelia Wings** | The Lobby | See MAR-E11. "I know Vincent's lines, too. IN A WORLD— no? Too soon? Too soon." |

---

### 14.10 Where every new method comes from

#### Special methods and counters
| Method | Echo it helps | Source (giver, place, quest) |
|---|---|---|
| Night / midnight / dawn / 3 AM | Gauntmole, Staircreep, Countacle, Howlhide (Dawnhowl), Blizzarine, Tallowisp, Mistclaw, Nightlens, Tripodeer, Mesaweb, Glidget (Mischglide), Pantherin, Popagloom | In-game clock; Miss Matinee's Showtimes (MAR-E01, MAR-E06); Dreamwalker Pajama Pants nap (MAR-S34) |
| Full moon / blood moon | Howlhide (Lunarage), Duskcastle, Promswan (Tiaragale) | Moon calendar; Miss Matinee (MAR-E06); Noticeboard (PRO-E04, `01`) |
| Clear sky | Pearlmouse | Drive-In forecast, Miss Matinee (MAR-E06) |
| Fog or rain | Fogcrab | Graylight Point every night (14.2) |
| Thunderstorm in Thunderhead Bay | Murderwing | Thunderhead Bay storms; forecast (MAR-E01, MAR-E06) |
| In snow / cold place | Twinhog, Snowvixen, Belljingle, Seelemur | Snowdrift Grand Hotel, Arctic Outpost Set, Hilltop Cold Room (14.2) |
| Sandy place | Formigant, Mesaweb, Burrowl | Starlite Drive-In mesa, Thunderhead Bay beach (14.2) |
| Cave | Minemole | Old Mesa Mine, Coffin Cove (14.2, MAR-S32) |
| Forest at night | Twigfawn | Camp Lost Pines, Stickwood (MAR-E14) |
| Graveyard or dark place | Spherollo, Unseenewt, Stalkitten, Tombpaw | Hilltop Graveyard (Ottoline Ash), any dark place (14.2) |
| In a house / 10 houses | Croakchild, Stairsulk | 12 Marquee houses; House Card (MAR-E13) |
| Level up at a named place | Screenmoth (Static Video), Tallowisp (Lobby, midnight), Lagoonhand (Thunderhead Bay), Mistclaw (Thunderhead Bay, midnight), Typewrath (Arctic Outpost set), Arianight (Lobby, Encorelle) | Those maps (MAR-S31, MAR-E06, MAR-S17, MAR-S18, MAR-S23, MAR-S16) |
| Coffin rest | Capelagic | Nurse Velvet's Coffin Bed, Green Room (MAR-E06) |
| Max Bond / high Bond / low Bond | Howlhide (Dawnhowl), Lagoonhand (Murkregal), Arianight (Encorelle), Promswan (Crowncygne), Glimpsur (Sightmentor), Cabinchuck (Neighborbuck / Rumorchuck), Glidget (Snugglider), Foldwhisper, Pantherin | Bond check: Nurse Velvet (MAR-E06), Grandpa Wren (PRO-E03, `01`; Lobby after `HUSH_HOME`); treats (MAR-E12); Friendship Lanyard (MAR-S29) |
| Party partners | Flockrow (2 Gale), Lambsight (2 Mind), Tomatumble (2 Tomatumble-line), Podling (partner Asleep) | Tips: Miss Perch, Mr. Quinn, Rusty Furrow (14.9); Mrs. Pillowby (MAR-S34) |
| While Asleep | Napsloth (itself), Podling (a partner) | Lullaby Tea (MAR-S34; Concessions) |
| Duet event | Arianight (Encorelle) | Organist Marguerite's duet (MAR-S16, repeatable) |
| Prom event | Promswan (Crowncygne) | "Slow Dance at Dreamlane High" (MAR-S26) |
| Twist Ending event | Glimpsur (Twistghast) | "The Twist" (MAR-S27) |
| Campfire Rumor + low Bond | Cabinchuck (Rumorchuck) | "Campfire Rumors" (MAR-S29) |
| Trade | Lagoonhand (Tankrage) | Dr. Vance's Aquarium Loan (MAR-S17); Barter Bea (PRO-E02, `01`); Swap-Shop Sally (CAP-S06, `03`) |
| 30 battle wins | Mandimesa | Colonel Sandoval's tally (MAR-E08) |
| 10 wins without moving first | Rumblemaw | Earlene Dunn's count and Sand Weights (MAR-E08) |
| 10 wins without sound moves | Silencale | The Stillwaters (MAR-E09); sound-move list (14.2) |
| 20 Fear hits on its side | Tinglepede | Percival's Shiver Screening (MAR-E07); Fear-move list (14.2) |
| 10 restores from 1 HP | Fenderbug | Roz Tread's Demolition Derby (MAR-E10) |
| 20 treats | Oozeplop, Feedleaf | Popcorn Pete's tally (MAR-E12) |
| 9 faint-and-revive loops in a day | Partymask (Loopbreaker) | "Same Day Again" (MAR-S28); "Loops today" counter |
| Lose a battle on Dec 24 | Naughtyhorn | Nils's snowball exhibition with the Holly Wreath (MAR-S25) |
| Lantern out, 3 nights | Stickstag | Reggie Lens's tent (MAR-E14) |
| Steps (5,000 / 20,000) | Pursuell, Endlesshell | Any walking; Ranger Holloway's tip (14.9) |
| 12 Spirit-types inscribed | Spectacler | Dr. Peep (MAR-E16); Haunt Bell (MAR-S06) |
| Your birthday | Loopossum | Set with Miss Matinee (MAR-E06) |
| Feb 14 | Shaftmask (with Candy Heart) | Calendar (MAR-E06); Hap Hollister (MAR-S32) |
| Plain "Level up" after a split | Snarlret, Tankrage, Slowmorph, Crowncygne, Twistghast, Loopbreaker, Rumorchuck, Mischglide | Its very next level-up after the split stage (shown on its summary page as "Ready to grow") |

#### Move tutors
| Move | Free tutor | Backup tutor |
|---|---|---|
| Organ Dirge | Organist Marguerite Pell, Opera cellars (MAR-S16) | Understudy Ophelia, Lobby (MAR-E11) |
| Mirror Call | Honoria Glass, Funhouse Beehive (MAR-E11) | Ophelia |
| Happy Thought | Marshall Puffington, Carnival parade (MAR-E11) | Ophelia |
| Name Call | Ms. Delphine Waite, Hilltop attic (MAR-E11) | Ophelia |
| Showstopper | Petunia Vine, Deadmart florist (MAR-E11) | Ophelia |
| Vanishing Act | Clarence Vane, Lab Stage (MAR-E11) | Ophelia |

#### One-time encounters
| Echo | How | Quest |
|---|---|---|
| Mudwarden | Write the glowing word on the riverbank giant, then battle it | MAR-S12 (respawns after MAR-X05, or nightly with `HOME`) |
| Saucermanta | Light the 4 floodlights without looking at the cloud | MAR-S21 (respawns after MAR-X05) |
| Portrapuss | Play the piano in the Portrait Gallery | After MAR-S27 (respawns weekly) |

#### Item table: evolution items, held items, treats and key items
| Item | Kind | Effect | Where to get it |
|---|---|---|---|
| **Silent Reel** | Evolution | Staircreep → Nocturat (use at midnight); Somnamble → Zigzaggard | Barnaby Somnus (MAR-S10), Ada Flicker (MAR-S11); then Ada's shop, 3,000 coins |
| **Ancient Scroll** | Evolution | Tombpaw → Sarcophex (use in a dark place) | Dr. Dustbury, Tomb Stage (MAR-S13) |
| **Calm Tonic** | Evolution | Tonicub → Dapperret | Dr. Fennimore (MAR-S14, free if chosen); then his lab, 2,500 coins |
| **Wild Tonic** | Evolution | Tonicub → Snarlret | Dr. Fennimore (MAR-S14, free if chosen); then his lab, 2,500 coins |
| **Classic Reel** | Evolution | Telepod → Swapwing | Buck Starling (MAR-S19, free if chosen); then the snack bar, 4,000 coins |
| **Remake Reel** | Evolution | Telepod → Slowmorph | Buck Starling (MAR-S19, free if chosen); then the snack bar, 4,000 coins |
| **Giant Pearl** | Held (evolution) | Towermouse levels up holding it → Colossmouse | Professor Crater (MAR-S20); 1 more every Monday |
| **Ghost Glasses** | Evolution | Peeperier → Spectacler. Also lets you see the Hilltop's 12 ghosts | Dr. Peep (MAR-E16); then 3,000 coins |
| **Snowbound Room Key** | Held (evolution) | Hedgemaze levels up holding it → Typewrath. Opens Room 12-B (free rest) | Hedge maze, Snowdrift Grand Hotel (MAR-S23) |
| **Candy Heart** | Held (evolution) / treat | Shaftmask levels up holding it on Feb 14 → Valentunnel. Can be fed as a treat | Hap Hollister (MAR-S32, 3, plus 3 free every Feb 14); Concessions in February, 300 coins |
| **Midnight Snack** | Held (evolution) | Glidget levels up after midnight holding it → Mischglide | Mrs. Thimble (MAR-S30); Concessions after midnight, 800 coins |
| **Roll of Red Tape** | Held (evolution) | Dialupwing Lv 44+ holding it → Tapesealed | Juno Kessler (MAR-S31); then 2,000 coins |
| **Moon Charm** | Evolution | Blizzarine → Yukimantle (use at midnight) | Grandmother Setsu (MAR-S24); 1 more each full moon |
| **Pop-Up Book** | Evolution | Popagloom → Foldwhisper (use at night) | Mrs. Fold (MAR-S33); 2 spares, 1 per week |
| **Slasher / Creature / Ghost / Witch / Vampire / Space / Comedy / Footage Reel** | Form change (not used up) | Stubbit → Stubslash / Stubscale / Stubwhisp / Stubhex / Stubfang / Stubstar / Stubgiggle / Stubstatic | The eight aisles of Vault Video (MAR-E15); spares from Desmond, 3,000 coins |
| **Lullaby Tea** | Battle item | Puts one of your own Echoes to sleep for 2 turns (for Napsloth, Podling, Dozeclaw) | Mrs. Pillowby (MAR-S34, 5); then Concessions, 400 coins |
| **Sand Weights** | Held | The holder always moves after the foe (for Rumblemaw's count) | Earlene Dunn (MAR-E08) |
| **River Stone** | Held | Restores 1/16 HP each turn on the Silent Backlot | Mudwarden with the word HOME (MAR-S12) |
| **Holly Wreath** | Key | Unlocks Nils's Christmas Eve snowball battle (lose it to grow Naughtyhorn) | Nils Bellweather (MAR-S25) |
| **House Card** | Key | Stamps the 12 Marquee houses (Stairsulk count) | Bernadette Pruitt (MAR-E13) |
| **Tram Pass** | Key | Rides the Backlot Tram to the six film sets | Lulu Spoke (MAR-S09) |
| **Trailer Frames** (x6) | Key | Open the Cutting Room Floor | MAR-X02, MAR-X03 |
| **Premiere Pass** | Key | Weekly Premiere rematches (Lv 75) | Miss Matinee (MAR-X05) |
| **Popcorn Ball** | Treat | +Bond; counts as 1 treat | Dolly Swift (MAR-S22, 10); Concessions 200 coins (Dolly: 100 after MAR-S22) |
| **Shepherd's Biscuit** | Treat | +1 Bond heart (once a day per Echo); counts as 1 treat | Gideon Hale (MAR-S15, 5); Dr. Vance (MAR-S17, 3); Burl (MAR-S29, 5); Mossgrove cabin shop (TRUTH) |
| **Slice of Birthday Cake** | Treat | +Bond; counts as 1 treat | Tess Daybreak (MAR-S28); Tess gives 1 a day afterward |
| **Plot Twist Popcorn** | Treat | +Bond; counts as 1 treat | Sage (MAR-X03) |
| **Wardrobe** | System | Unlocks wearable gear | Constance Hem (MAR-S09) |

---

### 14.11 Evolution checklist for the new families

| Echo | Requirement | Where/how (mission ID) |
|---|---|---|
| Gauntmole → Staircreep | Lv 26 at night | Ada Flicker (MAR-S11) |
| Staircreep → Nocturat | **Silent Reel** at midnight | MAR-S10, MAR-S11; Ada's shop |
| Squidcount → Capelagic | Lv 20 | Wild at Coffin Cove |
| Capelagic → Countacle | Lv 36 after a coffin rest | Nurse Velvet's Coffin Bed (MAR-E06); Countess Tidewater (14.9) |
| Countacle → Duskcastle | Lv 48 at midnight | Calendar (MAR-E06) |
| Duskcastle → Bloodmoorn | Level up on a blood moon | Calendar (MAR-E06) |
| Wrapkit → Tombpaw | Lv 20 | Dr. Dustbury (MAR-S13) |
| Tombpaw → Sarcophex | **Ancient Scroll** in a dark place | MAR-S13 |
| Glassprig → Unseenewt | Lv 21 | Clarence Vane (MAR-E11) |
| Unseenewt → Vanishire | Level up with evasion raised in a dark place | Vanishing Act tutor (MAR-E11) |
| Moonpup → Howlhide | Lv 18 | Gideon Hale (MAR-S15) |
| Howlhide → Lunarage | Lv 33 under a full moon | MAR-S15; calendar (MAR-E06) |
| Howlhide → Dawnhowl (split) | Lv 33 at dawn with max Bond | MAR-S15; dawn (MAR-E06) |
| Gillotl → Lagoonhand | Lv 24 | Dr. Vance (MAR-S17) |
| Lagoonhand → Murkregal | Level up in Thunderhead Bay with max Bond | MAR-S17 |
| Lagoonhand → Tankrage (split) | Trade | Aquarium Loan (MAR-S17); Barter Bea (PRO-E02) |
| Tankrage → Landgill | Its next level-up | MAR-S17 |
| Maskwhit → Arianight | Lv 21 | Marguerite (MAR-S16) |
| Arianight → Crescendusk | Lv 36 knowing **Organ Dirge** | MAR-S16; Ophelia (MAR-E11) |
| Arianight → Encorelle (split) | Level up in the Lobby with max Bond after the duet | Duet (MAR-S16); Lobby (MAR-E06) |
| Tonicub → Dapperret | **Calm Tonic** | MAR-S14 |
| Dapperret → Physicorn | Lv 44 during the day | MAR-S14 |
| Tonicub → Snarlret (split) | **Wild Tonic** | MAR-S14 |
| Snarlret → Foggrime | Its next level-up | MAR-S14 |
| Napsloth → Somnamble | Level up while it is Asleep | Lullaby Tea (MAR-S34); Barnaby (MAR-S10) |
| Somnamble → Zigzaggard | **Silent Reel** | MAR-S10, MAR-S11 |
| Mudwarden | Single stage | One-time encounter (MAR-S12) |
| Antomic → Formigant | Lv 20 | Colonel Sandoval (MAR-E08) |
| Formigant → Mandimesa | Lv 35 in a sandy place | The Mesa (MAR-E08) |
| Mandimesa → Queenucle | Lv 52 after 30 wins | Tally board (MAR-E08) |
| Gloopling → Oozeplop | Lv 14 | Dolly Swift (MAR-S22) |
| Oozeplop → Gelatonne | Level up after 20 treats | Treat tally (MAR-E12) |
| Gelatonne → Absorbath | Lv 48 | Level |
| Buzzlet → Telepod | Lv 18 | Buck Starling (MAR-S19) |
| Telepod → Swapwing | **Classic Reel** | MAR-S19 |
| Telepod → Slowmorph (split) | **Remake Reel** | MAR-S19 |
| Slowmorph → Fusionfly | Its next level-up | MAR-S19 |
| Pearlmouse → Towermouse | Lv 31 at night under a clear sky | Professor Crater (MAR-S20); forecast (MAR-E06) |
| Towermouse → Colossmouse | Level up holding a **Giant Pearl** | MAR-S20 |
| Podling → Duplipod | Level up with another party member Asleep | Mrs. Pillowby, Lullaby Tea (MAR-S34) |
| Webbadune → Mesaweb | Lv 16 | Colonel Sandoval (MAR-E08) |
| Mesaweb → Canyonarach | Lv 38 in a sandy place at night | MAR-E08 |
| Tinglepede → Shivermaw | Level up after 20 Fear moves hit its side | Shiver Screening (MAR-E07) |
| Peeperier → Spectacler | **Ghost Glasses** | MAR-E16 |
| Spectacler → Dozenghast | Level up with 12 Spirit-types inscribed | MAR-E16; Haunt Bell (MAR-S06) |
| Waxolotl → Tallowisp | Lv 24 | Sir Lionel Tallow (14.9) |
| Tallowisp → Museumolt | Level up in the Lobby at midnight | Sir Lionel (14.9); Miss Matinee (MAR-E06) |
| Pantherin → Stalkitten | Level up with high Bond (4+ hearts) at night | Odile Noir (14.9); Nurse Velvet's Bond check (MAR-E06) |
| Stalkitten → Noirpanther | Lv 43 in a dark place | Odile Noir (14.9) |
| Perchcrow → Flockrow | Lv 17 | Miss Perch (14.9) |
| Flockrow → Gatherave | Lv 31 with 2 Gale types in the party | Miss Perch (14.9) |
| Gatherave → Murderwing | Lv 45 | Level |
| Murderwing → Skyflockor | Level up in a Thunderhead Bay thunderstorm | Miss Perch (14.9); forecast (MAR-E06) |
| Lambsight → Flockmind | Lv 24 with 2 Mind types in the party | Mr. Quinn (14.9) |
| Flockmind → Hivewool | Lv 43 | Level |
| Cygnelle → Promswan | Lv 21 | Daisy Swale (MAR-S26) |
| Promswan → Tiaragale | Lv 40 in the Lobby on a blood moon night | MAR-S26; calendar (MAR-E06) |
| Promswan → Crowncygne (split) | Lv 40 with max Bond | MAR-S26 |
| Crowncygne → Promregent | Its next level-up | MAR-S26 |
| Twinhog → Hedgemaze | Lv 16 in snow | Bellhops (MAR-S23) |
| Hedgemaze → Typewrath | Level up holding the **Snowbound Room Key** | MAR-S23 |
| Typewrath → Overlodge | Lv 45 at the Arctic Outpost set | Hester Inkley (MAR-S23, 14.9) |
| Fogcrab → Mistclaw | Lv 26 in fog or rain | Abner Wick (MAR-S18) |
| Mistclaw → Wreckhaze | Level up at Thunderhead Bay at midnight | MAR-S18; Elspeth Marsh (14.9) |
| Chromadil → Spherollo | Lv 25 | Ottoline Ash (14.9) |
| Spherollo → Undertaller | Lv 48 in a graveyard or dark place | Hilltop Graveyard; Ottoline Ash (14.9) |
| Fenderbug → Tailfinor | Lv 27 after 10 restores from 1 HP | Demolition Derby (MAR-E10) |
| Minemole → Shaftmask | Lv 20 in a cave | Old Mesa Mine (MAR-S32) |
| Shaftmask → Valentunnel | Level up holding a **Candy Heart** on Feb 14 | MAR-S32; calendar (MAR-E06) |
| Mirrorbee → Hivegleam | Lv 18 | Honoria Glass (MAR-E11) |
| Hivegleam → Swarmglass | Use **Mirror Call** 5 times in one battle | MAR-E11 |
| Glidget → Snugglider | Lv 33 with max Bond in the daytime, not in bright sunlight | Mrs. Thimble (MAR-S30) |
| Glidget → Mischglide (split) | Level up after midnight holding a **Midnight Snack** | MAR-S30 |
| Mischglide → Prankmaw | Its next level-up | MAR-S30 |
| Burrowl → Quakeworm | Lv 20 in a sandy place | Earlene Dunn (MAR-E08) |
| Quakeworm → Rumblemaw | Lv 37 | Level |
| Rumblemaw → Dunebellow | Level up after 10 wins without moving first | Sand Weights (MAR-E08) |
| Mallowpup → Puffsquish | Lv 22 | Marshall Puffington (MAR-E11) |
| Puffsquish → Stompuff | Level up in a battle where it used **Happy Thought** | MAR-E11 |
| Afterbug → Bioscarab | Lv 18 | Delphine Waite (MAR-E11) |
| Bioscarab → Waitroomor | Use **Name Call** 3 times in a row | MAR-E11 |
| Snapsprout → Feedleaf | Lv 15 | Petunia Vine (MAR-E11) |
| Feedleaf → Chompetal | Level up after 20 treats | MAR-E12 |
| Chompetal → Floracroon | Lv 48 knowing **Showstopper** | MAR-E11 |
| Tomatumble → Saucerush | Lv 22 with 2 other Tomatumble-line Echoes in the party | Rusty Furrow (14.9) |
| Croakchild → Stairsulk | Lv 27 in a house | Bernadette Pruitt (MAR-E13) |
| Stairsulk → Clingcurse | Lv 48 after visiting 10 Marquee houses | House Card (MAR-E13) |
| Screenmoth → Dialupwing | Level up at Static Video | Juno Kessler (MAR-S31) |
| Dialupwing → Tapesealed | Lv 46 holding a **Roll of Red Tape** | MAR-S31 |
| Snowvixen → Blizzarine | Lv 23 in snow | Grandmother Setsu (MAR-S24) |
| Blizzarine → Yukimantle | **Moon Charm** at midnight | MAR-S24 |
| Portrapuss | Single stage | One-time encounter (after MAR-S27) |
| Twigfawn → Stickstag | Lv 20 in a forest at night | Reggie Lens (MAR-E14) |
| Stickstag → Corneroot | Level up with the Lantern out after 3 nights | Lost Pines Tent (MAR-E14) |
| Nightlens → Tripodeer | Lv 18 at night | Gordon Haskell (14.9) |
| Tripodeer → Footagaunt | Level up at 3 AM | Gordon Haskell (14.9); calendar (MAR-E06) |
| Seelemur → Glimpsur | Lv 20 in a cold place | Mr. Lark (MAR-S27) |
| Glimpsur → Sightmentor | Lv 39 with max Bond | MAR-S27 |
| Glimpsur → Twistghast (split) | Level up after the Twist Ending event | MAR-S27 (`MAR_TWIST`) |
| Twistghast → Revealemur | Its next level-up | MAR-S27 |
| Trailsnail → Pursuell | Lv 11 | Ranger Holloway (14.9) |
| Pursuell → Stillstride | Walk 5,000 steps with it in the party | 14.9 |
| Stillstride → Endlesshell | Lv 34 | Level |
| Endlesshell → Neverslow | Walk 20,000 steps with it in the party | 14.9 |
| Hushear → Silencale | Lv 26 | The Stillwaters (MAR-E09) |
| Silencale → Quietfold | Level up after 10 wins without sound moves | MAR-E09 |
| Loopossum → Partymask | Lv 17 on your birthday | Tess (MAR-S28); birthday (MAR-E06) |
| Partymask → Repeatdusk | Lv 36 | MAR-S28 |
| Partymask → Loopbreaker (split) | Faint and be revived 9 times in one in-game day | MAR-S28 |
| Loopbreaker → Sunrisossum | Its next level-up | MAR-S28 |
| Woodchum → Cabinchuck | Lv 17 | Burl Mossgrove (MAR-S29) |
| Cabinchuck → Neighborbuck | Lv 34 with max Bond | MAR-S29 |
| Cabinchuck → Rumorchuck (split) | Level up with low Bond after hearing the Campfire Rumor | MAR-S29 (`MAR_RUMOR`) |
| Rumorchuck → Myththicket | Its next level-up | MAR-S29 |
| Stubbit → 8 forms | Watch the matching Genre Reel | Vault Video (MAR-E15) |
| Popagloom → Foldwhisper | **Pop-Up Book** at night | MAR-S33 |
| Foldwhisper → Cellarfold | Level up with max Bond | MAR-S33 |
| Saucermanta | Single stage | One-time encounter (MAR-S21) |
| Belljingle → Naughtyhorn | Lv 29 in snow | Nils (MAR-S25) |
| Naughtyhorn → Yuletower | Level up on Dec 24 after losing a battle | Holly Wreath snowball battle (MAR-S25); calendar (MAR-E06) |

**New landmarks on the Marquee map:** the Grand Staircase, the Tomb, the Opera Organ (Silent Backlot); the Big Screen, the Mesa, the Mine (Starlite Drive-In); the Lighthouse and Lantern Lagoon (Graylight Point); the Hedge Maze and the Writing Room (Snowdrift Grand Hotel); the Monitor Wall (Vault Video); the Ranger Tower and the Stickwood (Camp Lost Pines); the Hilltop Graveyard.

---

### 14.12 Notes for other files and the engine

**For `09_ITEMS_AND_EVOLUTION_GUIDE.md`:** add the 14.11 rows to the Marquee table, and the 14.10 item table to Section 3.
**For `00_STORY_BIBLE.md`:** the Wardrobe (wearable gear) is a new system; add it to Section 3 (collectibles) and to the list of what every Realm file contains, if other Realms add gear too. The name "Wardrobe" matches the Sakuraden expansion; if the Realms pick a different name, change it here.
**For `01_PROLOGUE_HUB_AND_FINALE.md`:** the Noticeboard (PRO-E04) should also show the blood moon, your birthday, Feb 14 and Dec 24, so the Marquee calendar matches.

**Engine rules this section needs:**
1. **Gear system:** 6 slots (Head, Top, Bottom, Shoes, Accessory, Back), one item each, stacking power-ups, Marquee-only flags, and field abilities (✦) on the field-move button.
2. **"Dark place" check:** Lantern off on a Marquee island at night, plus fixed dark maps (14.2).
3. **Blood moon:** the full-moon night, flagged as "blood moon" while on any Marquee island.
4. **Player birthday** stored on the save (`BIRTHDAY`), default the save's start date.
5. **Per-Echo counters:** battles won; wins without moving first; wins without sound moves; Fear hits on its side; treats eaten; restores from exactly 1 HP; faint-and-revive loops per in-game day; Lantern-out nights at the Lost Pines tent; Marquee houses visited (shared, on the House Card).
6. **Tags:** a **sound** tag on moves (Hushear) and a **Fear** tag (Tinglepede); Fender Tap (leaves the target at 1 HP).
7. **Event flags that count as "seen" for every Echo of a line:** `MAR_DUET` (only Echoes in the party at the time), `MAR_TWIST`, `MAR_RUMOR`.
8. **"Its next level-up" after a split:** the roster's plain "Level up" for Tankrage, Snarlret, Slowmorph, Crowncygne, Twistghast, Loopbreaker, Rumorchuck and Mischglide is read as "Ascends at its very next level-up."
9. **Reusable form items:** the eight Genre Reels are not used up.
10. **Coffin rest mark:** "Rested in a coffin" lasts until the Echo's next level-up.
11. **Time-skip nap** (Dreamwalker Pajama Pants) to dusk, midnight, 3 AM or dawn.
12. **Saucermanta's Look Away** command (a battle option that replaces a move).
13. **Lullaby Tea:** a battle item that puts your own Echo to sleep.

### New evolution stages (every family evolves at least twice)

| Family | New stage(s) | How it evolves | Where/how the player learns the method |
|---|---|---|---|
| Mudwarden | Kilnshell, Wardstead | Mudwarden → Kilnshell at Lv 38 on the Silent Backlot; Kilnshell → Wardstead on level-up while it knows Name Call | Director Ignatius Crank (Silent Backlot) after MAR-S12: "[TITLE CARD: THE GIANT GROWS WHERE IT WAS MADE. TEACH IT A NAME AND IT GUARDS A WHOLE TOWN.]" Name Call from Ms. Delphine Waite (MAR-E11) |
| Podling | Orchardupe | Duplipod → Orchardupe at Lv 42 in Dreamlane at night | Sky-Watcher Neville (Starlite Drive-In), new line: "And a Duplipod left in Dreamlane after dark, Lv 42? It grows into a whole pod tree. Orchardupe. Cozier. Spookier." |
| Tinglepede | Screamcoil, Gimmickrail | Shivermaw → Screamcoil at Lv 40; Screamcoil → Gimmickrail on level-up at the Starlite Drive-In at midnight | Percival Buzzwell (Starlite Drive-In), after MAR-E07: "Bring the big one back at midnight, under MY screen! Everyone screams at once!" |
| Fenderbug | Chromeroar | Tailfinor → Chromeroar with a Remake Reel (the sequel) | Mechanic Roz Tread (Starlite Drive-In), after MAR-E10: "Every good car gets a sequel. Buck sells Remake Reels at the snack bar." |
| Glidget (main path) | Yulegleam | Snugglider → Yulegleam on level-up after walking 3,000 steps with it leading the party | Mrs. Philippa Thimble (Deadmart, Curio Corner): "Follow the rules, take it for walks, let it lead. Three thousand steps, dear. It sparkles after that." |
| Tomatumble | Vinevalanche, Tumbletide, Saucelossus | Saucerush → Vinevalanche at Lv 36 in the Tomato Patch; → Tumbletide at Lv 48; → Saucelossus on level-up after 15 wins with it in the lead | Rusty Furrow (The Old Farmhouse, Tomato Patch), new tip: "Back to the patch at 36! Then 48! Then let it lead fifteen wins and it's as tall as the water tower!" |
| Portrapuss | Framewhisk, Parlorpurr, Manoryowl | Portrapuss → Framewhisk at Lv 30 in the Portrait Gallery; → Parlorpurr on level-up with max Bond at midnight; → Manoryowl at Lv 55 during a blood moon | Mr. Ambrose Lark (Hilltop parlor), after `MAR_TWIST`: "The cat in the painting? Play for it in the Gallery, love it, sit up with it at midnight. On a blood moon it takes the whole house." |
| Saucermanta | Nimbusray, Horizonray | Saucermanta → Nimbusray at Lv 50 under a clear sky; Nimbusray → Horizonray on level-up after finishing Red Carpet Night (MAR-X05) | Dusty Orbit (Starlite Drive-In), after MAR-S21: "Clear skies, Lv 50, it opens up. And after the big premiere? It fills the whole horizon. Look NEXT to it." |
| Stubbit (Slasher) | Matineemask | Stubslash → Matineemask at Lv 36 at night | Kid regular Archie (Vault Video), new one-liner per genre: "Slasher ones grow at 36, but only at night." |
| Stubbit (Creature) | Lagoonticket | Stubscale → Lagoonticket at Lv 36 in fog or rain | Archie: "Creature ones like the wet. Lv 36 in fog or rain. Graylight's always foggy!" |
| Stubbit (Ghost) | Stubshroud | Stubwhisp → Stubshroud on level-up at midnight | Archie: "Mine's a Ghost one! Level it at midnight and it gets a big sheet. 'OOOOO.'" |
| Stubbit (Witch) | Stubcoven | Stubhex → Stubcoven at Lv 36 while it knows Mirror Call | Archie: "Witch ones need Mirror Call. Honoria at the Funhouse teaches it." |
| Stubbit (Vampire) | Stubcastle | Stubfang → Stubcastle on level-up during a blood moon | Archie: "Vampire ones wait for the blood moon. Ask Miss Matinee when it is." |
| Stubbit (Space) | Stubsaucer | Stubstar → Stubsaucer on level-up at the Starlite Drive-In | Archie: "Space ones have to level up at the Drive-In. Under the big screen." |
| Stubbit (Comedy) | Stubjamboree | Stubgiggle → Stubjamboree on level-up with max Bond | Archie: "Comedy ones just need to love you a LOT. Feed it popcorn." |
| Stubbit (Footage) | Stubsignal | Stubstatic → Stubsignal at Lv 36 at Vault Video | Archie: "Footage ones grow right here at Vault Video, Lv 36. Mr. Blockley says please rewind it after." |


---

---

*Built in the game 2026-11-30 (`game/js/marquee.js` to `marquee4.js`): the Night Ferry and MAR-M01, the Red Carpet Pier (4 Challengers, Usher Velvet), the Lobby and its 10 rooms (Miss Matinee, the Green Room, Concessions, the Projection Hall, the screens, four Lobby errands), Camp Blackwater (MAR-M02, the cabins, the mess hall, the campfire and Scout Calloway), Dreamlane Suburbs, the Dream (MAR-S01) and Dollhouse Manor (Madame Marionette), the Carnival of Grins (MAR-S02), Static Video, TV Repair and the Old Well (Professor Static, MAR-S03), Deadmart Mall (Bonnie Graves), the Old Farmhouse, MAR-M03, the Ring Road Cul-de-sac and House 13 (MAR-M04, MAR-M07), the Ticket Gate and Sage (MAR-M05), the four-floor Projection Tower (MAR-M06), the roof (MAR-M08) and the Midnight Taleshard, both Crests and Sovereign Trials (MAR-T1 Lastlight, MAR-T2 Bogeyreign) and the true ending (Section 11, MAR-M09). The Lantern, jump scares and the Final Girl rule are in the battle code. Changes for the game: levels follow the Realm ladder after the Anthology (wild Echoes 92 to 94, Night Master aces 97 to 100, the Projectionist's ace 100, both Sovereigns and Quillion Lv 100); the Paragon Egg quest and most of the Expanded Marquee side quests are not built.*

## Realm layout: arrival route, busy towns and Ticket Stubs that take real work (owner rule, 2026-11-29)

*Same pattern as Sakuraden (`02_SAKURADEN.md` Section 14, built and playable there): the Rift Gate leaves the player OUTSIDE the first town, on a route with wild Echoes and Challenger Echoweavers; every town is full of buildings to enter, NPCs with Echoes to battle, errands and side quests; and every Ticket Stub needs required tasks plus a gauntlet of the Master's people before the Master. This section is the design for when the Midnight Marquee is built. Challenger teams use this Realm's wild Echoes for the current tier, about 2 levels above the wild ones. Gauntlet teams are about 3 to 4 levels below the Master's ace, and the Master's ace is about 4 levels above the gauntlet.*

*(In the Marquee, the four Night Masters give Ticket Stubs instead of Seals. In the game, wild levels are Lv 92 to 94 (the build note above), so Challengers are Lv 95 to 97 and the gauntlets sit just under each Night Master.)*

### Arrival route: the Red Carpet Pier
The Night Ferry no longer docks at the Lobby's doors. It docks at the far end of the **Red Carpet Pier**: a long boardwalk of red carpet, velvet ropes and spotlights over the clouds, with "tall grass" of popcorn drifts and coming-attraction posters that whisper.
- **Wild Echoes:** Campcub, Napcoon, Dollypop, Croakle, Tickit (night), stray Mothlets from Hollowmere.
- **Usher Velvet** rests your Echoes on a velvet bench at the ferry stop.
- **Challengers:** SCREAM QUEEN SCARLETT ("Our eyes met in the dark! That's a jump scare! And a battle!"), STUNT DOUBLE DOUG, B-MOVIE BARON, POPCORN VENDOR POPPY.

### The Lobby (rooms to enter)
The Ticket Booth (Miss Matinee), Concessions (Ink Shop), the Green Room (Healing Inn), Operator Dot's switchboard, the Projection Hall, the Costume Closet, the Makeup Room, the Prop Warehouse, Screen 1 and Screen 2 (each shows a short battle "feature"), the lost-and-found.
**NPCs with Echoes:** the Costume Mistress, a prop master, two film buffs, the late-shift usher.
**Errands:** return 3 lost props; refill the Concessions popcorn from the pier drifts; find the missing reel pages (3) for the Projection Hall; get 3 autographs for Miss Matinee.

### The four Ticket Stubs
- **Campfire Stub (Scout Calloway, Camp Blackwater).** Required: `SURVIVE_TUTORIAL`; beat the Red Carpet Pier Challengers; relight 3 cabin lanterns. Gauntlet at the fire ring: **CAMP COUNSELOR CODY**, **LIFEGUARD LANA**, **CAMP COOK GRISWOLD**. Then Calloway.
- **Puppet Stub (Madame Marionette, Dollhouse Manor).** Required: find the 3 missing dolls in Dreamlane Suburbs; the music-box quest. Gauntlet through the dollhouse rooms: **TIN SOLDIER TOBY**, **RAG DOLL ROSIE**, **JACK-IN-THE-BOX JACK**. Then Marionette.
- **Rewind Stub (Professor Static, Static Video).** Required: rewind 5 overdue tapes; the Cursed Tape errand at the Old Well. Gauntlet between the shelves: **CLERK VHS VICKY**, **LATE-FEE LARRY**, **BETAMAX BETTY**. Then Static.
- **Survivor Stub (Bonnie Graves, Deadmart Mall).** Required: clear 3 mall wings of the shopping zombie-bunnies (gentle battles); find the food court's lost recipe. Gauntlet across the food court: **MALL COP MILO**, **PRETZEL GIRL PIPER**, **JANITOR JUNE**. Then Bonnie.

## Depths, long side quests and Myths (added 2026-11-30)

The full write-up is in [11_DEPTHS_AND_MYTHS.md](11_DEPTHS_AND_MYTHS.md), Section 8 (this Realm) and Section 9 (the Myths). In short:

- **Places below (multi-floor):** The Puzzle Works, The Old Mesa Mine, The Cutting Room Floor.
- **Long side quests:** MAR-D1 "Puzzle Time!", MAR-D2 "Be Mine, Miner", MAR-D3 "The Cutting Room Floor". They grow out of the side quests above and are built in the game in `game/js/depths_mar.js`.
- **Myths:** Finlet (Paragon, "The Shark in the Sky"); Lastlight (Sovereign, "The Final Survivor"); Bogeyreign (Sovereign, "Under the Bed"). Each is five chapters told at story-stones across this Realm, opening as the Seals are earned.
- Some places moved to fit the game's maps. Section 8 of chapter 11 lists each change.

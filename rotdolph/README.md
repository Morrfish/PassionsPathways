# Rotdolph the Dread-Nosed Reindeer

A first-person Christmas horror escape, the sequel to **The 12 Frights of Xmas**. You stepped through the last door of Peppermint House and landed in the North Pole's reindeer stables. Survive a night with each of the eight twisted reindeer, then trap the ninth.

Open `index.html` in a browser. Nothing to install. Progress saves in the browser.

## Controls
| Key | Action |
|---|---|
| W A S D / arrows | Walk |
| Mouse | Look (click to lock the mouse; Esc pauses) |
| Shift | Run (loud, uses stamina) |
| C / Ctrl | Sneak (quiet and slow) |
| F / right click | Flashlight on or off |
| E | Dive into a hay pile or climb out (only as long as you can hold your breath) |
| N | Mini map: small / big / hidden |
| M | Sound on or off |

Phones and tablets get a joystick, drag-to-look, and Light, Hide and Run buttons.

## The stalls
| Stall | Level | Status |
|---|---|---|
| 1 | **Dasher the Slasher**: the fastest. Paws the ground, then charges in a straight line and can't turn. Sidestep at the last second; if he hits a wall he's stuck for a moment. | Playable |
| 2 | **Dancer the Danse Macabre**: hops to a beat. When the bone meter hits STOMP, freeze or she spots you. | Playable |
| 3 | **Prancer the Pouncer**: crawls on the ceiling and drops on you. Watch for falling dust. | Playable |
| 4 | **Vixen the Vile**: a trickster who fakes footsteps and sounds to lure you out. | Playable |
| 5 | **Comet the Scorched**: leaves burning hay behind. Fire blocks paths and lights you up. | Playable |
| 6 | **Cupid the Heart-Eater**: don't let her stare at you; your heartbeat meter fills while she looks. | Playable |
| 7 | **Donner the Devourer**: carry 4 feed buckets to the trough. He smells the bucket you carry; drop one as bait. | Playable |
| 8 | **Blitzen the Storm**: a blackout storm. Lightning flashes are your only clear look. | Playable |
| 9 | **Rotdolph the Dread-Nosed Reindeer** (the finale): find all 8 sleigh bells, hang them on his gate, lure him in, slam it, then make it through the Reindeer Run (below). | Playable |

Beat a stall to unlock its **🦌 Reindeer Games** version: more reindeer, a darker barn, fewer batteries, and the mini map is off.

The stables learn how you play (flashlight, hiding, running, sneaking, dodging) and the reindeer adapt to your favourite trick.

## The Reindeer Run (Stall 9)
Once Rotdolph is locked in his stall, every lantern in the barn blows out and the barn doors open. They don't lead outside. They lead into the Reindeer Run: a pen for each reindeer, in order, and then a long runway to the daylight. The doors slam behind you.

1. Dasher's Lane (Dasher)
2. Dancer's Ballroom (Dancer: freeze on the stomp)
3. Prancer's Rafters (Prancer)
4. Vixen's Den (Vixen: hold your light on her)
5. Comet's Hearth (Comet and his fire)
6. Cupid's Parlor (Cupid: don't look at her)
7. Donner's Larder (Donner)
8. Blitzen's Storm Shed (Blitzen: the storm comes back)
9. The Long Runway: lightning splits the ninth gate and **Rotdolph breaks out**. He always knows where you are, smells you in the hay and charges down the long lane. Sidestep and run for the daylight.

Each reindeer is asleep in a corner of its pen and takes a moment to wake up when you walk in. It chases you into the next pen; the ones further back freeze where they stand (like the escape run in 12 Frights). Each gate you get through gives you a second wind (+40 stamina). There is no mini map on the run. In the Reindeer Games version the reindeer are faster and wake up sooner. If you're caught, **Try the Reindeer Run Again** starts you at the barn doors, and the Stall 9 intro gets a **Skip to the Reindeer Run** button.

## The ending: Sanity Claws' Workshop
Like the end of 12 Frights, the daylight at the end of the runway doesn't lead outside. A cutscene: you step into **Sanity Claws' Workshop**. Look left: workbenches and half-built toys, the tools still warm. Look right: rows of tiny elf beds, all empty. Turn back to the fire... two red eyes open, "HO. HO. HO.", and Sanity Claws lunges. Then a teaser for the next game (**Sanity Claws' Workshop**, with Sanity Claws as the final boss), and the win screen. Space, Esc, Enter or a click skips it. Code: `startCine` / `updateCine` / `santaModel` / `buildWorkshop` in `js/game.js`; the workshop is built far from the barn at (400, 400).

## Cheat codes (Settings)
`GUMDROP` invincible · `NORTHSTAR` unlimited flashlight · `HOTCOCOA` unlimited stamina · `SKELETONKEY` unlock every stall

## Made with
Three.js r149 (`js/three.min.js`, MIT). Fonts: Creepster and Special Elite (`fonts/`, free licences). All 3D art and sound are made in code. The reindeer roll call on the level screens is from "A Visit from St. Nicholas" (1823, public domain), and the music box plays "Jingle Bells" (1857, public domain).

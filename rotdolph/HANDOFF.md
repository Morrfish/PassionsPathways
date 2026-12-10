# Rotdolph the Dread-Nosed Reindeer: handoff for a new chat

Read this first. Rotdolph is the next game after **The 12 Frights of Xmas** (`12-frights-of-xmas/`), and its files go in this folder (`rotdolph/`), in the `Morrfish/PassionsPathways` repo. It is teased at the end of 12 Frights.

## Build status (2026-12-09)
- **Built:** the stables map (`MAP` in `js/game.js`: main aisle, back aisle, 9 stalls with nameplates, hayloft, tack room, sleigh), the whole game shell (title with the owner's logo `img/logo.webp`, stall select, intro with the 1823 reindeer roll call, settings, cheat codes, pause, caught and dawn screens, mini map, touch controls, saves, "the stables learn" habits) and **Stall 1: Dasher the Slasher** (`updateCharger`).
- **Dasher's numbers:** wander 1.8, stalk 2.4 (slower than walk 3.0), charge 9 m/s straight line after a 1.0 s windup; the aim locks 0.35 s before the charge; needs 6.5 to 20 m of clear lane; wall crash = 2.4 s stunned. Bot test (wanders, sidesteps only, 0.2 s reaction): about 5 to 7 of 12 nights survived in normal.
- **Hiding:** hay piles (`H`). If a reindeer SEES you dive in, Dasher charges the pile. If you hide a lot, he learns to charge piles anyway (with a snort and pawing first, so you can get out).
- **Reindeer Games version** = the harder mode (like True Love): 2 Dashers, darker, 3 batteries, map off by default.
- Rotdolph's red glow peeks out of the ninth stall now and then (`updatePeek`).
- **Stalls 2 to 9 (built 2026-12-09):** each reindeer has a `kind` in `DEFS`, a model in `MODELS` and a brain in `BRAIN`:
  - 2 Dancer (`dancer`, `updateBeat`): hops to a beat; on STOMP you must freeze.
  - 3 Prancer (`pouncer`, `updatePouncer`): crawls on the ceiling and drops on you; dust falls first.
  - 4 Vixen (`trickster`, `fakeSound`): fake footsteps and noises.
  - 5 Comet (`burner`, `addFire`/`updateFires`): burning hay blocks paths.
  - 6 Cupid (`gazer`, `updateGazer`): heartbeat meter fills while she stares.
  - 7 Donner (`devourer`, `feedStart`/`feedUse`): win by carrying 4 buckets to the trough (5 in Reindeer Games); a dropped bucket is bait.
  - 8 Blitzen (`storm`, `updateStorm`): blackout, lightning flashes.
  - 9 Rotdolph (`rotdolph`, `trapStart`/`trapUse`): 8 bells, hang them on his gate, lure him into his stall, slam it, then the barn doors open onto the Reindeer Run.
- **The Reindeer Run (built 2026-12-10, the owner asked for a final run past all of them "like the first game"):** the map is 64 wide: cols 0-31 are the barn (`BARN_COLS`), cols 32-63 the run (8 pens + the runway, exit `E`). `RUNZ` lists the pens; `enterRun` (doors slam, reindeer spawn asleep in corners away from both gates), `enterZone` (wake with `wakeT`; pen 8 starts the storm; pen 9 calls `rotdolphBreaksOut`), `updateRun` (only the current pen and the one you just left are awake, like 12 Frights), `updateRotRunner`, `startRun` (retry / skip button, `save.run9`). The barn's 10 lanterns move into the run (`lanternsToRun`/`lanternsHome`), so the light count never changes. `floorCells` only holds the part you're in (`useCells`). Rotdolph's nose has its own light (`noseLight`) so Comet can use `kindLight`.
- **Run balance (bot that follows the path, freezes for Dancer, holds its light on Vixen, sidesteps charges):** normal 6 / 12 reach the daylight, Reindeer Games 1 / 12. Dancer with Dasher behind you is the hardest squeeze.
- **Ending (built 2026-12-10, owner's request: end in the Workshop like 12 Frights ended in the stables; Sanity Claws is the final boss of the next game):** reaching `E` calls `finale` -> `startCine` (workshop at `WS` (400, 400), `santaModel`, `CINE_YAW` look left/right, Sanity Claws hidden until 8.6 s, eyes open, "HO. HO. HO.", lunge) -> `#teaser` ("Sanity Claws' Workshop, coming next Christmas") -> `#win`. Skip: Space/Esc/Enter/click.
- **Sanity Claws' look (`santaModel`, owner: "a little crazier looking so it matches his name"):** huge mismatched staring eyes with tiny glowing pupils, one brow up and one down, a wild tangle of hair and beard, a too-wide grin of pointed teeth, a bent and patched hat, a patched and stitched coat, a crooked buckle, long curved claws, and a crooked head tilt that twitches in the cutscene. Scary, no gore.
- **Fixed 2026-12-10:** Cupid's heartbeat meter now calms down when you look away (it never went down before).
- **Tested:** all 9 stalls run 40 s with no errors; Donner's feeding and Rotdolph's trap-and-escape both finish. Only Dasher has had a full bot balance test.
- **Not yet:** the Windows/Steam build, the next game: **Sanity Claws' Workshop**, with Sanity Claws as the final boss (teased after the Rotdolph ending).

## Where it comes from (the 12 Frights ending)
After surviving all twelve nights and the escape run, the player steps through the last door into the **North Pole's reindeer stables**, not outside. Looking left: Dasher, Dancer, Prancer, Vixen: empty stalls, snapped chains. Looking right: Comet, Cupid, Donner, Blitzen... and a **ninth stall**, gate torn off, claw marks, blood, the nameplate ROTDOLPH scratched out. Sleigh bells. A red nose lights up in the dark and Rotdolph charges. Then a teaser card:
> Look for our next adventure... **Rotdolph the Dread-Nosed Reindeer**. *The other reindeer never let him play. Now none of them are left.* Coming next Christmas.

Rotdolph's look (as built in `reindeerModel()` in `12-frights-of-xmas/js/game.js`): a mangy dark-brown reindeer with spiky fur and visible ribs and spine, long thin legs, a long skull with rows of teeth, glowing white eyes with red pupils, a glowing red nose (the light source players will learn to fear), and jagged antlers wrapped in broken Christmas lights.

**Naming rule (owner, 2026-12-09):** never call him Rudolph. Rudolph is a trademarked character. Use spoof names in the style of the 12 Frights titles ("Rotdolph the Dread-Nosed Reindeer"), and make them scary. Dasher, Dancer, Prancer, Vixen, Comet, Cupid, Donner and Blitzen come from the 1823 poem (public domain) and are fine to use. Don't quote the Rudolph song's lyrics.

**Santa's name (owner, 2026-12-10):** never "Santa" in the games either. The scary Santa is **Sanity Claws** (a spoof, like Rotdolph), and the next game is **Sanity Claws' Workshop**.

## Plan the owner agreed to (2026-12-09)
- Files in `rotdolph/`, served on GitHub Pages at `https://morrfish.github.io/PassionsPathways/rotdolph/` (public repo: the code and a free web version are public, like 12 Frights).
- Start from the 12 Frights engine: copy what's useful from `12-frights-of-xmas/` (don't import across folders; each game stands alone).
- It will go on **Steam** like 12 Frights: reuse the `desktop/` Electron wrapper, the GitHub workflow pattern (`.github/workflows/12-frights-windows.yml`) and the `steam/` kit layout.
- Keep the whole game small: art built in code (Three.js primitives + canvas textures), no big image or audio files. GitHub Pages fails above 1 GB for the WHOLE site (that is why Taleborn was moved out to its own repo).

## The 12 Frights engine (what you can reuse)
Everything is plain JS in one file, `12-frights-of-xmas/js/game.js` (about 2,900 lines), with Three.js r149 (`js/three.min.js`) and `index.html` (all screens and CSS). Sections, top to bottom:
- **Map:** the house is a text grid (`HOUSE`; `#` wall, `.` floor, `D` doorway, `W` wardrobe, `T` tree, `F` fireplace...), cells 3 m (`C`), helpers `wc`/`tc`/`cellAt`/`WALK`. The escape run adds rows below (`RUN`, `buildRunRows`, zones).
- **Nights:** `NIGHTS` (name, spawn list, tip). `DEFS` holds each monster's stats; behaviour comes from its `kind`: chaser, statueView (moves when unseen), statueBeam (freezes in the flashlight), hearer (blind, hears noise), stalker, lightfear, phaser (through walls), peeper (eyes in walls).
- **Monster models:** `MODELS` (each returns `{ g, p }`: a Three group facing +Z with named parts for animation), built from helpers `M`, `L` (Lambert material), `BM` (basic), `BOX`/`CYL`/`SPH`/`CONE`, plus canvas textures (`cv`, `glowTex`, `stripeTex`).
- **Movement:** BFS flow field toward the player (`computeFlow`, `stepFlow`), paths (`pathTo`), `hopMove`, lunges (capped at 5.2 m/s so no burst beats the 5.4 sprint).
- **"The house learns how you play":** `HABITS` light/stare/hide/sprint/sneak/freeze; `adaptAdd`, `lvl(k)`; monsters counter your favourite trick. Keep it fair: adaptation must never make the right play useless (see the Night 8 to 10 tuning in git history).
- **Player:** walk 3.0, sprint 5.4 (stamina), sneak 1.5, flashlight with battery, wardrobes to hide in.
- **Story system:** `say()` subtitles queue, `G.story` per-night phases (Nicky, nights 4 to 7).
- **Mini map** (`drawMap`): fills in rooms you've visited, pings monsters you hear; N cycles size; off by default in the True Love version.
- **Cutscene** (`startCine`/`updateCine`): a scripted camera timeline with `once()` events, letterbox bars, skip with Space/Esc/click. The stables are built far from the house at (400, 400).
- **Saves:** `localStorage` (`save` object, `writeSave`). **Cheat codes** in Settings.
- **Test hooks:** `window.FX` (`startNight`, `sim(steps)` to run the game headless, `win`, `cineAt(t)`, `nav`, `monsters`...).

## How the owner works (follow this)
- The owner is a teacher; students play these games. Use plain language, short answers, no jargon.
- After building something: commit, push the session branch, and ask. The owner says **"merge it"**. Then open a pull request and squash-merge it with `gh api` (`PUT repos/Morrfish/PassionsPathways/pulls/N/merge -f merge_method=squash`; retry on "Base branch was modified"; if "merge conflicts", merge `origin/main` into the branch first).
- The owner always asks **"is it live yet?"**: watch the "pages build and deployment" run for the merge commit (about 8 minutes) and say when it is live. Bump the cache buster (`game.js?v=N` in `index.html`) on every game change so browsers load the new version.
- When the owner asks "is night X too hard?", answer with numbers (speeds vs the player's walk 3.0 and sprint 5.4), what makes it feel unfair, and 1 to 3 concrete fixes, then ask.

## Testing (lessons learned)
- Test headlessly with Playwright on `file:///home/user/PassionsPathways/rotdolph/index.html` and the `FX` hooks.
- **Save test screenshots in the session scratchpad, never inside the repo.** (Run node from the scratchpad folder; relative paths land in the current folder. Screenshots were committed by mistake twice.)
- Headless Chromium runs slower than real time: for timed things (cutscenes), add a hook that jumps to an exact time and holds it, instead of waiting.
- The old survival bot (wanders, never sprints or hides) is only good for rough comparisons between nights.

## Network limits in these cloud sessions
- partner.steamgames.com (Steam docs) and GitHub's artifact storage (blob.core.windows.net) are blocked: the owner downloads Windows builds themselves from the Actions run page.
- Cloudflare's API works, but Pages direct uploads fail (the proxy replaces Cloudflare's upload token).

## Loose ends elsewhere
- Taleborn moved to the private repo `Morrfish/taleborn`. The link on the main site points to taleborn.pages.dev, which doesn't exist until the owner connects that repo in the Cloudflare dashboard (Workers & Pages > Create > Pages > Connect to Git, output folder `taleborn`), or asks for the link to point at a "coming to Steam" page.
- 12 Frights' Windows build has not been played on a real Windows PC yet.

## Owner's answers (2026-12-09)
- **Same player** as 12 Frights, now trapped in the North Pole's reindeer stables (right where 12 Frights ends).
- **Setting: the stables.** One level per reindeer, each named "<Reindeer> the <scary spoof>", each with its own rules (like the 12 Frights nights). **Rotdolph is the last level.**
- **Escaping the stables leads to game 3: the Workshop**, with elves, toys, Sanity Claws and Mrs. Claws. (A separate, later game.)
- Proposed names and rules (the owner may rename; confirm before building):
  1. **Dasher the Slasher**: the fastest; charges in straight lines and can't turn, so you sidestep at the last second.
  2. **Dancer the Danse Macabre**: a rattling skeleton reindeer moving to the beat of its hooves; you can only move on the off-beat.
  3. **Prancer the Pouncer**: lurks in the hayloft rafters and drops from above; watch the ceiling, listen for creaking.
  4. **Vixen the Vile**: a trickster that copies sounds (sleigh bells, doors, your own footsteps); you can't trust what you hear.
  5. **Comet the Scorched**: burns as it runs and leaves a fire trail that lights the stables but blocks paths.
  6. **Cupid the Heart-Eater**: its gaze pulls you toward it; break eye contact before your heartbeat gives out.
  7. **Donner the Devourer**: always hungry; follows the smell of the feed buckets you must carry to open the gates.
  8. **Blitzen the Storm**: lightning shows everything for a split second, then pitch black; it moves between flashes.
  9. **Rotdolph the Dread-Nosed Reindeer**: the finale. His red nose lights the dark, so you see him coming, but anything it lights, he sees too.

- **Tone:** jump scares, no gore (same as 12 Frights).
- **Controls and platforms: all the same as 12 Frights.** Keyboard and mouse plus touch controls, web on GitHub Pages and Windows for Steam. Keep the extras too: a harder mode like True Love, cheat codes in Settings, the mini map and monsters that learn how you play.

## Rotdolph's rules (the final level; the owner asked Claude to design them, 2026-12-09)
1. **His nose is the danger zone.** His red glow shows him coming through the dark, but anything inside that red light he sees, even if you're hiding (hay piles, stalls). Hide only where his glow isn't.
2. **Your flashlight makes him angry.** Shining it on him makes him charge (the opposite of 12 Frights, where light was your weapon). Turn it off and track him by his glow.
3. **He uses the tricks of the reindeer he took,** one at a time with a warning: Dasher's straight-line charge, Vixen's fake sounds, Prancer's drop from the hayloft, Blitzen's lightning blackouts. A final exam of the whole game.
4. **Trap him to win.** Collect the eight reindeer's sleigh bells, one from each empty stall. Every bell you carry jingles and gives away where you are. Hang all eight on the ninth stall's broken gate, lure him inside and slam it shut. Then escape the stables into the Workshop (teaser for game 3).
- Fairness: his speed never beats the player's sprint, except short, telegraphed charges.

## The original design questions (answered above where noted)
1. **Who are you?** The same player from 12 Frights (now trapped at the North Pole) or someone new?
2. **Structure:** twelve nights again, or something different (one long night, chapters across the North Pole: stables, toy workshop, reindeer games field, Sanity Claws' house...)?
3. **Rotdolph's rules:** what makes him different from the 12 Frights monsters? Ideas: his nose lights the dark, so you see him coming, but the light also means he sees you; he hunts by the jingle of bells; the eight reindeer as earlier, weaker enemies (or ghosts) he has already taken.
4. **Tone and audience:** same level of scary as 12 Frights (no gore, jump scares)?
5. **Platforms:** web + Steam (Windows) again? Touch controls for phones?

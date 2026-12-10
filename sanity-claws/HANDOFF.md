# Sanity Claws' Workshop: handoff for a new chat

Read this first. This is game 3 of the owner's Christmas horror series:
1. **The 12 Frights of Xmas** (`12-frights-of-xmas/`), which ends in the reindeer stables.
2. **Rotdolph the Dread-Nosed Reindeer** (`rotdolph/`), which ends in the Workshop.
3. **Sanity Claws' Workshop**: this game. Its files go in this folder (`sanity-claws/`) in the `Morrfish/PassionsPathways` repo.

Nothing is built yet. **Start by asking the owner the design questions at the bottom**, then build.

## Where it comes from (the Rotdolph ending)
After the player traps Rotdolph in the ninth stall, the barn doors open into the Reindeer Run: a pen for each reindeer, then a long runway where Rotdolph breaks out and chases you toward a square of daylight. But the daylight doesn't lead outside. A cutscene (`startCine`/`updateCine`/`buildWorkshop`/`santaModel` in `rotdolph/js/game.js`) shows the player stepping into **the Workshop**:
- It's warm. The walls have green and red striped wallpaper, with strings of Christmas lights that flicker.
- **Left:** workbenches covered in half-built toys: little soldiers with no faces, teddy bears with no eyes, presents, and hammers that are "still warm".
- **Right:** rows of tiny elf beds, all empty, with a little elf hat left behind. "Where did all the elves go?"
- **Far end:** a big fireplace, stockings, and a huge red chair. The chair is empty. Then, as you turn back, **Sanity Claws** is standing there. His red eyes open, "HO. HO. HO.", he spreads his claws and lunges. Cut to black.

Then the teaser card:
> Look for our next adventure... **Sanity Claws' Workshop**. *The elves are missing. The toys are half-built. And the big man in the red coat has been saving you for last.* Coming next Christmas.

**Sanity Claws' look** (built in `santaModel()` in `rotdolph/js/game.js`; the owner asked for "a little crazier looking so it matches his name"):
- About 1.25 times bigger than a person.
- Huge mismatched staring eyes with tiny glowing red pupils; one eyebrow way up, one way down.
- A wild tangle of white hair and beard sticking out everywhere.
- A grin far too wide, full of little pointed teeth.
- A hat bent in half and patched; a red coat with faded patches sewn on with big black stitches; a crooked belt buckle.
- Long, curved, yellowed **claws** instead of fingers.
- A crooked head tilt that twitches in sudden little jerks.
- Scary, no gore. Reuse this model (or improve it) so he looks the same.

## Naming rules (owner, follow always)
- **Never "Santa"** in the games: he is **Sanity Claws**. His wife is **Mrs. Claws**.
- **Never "Rudolph"**: he is Rotdolph. Dasher, Dancer, Prancer, Vixen, Comet, Cupid, Donner and Blitzen come from the 1823 poem (public domain) and are fine.
- Names are scary spoofs in the style of the series ("Rotdolph the Dread-Nosed Reindeer", "Dasher the Slasher").
- Don't quote copyrighted Christmas songs (for example "Rudolph the Red-Nosed Reindeer" or "Santa Claus Is Comin' to Town"). Public domain songs and poems are fine: Jingle Bells, Deck the Halls, The Twelve Days of Christmas, "A Visit from St. Nicholas" (1823).
- Avoid other trademarked Christmas characters (the Grinch, Frosty, Elf on the Shelf and so on). Make up your own.

## The series pattern (owner, 2026-12-10)
- **Levels** like 12 Frights' nights and Rotdolph's stalls: one monster per level, each with its own rules and a "how to survive" tip. The boss is the last level (Rotdolph was stall 9; **Sanity Claws is this game's final boss**).
- **A final run past all of them**, like the escape run in 12 Frights and the Reindeer Run in Rotdolph: a room/pen for each monster, in order. Each one wakes when you walk in and chases you into the next. Only the room you're in and the one you just left are awake. Then the boss breaks loose for the last stretch.
- **An ending cutscene where the exit isn't outside** and leads to the next game, then a teaser card, then the win screen.
- **Tone:** jump scares, no gore. Students play these games.
- **Same controls and platforms as the other two:** keyboard and mouse plus touch controls, web on GitHub Pages, later Windows on Steam. Keep the extras: a harder mode (12 Frights has "True Love", Rotdolph has "the Reindeer Games version"), cheat codes in Settings, the mini map, and monsters that learn how you play.
- Keep the whole game small: art and sound made in code (Three.js primitives, canvas textures, Web Audio). No big image or audio files. GitHub Pages fails above 1 GB for the whole site.

## Start from the Rotdolph engine (the newest and closest)
Copy what's useful from `rotdolph/` into `sanity-claws/` (don't import across folders: each game stands alone). `rotdolph/js/game.js` is about 2,500 lines of plain JS with Three.js r149 (`js/three.min.js`); `index.html` holds all the screens and CSS. Also copy `fonts/`, `manifest.json` and the icon layout in `img/`.

Sections, top to bottom:
- **Map:** a text grid (`MAP`; `#` wall, `.` floor, `D` doorway, digits = level gates, `H` hay pile you can hide in...). Cells are 3 m (`C`), walls are 4 m high (`WH`), eye height 1.6. Helpers: `wc`/`tc`/`cellAt`/`WALK`. The barn is cols 0-31 (`BARN_COLS`); the Reindeer Run is cols 32-63. `floorCells` only holds the part you're in (`useCells`).
- **Levels:** `LEVELS` (name, spawn, tip, optional `goal`, `dark`). `DEFS` holds each monster's numbers; behaviour comes from its `kind` through `BRAIN`: charger, dancer (moves on a beat), pouncer (ceiling), trickster (fake sounds), burner (fire trail), gazer (heartbeat meter), devourer (feed buckets), storm (lightning), rotdolph (the boss).
- **Models:** `MODELS` via `deerModel(options)`, plus `santaModel()` for Sanity Claws. Helpers: `M`, `L` (Lambert), `BM` (basic), `BOX`/`CYL`/`SPH`/`CONE`, `glowSprite`, canvas textures.
- **Movement:** BFS flow field (`computeFlow`, `stepFlow`), `pathTo`, `moveBody`, `los`, `clearLane`. Player: walk 3.0, sprint 5.4 (stamina), sneak 1.5, flashlight with battery, hide in hay (breath meter).
- **"The stables learn how you play":** `HABITS`, `adaptAdd`, `lvl(k)`. Keep it fair: adapting must never make the right play useless.
- **Level goals:** Donner's feeding (`feedStart`/`feedUse`), Rotdolph's bells and trap (`trapStart`/`trapUse`).
- **Final run:** `RUNZ`, `enterRun`, `enterZone`, `updateRun`, `startRun` (retry/skip button), `updateRotRunner`.
- **Cutscene:** `startCine`/`updateCine`/`endCine` with `once()` timed events, letterbox bars, skip with Space/Esc/Enter/click; the scene is built far away at (400, 400). Then `#teaser`, then `#win`.
- **Saves:** localStorage key `rotdolph-v1` (use a new key, such as `sanity-claws-v1`). **Cheat codes:** GUMDROP, NORTHSTAR, HOTCOCOA, SKELETONKEY.
- **Test hooks:** `window.FX` (`startLevel`, `sim(steps)` to run headless, `startRun`, `finale`, `cine`, `nav`, `monsters`, `keys`...).

## How the owner works (follow this)
- The owner is a teacher; students play these games. Use plain language and short answers, no jargon.
- After building something: commit, push the session branch, and ask "Merge it?". The owner says **"merge it"**. Then open a pull request and squash-merge it with `gh api` (`PUT repos/Morrfish/PassionsPathways/pulls/N/merge -f merge_method=squash`; retry on "Base branch was modified").
- Then watch the "pages build and deployment" run for the merge commit (about 8 minutes) and say when it's live. Bump the cache buster (`game.js?v=N` in `index.html`) on every game change.
- Add the game to the main site's game list (`index.html` at the repo root, next to 12 Frights and Rotdolph) when the owner says so.
- When asked "is it too hard?", answer with numbers (speeds vs walk 3.0 and sprint 5.4), what feels unfair, and 1 to 3 concrete fixes.

## Testing (lessons learned)
- Test headless with Playwright on `file:///home/user/PassionsPathways/sanity-claws/index.html` and the `FX` hooks. Launch Chromium with `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`.
- **Save screenshots in the session scratchpad, never in the repo.**
- **Balance bot:** a bot that follows the path, freezes on beats, holds the light on monsters that flee from it, and sidesteps charges gives useful numbers. In Rotdolph's normal mode it beats about half of the hard levels and the run; in the harder mode about 1 in 12. A dumb bot that just walks gives misleading results: check its traces before blaming the game.
- **Cutscenes:** headless frames run slower than real time. To get a picture of an exact moment, set the cutscene time and hold it with a `requestAnimationFrame` loop.
- **Pointer lock:** a test that starts a level and a cutscene in the same instant can leave the mouse locked, so buttons won't click. The game releases the pointer when the teaser shows.
- **Branches:** after a squash-merge, merging main back into the branch gives add/add conflicts. If `git diff` shows main matches your branch, reset the branch to `origin/main` before new work. Force-pushing may be blocked: if so, `git merge -s ours` the old remote tip, then push normally.

## Network limits in these cloud sessions
- partner.steamgames.com and GitHub's artifact storage are blocked: the owner downloads Windows builds from the Actions page themselves.
- github.io pages can't be fetched from the session: confirm "live" from the Pages deploy run instead.

## Design questions to ask the owner first
1. **Who are you?** The same player from 12 Frights and Rotdolph (now in the Workshop), or someone new?
2. **The levels:** what monsters? Ideas to offer (rename freely, scary spoof names):
   - elves gone wrong (one per level, each with its own trick, like the reindeer);
   - toys that come alive (faceless toy soldiers that march when you're not looking, an eyeless teddy, a jack-in-the-box that pops from walls, a rocking horse);
   - **Mrs. Claws** (maybe the second-to-last level);
   - **Sanity Claws** as the final boss. What are his rules? Ideas: he "knows" where you are while you're moving (a list he checks); his laugh gets louder as he gets closer; his claws scrape along the walls; he gets crazier (faster, more tricks) as the levels go on.
3. **How many levels**, and what are the goals (survive until a time, or collect/do something like Donner's buckets and Rotdolph's bells)?
4. **The final run:** a room per monster through the Workshop (toy room, wrapping room, sleigh shed...) and then Sanity Claws breaks loose?
5. **The ending:** where does the last door lead, and is there a game 4 to tease, or does this finish the series?
6. **The harder mode's name** (like "True Love" and "the Reindeer Games version").
7. **Tone, controls and platforms:** same as before (jump scares, no gore, keyboard/mouse/touch, web then Steam)?

## A first message to paste into the new chat
> Read sanity-claws/HANDOFF.md and let's start building Sanity Claws' Workshop, the third game after The 12 Frights of Xmas and Rotdolph. Ask me the design questions first.

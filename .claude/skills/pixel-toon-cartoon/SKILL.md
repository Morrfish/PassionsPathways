---
name: pixel-toon-cartoon
description: Make or change a cartoon for Pixel Toon Studio, the pixel-animation studio in the pixel-toon-studio/ folder (retro pixel cartoons, shorts, cutscene-style animations with speech bubbles, pop-up text, sound effects and chiptune music). Use whenever Courtnee (Mr. Morris) describes a cartoon, short, pixel animation, skit or scene to be made "in the studio", asks to change one, or wants new sound effects, music, text styles or features in the studio, even without the word "skill".
---

# Make a cartoon for Pixel Toon Studio

Pixel Toon Studio lives in `pixel-toon-studio/` of `morrfish/passionspathways` (static, no build step). Courtnee describes a
cartoon; you write it as a data file; they open it in the studio, record voices, add music and words, and export a video.

Read `pixel-toon-studio/CARTOON-FORMAT.md` first: it lists every field. `cartoons/coal-for-christmas.json` is the model to copy.

## Steps
1. Pick the shape from what it is for: `"wide"` for YouTube, `"tall"` for a Short, `"square"` for a post. If nothing is said, use wide.
2. Cast it from the ready-made characters in `js/cast.js` where they fit (see "The cast" in the format guide); add a new
   original character there when one is asked for. Characters from films, shows, comics or games are replaced with originals; say so.
3. Write the beats as seconds (who is where, what happens, what is said), then the sprites, then the scenes. Sprites are built
   from rectangles and pixel rows; draw people facing right at `"scale": 2`.
4. Put speech in as bubbles (`say`) and add sound effects and music, but never voice audio: the voices get recorded in the studio.
   Leave each line up long enough to say aloud.
5. Save it as `pixel-toon-studio/cartoons/<id>.json` and add `{ "file": "<id>.json" }` to `cartoons/index.json`.
6. Run `node tools/preview.mjs cartoons/<id>.json` from `pixel-toon-studio/`. Fix every problem it prints, then look at the sheet
   in `tools/out/` and re-run with exact seconds where things meet (throws, jumps, speech) until it reads well. Send the sheet along.
7. Changing a cartoon that is already live: add 1 to its `version` and keep its `id`. The project then offers "Update it", which keeps
   the recordings, added words and anything edited there. Text and sound left untouched are replaced by the new version.

## Long episodes (more than a minute or so)

Don't hand-write the JSON. Write a script in `pixel-toon-studio/episodes/epN.mjs`
the way `ep1.mjs` to `ep5.mjs` (the Maple Street series) do: scenes on a backdrop
from `episodes/sets.mjs`, made of beats from `episodes/lib.mjs` (`say`, `walk`,
`enter`, `throwAt`, `give`, `zoom`, `par` for things at the same time). Then run
`node episodes/build.mjs`, which writes the cartoon files, adds them to the shelf
list and prints how long each one runs. About 95 spoken lines makes 6 to 7 minutes.
Check with `tools/preview.mjs` and look at the pictures as usual.

## Changing the studio itself
- `js/engine.js` draws cartoons (layers, actions, text kinds). `js/sound.js` holds the sound effects (`SFX`) and stock songs (`SONGS`).
  `js/app.js` is the editor. `js/store.js` saves projects in the browser.
- New sound effect or song: add it to `SFX` / `SONGS` and to the lists in `CARTOON-FORMAT.md`.
- After changing any `js/` or `style.css` file, raise the `?v=` numbers in `index.html`.
- The picture at a given second must depend only on the time (no `Math.random`, no state between frames), or export and scrubbing break.

# How a Pixel Toon cartoon is written

A cartoon is one JSON file in `cartoons/`, listed in `cartoons/index.json`. The studio draws it from the data, so
nothing is drawn by hand: sprites are made of small colored rectangles, and each thing on screen has a list of
timed actions. `cartoons/coal-for-christmas.json` is a full working example; copy from it.

Check a cartoon before shipping it (prints problems and saves a sheet of frames to `tools/out/`):

```
node tools/preview.mjs cartoons/my-cartoon.json            # 12 frames across the cartoon
node tools/preview.mjs cartoons/my-cartoon.json 3.5 4 4.5  # frames at those seconds (from the cartoon's start)
```

## Top level

| Field | Meaning |
| --- | --- |
| `id` | Same as the file name without `.json`. Never change it once people have projects. |
| `version` | Whole number. **Add 1 every time the file changes**, so open projects are offered the update (their own sounds and words are kept). |
| `title`, `blurb` | Shown on the shelf. |
| `size` | `"wide"` 320x180 (YouTube), `"tall"` 180x320 (Shorts), `"square"` 180x180, or `[w, h]`. |
| `poster` | Second used for the shelf picture. |
| `fps` | Frames per second, 30 unless set. 12 gives a choppy old-cartoon look. |
| `palette` | Extra one-letter colors, added to the built-in ones below. |
| `sprites`, `sets`, `songs`, `scenes` | See below. |

Built-in colors (any CSS color such as `"#ff8800"` also works wherever a color goes):
`k` black, `w` white, `g` gray, `d` dark gray, `l` light, `r` red, `R` dark red, `o` orange, `y` yellow, `Y` pale yellow,
`n` brown, `N` dark brown, `t` tan, `s` `S` `m` skin tones, `e` green, `E` dark green, `i` lime, `b` blue, `B` dark blue,
`c` cyan, `a` ice, `p` purple, `P` dark purple, `h` pink, `v` night navy, `V` navy.

## Sprites

```json
"coal": { "scale": 2, "anchor": "center", "rows": [".kkk.", "kdkkk", "kkkgk", ".kkk."] }
```

- `rows`: one string per pixel row, one color letter per pixel, `.` for see-through.
- `ops`: shapes, drawn in order. `["rect", x, y, w, h, color]`, `["px", x, y, color]`, `["line", x1, y1, x2, y2, color]`,
  `["circ", cx, cy, r, color]`, `["ring", cx, cy, r, color]`, `["poly", [[x, y], ...], color]`, `["erase", x, y, w, h]`,
  `["use", "otherFrame", dx, dy]`.
- `frames`: several named pictures for one sprite. A frame is a `rows` list, an `ops` list, or
  `{ "base": "otherFrame", "ops": [...] }` (draw the other frame, then add to it: a body plus different legs and arms).
- `anims`: `{ "walk": { "frames": ["walk1", "walk2"], "fps": 8 } }`. Add `"loop": false, "then": "stand"` for a one-time move.
- `scale`: size of one sprite pixel on screen (2 is a good size for people). `anchor`: `"bottom"` (feet, the default), `"center"`, or `"topleft"`.
- Draw characters facing right; use `"flip": true` to face left.

## The cast (ready-made characters)

`js/cast.js` holds about 45 people plus creatures and props. A layer can use any of them by name with no sprite written in the
cartoon: `{ "id": "chef", "sprite": "chef", "x": 60, "y": 270, "anim": "walk-angry" }`. Run `node tools/cast-sheet.mjs` to see them all.

- People: sam, mia, leo, zoe, kai, ava (kids), mom, dad, grandma, grandpa, teacher, chef, doctor, officer, firefighter, builder, farmer,
  scientist, detective, rockstar, athlete, dancer, clown, king, queen, princess, knight, wizard, witch, elf, santa, pirate, ninja, cowboy,
  astronaut, hero, sidekick, villain, robot, alien, zombie, skeleton, vampire, monster, catkid, bunny.
- Every person has the poses `stand`, `walk1`, `walk2`, `jump`, `cheer`, `point`, `throw1` and the animations `walk`, `run`, `talk`,
  `dance`, `throw`. Add a mood to any of them: `-happy`, `-angry`, `-sad`, `-scared` (`"stand-scared"`, `"run-angry"`, `"talk-happy"`).
- Creatures (animation `move`): dog, cat, bird, ghost, slime, frog. Props: ball, star, heart, gift, pizza, cookie, cake, pie, banana,
  bone, trophy, phone, book, balloon, bomb, coin, key, rocket.
- A new person is one line of parts in `CAST` (skin, hair, style, top, bottom, shoes, hat, cape, beard, glasses, mask and so on; see
  `personOps`). A cartoon can also make its own in `sprites`: `"baker": { "person": { "top": "w", "hat": "chef" } }`.
- A sprite the cartoon defines itself wins over a cast one with the same name.
- Cast characters must be original. Do not add characters from films, shows, comics or games.

## Scenes

Scenes play one after another. Times inside a scene count from that scene's start.

```json
{ "id": "street", "dur": 14, "in": "fade", "out": "fade", "set": "street", "bg": "k",
  "layers": [ ... ], "camera": [ ... ], "text": [ ... ], "audio": [ ... ] }
```

- `in` / `out`: `"fade"`, `"white"`, `"wipe"`, `"iris"` or leave out for a cut. `inDur` / `outDur` set the length (0.5 s).
- `set`: name of a list of layers in the top-level `sets`, put behind this scene's own layers. Use it to share a background.

### Layers (everything on screen)

Layers draw in the order listed; a higher `z` draws on top.

| Kind | Fields |
| --- | --- |
| sprite (default) | `id`, `sprite`, `x`, `y`, `anim` (an animation or frame name), `flip`, `scale`, `alpha`, `rot`, `hide`, `z`, `swap` (recolor: `{ "J": "r" }`), `tile: true` + `scroll: [pxPerSec, 0]` for a moving ground or sky, `depth` (0 to 1, how much the camera moves it), `fixed: true` (ignores the camera) |
| `"kind": "rect"` | `x`, `y`, `w`, `h`, `color` (fills the screen if no size is given) |
| `"kind": "grad"` | `colors` top to bottom, `h` |
| `"kind": "stars"` | `n`, `area: [x, y, w, h]` |
| `"kind": "snow"` / `"rain"` | `n`, `speed`, `wind`, `color` |

Give a layer an `id` when it speaks, is pointed at, or should be pickable as "Who says it" in the studio.

### Actions: `"do": [ ... ]`

Each action starts at `t` and may last `dur` seconds.

| Field | What it does |
| --- | --- |
| `x`, `y` / `dx`, `dy` | Move to a place / by an amount, over `dur`. |
| `to: "id"` (+ `ox`, `oy`) | Move to where another layer will be when the move ends (a thrown thing landing on someone). |
| `at: "id"` (+ `ox`, `oy`) | Jump to another layer's place right now (start a throw from a hand). |
| `arc` | Height of a hop or throw during the move. Works with no move too (hop in place). |
| `ease` | `linear` (default), `in`, `out`, `inout`, `back`, `bounce`. |
| `scale`, `alpha`, `rot` | Change size, see-through (0 to 1), or turn (degrees) over `dur`. |
| `anim`, `flip`, `hide: true`, `show: true`, `z` | Switch at `t`. |
| `shake` | Jitter by that many pixels for `dur`. |
| `bob: [pixels, seconds]` | Keep bobbing up and down; `bob: null` stops. |
| `burst` | Puff of particles: `{ "color": ["k", "d"], "n": 8, "speed": 30, "life": 0.4, "ox": 0, "oy": -10, "gravity": 120 }`. |
| `say` (+ `kind`, `hold`, `style`) | Speech above this layer's head. `hold` is how long it stays. `kind`: `bubble`, `thought`, `shout`. |
| `sfx` (+ `vol`, `sfxDelay`) | Play a sound effect. |
| `repeat` (+ `every`) | Do the action that many times in a row. |

### Camera: `"camera": [ ... ]`

Same timing fields. `x`, `y` slide the view, `zoom` zooms on the middle of the screen, `focus: "id"` centers on a layer, `shake` shakes.

### Words: `"text": [ ... ]`

`{ "t": 5.3, "dur": 1.1, "kind": "pop", "text": "COAL?!", "x": 160, "y": 60, "color": "w", "size": 2, "anim": "pop" }`

Kinds: `bubble`, `thought`, `shout` (add `"actor": "id"` to hang it over someone), `caption` (bottom), `narrator` (yellow box, top left),
`title`, `pop` (big pop-up word), `label`. `x`, `y` is the middle of the text. `anim`: `none`, `pop`, `type`, `fade`, `slide`, `drop`, `shake`.
`\n` starts a new line.

### Sound: `"audio": [ ... ]`

`{ "t": 0, "song": "jingle", "vol": 0.5, "dur": 11, "fadeOut": 0.5 }` or `{ "t": 5.3, "sfx": "gasp" }`.

Sound effects: throw, whoosh, hit, bonk, thud, pop, blip, jump, boing, coin, powerup, sparkle, ding, jingle, hurt, zap, explode,
crash, splat, step, knock, fall, rise, laugh, giggle, gasp, honk, buzz, sad, win, rimshot, drumroll, alarm.

Built-in songs (they repeat for `dur` seconds): jingle, bounce, sneaky, chase, sad, victory. A cartoon can add its own in the top-level `songs`:

```json
"songs": { "theme": { "label": "My Theme", "bpm": 150, "voices": [
  { "wave": "square", "duty": 0.25, "vol": 0.2, "notes": "C5 E5 G5:2 - E5 C5:4" },
  { "wave": "tri", "vol": 0.3, "notes": "C3:2 G3:2 C3:4" },
  { "wave": "drums", "vol": 0.5, "notes": "k h s h k h s h" } ] } }
```

A note lasts one unit (half a beat) unless it says `:n`; `-` is a rest; drums are `k` kick, `s` snare, `h` hat. Waves: `square`, `tri`, `saw`, `sine`.

Leave voices for the person to record in the studio. Do not put voice lines in as sound.

## Tips

- Plan the beats first (who, where, what happens at which second), then write the sprites, then the actions.
- Keep the ground line and sprite `y` values the same so feet sit on the ground.
- Leave speech up long enough to read aloud: about 1 second plus a third of a second per word.
- Look at the preview sheet at the seconds where things meet (throws landing, jumps, speech) before shipping.

# Atomic Knockout

A 3D platform fighter for 1 to 4 players (keyboard, gamepads, touch, or CPU). Every fighter is an element
from the periodic table, and its powers come from real chemistry. Hits raise your %, and the higher it
gets, the farther you fly. Fly off the screen and you lose a life.

## Fighters (all 118 elements)
Everyone starts with 16: Hydrogen, Helium, Lithium, Carbon, Nitrogen, Oxygen, Fluorine, Neon, Sodium,
Chlorine, Calcium, Iron, Copper, Gold, Mercury, Uranium. These have hand-made stats, specials and armor
in `js/data.js`, and their looks are in `STYLE` in `js/game.js`.

The other 102 are in `js/elements.js`: one line each with a nickname, a look (soft metal, mirror metal,
rainbow metal, liquid, crystal, gas, glowing, radioactive, lab-made), colors, a science fact and three
specials picked from move templates. Stats come from atomic mass (heavier = harder to launch, slower).
`styleOf()` in `js/game.js` turns the look into a material and aura.

### Ultimate attacks and the ULT meter
Every fighter has 3 specials (neutral, side, up) plus one **Ultimate**. Each player card has a ULT bar.
It fills when you land hits, and a little when you take them. When the bar is full it glows, and you
can press **R** (Keys 1), **'** (Keys 2), **Y** on a controller, or Attack + Special together to fire it.
Ultimates go through shields.

Every element's ultimate is different. Each one is an **opener** (one of 18: rain, fan, spiral, homing, orbit,
rush, blink, pull, wave, laser sweep, lightning, geysers, poison cloud, freeze, bounce, tornado, barrage,
grow giant) followed by a **finisher** (one of 14: nova, light pillars, giant meteor, beam cannon, black hole,
earthquake, dive slam, giant roller, thunderbolt, crystal shatter, shockwave ring, uppercut, tidal wave,
meltdown), and it throws the element's own **shape** (coins, bananas, snowflakes, atoms, gears, light bulbs
and more). No two elements share the same opener + finisher. The list is `ULT_ROWS` in `js/elements.js`
(the game warns in the console if two ever match), and the moves are `ultOpener()` and `ultFinisher()` in
`js/game.js`.

### Unlocking
Progress is saved in the browser (`localStorage` key `ak_prog`). A locked element opens when you:
- win a match (against at least one other fighter) as the element next to it on the table
  (each locked element has one "parent" neighbor, found by stepping out from the starting 16),
- beat it 1-on-1 when "A new challenger approaches!" after every third match, or
- reach the next 15 total KOs (a random element next to one you have opens).

Teachers: type `UNLOCKALL` on the title screen to open every element, or `LOCKALL` to start over.

## Stages (120)
Every element has its own home stage, plus Chem Lab and Periodic Peaks.
- The 16 starting elements' stages are built one by one in `blender/build_stages.py` from the layouts in
  `js/stages.js` (both the game and the Blender script read that file, so the platforms line up).
- The other 102 are put together in the game from `models/stage_kit.glb`, a kit of about 185 Blender pieces
  made by `blender/build_kit.py`. Each stage's recipe is one line in `js/stages2.js`, which sets:
  - a name and science blurb, one of 8 platform layouts, and the sky, fog, ground texture and three colors;
  - an **environment** that builds the close-up surroundings: forest (big trees, hanging vines), cave (rock
    walls, stalactites), factory (brick walls, girders, pipes, catwalks, chains), lab (tiled walls, shelves of
    flasks, cabinets), room (walls, windows, frames, lamps), city (building fronts, street lamps), space,
    sea (kelp, rock arches, light rays), snow, desert, volcano, sky (floating islands) or outdoors;
  - a **style** for the ground and platforms: slab, grate, log, wood, stone, steel beam, tech panel, ice,
    crystal or cloud;
  - what is **below** the stage (water, slime, lava, clouds or a far floor), a big centerpiece, the
    element's own scenery and a weather effect (snow, embers, bubbles, sparkles, leaves, dust, stars, rain).

## Rebuilding the 3D models (Blender 4.0)
Run from the repository root:

    blender -b --factory-startup --python atomic-knockout/blender/build_models.py
    blender -b --factory-startup --python atomic-knockout/blender/build_stages.py
    blender -b --factory-startup --python atomic-knockout/blender/build_stages.py -- pool lab   (just some stages)
    blender -b --factory-startup --python atomic-knockout/blender/build_models.py -- --skins-only   (just the skin textures)
    blender -b --factory-startup --python atomic-knockout/blender/build_kit.py

- `build_models.py` makes `models/fighter.glb` (four smooth humanoid body builds made from metaballs, element
  armor pieces, head props, eyes), `models/rig.json` (joint positions) and `models/skin/*.png`.
- `build_stages.py` makes `models/stage_<id>.glb` for every stage in `js/stages.js`.
- `build_kit.py` makes `models/stage_kit.glb`, the pieces for the stages in `js/stages2.js`.
- `ak_lib.py` holds the shared helpers and the generated textures.

After changing a model or the game, bump `VERSION` in `js/game.js` and the `?v=` numbers in `index.html`.

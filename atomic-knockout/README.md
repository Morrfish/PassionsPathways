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
Ultimates go through shields. There are 12 kinds: nova, beam, storm, meteor shower, freeze, toxic cloud,
magnet, meltdown, quake, tsunami, rush and black hole. Each element has its own named version and color,
for example Neon Mega Sign, Gold Rush, Banana Tsunami (K) and Oganesson Black Hole. The names live in
`js/elements.js` (`ULT_STARTER`, `ULT_NAME`), and the attacks themselves are in `doUlt()` in `js/game.js`.

### Unlocking
Progress is saved in the browser (`localStorage` key `ak_prog`). A locked element opens when you:
- win a match (against at least one other fighter) as the element next to it on the table
  (each locked element has one "parent" neighbor, found by stepping out from the starting 16),
- beat it 1-on-1 when "A new challenger approaches!" after every third match, or
- reach the next 15 total KOs (a random element next to one you have opens).

Teachers: type `UNLOCKALL` on the title screen to open every element, or `LOCKALL` to start over.

## Stages (18)
One home stage for each of the starting 16, plus Chem Lab and Periodic Peaks. The other elements play
on a stage that fits their family (for example actinides at the Reactor, noble gases at Neon City). Layouts are in `js/stages.js`, which both
the game and the Blender script read, so the platforms always line up with the models.

## Rebuilding the 3D models (Blender 4.0)
Run from the repository root:

    blender -b --factory-startup --python atomic-knockout/blender/build_models.py
    blender -b --factory-startup --python atomic-knockout/blender/build_stages.py
    blender -b --factory-startup --python atomic-knockout/blender/build_stages.py -- pool lab   (just some stages)
    blender -b --factory-startup --python atomic-knockout/blender/build_models.py -- --skins-only   (just the skin textures)

- `build_models.py` makes `models/fighter.glb` (four smooth humanoid body builds made from metaballs, element
  armor pieces, head props, eyes), `models/rig.json` (joint positions) and `models/skin/*.png`.
- `build_stages.py` makes `models/stage_<id>.glb` for every stage in `js/stages.js`.
- `ak_lib.py` holds the shared helpers and the generated textures.

After changing a model or the game, bump `VERSION` in `js/game.js` and the `?v=` numbers in `index.html`.

# Atomic Knockout

A 3D platform fighter for 1 to 4 players (keyboard, gamepads, touch, or CPU). Every fighter is an element
from the periodic table, and its powers come from real chemistry. Hits raise your %, and the higher it
gets, the farther you fly. Fly off the screen and you lose a life.

## Fighters (16)
Hydrogen, Helium, Lithium, Carbon, Nitrogen, Oxygen, Fluorine, Neon, Sodium, Chlorine, Calcium, Iron,
Copper, Gold, Mercury, Uranium. Each one has 3 specials (Special, Up + Special, Down + Special), a science
fact, and a home stage. Stats and specials are in `js/data.js`; how each element looks (gas, metal,
liquid, glowing, rock) and the particles that flow off it are in `STYLE` in `js/game.js`.

## Stages (18)
One home stage per fighter, plus Chem Lab and Periodic Peaks. Layouts are in `js/stages.js`, which both
the game and the Blender script read, so the platforms always line up with the models.

## Rebuilding the 3D models (Blender 4.0)
Run from the repository root:

    blender -b --factory-startup --python atomic-knockout/blender/build_models.py
    blender -b --factory-startup --python atomic-knockout/blender/build_stages.py
    blender -b --factory-startup --python atomic-knockout/blender/build_stages.py -- pool lab   (just some stages)

- `build_models.py` makes `models/fighter.glb` (four smooth humanoid body builds made from metaballs, element
  armor pieces, head props, eyes), `models/rig.json` (joint positions) and `models/skin/*.png`.
- `build_stages.py` makes `models/stage_<id>.glb` for every stage in `js/stages.js`.
- `ak_lib.py` holds the shared helpers and the generated textures.

After changing a model or the game, bump `VERSION` in `js/game.js` and the `?v=` numbers in `index.html`.

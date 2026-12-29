# Felix's Cosmic Kart Cup - tools

Everything here is run by hand on a computer; the game itself is plain files and needs none of it.

| script | needs | writes |
|---|---|---|
| `cut_art.py` | Python + Pillow, the painted source sheets | `sprites/*.webp`, `tex/*.webp`, `sprites/have.js`, `tex/pack.js` |
| `build_props.py` (+ `props_more.py`, `blender_kit.py`) | Blender 4.x | `models/props.glb` - all the trackside scenery |
| `build_karts.py` (+ `blender_kit.py`) | Blender 4.x | `models/karts.glb` - the 12 kart bodies |
| `make_textures.py` | Python + Pillow + numpy | `tex/kart-detail.webp`, `tex/ground-detail.webp` |
| `pack_assets.py` | Python | `tex/hooks.js`, `tex/pack2.js`, `models/pack.js` |

## Rebuilding the 3D models

```
blender -b -P tools/build_props.py      # scenery: 118 props, about 42,000 triangles, about 1 MB
blender -b -P tools/build_karts.py      # karts: 12 bodies, about 14,500 triangles, about 0.36 MB
python3 tools/make_textures.py          # only if the code-made pictures changed
python3 tools/pack_assets.py            # ALWAYS last: makes the copies used when the game is opened from the disk
```

Then bump `VER` at the top of `js/props.js` (it is the `?v=` of the two .glb files and of `models/pack.js`).

How it fits together:

* `blender_kit.py` is a small kit for building low-poly props out of boxes, lathes, tubes and prisms, in **game
  coordinates** (x right, y up, z forward, metres). A material's *name* is its colour: `#rrggbb` is a lit colour,
  `G#rrggbb` glows, `IMG` is a picture quad (banners and billboards), and the kart bodies use the slots `PAINT`,
  `PAINT2`, `DARK` and `STRIPE` that the game fills with the racer's paint.
* The export is squeezed (16-bit positions, 8-bit normals, one colour index per corner instead of materials), which
  is why 118 props fit in about 1 MB. `js/props.js` reads the file once and merges copies of the props into a few
  big meshes per track, sorted into a 90 m grid so the parts behind the camera are skipped.
* Where each prop goes is decided in `js/props.js` (`THEME.<track>` and `trackside`). Every prop is checked against
  the road, its curbs, shoulders and banks before it is placed, so nothing can stand on the road on any track,
  custom track or mirrored track. Gameplay objects (obstacles, ramps, tunnels, walls) are not touched.
* If a .glb cannot be read, the game falls back to its older code-built scenery and kart bodies (`?nomodels` forces
  that, for comparing).
* Opened from the disk (`file://`) a page may not fetch files, so `pack_assets.py` writes the two .glb files and the
  optional pictures again as text (`models/pack.js`, `tex/pack2.js`). They are only loaded in that case.

To add a prop: write it in `build_props.py` or `props_more.py` (copy a neighbour), rebuild, then place it in
`js/props.js` with `c.near(...)`, `c.land(...)` or `c.scatter(...)`.

## Texture hooks (painted pictures that are used when they exist)

Drop any of these into `tex/`, run `python3 tools/pack_assets.py`, and bump `?v=` of `tex/hooks.js` (and
`tex/pack2.js`) in `index.html`. A file that is missing is simply not used: the game never asks for it.

| file | size | what it is | until it exists |
|---|---|---|---|
| `ground2-<theme>.webp` | 512 x 512, seamless tile | a second ground for big soft patches (worn grass, wet sand, darker rock...) | the ground is only shaded light and dark in patches |
| `trim-<theme>.webp` | 1024 x 256, seamless left to right | the wall beside the road; one picture covers 4 m of wall, 1 m high | orange and white blocks |
| `banners.webp` | 2048 x 512, 4 x 2 cells of 512 x 256 | 8 trackside banners (shown 5.75 m x 2.9 m) | cheerful stand-ins drawn by code |
| `billboards.webp` | 1536 x 1024, 3 x 2 cells of 512 x 512 | 6 big billboards (shown 6.4 m square) | stand-ins drawn by code |
| `kart-decals.webp` | 1024 x 1024, 4 x 4 cells of 256, transparent | 16 kart decals: they appear as 16 more Sticker choices in the garage | only the 8 stickers |

`<theme>` is one of: backyard, playground, pizza, dino, pirate, volcano, blizzard, cave, factory, launch, moon,
cosmic (cosmic has no ground, so `ground2-cosmic` is never used). Custom tracks use the theme they were built with.

Cells are read left to right, top row first. Keep words and pictures made-up: no real brands, logos or characters.

Two more pictures are made by `make_textures.py` and can be repainted the same way (same sizes, same layout):
`kart-detail.webp` (512 x 256, 4 x 2 cells: top row number plate, tyre tread, grille, hazard stripes; bottom row
plain white, carbon weave, brushed metal, checker - greys multiply the part's colour, so keep the plain cell white)
and `ground-detail.webp` (256 x 256 seamless; red = big patches, green = fine mottling).

## Testing shortcuts (add to the address)

`?debug&race=<track, arena or custom0>&auto&speed=4` starts a race that drives itself; add `&mirror`,
`&mode=battle`, `&kart=3&paint=ff0000&pattern=1&sticker=2` (the player's kart), `&aikart=0` (the computer karts
use every kart shape in turn), `&nomodels` (the old code-built shapes).

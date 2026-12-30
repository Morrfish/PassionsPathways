# Felix's Cosmic Kart Cup - tools

Everything here is run by hand on a computer; the game itself is plain files and needs none of it.

| script | needs | writes |
|---|---|---|
| `cut_art.py` | Python + Pillow, the painted source sheets | `sprites/*.webp`, `tex/*.webp`, `sprites/have.js`, `tex/pack.js` |
| `build_props.py` (+ `props_more.py`, `blender_kit.py`) | Blender 4.x | `models/props.glb` - all the trackside scenery |
| `build_karts.py` (+ `blender_kit.py`) | Blender 4.x | `models/karts.glb` - the 12 kart bodies and the Smash Truck (kart 12) |
| `make_textures.py` | Python + Pillow + numpy | `tex/kart-detail.webp`, `tex/ground-detail.webp` |
| `cut_painted.py` | Python + Pillow + numpy, the second batch of painted PNGs | the optional pictures of `tex/` (the table under "Texture hooks") |
| `cut_icons.py` | Python + Pillow + numpy, the three painted icon PNGs | `tex/kart-icon-0..11.webp`, `tex/icon-wheel.webp` |
| `make_smashcity.py` | Python + Pillow + numpy | the code-made pictures of Smash City, the Smash Mode track (see "Smash City" below) |
| `pack_assets.py` | Python | `tex/hooks.js`, `tex/pack2.js`, `models/pack.js` |

## Rebuilding the 3D models

```
blender -b -P tools/build_props.py      # scenery: 118 props, about 42,000 triangles, about 1 MB
blender -b -P tools/build_karts.py      # karts: 13 bodies (12 + the Smash Truck), about 17,600 triangles, about 0.43 MB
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
| `ground2-<theme>.webp` | 512 x 512, seamless tile | the painted ground: it covers about four fifths of the ground, laid at two sizes with the first ground showing between (the tablecloth, the metal floor and the concrete slabs are laid once, everywhere) | the ground is only shaded light and dark in patches |
| `trim-<theme>.webp` | 192 high, seamless left to right | the wall beside the road, 1 m high; the picture's shape says how far it reaches (4 times as wide as high = 4 m of wall) | orange and white blocks |
| `banners.webp` | 2048 x 512, 4 x 2 cells of 512 x 256 | 8 trackside banners (shown 5.75 m x 2.9 m) | cheerful stand-ins drawn by code |
| `billboards.webp` | 1536 x 1024, 3 x 2 cells of 512 x 512 | 6 big billboards (shown 6.4 m square) | stand-ins drawn by code |
| `kart-decals.webp` | square, 4 x 4 cells, transparent | 16 kart decals: they appear as 16 more Sticker choices in the garage | only the 8 stickers |
| `kart-paint-0.webp` ... `-7.webp` | 256 x 256, seamless tile | 8 painted kart patterns: Pattern choices 4 to 11 in the garage (brushed metal, carbon fibre, glitter, wood planks, camouflage, cardboard, dragon scales, starry night) | only Plain, Stripe and Two-tone |
| `road-asphalt.webp`, `road-dirt.webp` | 320 x 720, seamless | skid marks / ruts laid over the first road picture at a larger size | the road is one small picture repeated |
| `road-wood.webp`, `road-ice.webp` | 384 x 336, 512 x 512, seamless top to bottom | the boardwalk (laid twice across the road, nails at the edges) and the ice road | plank and ice stand-ins drawn by code |
| `sky-parlor.webp`, `sky-factory.webp` | 1536 x 878 | the room round the Pizza Parlor and the Robot Factory: wrapped four times round, every second copy mirrored | stand-ins drawn by code (and, in the factory, plain grey walls) |

| `kart-icon-0.webp` ... `-11.webp` | longest side 256, transparent | the picture of each kart body in the garage's kart picker, in the order of `FK.KARTS` (0-5 are painted grey: those bodies take the racer's paint) | the older `sprites/kart-N.webp` (karts as they were before the Blender rebuild) |
| `icon-wheel.webp` | 192 x 192, transparent | a steering wheel with a checkered flag: it rocks on the "Get ready..." screen and is the page's icon | no picture, no page icon |

The last two rows are menu pictures: they are listed in `tex/hooks.js` but not copied into `tex/pack2.js` (an `<img>` also
works from the disk). `python3 tools/cut_icons.py <folder with kart-icons-a.png, kart-icons-b.png, kart-icon-driver.png>`
cuts them from the painted sheets (magenta background keyed out, also in the holes, edges un-mixed so no pink is left).

`<theme>` is one of: backyard, playground, pizza, dino, pirate, volcano, blizzard, cave, factory, launch, moon,
cosmic (cosmic has no ground, so `ground2-cosmic` is never used). Custom tracks use the theme they were built with.

`python3 tools/cut_painted.py <folder with the 22 PNGs>` makes all of these from the painted sheets (it finds the
pictures on each sheet itself and repairs the edges of the tiles so they repeat); the PNGs themselves are not kept
here. The numbers that go with a picture live in the game: `G2SIZE` and `ROAD2` in `js/track.js` (metres per
picture), `PAN` in `js/scenery.js` (where the floor line is in each room picture) and `FK.PAINTPAT` in `js/data.js`
(how much of its own colour each kart pattern keeps; the rest takes the kart's paint colour). Saved karts remember
patterns and stickers by number, so new ones go on the end of the lists.

Cells are read left to right, top row first. Keep words and pictures made-up: no real brands, logos or characters.

Two more pictures are made by `make_textures.py` and can be repainted the same way (same sizes, same layout):
`kart-detail.webp` (512 x 256, 4 x 2 cells: top row number plate, tyre tread, grille, hazard stripes; bottom row
plain white, carbon weave, brushed metal, checker - greys multiply the part's colour, so keep the plain cell white)
and `ground-detail.webp` (256 x 256 seamless; red = big patches, green = fine mottling).

## Testing shortcuts (add to the address)

`?debug&race=<track, arena or custom0>&auto&speed=4` starts a race that drives itself; add `&mirror`,
`&mode=battle`, `&kart=3&paint=ff0000&pattern=1&sticker=2` (the player's kart; patterns 3-10 are the painted ones,
stickers 9-24 the decals), `&aikart=0` (the computer karts
use every kart shape in turn), `&nomodels` (the old code-built shapes).

## Smash Mode (the secret unlock)

Smash Mode is the secret unlock shared by the whole library. It is on when the browser's saved key `mfg-smash` is
`"1"` (the library sets it; in this game Options > Secret code sets it too, the code is COURTNEE SMASH).
`?smash=1` turns it on for one visit without saving anything, `?smash=0` turns it off. While it is off nothing below
is shown, and a save that wears a Smash part shows ordinary parts (the save itself is left alone).

Everything is at the END of its list, because saves remember parts by number (see `FK.SMASH` in `js/data.js`):

| Part | Number | Where it comes from |
|---|---|---|
| Smash Truck (kart) | 12 | `smash_truck()` in `build_karts.py`; a code-built stand-in in `js/models.js` for `?nomodels` |
| Smash Monster (wheels) | 8 | `FK.WHEELS` in `js/data.js`. Every wheel set is made bigger on the truck (`wr` in `INFO[12]`) |
| Smash (pattern) | 11 | `tex/kart-paint-8.webp`, made by `python3 tools/make_smash.py` |
| Smash (sticker) | 25 | `tex/sticker-smash.webp`, made by `python3 tools/make_smash.py` (a starburst, no letters) |

| Picture | Size | Used for | If missing |
|---|---|---|---|
| `tex/kart-icon-12.webp` | longest side 256, transparent | the Smash Truck in the garage's kart picker and on the unlock banner | a round badge with the name |
| `tex/wheel-icon-smash.webp` | 192 x 192, transparent | the Smash Monster wheels in the garage | the name as text |

Both pictures were rendered from the game's own 3D model. To use a painted one, save it under the same name and size
and run `python3 tools/pack_assets.py`.

Rules of the truck (all in `js/race.js`, look for `smash`): only a human player's truck counts (`k.smash`), the
computer never drives it. Item button with an empty slot = a turbo boost, as often as wanted. Horn button = the
SMASH ground pound (3 s cooldown, `FK.SMASH.cd`): karts within 12 m hop and slow down, nobody spins or is pushed off
the road. Puddles and other small hits only wobble it. Its race times and Time Trial ghosts are not saved; a Grand
Prix cup won with it is saved with `smash:1` and shows a SMASH tag in Trophies until the same place is earned in an
ordinary kart.

Testing: `?debug&smash=1&race=backyard&kart=12&wheels=8&pattern=11&sticker=25`, and add `&auto&smashauto` to let the
auto-driver use the turbo and the ground pound.

## Smash City (the Smash Mode track)

`FK.SMASH_TRACKS` in `js/data.js` holds the track (`id:'smashcity'`). It is **not** in `FK.TRACKS`: the twelve tracks,
the five cups, the token count and every saved number stay as they were. It is listed (with a SMASH tag, after track
12) in Single Race, Knockout, Time Trial, My Cup and split screen only while Smash Mode is on (`FK.smashTracks()`).
Records and Time Trial ghosts are kept under `smashcity-<speed>` like any track's; the Smash Truck still saves none.
A My Cup saved with it simply leaves it out while Smash Mode is off. It has no hidden token and is in no Grand Prix cup.
Battle mode uses its own arenas, so the track is not there.

What is special about it, and where:

| Thing | Where |
|---|---|
| the road, ground and sky kinds `smash`, the green boost pads (`chev`), the tinted curbs (`curb`), the wider gap for bridge pillars (`pillarGap`), the `crack` zone (a glowing gap in the road: it slows a kart that lands in it), the purple jump ramps and the smashed-building tunnel (`k:'smash'`) | `js/track.js` |
| the things on the road: `rubble` (bursts when driven through; a small slow-down, none for the Smash Truck), `barrel` (bounces the kart) and the purple stomper | `js/race.js` |
| the city: stadium, Mega Courtnee, footprints, craters, buildings, broken-bridge towers, wobbling street lamps (`SCEN.smash`), all placed from the road itself so it also fits the mirrored track | `js/scenery.js` |
| crates, drums and floodlights from the Blender props, repainted (`THEME.smash`) | `js/props.js` |
| the tune `smash` | `js/util.js` |

| Picture | Size | Used for | Made by |
|---|---|---|---|
| `tex/sky-smash.webp` | 1024 x 512 | the sky | `make_smashcity.py` |
| `tex/ground-smash.webp` | 256 x 256, seamless | the ground | `make_smashcity.py` |
| `tex/road-smash.webp` | 512 x 512, seamless | the road (8 m x 8 m) | `make_smashcity.py` |
| `tex/trim-smash.webp` | 768 x 192, seamless left to right | the wall beside the road | `make_smashcity.py` |
| `tex/ground2-smash.webp` | 512 x 512, seamless | optional painted second ground (not there yet) | - |
| `tex/track-smash.webp` | 512 x 341 | the track's card in the menus | a picture of the game itself |

Each can be replaced by a painted picture of the same name and size; then run `python3 tools/pack_assets.py`. If a
picture is missing the game draws a plain stand-in.

Testing: `?debug&smash=1&race=smashcity&auto&speed=4` (add `&mode=tt`, `&mode=ko`, `&n=2`, `&mirror`, `&cls=0..2`,
`&kart=12&smashauto`, `&nomodels`). With `?smash=0` the same address falls back to the first track.

# Ink Dojo — manga inking studio

A drawing app for inking manga pages over your sketches with a pen display, iPad or mouse.
It opens your layered files, keeps every page of a chapter together as a book, and sends
finished pages to [Page Studio](../page-studio/) for panels, text and speech bubbles.

Open `ink-dojo/index.html` from the site (it needs to be served over http(s), not opened as a
file). Everything is saved in the browser on that device; use **Export → Ink Dojo project** to
back up or to send a whole project to your drawing partner.

## The inking "cheat"
- **🧲 Ink Magnet**: reads the layers marked *Sketch* and pulls your pen sideways onto the middle
  of the nearest sketch line as you ink. *Pull* sets how hard; *reach* sets how far it looks
  (raise it for messy roughs). Works with any brush marked 🧲.
- **💡 Trace mode** (W): the layers under the one you're drawing on show through faded (and tinted blue if
  you like, adjustable "see-through" amount), like a lightbox, and Ink Magnet snaps to their lines, whatever
  type they are. On screen only; exports are never faded.
- **🧲 on a layer** (Layers tab): pick exactly which layers the magnet follows. Without any picked, it follows
  Trace layers, then Sketch layers, then everything under the current layer.
- **🪢 Steady** (stabilizer 0–10): a pulled-string smoother; the line catches up to the pen when you lift.
- **Smooth on lift**: the stroke is re-drawn with clean tapered ends when you lift the pen.
- **Hold to straighten**: hold the pen still at the end of a line and it snaps straight
  (keep holding and move to aim it); a loop becomes a circle. **Shift-drag** also draws straight.
- **📐 Perspective ruler**: place up to 3 vanishing points; lines snap toward them (and level/upright).
- **⟷ Mirror**, **⇋ Flip view** to check the drawing, and **`** to hide the sketch.

## Brush packs (360+ brushes)
Divided by the kind of manga. In the Brushes tab, **📖 Guide & examples** draws every brush in a
pack with what it is for, and a **Use** button.

- **Basics** — inking pen, white-out, black fill, erasers, sketch pencil
- **Shōnen Action** — G-pen, kabura, brush pen, speed line, impact burst, ground crack, lightning, energy aura, battle dust
- **Shōjo Romance** — maru pen, saji, hair strand, eyelash pen, sparkles, eye shine, falling petals, bubbles, flower bokeh, lace and heart tones
- **Seinen Grit** — scratchy dip pen, dry brush, hatching, crosshatch, stipple, charcoal, ink wash, blood splatter
- **Gekiga Classic** — fude, sumi chisel, rough sumi brush, heavy contour, ink drip, sumi splash
- **Horror** — shiver line, gloom lines, dripping ink, creeping cracks, dark stipple, veins, dread tone
- **Josei & Slice of Life** — fine liner, soft pencil tone, plant leaves, window light, gingham tone
- **Fantasy & Isekai** — magic sparkle and glow, flames, feathers, puffy clouds, rune circle, star field, dragon-scale tone
- **Mecha & Sci-fi** — tech pens, straight panel lines, rivets, laser beam, grid and metal tones
- **Sports** — motion streak, sweat drops, kicked-up dust, speed-blur tone, hit spark, swish arc
- **Gag & Yonkoma** — bouncy marker, sweat drop, anger vein, dizzy swirl, blush lines, dust puff, music notes, gloom cloud
- **Chibi & Kodomo** — mono line, bubbly outline, round marker, star/heart stamps, twinkles, star pattern tone
- **Webtoon Clean** — lineart S/L, tech pen, cel shade, airbrush, glow, flat fill
- **Screentones** — dot tones 5–80%, white dots, lines, vertical lines, diagonal, crosshatch, grid, checks, waves, brick, scales, stars, hearts, flowers, sand, and a gradient airbrush that turns into real halftone dots
- **Textures** — wood grain, brick wall, scales, fabric weave, grass, fur, rocks, clouds, smoke, rain, snow, stipple, charcoal, leaves, water ripples
- **Effects & Emotions** — impact burst, big sparkle, light rays, lightning, petals, bubbles, sweat, anger vein, blush, gloom, swirl, hearts, music notes, fire, smoke, crack
- **Eyes & Expressions** — whole stamped eyes (shōjo sparkle, shōnen, realistic, chibi, sharp, sleepy, shocked, angry, worried, teary, happy ^ ^, closed, wink, heart, star, spiral, X, blank and dot eyes), eyebrows (calm, angry, worried, raised), noses, mouths (smile, grin, shout, frown, cat :3, wavy, smirk, "o", fang, teeth, tongue) and marks (tear streams, tear drops, shock lines, surprise ticks, !, ?, Zzz, steam puffs, sigh, soul leaving the body, face shadow). Press **A** or **↔ Flip stamp** to mirror an eye for the other side of the face
- **Hands & Poses** — 16 hand gestures (open, spread, back of hand, relaxed, fist, pointing, peace, thumbs up, rock, OK, claw, grab, finger gun, wave, stop, pinch), feet and a sneaker, 20 full-body pose figures to draw over (standing, hands on hips, walking, running, jumping, cheering, waving, pointing, thinking, arms crossed, fighting stance, punch, kick, sitting, kneeling, crouching, falling, flying, lying down), chibi poses, a silhouette crowd, blue head construction guides (front, ¾, side), abs, collarbones, arm muscles, knuckles, a gesture line, a body contour pen and a muscle hatch
- **Hair & Faces** — fine strands, hair lock pen, hair clumps that pinch together, flyaways, white hair shine, black hair fill, hair gradient tone, braids, eyebrows, lash lines, irises and a face-line pen
- **Clothing & Folds** — fold lines, fold accents, fine creases, drapery hatching, seam and double stitches, zippers, lace trim, ruffles, buttons, chains, and school plaid, denim, knit, houndstooth, pinstripe, polka-dot and cloth-shadow patterns
- **Cities & Buildings** — skylines you drag along the horizon (every building different), office towers, Japanese houses, apartments, shop fronts, utility poles and power lines, street lamps, vending machines, traffic lights, cars, crowds, night windows, road markings, crosswalks, railway tracks, fences, guardrails, and building-window, roof-tile, stone-wall, cobblestone, brick, chain-link and concrete patterns
- **Landscapes & Nature** — mountain ranges and distant silhouettes, rolling hills, forest lines, pine, leafy, cherry-blossom, winter and palm trees, bamboo, bushes, reeds, wildflowers, cliffs, ocean waves, choppy sea, waterfalls, big clouds, fog, sun, moon, birds, night stars, a shrine gate, gravel and a sky gradient tone
- **Interiors & School** — wood floor, tatami, shoji, tiles, herringbone, striped and polka-dot wallpaper, carpet, blinds, hexagon panels, bookshelf rows, windows with curtains, doors, sliding doors, school desks, potted plants, wall clocks and ceiling lamps

Background stamps use thin, even lines, ¾ views with hatched shadow sides and small details (rooftop tanks,
AC units, balconies, railings). Outline background stamps paint white inside first (**⬜ White fill behind**, on by default), so a house
covers the skyline behind it the way inked backgrounds do. Drawing order sets what is in front.

**🏢 Perspective pattern (J):** draw a wall or floor with the perspective ruler, then click its 4 corners
(top-left, top-right, bottom-right, bottom-left). It fills it with windows, shop windows, bricks, concrete
blocks, tiles, floor planks, siding, shoji, roof tiles, stair steps or shadow hatching, in true perspective.

Any brush can be changed with **⚙ Edit brush** and saved to **My Brushes**. **⇅ Share brushes**
exports/imports them as a small `.json` file. Right-click a brush to put it on a quick slot (1–9).

Brush definitions live in `js/brushes.js` (`BUILTIN_BRUSHES`, documented at the top of the file).

## Tools
Ink brush, eraser, lasso fill (black / white / color / screentone; Alt cuts out), bucket fill
(closes small gaps in the lines by itself), color picker, move layer, speed lines, focus lines,
panel frames, text & SFX (horizontal or vertical), perspective ruler.

**Clean up** tab (works on the selected layer): clean lines from a scan or photo, make paper
transparent, turn into blue sketch, recolor, thicken / thin lines, smooth jaggies, grey shading →
screentone dots, invert.

**AI** tab (optional): uses your own OpenAI API key, kept only in that browser. "Ink my sketch",
"Add screentone shading", backgrounds or any prompt; the result comes in as a half-strength
Reference layer to trace over.
If OpenAI says the model "does not exist", the organization needs verifying first
(platform.openai.com → Settings → Organization → General → Verify Organization). **🔎 Check my key** in
AI → Settings lists the picture models your key can use, and Ink Dojo switches to one automatically.

## Pages and projects
- **Pages tab** (right side): every page of the project as an accordion. Click a page to open it up
  (big preview, its layers, Open, Rename, Copy, ＋ After, ▲▼ to reorder, 🗑). **＋ New page** adds one
  at the end and opens it; **📖 Book view** shows the pages as spreads.
- **New page**: Pages tab → ＋ New page, or 📖 Page → ＋ Add page, or ▶ on the last page.
- **New project**: Pages tab → ＋ Project, or 📚 project name (top left) → ＋ New project (name, page
  size, reading direction). Switch projects from the drop-down at the top of the Pages tab.

## Script → pages
**📜 Import a script** (Pages tab, the 📚 projects list, or open a `.txt` file) turns a manga script into
laid-out pages. Each page gets its own layers: **Panels** (borders), **Balloons** (dialogue in reading
order, with tails to the speaker), **SFX**, **Pose sketch (blue)** (the characters as pose figures, or faces
for close-ups) and **Notes (blue)** (what each panel shows). The original script is kept with the project, so
it can be edited and imported again.

**Scene backgrounds.** Every panel also gets a **Background** layer: the setting drawn in real perspective
from the panel's description and shot (wide / mid / close-up), with walls, floors, doors, windows, clocks,
shelves, counters, tables, chairs, stools, lamps, plants, racks, bicycles, signs and more. The setting carries
over from panel to panel until the script names a new one. Keywords it understands:

| Setting | Words in the panel description |
|---|---|
| Street / shopping street | outside, street, pavement, sidewalk, establishing, delivery truck, walks to |
| Storefront | storefront, shop front, outside the shop, stands outside |
| Shop / workroom | inside the shop, workbench, sewing, counter, desk, tickets, buttons, thread |
| Café | café / cafe / coffee + table, counter, seat, window; "through the café window" |
| Flower shop | inside the flower shop, florist's, among the flowers |
| Home | bedroom, apartment, living room, at home, futon, in bed |
| Park | park, bench, river, bridge, playground, garden |
| Doorway | doorway, door opens, at the door |
| Window view | through the window, montage, same view |
| Close-ups | "Close on the clock: 12:09" (draws that time), close on a shutter / bag / tote / sandwich / mug |

Shop names in the script (like "Kado Coffee" or "Mizuno Alterations") are painted on the signs. Turn
off a background by hiding or erasing its **Background** layer.

```
TITLE: Chapter 1 — The Late Bell
STYLE: shonen                (shojo / shonen / seinen / chibi: sets the eyes and body)
READ: right to left
CHARACTER: Kai — 16, spiky black hair

PAGE 1
PANEL 1 (wide): Establishing shot of a rainy street.
  NARRATION: Tokyo. 8:58 AM.
PANEL 2 (half): Kai runs through puddles.
  POSE: Kai run right, shocked
  KAI (shout): I'm late again!!
  SFX: SPLASH
ROW
PANEL 3 (wide, short): Close-up of Mina, annoyed.
  MINA (thought): Why do I even wait for him?
```
Panel sizes: wide, half, third, two-thirds, quarter, tall, short, big, splash. Balloon kinds: (thought),
(whisper), (shout), (off), (phone). Poses: stand, relaxed, hips, walk, run, jump, cheer, wave, point, think,
crossed, fight, punch, kick, sit, kneel, crouch, fall, fly, lie. Screenplay layout (a NAME line with the
words under it) also works.

**Your parts in script pages.** Close-ups and eye close-ups draw the artist's own art from the Parts
library in blue pencil: the whole head (head shape, hair, brows, eyes, nose and mouth), in the script's
STYLE (any of the 12: shonen, shojo, josei, seinen, gekiga, horror, fantasy, mecha, sports, gag, chibi,
webtoon). Each character gets one head, hairstyle, brow, eye, nose and mouth design, picked by name, so
they look the same on every page; moods (angry, happy, shocked…) swap to the matching expression from the
same group of the sheet, and the head and nose turn with the face. Male or female
designs come from the CHARACTER line ("Mina — a quiet girl") or the pronouns in the panel notes.

## Parts library
The **Parts** tab holds the artist's own eyes, noses, brows, mouths, ears, heads, hair, chests, abdomens, arms, sleeves, hands, legs, feet, shirts, jackets, pants, skirts, dresses, shoes, headwear, accessories, effects and full-body poses, sliced from the
art sheets, sorted by the 12 manga styles. Tap a part (or drag it onto the page) to place it on its own
layer, as a **Reference** (blue, never exported, a guide to ink over) or **Permanent** (real ink). The
**Part tool** (🧩, C) then edits it without ever losing the original pixels:
- Move: drag; corners resize; side handles stretch; the round handle rotates (Shift snaps to 15°).
- Crop: drag the orange edges, or drag a new box inside. Expand adds empty room around it.
- Erase / Restore: paint parts of it away and back.
- Warp, Liquify, Bloat (Alt shrinks): bend it with a mesh. Persp: drag the 4 corners for perspective.
- **Remove background** clears any white or grey left around the drawing (outside its outline) and
  keeps the white fill inside; **Lines only** drops the fill too and leaves just the line work.
- Line weight thickens or thins the lines, Clean up removes faint grey, the white glow can be removed,
  and the ink colour can be changed. Flip, Mirror copy (for the other eye or hand), Copy, Delete.
- Bake to pixels turns it into a normal layer for drawing on (painting on a part layer bakes it too).
Every change is one undo step. "My parts" imports your own transparent PNGs. For an ordinary layer,
the Clean-up filters have the same two: *Remove background around drawings* and *Make paper transparent (lines only)*.

Adding art: put transparent sheets in `<Style>/<part>.png` (or `<Style>/<part>/…`) and run
`python3 tools/slice_parts.py <folder> parts`. It finds the grid on a sheet (or each separate drawing),
cuts every part out, clears the leftover white/grey haze outside each drawing's outline, tags eye and nose sheets (expression, male/female, front/three-quarter/side), and
writes `parts/manifest.json`. Parts are saved as lossless WebP (every visible pixel exactly as drawn) with small WebP thumbnails for the Parts tab. Parts marked *sample* are stand-in test art.

## Pen and touch
Pressure changes width (**Pen feel** makes it softer or firmer). The pen's eraser end erases and
its side button picks a color. Two fingers pan, pinch-zoom and twist-rotate; a two-finger tap is
undo and a three-finger tap is redo. Once a pen has been used, fingers never draw (palm rejection).
Press **?** in the app for every keyboard shortcut.

## Files
- **Opens**: `.psd` (Clip Studio, Procreate, Krita, Photoshop, Medibang, Ibis Paint exports, with
  layers, groups, opacity, blend modes and clipping), `.ora`, PNG/JPG/WebP, and `.inkdojo` projects.
  Layers named sketch/rough/ink/lines/tone/text get their type set automatically.
  Clip Studio `.clip`, Procreate `.procreate` and Krita `.kra` must be exported to PSD first.
- **Saves**: PNG, layered PSD and ORA per page; all pages as PNG or PSD zips; the whole project
  (`.inkdojo`); and **Send to Page Studio** (`.pagestudio.zip`, opened with Page Studio's *Open
  project*; pages keep their order and reading direction).

## Windows app
`desktop/` wraps the app in Electron. The **Ink Dojo exe** GitHub Action (`.github/workflows/ink-dojo-exe.yml`)
builds it on Windows and puts the newest files on the `ink-dojo-windows` release:
[InkDojo-Setup.exe](https://github.com/morrfish/passionspathways/releases/download/ink-dojo-windows/InkDojo-Setup.exe)
(installer with Start menu and desktop shortcuts; double-clicking an `.inkdojo` file opens it) and
[InkDojo-Portable.exe](https://github.com/morrfish/passionspathways/releases/download/ink-dojo-windows/InkDojo-Portable.exe).
Projects are kept in the user's AppData folder. Wacom tablets: keep "Use Windows Ink" ticked in the Wacom
settings for pen pressure. To try it locally: `cd ink-dojo/desktop && npm ci && npm start`.

## Code
No build step. `js/app.js` (UI and input), `js/stroke.js` (brush engine, stabilizer, Ink Magnet,
rulers, fills, effect lines), `js/engine.js` (layers, compositing, undo), `js/brushes.js` (packs,
tips, tones), `js/parts.js` (parts library, mesh warp, part rendering), `js/script.js` (script → pages), `js/files.js` (IndexedDB storage and file formats), `js/filters.js`, `js/ai.js`.
`vendor/` holds [ag-psd](https://github.com/Agamnentzar/ag-psd) and [JSZip](https://stuk.github.io/jszip/) (MIT licences alongside).

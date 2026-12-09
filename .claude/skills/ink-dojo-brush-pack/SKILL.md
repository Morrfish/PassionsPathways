---
name: ink-dojo-brush-pack
description: Add or tune brushes and brush packs in Ink Dojo, the manga inking studio in the ink-dojo/ folder (manga-style pens, screentones, stamps, effect brushes, "make it look like <a manga style or artist's inking>"). Use whenever the user wants a new manga style pack, a brush that looks like a certain kind of manga line or tone, or changes to how Ink Dojo's existing brushes feel, even if they don't say "skill" or "pack".
---

# Add a brush pack to Ink Dojo

Ink Dojo lives in `ink-dojo/` of `morrfish/passionspathways`. Brushes are plain objects in
`ink-dojo/js/brushes.js`; the comment at the top of that file lists every field.

## Steps
1. Add the pack to `PACKS` (`id`, `name`, `icon` emoji, one-line `blurb`). Keep `mine` last.
2. Add its brushes to `BUILTIN_BRUSHES` with the `B(pack, id, name, {...})` helper. Ids must be
   unique across all packs (users' size/opacity settings and quick slots are keyed by id, so
   never rename an existing id).
3. Inking pens that should follow the sketch get `magnet: true`. Leave it off for stamps, tones,
   fills, erasers and straight-line brushes.
4. Map the pack's style words in `STYLE_WORDS` in `ink-dojo/js/ai.js` so the AI tab can use it.
5. If you add a new tip shape, draw it in `drawTip()` (128 px black mask on transparent) and add
   its name to `TIP_NAMES` in `ink-dojo/js/brushes.js`.
6. Update the brush pack list in `ink-dojo/README.md`.

## Background stamps
Background shapes (buildings, trees, props) live in `ink-dojo/js/bgtips.js` (`BG_TIPS`, 128 px box,
ground on the bottom edge) and patterns in `BG_TONES`. Give a brush `variants: n` so dragged stamps differ,
and `backfill: true` for outline stamps so they cover what is behind them.

## How the look comes from the numbers
- Line weight swell: `minSize` (thinnest at no pressure, 0–1) and `curve` (>1 stays thin longer, like a fude brush).
- Tapers: `taperIn`/`taperOut` in page pixels (a 1748 × 2480 page is the default size). Hair strands use a long `taperOut`.
- Texture: `tip` (`grain` = scratchy dip pen, `bristle` + `angleFollow` = dry brush, `chisel` + `angle` = sumi).
- Screentones: `tone: {kind: 'dots'|'lines'|'diag'|'cross'|'noise', cell, value}`; gradients use `tip:'soft'` + low `flow` + `halftone: {cell}`.
- Stamps: a tip shape with `spacing` > 1, `jitterSize`, `jitterAngle`, `scatter`.

## Check it
Serve the repo root (`python3 -m http.server`) and open `/ink-dojo/` with Playwright: click the
pack (`[data-pack=<id>]`), confirm every brush card shows a preview stroke, and draw one stroke
with each brush using synthetic `PointerEvent`s (`pointerType: 'pen'`, varying `pressure`).
Make sure the console has no errors.

# Bead Buddy — Fuse Bead Studio

A fuse-bead (pegboard bead) game for computers and phones.

- **Patterns**: pick a picture from the library. The pegboard lights up, LED-style, everywhere the current color goes. Place those beads, and the board moves on to the next color. Beads in the wrong spot get a red circle.
- **Tools**: tweezers (one bead at a time, or drag), the bead pen (drag to fill the lit spots fast), remove, and move/zoom. Pinch to zoom on a phone; scroll wheel to zoom and right-drag or space-drag to pan on a computer. Undo and redo with Ctrl+Z / Ctrl+Y.
- **Iron it**: when every bead is placed, iron the board so the beads melt together, name the piece and keep it.
- **My Collection**: every piece you keep, shown in 3D. Stand it up, lay it flat or see it on the pegboard; switch between ironed and loose beads; save a picture.
- **Photo → Beads**: upload any picture or drawing. Choose how many beads across, how many colors, whether to remove the background and add an outline. Then build it or save it to your patterns.
- **Free Design**: a blank pegboard with every color, plus a fill tool.

Progress, your patterns and your collection are saved in the browser on that device. It works offline after the first visit.

Files: `js/patterns.js` holds the built-in patterns (rows of letters plus a color key), `js/palette.js` the bead colors, `js/board.js` the pegboard, `js/convert.js` the picture converter and `js/viewer3d.js` the 3D view (three.js, MIT, in `vendor/`).

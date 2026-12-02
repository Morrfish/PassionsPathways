# Frame Freak

Turn any picture into a claymation-style character, build scenes, animate them, make them talk, and export a video. Runs entirely in the browser (no server, no build step); everything is saved in the browser's IndexedDB.

## Logo
Put the Frame Freak logo at `frame-freak/logo.png` (a PNG with a transparent background looks best). It appears on the splash screen, in the top bar, and as the browser-tab icon. Until then, a styled "FRAME FREAK" title is shown instead.

## What it does
- **① Make** – upload / drop / paste an image → automatic background removal (plus Trace-around, Magic-pick, Erase and Restore tools) → simplified "clay" colors (recolor any part) → inflated 3D clay mesh with fingerprints, seams and soft sheen. Also 2D cutouts (with sticker outline) and plain clay shapes.
- **② Library** – saved objects sorted by category, with search, rename, copy, edit, delete, and export/import to a JSON file.
- **③ Scene** – sets and lighting presets, camera presets and camera moves, 20+ stackable motions with start/end times, animated eyes/brows/mouths (moods, mouth styles, "cover drawn mouth"), real-time lip sync from the mic or audio clips (keys 1–9 switch who you're voicing), voice-over recording per character, stop-motion stepping and clay "boil", photo snapshot, and **video export** (MP4 where the browser supports it, otherwise WebM) with all the sound.

The microphone needs the page to be served over https (or localhost).

## Files
- `js/imageproc.js` – background removal, color clustering, height field
- `js/claymesh.js` – clay meshes, materials, shapes
- `js/face.js`, `js/lipsync.js`, `js/motions.js`, `js/backdrops.js`
- `js/maker.js`, `js/library.js`, `js/studio.js`, `js/app.js` – the three screens
- `vendor/` – three.js r165 (MIT, see `vendor/THREE-LICENSE`)

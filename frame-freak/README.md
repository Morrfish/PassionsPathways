# Frame Freak

Turn any picture into a claymation-style character, build scenes, animate them, make them talk, and export a video. Runs entirely in the browser (no server, no build step); everything is saved in the browser's IndexedDB.

## Logo
`logo.png` is shown on the splash screen, in the top bar, as the browser-tab icon, in the corner of exported videos and on their title / end cards. `icon.ico` (made from it) is the Windows program icon.

## Windows app
`desktop/` wraps the app in Electron. The **Frame Freak exe** GitHub Action (`.github/workflows/frame-freak-exe.yml`) builds it on Windows whenever `frame-freak/` changes on `main` or the working branch, or when run by hand from the Actions tab:
- `FrameFreak-Setup.exe` – installer with Start-menu and desktop shortcuts
- `FrameFreak-Portable.exe` – runs without installing

Download both from the run's **Artifacts** section (kept 90 days). The exe is not code-signed, so Windows SmartScreen may say "Windows protected your PC" — click **More info → Run anyway**.

## What it does
- **① Make** – upload / drop / paste an image → automatic background removal (plus Trace-around, Magic-pick, Erase and Restore tools) → simplified "clay" colors (recolor any part) → inflated 3D clay mesh with fingerprints, seams and soft sheen. Also 2D cutouts (with sticker outline) and plain clay shapes.
- **② Library** – saved objects sorted by category, with search, rename, copy, edit, delete, and export/import to a JSON file.
- **Extras** – per-character voice effects (robot, monster, chipmunk, deep, echo, cave, radio), 11 generated cartoon sound effects, undo/redo, and branded video export (logo in the corner, title card, "Made with Frame Freak" end card).
- **③ Scene** – sets and lighting presets, camera presets and camera moves, 20+ stackable motions with start/end times, animated eyes/brows/mouths (moods, mouth styles, "cover drawn mouth"), real-time lip sync from the mic or audio clips (keys 1–9 switch who you're voicing), voice-over recording per character, stop-motion stepping and clay "boil", photo snapshot, and **video export** (MP4 where the browser supports it, otherwise WebM) with all the sound.

The microphone needs the page to be served over https (or localhost).

## Android app
`mobile/` wraps the app with Capacitor. The **Frame Freak Android** GitHub Action (`.github/workflows/frame-freak-android.yml`) builds `FrameFreak.apk` on every change (or by hand from the Actions tab); download it from the run's **Artifacts**. To install, copy the APK to the phone and open it (allow "install unknown apps" for your file manager or browser when asked). It is signed with the test key `mobile/debug.keystore`, so each new build installs as an update and keeps the library. On the phone, saving a video, photo or library file opens the share sheet (Save to Files/Photos/Drive, YouTube, email…); the microphone is asked for the first time you turn it on.

## Files
- `js/imageproc.js` – background removal, color clustering, height field
- `js/claymesh.js` – clay meshes, materials, shapes
- `js/face.js`, `js/lipsync.js`, `js/motions.js`, `js/backdrops.js`
- `js/maker.js`, `js/library.js`, `js/studio.js`, `js/app.js` – the three screens
- `js/audiofx.js` – voice effects and sound effects
- `vendor/` – three.js r165 (MIT, see `vendor/THREE-LICENSE`); `fonts/` – Bangers and Nunito (SIL OFL)

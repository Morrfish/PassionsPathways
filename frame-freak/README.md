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
- **Faces** – 20 eye styles with real eyelids (blink, mood droop, squint), eyebrows that react, eyes that look around / at the camera / at another character, and 19 mouth styles that each make all 12 letter-sound shapes (rest, M/B/P, A/I, E, O, U, W/Q, F/V, L, TH, C/D/G/K/N/S/T, CH/SH/J). Upload your own PNG/SVG eye and mouth sets (Face panel → Upload). Face actions (wink, eye roll, cross-eyed, grin, scream…) sit in the Motions list.
- **Letter-accurate lip sync** – live audio is classified from its formants; type the words of a clip (or add a typed line) and the mouth follows the letters exactly, timed to the voice.
- **Timeline (mini DAW)** – a row per character (Mute / Solo / volume / ● record at playhead) plus Sounds & music and Text & shapes rows. Multi-select, snap, drag, trim, fades, split (S), copy / cut / paste / duplicate, nudge, reverse, normalize, loop region, drag-and-drop audio files, overlapping clips stack in layers, export the soundtrack as WAV. Edits are non-destructive (clips keep an offset/length into the original recording).
- **Music vs. talking** – per-clip mouth mode: Talks, Sings along (the song is analysed once — pitched, sustained, centred sound counts as singing, so drums and beats don't move the mouth; typed lyrics align to the sung parts) or No mouth; imported audio that looks like music (long, without speech pauses) defaults to No mouth.
- **Text & shapes** – titles, text boxes, speech/thought/shout bubbles, captions, banners, bursts, stars, hearts, arrows: drag, resize, rotate, double-click to type; appear/disappear times and animations; recorded into the video. Plus 3D clay text and quick clay shapes.
- **Your own set** – background picture (once / repeat sideways / stretch, size, height) and floor picture (tiled or stretched) on any set, and an option to hide the set's decorations.
- **Camera shots** – drag camera moves (still, push in, pull out, pan, orbit, crane, zoom, handheld, close-up, follow, wide) onto camera lines on the timeline; drag to move, pull edges to set the length, higher lines win (a wide shot on Camera 1 with close-ups cutting in on Camera 2); per-shot view, strength, character and cut/blend.
- **Saving** – autosaves in the browser/app; 💾 Save project / 📂 Open project files (`.framefreak`) and "Back up everything" in the Library.
- **YouTube** – export at YouTube HD, 720p, Shorts (vertical) or square. After recording, **📤 Post to YouTube** signs in with Google and uploads straight to the channel (title, description, tags, privacy, made-for-kids, progress bar, link) — this needs a one-time Google Client ID, see [YOUTUBE_SETUP.md](YOUTUBE_SETUP.md) and `js/config.js`. In the Windows/Android apps it saves the video and opens YouTube's upload page / share sheet instead.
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
- `js/visemes.js`, `js/mouths.js`, `js/parts.js` – letter-sound shapes, mouth styles, PNG face parts
- `js/timeline.js`, `js/overlays.js`, `js/project.js` – timeline, text & shapes, project files
- `js/camshots.js` – camera shots and camera lines
- `js/youtube.js`, `js/config.js` – direct YouTube upload (YouTube Data API v3 + Google sign-in)
- `fonts3d/` – typeface fonts for 3D clay text (see `fonts3d/LICENSE.txt`)
- `vendor/` – three.js r165 (MIT, see `vendor/THREE-LICENSE`); `fonts/` – Bangers and Nunito (SIL OFL)

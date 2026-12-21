# Pixel Toon Studio

Pixel cartoons and shorts, in the style of an old game cutscene. Claude writes the animation as a data file; in the studio you
add voices, music, sound effects and words, then export a video. Runs entirely in the browser (no server, no build step).

## Using it
- **Shelf**: every cartoon in `cartoons/`. Opening one makes your own project copy, saved in the browser (IndexedDB).
- **Words**: speech, thought and shout bubbles (hang them over a character with "Who says it"), captions, narrator boxes, big titles
  and pop-up words. Drag them on the picture, change how they appear, their size and color.
- **Sound**: Record voice records the microphone while the cartoon plays from the red line. Add sound file (or drag files onto the
  timeline) takes MP3, WAV, M4A and OGG. 33 built-in retro sound effects and 6 chiptune songs. Each clip has loudness, fades, trim
  (drag the edges), split and copy.
- **Microphone**: the list next to Record voice picks which microphone to use (the browser shows their names once the page is
  allowed to listen). The choice is remembered on that computer.
- **More lines**: press + beside Voice, Music or Sound FX on the timeline to add another line. Click a line's name to send new
  recordings and sounds to it, double-click to rename it (a character's name, say), and move a clip with "Line" in its panel.
- **Export video**: YouTube HD, 720p, vertical Short or square. MP4 in Chrome and Edge, WebM elsewhere. The cartoon plays once while
  it records, so keep the tab in front.
- **Save file** writes a `.pixeltoon` file with the project and its recordings (backup, or move to another computer). **Open a file**
  reads it back, and also opens a plain cartoon `.json`.

The microphone needs the page served over https (GitHub Pages is) or localhost.

## Adding a cartoon
See [CARTOON-FORMAT.md](CARTOON-FORMAT.md). Put the file in `cartoons/`, list it in `cartoons/index.json`, and check it with
`node tools/preview.mjs cartoons/<id>.json`. When a live cartoon changes, add 1 to its `version`.

## Long episodes

Cartoons that run for minutes are written as scripts in `episodes/` (one file per
episode: who says what, who walks where) and turned into cartoon files with
`node episodes/build.mjs`. `episodes/lib.mjs` has the script words (say, walk,
throwAt, zoom...) and `episodes/sets.mjs` has the backdrops (street, classroom,
pizzeria, gym, moon, stage and more). The five Maple Street episodes are made this way.

## Files
- `js/engine.js` – reads a cartoon and draws any moment of it
- `js/sound.js` – sound effects and songs made in code, and clip playback
- `js/app.js` – shelf, editor, timeline, recording, export
- `js/store.js` – saving and project files
- `js/cast.js` – the ready-made characters, creatures and props (`node tools/cast-sheet.mjs` saves a picture of them all)
- `js/font.js` – the two pixel fonts as bitmaps (made from Tiny5 and Press Start 2P, SIL Open Font License, see `fonts/OFL.txt`)
- `tools/preview.mjs` – checks a cartoon and saves a sheet of frames

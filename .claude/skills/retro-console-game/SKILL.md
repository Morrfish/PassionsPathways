---
name: retro-console-game
description: Build a playable game from a student's Video Game History project, where the student researched a past console (Atari 2600, NES, Game Boy, Genesis, SNES, N64, PlayStation, etc.) and pitched a new game for it. Use whenever Mr. Morris (Courtnee) uploads or pastes a student's console research, game pitch or prompt, or asks to make, fix or add to one of these console-history games, even if they don't say "skill".
---

# Make a student's console game

The user is a teacher (Mr. Morris). Students in the Video Game History class researched a real
console from the past, then wrote a pitch for a **new, original game** that could have run on it.
Your job is to build that game so it plays in a browser and *feels like it runs on that console*.
Keep the final message plain and non-technical.

All of these games live in `console-history-games/` of `morrfish/passionspathways`:

```
console-history-games/
  index.html                     the class arcade: one card per game
  README.md                      list of games (update it every time)
  <console>-<game-slug>/
    index.html                   the whole game, one file, no build step
    PITCH.md                     the student's pitch, cleaned up, + what you built
```

## 1. Read the pitch
From the upload, pull out: console, game title, genre, story, player character, controls,
levels/goal, enemies, any must-have features the student named. Write `PITCH.md` with that, plus a
"How it plays" section and a "Console limits we kept" section. If something important is missing
(e.g. no win condition), pick a sensible default and note it under "Choices Claude made". Only
ask the teacher if the pitch is too thin to build anything.

**Students are minors:** credit them by first name or first name + last initial only, never full
names, and keep any other personal details out of files and commits.

The game must be the student's original idea. If the pitch is basically an existing game
(Mario, Pac-Man, Zelda...), keep the genre and mechanics but use original characters, names, art
and levels, and say so in `PITCH.md`.

## 2. Respect the console
Look the console up in the table below (research it if it isn't there). The game should obey the
console's limits so the class can see *why* games on that system looked and sounded the way they
did. Show the limits off, don't hide them.

| Console (year) | Native screen | Colors | Sprites / art | Sound | Controller |
|---|---|---|---|---|---|
| Atari 2600 (1977) | 160×192 | 128-color NTSC palette, few per line | 2 player sprites, 2 missiles, 1 ball, blocky playfield | 2 square-ish channels, buzzy | 1 joystick + 1 button |
| Intellivision (1979) | 159×96 | 16 | 8 sprites, 8×8 cards | 3 tone + noise | 16-dir disc, keypad, 4 side buttons |
| ColecoVision (1982) | 256×192 | 15 | 32 sprites, 4 per line | 3 tone + noise | joystick, 2 buttons, keypad |
| NES / Famicom (1983/85) | 256×240 | 54-color palette, 4 colors per 8×8 tile area / 3 + transparent per sprite | 64 sprites, 8 per line (flicker!) | 2 pulse, 1 triangle, 1 noise | D-pad, A, B, Start, Select |
| Sega Master System (1985) | 256×192 | 64, 32 on screen | 64 sprites, 8 per line | 3 square + noise | D-pad, 2 buttons |
| Game Boy (1989) | 160×144 | 4 shades of green | 40 sprites, 10 per line | 2 pulse, wave, noise | D-pad, A, B, Start, Select |
| Sega Genesis (1988/89) | 320×224 | 512, 61 on screen | 80 sprites, parallax layers | FM synth (6 ch) + PSG | D-pad, A, B, C, Start |
| TurboGrafx-16 (1987/89) | 256×224 | 512, 482 on screen | 64 sprites | 6 wave channels | D-pad, I, II, Run, Select |
| SNES (1990/91) | 256×224 | 32,768, 256 on screen | 128 sprites, Mode 7 rotate/scale | 8-ch samples, echo | D-pad, A B X Y, L R, Start, Select |
| Game Boy Color (1998) | 160×144 | 56 on screen | 40 sprites | same as Game Boy | same as Game Boy |
| Game Boy Advance (2001) | 240×160 | 32,768 | 128 sprites, Mode 7-like | 2 PCM + GB channels | D-pad, A, B, L, R, Start, Select |
| PlayStation (1994/95) | 320×240 | 16.7M | low-poly 3D, wobbly textures, no z-buffer | CD audio, 24-ch samples | D-pad, △○×□, L1 L2 R1 R2 |
| Nintendo 64 (1996) | 320×240 | 16.7M | low-poly 3D, blurry filtered textures, fog | sampled, 16–24 voices | analog stick, A B, C-buttons, Z, L R |
| Sega Saturn / Dreamcast | 320×224 / 640×480 | 16.7M | 2D sprites + early 3D / smoother 3D | sampled | Saturn 6-button / Dreamcast analog + VMU |

How to make it feel right:
- Draw to a canvas at the **native resolution**, then scale it up by whole numbers with
  `image-rendering: pixelated` (letterbox to fit the window). 3D consoles: render small, scale up.
- Use a palette from that console and nothing outside it. Draw sprites as pixel-art arrays in code.
- Copy the console's quirks when it helps tell the story: NES sprite flicker past 8 on a line,
  Game Boy green tint, Atari wide pixels and one-color-per-row, PS1 texture wobble, N64 fog.
- Make the sound with the Web Audio API using only the console's channel types (square / pulse,
  triangle, noise, wave, FM-ish). Write a short original chiptune; no copied songs.
- Map the controls to the console's real controller: keyboard (arrows + Z/X/A/S/Enter/Shift) and
  any gamepad via the Gamepad API. Show an on-screen picture of the real controller layout on the
  title or pause screen, and add touch buttons for tablets/phones.
- Include a title screen (game name, "by <student first name>", console name and year), a pause
  menu, a win and a game-over screen, and a short "About this console" screen with 3–4 facts from
  the student's research.
- No outside libraries or downloads unless the console is 3D (then three.js from a CDN is fine).
  Everything else goes in the one `index.html`.

## 3. Test it
Open it with Playwright (headless Chromium is pre-installed), press keys, take a screenshot at
deviceScaleFactor 2, check the console for errors, and look at the screenshot. Fix problems
before you tell the teacher it's done. Send the screenshot to the teacher.

## 4. Add it to the arcade
Add a card to `console-history-games/index.html` and a line to `console-history-games/README.md`
(game, student first name, console, one-line pitch). Commit, push to the session branch and open a
draft pull request; the site publishes from GitHub Pages after the teacher says "merge it".

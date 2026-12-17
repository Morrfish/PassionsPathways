# Saving The North Pole

**Student:** Andrew H. (7th period)  **Console:** Xbox 360 (Microsoft, 2005)  **Genre:** first-person adventure

## The pitch (cleaned up)
Senta Klaws, Santa's evil brother, has taken over the North Pole. Spirit, a brave, tiny elf in a
green outfit with red trim and rosy cheeks, woke up late for work and is the only elf still free.
He has to beat Senta's evil elves, collect clues about what happened, and climb from Santa's
workshop up the snowy mountain path to Santa's house, where Senta is holding Santa and all the
elves inside a giant snow globe.

- **Spirit can:** run, jump, collect sparkly dust, throw magic dust at bad guys, toss it, and dodge.
- **Enemies:** evil elves (red clothes, throw dust), the giant Leader Elf (wrapping paper), and the
  boss, Senta Klaws.
- **Items:** gold sparkly dust, the wrapping paper gun (later).
- **Points:** bad guy 10, clue 20, special classroom object 50, beat the level 100.
- **Lives:** a health bar; at zero you start the level over. **Timer:** none (the HUD shows play time).
- **Gets harder:** the bad guys get tougher and you lose health faster the farther you go.
- **Plan:** 15 levels ending with the Senta Klaws boss, then a secret challenge from Santa.
- **Music:** holiday music with lots of changes in speed.

## How it plays
**Level 1, The Workshop Entrance.** It opens with Andrew's scene: Spirit wakes up late, runs up the
stone path, finds the workshop taken over, and meets Senta's evil elves ("Stop right there!").

1. A tutorial list teaches every button: move, look, jump, grab gold dust, throw, toss, dodge.
2. Six evil elves guard the candy-cane-lit path and the plaza in front of the red workshop. Hit
   them with gold dust and they turn good again, cheer, and run home. Each one you beat makes
   the rest faster and meaner, and the music speeds up.
3. Find the 3 clues (a torn Nice List page, giant boot prints, a piece of a giant snow globe).
4. The Keyholder Elf drops the workshop key. With every elf beaten and every clue found,
   open the big doors to clear the level.
5. Secret: the Golden Pencil (the special classroom object) is on the Toy Delivery shed roof.
   Jump up the stacked crates to reach it.

| Xbox 360 button | Keyboard / mouse | What it does |
|---|---|---|
| Left stick / D-pad | Arrows or W A S D | Move |
| Right stick | Mouse (click the game) or I J K L | Look around |
| A | Z or Space | Jump |
| X (or RT) | C or left click | Throw magic dust |
| Y (or LT) | V or right click | Toss a dust bomb |
| B | X or Shift | Dodge |
| LB / RB | Q / E | Quick turn |
| Start | Enter or Esc | Pause |

Works with an Xbox 360 controller or any gamepad, keyboard and mouse, or a touch screen.

## Console limits we kept
- **1920x1080 widescreen, 24-bit color.** The game really draws 1080p. Settings can switch to
  720p, which is what most real 360 games drew before the console stretched it.
- **Modern HD 3D:** real-time shadows from the winter sun, the famous Xbox 360-era **bloom glow**
  on the Christmas lights, and smooth models made in **Blender**, with baked textures (painted
  wood planks, cobblestones with snow in the cracks, sparkly snow, bricks, fabric).
- **CD-quality music** (44.1 kHz stereo): an original holiday soundtrack played live with bells,
  sleigh bells, strings, brass and drums. The title song speeds up from 84 to 120 to 156 beats a
  minute and then slows back down; in the level it speeds up when elves attack and as you win.
- **Only the Xbox 360 controller's buttons**, and **achievements with Gamerscore**, like Xbox Live.
- **Autosave** of high scores, achievements, settings and unlocked levels.

## Choices Claude made
- **First version:** title screen, opening scene, the full control set, Level 1 with its tutorial,
  scoring, the HUD (score, high score, health bar, timer, level, items held, mini-map), pause,
  game over with restart, level clear, high scores, level select, settings and an "About the
  Xbox 360" screen. Levels 2-15, the Leader Elf, the wrapping paper gun and Senta Klaws come
  next; the code has a level list and an enemy table ready for them.
- **Players:** the pitch says 1-4 players. This version is 1 player; split-screen co-op is planned.
- **X throws, Y tosses:** X throws a fast straight shot of dust; Y tosses a lobbed dust bomb that
  bursts and hits every elf nearby. Both use up the sparkly dust bar; gold piles refill it.
- **Beaten elves turn good** instead of disappearing, to match Andrew's ending where Senta turns good.
- **Extra pickups:** cookies & milk give back health.
- **The "special classroom object"** is the Golden Pencil, hidden up high.
- **Files:** the pitch asked for one HTML file. The game is one HTML file plus the Blender models
  and textures in `js/models-data.js` (rebuilt with `blender/build.sh`), so it stays smooth and
  detailed while still working offline on the class site.

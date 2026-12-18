# Real Rat Races

**Student:** Jonathan M. (6th period)  **Console:** Sega Saturn (1995)  **Genre:** 3D racing

## The pitch (cleaned up)
Spring is the only mouse in a city where rats race through the human streets and alleys, and
racing is the center of rat society. Spring enters the biggest tournament in town and has to
climb the ranks against bigger rats. Nobody has a car: Spring and the rats hover a little above
the ground and handle like slippery cars, even though they have legs. Human junk (chairs, trash,
tables, puddles, cars) is huge to them.

- **Win:** take 1st in the last race of the tournament. **Lose:** don't qualify for the next race
  (lives are unlimited, you retry the race).
- **Core loop:** race the rats, qualify, race again needing a higher rank.
- **Points:** trash +10, food scrap +50. **Timer:** speedrun clock.
- **Racers:** Wilbur (black rat, fast and slippery), Orville (white rat, slow and powerful) and
  other rats in grey, chocolate, creme and more colors.
- **Items:** Food scrap (small speed boost, 15 s), Sausage (others bounce off you, 30 s).
- **Levels:** Through The Alley, Crossing The Street (cars crossing), On The Highway (fast traffic,
  darker music).
- **Mood:** heroic, silly. **Players:** 1–4. **Camera:** 3D, behind the player.

## How it plays
**Tournament:** 3 races, 3 laps each (laps can be changed in Options), Spring against 7 rats.
- Race 1, Through The Alley: finish **3rd or better**.
- Race 2, Crossing The Street: finish **2nd or better**. Human cars drive across the street.
- Race 3, On The Highway: you must **win**. Fast cars come up from behind, slow trucks block lanes.

Qualifying saves a checkpoint, so you can Continue from the menu. Winning shows Spring jumping
on the podium with the Golden Cheese, then you enter your initials for the high score table.

**Free Race / Party:** any track, 1–4 players in split screen, including the party-exclusive
**Field Mouse Track**: a dirt road through a ranch with wooden fence barriers, barns, silos, a
windmill, cows, hay bales, logs, rocks, mud and a hoedown song, and you can play as any of the
rats (as Jonathan's pitch says for party mode). Player 2 can use the keyboard (IJKL, N, M, U/O,
P); players 3–4 use gamepads.

| Saturn button | Keyboard | What it does |
|---|---|---|
| D-pad Up | Up arrow | Accelerate |
| D-pad Left/Right | Left/Right arrows | Steer |
| L / R | A / S | Drift left / right (let go after a long drift for a boost) |
| A | Z | Jump (a small hop: over puddles, or up onto bricks, pallets, logs and rocks) |
| B (or Down) | X | Brake / back up |
| C | C | Use your item (Sausage) |
| Y | D | Camera near / far |
| Start | Enter | Pause |

HUD: place, lap, race timer + tournament speedrun clock, score, coins (trash), held item, food
and sausage timers, speed bar and mini-map. "CAR COMING / CAR BEHIND" warnings flash on the
traffic tracks.

## Console limits we kept
- **352×224** picture (a real Saturn mode, inside Jonathan's 320×224–704×512), scaled up with big pixels.
- **32,768 colors:** every texture is snapped to 15-bit color (5 bits each of red, green, blue).
- **Early 3D polygons:** low-poly models (Spring is about 120 polygons), the city built from
  four-sided quads, chunky unfiltered textures, per-vertex (Gouraud) lighting, and vertices that
  snap to the pixel grid so polygons wobble like on 1995 hardware.
- **Mesh transparency:** shadows and puddles are checkerboard dots, the Saturn's trick instead
  of real see-through.
- **Short draw distance** hidden by fog, and a painted skyline background like the Saturn's VDP2
  background layer.
- **Sound:** CD-style songs with 2-operator FM leads (the Saturn's sound chip could do FM),
  sampled-style drums and bass and a reverb, all original. Title, Options, Race 1, Race 2 and a
  darker Race 3 song, plus win and lose jingles. Jump is a little "boop"; item beeps get higher
  for better items.
- **Only Saturn pad buttons:** D-pad, A, B, C, Y, L, R, Start.

## Choices Claude made
- Jonathan's rule 3 was blank, so the third rule is "use the Saturn's mesh transparency".
- B brakes and C uses the item (the pitch listed braking and items but no button for them).
- Players 1–4 is done as split-screen Free Race / Party mode; the tournament is 1 player.
- The idle animation plays after standing still for 7 seconds, as the sprite list says.
- The billboard in the alley is an original "CHEESE" sign, not a real brand.
- The game uses the class arcade's shared copy of three.js (`../lib/three.min.js`) for the 3D;
  everything else (art, textures, music, font) is drawn in code in `index.html`.

## Update 2 (Mr. Morris's playtest notes)
- Highway cars keep a safe gap in their lane, change lanes to pass slow trucks, and never overlap.
  Street-crossing cars keep their spacing too.
- Fixed the floor flickering into the grass/ground texture underneath it.
- Overpass supports moved off the road; the start banner and sign gantries on the highway are
  high enough for trucks; highway junk sits between the car lanes.
- Far-away textures are smoothed, so distant walls, roofs and streets no longer sparkle like static.
- You can jump up and stand on bricks, pallets, logs and rocks.
- Win screen: gold, silver and bronze cheese trophies sit on the floor in front of each podium.
- New party-only track: Field Mouse Track.

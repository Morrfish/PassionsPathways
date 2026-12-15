# SYSTEMS;ONLINE

**Student:** Wesley S. (7th period Tech)  **Console:** NES / Famicom (1983)  **Genre:** puzzle platformer

## The pitch (cleaned up)
You are **Delta**, a humanoid construct built long ago: dull gray armor like a medieval knight,
a furnace grate where a face should be, and orange glowing bits like a walking furnace. Delta wakes
up in a factory cargo crate, surrounded by other units that never woke up. Humanity is gone, and
plants and new metal-eating animals have taken over the world's biggest city. Delta explores, solves
puzzles and slowly becomes less cold and more caring.

- **Combat is unforgiving.** Avoid threats, or find an item and use it as a weapon.
- **Abilities:** climb walls with handholds, cables and vines; double jump; light dark rooms with
  the inner furnace.
- **Health bar, no lives.** Each hit makes Delta slower. At 2 HP Delta can't run; at 1 HP Delta
  limps and can't jump as high.
- **Hurt by:** drones, long falls, molten metal, water, running out of furnace fuel, wildlife bites.
- **Lose:** HP hits zero, the furnace stays out too long, or Delta falls in water.
- **Win a level:** reach a safe zone (usually a janitor's closet). Win the game: collect all
  5 access codes and walk out of the city.
- **Items:** Jump Kit (double jump, softer falls), Lantern Module (more light, +10 fuel).
- **Saving:** password codes. **Points:** none. **Timer:** none.
- **Title screen:** white text over a colorful green clifftop, a rainbow waterfall and the open
  ocean, with Delta resting against a tree. Customize lets you change the flame color (just for looks).
- **Planned levels:** The Factory, The City, the overgrown park "Forest".
- **Planned enemies:** Drone Unit Mk.28 and the fox-like Iron Maw, which hunts drones before it
  bothers the player.

## How it plays (this first version: Prompt 1)
**Controls:** arrows = D-pad, Z = A, X = B, Enter = Start, Shift = Select (gamepads and touch work too).

| Button | What it does |
|---|---|
| Left / Right | walk (tap twice fast to sprint) |
| Up | jump (press again in the air with the Jump Kit) |
| Down | crouch, or drop the item in your hand |
| A | use your item, read terminals and signs, pick things up, grab handholds, cables and vines |
| B | tap: throw your item. Hold: store it on your back, hold again to draw it |
| Start / Select | pause (with controller map) / log of codes, files and your goal |

**Level 1: The Factory** (start on the left, head right)
1. **Cargo room:** wake up among 8 dead units. A terminal shows the old cargo manifest.
2. **Furnace school:** a terminal teaches fuel. Delta starts low on fuel and damaged, so you learn to
   take coal from a bin and burn it, and to heal (and save) at a repair bench.
3. **First climb:** a handhold wall. Hands must be empty. Falling from the top hurts.
4. **Catwalk:** climb a cable to a high shelf for the **Jump Kit**, then double jump a tall wall.
5. **Foundry:** jump pillars and swing between cables over molten metal. A rusted shutter only opens
   if you hit its release lever, so carry the pipe (store it on your back to climb), then throw it.
6. **Dark storage:** the power is out and the furnace flame is your only light. The breaker is missing
   a fuse. Drop to the basement, find the **Lantern Module**, jump the coolant water (instant shutdown)
   and grab the fuse. Store it to climb back up, then put it in the breaker. Lights flicker on.
7. **Overgrown office:** vines grow through the broken roof. The security terminal gives **access code
   1 of 5** and unlocks the keycard case. Climb a vine to reach it.
8. **Janitor's closet:** the keycard opens it. Step into the **safe zone** to clear the level and get
   the password **EMBER**.

Secret: a hidden room left of the start (walk into the cracked wall) has a squeaky toy and a lore note.
There are 4 lore files in the level.

## Console limits we kept
- **256 × 240 screen**, drawn pixel by pixel and scaled up by whole numbers so pixels stay sharp.
- **Only the designer's 16 colors** (well under the NES's ~25 on screen).
- **16 × 16 sprites, 3 colors + clear each** (Delta: gray, light gray and the flame color). Items are 8 × 8.
- **8 sprites per scanline:** the game counts sprites on each line like the real NES. Extra ones are
  dropped and the order rotates, so they flicker.
- **Sound: 2 pulse, 1 triangle, 1 noise channel.** Sound effects borrow a channel from the music the
  way NES games did. All music is original: a soft title tune, a quiet sparse factory theme, an
  uneasy dark-room drone with crackling sparks, and an engine-sputter game over.
- **Controls:** only D-pad, A, B, Start and Select. The HUD is a status bar like NES games used.
- **Password saving** instead of save files.

## Choices Claude made
- Wesley's list says Delta can double jump, and also that the Jump Kit gives the double jump. The
  Jump Kit is found in level 1 and unlocks it.
- "No points" was kept: the HUD shows access codes and lore files found instead of a score.
- Delta starts at 3 of 5 HP and low on fuel, so the first room teaches healing and refueling.
- Molten metal costs 2 HP and sends you back to your last repair bench. Water ends the run.
  Game over lets you **continue** from your last bench.
- Holding an item while trying to climb shows a hint, since climbing needs empty hands.
- The pitch's references to other games (a plush from another indie game, coats and scarves from
  another game) were not copied. The secret room has an original squeaky toy instead, and the
  Customize screen has room for cosmetics found later.
- The password **EMBER** opens a "The City: coming next" screen until level 2 is built.
- Enemies, more levels, and the forest music come in Prompts 2 to 4. The code has an `ENEMY_TYPES`
  table and a `LEVELS` list ready for them.

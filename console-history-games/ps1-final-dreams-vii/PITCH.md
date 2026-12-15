# Final Dreams VII

**Student:** Charlotte K.  **Console:** Sony PlayStation (1995)  **Genre:** action RPG

## The pitch (cleaned up)
Duolc is a hired SOLDIER with blonde spiky hair, blue eyes and a really big sword. He joins a team
of eco-warriors in Sector 7. Instead of letting the city's reactors drain the planet, the team
rebuilds them so they **heal the Earth**, while the rogue super-soldier **Thepheros** waits for
them. Duolc fights with his sword and casts spells from the materia set in the sword.

- **Win:** defeat Thepheros (in the final level). **Lose:** an enemy beats you, and you come back
  at your last checkpoint.
- **Core loop:** defeat enemies, collect materia, upgrade the sword.
- **Points:** defeat an enemy +10, unlock new materia +10. No timer.
- **Health bar** instead of lives. **Heal potion:** a green bottle that gives back 30 HP.
- **Enemies:** Guard #1 and Guard #2 (security guards who target Duolc). Stronger enemies come later.
- **Levels:** 1st reactor (upper Sector 7, meet your new comrades), 2nd reactor (plate four,
  stronger enemies), final battle with Thepheros.
- **Music:** a dramatic, urgent opening theme; a dark, quick, tense main theme; a quiet, gentle game
  over theme. **Sounds:** a swoosh for the sword, a sparkle ding for points, a buzz crash when hurt.
- **Colors:** #121433, #FFFFFF, #ffd2a8, #fee5a9, #adc0c2, #7A7A7A, #56d26d, #575b7f.
- **HUD:** mini-map and health bar. **Camera:** 3D, behind the player.

This is **version 1** (Charlotte's Prompt 1): title screen, Duolc with every control, the first
level, scoring, the HUD, and a game over screen with restart.

## How it plays
1. **Intro:** the story of Sector 7, then Duolc meets the Rootline team: Mira (the leader),
   Bronn and Kai. Talk to them again any time for hints.
2. **1st Reactor, Upper Sector 7:** fight past the guards into the big hall. Open **3 valves**:
   one in the west room, one in the east room, and one on a platform in the middle of a glowing
   energy pit. Each valve you open sends in **stronger guards** (rifle guards, then heavy guards).
3. When all 3 valves are open, the **core gate** rises. Cross the catwalk and wake the reactor
   core. It turns green and starts healing the planet. Thepheros appears, warns Duolc, and vanishes.
4. **Reactor restored** screen with your score, and "to be continued".

**Find 3 materia** (+10 each): BOLT (a lightning shot), CURE (heals) and GALE (a blast that hits
everyone around you). They glow in the sword's slots. Defeated enemies give **AP**, which you
spend in the menu on sword upgrades: POWER, REACH and MAGIC.

**Controls (as Charlotte listed them)**

| Button | Keyboard | What it does |
|---|---|---|
| D-pad | Arrow keys | Up/down walk, left/right turn, move menu cursors |
| ○ Circle | Z | Attack with the sword, talk, turn valves, confirm |
| × Cross | X | Hold while moving to run, cancel |
| △ Triangle | S | Open the menu (Status / Materia / Sword / System) |
| □ Square | A | Cast the equipped materia; switch menu tabs |
| START | Enter | World map on/off |
| SELECT | Shift | Position pointer and objective markers on/off |
| L1 / R1 | Q / W | Hold to turn left/right (world map: rotate the camera) |
| L2 / R2 | 1 / 2 | Change camera view (world map: change point of view) |

Gamepads work too, and phones and tablets get on-screen buttons.

## Console limits we kept
- **320 × 240 picture**, scaled up in whole steps so the pixels stay sharp.
- **Early 3D polygons drawn the PlayStation way.** The game draws its own 3D (no 3D library).
  Like the real PS1, it has no depth buffer, so polygons are sorted back-to-front and sometimes
  overlap a little. Textures warp because they are not perspective-corrected, and every corner
  snaps to a whole pixel, which makes the famous **PS1 wobble**. Settings can turn the wobble off
  so the class can compare.
- **Only Charlotte's 8 colors.** Shading and fog use ordered dithering (checkerboard dots), like
  PS1 games did to fake more shades.
- **30 frames per second**, like most PS1 3D games.
- **CD-quality music:** layered strings, brass, timpani, piano and reverb made with the Web Audio
  API. All the tunes are original.
- **Controller:** only the original 1995 PlayStation buttons (D-pad, △ ○ × □, L1 L2 R1 R2, Start,
  Select), and **no vibration**. Rumble came later with the DualShock. HOW TO PLAY shows a picture
  of the controller.
- An **ABOUT THE PLAYSTATION** screen shows facts from Charlotte's research.

## Choices Claude made
- **Kept original.** The pitch is inspired by a famous PS1 RPG, so this game keeps the genre and
  the ideas (a big sword, materia in the sword, reactors, Sector 7) but uses its own story,
  characters, art and level. Charlotte's names Duolc and Thepheros are kept. The company is just
  "the Power Company", the team is called **Rootline**, and Thepheros wears a horned helmet, a white
  cape and carries a two-bladed glaive. In Charlotte's story the reactors are rebuilt to **heal**
  the planet, and the game follows that.
- **Name spelling:** the pitch uses both "Duolc" and "Doulc". The game uses **Duolc**.
- **Real-time fighting** instead of turn-based menus, because Charlotte called it "a fighting,
  story game". The "battle menu" is the command window in the bottom-left corner.
- **□ casts spells in the field.** Every other button already had a job, and □ is the "battle menu"
  button in the pitch. In menus □ still switches tabs.
- **3D models instead of 32 × 32 sprites,** because the pitch asks for early 3D polygons and a camera
  behind the player. The people are low-poly models. Duolc's body, hair, arms and legs were modeled
  in Blender (`blender/build_models.py`), and the model data is pasted into the game file, so it is
  still one HTML file.
- **Checkpoints** are glowing green pads. Stepping on one saves your spot and refills HP and MP.
- **Level 1 goal:** three valves and the core, so the level has a clear job and the reactor
  can "heal". Thepheros only appears at the end of this level. Fighting him comes in the final level.
- **Next prompts** (enemies, more levels, sound and screens, polish) can be added easily:
  `ENEMY_TYPES` for enemies, `LEVELS` for levels, and `SONGS` and `sfx()` for sound.

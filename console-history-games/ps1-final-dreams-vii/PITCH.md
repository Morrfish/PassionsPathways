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

**Version 1** (Charlotte's Prompt 1): title screen, Duolc with every control, the first level,
scoring, the HUD, and a game over screen with restart.

**Version 2** (Charlotte's game design update):
- A **FIRE materia** for the sword that casts fireballs at enemies.
- Enemies **dodge** attacks and **move faster**.
- Duolc has a **dash attack**.
- **Boss fights** between levels, with Thepheros coming back more than once.
- **Mission 2: Across the City.** Reactor 02 is offline on the other side of the city. The power
  grid has collapsed, roads are blocked, bridges are damaged and the security robots are
  malfunctioning. Duolc must reach Reactor 02 **before the power reserves run out**, through 6
  sections: the Abandoned Streets, the Underground Subway, the Abandoned Factory, the Broken Bridge,
  the Industrial District and Reactor 02.

## How it plays
1. **Intro:** the story of Sector 7, then Duolc meets the Rootline team: Mira (the leader),
   Bronn and Kai. Talk to them again any time for hints.
2. **1st Reactor, Upper Sector 7:** fight past the guards into the big hall. Open **3 valves**:
   one in the west room, one in the east room, and one on a platform in the middle of a glowing
   energy pit. Each valve you open sends in **stronger guards** (rifle guards, then heavy guards).
3. When all 3 valves are open, the **core gate** rises. Cross the catwalk and wake the reactor
   core. It turns green and starts healing the planet. Then Thepheros appears.
4. **Boss fight: Thepheros.** He swings his glaive in 3-hit combos, lunges across the room, throws
   dark energy waves, and warps away from your sword. At half health he gets faster. Beat him and
   he kneels, then escapes.
5. **Reactor restored** screen with your score, then Mission 2 begins.

**Mission 2: Across the City.** A **POWER** meter (under the score) drains the whole time. If it hits
zero the city goes dark and it is game over. Green **backup batteries** add 15%. Each section has a
job to do, and walking into the glowing rings at its exit takes you to the next one:
1. **The Abandoned Streets** (night, a dark skyline with only a few lit windows): find the FIRE
   materia and the **key**, then unlock the **maintenance gate**. Malfunctioning **security robots**
   are fast, dodge a lot, and sometimes freeze up and spark.
2. **The Underground Subway:** pitch black. Turn on the **emergency lights** at the end of the
   platform, cross the tracks on the walkways, then use the **exit controls** (they need the lights).
3. **The Abandoned Factory:** start the **conveyor belt**, which carries a spare **power cell** to
   you. Put it in the machine, then solve the **lever puzzle**: light all 3 lamps, but each lever
   also flips the lamps next to it.
4. **The Broken Bridge:** use the **bridge controls** to swing the drawbridge down, then cross a
   **construction zone** where beams and rocks fall. Shadows on the ground warn you where.
5. **The Industrial District:** find the reactor complex entrance. The reactor's **security system
   is still active**: **boss fight with the Security Sentinel**, a walking tank that stomps when
   you are close and fires cannon volleys when you are far.
6. **Reactor 02:** fight guards and robots, open 3 valves to build the reactor back up, and wake the
   core. The city's power comes back on (the meter stops). Then **boss fight: Thepheros again**,
   stronger and faster than before.

Progress is saved at the start of each Mission 2 section, so the title screen offers **CONTINUE**.

**Find 4 materia** (+10 each): BOLT (a lightning shot), CURE (heals), GALE (a blast that hits
everyone around you) and FIRE (a fireball that explodes and sets enemies on fire). They glow in the
sword's 4 slots (FIRE glows gold). Defeated enemies give **AP**, which you
spend in the menu on sword upgrades: POWER, REACH and MAGIC.

**Controls (as Charlotte listed them)**

| Button | Keyboard | What it does |
|---|---|---|
| D-pad | Arrow keys | Up/down walk, left/right turn, move menu cursors |
| ○ Circle | Z | Attack with the sword, talk, use valves, switches and levers, confirm |
| × Cross | X | Hold while moving to run, cancel |
| × then ○ | X + Z | While running: **dash attack** |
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
- **Dash attack = run, then ○.** The PlayStation pad has no spare button, and a dash feels natural
  while running. Duolc can't be hurt during the dash.
- **Dodging:** each enemy type has its own dodge chance. Guards sometimes jump aside (you see
  "MISS"), heavy guards rarely do, and robots dodge the most. They can sidestep spells too.
- **Bosses:** Charlotte asked for boss fights between levels, so there are three: Thepheros after
  the 1st Reactor, the Security Sentinel in the Industrial District (her "security system is still
  active"), and Thepheros again in Reactor 02. A boss is worth +10 like any enemy, plus a lot of AP.
  If you fall in a boss fight you start again at the checkpoint and the boss gets full health back.
- **Thepheros escapes instead of dying,** so he can come back at more reactors ("multiple
  recurrences"). Beating him in the final level is still Charlotte's win condition.
- **The power meter** lasts 14 minutes and pauses during talking and menus. Running out shows a
  "the city went dark" game over. CONTINUE starts you at the checkpoint with at least 50% power.
- **Section 1 gives you FIRE.** Kai hid the FIRE materia on the main road so every player gets it.
- **Reactor 02 replaces "2nd reactor, plate four"** from the first pitch, because the update
  describes the second reactor across the city.
- **Original art for every place.** Charlotte's update had reference photos from other games and real
  places. They were used only for the mood (dark city, flooded subway, rusty factory, broken
  bridge). Every model and texture is drawn in code.
- **Two new songs** (a tense city theme and a fast boss theme) and new sounds (dash, fire, robot
  sparks, falling debris, an alarm).
- **More can be added easily:** `ENEMY_TYPES` for enemies, `LEVELS` for levels (each section is one
  entry), and `SONGS` and `sfx()` for sound.

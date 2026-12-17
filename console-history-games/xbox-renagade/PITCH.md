# RENAGADE

**Student:** Wyatt A.  **Console:** original Xbox (2001)  **Genre:** first-person zombie shooter

## The pitch (cleaned up)
Zach, an average guy with brown hair, lives in Pennsylvania when the zombie outbreak hits. His
sister Sarah (blonde hair, blue eyes, blue sweatshirt) is trapped in Boston. Zach fights, drives
and scavenges his way across one big connected world to save her. The world gets harder the
farther he goes.

- **Zombies:** dark green skin with glowing green veins and torn, scrappy clothes, in 30 different
  looks. Three kinds:
  - **Standard:** as tall as Zach, walks about as fast as he walks.
  - **Mini:** a third of his height, runs as fast as he sprints, and has less health.
  - **Mega:** walks at his walking speed, with more health and more damage.
- **Final boss:** a giant zombie in Boston, then an emotional reunion with Sarah.
- **Vehicles:** car, SUV, motorcycle, four-wheeler, semi truck.
- **Survivors** help Zach along the way, and some join him and fight.
- **Weapons:** pistol, shotgun, rifle. **Supplies:** med kits and ammo boxes.
- **Health** out of 100, and **sprint stamina** that recharges.
- When Zach is hit, the screen edges turn red and his ears ring.
- **Game over:** an all-red screen with black text and no music.
- **Checkpoints:** if you die, you go back to the last checkpoint and lose the supplies you picked
  up since then.
- **Title menu:** PLAY / SAVE / LOAD FILE, and saving really works.
- **Music:** a dreary minor-key track, with boss music. No music at night.
- No points system. Keyboard controls like Fortnite, plus a console controller layout.

## How it plays
1. **Pennsylvania town** (morning): start in Zach's house, grab the pistol, and meet Marcus at
   the gas station. He gets a car running.
2. **Countryside** (afternoon): the road bridge is out. Cross the old farm bridge to the Miller
   farm. Rosa heals you, and Dale gives you a shotgun and joins you. Take the four-wheeler or the
   motorcycle.
3. **Night roads** (night, no music, use your flashlight): Dale leaves to guard the farm.
4. **Fort Hope settlement:** Tess has the rifle and joins you. Find the semi truck keys in the
   depot office.
5. **River bridge:** ram the barricade with the semi truck. Nothing else is strong enough.
6. **Boston** (stormy morning): a city grid with blocked streets. Lou joins you with a shotgun.
7. **Harbor Plaza:** fight the Hollow Titan. Make it charge into a wall, then hit it while it is
   stunned. It calls in mini zombies when it gets hurt.
8. **The Old Hall:** Sarah is inside. The game ends with the reunion and the credits.

**Keyboard and mouse:** WASD move, mouse look, left click shoot, right click aim, Shift sprint,
Space jump, R reload, E use / talk / get in, 1-2-3 or the mouse wheel to change weapons, Q or H
med kit, F flashlight, Esc pause.

**Xbox controller:** left stick move, right stick look, RT shoot, LT aim, A jump, X reload / use,
Y swap weapon, B or LB med kit, RB flashlight, click the left stick to sprint, Start to pause. Driving uses RT for gas
and LT for brake.

Phones and tablets get on-screen buttons.

## Console limits we kept
- **640 × 480 picture**, like most Xbox games, scaled up to fit the screen. Settings has a
  720p option, because a few Xbox games ran in 720p.
- **Xbox-style graphics:** shiny, bumpy surfaces from bump maps (the Xbox's big graphics
  trick), glowing veins, dynamic lights from lamps, headlights and fires, plus fog.
- **Hard-drive saves:** the Xbox was the first console with a built-in hard drive, so SAVE and
  LOAD FILE work with no memory card. Here the save goes into the browser's storage.
- **Controller:** the layout follows the Xbox controller (two sticks, A B X Y, analog triggers),
  and a picture of it is on the CONTROLS screen.
- An **ABOUT THE XBOX** screen shows facts from Wyatt's research.

## Choices Claude made
- **Browser instead of Unreal Engine.** Wyatt's prompt asked for Unreal, but the game had to run
  on the class website so everyone can play. It is built with three.js (a 3D library for the
  browser). The people, zombies, vehicles and guns were modeled in Blender.
- **Names:** the boss is called "the Hollow Titan", and the survivors are named Marcus, Rosa,
  Dale, Tess and Lou.
- **Route:** the world is Pennsylvania → countryside → farm → night roads → Fort Hope → river →
  Boston → Harbor Plaza. The time of day changes as you travel, so there is a real night with no
  music.
- **Music:** the game uses its own four-track soundtrack (in `music/`): Main Menu on the title
  screen, Exploring by day, Combat (it crossfades in while zombies chase you), and Boss Theme in
  the boss fight. Night and the game-over screen are silent, as Wyatt asked.
- **Vehicles:** all five are here. The semi truck is the only vehicle that can smash the
  river barricade, so every vehicle has a job. A school bus wreck is also used as scenery.
- **Health:** health does not come back on its own. Use med kits or let Rosa heal you.

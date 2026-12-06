# Xeno Swarm

An alien-themed **crowd-runner / gate-multiplier** game for phones (Android APK) and the web.
Play on the web: open `xeno-swarm/game/index.html` through the site.

## What kind of game this is (research)

The ads in the screenshots (*Survival Refuge*, *Last Throne*, *Top Lords*) all show the same
"hyper-casual crowd" formula, made popular by games like **Count Masters**, **Mob Control**,
**Crowd Runners** and the mini-games in the ads for **Last War / Top War**:

| Ingredient | What happens |
|---|---|
| A crowd you steer | Drag left/right. The crowd runs forward on its own. The number above it is your army. |
| Math gates | Blue gates help (`+12`, `×2`), red gates hurt (`−8`, `÷3`). Choosing the right lane is the core decision. |
| Shoot to upgrade | (Survival Refuge ad) your shots raise a gate's number or break a barrel that has a number on it. |
| Enemy crowd | A big red army. When the crowds meet, they cancel out one-for-one. The bigger number wins. |
| Castle / boss | (Last Throne ad) a fortress with HP. Your leftover crowd has to beat its number. |
| Cannon mode | (Top Lords / Mob Control ad) a cannon at the bottom fires units up through moving `×` gates into a huge enemy army. |
| Progression | Coins after each level → upgrades (start size, fire rate) and skins. Levels get longer and harder. |

A known problem with these ads: the real game often isn't what the ad shows. **Xeno Swarm actually
plays the way those ads look**: you get both the shooting runner *and* the cannon mode.

## What Xeno Swarm adds

* **Look based on the logo** (`game/logo.webp`): the swarm is made of purple armoured insect aliens
  with four glowing lime eyes, bone tusks, brow horns and segmented antennae. Enemies are silver Mechs
  with red visors. Menus, gates and the HUD use the logo's purple, lime and silver colours.
  Giant Xeno idols and glowing crystals line the space highway.
* **150 levels in 15 worlds:** Nebula Gate, Toxic Moon, Crimson Dunes, Frost Rings, Crystal Abyss, Iron Foundry,
  Solar Forge, Shadow Rift, Storm Giant, Coral Tides, Magma Core, Spore Jungle, Neon Grid, Quantum Void and Mech Homeworld. Each world has its own sky and colours, plus a
  favourite trap. Level 5 of every world is a mini-boss and level 10 is the world boss. A **Galaxy Map** lets you
  replay any unlocked level and earn **1–3 stars**. After level 150, endless mode keeps going.
* **Two modes in one campaign:**
  * **Swarm Run** (most levels): steer, pick gates, and your swarm **shoots automatically**. Every hit on a gate
    adds +1; enough hits turn `÷2` into `×2`.
  * **Saucer Siege** (every 3rd level): slide your flying saucer and **hold** to drop aliens through
    moving gates. Every 18th drop is a big **Brute** alien. Mechs that get past you cost shield hearts.
  * **Boss levels** (every 5th level) rotate through 5 bosses, and level 100 has a final boss. A BOSS card explains each one, and a boss health bar shows at the top:
    * **Plasma Citadel:** lobs plasma bombs. Pink circles warn you where they'll land.
    * **Titan Walker:** a giant robot that stomps toward you. Its shockwaves roll down the road, and you steer through the green gap in each one.
    * **Hive Carrier:** a mothership that keeps launching drone swarms.
    * **Laser Overlord:** a tower with a giant eye. A glowing red lane shows where the laser will hit, so you move to the safe side. From level 40 it also aims at the center or both edges.
    * **Dome Fortress:** a force dome blocks your shots and weakens your attack. Shoot both side pylons to drop it.
    * **Mech Emperor** (level 150, the final level): a golden crowned Titan that uses stomps, drones and plasma bombs.
* **Music:** a synthesized soundtrack, made in code with no audio files. There are separate tracks for the menu, Swarm Run,
  Saucer Siege and Boss levels, and every world plays them in its own key with its own melody. It has an on/off button (🎵) next to the sound button.
* **Enemy roster** (a NEW ENEMY card explains each one the first time it shows up):
  * **Mech Grunts** (level 2+): the basic silver robots.
  * **Tank Mechs** (level 4+): huge; each counts as 6 Mechs.
  * **Strike Drones** (level 7+): they hover, then dive into your swarm. Shoot them down.
  * **Shield Troopers** (level 11+): an energy wall blocks your shots until you blast it down.
  * **Bomber Bots** (level 16+): they walk up and explode, and one blast sets off the bombers next to it.
  * **Laser Turrets** (level 22+): a red line shows where the beam will fire. Dodge it, or steer under the turret and shoot it.
  * In Saucer Siege, drones, shield troopers and bombers join the robot waves.
* **Crystal pods:** shoot them open for +aliens or a power-up. If you run into one, you lose aliens. New power-ups unlock as you go:
  * ⚡ Rapid Fire, 🔱 Triple Shot, 💥 Power ×2 (from the start)
  * 🫧 **Bubble Shield** (level 3+): traps and enemy attacks can't hurt you for 7 s.
  * ❄️ **Freeze** (level 6+): traps, enemies and boss attacks stop for 6 s.
  * 🦖 **Mega Swarm** (level 9+): giant aliens that do double damage in fights.
  * 🎯 **Homing Shots** (level 13+): your shots chase drones, bombers, turrets and pylons.
  * 🧬 **Clone Ray** (level 17+): your next good gate counts double.
  * ☢️ **Nuke** (level 25+): blasts every enemy nearby, cuts robot squads in half and hurts the boss.
* **Siege power pods:** in Saucer Siege, a crystal pod appears on the field every few seconds. Drop aliens on it to crack it open for
  ⚡ Rapid Drop, 🦍 Brute Squad (the next 5 drops are Brutes), ❄️ Freeze, 💚 +1 Shield heart, or ☢️ Nuke (level 25+).
* **Hazards:** spinning laser bars, sliding saw blades, acid pools, and laser walls that switch sides.
* **Mystery `?` gates:** a gamble that usually pays off.
* **Upgrades:** Bigger Swarm, Blaster Speed, Blaster Power and Space Loot. There are also **15 Xeno skins**:
  Void Xeno, Toxic Hive, Blood Moon, Frost Brood, Golden Queen, Shadow Stalker, Chrome Swarm, Ember Wraith (glowing),
  Deep Leviathan, Spore Mother (two-tone), Neon Phantom (two-tone) and Ruby Empress (glowing) cost coins. Three more
  are earned by conquering worlds: Mech Hunter (5 worlds), Galaxy Swarm (10 worlds, shimmering) and Rainbow Hive (all 15, rainbow).
* Endless levels built from the level number, so the same level always has the same layout. Phone vibration, synth sound effects,
  and saves on the phone.

## Files

* `game/`: the whole game (HTML + `js/main.js`, with three.js in `game/vendor`). No internet needed.
* `mobile/`: the Capacitor wrapper that turns `game/` into an Android app.
* `.github/workflows/xeno-swarm-android.yml` builds **XenoSwarm.apk** on GitHub Actions.
  Download it from the run's **Artifacts** section and install it on the phone. You may need to allow
  "install unknown apps". Each new build installs over the old one and keeps your progress, because it is always signed with
  `mobile/debug.keystore`.

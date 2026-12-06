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

* **Alien theme:** a swarm of one-eyed green aliens invades the robot planets. The enemies are red Mechs,
  and each level ends at a Mech Citadel. The highway floats in space, with golden alien statues, crystal islands and ringed planets.
* **Two modes in one campaign:**
  * **Swarm Run** (most levels): steer, pick gates, and your swarm **shoots automatically**. Every hit on a gate
    adds +1; enough hits turn `÷2` into `×2`.
  * **Saucer Siege** (every 3rd level): slide your flying saucer and **hold** to drop aliens through
    moving gates. Every 18th drop is a big **Brute** alien. Mechs that get past you cost shield hearts.
  * **Boss Citadels** (every 5th level): the citadel lobs plasma bombs. Pink circles warn you where they'll land, so you can dodge.
* **Crystal pods:** shoot them open for **+aliens, Rapid Fire, Triple Shot or Power ×2**. If you run into one,
  you lose aliens.
* **Hazards:** spinning laser bars, sliding saw blades, acid pools, and laser walls that switch sides.
* **Mystery `?` gates:** a gamble that usually pays off.
* **Upgrades:** Bigger Swarm, Blaster Speed, Blaster Power and Space Loot. There are also **7 skins**.
* Endless levels built from the level number, so the same level always has the same layout. Phone vibration, synth sound effects,
  and saves on the phone.

## Files

* `game/`: the whole game (HTML + `js/main.js`, with three.js in `game/vendor`). No internet needed.
* `mobile/`: the Capacitor wrapper that turns `game/` into an Android app.
* `.github/workflows/xeno-swarm-android.yml` builds **XenoSwarm.apk** on GitHub Actions.
  Download it from the run's **Artifacts** section and install it on the phone. You may need to allow
  "install unknown apps". Each new build installs over the old one and keeps your progress, because it is always signed with
  `mobile/debug.keystore`.

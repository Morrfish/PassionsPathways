# Monster Canyon

A soldier holds a canyon pass against a monster horde. The soldier shoots automatically while you drag left and right to choose what to shoot.

## Where the ideas came from (research)

It mixes the best parts of the "horde" ads and games:

| Idea | Seen in | In Monster Canyon |
|---|---|---|
| A huge red horde pouring down a winding canyon toward you | *Top Lords*, *Mob Control* ads | Grubs, Imps, Bats and Ogres flow down the canyon in packs |
| A shooter at the bottom with a gun that gets better | *Gun Head Run*, *Gun Run 3D*, *Last War* mini-game | 8 guns: Pistol → Twin Pistols → SMG → Shotgun → Assault Rifle → Minigun → Plasma Rifle → Rail Cannon |
| Numbered crates you shoot to win prizes | *Top Lords*, *Mob Control* | Crates give GUN UP, fire rate, damage, an ally soldier or a heart |
| ×2 / ×3 gates that multiply your shots | *Mob Control*, *Count Masters* | Blue gates (×2, ×3, POWER). Red ÷2 gates flip to ×2 if you shoot them enough |
| Gates that multiply the **enemy** horde | *Mob Control* ad (purple ×3, ×4 gates) | Purple horde gates copy every monster that walks through. Shoot them down first |
| A frozen hero on a pedestal you shoot free | *Last Throne* ad | Rescue pedestals (ice block or cage): Crossbow Knight, Minigun Bot or Big Cannon join you on the wall |
| A giant boss with a big HP number | *Mob Control* skeleton ad | Every 5th level: Bone Colossus, Frost Giant, Swamp King, Magma Bones, Crystal Titan, Skeleton Emperor, Sandstone Golem, Ghost Bones, Storm Titan, Canyon King |
| Coins → permanent upgrades | all of them | The Armory: damage, fire rate, sandbag hearts, coin finder, starting gun, squad |

A common complaint about these ads is that the real game doesn't play like the ad. This one does.

## Content

- **50 levels in 10 worlds** (Dusty Canyon, Frost Gorge, Toxic Bayou, Lava Rift, Crystal Depths, Doom Fortress, Redrock River, Haunted Hollow, Thunder Peaks, Monster Kingdom), then **Endless**.
- **Monsters** (each one gets a "NEW MONSTER!" banner the first time it shows up, and a page in the Monster Book):
  Grub, Imp (fast), Ogre (tough), Bat (flies), Spider (zig-zags, level 8), Slime (splits into 2 Slimelets, level 12), Ghost (fades so bullets pass through, level 17), Shieldback (shield blocks most damage except piercing and cannon blasts, level 22), Rock Golem (crumbles into 4 Grubs, level 27).
- **Giant bosses** every 5th level. The final boss at level 50 is the **Canyon King**, the horned monster from the logo.
- The logo (`img/logo.webp`) is on the main menu; the app icon and splash screen are made from it.
- 1–3 stars per level (lose no hearts for 3 stars). Progress saves in the browser.
- Settings has sound, screen shake, and a cheat code box (the code is `CHEAT_CODE` near the top of `js/game.js`).

Controls: drag (touch or mouse), or A/D or the arrow keys. P or Esc pauses.

Files: `index.html` (screens and HUD), `js/game.js` (the whole game), `js/three.min.js` (three.js r149, MIT). Add `?debug` to the URL to expose `window.__mc` for testing.

## Android app

`mobile/` wraps the game with Capacitor. `.github/workflows/monster-canyon-android.yml` builds it whenever `monster-canyon/` changes and publishes it to https://github.com/Morrfish/PassionsPathways/releases/download/monster-canyon-apk/MonsterCanyon.apk. It's signed with `mobile/debug.keystore` (a test key) so each new build installs over the last one and keeps progress.

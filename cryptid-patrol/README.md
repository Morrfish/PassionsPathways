# Cryptid Patrol

Lead a squad of cryptid hunters down a haunted forest road. The squad runs forward and shoots by itself. You drag left and right to pick a lane.

## Where the idea came from

It's built like the lane-runner squad shooters in the ads (soldiers vs. a zombie horde). The zombies are swapped for cryptids, and everything is original: its own name, characters, models, music and levels.

| Idea from the genre | In Cryptid Patrol |
|---|---|
| A crowd of soldiers that runs and shoots by itself | Hunters in orange vests and ranger hats. The number over the squad is how many you have |
| Side-by-side gates (+10, −999, ×10) | Green `+` gates, red `−` gates and gold `×` gates. Shooting a gate raises its number, so red gates can turn green. Red `÷2` gates fill up a blue bar and flip to `×2` |
| A huge horde running at you | Packs of cryptids (up to 180 in one pack). Each one that reaches you knocks out hunters |
| Stacks with HP numbers (tire stacks) | Log stacks: shoot them down or lose hunters when you crash into them |
| Barrels that upgrade your gun | Supply crates: each one raises your gun one level |
| Containment pods | Cages: shoot them open to free extra hunters |
| A giant boss every few levels | A cryptid boss every 5th level, with attacks you have to dodge |
| Damage / Fire Rate / Revenue upgrades | Damage, Fire Rate, Revenue and Squad (more starting hunters) |
| Lock your weapon | After a win you can lock the gun you finished with, so you start the next level with it |
| Endless mode, daily tasks, daily gift | All three. No ads, no purchases and no lives |

## Content

- **Guns (8):** Flare Pistol → Revolver → Hunting Rifle (bullets go through 1 enemy) → Pump Shotgun (3 pellets) → Crossbow (bullets go through 3) → Tranq SMG → Silver Minigun → Lantern Cannon (splash damage).
- **Cryptids** (a NEW CRYPTID card shows each one the first time it appears): Chupacabra (level 1), Jackalope (level 3, very fast), Skunk Ape (level 6, tough, knocks out 4 hunters), Mothling (level 9, flies), Nightcrawler (level 13, weaves), Frogman (level 18, hops across lanes).
- **10 worlds, 10 bosses** (one boss every 5 levels, then they repeat and get stronger):
  Whispering Pines / **Bigfoot** · Moth Hollow / **Mothman** · Pine Barrens / **The Jersey Devil** · Frostbite Ridge / **Wendigo** · Glacier Pass / **Yeti** ·
  Flatwoods Hills / **Flatwoods Monster** · Dover Lanes / **Dover Demon** · Thunder Mesa / **Thunderbird** · Misty Loch / **Loch Serpent** · Sasquatch Summit / **Sasquatch Sovereign**.
- **Boss attacks:** ground slam (a red half of the road: move to the other side), boulders or fireballs (red circles), a dive or beam down one lane (red strip), and calling helpers.
- **Level types:** 2 lanes, 3 lanes, sliding gates, and fences that make you commit to one side.
- **Finish line:** in levels without a boss, bonus walls (×1.2 up to ×6) multiply your coins. Shoot them or crash through them with your squad.
- **Endless Mode** unlocks after level 6. Coins at 250, 500, 1000, 2000 and 4000 m.
- **Field Guide** (home screen): a page for every cryptid and boss you've met.
- The logo (`img/logo.webp`) is on the home screen, and the app icon and splash screen are made from it.
- Music and sound effects are made in code (no audio files). Progress saves in the browser.

Controls: drag (touch or mouse), or A/D or the arrow keys. P or Esc pauses.

## Files

- `index.html`: screens and HUD. `js/game.js`: the whole game. `js/three.min.js`: three.js r149 (MIT).
- `js/models.js`: every 3D model, made in **Blender** by `tools/build_models.py`.
  Run `blender -b -P cryptid-patrol/tools/build_models.py -- cryptid-patrol --renders` to rebuild the models and the Field Guide portraits in `img/guide/`.
- Add `?debug` to the URL to expose `window.__cp` for testing.

## Android app

`mobile/` wraps the game with Capacitor. `.github/workflows/cryptid-patrol-android.yml` builds it whenever `cryptid-patrol/` changes and publishes it to
https://github.com/Morrfish/PassionsPathways/releases/download/cryptid-patrol-apk/CryptidPatrol.apk.
It's signed with `mobile/debug.keystore` (a test key), so each new build installs over the last one and keeps your progress.

# Hearthguard

A ride-and-build defense game across five worlds. Ride your steed through snow, spring meadows, autumn woods, desert dunes and a volcano, fight the Red Raiders marching on your lodge, scoop up the gold they drop, and pour it into build spots to raise towers.

- **25 battles in 5 worlds** (5 per world), 10 rounds in the first battle up to 30 in the last, 1–3 stars each. 9 maps are hand-made; the other 16 are generated (same map every time) by `genLevel` in `js/game.js`:
  - ❄️ Frostfall Valley: Snowy Hollow, Frozen Fork
  - 🌸 Blossom Fields: Blossom Meadow, Rainbow Bridge Fields
  - 🍂 Amberwood Forest: Pumpkin Hollow, Maple Crossroads
  - 🌵 Sunscorch Sands: Sunscorch Dunes, Oasis Gate
  - 🌋 Emberpeak: the finale, with two Raider Kings
- Each world has its own ground, road, trees, rocks, weather (snow, petals, leaves, blowing sand, rising embers), decorations, landmark and lodge colors
- **Endless Storm** unlocks after the last battle and picks a random world each run
- **Every build spot offers a choice of 2 buildings**: Ballista Tower, a Catapult and a slowing Spire that change with the world (snowballs and Frost Spire in winter, water balloons and Vine Spire in spring, pumpkins and Web Spire in autumn, boulders and Sandstorm Spire in the desert, lava rocks and Obsidian Spire at the volcano), Guard Hall (guards block the road), Gold Mine (makes coins), Firework Cannon
- **Locked spots** clear ice, brambles, fallen logs, sand dunes or lava rock and open new build spots
- **Upgrades**: stand beside a tower to pour coins in (up to level 3)
- **Enemies**: footmen, runners, shield bearers (armored, weak to splash), battering rams (ignore the hero), and the Raider King boss
- **Hero**: auto-attacks, Charge dash (Space / button), falls and respawns at the lodge
- **Stars buy permanent upgrades** (up to 5 levels each) (hero might, speed, coin magnet, starting coins, tower damage, lodge walls); progress saves in the browser

**Cheat code:** type `HEARTHFIRE` in Settings ⚙️ to show switches for unlimited gold, unlimited health, all upgrades, and unlocking every battle. The code is `CHEAT_CODE` near the top of `js/game.js`.

Controls: drag anywhere (touch joystick) or WASD/arrows. Space = Charge, Enter = send the wave early for bonus coins, Esc = pause, 1/2 = pick a building.

Files: `index.html` (UI), `js/game.js` (the whole game), `js/three.min.js` (three.js r149, MIT). Add `?debug` to the URL to expose `window.__ff` for testing.

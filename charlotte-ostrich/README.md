# Charlotte the Ostrich

A 3D cloud-hopping game in the style of Frogger. Charlotte the Ostrich has always wanted to fly, so she hops across the clouds to reach the **Macaroni Penguin**, the god-like sky spirit who can give her the power of flight. Open `index.html` through the site (it must be served over http). No install, no accounts.

## How it plays
- **Arrow keys / WASD** hop forward, back, left and right. On phones and tablets: tap to hop forward, swipe, or use the on-screen arrows.
- **1** uses Slow-Mo Sand, **2** uses Rocket Hop, **P** pauses, **M** toggles sound.
- Every level is a strip of cloud lanes:
  - **Safe clouds** (white): rest here. Reaching one sets your checkpoint.
  - **Flight lanes** (colored runways): birds, planes and other flying things zoom across.
  - **Drifting clouds** (open sky): hop on the moving clouds and ride them. Miss one, or ride it off the edge, and you fall.
  - **Wind lanes** (arrows): the breeze pushes you sideways.
  - **Storm clouds** (dark): lightning strikes where the cloud glows yellow.
  - **Poof clouds** (pink): they blink, then vanish for a moment. Neighbouring clouds take turns, so there is always a way across.
- Collect **pink feathers** (1) and **gold feathers** (5). At the end of each level, spend them at the **Dodo Dollar Store**, run by the mythical Dodo.
- 3 eggs (lives) to start. Out of eggs: retry the level. Progress is saved at every store visit, so **Continue** on the title screen picks up there.

## Levels (15, each faster and busier)
1. Cotton Candy Clouds: sparrows, pigeons, seagulls, paper airplanes
2. Breezy Heights: crows, geese squadrons, propeller planes, plus drifting clouds
3. Balloon Bay: weather balloons, hot air balloons, eagles
4. Flamingo Falls: flamingos, pelicans, kites, butterflies, plus poof clouds
5. Jet Stream Junction: jets, helicopters, drones, hang gliders, plus wind lanes
6. Hummingbird Haven: hummingbirds (they zip and stop), parrots, bee swarms
7. Thunderhead Heights: blimps, skydivers, plus storm clouds with lightning
8. Lantern Sunset: sky lanterns, bats, owls, hot air balloons
9. Starlight Stratosphere (night): UFOs, owls, bats, satellites
10. Sky Show Spectacular: fighter jet squadrons, stunt biplanes, skydivers
11. Myth Mist: dragons, griffins, phoenixes
12. Witching Winds: witches on broomsticks, flying carpets, pegasi
13. Orbit Outpost (space): satellites, space shuttles, comets, rockets
14. Thunderbird Peak: thunderbirds, dragons, pegasi, phoenixes
15. Macaroni's Heaven: a bit of everything, ending at the Macaroni Penguin's golden throne

## Dodo Dollar Store
| Item | Price | What it does |
|---|---|---|
| 🥚 Extra Egg | 25 | +1 life |
| 🛡️ Bubble Shield | 12 | Blocks one crash or lightning strike (first one is free) |
| ☁️ Cloud Boots | 15 | A magic cloud catches you if you fall |
| ⏳ Slow-Mo Sand | 12 | Press 1: the sky slows down for 6 seconds |
| 🚀 Rocket Hop | 10 | Press 2: leap 3 clouds forward over anything |
| 🧲 Feather Magnet | 10 | Next level only: grab feathers from far away |
| ✨ Double Feathers | 18 | Next level only: feathers count twice |

## Editing
- Levels, hazards per level, sky colors, store items and prices, and the Dodo's lines are at the top of `js/game.js` (`LEVELS`, `THEMES`, `ITEMS`, `DODO`).
- All 3D models are built from simple shapes: Charlotte, the Dodo, the Macaroni Penguin and the first flyers in `js/models.js`; the flyers added for levels 4-15 in `js/models2.js`. Hazard size, speed and height are in `HAZARDS` at the bottom of each file. Everything that moves gets a dark cartoon outline (`outline()` in `models.js`) so it stands out against the clouds.
- `ui/logo.webp` is the title logo; `ui/favicon.png` is cropped from it.
- **Test mode:** add `?test` to the link for 500 feathers. With `?test&level=12`, "Skip story" starts at level 12.

Three.js (MIT, `js/three.min.js`) draws the 3D.

## Android app
- **Download:** https://github.com/morrfish/passionspathways/releases/download/charlotte-ostrich-apk/CharlotteOstrich.apk. Open it on an Android phone or tablet. The first time, Android asks to allow installing apps from your browser or Files app.
- `mobile/` wraps the game in a [Capacitor](https://capacitorjs.com) app (`mobile/copy-app.js` copies `index.html`, `js/` and `ui/` into it). The icon and splash screen are in `mobile/assets/`.
- `.github/workflows/charlotte-ostrich-android.yml` builds the APK on every push to `charlotte-ostrich/` and publishes it to the `charlotte-ostrich-apk` release, replacing the last one.
- It is signed with `mobile/debug.keystore` (a test key, not a Play Store key), so each new build installs over the last one and keeps the saved game. Don't replace that file, or phones will refuse the update.
- In the app the back button pauses the game, and the game pauses when you switch apps.

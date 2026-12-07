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
- Collect **pink feathers** (1) and **gold feathers** (5). At the end of each level, spend them at the **Dodo Dollar Store**, run by the mythical Dodo.
- 3 eggs (lives) to start. Out of eggs: retry the level. Progress is saved at every store visit, so **Continue** on the title screen picks up there.

## Levels (they get faster and busier)
1. Cotton Candy Clouds: sparrows, pigeons, seagulls, paper airplanes
2. Breezy Heights: crows, geese squadrons, propeller planes, plus drifting clouds
3. Balloon Bay: weather balloons, hot air balloons, eagles
4. Jet Stream Junction: jets, helicopters, drones, plus wind lanes
5. Thunderhead Heights: blimps, plus storm clouds with lightning
6. Starlight Stratosphere (night): UFOs, owls, bats, satellites
7. Myth Mist: dragons, griffins, phoenixes
8. Macaroni's Heaven: everything, including rockets, ending at the Macaroni Penguin's golden throne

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
- All 3D models (Charlotte, the Dodo, the Macaroni Penguin, and every hazard) are built from simple shapes in `js/models.js`. Hazard size, speed and height are in `HAZARDS` at the bottom.
- `ui/logo.webp` is the title logo; `ui/favicon.png` is cropped from it.
- **Test mode:** add `?test` to the link for 500 feathers. With `?test&level=5`, "Skip story" starts at level 5.

Three.js (MIT, `js/three.min.js`) draws the 3D.

# Power Surge: Sucked Into the Screen

A first-person shooter through the history of video games. Lightning hits Dex's TV while every console he owns is plugged into it, and he gets pulled inside. To get home he has to fight through seven console eras, oldest to newest, and beat the Glitch King.

| Level | Era | Kind of game | Weapon found there |
|---|---|---|---|
| 1 | 1977, the Woodgrain Age | one-screen arcade shooter | Pixel Blaster |
| 2 | 1985, the 8-Bit Kingdom | platformer | Ember Flinger |
| 3 | 1991, the 16-Bit Realm | fantasy RPG (key, door, boss) | Hero's Blade |
| 4 | 1996, the Polygon Age | 3D collect-a-thon | Poly Scattergun |
| 5 | 2005, the HD Era | sci-fi shooter with a recharging shield | Plasma Rifle |
| 6 | 2017, the Online Era | battle royale with a closing storm | Boom Launcher |
| 7 | 20XX, the Virtual Frontier | VR arena and the final boss | Photon Gauntlets |

Every weapon stays with you for the rest of the game.

## Files

- `index.html`: the page, menus and HUD
- `js/levels.js`: eras, weapons, enemies and level layouts (edit numbers here to tune the game)
- `js/art.js`: all pictures, drawn in code and squashed down to each era's pixel size
- `js/audio.js`: sound effects and music
- `js/cutscenes.js`: the story scenes and their text
- `js/game.js`: the engine
- `js/three.min.js`: three.js (MIT licence, see `three.LICENSE.txt`)

There are no image or sound files. When you change a script, bump its `?v=` number in `index.html`.

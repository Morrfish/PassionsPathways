# Elephantman Destroys the World

A 3D smash-'em-up that runs in the browser (Three.js, no install). Open `index.html`.

You are Elephantman: a green giant fused to an elephant's body by a Jumbo-Gamma meteor. Smash
buildings until their health bars run out, throw cars, crush them into Car Fists, and take on
the police, the army and casino billionaire Ace Malone across six levels.

## Levels
1. Hometown Havoc (Millbrook): smash 12 buildings. Tutorial.
2. Bigger Games, Higher Stakes (The Neon Strip): wreck Ace Malone's 5 casinos. Car Fists unlock.
3. Concrete Jungle (Metro City): boss BULLDOZER Mega-Tank. Trumpet Roar unlocks.
4. Neon Thunder (Neo Harbor): boss KAIJU-BUSTER Mech (jump over its stomp shockwave). JUMBO RAGE unlocks.
5. Sky Hornet (Port Lumière): boss SKY HORNET gunship (throw cars, leap and punch when it swoops).
6. All In (Ace's Island): final boss ACE MALONE in the TITAN.

## Controls
| Move | Keyboard / mouse | Xbox controller |
|---|---|---|
| Move | WASD | Left stick |
| Camera | Mouse (click to lock) or arrow keys | Right stick |
| Smash Punch | Click / J | X |
| Leap, Ground Pound (press again in air), Ear Glide (hold) | Space | A |
| Trunk Grab / Throw | E | B |
| Stampede Charge | Shift (hold) | RB |
| Car Fists | F | Y |
| Trumpet Roar | R | LB |
| JUMBO RAGE | Q | RT |
| Pause / Mute | P / M | Start |

## Systems
- Buildings have health bars; hits leave cracks, damage darkens them, turns their window lights off, and sets them smoking and on fire, then they collapse into rubble.
- Wanted stars rise as you smash: police, then SWAT, army trucks, tanks and helicopters.
- Pickups: peanuts (health), green crystals (Rage), poker chips (Smash Bucks), scrap crates (Car Fists).
- Civilians walk the sidewalks and run screaming (and dive out of the way) when Elephantman comes near; they never get hurt.
- 3 bonus challenges per level (combos, Car Fist hits, thrown-car hits, roar stuns, ground pounds, toppling lamps and trees, scaring people, time and damage goals) that pay Smash Bucks and are saved per level.
- Combo multiplier for smashing quickly. Smash Bucks buy 8 upgrades between levels. Progress saves in the browser.

## Files
- `js/data.js`: levels, story text, moves and upgrades (edit this to add levels or change the story).
- `js/hero.js`: the Elephantman 3D model, simplified to about 62,000 triangles with its textures, plus a skeleton and skin weights computed for it (legs, tail, 9-part trunk, waist, head and arms). If it is missing, the game uses the built-in model.
- `js/models.js`: all 3D models, built from shapes in code, including Elephantman's sculpted muscles, face, tusks and painted skin textures with a rim glow that flares in JUMBO RAGE.
- `js/world.js`: building facades (brick, concrete, glass), shops, roads, sidewalks, cloudy sky, far skyline, street lamps and trees you can knock over, floating embers.
- `js/game.js`: the game engine.
- `img/`: title screen art and the game icon.

## Windows app
`desktop/` wraps the game in Electron. The GitHub Actions workflow `Elephantman exe` builds
`Elephantman-Setup.exe` (installer with Start menu and desktop shortcuts, and an uninstaller) and
`Elephantman-Portable.exe` (runs without installing). Download them from the workflow run's
artifacts. F11 toggles full screen.

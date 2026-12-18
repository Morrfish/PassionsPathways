# Promptlands: Build With Words

A 3D block-building sandbox where players invent their own materials by describing them.
Open the Forge (F), type something like *glowing purple crystal that bounces*, and the words become a new block with its own texture and powers.

Everything runs in the browser. No accounts, no server and no AI service: the Forge is a word reader written in plain JavaScript, so it works offline and costs nothing.

## Files
- `js/materials.js` – the Forge. `PL.parsePrompt(text, variant)` reads a prompt into a `spec` (pattern, two colors, details, a stamped picture, powers). `PL.renderTile(spec, face, frame)` draws a 16x16 texture from it. Add words in `COLORS`, `THINGS`, `PROPS`, `OVERLAYS` and `STAMP_WORDS`; add looks in `PAT`.
- `js/world.js` – materials list and texture sheet, land generation, chunks, chunk meshes, colored light from glowing blocks.
- `js/game.js` – player, building, the Forge and My Blocks screens, particles, sound, saving.

- `js/creatures.js` – the creature Forge. `PL.parseCreature(text, variant)` reads a prompt into a body plan (four legs, two legs, bird, fish, snake, spider, blob, ghost), parts (wings, horns, tail...), a skin made by the material reader, and how it moves and acts. `PL.buildCreature` builds it from boxes; `PL.Mobs` runs the creatures in the world. Add animals in `ANIMALS`.

## Painting
Any block can be painted by hand in the Forge (Paint it yourself): draw, fill, pick and erase on each side. Painted sides are stored in the block's `spec.paint`. Blocks you made can be changed later from My Blocks (the pencil).

## Powers a block can have
glow, bouncy, slippery, sticky, speedy, liquid, see-through, ghost (walk through), falls, explosive, sparkle, smoke, bubbles, animated, launch, teleport, floaty, climb, vanish, music, fan, grow, tasty, scary, prickly, checkpoint, confetti, hearts, drip, flames. Players can type the words or pick them in the block designer (Design it yourself), and can paint each side or load a picture.

## Worlds
"New World" makes a random world (`PL.gen` 2 in `js/world.js`): five biomes (plains, forest, desert, snow, mystic meadow), lakes, caves with lava and ores, dungeons with treasure chests and a Monster Cage, and portal ruins that come in pairs and send you to each other. Worlds saved before this keep the classic land (`gen` 1). Liquids flow: they fall, spread a few blocks sideways, and pour into a hole when a block beside them is removed.

## Creative and Survival
Creative has every block and no danger. Survival gives hearts, sparks (the money for inventing things), a pack that only holds what you break or make, wild animals by biome, and monsters at night, underground and near Monster Cages. Getting knocked out sends you back to your checkpoint with all your things.

## Weapons
`js/weapons.js` – the weapon Forge. `PL.parseWeapon(text, variant)` reads a prompt into a sword, axe, pickaxe, hammer, spear, dagger, bow or wand with an element (fire, ice, lightning, poison, wind, magic). Weapons are also found in dungeon chests. They are kept per browser (`promptlands.gear`), not per world.

## Crafting
The Crafting Table (K) mixes two blocks. A few pairs are recipes (`RECIPES` in `js/game.js`): sand + coal = glass, log + log = planks, and so on. Any other pair makes a brand new block with the look of the first, the color of the second and the powers of both; "Try another" swaps them around. Two blocks can also be made into a weapon. In Survival a craft uses 1 of each block and gives 4 (a weapon uses 2 of each). A mixed block remembers what it was made from (`mix`), so the same pair always gives the same block.

## Weapons from blocks, and your arm
A weapon crafted from two blocks takes its strength, speed, power and colors from them (`PL.blockPower` and `PL.craftWeapon` in `js/weapons.js`): leaves and dirt are weak, stone is solid, iron is strong, Spark Ore is the best; lava gives fire, ice gives ice, and a block's own powers count too (explosive, prickly, bouncy, speedy). The weapon picture is 32x32 (`PL.weaponPixels`). In the world you see your own arm holding the weapon, block or creature (`fp` in `js/game.js`); the weapon is built in 3D from its picture and swings when you hit.

## The watch
Everything a player can make is inside the smartwatch on their wrist: press Tab (or the ⌚ button, or Y on a controller) and the arm comes up. Its apps are Make a block, Make a creature, Make a weapon, Mix blocks, My stuff, Commands, Friends, day/night, Go home, Fly and Settings. Each app opens in the watch frame and has a ⌚ button to go back. The watch can be worn on the left or right wrist; the weapon hand swaps to the other side. F, E and K still jump straight to the Forge, My stuff and the Mixer.

## Commands
Press `/` and type. `/pos1` and `/pos2` mark two corners; then `/fill name`, `/hollow name`, `/walls name`, `/floor name`, `/replace a with b`, `/clear`. Also `/ball name size`, `/undo`, `/time day`, `/tp x y z`, `/home`, `/fly`, `/summon name 3`, `/give name`, `/heal`, `/seed`, `/mode survival`, `/help`. Building commands are for Creative.

## Game controller
Left stick walks, right stick looks, A jumps, RT breaks or swings, LT places, LB/RB change slots, X opens My Blocks, Y opens the Forge, Start pauses. The sticks and A/B also work in the menus.

## Saving
The world saves in `localStorage` (`promptlands.v1`): the seed, only the blocks the player changed, and every invented material's spec. The pause menu can save to and open a `.json` file to move a world between computers.

## Building together
`js/net.js` connects players with room codes over PeerJS (peer-to-peer, the same way Animal Tag does), so there is no server to run. One player opens their world from the pause menu and shares a 5-letter code; up to 8 friends join from "Play with friends". The host's browser holds the world: block changes, new blocks and creatures, creature movement and the time of day all pass through it. Guests never save a friend's world over their own. There is no chat. Add `?fakenet` to test with two tabs of one browser and no internet.

## Testing
Tablets and phones get touch controls the first time the screen is touched: a walk stick, drag to look, tap to place, hold to break, and buttons for jump, fly, break and place.

Add `?nolock` to the address to play without capturing the mouse (drag to look). `PL.game` exposes the player and a few actions for scripted tests.

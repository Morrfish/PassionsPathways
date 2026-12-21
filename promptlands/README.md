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

## Characters and skins
`js/people.js` builds every player from boxes. Watch → My character lets you pick a face, clothes and accessories, and save costumes to a wardrobe (kept in the browser). A **full skin** is a 16 × 32 painting of the whole body: type words ("blue space knight with a star"), bring in a picture of a character seen from the front, or pick one of the game's own heroes (`PL.SKINS`). Friends see your character, the weapon or block in your hand, and your watch.

## Skin kits and ready-made buildings
`PL.SKINS` in `js/people.js` holds the built-in skins: the game's own heroes plus folklore and public-domain characters (vampire, werewolf, mummy, witch, knight, pirate and more). Each one has a kit: a matching weapon (words for the weapon Forge) and a matching building from `js/builds.js`. `PL.BUILDS` lists the ready-made buildings as block recipes; special blocks are made with the Forge the first time (a guest in a friend's world gets the closest blocks instead). They are also on the Blueprints screen.

## Map, photos and selfies
Watch → Map (or N) shows everywhere you have been from above, with you, friends, home and portals marked; the explored land is saved with the world. Watch → Photo mode hides the screen clutter; click to save a picture to your downloads. Selfie turns the camera around to show your character, with poses (C), filters (F) and zoom (Z, X).

## More creatures, and building them from blocks
The creature Forge knows many more animals and three more body types: `octo` (round head, wiggly arms), `plant` (flowers, mushrooms, cactus, trees that walk) and `wheels` (cars, trucks, rovers). Watch → Build a creature lets you put blocks together into your own creature: pick a paint (plain colors, eyes, or any block you own), click to add blocks, then choose how it moves, how big it is and what it is like. Its spec has `plan: 'built'` with the blocks in `vox` and the colors in `pal`.

## Attributes, building weapons, block size, dinosaurs and dragons
- **⭐ Attributes** (watch): pick one of your creatures or weapons and spend 8 points. Creatures: health, speed, strength, jump. Weapons: damage, speed, reach, knockback, plus which power (fire, ice, ...) it has.
- **🖌️ Build a weapon** (watch): paint a weapon dot by dot on a 16 × 16 grid, pick what kind it is (sword, bow, ...), name it. It shows up in your hand looking the way you painted it.
- **📏 Block size**: `[` and `]` (or the watch) pick 1 to 4. At size 3 every click fills 3 × 3 × 3 spaces. In Creative, breaking clears that much too.
- `/sendhome` sends every creature you brought out back home. Wild animals stay.
- `/goto Sam` (or the ✨ Go to button in ⌚ Friends) jumps you to a friend you are building with.
- Dinosaurs (tyrannosaurus, velociraptor, triceratops, brachiosaurus, pteranodon, ...) and more dragons (wyvern, drake, firedrake, frostdragon, lung, dragonling, ...) work as creature words, and some now live in the wild.

## Levels, arrows, lasers and monsters
- **Eleven levels and seven bosses.** Arenas (waves of monsters), jumping paths, and **adventures**: a row of rooms where you fight, find gems 💎 to open the gate, and beat a boss in the last room. Bosses (King Slime, Bone King, Ember Dragon, Frost Giant, Storm Wyvern, Shadow Lord, Rex King) have lots of health and special moves: a shockwave, a strike where you stand (a ring warns you first, so run), calling helpers, or blinking next to you.
- **🏁 Levels** (watch, or `/level 1` to `/level 11`): little games. Wave levels (Slime Stadium, Bone Keep, Dragon's Roost) send waves of monsters at you in an arena. Running levels (Sky Steps, Long Leap) are jumping paths where everyone has to reach the gold flag. Alone they just work; in a room the host starts one and everybody is taken there together, with more monsters for more builders. Finishing gives sparks, and a prize weapon the first time. `/level quit` leaves. The arenas are built far away (around 3000, 3000) so they never touch your builds.
- **Bows shoot real arrows** that fly and drop. **Right click with a spear, dagger or axe throws it** (it hits harder than a poke). **Laser guns** are a new kind of weapon: say "laser gun", "blaster" or "raygun" in the forge, or pick Laser in the weapon builder. Friends see your arrows, spears and beams.
- **Monsters by day and by night**: in Survival (or after `/monsters on` in Creative) boars, stingers, scorpions, yetis, wisps and now and then a Rex come out by day, each in its own kind of land; slimes, shadows, bone walkers, bats and moon wolves come at night. Every monster drops sparks and its own material (iron, coal, gold, ice, gems, ...).

## Sharing, chat and voice
When friends are in the same world, the 🎁 on a weapon, a block you invented, or a costume gives a copy to a friend. Enter opens chat (a line starting with `/` is still a command); a word filter stars out rude words. Voice chat is opt-in from the watch, and M mutes. The host can switch chat or voice off for everyone on the Build with friends screen. Voice uses PeerJS media calls between players and needs the microphone permission.

## Blueprints
Watch → Blueprints turns a picture into a plan for a building. With words, the game makes up to six new blocks in that style and color ("purple glowing castle"); without words it uses the closest blocks you already have. Set a blueprint down standing up or flat, then place blocks into the glowing shape, or press B (Creative) to build it all at once. V puts it away. Blueprints are saved with the world.

## Commands
Press `/` and type. `/pos1` and `/pos2` mark two corners; then `/fill name`, `/hollow name`, `/walls name`, `/floor name`, `/replace a with b`, `/clear`. Also `/ball name size`, `/undo`, `/time day`, `/tp x y z`, `/home`, `/fly`, `/summon name 3`, `/give name`, `/heal`, `/seed`, `/mode survival`, `/help`. Building commands are for Creative.

## Game controller
Left stick walks, right stick looks, A jumps, RT breaks or swings, LT places, LB/RB change slots, X opens My Blocks, Y opens the Forge, Start pauses. The sticks and A/B also work in the menus.

## Named worlds
- **📂 My worlds** (title screen, or ☰): name the world you are in and save it to a shelf. Start another world and come back any time; switching saves the one you leave first. Starting a new world no longer replaces the old one: the old one goes on the shelf (as "World 1" and so on if it has no name). Worlds are kept in this browser on this computer (`promptlands.worlds` and `promptlands.w.<id>`); "Save to a file" still moves one to another computer.

## Blueprints, better
- While you hold a blueprint you see its real shape, not only a box. **R** turns it, **[** and **]** move it down and up, and on tablets there are buttons for the same. After you set it down, **R** (or ↩ Move it) picks it back up to put it somewhere else.
- **Copy something you built**: mark two opposite corners (the ① and ② buttons in ⌚ Blueprints, or `/pos1` and `/pos2`), then "Make a blueprint of it" or `/blueprint My House`. Set it down as many times as you like. Up to 40 blocks each way and 4000 blocks.

## Saving
The world saves in `localStorage` (`promptlands.v1`): the seed, only the blocks the player changed, and every invented material's spec. The pause menu can save to and open a `.json` file to move a world between computers.

## Building together
- Big messages (the whole world for a friend who joins, large fills, level arenas) are cut into small parts in `js/net.js`, because the online play library silently drops any message of 16,300 bytes or more. The `?fakenet` test network enforces the same limit.
`js/net.js` connects players with room codes over PeerJS (peer-to-peer, the same way Animal Tag does), so there is no server to run. One player opens their world from the pause menu and shares a 5-letter code; up to 8 friends join from "Play with friends". The host's browser holds the world: block changes, new blocks and creatures, creature movement and the time of day all pass through it. Guests never save a friend's world over their own. There is no chat. Add `?fakenet` to test with two tabs of one browser and no internet.

## Testing
Tablets and phones get touch controls the first time the screen is touched: a walk stick, drag to look, tap to place, hold to break, and buttons for jump, fly, break and place.

Add `?nolock` to the address to play without capturing the mouse (drag to look). `PL.game` exposes the player and a few actions for scripted tests.

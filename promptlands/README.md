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
glow, bouncy, slippery, sticky, speedy, liquid, see-through, ghost (walk through), falls, explosive, sparkle, smoke, bubbles, animated.

## Saving
The world saves in `localStorage` (`promptlands.v1`): the seed, only the blocks the player changed, and every invented material's spec. The pause menu can save to and open a `.json` file to move a world between computers.

## Building together
`js/net.js` connects players with room codes over PeerJS (peer-to-peer, the same way Animal Tag does), so there is no server to run. One player opens their world from the pause menu and shares a 5-letter code; up to 8 friends join from "Play with friends". The host's browser holds the world: block changes, new blocks and creatures, creature movement and the time of day all pass through it. Guests never save a friend's world over their own. There is no chat. Add `?fakenet` to test with two tabs of one browser and no internet.

## Testing
Tablets and phones get touch controls the first time the screen is touched: a walk stick, drag to look, tap to place, hold to break, and buttons for jump, fly, break and place.

Add `?nolock` to the address to play without capturing the mouse (drag to look). `PL.game` exposes the player and a few actions for scripted tests.

# Extraordinary Bricks: The League of 1899

A brick-built 3D action adventure in the style of the big brick-figure movie games. It follows the story of the League: Allan Quatermain, Captain Nemo, Mina Harker, the Invisible Man, Dorian Gray, Dr. Jekyll and Mr. Hyde, and Tom Sawyer team up against the masked Phantom and his clockwork army.

Open `index.html` in a browser. Nothing to install. Progress saves in the browser.

## Story (5 levels)
Each level has several areas, with cutscenes that play inside the level as the story moves along.

| # | Level | What happens | Boss |
|---|---|---|---|
| 1 | **The League Assembles** | Quatermain alone in Kenya fights off the Phantom's men, then meets M, Nemo, Mina and Griffin in London and chases the thieves through the British Museum | Clockwork ambush in the Egyptian Hall |
| 2 | **The House of Dorian Gray** | Tom saves Quatermain in a foggy garden, Dorian greets them from his burning house, Mina turns into bats, then the Nautilus rises out of the Thames | Colonel Moran, the sharpshooter |
| 3 | **The Beast of the Rue Morgue** | Along the Seine by the Eiffel Tower, then across the rooftops after Hyde | Mr. Hyde (Jekyll joins after) |
| 4 | **The Nautilus Sails to Venice** | Defuse the saboteur's bombs aboard the Nautilus, then Venice buildings topple like dominoes | The Clockwork Kraken (Dorian betrays the League) |
| 5 | **The Fortress in the Ice** | Griffin rejoins on the frozen pass, free the kidnapped scientists, defeat Dorian with his own portrait, and M is unmasked as Moriarty | Moriarty's Clockwork Colossus |

All dialogue is original. The heroes come from public-domain novels.

## Powers
| Hero | Power | Solves |
|---|---|---|
| Quatermain | Elephant Gun | bullseye targets |
| Nemo | Harpoon Hook | golden rings |
| Mina | Night Wings (hold Jump to glide), bat swarm | wide gaps |
| Griffin (Invisible Man) | Vanish | Watcher Eyes |
| Dorian Gray | Fireproof | walking through fire |
| Jekyll / Hyde | Drink the formula / Smash | cracked bricks |
| Tom Sawyer | Super Jump | high ledges |

## Controls
WASD / arrows move, Space jump (double jump), F or click hit (hold F or B near bouncing bricks to build), E or right click power, Q / Tab / number keys switch hero, Esc pause, M sound. Touch screens work too.

**Controller:** stick or D-pad move, A jump (and next cutscene line), X hit (hold to build), B power, Y or RB switch hero, Start pause. In menus the stick or D-pad chooses a button, A selects and B goes back. In cutscenes B, Start or Back skips the whole scene.

**Camera:** Z / C swing the camera around, V resets it. On a controller use the right stick or the triggers, and click the right stick to reset.

**Two players (local co-op):** a second controller presses Start or A to join, or a second player on the same keyboard presses Enter. The screen splits in two. Player 2 on the keyboard: arrows move, Enter jump, Right Shift hit, / power, ' switch hero, [ ] camera, Backspace leave. On a controller Back leaves. Player 2 can join once the party has two or more heroes.

**Mind the edges!** Rooftops, piers, cliffs and frozen lakes have open edges and holes. Falling off costs a heart and puts you back where you last stood.

## Extras
- Bigger levels with side areas to explore: a ridge in Kenya, an alley and rooftop route around a toppled omnibus in London, a hedge maze and lake at Dorian's house, an upstairs library gallery, a river walk and extra Paris rooftops, rafts and a two-storey loggia in Venice, icy ledges and a frozen lake around an ice wall at the fortress. Each hides a 1,000-stud blue stud.
- Studs, an "Extraordinary" stud bar per level, 3 hidden artifacts per level
- Free Play: replay any finished level with every unlocked hero to reach the artifacts you couldn't before
- Club Shop: spend studs on extra hearts, a stud magnet, a stud doubler, and playable Moriarty, Moran and a Clockwork Constable

## Files
`js/core.js` textures, bricks, sound and music · `js/figs.js` brick figures and portraits · `js/world.js` physics and puzzles · `js/bosses.js` bosses · `js/levels.js` the main level areas · `js/story.js` opening and closing areas, in-level cutscenes and extra detail · `js/expand.js` the bigger side areas, raised tiers and open edges · `js/branch.js` side routes that split off the main path and rejoin it, each with its own challenge and a treasure · `js/props.js` floor and wall textures plus themed props, wall dressing and floor details that fill each area · `js/backdrop.js` textured ground, water and brick scenery below and around every level, and textures on every plain block · `js/hub.js` London, the open-world hub between missions (districts, doorways into every level, 20 Golden Cogs, citizens to rescue) · `js/main.js` game loop, HUD and menus.

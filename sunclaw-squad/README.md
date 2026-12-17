# Sunclaw Squad: Brick Heroes of the Drift

An original, silly brick-built 3D action adventure in the style of an 80s Saturday-morning cartoon. The heroes are seven cat lighthouse keepers. They chase Captain Ratchet's sky-pirate rats and the light-hogging moth Countess Nocturna across the floating islands of the Drift, to win back the five Sunstones that keep the islands glowing and afloat.

Every character, the story, the dialogue and the music ("Sunclaw March") are original to this game.

Open `index.html` in a browser. Nothing to install. Progress saves in the browser. Works with keyboard and mouse, touch, or a game controller. Two players can play together on one screen.

## Story (5 levels)
| # | Level | What happens | Boss |
|---|---|---|---|
| 1 | **Lights Out in Whiskerwick** | Pirates raid the harbour. Granny Butterbean smashes the blocked alley, Ziggy gets stuck on a rock (again), and the Squad climbs to the lighthouse | Bosun Bristle, the politest pirate in the sky |
| 2 | **Skyport Scramble** | Floating docks and airships. Captain Wren joins and sails over the gaps; Goldie swings down the drawbridge | Captain Ratchet on his airship's high deck |
| 3 | **The Glimmerwood** | A forest of glowing mushrooms. Inkwell (who was there all along) sneaks past the moth lookout lamps, and Countess Nocturna is revealed as the villain | Nocturna's Gloom Moths and the Bilge Brute |
| 4 | **Cinderpeak Forge** | A volcano island. Ember climbs out of her lava hot tub and walks through the wall of fire | Captain Ratchet, round two |
| 5 | **The Gloom Spire** | Nocturna's tower: moth lamps, a fire hall, a sky gap and a cracked wall | Countess Nocturna |

## The Squad
| Hero | Animal | Power | Solves |
|---|---|---|---|
| Goldie Sunpaw | lioness, team leader | Lantern Chain | golden rings |
| Tansy Thornpaw | ocelot scout | Acorn Slingshot | bullseye targets |
| Granny Butterbean | Maine coon cook | Frying Pan | cracked bricks |
| Ziggy Fizzwhisker | serval kid | Spring Paws (super jump) | high ledges |
| Captain Wren Skytuft | leopard sky-sailor | Kite Cape (hold Jump to sail) | wide gaps |
| Inkwell | black cat | Shadow Fur | moth lookout lamps |
| Ember Rustcoat | caracal blacksmith | Forge Fur (and hot cocoa for a heart) | fire |

Every level hides 3 Golden Yarn Balls. Some need heroes who aren't in that level's story, so come back in **Free Play**. A Rat Deckhand, Bosun Bristle, Captain Ratchet and Countess Nocturna can be bought in Granny's Shop.

## Controls
| | Keyboard | Controller |
|---|---|---|
| Move | WASD / arrows | left stick / D-pad |
| Jump (twice to double jump) | Space | A |
| Hit (hold to build) | F / left click | X |
| Power | E / right click | B |
| Switch hero | Q / Tab / 1-9 | Y / RB |
| Swing the camera | Z / C (V resets) | right stick or triggers |
| Pause | Esc | Start |
| Next line / skip cutscene | Space / Esc | A / B |

Player 2 joins with **Start** on a second controller or **Enter** on the keyboard, and the screen splits in two.

## Files
- `js/core.js` textures, brick materials, sound effects and the "Sunclaw March" theme
- `js/figs.js` the brick figures: cats with ears, whiskers and tails, rat pirates and moths
- `js/world.js` level pieces, puzzles, enemies and physics
- `js/bosses.js` the charging duel and the high-deck lantern fight
- `js/levels.js` the five levels and all the cutscenes
- `js/main.js` game loop, input, camera, split screen, HUD, menus and saving

Built on the same engine as Star-Crossed Bricks. Uses [three.js](https://threejs.org) (MIT license, see `js/three.LICENSE.txt`). Not affiliated with any toy company or TV show.

## Figure models

The heads (cheeks, muzzle and chin), ears, torso, arms, paw hands, legs and paw feet are sculpted in Blender and baked into `js/models.js`. To rebuild them after changing the shapes:

```bash
blender -b --python sunclaw-squad/tools/build_models.py
```

Every character shares these parts. `js/figs.js` colors them, paints each face on, and adds the hats, capes, wings and gear.

## Set dressing

`js/decor.js` fills each level after it's built. It adds themed props along the walls, railings and island edges, plus ground textures (puddles, moss, leaves, scorch marks, glowing runes), wall pictures (ivy, posters, notices, windows, cobwebs, lanterns), far-off islands, birds and airships, and particles drifting around the heroes. Decorations are never solid, and they keep clear of the middle lane, puzzles, doors, levers, studs and characters. The still props are merged into one mesh per material, so the game stays quick.

## The Drift (open hub world)

`js/hub.js` is a free-roam hub. Whiskerwick Square sits in the middle, with bridges out to five islands: Lantern Rock, Skyport Docks, Glimmer Grove, Cinder Ledge and Gloom Landing. Each island has a glowing dock into its story level. Locked docks say which level to finish first. Bridges also loop between islands (Skyport to Gloom Landing to Glimmer Grove, and the long way round from Cinder Ledge), so there's always more than one route. Ten Drift Yarn Balls are hidden around the hub, behind hero powers, on a rooftop deck, on a mushroom-top perch, inside a crate fort and on an islet you can only glide to. Finding them is saved. After a level, press "Back to the Drift" to return to its dock. Studs picked up in the hub go into the bank.

## Side routes

Every story level has at least one optional side route (`sideRoute()` in `js/levels.js`). An opening marked with glowing gold posts leads out through the wall or railing onto a ledge, a gangplank or stepping stones outside. The route loops around and comes back in further on, with a stud trail, crates, a pirate or moth guard, and a tall perch with a blue 1,000 stud reached by a bounce pad or Ziggy. Routes always start and end between the same two gates, so they never skip a puzzle. They are on the cliff path (level 1), the cargo dock (level 2), the mushroom path and lake shore (level 3), the forge hall (level 4) and the spire's last stretch (level 5).

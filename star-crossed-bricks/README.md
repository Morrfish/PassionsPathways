# Star-Crossed Bricks: Romeo & Juliet

A brick-built 3D action adventure based on William Shakespeare's *Romeo and Juliet*. Play through all five acts of the play with Romeo, Juliet, Mercutio, Benvolio, the Nurse, Friar Laurence and Balthasar.

Open `index.html` in a browser. Nothing to install. Progress saves in the browser. Works with keyboard and mouse, touch, or a game controller (menus too). Two players can play together on one screen.

## Story (5 levels)
Cutscenes use Shakespeare's own lines (in curly quotes), with plain-English notes for students between them.

| # | Level | What happens | Boss |
|---|---|---|---|
| 1 | **Two Households** (Act 1) | The thumb-biting brawl in the market square, the Prince's warning, lovesick Romeo in the sycamore grove, Peter's guest list, Mercutio's Queen Mab speech | Two street brawls |
| 2 | **The Capulet Feast** (Act 1) | Sneak into the masked party, Lord Capulet's welcome, Tybalt spots a Montague, Romeo meets Juliet (the shared sonnet) | Tybalt on the Gallery |
| 3 | **The Balcony** (Act 2) | Romeo leaps the orchard wall, the balcony scene, Friar Laurence's herb garden, the Nurse's visit, the secret wedding | Street fight |
| 4 | **A Plague on Both Your Houses** (Act 3) | The hot afternoon fight, Mercutio falls, Romeo chases Tybalt, the Prince banishes Romeo, the lark and the nightingale | Tybalt, Prince of Cats |
| 5 | **Star-Crossed Lovers** (Acts 4 and 5) | Juliet refuses Paris, the Friar's sleeping potion, the letter that never arrives, Mantua, the churchyard, the tomb, and the families' reconciliation | Count Paris |

Every level also opens into side areas off the main street: courtyards, terraces over the river, rooftops, a city rampart, a bell tower and the crypts. Climb the raised tiers for studs and a big blue stud, but mind the open edges: falling off costs a heart and puts you back where you last stood. Each level also has two branching routes, a back alley, a garden path, a servants' passage or a high road with gaps to jump, that leave the main way through one doorway and rejoin it further on. Take either way.

## Verona (free roam)
Between acts you explore the whole city of Verona: the piazza and fountain, the Capulet palace, Juliet's orchard and balcony, the church and bell tower, Friar Laurence's herb garden, the Montague house, the arena, the city walls, the river with its bridges and island, and the farms across the water. Walk up to a gate to play an act (story or free play). Hunt for 15 gold bricks hidden on rooftops, up the bell tower, behind puzzles that need each character's power, and from five side quests: Peter's lost letter, the Friar's herbs, Sampson's race, the Prince's arena brawl and Lady Capulet's fan. The minimap shows gates, quests and unfound bricks.

The ending follows the play, told gently: figures "fall to pieces" instead of anything graphic, and the game ends with the two families making peace and raising the golden statues.

## Powers
| Hero | Power | Solves |
|---|---|---|
| Romeo | Love's Light Wings (super jump) | high ledges |
| Juliet | Rope Ladder | golden rings |
| Mercutio | Queen Mab's Wings (hold Jump to float) | wide gaps |
| Benvolio | Masquerade Mask | Capulet lookouts |
| Friar Laurence | Herb Lore (walk through poison weeds, brew a healing heart) | poison weeds |
| The Nurse | Rolling Pin | cracked bricks |
| Balthasar | Sling | bullseye targets |

Every level hides 3 roses. Some need heroes who aren't in that level's story, so come back in **Free Play**. Tybalt, Count Paris and a Capulet Servingman can be bought at the Verona Market.

## Controls
| | Keyboard | Controller |
|---|---|---|
| Move | WASD / arrows | left stick / D-pad |
| Jump (twice to double jump) | Space | A |
| Hit (hold to build) | F / left click | X |
| Power | E / right click | B |
| Switch hero | Q / Tab / 1-9 | Y / RB |
| Swing the camera | Z / C (V resets) | right stick or triggers (click right stick resets) |
| Pause | Esc | Start |
| Next line / skip cutscene | Space / Esc | A / B |
| Menus | mouse | D-pad or stick to move, A to choose, B to go back |

## Two players
A second player joins by pressing **Start** on a second controller, or **Enter** on the keyboard, and the screen splits in two. Player 2 on the keyboard: arrows move, Enter jumps, Right Shift hits, / uses the power, ' switches hero, [ and ] swing the camera, Backspace leaves. On a controller, Back leaves.

## Files
- `js/core.js` textures, brick materials, sound effects and music ("Greensleeves")
- `js/figparts.js` the figure body parts (rounded head, tapered torso, C-shaped hands, folded robes), modelled in Blender
- `js/figs.js` the brick figures: costumes, faces, hair, hats, capes and props
- `js/world.js` level pieces, puzzles, enemies and physics
- `js/bosses.js` Tybalt on the gallery, and the duels with Tybalt and Paris
- `js/levels.js` the five levels and all the cutscenes
- `js/expand.js` the side areas, raised tiers and open edges added to each level
- `js/routes.js` branching routes: back alleys, garden paths, a servants' passage and high roads that run alongside the main way in each level
- `js/hub.js` Verona, the free-roam city between acts: gates into each act, 15 gold bricks, 5 side quests and a minimap
- `js/dress.js` set dressing: smashable props, wall decorations, flowers and textured floors added to every level after it is built
- `js/main.js` game loop, input (including controllers and a second player), camera, split screen, HUD, menus and saving

## Rebuilding the figure parts
The body parts are made by a Blender script. After changing it, run:

```
blender -b -P star-crossed-bricks/tools/figparts.py
```

It rewrites `js/figparts.js`. If that file is missing, the game falls back to simple box shapes.

Based on *Romeo and Juliet* by William Shakespeare (1597), which is in the public domain. Uses [three.js](https://threejs.org) (MIT license, see `js/three.LICENSE.txt`). Not affiliated with any toy company.

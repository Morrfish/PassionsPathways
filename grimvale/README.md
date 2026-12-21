# Grimvale

A first-person, 5 vs 5 hero shooter that runs in the browser. Twenty-one original heroes, each one standing for a kind of video game
(the arcade brawler, the fantasy knight, the mech pilot, the platformer mascot, the farming sim farmer...), fight over objectives.
Up to 10 people play together with a room code. Computer players fill any empty places, so every mode can be practiced alone.

No accounts and no server: online play is peer-to-peer with PeerJS, the same way Promptlands does it.

## Game modes and arenas
| Mode | How to win | Arenas |
|---|---|---|
| Push the Cart | Blue stands near the cart to move it to the end of the line. Red stops them until time runs out. A checkpoint adds time. | Canyon Line, Snowline Depot, Ember Forge, Market Row |
| Hold the Point | Stand on the middle point to take it, then hold it until your team reaches 100%. | Neon Arcade, Pixel Port, Paper Dojo, Gloomwood, Star Station |
| Capture the Flag | Carry the other team's flag back to yours. First to 3. | Castle Courts, Jungle Ruins, Pixel Port, Gloomwood, Coral Cove |
| Team Battle | First team to 25 knockouts. | Neon Arcade, Pixel Port, Paper Dojo, Jungle Ruins, Gloomwood, Star Station, Coral Cove |
| Training Room | Targets that do not fight back, hurt friends to heal, and powers that recharge fast. | Training Room |

More modes are twists on those five and share their arenas. A mode in `GC.MODES` (`js/maps.js`) can name a `base` mode and a few `rules`;
`js/sim.js` reads the rules (gravity, speed, damage, recharge, respawn, surprise heroes) or adds a small mode of its own.

| Mode | Built on | What changes |
|---|---|---|
| Tug of War | Push the Cart | The cart starts in the middle; each team pushes it toward the other end |
| Roaming Point | Hold the Point | The point moves every 45 seconds |
| Flag Frenzy | Capture the Flag | 3 second comebacks, score while your flag is away, first to 5 |
| Last Team Standing | Team Battle | No comebacks during a round; first to 3 rounds |
| Coin Rush | Team Battle | Knocked-out heroes drop coins; first team to bank 60 |
| Mystery Heroes | Team Battle | A surprise hero each time you come back |
| Moon Jump | Team Battle | Very low gravity |
| Turbo Powers | Team Battle | Powers recharge three times as fast |
| Glass Cannons | Team Battle | Every hit does 2.5 times the damage; first to 35 |
| Speed Demons | Team Battle | Everyone runs 1.5 times as fast |

Before each match everyone chooses a hero on a full-screen hero select (30 seconds, or 3 seconds after every person is ready).
The face pictures in `portraits/` are rendered from the hero models.


The host picks the arena in the lobby, or leaves it on Any.

## Heroes
| Role | Hero | Stands for | Weapon | Shift | E | Q (ultimate) |
|---|---|---|---|---|---|---|
| Tank | Brickjaw | Arcade brawler | Knuckle Blaster | Shoulder Rush | Tough It Out | Screen Shaker |
| Tank | Dame Bulwark | Fantasy RPG | Oathhammer | Tower Shield | Shield Bash | Royal Rally |
| Tank | Hex-9 | Mech battler | Twin Autocannons | Jump Jets | Micro Missiles | Full Burst |
| Tank | Kerplunk | Platformer | Bubble Spit | Belly Flop | Tongue Snatch | Power-Up |
| Tank | Tundra | Survival crafting | Rivet Gun | Quick Wall | Campfire | Stronghold |
| Tank | Blitz | Sports game | Ball Cannon | Tackle | Huddle Up | Stampede |
| Tank | Lanternjack | Spooky adventure | Harvest Scythe | Vine Hook | Gloom Patch | Midnight Harvest |
| Damage | Vex | Sci-fi shooter | Pulse Rifle | Sprint | Frag | Smart Lock |
| Damage | Kiro | Ninja action | Star Fan | Shadow Step | Smoke Bomb | Thousand Cuts |
| Damage | Calloway | Western | Six-Shooter | Tumble | Flash Powder | Dead Aim |
| Damage | Pyra Lux | Spell caster RPG | Ember Bolt | Blink | Frost Ring | Meteor |
| Damage | Rosa Redline | Racing | Nitro SMGs | Nitro Boost | Oil Slick | Burnout |
| Damage | Jab | Fighting game | One-Two | Dash Punch | Rising Upper | Final Round |
| Damage | Marlow | Stealth game | Quiet Rifle | Cloak | Grapple | Rail Shot |
| Support | Sister Mend | Party healer | Mending Staff | Guardian Leap | Blessing | Miracle |
| Support | DJ Tempo | Rhythm game | Beat Blaster | Tempo Up | Bass Kick | Grand Finale |
| Support | Sprocket | Puzzle game | Block Launcher | Bubble Shield | Slow Field | Line Clear |
| Support | Juniper | Farming sim | Seed Slinger | Healing Sprout | Bramble Snare | Harvest Moon |
| Support | Captain Quill | Strategy game | Signal Pistol | Battle Standard | Field Rations | Reinforcements |
| Support | Chef Saffron | Cooking game | Soup Ladle | Hot Sauce | Pepper Cloud | Grand Banquet |
| Support | Pip | Creature collector | Treat Tosser | Guard Buddy | Berry Toss | Best Friends |

A list of every hero with a picture prompt for each, and one for the logo, is in `ART_PROMPTS.md`.

## Controls
- **Keyboard and mouse:** W A S D move, mouse looks, left click fires, right click is a second fire for some heroes, Space jumps,
  Shift and E are powers, Q is the ultimate (it charges by doing damage and healing), R reloads, H changes hero, Tab shows scores, Esc pauses.
- **Touch (tablets and phones):** the buttons appear the first time the screen is touched. The left thumb moves, dragging anywhere else looks
  (you can drag on the fire button to aim while firing), and the round buttons and power icons do the rest.
- **Game controller:** left stick moves, right stick looks, RT fires, LT second fire, A jumps, LB and RB are the powers, Y is the ultimate,
  X reloads, D-pad up changes hero, D-pad down shows scores, Start pauses. In the hero picker the D-pad moves and A chooses.

## Models (Blender)
The props (cart, flag, turret, healing flower, control point crystal, start pad, health kit, training dummy) are textured models
shrunk by `blender/build_props.py` (`blender -b -P blender/build_props.py -- big.glb cart`) into `models/prop_<name>.glb`;
`GC.prop` in `js/heroes.js` sizes them and washes the flag and pads with the team color. Health kits sit at a few fixed spots in
every arena (`S.kitSpots` in `js/sim.js`): a hurt hero who walks over one gets 80 health back, and it returns after 20 seconds.

Nine heroes hold a textured weapon model (`models/<id>_weapon.glb`, listed in `WEAPONS` in `js/heroes.js`). `blender/build_weapon.py`
shrinks one, turns it to point forward and puts the grip at the hand; `blender/weapons.sh` holds the settings for each. A hero
without one keeps the built weapon.

The heroes and their weapons are built by `blender/build_models.py`
(run `blender -b -P blender/build_models.py`, or add `-- kiro` to build one). It writes one `.glb` per hero into `models/`.
All 21 heroes' bodies are rigged, textured models with real Walking and Running animations.
`blender/build_rigged.py` shrinks the original export (skeleton, mesh, animations, color texture at 1024) into `models/<id>.glb`,
and the first-person view shows that same whole model from its eyes (head hidden, right arm bent up, fingers closed on the grip). Their weapons (and the shield) are
built by `build_models.py` into `models/<id>_gear.glb` and fixed to hand and arm bones by `RIGS` in `js/heroes.js`. They get a team
colored ring at their feet; blue cloth is repainted red on the red team. To swap another hero: run `build_rigged.py` on its model,
add it to `GEAR_ONLY` in `build_models.py`, and add a line to `RIGS`.
Each hero is a set of loose parts (body, head, two arms, two legs, gun) that the game turns to animate. Colors are painted on the mesh,
and the `TEAM` material is recolored blue or red by the game. Until a model has loaded (or with `?boxes` in the address) the game shows
the simple box version from `js/heroes.js`.

## Textures
Walls and floors use the picture textures in `art/tex/` (`w_*.webp` for walls, `f_*.webp` for floors, 512 pixels square); a map picks
its look with `tex` and `floor` in `js/maps.js`, and the tables `WPIC` and `FPIC` in `js/game.js` say which picture each name uses.
Only crates are still painted by code. Each arena's sky is a picture in `art/sky/` (`skyPic` in `js/maps.js`), wrapped around the arena
twice and mirrored so it has no seam. `dim` darkens a night arena.

Menu art is in `art/ui/`: the title picture, the menu background, the Victory and Defeat banners, one picture per kind of mode and one per
role. Power pictures are in `art/icons/<hero>_<slot>.webp` (slot is `alt`, `a1`, `a2` or `ult`). The list `ICONS` in `js/heroes.js` says
which ones exist; a power that is not in the list shows its emoji. To add one: save a 128 pixel webp there and add its slot to the list.
Hero faces are in `portraits/<hero>.webp`.

## Files
- `js/heroes.js` – every hero's numbers (health, weapon, powers), loading the Blender models, and the box version used until they load.
- `blender/build_models.py` and `models/` – the Blender script and the models it makes.
- `js/maps.js` – the arenas (each says which modes it can host), and the list of game modes. An arena is a floor plan: it starts as
  solid rock and `plan(p)` carves rooms, halls and gates out of it on a grid of 4-unit squares, then sets blocks, crates, low walls,
  ledges with steps and doorways on the floor. Only the left half is drawn; the other half is the same plan turned around the middle.
  The notes above `plan()` in that file list the commands. Each arena has a start room, a yard or flag room behind a gate, at least
  two side routes around that gate, and a middle area with cover.
- `js/sim.js` – the match engine: movement, weapons, the powers (`ABIL`), and each mode's rules (`MODE`).
- `js/bots.js` – computer players: path finding, aiming, when to use powers. Easy, Normal and Hard.
- `js/game.js` – the 3D view, HUD, menus, sound, and what the host and guests send each other.
- `ART_PROMPTS.md` – what each hero looks like, as prompts for making pictures, plus a logo prompt.
- `js/net.js` – room codes over PeerJS (from Promptlands). Up to 10 players.

## Playing together
One player hosts and shares the 5-letter code. The host's browser runs the match, so the host should keep the game's tab in front.
Someone who joins after the match has started takes over a computer player; someone who leaves is replaced by one.

## Testing
- `?nolock` plays without capturing the mouse. `?fakenet` joins two tabs of one browser with the code `TEST1` and no internet.
- `GC.S` is the whole match and `GC.game.api` has a few actions for scripted tests.

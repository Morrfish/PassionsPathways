# Genre Clash

A first-person, 5 vs 5 hero shooter that runs in the browser. Fifteen original heroes, each one standing for a kind of video game
(the arcade brawler, the fantasy knight, the mech pilot, the platformer mascot, the farming sim farmer...), fight over objectives.
Up to 10 people play together with a room code. Computer players fill any empty places, so every mode can be practiced alone.

No accounts and no server: online play is peer-to-peer with PeerJS, the same way Promptlands does it.

## Game modes
| Mode | Arena | How to win |
|---|---|---|
| Push the Cart | Canyon Line | Blue stands near the cart to move it to the end of the line. Red stops them until time runs out. A checkpoint adds time. |
| Hold the Point | Neon Arcade | Stand on the middle point to take it, then hold it until your team reaches 100%. |
| Capture the Flag | Castle Courts | Carry the other team's flag back to yours. First to 3. |
| Team Battle | Neon Arcade | First team to 25 knockouts. |
| Training Room | Training Room | Targets that do not fight back, hurt friends to heal, and powers that recharge fast. |

## Heroes
| Role | Hero | Stands for | Weapon | Shift | E | Q (ultimate) |
|---|---|---|---|---|---|---|
| Tank | Brickjaw | Arcade brawler | Knuckle Blaster | Shoulder Rush | Tough It Out | Screen Shaker |
| Tank | Dame Bulwark | Fantasy RPG | Oathhammer | Tower Shield | Shield Bash | Royal Rally |
| Tank | Hex-9 | Mech battler | Twin Autocannons | Jump Jets | Micro Missiles | Full Burst |
| Tank | Kerplunk | Platformer | Bubble Spit | Belly Flop | Tongue Snatch | Power-Up |
| Tank | Tundra | Survival crafting | Rivet Gun | Quick Wall | Campfire | Stronghold |
| Damage | Vex | Sci-fi shooter | Pulse Rifle | Sprint | Frag | Smart Lock |
| Damage | Kiro | Ninja action | Star Fan | Shadow Step | Smoke Bomb | Thousand Cuts |
| Damage | Calloway | Western | Six-Shooter | Tumble | Flash Powder | Dead Aim |
| Damage | Pyra Lux | Spell caster RPG | Ember Bolt | Blink | Frost Ring | Meteor |
| Damage | Rosa Redline | Racing | Nitro SMGs | Nitro Boost | Oil Slick | Burnout |
| Support | Sister Mend | Party healer | Mending Staff | Guardian Leap | Blessing | Miracle |
| Support | DJ Tempo | Rhythm game | Beat Blaster | Tempo Up | Bass Kick | Grand Finale |
| Support | Sprocket | Puzzle game | Block Launcher | Bubble Shield | Slow Field | Line Clear |
| Support | Juniper | Farming sim | Seed Slinger | Healing Sprout | Bramble Snare | Harvest Moon |
| Support | Captain Quill | Strategy game | Signal Pistol | Battle Standard | Field Rations | Reinforcements |

## Controls
W A S D move, mouse looks, left click fires, right click is a second fire for some heroes, Space jumps, Shift and E are powers,
Q is the ultimate (it charges by doing damage and healing), R reloads, H changes hero, Tab shows scores, Esc pauses.
Keyboard and mouse only for now (no touch or controller yet).

## Files
- `js/heroes.js` – every hero's numbers (health, weapon, powers) and how they look. Heroes are built from boxes (`GC.buildHero`), so a Blender model can replace one later.
- `js/maps.js` – the arenas as lists of boxes, and the list of game modes.
- `js/sim.js` – the match engine: movement, weapons, the powers (`ABIL`), and each mode's rules (`MODE`).
- `js/bots.js` – computer players: path finding, aiming, when to use powers. Easy, Normal and Hard.
- `js/game.js` – the 3D view, HUD, menus, sound, and what the host and guests send each other.
- `js/net.js` – room codes over PeerJS (from Promptlands). Up to 10 players.

## Playing together
One player hosts and shares the 5-letter code. The host's browser runs the match, so the host should keep the game's tab in front.
Someone who joins after the match has started takes over a computer player; someone who leaves is replaced by one.

## Testing
- `?nolock` plays without capturing the mouse. `?fakenet` joins two tabs of one browser with the code `TEST1` and no internet.
- `GC.S` is the whole match and `GC.game.api` has a few actions for scripted tests.

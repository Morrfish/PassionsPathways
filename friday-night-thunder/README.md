# Friday Night Thunder

Hometown high school football in 3D, for 1 to 4 players on one screen.

- **Two styles.** Thunder Ball is 7-on-7 arcade football (20 yards for a first down, no flags, late hits, a Thunder meter). Classic is 11-on-11 with penalties and a running clock.
- **Any mix of players.** Each controller (and the keyboard) picks a side: four on one team, 2 vs 2, 3 vs 1, or nobody, to watch the computer play.
- **Hit stick.** Flick the right stick on defense for a big hit. Miss and you are on the turf.
- **Build everything.** Teams (name, colors, logo upload), home and away uniforms, a helmet designer (logo or number on the sides), players (name, number, stats, neck roll, rib pads, visor, T-shirt or no shirt), and a coaching staff.
- **Playbooks.** Draw your own offense and defense plays; each team chooses which plays it carries.
- **Stadiums.** Every team has its own stadium to change (day, sunset or night, turf color, end zones, track, bleachers, press box, lights, trees), and the Stadiums menu builds new ones from scratch.
- **Seasons.** Pick the teams, then play or simulate each game. Standings, leaders, and league playoffs or state playoffs (regionals, state semifinals, State Championship).
- **Mascots, cheerleaders and a crowd.** Each team's mascot (worked out from its mascot name, or picked in the team editor) dances on the sideline with a cheer squad, and a 3D crowd in team colors jumps up when its team scores. Mascot Mash in Play Now puts the mascots on the field as the players.
- **Menu art.** The home screen tiles and matchup screen use pictures from `art/` (`loading-bg.jpg`, `champions-bg.jpg`, `tile-mascots.jpg`, `tile-play.jpg`, `tile-season.jpg`, `tile-teams.jpg`, `tile-stadiums.jpg`, `tile-playbook.jpg`, `tile-howto.jpg`, `tile-settings.jpg`, `versus-bg.jpg`). They were made in ChatGPT from the prompts in the owner's Drive folder "Friday Night Thunder Art"; a missing picture falls back to a plain color.
- **47 local schools built in**, from Hardin, Hancock, Allen and the counties around them.

Everything a player builds is saved in the browser (Settings has a backup file).

## Files

| File | What it does |
|---|---|
| `js/data.js` | The schools, rosters, coaches, and the save |
| `js/plays.js` | The built-in playbook and the play pictures |
| `js/game.js` | The match: rules, player brains, tackling, passing, kicking, clock |
| `js/view.js` | Drawing the match, the scoreboard, the camera |
| `js/models.js` | Loads the models, dresses a player in a uniform, poses him |
| `js/sim.js` | Simulated games and seasons |
| `js/ui.js` | Menus and editors |
| `js/input.js`, `js/audio.js` | Controllers and keyboard; sound |
| `logos/` | School logos, from each school's own website. `logos.js` lists them |
| `blender/build_models.py` | Builds every model and texture in `models/` |

## Rebuilding the models

```bash
blender -b -P friday-night-thunder/blender/build_models.py
```

The player has no skeleton. Each body part is its own piece with its pivot at the joint, and `models.js` turns the pieces. The game recolors by material name (`Jersey`, `Pants`, `Helmet`, and so on), so keep those names.

## Adding a school

Add a line to `FNT.SCHOOLS` in `js/data.js`, put its logo in `logos/` and list it in `logos/logos.js`.

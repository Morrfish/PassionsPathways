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

## How the players move, tackle and think

All the numbers that shape the feel are in one table, `FNT.TUNE`, at the top of `js/game.js`.

- **Movement:** players speed up, brake and cut at limited rates. Speed sets top speed, agility sets how fast a player stops and cuts, and the average of speed and agility sets how fast he gets going. Computer skill level changes skill ratings and how fast defenders read a play, never speed.
- **Tackling:** one roll per attempt, from the two players' ratings, where the tackler is (head-on, side, behind, or reaching for a runner pulling away), how fast he is closing, and whether a teammate just hit the runner.
- **Defense:** the nearest defenders attack where they can meet the runner, the widest man on each side keeps him inside, and the deepest stays over the top. Coverage defenders watch the passer and need a moment to read a run or a catch. Deep zones do not let a receiver get behind them.
- **Offense:** blockers do not all pick the same man. The computer quarterback avoids throwing through a defender, and lobs over one on longer throws. Hold turbo while throwing for a lob. A low throw can be tipped by a defender who can reach it.
- **Play calling:** the computer leans away from plays it just called, runs the clock when ahead late, and throws when out of time.

- **Coverage:** a zone defender sticks with the receiver he picked up instead of switching every moment, defenders need a moment (by awareness) to see a throw before breaking on it, and a spy waits until the passer leaves the pocket.
- **Kicks:** the coverage team stays in lanes and squeezes late, with the outside men keeping the returner inside. Only the nearest few players dive at a loose ball. Field goal range depends on the kicker, and the computer only tries kicks its kicker can make.

- **Instant replay:** touchdowns always, and interceptions and big hits now and then, are shown again in slow motion from a low side camera. It replays saved positions only, so it cannot change the game. Press A to skip, or turn it off in Settings.

These rules are our own design. The owner's research notes on older college football games (in the Drive folder) were used only as a checklist of what good football play should do; they contain no formulas or code from those games.

The hit stick fires once per push: the right stick has to come back near the middle before it can fire again (`FNT.FLICK` in `js/input.js`).

- **Practice:** "Practice plays" on the Play Now screen starts a match with `practice: { side, spot }`. After every play `practiceNext()` puts
  the ball back on the same spot, first down, with the same play highlighted, and wipes the score and clock. Start opens the practice menu
  (offense or defense, four ball spots). `node tests/practice-check.js` runs 40 practice plays and checks all of that.
- **Rules and clock (owner's choices, 2026-12-24):** Ohio high school rules are the target. Quarters default to five minutes, with a
  12-minute regulation option. Touchbacks come out to the 20 and overtime starts at the 20. When a play does not stop the clock,
  `TUNE.clock` seconds run off before the next snap in both styles. That number is how Thunder Ball is tuned toward 35-45 points a team.
- **Fair catch:** the returner presses B (K on the keyboard) while a punt or kickoff is in the air; `fairCatch()` sets `G.fair` and the ball
  is dead where he catches it, first down for his team. The computer returner waves only in Classic, when a tackler will be within
  `TUNE.fair.near` yards as the ball comes down. `node tests/faircatch-check.js` checks both.
- **Replay controls:** during a replay A skips, X pauses, and the stick left or right winds it back or forward (`TUNE.replay.scrub`).
  Only the replay's own clock moves. `node tests/replay-check.js` pauses and rewinds every replay and checks the game ends the same.
- **Fatigue and substitutions (Classic only):** each roster player has energy from 0 to 1 (`G.nrg`). Running in a live play drains it,
  each snap gives some back and the bench gives more. Below `TUNE.fatigue.out` he sits until he is back above `back`, and `pick()` passes
  over resting players while a fresh one can play the spot. Below `tired` he loses a few points of speed, agility, strength and tackling.
  Energy resets at halftime. `node tests/fatigue-check.js` checks it.
- **Option plays:** four built-in plays (`run:optR` / `run:optL` in `js/plays.js` set `play.opt`). The quarterback keeps the ball at the
  snap and a back trails him. B pitches while he is still behind the line; the computer pitches when a free defender is within
  `TUNE.option.read` yards. A pitch is a clean hand-to-hand toss: it cannot be dropped or go forward. `node tests/option-check.js` checks it.
- **Flip a play:** in the huddle X (or the Flip button) mirrors every play left to right (`FNT.flipPlay` in `js/plays.js`). The computer flips its own calls half the time.
- **Wide view:** before the snap Y pulls the camera back (`G.pull`) so every player's P-tag and pass button can be seen; the snap puts it back.
  Labels are sized by distance from the camera so they stay readable. A goal post the camera is behind or beside turns see-through.
- **A switches players** to the teammate nearest the ball on offense and defense, before and after the snap (the quarterback's A is still the snap).
- **Special powers:** a player can have `pow: { hands, tank, hammer, rocket }` (`FNT.POWERS` in `js/data.js`), set in the player editor or with
  "Create a player" on the Teams screen. `node tests/extras-check.js` checks the plays, flip, wide view, switching and powers.
- **Settings:** "Fatigue and automatic substitutions" can be turned off (`settings.fatigue`).
- **Kick camera:** when a player's team receives a punt or kickoff the camera turns around behind the returner. Goal posts and the big
  scoreboard fade when the camera is near them or the play is right in front of them (not on field goals).
- **Backyard mode** (`mode: 'backyard'`, `G.yard`): arcade rules on a worn yard field (`FNT.backyard()` stadium, `st.yard` in `FNT.drawField`).
  7-on-7, 30 yards for a first down, no flags, no substitutions, late hits, faster players, more big hits and a quicker Thunder meter (`TUNE.yard`).
  The rule set follows the well-known late-90s arcade football style; names, art and teams are this game's own.
- **Backyard fields** (`FNT.YARDS` in `js/data.js`, picked on Play Now; season games use the home team's): The Backyard, School Yard,
  The Alleyway and The Cage (a fenced blacktop court). `walls: [left, right]` turns a sideline into a wall or fence: nobody goes out of
  bounds there (`G.wall`), and a runner next to it presses Y to jump off the wall, a parked car, a dumpster or the bus (`leap()`, `TUNE.yard`).
  Nobody can tackle him in the air. `buildYard()` in `js/view.js` makes the buildings, cars and fences; `FNT.drawField` paints the ground.
- **Truck** (`truck()`, `truckOver()`, `TUNE.truck`): flick the right stick up (or click it; H on the keyboard) while running with the ball to lower the
  shoulder. A tackler in front is run over and lands on his back if the runner wins the strength contest, with a big-play moment.
- **Turnover camera** (`G.flip`, `TUNE.flip`): on an interception or a fumble recovered by the other team, the game drops into slow motion
  for a beat while the camera swings half a circle around the player who took the ball and ends up behind him.
- **Juke animation:** `jukeGo()` slides the runner about two yards sideways (`TUNE.juke`) and the `jukeL` / `jukeR` poses lean the whole body into the cut.
- **Touchdown cutscene** (`G.cine`, `TUNE.celeb`): a touchdown cuts to the scorer with movie bars and his number and name. Three camera shots
  cover the whole celebration; the instant replay of the play comes after it (the celebration itself is not recorded into the replay).
- **Touchdown celebrations** (`FNT.CELEBS`, poses `c_*` in `js/models.js`): fifteen of them. Each player can be given one in the player editor;
  otherwise the scorer does a different one each time. A person on the scoring team changes it with A, B, X, Y, LB or RB. The camera comes around in front of the scorer.
- **Highlights:** in season games a 20-yard catch, throw or run by a highlight-reel star is replayed and recorded too (`BIG PLAY`), along with
  touchdowns (scorer and passer), interceptions, sacks and big hits.
- **Big-play moments** (`showcase()` in `js/game.js`, `TUNE.moment`): on a big hit, sack, interception, long bomb, long touchdown or a broken
  tackle after a juke, spin or stiff arm, the game freezes, the camera circles the player once and big words fill the screen. A skips it.
  Settings can turn it off. It never changes the result of a game. `node tests/backyard-check.js` checks both.
- **Juke:** with the ball, LB cuts left and RB cuts right (the right-stick flick still works).
- **Season highlight reel** (`js/reel.js`): in a season game you play, the instant replay of a big play by a created player (`made: true`,
  or any special power; there is a "Highlight reel star" box in the player editor) is recorded as a video clip with his number and name on it.
  Clips are kept in the browser (IndexedDB `fnt-reel`, 40 a season) and are not in the backup file. The season screen has a Highlight reel
  button to watch them and to join them into one downloadable video. Needs MediaRecorder (Chrome, Chromebooks).
  **Region 28 playoffs.** The game has all 27 schools in Hardin Northern's playoff region (Division VII, Region 28 on the state's 2026 list). Pick "Region 28 playoffs" for a season and, after the regular season, every school in the region is ranked by record, in your league or not; schools outside the league get a ten-game season simmed for them. The best 12 get in, the top four sit out the first round, and it ends with the Regional Final.

**Player stats.** The season screen has a "Player stats" button: every player on every team, filtered by team and position, sorted by any column (passing, rushing, receiving, defense, kicking), with a search box. Click a player for all of his numbers and a game-by-game log. Totals cover every game of the season, played or simmed.

**Run-out.** Before kickoff the home team charges out of an inflatable tunnel in its colors, through smoke and between two lines of cheerleaders, while the visitors jog on from their sideline. Press A to skip it, or turn it off in Settings. Backyard and practice games skip it.

**Highlight reels.** Big plays by any player in a season game you play are recorded. On the season's Highlight reel screen, tick the clips you want or pick one player for a reel of just his plays. The video opens with the school's logo, has the game's music on it, and downloads as an MP4 (a WebM only where the browser cannot record MP4).

Not built yet: Ohio's running-clock (point differential) rule.

Checks: `node tests/hitstick-check.js` feeds a pretend controller through the input code. `node tests/replay-check.js` plays the same game with and without replays and confirms the result is identical. `node tests/calls-check.js` confirms play calling is varied and repeatable from a seed. `node tests/movement-check.js` (needs a local web server at the repo root) confirms movement is the same at 30, 60 and 120 frames a second. Add `?debug=1` to the page address for a small panel showing player state, the last tackle and the plays called, and `?seed=123` to replay the same dice.

# Robot Code Arcade

Three browser coding games for robotics class. Open `index.html`: no install, no accounts, works offline.
Students type simple commands (one per line), press **Run**, and watch a 3D machine follow them.
The camera starts in front and, in **Auto**, swings to a top view while the machine moves.

- **Code Claw** (`claw.html`): program a claw machine. `left/right/back/front N`, `down`, `up`, `open`, `close`.
  Grab a prize and retrace the steps to the chute. Prizes are common to legendary (funny, food, brain rot...)
  and go on a Prize Shelf. Each emoji is turned into a 3D voxel toy, and about 125 of them are piled into the machine; the claw grabs the top toy where it lands, but only holds it if it landed within 0.25 of the toy's middle (otherwise the toy slips out). When a toy is pulled out, nearby toys get jolted and roll into the gap, so the same program will not keep working. Tapping a toy shows its exact position (e.g. right 2.3, back 1.8) so students can aim with decimals. A red aiming laser shows where the claw will drop. **Edit the prize list in `js/prizes.js`.**
- **Crane Crew** (`crane.html`): a construction tower crane. `rotate left/right DEG`, `trolley out/in N`,
  `lower/raise N`, `hook`, `unhook`. Fifteen jobs plus Free Build (beam to pad, crate to truck, AC to roof, stack 3 blocks, three jobs at once,
  unload the truck, skyscraper topper, kitty rescue, swap shop, decimal trolley and angle jobs, the long way
  around a skyscraper, pipe dream, tower on top, three little jobs). Loads must clear anything in the way and be set down gently.
- **Rover Run** (`rover.html`): a Mars rover. `forward/backward N`, `turn left/right`, `drill`, plus `repeat N ... end`
  loops. Twenty-two missions (including backing up, nested loops, return-home trips, mazes and a spiral); stars depend on how few lines the program uses, so later levels need loops.

Movement numbers can be decimals (up to 2 places, e.g. `right 1.5`, `lower 0.5`, `forward 2.25`); `repeat` takes whole numbers.

**Class prizes, golden prizes and the Pirate Token.** Besides the 40 original prizes, the claw machine holds 21 class prizes (one for each person in class, like Abel's Happy Jeff or Mr. Morris's Incredible Hulk Figure) and 10 golden prizes. These are hand-drawn in `js/prize-art.js` and listed in `js/prizes.js`, and they turn into 3D block toys like the emoji prizes. Collecting all 10 golden prizes earns the **Pirate Token**: one skip of any one Crane Crew or Rover Run level (a "Use Pirate Token" button appears on unfinished levels). A skipped level counts as finished with 1 star. The token is saved per player and in progress files, and a used token stays used.

**Marker Magic.** Winning Liam's Blue Marker 25 times and Liam's Gold Edition Blue Marker 5 times unlocks Marker Magic in Code Claw: press the ✨ Marker Magic button, click any toy in the machine, and it teleports straight into the chute (a normal win). Each player gets 5 teleports, saved with their progress (`claw.teleports`). The Prize Shelf shows how close they are.

**Players and progress files.** On the arcade page each student makes a player (name + password) and signs in; the games need a signed-in player, and each player's prizes, stars and code are kept separately. Everything stays in that browser on that computer. **Save my progress** downloads a small `.txt` progress file; **Load a progress file** (with the player's password) brings progress back on any computer, keeping the best of what is already there and what is in the file. A file that was edited is refused. The **Teacher sign-in** at the bottom of the page lists the players on that computer and can reset a password, download or delete a player, and load a student's file without their password. The teacher password is stored only in scrambled form (`TEACHER_HASH` in `js/accounts.js`); the teacher has it. Code: `js/accounts.js` (players, files), `js/hub.js` (the sign-in panel and teacher area).

**Completion certificate.** The signed-in panel shows a checklist: collect every Code Claw prize (all 71: 40 originals, 21 class prizes and 10 golden, or however many are in `js/prizes.js`), finish all 15 Crane Crew jobs (Free Build doesn't count), and finish all 22 Rover Run missions. With all three done, **Get my certificate** asks for the name to print, then shows a letter-size landscape certificate (PNG) to download or print, with the student's stats, the date and a teacher signature line. The teacher area has a certificate button for each student who has finished. The rules are the `NEED` numbers in `js/certificate.js`.

All games: Step mode, speed control, plain-English error messages with the line highlighted, sound toggle,
Front/Top camera buttons (plus Cab view on the crane and Chase view on the rover), scroll to zoom.

Files: `js/shared.js` (parser, runner, editor, 3D stage), `js/claw.js`, `js/crane.js`, `js/rover.js`, `js/prizes.js`, `shared.css`.
3D by [three.js](https://threejs.org) r149 (MIT, see `js/three.LICENSE.txt`).

After changing a file in `js/` or `shared.css`, change the `?v=` number on its links in the `.html` pages, so browsers load the new copy instead of a saved old one.

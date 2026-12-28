# Phone controller pictures for each game

Every arcade game page has a **Phone** button (added by `arcade/back.js` and `arcade/phone.js`). Players scan the QR square or
type the 4-letter code, and the phone becomes the controller. It uses the controller page in `mack-family-galaxy/pad/`,
whose standard pictures are in `mack-family-galaxy/pad/art/`. Each game can have its own look instead.

## Where the prompts are

Google Drive (owner's personal account): folder **Morrfish Arcade Phone Controller Art**, doc
**START HERE - phone controller image prompts (every arcade game)**. It has the rules and a ready-to-paste prompt for every
picture of every arcade game. The owner makes the pictures with ChatGPT and saves them in that folder as PNGs.

**Every time a game is added to the arcade, add its section to the end of that doc** in the same form: a pieces sheet and
a back picture, plus a wheel and a wheel-back if it is a tilt game. Use a theme sentence that describes the game's look.

## Adding the pictures

1. Download the PNGs from the Drive folder into a new, empty folder.
2. Run `python3 arcade/pad-art/tools/add_art.py <that folder>`. It writes `arcade/pad-art/<game>/*.webp` (needs Pillow).
3. Add the game's folder name to the `ART` list near the top of `arcade/phone.js`.
4. Check it: open the game with `?padlocal=1`, press Phone, open the controller page from the panel in another tab, and
   look at both the gamepad and (for tilt games) the wheel. `arcade/tests/phone-e2e.js` does this and takes screenshots.

| File from Drive | Becomes | Size |
| --- | --- | --- |
| `<game>-pieces.png` (4 x 2 transparent sheet) | `btn-a`, `btn-b`, `btn-x`, `btn-y`, `stick-base`, `stick-top`, `pill`, `shoulder` | 192, 256, 192x108, 256x111 |
| `<game>-back.png` | `bg-pad` (controller body; the stick hollow is at 19% / 45%, the buttons at 81% / 45%) | 1024 x 683 |
| `<game>-wheel.png` | `wheel` | 448 x 448 |
| `<game>-wheel-back.png` | `bg-wheel` | 1024 x 683 |
| `arcade-join.png` | `arcade/pad-art/arcade-join.webp`, the join screen of every arcade phone | 683 x 1024 |

A picture that is missing keeps the standard one, so a game can get some of its pictures now and the rest later.

# Getting all your games onto the Synology NAS

Three parts. Part 1 does most of the work in one paste.

## Part 1: Phone and Windows game builds (18 files, about 4.5 GB)

`download-station-links.txt` (in this folder) has a direct link to every game build on your GitHub Releases. Your NAS can download them all by itself:

1. In File Station, make a folder, for example `Games`.
2. Open **Download Station** (install it from Package Center if you don't have it).
3. **Create** (the + button) → **Enter URL**. Paste the whole contents of `download-station-links.txt` (one link per line).
4. Set the destination to your `Games` folder → **OK**.

| Game | Android | Windows |
|---|---|---|
| Xeno Swarm | XenoSwarm.apk | |
| Charlotte the Ostrich | CharlotteOstrich.apk | |
| The Mind Reader 20 | MindReader20.apk | |
| Pixel Pour | PixelPour.apk | |
| Hearthguard | Hearthguard.apk | |
| Wildkin Outpost | WildkinOutpost.apk | |
| Monster Canyon | MonsterCanyon.apk | |
| Pocket Rally | PocketRally.apk | |
| Morris Mayhem | MorrisMayhem.apk | MorrisMayhem.exe |
| Bead Buddy | BeadBuddy.apk | BeadBuddy-Portable.exe |
| Elephantman Destroys the World | | Elephantman-Portable.exe |
| Specimen Zero | | SpecimenZero-Portable.exe |
| Bot Assembly Shop | | BotAssemblyShop.exe |
| Checkfire | | Checkfire.exe |
| Taleborn: The Six Realms | Taleborn.apk (1.5 GB) | Taleborn-Portable.exe (1.5 GB) |

For Windows, I picked the "Portable" version of each game (runs without installing). The installer versions are on the same Releases pages if you'd rather have those.

Left out because they're programs, not games: Pathway CAD, Ink Dojo, Atelier Studio, Frame Freak, Anime Squad, Overlay Cam, DVD Copier, Disc Rescue, Disc-O-Matic, CD Ripper, and the Elephantman 3D model file.

## Part 2: Browser games (one zip, 55 MB)

`Mr-Morris-Games.zip` has two folders:

- **Repo games:** the playable web version of every game in the repo: 12 Frights of Xmas, Rotdolph, Sanity Claws' Workshop, Wild Tag, Bead Buddy, Bot Assembly Shop, Charlotte the Ostrich, Checkfire, Elephantman, Hearthguard, Monster Canyon, Pixel Pour, Pocket Rally, Robot Code Arcade, Specimen Zero, The Mind Reader 20, Wildkin Outpost, Xeno Swarm. Some of these only load properly from the website or a local web server, so treat them as a backup.
- **Claude-Chat-Games:** 27 games you made in Claude chats, one folder each. Open `index.html` in any browser to play: Tower Topple, Slitherlink, Christmas Game Room, Smash Shuffle, Neil Tran: Vegas '96, Find Mr. Minnig, Flight of Flappy the Dove, Capture the Potato, Mr. Morris' Game Closet, Baseball Showdown, Mr. Morris' Escape Room Hall, Escape the Gym, South Park: Around Town, Organ Trail, Bluffton Trail, Math Legends, Stranded: The Island Escape, Puzzle Binge, The Not-So-Bored Board, The Never-Ending Levels, Flick Six, Rumble Six, Morris Madness: Trivia Showdown, Mr. Morris' Mogul Monopoly Mayhem, Open for Business: Bluffton, Perimeter: Cyber Ops Training, Code Ascend.

Download it from the chat, then upload it to the `Games` folder in File Station.

## Part 3: Chat games too big to save automatically

These were too large to copy into the zip. Open each one (signed in to claude.ai) to play or save it.

| Game | Link | Why |
|---|---|---|
| Commercial Combat | https://claude.ai/artifact/MsoShxTKfrnaN4E6Cpa3Xg | 45 MB, with card-art files over 11 MB each |
| Elementara Chronicles | https://claude.ai/artifact/LnoZHsmTqdywzBL45BH12d | 512 files, 58 MB |
| Rip City | https://claude.ai/artifact/V7N6BijpBFSGQ9gNQKaQMz | one page over 4 MB |
| The Pet Collector | https://claude.ai/artifact/VVzQXJZo73VidrkTd2DNiY | one page over 4 MB |
| Running from the Beast | https://claude.ai/artifact/AU4D326BZ33YoCmaKfMU9G | one page over 4 MB |

Not sure if these count as games (not included): Say It Back, Card Forge, Flipper Academy, Rhythm Pad, KeyQuest (piano), Longbox.

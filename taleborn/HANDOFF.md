# Taleborn: handoff notes for a new chat

Read this first when continuing the project in a new Claude chat. Branch: `claude/pokemon-game-design-plan-n5cka2`.

## What exists
- **Design:** `GAME_DESIGN.md` (incl. player creation, gear, Debug Mode, Chapter Candy), `ROSTER.md`, `CREATURE_PROMPTS.md`, `creatures.csv` (art checklist).
- **Roster:** 1,699 creatures. Original 307 in `tools/build_roster.py`; 50 NEW families per realm in `tools/expansion/<realm>.py` (check with `python3 tools/validate_expansion.py <realm>`). Every family evolves at least twice; one Eevee-style multi-form baby per realm; split lines follow the source story. Rebuild: `python3 tools/build_roster.py && python3 tools/build_game_data.py`.
- **Story:** `story/00`-`10`. Each realm file 02-08 ends with an "Expanded" section (areas, NPCs, quests, Redactor arc, 15 gear) plus "New evolution stages". `10_GAME_SYSTEMS.md` is the rulebook and wins on conflicts. `09` lists every evolution item.
- **Game (browser, plain JS):** `game/index.html` + `game/js/*`. Phase 1 playable: prologue to the Sakuraden Fist Seal. Character creator and Wardrobe gear (`style.js`), Debug Mode with F9 and automatic catch (`debug.js`), Chapter Candy. Test with `python3 -m http.server 8765` from `taleborn/` and Playwright.
- **Windows exe:** `desktop/` (Electron) built by `.github/workflows/taleborn-exe.yml` on every push to the branch; artifact "Taleborn-Windows" on the Actions run page.
- **Art pipeline:** ChatGPT makes art and drops it in Google Drive "Taleborn Art" (folder IDs in Claude's memory note `taleborn-drive-art-loop`). Process sheets with `tools/process_sprites.py LINE_ID SRC OUT` (`--alt` for -X sheets, `--clear-holes N`, `--drop-ticks`, `--fit-each`), copy to `assets/creatures/{front,back,icon,follow}/`, tick `creatures.csv`, rebuild game data. Reviews and requests go as NEW dated notes in Drive "6 Messages".

## Owner's standing decisions
- Creatures may NOD to famous characters but designs stay original (no signature outfit/emblem copies). The owner accepted this for the Toonvale mouse/sponge/Great Dane/duck.
- 50 new families per realm ON TOP of the originals; every path evolves at least twice.
- Toonvale opens fully black and white until Technicolor Crossing. One Toonvale family (Crooneal) nods to the 1930s jazz-age flapper singer.
- The move is called "Ember Rise". The gear menu is "the Wardrobe".
- ChatGPT will also make ALL non-creature art (UI, player layers, NPCs, tiles, buildings, backgrounds, items, gear, effects) after the creatures, from `WORLD_ART_PROMPTS.md`.
- Creature sprites: feet and base kept clear by default (no buildings, terrain, pedestals). Things at the feet are allowed only if they look good, and follower walk sheets are strictest because they must move with the player. Spirit partners, companions, auras and floating weapons that are part of a design ARE allowed (owner, 2026-11-28). Check hands and grips. SAK-14 Gogomingo/Standingo redo requested with their spirit fighter.

## Open to-do list (in order)
0. NEW (owner feedback 2026-11-29, after playing): Sakuraden's first Seal is far too easy and Petalfall feels empty. Rebuild the Sakuraden opening in the game:
   - The Rift Gate drops the player OUTSIDE town on a new route (e.g. "Torii Path"), with tall grass, wild Echoes and Challenger Echoweaver trainers, before reaching Petalfall.
   - Petalfall becomes a full town: many buildings you can enter, lots of NPCs (several with Echoes to battle), side quests and errands from `story/02_SAKURADEN.md` (including its Expanded section).
   - The Fist Seal takes real work: several required tasks in town and on the routes, more trainers, and a dojo gauntlet of students before Hayate, with tougher teams.
   - SAME RULE FOR EVERY REALM (owner, 2026-11-29): each realm's Rift Gate arrival is outside its first town on a route with wild Echoes and Challenger Echoweavers; every town is full of enterable buildings, NPCs with Echoes, errands and side quests; and every Seal needs real work (required tasks plus a gym gauntlet before the Master). Build every realm this way.
   - The player is now called an **Echoweaver** (renamed from Pathfinder everywhere on 2026-11-29).
1. DONE 2026-11-28: `WORLD_ART_PROMPTS.md` / `world_art.csv` (from `tools/build_world_art.py`, 2,382 prompts, 3,576 images) uploaded to Drive "4 Project Files" in parts (`world_art_parts/`, Drive limit ~3 MB). Still to build: process_sprites support for green-guide player layers, 4-row NPC sheets, 4x3 icon sheets, black-background effects.
2. DONE through batch 08 (2026-11-29): SAK-08 to SAK-31 approved, 174 creatures with art. Multi-form families may arrive as per-branch sheet sets (e.g. SAK-26-WIND-XF): process them with `tools/process_subset.py` (runs process_sprites on a list of dex numbers). Use `--clear-holes` for white trapped inside closed shapes. Next: ChatGPT continues after SAK-31; check "6 Messages" for new batch notes.
3. Still waiting on ChatGPT: SAK-06-W-r3 (Stretchcap row), Toonvale redos TOO-01/03/04/06 (original animals, own outfits), TOO-07 Doodlet F/B/I cleanup. CAP-03 hero/villain branch and all Sovereign 2-form sheets need engine support before they can go in.
4. Engine work from the "To build in the engine" checklist at the end of `story/10_GAME_SYSTEMS.md` (clock and calendar, Ascension checker with split prompts, Training Diary counters, moon, weather, ALIGN, field abilities, more gear effects).
5. Keep building the playable game beyond Phase 1 (Kagemori Forest onward).

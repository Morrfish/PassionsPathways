# CLAUDE.md: Mr. Morris's Game Studio

A GDevelop-style game maker for a high school class (separate from AI Studio: its own accounts, PINs and server, nothing shared). The name is "Mr. Morris's Game Studio" (two r's, two s's in Morris, apostrophe-s). The logo is `img/logo.png` (the owner's artwork; `img/logo-small.png` is the header copy).

## Plan
1. **Stage 1 (done):** editor + player, games saved in the browser (localStorage `mmgs.*`), download as a playable .html or a project file.
2. **Stage 2:** class-code sign-in with its own PINs, projects saved on a server (its own Cloudflare Worker + D1, not the AI Studio Worker), teacher dashboard to open, run and fix any student's game.
3. **Stage 3:** the Showroom: one link with a code where students play each other's games (sandboxed), challenges and voting.
4. **Stage 4:** extras (Claude helper that writes rules, Windows/Android export).

## Words students see
Things (objects), Powers (behaviors), Rules with WHEN/DO (events: conditions/actions), Counters (global variables), Levels (scenes).

## Layout (no build step, plain scripts)
- `js/art.js`: 16x16 pixel-art library (rows of palette letters, trimmed to visible pixels, drawn 3x), custom pictures (`project.art[id] = {src, scale, smooth, name, grid}`, keys `c:<id>`), shapes, `draw()`.
- `js/catalog.js`: every When/Do step and Power, and `compile()` which turns rules into JavaScript: `rule(n, () => checks, () => { actions })`. The Code tab shows exactly this and the engine runs exactly this. Code rules (`rule.code`) are pasted in as-is.
- `js/engine.js`: runtime. Picking works like GDevelop: a check like `touches("Player","Coin")` narrows which Coins the actions in that rule affect. Sounds are synthesized (WebAudio).
- `js/templates.js`: starter games (Jump and Run, Gem Maze, Space Blaster, Bat Clicker, Empty).
- `js/editor.js`: the editor UI. Rules reference things and levels by id (renames are safe); counters by name (renames update rules).
- Play runs in an `<iframe sandbox="allow-scripts">` (no same-origin) built from the three runtime files fetched as text plus the project JSON; the same HTML is the "Download playable game" file. The frame posts `{mmgs:'error'}` and `{mmgs:'esc'}` to the editor.
- Bump the `?v=` cache busters in `index.html` (and `VER` in editor.js) on every change.

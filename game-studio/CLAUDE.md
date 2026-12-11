# CLAUDE.md: Mr. Morris's Game Studio

A GDevelop-style game maker for a high school class (separate from AI Studio: its own accounts, PINs and server, nothing shared). The name is "Mr. Morris's Game Studio" (two r's, two s's in Morris, apostrophe-s). The logo is `img/logo.png` (the owner's artwork; `img/logo-small.png` is the header copy).

## Plan
1. **Stage 1 (done):** editor + player, games saved in the browser (localStorage `mmgs.*`), download as a playable .html or a project file.
2. **Stage 2 (done):** class-code sign-in with its own PINs, games saved on its own server, teacher dashboard (`teacher.html`) to open, run and fix any student's game, questions / update requests / messages / assignments with feedback, a big How-to (`help.html`). Also: keep a thing on every level, moving backgrounds and video, sounds and music, ~48 powers, recipes, touch controls.
3. **Stage 3:** the Showroom: one link with a code where students play each other's games (sandboxed), challenges and voting.
4. **Stage 4:** extras (Windows/Android export). The teacher-only Claude helper is done (below).

## Words students see
Things (objects), Powers (behaviors), Rules with WHEN/DO (events: conditions/actions), Counters (global variables), Levels (scenes).

## Layout (no build step, plain scripts)
- `js/art.js`: 16x16 pixel-art library (rows of palette letters, trimmed to visible pixels, drawn 3x), students' own pictures (`project.art[id] = {name, frames: [png data URLs], fps, scale, smooth}`, keys `c:<id>`; old games had `src`, which `openGame` turns into `frames`), shapes, `draw()` (with `o.frame` for animation).
- `js/artstudio.js`: the Art Studio tab (full width). Draw (pen, eraser, fill, line, box, circle, picker, magic eraser, move, crop, mirror, brush size), animation frames with onion skin and preview, bring in pictures (file picker, paste, drag and drop, several files as frames, sprite sheets cut by columns/rows), remove background (edge colour flood + soft edge), colour shift/colourful/brightness/contrast, recolour keeping shading, outline, trim, resize, flip, turn, "make it pixel art" (shrink + k-means colours). Max 256 px and 32 frames. Saves on Save, on leaving the tab and before Play. `forThing` gives the saved picture to a thing; `newThing` makes a thing from it.
- Things with several frames animate (`thing.anim`: always / moving / never). The `setPicture` Do step finds pictures by name (`GS_ART.byName`).
- `js/catalog.js`: every When/Do step and Power, and `compile()` which turns rules into JavaScript: `rule(n, () => checks, () => { actions })`. The Code tab shows exactly this and the engine runs exactly this. Code rules (`rule.code`) are pasted in as-is.
- `js/engine.js`: runtime. Picking works like GDevelop: a check like `touches("Player","Coin")` narrows which Coins the actions in that rule affect. Sounds are synthesized (WebAudio).
- `js/templates.js`: starter games (Jump and Run, Gem Maze, Space Blaster, Bat Clicker, Empty).
- `js/editor.js`: the editor UI. Rules reference things and levels by id (renames are safe); counters by name (renames update rules).
- Play runs in an `<iframe sandbox="allow-scripts">` (no same-origin) built from the three runtime files fetched as text plus the project JSON; the same HTML is the "Download playable game" file. The frame posts `{mmgs:'error'}` and `{mmgs:'esc'}` to the editor.
- Bump the `?v=` cache busters in `index.html` (and `VER` in editor.js) on every change.

## Server (stage 2)
- `worker/`: Cloudflare Worker **game-studio** (https://game-studio.macknmorris.workers.dev), D1 database **game-studio**, KV namespace **game-studio-media** (background videos, up to 10 MB; R2 is not enabled on the account). Nothing is shared with AI Studio. Deploy with `npx wrangler deploy` from `worker/`; schema in `schema.sql`.
- Secrets (never commit): `SESSION_SECRET`, `TEACHER_PASSWORD` (the starting password; the teacher can change it in ⚙️ Class settings, stored hashed in `settings`).
- Games are stored as JSON without pictures and sounds; each picture/sound is its own `game_assets` row (D1 rows max out near 2 MB). The client (`js/account.js`) sends only assets whose fingerprint changed. PUT sends `base` (the `updated_at` it loaded); a mismatch is a 409 and the editor offers "Open the newest copy" or "Keep mine".
- Student keys are `s:<slug of name>`; the teacher's key is `teacher`. Tokens are HMAC-signed and last 14 days.
- Local testing: `cd worker && npm install && npm run db:init:local && npm run dev` (port 8788, teacher password `test-teacher-pass`), then open the studio with `?api=http://localhost:8788` (`?api=default` goes back).
- Editor cloud mode: `cloud` is set when the open game lives on the server; `save()` then debounces to `cloudSave()`. `index.html?game=ID` opens a server game, `&play=1` plays it.
- **Claude helper (teacher only):** `worker/src/ai.js` (same approach as AI Studio: `@anthropic-ai/sdk`, streaming, server-side fallback). The editor's 🤖 Ask Claude (yellow teacher bar; `index.html?game=ID&claude=<note id or 1>` opens it prefilled from an inbox request) posts the game without picture/sound data plus `claudeReference()` (every power/step/picture key from the catalog) to `/api/admin/ai/fix`, which streams NDJSON `{progress}` then `{done, note, changes}`. `changes` holds only the replaced top-level parts; `applyClaude()` applies them in one `change()` so Undo takes them back. The key is `ANTHROPIC_API_KEY` (Worker secret) or one the teacher pastes in ⚙️ Class settings (kept in `settings.ai_key`, never returned). Spend is logged in `ai_log`, with a monthly cap (`settings.ai_cap`). `npm run dev` runs with `MOCK_AI=true` (no real Claude).

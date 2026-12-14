# CLAUDE.md: AI Studio

Students in *Foundations of Artificial Intelligence* (high school, Google Classroom) build small web apps with Claude, using the teacher's Claude API credits, inside limits the teacher sets. Setup steps for the teacher are in `SETUP.md`.

## Layout
- Static front end (GitHub Pages, ES modules, no build step): `index.html` (sign-in), `studio.html` + `js/studio.js` (student), `teacher.html` + `js/teacher.js` (dashboard).
- `js/templates.js` is shared: the server imports it to rebuild template prompts, so "templates only" mode can't be bypassed. Keep template ids stable.
- `js/preview.js` runs student apps in a sandboxed iframe (no `allow-same-origin`) with a CSP that blocks all network except maps (if `settings.maps_enabled`) and the hosts the teacher approved for that app (`net` = `{ maps, hosts }`, from `netFor` on the server). Never add `allow-same-origin` or open student HTML in a same-origin tab: it would expose the sign-in token.
- `worker/` is the Cloudflare Worker: `src/index.js` (routes, limits, streaming), `src/ai.js` (models, prices, system prompt, mock mode), `src/lib.js` (settings, tokens, PINs, lockout, optional Google ID token check). D1 schema in `worker/schema.sql`.

## Sign-in
Students: class code + first name/last initial + PIN (`/api/join`, `/api/signin`); user key is `s:` + name. Teacher: `TEACHER_PASSWORD` secret (`/api/teacher-login`). Google sign-in still works if `GOOGLE_CLIENT_ID` is set. 5 wrong tries lock a name for 15 minutes.

## Builds, changes and pictures
- First builds ask Claude for the whole file. Changes ask for small FIND/REPLACE edit blocks (`applyEdits` in `src/ai.js`), which cuts output tokens; if the edits don't apply, the server retries once as a full rewrite and the failed try is logged as `error` (not charged to the student).
- The build panel shows a live cost estimate (`estimate()` in `js/studio.js`); its prices must match `worker/src/ai.js`.
- Students can attach up to 4 reference pictures (shrunk to 1024 px JPEG in the browser). They're sent to Claude before the text and kept 90 days in the `EXPORTS` KV store (`img:<usage id>:<n>`) so the teacher can see them.

## Student helpers
- Pictures are **Guide** (Claude only looks) or **In my app**. In-app pictures are saved per app in the `assets` table as photo1, photo2, … (max 8); the app's code refers to them as `asset:photoN`, which keeps the code small and changes cheap. `inlineAssets` (server) swaps in the real pictures for downloads, exports and the teacher's views; `withAssets` (`js/studio.js`) does it for the student preview. Copies carry their pictures.
- The build rules ask Claude for detailed SVG art (shading, outlines, details) instead of plain shapes.
- The preview reports JavaScript errors to the studio with `postMessage` (one-line script added by `lockDown` in `js/preview.js`); the studio shows them with a **Fix it** button that fills in a request. Preview sizes: computer, tablet (820 px), phone (390 px).
- New apps take Claude's `<title>` as their name on the first build, only while still named after the template. Students rename by clicking the name.
- **Restore this version** (shown when viewing an older version) saves that version's code as the newest version ("Restored version N"), free, nothing deleted.
- **Make a copy** (`/api/projects/:id/copy`) starts a new app from one version. Prompt drafts are saved per app in `localStorage`; Ctrl+Enter builds.
- The teacher's **Message for students** (`settings.announcement`) shows at the top of every studio.

## Interrupted builds
- If the student's page closes mid-build, Cloudflare stops the server ~30 s later, so long builds die. The studio warns before leaving, blocks switching apps while building, and asks for a screen wake lock. Streamed text is batched (~250 ms) to use less CPU (the Free plan also stops builds that use too much).
- Running builds send a heartbeat (`ping` event every 30 s, and `usage.alive_at`). `sweepStale` marks a build `stopped` (0 credits) once its heartbeat has been silent 2 minutes (25 minutes for old rows without one). The studio's `stream()` (`js/api.js`) throws `CutOff` if nothing arrives for 80 s or the connection ends without `done`/`fail`.
- **Continue** (`/api/projects/:id/continue` for the student, `/api/admin/continue/:usageId` for the teacher, charged to the teacher): whole-file answers are saved in 8,000-character pieces while they stream (`partials` table), so a build cut off by the server or by running out of room can be finished. These models don't accept a prefilled answer, so Claude gets its text so far (`continueMessage` in `src/ai.js`) and is asked to repeat its last line and write the rest; `joinContinued` splices the two. A continuation is its own `usage` row with `cont_of` pointing at the cut-off one (now `continued`); `partialText` follows that chain, so a continuation can itself be continued. Pieces are deleted when the app is saved, and after 30 days. Test mode: a prompt containing `MOCKCUT` runs out of room halfway. Test: `node tests/continue.mjs`.
- Older behavior kept: `sweepStale` also stops builds still `running` after 25 minutes. The student gets "Put my request back"; the teacher gets **Run again** in Activity (`/api/admin/rerun/:usageId`): same prompt and model on the student's app, cost covered by the teacher, then the old row becomes `rerun`. Test: `node tests/rerun.mjs`.

## Messages and the showcase
- **Message one student** (`messages` table): teacher's Message button on Overview; the student sees it at the top of the studio until **Got it**.
- **Showcase** (`src/showcase.js`): the teacher makes prompts (`challenges`: number, category, prompt; status draft → voting → closed) and adds student apps to them (`entries`, each pinned to a version; "Use newest" updates it). Testers open `gallery.html` with the gallery code (`settings.gallery_code`, no account), play apps in the sandbox, and vote once per prompt (`votes`, keyed by a random id in their browser; they can change it while voting). Names are hidden as "App 1, App 2…" unless the teacher turns that off. The teacher picks the winner. **Build for a student** (`/api/admin/build-for`) makes a new app in a student's account from a prompt (e.g. one they missed), charged to the teacher, and can add it to the prompt. Test: `node tests/showcase.mjs`.

## Maps and connections
- **Maps** (`maps_enabled`, on by default): Google Maps keyless embeds (`maps.google.com/maps?...&output=embed`, plus an "Open in Google Maps" link; the sandbox allows popups to escape for that) and Leaflet 1.9.4 from unpkg with OpenStreetMap tiles served through the Worker (`/api/tiles/z/x/y.png`, cached 7 days; OSM and CARTO refuse sealed apps, so `fixTiles` rewrites their tile URLs to the proxy in the preview and in downloads/exports; the Worker's address is `PUBLIC_URL` in wrangler.toml). The allowed sources live in `MAP_SOURCES` (`js/preview.js`) and `MAPS_RULES` (`src/ai.js`); keep them in step. Not yet seen working against the real Google embed inside the sandbox.
- **Connections** (`connections` table): a student asks for one https host per request for one app; the teacher approves or denies in the Connections tab (the student gets a message). Approved hosts go into that app's preview CSP and into Claude's instructions; copies keep them. Test: `node tests/connections.mjs`.
- "In my app" pictures can be used as buttons, icons or sprites (Claude is told how to crop sprite sheets with background-position).

## Credits and bonus credits
- `usage.credits` is the real cost of each call. `usage.bonus_credits` is the part of it paid from bonus credits (set in `finishUsage`: whatever goes beyond the student's normal daily/weekly room). `usage.covered_credits` is the part the teacher covers: reading reference pictures (`imageCredits` in `src/ai.js`, about width x height / 750 tokens each). Daily and weekly limits count `credits - bonus_credits - covered_credits`; `error` rows count for nothing. `versions.credits` is what the student was charged. Test: `node tests/pictures.mjs`.
- Bonus requests (`bonus_requests`): `bonus_amount` credits each, `bonus_per_month` per calendar month in the school time zone; denied requests don't count toward the monthly number. The teacher can also **Give credits** directly (`/api/admin/give-credits`): an approved row with `from_teacher = 1` (doesn't count as a request) plus a message to the student. Test: `node tests/bonus.mjs`.

## Exports
Approved versions export as .html instantly, or as Windows (Neutralino) / Android (Capacitor) apps built by `.github/workflows/ai-studio-export.yml` (`ai-studio/export/build.mjs`). The Worker dispatches the workflow with a one-time token (needs the `GITHUB_TOKEN` secret); the build fetches the HTML and PUTs the file back; files live 14 days in KV (25 MB max each). Pushes that touch `ai-studio/export/` build a sample app as a test.

## Rules
1. The Anthropic API key lives only in the Worker secret. Never put it in front-end code or the repo.
2. Never send student names or emails to the API. `metadata.user_id` is an anonymous hash.
3. Credits: 1 credit = $0.01 of API cost, computed server-side from `usage` on each response. Prices are in `worker/src/ai.js`; update them when model prices change.
4. Every limit is enforced on the server (`gate()` in `src/index.js`); the front end only mirrors it.
5. This tool necessarily sends prompts to Anthropic. That differs from `ai-lab/`, which must stay fully offline. Don't copy this pattern into `ai-lab/`.
6. Brand and footer match the AI Lab: navy/cyan/amber, Atkinson Hyperlegible + Bricolage Grotesque, TECH footer with Dr. Morris's name and email.

## Testing
Test mode needs no API key (`MOCK_AI`, `DEV_LOGIN`; teacher password `test-teacher-pass`). After a schema change, add a `worker/migrate-NNN-*.sql` file and run it on the live database.
```
cd worker && npm install && npm run db:init:local && npm run dev   # terminal 1
python3 -m http.server 8080                                         # terminal 2, from ai-studio/
node tests/e2e.mjs                                                  # 38 checks, needs Playwright
```

## Good next tasks
- Assignments: tie a template to a due date and see submissions in one place.
- Class gallery of approved apps that students can remix.
- Side-by-side model comparison on the same prompt.
- Google Classroom roster import (needs extra OAuth scopes and IT approval).

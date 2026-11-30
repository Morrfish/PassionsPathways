# CLAUDE.md: AI Studio

Students in *Foundations of Artificial Intelligence* (high school, Google Classroom) build small web apps with Claude, using the teacher's Claude API credits, inside limits the teacher sets. Setup steps for the teacher are in `SETUP.md`.

## Layout
- Static front end (GitHub Pages, ES modules, no build step): `index.html` (sign-in), `studio.html` + `js/studio.js` (student), `teacher.html` + `js/teacher.js` (dashboard).
- `js/templates.js` is shared: the server imports it to rebuild template prompts, so "templates only" mode can't be bypassed. Keep template ids stable.
- `js/preview.js` runs student apps in a sandboxed iframe (no `allow-same-origin`) with a CSP that blocks all network. Never add `allow-same-origin` or open student HTML in a same-origin tab: it would expose the sign-in token.
- `worker/` is the Cloudflare Worker: `src/index.js` (routes, limits, streaming), `src/ai.js` (models, prices, system prompt, mock mode), `src/lib.js` (settings, tokens, Google ID token check). D1 schema in `worker/schema.sql`.

## Rules
1. The Anthropic API key lives only in the Worker secret. Never put it in front-end code or the repo.
2. Never send student names or emails to the API. `metadata.user_id` is an anonymous hash.
3. Credits: 1 credit = $0.01 of API cost, computed server-side from `usage` on each response. Prices are in `worker/src/ai.js`; update them when model prices change.
4. Every limit is enforced on the server (`gate()` in `src/index.js`); the front end only mirrors it.
5. This tool necessarily sends prompts to Anthropic. That differs from `ai-lab/`, which must stay fully offline. Don't copy this pattern into `ai-lab/`.
6. Brand and footer match the AI Lab: navy/cyan/amber, Atkinson Hyperlegible + Bricolage Grotesque, TECH footer with Dr. Morris's name and email.

## Testing
Test mode needs no API key (`MOCK_AI`, `DEV_LOGIN`):
```
cd worker && npm install && npm run db:init:local && npm run dev   # terminal 1
python3 -m http.server 8080                                         # terminal 2, from ai-studio/
node tests/e2e.mjs                                                  # 17 checks, needs Playwright
```

## Good next tasks
- Not yet tested against the real Claude API or real Google sign-in (needs the teacher's keys).
- Assignments: tie a template to a due date and see submissions in one place.
- Class gallery of approved apps that students can remix.
- Side-by-side model comparison on the same prompt.
- Google Classroom roster import (needs extra OAuth scopes and IT approval).

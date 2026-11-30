# AI Studio setup guide

AI Studio lets students build small web apps with Claude, using your Claude API credits, inside limits you set. This guide takes about an hour the first time.

**How the pieces fit**

| Piece | Where it lives | What it does |
|---|---|---|
| Website (sign-in, studio, teacher dashboard) | This repo on GitHub Pages: `https://morrfish.github.io/PassionsPathways/ai-studio/` | What students and you see |
| Server | A Cloudflare Worker (the `worker/` folder) | Keeps your API key secret, checks sign-ins, enforces limits, saves projects |
| Database | Cloudflare D1 (free) | Students, projects, versions, usage, download requests |
| AI | Your Claude API account | Builds the apps |
| Sign-in | Google | Students use their school Google accounts |

Your API key only ever lives on the server. Students never see it, and the website never has it.

---

## 1. Claude API: key and spending cap

1. Sign in at **platform.claude.com** (the Claude Console).
2. Add credits under **Billing**. Prepaid credits mean you can never be charged more than you put in.
3. Set a **monthly spend limit** under **Settings → Limits**. This is your hard safety net, separate from the per-student limits in AI Studio.
4. Optional but recommended: create a separate **workspace** called "AI Studio" so its key and spending are tracked apart from anything else you use the API for.
5. Create an **API key** (in that workspace). Copy it somewhere safe for step 4. Don't paste it into any file in this repo.

**What it costs.** One "build me an app" request is roughly 2,000 tokens in and 8,000 out:

| Model | Per build | 30 students × 50 builds |
|---|---|---|
| Haiku 5.5 | about $0.004 | about $6 |
| Sonnet 5.5 | about $0.08 | about $120 |
| Opus 5.5 | about $0.17 | about $250 (off by default) |

Asking for changes to a big app costs more than a first build, because Claude rereads the whole app each time.

## 2. Cloudflare account

1. Sign up at **dash.cloudflare.com** (free).
2. Recommended: the **Workers Paid** plan ($5/month). The free plan caps the computing time of each request, and streaming a long app can hit that cap. You can start on free and upgrade if students see "Something went wrong while building."

## 3. Google sign-in

1. Go to **console.cloud.google.com** signed in with your **school** Google account, and create a project named "AI Studio".
2. **APIs & Services → OAuth consent screen.** Choose **Internal** (only people in your school's Google Workspace can sign in). App name: AI Studio. Support email: yours.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID.**
   - Application type: **Web application**
   - Authorized JavaScript origins: `https://morrfish.github.io` and `http://localhost:8080`
4. Copy the **Client ID** (it ends in `.apps.googleusercontent.com`).
5. **Ask your district IT** to allow it. Google Workspace for Education often blocks apps for students under 18 until an admin marks them as trusted (Admin console → Security → Access and data control → API controls → App access control). Give them the Client ID.

## 4. Put the server online

You need Node.js installed (nodejs.org). In a terminal:

```bash
cd ai-studio/worker
npm install
npx wrangler login
npx wrangler d1 create ai-studio
```

The last command prints a `database_id`. Paste it into `worker/wrangler.toml` in place of `REPLACE_WITH_YOUR_DATABASE_ID`. In the same file, set:

- `GOOGLE_CLIENT_ID`: the Client ID from step 3
- `ALLOWED_DOMAINS`: your school's email domain (already `blufftonschools.org`)
- `TEACHER_EMAILS`: your email (add a co-teacher with a comma)

Then:

```bash
npm run db:init
npx wrangler secret put ANTHROPIC_API_KEY
npx wrangler secret put SESSION_SECRET
npx wrangler deploy
```

- For `ANTHROPIC_API_KEY`, paste the key from step 1.
- For `SESSION_SECRET`, paste any long random text (40+ characters, mash the keyboard). It signs student sessions.
- `deploy` prints your server address, like `https://ai-studio.yourname.workers.dev`.

## 5. Point the website at the server

Edit `ai-studio/js/config.js`:

- `API_BASE`: the address from `deploy`
- `GOOGLE_CLIENT_ID`: the Client ID from step 3

Commit and push. GitHub Pages publishes it in a minute or two.

## 6. First run

1. Open `https://morrfish.github.io/PassionsPathways/ai-studio/` and sign in. Your email is in `TEACHER_EMAILS`, so you land on the **teacher dashboard**.
2. Open **Limits and settings**. Check the daily and weekly credits, which models are on, and class hours. Optionally set a **class code**.
3. Click **Open the studio** and build one app yourself to check everything works.
4. Post the link in **Google Classroom**.

---

## Everyday use

- **Pause students** (top of the dashboard) stops all credit use at once. Students can still view and edit their apps.
- **Daily limit** per student: type a number on the Overview tab to give one student more or less.
- **Download requests**: preview the app, read the reflection, then approve or send it back with a note.
- **Activity**: every prompt, the model used, its cost, and a View app button.
- **Download usage (CSV)** for records.

## Trying it without spending anything

Test mode runs everything on your computer with a sample app instead of Claude:

```bash
cd ai-studio/worker && npm install && npm run db:init:local && npm run dev
```

In a second terminal, from `ai-studio/`:

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080` and use the test sign-in box. `morrisc@blufftonschools.org` opens the teacher dashboard; any other email is a student. The automated check is `node tests/e2e.mjs` (needs Playwright).

To try test mode with real Claude, remove `--var MOCK_AI:true` from the `dev` script in `worker/package.json` and put `ANTHROPIC_API_KEY=...` in a file named `worker/.dev.vars` (already ignored by git).

## Privacy and safety

- Prompts and app code go to Anthropic's API to be processed. Student names and emails are **not** sent; each request carries only an anonymous ID.
- Anthropic does not train its models on API data by default.
- Every build gets school rules from the server (appropriate content, no tools for cheating, phishing or collecting personal information). You can add your own rules in **Limits and settings**.
- Student apps run in a locked-down preview: they can't reach the internet, this website, or the student's sign-in.
- Everything students do is visible to you on the dashboard. Tell students that up front.
- Check your district's policy on AI tools and student data before launch.

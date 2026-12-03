# AI Studio setup guide

AI Studio lets students build small web apps with Claude, using your Claude API credits, inside limits you set. This guide takes about 20 minutes.

**How the pieces fit**

| Piece | Where it lives | What it does |
|---|---|---|
| Website (sign-in, studio, teacher dashboard) | This repo on GitHub Pages: `https://morrfish.github.io/PassionsPathways/ai-studio/` | What students and you see |
| Server | A Cloudflare Worker (the `worker/` folder) | Keeps your API key secret, checks sign-ins, enforces limits, saves projects |
| Database | Cloudflare D1 (free) | Students, projects, versions, usage, download requests |
| AI | Your Claude API account | Builds the apps |
| App exports | GitHub Actions in this repo + Cloudflare KV storage | Turns approved apps into Windows and Android apps |
| Sign-in | Built in | Class code, name and PIN; a password for the teacher |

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

## 3. Put the server online

Already done for this class: the server runs at `https://ai-studio.macknmorris.workers.dev` with its database. To set up a new copy from scratch, install Node.js, then:

```bash
cd ai-studio/worker
npm install
npx wrangler login
npx wrangler d1 create ai-studio        # paste the database_id it prints into wrangler.toml
npm run db:init
npx wrangler secret put SESSION_SECRET  # any long random text
npx wrangler deploy
```

Put the address `deploy` prints into `API_BASE` in `ai-studio/js/config.js`.

## 4. Add your two secrets in Cloudflare

In **dash.cloudflare.com** → **Workers & Pages** → **ai-studio** → **Settings** → **Variables and Secrets** → **+ Add**. Add each of these with **Type: Secret** (not Text, which gets wiped when the server is updated):

| Name | Value |
|---|---|
| `ANTHROPIC_API_KEY` | your `sk-ant-...` key from step 1 |
| `TEACHER_PASSWORD` | a password you choose (8+ characters) for the teacher dashboard |

Leave `SESSION_SECRET` alone; it keeps students signed in.

## 5. First run

1. Open `https://morrfish.github.io/PassionsPathways/ai-studio/`, click **Teacher sign-in**, and use your teacher password.
2. The dashboard shows your **class code**. Check **Limits and settings**: daily and weekly credits, models, class hours, the whole-class daily cap, and whether new students wait for you to let them in.
3. Click **Open the studio** and build one app yourself to check the Claude key works.
4. Post the link in **Google Classroom** and put the class code on the board.

## How students sign in

- **First time:** **I'm new** → class code, first name and last initial ("Ava M."), and a 4 to 8 digit PIN.
- **After that:** **Sign in** → name and PIN.
- **Forgot a PIN:** on the dashboard, click **Reset PIN** next to their name (twice to confirm). They choose **I'm new** and pick a new PIN; their apps stay.
- 5 wrong PINs lock that name for 15 minutes.
- To stop new sign-ups (for example, after everyone has joined), change the class code.

Google sign-in is optional and off. To turn it on later, create an OAuth client ID in Google Cloud and put it in `GOOGLE_CLIENT_ID` in both `js/config.js` and `worker/wrangler.toml`.

## Windows and Android exports (optional)

Approved apps can always be downloaded as a web page (.html). To also let students export **Windows (.exe)** and **Android (.apk)** apps, AI Studio asks GitHub to build them (`.github/workflows/ai-studio-export.yml`), then keeps the finished file for 14 days for the student to download. It needs a GitHub token that can start that build:

1. Go to **github.com/settings/personal-access-tokens/new** (Settings → Developer settings → Fine-grained tokens → Generate new token).
2. **Name:** `AI Studio exports`. **Expiration:** 1 year.
3. **Repository access:** Only select repositories → **Morrfish/PassionsPathways**.
4. **Permissions → Repository permissions → Actions:** **Read and write**. Leave everything else as is.
5. **Generate token** and copy it.
6. In Cloudflare (**ai-studio → Settings → Variables and Secrets → + Add**), add it with **Type: Secret**, name `GITHUB_TOKEN`.

Students then see **Build** next to Windows and Android in the **Export** window. A Windows build takes about 2 minutes, Android about 5. You can turn exports off in **Limits and settings**.

Notes for students: Windows may show "Windows protected your PC" (choose **More info → Run anyway**) because the app isn't signed by a company. Android asks to allow installing apps from that source. School-managed devices may block both.

## Everyday use

- **Message for students:** type it at the top of the Overview tab and click **Post**. It shows at the top of every student's studio until you change or clear it, which is handy for the day's challenge.
- **Student apps:** every student's apps, newest first, with **View**, **Download** (.html) and **All versions** (each version downloadable). **Download all (.zip)** saves the latest version of every app, one folder per student.
- **Credit requests:** a student who is running low can ask for bonus credits (20 per request, 2 requests a month, set in **Limits and settings**). Approve or deny them in the **Credit requests** tab. Bonus credits are used only after the student's regular credits run out and expire at the end of the month. Running out never deletes anything: students can still open, edit and export their apps.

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

Open `http://localhost:8080`. The teacher password is `test-teacher-pass`; the dashboard shows the class code students use. The automated check is `node tests/e2e.mjs` (needs Playwright).

To try test mode with real Claude, remove `--var MOCK_AI:true` from the `dev` script in `worker/package.json` and put `ANTHROPIC_API_KEY=...` in a file named `worker/.dev.vars` (already ignored by git).

## Privacy and safety

- AI Studio doesn't collect emails. Students give only a first name and last initial.
- Prompts and app code go to Anthropic's API to be processed. Student names are **not** sent; each request carries only an anonymous ID.
- Anthropic does not train its models on API data by default.
- Every build gets school rules from the server (appropriate content, no tools for cheating, phishing or collecting personal information). You can add your own rules in **Limits and settings**.
- Student apps run in a locked-down preview: they can't reach the internet, this website, or the student's sign-in.
- Everything students do is visible to you on the dashboard. Tell students that up front.
- Check your district's policy on AI tools and student data before launch.

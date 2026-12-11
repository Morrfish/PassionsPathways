# Copy the game builds to the Synology NAS

`nas-sync.py` copies the newest build of every app from GitHub to the NAS. DSM's Task Scheduler runs it every few hours. The NAS reaches out to GitHub itself, so **no ports are opened** on the home network.

What it copies:

| Kind | Apps | Where they come from |
|---|---|---|
| Public builds | Every app (Xeno Swarm, Hearthguard, Taleborn, Morris Mayhem, Ink Dojo, Specimen Zero…) | GitHub Releases (free, nothing to sign in to) |
| Private builds | Anything still saved only as an Actions build (for example the 12 Frights Steam build) | Actions builds, kept on GitHub for **1 day**. Needs the optional token (step 2). |

On the NAS it looks like `GameBuilds/Builds/<app>/<date-time>/<files>`. The newest **3** versions of each app are kept and older ones are deleted. `Builds/sync.log` says what happened each run.

## Setup (DSM 7, about 10 minutes)

### 1. Put the script on the NAS
1. In **File Station**, make a folder, for example `GameBuilds` on volume 1. Its path is then `/volume1/GameBuilds`.
2. Download `nas-sync.py` from this folder on GitHub (open the file → **Download raw file**) and upload it into `GameBuilds`.

### 2. (Optional) Make a read-only GitHub token
Skip this step unless you want private builds too: every app is on public Releases, and those need no token.

1. On github.com: your picture → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. Name: `Synology builds`. Expiration: the longest offered (put a reminder in your calendar to renew it).
3. **Repository access** → **Only select repositories** → `PassionsPathways`.
4. **Permissions** → **Repository permissions** → **Actions: Read-only**. Leave everything else alone.
5. **Generate token** and copy it.
6. On your computer, open Notepad, paste the token **on its own**, and save it as `token.txt`. Upload it into `GameBuilds` next to the script.

The token can only *read* builds of this one repository. Don't paste it into chats, emails or anything else. If it ever leaks, delete it on that same GitHub page and make a new one.

### 3. Schedule it
1. **Control Panel** → **Task Scheduler** → **Create** → **Scheduled Task** → **User-defined script**.
2. **General**: Task name `Copy game builds`. User: your admin account (it must be allowed to write to `GameBuilds`).
3. **Schedule**: Run on the following days → **Daily**. First run time `00:15`. Frequency **Every 3 hours**. Last run time `21:15`.
4. **Task Settings** → Run command → User-defined script:
   ```
   python3 /volume1/GameBuilds/nas-sync.py
   ```
   Optional: tick **Send run details by email** and **only when the script terminates abnormally** to get an email when something goes wrong.
5. **OK**.

### 4. Run it once now
Select the task → **Run**. The first run copies everything (several GB, mostly Taleborn), so give it a while. Then open `GameBuilds/Builds/sync.log` and look for `done` at the end.

## If something goes wrong (check `sync.log`)
- **`python3: command not found`** (shown in the task's results): open **Package Center**, install **Python 3.11** (or 3.9), then change the command to `/usr/local/bin/python3 /volume1/GameBuilds/nas-sync.py`.
- **`GitHub said 401` or `403`**: the token in `token.txt` is wrong or expired. Make a new one (step 2).
- **`no token.txt: skipping private builds`**: normal if you skipped step 2. Otherwise `token.txt` isn't in the same folder as the script.
- **The NAS was off for more than a day**: a private build may have expired before it was copied. Run that app's build again from the GitHub **Actions** tab (**Run workflow**).

Settings you can change: set `NAS_KEEP=5` before the command to keep 5 versions per app (`NAS_KEEP=5 python3 /volume1/GameBuilds/nas-sync.py`), or `NAS_DEST=/volume1/Somewhere` to put the builds in another folder.

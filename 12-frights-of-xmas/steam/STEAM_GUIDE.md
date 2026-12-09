# Putting The 12 Frights of Xmas on Steam: step by step

> **Check the numbers against Steamworks.** I couldn't open Valve's partner site from where I built this, so the fees, waiting times and image sizes below are what Steam used as of my last information. Steamworks shows the current requirements next to every upload box, so it's easy to double-check as you go.

## 1. Sign up (about a week, mostly waiting)
1. Go to **partner.steamgames.com** and sign in with the Steam account you want to own the game.
2. Fill in the company or personal details, **bank information** and **tax interview** (for a US person this is a W-9 form). Valve verifies your identity, which can take a few days.
3. Pay the **Steam Direct fee**: $100 per game. Valve gives it back once the game has earned $1,000.
4. You can't release a game until **30 days after paying the fee**, so pay early.

## 2. Set up the store page (allow 2 weeks or more)
In Steamworks, open the app, then **Store Admin**.
1. **Description, tags, languages, system requirements:** copy them from `STORE_PAGE.md`.
2. **Graphics:** upload the files in `store-art/`:

| Steamworks slot | File |
|---|---|
| Header Capsule (920x430) | `header_capsule_920x430.png` |
| Small Capsule (462x174) | `small_capsule_462x174.png` |
| Main Capsule (1232x706) | `main_capsule_1232x706.png` |
| Vertical Capsule (748x896) | `vertical_capsule_748x896.png` |
| Page Background (1438x810) | `page_background_1438x810.png` |
| Library Capsule (600x900) | `library_capsule_600x900.png` |
| Library Header (920x430) | `library_header_920x430.png` |
| Library Hero (3840x1240) | `library_hero_3840x1240.png` |
| Library Logo (transparent) | `library_logo_787x720.png` |
| Community Icon (184x184) | `community_icon_184x184.jpg` |
| Client / shortcut icon (.ico) | `app_icon.ico` |

3. **Screenshots:** upload at least five from `screenshots/`.
4. **Trailer:** optional but strongly recommended. A 30 to 60 second clip of nights 1, 7 and 9 plus the escape run works well. Record it with OBS (free) while playing the Windows build.
5. **Content survey:** see the notes in `STORE_PAGE.md` (jump scares, flashing lights, AI disclosure).
6. **Submit the store page for review.** Valve usually takes a few business days.
7. Once it's approved, publish it as **Coming Soon**. It has to be visible for at least **2 weeks** before release, so people can wishlist it.

## 3. Get the Windows build
Every change to the game on `main` builds a fresh Windows version on GitHub.
1. Open the repository on GitHub, then **Actions**, then **12 Frights Windows (Steam)**.
2. Click the newest green run and download **12-Frights-Steam-Windows** at the bottom.
3. Unzip it. That folder (with `12FrightsOfXmas.exe` inside) is exactly what goes on Steam. Double-click the exe to test it first.

The app opens full screen (F11 or Alt+Enter switches to a window) and has a **Quit Game** button on the title screen.

## 4. Upload the build with SteamPipe
1. In Steamworks, open **SteamPipe > Depots** and note your **App ID** and the **Depot ID** Valve created for you.
2. Download the **Steamworks SDK** from the Steamworks site and unzip it.
3. Copy the unzipped game folder into `sdk/tools/ContentBuilder/content/12frights/`.
4. Copy the two files from `upload/` into `sdk/tools/ContentBuilder/scripts/`. In both, replace `APPID` and `DEPOTID` with your real numbers (in the file names too).
5. Run `sdk/tools/ContentBuilder/builder/steamcmd.exe`, then type:
   ```
   login YOUR_STEAM_USERNAME
   run_app_build ..\scripts\app_build_APPID.vdf
   quit
   ```
   (use your App ID in the file name). Steam Guard will ask for a code the first time.
6. In Steamworks, open **SteamPipe > Builds**, find the new build and **set it live on the default branch**.
7. Under **Installation > General**, add a **launch option**: executable `12FrightsOfXmas.exe`, operating system Windows.
8. Publish the changes (**Publish** tab), install the game through your Steam library and play it start to finish.

## 5. Release
1. Request a **build review** from Steamworks (a few business days).
2. Pick a release date at least 2 weeks after Coming Soon went live and 30 days after paying the fee. For a Christmas game, aim for early to mid December.
3. Set the price (similar short indie horror games sell for about $4.99 to $7.99) and press **Release** on the day.

## Things to decide
- **The free web version.** The game is free to play at morrfish.github.io/PassionsPathways/12-frights-of-xmas/. You could keep it free as a demo, cut it down to the first few nights as a demo, or take it down when the Steam version launches.
- **Saves and Steam Cloud.** Saves are kept in the app's own storage on the player's PC. Steam Cloud is left off for version 1. It can be added later.
- **Achievements and the Steam overlay** need Steam's SDK in the game. They're optional and can come in an update.

## Updating the game later
Change the game, let GitHub build a new Windows version, download it, replace the folder in `content/12frights/`, run `run_app_build` again, and set the new build live.

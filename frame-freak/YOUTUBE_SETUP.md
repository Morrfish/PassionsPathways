# Posting from Frame Freak straight to YouTube

Frame Freak can upload a finished movie directly to a YouTube channel (record → **📤 Post to YouTube**).
YouTube only accepts uploads from apps registered with Google, so the owner of this copy of Frame Freak
does a one-time setup (about 10 minutes, free) and gets a **Client ID**.

## 1. Make a Google Cloud project
1. Open <https://console.cloud.google.com/projectcreate> (sign in with the Google account that should own the app).
2. Name it **Frame Freak** → **Create**.

## 2. Turn on the YouTube Data API
1. Open <https://console.cloud.google.com/apis/library/youtube.googleapis.com> (make sure the Frame Freak project is selected at the top).
2. Click **Enable**.

## 3. Set up the sign-in (OAuth consent) screen
1. Go to **APIs & Services → OAuth consent screen** (on newer consoles: **Google Auth Platform → Branding / Audience**).
2. User type: **External**. App name: **Frame Freak**. Add your email for support and developer contact.
3. Scopes (Data access): add `.../auth/youtube.upload` and `.../auth/youtube.readonly`.
4. **Test users / Audience**: add every Google account that will post videos (your own, a class account…). While the app is in *Testing*, only these accounts can sign in (up to 100).

## 4. Create the Client ID
1. **APIs & Services → Credentials → Create credentials → OAuth client ID**.
2. Application type: **Web application**. Name: *Frame Freak web*.
3. **Authorized JavaScript origins** → add the address Frame Freak is opened from:
   - `https://morrfish.github.io` (the hosted site)
   - `http://localhost:8000` only if you also test it on your own computer
4. **Create** and copy the **Client ID** (it ends in `.apps.googleusercontent.com`). You do *not* need the client secret.

## 5. Put the Client ID into Frame Freak
Either:
- **For everyone using the site:** paste it into `frame-freak/js/config.js` → `export const YT_CLIENT_ID = '…';` and publish; or
- **Just for one browser:** in Frame Freak open **Scene → Video export → ⚙ Set up YouTube posting** and paste it there.

A Client ID is not a password — it only tells Google which app is asking. It is safe to keep in the code.

## Good to know
- **Uploads start as Private.** Google keeps videos from new, unreviewed apps private. Open the video in **YouTube Studio** and set it to Public/Unlisted, or ask Google to review the app (*OAuth consent screen → Publish app*, then the YouTube API compliance audit) to lift this.
- **Daily limit:** the free YouTube API quota allows roughly 6 uploads per day per project. More uploads fail until the next day (uploading through youtube.com still works).
- **Made for kids:** Frame Freak asks this every time; YouTube requires an honest answer (COPPA). Videos made by or for students are usually *made for kids*.
- **Only on the website:** Google signs people in only on the web addresses listed in step 4. The Windows and Android apps save the video and open YouTube's upload page (Android can also share straight to the YouTube app).
- **No channel yet?** The Google account needs a YouTube channel: open youtube.com → profile → *Create a channel* first.

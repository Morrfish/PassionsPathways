# Suno Downloader

Paste a Suno link and save the song as an MP3, with no download limit. It also
saves the song's video and cover art. It works with song links
(`suno.com/song/…`), short share links (`suno.com/s/…`), playlist links, and
many links at once.

Browsers aren't allowed to download straight from Suno, so the page uses a
small Cloudflare worker ([`worker.js`](worker.js)) to fetch the file and hand it
back as a download. The worker needs no keys and keeps no count.

## Set up the worker (one time)

1. Go to <https://dash.cloudflare.com>, open **Workers & Pages**, choose
   **Create → Create Worker**, name it `suno-downloader` and press **Deploy**.
2. Press **Edit code**, replace everything with [`worker.js`](worker.js) and press **Deploy**.
3. Its address should be `https://suno-downloader.macknmorris.workers.dev`.
   If it is different, put the new address in `var WORKER_URL = '…'` near the
   top of the script in [`index.html`](index.html).

Opening the worker's address should show `{"ok":true,"service":"Suno Downloader"}`.

## Good to know

- Only **public** songs can be downloaded.
- MP3 is the quality Suno shares publicly. WAV needs your Suno account, so get
  it from Suno itself.
- Cloudflare's free plan allows 100,000 worker requests a day, far more than
  you will use.

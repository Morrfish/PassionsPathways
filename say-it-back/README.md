# Say It Back

Listen to someone speaking another language and get:
- what they said, in their language and spelled out the way it sounds,
- what it means in English,
- four replies you can say back, each with the English meaning, the words in their language and an
  easy sound-it-out spelling (CAPITAL syllables get the stress), with buttons to hear it at normal or slow speed.

"Say my own words" turns anything you type in English into the same kind of card.

## Two ways to use it
- **On claude.ai** (`index.html` published as an artifact): uses claude.ai's mic, Claude and voices. No key needed.
- **Android app**: uses the phone's own speech recognizer (set to the language you pick, so it hears
  the language itself), the phone's voices, and Claude through your own API key. Put a key from
  [console.anthropic.com](https://console.anthropic.com/settings/keys) in **Settings** at the bottom
  of the app. It's saved only on the phone and sent only to Anthropic, which bills the key.
  If "Hear it" says there's no voice, add one in Android **Settings → Text-to-speech → Install voice data**.

## Getting the APK
Every push that changes `say-it-back/` runs the **Say It Back Android** GitHub Action. Open the run in
the repo's **Actions** tab and download **SayItBack-Android**; unzip it to get `SayItBack.apk`. Copy it
to the phone, open it and allow "install unknown apps" when Android asks. New builds install over the old one.

`mobile/` is the Capacitor (Android) shell; `mobile/copy-app.js` copies `index.html` into it.

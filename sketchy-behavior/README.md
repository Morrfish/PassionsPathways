# Sketchy Behavior

A party pack of drawing games for 3 to 10 people. The TV runs the show and everyone draws on their own phone.

- **Museum of Lies**: draw something ridiculous, then everyone invents a fake title for it.
- **Frankenfriends**: one person draws the head, another the body, another the legs.
- **Squiggle Rescue**: everyone turns the same squiggle into something and wins awards they may not want.
- **The Clueless One**: everyone draws the same thing, except one person who has to fake it.

## Where it lives

It's part of the PassionsPathways site, in `sketchy-behavior/`. The only file the game needs is `index.html`, so it also runs on any other website.

## Play

1. Open the site on a laptop connected to the TV and choose **This is the TV**.
2. Everyone scans the QR code, or opens the site and types the room code.
3. The first person to join picks the game from their phone.

Phones connect to the TV directly with [PeerJS](https://peerjs.com), using its free public server to find each other. There is no database and there are no keys.

## Change it

| File | What's in it |
| --- | --- |
| `src/content.js` | Prompts, awards, bot answers and the word filter. Start here. |
| `src/main.js` | The games, phone screens, TV screens, sound and networking |
| `src/page.html` | Page layout and styles |
| `build.js` | Combines everything into `index.html` |

Don't edit `index.html` by hand, because the build overwrites it. After a change, from this folder:

```
npm install
npm run build
```

`npm start` serves it on your own computer at port 8080. Add `?speed=5` to the TV's address to fast-forward the timers while testing.

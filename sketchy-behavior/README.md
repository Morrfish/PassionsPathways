# Sketchy Behavior

Twenty party games for 3 to 20 people. The TV runs the show and everyone plays on their own phone. Every game keeps score and crowns a winner.

| Drawing | Writing and bluffing | Trivia, guessing and voting |
| --- | --- | --- |
| Museum of Lies | Sounds Fake | Raise Your Hand |
| Frankenfriends | Smart Mouths | Close Enough |
| Squiggle Rescue | Split Decision | Line 'Em Up |
| The Clueless One | Word Salad | The Blame Game |
| Show and Tell | Not a Real Word | Spoiled Rotten |
| Terrible Inventions | Wrong Question | |
| Worst Shirt Ever | | |
| Doodle Dome | | |
| Whisper Doodle | | |

**Characters.** After joining, each player picks one of 20 parody artists (Vincent Van Gone, Andy Warthog, Bob Sauce...) and can read a short bio with a true fact about the real one. Each character is used once per room and turns the phone into its own controller. Players can also draw their own face.

**Drawing.** The pad has eight colors, an eraser and a color wheel for any other color. Each phone keeps its last 30 drawings, plus any finished Frankenfriends monsters its player helped draw, under **My drawings**, where they can be saved as pictures.

**The audience.** While they wait, players can throw 18 things at the TV, or draw or type their own (the word filter applies, and homemade throws show the thrower's name). When someone is presenting in Show and Tell or Terrible Inventions, half the audience can vote for 15 more seconds (up to four times), and more than half can vote to move on.

**Art Show.** Two to four teams play 5 to 10 games in a row. Each game adds the team's average (0 to 1000), so uneven teams are fair. Awards Night follows: a final masterpiece, Best of Show, Most Likely to Confuse a Museum, and awards for things like throwing the most tomatoes.

## Where it lives

It's part of the PassionsPathways site, in `sketchy-behavior/`, and it's listed in the arcade (`arcade/games.js`). The game needs `index.html` and the `art/` folder.

## Play

1. Open the site on a laptop connected to the TV and choose **This is the TV**.
2. Everyone scans the QR code, or opens the site and types the room code.
3. Everyone picks a character. The first person to join is the boss and picks the game, or plans an Art Show.

**Add bot** fills empty seats. Phones connect to the TV directly with [PeerJS](https://peerjs.com), using its free public server to find each other. There is no database.

**The relay.** Some networks (school, guest Wi-Fi, cellular) block direct connections. If a phone isn't in after 4 seconds, it goes through our own relay, `sketchy-behavior-relay` on Cloudflare. The relay passes messages along and stores nothing. Its code is in `relay/`. To publish a change, run `npx wrangler deploy` in that folder. To test it on your own computer, run `npx wrangler dev --port 8790` there and add `?relay=ws://127.0.0.1:8790&via=relay` to the game's address.

## Change it

| File | What's in it |
| --- | --- |
| `src/content.js` | Prompts for the first four games, bot answers and the word filter |
| `src/more-content.js` | Prompts, facts and trivia for the other sixteen games |
| `src/characters.js` | The 20 characters: names, bios, drawings, and each phone's colors, shapes and pattern |
| `src/main.js` | Phone screens, TV screens, sound, networking and the first four games |
| `src/games.js` | The other sixteen games and the pieces they share |
| `src/show.js` | Art Show: teams, team scores and Awards Night |
| `relay/worker.js` | The relay for phones that can't connect directly |
| `src/page.html` | Page layout and styles |
| `build.js` | Combines everything into `index.html` |

Don't edit `index.html` by hand, because the build overwrites it. After a change, from this folder:

```
npm install
npm run build
```

`npm start` serves it on your own computer at port 8080. Add `?speed=5` to the TV's address to fast-forward the timers while testing.

## Pictures

The prompts and finished pictures are in the Google Drive folder **Sketchy Behavior Art**. To add new ones, download the PNGs into an empty folder, then:

```
python3 sketchy-behavior/tools/add_art.py <that folder>
cd sketchy-behavior && npm run build
```

The build looks at what is in `art/`, so nothing else has to change. A missing picture falls back to a drawing or plain color in the code.

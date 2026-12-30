# MackPad: use a phone as the controller

Any phone, tablet or laptop can join a Mack Family Galaxy game as a controller.

**For players**

1. On the game (or the library page) choose **Phone controller** (or press **F2**). A 4-letter code and a QR square appear.
2. On the phone, scan the square, or open `…/mack-family-galaxy/pad/` and type the code and a name. Tap **Connect**.
3. The phone turns into the right controller for the game. Up to 8 phones can join; each gets a player number (P1, P2, …).
   The code stays the same when you go from the library into a game or between games, and the phones follow by themselves.
   If a phone locks or drops out it keeps its player number and joins again when it wakes up.

In the panel you can **Move up** a phone (swap player numbers), **Remove** one, get a **New code** or **Turn off**.

## Files

| File | What it is |
| --- | --- |
| `host.js` | Included by each game page. Makes `window.MackPad`, the panel, the corner badge and the virtual gamepads. |
| `index.html`, `pad.js`, `pad.css`, `manifest.webmanifest` | The controller page that runs on the phone ("Controller" when put on the home screen). |
| `art/` | The pictures (small webp files, about 0.85 MB in all; a phone only fetches what its layout needs). |
| `tools/cut_art.py` | Cuts the artist's sheets into `art/`: `python3 pad/tools/cut_art.py <folder with the pad-*.png sheets>` (needs Pillow). The sheets themselves are not kept here. More lane buttons from a later sheet on a plain green background (one row: up, lit for each colour): `python3 pad/tools/cut_art.py --lanes <sheet.png> purple orange`. |
| `peerjs.min.js` | PeerJS (MIT), the same copy the other games in this repo use. Loaded only when needed. |
| `qrcode.js` | Kazuhiko Arase's QR generator (MIT). Loaded only when the panel opens. |

Nothing is loaded and nothing connects until the player opens the panel, or a session was started on an earlier
page in the same tab (kept in `sessionStorage`). Phone and game talk directly (WebRTC data channel via PeerJS; the
PeerJS cloud is only used to introduce them). Names never leave the phone and the game screen.

**Test mode:** add `?padlocal=1` to the game address. Then the game and the controller page talk through a
`BroadcastChannel` in the same browser (open the link from the panel in another tab), with no internet.
Extra test switches on the controller page: `&dev=2` (pretend to be a second device in the same browser),
`&nofs` (do not go full screen by itself, no iPhone tip), `&noauto` (do not join the last game again by itself),
`&angle=90` (pretend the screen is rotated).

## Full screen on the phone

| Phone | What happens |
| --- | --- |
| Android (Chrome, Firefox, Samsung), iPad, computers | The **Connect** tap goes full screen (computers: only with the button). The top bar has a **Full screen** button (icon only on small screens) and Settings has the same switch. If full screen is lost (swiped out, turned, another app, a permission question) the button lights up yellow and the next tap on anything, also a game button, brings it back; that tap still counts as a press. Turning it off with the button or in Settings is remembered (`localStorage` `mackpad-fs`). In full screen the **wheel** layout is kept sideways; Settings > Turn the screen (Auto / Landscape / Portrait) overrides it. |
| iPhone (Safari) | Safari on an iPhone cannot go full screen. The only way is **Share > Add to Home Screen**, then open **Controller** from the home screen. The Full screen button shows those steps, and the join screen shows a small tip once (gone after the X, "Show me how", or the first game). A home-screen page starts with nothing remembered from Safari, so on an iPhone the web manifest is taken off and the address is kept as `?c=CODE&n=Name&t=time` (with `b=arcade` and `padlocal` left in place): the home-screen icon then opens with the code and name and joins by itself (a carried code older than 6 hours is ignored). |
| Opened from the home screen | No button and no tip: it already fills the screen. Android installs it from `manifest.webmanifest` (`display: fullscreen`). |
| Browser inside another app (QR opened in a chat or social app) with no full screen | No button, no tip. The layout still uses every pixel the app leaves. Settings says to open the page in Chrome or Safari. |

Everywhere: sizes come from `dvh` and the safe-area insets (`--sat --sar --sab --sal` in `pad.css`), so nothing sits under
the browser bars, the notch, the rounded corners or the home bar; pull-to-refresh, bounce, double-tap zoom, long-press
menus and (as far as a page can) the edge swipe are off; the screen is kept awake and that is asked for again whenever the
page shows again. The last code and name are kept on the phone: after a reload, or from the home screen, a game this
phone was in is looked for again for a few seconds, and if it is gone the code just stays in the box.
The library (`b=arcade` or not) is kept with the last code, so a reload or the installed copy shows the same name.
There is no service worker (the controller needs the network anyway).

## How input reaches a game: virtual gamepads

`host.js` wraps `navigator.getGamepads()`. Each connected phone is one more standard-mapping gamepad
(`id` "MackPad phone (player N)", `mapping` "standard", 17 `buttons` with `pressed`/`value`, 4 `axes`, `mackpad: true`,
`player: N`), listed **after** any real controllers, in player order. `gamepadconnected` / `gamepaddisconnected` fire.
So a game that already works with a controller works with phones with no other code.

Details that matter:

* A very quick tap is held for at least 70 ms so a game that polls once a frame never misses it.
* A phone that drops out keeps its (now neutral) pad for 30 seconds so the other players do not shift down a slot.
  The game knows at once when the controller page is closed (the phone says so), and within about 3 seconds when a
  phone just goes silent (locked, out of range): `players()[i].connected` turns `false` and `leave` fires. The player
  number is kept either way; if the same link wakes up again the phone is simply back (`join` with `rejoin: true`).
* While the panel is open `getGamepads()` returns nothing (the panel uses the controllers); it stays empty until the
  button that closed the panel is let go.
* `pad.vibrationActuator.playEffect(...)` on a phone's pad buzzes that phone.
* `<html>` gets the class `mackpad-active` while a phone is the input in use (cleared by a touch, click or key on the
  game itself). Use it to hide on-screen touch buttons: `html.mackpad-active #touch{display:none!important}`.
* Games that only read **one** pad should read `MackPad.lastPad()` (the real or phone pad used most recently) instead
  of "the first pad", so a phone still works when a real controller is plugged in but idle.

Standard button numbers: 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT, 8 Select, 9 Start, 12 up, 13 down, 14 left,
15 right. Axes: 0/1 left stick, 2/3 right stick.

## Adding it to a game (three steps)

**1. The script tag**, before the game's own scripts:

```html
<script src="../../pad/host.js?v=5" data-game="Name shown on the phone" data-layout="gamepad"
        data-launcher="off" data-corner="bl"></script>
```

* `data-layout`: `gamepad`, `wheel` or `bass`: the layout phones get by default.
* `data-launcher="off"`: do not show the floating "Phone controller" button (use it when the game has its own menu button).
* `data-corner`: where the little "P1 Name" badges sit: `tl tr bl br tc bc`. Pick a corner the game's HUD leaves free.

**2. A menu button** that calls `MackPad.open()`. Put it in the game's normal menu so keyboard and controller focus reach
it. `F2` also opens the panel anywhere. Always guard with `if (window.MackPad)`.

**3. Tell it about the game** (all parts optional), once, after the game's code has loaded:

```js
if (window.MackPad) MackPad.init({
  layout: 'wheel',                         // same as data-layout; can be changed any time with MackPad.set({layout:…})
  playing: function () { return inARace && !paused; },   // polled 5x a second
  pad:   { sticks: 2, labels: {0:'Jump', 2:'Bonk', 4:'View', 9:'Pause', rs:'Look'}, extra: [{b:6, label:'Sneak'}] },
  wheel: { gas: [7], brake: [6], buttons: [{b:5, label:'Drift', side:'l'}, {b:2, label:'Item', side:'r'}, {b:4, label:'Honk', side:'c'}] },
  bass:  { lanes: 4, buttons: [4, 2, 0, 1], colors: ['#27d3c3', '#ff3f9a', '#ffc928', '#9a4dff'], star: 3, names: ['1','2','3','4'], skin: 'karah' }
});
```

`playing` matters for the **wheel** and **bass** layouts: while it returns `false` the phone shows a plain menu pad
(d-pad, A = OK, B = Back, Start, Select, L, R) so menus are easy and tilting the phone does not move the menu; when it
returns `true` the phone flips to the wheel or the bass. It also makes the corner badges small and click-through
during play. The player can flip by hand with the **Menu** / **Back to wheel** button on the phone.

**Used by the Morrfish Arcade too.** Every arcade game page loads this host through `arcade/phone.js` (with
`data-brand="arcade"`, so the QR link adds `&b=arcade` and the phone's join screen says Morrfish Arcade, and the panel
leaves out Uncle Courtnee). Two options exist for that:

* `data-brand="arcade"`: the arcade name on the phone's join screen (and `arcade/pad-art/arcade-join.webp` as its
  background, when it exists).
* `data-art="https://…/folder/"` (or `MackPad.set({art: …})`): a folder with the game's own controller pictures, named
  as in `art/`. The phone tries that folder first and falls back to `art/` for anything missing. See `arcade/pad-art/README.md`.

### The three layouts

* **gamepad**: left stick (or d-pad: button on the phone), A B X Y, L (4), R (5), Select (8), Start (9).
  `pad.sticks: 2` adds a right stick (axes 2/3). `pad.labels` puts the game's words under the buttons
  (keys are button numbers, plus `ls` / `rs` for the sticks). `pad.extra` adds more buttons, e.g. `{b:6, label:'Sneak'}`.
* **wheel**: tilt to steer (sent as left-stick X, axis 0), big Gas and Brake, and the game's own buttons.
  `wheel.gas` / `wheel.brake` are lists of button numbers to hold (default RT 7 and LT 6, so they do not act as OK/Back).
  `wheel.buttons` is a list of `{b, label, side, icon}`; `side` is `'l'` (above Brake), `'r'` (above Gas) or `'c'` (middle);
  `icon` is `'item'` or `'drift'` for the painted gift / swoosh picture (a button labelled Item, Use or Drift gets it by itself):
  keep it to 2 left, 2 right, 1 middle. The phone asks for motion permission with a tap (needed on iPhones), has
  "hold level, then tap" to set the centre, three tilt strengths, a direction flip, and a thumb-stick mode that it
  also falls back to by itself when the device has no motion sensor.
* **bass**: see Karah below.

### What a game can call

```js
MackPad.open() / close() / toggle() / isOpen()
MackPad.set({layout:'wheel'})              // change any init option later; phones update at once
MackPad.players()                          // [{player, name, connected, color, pad}]
MackPad.count()                            // phones connected now
MackPad.lastPad()                          // most recently used gamepad, real or phone
MackPad.rumble(player, ms)                 // buzz one phone (player 0 = all); ms or a pattern [on, off, on]
MackPad.send(player, {...})                // feedback to the phone, see below (player 0 = all)
MackPad.on('join' | 'leave' | 'change', fn)        // {player, name, rejoin}
MackPad.on('button', fn)                   // {player, button, pressed, at, lag, timed}
MackPad.on('input', fn)                    // {player, pad, buttons (bit mask), axes, at, lag, timed}
MackPad.on('string', fn)                   // bass layout: {player, type:'pluck'|'release', lane, how:'string'|'button', v, at, lag, timed}
MackPad.on('star', fn)                     // bass layout: Star Power pressed or the phone was shaken: {player, at, lag, timed}
MackPad.lag(player)                        // {rtt, offset} in ms from the ping answers, or null
```

**When the finger really touched (`at`, `lag`, `timed`).** The phone puts its own clock's time on everything it sends
(the touch event's time). The host pings each phone about every 1.4 seconds (and four times right after it joins); the
phone answers with its clock, and the answer that came back fastest in the last 20 seconds gives the difference between
the two clocks. So on every event `at` is the touch in **this page's `performance.now()` time**, and `lag` is how many
ms ago that was when the event arrived (network + waiting for a busy frame). A rhythm game should judge with `at`:

```js
MackPad.on('string', function (e) { var ago = (performance.now() - e.at) / 1000; judge(e.lane, songClockNow() - ago); });
```

`timed` is `false` when there is no estimate (an older cached controller page that sends no times, or no ping answer
yet); then `at` is the arrival time and `lag` is 0. An estimate can never move a touch by more than 250 ms and never
into the future. Delay that is different in the two directions cannot be seen by a ping; half of that difference stays.

Feedback keys for `MackPad.send(player, {...})` (use any together):

| Key | What the phone does |
| --- | --- |
| `hit: lane` | that string and lane flash bright (bass) |
| `miss: lane` | that lane flashes red and the phone gives a double buzz (bass) |
| `star: 0..1` | fills the Star Power button; it glows from 0.5 up (bass) |
| `text: 'Score 1200  x4'` | shown in the top bar in place of the game name for 6 seconds (`hold: true` keeps it) |
| `flash: 'hit' \| 'miss' \| '#rrggbb'` | a quick coloured frame around the whole screen |
| `rumble: ms` or `[on, off, on]` | buzz |

## Pictures

The controller is drawn twice: `pad.css` alone draws every layout (the instant look, and the look when a picture is
missing or the address has `&noart`), and once **all** pictures of the layout on screen have loaded, `pad.js` puts them
on together (`.pic`, `.bgd`, `.ico` classes; rules at the end of `pad.css`). Touch areas are the same boxes either way.

| Layout | Pictures |
| --- | --- |
| Join screen | `bg-join` behind a veiled card; Uncle Courtnee `courtnee-point` (typing the code), `courtnee-huh` (wrong code, lost link), `courtnee-ok` + the player medal for a moment when connected |
| Top bar | `badge-cyan / pink / lime / gold`: player medal with P1..P4 on it (5 to 8 use the same four with the colour turned) |
| Gamepad, menu pad | `bg-pad` shell placed by `fitShell()` so its hollows sit under the stick and A B X Y (upright phones: the middle of the shell as a panel); `stick-base`, `stick-top`, `btn-a/b/x/y`, `pill` (Select, Start), `shoulder` (L, R) |
| Wheel | `bg-wheel`, `wheel` (turns with the tilt), `gas`, `brake` (+ `-on`), `item`, `drift` (+ `-on`) as the picture on Item / Use / Drift buttons; other buttons stay drawn |
| Bass | behind the strings `bg-bass` (phone on its side) / `bg-bass-tall` (upright), or `skin-felix / oliver / eli / laurel / rick / courtnee` when the game sends `bass.skin` or the player picks one in Settings > Bass look (turned neck-up on an upright phone); `lane-pink / cyan / gold / lime` (+ `-on`): the painted button nearest a lane's colour; `lane-purple`, `lane-orange` (+ `-on`): painted buttons for purple and orange lanes (Karah's 4th and 5th lane), loaded only when a lane has such a colour; any other colour is made from the cyan one by turning the cap's hue; `star`, `star-on` (blazing from half a meter up) |
| Game screen (`host.js`) | `icon` in the panel title and launcher button, `courtnee-point` next to the code, medals in the phone list and corner badges |

`icon-48.png` is the tab icon; `icon-180.png` is the iPhone / iPad home-screen icon; `icon-192.png`, `icon-512.png` and
`icon-maskable-512.png` are the manifest icons. Only the maskable one is made by `tools/make_icons.py` (from `icon.webp`).

## What is wired in now

| Page | Layout | Notes |
| --- | --- | --- |
| Library (`index.html`) | gamepad | header button; stick/d-pad moves, A opens/plays, B back, X talks to Uncle Courtnee |
| Felix | wheel | Gas RT(7), Brake LT(6), Drift RB(5), Item X(2), Horn up(12), Start pauses. 2 to 4 phones = split screen players 1 to 4 |
| Laurel | wheel | Gas 7, Brake 6, Drift X, Boost Y, Hop RB, Snack up(12), Honk LB. Phone 2 in a one-player game is the helper (honk, snacks, boost); in Two Players it is player 2 |
| Oliver | gamepad, 2 sticks | A jump/use, X bonk, Y action word, B ride, L/R view, Sneak (LT), right stick looks |
| Karah | bass | The phone is the bass: strings and lane buttons in the song's lanes and colours, Star Power, score text. Plucks are judged at the time the finger touched (`e.at`), with the game's "Phone delay" option taken off on top. The bass picture follows the character (`bass.skin`). See below and `games/karah/js/phone.js` |
| Eli | gamepad, or wheel (tilt) | Stick/d-pad steers, A jump, B slide (or stick down), X/RT/R sprint (hold), Y/L use power-up, Start pauses. Menu → Phone controller has a Style button: Buttons, or Tilt to steer (wheel layout: tilt steers, big Jump = A and Slide = B, Use = Y, Sprint = RT; the game adds a dead zone and a soft curve to a phone's tilt). One player: the pad or phone used last runs. Two players: phone 1 and phone 2, or with fewer than two phones the first two pads (real ones first). A trip buzzes that player's phone; a power-up flashes it and names the item |
| Rick | gamepad | A, X, Y, B (hand), L/R swap. Two players: phone 1 = Rick, phone 2 = Uncle Courtnee |

## The bass layout (Karah)

Karah is wired in `games/karah/js/phone.js` (raw string events, see below). The notes here are for any other game
that wants the bass.

### Karah and the Cosmic Low End: the phone is the bass

1. Script tag in `games/karah/index.html` before the game scripts:
   `<script src="../../pad/host.js?v=5" data-game="Karah and the Cosmic Low End" data-layout="bass" data-launcher="off" data-corner="bl"></script>`
2. A "Phone bass" / "Phone controllers" button in the main menu → `MackPad.open()`.
3. Each time a song starts (in `G.start`, where `lanes` is known) and once at load:

   ```js
   function padSetup(lanes) {
     if (!window.MackPad) return;
     MackPad.set({
       layout: 'bass',
       playing: function () { return !!(KG.G.cur && !paused && !overlayShowing); },   // true only while notes are falling
       bass: { lanes: lanes,                                                       // 3, 4 or 5: the phone draws that many strings
               buttons: KG.G.laneButtons(lanes).map(function (b) { return b[0]; }), // first pad button of each lane (4 lanes: LB, X, A, B)
               colors: KG.LANE_COLORS.slice(0, lanes),
               star: 3,                                                            // Y = Star Power in the game's pad code
               skin: 'felix' }                                                     // optional: which bass is pictured (karah, felix, oliver, eli, laurel, rick, courtnee)
     });
   }
   ```

   The phone's strings and lane buttons are drawn left to right in the same order and colours as the game's lanes.

**Two ways to take the notes; pick one, not both.**

* **Lanes as pad buttons (no new game code).** A pluck or a lane button presses that lane's pad button, and holding
  the finger on the string keeps it pressed, so the game's existing controller code (`G.laneButtons`, hold notes,
  Y for Star Power) just works. Make sure the game is in its normal controller mode, not "guitar" mode, or pass the
  guitar button numbers in `bass.buttons` instead. Check that the song code reads all pads or `MackPad.lastPad()`,
  not only the first pad.
* **Raw string events (lower latency, per-player).** Pass `bass.buttons: []` so no pad buttons are pressed, then:

  ```js
  MackPad.on('string', function (e) {            // e.player, e.lane, e.type, e.how ('string' or 'button'), e.v (0..1 pluck strength), e.at
    if (e.type === 'pluck') KG.G.press(e.lane, songNow() - (performance.now() - e.at) / 1000); else KG.G.release(e.lane);   // release = finger lifted
  });
  MackPad.on('star', function () { KG.G.star(); });
  ```

  (With `bass.buttons: []` the Star Power button still presses pad button `bass.star`; set `star: 16` (unused) if the
  game listens to the `star` event instead, so it does not fire twice.)

**Feedback to the phone** (in the hit/miss code and the HUD update):

```js
MackPad.send(player, { hit: lane });                       // on a hit  (player 0 = every phone)
MackPad.send(player, { miss: lane });                      // on a miss
MackPad.send(0, { star: g.spFill, text: 'Score ' + score + '   x' + mult, hold: true });   // a few times a second, only when changed
MackPad.send(0, { flash: '#ffd23f', rumble: [60, 40, 120] });                                // Star Power went off
```

On the phone: Settings has **Bass look** (Auto follows the game), **Left-handed bass** (moves Star Power, Pause and Menu to the other side) and **Shake for
Star Power**. Start = pause (button 9). While `playing` is false the phone shows the menu pad, so Karah's menus work
with d-pad / A / B as with any controller.

## Limits and things to know

* Needs the internet on both devices (to reach the PeerJS introduction service) unless you use `?padlocal=1`.
  Some school or guest Wi-Fi blocks phone-to-computer connections; then the phone says it cannot find the game.
* When the game page is opened from a file on the computer (`file://`) or from `localhost`, the QR square points at
  the public copy of the controller page (`https://morrfish.github.io/PassionsPathways/mack-family-galaxy/pad/`).
  If the site moves, change `PUBLIC` at the top of `host.js`.
* Triggers are on/off (no half-press). iPhones do not buzz (Safari has no vibration); everything else works.
* Tilt needs a secure page (https) and, on iPhones, a tap on "Tap to turn on tilt steering".

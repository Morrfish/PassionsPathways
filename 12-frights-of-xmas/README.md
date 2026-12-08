# The 12 Frights of Xmas

A first-person Christmas horror escape set in **Peppermint House**, an old candy-striped house at the end of Holly Lane. Each night the house sings the next verse of a twisted "Twelve Days of Christmas," and the verse lets something new in. Survive each night from 12 AM to 6 AM (about 3 minutes). After the twelfth night, run for the front door.

Open `index.html` in a browser. Nothing to install. Progress saves in the browser, so **Continue** picks up at the last night you unlocked.

## Controls
| Key | Action |
|---|---|
| W A S D / arrows | Walk |
| Mouse | Look (click to lock the mouse; Esc pauses) |
| Shift | Run (loud, uses stamina) |
| C / Ctrl | Sneak (quiet and slow; harder to see in the dark) |
| F / right click | Flashlight on or off (drains the battery) |
| E | Hide in a wardrobe or step out (only as long as you can hold your breath) |
| M | Sound on or off |

On phones and tablets you get an on-screen joystick, a drag-to-look area, and Light, Hide and Run buttons.

Batteries 🔋 glow green around the house. Each one restores 45% of your flashlight.

## The twelve nights
On each night you face as many monsters as the night's number.

| Night | Original line | Fright | How it hunts |
|---|---|---|---|
| 1 | A Partridge in a Pear Tree | **Petey and the Fruit Tree** | Roosts in rotten fruit trees and swoops on sight. Hold the flashlight on him to make him flee. |
| 2 | Two Turtle Doves | **Two Tattle Dolls** | Only move when they are not on your screen. |
| 3 | Three French Hens | **Three Frostbit Hens** | Blind. They hunt by sound, so sneak. |
| 4 | Four Calling Birds | **Four Crawling Carolers** | Slow, but always know where you are. Light doesn't stop them. You can hear their singing. |
| 5 | Five Golden Rings | **Five Golden Grins** | Faster in the dark. They flee from the flashlight beam. |
| 6 | Six Geese a-Laying | **Six Ghosts a-Wailing** | Drift through walls toward you. |
| 7 | Seven Swans a-Swimming | **Seven Snowmen a-Stalking** | Freeze only while your flashlight beam is on them. Extra batteries tonight. |
| 8 | Eight Maids a-Milking | **Eight Nutcrackers a-Snapping** | March patrols and charge when they see you. |
| 9 | Nine Ladies Dancing | **Nine Ballerinas Spinning** | When the music box stops, FREEZE. If you move, they all come for you. |
| 10 | Ten Lords a-Leaping | **Ten Elves a-Leaping** | Leap at you in bursts. The flashlight stuns them. |
| 11 | Eleven Pipers Piping | **Eleven Peppermint Peepers** | Eyes in the walls. If one sees you it shrieks and Petey comes running. Shine the light in their eyes to close them. |
| 12 | Twelve Drummers Drumming | **Twelve Tin Soldiers Drumming** | Follow the drums. Survive until 6 AM, then escape through the front door. |

On nights when Petey isn't hunting, he still sits in one of the fruit trees and watches you.

## Nicky (the story)
- **Night 4:** you meet **Nicky**, a kid who got trapped in the house on a dare, and you have to **protect him** until 6 AM. He follows you, gives tips and warns you about the carolers. The carolers go after him too, and if one stays on him long enough (watch his health bar) they take him and the night is lost. If you hide in a wardrobe, he hides with you. Even if you save him, he is taken on Night 5.
- **Night 5:** around 2 AM he hears someone humming his name and goes to check. The lights go out, he screams, and all that's left is his frozen hat.
- **Night 6:** his voice whispers through the walls.
- **Night 7:** he's back and says he knows the way out: put three snow globes back on the fireplace mantel. The clocks are stopped and the snowmen are "just decorations" until you do. Then he reveals himself as **the Snow King**, the snowmen wake up, and the night begins. When the Snow King spots you, his snowmen move faster, and your flashlight doesn't stop him.

## Don't camp
Stay within a few steps of one spot for 20 seconds and the house gives you away: the lights black out, and every creature learns where you are. This repeats every 10 seconds until you move. Creatures also get faster each night.

## 💔 The True Love version
Survive any night and you unlock its **True Love version**: a harder replay with faster creatures, extra monsters (Night 1 gets a second Petey), darker red-lit rooms and fewer batteries. Start it from the 6 AM screen or from that night on the title screen. Beaten True Love nights get a 💔 on the title screen.

## Settings
Sound, look speed, cheat codes, **Turn off all cheats**, and **Reset everything** (relocks every night, erases progress and turns off cheats; click twice to confirm).

## Cheat codes (Settings)
`CANDYCANE` invincible, `NORTHSTAR` unlimited flashlight, `REINDEER` unlimited stamina, `SLEIGHRIDE` unlock every night.

## Files
- `index.html`: screens, HUD and styles
- `js/game.js`: the house, monsters, AI, sound (all made with Web Audio, no audio files) and game flow
- `js/three.min.js`: Three.js r149 (MIT license, see `js/three.LICENSE.txt`)

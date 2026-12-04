# Specimen Zero

A third-person, open-world growth game. You are a tiny symbiote blob that escaped a lab. Cover and
absorb any creature smaller than you to grow — from a fly all the way up to a city-swallowing titan.

## Levels
1. **The Lab** — start at 1 cm on a lab bench. Cover a fly, then gnats, ants, crickets, roaches, mice… escape through the floor vent.
2. **The City** — alleys, a park, a parking lot and a market. Rats, pigeons, cats, raccoons and guard dogs. Hide in the zoo truck.
3. **The Jungle** — river, temple ruins, frogs, macaws, monkeys, jaguars, gorillas and crocodiles. Sneak into the research crate.
4. **The Museum** — the **Hall of Forms**: stand on a pedestal and press **E** to recreate a creature you absorbed. Each exhibit comes alive as a goo replica that hunts for you.
5. **The Metropolis** — people, cars, buses, tanks, helicopters, houses and skyscrapers. Absorb the **Sky Tower** to win.
6. **VR Arena** — endless, always unlocked. Creatures spawn forever. Grow to 4× your size and the room **expands**: everything gets bigger, you shrink back down by comparison, and you eat your way up again. Red **viruses** are bigger than you and attack. Your best size is saved.

## The symbiote
You're a dark navy goo: a puddle with droplets, strands of tendril rising to a head with teeth and red eyes. It oozes and drips as it moves, and **tentacles reach out, grab the ground ahead and pull it along**. When it's still, they curl and feel around.
- **Snack:** anything under half your size gets swallowed whole.
- **Takeover:** anything at least half your size gets wrapped in web strands. You pour into it and become a **symbiote version** of that creature, with its markings darkened, a rippling glossy goo surface, red eyes, goo strands, a puddle and drips underneath, and its own tentacles that keep reaching and pulling. You also get its powers:
  speed (from how fast it is), strength (predators +15%, brutes +30% bigger prey), and tough skin (take less damage).

## Danger
- **Predators** bigger than you (⚠️ on the creature list) chase and bite you, and you shrink.
- **Traffic**: cars, taxis and buses on city roads run you over. *SPLAT.* You lose a big chunk of size and get stunned.
- A **robot vacuum** patrols the lab floor.
- After a hit you're invincible for a moment. Sprint (Shift) to escape a chaser.

## Controls
- **WASD** move · **Mouse** turn & look (the pointer locks when you start or resume; click the game to lock it again) · **Wheel** zoom
- No mouse? **← →** turn and face · **↑ ↓** tilt the camera
- **Space** jump · walk into any wall to **climb** it
- **Shift** sprint
- **Q / Z** cycle through every form you've absorbed · **1–5** jump to an ability form · **R** back to blob
- **E** recreate an exhibit (museum) · **Tab** DNA Journal · **G** guide arrow · **M** mute · **Esc** pause

## Forms & abilities
Every absorbed species is a form you can turn into. Some forms give an ability:
🪽 Flight (fly, moth, birds, helicopter) · 🦘 Leap (cricket, frog) · 💨 Dash (roach, cat, jaguar, cars) ·
🕸️ Cling (spider, squirrel, gecko, monkey) · 💪 Brute (beetle, raccoon, gorilla, croc, tank — absorb things 30% bigger).

The **DNA Journal** collects a fun fact for every creature you absorb. Progress saves in the browser.

## Files
- `index.html` — page, HUD and menus
- `js/models.js` — procedural low-poly creature builder
- `js/data.js` — species, abilities, level story text
- `js/world.js` — level layouts
- `js/game.js` — physics, AI, absorbing, forms, HUD
- `js/three.min.js` — three.js r149 (MIT, see `three.LICENSE.txt`)

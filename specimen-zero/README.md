# Specimen Zero

A third-person, open-world growth game. You are a tiny symbiote blob that escaped a lab. Cover and
absorb any creature smaller than you to grow — from a fly all the way up to a city-swallowing titan.

## Levels
1. **The Lab** — start at 1 cm on a lab bench. Cover a fly, then gnats, ants, crickets, roaches, mice… escape through the floor vent.
2. **The City** — alleys, a park, a parking lot and a market. Rats, pigeons, cats, raccoons and guard dogs. Hide in the zoo truck.
3. **The Jungle** — river, temple ruins, frogs, macaws, monkeys, jaguars, gorillas and crocodiles. Sneak into the research crate.
4. **The Museum** — the **Hall of Forms**: stand on a pedestal and press **E** to recreate a creature you absorbed. Each exhibit comes alive as a goo replica that hunts for you.
5. **The Metropolis** — people, cars, buses, tanks, helicopters, houses and skyscrapers. Absorb the **Sky Tower** to win.

## Controls
- **WASD** move · **Mouse** look (click to lock the pointer, or drag) · **Wheel** zoom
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

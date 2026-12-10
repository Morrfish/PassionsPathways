# Wildkin Outpost

A cozy creature-collecting camp game that runs in the browser (phone, tablet or computer). Everything is drawn in code, so there are no image files.

You run a forest ranger camp:

- **Farm.** Plant seeds in fenced plots. Crops grow in real time, even while the game is closed. Buy more plots as you earn coins.
- **Catch.** Wild critters wander the tall-grass grove at the top of camp. Tap one to battle it, weaken it, then throw a Snare Orb.
- **Charge.** In the yellow camper (the Charge Lab), spend a Spark Cell and two crops, then stop the needle in the green zone to raise a critter's **power**. Crops that match the critter's element make the green zone bigger.
- **Evolve.** At the right level and power, a critter evolves in the lab into a bigger, stronger form.
- **Arena.** Beat 10 rivals to climb from Rookie to Champion. Each win unlocks new lands at the Lookout Tower and new seeds at the Supply Stall. The Champion's prize is a legendary critter.
- **Camp.** The Rest Tent heals your team, the campfire has ranger tasks with rewards, and buildings can be upgraded.

## Critters
12 species with 12 evolutions, plus 1 legendary: Axolittle, Bandleaf, Emberkit, Puddlepup, Mossip, Pebblet, Burrowbun, Fangpaw, Glimmoth, Cindermole, Gloomcat, Duskhoot and Aurorath.

## Elements
Leaf beats Tide & Stone · Tide beats Ember & Stone · Ember beats Leaf & Shade · Spark beats Tide & Shade · Stone beats Ember & Spark · Shade beats Leaf & Stone.

## Files
- `js/data.js`: critters, moves, crops, lands, rivals, upgrade costs
- `js/art.js`: the critter drawing code
- `js/world.js`: the isometric camp
- `js/battle.js`: battles and catching
- `js/lab.js`: the Charge Lab and evolution
- `js/game.js`: saving, menus, farming, tasks

Progress saves in the browser (localStorage).

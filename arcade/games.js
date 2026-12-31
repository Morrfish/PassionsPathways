/* Morrfish Games Arcade: the list of games.
   To add a game, copy one line and change it:
     title  - the name on the cabinet
     url    - the game's folder on this site (or a full https:// link)
     cover  - optional: the game's case art in arcade/covers/ (shown instead of the shot)
     shot   - a picture in arcade/shots/ (16:9 works best). Leave it out and the cabinet shows the title instead.
     genre  - one of: Adventure, Action, Horror, Puzzle, Classroom
     blurb  - one short sentence
     isNew  - true puts a NEW badge on it
     logo   - optional: the game's logo, shown big on its cabinet (over the shot) and in the GAME OF THE DAY panel
              (the panel shows a different game each day, in list order).
              With no logo or case, the cabinet shows the title in neon instead (logoInShot: true skips that
              when the shot already shows the logo)
     players- optional, e.g. '1-2 players'
   Then put  <script src="../arcade/back.js"></script>  before </body> in the game's page so it gets the "◀ Arcade" button
   and the "Phone" button (any phone can be the controller). Two more steps for every new game:
     - add a line for it to GAMES in arcade/phone.js (its keys if it does not read game controllers, tilt if it steers);
     - add its phone-controller picture prompts to the Drive doc (see arcade/pad-art/README.md). */
window.ARCADE_GAMES = [
  { title: 'Sketchy Behavior', url: '../sketchy-behavior/', cover: 'covers/sketchy-behavior.jpg', logo: '../sketchy-behavior/art/logo.webp', shot: 'shots/sketchy-behavior.jpg', genre: 'Puzzle', players: '3-20 players', isNew: true,
    blurb: 'Twenty ridiculous party games. Put it on the TV, and everyone plays on their own phone.' },
  { title: 'The Floor Is Fine', url: '../the-floor-is-fine/', logo: '../the-floor-is-fine/img/logo.webp', shot: 'shots/the-floor-is-fine.jpg', genre: 'Action', isNew: true,
    blurb: 'Just walk to the door. The floor slides, the walls hop and the door runs away, for 100 sneaky levels.' },
  { title: 'Friday Night Thunder', url: '../friday-night-thunder/', logo: '../friday-night-thunder/art/logo.webp', shot: 'shots/friday-night-thunder.jpg?v=2', genre: 'Action', players: '1-4 players', isNew: true,
    blurb: 'Hometown high school football. Build teams, players and playbooks, lay big hits with the hit stick, and run a whole season.' },
  { title: 'Grimvale', url: '../grimvale/', logo: '../grimvale/logo.webp', shot: 'shots/grimvale.jpg?v=4', genre: 'Action', players: '1-10 players', isNew: true,
    blurb: 'A 5 vs 5 hero shooter. Twenty-one heroes from every kind of video game push the cart, hold the point and capture the flag.' },
  { title: 'Promptlands', url: '../promptlands/', shot: 'shots/promptlands.jpg?v=4', logo: '../promptlands/logo.webp', genre: 'Adventure', players: '1-9 players', isNew: true,
    blurb: 'Invent blocks, creatures and weapons with words. Explore biomes, caves, dungeons and portals, build with friends, or try to last the night in Survival.' },
  { title: 'Power Surge', url: '../power-surge/', logoInShot: true, shot: 'shots/power-surge.jpg?v=2', genre: 'Action', isNew: true,
    blurb: 'Lightning pulls Dex into his TV. Blast through seven eras of video games, from 1977 to VR, with a weapon from each.' },
  { title: 'Atomic Knockout', url: '../atomic-knockout/', shot: 'shots/atomic-knockout.jpg?v=2', logo: '../atomic-knockout/img/logo.webp', genre: 'Action', players: '1-4 players', isNew: true,
    blurb: 'Fight as elements from the periodic table with real chemistry powers. Every element has its own ultimate and home stage. Start with 16 and unlock all 118.' },
  { title: 'Starpipe', url: '../starpipe/', shot: 'shots/starpipe.jpg?v=2', logo: '../starpipe/img/logo.webp', genre: 'Action', isNew: true,
    blurb: 'Run silhouette animals through glowing space tubes, flip onto the walls and jump the void across 60 sectors.' },
  { title: 'Sunclaw Squad', url: '../sunclaw-squad/', logo: '../sunclaw-squad/img/logo.webp', shot: 'shots/sunclaw-squad.jpg?v=2', cover: 'covers/sunclaw-squad.jpg', genre: 'Adventure', players: '1-2 players', isNew: true,
    blurb: 'Seven silly cat heroes chase sky-pirate rats and a light-hogging moth across floating islands.' },
  { title: 'Bethlehem Bricks', url: '../bricks-of-bethlehem/', logo: '../bricks-of-bethlehem/img/logo.webp', shot: 'shots/bricks-of-bethlehem.jpg', cover: 'covers/bricks-of-bethlehem.jpg', genre: 'Adventure', players: '1-2 players', isNew: true,
    blurb: 'Follow the story of Jesus in bricks, from the manger to the empty tomb. Puzzles, no fighting.' },
  { title: 'A League of Extraordinary Bricks', url: '../extraordinary-bricks/', logo: '../extraordinary-bricks/img/logo.webp', shot: 'shots/extraordinary-bricks.jpg', cover: 'covers/extraordinary-bricks.jpg', genre: 'Adventure', players: '1-2 players', isNew: true,
    blurb: 'Seven brick-built heroes of 1899 team up against the masked Phantom and his clockwork army.' },
  { title: 'Star-Crossed Bricks: Romeo & Juliet', url: '../star-crossed-bricks/', logo: '../star-crossed-bricks/img/logo.webp', shot: 'shots/star-crossed-bricks.jpg', cover: 'covers/star-crossed-bricks.jpg', genre: 'Adventure', players: '1-2 players', isNew: true,
    blurb: "Play all five acts of Shakespeare's Romeo and Juliet as brick-built heroes in fair Verona." },
  { title: 'Pocket Rally', url: '../pocket-rally/', logo: 'logos/pocket-rally.webp', shot: 'shots/pocket-rally.jpg?v=2', genre: 'Adventure',
    blurb: "Drive Pip the mouse's tiny toy buggy through a giant garden, house and playground." },
  { title: 'Specimen Zero', url: '../specimen-zero/', logo: '../specimen-zero/logo.png', shot: 'shots/specimen-zero.jpg?v=2', genre: 'Adventure', players: '1-2 players',
    blurb: 'You are a tiny symbiote blob. Absorb creatures, grow, and become everything.' },
  { title: 'Wildkin Outpost', url: '../wildkin-outpost/', logo: 'logos/wildkin-outpost.webp', shot: 'shots/wildkin-outpost.jpg?v=2', genre: 'Adventure',
    blurb: 'Run a forest ranger camp: grow crops, catch cute critters and climb the Arena.' },
  { title: 'Wild Tag', url: '../animal-tag/', logo: '../animal-tag/ui/logo.png', shot: 'shots/animal-tag.jpg?v=2', genre: 'Action', players: 'Online multiplayer',
    blurb: 'Play tag as 22 animals and 10 mythical creatures, each with its own power.' },
  { title: 'Elephantman Destroys the World', url: '../elephantman/', logoInShot: true, shot: 'shots/elephantman.jpg?v=2', genre: 'Action',
    blurb: 'You are a green giant with an elephant body. Smash everything.' },
  { title: 'Xeno Swarm', url: '../xeno-swarm/game/', logo: '../xeno-swarm/game/logo.webp', shot: 'shots/xeno-swarm.jpg?v=2', genre: 'Action',
    blurb: 'Multiply the swarm and conquer 15 Mech worlds.' },
  { title: 'Cryptid Patrol', url: '../cryptid-patrol/', logo: '../cryptid-patrol/img/logo.webp', shot: 'shots/cryptid-patrol.jpg?v=2', genre: 'Action',
    blurb: 'Lead a squad of cryptid hunters down a haunted road.' },
  { title: 'Monster Canyon', url: '../monster-canyon/', logo: '../monster-canyon/img/logo.webp', shot: 'shots/monster-canyon.jpg?v=2', genre: 'Action',
    blurb: 'Hold the canyon pass against a monster horde.' },
  { title: 'Hearthguard', url: '../hearthguard/', logo: 'logos/hearthguard.webp', shot: 'shots/hearthguard.jpg?v=2', genre: 'Action',
    blurb: 'Ride across five worlds, scoop up gold and build towers to hold your lodge.' },
  { title: 'Charlotte the Ostrich', url: '../charlotte-ostrich/', logo: '../charlotte-ostrich/ui/logo.webp', shot: 'shots/charlotte-ostrich.jpg?v=2', genre: 'Action',
    blurb: 'Hop Charlotte across the clouds and dodge birds, planes, balloons and UFOs.' },
  { title: 'The 12 Frights of Xmas', url: '../12-frights-of-xmas/', logo: '../12-frights-of-xmas/img/logo.webp', shot: 'shots/12-frights-of-xmas.jpg?v=2', genre: 'Horror',
    blurb: 'A first-person Christmas horror escape. Survive twelve nights.' },
  { title: 'Rotdolph the Dread-Nosed Reindeer', url: '../rotdolph/', logo: '../rotdolph/img/logo.webp', shot: 'shots/rotdolph.jpg?v=2', genre: 'Horror',
    blurb: "Escape the North Pole's reindeer stables before Rotdolph finds you." },
  { title: "Sanity Claws' Workshop", url: '../sanity-claws/', logo: '../sanity-claws/img/logo.webp', shot: 'shots/sanity-claws.jpg?v=2', genre: 'Horror',
    blurb: 'Creep through the North Pole workshop, and then face the big man in the red coat.' },
  { title: 'Pixel Pour', url: '../pixel-pour/', logo: '../pixel-pour/logo.png', shot: 'shots/pixel-pour.jpg?v=2', genre: 'Puzzle',
    blurb: 'Slide the blocks under the sand picture and drain every color.' },
  { title: 'Mind Reader 20', url: '../twenty-questions/', logo: '../twenty-questions/img/logo.webp', shot: 'shots/twenty-questions.jpg?v=2', genre: 'Puzzle',
    blurb: "Think of a character. The Mind Reader will guess it in 20 questions or less." },
  { title: 'Checkfire', url: '../checkfire/', logo: '../checkfire/assets/logo.webp', shot: 'shots/checkfire.jpg?v=2', genre: 'Puzzle', players: '1-2 players',
    blurb: 'Chess where every capture is a toy-blaster duel. Win the duel, take the square.' },
  { title: 'Console History Arcade', url: '../console-history-games/', shot: 'shots/console-history-games.jpg?v=2', genre: 'Classroom',
    blurb: 'New games for old consoles, pitched by Video Game History students.' },
  { title: 'Robot Code Arcade', url: '../robot-arcade/', shot: 'shots/robot-arcade.jpg?v=2', genre: 'Classroom',
    blurb: 'Program a claw machine, a construction crane and more.' },
  { title: 'Bot Assembly Shop', url: '../bot-shop/', shot: 'shots/bot-shop.jpg?v=2', genre: 'Classroom',
    blurb: 'Build a robot from parts, then test it on speed, strength and obstacle courses.' }
];

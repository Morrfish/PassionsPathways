// OLIVER AND THE STORY THAT WOULDN'T BEHAVE: the words, the people and the lines.
// Everything Oliver can put in a blank lives here. Each word has: n (how it is printed), ic (its picture),
// r (what Uncle Courtnee says when it is picked) and p (which Courtnee pose: 3 laughing, 4 shocked, 5 sneaky shrug).
'use strict';
var HAVE = window.OLIVER_HAVE || [];
function have(n){ return HAVE.indexOf(n) >= 0; }
function $(id){ return document.getElementById(id); }
function clamp(v, a, b){ return v < a ? a : v > b ? b : v; }
function lerp(a, b, k){ return a + (b - a)*k; }
function dist(ax, az, bx, bz){ return Math.hypot(ax - bx, az - bz); }
function rnd(a, b){ return a + Math.random()*(b - a); }
function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
function shuffle(a){ a = a.slice(); for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random()*(i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
function angDiff(a, b){ var d = (a - b) % 6.2832; if(d > 3.1416) d -= 6.2832; if(d < -3.1416) d += 6.2832; return d; }

// card frame for each kind of word (card-0..7: red orange gold green teal blue purple pink)
var TYPES = {
  creature:{n:'CREATURE', card:3, col:'#3f9a3a'},
  mod:{n:'DESCRIBING WORD', card:6, col:'#8a4fc8'},
  thing:{n:'THING', card:2, col:'#d99a1c'},
  ride:{n:'RIDE', card:4, col:'#1fa39a'},
  place:{n:'PLACE', card:5, col:'#2f6fd0'},
  weather:{n:'WEATHER', card:1, col:'#e8791c'},
  action:{n:'ACTION WORD', card:7, col:'#e0559a'},
  exclaim:{n:'EXCLAMATION', card:0, col:'#d63a36'}
};

var WORDS = {
  creature:{
    dragon:{n:'dragon', pl:'dragons', r:'A dragon! A round one. With tiny wings. Good luck flying, pal.', p:3},
    goblin:{n:'goblin', pl:'goblins', r:'A goblin. His helmet is three sizes too big. He cannot see a thing.', p:5},
    chicken:{n:'chicken', pl:'chickens', r:'A CHICKEN? In MY fantasy story? ...Fine. A very serious chicken.', p:4},
    troll:{n:'troll', pl:'trolls', r:'A troll with a teeny tiny hat. He is very proud of that hat.', p:3},
    slime:{n:'slime', pl:'slimes', r:'A slime. Jiggle jiggle. Do not ask what it is made of.', p:5},
    skeleton:{n:'skeleton', pl:'skeletons', r:'A skeleton! Do not worry, he is a goofy one. His jaw keeps falling off.', p:3},
    frog:{n:'frog', pl:'frogs', r:'A frog wearing a crown. He says he is a prince. He is not.', p:5},
    llama:{n:'llama', pl:'llamas', r:'A llama. So fluffy. So proud. So spitty.', p:3},
    penguin:{n:'penguin', pl:'penguins', r:'A penguin knight! Sir Waddles-a-Lot, at your service.', p:3},
    sheep:{n:'sheep', pl:'sheep', r:'A sheep. A very, very round sheep. Basically a cloud with feet.', p:3},
    robot:{n:'robot', pl:'robots', r:'A robot made of pots and pans?! Who left the kitchen in my story?', p:4},
    crab:{n:'crab', pl:'crabs', r:'A crab with an eye patch. Arrr. Pinch pinch.', p:5}
  },
  mod:{
    giant:{n:'giant', r:'GIANT?! Oh no. Oh my. Everybody look up.', p:4},
    tiny:{n:'tiny', r:'Tiny! Aww. Watch where you step, Oliver.', p:3},
    sparkly:{n:'sparkly', r:'Sparkly. Ooooh. I need sunglasses to read this page.', p:3},
    grumpy:{n:'grumpy', r:'Grumpy. Somebody woke up on the wrong side of the book.', p:5},
    sleepy:{n:'sleepy', r:'Sleepy... *yawn*... sorry. Where was I?', p:5},
    bouncy:{n:'bouncy', r:'Bouncy! Boing boing boing. This is going to be hard to read.', p:3},
    stinky:{n:'stinky', r:'STINKY? Pee-yew! I can smell it from my chair!', p:4},
    ghostly:{n:'ghostly', r:'Ghostly. Wooooo. Do not worry, it is a friendly spooky.', p:5},
    fiery:{n:'fiery', r:'Fiery! Hot hot hot! Somebody get the marshmallows.', p:4},
    frozen:{n:'frozen', r:'Frozen. Brrrr. I should have worn a thicker cardigan.', p:5},
    polite:{n:'polite', r:'Polite! How lovely. It says please and thank you.', p:3},
    backwards:{n:'backwards', r:'Backwards? sdrawkcaB! Now I have to read this in a mirror.', p:4}
  },
  thing:{
    sword:{n:'wooden sword', pl:'wooden swords', r:'A wooden sword. A classic! A little splintery, but a classic.', p:5},
    rubberchicken:{n:'rubber chicken', pl:'rubber chickens', r:'A RUBBER CHICKEN?! Squeeeak! This is the best story I ever told.', p:3},
    spatula:{n:'spatula', pl:'spatulas', r:'A spatula. Flip flip. I hope something needs flipping.', p:3},
    trombone:{n:'trombone', pl:'trombones', r:'A trombone! BWAAAAAP. My ears!', p:4},
    noodle:{n:'pool noodle', pl:'pool noodles', r:'A pool noodle. Bonk. The mightiest of floppy things.', p:3},
    wand:{n:'magic wand', pl:'magic wands', r:'A magic wand! Finally, something that belongs in a fantasy story.', p:5},
    fishingpole:{n:'fishing pole', pl:'fishing poles', r:'A fishing pole. I wonder what you will catch.', p:5},
    umbrella:{n:'umbrella', pl:'umbrellas', r:'An umbrella. Very sensible. You never know about the weather in this book.', p:5},
    baguette:{n:'baguette', pl:'baguettes', r:'A baguette! Ooh la la. Try not to eat it. Okay, eat a little.', p:3},
    mop:{n:'mop', pl:'mops', r:'A mop?! Well, at least the kingdom will be clean.', p:4},
    boomerang:{n:'boomerang', pl:'boomerangs', r:'A boomerang. It always comes back. Unlike my library books.', p:5},
    sandwich:{n:'sandwich', pl:'sandwiches', r:'A sandwich. A tall one! Now I am hungry.', p:3}
  },
  ride:{
    snail:{n:'giant snail', r:'A giant snail! Slow and steady. And very, very sticky.', p:3},
    ostrich:{n:'ostrich', r:'An ostrich! Hold on tight. It does not know how to stop.', p:4},
    skateboard:{n:'skateboard', r:'A skateboard! In the olden days? Sure. Why not. Radical.', p:5},
    carpet:{n:'flying carpet', r:'A flying carpet! Please keep your arms and legs inside the rug.', p:3},
    cart:{n:'shopping cart', r:'A SHOPPING CART?! One wobbly wheel and everything.', p:4},
    horse:{n:'very small horse', r:'A very small horse. With a very fancy saddle. Giddy-up, little buddy.', p:3}
  },
  place:{
    village:{n:'the village', r:'The village! Back where it all began.', p:5},
    forest:{n:'the forest', r:'The forest. Mind the twisty trees.', p:5},
    swamp:{n:'the swamp', r:'The swamp? Squish squish. Hope you like mud.', p:3},
    castle:{n:'the castle', r:'The castle! Very fancy. Wipe your feet.', p:5},
    desert:{n:'the desert', r:'The desert! Sand in my book. Sand everywhere.', p:4},
    icecave:{n:'the ice cave', r:'The ice cave. Brrr! Pages are freezing together.', p:4},
    volcano:{n:'the volcano', r:'The VOLCANO?! Well, at least it is warm.', p:4},
    clouds:{n:'the cloud land', r:'The cloud land! Do not look down.', p:3}
  },
  weather:{
    sunny:{n:'sunny', r:'Sunny! A lovely day for an adventure.', p:5},
    snowing:{n:'snowing', r:'Snowing! Careful, it is slippery out there.', p:5},
    meatballs:{n:'raining meatballs', r:'RAINING MEATBALLS?! Catch one! They are good for you!', p:3},
    foggy:{n:'foggy', r:'Foggy. I can barely see the words. Sneaky weather.', p:5},
    windy:{n:'windy', r:'Windy! Hold on to your hat. And my pages!', p:4},
    frogs:{n:'raining frogs', r:'Raining FROGS?! Ribbit ribbit ribbit. Look out below!', p:4}
  },
  action:{
    dance:{n:'dance', ing:'dancing', r:'Dance! Show me those moves, Oliver!', p:3},
    sneeze:{n:'sneeze', ing:'sneezing', r:'Sneeze?! Ah... ah... bless you in advance.', p:4},
    juggle:{n:'juggle', ing:'juggling', r:'Juggle! Three balls, two hands. What could go wrong?', p:5},
    burp:{n:'burp', ing:'burping', r:'BURP?! Oliver! ...Okay, that IS pretty funny.', p:3},
    sing:{n:'sing', ing:'singing', r:'Sing! La la laaa. Hit that high note.', p:3},
    tickle:{n:'tickle', ing:'tickling', r:'Tickle! Coochie coochie coo!', p:3},
    yodel:{n:'yodel', ing:'yodeling', r:'Yodel! Yodel-ay-hee-HOO! The mountains love it.', p:3},
    nap:{n:'nap', ing:'napping', r:'Nap? In the middle of an adventure? ...Honestly, good idea.', p:5}
  },
  exclaim:{
    bazoople:{n:'BAZOOPLE', r:'Bazoople! I do not know what it means but I love it.', p:3},
    guac:{n:'HOLY GUACAMOLE', r:'Holy guacamole! Now THAT is a battle cry.', p:3},
    pickle:{n:'KA-PICKLE', r:'Ka-pickle! Dill-icious.', p:3},
    snacks:{n:'FOR THE SNACKS', r:'For the snacks! The noblest cause of all.', p:3},
    bonk:{n:'BONK-A-DOODLE', r:'Bonk-a-doodle! Ha! Say it again!', p:3},
    zoink:{n:'ZOINKY DOINK', r:'Zoinky doink. Sure. Why not.', p:5},
    waffle:{n:'WAFFLE STOMP', r:'Waffle stomp! Syrup for everyone!', p:3},
    noodles:{n:'OODLES OF NOODLES', r:'Oodles of noodles! Slurp!', p:3}
  }
};
(function(){ for(var t in WORDS) for(var k in WORDS[t]){ var w = WORDS[t][k]; w.id = k; w.t = t; w.ic = 'ic-' + (t === 'exclaim' ? 'shout' : t === 'ride' ? '' : k); if(t === 'ride') w.ic = 'ride-' + k; if(t === 'place') w.ic = ''; } })();
function W_(t, id){ return WORDS[t][id] || {n:id || '???', pl:(id || '???') + 's', ic:''}; }
function aAn(s){ return (/^[aeiou]/i.test(s) ? 'an ' : 'a ') + s; }

// ---------- how each creature behaves ----------
// hp in hits-ish, spd units a second, h height in metres, move: walk zig hop charge strafe keep, shot: what it throws
var KIND = {
  dragon:{hp:5, spd:3.4, h:2.0, move:'keep', shot:'fire', say:['Rawr!', 'Puff!']},
  goblin:{hp:3, spd:5.6, h:1.5, move:'walk', say:['Nyeh heh!', 'Mine!']},
  chicken:{hp:2, spd:5.0, h:1.2, move:'zig', say:['Bawk!', 'Bok bok!']},
  troll:{hp:8, spd:2.6, h:2.6, move:'walk', heavy:1, say:['Hrrm.', 'Me hat nice?']},
  slime:{hp:3, spd:3.4, h:1.1, move:'hop', split:1, say:['Bloop.', 'Glorp!']},
  skeleton:{hp:3, spd:3.2, h:1.9, move:'keep', shot:'bone', revive:1, say:['Clack clack!', 'Oops, my jaw.']},
  frog:{hp:3, spd:5.5, h:1.2, move:'hop', far:1, say:['Ribbit!', 'I am a prince!']},
  llama:{hp:4, spd:3.6, h:2.1, move:'keep', shot:'spit', say:['Ptooey!', 'Hmph.']},
  penguin:{hp:4, spd:3.6, h:1.4, move:'charge', say:['For honor!', 'Wheee!']},
  sheep:{hp:4, spd:3.4, h:1.5, move:'charge', soft:1, say:['Baaa!', 'Baa-oing!']},
  robot:{hp:7, spd:2.4, h:1.8, move:'walk', wind:1, say:['Clank.', 'Beep boop.']},
  crab:{hp:5, spd:4.2, h:1.2, move:'strafe', say:['Arrr!', 'Pinch pinch!']},
  scribble:{hp:2, spd:4.6, h:1.1, move:'walk', say:['Scribble!', 'Grr!']},
  eraser:{hp:30, spd:3.2, h:4.2, move:'walk', say:['Rub rub rub!']}
};
// what each describing word does: s size, hp, spd, tint, and flags the game reads
var MOD = {
  giant:{s:2.3, hp:2.2, spd:.78, dmg:1, stomp:1},
  tiny:{s:.45, hp:.5, spd:1.35},
  sparkly:{coins:5, tint:0xfff4c8, sparkle:1},
  grumpy:{spd:1.2, cd:.6, tint:0xff9a8a, say:['Hmph!', 'Go AWAY.', 'Bah!']},
  sleepy:{spd:.72, sleep:1, tint:0xc8c8ff, say:['Zzz...', '*yawn*']},
  bouncy:{bounce:1, say:['Boing!', 'Boing boing!']},
  stinky:{stink:1, tint:0xb8e070, say:['*pffft*']},
  ghostly:{ghost:1, tint:0xd8f0ff, say:['Wooooo!', 'Boo! Sorry.']},
  fiery:{fire:1, tint:0xff8a3a, say:['Sizzle!']},
  frozen:{ice:2, spd:.8, tint:0x8ad8ff, slide:1, say:['Brrr!', 'C-c-cold!']},
  polite:{polite:1, say:['Pardon me!', 'After you!', 'So sorry!', 'Excuse me, please.']},
  backwards:{back:1, say:['!kcab emoC', '!olleH', '?tahW']}
};
// weapons: kind of attack, dmg, reach, arc (radians either side), cd seconds, and a special effect
var THING = {
  sword:{kind:'swing', dmg:2, reach:3.0, arc:1.0, cd:.42, tip:'A fair, steady swing. Every third hit is a big one.'},
  rubberchicken:{kind:'swing', dmg:1, reach:2.6, arc:1.1, cd:.28, stun:1.4, tip:'Fast squeaky bonks that leave creatures dizzy.'},
  spatula:{kind:'swing', dmg:1.5, reach:2.7, arc:1.0, cd:.45, flip:1, tip:'Flips creatures high into the air.'},
  trombone:{kind:'cone', dmg:1, reach:9, arc:.55, cd:.8, push:9, tip:'BWAAAP: a blast of sound that shoves everything away.'},
  noodle:{kind:'swing', dmg:1, reach:4.4, arc:1.5, cd:.4, push:6, tip:'Very long and very floppy. Bonks a wide circle.'},
  wand:{kind:'shot', dmg:2, reach:22, cd:.5, tip:'Shoots magic stars from far away.'},
  fishingpole:{kind:'hook', dmg:1.5, reach:13, cd:.7, tip:'Hooks a creature and reels it right up to you.'},
  umbrella:{kind:'swing', dmg:1.5, reach:3.0, arc:.9, cd:.45, glide:1, tip:'Pokes, keeps weather off, and lets you float when you jump.'},
  baguette:{kind:'swing', dmg:2.5, reach:3.1, arc:.9, cd:.55, bite:1, tip:'Hits hard. Every few hits you take a bite and feel better.'},
  mop:{kind:'spin', dmg:1.5, reach:3.6, cd:.75, puddle:1, tip:'A big spin that hits all around and leaves a slippery puddle.'},
  boomerang:{kind:'boom', dmg:1.5, reach:14, cd:.9, tip:'Flies out and comes back. Hits on the way out and the way home.'},
  sandwich:{kind:'lure', dmg:1, reach:2.6, arc:1.0, cd:.45, tip:'Bonks, and tosses a snack now and then: creatures stop to eat it.'}
};
// rides: top speed, how fast it gets going, grip (1 = turns on a dime, low = slides), turn speed, jump
var RIDE = {
  snail:{spd:8.5, acc:9, grip:1, turn:3.2, jump:6, sticky:1, tip:'Slow, steady, never slips and nothing can knock you off.'},
  ostrich:{spd:17, acc:14, grip:.55, turn:2.0, jump:12, tip:'Super fast with a huge jump, but hard to steer.'},
  skateboard:{spd:14, acc:8, grip:.3, turn:2.6, jump:9, hill:1, tip:'Slides and drifts. Goes even faster downhill.'},
  carpet:{spd:12, acc:10, grip:.7, turn:2.8, jump:0, fly:1, tip:'Floats over water and mud. Hold JUMP to fly higher.'},
  cart:{spd:16, acc:6, grip:.5, turn:1.5, jump:6, ram:1, tip:'Slow to start, then zoom! Rams right through creatures.'},
  horse:{spd:12.5, acc:16, grip:1, turn:3.6, jump:8, tip:'Small but quick, and turns on a dime.'}
};
var RIDE_NAMES = {snail:['Speedy', 'Sir Slimes-a-Lot', 'Turbo', 'Gary Goo', 'Zoom', 'Shelly'], ostrich:['Legs', 'Big Bird-ish', 'Feather Duster', 'Beaky', 'Zippy', 'Stretch'], skateboard:['Old Rolly', 'The Plank', 'Wheelie', 'Sk8 the Gr8', 'Rumble', 'Dragon Deck'], carpet:['Ruggy', 'Sir Floats', 'Matilda', 'Welcome Mat', 'Swoosh', 'Fringe'], cart:['Squeaky', 'The Wobbler', 'Aisle Nine', 'Clatter', 'Bargain', 'Rattles'], horse:['Thunder', 'Pocket', 'Peanut', 'Mister Hooves', 'Biscuit', 'Tiny Tornado']};
var WEAPON_NAMES = ['Bonker', 'Sir Whacks', 'The Tickler', 'Old Reliable', 'Doom Noodle', 'Mister Pointy', 'Wobble', 'The Legend'];

// ---------- the family and the costume hunt ----------
var PEOPLE = {
  rick:{n:'Rick the Blacksmith', face:'face-rick'}, laurel:{n:'Queen Laurel', face:'face-laurel'}, karah:{n:'Karah the Archer', face:'face-karah'},
  eli:{n:'Eli the Royal Messenger', face:'face-eli'}, felix:{n:'Felix the Squire', face:'face-felix'}, granny:{n:'Granny Maple', face:'face-granny'},
  courtnee:{n:'Uncle Courtnee', face:'teller-0'}
};
// 12 homemade space-movie costumes, in the order of the costume sheets. Each stands somewhere it really does not belong.
var COSTUMES = [
  {n:'The Hooded Space Knight', hint:'wandering the village', line:'Greetings, young one. I sense a great... bakery nearby. Is this not the space station? No? Then why is my glow stick out?'},
  {n:'The Dark Space Lord', hint:'shopping at the market', line:'*heavy breathing* ...Do you know how hard it is to find a cape cleaner in this kingdom? I am just here for turnips.'},
  {n:'The Furry Co-Pilot', hint:'stuck in a forest tree', line:'RAWWWRGH! (That means: I climbed up to fix the antenna and now I cannot get down. Also there is no antenna.)'},
  {n:'The Jetpack Bounty Hunter', hint:'lost in the swamp', line:'My jetpack is out of fuel and my boots are full of swamp. I was hunting a bounty. Now I am hunting dry socks.'},
  {n:'The Golden Butler Robot', hint:'serving tea at the castle', line:'Oh my! I am fluent in six million kinds of talking, and yet nobody here will tell me where the charging plug is.'},
  {n:'The Trash Can Robot', hint:'rolling around the meadow', line:'Beep boop bwooop! (He says he rolled down a hill and it was the best day of his life.)'},
  {n:'The Little Green Wise One', hint:'meditating in the desert', line:'Lost, I am. Sandy, my robe is. A wrong turn at the moon, I took. Hmmmm.'},
  {n:'The Space Princess', hint:'chilly in the ice cave', line:'Somebody get this big walking story out of my way! ...Sorry. It is cold and these hair buns are NOT earmuffs.'},
  {n:'The Scoundrel Pilot', hint:'near the volcano', line:'Relax, kid. I have parked in worse places than a volcano. ...Okay, no I have not. Have you seen my ship?'},
  {n:'The White Armor Trooper', hint:'guarding the beanstalk', line:'Move along, move along. These are not the beans you are looking for. I keep missing everything I aim at anyway.'},
  {n:'The Scrap Scavenger', hint:'digging in the paper land', line:'I trade in old parts. All I found here is pencil shavings. Three shavings for a sandwich? No? Worth a try.'},
  {n:'The Rocket Pilot', hint:'on the hill by the last page', line:'Red Leader, standing by! ...Standing by a giant book page, for some reason. I think I flew into the wrong story.'}
];

// What Uncle Courtnee says now and then
var LOST = ['Hmm. Hold on. I lost my place.', 'Wait, wait, wait. There is a blank here.', 'Uh oh. Somebody left this part empty.', 'Hang on, Oliver. I need a word.', 'Whoops. The page is missing something.', 'And then... um... help me out here.'];
var OOPS = ['Whoops! That is not how the story goes. Let me read that part again.', 'Hold on, I skipped a line. Back we go!', 'Oof. Let us pretend that did not happen. Take two!'];

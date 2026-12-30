// Felix's Cosmic Kart Cup - racers, karts, parts, items, cups, tracks and arenas.
'use strict';
(function(){
  // stats are 1-5: speed (top speed), zip (speeding up), steering (turning and grip), weight (who wins a bump)
  FK.RACERS = [
    {id:'felix',   name:'Felix',          fam:1, st:[3,5,4,2], suit:'#9bd12a', trim:'#ff7a1a', skin:'#f4c9a4', hair:'#b8813e', style:'bowl', small:1, kart:0, paint:'#8fd61f', sp:'Felix Frenzy', spd:'A burst of three boosts in a row. Hold on tight!'},
    {id:'oliver',  name:'Oliver',         fam:1, st:[3,4,5,2], suit:'#2a55c8', trim:'#e9edf2', skin:'#f2c29b', hair:'#8a5a2c', style:'shaggy', kart:9, paint:'#1f6fe0', sp:'Plot Twist', spd:'The racer ahead gets a twist in the story: their steering goes backwards!'},
    {id:'eli',     name:'Eli',            fam:1, st:[5,4,3,2], suit:'#f2c400', trim:'#243a8a', skin:'#f0be98', hair:'#3a2a1e', style:'curly', kart:2, paint:'#f2c400', sp:'Sprint Finish', spd:'A long super boost. Nothing can stop a runner at full speed.'},
    {id:'karah',   name:'Karah',          fam:1, st:[3,4,5,2], suit:'#7a3fc0', trim:'#e9edf2', skin:'#f0be98', hair:'#6b4020', style:'wavy', kart:3, paint:'#8e5bd6', sp:'Sparkle Storm', spd:'Glitter covers the screens of the racers ahead.'},
    {id:'laurel',  name:'Laurel',         fam:1, st:[3,3,5,3], suit:'#b3202c', trim:'#e9edf2', skin:'#f0be98', hair:'#6a3a22', style:'long', kart:5, paint:'#d11f3a', sp:"Mom's Hug", spd:'A heart shield and a boost at the same time.'},
    {id:'rick',    name:'Rick',           fam:1, st:[5,2,3,5], suit:'#f07a1a', trim:'#5a626c', skin:'#eebf98', hair:'#4a4a4e', style:'crop', beard:'#8d9096', kart:1, paint:'#ff7a1a', sp:'Dad Joke', spd:'Everyone nearby has to stop and groan. You boost away laughing.'},
    {id:'courtnee',name:'Uncle Courtnee', fam:1, st:[4,3,4,4], suit:'#6b4a2c', trim:'#d8a43a', skin:'#e8b890', hair:'#3a2a1e', fuzz:'#a08a76', style:'buzz', goatee:1, robe:1, kart:11, paint:'#6b4a2c', sp:'Costume Change', spd:'A puff of smoke, a new costume, and he swaps places with the racer ahead!'},
    {id:'burrito', name:'Baron von Burrito', st:[3,3,3,4], suit:'#c8102e', trim:'#f2c400', kart:4,  paint:'#e2a23a', sp:'Salsa Splat', spd:'Drops three slippery salsa puddles behind him.'},
    {id:'turtle',  name:'Turbo Turtle',   st:[5,4,2,2], suit:'#3f9a3a', trim:'#c8102e', kart:2,  paint:'#3fae3a', sp:'Shell Rocket', spd:'The rocket on his shell fires and he flies over the track.'},
    {id:'yeti',    name:'DJ Yeti',        st:[4,2,2,5], suit:'#e9edf2', trim:'#22b8e8', kart:8,  paint:'#22b8e8', sp:'Bass Drop', spd:'A thump so big that everyone near him bounces into the air.'},
    {id:'sprinkles',name:'Sergeant Sprinkles', st:[3,4,3,3], suit:'#ff7ab8', trim:'#6b5a2c', kart:6, paint:'#ff4f9a', sp:'Sprinkle Squad', spd:'Three homing space squids at once. Hup, two, three!'},
    {id:'moo',     name:'Moo-stronaut',   st:[4,3,3,4], suit:'#f4f4f4', trim:'#2a55c8', kart:1,  paint:'#e8e8ee', sp:'Milky Way', spd:'Beams herself a little way up the track.'},
    {id:'lizard',  name:'Wizard Lizard',  st:[2,4,5,2], suit:'#6a3fb8', trim:'#f2c400', kart:7,  paint:'#8e5bd6', sp:'Presto Pull', spd:'A spell ropes the racer ahead and slingshots him past them.'},
    {id:'toaster', name:'Toast-R 3000',   st:[4,3,3,4], suit:'#b9bec6', trim:'#22b8e8', kart:9,  paint:'#a7b1b7', sp:'Mega Toast', spd:'A giant slice of toast shoots straight down the road. Boom!'},
    {id:'blorp',   name:'Blorp',          st:[3,5,4,1], suit:'#6fd62a', trim:'#3a9a1e', kart:3,  paint:'#5dff3b', sp:'Jelly Jiggle', spd:'Wobbles so hard that everyone close by spins out. Then he boosts.'}
  ];
  FK.racer = function(id){ for(var i = 0; i < FK.RACERS.length; i++) if(FK.RACERS[i].id === id) return FK.RACERS[i]; return FK.RACERS[0]; };

  // the order matches the kart pictures (sprites/kart-N.webp)
  FK.KARTS = ['Classic', 'Moon Buggy', 'Rocket Racer', 'Flying Saucer', 'Pizza Slice', 'Cardboard Box', 'Dino Skull', 'Pirate Ship', 'Snowmobile', 'Toaster', 'Banana', 'Starfighter', 'Smash Truck'];   // 12, the Smash Truck, is only offered in Smash Mode (FK.SMASH below)
  // the order matches the wheel pictures (sprites/wheel-N.webp); k is how the 3D wheel is built
  FK.WHEELS = [
    {n:'Racing', k:'slick', r:0.42, w:0.4, tire:'#26282c', rim:'#b9bec6', dish:'#6a7078', hub:'#e9edf2'},
    {n:'Off-Road', k:'knob', r:0.46, w:0.42, tire:'#3a3d42', rim:'#b9bec6', dish:'#5a6068', hub:'#e9edf2'},
    {n:'Gold Rims', k:'slick', r:0.44, w:0.4, tire:'#1c1e22', rim:'#e8b020', dish:'#8a6a10', hub:'#ffd23a'},
    {n:'Moon Mesh', k:'mesh', r:0.48, w:0.4},
    {n:'Donuts', k:'donut', r:0.46, w:0.38}, {n:'Wagon Wheels', k:'wagon', r:0.52, w:0.2}, {n:'Hover Rings', k:'glow', r:0.44, w:0.36},
    {n:'Monster', k:'lug', r:0.58, w:0.46, tire:'#2a2c30', rim:'#c8281e', dish:'#7a1418', hub:'#e9edf2'},
    {n:'Smash Monster', k:'lug', r:0.66, w:0.52, tire:'#2c2146', rim:'#3ddc4a', dish:'#1f8f2c', hub:'#b6f03c'}   // 8: Smash Mode only
  ];
  FK.HATS = ['None', 'Helmet', 'Ball Cap', 'Space Bubble', 'Pirate Hat', 'Wizard Hat', 'Dino Hood', 'Crown', 'Alien Antennae'];
  FK.GLASSES = ['None', 'Round', 'Shades', 'Star Specs'];
  FK.STICKERS = ['None', 'Flames', 'Lightning', 'Checkers', 'Planet', 'Rocket', 'Dino Track', 'Pizza', 'Alien'];
  FK.PAINTS = ['#8fd61f', '#5dff3b', '#3fae3a', '#19a0a8', '#22b8e8', '#1f6fe0', '#8e5bd6', '#ff4f9a', '#d11f3a', '#ff7a1a', '#f2c400', '#ffffff', '#a7b1b7', '#1b1d22', '#6b4a2c', '#e2a23a'];
  // 0-2 are made from the paint colour alone; 3-10 are the painted patterns tex/kart-paint-0..7.webp (FK.PAINTPAT says
  // how each is used). New patterns go on the END of this list: saved karts remember a pattern by its number.
  FK.PATTERNS = ['Plain', 'Stripe', 'Two-tone', 'Brushed metal', 'Carbon fibre', 'Glitter', 'Wood planks', 'Camouflage', 'Cardboard', 'Dragon scales', 'Starry night', 'Smash'];   // 11, Smash, is tex/kart-paint-8.webp and only offered in Smash Mode
  // per painted pattern: [how much of its own colour it keeps (0 = it is only light and dark and takes the paint colour,
  // 1 = the picture as painted), brightness when tinted, metres of kart one picture covers]
  FK.PAINTPAT = [[0, 2.1, 1.3], [0.12, 6.5, 0.55], [0, 2.6, 0.8], [0.45, 3.0, 1.0], [0, 3.4, 1.5], [0.5, 2.6, 1.3], [0, 3.8, 0.62], [0.55, 6, 1.0], [1, 1, 1.15]];
  // how many patterns can be chosen: the painted ones only when their pictures are there
  FK.patternCount = function(){ var n = 3; while(n < 11 && FK.HAVE && FK.HAVE['tex/kart-paint-' + (n - 3)]) n++; return n; };
  FK.TRAILS = ['#ffd23a', '#5dff3b', '#22b8e8', '#b05cff', '#ff4f9a', '#ff7a1a', '#ffffff'];
  // ---- Smash Mode: the purple and green secret unlock shared by the whole Mack Family Galaxy library. It is on when
  // the library (or the Secret code screen in Options) has stored "1" under the key mfg-smash; ?smash=1 forces it on
  // for testing without storing anything and ?smash=0 forces it off. These parts are offered in the garage only then,
  // and the computer racers never use them. The numbers are what a saved kart remembers, so they never change.
  FK.SMASH = {kart:12, wheel:8, pattern:11, sticker:FK.STICKERS.length + 16, key:'mfg-smash', code:'COURTNEESMASH', purple:'#7b2ff7', green:'#3ddc4a'};
  FK.smashOn = function(){
    var m = /[?&]smash=([01])/.exec(location.search); if(m) return m[1] === '1';
    if(FK.SMASH.session) return true;   // the code was typed in this visit (it counts even where nothing can be stored)
    try{ return localStorage.getItem(FK.SMASH.key) === '1'; }catch(e){ return false; }
  };
  FK.HORNS = ['Honk', 'Slide', 'Ta-da', 'Truck', 'Laser'];
  FK.DANCES = ['Spin', 'Jump', 'Wiggle', 'Wheelie', 'Donuts'];   // victory dances: each racer starts with the one at its place in FK.RACERS, counted round
  FK.danceOf = function(id){ for(var i = 0; i < FK.RACERS.length; i++) if(FK.RACERS[i].id === id) return i % FK.DANCES.length; return 0; };
  // parts that start locked, in the order they open (one per token found, two per cup won)
  FK.LOCKS = [['kart', 6], ['hat', 5], ['wheel', 4], ['kart', 7], ['hat', 6], ['wheel', 5], ['kart', 8], ['hat', 7], ['wheel', 6], ['kart', 9], ['hat', 8], ['wheel', 7], ['kart', 10], ['kart', 11]];

  // dirs: 'f' = goes ahead, or behind if BACK is held; 'b' = dropped behind, or lobbed ahead if FORWARD is held
  FK.ITEMS = {
    fizz:{n:'Rocket Fizz', d:'A burst of speed.'}, comet:{n:'Comet Ball', d:'Rolls ahead and bursts.', dirs:'f'}, slime:{n:'Slime Puddle', d:'Drop it. They spin out.', dirs:'b'},
    squid:{n:'Space Squid', d:'Chases the racer ahead.', dirs:'f'}, goggles:{n:'Goo Goggles', d:'Splats the screens ahead.', dirs:'f'}, shield:{n:'Star Shield', d:'Blocks one hit.'},
    shrink:{n:'Shrink Ray', d:'Shrinks everyone ahead.'}, gummy:{n:'Giant Gummy', d:'Grow huge!'}, tractor:{n:'Tractor Beam', d:'Pulls you to the next kart.'},
    triple:{n:'Triple Fizz', d:'Three boosts.'}, blackhole:{n:'Mini Black Hole', d:'Drags the leader backwards.'}, warp:{n:'Warp Gate', d:'Jump ahead two places.'}, special:{n:'Special', d:''}
  };
  FK.ICONS = ['fizz', 'comet', 'slime', 'squid', 'goggles', 'shield', 'shrink', 'gummy', 'tractor', 'triple', 'blackhole', 'warp'];
  // chance tables by place in the race: front, middle, back
  FK.ITEM_ODDS = [
    {fizz:3, slime:5, shield:4, comet:2, goggles:1, special:1},
    {fizz:4, slime:2, shield:2, comet:4, squid:4, goggles:3, tractor:2, triple:1, gummy:1, shrink:1, blackhole:2, warp:1, special:2},
    {fizz:2, comet:2, squid:4, goggles:2, tractor:3, triple:4, gummy:4, shrink:3, blackhole:3, warp:4, special:3}
  ];
  FK.BATTLE_ODDS = {fizz:2, slime:4, shield:2, comet:5, squid:4, gummy:1, warp:1, special:2};

  FK.CLASSES = [{n:'Easy', v:0.8, ai:0.84}, {n:'Fast', v:1, ai:0.95}, {n:'Turbo', v:1.2, ai:1.0}];
  FK.POINTS = [15, 12, 10, 8, 6, 4, 2, 1];

  // ---- tracks. pts: [x, z, height]; f values are fractions of a lap. bh: where the black hole sits.
  FK.TRACKS = [
    {id:'backyard', name:'Mack Backyard', blurb:'Around the house, through the garden sprinkler and over the deck.', sky:'day', ground:'grass', road:'asphalt', fog:'#bfe6ff', w:17, shoulder:5, music:'race', scen:'backyard',
      pts:[[-50,-75],[15,-78],[70,-66],[100,-30],[96,15],[70,40],[45,62,2.6],[10,72,2.6],[-25,66],[-60,78],[-95,55],[-90,15],[-70,-10],[-95,-40],[-85,-66]],
      feats:[{t:'items',f:0.12},{t:'items',f:0.58},{t:'boost',f:0.31,d:0},{t:'zone',k:'water',f0:0.2,f1:0.25},{t:'zone',k:'wood',f0:0.4,f1:0.49},{t:'boost',f:0.8,d:-3},{t:'token',f:0.225,d:9.5}]},
    {id:'playground', name:'Playground Dash', blurb:'Up the ladder hill, down the giant slide, around the merry-go-round and through the sandbox.', sky:'day', ground:'grass', road:'asphalt', fog:'#cfe9ff', w:18, shoulder:4, music:'race', scen:'playground',
      pts:[[-60,-70],[0,-72],[55,-68],[95,-45],[105,-5],[80,25],[45,20],[20,45],[30,80,3],[5,105,7],[-35,100,9],[-60,70,9],[-62,35,4],[-85,5],[-110,-25],[-100,-58]],
      feats:[{t:'items',f:0.1},{t:'items',f:0.42},{t:'items',f:0.74},{t:'obst',k:'spinner',f:0.27,d:0},{t:'zone',k:'slide',f0:0.655,f1:0.735},{t:'boost',f:0.66,d:0},{t:'zone',k:'sand',f0:0.83,f1:0.92},{t:'boost',f:0.96,d:2},{t:'token',f:0.875,d:-10}]},
    {id:'pizza', name:'Pizza Parlor', blurb:'Tiny karts on the tables and counter of a giant pizza place. The cheese is sticky!', sky:'parlor', ground:'cloth', road:'asphalt', fog:'#f2c98a', w:16, shoulder:0, music:'race', scen:'pizza', raised:1,
      pts:[[-80,-40,3],[-20,-42,3],[35,-40,3],[75,-52,3],[105,-30,4],[100,5,6],[70,22,8],[30,15,8],[0,35,8],[-10,70,6],[-45,85,4],[-85,75,3],[-110,45,3],[-105,5,3],[-125,-20,3],[-110,-38,3]],
      feats:[{t:'items',f:0.08},{t:'items',f:0.4},{t:'items',f:0.7},{t:'zone',k:'cheese',f0:0.15,f1:0.2,half:1},{t:'zone',k:'cheese',f0:0.77,f1:0.83,half:-1},{t:'boost',f:0.27,d:0},{t:'jump',f:0.52},{t:'obst',k:'meatball',f:0.62,d:0,move:5},{t:'boost',f:0.9,d:0},{t:'token',f:0.46,d:0,h:2.8}]},
    {id:'dino', name:'Dino Dig', blurb:'A dusty desert dig. Jump off the giant bones and zoom through the ribcage.', sky:'sunset', ground:'desert', road:'dirt', fog:'#f2b98a', w:16, shoulder:4, music:'race', scen:'dino',
      pts:[[-70,-80],[0,-82],[60,-78],[105,-55],[118,-12],[92,20],[52,12],[25,35,2],[35,72,4],[70,95,4],[60,125,2],[10,130],[-40,115],[-70,80],[-60,40],[-90,10],[-115,-30],[-100,-66]],
      feats:[{t:'items',f:0.09},{t:'items',f:0.4},{t:'items',f:0.72},{t:'jump',k:'bone',f:0.2},{t:'tunnel',k:'ribs',f0:0.29,f1:0.35},{t:'obst',k:'tumble',f:0.5,d:0,move:6},{t:'jump',k:'bone',f:0.62},{t:'boost',f:0.8,d:0},{t:'obst',k:'tumble',f:0.87,d:0,move:5},{t:'token',f:0.555,d:-9}]},
    {id:'pirate', name:'Pirate Cove', blurb:'Along the wooden docks, across the sandy beach and through a wrecked pirate ship.', sky:'day', ground:'beach', road:'wood', fog:'#bfeaf2', w:16, shoulder:3, music:'race', scen:'pirate',
      pts:[[-60,-60],[0,-62],[55,-55],[90,-28],[88,10],[60,30],[25,28],[-5,50],[5,85],[-25,108],[-65,98],[-85,65],[-75,30],[-100,0],[-112,-30],[-95,-52]],
      feats:[{t:'items',f:0.1},{t:'items',f:0.44},{t:'items',f:0.76},{t:'jump',f:0.19},{t:'zone',k:'water',f0:0.3,f1:0.39},{t:'obst',k:'crab',f:0.48,d:0,move:5},{t:'tunnel',k:'ship',f0:0.56,f1:0.64},{t:'zone',k:'sand',f0:0.69,f1:0.75},{t:'obst',k:'crab',f:0.83,d:0,move:5},{t:'boost',f:0.9,d:0},{t:'token',f:0.345,d:8}]},
    {id:'volcano', name:'Volcano Run', blurb:'Around a rumbling volcano. Hit the ramps to jump the lava rivers!', sky:'sunset', ground:'lava', road:'asphalt', fog:'#e8946a', w:16, shoulder:3, music:'night', scen:'volcano',
      pts:[[-40,-95],[20,-98],[75,-80,2],[110,-40,5],[118,10,8],[100,58,10],[60,92,10],[10,105,8],[-40,98,6],[-85,75,6],[-112,35,8],[-118,-10,6],[-105,-50,3],[-78,-80]],
      feats:[{t:'items',f:0.07},{t:'items',f:0.38},{t:'items',f:0.7},{t:'jump',f:0.18},{t:'zone',k:'lava',f0:0.19,f1:0.213},{t:'obst',k:'boulder',f:0.3,d:0,move:6},{t:'jump',f:0.5},{t:'zone',k:'lava',f0:0.51,f1:0.533},{t:'boost',f:0.6,d:0},{t:'obst',k:'boulder',f:0.78,d:0,move:6},{t:'jump',f:0.86},{t:'zone',k:'lava',f0:0.87,f1:0.893},{t:'token',f:0.44,d:-8.5}]},
    {id:'blizzard', name:'Blizzard Peak', blurb:'Icy switchbacks down the mountain and a slide across the frozen lake.', sky:'snow', ground:'snow', road:'ice', fog:'#dfe8f2', w:16, shoulder:4, music:'snow', scen:'blizzard',
      pts:[[-30,-95,16],[30,-95,16],[80,-82,15],[100,-50,13],[70,-28,11],[20,-30,10],[-30,-28,9],[-60,-5,8],[-35,18,6.5],[20,20,5.5],[70,22,4.5],[98,48,3],[80,80,1.5],[35,95],[-20,100],[-65,90],[-95,60,1],[-108,15,5],[-105,-35,10],[-85,-78,14]],
      feats:[{t:'items',f:0.06},{t:'items',f:0.36},{t:'items',f:0.68},{t:'zone',k:'ice',f0:0.15,f1:0.22},{t:'obst',k:'snowman',f:0.28,d:5},{t:'obst',k:'snowman',f:0.4,d:-5},{t:'zone',k:'ice',f0:0.56,f1:0.72,wide:1},{t:'obst',k:'snowman',f:0.6,d:3},{t:'boost',f:0.76,d:0},{t:'jump',f:0.5},{t:'boost',f:0.9,d:0},{t:'token',f:0.64,d:-10}]},
    {id:'cave', name:'Glow Cave', blurb:'A dark crystal cave with glowing mushrooms. Watch out for the bats!', sky:'cave', ground:'crystal', road:'dirt', fog:'#1c1040', w:15, shoulder:3.5, music:'night', scen:'cave', night:1,
      pts:[[-60,-70],[0,-74],[50,-62],[70,-30],[45,-5],[60,28],[95,45],[105,85,2],[70,108,3],[25,95,2],[5,60],[-30,45],[-55,75],[-95,80],[-120,45],[-105,5],[-120,-35],[-95,-62]],
      feats:[{t:'items',f:0.1},{t:'items',f:0.43},{t:'items',f:0.75},{t:'tunnel',k:'cave',f0:0.03,f1:0.08},{t:'obst',k:'bat',f:0.21,d:0,move:6},{t:'boost',f:0.3,d:0},{t:'jump',f:0.48},{t:'obst',k:'bat',f:0.56,d:0,move:6},{t:'tunnel',k:'cave',f0:0.63,f1:0.68},{t:'boost',f:0.7,d:2},{t:'obst',k:'bat',f:0.86,d:0,move:5},{t:'token',f:0.365,d:8}]},
    {id:'factory', name:'Robot Factory', blurb:'Ride the conveyor belts, dodge the stompers and wave at the robots at work.', sky:'factory', ground:'metal', road:'asphalt', fog:'#8fa4c0', w:17, shoulder:1.5, music:'race', scen:'factory',
      pts:[[-90,-60],[-20,-60],[50,-60],[100,-50],[125,-20],[110,15],[70,20],[40,0],[10,20],[20,55,3],[55,80,5],[40,110,5],[-10,115,3],[-55,100],[-80,65],[-70,30],[-105,5],[-125,-30]],
      feats:[{t:'items',f:0.13},{t:'items',f:0.45},{t:'items',f:0.77},{t:'zone',k:'conv',f0:0.03,f1:0.1},{t:'obst',k:'stomper',f:0.2,d:-4},{t:'obst',k:'robot',f:0.33,d:0,move:6},{t:'obst',k:'stomper',f:0.39,d:4},{t:'jump',f:0.585},{t:'zone',k:'convb',f0:0.64,f1:0.69,half:1},{t:'boost',f:0.7,d:-4},{t:'obst',k:'stomper',f:0.82,d:0},{t:'obst',k:'robot',f:0.91,d:0,move:6},{t:'token',f:0.665,d:-7}]},
    {id:'launch', name:'Launch Pad', blurb:'Laps around the rocket base at night. The final stretch goes up the launch ramp!', sky:'night', ground:'concrete', road:'asphalt', fog:'#1a2350', w:17, shoulder:4, music:'space', scen:'launch', night:1,
      pts:[[-30,-80],[30,-80],[85,-70],[115,-35],[110,10],[80,40],[40,45],[10,70],[20,105],[-15,125],[-55,110],[-75,75],[-70,35],[-95,5],[-125,-15,2],[-135,-50,7],[-112,-78,12],[-78,-83],[-52,-81]],
      feats:[{t:'items',f:0.1},{t:'items',f:0.42},{t:'items',f:0.7},{t:'boost',f:0.2,d:0},{t:'obst',k:'cone',f:0.3,d:3},{t:'obst',k:'cone',f:0.34,d:-3},{t:'obst',k:'cone',f:0.55,d:0},{t:'boost',f:0.62,d:2},{t:'boost',f:0.82,d:0},{t:'boost',f:0.87,d:0},{t:'jump',f:0.925},{t:'token',f:0.48,d:9}]},
    {id:'moon', name:'Moon Buggy Bash', blurb:'Low gravity! Big floaty jumps across the craters, with Earth in the sky.', sky:'space', ground:'moon', road:'moonroad', fog:'#1a1440', w:18, shoulder:5, music:'space', scen:'moon', lowg:1, night:1,
      pts:[[-65,-75],[0,-78],[60,-70,1],[100,-40,2.5],[105,5,1],[75,35],[35,30],[10,55,1.5],[30,90,3],[5,118,3],[-40,110,1.5],[-60,75],[-95,55],[-120,20,2],[-110,-25,2],[-125,-55],[-100,-74]],
      feats:[{t:'items',f:0.08},{t:'items',f:0.4},{t:'items',f:0.72},{t:'jump',k:'crater',f:0.15},{t:'obst',k:'rover',f:0.3,d:0,move:7},{t:'jump',k:'crater',f:0.47},{t:'boost',f:0.56,d:0},{t:'obst',k:'moonrock',f:0.64,d:4},{t:'obst',k:'moonrock',f:0.67,d:-4},{t:'jump',k:'crater',f:0.8},{t:'boost',f:0.92,d:0},{t:'token',f:0.49,d:0,h:5}]},
    {id:'cosmic', name:'Cosmic Highway', blurb:'A glowing road through the stars, around a black hole. No walls, a loop-the-loop and floaty jumps!', sky:'space', ground:'none', road:'star', fog:'#120a3a', w:20, shoulder:0, music:'space', scen:'cosmic', nowalls:1, lowg:1, jv:0.75, night:1, bh:[8, 2, 4],
      pts:[[-60,-90,10],[10,-92,10],[75,-78,11],[118,-35,14],[125,20,17],[100,68,18],[55,95,16],[5,100,13],[-30,75,11],[-28,40,10],[-60,25,10],[-95,50,12],[-130,30,15],[-138,-15,14],[-120,-58,11]],
      feats:[{t:'items',f:0.04},{t:'loop',f:0.085},{t:'items',f:0.36},{t:'items',f:0.68},{t:'boost',f:0.25,d:0},{t:'zone',k:'pull',f0:0.28,f1:0.4},{t:'jump',f:0.41},{t:'boost',f:0.6,d:0},{t:'jump',f:0.74},{t:'boost',f:0.96,d:0},{t:'token',f:0.76,d:0,h:2.6}]}
  ];
  // ---- Smash Mode tracks: offered (Single Race, Time Trial, Knockout, My Cup, split screen) only while Smash Mode is on.
  // They are NOT in FK.TRACKS, so the twelve tracks, the cups, the token count and every saved number stay as they were.
  // Records and ghosts are kept under the track's id, like any other track.
  var SC = 0.86, sp = function(a){ return a.map(function(p){ return [Math.round(p[0]*SC), Math.round(p[1]*SC), p[2] || 0]; }); };
  FK.SMASH_TRACKS = [
    {id:'smashcity', smash:1, name:'Smash City', blurb:'A giant figure-eight through a purple and green city. Jump the broken bridge, crash through the rubble and wave at Mega Courtnee!',
      sky:'smash', ground:'smash', road:'smash', fog:'#2c1560', w:22, shoulder:4, music:'smash', scen:'smash', night:1, chev:'smash', curb:'#b98cff', pillarGap:8, img:'tex/track-smash',
      pts:sp([[190,10],[190,-50],[172,-100],[125,-128],[80,-105,1],[48,-55,4.5],[0,15,8.5],[-45,75,4.5],[-90,115,0.6],[-145,125],[-185,90],[-190,30],[-170,-25],[-120,-55],[-60,-40],[0,15],[55,75],[105,115],[155,120],[185,80]]),
      feats:[{t:'items',f:0.065},{t:'items',f:0.4},{t:'items',f:0.705},
        {t:'obst',k:'rubble',f:0.115,d:5},{t:'obst',k:'rubble',f:0.132,d:-5},{t:'boost',f:0.215,d:0},
        {t:'jump',k:'smash',f:0.283},{t:'zone',k:'crack',f0:0.287,f1:0.298},
        {t:'obst',k:'barrel',f:0.44,d:-5},{t:'obst',k:'barrel',f:0.452,d:4},{t:'obst',k:'barrel',f:0.464,d:-1},{t:'boost',f:0.515,d:0},
        {t:'jump',k:'smash',f:0.6},{t:'zone',k:'crack',f0:0.604,f1:0.613},
        {t:'obst',k:'stomper',f:0.655,d:-4.5},{t:'obst',k:'rubble',f:0.69,d:4.5},
        {t:'tunnel',k:'smash',f0:0.785,f1:0.825},{t:'boost',f:0.845,d:3},
        {t:'obst',k:'barrel',f:0.895,d:4},{t:'obst',k:'rubble',f:0.91,d:-4},{t:'boost',f:0.965,d:-3},{t:'boost',f:0.965,d:3}]}
  ];
  // the tracks that can be picked for a race right now: the twelve, and the Smash Mode ones while Smash Mode is on
  FK.smashTracks = function(){ return FK.smashOn() ? FK.SMASH_TRACKS : []; };
  FK.CUPS = [
    {id:'rocket', name:'Rocket Cup', tracks:[0,1,2], img:'trophy-rocket'},
    {id:'comet', name:'Comet Cup', tracks:[3,4,5], img:'trophy-comet'},
    {id:'nebula', name:'Nebula Cup', tracks:[6,7,8], img:'trophy-nebula'},
    {id:'mack', name:'Mack Cup', tracks:[9,10,11], img:'trophy-mack'},
    {id:'galaxy', name:'Galaxy Cup', tracks:[0,1,2,3,4,5,6,7,8,9,10,11], img:'trophy-galaxy', needs:['rocket', 'comet', 'nebula', 'mack']}
  ];
  FK.ARENAS = [
    {id:'driveway', name:'Driveway Derby', sky:'day', ground:'grass', floor:'asphalt', fog:'#bfe6ff', shape:'rect', hx:46, hz:34, music:'battle', scen:'driveway', col:'#6a6f78'},
    {id:'pan', name:'Pizza Pan', sky:'parlor', ground:'cloth', floor:'cheese', fog:'#f2c98a', shape:'round', r:42, music:'battle', scen:'pan', col:'#f2b83a'},
    {id:'crater', name:'Crater Bowl', sky:'space', ground:'none', floor:'moon', fog:'#1a1440', shape:'round', r:44, music:'battle', scen:'crater', lowg:1, night:1, col:'#b9bcc6'},
    {id:'station', name:'Space Station Ring', sky:'space', ground:'none', floor:'metal', fog:'#120a3a', shape:'round', r:50, hub:15, music:'battle', scen:'station', night:1, col:'#8d96a4'}
  ];
  FK.BATTLES = [{id:'balloon', n:'Balloon Battle', d:'Three balloons each. Pop the others with items. Last one floating wins.'}, {id:'coins', n:'Star Grab', d:'Grab the most stars before time runs out. Get hit and you drop some.'}, {id:'potato', n:'Hot Potato', d:'Bump someone to pass the potato. Do not be holding it when it pops!'}];
  // themes the track builder can use
  FK.THEMES = [
    {id:'backyard', n:'Backyard', sky:'day', ground:'grass', road:'asphalt', fog:'#bfe6ff', music:'race', col:'#3f9e3a'},
    {id:'dino', n:'Desert', sky:'sunset', ground:'desert', road:'dirt', fog:'#f2b98a', music:'race', col:'#d9a45a'},
    {id:'blizzard', n:'Snow', sky:'snow', ground:'snow', road:'ice', fog:'#dfe8f2', music:'snow', col:'#dfe8f2'},
    {id:'volcano', n:'Volcano', sky:'sunset', ground:'lava', road:'asphalt', fog:'#e8946a', music:'night', col:'#4a2a22'},
    {id:'cave', n:'Glow Cave', sky:'cave', ground:'crystal', road:'dirt', fog:'#1c1040', music:'night', night:1, col:'#3a2068'},
    {id:'moon', n:'Moon', sky:'space', ground:'moon', road:'moonroad', fog:'#1a1440', music:'space', night:1, lowg:1, col:'#8d8f98'},
    {id:'cosmic', n:'Space', sky:'space', ground:'none', road:'star', fog:'#120a3a', music:'space', night:1, lowg:1, col:'#1a1040'}
  ];
})();

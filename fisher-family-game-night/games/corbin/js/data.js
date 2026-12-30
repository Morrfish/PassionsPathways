// Corbin's Kart Clash - racers, karts, parts, items, cups, tracks and arenas.
'use strict';
(function(){
  // stats are 1-5: speed (top speed), accel, handling (turning and grip), weight (who wins a bump)
  KC.RACERS = [
    {id:'corbin',  name:'Corbin',          fam:1, st:[3,5,4,2], suit:'#c8102e', trim:'#a7b1b7', skin:'#f2c29b', hair:'#6b4423', style:'short', kart:0,  paint:'#c8102e', sp:'Turbo Tornado', spd:'Spins out everyone close by and gives you a boost.'},
    {id:'caleb',   name:'Caleb',           fam:1, st:[4,4,3,3], suit:'#1f4fc4', trim:'#f2c400', skin:'#f2c29b', hair:'#a8743a', style:'short', glasses:'#222', kart:2, paint:'#1f4fc4', sp:'Hero Dash', spd:'A long super boost. Nothing can stop you while it lasts.'},
    {id:'claire',  name:'Claire',          fam:1, st:[3,4,5,2], suit:'#19a0a8', trim:'#ff4f9a', skin:'#f2c29b', hair:'#b98350', style:'long', glasses:'#e8eef2', kart:4, paint:'#19a0a8', sp:'Glitter Blast', spd:'Glitter covers the screens of the racers ahead.'},
    {id:'erica',   name:'Erica',           fam:1, st:[3,3,5,3], suit:'#d11f3a', trim:'#f2c400', skin:'#f2c29b', hair:'#7a4a2a', style:'curly', glasses:'#e8eef2', kart:5, paint:'#d11f3a', sp:"Mom's Hug", spd:'A heart shield and a boost at the same time.'},
    {id:'gideon',  name:'Gideon',          fam:1, st:[5,2,3,5], suit:'#ba0c2f', trim:'#a7b1b7', skin:'#eebf98', hair:'#5a3a22', style:'bald', beard:1, kart:6, paint:'#ba0c2f', sp:'Buckeye Blitz', spd:'Three Buckeye Bombs roll out ahead of you.'},
    {id:'courtnee',name:'Uncle Courtnee',  fam:1, st:[4,3,4,4], suit:'#1b1d22', trim:'#9be21c', skin:'#e8b890', hair:'#3a2a1e', fuzz:'#a08a76', style:'buzz', goatee:1, hat:2, kart:1, paint:'#1b1d22', sp:'Game Maker Glitch', spd:'Scrambles the racer ahead: their steering goes backwards!'},
    {id:'waffles', name:'Sir Waffles',     st:[3,3,3,4], suit:'#c8102e', trim:'#f2c400', kart:10, paint:'#e2a23a', sp:'Syrup Slick', spd:'Drops three sticky pancakes behind you.'},
    {id:'sloth',   name:'Disco Sloth',     st:[5,2,2,4], suit:'#b9b6e8', trim:'#f2c400', kart:3,  paint:'#8e5bd6', sp:'Disco Fever', spd:'Everyone nearby has to dance. You boost away.'},
    {id:'grandma', name:'Grandma Rocket',  st:[5,4,2,1], suit:'#d11f3a', trim:'#f2c400', kart:7,  paint:'#e8e8ee', sp:'Jet Pack', spd:'Fly over the track for a few seconds.'},
    {id:'pickle',  name:'Captain Pickle',  st:[4,3,3,3], suit:'#c8102e', trim:'#f2c400', kart:9,  paint:'#3f7a2a', sp:'Cannonball', spd:'A giant fast bomb straight down the road.'},
    {id:'bigfoot', name:'Bigfoot Bob',     st:[4,2,2,5], suit:'#c8102e', trim:'#a7b1b7', kart:8,  paint:'#8a5a2c', sp:'Big Stomp', spd:'A stomp that bounces everyone near you into the air.'},
    {id:'cluck',   name:'Cluck-9000',      st:[3,5,3,3], suit:'#a7b1b7', trim:'#f2c400', kart:11, paint:'#a7b1b7', sp:'Egg Barrage', spd:'Three homing rubber chickens at once.'},
    {id:'noodle',  name:'Professor Noodle',st:[2,4,5,3], suit:'#f4f1e8', trim:'#d11f3a', kart:4,  paint:'#f2c400', sp:'Noodle Lasso', spd:'Ropes the racer ahead and slingshots you past them.'},
    {id:'zib',     name:'Zib',             st:[3,5,4,1], suit:'#c8102e', trim:'#a7b1b7', kart:7,  paint:'#8fd61f', sp:'Beam Up', spd:'Teleports you a little way up the track.'}
  ];
  KC.racer = function(id){ for(var i = 0; i < KC.RACERS.length; i++) if(KC.RACERS[i].id === id) return KC.RACERS[i]; return KC.RACERS[0]; };

  // the order matches the kart pictures (sprites/kart-N.webp)
  KC.KARTS = ['Classic', 'Buggy', 'Sleek Racer', 'Bathtub', 'Sneaker', 'Wagon', 'Tractor', 'Rocket', 'Shopping Cart', 'Hot Dog', 'School Bus', 'Helmet'];
  // the order matches the wheel pictures (sprites/wheel-N.webp); k is how the 3D wheel is built
  KC.WHEELS = [
    {n:'Standard', k:'slick', r:0.42, w:0.4, tire:'#26282c', rim:'#f2c400', dish:'#7a0f18', hub:'#e0202c'},
    {n:'Off-Road', k:'knob', r:0.46, w:0.42, tire:'#3a3d42', rim:'#f2c400', dish:'#7a1418', hub:'#f2c400'},
    {n:'Monster', k:'lug', r:0.58, w:0.46, tire:'#34363a', rim:'#f2c400', dish:'#7a0f18', hub:'#e0202c'},
    {n:'Bike Wheels', k:'bike', r:0.52, w:0.16, tire:'#2a2c30', rim:'#e0202c'},
    {n:'Pizza', k:'pizza', r:0.47, w:0.2}, {n:'Donuts', k:'donut', r:0.46, w:0.38}, {n:'Wagon Wheels', k:'wagon', r:0.52, w:0.2}, {n:'Glow Rollers', k:'glow', r:0.44, w:0.36}
  ];
  KC.HATS = ['None', 'Helmet', 'Ball Cap', 'Cowboy Hat', 'Propeller Beanie', 'Crown', 'Chef Hat', 'Viking Helmet', 'Buckeye Hat'];
  KC.STICKERS = ['None', 'Flames', 'Lightning', 'Checkers', 'Star', 'Buckeye Leaf', 'Shark', 'Rainbow', 'Cool Skull'];
  KC.PAINTS = ['#c8102e', '#ba0c2f', '#a7b1b7', '#1b1d22', '#ffffff', '#f2c400', '#ff7a1a', '#1f4fc4', '#22b8e8', '#19a0a8', '#3fae3a', '#8fd61f', '#8e5bd6', '#ff4f9a', '#8a5a2c', '#e2a23a'];
  KC.PATTERNS = ['Plain', 'Stripe', 'Two-tone'];
  KC.TRAILS = ['#ffffff', '#ffd23a', '#ff4f9a', '#22b8e8', '#5dff3b', '#ff7a1a'];
  KC.HORNS = ['Honk', 'Slide', 'Ta-da', 'Truck'];
  KC.DANCES = ['Spin', 'Jump', 'Wiggle', 'Wheelie', 'Donuts'];   // victory dances: each racer does the one at its place in KC.RACERS, counted round
  KC.danceOf = function(id){ for(var i = 0; i < KC.RACERS.length; i++) if(KC.RACERS[i].id === id) return i % KC.DANCES.length; return 0; };
  // parts that start locked, in the order they open (one per token found, two per cup won)
  KC.LOCKS = [['kart', 6], ['hat', 5], ['wheel', 4], ['kart', 7], ['hat', 6], ['wheel', 5], ['kart', 8], ['hat', 7], ['wheel', 6], ['kart', 9], ['hat', 8], ['wheel', 7], ['kart', 10], ['kart', 11]];

  KC.ITEMS = {
    soda:{n:'Boost Soda', d:'A burst of speed.'}, bomb:{n:'Buckeye Bomb', d:'Rolls ahead and bursts.'}, pancake:{n:'Slippy Pancake', d:'Drop it. They spin out.'},
    chicken:{n:'Rubber Chicken', d:'Chases the racer ahead.'}, mud:{n:'Mud Pie', d:'Splats the screens ahead.'}, bubble:{n:'Bubble Shield', d:'Blocks one hit.'},
    sneeze:{n:'Thunder Sneeze', d:'Shrinks everyone ahead.'}, mallow:{n:'Mega Marshmallow', d:'Grow huge!'}, magnet:{n:'Magnet', d:'Pulls you to the next kart.'},
    triple:{n:'Triple Soda', d:'Three boosts.'}, special:{n:'Special', d:''}
  };
  // chance tables by place in the race: front, middle, back
  KC.ITEM_ODDS = [
    {soda:3, pancake:5, bubble:4, bomb:2, mud:1, special:1},
    {soda:4, pancake:2, bubble:2, bomb:4, chicken:4, mud:3, magnet:2, triple:1, mallow:1, sneeze:1, special:2},
    {soda:2, bomb:2, chicken:4, mud:2, magnet:4, triple:4, mallow:4, sneeze:3, special:3}
  ];
  KC.BATTLE_ODDS = {soda:2, pancake:4, bubble:2, bomb:5, chicken:4, mallow:1, special:2};

  KC.CLASSES = [{n:'Easy', v:0.8, ai:0.86}, {n:'Fast', v:1, ai:0.95}, {n:'Turbo', v:1.2, ai:1.0}];
  KC.POINTS = [15, 12, 10, 8, 6, 4, 2, 1];

  // ---- tracks. pts: [x, z, height]; f values are fractions of a lap.
  KC.TRACKS = [
    {id:'backyard', name:'Backyard Loop', blurb:'Around the Fisher house, through the sandbox and under the trampoline.', sky:'day', ground:'grass', road:'asphalt', fog:'#bfe6ff', w:17, shoulder:5, music:'race', scen:'backyard',
      pts:[[-40,-70],[20,-70],[70,-62],[98,-30],[92,10],[62,30],[40,58],[5,78],[-40,70],[-70,45],[-66,8],[-90,-25],[-80,-58]],
      feats:[{t:'items',f:0.13},{t:'items',f:0.56},{t:'boost',f:0.3,d:0},{t:'zone',k:'sand',f0:0.4,f1:0.47},{t:'tunnel',k:'tramp',f0:0.655,f1:0.69},{t:'boost',f:0.82,d:-3},{t:'token',f:0.435,d:9.5}]},
    {id:'corn', name:'Cornfield Speedway', blurb:'A dirt track through tall corn. Watch for the tractor!', sky:'day', ground:'grass', road:'dirt', fog:'#cfe9ff', w:16, shoulder:4, music:'race', scen:'corn',
      pts:[[-60,-80],[10,-80],[70,-75],[110,-50],[115,-10],[85,15],[45,10],[15,30],[20,65],[55,90],[40,120,3],[-10,125,4],[-55,105,3],[-75,65],[-70,25],[-100,-5],[-110,-45],[-95,-72]],
      feats:[{t:'items',f:0.1},{t:'items',f:0.45},{t:'items',f:0.77},{t:'boost',f:0.26,d:2},{t:'obst',k:'tractor',f:0.615,d:0,move:11},{t:'boost',f:0.9,d:0},{t:'jump',f:0.555},{t:'token',f:0.345,d:-8.5}]},
    {id:'stadium', name:'Buckeye Stadium', blurb:'Laps around the field and out through the tunnels of a giant scarlet and gray stadium.', sky:'day', ground:'grass', road:'asphalt', fog:'#cfe9ff', w:17, shoulder:2, music:'race', scen:'stadium',
      pts:[[-40,-46],[40,-46],[78,-30],[88,0],[78,30],[40,46],[-40,46],[-95,48],[-135,35,3],[-152,0,5],[-135,-38,3],[-95,-52]],
      feats:[{t:'items',f:0.09},{t:'items',f:0.42},{t:'items',f:0.74},{t:'boost',f:0.2,d:-3},{t:'boost',f:0.52,d:3},{t:'tunnel',k:'stands',f0:0.555,f1:0.61},{t:'tunnel',k:'stands',f0:0.9,f1:0.955},{t:'jump',f:0.775},{t:'token',f:0.3,d:-7.5}]},
    {id:'town', name:'Main Street Dash', blurb:'Down the brick Main Street of a small Ohio town and around the water tower.', sky:'day', ground:'grass', road:'brick', fog:'#cfe9ff', w:16, shoulder:1.5, music:'race', scen:'town',
      pts:[[-100,-20],[-20,-20],[52,-20],[84,-30],[104,-52],[134,-50],[150,-22],[134,8],[106,16],[84,40],[40,60],[-40,60],[-100,62],[-136,46],[-146,16],[-130,-10]],
      feats:[{t:'items',f:0.12},{t:'items',f:0.47},{t:'items',f:0.78},{t:'boost',f:0.06,d:0},{t:'boost',f:0.66,d:-3},{t:'obst',k:'cone',f:0.2,d:3},{t:'obst',k:'cone',f:0.6,d:-4},{t:'obst',k:'cone',f:0.72,d:4},{t:'token',f:0.345,d:-7}]},
    {id:'quarry', sky2:'sunset', name:'Quarry Splash', blurb:'Along the cliffs, off the ramps and through the shallow water.', sky:'day', ground:'rock', road:'dirt', fog:'#f2cdb4', w:16, shoulder:3, music:'race', scen:'quarry',
      pts:[[-70,-70,8],[0,-72,8],[60,-65,8],[100,-35,6],[108,10,3],[85,45,0],[45,55,0],[10,40,0],[-20,55,0],[-55,80,0],[-95,70,2],[-115,35,5],[-105,-5,7],[-120,-40,8],[-105,-65,8]],
      feats:[{t:'items',f:0.08},{t:'items',f:0.4},{t:'items',f:0.72},{t:'jump',f:0.17},{t:'zone',k:'water',f0:0.43,f1:0.62},{t:'jump',f:0.36},{t:'boost',f:0.66,d:0},{t:'boost',f:0.93,d:2},{t:'token',f:0.53,d:8}]},
    {id:'snow', name:'Snow Day Slopes', blurb:'Icy sliding corners all the way down the sledding hill. Mind the snowmen.', sky:'snow', ground:'snow', road:'ice', fog:'#dfe8f2', w:16, shoulder:4, music:'snow', scen:'snow',
      pts:[[-30,-90,14],[30,-90,14],[75,-75,13],[90,-40,11],[60,-15,9],[20,-20,8],[-10,0,6.5],[10,30,5],[55,40,3.5],[85,65,2],[75,100,0.5],[30,115,0],[-25,105,0],[-70,80,1],[-95,40,4],[-100,-10,8],[-90,-55,12],[-65,-82,14]],
      feats:[{t:'items',f:0.07},{t:'items',f:0.37},{t:'items',f:0.67},{t:'zone',k:'ice',f0:0.14,f1:0.24},{t:'zone',k:'ice',f0:0.46,f1:0.56},{t:'obst',k:'snowman',f:0.3,d:5},{t:'obst',k:'snowman',f:0.42,d:-5},{t:'obst',k:'snowman',f:0.62,d:4},{t:'boost',f:0.78,d:0},{t:'boost',f:0.87,d:0},{t:'jump',f:0.6},{t:'token',f:0.2,d:-9}]},
    {id:'candy', sky2:'sunset', name:'Candy Canyon', blurb:'Gumdrop hills, a licorice bridge and a chocolate river.', sky:'day', ground:'candy', road:'asphalt', fog:'#ffd9ec', w:16, shoulder:3, music:'race', scen:'candy',
      pts:[[-75,-44],[-45,-46],[-22,-34],[0,0],[22,34],[55,48],[95,32,3],[108,0,5],[95,-32,3],[55,-48],[22,-34,4],[0,0,8],[-22,34,4],[-55,48],[-95,32,3],[-108,0,5],[-95,-32,3]],
      feats:[{t:'items',f:0.06},{t:'items',f:0.3},{t:'items',f:0.56},{t:'items',f:0.82},{t:'zone',k:'choc',f0:0.105,f1:0.135},{t:'boost',f:0.22,d:0},{t:'boost',f:0.48,d:0},{t:'boost',f:0.72,d:0},{t:'jump',f:0.395},{t:'token',f:0.635,d:0,h:2.6}]},
    {id:'barn', name:'Haunted Barn', blurb:'At night, through a spooky barn with friendly ghosts and glowing lanterns.', sky:'night', ground:'nightgrass', road:'dirt', fog:'#1a2350', w:15, shoulder:3.5, music:'night', scen:'barn', night:1,
      pts:[[-50,-60],[10,-60],[55,-55],[85,-30],[80,5],[50,20],[30,45],[45,80],[20,105],[-25,100],[-50,70],[-45,35],[-75,10],[-105,25],[-125,0],[-115,-35],[-85,-55]],
      feats:[{t:'items',f:0.14},{t:'items',f:0.46},{t:'items',f:0.76},{t:'tunnel',k:'barn',f0:0.03,f1:0.1},{t:'obst',k:'ghost',f:0.24,d:0,move:7},{t:'obst',k:'ghost',f:0.53,d:0,move:7},{t:'obst',k:'ghost',f:0.84,d:0,move:6},{t:'boost',f:0.33,d:0},{t:'boost',f:0.66,d:2},{t:'jump',f:0.585},{t:'token',f:0.41,d:8}]},
    {id:'toy', name:'Toy Box Turnpike', blurb:'Tiny karts on a giant bedroom floor, over blocks and books.', sky:'room', ground:'wood', road:'asphalt', fog:'#6fb0ee', w:15, shoulder:0, music:'race', scen:'toy', raised:1,
      pts:[[-80,-30,3],[-20,-30,3],[30,-30,3],[72,-42,3],[100,-22,4],[95,12,5.5],[62,26,7],[25,8,9],[-2,-30,10.5],[-28,-68,9],[-65,-86,6],[-108,-84,4],[-138,-60,3],[-132,-36,3],[-108,-29,3]],
      feats:[{t:'items',f:0.09},{t:'items',f:0.4},{t:'items',f:0.7},{t:'boost',f:0.17,d:0},{t:'boost',f:0.46,d:0},{t:'jump',f:0.635},{t:'boost',f:0.8,d:0},{t:'token',f:0.56,d:0,h:2.8}]},
    {id:'star', name:'Starlight Skyway', blurb:'A glowing road through space. No walls, a loop-the-loop and floaty jumps!', sky:'space', ground:'none', road:'star', fog:'#120a3a', w:19, shoulder:0, music:'space', scen:'star', nowalls:1, lowg:1, night:1,
      pts:[[-70,-60,10],[0,-60,10],[60,-60,10],[105,-40,12],[115,0,15],[90,35,17],[50,30,15],[20,55,12],[35,90,10],[0,115,10],[-45,100,12],[-60,60,15],[-95,40,17],[-125,5,14],[-120,-35,11],[-100,-55,10]],
      feats:[{t:'items',f:0.04},{t:'loop',f:0.085},{t:'items',f:0.36},{t:'items',f:0.66},{t:'boost',f:0.27,d:0},{t:'jump',f:0.3},{t:'boost',f:0.52,d:0},{t:'jump',f:0.745},{t:'boost',f:0.9,d:0},{t:'token',f:0.76,d:0,h:4.5}]}
  ];
  KC.CUPS = [
    {id:'buckeye', name:'Buckeye Cup', tracks:[0,1,2,3,4], img:'trophy-buckeye'},
    {id:'lightning', name:'Lightning Cup', tracks:[5,6,7,8,9], img:'trophy-lightning'},
    {id:'fisher', name:'Fisher Cup', tracks:[0,1,2,3,4,5,6,7,8,9], img:'trophy-fisher'}
  ];
  KC.ARENAS = [
    {id:'driveway', name:'Driveway Derby', sky:'day', ground:'grass', floor:'asphalt', fog:'#bfe6ff', shape:'rect', hx:46, hz:34, music:'battle', scen:'driveway'},
    {id:'field', name:'Stadium Field', sky:'day', ground:'grass', floor:'field', fog:'#cfe9ff', shape:'rect', hx:56, hz:32, music:'battle', scen:'field'},
    {id:'moon', name:'Moon Bounce', sky:'space', ground:'none', floor:'moon', fog:'#120a3a', shape:'round', r:44, music:'battle', scen:'moon', lowg:1, night:1}
  ];
  KC.BATTLES = [{id:'balloon', n:'Balloon Battle', d:'Three balloons each. Pop the others with items. Last one floating wins.'}, {id:'coins', n:'Coin Grab', d:'Grab the most coins before time runs out. Get hit and you drop some.'}, {id:'potato', n:'Hot Potato', d:'Bump someone to pass the potato. Do not be holding it when it pops!'}];
  // themes the track builder can use
  KC.THEMES = [
    {id:'backyard', n:'Backyard', sky:'day', ground:'grass', road:'asphalt', fog:'#bfe6ff', music:'race'},
    {id:'corn', n:'Farm', sky:'day', ground:'grass', road:'dirt', fog:'#cfe9ff', music:'race'},
    {id:'stadium', n:'Stadium', sky:'day', ground:'grass', road:'asphalt', fog:'#cfe9ff', music:'race'},
    {id:'town', n:'Town', sky:'day', ground:'grass', road:'brick', fog:'#cfe9ff', music:'race'},
    {id:'quarry', n:'Quarry', sky:'day', sky2:'sunset', ground:'rock', road:'dirt', fog:'#f2cdb4', music:'race'},
    {id:'snow', n:'Snow', sky:'snow', ground:'snow', road:'ice', fog:'#dfe8f2', music:'snow'},
    {id:'candy', n:'Candy', sky:'day', sky2:'sunset', ground:'candy', road:'asphalt', fog:'#ffd9ec', music:'race'},
    {id:'toy', n:'Toy Room', sky:'room', ground:'wood', road:'asphalt', fog:'#6fb0ee', music:'race'},
    {id:'barn', n:'Spooky', sky:'night', ground:'nightgrass', road:'dirt', fog:'#1a2350', music:'night', night:1},
    {id:'star', n:'Space', sky:'space', ground:'none', road:'star', fog:'#120a3a', music:'space', night:1, lowg:1}
  ];
})();

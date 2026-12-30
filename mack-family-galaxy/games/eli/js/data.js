// ELI: RUN FOR THE PLANET - the runners, races, power-ups, shop and story words.
'use strict';
(function(){
  // ---- runners. look: how the jointed 3D runner is built (see models.js).
  // f: speed compared with the race's pace. plan: 'front' starts fast and fades, 'kick' saves it for the end,
  // 'even' holds steady, 'wild' surges on and off. skill: how often they clear an obstacle.
  EL.CH = {
    eli:    {name:'Eli', face:'face-eli', pic:'eli-front', look:{h:1.72, skin:0xd9a06b, hair:0x5a3a22, style:'curly', top:0x1f4fd0, trim:0xffd21f, shorts:0x1b1b22, shoe:0xff7a1a, sock:0xffffff, band:0xffd21f, bolt:true}},
    rick:   {name:'Rick', face:'face-rick', pic:'fam-rick', look:{h:1.86, build:1.18, skin:0xd9a47a, hair:0x777b82, style:'short', beard:0x777b82, top:0x243a73, trim:0xf2c230, shorts:0x243a73, shoe:0x2f5fd0, sock:0xffffff}},
    laurel: {name:'Laurel', face:'face-laurel', pic:'fam-laurel', look:{h:1.68, build:0.92, skin:0xe6b58e, hair:0x6b4226, style:'long', top:0x8a1f33, trim:0xffffff, shorts:0x8a1f33, shoe:0xb0304a, sock:0xffffff}},
    karah:  {name:'Karah', face:'face-karah', pic:'fam-karah', look:{h:1.66, build:0.9, skin:0xe6b58e, hair:0x7a4c2a, style:'long', top:0x6a4aa8, trim:0xd9c8ff, shorts:0x55397f, shoe:0x7d5cc4, sock:0xffffff}},
    oliver: {name:'Oliver', face:'face-oliver', pic:'fam-oliver', look:{h:1.5, build:0.88, head:1.12, skin:0xe6b58e, hair:0x8a5a30, style:'shag', top:0x2f7a34, trim:0xf2c230, shorts:0x255c2a, shoe:0x3d9a3a, sock:0xffffff}},
    felix:  {name:'Felix', face:'face-felix', pic:'fam-felix', look:{h:1.28, build:0.86, head:1.22, skin:0xedc09a, hair:0xc79552, style:'bowl', top:0xb9d83a, trim:0xff8a1f, shorts:0x2f7a34, shoe:0xff8a1f, sock:0xffffff}},
    chase:  {name:'Chase', face:'face-chase', pic:'riv-chase', f:1.0, plan:'front', skill:0.86, look:{h:1.82, build:0.95, skin:0xd9a06b, hair:0x3a2416, style:'spiky', top:0xd42a2a, trim:0xffffff, shorts:0xb01f1f, shoe:0xd42a2a, sock:0xffffff}},
    dot:    {name:'Dot', face:'face-dot', pic:'riv-dot', f:0.985, plan:'wild', skill:0.9, look:{h:1.22, build:0.85, head:1.3, skin:0xe0aa7a, hair:0x1c1c22, style:'pigtails', tie:0x7ed321, top:0x3bb54a, trim:0xffffff, shorts:0x2c8f3a, shoe:0x3bb54a, sock:0xffffff}},
    mo:     {name:'Big Mo', face:'face-mo', pic:'riv-mo', f:0.965, plan:'even', skill:0.8, look:{h:1.9, build:1.55, skin:0x8a5a3c, hair:0x2a1a12, style:'curly', band:0x7b3fd0, top:0x7b3fd0, trim:0xffffff, shorts:0x6a32b8, shoe:0x7b3fd0, sock:0xffffff}},
    blur:   {name:'The Blur', face:'face-blur', pic:'riv-blur', f:1.02, plan:'kick', skill:0.93, look:{h:1.78, build:0.95, skin:0xe0aa7a, hair:0x22222a, style:'sweep', streak:0xe8e8f0, top:0xc9ced6, trim:0x5aa0ff, shorts:0xc9ced6, sleeves:0xc9ced6, legs:0xc9ced6, shoe:0xdfe4ea, glasses:0x3a8cff}},
    tess:   {name:'Tess', face:'face-tess', f:0.94, plan:'even', skill:0.8, look:{h:1.6, build:0.9, skin:0xe6b58e, hair:0xd9a03a, style:'long', top:0xff8a1f, trim:0xffffff, shorts:0x333a4a, shoe:0xffffff}},
    ravi:   {name:'Ravi', face:'face-ravi', f:0.95, plan:'front', skill:0.8, look:{h:1.7, skin:0xa9744c, hair:0x1c1c22, style:'short', top:0x18a6a0, trim:0xffffff, shorts:0x11605c, shoe:0xffd21f}},
    juno:   {name:'Juno', face:'face-juno', f:0.93, plan:'kick', skill:0.82, look:{h:1.55, build:0.9, skin:0x8a5a3c, hair:0x2a1a12, style:'pigtails', tie:0xff5fa2, top:0xff5fa2, trim:0xffffff, shorts:0x6a2a4a, shoe:0xff5fa2}},
    max:    {name:'Max', face:'face-max', f:0.92, plan:'wild', skill:0.76, look:{h:1.75, build:1.1, skin:0xedc09a, hair:0xc7552a, style:'spiky', top:0xf2c230, trim:0x1b1b22, shorts:0x1b1b22, shoe:0x3a8cff}},
    skitter:{name:'Skitter', face:'face-skitter', pic:'riv-skitter', f:1.02, plan:'wild', skill:0.95, kind:'skitter', alien:true},
    glacia: {name:'Glacia', face:'face-glacia', pic:'riv-glacia', f:1.02, plan:'even', skill:0.95, kind:'glacia', alien:true},
    vex:    {name:'Vex', face:'face-vex', pic:'riv-vex', f:1.02, plan:'kick', skill:0.97, kind:'vex', alien:true},
    thudd:  {name:'Thudd', face:'face-thudd', pic:'riv-thudd', f:1.0, plan:'even', skill:0.9, kind:'thudd', alien:true},
    zoom:   {name:'Emperor Zoomulon', short:'Zoomulon', face:'face-zoom', pic:'riv-zoom', f:1.045, plan:'kick', skill:0.97, kind:'zoom', alien:true},
    zigzag: {name:'Zigzag', face:'face-zigzag', pic:'riv-zigzag', f:1.01, plan:'wild', skill:0.9, kind:'zigzag', alien:true},
    crew:   {name:'Zoomari Crew', short:'Crew', face:'face-crew', pic:'riv-crew', f:0.95, plan:'even', skill:0.82, kind:'crew', alien:true}
  };
  EL.FAMILY = ['eli', 'felix', 'oliver', 'karah', 'laurel', 'rick'];
  // family runners unlock when this many story races are won (top 3)
  EL.UNLOCK = {eli:0, felix:5, oliver:10, karah:14, laurel:17, rick:20};
  EL.FAMSTAT = {eli:'The star. All of your training counts.', felix:'Small and quick: great jump, turns on a dime.', oliver:'Light on his feet: extra jump and stamina.',
    karah:'Smooth and steady: stamina for days.', laurel:'Marathon mom: best stamina, strong kick.', rick:'Big strides: top speed and a huge kick.'};
  // small boosts for family runners, on top of Eli's training: [speed, stamina, accel, jump, kick]
  EL.FAMBOOST = {eli:[0, 0, 0, 0, 0], felix:[-0.2, 0, 1, 1, 0], oliver:[-0.1, 1, 0, 1, 0], karah:[0, 2, 0, 0, 0], laurel:[0, 2, 0, 0, 1], rick:[0.25, 0, 0, 0, 2]};

  // ---- races. part 1 home, 2 big city, 3 Earth vs the Zoomari, 4 space.
  // pace: rival speed for the race (metres a second). rivals: who lines up. tip: Coach Courtnee before the race.
  var R = EL.RACES = [
    {id:'track', name:'School Track', part:1, pace:8.3, music:'home', rivals:['dot', 'tess', 'ravi', 'juno', 'max'], dist:'400 m',
      tip:'One clean lap. Steer onto the inside of the turns: it is shorter. Hold SPRINT down the last straight!'},
    {id:'xc', name:'Cross Country', part:1, pace:8.5, music:'home', rivals:['chase', 'dot', 'tess', 'ravi', 'max'], dist:'900 m',
      tip:'Mud slows you down, so run around it. Jump the logs, and take a big jump over the creek!'},
    {id:'hurdles', name:'Hurdles Final', part:1, pace:8.7, music:'home', rivals:['chase', 'dot', 'juno', 'ravi', 'tess'], dist:'300 m',
      tip:'It is all timing. Jump just before each hurdle. Clip one and you stumble, so find the beat!'},
    {id:'town', name:'Hometown 5K', part:1, pace:8.9, music:'home', rivals:['chase', 'dot', 'mo', 'tess', 'ravi', 'max'], dist:'1.1 km',
      tip:'A long one. Tuck in behind another runner to DRAFT: your stamina lasts longer. The family has water for you!'},
    {id:'state', name:'State Championship', part:1, pace:9.2, music:'home', rivals:['blur', 'chase', 'dot', 'mo', 'juno', 'max'], dist:'800 m',
      tip:'Two laps against the fastest kids in the state. The Blur always saves a big finish. Save one too!'},
    {id:'bridge', name:'Bridge Start', part:2, pace:9.3, music:'city', rivals:['blur', 'chase', 'mo', 'tess', 'ravi', 'juno'], dist:'1 km',
      tip:'Thousands of runners on one bridge! Weave through the gaps. Bumping a jogger slows you right down.'},
    {id:'downtown', name:'Downtown Dash', part:2, pace:9.5, music:'city', rivals:['blur', 'chase', 'dot', 'mo', 'max', 'ravi'], dist:'1.1 km',
      tip:'Watch the cross streets for taxis. Jump the open manholes and go around the hot dog carts!'},
    {id:'subway', name:'Subway Sprint', part:2, pace:9.6, music:'city', rivals:['blur', 'chase', 'dot', 'juno', 'tess'], dist:'1 km',
      tip:'Down the stairs, along the platform, then right through the train. Dodge the poles and mind the gap!'},
    {id:'roof', name:'Rooftop Run', part:2, pace:9.8, music:'city', rivals:['blur', 'chase', 'dot', 'mo', 'ravi'], dist:'1 km',
      tip:'Jump from roof to roof and SLIDE under the water tower pipes. If you miss a jump you lose time, so sprint at the gaps!'},
    {id:'capitol', name:'Race to the Capitol', part:2, pace:10.0, music:'city', rivals:['blur', 'chase', 'dot', 'mo', 'juno', 'max'], dist:'1.3 km',
      tip:'The last leg of the Big City Marathon ends on the capitol steps. Whatever happens out there... keep running!'},
    {id:'desert', name:'Desert Canyon', part:3, pace:10.1, music:'alien', rivals:['skitter', 'crew', 'crew', 'crew', 'chase', 'blur'], boss:'skitter', dist:'1.2 km',
      tip:'Skitter has six legs and loves the sand. Deep sand slows YOU down, so stay on the hard path and jump the tumbleweeds.'},
    {id:'ice', name:'Ice Sheet', part:3, pace:10.3, music:'alien', rivals:['glacia', 'crew', 'crew', 'crew', 'dot', 'blur'], boss:'glacia', dist:'1.2 km',
      tip:'It is slippery! Start your turns early. Glacia skates the corners, so beat her on the straights.'},
    {id:'jungle', name:'Jungle Temple', part:3, pace:10.4, music:'alien', rivals:['vex', 'crew', 'crew', 'crew', 'chase', 'mo'], boss:'vex', dist:'1.2 km',
      tip:'Boulders roll down the path: get out of their lane! Slide under the vines. Vex swings right over everything.'},
    {id:'stairs', name:'Mountain Stairway', part:3, pace:9.6, music:'alien', rivals:['thudd', 'crew', 'crew', 'crew', 'blur', 'dot'], boss:'thudd', dist:'1 km',
      tip:'Ten thousand steps. Climbing eats stamina, so rest on the flat landings. When Thudd stomps, JUMP the shockwave!'},
    {id:'moon', name:'Moon Dash', part:4, pace:10.6, music:'space', rivals:['zigzag', 'crew', 'crew', 'crew', 'skitter', 'crew'], boss:'zigzag', dist:'1.3 km',
      tip:'Low gravity! Your jumps float forever. Leap the craters and the big gaps, but do not jump too early.'},
    {id:'mars', name:'Red Planet Rally', part:4, pace:10.8, music:'space', rivals:['skitter', 'thudd', 'zigzag', 'crew', 'crew', 'crew'], boss:'skitter', dist:'1.4 km',
      tip:'Dust storms hide the track and the wind shoves you sideways. Lean into it and stay off the rocks.'},
    {id:'ring', name:'Ring Run', part:4, pace:11.0, music:'space', rivals:['glacia', 'zigzag', 'vex', 'crew', 'crew', 'crew'], boss:'glacia', dist:'2 laps',
      tip:'Two laps on a ring of ice. Hit the arrow pads for speed and jump the space rocks that roll across.'},
    {id:'comet', name:'Comet Chase', part:4, pace:11.2, music:'space', rivals:['vex', 'zigzag', 'skitter', 'crew', 'crew', 'crew'], boss:'vex', dist:'1.4 km',
      tip:'The track crumbles away behind you. Never stop! If the crack catches you, you lose time. Jump the missing pieces.'},
    {id:'ship', name:'The Mothership', part:4, pace:11.3, music:'space', rivals:['skitter', 'glacia', 'vex', 'thudd', 'zigzag', 'crew', 'crew'], boss:'thudd', dist:'1.4 km',
      tip:'Lasers! Jump the low ones, slide under the high ones, and step around the tall ones. Moving floors push you around.'},
    {id:'final', name:'The Galactic Final', part:4, pace:11.5, music:'final', rivals:['zoom', 'skitter', 'glacia', 'vex', 'thudd', 'zigzag'], boss:'zoom', dist:'3 laps',
      tip:'Three laps, and the track changes every lap. Zoomulon saves a monster kick for the end. This is it, Eli. Run for the planet!'}
  ];
  R.forEach(function(r, i){ r.pace = 9.5 + 1.45*i/19; r.n = i + 1; r.pic = 'race-' + (i < 9 ? '0' : '') + (i + 1); });
  EL.PARTS = ['', 'The Real Race', 'The Big City', 'Earth vs. the Zoomari', 'Race for the Planet'];
  // where the 20 stops are on map.webp (fractions of the picture)
  // 5 rows of 4 on a winding path: race 1 bottom left, race 20 top right (found by tools: the middle of each painted stop)
  (function(){ var M = [0.185,0.892, 0.395,0.893, 0.610,0.893, 0.818,0.892,  0.816,0.696, 0.610,0.694, 0.395,0.694, 0.186,0.694,
                        0.186,0.513, 0.395,0.513, 0.610,0.513, 0.816,0.514,  0.816,0.330, 0.610,0.328, 0.395,0.330, 0.186,0.328,
                        0.185,0.154, 0.395,0.154, 0.610,0.153, 0.816,0.154];
    R.forEach(function(r, i){ r.mx = M[i*2]; r.my = M[i*2 + 1]; }); })();

  // ---- power-ups (pictures pu-1 .. pu-12)
  EL.PU = [
    {id:'rocket', name:'Rocket Sneakers', tip:'A burst of speed'},
    {id:'juice', name:'Go Juice', tip:'Fills your stamina'},
    {id:'bubble', name:'Bubble Shield', tip:'Blocks one crash'},
    {id:'spring', name:'Spring Soles', tip:'Super jumps'},
    {id:'magnet', name:'Lace Magnet', tip:'Pulls in gold laces'},
    {id:'slip', name:'Slipstream', tip:'Free sprinting for a while'},
    {id:'whistle', name:'Freeze Whistle', tip:'Slows the runners ahead'},
    {id:'banana', name:'Banana Drop', tip:'Leaves a peel behind you'},
    {id:'jet', name:'Jetpack', tip:'Fly over everything'},
    {id:'giant', name:'Giant Stride', tip:'Grow huge and stomp through'},
    {id:'wind', name:'Second Wind', tip:'One free get-back-up'},
    {id:'slowmo', name:'Slow-Mo Focus', tip:'Everything slows but you'}
  ];
  EL.PU.forEach(function(p, i){ p.n = i; p.pic = 'pu-' + (i + 1); });

  // ---- training (bought with gold laces)
  EL.UPG = [
    {id:'speed', name:'Top Speed', tip:'Run faster all the time'},
    {id:'stamina', name:'Stamina', tip:'Sprint for longer'},
    {id:'accel', name:'Acceleration', tip:'Get up to speed and turn quicker'},
    {id:'jump', name:'Jump', tip:'Jump higher and farther'},
    {id:'kick', name:'Kick', tip:'A stronger final sprint'}
  ];
  EL.UPGCOST = [40, 90, 160, 260, 400];
  // ---- shoes (pictures shoe-1 .. shoe-12): cost in laces, or need:'gold' for all-gold
  EL.SHOES = [
    {name:'Orange Racers', perk:'Your trusty first pair.', color:0xff7a1a, cost:0},
    {name:'Lightning Shoes', perk:'Quicker off the line.', color:0x2a6ae0, cost:60, k:'accel'},
    {name:'Mud Trail Shoes', perk:'Mud and puddles barely slow you.', color:0x6a5a2a, cost:80, k:'mud'},
    {name:'Lucky Sneakers', perk:'Gold laces count for more.', color:0x8a94a0, cost:100, k:'lucky'},
    {name:'Glow Shoes', perk:'Laces drift toward you.', color:0x4ae04a, cost:120, k:'glow'},
    {name:'Chrome Shoes', perk:'A little more top speed.', color:0xd0d6e0, cost:160, k:'speed'},
    {name:'Flame Shoes', perk:'Speed bursts last longer.', color:0xe0401a, cost:160, k:'flame'},
    {name:'Cloud Shoes', perk:'Higher, floatier jumps.', color:0xe8f2ff, cost:180, k:'jump'},
    {name:'Cactus Shoes', perk:'Sand and dust do not slow you.', color:0x6aa03a, cost:200, k:'sand'},
    {name:'Ice Spikes', perk:'No slipping on ice.', color:0x8ad8ff, cost:220, k:'ice'},
    {name:'Moon Boots', perk:'Steer in the air. More stamina.', color:0xf0f0f0, cost:260, k:'moon'},
    {name:'Gold Wing Shoes', perk:'Secret! A bit of everything.', color:0xffc21f, cost:0, need:'gold', k:'gold'}
  ];
  EL.SHOES.forEach(function(s, i){ s.pic = 'shoe-' + (i + 1); });
  // ---- headgear (pictures gear-1 .. gear-7); gear-8 is the bib
  EL.GEAR = [
    {id:'band', name:'Yellow Headband', pic:'gear-1', cost:0}, {id:'none', name:'Nothing', pic:'', cost:0},
    {id:'cap', name:'Backwards Cap', pic:'gear-2', cost:50}, {id:'shades', name:'Sport Sunglasses', pic:'gear-3', cost:70},
    {id:'star', name:'Star Sweatband', pic:'gear-4', cost:70}, {id:'helmet', name:'Space Helmet', pic:'gear-5', cost:150},
    {id:'prop', name:'Propeller Beanie', pic:'gear-6', cost:120}, {id:'crown', name:'Gold Crown', pic:'gear-7', cost:300}
  ];
  EL.COLORS = [0x1f4fd0, 0xd42a2a, 0x2f9e3c, 0xff8a1f, 0x7b3fd0, 0xff5fa2, 0x18a6a0, 0xffd21f, 0x1b1b22, 0xffffff];
  EL.COLNAMES = ['Blue', 'Red', 'Green', 'Orange', 'Purple', 'Pink', 'Teal', 'Yellow', 'Black', 'White'];
  // ---- trails: need = medals needed
  EL.TRAILS = [
    {name:'None', need:0, c:null}, {name:'Blue Streak', need:0, c:[0x3fa8ff]}, {name:'Fire', need:6, c:[0xff7a1a, 0xffd21f]},
    {name:'Stars', need:12, c:[0xffffff, 0xffe680]}, {name:'Lightning', need:20, c:[0xffff66, 0x66ccff]},
    {name:'Rainbow', need:30, c:[0xff4040, 0xffb020, 0xffff40, 0x40e060, 0x40a0ff, 0xb060ff]}, {name:'Comet', need:45, c:[0xb98bff, 0x8af0ff]}
  ];

  // ---- Coach Courtnee on the sideline
  EL.SHOUTS = ['Nice form, Eli!', 'Breathe! In, out, in, out!', 'Save some for the kick!', 'Tuck in behind somebody!', 'Eyes up! Look ahead!',
    'That is my nephew!', 'Knees up! Knees up!', 'You are flying!', 'Inside lane on the turns!', 'Looking strong!'];
  // from the alien races on he turns up in costume (pictures cos-1 .. cos-12)
  EL.COSTUMES = [
    {n:'a space wizard', s:'Use the stamina, Eli. Trust your legs!'}, {n:'a space villain', s:'I find your lack of sprinting... disturbing.'},
    {n:'a big furry co-pilot', s:'RRRAAAWWWGGH! (That means go faster!)'}, {n:'a tiny wise green guy', s:'Run or run not. There is no jog.'},
    {n:'a space princess', s:'Help us, Eli. You are our only hope!'}, {n:'a space smuggler', s:'Never tell me the odds, kid!'},
    {n:'a bounty hunter', s:'This is the way... to the finish line!'}, {n:'a golden robot', s:'Oh my! The odds of winning are very good!'},
    {n:'a trash can robot', s:'Beep boop bweee! (He says nice shoes.)'}, {n:'a space trooper', s:'These ARE the legs we are looking for!'},
    {n:'a desert scavenger', s:'Found these cool goggles. Now RUN!'}, {n:'a star pilot', s:'Stay on target! Stay on target!'}
  ];

  // ---- story. Each page: pic (a story picture or race preview), who (face picture), name, text.
  var C = {who:'coach-talk', name:'Coach Courtnee'}, CC = {who:'coach-cheer', name:'Coach Courtnee'}, CS = {who:'coach-shock', name:'Coach Courtnee'}, CT = {who:'coach-thumb', name:'Coach Courtnee'},
      E = {who:'face-eli', name:'Eli'}, ES = {who:'face-eli-set', name:'Eli'}, EC = {who:'face-eli-cheer', name:'Eli'},
      P = {who:'face-pres', name:'President Hart'}, PS = {who:'face-pres-smile', name:'President Hart'}, N = {who:'face-reporter', name:'Nia Newsly, Channel 5'},
      Z = {who:'face-zoom', name:'Emperor Zoomulon'}, ZS = {who:'face-zoom-shock', name:'Emperor Zoomulon'}, B = {who:'face-blip', name:'Blip the Referee'};
  function pg(sp, text, pic){ return {who:sp.who, name:sp.name, text:text, pic:pic || null}; }
  EL.STORY = {
    // before race n (1-based), after the coach tip is shown separately
    pre:{
      1:[pg(C, 'Big day, Eli! The school track meet. Uncle Courtnee is your coach, and I brought my lucky whistle.', 'story-11'),
         pg(E, 'I am ready, Coach. Let us run!')],
      6:[pg(N, 'Good morning, Big City! Fifty thousand runners are on the bridge for the Big City Marathon!', 'story-13'),
         pg(C, 'It is one long race in five parts. Stay calm in the crowd and pick your way through.')],
      10:[pg(N, 'The leaders are heading for the capitol steps. And young Eli Mack is right up there with them!', 'story-14'),
          pg(C, 'Last part, Eli. Give it everything!')],
      11:[pg({who:'face-skitter', name:'Skitter'}, 'Tk-tk-tk! Six legs beat two legs. Skitter is never, ever late!', 'story-15'),
          pg(ES, 'Then I will just have to move my two legs three times as fast.')],
      12:[pg({who:'face-glacia', name:'Glacia'}, 'How sweet. You brought shoes to an ice race. I do not run, little Earthling. I glide.', 'story-16')],
      13:[pg({who:'face-vex', name:'Vex'}, 'Hee hee! Why run when you can swing? Catch me if you can, slowpoke!', 'story-17')],
      14:[pg({who:'face-thudd', name:'Thudd'}, 'THUDD. CLIMB. THUDD. STOMP. LITTLE RUNNER. FALL. DOWN.', 'story-18'),
          pg(C, 'He is not much of a talker. Jump when he stomps and you will be fine!')],
      15:[pg(B, 'Bleep! Welcome to the Moon round, Earth runner. Gravity is turned down. Jumps are turned UP!', 'story-19'),
          pg(E, 'Whoa. I can see my house from here.')],
      19:[pg(Z, 'So. The little Earth runner made it to MY ship. My halls are full of lasers. Do mind your toes.', 'story-22')],
      20:[pg(null || B, 'Runners of the galaxy! The Galactic Final! Earth against the Zoomari Empire! Winner keeps the planet!', 'story-23'),
          pg(Z, 'I have not lost a race in nine hundred years, small one. I have a very large trophy shelf.'),
          pg(ES, 'Then I hope you saved room for second place.'),
          pg(C, 'This is it, Eli. Three laps. The whole world is watching. Run for the planet!')]
    },
    // after winning race n
    post:{
      1:[pg(CC, 'YES! First place! Did everybody see that? That is MY nephew!', 'story-12'),
         pg(E, 'Thanks, Coach. That felt great. What is next?')],
      5:[pg(N, 'Eli Mack is the new state champion! And somebody important was watching...', 'story-01'),
         pg(E, 'A gold envelope? "You are invited to run in the Big City Marathon." No way!', 'story-02'),
         pg(CT, 'Pack your orange shoes, kid. We are going to the big city!')],
      10:[pg(N, 'Wait. Everyone has stopped running. Something very, very big is parking over the city!', 'story-03'),
          pg(Z, 'PEOPLE OF EARTH! I am Emperor Zoomulon of the Zoomari Empire. We settle everything by RACING.', 'story-05'),
          pg(Z, 'Beat my fastest runners and we will leave. Lose... and we keep your planet. It has lovely tracks.', 'story-08'),
          pg(P, 'Eli Mack. I am President Hart. I just watched you fly up my capitol steps.', 'story-04'),
          pg(PS, 'You are the fastest runner we have. Will you race for the planet?'),
          pg(ES, 'Yes, Madam President. I will run.'),
          pg(C, 'Then we train! Sunrise. Mountains. Me on a bike with a stopwatch. And maybe some costumes.', 'story-06')],
      14:[pg(ZS, 'WHAT? All four of my champions, beaten on their own favorite courses?', 'story-20'),
          pg(Z, 'Fine. No more Earth air. No more Earth gravity. We finish this in SPACE.'),
          pg(PS, 'We built you a rocket, Eli. And a running space suit. It has a lightning bolt on it.', 'story-07'),
          pg(EC, 'Best. Suit. Ever.')],
      18:[pg(C, 'One comet, slightly broken. Now there is only the mothership... and the Emperor.', 'story-21'),
          pg(E, 'Two more races, Coach. I can feel it.')],
      20:[pg(B, 'EARTH WINS! EARTH WINS! Bleep bloop, what a finish!', 'story-09'),
          pg(ZS, 'Beaten. By a boy. In ORANGE SHOES. ... That was the best race of my nine hundred years.'),
          pg(Z, 'A deal is a deal. Earth is yours. But, Eli Mack... same time next year?'),
          pg(EC, 'You are on. Bring your friends. We have lots of tracks.'),
          pg(CC, 'The whole town came out for the parade. The family, the neighbors, even a few aliens!', 'story-10'),
          pg(PS, 'Eli Mack, the planet thanks you. THE END... but every race now has a harder Victory Lap. Go get those gold medals!')]
    }
  };
})();

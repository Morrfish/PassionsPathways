// Toby Rules the House - the open world: the house, the yard and the street, joined side by side.
'use strict';
(function(){
  var g = T.g, V = T.V, I = T.I, S = T.S, F = 900/1774;
  var W = T.W = {};

  // ---------- Toby's poses: draw size and where his head is (for hats and collars) ----------
  // head: [x, y, radius] as fractions of the picture (x of its width, y and radius of its height), facing right
  var POSE = T.POSE = {
    walk:{h:84, head:[.78,.36,.19], body:1}, zoom:{h:64, head:[.78,.42,.17], body:1}, sit:{h:76, head:[.55,.25,.2]}, stand:{h:86, head:[.77,.36,.19], body:1},
    'nap-0':{h:80, head:[.74,.6,.2]}, 'nap-1':{w:92, head:[.72,.42,.26]}, 'nap-2':{w:92, head:[.72,.5,.24]}, 'nap-3':{w:92, head:[.72,.52,.23]},
    wiggle:{h:70, head:[.72,.62,.2]}, leap:{h:70, head:[.76,.33,.17]}, climb:{h:92, head:[.5,.2,.14]}, balance:{w:104, head:[.78,.36,.2], body:1}, land:{h:70, head:[.75,.5,.2]},
    push:{h:84, head:[.66,.3,.19], body:1}, bat:{h:84, head:[.55,.2,.19]}, carry:{h:84, head:[.66,.32,.19], body:1}, inbox:{h:80, head:[.55,.3,.2]},
    flop:{w:120, head:[.72,.6,.22]}, stretch:{h:80, head:[.62,.68,.18]}, front:{h:76, head:[.5,.22,.2]}, back:{h:76}
  };
  T.OUTFITS = [
    {id:'collar', slot:'neck', name:'Red collar', cost:0}, {id:'bandana', slot:'neck', name:'Blue bandana', cost:25}, {id:'bowtie', slot:'neck', name:'Plaid bow tie', cost:40},
    {id:'crown', slot:'head', name:'Tiny crown', cost:80}, {id:'partyhat', slot:'head', name:'Party hat', cost:30}, {id:'mane', slot:'head', name:'Lion mane', cost:60},
    {id:'jersey', slot:'body', name:'Game-day jersey', cost:50}, {id:'cape', slot:'body', name:'Wizard cape', cost:70}
  ];
  // draw Toby with whatever he is wearing. dir: 1 faces right, -1 left. k scales him. wear overrides the saved outfit.
  T.toby = function(name, x, y, dir, k, wear, alpha, sx, sy){
    var base = POSE[name] ? name : name.replace(/-\d$/, ''), p = POSE[base] || {h:80};
    var size = p.w ? {w:p.w*(k || 1)} : {h:p.h*(k || 1)}; if(sx) size.sx = sx; if(sy) size.sy = sy;
    var wr = wear || S.wear, hd = p.head, d = T.spr(name, x, y, size, dir < 0, alpha);
    if(!d || !hd) return d;
    var r = hd[2]*d.h, hx = x + dir*(hd[0] - 0.5)*d.w, hy = y - d.h + hd[1]*d.h, fl = dir < 0;
    if(wr.body && p.body){
      if(wr.body === 'jersey') T.spr('o-jersey', hx - dir*r*2.35, hy + r*2.6, {w:r*2.9}, fl, alpha);
      else T.spr('o-cape', hx - dir*r*2.5, hy + r*2.5, {w:r*3.2}, fl, alpha);
    }
    if(wr.neck === 'collar') T.spr('o-collar', hx - dir*r*0.35, hy + r*1.75, {w:r*1.5}, fl, alpha);
    else if(wr.neck === 'bandana') T.spr('o-bandana', hx - dir*r*0.3, hy + r*2.1, {w:r*1.5}, fl, alpha);
    else if(wr.neck === 'bowtie') T.spr('o-bowtie', hx - dir*r*0.1, hy + r*1.6, {w:r*1.5}, fl, alpha);
    if(wr.head === 'crown') T.spr('o-crown', hx - dir*r*0.1, hy - r*0.55, {w:r*1.5}, fl, alpha);
    else if(wr.head === 'partyhat') T.spr('o-partyhat', hx - dir*r*0.1, hy - r*0.45, {w:r*1.2}, fl, alpha);
    else if(wr.head === 'mane') T.spr('o-mane', hx - dir*r*0.15, hy + r*1.75, {w:r*3.3}, fl, alpha);
    return d;
  };

  // ---------- the rooms (numbers are pixels on the 1774 x 887 pictures) ----------
  var ky = function(y){ return (y - 137)*887/663; };   // the kids' room picture was cropped
  var ROOM = W.ROOM = {
    street:{name:'The Street', img:'bg-street', floor:735, out:1,
      plats:[[615,685,578],[1345,1410,578],[585,830,535],[160,560,612],[965,1300,612],[1335,1540,505],[130,560,140],[150,210,262],[1212,1272,280]],
      ramps:[[130,405,355,268],[355,268,605,405],[815,420,1135,322],[1135,322,1345,420],[1510,435,1715,288],[1715,288,1774,320]],
      climbs:[[20,125,140,735]]},
    yard:{name:'The Back Yard', img:'bg-yard', floor:775, out:1,
      plats:[[250,385,478],[330,460,378],[395,525,280],[440,762,185],[762,1000,128],[0,1580,362],[1395,1625,512],[1345,1470,570],[1565,1700,570],[1120,1282,565],[20,135,600]],
      climbs:[[280,500,185,775]]},
    stairs:{name:'The Front Hall', img:'bg-stairs', floor:810,
      plats:[[580,890,578],[1340,1755,540],[1450,1640,640],[500,945,125],[965,1035,345],[955,1050,752]],
      ramps:[[1000,700,1774,20]],
      climbs:[[440,555,125,810]]},
    living:{name:'The Living Room', img:'bg-living', floor:805,
      plats:[[0,315,548],[15,270,285],[0,270,215],[300,600,188],[525,1150,590],[445,525,520],[1150,1230,520],[525,1150,425],[588,1030,638],[1070,1295,188],
        [1295,1400,560],[1310,1515,462],[1355,1500,365],[1310,1450,265],[1415,1555,205],[1440,1700,645],[1395,1440,560],[1545,1760,440]],
      climbs:[[1305,1500,118,805],[580,710,188,590],[955,1090,188,590]],
      night:{img:'bg-night',
        plats:[[0,385,150],[250,500,590],[215,400,420],[445,575,485],[680,1280,530],[640,1300,385],[590,680,470],[1280,1350,470],[720,1200,585],[1440,1600,500],[1440,1605,370],[1570,1774,615],[1595,1774,275],[35,250,690]],
        climbs:[[1420,1580,245,805]]}},
    kitchen:{name:'The Kitchen', img:'bg-kitchen', floor:805,
      plats:[[20,350,180],[345,1774,432],[525,1180,630],[470,585,700],[650,790,705],[900,1040,705],[1125,1250,700],[420,500,560],[1210,1285,560],[690,1010,345]],
      climbs:[]},
    laundry:{name:'The Laundry Room', img:'bg-laundry', floor:805,
      plats:[[35,465,478],[20,195,640],[475,1120,440],[520,1185,285],[550,1185,160],[1100,1330,628],[1555,1755,610],[1365,1740,285],[1360,1740,160]],
      climbs:[[1260,1520,310,805]]},
    kids:{name:"The Kids' Room", img:'bg-kids', floor:816, conv:ky,
      plats:[[395,730,570],[395,730,300],[395,725,648],[780,1145,540],[855,985,602],[885,1045,402],[1135,1425,302],[1170,1415,400],[1170,1415,482],[1385,1745,545],[1435,1530,615],[1570,1665,620]],
      climbs:[[600,725,300,570]]},
    bedroom:{name:"Mom and Dad's Room", img:'bg-bedroom', floor:805,
      plats:[[68,265,535],[250,900,558],[300,820,388],[855,1055,535],[1120,1435,437],[420,715,345]],
      climbs:[[590,850,558,805]]}
  };
  var STRIP = W.STRIP = {down:['street','yard','stairs','living','kitchen','laundry'], up:['kids','bedroom']};
  var geo = {};      // strip -> {plats, climbs, w}
  function build(){
    for(var sn in STRIP){
      var G = geo[sn] = {plats:[], climbs:[], w:STRIP[sn].length*900};
      STRIP[sn].forEach(function(id, i){
        var r = ROOM[id], d = (W.night && r.night) ? r.night : r, cv = r.conv || function(y){ return y; }, ox = i*900;
        r.ox = ox; r.strip = sn; r.fl = r.floor*F;
        (d.plats || []).forEach(function(p){ G.plats.push({x1:ox + p[0]*F, x2:ox + p[1]*F, y1:cv(p[2])*F, y2:cv(p[2])*F, room:id}); });
        (d.ramps || []).forEach(function(p){ G.plats.push({x1:ox + p[0]*F, y1:cv(p[1])*F, x2:ox + p[2]*F, y2:cv(p[3])*F, room:id, ramp:1}); });
        (d.climbs || []).forEach(function(c){
          var z = {x1:ox + c[0]*F, x2:ox + c[1]*F, top:cv(c[2])*F, bot:cv(c[3])*F}; G.climbs.push(z);
          G.plats.push({x1:z.x1, x2:z.x2, y1:z.top, y2:z.top, room:id});
        });
      });
    }
  }
  function yAt(p, x){ if(p.y1 === p.y2) return p.y1; var t = T.clamp((x - p.x1)/(p.x2 - p.x1), 0, 1); return p.y1 + (p.y2 - p.y1)*t; }
  W.roomAt = function(strip, x){ var a = STRIP[strip]; return ROOM[a[T.clamp(Math.floor(x/900), 0, a.length - 1)]]; };
  W.rx = function(room, px){ return ROOM[room].ox + px*F; };
  W.ry = function(room, py){ var r = ROOM[room]; return (r.conv ? r.conv(py) : py)*F; };
  W.rf = function(room){ return ROOM[room].floor*F; };
  W.geo = function(){ return geo; };

  // ---------- things in the world ----------
  var t = W.t = {strip:'down', x:0, y:0, vx:0, vy:0, dir:1, on:null, state:'idle', st:0, walkT:0, zoomT:0, nap:60, ignore:null, ignT:0, carry:null, batT:0, landT:0, idleT:0, napAt:null};
  var treats = [], toys = [], naps = [], people = [], marks = [], knocks = [], gifts = [], fx = [], critters = [];
  W.people = people; W.fx = fx; W.toys = toys; W.naps = naps; W.marks = marks; W.treats = treats; W.gifts = gifts; W.knocks = knocks;
  var toast = {s:'', t:0}, roomNote = {s:'', t:0}, lastRoom = null, fade = 0, says = [];
  W.toast = function(s, secs){ toast.s = s; toast.t = secs || 3; };
  W.say = function(x, y, s, secs, strip){ says = says.filter(function(q){ return Math.abs(q.x - x) > 40; }); says.push({x:x, y:y, s:s, t:secs || 3, strip:strip || t.strip}); };

  var PEOPLE = [
    {id:'gideon', name:'Gideon', room:'living', x:560, h:190, lh:150, lines:["Who's the best old man? You are.", "Toby! Game's on. Sit with me.", "Okay. ONE piece of popcorn."]},
    {id:'erica', name:'Erica', room:'laundry', x:600, h:178, lh:146, lines:["Hi, handsome. Staying out of trouble?", "The towels are warm. I know you know.", "Good morning, your majesty."]},
    {id:'claire', name:'Claire', room:'kids', x:1330, h:172, lh:146, lines:["Hold still, I'm painting you!", "You're my favorite model, Toby.", "Softest kitty in Ohio."]},
    {id:'caleb', name:'Caleb', room:'kids', x:1010, h:158, lh:136, lines:["Toby! Watch me beat this boss.", "Don't step on the controller. Please.", "You get a power-up: chin scratches."]},
    {id:'corbin', name:'Corbin', room:'kitchen', x:1330, h:138, lh:128, lines:["TOBY! Kitty kitty kitty!", "I love you, Toby.", "Wanna see my cat slippers?"]}
  ];
  var NAPS = [
    ['sunbeam','living',410,805,'The Sunbeam',1], ['couch','living',830,590,'The Big Red Couch',.8], ['tree','living',1400,118,'Cat Tree Penthouse',.9], ['armchair','living',1570,645,'The Game-Day Armchair',.7],
    ['bed','stairs',1235,810,"Toby's Own Bed",.8,'n-bed',74], ['basket','laundry',905,805,'Warm Towel Basket',1,'n-basket',78], ['clothes','laundry',800,440,'Clean Folded Clothes',.9,'n-clothes',58],
    ['summit','laundry',1390,310,'Laundry Mountain Summit',1], ['box','kitchen',1590,805,'A Box. A BOX!',.9,'n-box',80], ['laptop','kitchen',720,630,"Somebody's Laptop",.7,'n-laptop',62],
    ['window','kitchen',850,432,'The Kitchen Window',.7], ['bigbed','bedroom',560,558,"Mom and Dad's Bed",.9], ['bunk','kids',520,300,'The Top Bunk',.8],
    ['treehouse','yard',645,185,'The Tree House',.8], ['swing','street',1090,612,'The Porch Swing',.8]
  ];
  var MARKS = [
    [1,'bedroom',300],[2,'living',215],[3,'stairs',1010],[4,'kitchen',250],[5,'kitchen',1050],[6,'stairs',700],[7,'kids',880],[8,'living',1250],
    [9,'laundry',1180],[10,'kids',1180],[11,'living',880],[12,'yard',1130],[13,'street',900],[14,'bedroom',1560],[15,'living',700]
  ];
  var KNOCKS = [['living','k-remote',150,548],['living','k-cup',985,638],['kitchen','k-mail',1090,630],['kitchen','k-salt',1300,432],['bedroom','k-balm',900,535],['bedroom','k-frame',1250,437],['kids','k-pen',1100,540],['stairs','k-plant',1420,540]];
  var GIFTS = [
    {id:'sock1', spr:'t-sock', room:'laundry', x:1010, to:'gideon', what:'a sock', line:'A sock. MY sock! ...Thanks, buddy.'},
    {id:'sock2', spr:'t-sock', room:'bedroom', x:1100, to:'caleb', what:'a sock', line:'Whoa, the missing sock! Toby, you legend.'},
    {id:'leaf', spr:'leaf', room:'yard', x:905, to:'claire', what:'a leaf', line:"A leaf! I'm going to paint this."},
    {id:'mouse', spr:'t-mouse', room:'living', x:1345, to:'erica', what:'one sad toy mouse', line:'Oh. A toy mouse. In my hand. ...Thank you, Toby.'},
    {id:'wand', spr:'t-wand', room:'stairs', x:930, to:'corbin', what:'a feather wand', line:'My feather wand! Wanna play, Toby?'},
    {id:'jingle', spr:'t-jingle', room:'kitchen', x:420, to:'courtnee', bonus:1, what:'a jingle ball', line:'A jingle ball? For ME? Best cat ever, Toby.'}
  ];
  T.GIFTS = GIFTS; T.NAPS = NAPS; T.PEOPLE = PEOPLE;
  var TOYSPR = ['t-mouse', 't-yarn', 't-jingle', 't-catnip', 't-wand'];
  var TOYN = {street:7, yard:8, stairs:7, living:8, kitchen:8, laundry:7, kids:8, bedroom:7};

  // ---------- Uncle Courtnee, the visitor: he drops in now and then and Toby gets to boss him around ----------
  // He walks the front hall, the living room and the kitchen, and sits at the end of the big red couch.
  var UCH = 188, UCSIT = 361, UCLAP = 306;          // standing height (Gideon is 190); where his feet are when he sits on the couch; where Toby naps
  var UC = W.uc = {id:'courtnee', name:'Uncle Courtnee', strip:'down', x:0, y:0, dir:1, h:UCH, lh:185, here:false, st:'away', tt:25, stay:0, tx:0, goal:'', lap:false, lapT:0, li:0, wt:0, cool:0, back:'',
    lines:["There's the boss of the house!", "Hey, Toby. I made you a whole game, you know.", "Who's a handsome old man? You are.", "Chin scratches, coming right up."]};
  function ucDoor(){ return ROOM.stairs.ox + 217*F; }
  function ucCouch(){ return ROOM.living.ox + 1056*F; }   // the right-hand seat of the big red couch: his hand lands on the couch arm
  function ucOn(){ return UC.here && (W.party ? UC.st === 'party' : (!W.quest && !W.night)); }   // is he in the house right now?
  function ucFloor(){ UC.y = W.roomAt('down', UC.x).fl; }
  function ucWants(){ return (t.carry && t.carry.d.to === 'courtnee') || (S.wish && S.wish.items || []).some(function(w){ return !w.done && (w.k === 'uclap' || w.k === 'ucwow'); }); }
  function ucGo(x, goal, fast){ UC.st = 'walk'; UC.tx = x; UC.goal = goal || ''; UC.fast = !!fast; UC.lap = false; ucFloor(); }
  function ucSay(s, secs){ W.say(UC.x, UC.y - (UC.lap ? UC.lh : UC.h) - 6, s, secs || 3, 'down'); }
  function ucSit(){ UC.st = 'sit'; UC.lap = true; UC.lapT = 45; UC.x = ucCouch(); UC.y = UCSIT; UC.dir = 1; }
  function ucStartle(){
    if(!ucOn() || UC.st === 'wow' || UC.st === 'party' || UC.cool > 0 || (t.state === 'nap' && t.napAt && t.napAt.lap === UC)) return;
    UC.back = UC.st === 'sit' ? 'sit' : 'stand'; UC.st = 'wow'; ucFloor(); UC.tt = 1.6; UC.cool = 5; UC.lap = false; UC.dir = t.x < UC.x ? -1 : 1;
    ucSay(['WHOA! Toby!!', 'Gah! You got me, cat.', 'Yikes! ...Good one, Toby.'][Math.floor(Math.random()*3)], 2.2); T.sfx('pop'); T.sfx('mew'); pop(UC.x, UC.y - UC.h - 30, 'Startled!'); T.wish('ucwow', 1);
  }
  W.ucStartle = ucStartle;
  W.ucParty = function(on, x){ if(on){ UC.here = true; UC.st = 'party'; UC.lap = false; UC.x = x; UC.dir = -1; ucFloor(); } else { UC.here = false; UC.st = 'away'; UC.tt = 30; UC.lap = false; } };
  W.ucVisit = function(){ UC.tt = 0; UC.here = false; UC.st = 'away'; };      // (debug and tests) knock on the door right now
  function ucUpdate(dt){
    if(W.party || W.quest || W.night) return;                // the visit waits while a big job is going on
    UC.cool = Math.max(0, UC.cool - dt);
    if(!UC.here){
      UC.tt -= dt*(ucWants() ? 4 : 1);
      if(UC.tt <= 0){ UC.here = true; UC.x = ucDoor(); UC.dir = 1; UC.stay = T.rnd(150, 210); UC.li = 0; ucGo(ROOM.living.ox + T.rnd(250, 520)*F, '');
        W.toast('Knock knock! Uncle Courtnee is visiting.', 3.5); T.sfx('door'); if(t.strip === 'down' && Math.abs(t.x - UC.x) < 500) ucSay('Hello, hello! Where is that cat?', 3); }
      return;
    }
    var onLap = t.state === 'nap' && t.napAt && t.napAt.lap === UC;
    if(!onLap && !ucWants()) UC.stay -= dt;
    if(UC.st === 'walk'){
      var sp = UC.fast ? 125 : 62, d = UC.tx - UC.x; UC.dir = d > 0 ? 1 : -1; UC.wt += dt*(UC.fast ? 1.7 : 1);
      if(Math.abs(d) <= sp*dt){ UC.x = UC.tx;
        if(UC.goal === 'sit'){ ucSit(); if(t.strip === 'down' && Math.abs(t.x - UC.x) < 420) ucSay("Ahh. Lap's open, Toby.", 3); }
        else if(UC.goal === 'leave'){ UC.here = false; UC.st = 'away'; UC.tt = T.rnd(70, 120); T.sfx('door'); if(t.strip === 'down' && Math.abs(t.x - UC.x) < 500) W.toast('Uncle Courtnee headed home. He will be back.', 3); }
        else { UC.st = 'stand'; UC.tt = T.rnd(3, 7); }
      } else UC.x += UC.dir*sp*dt;
      if(UC.st === 'walk' || UC.st === 'stand') ucFloor();
      // Toby zooming right past his ankles
      if(UC.st === 'walk' && t.zoomT > 0 && t.strip === 'down' && Math.abs(t.vx) > 200 && Math.abs(t.x - UC.x) < 36 && Math.abs(t.y - UC.y) < 70) ucStartle();
    } else if(UC.st === 'stand'){
      UC.tt -= dt;
      if(t.zoomT > 0 && t.strip === 'down' && Math.abs(t.vx) > 200 && Math.abs(t.x - UC.x) < 36 && Math.abs(t.y - UC.y) < 70) ucStartle();
      else if(UC.tt <= 0){
        if(UC.stay <= 0){ ucGo(ucDoor(), 'leave'); if(t.strip === 'down' && Math.abs(t.x - UC.x) < 420) ucSay('Gotta run. Be good, Toby!', 3); }
        else if(Math.random() < 0.45) ucGo(ucCouch(), 'sit');
        else { var kit = Math.random() < 0.4; ucGo(kit ? ROOM.kitchen.ox + T.rnd(260, 1500)*F : ROOM.living.ox + T.rnd(200, 1650)*F, ''); }
      }
    } else if(UC.st === 'sit'){
      if(!onLap){ UC.lapT -= dt; if(UC.lapT <= 0){ UC.lap = false; UC.st = 'stand'; UC.tt = 1.5; ucFloor(); } }
      if(t.zoomT > 0 && t.strip === 'down' && Math.abs(t.vx) > 200 && Math.abs(t.x - UC.x) < 36 && Math.abs(t.y - UC.y) < 70) ucStartle();
    } else if(UC.st === 'wow'){
      UC.tt -= dt; if(UC.tt <= 0){ if(UC.back === 'sit') { ucSit(); UC.lapT = 30; } else { UC.st = 'stand'; UC.tt = 2; ucFloor(); } }
    } else if(UC.st === 'treat'){
      UC.tt -= dt; if(UC.tt <= 0){ ucGo(ucCouch(), 'sit', true); ucSay("Alright, alright. I'll go sit down.", 2.5); }
    }
  }
  function ucStare(){
    if(UC.st === 'sit'){ UC.lapT = 45; ucSay('You drive a hard bargain, Toby. Here.', 3); for(var i = 0; i < 2; i++) treats.push({strip:'down', x:UC.x + (t.x < UC.x ? -1 : 1)*(100 + i*22), y:ROOM.living.fl - 16, fresh:1}); T.sfx('coin'); return; }
    UC.st = 'treat'; UC.tt = 2.6; UC.lap = false; UC.dir = t.x < UC.x ? -1 : 1; ucFloor();
    ucSay('Okay, okay! A treat for the boss.', 2.6); T.sfx('coin'); puff(UC.x, UC.y - 30, 5);
    for(var k = 0; k < 3; k++) treats.push({strip:'down', x:UC.x + UC.dir*(62 + k*20), y:UC.y - 16, fresh:1});
  }
  function ucDraw(time){
    var n = 'uc-stand', k = 1, fl = UC.dir < 0, y = UC.y + 6, x = UC.x;
    var size = {}, rot = 0;
    if(UC.st === 'walk'){
      // two drawn poses (stride, feet together); the in-between is faked: he rises as the feet pass, dips as a foot lands,
      // leans into the walk, and the stride pose opens and closes a little
      var u = (UC.wt/0.26) % 1, f = Math.floor(UC.wt/0.26) % 2, s2 = Math.sin(u*Math.PI);
      n = f ? 'uc-walk' : 'uc-stand';
      if(!T.reduced){ y -= f ? 0.6*s2 : 1 + 2.2*s2; rot = UC.dir*(0.022 + (f ? 0.014*s2 : 0)); if(f) size.sx = 0.93 + 0.07*s2; size.sy = 1 - (f ? 0.012*(1 - s2) : 0); x += f ? UC.dir*(u - 0.5)*3 : 0; }
      else y -= f ? 0 : 2;
    }
    else if(UC.st === 'sit'){ var pet = t.state === 'nap' && t.napAt && t.napAt.lap === UC; n = pet ? 'uc-pet' : 'uc-sit'; fl = false; y = UC.y; x += pet ? 16 : 13; }   // the cut-outs are not centred on his body
    else if(UC.st === 'wow'){ n = 'uc-wow'; y -= Math.max(0, UC.tt - 1.3)*30; }
    else if(UC.st === 'treat'){ n = 'uc-treat'; k = 0.8; }
    else if(UC.st === 'party'){ y += Math.sin(time*1.5)*1.5; }
    if(!T.ok(n) || !T.ok('uc-stand')) return;
    if(UC.st !== 'sit'){ g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(UC.x, UC.y + 2, 26, 5, 0, 0, 7); g.fill(); }
    size.h = T.IMG[n].naturalHeight*UCH/T.IMG['uc-stand'].naturalHeight*k;
    T.spr(n, x, y, size, fl, null, rot);
  }

  W.init = function(){
    build(); treats.length = toys.length = naps.length = people.length = marks.length = knocks.length = gifts.length = critters.length = 0;
    for(var sn in STRIP) STRIP[sn].forEach(function(id){
      var r = ROOM[id], ps = geo[sn].plats.filter(function(p){ return p.room === id && !p.ramp; });
      // treats: a few along every platform and in little rows on the floor
      ps.forEach(function(p, i){ var n = Math.min(4, Math.floor((p.x2 - p.x1)/55)); for(var k = 0; k < n; k++) if(T.hash(id + 'tr' + i + k) < 0.6) treats.push({strip:sn, x:p.x1 + (k + 0.5)*(p.x2 - p.x1)/n, y:p.y1 - 16}); });
      for(var k = 0; k < 10; k++) if(T.hash(id + 'fl' + k) < 0.55) treats.push({strip:sn, x:r.ox + 60 + k*82, y:r.fl - 16});
      // hidden toys: the highest and hardest spots first, then two tucked on the floor
      var hi = ps.slice().sort(function(a, b){ return a.y1 - b.y1; }), n = TOYN[id], c = 0;
      hi.forEach(function(p, i){ if(c >= n - 2) return; if(p.x2 - p.x1 < 28) return;
        toys.push({id:id + c, strip:sn, x:p.x1 + (0.25 + 0.5*T.hash(id + 'ty' + i))*(p.x2 - p.x1), y:p.y1, spr:TOYSPR[(c + id.length) % 5]}); c++; });
      var q = 0; while(c < n){ toys.push({id:id + c, strip:sn, x:r.ox + 40 + T.hash(id + 'tf' + c)*820, y:r.fl, spr:TOYSPR[(c + q) % 5]}); c++; q++; }
    });
    NAPS.forEach(function(n){ var r = ROOM[n[1]]; naps.push({id:n[0], strip:r.strip, x:r.ox + n[2]*F, y:W.ry(n[1], n[3]), name:n[4], q:n[5], prop:n[6], pw:n[7]}); });
    PEOPLE.forEach(function(p){ var r = ROOM[p.room]; var o = {id:p.id, name:p.name, strip:r.strip, x:r.ox + p.x*F, y:r.fl, h:p.h, lh:p.lh, lines:p.lines, lap:false, lapT:0, li:0, home:r.ox + p.x*F, homeStrip:r.strip, room:p.room};
      people.push(o); naps.push({id:'lap-' + p.id, strip:o.strip, x:o.x, y:o.y - 50, name:p.name + "'s Lap", q:1, lap:o}); });
    naps.push({id:'lap-courtnee', strip:'down', x:ucCouch() + 4, y:UCLAP, name:"Uncle Courtnee's Lap", q:1, lap:UC, bonus:1});
    UC.here = false; UC.st = 'away'; UC.tt = 25; UC.lap = false;
    MARKS.forEach(function(m){ var r = ROOM[m[1]]; marks.push({n:m[0], strip:r.strip, x:r.ox + m[2]*F, y:r.fl, room:m[1]}); });
    KNOCKS.forEach(function(k){ var r = ROOM[k[0]]; knocks.push({spr:k[1], strip:r.strip, hx:r.ox + k[2]*F, hy:W.ry(k[0], k[3]), x:0, y:0, vx:0, vy:0, rot:0, st:0, tt:0, fl:r.fl}); });
    knocks.forEach(function(k){ k.x = k.hx; k.y = k.hy; });
    GIFTS.forEach(function(gf){ var r = ROOM[gf.room]; gifts.push({d:gf, strip:r.strip, x:r.ox + gf.x*F, y:r.fl}); });
    var yd = ROOM.yard, st = ROOM.street;
    critters.push({spr:'c-cardinal', strip:'down', x:yd.ox + 1100*F, y:362*F, h:34, bob:0}, {spr:'c-bluejay', strip:'down', x:yd.ox + 985*F, y:300*F, h:34, bob:1},
      {spr:'c-squirrel', strip:'down', x:yd.ox + 1500*F, y:362*F, h:46, bob:2}, {spr:'c-dog', strip:'down', x:st.ox + 1438*F, y:st.fl + 4, h:104, dog:1, bob:3},
      {spr:'c-butterfly', strip:'down', x:yd.ox + 800*F, y:560*F, h:24, fly:1, bob:4});
  };
  W.rebuild = function(){ build(); };

  W.place = function(room, px, onFloor){
    var r = ROOM[room]; t.strip = r.strip; t.x = r.ox + px*F; t.y = r.fl; t.vx = t.vy = 0; t.on = 'floor'; t.state = 'idle'; t.carry = t.carry; lastRoom = null;
    T.camX = T.clamp(t.x - V.VW/2, 0, Math.max(0, geo[t.strip].w - V.VW));
  };
  W.room = function(){ return W.roomAt(t.strip, t.x); };
  function unlocked(n){ return T.debug || n <= T.count(S.done) + 2 && (n < 15 || T.count(S.done) >= 14) || S.done[n]; }
  T.unlocked = unlocked;

  function puff(x, y, n, col){ for(var i = 0; i < (n || 5); i++) fx.push({x:x, y:y, vx:T.rnd(-40, 40), vy:T.rnd(-50, -5), t:0.5, k:'puff', col:col || '#fff7e0'}); }
  function hearts(x, y, n){ for(var i = 0; i < (n || 4); i++) fx.push({x:x + T.rnd(-18, 18), y:y, vx:T.rnd(-10, 10), vy:T.rnd(-50, -25), t:1.1, k:'heart'}); }
  function pop(x, y, s, col){ fx.push({x:x, y:y, vx:0, vy:-28, t:1.2, k:'text', s:s, col:col || '#ffe27a'}); }
  W.puff = puff; W.hearts = hearts; W.pop = pop;

  // what the PAW button would do right now
  function context(){
    var best = null, bd = 1e9, c;
    function near(o, r, dy){ return o.strip === t.strip && Math.abs(o.x - t.x) < r && Math.abs(o.y - t.y) < (dy || 60); }
    if(!W.quest || W.quest.free){
      marks.forEach(function(m){ if(near(m, 34, 50) && !(m.n === 15 && !unlocked(15))){ c = {k:'mark', o:m, label:unlocked(m.n) ? 'PLAY' : 'LOCKED'}; } });
      if(c) return c;
    }
    var folks = ucOn() ? people.concat([UC]) : people;
    if(t.carry){ var p = folks.filter(function(p){ return near(p, 60, 200); })[0]; if(p) return {k:'give', o:p, label:'GIVE'}; }
    for(var i = 0; i < gifts.length; i++){ var gf = gifts[i]; if(!S.gifts[gf.d.id] && !t.carry && near(gf, 30, 40)) return {k:'gift', o:gf, label:'TAKE'}; }
    naps.forEach(function(n){ if(n.lap && !n.lap.lap) return; if(n.bonus && !ucOn()) return; var d = Math.abs(n.x - t.x); if(n.strip === t.strip && d < (n.bonus ? 40 : n.lap ? 55 : 44) && Math.abs(n.y - t.y) < (n.bonus ? 125 : n.lap ? 80 : 30) && d < bd){ bd = d; best = n; } });
    if(best && !W.noNap) return {k:'nap', o:best, label:'NAP'};
    for(i = 0; i < knocks.length; i++){ var kn = knocks[i]; if(kn.st === 0 && near(kn, 42, 30)) return {k:'knock', o:kn, label:'KNOCK'}; }
    var pp = folks.filter(function(p){ return near(p, 55, 200); })[0]; if(pp) return {k:'pet', o:pp, label:'PETS'};
    return {k:'bat', label:'PAW'};
  }
  W.ctx = null;

  function startNap(n){
    t.state = 'nap'; t.st = 0; t.vx = t.vy = 0; t.napAt = n; t.x = n.x; t.y = n.y; t.on = 'nap';
    if(n.bonus){ if(!S.naps[n.id]){ S.naps[n.id] = 1; S.treats += 10; T.save(); W.toast("Bonus nap spot: Uncle Courtnee's Lap!  +10 treats", 3.5); T.sfx('toy'); } else W.toast(n.name, 1.8); hearts(n.x, n.y - 40, 4); T.wish('uclap', 1); }
    else if(!S.naps[n.id]){ S.naps[n.id] = 1; T.save(); var c = T.napCount(); W.toast('New nap spot: ' + n.name + '!  ' + c + ' of 20', 3.5); T.sfx('toy'); T.wish('napnew', 1);
      if(c === 20) setTimeout(function(){ W.toast('All 20 nap spots found. Toby is a nap master.', 4); S.treats += 50; }, 3600); }
    else W.toast(n.name, 1.8);
    T.wish('nap', 1); T.sfx('purr');
  }
  function doPaw(c){
    if(c.k === 'mark'){ if(unlocked(c.o.n)) T.offer(c.o.n); else { W.toast(c.o.n === 15 ? 'Finish all the other jobs first.' : 'Finish another job first to open this one.', 2.5); T.sfx('no'); } return; }
    if(c.k === 'nap'){ startNap(c.o); return; }
    if(c.k === 'gift'){ t.carry = c.o; T.sfx('pop'); var who = people.concat([UC]).filter(function(p){ return p.id === c.o.d.to; })[0]; W.toast('Toby found ' + c.o.d.what + '. A gift for ' + who.name + '!' + (who === UC && !ucOn() ? ' He will knock on the front door soon.' : ''), 4); return; }
    if(c.k === 'give'){
      var gf = t.carry; t.carry = null; t.batT = 0.3;
      if(gf.d.to === c.o.id){ S.gifts[gf.d.id] = 1; S.treats += 5; T.save(); W.say(c.o.x, c.o.y - (c.o.lap ? c.o.lh : c.o.h) - 6, gf.d.line, 4); hearts(c.o.x, c.o.y - 120, 6); T.sfx('yay'); pop(t.x, t.y - 80, '+5 treats'); T.wish('gift', 1);
        if(!gf.d.bonus && T.giftCount() === 5) setTimeout(function(){ W.toast('Every gift delivered. What a generous cat.', 4); }, 3000); }
      else { W.say(c.o.x, c.o.y - (c.o.lap ? c.o.lh : c.o.h) - 6, "For me? I think that's for someone else, Toby.", 3); gf.x = t.x + t.dir*24; gf.strip = t.strip; gf.y = W.room().fl; }
      return;
    }
    if(c.k === 'knock'){ var k = c.o; k.st = 1; k.vx = t.dir*T.rnd(70, 130); k.vy = -150; t.batT = 0.35; t.pushing = true; T.sfx('knock'); S.knocked++; T.wish('knock', 1); return; }
    if(c.k === 'pet'){ var p = c.o; t.batT = 0.2; hearts(t.x, t.y - 70, 4); T.sfx('purr'); t.nap = Math.min(100, t.nap + 4);
      W.say(p.x, p.y - (p.lap ? p.lh : p.h) - 6, p.lines[p.li++ % p.lines.length], 3); T.wish('pet', 1, p.id);
      if(Math.random() < 0.35){ S.treats += 2; pop(t.x, t.y - 90, '+2 treats'); T.sfx('coin'); } return; }
    t.batT = 0.3; t.pushing = false; T.sfx('mew');
    if(W.quest && W.quest.onBat) W.quest.onBat();
  }

  // ---------- Toby moves ----------
  function land(p){ t.on = p; t.vy = 0; if(t.state === 'air'){ t.state = 'idle'; t.landT = 0.12; } }
  W.update = function(dt){
    var G = geo[t.strip], zoom = t.zoomT > 0, i, p;
    W.time = (W.time || 0) + dt;
    if(fade > 0) fade = Math.max(0, fade - dt*2.2);
    // naps
    if(t.state === 'nap'){
      t.st += dt; var n = t.napAt; t.nap = Math.min(100, t.nap + (7 + 11*n.q)*dt);
      if(Math.floor(t.st*0.7) !== Math.floor((t.st - dt)*0.7) && t.st > 1) fx.push({x:t.x + 22, y:t.y - 50, vx:8, vy:-22, t:1.6, k:'text', s:'z', col:'#fff'});
      if(t.st > 0.8 && (I.pJump || I.pPaw || I.pL || I.pR || I.pUp || (t.st > 5 && t.nap >= 100))){ t.state = 'idle'; t.on = null; t.st = 0; t.stretchT = 0.5; if(n.bonus) t.y = 296; if(n.lap) n.lap.lapT = Math.min(n.lap.lapT, 6); T.flush(); }
      upd(dt); return;
    }
    if(t.state === 'flop'){ t.st += dt; if(t.st > 1.1){ t.state = 'idle'; } upd(dt); return; }
    if(t.stretchT > 0) t.stretchT -= dt;
    // stare
    if(I.stare && t.on && t.state !== 'climb' && !zoom){
      if(t.state !== 'stare'){ t.state = 'stare'; t.st = 0; t.stareDone = false; }
      t.st += dt; t.vx = 0;
      if(t.st > 1.1 && !t.stareDone){ t.stareDone = true; stareHit(); }
    } else if(t.state === 'stare') t.state = 'idle';
    if(t.state !== 'stare'){
      // zoomies
      if(I.pZoom && t.nap >= 100 && !zoom && !W.noZoom){ t.zoomT = 8; t.nap = 30; zoom = true; T.sfx('zoom'); S.zooms++; T.wish('zoom', 1); W.toast('THE ZOOMIES!', 1.5); }
      var tired = t.nap < 12 && !zoom && !W.forever, sp = zoom || W.forever ? 290 : tired ? 70 : 118, ax = I.ax;
      if(Math.abs(ax) < 0.3) ax = 0;
      if(t.state === 'climb'){
        var z = t.zone; t.vx = ax*50; t.vy = I.u ? -120 : I.d ? 120 : 0; t.x = T.clamp(t.x + t.vx*dt, z.x1 + 8, z.x2 - 8); t.y += t.vy*dt;
        if(ax) t.dir = ax > 0 ? 1 : -1; t.walkT += (Math.abs(t.vy) + Math.abs(t.vx))*dt;
        if(t.y <= z.top){ t.y = z.top; t.state = 'idle'; t.on = null; t.vy = 0; }
        else if(t.y >= z.bot){ t.y = z.bot; t.state = 'idle'; t.on = null; }
        if(I.pJump){ t.state = 'air'; t.vy = -330; t.vx = t.dir*sp; t.on = null; T.sfx('jump'); t.noclimb = 0.35; }
      } else {
        t.vx = ax*sp; if(ax) t.dir = ax > 0 ? 1 : -1;
        t.noclimb = Math.max(0, (t.noclimb || 0) - dt);
        // grab something climbable
        if(I.u && !t.noclimb) for(i = 0; i < G.climbs.length; i++){ var c = G.climbs[i]; if(t.x > c.x1 && t.x < c.x2 && t.y > c.top + 4 && t.y <= c.bot + 2){ t.state = 'climb'; t.zone = c; t.on = null; t.vy = 0; break; } }
        if(t.state !== 'climb'){
          if(I.pJump && t.on){
            if(I.d && t.on !== 'floor'){ t.ignore = t.on; t.ignT = 0.3; t.on = null; t.state = 'air'; }
            else { t.vy = zoom || W.forever ? -590 : -480; t.on = null; t.state = 'air'; T.sfx('jump'); }
          }
          if(I.pDown && t.on && t.on !== 'floor' && !I.pJump){ t.ignore = t.on; t.ignT = 0.3; t.on = null; t.state = 'air'; }
          var px = t.x, py = t.y;
          t.x += t.vx*dt;
          var lo = 6, hi2 = G.w - 6; t.x = T.clamp(t.x, lo, hi2);
          var fl = W.roomAt(t.strip, t.x).fl;
          if(t.on && t.on !== 'floor'){
            p = t.on; if(t.x < p.x1 - 5 || t.x > p.x2 + 5){ t.on = null; t.state = 'air'; t.vy = 0; } else t.y = yAt(p, t.x);
          } else if(t.on === 'floor'){ t.y = fl; }
          // the old cat's way up: hold UP to step onto a low step or stair
          if(t.on && I.u) for(i = 0; i < G.plats.length; i++){ p = G.plats[i]; if(p === t.on || t.x < p.x1 || t.x > p.x2) continue; var yy = yAt(p, t.x); if(yy < t.y - 1 && yy > t.y - 34){ t.y = yy; t.on = p; break; } }
          if(!t.on){
            t.vy = Math.min(720, t.vy + 1000*dt); t.y += t.vy*dt; t.state = 'air';
            if(t.ignT > 0){ t.ignT -= dt; if(t.ignT <= 0) t.ignore = null; }
            if(t.vy >= 0) for(i = 0; i < G.plats.length; i++){ p = G.plats[i]; if(p === t.ignore) continue; if(t.x < p.x1 - 4 || t.x > p.x2 + 4) continue;
              var y0 = yAt(p, px), y1 = yAt(p, t.x); if(py <= y0 + 2 && t.y >= y1){ t.y = y1; land(p); T.sfx('land'); break; } }
            if(!t.on && t.y >= fl){ t.y = fl; land('floor'); }
          }
          if(t.on) t.state = ax ? 'walk' : (t.state === 'stare' ? 'stare' : 'idle');
          if(ax && t.on){ t.walkT += Math.abs(t.vx)*dt; t.nap = Math.max(0, t.nap - dt*(zoom ? 0 : 0.35)); t.idleT = 0; } else t.idleT += dt;
        }
      }
    }
    if(t.zoomT > 0){ t.zoomT -= dt; if(Math.random() < dt*20 && t.on) puff(t.x - t.dir*30, t.y - 4, 1); if(t.zoomT <= 0) W.toast('Phew. Time for a nap.', 2); }
    if(t.landT > 0) t.landT -= dt;
    if(t.batT > 0) t.batT -= dt;
    // stairs between the floors
    if(t.strip === 'down' && t.on && t.on.ramp && t.on.room === 'stairs' && t.x > ROOM.stairs.ox + 1756*F && fade <= 0){ t.strip = 'up'; t.x = 30; t.y = ROOM.kids.fl; t.on = 'floor'; t.dir = 1; fade = 1; T.sfx('door'); }
    else if(t.strip === 'up' && t.x < 14 && fade <= 0){ t.strip = 'down'; t.x = ROOM.stairs.ox + 1735*F; p = geo.down.plats.filter(function(q){ return q.ramp && q.room === 'stairs'; })[0]; t.y = yAt(p, t.x); t.on = p; t.dir = -1; fade = 1; T.sfx('door'); }
    // PAW
    W.ctx = context();
    if(I.pPaw && t.state !== 'nap') doPaw(W.ctx);
    upd(dt);
  };
  function stareHit(){
    var hit = null, bd = 260;
    people.forEach(function(p){ if(p.strip === t.strip && Math.abs(p.x - t.x) < bd){ bd = Math.abs(p.x - t.x); hit = p; } });
    if(ucOn() && t.strip === 'down' && Math.abs(UC.x - t.x) < bd && UC.st !== 'wow' && UC.st !== 'treat' && UC.st !== 'party'){ bd = Math.abs(UC.x - t.x); hit = UC; }
    T.wish('stare', 1);
    if(W.quest && W.quest.onStare && W.quest.onStare()) return;
    if(hit === UC){ ucStare(); return; }
    if(hit){
      if(!hit.lap){ hit.lap = true; hit.lapT = 40; W.say(hit.x, hit.y - hit.lh - 6, 'Okay, okay, Toby. Come sit with me.', 3); T.sfx('pop'); puff(hit.x, hit.y - 40, 6); }
      else { W.say(hit.x, hit.y - hit.lh - 6, 'Treats? Is that what the stare means?', 3); for(var i = 0; i < 3; i++) treats.push({strip:t.strip, x:hit.x + (t.x < hit.x ? -1 : 1)*(40 + i*22), y:hit.y - 16, fresh:1}); T.sfx('coin'); }
      return;
    }
    var dog = critters.filter(function(c){ return c.dog; })[0];
    if(t.strip === 'down' && Math.abs(dog.x - t.x) < 240){ W.say(dog.x, dog.y - 100, 'Woof? ...Sorry, sir.', 2.5); T.sfx('bark'); return; }
    W.pop(t.x, t.y - 95, '. . .', '#fff');
  }
  function upd(dt){
    var i, o;
    // pick up treats and toys
    for(i = treats.length - 1; i >= 0; i--){ o = treats[i]; if(o.strip === t.strip && Math.abs(o.x - t.x) < 24 && o.y > t.y - 70 && o.y < t.y + 12){ treats.splice(i, 1); S.treats++; T.sfx('coin'); T.wish('treat', 1); T.save(); } }
    for(i = 0; i < toys.length; i++){ o = toys[i]; if(!S.toys[o.id] && o.strip === t.strip && Math.abs(o.x - t.x) < 26 && Math.abs(o.y - t.y) < 40){
      S.toys[o.id] = 1; T.save(); T.sfx('toy'); var c = T.count(S.toys); W.toast('Hidden toy found!  ' + c + ' of 60', 2.5); puff(o.x, o.y - 10, 8, '#ffe27a'); T.wish('toy', 1);
      if(c === 60){ S.treats += 100; setTimeout(function(){ W.toast('All 60 toys! Toby has the best toy pile in Ohio.', 5); }, 2600); } } }
    for(i = 0; i < knocks.length; i++){ o = knocks[i];
      if(o.st === 1){ o.vy += 600*dt; o.x += o.vx*dt; o.y += o.vy*dt; o.rot += dt*7; if(o.y >= o.fl - 8){ o.y = o.fl - 8; o.st = 2; o.tt = 0; T.sfx('crash'); puff(o.x, o.y, 5); if(o.strip === 'down' && Math.abs(o.x - UC.x) < 300) ucStartle(); pop(o.x, o.y - 30, ['Oops.', 'Gravity works.', 'It was in the way.', 'Whoops.'][Math.floor(Math.random()*4)]); S.treats += 2; T.save(); } }
      else if(o.st === 2){ o.tt += dt; if(o.tt > 25 && (o.strip !== t.strip || Math.abs(o.hx - t.x) > 300)){ o.st = 0; o.x = o.hx; o.y = o.hy; o.rot = 0; } } }
    ucUpdate(dt);
    people.forEach(function(p){ if(p.lap && !(t.state === 'nap' && t.napAt && t.napAt.lap === p)){ p.lapT -= dt; if(p.lapT <= 0 && !W.party) p.lap = false; } });
    for(i = fx.length - 1; i >= 0; i--){ o = fx[i]; o.t -= dt; o.x += o.vx*dt; o.y += o.vy*dt; if(o.t <= 0) fx.splice(i, 1); }
    for(i = says.length - 1; i >= 0; i--){ says[i].t -= dt; if(says[i].t <= 0) says.splice(i, 1); }
    if(toast.t > 0) toast.t -= dt; if(roomNote.t > 0) roomNote.t -= dt;
    var r = W.room();
    if(r !== lastRoom){ if(lastRoom && ((lastRoom.out && !r.out) || (!lastRoom.out && r.out))) T.sfx('door'); lastRoom = r; roomNote.s = r.name; roomNote.t = 2.2; T.wish('room', 1, r.img); if(W.quest && W.quest.onRoom) W.quest.onRoom(r); }
    if(W.quest && W.quest.update) W.quest.update(dt);
    var tx = T.clamp(t.x - V.VW/2 + t.dir*20, 0, Math.max(0, geo[t.strip].w - V.VW));
    T.camX += (tx - T.camX)*Math.min(1, dt*6); if(Math.abs(tx - T.camX) > 500) T.camX = tx;
    $zoomBtn();
  }
  var zb = T.$('bZoom');
  function $zoomBtn(){ var on = t.nap >= 100 && t.zoomT <= 0 && !W.noZoom && !W.forever; if(on !== zb.classList.contains('rdy')) zb.classList.toggle('rdy', on); }

  // ---------- drawing ----------
  function leaf(x, y){ g.save(); g.translate(x, y - 8); g.rotate(-0.5); g.fillStyle = '#d98a1c'; g.strokeStyle = '#3a2415'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 12, 6, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-12, 0); g.lineTo(14, 0); g.stroke(); g.restore(); }
  W.leaf = leaf;
  function tobyPose(){
    var s = t.state, zoom = t.zoomT > 0 || W.forever;
    if(s === 'nap'){ if(t.st < 0.5) return 'nap-0'; if(t.st < 0.9) return 'nap-1'; return Math.floor(t.st/0.9) % 2 ? 'nap-2' : 'nap-3'; }
    if(s === 'flop') return 'flop';
    if(s === 'stare') return 'sit';
    if(s === 'climb') return 'climb';
    if(t.batT > 0) return t.pushing ? 'push' : (t.on ? 'bat' : 'leap');
    if(s === 'air') return zoom ? 'zoom-0' : 'leap';
    if(t.landT > 0) return 'land';
    if(t.stretchT > 0) return 'stretch';
    if(s === 'walk'){ if(zoom) return 'zoom-' + (Math.floor(t.walkT/26) % 4); if(t.carry && t.carry.d.spr === 't-sock') return 'carry'; return 'walk-' + (Math.floor(t.walkT/15) % 4); }
    if(t.carry && t.carry.d.spr === 't-sock') return 'carry';
    return t.idleT > 4 ? 'sit' : 'stand';
  }
  W.draw = function(){
    var VW = V.VW, cam = T.camX, rooms = STRIP[t.strip], i, o, time = W.time || 0;
    g.save(); g.translate(-cam, 0);
    rooms.forEach(function(id, i){
      var r = ROOM[id], x = i*900; if(x + 900 < cam || x > cam + VW) return;
      var im = (W.night && r.night) ? r.night.img : r.img;
      if(T.ok(im)) g.drawImage(T.IMG[im], x, 0, 900.5, 450); else { g.fillStyle = '#7a6046'; g.fillRect(x, 0, 900, 450); }
    });
    for(i = 1; i < rooms.length; i++){ var a = ROOM[rooms[i-1]], b = ROOM[rooms[i]]; if(a.out && b.out) continue; g.fillStyle = '#4a2f1a'; g.fillRect(i*900 - 5, 0, 10, 450); g.fillStyle = '#6b4526'; g.fillRect(i*900 - 3, 0, 3, 450); }
    if(W.drawExtra && !W.night) W.drawExtra();
    function vis(o){ return o.strip === t.strip && o.x > cam - 120 && o.x < cam + VW + 120; }
    // stairs sign
    if(t.strip === 'down'){ var sx = ROOM.stairs.ox + 1000*F, sy = 700*F; if(Math.abs(t.x - sx) < 120 && t.y > 300){ T.text('▲ hold UP to climb the stairs', sx + 30, sy - 60 + Math.sin(time*3)*3, 13, '#fff'); } }
    naps.forEach(function(n){ if(n.prop && vis(n)) T.spr(n.prop, n.x, n.y + (n.id === 'laptop' || n.id === 'clothes' ? 2 : 6), {w:n.pw}); });
    if(!W.night || W.party) people.forEach(function(p){ if(!vis(p)) return; if(p.lap) T.spr('lap-' + p.id, p.x, p.y + 4, {h:p.lh}); else T.spr('p-' + p.id, p.x, p.y + 6, {h:p.h}); });
    if(ucOn() && vis(UC)) ucDraw(time);
    critters.forEach(function(c){ if(!vis(c) || W.night) return; var by = c.fly ? Math.sin(time*2 + c.bob)*30 : (c.dog ? 0 : Math.abs(Math.sin(time*1.3 + c.bob)) > 0.97 ? -3 : 0), bx = c.fly ? Math.sin(time*0.7)*90 : 0;
      T.spr(c.spr, c.x + bx, c.y + by, {h:c.h}, c.fly && Math.cos(time*0.7) > 0); });
    // nap spots not found yet glow a little; found ones show a small Z
    naps.forEach(function(n){ if(!vis(n) || (n.lap && !n.lap.lap) || (n.bonus && !ucOn())) return; var near = Math.abs(n.x - t.x) < 60;
      if(!S.naps[n.id] || near){ g.globalAlpha = 0.55 + 0.3*Math.sin(time*3); var zy = n.bonus ? 130 : n.lap ? 60 : 0; T.text('z', n.x + 4, n.y - 34 - zy, 16, S.naps[n.id] ? '#fff' : '#ffe27a'); T.text('Z', n.x + 14, n.y - 48 - zy, 20, S.naps[n.id] ? '#fff' : '#ffe27a'); g.globalAlpha = 1; } });
    if(!W.quest || W.quest.free) marks.forEach(function(m){ if(!vis(m)) return; var ok = unlocked(m.n), done = S.done[m.n], y = m.y - 62 + Math.sin(time*2.5 + m.n)*4, near = Math.abs(m.x - t.x) < 34 && Math.abs(m.y - t.y) < 50;
      if(m.n === 15 && !ok) return;
      g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(m.x, m.y - 2, 16, 4, 0, 0, 7); g.fill();
      g.fillStyle = done ? '#3d9a56' : ok ? '#e8791e' : '#8a7a6a'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(m.x, y, near ? 20 : 17, 0, 7); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(m.x - 6, y + 15); g.lineTo(m.x, y + 28); g.lineTo(m.x + 6, y + 15); g.fill();
      T.text(ok ? (done ? '✓' : String(m.n)) : '🔒', m.x, y + 1, ok ? 17 : 13, '#fff', 'center', false);
      if(near) T.text(T.ACTS[m.n].name, m.x, y - 32, 15, '#fff'); });
    knocks.forEach(function(k){ if(vis(k) && !W.night) T.spr(k.spr, k.x, k.y + (k.st ? 8 : 2), {h:26}, false, null, k.rot); });
    gifts.forEach(function(gf){ if(S.gifts[gf.d.id] || t.carry === gf || !vis(gf) || W.night) return; if(gf.d.spr === 'leaf') leaf(gf.x, gf.y); else T.spr(gf.d.spr, gf.x, gf.y + 2, {h:22});
      g.globalAlpha = 0.5 + 0.4*Math.sin(time*4); T.text('🎁', gf.x, gf.y - 34, 14, '#fff', 'center', false); g.globalAlpha = 1; });
    if(!W.night) treats.forEach(function(o){ if(vis(o)) T.spr('t-treat', o.x, o.y + 7 + Math.sin(time*3 + o.x)*2, {w:22}); });
    if(!W.night) toys.forEach(function(o){ if(S.toys[o.id] || !vis(o)) return; T.spr(o.spr, o.x, o.y + 2, {h:20}); var s = (time*1.2 + o.x*0.01) % 1; g.globalAlpha = 1 - s; T.text('✦', o.x + 10, o.y - 18 - s*8, 12, '#ffe27a', 'center', false); g.globalAlpha = 1; });
    if(W.quest && W.quest.drawWorld) W.quest.drawWorld(cam, VW);
    // Toby
    var pose = tobyPose(), lapy = 0;
    g.fillStyle = 'rgba(0,0,0,.22)'; if(t.on && t.state !== 'nap'){ g.beginPath(); g.ellipse(t.x, t.y, 30, 5, 0, 0, 7); g.fill(); }
    T.toby(pose, t.x, t.y + (pose === 'climb' ? 20 : 4) + lapy, t.dir, 1);
    if(t.carry && t.carry.d.spr !== 't-sock'){ var cx = t.x + t.dir*36, cy = t.y - 34; if(t.carry.d.spr === 'leaf') leaf(cx, cy + 8); else T.spr(t.carry.d.spr, cx, cy + 10, {h:20}, t.dir < 0); }
    if(t.state === 'stare'){ var k = Math.min(1, t.st/1.1); T.spr('face-stare', t.x, t.y - 84, {h:40 + k*26}); g.strokeStyle = 'rgba(255,240,150,' + (0.3 + 0.5*k) + ')'; g.lineWidth = 3; g.setLineDash([6, 8]); g.lineDashOffset = -time*40;
      [-1, 1].forEach(function(d){ g.beginPath(); g.moveTo(t.x + d*24, t.y - 110); g.lineTo(t.x + d*(40 + k*200), t.y - 110 - k*20); g.stroke(); }); g.setLineDash([]); }
    if(t.nap < 12 && t.state !== 'nap' && t.zoomT <= 0 && !W.forever) T.text('yaaawn... nap time', t.x, t.y - 100, 13, '#fff');
    fx.forEach(function(o){
      if(o.k === 'puff'){ g.globalAlpha = Math.max(0, o.t*2); g.fillStyle = o.col; g.beginPath(); g.arc(o.x, o.y, 5 + (0.5 - o.t)*10, 0, 7); g.fill(); g.globalAlpha = 1; }
      else if(o.k === 'heart'){ g.globalAlpha = Math.min(1, o.t*2); T.text('♥', o.x, o.y, 18, '#ff5a7a', 'center', '#fff'); g.globalAlpha = 1; }
      else { g.globalAlpha = Math.min(1, o.t*2); T.text(o.s, o.x, o.y, 15, o.col); g.globalAlpha = 1; } });
    if(T.debug && T.showGeo){ var G = geo[t.strip]; g.lineWidth = 2; G.plats.forEach(function(p){ g.strokeStyle = p.ramp ? '#0ff' : '#0f0'; g.beginPath(); g.moveTo(p.x1, p.y1); g.lineTo(p.x2, p.y2); g.stroke(); });
      g.strokeStyle = '#f0f'; G.climbs.forEach(function(c){ g.strokeRect(c.x1, c.top, c.x2 - c.x1, c.bot - c.top); });
      g.strokeStyle = '#ff0'; rooms.forEach(function(id, i){ g.beginPath(); g.moveTo(i*900, ROOM[id].fl); g.lineTo(i*900 + 900, ROOM[id].fl); g.stroke(); }); }
    if(W.night){ g.fillStyle = 'rgba(8,14,50,.5)'; g.fillRect(cam, 0, VW, 450); if(W.quest && W.quest.drawGlow) W.quest.drawGlow(cam, VW); T.toby(pose, t.x, t.y + (pose === 'climb' ? 20 : 4), t.dir, 1, null, 0.75); }
    says.forEach(function(q){ if(q.strip === t.strip) T.bubble(q.s, q.x, q.y, Math.min(210, VW*0.6)); });
    g.restore();
    if(fade > 0){ g.fillStyle = 'rgba(30,18,10,' + fade + ')'; g.fillRect(0, 0, VW, 450); }
    hud();
  };
  function hud(){
    var VW = V.VW, x = 8, y = 8;
    g.fillStyle = 'rgba(40,24,12,.72)'; T.rr(x, y, 172, 50, 12); g.fill();
    T.spr(t.nap < 12 ? 'f-asleep' : t.zoomT > 0 ? 'face-wide' : 'face-sleepy', x + 24, y + 46, {h:40});
    g.fillStyle = '#2a170c'; T.rr(x + 50, y + 8, 112, 14, 7); g.fill();
    var full = t.nap >= 100; g.fillStyle = t.zoomT > 0 ? '#ffd23a' : full ? ((W.time*3 % 1) < 0.5 ? '#ffd23a' : '#ffa01e') : '#7fc7ff'; T.rr(x + 52, y + 10, Math.max(8, 108*(t.zoomT > 0 ? t.zoomT/8 : t.nap/100)), 10, 5); g.fill();
    T.text(t.zoomT > 0 ? 'ZOOMIES!' : full ? (T.pad ? 'Full! Press RB' : T.touch ? 'Full! Tap ZOOM!' : 'Full! Press Z') : 'Nap Meter', x + 106, y + 15, 9, '#fff', 'center', '#2a170c');
    T.spr('t-treat', x + 62, y + 44, {w:20}); T.text(String(S.treats), x + 76, y + 36, 13, '#fff', 'left');
    T.spr('t-yarn', x + 118, y + 45, {h:16}); T.text(T.count(S.toys) + '/60', x + 130, y + 36, 13, '#fff', 'left');
    if(W.quest && W.quest.hud){ var s = W.quest.hud(); if(s){ g.font = 'bold 14px "Trebuchet MS",system-ui,sans-serif'; var full = g.measureText(s).width + 24, w = Math.min(VW - 16, full), two = full > VW - 16; g.fillStyle = 'rgba(186,12,47,.85)'; T.rr(8, 64, w, two ? 40 : 26, 10); g.fill();
      if(two) T.wrap(s, 8 + w/2, 75, 12, w - 16, '#fff', false); else T.text(s, 8 + w/2, 77, 14, '#fff', 'center', false); } }
    if(toast.t > 0){ g.globalAlpha = Math.min(1, toast.t*2); g.font = 'bold 15px "Trebuchet MS",system-ui,sans-serif'; var tw = Math.min(VW - 20, g.measureText(toast.s).width + 28);
      var big = g.measureText(toast.s).width > VW - 44; g.fillStyle = 'rgba(40,24,12,.85)'; T.rr(VW/2 - tw/2, 108, tw, big ? 50 : 30, 12); g.fill(); if(big){ T.wrap(toast.s, VW/2, 120, 13, VW - 44, '#ffe9b0', false); } else T.text(toast.s, VW/2, 123, 15, '#ffe9b0', 'center', false); g.globalAlpha = 1; }
    else if(roomNote.t > 0 && !(W.quest && W.quest.hud)){ g.globalAlpha = Math.min(1, roomNote.t); T.text(roomNote.s, VW/2, 122, 18, '#fff'); g.globalAlpha = 1; }
    var c = W.ctx; if(c && c.k !== 'bat' && t.state !== 'nap'){ T.text((T.pad ? 'Ⓧ ' : T.touch ? '' : '[X] ') + c.label, t.x - T.camX, Math.max(150, t.y - 118), 13, '#ffe27a'); }
    if(t.state === 'nap' && t.st > 1) T.text(T.pad ? 'press Ⓐ to wake up' : T.touch ? 'tap a button to wake up' : 'press a key to wake up', VW/2, 430, 13, '#fff');
  }
  W.flop = function(){ t.state = 'flop'; t.st = 0; t.vx = t.vy = 0; T.sfx('flop'); };
  W.addTreat = function(strip, x, y){ treats.push({strip:strip, x:x, y:y}); };
})();

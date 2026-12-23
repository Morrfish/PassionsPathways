// Toby Rules the House - the fifteen big jobs. Each one plays its own way.
'use strict';
(function(){
  var g = T.g, V = T.V, I = T.I, S = T.S, W = T.W, F = 900/1774, FL = 405;
  var rnd = T.rnd, clamp = T.clamp;

  T.ACTS = {
    1:{name:'Breakfast Now', id:'breakfast', kind:'mini', bg:'bg-bedroom', pose:'f-hungry', how:"It is 5 a.m. and the bowl is EMPTY. Wake up the family, each one a different way, until somebody feeds you."},
    2:{name:'Knock It Off', id:'knock', kind:'mini', bg:'bg-living', pose:'push', how:"Eight things are sitting on a shelf. They should be on the floor. Tap when the power bar is where you want it. Land things in the basket for style points."},
    3:{name:'The Red Dot', id:'reddot', kind:'quest', bg:'bg-stairs', pose:'leap', how:"The red dot is back! Chase it through the whole house and pat it every time it stops. Climb the furniture if you have to."},
    4:{name:'Mouse Patrol', id:'mouse', kind:'mini', bg:'bg-kitchen', pose:'wiggle', how:"A cheeky mouse is in the kitchen. Hold RIGHT to creep closer, but FREEZE when it looks around. Then wiggle and pounce! (Nobody gets hurt. It is more of a hug.)"},
    5:{name:'Counter Raid', id:'counter', kind:'mini', bg:'bg-kitchen', pose:'bat', how:"Turkey! Tap a plate to snag a slice, but only a plate Erica is NOT looking at."},
    6:{name:'Box Fort', id:'boxfort', kind:'mini', bg:'bg-stairs', pose:'inbox', how:"If it fits, he sits. Cats are liquid: stretch Toby long or scrunch him tall until he is the right shape for the box, then SIT."},
    7:{name:'Bird TV', id:'birdtv', kind:'mini', bg:'bg-yard', pose:'f-chatter', how:"The best show on TV is the window. Chatter at each bird right when it hops into the ring. Feel the beat!"},
    8:{name:'The Vacuum Monster', id:'vacuum', kind:'quest', bg:'bg-living', pose:'f-alarmed', how:"The vacuum is LOOSE. Sneak from the living room to the plug in the kitchen and pull it. Hide under tables or stay up high when it looks your way."},
    9:{name:'Laundry Mountain', id:'laundry', kind:'mini', bg:'bg-laundry', pose:'climb', how:"A mountain of warm laundry! Climb to the top before Erica folds it all. If the folding catches you, you become a towel burrito. That is fine too."},
    10:{name:'Keyboard Cat', id:'keyboard', kind:'mini', bg:'bg-kids', pose:'walk-1', how:"Caleb is about to beat the boss. Watch which buttons light up, then walk on them in the same order. Exactly the wrong moment is exactly the right moment."},
    11:{name:'Game Day', id:'gameday', kind:'mini', bg:'bg-living', pose:'sit', how:"It is Buckeye game day and Gideon has the best seat. When he jumps up to cheer, steal it! Then catch his popcorn."},
    12:{name:'The Great Outdoors', id:'outdoors', kind:'quest', bg:'bg-yard', pose:'balance', how:"Out the cat door! Climb the tree to the tree house, balance along the fence top, then boop five butterflies."},
    13:{name:'Neighborhood Watch', id:'watch', kind:'quest', bg:'bg-street', pose:'face-stare', how:"The neighbor's dog thinks this is HIS street. Win the stare-down, then take a rooftop tour of the block."},
    14:{name:'Midnight Zoomies', id:'midnight', kind:'quest', bg:'bg-night', pose:'zoom-1', how:"3 a.m. Everyone is asleep. The zoomies never stop tonight: race through the dark house and grab every glowing toy."},
    15:{name:'Best Cat Ever', id:'party', kind:'quest', bg:'bg-living', pose:'nap-2', how:"The family is throwing Toby a party! Pop the balloon in every room on one last grand tour, then come home to the big red couch."}
  };

  // shared bits for the mini games
  function banner(m, s, sub){
    var VW = V.VW, x0 = V.portrait ? 6 : 60, bw = V.portrait ? VW - 12 : VW - 180; g.fillStyle = 'rgba(40,24,12,.78)'; T.rr(x0, 6, bw, sub ? 52 : 40, 12); g.fill();
    var w = bw - 20, cx = x0 + bw/2;
    g.font = 'bold 14px "Trebuchet MS",system-ui,sans-serif';
    if(g.measureText(s).width > w) T.wrap(s, cx, 18, 12, w, '#fff', false); else T.text(s, cx, sub ? 20 : 26, 14, '#fff', 'center', false);
    if(sub) T.text(sub, cx, 45, 12, '#ffe27a', 'center', false);
  }
  function bar(x, y, w, h, v, col, back){ g.fillStyle = back || 'rgba(30,18,10,.8)'; T.rr(x - 2, y - 2, w + 4, h + 4, h/2 + 2); g.fill(); if(v > 0.01){ g.fillStyle = col; T.rr(x, y, Math.max(h, w*clamp(v, 0, 1)), h, h/2); g.fill(); } }
  function note(m, s, secs){ m.note = s; m.noteT = secs || 1.6; }
  function drawNote(m){ if(m.noteT > 0){ g.globalAlpha = Math.min(1, m.noteT*3); T.wrap(m.note, V.VW/2, 110, 18, V.VW - 40, '#ffe27a'); g.globalAlpha = 1; } }
  function shadow(x, y, w){ g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(x, y, w, w/6, 0, 0, 7); g.fill(); }
  function act(){ return I.pJump || I.pPaw || I.taps.length > 0; }

  var M = T.MINIS = {};

  // ===== 1. Breakfast Now: five sleepers, five different ways to wake them =====
  var BR = [
    {who:'gideon', how:'MEOW in his ear! Tap as fast as you can!', lab:['MEOW', 'MEOW'], line:'Mmph... five more minutes, Toby.'},
    {who:'erica', how:'Pat her nose! Tap when the paw is right over it.', lab:['PAT', 'PAT'], line:'Toby. It is five in the morning.'},
    {who:'claire', how:'Walk all over her! LEFT, RIGHT, LEFT, RIGHT!', lab:['JUMP', 'PAW'], line:'Tobyyy, you weigh a ton!'},
    {who:'caleb', how:'Hold a button to STARE. Let go when he peeks!', lab:['STARE', 'STARE'], line:'I can FEEL you staring at me.'},
    {who:'corbin', how:'Knock his cup off the nightstand. Tap, tap, tap!', lab:['PAW', 'PAW'], line:'Okay, Toby! Breakfast time!'}
  ];
  M.breakfast = {
    init:function(m){ m.i = 0; m.v = 0; m.ph = 0; m.wake = 0; m.time = 0; m.last = ''; m.wx = 0; m.pk = 2.5; m.pkS = 0; m.bowl = 0; m.meows = []; T.setLabels.apply(null, BR[0].lab); },
    update:function(m, dt){
      var b = BR[m.i]; m.time += dt;
      m.meows = m.meows.filter(function(q){ q.t -= dt; return q.t > 0; });
      if(m.bowl > 0){ m.bowl += dt; if(m.bowl > 3.2) m.win(m.time < 50 ? 3 : m.time < 80 ? 2 : 1, 'Somebody filled the bowl. It took the WHOLE family.'); return; }
      if(m.wake > 0){ m.wake -= dt; if(m.wake <= 0){ if(m.i === 4){ m.bowl = 0.01; T.sfx('win'); } else { m.i++; m.v = 0; m.last = ''; m.pk = 2.5; m.pkS = 0; T.setLabels.apply(null, BR[m.i].lab); T.flush(); } } return; }
      var press = act(), hold = I.jump || I.paw || I.stare;
      if(m.i === 0){ if(press){ m.v += 10; T.sfx(Math.random() < 0.5 ? 'meow' : 'mew'); m.meows.push({x:rnd(-60, 20), y:rnd(-150, -90), t:0.7, s:6 + m.v/8}); } m.v = Math.max(0, m.v - 13*dt); }
      else if(m.i === 1){ m.ph += dt*2.3; if(press){ if(Math.abs(Math.sin(m.ph)) < 0.26){ m.v += 34; T.sfx('pop'); note(m, 'Boop!', 0.6); } else { T.sfx('no'); note(m, 'Missed! Wait for the nose.', 0.8); } } }
      else if(m.i === 2){ var l = I.pL, r = I.pR; I.taps.forEach(function(p){ if(p.x < V.VW/2) l = true; else r = true; });
        if(l && m.last !== 'l'){ m.last = 'l'; m.v += 12.6; T.sfx('land'); } else if(r && m.last !== 'r'){ m.last = 'r'; m.v += 12.6; T.sfx('land'); }
        m.wx += ((m.last === 'l' ? -45 : m.last === 'r' ? 45 : 0) - m.wx)*Math.min(1, dt*10); }
      else if(m.i === 3){
        m.pk -= dt;
        if(m.pkS === 0 && m.pk <= 0){ m.pkS = 1; m.pk = 0.6; T.sfx('tick'); }
        else if(m.pkS === 1 && m.pk <= 0){ m.pkS = 2; m.pk = rnd(0.8, 1.2); m.hit = false; }
        else if(m.pkS === 2 && m.pk <= 0){ m.pkS = 0; m.pk = rnd(1.8, 3); }
        if(hold){ if(m.pkS === 2){ if(!m.hit){ m.hit = true; m.v = Math.max(0, m.v - 30); T.sfx('no'); note(m, 'He saw you staring! Let go when he peeks.', 1.2); } } else m.v += 30*dt; }
      }
      else if(m.i === 4){ if(press){ m.v += 34; T.sfx('knock'); } }
      if(m.v >= 100){ m.v = 100; m.wake = 2.2; T.sfx(m.i === 4 ? 'crash' : 'yay'); }
    },
    draw:function(m){
      var VW = V.VW, cx = VW/2, b = BR[m.i], bx = cx + 40, sh = m.wake > 0 ? Math.sin(m.wake*40)*3 : 0;
      T.bg('bg-bedroom', 0.3, 0.28);
      T.text('5:0' + Math.min(9, Math.floor(m.time/12)) + ' a.m.', VW - 50, 70, 14, '#bfe0ff');
      if(m.bowl > 0){
        T.spr('t-bowl', cx + 50, FL, {w:110}); T.toby('walk-' + (Math.floor(m.bowl*6) % 4), cx - 110 + Math.min(90, m.bowl*60), FL, 1, 1.2);
        T.spr('f-hungry', cx - 20, 190, {h:90}); T.text('BREAKFAST!', cx, 60, 30, '#ffe27a'); return;
      }
      T.spr('bed-' + b.who, bx + sh, FL + 4, {h:190});
      var fx = bx - 34, fy = FL - 128;      // the sleeper's face
      if(m.i === 0){ T.toby('sit', cx - 105, FL, 1, 1.15); m.meows.forEach(function(q){ T.text('MEOW!', cx - 60 + q.x, FL + q.y - (0.7 - q.t)*30, 12 + q.s, '#ffe27a'); }); }
      if(m.i === 1){ T.toby('bat', cx - 110, FL, 1, 1.15); var px = fx + Math.sin(m.ph)*105;
        g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3; g.setLineDash([5, 5]); g.beginPath(); g.arc(fx, fy, 26, 0, 7); g.stroke(); g.setLineDash([]);
        g.fillStyle = '#f3b06a'; g.strokeStyle = '#3a2415'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(px, fy - 4, 17, 20, 0, 0, 7); g.fill(); g.stroke();
        g.fillStyle = '#f7a0a8'; [[-8, -12], [0, -16], [8, -12]].forEach(function(o){ g.beginPath(); g.arc(px + o[0], fy - 4 + o[1], 4, 0, 7); g.fill(); }); g.beginPath(); g.ellipse(px, fy, 8, 7, 0, 0, 7); g.fill(); }
      if(m.i === 2){ T.toby('walk-' + (Math.abs(Math.round(m.v/12.6)) % 4), bx + 20 + m.wx, FL - 92, m.last === 'l' ? -1 : 1, 0.95);
        T.text('◀', cx - 90, 250, 34, m.last === 'l' ? '#ffffff88' : '#ffe27a'); T.text('▶', cx + 150, 250, 34, m.last === 'r' ? '#ffffff88' : '#ffe27a'); }
      if(m.i === 3){ T.toby('sit', cx - 105, FL, 1, 1.15); var hold = I.jump || I.paw || I.stare; if(hold) T.spr('face-stare', cx - 100, FL - 100, {h:86});
        T.text(m.pkS === 1 ? '. . . ?' : m.pkS === 2 ? '👀' : 'z z z', fx, fy - 46, m.pkS === 2 ? 30 : 20, '#fff'); }
      if(m.i === 4){ var nx = cx - 150, ny = 300; g.fillStyle = '#8a5a30'; g.strokeStyle = '#3a2415'; g.lineWidth = 3; T.rr(nx, ny, 110, 105, 6); g.fill(); g.stroke(); g.fillStyle = '#6e4522'; T.rr(nx + 12, ny + 22, 86, 28, 4); g.fill();
        T.toby(m.v > 0 && m.v < 100 ? 'push' : 'sit', nx + 30, ny, 1, 0.8);
        var cxx = nx + 78 + m.v*0.3, cyy = ny, rot = 0; if(m.v >= 100){ var k = 2.2 - m.wake; cxx += k*40; cyy += Math.min(100, k*k*220); rot = k*5; } T.spr('k-cup', cxx, cyy + 2, {h:34}, false, null, rot); }
      if(m.wake > 0) T.bubble(b.line, fx + 10, fy - 50, Math.min(200, VW*0.55));
      banner(m, b.how, (m.i + 1) + ' of 5: wake up ' + T.PEOPLE[m.i].name);
      bar(cx - 90, 64, 180, 12, m.v/100, '#ffb02e');
      drawNote(m);
    }
  };

  // ===== 2. Knock It Off: a power bar, a flying thing and a moving basket =====
  var KN = ['k-cup', 'k-pen', 'k-remote', 'k-mail', 'k-salt', 'k-balm', 'k-frame', 'k-plant'];
  M.knock = {
    labels:['PUSH', 'PUSH'],
    init:function(m){ m.i = 0; m.ph = 0; m.fly = null; m.score = 0; m.wait = 0.6; m.push = 0; },
    update:function(m, dt){
      var cx = V.VW/2, R = Math.min(180, V.VW/2 - 45); m.bx = cx + R*0.55 + Math.sin(m.t*1.2)*R*0.4; m.ph += dt*2.6; if(m.push > 0) m.push -= dt;
      if(m.wait > 0){ m.wait -= dt; if(m.wait <= 0 && m.i >= 8) m.win(m.score >= 18 ? 3 : m.score >= 13 ? 2 : 1, 'Style points: ' + m.score + ' of 24. Nothing important broke.'); return; }
      if(m.fly){ var f = m.fly; f.vy += 620*dt; f.x += f.vx*dt; f.y += f.vy*dt; f.rot += dt*f.sp;
        if(f.y >= FL - 6){ var d = Math.abs(f.x - m.bx), pts = d < 34 ? 3 : d < 75 ? 2 : 1; m.score += pts; T.sfx(pts === 3 ? 'toy' : 'crash'); note(m, pts === 3 ? 'IN THE BASKET! +3' : pts === 2 ? 'Stylish. +2' : 'Thud. +1', 0.9); m.fly = null; m.i++; m.wait = 0.9; }
        return; }
      if(act()){ var p = 0.5 + 0.5*Math.sin(m.ph); m.fly = {x:cx - 36, y:178, vx:22 + p*((R + 36)/1.08 - 22), vy:-130, rot:0, sp:4 + p*9}; m.push = 0.35; T.sfx('knock'); }
    },
    draw:function(m){
      var VW = V.VW, cx = VW/2;
      T.bg('bg-living', 0.2, 0.3);
      T.spr('n-basket', m.bx, FL + 6, {w:76});
      g.fillStyle = '#8a5a30'; g.strokeStyle = '#3a2415'; g.lineWidth = 3; T.rr(cx - 200, 180, 172, 12, 4); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(cx - 60, 192); g.lineTo(cx - 60, 222); g.lineTo(cx - 90, 192); g.closePath(); g.fill(); g.stroke();
      T.toby(m.push > 0 ? 'push' : (m.fly || m.wait > 0 ? 'sit' : 'push'), cx - 110, 182, 1, 0.95);
      if(!m.fly && m.i < 8) T.spr(KN[m.i], cx - 36, 182, {h:34});
      if(m.fly) T.spr(KN[m.i], m.fly.x, m.fly.y + 14, {h:34}, false, null, m.fly.rot);
      var p = 0.5 + 0.5*Math.sin(m.ph); var bx0 = Math.max(6, cx - 196); g.fillStyle = 'rgba(30,18,10,.8)'; T.rr(bx0, 232, 22, 150, 8); g.fill();
      g.fillStyle = p > 0.66 ? '#ff5a3a' : p > 0.33 ? '#ffb02e' : '#7fd26a'; T.rr(bx0 + 4, 378 - p*142, 14, Math.max(8, p*142), 6); g.fill(); T.text('POWER', bx0 + 11, 394, 10, '#fff');
      banner(m, 'Tap to push it off! Aim for the basket.', 'Thing ' + Math.min(8, m.i + 1) + ' of 8     Style: ' + m.score);
      drawNote(m);
    }
  };

  // ===== 4. Mouse Patrol: creep, freeze, wiggle, pounce =====
  M.mouse = {
    labels:['POUNCE', 'WIGGLE'],
    init:function(m){ m.r = 0; m.caught = 0; this.round(m); },
    round:function(m){ m.mx = Math.min(150, V.VW/2 - 40); m.x0 = -Math.min(175, V.VW/2 - 50); m.x = m.x0; m.st = 'eat'; m.tm = rnd(1.4, 2.4); m.ph = 'creep'; m.wig = 0; m.leap = 0; m.end = 0; },
    update:function(m, dt){
      var mx = m.mx;
      if(m.end > 0){ m.end -= dt; if(m.end <= 0){ m.r++; if(m.r >= 3) m.win(m.caught <= 1 ? 3 : m.caught <= 4 ? 2 : 1, 'Toby booped the mouse three times. They are friends now.'); else this.round(m); } return; }
      if(m.ph === 'creep'){
        m.tm -= dt;
        if(m.tm <= 0){ if(m.st === 'eat'){ m.st = 'warn'; m.tm = 0.5 - m.r*0.06; T.sfx('tick'); } else if(m.st === 'warn'){ m.st = 'look'; m.tm = rnd(0.9, 1.5); } else { m.st = 'eat'; m.tm = rnd(1.3, 2.6 - m.r*0.4); } }
        var mv = I.r || I.ax > 0.3;
        if(mv){ if(m.st === 'look'){ m.caught++; T.sfx('squeak'); note(m, 'It saw you! FREEZE when it looks around.', 1.4); m.x = Math.max(m.x0, m.x - 80); m.st = 'eat'; m.tm = 1.8; m.slip = 0.5; } else { m.x += 42*dt; m.walk = (m.walk || 0) + dt*8; } }
        if(m.slip > 0) m.slip -= dt;
        if(m.x >= mx - 82){ m.ph = 'wiggle'; m.st = 'eat'; T.sfx('pop'); }
      } else if(m.ph === 'wiggle'){ if(I.pPaw || I.taps.length){ m.wig++; T.sfx('tick'); if(m.wig >= 5){ m.ph = 'pounce'; T.sfx('pop'); } } }
      else if(m.ph === 'pounce'){ if(I.pJump || I.taps.length){ m.ph = 'leap'; m.leap = 0; T.sfx('jump'); } }
      else if(m.ph === 'leap'){ m.leap += dt*2.2; if(m.leap >= 1){ m.ph = 'got'; m.end = 1.6; T.sfx('squeak'); T.sfx('yay'); } }
    },
    draw:function(m){
      var VW = V.VW, cx = VW/2, mx = cx + m.mx, tx = cx + m.x;
      T.bg('bg-kitchen', 0.35, 0.22);
      g.fillStyle = '#f2c84b'; g.strokeStyle = '#3a2415'; g.lineWidth = 2; g.beginPath(); g.moveTo(mx + 22, FL); g.lineTo(mx + 46, FL); g.lineTo(mx + 40, FL - 16); g.closePath(); g.fill(); g.stroke();
      var look = m.st === 'look', got = m.ph === 'got';
      if(!got){ shadow(mx, FL, 22); T.spr('c-mouse', mx, FL + 2 + (m.st === 'eat' ? Math.sin(m.t*14)*1.5 : 0), {h:44}, !look);
        if(m.st === 'warn') T.text('?', mx, FL - 60, 26, '#fff'); if(look) T.text('!', mx, FL - 60, 30, '#ff5a3a'); }
      shadow(tx, FL, 30);
      if(m.ph === 'creep') T.toby(m.slip > 0 ? 'land' : ((I.r || I.ax > 0.3) && !look ? 'walk-' + (Math.floor(m.walk || 0) % 4) : 'wiggle'), tx, FL + 3, 1, 1);
      else if(m.ph === 'wiggle' || m.ph === 'pounce') T.toby('wiggle', tx + Math.sin(m.t*30)*(m.ph === 'wiggle' ? 2 + m.wig : 1), FL + 3, 1, 1);
      else if(m.ph === 'leap') T.toby('leap', tx + m.leap*70, FL - Math.sin(m.leap*3.14)*60, 1, 1);
      else { T.toby('sit', tx + 62, FL + 3, 1, 1); T.spr('c-mouse', tx + 70, FL - 78 + Math.sin(m.t*8)*2, {h:34}, true); T.text('♥', tx + 100, FL - 120 - (1.6 - m.end)*20, 22, '#ff5a7a', 'center', '#fff'); T.text('Boop!', tx + 40, FL - 140, 20, '#ffe27a'); }
      var s = m.ph === 'creep' ? 'Hold RIGHT to creep. FREEZE when the mouse looks!' : m.ph === 'wiggle' ? 'WIGGLE! Tap ' + (T.pad ? 'Ⓧ' : T.touch ? 'WIGGLE' : 'X') + ' five times!' : m.ph === 'pounce' ? 'POUNCE! ' + (T.pad ? 'Press Ⓐ!' : T.touch ? 'Tap POUNCE!' : 'Press SPACE!') : m.ph === 'leap' ? 'Wheee!' : 'Gotcha! (Gently.)';
      banner(m, s, 'Mouse ' + Math.min(3, m.r + 1) + ' of 3');
      if(m.ph === 'wiggle') bar(cx - 60, 64, 120, 12, m.wig/5, '#ffb02e');
      drawNote(m);
    }
  };

  // ===== 5. Counter Raid: three plates, one pair of eyes =====
  M.counter = {
    labels:['GRAB', 'GRAB'],
    init:function(m){ m.got = 0; m.caught = 0; m.empty = [0, 0, 0]; m.watch = 1; m.next = -1; m.tm = 1.4; m.sel = 1; m.paw = 0; m.pawL = 0; m.stun = 0; },
    update:function(m, dt){
      if(m.paw > 0) m.paw -= dt;
      for(var e = 0; e < 3; e++) if(m.empty[e] > 0) m.empty[e] -= dt;
      if(m.stun > 0){ m.stun -= dt; return; }
      if(m.got >= 8){ m.tm -= dt; if(m.tm < -1.2) m.win(m.caught <= 1 ? 3 : m.caught <= 4 ? 2 : 1, 'Eight slices of turkey. Erica blames the dog. There is no dog.'); return; }
      m.tm -= dt;
      if(m.tm <= 0){ if(m.next < 0){ do m.next = Math.floor(Math.random()*3); while(m.next === m.watch); m.tm = Math.max(0.3, 0.5 - m.got*0.02); m.watch = -1; T.sfx('tick'); } else { m.watch = m.next; m.next = -1; m.tm = rnd(1.0, 1.7) - m.got*0.05; } }
      var grab = -1, cx = V.VW/2;
      if(I.pL) m.sel = Math.max(0, m.sel - 1); if(I.pR) m.sel = Math.min(2, m.sel + 1);
      if(I.pJump || I.pPaw) grab = m.sel;
      I.taps.forEach(function(p){ for(var i = 0; i < 3; i++) if(Math.abs(p.x - (cx + (i - 1)*118)) < 58 && p.y > 150) grab = i; });
      if(grab >= 0 && m.empty[grab] > 0){ m.sel = grab; T.sfx('tick'); note(m, 'That plate is empty. Erica is carving more!', 0.8); grab = -1; }
      if(grab >= 0){ m.sel = grab; m.paw = 0.3; m.pawL = grab;
        if(grab === m.watch){ m.caught++; m.stun = 1.2; T.sfx('no'); T.sfx('flop'); note(m, '"TOBY! Off the counter!"', 1.2); }
        else { m.got++; m.empty[grab] = 1.6; T.sfx('pop'); T.sfx('coin'); if(m.got >= 8){ m.tm = 0; T.sfx('yay'); } } }
    },
    draw:function(m){
      var VW = V.VW, cx = VW/2, i;
      T.bg('bg-kitchen', 0.6, 0.25);
      var look = m.watch >= 0 ? m.watch : m.next, ex = cx + (look - 1)*30;
      T.spr('p-erica', cx, 318, {h:250});
      g.fillStyle = '#b9864e'; g.fillRect(0, 262, VW, 24); g.fillStyle = '#8a5a30'; g.fillRect(0, 284, VW, 5); g.fillStyle = '#76885a'; g.fillRect(0, 289, VW, 161);
      g.strokeStyle = '#3a2415'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 262); g.lineTo(VW, 262); g.stroke();
      for(i = 0; i < 3; i++){ var px = cx + (i - 1)*118, w = m.watch === i, warn = m.next === i;
        if(w || warn){ g.fillStyle = w ? 'rgba(255,90,58,.30)' : 'rgba(255,220,90,' + (0.15 + 0.2*Math.sin(m.t*30)) + ')'; g.beginPath(); g.moveTo(cx, 100); g.lineTo(px - 50, 268); g.lineTo(px + 50, 268); g.closePath(); g.fill(); }
        g.fillStyle = '#fff'; g.strokeStyle = '#3a2415'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(px, 266, 44, 12, 0, 0, 7); g.fill(); g.stroke();
        for(var k = 0; k < 3 && !(m.empty[i] > 0); k++){ g.fillStyle = k % 2 ? '#c98a54' : '#e0a970'; g.beginPath(); g.ellipse(px - 14 + k*14, 260 - k*2, 16, 8, -0.2, 0, 7); g.fill(); g.stroke(); }
        if(w) T.text('👀', px, 222, 26, '#fff', 'center', false); else if(warn) T.text('!', px, 222, 26, '#ffe27a');
        if((!T.touch || T.pad) && m.sel === i){ T.text('▲', px, 310, 18, '#ffe27a'); } }
      var tx = cx + (m.sel - 1)*118; T.spr(m.stun > 0 ? 'f-alarmed' : 'face-wide', tx, 450 + (m.stun > 0 ? 20 : 0), {h:120});
      if(m.paw > 0){ var py = 300 - Math.sin((0.3 - m.paw)/0.3*3.14)*40, ppx = cx + (m.pawL - 1)*118 + 30; g.fillStyle = '#f3b06a'; g.strokeStyle = '#3a2415'; g.lineWidth = 2.5; T.rr(ppx - 11, py, 22, 160, 10); g.fill(); g.stroke(); }
      banner(m, T.pad ? 'LEFT / RIGHT to pick, Ⓐ to grab. Not the plate she is watching!' : T.touch ? 'Tap a plate Erica is NOT watching!' : 'LEFT / RIGHT to pick, SPACE to grab. Not the one she is watching!', 'Turkey: ' + m.got + ' of 8');
      drawNote(m);
    }
  };

  // ===== 6. Box Fort: liquid cat puzzle =====
  var BX = [['b-big', 112, 17], ['b-medium', 96, 15], ['b-shoe', 140, 13], ['b-tissue', 152, 11], ['b-bowl', 84, 10], ['b-gift', 62, 9]];
  M.boxfort = {
    labels:['SIT', 'SIT'],
    init:function(m){ m.i = 0; m.s = 0.5; m.miss = 0; m.res = 0; m.ok = false; m.hint = false; m.drop = 0; },
    w:function(m){ return 56 + m.s*104; },
    update:function(m, dt){
      var VW = V.VW, cx = VW/2;
      if(m.res > 0){ m.res -= dt; m.drop = Math.min(1, m.drop + dt*3); if(m.res <= 0){ if(m.ok){ m.i++; m.hint = false; m.s = m.i % 2 ? 0.15 : 0.85; if(m.i >= 6){ m.win(m.miss <= 1 ? 3 : m.miss <= 5 ? 2 : 1, 'Six boxes. Six sits. Even the tiny gift box. Science cannot explain it.'); } } m.drop = 0; } return; }
      m.s = clamp(m.s + I.ax*dt*0.55, 0, 1);
      var sit = I.pJump || I.pPaw;
      I.taps.forEach(function(p){ if(p.y > 395){ m.s = clamp((p.x - (cx - 150))/300, 0, 1); } else if(p.y > 120) sit = true; });
      if(sit){ var b = BX[m.i], d = this.w(m) - b[1]; m.res = 1.3; m.drop = 0;
        if(Math.abs(d) <= b[2]){ m.ok = true; T.sfx('toy'); note(m, m.i === 5 ? 'HE FITS. HE SITS.' : 'He fits! He sits.', 1.2); }
        else { m.ok = false; m.miss++; m.hint = true; T.sfx('flop'); note(m, d > 0 ? 'Too long! Scrunch him up.' : 'Too tall! Stretch him out.', 1.2); } }
    },
    draw:function(m){
      var VW = V.VW, cx = VW/2, b = BX[Math.min(5, m.i)], w = this.w(m), h = 6600/w, im = T.IMG[b[0]];
      T.bg('bg-stairs', 0.35, 0.3);
      var BF = 392, bw = b[1]*1.4, bh = bw*im.naturalHeight/im.naturalWidth, rim = BF - bh*0.60;
      shadow(cx, BF, bw*0.6);
      T.spr(b[0], cx, BF + 4, {w:bw});
      var ty = 215, sy = 1; if(m.res > 0){ ty = m.ok ? 215 + (rim + h*0.55 - 215)*m.drop : 215 + Math.sin(m.drop*3.14)*(rim - 235); }
      var nat = T.IMG['nap-1'], natH = w*nat.naturalHeight/nat.naturalWidth;
      g.save(); if(m.res > 0 && m.ok){ g.beginPath(); g.rect(0, 0, VW, rim + bh*0.16); g.clip(); }
      T.toby('nap-1', cx, ty, 1, w/92, null, null, null, h/natH); g.restore();
      if((m.i < 2 || m.hint) && !(m.res > 0)){ g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2.5; g.setLineDash([7, 6]); var tw = b[1], th = 6600/tw; T.rr(cx - tw/2, 215 - th, tw, th, 16); g.stroke(); g.setLineDash([]); }
      g.fillStyle = 'rgba(30,18,10,.8)'; T.rr(cx - 160, 412, 320, 26, 13); g.fill(); g.fillStyle = '#ffb02e'; g.beginPath(); g.arc(cx - 150 + m.s*300, 425, 12, 0, 7); g.fill();
      T.text('tall', cx - 138, 425, 11, '#fff', 'left', false); T.text('long', cx + 138, 425, 11, '#fff', 'right', false);
      banner(m, T.pad ? 'LEFT / RIGHT changes his shape. Ⓐ to sit.' : T.touch ? 'Stick LEFT / RIGHT changes his shape. Tap SIT when he matches the box.' : 'LEFT / RIGHT changes his shape. SPACE to sit.', 'Box ' + Math.min(6, m.i + 1) + ' of 6');
      drawNote(m);
    }
  };

  // ===== 7. Bird TV: rhythm =====
  var BEATS = [4,6,8,10,12,13,14,16,18,19,20,22,23,24,26,27,28,28.5,29,30,32,33,34,34.5,35,36,38,38.5,39,40];
  M.birdtv = {
    labels:['CHATTER', 'CHATTER'],
    init:function(m){ m.bt = 0.6; m.birds = BEATS.map(function(b, i){ return {b:b, st:0, k:i % 3 === 1 ? 'c-bluejay' : 'c-cardinal'}; }); m.hits = 0; m.lastBeat = -1; m.chat = 0; m.fb = ''; m.fbT = 0; T.musicHold = true; },
    update:function(m, dt){
      var now = m.t, beat = Math.floor(now/m.bt);
      if(beat !== m.lastBeat){ m.lastBeat = beat; T.tone(beat % 4 === 0 ? 196 : 147, 0.09, 'triangle', 0.09); if(beat % 2 === 0) T.tone([392, 440, 494, 440][(beat/2) % 4], 0.25, 'sine', 0.04); }
      if(m.chat > 0) m.chat -= dt; if(m.fbT > 0) m.fbT -= dt;
      if(act()){ m.chat = 0.25; T.sfx('chat'); var best = null, bd = 9;
        m.birds.forEach(function(b){ if(b.st) return; var d = Math.abs(b.b*m.bt - now); if(d < bd){ bd = d; best = b; } });
        if(best && bd < 0.22){ best.st = 1; best.ht = now; m.hits++; m.fb = bd < 0.09 ? 'PERFECT!' : 'Good!'; m.fbT = 0.5; T.sfx('chirp'); } }
      m.birds.forEach(function(b){ if(!b.st && now - b.b*m.bt > 0.24){ b.st = 2; b.ht = now; } });
      if(now > (BEATS[BEATS.length - 1] + 3)*m.bt){ T.musicHold = false; m.win(m.hits >= 24 ? 3 : m.hits >= 14 ? 2 : 1, 'Toby chattered at ' + m.hits + ' of ' + BEATS.length + ' birds. Great episode.'); }
    },
    draw:function(m){
      var VW = V.VW, cx = VW/2, now = m.t, rx = cx - Math.min(90, VW*0.2), by = 176;
      T.bg('bg-yard', 0.55);
      g.strokeStyle = '#5a3a1e'; g.lineWidth = 9; g.beginPath(); g.moveTo(0, by + 6); g.quadraticCurveTo(cx, by - 4, VW, by + 8); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 4; g.beginPath(); g.arc(rx, by - 22, 30 + (1 - ((now/m.bt) % 1))*5, 0, 7); g.stroke();
      m.birds.forEach(function(b){ var dtm = b.b*m.bt - now, x = rx + dtm*170, y = by + 2 - Math.abs(Math.sin((dtm/m.bt)*3.14))*14, a = 1;
        if(b.st){ var e = now - b.ht; y -= e*160; x -= e*(b.st === 1 ? 40 : 110); a = Math.max(0, 1 - e*1.5); }
        if(x < -40 || x > VW + 50 || a <= 0) return; T.spr(b.k, x, y, {h:46}, false, a); });
      // the window Toby is watching through
      g.fillStyle = '#e9d6b4'; g.fillRect(0, 0, VW, 22); g.fillRect(0, 0, 18, 450); g.fillRect(VW - 18, 0, 18, 450); g.fillRect(cx - 5, 22, 10, 320);
      g.fillStyle = '#c9a36e'; g.fillRect(0, 336, VW, 16); g.fillStyle = '#8b6844'; g.fillRect(0, 352, VW, 98);
      g.strokeStyle = '#3a2415'; g.lineWidth = 3; g.strokeRect(18, 22, VW - 36, 314);
      T.toby('back', cx + 60, 452, 1, 2.1);
      if(m.chat > 0) T.spr('f-chatter', cx - 70, 440, {h:100});
      if(m.fbT > 0) T.text(m.fb, rx, by - 74, 20, '#ffe27a');
      banner(m, 'Tap when a bird hops into the ring!', 'Birds: ' + m.hits);
    }
  };

  // ===== 9. Laundry Mountain: a tall climb with the folding coming up behind =====
  var CLOTH = ['#BA0C2F', '#f2ead8', '#3f66a8', '#e6b422', '#A7B1B7', '#7a9a5a'];
  M.laundry = {
    labels:['JUMP', 'JUMP'],
    init:function(m){
      var cx = 0; m.pl = []; var x = 0;
      for(var i = 0; i < 24; i++){ x = clamp(x + (Math.random() < 0.5 ? -1 : 1)*rnd(60, 120), -130, 130); if(i === 0) x = 0; m.pl.push({x:x, y:380 - i*62, w:i === 23 ? 150 : rnd(84, 118), c:CLOTH[i % 6], tr:i > 1 && i < 23 && Math.random() < 0.45}); }
      m.top = m.pl[23]; m.x = 0; m.y = 380; m.vx = 0; m.vy = 0; m.on = m.pl[0]; m.dir = 1; m.fold = 560; m.bur = 0; m.burT = 0; m.cam = 0; m.walk = 0; m.fin = 0; m.treats = 0;
    },
    update:function(m, dt){
      if(m.fin > 0){ m.fin += dt; if(m.fin > 2.4) m.win(m.bur === 0 ? 3 : m.bur <= 2 ? 2 : 1, m.bur ? 'Summit reached! (Towel burritos: ' + m.bur + '.)' : 'Summit reached, and not folded even once!'); return; }
      if(m.burT > 0){ m.burT -= dt; if(m.burT <= 0){ var p = null; m.pl.forEach(function(q){ if(q.y < m.fold - 190 && (!p || q.y > p.y)) p = q; }); p = p || m.top; m.x = p.x; m.y = p.y; m.on = p; m.vy = 0; m.fold += 250; } return; }
      m.fold -= (15 + Math.min(14, m.t*0.12))*dt;
      var ax = Math.abs(I.ax) > 0.3 ? I.ax : 0, px = m.x, py = m.y; m.vx = ax*150; if(ax) m.dir = ax > 0 ? 1 : -1;
      m.x = clamp(m.x + m.vx*dt, -180, 180); if(ax && m.on) m.walk += dt*9;
      if((I.pJump || I.pPaw) && m.on){ m.vy = -480; m.on = null; T.sfx('jump'); }
      if(m.on){ if(Math.abs(m.x - m.on.x) > m.on.w/2 + 6){ m.on = null; m.vy = 0; } }
      if(!m.on){ m.vy = Math.min(700, m.vy + 1000*dt); m.y += m.vy*dt;
        if(m.vy > 0) for(var i = 0; i < m.pl.length; i++){ var q = m.pl[i]; if(Math.abs(m.x - q.x) < q.w/2 + 6 && py <= q.y + 2 && m.y >= q.y){ m.y = q.y; m.on = q; m.vy = 0; T.sfx('land'); if(q.tr){ q.tr = false; m.treats++; S.treats++; T.sfx('coin'); } break; } }
      }
      if(m.on === m.top){ m.fin = 0.01; T.sfx('win'); }
      if(m.y > m.fold){ m.bur++; m.burT = 1.4; T.sfx('flop'); note(m, 'Folded! Toby is a towel burrito.', 1.4); }
      var tc = Math.min(0, m.y - 270); m.cam += (tc - m.cam)*Math.min(1, dt*5);
    },
    draw:function(m){
      var VW = V.VW, cx = VW/2;
      T.bg('bg-laundry', 0.75, 0.5);
      g.save(); g.translate(cx, -m.cam);
      m.pl.forEach(function(q, i){ if(q.y > m.fold + 20) return; g.fillStyle = q.c; g.strokeStyle = '#3a2415'; g.lineWidth = 2.5; T.rr(q.x - q.w/2, q.y, q.w, 22, 10); g.fill(); g.stroke();
        g.strokeStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.moveTo(q.x - q.w/2 + 10, q.y + 11); g.lineTo(q.x + q.w/2 - 10, q.y + 11); g.stroke();
        if(q.tr) T.spr('t-treat', q.x, q.y - 4, {w:22}); });
      T.spr('n-basket', m.top.x, m.top.y - 16, {w:110}); T.text('▲ the warm summit', m.top.x, m.top.y - 110, 14, '#ffe27a');
      if(m.burT > 0){ g.fillStyle = '#f2ead8'; g.strokeStyle = '#3a2415'; g.lineWidth = 3; T.rr(m.x - 40, m.fold - 40, 80, 34, 16); g.fill(); g.stroke(); g.fillStyle = '#BA0C2F'; g.fillRect(m.x - 14, m.fold - 40, 8, 34); T.spr('face-wide', m.x + 44, m.fold - 4, {h:40}); }
      else if(m.fin > 0) T.toby(m.fin < 0.5 ? 'nap-0' : (Math.floor(m.fin*1.2) % 2 ? 'nap-3' : 'nap-2'), m.top.x, m.top.y - 50, 1, 0.9);
      else T.toby(!m.on ? 'leap' : (Math.abs(m.vx) > 1 ? 'walk-' + (Math.floor(m.walk) % 4) : 'stand'), m.x, m.y + 3, m.dir, 0.82);
      // the folded pile coming up
      var fy = m.fold; for(var r = 0; r < 14; r++){ g.fillStyle = CLOTH[r % 6]; g.strokeStyle = '#3a2415'; g.lineWidth = 2; T.rr(-VW/2 - 10, fy + r*22, VW + 20, 22, 8); g.fill(); g.stroke(); }
      T.text('~ folded ~', 0, fy + 11, 13, '#3a2415', 'center', false);
      g.restore();
      banner(m, 'Climb to the top! Jump from pile to pile.', 'Height: ' + Math.max(0, Math.round((380 - m.y)/62)) + ' of 23');
      drawNote(m);
    }
  };

  // ===== 10. Keyboard Cat: remember the buttons =====
  var PADC = ['#BA0C2F', '#A7B1B7', '#e6b422', '#3f66a8'], PADN = [523, 392, 659, 330], PADP = [[0, -62], [-70, 0], [70, 0], [0, 62]];
  M.keyboard = {
    labels:['—', '—'],
    init:function(m){ m.round = 0; m.miss = 0; this.next(m); },
    next:function(m){ m.len = [2, 3, 4, 5, 6][m.round]; m.seq = []; for(var i = 0; i < m.len; i++){ var n; do n = Math.floor(Math.random()*4); while(i && n === m.seq[i - 1] && Math.random() < 0.6); m.seq.push(n); } m.ph = 'show'; m.k = -1; m.tm = 1.0; m.lit = -1; m.litT = 0; m.pos = 0; },
    update:function(m, dt){
      var cx = V.VW/2, cy = 300; if(m.litT > 0){ m.litT -= dt; if(m.litT <= 0) m.lit = -1; }
      if(m.ph === 'show'){ m.tm -= dt; if(m.tm <= 0){ m.k++; if(m.k >= m.len){ m.ph = 'input'; m.pos = 0; T.flush(); } else { m.lit = m.seq[m.k]; m.litT = 0.38; m.tm = 0.6; T.tone(PADN[m.lit], 0.3, 'square', 0.1); } } return; }
      if(m.ph === 'ok' || m.ph === 'bad'){ m.tm -= dt; if(m.tm <= 0){ if(m.ph === 'ok'){ m.round++; if(m.round >= 5){ m.win(m.miss <= 1 ? 3 : m.miss <= 4 ? 2 : 1, 'Five perfect walks across the buttons. Caleb lost the boss fight. Claire got paw prints.'); return; } this.next(m); } else { m.ph = 'show'; m.k = -1; m.tm = 0.5; } } return; }
      var hit = -1; if(I.pUp) hit = 0; if(I.pL) hit = 1; if(I.pR) hit = 2; if(I.pDown) hit = 3;
      I.taps.forEach(function(p){ for(var i = 0; i < 4; i++) if(Math.hypot(p.x - cx - PADP[i][0], p.y - cy - PADP[i][1]) < 40) hit = i; });
      if(hit >= 0){ m.lit = hit; m.litT = 0.25; m.tx = hit;
        if(hit === m.seq[m.pos]){ T.tone(PADN[hit], 0.25, 'square', 0.1); m.pos++; if(m.pos >= m.len){ m.ph = 'ok'; m.tm = 1.5; T.sfx('yay'); } }
        else { m.miss++; m.ph = 'bad'; m.tm = 1.4; T.sfx('no'); note(m, 'Oops, wrong button. Watch again!', 1.3); } }
    },
    draw:function(m){
      var VW = V.VW, cx = VW/2, cy = 300, art = m.round >= 3;
      T.bg('bg-kids', art ? 0.9 : 0.45, 0.4);
      // the little screen
      g.fillStyle = '#1b2440'; g.strokeStyle = '#3a2415'; g.lineWidth = 4; T.rr(cx - 105, 62, 210, 100, 10); g.fill(); g.stroke();
      if(art){ g.fillStyle = '#fffaf0'; T.rr(cx - 95, 70, 190, 84, 6); g.fill(); var cols = ['#e6b422', '#7fd26a', '#ff8a5a', '#7fc7ff'];
        for(var i = 0; i < 4; i++){ g.fillStyle = cols[i]; g.beginPath(); g.arc(cx - 60 + i*40, 112, 18, 3.14, 0); g.fill(); }
        var n = (m.round - 3)*6 + (m.ph === 'input' || m.ph === 'ok' ? m.pos : 0); for(i = 0; i < n; i++){ T.text('🐾', cx - 80 + (i*37 % 160), 86 + (i*23 % 56), 14, '#b8480a', 'center', false); }
      } else { T.text(m.ph === 'ok' ? 'PAUSED ?!' : 'BOSS FIGHT', cx, 82, 13, m.ph === 'ok' ? '#ff5a3a' : '#9fd0ff', 'center', false);
        bar(cx - 80, 98, 160, 10, 1 - (m.round + (m.ph === 'input' ? m.pos/m.len : 0))/3.2, '#ff5a3a', '#0c1226'); T.text(m.ph === 'ok' ? 'Toby is on the controller' : 'Caleb is winning...', cx, 132, 12, '#fff', 'center', false); }
      if(VW > 520) T.spr(art ? 'p-claire' : 'p-caleb', cx + 210, FL + 4, {h:190});
      if(m.ph === 'ok') T.bubble(art ? 'TOBY! My painting!' : 'TOBY! I was about to win!', cx + (VW > 520 ? 200 : 70), 215, 180);
      for(i = 0; i < 4; i++){ var px = cx + PADP[i][0], py = cy + PADP[i][1], lit = m.lit === i;
        g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(px, py + 5, 34, 0, 7); g.fill();
        g.fillStyle = PADC[i]; g.globalAlpha = lit ? 1 : 0.55; g.beginPath(); g.arc(px, py, 34, 0, 7); g.fill(); g.globalAlpha = 1; g.strokeStyle = lit ? '#fff' : '#3a2415'; g.lineWidth = lit ? 6 : 3; g.stroke();
        T.text(['▲', '◀', '▶', '▼'][i], px, py, 20, lit ? '#fff' : 'rgba(255,255,255,.6)', 'center', false); }
      if(m.ph === 'input' && m.tx != null && m.lit >= 0) T.toby('walk-1', cx + PADP[m.lit][0], cy + PADP[m.lit][1] + 10, 1, 0.55);
      banner(m, m.ph === 'show' ? 'Watch the buttons...' : m.ph === 'input' ? 'Your turn! Walk on them in the same order.' : m.ph === 'ok' ? 'Purr-fect!' : 'Watch again...', (art ? "Claire's art table" : "Caleb's controller") + '   Round ' + Math.min(5, m.round + 1) + ' of 5');
      drawNote(m);
    }
  };

  // ===== 11. Game Day: steal the seat, then catch the snacks =====
  M.gameday = {
    labels:['JUMP', 'JUMP'],
    init:function(m){ m.ph = 'seat'; m.ev = null; m.tm = 2; m.fails = 0; m.up = 0; m.bounce = 0; m.x = 0; m.got = 0; m.bonk = 0; m.diz = 0; m.drops = []; m.sp = 0; m.hop = 0; m.walk = 0; m.dir = 1; },
    update:function(m, dt){
      if(m.ph === 'seat'){
        if(m.bounce > 0) m.bounce -= dt;
        if(m.hop > 0){ m.hop += dt*1.8; if(m.hop >= 1){ m.ph = 'snack'; m.tm = 1.5; T.setLabels('—', '—'); note(m, 'The seat is TOBY\'S now. Catch the popcorn!', 1.8); } return; }
        m.tm -= dt;
        if(!m.ev){ if(m.tm <= 0){ m.ev = {real:Math.random() < 0.6 || m.fakes >= 2, st:0, t:0.7}; if(!m.ev.real) m.fakes = (m.fakes || 0) + 1; T.sfx('tick'); } }
        else { m.ev.t -= dt;
          if(m.ev.st === 0 && m.ev.t <= 0){ m.ev.st = 1; m.ev.t = m.ev.real ? 1.7 : 0.8; T.sfx(m.ev.real ? 'yay' : 'no'); }
          else if(m.ev.st === 1 && m.ev.t <= 0){ m.ev = null; m.tm = rnd(1.4, 2.6); } }
        m.up += (((m.ev && m.ev.st === 1) ? (m.ev.real ? 1 : 0.25) : 0) - m.up)*Math.min(1, dt*12);
        if(act() && m.bounce <= 0){ if(m.ev && m.ev.st === 1 && m.ev.real){ m.hop = 0.01; T.sfx('jump'); } else { m.fails++; m.bounce = 0.9; T.sfx('flop'); note(m, 'Not yet! Wait until he jumps UP.', 1.1); } }
      } else {
        if(m.got >= 15){ m.tm -= dt; if(m.tm < -1.5) m.win(m.fails + m.bonk <= 1 ? 3 : m.fails + m.bonk <= 5 ? 2 : 1, 'Seat stolen. Fifteen popcorns eaten. Best game day ever.'); return; }
        if(m.diz > 0) m.diz -= dt; else { var ax = Math.abs(I.ax) > 0.3 ? I.ax : 0; m.x = clamp(m.x + ax*210*dt, -175, 175); if(ax){ m.dir = ax > 0 ? 1 : -1; m.walk += dt*10; } }
        I.taps.forEach(function(p){ m.tx = p.x - V.VW/2; }); if(m.tx != null && !T.touch){ }
        m.sp -= dt; if(m.sp <= 0){ m.sp = rnd(0.35, 0.7); m.drops.push({x:rnd(-170, 170), y:90, vy:rnd(110, 160), pil:Math.random() < 0.16}); }
        for(var i = m.drops.length - 1; i >= 0; i--){ var d = m.drops[i]; d.y += d.vy*dt;
          if(d.y > 335 && d.y < 395 && Math.abs(d.x - m.x) < 34 && m.diz <= 0){ m.drops.splice(i, 1); if(d.pil){ m.bonk++; m.diz = 0.8; T.sfx('land'); note(m, 'Bonk! A pillow. So soft.', 0.8); } else { m.got++; T.sfx('pop'); if(m.got >= 15){ m.tm = 0; T.sfx('yay'); } } }
          else if(d.y > FL) m.drops.splice(i, 1); }
      }
    },
    chair:function(cx, back){ g.strokeStyle = '#3a2415'; g.lineWidth = 3;
      if(back){ g.fillStyle = '#9a0a27'; T.rr(cx - 62, FL - 150, 124, 120, 22); g.fill(); g.stroke(); }
      else { g.fillStyle = '#BA0C2F'; T.rr(cx - 78, FL - 92, 30, 86, 12); g.fill(); g.stroke(); T.rr(cx + 48, FL - 92, 30, 86, 12); g.fill(); g.stroke(); T.rr(cx - 52, FL - 62, 104, 58, 10); g.fill(); g.stroke(); g.fillStyle = '#A7B1B7'; g.fillRect(cx - 50, FL - 40, 100, 8); } },
    draw:function(m){
      var VW = V.VW, cx = VW/2, chx = cx + 50, i;
      T.bg('bg-living', 0.05, 0.25);
      g.fillStyle = 'rgba(120,200,255,' + (0.10 + 0.05*Math.sin(m.t*9)) + ')'; g.fillRect(0, 0, VW, 450);
      if(m.ph === 'seat'){
        this.chair(chx, true);
        if(m.hop > 0){ T.spr('p-gideon', chx - 110, FL + 4 - Math.abs(Math.sin(m.t*10))*14, {h:205}); }
        else { g.save(); g.beginPath(); g.rect(0, 0, VW, FL - 58 + m.up*60); g.clip(); T.spr('p-gideon', chx, FL + 58 - m.up*74 - (m.up > 0.6 ? Math.abs(Math.sin(m.t*12))*10 : 0), {h:205}); g.restore(); }
        this.chair(chx, false);
        var tx = cx - 120, ty = FL;
        if(m.hop > 0){ var k = Math.min(1, m.hop); T.toby(k < 1 ? 'leap' : 'sit', tx + (chx - tx)*k, FL - 60*k - Math.sin(k*3.14)*70, 1, 1); }
        else T.toby(m.bounce > 0 ? 'flop' : 'wiggle', tx, ty + 3, 1, 1);
        if(m.ev && m.ev.st === 0) T.text('The crowd is getting loud...', cx, 150, 16, '#fff');
        if(m.ev && m.ev.st === 1) T.text(m.ev.real ? 'TOUCHDOWN!!!' : '...incomplete.', cx, 150, m.ev.real ? 30 : 18, m.ev.real ? '#ffe27a' : '#ddd');
        banner(m, 'When Gideon jumps UP to cheer, tap to steal his seat!', 'Step 1 of 2: the seat');
      } else {
        this.chair(chx + 60, true); this.chair(chx + 60, false);
        T.spr('p-gideon', cx - 150, FL + 4 - Math.abs(Math.sin(m.t*8))*8, {h:205});
        m.drops.forEach(function(d){ if(d.pil){ g.fillStyle = '#A7B1B7'; g.strokeStyle = '#3a2415'; g.lineWidth = 2.5; T.rr(d.x + cx - 20, d.y - 16, 40, 32, 9); g.fill(); g.stroke(); g.fillStyle = '#BA0C2F'; g.fillRect(d.x + cx - 20, d.y - 4, 40, 8); }
          else { g.fillStyle = '#fff6d0'; g.strokeStyle = '#8a6a2a'; g.lineWidth = 1.5; [[0, 0, 7], [6, -4, 6], [-6, -3, 6], [1, -8, 5]].forEach(function(o){ g.beginPath(); g.arc(d.x + cx + o[0], d.y + o[1], o[2], 0, 7); g.fill(); g.stroke(); }); } });
        shadow(cx + m.x, FL, 30);
        if(m.diz > 0){ T.toby('flop', cx + m.x, FL + 3, m.dir, 0.9); T.text('✦ ✦', cx + m.x, FL - 70, 16, '#ffe27a'); }
        else T.toby(Math.abs(I.ax) > 0.3 ? 'walk-' + (Math.floor(m.walk) % 4) : 'bat', cx + m.x, FL + 3, m.dir, 1);
        banner(m, 'Catch the popcorn! Dodge the flying pillows.', 'Step 2 of 2: snacks  ' + m.got + ' of 15');
      }
      drawNote(m);
    }
  };

  // ===== balance (part of 12): lean left and right on the fence top =====
  M.balance = {
    labels:['LEAN ▶', '◀ LEAN'],
    init:function(m){ m.th = 0; m.om = 0; m.prog = 0; m.falls = 0; m.gust = 0; m.gt = 1; m.down = 0; m.sq = 5; },
    update:function(m, dt){
      if(m.down > 0){ m.down -= dt; return; }
      var ax = Math.abs(I.ax) > 0.25 ? I.ax : 0; if(I.jump) ax = 1; if(I.paw) ax = -1;
      m.gt -= dt; if(m.gt <= 0){ m.gt = rnd(0.8, 1.6); m.gust = rnd(-1.5, 1.5); }
      m.sq -= dt; if(m.sq <= 0){ m.sq = rnd(4, 6); m.om += (Math.random() < 0.5 ? -1 : 1)*0.9; T.sfx('squeak'); note(m, 'A squirrel shook the fence!', 0.9); }
      m.om += (m.th*2.6 + m.gust + ax*5.2)*dt; m.om *= Math.pow(0.35, dt); m.th += m.om*dt;
      m.prog += 8.5*dt;
      if(Math.abs(m.th) > 1){ m.falls++; m.down = 1.1; m.th = 0; m.om = 0; m.prog = Math.max(0, m.prog - 8); T.sfx('flop'); note(m, 'Whoops! Hopped down. Back up we go.', 1.1); }
      if(m.prog >= 100) m.win(m.falls <= 1 ? 3 : m.falls <= 4 ? 2 : 1);
    },
    draw:function(m){
      var VW = V.VW, cx = VW/2, fy = 262, off = (m.prog*6) % 40;
      T.bg('bg-yard', clamp(0.2 + m.prog/170, 0, 1));
      g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, fy + 20, VW, 190);
      for(var x = -off - 40; x < VW + 40; x += 40){ g.fillStyle = '#c98a4a'; g.strokeStyle = '#3a2415'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x + 3, 450); g.lineTo(x + 3, fy + 12); g.lineTo(x + 20, fy); g.lineTo(x + 37, fy + 12); g.lineTo(x + 37, 450); g.closePath(); g.fill(); g.stroke(); }
      g.fillStyle = '#a56a30'; g.fillRect(0, fy + 44, VW, 14); g.strokeRect(-5, fy + 44, VW + 10, 14);
      if(m.down > 0) T.toby('land', cx, fy + 150, 1, 1);
      else { g.save(); g.translate(cx, fy + 4); g.rotate(m.th*0.5); T.toby('balance', 0, 0, 1, 1.15); g.restore(); }
      if(m.sq < 0.9 || m.sq > 5.2) T.spr('c-squirrel', cx + 150, fy + 4, {h:60});
      g.fillStyle = 'rgba(30,18,10,.8)'; T.rr(cx - 130, 78, 260, 20, 10); g.fill(); g.fillStyle = '#7fd26a'; T.rr(cx - 50, 80, 100, 16, 8); g.fill();
      g.fillStyle = Math.abs(m.th) > 0.65 ? '#ff5a3a' : '#fff'; g.beginPath(); g.arc(cx + m.th*125, 88, 11, 0, 7); g.fill(); g.strokeStyle = '#3a2415'; g.lineWidth = 2; g.stroke();
      if(Math.abs(m.th) > 0.35) T.text(m.th > 0 ? '◀ lean left!' : 'lean right! ▶', cx, 122, 18, '#ffe27a');
      banner(m, T.pad ? 'Keep Toby steady! Push the stick the other way when he tips.' : 'Keep Toby steady! Lean the other way when he tips.', 'Fence: ' + Math.round(m.prog) + '%');
      drawNote(m);
    }
  };

  // ===== stare-down (part of 13): hold the stare, blink at the right time, bat the butterfly =====
  M.stare = {
    labels:['STARE', 'PAW'],
    init:function(m){ m.dog = 100; m.dry = 0; m.blinks = 0; m.bf = null; m.nb = 4; m.sn = 0; m.end = 0; },
    update:function(m, dt){
      if(m.end > 0){ m.end += dt; if(m.end > 2.6) m.win(m.blinks <= 1 ? 3 : m.blinks <= 4 ? 2 : 1); return; }
      if(m.sn > 0){ m.sn -= dt; return; }
      var hold = I.jump || I.stare;
      if(hold){ m.dog -= 13*dt; m.dry += 24*dt; if(m.dry >= 100){ m.dry = 0; m.blinks++; m.dog = Math.min(100, m.dog + 14); m.sn = 0.9; T.sfx('no'); note(m, 'Toby blinked! Let go for a second to rest his eyes.', 1.4); } }
      else { m.dry = Math.max(0, m.dry - 130*dt); m.dog = Math.min(100, m.dog + 2.5*dt); }
      m.nb -= dt; if(!m.bf && m.nb <= 0){ m.bf = {t:0}; T.sfx('chirp'); }
      if(m.bf){ m.bf.t += dt/1.7; if(I.pPaw && !m.bf.gone){ m.bf.gone = 1; T.sfx('pop'); note(m, 'Boop! Shoo, butterfly.', 0.7); }
        if(m.bf.gone){ m.bf.gone += dt; if(m.bf.gone > 1.6){ m.bf = null; m.nb = rnd(2.5, 4.5); } }
        else if(m.bf.t >= 1){ m.bf = null; m.nb = rnd(2.5, 4.5); m.blinks++; m.dog = Math.min(100, m.dog + 16); m.sn = 1; T.sfx('flop'); note(m, 'ACHOO! The butterfly tickled his nose.', 1.3); } }
      if(m.dog <= 0){ m.dog = 0; m.end = 0.01; T.sfx('bark'); T.sfx('win'); }
    },
    draw:function(m){
      var VW = V.VW, cx = VW/2, hold = (I.jump || I.stare) && !m.end && m.sn <= 0, dx = cx + Math.min(120, VW*0.28), tx = cx - Math.min(120, VW*0.28);
      T.bg('bg-street', 0.8, 0.12);
      T.spr('c-dog', dx, FL - 10 + (m.end > 0 ? 40 : 0), {h:200 - (m.end > 0 ? 30 : 0)}, false, null, m.end > 0 ? 0 : Math.sin(m.t*6)*0.02*(m.dog/100));
      shadow(tx, FL - 12, 40); T.toby(m.sn > 0 ? 'flop' : 'sit', tx, FL - 10, 1, 1.5);
      if(hold){ T.spr('face-stare', tx + 6, FL - 150, {h:96}); g.strokeStyle = 'rgba(255,240,150,.8)'; g.lineWidth = 4; g.setLineDash([8, 9]); g.lineDashOffset = -m.t*60;
        [-14, 6].forEach(function(o){ g.beginPath(); g.moveTo(tx + 50, FL - 200 + o); g.lineTo(dx - 60, FL - 160 + o); g.stroke(); }); g.setLineDash([]); }
      if(m.bf){ var k = m.bf.t, bx = tx + 200 - k*170, by = FL - 260 + k*70 + Math.sin(m.t*9)*10; if(m.bf.gone){ bx += m.bf.gone*160; by -= m.bf.gone*140; }
        T.spr('c-butterfly', bx, by, {h:34}); if(!m.bf.gone) T.text(T.pad ? 'press Ⓧ!' : T.touch ? 'tap PAW!' : 'press X!', bx, by - 46, 14, '#ffe27a'); }
      if(m.end > 0){ T.text('The dog looks away. TOBY WINS.', cx, 130, 20, '#ffe27a'); T.text('♥', dx - 30, FL - 190 - m.end*10, 24, '#ff5a7a', 'center', '#fff'); }
      T.text('Dog', cx - 118, 74, 12, '#fff', 'right'); bar(cx - 110, 68, 220, 12, m.dog/100, '#d9a04a');
      T.text('Eyes', cx - 118, 94, 12, '#fff', 'right'); bar(cx - 110, 88, 220, 12, m.dry/100, m.dry > 70 ? '#ff5a3a' : '#7fc7ff');
      banner(m, 'Hold ' + (T.pad ? 'Ⓐ to STARE' : T.touch ? 'STARE' : 'SPACE to STARE') + '. Let go to blink before your eyes dry out!');
      drawNote(m);
    }
  };

  // ===== the ending =====
  M.ending = {
    labels:['—', '—'],
    init:function(m){ m.line = 0; T.musicHold = false; },
    update:function(m, dt){ var n = Math.floor(m.t/4.2); if(n !== m.line){ m.line = n; T.sfx('purr'); } if(m.t > 22 || (m.t > 17 && act())) m.win(3, 'Toby is very old, very wise, and very, very loved. The house is still his to run: go anywhere, any time.'); },
    draw:function(m){
      var VW = V.VW, cx = VW/2, big = Math.min(1, VW/620);
      T.bg('bg-living', 0.5, 0.18);
      var fam = [['gideon', -215, 200], ['erica', -120, 186], ['claire', 125, 178], ['caleb', 205, 164], ['corbin', 60, 142]];
      // on a phone held sideways the stick and buttons sit over both ends of the picture: pull the group in between them
      var tight = T.touch && !V.portrait, sq = tight ? Math.min(0.86, (VW - 420)/(483*big)) : 1, off = tight ? -32*big : 0;
      fam.forEach(function(f, i){ T.spr('p-' + f[0], cx + off + f[1]*big*sq, FL + 6 + Math.sin(m.t*1.5 + i)*1.5, {h:f[2]*big}); });
      T.spr('uc-stand', cx + off + 268*big*sq, FL + 6 + Math.sin(m.t*1.5 + 5)*1.5, {h:188*big}, true);     // Uncle Courtnee came to the party too
      var b = Math.sin(m.t*1.4)*1.5; T.toby(Math.floor(m.t*0.8) % 2 ? 'nap-3' : 'nap-2', cx - 30*big, FL - 104*big + b*0 , 1, 1.1*big, {head:'partyhat', neck:S.wear.neck, body:''});
      for(var i = 0; i < 9; i++){ var hx = cx + Math.sin(i*2.1 + m.t*0.3)*VW*0.4, hy = 420 - ((m.t*26 + i*53) % 420); g.globalAlpha = 0.8; T.text('♥', hx, hy, 14 + (i % 3)*4, i % 2 ? '#ff5a7a' : '#ffd23a', 'center', '#fff'); g.globalAlpha = 1; }
      var lines = ['Best. Cat. Ever.', 'Toby is very old, very wise, and completely in charge.', 'He has napped in every sunbeam and knocked over every cup.', 'And he is very, very loved.', 'The End.  (Toby still has a house to run.)'];
      var n = Math.min(lines.length - 1, Math.floor(m.t/4.2)), a = Math.min(1, (m.t - n*4.2)*1.5);
      g.globalAlpha = a; g.fillStyle = 'rgba(40,24,12,.7)'; T.rr(20, 28, VW - 40, 66, 14); g.fill(); T.wrap(lines[n], cx, lines[n].length > 30 && VW < 520 ? 48 : 60, n === 0 ? 26 : 17, VW - 60, '#ffe9b0', false); g.globalAlpha = 1;
      if(m.t > 17) T.text(T.pad ? 'press Ⓐ to keep being a cat' : 'tap to keep being a cat', cx, 436, 13, '#fff');
    }
  };

  // ================= jobs that happen out in the open world =================
  var Q = T.QUESTS = {};
  function st(room, px){ return W.rx(room, px); }

  // ----- 3. The Red Dot -----
  Q.reddot = function(){
    var spots = [['stairs', 700], ['stairs', 735, 578], ['living', 300], ['living', 800, 638], ['living', 840, 590], ['living', 1570, 645], ['kitchen', 300], ['kitchen', 850, 630], ['kitchen', 1500], ['laundry', 500], ['laundry', 800, 440], ['laundry', 1320]];
    var i = 0, time = 0, zip = 0, from = null, pos = null;
    function P(k){ var s = spots[k]; return {x:st(s[0], s[1]), y:(s[2] ? W.ry(s[0], s[2]) : W.rf(s[0])) - 10}; }
    W.place('stairs', 520); pos = P(0);
    return { pts:function(){ return [pos]; }, hud:function(){ return 'Red dot pats: ' + i + ' of ' + spots.length + '   ' + Math.floor(time) + 's'; },
      update:function(dt){ time += dt; var t = W.t;
        if(zip > 0){ zip -= dt*2.5; return; }
        var dx = pos.x + Math.sin(time*5)*8, dy = pos.y + Math.cos(time*7)*4;
        if(t.strip === 'down' && Math.abs(t.x - dx) < 30 && Math.abs((t.y - 20) - dy) < 46){ i++; T.sfx('pop'); W.pop(dx, dy - 20, i >= spots.length ? 'GOT IT!' : 'Pat!', '#ff5a5a'); t.batT = 0.25; t.pushing = false;
          if(i >= spots.length){ W.questDone(time < 80 ? 3 : time < 140 ? 2 : 1, 'Toby patted the red dot ' + spots.length + ' times in ' + Math.floor(time) + ' seconds. One day he will catch it for real.'); return; }
          from = pos; pos = P(i); zip = 1; } },
      drawWorld:function(cam, VW){ var x = pos.x + Math.sin(time*5)*8, y = pos.y + Math.cos(time*7)*4; if(zip > 0){ var k = 1 - zip; x = from.x + (pos.x - from.x)*k; y = from.y + (pos.y - from.y)*k; }
        if(W.t.strip !== 'down') return;
        g.fillStyle = 'rgba(255,40,40,.25)'; g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); g.fillStyle = '#ff2a2a'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.fillStyle = '#ffd0d0'; g.beginPath(); g.arc(x - 1.5, y - 1.5, 2, 0, 7); g.fill();
        if(x < cam + 10 || x > cam + VW - 10){ var r = x > cam + VW/2; T.text(r ? '●▶' : '◀●', r ? cam + VW - 30 : cam + 30, 225, 22, '#ff4a4a'); } } };
  };

  // ----- 8. The Vacuum Monster -----
  Q.vacuum = function(){
    var L = W.ROOM.living.ox, K = W.ROOM.kitchen.ox, vac = {x:L + 500, dir:1, tm:4}, spooks = 0, safeX = L + 40, off = false, offT = 0, plug = {x:K + 1700*F, y:W.rf('kitchen')}, fl = W.rf('living');
    var hides = [[L + 588*F, L + 1030*F], [K + 525*F, K + 1180*F]];
    W.place('living', 60); W.noNap = true;
    function hidden(t){ if(t.y < fl - 44) return 2; for(var i = 0; i < hides.length; i++) if(t.x > hides[i][0] + 10 && t.x < hides[i][1] - 10) return 1; if(t.x < L + 110) return 3; return 0; }
    return { pts:function(){ return [plug]; }, hud:function(){ return off ? 'The monster is defeated!' : 'Pull the plug in the kitchen! Hide under tables or get up high.'; },
      end:function(){ W.noNap = false; },
      onBat:function(){ var t = W.t; if(!off && Math.abs(t.x - plug.x) < 46 && t.strip === 'down'){ off = true; T.sfx('knock'); T.sfx('win'); W.toast('Toby pulled the plug. Toby 1, Vacuum 0.', 3); } },
      update:function(dt){ var t = W.t;
        if(off){ offT += dt; if(offT > 2.5) W.questDone(spooks === 0 ? 3 : spooks <= 3 ? 2 : 1, 'The Vacuum Monster is unplugged and harmless. Spooked ' + spooks + ' time' + (spooks === 1 ? '' : 's') + '.'); return; }
        vac.x += vac.dir*82*dt; vac.tm -= dt;
        if(vac.x > K + 1500*F){ vac.dir = -1; vac.tm = rnd(3, 6); } else if(vac.x < L + 330*F){ vac.dir = 1; vac.tm = rnd(3, 6); } else if(vac.tm <= 0){ vac.dir *= -1; vac.tm = rnd(3, 6); }
        if(Math.random() < dt*1.2) T.sfx('vac');
        var h = hidden(t); if(h && t.on){ safeX = t.x; }
        var d = t.x - vac.x;
        if(!h && t.strip === 'down' && t.state !== 'flop' && ((d*vac.dir > 0 && Math.abs(d) < 215) || Math.abs(d) < 40)){ spooks++; T.sfx('vac'); W.toast('EEK! It saw you! Hide under a table or get up high.', 3); t.x = safeX < L + 110 ? L + 40 : safeX; t.y = fl; t.on = 'floor'; W.flop(); W.puff(t.x, t.y - 20, 8); } },
      drawWorld:function(cam, VW){ var t = W.t; if(t.strip !== 'down') return;
        hides.forEach(function(hh){ var mx = (hh[0] + hh[1])/2; g.globalAlpha = 0.75; T.text('hide here', mx, fl - 28, 13, '#fff'); g.globalAlpha = 1; });
        var h = hidden(t); if(h === 1) T.text('hidden', t.x, t.y - 100, 13, '#9fffa0'); else if(h === 2) T.text('safe up high', t.x, t.y - 100, 13, '#9fffa0');
        T.text('🔌', plug.x, plug.y - 56 + Math.sin(W.time*4)*4, 26, '#fff', 'center', false); T.text(off ? '' : 'the plug', plug.x, plug.y - 84, 13, '#ffe27a');
        g.strokeStyle = '#222'; g.lineWidth = 3; g.beginPath(); g.moveTo(plug.x + 10, plug.y - 40); g.lineTo(plug.x + 10, plug.y - 4); if(!off) g.lineTo(vac.x, plug.y - 4); g.stroke();
        if(off){ T.spr('v-off', vac.x, fl + 4, {h:150}); return; }
        g.fillStyle = 'rgba(255,220,80,.22)'; g.beginPath(); g.moveTo(vac.x + vac.dir*20, fl - 50); g.lineTo(vac.x + vac.dir*215, fl - 110); g.lineTo(vac.x + vac.dir*215, fl); g.closePath(); g.fill();
        T.spr('v-monster', vac.x + (T.reduced ? 0 : Math.sin(W.time*40)), fl + 4, {h:150}, vac.dir > 0); } };
  };

  // ----- 12. The Great Outdoors -----
  Q.outdoors = function(){
    var Y = W.ROOM.yard.ox, fl = W.rf('yard'), step = 0, bf = [], got = 0, stars = 3, time = 0;
    W.place('yard', 1300);
    function spawn(){ bf = []; for(var i = 0; i < 5; i++) bf.push({x:Y + 520 + i*70, bx:Y + 480 + i*75, ph:i*1.3, y:0, gone:0}); }
    function boop(t){ bf.forEach(function(b){ if(!b.gone && Math.abs(b.x - t.x) < 44 && b.y > t.y - 115 && b.y < t.y + 5){ b.gone = 0.01; got++; T.sfx('pop'); T.sfx('chirp'); W.pop(b.x, b.y - 20, 'Boop! ' + got + ' of 5', '#ffb02e'); } }); }
    return { pts:function(){ return bf; }, hud:function(){ return step === 0 ? 'Climb the big tree (hold UP at the trunk), then step right into the tree house.' : step === 1 ? 'Now balance along the fence!' : 'Boop the butterflies: ' + got + ' of 5  (jump at them!)'; },
      onBat:function(){ if(step === 2) boop(W.t); },
      update:function(dt){ var t = W.t; time += dt;
        if(step === 0 && t.strip === 'down' && t.on && t.on !== 'floor' && t.y < 200*F && t.x > Y + 450*F && t.x < Y + 770*F){ step = 1; T.sfx('yay'); W.toast('The tree house! What a view. Now for the fence...', 2.5);
          setTimeout(function(){ T.subMini('balance', function(s){ stars = s; step = 2; spawn(); W.place('yard', 900); W.toast('Fence walked! Now boop five butterflies.', 3); }); }, 1800); }
        if(step === 2){ bf.forEach(function(b){ b.ph += dt; if(b.gone){ b.gone += dt; b.y -= 130*dt; b.x += 60*dt; } else { b.x = b.bx + Math.sin(b.ph*0.8)*110; b.y = fl - 62 - Math.abs(Math.sin(b.ph*1.7))*46; } });
          if(t.state === 'air') boop(t);
          if(got >= 5){ step = 3; setTimeout(function(){ W.questDone(stars, 'Tree climbed, fence walked, five butterflies booped. A full day outdoors, then straight back to the couch.'); }, 1200); } } },
      drawWorld:function(){ if(W.t.strip !== 'down') return;
        if(step === 0){ T.text('▲', Y + 390*F, fl - 120 + Math.sin(W.time*4)*5, 26, '#ffe27a'); T.text('★', Y + 645*F, 185*F - 50, 26, '#ffe27a'); }
        bf.forEach(function(b){ if(b.gone > 1.5) return; T.spr('c-butterfly', b.x, b.y + 12, {h:28}, Math.cos(b.ph*0.8) > 0, b.gone ? Math.max(0, 1 - b.gone) : 1); }); } };
  };

  // ----- 13. Neighborhood Watch -----
  Q.watch = function(){
    var X = W.ROOM.street.ox, step = 0, stars = 3, got = 0;
    var pts = [[355, 268], [1135, 322], [1715, 288], [180, 262], [340, 140]].map(function(p){ return {x:X + p[0]*F, y:p[1]*F - 24, got:false}; });
    W.place('street', 1250);
    setTimeout(function(){ T.subMini('stare', function(s){ stars = s; step = 1; W.place('street', 760); W.toast('The street is safe. Now tour the rooftops: find 5 stars!', 3.5); }); }, 900);
    return { pts:function(){ return pts; }, hud:function(){ return step === 0 ? 'Stare down the neighbor dog!' : 'Rooftop tour: ' + got + ' of 5 stars. Start from a mailbox or the tree.'; },
      update:function(dt){ var t = W.t; if(step !== 1 || t.strip !== 'down') return;
        pts.forEach(function(p){ if(!p.got && Math.abs(p.x - t.x) < 28 && Math.abs(p.y - (t.y - 24)) < 44){ p.got = true; got++; T.sfx('toy'); W.pop(p.x, p.y - 20, got + ' of 5', '#ffe27a'); } });
        if(got >= 5){ step = 2; setTimeout(function(){ W.questDone(stars, 'The dog has been out-stared and every rooftop has been inspected. The neighborhood is safe.'); }, 1200); } },
      drawWorld:function(){ if(step < 1 || W.t.strip !== 'down') return; pts.forEach(function(p){ if(!p.got) T.text('★', p.x, p.y + Math.sin(W.time*3 + p.x)*4, 28, '#ffe27a'); }); } };
  };

  // ----- 14. Midnight Zoomies -----
  Q.midnight = function(){
    W.night = true; W.forever = true; W.noNap = true; W.rebuild();
    var glow = [], time = 0, cols = ['#7fffd4', '#ffe27a', '#ff9af0', '#8fd0ff'], G = W.geo(), done = false;
    ['stairs', 'living', 'kitchen', 'laundry', 'kids', 'bedroom'].forEach(function(id){
      var r = W.ROOM[id], ps = G[r.strip].plats.filter(function(p){ return p.room === id && !p.ramp && p.x2 - p.x1 > 40; }).sort(function(a, b){ return T.hash(id + a.x1) - T.hash(id + b.x1); });
      for(var i = 0; i < 2 && i < ps.length; i++) glow.push({strip:r.strip, x:(ps[i].x1 + ps[i].x2)/2, y:ps[i].y1 - 14});
      glow.push({strip:r.strip, x:r.ox + 180, y:r.fl - 14}, {strip:r.strip, x:r.ox + 660, y:r.fl - 14});
    });
    glow.forEach(function(o, i){ o.spr = ['t-jingle', 't-yarn', 't-mouse'][i % 3]; o.c = cols[i % 4]; });
    W.place('living', 120);
    var total = glow.length, got = 0;
    return { pts:function(){ return glow; }, hud:function(){ return 'Glowing toys: ' + got + ' of ' + total + '   ' + Math.floor(time) + 's'; },
      end:function(){ W.night = false; W.forever = false; W.noNap = false; W.rebuild(); },
      update:function(dt){ if(done) return; time += dt; var t = W.t;
        glow.forEach(function(o){ if(!o.got && o.strip === t.strip && Math.abs(o.x - t.x) < 30 && Math.abs(o.y - (t.y - 14)) < 46){ o.got = true; got++; T.sfx('toy'); W.pop(o.x, o.y - 16, got + '/' + total, o.c); } });
        if(got >= total){ done = true; W.toast('"TOBY! It is three in the morning!"', 3); setTimeout(function(){ W.questDone(time < 150 ? 3 : time < 240 ? 2 : 1, 'Every glowing toy collected in ' + Math.floor(time) + ' seconds. Nobody got any sleep. Worth it.'); }, 1800); } },
      drawGlow:function(cam, VW){ var t = W.t; glow.forEach(function(o){ if(o.got || o.strip !== t.strip || o.x < cam - 40 || o.x > cam + VW + 40) return;
        var r = 22 + Math.sin(W.time*4 + o.x)*4, gr = g.createRadialGradient(o.x, o.y, 2, o.x, o.y, r); gr.addColorStop(0, o.c); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(o.x, o.y, r, 0, 7); g.fill();
        T.spr(o.spr, o.x, o.y + 10, {h:20}); });
        var near = null, bd = 1e9; glow.forEach(function(o){ if(o.got) return; var d = (o.strip === t.strip ? 0 : 5000) + Math.abs(o.x - t.x); if(d < bd){ bd = d; near = o; } });
        if(near){ if(near.strip !== t.strip) T.text(t.strip === 'down' ? 'more toys upstairs ▲' : 'more toys downstairs ▼', cam + VW/2, 140, 14, '#bfe0ff'); else if(near.x < cam || near.x > cam + VW) T.text(near.x > t.x ? '✦▶' : '◀✦', near.x > t.x ? cam + VW - 30 : cam + 30, 225, 22, near.c); } } };
  };

  // ----- 15. Best Cat Ever -----
  Q.party = function(){
    var rooms = ['street', 'yard', 'stairs', 'living', 'kitchen', 'laundry', 'kids', 'bedroom'], cols = ['#BA0C2F', '#e6b422', '#3f66a8', '#7a9a5a', '#ff8a5a', '#A7B1B7', '#b06ad0', '#ff5a7a'];
    var bal = rooms.map(function(id, i){ var r = W.ROOM[id]; return {strip:r.strip, x:r.ox + 450 + (id === 'living' ? -230 : 0), y:r.fl - 78, c:cols[i], room:r.name, got:false}; }), got = 0, step = 0, L = W.ROOM.living;
    var save = S.wear.head; W.party = true; W.place('living', 300);
    W.toast('Happy Best Cat Day, Toby! Pop a balloon in every room.', 4);
    return { pts:function(){ return bal; }, hud:function(){ return step === 0 ? 'Party tour: ' + got + ' of 8 balloons' : 'Everyone is waiting on the big red couch!'; },
      end:function(){ W.ucParty(false); W.party = false; W.people.forEach(function(p){ p.strip = p.homeStrip; p.x = p.home; p.lap = false; }); },
      update:function(dt){ var t = W.t;
        if(step === 0) bal.forEach(function(b){ if(!b.got && b.strip === t.strip && Math.abs(b.x - t.x) < 30 && Math.abs(b.y - (t.y - 40)) < 60){ b.got = true; got++; T.sfx('pop'); T.sfx('yay'); W.puff(b.x, b.y, 10, b.c); W.pop(b.x, b.y - 30, b.room + '!  ' + got + ' of 8', '#ffe27a');
          if(got >= 8){ step = 1; W.toast('Every room visited. Now home to the big red couch!', 4); var xs = [470, 1230, 1330, 380, 1420]; W.people.forEach(function(p, i){ p.strip = 'down'; p.x = L.ox + xs[i]*F; p.lap = false; }); W.ucParty(true, L.ox + 1530*F); } } });
        if(step === 1 && t.strip === 'down' && t.on && t.on !== 'floor' && Math.abs(t.y - 590*F) < 4 && t.x > L.ox + 560*F && t.x < L.ox + 1120*F){ step = 2; T.sfx('win'); setTimeout(function(){ T.subMini('ending', function(){ W.questDone(3, 'Toby is very old, very wise, and very, very loved. The house is still his to run: go anywhere, any time.'); }); }, 600); } },
      drawWorld:function(cam, VW){ var t = W.t; bal.forEach(function(b){ if(b.got || b.strip !== t.strip) return; var y = b.y + Math.sin(W.time*2 + b.x)*5;
          g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(b.x, y + 20); g.quadraticCurveTo(b.x + 6, y + 44, b.x, y + 72); g.stroke();
          g.fillStyle = b.c; g.strokeStyle = '#3a2415'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(b.x, y, 17, 21, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(b.x - 6, y - 8, 4, 6, 0.5, 0, 7); g.fill(); });
        if(step === 1 && t.strip === 'down') T.text('▼ hop up here, Toby!', L.ox + 840*F, 590*F - 70 + Math.sin(W.time*4)*4, 15, '#ffe27a');
        if(step === 0){ var near = null, bd = 1e9; bal.forEach(function(b){ if(b.got) return; var d = (b.strip === t.strip ? 0 : 9000) + Math.abs(b.x - t.x); if(d < bd){ bd = d; near = b; } });
          if(near){ if(near.strip !== t.strip) T.text(t.strip === 'down' ? 'balloons upstairs ▲ (front hall stairs)' : 'balloons downstairs ▼ (walk off the left side)', cam + VW/2, 140, 13, '#fff'); else if(near.x < cam || near.x > cam + VW) T.text(near.x > t.x ? '🎈▶' : '◀🎈', near.x > t.x ? cam + VW - 34 : cam + 34, 225, 20, '#fff'); } } } };
  };
})();

// Felix's Cosmic Kart Cup - the race itself: kart physics, computer drivers, items, laps, battle rules.
'use strict';
(function(){
  var PI = Math.PI, clamp = FK.clamp, wrapA = FK.wrapA, lerp = FK.lerp;
  var VMAX = 34, loc = {}, tmp = {p:new T.Vector3(), t:new T.Vector3(), n:new T.Vector3(), u:new T.Vector3()}, tmp2 = {p:new T.Vector3(), t:new T.Vector3(), n:new T.Vector3(), u:new T.Vector3()};
  var m4 = new T.Matrix4(), v3 = new T.Vector3(), v3b = new T.Vector3();

  function stats(R){ var s = R.st; return {top:0.94 + 0.03*s[0], acc:13 + 3*s[1], turn:0.86 + 0.045*s[2], grip:0.8 + 0.07*s[2], w:0.6 + 0.2*s[3]}; }

  // cfg: {mode, def, cls, mirror, players:[{prof}], laps, battle, onEnd, ghost}
  FK.Race = function(cfg){
    var G = this; G.cfg = cfg; G.mode = cfg.mode; G.cls = FK.CLASSES[cfg.cls == null ? 1 : cfg.cls];
    G.battle = cfg.mode === 'battle' ? (cfg.battle || 'balloon') : null;
    G.tr = FK.buildWorld(cfg.def, {mirror:cfg.mirror}); G.scene = G.tr.scene;
    G.laps = cfg.laps || (cfg.mode === 'ko' ? 7 : 3);
    G.karts = []; G.humans = []; G.things = []; G.fx = []; G.holes = []; G.time = 0; G.state = 'count'; G.count = 4.2; G.endT = 0; G.rnd = Math.random; G.msgs = [];
    var tr = G.tr, total = cfg.mode === 'tt' || cfg.mode === 'test' ? cfg.players.length : G.battle ? 4 : 8, i;
    if(cfg.mode === 'test' && cfg.withAI) total = 4;
    // pick computer racers: everyone the players did not pick, shuffled
    var taken = {}, pool = [];
    cfg.players.forEach(function(p){ taken[p.prof.racer] = 1; });
    FK.RACERS.forEach(function(r){ if(!taken[r.id]) pool.push(r.id); });
    for(i = pool.length - 1; i > 0; i--){ var j = Math.floor(Math.random()*(i + 1)), t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    if(cfg.field) pool = cfg.field.slice();   // a Grand Prix keeps the same rivals all cup
    if(FK.debug && /[?&]field=([\w,]+)/.test(location.search)) pool = RegExp.$1.split(',').filter(function(id){ return !taken[id]; }).concat(pool.filter(function(id){ return RegExp.$1.split(',').indexOf(id) < 0; }));   // testing: ?debug&field=oliver,eli puts these computer racers on the grid
    G.field = pool.slice(0, total - cfg.players.length);
    var order = [];   // grid order: players start at the back in a single race, by standings in a cup
    for(i = 0; i < total - cfg.players.length; i++) order.push({ai:pool[i]});
    cfg.players.forEach(function(p, pi){ order.push({pl:p, pi:pi}); });
    order.forEach(function(o, slot){
      var prof = o.pl ? o.pl.prof : aiProfile(o.ai); if(FK.debug) prof = debugProf(prof, !!o.pl, slot);
      var R = FK.racer(prof.racer), k = {i:slot, prof:prof, R:R, st:stats(R), human:o.pl ? o.pi : -1, name:R.name,
        x:0, y:0, z:0, h:0, va:0, speed:0, vy:0, air:false, idx:0, s:0, d:0, prog:0, lap:0, rank:slot + 1, finished:false, ftime:0, out:false,
        item:null, itemN:0, roll:0, drift:null, boost:0, spin:0, spinA:0, shrink:0, mega:0, shield:0, invuln:0, scramble:0, mud:0, magnet:0, fly:0, fall:0, dance:0, wallT:0, wrong:0, hop:0, scale:1,
        inp:{steer:0, gas:0, brake:0, drift:0, item:0, horn:0, dir:0, look:0}, balloons:3, coins:0, potato:false, pts:0, zone:null, rail:false, best:0, lapT:0, lapStart:0, gvy:0, tilt:0, stuck:0, noPass:0};
      k.smash = !!o.pl && prof.kart === FK.SMASH.kart; if(k.smash) G.usedSmash = true;   // a player in the Smash Truck (the computer racers never drive it)
      k.model = FK.makeKart(prof, !o.pl || cfg.players.length > 2); G.scene.add(k.model.group);   // lighter racer models for computer karts and small split screens
      if(k.human < 0) k.ai = {lane:(Math.random()*2 - 1)*(tr.hw - 2.5), cur:0, t:Math.random()*3, skill:[1, 0.985, 0.97, 0.955, 0.94, 0.925, 0.91][slot % 7], mult:1, itemT:1 + Math.random()*3, tx:0, tz:0, rev:0};
      else { G.humans.push(k); if(cfg.players.length > 1 || G.battle){ var mk = new T.Mesh(FK.PRIM.cone, new T.MeshBasicMaterial({color:FK.PCOL[k.human]})); mk.scale.set(0.35, -0.7, 0.35); mk.position.y = k.model.top + 1.1; k.model.group.add(mk); } }
      var sp = tr.arena ? tr.spawn(slot) : tr.start(slot);
      k.x = sp.x; k.y = sp.y; k.z = sp.z; k.h = k.va = sp.h;
      if(!tr.arena){ k.idx = tr.idxAt(sp.s); tr.locate(k.x, k.z, k.idx, loc); k.s = loc.s; k.d = loc.d; k.prog = loc.s - tr.L; k.idx = loc.i; if(k.ai) k.ai.cur = k.d; }
      if(G.battle === 'balloon' || G.battle === 'potato'){ k.bal = FK.balloons(k.human >= 0 ? FK.PCOL[k.human] : ['#ff8a3b', '#b05cff', '#3bd6c8', '#ff6bb0'][slot % 4]); k.model.group.add(k.bal); }
      G.karts.push(k);
    });
    // item boxes (one instanced mesh)
    G.boxes = [];
    if(cfg.mode !== 'tt'){
      if(tr.arena) tr.items.forEach(function(b){ G.boxes.push({x:b.x, y:1.3, z:b.z, t:0}); });
      else tr.items.forEach(function(row){ for(var c = 0; c < 4; c++){ var o = tr.at(row.s, (c - 1.5)*tr.w*0.21, 1.3, tmp); G.boxes.push({x:o.p.x, y:o.p.y, z:o.p.z, t:0, s:row.s}); } });
    }
    if(G.boxes.length){
      G.boxMesh = new T.InstancedMesh(new T.BoxGeometry(1.5, 1.5, 1.5), new T.MeshBasicMaterial({map:FK.starBoxTex(), transparent:true, opacity:0.9}), G.boxes.length);
      G.boxMesh.frustumCulled = false; G.scene.add(G.boxMesh);
    }
    // things on the road: rollers, crabs, bats, robots, snowmen, cones
    G.obst = [];
    (tr.obst || []).forEach(function(o){
      var b = new FK.Batch(), mat = null, r = 1.5;
      if(o.k === 'snowman'){ FK.props.snowman(b, 0, 0, 0.8); r = 1.4; }
      else if(o.k === 'spinner'){ b.cyl(3, 0.4, 0, 0.3, 0, '#d11f3a').cyl(0.3, 2, 0, 1.2, 0, '#f2c400'); for(var a0 = 0; a0 < 4; a0++){ var an = a0*PI/2; b.box(0.16, 0.16, 2.6, Math.sin(an)*1.3, 1.8, Math.cos(an)*1.3, '#1f6fe0', an); b.cyl(0.1, 1.5, Math.sin(an)*2.6, 1.1, Math.cos(an)*2.6, '#1f6fe0', 0, 0, 0, 'cyl6'); b.box(1.6, 0.06, 1.6, Math.sin(an + 0.78)*1.7, 0.52, Math.cos(an + 0.78)*1.7, a0 % 2 ? '#f2c400' : '#3fae3a', an + 0.78); } r = 3; }
      else if(o.k === 'meatball'){ b.sph(1.6, 0, 1.6, 0, '#8a4a2a', 1, 1); for(var a1 = 0; a1 < 8; a1++) b.sph(0.5, Math.sin(a1*2.4)*1.3, 1.6 + Math.cos(a1*1.7)*1.2, Math.cos(a1*2.4)*1.3, a1 % 2 ? '#a85a34' : '#c8281e', 1, 1, true); r = 1.7; }
      else if(o.k === 'tumble'){ for(var a2 = 0; a2 < 5; a2++) b.add('tor', 1.4, 1.4, 0.5, 0, 1.5, 0, a2 % 2 ? '#c9a05a' : '#a8803a', a2*0.7, a2*1.1, 0); r = 1.6; }
      else if(o.k === 'boulder'){ b.add('sphLo', 1.8, 1.8, 1.8, 0, 1.8, 0, '#3a2a26', 0, 0, 0); for(var a3 = 0; a3 < 6; a3++) b.sph(0.4, Math.sin(a3*2.4)*1.5, 1.8 + Math.cos(a3*1.7)*1.3, Math.cos(a3*2.4)*1.5, '#ff7a1a', 1, 1, true); r = 1.9; }
      else if(o.k === 'crab'){ b.sph(1.1, 0, 0.8, 0, '#e8452e', 0.55, 0.8); [-1, 1].forEach(function(sd){ b.sph(0.45, sd*1.5, 1.0, 0.5, '#ff6a4a', 1, 1, true); b.box(0.2, 0.2, 0.9, sd*1.2, 0.8, 0.2, '#e8452e', sd*0.9); b.cyl(0.05, 0.6, sd*0.35, 1.5, 0.5, '#e8452e', 0, 0, 0, 'cyl6'); b.sph(0.16, sd*0.35, 1.85, 0.5, '#ffffff', 1, 1, true); b.sph(0.08, sd*0.35, 1.85, 0.63, '#22262c', 1, 1, true); for(var l = 0; l < 3; l++) b.box(0.9, 0.12, 0.12, sd*1.2, 0.4, -0.5 + l*0.4, '#c8351e', 0, 0, sd*0.5); }); r = 1.5; }
      else if(o.k === 'bat'){ b.sph(0.6, 0, 1.9, 0, '#5a3a8a', 1.1, 1); b.cone(0.16, 0.4, -0.3, 2.6, 0, '#5a3a8a'); b.cone(0.16, 0.4, 0.3, 2.6, 0, '#5a3a8a'); b.add('box', 1.6, 0.08, 0.9, -1.2, 2.1, 0, '#7a52b8', 0, 0, 0.3); b.add('box', 1.6, 0.08, 0.9, 1.2, 2.1, 0, '#7a52b8', 0, 0, -0.3); b.sph(0.12, -0.2, 2.05, 0.5, '#5dff9a', 1, 0.6, true); b.sph(0.12, 0.2, 2.05, 0.5, '#5dff9a', 1, 0.6, true); r = 1.6; }
      else if(o.k === 'rubble'){   // Smash City: a pile of broken wall that bursts when a kart goes through it
        var rc = ['#8a74c8', '#6a5aa0', '#9d8ad8', '#55448a']; for(var a6 = 0; a6 < 10; a6++){ var an6 = a6*2.4, rd6 = a6 < 3 ? 0.6 : 1.8; b.add('box', 1.7 - a6*0.08, 1.2, 1.4, Math.sin(an6)*rd6, a6 < 3 ? 1.9 + a6*0.25 : 0.65, Math.cos(an6)*rd6, rc[a6 % 4], a6*0.5, an6, a6*0.3); } b.add('cone', 0.6, 2, 0.6, 0.2, 3.3, 0, '#3ddc4a', 0.2, 0, 0.3); b.add('cone', 0.4, 1.3, 0.4, -1.4, 1.6, 0.6, '#b6f03c', -0.3, 0, -0.5); r = 2.4; }
      else if(o.k === 'barrel'){   // Smash City: a bouncy green barrel
        b.cyl(1.05, 2.1, 0, 1.05, 0, '#2fb83c'); b.cyl(1.12, 0.3, 0, 0.5, 0, '#7b2ff7'); b.cyl(1.12, 0.3, 0, 1.6, 0, '#7b2ff7'); b.cyl(0.9, 0.12, 0, 2.14, 0, '#b6f03c'); r = 1.3; }
      else if(o.k === 'stomper' && tr.def.smash){ b.box(4.4, 3, 4.4, 0, 1.5, 0, '#5a3fa8'); b.box(4.6, 0.5, 4.6, 0, 0.25, 0, '#3ddc4a'); b.box(1.4, 9, 1.4, 0, 7.5, 0, '#2c2146'); for(var a7 = -1; a7 <= 1; a7++){ b.box(0.5, 0.52, 4.62, a7*1.5, 0.25, 0, '#12082a'); } r = 2.6; }
      else if(o.k === 'stomper'){ b.box(4.4, 3, 4.4, 0, 1.5, 0, '#8d96a4'); b.box(4.6, 0.5, 4.6, 0, 0.25, 0, '#f2b800'); b.box(1.4, 9, 1.4, 0, 7.5, 0, '#5a626c'); for(var a4 = -1; a4 <= 1; a4++){ b.box(0.5, 0.52, 4.62, a4*1.5, 0.25, 0, '#22262c'); } r = 2.6; }
      else if(o.k === 'robot'){ FK.props.robot(b, b, 0, 0, 1.1, '#ffd23a'); r = 1.7; }
      else if(o.k === 'rover'){ b.box(2.4, 0.8, 3.2, 0, 1.2, 0, '#e9edf2'); b.box(1.6, 0.1, 2, 0, 2.3, -0.2, '#2a55c8'); b.cyl(0.08, 1.4, 0.6, 2.2, 1.2, '#8d96a4', 0, 0, 0, 'cyl6'); b.box(0.6, 0.4, 0.5, 0.6, 3, 1.2, '#3a3f4a'); for(var a5 = 0; a5 < 6; a5++) b.add('cyl', 0.6, 0.5, 0.6, a5 % 2 ? 1.4 : -1.4, 0.6, -1.2 + (a5 >> 1)*1.2, '#3a3f4a', 0, 0, PI/2); r = 2.2; }
      else if(o.k === 'moonrock'){ b.add('sphLo', 1.9, 1.5, 1.7, 0, 1.0, 0, '#8d8f98', 0, 0.6, 0); b.add('sphLo', 0.9, 0.7, 0.9, 1.2, 0.5, 0.8, '#a8abb8', 0, 0, 0); r = 1.9; }
      else { b.cone(0.6, 1.4, 0, 0.8, 0, '#ff7a1a').box(1.3, 0.14, 1.3, 0, 0.1, 0, '#ff7a1a').cyl(0.42, 0.25, 0, 0.8, 0, '#ffffff'); r = 0.9; }
      var m = b.mesh(mat); G.scene.add(m); G.obst.push({k:o.k, s:o.s, d0:o.d, d:o.d, move:o.move, ph:o.ph, r:r, mesh:m, off:0, x:0, y:0, z:0});
    });
    // hidden token
    var got = FK.load('tokens', {});
    if(tr.token && cfg.def.id && !got[cfg.def.id] && cfg.mode !== 'tt' && !cfg.def.custom){
      var tb = new FK.Batch(); tb.add('cyl', 1, 0.2, 1, 0, 0, 0, '#ffd23a', PI/2, 0, 0); tb.add('cyl', 0.6, 0.26, 0.6, 0, 0, 0, '#fff2a0', PI/2, 0, 0);
      var tm = tb.mesh(new T.MeshBasicMaterial({vertexColors:true})), tp = tr.at(tr.token.s, tr.token.d, tr.token.h, tmp); tm.position.copy(tp.p); G.scene.add(tm); G.token = {mesh:tm, x:tp.p.x, y:tp.p.y, z:tp.p.z};
    }
    // battle extras
    if(G.battle === 'coins'){ G.coins = []; G.timeLeft = 90; for(i = 0; i < 14; i++) spawnCoin(G); }
    if(G.battle === 'balloon') G.timeLeft = 180;
    if(G.battle === 'potato'){ G.potT = 0; var pb = new FK.Batch(); pb.sph(0.7, 0, 0, 0, '#b07a3a', 0.75, 1.2); pb.sph(0.12, 0.3, 0.3, 0.3, '#8a5a2c', 1, 1, true); G.potMesh = pb.mesh(new T.MeshBasicMaterial({vertexColors:true})); G.scene.add(G.potMesh); newPotato(G); }
    // time trial: three boosts and the ghost of the best run
    if(cfg.mode === 'tt'){ G.karts[0].item = 'triple'; G.karts[0].itemN = 3; G.rec = []; G.recT = 0;
      if(cfg.ghost && cfg.ghost.d){ var gk = FK.makeKart(cfg.ghost.prof || G.karts[0].prof), gm = new T.MeshLambertMaterial({vertexColors:true, transparent:true, opacity:0.4, depthWrite:false}); gk.body.material = gm; FK.ghostRacer(gk, gm); gk.wheels.front.concat(gk.wheels.rear).forEach(function(wm){ wm.material = gm; }); if(gk.wheels.glow) gk.wheels.glow.forEach(function(h){ h.visible = false; }); gk.shadow.visible = false; G.scene.add(gk.group); G.ghost = {m:gk, d:cfg.ghost.d}; } }
    rankKarts(G);
    G.karts.forEach(function(k){ place(G, k, 0); });
    G.aiAlt = {n:0, all:0};   // how often the computer racers threw something the other way (by item), for testing and tuning
    if(FK.debug && /[?&]item=(\w+)/.test(location.search) && (FK.ITEMS[RegExp.$1])){ G.dbgItem = RegExp.$1; G.humans.forEach(function(k){ k.item = G.dbgItem; k.itemN = G.dbgItem === 'triple' ? 3 : 1; }); }   // testing: ?debug&item=comet hands the players that item (again each time it is used)
  };

  // testing: ?debug&race=..&kart=3&paint=ff0000&pattern=1&sticker=2 dresses the player's kart, &aikart=0 gives the
  // computer karts the kart shapes 0, 1, 2... in turn (so every body can be looked at in a race)
  function debugProf(prof, human, slot){
    var q = new URLSearchParams(location.search), p = Object.assign({}, prof);
    if(human){ if(q.has('kart')) p.kart = +q.get('kart'); if(q.has('wheels')) p.wheels = +q.get('wheels'); if(q.has('paint')) p.paint = '#' + q.get('paint'); if(q.has('pattern')) p.pattern = +q.get('pattern'); if(q.has('sticker')) p.sticker = +q.get('sticker'); }
    else if(q.has('aikart')) p.kart = (+q.get('aikart') + slot) % 12;
    return p;
  }
  function aiProfile(id){ var R = FK.racer(id); return {racer:id, kart:R.kart, wheels:(id.length*3) % 8, paint:R.paint, pattern:id.length % 3, sticker:(id.charCodeAt(0) % 9), hat:R.hat || 0, trail:FK.TRAILS[id.length % FK.TRAILS.length]}; }
  FK.aiProfile = aiProfile;
  function say(G, k, text, cls, face){ if(k.human >= 0) G.msgs.push({h:k.human, text:text, cls:cls || '', face:face}); }
  function sfx(k, n){ if(k.human >= 0) FK.sfx(n); }
  function near(k, n){ if(k.human >= 0 || k.nearH) FK.sfx(n); }

  // ---------------------------------------------------------------- ranking, laps
  function rankKarts(G){
    var list = G.karts.slice();
    if(G.battle){ list.sort(function(a, b){ return (a.out - b.out) || (a.out ? b.outT - a.outT : 0) || (G.battle === 'coins' ? b.coins - a.coins : b.balloons - a.balloons); }); }
    else list.sort(function(a, b){ if(a.out !== b.out) return a.out ? 1 : -1; if(a.out) return b.outT - a.outT; if(a.finished !== b.finished) return a.finished ? -1 : 1; if(a.finished) return a.ftime - b.ftime; return b.prog - a.prog; });
    list.forEach(function(k, i){ k.rank = i + 1; }); G.order = list;
  }
  function fmt(t){ var m = Math.floor(t/60), s = t - m*60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2); }
  FK.fmtTime = fmt;

  // ---------------------------------------------------------------- hits and items
  function hit(G, k, kind, by){
    if(k.out || k.fall > 0 || (k.finished && !G.battle)) return false;
    if(k.invuln > 0 || k.mega > 0 || k.fly > 0) return false;
    if(k.shield > 0){ k.shield = 0; k.invuln = 0.8; near(k, 'pop'); say(G, k, 'Shield popped!'); return false; }
    if(k.smash && kind === 'spin'){   // the Smash Truck does not spin out from small hits (puddles, squids, snowmen, rollers): a wobble, and on it goes
      k.invuln = 1; k.speed *= 0.8; near(k, 'bump'); say(G, k, 'The Smash Truck shrugs it off!', 'good');
      if(G.battle === 'balloon' && G.state === 'run') loseBalloon(G, k);   // in a battle it still costs a balloon or some stars, so the game stays fair
      if(G.battle === 'coins' && k.coins > 0){ var sn = Math.min(3, k.coins); k.coins -= sn; for(var si = 0; si < sn; si++) spawnCoin(G, k.x + (Math.random() - 0.5)*8, k.z + (Math.random() - 0.5)*8); }
      if(G.battle && by && by !== k && by.human >= 0){ say(G, by, 'You got ' + k.name + '!', 'good', 'happy'); FK.sfx('got'); }
      return false;
    }
    k.spin = kind === 'blast' ? 1.5 : 1.1; k.spinA = 0; k.speed *= kind === 'blast' ? 0.2 : 0.45; k.drift = null; k.boost = 0; k.magnet = 0; k.invuln = k.spin + 1.3;
    if(kind === 'blast' || kind === 'stomp'){ k.vy = 9; k.air = true; }
    if(k.rail){ k.speed = Math.max(k.speed, 14); }
    near(k, 'hit'); if(k.human >= 0){ G.shake = 0.4; say(G, k, kind === 'squash' ? 'Squashed!' : kind === 'blast' ? 'BOOM!' : 'Spin out!', 'bad', 'dizzy'); }
    if(by && by !== k && by.human >= 0){ say(G, by, 'You got ' + k.name + '!', 'good', 'happy'); FK.sfx('got'); }
    if(G.battle === 'balloon' && G.state === 'run'){ loseBalloon(G, k); }
    if(G.battle === 'coins' && k.coins > 0){ var n = Math.min(3, k.coins); k.coins -= n; for(var i = 0; i < n; i++) spawnCoin(G, k.x + (Math.random() - 0.5)*8, k.z + (Math.random() - 0.5)*8); }
    return true;
  }
  function loseBalloon(G, k){
    if(k.out || k.balloons <= 0) return;
    k.balloons--; if(k.bal) k.bal.userData.list[k.balloons].visible = false; near(k, 'pop');
    if(k.balloons <= 0){ k.out = true; k.outT = G.time; k.model.group.visible = false; poof(G, k.x, k.y, k.z); say(G, k, 'Out of balloons!', 'bad', 'lose'); }
  }
  function poof(G, x, y, z, big, color){
    var m = new T.Mesh(FK.PRIM.sphLo, new T.MeshBasicMaterial({color:color || '#ffffff', transparent:true, opacity:0.8, depthWrite:false}));
    m.position.set(x, y + 1, z); G.scene.add(m); G.fx.push({m:m, t:0, life:0.5, r:big || 3});
  }
  function pickItem(G, k){
    var odds;
    if(G.battle) odds = FK.BATTLE_ODDS;
    else { var act = G.karts.filter(function(q){ return !q.out; }).length, f = act > 1 ? (k.rank - 1)/(act - 1) : 0.5; odds = FK.ITEM_ODDS[f < 0.2 ? 0 : f < 0.65 ? 1 : 2]; }
    var tot = 0, key; for(key in odds) tot += odds[key];
    var r = Math.random()*tot; for(key in odds){ r -= odds[key]; if(r <= 0) break; }
    k.item = key; k.itemN = key === 'triple' ? 3 : 1; k.altR = Math.random();
  }
  // Which way an item can go. 'f': normally ahead, hold BACK to send it behind. 'b': normally dropped behind, hold
  // FORWARD to lob it ahead. '': one way only. A racer's special move follows what it throws.
  function dirOf(k, it){
    if(it === 'special'){ var id = k.R.id; return id === 'toaster' || id === 'sprinkles' ? 'f' : id === 'burrito' ? 'b' : ''; }
    return (FK.ITEMS[it] && FK.ITEMS[it].dirs) || '';
  }
  FK.itemDirs = dirOf;
  function behind(G, k){   // the racer one place behind (in a battle: the nearest rival at your back)
    if(G.battle || G.tr.arena){ var best = null, bd = 1e9, any = null, ad = 1e9; G.karts.forEach(function(q){ if(q === k || q.out) return; var dx = q.x - k.x, dz = q.z - k.z, d = Math.hypot(dx, dz); if(d < ad){ ad = d; any = q; } if(dx*Math.sin(k.h) + dz*Math.cos(k.h) < 0 && d < bd){ bd = d; best = q; } }); return best || any; }
    for(var r = k.rank; r < G.order.length; r++){ var q = G.order[r]; if(q && !q.out && !q.finished) return q; }
    return null;
  }
  function ahead(G, k){   // the racer one place in front (or the nearest rival in a battle)
    if(G.battle || G.tr.arena){ var best = null, bd = 1e9; G.karts.forEach(function(q){ if(q === k || q.out) return; var d = Math.hypot(q.x - k.x, q.z - k.z); if(d < bd){ bd = d; best = q; } }); return best; }
    for(var r = k.rank - 2; r >= 0; r--){ var q = G.order[r]; if(q && !q.out && !q.finished) return q; }
    return null;
  }
  function boost(k, t){ k.boost = Math.max(k.boost, t); near(k, 'boost'); }
  function throwThing(G, k, type, o){
    var rev = !!(o && o.dir < 0) && type !== 'slime', lob = !!(o && o.dir > 0) && type === 'slime';   // rev: sent behind; lob: a puddle thrown ahead
    var th = {type:type, owner:k, ttl:type === 'slime' ? 45 : type === 'squid' ? (rev ? 5 : 9) : (rev ? 2.6 : 3.4), arm:0.5, x:k.x, y:k.y, z:k.z, big:false, r:1.6};
    if(o) for(var key in o) th[key] = o[key];
    th.rev = rev;
    var b = new FK.Batch();
    if(type === 'slime'){ var c1 = th.col || '#5dff3b', c2 = th.col ? '#ff8a5a' : '#b8ff8a'; b.cyl(1.4, 0.14, 0, 0.1, 0, c1).sph(0.7, 0.5, 0.16, 0.3, c1, 0.4, 1).sph(0.6, -0.6, 0.16, -0.3, c1, 0.4, 1).sph(0.5, 0.1, 0.16, -0.8, c1, 0.4, 1).sph(0.3, 0.2, 0.3, 0.2, c2, 0.5, 1, true).sph(0.2, -0.5, 0.28, 0.4, c2, 0.5, 1, true); }
    else if(type === 'comet'){ if(th.big){ b.box(2.6, 2.6, 0.7, 0, 1.5, 0, '#d9a45a').box(2.1, 2.1, 0.74, 0, 1.5, 0, '#f2d28a').box(0.8, 0.5, 0.78, 0, 1.6, 0, '#ffe066'); } else { b.sph(0.85, 0, 0.9, 0, '#5dd6ff', 1, 1).sph(0.5, 0.4, 1.3, 0.3, '#eaffff', 1, 1, true).sph(0.4, -0.5, 0.6, -0.3, '#2a8ae8', 1, 1, true).sph(0.35, 0.2, 0.5, 0.6, '#ffa02e', 1, 1, true).sph(0.3, -0.3, 1.4, -0.5, '#ffa02e', 1, 1, true); } }
    else { b.add('dome', 0.7, 0.9, 0.7, 0, 1.0, 0, '#b05cff').sph(0.16, -0.26, 1.3, 0.56, '#ffffff', 1, 0.6, true).sph(0.16, 0.26, 1.3, 0.56, '#ffffff', 1, 0.6, true).sph(0.08, -0.26, 1.3, 0.68, '#22262c', 1, 0.6, true).sph(0.08, 0.26, 1.3, 0.68, '#22262c', 1, 0.6, true); for(var ti = 0; ti < 6; ti++){ var ta = ti*PI/3; b.add('cyl6', 0.11, 0.9, 0.11, Math.sin(ta)*0.42, 0.55, Math.cos(ta)*0.42, ti % 2 ? '#8e3fe0' : '#c88aff', Math.cos(ta)*0.4, 0, -Math.sin(ta)*0.4); } }
    th.mesh = b.mesh(); G.scene.add(th.mesh);
    var tr = G.tr;
    if(lob){
      // lobbed ahead: it flies in an arc and lands on the road in front. Kind rule: the thrower cannot slip on it for the
      // first few seconds, so there is time to drive past your own puddle.
      var dist = 15 + Math.max(0, k.speed)*0.85 + ((o && o.back) || 0)*1.8, sd = (o && o.side) || 0;
      th.fly = th.fly0 = 0.7; th.arm = th.fly + 3; th.x0 = k.x; th.y0 = k.y + 1.2; th.z0 = k.z;
      if(!tr.arena){
        var s2 = k.s + dist, g0 = 0, lq = tr.at(s2, 0, 0, tmp); while(tr.S[lq.i].rail && g0++ < 80){ s2 += 2.5; lq = tr.at(s2, 0, 0, tmp); }   // never onto the loop-the-loop
        th.s = ((s2 % tr.L) + tr.L) % tr.L; th.d = clamp(k.d + sd, -tr.hw + 1.5, tr.hw - 1.5); lq = tr.at(th.s, th.d, 0.05, tmp);
        th.tx = lq.p.x; th.ty = lq.p.y; th.tz = lq.p.z; th.q = new T.Quaternion().setFromRotationMatrix(m4.makeBasis(lq.n, lq.u, lq.t));
      } else {
        var def = tr.def, ax = k.x + Math.sin(k.h)*dist + Math.cos(k.h)*sd, az = k.z + Math.cos(k.h)*dist - Math.sin(k.h)*sd;
        if(def.shape === 'round'){ var ar = Math.hypot(ax, az), al = def.r - 3; if(ar > al){ ax *= al/ar; az *= al/ar; } } else { ax = clamp(ax, -def.hx + 3, def.hx - 3); az = clamp(az, -def.hz + 3, def.hz - 3); }
        th.tx = ax; th.ty = 0; th.tz = az;
      }
    }
    else if(type === 'slime'){ var bx = k.x - Math.sin(k.h)*3.2, bz = k.z - Math.cos(k.h)*3.2; if(o && o.back) { bx -= Math.sin(k.h)*o.back; bz -= Math.cos(k.h)*o.back; } th.x = bx; th.z = bz; th.y = k.y; if(!tr.arena){ th.s = k.s - 3.2 - ((o && o.back) || 0); th.d = k.d + ((o && o.side) || 0); var q = tr.at(th.s, clamp(th.d, -tr.hw, tr.hw), 0.05, tmp); th.x = q.p.x; th.y = q.p.y; th.z = q.p.z; th.mesh.quaternion.setFromRotationMatrix(m4.makeBasis(q.n, q.u, q.t)); } }
    else if(tr.arena){ th.h = k.h + ((o && o.spread) || 0) + (rev ? PI : 0); th.v = type === 'comet' ? 44 : 34; th.x += Math.sin(th.h)*3; th.z += Math.cos(th.h)*3; }
    else { th.s = k.s + (rev ? -3 : 3); th.d = clamp(k.d + ((o && o.side) || 0), -tr.hw + 1, tr.hw - 1); th.v = rev ? (type === 'comet' ? -30*(th.big ? 1.3 : 1) : -22) : type === 'comet' ? Math.max(52, k.speed + 22)*(th.big ? 1.3 : 1) : Math.max(46, k.speed + 14); }   // sent behind, it rolls back down the road towards whoever is chasing
    th.mesh.position.set(th.x, th.y, th.z); G.things.push(th); near(k, 'throw_');
    return th;
  }
  function explode(G, th){
    var R = th.big ? 11 : 7.5; poof(G, th.x, th.y, th.z, R, th.big ? '#ffb02e' : '#7fe0ff'); if(nearHuman(G, th.x, th.z, 80)) FK.sfx('boom');
    G.karts.forEach(function(q){ if(q === th.owner && th.ttl > 0) return; var d = Math.hypot(q.x - th.x, q.z - th.z); if(d < R && Math.abs(q.y - th.y) < 5) hit(G, q, 'blast', th.owner); });
  }
  function nearHuman(G, x, z, r){ for(var i = 0; i < G.humans.length; i++){ var h = G.humans[i]; if(Math.hypot(h.x - x, h.z - z) < r) return true; } return false; }

  // dir: 1 = ahead, -1 = behind, 0 or nothing = the item's usual way. Only the items dirOf() names care.
  function useItem(G, k, dir){
    var it = k.item; if(!it || k.roll > 0 || k.spin > 0 || k.fall > 0 || G.state !== 'run') return;
    var tgt, used = true, two = dirOf(k, it), d = !two ? 0 : dir > 0 ? 1 : dir < 0 ? -1 : two === 'f' ? 1 : -1;
    if(it === 'fizz') boost(k, 1.5);
    else if(it === 'triple'){ boost(k, 1.3); k.itemN--; if(k.itemN > 0) used = false; }
    else if(it === 'comet') throwThing(G, k, 'comet', {dir:d});
    else if(it === 'slime') throwThing(G, k, 'slime', {dir:d});
    else if(it === 'squid') throwThing(G, k, 'squid', {target:d < 0 ? behind(G, k) : ahead(G, k), dir:d});
    else if(it === 'goggles') splat(G, k, 'goo', d < 0);
    else if(it === 'shield'){ k.shield = 14; near(k, 'shield'); }
    else if(it === 'shrink'){ near(k, 'sneeze'); if(k.human >= 0 || nearHuman(G, k.x, k.z, 200)) G.flash = 0.25; G.karts.forEach(function(q){ if(q === k || q.out || q.finished) return; if(!G.battle && q.rank > k.rank) return; if(q.mega > 0 || q.invuln > 0) return; if(q.shield > 0){ q.shield = 0; return; } q.shrink = 5; say(G, q, 'Zapped by a Shrink Ray!', 'bad'); }); }
    else if(it === 'gummy'){ k.mega = 7; k.shrink = 0; near(k, 'grow'); }
    else if(it === 'tractor'){ tgt = ahead(G, k); if(tgt){ k.magnet = 3.2; k.magT = tgt; near(k, 'shield'); } else boost(k, 1.2); }
    else if(it === 'blackhole') blackHole(G, k);
    else if(it === 'warp') warpGate(G, k);
    else if(it === 'special') special(G, k, d);
    if(used){ k.item = null; k.itemN = 0; }
  }
  function splat(G, k, kind, back){   // back: the three racers behind instead of the three ahead
    near(k, 'splat'); var n = 0;
    G.karts.forEach(function(q){ if(q === k || q.out || q.finished) return; if(!G.battle && (back ? (q.rank < k.rank || q.rank > k.rank + 3) : (q.rank > k.rank || q.rank < k.rank - 3))) return; if(q.shield > 0){ q.shield = 0; return; } q.mud = 4.5; q.mudKind = kind; n++; sfx(q, 'splat'); say(G, q, kind === 'goo' ? 'Goo on your goggles!' : 'Glitter everywhere!', 'bad'); });
    if(!n) boost(k, 0.8);
  }
  // jump a kart forward along the road by dist (keeps its lane)
  function jumpAhead(G, k, dist, col){
    var tr = G.tr, s2 = k.s + dist, q = tr.at(s2, clamp(k.d, -tr.hw + 2, tr.hw - 2), 0, tmp), guard = 0;
    while(tr.S[q.i].rail && guard++ < 80){ s2 += 2.5; dist += 2.5; q = tr.at(s2, clamp(k.d, -tr.hw + 2, tr.hw - 2), 0, tmp); }
    poof(G, k.x, k.y, k.z, 5, col); k.prog += dist; k.x = q.p.x; k.y = q.p.y; k.z = q.p.z; k.h = k.va = Math.atan2(q.t.x, q.t.z); k.idx = q.i; k.rail = false; k.air = false; k.vy = 0; k.drift = null; tr_sync(G, k); k.safeS = k.s; poof(G, k.x, k.y, k.z, 5, col);
  }
  // Warp Gate: jump ahead two places
  function warpGate(G, k){
    near(k, 'warp');
    if(G.tr.arena){ var b = G.tr.items[Math.floor(Math.random()*G.tr.items.length)]; poof(G, k.x, k.y, k.z, 5, '#b05cff'); k.x = b.x; k.z = b.z; k.invuln = 1.5; poof(G, k.x, k.y, k.z, 5, '#b05cff'); boost(k, 0.8); return; }
    var t = null, n = 0; for(var r = k.rank - 2; r >= 0 && n < 2; r--){ var q = G.order[r]; if(q && !q.out && !q.finished){ t = q; n++; } }
    if(!t || k.rail){ boost(k, 1.6); return; }
    var gap = t.prog - k.prog + 7; if(gap <= 0){ boost(k, 1.6); return; }
    jumpAhead(G, k, Math.min(gap, 170), '#b05cff'); k.invuln = Math.max(k.invuln, 1); k.speed = Math.max(k.speed, 22); say(G, k, 'Warp!', 'good', 'happy');
  }
  // Mini Black Hole: opens behind the leader and drags them backwards
  function blackHole(G, k){
    var t = null, i;
    if(G.tr.arena) t = ahead(G, k); else for(i = 0; i < G.order.length; i++){ var q = G.order[i]; if(q !== k && !q.out && !q.finished){ t = q; break; } }
    near(k, 'hole');
    if(!t){ boost(k, 1.2); return; }
    if(t.shield > 0){ t.shield = 0; t.invuln = 0.8; sfx(t, 'pop'); say(G, t, 'Shield popped!'); return; }
    if(t.mega > 0 || t.invuln > 0 || t.fly > 0){ return; }
    t.hole = 2.4; t.drift = null; t.boost = 0; sfx(t, 'hole'); say(G, t, 'A Mini Black Hole is pulling you back!', 'bad', 'dizzy'); if(k.human >= 0){ say(G, k, 'Black hole on ' + t.name + '!', 'good', 'happy'); }
    var b = new FK.Batch(); b.sph(1.5, 0, 0, 0, '#0a0418', 1, 1); b.add('tor', 2.4, 2.4, 1.2, 0, 0, 0, '#b05cff', PI/2, 0, 0); b.add('tor', 3.3, 3.3, 0.8, 0, 0, 0, '#ff9a2e', PI/2, 0, 0);
    var m = b.mesh(new T.MeshBasicMaterial({vertexColors:true})); G.scene.add(m); G.holes.push({k:t, m:m});
    if(G.battle === 'balloon') loseBalloon(G, t);
  }
  var COSN = 0;
  function special(G, k, dir){
    var id = k.R.id, t = ahead(G, k), i;
    say(G, k, k.R.sp + '!', 'good', 'happy');
    if(id === 'felix'){ k.frenzy = 2; boost(k, 1.0); poof(G, k.x, k.y, k.z, 5, '#9dff3b'); }
    else if(id === 'oliver'){ if(t && t.shield <= 0 && t.mega <= 0){ t.scramble = 4.5; say(G, t, 'Plot Twist! Your steering is backwards!', 'bad'); sfx(t, 'glitch'); } near(k, 'glitch'); boost(k, 0.8); }
    else if(id === 'eli'){ boost(k, 3); k.invuln = 3; k.heroT = 3; }
    else if(id === 'karah'){ splat(G, k, 'glitter'); boost(k, 0.9); }
    else if(id === 'laurel'){ k.shield = 14; boost(k, 1.6); near(k, 'shield'); }
    else if(id === 'rick'){ poof(G, k.x, k.y, k.z, 12, '#ffb02e'); G.karts.forEach(function(q){ if(q !== k && !q.out && Math.hypot(q.x - k.x, q.z - k.z) < 22 && Math.abs(q.y - k.y) < 5 && q.mega <= 0 && q.shield <= 0){ q.dance = 2.5; say(G, q, 'A Dad Joke! You have to stop and groan.', 'bad', 'dizzy'); } }); boost(k, 2); }
    else if(id === 'courtnee'){
      // a puff of smoke, a new costume, and he swaps places with the racer ahead
      poof(G, k.x, k.y, k.z, 7, '#e8e0d0'); near(k, 'poof');
      if(FK.HAVE){ var cn = 'sprites/costume-' + (COSN++ % 12); if(FK.HAVE[cn]){ if(!k.cos){ k.cos = new T.Sprite(new T.SpriteMaterial({transparent:true, alphaTest:0.25})); k.cos.center.set(0.5, 0); k.cos.scale.set(1.7, 2.7, 1); k.cos.position.set(0, 0.7 + (k.model.info.big ? k.model.info.seat : 0), -0.25); k.model.group.add(k.cos); } k.cos.material.map = FK.tex(cn + '.webp', false); k.cos.material.needsUpdate = true; k.cosT = 3.5; } }
      if(t && !G.tr.arena && !t.rail && !k.rail && !t.air && !k.air && t.fall <= 0 && t.fly <= 0 && t.mega <= 0){
        ['x', 'y', 'z', 'h', 'va', 's', 'd', 'idx', 'prog', 'lap', 'safeS', 'lapStart'].forEach(function(key){ var v = k[key]; k[key] = t[key]; t[key] = v; });
        if(k.ai) k.ai.cur = k.d; if(t.ai) t.ai.cur = t.d; k.drift = t.drift = null; k.speed = Math.max(k.speed, t.speed); k.invuln = Math.max(k.invuln, 1);
        poof(G, k.x, k.y, k.z, 7, '#e8e0d0'); poof(G, t.x, t.y, t.z, 7, '#e8e0d0'); sfx(t, 'poof'); say(G, t, 'Uncle Courtnee swapped places with you!', 'bad', 'dizzy'); boost(k, 0.6);
      } else if(t && G.tr.arena){ var ox = k.x, oz = k.z; k.x = t.x; k.z = t.z; t.x = ox; t.z = oz; poof(G, k.x, k.y, k.z, 7, '#e8e0d0'); poof(G, t.x, t.y, t.z, 7, '#e8e0d0'); k.invuln = 1.5; say(G, t, 'Uncle Courtnee swapped places with you!', 'bad'); }
      else boost(k, 2);
    }
    else if(id === 'burrito'){ for(i = 0; i < 3; i++) throwThing(G, k, 'slime', {back:i*2.5, side:(i - 1)*3, col:'#d8281e', dir:dir}); }
    else if(id === 'turtle'){ k.fly = 3.2; boost(k, 3.2); }
    else if(id === 'yeti'){ poof(G, k.x, k.y, k.z, 13, '#9fe0ff'); near(k, 'stomp'); G.karts.forEach(function(q){ if(q !== k && Math.hypot(q.x - k.x, q.z - k.z) < 14 && Math.abs(q.y - k.y) < 5) hit(G, q, 'stomp', k); }); }
    else if(id === 'sprinkles'){ var bk = dir < 0, targets = G.karts.filter(function(q){ return q !== k && !q.out && !q.finished && (G.battle || (bk ? q.rank > k.rank : q.rank < k.rank)); }).sort(function(a, b){ return bk ? a.rank - b.rank : b.rank - a.rank; }); for(i = 0; i < 3; i++) throwThing(G, k, 'squid', {target:targets[i % Math.max(1, targets.length)] || null, side:(i - 1)*2.5, spread:(i - 1)*0.4, dir:dir}); }
    else if(id === 'moo'){ if(G.tr.arena || k.rail){ k.invuln = 2; boost(k, 2); } else jumpAhead(G, k, 42, '#bfe6ff'); near(k, 'warp'); }
    else if(id === 'lizard'){ if(t){ k.magnet = 3.2; k.magT = t; t.speed *= 0.6; say(G, t, 'Roped by Wizard Lizard!', 'bad'); } boost(k, 2); }
    else if(id === 'toaster') throwThing(G, k, 'comet', {big:true, dir:dir});
    else { poof(G, k.x, k.y, k.z, 9, '#9dff3b'); G.karts.forEach(function(q){ if(q !== k && Math.hypot(q.x - k.x, q.z - k.z) < 10 && Math.abs(q.y - k.y) < 5) hit(G, q, 'spin', k); }); boost(k, 1.6); }
  }
  // The Smash Truck's ground pound (the horn button): a hop and a thump, and every kart close by is bumped - popped
  // into the air and slowed, never spun out. It also flattens puddles, squids and the small things on the road nearby.
  // Three seconds between pounds.
  var SMASH_R = 12, SMASH_CD = 3;
  var ringGeo = null;
  function ring(G, x, y, z, r, color){   // a flat ring that spreads over the road and fades
    if(!ringGeo){ ringGeo = new T.RingGeometry(0.72, 1, 28); ringGeo.rotateX(-PI/2); ringGeo.userData.shared = true; }
    var m = new T.Mesh(ringGeo, new T.MeshBasicMaterial({color:color, transparent:true, opacity:0.8, depthWrite:false, side:T.DoubleSide}));
    m.position.set(x, y + 0.25, z); G.scene.add(m); G.fx.push({m:m, t:0, life:0.55, r:r});
  }
  function smashPound(G, k){
    var tr = G.tr, n = 0, i;
    k.smashCd = SMASH_CD; k.smashN = (k.smashN || 0) + 1; if(!k.air && !k.rail) k.hop = 0.2;
    ring(G, k.x, k.y, k.z, SMASH_R, FK.SMASH.green); ring(G, k.x, k.y + 0.05, k.z, SMASH_R*0.62, FK.SMASH.purple); poof(G, k.x, k.y - 0.4, k.z, 4.5, '#b6f03c'); near(k, 'smash'); if(k.human >= 0) G.shake = 0.35;
    G.karts.forEach(function(q){
      if(q === k || q.out || q.fall > 0 || (q.finished && !G.battle) || q.mega > 0 || q.fly > 0 || q.invuln > 0 || q.shield > 0) return;
      var dx = q.x - k.x, dz = q.z - k.z, d = Math.hypot(dx, dz); if(d > SMASH_R || Math.abs(q.y - k.y) > 5) return;
      n++; q.speed *= 0.55; q.drift = null; q.boost = 0;
      if(!q.rail){ q.vy = tr.lowg ? 5 : 8; q.air = true; if(tr.arena){ var dn = d || 1; q.x += dx/dn*3; q.z += dz/dn*3; } }   // on a track the bump goes up, not sideways: nobody is pushed off the road
      sfx(q, 'bump'); say(G, q, 'Bumped by the Smash Truck!', 'bad');
    });
    for(i = 0; i < G.things.length; i++){ var th = G.things[i]; if(th.type === 'comet' || th.fly > 0) continue; if(Math.hypot(th.x - k.x, th.z - k.z) < SMASH_R && Math.abs(th.y - k.y) < 5){ poof(G, th.x, th.y, th.z, 2.5, FK.SMASH.green); th.ttl = 0; } }
    for(i = 0; i < G.obst.length; i++){ var o = G.obst[i]; if(o.off > 0 || !(o.k === 'cone' || o.k === 'snowman' || o.k === 'bat' || o.k === 'crab' || o.k === 'rubble' || o.k === 'barrel')) continue; if(Math.hypot(o.x - k.x, o.z - k.z) < SMASH_R*0.8 && Math.abs(o.y - k.y) < 5){ o.off = 5; poof(G, o.x, o.y, o.z, 4, FK.SMASH.purple); } }
    say(G, k, n ? 'SMASH! ' + n + (n === 1 ? ' kart' : ' karts') + ' bumped!' : 'SMASH!', 'good', n ? 'happy' : null);
  }
  FK.SMASH.cd = SMASH_CD;
  function tr_sync(G, k){ G.tr.locate(k.x, k.z, k.idx, loc, 6); k.s = loc.s; k.d = loc.d; k.idx = loc.i; }

  // ---------------------------------------------------------------- battle helpers
  function spawnCoin(G, x, z){
    var tr = G.tr, def = tr.def, tries = 0;
    do { var a = Math.random()*PI*2, r = Math.sqrt(Math.random()); if(x == null || tries){ x = Math.cos(a)*r*(def.r || def.hx)*0.9; z = Math.sin(a)*r*(def.r || def.hz)*0.9; } tries++; } while(tries < 8 && blocked(tr, x, z));
    x = clamp(x, -(def.r || def.hx)*0.9, (def.r || def.hx)*0.9); z = clamp(z, -(def.r || def.hz)*0.9, (def.r || def.hz)*0.9);
    var b = new FK.Batch(); b.add('cyl', 0.5, 0.2, 0.5, 0, 0, 0, '#ffe24a', PI/2, 0, 0); for(var si = 0; si < 5; si++){ var sa = si*PI*2/5; b.add('cone', 0.34, 0.75, 0.12, Math.sin(sa)*0.7, Math.cos(sa)*0.7, 0, '#ffd23a', 0, 0, -sa); }
    var m = b.mesh(new T.MeshBasicMaterial({vertexColors:true})); m.position.set(x, 1.1, z); G.scene.add(m); G.coins.push({x:x, z:z, m:m});
  }
  function blocked(tr, x, z){ for(var i = 0; i < tr.obs.length; i++){ var o = tr.obs[i]; if(Math.hypot(x - o.x, z - o.z) < o.r + 2) return true; } return false; }
  function newPotato(G){
    var alive = G.karts.filter(function(k){ return !k.out; }); if(alive.length < 2) return;
    G.karts.forEach(function(k){ k.potato = false; });
    var k = alive[Math.floor(Math.random()*alive.length)]; k.potato = true; G.potT = 14 + Math.random()*8; G.potMax = G.potT; say(G, k, 'You have the Hot Potato! Bump someone!', 'bad');
  }

  // ---------------------------------------------------------------- computer drivers
  function aiDrive(G, k, dt){
    var tr = G.tr, a = k.ai || (k.ai = {lane:k.d, cur:k.d, t:0, skill:1, mult:1, itemT:2, rev:0}), inp = k.inp, sp = Math.abs(k.speed), i;
    inp.drift = 0; inp.item = 0; inp.brake = 0;
    if(tr.arena) return aiBattle(G, k, dt);
    a.t -= dt; if(a.t <= 0){ a.t = 2 + Math.random()*3; a.lane = (Math.random()*2 - 1)*(tr.hw - 2.6); }
    var lane = a.lane;
    if(k.mud > 0) lane += Math.sin(G.time*5 + k.i)*3;
    // things to dodge: rollers, robots and friends, and slime puddles
    for(i = 0; i < G.obst.length; i++){ var o = G.obst[i]; if(o.off > 0) continue; var ds = o.s - k.s; if(ds < -tr.L/2) ds += tr.L; if(ds > 0 && ds < 30 && Math.abs(o.d - a.cur) < o.r + 2.2) lane = o.d + (a.cur > o.d ? 1 : -1)*(o.r + 3.4); }
    for(i = 0; i < G.things.length; i++){ var th = G.things[i]; if(th.type !== 'slime' || th.s == null) continue; var ds2 = th.s - k.s; ds2 = ((ds2 % tr.L) + tr.L) % tr.L; if(ds2 < 24 && Math.abs(th.d - a.cur) < 2.6 && a.skill > 0.93) lane = th.d + (a.cur > th.d ? 1 : -1)*4; }
    var lim = tr.S[k.idx].lim - (tr.nowalls ? 4 : 1.6); lane = clamp(lane, -lim, lim);
    a.cur += (lane - a.cur)*Math.min(1, 2.2*dt);
    var look = 7 + sp*0.42, q = tr.at(k.s + look, a.cur, 0, tmp2), hd = Math.atan2(q.p.x - k.x, q.p.z - k.z), diff = wrapA(hd - k.h);
    inp.steer = clamp(-diff*2.6, -1, 1);
    var mc = 0; for(i = 2; i < 15; i++){ var sm = tr.S[(k.idx + i) % tr.n]; if(sm.ac > mc) mc = sm.ac; }
    var vlim = 0.9*2.1*k.st.turn/Math.max(mc, 0.001); if(k.zone === 'ice') vlim *= 0.8;
    inp.gas = k.speed < vlim ? 1 : 0; if(k.speed > vlim + 6) inp.brake = 1;
    // stuck against something: back up for a moment
    if(sp < 2.5 && G.state === 'run' && k.spin <= 0) k.stuck += dt; else k.stuck = Math.max(0, k.stuck - dt*2);
    if(k.stuck > 1.2 && a.rev <= 0) a.rev = 0.9;
    if(a.rev > 0){ a.rev -= dt; inp.gas = 0; inp.brake = 1; inp.steer = -inp.steer; if(a.rev <= 0) k.stuck = 0; }
    if(k.stuck > 4){ respawn(G, k); k.stuck = 0; }
    // rubber band against the leading player
    if(G.humans.length && !k.autoH){ var hp = -1e9; G.humans.forEach(function(h){ if(!h.out && h.prog > hp) hp = h.prog; }); var gap = k.prog - hp; a.mult = a.skill*G.cls.ai*(gap > 60 ? 0.93 : gap > 25 ? 0.97 : gap < -90 ? 1.07 : gap < -35 ? 1.03 : 1); } else a.mult = k.autoH ? 0.9 : a.skill*G.cls.ai;
    // items
    if(k.item && k.roll <= 0 && !k.autoH){ a.itemT -= dt; if(a.itemT <= 0){ var it = k.item, ok = true, t = ahead(G, k), dir = 0;
      if(it === 'comet' || it === 'squid' || it === 'tractor') ok = !!t && Math.abs(t.prog - k.prog) < 70;
      else if(it === 'warp' || it === 'blackhole') ok = k.rank > 1 && !k.rail;
      else if(it === 'fizz' || it === 'triple') ok = mc < 0.02;
      dir = aiDir(G, k, it, t); if(dir) ok = true;
      if(ok){ useItem(G, k, dir); G.aiAlt.all++; if(dir){ G.aiAlt.n++; G.aiAlt[it + (dir < 0 ? ':back' : ':ahead')] = (G.aiAlt[it + (dir < 0 ? ':back' : ':ahead')] || 0) + 1; } a.itemT = k.item ? 0.8 : 1.5 + Math.random()*4; } else a.itemT = 0.5; } }
  }
  // Should a computer racer throw this item the other way? Returns -1 (behind), 1 (ahead) or 0 (the usual way).
  // Each item gets one roll of the dice (k.altR) when it is picked up: on Easy the answer is nearly always "the usual
  // way", and on Easy it is never aimed at a player.
  function aiDir(G, k, it, t){
    var two = dirOf(k, it); if(!two) return 0;
    var ci = G.cfg.cls == null ? 1 : G.cfg.cls; if(!(k.altR < [0.12, 0.55, 0.8][ci])) return 0;
    var b = behind(G, k), gb = b ? k.prog - b.prog : 1e9, gf = t ? t.prog - k.prog : 1e9;
    if(two === 'f'){   // normally goes ahead: turn it round when someone is close behind and nobody is in reach in front
      if(!b || (ci === 0 && b.human >= 0)) return 0;
      var roll = it === 'comet' || (it === 'special' && k.R.id === 'toaster');
      if(roll) return gb < 30 && Math.abs(b.d - k.d) < 5.5 && (gf > 55 || gb < 14) ? -1 : 0;
      return gb < 50 && gf > 55 ? -1 : 0;
    }
    if(!t || (ci === 0 && t.human >= 0)) return 0;   // normally dropped behind: lob it ahead when someone is just in front
    return gf > 12 && gf < 40 && Math.abs(t.d - k.d) < 7 && !k.rail ? 1 : 0;
  }
  function aiBattle(G, k, dt){
    var tr = G.tr, a = k.ai, inp = k.inp, tx = 0, tz = 0, best = 1e9, i, flee = false;
    a.t -= dt;
    var holder = null; if(G.battle === 'potato') G.karts.forEach(function(q){ if(q.potato) holder = q; });
    if(G.battle === 'coins' && G.coins.length){ G.coins.forEach(function(c){ var d = Math.hypot(c.x - k.x, c.z - k.z); if(d < best){ best = d; tx = c.x; tz = c.z; } }); }
    else if(G.battle === 'potato' && holder && holder !== k){ flee = true; tx = k.x + (k.x - holder.x); tz = k.z + (k.z - holder.z); var lim = (tr.def.r || Math.min(tr.def.hx, tr.def.hz))*0.75; if(Math.hypot(tx, tz) > lim){ var ang = Math.atan2(k.z, k.x) + 0.9; tx = Math.cos(ang)*lim*0.8; tz = Math.sin(ang)*lim*0.8; } }
    else if(k.item || (G.battle === 'potato' && holder === k)){ G.karts.forEach(function(q){ if(q === k || q.out) return; var d = Math.hypot(q.x - k.x, q.z - k.z); if(d < best){ best = d; tx = q.x; tz = q.z; } }); }
    else { G.boxes.forEach(function(b){ if(b.t > 0) return; var d = Math.hypot(b.x - k.x, b.z - k.z); if(d < best){ best = d; tx = b.x; tz = b.z; } }); if(best > 1e8){ if(a.t <= 0){ a.t = 2; a.tx = (Math.random() - 0.5)*60; a.tz = (Math.random() - 0.5)*40; } tx = a.tx; tz = a.tz; } }
    // steer round obstacles
    for(i = 0; i < tr.obs.length; i++){ var o = tr.obs[i], dx = o.x - k.x, dz = o.z - k.z, d2 = Math.hypot(dx, dz); if(d2 < o.r + 7){ var fx = Math.sin(k.h), fz = Math.cos(k.h); if(dx*fx + dz*fz > 0){ var side = dx*fz - dz*fx > 0 ? 1 : -1; tx = k.x + fx*6 - fz*side*-8; tz = k.z + fz*6 + fx*side*-8; } } }
    var diff = wrapA(Math.atan2(tx - k.x, tz - k.z) - k.h);
    inp.steer = clamp(-diff*2.4, -1, 1); inp.gas = 1; inp.brake = 0;
    a.mult = 0.62*(G.battle === 'potato' && holder === k ? 1.12 : 1);
    if(Math.abs(k.speed) < 2 && G.state === 'run' && k.spin <= 0) k.stuck += dt; else k.stuck = Math.max(0, k.stuck - dt);
    if(k.stuck > 0.8 && a.rev <= 0) a.rev = 0.8;
    if(a.rev > 0){ a.rev -= dt; inp.gas = 0; inp.brake = 1; inp.steer = 1; if(a.rev <= 0) k.stuck = 0; }
    if(k.item && k.roll <= 0){ a.itemT -= dt; if(a.itemT <= 0){ var it = k.item, ok = true; if(it === 'comet' || it === 'squid' || it === 'special') ok = best < 45 && Math.abs(diff) < 0.5; var bd = 0, bci = G.cfg.cls == null ? 1 : G.cfg.cls; if(!ok && dirOf(k, it) === 'f' && best < 30 && Math.abs(diff) > 2.6 && k.altR < [0.12, 0.55, 0.8][bci]){ ok = true; bd = -1; G.aiAlt.n++; G.aiAlt[it + ':back'] = (G.aiAlt[it + ':back'] || 0) + 1; }   // the rival it is hunting is right behind: throw it backwards
      if(ok){ useItem(G, k, bd); G.aiAlt.all++; a.itemT = 1 + Math.random()*2.5; } else a.itemT = 0.3; } }
  }

  // ---------------------------------------------------------------- one kart, one step
  function respawn(G, k){
    k.nResp = (k.nResp || 0) + 1;
    var tr = G.tr; k.fall = 0; k.speed = 0; k.vy = 0; k.air = false; k.drift = null; k.boost = 0; k.spin = 0; k.invuln = 2; k.rail = false;
    if(tr.arena){ var sp = tr.spawn(k.i); k.x = sp.x; k.z = sp.z; k.y = 0; k.h = k.va = sp.h; return; }
    var s = k.safeS != null ? k.safeS : k.s, q = tr.at(s, 0, 0, tmp), guard = 0;
    while(tr.S[q.i].rail && guard++ < 60){ s -= 2.5; q = tr.at(s, 0, 0, tmp); }
    var ds = s - k.s; if(ds < -tr.L/2) ds += tr.L; else if(ds > tr.L/2) ds -= tr.L; k.prog += ds;
    k.x = q.p.x; k.y = q.p.y; k.z = q.p.z; k.h = k.va = Math.atan2(q.t.x, q.t.z); k.idx = q.i; k.s = ((s % tr.L) + tr.L) % tr.L; k.d = 0;
  }
  FK.respawnKart = respawn;
  function crossed(a, b, p, L){ // did we pass distance p going from a to b (forward, with wrap)?
    if(b < a - L/2) return p > a || p <= b;
    return b >= a && p > a && p <= b;
  }
  function stepKart(G, k, dt){
    var tr = G.tr, inp = k.inp, st = k.st, i;
    if(k.out) return;
    var wantItem = k.human >= 0 && inp.item;
    if(k.human < 0 || k.autoH) aiDrive(G, k, dt);
    ['boost', 'spin', 'shrink', 'mega', 'shield', 'invuln', 'scramble', 'mud', 'magnet', 'fly', 'dance', 'wallT', 'hop', 'noPass', 'heroT', 'hole', 'cosT', 'lavaT', 'smashCd'].forEach(function(key){ if(k[key] > 0) k[key] = Math.max(0, k[key] - dt); });
    if(k.frenzy > 0 && k.boost <= 0 && k.spin <= 0){ k.frenzy--; boost(k, 1.0); poof(G, k.x, k.y, k.z, 4, '#ff7a1a'); }
    if(k.roll > 0){ k.roll -= dt; if(k.roll <= 0){ pickItem(G, k); sfx(k, 'got'); } }
    if(k.fall > 0){ k.fall -= dt; k.y -= 20*dt; k.model.group.position.y = k.y; if(k.fall <= 0) respawn(G, k); place(G, k, dt); return; }
    var run = G.state === 'run', steer = run ? inp.steer : 0, gas = run ? inp.gas : 0, brake = run ? inp.brake : 0;
    if(k.scramble > 0) steer = -steer;
    if(k.spin > 0 || k.dance > 0){ gas = 0; steer = k.dance > 0 ? Math.sin(G.time*12)*0.8 : 0; brake = 0; k.spinA += dt*14; }
    var hadItem = !!k.item || k.roll > 0;
    if(wantItem && (!k.autoH || (FK.debug && !k.finished))) useItem(G, k, inp.dir || (inp.look ? -1 : 0));   // looking back, an item goes behind unless FORWARD is held (testing: the item button still works while the auto-driver steers)
    if(G.dbgItem && k.human >= 0 && !k.item && k.roll <= 0 && !k.finished){ k.item = G.dbgItem; k.itemN = G.dbgItem === 'triple' ? 3 : 1; }
    if(inp.horn && k.human >= 0) FK.sfx('horn' + (k.prof.horn || 0));
    if(k.smash && run && !k.finished){
      // Smash Truck: unlimited turbo - with the item slot empty, the item button is a boost, as often as you like - and
      // the horn button is the ground pound. (Testing: ?debug&auto&smashauto makes the auto-driver use both.)
      var sa = FK.debug && k.autoH && /[?&]smashauto/.test(location.search);
      if(sa && k.item && k.roll <= 0 && k.spin <= 0){ useItem(G, k, 0); hadItem = true; }
      if(((wantItem && !k.autoH) || (sa && k.boost <= 0.2)) && !hadItem && !k.item && k.roll <= 0 && k.spin <= 0 && k.dance <= 0){ boost(k, 1.6); k.turboN = (k.turboN || 0) + 1; }
      if((inp.horn || sa) && !(k.smashCd > 0) && k.spin <= 0) smashPound(G, k);
    }
    // speed
    var vmax = VMAX*G.cls.v*st.top*(k.ai && (k.human < 0 || k.autoH) ? k.ai.mult : 1);
    if(tr.arena && k.human >= 0) vmax *= 0.66;
    if(k.shrink > 0) vmax *= 0.62; if(k.mega > 0) vmax *= 1.12; if(k.mud > 0 && k.human < 0) vmax *= 0.88;
    var off = !tr.arena && !k.rail && Math.abs(k.d) > tr.hw + 1.1 && !k.air, fast = k.boost > 0 || k.mega > 0 || k.fly > 0;
    if(off && !fast) vmax *= 0.55;
    if(!fast && !k.air){ if(k.zone === 'sand' || k.zone === 'crack') vmax *= 0.8; else if(k.zone === 'water') vmax *= 0.88; else if(k.zone === 'cheese') vmax *= 0.72; }
    var target = gas ? vmax : 0;
    if(k.boost > 0) target = vmax*1.38;
    if(k.magnet > 0 && k.magT){ target = Math.max(target, vmax*1.32); var md = Math.hypot(k.magT.x - k.x, k.magT.z - k.z); if(md < 5 || k.magT.out) k.magnet = 0; }
    if(k.speed < target) k.speed = Math.min(target, k.speed + st.acc*(k.boost > 0 ? 2.4 : 1)*(k.speed < 0 ? 2 : 1)*dt);
    else if(k.speed > 0) k.speed = Math.max(target, k.speed - ((k.speed - target)*1.1 + 5)*dt);
    if(brake){ if(k.speed > 0.5) k.speed = Math.max(0, k.speed - 40*dt); else k.speed = Math.max(-10, k.speed - 16*dt); }
    else if(k.speed < 0 && !gas) k.speed = Math.min(0, k.speed + 18*dt);
    if(k.hole > 0){ k.speed = Math.max(-11, k.speed - 70*dt); k.spinA += dt*9; }
    var sp = Math.abs(k.speed), turn = 2.35*st.turn*Math.min(1, sp/7)*(1 - 0.26*Math.min(1, sp/40));
    // drifting: hold the drift button in a turn, let go for a boost
    if(inp.drift && !k.driftHeld){ if(!k.air && !k.rail && k.spin <= 0 && run){ k.hop = 0.2; sfx(k, 'hop'); if(sp > 11 && Math.abs(steer) > 0.25) k.drift = {dir:steer > 0 ? 1 : -1, charge:0, lvl:0}; } }
    else if(inp.drift && !k.drift && k.hop <= 0 && sp > 11 && Math.abs(steer) > 0.4 && !k.air && !k.rail && k.spin <= 0 && run){ k.drift = {dir:steer > 0 ? 1 : -1, charge:0, lvl:0}; }
    k.driftHeld = !!inp.drift;
    if(k.drift){
      var dr = k.drift; dr.charge += dt*(0.7 + 0.6*Math.max(0, steer*dr.dir));
      var lvl = dr.charge > 2.3 ? 3 : dr.charge > 1.35 ? 2 : dr.charge > 0.6 ? 1 : 0; if(lvl > dr.lvl){ dr.lvl = lvl; sfx(k, 'click'); }
      if(!inp.drift || sp < 8 || k.spin > 0 || k.rail){ if(dr.lvl && k.spin <= 0 && sp >= 8){ k.boost = Math.max(k.boost, [0, 0.55, 1.0, 1.6][dr.lvl]); sfx(k, 'mini'); } k.drift = null; }
    }
    var yaw = k.drift ? k.drift.dir*turn*(1.02 + 0.74*steer*k.drift.dir) : steer*turn*(k.speed < 0 ? -1 : 1);
    if(k.air) yaw *= 0.45;
    if(k.magnet > 0 && k.magT && k.human >= 0){ yaw += clamp(-wrapA(Math.atan2(k.magT.x - k.x, k.magT.z - k.z) - k.h)*2, -1, 1)*turn*0.5; }
    if(k.rail){ railStep(G, k, dt, steer); }
    else {
      k.h -= yaw*dt;
      var grip = 9.5*st.grip; if(k.zone === 'ice' && !k.air) grip *= 0.2; if(k.drift) grip *= 0.62; if(k.air) grip = 0.6; if(tr.lowg && tr.arena) grip *= 0.6;
      k.va += wrapA(k.h - k.va)*Math.min(1, grip*dt);
      k.x += Math.sin(k.va)*k.speed*dt; k.z += Math.cos(k.va)*k.speed*dt;
      if(tr.arena) arenaStep(G, k, dt); else trackStep(G, k, dt);
    }
    // pick-ups
    for(i = 0; i < G.boxes.length; i++){ var b = G.boxes[i]; if(b.t > 0) continue; var dx = b.x - k.x, dz = b.z - k.z; if(dx*dx + dz*dz < 5.5 && Math.abs(b.y - k.y) < 4){ b.t = tr.arena ? 4 : 2.5; if(!k.item && k.roll <= 0){ k.roll = k.human >= 0 ? 1.5 : 1; sfx(k, 'item'); } } }
    if(G.token && k.human >= 0){ var tk = G.token; if(Math.hypot(tk.x - k.x, tk.z - k.z) < 2.6 && Math.abs(tk.y - k.y) < 5){ G.scene.remove(tk.mesh); G.token = null; var got = FK.load('tokens', {}); got[G.cfg.def.id] = 1; FK.save('tokens', got); FK.sfx('token'); say(G, k, 'Hidden token found! A new part is unlocked in the Garage.', 'good'); } }
    if(G.coins){ for(i = G.coins.length - 1; i >= 0; i--){ var c = G.coins[i]; if(Math.hypot(c.x - k.x, c.z - k.z) < 2.2){ G.scene.remove(c.m); G.coins.splice(i, 1); k.coins++; sfx(k, 'coin'); } } }
    place(G, k, dt);
  }
  function railStep(G, k, dt, steer){   // loop-the-loop: the kart follows the road like a roller coaster
    var tr = G.tr; k.speed = Math.max(k.speed, 20); k.s += k.speed*dt; k.prog += k.speed*dt; if(k.s >= tr.L) k.s -= tr.L;
    k.d = clamp(k.d - steer*8*dt, -tr.hw + 1.2, tr.hw - 1.2);
    var q = tr.at(k.s, k.d, 0, tmp); k.x = q.p.x; k.y = q.p.y; k.z = q.p.z; k.idx = q.i; k.air = false; k.vy = 0;
    k.h = k.va = Math.atan2(q.t.x, q.t.z); k.zone = null;
    if(!tr.S[q.i].rail){ k.rail = false; k.h = k.va = Math.atan2(q.t.x, q.t.z); }
  }
  function trackStep(G, k, dt){
    var tr = G.tr, prevS = k.s, i;
    tr.locate(k.x, k.z, k.idx, loc, 10);
    var ds = loc.s - k.s; if(ds < -tr.L/2) ds += tr.L; else if(ds > tr.L/2) ds -= tr.L;
    k.prog += ds; k.s = loc.s; k.idx = loc.i; k.d = loc.d; k.zone = loc.zone; k.slope = loc.ty;
    if(loc.rail && k.speed > 2 && !k.air && Math.abs(loc.d) < tr.hw){ k.rail = true; return; }
    if(loc.rail && !k.air){ k.speed = Math.max(k.speed, 8); }
    // walls or the edge
    var ad = Math.abs(k.d);
    if(tr.nowalls && (k.air || k.fly > 0) && ad > tr.hw - 3){ var sg0 = k.d > 0 ? 1 : -1, ov0 = Math.min(ad - (tr.hw - 3), 26*dt); k.x -= loc.nx*ov0*sg0; k.z -= loc.nz*ov0*sg0; k.d -= ov0*sg0; ad = Math.abs(k.d); }   // a kind breeze keeps a flying kart over the road
    if(tr.nowalls){ if(ad > tr.hw + 1.5 && !k.air && k.fly <= 0){ k.fall = 1.1; k.drift = null; near(k, 'fall'); say(G, k, 'Whoops! Off the edge.', 'bad'); } else if(ad < tr.hw && !k.air) k.safeS = k.s; }
    else {
      var lim = loc.lim - (k.mega > 0 ? 0.5 : 0);
      if(ad > lim){
        var sg = k.d > 0 ? 1 : -1, over = ad - lim; k.x -= loc.nx*over*sg; k.z -= loc.nz*over*sg; k.d = lim*sg;
        var ta = Math.atan2(loc.tx, loc.tz), rel = wrapA(k.va - ta); if(Math.abs(rel) > PI/2){ ta += PI; rel = wrapA(k.va - ta); }
        var into = Math.abs(Math.sin(rel)); k.va = ta + rel*0.25; k.h += wrapA(k.va - k.h)*Math.min(1, 4*dt + into*0.15);
        if(k.wallT <= 0 && into > 0.25){ k.speed *= 1 - 0.45*into; near(k, 'bump'); }
        k.speed *= 1 - 0.9*dt; k.wallT = 0.25; if(k.drift && into > 0.3) k.drift = null;
      }
    }
    // height
    var gy = loc.y, Gr = tr.lowg ? 12 : 30; k.gy = gy;
    if(k.fly > 0){ k.y += (gy + 3.2 - k.y)*Math.min(1, 5*dt); k.air = true; k.vy = 0; }
    else if(k.air){ k.vy -= Gr*dt; k.y += k.vy*dt; if(k.y <= gy){ k.y = gy; k.air = false; k.gvy = 0; if(k.vy < -8) near(k, 'bump'); k.vy = 0; } }
    else { var gv = (gy - k.y)/dt; if(k.gvy - gv > Gr*dt*2.2 && k.speed > 14 && k.gvy > 1.5){ k.air = true; k.vy = k.gvy; k.y += k.vy*dt; } else { k.y = gy; k.gvy = lerp(k.gvy, gv, 0.5); } }
    // pads
    if(!k.air && k.speed > 5){
      for(i = 0; i < tr.jumps.length; i++){ if(crossed(prevS, k.s, tr.jumps[i].s, tr.L)){ k.vy = (tr.lowg ? 8.5 : 11.5)*(tr.def.jv || 1); k.air = true; k.boost = Math.max(k.boost, 0.5); k.drift = null; near(k, 'hop'); } }
      for(i = 0; i < tr.boosts.length; i++){ var bo = tr.boosts[i]; if(Math.abs(k.d - bo.d) < 3 && crossed(prevS, k.s, bo.s, tr.L)) boost(k, 1.1); }
    }
    if(k.zone === 'water' && k.speed > 12 && !k.air && k.human >= 0 && Math.random() < dt*3) FK.sfx('splash');
    if(!k.air && k.zone){
      if(k.zone === 'conv'){ k.x += loc.tx*7*dt; k.z += loc.tz*7*dt; }
      else if(k.zone === 'convb'){ k.x -= loc.tx*6*dt; k.z -= loc.tz*6*dt; }
      else if(k.zone === 'lava' && k.lavaT <= 0 && k.mega <= 0 && k.fly <= 0 && k.heroT <= 0){ k.lavaT = 1.6; k.vy = 9; k.air = true; k.drift = null; if(k.boost <= 0) k.speed *= 0.6; near(k, 'sizzle'); say(G, k, 'Hot hot hot!', 'bad'); }
      else if(k.zone === 'pull' && tr.bh){ var px = tr.bh.x - k.x, pz = tr.bh.z - k.z, pl = Math.hypot(px, pz) || 1; k.x += px/pl*3.6*dt; k.z += pz/pl*3.6*dt; }
    }
    // obstacles
    for(i = 0; i < G.obst.length; i++){
      var o = G.obst[i]; if(o.off > 0) continue; var dx = o.x - k.x, dz = o.z - k.z, rr = o.r + 0.9*k.scale;
      if(dx*dx + dz*dz < rr*rr && Math.abs(o.y - k.y) < 3){
        if(o.k === 'bat' || o.k === 'crab'){ o.off = 2.5; if(k.mega <= 0 && k.invuln <= 0){ k.speed *= 0.55; say(G, k, o.k === 'bat' ? 'Squeak!' : 'Pinch!'); near(k, o.k === 'bat' ? 'squawk' : 'click'); } }
        else if(o.k === 'cone'){ o.off = 4; k.speed *= 0.85; near(k, 'bump'); }
        else if(o.k === 'rubble'){ o.off = 6; poof(G, o.x, o.y + 0.6, o.z, 4.5, '#8a74c8'); if(!(k.smash || k.mega > 0 || k.boost > 0)) k.speed *= 0.78; near(k, 'bump'); if(k.human >= 0) G.shake = Math.max(G.shake || 0, 0.15); }   // Smash City: breaks apart
        else if(o.k === 'barrel'){ o.off = 4; poof(G, o.x, o.y + 0.6, o.z, 3.5, FK.SMASH.green); k.speed *= 0.9; if(!k.air && k.fly <= 0){ k.vy = 6.5; k.air = true; k.drift = null; } near(k, 'hop'); }   // Smash City: boing
        else if(o.k === 'snowman'){ o.off = 6; poof(G, o.x, o.y, o.z, 4); if(k.mega <= 0 && k.boost <= 0) hit(G, k, 'spin'); else near(k, 'bump'); }
        else if(o.k === 'spinner' || o.k === 'moonrock'){ var dn0 = Math.hypot(dx, dz) || 1; k.x = o.x - dx/dn0*rr; k.z = o.z - dz/dn0*rr; if(k.wallT <= 0){ k.speed *= 0.7; near(k, 'bump'); } k.wallT = 0.25; }
        else if(o.k === 'stomper'){ if(o.up || k.mega > 0) continue; hit(G, k, 'squash'); }
        else { if(k.mega > 0) continue; hit(G, k, 'spin'); var dn = Math.hypot(dx, dz) || 1; k.x -= dx/dn*1.2; k.z -= dz/dn*1.2; }
      }
    }
    // laps
    var lap = Math.floor(k.prog/tr.L);
    if(lap > k.lap && !k.finished){
      k.lap = lap; var now = G.time, lt = now - k.lapStart; k.lapStart = now; if(lap >= 1 && (!k.best || lt < k.best)) k.best = lt; k.lastLap = lt;
      if(G.mode === 'ko'){ koLap(G, lap); if(!k.out) say(G, k, 'Lap ' + (lap + 1), 'good'); }
      else if(lap >= G.laps){ k.finished = true; k.ftime = now; k.autoH = true; k.item = null; k.drift = null; if(k.human >= 0){ FK.sfx(k.rank <= 3 ? 'finish' : 'lose'); } }
      else if(k.human >= 0){ FK.sfx('lap'); say(G, k, lap === G.laps - 1 ? 'Final lap!' : 'Lap ' + (lap + 1) + ' of ' + G.laps, 'good'); }
    }
    // wrong way
    var fwd = Math.sin(k.h)*loc.tx + Math.cos(k.h)*loc.tz; if(fwd < -0.4 && k.speed > 4 && k.spin <= 0) k.wrong += dt; else k.wrong = 0;
  }
  function koLap(G, lap){
    if(lap <= (G.koLap || 0)) return; G.koLap = lap; rankKarts(G);
    var alive = G.order.filter(function(q){ return !q.out; }); if(alive.length < 2) return;
    var last = alive[alive.length - 1]; last.out = true; last.outT = G.time; last.place = alive.length; last.model.group.visible = false; poof(G, last.x, last.y, last.z, 5);
    G.msgs.push({h:-1, text:last.name + ' is knocked out!', cls:last.human >= 0 ? 'bad' : ''}); if(nearHuman(G, last.x, last.z, 1e6)) FK.sfx(last.human >= 0 ? 'lose' : 'pop');
    if(alive.length === 2){ var w = alive[0]; w.finished = true; w.ftime = G.time; w.autoH = true; if(w.human >= 0) FK.sfx('finish'); }
  }
  function arenaStep(G, k, dt){
    var tr = G.tr, def = tr.def, i, hitWall = false;
    if(def.shape === 'round'){ var r = Math.hypot(k.x, k.z), lim = def.r - 1; if(r > lim){ k.x *= lim/r; k.z *= lim/r; hitWall = true; var na = Math.atan2(k.x, k.z); bounce(k, na + PI, dt); } }
    else { if(Math.abs(k.x) > def.hx - 1){ k.x = (def.hx - 1)*(k.x > 0 ? 1 : -1); bounce(k, k.x > 0 ? -PI/2 : PI/2, dt); } if(Math.abs(k.z) > def.hz - 1){ k.z = (def.hz - 1)*(k.z > 0 ? 1 : -1); bounce(k, k.z > 0 ? PI : 0, dt); } }
    for(i = 0; i < tr.obs.length; i++){ var o = tr.obs[i], dx = k.x - o.x, dz = k.z - o.z, d = Math.hypot(dx, dz), rr = o.r + 1; if(d < rr){ k.x = o.x + dx/d*rr; k.z = o.z + dz/d*rr; bounce(k, Math.atan2(dx, dz), dt); } }
    var Gr = tr.lowg ? 12 : 30;
    if(k.fly > 0){ k.y += (3.2 - k.y)*Math.min(1, 5*dt); k.air = true; k.vy = 0; }
    else if(k.air){ k.vy -= Gr*dt; k.y += k.vy*dt; if(k.y <= 0){ k.y = 0; k.air = false; k.vy = 0; } } else k.y = 0;
    k.slope = 0; k.gy = 0;
  }
  function bounce(k, nrm, dt){   // nrm: direction pointing back into the arena
    var rel = wrapA(k.va - nrm); if(Math.abs(rel) > PI/2 && k.speed > 0){ var into = -Math.cos(rel); k.va = nrm + (rel > 0 ? 1 : -1)*(PI/2 - 0.15); k.h += wrapA(k.va - k.h)*0.3; if(k.wallT <= 0){ k.speed *= 1 - 0.5*into; near(k, 'bump'); } k.wallT = 0.25; }
    else if(k.speed < 0 && Math.abs(rel) < PI/2){ k.speed *= 0.5; }
  }
  // put the 3D model where the kart is
  function place(G, k, dt){
    var g = k.model.group, tr = G.tr;
    var sc = k.mega > 0 ? 1.9 : k.shrink > 0 ? 0.5 : 1; k.scale = lerp(k.scale, sc, Math.min(1, 6*dt + 0.001));
    g.scale.setScalar(k.scale);
    var hop = k.hop > 0 ? Math.sin((0.2 - k.hop)/0.2*PI)*0.45 : 0, bob = k.dance > 0 ? Math.abs(Math.sin(G.time*12))*0.5 : 0;
    g.position.set(k.x, k.y + hop + bob, k.z);
    var lean = k.drift ? -k.drift.dir*0.42 : 0; k.tilt = lerp(k.tilt, lean - (k.air ? 0 : k.inp.steer*0.06), Math.min(1, 10*dt + 0.001));
    if(k.rail){ var q = tr.at(k.s, k.d, 0, tmp); g.quaternion.setFromRotationMatrix(m4.makeBasis(v3.copy(q.n), q.u, q.t)); }
    else { var pitch = k.air ? clamp(-k.vy*0.03, -0.4, 0.4) : -Math.asin(clamp(k.slope || 0, -0.9, 0.9)); g.rotation.set(pitch, k.h + k.tilt + (k.spin > 0 || k.hole > 0 ? k.spinA : 0), 0, 'YXZ'); }
    k.model.tilt.rotation.z = k.drift ? k.drift.dir*0.1 : 0;
    k.wsteer = lerp(k.wsteer || 0, k.air || k.rail ? 0 : -k.inp.steer*0.38, Math.min(1, 12*dt + 0.001)); FK.spinWheels(k.model, k.speed*dt/(k.scale || 1), k.wsteer, G.time);
    k.model.shadow.visible = !k.rail && k.fall <= 0; k.model.shadow.position.y = 0.09 + ((k.gy == null ? k.y : Math.min(k.gy, k.y)) - k.y - hop - bob)/k.scale;
    var sp = k.model.sparks; sp.visible = !!(k.drift && k.drift.lvl > 0); if(sp.visible){ sp.material.color.set(['#fff', '#5dd6ff', '#ffa02e', '#ff4fd8'][k.drift.lvl]); sp.scale.y = 0.6 + Math.random()*1.4; }
    var fl = k.model.flame; fl.visible = k.boost > 0 || k.fly > 0; if(fl.visible) fl.scale.set(1, 1, 0.7 + Math.random()*0.6);
    if(k.shield > 0){ if(!k.bub){ k.bub = FK.bubbleMesh(); k.bub.position.y = 1.1; g.add(k.bub); } k.bub.visible = true; if(k.R.id === 'laurel') k.bub.material.color.set('#ff9ac0'); } else if(k.bub) k.bub.visible = false;
    g.visible = !k.out && !(k.invuln > 0 && k.spin <= 0 && k.heroT <= 0 && k.fall <= 0 && Math.floor(G.time*14) % 2 === 0 && k.shield <= 0 && !k.justSpawn);
    if(k.scramble > 0) g.visible = Math.random() > 0.3;
    if(k.bal) k.bal.rotation.z = Math.sin(G.time*3 + k.i)*0.08;
    if(k.cos){ k.cos.visible = k.cosT > 0; k.model.racer.visible = !(k.cosT > 0); }
  }

  // ---------------------------------------------------------------- the whole world, one step
  FK.Race.prototype.step = function(dt){
    var G = this, tr = G.tr, i, j;
    if(G.state === 'count'){ var c0 = Math.ceil(G.count); G.count -= dt; var c1 = Math.ceil(G.count); if(c1 !== c0 && c1 >= 1 && c1 <= 3) FK.sfx('beep'); if(G.count <= 0){ G.state = 'run'; FK.sfx('go'); G.karts.forEach(function(k){ if(k.human >= 0 && k.revT != null && k.revT > 0.15 && k.revT < 0.9){ k.boost = 1.2; FK.sfx('boost'); G.msgs.push({h:k.human, text:'Rocket start!', cls:'good', face:'happy'}); } }); } else G.karts.forEach(function(k){ if(k.human >= 0){ if(k.inp.gas){ if(!k.revOn){ k.revOn = true; k.revT = G.count; } } else { k.revOn = false; k.revT = null; } } }); }
    if(G.state === 'run' || (G.state === 'end' && !G.battle)) G.time += dt;
    G.wt = (G.wt || 0) + dt; if(tr.tick) for(i = 0; i < tr.tick.length; i++) tr.tick[i](dt, G.wt);
    for(i = G.holes.length - 1; i >= 0; i--){ var bh = G.holes[i], hk = bh.k; if(hk.hole > 0 && !hk.out){ bh.m.position.set(hk.x - Math.sin(hk.h)*3, hk.y + 1.1, hk.z - Math.cos(hk.h)*3); bh.m.rotation.set(1.2, G.wt*6, 0); bh.m.scale.setScalar(Math.min(0.75, hk.hole*1.5)); } else { G.scene.remove(bh.m); bh.m.geometry.dispose(); G.holes.splice(i, 1); } }
    // moving things on the road
    for(i = 0; i < G.obst.length; i++){
      var o = G.obst[i]; if(o.off > 0) o.off -= dt;
      var slow = o.k === 'robot' || o.k === 'rover';
      if(o.move) o.d = o.d0 + Math.sin(G.time*(slow ? 0.55 : 0.9) + o.ph)*o.move;
      var q = tr.at(o.s, o.d, 0, tmp); o.x = q.p.x; o.y = q.p.y; o.z = q.p.z; o.mesh.position.copy(q.p);
      if(o.k === 'bat'){ o.mesh.position.y += 0.4 + Math.sin(G.time*5 + o.ph)*0.5; o.mesh.rotation.y = Math.atan2(q.t.x, q.t.z) + PI; }
      else if(slow || o.k === 'crab') o.mesh.rotation.y = Math.atan2(q.n.x, q.n.z) + (Math.cos(G.time*(slow ? 0.55 : 0.9) + o.ph) < 0 ? PI : 0) + (o.k === 'crab' ? PI/2 : 0);
      else if(o.k === 'spinner') o.mesh.rotation.y = G.wt*1.4;
      else if(o.k === 'meatball' || o.k === 'tumble' || o.k === 'boulder'){ o.mesh.rotation.y = G.wt*3 + o.ph; }
      else if(o.k === 'stomper'){ var ph = (G.wt*0.42 + o.ph) % 1, hgt = ph < 0.3 ? 0 : ph < 0.45 ? (ph - 0.3)/0.15 : ph < 0.9 ? 1 : 1 - (ph - 0.9)/0.1; o.up = hgt > 0.25; if(o.wasUp && !o.up && nearHuman(G, o.x, o.z, 70)) FK.sfx('stomp'); o.wasUp = o.up; o.mesh.position.y += hgt*7; o.mesh.rotation.y = Math.atan2(q.t.x, q.t.z); }
      o.mesh.visible = o.off <= 0;
    }
    for(i = 0; i < G.karts.length; i++){ var k = G.karts[i]; k.nearH = false; for(j = 0; j < G.humans.length; j++){ var h = G.humans[j]; if(h !== k && Math.abs(h.x - k.x) + Math.abs(h.z - k.z) < 60) k.nearH = true; } stepKart(G, k, dt); }
    // karts bumping karts
    for(i = 0; i < G.karts.length; i++){ var a = G.karts[i]; if(a.out || a.fall > 0 || a.fly > 0) continue;
      for(j = i + 1; j < G.karts.length; j++){ var b = G.karts[j]; if(b.out || b.fall > 0 || b.fly > 0) continue;
        var dx = b.x - a.x, dz = b.z - a.z, rr = 1.05*(a.scale + b.scale), d2 = dx*dx + dz*dz;
        if(d2 < rr*rr && d2 > 1e-4 && Math.abs(a.y - b.y) < 2.2){
          var d = Math.sqrt(d2), ov = rr - d, wa = a.st.w*(a.mega > 0 ? 4 : 1)*(a.shrink > 0 ? 0.4 : 1)*(a.smash ? 1.6 : 1), wb = b.st.w*(b.mega > 0 ? 4 : 1)*(b.shrink > 0 ? 0.4 : 1)*(b.smash ? 1.6 : 1), fa = wb/(wa + wb), fb = wa/(wa + wb);
          if(!a.rail){ a.x -= dx/d*ov*fa; a.z -= dz/d*ov*fa; } if(!b.rail){ b.x += dx/d*ov*fb; b.z += dz/d*ov*fb; }
          if(a.mega > 0 && b.mega <= 0) hit(G, b, 'squash', a); else if(b.mega > 0 && a.mega <= 0) hit(G, a, 'squash', b);
          else if(a.heroT > 0) hit(G, b, 'spin', a); else if(b.heroT > 0) hit(G, a, 'spin', b);
          else if(a.bumpT !== b.i || G.time - (a.bumpAt || 0) > 0.4){ a.bumpT = b.i; a.bumpAt = G.time; if(a.human >= 0 || b.human >= 0) FK.sfx('bump'); var sa = a.speed, sb = b.speed; a.speed = lerp(sa, sb, 0.25*fa); b.speed = lerp(sb, sa, 0.25*fb); }
          if(G.battle === 'potato' && (a.potato || b.potato)){ var from = a.potato ? a : b, to = a.potato ? b : a; if(from.noPass <= 0){ from.potato = false; to.potato = true; to.noPass = 1.2; from.noPass = 0.3; FK.sfx('throw_'); say(G, to, 'You have the Hot Potato!', 'bad'); say(G, from, 'Passed it!', 'good'); } }
        }
      }
    }
    // thrown things
    for(i = G.things.length - 1; i >= 0; i--){
      var th = G.things[i], dead = false; th.ttl -= dt; th.arm -= dt;
      if(th.type === 'slime' && th.fly > 0){   // a lobbed puddle in the air
        th.fly -= dt; var fu = clamp(1 - th.fly/th.fly0, 0, 1);
        th.x = lerp(th.x0, th.tx, fu); th.z = lerp(th.z0, th.tz, fu); th.y = lerp(th.y0, th.ty, fu) + Math.sin(fu*PI)*4.2; th.mesh.rotation.set(fu*9, fu*5, 0);
        if(th.fly <= 0){ th.x = th.tx; th.y = th.ty; th.z = th.tz; if(th.q) th.mesh.quaternion.copy(th.q); else th.mesh.rotation.set(0, 0, 0); poof(G, th.x, th.y - 0.6, th.z, 2.2, th.col || '#8dff5a'); if(nearHuman(G, th.x, th.z, 60)) FK.sfx('splat'); }
      } else if(th.type === 'slime'){
        for(j = 0; j < G.karts.length; j++){ var kk = G.karts[j]; if(kk.out || kk.air || (kk === th.owner && th.arm > 0)) continue; if(Math.hypot(kk.x - th.x, kk.z - th.z) < 1.5 + kk.scale*0.5 && Math.abs(kk.y - th.y) < 2){ if(!hit(G, kk, 'spin', th.owner) && kk.shield <= 0 && kk.invuln <= 0.8) continue; dead = true; break; } }
      } else {
        if(tr.arena){
          if(th.type === 'squid' && th.target && !th.target.out){ var want = Math.atan2(th.target.x - th.x, th.target.z - th.z); th.h += clamp(wrapA(want - th.h), -3*dt, 3*dt); }
          th.x += Math.sin(th.h)*th.v*dt; th.z += Math.cos(th.h)*th.v*dt; th.y = 0;
          var def = tr.def, outW = def.shape === 'round' ? Math.hypot(th.x, th.z) > def.r - 1 : (Math.abs(th.x) > def.hx - 1 || Math.abs(th.z) > def.hz - 1);
          if(outW){ if(th.type === 'comet' && !th.bounced && def.shape !== 'round'){ th.bounced = true; if(Math.abs(th.x) > def.hx - 1) th.h = -th.h; else th.h = PI - th.h; th.x = clamp(th.x, -def.hx + 1.2, def.hx - 1.2); th.z = clamp(th.z, -def.hz + 1.2, def.hz - 1.2); } else th.ttl = 0; }
          for(j = 0; j < tr.obs.length; j++){ if(Math.hypot(th.x - tr.obs[j].x, th.z - tr.obs[j].z) < tr.obs[j].r + 0.6) th.ttl = Math.min(th.ttl, 0); }
          th.mesh.rotation.y = th.h;
        } else {
          var tv = th.v;
          if(th.type === 'squid' && th.target && !th.target.out){
            th.d += clamp(th.target.d - th.d, -9*dt, 9*dt); var gap = th.target.s - (((th.s % tr.L) + tr.L) % tr.L); if(gap < -tr.L/2) gap += tr.L; else if(gap > tr.L/2) gap -= tr.L;
            if(Math.abs(gap) < 9 && Math.abs(th.target.d - th.d) > 1.2) tv = th.target.speed + clamp(gap*4, -14, 14);   // right beside its target but in another lane: keep level and slide across instead of shooting past
            else if(th.rev ? gap > 6 : gap < -6) th.ttl = Math.min(th.ttl, 0.3);
          }
          th.s += tv*dt;
          var q2 = tr.at(th.s, th.d, 0.1, tmp); th.x = q2.p.x; th.y = q2.p.y; th.z = q2.p.z;
          th.mesh.quaternion.setFromRotationMatrix(m4.makeBasis(v3.copy(q2.n), q2.u, q2.t));
          if(th.type === 'comet' && !th.big) th.mesh.rotateX(G.time*12);
        }
        for(j = 0; j < G.karts.length && !dead; j++){ var k2 = G.karts[j]; if(k2 === th.owner || k2.out) continue; if(th.type === 'squid' && th.target && k2 !== th.target) continue; var rr2 = (th.big ? 3.4 : 2.3) + k2.scale*0.4; if(Math.hypot(k2.x - th.x, k2.z - th.z) < rr2 && Math.abs(k2.y - th.y) < 3){ if(th.type === 'comet') explode(G, th); else hit(G, k2, 'spin', th.owner); dead = true; } }
        if(!dead && th.ttl <= 0){ if(th.type === 'comet'){ th.ttl = -1; explode(G, th); } else poof(G, th.x, th.y, th.z, 2, '#ffd23a'); dead = true; }
      }
      if(th.ttl <= 0) dead = true;
      if(dead){ G.scene.remove(th.mesh); th.mesh.geometry.dispose(); G.things.splice(i, 1); } else th.mesh.position.set(th.x, th.y, th.z);
    }
    // item boxes spin and come back
    if(G.boxMesh){ for(i = 0; i < G.boxes.length; i++){ var bx = G.boxes[i]; if(bx.t > 0) bx.t -= dt; var s = bx.t > 0 ? 0.001 : 1; m4.makeRotationY(G.time*1.5 + i).scale(v3.set(s, s, s)).setPosition(bx.x, bx.y + Math.sin(G.time*2 + i)*0.2, bx.z); G.boxMesh.setMatrixAt(i, m4); } G.boxMesh.instanceMatrix.needsUpdate = true; }
    if(G.token) G.token.mesh.rotation.y += dt*3;
    if(G.coins) G.coins.forEach(function(c){ c.m.rotation.y += dt*3; });
    for(i = G.fx.length - 1; i >= 0; i--){ var f = G.fx[i]; f.t += dt; var u = f.t/f.life; f.m.scale.setScalar(0.3 + u*f.r); f.m.material.opacity = 0.8*(1 - u); if(u >= 1){ G.scene.remove(f.m); f.m.material.dispose(); G.fx.splice(i, 1); } }
    rankKarts(G);
    if(G.shake > 0) G.shake -= dt; if(G.flash > 0) G.flash -= dt;
    // battle rules
    if(G.battle && G.state === 'run'){
      if(G.timeLeft != null){ G.timeLeft -= dt; }
      if(G.battle === 'coins'){ if(G.coins.length < 10 && Math.random() < dt*2) spawnCoin(G); }
      if(G.battle === 'potato'){
        var holder = null; G.karts.forEach(function(k3){ if(k3.potato && !k3.out) holder = k3; });
        if(!holder) newPotato(G); else { G.potT -= dt; G.potMesh.visible = true; G.potMesh.position.set(holder.x, holder.y + holder.model.top*holder.scale + 1.2 + Math.sin(G.time*10)*0.15, holder.z); G.potMesh.rotation.y += dt*4; var u2 = 1 - G.potT/G.potMax; G.potMesh.material.color.setRGB(1, 1 - u2*0.7, 1 - u2*0.8); G.potMesh.scale.setScalar(1 + u2*0.5 + (G.potT < 3 ? Math.sin(G.time*30)*0.15 : 0));
          if(G.potT <= 0){ poof(G, holder.x, holder.y, holder.z, 8, '#ff7a1a'); FK.sfx('boom'); holder.potato = false; holder.spin = 1.2; holder.spinA = 0; if(holder.human >= 0) G.msgs.push({h:holder.human, text:'POP!', cls:'bad', face:'dizzy'}); loseBalloon(G, holder); G.msgs.push({h:-1, text:'The potato popped on ' + holder.name + '!', cls:''}); G.potMesh.visible = false; newPotato(G); } }
      }
      var alive = G.karts.filter(function(k4){ return !k4.out; }), hAlive = G.humans.filter(function(k5){ return !k5.out; });
      if((G.battle !== 'coins' && (alive.length <= 1 || !hAlive.length)) || (G.timeLeft != null && G.timeLeft <= 0)){ G.state = 'end'; G.endT = 2.2; FK.sfx(hAlive.length && G.order[0].human >= 0 ? 'finish' : 'lose'); }
    }
    // the end of a race
    if(!G.battle && G.state === 'run'){
      var racing = G.humans.filter(function(k6){ return !k6.finished && !k6.out; });
      if(!racing.length){ G.state = 'end'; G.endT = G.mode === 'tt' ? 1.5 : 3; }
      if(G.mode === 'ko'){ var left = G.karts.filter(function(k7){ return !k7.out; }); if(left.length <= 1){ G.state = 'end'; G.endT = 2.5; } }
    }
    if(G.state === 'end'){ G.endT -= dt; if(G.endT <= 0){ G.state = 'done'; finish(G); } }
    // time-trial ghost
    if(G.rec && G.state === 'run'){ G.recT -= dt; if(G.recT <= 0){ G.recT += 0.1; var kk0 = G.karts[0]; G.rec.push(Math.round(kk0.x*10), Math.round(kk0.y*10), Math.round(kk0.z*10), Math.round(kk0.h*100)); } }
    if(G.ghost){ var gd = G.ghost.d, fi = G.time/0.1, i0 = Math.floor(fi), fr = fi - i0, gm = G.ghost.m.group; if(i0*4 + 7 < gd.length){ gm.visible = true; gm.position.set(lerp(gd[i0*4], gd[i0*4 + 4], fr)/10, lerp(gd[i0*4 + 1], gd[i0*4 + 5], fr)/10, lerp(gd[i0*4 + 2], gd[i0*4 + 6], fr)/10); gm.rotation.y = gd[i0*4 + 3]/100 + wrapA(gd[i0*4 + 7]/100 - gd[i0*4 + 3]/100)*fr; FK.spinWheels(G.ghost.m, G.ghost.p ? Math.min(3, gm.position.distanceTo(G.ghost.p)) : 0, 0); (G.ghost.p || (G.ghost.p = new T.Vector3())).copy(gm.position); } else gm.visible = false; }
  };
  function finish(G){
    rankKarts(G);
    var res = G.order.map(function(k, i){ return {kart:k, rank:i + 1, name:k.name, racer:k.R.id, human:k.human, time:k.finished ? k.ftime : null, best:k.best, coins:k.coins, balloons:k.balloons, out:k.out}; });
    G.results = res; if(G.cfg.onEnd) G.cfg.onEnd(res, G);
  }
  FK.Race.prototype.dispose = function(){
    this.scene.traverse(function(o){ if(o.geometry && o.geometry !== FK.PRIM.cone && o.geometry !== FK.PRIM.sphLo && !(o.geometry.userData && o.geometry.userData.shared)) o.geometry.dispose(); });
    this.karts.forEach(function(k){ if(k.model.person) k.model.person.dispose(); }); if(this.ghost && this.ghost.m.person) this.ghost.m.person.dispose();   // the family models share their geometry: only their own colour textures go
  };
  FK.Race.prototype.useItem = function(k, dir){ useItem(this, k, dir); };
  FK.Race.prototype.hit = function(k, kind){ return hit(this, k, kind); };
})();

// Erica: Hometown Hero - problems to solve: the step engine, the 15 story chapters, small town problems and the family's wants.
(function(){
'use strict';
var E = window.E, W = E.world, $ = E.$, Q = E.Q = {cur:null, idleT:12};
var pl = W.pl;
function noop(){}
function near(p, r, yr){ return W.dist(p, pl) < r && Math.abs((p.y || 0) - pl.y) < (yr || 3); }

// ---------- step types ----------
var TY = {
  talk:{
    begin:function(st, s){ var n = st.npc = W.npc(s.who); if(!n) return done(); if(s.at){ var p = W.loc(s.at, 2); W.placeNpc(n, p.x, p.z); } else if(n.fam && n.state !== 'follow'){ W.settle(n); n.state = 'stay'; } W.setMark(n, s.icon || 'problem'); },
    target:function(st){ return st.npc; },
    interact:function(st, s){ var n = st.npc; if(n && near(n, 3.4, 4)) return {label:'Talk', fn:function(){ E.ui.say(s.lines, done); }}; },
    end:function(st){ if(st.npc){ W.setMark(st.npc, null); if(st.npc.fam && st.npc.state === 'stay') st.npc.state = 'idle'; } }
  },
  goto:{ begin:function(st, s){ st.p = W.loc(s.at, 1); }, target:function(st){ return st.p; }, update:function(st, s){ if(near(st.p, s.r || 3.5, 3)) done(); } },
  use:{
    begin:function(st, s){ var c = W.loc(s.at, 3), n = s.n || 1; for(var i = 0; i < n; i++){ var p = n > 1 ? W.ring(c, n, s.spread || 8, i) : c; st.ents.push(W.addEnt({prop:s.obj, arg:s.arg, x:p.x, z:p.z, y:p.y > 1 ? p.y : undefined, rad:s.rad || .7, bob:s.bob})); } },
    target:function(st){ return nearest(st.ents, function(e){ return !e.used; }); },
    interact:function(st, s){ var e = nearest(st.ents, function(x){ return !x.used; }); if(e && near(e, 2.6 + e.rad, 3)) return {label:s.verb || 'Use', fn:function(){ e.used = true; E.sfx('ding'); W.sparks.burst(e.x, e.y + 1, e.z, 16, 0xffe36a, 3); if(s.gone !== false && s.gone){ W.removeEnt(e); } st.n++; if(st.n >= (s.n || 1)) done(); else setObj(); }}; }
  },
  carry:{
    begin:function(st, s){
      var c = W.loc(s.from, 4), n = s.n || 1; st.to = s.to; st.dest = dest(s.to);
      for(var i = 0; i < n; i++){ var p = n > 1 ? W.ring(c, n, s.spread || 3.5, i) : c; var e = W.addEnt({prop:s.obj, arg:s.arg, x:p.x, z:p.z, y:c.y > 1 ? c.y : undefined, liftable:1, heavy:s.heavy, rad:s.rad || (s.heavy ? 2 : .5), yaw:i*1.3, veh:0}); st.ents.push(e); if(s.under){ st.ents.push(W.addEnt({prop:s.under, x:p.x, z:p.z, rad:.1})); } }
      if(s.bin && s.to.indexOf('npc:') !== 0){ var d = st.dest; st.ents.push(W.addEnt({prop:s.bin, x:d.x, z:d.z, y:d.y > 1 ? d.y : undefined, rad:.4, isBin:1})); }
    },
    target:function(st){ if(pl.carry && st.ents.indexOf(pl.carry) >= 0) return st.dest; return nearest(st.ents, function(e){ return e.liftable && !e.delivered; }) || st.dest; },
    update:function(st, s){
      if(st.to.indexOf('npc:') === 0) st.dest = dest(st.to);
      var d = st.dest, R = s.r || (s.heavy ? 6 : 3);
      for(var i = 0; i < st.ents.length; i++){ var e = st.ents[i]; if(!e.liftable || e.delivered) continue;
        var ok = e.carried ? (W.dist(pl, d) < R && Math.abs(pl.y - (d.y || 0)) < 3) : (W.dist(e, d) < R && Math.abs(e.y - (d.y || 0)) < 3);
        if(ok){ if(e.carried) W.dropCarry(); e.delivered = true; e.liftable = false; var a = st.n*1.7, rr = s.heavy ? 2.5 + (st.n % 2)*3 : .7 + st.n*.25, q = d.inside || d.y > 1 ? {x:d.x + Math.cos(a)*.6, z:d.z + Math.sin(a)*.6} : W.freeSpot(d.x + Math.cos(a)*rr, d.z + Math.sin(a)*rr, e.rad*.6);
          e.x = q.x; e.z = q.z; e.y = W.groundAt(q.x, q.z, (d.y || 0) + .3); e.mesh.rotation.set(0, e.yaw, 0); st.n++; E.sfx('ding'); W.sparks.burst(e.x, e.y + 1, e.z, 16, 0xffe36a, 3); if(s.gone) W.removeEnt(e); if(st.n >= (s.n || 1)) return done(); setObj(); }
      }
    }
  },
  'catch':{
    begin:function(st, s){ var p = W.loc(s.at, 5); st.ent = W.addEnt({prop:s.obj, x:p.x, z:p.z, rad:.5, run:{speed:s.speed || 8.5, scare:s.scare || 9, home:{x:p.x, z:p.z}, leash:s.leash || 30, t:0, dir:0, go:0, cat:s.obj === 'cat'}}); st.ents.push(st.ent); },
    target:function(st){ return st.ent; },
    caught:function(st, s, e){ if(e !== st.ent) return; E.sfx(s.obj === 'dog' ? 'bark' : 'meow'); W.sparks.burst(e.x, e.y + .6, e.z, 16, 0xffe36a, 3); e.run = null; if(s.follow){ e.follow = true; keep(e); } done(); }
  },
  fix:{
    begin:function(st, s){ var c = W.loc(s.at, 6), n = s.n || 1; for(var i = 0; i < n; i++){ var p = n > 1 ? W.ring(c, n, s.spread || 12, i) : c; st.ents.push(W.addEnt({prop:s.obj, arg:s.arg, x:p.x, z:p.z, y:c.y > 1 ? c.y : undefined, broken:1, smoke:s.smoke, sparkY:s.sparkY || 1, rad:s.rad || .8, yaw:i})); } },
    target:function(st){ return nearest(st.ents, function(e){ return e.broken; }); },
    fixed:function(st, s, e){ if(st.ents.indexOf(e) < 0) return; st.n++; if(st.n >= (s.n || 1)) done(); else setObj(); }
  },
  tidy:{
    begin:function(st, s){
      var c = W.loc(s.at, 7), n = s.n || 8, objs = s.objs || ['toy', 'sock'], cols = [0x3a8ae0, 0xe04a4a, 0xf2c400, 0x4ab04a, 0xf0f0f0, 0x9a5ae0];
      var b = W.addEnt({prop:s.bin || 'basket', x:c.x, z:c.z, rad:.5}); st.bin = b; st.ents.push(b);
      for(var i = 0; i < n; i++){ var p = c.inside ? W.loc('home.in', i*3 + 1) : W.ring(c, n, s.spread || 7, i); st.ents.push(W.addEnt({prop:objs[i % objs.length], arg:cols[i % cols.length], x:p.x + (c.inside ? (i % 3 - 1)*.25 : 0), z:p.z + (c.inside ? ((i*2) % 3 - 1)*.25 : 0), liftable:1, rad:.35, mess:{x:b.x, y:b.y, z:b.z}, yaw:i*2.1})); }
    },
    target:function(st){ if(pl.carry && pl.carry.mess) return st.bin; return nearest(st.ents, function(e){ return e.mess && !e.tidied; }); },
    update:function(st, s){ var c = 0; for(var i = 0; i < st.ents.length; i++){ var e = st.ents[i]; if(!e.mess) continue; if(!e.tidied && !e.flyTo){ if(e.carried ? W.dist(pl, st.bin) < 2 : W.dist(e, st.bin) < 1.7){ if(e.carried) W.dropCarry(); e.x = st.bin.x + (Math.random() - .5)*.4; e.z = st.bin.z + (Math.random() - .5)*.4; e.y = st.bin.y + .5; e.tidied = true; e.liftable = false; E.sfx('ding'); } } if(e.tidied) c++; }
      if(c !== st.n){ st.n = c; setObj(); } if(c >= (s.n || 8)) done(); }
  },
  freeze:{ power:function(st, s, id){ if(id === 'freeze' && W.freezeT > 0) done(); } },
  shout:{ power:function(st, s, id){ if(id === 'shout') done(); } },
  weather:{ begin:function(st, s){ if(W.wx === s.mode) setTimeout(function(){ if(Q.cur && Q.cur.st === st) done(); }, 50); }, power:function(st, s, id){ if(id === 'weather' && W.wx === s.mode) done(); else if(id === 'weather') E.ui.toast('Almost. Use Weather Control once more!'); } },
  grow:{
    begin:function(st, s){ var c = W.loc(s.at, 8), n = s.n || 4, cols = [0xff6a9a, 0xffd23a, 0xba0c2f, 0xffffff, 0x9a6ae0, 0xff8a3a]; for(var i = 0; i < n; i++){ var p = W.ring(c, n, s.spread || 6, i); st.ents.push(W.addEnt({prop:'plot', x:p.x, z:p.z, plot:1, color:cols[i % 6], rad:.9, gscale:1.5})); } },
    target:function(st){ return nearest(st.ents, function(e){ return !e.grown; }); },
    update:function(st, s){ var c = 0; st.ents.forEach(function(e){ if(e.grown) c++; }); if(c !== st.n){ st.n = c; setObj(); } if(c >= (s.n || 4)) done(); }
  },
  find:{
    begin:function(st, s){ var c = W.loc(s.at, 9), n = s.n || 1; for(var i = 0; i < n; i++){ var p = W.ring(c, Math.max(n, 3), s.spread || 16, i + 1); st.ents.push(W.addEnt({prop:s.obj, arg:s.arg, x:p.x, z:p.z, hidden:1, bob:1, rad:.5})); } },
    target:function(st){ return W.xray ? nearest(st.ents, function(e){ return !e.found; }) : null; },
    update:function(st, s){ if(!W.xray) return; for(var i = 0; i < st.ents.length; i++){ var e = st.ents[i]; if(!e.found && near(e, 2, 3)){ e.found = true; e.hidden = false; E.sfx('ding'); W.sparks.burst(e.x, e.y + .6, e.z, 20, 0x60ff80, 3); W.removeEnt(e); st.n++; if(st.n >= (s.n || 1)) return done(); setObj(); } } }
  },
  power:{ begin:function(st, s){ var p = E.power(s.p); if(!E.hasPower(s.p)){ E.S.pow.push(s.p); } E.S.sel = s.p; E.saveNow(); W.syncHud(); E.sfx('fanfare');
    E.ui.card({icon:'sprites/icon/' + s.p + '.webp', title:'New power: ' + p.n + '!', text:p.d + ' ' + padHint('Use the round power button (F key).', 'Press RT to use it.'), btns:[['Let\u2019s go!', done]]}); } },
  wait:{ update:function(st, s){ if(st.t > (s.secs || 1)) done(); } },
  spawn:{ begin:function(st, s){ var p = W.loc(s.at, 10), e = W.addEnt({prop:s.prop, x:p.x, z:p.z, spin:s.spin, scale:s.scale, rad:1}); keep(e); Q.cur.named[s.id] = e; done(); } },
  despawn:{ begin:function(st, s){ var e = Q.cur.named[s.id]; if(e && !e.dead){ W.sparks.burst(e.x, 6, e.z, 40, 0xffffff, 12, 6); W.removeEnt(e); } done(); } },
  house:{ begin:function(st){ if(E.S.house) return done(); E.ui.card({img:'sprites/hero/proud.webp', title:'Build the first house', text:'Design the family\u2019s house yourself, or move straight into the starter house. You can change it any time.', btns:[['Design my house', function(){ E.main.openHouse('live'); }], ['Use the starter house', function(){ E.S.house = 1; E.saveNow(); done(); }]]}); } },
  parade:{
    begin:function(st){
      W.setWx('sunset'); var a = W.loc('main', 0), b = W.loc('road', 3), dx = pl.x - a.x, dz = pl.z - a.z, d = Math.hypot(dx, dz) || 1; if(d < 30 || d > 44){ if(pl.veh) W.unstick(); if(pl.carry) W.dropCarry(); var bestD = null, bestN = -1; [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]].forEach(function(dr){ var n = 0; for(var k = 2; k <= 36; k += 2){ var qx = a.x + dr[0]*k, qz = a.z + dr[1]*k; if(W.blockedAt(qx, qz, 1.2) || W.tileAt(qx, qz) === 3 || W.tileAt(qx, qz) < 0) break; n = k; } if(n > bestN){ bestN = n; bestD = dr; } });
        var s0 = W.freeSpot(a.x + bestD[0]*Math.max(8, bestN), a.z + bestD[1]*Math.max(8, bestN), .6); dx = s0.x - a.x; dz = s0.z - a.z; d = Math.hypot(dx, dz); pl.x = s0.x; pl.z = s0.z; pl.y = 0; pl.fly = false; }
      st.p = a; st.ents.push(W.addEnt({prop:'flag', x:a.x, z:a.z, rad:.3})); var ux = dx/d, uz = dz/d;
      W.npcs.forEach(function(n, i){ var t = (i + 1)/(W.npcs.length + 1), side = i % 2 ? 1 : -1, p = W.freeSpot(a.x + ux*d*t - uz*4*side, a.z + uz*d*t + ux*4*side, .4); n.x = p.x; n.z = p.z; n.y = 0; n.path = null; n.state = 'stay'; W.setMark(n, 'heart'); });
      [0, 1].forEach(function(i){ var p = W.freeSpot(a.x - ux*(6 + i*8) + uz*2, a.z - uz*(6 + i*8) - ux*2, 2); st.ents.push(W.addEnt({prop:'float', x:p.x, z:p.z, rad:2, yaw:Math.atan2(ux, uz)})); });
      E.main.confetti(true);
    },
    target:function(st){ return st.p; },
    update:function(st){ if(Math.random() < .2) W.sparks.burst(pl.x + (Math.random() - .5)*12, pl.y + 5, pl.z + (Math.random() - .5)*12, 3, [0xba0c2f, 0xf2c400, 0xffffff, 0x3a8ae0][Math.floor(Math.random()*4)], 3, 0); if(st.t > 1 && Math.floor(st.t*2) !== st.c){ st.c = Math.floor(st.t*2); if(st.c % 3 === 0) E.sfx('good'); } if(near(st.p, 4)) done(); },
    end:function(){ W.npcs.forEach(function(n){ W.setMark(n, null); n.state = 'idle'; }); E.main.confetti(false); }
  }
};
function padHint(a, b){ return E.inp.usedPad ? b : a; }
function dest(spec){ if(spec === 'home.door'){ var H = W.home; return {x:H.door.ix, y:0, z:H.door.iz, inside:1}; } return W.loc(spec, 12); }
function nearest(list, ok){ var b = null, bd = 1e9; for(var i = 0; i < list.length; i++){ var e = list[i]; if(e.dead || e.isBin || !ok(e)) continue; var d = W.dist(e, pl); if(d < bd){ bd = d; b = e; } } return b; }
function keep(e){ var c = Q.cur, i = c.st.ents.indexOf(e); if(i >= 0) c.st.ents.splice(i, 1); c.ents.push(e); }

// ---------- engine ----------
function step(){ var c = Q.cur; return c ? c.def.steps[c.i] : null; }
function clearStep(){ var c = Q.cur; if(!c || !c.st) return; var s = step(), ty = s && TY[s.t]; if(ty && ty.end && c.st.live) ty.end(c.st, s); c.st.ents.forEach(function(e){ if(!e.dead) W.removeEnt(e); }); c.st = null; $('timer').style.display = 'none'; }
function begin(){
  var c = Q.cur; if(!c) return; clearStep();
  if(c.i >= c.def.steps.length) return finish();
  var s = step(), st = c.st = {n:0, ents:[], t:0, live:false}, town = s.town || c.def.town;
  if(town && W.id !== town){ st.travel = town; setObj(); return; }
  if(s.wx) W.setWx(s.wx);
  if(s.need && E.hasPower(s.need)) W.selectPower(s.need);
  if(s.time) st.time = s.time;
  var go = function(){ if(Q.cur !== c || c.st !== st) return; st.live = true; (TY[s.t].begin || noop)(st, s); if(Q.cur === c && c.st === st) setObj(); };
  if(s.say) E.ui.say(s.say, go); else go();
}
function done(){ var c = Q.cur; if(!c || !c.st) return; var s = step(); clearStep(); c.i++; if(s && s.t !== 'power' && s.t !== 'spawn' && s.t !== 'despawn' && s.t !== 'house' && s.t !== 'wait') E.sfx('good'); begin(); }
Q.done = done;
function cleanup(){ var c = Q.cur; if(!c) return; clearStep(); c.ents.forEach(function(e){ if(!e.dead) W.removeEnt(e); }); Q.cur = null; W.target = null; $('timer').style.display = 'none'; }
function finish(){
  var c = Q.cur, def = c.def, kind = c.kind, idx = c.idx; cleanup(); if(W.wx !== 'day' && !(kind === 'story' && idx === 14)) W.setWx('day');
  if(kind === 'story'){
    E.ui.say(def.outro, function(){
      var first = E.S.ch <= idx; if(first){ E.S.ch = idx + 1; E.FAMILY.forEach(function(f){ if(f.ch === E.S.ch) setTimeout(function(){ E.ui.toast('New! You can play as ' + f.n + ' now. Tap the face at the top.', 4500); W.syncHud(); }, 2500); }); } if(idx === 14) E.S.parade = 1; E.saveNow(); W.addHeart(first ? 45 : 10); E.sfx('fanfare');
      var nx = Q.CH[idx + 1], poses = ['proud', 'speed', 'lift', 'fly', 'beam', 'proud', 'lift', 'speed', 'storm', 'proud', 'beam', 'proud', 'fly', 'storm', 'fly'];
      E.ui.card({img:'sprites/hero/' + poses[idx] + '.webp', title:idx === 14 ? 'Erica: Hometown Hero!' : 'Chapter ' + (idx + 1) + ' complete!', text:idx === 14 ? 'The whole town cheers. The story is finished, and the towns are yours to play in forever: build, explore, and keep helping.' : def.title + ' \u2014 well done! ' + (nx ? 'Next: ' + nx.title + '.' : ''),
        btns:nx ? [['Next chapter', function(){ Q.startStory(idx + 1); }], ['Explore first', function(){ setObj(); }]] : [['Hooray!', function(){ W.setWx('day'); setObj(); }]]});
    });
  } else { E.S[kind === 'want' ? 'wants' : 'small']++; E.saveNow(); W.addHeart(kind === 'want' ? 14 : 18); E.ui.toast(kind === 'want' ? '\u2665 ' + (def.thanks || 'Thanks, Mom!') : '\u2605 Problem solved! ' + (def.thanks || ''), 3000); Q.idleT = 14; setObj(); }
}
Q.cancel = function(){ if(!Q.cur) return; cleanup(); if(W.wx !== 'day') W.setWx('day'); setObj(); };
// stories and favors are Erica's: whoever is being played hands back to her, on the spot
function needErica(){ if(E.who() !== 'erica' && W.setPlayer('erica', true)) E.ui.toast('This one needs Erica. Back to Erica!', 2600); }
Q.startStory = function(i){ needErica(); if(Q.cur) cleanup(); clearPending(); var def = Q.CH[i]; Q.cur = {def:def, kind:'story', idx:i, i:0, st:null, ents:[], named:{}}; setObj(); E.ui.say(def.intro, begin); };
function startSide(def, kind, npc){ var gid = npc && npc.id; needErica(); if(gid) npc = W.npc(gid) || npc; clearPending(); Q.cur = {def:def, kind:kind, i:0, st:null, ents:[], named:{}, giver:npc}; setObj(); E.ui.say(def.intro, begin); }
function clearPending(){ W.npcs.forEach(function(n){ if(n.pending){ n.pending = null; W.setMark(n, null); } }); }
// objective text + the gold button under it
function setObj(){
  var c = Q.cur, t = $('objtxt'), b = $('objbtn');
  if(W.walkMode){ t.innerHTML = 'Walking through your house. Try the stairs!'; b.style.display = 'inline-block'; b.textContent = '\u25C0 Back to building'; b.dataset.do = 'design'; return; }
  if(!c){
    var nx = Q.CH[E.S.ch];
    t.innerHTML = nx ? 'Explore the town, or start the next chapter.' : 'Free play! Look for <b>!</b> and <b>\u2665</b> above people.';
    if(nx){ b.style.display = 'inline-block'; b.textContent = '\u25B6 Chapter ' + (E.S.ch + 1) + ': ' + nx.title; b.dataset.do = 'story'; } else b.style.display = 'none';
    return;
  }
  var s = step(), st = c.st, head = c.kind === 'story' ? 'Ch ' + (c.idx + 1) + ': ' + c.def.title : c.kind === 'want' ? '\u2665 ' + c.def.title : '! ' + c.def.title;
  if(st && st.travel){ t.innerHTML = '<b>' + head + '</b><br>This happens in ' + E.towns.name(st.travel) + '.'; b.style.display = 'inline-block'; b.textContent = 'Travel to ' + E.towns.name(st.travel) + ' \u25B6'; b.dataset.do = 'travel'; b.dataset.town = st.travel; return; }
  var txt = s ? (s.text || '') : ''; if(s && s.n > 1) txt += ' (' + (st ? st.n : 0) + '/' + s.n + ')';
  if(s && s.need){ var p = E.power(s.need); txt += ' <i>Power: ' + p.n + '</i>'; }
  t.innerHTML = '<b>' + head + '</b><br>' + txt;
  if(c.kind !== 'story'){ b.style.display = 'inline-block'; b.textContent = 'Stop helping'; b.dataset.do = 'cancel'; } else b.style.display = 'none';
}
Q.setObj = setObj;
Q.button = function(){
  var b = $('objbtn'), d = b.dataset.do; if(b.style.display === 'none') return;
  if(d === 'story'){ if(!Q.cur && Q.CH[E.S.ch]) Q.startStory(E.S.ch); } else if(d === 'travel'){ E.main.travel(b.dataset.town); } else if(d === 'cancel'){ Q.cancel(); } else if(d === 'design'){ E.main.openHouse('title', true); }
};
Q.onLoad = function(){ if(W.walkMode){ setObj(); return; } W.npcs.forEach(function(n){ n.pending = null; }); if(Q.cur){ Q.cur.ents = []; Q.cur.named = {}; if(Q.cur.st){ Q.cur.st.ents = []; Q.cur.st.live = false; Q.cur.st = null; } begin(); } else setObj(); };
Q.interact = function(){ var c = Q.cur; if(!c || !c.st || !c.st.live) return null; var s = step(), ty = TY[s.t]; return ty.interact ? ty.interact(c.st, s) : null; };
Q.onPower = function(id){ var c = Q.cur; if(!c || !c.st || !c.st.live) return; var s = step(), ty = TY[s.t]; if(ty.power) ty.power(c.st, s, id); };
Q.onFixed = function(e){ var c = Q.cur; if(!c || !c.st || !c.st.live) return; var s = step(), ty = TY[s.t]; if(ty.fixed) ty.fixed(c.st, s, e); };
Q.onCatch = function(e){ var c = Q.cur; if(!c || !c.st || !c.st.live) return; var s = step(), ty = TY[s.t]; if(ty.caught) ty.caught(c.st, s, e); };
Q.onPick = noop; Q.onDrop = noop;
var CHAT = {
  gideon:[['gideon', 'happy', 'You know what would be great right now? The Buckeyes game and a big bowl of popcorn.'], ['gideon', 'happy', 'I love this house. I love this town. I love you. Is there any pie left?']],
  claire:[['claire', 'happy', 'Mom, I\u2019m going to paint a picture of our whole street!'], ['claire', 'happy', 'Can we play softball in the yard later?']],
  caleb:[['caleb', 'happy', 'Mom, if you had super powers, which one would you pick? ...Why are you laughing?'], ['caleb', 'happy', 'I\u2019m on level nine. NINE. The boss has three forms!']],
  corbin:[['corbin', 'happy', 'Vroom vroom! I\u2019m the fastest racer in Ohio!'], ['corbin', 'happy', 'Mom, watch this! ...Okay, you missed it. Watch again!']],
  farmer:[['farmer', '', 'Corn\u2019s knee-high by the Fourth of July. Good year so far.'], ['farmer', '', 'If you ever need a tractor moved, well... I hear you\u2019re mighty strong.']],
  teacher:[['teacher', '', 'Your kids are a joy, Erica. Mostly. Corbin did bring a frog to class.']], mail:[['mail', '', 'Neither rain nor snow nor loose dogs. Well, sometimes loose dogs.']],
  cook:[['cook', '', 'Pie of the day is cherry, hon. It\u2019s always cherry.']], busdriver:[['busdriver', '', 'Thirty years driving this route and I have never been late. Okay, twice.']], mayor:[['mayor', '', 'This town is lucky to have you, Erica. Don\u2019t think we haven\u2019t noticed.']],
  courtnee:[['courtnee', 'happy', 'Welcome to the Game Shop! Every game on these shelves was made for somebody I love.'], ['courtnee', 'talking', 'I made a game for each one of you, you know. Yours is my favorite. Don\u2019t tell the others.'], ['courtnee', 'laughing', 'Corbin beat me at checkers again. I let him win. That is my story and I am sticking to it.'], ['courtnee', 'thankful', 'Best part of running a game shop? Family game night. Tell Gideon to bring the popcorn.']]
};
var VISIT = [['courtnee', 'happy', 'Just dropped by to say hi! I brought a new board game for the kids.'], ['courtnee', 'laughing', 'I was in the neighborhood. Okay, I walked here on purpose. Is there pie?'], ['courtnee', 'thankful', 'This house looks great, Erica. You built a real home here.']];
function wantish(n){ return n.fam || n.id === 'courtnee'; }
// what the family says when it is not Erica they are talking to
var CHAT2 = {erica:[['erica', 'happy', 'There you are! Supper is at six. Wash up first.'], ['erica', 'laughing', 'Whatever you are up to, I love it. Carry on.'], ['erica', 'happy', 'Be kind, be brave, and be home before dark.']],
  gideon:[['gideon', 'happy', 'Hey, buddy! Want to toss the ball around later?'], ['gideon', 'happy', 'Have you seen my keys? No? They will turn up.']],
  claire:[['claire', 'happy', 'I\u2019m painting the whole street. Hold still, you are in it.'], ['claire', 'happy', 'Softball later? I call pitcher.']],
  caleb:[['caleb', 'happy', 'Level nine. The boss has THREE forms. Three!'], ['caleb', 'happy', 'Did you know an octopus has three hearts?']],
  corbin:[['corbin', 'happy', 'Race you to the mailbox! Ready, set, GO!'], ['corbin', 'happy', 'Vroom vroom! Watch this!']],
  courtnee:[['courtnee', 'happy', 'Hey hey! Come by the Game Shop. The cabinets are warmed up.'], ['courtnee', 'laughing', 'Family discount today: one hundred percent off.']]};
Q.talk = function(n){
  if(E.who() !== 'erica' && !n.pending && !Q.cur && CHAT2[n.id]){ E.ui.say([CHAT2[n.id][Math.floor(Math.random()*CHAT2[n.id].length)]]); return; }
  var L = n.id === 'courtnee' && n.visiting ? VISIT : CHAT[n.id]; if(!L) L = CHAT2[n.id];
  if(Q.cur){ E.ui.say([L[0]]); return; }
  if(n.pending){ var p = n.pending; n.pending = null; W.setMark(n, null); startSide(p, wantish(n) ? 'want' : 'small', n); return; }
  E.ui.say([L[Math.floor(Math.random()*L.length)]]);
};
function eligible(list){ return list.filter(function(d){ return (d.req || []).every(E.hasPower) && (!d.need || d.need.split('|').some(function(k){ return !!W.T.anchors[k]; })); }); }
Q.update = function(dt, frozen){
  var c = Q.cur;
  if(!c){
    var pend = null; W.npcs.forEach(function(n){ if(n.pending) pend = n; });
    W.target = pend && W.dist(pend, pl) > 4 ? pend : null;
    if(!pend){ Q.idleT -= dt; if(Q.idleT <= 0){ Q.idleT = 30; var fam = Math.random() < .5, pool = W.npcs.filter(function(n){ return n.id !== 'erica' && !!wantish(n) === fam; }), n = pool[Math.floor(Math.random()*pool.length)];
        if(n){ var list = eligible(fam ? Q.WANTS.filter(function(d){ return d.who ? d.who === n.id : n.fam; }) : Q.SMALL.filter(function(d){ return !d.who || d.who === n.id; })); if(list.length){ n.pending = list[Math.floor(Math.random()*list.length)]; W.setMark(n, fam ? 'heart' : 'problem'); if(n.fam) W.settle(n); E.sfx('ding'); E.ui.toast(fam ? '\u2665 ' + E.NAMES[n.id] + ' wants something.' : '! ' + E.NAMES[n.id] + ' needs help.'); } } } }
    return;
  }
  var st = c.st; if(!st) return;
  if(st.travel){ W.target = null; if(W.id === st.travel) begin(); return; }
  if(!st.live) return;
  var s = step(), ty = TY[s.t]; st.t += dt;
  if(st.time !== undefined){ if(!frozen) st.time -= dt; var tm = $('timer'); tm.style.display = 'block'; tm.textContent = (frozen ? '\u2744 ' : '\u23F1 ') + Math.max(0, Math.ceil(st.time)) + ' s'; if(st.time <= 0){ E.ui.toast('So close! Try again.'); E.sfx('no'); if(pl.carry) W.dropCarry(); begin(); return; } }
  if(ty.update) ty.update(st, s, dt);
  if(Q.cur === c && c.st === st){ var tg = ty.target ? ty.target(st, s) : null; W.target = tg && !tg.dead ? tg : null; }
};

// ---------- the 15 chapters ----------
function L(){ return Array.prototype.slice.call(arguments); }
Q.CH = [
 {title:'Move-In Day', intro:L(['gideon', 'happy', 'Here it is, Erica. Our new home!'], ['erica', 'happy', 'It\u2019s perfect. Well... it will be, once the boxes are inside.']),
  steps:[{t:'house'},
   {t:'carry', obj:'box', n:4, from:'home.yard', to:'home.door', r:2.6, spread:4, text:'Pick up the moving boxes and carry them in the front door'},
   {t:'talk', who:'corbin', text:'Say hi to Corbin', lines:L(['corbin', 'happy', 'Mom! Can my room be the one with the BIG window?'], ['erica', 'laughing', 'We\u2019ll see, buddy.'])},
   {t:'talk', who:'claire', text:'Say hi to Claire', lines:L(['claire', 'happy', 'I already know where my art table goes!'])},
   {t:'talk', who:'caleb', text:'Say hi to Caleb', lines:L(['caleb', 'happy', 'The internet works. This house is officially good.'])}],
  outro:L(['erica', 'tired', 'Move-in day: done. Funny... why do my hands feel all tingly?'])},
 {title:'Something Strange', intro:L(['corbin', 'upset', 'MOM! Toby got out! He slipped right past my feet!'], ['erica', 'worried', 'Toby? He\u2019s an old cat, but he can still scoot. I\u2019ll get him before he\u2019s up a tree!']),
  steps:[{t:'power', p:'speed', say:L(['erica', 'surprised', 'Whoa! My feet... everything looks slow. I\u2019m FAST!'])},
   {t:'catch', obj:'cat', at:'home.yard', follow:1, need:'speed', leash:45, text:'Switch on Super Speed and catch Toby the cat'},
   {t:'talk', who:'corbin', text:'Bring Toby back to Corbin', lines:L(['corbin', 'happy', 'TOBY! You silly old cat. Mom, you were a blur! How did you do that?'], ['erica', 'laughing', 'Good shoes, I guess.'])}],
  outro:L(['erica', 'determined', 'Okay. Something strange is going on with me. And I think I like it.'])},
 {title:'Lights Out in Arlington', town:'arlington', intro:L(['erica', 'worried', 'That storm last night was a big one. I\u2019d better check on Main Street.']),
  steps:[{t:'talk', who:'mayor', at:'main', wx:'storm', text:'Find Mayor June downtown', lines:L(['mayor', '', 'Erica! Trees are down across Main Street and the whole town has lost power!'], ['erica', 'determined', 'Stand back, June. I want to try something.'])},
   {t:'power', p:'strength', say:L(['erica', 'surprised', 'It\u2019s as light as a pillow!'])},
   {t:'carry', obj:'log', heavy:1, n:2, from:'main', to:'park', spread:9, need:'strength', text:'Lift the fallen trees and carry them to the park'},
   {t:'use', obj:'breaker', n:3, at:'main', spread:16, verb:'Flip', text:'Flip the breaker switches to bring the power back'},
   {t:'talk', who:'cook', wx:'day', text:'Check on Dot at the diner', lines:L(['cook', '', 'Lights are on and the oven\u2019s hot! Pie\u2019s on the house, hon.'])}],
  outro:L(['erica', 'happy', 'Strong AND fast. I should probably not tell the PTA.'])},
 {title:'First Flight', town:'arlington', intro:L(['erica', 'happy', 'A nice quiet morning. Finally.'], ['farmer', '', 'ERICA! It\u2019s Pumpkin! She\u2019s stuck up on the water tower!']),
  steps:[{t:'talk', who:'farmer', at:'b:watertower', text:'Meet Farmer Walt at the water tower', lines:L(['farmer', '', 'Way up top, see? I can\u2019t climb like I used to.'], ['erica', 'determined', 'I wonder... if I just jump really, really hard...'])},
   {t:'power', p:'flight', say:L(['erica', 'laughing', 'I\u2019m FLYING! I am actually flying!'])},
   {t:'carry', obj:'cat', from:'top:watertower', to:'npc:farmer', need:'flight', text:'Fly to the top of the water tower, pick up Pumpkin and bring her down to Walt'}],
  outro:L(['farmer', '', 'Well, I\u2019ll be. I didn\u2019t see a thing. Not a thing. *wink*'], ['erica', 'laughing', 'Thanks, Walt.'])},
 {title:'Snow Day', town:'mtcory', intro:L(['mail', '', 'Mt. Cory is snowed in, and the church furnace just quit. Folks are freezing!'], ['erica', 'determined', 'On my way.']),
  steps:[{t:'power', p:'fixit', wx:'snow', say:L(['erica', 'surprised', 'My hand is glowing gold. I think... I can fix things?'])},
   {t:'fix', obj:'furnace', at:'b:church', need:'fixit', smoke:1, text:'Fix the broken furnace by the church'},
   {t:'fix', obj:'lampfix', n:3, at:'main', spread:18, need:'fixit', sparkY:3.4, text:'Fix the frozen street lamps'},
   {t:'fix', obj:'pickup', at:'road', need:'fixit', rad:2.2, text:'Fix the snow plow truck so the roads get cleared'},
   {t:'talk', who:'mail', wx:'day', text:'Tell Mailman Joe the good news', lines:L(['mail', '', 'Heat\u2019s on, lights are on, plow\u2019s running. You\u2019re a wonder, Erica.'])}],
  outro:L(['erica', 'happy', 'Snow day saved. Who wants cocoa?'])},
 {title:'The Big Mess', intro:L(['gideon', 'upset', 'Erica... my parents will be here in ONE hour. And the house looks like... this.'], ['erica', 'worried', 'One hour?!']),
  steps:[{t:'power', p:'tele', say:L(['erica', 'surprised', 'Did that sock just... float?'])},
   {t:'tidy', n:10, at:'home.in', need:'tele', text:'Tidy up the toys and socks all over the house'},
   {t:'carry', obj:'pie', from:'b:diner|shop', to:'home.door', r:3, text:'Pick up a pie downtown and bring it home. Take the van if you like!'},
   {t:'talk', who:'gideon', text:'Tell Gideon everything is ready', lines:L(['gideon', 'happy', 'It\u2019s spotless! And there\u2019s pie! How do you DO it?'], ['erica', 'laughing', 'Mom magic.'])}],
  outro:L(['erica', 'tired', 'Guests in one hour. Done in ten minutes. Not bad.'])},
 {title:'Harvest Trouble', town:'rawson', intro:L(['farmer', '', 'Harvest day in Rawson, and everything\u2019s gone wrong at once!']),
  steps:[{t:'talk', who:'farmer', at:'b:elevator', text:'Find Farmer Walt at the grain elevator', lines:L(['farmer', '', 'Tractor\u2019s sunk in the mud, the elevator\u2019s jammed, and there\u2019s grain bags everywhere.'], ['erica', 'determined', 'One thing at a time, Walt.'])},
   {t:'carry', obj:'tractor', heavy:1, from:'field', to:'b:barn|elevator', under:'mud', rad:2.2, need:'strength', text:'Lift the tractor out of the mud and set it down by the barn'},
   {t:'fix', obj:'gear', at:'top:elevator', need:'fixit', sparkY:.6, text:'Fly to the top of the elevator and fix the jammed gear'},
   {t:'tidy', n:8, at:'b:elevator', objs:['bag'], spread:9, need:'tele', text:'Stack up the spilled grain bags'}],
  outro:L(['farmer', '', 'Harvest is back on. You saved the whole season!'], ['erica', 'happy', 'Happy to help. Save me some sweet corn.'])},
 {title:'School Day', town:'rawson', intro:L(['erica', 'tired', 'School day. What could possibly go wrong?'], ['busdriver', '', 'Erica! Flat tire on the bus, right in front of the school!']),
  steps:[{t:'fix', obj:'tire', at:'b:school', need:'fixit', sparkY:.3, text:'Fix the flat bus tire at the school'},
   {t:'carry', obj:'lunch', from:'home.front', to:'b:school', text:'Corbin left his lunch at home. Bring it to school!'},
   {t:'power', p:'freeze', say:L(['caleb', 'upset', 'Mom! My science project is at home and the bell rings in ONE minute!'], ['erica', 'determined', 'If only I could stop the clock...'])},
   {t:'freeze', need:'freeze', text:'Use Freeze Time to stop the clock'},
   {t:'carry', obj:'folder', from:'home.front', to:'b:school', time:70, text:'Rush Caleb\u2019s project from home to school before the bell. Freezing time stops the clock!'}],
  outro:L(['caleb', 'happy', 'You\u2019re the best, Mom. Seriously, how were you so fast?'], ['erica', 'laughing', 'Traffic was light.'])},
 {title:'Storm Season', intro:L(['erica', 'worried', 'That sky is green. That is not a good color for a sky.'], ['mayor', '', 'Tornado warning! Everyone needs to get to shelter!']),
  steps:[{t:'spawn', prop:'tornado', at:'field', spin:4, id:'tor', wx:'storm'},
   {t:'talk', who:'cook', text:'Warn Dot the cook', lines:L(['cook', '', 'A tornado? I\u2019ll get everybody into the cellar!'])},
   {t:'talk', who:'mail', text:'Warn Mailman Joe', lines:L(['mail', '', 'Heading for shelter right now!'])},
   {t:'talk', who:'farmer', text:'Warn Farmer Walt', lines:L(['farmer', '', 'It\u2019s heading for town, Erica. Nothing can stop a twister.'], ['erica', 'determined', 'We\u2019ll see about that.'])},
   {t:'power', p:'weather', say:L(['erica', 'determined', 'Easy now, big fella. Calm down... calm down...'])},
   {t:'weather', mode:'day', need:'weather', text:'Use Weather Control to calm the storm'},
   {t:'despawn', id:'tor'},
   {t:'carry', obj:'log', heavy:1, from:'road', to:'lawn', need:'strength', text:'One tree came down. Lift it off the road'}],
  outro:L(['mayor', '', 'The twister just... melted away. I have never seen anything like it.'], ['erica', 'happy', 'Lucky break, June. Lucky break.'])},
 {title:'The Garden Show', town:'bluffton', intro:L(['mayor', '', 'The Bluffton flower contest is TODAY and the gardens are bare. The judges come at noon!']),
  steps:[{t:'talk', who:'mayor', at:'park', text:'Meet Mayor June at the park in Bluffton', lines:L(['mayor', '', 'Not one flower. Not one!'], ['erica', 'happy', 'I\u2019ve always had a bit of a green thumb...'])},
   {t:'power', p:'green'},
   {t:'grow', n:6, at:'park', need:'green', text:'Stand near the garden plots and use Green Thumb'},
   {t:'grow', n:4, at:'main', spread:10, need:'green', text:'Now the flower boxes downtown'},
   {t:'talk', who:'mayor', text:'Go back to Mayor June', lines:L(['mayor', '', 'First prize! Bluffton has never looked so pretty.'])}],
  outro:L(['erica', 'laughing', 'Speed, strength, flying... and gardening. That one\u2019s my favorite.'])},
 {title:'Downtown Bluffton', town:'bluffton', intro:L(['cook', '', 'Erica, it\u2019s one of THOSE days downtown. Everything\u2019s going wrong at once!']),
  steps:[{t:'fix', obj:'sign', n:2, at:'main', spread:14, need:'fixit', sparkY:1.9, text:'Fix the broken shop signs on Main Street'},
   {t:'catch', obj:'dog', at:'main', follow:1, need:'speed', text:'A loose dog is racing down Main Street. Catch him!'},
   {t:'talk', who:'mail', at:'main', text:'Take the dog back to Mailman Joe', lines:L(['mail', '', 'Rocket! There you are. He chases me every single day.'])},
   {t:'tidy', n:6, at:'main', objs:['crate'], spread:9, need:'tele', text:'Clean up the spilled fruit crates'},
   {t:'carry', obj:'cat', from:'top:shop|diner', to:'npc:cook', need:'flight', text:'There\u2019s a cat on a shop roof. Fly up and bring it down to Dot'},
   {t:'carry', obj:'pickup', heavy:1, from:'road', to:'b:firestation|church', rad:2.3, need:'strength', text:'A broken-down truck is blocking the road. Carry it to the fire station'}],
  outro:L(['cook', '', 'Downtown\u2019s running smooth again. Coffee\u2019s free for you forever, hon.'])},
 {title:'The Missing Trophy', town:'rawson', intro:L(['teacher', '', 'Erica, the school\u2019s championship trophy has vanished! The assembly is this afternoon!']),
  steps:[{t:'talk', who:'teacher', at:'b:school', text:'Meet Miss Penny at the school', lines:L(['teacher', '', 'I\u2019ve looked everywhere a person can look.'], ['erica', 'determined', 'Then I\u2019ll look where a person can\u2019t.'])},
   {t:'power', p:'xray'},
   {t:'find', obj:'clue', n:3, at:'b:school', spread:22, need:'xray', text:'Turn on X-Ray Vision and find the hidden clues around the school'},
   {t:'find', obj:'trophy', at:'b:ballfield|playground|school', spread:14, need:'xray', say:L(['erica', 'happy', 'Muddy paw prints... heading for the ball field. I think a certain puppy borrowed it!']), text:'Follow the clues: find the trophy with X-Ray Vision'},
   {t:'talk', who:'teacher', text:'Bring the trophy back to Miss Penny', lines:L(['teacher', '', 'You found it! Buried by a puppy, of all things. Thank you, Erica!'])}],
  outro:L(['erica', 'laughing', 'Mystery solved. Mostly by looking through walls.'])},
 {title:'Festival Weekend', intro:L(['mayor', '', 'It\u2019s festival weekend, and the setup crew is stuck out of town. Could you... possibly...?'], ['erica', 'happy', 'Say no more.']),
  steps:[{t:'carry', obj:'booth', heavy:1, n:4, from:'lawn', to:'main', spread:10, rad:1.6, need:'strength', text:'Carry the festival booths downtown'},
   {t:'fix', obj:'lampfix', n:2, at:'main', spread:14, need:'fixit', sparkY:3.4, text:'Fix the festival lights'},
   {t:'grow', n:4, at:'main', spread:11, need:'green', text:'Grow flowers for the festival'},
   {t:'power', p:'shout', say:L(['erica', 'determined', 'Now I just need people to run the booths. I know exactly who.'])},
   {t:'shout', need:'shout', text:'Use Super Mom Shout to call the family'},
   {t:'talk', who:'gideon', text:'Put Gideon in charge of the popcorn', lines:L(['gideon', 'happy', 'Popcorn booth? I was BORN for this.'], ['corbin', 'happy', 'Can I do the ring toss? Please please please?'])}],
  outro:L(['mayor', '', 'Best festival this town has ever had!'], ['erica', 'happy', 'It takes a family.'])},
 {title:'Everything At Once', intro:L(['erica', 'surprised', 'My phone is ringing. And ringing. Arlington, Mt. Cory, Rawson AND Bluffton?!'], ['erica', 'determined', 'Okay. Cape on.']),
  steps:[{t:'carry', obj:'cat', town:'arlington', from:'top:watertower|elevator', to:'npc:farmer', need:'flight', text:'Arlington: Pumpkin is up high again. Bring her down to Walt'},
   {t:'fix', obj:'furnace', town:'mtcory', at:'b:church', need:'fixit', smoke:1, text:'Mt. Cory: the furnace is out again. Fix it'},
   {t:'carry', obj:'tractor', heavy:1, town:'rawson', from:'field', to:'b:barn|elevator', under:'mud', rad:2.2, need:'strength', text:'Rawson: the tractor is stuck again. Carry it to the barn'},
   {t:'tidy', n:6, town:'bluffton', at:'main', objs:['crate'], spread:9, need:'tele', text:'Bluffton: crates all over Main Street. Tidy them up'}],
  outro:L(['erica', 'tired', 'Four towns in one afternoon. I am going to sleep for a week.'])},
 {title:'Hometown Hero', intro:L(['mayor', '', 'Erica, the biggest storm anyone has ever seen is coming straight for us!'], ['erica', 'determined', 'Then it\u2019s time to use everything I\u2019ve got.']),
  steps:[{t:'spawn', prop:'tornado', at:'field', spin:5, scale:1.4, id:'tor', wx:'storm'},
   {t:'catch', obj:'cat', at:'home.yard', follow:1, need:'speed', text:'Super Speed: Toby bolted in the thunder. Catch him!'},
   {t:'carry', obj:'log', heavy:1, n:2, from:'road', to:'lawn', spread:8, need:'strength', text:'Super Strength: clear the fallen trees off the road'},
   {t:'carry', obj:'cat', from:'top:watertower|elevator|church|school', to:'npc:claire', need:'flight', text:'Flight: rescue the cat from up high and bring her to Claire'},
   {t:'fix', obj:'generator', n:2, at:'main', spread:12, need:'fixit', text:'Fix-It Beam: repair the generators'},
   {t:'tidy', n:8, at:'main', objs:['crate', 'bag'], spread:10, need:'tele', text:'Telekinesis: clear the debris'},
   {t:'freeze', need:'freeze', text:'Freeze Time: stop the flying signs in mid-air'},
   {t:'use', obj:'sign', n:3, at:'main', spread:9, verb:'Grab', gone:1, text:'Grab the frozen signs'},
   {t:'weather', mode:'day', need:'weather', text:'Weather Control: calm the giant storm'},
   {t:'despawn', id:'tor'},
   {t:'grow', n:5, at:'park', need:'green', text:'Green Thumb: bring the gardens back'},
   {t:'find', obj:'cat', arg:0xe8943a, at:'home.yard', spread:12, need:'xray', text:'X-Ray Vision: old Toby the cat is hiding somewhere near home. Find him'},
   {t:'shout', need:'shout', text:'Super Mom Shout: call the family together'},
   {t:'talk', who:'gideon', text:'Talk to Gideon', lines:L(['gideon', 'happy', 'Erica. We know. We\u2019ve known for a while.'], ['claire', 'happy', 'You\u2019re kind of bad at keeping secrets, Mom.'], ['erica', 'laughing', 'You\u2019re not... upset?'], ['corbin', 'happy', 'My mom is a SUPERHERO!'], ['mayor', '', 'And the whole town wants to say thank you. Come downtown!'])},
   {t:'parade', text:'Walk through the cheering crowd to the flag. This parade is for you!'}],
  outro:L(['mayor', '', 'Three cheers for Erica, our hometown hero!'], ['erica', 'happy', 'I\u2019m just a mom who loves her town. And her family most of all.'])}
];
// ---------- small problems around town ----------
Q.SMALL = [
 {title:'Groceries', intro:L(['cook', '', 'My delivery got left in the wrong spot. Could you carry the crates over here, hon?']), who:'cook', steps:[{t:'carry', obj:'crate', n:3, from:'road', to:'npc:cook', spread:4, text:'Carry the crates to Dot'}], thanks:'Dot gives you a slice of pie.'},
 {title:'Mixed-up mail', intro:L(['mail', '', 'I dropped a stack of letters around the block. My knees aren\u2019t what they were!']), who:'mail', steps:[{t:'carry', obj:'folder', n:3, from:'npc:mail', to:'npc:mail', spread:14, r:2.4, text:'Find the letters and bring them back to Joe'}]},
 {title:'Litter in the park', intro:L(['mayor', '', 'Somebody left a mess in the park. Would you mind?']), who:'mayor', steps:[{t:'tidy', n:5, at:'park', objs:['bag', 'crate'], spread:6, text:'Put the litter in the basket (pick it up, or use Telekinesis)'}]},
 {title:'Runaway dog', req:['speed'], intro:L(['mail', '', 'That dog is loose again! He\u2019s too quick for me.']), who:'mail', steps:[{t:'catch', obj:'dog', at:'npc:mail', follow:1, need:'speed', text:'Catch the runaway dog'}, {t:'talk', who:'mail', text:'Bring him back to Joe', lines:L(['mail', '', 'Good boy. Bad boy. Good boy.'])}]},
 {title:'Tree across the road', req:['strength'], intro:L(['farmer', '', 'A tree came down across the road. Nobody can get through!']), who:'farmer', steps:[{t:'carry', obj:'log', heavy:1, from:'road', to:'lawn', need:'strength', text:'Lift the tree and carry it off the road'}]},
 {title:'Tractor in the mud', req:['strength'], need:'barn', intro:L(['farmer', '', 'Got the tractor stuck clear up to the axles.']), who:'farmer', steps:[{t:'carry', obj:'tractor', heavy:1, from:'field', to:'b:barn', under:'mud', rad:2.2, need:'strength', text:'Carry the tractor back to the barn'}]},
 {title:'Cat up high', req:['flight'], need:'watertower|elevator|church|school|shop', intro:L(['teacher', '', 'There\u2019s a kitten stuck way up high, and she won\u2019t come down!']), who:'teacher', steps:[{t:'carry', obj:'cat', arg:0x8a8a90, from:'top:watertower|elevator|church|school|shop', to:'npc:teacher', need:'flight', text:'Fly up, get the kitten and bring her to Miss Penny'}]},
 {title:'Street lamps out', req:['fixit'], intro:L(['mayor', '', 'Two street lamps have gone dark.']), who:'mayor', steps:[{t:'fix', obj:'lampfix', n:2, at:'main', spread:14, need:'fixit', sparkY:3.4, text:'Fix the street lamps'}]},
 {title:'Flat bus tire', req:['fixit'], need:'school', intro:L(['busdriver', '', 'Flat tire, and the kids get out in ten minutes!']), who:'busdriver', steps:[{t:'fix', obj:'tire', at:'b:school', need:'fixit', sparkY:.3, text:'Fix the flat tire at the school'}]},
 {title:'Elevator jam', req:['fixit', 'flight'], need:'elevator', intro:L(['farmer', '', 'The grain elevator\u2019s jammed up at the very top again.']), who:'farmer', steps:[{t:'fix', obj:'gear', at:'top:elevator', need:'fixit', sparkY:.6, text:'Fly to the top of the elevator and fix the gear'}]},
 {title:'Spilled feed', req:['tele'], intro:L(['farmer', '', 'Dropped a whole pallet of feed bags.']), who:'farmer', steps:[{t:'tidy', n:8, at:'npc:farmer', objs:['bag'], spread:8, need:'tele', text:'Stack the feed bags'}]},
 {title:'Dry crops', req:['weather'], intro:L(['farmer', '', 'Not a drop of rain in three weeks. The corn\u2019s thirsty.']), who:'farmer', steps:[{t:'weather', mode:'rain', need:'weather', text:'Use Weather Control to bring rain'}]},
 {title:'Snowed-in roads', req:['weather'], intro:L(['busdriver', '', 'Roads are buried in snow. The bus can\u2019t move an inch!']), who:'busdriver', steps:[{t:'weather', wx:'snow', mode:'day', need:'weather', text:'Use Weather Control to melt the snow'}]},
 {title:'Bare flower beds', req:['green'], intro:L(['teacher', '', 'The class planted seeds, but nothing has come up. The kids are so sad.']), who:'teacher', steps:[{t:'grow', n:4, at:'npc:teacher', spread:6, need:'green', text:'Use Green Thumb near the garden plots'}]},
 {title:'Lost keys', req:['xray'], intro:L(['cook', '', 'I\u2019ve lost the diner keys somewhere out here!']), who:'cook', steps:[{t:'find', obj:'clue', at:'npc:cook', spread:14, need:'xray', text:'Use X-Ray Vision to find the keys'}]},
 {title:'Festival booth', req:['strength'], intro:L(['mayor', '', 'We need the bake-sale booth moved downtown.']), who:'mayor', steps:[{t:'carry', obj:'booth', heavy:1, from:'lawn', to:'npc:mayor', rad:1.6, need:'strength', text:'Carry the booth to Mayor June'}]}
];
// ---------- the family's wants, and problems around the house ----------
Q.WANTS = [
 {title:'Game day', who:'gideon', intro:L(['gideon', 'happy', 'The Buckeyes are on in five minutes! Could you get the TV going?']), steps:[{t:'use', obj:'clue', at:'home.item:tv', verb:'Turn on', gone:1, bob:1, text:'Turn on the TV for Gideon'}], thanks:'O-H! ...I-O!'},
 {title:'Snack run', who:'gideon', intro:L(['gideon', 'happy', 'You know what this day needs? Pie from the diner.']), steps:[{t:'carry', obj:'pie', from:'b:diner|shop', to:'npc:gideon', text:'Bring Gideon a pie from downtown'}], thanks:'Best. Wife. Ever.'},
 {title:'The lost shoe', who:'corbin', intro:L(['corbin', 'upset', 'I can\u2019t find my other shoe! It was RIGHT HERE!']), steps:[{t:'carry', obj:'shoe', from:'home.yard', to:'npc:corbin', spread:8, text:'Find Corbin\u2019s shoe in the yard and bring it to him'}], thanks:'My shoe!'},
 {title:'Play catch', who:'corbin', intro:L(['corbin', 'happy', 'Mom, my ball rolled away. Can you get it so we can play?']), steps:[{t:'carry', obj:'toy', arg:0xe04a4a, from:'lawn', to:'npc:corbin', text:'Bring Corbin his ball'}], thanks:'Catch, Mom!'},
 {title:'Art supplies', who:'claire', intro:L(['claire', 'upset', 'I\u2019m all out of paint, and my picture is almost done!']), steps:[{t:'carry', obj:'box', from:'b:shop|diner|church', to:'npc:claire', text:'Pick up a box of paints downtown for Claire'}], thanks:'Thanks, Mom!'},
 {title:'Flowers for Claire', who:'claire', req:['green'], intro:L(['claire', 'happy', 'I want to draw flowers, but there aren\u2019t any in our yard.']), steps:[{t:'grow', n:3, at:'home.yard', spread:4, need:'green', text:'Grow flowers in the yard for Claire'}], thanks:'They\u2019re beautiful!'},
 {title:'Missing homework', who:'caleb', intro:L(['caleb', 'upset', 'My homework folder is gone. I think the wind took it!']), steps:[{t:'carry', obj:'folder', from:'lawn', to:'npc:caleb', text:'Find Caleb\u2019s homework folder and bring it back'}], thanks:'Saved my grade!'},
 {title:'Dead controller', who:'caleb', req:['fixit'], intro:L(['caleb', 'upset', 'My game controller just died in the middle of the boss fight!']), steps:[{t:'fix', obj:'toy', arg:0x444444, at:'npc:caleb', need:'fixit', sparkY:.3, rad:.4, text:'Fix Caleb\u2019s controller'}], thanks:'You fixed it?! HOW?'},
 {title:'Burst pipe', intro:L(['gideon', 'upset', 'Erica! A pipe burst and the kitchen is flooding!']), who:'gideon', steps:[{t:'use', obj:'leak', at:'home.item:sink', verb:'Shut off', gone:1, text:'Shut off the water at the burst pipe'}], thanks:'Dry floors again.'},
 {title:'Smoking oven', intro:L(['claire', 'upset', 'Mom! The oven is smoking!']), who:'claire', steps:[{t:'use', obj:'smoke', at:'home.item:stove', verb:'Turn off', gone:1, text:'Turn off the smoking oven'}], thanks:'Maybe we order pizza.'},
 {title:'Lights out', intro:L(['caleb', 'upset', 'The power went out! My game didn\u2019t save!']), who:'caleb', steps:[{t:'use', obj:'breaker', at:'home.yard', verb:'Flip', text:'Flip the breaker outside the house'}], thanks:'And we\u2019re back!'},
 {title:'Raccoon in the attic', req:['speed'], intro:L(['corbin', 'upset', 'There\u2019s a raccoon! It was in the attic and now it\u2019s in the yard!']), who:'corbin', steps:[{t:'catch', obj:'raccoon', at:'home.yard', need:'speed', speed:8, text:'Catch the raccoon'}], thanks:'It went back to the woods.'},
 {title:'Guests are coming', intro:L(['gideon', 'upset', 'People are coming over and the house is a mess!']), who:'gideon', steps:[{t:'tidy', n:6, at:'home.in', text:'Tidy up the house (pick things up, or use Telekinesis)'}], thanks:'Spotless!'},
 // Uncle Courtnee and his game shop
 {title:'Board game delivery', who:'courtnee', intro:L(['courtnee', 'worried', 'The delivery truck left my new board games way down the street. Three big boxes! Could you help me carry them?'], ['erica', 'happy', 'Of course. What are uncles for? Wait. What are nieces for?']), steps:[{t:'carry', obj:'box', n:3, from:'away:npc:courtnee', to:'npc:courtnee', spread:3, text:'Carry the boxes of board games to Uncle Courtnee'}], thanks:'Game night is saved!'},
 {title:'Family game night', who:'courtnee', intro:L(['courtnee', 'happy', 'Game night is tonight and I want the whole family there. Would you invite them for me?']), steps:[
   {t:'talk', who:'gideon', icon:'heart', text:'Invite Gideon to game night', lines:L(['erica', 'happy', 'Uncle Courtnee is having game night tonight. You in?'], ['gideon', 'happy', 'Is there popcorn? Then I am in.'])},
   {t:'talk', who:'corbin', icon:'heart', text:'Invite the kids to game night', lines:L(['corbin', 'happy', 'GAME NIGHT! I call the race car piece!'], ['claire', 'happy', 'We\u2019re coming! I\u2019ll bring my lucky dice.'])},
   {t:'talk', who:'courtnee', icon:'heart', text:'Tell Uncle Courtnee everyone is coming', lines:L(['erica', 'laughing', 'They said yes before I finished asking.'], ['courtnee', 'laughing', 'Ha! That\u2019s my family. I\u2019ll set up the big table.'])}], thanks:'See you at game night!'},
 {title:'Calling all players', who:'courtnee', req:['shout'], intro:L(['courtnee', 'talking', 'The game is set up and the snacks are out, but nobody is here yet. If only someone had a really loud voice...'], ['erica', 'laughing', 'I might know somebody.']), steps:[{t:'shout', need:'shout', text:'Use Super Mom Shout to call the family to game night'}], thanks:'Everybody\u2019s here. Roll the dice!'},
 {title:'The missing game piece', who:'courtnee', req:['xray'], intro:L(['courtnee', 'surprised', 'I dropped a game piece and it rolled away somewhere. I can\u2019t sell a game with a piece missing!']), steps:[{t:'find', obj:'toy', arg:0xba0c2f, at:'npc:courtnee', spread:10, need:'xray', text:'Use X-Ray Vision to find the lost game piece near Uncle Courtnee'}], thanks:'You have a good eye!'},
 {title:'Broken furnace', req:['fixit'], intro:L(['claire', 'upset', 'Mom, it\u2019s freezing in here. I think the furnace broke!']), who:'claire', steps:[{t:'fix', obj:'furnace', wx:'snow', at:'home.yard', need:'fixit', smoke:1, text:'Fix the furnace unit beside the house'}], thanks:'Toasty warm.'}
];
})();

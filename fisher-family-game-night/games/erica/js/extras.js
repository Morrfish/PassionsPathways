// Erica: Hometown Hero - Uncle Courtnee's jobs (each one unlocks a game in his shop) and the hidden things in every town.
// Both are little things to walk up to: a job has lit-up spots, a town has ten hidden treasures that sparkle and chime when you are close.
// Saved in E.S.jobs {done:{id:1}, cur, town, got:[], seen} and E.S.hid {town:[index..]}, E.S.hidT {town:1}.
(function(){
'use strict';
var T = THREE, E = window.E, G = E.gfx, W = E.world, TW = E.towns, $ = E.$, pl = W.pl;
var X = E.extras = {};
function toast(t, ms){ E.ui.toast(t, ms || 3200); }
function dist(a, b){ return Math.hypot(a.x - b.x, a.z - b.z); }
function scene(){ return W.dbg().scene; }
function shared(m){ m.traverse(function(c){ if(c.geometry) c.geometry.userData.shared = true; }); return m; }

// =====================================================================================================================
// Uncle Courtnee's jobs
// =====================================================================================================================
var JOBS = X.JOBS = [
  {id:'boxes', n:'Special Delivery', need:3, ask:'Three game boxes need to get to the neighbors, and my delivery truck is a pair of dice. Drop them at the doors with the yellow lights for me?', hud:'Take the game boxes to the lit-up doors', done:'Delivered! You are faster than the mail.'},
  {id:'dice', n:'Lost Dice', need:5, ask:'I rolled a little too hard. Five of my lucky dice bounced right out the door! They are somewhere around the shop.', hud:'Find the lost dice around the shop', done:'All five! My lucky dice are home.'},
  {id:'sign', n:'Crooked Sign', need:1, ask:'See my sign? The wind knocked it crooked. Stand at my front door and give it a good straightening.', hud:'Stand at the shop door to fix the sign', done:'Straight as a ruler. Now THAT is a sign.'},
  {id:'folks', n:'Round Up Customers', need:3, ask:'A shop needs customers! Go say hi to folks around town and tell them it is game night.', hud:'Walk up to townsfolk and invite them', done:'Here they come! You are good for business.'},
  {id:'dash', n:'Race Around the Block', need:6, ask:'Last one. I set six giant dice around the block. Touch them all, in order, before my timer runs out. Here is a hint: sprint!', hud:'Touch the dice in order. Sprint!', done:'A new record! Nobody has ever dashed that dash.'}];
function js(){ var s = E.S.jobs; if(!s || typeof s !== 'object') s = E.S.jobs = {done:{}, cur:'', town:'', got:[]}; if(!s.done) s.done = {}; if(!s.got) s.got = []; return s; }
function jobById(id){ for(var i = 0; i < JOBS.length; i++) if(JOBS[i].id === id) return JOBS[i]; return null; }
// a game is open once its job is done; a save that already has a score in a game keeps that game
X.unlocked = function(i){ var a = E.S.arc || {}, g = E.arcade.GAMES[i], s = E.S.jobs; return !!((s && s.done && s.done[JOBS[i].id]) || (a.best && a.best[g.id]) || (a.won && a.won[g.id])); };
function nextJob(){ for(var i = 0; i < JOBS.length; i++) if(!X.unlocked(i)) return JOBS[i]; return null; }
X.gamesOpen = function(){ var n = 0; for(var i = 0; i < JOBS.length; i++) if(X.unlocked(i)) n++; return n; };
// walking into the shop: he hands out the next job
X.enterShop = function(){
  var s = js(), first = !s.seen; s.seen = 1;
  if(!s.cur || X.unlocked(JOBS.indexOf(jobById(s.cur)))){ var n = nextJob(); s.cur = n ? n.id : ''; s.got = []; s.town = W.id; buildJob(); }
  E.saveNow(); return first;
};
// what the shop lobby shows
X.lobby = function(){
  var s = js(), cur = jobById(s.cur), open = X.gamesOpen(), o = {open:open, games:[], text:'', task:''};
  E.arcade.GAMES.forEach(function(g, i){ o.games.push({locked:!X.unlocked(i), job:JOBS[i]}); });
  if(cur){ var i = JOBS.indexOf(cur), need = jr && jr.job === cur ? jr.need : cur.need;
    o.text = cur.ask; o.task = 'Job ' + (i + 1) + ' of 5: ' + cur.n + (s.got.length ? '  (' + s.got.length + ' of ' + need + ' done)' : '') + '.  It unlocks ' + E.arcade.GAMES[i].n + '.'; }
  return o;
};

var jr = null, jobMeshes = [], beaconGeo = null, beaconMat = null, dimMat = null, gemGeo = null, gemMat = null, propCache = {};
function beacon(dim){
  if(!beaconGeo){ beaconGeo = new T.CylinderGeometry(.5, .5, 12, 10, 1, true); beaconGeo.translate(0, 6, 0); beaconGeo.userData.shared = true;
    beaconMat = new T.MeshBasicMaterial({color:0xffd23a, transparent:true, opacity:.42, depthWrite:false, side:T.DoubleSide, fog:false}); dimMat = new T.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:.16, depthWrite:false, side:T.DoubleSide, fog:false}); }
  return new T.Mesh(beaconGeo, dim ? dimMat : beaconMat);
}
function prop(kind){
  if(!propCache[kind]) propCache[kind] = shared(G.one(function(b){
    if(kind === 'tool' && b.bl('town', 'tool')) return; if((kind === 'die' || kind === 'bigdie') && b.bl('town', 'die', null, 0, 0, 0, kind === 'die' ? .34 : .8)) return;   /* smooth ones from models/town.js */
    if(kind === 'box' && b.bl('rest', 'gamebox', {c:0x2f5ad0})) return; if(kind !== 'box' && kind !== 'die' && kind !== 'bigdie' && kind !== 'tool' && b.bl('rest', 'card')) return;   /* from models/rest.js */
    if(kind === 'box'){ b.box('plain', 0x2f5ad0, 0, 0, 0, .62, .2, .44); b.box('plain', 0xf2c400, 0, 0, 0, .64, .06, .46); b.box('plain', 0xffffff, 0, .11, 0, .3, .02, .2); }
    else if(kind === 'die' || kind === 'bigdie'){ var s = kind === 'die' ? .34 : .8, h = s/2; b.box('plain', 0xffffff, 0, 0, 0, s, s, s);
      [[0, 0], [-.27, .27], [.27, -.27], [-.27, -.27], [.27, .27]].forEach(function(d){ b.sph('plain', 0xba0c2f, d[0]*s, d[1]*s, h, s*.09, 1, 1, .35); b.sph('plain', 0x2f5ad0, d[0]*s, d[1]*s, -h, s*.09, 1, 1, .35); });
      [[0, 0], [-.27, .27], [.27, -.27]].forEach(function(d){ b.sph('plain', 0x222222, h, d[1]*s, d[0]*s, s*.09, .35, 1, 1); b.sph('plain', 0x222222, -h, d[1]*s, d[0]*s, s*.09, .35, 1, 1); b.sph('plain', 0x1f8a4a, d[0]*s, h, d[1]*s, s*.09, 1, .35, 1); }); }
    else if(kind === 'tool'){ b.box('plain', 0x8a5a2a, 0, 0, 0, .08, .5, .08); b.box('plain', 0x8a8e96, 0, .28, 0, .34, .14, .14); }
    else { b.box('plain', 0xffffff, 0, 0, 0, .5, .64, .04); b.box('plain', 0xba0c2f, 0, .16, .03, .4, .12, .02); b.box('plain', 0x2f5ad0, 0, -.06, .03, .4, .2, .02); }
  }));
  var m = propCache[kind], c = m.clone(); return c;
}
function marker(){
  if(!gemGeo){ gemGeo = new T.OctahedronGeometry(.22); gemGeo.userData.shared = true; gemMat = new T.MeshBasicMaterial({color:0xffd23a, fog:false}); }
  return new T.Mesh(gemGeo, gemMat);
}
function clearJob(){ jobMeshes.forEach(function(m){ if(m.parent) m.parent.remove(m); }); jobMeshes = []; jr = null; if(W.gameShop && W.gameShop.sign) W.gameShop.sign.rotation.z = 0; hud(); }
// not inside Erica's house (its doors are shut until somebody walks up), with a little room around it
function inHome(p, m){ var b = W.home && W.home.bbox; return !!b && p.x > b.x0 - m && p.x < b.x1 + m && p.z > b.z0 - m && p.z < b.z1 + m; }
function ring(S, n, d0, d1, seed, r){ var rnd = E.rng(seed), out = [], ph = rnd()*6.28; for(var i = 0; i < n; i++){ var p = null; for(var tr = 0; tr < 8; tr++){ var a = ph + i/n*6.283 + (rnd() - .5)*.5 + tr*.7, d = d0 + rnd()*(d1 - d0); p = W.freeSpot(S.x + Math.cos(a)*d, S.z + Math.sin(a)*d, r || .5); if(!inHome(p, 1.5)) break; } out.push({x:p.x, z:p.z}); } return out; }
// A walking route between two spots on a 1 m grid (around buildings, fences and water): [points] or null. Used to set a fair timer.
function route(a, b){
  var m = 36, x0 = Math.floor(Math.min(a.x, b.x) - m), z0 = Math.floor(Math.min(a.z, b.z) - m), w = Math.ceil(Math.abs(a.x - b.x) + m*2), h = Math.ceil(Math.abs(a.z - b.z) + m*2), prev = new Int32Array(w*h).fill(-2);
  function cell(p){ return Math.min(h - 1, Math.max(0, Math.round(p.z - z0)))*w + Math.min(w - 1, Math.max(0, Math.round(p.x - x0))); }
  function free(c){ var x = x0 + c % w, z = z0 + Math.floor(c/w), t = W.tileAt(x, z); return t !== 3 && t !== -1 && !W.blockedAt(x, z, .42); }
  var s = cell(a), e = cell(b), q = [s], k, c, n, d, D = [1, -1, w, -w]; prev[s] = -1;
  for(k = 0; k < q.length && prev[e] === -2; k++){ c = q[k]; for(d = 0; d < 4; d++){ n = c + D[d]; if(n < 0 || n >= w*h || prev[n] !== -2) continue; if((d < 2) && Math.floor(n/w) !== Math.floor(c/w)) continue; if(n !== e && !free(n)){ prev[n] = -3; continue; } prev[n] = c; q.push(n); } }
  if(prev[e] < 0 && e !== s) return null; var out = []; for(c = e; c >= 0; c = prev[c]) out.push({x:x0 + c % w, z:z0 + Math.floor(c/w)}); return out.reverse();
}
X.route = route;
function buildJob(){
  clearJob(); var s = js(), job = jobById(s.cur), S = W.gameShop; if(!job || !S || W.walkMode) return;
  if(X.unlocked(JOBS.indexOf(job))){ s.cur = ''; s.got = []; return; }
  if(s.town !== W.id){ s.town = W.id; s.got = []; }
  var seed = 97 + JOBS.indexOf(job)*31 + (W.town.w | 0)*7 + (W.town.h | 0), spots = [], kind = 'box', need = job.need, i;
  jr = {job:job, spots:spots, need:need, hold:0, t:0, limit:0, npcs:null, tick:0};
  if(job.id === 'boxes'){
    var doors = (W.T.things || []).filter(function(t){ return t.k === 'knock'; }).sort(function(a, b){ return dist(a, S) - dist(b, S); });
    var pick = doors.length >= 6 ? [doors[1], doors[3], doors[5]] : doors.slice(0, 3); pick.forEach(function(d){ var p = W.freeSpot(d.x, d.z, .4); spots.push({x:p.x, z:p.z}); });
    ring(S, 3 - spots.length, 14, 26, seed).forEach(function(p){ spots.push(p); });
  } else if(job.id === 'dice'){ kind = 'die'; ring(S, 5, 9, 34, seed).forEach(function(p){ spots.push(p); }); }
  else if(job.id === 'sign'){ kind = 'tool'; var f = W.freeSpot(S.front.x, S.front.z, .4); spots.push({x:f.x, z:f.z}); }
  else if(job.id === 'folks'){ kind = 'flyer'; jr.npcs = W.npcs.filter(function(n){ return !n.fam && n.id !== 'courtnee'; }); jr.need = need = Math.min(3, jr.npcs.length);
    if(!need){ jr.npcs = null; jr.need = need = 3; ring(S, 3, 12, 28, seed).forEach(function(p){ spots.push(p); }); } }
  else if(job.id === 'dash'){ kind = 'bigdie'; var len = 0, last = W.freeSpot(S.front.x, S.front.z, .5);
    // each die must have a real way to it from the one before; the timer is set from the length of that way (grid steps run about 15% long)
    for(i = 0; i < 6; i++){ var pick2 = null, r2 = null; for(var tr = 0; tr < 5 && !r2; tr++){ pick2 = ring(S, 6, 18, 28, seed + tr*13, .7)[i]; r2 = route(last, pick2); if(r2 && r2.length > 90) r2 = null; } if(!r2){ pick2 = W.freeSpot(last.x + 6, last.z + 2, .7); r2 = route(last, pick2) || [1, 1, 1, 1, 1, 1]; }
      if(i) len += r2.length*.85; spots.push(pick2); last = pick2; }
    jr.len = len; jr.limit = Math.ceil(len/7.2 + 6); if(s.got.length) s.got = []; }
  spots.forEach(function(p, i){ p.done = s.got.indexOf(i) >= 0; if(p.done) return; p.y = W.groundAt(p.x, p.z, .6);
    p.b = beacon(job.id === 'dash' && i !== 0); p.b.position.set(p.x, p.y, p.z); scene().add(p.b); jobMeshes.push(p.b);
    p.m = prop(kind); p.m.position.set(p.x, p.y + (kind === 'bigdie' ? 1 : 1.15), p.z); scene().add(p.m); jobMeshes.push(p.m); });
  if(jr.npcs) jr.npcs.forEach(function(n, i){ n._inv = s.got.indexOf(i) >= 0; if(n._inv) return; n._mk = marker(); scene().add(n._mk); jobMeshes.push(n._mk); });
  hud();
}
function got(i){ var s = js(); if(s.got.indexOf(i) < 0) s.got.push(i); E.saveNow(); if(s.got.length >= jr.need) finish(); else hud(); }
function finish(){
  var s = js(), job = jr.job, i = JOBS.indexOf(job), g = E.arcade.GAMES[i], playAs = !E.S.shop;
  s.done[job.id] = 1; s.cur = ''; s.got = []; E.S.shop = 1; clearJob(); E.saveNow(); E.sfx('fanfare'); W.addHeart(15); W.syncHud();
  W.sparks.burst(pl.x, pl.y + 1.4, pl.z, 30, 0xffd23a, 4, 3);
  toast('Uncle Courtnee: \u201C' + job.done + '\u201D  Unlocked: ' + g.n + '! ' + (X.gamesOpen() >= 5 ? 'Every game in the shop is yours now.' : 'Go back to the Game Shop to play it and get the next job.'), 5200);
  if(playAs) setTimeout(function(){ toast('New! You can play as Uncle Courtnee now. Tap the face at the top of the screen.', 4200); }, 5400);
}
var hudEl = null, hudT = 0, v3 = new T.Vector3();
function hud(){
  if(!hudEl){ var o = $('obj'); if(!o) return; hudEl = document.createElement('div'); hudEl.id = 'jobhud'; hudEl.innerHTML = '<b></b><i>\u27A4</i><span></span>'; o.appendChild(hudEl); }
  if(!jr || E.mode !== 'play'){ hudEl.style.display = 'none'; return; }
  var s = js(), best = null, bd = 1e9; hudEl.style.display = 'flex';
  jr.spots.forEach(function(p, i){ if(p.done || (jr.job.id === 'dash' && i !== s.got.length)) return; var d = dist(p, pl); if(d < bd){ bd = d; best = p; } });
  if(jr.npcs) jr.npcs.forEach(function(n){ if(n._inv) return; var d = dist(n, pl); if(d < bd){ bd = d; best = n; } });
  hudEl.firstChild.textContent = '\uD83C\uDFB2 ' + jr.job.hud + '  ' + s.got.length + '/' + jr.need + (jr.job.id === 'dash' && jr.t > 0 ? '   \u23F1 ' + Math.max(0, Math.ceil(jr.limit - jr.t)) : '');
  var ar = hudEl.children[1], sp = hudEl.children[2];
  if(best){ W.dbg().camera.getWorldDirection(v3); var a = Math.atan2(best.x - pl.x, best.z - pl.z) - Math.atan2(v3.x, v3.z); ar.style.display = ''; ar.style.transform = 'rotate(' + (-a*57.3 - 90).toFixed(0) + 'deg)'; sp.textContent = Math.round(bd) + ' m'; }
  else { ar.style.display = 'none'; sp.textContent = ''; }
}
function stepJob(dt){
  if(!jr) return; var s = js(), t = W.time, i, p, job = jr.job;
  for(i = 0; i < jr.spots.length; i++){ p = jr.spots[i]; if(p.done) continue;
    p.m.rotation.y = t*1.6 + i; p.m.position.y = p.y + (job.id === 'dash' ? 1 : 1.15) + Math.sin(t*2.4 + i)*.12;
    var d = dist(p, pl), near = d < (job.id === 'dash' ? 1.9 : 1.6) && Math.abs(pl.y - p.y) < 2.6;
    if(job.id === 'dash'){ var nxt = i === s.got.length; p.b.material = nxt ? beaconMat : dimMat; if(!nxt) continue; }
    if(!near){ if(job.id === 'sign') jr.hold = Math.max(0, jr.hold - dt); continue; }
    if(job.id === 'sign'){ jr.hold += dt; jr.tick -= dt; if(jr.tick <= 0){ jr.tick = .38; E.snd(function(){ E.noise(.05, .16); E.tone(520, .05, 'square', .08); }); var sg = W.gameShop.sign; if(sg){ sg.getWorldPosition(v3); W.sparks.burst(v3.x, v3.y, v3.z, 5, 0xffd23a, 2, 1); } }
      if(jr.hold < 2.2) continue; }
    p.done = true; if(p.b.parent) p.b.parent.remove(p.b); if(p.m.parent) p.m.parent.remove(p.m);
    W.sparks.burst(p.x, p.y + 1, p.z, 16, 0xffd23a, 3, 2); E.sfx('ding');
    if(job.id === 'dash' && i === 0){ jr.t = .001; var fm = E.fam(E.who()); jr.limit = Math.ceil(jr.len/(7.2*Math.min(1.2, Math.max(.6, fm && fm.speed || 1))) + 6);   // a walk is too slow, a sprint makes it with room to spare; slower family members get more time
      toast('Go go go! ' + jr.limit + ' seconds. Sprint!', 2000); }
    else if(job.id === 'boxes') toast(['\u201CA new game! Thank you!\u201D', '\u201COoh, is this the dice one?\u201D', '\u201CTell Courtnee we said thanks!\u201D'][s.got.length % 3], 2000);
    got(i); if(!jr) return;
  }
  if(jr.npcs) for(i = 0; i < jr.npcs.length; i++){ var n = jr.npcs[i]; if(n._inv) continue; if(n._mk) n._mk.position.set(n.x, (n.y || 0) + 2.45 + Math.sin(t*3 + i)*.08, n.z), n._mk.rotation.y = t*2;
    if(dist(n, pl) < 2.3 && Math.abs(pl.y - (n.y || 0)) < 2.5){ n._inv = true; if(n._mk && n._mk.parent) n._mk.parent.remove(n._mk); n.yaw = Math.atan2(pl.x - n.x, pl.z - n.z); E.sfx('ding'); W.sparks.burst(n.x, 2, n.z, 12, 0xffd23a, 2, 2);
      toast(['\u201CGame night at Courtnee\u2019s? I\u2019m in!\u201D', '\u201CSave me a seat by the dice!\u201D', '\u201CI\u2019ll bring the snacks!\u201D'][s.got.length % 3], 2200); got(i); if(!jr) return; } }
  if(job.id === 'sign' && W.gameShop.sign) W.gameShop.sign.rotation.z = -.17*(1 - Math.min(1, jr.hold/2.2)) + Math.sin(t*2)*.012;
  if(job.id === 'dash' && jr.t > 0){ jr.t += dt; if(jr.t > jr.limit){ E.sfx('no'); toast('Uncle Courtnee: \u201CSo close! The dice are back at the start. Sprint this time!\u201D', 3200); s.got = []; E.saveNow(); buildJob(); return; } }
  hudT -= dt; if(hudT <= 0){ hudT = jr.job.id === 'dash' ? .1 : .2; hud(); }
}

// =====================================================================================================================
// hidden things: ten in every town
// =====================================================================================================================
var N = 10;
var SETS = X.SETS = {
  arlington:{n:'golden buckeyes', one:'a golden buckeye', kind:'buckeye', col:0xf2c400},
  mtcory:{n:'silver stars', one:'a silver star', kind:'star', col:0xdfe8f2},
  rawson:{n:'of Toby\u2019s toy mice', one:'one of Toby\u2019s toy mice', kind:'mouse', col:0xff8a3a},
  bluffton:{n:'blue gems', one:'a blue gem', kind:'gem', col:0x4aa8ff},
  custom:{n:'rainbow marbles', one:'a rainbow marble', kind:'marble', col:0xff6ad0}};
var MAIN = ['arlington', 'mtcory', 'rawson', 'bluffton'];
var hid = [], hidMeshes = [], trophyMesh = null;
function hs(){ var s = E.S.hid; if(!s || typeof s !== 'object') s = E.S.hid = {}; if(!E.S.hidT || typeof E.S.hidT !== 'object') E.S.hidT = {}; return s; }
function foundIn(id){ var a = hs()[id]; return Array.isArray(a) ? a : (hs()[id] = []); }
X.count = function(id){ return Math.min(N, foundIn(id).length); };
function nice(t){ var n = (TW.B[t] && TW.B[t].n || 'building').toLowerCase(); return n.replace(/ and silo/, ''); }
function treasure(kind){
  if(!propCache['h' + kind]) propCache['h' + kind] = shared(G.one(function(b){
    if(b.bl('town', 'h_' + kind)) return;   /* smooth treasures from models/town.js */
    if(kind === 'buckeye'){ b.sph('plain', 0xf2c400, 0, 0, 0, .26); b.sph('plain', 0xfff2b0, 0, .05, .17, .15, 1, 1, .5); b.box('plain', 0x4a9a3a, .05, .27, 0, .16, .04, .08, 0, .5); }
    else if(kind === 'star'){ b.pyr('plain', 0xe8f0fa, 0, 0, 0, .26, .36, .12); b.box('plain', 0xe8f0fa, 0, -.02, 0, .6, .14, .1); b.box('plain', 0xcfd8e6, 0, -.14, 0, .14, .3, .1, 0, 0); b.sph('plain', 0xffffff, 0, 0, .07, .08); }
    else if(kind === 'mouse'){ b.sph('plain', 0x9aa0aa, 0, 0, 0, .2, 1, .8, 1.5); b.sph('plain', 0xf2a8c0, -.09, .14, .2, .07); b.sph('plain', 0xf2a8c0, .09, .14, .2, .07); b.sph('plain', 0x222222, 0, .02, .31, .035); b.box('plain', 0xff8a3a, 0, 0, -.42, .04, .04, .34); b.box('plain', 0xba0c2f, 0, .12, 0, .3, .04, .08); }
    else if(kind === 'gem'){ b.pyr('plain', 0x4aa8ff, 0, 0, 0, .44, .3, .44); b.box('plain', 0x8fd0ff, 0, -.06, 0, .31, .12, .31, 0, .785); b.sph('plain', 0x2f7ad8, 0, -.16, 0, .2, 1, .7, 1); }
    else { b.sph('plain', 0xff6ad0, 0, 0, 0, .24); b.sph('plain', 0x6ad0ff, .08, .08, .12, .14); b.sph('plain', 0xffe36a, -.1, -.04, .14, .12); b.sph('plain', 0x7ae08a, 0, .12, -.14, .13); }
  }));
  return propCache['h' + kind].clone();
}
// Where the ten are, worked out from what stands in the town: the same every time for the same town.
function genHidden(){
  var A = W.T.anchors || {}, th = W.T.things || [], t = W.town, C = TW.CELL, rnd = E.rng(4201 + t.w*13 + t.h*7 + (W.id || '').length*101), cands = {roof:[], behind:[], tree:[], spot:[], corner:[]}, out = [], H = W.home, k;
  function ok(p, r){ if(!p || inHome(p, 2)) return false; if(H && H.door && Math.hypot(p.x - H.door.x, p.z - H.door.z) < 7) return false; for(var i = 0; i < out.length; i++) if(Math.hypot(p.x - out[i].x, p.z - out[i].z) < (r || 9)) return false; var lim = Math.min(t.w, t.h)*C/2; return Math.abs(p.x) < t.w*C/2 - 3 && Math.abs(p.z) < t.h*C/2 - 3; }
  function ground(x, z, hint){ var p = W.freeSpot(x, z, .55); return {x:p.x, z:p.z, y:0, hint:hint}; }
  for(k in A){ var d = TW.B[k]; if(!d || k === 'home') continue; A[k].forEach(function(a){
    var back = (d.fd || 1)*C/2 + 1.3, side = (d.fw || 1)*C/2 + 1.2, px = -a.dir.z, pz = a.dir.x;
    if(/shop|diner|ranch|school|firestation/.test(k) && a.top && a.top.y > 2 && a.top.y < 12) cands.roof.push({x:a.top.x, z:a.top.z, y:a.top.y, roof:1, hint:'Up on the roof of ' + (k === 'shop' ? 'a Main Street shop' : 'the ' + nice(k)) + ' (fly up!)'});
    if(k === 'watertower') cands.spot.push(ground(a.cx, a.cz, 'Right under the water tower'));
    else if(k === 'playground') cands.spot.push(ground(a.cx + px*5, a.cz + pz*5, 'At the edge of the playground'));
    else if(k === 'ballfield') cands.spot.push(ground(a.cx - a.dir.x*13 + px*11, a.cz - a.dir.z*13 + pz*11, 'Way out in the corner of the ball field'));
    else if(k === 'garden') cands.spot.push(ground(a.cx - a.dir.x*5, a.cz - a.dir.z*5, 'Tucked behind the flower garden'));
    else if(k === 'shelter') cands.spot.push(ground(a.cx + px*4.2, a.cz + pz*4.2, 'Under the roof of the park shelter'));
    else if(k === 'dock') cands.spot.push(ground(a.cx + a.dir.x*6, a.cz + a.dir.z*6, 'On the shore by the swimming dock'));
    else if(k === 'elevator') cands.behind.push(ground(a.cx + px*(side + 1), a.cz + pz*(side + 1), 'Around the side of the grain elevator'));
    else if(k === 'barn') cands.behind.push(ground(a.cx - a.dir.x*back, a.cz - a.dir.z*back, 'Behind the big red barn'));
    else if(k === 'shop') cands.behind.push(ground(a.cx - a.dir.x*back, a.cz - a.dir.z*back, 'In the alley behind the Main Street shops'));
    else cands.behind.push(ground(a.cx - a.dir.x*back, a.cz - a.dir.z*back, 'Behind ' + (/farmhouse|ranch/.test(k) ? 'a ' : 'the ') + nice(k)));
  }); }
  th.forEach(function(q){ if(q.k === 'tree' || q.k === 'pine') cands.tree.push(ground(q.x + .9, q.z + .5, q.k === 'pine' ? 'Under a pine tree' : 'In the shade of a tree')); });
  [[-1, -1, 'north-west'], [1, -1, 'north-east'], [-1, 1, 'south-west'], [1, 1, 'south-east']].forEach(function(c){ cands.corner.push(ground(c[0]*(t.w*C/2 - 9), c[1]*(t.h*C/2 - 9), 'Far out in the ' + c[2] + ' corner of town')); });
  function shuffle(a){ for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(rnd()*(i + 1)), q = a[i]; a[i] = a[j]; a[j] = q; } return a; }
  function take(list, n, r){ shuffle(list); var got = 0, seen = {}; for(var pass = 0; pass < 2 && got < n; pass++) for(var i = 0; i < list.length && got < n; i++){ var c = list[i]; if(c.used) continue; if(pass === 0 && seen[c.hint]) continue; if(!ok(c, r)) continue; c.used = 1; seen[c.hint] = 1; out.push(c); got++; } }
  take(cands.roof, 1); take(cands.corner, 1); take(cands.spot, 3); take(cands.behind, 4); take(cands.tree, N - out.length, 12);
  take(cands.behind, N - out.length); take(cands.spot, N - out.length); take(cands.corner, N - out.length); take(cands.tree, N - out.length, 5);
  for(var guard = 0; out.length < N && guard < 400; guard++){ var g = ground((rnd() - .5)*(t.w*C - 20), (rnd() - .5)*(t.h*C - 20), 'Out in the open, away from everything'); if(ok(g, 6)) out.push(g); }
  out.forEach(function(o){ if(!o.roof) o.y = Math.max(0, W.groundAt(o.x, o.z, .6)); });
  return out.slice(0, N);
}
function clearHidden(){ hidMeshes.forEach(function(m){ if(m.parent) m.parent.remove(m); }); hidMeshes = []; hid = []; if(trophyMesh){ G.dispose(trophyMesh); trophyMesh = null; } }
function buildHidden(){
  clearHidden(); hs(); trophies();
  if(W.walkMode || !SETS[W.id] || !W.T) return;
  var set = SETS[W.id], f = foundIn(W.id); hid = genHidden();
  hid.forEach(function(h, i){ h.i = i; h.found = f.indexOf(i) >= 0; h.t = Math.random()*2; h.c = Math.random()*2; if(h.found) return; h.m = treasure(set.kind); h.m.scale.setScalar(1.7); h.m.position.set(h.x, h.y + .7, h.z); scene().add(h.m); hidMeshes.push(h.m); });
}
// the trophy shelf by Erica's front door: one cup for every town whose set is complete, and a golden Toby for all four
function trophies(){
  if(trophyMesh){ G.dispose(trophyMesh); trophyMesh = null; } var H = W.home, done = MAIN.concat(['custom']).filter(function(id){ return E.S.hidT && E.S.hidT[id]; }); if(!H || H.empty || !H.door || !done.length) return;
  var dx = H.door.x - H.door.ix, dz = H.door.z - H.door.iz, l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; var bx = H.door.x + dx*.8 - dz*1.6, bz = H.door.z + dz*.8 + dx*1.6, all = MAIN.every(function(id){ return E.S.hidT[id]; });
  trophyMesh = G.one(function(b){ var n = done.length + (all ? 1 : 0), w = n*.5 + .3, smooth = !!G.model('rest', 'plank') && !!G.model('rest', 'shelfleg');
    if(smooth) b.bl('rest', 'plank', null, bx - dz*(w/2 - .3), .3, bz + dx*(w/2 - .3), Math.abs(dz)*w + Math.abs(dx)*.5, 1, (Math.abs(dx)*w + Math.abs(dz)*.5)*2); else b.box('plain', 0x8a5a2a, bx - dz*(w/2 - .3), .3, bz + dx*(w/2 - .3), Math.abs(dz)*w + Math.abs(dx)*.5, .08, Math.abs(dx)*w + Math.abs(dz)*.5);
    [[0, 0], [1, 0]].forEach(function(e){ var q = e[0]*(w - .3) - .15; if(smooth) b.bl('rest', 'shelfleg', null, bx - dz*q, 0, bz + dx*q); else b.box('plain', 0x6a4420, bx - dz*q, .15, bz + dx*q, .08, .3, .08); });
    done.forEach(function(id, i){ var x = bx - dz*i*.5, z = bz + dx*i*.5, c = SETS[id].col; if(b.bl('town', 'cup', {c:c}, x, .34, z)) return; b.box('plain', c, x, .39, z, .22, .1, .22); b.cyl('plain', 0xf2c400, x, .52, z, .04, .06, .16, 8); b.cyl('plain', 0xf2c400, x, .7, z, .15, .07, .22, 10); });
    if(all){ var x = bx - dz*done.length*.5, z = bz + dx*done.length*.5, gd = 0xf2c400, gk = 0xd8a800; if(b.bl('pets', 'cat', {c:gd, dk:gk, mask:gd, tail2:gk, white:0xffe36a, eye:0xffe36a, pupil:gk, nose:gk, ear:gk}, x, .34, z, 1.15)) return; b.box('plain', 0xf2c400, x, .5, z, .16, .22, .2); b.box('plain', 0xf2c400, x, .7, z, .2, .18, .18); b.box('plain', 0xf2c400, x - .07, .82, z, .05, .08, .05); b.box('plain', 0xf2c400, x + .07, .82, z, .05, .08, .05); } });
  scene().add(trophyMesh);
}
function collect(h){
  var set = SETS[W.id], f = foundIn(W.id); if(f.indexOf(h.i) < 0) f.push(h.i); h.found = true; if(h.m && h.m.parent) h.m.parent.remove(h.m);
  W.sparks.burst(h.x, h.y + .8, h.z, 30, set.col, 4, 3); E.sfx('ding'); E.snd(function(){ [1047, 1319, 1568, 2093].forEach(function(q, i){ E.tone(q, .16, 'sine', .14, 0, i*.07); }); });
  var n = X.count(W.id), name = W.town.name || TW.name(W.id);
  if(n >= N && !E.S.hidT[W.id]){ E.S.hidT[W.id] = 1; var all = MAIN.every(function(id){ return E.S.hidT[id]; }); E.saveNow(); W.addHeart(all && !E.S.hidAll ? 140 : 46); if(all) E.S.hidAll = 1; E.saveNow(); trophies(); setTimeout(function(){ E.sfx('fanfare'); }, 500);
    toast(all ? 'You found EVERY hidden thing in all four towns! A golden Toby statue is on your porch. +140 Heart' : 'All ' + N + ' ' + set.n + ' in ' + name + '! A trophy for it is on your porch at home. +46 Heart', 6000); }
  else { E.saveNow(); W.addHeart(6); toast('You found ' + set.one + '!  ' + n + ' of ' + N + ' in ' + name + '.', 3000); }
}
function stepHidden(dt){
  if(!hid.length) return; var set = SETS[W.id], t = W.time, near = null, nd = 1e9;
  for(var i = 0; i < hid.length; i++){ var h = hid[i]; if(h.found) continue; var dx = h.x - pl.x, dz = h.z - pl.z, dy = h.y - pl.y, d = Math.hypot(dx, dz), d3 = Math.hypot(d, dy);
    h.m.visible = d3 < 90; if(!h.m.visible) continue; h.m.rotation.y = t*1.8 + i; h.m.position.y = h.y + .7 + Math.sin(t*2.2 + i)*.1;
    if(d < 1.5 && Math.abs(dy) < 2.3){ collect(h); continue; }
    if(d3 < 16){ h.t -= dt; if(h.t <= 0){ h.t = .16 + d3*.035; W.sparks.burst(h.x + (Math.random() - .5)*.6, h.y + .5 + Math.random()*.7, h.z + (Math.random() - .5)*.6, 1, Math.random() < .5 ? 0xffffff : set.col, .5, .9); } if(d3 < nd){ nd = d3; near = h; } } }
  if(near){ near.c -= dt; if(near.c <= 0){ near.c = .45 + nd*.11; var v = .035 + .1*(1 - nd/16); E.snd(function(){ E.tone(1568, .09, 'sine', v); E.tone(2093, .14, 'sine', v*.8, 0, .07); }); } }
}

// ---------- hooks ----------
X.build = function(){ buildHidden(); buildJob(); };
X.clear = function(){ clearJob(); clearHidden(); };
X.update = function(dt){ stepJob(dt); stepHidden(dt); if(hudEl && hudEl.style.display !== 'none' && E.mode !== 'play') hud(); };
// on the map: job spots as dots, and the checklist of this town's hidden things
X.map = function(dot, side){
  if(jr){ var s = js(); jr.spots.forEach(function(p, i){ if(!p.done) dot(p, '#ffd23a', 5, jr.job.id === 'dash' ? String(i + 1) : ''); }); if(jr.npcs) jr.npcs.forEach(function(n){ if(!n._inv) dot(n, '#ffd23a', 5, ''); });
    var jp = document.createElement('p'); jp.className = 'sub hidh'; jp.textContent = '\uD83C\uDFB2 Uncle Courtnee\u2019s job: ' + jr.job.n + ' ' + s.got.length + '/' + jr.need; side.appendChild(jp); }
  hid.forEach(function(h){ if(h.found) dot(h, '#7ae08a', 3, ''); });
  if(!hid.length) return; var set = SETS[W.id], keep = [], btn = document.createElement('button');
  btn.className = 'btn sm go'; btn.id = 'hidbtn'; btn.textContent = '\u2728 Hidden here: ' + X.count(W.id) + ' of ' + N + (E.S.hidT[W.id] ? ' \uD83C\uDFC6' : ''); side.appendChild(btn);
  // the checklist takes the place of the travel buttons, so it fits on a phone
  btn.onclick = function(){ E.sfx('click'); while(side.firstChild) keep.push(side.removeChild(side.firstChild));
    var box = document.createElement('div'); box.className = 'hidbox';
    box.innerHTML = '<p class="sub hidh">\u2728 ' + X.count(W.id) + ' of ' + N + ' ' + set.n + (E.S.hidT[W.id] ? ' \uD83C\uDFC6' : '') + '</p>' + hid.map(function(h){ return '<span class="' + (h.found ? 'on' : '') + '">' + (h.found ? '\u2713 ' : '\u2022 ') + h.hint + '</span>'; }).join('') + '<p class="sub" style="margin:.3em 0 0">They sparkle and chime when you are close. Each one fills your Heart; all ten win a trophy for your porch.</p>';
    side.appendChild(box); var bk = document.createElement('button'); bk.className = 'btn sm alt'; bk.textContent = '\u2190 Travel list'; bk.onclick = function(){ E.sfx('click'); while(side.firstChild) side.removeChild(side.firstChild); keep.forEach(function(k){ side.appendChild(k); }); keep = []; E.ui.setFocus(null); E.ui.refocus(); }; side.appendChild(bk); E.ui.setFocus(null); E.ui.refocus(); };
};
X.pauseNote = function(){
  var p = $('pExtras'); if(!p){ var pan = document.querySelector('#pause .panel'), h = pan && pan.querySelector('h2'); if(!h) return; p = document.createElement('p'); p.id = 'pExtras'; p.className = 'sub'; h.parentNode.insertBefore(p, h.nextSibling); }
  hs(); var parts = MAIN.concat(E.S.hid.custom && E.S.hid.custom.length ? ['custom'] : []).map(function(id){ return TW.name(id) + ' ' + X.count(id) + '/' + N + (E.S.hidT[id] ? ' \uD83C\uDFC6' : ''); });
  p.innerHTML = '\u2728 Hidden things: ' + parts.join(' \u00B7 ') + (E.arcade ? '<br>\uD83C\uDFB2 Game Shop: ' + X.gamesOpen() + ' of 5 games unlocked' + (jr ? ' \u00B7 job: ' + jr.job.n + ' ' + js().got.length + '/' + jr.need : '') : '');
};
// ---------- checks (used by the tests) ----------
// every hidden thing must be reachable: ground ones by walking from the front door, the roof one by flying (it must sit on a real surface)
X.check = function(){
  var t = W.town, C = TW.CELL, st = .5, w = Math.ceil(t.w*C/st), h = Math.ceil(t.h*C/st), seen = new Uint8Array(w*h), q = [], x0 = -t.w*C/2, z0 = -t.h*C/2, res = [];
  function free(i, j){ var x = x0 + (i + .5)*st, z = z0 + (j + .5)*st; return !W.blockedAt(x, z, .3) && W.tileAt(x, z) !== 3 && W.tileAt(x, z) !== -1; }
  var s = W.freeSpot(W.home.door.x, W.home.door.z, .4), si = Math.floor((s.x - x0)/st), sj = Math.floor((s.z - z0)/st); q.push(si, sj); seen[sj*w + si] = 1;
  for(var k = 0; k < q.length; k += 2){ var i = q[k], j = q[k + 1]; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function(d){ var a = i + d[0], b = j + d[1]; if(a < 0 || b < 0 || a >= w || b >= h || seen[b*w + a]) return; seen[b*w + a] = 1; if(free(a, b)) q.push(a, b); else seen[b*w + a] = 2; }); }
  function reach(p){ var i = Math.floor((p.x - x0)/st), j = Math.floor((p.z - z0)/st); for(var b = -2; b <= 2; b++) for(var a = -2; a <= 2; a++){ var ii = i + a, jj = j + b; if(ii >= 0 && jj >= 0 && ii < w && jj < h && seen[jj*w + ii] === 1) return true; } return false; }
  hid.forEach(function(p){ var ok, why = ''; if(p.roof){ var g = W.groundAt(p.x, p.z, p.y + .3); ok = Math.abs(g - p.y) < .35 && p.y < 150; why = ok ? 'fly (roof at ' + p.y.toFixed(1) + ' m)' : 'no surface: ground ' + g.toFixed(2) + ' vs ' + p.y.toFixed(2); } else { ok = reach(p); why = ok ? 'walk' : 'cut off'; } res.push({i:p.i, hint:p.hint, x:+p.x.toFixed(1), y:+p.y.toFixed(1), z:+p.z.toFixed(1), ok:ok, why:why, found:p.found}); });
  var jobs = jr ? jr.spots.map(function(p, i){ return {i:i, ok:reach(p), x:+p.x.toFixed(1), z:+p.z.toFixed(1), done:!!p.done}; }) : [];
  return {hidden:res, job:jr ? jr.job.id : '', need:jr ? jr.need : 0, limit:jr ? jr.limit : 0, spots:jobs, npcs:jr && jr.npcs ? jr.npcs.length : 0};
};
X.state = function(){ return {job:jr ? jr.job.id : '', got:js().got.slice(), need:jr ? jr.need : 0, t:jr ? jr.t : 0, limit:jr ? jr.limit : 0, hidden:hid.map(function(h){ return {x:h.x, y:h.y, z:h.z, found:h.found, roof:!!h.roof, hint:h.hint}; }), spots:jr ? jr.spots.map(function(p){ return {x:p.x, z:p.z, done:!!p.done}; }) : [], npcs:jr && jr.npcs ? jr.npcs.map(function(n){ return {x:n.x, z:n.z, inv:!!n._inv}; }) : []}; };
})();

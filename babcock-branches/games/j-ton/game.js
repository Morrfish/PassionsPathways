// J-Ton: Captain Stretch. A first person stretchy-arm boss fighter with story scenes.
// Art: pictures come from sprites/ (see SPRITES); simple shapes are drawn if one is missing.
(function(){
'use strict';
var cv = document.getElementById('c'), g = cv.getContext('2d');
var W = 960, H = 560, C = 440;                                   // C = size of one boss frame in its strip
var SPRITES = ['bg-0','bg-1','bg-2','bg-3','bg-4','story-1','story-2','story-3','story-4','story-5','story-6','story-7',
  'boss-barnacle','boss-bubble','boss-sally','boss-ironjaw','boss-king','fist-l','fist-r','fist-big','fist-mega','hand-grab','block','stretch',
  'face-ok','face-dizzy','face-portrait','face-fight','crew-0','crew-1','crew-2','crew-3','fx-pow','fx-barrel','fx-bubble','fx-bolt','fx-shield','fx-heart'];
var img = {};
SPRITES.forEach(function(n){ var i = new Image(); i.onload = function(){ img[n] = i; }; i.src = 'sprites/' + n + '.webp'; });

// atk: what the captain can do. guard = bubbles to pop before he can be hurt. shield = only a MEGA PUNCH breaks it.
var ISLANDS = [
  {name:'Home Harbor',       boss:'barnacle', bname:'Captain Barnacle', hp:380, atk:['barrel'],                         gap:2.7, sp:55},
  {name:'Coral Cove',        boss:'bubble',   bname:'Bubble Beard',     hp:470, atk:['bubbles','barrel'],               gap:2.6, sp:80,  guard:3},
  {name:'Thunder Rock',      boss:'sally',    bname:'Storm Sally',      hp:540, atk:['bolt'],                           gap:2.4, sp:115},
  {name:'Frozen Fang',       boss:'ironjaw',  bname:'Iron Jaw',         hp:600, atk:['bash','barrel'],                  gap:2.5, sp:55,  shield:1},
  {name:'Skull Tide Island', boss:'king',     bname:'Black Tide',       hp:820, atk:['barrel','bubbles','bolt','bash'], gap:2.1, sp:95,  shield:.6, guard:2}
];
var CREW = [
  {name:'Pip',        perk:'Pip spots every attack early, so you get more time to react.'},
  {name:'Cook Mango', perk:'Pancakes for everyone! You get one extra heart.'},
  {name:'Bolt',       perk:'Bolt tuned you up. Your MEGA PUNCH charges twice as fast.'},
  {name:'Luna',       perk:'Every 5 hits in a row, Luna adds a bonus slash.'}
];
var STORY = [
  ['Home Harbor', 'J-Ton knew every boat in the harbor by the sound of its bell.', 'One day, he promised himself, one of those bells would be his.'],
  ['One strange bite', 'The swirly fruit tasted like lemonade and seawater.', 'J-Ton reached for a napkin and grabbed a seagull\'s lunch three docks away.'],
  ['Captain Stretch', 'He stitched a flag, packed a sandwich and pushed off in a boat barely big enough for two.', '"Captain Stretch," he said aloud. He liked the sound of that.'],
  ['Pip\'s map', 'Pip unfolded a map with five islands and a spot that shone like the sun.', '"The Golden Tide," the parrot whispered. "Black Tide\'s been hunting it for years."'],
  ['All hands', 'Cook Mango flipped pancakes. Bolt fixed the mast. Luna taught Pip to fence with a spoon.', 'J-Ton had never heard a boat sound so much like home.'],
  ['Skull Tide Island', 'The Pirate King\'s shadow swallowed the beach. "Who dares challenge Black Tide?"', 'J-Ton raised his fists. Four voices behind him shouted, "WE DO!"'],
  ['The Golden Tide', 'The lid swung open and gold light spilled all the way down to the sea.', '"First thing we buy," J-Ton said, "is a bigger boat." "And a bell!" squawked Pip.']
];
// what happens on each island, in order: s = story picture, f = the fight, c = a crew member joins
// Three rounds on every island, so 15 levels. Each round the captain is tougher, and from round 2 he also charges at you.
var LEVELS = ISLANDS.length*3;
function stepsFor(v){
  var i = v/3|0, r = v % 3, s = v === 0 ? ['s1','s2','s3'] : v === 12 ? ['s6'] : [];
  s.push('f');
  if(r === 2){ if(i < 4) s.push('c' + i); if(i === 0) s.push('s4'); if(i === 3) s.push('s5'); if(i === 4) s.push('s7'); }
  return s;
}
function levelOf(v){
  var I = ISLANDS[v/3|0], r = v % 3, L = {}, k; for(k in I) L[k] = I[k];
  L.r = r; L.hp = Math.round(I.hp*[.6, .85, 1.2][r]); L.gap = I.gap*[1.1, .9, .75][r]; L.sp = I.sp*[.9, 1.15, 1.4][r];
  if(r) L.atk = I.atk.concat(['charge']);
  return L;
}
var S = null, last = 0, running = false, unlocked = 1;
try{
  var sv = +localStorage.getItem('jton-level'), old = +localStorage.getItem('jton-island');
  unlocked = Math.max(1, Math.min(LEVELS, sv || (old ? (old - 1)*3 + 1 : 1)));
}catch(e){}

// ---------- sound ----------
var AC = null;
function beep(f, d, type, vol, slide){
  try{
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    var o = AC.createOscillator(), a = AC.createGain();
    o.type = type || 'square'; o.frequency.value = f; if(slide) o.frequency.exponentialRampToValueAtTime(slide, AC.currentTime + d);
    a.gain.value = vol || .04; a.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d);
    o.connect(a); a.connect(AC.destination); o.start(); o.stop(AC.currentTime + d);
  }catch(e){}
}
function rnd(a, b){ return a + Math.random()*(b - a); }
function lerp(a, b, t){ return a + (b - a)*t; }

// ---------- state ----------
function start(v, retry){
  var steps = stepsFor(v), i = v/3|0; if(retry) steps = steps.slice(steps.indexOf('f'));
  S = {v:v, i:i, L:levelOf(v), crew:i, steps:steps, storm:0, stormT:0, stormN:0, sarms:[], told:false, si:-1, mode:'', t:0, wait:0, B:null, proj:[], fx:[], arms:[null, null], nextArm:0, hold:null,
       hearts:0, max:0, inv:0, block:0, blockCd:0, combo:0, best:0, msg:'', msgT:0, shake:0, flash:0, faceT:0, over:false, zap:0};
  running = true; show(null); advance();
}
function say(m, t){ S.msg = m; S.msgT = t || 2.2; }
function advance(){
  S.si++;
  if(S.si >= S.steps.length){
    if(S.v + 2 > unlocked){ unlocked = Math.min(LEVELS, S.v + 2); try{ localStorage.setItem('jton-level', unlocked); }catch(e){} }
    if(S.v + 1 < LEVELS) return start(S.v + 1);
    return finish(true);
  }
  var k = S.steps[S.si]; S.wait = .6; S.t = 0;
  if(k === 'f') fight(); else { S.mode = k[0] === 's' ? 'story' : 'crew'; S.n = +k.slice(1); if(S.mode === 'crew'){ S.crew = S.n + 1; beep(523, .12, 'triangle', .06); setTimeout(function(){ beep(784, .3, 'triangle', .06); }, 130); } }
}
function fight(){
  var L = S.L; S.mode = 'fight'; S.max = 5 + (S.crew >= 2 ? 1 : 0); S.hearts = S.max; S.proj = []; S.fx = []; S.combo = 0; S.inv = 0; S.block = 0; S.blockCd = 0; S.hold = null; S.arms = [null, null]; S.zap = 0; S.sarms = []; S.stormT = 0;
  S.B = {x:480, y:462, hp:L.hp, max:L.hp, st:'idle', t:0, next:2.2, atk:'', hit:0, dir:Math.random() < .5 ? -1 : 1, shield:L.shield === 1, out:false, shieldT:0, stun:0,
         guard:[], regrow:0, ko:0, bob:0, ch:null};
  if(L.guard) grow();
  say(S.v === 0 ? 'Tap ' + L.bname + ' to punch him!' : L.r === 0 ? L.name + ': ' + L.bname + '!' : L.r === 1 ? 'Round 2: ' + L.bname + ' is back, and faster!' : 'Round 3: the showdown with ' + L.bname + '!', 3);
}
function grow(){ var B = S.B, n = S.L.guard; B.guard = []; for(var i = 0; i < n; i++) B.guard.push({a:i*6.283/n}); B.regrow = 0; }
function guardPos(q){ var B = S.B; return {x:B.x + Math.cos(q.a + S.t*1.3)*120, y:B.y - 165 + Math.sin(q.a + S.t*1.3)*70, r:38}; }
function hurt(why){
  if(S.inv > 0 || S.B.st === 'ko') return;
  S.hearts--; S.inv = .9; S.combo = 0; S.shake = .35; S.faceT = 1.2; S.flash = .2; beep(120, .3, 'sawtooth', .08, 60); say(why, 1.6);
  if(S.hearts <= 0) finish(false);
}
function blocked(){ S.fx.push({k:'txt', x:480, y:330, t:0, d:.8, s:'BLOCKED!', c:'#7fe3ff'}); beep(300, .12, 'square', .06); S.shake = .12; }

// ---------- punching ----------
function punch(x, y, mega){
  if(S.mode !== 'fight' || S.block > 0) return;
  var a = S.nextArm; if(S.arms[a]) a = 1 - a; if(S.arms[a]) return;
  S.arms[a] = {t:0, x:x, y:y, mega:!!mega, done:false, out:mega ? .17 : .12}; S.nextArm = 1 - a;
  beep(mega ? 180 : 320, mega ? .25 : .1, 'triangle', .05, mega ? 720 : 520);
}
function pow(x, y, big){ S.fx.push({k:'pow', x:x, y:y, t:0, d:.28, r:big ? 150 : 90}); }
function land(A){
  var x = A.x, y = A.y, B = S.B, i, p, best = null, bd = 1e9;
  for(i = 0; i < S.proj.length; i++){ p = S.proj[i]; if(!p.punch || p.t < 0) continue; var c = pp(p), d = Math.hypot(c.x - x, c.y - y); if(d < c.r + 26 && d < bd){ bd = d; best = p; } }
  if(best){ best.dead = true; var c2 = pp(best); pow(c2.x, c2.y); S.fx.push({k:'txt', x:c2.x, y:c2.y - 30, t:0, d:.7, s:best.k === 'bubble' ? 'POP!' : 'SMASH!', c:'#fff'}); beep(best.k === 'bubble' ? 880 : 150, .1, 'square', .06); charge(.04); if(!A.mega) return; }
  if(B.st === 'ko') return;
  for(i = B.guard.length - 1; i >= 0; i--){ var q = guardPos(B.guard[i]); if(A.mega || Math.hypot(q.x - x, q.y - y) < q.r + 22){ B.guard.splice(i, 1); pow(q.x, q.y); beep(900, .08, 'square', .05); if(!A.mega) return; } }
  var on = Math.abs(x - B.x) < 105 && y > B.y - 310 && y < B.y;
  if(!on){ if(!best) S.combo = 0; return; }
  if(B.guard.length){ say('Pop his bubbles first!', 1.4); return; }
  if(B.shield && !B.out){
    if(!A.mega){ S.fx.push({k:'txt', x:x, y:y - 20, t:0, d:.7, s:'CLANG!', c:'#cfd8e6'}); beep(700, .12, 'square', .05, 500); S.combo = 0; say('Hold, then let go, for a MEGA PUNCH!', 1.6); return; }
    B.shield = false; B.shieldT = 6; B.stun = 1.4; pow(x, y, true); S.fx.push({k:'txt', x:B.x, y:B.y - 320, t:0, d:1.1, s:'SHIELD BROKEN!', c:'#ffd84a'}); beep(90, .4, 'sawtooth', .08); S.shake = .3;
  }
  S.combo++; S.best = Math.max(S.best, S.combo);
  var dmg = A.mega ? 36 : 10 + Math.min(5, S.combo/3|0);
  if(S.crew >= 4 && S.combo % 5 === 0){ dmg += 20; S.fx.push({k:'slash', x:B.x, y:B.y - 170, t:0, d:.35}); S.fx.push({k:'txt', x:B.x + 90, y:B.y - 250, t:0, d:.8, s:'LUNA SLASH!', c:'#ff9ad5'}); }
  charge(A.mega ? .2 : .07);
  B.hp -= dmg; B.hit = A.mega ? .5 : .22; if(A.mega) B.stun = Math.max(B.stun, .7);
  pow(x, y, A.mega); S.fx.push({k:'txt', x:x + rnd(-20, 20), y:y - 40, t:0, d:.7, s:'-' + dmg, c:A.mega ? '#ffd84a' : '#fff'}); S.shake = A.mega ? .25 : .08; beep(A.mega ? 70 : 110, A.mega ? .3 : .12, 'sawtooth', .07);
  if(B.hp <= 0) ko();
}
function ko(){
  var B = S.B;
  { B.hp = 0; B.st = 'ko'; B.ko = 0; B.ch = null; S.proj = []; S.zap = 0; S.stormT = 0; say(S.L.bname + ' is beaten!', 2.5); beep(523, .15, 'triangle', .07); setTimeout(function(){ beep(784, .4, 'triangle', .07); }, 170); }
}
// ---------- STRETCH STORM: fill the meter with hits, then tap the gold button for 5 seconds of super fast punches ----------
var STORM = 5;
function charge(n){
  if(S.stormT > 0 || S.storm >= 1) return;
  S.storm = Math.min(1, S.storm + n);
  if(S.storm >= 1){ beep(660, .12, 'triangle', .06); setTimeout(function(){ beep(990, .25, 'triangle', .06); }, 120); if(!S.told){ S.told = true; say('STRETCH STORM is ready! Tap the gold button!', 2.6); } }
}
function doStorm(){
  if(!S || S.mode !== 'fight' || S.storm < 1 || S.stormT > 0 || S.B.st === 'ko') return;
  S.storm = 0; S.stormT = STORM; S.stormN = 0; S.hold = null; say('STRETCH STORM!', 1.4); beep(200, .5, 'sawtooth', .07, 900);
}
function stormPunch(){
  var B = S.B, i, c, t = null, bd = 0;
  for(i = 0; i < S.proj.length; i++){ var p = S.proj[i]; if(p.punch && p.t > 0 && !p.aim && p.t/p.d > bd){ bd = p.t/p.d; t = p; } }
  if(t){ t.aim = true; var e = Math.min(1, (t.t + .08)/t.d), k = e*e; c = {x:lerp(t.sx, t.tx, k), y:lerp(t.sy, t.ty, k) - Math.sin(e*3.14)*(t.arc || 0)}; }
  else if(B.guard.length){ c = guardPos(B.guard[Math.random()*B.guard.length|0]); }
  else c = {x:B.x + rnd(-70, 70), y:B.y - rnd(70, 270)};
  S.sarms.push({t:0, x:c.x, y:Math.min(c.y, 470), out:.08, done:false, side:S.sarms.length % 2 ? 1 : -1, ox:rnd(110, 330), storm:true, p:t});
  beep(rnd(380, 620), .05, 'triangle', .03);
}
function stormLand(A){
  var B = S.B, i;
  if(A.p){ if(!A.p.dead){ A.p.dead = true; pow(A.x, A.y); beep(A.p.k === 'bubble' ? 880 : 150, .06, 'square', .04); } return; }
  if(B.st === 'ko') return;
  for(i = B.guard.length - 1; i >= 0; i--){ var q = guardPos(B.guard[i]); if(Math.hypot(q.x - A.x, q.y - A.y) < q.r + 30){ B.guard.splice(i, 1); pow(q.x, q.y); beep(900, .06, 'square', .04); return; } }
  if(B.guard.length || Math.abs(A.x - B.x) > 130) return;
  S.combo++; S.best = Math.max(S.best, S.combo);
  B.hp -= 3; B.hit = .15; S.shake = Math.max(S.shake, .06); pow(A.x, A.y); beep(rnd(100, 140), .06, 'sawtooth', .05);
  if(Math.random() < .35) S.fx.push({k:'txt', x:A.x + rnd(-20, 20), y:A.y - 30, t:0, d:.5, s:'-3', c:'#ffd84a'});
  if(B.hp <= 0) ko();
}
function doBlock(){ if(S && S.mode === 'fight' && S.blockCd <= 0 && S.B.st !== 'ko'){ S.block = .95; S.blockCd = 1.35; S.hold = null; beep(240, .08, 'square', .04); } }

// ---------- captains ----------
function pp(p){ var e = Math.max(0, p.t/p.d), k = e*e; return {x:lerp(p.sx, p.tx, k), y:lerp(p.sy, p.ty, k) - Math.sin(e*3.14)*(p.arc || 0), r:lerp(p.r0, p.r1, k)}; }
function shoot(k, delay, o){
  var B = S.B, p = {k:k, sx:B.x, sy:B.y - 210, tx:rnd(330, 630), ty:430, t:-(delay || 0), d:1.5, r0:22, r1:105, punch:true, arc:60, spin:rnd(-5, 5)};
  for(var n in o) p[n] = o[n]; S.proj.push(p);
}
function attack(k){
  var B = S.B, low = B.hp < B.max*.5 || S.L.r === 2;
  if(k === 'barrel'){ shoot('barrel', 0); if(low) shoot('barrel', .45); beep(200, .15, 'square', .05); }
  else if(k === 'bubbles'){ for(var i = 0; i < (low ? 4 : 3); i++) shoot('bubble', i*.3, {d:2.5, arc:20, r1:80, tx:rnd(250, 710)}); beep(660, .2, 'sine', .05, 990); }
  else if(k === 'bolt'){ strike(); if(low) S.zap = .8; }
  else if(k === 'charge'){ B.ch = {t:0, d:.9}; B.t = 1.25; beep(110, .8, 'sawtooth', .06, 330); }
  else if(k === 'bash'){ B.out = true; shoot('shield', 0, {d:.95, punch:false, arc:10, r1:150, tx:480}); beep(160, .3, 'sawtooth', .06); }
}
function strike(){
  S.flash = .35; S.fx.push({k:'bolt', x:rnd(380, 580), t:0, d:.35}); beep(900, .35, 'sawtooth', .08, 60);
  if(S.block > 0) blocked(); else hurt('Zapped! Tap BLOCK when she raises her arms.');
}
var HINT = {charge:'He is charging at you! BLOCK!', barrel:'Barrel! Punch it!', bubbles:'Bubbles! Pop them!', bolt:'Lightning! BLOCK!', bash:'Shield bash! BLOCK!'};
function updBoss(dt){
  var B = S.B, L = S.L;
  B.bob += dt; if(B.hit > 0) B.hit -= dt;
  if(B.st === 'ko'){ B.ko += dt; if(B.ko > 1.8) advance(); return; }
  if(B.ch){ B.ch.t += dt; if(B.ch.t >= B.ch.d){ B.ch = null; if(S.block > 0){ blocked(); B.stun = 1.5; B.t = 0; say('He bounced off! Punch him!', 1.8); } else hurt('Tackled! Tap BLOCK when he charges.'); if(S.over) return; } }
  if(B.stun > 0){ B.stun -= dt; return; }
  if(!B.shield && L.shield && B.shieldT > 0){ B.shieldT -= dt; if(B.shieldT <= 0 && B.hp < B.max*L.shield + .01){ B.shield = true; say(L.bname + ' raised his shield!', 1.6); } }
  if(L.shield && L.shield < 1 && !B.shield && B.shieldT <= 0 && B.hp < B.max*L.shield){ B.shield = true; say('Black Tide raised a shield! MEGA PUNCH it!', 2.2); }
  if(L.guard && !B.guard.length){ B.regrow += dt; if(B.regrow > 9) { grow(); say('More bubbles!', 1.4); } }
  if(S.zap > 0){ S.zap -= dt; if(S.zap <= 0) strike(); }
  if(B.st === 'idle'){
    B.x += B.dir*L.sp*dt; if(B.x < 250){ B.x = 250; B.dir = 1; } if(B.x > 710){ B.x = 710; B.dir = -1; } if(Math.random() < dt*.35) B.dir *= -1;
    B.next -= dt;
    if(B.next <= 0){
      var list = L.atk.filter(function(k){ return k !== 'bash' || (B.shield && !B.out); });
      B.atk = list[Math.random()*list.length|0]; B.st = 'wind'; B.t = S.crew >= 1 ? 1.2 : .85; say(HINT[B.atk], B.t + .3); beep(440, .1, 'square', .04);
    }
  } else if(B.st === 'wind'){ B.t -= dt; if(B.t <= 0){ B.st = 'fire'; B.t = .45; attack(B.atk); } }
  else if(B.st === 'fire'){ B.t -= dt; if(B.t <= 0){ B.st = 'idle'; B.next = L.gap*rnd(.7, 1.3)*(B.hp < B.max*.5 ? .75 : 1); } }
}
function update(dt){
  S.t += dt; if(S.wait > 0) S.wait -= dt; if(S.msgT > 0) S.msgT -= dt; if(S.shake > 0) S.shake -= dt; if(S.flash > 0) S.flash -= dt;
  S.fx.forEach(function(f){ f.t += dt; }); S.fx = S.fx.filter(function(f){ return f.t < f.d; });
  if(S.mode !== 'fight') return;
  if(S.inv > 0) S.inv -= dt; if(S.block > 0) S.block -= dt; if(S.blockCd > 0) S.blockCd -= dt; if(S.faceT > 0) S.faceT -= dt;
  if(S.hold) S.hold.t += dt;
  if(S.stormT > 0){ S.stormT -= dt; S.stormN -= dt; while(S.stormN <= 0 && S.block <= 0){ S.stormN += .085; stormPunch(); } if(S.block > 0) S.stormN = 0; }
  for(var q = 0; q < S.sarms.length; q++){ var Q = S.sarms[q]; Q.t += dt; if(!Q.done && Q.t >= Q.out){ Q.done = true; stormLand(Q); if(!S || S.over) return; } }
  S.sarms = S.sarms.filter(function(Q){ return Q.t < Q.out + .2; });
  for(var a = 0; a < 2; a++){ var A = S.arms[a]; if(!A) continue; A.t += dt; if(!A.done && A.t >= A.out){ A.done = true; land(A); if(!S || S.over) return; } if(A.t >= A.out + .2) S.arms[a] = null; }
  updBoss(dt); if(S.mode !== 'fight' || S.over) return;
  S.proj.forEach(function(p){
    p.t += dt;
    if(!p.dead && p.t >= p.d){ p.dead = true;
      if(p.k === 'shield'){ S.B.out = false; if(S.block > 0){ blocked(); S.B.stun = 1.6; S.B.shield = false; S.B.shieldT = 4; say('He dropped his shield! Punch him!', 2); return; } }
      if(S.block > 0) blocked(); else hurt(p.k === 'shield' ? 'Bonk! Tap BLOCK when the shield flies.' : p.k === 'bubble' ? 'Splat! Pop the bubbles before they reach you.' : 'Ouch! Punch the barrels out of the air.'); }
  });
  if(S.over) return;
  S.proj = S.proj.filter(function(p){ return !p.dead; });
}
function finish(won){
  S.over = true; running = false;
  document.getElementById('endI').src = 'sprites/' + (won ? 'face-ok' : 'face-dizzy') + '.webp';
  document.getElementById('endT').textContent = won ? 'You found the Golden Tide!' : 'Knocked overboard!';
  document.getElementById('endP').textContent = won ? 'Captain Stretch and his crew beat all five captains. Time to buy a bigger boat. And a bell!' : S.L.bname + ' won this round. Punch what he throws, and tap BLOCK when a warning says so.';
  var b = document.getElementById('endA'), i = S.v; b.textContent = won ? 'Play again' : 'Try again'; b.onclick = function(){ start(won ? 0 : i, !won); };
  show('end'); beep(won ? 880 : 110, .5, won ? 'triangle' : 'sawtooth', .07);
}

// ---------- menus ----------
function show(id){ ['title','end'].forEach(function(n){ document.getElementById(n).classList.toggle('on', n === id); }); }
function menu(){
  var box = document.getElementById('islands'); box.innerHTML = ''; S = null;
  for(var n = 0; n < LEVELS; n++) (function(i){
    var L = ISLANDS[i/3|0], b = document.createElement('button'), open = i < unlocked; b.className = 'lv' + (open ? (i < unlocked - 1 ? ' done' : ' now') : ' lock');
    b.textContent = open ? (i + 1) : '\uD83D\uDD12'; b.disabled = !open; b.setAttribute('aria-label', 'Level ' + (i + 1) + ', ' + L.name);
    b.onclick = function(){ start(i); }; box.appendChild(b);
  })(n);
  show('title');
}
document.getElementById('endB').onclick = menu;

// ---------- input ----------
var BLK = {x:480, y:508, r:44}, STM = {x:596, y:510, r:40};
function pos(e){ var r = cv.getBoundingClientRect();
  if(document.documentElement.classList.contains('turn')) return {x:(e.clientY - r.top)*W/r.height, y:(r.right - e.clientX)*H/r.width};   // game is turned sideways
  return {x:(e.clientX - r.left)*W/r.width, y:(e.clientY - r.top)*H/r.height}; }
function chargeTime(){ return S.crew >= 3 ? .33 : .62; }
cv.addEventListener('pointerdown', function(e){
  if(!S || S.over || !running) return; e.preventDefault(); var p = pos(e);
  if(S.mode !== 'fight'){ if(S.wait <= 0) advance(); return; }
  if(Math.hypot(p.x - BLK.x, p.y - BLK.y) < BLK.r + 8){ doBlock(); return; }
  if(Math.hypot(p.x - STM.x, p.y - STM.y) < STM.r + 8){ doStorm(); return; }
  S.hold = {x:p.x, y:p.y, t:0, id:e.pointerId};
});
cv.addEventListener('pointermove', function(e){ if(S && S.hold && S.hold.id === e.pointerId){ var p = pos(e); S.hold.x = p.x; S.hold.y = p.y; } });
function release(e){
  if(!S || !S.hold || S.hold.id !== e.pointerId) return; var h = S.hold; S.hold = null;
  if(S.mode === 'fight' && running) punch(h.x, Math.min(h.y, 470), h.t >= chargeTime());
}
cv.addEventListener('pointerup', release); cv.addEventListener('pointercancel', function(e){ if(S && S.hold && S.hold.id === e.pointerId) S.hold = null; });
addEventListener('keydown', function(e){
  if(!S || S.over || !running) return;
  if(e.key === 'Escape' && running){ menu(); return; }   // Esc (Start on a controller) goes back to the level list
  if(e.key === ' ' || e.key === 'b' || e.key === 'B' || e.key === 'ArrowDown'){ e.preventDefault(); if(S.mode === 'fight') doBlock(); else if(S.wait <= 0) advance(); }
  else if(e.key === 'Enter' || e.key === 's' || e.key === 'S' || e.key === 'x' || e.key === 'X'){ if(S.mode === 'fight') doStorm(); else if(e.key === 'Enter' && S.wait <= 0) advance(); }
});

// ---------- drawing ----------
function spr(n, x, y, h, a){ var i = img[n]; if(!i) return false; var w = h*i.width/i.height; if(a){ g.save(); g.translate(x, y); g.rotate(a); g.drawImage(i, -w/2, -h/2, w, h); g.restore(); } else g.drawImage(i, x - w/2, y - h/2, w, h); return true; }
function rr(x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function text(s, x, y, size, col, align){ g.font = 'bold ' + size + 'px Trebuchet MS, system-ui, sans-serif'; g.textAlign = align || 'center'; g.lineJoin = 'round'; g.lineWidth = Math.max(3, size/5); g.strokeStyle = 'rgba(8,16,30,.9)'; g.strokeText(s, x, y); g.fillStyle = col || '#fff'; g.fillText(s, x, y); }
function wrap(s, x, y, maxw, lh){ var words = s.split(' '), line = '', n = 0; words.forEach(function(w){ var t = line ? line + ' ' + w : w; if(g.measureText(t).width > maxw && line){ g.fillText(line, x, y + n*lh); n++; line = w; } else line = t; }); g.fillText(line, x, y + n*lh); return n + 1; }
function drawStory(){
  var i = img['story-' + S.n], st = STORY[S.n - 1];
  if(i){ var s = Math.max(W/i.width, H/i.height), z = 1 + Math.min(S.t, 12)*.004; g.drawImage(i, W/2 - i.width*s*z/2, H/2 - i.height*s*z/2, i.width*s*z, i.height*s*z); } else { g.fillStyle = '#0e4a66'; g.fillRect(0, 0, W, H); }
  var gr = g.createLinearGradient(0, 360, 0, H); gr.addColorStop(0, 'rgba(4,14,26,0)'); gr.addColorStop(.35, 'rgba(4,14,26,.82)'); gr.addColorStop(1, 'rgba(4,14,26,.95)'); g.fillStyle = gr; g.fillRect(0, 360, W, 200);
  text(st[0], 40, 446, 28, '#ffd84a', 'left');
  g.font = '20px Trebuchet MS, system-ui, sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'left'; var n = wrap(st[1], 40, 476, W - 80, 25); wrap(st[2], 40, 476 + n*25, W - 80, 25);
  if(S.wait <= 0 && (S.t*2|0) % 2 === 0) text('Tap to continue \u25B6', W - 30, 40, 18, '#fff', 'right');
}
function drawCrew(){
  drawScene(true); g.fillStyle = 'rgba(4,14,26,.72)'; g.fillRect(0, 0, W, H);
  var c = CREW[S.n], pop = Math.min(1, S.t*3);
  g.fillStyle = 'rgba(255,216,74,.18)'; g.beginPath(); g.arc(300, 290, 190*pop, 0, 7); g.fill();
  if(!spr('crew-' + S.n, 300, 290 + Math.sin(S.t*3)*5, 330*pop)){ g.fillStyle = '#4fc36b'; g.beginPath(); g.arc(300, 290, 90, 0, 7); g.fill(); }
  text(c.name + ' joins the crew!', 660, 230, 36, '#ffd84a');
  g.font = '21px Trebuchet MS, system-ui, sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; wrap(c.perk, 660, 280, 420, 28);
  if(S.wait <= 0 && (S.t*2|0) % 2 === 0) text('Tap to continue \u25B6', 660, 400, 18, '#fff');
}
function drawArm(a){
  var A = S.arms[a], side = a ? 1 : -1, rest = {x:480 + side*250, y:H - 70}, i;
  if(S.block > 0) return;
  if(!A){
    var ch = S.hold ? Math.min(1, S.hold.t/chargeTime()) : 0, sh = ch >= 1 ? 4 : ch*2, bx = rest.x + rnd(-sh, sh), by = rest.y + Math.sin(S.t*2 + a)*5 + rnd(-sh, sh) - ch*14;
    if(ch > .15 && a === S.nextArm){ g.fillStyle = 'rgba(255,216,74,' + (.25 + ch*.45) + ')'; g.beginPath(); g.arc(bx, by - 70, 40 + ch*50, 0, 7); g.fill(); }
    if(!spr(a ? 'fist-r' : 'fist-l', bx, by, 250)){ g.fillStyle = '#f2a56f'; rr(bx - 40, by - 110, 80, 240, 30); g.fill(); }
    return;
  }
  var e = A.t < A.out ? A.t/A.out : Math.max(0, 1 - (A.t - A.out)/.2);
  reach({x:480 + side*230, y:H + 40}, {x:lerp(rest.x, A.x, e), y:lerp(rest.y - 60, A.y, e)}, lerp(210, A.mega ? 170 : 105, e), A.mega, 62);
}
// one stretched arm from O to the fist at P. The fist picture ends at the wrist band, and the arm is drawn under it, so nothing looks cut off.
function reach(O, P, fs, mega, w0){
  var ang = Math.atan2(P.y - O.y, P.x - O.x), ux = Math.cos(ang), uy = Math.sin(ang), st = img.stretch, i, n = 7;
  var Wr = {x:P.x - ux*fs*.34, y:P.y - uy*fs*.34}, len = Math.hypot(Wr.x - O.x, Wr.y - O.y) + 2, w1 = fs*.4;
  g.save(); g.translate(O.x, O.y); g.rotate(ang - Math.PI/2);
  for(i = 0; i < n; i++){ var w = lerp(w0, w1, i/(n - 1)), y0 = len*i/n; if(st) g.drawImage(st, -w/2, y0, w, len/n + 1); else { g.fillStyle = '#f2a56f'; g.fillRect(-w/2, y0, w, len/n + 1); } }
  g.restore();
  if(mega){ var gl = g.createRadialGradient(P.x, P.y, 5, P.x, P.y, fs*.8); gl.addColorStop(0, 'rgba(255,240,150,.9)'); gl.addColorStop(1, 'rgba(255,200,60,0)'); g.fillStyle = gl; g.beginPath(); g.arc(P.x, P.y, fs*.8, 0, 7); g.fill(); }
  if(!spr(mega ? 'fist-mega' : 'fist-big', P.x, P.y, fs, ang + Math.PI/2)){ g.fillStyle = '#f2a56f'; g.beginPath(); g.arc(P.x, P.y, fs*.4, 0, 7); g.fill(); }
}
function drawStorm(){
  S.sarms.forEach(function(A){
    var e = A.t < A.out ? A.t/A.out : Math.max(0, 1 - (A.t - A.out)/.2), ox = 480 + A.side*A.ox;
    reach({x:ox, y:H + 40}, {x:lerp(ox, A.x, e), y:lerp(H - 60, A.y, e)}, lerp(150, 84, e), false, 46);
  });
}
function drawScene(still){
  var B = S.B, L = S.L, i = img['bg-' + S.i], sx = 0, sy = 0;
  if(S.shake > 0 && !still){ sx = rnd(-7, 7)*S.shake*3; sy = rnd(-5, 5)*S.shake*3; }
  g.save(); g.translate(sx, sy);
  if(i) g.drawImage(i, -10, -8, W + 20, H + 16); else { g.fillStyle = '#2f8fb5'; g.fillRect(0, 0, W, 350); g.fillStyle = '#b06a34'; g.fillRect(0, 350, W, 210); }
  if(B){
    var f = B.st === 'ko' || B.hit > 0 || B.stun > 0 ? 3 : B.st === 'wind' ? 1 : B.st === 'fire' ? 2 : 0, sc = .8 + L.r*.04, im = img['boss-' + L.boss], by = B.y + Math.sin(B.bob*2.4)*4, al = 1, rot = 0;
    if(B.ch){ var ce = B.ch.t/B.ch.d; ce *= ce; sc *= 1 + ce*.9; by += ce*85; }
    if(B.st === 'ko'){ al = Math.max(0, 1 - B.ko/1.6); rot = B.ko*1.1; by += B.ko*B.ko*60; }
    g.fillStyle = 'rgba(0,0,0,' + .28*al + ')'; g.beginPath(); g.ellipse(B.x, B.y - 2, 120, 22, 0, 0, 7); g.fill();
    g.save(); g.globalAlpha = al; g.translate(B.x + (B.hit > 0 ? rnd(-5, 5) : 0), by); g.rotate(rot);
    if(im) g.drawImage(im, f*C, 0, C, C, -C*sc/2, -C*sc + 8, C*sc, C*sc);
    else { g.fillStyle = '#a33'; rr(-70, -260, 140, 260, 30); g.fill(); g.fillStyle = '#f2c9a0'; g.beginPath(); g.arc(0, -280, 50, 0, 7); g.fill(); }
    g.restore();
    if(B.st !== 'ko'){
      if(B.shield && !B.out && L.boss !== 'ironjaw') spr('fx-shield', B.x, by - 150, 210);
      if(B.shield && !B.out && L.boss === 'ironjaw'){ g.strokeStyle = 'rgba(160,220,255,' + (.5 + Math.sin(S.t*6)*.3) + ')'; g.lineWidth = 5; g.beginPath(); g.ellipse(B.x, by - 160, 150, 175, 0, 0, 7); g.stroke(); }
      if(B.stun > 0) for(var k = 0; k < 3; k++) text('\u2605', B.x + Math.cos(S.t*5 + k*2.1)*70, by - 330 + Math.sin(S.t*5 + k*2.1)*14, 26, '#ffd84a');
      B.guard.forEach(function(q){ var c = guardPos(q); if(!spr('fx-bubble', c.x, c.y, c.r*2)){ g.fillStyle = 'rgba(120,220,255,.7)'; g.beginPath(); g.arc(c.x, c.y, c.r, 0, 7); g.fill(); } });
      if(B.st === 'wind'){ var bolt = B.atk === 'bolt' || B.atk === 'bash' || B.atk === 'charge'; text(bolt ? 'BLOCK!' : '!', B.x, by - 345 - Math.abs(Math.sin(S.t*10))*8, bolt ? 34 : 54, bolt ? '#7fe3ff' : '#ff5a4a'); }
    }
  }
  S.proj.forEach(function(p){ if(p.t < 0) return; var c = pp(p), n = p.k === 'barrel' ? 'fx-barrel' : p.k === 'bubble' ? 'fx-bubble' : 'fx-shield';
    if(!spr(n, c.x, c.y, c.r*2, p.k === 'bubble' ? 0 : p.t*p.spin)){ g.fillStyle = p.k === 'bubble' ? 'rgba(120,220,255,.8)' : '#8a5a2b'; g.beginPath(); g.arc(c.x, c.y, c.r, 0, 7); g.fill(); }
    if(p.t/p.d > .72){ g.strokeStyle = 'rgba(255,60,40,' + (.5 + Math.sin(S.t*20)*.4) + ')'; g.lineWidth = 5; g.beginPath(); g.arc(c.x, c.y, c.r + 8, 0, 7); g.stroke(); } });
  S.fx.forEach(function(f){ var p = f.t/f.d;
    if(f.k === 'pow'){ g.globalAlpha = 1 - p*p; if(!spr('fx-pow', f.x, f.y, f.r*(.6 + p*.9))){ g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(f.x, f.y, f.r*.5*(.6 + p), 0, 7); g.fill(); } g.globalAlpha = 1; }
    else if(f.k === 'bolt'){ g.globalAlpha = 1 - p; if(!spr('fx-bolt', f.x, 250, 520)){ g.fillStyle = '#ffe14a'; g.fillRect(f.x - 20, 0, 40, 480); } g.globalAlpha = 1; }
    else if(f.k === 'slash'){ g.strokeStyle = 'rgba(255,154,213,' + (1 - p) + ')'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(f.x - 130 + p*40, f.y - 110); g.lineTo(f.x + 130*p, f.y + 110*p); g.stroke(); }
    else if(f.k === 'txt') { g.globalAlpha = 1 - p*p; text(f.s, f.x, f.y - p*36, 28, f.c); g.globalAlpha = 1; } });
  g.restore();
}
function drawFight(){
  var B = S.B, L = S.L, i;
  drawScene();
  if(S.flash > 0){ g.fillStyle = 'rgba(255,255,255,' + Math.min(.7, S.flash*2) + ')'; g.fillRect(0, 0, W, H); }
  if(S.block > 0){ var bi = img.block, by = H - 150 + (.95 - S.block < .08 ? 40 : 0); if(bi){ var bw = 640, bh = bw*bi.height/bi.width; g.drawImage(bi, W/2 - bw/2, by - bh/2 + 60, bw, bh); } else { g.strokeStyle = '#f2a56f'; g.lineWidth = 70; g.lineCap = 'round'; g.beginPath(); g.moveTo(240, H); g.lineTo(600, 380); g.moveTo(720, H); g.lineTo(360, 380); g.stroke(); } }
  else { drawStorm(); drawArm(0); drawArm(1); }
  if(S.stormT > 0){ g.strokeStyle = 'rgba(255,216,74,' + (.35 + Math.sin(S.t*18)*.2) + ')'; g.lineWidth = 14; g.strokeRect(7, 7, W - 14, H - 14); }
  if(S.inv > 0){ g.fillStyle = 'rgba(255,40,30,' + Math.min(.3, S.inv*.4) + ')'; g.fillRect(0, 0, W, H); }
  // captain's name and health
  g.fillStyle = 'rgba(8,16,30,.72)'; rr(280, 10, 400, 46, 14); g.fill();
  text(L.bname + (L.r ? '  \u2022  round ' + (L.r + 1) : ''), 480, 30, 18, '#ffd84a'); g.fillStyle = '#3a1218'; rr(296, 36, 368, 13, 6); g.fill(); g.fillStyle = B.hp < B.max*.3 ? '#ff7a3c' : '#e2334a'; if(B.hp > 0){ rr(296, 36, Math.max(13, 368*B.hp/B.max), 13, 6); g.fill(); }
  // J-Ton's face and hearts
  g.fillStyle = 'rgba(8,16,30,.72)'; rr(10, 10, 96 + S.max*30, 68, 16); g.fill();
  g.save(); g.beginPath(); g.arc(46, 44, 30, 0, 7); g.clip(); g.fillStyle = '#19b3bf'; g.fillRect(10, 10, 80, 80);
  var fn = S.faceT > 0 ? 'face-dizzy' : S.hold && S.hold.t > .2 ? 'face-fight' : 'face-ok'; if(img[fn]) g.drawImage(img[fn], img[fn].width*.2, 0, img[fn].width*.6, img[fn].width*.6, 14, 14, 64, 64); g.restore();
  g.strokeStyle = '#ffd84a'; g.lineWidth = 3; g.beginPath(); g.arc(46, 44, 30, 0, 7); g.stroke();
  for(i = 0; i < S.max; i++){ g.globalAlpha = i < S.hearts ? 1 : .22; if(!spr('fx-heart', 102 + i*30, 44, 25)){ g.fillStyle = '#e2334a'; g.beginPath(); g.arc(102 + i*30, 44, 11, 0, 7); g.fill(); } } g.globalAlpha = 1;
  // crew
  for(i = 0; i < S.crew; i++){ g.fillStyle = 'rgba(8,16,30,.72)'; g.beginPath(); g.arc(W - 40 - i*62, 44, 28, 0, 7); g.fill(); g.save(); g.beginPath(); g.arc(W - 40 - i*62, 44, 26, 0, 7); g.clip(); var ci = img['crew-' + i]; if(ci) g.drawImage(ci, 0, 0, ci.width, ci.width, W - 68 - i*62, 16, 56, 56); g.restore(); }
  if(S.combo >= 2) text(S.combo + ' hits!', W - 30, 110, 26, '#ffd84a', 'right');
  // block button
  var ready = S.blockCd <= 0; g.globalAlpha = ready ? 1 : .45; g.fillStyle = S.block > 0 ? '#7fe3ff' : '#1f6fa8'; g.beginPath(); g.arc(BLK.x, BLK.y, BLK.r, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke(); text('BLOCK', BLK.x, BLK.y + 7, 20, '#fff'); g.globalAlpha = 1;
  // storm button: fills up as you land hits
  var full = S.storm >= 1, on = S.stormT > 0, pr = on ? S.stormT/STORM : S.storm, pulse = full ? 1 + Math.sin(S.t*8)*.07 : 1;
  g.fillStyle = on ? '#ff9a2e' : full ? '#ffc400' : 'rgba(8,16,30,.72)'; g.beginPath(); g.arc(STM.x, STM.y, STM.r*pulse, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 5; g.beginPath(); g.arc(STM.x, STM.y, STM.r*pulse, 0, 7); g.stroke();
  g.strokeStyle = full || on ? '#fff' : '#ffd84a'; g.lineWidth = 6; g.beginPath(); g.arc(STM.x, STM.y, STM.r*pulse, -1.57, -1.57 + 6.283*pr); g.stroke();
  g.globalAlpha = full || on ? 1 : .6; if(!spr('fist-big', STM.x, STM.y - 7, 40)) text('\u270A', STM.x, STM.y, 26, '#fff'); text(on ? Math.ceil(S.stormT) + 's' : 'STORM', STM.x, STM.y + 30, 15, '#fff'); g.globalAlpha = 1;
  // aim ring while holding
  if(S.hold && S.block <= 0){ var ch = Math.min(1, S.hold.t/chargeTime()), hy = Math.min(S.hold.y, 470); g.strokeStyle = ch >= 1 ? '#ffd84a' : 'rgba(255,255,255,.8)'; g.lineWidth = ch >= 1 ? 7 : 4; g.beginPath(); g.arc(S.hold.x, hy, 34, -1.57, -1.57 + 6.283*ch); g.stroke(); if(ch >= 1) text('MEGA!', S.hold.x, hy - 46, 22, '#ffd84a'); }
  if(S.msgT > 0){ g.font = 'bold 22px Trebuchet MS, system-ui, sans-serif'; var w = g.measureText(S.msg).width + 40; g.fillStyle = 'rgba(8,16,30,.8)'; rr(W/2 - w/2, 66, w, 36, 18); g.fill(); g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(S.msg, W/2, 91); }
}
function draw(){ g.clearRect(0, 0, W, H); if(S.mode === 'story') drawStory(); else if(S.mode === 'crew') drawCrew(); else drawFight(); }
function loop(ts){
  var dt = Math.min(.05, (ts - last)/1000 || 0); last = ts;
  if(S){ if(running) update(dt); if(S) draw(); }
  requestAnimationFrame(loop);
}
window.__jton = {start:start, state:function(){ return S; }, step:function(dt){ update(dt); }, punch:punch, block:doBlock, storm:doStorm, next:advance, levels:LEVELS};
menu(); requestAnimationFrame(loop);
})();

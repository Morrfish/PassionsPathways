// Erica: Hometown Hero - using things. Every piece of furniture, every door and the things around town do something:
// a short move, a little effect, a sound and a line. One list (TH.list) is made when a place loads; the nearest thing gives the action button its word.
(function(){
'use strict';
var T = THREE, E = window.E, G = E.gfx, P = E.plan, W = E.world, $ = E.$;
var TH = E.things = {list:[], meshes:[], doors:[], on:[]};
var pl = W.pl, tone = E.tone, noise = E.noise;
function fx(x, y, z, n, col, spread, up){ W.sparks.burst(x, y, z, n, col, spread === undefined ? 1.2 : spread, up === undefined ? 1.2 : up); }
function say(t, ms){ E.ui.toast(t, ms || 2600); }
function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
function who(){ return E.S.as || 'erica'; }
function nm(){ return {erica:'Erica', gideon:'Gideon', claire:'Claire', caleb:'Caleb', corbin:'Corbin', courtnee:'Uncle Courtnee'}[who()]; }

// ---------- sounds, all made here ----------
var SND = {
  flush:function(){ noise(1.1, .3, 900); tone(300, .9, 'sine', .08, 90); },
  water:function(){ noise(.9, .16, 3200); noise(.5, .1, 5000, .3); },
  splash:function(){ noise(.45, .32, 2200); tone(500, .25, 'sine', .1, 160); },
  door:function(){ tone(170, .22, 'sawtooth', .05, 240); noise(.06, .2, 700, .2); },
  shut:function(){ noise(.09, .3, 500); tone(120, .1, 'sine', .15, 70); },
  garage:function(){ for(var i = 0; i < 8; i++) noise(.09, .14, 420, i*.11); tone(70, .9, 'sawtooth', .05, 95); },
  tvon:function(){ tone(140, .1, 'square', .05, 1500); tone(900, .08, 'sine', .08, 0, .12); },
  tvoff:function(){ tone(1200, .14, 'square', .05, 90); },
  sw:function(){ tone(1300, .03, 'square', .09); },
  munch:function(){ for(var i = 0; i < 3; i++) noise(.07, .22, 1500, i*.17); },
  slurp:function(){ tone(260, .5, 'sawtooth', .06, 520); noise(.4, .08, 2600); },
  snore:function(){ tone(110, .7, 'sawtooth', .05, 75); tone(520, .5, 'sine', .04, 760, .85); },
  bell:function(){ [0, .55, 1.1].forEach(function(d){ tone(523, 1.3, 'sine', .2, 0, d); tone(1046, .9, 'sine', .08, 0, d); tone(784, 1.1, 'triangle', .06, 0, d); }); },
  sbell:function(){ for(var i = 0; i < 14; i++) tone(1900 + (i % 2)*260, .05, 'square', .06, 0, i*.055); },
  knock:function(){ [0, .16, .32].forEach(function(d){ noise(.05, .32, 420, d); tone(190, .05, 'sine', .14, 0, d); }); },
  sizzle:function(){ noise(1.4, .1, 7000); noise(.7, .07, 5000, .5); },
  page:function(){ noise(.16, .12, 3800); noise(.14, .1, 3400, .5); },
  keys:function(){ for(var i = 0; i < 7; i++) tone(900 + Math.random()*500, .025, 'square', .05, 0, i*.09 + Math.random()*.03); },
  moo:function(){ tone(150, .9, 'sawtooth', .1, 108); tone(300, .9, 'sine', .05, 216); },
  siren:function(){ for(var i = 0; i < 3; i++){ tone(600, .45, 'sawtooth', .07, 1150, i*.9); tone(1150, .45, 'sawtooth', .07, 600, i*.9 + .45); } },
  rustle:function(){ noise(.5, .14, 5200); noise(.3, .1, 4200, .25); },
  chirp:function(){ [0, .12, .3].forEach(function(d){ tone(2300, .07, 'sine', .08, 3100, d); }); },
  squeak:function(){ tone(1300, .09, 'square', .05, 1900); tone(1500, .09, 'square', .05, 2000, .14); },
  bong:function(){ tone(92, 1.5, 'sine', .28, 80); tone(184, 1, 'sine', .08, 170); },
  crack:function(){ noise(.05, .4, 2600); tone(820, .09, 'square', .1, 240); },
  rumble:function(){ for(var i = 0; i < 6; i++) tone(70 + (i % 2)*12, .2, 'sawtooth', .07, 82, i*.2); noise(1.2, .06, 600); },
  pop:function(){ tone(420, .07, 'sine', .2, 950); },
  creak:function(){ tone(310, .3, 'sawtooth', .04, 380); tone(380, .3, 'sawtooth', .04, 300, .32); },
  whee:function(){ tone(500, .7, 'sine', .12, 1300); },
  icecream:function(){ [659, 523, 587, 392, 392, 587, 659, 523].forEach(function(f, i){ tone(f, .16, 'triangle', .12, 0, i*.17); }); },
  mail:function(){ tone(700, .05, 'square', .06); noise(.12, .12, 2500, .08); },
  horn:function(){ tone(392, .28, 'square', .08); tone(494, .28, 'square', .08); },
  zip:function(){ tone(300, .18, 'triangle', .14, 900); }
};
function snd(n){ E.snd(SND[n]); }
TH.snd = snd;
var TUNES = [[392, 392, 440, 392, 523, 494, 0, 392, 392, 440, 392, 587, 523], [523, 587, 659, 523, 523, 587, 659, 523, 659, 698, 784], [659, 587, 523, 587, 659, 659, 659, 0, 587, 587, 587, 0, 659, 784, 784], [392, 523, 523, 587, 523, 494, 440, 440, 440, 587, 587, 659, 587, 523, 494]];
function tune(k, type){ E.snd(function(){ TUNES[k % TUNES.length].forEach(function(f, i){ if(f){ tone(f, .3, type || 'triangle', .16, 0, i*.21); tone(f/2, .3, 'sine', .07, 0, i*.21); } }); }); }

// ---------- doing something for a while (sitting, napping, reading...) ----------
// act: {pose, label, x, y, z, yaw (where the body is put, if given), t (seconds left, if it ends by itself), tick(dt, a), end()}
TH.start = function(a){ if(pl.act) TH.stop(true); a.back = {x:pl.x, y:pl.y, z:pl.z}; a.time = 0; pl.act = a; pl.moving = false; pl.fly = false; pl.speedOn = false; if(a.x !== undefined){ pl.x = a.x; pl.z = a.z; } if(a.yaw !== undefined) pl.yaw = a.yaw; };
TH.stop = function(quiet){ var a = pl.act; if(!a) return; pl.act = null; if(a.x !== undefined && !a.keep){ var p = W.collide(a.back.x, a.back.z, a.back.y, .35); pl.x = p[0]; pl.z = p[1]; pl.y = a.back.y; pl.vy = 0; } pl.P.g.rotation.x = 0; if(a.end) a.end(quiet); };
// called by the world every frame while something is being done; true while it goes on
TH.actStep = function(dt, I){
  var a = pl.act; if(!a) return false; a.time += dt;
  if(!a.lock && (Math.hypot(I.mx, I.my) > .55 || I.jump)){ I.hit('jump'); TH.stop(); return false; }
  I.hit('jump'); I.hit('down'); if(a.tick) a.tick(dt, a); if(pl.act !== a) return false;
  if(a.t !== undefined){ a.t -= dt; if(a.t <= 0){ TH.stop(); return false; } }
  return true;
};
// where the body is drawn while acting
TH.place = function(){ var a = pl.act, g = pl.P.g; if(!a || a.x === undefined){ g.rotation.x = 0; return; } g.position.set(a.px === undefined ? a.x : a.px, a.py === undefined ? a.y : a.py, a.pz === undefined ? a.z : a.pz); g.rotation.y = a.yaw; g.rotation.x = a.pose === 'lie' ? -Math.PI/2 : 0; };

// a spot given in a piece of furniture's own measure
function at(rec, lx, ly, lz){ var an = rec.r*Math.PI/2, c = Math.cos(an), s = Math.sin(an), X = lx*rec.sx, Z = lz*rec.sz; return {x:rec.x + X*c + Z*s, y:rec.y + ly*rec.sy, z:rec.z - X*s + Z*c}; }
function yawOf(rec){ return rec.r*Math.PI/2; }
function face(rec){ pl.yaw = Math.atan2(rec.x - pl.x, rec.z - pl.z); }
function busy(rec, secs, label, tick, end, pose){ face(rec); TH.start({pose:pose || 'use', label:label || 'Stop', t:secs, tick:tick, end:end}); }
function sitOn(rec, lx, seat, lz, label, tick, end){ var p = at(rec, lx, seat, lz === undefined ? .12 : lz); TH.start({pose:'sit', label:label || 'Get up', x:p.x, y:p.y - pl.P.hip + .04, z:p.z, yaw:yawOf(rec), tick:tick, end:end}); }
function addMesh(m){ W.dbg().scene.add(m); TH.meshes.push(m); return m; }
function basic(col, op){ return new T.MeshBasicMaterial({color:col, transparent:op !== undefined, opacity:op === undefined ? 1 : op, depthWrite:op === undefined}); }
function plane(rec, lx, ly, lz, w, h, mat){ var m = new T.Mesh(new T.PlaneGeometry(w*rec.sx, h*rec.sy), mat), p = at(rec, lx, ly, lz); m.position.set(p.x, p.y, p.z); m.rotation.y = yawOf(rec); return addMesh(m); }

// ---------- the TV has shows ----------
var SHOWS = ['a cartoon about a brave puppy', 'the big game', 'a cooking show', 'a space movie', 'the weather: sunny, with a chance of heroes'];
function tvDraw(tv){
  var c = tv.ctx, t = tv.time, k = tv.show, i; c.fillStyle = ['#7ec8f0', '#2e8b3a', '#f6e3c0', '#0c1030', '#8fc7ea'][k]; c.fillRect(0, 0, 64, 36);
  if(k === 0){ c.fillStyle = '#58b048'; c.fillRect(0, 26, 64, 10); var x = (t*14) % 84 - 10, hop = Math.abs(Math.sin(t*6))*5; c.fillStyle = '#b07840'; c.fillRect(x, 17 - hop, 12, 7); c.fillRect(x + 9, 12 - hop, 6, 6); c.fillRect(x + 1, 24 - hop, 2, 3); c.fillRect(x + 9, 24 - hop, 2, 3); c.fillStyle = '#ba0c2f'; c.fillRect(x - 3, 17 - hop, 5, 4); c.fillStyle = '#fff'; c.fillRect(40, 5, 12, 4); c.fillRect(8, 8, 10, 3); }
  else if(k === 1){ c.fillStyle = '#fff'; for(i = 0; i < 5; i++) c.fillRect(6 + i*13, 4, 1, 28); var bx = 32 + Math.sin(t*1.7)*24, by = 18 + Math.cos(t*2.3)*9; c.fillStyle = '#ba0c2f'; c.fillRect(bx - 9, by + 2, 4, 6); c.fillStyle = '#e8e8e8'; c.fillRect(bx + 6, by - 3, 4, 6); c.fillStyle = '#8a4a20'; c.fillRect(bx - 2, by, 5, 3); }
  else if(k === 2){ c.fillStyle = '#c8a070'; c.fillRect(0, 24, 64, 12); c.fillStyle = '#555'; c.fillRect(22, 18, 22, 7); c.fillRect(44, 20, 8, 2); c.fillStyle = '#fff'; for(i = 0; i < 4; i++){ var sy = 16 - ((t*9 + i*5) % 14); c.fillRect(26 + i*4 + Math.sin(t*3 + i)*2, sy, 2, 3); } c.fillStyle = '#f2c400'; c.fillRect(27, 16, 5, 2); c.fillStyle = '#d03030'; c.fillRect(35, 16, 4, 2); }
  else if(k === 3){ c.fillStyle = '#fff'; for(i = 0; i < 14; i++) c.fillRect((i*37 + Math.floor(t*6)*(1 + i % 3)) % 64, (i*23) % 36, 1, 1); var rx = 12 + (t*7) % 60; c.fillStyle = '#d8d8e0'; c.fillRect(rx, 15, 10, 5); c.fillStyle = '#ba0c2f'; c.fillRect(rx + 10, 16, 3, 3); c.fillStyle = '#ffb030'; c.fillRect(rx - 4 - (Math.floor(t*10) % 2)*2, 16, 4, 3); c.fillStyle = '#6a9ad0'; c.beginPath(); c.arc(50, 27, 7, 0, 7); c.fill(); }
  else { c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(16, 13, 6 + Math.sin(t*3), 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillRect(34 + Math.sin(t)*3, 9, 16, 6); c.fillRect(38 + Math.sin(t)*3, 6, 9, 4); c.fillStyle = '#3f9a34'; c.fillRect(0, 28, 64, 8); c.fillStyle = '#ba0c2f'; c.fillRect(30, 20, 3, 8); }
  tv.tex.needsUpdate = true;
}
function tvToggle(th){
  var rec = th.rec, tv = rec.tv;
  if(!tv){ var cv = document.createElement('canvas'); cv.width = 64; cv.height = 36; tv = rec.tv = {ctx:cv.getContext('2d'), tex:new T.CanvasTexture(cv), time:0, show:0, on:false, acc:0}; tv.tex.magFilter = T.NearestFilter; tv.mesh = plane(rec, 0, .95, -.2, 1.3, .7, new T.MeshBasicMaterial({map:tv.tex})); tv.mesh.visible = false; TH.on.push(function(dt){ if(!tv.on) return; tv.time += dt; tv.acc += dt; if(tv.acc > .1){ tv.acc = 0; tvDraw(tv); } }); }
  tv.on = !tv.on; tv.mesh.visible = tv.on; snd(tv.on ? 'tvon' : 'tvoff');
  if(tv.on){ tv.show = (tv.show + 1 + Math.floor(Math.random()*3)) % SHOWS.length; tvDraw(tv); say('On TV: ' + SHOWS[tv.show] + '.'); if(tv.show === 1) E.snd(function(){ noise(1.2, .07, 2400); tone(660, .2, 'square', .04, 0, .5); }); else tune(tv.show, 'square'); }
  else say('TV off.');
}
function glowToggle(th, mk, onSay, offSay){ var rec = th.rec; if(!rec.glow){ rec.glow = mk(rec); rec.glow.visible = false; } rec.glow.visible = !rec.glow.visible; snd('sw'); say(rec.glow.visible ? onSay : offSay, 1500); return rec.glow.visible; }

// ---------- the things in the house ----------
// each: l = word on the button (or a function), go = what happens, lo = only when nothing better is in reach
var BOOKS = ['The Dragon Who Loved Pancakes', 'A Field Guide to Backyard Bugs', 'The Mystery of the Missing Mitten', 'Robots Need Naps Too', 'One Hundred Jokes About Cheese', 'The Littlest Lighthouse', 'How To Build a Blanket Fort'];
var SNACKS = ['an apple', 'a cheese stick', 'cold pizza', 'a cup of yogurt', 'grapes', 'leftover pancakes', 'a pickle'];
var MEALS = ['Pancakes', 'Grilled cheese', 'Spaghetti', 'Chicken noodle soup', 'Tacos', 'Scrambled eggs'];
var ITEM = {
  couch:{l:'Sit', go:function(th){ var d = (pl.x - th.rec.x)*Math.cos(yawOf(th.rec)) - (pl.z - th.rec.z)*Math.sin(yawOf(th.rec)); sitOn(th.rec, d < 0 ? -.45 : .45, .52); snd('zip'); say('Comfy!', 1200); }},
  armchair:{l:'Sit', go:function(th){ sitOn(th.rec, 0, .52); snd('zip'); say('The best seat in the house.', 1500); }},
  chair:{l:'Sit', go:function(th){ sitOn(th.rec, 0, .5, 0); snd('creak'); }},
  tv:{l:function(th){ return th.rec.tv && th.rec.tv.on ? 'TV off' : 'TV on'; }, go:tvToggle},
  coffee:{l:'Look', go:function(th){ var p = at(th.rec, 0, .48, 0); fx(p.x, p.y, p.z, 5, 0xf2c400, .6, .6); snd('page'); say(pick(['A puzzle with one piece missing.', 'Somebody left a cup here. Coaster!', 'The board game from last night is still out.'])); }},
  table:{l:function(th){ return th.rec.set ? 'Clear table' : 'Set table'; }, go:function(th){ var rec = th.rec;
    if(!rec.plates){ rec.plates = addMesh(G.one(function(b){ [[-.55, -.2], [.55, -.2], [-.55, .2], [.55, .2]].forEach(function(q){ var p = at(rec, q[0], .79, q[1]); b.cyl('plain', 0xffffff, p.x, p.y, p.z, .16, .12, .03, 12); b.cyl('plain', 0x7ab8e0, p.x + .22, p.y + .05, p.z, .05, .04, .12, 8); }); var c = at(rec, 0, .82, 0); b.cyl('plain', 0xf2c400, c.x, c.y, c.z, .14, .1, .1, 10); })); rec.plates.visible = false; }
    rec.set = !rec.set; rec.plates.visible = rec.set; snd(rec.set ? 'pop' : 'drop'); if(rec.set) E.snd(function(){ tone(1400, .05, 'sine', .08, 0, .1); tone(1700, .05, 'sine', .08, 0, .2); }); say(rec.set ? 'The table is set for dinner.' : 'All cleared away.', 1600); }},
  bed:{l:'Nap', go:function(th){ nap(th.rec, 0); }},
  kidbed:{l:'Nap', go:function(th){ nap(th.rec, 0); }},
  dresser:{l:'Open', go:function(th){ var p = at(th.rec, 0, .8, .25); busy(th.rec, 1.6, 'Close', null, function(){ snd('shut'); }); snd('door'); fx(p.x, p.y, p.z, 8, pick([0xba0c2f, 0x3a8ae0, 0xf2c400]), .8, 1.4); say(pick(['Socks, socks, more socks...', 'Found the lucky game day shirt!', 'Everything folded. Mostly.'])); }},
  shelf:{l:'Read', go:function(th){ var b = pick(BOOKS); snd('page'); say(nm() + ' reads \u201C' + b + '\u201D.', 3200); busy(th.rec, 4, 'Stop reading', function(dt, a){ if(Math.floor(a.time/1.3) !== Math.floor((a.time - dt)/1.3)) snd('page'); }, function(q){ if(!q) say('Good book!', 1200); }); }},
  fridge:{l:'Fridge', go:function(th){ var p = at(th.rec, 0, 1.1, .45); snd('door'); fx(p.x, p.y, p.z, 10, 0xdff2ff, .7, .5); busy(th.rec, 1.8, 'Close', null, function(){ snd('munch'); say(nm() + ' grabs ' + pick(SNACKS) + '. Yum!'); }); }},
  stove:{l:'Cook', go:function(th){ var rec = th.rec, m = pick(MEALS); snd('sizzle'); say('Cooking ' + m.toLowerCase() + '...', 2000); busy(rec, 3.4, 'Stop', function(dt, a){ if(Math.random() < dt*14){ var p = at(rec, (Math.random() - .5)*.5, 1, -.1); fx(p.x, p.y, p.z, 1, 0xffffff, .3, 1.6); } if(Math.floor(a.time/1.3) !== Math.floor((a.time - dt)/1.3)) snd('sizzle'); }, function(q){ if(!q){ E.sfx('ding'); say(m + ' is ready. It smells great!'); } }); }},
  sink:{l:'Wash', go:function(th){ wash(th.rec, 1.02, 'Dishes done. Squeaky clean!'); }},
  vanity:{l:'Wash', go:function(th){ wash(th.rec, .98, 'Clean hands, bright smile.'); }},
  counter:{l:'Snack', go:function(th){ var p = at(th.rec, 0, 1, -.1); snd('pop'); fx(p.x, p.y, p.z, 6, 0xf2c400, .5, 1); busy(th.rec, 1.6, 'Stop', null, function(q){ if(!q){ snd('munch'); say(pick(['A peanut butter sandwich, cut in triangles.', 'Crackers and cheese. Classic.', 'One cookie. Okay, two.'])); } }); }},
  toilet:{l:'Flush', go:function(th){ var p = at(th.rec, 0, .5, .02); snd('flush'); fx(p.x, p.y, p.z, 12, 0x9fd8f0, .5, .4); say('Whoosh!', 1100); }},
  tub:{l:'Bath', go:function(th){ var rec = th.rec, p = at(rec, .2, .2, 0); snd('splash'); TH.start({pose:'sit', label:'Get out', x:p.x, y:p.y - pl.P.hip + .1, z:p.z, yaw:yawOf(rec) + Math.PI/2, tick:function(dt, a){ if(Math.random() < dt*9){ var q = at(rec, (Math.random() - .5)*1.5, .62, (Math.random() - .5)*.5); fx(q.x, q.y, q.z, 1, 0xffffff, .25, .9); } if(Math.floor(a.time/2.4) !== Math.floor((a.time - dt)/2.4)) snd('water'); }, end:function(){ snd('splash'); say('All clean!', 1300); }}); say('Bubble bath!', 1300); }},
  desk:{l:function(th){ return th.rec.glow && th.rec.glow.visible ? 'Log off' : 'Computer'; }, go:function(th){ var on = glowToggle(th, function(rec){ return plane(rec, -.2, 1, -.225, .56, .36, basic(0x6fc0ff)); }, pick(['Homework first. Then one game.', 'Checking the score of the big game...', 'Writing a letter to Grandma.']), 'Computer off.'); if(on){ snd('keys'); busy(th.rec, 2.2, 'Stop', function(dt, a){ if(Math.floor(a.time/.8) !== Math.floor((a.time - dt)/.8)) snd('keys'); }); } }},
  lamp:{l:function(th){ return th.rec.glow && th.rec.glow.visible ? 'Lamp off' : 'Lamp on'; }, go:function(th){ glowToggle(th, function(rec){ var g = new T.Group(), p = at(rec, 0, 1.45, 0), a = new T.Mesh(new T.SphereGeometry(.24*rec.sx, 10, 8), basic(0xfff2a8)), h = new T.Mesh(new T.SphereGeometry(.75, 12, 8), basic(0xffe680, .22)); a.position.set(p.x, p.y, p.z); h.position.copy(a.position); g.add(a); g.add(h); return addMesh(g); }, 'Click. Cozy light.', 'Click. Lamp off.'); }},
  plant:{l:'Water', go:function(th){ var rec = th.rec, p = at(rec, 0, .9, 0); snd('water'); fx(p.x, p.y + .5, p.z, 10, 0x7ac8ff, .4, -.6); busy(rec, 1.5, 'Stop', null, function(q){ if(!q){ E.sfx('grow'); fx(p.x, p.y, p.z, 8, 0x55d048, .7, 1.2); say('The plant perks right up.', 1600); } }); }},
  rug:{l:'Rug', lo:1, go:function(th){ fx(pl.x, pl.y + .1, pl.z, 6, 0xf0e0c0, .8, .5); snd('zip'); say(pick(['So soft on the toes!', 'Perfect spot for a board game.', 'No shoes on the rug!']), 1600); TH.start({pose:'cheer', label:'Stop', t:1}); }},
  washer:{l:'Laundry', go:function(th){ var rec = th.rec, p = at(rec, 0, .5, .3); snd('rumble'); say('In go the muddy socks...', 1600); busy(rec, 2.6, 'Stop', function(dt){ if(Math.random() < dt*8) fx(p.x + (Math.random() - .5)*.4, p.y + Math.random()*.3, p.z, 1, 0xdff2ff, .3, .6); }, function(q){ if(!q){ E.sfx('ding'); say('Fresh and clean!', 1400); } }); }},
  piano:{l:'Play', go:function(th){ var rec = th.rec, k = Math.floor(Math.random()*TUNES.length), n = TUNES[k].length; tune(k); sitOn(rec, 0, .32, .55, 'Stop', function(dt, a){ if(Math.random() < dt*5){ var p = at(rec, (Math.random() - .5)*1.2, 1.3, 0); fx(p.x, p.y, p.z, 1, pick([0xba0c2f, 0x3a8ae0, 0xf2c400, 0x8a4ab0]), .3, 1.4); } if(a.time > n*.21 + .5){ a.time = 0; k++; n = TUNES[k % TUNES.length].length; tune(k); } }); pl.act.yaw = yawOf(rec) + Math.PI; say(nm() + ' plays a tune.', 1500); }},
  toybox:{l:'Play', go:function(th){ var p = at(th.rec, 0, .7, 0); snd('squeak'); [0xba0c2f, 0x3a8ae0, 0xf2c400, 0x4aa04a].forEach(function(c){ fx(p.x, p.y, p.z, 4, c, 1.4, 2.6); }); TH.start({pose:'cheer', label:'Stop', t:1.6}); face(th.rec); say(pick(['A robot, a dinosaur and three race cars!', 'Blocks everywhere. Worth it.', 'The teddy bear wants a tea party.'])); }},
  stairs:null
};
function nap(rec){
  var p = at(rec, 0, .62, 0), an = yawOf(rec), h = pl.P.h, off = h*.5 - .15;
  TH.start({pose:'lie', label:'Wake up', x:p.x, y:p.y, z:p.z, yaw:an, px:p.x + Math.sin(an)*off, py:p.y + .1, pz:p.z + Math.cos(an)*off, tick:function(dt, a){ if(Math.floor(a.time/2.2) !== Math.floor((a.time - dt)/2.2)){ snd('snore'); fx(p.x - Math.sin(an)*.6, p.y + .7, p.z - Math.cos(an)*.6, 3, 0xcfe0ff, .25, 1.1); } }, end:function(q){ if(!q){ E.sfx('good'); say(pick(['What a nice nap!', 'Wide awake and ready to help.', 'Five more minutes? No. Up we get!'])); } }});
  snd('snore'); say('Zzz...', 1400);
}
function wash(rec, y, done){ snd('water'); busy(rec, 2.2, 'Stop', function(dt){ if(Math.random() < dt*16){ var p = at(rec, (Math.random() - .5)*.3, y + .15, -.1); fx(p.x, p.y, p.z, 1, 0x7ac8ff, .2, -.3); } }, function(q){ if(!q){ E.sfx('ding'); say(done, 1500); } }); }

// ---------- doors: they open by themselves when somebody walks up, and can be held open or shut ----------
// Doors. Each leaf hangs on a hinge at one jamb and swings AWAY from whoever walks up. It opens when somebody is close, and only
// closes again when everybody (and the camera's line to the player) is well clear, so it never flutters. A door shut with the button
// stays shut, and is solid, until the player opens it or walks away.
var DOOR_OPEN = 1.5, DOOR_CLEAR = 2.4, DOOR_ANG = 1.45;
function leafFree(d, sgn, ang){   // would the open leaf sit inside furniture or a wall on that side?
  var len = P.S - .32, th = d.base + (d.hz ? sgn : -sgn)*ang, k, x, z, c;
  for(k = .45; k <= 1; k += .275){ x = d.hx + Math.cos(th)*len*k; z = d.hzz - Math.sin(th)*len*k; c = W.collide(x, z, d.y + .1, .06); if(Math.abs(c[0] - x) + Math.abs(c[1] - z) > .01) return false; }
  return true;
}
function mkDoor(d){
  var S = P.S, len = S - .32, h = 2.08*P.SY, m = G.one(function(b){ if(Math.abs(len - 1.18) < .01 && Math.abs(h - 2.496) < .01 && b.bl('rest', 'homedoor', {c:d.col, c2:new THREE.Color(d.col).multiplyScalar(.82).getHex()})) return;   /* the panelled door from models/rest.js */
    b.box('plain', d.col, len/2, h/2, 0, len, h, .06); b.sph('plain', 0xe8c860, len - .14, h*.46, .06, .05); b.sph('plain', 0xe8c860, len - .14, h*.46, -.06, .05); });
  d.hx = d.hz ? d.x - S/2 + .16 : d.x; d.hzz = d.hz ? d.z : d.z - S/2 + .16; m.position.set(d.hx, d.y + .012, d.hzz); d.base = d.hz ? 0 : -Math.PI/2; m.rotation.y = d.base; d.mesh = addMesh(m);
  d.a = 0; d.hold = 0; d.dir = 1; d.ang = DOOR_ANG; d.linger = 0; d.max = null; d.sol.cam = 0; d.sol.soft = false; TH.doors.push(d);
}
function doorLimits(d){ d.max = {}; [1, -1].forEach(function(sg){ var a = 0; [DOOR_ANG, 1.1, .8].some(function(t){ if(leafFree(d, sg, t)){ a = t; return true; } return false; }); d.max[sg] = a; }); }
function mkGarage(d){ var S = P.S, m = G.one(function(b){ if(Math.abs(S - 1.5) < .01){ b.at(0, 0, 0, d.hz ? 0 : Math.PI/2); var ok = b.bl('rest', 'garageseg', null, 0, 0, 0, 1, d.h/2.7, 1); b.at(0, 0, 0, 0); if(ok) return; }
  b.box('plain', 0xf0f0ee, 0, d.h/2, 0, d.hz ? S : .09, d.h, d.hz ? .09 : S); for(var i = 1; i < 4; i++) b.box('plain', 0xc9cdd0, 0, d.h*i/4, 0, d.hz ? S : .13, .045, d.hz ? .13 : S); }); m.position.set(d.x, d.y, d.z); d.mesh = addMesh(m); d.a = 0; d.open = false; d.y0 = d.sol.y0; }
function ease(t){ return t*t*(3 - 2*t); }
// which side of the door (+1 / -1) a point is on, and how far from its middle
function dside(d, x, z){ return (d.hz ? z - d.z : x - d.x) >= 0 ? 1 : -1; }
function doorsStep(dt){
  var i, j, d, n, S = P.S, cam = W.camPos ? W.camPos() : null;
  var leaves = W.camLeaves = [];
  for(i = 0; i < TH.doors.length; i++){ d = TH.doors[i];
    if(!d.max) doorLimits(d);
    var pd = Math.abs(pl.y - d.y) < 1.5 ? Math.hypot(pl.x - d.x, pl.z - d.z) : 99, best = pd, who = pl, was = d.a;
    for(j = 0; j < W.npcs.length; j++){ n = W.npcs[j]; if(Math.abs(n.y - d.y) > 1.5) continue; var nd = Math.hypot(n.x - d.x, n.z - d.z) + .25; if(nd < best){ best = nd; who = n; } }
    // the camera looking through the doorway at the player keeps it open, so the view never gets cut off by a closing door
    var sees = false; if(cam && pd < 9 && !cam.fp && Math.abs(cam.y - d.y - 1.3) < 2.2){ var a0 = d.hz ? cam.z - d.z : cam.x - d.x, a1 = d.hz ? pl.z - d.z : pl.x - d.x; if(a0*a1 < 0){ var t = a0/(a0 - a1), c = d.hz ? cam.x + (pl.x - cam.x)*t - d.x : cam.z + (pl.z - cam.z)*t - d.z; if(Math.abs(c) < S/2 + .1) sees = true; } }
    if(d.hold === -1 && pd > 3.2) d.hold = 0;                                  // a door you shut stays shut until you leave
    var want;
    if(d.hold === -1) want = (who !== pl && best < DOOR_OPEN) ? 1 : 0;          // family still lets itself through
    else if(d.hold === 1){ want = 1; if(pd > 4) d.hold = 0; }
    else if(d.a > 0){ if(best < DOOR_CLEAR || sees) d.linger = .45; else d.linger -= dt; want = d.linger > 0 ? 1 : 0; }
    else want = best < DOOR_OPEN ? 1 : 0;
    if(want && d.a === 0){   // starting to open: swing away from whoever is coming, as far as the room on that side allows
      var sg = dside(d, who.x, who.z), dir = -sg; if(d.max[dir] < .8 && d.max[sg] >= .8) dir = sg; d.dir = dir; d.ang = d.max[dir] || .8; d.linger = .45;
      if(pd < 9) snd('door'); }
    if(want > d.a) d.a = Math.min(1, d.a + dt*3.4); else if(want < d.a){ d.a = Math.max(0, d.a - dt*2.4); if(d.a === 0 && pd < 9) snd('shut'); }
    if(d.a !== was) d.mesh.rotation.y = d.base + (d.hz ? -d.dir : d.dir)*ease(d.a)*d.ang;
    // shut: a wall to people and the camera. Open: nothing to either.
    d.sol.soft = d.a > .12; d.sol.cam = d.a > .12 ? 1 : 0;
    if(d.a > .12 && pd < 9){ var t2 = d.mesh.rotation.y; leaves.push({x:d.hx, z:d.hzz, lx:Math.cos(t2), lz:-Math.sin(t2), len:S - .32, y0:d.y, y1:d.y + 2.08*P.SY}); }
    // never let the leaf fill the picture when the camera is right on top of it
    if(cam && pd < 9){ var th = d.mesh.rotation.y, len = S - .32, lx = Math.cos(th), lz = -Math.sin(th), u = E.clamp((cam.x - d.hx)*lx + (cam.z - d.hzz)*lz, 0, len), q = Math.hypot(cam.x - d.hx - lx*u, cam.z - d.hzz - lz*u); d.mesh.visible = !(d.a > .05 && q < .42 && cam.y > d.y - .2 && cam.y < d.y + 2.7); } else d.mesh.visible = true;
  }
  for(i = 0; i < TH.garages.length; i++){ d = TH.garages[i]; var tg = d.open ? 1 : 0; if(d.a !== tg){ d.a = E.clamp(d.a + (tg > d.a ? 1 : -1)*dt*.9, 0, 1); var e = ease(d.a); d.mesh.scale.y = 1 - e*.93; d.mesh.position.y = d.y + e*d.h*.93; d.sol.y0 = d.a > .75 ? d.y + d.h : d.y0; } }
}

// ---------- things around town ----------
var SHOPLINE = ['Fresh bread and cinnamon rolls. Mmm!', 'Hammers, nails and one very sleepy cat.', 'So many books. That new-page smell!', 'Snip snip. The barber waves hello.', 'Roses, daisies and sunflowers in the window.', 'A toy train is circling the window display.', 'Apples are on sale today.', 'Twelve flavors. Erica can\u2019t pick just one.', '', '', '', 'Dice, cards and board games stacked to the ceiling.'];
var NEIGH = ['\u201CHi there! Lovely day, isn\u2019t it?\u201D', '\u201CCome back for cookies later!\u201D', 'Nobody is home. A dog barks inside.', '\u201CThanks for keeping the town safe!\u201D', '\u201CTell your family hello for us!\u201D'];
function swingAct(th){ var fxd = Math.sin(th.yaw), fzd = Math.cos(th.yaw); snd('creak'); say('Higher! Higher!', 1400);
  TH.start({pose:'sit', label:'Hop off', x:th.x, y:.72 - pl.P.hip, z:th.z, yaw:th.yaw, tick:function(dt, a){ var s = Math.sin(a.time*2.4), d = s*.7; a.px = th.x + fxd*d; a.pz = th.z + fzd*d; a.py = .72 - pl.P.hip + (1 - Math.cos(s*.75))*1.6; pl.P.g.rotation.x = 0; if(Math.floor(a.time/1.31) !== Math.floor((a.time - dt)/1.31)) snd('creak'); }}); }
function local(th, lx, lz){ var c = Math.cos(th.yaw), s = Math.sin(th.yaw); return {x:th.cx + lx*c + lz*s, z:th.cz - lx*s + lz*c}; }
var TOWN = {
  knock:{l:'Knock', go:function(th){ snd('knock'); var s = NEIGH[(Math.floor(th.cx*7 + th.cz*3) + Math.floor(W.time/20)) % NEIGH.length]; setTimeout(function(){ if(/barks/.test(s)) E.sfx('bark'); say(s, 2600); }, 600); }},
  garageN:{l:'Peek', go:function(th){ snd('knock'); say(pick(['A lawn mower, two bikes and a canoe.', 'Somebody is building a go-kart in there!', 'Boxes labeled \u201CHOLIDAY STUFF\u201D to the ceiling.'])); }},
  shop:{l:'Peek in', go:function(th){ E.snd(function(){ tone(1568, .5, 'sine', .14); tone(2093, .6, 'sine', .1, 0, .12); }); var i = E.towns.shopSign(th.c); say(E.arch.SIGNS[i].charAt(0) + E.arch.SIGNS[i].slice(1).toLowerCase() + ': ' + SHOPLINE[i], 3000); }},
  gameshop:{l:'Go in', go:function(){ E.sfx('ding'); if(E.arcade) E.arcade.open(); }},
  planter:{l:'Smell', go:function(th){ fx(th.x, 1, th.z, 8, 0xff8ab0, .6, .9); E.sfx('grow'); say('The flowers smell like summer.', 1700); }},
  lamp:{l:'Lamp', go:function(th){ E.snd(function(){ tone(880, .6, 'sine', .1, 870); }); fx(th.x, 3.7, th.z, 10, 0xfff0b0, .8, .4); say('Ting! A hanging flower basket sways on the lamp post.', 2400); }},
  bench:{l:'Sit', go:function(th){ var q = th.t === 'ballfield' ? {x:th.x, z:th.z, yaw:th.yaw + Math.PI} : {x:th.x, z:th.z - .0, yaw:th.yaw}; TH.start({pose:'sit', label:'Get up', x:q.x, y:.54 - pl.P.hip, z:q.z, yaw:q.yaw}); snd('zip'); say(th.t === 'ballfield' ? 'Best seat at the ball field.' : 'A nice spot to watch Main Street go by.', 2000); }},
  mailbox:{l:'Mail', go:function(th){ snd('mail'); fx(th.x, 1.2, th.z, 6, 0xffffff, .5, 1); say(pick(['Clunk. A postcard is on its way to Grandma.', 'The mail goes out at four o\u2019clock.', 'Erica mails a thank-you note.']), 2400); }},
  hydrant:{l:'Hydrant', go:function(th){ snd('splash'); for(var i = 0; i < 4; i++) fx(th.x, .6, th.z, 8, 0x7ac8ff, 2.4, 3); say(pick(['Whoosh! A quick splash on a hot day.', 'The fire fighters keep this one shiny.']), 2000); }},
  icecream:{l:'Ice cream', go:function(th){ snd('icecream'); fx(th.x, 1.5, th.z, 8, pick([0xffd0e0, 0xc89060, 0xfff6d8]), .6, 1.2); setTimeout(function(){ snd('slurp'); say(nm() + ' gets a scoop of ' + pick(['strawberry', 'chocolate', 'vanilla', 'mint chip', 'buckeye fudge']) + '. Yum!', 2600); }, 1400); TH.start({pose:'cheer', label:'Stop', t:1.4}); }},
  diner:{l:'Order', go:function(th){ E.snd(function(){ tone(1568, .4, 'sine', .14); }); say('\u201COrder up!\u201D', 1200); setTimeout(function(){ snd('slurp'); say(pick(['One chocolate milkshake with two straws.', 'A grilled cheese and a pickle. Perfect.', 'Pie of the day: cherry!']), 2600); }, 1300); }},
  bell:{l:'Ring bell', go:function(th){ snd('bell'); fx(th.cx, 12, th.cz + 0, 14, 0xf2c400, 3, 1); say('Bong... bong... bong. The whole town can hear it.', 2800); }},
  schoolbell:{l:'Ring bell', go:function(th){ snd('sbell'); say(pick(['Brrrring! Recess!', 'Brrrring! Class is starting.']), 1800); }},
  flag:{l:'Flag', go:function(th){ TH.start({pose:'wave', label:'Stop', t:1.8}); pl.yaw = Math.atan2(th.x - pl.x, th.z - pl.z); snd('rustle'); fx(th.x, 9, th.z, 8, 0xffffff, 1.2, .5); say('The flag snaps in the breeze.', 1800); }},
  library:{l:'Library', go:function(th){ snd('page'); say('Shhh. ' + nm() + ' borrows \u201C' + pick(BOOKS) + '\u201D.', 3000); }},
  siren:{l:'Siren', go:function(th){ snd('siren'); fx(th.x, 3, th.z, 12, 0xff3030, 2, 1); say('Wee-ooo! The fire fighters wave from inside.', 2600); }},
  elevator:{l:'Look up', go:function(th){ snd('rumble'); fx(th.x, 3, th.z, 10, 0xf2d480, 1.6, .4); say('Corn is pouring into the bins. That is a LOT of corn.', 2600); }},
  tower:{l:'Knock', go:function(th){ snd('bong'); say(pick(['Booong. Sounds full!', 'Booong. That is the whole town\u2019s water up there.']), 2200); }},
  barn:{l:'Peek in', go:function(th){ snd('creak'); setTimeout(function(){ snd('moo'); fx(th.x, 1.5, th.z, 6, 0xf2d480, 1, .6); say(pick(['Moo! The cows say hello.', 'Hay bales, a tractor seat and three sleepy cows.']), 2400); }, 500); }},
  silo:{l:'Knock', go:function(th){ snd('bong'); say('Full to the top with feed.', 1700); }},
  picnic:{l:'Sit', go:function(th){ TH.start({pose:'sit', label:'Get up', x:th.x, y:.5 - pl.P.hip, z:th.z, yaw:th.yaw + Math.PI}); snd('zip'); say('Picnic time! Who brought the potato salad?', 2200); }},
  swing:{l:'Swing', go:swingAct},
  slide:{l:'Slide', go:function(th){ var a = local(th, 3.5, -1.5), b = local(th, 3.5, 1.9); snd('whee'); say('Wheee!', 1100); TH.start({pose:'sit', label:'Hop off', lock:1, keep:1, x:a.x, y:1.7, z:a.z, yaw:th.yaw, t:1.5, tick:function(dt, q){ var k = Math.min(1, q.time/1.3); k = k*k; q.px = a.x + (b.x - a.x)*k; q.pz = a.z + (b.z - a.z)*k; q.py = 1.75 - pl.P.hip*.6 - 1.45*k; pl.x = q.px; pl.z = q.pz; }, end:function(){ var p = W.freeSpot(pl.x, pl.z, .4); pl.x = p.x; pl.z = p.z; pl.y = 0; E.sfx('drop'); }}); }},
  spinner:{l:'Spin', go:function(th){ snd('whee'); say('Round and round!', 1300); TH.start({pose:'sit', label:'Hop off', x:th.x, y:.42 - pl.P.hip, z:th.z, yaw:0, tick:function(dt, q){ var an = q.time*3; q.px = th.x + Math.sin(an)*1; q.pz = th.z + Math.cos(an)*1; q.yaw = an + Math.PI/2; if(Math.floor(q.time/2) !== Math.floor((q.time - dt)/2)) snd('creak'); }, end:function(q){ if(!q) say('Whoa... dizzy!', 1300); }}); }},
  bat:{l:'Bat', go:function(th){ pl.yaw = th.yaw + Math.PI; TH.start({pose:'use', label:'Stop', t:.9, end:function(){ }}); setTimeout(function(){ snd('crack'); var f = local(th, 0, 6); for(var i = 0; i < 5; i++) fx(th.x + (f.x - th.x)*i/4, 1.2 + i*1.1, th.z + (f.z - th.z)*i/4, 2, 0xffffff, .2, .3); say(pick(['Crack! It\u2019s going, going... gone!', 'A line drive up the middle!', 'Foul ball. Try again!']), 2200); }, 350); }},
  pitch:{l:'Pitch', go:function(th){ pl.yaw = th.yaw; TH.start({pose:'wave', label:'Stop', t:.8}); snd('zip'); var f = local(th, 0, 12); for(var i = 0; i < 6; i++) fx(th.x + (f.x - th.x)*i/5, 1.3, th.z + (f.z - th.z)*i/5, 1, 0xffffff, .1, .1); setTimeout(function(){ snd('pop'); say(pick(['Strike one!', 'Right down the middle!', 'Ball. Just a bit outside.']), 1600); }, 450); }},
  flowers:{l:'Smell', go:function(th){ fx(pl.x, .9, pl.z, 10, pick([0xff6a9a, 0xffd23a, 0x9a6ae0]), 1, .8); E.sfx('grow'); snd('chirp'); say(pick(['A bee buzzes by. Bzzz.', 'The tulips are Erica\u2019s favorite.', 'It smells like spring.']), 2000); }},
  tree:{l:'Shake', go:function(th){ snd('rustle'); for(var i = 0; i < 3; i++) fx(th.x, 3.6, th.z, 8, i ? 0x4aa83a : 0x8ac850, 2.2, -.4); setTimeout(function(){ if(Math.random() < .5){ snd('chirp'); say('A bird flutters out and scolds you.', 2000); } else say(pick(['Leaves rain down.', 'An acorn bonks you on the head. Bonk!', 'A squirrel chatters up in the branches.']), 2000); }, 500); }},
  pine:{l:'Shake', go:function(th){ snd('rustle'); fx(th.x, 3, th.z, 14, 0x2f7a3a, 1.8, -.4); say(pick(['It smells like a holiday morning.', 'A pine cone drops at your feet.']), 2000); }},
  dock:{l:'Splash', go:function(th){ snd('splash'); var p = local(th, 2.6, -2); for(var i = 0; i < 4; i++) fx(p.x, .1, p.z, 8, 0x9fd8f0, 2, 3.4); TH.start({pose:'cheer', label:'Stop', t:1.2}); say(pick(['Cannonball! ...of a pebble.', 'The water is perfect today.', 'A fish jumps way out there.']), 2000); }},
  // by the house
  door:{l:function(th){ return th.d.a > .5 ? 'Close door' : 'Open door'; }, go:function(th){ var d = th.d; d.hold = d.a > .5 ? -1 : 1; }},
  garage:{l:function(th){ return th.d.open ? 'Close garage' : 'Open garage'; }, go:function(th){ var o = !th.d.open; TH.garages.forEach(function(g){ g.open = o; }); snd('garage'); say(o ? 'The garage door rumbles up.' : 'The garage door rolls down.', 1600); }},
  window:{l:'Window', lo:1, go:function(th){ snd('chirp'); say(pick(['Birds are singing outside.', 'A neighbor waves from the sidewalk.', 'The yard looks nice from here.', 'Clouds shaped like a rabbit. And a tractor.']), 2000); }},
  homemail:{l:'Mail', go:function(th){ snd('mail'); var got = Math.floor(W.time/45) !== th.last; th.last = Math.floor(W.time/45); fx(th.x, 1.2, th.z, 6, 0xffffff, .5, 1); say(got ? pick(['A postcard from Grandma!', 'A letter from Uncle Courtnee: \u201CNew game at the shop. Come play!\u201D', 'A seed catalog and a pizza coupon.', 'A birthday card with a heart sticker.']) : 'Empty. The mail comes again soon.', 2600); }},
  bowl:{l:'Fill bowl', go:function(th){ snd('pop'); fx(th.x, .25, th.z, 6, 0xc89060, .3, .5); setTimeout(function(){ E.sfx('meow'); say('Toby is going to be one happy old cat.', 2000); }, 500); }},
  honk:{l:'Honk', lo:1, go:function(th){ snd('horn'); }}
};
TH.TOWN = TOWN; TH.ITEM = ITEM;

// ---------- building the list when a place loads ----------
TH.clear = function(){ W.camLeaves = []; TH.meshes.forEach(function(m){ m.traverse(function(c){ if(c.geometry) c.geometry.dispose(); if(c.material && c.material.map) c.material.map.dispose(); }); if(m.parent) m.parent.remove(m); }); TH.meshes = []; TH.list = []; TH.doors = []; TH.garages = []; TH.on = []; pl.act = null; };
TH.garages = [];
TH.build = function(){
  TH.clear(); var H = W.home, L = TH.list;
  H.all.forEach(function(rec){ var d = ITEM[rec.t]; if(!d) return; rec.tv = null; rec.glow = null; rec.plates = null; rec.set = false; L.push({x:rec.x, y:rec.y, z:rec.z, hx:rec.hx, hz:rec.hz, r:.8, def:d, rec:rec, k:rec.t}); });
  H.dyn.forEach(function(d){ if(d.k === 'door'){ mkDoor(d); L.push({x:d.x, y:d.y, z:d.z, r:1.25, def:TOWN.door, d:d, k:'door', lo:1}); } else if(d.k === 'garage'){ mkGarage(d); TH.garages.push(d); L.push({x:d.x, y:d.y, z:d.z, r:1.6, def:TOWN.garage, d:d, k:'garage'}); } else if(d.k === 'window') L.push({x:d.x, y:d.y, z:d.z, r:1.05, def:TOWN.window, k:'window', lo:1}); });
  // a mailbox, and Toby the cat's food and water bowls by the front door
  if(!H.empty){ var dx = H.door.x - H.door.ix, dz = H.door.z - H.door.iz, l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    var mp = W.freeSpot(H.door.x + dx*3.2 - dz*2.2, H.door.z + dz*3.2 + dx*2.2, .4), bp = {x:H.door.x + dx*.9 + dz*1.5, z:H.door.z + dz*.9 - dx*1.5};
    var by = W.groundAt(bp.x, bp.z, .3), by2 = W.groundAt(bp.x + .5, bp.z, .3);   // the bowls sit on the porch deck when there is one
    W.solidify(addMesh(G.one(function(b){ if(b.bl('town', 'homemail', null, mp.x, 0, mp.z)) return; b.box('plain', 0x7a5230, mp.x, .55, mp.z, .1, 1.1, .1); b.box('plain', 0x2f5aa8, mp.x, 1.2, mp.z, .3, .26, .5); b.box('plain', 0xba0c2f, mp.x + .17, 1.32, mp.z + .1, .03, .22, .1); })));   // the mailbox is solid
    addMesh(G.one(function(b){ if(b.bl('town', 'bowl', {c:0x3a8ae0, food:0xc89060}, bp.x, by, bp.z) && b.bl('town', 'bowl', {c:0xd03030, food:0x7ac8ff}, bp.x + .5, by2, bp.z)) return; b.cyl('plain', 0x3a8ae0, bp.x, by + .06, bp.z, .2, .24, .12, 10); b.cyl('plain', 0xc89060, bp.x, by + .12, bp.z, .16, .16, .03, 10); b.cyl('plain', 0xd03030, bp.x + .5, by2 + .06, bp.z, .2, .24, .12, 10); b.cyl('plain', 0x7ac8ff, bp.x + .5, by2 + .12, bp.z, .16, .16, .03, 10); }));
    L.push({x:mp.x, y:0, z:mp.z, r:1.1, def:TOWN.homemail, k:'homemail'}); L.push({x:bp.x + .25, y:0, z:bp.z, r:1, def:TOWN.bowl, k:'bowl'}); }
  if(!W.walkMode){
    (W.T.things || []).forEach(function(t){ var k = t.k; if(k === 'shop' && W.gameShop && Math.abs(t.cx - W.gameShop.x) < .5 && Math.abs(t.cz - W.gameShop.z) < .5) k = 'gameshop'; var d = TOWN[k]; if(!d) return; t.def = d; t.kind = k; L.push(t); });
    if(W.gameShop && !L.some(function(t){ return t.kind === 'gameshop'; })) L.push({x:W.gameShop.x, y:0, z:W.gameShop.z + .9, r:1.9, def:TOWN.gameshop, k:'gameshop', kind:'gameshop'});
  }
};
// the thing in reach, if any: {label, fn, d}
TH.near = function(){
  var best = null, bd = 1e9, i, t, d;
  for(i = 0; i < TH.list.length; i++){ t = TH.list[i]; if(Math.abs(t.y - pl.y) > 1.6) continue;
    if(t.hx){ var dx = Math.max(Math.abs(pl.x - t.x) - t.hx, 0), dz = Math.max(Math.abs(pl.z - t.z) - t.hz, 0); d = Math.hypot(dx, dz); if(d > t.r) continue; d += Math.hypot(pl.x - t.x, pl.z - t.z)*.05; }
    else { d = Math.hypot(pl.x - t.x, pl.z - t.z); if(d > t.r + .35) continue; }
    if(t.lo || t.def.lo) d += 4; if(d < bd){ bd = d; best = t; } }
  if(!best) return null; var th = best, def = th.def;
  return {label:typeof def.l === 'function' ? def.l(th) : def.l, d:bd, th:th, fn:function(){ TH.used[th.k || th.kind] = (TH.used[th.k || th.kind] || 0) + 1; def.go(th); }};
};
TH.used = {};
TH.update = function(dt){ doorsStep(dt); for(var i = 0; i < TH.on.length; i++) TH.on[i](dt); };
})();

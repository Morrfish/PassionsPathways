// JACOB: HELP DESK HERO - fix the broken gear, combine it into gadgets, defend the server room. An original game for Babcock Branches.
(function(){
'use strict';
var cv = $('c'), g = cv.getContext('2d'), W = 960, H = 560;
var FONT = '"Trebuchet MS", system-ui, sans-serif', INK = '#16203a';
function $(id){ return document.getElementById(id); }

// ---------- art (only names listed in window.JACOB_ART are requested; everything has a code-drawn fallback) ----------
// Sheets: gear-broken and gear-fixed 5x3 in DEVI order, gadgets and gadgets-mega 4x2 in GADI order (8th cell of gadgets = empty pad),
// aliens 4x2 (blip, zoomer, clunk, floater, splitter, mini, glitch, poof), boss-1/2/3, parts 4x2 (stick, fan, chip, battery, plug, socket, bug, folder),
// icons 4x2 (bolt, heart, wrench, bulb, book, reboot, star, padlock), plane (cut from fx.png), base,
// jacob-idle (stand, tablet, puzzled, idea) / jacob-work (screwdriver, cable, laptop, done) / jacob-cheer (fist, arms up, throw, duck) / faces (happy, thinking, surprised, proud) 2x2,
// portrait, win, oops, story-intro, story-end, logo, bg-bench, bg-office, bg-datacenter, bg-rooftop.
var img = {};
(window.JACOB_ART || []).forEach(function(n){ var i = new Image(); i.onload = function(){ img[n] = i; if(n === 'logo') logoArt(); if(n === 'portrait' && $('tp')){ $('tp').src = i.src; $('tp').hidden = false; } }; i.src = 'sprites/' + n + '.webp?v=4'; });
function logoArt(){ var h = $('logo'); h.className = 'logo'; h.innerHTML = ''; var l = img.logo.cloneNode(); l.alt = 'Jacob: Help Desk Hero'; h.appendChild(l); }
function cell(name, i, cols, rows, x, y, w, h){
  var im = img[name]; if(!im) return false;
  var cw = im.width/cols, ch = im.height/rows;
  g.drawImage(im, (i % cols)*cw, Math.floor(i/cols)*ch, cw, ch, x, y, w, h); return true;
}
// a whole picture, w wide, keeping its shape, centred on x,y
function pic(name, x, y, w){ var im = img[name]; if(!im) return false; var h = w*im.height/im.width; g.drawImage(im, x - w/2, y - h/2, w, h); return true; }

// ---------- sound ----------
var AC;
function beep(f, d, type, vol, slide){
  try{
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    var o = AC.createOscillator(), a = AC.createGain();
    o.type = type || 'square'; o.frequency.value = f; if(slide) o.frequency.exponentialRampToValueAtTime(slide, AC.currentTime + d);
    a.gain.value = vol || .04; a.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d);
    o.connect(a); a.connect(AC.destination); o.start(); o.stop(AC.currentTime + d);
  }catch(e){}
}
function good(){ beep(520, .12, 'square', .04, 900); }
function bad(){ beep(200, .2, 'sawtooth', .04, 110); }

// ---------- gear, gadgets, aliens, maps, levels ----------
// p = which repair puzzle the thing needs
var DEV = {
  router:{n:'Router', p:'cables', c:'#3aa0ff'}, microwave:{n:'Microwave', p:'reseat', c:'#c9c9d6'}, printer:{n:'Printer', p:'cables', c:'#e8e2d0'},
  fan:{n:'Desk Fan', p:'reseat', c:'#7fd1c8'}, speaker:{n:'Speaker', p:'reboot', c:'#59607f'}, ups:{n:'Battery Pack', p:'reseat', c:'#4fa35f'},
  projector:{n:'Projector', p:'virus', c:'#b0b6c8'}, laptop:{n:'Laptop', p:'virus', c:'#8a94b8'}, drone:{n:'Toy Drone', p:'reseat', c:'#ff8a3a'},
  webcam:{n:'Webcam', p:'cables', c:'#6a7090'}, server:{n:'Server', p:'reboot', c:'#3d4566'}, heater:{n:'Space Heater', p:'cables', c:'#e0553a'},
  dish:{n:'Satellite Dish', p:'reboot', c:'#d8dce8'}, strip:{n:'Power Strip', p:'cables', c:'#f0f0f0'}, pc:{n:'PC Tower', p:'virus', c:'#39405c'}
};
var DEVI = Object.keys(DEV);
var GAD = {
  blaster:{n:'Paper Blaster', a:'printer', b:'fan', col:'#ffd84a', range:150, rate:.4, dmg:4.5, d:'Fires paper planes very fast.'},
  jammer:{n:'Signal Jammer', a:'router', b:'microwave', col:'#58c8ff', range:135, rate:0, dmg:2, d:'Slows every alien near it.'},
  bass:{n:'Bass Cannon', a:'speaker', b:'ups', col:'#ff8a3a', range:115, rate:1.5, dmg:12, d:'Booms everything close by at once.'},
  laser:{n:'Laser Pointer', a:'projector', b:'laptop', col:'#ff4a6a', range:190, rate:0, dmg:13, d:'A steady beam that melts tough aliens.'},
  guard:{n:'Guard Drone', a:'drone', b:'webcam', col:'#8be36a', range:9999, rate:.75, dmg:5, d:'Flies about and can hit aliens anywhere.'},
  firewall:{n:'Firewall', a:'server', b:'heater', col:'#ff6a2a', range:105, rate:0, dmg:7, d:'Leaves aliens near it sizzling.'},
  chain:{n:'Tesla Dish', a:'dish', b:'strip', col:'#b48cff', range:160, rate:1.1, dmg:7.5, d:'Lightning that jumps between aliens.'}
};
var GADI = Object.keys(GAD);
var AL = {
  blip:{n:'Blip', hp:20, sp:46, r:17, b:2, c:'#6fdc5a'}, zoomer:{n:'Zoomer', hp:11, sp:100, r:13, b:2, c:'#ffd23a'},
  clunk:{n:'Clunk', hp:95, sp:27, r:22, b:5, c:'#9aa1b8', armor:3, dmg:2}, floater:{n:'Floater', hp:20, sp:58, r:16, b:3, c:'#c58cff', fly:1},
  splitter:{n:'Splitter', hp:42, sp:40, r:20, b:3, c:'#ff8ad0', split:1}, mini:{n:'Mini', hp:10, sp:72, r:10, b:1, c:'#ffb0e0'},
  glitch:{n:'Glitch', hp:34, sp:40, r:17, b:4, c:'#3ae0d0', hack:1},
  boss1:{n:'The Scout Saucer', hp:420, sp:13, r:44, b:30, c:'#b9c2d8', boss:1, dmg:10}, boss2:{n:'The EMP Cruiser', hp:900, sp:12, r:48, b:40, c:'#a06be0', boss:2, dmg:10},
  boss3:{n:'The Mothership', hp:1500, sp:11, r:54, b:60, c:'#e8b83a', boss:3, dmg:10}
};
var ALI = ['blip', 'zoomer', 'clunk', 'floater', 'splitter', 'mini', 'glitch'];
var MAPS = [
  {bg:'bg-office', dim:.12, lane:'rgba(246,236,208,.82)', a:'#cdd6e4', b:'#bcc7d8', road:'#f1e6c8', path:[[990,140],[700,140],[700,330],[420,330],[420,150],[200,150],[200,300],[100,300]], pads:[[790,228],[610,236],[640,412],[480,412],[320,245],[125,212]]},
  {bg:'bg-datacenter', dim:.5, lane:'rgba(150,170,225,.8)', a:'#2b3550', b:'#222b42', road:'#56628a', path:[[990,400],[760,400],[760,120],[540,120],[540,400],[320,400],[320,180],[100,180]], pads:[[870,300],[650,200],[650,330],[430,200],[430,330],[215,290]]},
  {bg:'bg-rooftop', dim:.34, lane:'rgba(188,180,214,.8)', a:'#5a5068', b:'#4d445a', road:'#8f86a0', path:[[990,260],[820,260],[820,110],[600,110],[600,400],[380,400],[380,230],[220,230],[220,380],[100,380]], pads:[[905,180],[710,200],[700,330],[490,290],[300,320],[300,150]]}
];
MAPS.forEach(function(m){
  m.seg = []; m.len = 0;
  for(var i = 1; i < m.path.length; i++){ var a = m.path[i - 1], b = m.path[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); m.seg.push({a:a, b:b, l:l, d:m.len}); m.len += l; }
  m.end = m.path[m.path.length - 1];
});
function at(m, d){
  if(d <= 0) return {x:m.path[0][0], y:m.path[0][1]};
  for(var i = 0; i < m.seg.length; i++){ var s = m.seg[i]; if(d <= s.d + s.l){ var k = (d - s.d)/s.l; return {x:s.a[0] + (s.b[0] - s.a[0])*k, y:s.a[1] + (s.b[1] - s.a[1])*k}; } }
  return {x:m.end[0], y:m.end[1]};
}
// waves: each wave is a list of groups [alien, how many, seconds apart, seconds before the first]
var LEVELS = [
  {name:'Monday Morning', map:0, dev:['printer','fan'], tip:'Put the Paper Blaster on a round pad, then tap aliens to throw wrenches!',
    waves:[[['blip',5,1.7,0]], [['blip',7,1.3,0]]]},
  {name:'Signal Trouble', map:0, dev:['printer','fan','router','microwave'], tip:'A Signal Jammer slows aliens down. Put it where the Blaster can reach them.',
    waves:[[['blip',7,1.2,0]], [['blip',6,1,0],['zoomer',3,1.2,3]], [['blip',9,.8,0]]]},
  {name:'Turn It Up', map:0, dev:['speaker','ups','printer','fan'], tip:'Zoomers are quick! The Bass Cannon booms a whole crowd at once.',
    waves:[[['zoomer',6,.8,0]], [['blip',8,.8,0],['zoomer',5,.7,4]], [['zoomer',8,.5,0],['blip',6,.8,2]]]},
  {name:'The Scout Saucer', map:0, dev:['printer','fan','router','microwave','speaker','ups'], tip:'A boss saucer! It drops Blips as it goes. Keep tapping it!', boss:1,
    waves:[[['blip',8,.9,0],['zoomer',4,.8,3]], [['boss1',1,1,0],['blip',6,2.5,6]]]},
  {name:'Server Farm', map:1, dev:['projector','laptop','printer','fan','pc'], tip:'Clunks wear armour. A Laser Pointer burns straight through it.',
    waves:[[['blip',8,.8,0],['clunk',2,3,3]], [['clunk',3,2.5,0],['zoomer',6,.6,4]], [['clunk',4,2,0],['blip',10,.7,1]]]},
  {name:'Eyes in the Sky', map:1, dev:['drone','webcam','router','microwave','speaker','ups'], tip:'Floaters fly straight across! The Guard Drone can hit them anywhere.',
    waves:[[['floater',5,1.4,0],['blip',6,1,1]], [['floater',6,1,0],['zoomer',6,.6,3]], [['clunk',3,2.4,0],['floater',8,.9,2],['blip',8,.8,4]]]},
  {name:'Hot Stuff', map:1, dev:['server','heater','projector','laptop','pc'], tip:'Splitters pop into two Minis. The Firewall keeps them all sizzling.',
    waves:[[['splitter',4,1.6,0],['blip',6,.9,2]], [['splitter',5,1.3,0],['clunk',3,2.2,3]], [['splitter',6,1.1,0],['zoomer',8,.5,3],['clunk',3,2,6]]]},
  {name:'The EMP Cruiser', map:1, dev:['dish','strip','drone','webcam','speaker','ups'], tip:'This boss switches gadgets off. Tap a sleeping gadget to reboot it!', boss:2,
    waves:[[['blip',10,.7,0],['floater',5,1,3],['clunk',2,3,5]], [['boss2',1,1,0],['zoomer',8,1.8,6],['splitter',3,5,10]]]},
  {name:'Up on the Roof', map:2, dev:['dish','strip','printer','fan','pc'], tip:'Glitches switch off the nearest gadget. Tap it to reboot it!',
    waves:[[['glitch',3,2.5,0],['blip',10,.7,1]], [['glitch',4,2,0],['zoomer',8,.5,3],['clunk',3,2,5]], [['glitch',4,2,0],['splitter',5,1.2,2],['floater',6,.9,5]]]},
  {name:'Full Stack', map:2, dev:['server','heater','drone','webcam','router','microwave'], tip:'Everything at once! Slow them, burn them, and keep the wrench flying.',
    waves:[[['blip',12,.6,0],['clunk',3,2,3]], [['floater',8,.8,0],['splitter',5,1.2,2],['glitch',3,2.5,5]], [['clunk',5,1.6,0],['zoomer',12,.4,3],['splitter',5,1,6]]]},
  {name:'Overtime', map:2, dev:['projector','laptop','dish','strip','speaker','ups'], tip:'The biggest crowd yet. Spread your gadgets along the whole path.',
    waves:[[['zoomer',12,.4,0],['clunk',4,1.8,2]], [['splitter',7,1,0],['glitch',4,2,2],['floater',8,.8,5]], [['clunk',6,1.5,0],['blip',16,.5,2],['glitch',4,2,6],['floater',6,1,9]]]},
  {name:'The Mothership', map:2, dev:['projector','laptop','dish','strip','printer','fan','pc'], tip:'The Mothership! It hides behind a shield now and then. Reboot your gadgets and never stop tapping!', boss:3,
    waves:[[['blip',12,.6,0],['clunk',4,1.8,3],['floater',6,1,5]], [['splitter',6,1.1,0],['glitch',4,2,2],['zoomer',10,.5,5]], [['boss3',1,1,0],['clunk',4,5,8],['floater',8,3,10]]]}
];

// ---------- save ----------
var SV = {un:0, stars:[], bolts:0, up:{}, rec:{}, mega:0, seen:0};
try{ var raw = JSON.parse(localStorage.getItem('jacob-save')); if(raw && typeof raw === 'object') for(var kk in SV) if(kk in raw) SV[kk] = raw[kk]; }catch(e){}
function save(){ try{ localStorage.setItem('jacob-save', JSON.stringify(SV)); }catch(e){} }
var UPCOST = [25, 50, 90];

// ---------- small helpers ----------
function rr(x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function txt(s, x, y, size, col, align, bold){ g.font = (bold === false ? '' : 'bold ') + size + 'px ' + FONT; g.textAlign = align || 'center'; g.textBaseline = 'middle'; g.fillStyle = col || '#fff'; g.fillText(s, x, y); }
function wrap(s, x, y, maxw, lh, size, col){
  g.font = 'bold ' + size + 'px ' + FONT; var words = s.split(' '), line = '', lines = [];
  words.forEach(function(w){ var t = line ? line + ' ' + w : w; if(g.measureText(t).width > maxw && line){ lines.push(line); line = w; } else line = t; }); lines.push(line);
  lines.forEach(function(l, i){ txt(l, x, y + i*lh, size, col); }); return lines.length;
}
function shuffle(a){ for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random()*(i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function range(n){ var a = []; for(var i = 0; i < n; i++) a.push(i); return a; }
function near(a, p, r){ return Math.hypot(a.x - p.x, a.y - p.y) <= r; }
function say(s, t){ S.msg = s; S.msgT = t || 3; }

// ---------- screens ----------
var S = null, running = false, manual = false;
function show(id){ ['title', 'story', 'end', 'shop', 'book'].forEach(function(k){ $(k).classList.toggle('on', k === id); }); document.body.classList.toggle('playing', !id); }
function shown(){ var r = null; ['title', 'story', 'end', 'shop', 'book'].forEach(function(k){ if($(k).classList.contains('on')) r = k; }); return r; }
function menu(){
  running = false; var box = $('levels'); box.innerHTML = '';
  LEVELS.forEach(function(L, i){
    var b = document.createElement('button'), open = i <= SV.un, st = SV.stars[i] || 0;
    b.className = 'lv' + (st ? ' done' : '') + (open ? '' : ' lock');
    b.innerHTML = (L.boss ? 'BOSS' : (i + 1)) + '<small>' + (open ? (st ? '★★★'.slice(0, st) + '☆☆☆'.slice(0, 3 - st) : L.name) : 'locked') + '</small>';
    if(open) b.onclick = function(){ begin(i); };
    box.appendChild(b);
  });
  $('bolts').textContent = 'Bolts: ' + SV.bolts;
  show('title');
}
function begin(i){
  if(i === 0 && !SV.seen){
    SV.seen = 1; save(); storyPic('story-intro');
    $('storyT').textContent = 'Not a normal Monday';
    $('storyP').textContent = 'Jacob was halfway through his coffee when the saucers arrived. One zap, and every screen, printer and router in the building went dark. The help desk phone rang. "Have you tried turning it off and on again?" This time, Jacob will have to do a lot more than that.';
    $('storyB').textContent = 'Grab the toolkit!'; $('storyB').onclick = function(){ start(0); }; show('story'); return;
  }
  start(i);
}
function storyPic(n){ var im = $('storyI'); if(img[n]){ im.src = img[n].src; im.hidden = false; } else im.hidden = true; }
function start(n){
  var L = LEVELS[n];
  S = {n:n, L:L, phase:'fix', t:0, fi:0, st:0, nextT:0, lost:0, fails:0, dfail:0, fixT:0, msg:'', msgT:0, bench:[], miss:0, sel:null, drag:null, pop:null, D:null, shake:0};
  running = true; show(null); newPuzzle();
}

// ---------- FIX: four repair puzzles ----------
var PCOL = ['#ff5a5a', '#ffd23a', '#4ad06a', '#4aa8ff', '#c77dff'];
var HOW = {cables:'Plug each cable into the socket of the same colour.', reseat:'Pop each loose part back into the slot with its shape.',
  virus:'Tap the bugs before they spread! Leave the happy files alone.', reboot:'Watch the lights, then press them in the same order.'};
// Repairs get harder every three levels (tier 0 to 3) and, from tier 1, each repair has two steps.
// Every step has a clock and allows three mistakes; running out of either costs a network bar and restarts that repair.
function tier(){ return Math.min(3, Math.floor(S.n/3)); }
function stages(){ return tier() >= 1 ? 2 : 1; }
function isBug(v){ return v === 1 || v === 3; }
function newPuzzle(){
  var id = S.L.dev[S.fi], type = DEV[id].p, T = tier(), q = T ? T + S.st - 1 : 0, n = Math.min(5, 3 + T), z = {type:type, n:n, q:q, bad:0, t:0, strikes:0, how:HOW[type]}, i, lim;
  if(type === 'cables'){
    var ya = shuffle(range(n)), yb = shuffle(range(n)), gap = 262/(n - 1);
    z.left = range(n).map(function(k){ return {k:k, x:330, y:148 + ya[k]*gap}; }); z.right = range(n).map(function(k){ return {k:k, x:830, y:148 + yb[k]*gap}; });
    z.done = []; z.sel = null; z.drag = null;
    z.swap = q >= 1 ? (q >= 3 ? 3.4 : 4.6) : 0; z.swapT = z.swap; z.blink = q >= 2;
    if(z.blink) z.how = 'The socket lights flicker and swap. Remember the colours!'; else if(z.swap) z.how = 'Match the colours. Watch out, the sockets swap places!';
    lim = 3.5 + 2.2*n + (q >= 1 ? 3 : 0) + (q >= 2 ? 5 : 0);
  } else if(type === 'reseat'){
    var kinds = shuffle(range(5)).slice(0, n), xa = shuffle(range(n)), xb = shuffle(range(n)), gx = 480/(n - 1);
    z.left = kinds.map(function(k, j){ return {k:k, x:340 + xa[j]*gx, y:420}; }); z.right = kinds.map(function(k, j){ return {k:k, x:340 + xb[j]*gx, y:205}; });
    z.done = []; z.sel = null; z.drag = null; z.gx = gx;
    z.swap = q >= 1 ? (q >= 3 ? 3.4 : 4.6) : 0; z.swapT = z.swap; z.drift = q >= 2 ? (q >= 3 ? 46 : 32) : 0;
    if(z.drift) z.how = 'The parts roll along and the slots swap. Match each shape!'; else if(z.swap) z.how = 'Match each shape. Watch out, the slots swap places!';
    lim = 3.5 + 2.2*n + (q >= 1 ? 3 : 0) + (q >= 2 ? 4 : 0);
  } else if(type === 'virus'){
    var bugs = 3 + T + S.st, files = 3 + T, arm = Math.max(0, q - 1);
    z.cells = []; for(i = 0; i < 15; i++) z.cells.push(0);
    var order = shuffle(range(15)); for(i = 0; i < bugs; i++) z.cells[order[i]] = i < arm ? 3 : 1; for(i = bugs; i < bugs + files; i++) z.cells[order[i]] = 2;
    z.every = (2.4 - .3*q)*(1 + .25*Math.min(3, S.dfail)); z.tm = z.every; z.hop = q >= 1 ? 1.7 : 0; z.hopT = z.hop;
    if(arm) z.how = 'Tap the bugs! Shielded bugs need two taps. Leave the files alone.'; else if(z.hop) z.how = 'Tap the bugs! They scuttle about now. Leave the files alone.';
    lim = 6 + 1.7*bugs + 1.5*arm + (q >= 1 ? 3 : 0);
  } else {
    var len = 3 + T + S.st; z.step = .55 - .04*T; z.rev = q >= 3;
    z.seq = []; for(i = 0; i < len; i++) z.seq.push(Math.floor(Math.random()*4));
    z.ph = 'show'; z.tm = -.7; z.pos = 0; z.lit = -1; z.press = 0; z.pressB = -1; z.last = -1;
    if(z.rev) z.how = 'Watch the lights, then press them BACKWARDS, last one first!';
    lim = (len*z.step + .8)*2 + 1.3*len + 2.5;
  }
  z.lim = z.clock = lim*([1.7, 1.4, 1.2][S.n] || 1)*(1 + .35*Math.min(3, S.dfail));   // each failed try at this repair gives a little more time
  S.pz = z;
}
function padOn(){ try{ return !!window.__bbpad.state().shown; }catch(e){ return false; } }   // is a game controller's pointer showing?
function want(z){ return z.rev ? z.seq[z.seq.length - 1 - z.pos] : z.seq[z.pos]; }
function pzDone(){
  beep(660, .15, 'square', .05, 1320); setTimeout(function(){ beep(990, .2, 'square', .04, 1500); }, 120);
  if(S.st + 1 < stages()){ S.st++; S.nextT = .8; say('Good! One more step on this one.', 2); } else S.fixT = 1.1;
}
function failFix(why){
  var cost = S.lost < 4; if(cost) S.lost++; S.fails++; S.dfail++; S.st = 0; S.shake = .3; beep(140, .35, 'sawtooth', .07, 70); newPuzzle(); S.pz.bad = .6;
  say(why + (cost ? ' The aliens knock out a network bar.' : '') + ' Start this repair again.', 4);
}
function strike(msg){
  var z = S.pz; z.bad = .4; z.strikes++; bad();
  if(z.strikes >= 3){ failFix('Three mistakes!'); return true; }
  say(msg + ' ' + (z.strikes === 2 ? 'One more mistake and the repair starts over!' : ''), 2.5); return false;
}
function matchTry(z, r){
  if(r.k === z.sel){ z.done[r.k] = 1; z.sel = null; good(); if(z.left.every(function(l){ return z.done[l.k]; })) pzDone(); }
  else { z.sel = null; strike(z.type === 'cables' ? 'Wrong socket. Match the colours.' : 'That part does not fit there.'); }
}
function shown2(z){ return !z.blink || (z.t % 3.4) < 1.8; }   // are the socket colours showing right now?
var VG = {x:300, y:120, cw:118, ch:108};   // the bug grid
var RB = [{x:455, y:150}, {x:605, y:150}, {x:455, y:290}, {x:605, y:290}], RBW = 130, RBH = 120, RBC = ['#ff5a5a', '#ffd23a', '#4ad06a', '#4aa8ff'];
function pzDown(p){
  var z = S.pz, i; if(S.fixT > 0 || S.nextT > 0) return;
  if(z.type === 'cables' || z.type === 'reseat'){
    for(i = 0; i < z.right.length; i++) if(z.sel !== null && !z.done[z.right[i].k] && near(z.right[i], p, 50)){ matchTry(z, z.right[i]); return; }
    for(i = 0; i < z.left.length; i++) if(!z.done[z.left[i].k] && near(z.left[i], p, 50)){ z.sel = z.left[i].k; z.drag = {x:p.x, y:p.y, ox:p.x, oy:p.y, moved:false}; beep(440, .05, 'square', .03); return; }
    z.sel = null;
  } else if(z.type === 'virus'){
    var c = Math.floor((p.x - VG.x)/VG.cw), r = Math.floor((p.y - VG.y)/VG.ch); if(c < 0 || c > 4 || r < 0 || r > 2) return;
    i = r*5 + c;
    if(z.cells[i] === 3){ z.cells[i] = 1; z.zap = {i:i, t:.15}; beep(500, .06, 'square', .04); }
    else if(z.cells[i] === 1){ z.cells[i] = 0; z.zap = {i:i, t:.25}; good(); if(!z.cells.some(isBug)) pzDone(); }
    else if(z.cells[i] === 2){ if(strike('Oops, that was a good file! A new bug sneaked in.')) return; var e = shuffle(range(15)).filter(function(j){ return z.cells[j] === 0; }); if(e.length) z.cells[e[0]] = 1; }
  } else if(z.ph === 'input'){
    for(i = 0; i < 4; i++) if(p.x >= RB[i].x && p.x <= RB[i].x + RBW && p.y >= RB[i].y && p.y <= RB[i].y + RBH){
      z.pressB = i; z.press = .2;
      if(i === want(z)){ z.pos++; beep(330 + i*110, .12, 'sine', .06); if(z.pos >= z.seq.length) pzDone(); }
      else if(!strike('Not quite. Watch the lights again.')){ z.ph = 'show'; z.tm = -.8; z.pos = 0; z.last = -1; }
      return;
    }
  }
}
function pzMove(p){ var z = S.pz; if(z.drag){ z.drag.x = p.x; z.drag.y = p.y; if(Math.hypot(p.x - z.drag.ox, p.y - z.drag.oy) > 14) z.drag.moved = true; } }
function pzUp(p){
  var z = S.pz; if(!z.drag) return; var d = z.drag; z.drag = null;
  if(!d.moved) return;   // a tap: keep it picked so the next tap can place it
  for(var i = 0; i < z.right.length; i++) if(!z.done[z.right[i].k] && near(z.right[i], p, 56)){ matchTry(z, z.right[i]); return; }
  z.sel = null;
}
function pzUpdate(dt){
  var z = S.pz; z.t += dt; if(z.bad > 0) z.bad -= dt; if(z.zap){ z.zap.t -= dt; if(z.zap.t <= 0) z.zap = null; } if(z.sw > 0) z.sw -= dt;
  z.clock -= padOn() ? dt/1.5 : dt; if(z.clock <= 0){ failFix('Out of time!'); return; }   // a controller's stick is slower than a mouse or a finger, so its clock runs slower
  if(z.swap && !z.drag && !(padOn() && z.sel !== null)){   // with a controller the sockets hold still while a part is picked up
    z.swapT -= dt;
    if(z.swapT <= 0){
      z.swapT = z.swap; var open = shuffle(z.right.filter(function(r){ return !z.done[r.k]; }));
      if(open.length >= 2){ var x0 = open[0].x, y0 = open[0].y; open[0].x = open[1].x; open[0].y = open[1].y; open[1].x = x0; open[1].y = y0; z.sw = .45; z.swA = open[0]; z.swB = open[1]; beep(260, .12, 'triangle', .04, 520); }
    }
  }
  if(z.drift){ var span = z.n*z.gx, lim = 340 + 480 + z.gx/2; z.left.forEach(function(l){ if(z.done[l.k] || (z.sel === l.k && z.drag)) return; l.x += z.drift*dt; if(l.x > lim) l.x -= span; }); }
  if(z.type === 'virus'){
    z.tm -= dt;
    if(z.tm <= 0){
      z.tm = z.every; var v = range(15).filter(function(j){ return isBug(z.cells[j]); });
      if(v.length){
        var from = v[Math.floor(Math.random()*v.length)], opts = nextTo(z, from);
        if(opts.length){ z.cells[opts[Math.floor(Math.random()*opts.length)]] = 1; beep(180, .08, 'triangle', .03); }
        if(v.length + 1 >= 10){ failFix('The bugs took over!'); return; }
      }
    }
    if(z.hop){
      z.hopT -= dt;
      if(z.hopT <= 0){ z.hopT = z.hop; var bs = shuffle(range(15).filter(function(j){ return isBug(z.cells[j]); })); for(var h = 0; h < bs.length; h++){ var o2 = nextTo(z, bs[h]); if(o2.length){ var to = o2[Math.floor(Math.random()*o2.length)]; z.cells[to] = z.cells[bs[h]]; z.cells[bs[h]] = 0; break; } } }
    }
  } else if(z.type === 'reboot'){
    if(z.press > 0) z.press -= dt;
    if(z.ph === 'show'){
      z.tm += dt; var i = Math.floor(z.tm/z.step);
      if(z.tm < 0) z.lit = -1;
      else if(i >= z.seq.length){ z.ph = 'input'; z.lit = -1; z.pos = 0; }
      else { z.lit = (z.tm % z.step) < z.step*.72 ? z.seq[i] : -1; if(i !== z.last){ z.last = i; beep(330 + z.seq[i]*110, .12, 'sine', .05); } }
    }
  }
}
function nextTo(z, from){ var c = from % 5, r = Math.floor(from/5), opts = []; [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(o){ var cc = c + o[0], r2 = r + o[1]; if(cc >= 0 && cc < 5 && r2 >= 0 && r2 < 3 && z.cells[r2*5 + cc] === 0) opts.push(r2*5 + cc); }); return opts; }

// ---------- COMBINE ----------
function startCombine(){
  S.phase = 'combine'; S.bench = S.L.dev.map(function(id){ return {kind:'dev', id:id}; });
  if(S.n >= 3 && S.bench.length < 7){ var spare = DEVI.filter(function(id){ if(id === 'pc' || S.L.dev.indexOf(id) >= 0) return false; for(var k in GAD) if((GAD[k].a === id && S.L.dev.indexOf(GAD[k].b) >= 0) || (GAD[k].b === id && S.L.dev.indexOf(GAD[k].a) >= 0)) return false; return true; }); if(spare.length) S.bench.splice(Math.floor(Math.random()*(S.bench.length + 1)), 0, {kind:'dev', id:spare[Math.floor(Math.random()*spare.length)], junk:true}); } S.sel = null; S.drag = null; S.miss = 0; layout();
  say(S.n === 0 ? 'Drag one fixed thing onto the other to invent a gadget!' : S.n >= 3 ? 'What can you invent? Careful: one thing here is spare junk, and wrong pairs cost you.' : 'Drag two things together. Three wrong pairs cost a network bar!', 5);
}
function layout(){ var n = S.bench.length, sp = Math.min(135, 840/n); S.bench.forEach(function(it, i){ it.x = 480 + (i - (n - 1)/2)*sp; it.y = 265; }); }
function recipe(a, b){
  if(a.kind === 'dev' && b.kind === 'dev'){
    for(var k in GAD) if((GAD[k].a === a.id && GAD[k].b === b.id) || (GAD[k].a === b.id && GAD[k].b === a.id)) return {id:k};
    return null;
  }
  var gd = a.kind === 'gad' ? a : b, dv = a.kind === 'gad' ? b : a;
  if(gd.kind === 'gad' && dv.kind === 'dev' && dv.id === 'pc' && !gd.mega) return {id:gd.id, mega:true};
  return null;
}
function canCombine(){ for(var i = 0; i < S.bench.length; i++) for(var j = i + 1; j < S.bench.length; j++) if(recipe(S.bench[i], S.bench[j])) return true; return false; }
function benchReady(){ return !canCombine() && S.bench.some(function(b){ return b.kind === 'gad'; }); }
function combine(a, b){
  var r = recipe(a, b);
  if(!r){
    S.miss++; bad();
    if(S.n > 0 && S.miss % 3 === 0 && S.lost < 4){ S.lost++; S.shake = .3; say('Three wrong pairs! The aliens knock out a network bar.', 3.5); return; }
    if((a.id === 'pc' && a.kind === 'dev' && b.kind === 'dev') || (b.id === 'pc' && b.kind === 'dev' && a.kind === 'dev')) say('The PC tower makes a finished gadget MEGA. Build a gadget first!', 3.5);
    else say(S.miss >= 2 ? 'Those do not fit. Pick one up and look for the glowing match.' : 'Those two do not fit together. Try another pair.', 3);
    return;
  }
  var isNew = r.mega ? !SV.mega : !SV.rec[r.id];
  if(r.mega) SV.mega = 1; else SV.rec[r.id] = 1; save();
  var i = S.bench.indexOf(b), it = {kind:'gad', id:r.id, mega:!!r.mega};
  S.bench[i] = it; S.bench.splice(S.bench.indexOf(a), 1); layout();
  S.pop = {t:1.8, it:it, isNew:isNew}; S.sel = null;
  beep(520, .12, 'square', .05, 1040); setTimeout(function(){ beep(780, .2, 'square', .05, 1560); }, 110);
  say((isNew ? 'NEW RECIPE! ' : '') + (r.mega ? 'MEGA ' : '') + GAD[r.id].n + ': ' + (r.mega ? 'stronger and reaches further.' : GAD[r.id].d), 4);
}
var BATTLE = {x:350, y:400, w:260, h:66}, BOOK = {x:800, y:60, w:146, h:44};
function inBox(p, b){ return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h; }
function itemAt(p, not){ for(var i = S.bench.length - 1; i >= 0; i--) if(S.bench[i] !== not && near(S.bench[i], p, 58)) return S.bench[i]; return null; }
function cbDown(p){
  if(inBox(p, BOOK)){ openBook(); return; }
  if(benchReady() && inBox(p, BATTLE)){ startDefend(); return; }
  var it = itemAt(p);
  if(!it){ S.sel = null; return; }
  if(S.sel && S.sel !== it){ var a = S.sel; S.sel = null; combine(a, it); return; }
  S.sel = it; S.drag = {x:p.x, y:p.y, ox:p.x, oy:p.y, moved:false}; beep(440, .05, 'square', .03);
}
function cbMove(p){ if(S.drag){ S.drag.x = p.x; S.drag.y = p.y; if(Math.hypot(p.x - S.drag.ox, p.y - S.drag.oy) > 14) S.drag.moved = true; } }
function cbUp(p){
  if(!S.drag) return; var d = S.drag; S.drag = null; if(!d.moved) return;
  var a = S.sel, it = itemAt(p, a); S.sel = null; if(a && it) combine(a, it);
}
function partner(it){ for(var i = 0; i < S.bench.length; i++) if(S.bench[i] !== it && recipe(it, S.bench[i])) return S.bench[i]; return null; }

// ---------- DEFEND ----------
var START = {x:800, y:478, w:150, h:70}, TRAY = {x:66, y:514, gap:98};
function startDefend(){
  var m = MAPS[S.L.map];
  S.phase = 'defend'; S.sel = null; S.drag = null;
  S.D = {m:m, pads:m.pads.map(function(p){ return {x:p[0], y:p[1], tw:null}; }), tray:S.bench.filter(function(b){ return b.kind === 'gad'; }).map(function(b){ return {id:b.id, mega:b.mega}; }),
    hp:10 - S.lost, cd:15, wave:-1, q:[], wt:0, gapT:0, al:[], shots:[], fx:[], bolts:0, wr:0, sel:null, drag:null, over:false, mul:1.4 + .2*S.n, kills:0};
  say(S.L.tip, 7);
}
function stat(tw){ var d = GAD[tw.id], m = (tw.mega ? 1.8 : 1)*(1 + .3*(SV.up[tw.id] || 0)); return {dmg:d.dmg*m, range:d.range*(tw.mega ? 1.25 : 1), rate:d.rate}; }
function place(i, pad){ var D = S.D, t = D.tray.splice(i, 1)[0]; pad.tw = {id:t.id, mega:t.mega, cd:0, off:0, ang:Math.random()*6, beam:null, pulse:0}; D.sel = null; beep(300, .1, 'square', .05, 600); }
function padAt(p, r){ var D = S.D, best = null, bd = r || 48; D.pads.forEach(function(q){ var d = Math.hypot(q.x - p.x, q.y - p.y); if(d < bd){ bd = d; best = q; } }); return best; }
function trayAt(p){ var D = S.D; for(var i = 0; i < D.tray.length; i++) if(Math.abs(p.x - (TRAY.x + i*TRAY.gap)) < 46 && Math.abs(p.y - TRAY.y) < 46) return i; return -1; }
function dfDown(p){
  var D = S.D; if(D.over) return;
  if(D.cd > 0 && inBox(p, START)){ D.cd = 0; return; }
  var ti = trayAt(p);
  if(ti >= 0){ D.sel = ti; D.drag = {x:p.x, y:p.y, ox:p.x, oy:p.y, moved:false}; beep(440, .05, 'square', .03); return; }
  var pad = padAt(p);
  if(pad){
    if(!pad.tw && D.sel !== null){ place(D.sel, pad); return; }
    if(pad.tw && pad.tw.off > 0){ pad.tw.off = 0; pad.tw.wake = .4; beep(400, .15, 'square', .05, 900); return; }
    if(pad.tw && D.cd > 0){ D.tray.push({id:pad.tw.id, mega:pad.tw.mega}); pad.tw = null; return; }
  }
  // throw a wrench at the alien that was tapped
  var best = null, bd = 1e9;
  D.al.forEach(function(a){ var d = Math.hypot(a.x - p.x, a.y - p.y) - a.r; if(d < 26 && d < bd){ bd = d; best = a; } });
  if(best) wrench(best); else D.sel = null;
}
function wrench(a){ var D = S.D; if(D.wr > 0) return; D.wr = .38; D.shots.push({x:D.m.end[0] + 6, y:D.m.end[1] - 40, a:a, sp:900, dmg:8*(1 + .4*(SV.up.wrench || 0)), kind:'wrench', rot:0}); D.throwT = .25; beep(700, .06, 'square', .03, 400); }
function dfMove(p){ var D = S.D; if(D.drag){ D.drag.x = p.x; D.drag.y = p.y; if(Math.hypot(p.x - D.drag.ox, p.y - D.drag.oy) > 14) D.drag.moved = true; } }
function dfUp(p){
  var D = S.D; if(!D.drag) return; var d = D.drag; D.drag = null; if(!d.moved) return;
  var pad = padAt(p, 60); if(pad && !pad.tw && D.sel !== null && D.sel < D.tray.length) place(D.sel, pad); else D.sel = null;
}
function spawn(type, d0, x0, y0){
  var D = S.D, def = AL[type], a = {type:type, def:def, hp:def.hp*D.mul, d:d0 || 0, r:def.r, slow:0, burn:0, burnD:0, flash:0, tm:2 + Math.random()*2, emp:6, shT:9, sh:0, wob:Math.random()*6, prog:0};
  a.max = a.hp;
  if(def.fly){ a.fx0 = 990; a.fy0 = 80 + Math.random()*330; a.len = Math.hypot(D.m.end[0] - a.fx0, D.m.end[1] - a.fy0); }
  var q = pos(a); a.x = q.x; a.y = q.y; D.al.push(a);
  if(def.boss){ say(def.n + ' is here!', 4); beep(120, .6, 'sawtooth', .06, 60); }
  return a;
}
function pos(a){ var m = S.D.m; if(a.def.fly){ var k = Math.min(1, a.d/a.len); return {x:a.fx0 + (m.end[0] - a.fx0)*k, y:a.fy0 + (m.end[1] - a.fy0)*k}; } return at(m, a.d); }
function hurt(a, dmg, steady){
  var D = S.D; if(a.dead || a.sh > 0) return;
  if(!steady){ if(a.def.armor) dmg = Math.max(1, dmg - a.def.armor); a.flash = .1; }
  a.hp -= dmg;
  if(a.hp <= 0){
    a.dead = true; D.bolts += a.def.b; D.kills++; D.fx.push({k:'poof', x:a.x, y:a.y, t:.4, r:a.r}); beep(a.def.boss ? 200 : 620, a.def.boss ? .6 : .08, 'square', .04, a.def.boss ? 900 : 1200);
    if(a.def.split){ var m1 = spawn('mini', Math.max(0, a.d - 12)), m2 = spawn('mini', a.d + 12); m1.tm = m2.tm = 9; }
  }
}
function live(){ return S.D.al.filter(function(a){ return !a.dead; }); }
function targets(pad, r){ return live().filter(function(a){ return Math.hypot(a.x - pad.x, a.y - pad.y) <= r + a.r*.5; }).sort(function(a, b){ return b.prog - a.prog; }); }
function dfUpdate(dt){
  var D = S.D, m = D.m, i; if(D.over) return;
  if(D.wr > 0) D.wr -= dt; if(D.throwT > 0) D.throwT -= dt;
  // countdown, then the waves
  if(D.cd > 0){ D.cd -= dt; if(D.cd <= 0){ D.cd = 0; } else return fxUpdate(dt); }
  if(D.wave < 0) nextWave();
  D.wt += dt; while(D.q.length && D.q[0].t <= D.wt) spawn(D.q.shift().type);
  if(!D.q.length){
    var alive = live().length;
    if(D.wave < S.L.waves.length - 1){ D.gapT += dt; if(!alive || D.gapT > 8) nextWave(); }
    else if(!alive){ win(); return; }
  }
  // aliens
  D.al.forEach(function(a){
    if(a.dead) return;
    var sp = a.def.sp*(a.slow > 0 ? a.slowK : 1); if(a.slow > 0) a.slow -= dt; if(a.flash > 0) a.flash -= dt;
    if(a.burn > 0){ a.burn -= dt; hurt(a, a.burnD*dt, true); if(a.dead) return; }
    a.d += sp*dt; a.wob += dt*6; var q = pos(a); a.x = q.x; a.y = q.y; a.prog = a.d/(a.def.fly ? a.len : m.len);
    if(a.def.hack || a.def.boss >= 2){
      a.emp -= dt;
      if(a.emp <= 0){
        a.emp = a.def.boss ? 8 : 5.5; var on = D.pads.filter(function(p){ return p.tw && p.tw.off <= 0; });
        on.sort(function(p1, p2){ return Math.hypot(p1.x - a.x, p1.y - a.y) - Math.hypot(p2.x - a.x, p2.y - a.y); });
        var n = a.def.boss ? a.def.boss - 1 : 1, hit = 0;
        for(var j = 0; j < on.length && hit < n; j++) if(a.def.boss || Math.hypot(on[j].x - a.x, on[j].y - a.y) < 230){ on[j].tw.off = 9; hit++; D.fx.push({k:'emp', x:a.x, y:a.y, x2:on[j].x, y2:on[j].y, t:.4}); }
        if(hit){ beep(160, .3, 'sawtooth', .05, 60); say('A gadget went to sleep! Tap it to reboot it.', 3); }
      }
    }
    if(a.def.boss){
      a.tm -= dt; if(a.tm <= 0){ a.tm = a.def.boss === 1 ? 4.5 : 4; spawn(a.def.boss === 3 && Math.random() < .5 ? 'zoomer' : 'blip', Math.max(0, a.d + 30)); }
      if(a.def.boss === 3){ if(a.sh > 0) a.sh -= dt; else { a.shT -= dt; if(a.shT <= 0){ a.shT = 11; a.sh = 3; say('Shield up! Wait for it to drop.', 2.5); } } }
    }
    if(a.prog >= 1){ a.dead = true; a.gone = true; D.hp -= a.def.dmg || 1; S.shake = .3; beep(140, .3, 'sawtooth', .07, 70); D.fx.push({k:'ouch', x:m.end[0], y:m.end[1], t:.5}); }
  });
  if(D.hp <= 0){ D.hp = 0; lose(); return; }
  // gadgets
  D.pads.forEach(function(p){
    var tw = p.tw; if(!tw) return; tw.beam = null; if(tw.wake > 0) tw.wake -= dt;
    if(tw.off > 0){ tw.off -= dt; return; }
    var st = stat(tw), ts; tw.cd -= dt; tw.ang += dt*1.3; tw.pulse += dt;
    if(tw.id === 'blaster'){ ts = targets(p, st.range); if(ts.length && tw.cd <= 0){ tw.cd = st.rate; D.shots.push({x:p.x, y:p.y - 14, a:ts[0], sp:560, dmg:st.dmg, kind:'plane'}); } }
    else if(tw.id === 'jammer'){ targets(p, st.range).forEach(function(a){ a.slow = .2; a.slowK = tw.mega ? .35 : .5; hurt(a, st.dmg*dt, true); }); }
    else if(tw.id === 'bass'){ ts = targets(p, st.range); if(ts.length && tw.cd <= 0){ tw.cd = st.rate; ts.forEach(function(a){ hurt(a, st.dmg); }); D.fx.push({k:'ring', x:p.x, y:p.y, t:.35, r:st.range}); beep(90, .2, 'sine', .08, 50); } }
    else if(tw.id === 'laser'){ ts = targets(p, st.range); if(ts.length){ tw.beam = ts[0]; hurt(ts[0], st.dmg*dt, true); } }
    else if(tw.id === 'guard'){ ts = live().sort(function(a, b){ return b.prog - a.prog; }); if(ts.length && tw.cd <= 0){ tw.cd = st.rate; D.shots.push({x:p.x + Math.cos(tw.ang)*46, y:p.y - 30 + Math.sin(tw.ang)*18, a:ts[0], sp:640, dmg:st.dmg, kind:'pew'}); } }
    else if(tw.id === 'firewall'){ targets(p, st.range).forEach(function(a){ a.burn = 3; a.burnD = st.dmg; }); }
    else if(tw.id === 'chain'){ ts = targets(p, st.range).slice(0, tw.mega ? 5 : 3); if(ts.length && tw.cd <= 0){ tw.cd = st.rate; var px = p.x, py = p.y - 20; ts.forEach(function(a){ D.fx.push({k:'zap', x:px, y:py, x2:a.x, y2:a.y, t:.18}); px = a.x; py = a.y; hurt(a, st.dmg); }); beep(1200, .08, 'sawtooth', .03, 300); } }
  });
  // shots
  D.shots.forEach(function(s){
    if(s.a.dead){ s.dead = true; return; }
    var dx = s.a.x - s.x, dy = s.a.y - s.y, d = Math.hypot(dx, dy), stp = s.sp*dt; s.rot = (s.rot || 0) + dt*18; s.ang = Math.atan2(dy, dx);
    if(d <= stp + 6){ s.dead = true; hurt(s.a, s.dmg); } else { s.x += dx/d*stp; s.y += dy/d*stp; }
  });
  D.shots = D.shots.filter(function(s){ return !s.dead; });
  D.al = D.al.filter(function(a){ return !a.dead; });
  fxUpdate(dt);
}
function fxUpdate(dt){ var D = S.D; D.fx.forEach(function(f){ f.t -= dt; }); D.fx = D.fx.filter(function(f){ return f.t > 0; }); }
function nextWave(){
  var D = S.D; D.wave++; D.q = []; D.wt = 0; D.gapT = 0;
  S.L.waves[D.wave].forEach(function(gp){ for(var c = 0; c < gp[1]; c++) D.q.push({t:gp[3] + c*gp[2], type:gp[0]}); });
  D.q.sort(function(a, b){ return a.t - b.t; });
  if(D.wave > 0){ say('Wave ' + (D.wave + 1) + ' of ' + S.L.waves.length + '!', 2.5); beep(300, .15, 'square', .04, 500); }
}
function endPic(n){ var im = $('endI'); if(img[n]){ im.src = img[n].src; im.hidden = false; } else im.hidden = true; }
function win(){
  var D = S.D, n = S.n, stars = D.hp >= 9 ? 3 : D.hp >= 6 ? 2 : 1; D.over = true; running = false;
  SV.stars[n] = Math.max(SV.stars[n] || 0, stars); SV.un = Math.max(SV.un, Math.min(LEVELS.length - 1, n + 1)); SV.bolts += D.bolts; save();
  beep(520, .15, 'square', .05, 780); setTimeout(function(){ beep(780, .3, 'square', .05, 1560); }, 150);
  var last = n === LEVELS.length - 1;
  endPic('win'); $('endT').textContent = last ? 'The Mothership is beaten!' : 'Building saved!';
  $('endP').textContent = '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars) + '   You earned ' + D.bolts + ' bolts. ' + (stars < 3 ? 'Fix everything in time and keep the network bar full for 3 stars.' : 'A perfect job!');
  $('endA').textContent = last ? 'The end' : 'Next level';
  $('endA').onclick = last ? ending : function(){ start(n + 1); };
  $('endU').style.display = ''; show('end');
}
function ending(){
  storyPic('story-end'); $('storyT').textContent = 'Ticket closed';
  $('storyP').textContent = 'The Mothership wobbled, sparked, and zoomed off into the sunset with the whole fleet behind it. Every printer printed. Every screen glowed. Jacob picked up his cold coffee, looked at one last tiny alien holding out a broken remote, and sighed. "Fine. Have you tried turning it off and on again?"';
  $('storyB').textContent = 'Back to the levels'; $('storyB').onclick = menu; show('story');
}
function lose(){
  var D = S.D; D.over = true; running = false; SV.bolts += Math.floor(D.bolts/2); save();
  endPic('oops'); $('endT').textContent = 'The aliens got into the server room!';
  $('endP').textContent = 'You keep ' + Math.floor(D.bolts/2) + ' bolts. Try different pads, tap aliens to throw wrenches, and reboot any sleeping gadget. Upgrades help too.';
  $('endA').textContent = 'Try again'; $('endA').onclick = function(){ show(null); running = true; startDefend(); };
  $('endU').style.display = ''; show('end');
}
$('endB').onclick = menu;
$('endU').onclick = function(){ openShop('end'); };
$('upB').onclick = function(){ openShop('title'); };
$('bookB').onclick = function(){ openBook(); };
var shopBack = 'title', bookBack = null;
function openShop(back){ shopBack = back; shop(); show('shop'); }
$('shopB').onclick = function(){ if(shopBack === 'title') menu(); else show('end'); };
function shop(){
  var box = $('shopL'); box.innerHTML = ''; $('shopP').textContent = 'You have ' + SV.bolts + ' bolts. Aliens drop them when they are sent home.';
  var items = [{id:'wrench', n:'Jacob\'s wrench', d:'Tap an alien to throw it. Each upgrade hits harder.'}];
  GADI.forEach(function(k){ if(SV.rec[k]) items.push({id:k, n:GAD[k].n, d:GAD[k].d}); });
  items.forEach(function(it){
    var lv = SV.up[it.id] || 0, row = document.createElement('div'), b = document.createElement('button'); row.className = 'row';
    row.innerHTML = '<b>' + it.n + ' ' + '●●●'.slice(0, lv) + '○○○'.slice(0, 3 - lv) + '</b><span>' + it.d + '</span>';
    b.className = 'btn'; b.textContent = lv >= 3 ? 'MAX' : 'Upgrade: ' + UPCOST[lv]; b.disabled = lv >= 3 || SV.bolts < UPCOST[lv];
    b.onclick = function(){ if(lv >= 3 || SV.bolts < UPCOST[lv]) return; SV.bolts -= UPCOST[lv]; SV.up[it.id] = lv + 1; save(); good(); shop(); };
    row.appendChild(b); box.appendChild(row);
  });
}
function openBook(){
  bookBack = shown(); var box = $('bookL'); box.innerHTML = '';
  GADI.forEach(function(k){
    var d = GAD[k], row = document.createElement('div'), known = SV.rec[k]; row.className = 'row' + (known ? '' : ' unk');
    row.innerHTML = known ? '<b>' + d.n + '</b><span>' + DEV[d.a].n + ' + ' + DEV[d.b].n + '. ' + d.d + '</span>' : '<b>???</b><span>? + ? &nbsp; Not invented yet.</span>';
    box.appendChild(row);
  });
  var row = document.createElement('div'); row.className = 'row' + (SV.mega ? '' : ' unk');
  row.innerHTML = SV.mega ? '<b>MEGA gadget</b><span>Any finished gadget + PC Tower. Stronger and reaches further.</span>' : '<b>???</b><span>A finished gadget + ? &nbsp; Not invented yet.</span>';
  box.appendChild(row); show('book');
}
$('bookX').onclick = function(){ if(bookBack === 'title') menu(); else show(null); };

// ---------- input ----------
function pos2(e){ var r = cv.getBoundingClientRect();
  if(document.documentElement.classList.contains('turn')) return {x:(e.clientY - r.top)*W/r.height, y:(r.right - e.clientX)*H/r.width};   // game is turned sideways
  return {x:(e.clientX - r.left)*W/r.width, y:(e.clientY - r.top)*H/r.height}; }
var MENU = {x:928, y:23, r:24};
function down(p){
  if(!running || !S) return;
  if(Math.hypot(p.x - MENU.x, p.y - MENU.y) < MENU.r + 6){ menu(); return; }
  if(S.phase === 'fix') pzDown(p); else if(S.phase === 'combine') cbDown(p); else dfDown(p);
}
function move(p){ if(!running || !S) return; if(S.phase === 'fix') pzMove(p); else if(S.phase === 'combine') cbMove(p); else dfMove(p); }
function up(p){ if(!running || !S) return; if(S.phase === 'fix') pzUp(p); else if(S.phase === 'combine') cbUp(p); else dfUp(p); }
var ptr = null;
cv.addEventListener('pointerdown', function(e){ if(!running) return; e.preventDefault(); ptr = e.pointerId; try{ cv.setPointerCapture(e.pointerId); }catch(x){} down(pos2(e)); });
cv.addEventListener('pointermove', function(e){ if(e.pointerId === ptr) move(pos2(e)); });
function pup(e){ if(e.pointerId === ptr){ ptr = null; up(pos2(e)); } }
cv.addEventListener('pointerup', pup); cv.addEventListener('pointercancel', pup);
cv.addEventListener('contextmenu', function(e){ e.preventDefault(); });
addEventListener('keydown', function(e){
  var o = shown();
  if(o){ if(e.code === 'Escape'){ if(o === 'shop') $('shopB').click(); else if(o === 'book') $('bookX').click(); } return; }   // Esc (B on a controller) closes the shop and the recipe book
  if(!running) return;
  if(e.code === 'Escape') menu();
  else if(e.code === 'Space' && S && S.phase === 'defend'){ e.preventDefault(); keyWr = true; if(!e.repeat){ var a = front(); if(a) wrench(a); } }
  else if(e.code === 'KeyR' && S && S.phase === 'defend' && !e.repeat){ var zz = S.D.pads.filter(function(q){ return q.tw && q.tw.off > 0; })[0]; if(zz) dfDown({x:zz.x, y:zz.y}); }   // R (Y on a controller) reboots a sleeping gadget
});
var keyWr = false;
addEventListener('keyup', function(e){ if(e.code === 'Space') keyWr = false; });
addEventListener('blur', function(){ keyWr = false; });
function front(){ var D = S.D; if(!D || D.over) return null; return live().filter(function(a){ return a.sh <= 0 && a.y > 50 && a.y < 462 && a.x < 950; }).sort(function(a, b){ return b.prog - a.prog; })[0] || null; }
// the spots a controller's d-pad can jump between, in canvas pixels
function spots(){
  if(!S || !running) return null; var r = [], z = S.pz, i;
  if(S.phase === 'fix'){
    if(!z) return r;
    if(z.type === 'cables' || z.type === 'reseat'){ z.left.forEach(function(l){ if(!z.done[l.k]) r.push([l.x, l.y]); }); z.right.forEach(function(q){ if(!z.done[q.k]) r.push([q.x, q.y]); }); }
    else if(z.type === 'virus'){ for(i = 0; i < 15; i++) r.push([VG.x + (i % 5 + .5)*VG.cw, VG.y + (Math.floor(i/5) + .5)*VG.ch]); }
    else for(i = 0; i < 4; i++) r.push([RB[i].x + RBW/2, RB[i].y + RBH/2]);
  } else if(S.phase === 'combine'){
    S.bench.forEach(function(b){ r.push([b.x, b.y]); }); r.push([BOOK.x + BOOK.w/2, BOOK.y + BOOK.h/2]); if(benchReady()) r.push([BATTLE.x + BATTLE.w/2, BATTLE.y + BATTLE.h/2]);
  } else {
    var D = S.D; D.tray.forEach(function(t, k){ r.push([TRAY.x + k*TRAY.gap, TRAY.y]); }); D.pads.forEach(function(q){ r.push([q.x, q.y]); });
    if(D.cd > 0) r.push([START.x + START.w/2, START.y + START.h/2]);
    live().forEach(function(a){ if(a.y > 50 && a.y < 462 && a.x < 950) r.push([a.x, a.y]); });
  }
  return r;
}

// ---------- update ----------
function update(dt){
  S.t += dt; if(S.msgT > 0) S.msgT -= dt; if(S.shake > 0) S.shake -= dt; if(S.pop){ S.pop.t -= dt; if(S.pop.t <= 0) S.pop = null; }
  if(S.phase === 'fix'){
    if(S.fixT > 0){ S.fixT -= dt; if(S.fixT <= 0){ S.fi++; S.st = 0; S.dfail = 0; if(S.fi >= S.L.dev.length) startCombine(); else newPuzzle(); } }
    else if(S.nextT > 0){ S.nextT -= dt; if(S.nextT <= 0) newPuzzle(); }
    else pzUpdate(dt);
  } else if(S.phase === 'defend'){ dfUpdate(dt); if(running && keyWr && S.D && !S.D.over && S.D.wr <= 0){ var a = front(); if(a) wrench(a); } }   // holding Space (X on a controller) keeps the wrenches coming
}
function tick(dt){ var n = Math.ceil(dt*45 - 1e-9) || 1, s = dt/n; while(n-- > 0){ update(s); if(!running) break; } }   // equal-sized steps

// ---------- drawing: gear ----------
function drawDev(id, x, y, s, fixed){
  if(cell(fixed ? 'gear-fixed' : 'gear-broken', DEVI.indexOf(id), 5, 3, x - s/2, y - s/2, s, s)) return;
  var d = DEV[id], u = s/100, i; g.save(); g.translate(x, y); g.scale(u, u);
  g.lineWidth = 4; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round'; g.fillStyle = d.c;
  function box(a, b, c, e, r, col){ if(col) g.fillStyle = col; rr(a, b, c, e, r); g.fill(); g.stroke(); }
  function dot(a, b, r, col){ g.fillStyle = col; g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); g.stroke(); }
  function line(a, b, c, e){ g.beginPath(); g.moveTo(a, b); g.lineTo(c, e); g.stroke(); }
  if(id === 'router'){ line(-24, 6, -32, -34); line(24, 6, 32, -34); box(-38, 4, 76, 28, 9); for(i = 0; i < 4; i++) dot(-21 + i*14, 18, 3.5, fixed ? '#7dff9a' : '#55607a'); }
  else if(id === 'microwave'){ box(-42, -28, 84, 56, 9); box(-34, -20, 50, 40, 5, '#2a3350'); dot(29, -9, 7, '#fff'); box(22, 6, 14, 9, 3, '#ff8a3a'); }
  else if(id === 'printer'){ box(-23, -38, 46, 30, 3, '#fff'); box(-40, -12, 80, 36, 9, d.c); box(-27, 20, 54, 12, 3, '#fff'); line(-14, 26, 14, 26); }
  else if(id === 'fan'){ box(-22, 30, 44, 10, 4); line(0, 30, 0, 14); dot(0, -8, 31, '#eafaf7'); g.fillStyle = d.c; for(i = 0; i < 3; i++){ g.save(); g.translate(0, -8); g.rotate(i*2.094 + (fixed ? S.t*6 : .4)); g.beginPath(); g.ellipse(0, -15, 8, 14, 0, 0, 7); g.fill(); g.stroke(); g.restore(); } dot(0, -8, 5, '#fff'); }
  else if(id === 'speaker'){ box(-27, -40, 54, 80, 9); dot(0, -19, 10, '#222840'); dot(0, 13, 18, '#222840'); dot(0, 13, 6, '#8f98b8'); }
  else if(id === 'ups'){ box(-9, -32, 18, 10, 3, '#c9c9d6'); box(-36, -24, 72, 52, 9, d.c); for(i = 0; i < 3; i++) box(-24 + i*17, -10, 11, 24, 3, fixed ? '#c8ff7a' : '#33503a'); }
  else if(id === 'projector'){ box(-40, -18, 80, 40, 11); dot(-17, 2, 14, '#9fe6ff'); dot(-17, 2, 6, '#fff'); line(12, -6, 30, -6); line(12, 4, 30, 4); line(-28, 22, -28, 30); line(28, 22, 28, 30); }
  else if(id === 'laptop'){ box(-33, -32, 66, 46, 6); box(-26, -25, 52, 32, 3, fixed ? '#9fe6ff' : '#2a3350'); g.fillStyle = '#c9cfe0'; g.beginPath(); g.moveTo(-36, 14); g.lineTo(36, 14); g.lineTo(44, 28); g.lineTo(-44, 28); g.closePath(); g.fill(); g.stroke(); }
  else if(id === 'drone'){ [[-32, -20], [32, -20], [-32, 20], [32, 20]].forEach(function(q){ line(0, 0, q[0], q[1]); g.fillStyle = '#eef'; g.beginPath(); g.ellipse(q[0], q[1], 16, 6, 0, 0, 7); g.fill(); g.stroke(); }); box(-16, -11, 32, 22, 8, d.c); dot(0, 2, 5, '#222840'); }
  else if(id === 'webcam'){ g.fillStyle = '#8f98b8'; g.beginPath(); g.moveTo(0, 8); g.lineTo(-22, 34); g.lineTo(22, 34); g.closePath(); g.fill(); g.stroke(); dot(0, -8, 24, d.c); dot(0, -8, 12, '#222840'); dot(-4, -12, 3.5, '#fff'); }
  else if(id === 'server'){ box(-29, -40, 58, 80, 7); for(i = 0; i < 4; i++){ box(-22, -32 + i*18, 44, 11, 3, '#222840'); dot(15, -26.5 + i*18, 2.5, fixed ? '#7dff9a' : '#ff5a5a'); } }
  else if(id === 'heater'){ line(-22, 30, -26, 38); line(22, 30, 26, 38); box(-34, -32, 68, 62, 11); g.strokeStyle = fixed ? '#ffd23a' : '#7a3024'; for(i = 0; i < 5; i++) line(-22, -20 + i*10, 22, -20 + i*10); g.strokeStyle = INK; }
  else if(id === 'dish'){ box(-22, 28, 44, 10, 4, '#8f98b8'); line(0, 28, 6, 4); g.fillStyle = d.c; g.save(); g.translate(2, -8); g.rotate(-.6); g.beginPath(); g.ellipse(0, 0, 36, 20, 0, 0, Math.PI); g.closePath(); g.fill(); g.stroke(); line(0, 0, 0, -22); g.restore(); dot(-11, -26, 5, '#ff8a3a'); }
  else if(id === 'strip'){ g.beginPath(); g.moveTo(44, 2); g.quadraticCurveTo(58, 2, 54, 22); g.stroke(); box(-44, -13, 88, 28, 9); for(i = 0; i < 3; i++){ box(-33 + i*24, -6, 16, 14, 3, '#c9cfe0'); line(-28 + i*24, -1, -28 + i*24, 3); line(-22 + i*24, -1, -22 + i*24, 3); } }
  else { box(-23, -40, 46, 80, 7); dot(0, -24, 7, fixed ? '#7dff9a' : '#55607a'); box(-14, -8, 28, 6, 2, '#222840'); box(-14, 4, 28, 6, 2, '#222840'); line(-12, 26, 12, 26); }
  if(!fixed){
    g.strokeStyle = '#8f98b8'; g.lineWidth = 4; var w = Math.sin(S.t*3)*4; g.beginPath(); g.moveTo(26, -36); g.bezierCurveTo(34 + w, -46, 20 - w, -54, 30 + w, -64); g.stroke();
    g.strokeStyle = '#ffd23a'; g.lineWidth = 3; g.beginPath(); g.moveTo(-40, -30); g.lineTo(-32, -36); g.lineTo(-36, -42); g.lineTo(-28, -48); g.stroke();
  } else { g.fillStyle = '#fff'; star(34, -36, 9 + Math.sin(S.t*5)*2); }
  g.restore();
}
function star(x, y, r){ g.beginPath(); for(var i = 0; i < 8; i++){ var a = i*Math.PI/4, q = i % 2 ? r*.35 : r; g.lineTo(x + Math.cos(a)*q, y + Math.sin(a)*q); } g.closePath(); g.fill(); }
function drawGad(id, x, y, s, mega){
  if(cell(mega ? 'gadgets-mega' : 'gadgets', GADI.indexOf(id), 4, 2, x - s/2, y - s/2, s, s)) return;
  var d = GAD[id];
  g.fillStyle = mega ? '#ffd23a' : '#7d87a8'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y + s*.34, s*.44, s*.15, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = d.col; g.beginPath(); g.arc(x, y, s*.36, 0, 7); g.globalAlpha = .35; g.fill(); g.globalAlpha = 1;
  drawDev(d.a, x - s*.13, y + s*.06, s*.62, true); drawDev(d.b, x + s*.17, y - s*.14, s*.5, true);
  g.strokeStyle = '#d9c38a'; g.lineWidth = Math.max(3, s*.06); g.beginPath(); g.moveTo(x - s*.05, y - s*.1); g.lineTo(x + s*.1, y + s*.08); g.stroke();
  if(mega){ g.fillStyle = '#ffd23a'; g.strokeStyle = INK; g.lineWidth = 2; star(x - s*.32, y - s*.3, s*.14); g.stroke(); }
}
function drawPart(k, x, y, s, hole){
  // 0 memory stick, 1 fan, 2 chip, 3 battery, 4 plug
  if(!hole && cell('parts', k === 4 ? 4 : k, 4, 2, x - s/2, y - s/2, s, s)) return;
  g.save(); g.translate(x, y); g.scale(s/60, s/60); g.lineWidth = 4; g.strokeStyle = hole ? '#8f98b8' : INK; g.lineJoin = 'round'; if(hole) g.setLineDash([7, 6]);
  var col = ['#4ad06a', '#9fe6ff', '#39405c', '#ffd23a', '#ff8a3a'][k]; g.fillStyle = hole ? 'rgba(10,16,34,.55)' : col;
  if(k === 0){ rr(-30, -11, 60, 22, 3); g.fill(); g.stroke(); if(!hole){ g.fillStyle = '#222840'; for(var i = 0; i < 4; i++) g.fillRect(-24 + i*13, -5, 9, 10); } }
  else if(k === 1){ g.beginPath(); g.arc(0, 0, 26, 0, 7); g.fill(); g.stroke(); if(!hole){ g.beginPath(); g.moveTo(-18, -18); g.lineTo(18, 18); g.moveTo(18, -18); g.lineTo(-18, 18); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill(); g.stroke(); } }
  else if(k === 2){ rr(-22, -22, 44, 44, 4); g.fill(); g.stroke(); if(!hole){ g.fillStyle = '#c9cfe0'; g.fillRect(-11, -11, 22, 22); } }
  else if(k === 3){ rr(-13, -28, 26, 56, 11); g.fill(); g.stroke(); if(!hole){ g.fillStyle = INK; g.fillRect(-4, -18, 8, 3); g.fillRect(-1.5, -20.5, 3, 8); } }
  else { g.beginPath(); g.moveTo(0, -28); g.lineTo(27, 22); g.lineTo(-27, 22); g.closePath(); g.fill(); g.stroke(); if(!hole){ g.fillStyle = '#fff'; g.fillRect(-9, 4, 6, 10); g.fillRect(3, 4, 6, 10); } }
  g.restore();
}
var JP = [['jacob-idle', 0], ['jacob-work', 0], ['jacob-cheer', 1], ['jacob-cheer', 2], ['jacob-idle', 2], ['jacob-idle', 3], ['jacob-cheer', 3], ['jacob-work', 3]];
function drawJacob(x, y, s, pose){
  // pose: 0 idle, 1 working, 2 cheering, 3 throwing, 4 puzzled, 5 idea, 6 ducking, 7 job done
  var P = JP[pose] || JP[0], sheet = P[0], ci = P[1];
  if(pose === 1 && S.pz) ci = S.pz.type === 'cables' ? 1 : S.pz.type === 'reseat' ? 0 : 2;
  if(img[sheet]){
    var jb = pose === 1 ? Math.sin(S.t*9)*2.5*s : pose === 2 ? -Math.abs(Math.sin(S.t*7))*10*s : 0;
    cell(sheet, ci, 2, 2, x - 95*s, y - 190*s + jb, 190*s, 190*s); return;
  }
  if(pose > 3) pose = pose === 4 || pose === 5 ? 0 : 2;
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 3.5;
  var bob = pose === 1 ? Math.sin(S.t*10)*2 : pose === 2 ? -Math.abs(Math.sin(S.t*7))*10 : 0; g.translate(0, bob);
  g.fillStyle = '#2b3558'; rr(-17, -64, 14, 60, 5); g.fill(); g.stroke(); rr(3, -64, 14, 60, 5); g.fill(); g.stroke();
  g.fillStyle = '#fff'; rr(-21, -8, 20, 9, 4); g.fill(); g.stroke(); rr(1, -8, 20, 9, 4); g.fill(); g.stroke();
  g.fillStyle = '#2a8cff'; rr(-25, -122, 50, 64, 13); g.fill(); g.stroke();
  g.strokeStyle = '#ffd23a'; g.lineWidth = 3; g.beginPath(); g.moveTo(-10, -120); g.lineTo(0, -94); g.lineTo(10, -120); g.stroke();
  g.strokeStyle = INK; g.fillStyle = '#fff'; g.lineWidth = 2.5; rr(-7, -96, 14, 17, 2); g.fill(); g.stroke();
  // arms
  g.lineWidth = 12; g.strokeStyle = '#2a8cff';
  function arm(x0, x1, y1){ g.strokeStyle = '#2a8cff'; g.lineWidth = 12; g.beginPath(); g.moveTo(x0, -112); g.lineTo(x1, y1); g.stroke(); g.fillStyle = '#f1c9a5'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(x1, y1, 7.5, 0, 7); g.fill(); g.stroke(); }
  if(pose === 2){ arm(-24, -44, -160); arm(24, 44, -160); }
  else if(pose === 3){ arm(-24, -34, -78); arm(24, 50, -140); }
  else if(pose === 1){ arm(-24, -34, -78); arm(24, 48, -96 + Math.sin(S.t*10)*5); g.strokeStyle = '#ff8a3a'; g.lineWidth = 5; g.beginPath(); g.moveTo(50, -98); g.lineTo(66, -108); g.stroke(); }
  else { arm(-24, -34, -76); arm(24, 34, -76); g.strokeStyle = '#ff8a3a'; g.lineWidth = 5; g.beginPath(); g.moveTo(36, -74); g.lineTo(46, -58); g.stroke(); }
  // head, hair, headset
  g.strokeStyle = INK; g.lineWidth = 3.5; g.fillStyle = '#f1c9a5'; g.beginPath(); g.arc(0, -144, 23, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#5b3a22'; g.beginPath(); g.arc(0, -148, 23, Math.PI*1.02, Math.PI*1.98); g.quadraticCurveTo(0, -158, -23, -147); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = '#39405c'; g.lineWidth = 5; g.beginPath(); g.arc(0, -146, 27, Math.PI*1.1, Math.PI*1.9); g.stroke(); g.fillStyle = '#39405c'; g.strokeStyle = INK; g.lineWidth = 2.5; rr(-31, -150, 9, 16, 4); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(-8, -144, 2.6, 0, 7); g.arc(9, -144, 2.6, 0, 7); g.fill();
  g.lineWidth = 2.5; g.beginPath(); if(pose === 2 || pose === 3){ g.arc(0, -137, 8, .1, Math.PI - .1); g.closePath(); g.fillStyle = '#fff'; g.fill(); } else g.arc(0, -138, 7, .2, Math.PI - .2); g.stroke();
  g.restore();
}
function drawAlien(a){
  var d = a.def, x = a.x, y = a.y, r = a.r, i, w = Math.sin(a.wob)*2;
  g.save();
  if(a.flash > 0) g.globalAlpha = .6;
  if(d.boss){
    y += Math.sin(a.wob*.4)*4;
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x, a.y + r*.9, r*.9, r*.25, 0, 0, 7); g.fill();
    if(!pic('boss-' + d.boss, x, y - r*.1, r*2.9)){
      g.strokeStyle = INK; g.lineWidth = 4; g.fillStyle = '#9fe6ff'; g.beginPath(); g.arc(x, y - r*.25, r*.5, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#6fdc5a'; g.beginPath(); g.arc(x, y - r*.3, r*.22, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x - 4, y - r*.33, 2.5, 0, 7); g.arc(x + 4, y - r*.33, 2.5, 0, 7); g.fill();
      g.fillStyle = d.c; g.beginPath(); g.ellipse(x, y, r, r*.36, 0, 0, 7); g.fill(); g.stroke();
      for(i = -2; i <= 2; i++){ g.fillStyle = Math.floor(S.t*4 + i) % 2 ? '#ffd23a' : '#ff5a5a'; g.beginPath(); g.arc(x + i*r*.36, y + r*.08, 4.5, 0, 7); g.fill(); }
      if(d.boss >= 2){ g.strokeStyle = '#58c8ff'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - r*.7, y - r*.2); g.lineTo(x - r*.9, y - r*.8); g.moveTo(x + r*.7, y - r*.2); g.lineTo(x + r*.9, y - r*.8); g.stroke(); }
      if(d.boss === 3){ g.fillStyle = '#ffd23a'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 10, y - r*.5); g.lineTo(x - 10, y - r*.72); g.lineTo(x - 4, y - r*.6); g.lineTo(x, y - r*.76); g.lineTo(x + 4, y - r*.6); g.lineTo(x + 10, y - r*.72); g.lineTo(x + 10, y - r*.5); g.closePath(); g.fill(); g.stroke(); }
    }
    if(a.sh > 0){ g.strokeStyle = '#9fe6ff'; g.lineWidth = 5; g.globalAlpha = .6 + Math.sin(S.t*12)*.3; g.beginPath(); g.arc(x, y - r*.1, r*1.15, 0, 7); g.stroke(); g.fillStyle = 'rgba(159,230,255,.2)'; g.fill(); }
  } else {
    g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(x, y + r*.8 + (d.fly ? 8 : 0), r*.8, r*.25, 0, 0, 7); g.fill();
    if(d.fly) y -= 6 + Math.sin(a.wob*.5)*4;
    if(!cell('aliens', ALI.indexOf(a.type), 4, 2, x - r*1.5, y - r*1.7, r*3, r*3)){
      g.strokeStyle = INK; g.lineWidth = 3; g.fillStyle = d.c;
      if(a.type === 'zoomer'){ g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(x + r, y - 4); g.lineTo(x + r + 14, y - 4); g.moveTo(x + r, y + 4); g.lineTo(x + r + 10, y + 4); g.stroke(); g.strokeStyle = INK; }
      if(a.type === 'floater'){ g.fillStyle = 'rgba(200,240,255,.6)'; g.beginPath(); g.arc(x, y - 2, r*1.15, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = d.c; }
      g.beginPath(); g.ellipse(x, y, r + w*.3, r - w*.3, 0, 0, 7); g.fill(); g.stroke();
      if(a.type === 'floater'){ for(i = -1; i <= 1; i++){ g.beginPath(); g.moveTo(x + i*r*.5, y + r*.8); g.lineTo(x + i*r*.5 + w, y + r*1.5); g.stroke(); } }
      if(a.type === 'clunk'){ g.fillStyle = '#6b7390'; rr(x - r, y - r*.2, r*2, r*.7, 4); g.fill(); g.stroke(); g.fillStyle = '#c9cfe0'; g.beginPath(); g.arc(x - r*.6, y + r*.15, 2.5, 0, 7); g.arc(x + r*.6, y + r*.15, 2.5, 0, 7); g.fill(); }
      if(a.type === 'splitter'){ g.fillStyle = d.c; g.beginPath(); g.arc(x - r*.55, y - r*.75, r*.5, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(x + r*.55, y - r*.75, r*.5, 0, 7); g.fill(); g.stroke(); eye(x - r*.55, y - r*.78, r*.2); eye(x + r*.55, y - r*.78, r*.2); }
      else if(a.type === 'glitch'){ g.fillStyle = '#16203a'; rr(x - r*.62, y - r*.55, r*1.24, r*.9, 3); g.fill(); g.stroke(); g.fillStyle = '#7dffef'; for(i = 0; i < 5; i++) g.fillRect(x - r*.5 + ((i*37 + Math.floor(S.t*12)*13) % 10)*r*.09, y - r*.45 + i*r*.16, r*.3, 2); }
      else if(a.type === 'clunk'){ eye(x - r*.3, y - r*.45, r*.2); eye(x + r*.3, y - r*.45, r*.2); }
      else if(a.type === 'blip'){ g.beginPath(); g.moveTo(x, y - r*.8); g.lineTo(x + w, y - r*1.5); g.stroke(); eye(x + w, y - r*1.55, r*.36); g.beginPath(); g.arc(x, y + r*.15, r*.4, .2, Math.PI - .2); g.stroke(); }
      else { eye(x - r*.32, y - r*.2, r*.26); eye(x + r*.32, y - r*.2, r*.26); }
    }
    if(a.burn > 0 && img.fx){ var fl = r*(1.5 + Math.sin(S.t*14 + a.wob)*.15); g.save(); g.translate(x, y - r*.7); g.rotate(-Math.PI/2); cell('fx', 2, 2, 2, -fl*.25, -fl*.4, fl, fl*.8); g.restore(); }
    else if(a.burn > 0){ g.fillStyle = '#ff8a2a'; for(i = 0; i < 3; i++){ g.beginPath(); g.arc(x - r*.6 + i*r*.6, y - r - 4 - Math.abs(Math.sin(S.t*9 + i))*6, 4, 0, 7); g.fill(); } }
    if(a.slow > 0){ g.strokeStyle = '#58c8ff'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r + 5, S.t*4, S.t*4 + 4); g.stroke(); }
  }
  g.restore();
  if(a.hp < a.max){ var bw = d.boss ? 90 : 30, by = a.y - r*(d.boss ? 1.5 : 1.9) - (d.fly ? 8 : 0); g.fillStyle = INK; rr(x - bw/2 - 2, by - 2, bw + 4, d.boss ? 12 : 8, 3); g.fill(); g.fillStyle = a.hp/a.max > .5 ? '#6fdc5a' : a.hp/a.max > .25 ? '#ffd23a' : '#ff5a5a'; g.fillRect(x - bw/2, by, bw*Math.max(0, a.hp/a.max), d.boss ? 8 : 4); }
}
function eye(x, y, r){ g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x - r*.25, y, r*.45, 0, 7); g.fill(); g.fillStyle = '#fff'; }

// ---------- drawing: screens ----------
function hud(){
  g.fillStyle = 'rgba(10,18,40,.88)'; g.fillRect(0, 0, W, 46);
  txt((S.L.boss ? 'BOSS: ' : (S.n + 1) + '. ') + S.L.name, 16, 24, 19, '#fff', 'left');
  var ph = ['fix', 'combine', 'defend'], lab = ['1 FIX', '2 COMBINE', '3 DEFEND'];
  if(S.phase !== 'defend') ph.forEach(function(p, i){ var on = S.phase === p, x = 420 + i*122; g.fillStyle = on ? '#22b86a' : 'rgba(255,255,255,.12)'; rr(x - 56, 9, 112, 28, 14); g.fill(); txt(lab[i], x, 24, 15, on ? '#fff' : '#9fb0d0'); });
  g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.arc(MENU.x, MENU.y, 19, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineCap = 'round';
  for(var i = -1; i <= 1; i++){ g.beginPath(); g.moveTo(MENU.x - 9, MENU.y + i*6); g.lineTo(MENU.x + 9, MENU.y + i*6); g.stroke(); }
}
function msgBar(y){
  if(S.msgT <= 0 || !S.msg) return;
  g.font = 'bold 18px ' + FONT; var w = Math.min(900, g.measureText(S.msg).width + 40), small = g.measureText(S.msg).width > 860;
  g.globalAlpha = Math.min(1, S.msgT*3); g.fillStyle = 'rgba(10,18,40,.9)'; rr(480 - w/2, y - 19, w, 38, 19); g.fill(); g.strokeStyle = '#6fe3ff'; g.lineWidth = 2; g.stroke();
  txt(S.msg, 480, y + 1, small ? 14 : 18, '#fff');
  if(img.faces && w < 860){ var fc = S.phase === 'defend' ? (S.D && S.D.hp <= 4 ? 2 : 0) : S.pop || S.fixT > 0 ? 3 : (S.pz && S.pz.bad > 0) ? 2 : 1, fx0 = 480 - w/2 - 20; g.fillStyle = '#16203a'; g.beginPath(); g.arc(fx0, y, 27, 0, 7); g.fill(); g.strokeStyle = '#6fe3ff'; g.lineWidth = 2; g.stroke(); cell('faces', fc, 2, 2, fx0 - 25, y - 26, 50, 50); }
  g.globalAlpha = 1;
}
function bench(){
  if(img['bg-bench']){ g.drawImage(img['bg-bench'], 0, 0, W, H); g.fillStyle = 'rgba(10,18,40,.35)'; g.fillRect(0, 0, W, H); return; }
  var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#22345c'); gr.addColorStop(1, '#16223f'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,.05)'; for(var x = 20; x < W; x += 40) for(var y = 60; y < 330; y += 40){ g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
  g.fillStyle = '#7a5a3a'; g.fillRect(0, 470, W, 90); g.fillStyle = '#93704a'; g.fillRect(0, 470, W, 10);
}
function drawFix(){
  bench(); var z = S.pz, id = S.L.dev[S.fi], fixed = S.fixT > 0, i;
  // left: the thing being fixed and Jacob
  g.fillStyle = 'rgba(10,18,40,.6)'; rr(14, 58, 222, 404, 18); g.fill();
  txt('Fixing ' + (S.fi + 1) + ' of ' + S.L.dev.length + (stages() > 1 ? '  ·  step ' + (S.st + 1) + ' of ' + stages() : ''), 125, 80, 15, '#9fe6ff'); txt('Network ' + (10 - S.lost) + ' / 10', 125, 98, 13, S.lost ? '#ff8a8a' : '#7dff9a');
  drawDev(id, 125, 168, 130, fixed); txt(DEV[id].n, 125, 250, 20, '#fff');
  txt(fixed ? 'FIXED!' : 'BROKEN', 125, 276, 15, fixed ? '#7dff9a' : '#ff8a8a');
  drawJacob(125, 462, .92, fixed ? 7 : z.bad > 0 ? 4 : 1);
  // queue of gear along the bottom
  S.L.dev.forEach(function(d, j){ var x = 300 + j*74; g.fillStyle = j === S.fi ? 'rgba(111,227,255,.3)' : 'rgba(10,18,40,.5)'; rr(x - 32, 486, 64, 64, 12); g.fill(); drawDev(d, x, 518, 50, j < S.fi || (j === S.fi && fixed)); });
  // puzzle panel
  g.fillStyle = 'rgba(10,18,40,.55)'; rr(254, 58, 692, 404, 18); g.fill(); if(z.bad > 0){ g.strokeStyle = '#ff5a5a'; g.lineWidth = 5; g.stroke(); }
  txt(z.how, 600, 82, z.how.length > 52 ? 16 : 18, '#fff');
  for(i = 0; i < 3; i++){ g.fillStyle = i < z.strikes ? '#ff5a5a' : 'rgba(255,255,255,.2)'; g.beginPath(); g.arc(276 + i*20, 82, 7, 0, 7); g.fill(); if(i < z.strikes) txt('×', 276 + i*20, 82, 13, '#fff'); }
  var ck = Math.max(0, z.clock/z.lim), low = ck < .3; g.fillStyle = 'rgba(0,0,0,.4)'; rr(300, 99, 600, 10, 5); g.fill(); if(ck > 0 && !fixed){ g.fillStyle = low ? (Math.sin(S.t*12) > 0 ? '#ff5a5a' : '#ffb03a') : ck < .6 ? '#ffd23a' : '#4ad06a'; rr(300, 99, Math.max(10, 600*ck), 10, 5); g.fill(); }
  if(z.type === 'cables'){
    z.left.forEach(function(l){ var r = z.right[l.k]; if(z.done[l.k]){ g.strokeStyle = INK; g.lineWidth = 13; cable(l, r); g.strokeStyle = PCOL[l.k]; g.lineWidth = 8; cable(l, r); } });
    if(z.drag && z.sel !== null){ var l0 = z.left.filter(function(l){ return l.k === z.sel; })[0]; g.strokeStyle = PCOL[z.sel]; g.lineWidth = 8; cable(l0, z.drag); }
    z.right.forEach(function(r){ g.fillStyle = '#c9cfe0'; g.strokeStyle = INK; g.lineWidth = 4; rr(r.x - 30, r.y - 28, 76, 56, 10); g.fill(); g.stroke(); var vis = z.done[r.k] || shown2(z); g.fillStyle = vis ? PCOL[r.k] : '#7c849c'; g.beginPath(); g.arc(r.x, r.y, 19, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; if(vis){ g.fillRect(r.x - 9, r.y - 4, 5, 8); g.fillRect(r.x + 4, r.y - 4, 5, 8); } else txt('?', r.x, r.y + 1, 22, INK); if(z.sw > 0 && (r === z.swA || r === z.swB)){ g.strokeStyle = '#fff'; g.lineWidth = 5; g.globalAlpha = z.sw/.45; rr(r.x - 36, r.y - 34, 88, 68, 13); g.stroke(); g.globalAlpha = 1; } });
    z.left.forEach(function(l){ var on = z.sel === l.k; g.strokeStyle = INK; g.lineWidth = 4; g.fillStyle = '#39405c'; rr(l.x - 62, l.y - 16, 40, 32, 6); g.fill(); g.stroke(); g.fillStyle = PCOL[l.k]; rr(l.x - 30, l.y - 24, 58, 48, 10); g.fill(); g.stroke(); if(on){ g.strokeStyle = '#fff'; g.lineWidth = 4; rr(l.x - 36, l.y - 30, 70, 60, 13); g.stroke(); } if(z.done[l.k]){ g.fillStyle = '#fff'; txt('✓', l.x, l.y, 26, '#fff'); } });
  } else if(z.type === 'reseat'){
    g.fillStyle = '#1f6a4a'; g.strokeStyle = INK; g.lineWidth = 4; rr(290, 120, 620, 180, 14); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 3; for(i = 0; i < 6; i++){ g.beginPath(); g.moveTo(300 + i*110, 130); g.lineTo(340 + i*110, 290); g.stroke(); }
    txt('Loose parts', 600, 348, 15, '#9fe6ff');
    z.right.forEach(function(r){ g.fillStyle = z.sw > 0 && (r === z.swA || r === z.swB) ? 'rgba(255,255,255,' + (.25 + .5*z.sw/.45) + ')' : 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(r.x, r.y, 44, 0, 7); g.fill(); if(z.done[r.k]) drawPart(r.k, r.x, r.y, 78); else drawPart(r.k, r.x, r.y, 78, true); });
    z.left.forEach(function(l){ if(z.done[l.k]) return; var on = z.sel === l.k, px = on && z.drag ? z.drag.x : l.x, py = on && z.drag ? z.drag.y : l.y; if(on){ g.fillStyle = 'rgba(111,227,255,.3)'; g.beginPath(); g.arc(px, py, 46, 0, 7); g.fill(); } drawPart(l.k, px, py, 78); });
  } else if(z.type === 'virus'){
    for(i = 0; i < 15; i++){
      var cx = VG.x + (i % 5)*VG.cw, cy = VG.y + Math.floor(i/5)*VG.ch; g.fillStyle = (i + Math.floor(i/5)) % 2 ? '#1c2c52' : '#22345f'; rr(cx + 4, cy + 4, VG.cw - 8, VG.ch - 8, 12); g.fill();
      var mx = cx + VG.cw/2, my = cy + VG.ch/2;
      if(isBug(z.cells[i])){ if(z.cells[i] === 3){ g.fillStyle = 'rgba(159,230,255,.3)'; g.strokeStyle = '#9fe6ff'; g.lineWidth = 5; g.beginPath(); g.arc(mx, my, 44, 0, 7); g.fill(); g.stroke(); } if(!cell('parts', 6, 4, 2, mx - 36, my - 36, 72, 72)){ var wb = Math.sin(S.t*8 + i)*3; g.fillStyle = '#b05aff'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(mx, my + wb, 24, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(mx - 10, my - 20 + wb); g.lineTo(mx - 18, my - 36 + wb); g.moveTo(mx + 10, my - 20 + wb); g.lineTo(mx + 18, my - 36 + wb); g.stroke(); eye(mx - 9, my - 3 + wb, 7); eye(mx + 9, my - 3 + wb, 7); g.beginPath(); g.moveTo(mx - 8, my + 12 + wb); g.lineTo(mx + 8, my + 12 + wb); g.stroke(); } }
      else if(z.cells[i] === 2){ if(!cell('parts', 7, 4, 2, mx - 34, my - 34, 68, 68)){ g.fillStyle = '#ffd23a'; g.strokeStyle = INK; g.lineWidth = 3; rr(mx - 28, my - 16, 56, 40, 6); g.fill(); g.stroke(); rr(mx - 28, my - 24, 26, 12, 4); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(mx - 9, my, 2.5, 0, 7); g.arc(mx + 9, my, 2.5, 0, 7); g.fill(); g.beginPath(); g.arc(mx, my + 5, 8, .2, Math.PI - .2); g.stroke(); } }
      if(z.zap && z.zap.i === i){ g.fillStyle = '#fff'; star(mx, my, 40*z.zap.t*4); }
    }
  } else {
    for(i = 0; i < 4; i++){
      var lit = z.lit === i || (z.press > 0 && z.pressB === i); g.fillStyle = INK; rr(RB[i].x, RB[i].y + 6, RBW, RBH, 20); g.fill();
      g.fillStyle = RBC[i]; g.globalAlpha = lit ? 1 : .38; rr(RB[i].x, RB[i].y - (lit ? 0 : 4), RBW, RBH, 20); g.fill(); g.globalAlpha = 1; g.strokeStyle = lit ? '#fff' : INK; g.lineWidth = lit ? 6 : 4; g.stroke();
    }
    txt(z.ph === 'show' ? 'Watch...' : (z.rev ? 'Backwards! ' : 'Your turn! ') + z.pos + ' of ' + z.seq.length, 600, 436, 18, z.ph === 'show' ? '#ffd23a' : '#7dff9a');
  }
  if(fixed){ g.fillStyle = 'rgba(34,184,106,.92)'; rr(470, 230, 260, 76, 22); g.fill(); txt('FIXED!', 600, 268, 40, '#fff'); }
  hud(); msgBar(442);
}
function cable(a, b){ g.beginPath(); g.moveTo(a.x + 20, a.y); g.bezierCurveTo(a.x + 200, a.y, b.x - 200, b.y, b.x - 10, b.y); g.stroke(); }
function tile(it, x, y, s, on, glow){
  g.fillStyle = on ? 'rgba(111,227,255,.35)' : 'rgba(10,18,40,.6)'; rr(x - s/2, y - s/2, s, s, 16); g.fill();
  if(glow){ g.strokeStyle = '#ffd23a'; g.lineWidth = 4 + Math.sin(S.t*8)*2; g.stroke(); } else if(on){ g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke(); }
  if(it.kind === 'gad' || it.kind === undefined) drawGad(it.id, x, y - 4, s*.8, it.mega); else drawDev(it.id, x, y - 6, s*.72, true);
}
function drawCombine(){
  bench(); g.fillStyle = 'rgba(10,18,40,.5)'; rr(40, 150, 880, 230, 22); g.fill();
  if(img['bg-bench']){ g.fillStyle = 'rgba(10,18,40,.6)'; rr(220, 62, 520, 66, 18); g.fill(); }
  txt('Drag two things together to invent a gadget', 480, 84, 20, '#fff'); txt('or tap one, then tap the other', 480, 110, 15, '#9fe6ff');
  drawJacob(92, 548, .78, S.pop ? 2 : benchReady() ? 5 : S.miss >= 2 ? 4 : 0);
  var pt = S.sel && S.miss >= 2 ? partner(S.sel) : null;
  if(S.pop){ var k = Math.min(1, (1.8 - S.pop.t)*5); g.globalAlpha = Math.min(.55, S.pop.t); g.fillStyle = '#ffd23a'; g.save(); g.translate(S.pop.it.x, S.pop.it.y); g.rotate(S.t); star(0, 0, 120*k); g.restore(); g.globalAlpha = 1; }
  S.bench.forEach(function(it){
    var on = S.sel === it, dx = on && S.drag && S.drag.moved ? S.drag.x : it.x, dy = on && S.drag && S.drag.moved ? S.drag.y : it.y; if(on && S.drag && S.drag.moved) return;
    tile(it, dx, dy, 116, on, it === pt); var nm = it.kind === 'gad' ? (it.mega ? 'MEGA ' : '') + GAD[it.id].n : DEV[it.id].n; txt(nm, it.x, it.y + 74, nm.length > 14 ? 12 : 14, it.kind === 'gad' ? '#ffd23a' : '#fff');
  });
  if(S.sel && S.drag && S.drag.moved) tile(S.sel, S.drag.x, S.drag.y, 112, true);
  g.fillStyle = '#4a6fd0'; rr(BOOK.x, BOOK.y, BOOK.w, BOOK.h, 22); g.fill(); if(cell('icons', 4, 4, 2, BOOK.x + 6, BOOK.y + 5, 34, 34)) txt('Recipe book', BOOK.x + BOOK.w/2 + 16, BOOK.y + 23, 16, '#fff'); else txt('Recipe book', BOOK.x + BOOK.w/2, BOOK.y + 23, 17, '#fff');
  if(benchReady()){ var pu = 1 + Math.sin(S.t*6)*.03; g.save(); g.translate(480, BATTLE.y + 33); g.scale(pu, pu); g.fillStyle = '#0f6a3a'; rr(-130, -27, 260, 66, 33); g.fill(); g.fillStyle = '#22b86a'; rr(-130, -33, 260, 66, 33); g.fill(); txt('To battle!', 0, 1, 28, '#fff'); g.restore(); }
  if(S.pop && S.pop.isNew){ g.fillStyle = '#ff4f9a'; rr(S.pop.it.x - 62, S.pop.it.y - 92, 124, 28, 14); g.fill(); txt('NEW RECIPE!', S.pop.it.x, S.pop.it.y - 77, 15, '#fff'); }
  hud(); msgBar(500);
}
function drawDefend(){
  var D = S.D, m = D.m, i;
  g.save(); if(S.shake > 0) g.translate((Math.random() - .5)*8, (Math.random() - .5)*8);
  if(img[m.bg]){ g.drawImage(img[m.bg], 0, 0, W, H); g.fillStyle = 'rgba(10,18,40,' + m.dim + ')'; g.fillRect(0, 0, W, H); }
  else { g.fillStyle = m.a; g.fillRect(0, 0, W, H); g.fillStyle = m.b; for(var x = 0; x < W; x += 80) for(var y = 0; y < H; y += 80) if((x/80 + y/80) % 2) g.fillRect(x, y, 80, 80); }
  // path
  g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = img[m.bg] ? 'rgba(10,18,40,.6)' : 'rgba(10,18,40,.35)'; g.lineWidth = 58; pathLine(m); g.strokeStyle = img[m.bg] ? m.lane : m.road; g.lineWidth = 48; pathLine(m);
  g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 4; g.setLineDash([4, 26]); g.lineDashOffset = S.t*30; pathLine(m); g.setLineDash([]);
  // the server room and Jacob
  var ex = m.end[0], ey = m.end[1];
  if(!pic('base', ex - 22, ey - 22, 118)){ g.fillStyle = '#2a8cff'; g.strokeStyle = INK; g.lineWidth = 4; rr(ex - 74, ey - 50, 84, 92, 12); g.fill(); g.stroke(); g.fillStyle = '#16203a'; rr(ex - 62, ey - 18, 60, 50, 6); g.fill(); g.strokeStyle = '#9fe6ff'; g.lineWidth = 4; for(i = 1; i <= 3; i++){ g.beginPath(); g.arc(ex - 32, ey - 18, i*8, Math.PI*1.25, Math.PI*1.75); g.stroke(); } for(i = 0; i < 3; i++){ g.fillStyle = Math.floor(S.t*3 + i) % 2 ? '#7dff9a' : '#3aa0ff'; g.beginPath(); g.arc(ex - 50 + i*18, ey + 4, 4, 0, 7); g.fill(); } }
  drawJacob(ex + 44, ey + 52, .46, D.throwT > 0 ? 3 : D.fx.some(function(f){ return f.k === 'ouch'; }) ? 6 : D.over ? 2 : 0);
  // pads and gadgets
  var placing = D.sel !== null && D.sel < D.tray.length;
  D.pads.forEach(function(p){
    if(!p.tw){
      if(placing){ g.fillStyle = 'rgba(125,255,154,' + (.3 + Math.sin(S.t*7)*.12) + ')'; g.beginPath(); g.ellipse(p.x, p.y + 2, 42, 27, 0, 0, 7); g.fill(); }
      if(!cell('gadgets', 7, 4, 2, p.x - 36, p.y - 52, 72, 72)){ g.fillStyle = placing ? 'rgba(125,255,154,.5)' : 'rgba(10,18,40,.4)'; g.strokeStyle = placing ? '#7dff9a' : 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.setLineDash([8, 6]); g.beginPath(); g.arc(p.x, p.y, 32 + (placing ? Math.sin(S.t*7)*3 : 0), 0, 7); g.fill(); g.stroke(); g.setLineDash([]); txt('+', p.x, p.y + 1, 30, placing ? '#fff' : 'rgba(255,255,255,.8)'); }
      return;
    }
    var tw = p.tw, st = stat(tw);
    if(tw.id === 'jammer' && tw.off <= 0){ var k = (tw.pulse % 1.2)/1.2; g.strokeStyle = 'rgba(88,200,255,' + (.6 - k*.6) + ')'; g.lineWidth = 4; g.beginPath(); g.arc(p.x, p.y, st.range*k, 0, 7); g.stroke(); }
    if(tw.id === 'firewall' && tw.off <= 0){ g.fillStyle = 'rgba(255,106,42,' + (.12 + Math.sin(S.t*6)*.05) + ')'; g.beginPath(); g.arc(p.x, p.y, st.range, 0, 7); g.fill(); }
    if(D.cd > 0 && st.range < 999){ g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2; g.setLineDash([6, 8]); g.beginPath(); g.arc(p.x, p.y, st.range, 0, 7); g.stroke(); g.setLineDash([]); }
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(p.x, p.y + (img.gadgets ? 16 : 26), 36, 12, 0, 0, 7); g.fill();
    if(tw.off > 0) g.globalAlpha = .45;
    if(img.gadgets) drawGad(tw.id, p.x, p.y - (tw.mega ? 30 : 26), tw.mega ? 104 : 92, tw.mega); else drawGad(tw.id, p.x, p.y - 6, tw.mega ? 84 : 72, tw.mega); g.globalAlpha = 1;
    if(tw.id === 'guard' && tw.off <= 0){ var dx = p.x + Math.cos(tw.ang)*46, dy = p.y - 30 + Math.sin(tw.ang)*18; drawDev('drone', dx, dy, 34, true); }
    if(tw.beam){ g.strokeStyle = 'rgba(255,74,106,.9)'; g.lineWidth = 5; g.beginPath(); g.moveTo(p.x, p.y - 18); g.lineTo(tw.beam.x, tw.beam.y); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); }
    if(tw.off > 0){ var bl = Math.sin(S.t*10) > 0; g.fillStyle = bl ? '#ff5a5a' : '#ffd23a'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(p.x, p.y - 8, 24, 0, 7); g.fill(); g.stroke(); if(!cell('icons', 5, 4, 2, p.x - 18, p.y - 26, 36, 36)){ g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(p.x, p.y - 8, 11, -1, Math.PI + 1); g.moveTo(p.x, p.y - 22); g.lineTo(p.x, p.y - 8); g.stroke(); } txt('TAP!', p.x, p.y + 30, 15, '#fff'); }
  });
  // aliens (those nearest the bottom drawn last), shots, effects
  D.al.slice().sort(function(a, b){ return a.y - b.y; }).forEach(drawAlien);
  D.shots.forEach(function(s){
    g.save(); g.translate(s.x, s.y);
    if(s.kind === 'wrench'){ g.rotate(s.rot); if(!cell('icons', 2, 4, 2, -15, -15, 30, 30)){ g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(-10, 0); g.lineTo(10, 0); g.stroke(); g.strokeStyle = '#c9cfe0'; g.lineWidth = 5; g.stroke(); g.beginPath(); g.arc(11, 0, 5, .8, 5.5); g.stroke(); } }
    else if(s.kind === 'plane'){ g.rotate(s.ang || 0); if(!pic('plane', 0, 0, 30)){ g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(11, 0); g.lineTo(-9, -7); g.lineTo(-5, 0); g.lineTo(-9, 7); g.closePath(); g.fill(); g.stroke(); } }
    else { g.fillStyle = '#8be36a'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 5, 0, 7); g.fill(); g.stroke(); }
    g.restore();
  });
  D.fx.forEach(function(f){
    if(f.k === 'poof'){ var k = 1 - f.t/.4; g.globalAlpha = 1 - k; if(!cell('aliens', 7, 4, 2, f.x - f.r*1.6, f.y - f.r*1.8, f.r*3.2, f.r*3.2)){ g.fillStyle = '#fff'; star(f.x, f.y, f.r*(.6 + k*1.4)); g.fillStyle = '#ffd23a'; star(f.x, f.y - k*24, f.r*.5); } g.globalAlpha = 1; }
    else if(f.k === 'ring' && img.fx){ var k3 = 1 - f.t/.35, rs = f.r*(.35 + .75*k3); g.globalAlpha = Math.min(1, 1.6*(1 - k3)); cell('fx', 1, 2, 2, f.x - rs, f.y - rs, rs*2, rs*2); g.globalAlpha = 1; }
    else if(f.k === 'zap' && img.fx){ var zl = Math.hypot(f.x2 - f.x, f.y2 - f.y), zh = Math.min(54, Math.max(26, zl*.4)); g.save(); g.translate(f.x2, f.y2); g.rotate(Math.atan2(f.y - f.y2, f.x - f.x2)); g.globalAlpha = Math.min(1, f.t/.09); cell('fx', 0, 2, 2, -6, -zh/2 + (Math.random() - .5)*4, zl + 6, zh); g.restore(); g.globalAlpha = 1; }
    else if(f.k === 'ring'){ var k2 = 1 - f.t/.35; g.strokeStyle = 'rgba(255,138,58,' + (1 - k2) + ')'; g.lineWidth = 7; g.beginPath(); g.arc(f.x, f.y, f.r*k2, 0, 7); g.stroke(); }
    else if(f.k === 'zap' || f.k === 'emp'){ g.strokeStyle = f.k === 'zap' ? '#e6d4ff' : '#58c8ff'; g.lineWidth = 4; g.beginPath(); g.moveTo(f.x, f.y); for(var j = 1; j < 5; j++) g.lineTo(f.x + (f.x2 - f.x)*j/5 + (Math.random() - .5)*18, f.y + (f.y2 - f.y)*j/5 + (Math.random() - .5)*18); g.lineTo(f.x2, f.y2); g.stroke(); }
    else if(f.k === 'ouch'){ g.fillStyle = 'rgba(255,90,90,' + f.t + ')'; g.beginPath(); g.arc(f.x - 30, f.y, 80*(1 - f.t), 0, 7); g.fill(); }
  });
  g.restore();
  // top bar
  g.fillStyle = 'rgba(10,18,40,.88)'; g.fillRect(0, 0, W, 46);
  txt((S.L.boss ? 'BOSS: ' : (S.n + 1) + '. ') + S.L.name, 16, 24, 18, '#fff', 'left');
  txt('Network', 330, 24, 14, '#9fe6ff', 'right'); cell('icons', 1, 4, 2, 236, 10, 28, 28); g.fillStyle = INK; rr(338, 12, 184, 22, 11); g.fill(); g.fillStyle = D.hp > 5 ? '#22b86a' : D.hp > 2 ? '#ffd23a' : '#ff5a5a'; if(D.hp > 0){ rr(340, 14, 180*D.hp/10, 18, 9); g.fill(); } txt(D.hp + '/10', 430, 24, 13, '#fff');
  txt('Wave ' + Math.max(1, D.wave + 1) + '/' + S.L.waves.length, 600, 24, 16, '#fff'); txt('Bolts ' + D.bolts, 720, 24, 16, '#ffd23a'); cell('icons', 0, 4, 2, 766, 10, 28, 28);
  g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.arc(MENU.x, MENU.y, 19, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; for(i = -1; i <= 1; i++){ g.beginPath(); g.moveTo(MENU.x - 9, MENU.y + i*6); g.lineTo(MENU.x + 9, MENU.y + i*6); g.stroke(); }
  // tray
  g.fillStyle = 'rgba(10,18,40,.82)'; g.fillRect(0, 466, W, 94);
  if(D.tray.length){ D.tray.forEach(function(t, j){ var on = D.sel === j; if(on && D.drag && D.drag.moved) return; tile(t, TRAY.x + j*TRAY.gap, TRAY.y, 84, on); }); txt(placing ? 'Now tap a round pad' : 'Tap a gadget, then a pad', TRAY.x + D.tray.length*TRAY.gap + 80, 514, 16, '#9fe6ff'); }
  else txt(D.cd > 0 ? 'All gadgets placed. Tap one to take it back.' : 'Tap aliens to throw wrenches!  Tap a sleeping gadget to reboot it.', 30, 514, 17, '#9fe6ff', 'left');
  if(D.cd > 0){ g.fillStyle = '#0f6a3a'; rr(START.x, START.y + 5, START.w, START.h, 20); g.fill(); g.fillStyle = '#22b86a'; rr(START.x, START.y, START.w, START.h, 20); g.fill(); txt('START', START.x + 75, START.y + 26, 24, '#fff'); txt('aliens in ' + Math.ceil(D.cd), START.x + 75, START.y + 52, 14, '#d8ffe6'); }
  if(D.sel !== null && D.drag && D.drag.moved && D.sel < D.tray.length) tile(D.tray[D.sel], D.drag.x, D.drag.y, 84, true);
  msgBar(70);
}
function pathLine(m){ g.beginPath(); m.path.forEach(function(p, i){ if(i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke(); }
function draw(){ if(!S) return; if(S.phase === 'fix') drawFix(); else if(S.phase === 'combine') drawCombine(); else drawDefend(); }

// ---------- loop ----------
var last = 0;
function frame(ts){
  requestAnimationFrame(frame);
  if(!S) return;
  if(running && !manual){ var dt = last ? Math.min(.05, (ts - last)/1000) : 0; last = ts; if(dt > 0) tick(dt); } else last = 0;
  draw();
}
requestAnimationFrame(frame);
menu();

// ---------- a robot player, used by the tests (it only uses the same taps a person would) ----------
var REC = null;   // test hook: when set, the robot's taps are listed instead of played
function tap(x, y){ if(REC){ REC.push([x, y]); return; } down({x:x, y:y}); up({x:x, y:y}); }
function padScore(m, q, r){ var n = 0; for(var d = 0; d < m.len; d += 12){ var a = at(m, d); if(Math.hypot(a.x - q.x, a.y - q.y) < r) n++; } return n; }
function bot(){
  if(!S || !running) return 'idle';
  var i, z;
  if(S.phase === 'fix'){
    if(S.fixT > 0 || S.nextT > 0) return 'wait'; z = S.pz;
    if(z.type === 'cables' || z.type === 'reseat'){ for(i = 0; i < z.left.length; i++) if(!z.done[z.left[i].k]){ var r = z.right.filter(function(q){ return q.k === z.left[i].k; })[0]; tap(z.left[i].x, z.left[i].y); tap(r.x, r.y); return 'match'; } }
    else if(z.type === 'virus'){ i = z.cells.indexOf(1); if(i < 0) i = z.cells.indexOf(3); if(i >= 0){ tap(VG.x + (i % 5 + .5)*VG.cw, VG.y + (Math.floor(i/5) + .5)*VG.ch); return 'bug'; } }
    else if(z.ph === 'input'){ i = want(z); tap(RB[i].x + 60, RB[i].y + 60); return 'light'; }
    return 'wait';
  }
  if(S.phase === 'combine'){
    if(benchReady()){ tap(BATTLE.x + 100, BATTLE.y + 30); return 'battle'; }
    for(i = 0; i < S.bench.length; i++){ var pt = partner(S.bench[i]); if(pt){ tap(S.bench[i].x, S.bench[i].y); tap(pt.x, pt.y); return 'combine'; } }
    return 'stuck';
  }
  var D = S.D, m = D.m; if(D.over) return 'over';
  if(D.tray.length){
    var free = D.pads.filter(function(p){ return !p.tw; }), t = D.tray[0], rg = Math.min(200, stat(t).range);
    free.sort(function(a, b){ return padScore(m, b, rg) - padScore(m, a, rg); });
    if(free.length){ tap(TRAY.x, TRAY.y); tap(free[0].x, free[0].y); return 'place'; }
  }
  if(D.cd > 0){ tap(START.x + 60, START.y + 30); return 'start'; }
  for(i = 0; i < D.pads.length; i++) if(D.pads[i].tw && D.pads[i].tw.off > 0){ tap(D.pads[i].x, D.pads[i].y); return 'reboot'; }
  if(D.wr <= 0){ var ts = live().filter(function(a){ return a.sh <= 0 && a.y > 50 && a.y < 462 && a.x < 950; }).sort(function(a, b){ return b.prog - a.prog; }); if(ts.length){ tap(ts[0].x, ts[0].y); return 'wrench'; } }
  return 'wait';
}
window.__jacob = {
  start:function(n){ manual = true; start(n); }, manual:function(b){ manual = !!b; }, menu:menu, step:function(dt){ if(running) tick(dt); }, draw:draw,
  tap:tap, down:down, move:move, up:up, drag:function(x1, y1, x2, y2){ down({x:x1, y:y1}); move({x:(x1 + x2)/2, y:(y1 + y2)/2}); move({x:x2, y:y2}); up({x:x2, y:y2}); },
  spots:spots, bot:bot, plan:function(){ REC = []; var k = bot(), r = REC; REC = null; return {k:k, taps:r}; }, levels:LEVELS.length, save:function(){ return SV; }, shown:shown,
  reset:function(){ SV = {un:0, stars:[], bolts:0, up:{}, rec:{}, mega:0, seen:0}; save(); },
  buy:function(){ var ids = ['wrench'].concat(GADI.filter(function(k){ return SV.rec[k]; })), done = 0; ids.sort(function(a, b){ return (SV.up[a] || 0) - (SV.up[b] || 0); });
    ids.forEach(function(id){ var lv = SV.up[id] || 0; if(lv < 3 && SV.bolts >= UPCOST[lv]){ SV.bolts -= UPCOST[lv]; SV.up[id] = lv + 1; done++; } }); save(); return done; },
  check:function(){ return LEVELS.map(function(L){ var b = L.dev.map(function(id){ return {kind:'dev', id:id}; }), ok = true, guard = 0;
    for(;;){ var f = null; for(var i = 0; i < b.length && !f; i++) for(var j = i + 1; j < b.length && !f; j++){ var r = recipe(b[i], b[j]); if(r) f = [i, j, r]; } if(!f || guard++ > 20) break; b[f[1]] = {kind:'gad', id:f[2].id, mega:!!f[2].mega}; b.splice(f[0], 1); }
    return b.map(function(x){ return x.kind + ':' + x.id + (x.mega ? '+' : ''); }).join(' '); }); },
  state:function(){
    if(!S) return {running:running, shown:shown()};
    var D = S.D, z = S.pz;
    return {running:running, shown:shown(), n:S.n, phase:S.phase, fi:S.fi, st:S.st, lost:S.lost, fails:S.fails, miss:S.miss, fixT:S.fixT, msg:S.msgT > 0 ? S.msg : '',
      pz:z ? {type:z.type, n:z.n, q:z.q, clock:z.clock, lim:z.lim, strikes:z.strikes, rev:!!z.rev, vis:shown2(z), sel:z.sel, done:z.done ? z.done.filter(Boolean).length : 0, cells:z.cells, ph:z.ph, pos:z.pos, seq:z.seq, left:z.left, right:z.right} : null,
      bench:S.bench.map(function(b){ return {kind:b.kind, id:b.id, mega:!!b.mega, x:b.x, y:b.y}; }), ready:S.phase === 'combine' && benchReady(),
      D:D ? {fx:D.fx.map(function(f){ return f.k; }), burn:D.al.filter(function(q){ return q.burn > 0; }).length, hp:D.hp, cd:D.cd, wave:D.wave, waves:S.L.waves.length, tray:D.tray.length, bolts:D.bolts, kills:D.kills, over:D.over, al:D.al.map(function(a){ return {type:a.type, x:a.x, y:a.y, hp:a.hp, prog:a.prog}; }),
        pads:D.pads.map(function(p){ return {x:p.x, y:p.y, tw:p.tw ? p.tw.id : null, mega:p.tw ? !!p.tw.mega : false, off:p.tw ? p.tw.off : 0}; })} : null};
  }
};
})();

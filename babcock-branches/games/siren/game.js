/* Siren: Sketchbook World. Each page: DRAW something, BUILD with blocks, then RUN through the page.
   Art loads from sprites/<name>.webp for every name listed in window.SIREN_ART; everything has a code-drawn stand-in. */
(function(){
'use strict';
var W = 960, H = 560, T = 40, ROWS = 14, SPD = 210;
var cv = document.getElementById('c'), g = cv.getContext('2d');
var F = '"Comic Sans MS","Chalkboard SE","Trebuchet MS",system-ui,sans-serif';
var INK = '#2b2b33', PAPER = '#fbf6e9';
var $ = function(id){ return document.getElementById(id); };

// ---------- art ----------
// sheets: [columns, rows]. blocks-a: grass dirt stone wood / brick sand cloud ice. blocks-b: ladder spring plank torch / glass crate star door.
// baddies-a: blob eraser drip / plane staple ball. baddies-b: jelly lava alien / crab cactus cloud. boss: grin throw / angry dizzy.
// fx: sparkle dust / splash swirl. icons: pencil block shoe / star lock frame. tools: pencil crayon marker brush / eraser bucket undo tick.
// things: star heart pencil / key corner pot. Siren (2x2 sheets, she faces right, feet at the bottom middle of each cell):
// siren-idle: stand wave amazed proud. siren-run: 4 steps. siren-jump: up top fall land. siren-make: draw place cheer dizzy.
// siren-faces: happy thinking surprised proud. Single pictures: siren-portrait, siren-win, siren-oops, story-intro, story-end.
var SH = {'blocks-a':[4,2], 'blocks-b':[4,2], 'baddies-a':[3,2], 'baddies-b':[3,2], boss:[2,2], fx:[2,2], icons:[3,2], tools:[4,2], things:[3,2],
  'siren-idle':[2,2], 'siren-run':[2,2], 'siren-jump':[2,2], 'siren-make':[2,2], 'siren-faces':[2,2], 'siren-climb':[2,2], 'siren-ride':[2,1]};   // siren-climb: a 4-step ladder climb seen from behind. siren-ride: sitting in the boat, sitting on the carpet.
var img = {};
(window.SIREN_ART || []).forEach(function(n){ var i = new Image(); i.onload = function(){ img[n] = i; }; i.src = 'sprites/' + n + '.webp'; });
function cell(n, i, x, y, w, h){
  var im = img[n]; if(!im) return false; var s = SH[n], cw = im.width/s[0], ch = im.height/s[1];
  g.drawImage(im, (i % s[0])*cw, Math.floor(i/s[0])*ch, cw, ch, x, y, w, h); return true;
}

// ---------- sound ----------
var AC;
function beep(f, d, type, vol, slide){
  try{
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    var o = AC.createOscillator(), a = AC.createGain();
    o.type = type || 'triangle'; o.frequency.value = f; if(slide) o.frequency.exponentialRampToValueAtTime(slide, AC.currentTime + d);
    a.gain.value = vol || .05; a.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d);
    o.connect(a); a.connect(AC.destination); o.start(); o.stop(AC.currentTime + d);
  }catch(e){}
}

// ---------- save ----------
var SV = null;
try{ SV = JSON.parse(localStorage.getItem('siren-save')); }catch(e){}
if(!SV || !SV.draw) SV = {un:1, stars:[], draw:{}, builds:{}, seen:0};
function save(){ try{ localStorage.setItem('siren-save', JSON.stringify(SV)); }catch(e){} }

// ---------- the player's drawings ----------
var DR = {}, DD = {};
Object.keys(SV.draw).forEach(function(k){ var i = new Image(); i.onload = function(){ if(!DR[k]) DR[k] = i; }; i.src = SV.draw[k]; });
// stand-in doodles, also shown faintly as a guide while drawing
var DOODLE = {
  hat:function(c){ c.fillStyle = '#e2574c'; c.beginPath(); c.moveTo(128, 30); c.lineTo(215, 200); c.lineTo(41, 200); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ffd84a'; c.beginPath(); c.arc(128, 30, 20, 0, 7); c.fill(); c.stroke(); c.fillRect(41, 190, 174, 26); c.strokeRect(41, 190, 174, 26); },
  friend:function(c){ c.fillStyle = '#7ad1ff'; c.beginPath(); c.arc(128, 140, 84, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(100, 120, 20, 0, 7); c.arc(160, 120, 20, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(106, 122, 8, 0, 7); c.arc(166, 122, 8, 0, 7); c.fill(); c.beginPath(); c.arc(130, 160, 30, .2, 2.9); c.stroke(); c.beginPath(); c.moveTo(90, 60); c.lineTo(80, 28); c.moveTo(166, 60); c.lineTo(178, 28); c.stroke(); },
  lantern:function(c){ c.fillStyle = '#ffe36b'; c.fillRect(78, 80, 100, 120); c.strokeRect(78, 80, 100, 120); c.fillStyle = '#8a5a2a'; c.fillRect(66, 60, 124, 22); c.strokeRect(66, 60, 124, 22); c.fillRect(66, 198, 124, 22); c.strokeRect(66, 198, 124, 22); c.beginPath(); c.arc(128, 52, 26, Math.PI, 0); c.stroke(); c.fillStyle = '#ff9a2e'; c.beginPath(); c.ellipse(128, 150, 18, 30, 0, 0, 7); c.fill(); },
  boat:function(c){ c.fillStyle = '#b5713a'; c.beginPath(); c.moveTo(14, 150); c.lineTo(242, 150); c.lineTo(200, 220); c.lineTo(56, 220); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(128, 150); c.lineTo(128, 30); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(134, 36); c.lineTo(210, 130); c.lineTo(134, 130); c.closePath(); c.fill(); c.stroke(); },
  kite:function(c){ c.fillStyle = '#ff7bb0'; c.beginPath(); c.moveTo(128, 16); c.lineTo(220, 110); c.lineTo(128, 220); c.lineTo(36, 110); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(128, 16); c.lineTo(128, 220); c.moveTo(36, 110); c.lineTo(220, 110); c.stroke(); },
  umbrella:function(c){ c.fillStyle = '#9b6bd6'; c.beginPath(); c.arc(128, 130, 104, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(128, 130); c.lineTo(128, 220); c.arc(112, 220, 16, 0, Math.PI); c.stroke(); },
  rocket:function(c){ c.fillStyle = '#e8eef5'; c.beginPath(); c.moveTo(128, 14); c.quadraticCurveTo(190, 80, 172, 190); c.lineTo(84, 190); c.quadraticCurveTo(66, 80, 128, 14); c.fill(); c.stroke(); c.fillStyle = '#e2574c'; c.beginPath(); c.moveTo(84, 150); c.lineTo(44, 210); c.lineTo(84, 190); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(172, 150); c.lineTo(212, 210); c.lineTo(172, 190); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#7ad1ff'; c.beginPath(); c.arc(128, 96, 24, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#ff9a2e'; c.beginPath(); c.moveTo(100, 192); c.lineTo(128, 246); c.lineTo(156, 192); c.closePath(); c.fill(); },
  key:function(c){ c.fillStyle = '#ffc928'; c.beginPath(); c.arc(74, 128, 52, 0, 7); c.fill(); c.stroke(); c.fillStyle = PAPER; c.beginPath(); c.arc(74, 128, 20, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#ffc928'; c.fillRect(124, 114, 118, 28); c.strokeRect(124, 114, 118, 28); c.fillRect(196, 142, 18, 34); c.strokeRect(196, 142, 18, 34); c.fillRect(224, 142, 18, 26); c.strokeRect(224, 142, 18, 26); },
  carpet:function(c){ c.fillStyle = '#c9482f'; c.beginPath(); c.moveTo(14, 110); c.quadraticCurveTo(70, 80, 128, 110); c.quadraticCurveTo(190, 140, 242, 110); c.lineTo(242, 160); c.quadraticCurveTo(190, 190, 128, 160); c.quadraticCurveTo(70, 130, 14, 160); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ffd84a'; c.beginPath(); c.arc(128, 136, 16, 0, 7); c.fill(); },
  scare:function(c){ c.fillStyle = '#ffd84a'; c.beginPath(); c.arc(128, 128, 70, 0, 7); c.fill(); c.stroke(); for(var i = 0; i < 10; i++){ var a = i*.628; c.beginPath(); c.moveTo(128 + Math.cos(a)*82, 128 + Math.sin(a)*82); c.lineTo(128 + Math.cos(a)*112, 128 + Math.sin(a)*112); c.stroke(); } c.fillStyle = INK; c.beginPath(); c.arc(104, 112, 9, 0, 7); c.arc(152, 112, 9, 0, 7); c.fill(); c.beginPath(); c.arc(128, 136, 34, .2, 2.94); c.stroke(); },
  free:function(c){ c.fillStyle = '#ff7bb0'; c.beginPath(); c.moveTo(128, 214); c.bezierCurveTo(10, 130, 60, 30, 128, 92); c.bezierCurveTo(196, 30, 246, 130, 128, 214); c.fill(); c.stroke(); }
};
function doodle(k){
  if(DD[k]) return DD[k];
  var c = document.createElement('canvas'); c.width = c.height = 256; var x = c.getContext('2d');
  x.lineWidth = 7; x.lineJoin = x.lineCap = 'round'; x.strokeStyle = INK; (DOODLE[k] || DOODLE.free)(x);
  return DD[k] = crop(c);
}
function crop(src){   // trim empty edges, at most 128 px on the long side
  var w = src.width, h = src.height, d = src.getContext('2d').getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = -1, y1 = -1, x, y;
  for(y = 0; y < h; y++) for(x = 0; x < w; x++) if(d[(y*w + x)*4 + 3] > 20){ if(x < x0) x0 = x; if(x > x1) x1 = x; if(y < y0) y0 = y; if(y > y1) y1 = y; }
  if(x1 < 0) return null;
  var cw = x1 - x0 + 1, ch = y1 - y0 + 1, k = Math.min(1, 128/Math.max(cw, ch)), o = document.createElement('canvas');
  o.width = Math.max(1, Math.round(cw*k)); o.height = Math.max(1, Math.round(ch*k));
  o.getContext('2d').drawImage(src, x0, y0, cw, ch, 0, 0, o.width, o.height); return o;
}
function pic(k){ return DR[k] || doodle(k); }
// draw the player's picture as big as fits in w x h, bottom centre at x,y
function drawPic(k, x, y, w, h, flip){
  var p = pic(k), s = Math.min(w/p.width, h/p.height), dw = p.width*s, dh = p.height*s;
  if(flip){ g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(p, -dw/2, y - dh, dw, dh); g.restore(); }
  else g.drawImage(p, x - dw/2, y - dh, dw, dh);
}

// ---------- pages ----------
// Tile rows run 0 (top) to 13; the normal ground top is row 11. make() lays out the page, sol is one build that works.
// inv = how many of each block the player gets: b block, l ladder, s spring, p plank.
var KINDS = ['hat', 'friend', 'lantern', 'boat', 'kite', 'umbrella', 'rocket', 'key', 'carpet', 'scare'];
var PAGES = [
  {name:'Doodle Meadow', bg:'bg-meadow', tile:[0, 1], kind:'hat', ask:'Draw a hat for Siren', use:'She wears it on every page.',
   tip:'Tap a block, then tap the page to fill the gaps. Press GO when you are ready!', cols:56, inv:{b:4, p:2},
   make:function(a){ a.G(0, 13); a.G(20, 33); a.B(34, 43, 8); a.G(44, 55); a.star(17, 8); a.star(38, 6); a.star(50, 9); a.bad('blob', 26); a.exit(54); },
   sol:[['b', 16, 11], ['b', 17, 11], ['b', 33, 10]]},
  {name:'Block Hills', bg:'bg-hills', tile:[3, 3], kind:'friend', ask:'Draw a friend to follow you', use:'Your friend grabs stars that are close by.',
   tip:'Springs bounce Siren high. Planks make a bridge.', cols:60, inv:{p:3, s:1, b:2},
   make:function(a){ a.G(0, 9); a.B(10, 13, 9); a.B(14, 17, 7); a.G(25, 34); a.B(35, 38, 6); a.G(39, 59); a.star(21, 5); a.star(36, 3); a.star(48, 9); a.bad('ball', 29); a.bad('blob', 47); a.exit(58); },
   sol:[['p', 20, 7], ['p', 21, 7], ['s', 34, 10]]},
  {name:'Crayon Caves', bg:'bg-caves', tile:[2, 2], kind:'lantern', ask:'Draw a lantern to light the caves', use:'It is dark in there. Your lantern lights the way.',
   tip:'Ladders: stand on one and hold JUMP to climb.', cols:60, inv:{b:3, l:4, p:2}, dark:1,
   make:function(a){ a.B(0, 59, 0, 0); a.G(0, 11); a.G(18, 30); a.B(31, 36, 7); a.B(43, 48, 7); a.G(49, 59); a.star(15, 8); a.star(33, 4); a.star(40, 4); a.bad('drip', 24); a.bad('staple', 46); a.exit(58); },
   sol:[['b', 14, 11], ['b', 15, 11], ['l', 30, 8], ['l', 30, 9], ['l', 30, 10], ['p', 39, 7], ['p', 40, 7]]},
  {name:'Watercolor Sea', bg:'bg-sea', tile:[5, 5], kind:'boat', ask:'Draw the boat', use:'Hop on and it sails Siren across the sea.',
   tip:'The boat takes you over. How will you get up the cliff?', cols:60, inv:{l:4, b:3, p:2}, liquid:'#3aa0e8',
   make:function(a){ a.G(0, 9); a.W(10, 33); a.mover('boat', 10, 31, 11); a.B(34, 40, 7); a.G(47, 59); a.star(20, 8); a.star(37, 5); a.star(52, 9); a.bad('crab', 53); a.exit(58); },
   sol:[['l', 33, 8], ['l', 33, 9], ['l', 33, 10], ['p', 43, 7], ['p', 44, 7]]},
  {name:'Paper City', bg:'bg-city', tile:[4, 4], kind:'kite', ask:'Draw a kite to glide on', use:'Hold JUMP in the air to glide over the roofs.',
   tip:'Hold JUMP while falling to glide. The tower is too tall to jump!', cols:60, inv:{s:1, b:3, l:3}, glide:1,
   make:function(a){ a.B(0, 7, 8); a.B(16, 23, 9); a.B(24, 29, 3); a.B(42, 49, 9); a.B(50, 59, 6); a.star(12, 5); a.star(27, 1); a.star(36, 4); a.bad('staple', 19); a.bad('blob', 45); a.exit(58); },
   sol:[['s', 23, 8], ['b', 49, 8]]},
  {name:'Ink Storm', bg:'bg-storm', tile:[6, 6], kind:'umbrella', ask:'Draw an umbrella for the ink rain', use:'It keeps the ink rain off Siren.',
   tip:'Mind the gaps in the clouds.', cols:60, inv:{b:3, l:4, p:3}, rain:1,
   make:function(a){ a.G(0, 9); a.G(16, 27); a.B(28, 32, 6); a.B(39, 45, 6); a.G(46, 59); a.star(13, 8); a.star(30, 3); a.star(36, 3); a.bad('drip', 21); a.bad('ball', 51); a.fly('cloud', 22, 4); a.fly('cloud', 50, 5); a.exit(58); },
   sol:[['b', 12, 11], ['b', 13, 11], ['l', 27, 7], ['l', 27, 8], ['l', 27, 9], ['l', 27, 10], ['p', 35, 6], ['p', 36, 6]]},
  {name:'Sticker Space', bg:'bg-space', tile:[7, 7], kind:'rocket', ask:'Draw a rocket pack', use:'Press JUMP again in the air for a rocket boost.',
   tip:'Space is floaty. Press JUMP again in the air for a boost!', cols:62, inv:{p:4, s:1, b:2}, dbl:1, grav:1100, jump:560, night:1,
   make:function(a){ a.G(0, 7); a.G(24, 33); a.B(34, 39, 2); a.G(50, 61); a.star(15, 8); a.star(36, 0); a.star(45, 5); a.bad('alien', 28); a.bad('alien', 55); a.exit(60); },
   sol:[['p', 12, 11], ['p', 13, 11], ['p', 18, 11], ['p', 19, 11], ['s', 33, 10]]},
  {name:'Marker Volcano', bg:'bg-volcano', tile:[2, 2], kind:'key', ask:'Draw the key', use:'Find your key to open the door.',
   tip:'The key is up high and the door is locked. Do not touch the lava!', cols:60, inv:{b:5, l:4, s:1}, liquid:'#ff5a1f',
   make:function(a){ a.G(0, 8); a.W(9, 14); a.G(15, 40); a.B(19, 21, 6); a.item('key', 20, 5); a.door(30); a.W(41, 46); a.G(47, 59); a.star(12, 8); a.star(25, 8); a.star(44, 8); a.bad('lava', 35); a.exit(58); },
   sol:[['b', 11, 11], ['b', 12, 11], ['l', 18, 7], ['l', 18, 8], ['l', 18, 9], ['l', 18, 10], ['b', 43, 11], ['b', 44, 11]]},
  {name:'Eraser Desert', bg:'bg-desert', tile:[5, 5], kind:'carpet', ask:'Draw a flying carpet', use:'It floats back and forth over the big gap.',
   tip:'Eraser nibblers eat blocks they can reach. Build above them, or stomp them!', cols:62, inv:{p:3, b:3, s:1},
   make:function(a){ a.G(0, 9); a.mover('carpet', 10, 19, 11); a.G(22, 33); a.G(40, 45); a.B(46, 51, 6); a.G(52, 61); a.star(15, 8); a.star(37, 7); a.star(48, 3); a.bad('eraser', 28); a.bad('cactus', 56); a.exit(60); },
   sol:[['p', 36, 10], ['p', 37, 10], ['s', 45, 10]]},
  {name:'Scribble Castle', bg:'bg-castle', tile:[2, 4], kind:'scare', ask:'Draw something the Scribble Monster is scared of', use:'Grab all 3 of them to scare the monster away.',
   tip:'Collect your 3 scary drawings to beat the Scribble Monster!', cols:64, inv:{l:8, s:1, b:2}, boss:1,
   make:function(a){ a.G(0, 63); a.B(12, 14, 6); a.B(27, 29, 6); a.B(42, 44, 6); a.item('scare', 13, 5); a.item('scare', 28, 5); a.item('scare', 43, 5); a.wall(50); a.boss(56); a.star(20, 8); a.star(35, 8); a.star(47, 8); a.bad('blob', 20); a.bad('ball', 36); a.exit(61); },
   sol:[['l', 11, 7], ['l', 11, 8], ['l', 11, 9], ['l', 11, 10], ['s', 26, 10], ['l', 41, 7], ['l', 41, 8], ['l', 41, 9], ['l', 41, 10]]}
];
var BLOCKS = {b:['blocks-b', 5, 'Block'], l:['blocks-b', 0, 'Ladder'], s:['blocks-b', 1, 'Spring'], p:['blocks-b', 2, 'Plank']}, BORDER = ['b', 'p', 'l', 's'];
// baddies: [sheet, cell, how it moves, can be stomped, eats blocks]
var BK = {blob:['baddies-a', 0, 'walk', 1], eraser:['baddies-a', 1, 'walk', 1, 1], drip:['baddies-a', 2, 'walk', 1], plane:['baddies-a', 3, 'fly', 1], staple:['baddies-a', 4, 'still', 0],
  ball:['baddies-a', 5, 'walk', 1], jelly:['baddies-b', 0, 'fly', 1], lava:['baddies-b', 1, 'still', 0], alien:['baddies-b', 2, 'walk', 1], crab:['baddies-b', 3, 'walk', 1],
  cactus:['baddies-b', 4, 'still', 0], cloud:['baddies-b', 5, 'fly', 0]};

function mk(P){
  var L = {cols:P.cols, t:[], stars:[], bads:[], movers:[], items:[], exit:null, boss:null}, y;
  for(y = 0; y < ROWS; y++){ L.t[y] = []; for(var x = 0; x < P.cols; x++) L.t[y][x] = 0; }
  function top(x){ for(var r = 1; r < ROWS; r++) if(L.t[r][x] === 1 && L.t[r - 1][x] !== 1) return r; return ROWS; }
  var a = {
    B:function(x0, x1, y0, y1){ if(y1 == null) y1 = ROWS - 1; for(var r = y0; r <= y1; r++) for(var c = x0; c <= x1; c++) L.t[r][c] = 1; },
    G:function(x0, x1){ a.B(x0, x1, 11); },
    W:function(x0, x1){ for(var c = x0; c <= x1; c++){ L.t[12][c] = 2; L.t[13][c] = 2; } },
    star:function(x, y){ L.stars.push({x:x*T + 20, y:y*T + 20}); },
    bad:function(k, x){ L.bads.push({k:k, x:x*T + 2, y:top(x)*T - 32}); },
    fly:function(k, x, y){ L.bads.push({k:k, x:x*T, y:y*T}); },
    exit:function(x){ L.exit = {x:x*T + 20, y:top(x)*T}; },
    mover:function(k, x0, x1, y){ L.movers.push({k:k, x:x0*T, y:y*T, w:120, x0:x0*T, x1:x1*T}); },
    item:function(k, x, y){ L.items.push({k:k, x:x*T + 20, y:y*T + 20}); },
    door:function(x){ for(var r = 0; r < 11; r++) L.t[r][x] = r > 8 ? 3 : 1; },
    wall:function(x){ for(var r = 0; r < 11; r++) L.t[r][x] = 4; },
    boss:function(x){ L.boss = {x:x*T, y:200}; }
  };
  P.make(a); return L;
}

// ---------- state ----------
var S = null, D = null, mode = 'menu', running = false, manual = false, clock = 0;
var keys = {}, touch = {l:0, r:0, j:0}, bot = null;

function tile(x, y){ if(x < 0 || x >= S.L.cols) return 1; if(y < 0 || y >= ROWS) return 0; return S.L.t[y][x]; }
function blk(x, y){ return (mode === 'run' ? S.rb : S.pl)[x + ',' + y]; }
function solid(x, y){ var t = tile(x, y); return t === 1 || (t === 3 && !S.key) || (t === 4 && !S.bossDown) || blk(x, y) === 'b'; }
function oneway(x, y){ var b = blk(x, y); return b === 'p' || (b === 'l' && blk(x, y - 1) !== 'l'); }

function openPage(i){
  var P = PAGES[i]; S = {page:i, P:P, L:mk(P), pl:{}, rb:{}, bcam:0, sel:null};
  (SV.builds[i] || []).forEach(function(b){ if(canPlace(b[0], b[1], b[2])) S.pl[b[1] + ',' + b[2]] = b[0]; });
  S.sel = BORDER.filter(function(k){ return P.inv[k]; })[0];
  $('title').classList.remove('on'); $('end').classList.remove('on'); running = true;
  if(i === 0 && !SV.seen){ mode = 'story'; S.story = 'in'; return; }
  if(!SV.draw[P.kind]) enterDraw(P.kind, 'build'); else mode = 'build';
}
function left(k){ var n = S.P.inv[k] || 0; for(var q in S.pl) if(S.pl[q] === k) n--; return n; }
function canPlace(k, x, y){
  if(!S.P.inv[k] || x < 0 || x >= S.L.cols || y < 0 || y >= ROWS || S.L.t[y][x] !== 0) return false;
  return !(S.L.exit && Math.floor(S.L.exit.x/T) === x && Math.floor((S.L.exit.y - 1)/T) === y);
}
function place(k, x, y){
  var q = x + ',' + y;
  if(S.pl[q]){ delete S.pl[q]; beep(300, .06); return true; }
  if(!canPlace(k, x, y) || left(k) <= 0){ beep(140, .08, 'square', .03); return false; }
  S.pl[q] = k; beep(520, .06); return true;
}
function keepBuild(){ var a = []; for(var q in S.pl){ var c = q.split(','); a.push([S.pl[q], +c[0], +c[1]]); } SV.builds[S.page] = a; save(); }

// ---------- DRAW ----------
var DA = {x:128, y:150, s:296};   // the paper square inside the drawing board
var COLS = ['#2b2b33', '#e2574c', '#ff9a2e', '#ffd84a', '#3fbf5a', '#2f8fe8', '#9b6bd6', '#ff7bb0', '#8a5a2a', '#ffffff'];
var SIZES = [5, 12, 22];
function enterDraw(kind, back){
  var c = document.createElement('canvas'); c.width = c.height = 256;
  D = {kind:kind, back:back, pc:c, x:c.getContext('2d'), undo:[], col:COLS[1], tool:1, used:false, last:null};
  D.x.lineCap = D.x.lineJoin = 'round'; mode = 'draw';
}
function snap(){ D.undo.push(D.x.getImageData(0, 0, 256, 256)); if(D.undo.length > 12) D.undo.shift(); }
function dot(x, y){
  var c = D.x, e = D.tool === 3;
  c.globalCompositeOperation = e ? 'destination-out' : 'source-over'; c.strokeStyle = D.col; c.lineWidth = e ? 24 : SIZES[D.tool];
  c.beginPath(); c.moveTo(D.last ? D.last.x : x, D.last ? D.last.y : y); c.lineTo(x + .01, y + .01); c.stroke(); D.last = {x:x, y:y}; if(!e) D.used = true;
}
function fill(x, y){
  x = Math.round(x); y = Math.round(y); if(x < 0 || y < 0 || x > 255 || y > 255) return;
  var id = D.x.getImageData(0, 0, 256, 256), d = id.data, i = (y*256 + x)*4, r0 = d[i], g0 = d[i + 1], b0 = d[i + 2], a0 = d[i + 3];
  var c = parseInt(D.col.slice(1), 16), r = c >> 16, gg = (c >> 8) & 255, b = c & 255;
  function same(j){ var da = d[j + 3] - a0; if(a0 < 40) return d[j + 3] < 110; return Math.abs(da) < 90 && Math.abs(d[j] - r0) + Math.abs(d[j + 1] - g0) + Math.abs(d[j + 2] - b0) < 110; }
  if(a0 > 200 && r0 === r && g0 === gg && b0 === b) return;
  var st = [x, y], seen = new Uint8Array(65536);
  while(st.length){
    var py = st.pop(), px = st.pop(), k = py*256 + px; if(px < 0 || py < 0 || px > 255 || py > 255 || seen[k]) continue; seen[k] = 1;
    if(!same(k*4)) continue; d[k*4] = r; d[k*4 + 1] = gg; d[k*4 + 2] = b; d[k*4 + 3] = 255; st.push(px + 1, py, px - 1, py, px, py + 1, px, py - 1);
  }
  D.x.putImageData(id, 0, 0); D.used = true;
}
function finishDraw(){
  var k = D.kind, c = D.used ? crop(D.pc) : null;
  if(c){ DR[k] = c; SV.draw[k] = c.toDataURL('image/png'); } else if(!SV.draw[k]){ c = doodle(k); DR[k] = c; SV.draw[k] = c.toDataURL('image/png'); }
  save(); beep(660, .1); beep(880, .14);
  if(D.back === 'gallery') mode = 'gallery'; else mode = 'build';
  D = null;
}
// buttons on the draw screen
var DB = {tools:[], cols:[], undo:{x:560, y:392, w:84, h:60}, clear:{x:654, y:392, w:84, h:60}, done:{x:756, y:384, w:176, h:76}};
(function(){ for(var i = 0; i < 5; i++) DB.tools.push({x:556 + i*76, y:292, w:68, h:68}); for(i = 0; i < 10; i++) DB.cols.push({x:560 + (i % 5)*74, y:166 + Math.floor(i/5)*58, w:62, h:48}); })();
function inR(p, r){ return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; }
function drawDown(p){
  var i;
  if(inR(p, {x:DA.x, y:DA.y, w:DA.s, h:DA.s})){
    var x = (p.x - DA.x)*256/DA.s, y = (p.y - DA.y)*256/DA.s; snap();
    if(D.tool === 4){ fill(x, y); beep(400, .08); } else { D.last = null; D.down = true; dot(x, y); }
    return;
  }
  for(i = 0; i < 5; i++) if(inR(p, DB.tools[i])){ D.tool = i; beep(500, .04); return; }
  for(i = 0; i < 10; i++) if(inR(p, DB.cols[i])){ D.col = COLS[i]; if(D.tool === 3) D.tool = 1; beep(560, .04); return; }
  if(inR(p, DB.undo)){ if(D.undo.length){ D.x.putImageData(D.undo.pop(), 0, 0); beep(300, .06); } return; }
  if(inR(p, DB.clear)){ snap(); D.x.clearRect(0, 0, 256, 256); D.used = false; beep(240, .08); return; }
  if(inR(p, DB.done)) finishDraw();
}
function drawMove(p){ if(D && D.down) dot(Math.max(-8, Math.min(264, (p.x - DA.x)*256/DA.s)), Math.max(-8, Math.min(264, (p.y - DA.y)*256/DA.s))); }

// ---------- RUN ----------
function startRun(){
  var P = S.P, L = S.L; keepBuild(); S.rb = {}; for(var q in S.pl) S.rb[q] = S.pl[q];
  S.p = {x:50, y:11*T - 34, w:22, h:34, vx:0, vy:0, dir:1, ground:false, lad:false, on:null, inv:0, dbl:false, carry:0, t:0};
  S.p.y = startRow()*T - 34; S.friend = !!SV.draw.friend;
  S.safe = {x:S.p.x, y:S.p.y}; S.hearts = 3; S.got = 0; S.key = false; S.bossDown = false; S.fx = []; S.rain = []; S.shots = []; S.trail = []; S.t = 0; S.won = false; S.over = false; S.msg = null;
  S.stars = L.stars.map(function(s){ return {x:s.x, y:s.y}; });
  S.items = L.items.map(function(s){ return {k:s.k, x:s.x, y:s.y}; });
  S.bads = L.bads.map(function(b){ var K = BK[b.k]; return {k:b.k, x:b.x, y:b.y, w:36, h:32, vx:K[2] === 'walk' ? -(b.k === 'ball' ? 85 : 55) : (K[2] === 'fly' ? -60 : 0), vy:0, x0:b.x - 150, x1:b.x + 150, y0:b.y, t:Math.random()*6, eat:0}; });
  S.movers = L.movers.map(function(m){ return {k:m.k, x:m.x, y:m.y, w:m.w, x0:m.x0, x1:m.x1, dir:1, go:false, dx:0, done:false}; });
  S.boss = L.boss ? {x:L.boss.x, y:L.boss.y, hp:3, cd:2.5, st:0, t:0} : null;
  S.cam = 0; mode = 'run'; beep(520, .08); beep(780, .12);
}
function startRow(){ for(var r = 3; r < ROWS; r++) if(S.L.t[r][1] === 1) return r; return 11; }
function fx(k, x, y, d){ S.fx.push({k:k, x:x, y:y, t:0, d:d || .5}); }
function say(s, d){ S.msg = {s:s, t:d || 2}; }
function hurt(fall){
  var p = S.p; if(S.over || S.won) return; if(!fall && p.inv > 0) return;
  S.hearts--; p.inv = 1.6; beep(180, .25, 'sawtooth', .05, 90);
  if(S.hearts <= 0){ S.over = true; endCard(false); return; }
  if(fall){
    p.x = S.safe.x; p.y = S.safe.y; p.vx = p.vy = 0; p.on = null; p.lad = false; p.carry = 0;
    S.movers.forEach(function(m){ if(m.k === 'boat' && p.x < m.x0){ m.x = m.x0; m.go = false; m.done = false; } });
  } else { p.vy = -320; p.ground = false; }
}
function ladAt(px, py){ return blk(Math.floor(px/T), Math.floor(py/T)) === 'l'; }
function moveX(o, dx){
  o.x += dx; var y0 = Math.floor(o.y/T), y1 = Math.floor((o.y + o.h - 1)/T), y, c, hit = false;
  if(dx > 0){ c = Math.floor((o.x + o.w)/T); for(y = y0; y <= y1; y++) if(solid(c, y)){ o.x = c*T - o.w - .01; hit = true; } }
  else if(dx < 0){ c = Math.floor(o.x/T); for(y = y0; y <= y1; y++) if(solid(c, y)){ o.x = (c + 1)*T + .01; hit = true; } }
  if(o.x < 0){ o.x = 0; hit = true; }
  return hit;
}
function moveY(o, dy, drop){
  var prev = o.y + o.h; o.y += dy; o.ground = false; o.on = null;
  var x0 = Math.floor(o.x/T), x1 = Math.floor((o.x + o.w - 1)/T), x, c;
  if(dy >= 0){
    var b = o.y + o.h; c = Math.floor(b/T);
    for(x = x0; x <= x1; x++) if(solid(x, c) && !solid(x, c - 1)){ o.y = c*T - o.h; o.ground = true; o.vy = 0; return; }
    if(!drop) for(x = x0; x <= x1; x++) if(oneway(x, c) && prev <= c*T + .5){ o.y = c*T - o.h; o.ground = true; o.vy = 0; return; }
    if(S.movers) for(var i = 0; i < S.movers.length; i++){ var m = S.movers[i];
      if(o.x + o.w > m.x && o.x < m.x + m.w && prev <= m.y + 1 && b >= m.y){ o.y = m.y - o.h; o.ground = true; o.vy = 0; o.on = m; return; } }
  } else { c = Math.floor(o.y/T); for(x = x0; x <= x1; x++) if(solid(x, c)){ o.y = (c + 1)*T; o.vy = 0; return; } }
}
function inp(){
  if(bot) return bot;
  return {l:keys.ArrowLeft || keys.KeyA || touch.l, r:keys.ArrowRight || keys.KeyD || touch.r, j:keys.Space || keys.ArrowUp || keys.KeyW || touch.j, d:keys.ArrowDown || keys.KeyS};
}
function update(dt){
  clock += dt; if(mode !== 'run' || S.over || S.won) return;
  var P = S.P, p = S.p, I = inp(), i, GRV = P.grav || 1800, JV = P.jump || 620;
  S.t += dt; p.t += dt; if(p.inv > 0) p.inv -= dt; if(S.msg){ S.msg.t -= dt; if(S.msg.t <= 0) S.msg = null; }
  // things that carry Siren
  S.movers.forEach(function(m){
    var ox = m.x;
    if(m.k === 'boat'){ if(m.go && !m.done){ m.x += 110*dt; if(m.x >= m.x1){ m.x = m.x1; m.done = true; } } }
    else { m.x += m.dir*70*dt; if(m.x > m.x1){ m.x = m.x1; m.dir = -1; } if(m.x < m.x0){ m.x = m.x0; m.dir = 1; } }
    m.dx = m.x - ox;
  });
  if(p.on){ if(p.on.k === 'boat') p.on.go = true; moveX(p, p.on.dx); p.carry = p.on.dx/dt; }
  // ladders
  var cx = p.x + p.w/2, onLad = ladAt(cx, p.y + p.h/2) || ladAt(cx, p.y + p.h - 1);
  if(onLad && (I.j || I.d || p.lad)) p.lad = true; else p.lad = false;
  var dir = (I.r ? 1 : 0) - (I.l ? 1 : 0); if(dir) p.dir = dir;
  p.vx = dir*(p.lad ? 120 : SPD);
  var wasG = p.ground, wasOn = p.on;
  if(p.lad){ p.vy = I.j ? -170 : (I.d ? 170 : 0); p.dbl = false; }
  else {
    if(I.j && !p.jHeld){
      if(p.ground){ p.vy = -JV; p.ground = false; beep(440, .09, 'triangle', .05, 660); if(!wasOn) p.carry = 0; }
      else if(P.dbl && !p.dbl){ p.dbl = true; p.vy = -JV; fx('puff', p.x + 11, p.y + 34, .4); beep(300, .2, 'sawtooth', .04, 700); }
    }
    p.vy += GRV*dt; if(p.vy > 900) p.vy = 900;
    if(P.glide && I.j && p.vy > 70) p.vy = 70;
  }
  p.jHeld = I.j;
  p.gliding = P.glide && !p.ground && I.j && p.vy > 0 && !p.lad;
  moveX(p, (p.vx + (p.ground || p.lad ? 0 : p.carry))*dt);
  moveY(p, p.vy*dt, I.d);
  if(p.ground){ p.dbl = false; if(!p.on) p.carry = 0; }
  // springs
  var fy = Math.floor((p.y + p.h - 2)/T), fx0 = Math.floor(p.x/T), fx1 = Math.floor((p.x + p.w - 1)/T);
  for(i = fx0; i <= fx1; i++) if(blk(i, fy) === 's' && p.vy >= 0 && !p.lad){ p.vy = -980; p.ground = false; p.dbl = false; p.y -= 2; fx('boing', i*T + 20, fy*T + 20, .3); beep(260, .22, 'square', .05, 900); break; }
  // a safe place to come back to
  if(p.ground && !p.on){ var gx = Math.floor(cx/T), gy = Math.floor((p.y + p.h + 2)/T); if(tile(gx, gy) === 1) S.safe = {x:gx*T + 9, y:p.y}; }
  // liquid and falling off the page
  if(tile(Math.floor(cx/T), Math.floor((p.y + p.h - 4)/T)) === 2 || p.y > H + 40){ fx('splash', cx, Math.min(p.y + 20, H - 60), .5); hurt(true); if(S.over) return; }
  if(p.x > S.L.cols*T - p.w) p.x = S.L.cols*T - p.w;
  // stars, items, the way out
  var fr = S.trail.length > 24 ? S.trail[S.trail.length - 24] : null;
  S.stars.forEach(function(s){ if(s.got) return;
    if(Math.abs(s.x - cx) < 26 && Math.abs(s.y - (p.y + 17)) < 30 || (fr && S.friend && Math.hypot(s.x - fr.x, s.y - fr.y + 20) < 52)){ s.got = true; S.got++; fx('spark', s.x, s.y, .5); beep(880, .08); beep(1320, .12); } });
  S.items.forEach(function(it){ if(it.got) return;
    if(Math.abs(it.x - cx) < 28 && Math.abs(it.y - (p.y + 17)) < 32){ it.got = true; fx('spark', it.x, it.y, .5); beep(700, .1); beep(1050, .16);
      if(it.k === 'key'){ S.key = true; say('You got your key! The door is open.'); }
      else if(S.boss){ S.shots.push({k:'scare', x:it.x, y:it.y, t:0}); } } });
  var E = S.L.exit;
  if(Math.abs(E.x - cx) < 30 && E.y - (p.y + p.h) > -20 && E.y - (p.y + p.h) < 140){ if(S.boss && !S.bossDown) say('Find all 3 scary drawings first!', 1.5); else { win(); return; } }
  S.trail.push({x:cx, y:p.y + p.h, d:p.dir}); if(S.trail.length > 60) S.trail.shift();
  // baddies
  for(i = S.bads.length - 1; i >= 0; i--){
    var b = S.bads[i], K = BK[b.k]; b.t += dt;
    if(K[2] === 'walk'){
      var ahead = Math.floor((b.vx > 0 ? b.x + b.w + 2 : b.x - 2)/T), row = Math.floor((b.y + b.h - 2)/T), under = Math.floor((b.y + b.h + 2)/T), mid = Math.floor((b.x + b.w/2)/T);
      if(b.eat > 0){ b.eat -= dt; if(b.eat <= 0 && b.eatAt){ delete S.rb[b.eatAt]; var ec = b.eatAt.split(','); fx('dust', ec[0]*T + 20, ec[1]*T + 20, .5); beep(200, .12, 'square', .04); b.eatAt = null; } }
      else {
        if(K[4] && S.rb[ahead + ',' + row]){ b.eat = .7; b.eatAt = ahead + ',' + row; }
        else if(K[4] && S.rb[mid + ',' + under] === 'b'){ b.eat = .7; b.eatAt = mid + ',' + under; }
        else if(solid(ahead, row) || !(solid(ahead, under) || oneway(ahead, under))) b.vx = -b.vx;
        else b.x += b.vx*dt;
      }
      if(!(solid(mid, under) || oneway(mid, under))){ b.vy += 1800*dt; b.y += b.vy*dt; if(b.y > H + 60){ S.bads.splice(i, 1); continue; } } else b.vy = 0;
    } else if(K[2] === 'fly'){ b.x += b.vx*dt; if(b.x < b.x0){ b.x = b.x0; b.vx = -b.vx; } if(b.x > b.x1){ b.x = b.x1; b.vx = -b.vx; } b.y = b.y0 + Math.sin(b.t*2)*14; }
    if(p.x + p.w > b.x + 4 && p.x < b.x + b.w - 4 && p.y + p.h > b.y + 5 && p.y < b.y + b.h){
      if(K[3] && p.vy > 60 && p.y + p.h < b.y + 22){ S.bads.splice(i, 1); p.vy = -400; p.dbl = false; fx('pop', b.x + 18, b.y + 16, .4); beep(600, .1, 'square', .05, 200); }
      else { hurt(false); if(S.over) return; }
    }
  }
  // the Scribble Monster
  var B = S.boss;
  if(B){
    B.t += dt; if(B.st > 0) B.st -= dt;
    if(!S.bossDown){
      B.y = 190 + Math.sin(B.t*1.3)*40; B.cd -= dt;
      if(B.cd <= 0 && B.x - p.x < 900){ B.cd = B.hp < 3 ? 2.1 : 2.9; B.st = .5; B.thr = 1; var ft = 1.4; S.shots.push({k:'scrib', x:B.x - 40, y:B.y, vx:(cx - B.x + 40)/ft, vy:(p.y + 20 - B.y)/ft - 450*ft, t:0}); beep(200, .15, 'sawtooth', .04, 120); }
    } else if(B.y < 400){ B.y += 160*dt; }
  }
  for(i = S.shots.length - 1; i >= 0; i--){
    var s = S.shots[i]; s.t += dt;
    if(s.k === 'scare'){
      var k = Math.min(1, s.t/.8); s.px = s.x + (B.x - s.x)*k; s.py = s.y + (B.y - s.y)*k - Math.sin(k*3.14)*80;
      if(k >= 1){ S.shots.splice(i, 1); B.hp--; B.st = .9; B.thr = 0; fx('pop', B.x, B.y, .5); beep(160, .3, 'square', .06, 60);
        if(B.hp <= 0){ S.bossDown = true; say('The Scribble Monster is scared away! Run to the page corner!', 3); S.shots = S.shots.filter(function(q){ return q.k === 'scare'; }); break; } else say('Scared him! ' + B.hp + ' more to go.', 1.6); }
    } else {
      s.vy += 900*dt; s.x += s.vx*dt; s.y += s.vy*dt;
      if(Math.abs(s.x - cx) < 22 && Math.abs(s.y - (p.y + 17)) < 26){ S.shots.splice(i, 1); fx('pop', s.x, s.y, .3); hurt(false); if(S.over) return; }
      else if(s.y > H || solid(Math.floor(s.x/T), Math.floor(s.y/T))){ fx('dust', s.x, s.y, .4); S.shots.splice(i, 1); }
    }
  }
  // ink rain bounces off the umbrella
  if(P.rain){
    if(S.rain.length < 46) S.rain.push({x:S.cam + Math.random()*(W + 120), y:-20 - Math.random()*80, v:520 + Math.random()*160});
    for(i = S.rain.length - 1; i >= 0; i--){ var d = S.rain[i]; d.y += d.v*dt; d.x -= 110*dt;
      if(Math.abs(d.x - cx) < 26 && d.y > p.y - 66 && d.y < p.y){ fx('drop', d.x, p.y - 66, .25); S.rain.splice(i, 1); }
      else if(d.y > H || solid(Math.floor(d.x/T), Math.floor(d.y/T))) S.rain.splice(i, 1); }
  }
  S.fx.forEach(function(f){ f.t += dt; }); S.fx = S.fx.filter(function(f){ return f.t < f.d; });
  S.cam = Math.max(0, Math.min(S.L.cols*T - W, p.x - 380));
}
function win(){
  S.won = true; var n = Math.max(1, S.got);
  SV.stars[S.page] = Math.max(SV.stars[S.page] || 0, n); SV.un = Math.max(SV.un, Math.min(PAGES.length, S.page + 2)); save();
  beep(660, .12); beep(880, .12); beep(1320, .25);
  if(S.page === PAGES.length - 1){ mode = 'story'; S.story = 'out'; return; }
  endCard(true);
}
function endCard(won){
  var n = Math.max(1, S.got), last = S.page === PAGES.length - 1;
  $('endT').textContent = won ? (last ? 'Siren is home!' : 'Page finished!') : 'Oops!';
  $('endS').textContent = won ? '\u2605\u2605\u2605'.slice(0, n) + '\u2606\u2606\u2606'.slice(0, 3 - n) : '';
  $('endP').textContent = won ? (S.got < 3 ? 'You found ' + S.got + ' of 3 star stickers. Can you get them all?' : 'You found every star sticker!') : 'Siren ran out of hearts. Try again, or change what you built.';
  $('endA').textContent = won ? (last ? 'Play a page again' : 'Next page') : 'Try again';
  $('endA').onclick = function(){ if(won){ if(last) menu(); else openPage(S.page + 1); } else { $('end').classList.remove('on'); startRun(); } };
  $('endB').textContent = 'Build again'; $('endB').onclick = function(){ $('end').classList.remove('on'); mode = 'build'; };
  $('endC').onclick = menu;
  var pic = won ? 'siren-win' : 'siren-oops', im = $('endI');
  if((window.SIREN_ART || []).indexOf(pic) >= 0){ im.src = 'sprites/' + pic + '.webp'; im.style.display = 'block'; } else im.style.display = 'none';
  $('end').classList.add('on');
}
function menu(){
  mode = 'menu'; running = false; $('end').classList.remove('on');
  var box = $('pages'); box.innerHTML = '';
  PAGES.forEach(function(P, i){
    var b = document.createElement('button'), st = SV.stars[i] || 0;
    b.className = 'lv' + (i >= SV.un ? ' lock' : st ? ' done' : '');
    b.innerHTML = '<b>' + (i + 1) + '</b><span>' + (i >= SV.un ? '\uD83D\uDD12' : '\u2605\u2605\u2605'.slice(0, st) + '\u2606\u2606\u2606'.slice(0, 3 - st)) + '</span>';
    b.title = P.name; if(i < SV.un) b.onclick = function(){ openPage(i); };
    box.appendChild(b);
  });
  $('title').classList.add('on');
}

// ---------- drawing the world ----------
function txt(s, x, y, size, col, align, max){
  g.font = 'bold ' + size + 'px ' + F; g.textAlign = align || 'center'; g.textBaseline = 'middle';
  g.lineWidth = Math.max(3, size/6); g.strokeStyle = col === '#fff' ? INK : '#fff'; g.lineJoin = 'round'; g.strokeText(s, x, y, max); g.fillStyle = col || INK; g.fillText(s, x, y, max);
}
function wrap(s, x, y, size, max, col, lh){
  g.font = 'bold ' + size + 'px ' + F; var w = s.split(' '), line = '', n = 0;
  for(var i = 0; i < w.length; i++){ var t = line ? line + ' ' + w[i] : w[i]; if(g.measureText(t).width > max && line){ txt(line, x, y + n*(lh || size*1.25), size, col); n++; line = w[i]; } else line = t; }
  txt(line, x, y + n*(lh || size*1.25), size, col); return n + 1;
}
function rr(x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function btn(r, label, col, size, on){
  g.fillStyle = 'rgba(0,0,0,.25)'; rr(r.x + 2, r.y + 4, r.w, r.h, 14); g.fill();
  g.fillStyle = col || '#fff'; rr(r.x, r.y, r.w, r.h, 14); g.fill(); g.lineWidth = on ? 5 : 3; g.strokeStyle = on ? '#e2574c' : INK; g.stroke();
  if(label) txt(label, r.x + r.w/2, r.y + r.h/2 + 1, size || 20, INK);
}
function girl(x, y, dir, run, air, t, climb){   // code-drawn Siren, feet at x,y
  g.save(); g.translate(x, y); g.scale(dir, 1); g.lineCap = g.lineJoin = 'round';
  var sw = run ? Math.sin(t*14)*7 : 0, cl = climb ? Math.sin(t*10)*5 : 0;
  g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(-3, -14); g.lineTo(-3 - sw, air ? -4 : 0 - Math.max(0, cl)); g.moveTo(3, -14); g.lineTo(3 + sw, air ? -2 : 0 - Math.max(0, -cl)); g.stroke();
  g.fillStyle = '#35b5a4'; g.beginPath(); g.moveTo(-6, -30); g.lineTo(6, -30); g.lineTo(10, -12); g.lineTo(-10, -12); g.closePath(); g.fill(); g.lineWidth = 2; g.stroke();
  g.beginPath(); g.moveTo(-6, -27); g.lineTo(-11 - sw*.5, climb ? -36 + cl : -18); g.moveTo(6, -27); g.lineTo(12 + sw*.5, air || climb ? -36 - cl : -19); g.stroke();
  g.fillStyle = '#7a4a22'; g.beginPath(); g.ellipse(-3, -33, 10, 13, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#f6cfa6'; g.beginPath(); g.arc(1, -38, 8.5, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#7a4a22'; g.beginPath(); g.arc(1, -40, 8.5, Math.PI*1.02, Math.PI*1.9); g.closePath(); g.fill();
  g.fillStyle = INK; g.beginPath(); g.arc(5, -38, 1.5, 0, 7); g.fill(); g.lineWidth = 1.5; g.beginPath(); g.arc(4, -36, 3.2, .3, 1.7); g.stroke();
  g.strokeStyle = '#f2b400'; g.lineWidth = 3; g.beginPath(); g.moveTo(-4, -46); g.lineTo(-11, -37); g.stroke();
  g.restore();
}
// where the top of her head is in each cell: [x from the middle, height above her feet], in cell pixels (cells are 192)
var HEAD = {'siren-idle':[[-3,175],[-3,175],[-4,174],[-2,175]], 'siren-run':[[4,175],[2,175],[4,175],[4,175]], 'siren-jump':[[1,175],[-4,149],[-8,166],[9,140]], 'siren-make':[[-1,175],[1,134],[0,175],[-4,112]],
  'siren-climb':[[-2,175],[1,175],[3,175],[-1,175]], 'siren-ride':[[-10,146],[-4,146]]};
var SZ = 88, BODY = SZ*175/192, HATW = 50, HATH = 40;   // a cell drawn in the run, and how tall she stands in it
// pose: [sheet, cell, size (1 = run size), hat] where hat false leaves the hat off; returns where the hat goes
function siren(x, y, dir, run, air, t, climb, pose){
  var n = 'siren-idle', i = 0, k = pose && pose[2] || 1, hx = 1, hy = 56*k, vy = S && S.p ? S.p.vy : 0;
  if(pose){ n = pose[0]; i = pose[1]; }
  else if(climb){ if(img['siren-climb']){ n = 'siren-climb'; i = ((Math.floor((S && S.p ? S.p.y : 0)/15) % 4) + 4) % 4; } else i = 2; }   // the climb steps follow how far she has moved, so she holds still when she stops
  else if(air){ n = 'siren-jump'; i = vy < -150 ? 0 : vy < 150 ? 1 : 2; }
  else if(run){ n = 'siren-run'; i = Math.floor(t*10) % 4; }
  if(img[n]){ var z = SZ*k, a = HEAD[n][i]; g.save(); g.translate(x, y - (climb && !pose && n !== 'siren-climb' ? Math.abs(Math.sin(t*10))*3 : 0)); g.scale(dir, 1); cell(n, i, -z/2, -z + z/96, z, z); g.restore(); hx = a[0]*z/192; hy = a[1]*z/192 - 8*k; }
  else { g.save(); g.translate(x, y); g.scale(1.3*k, 1.3*k); girl(0, 0, dir, run, air, t, climb); g.restore(); }
  if((!pose || pose[3] !== false) && (SV.draw.hat || DR.hat)) drawPic('hat', x + dir*hx, y - hy, HATW*k, HATH*k, dir < 0);
  return {x:x + dir*hx, y:y - hy};
}
function face(i, x, y, s){ return cell('siren-faces', i, x, y, s, s); }
function drawBg(P, cam){
  g.fillStyle = P.night ? '#1c1a4a' : PAPER; g.fillRect(0, 0, W, H);
  var im = img[P.bg];
  if(im){ var off = -((cam*.3) % W); g.globalAlpha = P.night ? .45 : .5; for(var i = 0; i < 2; i++){ if(i % 2 === Math.floor(cam*.3/W) % 2) g.drawImage(im, off + i*W, 0, W, H); else { g.save(); g.translate(off + i*W + W, 0); g.scale(-1, 1); g.drawImage(im, 0, 0, W, H); g.restore(); } } g.globalAlpha = 1; }
  else { g.strokeStyle = '#cfe3f5'; g.lineWidth = 2; for(var y = 60; y < H; y += 40){ g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } }
}
function drawTiles(P, cam, bl){
  var c0 = Math.max(0, Math.floor(cam/T)), c1 = Math.min(S.L.cols - 1, c0 + 25), x, y, t, q;
  for(x = c0; x <= c1; x++) for(y = 0; y < ROWS; y++){
    t = S.L.t[y][x]; var px = x*T - cam, py = y*T;
    if(t === 1){
      var topc = y === 0 || S.L.t[y - 1][x] !== 1;
      if(!cell('blocks-a', P.tile[topc ? 0 : 1], px, py, T, T)){ g.fillStyle = topc ? '#7cc45a' : '#b9824f'; g.fillRect(px, py, T, T); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(px + 1, py + 1, T - 2, T - 2); }
    } else if(t === 2){
      var surf = S.L.t[y - 1][x] !== 2, wv = surf ? Math.sin(clock*3 + x)*3 + 6 : 0;
      g.fillStyle = P.liquid || '#3aa0e8'; g.fillRect(px, py + wv, T + 1, T - wv);
      if(surf){ g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(px, py + wv + 2); g.quadraticCurveTo(px + 20, py + wv - 4, px + 40, py + wv + 2); g.stroke(); }
    } else if(t === 3 && !S.key){
      if(y === 9 && !cell('blocks-b', 7, px - 4, py - 4, T + 8, T*2 + 4)){ g.fillStyle = '#c9482f'; g.fillRect(px, py, T, T*2); g.strokeStyle = INK; g.strokeRect(px, py, T, T*2); }
    } else if(t === 4 && !S.bossDown){
      g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); for(q = 0; q < 6; q++){ g.moveTo(px + 4 + Math.sin(q*9.1 + y)*4, py + q*7); g.lineTo(px + 36 + Math.cos(q*5.3 + y)*4, py + q*7 + 6); } g.stroke();
    }
  }
  for(q in bl){ var c = q.split(','); x = c[0]*T - cam; y = c[1]*T; if(x < -T || x > W) continue; drawBlock(bl[q], x, y, T); }
}
function drawBlock(k, x, y, s){
  var B = BLOCKS[k];
  if(k === 'p'){ if(!cell('blocks-b', 2, x, y - s*.12, s, s*.75)){ g.fillStyle = '#c98a4a'; g.fillRect(x, y, s, s*.3); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x, y, s, s*.3); } return; }
  if(cell(B[0], B[1], x, y, s, s)) return;
  g.strokeStyle = INK; g.lineWidth = 2;
  if(k === 'b'){ g.fillStyle = '#d99a55'; g.fillRect(x, y, s, s); g.strokeRect(x + 1, y + 1, s - 2, s - 2); g.beginPath(); g.moveTo(x, y); g.lineTo(x + s, y + s); g.moveTo(x + s, y); g.lineTo(x, y + s); g.stroke(); }
  else if(k === 'l'){ g.strokeStyle = '#c9482f'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + s*.25, y); g.lineTo(x + s*.25, y + s); g.moveTo(x + s*.75, y); g.lineTo(x + s*.75, y + s); for(var i = 1; i < 4; i++){ g.moveTo(x + s*.25, y + i*s/4); g.lineTo(x + s*.75, y + i*s/4); } g.stroke(); }
  else { g.fillStyle = '#e2574c'; g.fillRect(x + s*.15, y + s*.45, s*.7, s*.2); g.strokeRect(x + s*.15, y + s*.45, s*.7, s*.2); g.fillStyle = '#aab'; g.fillRect(x + s*.3, y + s*.65, s*.4, s*.35); g.strokeRect(x + s*.3, y + s*.65, s*.4, s*.35); }
}
function drawThings(cam, live){
  var L = S.L, E = L.exit, i;
  // the page corner to reach
  if(!cell('things', 4, E.x - cam - 26, E.y - 54 + Math.sin(clock*3)*3, 52, 52)){ g.fillStyle = '#e2574c'; g.beginPath(); g.moveTo(E.x - cam - 20, E.y); g.lineTo(E.x - cam + 20, E.y - 40); g.lineTo(E.x - cam + 20, E.y); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); }
  (live ? S.stars : L.stars).forEach(function(s){ if(s.got) return; var y = s.y + Math.sin(clock*4 + s.x)*3;
    g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(s.x - cam, y, 24, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.setLineDash([4, 4]); g.stroke(); g.setLineDash([]);
    if(!cell('things', 0, s.x - cam - 20, y - 20, 40, 40)){ g.fillStyle = '#ffd84a'; g.beginPath(); for(var k = 0; k < 10; k++){ var a = k*.628 - 1.57, r = k % 2 ? 7 : 16; g.lineTo(s.x - cam + Math.cos(a)*r, y + Math.sin(a)*r); } g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); } });
  (live ? S.items : L.items).forEach(function(it){ if(it.got) return; var y = it.y + Math.sin(clock*4 + it.x)*4;
    g.fillStyle = 'rgba(255,216,74,.45)'; g.beginPath(); g.arc(it.x - cam, y - 4, 27 + Math.sin(clock*6)*3, 0, 7); g.fill(); drawPic(it.k, it.x - cam, y + 18, 44, 44); });
  (live ? S.movers : L.movers).forEach(function(m){
    var x = m.x - cam;
    if(m.k === 'boat'){ drawPic('boat', x + 60, m.y + 30, 150, 90); g.fillStyle = S.P.liquid; g.globalAlpha = .55; g.fillRect(x - 16, m.y + 22, 152, 12); g.globalAlpha = 1; }
    else drawPic('carpet', x + 60, m.y + 26 + Math.sin(clock*5)*2, 130, 44);
    g.strokeStyle = 'rgba(43,43,51,.55)'; g.lineWidth = 3; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(x + 4, m.y + 1); g.lineTo(x + m.w - 4, m.y + 1); g.stroke(); g.setLineDash([]);
  });
  (live ? S.bads : L.bads).forEach(function(b){
    var K = BK[b.k], x = b.x - cam + 18, y = b.y + 32, bob = K[2] === 'walk' ? Math.abs(Math.sin((b.t || 0)*8))*3 : 0, fl = (b.vx || -1) > 0;
    g.save(); g.translate(x, y - bob); if(fl) g.scale(-1, 1); if(b.eat > 0) g.rotate(Math.sin(clock*30)*.12);
    if(!cell(K[0], K[1], -25, -48, 50, 50)){ g.fillStyle = K[3] ? '#9b6bd6' : '#e2574c'; g.beginPath(); g.arc(0, -18, 18, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-7, -22, 5, 0, 7); g.fill(); g.stroke(); }
    g.restore();
  });
}
function drawPlayer(cam){
  var p = S.p, P = S.P, x = p.x + 11 - cam, y = p.y + p.h, i;
  // the friend who follows
  if(S.friend){ var f = S.trail.length > 24 ? S.trail[S.trail.length - 24] : {x:p.x - 30, y:y, d:1}; drawPic('friend', f.x - cam, f.y - 4 + Math.sin(clock*7)*3, 34, 34, f.d < 0); }
  if(p.inv > 0 && Math.floor(p.inv*12) % 2) return;
  if(P.dbl) drawPic('rocket', x - p.dir*24, y - BODY*.28, 30, 42, p.dir < 0);
  if(P.glide){ var ky = p.gliding ? y - BODY - 46 : y - BODY*.42, kx = p.gliding ? x : x - p.dir*27; if(p.gliding){ g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 14, y - BODY*.55); g.lineTo(kx - 20, ky - 4); g.moveTo(x + 14, y - BODY*.55); g.lineTo(kx + 20, ky - 4); g.stroke(); } drawPic('kite', kx, ky, p.gliding ? 76 : 30, p.gliding ? 54 : 30); }
  var air = !p.ground && !p.lad && !p.on, pose = null;
  if(air) p.wasAir = true; else if(p.wasAir){ p.wasAir = false; p.landT = clock; }
  if(p.inv > 1.15) pose = ['siren-make', 3];
  else if(!air && !p.lad && clock - (p.landT || -9) < .13 && img['siren-jump']) pose = ['siren-jump', 3];
  else if(p.on && !p.lad && Math.abs(p.vx) < 1 && img['siren-ride']) pose = ['siren-ride', p.on.k === 'boat' ? 0 : 1];   // she sits down for the ride
  siren(x, y, p.dir, p.ground && Math.abs(p.vx) > 1, !p.ground && !p.lad, p.t, p.lad, pose);
  if(P.rain){ g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(x + p.dir*20, y - BODY*.5); g.lineTo(x + p.dir*6, y - BODY - 34); g.stroke(); drawPic('umbrella', x + p.dir*5, y - BODY - 30, 84, 50); }
  if(P.dark) drawPic('lantern', x + p.dir*31, y - BODY*.2, 30, 36);
}
function drawFx(cam){
  S.fx.forEach(function(f){
    var k = f.t/f.d, x = f.x - cam, s;
    g.globalAlpha = 1 - k;
    if(f.k === 'spark'){ s = 30 + k*40; if(!cell('fx', 0, x - s/2, f.y - s/2, s, s)){ g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(x, f.y, s/3, 0, 7); g.fill(); } }
    else if(f.k === 'dust' || f.k === 'puff'){ s = 30 + k*36; if(!cell('fx', 1, x - s/2, f.y - s/2, s, s)){ g.fillStyle = '#ddd'; g.beginPath(); g.arc(x, f.y, s/3, 0, 7); g.fill(); } }
    else if(f.k === 'splash'){ s = 40 + k*50; if(!cell('fx', 2, x - s/2, f.y - s/2, s, s)){ g.fillStyle = '#3aa0e8'; g.beginPath(); g.arc(x, f.y, s/3, 0, 7); g.fill(); } }
    else if(f.k === 'pop'){ s = 40 + k*50; if(!cell('fx', 3, x - s/2, f.y - s/2, s, s)){ g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(x, f.y, s/3, 0, 7); g.stroke(); } }
    else if(f.k === 'drop'){ g.fillStyle = INK; for(var i = -1; i <= 1; i += 2){ g.beginPath(); g.arc(x + i*k*16, f.y - 6 + k*k*20 - k*10, 2.5, 0, 7); g.fill(); } }
    else if(f.k === 'boing'){ g.strokeStyle = '#ffd84a'; g.lineWidth = 4; g.beginPath(); g.arc(x, f.y, 14 + k*26, Math.PI*1.15, Math.PI*1.85); g.stroke(); }
    g.globalAlpha = 1;
  });
}
function drawBoss(cam){
  var B = S.boss; if(!B) return; var x = B.x - cam, fr = S.bossDown ? 3 : B.st > 0 ? (B.thr ? 1 : 2) : (B.hp < 3 ? 2 : 0), s = 170;
  g.save(); g.translate(x, B.y + (B.st > 0 && !B.thr ? Math.sin(clock*40)*5 : 0)); g.scale(-1, 1);   // the art faces right, so flip him to face Siren
  if(!cell('boss', fr, -s/2, -s/2, s, s)){ g.fillStyle = INK; g.beginPath(); g.arc(0, 0, 60, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-18, -10, 14, 0, 7); g.arc(18, -10, 14, 0, 7); g.fill(); }
  g.restore();
  if(!S.bossDown) for(var i = 0; i < 3; i++){ g.fillStyle = i < B.hp ? '#e2574c' : 'rgba(0,0,0,.2)'; g.beginPath(); g.arc(x - 24 + i*24, B.y - 96, 8, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); }
}
// run buttons for fingers
var TB = {l:{x:74, y:494, r:46}, r:{x:186, y:494, r:46}, j:{x:880, y:490, r:54}};
var RB = {build:{x:742, y:8, w:100, h:40}, pages:{x:850, y:8, w:100, h:40}};
function drawRun(){
  var P = S.P, p = S.p, cam = S.cam, i;
  drawBg(P, cam); drawTiles(P, cam, S.rb); drawThings(cam, true); drawBoss(cam);
  S.shots.forEach(function(s){ if(s.k === 'scare') drawPic('scare', s.px - cam, s.py + 20, 40, 40); else if(!cell('baddies-a', 0, s.x - cam - 16, s.y - 16, 32, 32)){ g.fillStyle = INK; g.beginPath(); g.arc(s.x - cam, s.y, 12, 0, 7); g.fill(); } });
  drawPlayer(cam); drawFx(cam);
  if(P.rain){ g.strokeStyle = 'rgba(30,30,50,.75)'; g.lineWidth = 2.5; g.beginPath(); S.rain.forEach(function(d){ g.moveTo(d.x - cam, d.y); g.lineTo(d.x - cam + 4, d.y - 14); }); g.stroke(); }
  if(P.dark){ g.fillStyle = 'rgba(20,10,45,.9)'; g.beginPath(); g.rect(0, 0, W, H); g.arc(p.x + 11 - cam, p.y + 10, 150 + Math.sin(clock*5)*4, 0, 7); g.fill('evenodd'); g.strokeStyle = 'rgba(255,220,120,.35)'; g.lineWidth = 10; g.beginPath(); g.arc(p.x + 11 - cam, p.y + 10, 150, 0, 7); g.stroke(); }
  // top bar: her face shows how it is going
  var hx0 = face(p.inv > 0 ? 2 : S.got >= 3 ? 3 : 0, 4, 1, 52) ? 58 : 10;
  for(i = 0; i < 3; i++){ g.globalAlpha = i < S.hearts ? 1 : .22; if(!cell('things', 1, hx0 + i*38, 6, 38, 38)){ g.fillStyle = '#e2574c'; g.beginPath(); g.arc(hx0 + 19 + i*38, 25, 13, 0, 7); g.fill(); } g.globalAlpha = 1; }
  for(i = 0; i < 3; i++){ g.globalAlpha = i < S.got ? 1 : .25; if(!cell('things', 0, hx0 + 126 + i*36, 6, 38, 38)){ g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(hx0 + 145 + i*36, 25, 13, 0, 7); g.fill(); } g.globalAlpha = 1; }
  txt((S.page + 1) + '. ' + P.name, 480, 26, 22, '#fff');
  btn(RB.build, 'Build', '#ffd84a', 20); btn(RB.pages, 'Pages', '#fff', 20);
  if(S.msg){ g.font = 'bold 22px ' + F; var w = Math.min(900, g.measureText(S.msg.s).width + 40); g.fillStyle = 'rgba(255,255,255,.92)'; rr(480 - w/2, 62, w, 40, 14); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); txt(S.msg.s, 480, 83, 22, INK, 'center', w - 20); }
  // finger buttons
  var I = inp();
  [['l', '\u25C0'], ['r', '\u25B6'], ['j', 'JUMP']].forEach(function(q){ var b = TB[q[0]];
    g.globalAlpha = I[q[0]] ? .85 : .5; g.fillStyle = '#fff'; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.globalAlpha = .9; txt(q[1], b.x, b.y + 1, q[0] === 'j' ? 24 : 34, INK); g.globalAlpha = 1; });
}
// ---------- BUILD screen ----------
var BB = {draw:{x:566, y:492, w:110, h:58}, clear:{x:684, y:492, w:100, h:58}, go:{x:792, y:488, w:158, h:66}, pages:{x:850, y:8, w:100, h:40}, pl:{x:10, y:210, w:54, h:80}, pr:{x:896, y:210, w:54, h:80}};
function palette(){ var a = []; BORDER.forEach(function(k){ if(S.P.inv[k]) a.push({k:k, x:14 + a.length*134, y:488, w:126, h:66}); }); return a; }
function drawBuild(){
  var P = S.P, cam = S.bcam, x, y, q;
  drawBg(P, cam);
  g.save(); g.translate(0, -BOY);
  g.strokeStyle = 'rgba(43,43,51,.2)'; g.lineWidth = 1; g.beginPath();
  for(x = -(cam % T); x <= W; x += T){ g.moveTo(x, 0); g.lineTo(x, 560); } for(y = 0; y <= 560; y += T){ g.moveTo(0, y); g.lineTo(W, y); } g.stroke();
  drawTiles(P, cam, S.pl); drawThings(cam, false);
  siren(50 + 11 - cam, startRow()*T, 1, false, false, 0, false, img['siren-make'] ? ['siren-make', P.sol.every(function(q){ return S.pl[q[1] + ',' + q[2]]; }) ? 2 : 1] : null);
  if(S.L.boss){ var bx = S.L.boss.x - cam; g.save(); g.translate(bx, 200); g.scale(-1, 1); cell('boss', 0, -85, -85, 170, 170); g.restore(); }
  // where the trouble is
  var done = {}, pulse = .5 + Math.sin(clock*5)*.3;
  P.sol.forEach(function(s){
    var filled = S.pl[s[1] + ',' + s[2]];
    if(S.page < 2 && !filled){ g.globalAlpha = .3 + pulse*.25; drawBlock(s[0], s[1]*T - cam, s[2]*T, T); g.globalAlpha = 1; g.setLineDash([5, 4]); g.strokeStyle = '#e2574c'; g.lineWidth = 2.5; g.strokeRect(s[1]*T - cam + 2, s[2]*T + 2, T - 4, T - 4); g.setLineDash([]); }
    var key = Math.round(s[1]/4); if(done[key] || filled) return; done[key] = 1;
    if(S.page >= 2){ g.fillStyle = 'rgba(226,87,76,' + (.55 + pulse*.4) + ')'; g.beginPath(); g.arc(s[1]*T - cam + 20, s[2]*T - 30 > 60 ? s[2]*T - 26 : 70, 17, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); txt('?', s[1]*T - cam + 20, (s[2]*T - 30 > 60 ? s[2]*T - 26 : 70) + 1, 22, '#fff'); }
  });
  g.restore();
  // top
  g.fillStyle = 'rgba(255,255,255,.92)'; rr(8, 4, 832, 52, 14); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
  if(!face(1, 11, 5, 50)) cell('icons', 1, 12, 6, 48, 48);
  txt((S.page + 1) + '. ' + P.name + ': BUILD', 66, 19, 19, INK, 'left');
  txt(P.tip, 66, 41, 15, '#55606e', 'left', 766);
  btn(BB.pages, 'Pages', '#fff', 20);
  btn(BB.pl, '\u25C0', 'rgba(255,255,255,.85)', 30); btn(BB.pr, '\u25B6', 'rgba(255,255,255,.85)', 30);
  // bottom
  g.fillStyle = 'rgba(251,246,233,.96)'; g.fillRect(0, 480, W, 80); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 480); g.lineTo(W, 480); g.stroke();
  palette().forEach(function(b){ var n = left(b.k); btn(b, '', n ? '#fff' : '#ddd', 0, S.sel === b.k); drawBlock(b.k, b.x + 8, b.y + (b.k === 'p' ? 24 : 9), 48); txt('x' + n, b.x + 92, b.y + 24, 24, n ? INK : '#999'); txt(BLOCKS[b.k][2], b.x + 92, b.y + 50, 13, '#55606e'); });
  btn(BB.draw, '', '#fff'); cell('icons', 0, BB.draw.x + 4, BB.draw.y + 6, 46, 46); txt('Draw', BB.draw.x + 78, BB.draw.y + 30, 19, INK);
  btn(BB.clear, 'Clear', '#fff', 19);
  btn(BB.go, 'GO!  \u25B6', '#7ad66d', 28);
}
var BOY = 40;   // the build view sits one row higher so the bottom of the page shows above the block bar
var drag = null;
function buildDown(p){
  var i, pal = palette();
  if(inR(p, BB.pages)){ keepBuild(); menu(); return; }
  if(p.y >= 480){
    for(i = 0; i < pal.length; i++) if(inR(p, pal[i])){ S.sel = pal[i].k; beep(500, .04); return; }
    if(inR(p, BB.go)){ startRun(); return; }
    if(inR(p, BB.clear)){ S.pl = {}; beep(240, .08); return; }
    if(inR(p, BB.draw)){ keepBuild(); enterDraw(S.P.kind, 'build'); return; }
    return;
  }
  if(inR(p, BB.pl)){ S.bcam = Math.max(0, S.bcam - 360); return; }
  if(inR(p, BB.pr)){ S.bcam = Math.min(S.L.cols*T - W, S.bcam + 360); return; }
  if(p.y < 58) return;
  drag = {x:p.x, y:p.y, cam:S.bcam, moved:false};
}
function buildMove(p){ if(!drag) return; if(Math.abs(p.x - drag.x) > 12) drag.moved = true; if(drag.moved) S.bcam = Math.max(0, Math.min(S.L.cols*T - W, drag.cam - (p.x - drag.x))); }
function buildUp(p){ if(!drag) return; if(!drag.moved) place(S.sel, Math.floor((drag.x + S.bcam)/T), Math.floor((drag.y + BOY)/T)); drag = null; }

// ---------- DRAW screen ----------
function drawDraw(){
  var P = S && S.P, i, ask = D.kind === 'free' ? 'Draw anything you like!' : PAGES[KINDS.indexOf(D.kind)].ask, use = D.kind === 'free' ? 'It is saved in your gallery.' : PAGES[KINDS.indexOf(D.kind)].use;
  if(img.page) g.drawImage(img.page, 0, 0, W, H*960/933); else { g.fillStyle = PAPER; g.fillRect(0, 0, W, H); }
  g.fillStyle = 'rgba(251,246,233,.7)'; g.fillRect(0, 0, W, H);
  if(img['draw-frame']) g.drawImage(img['draw-frame'], 40, 40, 480, 470); else { g.fillStyle = '#e9a23b'; rr(100, 122, 352, 352, 18); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }
  g.fillStyle = '#fff'; g.fillRect(DA.x, DA.y, DA.s, DA.s); g.strokeStyle = 'rgba(43,43,51,.35)'; g.lineWidth = 2; g.strokeRect(DA.x, DA.y, DA.s, DA.s);
  if(!D.used){ g.globalAlpha = .13; var d = doodle(D.kind), s = Math.min(220/d.width, 220/d.height); g.drawImage(d, DA.x + DA.s/2 - d.width*s/2, DA.y + DA.s/2 - d.height*s/2, d.width*s, d.height*s); g.globalAlpha = 1; }
  g.drawImage(D.pc, DA.x, DA.y, DA.s, DA.s);
  wrap(ask, 746, 50, 27, 390, INK, 31);
  txt(use, 746, 128, 16, '#55606e', 'center', 400);
  for(i = 0; i < 10; i++){ var c = DB.cols[i], on = D.col === COLS[i] && D.tool !== 3; g.fillStyle = COLS[i]; rr(c.x, c.y, c.w, c.h, 12); g.fill(); g.lineWidth = on ? 6 : 3; g.strokeStyle = on ? '#e2574c' : INK; g.stroke(); }
  var TI = [0, 1, 2, 4, 5], TN = ['Thin', 'Crayon', 'Fat', 'Rub out', 'Fill'];
  for(i = 0; i < 5; i++){ var t = DB.tools[i]; if(D.tool === i){ g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(t.x + 34, t.y + 34, 40, 0, 7); g.fill(); }
    if(!cell('tools', TI[i], t.x, t.y, t.w, t.h)) btn(t, '', '#fff'); txt(TN[i], t.x + 34, t.y + 78, 13, INK); }
  if(!cell('tools', 6, DB.undo.x + 12, DB.undo.y, 60, 60)) btn(DB.undo, '', '#fff'); txt('Undo', DB.undo.x + 42, DB.undo.y + 70, 14, INK);
  btn({x:DB.clear.x + 4, y:DB.clear.y + 8, w:76, h:44}, 'Clear', '#fff', 17);
  btn(DB.done, '', '#7ad66d'); cell('tools', 7, DB.done.x + 8, DB.done.y + 8, 60, 60); txt('Done', DB.done.x + 116, DB.done.y + 39, 28, INK);
  // how it will look
  if(D.kind === 'hat'){ var hp = siren(62, 550, 1, false, false, 0, false, ['siren-idle', 3, 1.45, false]); if(D.used){ var hc = crop(D.pc); if(hc){ var hs = Math.min(HATW*1.45/hc.width, HATH*1.45/hc.height); g.drawImage(hc, hp.x - hc.width*hs/2, hp.y - hc.height*hs, hc.width*hs, hc.height*hs); } } }
  else if(img['siren-make']) siren(58, 550, 1, false, false, 0, false, ['siren-make', 0, 1.45]);
}
// ---------- story and gallery ----------
function drawStory(){
  var out = S.story === 'out', n = out ? 'story-end' : 'story-intro';
  if(img.page) g.drawImage(img.page, 0, 0, W, H*960/933); else { g.fillStyle = PAPER; g.fillRect(0, 0, W, H); }
  if(img[n]){ g.drawImage(img[n], 180, 72, 600, 338); g.lineWidth = 4; g.strokeStyle = INK; g.strokeRect(180, 72, 600, 338); }
  else { g.save(); g.translate(480, 300); g.scale(3.2, 3.2); girl(0, 0, 1, false, !out, 0); g.restore(); if(!out){ g.strokeStyle = '#2f8fe8'; g.lineWidth = 5; g.beginPath(); for(var a = 0; a < 14; a += .2) g.lineTo(480 + Math.cos(a + clock*3)*(30 + a*12), 250 + Math.sin(a + clock*3)*(20 + a*8)); g.stroke(); } else for(var i = 0; i < 3; i++) cell('things', 0, 330 + i*110, 110 + Math.sin(clock*3 + i)*8, 80, 80); }
  var y = img[n] ? 432 : 370;
  wrap(out ? 'The Scribble Monster ran away and the last page turned. WHOOSH! Siren was back at her desk, with a sketchbook full of her own drawings.' : 'Siren was drawing in her sketchbook when... WHOOSH! The page pulled her right in. To get home she has to finish every page.', 480, y, 22, 760, INK, 28);
  txt('Tap to go on', 480, 528, 18, '#e2574c');
}
var GL = ['Hat', 'Friend', 'Lantern', 'Boat', 'Kite', 'Umbrella', 'Rocket pack', 'Key', 'Flying carpet', 'Scary thing'];
var GB = {back:{x:14, y:10, w:110, h:44}};
function gcell(i){ return {x:40 + (i % 4)*224, y:74 + Math.floor(i/4)*160, w:208, h:148}; }
function drawGallery(){
  if(img.page) g.drawImage(img.page, 0, 0, W, H*960/933); else { g.fillStyle = PAPER; g.fillRect(0, 0, W, H); }
  g.fillStyle = 'rgba(251,246,233,.75)'; g.fillRect(0, 0, W, H);
  txt("Siren's Gallery", 480, 34, 30, INK); txt('Tap a picture to draw it again', 760, 36, 15, '#55606e'); btn(GB.back, 'Back', '#fff', 20);
  KINDS.concat(['free']).forEach(function(k, i){
    var c = gcell(i), has = SV.draw[k]; g.fillStyle = '#fff'; rr(c.x, c.y, c.w, c.h, 14); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
    g.globalAlpha = has ? 1 : .2; drawPic(k, c.x + c.w/2, c.y + 112, 150, 96); g.globalAlpha = 1;
    txt(k === 'free' ? 'Free drawing' : (i + 1) + '. ' + GL[i], c.x + c.w/2, c.y + 131, 14, INK, 'center', c.w - 12);
  });
}

// ---------- loop ----------
function render(){
  if(mode === 'run') drawRun(); else if(mode === 'build') drawBuild(); else if(mode === 'draw') drawDraw(); else if(mode === 'story') drawStory(); else if(mode === 'gallery') drawGallery();
  else { if(img.page) g.drawImage(img.page, 0, 0, W, H*960/933); else { g.fillStyle = PAPER; g.fillRect(0, 0, W, H); } }
}
var lastT = 0;
function frame(ts){
  var dt = Math.min(.033, (ts - lastT)/1000 || 0); lastT = ts;
  if(!manual){ var n = Math.max(1, Math.round(dt/.0085)); for(var i = 0; i < n; i++) update(dt/n); }
  render(); requestAnimationFrame(frame);
}

// ---------- input ----------
function pos(e){ var r = cv.getBoundingClientRect();
  if(document.documentElement.classList.contains('turn')) return {x:(e.clientY - r.top)*W/r.height, y:(r.right - e.clientX)*H/r.width};   // game is turned sideways
  return {x:(e.clientX - r.left)*W/r.width, y:(e.clientY - r.top)*H/r.height}; }
var ptr = {};
function touchSet(){ touch.l = touch.r = touch.j = 0; for(var id in ptr){ var p = ptr[id]; for(var k in TB) if(Math.hypot(p.x - TB[k].x, p.y - TB[k].y) < TB[k].r + 14) touch[k] = 1; } }
cv.addEventListener('pointerdown', function(e){
  e.preventDefault(); var p = pos(e); try{ cv.setPointerCapture(e.pointerId); }catch(x){}
  if(mode === 'run'){
    if(inR(p, RB.build)){ mode = 'build'; S.bcam = Math.max(0, Math.min(S.L.cols*T - W, S.p.x - 400)); return; }
    if(inR(p, RB.pages)){ menu(); return; }
    ptr[e.pointerId] = p; touchSet();
  }
  else if(mode === 'build') buildDown(p);
  else if(mode === 'draw') drawDown(p);
  else if(mode === 'story'){ if(S.story === 'in'){ SV.seen = 1; save(); if(!SV.draw[S.P.kind]) enterDraw(S.P.kind, 'build'); else mode = 'build'; } else endCard(true); beep(520, .08); }
  else if(mode === 'gallery'){ if(inR(p, GB.back)){ menu(); return; } KINDS.concat(['free']).forEach(function(k, i){ if(mode === 'gallery' && inR(p, gcell(i))) enterDraw(k, 'gallery'); }); }
});
cv.addEventListener('pointermove', function(e){
  var p = pos(e);
  if(mode === 'run'){ if(ptr[e.pointerId]){ ptr[e.pointerId] = p; touchSet(); } }
  else if(mode === 'build') buildMove(p); else if(mode === 'draw') drawMove(p);
});
function up(e){
  var p = pos(e); delete ptr[e.pointerId]; touchSet();
  if(mode === 'build') buildUp(p); else if(mode === 'draw' && D){ D.down = false; D.last = null; }
}
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
addEventListener('keydown', function(e){ keys[e.code] = 1; if(mode === 'run' && /^(Space|Arrow)/.test(e.code)) e.preventDefault(); if(e.code === 'Enter' && mode === 'build') startRun(); if(e.code === 'KeyB' && mode === 'run') mode = 'build'; });
addEventListener('keyup', function(e){ keys[e.code] = 0; });
addEventListener('blur', function(){ keys = {}; ptr = {}; touchSet(); });
$('gal').onclick = function(){ $('title').classList.remove('on'); mode = 'gallery'; running = true; };
['port', 'endI'].forEach(function(id){ $(id).onerror = function(){ this.style.display = 'none'; }; });
if((window.SIREN_ART || []).indexOf('siren-portrait') >= 0){ $('port').src = 'sprites/siren-portrait.webp'; $('port').style.display = 'block'; }
if((window.SIREN_ART || []).indexOf('logo') >= 0){ var lg = $('logo'); lg.innerHTML = '<img src="sprites/logo.webp" alt="Siren: Sketchbook World">'; lg.className = 'logo'; }

// ---------- test hook ----------
window.__siren = {
  pages:PAGES.length, kinds:KINDS,
  start:function(i, step){ SV.seen = 1; openPage(i); if(step === 'draw') enterDraw(PAGES[i].kind, 'build'); else if(step === 'build'){ D = null; mode = 'build'; } else if(step === 'run'){ D = null; mode = 'build'; startRun(); } },
  manual:function(b){ manual = b; }, step:function(dt){ update(dt); }, input:function(o){ bot = o; }, go:startRun,
  stroke:function(pts, col, tool){ if(col) D.col = col; if(tool != null) D.tool = tool; snap(); D.last = null; pts.forEach(function(q){ dot(q[0], q[1]); }); D.last = null; },
  fillAt:function(x, y, col){ if(col) D.col = col; snap(); fill(x, y); }, done:function(){ if(D) finishDraw(); },
  place:function(k, x, y){ return place(k, x, y); }, clear:function(){ S.pl = {}; }, left:function(k){ return left(k); },
  solve:function(){ S.pl = {}; return S.P.sol.every(function(s){ return place(s[0], s[1], s[2]); }); },
  cell:function(x, y){ return {solid:solid(x, y), oneway:oneway(x, y), lad:blk(x, y) === 'l', spring:blk(x, y) === 's', liquid:tile(x, y) === 2}; },
  support:function(px, py){ var x = Math.floor(px/T), y = Math.floor(py/T); if(solid(x, y) || oneway(x, y)) return true; return S.movers.some(function(m){ return px >= m.x && px <= m.x + m.w && Math.abs(py - m.y) < 14; }); },
  state:function(){ var p = S && S.p; return {mode:mode, page:S ? S.page : -1, hearts:S && S.hearts, got:S && S.got, won:!!(S && S.won), over:!!(S && S.over), key:!!(S && S.key), boss:S && S.boss ? S.boss.hp : null, bossDown:!!(S && S.bossDown),
    p:p ? {x:p.x, y:p.y, w:p.w, h:p.h, vy:p.vy, ground:p.ground, lad:p.lad, on:p.on ? p.on.k : null, dbl:p.dbl, onLad:ladAt(p.x + 11, p.y + 17) || ladAt(p.x + 11, p.y + 33)} : null,
    placed:S ? Object.keys(mode === 'run' ? S.rb : S.pl).length : 0, bads:S && S.bads ? S.bads.map(function(b){ return {k:b.k, x:b.x, y:b.y, vx:b.vx}; }) : [], movers:S && S.movers ? S.movers.map(function(m){ return {k:m.k, x:m.x, y:m.y, w:m.w, x0:m.x0, x1:m.x1, done:m.done}; }) : [],
    cols:S ? S.L.cols : 0, cam:S ? S.cam : 0, draw:Object.keys(SV.draw), sel:S && S.sel, glide:!!(S && S.P.glide), dbl:!!(S && S.P.dbl), save:SV}; },
  menu:menu, gallery:function(){ $('title').classList.remove('on'); mode = 'gallery'; }, pic:function(k){ var p = pic(k); return {w:p.width, h:p.height, own:!!DR[k]}; }, sol:function(i){ return PAGES[i].sol; }
};
menu(); requestAnimationFrame(frame);
})();

// COURTNEE: THE BIG GULP - an original gulp-and-borrow-powers platformer for Babcock Branches.
(function(){
'use strict';
var cv = document.getElementById('c'), g = cv.getContext('2d'), W = 960, H = 560, T = 48, ROWS = 12, GR = 9, CAMY = ROWS*T - H;
var FONT = '"Trebuchet MS", system-ui, sans-serif';
function $(id){ return document.getElementById(id); }

// ---------- art (only names listed in window.COURTNEE_ART are requested; everything has a code-drawn fallback) ----------
// Sheets: ground 5x2 (top row = walkable top per world, bottom row = fill), walls 4x2 (ice, cracked, water, lift, crate, spikes, mushroom, metal),
// things 3x2 (star, fork, heart, flag, door, chest), snacks 4x2 and icons 4x2 (fire, ice, rock, zap, wind, bounce, bubble, chef),
// fx 2x2 (suction swirl, pop, sparkle, puff ball), baddies-a 4x2 and baddies-b 4x2 (top row standing, bottom row second pose), baddies-plain 3x2.
// hero = every Courtnee pose in one sheet (see HERO below), hero-run = the 4-step running cycle for each power outfit (see HERORUN), faces 2x2 (happy, hungry, surprised, smug), portrait, win, oops, story-intro, story-end.
var img = {};
(window.COURTNEE_ART || []).forEach(function(n){ var i = new Image(); i.onload = function(){ img[n] = i; if(n === 'logo') logoArt(); if(n === 'portrait' && $('tp')){ $('tp').src = i.src; $('tp').hidden = false; } }; i.src = 'sprites/' + n + '.webp'; });
function logoArt(){ var h = $('logo'); h.className = 'logo'; h.innerHTML = ''; var l = img.logo.cloneNode(); l.alt = 'Courtnee: The Big Gulp'; h.appendChild(l); }
function cell(name, i, cols, x, y, w, h, flip){
  var im = img[name]; if(!im) return false;
  var cs = im.width/cols, sx = (i % cols)*cs, sy = Math.floor(i/cols)*cs;
  if(flip){ g.save(); g.translate(x + w, y); g.scale(-1, 1); g.drawImage(im, sx, sy, cs, cs, 0, 0, w, h); g.restore(); }
  else g.drawImage(im, sx, sy, cs, cs, x, y, w, h);
  return true;
}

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

// ---------- powers, baddies, worlds ----------
var POWERS = ['fire', 'ice', 'rock', 'zap', 'wind', 'bounce', 'bubble', 'chef'];
var PINFO = {
  fire:  {name:'Fire',   col:'#ff5a2a', use:'Hold POWER to breathe fire. It melts ice walls.'},
  ice:   {name:'Ice',    col:'#58c8ff', use:'Hold POWER to blow snow. It freezes water into a path.'},
  rock:  {name:'Rock',   col:'#9a8f8a', use:'Press POWER to pound. It smashes cracked stone.'},
  zap:   {name:'Zap',    col:'#ffd21f', use:'Press POWER to shoot a bolt. Stand on a lift and zap it!'},
  wind:  {name:'Wind',   col:'#5fe0d0', use:'Hold JUMP in the air to glide over big gaps.'},
  bounce:{name:'Bounce', col:'#6bd13a', use:'Your jumps go super high. Land on baddies to squash them.'},
  bubble:{name:'Bubble', col:'#ff7ac8', use:'Hold POWER to float up in a bubble.'},
  chef:  {name:'Chef',   col:'#b46bff', use:'Press POWER to swing the pan. It flips spiky pineapples away.'}
};
var HINT = {
  crate:'Hold GULP to breathe in the snack. Then press GULP to spit it at the crates!',
  fire:'An ice wall! Gulp the chili, press POWER to swallow it, then hold POWER to melt the wall.',
  ice:'Deep water! Swallow the snow cone, then hold POWER to freeze a path.',
  rock:'Cracked stone! Swallow the boulder, then press POWER to smash it.',
  zap:'A dead lift! Swallow the battery, stand on the lift and press POWER.',
  wind:'A huge gap! Swallow the pinwheel, jump and HOLD JUMP to glide.',
  bounce:'A tall wall! Swallow the bouncy ball and jump.',
  bubble:'A very tall wall! Swallow the bubblegum, then hold POWER to float over.',
  chef:'A spiky pineapple blocks the tunnel! Swallow the frying pan and press POWER next to it.',
  boss:'Boss! Gulp what it throws and spit it back, or use a power.'
};
// sheet, index, columns in the sheet, size on screen, how it moves
var KIND = {
  tomato:   {s:'baddies-plain', i:0, n:3, w:44, h:44, mv:'walk', sp:55, col:'#e33'},
  broccoli: {s:'baddies-plain', i:1, n:3, w:44, h:48, mv:'walk', sp:80, col:'#5b3'},
  donut:    {s:'baddies-plain', i:2, n:3, w:44, h:44, mv:'walk', sp:140, col:'#f6a', spin:1},
  sandwich: {s:'baddies-plain', i:3, n:3, w:50, h:46, mv:'walk', sp:40, col:'#da6'},
  pineapple:{s:'baddies-plain', i:4, n:3, w:52, h:60, mv:'still', col:'#fc3', armor:1},
  pizza:    {s:'baddies-plain', i:5, n:3, w:50, h:40, mv:'fly', sp:90, col:'#fa3'},
  flame:    {s:'baddies-a', i:0, n:4, alt:4, w:48, h:48, mv:'walk', sp:70, col:'#f52', power:'fire'},
  frost:    {s:'baddies-a', i:1, n:4, alt:4, w:48, h:48, mv:'walk', sp:70, col:'#6cf', power:'ice'},
  rocky:    {s:'baddies-a', i:2, n:4, alt:4, w:52, h:46, mv:'walk', sp:35, col:'#987', power:'rock'},
  spark:    {s:'baddies-a', i:3, n:4, alt:4, w:46, h:44, mv:'fly', sp:80, col:'#fd2', power:'zap'},
  puff:     {s:'baddies-b', i:0, n:4, alt:4, w:46, h:46, mv:'fly', sp:70, col:'#f8b', power:'wind'},
  frog:     {s:'baddies-b', i:1, n:4, alt:4, w:48, h:46, mv:'hop', sp:0, col:'#6c4', power:'bounce'},
  fish:     {s:'baddies-b', i:2, n:4, alt:4, w:46, h:42, mv:'float', sp:0, col:'#8bf', power:'bubble'},
  cook:     {s:'baddies-b', i:3, n:4, alt:4, w:46, h:48, mv:'walk', sp:60, col:'#f93', power:'chef'},
  snowball: {w:34, h:34, mv:'ball', col:'#fff'},
  food:     {s:'baddies-plain', i:2, n:3, w:38, h:38, mv:'ball', col:'#f6a', spin:1}
};
var WORLD = [
  {name:'Snack Meadow', bg:'bg-meadow', sky:['#6fd0ff', '#c8f2a0'], top:'#6bd13a', fill:'#b5651d'},
  {name:'Frosty Peaks', bg:'bg-peaks', sky:['#7fc8ff', '#eaf6ff'], top:'#f0f6ff', fill:'#6a6aa0'},
  {name:'Rumble Canyon', bg:'bg-canyon', sky:['#59c0ff', '#ffcf8a'], top:'#f39a2a', fill:'#c8502a'},
  {name:'Storm City', bg:'bg-city', sky:['#2a1a5a', '#5a3a9a'], top:'#8a80a8', fill:'#9a3a52'},
  {name:'Cloud Kitchen', bg:'bg-kitchen', sky:['#8fd0ff', '#ffe6f6'], top:'#f4f6ff', fill:'#c8d6ff'},
  {name:'The Machine', bg:'bg-boss', sky:['#3a1a3a', '#7a3a2a'], top:'#8a80a8', fill:'#9a3a52', tile:3}
];

// ---------- level builder: every level is a hand-picked run of pieces ----------
function Builder(){
  var cols = [], ents = [], marks = [];
  function mk(air){ var a = []; for(var r = 0; r < ROWS; r++) a.push(!air && r >= GR ? '#' : '.'); return a; }
  var b = {
    cols:cols, ents:ents, marks:marks,
    x:function(){ return cols.length; },
    flat:function(n){ for(var i = 0; i < n; i++) cols.push(mk()); return b; },
    gap:function(n){ for(var i = 0; i < n; i++) cols.push(mk(1)); return b; },
    wall:function(ch, top, n){ for(var i = 0; i < (n || 2); i++){ var a = mk(); for(var r = top; r < GR; r++) a[r] = ch; cols.push(a); } return b; },
    hill:function(w, h){ for(var i = 0; i < w; i++){ var a = mk(); for(var r = GR - h; r < GR; r++) a[r] = '#'; cols.push(a); } return b; },
    crates:function(h){ var a = mk(); for(var r = GR - h; r < GR; r++) a[r] = 'C'; cols.push(a); return b; },
    spikes:function(){ var a = mk(); a[GR - 1] = '^'; cols.push(a); return b; },
    plat:function(len, row, stars){ for(var i = 0; i < len; i++){ var a = mk(); a[row] = '='; cols.push(a); if(stars) ents.push({t:'star', c:cols.length - 1, r:row - 1}); } return b; },
    ent:function(t, back, o){ var e = {t:t, c:cols.length - 1 - (back || 0), r:GR - 1}; if(o) for(var k in o) e[k] = o[k]; ents.push(e); return b; },
    bad:function(kind, back, row){ return b.ent('bad', back, {kind:kind, r:row === undefined ? GR - 1 : row}); },
    stars:function(n, back, row){ for(var i = 0; i < n; i++) b.ent('star', (back || 0) + i, {r:row === undefined ? GR - 2 : row}); return b; },
    heart:function(back){ return b.ent('heart', back); },
    check:function(){ b.flat(2); return b.ent('flag', 1); },
    spring:function(back){ return b.ent('spring', back); },
    ped:function(p){ b.flat(3); return b.ent('ped', 1, {power:p}); },
    // A gate is a snack stand followed by something only that power gets past.
    gate:function(type, p){
      var m = {type:type, power:p || type, a:cols.length};
      b.ped(m.power); m.ped = cols.length - 2;
      if(type === 'crate'){ b.flat(3); m.s = cols.length; var a = mk(); for(var r = 0; r < GR; r++) a[r] = 'C'; cols.push(a); }
      else if(type === 'fire'){ b.flat(3); m.s = cols.length; b.wall('I', 0, 2); }
      else if(type === 'rock'){ b.flat(3); m.s = cols.length; b.wall('K', 0, 2); }
      else if(type === 'ice'){ b.flat(2); m.s = cols.length; for(var i = 0; i < 8; i++){ var w = mk(); w[GR] = '~'; cols.push(w); } }
      else if(type === 'zap'){ b.flat(2); m.lift = cols.length; b.flat(2); ents.push({t:'lift', c:cols.length - 2, r:GR - 1}); m.s = cols.length; b.wall('=', 2, 2); }
      else if(type === 'wind'){ b.flat(2); m.s = cols.length; b.gap(10); }
      else if(type === 'bounce'){ b.flat(3); m.s = cols.length; b.wall('=', 4, 2); }
      else if(type === 'bubble'){ b.flat(3); m.s = cols.length; b.wall('=', 2, 2); }
      else if(type === 'chef'){ b.flat(2); m.s = cols.length; for(var j = 0; j < 6; j++){ var t = mk(); for(var q = 0; q <= 6; q++) t[q] = '='; cols.push(t); } ents.push({t:'bad', kind:'pineapple', c:m.s + 3, r:GR - 1}); }
      m.b = cols.length; b.flat(2); marks.push(m); return b;
    },
    // hidden golden fork: up high (take the mushroom) or buried under crates
    secret:function(kind){
      if(kind === 'crate'){ b.flat(1); for(var i = 0; i < 2; i++){ var a = mk(); a[GR - 1] = 'C'; a[GR - 2] = 'C'; cols.push(a); } ents.push({t:'fork', c:cols.length - 1, r:GR - 1}); b.flat(1); }
      else { b.flat(2); b.spring(0); b.plat(3, 4); ents.push({t:'fork', c:cols.length - 2, r:3}); b.flat(1); }
      return b;
    },
    arena:function(boss, peds){
      var m = {type:'boss', boss:boss, a:cols.length};
      b.check(); m.peds = [];
      peds.forEach(function(p){ b.ped(p); m.peds.push({c:cols.length - 2, power:p}); });
      b.flat(2); b.heart(0); m.s = cols.length; b.flat(18); m.b = cols.length;
      ents.push({t:'boss', kind:boss, c:m.b - 4, r:GR - 1, a:m.s, b:m.b});
      marks.push(m); return b;
    },
    end:function(){ b.flat(3); b.ent('door', 0); b.flat(3); b.wall('=', 0, 1); return b; }
  };
  b.flat(5);
  return b;
}
var LEVELS = [
  {name:'Snack Meadow 1', w:0, make:function(b){
    b.stars(3, 0).flat(4).bad('tomato', 1).flat(4).hill(3, 1).stars(3, 0, GR - 3).flat(4).bad('broccoli', 1).gap(2).flat(5).stars(2, 1)
     .gate('crate', 'fire').check().flat(5).bad('tomato', 2).bad('flame', 0).flat(3).gate('fire').secret('high').flat(4).bad('donut', 1).gap(3).flat(4).stars(3, 0).end(); }},
  {name:'Snack Meadow 2', w:0, make:function(b){
    b.flat(4).bad('sandwich', 1).hill(2, 2).flat(3).stars(3, 0).gap(3).flat(4).bad('frog', 1).gate('bounce').flat(4).bad('pizza', 1, 5).stars(4, 0)
     .check().secret('crate').flat(4).bad('cook', 1).gate('chef').flat(3).gap(2).plat(3, 6, 1).flat(4).bad('tomato', 1).bad('broccoli', 3).end(); }},
  {name:'Frosty Peaks 1', w:1, make:function(b){
    b.flat(4).bad('frost', 1).stars(3, 0).hill(2, 1).flat(3).spikes().flat(4).gate('ice').flat(4).bad('broccoli', 1).gap(3).flat(3)
     .check().flat(4).bad('flame', 1).bad('pizza', 3, 5).gate('fire').secret('high').flat(3).spikes().flat(3).bad('donut', 0).gap(2).flat(4).stars(3, 0).end(); }},
  {name:'Frosty Peaks 2', w:1, make:function(b){
    b.flat(4).bad('sandwich', 1).gap(3).flat(4).bad('frost', 1).stars(3, 0).gate('ice').flat(3).hill(3, 2).flat(3).bad('frog', 0).gate('bounce')
     .secret('crate').flat(4).bad('tomato', 1).stars(3, 0).gap(2).flat(3).arena('yeti', ['fire']).end(); }},
  {name:'Rumble Canyon 1', w:2, make:function(b){
    b.flat(4).bad('rocky', 1).stars(3, 0).gap(3).flat(4).bad('donut', 1).gate('rock').flat(4).bad('pizza', 1, 5).hill(2, 2).flat(3).spikes().flat(3)
     .check().flat(3).bad('frog', 0).gate('bounce').secret('high').flat(4).bad('rocky', 1).bad('tomato', 3).gate('rock').flat(3).gap(3).flat(4).stars(3, 0).end(); }},
  {name:'Rumble Canyon 2', w:2, make:function(b){
    b.flat(4).bad('puff', 1, 5).stars(3, 0).hill(2, 1).flat(3).bad('sandwich', 0).gate('wind').flat(4).bad('donut', 1).spikes().flat(3).gap(3).flat(3)
     .check().flat(3).bad('rocky', 0).gate('rock').secret('crate').flat(4).bad('pizza', 1, 5).bad('broccoli', 3).gate('wind').flat(4).stars(3, 0).end(); }},
  {name:'Storm City 1', w:3, make:function(b){
    b.flat(4).bad('spark', 1, 5).stars(3, 0).gap(3).flat(4).bad('broccoli', 1).gate('zap').flat(4).bad('donut', 1).hill(2, 2).flat(3).gap(2).flat(3)
     .check().flat(3).bad('puff', 0, 5).gate('wind').secret('high').flat(4).bad('sandwich', 1).spikes().flat(3).bad('spark', 0, 5).gate('zap').flat(4).stars(3, 0).end(); }},
  {name:'Storm City 2', w:3, make:function(b){
    b.flat(4).bad('fish', 1, 6).stars(3, 0).gap(3).flat(4).bad('tomato', 1).gate('bubble').flat(4).bad('pizza', 1, 5).spikes().flat(3)
     .gate('zap').secret('crate').flat(4).bad('donut', 1).stars(3, 0).gap(3).flat(3).arena('storm', ['zap']).end(); }},
  {name:'Cloud Kitchen 1', w:4, make:function(b){
    b.flat(4).bad('cook', 1).stars(3, 0).gap(3).flat(3).gate('bubble').flat(3).bad('broccoli', 0).gate('chef').check().flat(3).bad('frost', 0).gate('ice')
     .flat(3).bad('pizza', 0, 5).gate('fire').check().secret('high').flat(3).bad('rocky', 0).gate('rock').flat(3).bad('puff', 0, 5).gate('wind').flat(4).stars(3, 0).end(); }},
  {name:'Cloud Kitchen 2', w:5, make:function(b){
    b.flat(4).bad('spark', 1, 5).bad('donut', 3).stars(3, 0).gap(3).flat(3).gate('zap').flat(3).stars(3, 0).bad('sandwich', 0).spikes().flat(3).gate('bounce').check()
     .secret('crate').flat(3).bad('cook', 0).gate('chef').flat(3).gap(3).flat(3).arena('glutton', ['zap', 'chef']).end(); }}
];
function labLevel(type){ return {name:'Test: ' + type, w:0, make:function(b){ if(type.indexOf('boss:') === 0) b.arena(type.slice(5), type === 'boss:glutton' ? ['zap', 'chef'] : [type === 'boss:yeti' ? 'fire' : 'zap']); else b.gate(type, type === 'crate' ? 'fire' : type); b.end(); }}; }

// ---------- state ----------
var S = null, running = false, manual = false, last = 0;
var K = {left:0, right:0, jump:0, gulp:0, power:0, down:0, drop:0}, P = {}, keyDown = {}, touch = {}, hook = {}, quick = {}, quickT = {};   // quick = very short taps, kept until the next step
var prog = {un:1, stars:[], forks:[], seen:0};
try{ var sv = JSON.parse(localStorage.getItem('courtnee-save') || 'null'); if(sv && sv.un) prog = sv; }catch(e){}
function save(){ try{ localStorage.setItem('courtnee-save', JSON.stringify(prog)); }catch(e){} }

function solidCh(ch){ return ch === '#' || ch === '=' || ch === 'C' || ch === 'I' || ch === 'K' || ch === 'F'; }
function tile(c, r){ if(c < 0 || c >= S.nc) return '='; if(r < 0 || r >= ROWS) return '.'; return S.grid[c][r]; }
function solid(c, r){ return solidCh(tile(c, r)); }

function start(n){
  var L = typeof n === 'string' ? labLevel(n) : LEVELS[n], b = Builder(); L.make(b);
  S = {n:n, L:L, w:WORLD[L.w], grid:b.cols, nc:b.cols.length, marks:b.marks, ents:[], shots:[], fx:[], t:0, cam:0, stars:0, total:0, fork:false, tries:0,
    msg:'', msgT:0, mode:'play', boss:null, won:false, shake:0};
  b.ents.forEach(function(e){
    var x = (e.c + .5)*T, y = (e.r + 1)*T, o;
    if(e.t === 'bad'){ o = mkBad(e.kind, x, y); }
    else if(e.t === 'ped') o = {t:'ped', power:e.power, x:x, y:y, has:true, tmr:0};
    else if(e.t === 'lift') o = {t:'lift', x:e.c*T, y:GR*T, w:2*T, y0:GR*T, y1:2*T, st:'rest', tmr:0};
    else if(e.t === 'boss'){ S.bossDef = {kind:e.kind, x:x, a:e.a*T, b:e.b*T}; return; }
    else { o = {t:e.t, x:x, y:y}; if(e.t === 'star') S.total++; }
    S.ents.push(o);
  });
  S.p = {x:1.5*T, y:GR*T - 44, w:30, h:44, vx:0, vy:0, face:1, ground:false, hearts:5, inv:0, power:null, mouth:null, gulping:false, meter:4, cd:0, atk:0, coy:0, buf:0,
    knock:0, slam:false, run:0, floating:false, ride:null, atkT:0, spitT:0, swT:0};
  S.safe = {x:S.p.x, y:S.p.y}; S.cp = {x:S.p.x, y:S.p.y};
  if(S.bossDef) bossSpawn();
  for(var k in K) K[k] = 0; P = {};
  document.body.classList.add('playing');
  ['title', 'story', 'end'].forEach(function(i){ $(i).classList.remove('on'); });
  running = true; last = 0;
  if(n === 0 && !prog.seen && !manual){ prog.seen = 1; save(); story('intro'); }
}
function mkBad(kind, x, y){
  var k = KIND[kind], e = {t:'bad', kind:kind, x:x, y:y, w:k.w, h:k.h, dir:-1, hx:x, hy:y, tmr:Math.random()*3, vy:0, armor:!!k.armor, power:k.power || null, life:0};
  var c = Math.floor(x/T), r = Math.floor((y - 1)/T), a = c, z = c;
  if(k.mv === 'walk'){
    while(a > c - 3 && solid(a - 1, r + 1) && !solid(a - 1, r) && tile(a - 1, r) !== '^') a--;
    while(z < c + 3 && solid(z + 1, r + 1) && !solid(z + 1, r) && tile(z + 1, r) !== '^') z++;
    e.min = a*T + k.w/2 + 2; e.max = (z + 1)*T - k.w/2 - 2;
  }
  return e;
}
function bossSpawn(){
  var d = S.bossDef, B = {kind:d.kind, a:d.a, b:d.b, x:d.x, t:0, inv:0, st:'idle', tmr:2, dead:false, dir:-1, vy:0, tele:null, n:0, cyc:0, awake:false};
  if(d.kind === 'yeti'){ B.w = 110; B.h = 140; B.hp = B.max = 6; B.y = GR*T; }
  else if(d.kind === 'storm'){ B.w = 170; B.h = 110; B.hp = B.max = 8; B.y = 300; B.x = (d.a + d.b)/2 + 150; B.sw = 0; B.bug = 4; }
  else { B.w = 180; B.h = 190; B.hp = B.max = 12; B.y = GR*T; B.x = d.b - 120; }
  S.boss = B;
  S.ents = S.ents.filter(function(e){ return !(e.t === 'bad' && e.fromBoss); });
}

// ---------- helpers ----------
function say(m, t){ S.msg = m; S.msgT = t || 3; }
function puff(x, y, col, n, sp){ for(var i = 0; i < (n || 8); i++){ var a = Math.random()*6.283, v = (sp || 160)*(.4 + Math.random()*.8); S.fx.push({x:x, y:y, vx:Math.cos(a)*v, vy:Math.sin(a)*v - 60, life:.5, max:.5, col:col, r:4 + Math.random()*4}); } }
function spr(i, x, y, s){ S.fx.push({x:x, y:y, vx:0, vy:0, life:.35, max:.35, spr:i, r:s || 70}); }
function box(e){ return {x0:e.x - e.w/2, y0:e.y - e.h, x1:e.x + e.w/2, y1:e.y}; }
function pbox(){ var p = S.p; return {x0:p.x, y0:p.y, x1:p.x + p.w, y1:p.y + p.h}; }
function hit(a, b, pad){ pad = pad || 0; return a.x0 < b.x1 - pad && a.x1 > b.x0 + pad && a.y0 < b.y1 - pad && a.y1 > b.y0 + pad; }

function hurt(toSafe){
  var p = S.p;
  if(p.inv > 0){ if(toSafe) goSafe(); return; }
  p.hearts--; p.inv = 1.4; p.knock = .25; p.vx = -p.face*230; p.vy = -380; p.floating = false; p.slam = false; S.shake = .2;
  if(p.power){ puff(p.x + 15, p.y, PINFO[p.power].col, 10); say('Ouch! You lost the ' + PINFO[p.power].name + ' power.', 2.5); p.power = null; }
  beep(180, .25, 'sawtooth', .05, 70);
  if(p.hearts <= 0){ die(); return; }
  if(toSafe) goSafe();
}
function goSafe(){ var p = S.p; p.x = S.safe.x; p.y = S.safe.y; p.vx = p.vy = 0; p.knock = 0; }
function die(){
  var p = S.p; S.tries++; p.hearts = 5; p.x = S.cp.x; p.y = S.cp.y; p.vx = p.vy = 0; p.power = null; p.mouth = null; p.inv = 2; p.knock = 0;
  S.safe = {x:p.x, y:p.y}; S.shots = [];
  if(S.boss && !S.boss.dead) bossSpawn();
  say('Whoops! Back to the flag.', 2.5);
  if(!manual){   // a clear "you lost" screen with his picture; play goes on from the flag
    running = false; document.body.classList.remove('playing'); endPic('oops');
    $('endT').textContent = 'Whoops! Out of hearts.';
    $('endP').textContent = 'Courtnee needs a breather. He starts again at the last flag with five fresh hearts.';
    $('endA').textContent = 'Try again'; $('endA').onclick = function(){ $('end').classList.remove('on'); running = true; last = 0; document.body.classList.add('playing'); };
    $('end').classList.add('on');
  }
}
function endPic(n){ var I = $('endI'); if(!I) return; if(img[n]){ I.src = img[n].src; I.hidden = false; } else I.hidden = true; }
function killBad(e, flip){ e.dead = true; spr(1, e.x, e.y - e.h/2, 80); puff(e.x, e.y - e.h/2, KIND[e.kind].col, 6); beep(flip ? 520 : 330, .12, 'square', .04, flip ? 900 : 160); }
function breakTile(c, r){ var ch = S.grid[c][r]; S.grid[c][r] = '.'; puff((c + .5)*T, (r + .5)*T, ch === 'I' ? '#bfe9ff' : ch === 'K' ? '#b9a9a0' : '#c98a3a', 7); }
function breakCrates(c, r){ var st = [[c, r]], n = 0; while(st.length && n < 30){ var q = st.pop(); if(tile(q[0], q[1]) !== 'C') continue; breakTile(q[0], q[1]); n++; st.push([q[0], q[1] - 1], [q[0], q[1] + 1], [q[0] - 1, q[1]], [q[0] + 1, q[1]]); } if(n) beep(140, .15, 'square', .05, 60); }
// an attack area: o.tiles = which tile letters it clears, o.freeze, o.flip (flips armoured baddies), o.dmg (hurts the boss)
function strike(r, o){
  var any = false;
  S.ents.forEach(function(e){
    if(e.t !== 'bad' || e.dead || !hit(r, box(e))) return;
    if(e.armor){ if(o.flip){ killBad(e, true); any = true; } return; }
    killBad(e); any = true;
  });
  if(o.tiles || o.freeze){
    for(var c = Math.floor(r.x0/T); c <= Math.floor((r.x1 - 1)/T); c++) for(var q = Math.floor(r.y0/T); q <= Math.floor((r.y1 - 1)/T); q++){
      if(c < 0 || c >= S.nc || q < 0 || q >= ROWS) continue; var ch = S.grid[c][q];
      if(o.freeze && ch === '~'){ S.grid[c][q] = 'F'; puff((c + .5)*T, q*T + 6, '#dff6ff', 5); any = true; }
      else if(o.tiles && o.tiles.indexOf(ch) >= 0){ if(ch === 'C') breakCrates(c, q); else { for(var up = q; up >= 0 && S.grid[c][up] === ch; up--) breakTile(c, up); } any = true; }
    }
  }
  var B = S.boss;
  if(B && !B.dead && o.dmg && hit(r, box(B))){ bossHit(); any = true; }
  return any;
}
function bossHit(){
  var B = S.boss; if(!B || B.dead || B.inv > 0) return;
  B.hp--; B.inv = .8; B.awake = true; S.shake = .15; spr(2, B.x, B.y - B.h/2, 130); beep(240, .2, 'sawtooth', .06, 120);
  if(B.hp <= 0){
    B.dead = true; B.tmr = 2; puff(B.x, B.y - B.h/2, '#ffd84a', 30, 300); beep(600, .5, 'square', .06, 1200);
    S.ents.forEach(function(e){ if(e.t === 'bad' && e.fromBoss) killBad(e); });
    S.shots = S.shots.filter(function(s){ return !s.hostile; });
    say(S.boss.kind === 'glutton' ? 'The Great Glutton is beaten! Grab your sandwich at the door!' : 'Boss beaten! The door is open.', 4);
  }
}

// ---------- input ----------
var BTN = {left:{x:66, y:488, r:46}, right:{x:176, y:488, r:46}, jump:{x:888, y:480, r:50}, gulp:{x:778, y:500, r:46}, power:{x:842, y:376, r:44}, drop:{x:66, y:112, r:26}, menu:{x:928, y:30, r:22}};
var showTouch = matchMedia('(pointer:coarse)').matches;
function pos(e){ var r = cv.getBoundingClientRect();
  if(document.documentElement.classList.contains('turn')) return {x:(e.clientY - r.top)*W/r.height, y:(r.right - e.clientX)*H/r.width};   // game is turned sideways
  return {x:(e.clientX - r.left)*W/r.width, y:(e.clientY - r.top)*H/r.height}; }
function which(p){ var best = null, bd = 1e9; for(var k in BTN){ var b = BTN[k], d = Math.hypot(p.x - b.x, p.y - b.y) - b.r; if(d < 14 && d < bd){ bd = d; best = k; } } return best; }
function refresh(){
  var t = {}, id; for(id in touch) if(touch[id]) t[touch[id]] = 1; for(id in quickT) t[id] = 1;
  var keys = {}; for(id in keyDown) keys[id] = 1; for(id in quick) keys[id] = 1;
  K.left = (keys.ArrowLeft || keys.KeyA || t.left || hook.left) ? 1 : 0; K.right = (keys.ArrowRight || keys.KeyD || t.right || hook.right) ? 1 : 0;
  K.jump = (keys.Space || keys.ArrowUp || keys.KeyW || t.jump || hook.jump) ? 1 : 0; K.gulp = (keys.KeyZ || keys.KeyJ || t.gulp || hook.gulp) ? 1 : 0;
  K.power = (keys.KeyX || keys.KeyK || t.power || hook.power) ? 1 : 0; K.down = (keys.ArrowDown || keys.KeyS || hook.down) ? 1 : 0; K.drop = (keys.KeyQ || t.drop || hook.drop) ? 1 : 0;
}
cv.addEventListener('pointerdown', function(e){
  if(!running || !S) return; e.preventDefault(); if(e.pointerType !== 'mouse') showTouch = true;
  var b = which(pos(e)); if(b === 'menu'){ menu(); return; }
  touch[e.pointerId] = b; if(b) quickT[b] = 1; refresh(); try{ cv.setPointerCapture(e.pointerId); }catch(x){}
});
cv.addEventListener('pointermove', function(e){ if(!(e.pointerId in touch)) return; var b = which(pos(e)), o = touch[e.pointerId]; if((o === 'left' || o === 'right') && (b === 'left' || b === 'right') && b !== o){ touch[e.pointerId] = b; refresh(); } });
function up(e){ if(e.pointerId in touch) delete touch[e.pointerId]; }
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('contextmenu', function(e){ e.preventDefault(); });
addEventListener('keydown', function(e){
  if(!running) return;
  if(e.code === 'Escape'){ menu(); return; }
  if(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].indexOf(e.code) >= 0) e.preventDefault();
  keyDown[e.code] = 1; quick[e.code] = 1; refresh();
});
addEventListener('keyup', function(e){ delete keyDown[e.code]; });
addEventListener('blur', function(){ keyDown = {}; touch = {}; });

// ---------- update ----------
function moveX(p, dx){
  p.x += dx;
  var r0 = Math.floor(p.y/T), r1 = Math.floor((p.y + p.h - 1)/T), c, r;
  if(dx > 0){ c = Math.floor((p.x + p.w - 1)/T); for(r = r0; r <= r1; r++) if(solid(c, r)){ p.x = c*T - p.w; p.vx = 0; break; } }
  else if(dx < 0){ c = Math.floor(p.x/T); for(r = r0; r <= r1; r++) if(solid(c, r)){ p.x = (c + 1)*T; p.vx = 0; break; } }
  // spiky pineapples are too prickly to squeeze past
  S.ents.forEach(function(e){
    if(e.t !== 'bad' || !e.armor || e.dead) return; var b = box(e);
    if(p.y + p.h <= b.y0 + 4 || p.y >= b.y1) return;
    if(p.x + p.w > b.x0 + 8 && p.x < b.x1 - 8){ if(p.x + p.w/2 < e.x) p.x = b.x0 + 8 - p.w; else p.x = b.x1 - 8; p.vx = 0; }
  });
  if(p.x < 0) p.x = 0;
}
function moveY(p, dy){
  var feet0 = p.y + p.h; p.y += dy;
  var c0 = Math.floor(p.x/T), c1 = Math.floor((p.x + p.w - 1)/T), c, r;
  p.ground = false;
  if(dy >= 0){
    r = Math.floor((p.y + p.h + .5)/T); for(c = c0; c <= c1; c++) if(solid(c, r)){ p.y = r*T - p.h; p.vy = 0; p.ground = true; break; }
    S.ents.forEach(function(e){ if(e.t === 'lift' && p.x + p.w > e.x + 4 && p.x < e.x + e.w - 4 && feet0 <= e.y + 6 && p.y + p.h >= e.y - .5){ p.y = e.y - p.h; p.vy = 0; p.ground = true; p.ride = e; } });
  } else {
    r = Math.floor(p.y/T); for(c = c0; c <= c1; c++) if(solid(c, r)){ p.y = (r + 1)*T; p.vy = 0; break; }
    if(p.y < 0){ p.y = 0; if(p.vy < 0) p.vy = 0; }
  }
}
function edge(k){ return K[k] && !P[k]; }

function update(dt){
  var p = S.p, i;
  S.t += dt; if(S.msgT > 0) S.msgT -= dt; if(S.shake > 0) S.shake -= dt;
  if(S.won){ S.wonT -= dt; if(S.wonT <= 0 && running) finish(); for(var k0 in K) P[k0] = K[k0]; return; }
  p.inv -= dt; p.cd -= dt; p.knock -= dt; p.atkT = p.atk > 0 ? (p.atkT || 0) + dt : 0; p.atk -= dt; p.spitT -= dt; p.swT -= dt;

  // lifts move first and carry the rider
  S.ents.forEach(function(e){
    if(e.t !== 'lift') return; var oy = e.y;
    if(e.st === 'up'){ e.y -= 120*dt; if(e.y <= e.y1){ e.y = e.y1; e.st = 'top'; e.tmr = 6; } }
    else if(e.st === 'top'){ e.tmr -= dt; if(e.tmr <= 0) e.st = 'down'; }
    else if(e.st === 'down'){ e.y += 120*dt; if(e.y >= e.y0){ e.y = e.y0; e.st = 'rest'; } }
    if(p.ride === e && e.y !== oy) p.y = e.y - p.h;
  });
  if(p.ride && !(p.x + p.w > p.ride.x + 4 && p.x < p.ride.x + p.ride.w - 4 && Math.abs(p.y + p.h - p.ride.y) < 4)) p.ride = null;

  // drop the power, swallow or spit a mouthful
  if(edge('drop') && p.power){ puff(p.x + 15, p.y, PINFO[p.power].col, 8); say('Dropped the ' + PINFO[p.power].name + ' power.', 1.5); p.power = null; p.floating = false; }
  var usedPower = false;
  if(p.mouth){
    if(edge('power') || edge('down')){
      if(p.mouth.power){ p.power = p.mouth.power; p.meter = 4; say(PINFO[p.power].name + ' power! ' + PINFO[p.power].use, 4.5); beep(520, .3, 'square', .05, 1040); puff(p.x + 15, p.y, PINFO[p.power].col, 14); }
      else { if(p.hearts < 5) p.hearts++; say('Yum!', 1.2); beep(440, .15, 'square', .04, 660); }
      p.mouth = null; usedPower = true; p.cd = .3; p.swT = .45;
    } else if(edge('gulp')){
      S.shots.push({kind:'spit', x:p.x + (p.face > 0 ? p.w : 0), y:p.y + 16, vx:p.face*640, vy:0, life:.8, r:15});
      p.mouth = null; p.cd = .25; p.spitT = .3; beep(300, .15, 'square', .05, 600);
    }
  }
  // gulp: pull in small things in front
  p.gulping = !!(K.gulp && !p.mouth && p.cd <= 0 && p.knock <= 0);
  if(p.gulping){
    var mx = p.x + (p.face > 0 ? p.w : 0), my = p.y + 18;
    S.ents.forEach(function(e){
      if(p.mouth || e.dead) return;
      var ok = (e.t === 'bad' && !e.armor) || (e.t === 'ped' && e.has); if(!ok) return;
      var tx = e.x, ty = e.t === 'ped' ? e.y - 34 : e.y - e.h/2, dx = (tx - mx)*p.face, dy = ty - my;
      if(dx < -10 || dx > 190 || Math.abs(dy) > 74) return;
      var d = Math.hypot(tx - mx, dy);
      if(d < 30){
        p.mouth = {power:e.power || null}; beep(200, .12, 'sine', .06, 420);
        if(e.t === 'ped'){ e.has = false; e.tmr = 5; e.px = 0; e.py = 0; } else e.dead = true;
        return;
      }
      var v = 430*dt/d;
      if(e.t === 'ped'){ e.px = (e.px || 0) + (mx - tx)*v; e.py = (e.py || 0) + (my - ty)*v; e.pull = .1; if(Math.hypot(e.x + e.px - mx, e.y - 34 + e.py - my) < 30){ p.mouth = {power:e.power}; e.has = false; e.tmr = 5; e.px = e.py = 0; beep(200, .12, 'sine', .06, 420); } }
      else { e.x += (mx - tx)*v; e.y += (my - ty)*v; e.pull = .1; }
    });
  }

  // powers
  var pw = p.power, hold = false;
  p.floating = false;
  if(pw && !p.mouth && !usedPower && !p.gulping && p.knock <= 0){
    var fx0 = p.face > 0 ? p.x + p.w : p.x - 150, cx = p.x + p.w/2;
    if(pw === 'fire' && K.power){ hold = true; p.atk = .1; strike({x0:p.face > 0 ? p.x + p.w : p.x - 150, y0:p.y - 8, x1:p.face > 0 ? p.x + p.w + 150 : p.x, y1:p.y + p.h}, {tiles:'IC', dmg:1});
      if(Math.random() < .6) S.fx.push({x:p.x + (p.face > 0 ? p.w : 0), y:p.y + 16, vx:p.face*(260 + Math.random()*120), vy:(Math.random() - .5)*90, life:.4, max:.4, col:Math.random() < .5 ? '#ffb02a' : '#ff4a1a', r:8 + Math.random()*6}); }
    else if(pw === 'ice' && K.power){ hold = true; p.atk = .1; strike({x0:p.face > 0 ? p.x + p.w : p.x - 190, y0:p.y - 8, x1:p.face > 0 ? p.x + p.w + 190 : p.x, y1:p.y + p.h + 40}, {freeze:1, dmg:1});
      if(Math.random() < .6) S.fx.push({x:p.x + (p.face > 0 ? p.w : 0), y:p.y + 16, vx:p.face*(240 + Math.random()*120), vy:60 + Math.random()*90, life:.5, max:.5, col:'#e8faff', r:5 + Math.random()*5}); }
    else if(pw === 'rock' && edge('power') && p.cd <= 0){
      if(p.ground){ p.cd = .4; p.atk = .2; pound(); } else { p.slam = true; p.vy = 1000; }
    }
    else if(pw === 'zap' && edge('power') && p.cd <= 0){
      p.cd = .35; p.atk = .15; S.shots.push({kind:'zap', x:cx + p.face*18, y:p.y + 20, vx:p.face*720, vy:0, life:.55, r:12}); beep(900, .12, 'sawtooth', .04, 300);
      if(p.ride && p.ride.st === 'rest'){ p.ride.st = 'up'; beep(300, .5, 'square', .04, 700); }
    }
    else if(pw === 'wind' && edge('power') && p.cd <= 0){ p.cd = .5; p.atk = .15; S.shots.push({kind:'gust', x:cx + p.face*18, y:p.y + 22, vx:p.face*520, vy:0, life:.45, r:26, pierce:1}); beep(500, .2, 'sine', .04, 200); }
    else if(pw === 'bounce' && edge('power') && p.ground){ p.buf = .1; }
    else if(pw === 'bubble' && K.power && p.meter > 0){ p.floating = true; hold = true; p.meter -= dt; }
    else if(pw === 'chef' && edge('power') && p.cd <= 0){ p.cd = .35; p.atk = .2; beep(700, .08, 'square', .05, 350);
      strike({x0:p.face > 0 ? p.x + p.w - 6 : p.x - 84, y0:p.y - 20, x1:p.face > 0 ? p.x + p.w + 84 : p.x + 6, y1:p.y + p.h + 4}, {tiles:'C', flip:1, dmg:1});
      S.shots.forEach(function(s){ if(s.hostile && s.kind === 'wave' && Math.abs(s.x - cx) < 100){ s.hostile = false; s.vx = -s.vx; s.kind = 'gust'; s.pierce = 1; s.life = .8; } });
    }
  }
  if(p.ground && !p.floating && p.meter < 4) p.meter = Math.min(4, p.meter + dt*3);

  // run and jump
  var want = (K.right - K.left)*(hold || p.gulping ? 150 : (pw === 'wind' && !p.ground ? 300 : 250));
  if(p.floating) want = (K.right - K.left)*130;
  if(p.knock <= 0){
    if(K.right !== K.left && !p.gulping && !hold) p.face = K.right ? 1 : -1;
    else if(K.right !== K.left && p.atk <= 0) p.face = K.right ? 1 : -1;
    var acc = 2600*dt; if(p.vx < want) p.vx = Math.min(want, p.vx + acc); else p.vx = Math.max(want, p.vx - acc);
  }
  p.coy -= dt; p.buf -= dt; if(p.ground) p.coy = .1; if(edge('jump')) p.buf = .12;
  if(p.buf > 0 && p.coy > 0 && p.knock <= 0){ p.vy = pw === 'bounce' ? -1000 : -700; p.buf = 0; p.coy = 0; p.ground = false; p.ride = null; beep(pw === 'bounce' ? 300 : 420, .12, 'square', .03, pw === 'bounce' ? 900 : 640); }
  if(!K.jump && p.vy < -260 && !p.sprung) p.vy = -260;
  if(p.floating){ p.vy = Math.max(-150, p.vy - 2200*dt); }
  else { p.vy += 1800*dt; if(pw === 'wind' && K.jump && p.vy > 70 && !p.slam) p.vy = 70; if(p.vy > 1100) p.vy = 1100; }
  if(p.vy >= 0) p.sprung = false;
  var wasGround = p.ground, vy0 = p.vy;
  moveX(p, p.vx*dt); moveY(p, p.vy*dt);
  if(p.ground && Math.abs(p.vx) > 20) p.run += dt*Math.abs(p.vx)/22;
  if(p.ground && p.slam){ p.slam = false; p.atk = .2; pound(); S.shake = .2; }

  // hazards, safe spot, falling out
  var b = pbox(), hz = false;
  for(var c = Math.floor((b.x0 + 6)/T); c <= Math.floor((b.x1 - 7)/T); c++) for(var r = Math.floor((b.y0 + 6)/T); r <= Math.floor((b.y1 - 3)/T); r++){
    var ch = tile(c, r);
    if(ch === '~'){ hurt(true); hz = true; }
    else if(ch === '^' && b.y1 > r*T + 18){ if(p.inv <= 0){ hurt(false); p.vy = -480; } hz = true; }
  }
  if(p.y > ROWS*T + 80){ hurt(true); hz = true; }
  if(p.ground && !hz && !p.ride && p.inv <= 0.2){
    var fc0 = Math.floor(p.x/T), fc1 = Math.floor((p.x + p.w - 1)/T), fr = Math.floor((p.y + p.h + 1)/T);
    if(solid(fc0, fr) && solid(fc1, fr) && tile(fc0, fr - 1) !== '^' && tile(fc1, fr - 1) !== '^'){ S.safe.x = p.x; S.safe.y = p.y; }
  }

  // things in the world
  var pb = pbox();
  S.ents.forEach(function(e){
    if(e.dead) return;
    if(e.t === 'bad') updBad(e, dt, pb);
    else if(e.t === 'ped'){ if(!e.has){ e.tmr -= dt; if(e.tmr <= 0) e.has = true; } else if(e.pull > 0) e.pull -= dt; else { e.px = (e.px || 0)*.8; e.py = (e.py || 0)*.8; } }
    else if(e.t === 'star'){ if(hit(pb, {x0:e.x - 16, y0:e.y - 40, x1:e.x + 16, y1:e.y - 8})){ e.dead = true; S.stars++; spr(2, e.x, e.y - 24, 60); beep(880, .08, 'square', .03, 1320); } }
    else if(e.t === 'fork'){ if(!solid(Math.floor(e.x/T), Math.floor((e.y - 1)/T)) && hit(pb, {x0:e.x - 18, y0:e.y - 44, x1:e.x + 18, y1:e.y})){ e.dead = true; S.fork = true; spr(2, e.x, e.y - 24, 100); say('You found the golden fork!', 2.5); beep(660, .3, 'square', .05, 1320); } }
    else if(e.t === 'heart'){ if(hit(pb, {x0:e.x - 16, y0:e.y - 40, x1:e.x + 16, y1:e.y - 6}) && p.hearts < 5){ e.dead = true; p.hearts++; beep(520, .15, 'sine', .05, 780); } }
    else if(e.t === 'flag'){ if(!e.on && Math.abs(p.x + 15 - e.x) < 30 && p.y + p.h > e.y - 90){ e.on = true; S.cp = {x:e.x - 15, y:e.y - p.h}; say('Checkpoint!', 1.5); beep(520, .2, 'square', .04, 780); } }
    else if(e.t === 'spring'){ if(p.vy > 0 && hit(pb, {x0:e.x - 20, y0:e.y - 30, x1:e.x + 20, y1:e.y - 6})){ p.vy = -1000; p.sprung = true; p.ground = false; e.sq = .2; beep(260, .2, 'square', .04, 900); } if(e.sq > 0) e.sq -= dt; }
    else if(e.t === 'door'){ if((!S.boss || S.boss.dead) && Math.abs(p.x + 15 - e.x) < 26 && p.y + p.h > e.y - 70 && p.ground){ S.won = true; S.wonT = .8; beep(520, .5, 'square', .05, 1040); } }
  });
  if(S.boss) updBoss(dt, pb);
  updShots(dt, pb);
  S.ents = S.ents.filter(function(e){ return !e.dead; });
  for(i = S.fx.length - 1; i >= 0; i--){ var f = S.fx[i]; f.life -= dt; f.x += f.vx*dt; f.y += f.vy*dt; if(!f.spr) f.vy += 300*dt; if(f.life <= 0) S.fx.splice(i, 1); }
  S.cam = Math.max(0, Math.min(S.nc*T - W, p.x + p.w/2 - W*.42));
  for(var k in K) P[k] = K[k];
}
function pound(){
  var p = S.p; beep(110, .25, 'square', .07, 50); S.shake = .15;
  strike({x0:p.x - 30, y0:p.y - 6, x1:p.x + p.w + 30, y1:p.y + p.h + 30}, {tiles:'KC', dmg:1});
  strike({x0:p.face > 0 ? p.x + p.w : p.x - 70, y0:p.y - 60, x1:p.face > 0 ? p.x + p.w + 70 : p.x, y1:p.y + p.h}, {tiles:'KC', dmg:1});
  puff(p.x + 15 + p.face*30, p.y + p.h, '#c9b8a8', 10, 220);
}
function updBad(e, dt, pb){
  var k = KIND[e.kind], p = S.p; e.tmr += dt;
  if(e.pull > 0){ e.pull -= dt; }
  else if(k.mv === 'walk'){ e.x += e.dir*k.sp*dt; if(e.x < e.min){ e.x = e.min; e.dir = 1; } else if(e.x > e.max){ e.x = e.max; e.dir = -1; } }
  else if(k.mv === 'fly'){ e.x = e.hx + Math.sin(e.tmr*.9)*110; e.y = e.hy + Math.sin(e.tmr*2.3)*26; e.dir = Math.cos(e.tmr*.9) > 0 ? 1 : -1; }
  else if(k.mv === 'float'){ e.y = e.hy + Math.sin(e.tmr*1.6)*30; }
  else if(k.mv === 'hop'){ e.vy += 1500*dt; e.y += e.vy*dt; if(e.y >= e.hy){ e.y = e.hy; e.vy = 0; if(e.tmr > 1.6){ e.vy = -520; e.tmr = 0; } } e.dir = p.x > e.x ? 1 : -1; }
  else if(k.mv === 'ball'){
    e.life -= dt; e.x += e.vx*dt; e.vy += 1500*dt; e.y += e.vy*dt;
    var c = Math.floor(e.x/T), r = Math.floor((e.y - 1)/T);
    if(solid(c, Math.floor(e.y/T)) && e.vy > 0){ e.y = Math.floor(e.y/T)*T; e.vy = e.bounce ? -e.bounce : 0; }
    if(solid(Math.floor((e.x + e.vx*.03)/T), r) || e.life <= 0 || e.y > ROWS*T + 50){ e.dead = true; puff(e.x, e.y - 14, k.col, 5); return; }
    e.dir = e.vx > 0 ? 1 : -1;
  }
  if(e.dead || e.pull > 0) return;
  var b = box(e);
  if(hit(pb, b, 7)){
    if(p.floating && !e.armor){ killBad(e); p.meter = Math.max(0, p.meter - 1); return; }
    if(p.power === 'bounce' && p.vy > 0 && pb.y1 < e.y - e.h*.35 + 14 && !e.armor){ killBad(e); p.vy = -560; p.sprung = true; return; }
    hurt(false);
  }
}
function updShots(dt, pb){
  for(var i = S.shots.length - 1; i >= 0; i--){
    var s = S.shots[i], gone = false; s.life -= dt; s.x += s.vx*dt; s.y += (s.vy || 0)*dt;
    var c = Math.floor(s.x/T), r = Math.floor(s.y/T), ch = tile(c, r);
    if(s.hostile){
      if(hit(pb, {x0:s.x - s.r, y0:s.y - (s.hh || s.r), x1:s.x + s.r, y1:s.y + (s.hh || s.r)}, 3)) hurt(false);
      if(solidCh(ch) && s.kind !== 'wave') gone = true;
    } else {
      if(ch === 'C' && s.kind !== 'gust'){ breakCrates(c, r); gone = true; }
      else if(solidCh(ch)) gone = true;
      var sb = {x0:s.x - s.r, y0:s.y - s.r, x1:s.x + s.r, y1:s.y + s.r};
      for(var j = 0; j < S.ents.length && !gone; j++){
        var e = S.ents[j];
        if(e.t === 'bad' && !e.dead && hit(sb, box(e))){ if(e.armor){ gone = true; puff(s.x, s.y, '#fff', 4); } else { killBad(e); if(!s.pierce) gone = true; } }
        else if(e.t === 'lift' && s.kind === 'zap' && e.st === 'rest' && s.x > e.x && s.x < e.x + e.w && s.y > e.y - 60){ e.st = 'up'; beep(300, .5, 'square', .04, 700); gone = true; }
      }
      var B = S.boss;
      if(!gone && B && !B.dead && hit(sb, box(B))){ bossHit(); gone = !s.pierce || true; }
    }
    if(s.life <= 0) gone = true;
    if(gone){ if(!s.hostile) spr(1, s.x, s.y, 50); S.shots.splice(i, 1); }
  }
}
function throwBall(kind, x, y, vx, vy, bounce){ var e = mkBad(kind, x, y); e.vx = vx; e.vy = vy; e.life = 6; e.bounce = bounce || 0; e.fromBoss = true; S.ents.push(e); }
function updBoss(dt, pb){
  var B = S.boss, p = S.p, pcx = p.x + p.w/2;
  if(B.dead){ B.tmr -= dt; return; }
  B.inv -= dt; B.t += dt; B.thr -= dt; B.zap -= dt;
  if(!B.awake){ if(pcx > B.a - 40){ B.awake = true; say(HINT.boss, 4); } else return; }
  B.tmr -= dt;
  if(B.kind === 'yeti'){
    B.dir = pcx < B.x ? -1 : 1;
    if(B.st === 'idle'){
      if(Math.abs(pcx - B.x) > 130) B.x += B.dir*55*dt;
      if(B.tmr <= 0){ B.n++; if(B.n % 3 === 0){ B.st = 'crouch'; B.tmr = .7; } else { throwBall('snowball', B.x + B.dir*50, B.y - 50, B.dir*250, -200, 0); B.thr = .45; B.tmr = B.hp <= 3 ? 1.6 : 2.3; beep(260, .1, 'sine', .04); } }
    } else if(B.st === 'crouch'){ if(B.tmr <= 0){ B.st = 'leap'; B.vy = -780; B.vx = Math.max(-330, Math.min(330, (pcx - B.x)/.87)); } }
    else if(B.st === 'leap'){ B.vy += 1800*dt; B.y += B.vy*dt; B.x += B.vx*dt; if(B.y >= GR*T){ B.y = GR*T; B.st = 'idle'; B.tmr = 1.4; S.shake = .25; beep(90, .3, 'square', .07, 40); puff(B.x, B.y, '#fff', 12, 260); } }
    B.x = Math.max(B.a + 60, Math.min(B.b - 60, B.x));
  } else if(B.kind === 'storm'){
    B.sw -= dt; var low = B.sw > 0 && B.sw < 2.6;
    var ty = low ? 400 : 300; B.y += Math.max(-140*dt, Math.min(140*dt, ty - B.y));
    if(B.sw <= -6) B.sw = 3.2;
    B.x = (B.a + B.b)/2 + Math.sin(B.t*.55 + 1.2)*((B.b - B.a)/2 - 130);
    if(B.tele){ B.tele.t -= dt; if(B.tele.t <= 0){ if(Math.abs(pcx - B.tele.x) < 46) hurt(false); S.fx.push({x:B.tele.x, y:0, vx:0, vy:0, life:.25, max:.25, bolt:1}); beep(1200, .2, 'sawtooth', .06, 100); S.shake = .12; B.zap = .35; B.tele = null; } }
    else if(B.tmr <= 0){ B.tele = {x:pcx, t:.9}; B.tmr = B.hp <= 4 ? 1.9 : 2.7; beep(700, .08, 'square', .03); }
    B.bug -= dt;
    if(B.bug <= 0){ B.bug = 6; var nb = 0; S.ents.forEach(function(e){ if(e.fromBoss && !e.dead) nb++; }); if(nb < 2){ var sb = mkBad('spark', B.x, 330); sb.fromBoss = true; sb.hx = Math.max(B.a + 130, Math.min(B.b - 130, B.x)); sb.hy = 350; S.ents.push(sb); } }
  } else {
    var fast = B.hp <= 6 ? .7 : 1;
    if(B.st === 'idle' && B.tmr <= 0){ B.cyc = (B.cyc + 1) % 3; B.st = ['suck', 'spit', 'wave'][B.cyc]; B.tmr = B.st === 'suck' ? 2.4 : B.st === 'spit' ? 1.8 : .7; B.n = 0; if(B.st === 'suck') beep(160, 2.2, 'sawtooth', .03, 320); }
    else if(B.st === 'suck'){ if(pcx < B.x && pcx > B.a - 200){ p.x += 135*dt; moveX(p, 0.01); } if(Math.random() < .4) S.fx.push({x:B.x - 110 - Math.random()*300, y:GR*T - 20 - Math.random()*140, vx:420, vy:0, life:.3, max:.3, col:'#ffffff', r:3}); if(B.tmr <= 0){ B.st = 'idle'; B.tmr = 1.1*fast; } }
    else if(B.st === 'spit'){ var due = Math.floor((1.8 - B.tmr)/.5); if(due >= B.n && B.n < 3){ B.n++; throwBall('food', B.x - 100, B.y - 60, -230 - B.n*25, -260, 0); beep(240, .1, 'square', .04); } if(B.tmr <= 0){ B.st = 'idle'; B.tmr = 1.3*fast; } }
    else if(B.st === 'wave'){ if(B.tmr <= 0){ S.shots.push({kind:'wave', hostile:true, x:B.x - 100, y:GR*T - 16, vx:-360, vy:0, life:3, r:18, hh:16}); beep(120, .3, 'square', .06, 60); S.shake = .15; B.st = 'idle'; B.tmr = 1.6*fast; } }
  }
  if(hit(pb, box(B), 12)){ hurt(false); if(p.inv > 1.2){ p.vx = (pcx < B.x ? -1 : 1)*300; p.knock = .3; } }
}

function finish(){
  running = false; document.body.classList.remove('playing');
  var n = S.n;
  if(typeof n === 'number'){
    prog.un = Math.max(prog.un, Math.min(LEVELS.length, n + 2)); prog.stars[n] = Math.max(prog.stars[n] || 0, S.stars); if(S.fork) prog.forks[n] = 1; if(n === LEVELS.length - 1) prog.won = 1; save();
  }
  hook.result = {won:true, n:n, stars:S.stars, total:S.total, fork:S.fork, tries:S.tries};
  if(n === LEVELS.length - 1){ story('end'); return; }
  endPic('win'); $('endT').textContent = S.L.name + ' cleared!';
  $('endP').textContent = 'Stars: ' + S.stars + ' of ' + S.total + '.  Golden fork: ' + (S.fork ? 'found!' : 'still hidden.') + (S.tries ? '  Tries: ' + (S.tries + 1) + '.' : '');
  $('endA').textContent = 'Next level'; $('endA').onclick = function(){ start(typeof n === 'number' ? n + 1 : 0); };
  $('end').classList.add('on');
}
function story(which){
  running = false;
  var im = img['story-' + which], I = $('storyI'); if(im){ I.src = im.src; I.hidden = false; } else I.hidden = true;
  if(which === 'intro'){
    $('storyT').textContent = 'Hey! That was my sandwich!';
    $('storyP').textContent = 'Courtnee was about to take the first bite when the Great Glutton, a giant vacuum robot, sucked up every snack in town. Time to gulp his way through five worlds and get lunch back.';
    $('storyB').textContent = "Let's eat!"; $('storyB').onclick = function(){ $('story').classList.remove('on'); running = true; last = 0; document.body.classList.add('playing'); };
  } else {
    $('storyT').textContent = 'Lunch is saved!';
    $('storyP').textContent = 'The Great Glutton pops open and food rains down on the whole town. Courtnee catches his sandwich, takes a huge bite, and it is the best sandwich ever. Forks found: ' + prog.forks.filter(Boolean).length + ' of ' + LEVELS.length + '.';
    $('storyB').textContent = 'Back to levels'; $('storyB').onclick = function(){ $('story').classList.remove('on'); menu(); };
  }
  $('story').classList.add('on');
}
function menu(){
  running = false; document.body.classList.remove('playing');
  ['story', 'end'].forEach(function(i){ $(i).classList.remove('on'); });
  var box = $('levels'); box.innerHTML = '';
  LEVELS.forEach(function(L, i){
    var b = document.createElement('button'), open = i < prog.un; b.className = 'lv' + (open ? (i < prog.un - 1 || prog.won ? ' done' : '') : ' lock');
    b.innerHTML = (i + 1) + (prog.forks[i] ? '<small>fork!</small>' : '<small>&nbsp;</small>'); b.title = L.name;
    if(open) b.onclick = function(){ start(i); };
    box.appendChild(b);
  });
  $('how').innerHTML = showTouch || matchMedia('(pointer:coarse)').matches
    ? '<b>How to play:</b> arrows to run, JUMP to jump. Hold GULP to breathe things in. With a mouthful, press POWER to swallow it and take its power, or GULP again to spit it. POWER uses your power. Tap DROP to drop it.'
    : '<b>How to play:</b> arrow keys to run, Space to jump. Hold Z to gulp things in. With a mouthful, press X to swallow it and take its power, or Z again to spit it. X uses your power. Q drops it. Esc is the menu.';
  $('title').classList.add('on');
}
$('endB').onclick = menu;

// ---------- drawing ----------
function rr(x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function txt(s, x, y, size, col, al){ g.font = 'bold ' + size + 'px ' + FONT; g.textAlign = al || 'center'; g.lineJoin = 'round'; g.lineWidth = Math.max(3, size/5); g.strokeStyle = 'rgba(30,10,50,.9)'; g.strokeText(s, x, y); g.fillStyle = col || '#fff'; g.fillText(s, x, y); }
function wrap(s, x, y, size, maxW, col){ g.font = 'bold ' + size + 'px ' + FONT; var words = s.split(' '), line = '', lines = []; words.forEach(function(w){ if(g.measureText(line + w).width > maxW && line){ lines.push(line.trim()); line = ''; } line += w + ' '; }); lines.push(line.trim()); lines.forEach(function(l, i){ txt(l, x, y + i*(size + 5), size, col); }); return lines.length; }

function drawTile(ch, c, r, x, y){
  var w = S.w, wi = w.tile !== undefined ? w.tile : S.L.w;
  if(ch === '#'){
    var top = tile(c, r - 1) !== '#';
    g.fillStyle = '#3a1238'; g.fillRect(x, y, T, T);
    if(!cell('ground', top ? wi : wi + 5, 5, x - 1, y - (top ? 5 : 1), T + 2, T + (top ? 6 : 2))){ g.fillStyle = w.fill; g.fillRect(x, y, T, T); if(top){ g.fillStyle = w.top; g.fillRect(x, y, T, 12); } }
  } else if(ch === '~'){
    var bob = Math.sin(S.t*3 + c)*2;
    if(!cell('walls', 2, 4, x - 1, y + 4 + bob, T + 2, T - 4)){ g.fillStyle = '#2aa8e8'; g.fillRect(x, y + 6 + bob, T, T - 6); }
  } else {
    var idx = {I:0, K:1, C:4, '^':5, '=':7, F:0}[ch];
    if(ch === '^'){ if(!cell('walls', 5, 4, x, y + 8, T, T - 8)){ g.fillStyle = '#aab'; for(var i = 0; i < 3; i++){ g.beginPath(); g.moveTo(x + i*16, y + T); g.lineTo(x + i*16 + 8, y + 14); g.lineTo(x + i*16 + 16, y + T); g.fill(); } } return; }
    if(ch === 'F'){ g.fillStyle = '#bfeaff'; rr(x, y + 2, T, T - 2, 8); g.fill(); g.fillStyle = '#fff'; g.fillRect(x + 4, y + 4, T - 8, 6); g.strokeStyle = '#6ab8e8'; g.lineWidth = 2; rr(x + 1, y + 3, T - 2, T - 4, 8); g.stroke(); return; }
    if(!cell('walls', idx, 4, x, y, T, T)){ g.fillStyle = {I:'#8fd8ff', K:'#9a8a86', C:'#c98a3a', '=':'#8a90a8'}[ch]; rr(x + 1, y + 1, T - 2, T - 2, 7); g.fill(); g.strokeStyle = '#3a1238'; g.lineWidth = 3; g.stroke(); }
  }
}
var HAT = {
  fire:function(){ g.fillStyle = '#ff5a1a'; g.beginPath(); g.moveTo(-13, -8); g.quadraticCurveTo(-16, -26, -5, -22); g.quadraticCurveTo(-2, -38, 6, -24); g.quadraticCurveTo(15, -30, 13, -8); g.closePath(); g.fill(); g.fillStyle = '#ffd21f'; g.beginPath(); g.moveTo(-6, -8); g.quadraticCurveTo(-3, -24, 3, -16); g.quadraticCurveTo(8, -18, 7, -8); g.closePath(); g.fill(); },
  ice:function(){ g.fillStyle = '#3d8fe8'; g.beginPath(); g.arc(0, -8, 14, Math.PI, 0); g.fill(); g.fillStyle = '#fff'; g.fillRect(-15, -11, 30, 6); g.beginPath(); g.arc(0, -24, 5, 0, 7); g.fill(); },
  rock:function(){ g.fillStyle = '#8a8580'; g.beginPath(); g.moveTo(-15, -6); g.lineTo(-12, -20); g.lineTo(-2, -25); g.lineTo(10, -21); g.lineTo(15, -6); g.closePath(); g.fill(); g.strokeStyle = '#4a4540'; g.lineWidth = 2; g.stroke(); },
  zap:function(){ g.fillStyle = '#ffd21f'; g.beginPath(); g.moveTo(-14, -6); g.lineTo(-12, -24); g.lineTo(-6, -14); g.lineTo(-2, -28); g.lineTo(3, -14); g.lineTo(9, -25); g.lineTo(14, -6); g.closePath(); g.fill(); g.fillStyle = '#333'; g.fillRect(-13, -9, 26, 5); },
  wind:function(){ g.fillStyle = '#8a5a2a'; g.beginPath(); g.arc(0, -8, 14, Math.PI, 0); g.fill(); g.strokeStyle = '#444'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -22); g.lineTo(0, -28); g.stroke(); g.save(); g.translate(0, -28); g.rotate(S.t*14); g.fillStyle = '#5fe0d0'; g.fillRect(-12, -2, 24, 4); g.restore(); },
  bounce:function(){ g.fillStyle = '#5cc23a'; g.beginPath(); g.arc(0, -6, 16, Math.PI, 0); g.fill(); g.beginPath(); g.arc(-8, -20, 6, 0, 7); g.arc(8, -20, 6, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-8, -21, 3, 0, 7); g.arc(8, -21, 3, 0, 7); g.fill(); },
  bubble:function(){ g.fillStyle = '#ff6ab8'; g.beginPath(); g.arc(0, -8, 14, Math.PI, 0); g.fill(); g.fillRect(0, -10, 20, 4); g.fillStyle = 'rgba(255,190,230,.9)'; g.beginPath(); g.arc(4, -24, 7, 0, 7); g.fill(); },
  chef:function(){ g.fillStyle = '#fff'; g.fillRect(-10, -22, 20, 14); g.beginPath(); g.arc(-8, -24, 8, 0, 7); g.arc(0, -28, 9, 0, 7); g.arc(8, -24, 8, 0, 7); g.fill(); g.strokeStyle = '#ccd'; g.lineWidth = 1.5; g.strokeRect(-10, -12, 20, 4); }
};
function drawHero(){
  var p = S.p, x = p.x + p.w/2 - S.cam, y = p.y + p.h - CAMY, f = p.face;
  if(p.inv > 0 && Math.floor(S.t*16) % 2 && !S.won) return;
  if(img.hero){
    var fr = heroFrame(p), bob = 0, rot = 0;
    if(p.power && fr === p.power + '1' && p.ground && !HERORUN[p.power + 'r0']){ bob = Math.abs(Math.sin(p.run*.6))*-5; rot = Math.sin(p.run*.6)*.07; }   // one running picture per outfit, so it bobs
    if(p.atk > 0) breath(x, y);
    if(p.gulping) swirl(x + f*24, y - 64, f);
    heroPic(fr, x, y + bob, f, rot);
    if(p.floating) bubbleRing(x, y - 42);
    return;
  }
  g.save(); g.translate(x, y); g.scale(f*1.3, 1.3);   // drawn a little bigger than his hit box so he is easy to see
  var run = p.ground && Math.abs(p.vx) > 30 ? Math.sin(p.run) : 0, air = !p.ground, full = !!p.mouth, body = p.power ? PINFO[p.power].col : '#2a9fd6';
  g.lineJoin = 'round'; g.strokeStyle = '#2a1238'; g.lineWidth = 3;
  // legs and shoes
  g.fillStyle = '#34406a'; g.fillRect(-9 + run*5, -12, 7, air ? 8 : 10); g.fillRect(2 - run*5, -12, 7, air ? 8 : 10);
  g.fillStyle = '#fff'; rr(-11 + run*6, -4 - (air ? 3 : 0), 11, 5, 2); g.fill(); rr(1 - run*6, -4 - (air ? 3 : 0), 11, 5, 2); g.fill();
  // hoodie
  g.fillStyle = body; rr(-14, -32, 28, 23, 9); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-3, -30, 6, 9);
  // arm
  g.lineWidth = 6; g.strokeStyle = body; g.lineCap = 'round'; g.beginPath(); g.moveTo(4, -26); g.lineTo(p.atk > 0 ? 22 : 12 + run*3, p.atk > 0 ? -28 : -17); g.stroke(); g.lineWidth = 3; g.strokeStyle = '#2a1238';
  // head
  var hw = full ? 19 : 15;
  g.fillStyle = '#f4c8a0'; g.beginPath(); g.ellipse(1, -44, hw, 15, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#6a4424'; g.beginPath(); g.arc(0, -47, 15, Math.PI*1.05, Math.PI*1.95); g.closePath(); g.fill();
  g.fillStyle = '#2a1238'; g.beginPath(); g.arc(5, -46, 2.4, 0, 7); g.arc(12, -46, 2.4, 0, 7); g.fill();
  if(p.gulping){ g.fillStyle = '#5a1030'; g.beginPath(); g.ellipse(11, -38, 7, 9, 0, 0, 7); g.fill(); g.stroke(); }
  else if(full){ g.fillStyle = '#ff9a9a'; g.beginPath(); g.arc(-8, -39, 5, 0, 7); g.arc(15, -39, 5, 0, 7); g.fill(); g.beginPath(); g.moveTo(5, -37); g.lineTo(11, -37); g.stroke(); }
  else { g.lineWidth = 2.5; g.beginPath(); g.arc(8, -41, 6, .15, Math.PI - .4); g.stroke(); }
  if(p.power){ g.save(); g.translate(0, -48); g.strokeStyle = '#2a1238'; HAT[p.power](); g.restore(); }
  if(p.power === 'chef' && p.atk > 0){ g.fillStyle = '#333'; g.beginPath(); g.ellipse(34, -30, 13, 9, -.3, 0, 7); g.fill(); g.strokeStyle = '#d33'; g.lineWidth = 4; g.beginPath(); g.moveTo(22, -27); g.lineTo(12, -22); g.stroke(); }
  if(p.power === 'rock' && p.atk > 0){ g.fillStyle = '#8a8580'; g.beginPath(); g.arc(26, -26, 10, 0, 7); g.fill(); }
  g.restore();
  if(p.gulping) swirl(x + f*30, y - 30, f);
  breath(x, y); if(p.floating) bubbleRing(x, y - 34);
}
function swirl(mx, my, f){ g.save(); g.translate(mx + f*40, my); g.rotate(-S.t*12*f); g.globalAlpha = .7; if(!cell('fx', 0, 2, -55, -55, 110, 110)){ g.strokeStyle = '#bfe6ff'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 34, 0, 4.5); g.stroke(); } g.restore(); }
// Courtnee's own pictures: [x, y, w, h, anchor x, anchor y] in sprites/hero.webp, drawn at half size with the anchor on his feet
var HERO = {"idle0":[0,0,63,152,20,152],"idle1":[65,0,63,150,20,150],"idle2":[130,0,83,152,34,152],"idle3":[215,0,67,152,14,152],"run0":[284,0,89,122,35,122],"run1":[375,0,70,127,29,127],"run2":[447,0,103,125,49,125],"run3":[552,0,87,116,51,116],"jump0":[641,0,105,159,40,159],"jump1":[748,0,85,141,22,141],"jump2":[835,0,96,156,24,156],"jump3":[933,0,87,134,21,134],"gulp0":[1022,0,86,152,17,152],"gulp1":[1110,0,81,156,18,156],"gulp2":[1193,0,72,152,17,152],"gulp3":[1267,0,96,152,21,152],"hurt0":[1365,0,129,137,45,137],"hurt1":[0,161,122,129,30,129],"fire0":[124,161,115,175,56,175],"fire1":[241,161,129,167,60,167],"fire2":[372,161,150,160,53,160],"fire3":[524,161,195,160,48,160],"ice0":[721,161,75,164,30,164],"ice1":[798,161,118,152,50,152],"ice2":[918,161,132,147,37,147],"ice3":[1052,161,167,153,35,153],"rock0":[1221,161,82,159,33,159],"rock1":[1305,161,122,149,46,149],"rock2":[0,338,152,141,45,141],"rock3":[154,338,167,146,47,146],"zap0":[323,338,74,167,17,167],"zap1":[399,338,112,152,48,152],"zap2":[513,338,167,156,45,156],"zap3":[682,338,198,159,47,159],"wind0":[882,338,71,164,15,164],"wind1":[955,338,114,157,49,157],"wind2":[1071,338,153,143,68,143],"wind3":[1226,338,168,132,61,132],"bounce0":[1396,338,69,155,16,155],"bounce1":[0,507,108,144,46,144],"bounce2":[110,507,90,182,36,134],"bounce3":[202,507,129,182,55,117],"bubble0":[333,507,75,152,23,152],"bubble1":[410,507,107,141,46,141],"bubble2":[519,507,84,144,16,144],"bubble3":[605,507,123,152,16,152],"chef0":[730,507,88,163,17,163],"chef1":[820,507,139,159,41,159],"chef2":[961,507,138,167,45,167],"chef3":[1101,507,198,182,58,182]};
// running cycles for the power outfits, in sprites/hero-run.webp (same layout as HERO)
var HERORUN = {"firer0":[0,0,119,167,60,167],"firer1":[121,0,106,167,58,167],"firer2":[229,0,128,167,63,167],"firer3":[359,0,119,167,67,167],"icer0":[480,0,117,167,58,167],"icer1":[599,0,84,167,32,167],"icer2":[685,0,137,167,68,167],"icer3":[824,0,121,167,63,167],"rockr0":[947,0,121,167,69,167],"rockr1":[1070,0,93,167,34,167],"rockr2":[1165,0,134,167,62,167],"rockr3":[1301,0,126,167,64,167],"zapr0":[0,169,120,167,55,167],"zapr1":[122,169,89,167,32,167],"zapr2":[213,169,135,167,54,167],"zapr3":[350,169,125,167,64,167],"windr0":[477,169,116,167,50,167],"windr1":[595,169,87,167,24,167],"windr2":[684,169,131,167,67,167],"windr3":[817,169,125,167,76,167],"bouncer0":[944,169,118,167,64,167],"bouncer1":[1064,169,88,167,31,167],"bouncer2":[1154,169,136,167,65,167],"bouncer3":[1292,169,123,167,69,167],"bubbler0":[0,338,122,167,62,167],"bubbler1":[124,338,95,167,34,167],"bubbler2":[221,338,138,167,63,167],"bubbler3":[361,338,126,167,75,167],"chefr0":[489,338,122,167,51,167],"chefr1":[613,338,98,167,28,167],"chefr2":[713,338,133,167,56,167],"chefr3":[848,338,124,167,47,167]};
var HS = .56;   // sheet pixels to screen pixels: he stands about 85 tall
function heroPic(name, x, y, f, rot){ var m = HERO[name] || HERORUN[name], sh = HERO[name] ? img.hero : img['hero-run']; g.save(); g.translate(x, y); g.scale(f, 1); if(rot) g.rotate(rot); g.drawImage(sh, m[0], m[1], m[2], m[3], -m[4]*HS, -m[5]*HS, m[2]*HS, m[3]*HS); g.restore(); }
function heroFrame(p){
  var pw = p.power, run = p.ground && Math.abs(p.vx) > 30;
  if(S.won) return pw ? pw + '0' : 'idle3';
  if(p.knock > 0) return 'hurt0';
  if(pw){
    if(p.floating) return 'bubble3';
    if(p.slam) return 'rock2';
    if(pw === 'wind' && !p.ground && K.jump && p.vy > 0) return 'wind2';
    if(p.atk > 0) return pw + (pw === 'zap' || ((pw === 'fire' || pw === 'ice') && p.atkT < .22) ? 2 : 3);
    if(pw === 'bounce' && !p.ground && p.vy < -520) return Math.abs(p.vx) > 60 ? 'bounce3' : 'bounce2';
    if(run && img['hero-run']) return pw + 'r' + Math.floor(p.run*.75) % 4;
    return !p.ground || run ? pw + '1' : pw + '0';
  }
  if(p.spitT > 0) return 'gulp3';
  if(p.gulping) return 'gulp0';
  if(p.mouth) return 'gulp1';
  if(p.swT > 0) return 'gulp2';
  if(!p.ground) return p.vy < 0 ? 'jump1' : 'jump2';
  if(run) return 'run' + Math.floor(p.run*.75) % 4;
  return S.t % 7 > 5.6 ? 'idle2' : 'idle0';
}
function breath(x, y){
  var p = S.p, f = p.face; if(p.atk <= 0 || (p.power !== 'fire' && p.power !== 'ice')) return;
  var fire = p.power === 'fire', len = fire ? 150 : 190, x0 = x + f*(img.hero ? 30 : 22), y0 = y - (img.hero ? 62 : 46), wob = Math.sin(S.t*40)*6;
  g.globalAlpha = .75; g.fillStyle = fire ? '#ff6a1a' : '#bfeaff';
  g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + f*len*.6, y0 - 38 + wob, x0 + f*len, y0 + (fire ? -6 : 30)); g.quadraticCurveTo(x0 + f*len*.6, y0 + 40 - wob, x0, y0 + 6); g.fill();
  g.fillStyle = fire ? '#ffe04a' : '#ffffff';
  g.beginPath(); g.moveTo(x0, y0 + 2); g.quadraticCurveTo(x0 + f*len*.5, y0 - 16 + wob, x0 + f*len*.75, y0 + (fire ? 0 : 20)); g.quadraticCurveTo(x0 + f*len*.5, y0 + 20 - wob, x0, y0 + 5); g.fill();
  g.globalAlpha = 1;
}
function bubbleRing(x, y){ g.fillStyle = 'rgba(255,170,220,.28)'; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 48, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(x - 15, y - 18, 9, 5, -.6, 0, 7); g.fill(); }
function drawBad(e){
  var k = KIND[e.kind], x = e.x - S.cam, y = e.y - CAMY, s = Math.max(k.w, k.h)*1.25, fl = e.dir > 0;
  if(e.kind === 'snowball'){ g.fillStyle = '#fff'; g.strokeStyle = '#9ac8f0'; g.lineWidth = 3; g.beginPath(); g.arc(x, y - 17, 17, 0, 7); g.fill(); g.stroke(); return; }
  var i = k.i + (k.alt && Math.floor(S.t*4 + e.hx) % 2 ? k.alt : 0);
  if(k.spin){ g.save(); g.translate(x, y - k.h/2); g.rotate(e.x/22); if(!cell(k.s, i, k.n, -s/2, -s/2, s, s)){ g.fillStyle = k.col; g.beginPath(); g.arc(0, 0, k.w/2, 0, 7); g.fill(); } g.restore(); return; }
  if(!cell(k.s, i, k.n, x - s/2, y - s + 2, s, s, fl)){ g.fillStyle = k.col; g.strokeStyle = '#2a1238'; g.lineWidth = 3; rr(x - k.w/2, y - k.h, k.w, k.h, 12); g.fill(); g.stroke(); g.fillStyle = '#2a1238'; g.beginPath(); g.arc(x - 6*(fl ? -1 : 1), y - k.h*.6, 3, 0, 7); g.fill(); }
}
function drawBoss(){
  var B = S.boss, x = B.x - S.cam, y = B.y - CAMY;
  if(B.dead){ if(B.tmr > 0){ g.globalAlpha = Math.min(1, B.tmr*1.6); } else return; }
  if(B.inv > 0 && Math.floor(S.t*20) % 2) g.globalAlpha = .45;
  // boss sheets are 2x2: waiting, attacking, hurt, beaten. All three are drawn facing left. D = size of one cell on screen.
  var im = img['boss-' + B.kind], D = B.kind === 'yeti' ? 178 : B.kind === 'storm' ? 183 : 255, sq = B.st === 'crouch' ? .85 : 1;
  var pose = B.dead ? 3 : B.inv > 0 ? 2 : (B.kind === 'yeti' ? B.thr > 0 : B.kind === 'storm' ? !!B.tele || B.zap > 0 : B.st === 'suck' || B.st === 'spit' || B.st === 'wave') ? 1 : 0;
  if(im){ var cs = im.width/2, flip = B.kind === 'yeti' && B.dir > 0; g.save(); g.translate(x, y + (B.kind === 'storm' ? 34 : 6)); g.scale(flip ? -1 : 1, sq); if(B.st === 'suck') g.translate(Math.sin(S.t*40)*2, 0);
    g.drawImage(im, (pose % 2)*cs, Math.floor(pose/2)*cs, cs, cs, -D/2, B.kind === 'storm' ? -150 : -D, D, D); g.restore(); }
  else { g.fillStyle = B.kind === 'yeti' ? '#eef' : B.kind === 'storm' ? '#77a' : '#c33'; g.strokeStyle = '#2a1238'; g.lineWidth = 4; rr(x - B.w/2, y - B.h, B.w, B.h, 30); g.fill(); g.stroke(); }
  g.globalAlpha = 1;
  if(B.tele){ var tx = B.tele.x - S.cam; g.fillStyle = 'rgba(255,230,60,' + (.25 + .25*Math.sin(S.t*30)) + ')'; g.fillRect(tx - 40, 0, 80, GR*T - CAMY); txt('!', tx, GR*T - CAMY - 20, 40, '#ffd21f'); }
  if(!B.dead && B.awake){ var bw = 300; g.fillStyle = 'rgba(20,8,36,.75)'; rr(W/2 - bw/2 - 4, 40, bw + 8, 22, 11); g.fill(); g.fillStyle = '#ff4f9a'; rr(W/2 - bw/2, 44, Math.max(14, bw*B.hp/B.max), 14, 7); g.fill(); txt({yeti:'Sundae Yeti', storm:'King Thunderhead', glutton:'The Great Glutton'}[B.kind], W/2, 30, 20, '#ffe9b8'); }
}
function draw(){
  var p = S.p, cam = S.cam, w = S.w, i;
  g.save();
  if(S.shake > 0) g.translate((Math.random() - .5)*8, (Math.random() - .5)*8);
  var bg = img[w.bg];
  if(bg){ var bw = bg.width*H/bg.height, off = -((cam*.3) % bw); for(var bx = off; bx < W; bx += bw - 1) g.drawImage(bg, bx, 0, bw, H); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(0, 0, W, H); }
  else { var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, w.sky[0]); gr.addColorStop(1, w.sky[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  var c0 = Math.max(0, Math.floor(cam/T)), c1 = Math.min(S.nc - 1, Math.floor((cam + W)/T));
  // stands, flags, doors and other things behind the tiles
  S.ents.forEach(function(e){
    var x = e.x - cam, y = e.y - CAMY; if(x < -120 || x > W + 120) return;
    if(e.t === 'lift'){ var ly = e.y - CAMY, lx = e.x - cam, hgt = e.y0 - e.y; g.strokeStyle = '#6a6f88'; g.lineWidth = 6; if(hgt > 4){ g.beginPath(); g.moveTo(lx + 10, ly + 12); g.lineTo(lx + e.w - 10, e.y0 - CAMY); g.moveTo(lx + e.w - 10, ly + 12); g.lineTo(lx + 10, e.y0 - CAMY); g.stroke(); }
      g.fillStyle = '#3a3048'; rr(lx, ly, e.w, 14, 5); g.fill(); for(var q = 0; q < 6; q++){ g.fillStyle = q % 2 ? '#3a3048' : '#ffc21f'; g.fillRect(lx + 4 + q*15, ly + 2, 13, 6); }
      g.fillStyle = e.st === 'rest' ? '#8a8a9a' : '#ffd21f'; rr(lx + e.w/2 - 13, ly + 10, 26, 18, 4); g.fill(); g.fillStyle = '#3a3048'; g.beginPath(); g.moveTo(lx + e.w/2 + 3, ly + 12); g.lineTo(lx + e.w/2 - 6, ly + 20); g.lineTo(lx + e.w/2, ly + 20); g.lineTo(lx + e.w/2 - 3, ly + 27); g.lineTo(lx + e.w/2 + 6, ly + 18); g.lineTo(lx + e.w/2, ly + 18); g.closePath(); g.fill(); }
    else if(e.t === 'door'){ var open = !S.boss || S.boss.dead; g.globalAlpha = open ? 1 : .45; if(!cell('things', 4, 3, x - 44, y - 86, 88, 88)){ g.fillStyle = '#d33'; rr(x - 26, y - 72, 52, 72, 20); g.fill(); } g.globalAlpha = 1; }
    else if(e.t === 'flag'){ if(!cell('things', 3, 3, x - 34, y - 68, 68, 68)){ g.fillStyle = '#fc3'; g.fillRect(x - 3, y - 64, 6, 64); g.fillStyle = '#e33'; g.fillRect(x + 3, y - 62, 30, 20); } if(e.on) txt('\u2713', x + 8, y - 70, 22, '#6f6'); }
    else if(e.t === 'spring'){ var sq = e.sq > 0 ? .7 : 1; if(!cell('walls', 6, 4, x - 26, y - 50*sq, 52, 52*sq)){ g.fillStyle = '#e33'; g.beginPath(); g.arc(x, y - 22*sq, 22, Math.PI, 0); g.fill(); g.fillStyle = '#999'; g.fillRect(x - 8, y - 22*sq, 16, 22*sq); } }
    else if(e.t === 'ped'){ g.fillStyle = 'rgba(40,16,60,.55)'; g.beginPath(); g.ellipse(x, y - 3, 22, 6, 0, 0, 7); g.fill(); g.fillStyle = '#ffe9b8'; rr(x - 16, y - 12, 32, 12, 4); g.fill(); g.strokeStyle = '#7a4a1a'; g.lineWidth = 2; g.stroke();
      if(e.has){ var sx = x + (e.px || 0), sy = y - 34 + (e.py || 0) + Math.sin(S.t*3 + e.x)*3, pi = POWERS.indexOf(e.power); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(sx, sy, 24 + Math.sin(S.t*5)*2, 0, 7); g.fill(); if(!cell('snacks', pi, 4, sx - 22, sy - 22, 44, 44)){ g.fillStyle = PINFO[e.power].col; g.beginPath(); g.arc(sx, sy, 15, 0, 7); g.fill(); } } }
    else if(e.t === 'fork'){ if(!solid(Math.floor(e.x/T), Math.floor((e.y - 1)/T))){ if(!cell('things', 1, 3, x - 22, y - 46 + Math.sin(S.t*3)*3, 44, 44)){ g.fillStyle = '#ffd21f'; g.fillRect(x - 3, y - 40, 6, 36); } } }
  });
  for(var c = c0; c <= c1; c++) for(var r = 0; r < ROWS; r++){ var ch = S.grid[c][r]; if(ch !== '.') drawTile(ch, c, r, c*T - cam, r*T - CAMY); }
  S.ents.forEach(function(e){
    var x = e.x - cam, y = e.y - CAMY; if(x < -120 || x > W + 120) return;
    if(e.t === 'star'){ if(!cell('things', 0, 3, x - 17, y - 42 + Math.sin(S.t*4 + e.x)*3, 34, 34)){ g.fillStyle = '#ffd21f'; g.beginPath(); g.arc(x, y - 24, 11, 0, 7); g.fill(); } }
    else if(e.t === 'heart'){ if(!cell('things', 2, 3, x - 17, y - 42 + Math.sin(S.t*4)*3, 34, 34)){ g.fillStyle = '#f33'; g.beginPath(); g.arc(x, y - 24, 11, 0, 7); g.fill(); } }
    else if(e.t === 'bad') drawBad(e);
  });
  if(S.boss) drawBoss();
  drawHero();
  S.shots.forEach(function(s){
    var x = s.x - cam, y = s.y - CAMY;
    if(s.kind === 'spit'){ g.save(); g.translate(x, y); g.rotate(S.t*14); if(!cell('fx', 3, 2, -24, -24, 48, 48, s.vx > 0)){ g.fillStyle = '#ffc8e0'; g.beginPath(); g.arc(0, 0, 14, 0, 7); g.fill(); } g.restore(); }
    else if(s.kind === 'zap'){ g.strokeStyle = '#fff36a'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 18, y); g.lineTo(x - 6, y - 8); g.lineTo(x + 4, y + 6); g.lineTo(x + 18, y); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); }
    else if(s.kind === 'gust'){ g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 4; for(var q = -1; q <= 1; q++){ g.beginPath(); g.arc(x, y + q*14, 12, -1.2, 1.2); g.stroke(); } }
    else if(s.kind === 'wave'){ g.fillStyle = '#ffb02a'; g.strokeStyle = '#7a2a0a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 22, y + 16); g.quadraticCurveTo(x - 10, y - 30, x + 6, y - 12); g.quadraticCurveTo(x + 18, y - 24, x + 24, y + 16); g.closePath(); g.fill(); g.stroke(); }
  });
  S.fx.forEach(function(f){
    var a = Math.max(0, f.life/f.max), x = f.x - cam, y = f.y - CAMY;
    if(f.bolt){ g.strokeStyle = 'rgba(255,245,120,' + a + ')'; g.lineWidth = 12; g.beginPath(); g.moveTo(x, 0); g.lineTo(x - 18, 150); g.lineTo(x + 14, 250); g.lineTo(x, GR*T - CAMY); g.stroke(); g.strokeStyle = 'rgba(255,255,255,' + a + ')'; g.lineWidth = 4; g.stroke(); return; }
    g.globalAlpha = a;
    if(f.spr !== undefined){ var s = f.r*(1.3 - a*.4); if(!cell('fx', f.spr, 2, x - s/2, y - s/2, s, s)){ g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, s/3, 0, 7); g.fill(); } }
    else { g.fillStyle = f.col; g.beginPath(); g.arc(x, y, f.r*a + 1, 0, 7); g.fill(); }
    g.globalAlpha = 1;
  });
  g.restore();
  hud();
}
function hud(){
  var p = S.p, i;
  var hx = 0;
  if(img.faces){ hx = 50; g.fillStyle = 'rgba(20,8,36,.6)'; g.beginPath(); g.arc(30, 24, 23, 0, 7); g.fill(); cell('faces', p.knock > 0 || p.inv > 0 ? 2 : p.gulping || p.mouth ? 1 : p.power ? 3 : 0, 2, 9, 3, 42, 42); }
  for(i = 0; i < 5; i++){ g.globalAlpha = i < p.hearts ? 1 : .25; if(!cell('things', 2, 3, hx + 12 + i*32, 8, 30, 30)){ g.fillStyle = '#f33'; g.beginPath(); g.arc(hx + 27 + i*32, 23, 11, 0, 7); g.fill(); } }
  g.globalAlpha = 1;
  cell('things', 0, 3, hx + 184, 8, 30, 30); txt(S.stars + '/' + S.total, hx + 220, 31, 20, '#ffe46a', 'left');
  if(S.fork) cell('things', 1, 3, hx + 296, 6, 32, 32);
  if(!(S.boss && S.boss.awake && !S.boss.dead)) txt(S.L.name, W/2, 30, 20, '#fff');
  // power badge
  g.fillStyle = 'rgba(20,8,36,.6)'; rr(10, 46, 150, 40, 20); g.fill();
  if(p.mouth){ g.fillStyle = '#ffc8e0'; g.beginPath(); g.arc(30, 66, 14, 0, 7); g.fill(); txt('Mouth full!', 52, 72, 16, '#fff', 'left'); }
  else if(p.power){ var pi = POWERS.indexOf(p.power); if(!cell('icons', pi, 4, 12, 48, 36, 36)){ g.fillStyle = PINFO[p.power].col; g.beginPath(); g.arc(30, 66, 15, 0, 7); g.fill(); } txt(PINFO[p.power].name, 54, p.power === 'bubble' ? 66 : 72, 18, '#fff', 'left');
    if(p.power === 'bubble'){ g.fillStyle = 'rgba(255,255,255,.3)'; rr(54, 72, 90, 8, 4); g.fill(); g.fillStyle = '#ff7ac8'; rr(54, 72, Math.max(4, 90*p.meter/4), 8, 4); g.fill(); } }
  else txt('No power', 26, 72, 16, '#cbbbe0', 'left');
  // hints
  var hint = '';
  if(S.msgT > 0) hint = S.msg;
  else { var pc = (p.x + 15)/T; S.marks.forEach(function(m){ if(m.type !== 'boss' && pc > m.a - 5 && pc < m.s && p.power !== m.power && !(m.type === 'crate' && tile(m.s, GR - 1) !== 'C')) hint = HINT[m.type]; }); }
  if(hint){ g.font = 'bold 17px ' + FONT; var tw = Math.min(700, g.measureText(hint).width) + 30; g.fillStyle = 'rgba(20,8,36,.72)'; var lines = Math.ceil(g.measureText(hint).width/700); rr(W/2 - tw/2, 92, tw, 12 + lines*22, 12); g.fill(); wrap(hint, W/2, 112, 17, 700, '#fff'); }
  // menu button and touch buttons
  var m = BTN.menu; g.fillStyle = 'rgba(20,8,36,.6)'; g.beginPath(); g.arc(m.x, m.y, m.r, 0, 7); g.fill(); g.fillStyle = '#fff'; for(i = -1; i <= 1; i++) g.fillRect(m.x - 10, m.y + i*7 - 1.5, 20, 3);
  if(showTouch){
    var t = {}; for(var id in touch) t[touch[id]] = 1;
    [['left', '\u25C0'], ['right', '\u25B6'], ['jump', 'JUMP'], ['gulp', p.mouth ? 'SPIT' : 'GULP'], ['power', p.mouth ? 'EAT' : 'POWER']].forEach(function(d){
      var b = BTN[d[0]]; g.fillStyle = t[d[0]] ? 'rgba(255,255,255,.5)' : 'rgba(20,8,36,.42)'; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; g.stroke();
      txt(d[1], b.x, b.y + (d[1].length > 1 ? 7 : 11), d[1].length > 1 ? 18 : 30, d[0] === 'power' && p.power && !p.mouth ? PINFO[p.power].col : '#fff');
    });
    if(p.power){ var d = BTN.drop; g.fillStyle = 'rgba(20,8,36,.55)'; rr(d.x - 44, d.y - 16, 88, 32, 16); g.fill(); txt('DROP', d.x, d.y + 6, 16, '#ffd0d0'); }
  }
}

// ---------- loop ----------
function tick(dt){ var n = Math.ceil(dt*45 - 1e-9) || 1, s = dt/n; while(n-- > 0){ refresh(); update(s); quick = {}; quickT = {}; if(!running) break; } }   // equal steps: a tiny leftover step used to lift him off the ground for a frame
function frame(ts){
  requestAnimationFrame(frame);
  if(!S) return;
  if(running && !manual){ var dt = last ? Math.min(.05, (ts - last)/1000) : 0; last = ts; if(dt > 0) tick(dt); } else last = 0;
  draw();
}
requestAnimationFrame(frame);
menu();

// ---------- test hook ----------
window.__courtnee = {
  start:function(n){ manual = true; start(n); }, auto:function(){ manual = false; }, menu:menu,
  step:function(dt){ if(running) tick(dt); }, draw:function(){ if(S) draw(); },
  key:function(k, d){ hook[k] = d ? 1 : 0; }, keys:function(o){ for(var k in o) hook[k] = o[k] ? 1 : 0; },
  give:function(pw){ S.p.power = pw; S.p.meter = 4; }, set:function(o){ for(var k in o) S.p[k] = o[k]; }, hurt:function(){ hurt(false); }, boss:function(o){ for(var k in o) S.boss[k] = o[k]; }, tile:function(c, r){ return tile(c, r); },
  levels:LEVELS.length, prog:function(){ return prog; }, result:function(){ return hook.result; },
  state:function(){
    var p = S.p, B = S.boss;
    return {running:running, n:S.n, t:S.t, won:S.won, nc:S.nc, marks:S.marks, stars:S.stars, total:S.total, fork:S.fork, tries:S.tries, cam:S.cam,
      p:{x:p.x, y:p.y, vx:p.vx, vy:p.vy, ground:p.ground, face:p.face, power:p.power, mouth:p.mouth, hearts:p.hearts, inv:p.inv, meter:p.meter, ride:!!p.ride, floating:p.floating},
      ents:S.ents.map(function(e){ return {t:e.t, kind:e.kind, x:e.x, y:e.y, w:e.w, h:e.h, armor:e.armor, has:e.has, power:e.power, st:e.st, on:e.on, fromBoss:e.fromBoss, vx:e.vx}; }),
      shots:S.shots.map(function(s){ return {kind:s.kind, x:s.x, y:s.y, vx:s.vx, hostile:!!s.hostile}; }),
      boss:B ? {kind:B.kind, x:B.x, y:B.y, w:B.w, h:B.h, hp:B.hp, max:B.max, st:B.st, dead:B.dead, a:B.a, b:B.b, tele:B.tele, awake:B.awake, sw:B.sw} : null};
  }
};
})();

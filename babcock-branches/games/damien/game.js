// Damien's Garage Defense: a lane-defense game.
// Art: every picture is drawn in code unless a matching picture exists in sprites/
// (see SPRITES below), so new art can be dropped in without changing the game.
(function(){
'use strict';
var cv = document.getElementById('c'), g = cv.getContext('2d');
var W = 960, H = 560, COLS = 9, ROWS = 5, CW = 86, CH = 86, FX = 164, FY = 112;
var SPRITES = ['bg','damien','zombie','zombie-hardhat','zombie-runner','zombie-brute',
  'magnet','coil','punch','mower','chainsaw','gum','catapult','bolt','zap','remove'];
// Animated sprites: each picture is a strip of 4 frames. ms = how long each frame shows,
// s/cx/cy line the first frame up with the spot it is drawn at, a = width/height of the first frame.
var ANIM = {"zombie": {ms: [165, 165, 165, 165], s: 1.004, cx: 0.017, cy: 0.002, a: 0.786}, "zombie-hardhat": {ms: [135, 135, 135, 135], s: 1.014, cx: -0.009, cy: -0.002, a: 0.761}, "zombie-runner": {ms: [85, 85, 85, 85], s: 1.009, cx: 0.0, cy: -0.001, a: 0.816}, "zombie-brute": {ms: [220, 210, 220, 210], s: 1.022, cx: 0.001, cy: -0.009, a: 1.154}, "damien": {ms: [700, 190, 115, 210], s: 1.0, cx: 0.023, cy: 0.0, a: 0.901}, "magnet": {ms: [480, 145, 180, 330], s: 1.0, cx: -0.01, cy: 0.0, a: 0.728}, "chainsaw": {ms: [95, 95, 95, 95], s: 1.0, cx: 0.037, cy: 0.0, a: 1.551}, "mower": {ms: [125, 115, 110, 115], s: 1.011, cx: 0.028, cy: 0.001, a: 1.038}, "coil": {ms: [520, 165, 110, 160], s: 1.0, cx: -0.026, cy: 0.0, a: 0.986}, "punch": {ms: [550, 100, 135, 115], s: 1.0, cx: -0.319, cy: 0.0, a: 0.848}, "gum": {ms: [540, 160, 105, 175], s: 1.0, cx: -0.07, cy: 0.0, a: 0.876}, "catapult": {ms: [600, 170, 115, 170], s: 1.452, cx: 0.031, cy: 0.135, a: 1.644}};
var img = {};
SPRITES.forEach(function(n){ var i = new Image(); i.onload = function(){ img[n] = i; }; i.src = 'sprites/' + n + '.webp'; });

var GADGETS = {
  magnet:  {name:'Scrap Magnet',  cost:50,  cd:5,  hp:150, tip:'Makes scrap'},
  coil:    {name:'Zap Coil',      cost:100, cd:5,  hp:150, tip:'Zaps down the lane'},
  punch:   {name:'Punch Box',     cost:50,  cd:14, hp:900, tip:'Blocks and punches'},
  mower:   {name:'Mower Bomb',    cost:100, cd:14, hp:1,   tip:'Rolls and explodes'},
  chainsaw:{name:'Flame Saw',     cost:150, cd:10, hp:260, tip:'Shreds up close'},
  gum:     {name:'Gum Cannon',    cost:150, cd:9,  hp:150, tip:'Sticky gum slows them'},
  catapult:{name:'Tire Catapult', cost:200, cd:12, hp:150, tip:'Lobs heavy tires'}
};
var ZTYPES = {
  walker: {hp:200,  sp:17, dps:24, w:1},
  hardhat:{hp:460,  sp:17, dps:24, w:2},
  runner: {hp:150,  sp:42, dps:20, w:2},
  brute:  {hp:1500, sp:11, dps:70, w:6}
};
var ALLC = ['magnet','coil','punch','mower','chainsaw','gum','catapult'];
var NIGHTS = [
  {name:'Night 1', len:75,  from:9.5, to:4.2, mix:{walker:1}, late:{walker:3,hardhat:1}, finale:8,  cards:ALLC.slice(0,4), scrap:150},
  {name:'Night 2', len:95,  from:9,   to:3.6, mix:{walker:3,runner:1}, late:{walker:3,hardhat:2,runner:2}, finale:12, cards:ALLC.slice(0,6), scrap:150},
  {name:'Night 3', len:115, from:8,   to:2.6, mix:{walker:3,hardhat:1,runner:1}, late:{walker:3,hardhat:3,runner:3,brute:1}, finale:16, cards:ALLC, scrap:200}
];
// nights 4 to 12 get longer, faster and tougher a little at a time
(function(){
  for(var n = 3; n < 12; n++){
    var k = n - 2;                       // 1..9
    NIGHTS.push({name:'Night ' + (n + 1), len:115 + k*7, from:Math.max(6.8, 8 - k*.15), to:Math.max(1.7, 2.6 - k*.1),
      mix:{walker:3, hardhat:1 + (k/3|0), runner:1 + (k/3|0)},
      late:{walker:3, hardhat:3 + (k/2|0), runner:3 + (k/2|0), brute:1 + (k/3|0)},
      finale:16 + k*2, cards:ALLC, scrap:200 + Math.min(100, k*25), hpm:1 + k*.035});
  }
})();
var S = null, selected = null, removing = false, last = 0, running = false;
var unlocked = 1; try{ unlocked = Math.max(1, +localStorage.getItem('damien-garage-night') || 1); }catch(e){}

// ---------- sound ----------
var AC = null;
function beep(f, d, type, vol){
  try{
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    var o = AC.createOscillator(), a = AC.createGain();
    o.type = type || 'square'; o.frequency.value = f; a.gain.value = vol || .04;
    a.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d);
    o.connect(a); a.connect(AC.destination); o.start(); o.stop(AC.currentTime + d);
  }catch(e){}
}

// ---------- game state ----------
function start(n){
  var L = NIGHTS[n];
  S = {n:n, L:L, t:0, scrap:L.scrap, grid:[], zombies:[], shots:[], bolts:[], fx:[], cd:{}, row:2, throwT:0, fireT:-9,
       spawnT:6, boltT:4, finale:false, finaleLeft:0, finaleT:0, over:false, msg:'', msgT:0, shake:0};
  for(var r = 0; r < ROWS; r++){ S.grid.push([]); for(var c = 0; c < COLS; c++) S.grid[r].push(null); }
  L.cards.forEach(function(k){ S.cd[k] = 0; });
  selected = null; removing = false; running = true;
  say(L.name + ': the zombies are coming!', 3);
  show(null);
}
function say(m, t){ S.msg = m; S.msgT = t || 2.5; }
function pick(mix){
  var tot = 0, k; for(k in mix) tot += mix[k];
  var x = Math.random() * tot; for(k in mix){ x -= mix[k]; if(x <= 0) return k; } return 'walker';
}
function spawn(type, row){
  var T = ZTYPES[type];
  S.zombies.push({type:type, row:row == null ? (Math.random()*ROWS|0) : row, x:W + 30 + Math.random()*40, hp:T.hp*(S.L.hpm||1), max:T.hp*(S.L.hpm||1), slow:0, bite:0, wob:Math.random()*6, hit:0});
}
function cellAt(x, y){
  var c = Math.floor((x - FX) / CW), r = Math.floor((y - FY) / CH);
  return (c >= 0 && c < COLS && r >= 0 && r < ROWS) ? {c:c, r:r} : null;
}
function cx(c){ return FX + c*CW + CW/2; } function cy(r){ return FY + r*CH + CH/2; }
function hurt(z, d){ z.hp -= d; z.hit = .12; if(z.hp <= 0 && !z.dead){ z.dead = true; S.fx.push({k:'puff', x:z.x, y:cy(z.row), t:0, d:.5}); beep(110, .18, 'sawtooth', .05); } }
function boom(x, y, rad, dmg){
  S.fx.push({k:'boom', x:x, y:y, t:0, d:.45, r:rad}); S.shake = .3; beep(60, .4, 'sawtooth', .09);
  S.zombies.forEach(function(z){ if(Math.hypot(z.x - x, cy(z.row) - y) < rad) hurt(z, dmg); });
}

function update(dt){
  var L = S.L, i, z;
  S.t += dt; if(S.msgT > 0) S.msgT -= dt; if(S.shake > 0) S.shake -= dt;
  for(var k in S.cd) if(S.cd[k] > 0) S.cd[k] -= dt;

  // falling bolts
  S.boltT -= dt;
  if(S.boltT <= 0){ S.boltT = 7.5; S.bolts.push({x:FX + 40 + Math.random()*(COLS*CW - 80), y:60, ty:FY + 40 + Math.random()*(ROWS*CH - 80), v:25, age:0}); }
  S.bolts.forEach(function(b){ if(b.y < b.ty) b.y += 70*dt; else b.age += dt; if(b.age > 7) collect(b); });
  S.bolts = S.bolts.filter(function(b){ return !b.got; });

  // zombies arrive
  if(!S.finale){
    S.spawnT -= dt;
    var p = Math.min(1, S.t / L.len);
    if(S.spawnT <= 0){ S.spawnT = L.from + (L.to - L.from)*p; spawn(pick(p < .45 ? L.mix : L.late)); }
    if(S.t >= L.len){ S.finale = true; S.finaleLeft = L.finale; say('A HUGE WAVE IS COMING!', 3.5); beep(180, .7, 'sawtooth', .07); }
  } else if(S.finaleLeft > 0){
    S.finaleT -= dt; if(S.finaleT <= 0){ S.finaleT = .7; S.finaleLeft--; spawn(pick(L.late)); }
  }

  // gadgets
  for(var r = 0; r < ROWS; r++) for(var c = 0; c < COLS; c++){
    var G = S.grid[r][c]; if(!G) continue;
    G.t += dt; if(G.flash > 0) G.flash -= dt;
    var gx = cx(c), ahead = null;
    for(i = 0; i < S.zombies.length; i++){ z = S.zombies[i]; if(z.row === r && z.x > gx - 20 && z.x < W + 10 && (!ahead || z.x < ahead.x)) ahead = z; }
    if(G.k === 'magnet' && G.t > 9){ G.t = 0; G.act = S.t; S.scrap += 25; S.fx.push({k:'txt', x:gx, y:cy(r) - 30, t:0, d:1, s:'+25'}); beep(880, .08, 'triangle'); }
    if(G.k === 'coil' && ahead && G.t > 1.4){ G.t = 0; G.act = S.t; S.shots.push({k:'nail', row:r, x:gx + 26, y:cy(r) - 8, v:420, dmg:22}); beep(700, .04); }
    if(G.k === 'gum' && ahead && G.t > 2.6){ G.t = 0; G.act = S.t; S.shots.push({k:'gum', row:r, x:gx, y:cy(r) - 20, sx:gx, tx:ahead.x - 10, p:0}); beep(300, .1, 'triangle'); }
    if(G.k === 'catapult' && ahead && G.t > 4.2){ G.t = 0; G.act = S.t; S.shots.push({k:'tire', row:r, x:gx, y:cy(r) - 20, sx:gx, tx:ahead.x - 14, p:0}); beep(200, .15, 'triangle'); }
    if(G.k === 'punch' && G.t > 1.5){ var near = null; for(i = 0; i < S.zombies.length; i++){ z = S.zombies[i]; if(z.row === r && z.x > gx - 10 && z.x < gx + 78) near = z; }
      if(near){ G.t = 0; G.act = S.t; hurt(near, 30); near.x += 30; beep(160, .08, 'square', .05); } }
    if(G.k === 'chainsaw'){ G.on = false; S.zombies.forEach(function(q){ if(q.row === r && q.x > gx - 10 && q.x < gx + CW*1.25){ hurt(q, 95*dt); G.on = true; } }); if(G.on && Math.random() < dt*8) beep(90 + Math.random()*40, .06, 'sawtooth', .03); }
    if(G.hp <= 0){ S.grid[r][c] = null; S.fx.push({k:'puff', x:gx, y:cy(r), t:0, d:.4}); }
  }

  // Damien throws wrenches down his lane
  S.throwT -= dt;
  if(S.throwT <= 0 && S.zombies.some(function(q){ return q.row === S.row && q.x < W; })){
    S.throwT = .95; S.fireT = S.t; S.shots.push({k:'wrench', row:S.row, x:118, y:cy(S.row) - 14, v:380, dmg:26, a:0}); beep(520, .05, 'triangle');
  }

  // shots
  S.shots.forEach(function(s){
    if(s.k === 'gum' || s.k === 'tire'){
      s.p += dt*1.5; s.x = s.sx + (s.tx - s.sx)*s.p;
      if(s.p >= 1){ s.dead = true;
        if(s.k === 'gum'){ S.fx.push({k:'splat', x:s.tx, y:cy(s.row) + 22, t:0, d:.5});
          S.zombies.forEach(function(q){ if(q.row === s.row && Math.abs(q.x - s.tx) < 75){ hurt(q, 18); q.slow = 4; } }); }
        else { S.fx.push({k:'puff', x:s.tx, y:cy(s.row) + 10, t:0, d:.4}); S.shake = .12; beep(90, .15, 'sawtooth', .06);
          S.zombies.forEach(function(q){ if(q.row === s.row && Math.abs(q.x - s.tx) < 60) hurt(q, 150); }); } }
    } else if(s.k === 'mower'){
      s.x += s.v*dt;
      for(var j = 0; j < S.zombies.length; j++){ var q = S.zombies[j]; if(q.row === s.row && Math.abs(q.x - s.x) < 28){ s.dead = true; boom(s.x, cy(s.row), 135, 420); break; } }
      if(s.x > W + 40) s.dead = true;
    } else {
      s.x += s.v*dt; if(s.a != null) s.a += dt*14;
      for(var j2 = 0; j2 < S.zombies.length; j2++){ var q2 = S.zombies[j2]; if(q2.row === s.row && !q2.dead && Math.abs(q2.x - s.x) < 22){ hurt(q2, s.dmg); s.dead = true; break; } }
      if(s.x > W + 20) s.dead = true;
    }
  });
  S.shots = S.shots.filter(function(s){ return !s.dead; });

  // zombies walk and chew
  S.zombies.forEach(function(z){
    var T = ZTYPES[z.type]; z.wob += dt*5; if(z.hit > 0) z.hit -= dt; if(z.slow > 0) z.slow -= dt;
    var c2 = Math.floor((z.x - 24 - FX) / CW), G = (c2 >= 0 && c2 < COLS) ? S.grid[z.row][c2] : null;
    if(G && z.x - 24 < cx(c2) + 30){ G.hp -= T.dps*dt; G.flash = .1; z.bite += dt; if(z.bite > .5){ z.bite = 0; beep(150, .04, 'square', .02); } }
    else z.x -= T.sp*(z.slow > 0 ? .45 : 1)*dt;
    if(z.x < 128 && !S.over) lose();
  });
  S.zombies = S.zombies.filter(function(z){ return !z.dead; });

  S.fx.forEach(function(f){ f.t += dt; }); S.fx = S.fx.filter(function(f){ return f.t < f.d; });
  if(S.finale && S.finaleLeft <= 0 && !S.zombies.length && !S.over) win();
}
function collect(b){ if(b.got) return; b.got = true; S.scrap += 25; S.fx.push({k:'txt', x:b.x, y:b.y - 10, t:0, d:1, s:'+25'}); beep(990, .08, 'triangle'); }
function win(){
  S.over = true; running = false; beep(660, .15, 'triangle', .07); setTimeout(function(){ beep(880, .3, 'triangle', .07); }, 160);
  if(S.n + 2 > unlocked){ unlocked = Math.min(NIGHTS.length, S.n + 2); try{ localStorage.setItem('damien-garage-night', unlocked); }catch(e){} }
  var more = S.n + 1 < NIGHTS.length;
  end('The garage is safe!', more ? 'Damien held them off. Night ' + (S.n + 1) + ' of ' + NIGHTS.length + ' is done, and the next one brings tougher zombies.' : 'Damien beat every zombie in town. The garage is safe for good!', more ? 'Next night' : 'Play again', function(){ start(more ? S.n + 1 : 0); });
}
function lose(){ S.over = true; running = false; beep(90, .7, 'sawtooth', .08); end('The zombies got in!', 'They reached the garage. Build more Zap Coils early and keep a Scrap Magnet or two at the back.', 'Try again', function(){ start(S.n); }); }

// ---------- menus ----------
function show(id){ ['title','end'].forEach(function(k){ document.getElementById(k).classList.toggle('on', k === id); }); }
function end(t, p, a, fn){ document.getElementById('endI').src = 'sprites/' + (/got in/.test(t) ? 'damien-scared' : 'damien-win') + '.webp'; document.getElementById('endT').textContent = t; document.getElementById('endP').textContent = p; var b = document.getElementById('endA'); b.textContent = a; b.onclick = fn; show('end'); }
function menu(){
  var box = document.getElementById('nights'); box.innerHTML = '';
  NIGHTS.forEach(function(L, i){
    var b = document.createElement('button'), open = i < unlocked; b.className = 'lv' + (open ? (i < unlocked - 1 ? ' done' : ' now') : ' lock');
    b.textContent = open ? (i + 1) : '\uD83D\uDD12'; b.disabled = !open; b.setAttribute('aria-label', L.name);
    b.onclick = function(){ start(i); }; box.appendChild(b);
  });
  show('title');
}
document.getElementById('endB').onclick = menu;

// ---------- input ----------
function cardRect(i){ return {x:146 + i*80, y:8, w:76, h:84}; }
var REM = {x:146 + 7*80 + 2, y:8, w:62, h:84};
function pos(e){ var r = cv.getBoundingClientRect();
  if(document.documentElement.classList.contains('turn')) return {x:(e.clientY - r.top)*W/r.height, y:(r.right - e.clientX)*H/r.width};   // game is turned sideways
  return {x:(e.clientX - r.left)*W/r.width, y:(e.clientY - r.top)*H/r.height}; }
cv.addEventListener('pointerdown', function(e){
  if(!S || S.over || !running) return; e.preventDefault();
  var p = pos(e), i, L = S.L;
  for(i = 0; i < S.bolts.length; i++){ var b = S.bolts[i]; if(Math.hypot(b.x - p.x, b.y - p.y) < 40){ collect(b); return; } }
  for(i = 0; i < L.cards.length; i++){ var R = cardRect(i), k = L.cards[i];
    if(p.x > R.x && p.x < R.x + R.w && p.y > R.y && p.y < R.y + R.h){
      removing = false;
      if(S.cd[k] > 0) say(GADGETS[k].name + ' is still recharging'); else if(S.scrap < GADGETS[k].cost) say('Not enough scrap yet'); else selected = selected === k ? null : k;
      return; } }
  if(p.x > REM.x && p.x < REM.x + REM.w && p.y > REM.y && p.y < REM.y + REM.h){ removing = !removing; selected = null; return; }
  if(p.x < FX && p.y > FY){ S.row = Math.max(0, Math.min(ROWS - 1, Math.floor((p.y - FY)/CH))); return; }
  var c = cellAt(p.x, p.y); if(!c) return;
  var G = S.grid[c.r][c.c];
  if(removing){ if(G){ S.grid[c.r][c.c] = null; S.fx.push({k:'puff', x:cx(c.c), y:cy(c.r), t:0, d:.4}); } removing = false; return; }
  if(!selected){ S.row = c.r; return; }
  var D = GADGETS[selected];
  if(selected === 'mower'){ S.shots.push({k:'mower', row:c.r, x:cx(c.c), v:250}); beep(140, .3, 'sawtooth', .05); }
  else { if(G){ say('Something is already built there'); return; } S.grid[c.r][c.c] = {k:selected, hp:D.hp, max:D.hp, t:selected === 'magnet' ? 4 : 0, flash:0, act:-9}; beep(440, .08, 'triangle'); }
  S.scrap -= D.cost; S.cd[selected] = D.cd; selected = null;
});
addEventListener('keydown', function(e){
  if(!S || S.over) return;
  if(e.key === 'Escape' && running){ menu(); return; }   // Esc (Start on a controller) goes back to the level list
  if(e.key === 'ArrowUp' || e.key === 'w'){ S.row = Math.max(0, S.row - 1); e.preventDefault(); }
  if(e.key === 'ArrowDown' || e.key === 's'){ S.row = Math.min(ROWS - 1, S.row + 1); e.preventDefault(); }
  if((e.key === 'c' || e.key === 'C') && running && S.bolts.length){ collect(S.bolts[0]); return; }   // C (X on a controller) grabs a scrap bolt without pointing at it
  var n = +e.key; if(n >= 1 && n <= S.L.cards.length){ var k = S.L.cards[n - 1]; if(S.cd[k] <= 0 && S.scrap >= GADGETS[k].cost) selected = k; }
});

// ---------- drawing ----------
function rr(x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function spr(name, x, y, h){ var i = img[name]; if(!i) return false; var w = h*i.width/i.height; g.drawImage(i, x - w/2, y - h/2, w, h); return true; }
function frameLoop(A, t){ var tot = A.ms[0] + A.ms[1] + A.ms[2] + A.ms[3]; t = (t*1000) % tot; for(var i = 0; i < 4; i++){ if(t < A.ms[i]) return i; t -= A.ms[i]; } return 0; }
function frameOnce(A, t){ t *= 1000; if(t < 0) return 0; for(var i = 1; i < 4; i++){ if(t < A.ms[i]) return i; t -= A.ms[i]; } return 0; }
// draw frame f of an animated strip so its first-frame picture is h tall and centred on x, y
function sprA(name, f, x, y, h){ var i = img[name], A = ANIM[name]; if(!i || !A) return false; var fw = i.width/4, hh = h*A.s, ww = hh*fw/i.height; g.drawImage(i, f*fw, 0, fw, i.height, x - A.cx*hh - ww/2, y - A.cy*hh - hh/2, ww, hh); return true; }
function ell(x, y, a, b, col){ g.fillStyle = col; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); }
function outline(){ g.lineWidth = 2.5; g.strokeStyle = '#2a1c12'; g.stroke(); }

function drawBg(){
  if(img.bg){ g.drawImage(img.bg, 0, 0, W, H); return; }
  g.fillStyle = '#1b2440'; g.fillRect(0, 0, W, FY);                       // night sky
  ell(880, 40, 26, 26, '#f5f0c8'); ell(870, 34, 22, 22, '#1b2440');        // moon
  g.fillStyle = '#243154'; for(var i = 0; i < 9; i++){ g.fillRect(170 + i*90, 70 - (i*37 % 30), 60, 60); } // far houses
  for(var r = 0; r < ROWS; r++) for(var c = 0; c < COLS; c++){
    g.fillStyle = (r + c) % 2 ? '#4f9a3a' : '#5aa843'; g.fillRect(FX + c*CW, FY + r*CH, CW, CH);
  }
  g.fillStyle = '#3c7a2c'; g.fillRect(FX + COLS*CW, FY, W - FX - COLS*CW, ROWS*CH);
  g.fillStyle = '#8d8f96'; g.fillRect(0, FY, FX, ROWS*CH);                 // driveway
  g.fillStyle = '#7b4a36'; g.fillRect(0, 0, 138, H);                       // garage wall
  g.fillStyle = '#5a3324'; for(var y = 0; y < H; y += 22) g.fillRect(0, y, 138, 2);
  g.fillStyle = '#d9d2c4'; rr(8, FY + 6, 54, ROWS*CH - 12, 6); g.fill();   // garage door
  g.strokeStyle = '#a9a294'; g.lineWidth = 2; for(var y2 = FY + 40; y2 < FY + ROWS*CH - 20; y2 += 34){ g.beginPath(); g.moveTo(10, y2); g.lineTo(60, y2); g.stroke(); }
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(138, FY, 6, ROWS*CH);
}
function drawDamien(x, y, throwing){
  var since = S.t - S.fireT, f = since < .115 ? 2 : since < .325 ? 3 : (S.throwT < .19 && S.zombies.some(function(q){ return q.row === S.row && q.x < W; })) ? 1 : 0;
  if(sprA('damien', f, x + 4, y - 6, 100)) return;
  var bob = Math.sin(S.t*4)*1.5; y += bob;
  ell(x, y + 38, 22, 6, 'rgba(0,0,0,.25)');
  g.fillStyle = '#3b4a6b'; rr(x - 11, y + 12, 9, 24, 3); g.fill(); rr(x + 2, y + 12, 9, 24, 3); g.fill();   // jeans
  g.fillStyle = '#222'; rr(x - 13, y + 32, 12, 7, 3); g.fill(); rr(x + 1, y + 32, 12, 7, 3); g.fill();        // boots
  g.fillStyle = '#6b3d1e'; rr(x - 19, y - 26, 38, 34, 10); g.fill();                                          // long hair behind
  g.fillStyle = '#c0392b'; rr(x - 15, y - 10, 30, 28, 8); g.fill(); outline();                                // hoodie
  ell(x, y - 20, 14, 14, '#f0c39a'); outline();                                                               // face
  g.fillStyle = '#6b3d1e'; rr(x - 17, y - 24, 7, 30, 4); g.fill(); rr(x + 10, y - 24, 7, 30, 4); g.fill();    // hair sides
  g.fillStyle = '#4a4f57'; g.beginPath(); g.arc(x, y - 24, 15.5, Math.PI, 0); g.closePath(); g.fill(); outline(); // beanie
  g.fillStyle = '#363a41'; rr(x - 16, y - 27, 32, 6, 3); g.fill();
  g.fillStyle = '#222'; g.beginPath(); g.arc(x - 5, y - 19, 1.8, 0, 7); g.arc(x + 5, y - 19, 1.8, 0, 7); g.fill();
  g.strokeStyle = '#222'; g.lineWidth = 2; g.beginPath(); g.arc(x, y - 15, 5, .2, Math.PI - .2); g.stroke();
  var ax = throwing ? 26 : 18, ay = throwing ? -12 : 6;                                                       // arm + wrench
  g.strokeStyle = '#c0392b'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 12, y - 2); g.lineTo(x + ax, y + ay); g.stroke();
  if(!throwing) drawWrench(x + ax + 3, y + ay - 6, -.6);
}
function drawWrench(x, y, a){ g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#c9ced6'; g.fillRect(-9, -2, 18, 4); g.beginPath(); g.arc(-10, 0, 5, .6, 5.7); g.arc(10, 0, 5, 3.7, 8.8); g.fill(); g.restore(); }
function drawZombie(z){
  var T = z.type, x = z.x, y = cy(z.row), big = T === 'brute' ? 1.45 : 1, lean = Math.sin(z.wob)*3;
  var zn = T === 'walker' ? 'zombie' : 'zombie-' + T;
  if(img[zn]){ if(z.slow > 0) ell(x, y + 34*big, 26*big, 8*big, 'rgba(255,120,190,.75)'); if(z.hit > 0) g.globalAlpha = .6;
    sprA(zn, frameLoop(ANIM[zn], z.wob/5*(z.slow > 0 ? .5 : 1)), x, y - 8*big, 96*big); g.globalAlpha = 1; bar(z, x, y - 60*big); return; }
  g.save(); g.translate(x, y); g.scale(big, big); if(z.hit > 0) g.globalAlpha = .6;
  ell(0, 36, 20, 6, 'rgba(0,0,0,.25)');
  g.fillStyle = '#4b4f63'; rr(-10, 12, 8, 24, 3); g.fill(); rr(2 + lean*.3, 12, 8, 24, 3); g.fill();
  g.fillStyle = T === 'runner' ? '#d9a13a' : T === 'brute' ? '#5b4a7a' : '#7a6248'; rr(-14, -12, 28, 30, 7); g.fill(); outline();
  g.strokeStyle = z.slow > 0 ? '#6fb5d8' : '#8fb86a'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-10, -4); g.lineTo(-30, -2 + lean); g.moveTo(-8, 4); g.lineTo(-27, 8 - lean); g.stroke();
  ell(-2 + lean*.2, -24, 15, 15, z.slow > 0 ? '#7fc1e0' : '#9cc777'); outline();
  ell(-8, -27, 4.5, 5.5, '#fff'); ell(3, -26, 3.5, 4.5, '#fff'); ell(-9, -27, 1.6, 1.6, '#222'); ell(2, -26, 1.4, 1.4, '#222');
  g.fillStyle = '#3d2a2a'; rr(-10, -18, 12, 5, 2); g.fill();
  if(T === 'hardhat'){ g.fillStyle = '#f2c230'; g.beginPath(); g.arc(-2, -30, 15, Math.PI, 0); g.closePath(); g.fill(); outline(); g.fillRect(-21, -31, 38, 4); }
  if(T === 'runner'){ g.fillStyle = '#e2574c'; g.fillRect(-17, -34, 30, 5); }
  if(T === 'brute'){ g.fillStyle = '#3d2a2a'; g.fillRect(-14, -40, 5, 8); g.fillRect(5, -40, 5, 8); }
  g.restore(); bar(z, x, y - 50*big);
}
function bar(z, x, y){ if(z.hp >= z.max) return; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x - 18, y, 36, 4); g.fillStyle = '#e2574c'; g.fillRect(x - 18, y, 36*Math.max(0, z.hp/z.max), 4); }
function drawGadget(k, x, y, G, small){
  var s = small ? .62 : 1, t = S ? S.t : 0;
  var A = ANIM[k];
  if(A && img[k]){ var f = 0;
    if(!small){ if(k === 'chainsaw' || k === 'mower') f = frameLoop(A, t); else if(G) f = frameOnce(A, S.t - G.act); }
    if(G && G.flash > 0) g.globalAlpha = .65;
    sprA(k, f, x, y, Math.min(72, 92/A.a)*s); g.globalAlpha = 1;
    if(G && G.hp < G.max && !small){ g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x - 20, y + 36, 40, 4); g.fillStyle = '#7ad04a'; g.fillRect(x - 20, y + 36, 40*Math.max(0, G.hp/G.max), 4); }
    return; }
  g.save(); g.translate(x, y); g.scale(s, s); if(G && G.flash > 0) g.globalAlpha = .65;
  if(!small) ell(0, 32, 26, 7, 'rgba(0,0,0,.22)');
  if(k === 'magnet'){
    g.fillStyle = '#555c66'; rr(-6, 4, 12, 28, 3); g.fill();
    g.strokeStyle = '#d63b3b'; g.lineWidth = 12; g.beginPath(); g.arc(0, -8, 16, Math.PI, 0); g.stroke();
    g.fillStyle = '#d63b3b'; g.fillRect(-22, -8, 12, 12); g.fillRect(10, -8, 12, 12); g.fillStyle = '#e8e8e8'; g.fillRect(-22, 2, 12, 7); g.fillRect(10, 2, 12, 7);
    g.fillStyle = '#ffd84a'; var a = t*3; for(var i = 0; i < 3; i++) g.fillRect(Math.cos(a + i*2.1)*26 - 2, -8 + Math.sin(a + i*2.1)*18 - 2, 4, 4);
  } else if(k === 'coil'){
    g.fillStyle = '#6b4a2a'; g.fillRect(-4, 6, 8, 26); g.fillRect(-18, 28, 36, 6);
    g.fillStyle = '#f0a020'; rr(-20, -18, 40, 24, 6); g.fill(); outline(); g.fillStyle = '#3a3f47'; g.fillRect(18, -10, 16, 8); g.fillStyle = '#222'; rr(-14, 4, 12, 14, 3); g.fill();
  } else if(k === 'punch'){
    for(var j = 0; j < 3; j++){ ell(0, 22 - j*20, 28, 12, '#22252b'); outline(); ell(0, 20 - j*20, 12, 5, '#6d727b'); }
  } else if(k === 'chainsaw'){
    g.fillStyle = '#6b4a2a'; g.fillRect(-22, 14, 14, 18);
    g.fillStyle = '#e2572c'; rr(-26, -10, 28, 26, 6); g.fill(); outline();
    g.fillStyle = '#c9ced6'; rr(0, -4, 40, 14, 6); g.fill(); outline();
    g.fillStyle = '#555'; for(var q = 0; q < 6; q++) g.fillRect(3 + ((q*7 + t*60) % 36), -7, 3, 3);
    var on = G && G.on, n = on ? 5 : 2;
    for(var f = 0; f < n; f++){ var fx = 8 + f*8, fh = (on ? 20 : 9) + Math.sin(t*20 + f)*5; g.fillStyle = f % 2 ? '#ffd84a' : '#ff7a1a'; g.beginPath(); g.moveTo(fx - 5, -4); g.quadraticCurveTo(fx, -4 - fh*1.6, fx + 5, -4); g.fill(); }
  } else if(k === 'mower'){
    g.fillStyle = '#2f8f3a'; rr(-24, -2, 46, 22, 6); g.fill(); outline();
    ell(-14, 24, 9, 9, '#222'); ell(14, 24, 9, 9, '#222'); g.strokeStyle = '#444'; g.lineWidth = 4; g.beginPath(); g.moveTo(-20, 0); g.lineTo(-34, -26); g.stroke();
    ell(4, -10, 11, 11, '#2b2b2b'); g.strokeStyle = '#c9a24a'; g.lineWidth = 2; g.beginPath(); g.moveTo(8, -19); g.quadraticCurveTo(16, -30, 10, -34); g.stroke(); ell(10, -34, 3, 3, Math.sin(t*20) > 0 ? '#ffd84a' : '#ff7a1a');
  } else if(k === 'gum' || k === 'catapult'){
    g.fillStyle = '#6b4a2a'; g.fillRect(-20, 18, 40, 14);
    g.save(); g.rotate(-.5); g.fillStyle = '#b9bec6'; rr(-12, -26, 34, 30, 4); g.fill(); outline(); g.fillStyle = '#3aa0e0'; g.fillRect(-12, -14, 34, 8); g.restore();
    ell(18, -30, 6, 6, '#3aa0e0');
  } else if(k === 'remove'){
    g.save(); g.scale(1.5, 1.5); g.rotate(.7); g.lineJoin = 'round';
    g.strokeStyle = '#2a1a0c'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -24); g.lineTo(0, 6); g.stroke();
    g.strokeStyle = '#b8743a'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -24); g.lineTo(0, 6); g.stroke();
    g.strokeStyle = '#2a1a0c'; g.lineWidth = 3; g.fillStyle = '#e2574c'; rr(-8, -30, 16, 8, 3); g.fill(); g.stroke();
    g.fillStyle = '#c9ced6'; g.beginPath(); g.moveTo(-10, 4); g.lineTo(10, 4); g.lineTo(10, 16); g.quadraticCurveTo(0, 30, -10, 16); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#8a8f98'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 8); g.lineTo(0, 20); g.stroke();
    g.restore();
  }
  g.restore();
  if(G && G.hp < G.max && !small){ g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x - 20, y + 36, 40, 4); g.fillStyle = '#7ad04a'; g.fillRect(x - 20, y + 36, 40*Math.max(0, G.hp/G.max), 4); }
}
function drawBolt(x, y){ if(spr('bolt', x, y, 44)) return; g.save(); g.translate(x, y); g.rotate(Math.sin(S.t*3 + x)*.3); ell(0, 0, 21, 21, 'rgba(255,216,74,.3)'); g.fillStyle = '#c9ced6'; g.beginPath(); for(var i = 0; i < 6; i++){ var a = i*Math.PI/3; g.lineTo(Math.cos(a)*15, Math.sin(a)*15); } g.closePath(); g.fill(); outline(); ell(0, 0, 6, 6, '#5b6069'); g.restore(); }

function drawHud(){
  var L = S.L;
  g.fillStyle = 'rgba(20,14,10,.82)'; g.fillRect(0, 0, W, 100);
  g.fillStyle = '#3a2a1c'; rr(8, 8, 130, 84, 10); g.fill();
  drawBolt(40, 38); g.fillStyle = '#ffd84a'; g.font = 'bold 30px Trebuchet MS, system-ui, sans-serif'; g.textAlign = 'left'; g.fillText(S.scrap, 66, 49);
  g.fillStyle = '#cdbb9d'; g.font = 'bold 13px Trebuchet MS, system-ui, sans-serif'; g.fillText('SCRAP', 24, 80);
  L.cards.forEach(function(k, i){
    var R = cardRect(i), D = GADGETS[k], ok = S.scrap >= D.cost && S.cd[k] <= 0;
    g.fillStyle = selected === k ? '#ffe9a8' : '#e8dcc0'; rr(R.x, R.y, R.w, R.h, 8); g.fill();
    if(selected === k){ g.lineWidth = 4; g.strokeStyle = '#ff9d1a'; g.stroke(); }
    drawGadget(k, R.x + R.w/2, R.y + 30, null, true);
    g.fillStyle = '#3a2210'; g.font = 'bold 11px Trebuchet MS, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(D.name, R.x + R.w/2, R.y + 64);
    g.fillStyle = '#8a4b0c'; g.font = 'bold 15px Trebuchet MS, system-ui, sans-serif'; g.fillText(D.cost, R.x + R.w/2, R.y + 80);
    if(!ok){ g.fillStyle = 'rgba(20,14,10,.55)'; rr(R.x, R.y, R.w, R.h, 8); g.fill(); }
    if(S.cd[k] > 0){ g.fillStyle = 'rgba(20,14,10,.6)'; g.fillRect(R.x, R.y, R.w, R.h*S.cd[k]/D.cd); }
  });
  g.fillStyle = removing ? '#ffb0a8' : '#c9b99a'; rr(REM.x, REM.y, REM.w, REM.h, 8); g.fill();
  if(img.remove) g.drawImage(img.remove, REM.x + REM.w/2 - 28, REM.y + 5, 56, 56); else drawGadget('remove', REM.x + REM.w/2, REM.y + 34, null, true); g.fillStyle = '#3a2210'; g.font = 'bold 11px Trebuchet MS, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('Remove', REM.x + REM.w/2, REM.y + 74);
  // night progress
  var px = 782, pw = 166, p = Math.min(1, S.t/L.len);
  g.fillStyle = '#cdbb9d'; g.font = 'bold 13px Trebuchet MS, system-ui, sans-serif'; g.textAlign = 'left'; g.fillText(L.name, px, 34);
  g.fillStyle = '#3a2a1c'; rr(px, 44, pw, 14, 7); g.fill(); g.fillStyle = S.finale ? '#e2574c' : '#7ad04a'; rr(px, 44, Math.max(14, pw*p), 14, 7); g.fill();
  g.fillStyle = '#cdbb9d'; g.font = '12px Trebuchet MS, system-ui, sans-serif'; g.fillText(S.finale ? 'Final wave!' : 'Zombies on the way', px, 78);
}
function draw(){
  g.save(); if(S.shake > 0) g.translate((Math.random() - .5)*10, (Math.random() - .5)*10);
  drawBg();
  g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(144, FY + S.row*CH, 20, CH);       // Damien's lane marker
  if(selected || removing){ g.fillStyle = 'rgba(255,255,255,.10)'; for(var r0 = 0; r0 < ROWS; r0++) for(var c0 = 0; c0 < COLS; c0++) if(removing ? S.grid[r0][c0] : (selected === 'mower' || !S.grid[r0][c0])){ rr(FX + c0*CW + 4, FY + r0*CH + 4, CW - 8, CH - 8, 8); g.fill(); } }
  for(var r = 0; r < ROWS; r++){
    for(var c = 0; c < COLS; c++){ var G = S.grid[r][c]; if(G) drawGadget(G.k, cx(c), cy(r) - 4, G); }
    if(S.row === r) drawDamien(104, cy(r) - 2, S.t - S.fireT < .25);
    S.shots.forEach(function(s){ if(s.row !== r) return;
      if(s.k === 'nail'){ if(!spr('zap', s.x, s.y, 22)){ g.fillStyle = '#dfe3ea'; g.fillRect(s.x - 8, s.y - 1.5, 16, 3); } }
      else if(s.k === 'wrench'){ if(!spr('zap', s.x, s.y, 34)) drawWrench(s.x, s.y, s.a); }
      else if(s.k === 'mower') drawGadget('mower', s.x, cy(r) - 4 + Math.sin(S.t*30)*1.5, null);
      else if(s.k === 'gum'){ ell(s.x, s.y - Math.sin(s.p*Math.PI)*70, 10, 10, '#ff78be'); ell(s.x - 3, s.y - Math.sin(s.p*Math.PI)*70 - 3, 3, 3, '#ffd0e8'); }
      else if(s.k === 'tire'){ var ty = s.y - Math.sin(s.p*Math.PI)*110; ell(s.x, ty, 15, 15, '#22252b'); ell(s.x, ty, 7, 7, '#8a8f98'); } });
    S.zombies.forEach(function(z){ if(z.row === r) drawZombie(z); });
  }
  S.bolts.forEach(function(b){ drawBolt(b.x, b.y); });
  S.fx.forEach(function(f){ var p = f.t/f.d;
    if(f.k === 'boom'){ ell(f.x, f.y, f.r*p, f.r*p, 'rgba(255,150,30,' + (1 - p) + ')'); ell(f.x, f.y, f.r*p*.6, f.r*p*.6, 'rgba(255,240,150,' + (1 - p) + ')'); }
    else if(f.k === 'puff') ell(f.x, f.y, 14 + p*26, 14 + p*26, 'rgba(230,230,230,' + (.7 - p*.7) + ')');
    else if(f.k === 'splat') ell(f.x, f.y, 30 + p*30, 10 + p*8, 'rgba(255,120,190,' + (.8 - p*.8) + ')');
    else if(f.k === 'txt'){ g.fillStyle = 'rgba(255,216,74,' + (1 - p) + ')'; g.font = 'bold 20px Trebuchet MS, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(f.s, f.x, f.y - p*30); } });
  g.restore();
  drawHud();
  if(S.msgT > 0){ g.font = 'bold 26px Trebuchet MS, system-ui, sans-serif'; g.textAlign = 'center'; var w = g.measureText(S.msg).width + 40; g.fillStyle = 'rgba(20,14,10,.8)'; rr(W/2 - w/2 + 70, 114, w, 40, 20); g.fill(); g.fillStyle = '#ffd84a'; g.fillText(S.msg, W/2 + 70, 142); }
}
function loop(ts){
  var dt = Math.min(.05, (ts - last)/1000 || 0); last = ts;
  if(S){ if(running) update(dt); draw(); }
  requestAnimationFrame(loop);
}
window.__damien = {start:start, state:function(){ return S; }, step:function(dt){ update(dt); }};
menu(); requestAnimationFrame(loop);
})();

// Luke: Throne of Thunder. A two-sided throne defense game.
// Art: pictures come from sprites/ (see SPRITES); simple shapes are drawn if one is missing.
(function(){
'use strict';
var cv = document.getElementById('c'), g = cv.getContext('2d');
var W = 960, H = 560, TX = 480, GROUND = 386, BASE = 352;      // throne x, creature feet line, throne base line
var SPRITES = ['bg','luke','draugr','wolf','troll','raven','giant','axe','arrow','bolt','fireball','lightning','coin',
  'p-hammer','p-horn','p-shield','p-build',
  't-archer','t-rune','t-ballista','t-fire','t-wall','t-perch','t-archer2','t-rune2','t-ballista2','t-fire2','t-wall2','t-perch2'];
var img = {};
SPRITES.forEach(function(n){ var i = new Image(); i.onload = function(){ img[n] = i; }; i.src = 'sprites/' + n + '.webp'; });

// creatures: h = drawn height, ms = animation frame time, fly = height above the path
var CREATURES = {
  draugr:{name:'Draugr',      hp:100,  sp:32, dmg:7,  gold:7,   h:88,  ms:165},
  wolf:  {name:'Frost Wolf',  hp:60,   sp:82, dmg:5,  gold:6,   h:62,  ms:85},
  troll: {name:'Rock Troll',  hp:440,  sp:21, dmg:18, gold:22,  h:118, ms:200},
  raven: {name:'Storm Raven', hp:70,   sp:56, dmg:6,  gold:9,   h:74,  ms:110, fly:96},
  giant: {name:'Frost Giant', hp:2300, sp:11, dmg:30, gold:200, h:190, ms:235}
};
var TOWERS = {
  archer:  {name:'Archer Tower',  cost:60,  tip:'Fast arrows',       rate:.85, dmg:13, range:240},
  rune:    {name:'Rune Stone',    cost:90,  tip:'Chain lightning',   rate:2.2, dmg:20, range:210},
  ballista:{name:'Ballista',      cost:110, tip:'Big bolts, far',    rate:2.4, dmg:70, range:340},
  fire:    {name:'Fire Catapult', cost:130, tip:'Fire splash',       rate:3.1, dmg:42, range:290},
  wall:    {name:'Spike Wall',    cost:50,  tip:'Blocks the path',   hp:320},
  perch:   {name:'Raven Perch',   cost:80,  tip:'Ravens bring gold', rate:6,   gold:10}
};
var TKEYS = ['archer','rune','ballista','fire','wall','perch'];
var PADS = [82, 191, 300, 664, 773, 881];
var BATTLES = 10, WAVES = [], unlocked = 1;
try{ unlocked = Math.max(1, Math.min(BATTLES, +localStorage.getItem('luke-battle') || 1)); }catch(e){}
function heat(b, w){ return b*.15 + w*(.7 + b*.1); }                      // how tough a wave is
function wavesFor(b){                                            // each battle is longer and tougher than the one before
  var n = b < 1 ? 3 : b < 3 ? 4 : b < 7 ? 5 : 6, out = [];
  for(var w = 0; w < n; w++){
    var d = heat(b, w), L = [['draugr', Math.round(9 + 2.2*d), Math.max(.95, 2.2 - .2*d)]];
    L.push(['wolf', d < 1 ? 2 : Math.round(2 + 3*d), d < 1 ? 6 : Math.max(1.2, 2.1 - .15*d)]);
    if(d >= 1) L.push(['raven', Math.round(d*2.6), Math.max(1.9, 7 - d*1.3)]);
    if(d >= 1.8) L.push(['troll', Math.round((d - .8)*1.5), Math.max(3.6, 8 - d*.7)]);
    if(w === n - 1 && b >= 2) L.unshift(['giant', b >= 9 ? 3 : b >= 6 ? 2 : 1, 22]);
    out.push(L);
  }
  return out;
}
var BOONS = [
  {k:'axe',    icon:'axe',      name:'Sharper Axes',   tip:'Axes hit much harder'},
  {k:'hammer', icon:'p-hammer', name:'Thunder Hammer', tip:'Stronger lightning'},
  {k:'horn',   icon:'p-horn',   name:'War Horn',       tip:'Bigger push, longer stun'},
  {k:'shield', icon:'p-shield', name:'Shield Wall',    tip:'Lasts longer, heals the throne'}
];
var POWERS = [{k:'hammer', icon:'p-hammer', cd:18, x:384}, {k:'horn', icon:'p-horn', cd:14, x:480}, {k:'shield', icon:'p-shield', cd:22, x:576}];
var PY = 502, PR = 38;
var S = null, running = false, last = 0;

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

// ---------- state ----------
function start(b){
  b = typeof b === 'number' ? b : 0; WAVES = wavesFor(b);
  S = {b:b, t:0, gold:160 + b*40, hp:300, max:300, wave:-1, queue:[], rest:3, foes:[], shots:[], fx:[], pads:PADS.map(function(){ return null; }),
       lv:{axe:1, hammer:1, horn:1, shield:1}, cd:{hammer:4, horn:2, shield:6}, axeT:0, pose:0, poseT:0, hitT:0, shieldT:0,
       menu:null, boon:false, over:false, msg:'', msgT:0, shake:0, kills:0};
  running = true; show(null); say(b ? 'Battle ' + (b + 1) + ': build fast, they are tougher now!' : 'Creatures are coming! Tap a stone pad to build.', 4);
}
function say(m, t){ S.msg = m; S.msgT = t || 2.5; }
function nextWave(){
  S.wave++; var list = [];
  WAVES[S.wave].forEach(function(e){ for(var i = 0; i < e[1]; i++) list.push({k:e[0], at:(e[0] === 'giant' ? 6 : 1.5) + i*e[2] + Math.random()*.8}); });
  list.sort(function(a, b){ return a.at - b.at; }); S.queue = list; S.waveT = 0;
  say(S.wave === WAVES.length - 1 ? (S.b >= 2 ? 'FINAL WAVE: the Frost Giant is coming!' : 'FINAL WAVE!') : 'Wave ' + (S.wave + 1) + ' of ' + WAVES.length, 3.2); beep(196, .5, 'sawtooth', .06, 98);
}
function spawn(k){
  var C = CREATURES[k], side = Math.random() < .5 ? -1 : 1, grow = 1 + heat(S.b, S.wave)*.2;
  S.foes.push({k:k, side:side, x:side < 0 ? -50 : W + 50, hp:C.hp*grow, max:C.hp*grow, t:Math.random()*2, stun:0, hit:0});
}
function fy(f){ return GROUND - (CREATURES[f.k].fly || 0) - CREATURES[f.k].h*.5; }      // creature centre height
function hurt(f, d){
  if(f.dead) return; f.hp -= d; f.hit = .12;
  if(f.hp <= 0){ f.dead = true; S.kills++; var gd = CREATURES[f.k].gold; S.gold += gd; S.fx.push({k:'coin', x:f.x, y:fy(f), t:0, d:.9, s:'+' + gd}); S.fx.push({k:'puff', x:f.x, y:fy(f), t:0, d:.4}); beep(140, .12, 'sawtooth', .04, 70); }
}
function nearest(x, range, groundOnly){
  var best = null, bd = range;
  S.foes.forEach(function(f){ if(f.dead || (groundOnly && CREATURES[f.k].fly)) return; var d = Math.abs(f.x - x); if(f.x > -20 && f.x < W + 20 && d < bd){ bd = d; best = f; } });
  return best;
}
function tmul(T){ return T.lv === 1 ? 1 : T.lv === 2 ? 1.6 : 2.5; }
function upCost(T){ return Math.round(TOWERS[T.k].cost*(T.lv === 1 ? .8 : 1.4)); }

function update(dt){
  var i;
  S.t += dt; if(S.msgT > 0) S.msgT -= dt; if(S.shake > 0) S.shake -= dt; if(S.poseT > 0) S.poseT -= dt; if(S.hitT > 0) S.hitT -= dt; if(S.shieldT > 0) S.shieldT -= dt;
  if(S.axeT > 0) S.axeT -= dt;
  for(var k in S.cd) if(S.cd[k] > 0) S.cd[k] -= dt;
  if(S.boon) return;                                                    // waiting for the player to pick a blessing

  // waves
  if(S.wave < 0 || (!S.queue.length && !S.foes.length)){
    if(S.wave === WAVES.length - 1 && !S.queue.length && !S.foes.length){ if(!S.over) win(); return; }
    if(S.rest > 0){ S.rest -= dt; }
    else if(S.wave >= 0 && !S.picked){ S.boon = true; S.menu = null; beep(660, .2, 'triangle', .06); return; }
    else { S.picked = false; S.rest = 3; nextWave(); }
  } else {
    S.waveT += dt; while(S.queue.length && S.queue[0].at <= S.waveT) spawn(S.queue.shift().k);
  }

  // creatures
  S.foes.forEach(function(f){
    var C = CREATURES[f.k]; f.t += dt; if(f.hit > 0) f.hit -= dt;
    if(f.stun > 0){ f.stun -= dt; return; }
    var reach = TX + f.side*(60 + C.h*.25), blocked = null;
    if(!C.fly) for(i = 0; i < PADS.length; i++){ var T = S.pads[i]; if(T && T.k === 'wall' && (PADS[i] - TX)*f.side > 0 && (f.x - PADS[i])*f.side > 0 && (f.x - PADS[i])*f.side < 46 + C.h*.2) blocked = T; }
    if(blocked){ blocked.hp -= C.dmg*dt; blocked.flash = .1; hurt(f, 5*tmul(blocked)*dt); f.hit = 0; }
    else if((f.x - reach)*f.side > 0) f.x -= f.side*C.sp*dt;
    else if(S.shieldT <= 0){ S.hp -= C.dmg*dt; S.hitT = .25; if(Math.random() < dt*3){ S.shake = .12; beep(90, .08, 'square', .04); } }
  });
  S.foes = S.foes.filter(function(f){ return !f.dead; });
  if(S.hp <= 0 && !S.over){ S.hp = 0; lose(); return; }

  // defenses
  S.pads.forEach(function(T, pi){
    if(!T) return; var D = TOWERS[T.k], x = PADS[pi], m = tmul(T); T.t += dt; if(T.flash > 0) T.flash -= dt;
    if(T.k === 'wall'){ if(T.hp <= 0){ S.pads[pi] = null; S.fx.push({k:'puff', x:x, y:BASE - 30, t:0, d:.5}); say('A Spike Wall was smashed!'); } return; }
    if(T.t < D.rate) return;
    if(T.k === 'perch'){ T.t = 0; var gd = Math.round(D.gold*m); S.gold += gd; S.fx.push({k:'coin', x:x, y:BASE - 80, t:0, d:.9, s:'+' + gd}); beep(990, .06, 'triangle', .03); return; }
    var f = nearest(x, D.range, T.k === 'fire'); if(!f) return; T.t = 0; T.face = f.x < x ? -1 : 1;
    if(T.k === 'archer'){ S.shots.push({k:'arrow', x:x, y:BASE - 78, f:f, v:520, dmg:D.dmg*m}); beep(900, .03, 'triangle', .02); }
    else if(T.k === 'ballista'){ S.shots.push({k:'bolt', x:x, y:BASE - 60, f:f, v:640, dmg:D.dmg*m}); beep(300, .08, 'sawtooth', .04); }
    else if(T.k === 'fire'){ S.shots.push({k:'fireball', x:x, y:BASE - 70, sx:x, sy:BASE - 70, tx:f.x - f.side*CREATURES[f.k].sp*.7, p:0, dmg:D.dmg*m}); beep(220, .15, 'sawtooth', .04); }
    else if(T.k === 'rune'){ var hitN = 0, px = x, py = BASE - 70;
      S.foes.slice().sort(function(a, b){ return Math.abs(a.x - x) - Math.abs(b.x - x); }).forEach(function(q){ if(hitN < 2 + T.lv && Math.abs(q.x - x) < D.range && !q.dead){ S.fx.push({k:'zap', x:px, y:py, x2:q.x, y2:fy(q), t:0, d:.22}); px = q.x; py = fy(q); hurt(q, D.dmg*m); hitN++; } });
      beep(1200, .07, 'square', .03, 400); }
  });

  // shots
  S.shots.forEach(function(s){
    if(s.k === 'fireball'){
      s.p += dt*1.4; s.x = s.sx + (s.tx - s.sx)*s.p; s.y = s.sy + (GROUND - 20 - s.sy)*s.p - Math.sin(s.p*Math.PI)*90;
      if(s.p >= 1){ s.dead = true; S.fx.push({k:'boom', x:s.tx, y:GROUND - 20, t:0, d:.4, r:75}); beep(70, .25, 'sawtooth', .06);
        S.foes.forEach(function(q){ if(!CREATURES[q.k].fly && Math.abs(q.x - s.tx) < 75) hurt(q, s.dmg); }); }
      return; }
    var f = s.f; if(!f || f.dead){ f = s.f = nearest(s.x, 200); if(!f){ s.dead = true; return; } }
    var tx = f.x, ty = fy(f), dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy), step = s.v*dt; s.a = Math.atan2(dy, dx); if(s.spin != null) s.spin += dt*16;
    if(d <= step + 12){ hurt(f, s.dmg); s.dead = true; if(s.k === 'axe') beep(240, .06, 'square', .04); }
    else { s.x += dx/d*step; s.y += dy/d*step; }
  });
  S.shots = S.shots.filter(function(s){ return !s.dead; });
  S.fx.forEach(function(f){ f.t += dt; }); S.fx = S.fx.filter(function(f){ return f.t < f.d; });
}

// ---------- Luke's powers ----------
function throwAxe(f){
  if(S.axeT > 0) return; S.axeT = .45; S.pose = 1; S.poseT = .28;
  S.shots.push({k:'axe', x:TX - 30, y:BASE - 120, f:f, v:620, dmg:24*(1 + (S.lv.axe - 1)*.6), spin:0}); beep(520, .05, 'triangle', .04);
}
function usePower(k){
  if(S.cd[k] > 0){ say('Still charging'); return; }
  var L = S.lv[k];
  if(k === 'hammer'){ S.pose = 2; S.poseT = .9; S.shake = .4; beep(60, .7, 'sawtooth', .1); beep(1400, .25, 'square', .05, 200);
    S.foes.forEach(function(f){ if(f.x > -30 && f.x < W + 30){ S.fx.push({k:'strike', x:f.x, y:fy(f), t:0, d:.45}); hurt(f, 55 + L*30); } });
    S.fx.push({k:'flash', t:0, d:.3}); }
  if(k === 'horn'){ S.pose = 3; S.poseT = .9; beep(147, .9, 'sawtooth', .09, 196);
    S.foes.forEach(function(f){ f.x += f.side*(110 + L*40)*(f.k === 'giant' ? .35 : 1); f.stun = 1 + L*.6; }); S.fx.push({k:'ring', t:0, d:.7}); }
  if(k === 'shield'){ S.shieldT = 4 + L*1.5; S.hp = Math.min(S.max, S.hp + (L - 1)*30); beep(440, .4, 'triangle', .07, 880); }
  POWERS.forEach(function(P){ if(P.k === k) S.cd[k] = P.cd; });
}
function win(){ S.over = true; running = false; beep(523, .15, 'triangle', .07); setTimeout(function(){ beep(784, .4, 'triangle', .07); }, 170);
  if(S.b + 2 > unlocked){ unlocked = Math.min(BATTLES, S.b + 2); try{ localStorage.setItem('luke-battle', unlocked); }catch(e){} }
  var more = S.b + 1 < BATTLES;
  end(true, more ? 'Battle ' + (S.b + 1) + ' won!' : 'The throne stands forever!', (more ? 'King Luke held the throne. Skol! ' : 'King Luke won all ' + BATTLES + ' battles. Skol! ') + 'You defeated ' + S.kills + ' creatures.' + (more ? ' The next battle is bigger.' : '')); }
function lose(){ S.over = true; running = false; beep(90, .8, 'sawtooth', .08, 40);
  end(false, 'The throne has fallen!', 'The creatures broke through on wave ' + (S.wave + 1) + ' of battle ' + (S.b + 1) + '. Build a Spike Wall on each side early, and save Thunder Hammer for big crowds.'); }

// ---------- menus ----------
function show(id){ ['title','end'].forEach(function(n){ document.getElementById(n).classList.toggle('on', n === id); }); }
function end(won, t, p){
  document.getElementById('endI').src = 'sprites/' + (won ? 'luke-win' : 'luke-lose') + '.webp';
  document.getElementById('endT').textContent = t; document.getElementById('endP').textContent = p;
  var a = document.getElementById('endA'); var b = S.b, more = b + 1 < BATTLES; a.textContent = won ? (more ? 'Next battle' : 'Play again') : 'Try again'; a.onclick = function(){ start(won ? (more ? b + 1 : 0) : b); }; show('end');
}
function menu(){
  var box = document.getElementById('battles'); box.innerHTML = ''; S = null;
  for(var i = 0; i < BATTLES; i++) (function(i){
    var b = document.createElement('button'), open = i < unlocked; b.className = 'lv' + (open ? (i < unlocked - 1 ? ' done' : ' now') : ' lock');
    b.textContent = open ? (i + 1) : '\uD83D\uDD12'; b.disabled = !open; b.setAttribute('aria-label', 'Battle ' + (i + 1));
    b.onclick = function(){ start(i); }; box.appendChild(b);
  })(i);
  show('title');
}
document.getElementById('endB').onclick = menu;
menu();

// ---------- input ----------
function pos(e){ var r = cv.getBoundingClientRect();
  if(document.documentElement.classList.contains('turn')) return {x:(e.clientY - r.top)*W/r.height, y:(r.right - e.clientX)*H/r.width};   // game is turned sideways
  return {x:(e.clientX - r.left)*W/r.width, y:(e.clientY - r.top)*H/r.height}; }
function boonRect(i){ return {x:130 + i*180, y:190, w:160, h:200}; }
function menuItems(M){                                        // buttons of the pad menu
  var T = S.pads[M.pad], x = Math.max(160, Math.min(W - 160, PADS[M.pad])), out = [];
  if(!T) TKEYS.forEach(function(k, i){ out.push({k:k, x:x - 150 + (i % 3)*100, y:128 + (i/3|0)*96, w:96, h:92, cost:TOWERS[k].cost}); });
  else { if(T.lv < 3) out.push({k:'up', x:x - 150, y:176, w:146, h:92, cost:upCost(T)}); out.push({k:'sell', x:x + (T.lv < 3 ? 4 : -73), y:176, w:146, h:92, cost:0}); }
  return out;
}
function inside(p, r){ return p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h; }
cv.addEventListener('pointerdown', function(e){
  if(!S || S.over || !running) return; e.preventDefault();
  var p = pos(e), i;
  if(S.boon){ for(i = 0; i < BOONS.length; i++) if(inside(p, boonRect(i))){ S.lv[BOONS[i].k]++; S.boon = false; S.picked = true; S.rest = 1.5; say(BOONS[i].name + ' is now level ' + S.lv[BOONS[i].k] + '!'); beep(880, .2, 'triangle', .06); } return; }
  if(S.menu){
    var items = menuItems(S.menu), T = S.pads[S.menu.pad];
    for(i = 0; i < items.length; i++) if(inside(p, items[i])){ var it = items[i];
      if(it.k === 'sell'){ S.gold += Math.round(TOWERS[T.k].cost*.5); S.pads[S.menu.pad] = null; S.menu = null; beep(330, .1, 'triangle'); return; }
      if(S.gold < it.cost){ say('Not enough gold yet'); return; }
      S.gold -= it.cost;
      if(it.k === 'up'){ T.lv++; if(T.k === 'wall'){ T.max = TOWERS.wall.hp*tmul(T); T.hp = T.max; } say(TOWERS[T.k].name + ' upgraded to level ' + T.lv + '!'); beep(660, .15, 'triangle', .06, 990); }
      else { S.pads[S.menu.pad] = {k:it.k, lv:1, t:0, hp:TOWERS[it.k].hp || 1, max:TOWERS[it.k].hp || 1, flash:0, face:PADS[S.menu.pad] < TX ? -1 : 1}; beep(440, .1, 'triangle', .06); }
      S.menu = null; return; }
    S.menu = null; return;
  }
  for(i = 0; i < POWERS.length; i++) if(Math.hypot(p.x - POWERS[i].x, p.y - PY) < PR + 6){ usePower(POWERS[i].k); return; }
  var best = null, bd = 70;
  S.foes.forEach(function(f){ var d = Math.hypot(f.x - p.x, fy(f) - p.y) - CREATURES[f.k].h*.3; if(d < bd){ bd = d; best = f; } });
  if(best){ throwAxe(best); return; }
  for(i = 0; i < PADS.length; i++) if(Math.abs(p.x - PADS[i]) < 50 && p.y > BASE - 110 && p.y < BASE + 40){ S.menu = {pad:i}; beep(520, .04, 'triangle', .03); return; }
  var f = nearest(p.x, 260); if(f) throwAxe(f);
});
addEventListener('keydown', function(e){
  if(!S || S.over) return;
  if(e.key === 'Escape' && running){ menu(); return; }   // Esc (Start on a controller) goes back to the level list
  if(e.key === '1') usePower('hammer'); if(e.key === '2') usePower('horn'); if(e.key === '3') usePower('shield');
});

// ---------- drawing ----------
function rr(x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function ell(x, y, a, b, col){ g.fillStyle = col; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); }
function spr(n, x, y, h, flip){ var i = img[n]; if(!i) return false; var w = h*i.width/i.height; if(flip){ g.save(); g.translate(x, y); g.scale(-1, 1); g.drawImage(i, -w/2, -h/2, w, h); g.restore(); } else g.drawImage(i, x - w/2, y - h/2, w, h); return true; }
function sprFit(n, x, y, box){ var i = img[n]; if(!i) return false; var k = Math.min(box/i.width, box/i.height); g.drawImage(i, x - i.width*k/2, y - i.height*k/2, i.width*k, i.height*k); return true; }
function text(s, x, y, size, col, align){ g.font = 'bold ' + size + 'px Trebuchet MS, system-ui, sans-serif'; g.textAlign = align || 'center'; g.lineWidth = Math.max(3, size/5); g.strokeStyle = 'rgba(8,12,30,.85)'; g.lineJoin = 'round'; g.strokeText(s, x, y); g.fillStyle = col || '#fff'; g.fillText(s, x, y); }

function drawBg(){
  if(img.bg){ g.drawImage(img.bg, 0, 0, W, H); return; }
  g.fillStyle = '#0d1b4a'; g.fillRect(0, 0, W, H); g.fillStyle = '#dfeaff'; g.fillRect(0, GROUND - 40, W, H);
  ell(TX, BASE, 120, 26, '#7c8496'); PADS.forEach(function(x){ ell(x, BASE + 4, 44, 12, '#7c8496'); });
}
function drawLuke(){
  var f = S.poseT > 0 ? S.pose : S.hitT > 0 ? 4 : 0, i = img.luke, hh = 210;
  if(i){ var fw = i.width/5, ww = hh*fw/i.height; g.drawImage(i, f*fw, 0, fw, i.height, TX - ww*.491 + (f === 4 ? Math.sin(S.t*60)*2 : 0), BASE - hh + 8, ww, hh); }
  else { g.fillStyle = '#8a6a3a'; rr(TX - 50, BASE - 150, 100, 150, 10); g.fill(); ell(TX, BASE - 110, 26, 26, '#f0c39a'); }
  if(S.shieldT > 0){ var a = .35 + Math.sin(S.t*8)*.1; g.strokeStyle = 'rgba(140,220,255,' + (a + .3) + ')'; g.lineWidth = 6; g.fillStyle = 'rgba(120,200,255,' + a*.5 + ')'; g.beginPath(); g.ellipse(TX, BASE - 95, 140, 125, 0, 0, 7); g.fill(); g.stroke(); }
}
function drawFoe(f){
  var C = CREATURES[f.k], i = img[f.k], x = f.x, feet = GROUND - (C.fly ? C.fly + Math.sin(f.t*3)*8 : 0) + (f.k === 'giant' ? 6 : 0);
  if(!C.fly) ell(x, GROUND + 2, C.h*.3, C.h*.07, 'rgba(10,20,50,.25)');
  if(f.hit > 0) g.globalAlpha = .55;
  if(i){ var fw = i.width/4, fr = f.stun > 0 ? 0 : Math.floor(f.t*1000/C.ms) % 4, ww = C.h*fw/i.height;
    g.save(); g.translate(x, feet); if(f.side < 0) g.scale(-1, 1); g.drawImage(i, fr*fw, 0, fw, i.height, -ww/2, -C.h, ww, C.h); g.restore(); }
  else { g.fillStyle = f.k === 'giant' ? '#6fb5e8' : '#5a8a6a'; rr(x - C.h*.25, feet - C.h, C.h*.5, C.h, 8); g.fill(); }
  g.globalAlpha = 1;
  if(f.stun > 0) text('\u2605', x, feet - C.h - 4, 18, '#ffe066');
  if(f.hp < f.max){ var bw = Math.max(34, C.h*.5); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x - bw/2, feet - C.h - 10, bw, 5); g.fillStyle = f.k === 'giant' ? '#6fd0ff' : '#e2574c'; g.fillRect(x - bw/2, feet - C.h - 10, bw*Math.max(0, f.hp/f.max), 5); }
}
function drawTower(T, x){
  var n = 't-' + T.k + (T.lv === 3 ? '2' : ''), h = (T.k === 'wall' ? 84 : T.k === 'rune' ? 98 : 104)*(T.lv === 2 ? 1.1 : T.lv === 3 ? 1.2 : 1);
  if(T.flash > 0) g.globalAlpha = .6;
  if(!spr(n, x, BASE + 6 - h/2, h, T.face < 0)){ g.fillStyle = '#8a6a3a'; rr(x - 26, BASE - 80, 52, 86, 6); g.fill(); }
  g.globalAlpha = 1;
  for(var i = 0; i < T.lv; i++) text('\u2605', x - (T.lv - 1)*8 + i*16, BASE + 26, 15, '#ffd84a');
  if(T.k === 'wall' && T.hp < T.max){ g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x - 24, BASE - h - 4, 48, 5); g.fillStyle = '#7ad04a'; g.fillRect(x - 24, BASE - h - 4, 48*Math.max(0, T.hp/T.max), 5); }
}
function button(r, on){ g.fillStyle = on ? 'rgba(36,48,92,.96)' : 'rgba(30,34,52,.92)'; rr(r.x, r.y, r.w, r.h, 12); g.fill(); g.lineWidth = 3; g.strokeStyle = on ? '#ffd84a' : '#59607a'; g.stroke(); }
function drawMenu(){
  var M = S.menu, T = S.pads[M.pad], items = menuItems(M), x = Math.max(160, Math.min(W - 160, PADS[M.pad]));
  g.fillStyle = 'rgba(8,12,30,.55)'; g.fillRect(0, 0, W, H);
  text(T ? TOWERS[T.k].name + '  (level ' + T.lv + ')' : 'Build a defense', x, T ? 164 : 116, 20, '#ffd84a');
  items.forEach(function(it){ var ok = S.gold >= it.cost; button(it, ok);
    if(it.k === 'up'){ sprFit('p-build', it.x + 34, it.y + 46, 56); text('Upgrade', it.x + 100, it.y + 40, 16, '#fff'); coinText(it.cost, it.x + 100, it.y + 66, ok); }
    else if(it.k === 'sell'){ sprFit('coin', it.x + 34, it.y + 46, 44); text('Sell', it.x + 100, it.y + 40, 16, '#fff'); text('+' + Math.round(TOWERS[T.k].cost*.5), it.x + 100, it.y + 66, 16, '#ffd84a'); }
    else { if(!ok) g.globalAlpha = .45; sprFit('t-' + it.k, it.x + it.w/2, it.y + 32, 54); g.globalAlpha = 1; text(TOWERS[it.k].name, it.x + it.w/2, it.y + 70, 11, '#fff'); coinText(it.cost, it.x + it.w/2, it.y + 86, ok); } });
  if(!T) text('Tap anywhere else to close', x, 338, 13, '#c9d4ff');
}
function coinText(n, x, y, ok){ sprFit('coin', x - 20, y - 5, 16); text(n, x + 6, y, 15, ok ? '#ffd84a' : '#ff8a80'); }
function drawBoons(){
  g.fillStyle = 'rgba(8,12,30,.72)'; g.fillRect(0, 0, W, H);
  text('Wave ' + (S.wave + 1) + ' cleared!', W/2, 110, 34, '#ffd84a'); text('Choose a blessing for King Luke', W/2, 150, 20, '#e4ecff');
  BOONS.forEach(function(B, i){ var r = boonRect(i); button(r, true); sprFit(B.icon, r.x + r.w/2, r.y + 62, 92);
    text(B.name, r.x + r.w/2, r.y + 132, 17, '#fff'); text('Level ' + S.lv[B.k] + ' \u2192 ' + (S.lv[B.k] + 1), r.x + r.w/2, r.y + 156, 14, '#ffd84a'); text(B.tip, r.x + r.w/2, r.y + 180, 11, '#c9d4ff'); });
}
function drawHud(){
  g.fillStyle = 'rgba(8,12,30,.72)'; g.fillRect(0, 0, W, 50);
  sprFit('coin', 30, 25, 34) || ell(30, 25, 15, 15, '#ffd84a'); text(S.gold, 54, 34, 26, '#ffd84a', 'left');
  text(S.wave < 0 ? 'Get ready' : 'Battle ' + (S.b + 1) + ': wave ' + (S.wave + 1) + '/' + WAVES.length, 250, 33, 19, '#fff');
  text('THRONE', 560, 31, 15, '#c9d4ff', 'right'); g.fillStyle = '#1a2040'; rr(572, 14, 360, 22, 11); g.fill();
  g.fillStyle = S.hp/S.max < .3 ? '#ff6b5a' : '#5ad07a'; rr(572, 14, Math.max(22, 360*S.hp/S.max), 22, 11); g.fill(); text(Math.ceil(S.hp), 752, 31, 14, '#fff');
  POWERS.forEach(function(P){ var c = S.cd[P.k], ready = c <= 0;
    if(ready){ g.fillStyle = 'rgba(255,216,74,' + (.35 + Math.sin(S.t*6)*.2) + ')'; g.beginPath(); g.arc(P.x, PY, PR + 7, 0, 7); g.fill(); }
    if(!sprFit(P.icon, P.x, PY, PR*2)) ell(P.x, PY, PR, PR, '#3a5a9a');
    if(!ready){ g.fillStyle = 'rgba(8,12,30,.7)'; g.beginPath(); g.moveTo(P.x, PY); g.arc(P.x, PY, PR, -Math.PI/2, -Math.PI/2 + 6.283*c/P.cd); g.closePath(); g.fill(); text(Math.ceil(c), P.x, PY + 8, 22, '#fff'); }
    if(S.lv[P.k] > 1) text('Lv ' + S.lv[P.k], P.x, PY + PR + 14, 12, '#ffd84a'); });
}
function draw(){
  g.save(); if(S.shake > 0) g.translate((Math.random() - .5)*10, (Math.random() - .5)*10);
  drawBg();
  S.pads.forEach(function(T, i){ if(T) drawTower(T, PADS[i]); else if(!S.boon){ g.globalAlpha = .55 + Math.sin(S.t*3 + i)*.2; sprFit('p-build', PADS[i], BASE - 20, 40) || text('+', PADS[i], BASE - 8, 34, '#ffd84a'); g.globalAlpha = 1; } });
  drawLuke();
  S.foes.slice().sort(function(a, b){ return CREATURES[b.k].h - CREATURES[a.k].h; }).forEach(drawFoe);
  S.shots.forEach(function(s){ g.save(); g.translate(s.x, s.y);
    if(s.k === 'axe'){ g.rotate(s.spin); spr('axe', 0, 0, 38) || ell(0, 0, 10, 10, '#c9ced6'); }
    else if(s.k === 'fireball'){ g.rotate(Math.atan2(GROUND - s.sy, s.tx - s.sx) + Math.PI); spr('fireball', 0, 0, 36) || ell(0, 0, 12, 12, '#ff7a1a'); }
    else { g.rotate(s.a || 0); spr(s.k, 0, 0, s.k === 'bolt' ? 16 : 11) || (g.fillStyle = '#dfe3ea', g.fillRect(-12, -2, 24, 4)); }
    g.restore(); });
  S.fx.forEach(function(f){ var p = f.t/f.d;
    if(f.k === 'coin'){ g.globalAlpha = 1 - p; sprFit('coin', f.x - 16, f.y - p*36, 18); text(f.s, f.x + 8, f.y - p*36 + 6, 16, '#ffd84a'); g.globalAlpha = 1; }
    else if(f.k === 'puff') ell(f.x, f.y, 14 + p*26, 14 + p*26, 'rgba(220,235,255,' + (.7 - p*.7) + ')');
    else if(f.k === 'boom'){ ell(f.x, f.y, f.r*p, f.r*p*.6, 'rgba(255,140,30,' + (1 - p) + ')'); ell(f.x, f.y, f.r*p*.6, f.r*p*.36, 'rgba(255,240,150,' + (1 - p) + ')'); }
    else if(f.k === 'zap'){ g.strokeStyle = 'rgba(140,230,255,' + (1 - p) + ')'; g.lineWidth = 4; g.beginPath(); g.moveTo(f.x, f.y); var mx = (f.x + f.x2)/2 + Math.sin(f.x2)*14, my = (f.y + f.y2)/2 - 16; g.lineTo(mx, my); g.lineTo(f.x2, f.y2); g.stroke(); }
    else if(f.k === 'strike'){ g.globalAlpha = 1 - p*p; var i = img.lightning; if(i){ var hh = f.y + 30, ww = Math.min(90, hh*i.width/i.height); g.drawImage(i, f.x - ww/2, 0, ww, hh); } else { g.strokeStyle = '#bfefff'; g.lineWidth = 6; g.beginPath(); g.moveTo(f.x, 0); g.lineTo(f.x, f.y); g.stroke(); } g.globalAlpha = 1; }
    else if(f.k === 'flash'){ g.fillStyle = 'rgba(200,240,255,' + (.5 - p*.5) + ')'; g.fillRect(0, 0, W, H); }
    else if(f.k === 'ring'){ g.strokeStyle = 'rgba(255,230,150,' + (1 - p) + ')'; g.lineWidth = 8; g.beginPath(); g.ellipse(TX, BASE - 60, 60 + p*460, 30 + p*200, 0, 0, 7); g.stroke(); } });
  g.restore();
  drawHud();
  if(S.menu) drawMenu();
  if(S.boon) drawBoons();
  if(S.msgT > 0 && !S.boon){ g.font = 'bold 22px Trebuchet MS, system-ui, sans-serif'; var w = g.measureText(S.msg).width + 40; g.fillStyle = 'rgba(8,12,30,.8)'; rr(W/2 - w/2, 62, w, 36, 18); g.fill(); g.textAlign = 'center'; g.fillStyle = '#ffd84a'; g.fillText(S.msg, W/2, 87); }
}
function loop(ts){
  var dt = Math.min(.05, (ts - last)/1000 || 0); last = ts;
  if(S){ if(running) update(dt); draw(); }
  requestAnimationFrame(loop);
}
window.__luke = {start:start, state:function(){ return S; }, step:function(dt){ update(dt); }, power:usePower, axe:throwAxe};
requestAnimationFrame(loop);
})();

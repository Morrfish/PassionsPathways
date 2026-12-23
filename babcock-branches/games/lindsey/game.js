// Lindsey's Gross-Out Clinic: keep the patient asleep and clean up the gross stuff.
// Art is drawn in code unless a matching picture exists in sprites/ (see SPRITES).
(function(){
'use strict';
var cv = document.getElementById('c'), g = cv.getContext('2d'), W = 960, H = 560;
var SPRITES = ['bg','lindsey','lindsey-happy','lindsey-gross','cyst','cyst-mid','pop','healed','pimple','splinter','slime','bug','wart','mask','patient-0','patient-1','patient-2','patient-3'];
var img = {};
SPRITES.forEach(function(n){ var i = new Image(); i.onload = function(){ img[n] = i; }; i.src = 'sprites/' + n + '.webp'; });
var PARTS = [
  {name:'a back',     skin:'#f0c39a', shade:'#dba77c'},
  {name:'a foot',     skin:'#e8b48a', shade:'#cf956a'},
  {name:'an arm',     skin:'#c98a5e', shade:'#ad7046'},
  {name:'a shoulder', skin:'#8d5a3c', shade:'#74462c'},
  {name:'a big toe',  skin:'#f3cfb0', shade:'#deb08c'},
  {name:'a neck',     skin:'#d9a273', shade:'#be8556'}
];
var SAY_GOOD = ['Ooooh, that was a juicy one!', 'So gross. I love it.', 'Nice and clean!', 'Got it!', 'That one had been cooking a while.', 'Pop goes the cyst!'];
var SAY_WAKE = ['Uh oh, they are waking up!', 'More sleepy gas, quick!'];
var SHIFTS = [4,5,5,6,6,7,7,8,8,10], PATIENTS = 4, AREA = {x:250, y:118, w:470, h:400};
var MASK = {x:848, y:430, r:62};
var S = null, running = false, last = 0, ptr = {down:false, x:0, y:0, item:null};

var AC = null;
function beep(f, d, type, vol, slide){
  try{
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    var o = AC.createOscillator(), a = AC.createGain();
    o.type = type || 'sine'; o.frequency.value = f; if(slide) o.frequency.exponentialRampToValueAtTime(slide, AC.currentTime + d);
    a.gain.value = vol || .05; a.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d);
    o.connect(a); a.connect(AC.destination); o.start(); o.stop(AC.currentTime + d);
  }catch(e){}
}
function squish(){ beep(260, .18, 'sawtooth', .06, 60); }
function rnd(a, b){ return a + Math.random()*(b - a); }

var unlocked = 1; try{ unlocked = Math.max(1, Math.min(SHIFTS.length, +localStorage.getItem('lindsey-shift') || 1)); }catch(e){}
function start(sh){
  sh = typeof sh === 'number' ? sh : 0; PATIENTS = SHIFTS[sh];
  S = {sh:sh, n:0, score:0, hearts:3, combo:0, comboT:0, fx:[], t:0, say:'Shift ' + (sh + 1) + '. Next patient, please!', sayT:3, mood:'', moodT:0, p:null, wait:.8, over:false, popped:0};
  running = true; show(null);
}
function newPatient(){
  var n = S.n, e = n + S.sh*.8, count = Math.min(10, 3 + Math.round(e)), kinds = ['cyst','pimple','cyst','splinter','slime','bug'];
  var allowed = e < 1 ? ['cyst','pimple'] : e < 2 ? ['cyst','pimple','splinter'] : e < 4 ? ['cyst','pimple','splinter','slime'] : kinds;
  var items = [], tries = 0;
  while(items.length < count && tries++ < 400){
    var k = allowed[Math.random()*allowed.length|0], r = k === 'cyst' ? rnd(30, 46) : k === 'slime' ? 44 : k === 'pimple' ? 18 : 24;
    var x = rnd(AREA.x + 60, AREA.x + AREA.w - 60), y = rnd(AREA.y + 60, AREA.y + AREA.h - 60);
    if(x > AREA.x + AREA.w - 190 && y < AREA.y + 170) continue;      // keep the patient's face clear
    if(items.some(function(o){ return Math.hypot(o.x - x, o.y - y) < o.r + r + 16; })) continue;
    items.push({k:k, x:x, y:y, r:r, p:0, taps:0, a:rnd(0, 6.28), vx:rnd(-30, 30), vy:rnd(-30, 30), dx:0, dy:0, wob:rnd(0, 6), wart:Math.random() < .5});
  }
  S.p = {part:PARTS[(n + (S.t*7|0)) % PARTS.length], items:items, sleep:1, drain:Math.min(.125, .045 + e*.006), wake:0, hairs:[]};
  for(var i = 0; i < 26; i++) S.p.hairs.push({x:rnd(AREA.x + 20, AREA.x + AREA.w - 20), y:rnd(AREA.y + 20, AREA.y + AREA.h - 20), a:rnd(-.6, .6)});
  speak('Patient ' + (n + 1) + ' has ' + S.p.part.name + ' problem. Eww!', 3);
}
function speak(s, t, mood){ S.say = s; S.sayT = t || 2.2; if(mood){ S.mood = mood; S.moodT = t || 1.5; } }
function splat(x, y, n, cols, big){
  for(var i = 0; i < n; i++){ var a = rnd(0, 6.28), v = rnd(60, big ? 420 : 240); S.fx.push({k:'drop', x:x, y:y, vx:Math.cos(a)*v, vy:Math.sin(a)*v - 80, t:0, d:rnd(.5, 1), r:rnd(3, big ? 11 : 7), c:cols[Math.random()*cols.length|0]}); }
  S.fx.push({k:'ring', x:x, y:y, t:0, d:.35, r:big ? 90 : 50});
}
function done(it, pts){
  it.gone = true; S.popped++;
  if(it.k === 'cyst' || it.k === 'pimple'){ var hh = it.k === 'cyst' ? it.r*3.4 : it.r*3.6; S.fx.push({k:'spr', n:'healed', x:it.x, y:it.y, t:0, d:1.8, h:hh*.62}); S.fx.push({k:'spr', n:'pop', x:it.x, y:it.y - hh*.18, t:0, d:.45, h:hh}); }
  S.combo = S.comboT > 0 ? Math.min(5, S.combo + 1) : 1; S.comboT = 2.2;
  var got = pts*S.combo; S.score += got;
  S.fx.push({k:'txt', x:it.x, y:it.y - 20, t:0, d:1, s:'+' + got + (S.combo > 1 ? '  x' + S.combo : '')});
  if(Math.random() < .5) speak(SAY_GOOD[Math.random()*SAY_GOOD.length|0], 1.8, 'happy');
  if(S.p.items.every(function(o){ return o.gone; })){
    S.score += 50 + Math.round(S.p.sleep*50); S.n++; S.p.finished = true; S.wait = 1.6;
    speak('All cleaned up! Sweet dreams.', 1.6, 'happy'); beep(660, .12, 'triangle', .07); setTimeout(function(){ beep(990, .25, 'triangle', .07); }, 130);
  }
}
function update(dt){
  S.t += dt; if(S.sayT > 0) S.sayT -= dt; if(S.moodT > 0) S.moodT -= dt; if(S.comboT > 0) S.comboT -= dt;
  S.fx.forEach(function(f){ f.t += dt; if(f.k === 'drop'){ f.x += f.vx*dt; f.y += f.vy*dt; f.vy += 700*dt; } });
  S.fx = S.fx.filter(function(f){ return f.t < f.d; });
  if(!S.p || S.p.finished){
    S.wait -= dt;
    if(S.wait <= 0){ if(S.n >= PATIENTS) return finish(true); newPatient(); }
    return;
  }
  var P = S.p;
  P.sleep -= P.drain*dt;
  if(P.sleep < .28 && S.sayT <= 0) speak(SAY_WAKE[Math.random()*2|0], 1.5, 'gross');
  if(P.sleep <= 0){
    S.hearts--; P.sleep = .6; P.wake = 1; S.combo = 0; speak('OW! They woke up!', 2, 'gross'); beep(500, .5, 'sawtooth', .08, 120);
    if(S.hearts <= 0) return finish(false);
  }
  if(P.wake > 0) P.wake -= dt;
  P.items.forEach(function(it){
    if(it.gone) return; it.wob += dt*3;
    if(it.k === 'bug'){ it.x += it.vx*dt; it.y += it.vy*dt; it.a = Math.atan2(it.vy, it.vx);
      if(it.x < AREA.x + 30 || it.x > AREA.x + AREA.w - 30) it.vx *= -1; if(it.y < AREA.y + 30 || it.y > AREA.y + AREA.h - 30) it.vy *= -1;
      if(Math.random() < dt*.8){ it.vx = rnd(-55, 55); it.vy = rnd(-55, 55); } }
    if(it.k === 'cyst'){
      if(ptr.down && ptr.item === it){ it.p += dt/1.15; if(Math.random() < dt*10) beep(120 + it.p*200, .05, 'sine', .03);
        if(it.p >= 1){ splat(it.x, it.y, 34, ['#e9e27a','#c9d65a','#f4f0b0','#b8c94a'], true); squish(); beep(90, .3, 'square', .05); ptr.item = null; done(it, 30); } }
      else if(it.p > 0) it.p = Math.max(0, it.p - dt*.6);
    }
  });
}
function finish(won){
  S.over = true; running = false;
  var stars = won ? (S.hearts === 3 ? 3 : S.hearts === 2 ? 2 : 1) : 0, sh = S.sh, more = sh + 1 < SHIFTS.length;
  if(won && sh + 2 > unlocked){ unlocked = Math.min(SHIFTS.length, sh + 2); try{ localStorage.setItem('lindsey-shift', unlocked); }catch(e){} }
  document.getElementById('endT').textContent = won ? (more ? 'Shift ' + (sh + 1) + ' complete!' : 'Every shift complete!') : 'The patients all woke up!';
  document.getElementById('endP').textContent = (won ? '\u2B50'.repeat(stars) + '  ' : '') + 'Score: ' + S.score + '. Lindsey cleaned up ' + S.popped + ' gross things.' + (won ? (more ? ' The next shift is busier and grosser.' : ' Lindsey is the cleanest nurse in town!') : ' Keep tapping the gas mask so they stay asleep.');
  var b = document.getElementById('endA'); b.textContent = won ? (more ? 'Next shift' : 'Play again') : 'Try again';
  b.onclick = function(){ start(won ? (more ? sh + 1 : 0) : sh); };
  show('end'); beep(won ? 880 : 110, .5, won ? 'triangle' : 'sawtooth', .07);
}
function show(id){ ['title','end'].forEach(function(k){ document.getElementById(k).classList.toggle('on', k === id); }); }
function menu(){
  var box = document.getElementById('shifts'); box.innerHTML = '';
  SHIFTS.forEach(function(c, i){
    var b = document.createElement('button'), open = i < unlocked; b.className = 'lv' + (open ? (i < unlocked - 1 ? ' done' : ' now') : ' lock');
    b.textContent = open ? (i + 1) : '\uD83D\uDD12'; b.disabled = !open; b.setAttribute('aria-label', 'Shift ' + (i + 1));
    b.onclick = function(){ start(i); }; box.appendChild(b);
  });
  show('title');
}
document.getElementById('endB').onclick = menu;
menu();


// ---------- input ----------
function pos(e){ var r = cv.getBoundingClientRect();
  if(document.documentElement.classList.contains('turn')) return {x:(e.clientY - r.top)*W/r.height, y:(r.right - e.clientX)*H/r.width};   // game is turned sideways
  return {x:(e.clientX - r.left)*W/r.width, y:(e.clientY - r.top)*H/r.height}; }
function hit(x, y){ var P = S.p, best = null; if(!P) return null;
  P.items.forEach(function(it){ if(it.gone) return; var d = Math.hypot(it.x - x, it.y - y); if(d < it.r + 16 && (!best || d < best.d)) best = {it:it, d:d}; });
  return best && best.it; }
cv.addEventListener('pointerdown', function(e){
  if(!S || S.over || !running) return; e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(_){}
  var p = pos(e); ptr.down = true; ptr.x = p.x; ptr.y = p.y; ptr.item = null;
  if(Math.hypot(p.x - MASK.x, p.y - MASK.y) < MASK.r + 14){ gas(); return; }
  var it = hit(p.x, p.y); if(!it || S.p.finished) return;
  ptr.item = it;
  if(it.k === 'pimple'){ it.taps++; splat(it.x, it.y, 5, ['#fff6c9','#f1e58b'], false); beep(500 + it.taps*120, .06, 'square', .04); if(it.taps >= 3){ squish(); done(it, 15); } }
  if(it.k === 'bug'){ splat(it.x, it.y, 10, ['#3d5a2a','#7a9a3a'], false); beep(800, .08, 'square', .05); done(it, 25); }
});
cv.addEventListener('pointermove', function(e){
  if(!S || !ptr.down) return; var p = pos(e), dx = p.x - ptr.x, dy = p.y - ptr.y, it = ptr.item; ptr.x = p.x; ptr.y = p.y;
  if(!it || it.gone) { var h = S.p && !S.p.finished && hit(p.x, p.y); if(h && h.k === 'slime') it = ptr.item = h; else return; }
  if(it.k === 'splinter'){ it.dx += dx; it.dy += dy; if(Math.hypot(it.dx, it.dy) > 70){ splat(it.x, it.y, 6, ['#c0392b','#e2574c'], false); beep(700, .12, 'triangle', .05, 1200); done(it, 20); } }
  if(it.k === 'slime'){ if(Math.hypot(p.x - it.x, p.y - it.y) < it.r + 30){ it.p += Math.hypot(dx, dy)/650; if(Math.random() < .2) beep(200 + Math.random()*80, .04, 'sawtooth', .02); if(it.p >= 1){ splat(it.x, it.y, 14, ['#7ad04a','#a7e06a'], false); squish(); done(it, 20); } } }
  if(it.k === 'cyst' && Math.hypot(p.x - it.x, p.y - it.y) > it.r + 30) ptr.item = null;
});
function gas(){ if(S && running && !S.over && S.p && !S.p.finished){ S.p.sleep = Math.min(1, S.p.sleep + .16); beep(300, .2, 'sine', .05, 200); S.fx.push({k:'zzz', x:MASK.x, y:MASK.y - 60, t:0, d:.9}); } }
// keyboard (and controller buttons, which press these keys): G or Space puffs the sleepy gas, Esc goes back to the shift list
addEventListener('keydown', function(e){
  if(!S || S.over || !running || e.repeat) return;
  if(e.code === 'KeyG' || e.code === 'Space'){ e.preventDefault(); gas(); }
  else if(e.code === 'Escape'){ running = false; S.over = true; ptr.down = false; ptr.item = null; menu(); }
});
function up(){ ptr.down = false; var it = ptr.item; if(it && it.k === 'splinter' && !it.gone){ it.dx = it.dy = 0; } ptr.item = null; }
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

// ---------- drawing ----------
function rr(x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function ell(x, y, a, b, c){ g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); }
function spr(n, x, y, h){ var i = img[n]; if(!i) return false; var w = h*i.width/i.height; g.drawImage(i, x - w/2, y - h/2, w, h); return true; }
function drawBg(){
  if(img.bg){ g.drawImage(img.bg, 0, 0, W, H); return; }
  g.fillStyle = '#bfe8e2'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#a9dcd4'; for(var x = 0; x < W; x += 60) for(var y = (x/60 % 2)*60; y < H; y += 120) g.fillRect(x, y, 60, 60);
  g.fillStyle = '#7fb8b0'; g.fillRect(0, H - 34, W, 34);
}
function drawLindsey(){
  var mood = S.moodT > 0 ? S.mood : '', x = 118, y = 400, bob = Math.sin(S.t*2.5)*2;
  if(spr(mood && img['lindsey-' + mood] ? 'lindsey-' + mood : 'lindsey', 132, 392, 262)) return;
  y += bob;
  g.fillStyle = '#2a9d8f'; rr(x - 52, y - 60, 104, 220, 28); g.fill(); g.lineWidth = 3; g.strokeStyle = '#1b5e57'; g.stroke();          // scrubs
  g.fillStyle = '#23867a'; g.beginPath(); g.moveTo(x - 20, y - 60); g.lineTo(x, y - 26); g.lineTo(x + 20, y - 60); g.fill();            // v-neck
  g.fillStyle = '#f0c39a'; g.beginPath(); g.moveTo(x - 14, y - 60); g.lineTo(x, y - 36); g.lineTo(x + 14, y - 60); g.fill();
  g.fillStyle = '#fff'; rr(x + 14, y - 20, 26, 20, 3); g.fill(); g.fillStyle = '#2a9d8f'; g.fillRect(x + 18, y - 14, 18, 3);              // badge
  g.fillStyle = '#7a4a22'; rr(x - 50, y - 150, 100, 110, 40); g.fill();                                                                  // hair
  ell(x, y - 104, 40, 44, '#f0c39a'); g.stroke();
  g.fillStyle = '#3aa7c9'; g.beginPath(); g.arc(x, y - 116, 42, Math.PI*1.02, Math.PI*1.98); g.closePath(); g.fill(); g.stroke();        // scrub cap
  ell(x - 14, y - 106, 5, mood === 'gross' ? 7 : 5, '#2a1c12'); ell(x + 14, y - 106, 5, mood === 'gross' ? 7 : 5, '#2a1c12');
  g.strokeStyle = '#2a1c12'; g.lineWidth = 3; g.beginPath();
  if(mood === 'happy') g.arc(x, y - 92, 14, .15, Math.PI - .15); else if(mood === 'gross') g.ellipse(x, y - 84, 8, 10, 0, 0, 7); else g.arc(x, y - 94, 10, .2, Math.PI - .2);
  g.stroke();
  g.strokeStyle = '#2a9d8f'; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 44, y - 30); g.lineTo(x + 74, y + 10 - (mood === 'happy' ? 50 : 0)); g.stroke();
  ell(x + 76, y + 14 - (mood === 'happy' ? 54 : 0), 13, 13, '#8fd3f4');                                                                  // glove
}
function drawItem(it){
  var x = it.x, y = it.y, r = it.r;
  if(it.k === 'cyst'){
    var s = 1 + it.p*.45 + Math.sin(it.wob)*.02, sh = it.p > 0 ? Math.sin(S.t*60)*it.p*3 : 0;
    if(spr(it.p < .5 && img['cyst-mid'] ? 'cyst-mid' : 'cyst', x + sh, y, r*2.6*s)) return;
    ell(x + sh, y, r*1.25*s, r*1.2*s, 'rgba(214,90,90,.45)'); ell(x + sh, y, r*s, r*.95*s, '#e59a8a');
    ell(x + sh, y, r*.62*s, r*.58*s, 'rgb(' + (240 - it.p*10|0) + ',' + (226 - it.p*40|0) + ',' + (140 - it.p*60|0) + ')');
    ell(x + sh - r*.25, y - r*.3, r*.16, r*.11, 'rgba(255,255,255,.7)');
  } else if(it.k === 'pimple'){
    if(spr('pimple', x, y, r*3.2)) return;
    ell(x, y, r*1.3, r*1.3, 'rgba(214,80,80,.5)'); ell(x, y, r*(1 - it.taps*.15), r*(1 - it.taps*.15), '#e2675a'); ell(x, y, r*.42, r*.42, '#fff6c9');
  } else if(it.k === 'splinter'){
    g.save(); g.translate(x + it.dx*.5, y + it.dy*.5); g.rotate(it.a);
    if(!spr('splinter', 0, 0, 20)){ ell(0, 0, 14, 9, 'rgba(214,80,80,.5)'); g.fillStyle = '#6b4a2a'; g.beginPath(); g.moveTo(-26, -3); g.lineTo(24, 0); g.lineTo(-26, 3); g.closePath(); g.fill(); }
    g.restore();
  } else if(it.k === 'slime'){
    g.globalAlpha = 1 - it.p*.85;
    if(!spr('slime', x, y, r*2.2)){ ell(x, y, r, r*.72, '#7ad04a'); ell(x - r*.5, y + r*.4, r*.4, r*.3, '#7ad04a'); ell(x + r*.55, y - r*.35, r*.35, r*.28, '#7ad04a'); ell(x - r*.2, y - r*.2, r*.3, r*.16, 'rgba(255,255,255,.45)'); }
    g.globalAlpha = 1;
  } else if(it.k === 'bug'){
    g.save(); g.translate(x, y); g.rotate(Math.sin(S.t*9 + it.wob)*.12);
    if(!spr(it.wart && img.wart ? 'wart' : 'bug', 0, 0, r*2.5)){ g.strokeStyle = '#2a1c12'; g.lineWidth = 2; for(var i = -1; i <= 1; i++){ var w = Math.sin(S.t*24 + i)*4; g.beginPath(); g.moveTo(i*7, -8); g.lineTo(i*9 + w, -18); g.moveTo(i*7, 8); g.lineTo(i*9 - w, 18); g.stroke(); } ell(0, 0, 15, 10, '#4a3a2a'); ell(13, 0, 6, 6, '#2a1c12'); }
    g.restore();
  }
}
function draw(){
  drawBg(); var P = S.p;
  // patient
  if(P){
    var wig = P.wake > 0 ? Math.sin(S.t*50)*6 : 0;
    g.save(); g.translate(wig, 0);
    g.fillStyle = '#e9f4f2'; rr(AREA.x - 22, AREA.y - 22, AREA.w + 44, AREA.h + 44, 30); g.fill();                    // sheet
    g.fillStyle = P.part.skin; rr(AREA.x, AREA.y, AREA.w, AREA.h, 60); g.fill(); g.lineWidth = 4; g.strokeStyle = P.part.shade; g.stroke();
    g.strokeStyle = P.part.shade; g.lineWidth = 2; P.hairs.forEach(function(h){ g.beginPath(); g.moveTo(h.x, h.y); g.lineTo(h.x + Math.sin(h.a)*9, h.y - 9); g.stroke(); });
    P.items.forEach(function(it){ if(!it.gone) drawItem(it); });
    var pn = 'patient-' + (S.n % 4);                                                                                  // who is on the table
    if(img[pn]){ var px = AREA.x + AREA.w - 76, py = AREA.y + 70; g.fillStyle = '#e9f4f2'; g.beginPath(); g.arc(px, py, 84, 0, 7); g.fill(); spr(pn, px, py + (P.wake > 0 ? 0 : Math.sin(S.t*1.6)*3), 150); }
    g.restore();
    if(P.finished){ g.fillStyle = 'rgba(255,255,255,.75)'; g.font = 'bold 54px Trebuchet MS, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('ALL CLEAN!', AREA.x + AREA.w/2, AREA.y + AREA.h/2); }
  }
  S.fx.forEach(function(f){ var p = f.t/f.d;
    if(f.k === 'drop') ell(f.x, f.y, f.r, f.r, f.c);
    else if(f.k === 'ring'){ g.strokeStyle = 'rgba(255,255,255,' + (1 - p) + ')'; g.lineWidth = 6; g.beginPath(); g.arc(f.x, f.y, f.r*p, 0, 7); g.stroke(); }
    else if(f.k === 'txt'){ g.fillStyle = 'rgba(20,80,70,' + (1 - p) + ')'; g.font = 'bold 26px Trebuchet MS, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(f.s, f.x, f.y - p*40); }
    else if(f.k === 'spr'){ g.globalAlpha = f.n === 'healed' ? Math.min(1, (1 - p)*3) : 1; spr(f.n, f.x, f.y, f.h); g.globalAlpha = 1; }
    else if(f.k === 'zzz'){ g.fillStyle = 'rgba(58,110,201,' + (1 - p) + ')'; g.font = 'bold 30px Trebuchet MS, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('Zzz', f.x + p*20, f.y - p*50); } });
  drawLindsey();
  // speech bubble
  if(S.sayT > 0){ g.font = 'bold 17px Trebuchet MS, system-ui, sans-serif'; g.textAlign = 'left'; var words = S.say.split(' '), lines = [''], i;
    for(i = 0; i < words.length; i++){ var t = lines[lines.length - 1] + words[i] + ' '; if(g.measureText(t).width > 190 && lines[lines.length - 1]) lines.push(words[i] + ' '); else lines[lines.length - 1] = t; }
    var bh = 22 + lines.length*21; g.fillStyle = '#fff'; rr(14, 108, 214, bh, 14); g.fill(); g.beginPath(); g.moveTo(90, 108 + bh); g.lineTo(104, 108 + bh + 18); g.lineTo(120, 108 + bh); g.fill();
    g.fillStyle = '#12403a'; lines.forEach(function(l, j){ g.fillText(l, 26, 134 + j*21); }); }
  // top bar
  g.fillStyle = 'rgba(16,48,44,.9)'; g.fillRect(0, 0, W, 92);
  g.fillStyle = '#7fe3d4'; g.font = 'bold 15px Trebuchet MS, system-ui, sans-serif'; g.textAlign = 'left'; g.fillText('SCORE', 20, 30); g.fillText('PATIENT', 250, 30); g.fillText('WAKE-UPS LEFT', 480, 30);
  g.fillStyle = '#fff'; g.font = 'bold 36px Trebuchet MS, system-ui, sans-serif'; g.fillText(S.score, 20, 70); g.fillText(Math.min(PATIENTS, S.n + 1) + ' / ' + PATIENTS, 250, 70);
  for(var h = 0; h < 3; h++){ g.fillStyle = h < S.hearts ? '#ff6b7a' : 'rgba(255,255,255,.2)'; var hx = 496 + h*44, hy = 56; g.beginPath(); g.moveTo(hx, hy + 14); g.bezierCurveTo(hx - 26, hy - 6, hx - 10, hy - 24, hx, hy - 8); g.bezierCurveTo(hx + 10, hy - 24, hx + 26, hy - 6, hx, hy + 14); g.fill(); }
  if(S.comboT > 0 && S.combo > 1){ g.fillStyle = '#ffd84a'; g.font = 'bold 30px Trebuchet MS, system-ui, sans-serif'; g.fillText('COMBO x' + S.combo, 700, 60); }
  // sleep meter + gas mask
  var sl = P ? Math.max(0, P.sleep) : 1, low = sl < .28;
  g.fillStyle = 'rgba(16,48,44,.85)'; rr(770, 104, 170, 440, 20); g.fill();
  g.fillStyle = '#7fe3d4'; g.font = 'bold 16px Trebuchet MS, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('SLEEP METER', 855, 132);
  g.fillStyle = '#0b2421'; rr(828, 146, 54, 200, 14); g.fill();
  g.fillStyle = low ? (Math.sin(S.t*14) > 0 ? '#ff6b7a' : '#ffb0b8') : '#6fa8ff'; var mh = 192*sl; rr(832, 150 + 192 - mh, 46, Math.max(8, mh), 10); g.fill();
  g.fillStyle = '#fff'; g.font = 'bold 20px Trebuchet MS, system-ui, sans-serif'; g.fillText(low ? 'WAKING!' : 'Zzz', 855, 250);
  var pr = MASK.r + (low ? Math.sin(S.t*14)*5 : 0);
  ell(MASK.x, MASK.y, pr, pr, low ? '#ff6b7a' : '#3a6ec9'); ell(MASK.x, MASK.y, pr - 8, pr - 8, low ? '#ff8f9b' : '#5b8fe6');
  if(!spr('mask', MASK.x, MASK.y - 2, 100)){ g.fillStyle = '#e9f4f2'; g.beginPath(); g.moveTo(MASK.x - 26, MASK.y - 22); g.quadraticCurveTo(MASK.x, MASK.y - 36, MASK.x + 26, MASK.y - 22); g.lineTo(MASK.x + 18, MASK.y + 14); g.quadraticCurveTo(MASK.x, MASK.y + 26, MASK.x - 18, MASK.y + 14); g.closePath(); g.fill(); g.fillStyle = '#9fb8b4'; rr(MASK.x - 7, MASK.y + 14, 14, 16, 4); g.fill(); }
  g.fillStyle = '#fff'; g.font = 'bold 15px Trebuchet MS, system-ui, sans-serif'; g.fillText('TAP FOR SLEEPY GAS', 855, 524);
}
function loop(ts){ var dt = Math.min(.05, (ts - last)/1000 || 0); last = ts; if(S){ if(running) update(dt); draw(); } requestAnimationFrame(loop); }
window.__lindsey = {start:start, state:function(){ return S; }, step:function(dt){ update(dt); }};
requestAnimationFrame(loop);
})();

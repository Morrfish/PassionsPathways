// Erica: Hometown Hero - inside Uncle Courtnee's Game Shop: five quick games at his cabinets and tables.
// Every game is drawn on one square canvas (400 x 400 inside), so it fits a tall phone, a wide phone and a desktop the same way.
// Touch: tap or drag on the game. Keyboard: arrows or W A S D, Space or Enter. Controller: stick or d-pad, A (and X / B in the music game), Start to quit.
(function(){
'use strict';
var E = window.E, W = E.world, $ = E.$, ui = E.ui, tone = E.tone, noise = E.noise;
var A = E.arcade = {};
var S = 400, cv = $('arcv'), c = cv.getContext('2d'), state = 'off', game = null, raf = 0, last = 0;
var FACES = ['erica', 'gideon', 'claire', 'caleb', 'corbin', 'courtnee'], img = {};
function face(id){ if(!img[id]){ img[id] = new Image(); img[id].src = 'sprites/face/' + id + '-happy.webp'; } return img[id]; }
function snd(fn){ E.snd(fn); }
var SFX = {
  hit:function(){ tone(660, .07, 'square', .1, 990); }, good:function(){ tone(784, .09, 'triangle', .16); tone(1175, .14, 'triangle', .14, 0, .08); }, bad:function(){ tone(200, .2, 'sawtooth', .1, 110); },
  tick:function(){ tone(900, .03, 'square', .06); }, flip:function(){ noise(.05, .15, 3000); tone(520, .05, 'triangle', .1); }, roll:function(){ for(var i = 0; i < 6; i++) noise(.035, .2, 2200, i*.07); },
  step:function(){ tone(440, .05, 'triangle', .12, 560); }, pop:function(){ tone(300, .06, 'sine', .2, 800); }, win:function(){ [523, 659, 784, 1047, 1319].forEach(function(f, i){ tone(f, .2, 'square', .09, 0, i*.11); tone(f/2, .2, 'triangle', .12, 0, i*.11); }); },
  lose:function(){ [392, 330, 262, 196].forEach(function(f, i){ tone(f, .3, 'triangle', .14, 0, i*.18); }); }, gold:function(){ [988, 1319, 1568].forEach(function(f, i){ tone(f, .1, 'sine', .15, 0, i*.06); }); }
};
function sfx(n){ snd(SFX[n]); }
function rnd(a, b){ return a + Math.random()*(b - a); }
function txt(s, x, y, size, col, align, bold){ c.font = (bold === 0 ? '' : 'bold ') + size + 'px system-ui, sans-serif'; c.textAlign = align || 'center'; c.textBaseline = 'middle'; c.fillStyle = col || '#fff'; c.fillText(s, x, y); }
function rr(x, y, w, h, r, fill, stroke, lw){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); if(fill){ c.fillStyle = fill; c.fill(); } if(stroke){ c.strokeStyle = stroke; c.lineWidth = lw || 2; c.stroke(); } }
function circ(x, y, r, fill){ c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); }
function drawFace(id, x, y, r){ var im = face(id); c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.closePath(); c.fillStyle = '#e9dcc4'; c.fill(); c.clip(); if(im.complete && im.naturalWidth){ var k = Math.max(2*r/im.naturalWidth, 2*r/im.naturalHeight)*1.05; c.drawImage(im, x - im.naturalWidth*k/2, y - r - im.naturalHeight*k*.02, im.naturalWidth*k, im.naturalHeight*k); } c.restore(); c.beginPath(); c.arc(x, y, r, 0, 7); c.strokeStyle = '#fff'; c.lineWidth = Math.max(1.5, r*.09); c.stroke(); }

// ---------- input for the games ----------
var I = {ax:0, ay:0, L:0, R:0, U:0, D:0, A:0, B:0, X:0, hold:0, px:0, py:0, down:0, tap:0, quit:0};
var keys = {}, kEdge = {}, padS = {ax:0, ay:0, a:0}, padE = {}, tapQ = false, rep = {d:'', t:0};
function onKey(e){ if(state !== 'play') return; var k = e.code; if(e.type === 'keydown'){ if(!keys[k]) kEdge[k] = 1; keys[k] = 1; } else keys[k] = 0; if(/^(Arrow|Space|Enter|Escape|Key[WASDJKLEP])/.test(k)){ e.preventDefault(); e.stopPropagation(); } if(k === 'Escape' && e.type === 'keydown') I.quit = 1; }
window.addEventListener('keydown', onKey, true); window.addEventListener('keyup', onKey, true);
function pos(e){ var r = cv.getBoundingClientRect(); I.px = (e.clientX - r.left)/r.width*S; I.py = (e.clientY - r.top)/r.height*S; }
cv.addEventListener('pointerdown', function(e){ if(state !== 'play') return; e.preventDefault(); pos(e); I.down = 1; tapQ = true; try{ cv.setPointerCapture(e.pointerId); }catch(x){} });
cv.addEventListener('pointermove', function(e){ if(state !== 'play') return; if(I.down || e.pointerType === 'mouse') pos(e); });
cv.addEventListener('pointerup', function(){ I.down = 0; }); cv.addEventListener('pointercancel', function(){ I.down = 0; });
function rawPad(p){ padS.ax = p.ax; padS.ay = p.ay; padS.a = p.a; if(p.aE) padE.A = 1; if(p.bE) padE.B = 1; if(p.xE) padE.X = 1; if(p.startE) I.quit = 1; }
function readInput(dt){
  var kx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0), ky = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
  I.ax = kx || padS.ax; I.ay = ky || padS.ay; I.hold = keys.Space || keys.Enter || padS.a ? 1 : 0;
  I.A = kEdge.Space || kEdge.Enter || kEdge.KeyK || padE.A ? 1 : 0; I.B = kEdge.KeyL || padE.B ? 1 : 0; I.X = kEdge.KeyJ || padE.X ? 1 : 0;
  // one step per push for moving a pointer around a grid, repeating when held
  var d = Math.abs(I.ax) > .5 ? (I.ax > 0 ? 'R' : 'L') : Math.abs(I.ay) > .5 ? (I.ay > 0 ? 'D' : 'U') : ''; I.L = I.R = I.U = I.D = 0;
  if(d){ rep.t -= dt; if(rep.d !== d || rep.t <= 0){ rep.t = rep.d === d ? .14 : .3; rep.d = d; I[d] = 1; } } else rep.d = '';
  if(kEdge.ArrowLeft || kEdge.KeyA) I.L = 1; if(kEdge.ArrowRight || kEdge.KeyD) I.R = 1; if(kEdge.ArrowUp || kEdge.KeyW) I.U = 1; if(kEdge.ArrowDown || kEdge.KeyS) I.D = 1;
  I.tap = tapQ ? 1 : 0; tapQ = false; kEdge = {}; padE = {};
}

// ---------- the five games ----------
// each: id, n (name), tag (what kind of machine), how, goal (score to beat Uncle Courtnee), init(), step(dt), draw(); it sets g.over = true and g.win when done
function hud(g, left){ rr(0, 0, S, 30, 0, 'rgba(0,0,0,.55)'); txt('Score ' + g.score, 8, 16, 15, '#ffd23a', 'left'); txt(left, S - 8, 16, 15, '#fff', 'right'); }
var GAMES = [
// 1. catch the buckeyes
{id:'catch', n:'Buckeye Basket', tag:'Catch game', goal:40, how:'Move the basket to catch the buckeyes. Gold ones count five. Dodge the pine cones!', keys:'Drag, or \u2190 \u2192, or the stick',
  init:function(g){ g.x = 200; g.tx = null; g.items = []; g.t = 60; g.lives = 3; g.spawn = .6; g.flash = 0; g.pops = []; },
  step:function(g, dt){
    g.t -= dt; var prog = 1 - g.t/60, i, o;
    if(I.down) g.tx = I.px; if(I.ax) g.tx = null; if(g.tx !== null){ var d = g.tx - g.x; g.x += E.clamp(d, -520*dt, 520*dt); } g.x = E.clamp(g.x + I.ax*340*dt, 34, S - 34);
    g.spawn -= dt; if(g.spawn <= 0){ g.spawn = rnd(.75, 1) - prog*.5; var r = Math.random(); g.items.push({x:rnd(24, S - 24), y:20, k:r < .12 ? 'gold' : r < .3 + prog*.12 ? 'cone' : 'nut', v:rnd(120, 150) + prog*130, a:rnd(0, 6)}); }
    for(i = g.items.length - 1; i >= 0; i--){ o = g.items[i]; o.y += o.v*dt; o.a += dt*3;
      if(o.y > 332 && o.y < 362 && Math.abs(o.x - g.x) < 38){ g.items.splice(i, 1); if(o.k === 'cone'){ g.lives--; g.flash = .4; sfx('bad'); } else { var p = o.k === 'gold' ? 5 : 1; g.score += p; sfx(p > 1 ? 'gold' : 'pop'); g.pops.push({x:o.x, y:330, s:'+' + p, t:.6}); } }
      else if(o.y > S + 20) g.items.splice(i, 1); }
    g.pops.forEach(function(p){ p.t -= dt; p.y -= 40*dt; }); g.pops = g.pops.filter(function(p){ return p.t > 0; }); if(g.flash > 0) g.flash -= dt;
    if(g.t <= 0 || g.lives <= 0){ g.over = true; g.win = g.score >= this.goal; }
  },
  draw:function(g){
    var gr = c.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, '#8fd0f5'); gr.addColorStop(1, '#d9f0c8'); c.fillStyle = gr; c.fillRect(0, 0, S, S);
    c.fillStyle = '#5a9a3a'; c.fillRect(0, 372, S, 28); c.fillStyle = '#3f7a2c'; for(var i = 0; i < 9; i++){ c.beginPath(); c.arc(i*50 + 10, 30, 46, 0, 7); c.fill(); }
    g.items.forEach(function(o){ c.save(); c.translate(o.x, o.y); c.rotate(o.a*.4);
      if(o.k === 'cone'){ c.fillStyle = '#6a4a30'; c.beginPath(); c.moveTo(0, -15); c.lineTo(11, 9); c.lineTo(-11, 9); c.closePath(); c.fill(); c.strokeStyle = '#3f2a18'; c.lineWidth = 2; for(var k = -8; k < 9; k += 5){ c.beginPath(); c.moveTo(-9, k + 3); c.lineTo(9, k - 2); c.stroke(); } }
      else { circ(0, 0, 12, o.k === 'gold' ? '#f2c400' : '#6b3418'); circ(2, -3, 6, o.k === 'gold' ? '#fff3a8' : '#d9b98a'); if(o.k === 'gold'){ c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 15, o.a, o.a + 2); c.stroke(); } }
      c.restore(); });
    // the basket
    c.fillStyle = g.flash > 0 ? '#ff6a5a' : '#b8823f'; c.beginPath(); c.moveTo(g.x - 38, 338); c.lineTo(g.x + 38, 338); c.lineTo(g.x + 28, 372); c.lineTo(g.x - 28, 372); c.closePath(); c.fill(); c.strokeStyle = '#7a5226'; c.lineWidth = 2; for(var x = -24; x < 30; x += 12){ c.beginPath(); c.moveTo(g.x + x*1.25, 340); c.lineTo(g.x + x, 370); c.stroke(); } c.strokeStyle = '#7a5226'; c.lineWidth = 4; c.beginPath(); c.moveTo(g.x - 39, 339); c.lineTo(g.x + 39, 339); c.stroke();
    g.pops.forEach(function(p){ txt(p.s, p.x, p.y, 18, '#fff'); });
    hud(g, '\u2665'.repeat(Math.max(0, g.lives)) + '   ' + Math.ceil(Math.max(0, g.t)) + 's');
  }},
// 2. memory match with the family
{id:'match', n:'Family Match', tag:'Card table', goal:60, how:'Flip two cards. Find all six family pairs before the clock runs out. Fewer turns, bigger score!', keys:'Tap a card, or move with \u2190 \u2191 \u2192 \u2193 and press A / Space',
  init:function(g){ var d = FACES.concat(FACES), i, j, t; for(i = d.length - 1; i > 0; i--){ j = Math.floor(Math.random()*(i + 1)); t = d[i]; d[i] = d[j]; d[j] = t; } g.cards = d.map(function(f, k){ return {f:f, up:0, done:0, fl:0, k:k}; }); g.open = []; g.wait = 0; g.turns = 0; g.t = 75; g.cur = 0; g.left = 6; g.showCur = false; FACES.forEach(face); },
  cell:function(k){ return {x:20 + (k % 4)*92, y:44 + Math.floor(k/4)*116, w:84, h:108}; },
  step:function(g, dt){
    g.t -= dt; var self = this, pickd = -1;
    if(I.L){ g.cur = (g.cur + 11) % 12; g.showCur = true; } if(I.R){ g.cur = (g.cur + 1) % 12; g.showCur = true; } if(I.U){ g.cur = (g.cur + 8) % 12; g.showCur = true; } if(I.D){ g.cur = (g.cur + 4) % 12; g.showCur = true; }
    if(I.A){ pickd = g.cur; g.showCur = true; }
    if(I.tap){ g.cards.forEach(function(cd){ var q = self.cell(cd.k); if(I.px >= q.x && I.px <= q.x + q.w && I.py >= q.y && I.py <= q.y + q.h){ pickd = cd.k; g.cur = cd.k; g.showCur = false; } }); }
    g.cards.forEach(function(cd){ cd.fl = E.clamp(cd.fl + (cd.up || cd.done ? 1 : -1)*dt*6, 0, 1); });
    if(g.wait > 0){ g.wait -= dt; if(g.wait <= 0){ g.open.forEach(function(cd){ cd.up = 0; }); g.open = []; } }
    else if(pickd >= 0){ var cd = g.cards[pickd]; if(!cd.up && !cd.done){ cd.up = 1; g.open.push(cd); sfx('flip');
        if(g.open.length === 2){ g.turns++; if(g.open[0].f === g.open[1].f){ g.open[0].done = g.open[1].done = 1; g.open = []; g.left--; sfx('good'); g.score = Math.max(10, 150 - g.turns*6 - Math.floor(75 - g.t)); } else { g.wait = .75; sfx('tick'); } } } }
    if(g.left === 0){ g.over = true; g.score = Math.max(10, 150 - g.turns*6 - Math.floor(75 - g.t)); g.win = g.score >= this.goal; } else if(g.t <= 0){ g.over = true; g.win = false; g.score = (6 - g.left)*5; }
  },
  draw:function(g){
    c.fillStyle = '#1f6a45'; c.fillRect(0, 0, S, S); c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 1; for(var i = 0; i < S; i += 20){ c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 80, S); c.stroke(); }
    var self = this; g.cards.forEach(function(cd){ var q = self.cell(cd.k), w = Math.abs(Math.cos(cd.fl*Math.PI))*q.w, showF = cd.fl > .5; c.save(); c.translate(q.x + q.w/2, q.y + q.h/2);
      rr(-w/2, -q.h/2, w, q.h, 8, showF ? '#fdf6e3' : '#ba0c2f', cd.done ? '#ffd23a' : '#fff', cd.done ? 4 : 2);
      if(w > 30){ if(showF){ drawFace(cd.f, 0, -8, Math.min(34, w/2 - 6)); txt(E.NAMES[cd.f].replace('Uncle ', ''), 0, 40, 12, '#3a2a10'); } else { txt('?', 0, 0, 44, 'rgba(255,255,255,.85)'); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.strokeRect(-w/2 + 8, -q.h/2 + 8, w - 16, q.h - 16); } }
      c.restore(); if(g.showCur && g.cur === cd.k) rr(q.x - 4, q.y - 4, q.w + 8, q.h + 8, 10, null, '#7af0ff', 4); });
    hud(g, 'Turns ' + g.turns + '   ' + Math.ceil(Math.max(0, g.t)) + 's');
  }},
// 3. bop the gremlins
{id:'bop', n:'Bop the Gremlins', tag:'Bopper cabinet', goal:25, how:'Game gremlins are popping out of the cabinet! Bop them. Gold ones count three. Do NOT bop Lucky the die.', keys:'Tap, or move with \u2190 \u2191 \u2192 \u2193 and press A / Space',
  init:function(g){ g.h = []; for(var i = 0; i < 9; i++) g.h.push({k:'', t:0, up:0, hit:0}); g.t = 40; g.next = .5; g.cur = 4; g.showCur = false; g.msg = ''; g.msgT = 0; },
  cell:function(i){ return {x:74 + (i % 3)*126, y:112 + Math.floor(i/3)*104}; },
  step:function(g, dt){
    g.t -= dt; var prog = 1 - g.t/40, self = this, hitI = -1;
    if(I.L){ g.cur = g.cur % 3 === 0 ? g.cur + 2 : g.cur - 1; g.showCur = true; } if(I.R){ g.cur = g.cur % 3 === 2 ? g.cur - 2 : g.cur + 1; g.showCur = true; } if(I.U){ g.cur = (g.cur + 6) % 9; g.showCur = true; } if(I.D){ g.cur = (g.cur + 3) % 9; g.showCur = true; }
    if(I.A){ hitI = g.cur; g.showCur = true; }
    if(I.tap){ for(var i = 0; i < 9; i++){ var q = self.cell(i); if(Math.abs(I.px - q.x) < 56 && Math.abs(I.py - q.y + 14) < 52){ hitI = i; g.cur = i; g.showCur = false; } } }
    g.next -= dt; if(g.next <= 0){ g.next = rnd(.55, .9) - prog*.3; var free = g.h.filter(function(h){ return !h.k; }); if(free.length){ var h = free[Math.floor(Math.random()*free.length)], r = Math.random(); h.k = r < .14 ? 'lucky' : r < .26 ? 'gold' : 'grem'; h.t = (h.k === 'gold' ? .8 : 1.25) - prog*.35; h.hit = 0; } }
    g.h.forEach(function(h){ if(h.k){ if(h.hit){ h.up -= dt*5; if(h.up <= 0){ h.k = ''; h.up = 0; } } else { h.t -= dt; h.up = E.clamp(h.up + (h.t > 0 ? 1 : -1)*dt*7, 0, 1); if(h.t <= 0 && h.up <= 0) h.k = ''; } } });
    if(hitI >= 0){ var hh = g.h[hitI]; g.bop = {i:hitI, t:.15};
      if(hh.k && !hh.hit && hh.up > .35){ hh.hit = 1; if(hh.k === 'lucky'){ g.score = Math.max(0, g.score - 2); g.msg = 'Hey! That\u2019s Lucky!'; g.msgT = 1; sfx('bad'); } else { g.score += hh.k === 'gold' ? 3 : 1; sfx(hh.k === 'gold' ? 'gold' : 'hit'); } } else sfx('tick'); }
    if(g.bop){ g.bop.t -= dt; if(g.bop.t <= 0) g.bop = null; } if(g.msgT > 0) g.msgT -= dt;
    if(g.t <= 0){ g.over = true; g.win = g.score >= this.goal; }
  },
  draw:function(g){
    c.fillStyle = '#2b2350'; c.fillRect(0, 0, S, S); rr(14, 44, S - 28, S - 58, 18, '#4b3f8a', '#8a7ad8', 4);
    for(var i = 0; i < 9; i++){ var q = this.cell(i), h = g.h[i]; c.fillStyle = '#17122e'; c.beginPath(); c.ellipse(q.x, q.y + 20, 46, 17, 0, 0, 7); c.fill();
      if(h.k){ c.save(); c.beginPath(); c.rect(q.x - 50, q.y - 70, 100, 92); c.clip(); var y = q.y + 20 - h.up*52;
        if(h.k === 'lucky'){ rr(q.x - 24, y - 24, 48, 48, 8, '#fff', '#c8c8d0', 2); circ(q.x - 10, y - 8, 4.5, '#222'); circ(q.x + 10, y - 8, 4.5, '#222'); c.strokeStyle = '#222'; c.lineWidth = 2.5; c.beginPath(); c.arc(q.x, y + 4, 9, .2, Math.PI - .2); c.stroke(); circ(q.x - 14, y + 14, 3, '#ba0c2f'); circ(q.x + 14, y + 14, 3, '#ba0c2f'); }
        else { var col = h.k === 'gold' ? '#f2c400' : '#5fd04a', dk = h.k === 'gold' ? '#a88400' : '#2f8a2a'; c.fillStyle = col; c.beginPath(); c.ellipse(q.x, y, 28, 30, 0, 0, 7); c.fill(); c.fillStyle = dk; c.beginPath(); c.moveTo(q.x - 22, y - 18); c.lineTo(q.x - 34, y - 40); c.lineTo(q.x - 10, y - 26); c.fill(); c.beginPath(); c.moveTo(q.x + 22, y - 18); c.lineTo(q.x + 34, y - 40); c.lineTo(q.x + 10, y - 26); c.fill();
          circ(q.x - 10, y - 6, 7, '#fff'); circ(q.x + 10, y - 6, 7, '#fff'); circ(q.x - 9, y - 5, 3.2, '#222'); circ(q.x + 11, y - 5, 3.2, '#222'); c.fillStyle = '#222'; c.beginPath(); c.arc(q.x, y + 9, 10, 0, Math.PI); c.fill(); c.fillStyle = '#fff'; c.fillRect(q.x - 6, y + 9, 4, 4); c.fillRect(q.x + 2, y + 9, 4, 4); if(h.hit){ txt('\u2605', q.x, y - 6, 30, '#fff'); } }
        c.restore(); }
      c.fillStyle = '#4b3f8a'; c.beginPath(); c.ellipse(q.x, q.y + 34, 50, 14, 0, 0, Math.PI); c.fill(); c.strokeStyle = '#17122e'; c.lineWidth = 3; c.beginPath(); c.ellipse(q.x, q.y + 20, 46, 17, 0, 0, Math.PI); c.stroke();
      if(g.showCur && g.cur === i){ c.strokeStyle = '#7af0ff'; c.lineWidth = 4; c.beginPath(); c.ellipse(q.x, q.y + 16, 54, 26, 0, 0, 7); c.stroke(); }
      if(g.bop && g.bop.i === i){ c.save(); c.translate(q.x + 26, q.y - 30); c.rotate(-.7 + g.bop.t*5); rr(-6, -4, 12, 46, 4, '#b8823f'); rr(-20, -24, 40, 24, 6, '#e04a3a', '#fff', 2); c.restore(); } }
    if(g.msgT > 0) txt(g.msg, 200, 66, 20, '#ffd23a');
    hud(g, Math.ceil(Math.max(0, g.t)) + 's');
  }},
// 4. a dice race against Uncle Courtnee
{id:'dice', n:'Dice Dash', tag:'Board game table', goal:60, how:'Race Uncle Courtnee to the finish. Roll two dice, then pick the ONE you want. Stars jump ahead, mud slides back.', keys:'Tap ROLL, then tap a die. Or A / Space to roll, \u2190 \u2192 to pick, A to go',
  init:function(g){ g.N = 30; g.path = []; for(var i = 0; i <= g.N; i++){ var row = Math.floor(i/6), col = i % 6; if(row % 2) col = 5 - col; g.path.push({x:45 + col*62, y:352 - row*62}); }
    g.sp = {}; [4, 11, 17, 23].forEach(function(k){ g.sp[k] = 'star'; }); [8, 14, 20, 27].forEach(function(k){ g.sp[k] = 'mud'; }); [6, 19].forEach(function(k){ g.sp[k] = 'again'; });
    g.p = [0, 0]; g.vis = [0, 0]; g.turn = 0; g.ph = 'roll'; g.dice = [1, 1]; g.sel = 0; g.t = 0; g.msg = 'Your turn. Roll!'; g.queue = []; face('courtnee'); face(E.who()); },
  land:function(g, w, n){ var from = g.p[w], to = Math.min(g.N, from + n), q = [], i; for(i = from + 1; i <= to; i++) q.push(i); var s = g.sp[to], again = false; if(s === 'star'){ for(i = to + 1; i <= Math.min(g.N, to + 2); i++) q.push(i); to = Math.min(g.N, to + 2); } else if(s === 'mud'){ q.push(to - 1); q.push(to - 2); to -= 2; } else if(s === 'again') again = true; g.p[w] = to; g.queue = q; g.ph = 'move'; g.t = 0; g.again = again; g.sq = s; },
  best:function(g, w){ var self = this; function val(n){ var to = Math.min(g.N, g.p[w] + n), s = g.sp[to]; return to + (s === 'star' ? 2 : s === 'mud' ? -2 : s === 'again' ? 3.5 : 0) + (to >= g.N ? 50 : 0); } return val(g.dice[0]) >= val(g.dice[1]) ? 0 : 1; },
  step:function(g, dt){
    g.t += dt; var me = g.turn === 0;
    if(g.ph === 'roll'){ if(me ? (I.A || (I.tap && I.py < 60)) : g.t > .8){ g.dice = [1 + Math.floor(Math.random()*6), 1 + Math.floor(Math.random()*6)]; g.ph = 'spin'; g.t = 0; sfx('roll'); } }
    else if(g.ph === 'spin'){ if(g.t > .55){ g.ph = 'pick'; g.t = 0; g.sel = this.best(g, g.turn); g.msg = me ? 'Pick a die!' : 'Uncle Courtnee is thinking...'; } }
    else if(g.ph === 'pick'){ var go = -1;
      if(me){ if(I.L){ g.sel = 0; sfx('tick'); } if(I.R){ g.sel = 1; sfx('tick'); } if(I.A) go = g.sel; if(I.tap && I.py < 60){ if(Math.abs(I.px - 164) < 32) go = 0; else if(Math.abs(I.px - 236) < 32) go = 1; } }
      else if(g.t > .9) go = g.sel;
      if(go >= 0){ g.sel = go; this.land(g, g.turn, g.dice[go]); g.msg = (me ? 'You move ' : 'Uncle Courtnee moves ') + g.dice[go] + '.'; } }
    else if(g.ph === 'move'){ if(g.t > .16){ g.t = 0; if(g.queue.length){ g.vis[g.turn] = g.queue.shift(); sfx('step'); if(!g.queue.length && g.sq){ if(g.sq === 'star'){ sfx('gold'); g.msg = 'A star! Two more.'; } else if(g.sq === 'mud'){ sfx('bad'); g.msg = 'Mud! Back two.'; } else { sfx('good'); g.msg = 'Roll again!'; } } }
        else { if(g.p[g.turn] >= g.N){ g.over = true; g.win = g.turn === 0; g.score = g.win ? 60 + (g.N - g.p[1])*4 : g.p[0]; return; } if(!g.again) g.turn = 1 - g.turn; g.ph = 'roll'; g.t = 0; if(!g.sq || g.again) g.msg = g.turn === 0 ? (g.again ? 'Roll again!' : 'Your turn. Roll!') : (g.again ? 'He rolls again...' : 'Uncle Courtnee\u2019s turn...'); else g.msg += g.turn === 0 ? ' Your turn!' : ''; } } }
  },
  die:function(x, y, n, s, hi){ rr(x - s/2, y - s/2, s, s, s*.18, '#fff', hi ? '#ffd23a' : '#b8b8c0', hi ? 4 : 2); var d = s*.25, P = {1:[[0, 0]], 2:[[-1, -1], [1, 1]], 3:[[-1, -1], [0, 0], [1, 1]], 4:[[-1, -1], [1, -1], [-1, 1], [1, 1]], 5:[[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6:[[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]}[n]; P.forEach(function(p){ circ(x + p[0]*d, y + p[1]*d, s*.085, '#ba0c2f'); }); },
  draw:function(g){
    c.fillStyle = '#f3e6c4'; c.fillRect(0, 0, S, S); rr(8, 66, S - 16, S - 74, 14, '#e2cf9c', '#b89858', 3);
    var i, p; c.strokeStyle = '#b89858'; c.lineWidth = 16; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath(); g.path.forEach(function(q, k){ if(k) c.lineTo(q.x, q.y); else c.moveTo(q.x, q.y); }); c.stroke();
    for(i = 0; i <= g.N; i++){ p = g.path[i]; var s = g.sp[i]; circ(p.x, p.y, 21, i === 0 ? '#8fd0f5' : i === g.N ? '#ffd23a' : s === 'star' ? '#ffe98a' : s === 'mud' ? '#8a6a48' : s === 'again' ? '#bfe6a8' : '#fffaf0'); c.strokeStyle = '#7a6238'; c.lineWidth = 2; c.beginPath(); c.arc(p.x, p.y, 21, 0, 7); c.stroke();
      if(i === 0) txt('GO', p.x, p.y, 13, '#1f4a6a'); else if(i === g.N) txt('WIN', p.x, p.y, 12, '#7a4a00'); else if(s === 'star') txt('\u2605', p.x, p.y + 1, 22, '#e0a000'); else if(s === 'mud') txt('~', p.x, p.y, 24, '#3f2a18'); else if(s === 'again') txt('+1', p.x, p.y, 13, '#2f6a2a'); else txt(i, p.x, p.y, 11, '#b8a070'); }
    [1, 0].forEach(function(w){ var q = g.path[g.vis[w]], off = g.vis[0] === g.vis[1] ? (w ? 11 : -11) : 0; drawFace(w ? 'courtnee' : E.who(), q.x + off, q.y - 8, 17); if(g.turn === w && !g.over){ c.strokeStyle = '#ba0c2f'; c.lineWidth = 3; c.beginPath(); c.arc(q.x + off, q.y - 8, 20, 0, 7); c.stroke(); } });
    rr(0, 0, S, 62, 0, '#2a3040'); var spin = g.ph === 'spin', me = g.turn === 0;
    if(g.ph === 'roll'){ if(me){ rr(138, 8, 124, 46, 10, '#f2c400', '#8a6a00', 3); txt('ROLL', 200, 32, 24, '#3a2a00'); } else txt('\u2026', 200, 30, 30, '#fff'); }
    else { this.die(164, 31, spin ? 1 + Math.floor(Math.random()*6) : g.dice[0], 46, g.ph !== 'spin' && g.sel === 0); this.die(236, 31, spin ? 1 + Math.floor(Math.random()*6) : g.dice[1], 46, g.ph !== 'spin' && g.sel === 1); }
    drawFace(E.who(), 26, 31, 20); txt(g.p[0] + '/' + g.N, 52, 31, 13, '#fff', 'left'); drawFace('courtnee', S - 26, 31, 20); txt(g.p[1] + '/' + g.N, S - 52, 31, 13, '#fff', 'right');
    rr(60, 372, 280, 24, 8, 'rgba(0,0,0,.6)'); txt(g.msg, 200, 385, 14, '#fff');
  }},
// 5. the music cabinet
{id:'beat', n:'High Score Hero', tag:'Music cabinet', goal:150, how:'Hit each note when it reaches the line. Keep the streak going for a bigger score. Ten misses and the song stops!', keys:'Tap the three pads, or \u2190 \u2193 \u2192 (or J K L), or X / A / B on a controller',
  init:function(g){ var mel = [392, 440, 494, 523, 587, 523, 494, 440, 392, 330, 392, 440, 392, 330, 294, 330, 392, 494, 587, 659, 587, 494, 523, 440], beat = .46, t = 2, i = 0, lane = 1; g.notes = [];
    while(t < 44){ var f = mel[i % mel.length], step = (i % 8 === 7 || Math.random() < .22) ? 2 : 1; lane = f < 400 ? 0 : f < 520 ? 1 : 2; if(Math.random() < .25) lane = Math.floor(Math.random()*3); g.notes.push({t:t, l:lane, f:f, s:0}); if(t > 20 && Math.random() < .2) g.notes.push({t:t + beat/2, l:(lane + 1 + Math.floor(Math.random()*2)) % 3, f:f*1.25, s:0}); t += beat*step; i++; }
    g.time = 0; g.end = t + 1.2; g.combo = 0; g.best = 0; g.miss = 0; g.fx = [0, 0, 0]; g.word = ''; g.wordT = 0; g.bt = 0; },
  step:function(g, dt){
    g.time += dt; var hit = [I.L || I.X, I.D || I.A, I.R || I.B], i;
    if(I.tap && I.py > 250){ hit[Math.min(2, Math.floor(I.px/(S/3)))] = 1; }
    g.bt -= dt; if(g.bt <= 0){ g.bt += .46; snd(function(){ tone(98, .08, 'triangle', .12); noise(.03, .05, 6000); }); }
    for(var l = 0; l < 3; l++){ if(g.fx[l] > 0) g.fx[l] -= dt; if(!hit[l]) continue; g.fx[l] = .15; var best = null, bd = .17;
      for(i = 0; i < g.notes.length; i++){ var n = g.notes[i]; if(n.s || n.l !== l) continue; var d = Math.abs(n.t - g.time); if(d < bd){ bd = d; best = n; } }
      if(best){ best.s = 1; g.combo++; g.best = Math.max(g.best, g.combo); var perfect = bd < .075; g.score += (perfect ? 3 : 1) + Math.floor(g.combo/10); g.word = perfect ? 'Perfect!' : 'Good'; g.wordT = .4; (function(f){ snd(function(){ tone(f, .22, 'square', .09); tone(f*2, .16, 'triangle', .07); }); })(best.f); }
      else { snd(function(){ tone(150, .08, 'sawtooth', .06); }); } }
    for(i = 0; i < g.notes.length; i++){ var m = g.notes[i]; if(!m.s && g.time - m.t > .17){ m.s = 2; g.combo = 0; g.miss++; g.word = 'Miss'; g.wordT = .4; } }
    if(g.wordT > 0) g.wordT -= dt;
    if(g.miss >= 10){ g.over = true; g.win = false; } else if(g.time >= g.end){ g.over = true; g.win = g.score >= this.goal; }
  },
  draw:function(g){
    var gr = c.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, '#12082e'); gr.addColorStop(1, '#3a1460'); c.fillStyle = gr; c.fillRect(0, 0, S, S);
    var cols = ['#ff5a7a', '#ffd23a', '#5ad0ff'], LY = 318, sp = 230, l, i;
    for(l = 0; l < 3; l++){ var x = 67 + l*133; c.fillStyle = 'rgba(255,255,255,' + (g.fx[l] > 0 ? .16 : .05) + ')'; c.fillRect(x - 58, 30, 116, S - 30); rr(x - 54, 340, 108, 52, 12, g.fx[l] > 0 ? cols[l] : 'rgba(255,255,255,.12)', cols[l], 3); txt(['\u2190', '\u2193', '\u2192'][l], x, 366, 26, g.fx[l] > 0 ? '#1a0c30' : cols[l]); c.strokeStyle = cols[l]; c.lineWidth = 3; c.beginPath(); c.arc(x, LY, 24, 0, 7); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, LY); c.lineTo(S, LY); c.stroke();
    for(i = 0; i < g.notes.length; i++){ var n = g.notes[i], y = LY - (n.t - g.time)*sp; if(y < 20 || y > S + 20 || n.s === 1) continue; var nx = 67 + n.l*133; c.globalAlpha = n.s === 2 ? .3 : 1; circ(nx, y, 20, cols[n.l]); circ(nx - 5, y - 6, 6, 'rgba(255,255,255,.6)'); c.globalAlpha = 1; }
    if(g.wordT > 0) txt(g.word, 200, 270, 22, g.word === 'Miss' ? '#ff6a6a' : '#fff');
    if(g.combo > 4) txt(g.combo + ' in a row!', 200, 52, 18, '#ffd23a');
    hud(g, 'Misses ' + g.miss + '/10   ' + Math.max(0, Math.ceil(g.end - g.time)) + 's');
  }}
];
A.GAMES = GAMES;

// ---------- the shop itself ----------
function save(){ if(!E.S.arc) E.S.arc = {best:{}, won:{}}; return E.S.arc; }
var HOST = ['Pick a cabinet! First one to beat my score gets bragging rights.', 'Every one of these is a Courtnee original. Go on, give one a spin.', 'High scores stay on the board forever. No pressure.', 'Family plays free. That is the whole business plan.'];
function icon(g, cvs){
  var x = cvs.getContext('2d'), old = c; c = x; x.save(); x.scale(cvs.width/S, cvs.height/S); var st = {score:0}; g.init(st);
  if(g.id === 'catch'){ st.items = [{x:120, y:120, k:'nut', a:0}, {x:260, y:200, k:'gold', a:1}, {x:210, y:90, k:'cone', a:2}, {x:90, y:250, k:'nut', a:3}]; st.x = 220; }
  if(g.id === 'match'){ st.cards[0].fl = st.cards[5].fl = st.cards[6].fl = 1; }
  if(g.id === 'bop'){ st.h[1].k = 'grem'; st.h[1].up = 1; st.h[5].k = 'gold'; st.h[5].up = 1; st.h[6].k = 'lucky'; st.h[6].up = 1; }
  if(g.id === 'dice'){ st.vis = [9, 7]; st.p = [9, 7]; st.ph = 'pick'; st.dice = [5, 3]; }
  if(g.id === 'beat'){ st.time = 6; }
  g.draw(st); x.restore(); c = old;
}
function lobby(){
  state = 'lobby'; E.rawPad = null; cancelAnimationFrame(raf); var s = save(), row = $('arccabs'); row.innerHTML = '';
  $('arclobby').style.display = 'flex'; $('arcgame').style.display = 'none';
  var won = GAMES.filter(function(g){ return s.won[g.id]; }).length;
  $('arcsay').textContent = s.champ ? 'Game Shop champion! The trophy on the shelf has your name on it.' : won ? 'You beat me at ' + won + ' of 5. Beat all five and the trophy is yours!' : HOST[Math.floor(Math.random()*HOST.length)];
  $('arctrophy').style.display = s.champ ? 'inline' : 'none';
  var L = E.extras ? E.extras.lobby() : null, task = $('arctask');
  if(!task){ task = document.createElement('p'); task.id = 'arctask'; row.parentNode.insertBefore(task, row); }
  task.style.display = L && L.task ? '' : 'none'; if(L && L.task){ task.textContent = L.task; $('arcsay').textContent = L.text; }
  GAMES.forEach(function(g, gi){ var lock = L && L.games[gi].locked; if(lock){ lockedCab(row, g, gi, L); return; } var b = document.createElement('button'); b.className = 'arccab' + (s.won[g.id] ? ' won' : ''); b.setAttribute('aria-label', g.n + (s.won[g.id] ? ', beaten' : '')); var cvs = document.createElement('canvas'); cvs.width = cvs.height = 160; b.appendChild(cvs);
    var sp = document.createElement('span'); sp.innerHTML = '<b>' + g.n + '</b><i>' + g.tag + '</i><em>' + (s.best[g.id] ? 'Best ' + s.best[g.id] : 'Not played yet') + (s.won[g.id] ? ' \u2605' : '') + '</em>'; b.appendChild(sp);
    b.onclick = function(){ E.sfx('click'); card(g); }; row.appendChild(b); try{ icon(g, cvs); }catch(e){} });
  ui.setFocus(null); ui.refocus();
}
// a cabinet that is still locked: it shows the job that opens it
function lockedCab(row, g, gi, L){
  var b = document.createElement('button'), job = L.games[gi].job, cvs = document.createElement('canvas'); b.className = 'arccab locked'; b.setAttribute('aria-label', g.n + ', locked. Job: ' + job.n); cvs.width = cvs.height = 160; b.appendChild(cvs);
  try{ icon(g, cvs); }catch(e){} var x = cvs.getContext('2d'); x.fillStyle = 'rgba(16,12,32,.78)'; x.fillRect(0, 0, 160, 160); x.font = '64px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('\uD83D\uDD12', 80, 82);
  var sp = document.createElement('span'); sp.innerHTML = '<b>' + g.n + '</b><i>Locked</i><em>Job ' + (gi + 1) + ': ' + job.n + '</em>'; b.appendChild(sp);
  b.onclick = function(){ E.sfx('no'); $('arcsay').textContent = 'That one is locked. ' + (L.task && L.games.findIndex(function(q){ return q.locked; }) === gi ? job.ask : 'Finish the job before it first, then come see me about \u201C' + job.n + '\u201D.'); };
  row.appendChild(b);
}
function sizeCv(){ var box = $('arcwrap'), w = box.clientWidth, h = box.clientHeight, s = Math.max(120, Math.floor(Math.min(w, h))), dpr = Math.min(2, window.devicePixelRatio || 1); cv.style.width = cv.style.height = s + 'px'; if(cv.width !== Math.round(s*dpr)){ cv.width = cv.height = Math.round(s*dpr); } c.setTransform(cv.width/S, 0, 0, cv.height/S, 0, 0); }
function card(g){
  state = 'card'; E.rawPad = null; cancelAnimationFrame(raf); game = {def:g, st:{score:0}}; var s = save();
  $('arclobby').style.display = 'none'; $('arcgame').style.display = 'flex'; $('arccard').style.display = 'flex'; $('arcquit').style.display = 'none';
  $('arcch').textContent = g.n; $('arcct').textContent = g.how; $('arcck').textContent = g.keys + '.'; $('arccs').textContent = 'Uncle Courtnee\u2019s score to beat: ' + g.goal + (s.best[g.id] ? '   \u2022   Your best: ' + s.best[g.id] : '');
  $('arcgo').textContent = 'Start'; $('arcface').src = 'sprites/face/courtnee-talking.webp';
  sizeCv(); g.init(game.st); g.draw(game.st); c.fillStyle = 'rgba(10,12,20,.55)'; c.fillRect(0, 0, S, S); ui.setFocus(null); ui.refocus();
}
function start(){
  var g = game.def; game.st = {score:0}; g.init(game.st); state = 'play'; keys = {}; kEdge = {}; padE = {}; tapQ = false; I.quit = 0; I.down = 0; padS.ax = padS.ay = padS.a = 0;
  $('arccard').style.display = 'none'; $('arcquit').style.display = ''; E.rawPad = rawPad; ui.setFocus(null); sizeCv(); last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
}
function loop(ts){
  if(state !== 'play') return; raf = requestAnimationFrame(loop); var dt = Math.min(.05, (ts - last)/1000 || .016); last = ts; A.tick(dt);
}
// one step of the game being played (the test hook calls this too)
A.tick = function(dt){
  if(state !== 'play') return; readInput(dt); if(I.quit){ I.quit = 0; card(game.def); return; }
  var g = game.def, st = game.st; g.step(st, dt); g.draw(st); if(st.over) finish();
};
function finish(){
  var g = game.def, st = game.st, s = save(), first = st.win && !s.won[g.id], rec = st.score > (s.best[g.id] || 0), hearts = st.win ? (first ? 20 : 4) : 1;
  state = 'end'; E.rawPad = null; cancelAnimationFrame(raf); if(rec) s.best[g.id] = st.score; if(st.win) s.won[g.id] = 1;
  var all = GAMES.every(function(q){ return s.won[q.id]; }), champ = all && !s.champ; if(champ){ s.champ = 1; hearts += 50; }
  E.S.heart += hearts; E.saveNow(); W.syncHud(); sfx(st.win ? 'win' : 'lose');
  c.fillStyle = 'rgba(10,12,20,.6)'; c.fillRect(0, 0, S, S);
  $('arccard').style.display = 'flex'; $('arcquit').style.display = 'none'; $('arcface').src = 'sprites/face/courtnee-' + (st.win ? (champ ? 'thankful' : 'surprised') : 'laughing') + '.webp';
  $('arcch').textContent = st.win ? (champ ? 'Game Shop Champion!' : 'You beat Uncle Courtnee!') : (g.id === 'dice' ? 'Uncle Courtnee wins this one' : 'So close!');
  $('arcct').textContent = 'Score ' + st.score + (rec ? '  \u2022  New best!' : '  \u2022  Best ' + (s.best[g.id] || 0)) + (g.id === 'dice' ? '' : '  \u2022  To beat: ' + g.goal);
  $('arcck').textContent = st.win ? (champ ? 'All five beaten! The Game Shop trophy is yours, and 50 bonus hearts.' : first ? '\u201CWell played! That one goes on the board.\u201D' : '\u201CYou did it again! I need more practice.\u201D') : '\u201CGood game! Rematch? I\u2019ll go easy. Maybe.\u201D';
  $('arccs').textContent = '+' + hearts + ' \u2665 for Erica\u2019s Heart';
  $('arcgo').textContent = 'Play again'; ui.setFocus(null); ui.refocus();
}
A.open = function(){
  // games are earned now: each job for Uncle Courtnee unlocks one (a save that already has a score in a game keeps it)
  var firstVisit = E.extras ? E.extras.enterShop() : !E.S.shop; if(!E.extras) E.S.shop = 1; save(); E.saveNow(); ui.open('arcade'); lobby();
  if(firstVisit && E.extras && E.extras.gamesOpen() < 5) $('arcsay').textContent = 'Welcome in! Five games, all Courtnee originals. But a game shop runs on favors: do a job for me and I unlock a game for you. ' + $('arcsay').textContent;
};
A.close = function(){ state = 'off'; E.rawPad = null; cancelAnimationFrame(raf); ui.close('arcade'); ['pause', 'jump', 'act', 'down', 'who', 'cam', 'map', 'pow', 'pick', 'story'].forEach(function(k){ E.inp.hit(k); }); };
A.state = function(){ return {state:state, game:game && game.def.id, st:game && game.st}; };
A.input = I;
$('arcgo').onclick = function(){ E.sfx('click'); start(); };
$('arcno').onclick = function(){ E.sfx('click'); lobby(); };
$('arcquit').onclick = function(){ E.sfx('click'); if(state === 'play') card(game.def); };
$('arcleave').onclick = function(){ E.sfx('click'); A.close(); };
// the one "back" of this screen: leave the shop from the lobby, otherwise step back to it
$('arcback').onclick = function(){ if(state === 'lobby') A.close(); else if(state === 'play') card(game.def); else lobby(); };
window.addEventListener('resize', function(){ if(state === 'play' || state === 'card' || state === 'end'){ sizeCv(); if(state !== 'play' && game){ game.def.draw(game.st); c.fillStyle = 'rgba(10,12,20,.55)'; c.fillRect(0, 0, S, S); } } });
})();

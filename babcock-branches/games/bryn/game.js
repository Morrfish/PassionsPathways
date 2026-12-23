// BRYN: GOLD MEDAL GYM - 10 short gymnastics events.
// Everything is drawn in code until art arrives. Art goes in sprites/<name>.webp and is switched on
// by adding the name to window.BRYN_ART in index.html.
(function(){
'use strict';
var W = 960, H = 560, cv = document.getElementById('c'), g = cv.getContext('2d');
var FONT = '"Trebuchet MS", system-ui, sans-serif';

// ---------- art ----------
// name: [columns, rows] of each sheet, frames in reading order (file names from the prompts doc, lower case, .webp)
var SHEETS = {
  'bryn-portrait':[1,1],
  'bryn-faces':[2,2],      // calm, grin, oops, determined
  'bryn-idle':[2,2],       // salute, relaxed, wave, chalk clap
  'bryn-run':[2,2],        // 4 run frames
  'bryn-tumble':[3,2],     // cartwheel start, upside down, finish, tuck, layout, stuck landing
  'bryn-beam':[3,2],       // step, wobble left, wobble right, split leap, arabesque, falling
  'bryn-bars':[2,2],       // hang, swing forward, swing back, flying
  'bryn-air':[2,2],        // straight, tuck, straddle, twist
  'bryn-handstand':[2,2],  // straight handstand, tipping left, tipping right, tumbling
  'bryn-ribbon':[2,2],     // wand down, wand up, wand out to the side, spin
  'bryn-poses':[2,2],      // splits, bridge, chalk, stretch
  'bryn-win':[1,1], 'bryn-oops':[1,1],
  'bg-floor':[1,1], 'bg-beam':[1,1], 'bg-vault':[1,1], 'bg-bars':[1,1], 'bg-trampoline':[1,1], 'bg-ribbon':[1,1], 'bg-dash':[1,1], 'bg-final':[1,1],
  'gear':[3,2],            // beam, vault table, springboard, high bar, low bar, trampoline
  'dash-things':[3,2],     // foam block, mat stack, hurdle bar, chalk bucket, star, water bottle
  'distract':[2,2],        // butterfly, feather, ball, sneeze cloud
  'judges':[3,1], 'judges-react':[3,2], 'medals':[3,1], 'trophy':[1,1],
  'icons':[5,2],           // one badge per event in order
  'fx':[2,2],              // sparkle, chalk puff, star trail, confetti
  'arrows':[2,2],          // up, down, left, star
  'bryn-logo':[1,1]
};
var img = {};
(window.BRYN_ART || []).forEach(function(n){
  var i = new Image(); i.onload = function(){ img[n] = i; if(n === 'bryn-logo' || n === 'bryn-portrait') titleArt(); if(n === 'icons' && !S) menu(); };
  i.src = 'sprites/' + n + '.webp';
});
// The art script trims every frame and writes its box to sprites/meta.js (window.BRYN_META).
var META = window.BRYN_META || {};
// Bryn is drawn at a different size on each sheet. [frame, factor]: that frame's height * factor = her standing height there.
var STAND = {'bryn-idle':[1, 1], 'bryn-run':[0, 1], 'bryn-tumble':[5, .93], 'bryn-beam':[0, 1], 'bryn-bars':[0, .9], 'bryn-air':[0, .96],
  'bryn-handstand':[0, 1], 'bryn-ribbon':[0, 1], 'bryn-poses':[2, 1]};
// frames that ChatGPT drew much bigger than the rest of their sheet are scaled down
var FSC = {'bryn-tumble':{3:1.35}};   // the tucked ball is drawn true to size, which reads too small in flight
function frm(name, i){ var m = META[name]; return img[name] && m && m.f[i] ? m.f[i] : null; }
// Draw frame i. hs = Bryn's standing height on screen (for other sheets: the frame's own height).
// an = [ax, ay] the point of the frame (0..1) that lands on x,y; default bottom centre. Returns false if the art is not there.
function fig(name, i, x, y, hs, an, rot, flip){
  var f = frm(name, i); if(!f) return false;
  var st = STAND[name], k = hs/(st ? META[name].f[st[0]][3]*st[1] : f[3])*(FSC[name] && FSC[name][i] || 1), w = f[2]*k, h = f[3]*k, ax = an ? an[0] : .5, ay = an ? an[1] : 1;
  g.save(); g.translate(x, y); if(rot) g.rotate(rot); if(flip) g.scale(-1, 1);
  g.drawImage(img[name], f[0], f[1], f[2], f[3], -w*ax, -h*ay, w, h); g.restore();
  return true;
}
// Draw frame i as big as fits in w x h, bottom centre at x,y (stretch = fill the box exactly).
// Handstand at lean r (radians, + = tipping right). Past a small lean the art's own tipping frames
// (drawn about .28 rad over) take over, turned so the lean stays continuous; hands stay on the mat.
function hstand(r){
  if(!frm('bryn-handstand', 0)) return false;
  if(Math.abs(r) < .14) return fig('bryn-handstand', 0, 480, 468, 225, null, r);
  return r < 0 ? fig('bryn-handstand', 1, 480, 468, 225, [.63, 1], r + .28) : fig('bryn-handstand', 2, 480, 468, 225, [.33, 1], r - .28);
}
function figBox(name, i, x, y, w, h, stretch){
  var f = frm(name, i); if(!f) return false;
  var k = Math.min(w/f[2], h/f[3]), dw = stretch ? w : f[2]*k, dh = stretch ? h : f[3]*k;
  g.drawImage(img[name], f[0], f[1], f[2], f[3], x - dw/2, y - dh, dw, dh); return true;
}

// title screen: Bryn's portrait next to the logo
function titleArt(){
  var h = document.getElementById('logo'); if(!img['bryn-logo']) return;
  h.className = 'logo'; h.innerHTML = '';
  if(img['bryn-portrait']){ var p = img['bryn-portrait'].cloneNode(); p.className = 'pt'; p.alt = ''; h.appendChild(p); }
  var l = img['bryn-logo'].cloneNode(); l.className = 'lg'; l.alt = 'Bryn: Gold Medal Gym'; h.appendChild(l);
}

// ---------- helpers ----------
function clamp(v, a, b){ return v < a ? a : v > b ? b : v; }
function lerp(a, b, t){ return a + (b - a)*t; }
function rnd(a, b){ return a + Math.random()*(b - a); }
function ri(n){ return Math.floor(Math.random()*n); }
function avg(a, n){ var s = 0; for(var i = 0; i < n; i++) s += a[i] || 0; return n ? s/n : 0; }
var AC = null;
function beep(f, d, type, vol, slide){
  try{
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    var o = AC.createOscillator(), a = AC.createGain();
    o.type = type || 'triangle'; o.frequency.value = f; if(slide) o.frequency.exponentialRampToValueAtTime(slide, AC.currentTime + d);
    a.gain.value = vol || .05; a.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d);
    o.connect(a); a.connect(AC.destination); o.start(); o.stop(AC.currentTime + d);
  }catch(e){}
}
function good(){ beep(660, .1); setTimeout(function(){ beep(990, .14); }, 70); }
function bad(){ beep(200, .2, 'sawtooth', .04, 110); }

function rr(x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function txt(s, x, y, px, col, al, out){
  g.font = 'bold ' + px + 'px ' + FONT; g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if(out !== false){ g.lineWidth = Math.max(4, px/5); g.strokeStyle = out || '#2b1840'; g.strokeText(s, x, y); }
  g.fillStyle = col || '#fff'; g.fillText(s, x, y);
}
function wrap(s, x, y, px, maxW, col){
  g.font = 'bold ' + px + 'px ' + FONT; var words = s.split(' '), line = '', lines = [];
  words.forEach(function(w){ if(g.measureText(line + w).width > maxW && line){ lines.push(line); line = ''; } line += w + ' '; }); lines.push(line);
  lines.forEach(function(l, i){ txt(l.trim(), x, y + i*px*1.25, px, col); }); return lines.length;
}
function star(x, y, r, col, rot){
  g.beginPath(); for(var i = 0; i < 10; i++){ var a = (rot || 0) - Math.PI/2 + i*Math.PI/5, q = i % 2 ? r*.45 : r; g.lineTo(x + Math.cos(a)*q, y + Math.sin(a)*q); }
  g.closePath(); g.fillStyle = col || '#ffd84a'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#2b1840'; g.stroke();
}
function arrowG(x, y, r, k){   // 0 up, 1 down, 2 left, 3 right
  g.save(); g.translate(x, y); g.rotate([0, Math.PI, -Math.PI/2, Math.PI/2][k]);
  g.beginPath(); g.moveTo(0, -r); g.lineTo(r*.85, 0); g.lineTo(r*.35, 0); g.lineTo(r*.35, r); g.lineTo(-r*.35, r); g.lineTo(-r*.35, 0); g.lineTo(-r*.85, 0); g.closePath();
  g.fillStyle = '#fff'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#2b1840'; g.stroke(); g.restore();
}
function button(x, y, r, label, col, on){
  g.beginPath(); g.arc(x, y + 5, r, 0, 7); g.fillStyle = 'rgba(0,0,0,.35)'; g.fill();
  g.beginPath(); g.arc(x, y + (on ? 3 : 0), r, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 4; g.strokeStyle = on ? '#fff' : '#2b1840'; g.stroke();
  if(label.length === 1 && '<>'.indexOf(label) >= 0) arrowG(x, y + (on ? 3 : 0), r*.5, label === '<' ? 2 : 3);
  else txt(label, x, y + (on ? 3 : 0), Math.min(26, r*.52), '#fff');
}

// ---------- Bryn drawn in code ----------
var SKIN = '#f6c9a4', SKIN2 = '#e2b08a', LEO = '#a63fd6', LEO2 = '#3fe0d0', HAIR = '#7a4a25', INK = '#2b1840';
function seg(p, w, col){
  g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); for(var i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.lineWidth = w + 5; g.strokeStyle = INK; g.stroke(); g.lineWidth = w; g.strokeStyle = col; g.stroke();
}
function limb(x, y, ang, bend, len){ var x1 = x + Math.sin(ang)*len/2, y1 = y + Math.cos(ang)*len/2, a2 = ang + bend; return [x, y, x1, y1, x1 + Math.sin(a2)*len/2, y1 + Math.cos(a2)*len/2]; }
// angles: 0 = pointing down the body, positive = forward (right). a = arms [front, bend, back, bend], l = legs.
var PO = {
  stand:  {a:[.2, 0, -.2, 0],       l:[.08, 0, -.08, 0]},
  salute: {a:[2.75, 0, -2.75, 0],   l:[.06, 0, -.06, 0]},
  out:    {a:[1.6, 0, -1.6, 0],     l:[.1, 0, -.1, 0]},
  run1:   {a:[1.0, 1.2, -.9, 1.2],  l:[1.0, -1.0, -.7, -1.0]},
  run2:   {a:[-.9, 1.2, 1.0, 1.2],  l:[-.7, -1.0, 1.0, -1.0]},
  tuck:   {a:[1.3, .5, 1.2, .5],    l:[2.0, -2.2, 1.8, -2.2]},
  layout: {a:[3.14, 0, 3.14, 0],    l:[.04, 0, -.04, 0]},
  split:  {a:[2.2, 0, -2.2, 0],     l:[1.45, 0, -1.45, 0]},
  arab:   {a:[1.6, 0, -1.6, 0],     l:[0, 0, -1.4, 0]},
  star:   {a:[2.4, 0, -2.4, 0],     l:[.6, 0, -.6, 0]},
  strad:  {a:[2.3, 0, -2.3, 0],     l:[1.15, 0, -1.15, 0]},
  splits: {a:[2.6, 0, -2.6, 0],     l:[1.5, 0, -1.5, 0]},
  chalk:  {a:[1.2, .9, 1.0, .9],    l:[.1, 0, -.1, 0]},
  stretch:{a:[2.9, .3, 3.3, .3],    l:[.25, 0, -.25, 0]},
  sit:    {a:[.9, -1.2, -.9, 1.0],  l:[1.5, 0, 1.25, 0]}
};
function mix(A, B, t){ var o = {a:[], l:[]}; for(var i = 0; i < 4; i++){ o.a[i] = lerp(A.a[i], B.a[i], t); o.l[i] = lerp(A.l[i], B.l[i], t); } return o; }
// hip at x,y. Standing feet are 54*s below the hip, raised hands 84*s above it.
function girl(x, y, s, P, rot, mood){
  g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(s, s);
  var a = P.a, l = P.l;
  seg(limb(0, -44, a[2], a[3], 40), 8, SKIN2);
  seg(limb(0, 0, l[2], l[3], 54), 11, SKIN2);
  seg([0, -2, 0, -44], 21, LEO);
  g.strokeStyle = LEO2; g.lineWidth = 5; g.beginPath(); g.moveTo(-7, -38); g.lineTo(7, -8); g.stroke();
  seg(limb(0, 0, l[0], l[1], 54), 11, SKIN);
  seg(limb(0, -44, a[0], a[1], 40), 8, SKIN);
  g.beginPath(); g.arc(-3, -88, 9, 0, 7); g.fillStyle = HAIR; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.arc(0, -66, 17, 0, 7); g.fillStyle = SKIN; g.fill(); g.stroke();
  g.beginPath(); g.arc(0, -68, 17, Math.PI*1.02, Math.PI*1.98); g.lineTo(11, -74); g.quadraticCurveTo(0, -80, -13, -72); g.closePath(); g.fillStyle = HAIR; g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(-5, -64, 2.4, 0, 7); g.arc(7, -64, 2.4, 0, 7); g.fill();
  g.lineWidth = 2.5; g.beginPath();
  if(mood === 'oops'){ g.arc(1, -56, 3.5, 0, 7); } else { g.arc(1, -60, 7, .25, Math.PI - .25); }
  g.stroke();
  g.restore();
}
function standing(x, feetY, s, P, mood){ girl(x, feetY - 54*s, s, P, 0, mood); }
function bridge(x, y, s){   // backbend, hands and feet on the floor at y
  g.save(); g.translate(x, y); g.scale(s, s);
  seg([-48, 0, -44, -30], 8, SKIN); seg([48, 0, 44, -34], 11, SKIN);
  g.lineCap = 'round'; g.beginPath(); g.moveTo(-44, -30); g.quadraticCurveTo(0, -92, 44, -34); g.lineWidth = 26; g.strokeStyle = INK; g.stroke(); g.lineWidth = 21; g.strokeStyle = LEO; g.stroke();
  g.beginPath(); g.arc(-52, -34, 15, 0, 7); g.fillStyle = SKIN; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.arc(-58, -22, 8, 0, 7); g.fillStyle = HAIR; g.fill(); g.stroke();
  g.restore();
}
function poseFig(k, x, y, s){   // 0 chalk, 1 splits, 2 bridge, 3 stretch. y = floor
  var ci = [2, 0, 1, 3][k], pf = frm('bryn-poses', ci);
  if(pf && s > 1){   // big picture: every pose at the same body size (the bridge cell is drawn larger in the art)
    var pk = .8*[1, .72, 1, 1][ci], pw = pf[2]*pk, ph = pf[3]*pk;
    g.drawImage(img['bryn-poses'], pf[0], pf[1], pf[2], pf[3], x - pw/2, y - ph, pw, ph); return;
  }
  if(figBox('bryn-poses', ci, x, y, 290*s, 160*s)) return;
  if(k === 0){ standing(x, y, s, PO.chalk); g.fillStyle = 'rgba(255,255,255,.85)'; [[34, -92, 13], [48, -104, 9], [26, -108, 8]].forEach(function(c){ g.beginPath(); g.arc(x + c[0]*s, y + c[1]*s, c[2]*s, 0, 7); g.fill(); }); }
  else if(k === 1) girl(x, y - 8*s, s, PO.splits);
  else if(k === 2) bridge(x, y, s);
  else girl(x - 6*s, y - 54*s, s, PO.stretch, .32);
}

// ---------- backgrounds ----------
function gym(name, c1, c2, floorCol, floorY){
  var im = img['bg-' + name];
  if(im){ g.drawImage(im, 0, 0, W, H); return; }
  var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  var cols = ['#ffd84a', '#ff7ab8', '#3fe0d0', '#ffffff', '#ff9a3d', '#9be564'];
  for(var i = 0; i < 12; i++){ g.fillStyle = cols[i % 6]; g.beginPath(); g.moveTo(40 + i*80, 0); g.lineTo(80 + i*80, 0); g.lineTo(60 + i*80, 46); g.closePath(); g.fill(); }
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 150, W, 90);
  for(var r = 0; r < 3; r++) for(i = 0; i < 34; i++){ g.fillStyle = cols[(i*7 + r*3) % 6]; g.globalAlpha = .75; g.beginPath(); g.arc(14 + i*28 + (r % 2)*14, 172 + r*24, 11, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  g.fillStyle = floorCol || '#2f6fd6'; g.fillRect(0, floorY || 440, W, H);
  g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, floorY || 440, W, 6);
}

// ---------- state ----------
var S = null, running = false, manual = false, fx = [], ptrs = {}, keys = {};
var best = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
try{ var sv = JSON.parse(localStorage.getItem('bryn-best') || '[]'); for(var bi = 0; bi < 10; bi++) best[bi] = +sv[bi] || 0; }catch(e){}
function medalOf(sc){ return sc >= 9 ? 3 : sc >= 7.5 ? 2 : sc >= 6 ? 1 : 0; }
var MEDAL = ['', 'BRONZE', 'SILVER', 'GOLD'], MCOL = ['#888', '#c9793a', '#cfd6e2', '#ffd021'];
function open(i){ return i === 0 || medalOf(best[i - 1]) > 0; }
function held(f){ for(var k in ptrs) if(f(ptrs[k])) return true; return false; }
function say(s, col, y){ fx = fx.filter(function(f){ return f.k !== 'say'; }); fx.push({k:'say', s:s, c:col || '#ffd84a', t:0, d:.9, y:y || 110}); }
function spark(x, y, n, col){
  if(frm('fx', 0) && (n || 8) >= 8) fx.push({k:'i', f:0, x:x, y:y, t:0, d:.45, z:110});
  for(var i = 0; i < (n || 8); i++) fx.push({k:'p', x:x, y:y, vx:rnd(-180, 180), vy:rnd(-240, -20), t:0, d:rnd(.4, .8), c:col || '#ffd84a'});
}
function puff(x, y, z){ if(frm('fx', 1)) fx.push({k:'i', f:1, x:x, y:y, t:0, d:.5, z:z || 120}); }

var EV = [];
function cur(){ return EV[S.final ? S.final.n : S.i]; }
function start(i, force){
  if(!force && !open(i)) return;
  document.getElementById('title').classList.remove('on'); document.getElementById('end').classList.remove('on');
  document.getElementById('frame').classList.add('play');
  S = {i:i, mode:'intro', t:0, e:null, final:i === 9 ? {n:0, scores:[]} : null};
  fx = []; ptrs = {}; keys = {}; running = true;
}
function begin(){ S.mode = 'play'; S.t = 0; S.k = S.final ? .4 : 1; S.e = {}; fx = []; ptrs = {}; cur().init(S.e, S.k); beep(520, .12); }
function done(q){
  q = clamp(q, 0, 1);
  if(S.final){
    S.final.scores.push(q); S.final.n++;
    if(S.final.n < 9){ S.mode = 'intro'; S.t = 0; S.e = null; S.last = Math.round(q*100)/10; return; }
    S.final.n = 8; q = avg(S.final.scores, 9);
  }
  var sc = Math.round(q*100)/10;
  S.score = sc; S.medal = medalOf(sc); S.mode = 'judge'; S.t = 0; S.shown = false;
  S.cards = [clamp(sc - .1, 0, 10), sc, clamp(sc + .1, 0, 10)];
  if(sc > best[S.i]){ best[S.i] = sc; try{ localStorage.setItem('bryn-best', JSON.stringify(best)); }catch(e){} }
}
function showEnd(){
  S.shown = true; var a = document.getElementById('endA'), nxt = S.medal > 0 && S.i < 9;
  a.textContent = nxt ? 'Next event' : (S.medal > 0 ? 'Play again' : 'Try again');
  a.onclick = function(){ start(nxt ? S.i + 1 : S.i); };
  document.getElementById('end').classList.add('on');
  if(S.medal) good(); else bad();
}
function menu(){
  running = false; S = null;
  document.getElementById('end').classList.remove('on'); document.getElementById('frame').classList.remove('play');
  var box = document.getElementById('events'); box.innerHTML = '';
  EV.forEach(function(ev, i){
    var b = document.createElement('button'), m = medalOf(best[i]), op = open(i);
    b.className = 'lv' + (m ? ' done' : '') + (op ? '' : ' lock');
    var mark = op ? (m ? ['', '\uD83E\uDD49', '\uD83E\uDD48', '\uD83E\uDD47'][m] : i + 1) : '\uD83D\uDD12';
    if(img.icons) b.innerHTML = '<i class="ic" style="background-position:' + (i % 5)*25 + '% ' + Math.floor(i/5)*100 + '%"></i>' + ev.name + '<br>' + (op ? (m ? mark + ' ' : '') + (best[i] ? best[i].toFixed(1) : '&nbsp;') : mark);
    else b.innerHTML = '<b>' + mark + '</b>' + ev.name + (best[i] ? '<br>' + best[i].toFixed(1) : '');
    if(op) b.onclick = function(){ start(i); };
    box.appendChild(b);
  });
  document.getElementById('title').classList.add('on');
}
document.getElementById('endB').onclick = menu;

// balance used by beam and handstand: a = lean (-1..1 falls), inp = -1/0/1
function bal(e, dt, inp, amp){
  e.nt -= dt; if(e.nt <= 0){ e.nt = rnd(.8, 1.6); e.push = rnd(-1, 1)*amp; }
  e.v += (2*e.a + e.push + inp*3.4)*dt; e.v *= Math.max(0, 1 - 1.2*dt); e.a += e.v*dt;
}
function padOn(){ try{ return !!(window.__bbpad && window.__bbpad.state().pad); }catch(e){ return false; } }   // a game controller is connected
function lean(){ return (held(function(p){ return p.x < 300; }) || keys.ArrowLeft || keys.KeyA ? -1 : 0) + (held(function(p){ return p.x > 660; }) || keys.ArrowRight || keys.KeyD ? 1 : 0); }
function meter(a, zone){
  g.fillStyle = 'rgba(0,0,0,.45)'; rr(300, 58, 360, 30, 15); g.fill();
  g.fillStyle = '#4ad66d'; rr(480 - 170*zone, 62, 340*zone, 22, 11); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(480 + clamp(a, -1, 1)*170, 73, 14, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = Math.abs(a) > zone ? '#e2574c' : INK; g.stroke();
}

// ================= 1. FLOOR ROUTINE =================
EV.push({id:'floor', name:'Floor Routine', how:'Tap anywhere when a marker is inside the gold ring. Stay on the beat!',
  init:function(e, k){ e.n = k < 1 ? 8 : 24; e.notes = []; var t = 2; for(var i = 0; i < e.n; i++){ e.notes.push({t:t, k:i % 4, j:-1}); t += i % 6 === 4 ? .38 : .76; } e.t = 0; e.sum = 0; e.combo = 0; e.spin = 1; e.kind = 0; e.bt = 0; },
  tap:function(e){
    var b = null; e.notes.forEach(function(n){ if(!b && n.j < 0 && Math.abs(n.t - e.t) < .28) b = n; });
    if(!b){ e.combo = 0; if(e.t > 1){ e.sum -= .25; say('Wait for the ring', '#ff9a9a'); } return; }
    var d = Math.abs(b.t - e.t); b.j = d < .1 ? 1 : d < .19 ? .7 : .4; e.sum += b.j; e.combo++; e.spin = 0; e.kind = b.k;
    say(b.j === 1 ? 'PERFECT!' : b.j > .5 ? 'Good!' : 'OK', b.j === 1 ? '#ffd84a' : '#fff'); beep([523, 587, 659, 784][b.k], .14); if(b.j === 1) spark(200, 490, 8);
  },
  down:function(e){ this.tap(e); }, key:function(e, c, d){ if(d) this.tap(e); },
  upd:function(e, dt){
    e.t += dt; e.spin = Math.min(1, e.spin + dt*2);
    e.bt -= dt; if(e.bt <= 0){ e.bt += .76; beep(180, .04, 'square', .02); }
    e.notes.forEach(function(n){ if(n.j < 0 && e.t - n.t > .28){ n.j = 0; e.combo = 0; say('Miss', '#ff9a9a'); } });
    if(e.t > e.notes[e.n - 1].t + 1.3) done(e.sum/e.n);
  },
  draw:function(e){
    gym('floor', '#3a2a8a', '#6a4fd0', '#2f6fd6', 380);
    var u = e.spin, x = 480, hop = Math.sin(u*Math.PI)*110, y = 400 - hop, k = e.kind, ok;
    if(u < 1){   // up: split leap, down: tuck flip, left: cartwheel, star: layout flip
      if(k === 0) ok = fig('bryn-beam', 3, x, 425 - hop, 200);
      else if(k === 1) ok = fig('bryn-tumble', 3, x, 350 - hop, 200, [.5, .5], u*6.283);
      else if(k === 2) ok = fig('bryn-tumble', u < .3 ? 0 : u < .7 ? 1 : 2, x - 70 + u*140, 434, 200);
      else ok = fig('bryn-tumble', 4, x, 340 - hop, 200, [.5, .5], -u*6.283);
      if(!ok) girl(x, y - 70, 1.25, k === 3 ? PO.tuck : k === 1 ? PO.layout : PO.star, u*6.28);
    } else if(!fig('bryn-idle', 0, x, 434 + Math.sin(e.t*8.3)*2, 200)) standing(x, 400 + Math.sin(e.t*8.3)*3, 1.25, PO.salute);
    g.fillStyle = 'rgba(20,10,50,.75)'; rr(20, 450, 920, 80, 40); g.fill();
    g.beginPath(); g.arc(200, 490, 36, 0, 7); g.lineWidth = 8; g.strokeStyle = '#ffd84a'; g.stroke();
    var C = ['#ff5fa2', '#3fe0d0', '#ff9a3d', '#b58cff'];
    e.notes.forEach(function(n){
      if(n.j >= 0) return; var nx = 200 + (n.t - e.t)*280; if(nx > 1000 || nx < 30) return;
      if(fig('arrows', n.k, nx, 490, 64, [.5, .5])) return;
      g.beginPath(); g.arc(nx, 490, 27, 0, 7); g.fillStyle = C[n.k]; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
      if(n.k === 3) star(nx, 490, 17, '#fff'); else arrowG(nx, 490, 15, n.k);
    });
    if(e.combo > 2) txt(e.combo + ' in a row!', 800, 420, 26, '#ffd84a');
    S.hud = Math.min(e.n, e.notes.filter(function(n){ return n.j >= 0; }).length) + ' / ' + e.n;
  }
});

// ================= 2. BALANCE BEAM =================
EV.push({id:'beam', name:'Balance Beam', how:'Hold the left or right button to keep Bryn in the green. Tap LEAP when she reaches a star.',
  init:function(e, k){ e.n = k < 1 ? 2 : 4; e.seg = k < 1 ? 5 : 7; e.T = e.seg*(e.n + 1); e.t = 0; e.a = 0; e.v = 0; e.nt = 1; e.push = 0; e.falls = 0; e.leaps = 0; e.done = []; e.steady = 0; e.leap = 0; e.fall = 0; },
  leapTap:function(e){
    if(e.fall > 0 || e.leap > 0) return;
    for(var j = 0; j < e.n; j++) if(e.done[j] == null && Math.abs(e.t - (j + 1)*e.seg) < .55){ e.done[j] = 1; e.leaps++; e.leap = .7; e.a *= .3; e.v = 0; say('Lovely leap!'); good(); return; }
  },
  down:function(e, p){ if(p.x >= 300 && p.x <= 660) this.leapTap(e); },
  key:function(e, c, d){ if(d && (c === 'Space' || c === 'ArrowUp')) this.leapTap(e); },
  upd:function(e, dt){
    if(e.fall > 0){ e.fall -= dt; return; }
    e.t += dt;
    if(e.leap > 0){ e.leap -= dt; e.steady += dt; }
    else { bal(e, dt, lean(), .9); if(Math.abs(e.a) < .45) e.steady += dt; if(Math.abs(e.a) > 1){ e.falls++; e.fall = 1.2; e.a = 0; e.v = 0; say('Whoops!', '#ff9a9a'); bad(); puff(130 + e.t/e.T*700 + 95, 500, 80); } }
    for(var j = 0; j < e.n; j++) if(e.done[j] == null && e.t > (j + 1)*e.seg + .55){ e.done[j] = 0; say('Missed the leap', '#ff9a9a'); }
    if(e.t >= e.T) done(.5*e.steady/e.T + .5*e.leaps/e.n - .12*e.falls);
  },
  draw:function(e){
    gym('beam', '#5a2a7a', '#b05fc0', '#3a4fa8', 470);
    var bf = frm('gear', 0);
    if(bf){   // the beam art is stretched in the middle so the legs keep their shape
      var bk = 96/bf[3], lw = bf[2]*.42, dw = lw*bk;
      [[0, lw, 92, dw], [lw, bf[2]*.16, 92 + dw, 776 - 2*dw], [bf[2]*.58, lw, 868 - dw, dw]].forEach(function(q){ g.drawImage(img.gear, bf[0] + q[0], bf[1], q[1], bf[3], q[2] - .5, 384, q[3] + 1, 96); });
    } else {
      g.fillStyle = '#5a6475'; g.fillRect(170, 400, 22, 72); g.fillRect(768, 400, 22, 72);
      g.fillStyle = '#e8c890'; rr(100, 385, 760, 22, 8); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
    }
    var X = function(t){ return 130 + t/e.T*700; };
    for(var j = 0; j < e.n; j++){ var near = Math.abs(e.t - (j + 1)*e.seg) < .55 && e.done[j] == null; if(e.done[j] !== 0) star(X((j + 1)*e.seg), 368, near ? 20 + Math.sin(S.t*20)*3 : 15, e.done[j] ? '#9be564' : '#ffd84a'); }
    var x = X(e.t), s = 1.4;
    if(e.fall > 0){ if(!fig('bryn-beam', 5, x, 516, 170)) girl(x + 30, 440, s, PO.sit, 0, 'oops'); }
    else if(e.leap > 0){ var hy = Math.sin(e.leap/.7*Math.PI)*80; if(!fig('bryn-beam', 3, x, 380 - hy, 185)) girl(x, 385 - 30*s - hy, s, PO.split); }
    else {
      var r = e.a*.55, fr = Math.abs(e.a) > .45 ? (e.a < 0 ? 1 : 2) : e.t > e.T - .8 ? 4 : 0;
      if(!fig('bryn-beam', fr, x, 390 - (fr ? 0 : Math.abs(Math.sin(e.t*6))*3), 185, null, fr === 1 || fr === 2 ? r*.5 : r)){ var w = Math.sin(e.t*6)*.3, P = mix(PO.out, PO.out, 0); P.l = [w, 0, -w, 0]; girl(x + Math.sin(r)*54*s, 385 - Math.cos(r)*54*s, s, P, r, Math.abs(e.a) > .6 ? 'oops' : ''); }
    }
    meter(e.a, .45);
    var L = lean();
    button(90, 490, 54, '<', '#4a5fc0', L < 0); button(870, 490, 54, '>', '#4a5fc0', L > 0); button(480, 500, 50, 'LEAP', '#e0449a', e.leap > 0);
    S.hud = 'Leaps ' + e.leaps + ' / ' + e.n;
  }
});

// ================= 3. VAULT =================
EV.push({id:'vault', name:'Vault', how:'Tap fast to run. Tap once on the springboard. Then tap when the needle is in the green to stick the landing.',
  init:function(e, k){ e.n = k < 1 ? 1 : 2; e.i = 0; e.sum = 0; this.reset(e); },
  reset:function(e){ e.ph = 'run'; e.x = 60; e.sp = 0; e.spSum = 0; e.spT = 0; e.bq = -1; e.lq = -1; e.ft = 0; e.wait = 0; e.ned = 0; },
  tap:function(e){
    if(e.ph === 'run' && e.x < 470){ e.sp = Math.min(1, e.sp + .12); beep(300 + e.sp*300, .04, 'square', .03); }
    else if(e.ph === 'run' && e.x >= 535 && e.bq < 0){ e.bq = clamp(1 - Math.abs(e.x - 580)/45, 0, 1); say(e.bq > .6 ? 'BOING!' : 'Boing', e.bq > .6 ? '#ffd84a' : '#fff'); beep(250, .2, 'sine', .07, 700); }
    else if(e.ph === 'fly' && e.lq < 0){ var n = Math.abs(e.ned); e.lq = n < .15 ? 1 : clamp(1 - (n - .15)/.6, 0, 1); beep(700, .1); }
  },
  down:function(e){ this.tap(e); }, key:function(e, c, d){ if(d && c === 'Space') this.tap(e); },
  upd:function(e, dt){
    if(e.ph === 'run'){
      e.sp = Math.max(0, e.sp - .3*dt); if(e.x < 470){ e.spSum += e.sp*dt; e.spT += dt; }
      e.x += (90 + 270*e.sp)*dt; if(e.x >= 625){ e.ph = 'fly'; e.ft = 0; if(e.bq < 0) e.bq = 0; }
    } else if(e.ph === 'fly'){
      e.ft += dt; if(e.lq < 0) e.ned = Math.sin(e.ft*4.2);
      if(e.ft >= 2.4){
        if(e.lq < 0) e.lq = 0; e.ph = 'land'; e.wait = 1.4;
        var r = .3*Math.min(1, (e.spT ? e.spSum/e.spT : 0)/.72) + .3*e.bq + .4*e.lq; e.sum += r;
        if(e.lq > .6){ say('STUCK IT!'); good(); spark(850, 420, 12); } else { say('Wobbly landing', '#ff9a9a'); bad(); puff(915, 440, 80); }
      }
    } else { e.wait -= dt; if(e.wait <= 0){ e.i++; if(e.i >= e.n) done(e.sum/e.n); else this.reset(e); } }
  },
  draw:function(e){
    gym('vault', '#1f4a7a', '#4a9ad0', '#c94a4a', 440);
    if(!img['bg-vault']){ g.fillStyle = '#f2e6c8'; g.fillRect(0, 440, 620, 10); }
    if(!fig('gear', 2, 580, 454, 72)){ g.fillStyle = '#ffb347'; g.beginPath(); g.moveTo(535, 440); g.lineTo(625, 415); g.lineTo(625, 440); g.closePath(); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }
    if(!fig('gear', 1, 728, 456, 150)){ g.fillStyle = '#5a6475'; g.fillRect(708, 360, 24, 80); g.fillStyle = '#7a4a25'; rr(670, 330, 100, 34, 14); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }
    g.fillStyle = '#3d7bd6'; rr(790, img['bg-vault'] ? 446 : 428, 150, 16, 6); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
    if(e.ph === 'run'){
      if(e.x >= 535 && e.bq < 0) txt('TAP!', 580, 380, 34, '#ffd84a');
      var f = Math.floor(e.x/28) % 2;
      if(!fig('bryn-run', Math.floor(e.x/22) % 4, e.x, 450, 165)) standing(e.x, 438, 1.05, f ? PO.run1 : PO.run2);
      g.fillStyle = 'rgba(0,0,0,.45)'; rr(60, 60, 300, 30, 15); g.fill(); g.fillStyle = e.sp > .7 ? '#4ad66d' : '#ffb347'; rr(64, 64, Math.max(22, 292*e.sp), 22, 11); g.fill(); txt('SPEED', 210, 75, 16);
    } else if(e.ph === 'fly'){
      var u = e.ft/2.4, x = lerp(625, 850, u), y = 430 - Math.sin(u*Math.PI)*(170 + 80*e.bq), rot = u*6.283*(e.bq > .5 ? 2 : 1);
      if(!fig('bryn-tumble', u > .1 && u < .9 ? 3 : 4, x, y - 70, 165, [.5, .5], rot)) girl(x, y - 40, 1.05, u > .12 && u < .88 ? PO.tuck : PO.layout, rot);
      g.fillStyle = 'rgba(0,0,0,.5)'; rr(290, 56, 380, 34, 17); g.fill(); g.fillStyle = '#ffb347'; rr(480 - 128, 61, 256, 24, 12); g.fill(); g.fillStyle = '#4ad66d'; rr(480 - 30, 61, 60, 24, 12); g.fill();
      var nx = 480 + e.ned*180; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(nx, 96); g.lineTo(nx - 13, 52); g.lineTo(nx + 13, 52); g.closePath(); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
      if(e.lq < 0) txt('Tap in the green!', 480, 124, 24, '#ffd84a'); else txt(e.lq > .6 ? 'Nice!' : 'Hmm...', 480, 124, 24);
    } else {
      if(e.lq > .6){ if(!fig('bryn-tumble', 5, 850, 434, 165)) standing(850, 430, 1.05, PO.salute); }
      else if(!fig('bryn-oops', 0, 850, 458, 135)) girl(850, 412, 1.05, PO.sit, 0, 'oops');
    }
    S.hud = 'Vault ' + Math.min(e.n, e.i + 1) + ' / ' + e.n;
  }
});

// ================= 4. UNEVEN BARS =================
EV.push({id:'bars', name:'Uneven Bars', how:'Bryn swings by herself. Tap to let go when she is at the top of her swing, inside the gold zone.',
  init:function(e, k){ e.n = k < 1 ? 2 : 5; e.i = 0; e.sum = 0; e.falls = 0; e.tries = 0; e.t = 0; e.ph = 'swing'; e.ft = 0; e.rq = 0; e.ra = 0; e.lock = .4; e.sl = 0; },
  ang:function(e){ return 1.15*Math.sin(e.t*3); },
  tap:function(e){
    if(e.ph !== 'swing' || e.lock > 0) return;
    e.idle = 0; var a = this.ang(e); e.ra = a; e.rq = a < .35 ? 0 : Math.min(1, (a - .35)/.6); e.ft = 0;
    if(e.rq > 0){ e.ph = 'fly'; beep(500, .25, 'sine', .06, 900); } else { e.ph = 'fall'; e.falls++; e.tries++; say('Too early!', '#ff9a9a'); bad(); }
  },
  down:function(e){ this.tap(e); }, key:function(e, c, d){ if(d && c === 'Space') this.tap(e); },
  upd:function(e, dt){
    e.t += dt; e.lock -= dt; e.sl = Math.max(0, e.sl - dt*1100);
    if(e.ph === 'swing'){ e.idle = (e.idle || 0) + dt; if(e.idle > 10){ e.idle = 0; say('Tap to let go!', '#ff9a9a'); e.tries++; if(e.tries >= 2){ this.next(e); return; } } }
    if(e.ph === 'fly'){ e.ft += dt; if(e.ft >= .8){ e.sum += .4 + .6*e.rq; say(e.rq > .9 ? 'PERFECT CATCH!' : 'Caught it!', e.rq > .9 ? '#ffd84a' : '#fff'); good(); this.next(e); } }
    else if(e.ph === 'fall'){ e.ft += dt; if(e.ft >= 1.3){ if(e.tries >= 3) this.next(e); else { e.ph = 'swing'; e.t = 1.25; e.lock = .4; } } }
  },
  next:function(e){ e.i++; e.tries = 0; if(e.i >= e.n){ done(e.sum/e.n - .15*e.falls); return; } e.ph = 'swing'; e.t = -.25; e.lock = .35; e.sl = 350; },
  draw:function(e){
    gym('bars', '#234a5a', '#3f9c9c', '#3a4fa8', 470);
    var yA = e.i % 2 ? 270 : 200, yB = e.i % 2 ? 200 : 270, xA = 300 + e.sl, xB = 650 + e.sl, s = 1.25, a = this.ang(e);
    var hb = frm('gear', 3), lb = frm('gear', 4), art = !!frm('bryn-bars', 0);
    if(hb && lb){ var kb = 272/hb[3]; [[xA, yA], [xB, yB]].forEach(function(b){ var hi = b[1] < 240; fig('gear', hi ? 3 : 4, b[0], b[1], (hi ? hb : lb)[3]*kb*(hi ? 1 : .96), [.5, .045]); }); }
    else [[xA, yA], [xB, yB]].forEach(function(b){ g.fillStyle = '#5a6475'; g.fillRect(b[0] - 7, b[1], 14, 470 - b[1]); g.beginPath(); g.arc(b[0], b[1], 11, 0, 7); g.fillStyle = '#e8c890'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); });
    if(!img['bg-bars']){ g.fillStyle = '#3d7bd6'; rr(120, 458, 720, 16, 6); g.fill(); }
    if(e.ph === 'swing'){
      g.beginPath(); g.arc(xA, yA, art ? 200 : 84*s + 12, Math.PI/2 - 1.15, Math.PI/2 - .95); g.lineWidth = 16; g.strokeStyle = 'rgba(255,216,74,.9)'; g.lineCap = 'round'; g.stroke();
      if(a > .9 && e.lock <= 0) txt('LET GO!', xA + 150, yA - 30, 32, '#ffd84a');
      var hx = xA + Math.sin(a)*84*s, hy = yA + Math.cos(a)*84*s;
      if(!(a > .4 ? fig('bryn-bars', 1, xA, yA, 172, [.21, .03], .75 - a) : a < -.3 ? fig('bryn-bars', 2, xA, yA, 172, [.64, .03], -.5 - a) : fig('bryn-bars', 0, xA, yA, 172, [.56, .03], -a))) girl(hx, hy, s, PO.layout, -a);
    } else if(e.ph === 'fly'){
      var u = e.ft/.8, x0 = xA + Math.sin(e.ra)*60, y0 = yA + Math.cos(e.ra)*60, x = lerp(x0, xB, u), y = lerp(y0, yB + 50, u) - Math.sin(u*Math.PI)*70;
      if(!fig('bryn-bars', 3, x, y, 172, [.5, .5], lerp(-.6, .3, u))) girl(x, y, s, u < .8 ? PO.tuck : PO.layout, -e.ra + u*6.283);
    } else {
      var fx0 = xA + Math.sin(e.ra)*84, fy = Math.min(430, yA + 80 + e.ft*e.ft*900);
      if(!fig('bryn-oops', 0, fx0, fy + 45, 118)) girl(fx0, fy, s, PO.sit, 0, 'oops');
    }
    S.hud = 'Bar ' + Math.min(e.n, e.i + 1) + ' / ' + e.n;
  }
});

// ================= 5. TRAMPOLINE =================
var TRICK = ['TUCK', 'STRADDLE', 'TWIST', 'FLIP'];
EV.push({id:'tramp', name:'Trampoline', how:'In the air, swipe the way the arrow points to do a trick. Tap just as Bryn lands on the X to bounce higher.',
  init:function(e, k){ e.n = k < 1 ? 3 : 8; e.T = 1.9; e.t = -1.2; e.tr = []; e.ld = []; e.want = []; for(var i = 0; i < e.n; i++) e.want.push(ri(4)); e.did = -1; e.pow = .2; e.sw = null; },
  swipe:function(e, dir){
    var j = Math.floor(e.t/e.T), u = e.t/e.T - j;
    if(e.t < 0 || j >= e.n || e.tr[j] != null || u < .08 || u > .82) return;
    e.tr[j] = dir === e.want[j] ? 1 : .3; e.did = dir;
    if(e.tr[j] === 1){ say(TRICK[dir] + '!', null, 535); good(); } else { say('Wrong way', '#ff9a9a', 535); bad(); }
  },
  land:function(e){
    var L = e.ld.length; if(L >= e.n) return false; var d = Math.abs(e.t - (L + 1)*e.T); if(d >= .25) return false;
    e.ld.push(d < .12 ? 1 : .6); e.pow = Math.min(1, e.pow + (d < .12 ? .14 : .07)); say(d < .12 ? 'ON THE X!' : 'Good bounce', d < .12 ? '#ffd84a' : '#fff', 535); beep(160, .25, 'sine', .08, 500); spark(480, 450, 8); return true;
  },
  down:function(e, p){ if(!this.land(e)) e.sw = {x:p.x, y:p.y}; },
  move:function(e, p){ if(!e.sw) return; var dx = p.x - e.sw.x, dy = p.y - e.sw.y; if(Math.hypot(dx, dy) > 45){ e.sw = null; this.swipe(e, Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : (dy < 0 ? 0 : 1)); } },
  up:function(e){ e.sw = null; },
  key:function(e, c, d){ if(!d) return; var i = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(c); if(i >= 0) this.swipe(e, i); else if(c === 'Space') this.land(e); },
  upd:function(e, dt){
    var j0 = Math.floor(e.t/e.T); e.t += dt; var j = Math.floor(e.t/e.T), u = e.t/e.T - j;
    if(j !== j0){ e.did = -1; }
    if(e.t >= 0 && j < e.n && e.tr[j] == null && u > .82) e.tr[j] = 0;
    if(e.ld.length < e.n && e.t > (e.ld.length + 1)*e.T + .25){ e.ld.push(0); say('Missed the X', '#ff9a9a', 535); }
    if(e.ld.length >= e.n) done(.6*avg(e.tr, e.n) + .4*avg(e.ld, e.n));
  },
  draw:function(e){
    gym('trampoline', '#1f5a8a', '#5fc0e0', '#2a8a6a', 500);
    var j = Math.floor(e.t/e.T), u = e.t < 0 ? 0 : e.t/e.T - j, h = 150 + e.pow*150, air = e.t < 0 ? 0 : h*4*u*(1 - u), dip = air < 14 ? 14 - air : 0;
    var TY = frm('gear', 5) ? 432 : 450;   // height of the trampoline bed
    if(!fig('gear', 5, 480, TY + dip*.4, 156, [.5, .2])){
      g.fillStyle = '#5a6475'; g.fillRect(250, 450, 14, 50); g.fillRect(696, 450, 14, 50);
      g.beginPath(); g.moveTo(250, 450); g.quadraticCurveTo(480, 450 + dip*2.4, 710, 450); g.lineWidth = 10; g.strokeStyle = '#2b1840'; g.stroke(); g.lineWidth = 6; g.strokeStyle = '#ff7ab8'; g.stroke();
    }
    txt('X', 480, TY + 2 + dip, 34, '#ffd84a');
    var tl = (e.ld.length + 1)*e.T - e.t;
    if(tl > 0 && tl < .9 && e.ld.length < e.n){ g.beginPath(); g.arc(480, TY + 2, 26 + tl*90, 0, 7); g.lineWidth = 6; g.strokeStyle = tl < .14 ? '#4ad66d' : 'rgba(255,255,255,.8)'; g.stroke(); }
    var y = TY + dip - air, s = 1.3, d = e.did, rot = d === 3 ? u*6.283 : 0, P = d === 0 ? PO.tuck : d === 1 ? PO.strad : PO.salute;
    g.save(); g.translate(480, y - 54*s); if(d === 2) g.scale(Math.cos(u*12.566), 1);
    g.translate(-480, -(y - 54*s));
    if(!fig('bryn-air', d === 0 ? 1 : d === 1 ? 2 : d === 2 ? 3 : 0, 480, y - 98, 190, [.5, .5], rot)) girl(480, y - 54*s, s, P, rot);
    g.restore();
    if(e.t < 0) txt('Get ready...', 480, 110, 34);
    else if(j < e.n && e.tr[j] == null && u < .82){ g.fillStyle = 'rgba(20,10,50,.7)'; rr(70, 150, 220, 130, 22); g.fill(); if(!fig('arrows', Math.min(2, e.want[j]), 180, 202, 80, [.5, .5], e.want[j] === 3 ? Math.PI : 0)) arrowG(180, 202, 36, e.want[j]); txt('SWIPE: ' + TRICK[e.want[j]], 180, 260, 21, '#ffd84a'); }
    S.hud = 'Bounce ' + Math.min(e.n, Math.max(1, j + 1)) + ' / ' + e.n;
  }
});

// ================= 6. RIBBON DANCE =================
function shape(k){
  var p = [], i, t;
  if(k === 0) for(i = 0; i <= 48; i++){ t = i/48*6.283 - 1.571; p.push([480 + Math.cos(t)*150, 265 + Math.sin(t)*150]); }
  else if(k === 1) for(i = 0; i <= 64; i++){ t = i/64*6.283; p.push([480 + Math.sin(t)*240, 265 + Math.sin(2*t)*120]); }
  else if(k === 2) for(i = 0; i <= 50; i++){ t = i/50; p.push([170 + t*620, 265 - Math.sin(t*9.42)*120]); }
  else if(k === 3) for(i = 0; i <= 60; i++){ t = i/60*6.283; p.push([480 + 160*Math.pow(Math.sin(t), 3)/1, 250 - 10*(13*Math.cos(t) - 5*Math.cos(2*t) - 2*Math.cos(3*t) - Math.cos(4*t))]); }
  else for(i = 0; i <= 60; i++){ var e = Math.floor(i/6), f = i/6 - e, a0 = -1.571 + e*.6283, a1 = a0 + .6283, r0 = e % 2 ? 72 : 170, r1 = e % 2 ? 170 : 72; p.push([lerp(480 + Math.cos(a0)*r0, 480 + Math.cos(a1)*r1, f), lerp(270 + Math.sin(a0)*r0, 270 + Math.sin(a1)*r1, f)]); }
  return p;
}
function segDist(p, a, b){ var dx = b[0] - a[0], dy = b[1] - a[1], l = dx*dx + dy*dy, t = l ? clamp(((p.x - a[0])*dx + (p.y - a[1])*dy)/l, 0, 1) : 0; return Math.hypot(p.x - a[0] - t*dx, p.y - a[1] - t*dy); }
EV.push({id:'ribbon', name:'Ribbon Dance', how:'Put your finger on START and trace the glowing shape. Stay on the line!',
  init:function(e, k){ e.list = k < 1 ? [ri(5)] : [0, 2, 1, 3]; e.i = 0; e.sum = 0; this.load(e); },
  load:function(e){ e.pts = shape(e.list[e.i]); e.next = 0; e.tl = 14; e.ds = 0; e.dn = 0; e.trail = []; e.pen = null; e.wait = 0; },
  track:function(e, p){
    if(e.wait > 0) return; e.pen = {x:p.x, y:p.y}; e.trail.push([p.x, p.y]); if(e.trail.length > 26) e.trail.shift();
    var n0 = e.next; while(e.next < e.pts.length && Math.hypot(p.x - e.pts[e.next][0], p.y - e.pts[e.next][1]) < 48) e.next++;
    if(e.next > n0 && e.next % 6 === 0) beep(500 + e.next*8, .06, 'sine', .04);
    if(e.next > 0 && e.next < e.pts.length){ var m = 120; for(var q = Math.max(1, e.next - 5); q <= e.next; q++) m = Math.min(m, segDist(p, e.pts[q - 1], e.pts[q])); e.ds += m; e.dn++; }
    if(e.next >= e.pts.length) this.fin(e);
  },
  fin:function(e){
    var q = e.next/e.pts.length*clamp(1.25 - (e.dn ? e.ds/e.dn : 70)/70, .5, 1); e.sum += q; e.wait = 1; e.q = q;
    if(q > .75){ say('Beautiful!'); good(); } else if(q > .4) say('Nice try!', '#fff'); else { say('Out of time', '#ff9a9a'); bad(); }
  },
  down:function(e, p){ this.track(e, p); }, move:function(e, p){ this.track(e, p); },
  upd:function(e, dt){
    if(e.wait > 0){ e.wait -= dt; if(e.wait <= 0){ e.i++; if(e.i >= e.list.length) done(e.sum/e.list.length); else this.load(e); } return; }
    e.tl -= dt; if(e.tl <= 0) this.fin(e);
  },
  draw:function(e){
    gym('ribbon', '#3a1a5a', '#a03fa0', '#5a2a7a', 470);
    var P = e.pts, i;
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); for(i = 0; i < P.length; i++) g.lineTo(P[i][0], P[i][1]); g.lineWidth = 30; g.strokeStyle = 'rgba(255,255,255,.22)'; g.stroke(); g.lineWidth = 6; g.setLineDash([4, 16]); g.strokeStyle = '#fff'; g.stroke(); g.setLineDash([]);
    if(e.next > 1){ g.beginPath(); for(i = 0; i < e.next; i++) g.lineTo(P[i][0], P[i][1]); g.lineWidth = 16; g.strokeStyle = '#ffd84a'; g.stroke(); }
    if(e.next < P.length){ var q = P[e.next]; g.beginPath(); g.arc(q[0], q[1], 22 + Math.sin(S.t*8)*5, 0, 7); g.fillStyle = e.next ? '#3fe0d0' : '#4ad66d'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke(); if(!e.next) txt('START', q[0], q[1] - 42, 22, '#4ad66d'); }
    if(e.trail.length > 1){ g.beginPath(); e.trail.forEach(function(t, n){ g.lineTo(t[0] + Math.sin(S.t*14 + n*.9)*7, t[1] + Math.cos(S.t*14 + n*.9)*7); }); g.lineWidth = 9; g.strokeStyle = '#ff5fa2'; g.stroke(); }
    var px = e.pen ? e.pen.x : 480, fr = e.wait > 0 && e.q > .75 ? 3 : !e.pen ? 0 : px < 420 || px > 540 ? 2 : 1;
    if(!fig('bryn-ribbon', fr, 480, 554, 142, null, 0, fr === 2 && px > 540)){ var A = mix(PO.stand, PO.stand, 0); A.a = [e.pen ? clamp((px - 480)/200, -1, 1)*1.2 + 3.14 : 2.7, 0, -.3, 0]; standing(480, 540, .75, A); }
    S.hud = 'Shape ' + Math.min(e.list.length, e.i + 1) + ' / ' + e.list.length + '   Time ' + Math.ceil(Math.max(0, e.tl));
  }
});

// ================= 7. CARTWHEEL DASH =================
EV.push({id:'dash', name:'Cartwheel Dash', how:'Tap JUMP to hop over blocks. Tap SLIDE to go under bars. Grab the stars!',
  init:function(e, k){
    e.T = k < 1 ? 12 : 32; e.t = 0; e.obs = []; e.stars = []; var x = 760, end = 330*e.T - 250;
    while(x < end){ var kind = Math.random() < .5 ? 'block' : 'bar', gap = rnd(500, 720); e.obs.push({x:x, kind:kind, hit:0, v:e.obs.length % 3}); if(kind === 'block') e.stars.push({x:x, h:135, got:0}); e.stars.push({x:x + gap/2, h:36, got:0, b:e.obs.length % 3 === 0}); x += gap; }
    e.y = 0; e.vy = 0; e.slide = 0; e.hits = 0; e.got = 0; e.stun = 0;
  },
  jump:function(e){ if(e.y === 0 && e.slide <= 0){ e.vy = 580; e.y = .01; beep(400, .15, 'sine', .05, 800); } },
  slideGo:function(e){ if(e.y === 0 && e.slide <= 0){ e.slide = .75; beep(300, .2, 'sawtooth', .03, 150); } },
  down:function(e, p){ if(p.x < 480) this.slideGo(e); else this.jump(e); },
  key:function(e, c, d){ if(!d) return; if(c === 'ArrowUp' || c === 'Space') this.jump(e); if(c === 'ArrowDown') this.slideGo(e); },
  upd:function(e, dt){
    e.t += dt; e.stun -= dt; e.slide -= dt;
    if(e.y > 0){ e.vy -= 1500*dt; e.y += e.vy*dt; if(e.y <= 0){ e.y = 0; e.vy = 0; } }
    var sc = 330*e.t;
    e.obs.forEach(function(o){ var dx = o.x - sc - 200; if(o.hit || Math.abs(dx) > 38) return; if(o.kind === 'block' ? e.y < 50 : e.slide <= 0){ o.hit = 1; e.hits++; e.stun = .5; say(o.kind === 'block' ? 'Bonk! Jump the blocks' : 'Bonk! Slide under bars', '#ff9a9a'); bad(); } });
    e.stars.forEach(function(s){ var dx = s.x - sc - 200; if(s.got || Math.abs(dx) > 38) return; if(s.h < 60 ? e.y < 70 : e.y > 50){ s.got = 1; e.got++; beep(900, .08, 'sine', .05, 1300); spark(200, 440 - s.h, 5); } });
    if(e.t >= e.T) done(.55*Math.max(0, 1 - e.hits/Math.max(1, e.obs.length*.6)) + .45*e.got/Math.max(1, e.stars.length));
  },
  draw:function(e){
    var sc = 330*e.t, im = img['bg-dash'];
    if(im){ var bw = im.width*H/im.height, o = -(sc*.5 % bw); g.drawImage(im, o, 0, bw, H); g.drawImage(im, o + bw, 0, bw, H); }
    else { gym('dash', '#7a3a1a', '#e09a4a', '#3d7bd6', 440); for(var i = 0; i < 8; i++){ var lx = ((i*160 - sc) % 1280 + 1280) % 1280 - 160; g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(lx, 440, 80, 12); } }
    e.obs.forEach(function(o){
      var x = o.x - sc; if(x < -80 || x > 1040) return;
      if(o.kind === 'block'){ if(!fig('dash-things', [0, 1, 3][o.v], x, 447, 66)){ g.fillStyle = o.hit ? '#888' : '#ff7ab8'; rr(x - 30, 386, 60, 54, 10); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); } }
      else if(!figBox('dash-things', 2, x, 447, 176, 150, true)){ g.fillStyle = '#5a6475'; g.fillRect(x - 6, 300, 12, 140); g.fillStyle = o.hit ? '#888' : '#ffd84a'; rr(x - 44, 322, 88, 22, 10); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; for(var n = 0; n < 3; n++) g.fillRect(x - 30 + n*26, 322, 9, 22); }
    });
    e.stars.forEach(function(s){ var x = s.x - sc; if(s.got || x < -40 || x > 1000) return; if(!fig('dash-things', s.b ? 5 : 4, x, 440 - s.h, s.b ? 54 : 46, [.5, .5])) star(x, 440 - s.h, 20, '#ffd84a', S.t*2); });
    var y = 440 - e.y, blink = e.stun > 0 && Math.floor(S.t*16) % 2;
    if(!blink){
      if(e.slide > 0){ if(!fig('bryn-poses', 0, 200, 447, 150)) girl(190, 424, 1, PO.layout, 1.45); }
      else if(e.y > 0){ if(!fig('bryn-tumble', 3, 200, y - 58, 150, [.5, .5], e.t*8)) girl(200, y - 50, 1, PO.tuck, e.t*8); }
      else { var f = Math.floor(e.t*7) % 3; if(!fig('bryn-tumble', f, 200, 447, 150)) girl(200, 440 - 62, 1, PO.star, e.t*7); }
    }
    button(110, 490, 58, 'SLIDE', '#4a5fc0', e.slide > 0); button(850, 490, 58, 'JUMP', '#e0449a', e.y > 0);
    S.hud = 'Stars ' + e.got + '   Time ' + Math.ceil(Math.max(0, e.T - e.t));
  }
});

// ================= 8. HANDSTAND HOLD =================
EV.push({id:'hand', name:'Handstand Hold', how:'Hold the left or right button to keep the handstand steady. Tap the silly things before they reach Bryn!',
  init:function(e, k){ e.T = k < 1 ? 10 : 28; e.t = 0; e.a = 0; e.v = 0; e.nt = 1; e.push = 0; e.falls = 0; e.steady = 0; e.fall = 0; e.d = []; e.nd = 2.2; e.shoo = 0; },
  dpos:function(d){ var u = d.t/2.8; return {x:lerp(d.x0, 480, u), y:lerp(d.y0, 190, u) + Math.sin(d.t*7)*14}; },
  inp:function(){ return (held(function(p){ return p.x < 220 && p.y > 360; }) || keys.ArrowLeft || keys.KeyA ? -1 : 0) + (held(function(p){ return p.x > 740 && p.y > 360; }) || keys.ArrowRight || keys.KeyD ? 1 : 0); },
  down:function(e, p){ for(var i = 0; i < e.d.length; i++){ var q = this.dpos(e.d[i]); if(Math.hypot(p.x - q.x, p.y - q.y) < 62){ e.d.splice(i, 1); e.shoo++; say('Shoo!', '#fff'); beep(900, .08); spark(q.x, q.y, 6, '#fff'); return; } } },
  key:function(e, c, d){ if(!d || c !== 'Space' || !e.d.length) return; var b = 0, i; for(i = 1; i < e.d.length; i++) if(e.d[i].t > e.d[b].t) b = i; var q = this.dpos(e.d[b]); if(q.x > 40 && q.x < 920) this.down(e, q); },   // Space (X on a controller) shoos the closest silly thing once it is on screen
  upd:function(e, dt){
    if(e.fall > 0){ e.fall -= dt; return; }
    e.t += dt; bal(e, dt, this.inp(), .7); if(Math.abs(e.a) < .4) e.steady += dt;
    if(Math.abs(e.a) > 1){ e.falls++; e.fall = 1.2; e.a = 0; e.v = 0; e.d = []; say('Timber!', '#ff9a9a'); bad(); puff(590, 452, 90); }
    e.nd -= dt; if(e.nd <= 0 && e.t < e.T - 3){ e.nd = rnd(2.6, 4); var side = Math.random() < .5 ? -1 : 1; e.d.push({k:ri(4), side:side, t:0, x0:side > 0 ? 990 : -30, y0:rnd(70, 150)}); }
    for(var i = e.d.length - 1; i >= 0; i--){ var d = e.d[i]; d.t += dt; if(d.t >= 2.8){ e.v -= 1.5*d.side; say(['Tickle!', 'Tickle!', 'Bonk!', 'ACHOO!'][d.k], '#ff9a9a'); bad(); e.d.splice(i, 1); } }
    if(e.t >= e.T) done(e.steady/e.T*1.05 - .12*e.falls);
  },
  draw:function(e){
    gym('trampoline', '#1a5a4a', '#4ac0a0', '#3a4fa8', 470);
    g.fillStyle = '#3d7bd6'; rr(280, 462, 400, 16, 6); g.fill();
    var s = 1.3, fr = Math.abs(e.a) > .4 ? (e.a < 0 ? 1 : 2) : 0;
    if(e.fall > 0){ if(!fig('bryn-handstand', 3, 480, 476, 190)) girl(500, 430, s, PO.sit, 0, 'oops'); }
    else if(!hstand(e.a*.6)){ var r = e.a*.6; girl(480 + Math.sin(r)*84*s, 462 - Math.cos(r)*84*s, s, PO.layout, Math.PI + r, Math.abs(e.a) > .6 ? 'oops' : ''); }
    var self = this;
    e.d.forEach(function(d){
      var q = self.dpos(d), art = fig('distract', d.k, q.x, q.y, 84, [.5, .5]);
      g.lineWidth = 4; g.strokeStyle = INK;
      if(art){} else if(d.k === 0){ var w = Math.abs(Math.sin(S.t*14))*.7 + .3; g.fillStyle = '#ff9a3d'; [-1, 1].forEach(function(m){ g.beginPath(); g.ellipse(q.x + m*18*w, q.y - 6, 18*w, 24, 0, 0, 7); g.fill(); g.stroke(); }); g.fillStyle = INK; g.fillRect(q.x - 3, q.y - 22, 6, 36); }
      else if(d.k === 1){ g.save(); g.translate(q.x, q.y); g.rotate(Math.sin(S.t*5)*.5); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, 12, 34, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, -30); g.lineTo(0, 44); g.stroke(); g.restore(); }
      else if(d.k === 2){ g.fillStyle = '#e2574c'; g.beginPath(); g.arc(q.x, q.y, 26, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(q.x, q.y, 26, -.6, 1.2); g.strokeStyle = '#fff'; g.stroke(); }
      else { g.fillStyle = '#d8f0c0'; [[-20, 4, 20], [6, -12, 26], [24, 8, 18]].forEach(function(c){ g.beginPath(); g.arc(q.x + c[0], q.y + c[1], c[2], 0, 7); g.fill(); g.stroke(); }); txt('achoo', q.x + 4, q.y, 15, INK, 'center', false); }
      g.beginPath(); g.arc(q.x, q.y, 46, 0, 7); g.setLineDash([8, 8]); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.8)'; g.stroke(); g.setLineDash([]);
    });
    meter(e.a, .4);
    var L = this.inp(); button(100, 480, 60, '<', '#4a5fc0', L < 0); button(860, 480, 60, '>', '#4a5fc0', L > 0);
    S.hud = 'Hold ' + Math.ceil(Math.max(0, e.T - e.t));
  }
});

// ================= 9. CHALK AND STRETCH =================
var POSE = ['CHALK', 'SPLITS', 'BRIDGE', 'STRETCH'];
EV.push({id:'chalk', name:'Chalk and Stretch', how:'Bryn does a move. Tap the button with the same move as fast as you can!',
  init:function(e, k){ e.n = k < 1 ? 5 : 12; e.short = k < 1; e.i = 0; e.sum = 0; e.ph = 'wait'; e.w = 1.2; e.want = -1; e.rt = 0; e.res = 0; e.tl = 1.9; },
  result:function(e, q, msg){ e.sum += q; e.res = q; e.ph = 'show'; e.w = .7; e.i++; if(q > 0){ say(msg, q > .9 ? '#ffd84a' : '#fff'); good(); } else { say(msg, '#ff9a9a'); bad(); } },
  pick:function(e, b){
    if(e.ph !== 'go' || b < 0 || b > 3) return;
    if(b === e.want) this.result(e, e.rt < .7 ? 1 : Math.max(.5, 1 - (e.rt - .7)/(e.tl - .7)*.5), e.rt < .7 ? 'FAST!' : 'Yes!'); else this.result(e, 0, 'Oops, that was ' + POSE[e.want]);
  },
  down:function(e, p){ if(p.y > 415) this.pick(e, Math.floor((p.x - 40)/220)); },
  key:function(e, c, d){ if(!d) return; if(c.indexOf('Digit') === 0) this.pick(e, +c.slice(5) - 1); else if(c === 'KeyA') this.pick(e, 1); else if(c === 'KeyD') this.pick(e, 2); },   // a controller sends LT, LB, RB, RT as 1, A, D, 4
  upd:function(e, dt){
    if(e.ph === 'wait'){ e.w -= dt; if(e.w <= 0){ var w; do{ w = ri(4); }while(w === e.want); e.want = w; e.ph = 'go'; e.rt = 0; e.tl = e.short ? 1.7 : 2 - .07*e.i; beep(700, .08); } }
    else if(e.ph === 'go'){ e.rt += dt; if(e.rt > e.tl) this.result(e, 0, 'Too slow!'); }
    else { e.w -= dt; if(e.w <= 0){ if(e.i >= e.n) done(e.sum/e.n); else { e.ph = 'wait'; e.w = rnd(.6, 1.2); } } }
  },
  draw:function(e){
    gym('floor', '#5a3a1a', '#d0a04a', '#3a4fa8', 380);
    if(e.ph === 'wait'){ if(!fig('bryn-idle', 1, 480, 406, 234)) standing(480, 380, 1.4, PO.stand); txt('Ready...', 480, 120, 36); }
    else {
      poseFig(e.want, 480, frm('bryn-poses', 0) ? 406 : 385, 1.45); txt(POSE[e.want] + '!', 480, 120, 46, '#ffd84a');
      if(e.ph === 'go'){ g.fillStyle = 'rgba(0,0,0,.45)'; rr(330, 150, 300, 16, 8); g.fill(); g.fillStyle = '#4ad66d'; rr(330, 150, Math.max(16, 300*(1 - e.rt/e.tl)), 16, 8); g.fill(); }
    }
    for(var b = 0; b < 4; b++){
      var x = 40 + b*220, hot = e.ph === 'show' && b === e.want;
      g.fillStyle = 'rgba(0,0,0,.35)'; rr(x + 5, 427, 210, 122, 20); g.fill();
      g.fillStyle = hot ? (e.res ? '#4ad66d' : '#e2574c') : ['#e0449a', '#4a5fc0', '#2f9c8f', '#e08a2f'][b]; rr(x + 5, 420, 210, 122, 20); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
      if(frm('bryn-poses', 0)){ poseFig(b, x + 110, 514, .54); txt(POSE[b], x + 110, 527, 19); } else { poseFig(b, x + 60, 528, .62); txt(POSE[b], x + 150, 482, 21); }
      if(padOn()){ g.fillStyle = 'rgba(0,0,0,.6)'; rr(x + 14, 428, 46, 26, 10); g.fill(); txt(['LT', 'LB', 'RB', 'RT'][b], x + 37, 442, 15); }
    }
    S.hud = Math.min(e.n, e.i + (e.ph === 'show' ? 0 : 1)) + ' / ' + e.n;
  }
});

// ================= 10. ALL-AROUND FINAL (the nine events, short, back to back) =================
EV.push({id:'final', name:'All-Around Final', how:'All nine events, short and back to back. Go for the big trophy!'});

// ---------- judges ----------
function judges(){
  var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a1a6a'); gr.addColorStop(1, '#8a3fb0');
  if(img['bg-final']) g.drawImage(img['bg-final'], 0, 0, W, H); else { g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  g.fillStyle = 'rgba(10,5,30,.5)'; g.fillRect(0, 0, W, H);
  var t = S.t, col = ['#3d7bd6', '#e0449a', '#2f9c8f'], art = !!frm('judges', 0), m = S.medal, i;
  txt(S.i === 9 ? 'All-Around Final' : EV[S.i].name, 480, art ? 30 : 40, art ? 26 : 30, '#fff');
  for(i = 0; i < 3; i++){
    var x = 250 + i*230, y = 255, up = t > .4 + i*.45;
    if(art){
      // each judge holds a blank card: the score is written on it, then they react
      var react = t > 1.9 && frm('judges-react', 0), f = frm('judges', i), jw = 195*f[2]/f[3];
      if(react){
        fig('judges-react', i + (m ? 0 : 3), x, 250, 195);
        g.fillStyle = '#fff'; rr(x - 44, 206, 88, 50, 10); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); txt(S.cards[i].toFixed(1), x, 232, 32, INK, 'center', false);
      } else {
        fig('judges', i, x, 250, 195);
        if(up) txt(S.cards[i].toFixed(1), x + ([.01, .02, .045][i])*jw, 250 - 195*[.325, .32, .3][i], 30, INK, 'center', false);
      }
      continue;
    }
    g.fillStyle = col[i]; rr(x - 55, y - 40, 110, 110, 30); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.arc(x, y - 72, 40, 0, 7); g.fillStyle = ['#f6c9a4', '#c98f66', '#f2d2b0'][i]; g.fill(); g.stroke();
    g.fillStyle = ['#555', '#7a2a1a', '#ddd'][i]; g.beginPath(); g.arc(x, y - 82, 40, Math.PI, 0); g.fill(); g.stroke();
    g.fillStyle = INK; g.lineWidth = 3;
    if(i === 0){ g.strokeRect(x - 26, y - 78, 20, 14); g.strokeRect(x + 6, y - 78, 20, 14); g.fillRect(x - 12, y - 52, 24, 4); }
    else if(i === 1){ g.beginPath(); g.arc(x - 14, y - 72, 5, 0, 7); g.arc(x + 14, y - 72, 5, 0, 7); g.fill(); g.beginPath(); g.arc(x, y - 60, 14, 0, Math.PI); g.fill(); }
    else { g.beginPath(); g.moveTo(x - 22, y - 70); g.lineTo(x - 8, y - 70); g.moveTo(x + 8, y - 70); g.lineTo(x + 22, y - 70); g.stroke(); g.beginPath(); g.arc(x, y - 54, 5, 0, 7); g.stroke(); txt('z z', x + 52, y - 110, 20, '#fff'); }
    if(up){ g.fillStyle = '#fff'; rr(x - 48, y - 20, 96, 70, 10); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); txt(S.cards[i].toFixed(1), x, y + 16, 36, INK, 'center', false); }
  }
  if(!art){ g.fillStyle = '#7a4a25'; rr(110, 310, 740, 40, 10); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }
  if(t > 1.9){
    var sx = art ? 500 : 400, sy = art ? 312 : 392, mx = art ? 800 : 700, my = art ? 478 : 470;
    if(m && frm('fx', 3)) for(i = 0; i < 6; i++) fig('fx', 3, (i*181 + 70) % 960, ((t - 1.9)*150 + i*113) % 680 - 60, 130, [.5, .5], i*1.3);
    if(m) fig('bryn-win', 0, 150, 500, 246); else fig('bryn-oops', 0, 160, 490, 165);
    txt('SCORE  ' + S.score.toFixed(1), sx, sy, 44, '#fff');
    if(m){
      if(S.i === 9 && fig('trophy', 0, mx, my, 150)){} else if(!fig('medals', m - 1, mx, my, 150)){ g.fillStyle = '#e0449a'; g.beginPath(); g.moveTo(676, 356); g.lineTo(724, 356); g.lineTo(708, 400); g.lineTo(692, 400); g.closePath(); g.fill(); g.beginPath(); g.arc(700, 418, 30, 0, 7); g.fillStyle = MCOL[m]; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); star(700, 418, 15, '#fff'); }
      txt((S.i === 9 ? 'TROPHY! ' : '') + MEDAL[m] + ' MEDAL!', sx, sy + 48, 28, MCOL[m]);
    } else txt('6.0 wins a medal. Try again!', sx, sy + 48, 24, '#ffd0d0');
  }
}

// ---------- loop ----------
function update(dt){
  if(!S) return; S.t += dt;
  fx.forEach(function(f){ f.t += dt; if(f.k === 'p'){ f.x += f.vx*dt; f.y += f.vy*dt; f.vy += 500*dt; } });
  fx = fx.filter(function(f){ return f.t < f.d; });
  if(S.mode === 'intro'){ if(S.final && S.final.n > 0 && S.t > 4) begin(); }
  else if(S.mode === 'play') cur().upd(S.e, dt);
  else if(S.mode === 'judge' && !S.shown && S.t > 2.3) showEnd();
}
function render(){
  if(!S){ g.fillStyle = '#1a1040'; g.fillRect(0, 0, W, H); return; }
  if(S.mode === 'judge') judges();
  else if(S.mode === 'intro'){
    var ev = cur(), top = EV[S.i];
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a1a6a'); gr.addColorStop(1, '#a03fb0'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    var ia = !!frm('icons', 0), tx = ia ? 548 : 480;
    if(img['bg-final']){ g.drawImage(img['bg-final'], 0, 0, W, H); g.fillStyle = 'rgba(20,10,50,.35)'; g.fillRect(0, 0, W, H); }
    else for(var i = 0; i < 14; i++) star(60 + (i*137) % 880, 50 + (i*89) % 460, 8 + (i % 3)*3, 'rgba(255,216,74,.35)', S.t + i);
    g.fillStyle = 'rgba(20,10,50,.8)'; rr(130, 70, 700, 400, 30); g.fill(); g.lineWidth = 5; g.strokeStyle = '#ffd84a'; g.stroke();
    if(S.final){ txt('ALL-AROUND FINAL', tx, 108, 24, '#ffd84a'); txt('Round ' + (S.final.n + 1) + ' of 9' + (S.final.n ? '    last score ' + S.last.toFixed(1) : ''), tx, 140, 20); }
    else txt('EVENT ' + (S.i + 1) + ' OF 10', tx, 118, 24, '#ffd84a');
    if(ia){ fig('icons', S.final ? S.final.n : S.i, 232, 225, 128, [.5, .5]); fig('bryn-faces', 3, 232, 452, 150); }
    else standing(205, 420, .9, PO.salute);
    txt(ev.name, tx, S.final ? 190 : 185, ia ? 44 : 48, '#fff');
    wrap(S.final && S.final.n === 0 ? top.how + ' First up: ' + ev.name + '. ' + ev.how : ev.how, ia ? tx : 510, 268, 22, ia ? 470 : 520, '#efe6ff');
    if(Math.floor(S.t*2) % 2 === 0 || S.t < .5) txt('Tap to start', tx, 425, 30, '#ffd84a');
  } else {
    cur().draw(S.e);
    g.fillStyle = 'rgba(20,10,50,.92)'; rr(8, 8, 944, 38, 19); g.fill();
    txt((S.final ? 'Final ' + (S.final.n + 1) + '/9: ' : (S.i + 1) + '. ') + cur().name, 24, 28, 20, '#ffd84a', 'left');
    txt(S.hud || '', 480, 28, 20, '#fff');
    g.fillStyle = '#4a5fc0'; rr(846, 12, 100, 30, 15); g.fill(); txt('Events', 896, 28, 17, '#fff', 'center', false);
  }
  g.globalAlpha = 1;
  fx.forEach(function(f){
    if(f.k === 'say'){ var u = f.t/f.d; g.globalAlpha = u > .7 ? (1 - u)/.3 : 1; txt(f.s, 480, (S.mode === 'play' ? f.y + 100 : f.y) - u*16, 38, f.c); g.globalAlpha = 1; }
    else if(f.k === 'i'){ var q = f.t/f.d; g.globalAlpha = 1 - q*q; fig('fx', f.f, f.x, f.y, f.z*(.6 + .6*q), [.5, .5]); g.globalAlpha = 1; }
    else { g.globalAlpha = 1 - f.t/f.d; star(f.x, f.y, 7, f.c, f.t*6); g.globalAlpha = 1; }
  });
}
var lastT = 0;
function frame(ts){
  var dt = Math.min(.05, (ts - lastT)/1000 || 0); lastT = ts;
  if(running && !manual) update(dt);
  render(); requestAnimationFrame(frame);
}

// ---------- input ----------
function pos(e){ var r = cv.getBoundingClientRect();
  if(document.documentElement.classList.contains('turn')) return {x:(e.clientY - r.top)*W/r.height, y:(r.right - e.clientX)*H/r.width};   // game is turned sideways
  return {x:(e.clientX - r.left)*W/r.width, y:(e.clientY - r.top)*H/r.height}; }
function pdown(id, p){
  if(!S) return;
  if(S.mode === 'intro'){ if(S.t > .35) begin(); return; }
  if(S.mode !== 'play') return;
  if(p.x > 840 && p.y < 48){ menu(); return; }
  ptrs[id] = p; var ev = cur(); if(ev.down) ev.down(S.e, p);
}
function pmove(id, p){ if(!S || S.mode !== 'play' || !ptrs[id]) return; ptrs[id] = p; var ev = cur(); if(ev.move) ev.move(S.e, p); }
function pup(id, p){ if(!ptrs[id]) return; delete ptrs[id]; if(S && S.mode === 'play'){ var ev = cur(); if(ev.up) ev.up(S.e, p); } }
cv.addEventListener('pointerdown', function(e){ e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(x){} pdown(e.pointerId, pos(e)); });
cv.addEventListener('pointermove', function(e){ pmove(e.pointerId, pos(e)); });
cv.addEventListener('pointerup', function(e){ pup(e.pointerId, pos(e)); });
cv.addEventListener('pointercancel', function(e){ pup(e.pointerId, pos(e)); });
cv.addEventListener('contextmenu', function(e){ e.preventDefault(); });
function kdown(c){
  if(!S) return false;
  if(S.mode === 'intro'){ if((c === 'Space' || c === 'Enter') && S.t > .35){ begin(); return true; } if(c === 'Escape'){ menu(); return true; } return false; }
  if(S.mode !== 'play') return false;
  if(c === 'Escape'){ menu(); return true; }
  var rep = keys[c]; keys[c] = true; var ev = cur(); if(!rep && ev.key) ev.key(S.e, c, true); return true;
}
function kup(c){ keys[c] = false; }
addEventListener('keydown', function(e){ if(kdown(e.code) && (e.code === 'Space' || e.code.indexOf('Arrow') === 0)) e.preventDefault(); });
addEventListener('keyup', function(e){ kup(e.code); });
addEventListener('blur', function(){ keys = {}; ptrs = {}; });

// ---------- test hook ----------
window.__bryn = {
  events: EV.map(function(e){ return e.id; }),
  start: function(i){ start(i, true); },
  begin: function(){ if(S && S.mode === 'intro') begin(); },
  manual: function(v){ manual = !!v; },
  step: function(dt){ update(dt); },
  down: function(x, y, id){ pdown(id || 1, {x:x, y:y}); }, move: function(x, y, id){ pmove(id || 1, {x:x, y:y}); }, up: function(x, y, id){ pup(id || 1, {x:x, y:y}); },
  key: function(c, d){ if(d === false) kup(c); else kdown(c); },
  state: function(){ return S ? JSON.parse(JSON.stringify({i:S.i, mode:S.mode, id:cur().id, sub:S.final ? S.final.n : -1, e:S.e, score:S.score, medal:S.medal, shown:S.shown, best:best})) : {mode:'menu', best:best.slice()}; },
  menu: menu
};
menu(); requestAnimationFrame(frame);
})();

// Gideon: The Game - engine: screen, art, sound, save, menus, controller, and the level runner.
// Each of the 15 mini games lives in games1.js / games2.js / games3.js and registers itself with G.reg().
(function(){
'use strict';
var G = window.G = {W:800, H:450, t:0, dev:'touch', ax:0, ay:0, held:{}, defs:[], debug:/[?&]debug/.test(location.search)};
var cv, ctx, scale = 1, imgs = {}, tintCache = {}, save, game = null, def = null, li = -1, mode = 'menu', paused = false;
var lastLand = null, toast = null, shake = 0, hintT = 0, cel = null, RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var $ = function(id){ return document.getElementById(id); };
G.clamp = function(v, a, b){ return v < a ? a : v > b ? b : v; };
G.lerp = function(a, b, t){ return a + (b - a) * t; };
G.rnd = function(a, b){ return a + Math.random() * (b - a); };
G.pick = function(a){ return a[Math.floor(Math.random() * a.length)]; };
G.RM = RM;

// ---------- the rival's name: never written out. One helper draws it, with a scarlet X through the first letter. ----------
var R1 = String.fromCharCode(77), R2 = 'ICHIGAN';
G.rival = function(x, y, size, align, color){
  ctx.save(); ctx.font = 'bold ' + size + 'px Impact,"Arial Black",system-ui,sans-serif'; ctx.textBaseline = 'middle';
  var w1 = ctx.measureText(R1).width, w2 = ctx.measureText(R2).width, g = size * .06, tw = w1 + g + w2;
  var x0 = align === 'center' ? x - tw / 2 : align === 'right' ? x - tw : x;
  ctx.textAlign = 'left'; ctx.fillStyle = color || '#fff'; ctx.fillText(R1, x0, y); ctx.fillText(R2, x0 + w1 + g, y);
  ctx.strokeStyle = '#e3123c'; ctx.lineWidth = Math.max(3, size * .2); ctx.lineCap = 'round';
  var r = size * .42, cx = x0 + w1 / 2;
  ctx.beginPath(); ctx.moveTo(cx - r, y - r); ctx.lineTo(cx + r, y + r); ctx.moveTo(cx + r, y - r); ctx.lineTo(cx - r, y + r); ctx.stroke();
  ctx.restore(); return tw;
};
G.rivalHTML = function(){ return '<span class="rv" role="img" aria-label="That Team Up North"><span class="rm" aria-hidden="true">' + R1 + '</span><span aria-hidden="true">' + R2 + '</span></span>'; };

// ---------- save ----------
var KEY = 'ffgn-gideon-save';
function load(){ var s = null; try{ s = JSON.parse(localStorage.getItem(KEY)); }catch(e){} s = s || {}; s.won = s.won || []; s.jersey = s.jersey || 0; s.num = s.num == null ? 1 : s.num; s.dance = s.dance || 0; s.mute = !!s.mute;
  if(!(s.jersey >= 0 && s.jersey < 6)) s.jersey = 0; s.gearOff = s.gearOff || {}; return s; }   // gearOff: extras the player took off (missing = wearing everything earned)
function store(){ try{ localStorage.setItem(KEY, JSON.stringify(save)); }catch(e){} }
function wins(){ var n = 0; for(var i = 0; i < 15; i++) if(save.won[i]) n++; return n; }
var PTS = [7,7,7,7,7,7,3,2,6,7,7,7,7,7,7], RPTS = [0,0,3,0,0,0,0,0,0,3,0,0,3,0,0];
function score(){ var a = 0, b = 0; for(var i = 0; i < 15; i++) if(save.won[i]){ a += PTS[i]; b += RPTS[i]; } return [a, b]; }
G.score = score; G.wins = wins;

// ---------- art ----------
var NAMES = ('g-run-0 g-run-1 g-run-2 g-run-3 g-up-0 g-up-1 g-up-2 g-up-3 g-throw-0 g-throw-1 g-throw-2 g-throw-3 g-kick-0 g-kick-1 g-kick-2 g-kick-3 ' +
  'g-cheer-0 g-cheer-1 g-cheer-2 g-cheer-3 g-front g-side g-back g-face g-face-cheer g-face-game g-jump g-slide g-juke g-push g-dive g-catch ' +
  'f-toss f-finger f-drum f-trophy f-dance f-bench w-run-0 w-run-1 w-run-2 w-run-3 w-line w-tackler w-qb w-top w-dive w-dizzy ' +
  'w-mascot w-mascot-mad w-mascot-cry w-fan-toss w-fan-sad w-coach c-stand c-charge c-throw c-stomp c-dizzy c-down ' +
  'b-rec-run b-rec-catch b-block b-band b-fan b-coach i-ball i-ball-blue i-bag i-bag-blue i-trophy i-pants i-board i-cooler i-camera i-cable i-leaf i-flag ' +
  'bg-tailgate bg-tunnel bg-field-side bg-field-top bg-goalposts bg-snow bg-night banner').split(' ');
var ART = window.GIDEON_ART || {};
if(ART.locker) NAMES.push('bg-locker'); if(ART.victory) NAMES.push('bg-victory');
if(ART.uniforms) NAMES = NAMES.concat('un-scarlet un-white un-gray un-black un-throw un-hoodie'.split(' '));
if(ART.extras) NAMES = NAMES.concat('x-helmet x-visor x-bands x-gloves x-cleats x-towel x-eyeblack x-badge'.split(' '));
if(ART.courtnee) NAMES = NAMES.concat('uc-cheer uc-toss uc-finger uc-five uc-grill uc-jump'.split(' '));
function loadArt(done){
  var left = NAMES.length;
  NAMES.forEach(function(n){ var im = new Image(); im.onload = im.onerror = function(){ if(!im.naturalWidth) im.bad = true; if(--left === 0) done(); }; im.src = 'sprites/' + n + '.webp'; imgs[n] = im; });
}
// Jerseys. In the gear screen, the locker room and the win pose Gideon wears the real uniform picture (u) with the chosen
// number painted on in code (nc = its colour; none on the hoodie). The action pictures only exist in scarlet, so in play the
// scarlet paint on them is recoloured (f). The first four keep their old places so old saves still point at the same jersey.
var JERSEYS = [{n:'Scarlet', c:'#BA0C2F', u:'un-scarlet', nc:'#fff'},
  {n:'Gray', c:'#8d979d', u:'un-gray', nc:'#BA0C2F', f:function(s, v){ return [.07 * s, .28 + .5 * v]; }},
  {n:'Blackout', c:'#1d1f22', u:'un-black', nc:'#fff', f:function(s, v){ return [.12 * s, .3 * v]; }},
  {n:'Throwback', c:'#7a0a22', u:'un-throw', nc:'#f6ead0', dy:.04, f:function(s, v){ return [s, .66 * v]; }},
  {n:'Away white', c:'#f1f1ee', tc:'#BA0C2F', u:'un-white', nc:'#BA0C2F', f:function(s, v){ return [.05 * s, .6 + .4 * v]; }},
  {n:'Tailgate hoodie', c:'#BA0C2F', u:'un-hoodie', nc:null, dy:.03}];
// Extra gear: one piece unlocks at each of these win counts. Earned gear is worn unless the player takes it off.
var EXTRAS = [{id:'towel', n:'Rally towel', s:'x-towel', need:1}, {id:'bands', n:'Wristbands', s:'x-bands', need:2}, {id:'eyeblack', n:'Eye black', s:'x-eyeblack', need:3},
  {id:'gloves', n:'Catching gloves', s:'x-gloves', need:5}, {id:'cleats', n:'Scarlet cleats', s:'x-cleats', need:7}, {id:'visor', n:'Dark visor', s:'x-visor', need:9},
  {id:'badge', n:'Buckeye leaf badge', s:'x-badge', need:11}, {id:'helmet', n:'Game helmet', s:'x-helmet', need:13}];
if(!ART.extras) EXTRAS = [];
function hasX(e){ return G.debug || wins() >= e.need; }
function wornX(e){ return hasX(e) && !save.gearOff[e.id]; }
function isWorn(id){ for(var i = 0; i < EXTRAS.length; i++) if(EXTRAS[i].id === id) return wornX(EXTRAS[i]); return false; }
function tinted(n){
  var j = JERSEYS[save.jersey], im = imgs[n];
  if(!j.f || !/^[gf]-/.test(n) || !im || im.bad) return im;
  var k = n + '|' + save.jersey; if(tintCache[k]) return tintCache[k];
  var c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; var x = c.getContext('2d'); x.drawImage(im, 0, 0);
  var d = x.getImageData(0, 0, c.width, c.height), p = d.data;
  for(var i = 0; i < p.length; i += 4){
    if(p[i + 3] < 20) continue; var r = p[i] / 255, g = p[i + 1] / 255, b = p[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), dl = mx - mn;
    if(mx !== r || dl < .2 || dl / mx < .55) continue;
    var h = ((g - b) / dl) * 60; if(h < 0) h += 360; if(h > 6 && h < 336) continue;
    var o = j.f(dl / mx, mx), s = o[0], v = o[1], hh = (h % 360) / 60, ii = Math.floor(hh), f = hh - ii, a = v * (1 - s), q = v * (1 - s * f), t = v * (1 - s * (1 - f));
    var rgb = ii === 0 ? [v, t, a] : ii === 5 ? [v, a, q] : [v, a, a];
    p[i] = rgb[0] * 255; p[i + 1] = rgb[1] * 255; p[i + 2] = rgb[2] * 255;
  }
  x.putImageData(d, 0, 0); c.naturalWidth = c.width; c.naturalHeight = c.height; tintCache[k] = c; return c;
}
G.img = tinted;
// draw a picture h tall with its feet (bottom middle) at x,y.  o: flip, rot, a (alpha), mid (x,y is the middle), ctx
G.spr = function(n, x, y, h, o){
  var im = tinted(n), c = (o && o.ctx) || ctx; o = o || {};
  if(!im || im.bad){ c.save(); c.fillStyle = /^w-|^c-/.test(n) ? '#1d2b4f' : '#BA0C2F'; c.fillRect(x - h * .25, y - (o.mid ? h / 2 : h), h * .5, h); c.restore(); return h * .5; }
  var w = h * im.naturalWidth / im.naturalHeight;
  c.save(); if(o.a != null) c.globalAlpha = o.a; c.translate(x, o.mid ? y : y - h / 2); if(o.rot) c.rotate(o.rot); if(o.flip) c.scale(-1, 1); if(o.sx) c.scale(o.sx, o.sy || 1);
  c.drawImage(im, -w / 2, -h / 2, w, h); c.restore(); return w;
};
// background, scaled to cover the screen. o: ay (0 top .. 1 bottom anchor), ax, scroll (px, tiles sideways with every other tile mirrored), u0,u1 (part of the picture used as the tile), dim
// returns a map so games can find things that are painted in the picture: m.x(fraction), m.y(fraction)
G.bg = function(n, o){
  o = o || {}; var im = imgs[n], W = G.W, H = G.H;
  if(!im || im.bad){ ctx.fillStyle = '#2f7d32'; ctx.fillRect(0, 0, W, H); return {x:function(f){ return f * W; }, y:function(f){ return f * H; }, s:1}; }
  var u0 = o.u0 || 0, u1 = o.u1 || 1, iw = im.naturalWidth * (u1 - u0), ih = im.naturalHeight, s = Math.max(o.scroll != null ? 0 : W / iw, H / ih), dw = iw * s, dh = ih * s;
  var oy = (H - dh) * (o.ay == null ? 1 : o.ay), ox = (W - dw) * (o.ax == null ? .5 : o.ax);
  if(o.scroll != null){
    var k0 = Math.floor(o.scroll / dw), off = -(o.scroll - k0 * dw);
    for(var k = k0, x = off; x < W; k++, x += dw){
      if(k & 1){ ctx.save(); ctx.translate(x + dw, 0); ctx.scale(-1, 1); ctx.drawImage(im, u0 * im.naturalWidth, 0, iw, ih, -.5, oy, dw + 1, dh); ctx.restore(); }
      else ctx.drawImage(im, u0 * im.naturalWidth, 0, iw, ih, x - .5, oy, dw + 1, dh);
    }
  } else ctx.drawImage(im, u0 * im.naturalWidth, 0, iw, ih, ox, oy, dw, dh);
  if(o.dim){ ctx.fillStyle = 'rgba(8,10,14,' + o.dim + ')'; ctx.fillRect(0, 0, W, H); }
  return {x:function(f){ return ox + f * dw; }, y:function(f){ return oy + f * dh; }, s:s, w:dw, h:dh};
};
// the top-down field: a strip fw wide in the middle of the screen, scrolled by d px; the scarlet end zone sits at world distance D
G.topField = function(d, D, fw){
  var im = imgs['bg-field-top'], W = G.W, H = G.H; fw = fw || Math.min(W, 560); var x0 = (W - fw) / 2;
  ctx.fillStyle = '#1f5f1d'; ctx.fillRect(0, 0, W, H);
  if(!im || im.bad){ ctx.fillStyle = '#2f8a2c'; ctx.fillRect(x0, 0, fw, H); return {x0:x0, fw:fw}; }
  var iw = im.naturalWidth, ih = im.naturalHeight, s = fw / iw, y0 = .2135 * ih, th = .6592 * ih, dth = th * s, base = H;
  // tile k covers world [k*dth, (k+1)*dth]; world 0 is the bottom of the screen when d = 0
  for(var k = Math.floor(d / dth); ; k++){ var top = base - ((k + 1) * dth - d); ctx.drawImage(im, 0, y0, iw, th, x0, top - .5, fw, dth + 1); if(top < 0) break; }
  if(D != null){ var ez = .137 * ih * s, yb = base - (D - d); if(yb > -5){ ctx.drawImage(im, 0, 0, iw, .1385 * ih, x0, yb - ez, fw, ez); ctx.fillStyle = '#1f5f1d'; if(yb - ez > 0) ctx.fillRect(x0, 0, fw, yb - ez); } }
  return {x0:x0, fw:fw};
};

// ---------- drawing helpers ----------
G.text = function(s, x, y, size, fill, align, stroke, c){
  c = c || ctx; c.save(); c.font = 'bold ' + size + 'px Impact,"Arial Black",system-ui,sans-serif'; c.textAlign = align || 'center'; c.textBaseline = 'middle';
  if(stroke !== 0){ c.lineWidth = Math.max(3, size * .22); c.strokeStyle = stroke || '#111'; c.lineJoin = 'round'; c.strokeText(s, x, y); }
  c.fillStyle = fill || '#fff'; c.fillText(s, x, y); c.restore();
};
G.small = function(s, x, y, size, fill, align){ ctx.save(); ctx.font = 'bold ' + (size || 15) + 'px "Trebuchet MS",system-ui,sans-serif'; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = fill || '#fff'; ctx.fillText(s, x, y); ctx.restore(); };
G.rr = function(x, y, w, h, r, fill, stroke, lw){
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  if(fill){ ctx.fillStyle = fill; ctx.fill(); } if(stroke){ ctx.strokeStyle = stroke; ctx.lineWidth = lw || 3; ctx.stroke(); }
};
G.bar = function(x, y, w, h, f, col, label){
  G.rr(x, y, w, h, h / 2, 'rgba(10,12,14,.75)', '#fff', 2); if(f > 0){ ctx.save(); ctx.beginPath(); ctx.rect(x, y, w * G.clamp(f, 0, 1), h); ctx.clip(); G.rr(x + 2, y + 2, w - 4, h - 4, h / 2 - 2, col || '#BA0C2F'); ctx.restore(); }
  if(label) G.small(label, x + w / 2, y + h / 2 + 1, Math.min(14, h - 3));
};
G.shadow = function(x, y, r){ ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x, y, r, r * .28, 0, 0, 7); ctx.fill(); ctx.restore(); };
G.ring = function(x, y, r, col, lw){ ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw || 4; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore(); };
// a little tag that shows which player is you, with the jersey number picked in Gideon's gear
G.tag = function(x, y){ var s = '#' + save.num, j = JERSEYS[save.jersey]; G.rr(x - 20, y - 11, 40, 22, 8, j.c, j.tc ? j.tc : '#fff', 2); G.small(s, x, y + 1, 14, j.tc || '#fff'); };
// Uncle Courtnee, Gideon's tailgate buddy. pose: cheer toss finger five grill jump. Nothing is drawn if his pictures are missing.
G.uncle = function(pose, x, y, h, o){ if(!ART.courtnee) return 0; return G.spr('uc-' + pose, x, y, h, o); };
G.nameTag = function(s, x, y, c){ c = c || ctx; c.save(); c.font = 'bold 12px "Trebuchet MS",system-ui,sans-serif'; var w = c.measureText(s).width + 14; x = G.clamp(x, w / 2 + 2, (c === ctx ? G.W : c.canvas.width) - w / 2 - 2);
  c.fillStyle = 'rgba(10,12,14,.72)'; c.beginPath(); c.rect(x - w / 2, y - 9, w, 18); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y + 1); c.restore(); };
// a level that got longer hands one leaf back at half way, so it is no harder to finish than before
G.heartBack = function(g){ if(g.hearts < (g.maxHearts || 3)){ g.hearts++; G.toast('Half way! +1 leaf', '#35e06a', .8); G.sfx('good'); } };
G.ctx = function(){ return ctx; };
// which words to show for the controls, by what the player last used
G.say = function(o){ return G.dev === 'pad' ? (o.p || o.k || o.t) : G.dev === 'key' ? (o.k || o.t) : o.t; };

function plain(s){ return s.replace(/<[^>]+>/g, '').replace(/&larr;/g, '←').replace(/&rarr;/g, '→').replace(/&uarr;/g, '↑').replace(/&darr;/g, '↓').replace(/&[a-z]+;/g, ''); }
// ---------- sound (all made in code) ----------
var AC = null, master = null;
function audio(){ if(AC) return AC; try{ AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = save.mute ? 0 : .5; master.connect(AC.destination); }catch(e){ AC = null; } return AC; }
function wake(){ var a = audio(); if(a && a.state === 'suspended') a.resume(); if(a && !mus.timer){ mus.gain = a.createGain(); mus.gain.gain.value = .8; mus.gain.connect(master); mus.timer = setInterval(musicTick, 70); } }
G.tone = function(f, d, type, vol, when, slide){
  var a = audio(); if(!a) return; var t = a.currentTime + (when || 0), o = a.createOscillator(), g = a.createGain();
  o.type = type || 'square'; o.frequency.setValueAtTime(f, t); if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .2, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + d);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02);
};
G.noise = function(d, vol, when, lp){
  var a = audio(); if(!a) return; var t = a.currentTime + (when || 0), n = Math.floor(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), c = b.getChannelData(0);
  for(var i = 0; i < n; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / n);
  var s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter(); f.type = lp ? 'lowpass' : 'highpass'; f.frequency.value = lp || 1500;
  s.buffer = b; g.gain.value = vol || .2; s.connect(f); f.connect(g); g.connect(master); s.start(t);
};
var SFX = {
  tap:function(){ G.tone(520, .06, 'square', .12); }, good:function(){ G.tone(660, .09, 'square', .16); G.tone(990, .14, 'square', .16, .08); },
  bad:function(){ G.tone(200, .22, 'sawtooth', .16, 0, 90); }, jump:function(){ G.tone(300, .16, 'square', .12, 0, 620); },
  kick:function(){ G.noise(.09, .35, 0, 900); G.tone(120, .12, 'sine', .3, 0, 50); }, throw:function(){ G.noise(.16, .12); },
  hit:function(){ G.noise(.14, .4, 0, 700); G.tone(90, .15, 'sine', .3); }, whistle:function(){ G.tone(2300, .12, 'sine', .14); G.tone(2300, .3, 'sine', .14, .16); },
  cheer:function(){ G.noise(1.1, .22, 0, 2400); G.noise(.7, .14, .3); },
  win:function(){ [392, 523, 659, 784, 659, 784, 1047].forEach(function(f, i){ G.tone(f, i === 6 ? .5 : .14, 'square', .16, i * .13); G.tone(f / 2, i === 6 ? .5 : .14, 'triangle', .2, i * .13); }); G.noise(1.4, .2, .2, 2400); },
  drum:function(){ G.noise(.07, .22); }, boom:function(){ G.tone(110, .16, 'sine', .4, 0, 45); }
};
G.sfx = function(n){ if(SFX[n]) SFX[n](); };
function setMute(m){ save.mute = m; store(); if(master) master.gain.value = m ? 0 : .5; $('bMuteT').textContent = $('bMuteP').textContent = 'Sound: ' + (m ? 'off' : 'on'); }

// ---------- music: an original little march, made in code. It only starts after the first tap / key / button (wake), and the
// mute button silences it with everything else (it plays through the same master volume). ----------
// Three 4-bar phrases in eighth notes (a number = start a note, 0 = hold it, -1 = rest) and a tuba note for every beat.
var PH = [
  {m:[72,0,76,0,79,0,76,72, 77,0,74,0,67,0,0,0, 74,0,77,0,81,0,77,74, 79,0,76,0,72,0,0,0], b:[48,43,48,43, 41,41,43,43, 50,45,50,45, 48,43,48,48]},
  {m:[79,0,79,81,79,0,76,0, 77,0,77,79,77,0,74,0, 76,0,72,0,74,0,67,0, 72,0,72,0,72,0,-1,0], b:[48,43,48,43, 43,50,43,47, 48,48,43,43, 48,43,48,-1]},
  {m:[67,0,72,0,72,74,76,0, 74,0,72,0,74,0,67,0, 69,0,74,0,74,76,77,0, 76,0,74,0,72,0,0,0], b:[48,43,48,43, 43,50,43,47, 50,45,50,45, 43,47,48,48]}];
// menu: easy going. a / b: the two play versions (faster, another key, the phrases in another order, a brassier lead).
var SONGS = {menu:{bpm:104, tr:0, seq:[0, 1], lead:'square', vol:.8}, a:{bpm:128, tr:2, seq:[1, 0, 2, 0], lead:'sawtooth', vol:.62}, b:{bpm:120, tr:-3, seq:[2, 0, 1, 0], lead:'square', vol:.62}};
var mus = {name:null, step:0, next:0, gain:null, timer:null, nb:null};
function mnote(midi, t, d, type, vol){
  var o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.setValueAtTime(vol, t + d * .7); g.gain.linearRampToValueAtTime(.0001, t + d);
  o.connect(g); g.connect(mus.gain); o.start(t); o.stop(t + d + .03);
}
function mdrum(t, vol, hp, d){
  if(!mus.nb){ var n = Math.floor(AC.sampleRate * .25); mus.nb = AC.createBuffer(1, n, AC.sampleRate); var ch = mus.nb.getChannelData(0); for(var i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1; }
  var s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = mus.nb; f.type = 'highpass'; f.frequency.value = hp;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(mus.gain); s.start(t); s.stop(t + d + .02);
}
function musicTick(){
  if(!AC || AC.state !== 'running' || !mus.name || save.mute || document.hidden){ mus.next = 0; return; }
  var so = SONGS[mus.name], sd = 30 / so.bpm, now = AC.currentTime, v = so.vol; if(mus.next < now) mus.next = now + .06;
  while(mus.next < now + .3){
    var st = mus.step % (so.seq.length * 32), ph = PH[so.seq[st >> 5]], i = st & 31, t = mus.next, n = ph.m[i];
    if(n > 0){ var len = 1; while(i + len < 32 && ph.m[i + len] === 0) len++; mnote(n + so.tr, t, sd * len * .92, so.lead, .045 * v); mnote(n + so.tr - 12, t, sd * len * .92, 'triangle', .06 * v); }
    if(i % 2 === 0){ var bn = ph.b[i >> 1]; if(bn > 0) mnote(bn + so.tr - 12, t, sd * 1.5, 'triangle', .13 * v); }
    if(i % 4 === 0) mnote(31, t, .12, 'sine', .16 * v);                      // bass drum on every beat
    if(i % 4 === 2 || i >= 28){ mdrum(t, .07 * v, 1800, .07); if(i >= 28) mdrum(t + sd / 2, .05 * v, 1800, .05); }   // snare on the off-beats, a roll into the next phrase
    mus.next += sd; mus.step++;
  }
}
G.music = function(name){ if(mus.name !== name){ mus.name = name; mus.step = 0; mus.next = 0; } };

// ---------- screen ----------
function resize(){
  var cw = window.innerWidth, ch = window.innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1), k = Math.min(cw, ch) / 450;
  // logical size: the short side is always 450, the long side between 600 and 1000
  var long = G.clamp(Math.max(cw, ch) / k, 600, 1000); k = Math.min(Math.min(cw, ch) / 450, Math.max(cw, ch) / long);
  G.W = Math.round(cw / k); G.H = Math.round(ch / k); scale = k; cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); G.px = k * dpr;
  // the mini games lay themselves out once; if the screen is turned mid-level, the level starts over so nothing is off screen
  var land = G.W > G.H; if(mode === 'play' && game && def && lastLand !== null && land !== lastLand){ game = def.make(); toast = {s:'Screen turned', col:'#fff', t:0, d:1.2, sub:'starting the level over'}; } lastLand = land;
}
function toLogical(e){ return {x:e.clientX / scale, y:e.clientY / scale}; }

// ---------- overlays ----------
var OVS = ['title', 'locker', 'custom', 'how', 'pause', 'win'];
function topOv(){ var t = null; OVS.forEach(function(id){ if($(id).classList.contains('on')) t = $(id); }); return t; }
function show(id, on){ $(id).classList.toggle('on', on !== false); if(on !== false) focusFirst(); else { var t = topOv(); if(t) focusFirst(); } $('hud').style.display = mode === 'play' && !topOv() ? 'block' : 'none'; }
function hideAll(){ OVS.forEach(function(id){ $(id).classList.remove('on'); }); }
function focusables(){ var t = topOv(); if(!t) return []; return Array.prototype.filter.call(t.querySelectorAll('button,a[href]'), function(b){ return !b.disabled && b.offsetParent !== null; }); }
function focusFirst(){ var t = topOv(); if(!t) return; var p = t.querySelector('[data-primary]:not([disabled])') || t.querySelector('.lv.next') || focusables()[0]; if(p){ try{ p.focus({preventScroll:false}); }catch(e){ p.focus(); } } }
function nav(dx, dy){
  var list = focusables(); if(!list.length) return; var cur = document.activeElement; if(list.indexOf(cur) < 0){ focusFirst(); return; }
  var r = cur.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, best = null, bs = 1e9;
  list.forEach(function(b){ if(b === cur) return; var q = b.getBoundingClientRect(), x = q.left + q.width / 2 - cx, y = q.top + q.height / 2 - cy, along = x * dx + y * dy, across = Math.abs(x * dy) + Math.abs(y * dx);
    if(along < 8) return; var sc = along + across * 2.2; if(sc < bs){ bs = sc; best = b; } });
  if(!best){ var i = list.indexOf(cur) + (dx + dy > 0 ? 1 : -1); best = list[(i + list.length) % list.length]; }
  best.focus(); if(best.scrollIntoView) best.scrollIntoView({block:'nearest'}); G.sfx('tap');
}
function back(){ var t = topOv(); if(!t) return false; var b = t.querySelector('[data-back]'); if(b){ b.click(); return true; } return false; }
function setDev(d){ if(G.dev === d) return; G.dev = d; document.body.classList.toggle('kb', d === 'key' || d === 'pad'); hintT = 0; if(def && $('how').classList.contains('on')) $('howC').innerHTML = G.say(def.ctl); if($('pause').classList.contains('on') && def) $('pauseC').innerHTML = G.say(def.ctl);
  $('padNote').textContent = d === 'pad' ? 'Controller ready: stick or d-pad to move, A to choose, B to go back, Start to pause.' : ''; }

// ---------- menus ----------
function sbHTML(){ var s = score(); return '<div class="us">BUCKEYES</div><div class="n">' + s[0] + '</div><div class="n">' + s[1] + '</div><div class="them">' + G.rivalHTML() + '</div>'; }
function openTitle(){ mode = 'menu'; game = null; hideAll(); show('title'); G.music('menu'); }
function openLocker(){
  mode = 'menu'; game = null; cel = null; hideAll(); G.music('menu');
  var n = wins(), g = $('grid'); g.innerHTML = ''; $('sbLocker').innerHTML = sbHTML();
  $('pantsLine').innerHTML = n === 15 ? 'All 15 gold pants charms! Gideon beat the Wolverines every single time.' : 'Gold pants charms: <b>' + n + ' of 15</b> &middot; Helmet stickers: <b>' + n + '</b>';
  var nextUp = 0; while(nextUp < 15 && save.won[nextUp]) nextUp++;
  G.defs.forEach(function(d, i){
    var open = G.debug || i === 0 || save.won[i - 1] || save.won[i], b = document.createElement('button');
    b.className = 'lv' + (save.won[i] ? ' won' : i === nextUp ? ' next' : ''); b.disabled = !open;
    b.innerHTML = '<b>LEVEL ' + (i + 1) + '</b>' + d.name + (save.won[i] ? '<img src="sprites/i-pants.webp" alt="won: gold pants charm">' : '');
    if(!open) b.setAttribute('aria-label', 'Level ' + (i + 1) + ', ' + d.name + ', locked: win level ' + i + ' first');
    b.onclick = function(){ openHow(i); }; g.appendChild(b);
  });
  var el = $('locker'); el.classList.toggle('img', !!ART.locker); el.classList.toggle('css', !ART.locker); if(ART.locker) el.style.backgroundImage = 'url(sprites/bg-locker.webp)';
  show('locker');
}
function openHow(i){
  li = i; def = G.defs[i]; hideAll(); mode = 'menu'; G.music('menu');
  $('howN').textContent = 'LEVEL ' + (i + 1) + ' OF 15'; $('howT').textContent = def.name.toUpperCase(); $('howD').innerHTML = def.how.replace('{R}', G.rivalHTML()); $('howC').innerHTML = G.say(def.ctl);
  show('how');
}
function startLevel(){ G.music(def.noMusic ? null : li % 2 ? 'b' : 'a'); hideAll(); mode = 'play'; paused = false; cel = null; toast = null; hintT = 0; game = def.make(); $('hud').style.display = 'block'; G.sfx('whistle'); }
function pause(on){ if(mode !== 'play') return; paused = on; if(on){ $('pauseC').innerHTML = '<b>' + def.name + ':</b> ' + G.say(def.ctl); show('pause'); } else { show('pause', false); } }
// customize
var DANCES = [{n:'The Classic', need:0}, {n:'The Spike', need:3}, {n:'The Wiggle', need:6}, {n:'Drum Major', need:10}];
function openCustom(){
  var from = topOv(); $('custom').dataset.from = from ? from.id : 'title';
  function draw(){
    var j = $('optJersey'); j.innerHTML = ''; JERSEYS.forEach(function(o, i){ var b = document.createElement('button'); b.className = 'opt' + (save.jersey === i ? ' sel' : ''); b.innerHTML = '<span class="sw" style="background:' + o.c + '"></span>' + o.n; b.setAttribute('aria-pressed', save.jersey === i);
      b.onclick = function(){ save.jersey = i; store(); draw(); j.children[i].focus(); }; j.appendChild(b); });
    var d = $('optDance'); d.innerHTML = ''; var n = wins(); DANCES.forEach(function(o, i){ var b = document.createElement('button'); b.className = 'opt' + (save.dance === i ? ' sel' : ''); b.disabled = n < o.need && !G.debug; b.textContent = o.n + (b.disabled ? ' (win ' + o.need + ')' : ''); b.setAttribute('aria-pressed', save.dance === i);
      b.onclick = function(){ save.dance = i; store(); draw(); d.children[i].focus(); }; d.appendChild(b); });
    var x = $('optGear'); x.innerHTML = ''; var worn = 0, got = 0; EXTRAS.forEach(function(o, i){ var b = document.createElement('button'), has = hasX(o), on = wornX(o); if(has) got++; if(on) worn++; b.className = 'opt' + (on ? ' sel' : ''); b.disabled = !has;
      b.innerHTML = '<img src="sprites/' + o.s + '.webp" alt="" style="height:26px;width:auto;vertical-align:middle;margin-right:.35em' + (has ? '' : ';filter:grayscale(1)') + '">' + o.n + (has ? '' : ' (win ' + o.need + ')'); b.setAttribute('aria-pressed', on);
      b.onclick = function(){ save.gearOff[o.id] = !save.gearOff[o.id]; store(); draw(); x.children[i].focus(); }; x.appendChild(b); });
    $('gearBox').style.display = EXTRAS.length ? '' : 'none'; $('gearLine').textContent = got ? 'Earned ' + got + ' of ' + EXTRAS.length + '. Tap a piece to put it on or take it off.' : 'Win a level to earn the first piece.';
    $('numV').textContent = save.num; $('stickLine').textContent = 'Helmet stickers: ' + n + ' of 15. Win a level to earn a buckeye leaf.';
  }
  $('numDn').onclick = function(){ save.num = (save.num + 99) % 100; store(); draw(); }; $('numUp').onclick = function(){ save.num = (save.num + 1) % 100; store(); draw(); };
  draw(); show('custom');
}
// Gideon standing in the real uniform picture, with the chosen number painted on his chest and the gear he can really wear
function standing(c, x, y, h){
  var j = JERSEYS[save.jersey]; if(!ART.uniforms || !imgs[j.u] || imgs[j.u].bad) return G.spr('g-front', x, y, h, {ctx:c});
  G.spr(j.u, x, y, h, {ctx:c}); var dy = (j.dy || 0) * h;
  if(j.nc){ c.save(); c.font = 'bold ' + (h * .098) + 'px Impact,"Arial Black",system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = Math.max(1.5, h * .014); c.strokeStyle = 'rgba(0,0,0,.4)';
    c.strokeText(String(save.num), x + h * .118, y - h * .6 + dy * .5); c.fillStyle = j.nc; c.fillText(String(save.num), x + h * .118, y - h * .6 + dy * .5); c.restore(); }
  if(isWorn('eyeblack')){ c.save(); c.fillStyle = '#141414'; [-1, 1].forEach(function(k){ c.beginPath(); c.ellipse(x + h * FACE[0] + k * h * .036, y - h * (1 - FACE[1]) + dy, h * .017, h * .0075, k * .2, 0, 7); c.fill(); }); c.restore(); }
  if(isWorn('towel')) G.spr('x-towel', x + h * .135, y - h * .37 + dy * 1.6, h * .19, {ctx:c, mid:true, rot:.1});
}
var FACE = [.026, .107];   // where his cheeks are in the uniform pictures: sideways from the middle, and down from the top, as parts of his height
// the earned gear he is wearing, laid out in a little grid (cols wide) starting at x,y
function gearGrid(c, x, y, cols, cell){
  var k = 0; EXTRAS.forEach(function(e){ if(!wornX(e)) return; var im = imgs[e.s]; if(!im || im.bad) return; var s = Math.min((cell - 6) / im.naturalWidth, (cell - 6) / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s;
    c.drawImage(im, x + (k % cols) * cell + (cell - w) / 2, y + Math.floor(k / cols) * cell + (cell - h) / 2, w, h); k++; }); return k;
}
function drawPreview(){
  var c = $('prev'), x = c.getContext('2d'), t = G.t; x.clearRect(0, 0, c.width, c.height);
  var g = x.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#3a4046'); g.addColorStop(1, '#1d2023'); x.fillStyle = g; x.fillRect(0, 0, 560, 300);
  standing(x, 108, 290, 268); dance(x, 292, 288, 176, t);
  helmet(x, 462, 86, 58, wins()); G.text('#' + save.num, 462, 178, 34, '#fff', 'center', JERSEYS[save.jersey].c === '#f1f1ee' ? '#BA0C2F' : JERSEYS[save.jersey].c, x);
  gearGrid(x, 376, 204, 4, 44);
}
// the little picture at the top of the locker room: Gideon in his uniform, Uncle Courtnee, and the gear earned so far
function drawLockerCv(){
  var c = $('lockCv'), x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height);
  standing(x, 92, 204, 192);
  if(ART.courtnee){ G.spr(Math.floor(G.t / 2.4) % 3 === 2 ? 'uc-cheer' : 'uc-finger', 226, 204 - (RM ? 0 : Math.abs(Math.sin(G.t * 3)) * 4), 168, {ctx:x}); G.nameTag('Uncle Courtnee', 226, 14, x); }
  var n = gearGrid(x, 318, 34, 4, 58);
  x.save(); x.font = 'bold 15px "Trebuchet MS",system-ui,sans-serif'; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  if(EXTRAS.length) x.fillText(n ? "Gideon's gear" : 'Win levels to earn gear!', 434, n ? 18 : 105); x.restore();
}
// the touchdown dance picked in Gideon's gear
function dance(c, x, y, h, t){
  var d = save.dance, o = {ctx:c};
  if(d === 0) G.spr('g-cheer-' + (Math.floor(t * 3.2) % 4), x, y, h, o);
  else if(d === 1){ var f = [0, 2, 2, 3][Math.floor(t * 3) % 4]; G.spr('g-cheer-' + f, x, y - (f === 3 ? Math.abs(Math.sin(t * 9)) * h * .06 : 0), h, o); }
  else if(d === 2){ o.rot = RM ? 0 : Math.sin(t * 9) * .12; G.spr('f-dance', x + Math.sin(t * 9) * h * .05, y, h * .95, o); }
  else { o.flip = Math.floor(t * 1.2) % 2 === 1; G.spr('f-drum', x, y - Math.abs(Math.sin(t * 7)) * h * .05, h * .95, o); }
}
G.dance = function(x, y, h){ dance(ctx, x, y, h, G.t); };
// a helmet drawn in code, with one buckeye leaf sticker for every level won
function helmet(c, x, y, r, n){
  c.save(); c.translate(x, y);
  c.fillStyle = '#c9d0d4'; c.strokeStyle = '#111'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, r, Math.PI * .95, Math.PI * 2.28); c.quadraticCurveTo(r * .55, r * .95, -r * .1, r * .9); c.quadraticCurveTo(-r * .9, r * .8, -r * .99, r * .15); c.closePath(); c.fill(); c.stroke();
  c.save(); c.clip(); c.fillStyle = '#BA0C2F'; c.beginPath(); c.ellipse(-r * .05, -r * .78, r * 1.1, r * .2, -.1, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-r * .05, -r * .6, r * 1.1, r * .045, -.1, 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.ellipse(-r * .05, -r * .96, r * 1.1, r * .04, -.1, 0, 7); c.fill(); c.restore();
  c.strokeStyle = '#5b6368'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(r * .55, r * .2); c.lineTo(r * 1.25, r * .3); c.lineTo(r * 1.2, r * .75); c.lineTo(r * .3, r * .85); c.moveTo(r * 1.23, r * .52); c.lineTo(r * .5, r * .55); c.stroke();
  c.fillStyle = '#111'; c.beginPath(); c.arc(-r * .1, r * .35, r * .09, 0, 7); c.fill();
  var leaf = imgs['i-leaf']; for(var i = 0; i < n; i++){ var col = i % 5, row = Math.floor(i / 5), lx = -r * .7 + col * r * .27 + row * r * .06, ly = -r * .3 + row * r * .27, s = r * .27; if(leaf && !leaf.bad) c.drawImage(leaf, lx - s / 2, ly - s / 2, s * .95, s); else { c.fillStyle = '#2a8a2a'; c.beginPath(); c.arc(lx, ly, s * .4, 0, 7); c.fill(); } }
  c.restore();
}

// ---------- level runner ----------
G.reg = function(d){ G.defs.push(d); };
G.toast = function(s, col, d){ toast = {s:s, col:col || '#fff', t:0, d:d || 1.1}; };
G.shake = function(a){ if(!RM) shake = Math.max(shake, a || 8); };
G.retry = function(msg){ if(mode !== 'play') return; G.sfx('bad'); G.sfx('whistle'); toast = {s:msg || 'Run it again!', col:'#ffd84a', t:0, d:1.5, sub:'Gideon gets another try'}; mode = 'retry'; setTimeout(function(){ if(mode === 'retry'){ mode = 'play'; hintT = 0; game = def.make(); } }, 1500); };
G.win = function(){
  if(mode !== 'play') return; var first = !save.won[li], n0 = wins(); save.won[li] = true; store(); mode = 'cel'; toast = null; $('hud').style.display = 'none'; G.music(null); G.sfx('win');
  var n1 = wins(), gear = EXTRAS.filter(function(e){ return e.need > n0 && e.need <= n1; })[0] || null;
  cel = {t:0, first:first, final:li === 14, conf:[], gear:gear}; for(var i = 0; i < 70; i++) cel.conf.push({x:Math.random(), y:-Math.random(), v:G.rnd(.15, .4), c:G.pick(['#BA0C2F', '#A7B1B7', '#fff']), w:G.rnd(0, 7)});
  setTimeout(function(){ if(mode !== 'cel') return; $('bNext').style.display = li < 14 ? '' : 'none'; $('bNext').toggleAttribute('data-primary', li < 14); $('bWinLocker').toggleAttribute('data-primary', li >= 14); show('win'); }, 1600);
};
function drawScoreboard(y){
  var W = G.W, s = score(), w = Math.min(W - 20, 430), x = (W - w) / 2, h = 62;
  G.rr(x, y, w, h, 12, '#0c0d0f', '#A7B1B7', 4); G.rr(x + 6, y + 6, w / 2 - 9, h - 12, 8, '#BA0C2F'); G.rr(x + w / 2 + 3, y + 6, w / 2 - 9, h - 12, 8, '#1d2b4f');
  var fs = w < 380 ? 19 : 24; G.text('BUCKEYES', x + 14, y + h / 2, fs, '#fff', 'left', 0); G.text(String(s[0]), x + w / 2 - 12, y + h / 2, 34, '#ffd84a', 'right', 0);
  G.text(String(s[1]), x + w / 2 + 12, y + h / 2, 34, '#ffd84a', 'left', 0); G.rival(x + w - 12, y + h / 2 + 1, fs, 'right');
}
G.scoreboard = drawScoreboard;
function drawCel(dt){
  var W = G.W, H = G.H, c = cel; c.t += dt; var land = W > H;
  if(c.final){
    if(ART.victory) G.bg('bg-victory'); else { G.bg('bg-night'); var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,170,60,.42)'); g.addColorStop(1, 'rgba(255,210,90,.1)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      for(var i = 0; i < 9; i++){ var fx = (i + .5) / 9 * W + Math.sin(i * 7) * 14, bob = RM ? 0 : Math.abs(Math.sin(c.t * 5 + i * 1.7)) * 16; G.spr(i % 3 === 1 ? 'b-rec-catch' : 'b-fan', fx, H * (land ? .86 : .8) + (i % 2) * 26 - bob, 100, {flip:i % 2 === 0}); } }
  } else { ctx.fillStyle = 'rgba(10,12,16,.72)'; ctx.fillRect(0, 0, W, H); }
  var top = 16; drawScoreboard(top);
  var gy = H - (land ? 100 : 160), gh = Math.min(land ? H * .4 : H * .34, 260);
  if(c.final){
    G.text('THE BUCKEYES WIN THE GAME!', W / 2, top + 92, Math.min(34, (W - 16) / 15.5), '#ffd84a');
    G.uncle('jump', W / 2 - gh * .56, gy - 6 - (RM ? 0 : Math.abs(Math.sin(c.t * 5)) * 22), gh * .8);   // Uncle Courtnee jumps for joy behind the trophy
    G.spr('f-trophy', W / 2, gy + Math.sin(c.t * 4) * (RM ? 0 : 5), gh * 1.1);
    G.spr('c-down', W / 2 - Math.min(W * .34, 260), gy + 8, gh * .45); G.spr('w-mascot-cry', W / 2 + Math.min(W * .34, 260), gy + 6, gh * .62);
    G.small('Final: all 15 levels, all 15 gold pants. The fans storm the field!', W / 2, top + 120, Math.min(15, W / 30));
  } else {
    var wt = def.winText || 'BUCKEYES WIN!'; G.text(wt, W / 2, top + 92, Math.min(36, (W - 16) / (wt.length * .52)), '#ffd84a');
    G.shadow(W / 2, gy, gh * .3); if(ART.uniforms && c.t % 4.4 > 3.2) standing(ctx, W / 2, gy, gh * .97); else dance(ctx, W / 2, gy, gh, c.t);   // the dance, then a pose in the real uniform
    var mx = W / 2 + Math.min(W * .34, 250); G.spr(def.loser || 'w-mascot-cry', mx, gy + 4, gh * .62);
    var px = Math.max(74, W / 2 - Math.min(W * .34, 250)), pop = G.clamp((c.t - .5) * 2.5, 0, 1), ps = RM ? pop : pop * (1 + Math.sin(c.t * 5) * .05);
    if(ART.courtnee){ G.shadow(px, gy, gh * .2); G.uncle('five', px + 4, gy + 4 - (RM ? 0 : Math.abs(Math.sin(c.t * 6)) * 5), gh * .74); }   // a high five from Uncle Courtnee
    if(c.gear && pop > 0){ G.spr(c.gear.s, mx, gy - gh * .66, gh * .3 * ps); var nx = G.clamp(mx, 70, W - 70); G.small('New gear!', nx, gy + 14, 15, '#ffd84a'); G.small(c.gear.n, nx, gy + 32, 13); }
    if(pop > 0){ G.spr('i-pants', px, gy - gh * (ART.courtnee ? .8 : .2), gh * (ART.courtnee ? .34 : .5) * ps); G.small(c.first ? 'Gold pants charm!' : 'Won again!', px, gy + 14, 15, '#ffd84a'); if(c.first) G.small('+1 helmet sticker', px, gy + 32, 13); }
  }
  if(!RM) c.conf.forEach(function(p){ p.y += p.v * dt; if(p.y > 1.05) p.y = -.05; ctx.fillStyle = p.c; ctx.save(); ctx.translate(p.x * W + Math.sin(c.t * 3 + p.w) * 12, p.y * H); ctx.rotate(c.t * 4 + p.w); ctx.fillRect(-4, -2, 9, 5); ctx.restore(); });
}
function drawHUD(dt){
  var W = G.W;
  ctx.fillStyle = 'rgba(10,12,14,.62)'; ctx.fillRect(0, 0, W, 34);
  G.small((li + 1) + '. ' + def.name, 8, 17, 15, '#fff', 'left');
  if(game.hud){ var s = game.hud(); ctx.save(); ctx.font = 'bold 15px "Trebuchet MS",system-ui,sans-serif'; var nw = ctx.measureText((li + 1) + '. ' + def.name).width, sw = ctx.measureText(s).width; ctx.restore();
    if(nw + sw + 24 > W - 64){ G.rr(W - 70 - sw - 8, 36, sw + 16, 22, 8, 'rgba(10,12,14,.62)'); G.small(s, W - 62, 48, 15, '#ffd84a', 'right'); } else G.small(s, W - 64, 17, 15, '#ffd84a', 'right'); }
  if(game.hearts != null){ for(var i = 0; i < (game.maxHearts || 3); i++){ ctx.globalAlpha = i < game.hearts ? 1 : .25; var im = imgs['i-leaf']; if(im && !im.bad) ctx.drawImage(im, 8 + i * 26, 38, 23, 24); ctx.globalAlpha = 1; } }
  hintT += dt; var say = game.hint ? game.hint() : null;
  if(say || hintT < 7){ var tx = say || plain(G.say(def.ctl)); ctx.save(); ctx.font = 'bold 14px "Trebuchet MS",system-ui,sans-serif'; var tw = Math.min(W - 12, ctx.measureText(tx).width + 22); ctx.globalAlpha = say ? 1 : G.clamp(7 - hintT, 0, 1);
    G.rr((W - tw) / 2, G.H - 30, tw, 24, 12, 'rgba(10,12,14,.78)'); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(tx, W / 2, G.H - 17, W - 24); ctx.restore(); }
}
function drawToast(dt){
  if(!toast) return; toast.t += dt; var k = toast.t / toast.d; if(k >= 1){ toast = null; return; }
  var W = G.W, H = G.H, sz = Math.min(44, W / (toast.s.length * .55 + 2)) * (RM ? 1 : (1 + .25 * Math.max(0, 1 - toast.t * 6)));
  ctx.save(); ctx.globalAlpha = k > .8 ? (1 - k) * 5 : 1; G.text(toast.s, W / 2, H * .36, sz, toast.col); if(toast.sub) G.small(toast.sub, W / 2, H * .36 + sz * .9, 16); ctx.restore();
}
var last = 0;
function frame(ts){
  var dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts; G.t += dt; pollPad(dt);
  ctx.setTransform(G.px, 0, 0, G.px, 0, 0);
  if(game && (mode === 'play' || mode === 'retry' || mode === 'cel')){
    if(mode === 'play' && !paused){ keyAxes(); game.update(dt); }
    ctx.save(); if(shake > .3){ ctx.translate(G.rnd(-shake, shake), G.rnd(-shake, shake)); shake *= .86; } else shake = 0;
    game.draw(ctx); ctx.restore();
    if(mode === 'cel') drawCel(dt); else drawHUD(dt);
    drawToast(dt);
  } else { ctx.fillStyle = '#16181b'; ctx.fillRect(0, 0, G.W, G.H); if($('custom').classList.contains('on')) drawPreview(); else if($('locker').classList.contains('on')) drawLockerCv(); }
  requestAnimationFrame(frame);
}

// ---------- input: touch / mouse, keyboard, controller. Games get: down/move/up(x,y), tap(x,y), swipe(dir), press(btn), release(btn), and G.ax / G.ay ----------
var ptr = null, keys = {}, padAx = 0, padAy = 0;
function gcall(f, a, b){ if(mode === 'play' && !paused && game && game[f]) game[f](a, b); }
function bindInput(){
  cv.addEventListener('pointerdown', function(e){ wake(); setDev(e.pointerType === 'mouse' ? 'mouse' : 'touch'); var p = toLogical(e); ptr = {id:e.pointerId, x0:p.x, y0:p.y, t:G.t, x:p.x, y:p.y}; try{ cv.setPointerCapture(e.pointerId); }catch(x){} gcall('down', p.x, p.y); e.preventDefault(); });
  cv.addEventListener('pointermove', function(e){ if(!ptr || e.pointerId !== ptr.id) return; var p = toLogical(e); ptr.x = p.x; ptr.y = p.y; gcall('move', p.x, p.y); e.preventDefault(); });
  function end(e){ if(!ptr || e.pointerId !== ptr.id) return; var p = toLogical(e), dx = p.x - ptr.x0, dy = p.y - ptr.y0, d = Math.sqrt(dx * dx + dy * dy); gcall('up', p.x, p.y);
    if(d > 28 && G.t - ptr.t < .6) gcall('swipe', Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); else if(d <= 28) gcall('tap', p.x, p.y); ptr = null; }
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  document.addEventListener('touchmove', function(e){ if(!topOv()) e.preventDefault(); }, {passive:false});
  document.addEventListener('gesturestart', function(e){ e.preventDefault(); });
  document.addEventListener('pointerdown', wake, true);
  document.addEventListener('contextmenu', function(e){ e.preventDefault(); });
  var KMAP = {ArrowLeft:'left', ArrowRight:'right', ArrowUp:'up', ArrowDown:'down', KeyA:'left', KeyD:'right', KeyW:'up', KeyS:'down', Space:'a', Enter:'a', KeyZ:'a', KeyX:'x', KeyC:'b', KeyV:'y'};
  window.addEventListener('keydown', function(e){
    if(e.metaKey || e.ctrlKey || e.altKey) return; wake(); setDev('key'); var c = e.code, ov = topOv();
    if(ov){
      if(c === 'Escape' || c === 'Backspace'){ back(); e.preventDefault(); }
      else if(/^Arrow/.test(c)){ nav(c === 'ArrowLeft' ? -1 : c === 'ArrowRight' ? 1 : 0, c === 'ArrowUp' ? -1 : c === 'ArrowDown' ? 1 : 0); e.preventDefault(); }
      return;
    }
    if(c === 'Escape' || c === 'KeyP'){ pause(true); e.preventDefault(); return; }
    if(G.debug && c === 'KeyN'){ G.win(); return; }
    if(/^Arrow|Space/.test(c)) e.preventDefault(); if(e.repeat) return; keys[c] = true;
    if(mode === 'play' && !paused && game){ if(game.key && game.key(c)) return; var b = KMAP[c]; if(b){ G.held[b] = true; gcall('press', b); } }
  });
  window.addEventListener('keyup', function(e){ keys[e.code] = false; var b = KMAP[e.code]; if(b){ G.held[b] = false; gcall('release', b); } });
  window.addEventListener('blur', function(){ keys = {}; G.held = {}; if(mode === 'play' && !paused) pause(true); });
  document.addEventListener('visibilitychange', function(){ if(document.hidden && mode === 'play' && !paused) pause(true); });
}
function keyAxes(){
  var x = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0), y = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
  G.ax = x || padAx; G.ay = y || padAy;
}
// controller: standard layout. 0 A, 1 B, 2 X, 3 Y, 9 Start, 12-15 d-pad, axes 0/1 left stick.
var pprev = {}, navT = 0, PB = {0:'a', 1:'b', 2:'x', 3:'y', 5:'a', 7:'a', 12:'up', 13:'down', 14:'left', 15:'right'};
function pollPad(dt){
  var pads = navigator.getGamepads ? navigator.getGamepads() : [], p = null; for(var i = 0; i < pads.length; i++) if(pads[i] && pads[i].connected !== false){ p = pads[i]; break; }
  if(!p){ padAx = padAy = 0; return; }
  var now = {}, sx = p.axes[0] || 0, sy = p.axes[1] || 0, DEAD = .3;
  for(var b = 0; b < p.buttons.length; b++) now[b] = !!(p.buttons[b] && (p.buttons[b].pressed || p.buttons[b].value > .5));
  now.sl = sx < -.55; now.sr = sx > .55; now.su = sy < -.55; now.sd = sy > .55;
  var any = false; for(var k in now) if(now[k]) any = true; if(any){ setDev('pad'); wake(); }
  padAx = Math.abs(sx) > DEAD ? sx : (now[15] ? 1 : 0) - (now[14] ? 1 : 0); padAy = Math.abs(sy) > DEAD ? sy : (now[13] ? 1 : 0) - (now[12] ? 1 : 0);
  function edge(k){ return now[k] && !pprev[k]; }
  var ov = topOv();
  if(ov){
    var dx = (now[15] || now.sr ? 1 : 0) - (now[14] || now.sl ? 1 : 0), dy = (now[13] || now.sd ? 1 : 0) - (now[12] || now.su ? 1 : 0);
    if(dx || dy){ navT -= dt; if(edge(15) || edge(14) || edge(13) || edge(12) || edge('sr') || edge('sl') || edge('su') || edge('sd')){ nav(dx, dx ? 0 : dy); navT = .4; } else if(navT <= 0){ nav(dx, dx ? 0 : dy); navT = .16; } }
    if(edge(0)){ var a = document.activeElement; if(focusables().indexOf(a) < 0){ focusFirst(); a = document.activeElement; } if(a && a.click) a.click(); }
    if(edge(1)) back();
    if(edge(9)){ if(paused) pause(false); else { var pr = ov.querySelector('[data-primary]'); if(pr) pr.click(); } }
  } else if(mode === 'play' && game){
    if(edge(9)) pause(true);
    else {
      for(var q in PB){ if(edge(q)){ G.held[PB[q]] = true; gcall('press', PB[q]); } else if(!now[q] && pprev[q]){ G.held[PB[q]] = false; gcall('release', PB[q]); } }
      [['sl', 'left'], ['sr', 'right'], ['su', 'up'], ['sd', 'down']].forEach(function(m){ if(edge(m[0])) gcall('press', m[1]); else if(!now[m[0]] && pprev[m[0]]) gcall('release', m[1]); });
    }
  }
  pprev = now;
}

// ---------- boot ----------
G.boot = function(){
  save = load(); G.save = save; cv = $('cv'); ctx = cv.getContext('2d'); resize(); window.addEventListener('resize', resize); window.addEventListener('orientationchange', function(){ setTimeout(resize, 200); });
  bindInput(); setMute(save.mute);
  $('bPlay').onclick = function(){ wake(); openLocker(); }; $('bCustomT').onclick = $('bCustomL').onclick = function(){ wake(); openCustom(); };
  $('bMuteT').onclick = $('bMuteP').onclick = function(){ wake(); setMute(!save.mute); G.sfx('tap'); };
  $('bTitle').onclick = openTitle; $('bCustomDone').onclick = function(){ show('custom', false); if($('custom').dataset.from === 'locker') openLocker(); };
  $('bGo').onclick = function(){ wake(); startLevel(); }; $('bHowBack').onclick = openLocker;
  $('bPause').onclick = function(){ pause(true); }; $('bResume').onclick = function(){ pause(false); };
  $('bRestart').onclick = function(){ hideAll(); startLevel(); }; $('bQuit').onclick = openLocker;
  $('bNext').onclick = function(){ if(li < 14) openHow(li + 1); else openLocker(); }; $('bWinLocker').onclick = openLocker;
  window.addEventListener('gamepadconnected', function(){ setDev('pad'); });
  window.__gideon = {state:function(){ return {mode:mode, level:li, paused:paused, won:save.won.slice(), music:mus.name, mstep:mus.step, astate:AC ? AC.state : null, dev:G.dev, W:G.W, H:G.H, game:game, top:(topOv() || {}).id || null}; }};
  loadArt(function(){ $('title').style.backgroundImage = 'url(sprites/banner.webp)'; $('load').style.display = 'none'; openTitle(); requestAnimationFrame(frame); });
};
})();

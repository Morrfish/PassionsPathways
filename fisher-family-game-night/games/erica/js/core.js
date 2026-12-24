// Erica: Hometown Hero - core: save data, sound, screens, and input (touch, keyboard, mouse, controller).
(function(){
'use strict';
var E = window.E = {};
E.$ = function(id){ return document.getElementById(id); };
var $ = E.$;
E.debug = /[?&]debug/.test(location.search);
E.reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
E.clamp = function(v, a, b){ return v < a ? a : v > b ? b : v; };
E.lerp = function(a, b, t){ return a + (b - a)*t; };
E.rng = function(seed){ var s = seed >>> 0 || 1; return function(){ s = (s + 0x6D2B79F5) >>> 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0)/4294967296; }; };

// ---------- save ----------
var KEY = 'ffgn-erica-';
E.store = {
  get:function(k, d){ try{ var v = localStorage.getItem(KEY + k); return v ? JSON.parse(v) : d; }catch(e){ return d; } },
  set:function(k, v){ try{ localStorage.setItem(KEY + k, JSON.stringify(v)); }catch(e){} },
  del:function(k){ try{ localStorage.removeItem(KEY + k); }catch(e){} }
};
var DEF = {ch:0, pow:[], heart:0, sel:'', town:'arlington', outfit:{shirt:0, sleeve:0, pants:0, cape:0, capeOn:1}, mute:0, fp:0, small:0, wants:0, help:0, house:0, parade:0};
E.S = E.store.get('save', null) || {};
for(var k in DEF) if(E.S[k] === undefined) E.S[k] = JSON.parse(JSON.stringify(DEF[k]));
E.saveNow = function(){ E.store.set('save', E.S); };
E.heartLevel = function(){ var h = E.S.heart, l = 1, need = 60; while(h >= need && l < 20){ h -= need; l++; need += 30; } return {lvl:l, frac:l >= 20 ? 1 : h/need}; };

// ---------- sound ----------
var AC = null, master = null;
function ac(){ if(!AC){ try{ AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = E.S.mute ? 0 : .5; master.connect(AC.destination); }catch(e){} } if(AC && AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, d, type, vol, f2, delay){
  if(!AC) return; var t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if(f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .2, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + d);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02);
}
function noise(d, vol, freq, delay){
  if(!AC) return; var t = AC.currentTime + (delay || 0), n = Math.floor(AC.sampleRate*d), b = AC.createBuffer(1, n, AC.sampleRate), a = b.getChannelData(0);
  for(var i = 0; i < n; i++) a[i] = (Math.random()*2 - 1)*(1 - i/n);
  var s = AC.createBufferSource(), g = AC.createGain(), f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq || 1200; g.gain.value = vol || .2;
  s.buffer = b; s.connect(f); f.connect(g); g.connect(master); s.start(t);
}
E.tone = tone; E.noise = noise;
// play a sound made on the spot (fn uses E.tone / E.noise), unless sound is off
E.snd = function(fn){ if(E.S.mute) return; if(!ac()) return; try{ fn(); }catch(e){} };
var SFX = {
  click:function(){ tone(660, .06, 'triangle', .15); },
  pick:function(){ tone(420, .08, 'triangle', .2, 700); },
  drop:function(){ tone(300, .1, 'triangle', .2, 180); },
  ding:function(){ tone(880, .12, 'sine', .22); tone(1320, .25, 'sine', .2, 0, .1); },
  good:function(){ [523, 659, 784, 1047].forEach(function(f, i){ tone(f, .22, 'triangle', .2, 0, i*.1); }); },
  fanfare:function(){ [523, 523, 659, 784, 659, 784, 1047].forEach(function(f, i){ tone(f, .28, 'square', .1, 0, i*.14); tone(f/2, .28, 'triangle', .14, 0, i*.14); }); },
  power:function(){ tone(300, .35, 'sawtooth', .1, 1200); tone(600, .35, 'sine', .15, 1800); },
  whoosh:function(){ noise(.35, .25, 1800); },
  zap:function(){ tone(900, .08, 'square', .06, 500); },
  no:function(){ tone(200, .15, 'square', .1, 140); },
  jump:function(){ tone(320, .15, 'sine', .15, 560); },
  bark:function(){ tone(380, .08, 'square', .12, 240); tone(420, .09, 'square', .12, 250, .12); },
  meow:function(){ tone(700, .3, 'triangle', .14, 480); },
  freeze:function(){ tone(1500, .5, 'sine', .15, 300); noise(.4, .1, 6000); },
  thunder:function(){ noise(1.2, .4, 300); },
  shout:function(){ tone(500, .5, 'sawtooth', .12, 800); tone(750, .5, 'sawtooth', .08, 1200); },
  grow:function(){ [392, 494, 587, 784].forEach(function(f, i){ tone(f, .15, 'sine', .15, 0, i*.06); }); },
  step:function(){ noise(.05, .05, 500); },
  engine:function(){ tone(90, .2, 'sawtooth', .05, 110); },
  heart:function(){ tone(660, .1, 'sine', .2); tone(880, .2, 'sine', .2, 0, .09); }
};
E.sfx = function(n){ if(E.S.mute) return; if(!ac()) return; try{ SFX[n] && SFX[n](); }catch(e){} };
E.setMute = function(m){ E.S.mute = m ? 1 : 0; E.saveNow(); if(master) master.gain.value = m ? 0 : .5; var t = (m ? '\uD83D\uDD07 Sound off' : '\uD83D\uDD0A Sound on'); $('bSound').textContent = t; $('pSound').textContent = t; };
// a soft little tune that loops while playing
var mus = {on:false, t:0, i:0};
var TUNE = [0, 4, 7, 4, 9, 7, 4, 2, 0, 4, 7, 12, 9, 7, 4, 7, 5, 9, 12, 9, 7, 4, 2, 4, 0, 2, 4, 7, 4, 2, 0, -3];
E.music = function(on){ mus.on = on; };
function musTick(dt){
  if(!mus.on || E.S.mute || !AC) return; mus.t -= dt;
  if(mus.t <= 0){ mus.t += .34; var n = TUNE[mus.i % TUNE.length], f = 261.6*Math.pow(2, n/12); tone(f, .5, 'sine', .035); if(mus.i % 4 === 0) tone(f/2, .9, 'triangle', .04); mus.i++; }
}

// ---------- screens ----------
var ui = E.ui = {stack:[], focusEl:null, onChange:null};
ui.top = function(){ return ui.stack.length ? ui.stack[ui.stack.length - 1] : null; };
ui.open = function(id){ var i = ui.stack.indexOf(id); if(i >= 0) ui.stack.splice(i, 1); ui.stack.push(id); $(id).classList.add('on'); $(id).style.zIndex = 10 + ui.stack.length; ui.focusEl = null; ui.refocus(); if(ui.onChange) ui.onChange(); };
ui.close = function(id){ id = id || ui.top(); var i = ui.stack.indexOf(id); if(i >= 0) ui.stack.splice(i, 1); if(id) $(id).classList.remove('on'); ui.focusEl = null; ui.refocus(); if(ui.onChange) ui.onChange(); };
ui.closeAll = function(){ ui.stack.slice().forEach(function(id){ $(id).classList.remove('on'); }); ui.stack = []; ui.setFocus(null); if(ui.onChange) ui.onChange(); };
ui.isOpen = function(id){ return ui.stack.indexOf(id) >= 0; };
ui.items = function(){
  var t = ui.top(); if(!t) return [];
  return Array.prototype.filter.call($(t).querySelectorAll('button, a.btn, a.back'), function(b){ return !b.disabled && b.offsetParent !== null; });
};
ui.setFocus = function(el){ if(ui.focusEl) ui.focusEl.classList.remove('gpf'); ui.focusEl = el; if(el && E.inp.navShown){ el.classList.add('gpf'); if(el.scrollIntoView) el.scrollIntoView({block:'nearest', inline:'nearest'}); } };
ui.refocus = function(){
  var it = ui.items(); if(!it.length){ ui.setFocus(null); return; }
  if(ui.focusEl && it.indexOf(ui.focusEl) >= 0){ ui.setFocus(ui.focusEl); return; }
  var t = $(ui.top()), pref = t.querySelector('.btn.go:not(:disabled), .sel');
  ui.setFocus(pref && it.indexOf(pref) >= 0 ? pref : it[0]);
};
// the button of a list that lies in a direction from another one
function pick(list, from, dx, dy){
  var r = from.getBoundingClientRect(), cx = r.left + r.width/2, cy = r.top + r.height/2, best = null, bs = 1e9;
  list.forEach(function(b){
    if(b === from) return; var q = b.getBoundingClientRect(), x = q.left + q.width/2, y = q.top + q.height/2, ox = x - cx, oy = y - cy;
    var along = ox*dx + oy*dy, across = Math.abs(ox*dy) + Math.abs(oy*dx); var ovl = dx ? !(q.bottom < r.top + 2 || q.top > r.bottom - 2) : !(q.right < r.left + 2 || q.left > r.right - 2); if(!ovl && across > along*(dx ? 1 : 3)) return;
    // overlap in the cross direction counts as "in line"
    if(dx && !(q.bottom < r.top + 2 || q.top > r.bottom - 2)) across *= .15;
    if(dy && !(q.right < r.left + 2 || q.left > r.right - 2)) across *= .15;
    if(along < 4) return; var s = along + across*2.2; if(s < bs){ bs = s; best = b; }
  });
  return best;
}
// the builders have three groups of buttons: the top bar, the tools and the options of the tool
function desGroups(){ var t = $(ui.top()); return [t.querySelector('.top'), t.querySelector('.tools'), t.querySelector('.opts')].map(function(c){ return c ? Array.prototype.filter.call(c.querySelectorAll('button'), function(b){ return !b.disabled && b.offsetParent !== null; }) : []; }); }
function desWhere(el){ var gs = desGroups(), at = null; gs.forEach(function(g, i){ var k = g.indexOf(el); if(k >= 0) at = {g:i, i:k}; }); return at; }
function desLand(g){ return g.filter(function(b){ return b.classList.contains('sel'); })[0] || g[0]; }
function desFocus(el, withCursor){ E.inp.navShown = true; ui.setFocus(el); if(withCursor){ var q = el.getBoundingClientRect(); vc.x = q.left + q.width/2; vc.y = q.top + q.height/2; showCur(); } }
// click a builder button and keep the highlight where it was, even when the click rebuilt the row
function desClick(el){ var at = desWhere(el); el.click(); if(ui.top() && cursorMode() && at && !el.isConnected){ var g = desGroups()[at.g]; if(g.length){ var n = g[Math.min(at.i, g.length - 1)]; ui.setFocus(n); } } }
// d-pad in a builder: move inside the group; at its edge (up/down) step to the group above or below
function desMove(dx, dy){
  var gs = desGroups(), at = ui.focusEl && desWhere(ui.focusEl), best = null;
  if(!at) best = desLand(gs[1].length ? gs[1] : gs[0]);
  else { best = pick(gs[at.g], ui.focusEl, dx, dy);
    if(!best && dy){ for(var ni = at.g + dy; ni >= 0 && ni < 3; ni += dy) if(gs[ni].length){ best = at.g === 0 || ni === 0 ? (pick(gs[ni].concat([ui.focusEl]), ui.focusEl, dx, dy) || desLand(gs[ni])) : desLand(gs[ni]); break; } } }
  if(best){ desFocus(best, true); E.sfx('click'); }
}
// shoulder buttons in a builder: LB/RB change the tool, LT/RT step along the tool's options (A picks one)
function desShoulder(kind, d){
  var gs = desGroups(), g = gs[kind === 'tool' ? 1 : 2]; if(!g.length) return;
  if(kind === 'tool'){ var i = g.indexOf(desLand(g)), n = g[(i + d + g.length) % g.length]; n.click(); desFocus(n, false); }
  else { var at = ui.focusEl && desWhere(ui.focusEl), k = at && at.g === 2 ? E.clamp(at.i + d, 0, g.length - 1) : g.indexOf(desLand(g)); desFocus(g[k], true); E.sfx('click'); }
}
ui.move = function(dx, dy){
  var it = ui.items(); if(!it.length) return; var shown = E.inp.navShown; E.inp.navShown = true;
  if(cursorMode()){ desMove(dx, dy); return; }
  if(!ui.focusEl || it.indexOf(ui.focusEl) < 0){ ui.setFocus(it[0]); return; }
  if(!shown){ ui.setFocus(ui.focusEl); return; }
  var best = pick(it, ui.focusEl, dx, dy);
  if(best){ ui.setFocus(best); E.sfx('click'); }
};
ui.press = function(){ var it = ui.items(); if(ui.focusEl && it.indexOf(ui.focusEl) >= 0){ ui.focusEl.click(); } else ui.refocus(); };
ui.back = function(){ var t = ui.top(); if(!t) return false; var b = $(t).querySelector('[data-back]'); if(b && !b.disabled){ b.click(); return true; } return false; };
ui.toast = function(msg, ms){ var t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(ui._tt); ui._tt = setTimeout(function(){ t.classList.remove('on'); }, ms || 2200); };
ui.fade = function(text, fn){ var f = $('fade'); f.textContent = text || ''; f.classList.add('on'); setTimeout(function(){ try{ fn && fn(); } finally { setTimeout(function(){ f.classList.remove('on'); }, 60); } }, 280); };
// yes/no or pick-one pop-up. btns: [[label, fn, class]]
ui.confirm = function(title, text, btns, input){
  $('cfttl').textContent = title; $('cftxt').textContent = text || ''; var bx = $('cfbtns'); bx.innerHTML = '';
  var inp = $('tname'); inp.style.display = input !== undefined ? 'block' : 'none'; if(input !== undefined) inp.value = input;
  btns.forEach(function(b, i){ var el = document.createElement('button'); el.className = 'btn ' + (b[2] || (i ? 'alt' : 'go')); el.textContent = b[0]; if(b[3]) el.setAttribute('data-back', ''); el.onclick = function(){ E.sfx('click'); ui.close('confirm'); b[1] && b[1](inp.value); }; bx.appendChild(el); });
  ui.open('confirm');
};
// big card (power unlocked, chapter done...)
ui.card = function(o){
  var im = $('cardimg'), ic = $('cardicon'); im.style.display = o.img ? 'block' : 'none'; if(o.img) im.src = o.img; ic.style.display = o.icon ? 'block' : 'none'; if(o.icon) ic.src = o.icon;
  $('cardttl').textContent = o.title; $('cardtxt').textContent = o.text || ''; var bx = $('cardbtns'); bx.innerHTML = '';
  (o.btns || [['OK']]).forEach(function(b, i){ var el = document.createElement('button'); el.className = 'btn ' + (i ? 'alt' : 'go'); el.textContent = b[0]; if(i === 0) el.setAttribute('data-back', ''); el.onclick = function(){ E.sfx('click'); ui.close('card'); b[1] && b[1](); }; bx.appendChild(el); });
  ui.open('card');
};
// talking scene: lines = [[who, mood, text], ...]
var NAMES = {erica:'Erica', gideon:'Gideon', claire:'Claire', caleb:'Caleb', corbin:'Corbin', farmer:'Farmer Walt', teacher:'Miss Penny', mail:'Mailman Joe', cook:'Dot the cook', busdriver:'Mr. Hank', mayor:'Mayor June', courtnee:'Uncle Courtnee'};
E.NAMES = NAMES;
var dlg = {lines:null, i:0, done:null};
ui.say = function(lines, done){
  if(!lines || !lines.length){ done && done(); return; }
  dlg.lines = lines; dlg.i = 0; dlg.done = done; showLine(); ui.open('dialog');
};
function showLine(){
  var l = dlg.lines[dlg.i], who = l[0], mood = l[1], f = $('dlgface');
  var file = who === 'erica' ? 'erica-' + (mood || 'happy') : who === 'courtnee' ? 'courtnee-' + (mood || 'happy') : NAMES[who] && ['gideon', 'claire', 'caleb', 'corbin'].indexOf(who) >= 0 ? who + '-' + (mood === 'upset' ? 'upset' : 'happy') : who;
  f.style.visibility = 'visible'; f.onerror = function(){ f.style.visibility = 'hidden'; }; f.src = 'sprites/face/' + file + '.webp';
  $('dlgname').textContent = NAMES[who] || who; $('dlgtxt').textContent = l[2];
}
$('dlgbox').onclick = function(){
  if(!dlg.lines) return; E.sfx('click'); dlg.i++;
  if(dlg.i >= dlg.lines.length){ var d = dlg.done; dlg.lines = null; dlg.done = null; ui.close('dialog'); d && d(); } else showLine();
};
ui.talking = function(){ return !!dlg.lines; };

// ---------- input ----------
var inp = E.inp = {mx:0, my:0, lx:0, ly:0, jump:false, down:false, hits:{}, usedPad:false, navShown:false, rx:0, ry:0};
inp.hit = function(n){ if(inp.hits[n]){ inp.hits[n] = 0; return true; } return false; };
inp.fire = function(n){ inp.hits[n] = 1; };
E.playing = function(){ return E.mode === 'play' && !ui.stack.length; };
var keys = {};
var KMAP = {KeyE:'act', Enter:'act', KeyF:'pow', KeyV:'cam', KeyM:'map', KeyQ:'pick', Tab:'pick', Escape:'pause', KeyP:'pause', KeyG:'story', KeyR:'speed', KeyT:'who'};
window.addEventListener('keydown', function(e){
  if(e.target && e.target.tagName === 'INPUT'){ if(e.code === 'Enter'){ e.target.blur(); } return; }
  ac(); var was = keys[e.code]; keys[e.code] = 1;
  if(E.playing()){
    if(!was){ var k = KMAP[e.code]; if(k) inp.fire(k); if(/^Digit\d$/.test(e.code)) inp.fire('p' + e.code.slice(5)); if(e.code === 'Space') inp.fire('jump'); }
    keys[e.code] = 1; if(/^(Arrow|Space|Tab)/.test(e.code)) e.preventDefault(); document.documentElement.classList.add('kb'); return;
  }
  // menus by keyboard
  var c = e.code;
  if(c === 'ArrowLeft'){ ui.move(-1, 0); e.preventDefault(); } else if(c === 'ArrowRight'){ ui.move(1, 0); e.preventDefault(); }
  else if(c === 'ArrowUp'){ ui.move(0, -1); e.preventDefault(); } else if(c === 'ArrowDown'){ ui.move(0, 1); e.preventDefault(); }
  else if(c === 'Enter' || c === 'Space'){ if(ui.top() === 'dialog'){ $('dlgbox').click(); } else if(inp.navShown && ui.focusEl){ ui.press(); } e.preventDefault(); }
  else if(c === 'Escape'){ ui.back(); }
});
window.addEventListener('keyup', function(e){ keys[e.code] = 0; });
window.addEventListener('blur', function(){ keys = {}; });

// touch stick
var stick = $('stick'), knob = stick.firstElementChild, sid = null, sv = {x:0, y:0};
function stickSet(e){ var r = stick.getBoundingClientRect(), x = (e.clientX - r.left - r.width/2)/(r.width/2), y = (e.clientY - r.top - r.height/2)/(r.height/2), l = Math.hypot(x, y); sv.run = l > 1.25; stick.classList.toggle('run', sv.run); if(l > 1){ x /= l; y /= l; } sv.x = x; sv.y = y; knob.style.transform = 'translate(' + x*60 + '%,' + y*60 + '%)'; }
stick.addEventListener('pointerdown', function(e){ ac(); sid = e.pointerId; try{ stick.setPointerCapture(sid); }catch(x){} stickSet(e); e.preventDefault(); });
stick.addEventListener('pointermove', function(e){ if(e.pointerId === sid) stickSet(e); });
function stickEnd(e){ if(e.pointerId === sid){ sid = null; sv.x = sv.y = 0; sv.run = false; stick.classList.remove('run'); knob.style.transform = ''; } }
stick.addEventListener('pointerup', stickEnd); stick.addEventListener('pointercancel', stickEnd);
// look by dragging on the 3D view
var cv = $('c'), lid = null, lpx = 0, lpy = 0;
cv.addEventListener('pointerdown', function(e){ ac(); if(lid === null){ lid = e.pointerId; lpx = e.clientX; lpy = e.clientY; try{ cv.setPointerCapture(lid); }catch(x){} } });
cv.addEventListener('pointermove', function(e){ if(e.pointerId === lid){ inp.lx += (e.clientX - lpx)*.006; inp.ly += (e.clientY - lpy)*.005; lpx = e.clientX; lpy = e.clientY; } });
function lookEnd(e){ if(e.pointerId === lid) lid = null; }
cv.addEventListener('pointerup', lookEnd); cv.addEventListener('pointercancel', lookEnd);
cv.addEventListener('wheel', function(e){ inp.zoom = (inp.zoom || 0) + (e.deltaY > 0 ? 1 : -1); }, {passive:true});
// HUD buttons
var holdBtn = {};
function hudBtn(id, name, hold){
  var b = $(id);
  b.addEventListener('pointerdown', function(e){ ac(); e.preventDefault(); b.classList.add('down'); inp.fire(name); if(hold) holdBtn[hold] = 1; });
  var up = function(){ b.classList.remove('down'); if(hold) holdBtn[hold] = 0; };
  b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up);
  b.addEventListener('contextmenu', function(e){ e.preventDefault(); });
}
hudBtn('bAct', 'act'); hudBtn('bJump', 'jump', 'jump'); hudBtn('bDown', 'down', 'down'); hudBtn('bPow', 'pow'); hudBtn('bSw', 'pick');
hudBtn('bWho', 'who'); hudBtn('bCam', 'cam'); hudBtn('bMap', 'map'); hudBtn('bPause', 'pause'); hudBtn('objbtn', 'story');
document.addEventListener('contextmenu', function(e){ if(e.target.tagName !== 'INPUT') e.preventDefault(); });
document.addEventListener('pointerdown', function(e){ if(e.pointerType !== 'gp'){ if(inp.navShown && e.isTrusted){ inp.navShown = false; ui.setFocus(ui.focusEl); } if(e.isTrusted) hideCur(); } }, true);

// ---------- controller ----------
var pv = [], rep = {t:0, d:''}, vc = {x:0, y:0, on:false, downEl:null}, curEl = $('vcur');
function cursorMode(){ var t = ui.top(); return t === 'hdes' || t === 'tdes'; }
function showCur(){ vc.on = true; curEl.style.display = 'block'; curEl.style.transform = 'translate(' + vc.x + 'px,' + vc.y + 'px)'; }
function hideCur(){ if(vc.on){ vc.on = false; curEl.style.display = 'none'; } }
E.cursorOn = function(){ return vc.on; };
function ptr(type, el, pressed){
  try{ el.dispatchEvent(new PointerEvent(type, {bubbles:true, cancelable:true, clientX:vc.x, clientY:vc.y, pointerId:77, pointerType:'mouse', isPrimary:true, button:type === 'pointermove' ? -1 : 0, buttons:pressed ? 1 : 0})); }catch(x){}
}
function getPad(){ var ps = navigator.getGamepads ? navigator.getGamepads() : []; for(var i = 0; i < ps.length; i++) if(ps[i] && ps[i].connected !== false && ps[i].buttons) return ps[i]; return null; }
function dz(v){ return Math.abs(v) < .2 ? 0 : (v - Math.sign(v)*.2)/.8; }
var padMove = {x:0, y:0}, padHold = {}, padRun = false;
E.pollPad = function(dt){
  var p = getPad(); padMove.x = padMove.y = 0; padHold.jump = padHold.down = padHold.run = 0; inp.rx = inp.ry = 0;
  if(!p) return;
  var b = function(i){ return p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > .5); };
  var edge = function(i){ var d = b(i), was = pv[i]; pv[i] = d; return d && !was; };
  var ax = dz(p.axes[0] || 0), ay = dz(p.axes[1] || 0), rx = dz(p.axes[2] || 0), ry = dz(p.axes[3] || 0);
  var any = ax || ay || rx || ry; for(var i = 0; i < 16 && !any; i++) if(b(i)) any = true;
  if(any && !inp.usedPad){ inp.usedPad = true; document.documentElement.classList.add('pad'); ac(); }
  var dl = b(14), dr = b(15), du = b(12), dd = b(13);
  if(E.playing()){
    hideCur(); padMove.x = ax; padMove.y = ay;
    inp.lx += rx*2.6*dt; inp.ly += ry*1.8*dt;
    padHold.jump = b(0); padHold.down = b(1); if(edge(10)) padRun = !padRun; if(!ax && !ay) padRun = false; padHold.run = padRun;
    if(edge(0)) inp.fire('jump'); if(edge(1)) inp.fire('down'); if(edge(2)) inp.fire('act'); if(edge(3)) inp.fire('cam');
    if(edge(7)) inp.fire('pow'); if(edge(5)) inp.fire('pick'); if(edge(4)) inp.fire('next'); if(edge(6)) inp.fire('speed');
    if(edge(9)) inp.fire('pause'); if(edge(8)) inp.fire('map'); if(edge(12)) inp.fire('story'); edge(13); if(edge(14)) inp.fire('who'); edge(15);
    return;
  }
  // a Game Shop cabinet is being played: it reads the controller itself
  if(E.rawPad){ hideCur(); var e0 = edge(0), e1 = edge(1), e2 = edge(2), e9 = edge(9); E.rawPad && E.rawPad({ax:dl ? -1 : dr ? 1 : ax, ay:du ? -1 : dd ? 1 : ay, a:b(0) ? 1 : 0, aE:e0, bE:e1, xE:e2, startE:e9}); for(var q = 3; q < 16; q++) if(q !== 9) pv[q] = b(q); return; }
  // menus
  inp.rx = rx; inp.ry = ry; if(!cursorMode()) hideCur();
  var dir = '';
  if(du) dir = 'u'; else if(dd) dir = 'd'; else if(dl) dir = 'l'; else if(dr) dir = 'r';
  if(cursorMode()){
    if(ax || ay){ if(!vc.on){ var r = $(ui.top()).querySelector('canvas').getBoundingClientRect(); vc.x = r.left + r.width/2; vc.y = r.top + r.height/2; } vc.x = E.clamp(vc.x + ax*520*dt, 2, innerWidth - 2); vc.y = E.clamp(vc.y + ay*520*dt, 2, innerHeight - 2); showCur(); if(vc.downEl) ptr('pointermove', vc.downEl, true); else { var u = document.elementFromPoint(vc.x, vc.y); if(u && u.tagName === 'CANVAS') ptr('pointermove', u, false); } }
    var a = b(0), wasA = pv[0]; pv[0] = a;
    if(a && !wasA){
      if(!vc.on){ if(ui.focusEl && ui.focusEl.isConnected) desClick(ui.focusEl); else ui.refocus(); }
      else { var el = document.elementFromPoint(vc.x, vc.y); if(el && el.tagName === 'CANVAS'){ vc.downEl = el; ptr('pointerdown', el, true); } else if(el){ var bt = el.closest('button, a'); if(bt){ ui.setFocus(bt); desClick(bt); } } }
    }
    if(!a && wasA && vc.downEl){ ptr('pointerup', vc.downEl, false); vc.downEl = null; }
    if(!vc.downEl){ if(edge(4)) desShoulder('tool', -1); if(edge(5)) desShoulder('tool', 1); if(edge(6)) desShoulder('opt', -1); if(edge(7)) desShoulder('opt', 1); }
  } else {
    if(!dir){ if(ay < -.6) dir = 'u'; else if(ay > .6) dir = 'd'; else if(ax < -.6) dir = 'l'; else if(ax > .6) dir = 'r'; }
    if(edge(0)){ inp.navShown = true; if(ui.top() === 'dialog') $('dlgbox').click(); else ui.press(); }
  }
  if(dir){ rep.t -= dt; if(rep.d !== dir || rep.t <= 0){ rep.t = rep.d === dir ? .16 : .38; rep.d = dir; ui.move(dir === 'l' ? -1 : dir === 'r' ? 1 : 0, dir === 'u' ? -1 : dir === 'd' ? 1 : 0); } } else rep.d = '';
  if(edge(1)){ if(ui.top() === 'dialog') $('dlgbox').click(); else ui.back(); }
  if(edge(9)){ if(ui.top() === 'pause' || ui.top() === 'dialog') (ui.top() === 'dialog' ? $('dlgbox') : $('pResume')).click(); }
  for(var j = 2; j < 16; j++) if(j !== 9) pv[j] = b(j);
};
// gather everything into inp.mx / inp.my each frame
E.readInput = function(dt){
  E.pollPad(dt); musTick(dt);
  var x = 0, y = 0;
  if(E.playing()){
    if(keys.KeyA) x -= 1; if(keys.KeyD) x += 1; if(keys.KeyW) y -= 1; if(keys.KeyS) y += 1;
    if(keys.ArrowLeft) inp.lx -= 2.4*dt; if(keys.ArrowRight) inp.lx += 2.4*dt; if(keys.ArrowUp) inp.ly -= 1.5*dt; if(keys.ArrowDown) inp.ly += 1.5*dt;
    x += sv.x + padMove.x; y += sv.y + padMove.y;
    var l = Math.hypot(x, y); if(l > 1){ x /= l; y /= l; }
    inp.jump = !!(keys.Space || holdBtn.jump || padHold.jump); inp.down = !!(keys.KeyC || keys.ControlLeft || holdBtn.down || padHold.down);
    // Shift, a click of the left stick, or the touch stick pushed past its ring: sprint on foot (and still "down" while flying, as Shift always was)
    inp.run = !!(keys.ShiftLeft || keys.ShiftRight || padHold.run || sv.run);
  } else { inp.jump = inp.down = inp.run = false; inp.hits = {}; inp.lx = inp.ly = 0; }
  inp.mx = x; inp.my = y;
};
window.addEventListener('gamepadconnected', function(){ ui.toast('Controller connected!'); });
function fit(){ var u = E.clamp(Math.min(innerWidth, innerHeight)/100, 3.4, 8.5); if(Math.max(innerWidth, innerHeight)/u < 150) u = Math.max(innerWidth, innerHeight)/150; document.documentElement.style.setProperty('--u', u + 'px'); E.onResize && E.onResize(); }
window.addEventListener('resize', fit); window.addEventListener('orientationchange', function(){ setTimeout(fit, 200); }); fit(); E.fit = fit;
})();

// Everything on the screen and in your hands: controls, the HUD, Uncle Courtnee's fill-in-the-blank cards,
// the little ACTION games, the storybook and the menus.
'use strict';
var hud = $('hud'), g = hud.getContext('2d'), HK = touch ? 1.5 : 2;
hud.width = W*HK; hud.height = H*HK;
var FONT = '"Trebuchet MS", system-ui, sans-serif', SERIF = 'Georgia, "Times New Roman", serif';
var curOv = 'title', MG = null, lastDev = touch ? 'touch' : 'key', msgs = [], cap_ = null, UIQ = [], okHeld = false;
function msg(s){ msgs.push({s:s, t:3.4}); if(msgs.length > 3) msgs.shift(); }
function caption(s, t){ cap_ = {s:s, t:t || 5}; SFX.teller(); }
function blankOn(){ return $('blank').classList.contains('on'); }
function dlgOn(){ return $('dlg').classList.contains('on'); }
function syncPause(){ paused = !!(curOv || blankOn() || dlgOn() || MG); if(paused){ for(var k in IN) IN[k] = 0; if(document.exitPointerLock && document.pointerLockElement) document.exitPointerLock(); } }
function show(id){ ['title', 'open', 'chsel', 'intro', 'book', 'pause', 'places', 'custom', 'cost', 'name', 'end', 'code', 'smash'].forEach(function(k){ $(k).classList.toggle('on', k === id); }); curOv = id; if(id){ var wl = $(id).querySelectorAll('.wc'); for(var wi = 0; wi < wl.length; wi++) fitCard(wl[wi]); } camFace = id === 'custom' ? 1 : 0; $('smashB').classList.toggle('away', id !== 'title'); syncPause(); focusFirst(); }
function mode(){ if(MG) return 'mini'; if(blankOn()) return 'blank'; if(dlgOn()) return 'dlg'; if(curOv) return 'menu'; return 'play'; }

// ---------- moving around menus with keys or a controller ----------
var navEl = null;
function navRoot(){ var m = mode(); return m === 'blank' ? $('blank') : m === 'dlg' ? $('dlg') : m === 'menu' ? $(curOv) : null; }
function navList(){ var r = navRoot(); if(!r) return []; return Array.prototype.filter.call(r.querySelectorAll('.nav'), function(e){ return !e.disabled && e.offsetParent !== null; }); }
function setFocus(e){ if(navEl) navEl.classList.remove('foc'); navEl = e; if(e){ e.classList.add('foc'); if(e.scrollIntoView && e.closest('.panel')) e.scrollIntoView({block:'nearest'}); } }
function focusFirst(){ setTimeout(function(){ var l = navList(); setFocus(l.filter(function(e){ return e.classList.contains('first'); })[0] || l[0] || null); }, 0); }
function navMove(dx, dy){ var l = navList(); if(!l.length) return; if(!navEl || l.indexOf(navEl) < 0){ setFocus(l[0]); return; }
  var a = navEl.getBoundingClientRect(), ax = a.left + a.width/2, ay = a.top + a.height/2, best = null, bs = 1e9;
  if(document.documentElement.classList.contains('turn')){ var t = dx; dx = -dy; dy = t; }
  l.forEach(function(e){ if(e === navEl) return; var b = e.getBoundingClientRect(), ex = b.left + b.width/2 - ax, ey = b.top + b.height/2 - ay, along = ex*dx + ey*dy, across = Math.abs(ex*dy) + Math.abs(ey*dx); if(along < 4) return; var sc = along + across*2.5; if(sc < bs){ bs = sc; best = e; } });
  if(best){ setFocus(best); SFX.card(); } }
function navOk(){ var l = navList(); if(navEl && l.indexOf(navEl) >= 0) navEl.click(); else if(l[0]) setFocus(l[0]); }
function navBack(){ var r = navRoot(), b = r && r.querySelector('[data-back]'); if(b && b.offsetParent !== null) b.click(); }
document.addEventListener('mouseover', function(e){ var t = e.target.closest && e.target.closest('.nav'); if(t && navList().indexOf(t) >= 0) setFocus(t); });
function uiTick(){
  while(UIQ.length){ var ev = UIQ.shift(), m = mode();
    if(m === 'mini'){ miniInput(ev); continue; }
    if(m === 'play'){ if(ev === 'pause') openPause(); continue; }
    if(ev === 'up') navMove(0, -1); else if(ev === 'down') navMove(0, 1); else if(ev === 'left') navMove(-1, 0); else if(ev === 'right') navMove(1, 0); else if(ev === 'ok') navOk(); else if(ev === 'back') navBack();
    else if(ev === 'pause' && curOv === 'pause') closePause();
    else if(ev.charAt(0) === 'n' && m === 'blank'){ var c = $('cards').children[+ev.slice(1) - 1]; if(c) c.click(); }
  }
}

// ---------- keyboard ----------
var keys = {};
var KEYUI = {ArrowUp:'up', KeyW:'up', ArrowDown:'down', KeyS:'down', ArrowLeft:'left', KeyA:'left', ArrowRight:'right', KeyD:'right', Enter:'ok', Space:'ok', NumpadEnter:'ok', Escape:'back', Backspace:'back'};
addEventListener('keydown', function(e){
  audio(); lastDev = 'key';
  var typing = document.activeElement && document.activeElement.tagName === 'INPUT';
  if(typing){ if(e.code === 'Enter' || e.code === 'NumpadEnter'){ $('nameOK').click(); e.preventDefault(); } return; }
  if(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].indexOf(e.code) >= 0) e.preventDefault();
  if(curOv === 'code' && !e.ctrlKey && !e.metaKey && !e.altKey){ if(/^Key[A-Z]$/.test(e.code)){ codeType(e.code.slice(3)); return; } if(e.code === 'Backspace'){ codeType('<'); e.preventDefault(); return; } }   // typing the secret code
  if(e.repeat){ if(mode() !== 'play' && KEYUI[e.code] && KEYUI[e.code] !== 'ok' && KEYUI[e.code] !== 'back') UIQ.push(KEYUI[e.code]); return; }
  keys[e.code] = 1;
  var m = mode();
  if(m === 'play'){ if(e.code === 'Escape' || e.code === 'KeyP') UIQ.push('pause'); return; }
  if(m === 'menu' && curOv === 'pause' && e.code === 'KeyP'){ UIQ.push('pause'); return; }
  if(/^Digit[1-6]$/.test(e.code)) UIQ.push('n' + e.code.slice(5));
  if(KEYUI[e.code]) UIQ.push(KEYUI[e.code]);
});
addEventListener('keyup', function(e){ delete keys[e.code]; });
addEventListener('blur', function(){ keys = {}; });

// ---------- game controller ----------
var padPrev = {}, padAxT = 0;
function getPad(){ if(window.MackPad) return MackPad.lastPad();   // a phone controller or a real one, whichever was used last
  var ps = navigator.getGamepads ? navigator.getGamepads() : []; for(var i = 0; i < ps.length; i++) if(ps[i] && ps[i].connected !== false && ps[i].buttons && ps[i].buttons.length) return ps[i]; return null; }
function padBtn(p, i){ var b = p.buttons[i]; return !!(b && (b.pressed || b.value > .5)); }
function readPad(dt){
  var p = getPad(); if(!p) return null;
  var now = {}, ax = p.axes[0] || 0, ay = p.axes[1] || 0, i; for(i = 0; i < 16; i++) now[i] = padBtn(p, i);
  var dirs = {up:now[12] || ay < -.6, down:now[13] || ay > .6, left:now[14] || ax < -.6, right:now[15] || ax > .6};
  var any = false; for(i = 0; i < 16; i++) if(now[i]) any = true; if(any || Math.abs(ax) > .4 || Math.abs(ay) > .4){ if(lastDev !== 'pad'){ lastDev = 'pad'; hintText(); } if(p.mackpad) showTouch = false; audio(); }
  var m = mode();
  if(m !== 'play'){ padAxT -= dt; ['up', 'down', 'left', 'right'].forEach(function(d){ if(dirs[d] && (!padPrev[d] || padAxT <= 0)){ UIQ.push(d); padAxT = padPrev[d] ? .16 : .34; } });
    if(now[0] && !padPrev[0]) UIQ.push('ok'); if(now[1] && !padPrev[1]) UIQ.push('back'); if(now[9] && !padPrev[9]) UIQ.push('pause'); }
  else if(now[9] && !padPrev[9]) UIQ.push('pause');
  padPrev = now; padPrev.up = dirs.up; padPrev.down = dirs.down; padPrev.left = dirs.left; padPrev.right = dirs.right;
  return {p:p, now:now};
}

// ---------- touch and mouse on the game picture ----------
var BTN = {attack:{x:878, y:462, r:56, s:'BONK'}, jump:{x:776, y:508, r:40, s:'JUMP'}, action:{x:900, y:346, r:38, s:'ACTION'}, use:{x:790, y:404, r:38, s:'USE'}, ride:{x:690, y:520, r:30, s:'RIDE'}, view:{x:928, y:258, r:22, s:'VIEW'}, pause:{x:930, y:34, r:22, s:'II'},
  beast:{x:826, y:300, r:30, s:'BEAST'}, rock:{x:690, y:520, r:30, s:'ROCK'}, roar:{x:752, y:322, r:30, s:'ROAR'}};   // the last three only with Smash Mode
function btnOff(k, nt){ return (k === 'use' && !nt) || (k === 'ride' && (!G || !G.ride || BE.on)) || (k === 'action' && (!G || !G.action)) || (k === 'beast' && !smashOn()) || ((k === 'rock' || k === 'roar') && !BE.on); }
var TB = {}, ptr = {}, stick = null, showTouch = touch, mlook = false;
function pos(e){ var r = hud.getBoundingClientRect(); if(document.documentElement.classList.contains('turn')) return {x:(e.clientY - r.top)*W/r.height, y:(r.right - e.clientX)*H/r.width}; return {x:(e.clientX - r.left)*W/r.width, y:(e.clientY - r.top)*H/r.height}; }
function whichBtn(p){ var best = null, bd = 1e9; for(var k in BTN){ var b = BTN[k]; if(k !== 'pause' && btnOff(k, nearThing())) continue; if(k !== 'pause' && !showTouch) continue; var d = Math.hypot(p.x - b.x, p.y - b.y) - b.r; if(d < 10 && d < bd){ bd = d; best = k; } } return best; }
hud.addEventListener('pointerdown', function(e){
  audio(); var p = pos(e), isT = e.pointerType !== 'mouse'; if(isT){ showTouch = true; if(lastDev !== 'touch'){ lastDev = 'touch'; hintText(); } } e.preventDefault();
  var m = mode();
  if(m === 'mini'){ miniPointer(p, true); ptr[e.pointerId] = {mini:1}; return; }
  if(m !== 'play') return;
  var b = whichBtn(p);
  if(b === 'pause'){ openPause(); return; }
  if(b){ TB[b] = 1; ptr[e.pointerId] = {btn:b}; return; }
  if(isT){ if(p.x < W*.42 && !stick){ stick = {id:e.pointerId, x0:p.x, y0:p.y, x:p.x, y:p.y}; ptr[e.pointerId] = {stick:1}; } else ptr[e.pointerId] = {look:1, x:p.x, y:p.y}; }
  else { if(e.button === 0){ keys.mouse = 1; if(hud.requestPointerLock && !document.pointerLockElement){ try{ var q = hud.requestPointerLock(); if(q && q.catch) q.catch(function(){}); }catch(er){} } } ptr[e.pointerId] = {look:1, x:p.x, y:p.y, mouse:1}; }
});
hud.addEventListener('pointermove', function(e){ var q = ptr[e.pointerId], p; if(document.pointerLockElement === hud){ camYaw -= e.movementX*.0032; camPitch = clamp(camPitch + e.movementY*.0026, -.5, 1.2); lookIdle = 0; return; } if(!q) return; p = pos(e);
  if(q.stick && stick){ stick.x = p.x; stick.y = p.y; } else if(q.look){ camYaw -= (p.x - q.x)*.0075; camPitch = clamp(camPitch + (p.y - q.y)*.005, -.5, 1.2); q.x = p.x; q.y = p.y; lookIdle = 0; } });
function pup(e){ var q = ptr[e.pointerId]; if(e.pointerType === 'mouse') delete keys.mouse; if(!q) return; if(q.mini) okHeldT = false; if(q.btn) delete TB[q.btn]; if(q.stick) stick = null; delete ptr[e.pointerId]; }
hud.addEventListener('pointerup', pup); hud.addEventListener('pointercancel', pup); hud.addEventListener('contextmenu', function(e){ e.preventDefault(); });
var okHeldT = false;

// ---------- gather it all into IN for the game ----------
function readInput(dt){
  for(var k in IN) PREV[k] = IN[k];
  var pd = readPad(dt), mx = 0, mz = 0, lx = 0, ly = 0;
  okHeld = !!(keys.Space || keys.Enter || okHeldT || (pd && pd.now[0]));
  if(mode() !== 'play'){ for(k in IN) IN[k] = 0; return; }
  if(keys.KeyA) mx -= 1; if(keys.KeyD) mx += 1; if(keys.KeyW) mz += 1; if(keys.KeyS) mz -= 1;
  if(keys.ArrowLeft) lx -= 1; if(keys.ArrowRight) lx += 1; if(keys.ArrowUp) ly -= 1; if(keys.ArrowDown) ly += 1;
  var near_ = nearThing();
  IN.jump = keys.Space ? 1 : 0; IN.attack = keys.KeyJ || keys.KeyK || keys.mouse ? 1 : 0; IN.use = keys.KeyE || keys.Enter ? 1 : 0; IN.action = keys.KeyF ? 1 : 0; IN.ride = keys.KeyR ? 1 : 0; IN.view = keys.KeyV ? 1 : 0; IN.sneak = keys.ShiftLeft || keys.ShiftRight ? 1 : 0;
  IN.beast = keys.KeyG ? 1 : 0; IN.rock = keys.KeyQ ? 1 : 0; IN.roar = keys.KeyC ? 1 : 0;
  if(pd){ var p = pd.p, n = pd.now, ax = p.axes[0] || 0, ay = p.axes[1] || 0, rx = p.axes[2] || 0, ry = p.axes[3] || 0; if(Math.hypot(ax, ay) > .2){ mx += ax; mz -= ay; } if(n[14]) mx -= 1; if(n[15]) mx += 1; if(n[12]) mz += 1; if(n[13]) mz -= 1; if(Math.abs(rx) > .2) lx += rx; if(Math.abs(ry) > .2) ly += ry;
    if(n[0]){ if(near_) IN.use = 1; else IN.jump = 1; } if(n[2] || (n[7] && !BE.on)) IN.attack = 1; if(n[3]) IN.action = 1; if(n[1]) IN.ride = 1; if(n[4] || n[5]) IN.view = 1; if(n[6]) IN.sneak = 1;
    if(n[8] || n[10]) IN.beast = 1; if(BE.on){ if(n[7]) IN.rock = 1; if(n[6]) IN.roar = 1; } }   // Smash Mode: Select (or a stick click) is the Story Beast; as the beast RT throws and LT roars
  if(stick){ var sx = (stick.x - stick.x0)/50, sy = (stick.y - stick.y0)/50, sl = Math.hypot(sx, sy); if(sl > 1){ sx /= sl; sy /= sl; } if(sl > .15){ mx += sx; mz -= sy; } }
  if(TB.attack) IN.attack = 1; if(TB.jump) IN.jump = 1; if(TB.use) IN.use = 1; if(TB.action) IN.action = 1; if(TB.ride) IN.ride = 1; if(TB.view) IN.view = 1; if(TB.beast) IN.beast = 1; if(TB.rock) IN.rock = 1; if(TB.roar) IN.roar = 1;
  IN.mx = clamp(mx, -1, 1); IN.mz = clamp(mz, -1, 1);
  if(lx || ly){ camYaw -= lx*2.4*dt; camPitch = clamp(camPitch + ly*1.5*dt, -.5, 1.2); lookIdle = 0; }
}
var HINTS = {key:{move:'WASD', look:'Mouse or arrows', jump:'Space', attack:'J or click', use:'E', action:'F', ride:'R', view:'V', pause:'Esc', beast:'G', rock:'Q', roar:'C'}, pad:{move:'Left stick', look:'Right stick', jump:'A', attack:'X', use:'A', action:'Y', ride:'B', view:'LB', pause:'Start', beast:'Select', rock:'RT', roar:'LT'}, touch:{move:'Left thumb', look:'Drag', jump:'JUMP', attack:'BONK', use:'USE', action:'ACTION', ride:'RIDE', view:'VIEW', pause:'II', beast:'BEAST', rock:'ROCK', roar:'ROAR'}};
function hint(k){ return (HINTS[lastDev] || HINTS.key)[k]; }
function hintText(){ var h = HINTS[lastDev] || HINTS.key; $('hint').textContent = lastDev === 'touch' ? 'Left thumb to walk, drag to look around, buttons to bonk and jump.' : 'Move: ' + h.move + '   Look: ' + h.look + '   Jump: ' + h.jump + '   Bonk: ' + h.attack + '   Use: ' + h.use + '   Action word: ' + h.action + '   Ride: ' + h.ride + '   View: ' + h.view + (lastDev === 'pad' ? '   Menus: D-pad, A picks, B goes back' : '') + (smashOn() && lastDev !== 'touch' ? '   Story Beast: ' + h.beast : ''); }

// ---------- Uncle Courtnee stops the story: fill in the blanks ----------
var BL = null;
function wordSpan(type, s){ return '<span class="w" style="background:' + (TYPES[type] ? TYPES[type].col : '#8a6a3a') + '">' + s + '</span>'; }
function openBlank(def, cb){
  var ks = [], m, re = /\{(\w+)(?::(\w+))?\}/g; while((m = re.exec(def.text))) if(def.blanks[m[1]] && ks.indexOf(m[1]) < 0) ks.push(m[1]);
  BL = {def:def, cb:cb, keys:ks, i:0, t:def.timer || 0, t0:def.timer || 0, last:null};
  var el = $('blank'); el.classList.add('on'); el.classList.remove('re', 'in'); syncPause(); SFX.teller();
  if(have('tex/tex-paper')) $('parch').style.backgroundImage = 'url(tex/tex-paper.webp)';
  $('btime').style.display = BL.t ? 'block' : 'none';
  tellerPose(ks.length ? 1 : (def.pose || 4)); $('bsay').textContent = def.say || pick(LOST);
  setTimeout(function(){ el.classList.add('in'); }, 30);
  if(!ks.length){ drawBlankText(); reactBlank(def.say || '', def.pose || 4, true); return; }
  drawBlankText(); dealCards(); setTimeout(function(){ if(BL && BL.i === 0) tellerPose(2); }, 900);
}
function tellerPose(i){ var t = $('teller'); if(have('teller-' + i)){ t.src = src('teller-' + i); t.style.display = ''; } else t.style.display = 'none'; }
function blankType(k){ var b = BL.def.blanks[k]; return Array.isArray(b) ? b[0] : b; }
function drawBlankText(){ var cur = BL.keys[BL.i];
  var html = BL.def.text.replace(/\{(\w+)(?::(\w+))?\}/g, function(m, key, form){ var isB = BL.def.blanks[key]; if(isB && G.w[key] === undefined || (isB && BL.keys.indexOf(key) >= BL.i)){ return '<span class="bl' + (key === cur ? ' cur' : '') + '">' + (key === cur ? '?' : '&nbsp;') + '</span>'; }
    var t = G.wt[key]; return '<span class="bl ' + (isB ? 'done' : 'pre') + '" style="background:' + (TYPES[t] ? TYPES[t].col : '#8a6a3a') + '">' + fill('{' + key + (form ? ':' + form : '') + '}') + '</span>'; });
  $('btext').innerHTML = html + (cur ? '<small style="color:' + TYPES[blankType(cur)].col + '">PICK ' + (/^[AEIOU]/.test(TYPES[blankType(cur)].n) ? 'AN ' : 'A ') + TYPES[blankType(cur)].n + (BL.keys.length > 1 ? '  (' + (BL.i + 1) + ' of ' + BL.keys.length + ')' : '') + '</small>' : ''); }
function blankPool(k){ var b = BL.def.blanks[k], type = blankType(k), pool = (Array.isArray(b) && b[1]) || Object.keys(WORDS[type]), not = [];
  if(Array.isArray(b) && b[2]) b[2].forEach(function(q){ if(G.w[q]) not.push(G.w[q]); }); if(Array.isArray(b) && b[3]) not = not.concat(b[3]);
  pool = pool.filter(function(w){ return not.indexOf(w) < 0; }); var n = WORDS[type] && Object.keys(WORDS[type]).length >= 12 ? 6 : 5; return shuffle(pool).slice(0, Math.max(4, Math.min(n, pool.length))); }
function dealCards(){ var k = BL.keys[BL.i], type = blankType(k), T_ = TYPES[type], box = $('cards'); box.innerHTML = '';
  blankPool(k).forEach(function(id, i){ var w = W_(type, id), c = document.createElement('button'); c.className = 'card nav' + (have('card-' + T_.card) ? '' : ' plain') + (w.ic && have(w.ic) ? '' : ' top'); if(have('card-' + T_.card)) c.style.backgroundImage = 'url(' + src('card-' + T_.card) + ')'; c.style.animationDelay = (i*.06) + 's';
    var tok = Math.max.apply(null, w.n.split(/[ -]/).map(function(q){ return q.length; })); c.innerHTML = (w.ic && have(w.ic) ? '<img alt="" src="' + src(w.ic) + '">' : '') + '<b class="' + (tok > 8 || w.n.length > 15 ? 'l' : tok > 5 || w.n.length > 9 ? 'm' : '') + '">' + w.n + '</b>'; c.onclick = function(){ pickCard(id); }; box.appendChild(c); });
  focusFirst(); }
function pickCard(id){ if(!BL || BL.i >= BL.keys.length) return; var k = BL.keys[BL.i], type = blankType(k); setWord(k, type, id); BL.last = W_(type, id); BL.i++; SFX.pick(); audio();
  drawBlankText(); if(BL.i < BL.keys.length){ dealCards(); tellerPose(2); } else reactBlank(BL.last.r || 'Ha! Good one.', BL.last.p || 3); }
function reactBlank(line, pose, noWord){ $('blank').classList.add('re'); $('btime').style.display = 'none'; BL.t = 0; tellerPose(pose); $('rsay').textContent = line; $('bsay').textContent = ''; $('rsay').style.display = line ? '' : 'none'; if(!noWord) SFX.teller(); focusFirst(); }
$('rgo').onclick = function(){ if(!BL) return; var cb = BL.cb; BL = null; $('blank').classList.remove('on', 'in', 're'); syncPause(); SFX.page(); cb(); };
function blankTick(dt){ if(!BL || !BL.t0 || BL.i >= BL.keys.length || !BL.t) return; BL.t -= dt; $('btime').firstChild.style.width = clamp(BL.t/BL.t0, 0, 1)*100 + '%';
  if(BL.t <= 0){ while(BL.i < BL.keys.length){ var k = BL.keys[BL.i], type = blankType(k); setWord(k, type, pick(blankPool(k))); BL.i++; } drawBlankText(); reactBlank('Too slow! So I picked the words myself. Heh heh.', 5); } }

// ---------- talking ----------
var DLG = null;
function openTalk(id, text, opts, name, portrait){ var who = PEOPLE[id] || {}; DLG = {opts:opts, id:id, cameo:/^costume/.test(id)}; var p = portrait || who.face || 'teller-0'; $('dlgP').style.display = p && have(p) ? '' : 'none'; if(p && have(p)) $('dlgP').src = src(p); $('dlgN').textContent = name || who.n || 'Uncle Courtnee'; $('dlgT').textContent = text;
  var o = $('dlgO'); o.innerHTML = ''; opts.forEach(function(op, i){ var b = document.createElement('button'); b.className = 'btn nav' + (i ? ' alt' : ''); b.textContent = op[0]; if(op[1] === null) b.setAttribute('data-back', ''); b.onclick = function(){ closeTalk(); if(op[1]) op[1](); }; o.appendChild(b); });
  $('dlg').classList.add('on'); syncPause(); focusFirst(); SFX.card(); }
function closeTalk(){ DLG = null; $('dlg').classList.remove('on'); syncPause(); for(var k in IN){ IN[k] = 0; PREV[k] = 1; } keys = {}; focusFirst(); }

// ---------- name your weapon and your ride ----------
var nameCb = null, nameKind = '';
function nameIt(kind, cb){ nameKind = kind; nameCb = cb; var isW = kind === 'weapon', w = isW ? W_('thing', G.weapon) : W_('ride', G.ride);
  $('nameH').textContent = 'Name your ' + w.n + '!'; $('nameP').textContent = isW ? 'Every hero\'s weapon needs a name. Pick one or type your own.' : 'What will Oliver call his ride? Pick one or type your own.';
  var box = $('nameB'); box.innerHTML = ''; shuffle(isW ? WEAPON_NAMES : RIDE_NAMES[G.ride] || ['Buddy']).slice(0, 6).forEach(function(n){ var b = document.createElement('button'); b.className = 'btn nav'; b.textContent = n; b.onclick = function(){ setName(n); }; box.appendChild(b); });
  $('nameI').value = ''; show('name'); }
function setName(n){ n = String(n || '').replace(/[<>\[\]{}|]/g, '').trim().slice(0, 18) || (nameKind === 'weapon' ? 'Bonker' : 'Buddy'); if(nameKind === 'weapon'){ G.wname = n; G.w.wname = n; } else { G.rname = n; G.w.rname = n; } SFX.win(); $('nameI').blur(); var cb = nameCb; nameCb = null; show(null); if(cb) cb(); }
$('nameOK').onclick = function(){ setName($('nameI').value); };

// ---------- the little ACTION games ----------
// timing: press when the marker is in the green.  mash: press fast.  seq: copy the arrows.  charge: hold, let go in the green.  still: do not touch anything!
var MINI = {dance:['seq', 'DANCE!', 'Copy the dance steps'], yodel:['seq', 'YODEL!', 'Copy the yodel: high, low, left, right'], juggle:['timing', 'JUGGLE!', 'Press when the ball is in the green'], sing:['timing', 'SING!', 'Press when the note is in the green'],
  burp:['mash', 'BURP!', 'Press as fast as you can'], tickle:['mash', 'TICKLE!', 'Tickle as fast as you can'], sneeze:['charge', 'SNEEZE!', 'Hold... hold... let go in the green'], nap:['still', 'NAP!', 'Shhh. Do not press ANYTHING']};
var ARW = {up:'\u25B2', down:'\u25BC', left:'\u25C0', right:'\u25B6'}, MGPAD = {up:{x:480, y:392}, down:{x:480, y:500}, left:{x:410, y:446}, right:{x:550, y:446}};
function startMini(action, hard, cb){ var d = MINI[action] || MINI.dance; MG = {kind:d[0], title:d[1], tip:d[2], action:action, hard:hard, cb:cb, t:0, lim:d[0] === 'seq' ? 14 : 11, score:0, pos:0, dir:1, hold:0, was:false, flash:0, done:0, seq:[], si:0, quiet:0, intro:.7};
  if(MG.kind === 'seq'){ for(var i = 0; i < (hard ? 5 : 4); i++) MG.seq.push(pick(['up', 'down', 'left', 'right'])); }
  MG.need = MG.kind === 'timing' ? 3 : MG.kind === 'mash' ? (hard ? 20 : 14) : 1; syncPause(); UIQ.length = 0; beep(440, .1, 'square', .05, 880); }
function endMini(ok){ if(!MG || MG.done) return; MG.done = ok ? 1 : -1; MG.endT = .8; if(ok) SFX.win(); else SFX.no(); }
function miniInput(ev){ var m = MG; if(!m || m.done || m.intro > 0) return;
  if(m.kind === 'still'){ m.quiet = 0; m.flash = .3; SFX.no(); return; }
  if(m.kind === 'seq'){ if(!ARW[ev]) return; if(ev === m.seq[m.si]){ m.si++; SFX.card(); beep(400 + m.si*120, .12, 'triangle', .06); if(m.si >= m.seq.length) endMini(true); } else { m.si = 0; m.flash = .3; SFX.no(); } return; }
  if(ev !== 'ok') return;
  if(m.kind === 'timing'){ var z = m.hard ? .1 : .14; if(Math.abs(m.pos - .5) < z){ m.score++; m.flash = -.3; beep(500 + m.score*150, .15, 'triangle', .06); if(m.score >= m.need) endMini(true); } else { m.flash = .3; SFX.no(); } }
  else if(m.kind === 'mash'){ m.score++; beep(200 + m.score*30, .06, 'square', .04); if(m.score >= m.need) endMini(true); }
}
function miniPointer(p, down){ var m = MG; if(!m) return; if(m.kind === 'seq'){ for(var k in MGPAD) if(Math.hypot(p.x - MGPAD[k].x, p.y - MGPAD[k].y) < 52){ miniInput(k); return; } return; } okHeldT = true; miniInput('ok'); }
function miniTick(dt){ var m = MG; if(!m) return; if(m.done){ m.endT -= dt; if(m.endT <= 0){ var cb = m.cb, ok = m.done > 0; MG = null; syncPause(); for(var k in IN){ IN[k] = 0; PREV[k] = 1; } keys = {}; cb(ok); } return; }
  if(m.intro > 0){ m.intro -= dt; return; } m.t += dt; if(m.flash > 0) m.flash -= dt; if(m.flash < 0) m.flash += dt;
  if(m.kind === 'timing'){ m.pos += m.dir*dt*(m.hard ? 1.25 : .95); if(m.pos > 1){ m.pos = 1; m.dir = -1; } if(m.pos < 0){ m.pos = 0; m.dir = 1; } }
  else if(m.kind === 'mash'){ m.score = Math.max(0, m.score - dt*(m.hard ? 2.6 : 2)); }
  else if(m.kind === 'charge'){ if(okHeld){ m.hold = Math.min(1.08, m.hold + dt*(m.hard ? .8 : .62)); m.was = true; if(m.hold >= 1.08){ m.hold = 0; m.was = false; m.flash = .3; SFX.no(); okHeldT = false; } } else if(m.was){ m.was = false; if(m.hold > (m.hard ? .76 : .7) && m.hold <= 1){ beep(900, .3, 'sawtooth', .08, 200); endMini(true); } else { m.hold = 0; m.flash = .3; SFX.no(); } } }
  else if(m.kind === 'still'){ if(Math.abs(IN.mx) > .1) m.quiet = 0; m.quiet += dt; if(m.quiet >= (m.hard ? 4.2 : 3.2)) endMini(true); }
  if(m.t > m.lim) endMini(false); }
function rr(x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function drawMini(){ var m = MG, i; g.fillStyle = 'rgba(20,14,8,.55)'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#f6ecd0'; rr(210, 150, 540, m.kind === 'seq' ? 400 : 250, 22); g.fill(); g.lineWidth = 6; g.strokeStyle = m.flash > 0 ? '#e8493a' : m.flash < 0 ? '#5ab84a' : '#b8904a'; g.stroke();
  var ic = img('ic-' + m.action); if(ic) g.drawImage(ic, 228, 162, 78, 78*ic.height/ic.width);
  g.textAlign = 'center'; g.fillStyle = '#e0559a'; g.font = 'bold 46px ' + SERIF; g.fillText(m.title, 480, 208); g.fillStyle = '#3a2410'; g.font = '20px ' + FONT; g.fillText(m.tip, 480, 244);
  g.fillStyle = '#b8904a'; rr(260, 372, 440, 8, 4); if(m.kind !== 'seq'){ g.fill(); g.fillStyle = '#e8791c'; rr(260, 372, 440*clamp(1 - m.t/m.lim, 0, 1), 8, 4); g.fill(); }
  if(m.done){ g.fillStyle = m.done > 0 ? '#3f9a3a' : '#d63a36'; g.font = 'bold 54px ' + SERIF; g.fillText(m.done > 0 ? 'YES!' : 'Oops!', 480, 330); return; }
  if(m.kind === 'timing'){ g.fillStyle = '#d8c8a0'; rr(270, 290, 420, 40, 20); g.fill(); var z = m.hard ? .1 : .14; g.fillStyle = '#6ac84a'; rr(270 + 420*(.5 - z), 290, 420*z*2, 40, 12); g.fill(); g.fillStyle = '#e0559a'; g.beginPath(); g.arc(270 + 420*m.pos, 310, 24, 0, 7); g.fill(); g.fillStyle = '#3a2410'; g.font = 'bold 22px ' + FONT; for(i = 0; i < 3; i++){ g.globalAlpha = i < m.score ? 1 : .25; g.fillText('\u2605', 440 + i*40, 362); } g.globalAlpha = 1; }
  else if(m.kind === 'mash'){ g.fillStyle = '#d8c8a0'; rr(270, 290, 420, 40, 20); g.fill(); g.fillStyle = '#6ac84a'; rr(270, 290, Math.max(40, 420*clamp(m.score/m.need, 0, 1)), 40, 20); g.fill(); g.fillStyle = '#3a2410'; g.font = 'bold 22px ' + FONT; g.fillText(lastDev === 'touch' ? 'TAP TAP TAP!' : 'Press ' + (lastDev === 'pad' ? 'A' : 'Space') + ' fast!', 480, 360); }
  else if(m.kind === 'charge'){ g.fillStyle = '#d8c8a0'; rr(270, 290, 420, 40, 20); g.fill(); var lo = m.hard ? .76 : .7; g.fillStyle = '#6ac84a'; rr(270 + 420*lo/1.08, 290, 420*(1 - lo)/1.08, 40, 8); g.fill(); g.fillStyle = '#e8791c'; rr(270, 296, Math.max(20, 420*m.hold/1.08), 28, 14); g.fill(); g.fillStyle = '#3a2410'; g.font = 'bold 24px ' + FONT; g.fillText(m.hold > .05 ? 'Ah' + new Array(Math.floor(m.hold*8) + 1).join('h') + '...' : (lastDev === 'touch' ? 'Hold your finger down' : 'Hold ' + (lastDev === 'pad' ? 'A' : 'Space')), 480, 362); }
  else if(m.kind === 'still'){ var q = clamp(m.quiet/(m.hard ? 4.2 : 3.2), 0, 1); g.fillStyle = '#d8c8a0'; rr(270, 290, 420, 40, 20); g.fill(); g.fillStyle = '#8a8ad8'; rr(270, 290, Math.max(40, 420*q), 40, 20); g.fill(); g.fillStyle = '#3a2410'; g.font = 'bold 26px ' + FONT; g.fillText('Z' + new Array(Math.floor(q*6) + 1).join('z') + '...', 480, 362); }
  else { for(i = 0; i < m.seq.length; i++){ var x = 480 + (i - (m.seq.length - 1)/2)*74; g.fillStyle = i < m.si ? '#6ac84a' : i === m.si ? '#f6d36a' : '#d8c8a0'; rr(x - 30, 270, 60, 60, 12); g.fill(); g.fillStyle = '#3a2410'; g.font = '34px ' + FONT; g.fillText(ARW[m.seq[i]], x, 312); }
    for(var k in MGPAD){ var b = MGPAD[k]; g.fillStyle = m.seq[m.si] === k ? '#e0559a' : '#b8904a'; g.beginPath(); g.arc(b.x, b.y, 44, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '36px ' + FONT; g.fillText(ARW[k], b.x, b.y + 13); }
    g.fillStyle = '#3a2410'; g.font = '16px ' + FONT; g.fillText(lastDev === 'touch' ? 'Tap the arrows' : lastDev === 'pad' ? 'D-pad or stick' : 'Arrow keys', 480, 356); } }

// ---------- the HUD ----------
var v3 = new T.Vector3();
function proj(x, y, z){ v3.set(x, y, z).project(cam); if(v3.z > 1) return null; return {x:(v3.x + 1)/2*W, y:(1 - v3.y)/2*H}; }
function wrap(s, w){ var out = [], line = ''; s.split(' ').forEach(function(wd){ if(g.measureText(line + wd).width > w && line){ out.push(line.trim()); line = ''; } line += wd + ' '; }); if(line.trim()) out.push(line.trim()); return out; }
function txt(s, x, y, col, font, al){ g.font = font; g.textAlign = al || 'left'; g.lineWidth = 4; g.strokeStyle = 'rgba(30,20,10,.85)'; g.lineJoin = 'round'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); }
function icon(name, x, y, s){ var i = img(name); if(!i) return false; var k = Math.min(s/i.width, s/i.height); g.drawImage(i, x - i.width*k/2, y - i.height*k/2, i.width*k, i.height*k); return true; }
function goalText(){ var s = ST.step; if(!s) return ''; var t = typeof s.goal === 'function' ? s.goal() : s.goal; return t ? fill(t) : ''; }
function goalAt(){ var s = ST.step; if(!s || !s.at) return null; var a = s.at(); return a || null; }
function questAt(){ var b = null, bd = 1e9; items.forEach(function(i){ if(i.tag && i.tag.indexOf('q_') === 0){ var d = dist(i.x, i.z, P.x, P.z); if(d < bd){ bd = d; b = i; } } }); targets.forEach(function(t){ if(t.tag && t.tag.indexOf('q_') === 0 && !t.done){ var d = dist(t.x, t.z, P.x, P.z); if(d < bd){ bd = d; b = t; } } }); return b; }
function drawMarker(a, col, lab){ var y = a.y !== undefined ? a.y + (a.h || 0) : groundAt(a.x, a.z), p = proj(a.x, y + 2.6, a.z), d = Math.round(dist(a.x, a.z, P.x, P.z));
  if(d < 3.5) return; var on = p && p.x > 40 && p.x < W - 40 && p.y > 70 && p.y < H - 110, x, y2;
  if(on){ x = p.x; y2 = p.y - 8 + Math.sin(performance.now()*.005)*4; g.fillStyle = col; g.strokeStyle = '#3a2410'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y2 + 16); g.lineTo(x - 12, y2 - 4); g.lineTo(x + 12, y2 - 4); g.closePath(); g.fill(); g.stroke(); txt(d + ' m', x, y2 - 10, '#fff', 'bold 13px ' + FONT, 'center'); }
  else { var fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw), dx = a.x - P.x, dz = a.z - P.z, ang = Math.atan2(dx*rx + dz*rz, dx*fx + dz*fz); x = clamp(W/2 + Math.sin(ang)*420, 46, W - 46); y2 = clamp(H/2 - Math.cos(ang)*200, 86, H - 130);
    g.save(); g.translate(x, y2); g.rotate(ang); g.fillStyle = col; g.strokeStyle = '#3a2410'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -18); g.lineTo(13, 10); g.lineTo(0, 4); g.lineTo(-13, 10); g.closePath(); g.fill(); g.stroke(); g.restore(); txt(d + ' m', x, y2 + 30, '#fff', 'bold 13px ' + FONT, 'center'); } }
function drawBtn(k, on){ var b = BTN[k]; g.globalAlpha = on ? .85 : .5; g.fillStyle = on ? '#f6d36a' : '#2a1c10'; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); g.globalAlpha = .9; g.strokeStyle = '#f6ecd0'; g.lineWidth = 3; g.stroke(); g.globalAlpha = 1; g.fillStyle = on ? '#3a2410' : '#fff'; g.textAlign = 'center'; g.font = 'bold ' + (b.r > 45 ? 19 : b.r > 30 ? 13 : 11) + 'px ' + FONT; g.fillText(b.s, b.x, b.y + 5); }
function drawHud(dt){
  g.setTransform(HK, 0, 0, HK, 0, 0); g.clearRect(0, 0, W, H);
  if(!running || !G || (curOv && curOv !== 'custom' && curOv !== 'pause' && curOv !== 'places')) return;
  var m = mode(), i, t = performance.now()*.001;
  if(m === 'play' || m === 'mini'){
    // words floating over the world
    for(i = 0; i < floats.length; i++){ var f = floats[i], p = proj(f.x, f.y, f.z); if(!p || (p.y < 150 && Math.abs(p.x - W/2) < 300)) continue; g.globalAlpha = clamp(f.t/.4, 0, 1); txt(f.s, p.x, p.y, f.col, 'bold ' + (f.big ? 26 : 17) + 'px ' + FONT, 'center'); } g.globalAlpha = 1;
    // little health bars over hurt creatures
    ents.forEach(function(e){ if(e.gone || e.boss || e.hp >= e.max || e.calm) return; var p = proj(e.x, e.y + e.h + .25, e.z); if(!p) return; g.fillStyle = 'rgba(30,20,10,.7)'; g.fillRect(p.x - 22, p.y, 44, 6); g.fillStyle = e.friendly ? '#6ac8ff' : '#7ad84a'; g.fillRect(p.x - 21, p.y + 1, 42*clamp(e.hp/e.max, 0, 1), 4); });
    var qa = questAt(); if(qa) drawMarker(qa, '#6ac8ff');
    var ga = goalAt(); if(ga) drawMarker(ga, '#ffd84a');
  }
  // hearts, coins, Oliver's face
  var fcB = BE.on ? img('oliver-face-beast') : null, fc = fcB || img('oliver-face-' + (G.hp <= 2 ? 2 : P.inv > 0 ? 4 : BOSS ? 3 : 0)); if(fc){ g.save(); g.beginPath(); g.arc(40, 40, 30, 0, 7); g.fillStyle = '#f6ecd0'; g.fill(); g.clip(); g.drawImage(fc, 6, 8, 68, 68*fc.height/fc.width); if(BE.on && !fcB){ g.globalCompositeOperation = 'multiply'; g.fillStyle = '#62d85a'; g.fillRect(6, 6, 70, 70); g.globalCompositeOperation = 'source-over'; } g.restore(); g.strokeStyle = BE.on ? '#7b2ff7' : '#f6d36a'; g.lineWidth = 4; g.beginPath(); g.arc(40, 40, 30, 0, 7); g.stroke(); }
  var hi = img('ui-heart'), nh = G.maxHp/2; for(i = 0; i < nh; i++){ var hx = 92 + (i % 8)*27, hy = 28 + Math.floor(i/8)*24, fillK = clamp(G.hp - i*2, 0, 2)/2; if(hi){ g.globalAlpha = .28; g.drawImage(hi, hx - 12, hy - 11, 24, 22); g.globalAlpha = 1; if(fillK > 0){ g.save(); g.beginPath(); g.rect(hx - 12, hy - 11, 24*fillK, 22); g.clip(); g.drawImage(hi, hx - 12, hy - 11, 24, 22); g.restore(); } } else { g.fillStyle = fillK > 0 ? '#e8463a' : '#5a3a3a'; g.beginPath(); g.arc(hx, hy, 9*(fillK || 1), 0, 7); g.fill(); } }
  if(!icon('ui-coin', 92, 28 + Math.ceil(nh/8)*24 + 2, 22)){ g.fillStyle = '#f2c230'; g.beginPath(); g.arc(92, 54, 9, 0, 7); g.fill(); } txt('' + G.coins, 108, 28 + Math.ceil(nh/8)*24 + 9, '#ffe08a', 'bold 17px ' + FONT);
  // the goal
  var gt = goalText(); if(gt && m !== 'blank'){ g.font = 'bold 16px ' + FONT; var gl = wrap(gt, 420), gw = 0; gl.forEach(function(l){ gw = Math.max(gw, g.measureText(l).width); }); gw = Math.max(gw, 200) + 36; g.fillStyle = 'rgba(246,236,208,.93)'; rr(W/2 - gw/2, 8, gw, 26 + gl.length*20, 12); g.fill(); g.strokeStyle = '#b8904a'; g.lineWidth = 2.5; g.stroke();
    g.textAlign = 'center'; g.fillStyle = '#8a4fc8'; g.font = 'bold 11px ' + FONT; g.fillText('CHAPTER ' + ST.ch + ': ' + (G.titles[ST.ch] || CHAPTERS[ST.ch].title).toUpperCase(), W/2, 23); g.fillStyle = '#3a2410'; g.font = 'bold 16px ' + FONT; gl.forEach(function(l, k){ g.fillText(l, W/2, 43 + k*20); }); }
  // messages
  for(i = msgs.length - 1; i >= 0; i--){ msgs[i].t -= dt; if(msgs[i].t <= 0){ msgs.splice(i, 1); continue; } g.globalAlpha = clamp(msgs[i].t, 0, 1); txt(msgs[i].s, W/2, 104 + i*24, '#fff', 'bold 17px ' + FONT, 'center'); } g.globalAlpha = 1;
  // boss bar
  if(BOSS && !BOSS.gone && BOSS.state !== 'still' && m !== 'blank'){ var bw = 420, bx = W/2 - bw/2, by = H - 44; if(showTouch){ by = 78; } g.fillStyle = 'rgba(30,20,10,.8)'; rr(bx - 4, by - 4, bw + 8, 22, 9); g.fill(); g.fillStyle = BOSS.dizzy > 0 ? '#ffd84a' : '#e0559a'; rr(bx, by, Math.max(8, bw*clamp(BOSS.hp/BOSS.max, 0, 1)), 14, 6); g.fill(); txt('The ' + (BOSS.kind === 'eraser' ? 'Eraser' : phrase(BOSS.mods, BOSS.kind, false, BOSS.kind2)) + (BOSS.dizzy > 0 && BOSS.dizzy < 99 ? '  (dizzy!)' : ''), W/2, by - 8, '#fff', 'bold 14px ' + FONT, 'center'); }
  // meters and timers
  var my = 150;
  if(ST.hot){ var hk = ST.hot(); g.fillStyle = 'rgba(30,20,10,.75)'; rr(14, my, 150, 24, 8); g.fill(); g.fillStyle = 'hsl(' + (220 - hk*220) + ',85%,55%)'; rr(18, my + 4, 142*hk, 16, 6); g.fill(); txt(hk > .93 ? 'RED HOT!' : hk > .75 ? 'Hot' : hk > .5 ? 'Warm' : 'Cold', 22, my + 17, '#fff', 'bold 12px ' + FONT); my += 30; }
  if(ST.meter){ var mt = ST.meter(); g.fillStyle = 'rgba(30,20,10,.75)'; rr(14, my, 150, 24, 8); g.fill(); g.fillStyle = mt.k > .3 ? '#ff9a3a' : '#6ac8ff'; rr(18, my + 4, 142*clamp(mt.k, 0, 1), 16, 6); g.fill(); txt(mt.k > 0 ? mt.label : 'Cold! Go to the campfire', 22, my + 17, '#fff', 'bold 12px ' + FONT); my += 30; }
  if(ST.timer){ txt(ST.timer.label + ': ' + Math.ceil(ST.timer.t) + ' s', 16, my + 18, ST.timer.t < 10 ? '#ff8a7a' : '#fff', 'bold 18px ' + FONT); my += 30; }
  if(ST.v.carry) { icon('ic-' + G.w.food9, 40, my + 24, 44); }
  if(m === 'play' || m === 'mini'){
    if(BE.on && META.fp) beastFists();   // under the slots and buttons
    // what Oliver has: weapon, ride, action word
    var slots = [BE.on ? ['weapon', null, hint('attack'), 'Ground pound'] : ['weapon', G.weapon && 'ic-' + G.weapon, hint('attack'), G.wname || (G.weapon ? W_('thing', G.weapon).n : '')], ['action', G.action && 'ic-' + G.action, hint('action'), G.action ? W_('action', G.action).n : ''], ['ride', G.ride && 'ride-' + G.ride, hint('ride'), G.rname || (G.ride ? W_('ride', G.ride).n : '')]];
    if(!showTouch) slots.forEach(function(s, k){ var x = 16 + k*86, y = H - 84; g.fillStyle = 'rgba(246,236,208,.88)'; rr(x, y, 78, 70, 10); g.fill(); g.strokeStyle = k === 2 && P.riding ? '#1fa39a' : '#b8904a'; g.lineWidth = 2.5; g.stroke(); if(BE.on && k === 0) beastIcon('pound', x + 39, y + 27, 1); else if(s[1]) icon(s[1], x + 39, y + 28, 44); else { g.fillStyle = '#b8a888'; g.font = 'bold 22px ' + FONT; g.textAlign = 'center'; g.fillText('?', x + 39, y + 36); } g.fillStyle = '#3a2410'; g.textAlign = 'center'; g.font = 'bold 10px ' + FONT; g.fillText(s[3].slice(0, 13), x + 39, y + 58); g.fillStyle = '#8a4fc8'; g.fillText(s[2], x + 39, y + 68); });
    else { if(G.action) icon('ic-' + G.action, BTN.action.x, BTN.action.y - 52, 30); }
    // first person: the weapon in your hand
    if(META.fp && G.weapon && !BE.on){ var wi = img('ic-' + G.weapon); if(wi){ var sw = P.atk > 0 ? Math.sin((1 - P.atk/.3)*3.14) : 0; g.save(); g.translate(showTouch ? 600 : 760, H + 40 - sw*120); g.rotate(-.5 - sw*1.1); g.drawImage(wi, -110, -200, 220, 220*wi.height/wi.width); g.restore(); } }
    // press-to-use prompt
    var nt = nearThing(); if(nt && m === 'play'){ var lab = typeof nt.label === 'function' ? nt.label() : nt.label; g.font = 'bold 17px ' + FONT; var lw = g.measureText(lab).width + 76; g.fillStyle = 'rgba(246,236,208,.95)'; rr(W/2 - lw/2, H - 150, lw, 34, 12); g.fill(); g.strokeStyle = '#b8904a'; g.lineWidth = 2.5; g.stroke(); g.fillStyle = '#8a4fc8'; rr(W/2 - lw/2 + 6, H - 145, 50, 24, 8); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = 'bold 13px ' + FONT; g.fillText(hint('use'), W/2 - lw/2 + 31, H - 128); g.fillStyle = '#3a2410'; g.font = 'bold 17px ' + FONT; g.textAlign = 'left'; g.fillText(lab, W/2 - lw/2 + 64, H - 127); }
    // on-screen buttons
    if(showTouch && m === 'play'){ for(var k in BTN){ if(btnOff(k, nt)) continue; drawBtn(k, TB[k]); if(BE.on || k === 'beast') beastBtn(k); } if(stick){ g.globalAlpha = .4; g.fillStyle = '#2a1c10'; g.beginPath(); g.arc(stick.x0, stick.y0, 56, 0, 7); g.fill(); g.globalAlpha = .8; g.fillStyle = '#f6d36a'; var sx = stick.x - stick.x0, sy = stick.y - stick.y0, sl = Math.hypot(sx, sy), sk = sl > 50 ? 50/sl : 1; g.beginPath(); g.arc(stick.x0 + sx*sk, stick.y0 + sy*sk, 26, 0, 7); g.fill(); g.globalAlpha = 1; } }
    else if(m === 'play'){ drawBtn('pause', false); if(smashOn()) beastSlots(); }
  }
  // Uncle Courtnee reading along
  if(cap_ && m !== 'blank' && !curOv){ cap_.t -= dt; if(cap_.t <= 0) cap_ = null; else { g.font = 'italic 17px ' + SERIF; var cl = wrap(cap_.s, 470), ch = 22 + cl.length*21, cy = H - (showTouch ? 96 : 100) - ch, cx = W/2 - (showTouch ? 310 : 270); if(nearThing()) cy -= 56; g.globalAlpha = clamp(cap_.t*2, 0, 1); g.fillStyle = 'rgba(255,255,255,.95)'; rr(cx + 50, cy, 500, ch, 14); g.fill(); g.strokeStyle = '#8a4fc8'; g.lineWidth = 2.5; g.stroke(); var ti = img('teller-0'); if(ti){ g.save(); g.beginPath(); g.arc(cx + 30, cy + ch/2, 30, 0, 7); g.fillStyle = '#f6ecd0'; g.fill(); g.clip(); g.drawImage(ti, cx - 2, cy + ch/2 - 34, 94, 94*ti.height/ti.width); g.restore(); g.beginPath(); g.arc(cx + 30, cy + ch/2, 30, 0, 7); g.stroke(); } g.fillStyle = '#3a2410'; g.textAlign = 'left'; cl.forEach(function(l, k){ g.fillText(l, cx + 68, cy + 26 + k*21); }); g.globalAlpha = 1; } }
  if(MG) drawMini();
}

// ---------- the storybook ----------
var BK = {src:null, n:1, end:false};
// A story picture, whole, in a .pic box. Some story pictures hold a blank card with a "?": once Oliver has
// picked the word that belongs there, the "?" is wiped (story-NN-card) and the word is written on the card.
var CARD_KEYS = {1:['c1', 'm1'], 2:['c2', 'm2b'], 3:['ride3'], 4:['c4', 'm4'], 5:['gift5'], 10:['c10b'], 12:['f_c', 'f_m1', 'f_m2']}, CARDS = window.OLIVER_CARDS || {};
function pc(v){ return (+v).toFixed(2) + '%'; }
function setPic(el, name, n, s_){ el.style.backgroundImage = have(name) ? 'url(' + src(name) + ')' : ''; el.innerHTML = '';
  var k = CARD_KEYS[n], c = CARDS[n], w = s_ && s_.w, wt = s_ && s_.wt; if(!k || !c || !w || !w[k[0]] || !have(name + '-card') || name.indexOf('story') !== 0) return;
  var noun = W_(wt[k[0]], w[k[0]]), mods = k.slice(1).filter(function(q){ return w[q]; }).map(function(q){ return W_(wt[q], w[q]).n; }), row = c[7]*2/(c[6]*3) < .6, ic = noun.ic && have(noun.ic) && c[7] > 15;
  el.innerHTML = '<img class="wipe" alt="" src="' + src(name + '-card') + '" style="left:' + pc(c[0]) + ';top:' + pc(c[1]) + ';width:' + pc(c[2]) + ';height:' + pc(c[3]) + '">' +
    '<div class="wc' + (row ? ' row' : '') + '" style="left:' + pc(c[4]) + ';top:' + pc(c[5]) + ';width:' + pc(c[6]) + ';height:' + pc(c[7]) + ';transform:rotate(' + c[8] + 'deg)">' + (ic ? '<img alt="" src="' + src(noun.ic) + '">' : '') + '<span>' + (mods.length ? '<i>' + mods.join(', ') + '</i>' : '') + noun.n + '</span></div>';
  var wc = el.lastChild, im = wc.querySelector('img'); fitCard(wc); if(im && !im.complete) im.onload = function(){ fitCard(wc); }; }
// the biggest letters that keep every word whole inside the card; sized in frame widths so it follows the screen
function fitCard(wc){ if(!wc.clientHeight) return; var fw = $('frame').clientWidth || 960, sp = wc.querySelector('span'), fs = wc.clientHeight*.6/fw*100, ok = function(){ return wc.scrollWidth <= wc.clientWidth && wc.scrollHeight <= wc.clientHeight && sp.scrollWidth <= sp.clientWidth + 1; };
  wc.style.fontSize = fs + 'cqw'; while(fs > .4 && !ok()){ fs *= .95; wc.style.fontSize = fs + 'cqw'; } }
function storyPic(n){ var a = 'story-' + (n < 10 ? '0' : '') + n; return have(a) ? a : 'chapter-' + (n < 10 ? '0' : '') + n; }
function pageHtml(src_, n){ var lines = (src_.pages[n] || []), title = (src_.titles && src_.titles[n]) || CHAPTERS[n].title;
  var body = lines.map(function(l){ return l.replace(/</g, '&lt;').replace(/\[\[(\w+)\|([^\]]*)\]\]/g, function(m, t, s){ return wordSpan(t, s); }); }).join(' ');
  return '<small>CHAPTER ' + n + '</small><h3>' + title + '</h3><p>' + (body || '<i>This page is still blank. Play the chapter to fill it in!</i>') + '</p>'; }
function bookPages(s){ var out = []; for(var i = 1; i <= 12; i++) if(s.pages[i] && s.pages[i].length) out.push(i); return out; }
function showStoryPage(n, fromEnd, src_){ BK.src = src_ || G; BK.n = n; BK.end = !!fromEnd; var bt = $('bookT'); if(have('tex/tex-paper')) bt.style.backgroundImage = 'url(tex/tex-paper.webp)'; setPic($('bookPic'), storyPic(n), n, BK.src);
  bt.innerHTML = pageHtml(BK.src, n); bt.style.fontSize = ''; show('book');
  var btns = $('bookBtns'), list = bookPages(BK.src), ix = list.indexOf(n), h = '';
  if(fromEnd) h = '<button class="btn nav first" id="bkNext">' + (n >= 12 ? 'The End' : 'Next chapter') + '</button>';
  else { h = '<button class="btn alt nav" id="bkP"' + (ix <= 0 ? ' disabled' : '') + '>&larr; Page</button><button class="btn alt nav" id="bkN"' + (ix < 0 || ix >= list.length - 1 ? ' disabled' : '') + '>Page &rarr;</button>' + (META.books.length ? '<button class="btn alt nav" id="bkS">Other stories</button>' : '') + '<button class="btn nav first" data-back id="bkX">Close</button>'; }
  btns.innerHTML = h; SFX.page();
  if(fromEnd) $('bkNext').onclick = function(){ if(n >= 12) showEnding(); else playChapter(n + 1); };
  else { $('bkP').onclick = function(){ showStoryPage(list[ix - 1], false, BK.src); }; $('bkN').onclick = function(){ showStoryPage(list[ix + 1], false, BK.src); }; $('bkX').onclick = function(){ bookClose(); };
    if($('bkS')) $('bkS').onclick = function(){ var all = (G ? [G] : []).concat(META.books), k = (all.indexOf(BK.src) + 1) % all.length, s = all[k], pl = bookPages(s); showStoryPage(pl[0] || 1, false, s); msg('Story number ' + (s.no || '?')); }; }
  // shrink the words until the whole chapter fits on the page
  var fs = 100; while(fs > 40 && (bt.scrollWidth > bt.clientWidth + 2 || bt.scrollHeight > bt.clientHeight + 2)){ fs -= 3; bt.style.fontSize = fs + '%'; } focusFirst(); }
var bookBack = 'title';
function openBook(from){ bookBack = from; var s = G || META.books[0]; if(!s){ openTalk('courtnee', 'The storybook is empty! Start a story and I will write down every silly word you pick.', [['Okay!', null]]); return; } var pl = bookPages(s); if(!pl.length && META.books.length){ s = META.books[0]; pl = bookPages(s); } showStoryPage(pl[pl.length - 1] || 1, false, s); }
function bookClose(){ if(bookBack === 'pause') openPause(); else if(bookBack === 'end') showEnding(true); else menu(); }
function archive(){ if(!G || G.arch || !bookPages(G).length) return; G.arch = 1; META.books = META.books.filter(function(b){ return b.no !== G.no; }); META.books.unshift({no:G.no, pages:G.pages, titles:G.titles, w:G.w, wt:G.wt}); META.books = META.books.slice(0, 6); lsSet('meta', META); }

// ---------- menus ----------
function btn(label, fn, cls){ var b = document.createElement('button'); b.className = 'btn nav ' + (cls || ''); b.textContent = label; b.onclick = function(){ audio(); fn(); }; return b; }
function menu(){ running = false; G = loadSave(); var t = $('tbtns'); t.innerHTML = '';
  if(G) t.appendChild(btn(G.ch > 12 || G.done ? 'Keep exploring' : 'Continue: chapter ' + G.ch, contGame, 'first grn'));
  t.appendChild(btn('New story', function(){ if(G) openTalk('courtnee', 'Start a brand new story? The pages you already wrote stay in the storybook.', [['Yes, a new story!', newGame], ['No, keep this one', null]]); else newGame(); }, G ? 'alt' : 'first grn'));
  if(G) t.appendChild(btn('Chapters', openChapters, 'alt'));
  t.appendChild(btn('Storybook', function(){ openBook('title'); }, 'alt')); t.appendChild(btn('Costume hunt', function(){ openCost('title'); }, 'alt')); t.appendChild(btn('Dress Oliver', function(){ openCustom('title'); }, 'alt'));
  t.appendChild(btn('Sound: ' + (META.sound ? 'on' : 'off'), function(){ META.sound = !META.sound; lsSet('meta', META); menu(); }, 'alt sm'));
  if(window.MackPad) t.appendChild(btn('Phone controller', function(){ MackPad.open(); }, 'alt sm'));
  if(smashOn()) t.appendChild(smashTag(btn('Story Beast', function(){ openSmash('title'); }, 'alt sm'))); else t.appendChild(btn('Secret code', openCode, 'alt sm'));
  beastSet(false, true); smashPad(); hintText(); show('title'); smashBanner(); }
function newGame(){ archive(); G = fresh(); lsSet('meta', META); if(have('story-00')) openStory(); else playChapter(1); }
// the very first page of a new story: Uncle Courtnee opens the book
function openStory(){ running = false; setPic($('openPic'), 'story-00'); paper('open'); $('openH').textContent = 'Once upon a time...'; $('openP').textContent = OPENING; show('open'); $('openB').onclick = function(){ audio(); SFX.page(); playChapter(1); }; }
function paper(id){ if(have('tex/tex-paper')) $(id).querySelector('.side').style.backgroundImage = 'url(tex/tex-paper.webp)'; }
function contGame(){ if(G.done){ G.ch = 12; } if(G.step > 0){ running = true; startChapter(G.ch, G.step, true); show(null); } else playChapter(G.ch); }
function playChapter(n){ var C_ = CHAPTERS[n], pic = 'chapter-' + (n < 10 ? '0' : '') + n, el = $('intro'); running = false; setPic($('introPic'), pic); paper('intro'); $('introN').textContent = 'CHAPTER ' + n; $('introH').textContent = C_.title; $('introP').textContent = C_.intro; if(have('teller-0')){ $('introT').src = src('teller-0'); $('introT').hidden = false; } show('intro');
  $('introB').onclick = function(){ audio(); running = true; G.step = 0; startChapter(n, 0); show(null); SFX.page(); }; }
function openChapters(){ var gr = $('chgrid'); gr.innerHTML = ''; for(var i = 1; i <= 12; i++){ (function(n){ var c = document.createElement('button'), ok = n <= G.maxCh, pic = 'chapter-' + (n < 10 ? '0' : '') + n; c.className = 'chc nav' + (ok ? '' : ' lock'); if(have(pic)) c.style.backgroundImage = 'url(' + src(pic) + ')'; c.innerHTML = '<i>' + n + '</i><b>' + (ok ? (G.titles[n] || CHAPTERS[n].title) : 'Not yet...') + '</b>'; c.onclick = function(){ if(!ok){ SFX.no(); return; } playChapter(n); }; gr.appendChild(c); })(i); } show('chsel'); }
$('chX').onclick = menu;
function openPause(){ if(!running || mode() !== 'play') return; var b = $('pbtns'); b.innerHTML = '';
  var kp = btn('Keep playing', closePause, 'first grn'); kp.setAttribute('data-back', ''); b.appendChild(kp); b.appendChild(btn('Turn to a place', openPlaces, 'alt')); b.appendChild(btn('Storybook', function(){ openBook('pause'); }, 'alt')); b.appendChild(btn('Dress Oliver', function(){ openCustom('pause'); }, 'alt')); b.appendChild(btn('Costume hunt', function(){ openCost('pause'); }, 'alt'));
  b.appendChild(btn('View: ' + (META.fp ? 'Oliver\'s eyes' : 'over the shoulder'), function(){ META.fp = !META.fp; camSnap = true; show(null); openPause(); }, 'alt sm')); b.appendChild(btn('Sound: ' + (META.sound ? 'on' : 'off'), function(){ META.sound = !META.sound; show(null); openPause(); }, 'alt sm')); if(smashOn()) b.appendChild(smashTag(btn('Story Beast', function(){ openSmash('pause'); }, 'alt sm'))); b.appendChild(btn('Save and quit', function(){ save(); menu(); }, 'alt sm'));
  var q = '', h = HINTS[lastDev] || HINTS.key; for(var id in G.q){ var st = G.q[id], Q = QUESTS[id]; q += '<div><b>' + Q.n + '</b> (' + PEOPLE[id].n + '): ' + (st.done ? 'done!' : st.n + ' of ' + Q.need) + '</div>'; }
  q += '<div><b>Your things:</b> ' + (G.weapon ? (G.wname ? G.wname + ' the ' : '') + W_('thing', G.weapon).n + ' (' + THING[G.weapon].tip + ')' : 'no weapon yet') + (G.ride ? '<br>' + (G.rname ? G.rname + ' the ' : '') + W_('ride', G.ride).n + ' (' + RIDE[G.ride].tip + ')' : '') + (G.action ? '<br>Action word: ' + W_('action', G.action).n + ' (press ' + h.action + ' near creatures to send them home happy)' : '') + '</div>';
  q += '<div><b>Controls:</b> Move ' + h.move + ', look ' + h.look + ', jump ' + h.jump + ', bonk ' + h.attack + ', use ' + h.use + ', action ' + h.action + ', ride ' + h.ride + ', view ' + h.view + (lastDev === 'key' ? ', tiptoe Shift' : '') + '</div>';
  if(smashOn()) q += '<div><b>Story Beast:</b> turn big or small ' + h.beast + ', ground pound ' + (lastDev === 'touch' ? 'POUND' : h.attack) + ', boulder ' + h.rock + ', roar ' + h.roar + ', super jump ' + h.jump + '</div>';
  $('qlist').innerHTML = q; show('pause'); save(); }
function closePause(){ show(null); lsSet('meta', META); for(var k in IN){ IN[k] = 0; PREV[k] = 1; } keys = {}; }
function openPlaces(){ var b = $('plbtns'); b.innerHTML = ''; var busy = (BOSS && BOSS.state !== 'still') || ST.climb || ST.timer;
  if(busy) b.appendChild(document.createTextNode('Not right now. Finish what you are doing first!'));
  else ['village', 'meadow', 'forest', 'swamp', 'castle', 'desert', 'icecave', 'volcano', 'bean', 'paper', 'hill'].forEach(function(p){ if(G.been.indexOf(p) < 0 && !(p === 'meadow' && G.maxCh >= 3) && CHAPTERS.slice(1, G.maxCh + 1).every(function(c){ return c.place !== p; })) return; b.appendChild(btn(cap(PL[p].n), function(){ placeP(ARRIVE[p][0], ARRIVE[p][1]); P.onCloud = false; P.riding = false; SFX.page(); closePause(); msg('Flip! Now in ' + PL[p].n + '.'); }, 'alt')); });
  var x = btn('Back', function(){ show(null); openPause(); }, ''); x.setAttribute('data-back', ''); b.appendChild(x); show('places'); }
var custBack = 'title';
function swRow(label, list, cur, fn, names){ var h = document.createElement('div'); h.innerHTML = '<b>' + label + '</b>'; var r = document.createElement('div'); r.className = 'sw'; list.forEach(function(c, i){ var b = document.createElement('button'); b.className = 'nav' + (i === cur ? ' cur' : '') + (names ? ' txt' : ''); if(names) b.textContent = names[i]; else if(c) b.style.background = '#' + ('00000' + c.toString(16)).slice(-6); else b.textContent = 'none'; b.onclick = function(){ fn(i); SFX.card(); drawCustom(); }; r.appendChild(b); }); h.appendChild(r); return h; }
function drawCustom(keep){ var c = META.custom, box = $('custB'), fi = navEl ? navList().indexOf(navEl) : -1; box.innerHTML = '';
  box.appendChild(swRow('Tunic', TUNICS, c.tunic, function(i){ c.tunic = i; })); box.appendChild(swRow('Cape', CAPES, c.cape, function(i){ c.cape = i; })); box.appendChild(swRow('Book bag', BAGS, c.bag, function(i){ c.bag = i; }));
  var hats = HATS.slice(0, META.prize ? 7 : 6); box.appendChild(swRow('Hat', hats, c.hat, function(i){ c.hat = i; }, hats));
  if(G && running && (G.weapon || G.ride)){ var r = document.createElement('div'); r.className = 'rowb'; if(G.weapon) r.appendChild(btn('Rename my ' + W_('thing', G.weapon).n, function(){ nameIt('weapon', function(){ openCustom(custBack); }); }, 'alt sm')); if(G.ride) r.appendChild(btn('Rename my ' + W_('ride', G.ride).n, function(){ nameIt('ride', function(){ openCustom(custBack); }); }, 'alt sm')); box.appendChild(r); }
  dress(HP, c); lsSet('meta', META); if(fi >= 0) setTimeout(function(){ var l = navList(); if(l[fi]) setFocus(l[fi]); }, 0); }
function openCustom(from){ custBack = from; beastSet(false, true); drawCustom(); show('custom'); }
$('custX').onclick = function(){ if(custBack === 'pause'){ show(null); openPause(); } else menu(); };
var costBack = 'title';
function openCost(from){ costBack = from; var gr = $('costG'); gr.innerHTML = ''; COSTUMES.forEach(function(c, i){ var f = META.found.indexOf(i) >= 0, d = document.createElement('div'); d.className = 'cs' + (f ? '' : ' no'); d.innerHTML = (have('costume-' + i) ? '<img alt="" src="' + src('costume-' + i) + '">' : '') + (f ? '<b>' + c.n + '</b>' : '??? <br>' + c.hint); gr.appendChild(d); }); setPic($('costPic'), 'story-13'); paper('cost');
  $('costP').textContent = 'Uncle Courtnee is hiding all over the kingdom in his homemade space-movie costumes. Found: ' + META.found.length + ' of 12.' + (META.prize ? ' You won the space helmet!' : ' Find them all for a prize.'); show('cost'); }
$('costX').onclick = function(){ if(costBack === 'pause'){ show(null); openPause(); } else menu(); };
function showEnding(again){ var el = $('end'); if(!again){ G.done = 1; G.ch = 12; G.step = 0; archive(); lsSet('save', G); SFX.win(); } running = false; setPic($('endPic'), 'ending'); paper('end'); if(have('teller-3')){ $('endT').src = src('teller-3'); $('endT').hidden = false; } $('endH').textContent = 'The End. (Maybe.)';
  $('endP').textContent = 'Uncle Courtnee closed the big storybook. "Well," he said, "that was the silliest story I ever told. Same time tomorrow, Oliver? I promise it will be completely different."';
  var b = $('endB'); b.innerHTML = ''; b.appendChild(btn('Read my storybook', function(){ openBook('end'); }, 'first')); b.appendChild(btn('Tell a new story', newGame, 'grn')); b.appendChild(btn('Back to the title', menu, 'alt')); show('end'); }

// ---------- the loop ----------
var last = 0, OPAQUE = {title:1, open:1, chsel:1, intro:1, book:1, cost:1, end:1, name:1};
function frame(ts){
  requestAnimationFrame(frame);
  var dt = Math.min(.05, (ts - last)/1000 || .016); last = ts;
  resize(); readInput(dt); uiTick(); blankTick(dt); miniTick(dt);
  if(running && G && !paused){ var n = dt > .034 ? 2 : 1; for(var i = 0; i < n; i++){ update(dt/n); for(var k in IN) PREV[k] = IN[k]; if(paused) break; } }
  if(AC) music();
  if(!OPAQUE[curOv]){ if(G || curOv === 'custom'){ if(!G){ heroShadow.position.set(P.x, groundAt(P.x, P.z) + .06, P.z); hero.position.set(P.x, groundAt(P.x, P.z), P.z); hero.rotation.y = P.yaw; hero.visible = true; if(hero.userData.mp){ var hm = hero.userData.mp; hm.root.position.y = 0; mplay(hm, 'Idle', .2); hm.update(dt); if(hero.userData.cape) hero.userData.cape.rotation.x = .05 + Math.sin(ts*.003)*.03; } cull(P.x, P.z); } else drawWorld(dt); } updCam(dt); renderer.render(scene, cam); }
  drawHud(dt);
}
// debug hooks for tests: ?ch=7 jumps to a chapter with a fresh story, ?step=3 to a step
window.__game = {get G(){ return G; }, get P(){ return P; }, get ST(){ return ST; }, get ents(){ return ents; }, get BOSS(){ return BOSS; }, get BL(){ return BL; }, get MG(){ return MG; }, mode:mode, go:function(n, step){ if(!G) G = fresh(); running = true; G.maxCh = Math.max(G.maxCh, n); G.step = step || 0; startChapter(n, step || 0); show(null); }, place:placeP, pickCard:pickCard, endMini:endMini,
  skip:function(){ var s = ST.step; if(!s) return; if(s.blank){ if(!BL) return; while(BL && BL.i < BL.keys.length) pickCard(pick(blankPool(BL.keys[BL.i]))); if(BL) $('rgo').click(); } else nextStep(); }};
(function(){
  if(have('logo')){ $('logo').src = src('logo'); $('logo').hidden = false; $('logoT').style.display = 'none'; }
  if(have('bg-menu')) $('title').style.backgroundImage = 'url(' + src('bg-menu') + ')';
  ['oliver-face-0', 'oliver-face-2', 'oliver-face-3', 'oliver-face-4', 'ui-heart', 'ui-coin', 'teller-0'].forEach(img); Object.keys(WORDS.thing).forEach(function(k){ img('ic-' + k); }); Object.keys(WORDS.action).forEach(function(k){ img('ic-' + k); }); Object.keys(RIDE).forEach(function(k){ img('ride-' + k); });
  dress(HP, META.custom); setSky('day'); setWeatherLook('sunny'); placeP(0, 139); camYaw = 0; P.yaw = Math.PI;
  menu(); OM.ready.then(function(){ $('loading').style.display = 'none'; });
  var q = new URLSearchParams(location.search); if(q.get('ch')){ G = fresh(); __game.go(+q.get('ch') || 1, +q.get('step') || 0); }
  requestAnimationFrame(frame);
  addEventListener('pagehide', function(){ if(running) save(); }); document.addEventListener('visibilitychange', function(){ if(document.hidden && running && mode() === 'play') openPause(); });
})();

// ---------- phones as controllers (pad/host.js): a two-stick gamepad with this game's words on the buttons ----------
if(window.MackPad){ MackPad.init({playing:function(){ return mode() === 'play'; }, pad:{sticks:2, labels:{0:'Jump / Use', 1:'Ride', 2:'Bonk', 3:'Word', 4:'View', 5:'View', 9:'Pause', rs:'Look'}, extra:[{b:6, label:'Sneak'}]}}); smashPad(); }

// ---------- Smash Mode: the secret code, the banner, and the Story Beast's buttons (the beast itself is in smash.js) ----------
// phones as controllers get the beast's words too: Select = Beast, and two more buttons for the rock and the roar
var smashPadOn = false;
function smashPad(){ if(!window.MackPad || !smashOn() || smashPadOn) return; smashPadOn = true; try{ MackPad.set({pad:{sticks:2, labels:{0:'Jump / Use', 1:'Ride', 2:'Bonk / Pound', 3:'Word', 4:'View', 5:'View', 8:'Beast', 9:'Pause', rs:'Look'}, extra:[{b:6, label:'Sneak / Roar'}, {b:7, label:'Bonk / Rock'}]}}); }catch(e){} }
function smashTag(b){ var t = document.createElement('i'); t.className = 'smtag'; t.textContent = 'SMASH'; b.appendChild(t); return b; }
function smashBanner(force){ if(!smashOn() || (META.smashSeen && !force)) return; META.smashSeen = 1; lsSet('meta', META); var el = $('smashB'); el.classList.add('on'); SFX.win(); clearTimeout(smashBanner.t); smashBanner.t = setTimeout(function(){ el.classList.remove('on'); }, 7000); }
// the secret code screen: letters to pick with a controller, a finger or the keyboard
var codeS = '';
function codeDraw(){ $('codeD').textContent = codeS || ' '; $('codeD').classList.toggle('empty', !codeS); }
function codeType(ch){ if(ch === '<') codeS = codeS.slice(0, -1); else if(codeS.length < 16) codeS += ch; $('codeM').textContent = ''; SFX.card(); codeDraw(); }
function codeTry(){ if(smashCode(codeS)){ smashUnlock(); SFX.win(); codeS = ''; menu(); smashBanner(true); } else { SFX.no(); $('codeM').textContent = codeS ? 'Hmm, that is not it. Check the spelling!' : 'Pick some letters first.'; } }
function openCode(){ codeS = ''; var gr = $('codeG'); if(!gr.firstChild){ 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').concat(['_']).forEach(function(ch){ var b = document.createElement('button'); b.className = 'nav' + (ch === 'A' ? ' first' : ''); b.textContent = ch === '_' ? 'space' : ch; if(ch === '_') b.classList.add('wide'); b.onclick = function(){ audio(); codeType(ch === '_' ? ' ' : ch); }; gr.appendChild(b); }); }
  $('codeM').textContent = ''; codeDraw(); show('code'); }
$('codeE').onclick = function(){ codeType('<'); }; $('codeOK').onclick = codeTry; $('codeX').onclick = function(){ menu(); };
// what Smash Mode gives Oliver, and which buttons do what on whatever is in your hands
var smashBack = 'title';
function openSmash(from){ smashBack = from; var h = HINTS[lastDev] || HINTS.key, tch = lastDev === 'touch', can = from === 'pause' && running && G;
  var rows = [['Turn into the Story Beast (and back)', h.beast], ['Ground pound: a shockwave all round', tch ? 'POUND' : h.attack], ['Boulder throw', h.rock], ['Super jump (land hard for a thump)', h.jump], ['Roar: creatures run away', h.roar]];
  $('smashT').innerHTML = '<p>Uncle Courtnee wrote a brand new page: whenever Oliver likes, he can turn into a great big green <b>Story Beast</b>. Nothing can bonk the beast, not even a boss, and he is too big for rides.</p><table>' + rows.map(function(r){ return '<tr><td>' + r[0] + '</td><th>' + r[1] + '</th></tr>'; }).join('') + '</table>' + (lastDev === 'pad' ? '<p><small>Phone controller: Beast is the Select button, Rock and Roar are the two extra buttons.</small></p>' : '');
  var b = $('smashBt'); b.innerHTML = ''; if(can) b.appendChild(btn(BE.on ? 'Turn back into Oliver' : 'Turn into the Story Beast', function(){ show(null); closePause(); beastToggle(); }, 'first grn'));
  var x = btn(can ? 'Back' : 'Close', function(){ if(smashBack === 'pause'){ show(null); openPause(); } else menu(); }, can ? 'alt' : 'first'); x.setAttribute('data-back', ''); b.appendChild(x); show('smash'); }
// little pictures for the beast's buttons, drawn right here: no picture files needed
function beastIcon(kind, x, y, k){ g.save(); g.translate(x, y); g.scale(k, k); g.lineJoin = 'round'; g.lineCap = 'round';
  if(kind === 'beast'){ var fc = img('oliver-face-0'); g.beginPath(); g.arc(0, 0, 19, 0, 7); g.fillStyle = '#62d85a'; g.fill(); if(fc){ g.save(); g.clip(); g.drawImage(fc, -24, -22, 48, 48*fc.height/fc.width); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#62d85a'; g.fillRect(-20, -20, 40, 40); g.restore(); } g.strokeStyle = '#7b2ff7'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 19, 0, 7); g.stroke(); }
  else if(kind === 'pound'){ g.strokeStyle = '#7b2ff7'; g.lineWidth = 3; for(var i = 0; i < 7; i++){ var a = -3.14 + i*.52; g.beginPath(); g.moveTo(Math.cos(a)*13, 12 + Math.sin(a)*5); g.lineTo(Math.cos(a)*21, 12 + Math.sin(a)*9); g.stroke(); } g.fillStyle = '#4fc24a'; g.strokeStyle = '#2a6a2a'; g.lineWidth = 2; rr(-11, -14, 22, 24, 7); g.fill(); g.stroke(); g.beginPath(); for(i = 0; i < 3; i++){ g.moveTo(-5.5 + i*5.5, -13); g.lineTo(-5.5 + i*5.5, -4); } g.stroke(); }
  else if(kind === 'rock'){ g.fillStyle = '#a89e88'; g.strokeStyle = '#5a5244'; g.lineWidth = 2; g.beginPath(); g.moveTo(-15, 4); g.lineTo(-9, -12); g.lineTo(5, -16); g.lineTo(16, -5); g.lineTo(13, 11); g.lineTo(-4, 15); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-9, -12); g.lineTo(-1, -2); g.lineTo(16, -5); g.moveTo(-1, -2); g.lineTo(-4, 15); g.stroke(); }
  else if(kind === 'roar'){ g.fillStyle = '#4fc24a'; g.strokeStyle = '#2a6a2a'; g.lineWidth = 2; g.beginPath(); g.arc(-9, 0, 9, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#3a1410'; g.beginPath(); g.arc(-6, 2, 4.5, 0, 7); g.fill(); g.strokeStyle = '#7b2ff7'; g.lineWidth = 3; for(var j = 0; j < 3; j++){ g.beginPath(); g.arc(-4, 0, 11 + j*6, -.7, .7); g.stroke(); } }
  g.restore(); }
function beastCdOf(k){ return k === 'rock' ? [BE.rock, BEAST.rockCd] : k === 'roar' ? [BE.roar, BEAST.roarCd] : k === 'attack' || k === 'pound' ? [BE.pound, BEAST.poundCd] : [0, 1]; }
function smashPill(x, y){ g.font = 'bold 8px ' + FONT; g.textAlign = 'center'; g.fillStyle = '#7b2ff7'; rr(x - 19, y - 8, 38, 11, 5); g.fill(); g.fillStyle = '#8dff7a'; g.fillText('SMASH', x, y + .5); }
// keyboard and controller: the beast's slots sit bottom right, each with its button and its cooldown
function beastSlots(){ var list = BE.on ? [['beast', 'Shrink back', hint('beast')], ['roar', 'Roar', hint('roar')], ['rock', 'Boulder', hint('rock')]] : [['beast', 'Story Beast', hint('beast')]];
  list.forEach(function(s, i){ var x = W - 94 - i*86, y = H - 84, cd = beastCdOf(s[0]); g.fillStyle = BE.on ? 'rgba(226,246,214,.92)' : 'rgba(246,236,208,.88)'; rr(x, y, 78, 70, 10); g.fill(); g.strokeStyle = BE.on ? '#3ddc4a' : '#7b2ff7'; g.lineWidth = 2.5; g.stroke();
    beastIcon(s[0], x + 39, y + 28, 1); g.fillStyle = '#3a2410'; g.textAlign = 'center'; g.font = 'bold 10px ' + FONT; g.fillText(s[1], x + 39, y + 58); g.fillStyle = '#7b2ff7'; g.fillText(s[2], x + 39, y + 68);
    if(cd[0] > 0){ g.fillStyle = 'rgba(30,20,10,.6)'; rr(x, y, 78, 70*clamp(cd[0]/cd[1], 0, 1), 10); g.fill(); txt(cd[0].toFixed(1), x + 39, y + 34, '#fff', 'bold 18px ' + FONT, 'center'); }
    if(s[0] === 'beast') smashPill(x + 39, y + 2); });
  if(BE.on){ var cp = beastCdOf('pound'); if(cp[0] > 0){ g.fillStyle = 'rgba(30,20,10,.5)'; rr(16, H - 84, 78, 70*clamp(cp[0]/cp[1], 0, 1), 10); g.fill(); } } }
// touch: a cooldown wipe over the round buttons, the pound label, and the SMASH tag on the beast button
function beastBtn(k){ var b = BTN[k], cd = beastCdOf(k);
  if(k === 'beast'){ if(BE.on){ g.strokeStyle = '#3ddc4a'; g.lineWidth = 4; g.beginPath(); g.arc(b.x, b.y, b.r + 3, 0, 7); g.stroke(); } smashPill(b.x, b.y - b.r - 1); return; }
  if(k === 'attack'){ g.fillStyle = TB.attack ? '#f6d36a' : '#2a1c10'; g.globalAlpha = 1; g.beginPath(); g.arc(b.x, b.y, b.r - 8, 0, 7); g.fill(); g.fillStyle = TB.attack ? '#3a2410' : '#8dff7a'; g.textAlign = 'center'; g.font = 'bold 17px ' + FONT; g.fillText('POUND', b.x, b.y + 6); }
  if(cd[0] > 0){ g.globalAlpha = .6; g.fillStyle = '#1e140a'; g.beginPath(); g.moveTo(b.x, b.y); g.arc(b.x, b.y, b.r, -1.571, -1.571 + 6.283*clamp(cd[0]/cd[1], 0, 1)); g.closePath(); g.fill(); g.globalAlpha = 1; if(cd[1] > 1) txt(Math.ceil(cd[0]) + '', b.x, b.y - b.r + 2, '#fff', 'bold 13px ' + FONT, 'center'); } }
// through Oliver's eyes: two big green fists that come down with the pound
function beastFists(){ var a = P.atk > 0 ? Math.sin((1 - P.atk/.3)*3.14) : 0, th = BE.throwT > 0 ? Math.sin((1 - BE.throwT/.4)*3.14) : 0, bob = Math.sin(performance.now()*.006)*4*Math.min(1, P.spd*.2);
  [[showTouch ? 330 : 250, a*150, -1], [showTouch ? 560 : 710, a*150 + th*170, 1]].forEach(function(f){ var x = f[0], y = H + 40 - f[1] + bob*f[2]; g.fillStyle = '#4fc24a'; g.strokeStyle = '#2a6a2a'; g.lineWidth = 4; rr(x - 48, y - 20, 96, 200, 40); g.fill(); g.stroke(); rr(x - 60, y - 74, 120, 96, 34); g.fill(); g.stroke(); g.beginPath(); for(var i = 1; i < 4; i++){ g.moveTo(x - 60 + i*30, y - 70); g.lineTo(x - 60 + i*30, y - 36); } g.stroke(); }); }
